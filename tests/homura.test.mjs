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
 if(air){p.ground=false;p.y-=16}
 if(motion){
  for(const n of motion)tick({x:face*(n==='4'||n==='1'?-1:n==='2'?0:1),y:Number(n)<=3?1:0});
  tick({[id>4?'attack':'special']:true})
 }else tick({homura:id});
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
  const stats=run(i+1,face,null);
  assert.deepEqual(run(i+1,face,motion),stats);
  assert.deepEqual(run(i+1,face,null,true),stats)
 }
}
for(const [hero,homura] of [[14,4],[0,3],[19,0],[19,7],[19,'5'],[19,2.5]]){
 const m=setup(hero);m.count=0;step(m,[{...blank(),homura},blank()]);assert(!m.players[0].attack)
}
for(const delay of [21,26]){
 const m=setup();m.count=0;const tick=q=>step(m,[{...blank(),...q},blank()]);
 tick({y:1});tick({x:1});for(let i=0;i<delay;i++)tick({});
 tick({special:true});const a=m.players[0].attack;
 assert.equal(a.dmg,delay===21?15:6.5)
}
const tired=setup();tired.count=0;
Object.assign(tired.players[0],{ground:false,recovery:true,y:210});
step(tired,[{...blank(),homura:4},blank()]);assert(!tired.players[0].attack);
const duel=Object.create(GameRoom.prototype),client={input:blank(),pulses:{},seat:0};
duel.input(client,{homura:2});duel.input(client,{});
assert.equal(duel.take(client).homura,2);assert.equal(duel.take(client).homura,undefined);
const K=createExpeditionKernel(Core),ws={},member={id:'a',fighter:19,ws,tokens:90,rate:Date.now()};
const story=K.make([member],'story');story.intro=0;for(let i=0;i<5;i++)K.step(story,{});K.step(story,{a:{homura:5}});
assert.equal(story.players[0].attack?.homura,5);
const packet=homura=>JSON.stringify({type:'input',input:{homura}});
const raid=Object.assign(Object.create(RaidRoom.prototype),{
 members:new Map([[ws,member]]),state:K.make([member],'raid'),held:new Map(),meta:{ness:true},snapshot(){},prune:()=>false
});
raid.state.intro=0;raid.tick();raid.tick();
await raid.webSocketMessage(ws,packet(6));await raid.webSocketMessage(ws,packet());raid.tick();
assert.equal(raid.state.players[0].attack?.homura,6);
assert.equal(member.input.homura,undefined);assert(!raid.state.players[0].buffer.attack);
const party=Object.assign(Object.create(PartyRoom.prototype),{match:setup(),people:new Map([[ws,member]]),slots:new Map([[ws,0]]),send(){}});
party.match.count=0;
party.message(ws,packet(3));party.message(ws,packet());party.tick();
assert.equal(party.match.players[0].attack?.homura,3);assert(!party.match.players[0].buffer.special);
console.log('PASS Homura six mirrored ground/air skills, motion timing, impacts, recovery limits, duel, party, story and raid inputs');
