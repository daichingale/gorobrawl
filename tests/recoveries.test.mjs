import assert from 'node:assert/strict';
import {blank,newMatch,step} from '../src/engine.mjs';

const up={special:true,y:-1};
function setup(id,face=1){
 const m=newMatch({arena:true,mode:'online',stage:3,stocks:3,p1:id,p2:0,seed:48});
 m.count=0;
 const [p,q]=m.players,pl=m.stage.platforms[0];
 Object.assign(p,{x:450,y:pl.y,face,inv:0,ground:true,groundOn:pl});
 Object.assign(q,{x:720,y:pl.y,inv:0,ground:true,groundOn:pl});
 const tick=(input={},n=1)=>{
  for(let i=0;i<n;i++){
   step(m,[{...blank(),...input},blank()]);
   assert(Number.isFinite(p.x+p.y+p.vx+p.vy),id+' on '+m.frame)
  }
 };
 return {m,p,q,pl,tick}
}
const labels=new Set();
for(const id of [1,5,16,26,28,30,31,32,33]){
 const {p,tick}=setup(id);
 tick(up);
 labels.add(p.attack.label);
 assert.equal(p.attack.routeKey,p.f.role);
 for(let i=0;p.attack&&i<45;i++)tick();
 assert(!p.attack&&!p.ground);
 tick(up);
 assert.equal(p.recoveryUses,1,[id,p.ground,p.y].join(","));
 assert.equal(p.attack,null)
}
assert.equal(labels.size,9);

for(const face of [1,-1]){
 for(const [id,count] of [[26,3],[32,2]]){
  const {p,q,tick}=setup(id,face);
  Object.assign(q,{x:p.x+face*16,y:p.y-80,ground:false,groundOn:null});
  tick(up);
  tick({},25);
  assert.equal(p.stats.hits,count);
  assert(q.vy<0)
 }
 for(const [id,turn] of [[26,9],[32,11],[31,8]]){
  const {p,tick}=setup(id,face);
  tick(up);tick({x:face},turn-1);
  tick({x:-face});
  assert(p.vx*face<-6&&p.vy<0);
  assert.equal(p.face,-face)
 }
 {
  const {p,tick}=setup(16,face);
  tick(up);tick({x:face},8);
  assert((p.x-450)*face>110&&p.inv>0);
  assert.equal(p.attack.t,9)
 }
 for(const cut of [false,true]){
  const {p,pl,tick}=setup(30,face);
  const edge=face===1?pl.x:pl.x+pl.w;
  Object.assign(p,{x:edge-120*face,y:pl.y+92,ground:false,groundOn:null,jumps:0});
  tick(up);tick({x:face});
  assert.equal(p.attack.vine,face);
  if(cut){
   tick({x:-face});
   assert(!p.attack.vine&&p.vy<0)
  }else{
   for(let i=0;i<24&&!p.ledge;i++)tick();
   assert.equal(p.ledge?.side,face);
   assert.equal(p.recoveryUses,0)
  }
 }
 {
  const {p,q,tick}=setup(28,face);
  q.x=p.x+face*62;
  tick(up);tick({},11);tick({y:1});
  assert(p.vy>15);
  tick({},18);
  assert(p.attack.landed);
  assert.equal(q.damage,12)
 }
}
{
 const {p,q,m,tick}=setup(1);
 Object.assign(p,{y:242,ground:false,groundOn:null});
 q.x=p.x;
 tick(up);tick({},4);
 assert.equal(m.bolts.length,1);
 assert(m.bolts[0].vy>0&&p.vy<0);
 tick({},24);
 assert.equal(q.damage,4);
 assert.equal(m.bolts.length,0)
}
{
 const {p,tick}=setup(5);
 tick(up);tick({special:true,x:1},28);
 assert(p.vx>5&&Math.abs(p.vy)<.5);
 tick();tick({special:true},4);
 assert(p.vy>1)
}
function spring(hold){
 const {p,tick}=setup(33);
 p.wind=3;
 tick(up);tick({special:true},hold);if(hold<16)tick();
 assert.equal(p.wind,3);
 assert.equal(p.recoveryUses,1);
 return p.vy
}
assert(spring(0)>spring(8)&&spring(8)>spring(15));
assert(spring(16)<-17);
console.log('PASS nine up specials, both directions, ledge release, hits, landing and charge limits');
