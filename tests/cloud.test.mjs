import assert from 'node:assert/strict';
import {FIGHTERS} from "../src/engine.mjs";
import worker,{DailyGate,GameRoom,RaidRoom} from '../src/worker.mjs';
import release from '../package.json' with {type:'json'};
import {NS,CTX,WS,Storage} from './room-harness.mjs';
const env={PAGES_ORIGIN:'https://daichingale.github.io'};env.GATE=NS(DailyGate,env);env.ROOMS=NS(GameRoom,env);
let checks=0;function pass(n){checks++;console.log('PASS',n)}
function req(q,origin=env.PAGES_ORIGIN){return new Request('https://example.workers.dev/room'+q,{headers:{Upgrade:'websocket',Origin:origin}})}
async function send(r,client,m){await r.webSocketMessage(client.peer,JSON.stringify(m))}
const last=(c,t)=>c.messages.filter(m=>m.type===t).at(-1);
const health=await worker.fetch(new Request('https://example.workers.dev/health'),env);
assert.equal((await health.json()).version,release.version);pass('health reports deployed package version');
const forbidden=await worker.fetch(req('?create=1','https://evil.example'),env);assert.equal(forbidden.status,403);pass('cross-origin request rejected');
assert.equal((await worker.fetch(req('?code=AAAAAAAAAAAA'),env)).status,404);pass('nonexistent room rejected');
assert.equal((await worker.fetch(req('?code=BAD'),env)).status,400);pass('invalid room code rejected');
async function profile(action,body={},origin=env.PAGES_ORIGIN){let res=await worker.fetch(new Request('https://example.workers.dev/account',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({action,...body})}),env);return {status:res.status,data:await res.json()}}
let denied=await profile('create',{name:'test'},'https://evil.example');assert.equal(denied.status,403);
const accountRequest=body=>new Request('https://example.workers.dev/account',{
 method:'POST',duplex:'half',headers:{Origin:env.PAGES_ORIGIN,'Content-Type':'application/json'},body
});
const noOrigin=new Request('https://example.workers.dev/account',{method:'POST',body:'{}'});
assert.equal((await worker.fetch(noOrigin,{...env,PAGES_ORIGIN:null})).status,403);
const split=new TextEncoder().encode(JSON.stringify({action:'get',key:'0'.repeat(64),note:'あ'.repeat(1800)}));
const chunked=new ReadableStream({start(c){c.enqueue(split.slice(0,-3));c.enqueue(split.slice(-3));c.close()}});
const missing=await worker.fetch(accountRequest(chunked),env);
assert.equal(missing.status,404);assert.equal(missing.headers.get('Cache-Control'),'no-store');
let cancelled=false;
const oversized=new ReadableStream({pull(c){c.enqueue(new Uint8Array(2100))},cancel(){cancelled=true}});
const tooLarge=await worker.fetch(accountRequest(oversized),env);
assert.equal(tooLarge.status,413);assert.equal(tooLarge.headers.get('X-Content-Type-Options'),'nosniff');
assert(cancelled);pass('account requests accept split Japanese text and stop reading above the size budget');
let account=await profile('create',{name:'実績テスト'});assert.equal(account.status,200);let key=account.data.key;assert.match(key,/^[a-f0-9]{64}$/);assert(account.data.achievements.length>=60);
assert(account.data.achievements.length>=323);assert.equal(new Set(account.data.achievements.map(a=>a.id)).size,account.data.achievements.length);assert.equal(account.data.achievements.find(a=>a.id==='fighter-25-1').title,'？？？の称号');
assert.equal((await profile('get',{key:'0'.repeat(64)})).status,404);assert.equal((await profile('title',{key,title:'wins-1'})).status,403);assert.equal((await profile('unlock',{key,fighter:16})).status,403);
let event=crypto.randomUUID();assert.equal((await profile('practice',{key,ko:72,event})).data.stats.totalKo,72);assert.equal((await profile('practice',{key,ko:72,event})).data.stats.totalKo,72);assert.equal((await profile('practice',{key,ko:101,event:crypto.randomUUID()})).status,400);
const recordTrial=async(key,kind,counters,event=crypto.randomUUID(),points)=>profile('points',{key,kind,counters,event,points});
assert.equal((await profile('unlock',{key,fighter:16})).status,403);
await recordTrial(key,'training',{hits:10});
assert.equal((await profile('unlock',{key,fighter:16})).status,200);assert.equal((await profile('title',{key,title:'total-25'})).status,200);let restored=await profile('get',{key});assert.equal(restored.data.titleName,'磨かれた拳');assert.deepEqual(restored.data.unlocked,[16]);assert.equal(restored.data.key,undefined);pass('persistent profiles, key authentication, locked titles and challenges, idempotent practice');
const oldAccount=await profile('get',{key});assert(oldAccount.data.achievements.every(a=>a.lore&&a.desc));
assert.equal((await profile('comment',{key})).status,400);
const internal=env.GATE.get('account:'+await (await import('../src/profile.mjs')).accountId(key));
const postInternal=(action,body)=>internal.fetch('https://internal/account/'+action,{method:'POST',body:JSON.stringify(body)}).then(r=>r.json());
let pstats=await postInternal('match',{id:'loss-1',win:false,loss:true,cpu:false,stats:{}});assert.equal(pstats.stats.losses,1);assert(pstats.achievements.find(a=>a.id==='loss-1').unlocked);
pstats=await postInternal('match',{id:'draw-1',win:false,loss:false,cpu:false,stats:{}});assert.equal(pstats.stats.losses,1);
pstats=await postInternal('match',{id:'cpu-1',win:false,loss:true,cpu:true,stats:{}});assert.equal(pstats.stats.losses,2);assert.equal(pstats.stats.cpuMatches,1);assert(pstats.achievements.find(a=>a.id==='cpuplay-1').unlocked);
pass('new lore and loss/participation titles exclude draws and support CPU'); 
const exploratory=await profile('create',{name:'探索者'}),ek=exploratory.data.key;assert.equal(exploratory.data.achievements.find(a=>a.id==='fighter-25-1').title,'？？？の称号');
const athleticEvent=crypto.randomUUID();let er=await profile('athletic',{key:ek,event:athleticEvent});assert.equal(er.data.stats.athletic,1);assert.equal((await profile('athletic',{key:ek,event:athleticEvent})).data.stats.athletic,1);assert.equal((await profile('unlock',{key:ek,fighter:25})).status,403);
await recordTrial(ek,'training',{combo:4});
assert.equal((await profile('unlock',{key:ek,fighter:25})).status,200);assert.equal((await profile('unlock',{key:ek,fighter:26})).status,403);assert.equal((await profile('get',{key:ek})).data.achievements.find(a=>a.id==='fighter-25-1').title,'九命の黒猫');
assert.equal((await profile('title',{key:ek,title:'course-1'})).data.titleName,'屋根を蹴る者');assert.equal((await profile('title',{key:ek,title:'course-2'})).status,403);
const estub=env.GATE.get('account:'+await (await import('../src/profile.mjs')).accountId(ek));const ep=env.GATE.objects.get('account:'+await (await import('../src/profile.mjs')).accountId(ek));for(let i=0;i<25;i++){let old=await ep.ctx.storage.get('profile');old.lastCommentAt=0;await ep.ctx.storage.put('profile',old);await estub.fetch('https://internal/account/comment',{method:'POST',body:JSON.stringify({like:true})})}
assert.equal((await profile('get',{key:ek})).data.stats.likes,25);assert.equal((await profile('unlock',{key:ek,fighter:28})).status,403);
await recordTrial(ek,'course',{targets:7});
assert.equal((await profile('unlock',{key:ek,fighter:28})).status,200);
const pointsId=crypto.randomUUID();
for(let i=0;i<2;i++)assert.equal((await recordTrial(ek,'battle',{ko:2,damage:200},pointsId,9999999)).data.stats.battlePoints,11000);
assert.equal((await profile('unlock',{key:ek,fighter:43})).status,200);
assert.equal((await profile('unlock',{key:ek,fighter:42})).status,403);
await recordTrial(ek,'story',{stage:1},undefined,6000);
assert.equal((await profile('unlock',{key:ek,fighter:42})).status,200);
pass('session goals, battle score deduplication, story points and hidden titles');
const expansion=await profile('create',{name:'十影テスト'}),xk=expansion.data.key;
assert.equal(expansion.data.achievements.find(a=>a.id==='fighter-17-1').title,'？？？の称号');
assert.equal((await profile('unlock',{key:xk,fighter:17})).status,403);
await profile('practice',{key:xk,ko:80,event:crypto.randomUUID()});
await recordTrial(xk,'training',{ko:1,combo:4,hits:25});
await recordTrial(xk,'course',{course0:1});
await recordTrial(xk,'course',{course1:1});
await recordTrial(xk,'course',{targets:7});
await recordTrial(xk,'battle',{combo:5,hits:20});
for(const id of [25,26,27,28,29,30,31,32,16,17])assert.equal((await profile('unlock',{key:xk,fighter:id})).status,200);
const ten=await profile('get',{key:xk});assert.equal(ten.data.unlocked.length,10);assert(ten.data.achievements.find(a=>a.id==='unlock-10').unlocked);assert.equal(ten.data.achievements.find(a=>a.id==='fighter-17-1').title,'緋色の契約者');pass('ten hidden fighters unlock and preserve title catalog');
const a=(await worker.fetch(req('?create=1'),env)).webSocket;const code=last(a,'room').room.code;assert.match(code,/^[A-F0-9]{12}$/);
const b=(await worker.fetch(req('?code='+code),env)).webSocket,o=(await worker.fetch(req('?code='+code),env)).webSocket;
let record=env.ROOMS.objects.get(code),r=record.instance;assert.equal(last(o,'room').room.count,3);pass('create and join room via Worker routes');
await send(r,o,{type:'seat',seat:0,fighter:16});assert.equal(r.seats[0],null);assert.match(last(o,'error').message,/未解放/);
await send(r,o,{type:'account',key});assert.equal(last(o,'account').profile.titleName,'磨かれた拳');assert.equal(last(a,'room').room.members.find(v=>v.id===last(o,'welcome').id).title,'磨かれた拳');assert(!JSON.stringify(last(a,'room')).includes(key));
await send(r,o,{type:'chat',text:'語録！'});let chatProfile=await profile('get',{key});assert.equal(chatProfile.data.stats.comments,1);assert(chatProfile.data.achievements.find(a=>a.id==='talk-1').unlocked);
r.members.get(o.peer).lastChat=0;await send(r,o,{type:'chat',text:'語録！'});assert.equal((await profile('get',{key})).data.stats.comments,1);pass('authenticated comments unlock titles with award cooldown');
await send(r,o,{type:'seat',seat:0,fighter:16});assert.equal(r.seats[0].fighter,16);await send(r,o,{type:'watch'});await send(r,o,{type:'account',key:null});assert.equal(r.members.get(o.peer).title,'');pass('account-authenticated hidden seat and public title, no credential leakage');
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
await send(r,b,{type:'rules',stocks:5,seconds:60,stage:2});assert.equal(r.meta.stocks,3);assert.equal(r.meta.stage,-1);
for(let n=1;n<=9;n++){
 await send(r,a,{type:'rules',stocks:n,seconds:60*(n+1)});
 assert.equal(last(o,'room').room.stocks,n);
 assert.equal(last(o,'room').room.seconds,60*(n+1));
}
for(const bad of [0,-1,1.5,10,99,'3',null]){
 await send(r,a,{type:'rules',stocks:bad,seconds:bad});
 assert.equal(r.meta.stocks,9);assert.equal(r.meta.seconds,600)
}
await send(r,a,{type:'rules',stage:5});assert.equal(r.meta.stage,5);await send(r,a,{type:'rules',stage:10});assert.equal(r.meta.stage,10);for(const stage of [11,12,13,14]){await send(r,a,{type:'rules',stage});assert.equal(r.meta.stage,stage)}await send(r,a,{type:'rules',stage:15});assert.equal(r.meta.stage,14);await send(r,a,{type:'rules',stage:-1});assert.equal(r.meta.stage,-1);await send(r,a,{type:'rules',stocks:2,seconds:60,stage:1});assert.equal(last(o,'room').room.stocks,2);assert.equal(last(o,'room').room.seconds,60);
assert.equal(last(a,'room').room.gimmicks,true);
await send(r,b,{type:'rules',gimmicks:false});assert.equal(r.meta.gimmicks,true);
await send(r,a,{type:'rules',gimmicks:false});assert.equal(last(o,'room').room.gimmicks,false);
await send(r,a,{type:'rules',gimmicks:'true'});assert.equal(r.meta.gimmicks,false);
await send(r,a,{type:'rules',gimmicks:true});assert.equal(last(o,'room').room.gimmicks,true);pass('host-only boolean stage gimmick setting is broadcast');
await send(r,b,{type:'bot',seat:1,action:'add',fighter:2});assert.equal(r.seats[1],null);
await send(r,a,{type:'bot',seat:1,action:'add',fighter:2,level:3});assert.equal(last(o,'room').room.seats[1].bot,true);assert.equal(last(o,'room').room.count,4);assert.equal(r.seats[1].level,4);
await send(r,b,{type:'bot',seat:1,action:'remove'});assert(r.seats[1].bot);
await send(r,a,{type:'bot',seat:1,action:'remove'});assert.equal(r.seats[1],null);pass('host-only rules and CPU seat management');
for(const [level,levelVersion,expected] of [[2,2,2],[3,2,3],[4,2,4],[2,undefined,3],[3,undefined,4],[99,2,2]]){await send(r,a,{type:'bot',seat:1,action:'add',fighter:2,level,levelVersion});assert.equal(r.seats[1].level,expected);assert.equal(last(o,'room').room.seats[1].level,expected);await send(r,a,{type:'bot',seat:1,action:'remove'})}
const saved=new CTX();await saved.storage.put('meta',{bots:[{seat:1,bot:true,level:2}]});let restoredRoom=new GameRoom(saved,env);await saved.ready;assert.equal(restoredRoom.seats[1].level,3);await restoredRoom.saveMeta();restoredRoom=new GameRoom(saved,env);await saved.ready;assert.equal(restoredRoom.seats[1].level,3);pass('four CPU levels, legacy client and stored bot migration');
r.members.get(o.peer).lastChat=0;await send(r,o,{type:'chat',text:'👏👏👏'});assert.equal(last(a,'chat').text,'👏👏👏');const chatCount=a.messages.filter(v=>v.type==='chat').length;await send(r,o,{type:'chat',text:'spam'});assert.equal(a.messages.filter(v=>v.type==='chat').length,chatCount);r.members.get(o.peer).lastChat=Date.now()-400;await send(r,o,{type:'chat',text:'語'.repeat(120)});assert.equal(last(b,'chat').text.length,100);pass('room chat broadcast and rate / length limits');
await send(r,a,{type:'seat',seat:0,fighter:7});await send(r,a,{type:'watch',x:.8,y:.7});assert.equal(r.seats[0],null);assert.equal(r.members.get(a.peer).x,.8);assert.equal(r.members.get(a.peer).y,.7);pass('direct ring-to-floor movement');
await send(r,a,{type:'seat',seat:0,fighter:7});await send(r,b,{type:'seat',seat:1,fighter:9});await send(r,o,{type:'seat',seat:0,fighter:0});assert.match(last(o,'error').message,/使用中/);
assert.equal(last(o,'room').room.seats[0].label,'団長');let seated=r.members.get(a.peer),before=[seated.x,seated.y];await send(r,a,{type:'lobbyMove',x:.91,y:.92});assert.deepEqual([seated.x,seated.y],before);pass('seated players cannot move in audience area');
await send(r,o,{type:'start'});assert.match(last(o,'error').message,/2人/);assert.equal(r.match,null);pass('seat conflict and spectator start rejection');
await send(r,a,{type:'zone',zone:'lounge',x:.55,y:.7});await send(r,o,{type:'seat',seat:0,fighter:0});await send(r,a,{type:'start'});assert.equal(r.match,null);assert.match(last(a,'error').message,/対戦者/);await send(r,o,{type:'watch'});await send(r,a,{type:'seat',seat:0,fighter:7});pass('room host in lounge cannot start on behalf of ring players');
await send(r,a,{type:'stage',stage:2});assert.equal(last(o,'room').room.stage,2);
await send(r,b,{type:'start'});assert.equal(r.match.s.stage,2);assert.equal(r.running(),true);assert.equal(r.match.left,3600);assert.equal(r.match.s.names[0],'団長');await send(r,a,{type:'watch',x:.6,y:.8});assert.equal(r.running(),true);assert.equal(r.match.players[0].lives,2);assert.equal(last(o,'snapshot').match.players[0].f.name,'AMA');r.stopTimer();r.match.count=0;
await send(r,a,{type:'profile',name:'変更不可'});assert.equal(r.seats[0].label,'団長');await send(r,o,{type:'profile',avatar:0});await send(r,o,{type:'lobbyMove',x:.2,y:.8});assert.equal(r.members.get(o.peer).avatar,9);assert.equal(r.members.get(o.peer).x,.91);pass('no lobby updates during match');
r.members.get(o.peer).lastChat=0;await send(r,o,{type:'chat',text:'観戦中'});assert.equal(last(a,'chat').text,'観戦中');await send(r,a,{type:'chat',text:'対戦中の送信は不可'});assert.equal(last(o,'chat').text,'観戦中');pass('spectators may comment during match but players cannot');
await send(r,o,{type:'input',input:{jump:true,x:1}});assert.equal(r.members.get(o.peer).input.jump,false);
await send(r,b,{type:'input',input:{jump:true,pulses:['jump']}});assert.equal(r.members.get(b.peer).input.jump,true);
r.last=Date.now()-100;r.tick();assert(r.match.frame>0);assert(last(o,'snapshot').match.frame>0);pass('authoritative simulation and spectator read-only snapshots');
assert.equal(r.match.s.gimmicks,true);r.match.frame=299;r.last=Date.now()-100;r.tick();r.snapshot();
assert(r.match.stage.platforms[1].disabled&&r.match.stage.platforms[2].disabled);
assert.deepEqual(last(a,'snapshot').match.stage.platforms,last(o,'snapshot').match.stage.platforms);assert.equal(last(o,'snapshot').match.stage.platforms[1].disabled,true);
await send(r,a,{type:'rules',gimmicks:false});assert.equal(r.meta.gimmicks,true);pass('authoritative vanishing-platform snapshot shared with spectator, rules locked during fight');

