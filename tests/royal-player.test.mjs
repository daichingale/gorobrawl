import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRoyalRoster} from '../scripts/royal-roster.mjs';
import {FIGHTERS,HIDDEN_FIGHTERS,newMatch,blank,step} from '../src/engine.mjs';
import {GameRoom} from '../src/worker.mjs';

const data=new Map(),prefix='brawlarena.story.';
globalThis.location={pathname:'/arena/'};
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const load=()=>createRoyalRoster(FIGHTERS,prefix);
const seen=r=>[36,37,38].filter(i=>r.visible(i));
assert(FIGHTERS.slice(36).every((f,i)=>f.regalia===i+1));
assert(!HIDDEN_FIGHTERS.some(a=>a.id>=36));
const roster=load(),created=[];
roster.register((f,id)=>created.push(id));
assert.equal(created.length,36);
roster.clear(0,'easy');assert.deepEqual(seen(roster),[]);
roster.clear(0,'hard');roster.clear(0,'hard');
assert.deepEqual(created.slice(36),[37]);assert.equal(roster.slot(37),36);
assert.deepEqual(seen(load()),[37]);
roster.clear(37,'normal');
assert.deepEqual(created.slice(36),[37,36]);
assert.equal(roster.slot(36),37);
assert.deepEqual(seen(load()),[36,37]);
data.clear();
data.set('story.best./arena/.21.normal','9200');
assert.deepEqual(seen(load()),[36]);
for(const mode of ['easy','normal','hard','mixed']){
 data.clear();
 const list=load();
 for(let i=0;i<35;i++)list.clear(i,mode==='mixed'?['normal','hard','easy'][i%3]:mode);
 list.clear(38,'easy');assert(!list.visible(38));
 list.clear(35,mode==='mixed'?'easy':mode);
 assert.deepEqual(seen(load()),mode==='easy'?[38]:mode==='hard'?[37,38]:mode==='normal'?[36,38]:[36,37,38]);
 assert.equal(createRoyalRoster(FIGHTERS,'gorobrawl.story.').count,36);
 const pool=GameRoom.prototype.drawPool.call({allowed:()=>true},{crowns:list.mask});
 assert.deepEqual(pool.slice(36),seen(list))
}
data.clear();globalThis.localStorage={getItem(){throw Error()},setItem(){throw Error()}};
const guest=load();guest.clear(0,'normal');assert.deepEqual(seen(guest),[36]);
console.log('PASS silent roster, stable IDs, exclusive and mixed clears, old scores, blocked storage and squad pools');

const labels=new Set();
for(const id of [36,37,38]){
 const blob=readFileSync(new URL('../assets/eldias/player'+(id-35)+'.webp',import.meta.url));
 assert.equal(blob.toString('ascii',8,12),'WEBP');
 for(const [x,y] of [[0,0],[1,0],[0,-1],[0,1]]){
  const m=newMatch({mode:'online',arena:true,p1:id,p2:0,stage:3,stocks:3});m.count=0;
  const [p,q]=m.players;p.inv=q.inv=0;p.x=350;q.x=x?424:409;
  step(m,[blank(),blank()]);
  const base=p.y;let height=0,bolts=0,landed=false,returning=false,hit=0;
  for(let n=0;n<100;n++){
   step(m,[{...blank(),x:n?0:x,y:n?0:y,special:!n},{...blank(),attack:id===36&&y===1&&n===7}]);
   if(n===0)labels.add(p.attack.label);
   height=Math.max(height,base-p.y);bolts=Math.max(bolts,m.bolts.length);
   returning||=m.bolts.some(b=>b.returning&&b.vx<0);
   landed||=!!p.attack?.landed;hit=Math.max(hit,q.damage);
   assert(Number.isFinite(p.x+p.y+q.damage))
  }
  if(y===-1)assert(height>150);
  else assert(hit>0,id+' missed '+[x,y]);
  if(id===36&&!x&&!y)assert(returning);
  if(id===37&&!x&&!y)assert.equal(bolts,3);
  if(id===38&&y===1)assert(height>30&&landed)
 }
}
assert.equal(labels.size,12);
console.log('PASS 12 playable specials, three recoveries, returning sword, fire fan and landing quake');
