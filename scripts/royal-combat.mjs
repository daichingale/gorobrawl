import {edicts,awaken,edictVolley,genesisWave,vows,fulfill,vowMeter} from './royal-awakening.mjs';
import {shadowStep,castArt,tickRites,skyArts,skyCommand,skyRain,signatureInput,signatureTick,catchSun,releaseSun} from './sky-arts.mjs';
// Installed after the common move, defense and link rules for all editions.
// State travels with the fighter so a spectator sees the actual equipped blade.
const blades=[
 ['聖剣','#ffdb88','王の剣'],['雷剣','#b7a0ff','倍速・双撃','雷迅閃'],['炎剣','#ff783d','強打×5','煉獄斬'],
 ['氷剣','#70dfff','氷砕回復','絶零界'],['風剣','#66ffbb','無限跳躍','嵐天翼']
];
// Shared by authoritative matches and the local simulation. Hold-to-glide
// never cancels recovery, an attack, or knockback. Solar pull respects teams.
function aureliaTick(m,p,input,a){
 if(p.stun||p.dead||p.ledge||p.heldBy!=null||p.hold||p.dodge)return;
 if(p.f.aurelia===2&&!a&&!p.ground&&!p.launch&&input.jump&&input.y<.4&&p.vy>0){
  p.vy=Math.min(p.vy,1.1);
  p.vx+=clamp(input.x*p.f.air-p.vx,-.32,.32)
 }
 if(input.special&&(a?.solar&&!a.released&&(a.held||0)<a.holdMax||
    a?.wheel&&p.f.aurelia===3&&a.choice===3&&a.focus<31)){
  for(const o of rivals(m,p)){
   if(!eligible(o)||o.hpBoss||o.guard||o.ledge||o.hold||o.heldBy!=null)continue;
   const dx=p.x-o.x,dy=p.y-o.y,dist=Math.hypot(dx,dy);
   if(dist>32&&dist<168){
    o.vx+=clamp(dx*.018,-1.85,1.85);
    if(!o.ground)o.vy+=clamp(dy*.014,-1.15,1.15)
   }
  }
 }
}
function royalMove(p,a){
 const id=p.f.regalia;
 if(!id||a.kind==='grab')return a;
 const special=a.kind==='special',heavy=a.kind==='heavy',side=special&&a.dir==='side';
 const blade=id===1?p.blade||0:0;
 a.blade=blade;
 if(special&&a.dir==='up'){
  // The first hit belongs to the takeoff, before the old frame-five whiff.
  const count=[0,5,6,4,5,3,6][id],beat=id===3||id===5?5:3;
  Object.assign(a,{start:1,active:count*beat,end:count*beat+16,r:[0,49,46,57,46,48,55][id],
   chainLink:true,repeatEvery:beat,upFinish:true,royalSeries:true,safe:5,
   dmg:[0,2.4,2.1,3.5,2.7,3.8,2.7][id],k:[0,9,8.4,10,9.2,8.8,9.1][id],growth:.108,angle:-1.42,angleHigh:-1.48,
   label:a.label.split('・').slice(0,2).join('・')+'・'+count+'段'})
 }else if(a.jab){
  const last=a.jab===a.jabCount;
  a.start=last?4:id===3||id===6?3:2;a.active=last?4:3;a.end=a.start+(last?14:7);
  a.r=Math.max(a.r,id===3||id===6?41:36);
  a.dmg=last?[0,6.2,5.7,8.1,6.5,6.7,9.2][id]:[0,2.5,2.1,3.6,2.4,2.8,4.1][id];
  if(last)Object.assign(a,{k:id===3?8.6:7.2,growth:.083,royalEnd:true})
 }else if(heavy){
  a.start=Math.max(8,a.start-(id===3?6:3));a.active+=2;a.end-=3;
  a.r+=10;a.dmg*=1.12;a.royalEnd=true;
  if(p.heavyBank&&(blade===2||id===6))a.banked=true;
  if(p.powerMeter>=100||p.royalCharge||a.banked){
   a.finisher=['','天断・日蝕剣','三獣・紅蓮裂','崩星・虚無天','天衣・千針葬','追憶・白夜翔','終天・暁光'][id];
   a.label+='・'+a.finisher;
   a.r+=id===3?19:14;a.dmg*=1.12;a.k*=1.1;a.growth*=1.12;
   if(id===3||id===6)a.radial=true;
   if(id===4)a.reachOffset=18;
   if(id===5)a.start=6
  }
 }else if(side){
  a.royalEnd=true;
  if(id===1)Object.assign(a,{start:6,active:8,end:29,dmg:14.5,k:9.2,growth:.115,r:42,reachOffset:9,dash:7});
  if(id===2)Object.assign(a,{start:4,active:12,repeatEvery:4,royalSeries:true,upFinish:true,r:44,dmg:3.7,k:8.9,growth:.104,angle:-.48,end:31});
  if(id===3)Object.assign(a,{start:9,holdMax:33,armor:true,dmg:14,k:9.6,r:51,end:37});
 }else if(a.counter){
  a.start=3;a.active=19;a.end=37;return a
 }else if(a.plume||a.needle||a.eclipseRing){
  return a
 }else if(a.ward&&id===5){
  a.active=18;a.end=36
 }else if(a.solar){
  a.royalEnd=true
 }else if(a.moonRing||a.royalFan){
  a.start-=4;a.end-=5;if(a.moonRing){a.boltRadius+=3;a.boltSpeed+=1.5}else a.boltLife+=10;a.dmg+=1.6
 }else if(a.action==='roar'){
  Object.assign(a,{start:10,end:35,r:80,dmg:15,k:10,growth:.115,royalEnd:true})
 }else if(a.mound){
  Object.assign(a,{start:10,end:44,r:37,dmg:13,k:8.6,growth:.096})
 }else if(a.kind==='attack'){
  a.r+=5;a.dmg*=1.13
 }
 if(blade===1){
  a.start=Math.max(1,a.start-2);a.end=Math.max(a.start+a.active+3,a.end-4);
  if(a.projectile)a.boltSpeed+=4;
  if(side){a.dash=14;a.safe=5}
  if(a.jab&&!a.royalEnd)a.dmg+=.65
 }
 if(a.kind==='attack'&&(blade===1||p.fury)){
  // airBeat also works on grounded attacks. Keep the original hitbox and
  // launch angle, with the knockback reserved for the last beat.
  a.swings=p.fury?3:2;a.repeatEvery=2;
  a.totalDamage=a.dmg*(p.fury?1.95:1.65);a.r+=p.fury?12:8;
  a.active=a.swings*2;a.end=Math.max(a.end,a.start+a.active+3);
  a.label+='・'+a.swings+'連';airBeat(a,0)
 }
 if(blade===2){a.dmg*=1.38;a.k*=1.12;a.burn=true}
 if(blade===3){
  if(a.moonRing||a.kind==='attack'||side)a.frost=true;
  a.dmg*=1.18
 }
 if(blade===4){
  if(a.r)a.r+=23;
  if(a.moonRing)a.boltRadius+=7;
  if(side)a.dash+=5;
  if(a.royalSeries)a.lift=(a.lift||1)*1.24
 }
 if(p.royalCharge&&(side||heavy)){
  a.decree=true;a.r+=12;a.dmg*=1.25;a.k*=1.18;a.growth*=1.15;a.label+=p.f.aurelia?'・加護':'・王命'
 }
 return a
}
function royalTick(m,p,input){
 const a=p.attack;
 if(p.f.regalia>1){
  skyCommand(m,p,input,a);signatureTick(m,p,p.attack)
 }
 if(p.f.aurelia)aureliaTick(m,p,input,a);
 if(p.royalCharge>0)p.royalCharge--;
 if(p.bladeFlash>0)p.bladeFlash--;
 if(!a||p.stun||a.wheel&&p.f.regalia!==1)return;
 if(a.decree)p.royalCharge=0;
 if(a.royalSeries&&!a.finalBeat&&chainLast(a)){
  a.finalBeat=a.royalEnd=true;
  a.dmg*=p.f.regalia===2?2.45:2.8;
  a.r+=9;
  if(a.spinDash)a.spinSpeed=2.6
 }
 if(!a.counter||p.f.regalia!==1)return;
 if(!input.special&&!a.wheel)a.tapped=true;
 if(a.tapped||a.t<15)return;
 if(input.guard||!input.special){
  if(!input.guard&&a.choice){
   p.blade=a.choice;p.bladeFlash=30;
   if(p.blade===2&&!p.fireLock&&!p.heavyBank){p.heavyBank=5;p.fireLock=720}
   burst(m,p.x,p.y-36,ROYAL_BLADES[p.blade][1],25);notify(m,ROYAL_BLADES[p.blade][0]+'・抜刀')
  }
  p.attack=null;return
 }
 a.wheel=true;a.active=0;a.t=15;
 const {x,y}=input;
 if(Math.max(Math.abs(x),Math.abs(y))>.48)a.choice=Math.abs(x)>Math.abs(y)?(x>0?2:4):(y>0?3:1)
}
function royalBind(m,att,def,n,color){
 if(def.hpBoss||def.dead||def.lives<=0||def.heldBy!=null)return;
 def.stun=Math.max(def.stun,n);def.sealed=n;def.sealTint=color;
 def.attack=def.launch=def.chainCarry=def.arc=null;def.buffer={};def.vx=def.vy=0;
 def.guard=false;def.ledge=null;def.guardAge=0;
 burst(m,def.x,def.y-36,color,24)
}
function royalParry(m,p,o){
 if(o.hpBoss||o.dead||o.lives<=0)return;
 royalBind(m,p,o,36,p.f.color);p.royalCharge=180;
 notify(m,p.f.aurelia?'時封・加護':'時封・王命');m.freeze=Math.max(m.freeze,7)
}
function royalImpact(m,p,o,a){
 if(a.bind)royalBind(m,p,o,a.bind,p.f.color);
 if(p.f.regalia===1&&a.blade&&a.dmg>0&&!p.drawLock&&!a.remote&&!a.projectile&&!a.moonRing&&!a.edict){
  if(!p.firstBlade){p.firstBlade=a.blade;notify(m,ROYAL_BLADES[a.blade][0]+'・一印')}
  else if(p.firstBlade!==a.blade)fulfill(m,p,1)
 }
 if(p.f.regalia===2&&a.spinDash&&a.finalBeat&&!o.secondary){
  p.thread={target:o.i,left:20}
 }
 if(p.f.regalia===4&&a.needle&&!o.secondary)p.thread={target:o.i,left:48};
 if(p.f.regalia===5&&a.plunge&&!p.attack?.bounced&&p.attack){
  p.attack.bounced=true;p.attack.active=0;p.attack.end=p.attack.t+5;
  p.ground=false;p.groundOn=null;p.vy=-12;p.vx*=.32;
  p.jumps=Math.min(p.f.airJumps,p.jumps+1);burst(m,p.x,p.y,p.f.color,20)
 }
 if(a.rite==='bite'&&p.attack&&!p.attack.fed){
  p.attack.fed=true;p.damage=Math.max(0,p.damage-18);notify(m,'喰命牙・吸収')
 }
 if(a.jab&&p.attack){p.attack.linked=true;gainPower(m,p,4)}
 if(a.needle&&!o.frostLock&&!o.hpBoss){
  royalBind(m,p,o,a.rite==='pin'?40:24,'#ff7992');o.frostLock=86
 }
 if(a.frost&&(!o.frostLock||a.edict===1)&&!o.hpBoss){
  royalBind(m,p,o,a.edict===1?55:38,ROYAL_BLADES[3][1]);o.frostLock=92
 }
 if(!a.royalEnd||a.royalSeries&&!a.finalBeat)return;
 const col=a.blade?ROYAL_BLADES[a.blade][1]:p.f.color;
 p.royalImpact={x:o.x,y:o.y-31,t:a.finisher?24:15,col,angle:Math.atan2(o.vy,o.vx),big:a.decree||a.kind==='heavy'||a.landed,finisher:a.finisher};
 if(a.finisher){m.freeze=Math.max(m.freeze,10);m.shake=Math.max(m.shake,11)}
 burst(m,o.x,o.y-30,col,22);m.freeze=Math.max(m.freeze,a.decree?10:a.jab?4:6)
}