let late=(await worker.fetch(req('?code='+code),env)).webSocket;assert.equal(last(late,'snapshot').matchId,last(o,'snapshot').matchId);pass('late spectator receives current match');
await send(r,late,{type:'zone',zone:'lounge',x:.8,y:.5});assert.equal(last(a,'room').room.members.find(v=>v.id===last(late,'welcome').id).zone,'lounge');let snapshots=late.messages.filter(v=>v.type==='snapshot').length;await send(r,late,{type:'lobbyMove',x:.3,y:.8});assert.equal(r.members.get(late.peer).x,.3);r.last=Date.now()-100;r.tick();assert.equal(late.messages.filter(v=>v.type==='snapshot').length,snapshots);await send(r,late,{type:'chat',text:'ラウンジで交流'});assert.equal(last(a,'chat').text,'ラウンジで交流');await send(r,late,{type:'zone',zone:'practice'});assert.equal(r.members.get(late.peer).zone,'practice');r.last=Date.now()-100;r.tick();assert.equal(late.messages.filter(v=>v.type==='snapshot').length,snapshots);await send(r,late,{type:'zone',zone:'watch'});assert(late.messages.filter(v=>v.type==='snapshot').length>snapshots);await send(r,late,{type:'zone',zone:'practice'});pass('lounge and private practice avoid live snapshots, chat and rejoin watch remain available');
await send(r,b,{type:'watch'});assert.equal(last(a,'snapshot').match.winner,0);assert.equal(last(o,'room').room.running,false);assert.equal(r.timer,null);assert.equal(last(o,'room').room.seats[0].wins,1);assert.equal(last(o,'room').room.seats[0].streak,1);pass('forfeit stops active timer and records win once');
record.instance=new GameRoom(record.ctx,env);await record.ctx.ready;r=record.instance;assert.equal(r.seats[0].fighter,7);assert.equal(r.seats[1],null);assert.equal(r.meta.stage,2);assert.equal(r.members.size,4);assert.equal(r.members.get(late.peer).zone,'practice');assert.equal(r.members.get(o.peer).avatar,9);assert.equal(r.members.get(o.peer).x,.91);assert.equal(r.members.get(o.peer).label,'観戦者⭐');assert.equal(r.seats[0].label,'団長');pass('hibernation restores seats and room metadata');
assert.equal(r.seats[0].wins,1);assert.equal(r.seats[0].streak,1);await send(r,a,{type:'account',key});await send(r,a,{type:'bot',seat:1,action:'add',fighter:9,level:3});
record.instance=new GameRoom(record.ctx,env);await record.ctx.ready;r=record.instance;assert.equal(r.seats[1].bot,true);assert.equal(r.seats[1].fighter,9);assert.equal(r.hostId,last(a,'welcome').id);
await send(r,a,{type:'stage',stage:-1,stagePool:[10,10,999]});await send(r,a,{type:'start'});assert.equal(r.match.s.stage,10);assert.equal(last(o,'snapshot').match.stage.name,r.match.stage.name);assert.equal(r.meta.stage,-1);r.stopTimer();r.match.count=0;const bot=r.match.players[1];let initial=bot.x;for(let i=0;i<30&&r.running();i++){r.last=Date.now()-100;r.tick()}assert(r.match.frame>0);assert(bot.x!==initial||bot.attack||bot.stats.hits>0);r.match.frame=180;r.finish(0,'ストックを奪い切った！');r.recordResult();await new Promise(r=>setTimeout(r,20));assert.equal((await profile('get',{key})).data.stats.cpuWins,1);assert.equal(r.seats[0].wins,2);assert.equal(r.seats[0].streak,2);assert.equal(r.seats[1].streak,0);pass('real CPU input, hibernation, streaks and idempotent result recording');await send(r,a,{type:'bot',seat:1,action:'remove'});
await send(r,b,{type:'seat',seat:1,fighter:9});let grant=env.GATE.get('daily-utc');for(let i=0;i<28;i++)assert((await grant.fetch('https://internal/match',{method:'POST'})).ok);
await send(r,a,{type:'start'});assert.match(last(a,'error').message,/無料対戦枠/);assert.equal(r.timer,null);pass('global daily match cap refuses further starts');
for(let i=0;i<17;i++){const res=await worker.fetch(req('?code='+code),env);if(i<16)assert.equal(res.status,101);else assert.equal(res.status,429)}pass('20 member maximum');
for(let i=0;i<39;i++)assert((await grant.fetch('https://internal/create',{method:'POST'})).ok);assert.equal((await worker.fetch(req('?create=1'),env)).status,429);pass('global room create cap');
r.webSocketClose(a.peer,1000,'test');assert.equal(r.hostId,last(b,'welcome').id);await send(r,b,{type:'rules',stocks:5,seconds:120});assert.equal(r.meta.stocks,5);pass('owner transfer preserves settings authority');
const originalHost=last(a,'welcome').id,currentHost=r.hostId;const rejoin=(await worker.fetch(req('?code='+code),env)).webSocket;assert(rejoin);assert.notEqual(last(rejoin,'welcome').id,originalHost);assert.equal(last(rejoin,'room').room.hostId,currentHost);await send(r,rejoin,{type:'rules',stocks:1});assert.equal(r.meta.stocks,5);pass('former host rejoins same room without taking authority from current host');
for(const c of [...r.members.values()])await r.webSocketClose(c.ws,1000,'empty');assert.equal(r.members.size,0);assert.equal(r.hostId,null);assert(r.meta.emptySince>0);r.meta.created=Date.now()-48*60*60*1000;await r.saveMeta();record.instance=new GameRoom(record.ctx,env);await record.ctx.ready;r=record.instance;let reopened=(await worker.fetch(req('?code='+code),env)).webSocket;assert(reopened);assert.equal(last(reopened,'room').room.hostId,last(reopened,'welcome').id);assert.equal(last(reopened,'room').room.stocks,5);await r.webSocketClose(reopened.peer,1000,'empty');r.meta.emptySince=Date.now()-13*60*60*1000;await r.saveMeta();assert.equal((await worker.fetch(req('?code='+code),env)).status,404);pass('empty room can reopen within 12 hours after last exit, retains rules, expires afterward');
// Independent twin input uses the server-authoritative direction and buffered action pulses.
const probe={match:{players:[{f:{role:'dual'}}]}},seat={seat:0,input:{},pulses:{},twinPulses:{},lastInput:Date.now()};
GameRoom.prototype.input.call(probe,seat,{x:1,y:-1,attack:true,twin:{x:-1,y:1,jump:true,pulses:['jump'],dirs:{jump:{x:9,y:-9}}}});
GameRoom.prototype.input.call(probe,seat,{x:0,y:0,twin:{}});
let dual=GameRoom.prototype.take.call(probe,seat);assert(dual.pulses.includes('attack'));assert.deepEqual(dual.twin.pulses,['jump']);assert.equal(dual.twin.dirs.jump.x,1);assert.equal(dual.twin.dirs.jump.y,-1);assert.equal(dual.twin.x,0);seat.lastInput=Date.now()-1000;dual=GameRoom.prototype.take.call(probe,seat);assert.equal(dual.twin.jump,false);assert.deepEqual(dual.twin.pulses,[]);pass('dual input preserves pulses independently and clears stale controls');

