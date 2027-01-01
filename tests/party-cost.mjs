// Local comparison with a trusted, compatible worktree. Keep elapsed time
// outside test assertions. Fixed seeds also make cosmetic particles comparable.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as current from '../src/engine.mjs';
assert(process.argv[2],'Usage: node tests/party-cost.mjs <baseline-worktree>');
const original=await import(pathToFileURL(resolve(process.argv[2],'src/engine.mjs')));
assert.equal(original.FIGHTERS.length,current.FIGHTERS.length);
const engines=[original,current],rules=['stock','team','coins','throne'];
function make(engine,party,id,bot){
 const seats=Array.from({length:4},(_,i)=>({
  type:(id*4+i)%engine.FIGHTERS.length,team:i%2,bot,label:'P'+i,level:3
 }));
 const m=engine.newMatch({seats,party,friendly:Boolean(id%2),seconds:90,stocks:3,stage:id%6,gimmicks:true,seed:128+id});
 m.count=0;
 return m
}
function run(engine,rule,id,bot,steps,inspect){
 const previous=Math.random;
 let seed=118+id;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 try{
  const m=make(engine,rule,id,bot),inputs=m.players.map(()=>engine.blank());
  for(let j=0;j<steps&&!m.over;j++){
   if(!bot)for(let i=0;i<4;i++){
    // Repeat a short input sequence with staggered jumps, attacks and guards.
    const t=(j+17*i)%120,input=inputs[i];
    input.x=Math.abs(m.players[i].x-480)>35?Math.sign(480-m.players[i].x):0;
    input.jump=t<3;input.attack=t===19||t===56;input.special=t===76;input.guard=t>107
   }
   engine.step(m,inputs);
   if(inspect&&j%120===0)inspect(m)
  }
  return m
 }finally{Math.random=previous}
}
let checks=0;
for(const bot of [false,true])for(const rule of rules)for(let id=0;id<Math.ceil(current.FIGHTERS.length/4);id++){
 const samples=[];
 const a=run(original,rule,id,bot,1200,m=>samples.push(structuredClone(m)));
 const b=run(current,rule,id,bot,1200,m=>{
  assert.deepEqual(structuredClone(m),samples.shift(),rule+' '+id+' frame '+m.frame);
  checks++
 });
 assert.equal(samples.length,0);assert.deepEqual(a,b,rule+' '+id+' final')
}
console.log('PASS identical states at',checks,'checkpoints and all final samples');
for(const bot of [false,true]){
 const samples=[[],[]];
 function measure(engine){
  const start=process.threadCpuUsage();
  for(const [id,rule] of rules.entries()){
   const match=run(engine,rule,id,bot,900);
   assert(!match.over,'Benchmark must run the full 900 steps')
  }
  const {system,user}=process.threadCpuUsage(start);
  return (system+user)/3600
 }
 for(let j=0;j<3;j++)for(const engine of engines)measure(engine);
 for(let j=0;j<15;j++)for(const i of j%2?[1,0]:[0,1])samples[i].push(measure(engines[i]));
 const [before,after]=samples.map(values=>values.sort((a,b)=>a-b)[7]);
 console.log(JSON.stringify({bot,before,after,percent:100*(1-after/before),samples}))
}
