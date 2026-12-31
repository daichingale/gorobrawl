// Shared simulation. All timers advance on playing frames only.
function blockImpact(m,att,def,a){
 const weight=def.f.weight*(def.phase==='anchor'?1.12:1);
 const impact=clamp((2+a.dmg*.32+(a.k||0)*.36+(a.kind==='heavy'?2:0))/weight,3,16);
 const dir=a.face||sign(def.x-att.x)||1;
 def.blockLag=Math.round(impact)+1;
 def.recoil=dir*impact;
 def.vx=dir*impact*.72;
 if(!a.remote&&!a.chainLink)att.vx-=dir*Math.min(3,impact*.21/att.f.weight);
 m.freeze=Math.max(m.freeze,Math.round(impact*.7))
}
function registerParry(m,att,def){
 def.guardAge=4;
 const marks=def.parryMarks??={};
 const n=marks[att.i]=(marks[att.i]||0)+1;
 if(n<3){notify(m,'PARRY  '+n+'/3');return}
 marks[att.i]=0;
 if(att.hold)releaseGrab(m,att,true);
 att.stun=Math.max(att.stun,60);
 att.attack=null;att.buffer={};att.guard=false;att.guardAge=att.dodge=att.justWindow=att.blockLag=0;
 att.parryLock=60;
 burst(m,att.x,att.y-35,'#ffd16b',28);
 notify(m,'三連パリィ！')
}
function justDodge(m,p,o,a){
 if(!o.justWindow||!o.dodge||o.dead||o.inv>0||o.lives<=0||a.kind==='grab'||!(a.dmg>0))return;
 o.justWindow=0;o.evadeBoost=true;
 m.freeze=Math.max(m.freeze,4);
 burst(m,o.x,o.y-26,'#6efbff',18);
 notify(m,'ジャスト回避！')
}
function defenseFX(c,p,m){
 if(!p.evadeBoost&&!(p.parryLock>0&&p.stun))return;
 c.save();
 c.font='bold 13px sans-serif';c.textAlign='center';c.lineWidth=3;
 c.strokeStyle='#090f1b';c.fillStyle=p.parryLock&&p.stun?'#ffdc85':'#87fffa';
 const message=p.parryLock&&p.stun?'硬直 '+p.parryLock:'反撃 ↑';
 c.strokeText(message,p.x,p.y-86);c.fillText(message,p.x,p.y-86);
 c.restore()
}
export function installDefense(hook,client){
 const before=(s,v)=>hook(s,v+s);
 before('function applyHit(m,att,def,a,point){',[blockImpact,registerParry,justDodge].join('\n')+'\n');
 hook('if(!eligible(def))return false;', 'if(!eligible(def)){if(def.justWindow)justDodge(m,att,def,a);return false}');
 hook('def.vx+=a.face*2;','blockImpact(m,att,def,a);');
 hook("notify(m,'PARRY!')","registerParry(m,att,def)");
 hook('function respawn(m,p){','function respawn(m,p){p.evadeBoost=false;p.parryMarks={};p.justWindow=p.parryLock=p.blockLag=0;p.juggle=null;');
 before('if(!p.legacyArena)statusTick(m,p);','if(p.justWindow>0)p.justWindow--;if(p.blockLag>0)p.blockLag--;if(p.parryLock>0)p.parryLock--;');
 before('if(!p.stun&&!p.attack&&!p.dodge&&!p.landing){','if(p.blockLag>0&&p.guard&&p.ground&&!p.stun){p.guardAge++}else ');
 hook('p.guard?.57:', 'p.guard?(p.blockLag>0?.8:.57):');
 hook('p.dodge=17;p.guard=false;', 'p.dodge=17;p.justWindow=4;p.guard=false;');
 hook('for(const o of rivals(m,p)){if(a.r&&',`for(const o of rivals(m,p)){
   if(o.justWindow&&a.r&&!a.hit.has(o.i)&&aerialContact(p,a,o))justDodge(m,p,o,a);
   if(o.twin?.justWindow&&a.r&&!a.hit.has('twin'+o.i)&&aerialContact(p,a,o.twin))justDodge(m,p,o.twin,a);
   if(a.r&&`);
 before('if(b.a.blast&&(terrain',`if(o.justWindow||o.twin?.justWindow){
   let box=b.a.blast&&(terrain||b.life<=0)?{x:b.x,y:b.y,r:b.a.blast}:
    b.style==='bomb'?(b.life===0?{x:b.x,y:b.y,r:55}:null):
    b.style==='field'?(b.life>0&&b.life%11===0?{x:b.x,y:b.y-22,r:30}:null):
    b.life>0&&!terrain&&b.style!=='fieldSeed'&&!(b.a.wingReturn&&b[b.returning?'backHit':'outHit'])?h:null;
   if(box&&o.justWindow&&touches(box,o))justDodge(m,p,o,b.a);
   if(box===h&&o.twin?.justWindow&&touches({...h,x:clamp(o.twin.x,Math.min(prev,b.x),Math.max(prev,b.x))},o.twin))justDodge(m,p,o.twin,b.a)
  }
  `);
 before('def.damage+=a.dmg;\n if(m.rule',`const boost=att.evadeBoost&&a.dmg>0;
 if(boost){att.evadeBoost=false;a={...a,dmg:a.dmg*1.25};burst(m,point.x,point.y,'#7effec',20)}
 `);
 hook('let L=launchVector(att,def,a),power=L.power',`let L=launchVector(att,def,a);
 if(boost){L.vx*=1.18;L.vy*=1.18;L.power*=1.18}
 let power=L.power`);
 if(client)hook('function arenaFX(c,p,m){',defenseFX+'\nfunction arenaFX(c,p,m){defenseFX(c,p,m);');
}
