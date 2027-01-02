import {flight,paintFlight} from './star-flight.mjs';
import {duel} from './drake-combat.mjs';
export {duel};

function paint(c,s,atlas){
 const {blue,red,time:t}=s;
 const cyan='#77e7ff',flame='#ff7952',gold='#ffe296';
 function circle(x,y,r,color,width=0){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);
  if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
  else{c.fillStyle=color;c.fill()}
 }
 function ray(x,y,angle,n,color,width){
  c.beginPath();c.moveTo(x,y);
  c.lineTo(x+Math.cos(angle)*n,y+Math.sin(angle)*n);
  c.lineWidth=width;c.strokeStyle=color;c.stroke();
 }
 c.clearRect(0,0,960,540);
 for(let i=0;i<52;i++)circle((i*137+960-t*(1+i%3)%960)%960,i*89%540,i%3+1,'#ffeeaa74');
 if(s.ring){
  const {x,y}=s.ring;
  circle(x,y,42,gold,4);circle(x,y,50+Math.sin(t*.1)*4,gold,1);
  for(let i=0;i<8;i++)ray(x,y,i*Math.PI/4+t*.02,34,'#ffe29670',2);
  circle(x,y,10,gold);
 }
 c.font='bold 24px serif';c.textAlign='center';
 const tau=Math.PI*2;
 function gem(x,y,r,color){
  c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.72,y);c.lineTo(x,y+r);c.lineTo(x-r*.72,y);c.closePath();
  c.fillStyle=color;c.fill();c.strokeStyle='#fff7bc';c.lineWidth=2;c.stroke()
 }
 if(s.mark){
  const {x,y,t:left}=s.mark;
  circle(x,y,74,left>0?'#fc263342':'#fff4b6b5');
  circle(x,y,74,'#ff616a',3);
  if(left>0)circle(x,y,left*1.08,'#fff0cb',3);
  for(let i=0;i<4;i++)ray(x,y,i*tau/4,83,'#ffb8a6',2)
 }
 for(const g of s.gates){
  c.save();c.translate(g.x,g.y);c.rotate(g.angle);
  c.globalAlpha=.55+.4*Math.cos(g.t*.32);
  ray(0,0,0,62,'#ff9352ac',4);
  for(let i=0;i<2;i++){
   const x=21+i*15-g.t*.2;
   ray(x,0,2.43,16,gold,6);ray(x,0,-2.43,16,gold,6)
  }
  c.restore()
 }
 if(s.warn){
  const {kind,angle}=s.warn;
  const n=[1,s.hard?9:7,s.hard?19:14,3][kind];
  c.setLineDash([15,10]);
  for(let i=0;i<n;i++){
   const a=angle+(kind===1?(i-(n-1)/2)*.22:tau*i/n);
   ray(red.x,red.y,a,kind?238:310,'#ff553f78',kind?6:26);
   ray(red.x,red.y,a,kind?238:310,'#ffdaa8',3)
  }
  c.setLineDash([])
 }
 if(s.defense){
  const {x,y,hp}=s.lamp;
  circle(x,y,38,'#080d2fd9');circle(x,y,38,gold,3);
  gem(x,y,24+Math.sin(t*.1)*4,'#29cce8');gem(x,y,12,'#fffede');
  for(let i=0;i<6;i++)gem(x+39*Math.cos(i*tau/6),y+39*Math.sin(i*tau/6),8,i<hp?gold:'#482f38');
  for(const f of s.foes){
   c.save();c.translate(f.x,f.y);
   if(f.t<32)circle(0,0,58-f.t,'#ffa583',3);
   c.rotate(Math.atan2(y-f.y,x-f.x)-Math.PI/2);
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1);c.rotate(.24*Math.sin(f.t*.21));
    c.beginPath();c.moveTo(4,10);c.lineTo(41,-24);c.lineTo(27,6);c.lineTo(23,1);c.lineTo(14,16);
    c.fillStyle=f.tank?'#972450':'#28112d';c.fill();c.strokeStyle='#ff9b63';c.lineWidth=3;c.stroke();c.restore()
   }
   gem(0,0,f.tank?26:19,'#c22446');gem(0,2,8,'#fff1b9');c.restore();
   for(let j=0;j<f.hp;j++)circle(f.x+(j-(f.hp-1)/2)*8,f.y+30,3,flame)
  }
 }
 for(const p of [red,blue]){
  if(s.defense&&p===red)continue;
  const own=p===blue,enemy=own?(s.defense?s.target:red):blue,col=own?cyan:flame;
  const side=(p.dash?Math.cos(p.angle):enemy.x-p.x)>=0?1:-1;
  const frame=p.fire?5:p.dash?2:[0,1,2,3,2,4][Math.floor((t+(own?0:16))/6)%6];
  c.save();c.translate(t?p.x:own?98:862,p.y);
  if(!own&&t){
   if(p.armor){
    circle(0,0,69,'#0e102a90',9);
    c.beginPath();c.arc(0,0,69,-tau/4,tau*(p.armor/p.max-.25));c.strokeStyle='#dfaeff';c.lineWidth=6;c.stroke()
   }else{
    circle(0,0,71+4*Math.sin(t*.2),gold,5);
    for(let i=0;i<4;i++)gem(Math.cos(i*tau/4)*73,Math.sin(i*tau/4)*73,11,gold)
   }
  }
  if(own&&s.burst)circle(0,0,170-s.burst*8,cyan,4);
  if(p.guard){
   circle(0,0,64,'#89ebff56');
   circle(0,0,64,cyan,4);
  }
  if(p.dash){
   ray(0,0,p.angle+Math.PI,172,col+'77',31);
   ray(0,0,p.angle,108,'#fff9d5',6);
  }
  c.save();c.scale(side,1);
  c.rotate(p.dash?Math.atan2(Math.sin(p.angle),Math.abs(Math.cos(p.angle))):p.stun?-.39:Math.max(-.32,Math.min(.32,p.vy*.06)));
  if(p.safe&&t%8<4)c.globalAlpha=.6;
  if(atlas.naturalWidth)c.drawImage(atlas,frame%3*240,(Math.floor(frame/3)+(own?0:2))*240,240,240,-95,-94,176,176);
  else circle(0,0,32,col);
  c.restore();c.restore();
  if(!t)continue;
  if(own){
   if(blue.charge)for(const k of [-1,1])gem(p.x+52*k*Math.cos(t*.05),p.y+52*k*Math.sin(t*.05),13,cyan);
   circle(p.x,p.y,13,'#041737');circle(p.x,p.y,10,cyan);circle(p.x,p.y,7,'white')
  }else if(s.warn||p.open){
   const label=s.warn?['突撃','扇弾','花火','螺旋'][s.warn.kind]:'突撃可';
   const y=p.y<120?p.y+95:p.y-92;
   c.fillStyle='#08121dea';c.fillRect(p.x-48,y-23,96,32);
   c.fillStyle=gold;c.fillText(label,p.x,y+1)
  }
 }
 for(const b of s.shots){
  if(b.owner===blue){
   ray(b.x,b.y,b.angle+Math.PI,32,b.kind==='counter'?'#abff90':cyan,9);
   circle(b.x,b.y,6,'#fff')
  }else{
   circle(b.x,b.y,13,'#220c28');
   if(b.kind==='shard')gem(b.x,b.y,12,'#ff8a10');
   else circle(b.x,b.y,10,b.kind==='pulse'?'#ff489d':flame);
   circle(b.x,b.y,5,'#fffad5')
  }
 }
 for(const f of s.sparks){
  c.globalAlpha=f.t/21;
  circle(f.x,f.y,4*(21-f.t),f.color,5);
  for(let i=0;i<13;i++)ray(f.x,f.y,i*.484,7*(21-f.t),f.color,4);
 }
 c.globalAlpha=1;
 if(s.flash&&!s.rest){
  const y=blue.y<120?510:34;
  c.fillStyle='#08121dde';c.fillRect(348,y-25,264,35);
  c.fillStyle=gold;c.fillText(s.caption,480,y)
 }
 if(s.rest){
  c.fillStyle='#071327d9';c.fillRect(290,225,380,90);
  c.fillStyle=gold;c.font='bold 42px serif';c.fillText(s.down,480,285);
 }
}

