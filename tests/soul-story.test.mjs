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
for(let i=0;i<599;i++)souls.advance(s,E.blank());
assert.equal(s.link.seat,1);
souls.advance(s,E.blank());
assert.equal(s.link.seat,0);
assert.equal(a.lives,3);assert.equal(b.lives,1);
assert.equal(a.damage,44);assert.equal(b.damage,77);
assert.equal(a.f,E.FIGHTERS[0]);
assert.equal(b.f.power,E.FIGHTERS[b.type].power*.8);
souls.advance(s,{...E.blank(),x:1});
assert(a.vx>0);
const move=stage(0);
souls.advance(move,{...E.blank(),x:-1});
assert(move.duel.players[1].vx<0);
const hit=stage(1);
hit.players[0].stats.hits++;
souls.advance(hit,E.blank());
assert.equal(hit.link.left,659);
const cut=stage(2,'cut');
cut.players[0].damage=65;cut.link.left=1;
souls.advance(cut,E.blank());
assert.equal(cut.link.seat,1);assert.equal(cut.boss.damage,32);
const tied=stage(3,'tie');
for(let i=0;i<30;i++)souls.advance(tied,E.blank());
tied.link.left=2;
const guard={...E.blank(),guard:true};
for(let i=0;i<2;i++)souls.advance(tied,guard);
assert.equal(tied.link.seat,0);assert.equal(tied.link.anchor,false);
tied.link.left=1;
souls.advance(tied,guard);assert.equal(tied.link.seat,1);
tied.duel.players[0].dead=10;tied.link.left=1;
souls.advance(tied,guard);assert.equal(tied.link.seat,1);
console.log('PASS soul clock, ownership, CPU power, stocks, damage, hit acceleration, branches and KO delay')
