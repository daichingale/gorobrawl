import assert from 'node:assert/strict';
import {newMatch,step,blank} from '../src/engine.mjs';

function setup(type,offsets,face=1){
 const seats=[type,...offsets.map(()=>0)].map((type,i)=>({type,label:'test'+i,team:i%2}));
 const m=newMatch({seats,party:'stock',stage:0,stocks:3,arena:true,seed:1,seconds:90});
 m.count=0;
 const pl=m.stage.platforms[0];
 m.players.forEach((p,i)=>Object.assign(p,{x:450+(i?offsets[i-1]*face:0),face,ground:true,groundOn:pl,y:pl.y,inv:0}));
 return m
}
const up={...blank(),attack:true,y:-1};
for(const [kind,moves] of Object.entries({
 up:[[5,2],[3,3],[11,2],[1,3],[10,3,-1],[17,2,-1]],
 side:[[12,2],[15,2],[27,3]],dash:[[0,2],[25,3],[2,2]],special:[[14,3],[19,2],[21,3]]
})){
 for(const [id,count,side=1] of moves)for(const face of [1,-1]){
  const m=setup(id,[side*(kind==='dash'?68:36)],face),[p,o]=m.players;
  if(kind==='dash')p.vx=face*p.f.speed;
  const input=kind==='up'?up:{...blank(),x:face,[kind==='special'?'special':'attack']:true};
  const hits=[];
  for(let i=0;i<52;i++){
   const hp=o.damage;
   step(m,[i?blank():input,blank()]);
   if(o.damage>hp&&p.attack)hits.push([p.attack.label,o.vy]);
  }
  assert.equal(hits.length,count,kind+' '+id+' facing '+face+' '+JSON.stringify(hits));
  hits.forEach(([label],i)=>assert.ok(label.endsWith((i+1)+'段目')));
  assert.ok(hits.at(-1)[1]<-4);
 }
}
for(const [id,total] of [[5,8],[3,9],[11,8]]){
 const m=setup(id,[-36,36,190]);
 for(let i=0;i<30;i++)step(m,[i?blank():up,blank(),blank(),blank()]);
 const [,left,right,far]=m.players;
 for(const o of [left,right]){
  assert.equal(o.damage,total);
  assert.ok(!o.ground&&Math.abs(o.x-450)<18);
 }
 assert.equal(far.damage,0);
}
for(const id of [5,3]){
 const m=setup(id,[36]),[p,o]=m.players;
 let airborne=false,follow=false;
 for(let i=0;i<65;i++){
  const hp=o.damage;
  step(m,[!p.attack&&!m.freeze?up:blank(),blank()]);
  if(airborne&&o.ground)break;
  if(i>30&&airborne&&o.damage>hp){follow=true;break}
  airborne||=!o.ground;
 }
 assert.ok(follow);
}
console.log('PASS 15 mirrored launcher chains, 4-player sweeps and aerial follow-ups');
