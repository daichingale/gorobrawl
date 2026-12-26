import {FIGHTERS,STAGES,newMatch,step,blank,cpu} from './engine.mjs';
const ACTIONS=['jump','attack','heavy','special','guard','grab'],MAX_ROOMS_PER_DAY=40,MAX_MATCHES_PER_DAY=30,ROOM_TTL=12*60*60*1000,MAX_PEOPLE=20,MAX_MATCH_MS=335000;
const json=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store'}});
const roomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
const autoLabel=id=>'PLAYER '+id.slice(0,4).toUpperCase();
const cleanName=value=>typeof value==='string'?Array.from(value.normalize('NFC').replace(/[\p{Cc}\p{Cs}\u2028\u2029\u202a-\u202e\u2066-\u2069]/gu,'').trim()).slice(0,16).join('').trim():null;
const cleanComment=value=>typeof value==='string'?Array.from(value.normalize('NFC').replace(/[\p{Cc}\p{Cs}\u2028\u2029\u202a-\u202e\u2066-\u2069]/gu,'').trim()).slice(0,100).join('').trim():'';
const validFighter=n=>Number.isInteger(n)&&n>=0&&n<FIGHTERS.length;
const avatarIndex=n=>Number.isInteger(n)&&n>=0&&n<FIGHTERS.length?n:0;
const coord=(n,min,max,fallback)=>typeof n==='number'&&Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback;
const zoneOf=z=>['watch','lounge','practice'].includes(z)?z:'watch';
const bound=n=>typeof n==='number'&&Number.isFinite(n)?Math.max(-1,Math.min(1,n)):0;
function gate(env){return env.GATE.get(env.GATE.idFromName('daily-utc'))}
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(u.pathname==='/health')return json({service:'GOROBRAWL',version:'0.19.0',transport:'wss',roomCap:MAX_PEOPLE,publicMatchCap:MAX_MATCHES_PER_DAY});
 if(u.pathname!=='/room')return env.ASSETS?env.ASSETS.fetch(req):new Response('Not found',{status:404});
 if(req.method!=='GET'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});
 const origin=req.headers.get('Origin');if(!origin||![u.origin,env.PAGES_ORIGIN].includes(origin))return new Response('Origin not allowed',{status:403});
 let code=u.searchParams.get('code');const create=u.searchParams.get('create')==='1';
 if(create){const grant=await gate(env).fetch('https://internal/create',{method:'POST'});if(!grant.ok)return grant;code=roomCode()}
 else if(!/^[A-F0-9]{12}$/.test(code||''))return new Response('Invalid room code',{status:400});
 const room=env.ROOMS.get(env.ROOMS.idFromName(code));
 if(create){let init=await room.fetch('https://internal/init',{method:'POST',body:JSON.stringify({code})});if(!init.ok)return init}
 return room.fetch(new Request('https://internal/connect',req));
}};
export class DailyGate{
 constructor(ctx,env){this.ctx=ctx;this.env=env}
 async fetch(req){if(req.method!=='POST')return new Response('Method',{status:405});const type=new URL(req.url).pathname.slice(1);if(!['create','match'].includes(type))return new Response('Not found',{status:404});
 const key='usage';const day=new Date().toISOString().slice(0,10),cap=type==='create'?MAX_ROOMS_PER_DAY:MAX_MATCHES_PER_DAY;
 return this.ctx.storage.transaction(async tx=>{let counters=await tx.get(key);if(!counters||counters.day!==day)counters={day,create:0,match:0};if(counters[type]>=cap)return json({error:'Daily free-use limit reached'},429);counters[type]++;await tx.put(key,counters);return json({remaining:cap-counters[type]})})
 }}
