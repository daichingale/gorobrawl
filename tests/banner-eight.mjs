import assert from 'node:assert/strict';
import {newMatch,step,blank,FIGHTERS,HIDDEN_FIGHTERS} from '../src/engine.mjs';
import {createRoyalRoster} from '../scripts/royal-roster.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
import * as engine from '../src/engine.mjs';

const ids=FIGHTERS.flatMap((f,i)=>f.banner?[i]:[]);
assert.deepEqual(ids,[42,43,44,45,46,47,48,49]);
const menu=createRoyalRoster(FIGHTERS,'test.');
const opts=[];
menu.register((f,i)=>opts.push(i));
for(const i of ids){
 assert.ok(HIDDEN_FIGHTERS.some(a=>a.id===i));
 assert.equal(menu.option({options:opts},i),i);
}
menu.clear(1,'normal');
assert.equal(menu.option({options:opts},36),36);
assert.equal(menu.option({options:opts},42),42);

function play(id,input,frames,air=false){
 const m=newMatch({mode:'local',p1:id,p2:0,stage:3,seed:744,stocks:3,arena:true});
 m.count=0;
 const [p,o]=m.players,pl=m.stage.platforms[0];
 for(const q of [p,o])Object.assign(q,{inv:0,x:q.i?730:280,y:pl.y-(air?120:0),ground:!air,groundOn:air?null:pl,face:q.i?-1:1});
 for(let i=0;i<frames;i++)step(m,[{...blank(),...input,special:true},blank()]);
 assert(p.attack?.label,id+' special');
 return {p,m}
}
const labels=new Set();
for(const id of ids)for(const input of [{},{x:1},{y:-1},{y:1}]){
 const {p}=play(id,input,1);
 labels.add(p.attack.label);
 if(input.y===-1)assert(play(id,input,10,true).p.vy<0)
}
assert.equal(labels.size,32);
assert.equal(play(42,{},14).p.attack.edge,'tip');
assert(play(43,{},20).p.attack.armor);
assert(play(44,{y:1},4).p.attack.counter);
assert(play(45,{y:1},7,true).p.glide>0);
assert.equal(play(45,{},13).m.bolts.length,3);
assert(play(46,{x:1},12).p.x>305);
assert(play(47,{y:1},6).p.attack.counter);
assert(play(48,{},10).m.bolts[0].vx>14);
assert.equal(play(49,{},14).m.bolts[0].style,'return');
const K=createExpeditionKernel(engine);
const raid=K.make(ids.slice(4).map(fighter=>({id:String(fighter),fighter})),'raid');
assert.deepEqual(raid.players.map(p=>p.fighter),ids.slice(4));
for(let i=0;i<180;i++)K.step(raid);
assert.equal(raid.players.length,4);
console.log('PASS eight menu heroes, stable options, 32 inputs, recoveries, signature actions and raid party');
