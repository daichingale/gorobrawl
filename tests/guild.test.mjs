import assert from 'node:assert/strict';
import worker,{DailyGate,GameRoom} from '../src/worker.mjs';
import {accountId,accountStub} from '../src/profile.mjs';
import {NS} from './room-harness.mjs';

const env={PAGES_ORIGIN:'https://game.test'};env.GATE=NS(DailyGate,env);env.ROOMS=NS(GameRoom,env);
const path=edition=>edition==='ness'?'https://brawl.internal/ness/account':'https://game.test/'+(edition==='arena'?'arena/':'')+'account';
async function call(edition,action,values={},origin=env.PAGES_ORIGIN){
 const req=new Request(path(edition),{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({action,...values})});
 const res=await worker.fetch(req,env);return {status:res.status,data:await res.json()}
}
async function create(edition,name){const r=await call(edition,'create',{name});assert.equal(r.status,200);return r.data.key}
async function perform(edition,key,op,values={},status=200){
 const r=await call(edition,'guild',{key,op,...values});assert.equal(r.status,status,JSON.stringify(r.data));return r.data
}
const prefix=edition=>edition==='goro'?'':edition+':';
for(const edition of ['arena','goro','ness']){
 const [a,b,c]=await Promise.all(['団長','騎士','旅人'].map(n=>create(edition,n)));
 const proof=key=>accountId(key).then(id=>accountStub(env,prefix(edition)+id));
 const award=async(key,i,cpu=false)=>(await proof(key)).fetch('https://internal/account/match',{method:'POST',body:JSON.stringify({id:'test-'+i,arena:edition==='arena',cpu,win:false,stats:{},fighter:0,stage:0})});
 await award(a,0); // Existing battle counts must not be credited on joining.
 const before=(await call(edition,'get',{key:a})).data;
 await perform(edition,'a'.repeat(64),'get',{},403);
 assert.equal((await call(edition,'guildProof',{key:a})).status,400);
 assert.equal((await call(edition,'guild',{key:a,op:'forget'})).status,400);
 assert.equal((await call(edition,'guild',{key:a,op:'get'},'https://evil.test')).status,403);
 assert.deepEqual(await perform(edition,a,'get'),{guild:null});
 let va=await perform(edition,a,'create',{name:'暁の騎士団',color:'gold'});
 const guild=va.guild.id,code=va.guild.code;
 assert.equal(va.unreported,0);assert.equal(va.guild.members.length,1);
 assert.match(code,/^[A-F0-9]{12}$/);
 assert(!JSON.stringify(va).includes(await accountId(a)));
 assert(!JSON.stringify(va).includes(a));
 await perform(edition,a,'create',{name:'違う団',color:'gold'},409);
 const joins=await Promise.all([1,2].map(()=>call(edition,'guild',{key:b,op:'join',code})));
 assert.deepEqual(joins.map(x=>x.status).sort(),[200,409]);
 let vb=joins.find(x=>x.status===200).data;
 await perform(edition,c,'join',{code:'BAD'},404);
 await perform(edition,b,'edit',{guild,name:'偽',color:'red'},403);
 await perform(edition,b,'kick',{guild,member:va.me},403);
 await perform(edition,a,'kick',{guild:'another',member:vb.me},409);
 await award(a,1);await award(a,1);await award(a,2,true);await award(b,1);
 const reports=await Promise.all([perform(edition,a,'report',{guild,matches:99999}),perform(edition,b,'report',{guild}),perform(edition,a,'report',{guild})]);
 va=await perform(edition,a,'get');assert.equal(va.guild.total,2);assert.equal(va.guild.members.find(m=>m.id===va.me).contribution,1);assert.equal(va.unreported,0);
 // Reload the same storage through a fresh instance to exercise durable membership.
 const record=env.GATE.objects.get('guild-directory:'+edition);
 record.instance=new DailyGate(record.ctx,env);assert.equal((await perform(edition,b,'get')).guild.id,guild);
 va=await perform(edition,a,'edit',{guild,name:'夜明け',color:'blue'});assert.equal(va.guild.name,'夜明け');
 va=await perform(edition,a,'rotate',{guild});assert.notEqual(va.guild.code,code);
 await perform(edition,c,'join',{code},404);
 const priorCode=va.guild.code;
 await perform(edition,a,'kick',{guild,member:vb.me});
 assert.deepEqual(await perform(edition,b,'get'),{guild:null});
 await perform(edition,b,'join',{code:priorCode},404);
 va=await perform(edition,a,'get');const next=await perform(edition,c,'join',{code:va.guild.code});
 await perform(edition,a,'transfer',{guild,member:next.me});
 await perform(edition,a,'rotate',{guild},403);
 await perform(edition,c,'leave',{guild});
 va=await perform(edition,a,'get');assert.equal(va.guild.members.length,1);assert(va.guild.members[0].leader);
 await perform(edition,a,'leave',{guild});await perform(edition,c,'join',{code:va.guild.code},404);
 const restored=(await call(edition,'get',{key:a})).data;
 assert.deepEqual(restored.unlocked,before.unlocked);assert.equal(restored.stats.matches,before.stats.matches+1);
 if(edition==='ness'){
  va=await perform(edition,a,'create',{name:'再結成',color:'silver'});
  await perform(edition,c,'join',{code:va.guild.code});
  assert.equal((await call(edition,'delete',{key:a})).status,200);
  const pc=await perform(edition,c,'get');assert.equal(pc.guild.members.length,1);assert(pc.guild.members[0].leader);
 }
 console.log('PASS guild auth, concurrency, proof, permissions, persistence, invites and removal',edition)
}
// Invite namespaces do not leak membership or codes across editions.
const goro=await create('goro','同名'),arena=await create('arena','同名');
const vg=await perform('goro',goro,'create',{name:'同じ名前',color:'green'});
await perform('arena',arena,'join',{code:vg.guild.code},404);
const beforeRoom=await worker.fetch(new Request('https://game.test/arena/room?create=1',{headers:{Upgrade:'websocket',Origin:'https://game.test'}}),env);
assert.equal(beforeRoom.status,101);
assert(!JSON.stringify(beforeRoom.webSocket.messages).includes(vg.guild.id));
console.log('PASS guild edition isolation and no room data');
// Exercise the actual room result path and the membership cap with concurrent joins.
const captain=await create('arena','団長'),knight=await create('arena','団員');
const first=await perform('arena',captain,'create',{name:'実戦',color:'red'});
await perform('arena',knight,'join',{code:first.guild.code});
const war=await perform('arena',captain,'map',{guild:first.guild.id});
await perform('arena',captain,'enlist',{guild:first.guild.id,season:war.war.season});
const roomCode=beforeRoom.webSocket.messages.find(m=>m.type==='room').room.code;
const peer=(await worker.fetch(new Request('https://game.test/arena/room?code='+roomCode,{headers:{Upgrade:'websocket',Origin:'https://game.test'}}),env)).webSocket;
const room=env.ROOMS.objects.get('arena:'+roomCode).instance;
for(const [i,ws,key] of [[0,beforeRoom.webSocket,captain],[1,peer,knight]]){
 const send=(type,values={})=>room.webSocketMessage(ws.peer,JSON.stringify({type,...values}));
 await send('account',{key});await send('seat',{seat:i,fighter:i})
}
for(const ws of [beforeRoom.webSocket,peer])await room.webSocketMessage(ws.peer,JSON.stringify({type:'start'}));
assert(room.running());room.stopTimer();room.match.frame=180;room.finish(0,'決着');
for(let i=0;i<100;i++){
 const member=await perform('arena',captain,'get');if(member.unreported===1)break;
 if(i===99)assert.fail('Room result was not recorded');
 await new Promise(r=>setTimeout(r,5))
}
assert.equal((await perform('arena',captain,'report',{guild:first.guild.id})).guild.total,1);
assert.equal((await perform('arena',knight,'report',{guild:first.guild.id})).guild.total,2);
const won=await perform('arena',captain,'map',{guild:first.guild.id});
assert.equal(won.war.orders,1);
const taken=await perform('arena',captain,'march',{guild:first.guild.id,season:won.war.season,site:3,rev:0});
assert.equal(taken.war.sites[3].owner,first.guild.id);
assert.equal(taken.war.orders,0);
const applicants=await Promise.all(Array.from({length:15},(_,i)=>create('arena','参加者'+i)));
const results=await Promise.all(applicants.map(key=>call('arena','guild',{key,op:'join',code:first.guild.code})));
assert.equal(results.filter(r=>r.status===200).length,14);assert.equal(results.filter(r=>r.status===409).length,1);
assert.equal((await perform('arena',captain,'get')).guild.members.length,16);
console.log('PASS guild actual room result and concurrent 16-member capacity');
