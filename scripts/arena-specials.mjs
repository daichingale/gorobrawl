import {motion} from './arena-motion.mjs';
import {installCPU} from './cpu.mjs';
// The caught fighter can be thrown in four ways. All trajectories end in
// applyHit, so normal DI, stock loss, team rules and crest tracking apply.
const kongArts={
 forward:['砲丸送り',13,14,11.7,.135,-.24,'drive',18,'#ffc977','前','前方へ低く射出。崖を背負わせて撃墜を狙う。'],
 back:['逆落とし',18,19,10.9,.155,-.56,'arc',26,'#ff875e','後','背中から地面に叩きつけて後方へ飛ばす。威力が高く、投げ終わりの隙も大きい。'],
 up:['天柱昇',14,12,9.4,.151,-1.51,'lift',17,'#a1eaff','上','真上に放る。高い台からの撃墜に向く。'],
 down:['地鳴らし',12,10,8.5,.046,1.44,'bounce',6,'#ecd481','下','足元へ叩き落とす。地上の跳ね返りに追撃、崖の外では下へ飛ばす。']
};
function kongRelease(dir,side){
 const [label,frames,dmg,k,growth,angle,flight,lag,color]=kongArts[dir];
 return {kind:'throw',style:'kong',dir,label,frames,dmg,k,growth,angle,flight,lag,color,face:dir==='back'?-side:side}
}
function kongBranch(p,h){
 // A fresh button press is required. Keeping the initiating side special
 // held or simply moving the stick must still yield the regular throw.
 const q=p.buffer.special||p.buffer.grab;
 if(!q)return;
 const dir=throwDirection(q.x,q.y,p.face)||(h.age-h.stickAge<=12?h.stickDir:null);
 if(!dir)return;
 const u=(h.age-1)/h.finish.frames;
 const a=h.finish=kongRelease(dir,p.face);
 a.fromX=42*Math.cos(Math.PI*u);a.fromY=-8-54*Math.sin(Math.PI*u);
 h.throwDir=dir;h.age=1
}
function kongArc(a,u){
 const t=u*u*(3-2*u),lift=Math.sin(Math.PI*u);
 let x,y;
 switch(a.dir){
  case 'forward':x=58-42*lift;y=-20-17*lift;break;
  case 'back':x=-43;y=-5-73*lift;break;
  case 'up':x=15;y=-84+48*lift;break;
  case 'down':x=28;y=-6-74*lift;break
 }
 return [a.fromX+(x-a.fromX)*t,a.fromY*(1-t)+y*t-lift*(a.dir==='back'?30:a.dir==='down'?34:0)]
}
function autoThrow(m,p,v,h){
 if(h.finish.style==='wheel'&&p.f.role==='grappler'&&!p.legacyArena)kongBranch(p,h);
 const a=h.finish,u=Math.min(1,h.age/a.frames),arc=Math.sin(Math.PI*u);
 const side=p.face;
 v.buffer={};p.buffer={};
 switch(a.style){
  case 'kong':{
   const [dx,dy]=kongArc(a,u);
   v.x=p.x+side*dx;v.y=p.y+dy;break
  }
  case 'wheel':v.x=p.x+side*42*Math.cos(Math.PI*u);v.y=p.y-8-arc*54;break;
  case 'crush':v.x=p.x+side*(27+10*u);v.y=p.y-9-arc*68;break;
  case 'spit':v.x=p.x+side*(34-28*arc);v.y=p.y-5-arc*13;break;
  case 'sling':v.x=p.x+side*(h.reach*(1-u)+26*u);v.y=p.y-4-34*u*u;break
 }
 if(h.age<a.frames)return;
 releaseGrab(m,p);p.throwAnim={dir:a.dir,t:13};p.landing=a.lag;v.inv=0;
 applyHit(m,p,v,a,{x:v.x,y:v.y-26});
 burst(m,v.x,v.y-24,a.color,22);m.freeze=Math.max(m.freeze,6);notify(m,a.label)
}
function grabArt(p,a){
 const r=p.f.role;
 const data={
  grappler:['金剛返し','wheel',a.air?20:24,15,12.4,.118,-.54,'back','arc',20,'#ffc068'],
  bear:['岩盤落とし','crush',19,18,13,.087,1.25,'down','bounce',24,'#ffb083'],
  threshold:['深淵の咆哮','spit',14,12,11.7,.125,-.21,'forward','drive',18,'#a9f778'],
  anteater:['舌の投石機','sling',13,10,8.4,.078,-1.43,'up','lift',12,'#ffa5cb']
 }[r];
 if(!data)return a;
 const [label,style,frames,dmg,k,growth,angle,dir,flight,lag,color]=data;
 a.label=(a.dir==='neutral'?'通常':'横')+'必殺・'+label;
 a.finish={label,style,frames,dmg,k,growth,angle,dir,flight,lag,color,kind:'throw',face:a.face*(dir==='back'?-1:1)};
 return a
}
function pickMove(p,a,input){
 if(!a.pick||a.picked)return;
 if(!input.special&&a.t<a.start-1){a.picked=true;return}
 if(a.t<a.start-1)return;
 const x=input.x,y=input.y;
 if(a.pick==='relay'){
  if(y<-.4)a.choice=0;
  else if(Math.abs(x)>.42)a.choice=x<0?1:2
 }else if(a.pick==='fire'&&Math.abs(y)>.4)a.choice=y<0?0:1;
 else if(a.pick==='silver'&&Math.abs(x)>.4)a.choice=x<0?0:1;
 if(input.special&&(a.wait||0)<100){
  a.wait=(a.wait||0)+1;a.t--;return
 }
 a.picked=true;
 if(a.pick==='fire'){
  if(a.choice===0)Object.assign(a,{label:'火乃・天火',boltVy:-7,boltSpeed:4.8,boltGravity:.24,boltLife:68,blast:68,dmg:12,k:8,angle:-1.1});
  if(a.choice===1)Object.assign(a,{label:'火乃・地火',boltVy:0,boltSpeed:11,boltGravity:0,boltLife:39,blast:38,burn:true,dmg:5,k:5})
 }
 if(a.pick==='silver'){
  if(a.choice===0)Object.assign(a,{label:'遺月・双月',splitFire:true,boltStyle:'disc',boltSpeed:8,boltLife:27,dmg:6,k:5});
  if(a.choice===1)Object.assign(a,{label:'遺月・銀槍',boltStyle:'ray',boltSpeed:16,boltRadius:6,boltLife:42,dmg:11,k:7.8})
 }
}
function dragonGate(a){
 return Object.assign(a,{dragon:true,label:'双焔陣・龍門',boltStyle:'ember',blast:64,
  boltSpeed:10,boltRadius:23,dmg:36,k:17.2,growth:.17})
}
function flameArt(a,command){
 // Damage, base launch, scaling. Keep single-hit and persistent field timings.
 const id=FLAME_KEYS.indexOf(command);
 if(id<0)return;
 const [damage,base,growth]=[
  [15,8.6,.105],[20,11.2,.124],[25,13.4,.138],
  [19,13.6,.16],[16,10.7,.126],[17,11.6,.129]
 ][id];
 Object.assign(a,{homura:id+1,dmg:damage,k:base,growth});
 // Lift starts on frame zero. Catch grounded opponents during takeoff.
 if(command==='rise')Object.assign(a,{start:1,active:15});
 if(command==='heel')Object.assign(a,{angle:-.44,angleHigh:-.32,flight:'arc'});
 if(command==='electric')Object.assign(a,{angle:-.93,angleHigh:-.77})
}
// The initial down input owns facing. Convert history back to the physical
// stick before testing the arc. The player may already have turned mid-swipe.
function heelFacing(history,face,end){
 const last=history.length-1;
 for(let j=last;j>=0&&j>=last-8;j--){
  const v=history[j],f=v.f||face;
  const relative=n=>f===face?n:({1:3,3:1,4:6,6:4}[n]??n);
  const start=relative(v.n);
  if(start!==2&&start!==1)continue;
  let tail='';
  for(let k=j+1;k<=last;k++)tail+=relative(history[k].n);
  if(end!==5)tail+=relative(end);
  // Allow the thumb to finish on the lower diagonal, or to begin
  // there and continue horizontally. A stationary diagonal never counts.
  if(start===2&&/^2*[14]+$/.test(tail)||start===1&&/^1*4[14]*$/.test(tail))return f
 }
 return 0
}
function motionCode(p,k,q){
 // Keep the pre-motion facing direction even if the stick crosses behind.
 const history=p.cmdHistory,face=p.cmdFace;
 let seq=history.map(v=>v.n).join('');
 const end=5+(Math.abs(q.x)>.32?sign(q.x)*face:0)-3*(Math.abs(q.y)>.32?sign(q.y):0);
 if(end!==5&&!seq.endsWith(String(end)))seq+=end;
 if(p.cmdFrame-history.at(-1).t>(p.f.role==='flameform'?24:16))return;
 seq=seq.replace(/(.)\1+/g,'$1');
 const flame=p.f.role==='flameform',special=k==='special';
 const heel=flame&&!special?heelFacing(history,face,end):0;
 let command;
 if(special&&flame&&/2[23]*6[63]*2[23]*6$/.test(seq))command='double';
 else if(special&&(/4[41]*2[23]*6$/.test(seq)||flame&&/4(?:1+2*|2+)[23]*[36]$/.test(seq)))command='ember';
 else if(heel)command='heel';
 else if(/6[63]*2[23]*$/.test(seq))command=special?'rise':'electric';
 else if(special&&/2[23]*6$/.test(seq))command='orb';
 if(command){q.command=command;q.commandFace=heel||face}
 p.cmdHistory=[]
}
function choiceFX(c,p,t){
 const a=p.attack,h=p.hold,x=p.x,y=p.y-30;
 if(h?.finish){
  const f=h.finish,u=h.age/f.frames;
  c.save();c.translate(x,y);c.scale(p.face,1);
  if(f.style==='kong'){
   for(let j=3;j>=0;j--){
    const [dx,dy]=kongArc(f,Math.max(0,u-j*.07));
    circle(c,dx,dy+5,24-j*4,null,f.color,4-j)
   }
  }else if(f.style==='sling')line(c,0,0,h.reach*(1-u)+26*u,-34*u*u,f.color,7);
  else if(f.style==='spit')for(let j=0;j<3;j++)circle(c,16,0,6+(u*60+j*12)%36,null,f.color,2);
  else{c.beginPath();c.arc(0,0,53,-Math.PI*u-.7,-Math.PI*u+.7);c.strokeStyle=f.color;c.lineWidth=6;c.stroke()}
  c.restore();
  if(f.style==='kong'||f.style==='wheel'&&p.f.role==='grappler'){
   c.save();c.translate(clamp(x,154,806),y<154?y+78:y-122);
   c.fillStyle='#100e1ce8';c.fillRect(-149,-17,298,34);
   c.fillStyle=f.color||'#ffdb96';c.fillRect(-149,14,298*(1-u),3);
   c.font='bold 21px sans-serif';c.textAlign='center';c.textBaseline='middle';
   const preview=h.age-h.stickAge<=12?kongArts[h.stickDir]:null;
   c.fillText(f.style==='kong'?f.label:preview?preview[0]+'  ＋必殺':'投げ分け  方向＋必殺',0,0,284);c.restore()
  }
 }
 if(a?.mound&&a.t>=4&&a.t<a.start+a.active){
  const j=Math.max(0,Math.floor((a.t-a.start)/7)),X=x+a.face*(40+j*57),Y=p.y;
  circle(c,X,Y-2,18,null,'#ffc17a',2);
  if(a.t>=a.start){const H=41+14*Math.sin((a.t-a.start)%7*.49);path(c,[[X-26,Y],[X-13,Y-21],[X-9,Y-H],[X+1,Y-H-9],[X+15,Y-19],[X+26,Y]],'#985439','#ffda93',2);line(c,X-5,Y-8,X,Y-H,'#ffb16d',4)}
 }
 if(!a?.wait||a.picked)return;
 c.save();c.translate(clamp(x,78,882),y<172?y+104:y-130);
 const fire=a.pick==='fire',relay=a.pick==='relay';
 const nodes=fire?[[0,-23],[0,23]]:relay?[[0,-24],[-49,9],[49,9]]:[[-34,0],[34,0]];
 for(const [[dx,dy],i] of nodes.map((n,i)=>[n,i])){
  const sel=a.choice===i,ink=sel?'#ffdc82':'#a9cfed';
  c.save();c.translate(dx,dy);
  if(sel){c.shadowColor=ink;c.shadowBlur=10}
  if(fire)circle(c,0,0,19,sel?'#683425':'#161925',ink,sel?3:1.5);
  else if(relay)path(c,[[-20,-10],[0,-22],[20,-10],[20,10],[0,22],[-20,10]],sel?'#354054':'#101527',ink,sel?3:1.5);
  else path(c,[[0,-24],[24,0],[0,24],[-24,0]],sel?'#4b364c':'#18152b',ink,sel?3:1.5);
  c.shadowBlur=0;
  if(fire){
   c.beginPath();c.moveTo(-12,6);c.quadraticCurveTo(-3,i?4:-24,11,i?6:2);c.strokeStyle=ink;c.lineWidth=2;c.stroke();circle(c,10,i?6:2,5,'#ff8843');
   path(c,[[-6,i?20:-20],[0,i?26:-26],[6,i?20:-20]],ink)
  }else if(relay){
   if(i===0){for(let k=-1;k<=1;k++)line(c,-10+k*3,6*k,9+k*3,6*k,ink,3)}
   if(i===1){line(c,-9,4,10,-6,ink,8);circle(c,-5,7,5,'#0a0d17',ink,2)}
   if(i===2){circle(c,0,0,11,null,ink,3);for(let k=0;k<3;k++){c.rotate(2.094);line(c,0,0,0,10,ink,2)}}
  }else{
   if(i===0){line(c,-11,0,11,0,ink,2);for(const side of [-1,1])path(c,[[side*13,0],[side*5,-6],[side*5,6]],ink)}
   else path(c,[[-13,-2],[4,-2],[0,-7],[15,0],[0,7],[4,2],[-13,2]],ink)
  }
  c.restore()
 }
 c.restore()
}
function tactics(p,a,d,set){
 const r=p.f.role,s=d==='side',down=d==='down';
 if(!s&&!down)return a;
 if(down&&r==='parrot'&&!p.ground)return set('風切り返し',3,7,27,0,0,0,{ward:'vault',action:'vault'});
 if(s&&r==='mouse')return set('木の実の連鎖',7,1,26,0,4,3,{projectile:true,boltStyle:'nut',boltSpeed:9,boltRadius:9,boltLife:40,nut:true});
 if(down&&r==='relic'&&a.stockCost)return set('鏡の石壁',10,1,34,0,0,0,{action:'wall',stockCost:1});
 if(down&&r==='power'&&p.riposte)return set('盾返し',4,6,33,55,13,9,{crush:true,angle:-1.14});
 if(s&&r==='martial'&&p.linkWindow&&p.powerMeter>=20)return set('踏み込み',1,6,9,0,0,0,{advance:true});
 if(s&&r==='harvest'&&a.oreCost)return set('鉱山トロッコ',6,32,53,36,10,7,{ride:'cart',oreCost:2});
 if(s&&r==='tiger')return set('虎返し',6,28,52,34,8,6,{ride:'tiger'});
 if(down&&r==='glider')return set('旋風四連',5,19,42,52,2.2,2,{radial:true,repeatEvery:6,cyclone:true});
 if(s&&r==='glider')return set('風乗り',5,22,43,32,7,6,{ride:'kite'});
 if(s&&r==='power')return set('破城槌',15,16,54,47,14,10,{ride:'ram'});
 if(s&&r==='parrot')return set('雷鳴の羽',11,1,39,0,4,2,{projectile:true,boltStyle:'spark',boltSpeed:9,boltLife:36,boltRadius:11,shock:23});
 if(s&&r==='sloth')return set('蔓引き',14,5,45,45,5,3,{reachOffset:62,reel:true});
 if(s&&r==='goblin')return set('導火線切り',8,5,33,41,8,7,{ignite:true});
 if(s&&r==='wing')return set('羽根車',6,18,39,46,3,3,{radial:true,repeatEvery:6,vortex:true});
 if(s&&r==='blood')return set('吸血刃',11,6,44,43,8,6,{dash:7,drain:true});
 if(s&&r==='weasel')return set('鎌鼬',6,18,37,36,7,6,{ride:'wind'});
 if(down&&r==='goblin')return set('貼り付き爆弾',10,1,42,0,2,2,{projectile:true,boltStyle:'sticky',boltSpeed:7,boltVy:-2,boltGravity:.14,boltRadius:10,boltLife:44,sticky:true});
 if(down&&r==='mouse')return set('静電気',9,6,47,64,3,2,{shock:28,radial:true});
 if(down&&r==='weasel')return set('残風の印',5,1,25,0,0,0,{action:'trace'});
 if(down&&r==='sloth')return set('冬眠',8,70,101,0,0,0,{action:'nap'});
 if(down&&r==='wing')return set('吹き下ろし',8,6,33,65,6,6,{radial:true,angle:1.34,flight:'spike',liftOff:true});
 if(down&&r==='bear'&&p.ground)return set('地割れ',19,5,52,97,12,8,{radial:true,quake:true,angle:-1.44});
 if(down&&r==='flameform')return set('火走り',13,1,42,0,6,5,{projectile:true,boltSpeed:6,boltLife:56,boltRadius:15,burn:true,splitFire:true});
 if(down&&r==='chain')return set('燕返し',6,22,46,37,7,5,{dropSlam:true,rebound:true,angle:1.32,flight:'spike'});
 if(down&&r==='tiger')return set('威嚇',14,5,51,86,5,4,{radial:true,fright:true});
 if(r==='flameform'&&s){a.burn=true;a.kindle=true}else if(r==='demon')a.burn=true;
 return a
}
// One shared flight budget between landings. Only a moving dive stores lift.
function sailStep(p,input){
 if(p.ground||p.ledge){p.sailLeft=120;p.windLift=0}
 if(!input.jump||p.ground||p.ledge||p.stun||p.dodge||input.guard||p.attack||p.hold||p.heldBy!=null){
  p.sailHold=p.glide=p.windLift=0;return false
 }
 p.sailHold=(p.sailHold||0)+1;
 if(p.sailHold<12||!(p.sailLeft??120)){p.glide=p.windLift=0;return false}
 p.glide=p.sailLeft??120;p.sailLeft=p.glide-1;
 const x=input.x,y=input.y,side=Math.abs(x)>.32,turn=side&&x*p.face<0;
 const diving=y>.32&&side,up=y<-.32;
 if(turn){p.face=sign(x);p.windLift=(p.windLift||0)*.45}
 const speed=diving?11.4:up?5.4:7.2;
 const aim=side?p.face*speed:p.face*4.6;
 p.vx+=clamp(aim-p.vx,-1.22,1.22);
 let lift=p.windLift||0;
 if(up&&lift>0){
  p.vy=Math.max(-9.2,p.vy-2.35);
  lift=Math.max(0,lift-1)
 }else{
  const fall=diving?6.3:y>.32?8:up?.48:1.08;
  // Preserve the rising part of the jump and ease out of a bank.
  p.vy+=clamp(fall-p.vy,-1.55,diving?1.12:.52);
  if(diving&&p.vy>0&&p.vx*p.face>4)lift=Math.min(18,lift+Math.min(1.45,p.vy*.28));
  else lift=Math.max(0,lift-.18)
 }
 p.windLift=lift;
 return true
}
function rideStep(m,p,input){
 const a=p.attack;
 if(a?.advance&&!p.stun){p.vx=a.t<6?a.face*10:0;return}
 if(!a?.ride||p.stun||a.t<a.start||a.t>=a.start+a.active)return;
 const t=a.t-a.start;
 if(a.ride==='cart'){
  if(t>1&&p.buffer.jump){delete p.buffer.jump;p.attack=null;p.ground=false;p.groundOn=null;p.vy=-11;p.vx=a.face*4;
   m.bolts.push({x:p.x,y:p.y-16,vx:a.face*10,vy:0,r:19,life:27,p:p.i,style:'cart',a:{...a,ride:null,remote:true}});return}
  p.vx=a.face*Math.min(12,5+.36*t)
 }else if(a.ride==='kite'){
  a.heading=clamp((a.heading||0)+input.y*.105,-1.15,1.15);
  p.vx=a.face*10*Math.cos(a.heading);p.vy=10*Math.sin(a.heading);if(p.vy<0){p.ground=false;p.groundOn=null}
 }else if(a.ride==='ram'){p.vx=a.face*(12-t*.53);a.dmg=15-t*.45}
 else{
  if(!a.turned&&t>=5&&input.x*a.face<-.55){p.face=a.face=-a.face;a.turned=true;a.hit.clear();a.boost=a.ride==='tiger'?(t>=17?2:t>=11?1:0):0;a.dmg=6+3*a.boost;a.k+=a.boost*1.7;burst(m,p.x,p.y-22,'#edcd85',10)}
  p.vx=a.face*(a.ride==='wind'?13:9+2*(a.boost||0));
  if(a.ride==='wind')p.vy=Math.sin(t*.35)*4
 }
}
function statusTick(m,p){
 if(p.dragonTime>0&&!--p.dragonTime){p.fireMarks=0;p.sealCycle++}
 if(p.flameHit&&--p.flameHit.t<=0)delete p.flameHit;
 if(p.dead)return;
 if(p.riposte)p.riposte--;
 if(p.linkWindow)p.linkWindow--;
 if(p.wall&&--p.wall.life<=0)p.wall=null;
 if(p.beam&&--p.beam.life<=0)p.beam=null;
 if(p.nutLife&&!--p.nutLife)p.nuts=0;
 if(p.trace&&--p.trace.life<=0)p.trace=null;
 if(p.shock>0){p.shock--;if(p.shock%5===0)burst(m,p.x,p.y-30,'#83edff',3)}
 if(p.burn>0){
  if(p.guard&&p.guardAge>=10){p.burn=0;burst(m,p.x,p.y-24,'#accada',8)}
  else if(--p.burn%20===0){p.damage+=1.5;m.players[1-p.i].stats.damage+=1.5;burst(m,p.x,p.y-23,'#ff862b',6)}
 }
 if(p.fuse>0&&!--p.fuse){
  burst(m,p.x,p.y-28,'#ff8f34',30);p.blastFX=14;
  applyHit(m,m.players[1-p.i],p,{kind:'special',remote:true,face:p.bombDir,dir:'side',dmg:13-4*p.defuse,k:9-2*p.defuse,growth:.1,angle:p.quick?-.28:-1.25,label:'時限爆破'},{x:p.x,y:p.y-28})
 }else if(p.blastFX)p.blastFX--
}
function inflict(m,att,def,a){
 if(a.homura){
  att.flameHit={id:a.homura,dragon:a.dragon,t:14,x:def.x,y:def.y-31,f:a.face};
  // Lingering fields cannot earn another mark after expiry or respawn.
  if(!a.reflected&&!a.dragon&&att.f.role==='flameform'&&!att.dead&&att.lives>0&&
    !att.dragonTime&&a.sealCycle===(att.sealCycle||0)&&a.dmg>0){
   const bit=1<<(a.homura-1);
   if(!(att.fireMarks&bit)){
    att.fireMarks|=bit;
    if(FLAME_KEYS.filter((_,i)=>att.fireMarks&(1<<i)).length===3){
     att.sealCycle=a.sealCycle;att.dragonTime=480;
     notify(m,'三つの火印・覚醒');burst(m,att.x,att.y-28,'#ffb542',18)
    }
   }
  }
 }
 if(att.f.role==='martial'&&a.kind==='attack')att.linkWindow=15;
 if(att.fuse>0&&a.dmg>0&&a.label!=='時限爆破'){
  if(++att.defuse>=3){att.fuse=0;notify(m,'爆弾解除！');burst(m,att.x,att.y-25,'#7fffc8',14)}
 }
 if(a.sticky){def.defuse=0;def.quick=false;def.fuse=150;def.bombDir=a.face;notify(m,'時限爆弾！')}
 if(a.ignite&&def.fuse){def.fuse=1;def.quick=true;def.bombDir=a.face}
 if(a.nut){def.nutLife=240;def.nuts=(def.nuts||0)+1;if(def.nuts>=3){def.nuts=0;burst(m,def.x,def.y-35,'#ffde52',25)}}
 if(a.burn){def.burn=100;burst(m,def.x,def.y-23,'#ff763a',12)}
 if(a.shock||a.fright&&def.face===-a.face){
  const n=a.shock||22;def.stun=def.shock=n;def.vx=def.vy=0;def.launch=null;burst(m,def.x,def.y-25,'#7ceaff',16)
 }else def.shock=0;
 if(a.reel){def.vx=clamp((att.x+32*a.face-def.x)*.12,-10,10);def.vy=-2;def.stun=20}
 if(a.drain)att.damage=Math.max(0,att.damage-7);
 if(a.rebound){att.vy=-11;att.ground=false;att.groundOn=null;att.attack=null;att.recovery=false;att.recoveryUses=0}
}
function mountFX(c,x,y,t){
 c.save();c.translate(x,y);
 path(c,[[-32,-25],[32,-25],[23,-4],[-23,-4]],'#5e4550','#efc783',3);
 line(c,-35,-25,35,-25,'#fcdea1',5);
 for(let j of [-1,1]){
  circle(c,j*17,-3,8,'#181526','#dba054',3);
  line(c,j*17,-3,j*17+5*Math.cos(t*.55),-3+5*Math.sin(t*.55),'white',2)
 }
 path(c,[[0,-23],[7,-16],[0,-8],[-7,-16]],'#79f4ff');c.restore()
}
function tacticalFX(c,p,t){
 const x=p.x,y=p.y-27,a=p.attack;
 c.save();
 if(p.riposte||p.linkWindow||a?.advance)circle(c,x,y,38,null,p.riposte?'#ffcf6e':'#88ffee',3);
 if(p.glide&&p.f?.role==='glider'){
  const lift=(p.windLift||0)/18;
  c.save();c.translate(x,y-18);c.scale(p.face,1);c.rotate(Math.atan2(p.vy,Math.max(4,Math.abs(p.vx)))*.64);
  for(let j=0;j<4;j++){
   const d=(t*4+13*j)%42,Y=j*13-18;
   c.globalAlpha=.35+.55*lift;
   line(c,-25-d,Y,-42-d-28*lift,Y-4,'#a8f4ff',2);
  }
  c.globalAlpha=1;line(c,-28,-25,28,-25,'#283652',4);line(c,-28,-25,-28+56*lift,-25,'#8cffff',3);c.restore()
 }
 if(a?.cyclone&&a.t>=2&&a.t<a.start+a.active+6){
  const finish=a.t>=a.start+18;
  c.save();c.translate(x,y);c.globalAlpha=clamp((a.start+a.active+6-a.t)/6,0,1);
  for(let i=0;i<3;i++){
   c.save();c.rotate(t*.39+i*2.094);c.beginPath();c.arc(0,0,(finish?57:42)+i*3,0,1.72);
   c.strokeStyle=finish?'#fff5bd':i===1?'#edfaff':'#87e7ff';c.lineWidth=finish?5:3;c.stroke();c.restore()
  }
  if(finish)for(let i=-1;i<=1;i++)line(c,i*21,12,i*21+12,-60,'#fff3aed9',3);
  c.restore()
 }
 if(p.nuts)for(let j=0;j<p.nuts;j++)circle(c,x+j*13-6,y-48,5,'#ffcf51','#ffeeba',1);
 if(p.wall){let w=p.wall;line(c,w.x,w.y-42,w.x,w.y+42,'#5f9eaf',14);line(c,w.x,w.y-42,w.x,w.y+42,'#cbffff',3);for(let i=0;i<w.hp;i++)circle(c,w.x,w.y+i*20-10,5,'#ffd364')}
 if(p.beam){const b=p.beam;line(c,b.x,b.y,b.X,b.Y,'#62d5ff77',b.life*2);line(c,b.x,b.y,b.X,b.Y,'#ffffff',4)}
 if(a?.tether&&p.companion)line(c,x,y,p.companion.x,p.companion.y,'#ffd586',3);
 if(a?.ride==='tiger'&&!a.turned){const v=a.t-a.start;circle(c,x-a.face*24,y+21,6,v>=17?'#ff6696':v>=11?'#ffae39':'#acefff')}
 if(p.burn){
  c.globalCompositeOperation='lighter';
  for(let j=0;j<9;j++){
   let u=((t*2+j*13)%45)/45,X=x+Math.sin(j*9+u*4)*19,Y=y+20-u*49;
   c.globalAlpha=1-u;path(c,[[X-7,Y],[X+7,Y],[X+3,Y-9],[X+Math.sin(t*.2+j)*8,Y-24]],j%2?'#ec4e10':'#ffbc31');circle(c,X,Y,3,'#fff29c')
  }c.globalAlpha=1;c.globalCompositeOperation='source-over';
  line(c,x-21,y+31,x-21+.42*p.burn,y+31,'#ff8b36',3)
 }
 if(p.shock){
  c.shadowColor='#38bfff';c.shadowBlur=7;
  for(let j=0;j<2;j++){
   c.save();c.translate(x,y);c.rotate(j*3.14+t*.23);
   for(let i=0;i<6;i++)line(c,i*10-30,Math.sin(i*14+t)*9+24,i*10-20,Math.sin((i+1)*14+t)*9+24,'#b3ffff',3);
   c.restore()
  }c.shadowBlur=0;line(c,x-22,y-41,x-22+p.shock*1.6,y-41,'#66ecff',3)
 }
 if(p.fuse){
  const X=x+21,Y=y-26;
  for(let i=0;i<3-p.defuse;i++)circle(c,X-8+8*i,Y+21,3,'#ffcb66');
  circle(c,X,Y,14,p.fuse<45&&t%10<5?'#e63627':'#281b26','#ffbd74',2);
  c.beginPath();c.arc(X,Y,17,-Math.PI/2,Math.PI*(p.fuse/75-.5));c.strokeStyle='#ff7344';c.lineWidth=3;c.stroke();
  c.fillStyle='white';c.font='bold 13px sans-serif';c.textAlign='center';c.fillText((Math.ceil(p.fuse/6)/10).toFixed(1),X,Y+5)
 }
 if(p.blastFX){let r=12+(14-p.blastFX)*5;c.globalAlpha=p.blastFX/14;circle(c,x,y,r,'#ff813566','#ffdf70',5);circle(c,x,y,r*.7,null,'white',3);c.globalAlpha=1}
 if(p.trace){c.globalAlpha=.7;circle(c,p.trace.x,p.trace.y-18,19,null,'#69ffd5',2);line(c,p.trace.x,p.trace.y-45,p.trace.x,p.trace.y,'#99fff5',3);c.globalAlpha=1}
 if(a?.ride){
  if(a.ride==='cart')mountFX(c,x,p.y,t);
  else if(a.ride==='kite'){c.save();c.translate(x,y-30);c.scale(a.face,1);c.rotate(a.heading||0);path(c,[[-45,-23],[56,0],[-42,6],[-8,-5]],'#316977','#bdfafa',2);line(c,-10,0,0,28,'#ffdda9',2);c.restore()}
  else if(a.ride==='ram'){const X=x+a.face*34;line(c,X,y-27,X,y+22,'#e5c192',11);line(c,X,y-19,X,y+17,'#708dad',6)}
  for(let j=0;j<3;j++)line(c,x-a.face*20,y+j*13-10,x-a.face*(49+(j*17+t*3)%35),y+j*13-10,'#defaff99',2)
 }
 if(a?.quake&&a.t>=a.start&&a.t<32)for(let i=-4;i<=4;i++){let X=x+i*22;path(c,[[X-11,p.y],[X,p.y-15-19*Math.abs(Math.sin(i+t*.2))],[X+8,p.y]],'#61484a','#ffca76',2)}
 if(a?.reel&&a.t>=8&&a.t<24){line(c,x,y,x+a.face*102,y,'#92d777',5);circle(c,x+a.face*102,y,10,null,'#d6ffa2',3)}
 if(a?.action==='nap'){c.fillStyle='#a5ffde';c.font='bold 16px serif';c.fillText('Z z',x+18,y-28-t%22)}
 if((a?.shock||a?.fright||a?.liftOff||a?.vortex)&&!a.projectile&&a.t>=a.start-4&&a.t<a.start+a.active+5)circle(c,x,y,a.r*(.68+.29*Math.sin(a.t*.36)),null,a.shock?'#8eefff':'#faedbe',3);
 c.restore()
}
// Shared by the Arena page and room simulation. No client-supplied ability state.
const tips={
 weaver:'通常必殺は金針を放ち、命中した敵を一瞬縫い止める。横必殺は三度斬り込む。上必殺は五段の縫い上げ。下必殺は近接攻撃を縫い返し、追撃の好機を生む。弱長押しで五連突き。加護中かゲージ最大の強打で「天衣・千針葬」。',
 crane:'通常必殺は三方向に風切羽を飛ばす。横必殺は空中でも前進する四連撃。上必殺は左右に曲がる三段の蹴り上げ。下必殺は飛び道具を反射する。空中ジャンプは4回。落下中にジャンプ長押しで滑空。加護中かゲージ最大の強打で「追憶・白夜翔」。',
 seraph:'通常必殺は往復する日蝕の輪。横必殺は地を走る三つの星柱。上必殺はゆるやかに浮かぶ六段攻撃。下必殺は長押しで近くの敵を引き寄せ、離して光を放つ。加護中かゲージ最大の強打で全周を撃つ「終天・暁光」。',
 crown:'通常必殺は往復する月輪。行きと帰りに一度ずつ当たる。横必殺は踏み込んで前方を突く。上必殺は剣とともに上昇する。下必殺は構えた瞬間に近接攻撃を受けると反撃する。',
 trilion:'通常必殺は炎を三方向に放つ。横必殺は前進しながら三連撃を浴びせる。上必殺は左右入力で跳ぶ向きを調整できる。下必殺は前後に響く咆哮で相手を吹き飛ばす。',
 nightfall:'通常必殺は近くから順に三本の荊が突き上がる。横必殺は長押しで威力が増す掌打。上必殺は浮上しながら相手をかち上げる。下必殺は急降下し、着地と同時に衝撃波を放つ。',
 rush:'横必殺「疾風三連」から必殺をあと2回。追加入力の上で打ち上げ、下で叩き落とし、横で撃墜。上必殺は1〜5F無敵。',
 ranged:'通常必殺は着弾・地形接触・時間切れで爆発する火球。横必殺は高速光線。下必殺で弾を補充。通常必殺を長押しし、上で高い放物線の爆弾、下で地を走る炎を選び、離して発射。',
 power:'通常必殺を長押しして斧を溜め、離して振り下ろす。溜め12F以降はつかみ以外の攻撃に耐える。ダメージは受ける。',
 trap:'通常必殺で飛び道具を反射（3〜26F、失敗後30F硬直）。下必殺で感応罠を2基まで設置し、横必殺で起爆。空中下必殺は2Fで結晶足場を展開。最大3回、1.5秒で1回分回復。すぐにジャンプして追撃できる。',
 grappler:'通常必殺で両腕を広げて回転。前後を巻き込み、最後に吹き飛ばす。空中横必殺は掴み判定が終わるか投げるまで落下停止。横必殺でつかんだら方向＋必殺を押し直して四方向に投げ分ける。追加入力なしで金剛返し（15％）。',
 phase:'通常必殺で前方の相手を吸い寄せて打ち上げる。ガードで吸引を防げる。横必殺は重力柱。下必殺で重力切替。',
 morph:'通常形態の横必殺は前方220以内の相手を追尾。圏外では短い踏み込み。変身後は獣の突進。下必殺はゲージ60%以上で変身。',
 wing:'通常必殺のブーメランは貫通し、行きと帰りで各1回ヒット。横必殺は回転攻撃。空中ジャンプ7回。',
 resonance:'通常必殺の共鳴核が命中すると音符を1つ獲得。横必殺で全消費し、音符ごとに追撃が1回増える。最大3つ。被ダメージで吹っ飛ばしも増加。',
 martial:'通常必殺を長押しして掌底。最大溜めで放すと出始め6F無敵。右向きで ↓↘→＋必殺は気弾、→↓↘＋必殺は無敵付きの昇り拳。簡易入力は↓→＋必殺で気弾、→↓＋必殺で昇り拳、←↓→＋必殺で灼熱弾。→↓＋弱で精密拳。左向きは左右反転。',
 glider:'通常必殺を長押しで弓を引く。上下で狙い、離して射る。長く引くほど高速・高威力。ジャンプ長押しで滑空。斜め下で加速して上に引くと上昇。離すと解除。着地まで合計2秒。下必殺「旋風四連」は周囲を巻き込んで打ち上げる。',
 trickdog:'通常必殺で影分身を残す。3秒間、分身がその場から通常攻撃を少し遅れて再現。横必殺は帰還輪、下必殺は影抜け。発動5Fから14F無敵で前に滑り、攻撃をすり抜けて背後を取る。攻撃判定なし、再使用2.5秒。',
 blood:'通常必殺の構え中（4〜29F、失敗後36F硬直）に攻撃を受けると、ダメージを半減して次の一撃を最大2倍に。つかみには無効。攻撃時の自傷に注意。',
 threshold:'通常必殺で正面を吸い込み、地上で近づいた相手を捕獲。捕獲後は自動で正面へ低く吐き出す（12％）。空中は吸引のみ。100%以上で下必殺が覚醒。',
 bear:'通常必殺は小さく跳んでヒップドロップ。落下中の直撃と着地時の衝撃波がある。横必殺は地上突進つかみ、下必殺で強打蓄力。',
 cat:'横必殺で前方に瞬間移動して斬る。地上では足場の端で止まり、空中では崖外へも転移できる（着地まで1回）。近くの相手には背後から斬りかかる。下必殺の短押しは影抜け。5Fから14F無敵で前に滑り、攻撃を回避する（再使用2.5秒）。必殺を0.3秒押し続けると「影替え」で最も遠い敵と位置交換（再使用8秒）。味方・無敵中・つかみ中の相手・巨大ボスは対象外。',
 demon:'通常必殺で敵の飛び道具を吸収（受付24F、失敗後30F硬直）し、威力に応じて最大12%回復。横必殺は地を這う火、下必殺は急降下。空中ジャンプ4回。',
 automaton:'下必殺でゼンマイを巻く。3巻きで装甲が金色に変わり、移動・ジャンプ・攻撃が1.2倍。横必殺で全段消費し、巻き込み連撃から大きく吹き飛ばす。3巻きなら突進の開始から2.5秒以内に下必殺で元の位置へ戻れる。通常必殺は戻る歯車。',
 anteater:'通常必殺は手前から奥へ3か所を順に突き上げる「蟻塚崩し」。地上横必殺は舌で絡め取り、自動で真上へ投げる（10％）。空中横必殺は舌先で突く。',
 goblin:'通常必殺は跳ねる爆弾。起爆前にもう一度通常必殺を押すと即爆発。横必殺は棍棒、下必殺で反撃。'
};
Object.assign(tips,{
 relay:'下必殺を短く押すと順に交代。長押し中に上で霧灯（浮遊）、左で錆筒（射撃）、右で疾輪（回転）を選び、離して交代。交代直後は再使用待ち。',
 power:tips.power+' 横必殺は突進の出始めが強力。ガード成功後24F以内にガードを離して下必殺で盾返し。通常の下必殺はゲージ充填。',
 trap:tips.trap+' 空中では小さく浮き、反射終了後に通常必殺で再浮上。2基同時に起爆すると間を光線が貫く。',
 wing:'通常必殺は往復するブーメラン。横必殺は引き込み多段斬り。下必殺は下へ叩きつけ、自分は着地まで一度浮き上がる。空中ジャンプ7回。',
 duet:'下必殺で灯霊を分離・合流。横必殺で灯霊を前に送り、長押しで自分も接近。分離中は灯霊が通常攻撃を追撃し、通常必殺を放つ。',
 chain:'上必殺は空中で2回。横必殺を当てると横・上必殺へ連携。下必殺で急降下し、命中で跳ね返って上必殺が再使用可能。',
 martial:tips.martial+' 弱攻撃命中後15F以内に横必殺で強ゲージ20を消費して踏み込む。',
 glider:tips.glider+' 横必殺中は上下で飛行角度を調節。空中発動は着地まで1回。',
 blood:tips.blood+' 横必殺を当てると7％回復。',
 flameform:'同じストックで異なる秘伝3種を命中させると8秒間覚醒。ガード・反射は対象外。覚醒中の双焔陣は一度だけ龍門に変化。斜めは省略可。下必殺で左右に炎を放つ。炎上中に横必殺を当てれば残り火を消費して蹴り上げる。早いほど強力。炎上はガード継続で消火。右向きで↓→、→↓、←↓→、↓→↓→＋必殺で火紋弾・焔昇拳・灼熱晶弾・双焔陣。↓←または↓↙＋弱で反転蹴り（下入力時の向きが基準）、→↓＋弱で焔閃拳。左向きは左右反転。',
 limitblade:'攻撃を当てる、攻撃を受ける、下必殺で臨界を蓄積。満タン中は移動・ジャンプ・与ダメージが1.2倍。下必殺で全消費し、周囲を吹き飛ばす「月蝕」を放つ。',
 relic:'遺物は6個。使い切ると10秒後に全回復。通常必殺長押し中に左で前後同時撃ち、右で高速の銀槍を選び、離して発射。通常必殺で銀片（1）、横必殺で爆弾（2）、下必殺で飛び道具を2発まで防ぐ石壁（1）。上必殺は消費なし。',
 harvest:'地上下必殺で採取。鉱晶2個で通常必殺の鍛造か横必殺のトロッコ。乗車中にジャンプすると車体だけ飛ばせる。空中下必殺は鉱晶1個で足場を作る。相手の横移動を阻むブロックは4秒間残る。',
 parrot:'横必殺の雷羽で相手を23Fしびれさせる。空中下必殺で3〜20Fに敵弾を受けると、左右入力方向へ跳び、弾を逆方向へ弾く。失敗後は30F硬直。空中ジャンプ6回。',
 tiger:'横必殺の突進中、逆方向を入力すると一度だけ反転。足元の火花が青、橙、桃の順に強くなる。下必殺は向かい合う敵をひるませる。背を向ければ硬直を軽減。',
 bear:'通常必殺はヒップドロップ。地上横必殺は抱えて叩きつけ、床で跳ね返す（18％）。地上下必殺の地割れは同じ高さに立つ相手を打ち上げる。ジャンプで回避可能。',
 sloth:'横必殺は蔓を伸ばして引き寄せる。地上で下必殺を出すと冬眠し最大12％回復。眠っている間は無防備。',
 weasel:'横必殺は上下にうねる突進。逆方向へ一度だけ反転可能。下必殺で印を置き、3秒以内に再入力すると元の位置に戻る。アスレチックでは帰還不可。',
 mouse:'横必殺で木の実を当て、4秒以内につなぐと3個目で破裂。下必殺で周囲を28F感電させる。通常必殺は木の実爆弾。',
 goblin:'通常必殺の跳ねる爆弾は再入力で起爆。下必殺で時限爆弾を貼り付け、2.5秒後に上へ爆破。横必殺の棍棒で即座に横へ爆破。貼られた側は反撃するたびに威力を削り、3ヒットで解除。',
 demon:tips.demon+' 空中では着地まで初回だけ浮き上がり、以降はゆっくり落下。横・下必殺で炎上させる。ガードを続けると消火。'
});
function arenaMove(p,a,command){
 const role=p.f.role,d=a.dir,n=d==='neutral',s=d==='side',u=d==='up';
 function set(label,start,active,end,r,dmg,k,extra={}){
  return {kind:'special',dir:d,air:a.air,face:a.face,t:0,hit:new Set(),spawned:false,
   label:(n?'通常':s?'横':u?'上':'下')+'必殺・'+label,start,active,end,r,dmg,k,angle:-.45,growth:.09,flight:'arc',...extra}
 }
 if(role==='anteater'&&n)return set('蟻塚崩し',10,21,48,29,8,6,{mound:true,angle:-1.15});
 if(role==='ranged'&&n&&a.projectile)a.pick='fire';
 if(role==='relic'&&n&&a.stockCost)a.pick='silver';
 if(role==='relay'&&d==='down'&&!p.relayLock)a.pick='relay';
 if(role==='rush'&&s)return set('疾風三連・初段',5,5,28,38,4,2.4,{series:1,dash:6,growth:.01,angle:-.16});
 if(role==='rush'&&u||role==='martial'&&u&&command==='rise')a.safe=role==='rush'?5:7;
 if(role==='ranged'&&n&&a.projectile)Object.assign(a,{label:'通常必殺・炸裂火球',blast:53,boltLife:45});
 if(role==='power'&&n)return set('城門割り',12,6,39,53,11,8,{holdMax:60,armor:true});
 if(role==='trap'&&n)return set('晶の鏡',3,17,35,0,0,0,{ward:'reflect',action:'mirror'});
 if(role==='grappler'&&s&&a.air)return set('金剛返し',10,8,34,26,0,0,{kind:'grab',grabRange:46,dash:6,airClamp:true});
 if(role==='grappler'&&n)return set('鉄鎖旋回',5,21,43,54,3,2.4,{radial:true,repeatEvery:7,growth:.02,spin:true});
 if(role==='phase'&&n)return set('月の引力',24,6,46,52,9,7,{pull:195,angle:-1.32});
 if(role==='morph'&&p.form!=='beast'&&s)return set('追牙',6,13,39,34,9,7.3,{seek:true});
 if(role==='wing'&&n)Object.assign(a,{label:'通常必殺・蒼翼返し',boltStyle:'return',boltLife:69,wingReturn:true,dmg:5,k:4.2});
 if(role==='resonance'&&n)a.note=true;
 if(role==='resonance'&&s){const count=p.notes||0;return set('残響の連鎖',7,5+7*count,29+7*count,49,count?3:8,count?2:7,{repeatEvery:7,chord:count,growth:count?.015:.09})}
 if(role==='martial'&&n&&!command)return set('不動掌',6,5,28,37,7,5.5,{holdMax:48,palm:true});
 if(role==='glider'&&n)return set('風読みの弓',7,1,27,0,5,4,{holdMax:52,projectile:true,boltStyle:'arrow',boltRadius:6,boltLife:78,boltSpeed:9,boltGravity:.14});
 if(role==='trickdog'&&n)return set('影写し',8,1,27,0,0,0,{action:'echo'});
 if(role==='blood'&&n)return set('血の報復',4,18,43,0,0,0,{action:'revenge'});
 if(role==='threshold'&&n)return set('深淵の口',19,12,52,p.ground?38:0,0,0,{pull:210,kind:p.ground?'grab':'special',grabRange:35,action:p.ground?null:'inhale'});
 if(role==='bear'&&n)return set('山崩し',9,38,59,37,10,7,{dropSlam:true,hip:true,angle:1.32,flight:'spike'});
 if(role==='cat'&&s)return set('月下転移',10,5,33,33,8,6,{warp:true});
 if(role==='demon'&&n)return set('火喰い',4,20,41,0,0,0,{ward:'heal',action:'eat'});
 if(role==='automaton'&&d==='down'){
  if(p.anchorClock)return set('巻き戻し',2,1,16,0,0,0,{action:'rewind',safe:7});
  return set('ゼンマイ巻き',14,1,32,0,0,0,{action:'wind'})
 }
 if(role==='automaton'&&s){
  const wind=p.wind||0;
  return set('機巧輪舞',5,10+5*wind,31+5*wind,44,2,2,{wind,radial:true,repeatEvery:5,chainLink:true,growth:0,spinDash:true,spinSpeed:7+wind,specialStyle:'spin'})
 }
 if(role==='anteater'&&s&&p.ground)return set('舌絡み',13,5,43,46,0,0,{kind:'grab',grabRange:76});
 if(role==='goblin'&&n)a.remoteBomb=true;
 return tactics(p,a,d,set)
}
function arenaStart(m,p,a){
 if(a.homura===6&&p.vx*a.face<0)p.vx=0;
 // Spend only on move startup, never on input buffering or preview.
 if(a.homura){
  a.sealCycle=p.sealCycle||0;
  if(a.homura===3&&p.dragonTime>0){
   dragonGate(a);
   p.dragonTime=p.fireMarks=0;p.sealCycle=a.sealCycle+1;
   notify(m,a.label)
  }
 }
 if(a.ride&&['wind','kite'].includes(a.ride)&&!p.ground){
  if(p.rideUsed){a.ride=null;a.r=0;a.end=12}else p.rideUsed=true
 }
 if(a.advance){p.linkWindow=0;p.powerMeter-=20}
 if(a.crush)p.riposte=0;
 if(a.safe)p.inv=Math.max(p.inv,a.safe);
 if(a.chord!=null)p.notes=0;
 if(a.wind!=null){
  if(a.wind===3)p.anchorClock={x:p.x,y:p.y,left:150};
  p.wind=0
 }
 if(a.hip&&p.ground){p.ground=false;p.groundOn=null;p.vy=-8;p.jumps=Math.min(p.jumps,p.f.airJumps)}
 if(a.warp){if(m.course){a.warp=false;a.dash=10}else if(!p.ground&&p.warpUsed){p.attack={...a,warp:false,r:0,end:12};notify(m,'着地で転移回復')}else if(!p.ground)p.warpUsed=true}
 if(a.remoteBomb){const b=m.bolts.find(b=>b.p===p.i&&b.a.remoteBomb);if(b){b.life=1;a.projectile=false;a.end=16}}
}
function arenaTick(m,p,input){
 const a=p.attack;
 if(p.ground)p.wingKick=p.warpUsed=p.rideUsed=false;
 if(!a||p.stun)return;
 if(a.shadowOrigin&&a.t>a.start&&a.t<a.start+8)p.vx=a.face*9;
 if(a.defensive&&a.t>=a.start+a.active&&!a.parried)p.vx*=.64;
 if(a.wind!=null&&a.t>=a.start){
  if(a.hit.size)a.spinSpeed=2.8;
  if(a.t===a.start+a.active-5){
   Object.assign(a,{chainLink:false,dmg:7+3*a.wind,k:6.8+1.65*a.wind,growth:.115,angle:-.55,r:47+6*a.wind,spinSpeed:1});
   burst(m,p.x,p.y-24,'#ffd675',14+6*a.wind)
  }
 }
 if(a.pick)pickMove(p,a,input);
 if(a.ward==='vault'&&Math.abs(input.x)>.35)a.aimX=input.x;
 if(a.action==='companionShift'&&a.t>=13&&input.special&&p.companion.split&&!p.companion.cool){
  const q=p.companion,x=q.x-p.x,y=q.y+35-p.y;a.tether=true;
  p.vx=clamp(x*.23,-11,11);p.vy=clamp(y*.23,-9,9);
  if(p.vy<0){p.ground=false;p.groundOn=null}
 }
 if(a.action==='nap'&&p.ground&&a.t>=20&&a.t<=70&&a.t%10===0){p.damage=Math.max(0,p.damage-2);burst(m,p.x,p.y-35,'#76ffbb',5)}
 if(a.liftOff&&a.t===a.start&&!p.wingKick){p.wingKick=true;p.ground=false;p.groundOn=null;p.vy=-8}
 if(a.cyclone&&a.t<a.start+a.active){
  p.vx*=.65;
  if(!p.ground)p.vy=clamp(p.vy,-1.6,.35);
  if(a.t===a.start+18){a.finalSpin=true;a.dmg=7;a.k=8.8;a.growth=.11;a.angle=-1.25;a.r=61}
 }
 if(a.vortex&&a.t>=a.start){p.vx=a.face*4;if(a.t===a.start+12){a.finalSpin=true;a.dmg=7;a.k=8}}
 if(a.holdMax&&!a.released){
  if(input.special&&(a.held||0)<a.holdMax){
   a.held=(a.held||0)+1;a.t=-1;
   if(a.boltStyle==='arrow')a.pitch=clamp(input.y,-1,1);
  }else{
   a.released=true;const q=(a.held||0)/a.holdMax;
   a.dmg+=q*(a.palm?15:a.armor?14:10);a.k+=q*6;a.r+=a.projectile?0:q*12;
   if(a.palm&&q===1)p.inv=Math.max(p.inv,6);
   if(a.projectile){a.boltSpeed=9+q*11;a.boltVy=(a.pitch||0)*6-1;a.boltGravity=.14-.105*q}
  }
 }
 if(a.series&&a.series<3&&a.t>=6&&a.t<=21&&p.buffer.special){
  const key=p.buffer.special;delete p.buffer.special;
  const finish=a.series===2,high=key.y<-.35,low=key.y>.35;
  p.attack={...a,t:0,hit:new Set(),series:a.series+1,start:4,active:5,end:finish?33:26,
   label:finish?(high?'疾風三連・天':low?'疾風三連・地':'疾風三連・風'):'疾風三連・二段',
   dmg:finish?9:4,k:finish?8:2.6,growth:finish?.10:.012,angle:finish?(high?-1.43:low?1.28:-.29):-.2,
   flight:finish?(high?'lift':low?'spike':'drive'):'arc',r:finish?48:41};p.vx=a.face*6;
 }
 if(a.pull||a.seek||a.warp){
  const o=m.players[1-p.i],dx=o.x-p.x,dy=o.y-p.y,dist=Math.hypot(dx,dy);
  if(a.pull&&a.t>=3&&a.t<a.start&&!o.guard&&eligible(o)&&!o.ledge&&!o.hold&&o.heldBy===null&&dx*a.face>32&&dist<a.pull){
   o.vx=-a.face*Math.min(7,(Math.abs(dx)-32)*.18);if(!o.ground)o.vy=clamp(-dy*.1,-4,4)
  }
  if(a.seek&&a.t===3)a.lock=eligible(o)&&dx*a.face>=0&&dist<=220;
  if(a.seek&&a.t>=4&&a.t<17){
   if(a.lock&&dist>18){p.vx=dx/dist*13;p.vy=dy/dist*13;if(p.vy<0)p.ground=false}
   else p.vx=a.face*3
  }
  if(a.warp&&a.t===6&&!m.course){
   burst(m,p.x,p.y-24,p.f.color,12);
   const cross=dx*a.face>0&&dx*a.face<124&&Math.abs(dy)<65;
   const pl=!a.air&&p.groundOn,goal=cross?o.x+34*a.face:p.x+114*a.face;
   p.x=pl?clamp(goal,pl.x+1,pl.x+pl.w-1):clamp(goal,10,courseWidth(m)-10);
   if(cross&&(p.x-o.x)*a.face>0){a.face*=-1;p.face=a.face}p.inv=Math.max(p.inv,4);p.vx=0;burst(m,p.x,p.y-24,p.f.color,12)
  }
 }
 if((a.spin||a.chord||a.vortex)&&a.t===a.start+a.active-(a.spin?7:5)){a.finalSpin=true;a.dmg=8;a.k=8.5;a.growth=.105;a.angle=-.52}
}
function arenaIntercept(m,b,o,h){
 const wall=o.wall;
 if(wall&&b.style!=='field'&&Math.abs(b.x-wall.x)<b.r+9&&Math.abs(b.y-wall.y)<b.r+42){
  if(!--wall.hp)o.wall=null;b.life=0;burst(m,b.x,b.y,'#a7ebff',15);return true
 }
 const a=o.attack;
 if(!a?.ward||o.dead||o.stun||a.t<a.start||a.t>=a.start+a.active||b.style==='field'||b.life<=0||!touches({...h,r:h.r+28},o))return false;
 a.parried=true;a.end=Math.min(a.end,a.t+10);
 if(a.ward==='vault'){
  o.vy=-11;o.vx=(a.aimX||o.face)*8;o.ground=false;o.groundOn=null;b.p=o.i;b.a.reflected=true;
  b.vx=-sign(o.vx)*10;b.vy=2;b.a.face=sign(b.vx);b.x=o.x+b.a.face*35;b.life=Math.max(24,b.life);a.ward=null
 }else if(a.ward==='heal'){
  const amount=Math.min(o.damage,12,b.a.dmg*.8);o.damage-=amount;b.life=0;notify(m,'回復 '+amount.toFixed(1)+'%')
 }else{
  b.p=o.i;b.vx=-b.vx||-b.a.face*8;b.vy*=-.5;b.a.face=sign(b.vx);b.life=Math.max(24,b.life);
  b.a.dmg=Math.min(30,b.a.dmg*1.2);b.a.k=Math.min(14,b.a.k*1.1);b.x=o.x+b.a.face*47;b.a.reflected=true;b.outHit=b.backHit=false;notify(m,'反射！')
 }
 burst(m,o.x,o.y-30,o.f.color,14);return true
}
function arenaEcho(m,p,hits){
 const q=p.echo;if(!q)return;
 if(p.dead||--q.life<=0){p.echo=null;return}
 if(p.attack?.kind==='attack'&&p.attack.t===p.attack.start&&!q.delay){q.delay=9;q.face=p.attack.face;q.dir=p.attack.dir}
 if(!q.delay||--q.delay)return;
 const h={x:q.x+q.face*28,y:q.y-26+(q.dir==='up'?-28:q.dir==='down'?19:0),r:33};
 burst(m,h.x,h.y,p.f.color,9);const o=m.players[1-p.i];
 if(eligible(o)&&touches(h,o))hits.push({p,o,h,a:{kind:'special',remote:true,face:q.face,dir:q.dir,label:'影の追撃',dmg:5,k:4,growth:.045,angle:-.62}})
}
function arenaFX(c,p,m){
 if(p.attack?.kind==='heavy'){
  const a=p.attack,left=a.start-a.t;
  if(a.just&&left>=-7){
   c.save();c.translate(p.x,p.y-37);c.globalAlpha=Math.min(1,(left+8)/5);
   for(let i=0;i<8;i++){
    c.rotate(Math.PI/4);const r=37+(6-left)*1.35;
    path(c,[[r,-3],[r+12+(i%2)*9,0],[r,3]],'#ffe6a0')
   }
   c.font='bold 15px serif';c.textAlign='center';c.fillStyle='#fff2bf';
   c.strokeStyle='#371a0b';c.lineWidth=3;c.strokeText('一閃',0,-66);c.fillText('一閃',0,-66);c.restore()
  }else if(!a.triedTiming&&left>0){
   circle(c,p.x,p.y-37,33+left*1.5,null,left<=6?'#ffdc83':'#ffedbd77',left<=6?3:1)
  }
 }
 if(p.anchorClock||p.wind===3||p.attack?.wind!=null){
  c.save();
  const q=p.anchorClock,spin=p.attack?.wind!=null;
  if(q){c.globalAlpha=.55;circle(c,q.x,q.y-26,23,'#61411955','#ffd77b',2);line(c,q.x,q.y-26,q.x+18*Math.sin(q.left*.042),q.y-26-18*Math.cos(q.left*.042),'#fff5c0',2)}
  c.translate(p.x,p.y-26);c.rotate(m.frame*(spin?.28:.045));c.globalAlpha=.85;
  const r=spin?p.attack.r:36;
  circle(c,0,0,r,'#ffb42b14','#ffdb82',2);
  for(let i=0;i<12;i++){c.rotate(Math.PI/6);line(c,r-3,0,r+4,0,i%3?'#ffcb69':'#98ffff',spin?7:3)}
  c.restore()
 }
 const guardMove=p.attack;
 if(guardMove?.shadowOrigin&&p.inv&&guardMove.t<=guardMove.start+14){
  const q=guardMove.shadowOrigin;
  c.save();
  for(let k=0;k<3;k++){
   c.globalAlpha=.15+k*.1;
   avatar(c,{...p,attack:null},q.x+(p.x-q.x)*k/3,q.y+(p.y-q.y)*k/3,1,p.face,m.frame,false)
  }
  c.globalAlpha=.9;line(c,q.x,q.y-24,p.x,p.y-24,'#c9a8f7',2);
  circle(c,p.x,p.y-26,31,'#a972ff33','#edcaff',1.6);c.restore()
 }
 if(guardMove?.defensive&&!guardMove.parried&&guardMove.t>=guardMove.start){
  const active=guardMove.t<guardMove.start+guardMove.active,ink=active?'#ffdf82':'#ff766e';
  c.save();c.translate(p.x,p.y-28);
  if(active){
   c.rotate(m.frame*.09);circle(c,0,0,40,'#ffd5611c',ink,1.4);
   for(let i=0;i<4;i++){c.rotate(Math.PI/2);line(c,0,-45,5,-34,ink,2);line(c,0,-45,-5,-34,ink,2)}
  }else{
   line(c,-17,0,-5,4,ink,2);line(c,17,0,5,4,ink,2);
   line(c,-17,10,-17+34*(guardMove.end-guardMove.t)/(guardMove.end-guardMove.start-guardMove.active),10,ink,3)
  }
  c.restore()
 }
 tacticalFX(c,p,m.frame);choiceFX(c,p,m.frame);
 const a=p.attack,col=p.f.color,x=p.x,y=p.y-28;
 if(p.echo){c.save();c.globalAlpha=.42;avatar(c,{...p,attack:null,face:p.echo.face},p.echo.x,p.echo.y,.92,p.echo.face,m.frame);c.restore()}
 if(!a)return;
 c.save();
 if(a.ward||a.action==='revenge'){
  const live=a.t>=a.start&&a.t<a.start+a.active,tint=a.ward==='heal'?'#8dffba':a.ward?'#8deaff':'#ff846a';
  if(live){circle(c,x,y,46,tint+'22',tint,2);for(let i=0;i<6;i++){let t=i*Math.PI/3+m.frame*.1;circle(c,x+46*Math.cos(t),y+46*Math.sin(t),3,tint)}}
 }
 if(a.pull&&a.t<a.start)for(let i=0;i<6;i++){let dx=(i*32+m.frame*9)%a.pull,dy=Math.sin(i*5)*dx*.25;line(c,x+a.face*dx,y+dy,x+a.face*(dx+14),y+dy*1.12,col,2)}
 if(a.holdMax&&!a.released){
  const v=(a.held||0)/a.holdMax;
  circle(c,x,y-45,12,'#101522ce',col,1);c.beginPath();c.arc(x,y-45,10,-Math.PI/2,2*Math.PI*v-Math.PI/2);c.strokeStyle=v===1?'#fff5b4':col;c.lineWidth=4;c.stroke();
  if(a.armor&&a.held>=12)circle(c,x,y,38,'#ffc57624','#ffd996',2);
  if(a.boltStyle==='arrow'){c.translate(x+a.face*25,y);c.scale(a.face,1);c.rotate(Math.atan2((a.pitch||0)*6-1,9+v*11));c.beginPath();c.arc(-8,0,28,-1.12,1.12);c.strokeStyle='#ecce89';c.lineWidth=4;c.stroke();line(c,4,-25,-v*16,0,'#ebf5ff',1);line(c,4,25,-v*16,0,'#ebf5ff',1);line(c,-16*v,0,33,0,'#defaff',3)}
 }
 if(a.spin&&a.t<a.start+a.active){const dx=Math.sin(a.t*.55)*52;line(c,x-dx,y+5,x+dx,y-5,'#d5b099',8);circle(c,x,y,54,null,col,2)}
 if(a.seek&&a.lock&&a.t<17){const o=m.players[1-p.i];circle(c,o.x,o.y-24,26,null,'#ffd28a',2)}
 if(a.landed&&a.t<a.start+a.active)circle(c,x,p.y,72,'#ffb65730','#ffd08a',3);
 c.restore();
 
}
function arenaMeter(p){
 if(p.f.role==='glider'){
  const left=p.ground||p.ledge?120:p.sailLeft??120;
  return [p.glide?'揚力 '+Math.round(100*(p.windLift||0)/18)+'%':left?'滑空 '+(left/60).toFixed(1)+'s':'着地で回復',left*100/120]
 }
 if(p.f.role==='blood')return ['報復 ×'+(p.revenge||1).toFixed(2),100*((p.revenge||1)-1)];
 if(p.anchorClock)return ['巻戻し '+(p.anchorClock.left/60).toFixed(1),p.anchorClock.left/1.5];
 if(p.wind===3)return ['全開 ×1.2',100];
 if(p.f.role==='automaton')return ['巻き '+(p.wind||0)+'/3',(p.wind||0)*100/3];
 if(p.f.role==='resonance')return ['♪'+(p.notes||0)+'/3 ×'+(1+clamp(p.damage,0,150)*.0045).toFixed(2),(p.notes||0)*100/3];
 if(p.f.role==='cat')return [p.warpUsed?'転移待機':'転移可',p.warpUsed?0:100];
}
function defenseWindow(a){
 const stance=a.counter||a.action==='revenge';
 if(stance||a.ward){
  a.active=stance?(a.counter?23:26):a.ward==='vault'?18:24;
  a.end=a.start+a.active+(stance?36:30);
  a.defensive=true
 }
 return a
}
for(const role of ['rush','martial','resonance','threshold']){
 tips[role]+=' 空中では一瞬落下を止める。下必殺の構えで近接攻撃を23F受け付けて反撃。つかみ・飛び道具は不可。空振り後は36F無防備。'
}
export function specials(source){
 let h=source;
 function hook(from,to){if(!h.includes(from))throw Error('special hook '+from);h=h.replace(from,()=>to)}
 motion(hook,h.includes('function avatar('));
 const library="const kongArts="+JSON.stringify(kongArts)+";\nconst FLAME_KEYS=['orb','ember','double','rise','electric','heel'];\n"+[dragonGate,flameArt,defenseWindow,kongRelease,kongBranch,kongArc,autoThrow,grabArt,pickMove,heelFacing,motionCode,sailStep,tactics,inflict,statusTick,rideStep,arenaMove,arenaStart,arenaTick,arenaIntercept,arenaEcho].map(f=>f.toString()).join('\n');
 hook('function move(p,kind,dir,face,command){',library+'\nfunction move(p,kind,dir,face,command){');
 hook(" if(kind==='attack'&&air){"," if(kind==='attack'&&air&&(p.legacyArena||role!=='flameform'||!command)){");
 hook(' return a\n}\nfunction hitbox(p,a){',` if(!p.legacyArena&&role==='flameform'&&command)flameArt(a,command);
 if(kind==='special'&&!p.legacyArena){const skill=defenseWindow(arenaMove(p,a,command));return skill.kind==='grab'?grabArt(p,skill):skill}
 return a
}
function hitbox(p,a){
 if(a.homura===4&&a.t<4)return {x:p.x+a.face*14,y:p.y-24,r:a.r};
 if(a.mound)return {x:p.x+a.face*(40+57*clamp(Math.floor((a.t-a.start)/7),0,2)),y:p.y-24,r:a.r};
 if(a.radial)return {x:p.x,y:p.y-(a.landed?6:27),r:a.r};`);
 hook(' if(p.glide){p.glide--;',` if(!p.legacyArena&&p.f.role==='glider'&&sailStep(p,input)){/* sailStep owns flight velocity */}
 else if(p.glide){p.glide--;`);
 hook('if(p.hold||p.heldBy!==null){p.hover=0;', 'if(p.hold||p.heldBy!==null){if(!p.legacyArena&&p.f.role==="glider")p.sailHold=p.glide=p.windLift=0;p.hover=0;');
 hook("p.glide=0;p.glideUsed=false;p.ledge={","p.glide=0;p.glideUsed=false;p.sailLeft=120;p.sailHold=p.windLift=0;p.ledge={");
 hook("case 'shadow':if(!p.shadowLock){", "case 'shadow':if(!p.shadowLock){if(!p.legacyArena){a.shadowOrigin={x:p.x,y:p.y};burst(m,p.x,p.y-24,'#ca99ff',10)}");
 hook("def.attack=null;gainPower(m,def,16);notify(m,'COUNTER!');", "def.attack=null;if(!def.legacyArena){def.inv=Math.max(def.inv,9);burst(m,def.x,def.y-25,'#ffdc7c',22)}gainPower(m,def,16);notify(m,'COUNTER!');");
 hook("dmg:Math.min(15,5+a.dmg*.7),k:7,growth:.09", "dmg:def.legacyArena?Math.min(15,5+a.dmg*.7):Math.min(23,7+a.dmg),k:def.legacyArena?7:9.2,growth:def.legacyArena?.09:.115");
 hook('function respawn(m,p){','function respawn(m,p){delete p.flameHit;if(p.f.role==="flameform"){p.fireMarks=p.dragonTime=0;p.sealCycle=(p.sealCycle||0)+1}p.cmdHistory=[];p.cmdLast=5;p.warpEdge=0;p.sailLeft=120;p.sailHold=p.windLift=0;p.riposte=p.linkWindow=0;p.wall=p.beam=p.trace=null;p.nuts=p.nutLife=0;p.wingKick=p.rideUsed=false;p.shock=p.fuse=p.burn=p.blastFX=0;p.notes=p.wind=p.revenge=0;p.echo=null;p.warpUsed=false;');
 hook('function updatePlayer(m,p,input){','function updatePlayer(m,p,input){p.legacyArena=m.s.arena===false;');
 hook('    const special=p.attack;', '    const special=p.attack;if(!p.legacyArena)arenaStart(m,p,special);');
 hook(' if(!p.guard)p.guardAge=0;', ' if(!p.legacyArena)arenaTick(m,p,input);\n if(!p.guard)p.guardAge=0;');
 hook(' if(wasGround&&!p.ground)p.jumps=',` if(!wasGround&&p.ground&&p.attack?.hip&&!p.attack.landed){
  Object.assign(p.attack,{landed:true,radial:true,dropSlam:false,start:0,t:0,active:5,end:25,r:72,angle:-1.05,flight:'lift',dmg:12,k:9,hit:new Set()});burst(m,p.x,p.y,'#ffc480',25)
 }
 if(wasGround&&!p.ground)p.jumps=`);
 hook(' switch(a.action){',` switch(a.action){
 case 'wall':p.wall={x:p.x+a.face*54,y:p.y-40,life:210,hp:2};break;
 case 'trace':{
 if(m.course)break;
 if(p.trace){p.x=p.trace.x;p.y=p.trace.y;p.vx=p.vy=0;p.ground=false;p.groundOn=null;p.trace=null;burst(m,p.x,p.y-20,'#80ffed',15)}
 else p.trace={x:p.x,y:p.y,life:180};break}
 case 'rewind':{
  const q=p.anchorClock;if(!q)break;
  burst(m,p.x,p.y-25,'#ffd977',16);p.x=q.x;p.y=q.y;p.vx=p.vy=0;p.ground=false;p.groundOn=null;p.anchorClock=null;
  burst(m,p.x,p.y-25,'#80eaff',16);notify(m,'巻き戻し');break
 }
 case 'wind':p.wind=Math.min(3,(p.wind||0)+1);notify(m,'巻き '+p.wind+'/3');break;
 case 'echo':p.echo={x:p.x,y:p.y,face:p.face,life:180};break;`);
 hook(' if(p.i===0&&p.aura>0',' arenaEcho(m,p,hits);\n  if(p.i===0&&p.aura>0');
 hook(' collideCourseWalls(m,p,coursePrevX,coursePrevY);',` if(!p.legacyArena&&p.f.role==='cat'){
  const groundedWarp=p.attack?.warp&&!p.attack.air;
  if(!standingOn||p.stun||p.dodge||p.attack&&!groundedWarp||x*p.warpEdge<=0)p.warpEdge=0;
  if(standingOn&&(groundedWarp||p.warpEdge)){
   const edge=clamp(p.x,standingOn.x+1,standingOn.x+standingOn.w-1);
   if(p.x!==edge){p.warpEdge=sign(p.x-edge);p.x=edge;p.vx=0}
  }
 }
 collideCourseWalls(m,p,coursePrevX,coursePrevY);`);
 hook('if(pl===p.dropThrough||pl.disabled)continue;',`if(pl===p.dropThrough||pl.disabled||(!p.legacyArena&&p.f.role==='glider'&&p.glide&&y>.32&&pl!==mainPlatform(m)))continue;`);
 hook(' let prevX=p.x,prevY=p.y,wasGround=', ' if(!p.legacyArena){rideStep(m,p,input);airBrake(m,p)}\n let prevX=p.x,prevY=p.y,wasGround=');
 hook(' const coursePrevX=p.x',' if(!p.legacyArena)statusTick(m,p);\n const coursePrevX=p.x');
 hook('function aerialContact(p,a,o){','function aerialContact(p,a,o){if(a.quake&&(!o.ground||Math.abs(p.y-o.y)>12))return null;');
 hook(' m.lastHitInfo={attacker:att.i',' if(m.s.arena!==false)inflict(m,att,def,a);\n m.lastHitInfo={attacker:att.i');
 hook('  if(a.repeatEvery&&', `  if(a.splitFire&&a.spawned&&!a.divided){const b=m.bolts[m.bolts.length-1];a.divided=true;m.bolts.push({...b,x:p.x-a.face*27,vx:-b.vx,a:{...b.a,face:-a.face}})}
  if(a.repeatEvery&&`);
 hook('for(let t of armed)t.detonate=true;',`if(m.s.arena!==false&&armed.length===2){
  const [l,r]=armed,x=r.x-l.x,y=r.y-l.y,o=m.players[1-p.i],u=clamp(((o.x-l.x)*x+(o.y-12-l.y)*y)/(x*x+y*y||1),0,1);
  p.beam={x:l.x,y:l.y-13,X:r.x,Y:r.y-13,life:12};
  const h={x:l.x+u*x,y:l.y-13+u*y,r:13};
  if(touches(h,o)&&Math.min(Math.abs(o.x-l.x),Math.abs(o.x-r.x))>83)applyHit(m,p,o,{kind:'special',remote:true,face:p.face,dir:'up',dmg:14,k:8,growth:.1,angle:-1.32,label:'双晶光線'},h)
 }for(let t of armed)t.detonate=true;`);
 hook(' def.damage+=a.dmg;\n if(att.f.role',` if(a.kindle&&def.burn){a={...a,burn:false,dmg:a.dmg+def.burn*.085,k:a.k+def.burn*.045,angle:-1.18};def.burn=0;burst(m,def.x,def.y-28,'#ffaf59',28)}
 if(a.nut&&def.nuts===2)a={...a,dmg:13,k:9,angle:-1.22,shock:0};
 def.damage+=a.dmg;
 if(att.f.role`);
 hook(" if(def.guard&&a.kind!=='grab'&&!a.airCatch){",` if(def.guard&&a.kind!=='grab'&&!a.airCatch){
  if(m.s.arena!==false&&def.f.role==='power')def.riposte=24;`);
 hook("def.shield-a.dmg*1.55","def.shield-a.dmg*(a.crush?4.5:1.55)");
 hook(' if(!p.stun&&!p.attack&&!p.dodge&&!p.landing){',` if(p.linkWindow&&p.attack?.kind==='attack'&&p.powerMeter>=20&&p.buffer.special&&!p.buffer.special.command&&direction(p.buffer.special.x,p.buffer.special.y)==='side'&&!p.guard)p.attack=null;
 if(!p.stun&&!p.attack&&!p.dodge&&!p.landing){`);
 hook("p.hold={target:o.i,age:0,", "if(a.finish?.style==='wheel'){delete p.buffer.special;delete p.buffer.grab}p.hold={target:o.i,age:0,airClamp:!!a.airClamp,finish:a.finish,reach:Math.abs(p.x-o.x),");
 hook("  if(h.phase==='throw'){if(++h.throwT", "  if(h.finish){autoThrow(m,p,v,h);continue}\n  if(h.phase==='throw'){if(++h.throwT");
 hook("notify(m,'GRAB!');return true","notify(m,a.finish?.label||'GRAB!');return true");
 hook(" if(a.kind==='grab')return startGrab", " if(a.finish&&def.hpBoss)return applyHit(m,att,def,a.finish,point);\n if(a.kind==='grab')return startGrab");
 hook("p.relay=(p.relay+1)%3;", "p.relay=a.choice??((p.relay+1)%3);");
 hook("p.cmdFrame-v.t<=29","p.cmdFrame-v.t<=(p.legacyArena?29:p.f.role==='flameform'?78:52)");
 hook("  if(!p.cmdHistory.length)p.cmdFace=p.face;", "  if(!p.legacyArena&&p.cmdHistory.length&&p.cmdFrame-p.cmdHistory.at(-1).t>(p.f.role==='flameform'?32:24))p.cmdHistory=[];\n  if(!p.cmdHistory.length)p.cmdFace=p.face;");
 hook('function captureInput(p,input){',`function captureInput(p,input){
 if(!p.legacyArena&&p.f.role==='grappler'&&p.hold?.finish?.style==='wheel'){
  const stick=throwDirection(input.x,input.y,p.face);
  if(stick){p.hold.stickDir=stick;p.hold.stickAge=p.hold.age+1}
 }`);
 hook('if(n!==p.cmdLast&&n!==5)p.cmdHistory.push({n,t:p.cmdFrame});',`if(!p.legacyArena&&p.f.role==='flameform'){
   if(n!==5&&(n!==p.cmdLast||n===2&&!p.cmdHistory.length))p.cmdHistory.push({n,t:p.cmdFrame,f:p.face})
  }else if(n!==p.cmdLast&&n!==5)p.cmdHistory.push({n,t:p.cmdFrame});`);
 hook('   if(age<=5){q.command=', '   if(!p.legacyArena)motionCode(p,k,q);else if(age<=5){q.command=');
 hook('function launchVector(att,def,a){',`function launchVector(att,def,a){
 if(((a.spin||a.chord||a.vortex||a.cyclone)&&!a.finalSpin)||a.series&&a.series<3){
  const vx=clamp((att.x+(a.spin||a.cyclone?sign(def.x-att.x)*25:a.face*36)-def.x)*.14,-6,6);
  return {profile:'scoop',power:2,vx,vy:-1.15,angle:-.4,sliding:false,drag:.96,airDrag:1,gravity:.7,bounce:false,bounced:false,stun:11}
 }`);
 hook(' let trueCombo=def.stun',` if(att.revenge>1&&a.dmg>0){a={...a,dmg:a.dmg*att.revenge,k:a.k*Math.sqrt(att.revenge)};att.revenge=0}
 if(a.note&&!a.reflected&&att.f.role==='resonance')att.notes=Math.min(3,(att.notes||0)+1);
 const stance=def.attack;
 if(stance?.action==='revenge'&&stance.t>=stance.start&&stance.t<stance.start+stance.active&&a.kind!=='throw'){
  def.revenge=1+Math.min(1,a.dmg/16);def.damage+=a.dmg*.5;att.stats.hits++;att.stats.damage+=a.dmg*.5;def.attack=null;def.inv=8;burst(m,def.x,def.y-25,'#ff8475',20);notify(m,'報復 ×'+def.revenge.toFixed(2));return true
 }
 if(stance?.armor&&!stance.released&&stance.held>=12&&a.kind!=='throw'){
  def.damage+=a.dmg;att.stats.hits++;att.stats.damage+=a.dmg;def.hitFlash=5;burst(m,def.x,def.y-24,'#ffd985',10);notify(m,'アーマー');return true
 }
 let trueCombo=def.stun`);
 hook('  if(b.style===\'return\'&&b.life<46)',`  if(b.a.wingReturn&&b.life===45)b.returning=true;
  if(b.style==='return'&&b.life<46)`);
 hook('  hitCourseProjectile(m,b,prev,prevY);',`  if(arenaIntercept(m,b,o,h))continue;
  if(b.a.blast&&(terrain||b.life<=0||eligible(o)&&touches(h,o))){
   h={x:b.x,y:b.y,r:b.a.blast};b.life=0;burst(m,b.x,b.y,'#ffad58',26);hitCourseTargets(m,h,b.x,b.y);
   if(eligible(o)&&touches(h,o))hits.push({p,o,a:{...b.a,face:sign(o.x-b.x)||b.a.face},h,b});continue
  }
  hitCourseProjectile(m,b,prev,prevY);
  if(b.a.wingReturn&&!terrain){
   const key=b.returning?'backHit':'outHit';
   if(!b[key]&&eligible(o)&&touches(h,o)){b[key]=true;hits.push({p,o,a:{...b.a,face:sign(b.vx)||b.a.face},h,b})}continue
  }`);
 hook("if(b.style!=='field')b.life=0;","if(b.style!=='field'&&!b.a.wingReturn)b.life=0;");
 h=installCPU(h);
 if(!h.includes('function renderMoveGuide('))return h;
 hook("let a=move(p,kind,dir,1);if(kind==='heavy')", "let a=move(p,kind,dir,1);if(a.finish)a={...a,...a.finish,label:a.label};if(kind==='heavy')");
 hook('  if(p.hold){let v=m.players[p.hold.target];line(c,','  if(p.hold&&!p.hold.finish){let v=m.players[p.hold.target];line(c,');
 hook('function renderMoveGuide(i){',`const arenaTips=${JSON.stringify(tips)};
 for(const f of FIGHTERS)if(arenaTips[f.role])f.desc=arenaTips[f.role];
 ${arenaMeter.toString()}
 ${mountFX.toString()}
 ${tacticalFX.toString()}
 ${choiceFX.toString()}
 ${arenaFX.toString()}
 function renderMoveGuide(i){`);
 hook('  if(p.hover>0){c.save();','  arenaFX(c,p,m);\n  if(p.hover>0){c.save();');
 hook("if(b.style==='field'){for(let j=0;j<4;j++)",`if(b.style==='cart'){mountFX(c,b.x,b.y+16,m.frame);continue}
 if(b.style==='sticky'){circle(c,b.x,b.y,10,'#231520','#ff954e',2);line(c,b.x,b.y-8,b.x+7,b.y-16,'#ffda73',3);continue}
 if(b.style==='spark'){line(c,b.x-23,b.y+5,b.x,b.y-6,'#84faff',4);circle(c,b.x,b.y,8,'#ddffff','#77cdff',3);continue}
 if(b.style==='arrow'){c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));line(c,-26,0,5,0,'#ead3a3',3);path(c,[[10,0],[1,-5],[1,5]],'#ceefff');line(c,-22,-4,-17,0,col,3);line(c,-22,4,-17,0,col,3);c.restore();continue}
 if(b.a.wingReturn){c.save();c.translate(b.x,b.y);c.rotate(b.life*.47);path(c,[[-18,-9],[0,-2],[18,-9],[13,0],[0,8],[-13,0]],'#c2effc',col,2);c.restore();continue}
 if(b.style==='field'){for(let j=0;j<4;j++)`);
 hook("node=$('r'+i);setHudHidden(node,",`node=$('r'+i);const meter=arenaMeter(p);if(meter){setHudHidden(node,false);setText($('rt'+i),meter[0]);setHudMeter($('rb'+i),'--meter',meter[1]+'%');continue}setHudHidden(node,`);
 return h
}
