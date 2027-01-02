// Drop acceleration and terminal velocity are independent of knockback gravity.
// Arc offsets are differences of a smooth curve, not persistent velocity boosts.
function airProfile(p){
 if(p.phase==='anchor'||p.form==='beast')return [1,1,0];
 switch(p.f.role){
  case 'neonstrike':return [.74,.81,20];
  case 'baywarden':return [.98,1,5];
  case 'azure':return [.82,.92,16];
  case 'cinder':return [1,1,0];
  case 'veilblade':return [.69,.74,26];
  case 'corvid':return [.54,.60,27];
  case 'pennant':return [.8,.83,36];
  case 'bulwark':return [.95,1,0];
  case 'yew':return [.76,.78,11];
  case 'orbis':return [.61,.67,13];
  case 'power':case 'grappler':case 'bear':return [1,1,0];
  case 'tiger':case 'flameform':case 'martial':return [.93,.94,0];
  case 'phase':return [.54,.59,43];
  case 'sloth':return [.56,.6,14];
  case 'crane':return [.65,.69,31];
  case 'seraph':return [.77,.77,15];
  case 'wing':return [.61,.66,34];
  case 'parrot':return [.6,.64,32];
  case 'demon':return [.66,.69,25];
  case 'chain':case 'weasel':return [.78,.79,36];
  case 'cat':case 'mouse':case 'trickdog':return [.74,.78,24];
  case 'command':case 'duet':case 'resonance':return [.66,.69,19];
  default:return [.75,.78,0]
 }
}
function startArc(p,fromGround,axis){
 const bend=airProfile(p)[2];
 if(!bend||p.f.banner&&Math.abs(axis)<=.21){p.arc=null;return}
 const side=Math.abs(axis)>.21?sign(axis):p.face;
 const weave=['wing','parrot','phase','demon'].includes(p.f.role);
 const dir=weave&&!fromGround&&Math.abs(axis)<=.21?-side:side;
 p.arc={t:0,dir,reach:bend*(fromGround?.78:1),span:fromGround?27:21,weave}
}
function arcStep(p,axis){
 const a=p.arc;if(!a)return;
 if(p.ground||p.ledge||p.stun||p.attack?.kind==='special'||p.dodge||p.launch||p.hover||p.hold||p.heldBy!==null||p.wallKickLock||axis*a.dir<-.21){
  p.arc=null;return
 }
 const curve=t=>a.weave?Math.sin(Math.PI*t)**2:(1-Math.cos(Math.PI*t))*.5;
 const delta=curve((a.t+1)/a.span)-curve(a.t/a.span);
 p.x+=a.dir*a.reach*delta*(Math.abs(axis)>.21?.35:1);
 if(++a.t>=a.span)p.arc=null
}
function aerialPower(p,a){
 a.start=Math.max(2,a.start-1);
 a.active+=2;
 a.end=Math.max(a.start+a.active+3,a.end-3);
 a.r*=1.13;
 a.dmg*=a.airMove==='back'?1.12:1.16;
 if(a.bairClean){a.bairClean+=2;a.k*=1.08}
 // A falling heel, a forward hammer and a rear talon have different contact times.
 const role=p.f.role;
 if(a.airMove==='front'&&(a.meteor||['grappler','bear','tiger','harvest','limitblade','automaton','flameform'].includes(role)))
  a.meteor={x:43,y:1,r:21,front:true};
 if(a.airMove==='back'&&['wing','parrot','chain','cat','weasel','demon'].includes(role))
  a.meteor={x:44,y:-2,r:18,front:true};
 if(a.meteor){
  const heavy=['power','grappler','bear','threshold','harvest','tiger'].includes(role);
  const quick=['rush','chain','weasel','cat','mouse','martial'].includes(role);
  const frames=heavy?3:2;
  const delay=a.airMove==='back'?1:a.airMove==='front'?(heavy?4:2):quick?0:heavy?5:['phase','sloth','wing','parrot'].includes(role)?7:3;
  Object.assign(a.meteor,{frames,offset:Math.min(delay,a.active-frames),precise:true});
  a.meteor.r+=2
 }
}
function meteorActive(a){
 const t=a.t-a.start-(a.meteor.offset||0);
 return t>=0&&t<a.meteor.frames
}
function aimAir(x,y){
 if(Math.max(Math.abs(x),Math.abs(y))<.27)return 'neutral';
 if(Math.abs(y)>=Math.abs(x)*.83)return y<0?'up':'down';
 return 'side'
}
export function arenaAir(source){
 let h=source;
 function hook(x,y){if(!h.includes(x))throw Error(x);h=h.replace(x,()=>y)}
 hook('function move(p,kind,dir,face,command){',[airProfile,startArc,arcStep,aerialPower,aimAir,meteorActive].join('\n')+'\nfunction move(p,kind,dir,face,command){');
 hook("if(role==='resonance'&&a.dmg)", "if(a.airMove&&!p.legacyArena)aerialPower(p,a);if(role==='resonance'&&a.dmg)");
 // Airborne attacks must be pressed while actionable. Do not replay a held button.
 hook('const q=p.buffer[k]={ttl:BUFFER,',`if(k==='attack'&&!p.legacyArena&&!p.ground&&(p.attack||p.stun||p.dodge||p.landing||p.ledge||p.heldBy!=null||p.hold))continue;
  const q=p.buffer[k]={ttl:k==='attack'&&!p.legacyArena&&!p.ground?1:BUFFER,`);
 hook('if(p.stun>0&&p.stun<=BUFFER', 'if(p.legacyArena&&p.stun>0&&p.stun<=BUFFER');
 hook('captureInput(p,inputs[i]);','p.legacyArena=m.s.arena===false;if(p.twin)p.twin.legacyArena=p.legacyArena;captureInput(p,inputs[i]);');
 hook('if(m.freeze){m.freeze--;return}', 'if(m.freeze){if(m.s.arena!==false)for(const p of m.players){if(!p.ground)delete p.buffer.attack;if(p.twin&&!p.twin.ground)delete p.twin.buffer.attack}m.freeze--;return}');
 hook('if(!touches(h,o))return null;',`if(sweet&&a.t<a.start+(a.meteor.offset||0)&&o.y-26>=p.y+(a.meteor.front?-15:-3)&&touches(sweet,o))return null;
 if(!touches(h,o))return null;`);
 h=h.replaceAll('a.t<a.start+a.meteor.frames','meteorActive(a)').replaceAll('p.attack.t<p.attack.start+p.attack.meteor.frames','meteorActive(p.attack)');
 hook("let m={...a,meteorHit:true,", "let m={...a,k:a.meteor.precise?a.k*1.24:a.k,meteorHit:true,");
 hook("def.damage+=a.dmg;\n if(m.rule==='coins'",`if(a.meteorHit&&a.meteor.precise){burst(m,def.x,def.y-22,'#ff9e56',24);notify(m,'METEOR!');m.freeze=Math.max(m.freeze,6)}
 def.damage+=a.dmg;
 if(m.rule==='coins'`);
 hook('p.coyote=0;p.jumpCut=9;', 'p.coyote=0;p.jumpCut=9;if(!p.legacyArena)startArc(p,fromGround,jumpDir.x);');
 hook("if(q.command)dir=q.command", "if(!p.legacyArena&&!p.ground&&kind==='attack'&&!q.command)dir=aimAir(q.x,q.y);if(q.command)dir=q.command");
 hook('if(p.jumpCut>0){p.jumpCut--;','if(p.arc)arcStep(p,x);if(p.jumpCut>0){p.jumpCut--;');
 hook('let maxFall=p.f.fall*(p.phase===\'anchor\'?1.25:1);',`let maxFall=p.f.fall*(p.phase==='anchor'?1.25:1);
 if(!p.legacyArena&&!p.stun&&!L&&!p.dodge&&!p.attack?.dropSlam&&!p.attack?.recoverMode&&!p.attack?.ride&&!p.attack?.hip&&!p.attack?.dive&&p.vy>=-1.25&&!(y>.4&&!p.attack&&p.vy>0)){
  const [g,terminal]=airProfile(p);gravity*=g;maxFall*=terminal
 }`);
 hook("p.landing=p.attack.kind==='heavy'?10:5;", "p.landing=p.attack.kind==='heavy'?10:p.legacyArena?5:3;");
 hook('function respawn(m,p){','function respawn(m,p){p.arc=null;');
 hook('def.charging=false;def.dropThrough=null;', 'def.arc=null;def.charging=false;def.dropThrough=null;');
 hook('p.y=pl.y;p.vy=0;p.hover=0;', 'p.y=pl.y;p.vy=0;p.hover=0;p.arc=null;');
 return h
}