// Arena honors B's actual signed axes and pulse direction independently.
probe.meta={arena:true};seat.input={};seat.pulses={};seat.twinPulses={};
GameRoom.prototype.input.call(probe,seat,{x:1,y:-1,attack:true,twin:{x:-.75,y:.5,jump:true,attack:true}});
dual=GameRoom.prototype.take.call(probe,seat);assert.equal(dual.x,1);assert.equal(dual.twin.x,-.75);assert.equal(dual.twin.y,.5);assert.equal(dual.twin.dirs.jump.x,-.75);assert.equal(dual.twin.dirs.jump.y,.5);assert.equal(dual.dirs.attack.x,1);
GameRoom.prototype.input.call(probe,seat,{x:1,y:1,twin:{x:0,y:0}});dual=GameRoom.prototype.take.call(probe,seat);assert.equal(dual.twin.x,0);assert.equal(dual.twin.y,0);
GameRoom.prototype.input.call(probe,seat,{x:1,y:-1,twin:{x:12,y:-12}});dual=GameRoom.prototype.take.call(probe,seat);assert.equal(dual.twin.x,1);assert.equal(dual.twin.y,-1);
probe.meta={arena:false};GameRoom.prototype.input.call(probe,seat,{x:1,y:1,twin:{x:-1,y:-1}});dual=GameRoom.prototype.take.call(probe,seat);assert.equal(dual.twin.x,1);assert.equal(dual.twin.y,1);
pass('Arena independent twin axes and pulse directions, clamp, neutral and legacy compatibility');

const arenaEnv={PAGES_ORIGIN:env.PAGES_ORIGIN};arenaEnv.GATE=NS(DailyGate,arenaEnv);arenaEnv.ROOMS=NS(GameRoom,arenaEnv);
arenaEnv.RAIDS=NS(RaidRoom,arenaEnv);
const arenaReq=q=>new Request('https://example.workers.dev/arena/room'+q,{headers:{Upgrade:'websocket',Origin:arenaEnv.PAGES_ORIGIN}});
// Fill the legacy counters before using ARENA: public edition must not depend on them.
const arenaLegacyGate=arenaEnv.GATE.get('daily-utc');
for(let i=0;i<40;i++)assert((await arenaLegacyGate.fetch('https://internal/create',{method:'POST'})).ok);
for(let i=0;i<30;i++)assert((await arenaLegacyGate.fetch('https://internal/match',{method:'POST'})).ok);
assert.equal((await arenaLegacyGate.fetch('https://internal/create',{method:'POST'})).status,429);
assert.equal((await arenaLegacyGate.fetch('https://internal/match',{method:'POST'})).status,429);
const arenaA=(await worker.fetch(arenaReq('?create=1'),arenaEnv)).webSocket;
const arenaCode=last(arenaA,'room').room.code;
assert.equal((await worker.fetch(req('?code='+arenaCode),arenaEnv)).status,404);
const arenaB=(await worker.fetch(arenaReq('?code='+arenaCode),arenaEnv)).webSocket;
const arenaRoom=arenaEnv.ROOMS.objects.get('arena:'+arenaCode).instance;
await send(arenaRoom,arenaA,{type:'seat',seat:0,fighter:6,avatar:6});
await send(arenaRoom,arenaB,{type:'seat',seat:1,fighter:17,avatar:0});
assert.equal(arenaRoom.seats[0].avatar,6);assert.equal(arenaRoom.seats[1].avatar,0);
assert.equal(arenaRoom.seats[0].fighter,6);assert.equal(arenaRoom.seats[1].fighter,17);
await send(arenaRoom,arenaA,{type:'profile',avatar:12});assert.equal(arenaRoom.seats[0].avatar,12);
assert.equal((await worker.fetch(new Request('https://example.workers.dev/arena/health'),arenaEnv)).status,200);
const arenaAccount=(path,body)=>worker.fetch(new Request('https://example.workers.dev'+path,{method:'POST',headers:{Origin:'https://example.workers.dev','Content-Type':'application/json'},body:JSON.stringify(body)}),arenaEnv);
const arenaProfile=await (await arenaAccount('/arena/account',{action:'create',name:'Arena User'})).json();assert(arenaProfile.key);
assert.equal((await arenaAccount('/account',{action:'get',key:arenaProfile.key})).status,404);
assert.equal((await arenaAccount('/arena/account',{action:'get',key:arenaProfile.key})).status,200);
pass('Arena room and account isolation, all fighters available for guests');

