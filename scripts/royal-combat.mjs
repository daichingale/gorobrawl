// Installed after the common move, defense and link rules for all editions.
// State travels with the fighter so a spectator sees the actual equipped blade.
const blades=[
 ['聖剣','#ffdb88','王の剣'],['雷剣','#b7a0ff','速攻'],['炎剣','#ff783d','威力'],['氷剣','#70dfff','凍結'],['風剣','#66ffbb','間合い']
];
function royalMove(p,a){
 const id=p.f.regalia;
 if(!id||a.kind==='grab')return a;
 const special=a.kind==='special',heavy=a.kind==='heavy',side=special&&a.dir==='side';
 const blade=id===1?p.blade||0:0;
 a.blade=blade;
 if(special&&a.dir==='up'){
  // The first hit belongs to the takeoff, before the old frame-five whiff.
  const count=[0,5,6,4][id],beat=id===3?5:3;
  Object.assign(a,{start:1,active:count*beat,end:count*beat+16,r:[0,49,46,57][id],
   chainLink:true,repeatEvery:beat,upFinish:true,royalSeries:true,safe:5,
   dmg:[0,2.4,2.1,3.5][id],k:[0,9,8.4,10][id],growth:.108,angle:-1.42,angleHigh:-1.48,
   label:a.label.split('・').slice(0,2).join('・')+'・'+count+'段'})
 }else if(a.jab){
  const last=a.jab===a.jabCount;
  a.start=last?4:id===3?3:2;a.active=last?4:3;a.end=a.start+(last?14:7);
  a.r=Math.max(a.r,id===3?41:36);
  a.dmg=last?[0,6.2,5.7,8.1][id]:[0,2.5,2.1,3.6][id];
  if(last)Object.assign(a,{k:id===3?8.6:7.2,growth:.083,royalEnd:true})
 }else if(heavy){
  a.start=Math.max(8,a.start-(id===3?6:3));a.active+=2;a.end-=3;
  a.r+=10;a.dmg*=1.12;a.royalEnd=true;
  if(p.powerMeter>=100||p.royalCharge){
   a.finisher=['','天断・日蝕剣','三獣・紅蓮裂','崩星・虚無天'][id];
   a.label+='・'+a.finisher;
   a.r+=id===3?19:14;a.dmg*=1.12;a.k*=1.1;a.growth*=1.12;
   if(id===3)a.radial=true
  }
 }else if(side){
  a.royalEnd=true;
  if(id===1)Object.assign(a,{start:6,active:8,end:29,dmg:14.5,k:9.2,growth:.115,r:42,reachOffset:9,dash:7});
  if(id===2)Object.assign(a,{start:4,active:12,repeatEvery:4,royalSeries:true,upFinish:true,r:44,dmg:3.7,k:8.9,growth:.104,angle:-.48,end:31});
  if(id===3)Object.assign(a,{start:9,holdMax:33,armor:true,dmg:14,k:9.6,r:51,end:37});
 }else if(a.counter){
  a.start=3;a.active=19;a.end=37;return a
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
  if(a.jab&&!a.royalEnd)a.dmg+=.65
 }
 if(blade===2){a.dmg*=1.22;a.k*=1.08;if(side||heavy||a.moonRing)a.burn=true}
 if(blade===3&&(a.moonRing||a.kind==='attack'&&!a.air&&a.dir==='side'))a.frost=true;
 if(blade===4){
  if(a.r)a.r+=14;
  if(a.moonRing)a.boltRadius+=7;
  if(side)a.dash+=5;
  if(a.royalSeries)a.lift*=1.15
 }
 if(p.royalCharge&&(side||heavy)){
  a.decree=true;a.r+=12;a.dmg*=1.25;a.k*=1.18;a.growth*=1.15;a.label+='・王命'
 }
 return a
}
function royalTick(m,p,input){
 const a=p.attack;
 if(p.royalCharge>0)p.royalCharge--;
 if(p.bladeFlash>0)p.bladeFlash--;
 if(!a||p.stun)return;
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
 notify(m,'時封・王命');m.freeze=Math.max(m.freeze,7)
}
function royalImpact(m,p,o,a){
 if(a.jab&&p.attack){p.attack.linked=true;gainPower(m,p,4)}
 if(a.frost&&!o.frostLock&&!o.hpBoss){
  royalBind(m,p,o,23,ROYAL_BLADES[3][1]);o.frostLock=95
 }
 if(!a.royalEnd||a.royalSeries&&!a.finalBeat)return;
 const col=a.blade?ROYAL_BLADES[a.blade][1]:p.f.color;
 p.royalImpact={x:o.x,y:o.y-31,t:a.finisher?24:15,col,angle:Math.atan2(o.vy,o.vx),big:a.decree||a.kind==='heavy'||a.landed,finisher:a.finisher};
 if(a.finisher){m.freeze=Math.max(m.freeze,10);m.shake=Math.max(m.shake,11)}
 burst(m,o.x,o.y-30,col,22);m.freeze=Math.max(m.freeze,a.decree?10:a.jab?4:6)
}

