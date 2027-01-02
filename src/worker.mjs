import {cityAction} from './city.mjs';
import {stocks as stockCounts,durations,openingFrames} from './match-rules.mjs';
import {searchRoom,searchTick} from './matchmaker.mjs';
import {guildAction,guildStub} from './guild.mjs';
import {oracleFrame,oracleVote} from './oracle.mjs';
import {variantFrame} from './variants.mjs';
import {broadcast} from './ring-stream.mjs';
import {roomRoster,storyMask} from './room-roster.mjs';
import {squadSize,squadMatch,rotateStock,deal,draftMatch,advanceDraft,resumeDraft} from './draft.mjs';
import {startFeats,earnedFeats} from './feats.mjs';
import {nessNames,recruits} from './ness.mjs';
import {arenaText} from './arena-names.mjs';
export {RaidRoom} from './raid-room.mjs';
import {fighterTuningResponse} from './fighter-tuning.mjs';
import {FIGHTERS,STAGES,HIDDEN_FIGHTERS,newMatch,step,blank,cpu,GAME_VERSION} from './engine.mjs';
import {newLoginKey,accountId,accountStub,accountAction} from './profile.mjs';
const ACTIONS=['jump','attack','heavy','special','guard','grab'],MAX_ROOMS_PER_DAY=40,MAX_MATCHES_PER_DAY=30,ROOM_TTL=12*60*60*1000,ARENA_ROOM_TTL=30*24*60*60*1000,MAX_PEOPLE=20,MAX_MATCH_MS=durations.at(-1)*1000+35000;
const json=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const roomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
const autoLabel=id=>'PLAYER '+id.slice(0,4).toUpperCase();
const cleanName=value=>typeof value==='string'?Array.from(value.normalize('NFC').replace(/[\p{Cc}\p{Cs}\u2028\u2029\u202a-\u202e\u2066-\u2069]/gu,'').trim()).slice(0,16).join('').trim():null;
const cleanComment=value=>typeof value==='string'?Array.from(value.normalize('NFC').replace(/[\p{Cc}\p{Cs}\u2028\u2029\u202a-\u202e\u2066-\u2069]/gu,'').trim()).slice(0,100).join('').trim():'';
const validFighter=n=>Number.isInteger(n)&&n>=0&&n<FIGHTERS.length;
const validLook=s=>typeof s==='string'&&s.length===9&&/^[0-9abc]+$/.test(s);
const avatarIndex=n=>Number.isInteger(n)&&n>=0&&n<FIGHTERS.length?n:0;
const coord=(n,min,max,fallback)=>typeof n==='number'&&Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback;
const zoneOf=z=>['watch','lounge','practice'].includes(z)?z:'watch';
const bound=n=>typeof n==='number'&&Number.isFinite(n)?Math.max(-1,Math.min(1,n)):0;
function gate(env){return env.GATE.get(env.GATE.idFromName('daily-utc'))}
// Keep the character budget for Japanese profiles while bounding input
// before deserialization, including requests without a Content-Length.
async function accountBody(req){
 const limit=4096;
 if(Number(req.headers.get('Content-Length'))>3*limit)return null;
 if(!req.body)return '';
 const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
 let raw='',bytes=0;
 try{
  for(;;){
   const {done,value}=await reader.read();
   if(done){raw+=decoder.decode();return raw.length>limit?null:raw}
   bytes+=value.byteLength;
   if(bytes<=3*limit){
    raw+=decoder.decode(value,{stream:true});
    if(raw.length<=limit)continue
   }
   reader.cancel().catch(()=>{});return null
  }
 }finally{reader.releaseLock()}
}
export default {async fetch(req,env){
 const u=new URL(req.url),arena=u.pathname.startsWith('/arena/');
 // Only the private service binding can enter this edition.
 const ness=u.hostname==='brawl.internal'&&u.pathname.startsWith('/ness/');
 if(u.pathname.startsWith('/ness/')&&!ness)return new Response('Not found',{status:404});
 const goro=ness||['/goro/room','/goro/party','/goro/raid'].includes(u.pathname);
 const route=arena?u.pathname.slice(6):goro?u.pathname.slice(5):u.pathname;
 if(u.pathname==='/fighter-data'&&u.hostname==='brawl.internal'&&req.method==='GET')return fighterTuningResponse();
 if(route==='/account'){
 const origin=req.headers.get('Origin'),allowed=!!origin&&[u.origin,env.PAGES_ORIGIN].includes(origin);
 const cors={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Access-Control-Allow-Origin':allowed?origin:u.origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'};
 if(!allowed)return json({error:'Origin not allowed'},403);if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});if(req.method!=='POST')return json({error:'Method'},405);
 let v;try{const raw=await accountBody(req);if(raw===null)return json({error:'Too large'},413);v=JSON.parse(raw)}catch{return json({error:'Invalid request'},400)}
 if(!v||typeof v!=='object'||Array.isArray(v))return json({error:'Invalid request'},400);let key=v.key,action=v.action;if(action==='create'){const limit=await gate(env).fetch('https://internal/account-create',{method:'POST'});if(!limit.ok)return new Response(limit.body,{status:limit.status,headers:{...cors,'Content-Type':'application/json'}});key=newLoginKey()}
 if(action!=='guild'&&!(action==='points'&&!arena)&&!(action==='soloResult'&&!ness)&&!(ness&&['import','delete','round'].includes(action))&&action!=='pass'&&!['create','get','title','practice','athletic','unlock'].includes(action))return json({error:'Invalid action'},400);
 if(arena&&action==='unlock')return json({error:'全ファイター使用可能です'},400);
 const rawId=await accountId(key),id=rawId&&(ness?'ness:'+rawId:arena?'arena:'+rawId:rawId);if(!id)return new Response(JSON.stringify({error:'ログインキーが不正です'}),{status:400,headers:{...cors,'Content-Type':'application/json'}});
 if(action==='guild'){
  if(v.op==='forget')return json({error:'Invalid action'},400);
  const response=await guildStub(env,ness?'ness':arena?'arena':'goro').fetch('https://internal/guild',{method:'POST',body:JSON.stringify({account:id,op:v.op,name:v.name,color:v.color,code:v.code,guild:v.guild,member:v.member,season:v.season,site:v.site,rev:v.rev})});
  return new Response(response.body,{status:response.status,headers:{...cors,'Content-Type':'application/json'}})
 }
 const response=await accountStub(env,id).fetch('https://internal/account/'+action,{method:'POST',body:JSON.stringify({arena,ness,...(action==='points'?{kind:v.kind,points:v.points,counters:v.counters}:{}),...(action==='soloResult'?{keys:v.keys,mode:v.mode,win:v.win}:{}),legacy:ness&&action==='import'?v.legacy:undefined,name:v.name,title:v.title,ko:v.ko,event:v.event,fighter:v.fighter})});let data=await response.json();if(action==='create'&&response.ok)data.key=key;
 if(action==='pass'&&response.ok)data.pass=rawId+'.'+data.pass;
 if(action==='delete'&&ness&&response.ok){
  await guildStub(env,'ness').fetch('https://internal/guild',{method:'POST',body:JSON.stringify({account:id,op:'forget'})})
 }
 return new Response(JSON.stringify(data),{status:response.status,headers:{...cors,'Content-Type':'application/json'}})
 }
 if((arena||goro)&&(route==='/raid'||route==='/party')){
 const party=route==='/party';
 if(req.method!=='GET'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});
 if(req.headers.get('Origin')!==u.origin)return new Response('Origin not allowed',{status:403});
 const create=u.searchParams.get('create')==='1',code=create?roomCode():u.searchParams.get('code');
 if(!/^[A-F0-9]{12}$/.test(code||''))return new Response('Invalid room code',{status:400});
 let unlocked=[],raidAccount=null;
 if((goro||arena&&!party)&&u.searchParams.has('pass')){
  const pass=u.searchParams.get('pass');
  if(!/^[a-f0-9]{64}\.[a-f0-9-]{36}$/.test(pass))return new Response('Invalid pass',{status:403});
  const [id,token]=pass.split('.');
  const check=await accountStub(env,ness?'ness:'+id:arena?'arena:'+id:id).fetch('https://internal/account/redeem',{method:'POST',body:JSON.stringify({token})});
  if(!check.ok)return new Response('Expired pass',{status:403});
  unlocked=(await check.json()).unlocked;if(!ness&&!party)raidAccount=arena?'arena:'+id:id;
 }
 const form=FIGHTERS[Number(u.searchParams.get('fighter'))]?.regalia;
 if(goro&&form&&!(storyMask(Number(u.searchParams.get('crowns')))&(1<<(form-1))))return new Response('Locked',{status:403});
 if(goro&&(ness?recruits:HIDDEN_FIGHTERS).some(h=>h.id===Number(u.searchParams.get('fighter'))&&!unlocked.includes(h.id)))return new Response('Locked',{status:403});
 const room=env.RAIDS.get(env.RAIDS.idFromName((ness?'ness:':goro?'goro:':'')+(party?'party:':'raid:')+code));
 if(create){const init=await room.fetch('https://internal/init',{method:'POST',body:JSON.stringify({code,party,ness,goro:goro&&!ness})});if(!init.ok)return init}
 const internal=new URL('https://internal/connect');if(raidAccount)internal.searchParams.set('raidAccount',raidAccount);if(goro){internal.searchParams.set('allowed',JSON.stringify(unlocked));internal.searchParams.set('crowns',String(storyMask(Number(u.searchParams.get('crowns')))))}for(const k of ['fighter','resume','name','outfit']){const v=u.searchParams.get(k);if(v!==null)internal.searchParams.set(k,v)}
 return room.fetch(new Request(internal,req));
 }
 if(route==='/health')return json({service:ness?'ネス窓BRAWL':arena?'BRAWL ARENA':'GOROBRAWL',version:GAME_VERSION,transport:'wss',roomCap:MAX_PEOPLE,publicMatchCap:arena?null:MAX_MATCHES_PER_DAY,publicRoomCap:arena?null:MAX_ROOMS_PER_DAY});
 if(route!=='/room')return env.ASSETS?env.ASSETS.fetch(req):new Response('Not found',{status:404});
 if(req.method!=='GET'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});
 const origin=req.headers.get('Origin');if(!origin||![u.origin,env.PAGES_ORIGIN].includes(origin))return new Response('Origin not allowed',{status:403});
 if((arena||goro)&&!ness&&u.searchParams.get('find')==='1'){
  const kind=arena?'arena':'goro';
  const queue=env.GATE.get(env.GATE.idFromName('search:'+kind));
  const target=new URL('https://internal/find');target.search=u.search;target.searchParams.set('edition',kind);
  return queue.fetch(new Request(target,req))
 }
 let code=u.searchParams.get('code');const create=u.searchParams.get('create')==='1';
 if(create){if(!arena&&!goro){const grant=await gate(env).fetch('https://internal/create',{method:'POST'});if(!grant.ok)return grant}code=roomCode()}
 else if(!/^[A-F0-9]{12}$/.test(code||''))return new Response('Invalid room code',{status:400});
 const room=env.ROOMS.get(env.ROOMS.idFromName(ness?'ness:'+code:arena?'arena:'+code:code));
 if(create){let init=await room.fetch('https://internal/init',{method:'POST',body:JSON.stringify({code,arena:arena||goro,goro,ness,
   quotes:ness?JSON.parse(decodeURIComponent(req.headers.get('X-Ness-Quotes')||'[]')):undefined})});if(!init.ok)return init}
 const connect=new URL('https://internal/connect');
 if(!create&&u.searchParams.has('ticket')){
  connect.searchParams.set('ticket',u.searchParams.get('ticket'));
  connect.searchParams.set('fighter',u.searchParams.get('fighter')||'0')
 }
 if(!create&&u.searchParams.has('resume'))connect.searchParams.set('resume',u.searchParams.get('resume'));
 return room.fetch(new Request(connect,req));
}};
export class DailyGate{
 constructor(ctx,env){this.ctx=ctx;this.env=env}
 async webSocketMessage(ws,raw){try{await searchTick(this.ctx,this.env,ws,raw)}catch{ws.close(1011,'Search failed')}}
 webSocketClose(ws){try{ws.close(1000,'Left')}catch{}}
 webSocketError(ws){this.webSocketClose(ws)}
 async fetch(req){if(new URL(req.url).pathname==='/find')return searchRoom(this.ctx,req);
 if(new URL(req.url).pathname==='/guild')return guildAction(this.ctx,this.env,req);
 if(new URL(req.url).pathname.startsWith('/account/'))return accountAction(this.ctx,req);if(req.method!=='POST')return new Response('Method',{status:405});const type=new URL(req.url).pathname.slice(1);if(!['create','match','account-create'].includes(type))return new Response('Not found',{status:404});
 const key='usage';const day=new Date().toISOString().slice(0,10),cap=type==='create'?MAX_ROOMS_PER_DAY:type==='account-create'?100:MAX_MATCHES_PER_DAY;
 return this.ctx.storage.transaction(async tx=>{let counters=await tx.get(key);if(!counters||counters.day!==day)counters={day,create:0,match:0};counters[type]??=0;if(counters[type]>=cap)return json({error:'Daily free-use limit reached'},429);counters[type]++;await tx.put(key,counters);return json({remaining:cap-counters[type]})})
 }}
