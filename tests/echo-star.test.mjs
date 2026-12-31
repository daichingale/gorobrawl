import assert from 'node:assert/strict';
import {blank,newMatch,step,cpu,applyHit} from '../src/engine.mjs';

const up={special:true,y:-1};
function setup(p1=13,p2=0){
 const m=newMatch({arena:true,mode:'online',stage:3,stocks:3,p1,p2,seed:19});
 m.count=0;
 const [p,o]=m.players;
 Object.assign(p,{x:390,y:298,ground:false,groundOn:null,inv:0});
 Object.assign(o,{x:720,y:340,ground:false,groundOn:null,inv:0});
 function tick(input={},n=1,other={}){
  for(let j=0;j<n;j++){
   step(m,[{...blank(),...input},{...blank(),...other}]);
   assert(Number.isFinite(p.x+p.y+p.vx+p.vy+o.damage))
  }
 }
 return {m,p,o,tick}
}
const roles=[0,2,4,9,13,15,25,27,35];
for(const id of roles){
 const {p,tick}=setup(id);
 tick(up);
 assert.equal(p.attack.routeKey,p.f.role);
 assert.equal(p.recoveryUses,1)
}
for(const face of [-1,1]){
 // Park the star, drag it sideways, then send it back diagonally.
 const {m,p,tick}=setup();
 tick(up);tick({},13);
 const star=m.bolts[0],x=star.x,y=star.y;
 assert.equal(star.style,'echoStar');
 tick({},4);
 assert.equal(star.x,x);assert.equal(star.y,y);
 tick({x:-face},8);
 assert.equal(star.x,x-face*68);
 tick({x:face,y:-1},10);
 assert(p.attack.fired);
 assert.equal(m.bolts.length,0);
 assert(p.vx*face>11&&p.vy<-11);
 assert.equal(p.damage,0);
 tick({},24);
 assert(!p.attack&&!p.ground);
 tick(up);
 assert.equal(p.attack,null);
 assert.equal(p.recoveryUses,1)
}
{
 const {m,p,tick}=setup();
 tick(up);tick({},17);
 tick({x:1},6);tick({y:-1},8);tick({x:-1},6);
 assert(p.attack.fired&&p.attack.dx===-1&&p.attack.dy===0);
 assert.equal(m.bolts.length,0)
}
{
 const {m,p,tick}=setup();
 tick(up);tick({},54);
 assert(!p.attack.fired);tick({},14);
 assert(!p.attack&&p.vy>0&&!m.bolts.length)
}
{
 const {p,o,m,tick}=setup();
 tick(up);tick({},14);
 Object.assign(o,{x:m.bolts[0].x,y:m.bolts[0].y+20,vy:0});
 tick();
 assert.equal(o.damage,5);assert(!m.bolts.length);
 tick({y:-1},16);assert(!p.attack&&p.vy>0)
}
{
 const {m,p,o,tick}=setup();
 tick(up);tick({y:-1},18);
 assert(p.attack.fired);
 Object.assign(o,{x:p.x,y:p.y-48,vy:0});
 tick({},14);
 assert.equal(p.stats.hits,1);
 assert.equal(o.damage,12);
 assert(o.vy<0&&!m.bolts.length)
}
{
 const {m,p,o,tick}=setup();
 tick(up);tick({},14);
 applyHit(m,o,p,{kind:'attack',face:1,dmg:7,k:5,angle:-.8,dir:'side'},p);
 tick({},9);
 assert(!p.attack&&!m.bolts.length)
}
{
 const {m,p,o,tick}=setup(13,3);
 tick(up);tick({},14);
 Object.assign(o,{x:p.x+37,y:m.bolts[0].y+22,vy:0});
 tick({},6,{special:true});
 assert(m.bolts[0]?.a.reflected);
 assert.equal(m.bolts[0].p,1);
 assert(p.attack.lost&&!p.attack.fired)
}
{
 const seats=[13,13,13,13].map((type,i)=>({type,team:i%2,label:'P'+i}));
 const m=newMatch({seats,party:'team',arena:true,mode:'online',seconds:60,stage:3,stocks:3,seed:7});
 m.count=0;
 for(const p of m.players)Object.assign(p,{ground:false,groundOn:null,y:290,x:180+200*p.i,inv:0});
 for(let t=0;t<22;t++)step(m,m.players.map(p=>({...blank(),special:!t,y:t&&p.i%2?0:-1})));
 assert.deepEqual(m.bolts.map(b=>b.p),[1,3]);
 for(const p of m.players)assert.equal(!!p.attack.fired,p.i%2===0)
}
for(const dir of [-1,1]){
 const {m,p,o}=setup();
 const pl=m.stage.platforms[0];
 Object.assign(p,{x:dir>0?pl.x-90:pl.x+pl.w+90,y:pl.y+24,vy:3,jumps:0});
 let fired=false;
 for(let t=0;t<110&&!p.ground&&!p.ledge;t++){
  step(m,[cpu(m,p,o,4),blank()]);
  fired||=!!p.attack?.fired
 }
 assert(fired&&(p.ground||p.ledge))
}
console.log('PASS steering, side/diagonal launch, direct hit, miss, interruption, reflection, 4P ownership and CPU self-hit');

