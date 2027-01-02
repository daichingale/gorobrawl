import assert from 'node:assert/strict';
import {createExpeditionKernel} from '../src/expedition.mjs';
import * as E from '../src/engine.mjs';
import {soulStory} from '../scripts/soul-story.mjs';

const K=createExpeditionKernel(E);
const souls=soulStory(E.step,()=>E.blank(),E.FIGHTERS,f=>f.name,()=>{});
const route=souls.route(0,[0,1,2,3,4,5]);
for(const hero of [0,36,37,38,39,40,41,51]){
 const all=E.FIGHTERS.map((_,i)=>i);
 // Prioritize all six royal forms to exercise filtering before slicing.
 const ordered=[...all.filter(i=>E.FIGHTERS[i].regalia),...all.filter(i=>!E.FIGHTERS[i].regalia)];
 for(const node of souls.route(hero,ordered)){
  assert.notEqual(node.id,hero);
  assert(!E.FIGHTERS[node.id].regalia)
 }
}
function stage(index,path='',difficulty='normal'){
 const node=route[index];
 const s=K.battle({id:'solo',fighter:0,label:'A'},node,difficulty,3);
 s.duel.count=0;
 return souls.bind(s,index,node,path)
}
const s=stage(0,'','easy'),[a,b]=s.duel.players;
assert.equal(s.players[0],a);
assert.equal(s.players[0].fighter,0);
assert.equal(a.f,E.FIGHTERS[a.type]);
assert(b.f.power<E.FIGHTERS[b.type].power);
a.damage=44;b.damage=77;
for(let i=0;i<1300;i++)souls.advance(s,E.blank());
assert.equal(s.link.seat,0);
assert.equal(a.lives,3);assert.equal(b.lives,1);
assert.equal(a.damage,44);assert.equal(b.damage,77);
souls.advance(s,{...E.blank(),x:-1});
assert(Number.isFinite(b.vx));
const hit=stage(1);
hit.players[0].damage=40;
hit.players[0].stats.hits+=4;
souls.advance(hit,E.blank());
assert.equal(hit.players[0].damage,24);assert.equal(hit.boss.damage,10);
for(const branch of ['tie','cut']){
 const game=stage(2,branch),p=game.players[0];
 p.damage=68;p.stats.hits=6;
 souls.advance(game,E.blank());
 assert.equal(game.link.seat,0);
 assert.equal(game.boss.damage,branch==='tie'?0:20);
 assert.equal(p.damage,branch==='tie'?38:62)
}
for(const aspect of [0,1,2,3]){
 const node=route[1],game=souls.bind(K.battle({id:'solo',fighter:0,label:'A'},node,'normal',3),1,node,'',aspect);
 const p=game.players[0];game.duel.count=0;p.damage=40;p.stats.hits=4;souls.advance(game,E.blank());
 assert.equal(game.link.aspect,aspect);assert.equal(game.link.flash,48);
 if(aspect===0)assert.equal(p.damage,24);
 if(aspect===1)assert.equal(game.boss.damage,24);
 if(aspect===2)assert(p.inv>=10||p.vx!==0)
 if(aspect===3)assert.equal(game.link.trace.wave.marks.length,1)
}
for(const aspect of [0,1,2,3]){
 const node=route[3],game=souls.bind(K.battle({id:'solo',fighter:0,label:'A'},node,'hard',3),3,node,'cut',aspect);
 const m=game.duel,p=game.players[0],q=m.players[1];
 m.count=0;
 for(let life=3;life>0;life--){
  p.stats.hits+=5;souls.advance(game,E.blank());assert.equal(game.link.meter,5);
  p.x=-3000;p.y=5000;p.inv=0;
  souls.advance(game,E.blank());
  assert.equal(game.link.seat,0);assert.equal(game.players[0],p);
  assert.equal(q.lives,3);assert.equal(q.damage,0);assert.equal(p.lives,life-1);
  if(life>1){
   assert.equal(game.link.meter,0);
   for(let i=0;i<200;i++)souls.advance(game,E.blank())
  }
 }
 assert.equal(game.status,'lost')
}
console.log('PASS fixed bodies, three actual falls, both bell paths and Easy CPU power')

// Control only the frame clock and contact positions to test exact strike windows.
const replay=soulStory(m=>{if(!m.freeze)m.frame++},()=>E.blank(),E.FIGHTERS,f=>f.name,()=>{});
for(const defense of ['none','guard','dodge','inv','ledge','escape','ko','playerKO']){
 const game=stage(1),m=game.duel,[p,q]=m.players;
 replay.bind(game,1,route[1],'',3);
 const tick=(n=1)=>{while(n--)replay.advance(game,E.blank())};
 q.inv=0;
 for(const x of [100,300,500,700]){
  q.x=x;p.stats.hits++;tick()
 }
 const t=game.link.trace;
 assert.deepEqual(t.wave.marks.map(v=>v.x),[300,500,700]);
 assert.equal(q.damage,10);
 m.freeze=1;tick(40);m.freeze=0;
 assert.equal(t.wave.next,0);
 if(defense==='ko'||defense==='playerKO'){
  (defense==='ko'?q:p).lives--;tick(80);
  assert.equal(t.wave,null);assert.equal(q.damage,10);continue
 }
 for(const x of [300,500,700]){
  q.x=x+(defense==='escape'?87:0);
  if(!['none','escape'].includes(defense))q[defense]=1;
  tick(24);
  assert.equal(t.wave.hits,defense==='none'?t.wave.next:0)
 }
 tick(12);assert.equal(t.wave,null);assert.equal(game.link.meter,0);
 assert.equal(q.damage,defense==='none'?34:10);assert.equal(p.stats.hits,4)
}
console.log('PASS echo positions, freeze, counterplay, no feedback hits and both stock resets')