function install(duel,paint,flight,paintFlight,base,markup,edition){
 const open=$('dragonOpen');
 if(!open?.addEventListener)return;
 open.addEventListener('click',()=>{
  if($('dragonDialog'))return;
  document.body.insertAdjacentHTML('beforeend',markup);
  const dlg=$('dragonDialog'),canvas=$('drakeSky'),c=canvas.getContext('2d');
  let atlas=new Image();
  const keys=new Set(),events=new AbortController();
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal,capture:true});
  const buttons=[...dlg.querySelectorAll('[data-skill]')],start=$('drakeStart'),pause=$('drakePause');
  const status=$('drakeStatus'),level=$('drakeLevel'),cover=$('drakeCover');
  let match,run=false,raf=0,then=0,carry=0,stick=null,firePointer=null,action=-1;
  const tabs=[$('drakeDuel'),$('drakeRace'),$('drakeDefense')],hint=$('drakeHint'),guide=$('drakeGuide');
  const duelGuide=guide.textContent,duelHint=hint.textContent;
  const seconds=n=>(n/60).toFixed(2)+' 秒';
  const today=()=>Math.floor((Date.now()+32400000)/86400000);
  let race=false,daily=false,defense=false;
  const battleHint=()=>defense?'中央の灯火を守れ。連射で３波を迎撃！':duelHint;
  const battle=()=>duel(level.value==='hard',freq=>tone(freq,.12),defense);
  const recordKey=()=>'brawl.star-flight.v1.'+edition+(daily?'.day':'.fixed');
  function readBest(day){
   try{
    const r=JSON.parse(localStorage.getItem(recordKey()));
    if(r?.day===day&&Number.isInteger(r.score)&&r.score>0&&Array.isArray(r.trace)&&
       r.trace.length>2&&r.trace.length<=1500&&r.trace.length%2===0&&r.trace.every(Number.isFinite))return r
   }catch{}
   return null
  }
  function course(){
   const day=daily?today():0;
   return flight(day,freq=>tone(freq,.1),readBest(day))
  }
  function finishRace(s){
   hint.textContent=s.hits+' / 24環　'+seconds(s.score)+'（加算 '+seconds(s.penalty)+'）';
   if(s.hits<18)return 'あと'+(18-s.hits)+'環で記録成立';
   if(s.best&&s.best.score<=s.score)return s.result+'　自己ベスト '+seconds(s.best.score);
   try{
    if(!daily||s.day===today()){
     localStorage.setItem(recordKey(),JSON.stringify({day:s.day,score:s.score,trace:s.trace}));
     return s.result+'　新記録！'
    }
   }catch{return s.result+'　保存不可'}
   return s.result+'　日替わり終了'
  }
  function backdrop(){
   const art=race?(daily?'eclipse':'stars'):(level.value==='hard'?'lava':'ice');
   canvas.style.backgroundImage='linear-gradient(#06132533,#06132570),url('+base+'view-'+art+'.webp)'
  }
  function menu(){
   match=race?course():battle();
   $('drakeRed').style.fontVariantNumeric='tabular-nums';
   tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===(defense?2:Number(race)))));
   canvas.setAttribute('aria-label',race?'星環疾走　上下で飛行、左右で速度調整':'空中戦　ドラッグまたは矢印キーで飛行');
   status.textContent=race?'星環疾走':defense?'灯火防衛':'蒼天の一騎討ち';
   hint.textContent=race?(match.s.best?'残影に挑戦　自己ベスト '+seconds(match.s.best.score):'青か金の輪を18個通過で記録成立'):battleHint();
   level.textContent=race?(daily?'‹　日替わり ・ 永夜の日食　›':'‹　固定 ・ 星詠みの塔　›'):
     (level.value==='hard'?'‹　紅蓮の城塞 ・ 上級　›':'‹　氷天の聖堂 ・ 通常　›');
   guide.textContent=race?'上下に飛び、左右で速度を調整。白い点を輪に合わせよう。４連続で加速、金は即加速＋突進回復。赤い結晶を障壁で弾くと加速。衝突＋1.5秒、輪を逃すと＋2秒。記録と残影はこの端末に保存。日替わりは日本時間０時更新。':defense?'飛行しながら長押し連射。灯火に一番近い敵を狙う。突撃で重装機も一撃！　敵が６機到達するか自機が３回撃墜されると敗北。反撃で弾を返して双翼を呼ぼう。':duelGuide;
   buttons.forEach((b,i)=>b.firstChild.data=(race?['突進','減速','障壁']:['突撃','連射','反撃'])[i]);
   start.textContent=race?'飛行開始':'出撃';
   backdrop();draw()
  }
  tabs.forEach((tab,i)=>on(tab,'click',()=>{
   if(run||level.hidden)return;
   race=i===1;defense=i===2;menu()
  }));
  function draw(){
   const s=match.s;
   if(race){
    paintFlight(c,s,atlas);
    const a='星環 '+s.hits+'/24　金 '+s.gold;
    if($('drakeBlue').textContent!==a)$('drakeBlue').textContent=a;
    if(!s.time||s.result||s.time%3===0)$('drakeRed').textContent=seconds(s.time+s.penalty);
   }else{
    paint(c,s,atlas);
    for(const [p,id] of [[s.blue,'drakeBlue'],[s.red,'drakeRed']]){
     let label='◆'.repeat(p.stocks)+'◇'.repeat(3-p.stocks)+' '+p.damage+'%';
     if(p===s.blue)label+=p.charge?' 双翼':' '+s.graze+'/6';
     else if(defense)label='第'+s.wave+'波　灯火 '+s.lamp.hp+'/6';
     else label='◆'.repeat(p.stocks)+(p.armor?' 装甲 '+p.armor:' 突撃 '+Math.ceil(p.open/60)+'秒');
     if($(id).textContent!==label)$(id).textContent=label;
    }
   }
   buttons.forEach((b,i)=>{
    const left=s.blue.cd[i];
    const text=left?(left/60).toFixed(1)+'秒':i!==2&&s.blue.charge?'強化':b.dataset.key;
    if(b.lastElementChild.textContent!==text)b.lastElementChild.textContent=text;
   });
  }
  function resetStick(){
   stick=null;
   $('drakePad').firstElementChild.style.transform='';
  }
  function freeze(label){
   run=false;keys.clear();resetStick();action=-1;firePointer=null;
   cancelAnimationFrame(raf);
   cover.hidden=false;pause.hidden=true;
   level.hidden=!match.s.result;
   for(const tab of tabs)tab.disabled=!match.s.result;
   status.textContent=label;
   if(race&&match.s.result)status.textContent=finishRace(match.s);
   if(defense&&match.s.result)hint.textContent='第'+match.s.wave+'波　撃破 '+match.s.kills+'機　灯火 '+match.s.lamp.hp+'/6';
   start.textContent=match.s.result?'再戦':'再開';
  }
  function frame(now){
   if(!run)return;
   carry+=Math.min(80,now-then);then=now;
   while(carry>=1000/60){
    const x=stick?stick.dx:keys.has('ArrowRight')-keys.has('ArrowLeft');
    const y=stick?stick.dy:keys.has('ArrowDown')-keys.has('ArrowUp');
    const held=!race&&(firePointer!==null||keys.has('KeyX'));
    match.tick(x,y,action<0&&held?1:action);
    action=-1;carry-=1000/60;
   }
   draw();
   if(match.s.result)freeze(match.s.result);
   else raf=requestAnimationFrame(frame);
  }
  on(level,'click',()=>{
   if(race)daily=!daily;
   else level.value=level.value==='hard'?'normal':'hard';
   menu()
  });
  on(start,'click',()=>{
   if(run)return;
   if(!level.hidden){
    match=race?course():battle();
    hint.textContent=race?'白い点を輪へ。赤い結晶は障壁で反射。':battleHint();
    draw()
   }
   for(const tab of tabs)tab.disabled=true;
   cover.hidden=true;pause.hidden=false;run=true;
   carry=0;then=performance.now();raf=requestAnimationFrame(frame);
  });
  on(pause,'click',()=>freeze('一時停止'));
  on(window,'blur',e=>{if(e.target===window&&run)freeze('一時停止')});
  on(document,'visibilitychange',()=>{if(document.hidden&&run)freeze('一時停止')});
  on(window,'keydown',e=>{
   if(!run||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyZ','KeyX','KeyC','KeyP'].includes(e.code))return;
   e.stopImmediatePropagation();e.preventDefault();
   if(e.repeat)return;
   if(e.code==='KeyP')return freeze('一時停止');
   if(e.code==='KeyX'&&!race)keys.add(e.code);
   if(e.code.startsWith('Arrow'))keys.add(e.code);
   else action=['KeyZ','KeyX','KeyC'].indexOf(e.code);
  });
  on(window,'keyup',e=>keys.delete(e.code));
  for(const el of [canvas,$('drakePad')]){
   on(el,'pointerdown',e=>{
    if(!run||stick)return;
    const r=el.getBoundingClientRect();
    const pad=el!==canvas;
    stick={id:e.pointerId,x:pad?r.left+r.width/2:e.clientX,y:pad?r.top+r.height/2:e.clientY};
    el.setPointerCapture(e.pointerId);move(e);
   });
   function move(e){
    if(stick?.id!==e.pointerId)return;
    stick.dx=(e.clientX-stick.x)/28;stick.dy=(e.clientY-stick.y)/28;
    const scale=15/Math.max(1,Math.hypot(stick.dx,stick.dy));
    $('drakePad').firstElementChild.style.transform='translate('+scale*stick.dx+'px,'+scale*stick.dy+'px)';
   }
   on(el,'pointermove',move);
   for(const type of ['pointerup','pointercancel','lostpointercapture'])
    on(el,type,e=>{if(stick?.id===e.pointerId)resetStick()});
  }
  buttons.forEach((b,i)=>{
   on(b,'pointerdown',e=>{
    if(!run)return;
    e.preventDefault();action=i;
    if(i===1&&!race){firePointer=e.pointerId;b.setPointerCapture(e.pointerId)}
   });
   if(i===1)for(const type of ['pointerup','pointercancel','lostpointercapture'])
    on(b,type,e=>{if(firePointer===e.pointerId)firePointer=null});
   on(b,'click',e=>{if(run&&!e.detail)action=i});
  });
  function requestClose(){
   if((run||level.hidden)&&!match.s.result&&window.brawlExitGuard){
    const wasRunning=run;
    if(run)freeze('一時停止');
    window.brawlExitGuard.ask({title:'飛行を中断',message:'再開すると現在の位置から飛行を続けます。終了すると今回の記録は破棄されます。',resume:()=>{if(wasRunning)start.click()},exit:()=>dlg.close()});return
   }
   dlg.close()
  }
  on($('drakeClose'),'click',requestClose);
  on(dlg,'cancel',e=>{e.preventDefault();requestClose()});
  on(dlg,'close',()=>{
   run=false;cancelAnimationFrame(raf);events.abort();
   canvas.width=canvas.height=0;
   // Removing src registers a viewport listener on detached images in Chromium.
   atlas=null;dlg.remove();
  });
  on(atlas,'load',draw);
  atlas.crossOrigin='anonymous';
  atlas.src=base+'drake.webp';
  menu();dlg.showModal();
 });
}

