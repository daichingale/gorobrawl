import assert from 'node:assert/strict';
import {newMatch,cpu,blank,step,FIGHTERS} from '../src/engine.mjs';

function match(i,seed=10){
 const m=newMatch({stage:i%6,p1:i,p2:(i+13)%FIGHTERS.length,mode:'cpu',arena:true,stocks:3,seed});
 m.count=0;
 return m
}
for(const level of [3,4])for(const jumps of [0,1])for(const i of FIGHTERS.keys())for(const dir of [1,-1]){
 const m=match(i),[p,o]=m.players,pl=m.stage.platforms[0];
 Object.assign(p,{x:dir>0?pl.x-90:pl.x+pl.w+90,y:pl.y+24,vy:3,jumps,ground:false,groundOn:null,coyote:0});
 o.x=480;
 for(let j=0;j<180&&!p.ground&&!p.ledge&&p.lives===3;j++){
  step(m,[cpu(m,p,o,level),blank()]);
  if(j===0&&!jumps){
   assert.equal(p.attack?.kind,'special');assert.equal(p.attack.dir,'up');assert.equal(Math.sign(p.vx),dir);
  }
 }
 assert(p.lives===3&&(p.ground||p.ledge),'recovery '+[level,i,jumps,dir])
}
console.log('PASS recoveries with and without a jump, both edges, strong and expert');

for(const kind of ['heavy','grab','attack']){
 const m=newMatch({stage:0,arena:true,mode:'cpu',p1:4,p2:0,stocks:3,seed:10});
 m.count=0;
 const [p,o]=m.players,pl=m.stage.platforms[0];
 Object.assign(p,{ground:kind!=='attack',groundOn:kind==='attack'?null:pl,x:pl.x+pl.w-78,powerMeter:100,face:1});
 Object.assign(o,{x:p.x+36,inv:0,damage:148,ground:true,groundOn:pl,guard:kind==='grab'});
 if(kind==='attack'){p.y-=26;p.vy=-1}
 for(let i=0;i<210&&o.lives===3;i++){
  step(m,[!i||p.hold?cpu(m,p,o,4):blank(),{...blank(),guard:kind==='grab'}]);
  if(i===0){
   assert.equal(p.attack.kind,kind);
   if(kind==='attack')assert(p.attack.air)
  }
 }
 assert.equal(o.lives,2,kind)
}
console.log('PASS individual KO from charged heavy, shield grab into throw and aerial');

for(const level of [1,2,3,4]){
 const used=new Set();
 for(const i of FIGHTERS.keys()){
  const m=match(i,199+i),[p,o]=m.players;
  for(let j=0;j<1200&&!m.over;j++){
   step(m,[cpu(m,p,o,level),cpu(m,o,p,level)]);
   if(p.throwAnim)used.add('throw');
   const a=p.attack;
   if(a)used.add(a.kind==='special'?a.dir:a.kind==='attack'&&a.air?'air':a.kind)
  }
 }
 for(const key of ['throw','air','heavy','neutral','side','up','down'])assert(used.has(key),level+' '+key)
}
console.log('PASS four levels use throws, aerials, heavy and all special directions across the roster');

// Offer each controller the same stationary opponent for five seconds.
// This measures decision opportunities independently of character frame data.
const pressure=[1,2,3,4].map(level=>{
 const m=match(0),[p,o]=m.players,pl=m.stage.platforms[0];
 for(const f of [p,o])Object.assign(f,{inv:0,y:pl.y,ground:true,groundOn:pl});
 p.x=420;o.x=456;
 let moves=0;
 for(m.frame=0;m.frame<300;m.frame++)if(cpu(m,p,o,level).pulses?.length)moves++;
 return moves
});
assert(pressure[0]>0&&pressure[0]<=3);
assert(pressure[0]<pressure[1]&&pressure[1]<8&&pressure[1]<pressure[2]);
assert(pressure[2]===15&&pressure[3]>pressure[2]*5);
console.log('PASS CPU difficulty separates beginner openings, normal pace, former normal and expert');

{
 const m=match(0),[p,o]=m.players,pl=m.stage.platforms[0];
 for(const f of [p,o])Object.assign(f,{inv:0,y:pl.y,ground:true,groundOn:pl});
 p.x=420;o.x=456;m.frame=13;
 o.attack={kind:'attack',t:3,start:5,active:4};
 const guard=cpu(m,p,o,4);
 assert(guard.guard&&!guard.x);
 o.attack={kind:'grab',t:3,start:5,active:3};
 const evade=cpu(m,p,o,4);
 assert(evade.guard&&Math.abs(evade.x)>.4);
 o.attack=null;o.damage=120;p.powerMeter=100;
 step(m,[cpu(m,p,o,4),blank()]);
 assert.equal(p.attack.kind,'heavy');
 for(let t=0;t<24&&!p.attack?.just;t++)step(m,[cpu(m,p,o,4),blank()]);
 assert(p.attack?.just,'Expert should time the second heavy press');
}
console.log('PASS Expert defends attacks, dodges grabs and times heavy finishers through regular inputs');