// New IDs must be usable by actual authoritative Arena room seats and avatars.
for(let i=25;i<52;i++){await send(arenaRoom,arenaA,{type:'seat',seat:0,fighter:i,avatar:i});assert.equal(arenaRoom.seats[0].fighter,i);assert.equal(arenaRoom.seats[0].avatar,i)}
await send(arenaRoom,arenaA,{type:'seat',seat:0,fighter:35,avatar:35});
await send(arenaRoom,arenaB,{type:'seat',seat:1,fighter:25,avatar:25});
await send(arenaRoom,arenaA,{type:'start'});assert(!arenaRoom.running());await send(arenaRoom,arenaB,{type:'start'});assert(arenaRoom.running());arenaRoom.stopTimer();assert.equal(arenaRoom.match.players[0].type,35);assert.equal(arenaRoom.match.players[1].type,25);assert.equal(arenaRoom.match.s.arena,true);
arenaRoom.match.count=0;arenaRoom.match.players[0].inv=0;
arenaRoom.input(arenaRoom.seats[0],{special:true});
const {step:specialStep,blank:specialBlank}=await import('../src/engine.mjs');
specialStep(arenaRoom.match,[arenaRoom.take(arenaRoom.seats[0]),specialBlank()]);
assert.equal(arenaRoom.match.players[0].attack.ward,'heal');
arenaRoom.finish(0,'new roster test');
await send(arenaRoom,arenaA,{type:'seat',seat:0,fighter:6,avatar:12});await send(arenaRoom,arenaB,{type:'seat',seat:1,fighter:17,avatar:0});
pass('All additional fighters including three royal forms accepted by Arena room and authoritative battle engine');
const arenaWatcher=(await worker.fetch(arenaReq('?code='+arenaCode),arenaEnv)).webSocket;
await send(arenaRoom,arenaA,{type:'start'});assert(!arenaRoom.running());await send(arenaRoom,arenaB,{type:'start'});assert(arenaRoom.running());arenaRoom.stopTimer();
await send(arenaRoom,arenaWatcher,{type:'profile',avatar:24});assert.equal(arenaRoom.members.get(arenaWatcher.peer).avatar,24);
await send(arenaRoom,arenaA,{type:'profile',avatar:3});assert.equal(arenaRoom.seats[0].avatar,12);
await arenaRoom.webSocketClose(arenaWatcher.peer,1000,'test');
pass('Arena automatic and manual avatar sync, spectator changes during battle');
await send(arenaRoom,arenaA,{type:'chat',text:'対戦中よろしく！'});assert.equal(last(arenaB,'chat').text,'対戦中よろしく！');
await send(arenaRoom,arenaA,{type:'chat',text:'連投'});assert.equal(last(arenaB,'chat').text,'対戦中よろしく！');
await send(arenaRoom,arenaB,{type:'chat',text:'ありがとう！'});assert.equal(last(arenaA,'chat').text,'ありがとう！');
pass('Arena seated players can chat during battle, cooldown still applies');

// Repeated matches continue beyond the previous 30/day threshold without a daily gate.
arenaRoom.finish(0,'test');
for(let i=0;i<34;i++){await send(arenaRoom,arenaA,{type:'start'});assert(!arenaRoom.running());await send(arenaRoom,arenaB,{type:'start'});assert(arenaRoom.running(), 'Arena rematch '+(i+1));arenaRoom.stopTimer();arenaRoom.finish(i%2,'test')}
const arenaHealth=await(await worker.fetch(new Request('https://example.workers.dev/arena/health'),arenaEnv)).json();
assert.equal(arenaHealth.publicMatchCap,null);assert.equal(arenaHealth.publicRoomCap,null);
pass('Arena supports creation and 35 matches with legacy daily gates exhausted');

await arenaRoom.webSocketClose(arenaA.peer,1000,'test');await arenaRoom.webSocketClose(arenaB.peer,1000,'test');
arenaRoom.meta.emptySince=Date.now()-2*24*60*60*1000;await arenaRoom.saveMeta();
const arenaBack=(await worker.fetch(arenaReq('?code='+arenaCode),arenaEnv)).webSocket;assert(arenaBack);assert.equal(last(arenaBack,'room').room.code,arenaCode);
await arenaRoom.webSocketClose(arenaBack.peer,1000,'test');arenaRoom.meta.emptySince=Date.now()-31*24*60*60*1000;await arenaRoom.saveMeta();assert.equal((await worker.fetch(arenaReq('?code='+arenaCode),arenaEnv)).status,404);
pass('Arena room rejoin after two days, expires after 30 days');


console.log(JSON.stringify({passed:checks,backend:'local Durable Object API harness (not deployed)'}));


env.RAIDS=NS(RaidRoom,env);
const raidReq=q=>new Request('https://example.workers.dev/arena/raid'+q,{headers:{Upgrade:'websocket',Origin:'https://example.workers.dev'}});
for(const size of [2,3,4])for(const hard of [false,true]){
 const owner=(await worker.fetch(raidReq('?create=1'),env)).webSocket,code=last(owner,'room').room.code;
 const members=[owner],room=env.RAIDS.objects.get('raid:'+code).instance;
 while(members.length<size)members.push((await worker.fetch(raidReq('?code='+code),env)).webSocket);
 await send(room,owner,{type:'rules',hard});
 const hp=Math.round([0,520,858,1196,1534][size]*(hard?1.7:1));
 assert.equal(last(owner,'room').room.bossHp,hp);
 for(const peer of members){assert.equal(room.running(),false);await send(room,peer,{type:'start',ready:true})}
 room.stop();assert.equal(room.state.players.length,size);assert.equal(room.state.boss.hp,hp);
 for(const c of members){await room.webSocketClose(c.peer);c.close()}
}
pass('Raid unanimous 2/3/4 players and lobby HP equals normal and hard boss HP');
const raidA=(await worker.fetch(raidReq('?create=1'),env)).webSocket;
assert(raidA);const raidCode=last(raidA,'room').room.code;
const raidClients=[raidA];for(let i=0;i<3;i++){const res=await worker.fetch(raidReq('?code='+raidCode),env);assert.equal(res.status,101);raidClients.push(res.webSocket)}
assert.equal(last(raidA,'room').room.members.length,4);
assert.equal((await worker.fetch(raidReq('?code='+raidCode),env)).status,409);
const raidRoom=env.RAIDS.objects.get('raid:'+raidCode).instance;
await send(raidRoom,raidClients[1],{type:'start',hard:true});assert.equal(raidRoom.state,null);
for(let i=0;i<4;i++)await send(raidRoom,raidClients[i],{type:'fighter',fighter:i});
await send(raidRoom,raidA,{type:'rules',hard:true});
for(const peer of raidClients.slice(0,3))await send(raidRoom,peer,{type:'start'});
assert.equal(raidRoom.state,null);assert.equal(last(raidA,'room').room.members.filter(v=>v.ready).length,3);
await send(raidRoom,raidA,{type:'start',ready:false});
await send(raidRoom,raidClients[3],{type:'start'});assert.equal(raidRoom.state,null);
await send(raidRoom,raidClients[2],{type:'fighter',fighter:4});
await send(raidRoom,raidA,{type:'start'});assert.equal(raidRoom.state,null);
await send(raidRoom,raidClients[2],{type:'start'});raidRoom.stop();
assert.equal(raidRoom.state.players.length,4);assert.equal(raidRoom.state.hard,true);assert.equal(last(raidClients[3],'snapshot').state.boss.hp,2608);
raidRoom.state.intro=0;const p=raidRoom.state.players[1],px=p.x;
await send(raidRoom,raidClients[1],{type:'input',input:{x:1}});raidRoom.tick();assert(p.x>px);
for(const c of raidClients){raidRoom.webSocketClose(c.peer);c.close()}
assert.equal(raidRoom.timer,null);
pass('Raid 4-client route, cap, unanimous start, hard HP, independent input and cleanup');


// Late joins and private resumes in the escape use the current camera.
// Neither reconnecting nor scaling the party can revive the defeated boss.
{
 const a=(await worker.fetch(raidReq('?create=1'),env)).webSocket;
 const code=last(a,'room').room.code,room=env.RAIDS.objects.get('raid:'+code).instance;
 await send(room,a,{type:'start'});room.stop();
 const state=room.state;
 for(let i=0;i<3;i++){
  assert.equal(state.form,i);state.intro=0;state.boss.hp=0;room.tick()
 }
 assert(state.tower);assert(room.running());assert(!last(a,'raidTitles'));
 state.tower.tick=600;state.tower.scroll=730;room.tick();
 const b=(await worker.fetch(raidReq('?code='+code),env)).webSocket;room.stop();
 const welcome=last(b,'welcome'),p=state.players.find(x=>x.id===welcome.id);
 assert.equal(state.boss.hp,0);assert(p.stepId>4);
 p.lives=2;const first=p.stepId;await room.webSocketClose(b.peer);b.close();
 state.tower.scroll+=360;room.tick();
 const c=(await worker.fetch(raidReq('?code='+code+'&resume='+welcome.resume),env)).webSocket;room.stop();
 assert.equal(last(c,'welcome').id,p.id);assert.equal(p.lives,2);
 assert(p.stepId>first);assert(state.tower.platforms.some(v=>v.i===p.stepId&&v.y===p.y));
 for(const socket of [a,c]){await room.webSocketClose(socket.peer);socket.close()}
 pass('Tower: late join, moving spawn, private resume, stock continuity and no early victory')
}

// Late joins preserve the percentage of boss HP and the battle clock; reconnection preserves identity and HP.
const lateA=(await worker.fetch(raidReq('?create=1&fighter=3'),env)).webSocket;
const lateCode=last(lateA,'room').room.code,lateRoom=env.RAIDS.objects.get('raid:'+lateCode).instance;
assert.equal(last(lateA,'welcome').fighter,3);await send(lateRoom,lateA,{type:'start',hard:false});lateRoom.stop();
lateRoom.state.intro=0;lateRoom.state.remaining=6000;lateRoom.state.boss.hp=260;const lateTime=lateRoom.state.remaining;
const lateB=(await worker.fetch(raidReq('?code='+lateCode+'&fighter=18'),env)).webSocket;lateRoom.stop();
const lateBWelcome=last(lateB,'welcome'),lateBState=last(lateB,'snapshot').state;
assert.equal(lateBState.players.length,2);assert.equal(lateBState.players[1].fighter,18);
assert.equal(lateBState.boss.hp,429);assert.equal(lateBState.boss.maxHp,858);assert.equal(lateBState.remaining,lateTime);
assert(lateBState.players[1].inv>=90);
lateRoom.state.players[1].lives=2;lateRoom.state.players[1].damage=53;lateRoom.state.players[1].x=345;await lateRoom.webSocketClose(lateB.peer);lateB.close();
assert.equal(lateRoom.state.players[1].damage,53);assert.equal(lateRoom.state.players[1].disconnected,true);
const resumed=(await worker.fetch(raidReq('?code='+lateCode+'&fighter=0&resume='+lateBWelcome.resume),env)).webSocket;lateRoom.stop();
assert.equal(last(resumed,'welcome').id,lateBWelcome.id);assert.equal(last(resumed,'welcome').rejoined,true);
const restoredPlayer=last(resumed,'snapshot').state.players.find(p=>p.id===lateBWelcome.id);assert.equal(restoredPlayer.lives,2);assert.equal(restoredPlayer.damage,53);assert.equal(restoredPlayer.fighter,18);assert.equal(restoredPlayer.x,345);assert.equal(restoredPlayer.down,false);
assert.equal(lateRoom.state.boss.hp,429);assert.equal(lateRoom.state.remaining,lateTime);
assert(!JSON.stringify(last(resumed,'room')).includes(lateBWelcome.resume));assert(!JSON.stringify(last(resumed,'snapshot')).includes(lateBWelcome.resume));
await lateRoom.webSocketClose(lateA.peer);lateA.close();await lateRoom.webSocketClose(resumed.peer);resumed.close();
assert.equal(lateRoom.timer,null);const heldState=await lateRoom.ctx.storage.get('pausedRaid');assert.equal(heldState.state.remaining,lateTime);
const raidRestored=(await worker.fetch(raidReq('?code='+lateCode+'&resume='+lateBWelcome.resume),env)).webSocket;lateRoom.stop();assert.equal(last(raidRestored,'snapshot').state.players.find(p=>p.id===lateBWelcome.id).damage,53);
await lateRoom.webSocketClose(raidRestored.peer);raidRestored.close();
for(const v of lateRoom.held.values())v.until=Date.now()-1;
lateRoom.meta.emptySince=Date.now()-2*86400000;
const old=(await worker.fetch(raidReq('?code='+lateCode),env)).webSocket;assert(old);assert.equal(last(old,'room').room.running,false);
await lateRoom.webSocketClose(old.peer);old.close();
lateRoom.meta.emptySince=Date.now()-31*86400000;assert.equal((await worker.fetch(raidReq('?code='+lateCode),env)).status,404);
pass('Raid late joining retains progress, private-token reconnection preserves stocks, damage and identity, paused empty raid and 30-day room TTL');

