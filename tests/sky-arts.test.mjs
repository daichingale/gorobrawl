import assert from 'node:assert/strict';
import {newMatch,step,blank} from '../src/engine.mjs';
import {skyArts} from '../scripts/sky-arts.mjs';

function duel(id,range,foe=0){
 const m=newMatch({mode:'online',arena:true,p1:id,p2:foe,stage:3,stocks:3,seed:6});
 m.count=0;m.frame=90;
 const [p,q]=m.players;p.inv=q.inv=0;p.x=320;q.x=p.x+range;
 const tick=(input,other)=>{
  step(m,[{...blank(),...input},{...blank(),...other}]);
  for(const o of [p,q])assert(Number.isFinite(o.x+o.y+o.vx+o.vy+o.damage),id+' at '+m.frame)
 };
 tick();
 return {m,p,q,tick}
}
const commands=new Set();
for(let id=37;id<=41;id++){
 const arts=skyArts[id-35];
 for(const [pick,x,y,range] of [[1,0,-1,153],[2,1,0,98],[3,0,1,53],[4,-1,0,53]]){
  const {m,p,q,tick}=duel(id,range);
  const y0=p.y;
  for(let i=0;i<15;i++)tick({special:true,y:1});
  assert(p.attack.wheel);assert.equal(p.y,y0);
  tick({special:true,x,y});assert.equal(p.attack.choice,pick);
  tick();assert(p.attack.label.endsWith(arts.names[pick-1]));
  commands.add(p.attack.label);
  let bolts=0,hits=0;
  for(let i=0;i<100;i++){
   const prev=q.damage;tick();if(q.damage>prev)hits++;
   bolts=Math.max(bolts,m.bolts.length)
  }
  if(pick===1){assert.equal(bolts,arts.rain[0]);assert(hits)}
  if(pick===2){assert.equal(hits,arts.flight[0]);assert(p.x>385)}
  if(pick===4)assert.equal(hits,arts.finish[0]);
  assert(!p.attack)
 }
 const {p,tick}=duel(id,120);
 for(let i=0;i<13;i++)tick({special:true,y:1});
 tick({guard:true,special:true});assert(!p.attack);
}
assert.equal(commands.size,20);
console.log('PASS 20 directional choices, multihit counts, rain projectiles, cancel and recovery');
{
 const {p,q,tick}=duel(37,86,3);
 let crossed=false;
 for(let j=0;j<80;j++){
  tick({special:!j,x:j?0:1,attack:j>2&&j<50});
  if(p.attack?.cross&&p.x>q.x&&p.face===-1)crossed=true
 }
 assert(crossed&&q.damage>26&&q.x<p.x)
}
{
 const {p,tick}=duel(38,170,3);
 for(let j=0;j<26;j++)tick({special:true,y:j<10?1:0,x:j<10?0:1});
 for(let j=0;j<15;j++)tick();
 assert(p.gate&&p.x>395);
 tick({guard:true});assert(p.attack.recall);assert.equal(p.x,320);assert(!p.gate)
}
{
 const {p,q,tick}=duel(39,240,3);
 for(let j=0;j<33;j++)tick({special:!j});
 assert(q.sealed&&p.thread);
 tick({special:true});assert.equal(p.attack.label,'糸渡り');assert(!p.thread);
 for(let i=0;i<20;i++)tick();
 assert(p.x>500&&q.damage>14)
}
{
 const {p,q,tick}=duel(40,10,3);
 for(let j=0;j<26;j++)tick({jump:j<10});
 p.jumps=1;
 for(let j=0;j<12;j++)tick({attack:!j,y:1});
 assert(p.vy<0&&q.damage===11);assert.equal(p.jumps,2)
}
{
 const {p,q,tick,m}=duel(41,255,37);
 let stored=0,returned=0;
 for(let j=0;j<116;j++){
  tick(j>=18&&j<59?{y:1,special:true}:{},{special:!j});
  stored=Math.max(stored,p.suns||0);
  returned=Math.max(returned,m.bolts.filter(b=>b.a.returnedSun).length)
 }
 assert(stored>0&&stored<=3);assert.equal(p.suns,0);assert.equal(returned,stored);
 assert.equal(p.damage,0);assert(q.damage>=7)
}
console.log('PASS reverse bite, void recall, needle pursuit, crane rebound and eclipse absorption');
const names=new Set();
for(let id=36;id<=41;id++)for(const edict of [1,2,3]){
 const {p,q,tick,m}=duel(id,edict===2?190:48);
 tick({edict});assert(!p.attack);
 if(edict===2)p.royalCharge=160;else p.powerMeter=100;
 tick({edict:7});assert(!p.attack);
 p.damage=54;
 const base=p.y;
 tick({edict});
 assert.equal(p.attack.edict,edict);
 names.add(p.attack.label);
 assert.equal(p.powerMeter,0);assert.equal(p.royalCharge,0);
 let bolts=0,ascended=false;
 for(let t=0;t<82;t++){
  tick();bolts=Math.max(bolts,m.bolts.length);
  if(p.y<base-50&&p.inv>0)ascended=true
 }
 if(edict===3){assert(ascended);assert.equal(p.damage,39)}
 if(edict===2)assert.equal(bolts,5);
 assert(q.damage>0,'Missed '+[id,edict])
}
assert.equal(names.size,18);
console.log('PASS 18 awakening buttons, meter gating, charge spending, projectile rain, heal and ascent');
