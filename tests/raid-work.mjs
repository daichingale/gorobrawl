// Compare the existing packet format with a four-player broadcast, without a live server.
import assert from 'node:assert/strict';
import {RaidRoom} from '../src/raid-room.mjs';
import * as Core from '../src/engine.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
const K=createExpeditionKernel(Core);
const seats=Array.from({length:4},(_,fighter)=>({
 id:String(fighter),label:'Fighter '+fighter,fighter,
 ws:{readyState:1,bufferedAmount:0,sends:0,send(raw){this.last=raw;this.sends++}}
}));
const room=Object.assign(Object.create(RaidRoom.prototype),{
 members:new Map(seats.map(p=>[p.ws,p])),state:K.make(seats,'raid',0,false,Core.FIGHTERS)
});
const encode=JSON.stringify;
let count=0;
function batch(n=120){
 count=0;
 JSON.stringify=(message,...args)=>{
  if(message?.type==='snapshot')count++;
  return encode(message,...args)
 };
 try{
  for(let i=0;i<n;i++){room.state.frame++;room.snapshot()}
 }finally{JSON.stringify=encode}
 return count
}
const encodes=batch();
for(const p of seats){
 assert.equal(p.ws.sends,120);
 assert.equal(p.ws.last,encode({type:'snapshot',state:K.snapshot(room.state)}))
}
console.log('120 updates,',encodes,'encodes,',seats.reduce((n,p)=>n+p.ws.sends,0),'deliveries');
if(!process.env.MEASURE_ONLY)assert.equal(encodes,120);
seats[0].ws.bufferedAmount=160000;seats[1].ws.readyState=3;
room.snapshot();room.snapshot(seats[3]);
assert.deepEqual(seats.map(p=>p.ws.sends),[120,120,121,122]);
seats[2].ws.send=()=>{throw Error('disconnected')};
room.snapshot();assert.equal(seats[3].ws.sends,123);
for(const p of seats)p.ws.readyState=3;
assert.equal(batch(1),0);
console.log('PASS same packet format, individual catch-up, congestion and disconnect');