const partyReq=q=>new Request('https://example.workers.dev/arena/party'+q,{headers:{Upgrade:'websocket',Origin:'https://example.workers.dev'}});
const firstParty=(await worker.fetch(partyReq('?create=1&fighter=25'),env)).webSocket;
const partyCode=last(firstParty,'room').code,pr=env.RAIDS.objects.get('party:'+partyCode).instance;
const partyUsers=[firstParty];
for(let i=1;i<4;i++)partyUsers.push((await worker.fetch(partyReq('?code='+partyCode+'&fighter='+i),env)).webSocket);
assert.equal((await worker.fetch(partyReq('?code='+partyCode),env)).status,409);
await send(pr,partyUsers[1],{type:'start'});assert(!pr.party.running);
await send(pr,firstParty,{type:'rules',party:'team',size:4,seconds:540,stocks:8,gimmicks:true,stage:0,friendly:true});
for(const u of partyUsers)if(pr.party.people.has(u.peer))await send(pr,u,{type:'start'});clearInterval(pr.party.timer);
assert.equal(pr.party.match.left,540*60);
assert(pr.party.match.players.every(p=>p.lives===8));
assert.equal(pr.party.match.s.gimmicks,true);
assert.equal(pr.party.match.friendly,true);pr.party.match.count=0;
const partyPlayer=pr.party.match.players[3],oldX=partyPlayer.x;
await send(pr,partyUsers[3],{type:'input',input:{x:-1}});pr.party.tick();assert.ok(partyPlayer.x<oldX);
assert.equal(last(firstParty,'frame').state.players[3].type,3);
await pr.webSocketClose(partyUsers[1].peer);assert.equal(pr.party.match.players[1].bot,true);
assert.equal((await worker.fetch(partyReq('?code='+partyCode),env)).status,409);
pr.party.match.left=1;pr.party.tick();assert.ok(last(firstParty,'frame').state.over);
await send(pr,firstParty,{type:'rules',party:'coins',seconds:120,size:4});for(const u of partyUsers)if(pr.party.people.has(u.peer))await send(pr,u,{type:'start'});clearInterval(pr.party.timer);
assert.equal(pr.party.match.rule,'coins');assert.ok(pr.party.match.players[3].bot);
for(const u of partyUsers)await pr.webSocketClose(u.peer);
assert.ok(!pr.party.running);pass('Party 4 seats, host settings, P4 controls, disconnect CPU, rematch and cleanup');

// The main ring, not a separate party room, owns team rules and rotation.
{
 const connect=q=>worker.fetch(arenaReq(q),arenaEnv).then(r=>r.webSocket);
 const host=await connect('?create=1'),code=last(host,'room').room.code;
 const room=arenaEnv.ROOMS.objects.get('arena:'+code).instance;
 const guests=[host];
 for(let i=1;i<6;i++)guests.push(await connect('?code='+code));
 const act=(i,type,data={})=>send(room,guests[i],{type,...data});
 await act(1,'rules',{multi:true,team:true});assert(!room.roomState().team);
 await act(0,'rules',{multi:true,team:true,sides:[1,0,1,0],friendly:true,rotation:'loser'});
 for(let i=0;i<4;i++)await act(i,'seat',{seat:i,fighter:i+1});
 for(let i=4;i<6;i++)await act(i,'queue',{fighter:i});
 await act(1,'start');
 await act(0,'rules',{sides:[0,0,0,0]});assert(!room.seats[1].ready);
 for(let i=0;i<4;i++)await act(i,'start');
 assert(!room.running());
 await act(0,'rules',{sides:[1,0,1,0]});
 await act(0,'rules',{sides:[1,0,2,0]});
 assert.deepEqual(last(guests[5],'room').room.sides,[1,0,1,0]);
 for(let i=0;i<4;i++)await act(i,'start');
 room.stopTimer();assert(room.running());
 const m=room.match;assert.equal(m.rule,'team');assert.equal(m.friendly,true);
 assert.deepEqual(m.players.map(p=>p.team),[1,0,1,0]);
 m.count=0;m.left=1;m.players[3].lives=1;room.last-=50;room.tick();
 assert.equal(m.winner,1);assert.match(m.reason,/紅組/);
 assert.deepEqual(room.seats.map(c=>c.wins||0),[1,0,1,0]);
 assert.deepEqual(room.waiting().map(c=>guests.indexOf(c.ws.peer)),[1,3]);
 await act(0,'rules',{multi:true,team:false});assert(!room.roomState().team&&!room.roomState().friendly);
 await act(0,'rules',{multi:false});assert.equal(room.seats.length,2);
 for(const ws of guests)await room.webSocketClose(ws.peer,1000,'quit');
}
{
 const host=(await worker.fetch(arenaReq('?create=1'),arenaEnv)).webSocket;
 const code=last(host,'room').room.code,room=arenaEnv.ROOMS.objects.get('arena:'+code).instance;
 const act=(type,data={})=>send(room,host,{type,...data});
 await act('rules',{multi:true,team:true});
 await act('seat',{seat:0,fighter:18});
 for(const seat of [2,3])await act('bot',{seat,action:'add',fighter:seat});
 await act('start');room.stopTimer();
 assert(room.running());assert.deepEqual(room.match.players.map(p=>p.team),[0,0,1]);
 assert.deepEqual(room.roomState().sides,[0,0,1,1]);assert(!room.match.friendly);
 room.finish(0,'test');await room.webSocketClose(host.peer,1000,'quit');
}
pass('Ring team ownership, team wins, friendly fire, CPU seats and queue rotation');
{
 const host=(await worker.fetch(arenaReq('?create=1'),arenaEnv)).webSocket;
 const code=last(host,'room').room.code;
 const join=async()=>(await worker.fetch(arenaReq('?code='+code),arenaEnv)).webSocket;
 const guest=await join(),waiting=await join();
 const {instance:room,ctx}=arenaEnv.ROOMS.objects.get('arena:'+code);
 const act=(ws,type,data={})=>send(room,ws,{type,...data});
 await act(host,'rules',{multi:true,team:true,sides:[0,0,1,1]});
 await act(host,'seat',{seat:0,fighter:0});await act(guest,'seat',{seat:1,fighter:1});
 for(const seat of [2,3])await act(host,'bot',{action:'add',seat,fighter:seat,level:2,levelVersion:2});
 await act(waiting,'queue',{fighter:4});await act(guest,'start');
 const cpu=room.seats[3];cpu.wins=3;cpu.streak=2;
 const edit={action:'update',seat:3,botId:cpu.id,fighter:18,level:4,levelVersion:2};
 await act(guest,'bot',edit);
 for(const bad of [{level:5},{fighter:100},{botId:'old'},{seat:0}])await act(host,'bot',{...edit,...bad});
 assert.equal(cpu.fighter,3);assert.equal(cpu.level,2);assert(room.seats[1].ready);
 await act(host,'bot',edit);
 assert.equal(room.seats[3],cpu);
 const state=last(guest,'room').room,b=state.seats[3];
 assert.deepEqual([b.id,b.fighter,b.avatar,b.level,b.wins,cpu.streak],[cpu.id,18,18,4,3,2]);
 assert.equal(state.queue.length,1);assert(!state.seats[1].ready);
 assert.deepEqual(state.sides,[0,0,1,1]);
 assert.equal((await ctx.storage.get('meta')).bots.find(c=>c.seat===3).level,4);
 await act(host,'start');await act(guest,'start');room.stopTimer();
 assert(room.running());assert.equal(room.match.players[3].level,4);
 await act(host,'bot',{...edit,level:1});assert.equal(cpu.level,4);
 room.finish(0,'test');
 for(const ws of [host,guest,waiting])await room.webSocketClose(ws.peer,1000,'quit');
}
pass('CPU edits preserve the seat, team, queue and wins, require host and reset readiness');


