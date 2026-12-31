import assert from 'node:assert/strict';
import {newMatch,step,blank,applyHit} from '../src/engine.mjs';
function setup(type=0,target=1,d=26){
 const m=newMatch({mode:'online',stage:3,stocks:3,p1:type,p2:target,seed:1,arena:true});m.count=0;
 const [p,o]=m.players,pl=m.stage.platforms[0];
 for(const u of [p,o])Object.assign(u,{x:400+(u.i?d:0),y:pl.y,inv:0,ground:true,groundOn:pl});
 const tick=(a={},b={})=>step(m,[{...blank(),...a},{...blank(),...b}]);
 const hit=(a={})=>applyHit(m,p,o,{kind:'attack',dir:'side',face:1,dmg:8,k:5,growth:.1,angle:-.5,...a},{x:o.x,y:o.y-24});
 return {m,p,o,tick,hit}
}
function guard(type,dmg){
 const {m,o,hit}=setup(0,type);
 o.guard=true;o.guardAge=6;hit({dmg});assert.equal(o.damage,0);
 return [m.freeze,o.vx,o.blockLag]
}
for(let i=0;i<3;i++){
 assert.ok(guard(0,14)[i]>guard(28,14)[i]);
 assert.ok(guard(0,15)[i]>guard(0,3)[i])
}
{
 const {p,o,hit}=setup();o.guard=true;
 for(let n=1;n<=3;n++){
  o.guardAge=1;hit();assert.equal(p.stun,n===3?60:18);
  hit();assert.equal(o.stats.parries,n)
 }
}
for(const style of ['bolt','empty','melee']){
 const {m,p,o,tick,hit}=setup(0,0,50);
 if(style==='bolt')m.bolts.push({x:p.x+6,y:p.y-24,vx:-4,vy:0,life:30,p:1,r:6,a:{remote:true,face:-1,dir:'neutral',kind:'special',angle:-.35,growth:.1,dmg:6,k:6}});
 tick({guard:true,x:1},{attack:style==='melee'});
 for(let i=0;i<10;i++)tick();
 assert.equal(!!p.evadeBoost,style!=='empty',style);
 if(style==='empty')continue;
 o.guard=true;o.guardAge=8;hit();assert.ok(p.evadeBoost);
 o.guard=false;hit();assert.equal(o.damage,10);assert.equal(p.evadeBoost,false);
 hit();assert.equal(o.damage,18)
}
for(const percent of [0,25,50])for(const x of [0,1]){
 const {p,o,tick,m}=setup(0,1,10);
 Object.assign(p,{y:p.y-20,ground:false,groundOn:null,vy:2});o.damage=percent;
 let jumped=false,turned=false;
 for(let i=0;i<36&&p.stats.hits<2;i++){
  if(!i)tick({attack:true,x});
  else if(!m.freeze&&p.stats.hits&&p.ground&&!p.landing&&!p.attack&&!turned){turned=true;tick({x:-1})}
  else if(turned&&!jumped){jumped=true;tick({jump:true})}
  else if(jumped)tick({x:1,attack:true,jump:true});
  else tick()
 }
 assert.equal(p.combo,2);assert.equal(p.attack.airMove,'back')
}
function airborne(type,x,d){
 const {m,p,o,tick}=setup(type,0,d);
 for(const u of [p,o])Object.assign(u,{y:170,ground:false,groundOn:null});
 tick({x,attack:true});for(let j=0;j<29;j++)tick();
 return {hits:p.stats.hits,damage:o.damage}
}
assert.equal(airborne(12,0,22).hits,3);
assert.equal(airborne(25,1,42).hits,2);
assert.equal(airborne(5,0,55).hits,1);
assert.ok(airborne(0,1,73).damage>airborne(0,1,20).damage);
assert.ok(airborne(2,1,25).damage>airborne(2,1,73).damage);
assert.ok(airborne(2,0,20).damage>airborne(2,0,44).damage);
for(const percent of [0,20,65]){
 const {hit,o}=setup();o.damage=percent;
 const up={dir:'up',angle:-1.45,dmg:4,start:4,end:18};
 hit(up);hit(up);assert.equal(o.stun>10,percent===20);
 hit(up);assert.equal(o.stun,10)
}
console.log('PASS guard, parry, dodge, aerial routes, contact zones and repeat limits');