for(const face of [-1,1]){
 const rush=setup(0);rush.p.face=face;
 rush.tick(up);rush.tick({},11);rush.tick({x:-face});
 assert.equal(Math.sign(rush.p.vx),-face);
 const wing=setup(9);
 wing.tick(up);wing.tick({x:face},10);
 assert(wing.p.vx*face>8);
 wing.tick({x:-face},10);
 assert(wing.p.vx*face<0);
 const cat=setup(25),before=cat.p.jumps;
 cat.tick(up);cat.tick({},12);cat.tick({jump:true,x:face});
 assert(cat.p.attack.kicked&&cat.p.vx*face>9);
 assert.equal(cat.p.jumps,before-1);
 const tiger=setup(27);
 Object.assign(tiger.o,{x:tiger.p.x+face*116,y:tiger.p.y-130});
 tiger.tick(up,6);
 assert(tiger.p.vx*face>8&&tiger.p.vy<0);
 const grapple=setup(4);
 Object.assign(grapple.o,{x:grapple.p.x+face*15,y:grapple.p.y-100});
 grapple.tick(up);grapple.tick({x:face},11);
 assert(grapple.p.attack.kicked&&grapple.p.vx*face>5);
}
{
 const {p,tick}=setup(15);
 tick(up);tick({jump:true,x:1},16);
 assert(p.glide>0&&!p.attack&&p.sailLeft<120)
}
{
 const {m,tick}=setup(35);
 tick(up);tick({},6);
 assert.deepEqual(m.bolts.map(b=>Math.sign(b.vx)),[-1,1])
}
{
 const {p,m,o,tick}=setup(2);
 tick(up);
 const hit=()=>applyHit(m,o,p,{kind:'attack',face:1,dmg:6,k:4,dir:'side',angle:-.78},p);
 hit();
 assert.equal(p.damage,6);
 assert(p.attack.braced&&!p.stun);
 hit();assert(!p.attack&&p.stun>0)
}
console.log('PASS reversal, banking, air kick, pursuit, catch rebound, glide, split shots and one-hit armor');

import {createExpeditionKernel} from '../src/expedition.mjs';
{
 const K=createExpeditionKernel({newMatch,step,blank,applyHit});
 const ids=['one','two'];
 const s=K.make(ids.map(id=>({id,fighter:13})),'raid');
 s.intro=0;
 for(let t=0;t<15;t++)K.step(s,{one:t?{}:up,two:t?{x:1}:up});
 const view=JSON.parse(JSON.stringify(K.snapshot(s)));
 for(const id of ids){
  const fx=view.effects.find(e=>e.owner===id);
  const [b]=fx.bolts;
  assert.equal(b.style,'echoStar');
  assert.equal(b.p,0);
  assert.equal(b.a.reflected,false);
  assert(Number.isFinite(b.life+b.vx+b.vy));
  assert.equal(b.vx>0,id==='two')
 }
 console.log('PASS separate guided notes in simultaneous raid snapshots')
}
