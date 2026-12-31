import {newMatch,step,blank,cpu,STAGES} from '../src/engine.mjs';
import assert from 'node:assert/strict';
function match(stage,p1=0,stagePool){
 const m=newMatch({mode:'cpu',arena:true,stocks:3,p1,p2:4,stage,stagePool,seed:18,gimmicks:true});m.count=0;return m
}
assert.equal(STAGES.length,23);
for(const id of STAGES.map((_,i)=>i).slice(6)){
 const m=match(-1,0,[id]);
 assert.equal(m.s.stage,id);assert.equal(m.stage.width/m.stage.height,16/9);
 const [a,b]=m.players;
 for(let i=0;i<720&&!m.over;i++){
  step(m,[cpu(m,a,b,3),cpu(m,b,a,3)]);
  assert(Number.isFinite(a.x+a.y+b.x+b.y))
 }
 assert(a.lives+b.lives>=2)
}
for(const id of [0,2,12,32]){
 const m=match(6,id),p=m.players[0];
 Object.assign(p,{x:164,y:460,ground:false,jumps:0,coyote:0,vy:1,vx:3});
 step(m,[{...blank(),jump:true},blank()]);
 if(id===2){assert(p.vy>0&&p.x<=164)}else assert(p.vy<0&&p.vx<0&&p.wallKickLock>0)
}
const m=match(7),p=m.players[0];
Object.assign(p,{x:290,y:334,ground:false,vy:-11});
step(m,[blank(),blank()]);assert.equal(p.y,332);assert.equal(p.vy,0);
for(const id of [0,4,12,32]){
 const m=match(6,id),p=m.players[0];step(m,[blank(),blank()]);const x=p.x;
 for(let i=0;i<10;i++)step(m,[{...blank(),x:.6,y:.8},blank()]);
 assert.equal(p.x>x,id===0||id===12);assert.equal(p.crouch,4)
}
console.log('PASS stage pool, seventeen landscapes, side and ceiling contact, wall jumps and crouch movement')
