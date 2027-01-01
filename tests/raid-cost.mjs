// Optional local comparison. Use a trusted worktree with the same raid schema.
// This measures the JS thread, excluding network latency and the simulation.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {RaidRoom as After} from '../src/raid-room.mjs';
import * as Core from '../src/engine.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';

assert(process.argv[2],'Usage: node tests/raid-cost.mjs <baseline-worktree>');
assert(process.threadCpuUsage,'Use Node with threadCpuUsage support');
const {RaidRoom:Before}=await import(pathToFileURL(resolve(process.argv[2],'src/raid-room.mjs')));
const K=createExpeditionKernel(Core);
const median=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];

for(const n of [1,2,4]){
 const seats=Array.from({length:n},(_,fighter)=>({
  id:String(fighter),label:'Fighter '+fighter,fighter,
  ws:{readyState:1,bufferedAmount:0,sends:0,send(raw){this.sends++;this.last=raw}}
 }));
 const common={members:new Map(seats.map(p=>[p.ws,p])),state:K.make(seats,'raid',0,false,Core.FIGHTERS)};
 const rooms=[Before,After].map(C=>Object.assign(Object.create(C.prototype),common));
 function run(room,loops=5000){
  for(const p of seats)p.ws.sends=0;
  const start=process.threadCpuUsage();
  for(let i=0;i<loops;i++){common.state.frame=i;room.snapshot()}
  const {user,system}=process.threadCpuUsage(start);
  const expected=JSON.stringify({type:'snapshot',state:K.snapshot(common.state)});
  for(const p of seats){assert.equal(p.ws.sends,loops);assert.equal(p.ws.last,expected)}
  return (user+system)/loops
 }
 for(const room of rooms)run(room,1000);
 const samples=[[],[]];
 for(let i=0;i<15;i++){
  for(const j of (i%2?[0,1]:[1,0]))samples[j].push(run(rooms[j]))
 }
 const [beforeUs,afterUs]=samples.map(median);
 console.log(JSON.stringify({players:n,beforeUs,afterUs,reductionPercent:100*(1-afterUs/beforeUs),samples}))
}
