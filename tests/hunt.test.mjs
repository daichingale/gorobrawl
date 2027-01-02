import assert from 'node:assert/strict';
import {newMatch,step,FIGHTERS} from '../src/engine.mjs';
import {PartyRoom} from '../src/party-room.mjs';
import {CTX} from './room-harness.mjs';

const seats=[0,1,2,3].map(type=>({type,team:type%2}));
const settings={seats,stage:0,seconds:60,seed:543,party:'hunt',contract:'sky',friendly:true};
function build(beast=0){
 const m=newMatch({...settings,beast});
 m.count=0;
 m.players.forEach((p,i)=>{p.inv=0;p.x=340+50*i});
 return m
}
function run(m,n=1,inputs=[]){for(let i=0;i<n&&!m.over;i++)step(m,inputs)}
for(const bad of [4,1.1,-1,null,'1'])assert.throws(()=>build(bad));
for(const i of [0,1,2,3]){
 const m=build(i),b=m.players[i];
 assert.equal(m.friendly,false);
 assert.equal(m.s.contract,'none');
 assert.equal(b.f.regalia,2);
 assert.equal(m.players.filter(p=>p.team===1).length,1);
 assert.deepEqual(m.players.map(p=>p.lives),seats.map((_,j)=>i===j?3:2));
 assert.notEqual(FIGHTERS[b.type].size,b.f.size);
 b.damage=160;run(m);assert.equal(b.lives,2);run(m,100);
 assert.equal(b.f.size,2.05);assert.equal(b.damage,0);
 b.y=1600;run(m);assert.equal(b.lives,1);run(m,230);
 b.damage=164;run(m);assert(m.over);assert.equal(m.winner,0);
 assert.equal(m.reason,'狩猟成功');
}
let m=build();
const [boss,near,guard,far]=m.players;
far.x=780;boss.damage=80;run(m);
assert.equal(m.hunt.roar,54);
run(m,53);assert.equal(near.damage,0);
guard.guardAge=15;run(m,1,[{},{},{guard:true}]);
assert(near.damage>0);assert.equal(guard.damage,0);assert.equal(far.damage,0);
run(m,70);assert.equal(m.hunt.roar,0);assert(m.hunt.spent);
boss.y=1600;run(m,240);assert(!m.hunt.spent);
m=build(3);m.left=1;run(m);assert.equal(m.winner,1);
m=build();m.players.slice(1).forEach(p=>{p.lives=1;p.y=1500});run(m);assert.equal(m.reason,'狩猟隊全滅');
m=build();m.players.forEach(p=>{p.lives=1;p.y=1500});run(m);assert(m.over);assert.equal(m.winner,-1);
for(let i=0;i<4;i++){
 m=build(i);m.players.forEach(p=>p.bot=true);run(m,5200);
 assert(m.over);assert(m.players.every(p=>Number.isFinite(p.x+p.damage+p.y)));
}
const room=new PartyRoom(new CTX(),'ABCDEFFEDCBA');
const peers=seats.map(({type})=>room.connect(new Request('https://test.invalid/?fighter='+type)).webSocket);
const send=(i,data)=>room.message(peers[i].peer,JSON.stringify(data));
const set=(beast,i=0)=>send(i,{type:'rules',party:'hunt',beast,size:2,seconds:60,stage:0,friendly:true,contract:'berserker'});
try{
 set(0,1);set(4);assert.equal(room.rules.party,'stock');
 set(2);send(1,{type:'start'});set(3);
 assert.equal(room.rules.size,4);assert.equal(room.rules.contract,'none');
 assert(!peers[0].messages.at(-1).members.some(p=>p.ready));
 for(const i of [1,2,3])send(i,{type:'start'});
 assert(!room.running);send(0,{type:'start'});assert(room.running);clearInterval(room.timer);
 set(0);assert.equal(room.match.hunt.beast,3);
 room.tick();
 const opening=peers[0].messages.findLast(msg=>msg.type==='frame').state;
 assert.equal(opening.hunt.beast,3);assert(!opening.players[0].stats);
 room.close(peers[3].peer);assert(room.match.players[3].bot);
 room.match.count=0;room.match.left=1;room.tick();
 const end=peers[0].messages.findLast(msg=>msg.type==='frame').state;
 assert(end.over);assert(end.players.every(p=>Number.isFinite(p.stats.damage)));
 send(0,{type:'rules',party:'stock',size:3,seconds:60});
 assert.equal(room.rules.beast,undefined);
}finally{clearInterval(room.timer)}
console.log('PASS hunt: 4 roles, roar, guard, stocks, respawn, timeout, room, disconnect, scores');