// The regular Arena lobby shares its ring, waiting list and unanimous readiness.
{
 const host=(await worker.fetch(arenaReq('?create=1'),arenaEnv)).webSocket;
 const code=last(host,'room').room.code,room=arenaEnv.ROOMS.objects.get('arena:'+code).instance;
 const users=[host],action=(i,type,data={})=>send(room,users[i],{type,...data});
 for(let i=1;i<6;i++)users.push((await worker.fetch(arenaReq('?code='+code),arenaEnv)).webSocket);
 await action(1,'rules',{multi:true});assert.equal(room.seats.length,2);
 await action(0,'rules',{multi:true,rotation:'loser',stocks:4,seconds:120,stage:2});
 for(let i=0;i<3;i++)await action(i,'seat',{seat:i===2?3:i,fighter:i+1});
 await action(0,'start');await action(0,'start');await action(1,'start');assert(!room.running());
 assert.deepEqual(room.roomState().seats.map(p=>p?.ready),[true,true,undefined,false]);
 await action(1,'start',{ready:false});assert(!room.seats[1].ready);
 await action(0,'rules',{seconds:60});assert(!room.seats[0].ready);
 for(const i of [0,1,2])await action(i,'start');
 assert(room.running());room.stopTimer();assert.equal(room.match.players.length,3);
 assert.equal(room.match.players[2].lives,4);assert.equal(room.match.s.stage,2);
 await action(3,'queue',{fighter:15,x:.24,y:.76});await action(4,'queue',{fighter:18});await action(5,'queue',{fighter:22});
 const queued=()=>last(users[0],'room').room.queue;
 assert.equal(queued()[0].x,.24);assert.equal(queued()[0].y,.76);
 const order=queued().map(q=>q.id);
 await action(3,'lobbyMove',{x:.7,y:.55});await action(4,'lobbyMove',{x:4,y:-1});
 assert.deepEqual(queued().map(p=>p.id),order);
 assert.deepEqual(queued().slice(0,2).map(p=>[p.x,p.y]),[[.7,.55],[.91,.32]]);
 await action(3,'watch');assert.deepEqual(room.roomState().queue.map(p=>p.id),order);
 room.match.count=0;room.match.left=1;room.match.players[0].lives=5;room.last-=30;room.tick();
 assert.equal(room.match.winner,0);assert(!room.running());assert.equal(room.timer,null);
 const ids=()=>room.seats.map(c=>users.indexOf(c?.ws?.peer)),line=()=>room.waiting().map(c=>users.indexOf(c.ws.peer));
 assert.deepEqual(ids(),[0,4,5,3]);assert.deepEqual(line(),[1,2]);
 await action(0,'rules',{rotation:'winner'});
 for(const i of ids())await action(i,'start');room.stopTimer();assert(room.running());
 assert.equal(room.match.players.length,4);assert.equal(room.match.players[3].type,15);
 room.match.count=0;
 for(let i=0;i<90;i++){room.last-=34;room.tick();assert(room.running())}
 room.finish(3,'test');assert.deepEqual(ids(),[0,4,5,1]);assert.deepEqual(line(),[2,3]);
 await action(0,'rules',{rotation:'fixed'});
 for(const i of ids())await action(i,'start');room.stopTimer();room.finish(2,'test');
 assert.deepEqual(ids(),[0,4,5,1]);assert(!room.running());
 for(const i of ids())await action(i,'start');room.stopTimer();
 await room.webSocketClose(users[5].peer,1000,'quit');assert(room.match.players[2].bot);assert(room.running());
 room.finish(2,'test');assert.deepEqual(ids(),[0,4,2,1]);assert.deepEqual(line(),[3]);
 await action(3,'queue',{join:false});assert.deepEqual(line(),[]);
 await action(0,'rules',{multi:false,rotation:'loser'});assert.deepEqual(ids(),[0,4]);assert.deepEqual(line(),[2,1]);
 await action(0,'start');await action(4,'start');room.stopTimer();room.finish(1,'test');
 room.recordResult();assert.deepEqual(room.members.get(users[0].peer).duels,[[room.members.get(users[4].peer).id,0,1]]);assert.equal(room.members.get(users[4].peer).duels[0][1],1);
 assert.deepEqual(ids(),[2,4]);assert.deepEqual(line(),[1,0]);assert(!room.running());
 await action(2,'start');await action(4,'watch');assert(!room.seats[0].ready);assert.deepEqual(ids(),[2,1]);
 await action(0,'queue',{join:false});
 await action(2,'watch');await action(3,'queue',{fighter:7,x:.5,y:.6});
 assert.deepEqual(ids(),[3,1]);assert.deepEqual(line(),[]);assert(!room.running());
 assert.equal(room.seats[0].fighter,7);assert(!room.seats[0].ready);
 pass('Walkable waiting area, preserved FIFO while watching and immediate vacant-seat promotion');
 pass('Unanimous start, cancellation, 3/4-player rings, FIFO rotation, fixed seats, disconnect and duel fallback');
}

{
 const host=(await worker.fetch(arenaReq('?create=1'),arenaEnv)).webSocket;
 const code=last(host,'room').room.code;
 const other=(await worker.fetch(arenaReq('?code='+code),arenaEnv)).webSocket;
 const {instance:room,ctx}=arenaEnv.ROOMS.objects.get('arena:'+code);
 const bot=(seat,fighter,level=2,actor=host)=>send(room,actor,{type:'bot',action:fighter==null?'remove':'add',seat,fighter,level,levelVersion:2});
 await bot(2,12);assert.equal(room.seats.length,2);
 await send(room,host,{type:'rules',multi:true});
 await bot(3,3,3,other);assert.equal(room.seats[3],null);
 await send(room,host,{type:'seat',seat:0,fighter:6});
 await send(room,host,{type:'profile',name:'KEV'});
 await bot(1,18);await bot(2,12,1);await bot(3,3,4);
 assert.deepEqual(room.roomState().seats.map(s=>s.label),['KEV','CPU 双葉','CPU 飛燕','CPU 晶']);
 await send(room,host,{type:'start'});room.stopTimer();assert(room.running());
 assert.deepEqual(room.match.players.slice(1).map(p=>p.level),[2,1,4]);
 room.match.count=0;
 for(let i=0;i<40;i++){room.last-=40;room.tick();assert(room.running())}
 room.match.lastEvent='YOD / 獣装形態';room.snapshot();
 const snap=last(host,'snapshot').match;
 assert.equal(snap.lastEvent,'獣牙 / 獣装形態');
 assert.equal(snap.s.names[0],'KEV');
 assert.deepEqual(snap.players.map(p=>p.f.name),['獣牙','双葉','飛燕','晶']);
 assert(!snap.players[1].f.desc.includes('ガニメデ'));
 room.finish(2,'test');
 const meta=await ctx.storage.get('meta');
 meta.bots[1].label='CPU INM';meta.bots[2].label='CPU KEV';
 const old=new CTX();await old.storage.put('meta',meta);
 const loaded=new GameRoom(old,arenaEnv);await old.ready;
 assert.deepEqual(loaded.seats.slice(2).map(s=>s.label),['CPU 飛燕','CPU 晶']);
 await bot(2);await bot(3);assert.deepEqual(room.seats.slice(2),[null,null]);
 const res=await worker.fetch(new Request('https://example.workers.dev/arena/account',{method:'POST',headers:{Origin:arenaEnv.PAGES_ORIGIN},body:JSON.stringify({action:'create',name:'INM'})}),arenaEnv);
 const profile=await res.json();assert.equal(profile.name,'INM');
 const titles=profile.achievements;
 assert.equal(titles.find(a=>a.id==='fighter-12-1').title,'飛燕の使い手');
 assert.equal(titles.find(a=>a.id==='fighter-3-5').title,'晶の継承者');
 assert(!/語録|未解放|隠しキャラ|INM|KEV/.test(JSON.stringify(titles)));
 pass('Arena P3/P4 hosts, CPU levels, saved labels, snapshots and localized profile with user names preserved');
}