export function installRoyalCombat(hook){
 const core='const ROYAL_BLADES='+JSON.stringify(blades)+';\n'+[royalMove,royalTick,royalBind,royalParry,royalImpact].join('\n')+'\n';
 hook('function arenaTick(m,p,input){',core+'function arenaTick(m,p,input){\n if(p.f.regalia)royalTick(m,p,input);');
 hook("else if(power>21)notify(m,'BREAKOUT!')","else if(a.finisher)notify(m,a.finisher);else if(power>21)notify(m,'BREAKOUT!')");
 hook("return skill.kind==='grab'?grabArt(p,skill):", "if(p.f.regalia)return royalMove(p,skill);return skill.kind==='grab'?grabArt(p,skill):");
 hook(' return a\n}\nfunction hitbox(p,a){', ' return !p.legacyArena&&p.f.regalia?royalMove(p,a):a\n}\nfunction hitbox(p,a){');
 hook(' nextLight(p,input);',` if(p.f.regalia&&p.attack?.linked&&p.attack.jab<p.attack.jabCount&&
  (p.buffer.special||p.buffer.heavy)&&!p.stun)p.attack=null;
 nextLight(p,input);`);
 hook(' if(!p.legacyArena)arenaTick(m,p,input);',` if(!p.legacyArena)arenaTick(m,p,input);
 if(p.attack?.wheel){x=y=0;if(p.ground)p.vx=0}`);
 hook(' if(p.lives<=0)return;\n if(p.awakeLock',` if(p.lives<=0)return;
 if(p.royalImpact&&--p.royalImpact.t<=0)p.royalImpact=null;
 if(p.frostLock>0)p.frostLock--;
 if(p.sealed>0&&p.stun>0&&p.heldBy==null){
  p.sealed--;p.stun--;p.hitFlash=Math.max(0,p.hitFlash-1);p.buffer={};p.prev={...input};return
 }
 p.sealed=0;
 if(p.awakeLock`);
 hook('chargeHeavy(p.attack,p.powerMeter);','chargeHeavy(p.attack,p.f.regalia?Math.max(p.attack.decree?90:40,p.powerMeter):p.powerMeter);');
 hook('function respawn(m,p){','function respawn(m,p){p.royalImpact=null;p.royalCharge=p.sealed=p.frostLock=p.bladeFlash=0;');
 hook(' let counter=def.attack;', ' def.sealed=0;\n let counter=def.attack;');
 hook("label:'返刃反撃'},{x:att.x,y:att.y-25});return true","label:'返刃反撃'},{x:att.x,y:att.y-25});if(def.f.regalia===1&&!def.legacyArena)royalParry(m,def,att);return true");
 hook('registerParry(m,att,def);return true','registerParry(m,att,def);if(def.f.regalia&&!def.legacyArena&&!a.remote)royalParry(m,def,att);return true');
 hook('if(m.s.arena!==false)inflict(m,att,def,a);','if(m.s.arena!==false){inflict(m,att,def,a);if(att.f.regalia)royalImpact(m,att,def,a)}');
 hook("r:72,angle:-1.05,flight:'lift',dmg:12,k:9,hit:new Set()", "r:72,angle:-1.05,flight:'lift',dmg:12,k:9,...(p.f.regalia===3?{r:98,dmg:16,k:10.5,growth:.112,royalEnd:true}:{}),hit:new Set()");
}
