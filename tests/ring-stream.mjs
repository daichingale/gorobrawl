import assert from 'node:assert/strict';
import {newMatch,blank,step} from '../src/engine.mjs';
import {GameRoom} from '../src/worker.mjs';
import {ringDecoder} from '../src/ring-stream.mjs';
import {projectMotion} from '../scripts/netplay.mjs';

const make=(seat,stream=true)=>({seat,stream,zone:seat<0?'watch':'ring',ws:{bufferedAmount:0},decode:ringDecoder()});
const fighter=make(0),watch=make(-1),legacy=make(-1,false);
const room=Object.assign(Object.create(GameRoom.prototype),{
 meta:{arena:true},members:new Set([fighter,watch,legacy]),seats:[fighter],matchId:'one',
 send(c,raw){c.raw=JSON.parse(raw)}
});
function check(c){
 const packet=c.decode(c.raw);
 assert(packet);
 const {particles,...state}=packet.match;
 const {particles:ref,...expected}=legacy.raw.match;
 assert.deepEqual(state,expected);
 assert.equal(particles.length,ref.length);
 for(const [i,p] of particles.entries()){
  assert(Math.abs(p.x-ref[i].x)<=.5&&Math.abs(p.y-ref[i].y)<=.5);
  assert.equal(p.color,ref[i].color)
 }
 // Game UI and replay are allowed to mutate decoded objects.
 state.players[0].f.name='client';state.players[0].x=0;
}
let patches=0;
for(const types of [[0,1,2,3],[36,37,38,41],[7,9,10,23]]){
 const m=room.match=newMatch({mode:'online',party:'stock',stage:0,seconds:300,stocks:3,seed:5,seats:types.map(type=>({type,bot:false}))});
 m.count=0;room.matchId=String(types[0]);
 for(let tick=0;tick<800;tick++){
  const inputs=m.players.map((p,i)=>{
   const t=tick+i*11;
   return {...blank(),x:Math.sign(480-p.x),jump:t%115===0,attack:t%32===0,special:t%103===0,guard:t%90<8}
  });
  step(m,inputs);
  if(tick%2){
   fighter.urgent=true;room.snapshot(null,true);
   if(fighter.raw?.seq===0)assert(fighter.decode(fighter.raw));
   continue
  }
  if(tick===124)watch.ws.bufferedAmount=26000;
  if(tick===126)watch.ws.bufferedAmount=10000;
  if(tick===128)watch.ws.bufferedAmount=0;
  const previous=watch.raw;
  room.snapshot();check(fighter);
  if(tick===124||tick===126){assert.equal(previous,watch.raw);continue}
  if(tick===128||tick===0)assert.equal(watch.raw.type,'snapshot');
  if(tick===144)continue; // Simulate a lost frame after transport disruption.
  if(tick===146){assert.equal(watch.decode(watch.raw),null);watch.base=null;continue}
  if(tick===148)assert.equal(watch.raw.type,'snapshot');
  if(tick===176){watch.base=null;room.snapshot(watch);assert.equal(watch.raw.seq,0)}
  if(watch.raw.type==='patch')patches++;
  check(watch)
 }
 m.over=true;watch.ws.bufferedAmount=200000;room.snapshot();
 assert(watch.raw.match.over);check(watch);watch.ws.bufferedAmount=0
}
assert(patches>1100);console.log('PASS mixed clients, 1200 updates, exact gameplay, recovery, urgent inputs, late joins and final results');

// Exercise the preview without executing combat or mutating canonical data.
Object.assign(globalThis,{powered:()=>false,clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),airProfile:()=>[1,1],startArc:()=>{}});
const m=newMatch({mode:'online',arena:true,stage:0,seed:5,p1:0,p2:1,stocks:3});m.count=0;
step(m,[blank(),blank()]);
const p=m.players[0],pending=[{time:1,input:{...blank(),x:1}}];
const original=structuredClone(m);
const advance=()=>projectMotion(m,0,pending,10);
assert(advance().players[0].x>p.x);assert.equal(advance().players[1],m.players[1]);
assert(projectMotion(m,0,[{time:1,input:{...blank(),jump:true},jump:true}],10).players[0].y<p.y);
assert.equal(projectMotion(m,-1,pending,10),m);
assert.equal(projectMotion(m,0,pending,400),m);
assert.deepEqual(m,original);
for(const key of ['stun','dead','guard','ledge','heldBy','attack','dodge','launch']){
 const prev=p[key];p[key]=1;assert.equal(advance(),m);p[key]=prev
}
p.x=p.groundOn.x+p.groundOn.w;assert.equal(advance(),m);
console.log('PASS local movement, jump, opponent isolation, edge and stale-input limits')