const markup=`<dialog id="dragonDialog" aria-label="竜騎士戦">
 <div class="flightBar"><div class="drakeModes"><button id="drakeDuel">竜騎士戦</button><button id="drakeRace">星環疾走</button><button id="drakeDefense">灯火防衛</button></div><button id="drakePause" hidden>一時停止</button><button id="drakeClose" aria-label="閉じる">×</button></div>
 <div class="flightBar"><b id="drakeBlue"></b><b id="drakeRed"></b></div>
 <div class="skyField">
  <canvas id="drakeSky" width="960" height="540" aria-label="空中戦　ドラッグまたは矢印キーで飛行"></canvas>
  <div id="drakeCover">
   <strong id="drakeStatus" role="status">蒼天の一騎討ち</strong>
   <span id="drakeHint">長押し連射で装甲を割り、突撃で３機撃墜！</span>
   <button id="drakeLevel" value="normal" title="コースを切り替え">‹　氷天の聖堂 ・ 通常　›</button>
   <button id="drakeStart">出撃</button>
  </div>
 </div>
 <div class="flightBar">
  <div id="drakePad" aria-label="飛行パッド"><span>✥</span></div>
  <button data-skill data-key="Z">突撃<small></small></button>
  <button data-skill data-key="X">連射<small></small></button>
  <button data-skill data-key="C">反撃<small></small></button>
 </div>
 <p id="drakeGuide">ドラッグか矢印キーで飛行。白い点を弾と赤い照準から逃がそう。100％で撃墜。反撃で弾を返すか、６発かすめるか、金環を取ると双翼で一斉射撃！</p>
</dialog>`;
const style=`<style>
#arenaTitle #dragonOpen{color:#9beaff;border-color:#7fc7ef}
#dragonDialog{margin:auto;width:min(96vw,880px,135dvh);max-width:100vw;max-height:98dvh;overflow:auto;overscroll-behavior:contain;background:linear-gradient(125deg,#142838,#070c18);border:1px solid #bf9d65;color:#ffedc4;padding:8px;box-shadow:inset 0 0 0 4px #080f1b,0 12px 45px #000b;font:16px serif}
#dragonDialog::backdrop{background:#020916eb}
#dragonDialog [hidden]{display:none}
#dragonDialog .flightBar{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:4px}
#dragonDialog strong{letter-spacing:.15em;font-size:clamp(18px,3vw,28px)}
#dragonDialog button,#drakeLevel{background:#101d2b;color:#ffe9c4;border:1px solid #aa8f62;border-radius:4px;min-height:36px;font:bold 15px serif;padding:5px 12px;touch-action:none}
#dragonDialog button:active{background:#355578}
#dragonDialog .drakeModes{display:flex;gap:3px}
#dragonDialog .drakeModes button{padding:4px 7px;font-size:14px;min-height:32px;opacity:1}
#dragonDialog .drakeModes button[aria-pressed=true]{background:linear-gradient(130deg,#4a3824,#201911);color:#fff0be;border-bottom:3px solid #ecd28b}
#dragonDialog .drakeModes button:disabled[aria-pressed=false]{display:none}
#dragonDialog #drakeHint{text-align:center;font-weight:bold}
#dragonDialog #drakeStatus{text-align:center;letter-spacing:.05em}
@media(max-width:360px){#drakeCover{gap:3px!important}#dragonDialog #drakeHint{font-size:11px}}
#dragonDialog #drakePause{margin-left:auto}
#dragonDialog .flightBar b{font:bold clamp(12px,3.6vw,16px) sans-serif;font-variant-numeric:tabular-nums}
@media(max-width:380px){#dragonDialog .drakeModes button{font-size:13px;padding:4px}#dragonDialog #drakeClose{padding:4px 10px}}
#drakeBlue{color:#8ce6ff}#drakeRed{color:#ff9674}
#dragonDialog .skyField{position:relative;isolation:isolate}
#drakeSky{display:block;position:static;width:100%;height:auto;aspect-ratio:16/9;background-size:cover;touch-action:none}
#drakeCover{position:absolute;inset:0;background:radial-gradient(ellipse,#050b18ee,transparent 96%);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:8px;font-size:13px;text-shadow:0 2px 4px #000}
#dragonDialog #drakeStart{min-width:140px;color:#221508;background:linear-gradient(110deg,#bb8e4c,#ffedba,#c1985b);font-size:18px}
#drakePad{display:grid;place-items:center;width:clamp(66px,16vw,88px);aspect-ratio:1;margin-right:auto;border-radius:50%;border:2px solid #72b3d2;color:#b0efff;background:radial-gradient(#355878,#0a1527);touch-action:none;font:44px serif;user-select:none}
#dragonDialog [data-skill]{width:21%;max-width:106px;padding:6px 0;min-height:56px;border-radius:16px 3px;background:linear-gradient(#253952,#0b1321);font-size:17px}
#dragonDialog small{display:block;color:#a6ddff;font:12px sans-serif}
#dragonDialog p{font:13px/1.6 sans-serif;color:#c8d0dd;margin:6px}
@media(orientation:landscape) and (max-height:600px){
 #dragonDialog{width:98vw;padding:2px 72px;overflow:hidden}
 #dragonDialog .flightBar{padding:1px 4px}
 #dragonDialog p{display:none}
 #drakeSky{height:calc(97dvh - 72px);width:auto;max-width:100%;margin:auto}
 #dragonDialog .flightBar:has(#drakePad){position:absolute;inset:0;pointer-events:none;flex-direction:column;align-items:end;justify-content:center}
 #dragonDialog [data-skill]{width:60px;pointer-events:auto}
 #drakePad{position:absolute;bottom:12%;left:3px;pointer-events:auto;width:64px}
}
</style>`;
export function dragon(html,edition){
 const ness=edition==='ness';
 const base=(ness?'https://gorobrawl.trombonedaidai.workers.dev':'')+'/eldias/';
 const target='<button id="arenaTitleProfile"';
 const anchor='function readyChallenges(){';
 if(!html.includes(target)||!html.includes(anchor))throw Error('Missing dragon duel anchor');
 return html.replace(target,'<button type="button" id="dragonOpen" aria-haspopup="dialog">竜騎士戦</button>'+target)
  .replace('</head>',style+'</head>')
  .replace(anchor,()=>';('+install+')('+duel+','+paint+','+flight+','+paintFlight+','+JSON.stringify(base)+','+JSON.stringify(markup)+','+JSON.stringify(edition)+');\n'+anchor);
}