{
 const host=(await worker.fetch(arenaReq('?create=1'),arenaEnv)).webSocket;
 const code=last(host,'room').room.code,room=arenaEnv.ROOMS.objects.get('arena:'+code).instance;
 const guest=(await worker.fetch(arenaReq('?code='+code),arenaEnv)).webSocket;
 const bot=(seat,action='add')=>send(room,host,{type:'bot',seat,action,fighter:seat+1});
 const start=()=>send(room,guest,{type:'start',ready:true});
 await send(room,host,{type:'rules',variant:'danger'});await send(room,guest,{type:'rules',variant:'assist'});assert.equal(room.roomState().variant,'danger');
 await bot(0);await start();assert(!room.running());
 await bot(1);await send(room,guest,{type:'zone',zone:'lounge'});
 await send(room,guest,{type:'start',ready:false});assert(!room.running());
 await start();room.stopTimer();assert(room.running());assert.equal(last(guest,'snapshot').match.players.length,2);
 assert.equal(room.match.s.variant,'danger');room.match.count=0;room.last-=38;room.tick();assert(room.match.players[1].damage>=100);
 const id=room.matchId;await send(room,host,{type:'start'});assert.equal(room.matchId,id);
 room.finish(1,'test');assert(!room.running());
 await send(room,host,{type:'rules',multi:true});await start();assert(!room.running());
 await bot(2);await start();room.stopTimer();assert.equal(room.match.players.length,3);room.finish(2,'test');
 await bot(3);await send(room,guest,{type:'queue',fighter:4});
 await start();room.stopTimer();assert(last(guest,'spectateStart'));assert.equal(room.waiting().length,1);
 assert.equal(last(guest,'snapshot').match.players.length,4);
 room.match.count=0;room.last-=40;room.tick();assert(room.match.frame>0);room.finish(1,'test');
 await bot(3,'remove');assert.equal(room.seats[3].fighter,4);
 await send(room,host,{type:'start'});assert(!room.running());
 await start();room.stopTimer();assert(room.running());room.finish(3,'test');
 pass('Any member starts CPU-only bouts, only the sole human fighter starts a mixed CPU bout');
}
// Same Arena engine and waiting floor, separate GOROBRAWL progression.
{
 const request=path=>worker.fetch(new Request('https://example.workers.dev/goro/'+path,{headers:{Origin:'https://example.workers.dev',Upgrade:'websocket'}}),env);
 const host=(await request('room?create=1')).webSocket;
 const code=last(host,'room').room.code,room=env.ROOMS.objects.get(code).instance;
 const join=async()=> (await request('room?code='+code)).webSocket;
 const users=[host,await join(),await join(),await join(),await join()];
 const act=(i,type,data={})=>send(room,users[i],{type,...data});
 await act(0,'rules',{multi:true,rotation:'loser'});assert.equal(room.seats.length,4);
 await act(0,'seat',{seat:0,fighter:25});assert.equal(room.seats[0],null);
 await act(0,'queue',{fighter:25});assert.equal(room.waiting().length,0);assert.equal(room.seats[0],null);
 const key=(await profile('create',{name:'疾風'})).data.key;
 assert.equal((await profile('unlock',{key,fighter:25})).status,403);
 await recordTrial(key,'training',{combo:4});
 assert.equal((await profile('unlock',{key,fighter:25})).status,200);
 await act(0,'account',{key});assert.equal(last(host,'account').profile.name,'疾風');
 await act(0,'seat',{seat:0,fighter:25,avatar:35});assert.equal(room.seats[0].fighter,25);assert.notEqual(room.seats[0].avatar,35);
 for(let i=1;i<4;i++)await act(i,'seat',{seat:i,fighter:i});
 for(let i=0;i<3;i++)await act(i,'start');
 assert(!room.running());await act(3,'start');room.stopTimer();assert(room.running());
 assert.equal(room.match.players[1].f.name,(await import('../src/arena-names.mjs')).goroNames.火乃);
 await act(4,'queue',{fighter:35});assert.equal(room.waiting().length,0);
 await act(4,'queue',{fighter:1});await act(4,'lobbyMove',{x:.52,y:.68});await act(4,'watch');
 assert.equal(room.waiting()[0].x,.52);
 assert.equal(room.cpuName(18),'CPU '+(await import('../src/arena-names.mjs')).goroNames.双葉);
 for(const kind of ['raid','party']){
  const url=kind+'?create=1&fighter=25';
  assert.equal((await request(url)).status,403);
  const pass=(await profile('pass',{key})).data.pass;
  const socket=(await request(url+'&pass='+pass)).webSocket;assert(socket);
  assert.equal((await request(url+'&pass='+pass)).status,403);
  const r=last(socket,'room'),id=r.room?.code||r.code;
  const game=env.RAIDS.objects.get('goro:'+kind+':'+id).instance;
  await send(game,socket,kind==='party'?{type:'pick',id:35}:{type:'fighter',fighter:35});
  assert.equal(kind==='party'?game.party.people.get(socket.peer).type:game.members.get(socket.peer).fighter,25);
  if(kind==='raid'){
   await send(game,socket,{type:'start',hard:false});game.stop();
   const s=game.state;
   for(let round=0;round<3;round++){
    assert.equal(s.form,round);assert.equal(s.status,'running');
    assert.equal(s.players[0].lives,3);assert.equal(s.players[0].damage,0);
    assert(!last(socket,'raidTitles'));
    await send(game,socket,{type:'input',input:{}});
    s.intro=0;s.boss.hp=1;s.boss.x=250;game.tick();
    await send(game,socket,{type:'input',input:{attack:true}});
    for(let j=0;j<40&&game.running()&&s.form===round;j++)game.tick();
    assert.equal(!!s.pairs[s.players[0].id].bossBook.final,false)
   }
   assert(s.tower);assert.equal(s.status,'running');assert(!last(socket,'raidTitles'));
   s.tower.tick=1500;s.tower.scroll=s.tower.summit;
   Object.assign(s.players[0],{x:480,y:206,vy:3,ground:false});
   game.tick();
   assert(s.summit);assert.equal(s.form,3);assert.equal(s.status,'running');assert(!last(socket,'raidTitles'));
   await send(game,socket,{type:'input',input:{}});
   s.intro=0;s.boss.hp=1;s.boss.x=250;game.tick();
   await send(game,socket,{type:'input',input:{attack:true}});
   for(let j=0;j<40&&game.running();j++)game.tick();
   assert(s.pairs[s.players[0].id].bossBook.final);
   assert.equal(s.status,'won');
   await new Promise(resolve=>setTimeout(resolve,10));
   assert(last(socket,'raidTitles').saved);
   const data=(await profile('get',{key})).data;
   assert(data.achievements.find(a=>a.id==='fighter-25-1').unlocked);
   assert.equal((await profile('raidResult',{key,keys:['raid-duo'],event:crypto.randomUUID()})).status,400);
   const body={key,keys:['cpu-first','raid-duo','crowd'],event:crypto.randomUUID(),mode:'cpu',win:true};
   await profile('soloResult',body);
   const second=(await profile('soloResult',body)).data;
   assert.equal(second.stats.cpuWins,data.stats.cpuWins+1);
   assert(second.achievements.find(a=>a.id==='feat-cpu-first').unlocked);
   assert(!second.achievements.some(a=>['feat-raid-duo','feat-crowd'].includes(a.id)&&a.unlocked));
  }
 }
 // Resolve the actual four-seat room and verify the account received the server award.
 const engine=await import('../src/engine.mjs'),round=room.match;
 round.count=0;round.frame=200;
 for(const player of round.players.slice(1)){player.x=4000;player.lives=1;player.inv=0}
 engine.step(round,round.players.map(()=>engine.blank()));
 assert(round.over&&round.winner===0);room.recordResult();
 await new Promise(resolve=>setTimeout(resolve,10));
 assert((await profile('get',{key})).data.achievements.find(a=>a.id==='feat-crowd').unlocked);
 pass('Goro: unlock, account continuity, queue, 4 ready, avatars, raid and party access')
}
{
 const origin='https://brawl.internal';
 const request=(route,body)=>worker.fetch(new Request(origin+'/ness/'+route,body?
  {method:'POST',headers:{Origin:origin},body:JSON.stringify(body)}:
  {headers:{Origin:origin,Upgrade:'websocket','X-Ness-Quotes':encodeURIComponent('["おいすー"]')}}),env);
 const key='c'.repeat(64);
 const account=(action,args={})=>request('account',{key,action,...args});
 const legacy={name:'旅人',stats:{match:3,ko:5,quote:0},revealed:[10,14],title:'challenger'};
 const imported=await (await account('import',{legacy})).json();
 assert.deepEqual(imported.unlocked,[13,17]);
 assert.equal(imported.titleName,'影門の覇者');
 assert.equal(imported.achievements.find(a=>a.id==='fighter-7-1').title,'？？？の称号');
 assert.equal((await profile('get',{key})).status,404);
 assert.equal((await account('unlock',{fighter:7})).status,403);
 assert.equal((await request('raid?create=1&fighter=7')).status,403);
 const host=(await request('room?create=1')).webSocket;
 const room=env.ROOMS.objects.get('ness:'+last(host,'room').room.code).instance;
 assert.equal(room.cpuName(13),'CPU 傷刻響刃');
 await send(room,host,{type:'account',key});
 await send(room,host,{type:'chat',text:'おいすー'});
 assert.equal((await account('unlock',{fighter:7})).status,403);
 await account('points',{kind:'course',counters:{flags:1},event:crypto.randomUUID()});
 assert.equal((await account('unlock',{fighter:7})).status,200);
 const passKey=(await (await account('pass')).json()).pass;
 assert.equal((await request('raid?create=1&fighter=7&pass='+passKey)).status,101);
 assert.equal((await request('party?create=1&fighter=7&pass='+passKey)).status,403);
 pass('Ness: isolated account, legacy IDs, quote trigger, locked titles, one-time raid ticket');
}

for(const edition of ['arena','goro']){
 const request=async path=>(await worker.fetch(new Request('https://example.workers.dev/'+edition+'/room?'+path,{headers:{Origin:'https://example.workers.dev',Upgrade:'websocket'}}),env)).webSocket;
 const host=await request('create=1'),code=last(host,'room').room.code;
 const room=env.ROOMS.objects.get(edition==='arena'?'arena:'+code:code).instance;
 const guest=await request('code='+code),viewer=await request('code='+code);
 await send(room,viewer,{type:'watch'});
 await send(room,host,{type:'rules',stocks:4,multi:true});
 await send(room,host,{type:'seat',seat:0,fighter:0,random:true,outfits:'2'.repeat(FIGHTERS.length)});
 await send(room,guest,{type:'seat',seat:1,fighter:0});
 await send(room,host,{type:'bot',action:'add',seat:2,fighter:-1});
 await send(room,host,{type:'start'});
 assert(!room.running());
 const pending=last(viewer,'room').room.seats.slice(0,3);
 assert.deepEqual(pending.map(v=>[v.fighter,!!v.random]),[[0,true],[0,false],[0,true]]);
 await send(room,guest,{type:'start'});room.stopTimer();
 const ids=room.match.players.map(p=>p.type);
 assert.equal(ids[1],0);assert.equal(new Set(ids).size,3);
 assert.equal(room.match.s.outfits[0][ids[0]],2);
 assert(room.match.players.every(p=>p.lives===4&&p.type>=0&&p.type<(edition==='arena'?52:16)));
 for(const client of [host,guest,viewer]){
  const m=last(client,'snapshot').match;
  assert.equal(m.count,270);assert.deepEqual(m.players.map(p=>p.type),ids)
 }
 assert(room.seats[0].random&&room.seats[2].random);
 room.finish(0,'test');
 await send(room,host,{type:'seat',seat:0,fighter:3});
 assert(!room.seats[0].random);
 pass(edition+' player and CPU random slots stay hidden until all ready, then agree across all clients')
}
for(const edition of ['arena','goro'])for(const draw of ['draft','random','squad3','squad5']){
 const request=path=>worker.fetch(new Request('https://example.workers.dev/'+edition+'/'+path,{headers:{Origin:'https://example.workers.dev',Upgrade:'websocket'}}),env);
 const host=(await request('room?create=1')).webSocket;
 const code=last(host,'room').room.code,room=env.ROOMS.objects.get(edition==='arena'?'arena:'+code:code).instance;
 const other=(await request('room?code='+code)).webSocket;
 await send(room,host,{type:'rules',draw,stocks:1});
 assert.equal(last(other,'room').room.draw,draw);
 const orders=[],hands=[];
 for(const [seat,s] of [host,other].entries())await send(room,s,{type:'seat',seat,fighter:seat});
 for(const [seat,s] of [host,other].entries()){
  await send(room,s,{type:'start'});
  if(draw!=='random'){
   const {hand}=last(s,'draftHand');
   assert.equal(new Set(hand).size,draw==='draft'?5:edition==='arena'?52:16);
   assert(hand.every(i=>i>=0&&i<(edition==='arena'?52:16)));
   const order=hand.slice(0,draw==='squad5'?5:3);
   orders.push(order);hands.push(hand);
   for(const bad of [[...order.slice(1),edition==='arena'?52:35],order.map(()=>order[0])]){
    await send(room,s,{type:'start',order:bad});
    assert.deepEqual(last(s,'draftHand').hand,hand);
    assert(!room.seats[seat].ready);
   }
   assert(!room.running());await send(room,s,{type:'start',order,outfits:String(seat+3).repeat(52)});
  }
  if(!seat)assert(!room.running());
 }
 room.stopTimer();
 assert(room.running(),draw);
 const m=room.match;
 if(draw==='random')assert(m.players.every(p=>p.type>=0&&p.type<(edition==='arena'?52:16)));
 else{
  assert.deepEqual(m.squad||m.draft.teams,orders);
  for(const [i,order] of orders.entries())for(const id of order)assert.equal(m.s.outfits[i][id],i+3);
  assert.equal(m.s.stocks,draw==='squad5'?5:3);
  m.count=0;m.players[0].damage=76;
  if(m.draft){
   assert.deepEqual(m.draft.hands,hands);
   assert(m.draft.pending.opening);
   const open={matchId:room.matchId,round:0,type:'draftNext'};
   await send(room,host,open);
   room.last-=500;room.tick();
   assert.equal(m.frame,0);assert.deepEqual(m.draft.pending.ready,[true,false]);
   await send(room,other,open);room.stopTimer();
   assert.equal(m.draft.round,1);assert(!m.draft.pending);
   m.players[1].lives=1;m.players[0].lives=2
  }
  m.players[1].y=4000;
  room.last=Date.now()-40;room.tick();
  assert(room.running());
  assert.equal(m.players[1].type,orders[1][1]);
  assert.equal(m.players[0].damage,m.draft?0:76);
  assert.equal(m.players[0].lives,m.draft?2:m.s.stocks);
  assert.equal(m.players[1].lives,m.draft?3:m.s.stocks-1);
  if(m.draft){
   const watcher=(await request('room?code='+code)).webSocket;
   async function confirm(round){
    const msg={type:'draftNext',matchId:room.matchId,round};
    assert.equal(m.draft.round,round);
    const left=m.left,frame=m.frame;
    assert.deepEqual(m.draft.pending.ready,[false,false]);
    room.last-=5000;room.tick();
    assert.equal(m.left,left);assert.equal(m.frame,frame);
    await send(room,watcher,msg);
    await send(room,other,{...msg,round:round-1});
    assert.deepEqual(m.draft.pending.ready,[false,false]);
    await send(room,host,msg);await send(room,host,msg);
    assert.deepEqual(last(other,'snapshot').match.draft.pending.ready,[true,false]);
    await send(room,other,msg);
    assert.equal(m.draft.pending,undefined);assert.equal(m.draft.round,round+1);
    assert.equal(m.left,left);assert.equal(m.frame,frame);
    room.stopTimer()
   }
   assert.deepEqual(m.draft.pending.stocks,[2,0]);
   assert.deepEqual(last(other,'snapshot').match.bouts,[{ids:[orders[0][0],orders[1][0]],start:[3,3],end:[2,0]}]);
   assert.deepEqual(m.draft.records[0][0],{taken:3,defeated:[orders[1][0]]});
   await confirm(1);
   assert.equal(m.count,0);
   // The second fighter beats the previous winner, then wins again.
   for(const index of [1,2]){
    m.players[0].lives=1;m.players[0].y=4000;
    m.players[1].lives=2;
    room.last=Date.now()-40;room.tick();
    assert(room.running());
    assert.equal(m.count,0);
    assert.equal(m.players[0].type,orders[0][index]);
    assert.equal(m.players[0].lives,3);
    assert.equal(m.players[1].type,orders[1][1]);
    assert.equal(m.players[1].lives,2);
    assert.equal(m.draft.pending.winner,1);
    assert.equal(m.draft.records[1][1].taken,index===1?2:5);
    await confirm(index+1);
   }
   m.players[0].lives=1;m.players[0].y=4000;
   room.last=Date.now()-40;room.tick();
   for(const peer of [host,other,watcher]){
    const final=last(peer,'snapshot').match;
    assert.ok(final.over);assert.equal(final.bouts.length,4);
    assert.deepEqual(final.bouts.at(-1),{ids:[orders[0][2],orders[1][1]],start:[3,2],end:[0,2]});
   }
  }
 }
 pass('Online '+edition+' '+draw+' readiness, roster and battle');
}

