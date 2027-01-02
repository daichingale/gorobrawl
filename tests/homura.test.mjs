import assert from 'node:assert/strict';
import * as Core from '../src/engine.mjs';
import {GameRoom,RaidRoom} from '../src/worker.mjs';
import {PartyRoom} from '../src/party-room.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
const {newMatch,step,blank}=Core;
const names=['火紋弾','灼熱晶弾','双焔陣','焔昇拳','焔閃拳','反転蹴'];
const damage=[15,20,25,19,16,17],oldBase=[5.2,7,8.8,9.9,7.1,7.1];
const setup=(fighter=19)=>newMatch({mode:'training',arena:true,p1:fighter,p2:0,stage:0,stocks:3,seed:37});
function run(id,face,motion,air=false){
 const m=setup(),[p,o]=m.players;
 m.count=0;p.x=480;o.x=480+face*(id<=3?130:id===4?16:44);p.face=face;p.inv=o.inv=0;
 const tick=(q={})=>step(m,[{...blank(),...q},blank()]);
 tick();
 if(air){p.ground=false;p.y-=27}
 for(const n of motion)tick({x:face*(n==='4'||n==='1'?-1:n==='2'?0:1),y:Number(n)<=3?1:0});
 tick({[id>4?'attack':'special']:true})
 const a=p.attack;
 assert.equal(a?.homura,id);assert.equal(a.face,face);assert(a.label.includes(names[id-1]));
 assert(a.k>oldBase[id-1]*1.35);
 for(let j=0;j<90&&!o.damage;j++)tick();
 assert.equal(o.damage,damage[id-1],a.label);assert.equal(p.flameHit?.id,id);
 assert(o.vx*face>0&&o.vy<0,a.label);
 return [a.label,a.dmg,a.k,a.growth,a.start,a.active,a.end]
}
for(const face of [-1,1]){
 for(const [i,motion] of ['236','41236','236236','623','623','214'].entries()){
  const short=['26','426','2626','62','62','24'][i];
  const stats=run(i+1,face,short);
  assert.deepEqual(run(i+1,face,motion),stats);
  assert.deepEqual(run(i+1,face,short,true),stats)
 }
}
for(const [hero,homura] of [[14,4],[0,3],[19,1],[19,2],[19,3],[19,4],[19,5],[19,6],[19,0],[19,7],[19,'5'],[19,2.5]]){
 const m=setup(hero);m.count=0;step(m,[{...blank(),homura},blank()]);assert(!m.players[0].attack)
}
for(const delay of [21,26]){
 const m=setup();m.count=0;const tick=q=>step(m,[{...blank(),...q},blank()]);
 tick({y:1});tick({x:1});for(let i=0;i<delay;i++)tick({});
 tick({special:true});const a=m.players[0].attack;
 assert.equal(a.dmg,delay===21?15:6.5)
}
const motion=[{y:1},{x:1}],double=[...motion,...motion,{special:true}];
const tick=(m,q={})=>step(m,[{...blank(),...q},blank()]);
const tired=setup();tired.count=0;
Object.assign(tired.players[0],{ground:false,recovery:true,y:210});
for(const q of [{x:1},{y:1},{special:true}])tick(tired,q);
assert(!tired.players[0].attack);
function awaken(){
 const m=setup(),[p,o]=m.players;m.count=0;p.x=330;o.x=460;p.inv=o.inv=0;
 const impact=(id,opt={})=>{
  m.freeze=o.stun=o.inv=0;
  Core.applyHit(m,p,o,{kind:'special',dir:'neutral',face:1,label:names[id-1],dmg:2,
   angle:-.5,k:4,growth:.1,homura:id,sealCycle:0,...opt},{x:o.x,y:o.y-25})
 };
 o.guard=true;o.guardAge=9;impact(4);o.guard=false;
 impact(6,{reflected:true});assert(!p.fireMarks);
 impact(1);impact(1);impact(1);assert.equal(p.fireMarks,1);
 impact(2);assert(!p.dragonTime);
 impact(5);assert.equal(p.dragonTime,480);assert.equal(p.fireMarks,19);
 impact(6);assert.equal(p.fireMarks,19);m.freeze=0;
 Object.assign(o,{stun:0,inv:0,vx:0,vy:0,damage:0,launch:null});
 return {m,p,o,impact}
}
{
 const {m,p,o,impact}=awaken();
 for(const q of double)tick(m,q);
 assert.equal(p.attack?.label,'双焔陣・龍門');assert.equal(p.attack.blast,64);
 assert.equal(p.dragonTime,0);assert.equal(p.fireMarks,0);
 for(let i=0;i<60&&!o.damage;i++)tick(m);
 assert.equal(o.damage,36);assert(o.vx>13);assert.equal(p.fireMarks,0);
 impact(3);assert.equal(p.fireMarks,0);
 impact(1,{sealCycle:1});assert.equal(p.fireMarks,1)
}
{
 const {m,p}=awaken();
 for(let j=0;j<479;j++)tick(m);
 assert.equal(p.dragonTime,1);tick(m);assert.equal(p.fireMarks,0);
 for(const q of double)tick(m,q);
 assert.equal(p.attack.label,'秘伝・双焔陣')
}
{
 const {m,p}=awaken();p.dead=1;tick(m);
 assert.equal(p.fireMarks,0);assert.equal(p.dragonTime,0)
}
const duel=Object.create(GameRoom.prototype),client={input:blank(),pulses:{},seat:0};
duel.input(client,{homura:2});assert.equal(duel.take(client).homura,undefined);
duel.match=setup();duel.match.count=0;
for(const q of double){duel.input(client,q);tick(duel.match,duel.take(client))}
assert.equal(duel.match.players[0].attack?.homura,3);
const K=createExpeditionKernel(Core),ws={},member={id:'a',fighter:19,ws,tokens:90,rate:Date.now()};
const story=K.make([member],'story');story.intro=0;
for(let i=0;i<5;i++)K.step(story,{});
for(const q of [{homura:5},{x:1},{y:1},{attack:true}])K.step(story,{a:q});
assert.equal(story.players[0].attack?.homura,5);
assert.equal(K.cleanInput({homura:6}).homura,undefined);
const packet=input=>JSON.stringify({type:'input',input});
const raid=Object.assign(Object.create(RaidRoom.prototype),{
 members:new Map([[ws,member]]),state:K.make([member],'raid'),held:new Map(),meta:{ness:true},snapshot(){},prune:()=>false
});
raid.state.intro=0;raid.tick();raid.tick();
for(const q of [{homura:3},{y:1},{x:-1},{attack:true}]){await raid.webSocketMessage(ws,packet(q));raid.tick()}
assert.equal(raid.state.players[0].attack?.homura,6);
raid.state.players[0].fireMarks=19;raid.state.players[0].dragonTime=470;
assert.equal(K.snapshot(raid.state).players[0].dragonTime,470);
const party=Object.assign(Object.create(PartyRoom.prototype),{match:setup(),people:new Map([[ws,member]]),slots:new Map([[ws,0]]),send(){}});
party.match.count=0;
for(const q of [{homura:1},...double]){party.message(ws,packet(q));party.tick()}
assert.equal(party.match.players[0].attack?.homura,3);
console.log('PASS Homura motions, seal eligibility, Dragon Gate, reset, duel, party, story and raid inputs');
