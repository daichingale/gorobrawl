import {accountStub} from './profile.mjs';
import {startFeats,bossAwards} from './feats.mjs';
import {roomRoster,storyMask} from './room-roster.mjs';
import {PartyRoom} from './party-room.mjs';
import {createExpeditionKernel} from './expedition.mjs';
import * as Core from './engine.mjs';
const Goro=createExpeditionKernel({...Core,startFeats}),K=createExpeditionKernel(Core),GRACE=90_000,TTL=30*86400000;
const tokenPattern=/^[0-9a-f]{32}$/;
const newToken=()=>crypto.randomUUID().replaceAll('-','');
export class RaidRoom{
 constructor(ctx,env){this.env=env;this.ctx=ctx;this.members=new Map();this.held=new Map();this.meta=null;this.host=null;this.state=null;this.timer=null;this.ticks=0;this.raidScale=0;ctx.blockConcurrencyWhile(async()=>{this.meta=await ctx.storage.get('meta')||null;if(this.meta?.party){this.party=new PartyRoom(ctx,this.meta.code,this.meta.ness);return}for(const ws of ctx.getWebSockets()){const a=ws.deserializeAttachment();if(a?.id)this.members.set(ws,{...a,token:a.token||newToken(),ws,input:K.blank(),last:0,tokens:90,rate:Date.now()})}this.host=[...this.members.values()].find(p=>p.host)?.id||this.members.values().next().value?.id||null;const saved=await ctx.storage.get('pausedRaid');if(saved?.state?.pairs&&saved.until>Date.now()&&!this.members.size){this.state=saved.state;this.raidScale=saved.raidScale;this.held=new Map(saved.held);this.prune()}})}
 running(){return this.state?.status==='running'}
 send(p,m){try{if(p.ws.readyState===1&&(p.ws.bufferedAmount||0)<160000)p.ws.send(typeof m==='function'?m():JSON.stringify(m))}catch{}}
 roster(){return this.meta.goro||this.meta.ness?roomRoster(this.members.values(),this.meta.ness):undefined}
 announce(){
  const roster=this.roster();
  if(roster&&!this.running())for(const p of this.members.values())if(!roster.includes(p.fighter)){p.fighter=0;p.ready=false}
  const room={roster,code:this.meta.code,host:this.host,hard:!!this.meta.hard,bossHp:this.running()?this.state.boss.maxHp:K.raidHealth(this.members.size,this.meta.hard),running:this.running(),reserved:this.held.size,members:[...this.members.values()].map(({id,label,fighter,ready})=>({id,label,fighter,ready:!!ready}))};for(const p of this.members.values()){p.ws.serializeAttachment({account:p.account,allowed:p.allowed,crowns:p.crowns,id:p.id,label:p.label,fighter:p.fighter,outfit:p.outfit,ready:!!p.ready,token:p.token,host:p.id===this.host});this.send(p,{type:'room',room})}}
 snapshot(target=null){
  if(!this.state)return;
  // This public state is identical for every seat. Encode on the first
  // writable socket only. Never reuse a payload across ticks or for private replies.
  let payload;
  const encode=()=>payload??=JSON.stringify({type:'snapshot',state:K.snapshot(this.state)});
  for(const p of target?[target]:this.members.values())this.send(p,encode)
 }
 prune(now=Date.now()){let changed=false;for(const [token,v] of this.held){if(v.until>now)continue;this.held.delete(token);if(this.state)delete this.state.pairs[v.id];if(this.state)this.state.players=this.state.players.filter(p=>p.id!==v.id);changed=true}if(!this.members.size&&!this.held.size){this.state=null;this.stop()}return changed}
 resumePlayer(p){const a=this.state?.players.find(v=>v.id===p.id);if(!a)return;delete a.disconnected;if(this.state.tower&&a.lives>0)K.towerSpawn(this.state,a);a.down=a.lives<=0;a.inv=Math.max(a.inv,45);a.prev=K.blank()}
 addPlayer(p){this.state.outfits??={};this.state.outfits[p.id]=p.outfit||0;const a=(this.meta.ness?K:Goro).join(this.state,p,this.state.players.length);if(this.state.tower){a.twin=null;K.towerSpawn(this.state,a);return}const b=this.state.boss;a.x=b.x>480?140:820;a.face=b.x>a.x?1:-1;a.inv=90;this.state.pairs[p.id].players[1].f={...this.state.pairs[p.id].players[1].f,size:b.r/33,weight:2};
 const scale=this.state.players.length;if(scale>this.raidScale){const previous=b.maxHp,next=K.raidHealth(scale,this.state.hard,this.state.form);b.hp=Math.max(1,Math.round(b.hp*next/previous));b.maxHp=next;this.raidScale=scale}}
 startTimer(){if(this.timer===null&&this.running()&&this.members.size)this.timer=setInterval(()=>this.tick(),1000/30)}
 async fetch(req){const u=new URL(req.url),path=u.pathname;if(path==='/init'&&req.method==='POST'){if(this.meta)return new Response('Exists',{status:409});const {code,party,ness,goro}=await req.json();if(!/^[A-F0-9]{12}$/.test(code))return new Response('Invalid',{status:400});if(party)this.party=new PartyRoom(this.ctx,code,ness);this.meta={code,party,ness,goro,created:Date.now(),emptySince:Date.now(),hard:false};await this.ctx.storage.put('meta',this.meta);return Response.json({ok:true})}
 if(path!=='/connect'||!this.meta||Date.now()-(this.meta.emptySince??this.meta.created)>TTL&&!this.members.size)return new Response('Not found',{status:404});if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});
 if(this.party)return this.party.connect(req);
 this.prune();const requested=u.searchParams.get('resume'),token=tokenPattern.test(requested||'')?requested:null;const held=token&&this.held.get(token),active=token&&[...this.members.values()].find(p=>p.token===token);if(!held&&!active&&this.members.size+this.held.size>=4)return new Response('Room full',{status:409});
 const allowed=u.searchParams.has('allowed')?JSON.parse(u.searchParams.get('allowed')):null;
 const raw=u.searchParams.get('fighter'),f=raw!==null&&K.validFighter(Number(raw))?Number(raw):0;
 const account=!this.meta.ness?u.searchParams.get('raidAccount'):null;
 if((held||active)&&((held||active).account||null)!==account)return new Response('Different profile',{status:403});
 const [client,server]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(server);
 let p;if(active){this.members.delete(active.ws);try{active.ws.close(1000,'Reconnected')}catch{}p={...active,ws:server,input:K.blank(),last:0,tokens:90,rate:Date.now()}}
 else if(held){this.held.delete(token);p={...held,ws:server,input:K.blank(),last:0,tokens:90,rate:Date.now()};this.resumePlayer(p)}
 else{const id=crypto.randomUUID();p={ws:server,id,account,token:newToken(),allowed,label:'PLAYER '+id.slice(0,4).toUpperCase(),fighter:f,outfit:/^[0-7]$/.test(u.searchParams.get('outfit'))?Number(u.searchParams.get('outfit')):0,input:K.blank(),last:0,tokens:90,rate:Date.now()};if(this.running())this.addPlayer(p)}
 p.crowns=storyMask(Number(u.searchParams.get('crowns')));p.allowed=allowed;this.members.set(server,p);this.host??=p.id;await this.ctx.storage.put('pausedRaid',null);this.send(p,{type:'welcome',id:p.id,resume:p.token,fighter:p.fighter,rejoined:!!(held||active)});this.announce();if(this.running()){this.snapshot(p);this.startTimer()}return new Response(null,{status:101,webSocket:client})}
 async webSocketMessage(ws,raw){if(this.party)return this.party.message(ws,raw);const p=this.members.get(ws);if(!p||typeof raw!=='string'||raw.length>2048)return;const now=Date.now();p.tokens=Math.min(90,p.tokens+(now-p.rate)*.09);p.rate=now;if(p.tokens<1)return;p.tokens--;let m;try{m=JSON.parse(raw)}catch{return}if(!m||typeof m!=='object')return;
 const running=this.running();if(m.type==='input'&&running){const next=K.cleanInput(m.input);
 if(p.input?.homura&&!next.homura&&now-p.last<350)next.homura=p.input.homura;
 p.input=next;p.last=now;return}
 if(m.type==='fighter'&&!running&&K.validFighter(m.fighter)&&(!p.allowed||this.roster().includes(m.fighter))){if(p.fighter!==m.fighter)p.ready=false;p.fighter=m.fighter;this.announce();return}
 if(m.type==='rules'&&!running&&p.id===this.host){
  if(!!this.meta.hard!==(m.hard===true))for(const member of this.members.values())member.ready=false;
  this.meta.hard=m.hard===true;await this.ctx.storage.put('meta',this.meta);this.announce();return}
 if(m.type==='start'&&!running){
  p.outfit=Number.isInteger(m.outfit)&&m.outfit>=0&&m.outfit<8?m.outfit:0;
  p.ready=m.ready!==false;
  if(![...this.members.values()].every(v=>v.ready)){this.announce();return}
  for(const v of this.members.values())v.ready=false;
  this.held.clear();this.state=(this.meta.ness?K:Goro).make([...this.members.values()],'raid',0,this.meta.hard,Core.FIGHTERS);this.state.outfits=Object.fromEntries([...this.members.values()].map(v=>[v.id,v.outfit||0]));this.state.eventId=crypto.randomUUID();this.state.raidSeed=parseInt(this.state.eventId.slice(0,8),16);this.raidScale=this.state.players.length;await this.ctx.storage.put('meta',this.meta);this.announce();this.snapshot();this.startTimer();return}
 if(m.type==='return'&&!running){this.announce();return}}
 tick(){if(!this.running()){this.stop();return}if(this.prune())this.announce();if(!this.running()||!this.members.size){this.stop();return}if(this.held.size&&this.state.players.every(p=>p.down)&&this.state.players.some(p=>p.disconnected&&p.lives>0))return;
 const inputs={};for(const p of this.members.values())inputs[p.id]=Date.now()-p.last<350?p.input:K.blank();const previous=this.state.form,kernel=this.meta.ness?K:Goro;
 kernel.step(this.state,inputs);
 for(const p of this.members.values())if(p.input?.homura)delete p.input.homura;
 kernel.step(this.state,inputs);
 if(previous!==this.state.form)this.raidScale=this.state.players.length;
 this.snapshot();if(!this.running()){if(!this.meta.ness)this.awardRaid();this.held.clear();this.stop();this.announce()}}
 awardRaid(){
  const state=this.state;
  for(const member of this.members.values()){
   const player=state.players.find(p=>p.id===member.id);
   if(!player)continue;
   const keys=bossAwards(state,player);
   if(!keys.length)continue;
   if(!member.account){this.send(member,{type:'raidTitles',keys});continue}
   const job=accountStub(this.env,member.account).fetch('https://internal/account/raidResult',{
    method:'POST',body:JSON.stringify({keys,event:state.eventId,arena:!this.meta.goro})
   }).then(async response=>{
    await response.arrayBuffer();
    this.send(member,{type:'raidTitles',saved:response.ok})
   }).catch(()=>this.send(member,{type:'raidTitles',saved:false}));
   this.ctx.waitUntil?.(job);
  }
 }
 stop(){if(this.timer!==null){clearInterval(this.timer);this.timer=null}}
 async webSocketClose(ws){if(this.party)return this.party.close(ws);const p=this.members.get(ws);if(!p)return;this.members.delete(ws);if(!this.running())for(const v of this.members.values())v.ready=false;if(this.running()){const a=this.state.players.find(v=>v.id===p.id);if(a){a.disconnected=true;a.down=true;this.held.set(p.token,{account:p.account,allowed:p.allowed,crowns:p.crowns,id:p.id,token:p.token,label:p.label,fighter:p.fighter,until:Date.now()+GRACE})}}
 if(p.id===this.host)this.host=this.members.values().next().value?.id||null;if(!this.members.size){this.stop();this.meta.emptySince=Date.now();await this.ctx.storage.put('meta',this.meta);if(!this.members.size&&this.running())await this.ctx.storage.put('pausedRaid',{state:this.state,raidScale:this.raidScale,held:[...this.held],until:Date.now()+GRACE});else if(!this.members.size&&!this.running())this.state=null}this.announce()}
 webSocketError(ws){return this.webSocketClose(ws)}
}
