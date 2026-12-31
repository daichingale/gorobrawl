// Shared attack clock: movement, contact tests and canvas never depend on wall time.
function attackPose(p){
 const a=p.attack;
 if(!a||p.legacyArena||p.stun||p.hpBoss)return null;
 const t=a.t-a.start,u=clamp(t/a.active,0,1);
 const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 const fade=1-smooth((t-a.active)/(a.end-a.start-a.active||1));
 if(a.spin||a.spinDash||a.cyclone||a.vortex||a.specialStyle==='spin'||a.specialStyle==='spiral'){
  const turns=Math.max(1,Math.round(a.active/9)),coil=smooth(a.t/a.start)*(1-smooth((t+2)/3));
  return {roll:Math.PI*2*turns*u-.24*coil,duck:.16*Math.sin(Math.PI*u),shift:0}
 }
 if(a.kind!=='heavy'&&!(a.kind==='attack'&&!a.air&&['down','dash','side','up'].includes(a.dir)))return null;
 const heavy=a.kind==='heavy',low=a.dir==='down',up=a.dir==='up';
 const ready=smooth(a.t/Math.max(1,a.start-3)),strike=smooth((t+3)/4);
 const draw=ready*(1-strike)*(heavy?1:.42),extend=strike*fade*(heavy||low||a.dir==='dash'?1:.6);
 const duck=a.air?0:low?.32*ready*fade:a.dir==='dash'?.22*ready*fade:up?.21*draw:.12*draw;
 return {duck,shift:(up?2:6)*extend-7*draw,draw,extend,heavy}
}
function airBrake(m,p){
 const grab=p.attack;
 if(grab?.kind==='grab'&&grab.t<grab.start+grab.active&&p.vx*grab.face>0){
  for(const o of rivals(m,p)){
   if(!o||!eligible(o)||o.grabImmune||Math.abs(p.y-o.y)>43)continue;
   const gap=(o.x-p.x)*grab.face;
   if(gap>=0&&gap<=Math.abs(p.vx))p.vx=0
  }
 }
 const a=p.attack;
 if(p.ground||p.stun||p.dodge||!a?.air||a.t>=a.start+a.active)return;
 if(a.airClamp)p.vy=Math.min(0,p.vy);
 else if(a.defensive){
  if(a.ward==='reflect')p.vy=Math.min(p.vy,a.t===0?-2.5:a.t<10?0:.43);
  else if(a.ward==='heal'){
   if(!a.t&&!p.absorbLiftUsed){p.absorbLiftUsed=true;p.vy=Math.min(p.vy,-5)}
   else p.vy=Math.min(p.vy,.85)
  }else p.vy=Math.min(p.vy,a.t<8?0:1.25)
 }
}
export function motion(hook,client){
 hook('function hurtbox(p){',attackPose+'\n'+airBrake+'\nfunction hurtbox(p){');
 hook('return {x:p.x,top:p.y-h+r,bottom:p.y-r,r}',`const pose=attackPose(p);
 if(pose)h=Math.max(2*r,h*(1-pose.duck));
 return {x:p.x+(pose?pose.shift*p.attack.face*(p.f.size||1):0),top:p.y-h+r,bottom:p.y-r,r}`);
 hook('let h=hitbox(p,a),sweet=meteorBox(p,a);',`let h=hitbox(p,a),sweet=meteorBox(p,a);
 if(a.kind==='grab'&&!p.legacyArena){
  if((o.x-p.x)*a.face<0)return null;
  // Sweep the hand from the chest to its old tip, retaining the outer reach.
  h.x=clamp(o.x,Math.min(p.x,h.x),Math.max(p.x,h.x))
 }`);
 hook('p.dead||!p.ground||Math.abs(p.y-o.y)>43','p.dead||(!p.ground&&!a.airClamp)||Math.abs(p.y-o.y)>43');
 hook('v.heldBy!==p.i||!p.ground','v.heldBy!==p.i||(!p.ground&&!h.airClamp)');
 hook("else if(p.attack?.kind==='special'){if(x)", "else if(p.attack?.airClamp){p.vx*=.985}else if(p.attack?.kind==='special'){if(x)");
 hook('p.ground=true;p.groundOn=pl;', 'p.ground=true;p.groundOn=pl;p.absorbLiftUsed=false;');
 hook('function respawn(m,p){','function respawn(m,p){p.absorbLiftUsed=false;');
 hook(' if(!p.stun&&!p.attack&&!p.dodge&&!p.landing){',` // Only a fresh neutral reflector can interrupt its own aerial recovery.
 if(!p.ground&&!p.stun&&!p.dodge&&p.attack?.air&&p.attack.ward==='reflect'&&p.attack.t>=p.attack.start+p.attack.active&&pressed('special')){
  const q=p.buffer.special;
  if(!q.command&&direction(q.x,q.y)==='neutral'){
   consume('special');p.attack=move(p,'special','neutral',p.face);arenaStart(m,p,p.attack)
  }
 }
 if(!p.stun&&!p.attack&&!p.dodge&&!p.landing){`);
 hook('  const q=p.buffer[k]={',`  // Score the first fresh press, never a buffered or held input.
  if(!p.legacyArena&&k==='heavy'&&p.attack?.kind==='heavy'&&p.attack.t<p.attack.start){
   const a=p.attack;
   if(!a.triedTiming&&a.start-a.t<=6){
    a.just=true;a.dmg*=1.2;a.k*=1.12;a.growth*=1.12;a.label+='・一閃'
   }
   a.triedTiming=true;continue
  }
  const q=p.buffer[k]={`);
 if(!client)return;
 hook('強攻撃はいつでも使用可能。','強攻撃は振りかぶりの金環に合わせてもう一度「強」で一閃（威力＋20％・吹っ飛ばし強化）。');
 hook('if(h.r)circle(c,h.x,h.y,h.r,active?',`if(p.attack.kind==='grab'&&!p.legacyArena){
  round(c,Math.min(p.x,h.x)-h.r,h.y-h.r,Math.abs(p.x-h.x)+2*h.r,2*h.r,h.r,active?'#ff446540':'#ffe19915',active?'#ff5577':'#ffe199')
 }else if(h.r)circle(c,h.x,h.y,h.r,active?`);
 hook(' const active=!!a||!!p.hold||!!p.throwAnim',` const motionPose=pose?attackPose(p):null;
 let swing=0;
 if(motionPose?.heavy){
  const {draw,extend}=motionPose,up=a.dir==='up',low=a.dir==='down';
  ax=22-39*draw+(up?-14:low?12:25)*extend;
  ay=-31+(up?18:-32)*draw+(up?-41:low?27:-5)*extend;
  swing=(up?2.5:low?-3.6:-2.35)*draw;
  if(low&&!a.air)swing-=1.31*extend;
  walk-=5*(draw+extend)
 }else if(motionPose&&a.dir==='down'){
  ax=20+22*motionPose.extend;ay=-31+19*motionPose.extend;swing=-1.38*motionPose.extend
 }else if(motionPose?.roll!=null){
  spread=true;ax=38;ay=-36
 }else if(p.hold?.finish?.style==='wheel'){
  const angle=Math.PI*p.hold.age/p.hold.finish.frames;
  ax=39*Math.cos(angle);ay=-34-44*Math.sin(angle)
 }
 const active=!!a||!!p.hold||!!p.throwAnim`);
 hook('c.rotate(lean);if(spread)',`if(motionPose){
  const {shift,duck,roll}=motionPose;
  // Shear around planted feet. Rolls pivot through the torso.
  c.transform(1,0,-shift/40,1-duck,0,0);
  if(roll!=null){c.translate(0,-38);c.rotate(roll);c.translate(0,38)}
 }else c.rotate(lean);if(spread&&!motionPose)`);
 hook('const aim=back?Math.PI:', 'const aim=swing+(back?Math.PI:');
 hook("a?.dir==='down'?Math.PI/2:.03;", "a?.dir==='down'?Math.PI/2:.03);");
}
