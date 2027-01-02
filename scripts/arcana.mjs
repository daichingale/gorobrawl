// Client-only. The same 128px cells are used in duels, expedition and replays.
// Rows 0–3 projectiles, 4–7 melee, 8–11 weapons and casting ornaments.
export function createArcana(){
 const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const sparks=()=>!quiet?.matches&&(typeof gameUI==='undefined'||gameUI.prefs.Particles!==false);
 let sheet,retryAt=0;
 function warm(){
  if(sheet||typeof Image==='undefined'||Date.now()<retryAt)return;
  sheet=new Image();sheet.crossOrigin='anonymous';sheet.decoding='async';
  sheet.onerror=()=>{sheet=null;retryAt=Date.now()+30000};
  sheet.src='/eldias/arcana.webp'
 }
 function stamp(c,id,x,y,w,h,angle=0,alpha=1,face=1){
  if(!sheet?.complete||!sheet.naturalWidth)return false;
  c.save();c.translate(x,y);c.scale(face,1);c.rotate(angle);c.globalAlpha*=alpha;
  c.drawImage(sheet,id%4*128,Math.floor(id/4)*128,128,128,-w/2,-h/2,w,h);
  c.restore();return true
 }
 // Role keys survive the different display names and roster orders.
 const flame=16,thunder=17,frost=18,voidCut=19,wind=20,tide=21,petal=22,blood=23,
  fang=24,claw=25,wing=26,moon=27,stone=28,pierce=29,burst=30,shatter=31;
 const sword=[wing,thunder,flame,frost,wind],ring=[13,1,0,2,4];
 const strokes={
  rush:wind,ranged:flame,power:stone,trap:shatter,grappler:stone,phase:voidCut,morph:frost,
  charge:wing,command:thunder,wing:tide,duet:petal,relay:moon,chain:pierce,resonance:petal,
  martial:burst,glider:wind,trickdog:voidCut,blood,dual:petal,flameform:flame,relic:moon,
  limitblade:moon,threshold:voidCut,oath:wing,harvest:stone,cat:claw,parrot:thunder,tiger:fang,
  bear:stone,anteater:pierce,sloth:wind,weasel:wind,mouse:thunder,automaton:pierce,goblin:burst,
  demon:flame,crown:wing,trilion:fang,nightfall:voidCut,weaver:petal,crane:tide,seraph:wing,
  azure:pierce,cinder:flame,veilblade:moon,corvid:blood,pennant:pierce,bulwark:stone,yew:wind,orbis:thunder,neonstrike:petal,baywarden:tide
 };
 const ornaments={power:7,trap:2,grappler:43,phase:3,charge:12,blood:15,dual:15,
  resonance:41,harvest:7,automaton:11,cat:41,bulwark:47,orbis:46,nightfall:3,seraph:12};
 function cues(c,p){
  warm();
  if(!sheet?.naturalWidth||!sparks())return;
  if(p.hitFlash>0&&p.hitFlash<=9){
   const u=1-p.hitFlash/9,d=44+u*36;
   stamp(c,Math.abs(p.vx)+Math.abs(p.vy)>12?30:29,p.x,p.y-28,d,d,Math.atan2(p.vy,p.vx),.93*(1-u))
  }
  const a=p.attack,q=p.anchorClock;
  if(q)stamp(c,44,q.x,q.y-26,24,27,0,.93);
  if(p.blastFX){
   const size=48+(14-p.blastFX)*6;
   stamp(c,30,p.x,p.y-27,size,size,0,p.blastFX/16)
  }
  if(!a||a.kind!=='heavy'&&a.kind!=='special'||a.projectile||a.grapple)return;
  const id=ornaments[p.f.role],left=a.start-a.t;
  if(id==null||left<=0||left>10)return;
  const u=1-left/11,d=14+19*u;
  stamp(c,id,p.x+a.face*(17+10*u),p.y-(a.dir==='up'?50:28),d,d,0,.25+u*.68,a.face)
 }
 function stroke(c,p,a,h){
  if(!sheet?.naturalWidth||!sparks()||!h?.r||!a.dmg||a.projectile||a.action||a.counter||a.grapple||a.kind==='grab')return false;
  const t=a.t-a.start;
  if(t<0||t>=a.active+3)return false;
  const role=p.f.role;
  let k=strokes[role];
  if(role==='crown')k=sword[a.blade??p.blade??0];
  if(role==='morph'&&p.form==='beast')k=fang;
  if(k==null)return false;
  const heavy=a.kind==='heavy',small=a.jab||a.kind==='attack'&&!a.airMove&&a.dir==='neutral';
  const face=a.face||p.face,radial=a.radial||a.airMove==='neutral'||a.spinDash;
  // Attack age, not wall time, keeps hit-stop and the last faint frames in sync.
  const span=a.repeatEvery||a.active;
  const u=Math.min(1,((Math.min(t,a.active-1)%span)+.5)/span);
  const fade=t<a.active?1:(a.active+3-t)/4;
  const alpha=(small ? .63 : heavy ? .96 : .85)*fade;
  const r=Math.min(heavy?69:64,h.r)*(small ? .76 : 1);
  const theta=radial?t*.48:a.dir==='up'?-Math.PI/2:a.dir==='down'?(a.air?Math.PI/2:.44):0;
  const size=r*(1.5+.42*Math.sin(Math.PI*u));
  if(k>=stone||k===fang||k===claw){
   const w=k===pierce?r*2.35:size;
   stamp(c,k,h.x,h.y,w,k===pierce?size*.68:size,theta,alpha,face)
  }else{
   const at=theta+(u-.5)*(heavy?1.24:.87);
   const d=radial?0:r*.06;
   const x=h.x-face*Math.cos(theta)*d,y=h.y-Math.sin(theta)*d;
   stamp(c,k,x,y,size,size,at,alpha,face);
   if(radial)stamp(c,k,x,y,size,size,at+Math.PI,alpha*.8,face)
  }
  if(heavy&&t<3)stamp(c,k===frost?shatter:pierce,h.x,h.y,r*1.14,r*.8,theta,.78-t*.22,face);
  return true
 }
 const missiles={phase:3,morph:45,charge:12,wing:9,duet:6,relay:13,chain:37,resonance:41,
  trickdog:8,dual:15,flameform:0,limitblade:13,oath:12,parrot:1,anteater:7,weasel:38,
  mouse:40,automaton:11,goblin:42,demon:0,trilion:0,crane:36,cinder:0,corvid:14};
 function projectile(b,role){
  const a=b.a,s=b.style;
  if(s==='echoStar'||s==='cart'||s==='field'||a?.sky)return;
  if(a?.moonRing)return role==='orbis'?46:ring[a.blade||0];
  if(a?.eclipseRing)return 3;
  if(a?.needle)return 35;
  if(a?.plume)return role==='corvid'?14:36;
  if(s==='fire')return 0;
  if(s==='arrow')return 32;
  if(s==='spark')return 1;
  if(s==='sticky')return 42;
  if(s==='nut'||role==='mouse'&&s==='bomb')return 40;
  if(s==='bomb')return 10;
  if(role==='ranged')return s==='ray'?33:0;
  if(role==='command')return s==='fieldSeed'?46:b.r===14?34:b.r===21?0:1;
  if(role==='relic')return s==='ray'?34:13;
  if(role==='yew')return s==='ray'?32:33;
  if(role==='orbis')return 1;
  if(role==='baywarden')return 13;
  if(role==='parrot'&&s==='ray')return 5;
  return missiles[role]
 }
 function bolt(c,b,f,frame){
  if(!sheet?.naturalWidth)return false;
  if(b.style==='field'){
   const id=f?.role==='demon'?0:f?.role==='phase'?3:f?.role==='anteater'?7:46;
   const spin=sparks()?frame*.065:0;
   // The active area is centred 22px above the seed's ground position.
   return stamp(c,id,b.x,b.y-22,62,62,spin,.76)
  }
  if(f?.role==='bulwark'&&b.style==='ray'){
   const size=3.5*b.r;
   return stamp(c,26,b.x,b.y,size,size,0,.97,b.vx<0||Math.abs(b.heading)>64?-1:1)
  }
  const id=projectile(b,f?.role);
  if(id==null)return false;
  const r=b.r||9,ornate=sparks(),t=ornate?frame:0;
  const angle=b.heading!=null?b.heading*Math.PI/128:Math.atan2(b.vy||0,b.vx||0);
  const long=id===14||id>=32&&id<=37;
  const turn=id===8||id===9||id===11||id===13||id===38||id===46;
  const d=long?Math.min(68,34+2.2*r):Math.max(26,2.65*r);
  // Keep the point just ahead of the contact centre. Returning blades rotate
  // around the collision circle, irrespective of their direction of travel.
  c.save();c.translate(b.x,b.y);c.rotate(angle);
  if(ornate&&(b.vx||b.vy||b.heading!=null)){
   const off=long?-d*.31:0;
   if(!turn){
    c.strokeStyle=f?.color||'#ffdda1';c.lineWidth=1.25;
    for(const side of [-1,1]){
     const y=side*(r*.56+Math.sin(t*.41+side));
     c.beginPath();c.moveTo(off-d*.24,y);c.lineTo(off-d*(.81+side*.12),y*.55);c.stroke()
    }
   }
   stamp(c,id,off-d*.43,0,d*.8,d*.54,turn?t*.25-angle:0,.18);
   if(id===35){
    c.beginPath();c.moveTo(-d*.55,0);c.bezierCurveTo(-d,15,-d,-16,-d*1.6,7*Math.sin(t*.4));
    c.lineWidth=1.7;c.strokeStyle='#ff496d';c.stroke()
   }
  }
  const fixed=id===10||id===40||id===41||id===42;
  stamp(c,id,long?-d*.31:0,0,d,long?d*1.18:d,turn?t*.25-angle:fixed?-angle:0);
  c.restore();return true
 }
 return {cues,stroke,bolt,stamp,warm}
}