export function installRoyalCombat(hook){
 const core='const vows='+JSON.stringify(vows)+';\nconst EDICTS='+JSON.stringify(edicts)+';\n'+awaken.toString()+'\nconst SKY_ARTS='+JSON.stringify(skyArts)+';\n'+skyCommand.toString()+'\n'+skyRain.toString()+'\nconst ROYAL_BLADES='+JSON.stringify(blades)+';\n'+[fulfill,vowMeter,edictVolley,genesisWave,shadowStep,castArt,tickRites,signatureInput,signatureTick,catchSun,releaseSun,aureliaTick,royalMove,royalTick,royalBind,royalParry,royalImpact].join('\n')+'\n';
 hook('if(a.liftId)return liftBoxes(p,a)[0];', 'if(a.snare)return {x:a.targetX,y:a.targetY-27,r:a.r};if(a.liftId)return liftBoxes(p,a)[0];');
 hook(' tickTraps(m,hits);',' for(const p of m.players)if(p.genesis)genesisWave(m,p,hits);\n tickTraps(m,hits);');
 // Guard, parry and counter also return true from applyHit. Only reward actual damage,
 // including attacks that connect against armor. Each target and projectile resolves once.
 hook('if(applyHit(m,p,o,a,h)){if(b){',`if(applyHit(m,p,o,a,h)){
  if(a.edict&&!a.reflected&&p.stats.damage>beforeDamage){
   if(a.clawHeal)p.damage=Math.max(0,p.damage-a.clawHeal);
   if(p.f.regalia===6&&!p.dead&&p.lives>0&&(!m.rule||p.team!==o.team)){
    p.heavyBank=(p.heavyBank||0)+1;
    notify(m,'強打＋1　残り'+p.heavyBank+'回');burst(m,p.x,p.y-24,'#ffdb87',12)
   }
  }
  if(b){`);
 hook('def.attack=null;if(!def.legacyArena){def.inv=',`if(counter.restore)def.damage=Math.max(0,def.damage-counter.restore);
  def.attack=null;if(!def.legacyArena){def.inv=`);
 hook('if(att.revenge>1&&a.dmg>0){',`if(a.execute){
  const cut=def.hpBoss?1:Math.min(1,def.damage/100);
  a={...a,dmg:a.dmg+cut*19,k:a.k+cut*6}
 }
 if(a.bind&&def.hpBoss)a={...a,dmg:a.dmg+18};
 if(a.voidStrike)a=def.ground||def.hpBoss?{...a,angle:-1.43}:{...a,angle:1.54,flight:'spike'};
 if(att.revenge>1&&a.dmg>0){`);
 hook('p.dodge=17;p.justWindow=4;',`p.dodge=17;p.justWindow=4;
    if(p.f.regalia===3&&!p.drawLock&&rivals(m,p,true).some(o=>o&&!o.dead&&o.lives>0&&Math.hypot(o.x-p.x,o.y-p.y)<=240)){
     p.vowCount=(p.vowCount||0)+1;
     if(p.vowCount>=2)fulfill(m,p,3);else notify(m,'深淵歩　1 / 2')
    }`);
 hook('p.crouch=o.crouch=0;p.hold={','fulfill(m,p,2);p.crouch=o.crouch=0;p.hold={');
 hook('if(a.finish&&def.hpBoss)return applyHit(m,att,def,a.finish,point);',
  `if(def.hpBoss&&a.kind==='grab'&&att.f.regalia===2){
   const hit=applyHit(m,att,def,{kind:'throw',dir:'side',face:a.face,dmg:12,k:7,growth:.07,angle:-.6,flight:'arc',label:'獣王牙'},point);
   if(hit)fulfill(m,att,2);return hit
  }
  if(a.finish&&def.hpBoss)return applyHit(m,att,def,a.finish,point);`);
 hook('if(!eligible(def)){if(def.justWindow)', 'if(!eligible(def)){if(att.hpBoss&&def.justWindow)justDodge(m,att,def,a);if(def.justWindow)');
 hook("notify(m,'ジャスト回避！')","notify(m,'ジャスト回避！');fulfill(m,o,3)");
 hook('def.stats.blocks++;',`if(def.f.regalia===4&&!def.drawLock){
   def.vowCount=(def.vowCount||0)+1;if(def.vowCount>=2)fulfill(m,def,4)
  }
  def.stats.blocks++;`);
 hook('function arenaStart(m,p,a){',`function arenaStart(m,p,a){
 if(a.action==='royalDive'&&!a.tapped){a.pendingDive=true;a.hip=a.dropSlam=false}`);
 hook("else if(kind==='special'&&dir==='down'&&!p.ground&&!p.attack.action", "else if(kind==='special'&&dir==='down'&&!p.ground&&!(p.f.regalia>1)&&!p.attack.action");
 hook("let terrain=m.stage.platforms.find(pl=>!pl.disabled&&b.x", "let terrain=m.stage.platforms.find(pl=>(b.floorY==null||pl.y>=b.floorY-1)&&!pl.disabled&&b.x");
 hook('switch(a.action){',"switch(a.action){case 'edictVolley':edictVolley(m,p,a);break;case 'royalMend':p.damage=Math.max(0,p.damage-25);p.burn=0;burst(m,p.x,p.y-35,'#73ffb0',22);break;case 'sunrise':releaseSun(m,p,a);break;case 'skyRain':skyRain(m,p,a);break;");
 hook('function respawn(m,p){','function respawn(m,p){p.genesis=0;p.skyUsed=false;p.thread=p.gate=p.shift=p.artLocks=null;p.vowCount=p.firstBlade=p.fury=p.soar=p.heavyBank=p.orbit=p.drawCharge=p.drawLock=p.fireLock=p.blade=0;p.suns=0;');
 hook('function arenaTick(m,p,input){',core+'function arenaTick(m,p,input){\n if(p.f.regalia)royalTick(m,p,input);');
 hook("else if(power>21)notify(m,'BREAKOUT!')","else if(a.finisher)notify(m,a.finisher);else if(power>21)notify(m,'BREAKOUT!')");
 hook("return skill.kind==='grab'?grabArt(p,skill):", "if(p.f.regalia)return royalMove(p,skill);return skill.kind==='grab'?grabArt(p,skill):");
 hook(' return a\n}\nfunction hitbox(p,a){', ' return !p.legacyArena&&p.f.regalia?royalMove(p,a):a\n}\nfunction hitbox(p,a){');
 hook('function arenaIntercept(m,b,o,h){','function arenaIntercept(m,b,o,h){if(catchSun(m,b,o,h))return true;');
 hook('function captureInput(p,input){',`function captureInput(p,input){
 if(p.f.regalia&&!p.legacyArena&&Number.isInteger(input.edict)&&input.edict>=1&&input.edict<=3&&
    p.drawCharge>0)p.buffer.edict={pick:input.edict,ttl:18};`);
 hook(' nextLight(p,input);',` if(p.buffer.edict)awaken(m,p);
 if(!p.legacyArena&&p.f.regalia>1)signatureInput(m,p,input);
 if(p.f.regalia&&p.attack?.linked&&p.attack.jab<p.attack.jabCount&&
  (p.buffer.special||p.buffer.heavy)&&!p.stun)p.attack=null;
 nextLight(p,input);`);
 hook(' if(!p.legacyArena)arenaTick(m,p,input);',` if(!p.legacyArena)arenaTick(m,p,input);
 if(p.attack?.wheel){x=y=0;if(p.ground)p.vx=0}`);
 hook(' if(p.lives<=0)return;\n if(p.awakeLock',` if(p.lives<=0)return;
 if(p.f.regalia&&!p.legacyArena)tickRites(m,p);
 if(p.royalImpact&&--p.royalImpact.t<=0)p.royalImpact=null;
 if(p.frostLock>0)p.frostLock--;
 if(p.sealed>0&&p.stun>0&&p.heldBy==null){
  p.sealed--;p.stun--;p.hitFlash=Math.max(0,p.hitFlash-1);p.buffer={};p.prev={...input};return
 }
 p.sealed=0;
 if(p.awakeLock`);
 hook('chargeHeavy(p.attack,p.powerMeter);p.powerMeter=0;',`if(p.attack.banked){
     chargeHeavy(p.attack,100);p.heavyBank--
    }else{chargeHeavy(p.attack,p.f.regalia?Math.max(p.attack.decree?90:40,p.powerMeter):p.powerMeter);p.powerMeter=0}`);
 hook("  else if(pressed('jump')&&(p.jumps>0||p.coyote>0))", "  else if(pressed('jump')&&(p.jumps>0||p.coyote>0||p.blade===4||p.soar>0))");
 hook("else if(p.jumps>0||p.coyote>0){let fromGround", "else if(p.jumps>0||p.coyote>0||p.blade===4||p.soar>0){let fromGround");
 hook("acc=(p.ground?p.f.acc:p.f.airAcc)*mul;",`acc=(p.ground?p.f.acc:p.f.airAcc)*mul;
  if(p.f.regalia&&!p.legacyArena){
   const boost=p.blade===1?2:p.fury?1.6:p.soar&&!p.ground?1.5:p.blade===4?1.25:1;
   speed*=boost;acc*=boost
  }`);
 hook('function respawn(m,p){','function respawn(m,p){p.royalImpact=null;p.royalCharge=p.sealed=p.frostLock=p.bladeFlash=0;');
 hook(' let counter=def.attack;', ` const ice=def.sealed>0&&def.sealTint===ROYAL_BLADES[3][1];
 def.sealed=0;
 let counter=def.attack;`);
 hook(" if(a.roundKick&&att.attack?.roundKick)",` if(ice&&a.blade===3&&!a.remote&&a.dmg>0){
  a={...a,dmg:a.dmg+12,k:a.k*1.22};att.damage=Math.max(0,att.damage-12);
  burst(m,def.x,def.y-30,'#70dfff',32);notify(m,'氷砕・命還')
 }
 if(a.roundKick&&att.attack?.roundKick)`);
 hook("label:'返刃反撃'},{x:att.x,y:att.y-25});return true","label:'返刃反撃'},{x:att.x,y:att.y-25});if((def.f.regalia===1||def.f.aurelia===1)&&!def.legacyArena)royalParry(m,def,att);return true");
 hook('registerParry(m,att,def);return true','registerParry(m,att,def);if(def.f.regalia&&!def.legacyArena&&!a.remote){royalParry(m,def,att);fulfill(m,def,4)}return true');
 hook('if(m.s.arena!==false)inflict(m,att,def,a);','if(m.s.arena!==false){inflict(m,att,def,a);if(att.f.regalia)royalImpact(m,att,def,a)}');
 hook("r:72,angle:-1.05,flight:'lift',dmg:12,k:9,hit:new Set()", "r:72,angle:-1.05,flight:'lift',dmg:12,k:9,...(p.f.regalia===3?{r:98,dmg:16,k:10.5,growth:.112,royalEnd:true}:{}),hit:new Set()");
}
