import assert from 'node:assert/strict';
import worker,{DailyGate,GameRoom} from '../src/worker.mjs';
const RealResponse=globalThis.Response;
globalThis.Response=class extends RealResponse{constructor(body,init){if(init?.status===101){super(null,{status:200});Object.defineProperty(this,'status',{value:101});this.webSocket=init.webSocket}else super(body,init)}};
class WS{constructor(){this.readyState=1;this.messages=[];this.bufferedAmount=0}send(msg){this.peer.messages.push(JSON.parse(msg))}serializeAttachment(a){this.attachment=structuredClone(a)}deserializeAttachment(){return structuredClone(this.attachment)}close(){this.readyState=3;this.peer.readyState=3}}
globalThis.WebSocketPair=class{constructor(){let a=new WS(),b=new WS();a.peer=b;b.peer=a;return {0:a,1:b}}};
class Storage{constructor(){this.m=new Map();this.q=Promise.resolve()}async get(k){return structuredClone(this.m.get(k))}async put(k,v){this.m.set(k,structuredClone(v))}transaction(f){let p=this.q.then(()=>f(this));this.q=p.catch(()=>{});return p}}
class CTX{constructor(){this.storage=new Storage();this.sockets=[];this.ready=Promise.resolve()}blockConcurrencyWhile(f){this.ready=f()}getWebSockets(){return this.sockets.filter(s=>s.readyState===1)}acceptWebSocket(s){this.sockets.push(s)}}
function NS(Cls,env){const objects=new Map();return {objects,idFromName:n=>n,get(n){if(!objects.has(n)){let ctx=new CTX();objects.set(n,{ctx,instance:new Cls(ctx,env)})}return {fetch:async(url,init)=>{let {ctx,instance}=objects.get(n);await ctx.ready;return instance.fetch(url instanceof Request?url:new Request(url,init))}}}}}
const env={PAGES_ORIGIN:'https://daichingale.github.io'};env.GATE=NS(DailyGate,env);env.ROOMS=NS(GameRoom,env);
let checks=0;function pass(n){checks++;console.log('PASS',n)}
function req(q,origin=env.PAGES_ORIGIN){return new Request('https://example.workers.dev/room'+q,{headers:{Upgrade:'websocket',Origin:origin}})}
async function send(r,client,m){await r.webSocketMessage(client.peer,JSON.stringify(m))}
const last=(c,t)=>c.messages.filter(m=>m.type===t).at(-1);
const forbidden=await worker.fetch(req('?create=1','https://evil.example'),env);assert.equal(forbidden.status,403);pass('cross-origin request rejected');
assert.equal((await worker.fetch(req('?code=AAAAAAAAAAAA'),env)).status,404);pass('nonexistent room rejected');
assert.equal((await worker.fetch(req('?code=BAD'),env)).status,400);pass('invalid room code rejected');
const a=(await worker.fetch(req('?create=1'),env)).webSocket;const code=last(a,'room').room.code;assert.match(code,/^[A-F0-9]{12}$/);
const b=(await worker.fetch(req('?code='+code),env)).webSocket,o=(await worker.fetch(req('?code='+code),env)).webSocket;
let record=env.ROOMS.objects.get(code),r=record.instance;assert.equal(last(o,'room').room.count,3);pass('create and join room via Worker routes');
await send(r,o,{type:'profile',avatar:9});await send(r,o,{type:'lobbyMove',x:.73,y:.46});
let member=last(a,'room').room.members.find(v=>v.id===last(o,'welcome').id);assert.equal(member.avatar,9);assert.equal(member.x,.73);assert.equal(member.y,.46);assert.equal(member.seat,-1);
await send(r,o,{type:'profile',avatar:99});await send(r,o,{type:'lobbyMove',x:'bad',y:0});assert.equal(r.members.get(o.peer).avatar,9);assert.equal(r.members.get(o.peer).x,.73);
await send(r,o,{type:'lobbyMove',x:4,y:-9});assert.equal(r.members.get(o.peer).x,.91);assert.equal(r.members.get(o.peer).y,.32);pass('lobby profile and bounded movement broadcast to peers');
await send(r,o,{type:'profile',name:'  観戦者⭐  '});let named=last(a,'room').room.members.find(v=>v.id===member.id);assert.equal(named.label,'観戦者⭐');assert.equal(named.avatar,9);
await send(r,o,{type:'profile',name:'あ'.repeat(30)});assert.equal(r.members.get(o.peer).label,'あ'.repeat(16));
await send(r,o,{type:'profile',name:{bad:true}});assert.equal(r.members.get(o.peer).label,'あ'.repeat(16));
await send(r,o,{type:'profile',name:'  '});assert.match(r.members.get(o.peer).label,/^PLAYER [A-F0-9]{4}$/);
await send(r,o,{type:'profile',name:'観戦者⭐'});await send(r,a,{type:'profile',name:'団長'});pass('Japanese player names broadcast, bounded, resettable and independent of avatars');
assert.equal(last(a,'room').room.hostId,last(a,'welcome').id);
await send(r,b,{type:'rules',stocks:5,seconds:60,stage:2});assert.equal(r.meta.stocks,3);assert.equal(r.meta.stage,0);
await send(r,a,{type:'rules',stocks:2,seconds:60,stage:1});assert.equal(last(o,'room').room.stocks,2);assert.equal(last(o,'room').room.seconds,60);
await send(r,b,{type:'bot',seat:1,action:'add',fighter:2});assert.equal(r.seats[1],null);
await send(r,a,{type:'bot',seat:1,action:'add',fighter:2,level:3});assert.equal(last(o,'room').room.seats[1].bot,true);assert.equal(last(o,'room').room.count,4);assert.equal(r.seats[1].level,3);
await send(r,b,{type:'bot',seat:1,action:'remove'});assert(r.seats[1].bot);
await send(r,a,{type:'bot',seat:1,action:'remove'});assert.equal(r.seats[1],null);pass('host-only rules and CPU seat management');
await send(r,o,{type:'chat',text:'👏👏👏'});assert.equal(last(a,'chat').text,'👏👏👏');const chatCount=a.messages.filter(v=>v.type==='chat').length;await send(r,o,{type:'chat',text:'spam'});assert.equal(a.messages.filter(v=>v.type==='chat').length,chatCount);r.members.get(o.peer).lastChat=0;await send(r,o,{type:'chat',text:'語'.repeat(100)});assert.equal(last(b,'chat').text.length,80);pass('room chat broadcast and rate / length limits');
await send(r,a,{type:'seat',seat:0,fighter:7});await send(r,a,{type:'watch',x:.8,y:.7});assert.equal(r.seats[0],null);assert.equal(r.members.get(a.peer).x,.8);assert.equal(r.members.get(a.peer).y,.7);pass('direct ring-to-floor movement');
await send(r,a,{type:'seat',seat:0,fighter:7});await send(r,b,{type:'seat',seat:1,fighter:9});await send(r,o,{type:'seat',seat:0,fighter:0});assert.match(last(o,'error').message,/使用中/);
assert.equal(last(o,'room').room.seats[0].label,'団長');let seated=r.members.get(a.peer),before=[seated.x,seated.y];await send(r,a,{type:'lobbyMove',x:.91,y:.92});assert.deepEqual([seated.x,seated.y],before);pass('seated players cannot move in audience area');
await send(r,o,{type:'start'});assert.match(last(o,'error').message,/2人/);assert.equal(r.match,null);pass('seat conflict and spectator start rejection');
await send(r,a,{type:'zone',zone:'lounge',x:.55,y:.7});await send(r,o,{type:'seat',seat:0,fighter:0});await send(r,a,{type:'start'});assert.equal(r.match,null);assert.match(last(a,'error').message,/対戦者/);await send(r,o,{type:'watch'});await send(r,a,{type:'seat',seat:0,fighter:7});pass('room host in lounge cannot start on behalf of ring players');
await send(r,a,{type:'stage',stage:2});assert.equal(last(o,'room').room.stage,2);
await send(r,b,{type:'start'});assert.equal(r.running(),true);assert.equal(r.match.left,3600);assert.equal(r.match.s.names[0],'団長');await send(r,a,{type:'watch',x:.6,y:.8});assert.equal(r.running(),true);assert.equal(r.match.players[0].lives,2);assert.equal(last(o,'snapshot').match.players[0].f.name,'AMA');r.stopTimer();r.match.count=0;
await send(r,a,{type:'profile',name:'変更不可'});assert.equal(r.seats[0].label,'団長');await send(r,o,{type:'profile',avatar:0});await send(r,o,{type:'lobbyMove',x:.2,y:.8});assert.equal(r.members.get(o.peer).avatar,9);assert.equal(r.members.get(o.peer).x,.91);pass('no lobby updates during match');
r.members.get(o.peer).lastChat=0;await send(r,o,{type:'chat',text:'観戦中'});assert.equal(last(a,'chat').text,'観戦中');await send(r,a,{type:'chat',text:'対戦中の送信は不可'});assert.equal(last(o,'chat').text,'観戦中');pass('spectators may comment during match but players cannot');
await send(r,o,{type:'input',input:{jump:true,x:1}});assert.equal(r.members.get(o.peer).input.jump,false);
await send(r,b,{type:'input',input:{jump:true,pulses:['jump']}});assert.equal(r.members.get(b.peer).input.jump,true);
r.last=Date.now()-100;r.tick();assert(r.match.frame>0);assert(last(o,'snapshot').match.frame>0);pass('authoritative simulation and spectator read-only snapshots');
let late=(await worker.fetch(req('?code='+code),env)).webSocket;assert.equal(last(late,'snapshot').matchId,last(o,'snapshot').matchId);pass('late spectator receives current match');
await send(r,late,{type:'zone',zone:'lounge',x:.8,y:.5});assert.equal(last(a,'room').room.members.find(v=>v.id===last(late,'welcome').id).zone,'lounge');let snapshots=late.messages.filter(v=>v.type==='snapshot').length;await send(r,late,{type:'lobbyMove',x:.3,y:.8});assert.equal(r.members.get(late.peer).x,.3);r.last=Date.now()-100;r.tick();assert.equal(late.messages.filter(v=>v.type==='snapshot').length,snapshots);await send(r,late,{type:'chat',text:'ラウンジで交流'});assert.equal(last(a,'chat').text,'ラウンジで交流');await send(r,late,{type:'zone',zone:'practice'});assert.equal(r.members.get(late.peer).zone,'practice');r.last=Date.now()-100;r.tick();assert.equal(late.messages.filter(v=>v.type==='snapshot').length,snapshots);await send(r,late,{type:'zone',zone:'watch'});assert(late.messages.filter(v=>v.type==='snapshot').length>snapshots);await send(r,late,{type:'zone',zone:'practice'});pass('lounge and private practice avoid live snapshots, chat and rejoin watch remain available');
await send(r,b,{type:'watch'});assert.equal(last(a,'snapshot').match.winner,0);assert.equal(last(o,'room').room.running,false);assert.equal(r.timer,null);assert.equal(last(o,'room').room.seats[0].wins,1);assert.equal(last(o,'room').room.seats[0].streak,1);pass('forfeit stops active timer and records win once');
record.instance=new GameRoom(record.ctx,env);await record.ctx.ready;r=record.instance;assert.equal(r.seats[0].fighter,7);assert.equal(r.seats[1],null);assert.equal(r.meta.stage,2);assert.equal(r.members.size,4);assert.equal(r.members.get(late.peer).zone,'practice');assert.equal(r.members.get(o.peer).avatar,9);assert.equal(r.members.get(o.peer).x,.91);assert.equal(r.members.get(o.peer).label,'観戦者⭐');assert.equal(r.seats[0].label,'団長');pass('hibernation restores seats and room metadata');
assert.equal(r.seats[0].wins,1);assert.equal(r.seats[0].streak,1);await send(r,a,{type:'bot',seat:1,action:'add',fighter:9,level:3});
record.instance=new GameRoom(record.ctx,env);await record.ctx.ready;r=record.instance;assert.equal(r.seats[1].bot,true);assert.equal(r.seats[1].fighter,9);assert.equal(r.hostId,last(a,'welcome').id);
await send(r,a,{type:'start'});r.stopTimer();r.match.count=0;const bot=r.match.players[1];let initial=bot.x;for(let i=0;i<30&&r.running();i++){r.last=Date.now()-100;r.tick()}assert(r.match.frame>0);assert(bot.x!==initial||bot.attack||bot.stats.hits>0);r.finish(0,'テスト終了');r.recordResult();assert.equal(r.seats[0].wins,2);assert.equal(r.seats[0].streak,2);assert.equal(r.seats[1].streak,0);pass('real CPU input, hibernation, streaks and idempotent result recording');await send(r,a,{type:'bot',seat:1,action:'remove'});
await send(r,b,{type:'seat',seat:1,fighter:9});let grant=env.GATE.get('daily-utc');for(let i=0;i<28;i++)assert((await grant.fetch('https://internal/match',{method:'POST'})).ok);
await send(r,a,{type:'start'});assert.match(last(a,'error').message,/無料対戦枠/);assert.equal(r.timer,null);pass('global daily match cap refuses further starts');
for(let i=0;i<17;i++){const res=await worker.fetch(req('?code='+code),env);if(i<16)assert.equal(res.status,101);else assert.equal(res.status,429)}pass('20 member maximum');
for(let i=0;i<39;i++)assert((await grant.fetch('https://internal/create',{method:'POST'})).ok);assert.equal((await worker.fetch(req('?create=1'),env)).status,429);pass('global room create cap');
r.webSocketClose(a.peer,1000,'test');assert.equal(r.hostId,last(b,'welcome').id);await send(r,b,{type:'rules',stocks:5,seconds:120});assert.equal(r.meta.stocks,5);pass('owner transfer preserves settings authority');
console.log(JSON.stringify({passed:checks,backend:'local Durable Object API harness (not deployed)'}));