// Install after all move and roster transforms, outside the shared engine.
export function installArcana(patch){
 const fx='function arenaFX(c,p,m){';
 patch(fx,'const arcana=('+createArcana.toString()+')();\n'+fx+'if(p.dragonTime)homura.aura(c,p,m.frame);if(p.flameHit)homura.impact(c,p.flameHit);if(p.attack?.homura)homura.cast(c,p);else{arcana.cues(c,p);livingWorld.accent(c,p,m.frame)}');
 patch('function endToMenu(){','function endToMenu(){livingWorld.release();invalidateBattle();releaseRealm();');
 const active="if(active&&!a.liftId&&!a.projectile&&!a.action&&a.kind!=='grab'){c.save();";
 patch(active,'const painted=arcana.stroke(c,p,a,h);'+active+'if(!painted){');
 patch('c.globalAlpha=.9;let sweet=meteorBox(p,a);','}c.globalAlpha=.9;let sweet=meteorBox(p,a);');
 patch("circle(c,d,0,8,'#142236',color,2);","if((p.f.role==='harvest'||p.f.role==='automaton'||p.f.role==='trap'||p.f.role==='relic')&&arcana.stamp(c,39,d-10,0,44,44)){c.restore();return}circle(c,d,0,8,'#142236',color,2);");
 const bolts='for(let b of m.bolts){let r=b.r||9,col=m.players[b.p].f.color;';
 patch(bolts,bolts+'if(homura.bolt(c,b,m.frame)||arcana.bolt(c,b,m.players[b.p].f,m.frame))continue;');
}
