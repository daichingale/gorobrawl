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
import {releaseFor} from '../scripts/release.mjs';
assert.equal(releaseFor('story (#179)'),'4.2.0');
assert.equal(releaseFor('war (#180)'),'4.3.0');
const clock=Date.now;
try{
 for(const edition of ['arena','goro','ness']){
  let now=Date.parse('2027-01-03T23:59:00+09:00');
  Date.now=()=>now;
  const [a,b,c]=await Promise.all(['光','影','月'].map(n=>create(edition,n)));
  const form=(key,name)=>perform(edition,key,'create',{name,color:'blue'});
  const A=await form(a,'蒼月'),B=await form(b,'黒星');
  await perform(edition,c,'join',{code:A.guild.code});
  const guild=k=>k===b?B.guild.id:A.guild.id;
  const run=async(k,op='map',args={},status=200)=>(await perform(edition,k,op,{guild:guild(k),...args},status)).war;
  async function win(key,id=crypto.randomUUID(),cpu=false,victory=true){
   const stub=accountStub(env,prefix(edition)+await accountId(key));
   const r=await stub.fetch('https://internal/account/match',{method:'POST',body:JSON.stringify({id,cpu,win:victory,stats:{},fighter:1,stage:1})});
   assert.equal(r.status,200)
  }
  await win(a);
  const {season,until,sites}=await run(a);
  assert.equal(until,now+60000);
  assert.equal(sites.length,5);assert(sites.every(s=>!s.owner));
  for(const k of [a,b,c])assert.equal((await run(k,'enlist',{season})).orders,0);
  const march=(k,site,rev,status=200)=>run(k,'march',{site,rev,season,wins:500,orders:500},status);
  await win(a,'cpu',true);await win(a,'loss',false,false);
  await march(a,0,0,409);
  await win(a,'first');await win(a,'first');
  assert.equal((await run(a,'enlist',{season})).orders,1);
  await march(a,2,0,409);
  const issue=()=>call(edition,'guild',{key:a,guild:guild(a),op:'march',season,site:0,rev:0});
  assert.deepEqual((await Promise.all([issue(),issue()])).map(r=>r.status).sort(),[200,409]);
  assert.equal((await run(a)).orders,0);
  await win(c);await win(c);await win(c);
  assert.equal((await march(c,0,1)).sites[0].hp,2);
  assert.equal((await march(c,0,2)).sites[0].hp,3);
  await march(c,0,3,409);
  const castle=await march(c,2,0);
  assert.equal(castle.ranking[0].points,3);
  for(let i=0;i<5;i++)await win(b);
  await march(b,0,0,409);await march(b,5,0,409);
  assert.equal((await run(b)).orders,5);
  for(const rev of [3,4])assert.equal((await march(b,0,rev)).sites[0].owner,guild(a));
  let map=await march(b,0,5);assert.equal(map.sites[0].owner,guild(b));
  assert.equal(map.history.length,4);
  assert(!JSON.stringify(map).includes(B.guild.code));
  await run(b,'edit',{name:'黒翼',color:'gold'});
  map=await march(b,1,0);
  assert.deepEqual(map.ranking.map(r=>r.points),[2,2]);
  assert.equal(map.sites[0].name,'黒翼');
  const record=env.GATE.objects.get('guild-directory:'+edition);
  record.instance=new DailyGate(record.ctx,env);
  assert.deepEqual((await run(a)).sites,map.sites);
  now=until;await march(b,3,0,409);
  map=await run(b);
  assert.equal(map.previous.length,2);assert.equal(map.orders,0);assert(!map.enlisted);
  assert(map.sites.every(s=>!s.owner));
  await run(b,'enlist',{season:season+1});await win(b);
  await run(b,'march',{season:season+1,site:1,rev:0});await run(b,'leave');
  assert.equal((await run(a)).sites[1].owner,null);
  console.log('PASS weekly war, earned orders, double tap, siege, defence, ties, disband',edition)
 }
}finally{Date.now=clock}
