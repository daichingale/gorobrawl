// The browser and authoritative room worker receive the same deterministic controller.
function recoverCPU(m,p,pl,level){
 const b=blank(),inward=sign(pl.x+pl.w/2-p.x),depth=p.y-pl.y;
 b.x=inward;
 if(p.stun||p.dodge||p.landing)return b;
 if(p.ledge){b.jump=true;b.pulses=['jump'];return b}
 if(p.attack)return b;
 const skilled=level===4,falling=p.vy>=0;
 if(p.jumpCut>0&&p.vy<0){b.jump=true;return b}
 if(p.jumps>0&&falling&&depth>(skilled?-66:-36)&&depth<72){
  if(skilled||m.frame%10===0){b.jump=true;b.pulses=['jump']}
  return b
 }
 const usable=!p.recovery||p.f.role==='chain'&&p.recoveryUses<2;
 const grip=m.s.arena!==false&&GRAPPLE_BOOK[p.f.role];
 if(level>=3&&grip?.[0]&&!usable&&!p.ledgeLock&&canAirGrab(p)&&falling&&depth>10&&
    Math.hypot((inward>0?pl.x:pl.x+pl.w)-p.x,depth-29)<grip[2]-6)
  return {...b,grab:true,pulses:['grab']};
 if(usable&&(falling||depth>64&&p.vy>-3)&&depth>(skilled?-42:-12)){
  // Equal x/y maps to side special. Keep full drift, aim strictly upward.
  b.y=-1;b.special=true;b.dirs={special:{x:inward*.65,y:-1}};b.pulses=['special']
 }
 return b
}
function fightCPU(m,p,o,lv){
 const b=blank(),pl=mainPlatform(m),left=pl.x,right=left+pl.w;
 const dx=o.x-p.x,dy=o.y-p.y,d=Math.abs(dx),dir=sign(dx)||p.face,high=lv===4;
 const role=p.f.role,edge=dir>0?right-p.x:p.x-left;
 const near=Math.abs(dy)<54,finish=o.damage>=85||o.damage>=60&&edge<138;
 const safe=o.x>left+25&&o.x<right-25;
 const act=(key,x=0,y=0)=>{
  b[key]=true;b.pulses=[key];b.dirs={[key]:{x,y}};
  return b
 };
 if(p.stun){if(high)b.x=sign(W/2-p.x);return b}
 if(p.aiHold>0){p.aiHold--;b.guard=true;return b}
 // Leave real openings after a hit and between approaches. Recovery, escape
 // and ledge actions are handled before this, so a rest cannot walk offstage.
 if(lv<=2&&p.ground&&!p.attack){
  if(p.stats.hits&&m.frame-p.lastHit<(lv===1?90:42))return b;
  if(lv===1&&(m.frame+37*p.i)%150<66)return b
 }
 const pace=[0,.32,.47,.79,1][lv];
 if(d>34)b.x=dir*pace;
 if(edge<(high?31:55)&&!safe)b.x=edge<19?-dir:0;
 if(p.attack){
  const a=p.attack;
  if(high&&!p.legacyArena){
   if(a.kind==='heavy'&&!a.triedTiming&&a.start-a.t===4)return act('heavy');
   if(a.jab&&a.jab<a.jabCount&&a.t===a.start)return act('attack');
   if(p.linkWindow&&p.powerMeter>=20&&edge>165&&d<120)return act('special',dir)
  }
  if(role==='chain'&&p.attack.chain&&p.attack.confirmed&&!p.ground&&p.attack.t>=p.attack.start+p.attack.active){
   if(dy<-24&&p.recoveryUses<2)return act('special',dir*.55,-1);
   if(d<145&&p.airSideUses<2&&edge>105)return act('special',dir)
  }
  if(p.attack.ride&&edge<95)b.x=-dir;
  return b
 }
 if(p.throwAnim?.link&&p.landing<=1&&lv>=3&&!p.dodge&&p.throwAnim.target===o.i&&o.stun&&d<50&&dy>-74){
  b.x=0;return act('attack',0,-1)
 }
 if(p.landing||p.dodge)return b;
 if(!p.ground&&p.jumpCut>0&&p.vy<0&&dy<0)b.jump=true;
 const tick=(p.ground?[0,79,54,21,1]:[0,36,22,9,1])[lv];
 if((m.frame+(lv<=2?17*p.i:0))%tick!==0)return b;
 if(high&&!p.inv&&p.shield>0&&!p.guardDelay){
  // React to visible startup and incoming projectiles, never queued inputs.
  const attack=o.attack;
  const close=attack&&near&&d<99&&attack.t<attack.start+attack.active;
  const bolt=m.bolts.some(z=>z.p!==p.i&&(!m.rule||m.friendly||m.players[z.p]?.team!==p.team)&&
   z.style!=='field'&&(p.x-z.x)*z.vx>0&&Math.abs(p.y-25-z.y)<37&&Math.abs(z.x-p.x)<34+Math.abs(z.vx)*2);
  if(close&&attack.kind==='grab'&&p.ground&&d<66&&attack.start-attack.t<=3){
   b.x=edge>85?dir:-dir;return act('guard',b.x)
  }
  if(bolt||close&&attack.kind!=='grab'){
   if(!bolt&&attack.start-attack.t>3&&attack.start-attack.t<12){b.x=0;return b}
   if(bolt||attack.start-attack.t<=3){
    if(p.ground){b.x=0;b.guard=true;return b}
    if(!p.airDodge&&safe)return act('guard',dir)
   }
  }
 }
 const grip=m.s.arena!==false&&GRAPPLE_BOOK[role];
 if(grip&&lv>=3&&!o.inv&&!o.grabImmune&&!o.dodge&&Math.abs(dy)<25&&d<=grip[2]){
  if(p.ground&&grip[0]&&o.guard&&d>54)return act('grab',dir);
  if(!p.ground&&canAirGrab(p)&&safe&&(o.guard||!o.ground&&o.vy>=0)&&rng(m)<.46)return act('grab',dir)
 }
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
 if(high&&o.inv>4&&d<98&&near){b.x=edge<pl.w-66?-dir:0;return b}
 if(d<55&&near&&o.guard&&rng(m)<[0,.04,.18,.61,1][lv])return act('grab',dir);
 if(high&&near&&d<82){
  if(p.powerMeter>=62&&(finish||o.stun>=14||o.landing>=14))return act('heavy',dir);
  if(d<47&&dy>-22&&!finish&&p.face===dir&&o.damage<45)return act('attack');
  if(dy<-23||d<53&&o.damage>=12&&o.damage<52)return act('attack',0,-1);
  if(finish&&d<47&&edge<155)return act('grab',dir);
  return act('attack',dir)
 }
 if(threat&&lv===3&&rng(m)<.12){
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
 b.x=lv>=3?dir:dir*pace;
 const r=rng(m);
 if(lv<=2&&d<63&&r<.09)return act('heavy',dir);
 if(d<72&&finish&&p.powerMeter>=62&&r<.84)return act('heavy',dir);
 if(d<51&&r<(role==='grappler'?.5:finish?.35:.21))return act('grab',dir);
 if(d<75&&p.powerMeter>=84&&r<.52)return act('heavy',dir);
 if(d>31&&d<144&&safe&&r>[0,.97,.95,.89,.97][lv]){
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
 if(high&&d>100&&(m.frame+p.i*3)%14!==0)return b;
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
 if(p.attack?.routeKey==="resonance"&&!p.attack.fired){
  const star=echoNote(m,p);
  if(star){
   const dx=p.x-star.x,dy=p.y-26-star.y,len=Math.hypot(dx,dy)||1;
   b.x=dx/len;b.y=dy/len
  }
  return b
 }
 if(m.s.mode==='training'&&m.training.dummy!=='cpu'){
  if(p.heldBy!=null)return b;
  if(m.training.dummy==='guard')b.guard=true;
  if(m.training.dummy==='jump')b.jump=p.ground&&m.frame%70===0;
  if(m.training.dummy==='nair')b.attack=!p.ground&&p.stun>0;
  return b
 }
 if(p.heldBy!=null){
  const mash=[0,24,12,5,2][level];
  if(m.frame%mash===0){b.x=m.frame%(2*mash)===0?1:-1;b.jump=true}
  return b
 }
 if(p.hold){
  if(!p.legacyArena&&p.f.role==='grappler'&&p.hold.finish?.style==='wheel'&&level>=3&&p.hold.age===9){
   const v=m.players[p.hold.target],mid=pl.x+pl.w/2;
   const y=!p.ground||v.damage<38?1:Math.abs(p.x-mid)<pl.w*.2?-1:0;
   return {...b,special:true,pulses:['special'],x:y?0:sign(p.x-mid)||p.face,y}
  }
  if(p.hold.finish||p.hold.phase!=='hold'||p.hold.age<[0,30,17,8,6][level])return b;
  const v=m.players[p.hold.target],mid=pl.x+pl.w/2;
  if(level>=3&&m.s.arena!==false){
   const outward=sign(p.x-mid)||p.face,side=outward===p.face?'forward':'back';
   const throwAt=(x,y)=>({...b,grab:true,pulses:['grab'],x,y});
   if(v.damage<44&&groundThrow(p,'down').link)return throwAt(0,1);
   if(v.damage>=76&&groundThrow(p,side).finisherThrow&&Math.abs(p.x-mid)>pl.w*.21)return throwAt(outward,0);
   if(v.damage>=104&&groundThrow(p,'up').finisherThrow)return throwAt(0,-1);
   if(v.damage>=96&&side==='back'&&groundThrow(p,'back').finisherThrow)return throwAt(outward,0)
  }
  const combo=v.damage<48&&level>=3&&Math.abs(p.x-mid)<pl.w*.32;
  const up=p.f.role!=='grappler'&&Math.abs(p.x-mid)<62&&v.damage>=90;
  return {...b,grab:true,pulses:['grab'],x:combo||up?0:sign(p.x-mid)||p.face,y:combo?1:up?-1:0}
 }
 if(!p.legacyArena&&p.crest?.link>60&&level>=3&&!p.stun&&!p.dodge&&!p.guard&&!p.ledge&&!m.freeze&&p.crest.link<=(level===4?86:79)&&Math.abs(o.x-p.x)<185){
  const key=crestBook[p.type][4],k=key.endsWith("弱")?"attack":"special",f=p.crest.face;
  return {...b,[k]:true,pulses:[k],x:key[0]==="←"?-f:key[0]==="→"?f:0,y:key[0]==="↑"?-1:key[0]==="↓"?1:0}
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
 if(level>=3&&m.s.gimmicks&&p.ground&&p.groundOn?.warning&&!p.stun&&!p.attack){
  const remaining=VANISH_START-m.frame%VANISH_CYCLE;
  if(level===4||remaining<=18){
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
  if(!a&&p.ground&&level>=3&&['trap','demon','blood'].includes(p.f.role)&&m.bolts.some(z=>z.p!==p.i&&z.style!=='field'&&(p.x-z.x)*z.vx>0&&Math.abs(p.y-25-z.y)<46&&Math.abs(z.x-p.x)<125))return {...b,special:true}
 }
 return fightCPU(m,p,o,level)
}
export function installCPU(h){
 const start=h.indexOf('function cpu(m,p,o,level){'),end=h.indexOf('function updatePlayer(',start);
 if(start<0||end<0)throw Error('CPU source markers');
 return h.slice(0,start)+[recoverCPU,fightCPU,cpu].join('\n')+'\n'+h.slice(end)
}
