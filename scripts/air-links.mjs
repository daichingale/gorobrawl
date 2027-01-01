// Recovery-sensitive hitstun, with distinct routes for floaty and fast fighters.
// Use the roster slot so changing forms cannot change a fighter's mobility rules.
function keepAirJumps(p){
 return ['rush','phase','wing','duet','chain','glider','trickdog','dual','relic','cat','parrot','sloth','weasel','mouse','demon'].includes(FIGHTERS[p.type].role)
}
function tuneUpAir(p,a){
 const carry=['rush','ranged','trap','phase','morph','wing','duet','relay','chain','resonance','glider','dual','cat','parrot','anteater','weasel','mouse','goblin'].includes(FIGHTERS[p.type].role);
 if(carry){
  if(FIGHTERS[p.type].role==='relay'&&!p.relay)a.hoverLink=true;
  if(FIGHTERS[p.type].role==='goblin')a.end=Math.max(a.start+a.active+3,a.end-5);
  a.comboStarter='up';a.flight='scoop';a.label='空中上・運び';
  a.linkAngle=86;a.linkFrames=clamp(a.end-a.start+11,24,31);
  a.angle=a.angleHigh=-86*Math.PI/180;
  a.k=clamp(a.k,4.6,5.5);a.growth=.064
 }else{
  a.comboStarter=null;a.flight='lift';a.label='空中上・撃墜';
  a.angle=-79*Math.PI/180;a.angleHigh=-87*Math.PI/180;
  a.k=clamp(a.k*1.12,5.4,7.75);a.growth=.126;
  a.end+=3
 }
}
function tuneAir(p,a){
 if(a.airMove==='up')tuneUpAir(p,a);
 const role=p.f.role,n=a.airMove==='neutral',front=a.airMove==='front';
 const swift=['rush','cat','weasel','chain','trickdog','mouse'].includes(role);
 const float=['wing','phase','glider','parrot','duet'].includes(role);
 if(n||front){
  a.linkFrames=clamp(a.end-a.start+(n?11:10)+(swift?3:float?2:0),n?24:22,n?31:29);
  a.linkAngle=n?(float?82:swift?72:77):(swift?61:float?71:65);
 }
 if(['rush','azure'].includes(role)&&['front','back','up','neutral'].includes(a.airMove))a.edge='tip';
 if(['power','grappler','bear','tiger','automaton','cinder','bulwark'].includes(role)&&(front||n||a.airMove==='back'))a.edge='base';
 if(n&&['phase','glider','threshold','command','resonance','relic'].includes(role)){
  a.area=true;a.r*=1.28
 }
 const count=n&&['wing','parrot','chain','mouse'].includes(role)?3:
  n&&['dual','duet','relay','automaton'].includes(role)||front&&['cat','weasel','martial','trickdog','chain'].includes(role)?2:1;
 if(count>1){
  a.swings=count;a.repeatEvery=4;a.active=count*4;
  a.end=Math.max(a.end,a.start+a.active+3);a.totalDamage=a.dmg*1.1;
  airBeat(a,0)
 }
}
function airBeat(a,t){
 const i=Math.floor(t/a.repeatEvery);
 a.chainLink=i<a.swings-1;
 a.dmg=a.totalDamage*(a.chainLink?.45/(a.swings-1):.55);
 a.beatNumber=i+1
}
function edgeContact(p,a,o){
 const distance=a.airMove==='up'?p.y-o.y:a.airMove==='neutral'?Math.hypot(o.x-p.x,o.y-p.y):(o.x-p.x)*a.face;
 const tip=a.edge==='tip';
 const sweet=tip?distance>=(a.airMove==='up'?56:a.airMove==='neutral'?34:58):Math.abs(distance)<=36;
 const scale=sweet?(tip?1.32:1.25):tip&&distance<31?.87:1;
 return {...a,dmg:a.dmg*scale,k:a.k*(sweet?1.16:scale<1?.9:1),growth:a.growth*(sweet?1.12:1),sweet,
  label:a.label+(sweet?tip?'・先端':'・根元':'')}
}
function comboRoute(m,att,def,a){
 if(a.chainLink||a.meteorHit)return a;
 const prior=def.juggle;
 const up=a.kind==='attack'&&!a.air&&a.dir==='up';
 const starter=a.linkFrames>0;
 const repeat=prior?.owner===att.i&&m.frame-prior.frame<55;
 const chase=repeat&&prior.air&&def.stun>0&&a.bairClean&&a.t<a.start+a.bairClean;
 def.juggle={owner:att.i,frame:m.frame,air:starter,up:up?(repeat?prior.up:0)+1:0};
 if(chase){
  notify(m,'空後追撃！');
  return {...a,k:a.k*1.13,growth:a.growth*1.17}
 }
 if(up){
  const count=def.juggle.up;
  const window=def.damage>=10&&def.damage<55;
  if(count>(window?2:1)){
   return {...a,escape:true,face:sign(def.x-att.x)||a.face,angle:-.69,angleHigh:-.69,k:Math.max(8,a.k),flight:'arc'}
  }
  if(window)return {...a,juggleWindow:true}
 }
 return a
}
function airCue(c,p){
 const a=p.attack;if(!a||a.t<a.start||a.t>=a.start+a.active)return;
 if(!a.area&&!a.edge&&!a.swings)return;
 const h=hitbox(p,a);
 c.save();c.lineWidth=2;c.strokeStyle=a.edge?'#ffe09b':'#9cf7ff';c.globalAlpha=.78;
 c.beginPath();
 if(a.area)c.arc(h.x,h.y,h.r,0,Math.PI*2);
 else{
  const dir=Math.atan2(h.y-p.y+28,h.x-p.x);
  const radius=a.edge==='base'?36:a.edge?(a.airMove==='neutral'?35:59):h.r;
  const phase=a.swings?(a.t-a.start)%4*.5:0;
  c.arc(p.x,p.y-28,radius,dir-1.1+phase,dir+.7+phase)
 }
 c.stroke();c.restore()
}
export function installLinks(hook,client){
 const before=(s,v)=>hook(s,v+s);
 before('function move(p,kind,dir,face,command,jabIndex=0){',[keepAirJumps,tuneUpAir,tuneAir,airBeat,edgeContact,comboRoute].join('\n')+'\n');
 hook('p.jumps=0;p.vx=x*(p.attack.drift', 'p.coyote=0;p.jumps=!p.legacyArena&&keepAirJumps(p)?Math.min(p.jumps,p.f.airJumps):0;p.vx=x*(p.attack.drift');
 hook('if(a.airMove&&!p.legacyArena)aerialPower(p,a);','if(a.airMove&&!p.legacyArena){aerialPower(p,a);tuneAir(p,a)}');
 before('if(a.liftId)liftBeat(a,a.t-a.start);','if(a.swings)airBeat(a,a.t-a.start);');
 hook('if(a.chainLink)return {x:p.x+a.face*','if(a.chainLink&&!a.swings)return {x:p.x+a.face*');
 before('if(a.bairClean&&a.t>=a.start+a.bairClean)','if(a.edge)a=edgeContact(p,a,o);');
 before('if(a.liftId){\n  const t=a.t-a.start,next=',`if(a.swings)return {vx:att.vx+(att.x+(a.airMove==='front'?a.face*33:0)-def.x)*.16,vy:att.vy+(att.y-def.y)*.14-.65};
 `);
 before('const boost=att.evadeBoost',`a=comboRoute(m,att,def,a);
 if(a.sweet)burst(m,point.x,point.y,'#ffe398',15);
 `);
 hook('const lift=a.comboStarter&&!a.meteorHit?', 'const lift=a.linkFrames&&!a.meteorHit?clamp(((a.sweet?68:88)-percent)/26,0,1):a.comboStarter&&!a.meteorHit?');
 hook('power=lerp(power,soft,lift);','power=lerp(power,a.linkFrames?clamp(soft,5.2,neutral?7.4:7.85)*(a.sweet?1.12:1):soft,lift);');
 hook('(up?-86:neutral?-76:-59)','(a.linkAngle?-a.linkAngle:up?-86:neutral?-76:-59)');
 hook('const floatStun=lift>0?', 'const floatStun=a.linkFrames?a.linkFrames:lift>0?');
 before('if(boost){L.vx',`if(a.linkFrames&&L.comboLift>0){L.airDrag=lerp(L.airDrag,.98,L.comboLift);L.gravity=lerp(L.gravity,a.hoverLink?1.1:.64,L.comboLift)}
 if(a.escape)L.stun=Math.min(10,L.stun);
 if(a.juggleWindow)L.stun=clamp(a.end-a.start+5,18,25);
 `);
 if(client)hook('function arenaFX(c,p,m){',airCue+'\nfunction arenaFX(c,p,m){airCue(c,p);')
}
