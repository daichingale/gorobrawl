import {flight,paintFlight} from './star-flight.mjs';
// Fixed 60 Hz arena. No online rules, fighter data or progression state.
export function duel(hard=false, sound=()=>{}){
 const rider=(x,stocks=3)=>({x,y:270,stocks,damage:0,vx:0,vy:0,stun:0,safe:0,
  dash:0,guard:0,fire:0,charge:0,cd:[0,0,0]});
 const blue=rider(210),red=rider(750);
 const s={blue,red,shots:[],sparks:[],ring:null,rest:0,time:0,result:'',warn:null};
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const aim=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
 let plan=0,wait=85;
 function flash(p,color){
  s.sparks.push({x:p.x,y:p.y,color,t:21});
 }
 function strike(p,angle,lance){
  if(p.safe)return;
  if(p.guard){
   p.guard=0;
   p.safe=18;
   p.charge=210;
   p.cd.fill(0);
   flash(p,'#fff5aa');
   sound(660);
   return;
  }
  p.damage+=lance?28:15;
  const speed=(lance?8:4)+p.damage*.17;
  p.stun=16+Math.floor(p.damage*.08);
  p.safe=p.stun+8;
  p.vx=Math.cos(angle)*speed;
  p.vy=Math.sin(angle)*speed;
  p.dash=0;
  if(p===red){s.warn=null;wait=32}
  flash(p,'#ffb675');
  sound(120);
 }
 function act(p,k,angle,spread=false){
  if(p.stun||p.dash||p.guard||p.cd[k])return;
  if(k!==2)p.safe=0;
  const charged=p.charge>0;
  p.cd[k]=[66,48,84][k];
  if(k===2){p.guard=22;return}
  p.charge=0;
  if(k===0){
   p.dash=charged?20:14;
   p.angle=angle;
   p.power=charged;
  }else{
   p.fire=12;
   for(const d of spread||charged?[-.24,0,.24]:[0])
    s.shots.push({x:p.x,y:p.y,owner:p,angle:angle+d,speed:p===blue?11:hard?9:7});
  }
  sound(k?410:380);
 }
 function fly(p,x,y){
  const len=Math.max(1,Math.hypot(x,y));
  if(p.stun){
   p.x+=p.vx;p.y+=p.vy;
   p.vx*=.95;p.vy*=.95;
   if(p.x<0||p.x>960||p.y<0||p.y>540){
    const n=p.stocks-1;
    if(!n){p.stocks=0;s.result=p===blue?'敗北':'勝利';return}
    flash(p,'#fff');
    s.rest=48;s.down=p===blue?'自機 撃墜':'敵機 撃墜';
    Object.assign(p,rider(p===blue?230:730,n),{safe:86});
    s.shots.length=0;s.warn=null;wait=70;
   }
   return;
  }
  const speed=p.guard?2:5.5;
  p.vx=p.dash?Math.cos(p.angle)*19:p.vx*.72+x/len*speed*.28;
  p.vy=p.dash?Math.sin(p.angle)*19:p.vy*.72+y/len*speed*.28;
  p.x=clamp(p.x+p.vx,61,899);
  p.y=clamp(p.y+p.vy,66,474);
 }
 function ai(){
  if(red.stun||red.dash||red.guard)return;
  // The veteran can read a distant shot, but has to commit to the wind-up.
  if(hard&&!s.warn&&!red.cd[2]&&s.shots.some(b=>b.owner===blue&&distance(red,b)<145)){
   act(red,2,0);return;
  }
  if(s.warn){
   if(!--s.warn.frames){
    const w=s.warn;
    act(red,w.kind===0?0:1,w.angle,w.kind===2);
    s.warn=null;wait=hard?38:59;
   }
   return;
  }
  const delta=blue.x-red.x;
  const x=blue.x-(Math.sign(delta)||1)*(plan%2?190:325);
  const y=blue.y+Math.sin(s.time*.034)*108;
  const goal=hard&&s.ring&&distance(red,s.ring)<260?s.ring:{x:clamp(x,130,830),y:clamp(y,110,430)};
  fly(red,(goal.x-red.x)/64,(goal.y-red.y)/64);
  if(--wait<=0){
   const kind=[1,0,2,0][plan++%4];
   s.warn={kind,angle:aim(red,blue),frames:hard?22:35};
  }
 }
 function tick(x=0,y=0,button=-1){
  if(s.result)return;
  if(s.rest){s.rest--;return}
  s.time++;
  if(s.time%330===140)s.ring={x:480,y:s.time%660===140?140:400};
  for(const p of [blue,red]){
   for(const k of ['safe','guard','charge','fire'])if(p[k])p[k]--;
   for(let i=0;i<3;i++)if(p.cd[i])p.cd[i]--;
  }
  if(button>=0)act(blue,button,aim(blue,red));
  fly(blue,x,y);
  if(s.result||s.rest)return;
  ai();
  if(red.stun)fly(red,0,0);
  if(s.result||s.rest)return;
  for(const p of [blue,red]){
   const other=p===blue?red:blue;
   if(s.ring&&distance(p,s.ring)<54&&!p.stun){
    s.ring=null;p.charge=260;p.cd.fill(0);flash(p,'#fff1a6');sound(660);
   }
   if(p.stun)p.stun--;
   if(p.dash){
    if(p===red)fly(p,0,0);
    if(distance(p,other)<93&&!other.safe){
     p.dash=0;
     if(other.guard){
      strike(other,p.angle,true);
      strike(p,p.angle+Math.PI,true);
     }else{
      if(p.power)other.damage+=18;
      strike(other,p.angle,true);
     }
    }else p.dash--;
   }
  }
  for(let i=s.shots.length-1;i>=0;i--){
   const b=s.shots[i],target=b.owner===blue?red:blue;
   b.x+=Math.cos(b.angle)*b.speed;b.y+=Math.sin(b.angle)*b.speed;
   if(distance(b,target)<47){
    if(target.guard){
     strike(target,b.angle,false);
     b.owner=target;b.angle=aim(target,target===blue?red:blue);b.speed=14;
     continue;
    }
    strike(target,b.angle,false);
   }else if(b.x>=0&&b.x<=960&&b.y>=0&&b.y<=540)continue;
   s.shots.splice(i,1);
  }
  while(s.sparks.length&&s.sparks[0].t<=0)s.sparks.shift();
  for(const f of s.sparks)f.t--;
 }
 return {s,tick}
}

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
 if(s.warn){
  const {kind,angle}=s.warn;
  c.setLineDash([16,9]);
  for(const d of kind===2?[-.24,0,.24]:[0]){
   ray(red.x,red.y,angle+d,kind?1100:310,'#ff553f60',19);
   ray(red.x,red.y,angle+d,kind?1100:310,'#ffbd82',3);
  }
  c.setLineDash([]);
 }
 for(const p of [red,blue]){
  const own=p===blue,enemy=own?red:blue,col=own?cyan:flame;
  const side=(p.dash?Math.cos(p.angle):enemy.x-p.x)>=0?1:-1;
  const frame=p.fire?5:p.dash?2:[0,1,2,3,2,4][Math.floor((t+(own?0:16))/6)%6];
  c.save();c.translate(t?p.x:own?98:862,p.y);
  if(p.guard||p.charge){
   circle(0,0,78,p.guard?'#89ebff56':'#fabc382e');
   circle(0,0,78,p.guard?cyan:gold,4);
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
  const label=p===red&&s.warn?['突撃','火球','散弾'][s.warn.kind]:own?'自機':'敵機';
  const y=p.y<120?p.y+95:p.y-92;
  c.fillStyle='#08121dea';c.fillRect(p.x-36,y-23,72,32);
  c.fillStyle=p===red&&s.warn?gold:col;c.fillText(label,p.x,y+1);
 }
 for(const b of s.shots){
  const col=b.owner===blue?cyan:flame;
  ray(b.x,b.y,b.angle+Math.PI,45,col+'92',13);
  circle(b.x,b.y,24,col+'66');circle(b.x,b.y,15,col);circle(b.x,b.y,8,'white');
 }
 for(const f of s.sparks){
  c.globalAlpha=f.t/21;
  circle(f.x,f.y,4*(21-f.t),f.color,5);
  for(let i=0;i<13;i++)ray(f.x,f.y,i*.484,7*(21-f.t),f.color,4);
 }
 c.globalAlpha=1;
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
  let match,run=false,raf=0,then=0,carry=0,stick=null,action=-1;
  const tabs=[$('drakeDuel'),$('drakeRace')],hint=$('drakeHint'),guide=$('drakeGuide');
  const duelGuide=guide.textContent,duelHint=hint.textContent;
  const seconds=n=>(n/60).toFixed(2)+' 秒';
  const today=()=>Math.floor((Date.now()+32400000)/86400000);
  let race=false,daily=false;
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
   match=race?course():duel();
   $('drakeRed').style.fontVariantNumeric='tabular-nums';
   tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===Number(race))));
   canvas.setAttribute('aria-label',race?'星環疾走　上下で飛行、左右で速度調整':'空中戦　ドラッグまたは矢印キーで飛行');
   status.textContent=race?'星環疾走':'蒼天の一騎討ち';
   hint.textContent=race?(match.s.best?'残影に挑戦　自己ベスト '+seconds(match.s.best.score):'青か金の輪を18個通過で記録成立'):duelHint;
   level.textContent=race?(daily?'‹　日替わり ・ 永夜の日食　›':'‹　固定 ・ 星詠みの塔　›'):
     (level.value==='hard'?'‹　紅蓮の城塞 ・ 上級　›':'‹　氷天の聖堂 ・ 通常　›');
   guide.textContent=race?'上下に飛び、左右で速度を調整。白い点を輪に合わせよう。４連続で加速、金は即加速＋突進回復。赤い結晶を障壁で弾くと加速。衝突＋1.5秒、輪を逃すと＋2秒。記録と残影はこの端末に保存。日替わりは日本時間０時更新。':duelGuide;
   buttons.forEach((b,i)=>b.firstChild.data=(race?['突進','減速','障壁']:['突撃','火球','反撃'])[i]);
   start.textContent=race?'飛行開始':'出撃';
   backdrop();draw()
  }
  tabs.forEach((tab,i)=>on(tab,'click',()=>{
   if(run||level.hidden)return;
   race=!!i;menu()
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
     const label='◆'.repeat(p.stocks)+'◇'.repeat(3-p.stocks)+'　'+p.damage+'%';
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
   run=false;keys.clear();resetStick();action=-1;
   cancelAnimationFrame(raf);
   cover.hidden=false;pause.hidden=true;
   level.hidden=!match.s.result;
   for(const tab of tabs)tab.disabled=!match.s.result;
   status.textContent=label;
   if(race&&match.s.result)status.textContent=finishRace(match.s);
   start.textContent=match.s.result?'再戦':'再開';
  }
  function frame(now){
   if(!run)return;
   carry+=Math.min(80,now-then);then=now;
   while(carry>=1000/60){
    const x=stick?stick.dx:keys.has('ArrowRight')-keys.has('ArrowLeft');
    const y=stick?stick.dy:keys.has('ArrowDown')-keys.has('ArrowUp');
    match.tick(x,y,action);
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
    match=race?course():duel(level.value==='hard',freq=>tone(freq,.12));
    hint.textContent=race?'白い点を輪へ。赤い結晶は障壁で反射。':duelHint;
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
   on(b,'pointerdown',e=>{if(run){e.preventDefault();action=i}});
   on(b,'click',e=>{if(run&&!e.detail)action=i});
  });
  on($('drakeClose'),'click',()=>dlg.close());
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
 <div class="flightBar"><div class="drakeModes"><button id="drakeDuel">竜騎士戦</button><button id="drakeRace">星環疾走</button></div><button id="drakePause" hidden>一時停止</button><button id="drakeClose" aria-label="閉じる">×</button></div>
 <div class="flightBar"><b id="drakeBlue"></b><b id="drakeRed"></b></div>
 <div class="skyField">
  <canvas id="drakeSky" width="960" height="540" aria-label="空中戦　ドラッグまたは矢印キーで飛行"></canvas>
  <div id="drakeCover">
   <strong id="drakeStatus" role="status">蒼天の一騎討ち</strong>
   <span id="drakeHint">敵を３回、空域の外へ吹き飛ばせ</span>
   <button id="drakeLevel" value="normal" title="コースを切り替え">‹　氷天の聖堂 ・ 通常　›</button>
   <button id="drakeStart">出撃</button>
  </div>
 </div>
 <div class="flightBar">
  <div id="drakePad" aria-label="飛行パッド"><span>✥</span></div>
  <button data-skill data-key="Z">突撃<small></small></button>
  <button data-skill data-key="X">火球<small></small></button>
  <button data-skill data-key="C">反撃<small></small></button>
 </div>
 <p id="drakeGuide">ドラッグか矢印キーで飛行。火球で％を稼ぎ、突撃で決めよう。敵の攻撃に合わせて反撃すると、火球を跳ね返し、突撃を弾ける。金環をくぐると技がすぐに使え、次の一撃が強化される。</p>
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
 const target='<button type="button" id="atelierOpen">';
 const anchor='function readyChallenges(){';
 if(!html.includes(target)||!html.includes(anchor))throw Error('Missing dragon duel anchor');
 return html.replace(target,'<button type="button" id="dragonOpen" aria-haspopup="dialog">竜騎士戦</button>'+target)
  .replace('</head>',style+'</head>')
  .replace(anchor,()=>';('+install+')('+duel+','+paint+','+flight+','+paintFlight+','+JSON.stringify(base)+','+JSON.stringify(markup)+','+JSON.stringify(edition)+');\n'+anchor);
}