export class GameRoom{
 constructor(ctx,env){this.ctx=ctx;this.env=env;this.members=new Map();this.seats=[null,null];this.meta=null;this.match=null;this.matchId=null;this.timer=null;this.starting=false;this.ticks=0;this.last=0;this.carry=0;this.startedAt=0;this.hostId=null;this.recorded=false;this.chatSeq=0;
 ctx.blockConcurrencyWhile(async()=>{this.meta=await ctx.storage.get('meta')||null;for(const ws of ctx.getWebSockets()){const a=ws.deserializeAttachment();if(!a?.id)continue;const c=this.makeClient(ws,a);this.members.set(ws,c);if(c.seat>=0&&c.seat<2&&!this.seats[c.seat])this.seats[c.seat]=c;if(a.host)this.hostId=c.id;}if(this.meta){this.meta.stocks??=3;this.meta.seconds??=300;this.meta.bots??=[];for(const b of this.meta.bots)if(Number.isInteger(b.seat)&&b.seat>=0&&b.seat<2&&!this.seats[b.seat])this.seats[b.seat]={...b,bot:true};}this.electHost();});

 }
 electHost(){if([...this.members.values()].some(c=>c.id===this.hostId))return;this.hostId=this.members.values().next().value?.id??null;for(const c of this.members.values())this.persist(c)}
 makeClient(ws,a){return {ws,id:a.id,label:a.label,seat:a.seat??-1,zone:(a.seat??-1)>=0?'ring':zoneOf(a.zone),fighter:a.fighter??0,avatar:avatarIndex(a.avatar),x:coord(a.x,.09,.91,.5),y:coord(a.y,.32,.92,.65),input:blank(),pulses:{},lastInput:Date.now(),wins:a.wins??0,streak:a.streak??0,lastChat:0,tokens:90,rateTime:Date.now()}}
 persist(c){c.ws.serializeAttachment({id:c.id,label:c.label,seat:c.seat,zone:c.zone,fighter:c.fighter,avatar:c.avatar,x:c.x,y:c.y,host:c.id===this.hostId,wins:c.wins,streak:c.streak})}
 send(c,msg){try{if(c.ws.readyState===1)c.ws.send(typeof msg==='string'?msg:JSON.stringify(msg))}catch{}}
 error(c,message){this.send(c,{type:'error',message})}
 running(){return !!this.match&&!this.match.over}
 saveMeta(){this.meta.bots=this.seats.filter(v=>v?.bot).map(v=>({...v}));return this.ctx.storage.put('meta',this.meta)}
 memberView(c){return {id:c.id,label:c.label,seat:c.seat,zone:c.seat>=0?'ring':zoneOf(c.zone),fighter:c.fighter,avatar:c.avatar,x:c.x,y:c.y,bot:!!c.bot,wins:c.wins??0,streak:c.streak??0,level:c.level}}
 roomState(){return {code:this.meta.code,count:this.members.size+this.seats.filter(v=>v?.bot).length,hostId:this.hostId,stage:this.meta.stage,stocks:this.meta.stocks,seconds:this.meta.seconds,running:this.running(),seats:this.seats.map(c=>c&&this.memberView(c)),members:[...this.members.values(),...this.seats.filter(v=>v?.bot)].map(c=>this.memberView(c))}}
 announce(){if(!this.meta)return;const payload=JSON.stringify({type:'room',room:this.roomState()});for(const c of this.members.values())this.send(c,payload)}
 snapshot(target=null){if(!this.match)return;const m=this.match,view={...m,particles:m.particles.slice(-35),players:m.players.map(p=>({...p,observed:undefined,prev:undefined,buffer:undefined,aiPlan:undefined}))};const data=JSON.stringify({type:'snapshot',matchId:this.matchId,match:view});for(const c of target?[target]:this.members.values())if((c.seat>=0||c.zone==='watch')&&(c.ws.bufferedAmount||0)<160000)this.send(c,data)}
 async fetch(req){const path=new URL(req.url).pathname;
 if(path==='/init'&&req.method==='POST'){if(this.meta)return new Response('Already exists',{status:409});const {code}=await req.json();if(!/^[A-F0-9]{12}$/.test(code))return new Response('Bad code',{status:400});this.meta={code,stage:0,stocks:3,seconds:300,bots:[],created:Date.now(),emptySince:Date.now()};await this.ctx.storage.put('meta',this.meta);return json({ok:true})}
 if(path!=='/connect'||!this.meta||(!this.members.size&&Date.now()-(this.meta.emptySince??this.meta.created)>ROOM_TTL))return new Response('Room not found or expired',{status:404});
 if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('Bad request',{status:400});
 if(this.members.size+this.seats.filter(v=>v?.bot).length>=MAX_PEOPLE)return new Response('Room full',{status:429});
 const pair=new WebSocketPair(),[client,server]=Object.values(pair),id=crypto.randomUUID(),c=this.makeClient(server,{id,label:autoLabel(id),seat:-1,fighter:0,avatar:0,x:.14+(this.members.size%5)*.18,y:.38+Math.floor(this.members.size/5)*.17});
 this.ctx.acceptWebSocket(server);this.members.set(server,c);this.electHost();this.persist(c);this.send(c,{type:'welcome',id});this.announce();if(this.running())this.snapshot(c);return new Response(null,{status:101,webSocket:client})
 }
 input(c,v){if(!v||typeof v!=='object')return;let b=blank();b.x=bound(v.x);b.y=bound(v.y);for(const k of ACTIONS){b[k]=v[k]===true;if(b[k]&&!c.input[k]||Array.isArray(v.pulses)&&v.pulses.includes(k)){let d=v.dirs?.[k];c.pulses[k]={x:bound(d?.x??b.x),y:bound(d?.y??b.y)}}}c.input=b;c.lastInput=Date.now()}
 take(c){if(Date.now()-c.lastInput>350){c.input=blank();c.pulses={}}const b={...c.input,pulses:Object.keys(c.pulses),dirs:c.pulses};c.pulses={};return b}
 stopTimer(){if(this.timer!==null){clearInterval(this.timer);this.timer=null}}
 recordResult(){if(this.recorded||!this.match?.over)return;this.recorded=true;if(!this.seats.every(Boolean))return;const w=this.match.winner;for(let i=0;i<2;i++){const c=this.seats[i];if(i===w){c.wins=(c.wins??0)+1;c.streak=(c.streak??0)+1}else c.streak=0;if(!c.bot)this.persist(c)}this.saveMeta().catch(()=>{})}
 finish(winner,reason){if(!this.running())return;this.match.over=true;this.match.winner=winner;this.match.reason=reason;this.recordResult();this.snapshot();this.stopTimer();this.announce()}
 stand(c){if(c.seat>=0){if(this.running())this.finish(1-c.seat,'対戦者が退出しました');this.seats[c.seat]=null;c.seat=-1;c.zone='watch';this.persist(c)}}
 async webSocketMessage(ws,raw){const c=this.members.get(ws);if(!c)return;if(typeof raw!=='string'||raw.length>6000){ws.close(1009,'Message too large');return}
 const now=Date.now(),rate=this.running()&&c.seat>=0?75:5;c.tokens=Math.min(90,c.tokens+(now-c.rateTime)*rate/1000);c.rateTime=now;if(c.tokens<1){ws.close(1008,'Rate limit');return}c.tokens--;let msg;try{msg=JSON.parse(raw)}catch{return}if(!msg||typeof msg.type!=='string')return;
 if(msg.type==='input'){if(this.running()&&c.seat>=0)this.input(c,msg.input);return}
 if(msg.type==='watch'||msg.type==='zone'){
 const z=msg.type==='watch'?'watch':msg.zone;if(!['watch','lounge','practice'].includes(z))return;
 if(this.starting||this.running()&&c.seat>=0&&(msg.type==='zone'||'x' in msg||'y' in msg))return this.error(c,'試合中はリングから移動できません');
 this.stand(c);c.zone=z;c.x=coord(msg.x,.09,.91,c.x);c.y=coord(msg.y,.32,.92,c.y);this.persist(c);this.announce();if(z==='watch'&&this.running())this.snapshot(c);return
 }
 if(msg.type==='chat'){if(this.running()&&c.seat>=0)return;const message=cleanComment(msg.text);if(!message||now-c.lastChat<1000)return;c.lastChat=now;const payload=JSON.stringify({type:'chat',id:++this.chatSeq,label:c.label,text:message});for(const v of this.members.values())if((v.ws.bufferedAmount||0)<160000)this.send(v,payload);return}
 if(msg.type==='profile'){let changed=false;const idle=!this.running()&&!this.starting;
 if(idle&&Number.isInteger(msg.avatar)&&msg.avatar>=0&&msg.avatar<FIGHTERS.length&&c.avatar!==msg.avatar){c.avatar=msg.avatar;changed=true}
 const name=cleanName(msg.name);if((idle||c.seat<0)&&name!==null){const label=name||autoLabel(c.id);if(c.label!==label){c.label=label;changed=true}}
 if(changed){this.persist(c);this.announce()}return}
 if(msg.type==='lobbyMove'){if(!this.starting&&c.seat<0&&(!this.running()||c.zone!=='watch')&&typeof msg.x==='number'&&typeof msg.y==='number'&&Number.isFinite(msg.x)&&Number.isFinite(msg.y)){let x=coord(msg.x,.09,.91,c.x),y=coord(msg.y,.32,.92,c.y);if(x!==c.x||y!==c.y){c.x=x;c.y=y;this.persist(c);this.announce()}}return}
 if(this.running()||this.starting){this.error(c,'試合中です');return}
 if(msg.type==='seat'){const i=msg.seat,f=msg.fighter;if(!Number.isInteger(i)||i<0||i>1||!Number.isInteger(f)||f<0||f>=FIGHTERS.length)return;if(this.seats[i]&&this.seats[i]!==c)return this.error(c,'その席は使用中です');if(c.seat>=0)this.seats[c.seat]=null;c.seat=i;c.zone='ring';c.fighter=f;this.seats[i]=c;this.persist(c);this.announce();return}
 if(msg.type==='stage'||msg.type==='rules'){if(c.id!==this.hostId)return this.error(c,'部屋主のみ変更できます');const stage=msg.stage,stocks=msg.stocks,seconds=msg.seconds;if(Number.isInteger(stage)&&stage>=0&&stage<STAGES.length)this.meta.stage=stage;if([1,2,3,4,5].includes(stocks))this.meta.stocks=stocks;if([60,120,180,300].includes(seconds))this.meta.seconds=seconds;await this.saveMeta();this.announce();return}
 if(msg.type==='bot'){if(c.id!==this.hostId)return this.error(c,'部屋主のみCPUを管理できます');const i=msg.seat;if(![0,1].includes(i))return;if(msg.action==='remove'){if(!this.seats[i]?.bot)return;this.seats[i]=null}else if(msg.action==='add'){if(this.seats[i]||this.members.size+this.seats.filter(v=>v?.bot).length>=MAX_PEOPLE)return this.error(c,'空席がありません');const f=validFighter(msg.fighter)?msg.fighter:Math.floor(Math.random()*FIGHTERS.length),level=[1,2,3].includes(msg.level)?msg.level:2;this.seats[i]={id:'CPU-'+crypto.randomUUID(),label:'CPU '+FIGHTERS[f].name,bot:true,seat:i,fighter:f,avatar:f,level,wins:0,streak:0}}else return;await this.saveMeta();this.announce();return}
 if(msg.type==='start'){if(c.seat<0||this.seats[c.seat]!==c||!this.seats.every(Boolean))return this.error(c,'リングの2人が揃うと対戦者が開始できます');this.starting=true;
 try{const seats=this.seats.slice(),grant=await gate(this.env).fetch('https://internal/match',{method:'POST'});if(!grant.ok)return this.error(c,'本日の無料対戦枠に達しました。明日また遊べます。');if(!seats.every((v,i)=>this.seats[i]===v))return;
 for(const v of seats){if(!v.bot){v.input=blank();v.pulses={};v.lastInput=Date.now()}}
 this.match=newMatch({stage:this.meta.stage,p1:seats[0].fighter,p2:seats[1].fighter,stocks:this.meta.stocks,mode:'online',names:seats.map(v=>v.label),level:0,seed:crypto.getRandomValues(new Uint32Array(1))[0]});this.match.left=this.meta.seconds*60;this.recorded=false;this.matchId=crypto.randomUUID();this.startedAt=Date.now();this.last=this.startedAt;this.carry=0;this.ticks=0;this.announce();this.snapshot();this.timer=setInterval(()=>this.tick(),16);
 }catch{this.error(c,'対戦を開始できませんでした。')}finally{this.starting=false}}
 }
 tick(){if(!this.running()){this.stopTimer();return}try{const now=Date.now();if(now-this.startedAt>Math.min(MAX_MATCH_MS,this.meta.seconds*1000+35000)){const [a,b]=this.match.players;this.finish(a.lives!==b.lives?(a.lives>b.lives?0:1):a.damage===b.damage?-1:a.damage<b.damage?0:1,'タイムアップ');return}
 this.carry+=Math.min(100,Math.max(0,now-this.last));this.last=now;let count=0;while(this.carry>=1000/60&&count++<5&&this.running()){this.carry-=1000/60;step(this.match,this.seats.map((c,i)=>c.bot?cpu(this.match,this.match.players[i],this.match.players[1-i],c.level):this.take(c)));this.ticks++;if(this.match.over)this.recordResult();if(this.ticks%2===0||this.match.over)this.snapshot()}if(!this.running()){this.stopTimer();this.announce()}
 }catch{this.finish(-1,'通信サーバーのエラー')}}
 async webSocketClose(ws,code,reason){const c=this.members.get(ws);if(c){if(c.seat>=0){if(this.running())this.finish(1-c.seat,'対戦者が退出しました');this.seats[c.seat]=null}this.members.delete(ws);this.electHost();if(!this.members.size){if(this.running())this.finish(-1,'ルームが空になりました');this.seats=this.seats.map(v=>v?.bot?null:v);this.meta.emptySince=Date.now();await this.saveMeta().catch(()=>{})}this.announce()}try{ws.close(code>=1000&&code<5000&&![1004,1005,1006,1015].includes(code)?code:1000,String(reason||'').slice(0,100))}catch{}}
 webSocketError(ws){return this.webSocketClose(ws,1011,'Connection error')}
}
