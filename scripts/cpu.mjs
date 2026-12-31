// The browser and authoritative room worker receive the same deterministic controller.
function recoverCPU(m,p,pl,level){
 const b=blank(),inward=sign(pl.x+pl.w/2-p.x),depth=p.y-pl.y;
 b.x=inward;
 if(p.stun||p.dodge||p.landing)return b;
 if(p.ledge){b.jump=true;b.pulses=['jump'];return b}
 if(p.attack)return b;
 const skilled=level>=3,falling=p.vy>=0;
 if(p.jumpCut>0&&p.vy<0){b.jump=true;return b}
 if(p.jumps>0&&falling&&depth>(skilled?-66:-36)&&depth<72){
  if(skilled||m.frame%10===0){b.jump=true;b.pulses=['jump']}
  return b
 }
 const usable=!p.recovery||p.f.role==='chain'&&p.recoveryUses<2;
 if(usable&&(falling||depth>64&&p.vy>-3)&&depth>(skilled?-42:-12)){
  // Equal x/y maps to side special. Keep full drift, aim strictly upward.
  b.y=-1;b.special=true;b.dirs={special:{x:inward*.65,y:-1}};b.pulses=['special']
 }
 return b
}
function fightCPU(m,p,o,lv){
 const b=blank(),pl=mainPlatform(m),left=pl.x,right=left+pl.w;
 const dx=o.x-p.x,dy=o.y-p.y,d=Math.abs(dx),dir=sign(dx)||p.face,high=lv>=3;
 const role=p.f.role,edge=dir>0?right-p.x:p.x-left;
 const near=Math.abs(dy)<54,finish=o.damage>=85||o.damage>=60&&edge<138;
 const safe=o.x>left+25&&o.x<right-25;
 const act=(key,x=0,y=0)=>{
  b[key]=true;b.pulses=[key];b.dirs={[key]:{x,y}};
  return b
 };
 if(p.stun){if(high)b.x=sign(W/2-p.x);return b}
 if(p.aiHold>0){p.aiHold--;b.guard=true;return b}
 if(d>34)b.x=dir*[0,.57,.79,1,1][lv];
 if(edge<(high?31:55)&&!safe)b.x=edge<19?-dir:0;
 if(p.attack){
  if(role==='chain'&&p.attack.chain&&p.attack.confirmed&&!p.ground&&p.attack.t>=p.attack.start+p.attack.active){
   if(dy<-24&&p.recoveryUses<2)return act('special',dir*.55,-1);
   if(d<145&&p.airSideUses<2&&edge>105)return act('special',dir)
  }
  if(p.attack.ride&&edge<95)b.x=-dir;
  return b
 }
 if(p.landing||p.dodge)return b;
 if(!p.ground&&p.jumpCut>0&&p.vy<0&&dy<0)b.jump=true;
 const tick=[0,42,21,9,5][lv];
 if(m.frame%(p.ground?tick:[0,15,9,5,3][lv])!==0)return b;
 if(!p.ground){
  const y=dy+(o.vy-p.vy)*4;
  if(d<81&&Math.abs(y)<78){
   if(y<-31)return act('attack',0,-1);
   if(y>38){
    if(p.vy<0||dy>104)return b;
    return act('attack',0,1)
   }
   if(d<34&&!finish&&rng(m)<.6)return act('attack');
   return act('attack',dir)
  }
  if(high&&p.jumps&&dy<-86&&p.vy>0&&safe&&d<128&&o.vy<0)return act('jump');
  return b
 }
 if(!p.groundOn?.main&&dy>65&&d<110)return act('jump',0,1);
 const threat=o.attack&&o.attack.t<o.attack.start+o.attack.active&&near&&d<94;
 if(d<55&&near&&o.guard&&rng(m)<[0,.32,.61,.91,.98][lv])return act('grab',dir);
 if(threat&&lv>1&&rng(m)<[0,0,.12,.32,.48][lv]){
  if(role==='blood')return act('special');
  if(move(p,'special','down',dir).counter)return act('special',0,1);
  b.x=0;p.aiHold=7;b.guard=true;return b
 }
 if(dy<-44&&d<81&&dy>-118){
  if(p.powerMeter>=66&&finish)return act('heavy',0,-1);
  if(high&&edge>85&&rng(m)<.46)return act('special',dir*.48,-1);
  if(dy>-69&&rng(m)<.45)return act('attack',0,-1);
  return act('jump')
 }
 if(dy<-62&&safe&&d<168&&o.vy<2&&rng(m)<.38)return act('jump');
 if(!near||d>420||(!safe&&edge<48&&d>74))return b;
 b.x=dir;
 const r=rng(m);
 if(d<72&&finish&&p.powerMeter>=62&&r<.84)return act('heavy',dir);
 if(d<51&&r<(role==='grappler'?.5:finish?.35:.21))return act('grab',dir);
 if(d<75&&p.powerMeter>=84&&r<.52)return act('heavy',dir);
 if(d>31&&d<144&&safe&&r>[0,.94,.89,.87,.86][lv]){
  b.shortHop=true;return act('jump',dir)
 }
 // Inspect the actual kit, including transformations and available resources.
 const neutral=move(p,'special','neutral',dir),side=move(p,'special','side',dir),down=move(p,'special','down',dir);
 const ready=a=>a.action!=='empty'&&(!a.cost||p.energy>=a.cost);
 if(role==='charge'&&p.charging){
  if(p.energy>=65||d<138)return act('special');
  return b
 }
 if(role==='limitblade'&&p.limit>=100&&d<135)return act('special',0,1);
 if(role==='automaton'&&p.wind===3&&d<188&&edge>132)return act('special',dir);
 if(role==='ranged'&&p.energy<24&&d>110)return act('special',0,1);
 if(role==='trap'&&m.traps.some(t=>t.owner===p.i&&t.arm<=0&&Math.hypot(t.x-o.x,t.y-o.y)<68))return act('special',dir);
 const setup=d>103&&d<310&&(
  role==='automaton'&&p.wind<3&&!p.anchorClock||
  role==='command'&&p.energy>55||role==='trap'&&m.traps.filter(t=>t.owner===p.i).length<2||
  role==='duet'&&!p.companion.split&&!p.companion.cool||role==='relay'&&!p.relayLock||
  role==='morph'&&p.form==='base'&&p.energy>=60&&!p.morphLock||
  role==='power'&&p.powerMeter<40&&!p.limitLock||role==='wing'&&!p.auraLock||
  role==='charge'&&!p.item||role==='harvest'&&p.ore<2||role==='phase'&&p.energy>50&&p.phase==='glide');
 if(setup&&r<(role==='automaton'?.65:.2))return act('special',0,1);
 if(d>74&&r>.66)return b;
 const choices=[];
 if(ready(neutral)&&!neutral.ward&&neutral.action!=='revenge'&&
   (neutral.projectile||neutral.chargeFire||neutral.action==='chargeStart'||d<(neutral.pull||84)))choices.push([0,0]);
 const drive=side.ride||side.dash||side.seek||side.spinDash||side.warp;
 if(ready(side)&&(side.projectile||d<(drive?177:side.grabRange||106))&&
    (!drive||edge>(side.ride||side.spinDash?176:97)))choices.push([dir,0]);
 if(ready(down)&&!down.counter&&(down.projectile||d<77&&(down.dmg||down.dropSlam||down.radial)))choices.push([0,1]);
 if(choices.length&&(d>74||rng(m)<(finish?.61:.49))){
  const [x,y]=choices[Math.floor(rng(m)*choices.length)];
  return act('special',x,y)
 }
 if(d<79)return dy<-22?act('attack',0,-1):act('attack',dir);
 if(!safe&&edge<48)b.x=0;
 return b
}
function cpu(m,p,o,level){
 const b=blank(),pl=mainPlatform(m);
 level=[1,2,3,4].includes(Number(level))?Number(level):2;
 if(p.dead||m.count||m.over)return b;
 if(m.s.mode==='training'&&m.training.dummy!=='cpu'){
  if(p.heldBy!=null)return b;
  if(m.training.dummy==='guard')b.guard=true;
  if(m.training.dummy==='jump')b.jump=p.ground&&m.frame%70===0;
  if(m.training.dummy==='nair')b.attack=!p.ground&&p.stun>0;
  return b
 }
 if(p.heldBy!=null){
  if(m.frame%5===0){b.x=m.frame%10===0?1:-1;b.jump=true}
  return b
 }
 if(p.hold){
  if(p.hold.finish||p.hold.phase!=='hold'||p.hold.age<8)return b;
  const v=m.players[p.hold.target],mid=pl.x+pl.w/2;
  const combo=v.damage<48&&level>1&&Math.abs(p.x-mid)<pl.w*.32;
  const up=p.f.role!=='grappler'&&Math.abs(p.x-mid)<62&&v.damage>=90;
  return {...b,grab:true,pulses:['grab'],x:combo||up?0:sign(p.x-mid)||p.face,y:combo?1:up?-1:0}
 }
 if(m.stage.width&&!p.stun&&!p.attack&&!p.ledge){
  for(const wall of m.stage.platforms){
   if(!wall.solid||p.y<=wall.y||p.y>wall.y+wall.h+38)continue;
   const side=p.x<wall.x?-1:1,edge=side<0?wall.x:wall.x+wall.w;
   if(Math.abs(p.x-edge)>20||(o.x-p.x)*side>=0)continue;
   if(p.ground||p.jumps>0||wallKickUser(p.f)&&!p.wallKickLock)return {...b,jump:true,pulses:['jump'],x:-side}
  }
 }
 if(p.ledge||!p.ground&&(p.x<pl.x+5||p.x>pl.x+pl.w-5||p.y>pl.y+10))return recoverCPU(m,p,pl,level);
 if(level>=2&&m.s.gimmicks&&p.ground&&p.groundOn?.warning&&!p.stun&&!p.attack){
  const remaining=VANISH_START-m.frame%VANISH_CYCLE;
  if(level===4||remaining<=(level===2?18:30)){
   const x=p.x+p.vx*4;
   if(x<pl.x+32)b.x=1;
   else if(x>pl.x+pl.w-32)b.x=-1;
   else{b.y=1;b.jump=true;b.pulses=['jump']}
   return b
  }
 }
 if(m.s.arena!==false&&!p.stun){
  const a=p.attack;
  if(a?.holdMax&&!a.released)return {...b,special:(a.held||0)<(Math.abs(o.x-p.x)>145?42:12)};
  if(a?.series<3&&a.t===8)return {...b,special:true,pulses:['special'],y:o.y<p.y-20?-1:0};
  if(!a&&p.ground&&level>=2&&['trap','demon','blood'].includes(p.f.role)&&m.bolts.some(z=>z.p!==p.i&&z.style!=='field'&&(p.x-z.x)*z.vx>0&&Math.abs(p.y-25-z.y)<46&&Math.abs(z.x-p.x)<125))return {...b,special:true}
 }
 return fightCPU(m,p,o,level)
}
export function installCPU(h){
 const start=h.indexOf('function cpu(m,p,o,level){'),end=h.indexOf('function updatePlayer(',start);
 if(start<0||end<0)throw Error('CPU source markers');
 return h.slice(0,start)+[recoverCPU,fightCPU,cpu].join('\n')+'\n'+h.slice(end)
}
