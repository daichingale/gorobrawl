import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRoyalRoster} from '../scripts/royal-roster.mjs';
import {FIGHTERS,HIDDEN_FIGHTERS,newMatch,blank,step} from '../src/engine.mjs';
import {GameRoom} from '../src/worker.mjs';

const data=new Map(),prefix='gorobrawl.story.';
globalThis.location={pathname:'/'};
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const load=()=>createRoyalRoster(FIGHTERS,prefix);
const seen=r=>[36,37,38].filter(i=>r.visible(i));
assert(FIGHTERS.slice(36,42).every((f,i)=>f.regalia===i+1));
assert(!HIDDEN_FIGHTERS.some(a=>a.id>=36&&a.id<42));
const arena=()=>createRoyalRoster(FIGHTERS,'brawlarena.story.',true);
const open=arena(),cards=[];
open.register((_,i)=>cards.push(i));
assert.deepEqual(cards,FIGHTERS.map((_,i)=>i));
assert.equal(open.mask,63);assert.equal(data.size,0);
open.clear(2,'hard');open.scan();
assert.deepEqual(cards,FIGHTERS.map((_,i)=>i));
assert.deepEqual(seen(arena()),[36,37,38]);
assert.deepEqual(seen(load()),[]);
data.clear();
const roster=load(),created=[];
roster.register((f,id)=>created.push(id));
assert.equal(created.length,46);
roster.clear(0,'easy');assert.deepEqual(seen(roster),[]);
roster.clear(0,'hard');roster.clear(0,'hard');
assert.deepEqual(created.slice(46),[39,37]);assert.equal(roster.slot(37),47);
assert.deepEqual(seen(load()),[37]);
roster.clear(37,'normal');
assert.deepEqual(created.slice(46),[39,37,36]);
assert.equal(roster.slot(36),48);
assert.deepEqual(seen(load()),[36,37]);
data.clear();
data.set(prefix+'8.hard','1');
assert.deepEqual(seen(load()),[37]);
assert(load().beaten(8,'hard')&&!load().beaten(7,'hard'));
data.clear();
data.set('story.best./.21.normal','9200');
assert.deepEqual(seen(load()),[36]);
// Only the original 25 slots count, even when newer fighters are available.
assert.equal(FIGHTERS[24].role,'harvest');
assert.equal(FIGHTERS[25].role,'cat');
assert.equal(open.nightfall,null);
data.clear();
for(let i=0;i<24;i++)data.set('story.best./.'+i+'.easy','9200');
const oldSave=load();
assert.deepEqual(oldSave.nightfall,{count:24,goal:25});
for(let i=25;i<FIGHTERS.length;i++)oldSave.clear(i,'easy');
oldSave.clear(0,'easy');
assert.equal(oldSave.nightfall.count,24);
assert(!oldSave.visible(38));
data.set(prefix+'24.easy','1');
oldSave.scan();
assert(oldSave.visible(38)&&load().visible(38));
assert.equal(oldSave.nightfall.count,25);
for(const mode of ['easy','normal','hard','mixed']){
 data.clear();
 const list=load();
 for(let i=0;i<24;i++)list.clear(i,mode==='mixed'?['normal','hard','easy'][i%3]:mode);
 list.clear(38,'easy');assert(!list.visible(38));
 list.clear(24,mode==='mixed'?'easy':mode);
 assert(list.visible(38)&&load().visible(38));
 assert.deepEqual(seen(load()),mode==='easy'?[38]:mode==='hard'?[37,38]:mode==='normal'?[36,38]:[36,37,38]);
 assert.equal(createRoyalRoster(FIGHTERS,'tokuoma.brawl.arena.story.').count,46);
 const pool=GameRoom.prototype.drawPool.call({allowed:()=>true,publicArena:()=>false},{crowns:list.mask});
 assert(pool.includes(39)&&!pool.includes(41));
 assert.deepEqual(pool.filter(i=>i>=36&&i<=38),seen(list))
}
for(const id of [36,37,38])for(const d of ['easy','normal','hard']){
 data.clear();
 const r=load(),show=list=>[39,40,41].filter(i=>list.visible(i));
 assert.deepEqual(show(r),[]);
 r.clear(id,d);r.clear(id,d);
 assert.deepEqual(show(r),[]);
 data.clear();data.set('story.best./.'+id+'.'+d,'4200');
 assert.deepEqual(show(load()),[])
}
data.clear();
const forms=load(),showForms=list=>[39,40,41].filter(i=>list.visible(i));
forms.clear(0,'normal');
assert.deepEqual(showForms(forms),[39]);
forms.clear(39,'normal');
assert.deepEqual(showForms(forms),[39,40]);
forms.clear(40,'normal');
assert.deepEqual(showForms(forms),[39,40,41]);
data.clear();globalThis.localStorage={getItem(){throw Error()},setItem(){throw Error()}};
assert.deepEqual(seen(arena()),[36,37,38]);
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

function bout(id=36,d=40){
 const m=newMatch({mode:'online',arena:true,p1:id,p2:0,stage:3,stocks:3,seed:6});m.count=0;
 const [p,o]=m.players;p.inv=o.inv=0;p.x=400;o.x=p.x+d;
 const run=(n,first={},second={})=>{while(n-->0)step(m,[{...blank(),...first},{...blank(),...second}])};
 run(1);return {m,p,o,run}
}
const down={special:true,y:1};
for(const [j,[x,y]] of [[0,-1],[1,0],[0,1],[-1,0]].entries()){
 const {p,run,o}=bout(36,90);
 run(19,down);assert(p.attack.wheel);run(6,{special:true,x,y});
 assert.equal(p.attack.choice,j+1);run(1);assert.equal(p.blade,j+1);assert(!p.attack);
 run(1,{special:true});
 assert.equal(p.attack.blade,j+1);
 if(!j)assert(p.attack.start<8);
 if(j===1)assert(p.attack.burn&&p.attack.dmg>10);
 if(j===2){run(13);assert(o.sealed>0)}
 if(j===3)assert(p.attack.boltRadius>20)
}
{
 const {p,run}=bout();run(25,down);run(1,{guard:true});assert(!p.blade&&!p.attack)
}
for(const [id,n] of [[36,5],[37,6],[38,4]]){
 for(const d of [12,40,62]){
  const {p,o,run}=bout(id,d);
  run(1,{special:true,y:-1});run(45);
  assert.equal(p.stats.hits,n,id+' rise at '+d);
  assert(o.damage>14&&o.y<p.y)
 }
 const {p,o,run}=bout(id);
 run(1,{}, {attack:true});run(8,{guard:true});
 assert(o.sealed>0&&p.royalCharge>0&&p.damage===0);
 const spot=[o.x,o.y];run(16,{}, {jump:true,x:1});assert.deepEqual([o.x,o.y],spot);
 run(1,{heavy:true});assert(p.attack?.decree&&p.attack.finisher);run(32);assert(o.damage>10)
}
{
 const {p,o,run}=bout();run(1,down);run(5);run(1,{},{attack:true});run(10);
 assert(o.sealed>0&&o.damage>0&&p.damage===0)
}
{
 const {p,run}=bout();run(5,{attack:true});run(1,{special:true,y:-1});run(48);assert(p.stats.hits>=6)
}
console.log('PASS blade wheel, four attributes, guard cancel, seals, enhanced punish, jab cancel and rising strings')