// Preserve previously saved CPU strength and requests from pre-v0.35 clients.
function cpuLevel(level,version){if(version===2)return [1,2,3,4].includes(level)?level:2;return level===2?3:level===3?4:level===1?1:2}
export class GameRoom{
 constructor(ctx,env){this.ctx=ctx;this.env=env;this.returns=new Map();this.members=new Map();this.seats=[null,null];this.meta=null;this.match=null;this.matchId=null;this.timer=null;this.starting=false;this.ticks=0;this.last=0;this.carry=0;this.startedAt=0;this.hostId=null;this.recorded=false;this.chatSeq=0;
 ctx.blockConcurrencyWhile(async()=>{this.meta=await ctx.storage.get('meta')||null;if(this.meta?.arena&&this.meta.multi)this.seats=[null,null,null,null];for(const ws of ctx.getWebSockets()){const a=ws.deserializeAttachment();if(!a?.id)continue;const c=this.makeClient(ws,a);this.members.set(ws,c);if(c.seat>=0&&c.seat<this.seats.length&&!this.seats[c.seat])this.seats[c.seat]=c;if(a.host)this.hostId=c.id;}if(this.meta){this.meta.stocks??=3;this.meta.seconds??=300;this.meta.bots??=[];for(const b of this.meta.bots)if(Number.isInteger(b.seat)&&b.seat>=0&&b.seat<this.seats.length&&!this.seats[b.seat])this.seats[b.seat]={...b,fighter:b.fighter??0,label:this.meta.arena?this.cpuName(b.fighter??0):b.label,bot:true,level:cpuLevel(b.level,b.levelVersion),levelVersion:2};}this.electHost();});

 }
 cpuName(fighter){const name=this.meta?.ness?nessNames[FIGHTERS[fighter].role]:FIGHTERS[fighter].name;return 'CPU '+(this.publicArena()?arenaText(name):name)}
 electHost(){if([...this.members.values()].some(c=>c.id===this.hostId))return;this.hostId=this.members.values().next().value?.id??null;for(const c of this.members.values())this.persist(c)}
 makeClient(ws,a){return {ws,look:validLook(a.look)?a.look:undefined,city:a.city,stream:a.stream===true,duels:a.duels||[],resume:a.resume||crypto.randomUUID(),crowns:a.crowns,outfits:a.outfits,hand:a.hand,order:a.order,ready:!!a.ready,wait:a.wait||0,id:a.id,label:a.label,seat:a.seat??-1,zone:(a.seat??-1)>=0?'ring':zoneOf(a.zone),fighter:a.fighter??0,random:a.random===true,avatar:avatarIndex(a.avatar),x:coord(a.x,.09,.91,.5),y:coord(a.y,.32,.92,.65),input:blank(),pulses:{},twinPulses:{},lastInput:Date.now(),wins:a.wins??0,streak:a.streak??0,account:a.account||null,title:a.title||'',unlocked:Array.isArray(a.unlocked)?a.unlocked:[],lastChat:0,lastChatAward:0,chatCount:0,tokens:90,rateTime:Date.now()}}
 persist(c){c.ws.serializeAttachment({look:c.look,city:c.city,stream:c.stream,duels:c.duels,resume:c.resume,crowns:c.crowns,outfits:c.outfits,hand:c.hand,order:c.order,ready:c.ready,wait:c.wait,id:c.id,label:c.label,seat:c.seat,zone:c.zone,fighter:c.fighter,random:c.random,avatar:c.avatar,x:c.x,y:c.y,host:c.id===this.hostId,wins:c.wins,streak:c.streak,account:c.account,title:c.title,unlocked:c.unlocked})}
 send(c,msg){try{if(c.ws.readyState===1)c.ws.send(typeof msg==='string'?msg:JSON.stringify(msg))}catch{}}
 error(c,message){this.send(c,{type:'error',message})}
 publicArena(){return !!this.meta?.arena&&!this.meta.goro}
 allowed(c,i){
  if(!validFighter(i))return false;
  if(this.meta?.goro)return this.drawPool().includes(i);
  return !this.isHidden(a=>a.id===i)||c.unlocked.includes(i)
 }
 reconcile(roster){
  // The running match owns a frozen lineup, even if a spectator disconnects.
  let reset=false,bots=false;
  for(const member of this.members.values()){
   let changed=false;
   if(!roster.includes(member.avatar)){member.avatar=0;changed=true}
   if(!this.running()||member.seat<0){
    if(!roster.includes(member.fighter)){member.fighter=0;changed=true;if(member.seat>=0)reset=true}
    if(member.hand?.some(i=>!roster.includes(i))||member.order?.some(i=>!roster.includes(i))){
     delete member.hand;delete member.order;changed=true;reset=true
    }
   }
   if(changed)this.persist(member)
  }
  if(!this.running())for(const bot of this.seats){
   if(!bot?.bot||roster.includes(bot.fighter))continue;
   bot.fighter=bot.avatar=0;bot.label=this.cpuName(0);reset=bots=true
  }
  if(reset)this.resetReady();
  if(bots)this.saveMeta().catch(()=>{})
 }
 isHidden(test){return !this.publicArena()&&(this.meta?.ness?recruits:HIDDEN_FIGHTERS).some(test)}
 running(){return !!this.match&&!this.match.over}
 saveMeta(){this.meta.bots=this.seats.filter(v=>v?.bot&&!v.standin).map(v=>({...v}));return this.ctx.storage.put('meta',this.meta)}
 memberView(c){return {look:c.look,duels:c.duels?.filter(([id])=>this.presentIds?.has(id)),ready:!!c.ready,id:c.id,label:c.label,seat:c.seat,outfit:Number(c.outfits?.[c.fighter])||0,zone:c.seat>=0?'ring':zoneOf(c.zone),...(c.random?{random:true}:{}),fighter:c.fighter,avatar:c.avatar,x:c.x,y:c.y,bot:!!c.bot,wins:c.wins??0,streak:c.streak??0,level:c.level,title:this.publicArena()?arenaText(c.title||''):c.title||''}}
 waiting(){return [...this.members.values()].filter(c=>c.wait&&c.seat<0).sort((a,b)=>a.wait-b.wait)}
 enqueue(c,point={}){
  const line=this.waiting();
  c.zone='watch';c.seat=-1;c.wait=Math.max(Date.now(),...line.map(q=>q.wait+1));
  c.x=coord(point.x,.09,.91,.15+.23*(line.length%4));
  c.y=coord(point.y,.32,.92,.55+.31*(Math.floor(line.length/4)%2));
  this.persist(c)
 }
 fill(){
  if(!this.meta?.arena||this.running()||this.starting)return;
  for(const c of this.waiting()){
   const i=this.seats.indexOf(null);if(i<0)break;
   this.resetReady();c.wait=0;c.seat=i;c.zone='ring';this.seats[i]=c;this.persist(c)
  }
 }
 resetReady(){
  for(const c of this.members.values())if(c.ready){c.ready=false;this.persist(c)}
 }
 won(i){
  const m=this.match;
  return m.winner>=0&&(m.rule==='team'?m.players[i]?.team:i)===m.winner
 }
 rotate(){
  this.returns.clear();
  if(!this.meta.arena)return;
  const w=this.match.winner,policy=this.meta.rotation||'loser';
  const original=this.seats.filter(c=>c&&!c.bot);
  this.seats=this.seats.map(c=>c?.standin?null:c);
  this.fill();
  const outgoing=original.filter(c=>c&&!c.bot&&policy!=='fixed'&&(w<0||(policy==='winner'?this.won(c.seat):!this.won(c.seat))));
  // Only rotate as many seats as there are challengers already waiting.
  const count=this.waiting().length;
  for(const c of outgoing.slice(0,count)){this.seats[c.seat]=null;this.enqueue(c)}
  this.fill();this.saveMeta().catch(()=>{})
 }
 roomState(roster=this.meta.goro?this.drawPool():undefined){this.presentIds=new Set([...this.members.values()].map(v=>v.id));return {roster,...(this.meta.oracle?{oracle:true}:{}),variant:this.meta.variant||'normal',draw:this.meta.draw||'fixed',multi:!!this.meta.multi,team:!!this.meta.team,sides:this.meta.sides||[0,1,0,1],friendly:!!this.meta.friendly,rotation:this.meta.rotation||'loser',queue:this.waiting().map(c=>this.memberView(c)),code:this.meta.code,count:this.members.size+this.seats.filter(v=>v?.bot).length,hostId:this.hostId,stage:this.meta.stage,stagePool:this.meta.stagePool,gimmicks:this.meta.gimmicks===true,contract:['none','berserker','sky'].includes(this.meta.contract)?this.meta.contract:'none',stocks:this.meta.stocks,seconds:this.meta.seconds,running:this.running(),seats:this.seats.map(c=>c&&this.memberView(c)),members:[...this.members.values(),...this.seats.filter(v=>v?.bot)].map(c=>this.memberView(c))}}
 announce(){if(!this.meta)return;const roster=this.meta.goro?this.drawPool():undefined;if(roster)this.reconcile(roster);const payload=JSON.stringify({type:'room',room:this.roomState(roster)});for(const c of this.members.values())this.send(c,payload)}
 snapshotFighter(f){
  if(this.meta?.ness&&f&&nessNames[f.role])return {...f,name:nessNames[f.role]};
  if(!this.publicArena()||!f)return f;
  return {...f,name:arenaText(f.name),desc:arenaText(f.desc||'')}
 }
 snapshot(target=null,early=false){if(!this.match)return;const m=this.match,view={...m,lastEvent:this.publicArena()?arenaText(m.lastEvent):m.lastEvent,particles:m.particles.slice(-35),players:m.players.map(p=>({...p,f:this.snapshotFighter(p.f),observed:undefined,prev:undefined,buffer:undefined,cmdHistory:undefined,aiPlan:undefined,twin:p.twin?{...p.twin,f:this.snapshotFighter(p.twin.f),observed:undefined,prev:undefined,buffer:undefined,cmdHistory:undefined,aiPlan:undefined}:undefined}))};broadcast(this,view,target,early)}
 async fetch(req){const path=new URL(req.url).pathname;
 if(path==='/init'&&req.method==='POST'){if(this.meta)return new Response('Already exists',{status:409});const {code,arena,goro,ness,quotes,tickets}=await req.json();if(!/^[A-F0-9]{12}$/.test(code))return new Response('Bad code',{status:400});this.meta={code,...(tickets?{tickets}:{}),...(ness?{ness,quotes}:{}),goro:goro===true,arena:arena===true,stage:-1,gimmicks:true,contract:'none',stocks:3,seconds:300,bots:[],created:Date.now(),emptySince:Date.now()};await this.ctx.storage.put('meta',this.meta);return json({ok:true})}
 if(path!=='/connect'||!this.meta||(!this.members.size&&Date.now()-(this.meta.emptySince??this.meta.created)>(this.meta.arena?ARENA_ROOM_TTL:ROOM_TTL)))return new Response('Room not found or expired',{status:404});
 if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('Bad request',{status:400});
 let assigned=-1;
 if(this.meta.tickets){
  const ticket=new URL(req.url).searchParams.get('ticket');
  assigned=ticket?this.meta.tickets.indexOf(ticket):-1;
  if(assigned<0||this.seats[assigned]||Date.now()-this.meta.created>60000)return new Response('Seat reserved',{status:403});
  this.meta.tickets[assigned]=null
 }
 // A retry may arrive before the previous transport has noticed the outage.
 const token=new URL(req.url).searchParams.get('resume');
 if(token&&this.running()&&this.match.rule){
  const live=[...this.members.values()].find(c=>c.seat>=0&&c.resume===token);
  const saved=this.returns.get(token);
  const seat=live?.seat??saved?.seat;
  if(live||(saved&&saved.until>Date.now()&&this.seats[seat]===saved.sub)){
   const c=live||saved.client;
   this.returns.delete(token);
   const pair=new WebSocketPair(),[client,server]=Object.values(pair);
   if(live){this.members.delete(c.ws);try{c.ws.close(1000,'Resumed')}catch{}}
   Object.assign(c,{ws:server,seat,zone:'ring',resume:crypto.randomUUID(),input:blank(),pulses:{},twinPulses:{},lastInput:Date.now(),quality:null,probe:null,stream:false,base:null,received:0,applied:0,urgent:false});
   this.ctx.acceptWebSocket(server);this.members.set(server,c);
   this.seats[seat]=c;this.match.players[seat].bot=false;
   this.persist(c);this.send(c,{type:'welcome',stream:1,id:c.id,resume:c.resume,rejoined:true});
   this.announce();this.snapshot(c);
   return new Response(null,{status:101,webSocket:client})
  }
 }
 if(this.members.size+this.seats.filter(v=>v?.bot).length>=MAX_PEOPLE)return new Response('Room full',{status:429});
 const pair=new WebSocketPair(),[client,server]=Object.values(pair),id=crypto.randomUUID(),c=this.makeClient(server,{id,label:autoLabel(id),seat:-1,fighter:0,avatar:0,x:.14+(this.members.size%5)*.18,y:.38+Math.floor(this.members.size/5)*.17});
 if(assigned>=0){
  const fighter=Number(new URL(req.url).searchParams.get('fighter'));
  if(Number.isInteger(fighter)&&this.allowed(c,fighter))c.fighter=c.avatar=fighter;
  c.seat=assigned;c.zone='ring';this.seats[assigned]=c
 }
 this.ctx.acceptWebSocket(server);this.members.set(server,c);this.electHost();this.persist(c);
 if(assigned>=0)await this.saveMeta();
 this.send(c,{type:'welcome',stream:1,id,resume:c.resume});this.announce();if(this.running())this.snapshot(c);return new Response(null,{status:101,webSocket:client})
 }
 input(c,v){if(!v||typeof v!=='object')return;const b=blank();if(Number.isInteger(v.edict)&&v.edict>=1&&v.edict<=3)b.edict=v.edict;else if(c.input.edict)b.edict=c.input.edict;b.x=bound(v.x);b.y=bound(v.y);if(this.meta?.ness)b.shortHop=v.shortHop===true;for(const k of ACTIONS){b[k]=v[k]===true;if(b[k]&&!c.input[k]||Array.isArray(v.pulses)&&v.pulses.includes(k)){let d=v.dirs?.[k];c.pulses[k]={...(b.shortHop&&k==='jump'?{low:true}:{}),x:bound(d?.x??b.x),y:bound(d?.y??b.y)}}}
 if(this.match?.players[c.seat]?.f.role==='dual'){const q=blank(),t=v.twin&&typeof v.twin==='object'?v.twin:{};q.x=this.meta?.arena&&Number.isFinite(t.x)?bound(t.x):b.x;q.y=this.meta?.arena&&Number.isFinite(t.y)?bound(t.y):b.y;c.twinPulses??={};for(const k of ACTIONS){q[k]=t[k]===true;if(q[k]&&!c.input.twin?.[k]||Array.isArray(t.pulses)&&t.pulses.includes(k)){const d=t.dirs?.[k];c.twinPulses[k]={x:bound(d?.x??q.x),y:bound(d?.y??q.y)}}}b.twin=q}c.input=b;c.lastInput=Date.now()}
 take(c){c.applied=c.received;if(Date.now()-c.lastInput>350){c.input=blank();c.pulses={};c.twinPulses={}}const b={...c.input,pulses:Object.keys(c.pulses),dirs:c.pulses};delete c.input.edict;if(this.match?.players[c.seat]?.f.role==='dual'){b.twin={...(c.input.twin||blank()),pulses:Object.keys(c.twinPulses||{}),dirs:c.twinPulses||{}};c.twinPulses={}}c.pulses={};return b}
 stopTimer(){if(this.timer!==null){clearInterval(this.timer);this.timer=null}}
 recordResult(){if(this.recorded||!this.match?.over)return;this.recorded=true;if(this.match.draft?.round===0||!this.seats.filter(Boolean).length)return;const w=this.match.winner;const m=this.match,ids=this.seats.filter(Boolean).map(c=>c.account);
 if(m.frame>=120&&m.reason&&!/退出|エラー|空になり/.test(m.reason)&&new Set(ids.filter(Boolean)).size===ids.filter(Boolean).length){
  for(let i=0;i<m.players.length;i++){const c=this.seats[i];if(!c.account||c.bot)continue;let body={arena:this.publicArena(),id:this.matchId,win:this.won(i),loss:w>=0&&!this.won(i),cpu:this.seats.some(v=>v?.bot),fighter:m.players[i].type,stage:m.s.stage,stats:m.players[i].stats,feats:earnedFeats(m,i)};
   const job=accountStub(this.env,c.account).fetch('https://internal/account/match',{method:'POST',body:JSON.stringify(body)}).then(async res=>{if(res.ok){let profile=await res.json();if(this.members.has(c.ws)&&c.account===ids[i])this.send(c,{type:'account',profile})}}).catch(()=>{});this.ctx.waitUntil?.(job)
  }
 }
 if(this.meta.arena&&m.players.length===2&&w>=0&&this.seats.slice(0,2).every(c=>c&&!c.bot)&&!/退出|エラー|空になり/.test(m.reason||'')){
  for(let i=0;i<2;i++){
   const c=this.seats[i],id=this.seats[1-i].id;
   const row=c.duels.find(d=>d[0]===id)||[id,0,0];
   row[this.won(i)?1:2]++;
   c.duels=[row,...c.duels.filter(d=>d[0]!==id)].slice(0,MAX_PEOPLE)
  }
 }
 for(let i=0;i<m.players.length;i++){const c=this.seats[i];if(this.won(i)){c.wins=(c.wins??0)+1;c.streak=(c.streak??0)+1}else c.streak=0;if(!c.bot)this.persist(c)}this.saveMeta().catch(()=>{})}
 finish(winner,reason,skip=false){if(!this.running())return;this.match.over=true;if(this.match.draft)delete this.match.draft.pending;this.match.winner=winner;this.match.reason=reason;this.recordResult();this.snapshot();this.stopTimer();if(!skip)this.rotate();this.announce()}
 stand(c){
  c.wait=0;if(c.seat<0)return;
  this.resetReady();const i=c.seat;
  if(this.running()&&this.match.rule){
   this.seats[i]={bot:true,standin:true,id:'CPU-'+i,seat:i,avatar:c.fighter,fighter:c.fighter,label:this.cpuName(c.fighter)};
   this.match.players[i].bot=true
  }else{
   this.seats[i]=null;
   if(this.running()){this.seats[i]=c;this.finish(1-i,'対戦者が退出しました',true);this.seats[i]=null}
  }
  c.seat=-1;c.zone='watch';this.persist(c);
  if(this.running()&&!this.seats.some(v=>v&&!v.bot))this.finish(-1,'対戦者が退出しました')
 }
 async webSocketMessage(ws,raw){const c=this.members.get(ws);if(!c)return;if(typeof raw!=='string'||raw.length>6000){ws.close(1009,'Message too large');return}
 const now=Date.now(),rate=this.running()&&c.seat>=0?75:5;c.tokens=Math.min(90,c.tokens+(now-c.rateTime)*rate/1000);c.rateTime=now;if(c.tokens<1){ws.close(1008,'Rate limit');return}c.tokens--;let msg;try{msg=JSON.parse(raw)}catch{return}if(!msg||typeof msg.type!=='string')return;
 if(this.meta.tickets){
  if(!['input','probe','echo','stream','start','look'].includes(msg.type))return;
  if(msg.type==='start')msg={type:'start',ready:msg.ready}
 }
 // Fixed cosmetic slots only. Never accept client URLs, prices or gameplay state.
 if(msg.type==='look'){
  if(validLook(msg.look)&&msg.look!==c.look){
   c.look=msg.look;this.persist(c);this.announce()
  }
  return
 }
 if(msg.type==='oracle')return oracleVote(this,c,msg);
 if(msg.type==='city')return cityAction(this,c,msg,now);
 if(msg.type==='stream'){if(c.stream!==(msg.v===1)){c.stream=msg.v===1;this.persist(c)}c.base=null;return}
 if(msg.type==='probe'){
  if(now-(c.probe?.time||0)<900)return;
  c.probe={time:now,nonce:crypto.randomUUID()};
  this.send(c,{type:'echo',nonce:c.probe.nonce});return
 }
 if(msg.type==='echo'){
  if(!c.probe||c.probe.used||msg.nonce!==c.probe.nonce)return;
  c.probe.used=true;
  const ms=Math.max(0,Math.min(9999,now-c.probe.time));
  c.quality={ms,time:now,bad:ms>=160?(c.quality?.bad||0)+1:0};
  if(now-(this.lastQuality||0)>=1200){
   this.lastQuality=now;
   const rows=[...this.members.values()].map(p=>{
    const q=p.quality,fresh=q&&now-q.time<5500;
    return [p.id,fresh?q.ms:null,!!q&&(!fresh||q.bad>=2)]
   });
   const data=JSON.stringify({type:'quality',rows});
   for(const p of this.members.values())this.send(p,data)
  }
  return
 }
 if(msg.type==='account'){
 if(this.running()||this.starting)return this.error(c,'試合終了後にログインしてください');
 if(msg.key==null){c.account=null;c.title='';c.unlocked=[];if(!this.allowed(c,c.avatar))c.avatar=0;if(!this.allowed(c,c.fighter))c.fighter=0;this.persist(c);this.announce();return}
 const rawId=await accountId(msg.key),id=rawId&&(this.meta.ness?'ness:'+rawId:this.publicArena()?'arena:'+rawId:rawId);if(!id)return this.error(c,'ログインキーが不正です');let response=await accountStub(this.env,id).fetch('https://internal/account/get',{method:'POST',body:JSON.stringify({arena:this.publicArena()})});if(!response.ok)return this.error(c,'ログインできません');const profile=await response.json();
 if(!this.members.has(ws)||this.running()||this.starting)return;
 c.account=id;c.chatCount=profile.stats.comments||0;c.title=profile.titleName;c.unlocked=profile.unlocked;if(!this.allowed(c,c.avatar))c.avatar=0;if(!this.allowed(c,c.fighter))c.fighter=0;this.persist(c);this.announce();this.send(c,{type:'account',profile});return
 }
 if(msg.type==='draftNext')return this.confirmDraft(c,msg,now);
 if(msg.type==='input'){if(this.running()&&!this.match.draft?.pending&&c.seat>=0){
   const old=c.input;this.input(c,msg.input);
   if(c.stream&&Number.isSafeInteger(msg.seq)&&msg.seq>0){
    c.received=msg.seq;
    if((Math.sign(old.x)!==Math.sign(c.input.x)||ACTIONS.some(k=>c.input[k]&&!old[k]))&&
       now-(c.lastRush||0)>=65){
     c.urgent=true;c.lastRush=now;this.rush=true
    }
   }
  }return}
 if(!this.running()&&['seat','queue','start'].includes(msg.type)&&typeof msg.outfits==='string'&&/^[0-7]{36,52}$/.test(msg.outfits))c.outfits=msg.outfits;
 if(msg.type==='queue'&&this.meta.arena){
  if(c.seat>=0||this.starting)return;
  if(msg.join===false)c.wait=0;
  else{
   if(!this.allowed(c,msg.fighter))return this.error(c,'未解放のファイターです');
   c.random=msg.random===true;c.fighter=c.random?0:msg.fighter;if(this.allowed(c,msg.avatar))c.avatar=msg.avatar;
   if(!c.wait)this.enqueue(c,msg)
  }
  this.persist(c);this.fill();this.announce();return
 }
 if(msg.type==='watch'||msg.type==='zone'){
 if(msg.keepSeat===true&&(c.seat>=0||c.wait))return;
 const z=msg.type==='watch'?'watch':msg.zone;if(!['watch','lounge','practice'].includes(z))return;
 if(this.starting||this.running()&&c.seat>=0&&(msg.type==='zone'||'x' in msg||'y' in msg))return this.error(c,'試合中はリングから移動できません');
 if(c.wait&&z==='watch'&&msg.type==='watch'&&!('x' in msg)){if(this.running())this.snapshot(c);return}
 this.stand(c);this.fill();c.zone=z;c.x=coord(msg.x,.09,.91,c.x);c.y=coord(msg.y,.32,.92,c.y);this.persist(c);this.announce();if(z==='watch'&&this.running())this.snapshot(c);return
 }
 if(msg.type==='chat'){if(!this.meta.arena&&this.running()&&c.seat>=0)return;const message=cleanComment(msg.text);if(!message||now-c.lastChat<350)return;c.lastChat=now;const payload=JSON.stringify({type:'chat',id:++this.chatSeq,label:c.label,text:message});for(const v of this.members.values())if((v.ws.bufferedAmount||0)<160000)this.send(v,payload);
  // Leave chat delivery immediate; persist only eligible authenticated comments.
  if(c.account&&(this.meta.ness||c.chatCount<300||message==='👍')&&now-c.lastChatAward>=1500){c.lastChatAward=now;const account=c.account;
   const job=accountStub(this.env,account).fetch('https://internal/account/comment',{method:'POST',body:JSON.stringify({arena:this.publicArena(),like:message==='👍',quote:this.meta.ness&&this.meta.quotes.includes(message)})}).then(async res=>{if(!res.ok)return;let profile=await res.json();if(this.members.has(ws)&&c.account===account){c.chatCount=profile.stats.comments;this.send(c,{type:'account',profile})}}).catch(()=>{});
   if(this.ctx.waitUntil)this.ctx.waitUntil(job);else await job;
  }return}
 if(msg.type==='profile'){let changed=false;
 if(this.meta.goro&&msg.crowns!==undefined&&storyMask(msg.crowns)!==c.crowns){c.crowns=storyMask(msg.crowns);changed=true}const idle=!this.running()&&!this.starting;
 if((idle||this.meta.arena&&c.seat<0)&&Number.isInteger(msg.avatar)&&msg.avatar>=0&&msg.avatar<(this.meta.arena?FIGHTERS.length:25)&&this.allowed(c,msg.avatar)&&c.avatar!==msg.avatar){c.avatar=msg.avatar;changed=true}
 const name=cleanName(msg.name);if((idle||c.seat<0)&&name!==null){const label=name||autoLabel(c.id);if(c.label!==label){c.label=label;changed=true}}
 if(changed){this.persist(c);this.announce()}return}
 if(msg.type==='lobbyMove'){if(!this.starting&&c.seat<0&&(!this.running()||c.zone!=='watch'||c.wait)&&typeof msg.x==='number'&&typeof msg.y==='number'&&Number.isFinite(msg.x)&&Number.isFinite(msg.y)){let x=coord(msg.x,.09,.91,c.x),y=coord(msg.y,.32,.92,c.y);if(x!==c.x||y!==c.y){c.x=x;c.y=y;this.persist(c);this.announce()}}return}
 if(this.running()||this.starting){this.error(c,'試合中です');return}
 if(msg.type==='seat'){const i=msg.seat,f=msg.fighter;if(!Number.isInteger(i)||i<0||i>=this.seats.length||!Number.isInteger(f)||f<0||f>=(this.meta.arena?FIGHTERS.length:25))return;if(!this.allowed(c,f))return this.error(c,'未解放のファイターです');if(this.seats[i]&&this.seats[i]!==c)return this.error(c,'その席は使用中です');if(c.seat>=0)this.seats[c.seat]=null;c.seat=i;c.zone='ring';c.random=!!this.meta.arena&&msg.random===true;c.fighter=c.random?0:f;if(this.meta.arena&&this.allowed(c,msg.avatar))c.avatar=msg.avatar;this.resetReady();this.seats[i]=c;c.wait=0;this.persist(c);this.fill();this.announce();return}
 if(msg.type==='stage'||msg.type==='rules'){if(c.id!==this.hostId)return this.error(c,'部屋主のみ変更できます');if(this.meta.arena){
  if(typeof msg.oracle==='boolean')this.meta.oracle=msg.oracle;
  this.resetReady();if(['winner','loser','fixed'].includes(msg.rotation))this.meta.rotation=msg.rotation;
  if(typeof msg.multi==='boolean'&&msg.multi!==!!this.meta.multi){
   this.meta.multi=msg.multi;
   if(msg.multi)this.seats.push(null,null);
   else for(const v of this.seats.splice(2))if(v&&!v.bot)this.enqueue(v)
  }
  if(!this.meta.multi||msg.team===false)this.meta.team=false;
  else if(msg.team===true)this.meta.team=true;
  if(this.meta.team){
   if(Array.isArray(msg.sides)&&msg.sides.length===4&&msg.sides.every(t=>t===0||t===1))this.meta.sides=msg.sides;
   this.meta.sides??=[0,1,0,1];
   if(typeof msg.friendly==='boolean')this.meta.friendly=msg.friendly
  }else{delete this.meta.sides;delete this.meta.friendly}
  if(this.meta.arena&&!this.meta.ness){
   if(this.meta.multi)this.meta.variant='normal';else if(['normal','assist','surge','danger'].includes(msg.variant))this.meta.variant=msg.variant;
   const draw=this.meta.multi?'fixed':['fixed','random','draft','squad3','squad5'].includes(msg.draw)?msg.draw:this.meta.draw;
   if(draw!==this.meta.draw){
    this.meta.draw=draw;
    for(const v of this.members.values()){delete v.hand;delete v.order;this.persist(v)}
   }
  }
  this.fill()
 }const stage=msg.stage,stocks=msg.stocks,seconds=msg.seconds;if(Number.isInteger(stage)&&stage>=-1&&stage<STAGES.length)this.meta.stage=stage;
 if(Array.isArray(msg.stagePool)){const pool=STAGES.map((_,i)=>i).filter(i=>msg.stagePool.includes(i));if(pool.length)this.meta.stagePool=pool}
 if(typeof msg.gimmicks==='boolean')this.meta.gimmicks=msg.gimmicks;if(['none','berserker','sky'].includes(msg.contract))this.meta.contract=msg.contract;if(stockCounts.includes(stocks))this.meta.stocks=stocks;if(durations.includes(seconds))this.meta.seconds=seconds;await this.saveMeta();this.announce();return}
 if(msg.type==='bot'){
  if(c.id!==this.hostId)return this.error(c,'部屋主のみCPUを管理できます');
  const i=msg.seat;
  if(!Number.isInteger(i)||i<0||i>=this.seats.length)return;
  const current=this.seats[i],edit=msg.action==='update';
  if(msg.action==='remove'){
   if(!current?.bot)return;
   this.seats[i]=null
  }else if(msg.action==='add'||edit){
   if(edit){
    if(!current?.bot||current.standin||current.id!==msg.botId)return this.error(c,'CPUの席が変更されました');
    if(msg.levelVersion!==2||![1,2,3,4].includes(msg.level))return this.error(c,'CPUの強さを選び直してください')
   }else if(current||this.members.size+this.seats.filter(v=>v?.bot).length>=MAX_PEOPLE)return this.error(c,'空席がありません');
   const allowed=this.meta.goro?this.drawPool():FIGHTERS.map((_,id)=>id).filter(id=>(this.meta.arena||id<25)&&this.allowed(c,id));
   const random=!!this.meta.arena&&msg.fighter===-1;
   const keep=edit&&(current.random?random:msg.fighter===current.fighter);
   if(edit&&!keep&&msg.fighter!==-1&&!allowed.includes(msg.fighter))return this.error(c,'このファイターは選べません');
   const f=random?0:keep||allowed.includes(msg.fighter)?msg.fighter:allowed[Math.floor(Math.random()*allowed.length)];
   const level=cpuLevel(msg.level,msg.levelVersion);
   if(keep&&current.level===level)return;
   // Keep an edited CPU seated throughout the update, even with a full queue.
   const bot=edit?current:{id:'CPU-'+crypto.randomUUID(),bot:true,seat:i,wins:0,streak:0};
   this.seats[i]=Object.assign(bot,{random,label:random?'CPU おまかせ':this.cpuName(f),fighter:f,avatar:f,level,levelVersion:2})
  }else return;
  this.resetReady();if(!edit)this.fill();await this.saveMeta();this.announce();return
 }
 if(msg.type==='start'){
  // Only the progression editions need a device-specific story mask.
  if(this.meta.goro&&msg.crowns!==undefined&&storyMask(msg.crowns)!==c.crowns){
   c.crowns=storyMask(msg.crowns);this.persist(c);this.announce()
  }
  return this.startRound(c,msg.ready!==false,msg.order)
 }
 }
 drawPool(c){
  if(this.meta?.goro)return roomRoster(this.members.values(),this.meta.ness);
  return FIGHTERS.map((_,i)=>i).filter(i=>{
   const form=FIGHTERS[i].regalia;
   return (!form||this.publicArena()||c.crowns&(1<<(form-1)))&&this.allowed(c,i)
  })
 }
 async startRound(c,ready,order){
 const draw=this.meta.arena&&!this.meta.ness&&!this.meta.multi?this.meta.draw:'fixed';
 const size=squadSize(draw);
 const lineup=this.seats.filter(Boolean);
 const seated=c.seat>=0&&this.seats[c.seat]===c;
 const cpuOnly=this.meta.arena&&lineup.length>0&&lineup.every(v=>v.bot);
 if(this.meta.arena){
  if(lineup.length<(this.meta.multi?3:2))return this.error(c,'リングに参加者が揃っていません');
  if(this.meta.team&&new Set(lineup.map(v=>this.meta.sides[v.seat])).size!==2)return this.error(c,'蒼組と紅組に1人以上ずつ配置してください');
  if(cpuOnly){
   if(!ready)return;
   c.zone='watch';this.persist(c)
  }else{
   if(!seated)return this.error(c,'対戦者のみ開始できます');
   if((size||draw==='draft')&&ready){
    const pool=this.drawPool(c);
    if(size)c.hand=pool;else if(c.hand?.length!==5||!c.hand.every(i=>pool.includes(i)))c.hand=deal(pool,5);
    this.persist(c);
    if(!Array.isArray(order)||order.length!==(size||3)||new Set(order).size!==(size||3)||!order.every(i=>c.hand.includes(i))){
     this.send(c,{type:'draftHand',hand:c.hand});return
    }
    c.order=order
   }
   c.ready=ready;this.persist(c);
   if(!lineup.every(v=>v.bot||v.ready)){this.announce();return}
  }
 }else if(!seated||lineup.length<2)return this.error(c,'リングの2人が揃うと対戦者が開始できます');
 if(size||draw==='draft'){
  for(const v of lineup)if(!v.bot&&(!v.order||!v.order.every(i=>this.allowed(v,i)))){
   v.ready=false;delete v.hand;this.persist(v);this.announce();return
  }
 }
 this.starting=true;
 try{
 this.resetReady();
 const seats=this.seats.filter(Boolean);
 if(this.meta.multi){
  // Compact vacant seats without changing a fighter's team.
  if(this.meta.team)this.meta.sides=[...seats.map(v=>this.meta.sides[v.seat]),...this.seats.flatMap((v,i)=>v?[]:[this.meta.sides[i]])];
  this.seats=[...seats,...Array(4-seats.length).fill(null)];
  seats.forEach((v,i)=>{v.seat=i;if(!v.bot)this.persist(v)});this.saveMeta().catch(()=>{})
 }if(!this.meta.arena){const grant=await gate(this.env).fetch('https://internal/match',{method:'POST'});if(!grant.ok)return this.error(c,'本日の無料対戦枠に達しました。明日また遊べます。')}if(!seats.every((v,i)=>this.seats[i]===v))return;
 for(const v of seats){if(!v.bot){v.input=blank();v.pulses={};v.twinPulses={};v.lastInput=Date.now()}}
 const hands=draw==='draft'?seats.map(v=>v.bot?deal(this.drawPool(c),5):v.hand):null;
 const teams=(size||hands)?seats.map((v,i)=>v.bot?deal(hands?hands[i]:this.drawPool(c),size||3):v.order):null;
 // Keep the seat preference intact. Resolve once per round, only after
 // every human is ready, from the roster still available in this room.
 const picks=seats.map((v,i)=>teams?teams[i][0]:draw==='random'||v.random?null:v.fighter);
 for(const [i,v] of seats.entries())if(picks[i]===null){
  const pool=this.drawPool(v.bot?c:v);
  const unique=pool.filter(id=>!picks.includes(id));
  picks[i]=deal(unique.length?unique:pool,1)[0]
 }
 const labels=seats.map((v,i)=>v.bot&&v.random?this.cpuName(picks[i]):v.label);
 for(const v of seats)if(v.hand){delete v.hand;delete v.order;this.persist(v)}
 const settings={variant:this.meta.variant||'normal',...(seats.length>2?{party:this.meta.team?'team':'stock',friendly:!!this.meta.friendly,seats:seats.map((c,i)=>({team:this.meta.sides?.[c.seat],type:picks[i],label:labels[i],bot:!!c.bot,level:c.level}))}:{}),seconds:this.meta.seconds,arena:!!this.meta.arena,stage:this.meta.stage,stagePool:this.meta.stagePool,gimmicks:this.meta.gimmicks===true,contract:['berserker','sky'].includes(this.meta.contract)?this.meta.contract:undefined,p1:picks[0],p2:picks[1],stocks:stockCounts.includes(this.meta.stocks)?this.meta.stocks:3,mode:'online',names:labels,level:0,seed:crypto.getRandomValues(new Uint32Array(1))[0]};
 this.match=size?squadMatch(newMatch,settings,teams):teams?draftMatch(newMatch,settings,teams,hands):newMatch(settings);
 if(this.meta.arena&&!this.match.draft)this.match.count=openingFrames;
 if(this.meta.arena&&!this.meta.ness){
  this.match.s.outfits=seats.map((v,i)=>Object.fromEntries((teams?.[i]||[picks[i]]).map(id=>[id,Number(v.outfits?.[id])||0])))
 }
 if(this.meta.ness)this.match.ness=true;else if(this.meta.arena)startFeats(this.match);this.match.left=this.meta.seconds*60;this.recorded=false;this.streamBase=null;this.rush=false;
 for(const c of this.members.values()){c.base=null;c.urgent=false;c.applied=c.received=0}
 this.oracle=this.meta.arena&&this.meta.oracle&&!this.meta.tickets?{delay:360,turn:0,votes:new Map()}:null;
 this.matchId=crypto.randomUUID();this.startedAt=Date.now();this.last=this.startedAt;this.carry=0;this.ticks=0;this.announce();if(cpuOnly&&c.wait)this.send(c,{type:'spectateStart'});if(this.match.draft)return this.pauseDraft(this.startedAt);this.snapshot();this.timer=setInterval(()=>this.tick(),16);
 }catch{this.error(c,'対戦を開始できませんでした。')}finally{this.starting=false}
 }
 pauseDraft(now){
  this.draftPausedAt=now;
  this.stopTimer();
  this.snapshot();
  // A slow refresh lets a temporarily backed-up socket recover while waiting.
  this.timer=setInterval(()=>this.snapshot(),5000)
 }
 confirmDraft(c,msg,now){
  const d=this.match?.draft,p=d?.pending;
  if(!p||!this.running()||msg.matchId!==this.matchId||msg.round!==d.round)return;
  if(!this.seats.every(v=>v?.bot)){
   if(c.seat<0||this.seats[c.seat]!==c||p.ready[c.seat])return;
   p.ready[c.seat]=true;
   if(!this.seats.every((v,i)=>v.bot||p.ready[i])){this.snapshot();return}
  }
  if(!resumeDraft(this.match))return;
  this.stopTimer();
  for(const v of this.seats)if(!v.bot){v.input=blank();v.pulses={};v.twinPulses={}}
  this.startedAt+=now-this.draftPausedAt;
  this.last=now;this.carry=0;
  this.snapshot();
  this.timer=setInterval(()=>this.tick(),16)
 }
 tick(){if(this.match?.draft?.pending&&!this.match.over)return;if(!this.running()){this.stopTimer();return}try{const now=Date.now();if(now-this.startedAt>Math.min(MAX_MATCH_MS,this.meta.seconds*1000+35000)){if(this.match.rule||this.match.draft){this.match.count=this.match.freeze=0;this.match.left=1;step(this.match,this.match.players.map(()=>blank()));if(this.match.over){if(this.match.draft)advanceDraft(this.match,newMatch);this.recordResult();this.snapshot();this.stopTimer();this.rotate();this.announce()}return}const [a,b]=this.match.players;this.finish(a.lives!==b.lives?(a.lives>b.lives?0:1):a.damage===b.damage?-1:a.damage<b.damage?0:1,'タイムアップ');return}
 this.carry+=Math.min(100,Math.max(0,now-this.last));this.last=now;let count=0;while(this.carry>=1000/60&&count++<5&&this.running()){this.carry-=1000/60;if(this.oracle)oracleFrame(this);variantFrame(this.match);step(this.match,this.seats.filter(Boolean).map((c,i)=>c.bot?this.match.rule?blank():cpu(this.match,this.match.players[i],this.match.players[1-i],c.level):this.take(c)));this.ticks++;if(this.match.squad)rotateStock(this.match,newMatch);if(this.match.over&&this.match.draft)advanceDraft(this.match,newMatch);if(this.match.draft?.pending){this.pauseDraft(now);return}if(this.match.over)this.recordResult();if(this.ticks%2===0||this.match.over)this.snapshot();
 else if(this.rush)this.snapshot(null,true);
 this.rush=false}if(!this.running()){this.stopTimer();this.rotate();this.announce()}
 }catch{this.finish(-1,'通信サーバーのエラー')}}
 async webSocketClose(ws,code,reason){const c=this.members.get(ws);if(c){
 if(c.city)cityAction(this,c,{action:'leave'},Date.now());
 const seat=c.seat;
 this.stand(c);
 if(this.running()&&this.match.rule&&this.seats[seat]?.standin&&code!==1000)
  this.returns.set(c.resume,{client:c,seat,sub:this.seats[seat],until:Date.now()+60000});
 this.members.delete(ws);this.fill();this.electHost();if(!this.members.size){if(this.running())this.finish(-1,'ルームが空になりました');this.seats=this.seats.map(v=>v?.bot?null:v);this.meta.emptySince=Date.now();await this.saveMeta().catch(()=>{})}this.announce()}try{ws.close(code>=1000&&code<5000&&![1004,1005,1006,1015].includes(code)?code:1000,String(reason||'').slice(0,100))}catch{}}
 webSocketError(ws){return this.webSocketClose(ws,1011,'Connection error')}
}

