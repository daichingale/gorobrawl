import {stocks as stockCounts,durations,openingFrames} from './match-rules.mjs';
import {roomRoster,storyMask} from './room-roster.mjs';
import {arenaText} from './arena-names.mjs';
import {newMatch,step,blank,FIGHTERS,STAGES} from './engine.mjs';
const keys=['jump','attack','heavy','special','grab','guard'];
const axis=x=>Number.isFinite(x)?Math.min(1,Math.max(-1,x)):0;
function clean(i,twin=true){
 const out={shortHop:i?.shortHop===true,x:axis(i?.x),y:axis(i?.y),dirs:{},pulses:[]};
 for(const k of keys){
  out[k]=i?.[k]===true;
  if(Array.isArray(i?.pulses)&&i.pulses.includes(k))out.pulses.push(k);
  const d=i?.dirs?.[k];if(d)out.dirs[k]={x:axis(d.x),y:axis(d.y)}
 }
 if(twin&&i?.twin)out.twin=clean(i.twin,false);
 return out
}
function visible(p){
 const {f,stats,cmdHistory,aiPlan,buffer,groundOn,prev,observed,dropThrough,twin,...data}=p;
 if(twin)data.twin=visible(twin);
 return data
}
class PartyRoom{
 constructor(ctx,code,ness=false){
  this.ness=ness;
  this.ctx=ctx;this.code=code;this.people=new Map();this.rules={party:'stock',seconds:180,friendly:false,size:4};
  for(const ws of ctx.getWebSockets()){
   const a=ws.deserializeAttachment();if(!a?.partyMember)continue;
   this.rules=a.rules;this.people.set(ws,a.member)
  }
 }
 get running(){return this.match&&!this.match.over}
 send(ws,data){if(ws.readyState===1&&!(ws.bufferedAmount>96000))try{ws.send(data)}catch{}}
 resetReady(){for(const p of this.people.values())p.ready=false}
 roster(){
  return this.people.values().next().value?.allowed?roomRoster(this.people.values(),this.ness):undefined
 }
 broadcast(){
  const roster=this.roster();
  if(roster&&!this.running)for(const p of this.people.values())if(!roster.includes(p.type)){p.type=0;this.resetReady()}
  const list=[...this.people.values()],members=list.map(({type,label,team,ready})=>({type,label,team,ready}));
  for(const [ws,p] of this.people){
   const seat=list.indexOf(p);
   ws.serializeAttachment({partyMember:true,member:{...members[seat],allowed:p.allowed,crowns:p.crowns},rules:this.rules});
   this.send(ws,JSON.stringify({type:'room',roster,code:this.code,seat,members,rules:this.rules,running:!!this.running}))
  }
 }
 connect(req){
  if(this.running||this.people.size>=4)return new Response('Full or playing',{status:409});
  const [client,server]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(server);
  const u=new URL(req.url),id=Number(u.searchParams.get('fighter'));
  this.resetReady();this.people.set(server,{crowns:storyMask(Number(u.searchParams.get('crowns'))),allowed:u.searchParams.has('allowed')?JSON.parse(u.searchParams.get('allowed')):null,label:(u.searchParams.get('name')||'旅人').replace(/[\u0000-\u001f]/g,'').slice(0,14),type:Number.isInteger(id)&&FIGHTERS[id]?id:0,team:this.people.size%2});
  this.broadcast();return new Response(null,{status:101,webSocket:client})
 }
 message(ws,raw){
  const p=this.people.get(ws);if(!p||typeof raw!=='string'||raw.length>2048)return;
  const now=Date.now();if(!p.window||now-p.window>=1000){p.window=now;p.count=0}
  if(++p.count>85)return;
  let data;try{data=JSON.parse(raw)}catch{return}
  if(!data)return;
  if(this.running){
   if(data.type==='input'){
    const next=clean(data.input);
    if(p.pending)for(const k of keys)if(p.input[k]&&!next[k]){next.pulses.push(k);next.dirs[k]=p.input.dirs[k]||{x:p.input.x,y:p.input.y}}
    p.input=next;p.pending=true;p.last=now
   }
   return
  }
  if(data.type==='pick'&&Number.isInteger(data.id)&&FIGHTERS[data.id]&&(!p.allowed||this.roster().includes(data.id))){this.resetReady();p.type=data.id;this.broadcast();return}
  if(data.type==='team'&&this.rules.party!=='hunt'){this.resetReady();p.team=1-p.team;this.broadcast();return}
  if(data.type!=='start'&&ws!==this.people.keys().next().value)return;
  if(data.type==='rules'){
   if(!['stock','team','coins','throne','hunt'].includes(data.party)||!durations.includes(data.seconds)||![2,3,4].includes(data.size))return;
   const hunt=data.party==='hunt';
   if(hunt&&(!Number.isInteger(data.beast)||data.beast<0||data.beast>3))return;
   this.resetReady();this.rules={stocks:stockCounts.includes(data.stocks)?data.stocks:3,gimmicks:data.gimmicks===true,contract:['none','berserker','sky'].includes(data.contract)?data.contract:'none',stage:Number.isInteger(data.stage)&&data.stage>=-1&&data.stage<STAGES.length?data.stage:undefined,
    stagePool:Array.isArray(data.stagePool)?STAGES.map((_,i)=>i).filter(i=>data.stagePool.includes(i)):undefined,party:data.party,friendly:data.party==='team'&&data.friendly===true,size:data.size,seconds:data.seconds};
   if(hunt)Object.assign(this.rules,{size:4,beast:data.beast,contract:'none',stocks:2});
   this.broadcast()
  }
  if(data.type==='start'){
   p.outfit=typeof data.outfits==='string'&&/^[0-7]{36,52}$/.test(data.outfits)?Number(data.outfits[p.type]||0):0;
   p.ready=data.ready!==false;
   if(![...this.people.values()].every(v=>v.ready)){this.broadcast();return}
   this.resetReady();this.broadcast();
   const seats=[...this.people.values()].map(({label,type,team},i)=>({label,type,team}));
   const pool=this.roster()||FIGHTERS.map((_,i)=>i);
   while(seats.length<this.rules.size){
    const team=Number(seats.filter(p=>p.team===0).length>seats.length/2);
    seats.push({type:pool[Math.floor(Math.random()*pool.length)],team,bot:true,label:'CPU'})
   }
   if(this.rules.party==='team'&&!seats.some(p=>p.team!==seats[0].team)){
    this.send(ws,JSON.stringify({type:'error',message:'蒼組と紅組に分かれてください'}));return
   }
   this.match=newMatch({...this.rules,seats});this.match.count=openingFrames;
   this.match.s.outfits=[...this.people.values()].map(v=>({[v.type]:v.outfit||0}));
   if(this.ness)this.match.ness=true;this.slots=new Map();
   for(const [peer,x] of this.people){x.input=blank();this.slots.set(peer,this.slots.size)}
   this.broadcast();this.timer=setInterval(()=>this.tick(),1000/30)
  }
 }
 tick(){
  const m=this.match;if(!this.running)return;
  const inputs=m.players.map(()=>blank());
  for(const [ws,p] of this.people){
   if(Date.now()-p.last<350)inputs[this.slots.get(ws)]=p.input;p.pending=false
  }
  step(m,inputs);
  for(const v of inputs){v.pulses=[];if(v.twin)v.twin.pulses=[]}
  step(m,inputs);
  if(m.over||m.frame%3!==1){
   const payload=JSON.stringify({type:'frame',state:{...m,lastEvent:this.people.values().next().value?.allowed?m.lastEvent:arenaText(m.lastEvent),players:m.over?m.players.map(p=>({...visible(p),stats:p.stats})):m.players.map(visible),particles:m.particles.slice(-26),lastHitInfo:null,launchTrace:null}},
    (key,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*100)/100:v);
   for(const ws of this.people.keys())this.send(ws,payload)
  }
  if(m.over){clearInterval(this.timer);this.broadcast()}
 }
 close(ws){
  if(!this.people.delete(ws))return;this.resetReady();
  if(this.running){
   const p=this.match.players[this.slots.get(ws)];p.bot=true;p.label='CPU';this.slots.delete(ws);
   if(this.people.size)return;
   clearInterval(this.timer);this.match=null
  }
  this.broadcast()
 }
}
export {PartyRoom};
