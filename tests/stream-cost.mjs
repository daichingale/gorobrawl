// node --expose-gc tests/stream-cost.mjs. Set STREAM_PATH to compare a prior codec.
import assert from 'node:assert/strict';
import {newMatch,step,blank} from '../src/engine.mjs';
const {broadcast,ringDecoder}=await import(process.env.STREAM_PATH||'../src/ring-stream.mjs');
const match=newMatch({mode:'online',stage:0,party:'stock',stocks:3,seconds:180,seats:[0,1,2,3].map(type=>({type}))});
match.count=0;
const samples=[];
for(let t=0;t<180;t++){
 step(match,match.players.map((_,i)=>({...blank(),x:(i%2?-.8:.8),attack:t%23===i})));
 // Sustained burst, sparse change, disappearance, and variable-length bursts.
 const n=t<120?35:t<130?0:t%36;
 const tick=t>=90&&t<118?90:t;
 const particles=Array.from({length:n},(_,i)=>({x:80+i*8+tick,y:100+i+tick,size:2.71,life:40-tick%40,color:'#ffd271'}));
 if(n)particles[0].x=t;
 samples.push(JSON.parse(JSON.stringify({...match,particles})))
}
const seat={seat:0,stream:true,ws:{}},watch={seat:-1,zone:'watch',stream:true,ws:{}};
let message,observer;
const room={seats:[seat],members:[seat,watch],matchId:'test',send(c,data){if(c===seat)message=data;else observer=data}};
const read=ringDecoder(),spectate=ringDecoder(),packets=[];
function check(decode,packet,m){
 const got=decode(JSON.parse(packet)).match;
 assert.deepEqual(got,{...m,particles:m.particles.map(p=>({...p,size:2.7}))});
 got.players[0].label='client only';if(got.particles.length)got.particles[0].x=-1;
}
for(const [i,m] of samples.entries()){
 watch.zone=i>=5&&i<100?'lobby':'watch';
 observer=null;broadcast(room,m);packets.push(message);
 check(read,message,m);
 if(watch.zone==='watch')check(spectate,observer,m);else assert.equal(observer,null);
 if(i%13===5){
  seat.urgent=true;broadcast(room,samples[0],null,true);
  check(read,message,samples[0]);
  broadcast(room,samples[2],seat);check(read,message,samples[2])
 }
}
const median=arr=>arr.sort((a,b)=>a-b)[arr.length>>1];
function bench(fn){
 const times=[],heaps=[];
 for(let i=0;i<11;i++){
  global.gc?.();const before=process.memoryUsage().heapUsed;
  const start=performance.now();
  for(let k=0;k<3;k++)fn();
  times.push((performance.now()-start)*1000/(samples.length*3));
  global.gc?.();heaps.push((process.memoryUsage().heapUsed-before)/1024)
 }
 return {medianUs:+median(times).toFixed(2),postGcDiffKiB:global.gc?+median(heaps).toFixed(1):null}
}
const encode=bench(()=>{room.streamBase=null;for(const m of samples)broadcast(room,m)});
const decode=bench(()=>{const receive=ringDecoder();for(const data of packets)receive(JSON.parse(data))});
console.log({frames:samples.length,bytes:packets.reduce((s,v)=>s+Buffer.byteLength(v),0),encode,decode});
