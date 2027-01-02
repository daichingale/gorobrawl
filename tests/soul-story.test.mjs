import assert from 'node:assert/strict';
import {createExpeditionKernel} from '../src/expedition.mjs';
import * as E from '../src/engine.mjs';
import {soulStory} from '../scripts/soul-story.mjs';

const K=createExpeditionKernel(E);
const souls=soulStory(E.step,()=>E.blank(),E.FIGHTERS,f=>f.name,()=>{});
const route=souls.route(0,[0,1,2,3,4,5]);
function stage(index,path='',difficulty='normal'){
 const node=route[index];
 const s=K.battle({id:'solo',fighter:0,label:'A'},node,difficulty,3);
 s.duel.count=0;
 return souls.bind(s,index,node,path)
}
const s=stage(0,'','easy'),[a,b]=s.duel.players;
assert.equal(s.players[0],b);
assert.equal(s.players[0].fighter,route[0].id);
assert.equal(b.f,E.FIGHTERS[b.type]);
assert.equal(a.f.power,E.FIGHTERS[0].power*.8);
a.damage=44;b.damage=77;
for(let i=0;i<1300;i++)souls.advance(s,E.blank());
assert.equal(s.link.seat,1);
assert.equal(a.lives,1);assert.equal(b.lives,3);
assert.equal(a.damage,44);assert.equal(b.damage,77);
souls.advance(s,{...E.blank(),x:-1});
assert(b.vx<0);
const hit=stage(1);
hit.players[0].damage=40;
hit.players[0].stats.hits+=4;
souls.advance(hit,E.blank());
assert.equal(hit.players[0].damage,30);assert.equal(hit.boss.damage,10);
for(const branch of ['tie','cut']){
 const game=stage(2,branch),p=game.players[0];
 p.damage=68;p.stats.hits=6;
 souls.advance(game,E.blank());
 assert.equal(game.link.seat,0);
 assert.equal(game.boss.damage,branch==='tie'?0:20);
 assert.equal(p.damage,branch==='tie'?44:68)
}
for(const borrow of [false,true]){
 const node=route[3],game=souls.bind(K.battle({id:'solo',fighter:0,label:'A'},node,'normal',3),3,node,'cut',borrow);
 const m=game.duel,p=game.players[0],q=m.players[borrow?0:1];
 m.count=0;
 for(let life=3;life>0;life--){
  p.stats.hits+=5;souls.advance(game,E.blank());assert.equal(game.link.meter,5);
  p.x=-3000;p.y=5000;p.inv=0;
  souls.advance(game,E.blank());
  assert.equal(game.link.seat,Number(borrow));assert.equal(game.players[0],p);
  assert.equal(q.lives,3);assert.equal(q.damage,0);assert.equal(p.lives,life-1);
  if(life>1){
   assert.equal(game.link.meter,0);
   for(let i=0;i<200;i++)souls.advance(game,E.blank())
  }
 }
 assert.equal(game.status,'lost')
}
console.log('PASS fixed bodies, three actual falls, both bell paths and Easy CPU power')
