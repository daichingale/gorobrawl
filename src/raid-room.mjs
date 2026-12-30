
import {createExpeditionKernel} from './expedition.mjs';
import {FIGHTERS} from './engine.mjs';
const K=createExpeditionKernel();
export class RaidRoom{
 constructor(ctx){this.ctx=ctx;this.members=new Map();this.meta=null;this.host=null;this.state=null;this.timer=null;this.ticks=0;ctx.blockConcurrencyWhile(async()=>{this.meta=await ctx.storage.get('meta')||null;for(const ws of ctx.getWebSockets()){const a=ws.deserializeAttachment();if(a?.id)this.members.set(ws,{...a,ws,input:K.blank(),last:0,tokens:90,rate:Date.now()})}this.host=[...this.members.values()].find(p=>p.host)?.id||this.members.values().next().value?.id||null})}
 send(p,m){try{if(p.ws.readyState===1&&(p.ws.bufferedAmount||0)<160000)p.ws.send(JSON.stringify(m))}catch{}}
 announce(){const room={code:this.meta.code,host:this.host,hard:!!this.meta.hard,running:this.state?.status==='running',members:[...this.members.values()].map(({id,label,fighter})=>({id,label,fighter}))};for(const p of this.members.values()){p.ws.serializeAttachment({id:p.id,label:p.label,fighter:p.fighter,host:p.id===this.host});this.send(p,{type:'room',room})}}
 snapshot(){for(const p of this.members.values())this.send(p,{type:'snapshot',state:this.state})}
 async fetch(req){const path=new URL(req.url).pathname;if(path==='/init'&&req.method==='POST'){if(this.meta)return new Response('Exists',{status:409});const {code}=await req.json();if(!/^[A-F0-9]{12}$/.test(code))return new Response('Invalid',{status:400});this.meta={code,created:Date.now(),hard:false};await this.ctx.storage.put('meta',this.meta);return Response.json({ok:true})}
 if(path!=='/connect'||!this.meta||Date.now()-this.meta.created>86400000&&!this.members.size)return new Response('Not found',{status:404});if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});if(this.members.size>=4||this.state?.status==='running')return new Response('Full or in battle',{status:409});
 const [client,server]=Object.values(new WebSocketPair()),id=crypto.randomUUID();this.ctx.acceptWebSocket(server);const p={ws:server,id,label:'PLAYER '+id.slice(0,4).toUpperCase(),fighter:0,input:K.blank(),last:0,tokens:90,rate:Date.now()};this.members.set(server,p);this.host??=id;this.send(p,{type:'welcome',id});this.announce();return new Response(null,{status:101,webSocket:client})}
 async webSocketMessage(ws,raw){const p=this.members.get(ws);if(!p||typeof raw!=='string'||raw.length>2048)return;const now=Date.now();p.tokens=Math.min(90,p.tokens+(now-p.rate)*.09);p.rate=now;if(p.tokens<1)return;p.tokens--;let m;try{m=JSON.parse(raw)}catch{return}if(!m||typeof m!=='object')return;
 const running=this.state?.status==='running';if(m.type==='input'&&running){p.input=K.cleanInput(m.input);p.last=now;return}
 if(m.type==='fighter'&&!running&&K.validFighter(m.fighter)){p.fighter=m.fighter;this.announce();return}
 if(m.type==='rules'&&!running&&p.id===this.host){this.meta.hard=m.hard===true;await this.ctx.storage.put('meta',this.meta);this.announce();return}
 if(m.type==='start'&&!running&&p.id===this.host){this.meta.hard=m.hard===true;this.state=K.make([...this.members.values()],'raid',0,this.meta.hard,FIGHTERS);this.announce();this.snapshot();this.timer=setInterval(()=>this.tick(),1000/30);return}
 if(m.type==='return'&&!running){this.announce();return}}
 tick(){if(!this.state||this.state.status!=='running'){this.stop();return}const inputs={};for(const p of this.members.values())inputs[p.id]=Date.now()-p.last<350?p.input:K.blank();K.step(this.state,inputs);if(++this.ticks%2===0||this.state.status!=='running')this.snapshot();if(this.state.status!=='running'){this.stop();this.announce()}}
 stop(){if(this.timer!==null){clearInterval(this.timer);this.timer=null}}
 webSocketClose(ws){const p=this.members.get(ws);if(!p)return;this.members.delete(ws);if(this.state?.status==='running'){const a=this.state.players.find(v=>v.id===p.id);if(a){a.hp=0;a.down=true}}if(p.id===this.host)this.host=this.members.values().next().value?.id||null;if(!this.members.size){this.stop();this.state=null}this.announce()}
 webSocketError(ws){this.webSocketClose(ws)}
}