for(const edition of ['arena','goro']){
 const request=path=>worker.fetch(new Request('https://example.workers.dev/'+edition+'/'+path,{headers:{Origin:'https://example.workers.dev',Upgrade:'websocket'}}),env);
 const host=(await request('room?create=1')).webSocket;
 const code=last(host,'room').room.code,room=env.ROOMS.objects.get(edition==='arena'?'arena:'+code:code).instance;
 const join=async()=> (await request('room?code='+code)).webSocket;
 const clients=[host,await join(),await join(),await join()], spectator=await join();
 await send(room,host,{type:'rules',multi:true});
 await send(room,spectator,{type:'watch'});
 for(const [seat,c] of clients.entries())await send(room,c,{type:'seat',seat,fighter:0,outfits:'2'.repeat(36)});
 assert.deepEqual(last(spectator,'room').room.seats.map(s=>s.outfit),[2,2,2,2]);
 for(const c of clients)await send(room,c,{type:'start',outfits:'9'.repeat(36)});
 room.stopTimer();assert(room.running());
 for(const c of [...clients,spectator])assert.deepEqual(last(c,'snapshot').match.s.outfits,Array.from({length:4},()=>({0:2})));
 pass(edition+' mirror palettes reach all four seats and spectator, ignoring invalid updates');
}
{
 const action=async(action,extra={})=>arenaAccount('/arena/account',{action,key:arenaProfile.key,...extra});
 const res=await action('soloResult',{mode:'cpu',keys:['cpu-hero-35'],win:true,event:crypto.randomUUID()});
 assert.equal(res.status,200);
 const titles=(await res.json()).achievements;
 assert(titles.find(a=>a.id==='master-35'&&a.unlocked&&a.desc.includes('燐')));
 assert.equal((await action('unlock',{fighter:35})).status,400);
 const token=(await (await action('pass')).json()).pass;
 const join=()=>worker.fetch(new Request('https://example.workers.dev/arena/raid?create=1&fighter=35&pass='+token,{headers:{Origin:'https://example.workers.dev',Upgrade:'websocket'}}),arenaEnv);
 assert.equal((await join()).status,101);
 assert.equal((await join()).status,403);
 pass('Arena feats and raid identity independent of Goro unlocks');
}

// A spectator can lend a fighter, but neither the borrower's account nor its
// hibernation attachment may acquire the unlock. Keep the match alive on exit.
{
 const open=async path=>(await worker.fetch(new Request('https://example.workers.dev/goro/'+path,{headers:{Origin:'https://example.workers.dev',Upgrade:'websocket'}}),env)).webSocket;
 const a=await open('room?create=1'),code=last(a,'room').room.code;
 const game=env.ROOMS.objects.get(code).instance;
 const b=await open('room?code='+code),watch=await open('room?code='+code);
 await send(game,watch,{type:'account',key});
 await send(game,watch,{type:'profile',crowns:33});
 const slots=last(a,'room').room.roster;
 assert(slots.includes(16)&&slots.includes(36)&&slots.includes(41)&&!slots.includes(40));
 assert.equal(slots.length,new Set(slots).size);
 assert.deepEqual(slots,last(b,'room').room.roster);
 assert.deepEqual(game.drawPool(game.members.get(a.peer)),slots);
 await send(game,a,{type:'seat',seat:0,fighter:16,avatar:36});
 assert.equal(game.seats[0].fighter,16);assert.equal(game.seats[0].avatar,36);
 assert.deepEqual(a.peer.attachment.unlocked,[]);
 await send(game,a,{type:'bot',action:'add',seat:1,fighter:41});assert.equal(game.seats[1].fighter,41);
 await send(game,a,{type:'rules',draw:'squad3'});
 await send(game,a,{type:'start'});assert.deepEqual(last(a,'draftHand').hand,slots);
 await send(game,a,{type:'start',order:[41,16,36]});game.stopTimer();assert(game.running());
 await game.webSocketClose(watch.peer,1000,'');
 assert.equal(game.match.players[0].type,41);assert(!last(a,'room').room.roster.includes(41));
 game.finish(0,'done');assert.equal(game.seats[0].fighter,0);assert.equal(game.seats[1].fighter,0);
 assert(!last(a,'room').room.roster.includes(16));
 await send(game,a,{type:'seat',seat:0,fighter:41});assert.equal(game.seats[0].fighter,0);
 for(const kind of ['party','raid']){
  const grant=(await profile('pass',{key})).data.pass;
  const host=await open(kind+'?create=1&fighter=0&pass='+grant+'&crowns=16');
  const packet=last(host,'room'),id=(packet.room||packet).code;
  const guest=await open(kind+'?code='+id+'&fighter=0');
  const instance=env.RAIDS.objects.get('goro:'+kind+':'+id).instance;
  const current=()=>last(guest,'room').room||last(guest,'room');
  assert(current().roster.includes(16)&&current().roster.includes(40));
  for(const i of [16,40]){
   await send(instance,guest,kind==='party'?{type:'pick',id:i}:{type:'fighter',fighter:i});
   assert.equal(current().members[1][kind==='party'?'type':'fighter'],i)
  }
  await instance.webSocketClose(host.peer);assert(!current().roster.includes(16));
  assert.equal(current().members[0][kind==='party'?'type':'fighter'],0)
 }
 pass('Shared ring, spectator, CPU, squad, party and raid rosters expire without writing personal unlocks')
}
{
 const connect=async q=>(await worker.fetch(arenaReq(q),arenaEnv)).webSocket;
 const a=await connect('?create=1'),code=last(a,'room').room.code;
 const r=arenaEnv.ROOMS.objects.get('arena:'+code).instance;
 const clients=[a];while(clients.length<4)clients.push(await connect('?code='+code));
 await send(r,a,{type:'rules',multi:true});
 for(const [seat,s] of clients.entries())await send(r,s,{type:'seat',seat,fighter:seat});
 for(const s of clients)await send(r,s,{type:'start'});
 r.stopTimer();assert(r.running());
 const initial=last(a,'welcome'),resume=key=>connect('?code='+code+'&resume='+key);
 assert(!JSON.stringify(last(clients[2],'room')).includes(initial.resume));
 const before=r.match;before.players[0].damage=55;
 await r.webSocketClose(a.peer,1006,'');
 assert(r.seats[0].standin);
 const b=await resume(initial.resume);
 assert.equal(last(b,'welcome').id,initial.id);assert.equal(r.match,before);
 assert.equal(r.match.players[0].damage,55);assert(!r.match.players[0].bot);
 const replay=await resume(initial.resume);assert(!last(replay,'welcome').rejoined);
 assert.equal(r.seats[0].ws,b.peer);
 const fresh=await resume(last(b,'welcome').resume);
 await r.webSocketClose(b.peer,1006,'late');
 assert.equal(r.seats[0].ws,fresh.peer);
 for(let i=0;i<2;i++){
  const c=r.seats[0];c.probe=null;r.lastQuality=0;
  await send(r,fresh,{type:'probe'});
  const echo=last(fresh,'echo');c.probe.time-=180;
  await send(r,fresh,{type:'echo',nonce:'stale'});assert(!c.probe.used);
  await send(r,fresh,echo);await send(r,fresh,echo);
  const row=last(clients[1],'quality').rows.find(x=>x[0]===initial.id);
  assert(row[1]>=180);assert.equal(row[2],i===1)
 }
 const token=last(fresh,'welcome').resume;
 await r.webSocketClose(fresh.peer,1006,'');r.returns.get(token).until=0;
 assert(!last(await resume(token),'welcome').rejoined);assert(r.seats[0].standin);
 r.finish(1,'done');assert.equal(r.returns.size,0);
 pass('4P seat recovery, late disconnects, token rotation, expiry and two consecutive slow echoes')
}
