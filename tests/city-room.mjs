import assert from 'node:assert/strict';
import {NS} from './room-harness.mjs';
import worker,{GameRoom,DailyGate} from '../src/worker.mjs';
import {citySites} from '../src/city.mjs';
const env={PAGES_ORIGIN:'https://localhost'};
env.GATE=NS(DailyGate,env);env.ROOMS=NS(GameRoom,env);
async function join(query){
 const response=await worker.fetch(new Request(env.PAGES_ORIGIN+'/arena/room?'+query,
  {headers:{Upgrade:'websocket',Origin:env.PAGES_ORIGIN}}),env);
 assert.equal(response.status,101);return response.webSocket
}
const a=await join('create=1'),code=a.messages.find(m=>m.type==='room').room.code;
const b=await join('code='+code),watcher=await join('code='+code);
const room=env.ROOMS.objects.get('arena:'+code).instance;
const send=(ws,type,data)=>room.webSocketMessage(ws.peer,JSON.stringify({type,...data}));
const city=(ws,action,site=0)=>send(ws,'city',{action,x:citySites[site][0],y:citySites[site][1]});
const last=ws=>ws.messages.filter(m=>m.type==='city').at(-1);
await send(a,'seat',{seat:0,fighter:0});
await send(watcher,'seat',{seat:1,fighter:2});
await send(b,'queue',{fighter:1});
const before=[a,b].map(w=>w.peer.attachment);
assert.equal(before[0].seat,0);assert(before[1].wait);
for(const ws of [a,b]){
 await send(ws,'zone',{zone:'lounge',keepSeat:true});
 await city(ws,'enter')
}
assert.equal(last(b).peers.length,2);
await city(a,'move',1);
assert.equal(last(b).peer[1],citySites[1][0]);
await city(a,'light',1);await city(b,'light',2);await city(b,'light',5);
assert.equal(last(b).festival.length,2);
assert(last(a).peers.every(p=>p[3]===0));
await city(a,'leave');assert.equal(last(b).left,before[0].id);
await city(b,'leave');
assert.equal(last(watcher),undefined);
for(const [i,ws] of [a,b].entries()){
 const current=ws.peer.attachment;
 for(const k of ['seat','wait','zone','x','y'])assert.equal(current[k],before[i][k]);
 assert.equal(current.city,undefined)
}
console.log('PASS city room movement, seat, queue, collaborative lights, exit and spectator isolation');
