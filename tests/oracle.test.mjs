import assert from 'node:assert/strict';
import worker,{GameRoom,DailyGate} from '../src/worker.mjs';
import {NS} from './room-harness.mjs';
import {oracleFrame} from '../src/oracle.mjs';

const env={PAGES_ORIGIN:'https://localhost'};
env.GATE=NS(DailyGate,env);env.ROOMS=NS(GameRoom,env);
const join=async query=>(await worker.fetch(new Request(env.PAGES_ORIGIN+'/arena/room'+query,
 {headers:{Upgrade:'websocket',Origin:env.PAGES_ORIGIN}}),env)).webSocket;
const host=await join('?create=1');
const info=()=>host.messages.findLast(v=>v.type==='room').room;
const code=info().code,room=env.ROOMS.objects.get('arena:'+code).instance;
const [guest,a,b]=await Promise.all([1,2,3].map(()=>join('?code='+code)));
const send=(ws,type,data={})=>room.webSocketMessage(ws.peer,JSON.stringify({type,...data}));
try{
 await send(host,'seat',{seat:0,fighter:0});await send(guest,'seat',{seat:1,fighter:1});
 await send(a,'watch');await send(b,'watch');
 await send(guest,'rules',{oracle:true});assert(!info().oracle);
 await send(host,'rules',{oracle:true,seconds:120});assert(info().oracle);
 await send(host,'start');await send(guest,'start');room.stopTimer();
 const m=room.match;
 assert(room.running());assert(room.oracle);assert(!m.oracle);
 const frames=n=>{for(let i=0;i<n;i++){oracleFrame(room);m.left--}};
 const vote=(ws,choice,turn=m.oracle.turn)=>send(ws,'oracle',{matchId:room.matchId,turn,choice});
 oracleFrame(room);assert.equal(room.oracle.delay,360);
 m.count=0;frames(359);assert(!m.oracle);frames(1);
 await send(host,'rules',{oracle:false});assert(room.meta.oracle);
 await vote(host,'moon');await vote(guest,'sun');await vote(a,'invalid');await vote(b,'moon',0);
 await send(b,'oracle',{matchId:'old',turn:1,choice:'sun'});
 assert.equal(room.oracle.votes.size,0);
 await vote(a,'sun');await vote(a,'moon');assert.equal(room.oracle.votes.size,1);
 assert.equal(a.messages.at(-1).choice,'moon');
 const [p,q]=m.players;p.damage=9;q.damage=40;
 frames(480);assert(!m.oracle);assert.equal(p.damage,0);assert.equal(q.damage,28);
 frames(1020);await vote(a,'moon');await vote(b,'sun');frames(480);
 assert.equal(q.damage,28);assert.match(m.lastEvent,/拮抗/);
 frames(1020);await vote(b,'moon');await send(b,'zone',{zone:'lounge'});
 await vote(b,'sun');await vote(a,'sun');p.powerMeter=88;q.powerMeter=20;
 frames(480);assert.equal(p.powerMeter,100);assert.equal(q.powerMeter,50);
 assert(!m.oracle);assert.equal(room.oracle.votes.size,0);
 room.finish(0,'test');
 await send(host,'rules',{oracle:false});assert(!info().oracle);
 console.log('PASS oracle: host, spectators only, stale and duplicate votes, ties, leave, caps, opt out')
}finally{room.stopTimer()}
