
export function setupExpedition(K,online){
 const n=id=>document.getElementById(id),show=(id,v)=>n(id).hidden=!v, set=(id,v)=>n(id).textContent=v;
 const hero=n('expHero'),hard=n('expHard'),canvas=n('expCanvas'),c=canvas.getContext('2d');
 let kind='story',chapter=0,state=null,socket=null,room=null,myId='solo',keys={},touch=K.blank(),pointer=null,last=0,acc=0,sent=0,finished=false;
 const recentKey='brawlarena.raid.recent',validCode=v=>/^[A-F0-9]{12}$/.test(v||'');
 function recent(){try{const v=JSON.parse(localStorage.getItem(recentKey)||'null');return validCode(v?.code)?v:null}catch{return null}}
 function refreshRecent(){const v=recent();show('expRecent',!!v&&online&&location.protocol!=='file:');set('expRecent',v?'前回のレイドに戻る · '+v.code:'前回のレイドに戻る')}
 function remember(code,resume){if(!validCode(code))return;try{localStorage.setItem(recentKey,JSON.stringify({code,resume:/^[0-9a-f]{32}$/.test(resume||'')?resume:recent()?.code===code?recent()?.resume:null}))}catch{}refreshRecent()}
 let resumeToken=null,joiningCode=null,rejoined=false;
 function closeInvite(){const d=n('expInviteDialog');if(d.open)d.close();clear()}
 function openInvite(){if(!room)return;set('expQrStatus','');const u=location.origin+'/arena/?raid='+room.code;n('expQrURL').value=u;try{const qr=GoroQR.create(u,{errorCorrectionLevel:'M'}),can=n('expQR'),size=qr.modules.size,scale=5;can.width=can.height=(size+8)*scale;const ctx=can.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,can.width,can.height);ctx.fillStyle='#111';for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(qr.modules.get(y,x))ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale)}catch{set('expQrStatus','QRコードを表示できません。URLをコピーしてください。')}show('expQrRunning',scene==='expedition-game');clear();n('expInviteDialog').showModal()}
 const send=m=>{if(socket?.readyState===1)socket.send(JSON.stringify(m))};
 FIGHTERS.forEach((f,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=brawlDisplayName(f)+' / '+f.type;hero.appendChild(o)});
 function refresh(){let id=Number(hero.value)||0,f=K.foes[id];set('expRouteName',f[0]+'の物語');set('expRouteBoss',f[1]);set('expRouteText',arenaLore[f[0]]?.[1]||f[2]);set('expKingName',K.king);let record=false;try{record=localStorage.getItem('brawlarena.story.'+id+'.'+hard.value)==='1'}catch{}set('expRecord',record?'討伐済み / '+hard.value:'未踏の巡礼')}
 function setup(){stopResultMusic();state=null;finished=false;scene='expedition-menu';document.body.classList.remove('expedition-playing');show('expGame',false);show('expSetup',true);show('expStorySetup',kind==='story');show('expRaidSetup',kind==='raid');show('expRoom',!!room);show('expRaidEntry',!room);refreshRecent();hero.disabled=!!room?.running;hard.disabled=!!room&&room.host!==myId;refresh();clear()}
 function enter(k){if(scene==='game'||scene==='lobby')return;closeArenaFighter();kind=k;hero.value=String(selected);set('expHomeTitle',kind==='story'?'永夜の巡礼':'レイドバトル');show('menu',false);show('expedition',true);set('expStatus','');setup()}
 function disconnect(){closeInvite();const old=socket;socket=null;room=null;if(old)old.close();hero.disabled=false;hard.disabled=false;myId='solo'}
 function leave(){stopResultMusic();disconnect();state=null;clear();show('expedition',false);show('menu',true);document.body.classList.remove('expedition-playing');scene='menu'}
 function start(s){stopResultMusic();state=s;finished=false;acc=0;last=0;scene='expedition-game';document.body.classList.add('expedition-playing');show('expSetup',false);show('expGame',true);show('expResult',false);show('expBattleInvite',kind==='raid');clear()}
 function solo(ch){chapter=ch;start(K.make([{id:'solo',fighter:Number(hero.value)||0,label:K.names[Number(hero.value)||0]}],'story',ch,hard.value==='hard',FIGHTERS))}
 function clear(){keys={};touch=K.blank();pointer=null;n('expKnob').style.transform='';}
 n('expStoryOpen').onclick=()=>enter('story');n('expRaidOpen').onclick=()=>enter('raid');n('expLeave').onclick=leave;hero.onchange=()=>{refresh();send({type:'fighter',fighter:Number(hero.value)})};hard.onchange=()=>{refresh();send({type:'rules',hard:hard.value==='hard'})};n('expStoryStart').onclick=()=>solo(0);
 n('expBattleLeave').onclick=()=>{if(kind==='raid'){disconnect();set('expStatus','退室しました');setup()}else setup()};
 n('expNext').onclick=()=>solo(1);n('expRetry').onclick=()=>solo(chapter);n('expReturn').onclick=()=>{if(kind==='raid')send({type:'return'});setup()};
 function connect(create,code){if(!online||location.protocol==='file:'){set('expStatus','オンライン版で遊んでください。');return}if(!create&&!validCode(code)){set('expStatus','12桁のルームコードを入力してください。');return}disconnect();set('expStatus','接続中…');joiningCode=create?null:code;resumeToken=null;rejoined=false;const previous=recent(),resume=!create&&previous?.code===code&&/^[0-9a-f]{32}$/.test(previous.resume||'')?previous.resume:null;const query=(create?'create=1':'code='+encodeURIComponent(code))+'&fighter='+(Number(hero.value)||0)+(resume?'&resume='+resume:'');let s;try{s=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/arena/raid?'+query)}catch{set('expStatus','接続できません');return}socket=s;s.onmessage=e=>{if(socket!==s)return;let m;try{m=JSON.parse(e.data)}catch{return}
 if(m.type==='welcome'){myId=m.id;resumeToken=m.resume;rejoined=m.rejoined===true;if(rejoined&&K.validFighter(m.fighter))hero.value=String(m.fighter);else send({type:'fighter',fighter:Number(hero.value)||0});if(create)send({type:'rules',hard:hard.value==='hard'})}
 if(m.type==='room'){room=m.room;remember(room.code,resumeToken);show('expRoom',true);show('expRaidEntry',false);set('expRoomCode','ROOM '+room.code);set('expCount',room.members.length+'/4'+(room.reserved?' · 再接続待ち '+room.reserved:'')+(room.running?' · 討伐中':''));set('expStatus',rejoined?'前回のレイドに復帰しました。':'');n('expMembers').textContent='';for(const p of room.members){let li=document.createElement('li');li.textContent=(p.id===room.host?'部屋主 · ':'')+p.label+' / '+K.names[p.fighter];n('expMembers').appendChild(li)}n('expInvite').value=location.origin+'/arena/?raid='+room.code;n('expRaidStart').disabled=room.host!==myId||room.running;hero.disabled=room.running;hard.disabled=room.host!==myId||room.running;hard.value=room.hard?'hard':'normal';if(!room.running&&scene==='expedition-game'&&state?.status==='running')setup()}
 if(m.type==='snapshot'){if(scene!=='expedition-game'&&m.state.status==='running')start(m.state);else if(scene==='expedition-game')state=m.state}
 if(m.type==='error')set('expStatus',m.message)};s.onclose=()=>{if(socket!==s)return;socket=null;room=null;closeInvite();setup();set('expStatus',myId!=='solo'?'接続が切れました。「前回のレイドに戻る」で90秒以内に戦闘へ復帰できます。':'部屋に参加できませんでした。満員・有効期限・通信状況を確認してください。')};s.onerror=()=>set('expStatus','通信できませんでした')}
 n('expCreate').onclick=()=>connect(true);n('expJoin').onclick=()=>connect(false,n('expCode').value.trim().toUpperCase());n('expRecent').onclick=()=>{const v=recent();if(v){n('expCode').value=v.code;connect(false,v.code)}};n('expRaidBack').onclick=()=>{disconnect();setup()};n('expRaidStart').onclick=()=>send({type:'start',hard:hard.value==='hard'});n('expShowQR').onclick=n('expBattleInvite').onclick=openInvite;n('expQrClose').onclick=closeInvite;n('expInviteDialog').addEventListener('close',clear);
 async function copyInvite(source,status){try{await navigator.clipboard.writeText(n(source).value);set(status,'招待URLをコピーしました')}catch{n(source).select();set(status,'招待URLをコピーしてください')}}
 n('expCopy').onclick=()=>copyInvite('expInvite','expStatus');n('expQrCopy').onclick=()=>copyInvite('expQrURL','expQrStatus');
 const map={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'jump',ArrowDown:'down',s:'down',' ':'jump',f:'jump',g:'attack',h:'heavy',t:'special',y:'guard',r:'grab'};
 window.addEventListener('keydown',e=>{if(scene!=='expedition-game'||n('expInviteDialog').open)return;const a=map[e.key]||map[e.key.toLowerCase()];if(a){e.preventDefault();keys[a]=true}});
 window.addEventListener('keyup',e=>{const a=map[e.key]||map[e.key.toLowerCase()];if(a)keys[a]=false});window.addEventListener('blur',clear);
 const stick=n('expStick');function move(e){if(pointer!==e.pointerId)return;const r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);touch.x=Math.max(-1,Math.min(1,x));touch.y=Math.max(-1,Math.min(1,y));n('expKnob').style.transform='translate('+touch.x*24+'px,'+touch.y*24+'px)'}
 stick.addEventListener('pointerdown',e=>{if(pointer!==null)return;pointer=e.pointerId;stick.setPointerCapture?.(e.pointerId);move(e)});stick.addEventListener('pointermove',move);for(const t of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(t,e=>{if(e.pointerId===pointer){pointer=null;touch.x=touch.y=0;n('expKnob').style.transform=''}});
 for(const b of document.querySelectorAll('#expTouch button[data-exp-act]')){const a=b.dataset.expAct;b.addEventListener('pointerdown',e=>{b.setPointerCapture?.(e.pointerId);touch[a]=true});for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>touch[a]=false)}
 function input(){if(n('expInviteDialog').open)return K.blank();let i={...touch};i.y=touch.y||(keys.down?1:0)-(keys.up?1:0);i.x=touch.x||(keys.right?1:0)-(keys.left?1:0);if(keys.up&&!keys.special)i.jump=true;for(const a of ['jump','attack','heavy','special','grab','guard'])i[a]=i[a]||!!keys[a];return i}
 const skies=['eternal-night','gathering-hall'].map(name=>{if(typeof Image==='undefined')return null;const img=new Image();img.src='./'+name+'.webp';return img});
 const tau=Math.PI*2,ink='#0a0c1b',bone='#fff1cb';
 function path(d,fill,stroke,w=1){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}}
 function orb(x,y,r,col,stroke,w=1){c.beginPath();c.arc(x,y,r,0,tau);if(col){c.fillStyle=col;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}}
 function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 function seal(x,y,r,spin,col,N){
  c.save();c.translate(x,y);c.rotate(spin);orb(0,0,r,null,col,1);orb(0,0,r*.89,null,col);
  for(let i=0;i<N;i++){c.rotate(tau/N);path('M-5 '+(-r)+' l5 -13 5 13 -5 9Z',ink,col);c.fillStyle=col;c.fillRect(-.6,-r*.86,1.2,6)}
  c.restore()
 }
 function scenery(s,col,t){
  const img=skies[s.kind==='raid'||s.chapter?0:1];
  c.fillStyle='#151830';c.fillRect(0,0,960,540);
  if(img?.naturalWidth){const z=Math.max(1000/img.width,565/img.height);c.drawImage(img,480-img.width*z/2+Math.sin(t*.004)*13,270-img.height*z/2,img.width*z,img.height*z)}
  c.fillStyle='#080d20aa';c.fillRect(0,0,960,540);glow(490,310,435,col+'44');
  const g=c.createLinearGradient(0,245,0,540);g.addColorStop(0,'#11193300');g.addColorStop(.55,col+'55');g.addColorStop(1,'#05091a');c.fillStyle=g;c.fillRect(0,245,960,295);
  for(let j=0;j<3;j++){c.save();c.globalAlpha=.09;for(let i=0;i<6;i++)glow(((i*249+t*(.18+j*.19))%1510)-220,340+j*64+17*Math.sin(i+t*.02),190,col+'88');c.restore()}
  for(let side of [-1,1]){
   c.save();c.translate(side===1?0:960,0);c.scale(side,1);
   path('M0 0H175 Q41 35 38 214 L47 217 43 242 32 247 39 540H0Z','#080c19');
   path('M14 205 Q21 45 154 0 M30 240 L32 435',null,'#977e6055',2);
   for(let i=0;i<16;i++){let x=187-i*7,y=i*12;c.save();c.translate(x,y);c.rotate(.45);c.strokeStyle='#070b16';c.lineWidth=3;c.beginPath();c.ellipse(0,0,4,10,0,0,tau);c.stroke();c.restore()}
   path('M74 188L94 210 75 260 57 210Z',ink,'#877659',2);glow(75,219,43,col+'aa');path('M75 200L82 216 75 240 67 216Z',bone,col);c.restore()
  }
  for(let i=0;i<98;i++){let x=(i*227+t*.18)%986+Math.sin(t*.017+i)*12,y=540-(i*93+t*(.21+i%6*.12))%540;c.globalAlpha=.46+.39*Math.sin(t*.04+i);orb(x,y,i%5*.36+.35,i%3?col:bone)}c.globalAlpha=1;
  path('M102 388H858L840 414 732 432 682 481 581 457 480 530 350 452 222 439 119 409Z',ink,'#79624c',2);
  for(let i=0;i<18;i++){c.save();c.translate(123+42*i,390);path('M-21 0H21L16 16 0 27 -16 16Z',i%2?'#242132':'#302b37','#826854');path('M-7 10L0 2 7 10 0 19Z',ink,col+'88');c.restore()}
  seal(480,433,47,t*.004,col+'66',12);path('M103 390H857',null,col,5);path('M103 387H857',null,bone,2);
 }
 function monarch(s,b,col,t){
  if(b.dead)return;
  const a=b.attack,w=a?.t?1-a.t/a.total:0,u=a?.age?a.age/a.len:0,drive=Math.sin(u*Math.PI),beast=b.style==='beast',abyss=b.style==='abyss',v=b.variant;
  const robe=b.flash?'#efe3bf':abyss?'#291f46':beast?'#472235':'#18172c';
  c.save();c.translate(b.x,b.y);c.scale(b.face*b.r/55,b.r/55);
  if(b.inv%6>2)c.globalAlpha=.54;
  const pulse=Math.sin(t*.055),lean=(b.stun?-.33:w*-.14+drive*.28);
  c.rotate(lean);c.translate(0,pulse*2+w*7);
  glow(0,-57,93,col+'77');
  if(abyss){
   seal(0,-73,61,t*.006,col+'bb',16);seal(0,-73,49,-t*.009,'#fff0ceaa',8);
   for(let i=-4;i<=4;i++){
    c.save();c.translate(0,-58);c.rotate(i*.43+Math.sin(t*.045+i)*.1+drive*i*.08);
    path('M-8 0Q-21 -36 -9 -62L-6 -39Q6 -66 0 -100 Q22 -55 9 -33L20 -48Q15 -10 0 0Z',robe,col,1);
    path('M0 -8Q9 -40 1 -78Q6 -27 -5 -12Z',col+'99');c.restore()
   }
   for(const k of [-1,1]){
    c.save();c.scale(k,1);c.translate(31,-49+10*Math.sin(t*.053+k)+drive*19);c.rotate(.28*k+w*.5);
    path('M0 -11Q12 -29 24 -22L24 -9 34 -13 29 6 11 18 -6 5Z',robe,col,1.5);
    for(let j=0;j<4;j++){c.save();c.translate(j*7,6);c.rotate((1.4-j)*(.26+w*.24));path('M-4 0L3 0Q7 18 -4 30L-2 14Z',bone,ink,1.5);c.restore()}c.restore()
   }
   path('M-33 -91L-18 -79 0 -102 18 -79 33 -91 23 -42 12 -28 0 -5 -10 -32 -22 -40Z',robe,bone,1.8);
   path('M-22 -59 Q0 -90 22 -59 Q0 -31 -22 -59Z',bone,col,2);orb(0,-60,11,col);orb(0,-60,7,ink);orb(3,-64,2.6,'white');
   for(let j=0;j<3;j++)path('M-19 '+(-46+j*8)+' l19 11 19 -11',null,col,1);
  }else if(beast){
   for(let j=0;j<4;j++){
    c.save();c.translate(j%2?29:-33,-42);c.rotate(Math.sin(t*.15+j*2)*(.08+drive*.53));
    path('M-18 -7L13 1 1 24 21 35 22 43 -9 42 -16 26Z',robe,col,1.6);
    path('M5 40l8 -9 3 7 4 -6 7 11Z',bone,ink);c.restore()
   }
   path('M-38 -19Q-98 -32 -87 -100Q-76 -59 -45 -76L-54 -94 -9 -75 -14 -99 26 -77 51 -54 27 -21Z',robe,col,2);
   for(let i=0;i<5;i++)path('M'+(-54+i*16)+' -67 q23 12 16 36l-9 -21Z',col+'77');
   c.translate(37+drive*14,-46+w*13);c.rotate(drive*.3);
   path('M-24 0L-43 -53 -15 -32 -4 -57 9 -28 41 -12 33 1 -4 5Z',bone,ink,3);
   path('M-8 -26L18 -15 -2 -9Z',ink);orb(3,-16,3,col);path('M3 0l6 13 5 -13 5 9 4 -11 5 16 6 -16',bone,ink);
   c.rotate(.22+drive*.55);path('M-12 0L27 7 35 1 29 18 -10 17Z',robe,col,2)
  }else{
   const wing=b.style==='rush',magic=b.style==='rain',fire=b.style==='fire',bulk=b.style==='slam';
   if(magic||!b.stock)seal(0,-66,41,-t*.012,col+'aa',10);
   for(let k=0;k<(wing?7:4);k++){
    c.save();c.translate(-7,-64);c.rotate(-.18-k*(wing?.31:.19)+.09*Math.sin(t*.065+k)+drive*.28);
    path('M0 1Q-13 20 -5 42L-13 32Q-8 56 2 76 Q19 23 2 0Z',robe,col+'99',1.4);c.restore()
   }
   for(const k of [-1,1]){c.save();c.translate(k*11,-28);c.rotate(k*(.21+drive*.33));path('M-7 0H6L4 20 13 28 -7 28Z',ink,bone,1);c.restore()}
   path('M-20 -68L19 -69 33 -9 6 -19 0 -8 -12 -25 -35 -13Z',robe,col,2);
   for(let j=0;j<3;j++)path('M-18 '+(-60+9*j)+'l18 12 18 -12 -18 17Z',j===0?bone:col+'99');
   c.save();c.translate(0,-77);c.rotate(-lean*.6);
   for(let k of [-1,1]){c.save();c.scale(k,1);c.rotate(.13*(v%4));path(bulk?'M11 -4L46 -12 23 12 33 15 12 19Z':'M8 -10Q31 -17 24 -47 Q43 -18 11 2Z',robe,col,2);c.restore()}
   path('M-22 -17L-8 -26 14 -24 24 -8 14 10 1 19 -18 9Z',bone,ink,2);
   path('M-20 -12L0 -6 21 -12 11 4 0 13 -10 4Z',ink);
   path('M-13 -5L-3 -1 -6 2Z M13 -5L3 -1 6 2Z',col);
   if(fire||!b.stock||v%3===0)path('M-19 -19L-24 -44 -8 -29 0 -51 10 -28 23 -42 18 -18 0 -13Z','#9d714b',bone,1.5);
   orb(0,-20,4,col,ink);c.restore();
   c.translate(21,-41);c.rotate(a?.type==='slash'&&u?u*2.34-.38:.46-w*.96+drive*1.3);
   path('M-3 28L-2 -55H3L3 28Z','#b48e63',ink,2);
   if(magic||fire){orb(0,-60,15,ink,col,2);glow(0,-60,28,col+'dd');path('M0 -80L8 -60 0 -45 -8 -60Z',bone,col)}
   else if(bulk)path('M-21 -33L-29 -74 0 -67 28 -74 23 -31 0 -44Z',robe,bone,2);
   else path('M-17 -13L-6 -19 -5 -57 0 -86 7 -62 6 -19 17 -13 0 -9Z',bone,col,2);
   orb(0,0,8,robe,bone,2)
  }
  c.restore()
 }
 function draw(){
  const s=state;if(!s)return;
  const b=s.boss,a=b.attack,t=s.frame-s.intro,col=({fire:'#ff995c',slam:'#ffcf75',rain:'#baabff',rush:'#78efec',knight:'#ffd383',beast:'#ff675d',abyss:s.kind==='raid'?'#56eada':'#c19bff'})[b.style];
  scenery(s,col,t);
  if(a&&!a.age){
   c.save();c.fillStyle='#f02a454a';c.strokeStyle='#ff7181';c.lineWidth=2;
   const zone=(x,y,w,h)=>{c.fillRect(x,y,w,h);c.strokeRect(x,y,w,h);c.fillStyle='#ff6979';c.fillRect(x,y+h-4,w*(1-a.t/a.total),4);c.fillStyle='#f02a454a'};
   if(a.type==='fall')for(const x of a.lanes)zone(x-36,0,72,388);
   if(a.type==='dive')zone(a.x-78,308,156,80);
   if(a.type==='wave')zone(72,342,816,46);
   if(a.type==='rush')zone(Math.min(a.from,a.x)+19*b.face-46,302,Math.abs(a.x-a.from)+92,86);
   if(a.type==='slash')zone(b.x+(b.face>0?-30:-160),176,190,212);
   c.restore()
  }
  const u=s.intro&&s.form?1-s.intro/144:1;
  if(u<.43)monarch(s,{...b,style:K.forms[s.form-1][1],r:K.forms[s.form-1][3],flash:u>.36},bone,t);
  else monarch(s,b,col,t);
  for(const fx of b.effects||[])tacticalFX(c,{...fx,x:b.x,y:b.y-b.r*.7},t);
  if(a?.age)for(let [x,y,r] of a.points){
   c.save();c.translate(x,y);glow(0,0,r*2,col+'bb');
   if(a.type==='fall')path('M-12 -146L0 -87 14 -146 10 -5 0 34 -12 -6Z',bone,col,4);
   else if(a.type==='wave'||a.type==='dive'){c.scale(x<b.x?-1:1,1);path('M-92 13Q-44 9 -9 -46L-7 -14 14 -29 29 19H-91Z',col,bone,2)}
   else {c.scale(b.face,1);path('M-107 -36 Q43 -59 32 8 Q23 39 -104 42Q93 0 -107 -36Z',col+'bf',bone,2)}
   c.restore()
  }
  for(const p of s.players){
   if(p.down||p.dead)continue;
   for(const h of [p,p.twin]){
    if(!h||h.dead)continue;
    const f=h.f||FIGHTERS[p.fighter],fig={...h,f,i:0};c.save();
    if(h.inv%5>2)c.globalAlpha=.5;
    avatar(c,fig,h.x,h.y,1,h.face,t,true);arenaFX(c,fig,{frame:t,players:[fig,b]});
    if(h.guard)orb(h.x,h.y-27,36,'#87f9ff44','#99ffff',2);
    const strike=h.attack;
    if(strike?.r&&strike.t>=strike.start&&strike.t<strike.start+strike.active){const box=hitbox(fig,strike);glow(box.x,box.y,box.r*1.6,'#fff6b978');orb(box.x,box.y,box.r,null,'#fffce2aa',2)}
    c.restore()
   }
   if(p.id===myId){
    const role=FIGHTERS[p.fighter].role,info=role==='command'?SPELLS[p.spell||0].name+' '+Math.floor(p.energy)+'MP':role==='resonance'?'♪ '+(p.notes||0)+'/3':p.anchorClock?'巻戻し '+(p.anchorClock.left/60).toFixed(1):p.wind===3?'全開 ×1.2':role==='automaton'?'巻 '+(p.wind||0)+'/3':p.revenge?'×'+p.revenge.toFixed(1):role==='relic'?(p.relicTimer?'回復 '+Math.ceil(p.relicTimer/60)+'秒':'遺物 '+p.relic):role==='trap'?'結晶 '+(p.stepsLeft??3):role==='harvest'?'鉱晶 '+p.ore:p.limit>=100?'臨界 ×1.2':role==='limitblade'?'月鋼 '+Math.floor(p.limit||0):'';
    c.fillStyle=ink;c.fillRect(p.x-42,p.y-91,84,4);c.fillStyle='#ffd884';c.fillRect(p.x-42,p.y-91,.84*p.powerMeter,4);
    if(info){c.font='bold 14px sans-serif';c.textAlign='center';c.fillStyle=bone;c.fillText(info,p.x,p.y-115)}
   }
   c.font='bold 14px sans-serif';c.textAlign='center';c.fillStyle=ink;c.fillRect(p.x-44,p.y-111,88,20);c.fillStyle=p.id===myId?'#aefff8':bone;c.fillText((p.id===myId?'自分':p.label)+' '+Math.floor(p.damage)+'%',p.x,p.y-96,84);
  }
  for(const m of s.effects||Object.values(s.pairs)){
   for(const z of m.particles)orb(z.x,z.y,z.size,z.color);
   for(const z of m.bolts){if(z.style==='cart'){mountFX(c,z.x,z.y+16,t);continue}glow(z.x,z.y,z.r*3,'#62f8ffbb');orb(z.x,z.y,z.r,bone,'#6bdaff',2)}
   for(const z of m.traps)orb(z.x,z.y,9,'#ee8e44',bone);
   for(const z of m.stage?.platforms.slice(1)||[]){if(resourcePlatform(c,z))continue;c.fillStyle=col;c.fillRect(z.x,z.y,z.w,6)}
  }
  if(u<1){
   c.save();c.translate(b.x,b.y-80);c.globalAlpha=Math.sin(u*Math.PI);
   seal(0,0,32+164*u,5*u,bone,16);seal(0,0,48+127*u,-3*u,col,12);
   for(let j=0;j<64;j++){c.rotate(2.4);let r=Math.abs(u-.4)*(200+j*9);path('M0 '+r+'l4 16 -4 18 -4 -16Z',j%3?col:bone)}
   c.restore();c.fillStyle='rgba(255,244,201,'+Math.max(0,1-11*Math.abs(u-.43))+')';c.fillRect(0,0,960,540)
  }
  set('expBossName',b.name+(s.chapter===1&&s.kind==='story'?' '+(s.form+1)+'/3':''));
  set('expBossHP',b.stock?'◆×'+b.lives+'  '+Math.floor(b.damage)+'%':Math.ceil(b.hp)+' / '+b.maxHp+' HP');
  n('expBossFill').style.width=(100*(b.stock?b.lives/(s.hard?5:3):b.hp/b.maxHp))+'%';
  let sec=Math.ceil(s.remaining/60);set('expTime',Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'));
  set('expPartyHP',s.players.map(p=>(p.id===myId?'自分':p.label)+' ◆×'+p.lives+' '+Math.floor(p.damage)+'%'+(p.disconnected?' (再接続待ち)':'')).join('　'));set('expEvent',s.event);
 if(!finished&&s.status!=='running'){finished=true;show('expResult',true);const won=s.status==='won';if(won)victoryTheme((s.players.find(p=>p.id===myId)||s.players[0])?.fighter);set('expResultTitle',won?'討伐成功':'敗北');set('expResultText',won?(s.kind==='raid'?'仲間と王骸を討ち果たした。':s.chapter===1?(arenaLore[K.names[s.players[0].fighter]]?.[5]||'永夜の王を討ち果たした。'):(arenaLore[K.names[s.players[0].fighter]]?.[4]||'宿敵を討ち果たした。')):'再び立ち上がれ。');show('expNext',won&&kind==='story'&&s.chapter===0);show('expRetry',kind==='story'&&!won);if(won&&kind==='story'&&s.chapter===1)try{localStorage.setItem('brawlarena.story.'+hero.value+'.'+hard.value,'1')}catch{}}}
 function loop(now){try{if(scene==='expedition-game'&&state){let d=last?Math.min(100,now-last):0;last=now;if(kind==='story'){acc+=d;while(acc>=1000/60){K.step(state,{solo:input()});acc-=1000/60}}else if(now-sent>33){sent=now;send({type:'input',input:input()})}draw()}}finally{requestAnimationFrame(loop)}}requestAnimationFrame(loop);
 if(online&&typeof location!=='undefined'){const code=new URLSearchParams(location.search).get('raid');if(/^[A-F0-9]{12}$/.test(code||'')){enter('raid');n('expCode').value=code;connect(false,code)}}
}

