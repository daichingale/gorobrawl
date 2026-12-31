// [ground tether (if any), aerial art, reach, startup, default throw, damage, speed, tint]
const grapples={
 trap:['晶鎖','水晶振り子',132,10,'back',9,9.5,'#80f5ff'],
 relic:['月環鎖','月輪返し',146,12,'up',9,8.2,'#c8acff'],
 harvest:['採掘鉤','鉱石落とし',156,14,'down',11,9,'#ffbb69'],
 anteater:['伸縮舌','舌車',125,8,'forward',8,9.7,'#ff97b6'],
 sloth:['枝絡み','蔓の揺り籠',164,15,'back',10,10.6,'#a5f6a4'],
 automaton:['巻取機','歯車射出',140,11,'forward',10,10.4,'#ffe58b'],
 grappler:[null,'金剛空転',54,6,'back',14,12.6,'#ffc475'],
 morph:[null,'獣牙放り',49,7,'forward',12,11.1,'#ffa071'],
 chain:[null,'燕返し投げ',42,4,'up',8,8,'#98faff'],
 tiger:[null,'虎爪落とし',47,6,'down',11,9.6,'#ffab55'],
 bear:[null,'大熊落とし',58,10,'down',15,11,'#ffa784'],
 demon:[null,'鬼火送り',51,8,'up',12,10.7,'#ff858d']
};
function canAirGrab(p){
 return !p.secondary&&!p.legacyArena&&!p.airGrabUsed&&!!GRAPPLE_BOOK[p.f.role]
}
function aimThrow(f,dir,face){
 const [style,flight,angle]={
  forward:['spit','drive',-.34],back:['wheel','arc',-.53],
  up:['sling','lift',-1.43],down:['crush','spike',1.29]
 }[dir];
 return Object.assign(f,{dir,style,flight,angle,face:dir==='back'?-face:face})
}
function equipGrapple(p,a){
 const [wire,name,reach,windup,dir,dmg,k,color]=GRAPPLE_BOOK[p.f.role];
 if(!wire&&!a.air)return a;
 const active=wire?8:5,start=wire&&a.air?Math.ceil(windup/2):windup;
 Object.assign(a,{grapple:true,wire:!!wire,label:a.air?name:wire,grabRange:reach,r:wire?11:19,
  start,active,end:start+active+(wire?22:17),airClamp:a.air,color});
 if(a.air)a.finish=aimThrow({kind:'throw',label:name,dmg,k,color,frames:11,
  growth:wire?.077:.098,lag:wire?15:13},dir,a.face);
 return a
}
function grappleTip(p,a){
 if(a.hookPoint)return a.hookPoint;
 const t=a.t-a.start;
 const u=a.wire?clamp(Math.min((t+1)/5,1-(t-a.active)/9),0,1):1;
 return {x:p.x+a.face*(22+(a.grabRange-22)*u),y:p.y-29,r:a.r}
}
function grappleTargets(m,p,a){
 const enemies=rivals(m,p);
 if(!a.grapple)return enemies;
 return enemies.filter(o=>!o.hold&&o.heldBy===null&&!o.grabImmune&&!o.hpBoss&&Math.abs(p.y-o.y)<=43&&
  !(m.course?.walls&&wallBetween(m,p.x,p.y-29,o.x,o.y-29)))
  .sort((l,r)=>Math.abs(l.x-p.x)-Math.abs(r.x-p.x))
}
function reelGrab(p,v,h,input){
 // Air throws accept a direction throughout the catch, then commit once.
 const frames=h.finish?12:6,u=Math.min(1,h.age/frames);
 if(h.wire){
  const ease=(1-u)**2;
  v.x+=(h.fromX-v.x)*ease;v.y+=(h.fromY-v.y)*ease-9*Math.sin(u*Math.PI)
 }
 if(!h.finish)return false;
 const q=p.buffer.grab||input;
 p.buffer={};v.buffer={};
 const dir=throwDirection(q.x,q.y,p.face);
 if(dir)aimThrow(h.finish,dir,p.face);
 if(u===1){h.age=0;h.reeling=false;h.reach=36}
 return true
}
function wireLedge(m,p,input){
 const a=p.attack,t=a.t-a.start-a.active;
 // Only after the final active frame may a missed wire attach to the lip.
 if(!a.air||t<0||t>9||p.ground||p.stun||p.ledgeLock||input.y>.4||input.x*a.face<-.35){
  a.hookPoint=null;return
 }
 const pl=mainPlatform(m),edge=a.face===1?pl.x:pl.x+pl.w;
 if(t===0){
  if(!pl.main||pl.disabled||(edge-p.x)*a.face<=0||p.y<pl.y-6||
   Math.hypot(edge-p.x,pl.y+29-p.y)>a.grabRange||
   m.course?.walls&&wallBetween(m,p.x,p.y-29,edge,pl.y))return;
  a.hookPoint={x:edge,y:pl.y};
  burst(m,edge,pl.y,a.color,7)
 }
 if(!a.hookPoint)return;
 a.hookPoint.x=edge;a.hookPoint.y=pl.y;
 p.vx=(edge-a.face*11-p.x)/(10-t);p.vy=(pl.y+33-p.y)/(10-t)
}
function grappleFX(c,p,m){
 const a=p.attack,h=p.hold;
 if(!a?.grapple&&!h?.reeling&&!(h?.wire&&!h.finish&&h.age<6))return;
 if(a&&!a.wire||h&&!h.wire){
  if(a&&a.t>=a.start+a.active)return;
  const u=a?Math.min(1,a.t/a.start):1;
  c.save();c.translate(p.x,p.y-29);c.scale(p.face,1);
  c.strokeStyle=a?.color||h.finish.color;c.lineWidth=3;
  for(const side of [-1,1]){
   c.beginPath();c.arc(17+((a?.grabRange||36)-17)*u,0,21,side*1.36-.88,side*1.36+.88);c.stroke()
  }
  c.restore();return
 }
 if(a&&(a.t<a.start-3||a.t>=a.start+a.active+9&&!a.hookPoint))return;
 const v=h&&m.players[h.target],tip=v?{x:v.x,y:v.y-29}:grappleTip(p,a);
 const x=p.x+p.face*15,y=p.y-29,dx=tip.x-x,dy=tip.y-y,color=a?.color||h.color;
 c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
 const d=Math.hypot(dx,dy);
 line(c,0,0,d,0,'#10162d',6);line(c,0,0,d,0,color,3);
 for(let i=9;i<d-7;i+=13)line(c,i-2,2,i+2,-2,'#fff6da',2);
 circle(c,d,0,8,'#142236',color,2);
 for(const s of [-1,1]){
  line(c,d-5,s*4,d+6,s*11,color,3);line(c,d+6,s*11,d+12,s*5,'#fff7df',2)
 }
 circle(c,d,0,3,'#fff7df');c.restore()
}
export function installGrapples(hook,client){
 const marker='function arenaStart(m,p,a){';
 hook(marker,'const GRAPPLE_BOOK='+JSON.stringify(grapples)+';\n'+
  [canAirGrab,aimThrow,equipGrapple,grappleTip,grappleTargets,reelGrab,wireLedge].join('\n')+'\n'+marker+
  '\n if(a.grapple&&a.air)p.airGrabUsed=true;');
 for(const reset of ['function respawn(m,p){','p.ground=true;p.groundOn=pl;','p.ledge={x:edge,y:pl.y,side,time:85};'])
  hook(reset,reset+'p.airGrabUsed=false;');
 const special="if(kind==='special'&&!p.legacyArena){const skill=";
 hook(special,"if(kind==='grab'&&!p.legacyArena&&!p.secondary&&GRAPPLE_BOOK[role])return equipGrapple(p,a);\n "+special);
 hook("pressed('grab')&&p.ground?","pressed('grab')&&(p.ground||canAirGrab(p))?");
 hook("(p.ground||kind==='special'))p.face","(p.ground||kind==='special'||kind==='grab'))p.face");
 hook('function hitbox(p,a){','function hitbox(p,a){if(a.grapple)return grappleTip(p,a);');
 hook('for(const o of rivals(m,p)){\n   if(o.justWindow','for(const o of grappleTargets(m,p,a)){\n   if(o.justWindow');
 hook('p.attack=null;p.vx=p.vy=0;p.face=a.face;o.heldBy',
  'if(a.grapple)Object.assign(p.hold,{wire:a.wire,color:a.color,fromX:o.x,fromY:o.y,reeling:!!a.finish});\n p.attack=null;p.vx=p.vy=0;p.face=a.face;o.heldBy');
 const finish='if(h.finish){autoThrow(m,p,v,h);continue}';
 hook(finish,'if((h.reeling||h.wire&&!h.finish&&h.age<=6)&&reelGrab(p,v,h,input))continue;\n  '+finish);
 hook('if(a.airClamp)p.vy=Math.min(0,p.vy);',`if(a.grapple){
  const pl=mainPlatform(m),outside=p.x<pl.x||p.x>pl.x+pl.w;
  p.vy=Math.min(a.wire&&outside?0:2.4,p.vy)
 }else if(a.airClamp)p.vy=Math.min(0,p.vy);`);
 hook('rideStep(m,p,input);','rideStep(m,p,input);if(p.attack?.wire)wireLedge(m,p,input);');
 hook('let lateRecovery=', 'let lateRecovery=!!p.attack?.hookPoint||');
 if(!client)return;
 hook('function arenaFX(c,p,m){',grappleFX+'\nfunction arenaFX(c,p,m){grappleFX(c,p,m);');
 hook("if((a.kind==='grab'||a.airCatch)&&active)","if((a.kind==='grab'||a.airCatch)&&!a.grapple&&active)");
 hook('if(h?.finish){\n  const f=h.finish','if(h?.finish&&!h.reeling){\n  const f=h.finish');
 hook('if(p.hold&&!p.hold.finish){','if(p.hold&&!p.hold.finish&&(!p.hold.wire||p.hold.age>=6)){')
}
