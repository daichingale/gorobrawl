import assert from 'node:assert/strict';
import {newMatch,blank,step,FIGHTERS} from '../src/engine.mjs';
const mobile=[0,5,9,10,12,15,16,18,20,25,26,30,31,32,35];
const combo=[0,1,3,5,6,9,10,11,12,13,15,18,25,26,29,31,32,34];
function setup(type){
 const m=newMatch({mode:'online',stage:3,stocks:3,p1:type,p2:1,seed:1,arena:true});m.count=0;
 const [p,o]=m.players;Object.assign(p,{x:120,y:410,ground:false,groundOn:null,inv:0});o.inv=0;
 return {m,p,o,tick:(input={})=>step(m,[{...blank(),...input},blank()])}
}
for(let id=0;id<FIGHTERS.length;id++){
 for(const left of [0,1,FIGHTERS[id].airJumps]){
  const {p,tick}=setup(id);p.jumps=left;
  tick({special:true,y:-1});assert.equal(p.recoveryUses,1,id);
  const saved=mobile.includes(id)?left:0;
  assert.equal(p.jumps,saved,id);
  for(let i=0;p.attack&&i<70;i++)tick();
  assert.ok(!p.ground&&!p.dead&&!p.ledge&&!p.attack,id);
  tick({jump:true});
  assert.equal(p.jumps,Math.max(0,saved-1),id);
  assert.equal(p.jumpCut>0,saved>0,id);
  assert.equal(p.recoveryUses,1,id)
 }
 for(const damage of [15,95]){
  const {m,p,o,tick}=setup(id);
  p.x=440;p.y=245;
  tick({y:-1,attack:true});
  assert.equal(p.attack.airMove,'up');
  const carry=combo.includes(id);
  assert.equal(p.attack.flight,carry?'scoop':'lift',id);
  for(let i=0;i<20&&!p.stats.hits;i++){
   Object.assign(o,{x:p.x,y:p.y-40,damage,ground:false,groundOn:null,vx:0,vy:0});
   tick()
  }
  assert.equal(p.stats.hits,1,id);
  assert.ok(o.vy<0);
  if(damage===15&&carry)assert.ok(o.stun>=24&&-o.vy<8,id);
  if(damage===95&&!carry)assert.ok(-o.vy>17,id)
 }
}
console.log('PASS 36 fighters: post-recovery jump input and up-air carry vs finisher');
for(let id=0;id<FIGHTERS.length;id++){
 const {m,p,o,tick}=setup(id),carry=combo.includes(id);
 p.x=440;p.y=245;
 Object.assign(o,{x:p.x,y:p.y-40,damage:carry?15:95,ground:false,groundOn:null,vx:0,vy:0});
 tick({attack:true,y:-1});
 let jumped=false;
 for(let i=0;i<65&&p.stats.hits<2&&o.lives===3;i++){
  if(carry&&p.stats.hits===1&&!p.attack&&!m.freeze&&!jumped){
   jumped=true;tick({jump:true,attack:true,y:-1})
  }else tick()
 }
 if(carry)assert.equal(p.combo,2,id);
 else assert.equal(o.lives,2,id)
}
console.log('PASS up-air to up-air at 15% and aerial KOs at 95% against idle P2');
