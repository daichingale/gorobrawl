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
  const {name,kind,params}=arts[pick-1];p.damage=48;
  tick();assert(p.attack.label.endsWith(name));
  if(kind==='blink')assert(p.x>q.x&&p.face===-1);
  if(kind==='twin')assert(p.echo?.life>350);
  if(kind==='orbit')assert(p.orbit>100);
  commands.add(p.attack.label);
  let bolts=0,hits=0;
  for(let i=0;i<100;i++){
   const prev=q.damage;tick();if(q.damage>prev)hits++;
   bolts=Math.max(bolts,m.bolts.length)
  }
  if(kind==='rain'){assert.equal(bolts,params[0]);assert(hits)}
  if(kind==='fly'){assert.equal(hits,params[0]);assert(p.x>385)}
  if(kind==='finish')assert.equal(hits,params[0]);
  if(kind==='mend')assert.equal(p.damage,23);
  if(kind==='bite')assert.equal(p.damage,30);
  if(['pin','blink','gravity','orbit'].includes(kind))assert(hits>0);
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
 p.powerMeter=100;p.royalCharge=160;
 tick({edict});assert(!p.attack);
 p.drawCharge=160;
 tick({edict:7});assert(!p.attack);
 p.damage=54;
 const base=p.y;
 tick({edict});
 assert.equal(p.attack.edict,edict);
 names.add(p.attack.label);
 assert.equal(p.powerMeter,100);assert.equal(p.drawCharge,0);
 let bolts=0,peak=0,seal=0;
 for(let t=0;t<160;t++){
  tick({},id===39&&edict===3&&t===4?{attack:true}:{});
  bolts=Math.max(bolts,m.bolts.length);peak=Math.max(peak,base-p.y);seal=Math.max(seal,q.sealed||0)
 }
 assert.equal(p.lives,3);assert(p.stats.damage>0,'Missed '+[id,edict]);
 switch(id){
 case 36:
  if(edict===2){assert.equal(bolts,1);assert.equal(p.stats.hits,2)}
  if(edict===3){assert(peak>50);assert.equal(p.damage,39)}
  break;
 case 37:
  if(edict===1){assert.equal(p.stats.hits,5);assert.equal(p.damage,34)}
  if(edict===2)assert(p.x>520);
  if(edict===3)assert(p.fury>0);
  break;
 case 38:
  if(edict===1)assert(p.x>368);
  if(edict===2){assert.equal(bolts,2);assert.equal(p.stats.hits,2)}
  if(edict===3)assert.equal(seal,72);
  break;
 case 39:
  if(edict===1)assert.equal(p.stats.damage,19);
  if(edict===2)assert.equal(seal,51);
  if(edict===3){assert.equal(p.damage,32);assert.equal(seal,36)}
  break;
 case 40:
  if(edict===1)assert.equal(p.stats.hits,5);
  if(edict===2)assert.equal(bolts,7);
  if(edict===3)assert(peak>40&&p.x<320);
  break;
 case 41:
  if(edict===2)assert.equal(bolts,5);
  assert.equal(p.heavyBank,p.stats.hits);
  if(edict===3)assert.equal(p.heavyBank,6);
  break
 }
}
assert.equal(names.size,18);
console.log('PASS 18 distinct awakening skills, command gating and confirmed hits');

function run(tick,n,i={},o={}){while(n-->0)tick(i,o)}
function equip(tick,blade){
 run(tick,18,{y:1,special:true});
 run(tick,2,{special:true,...[{y:-1},{x:1},{y:1},{x:-1}][blade-1]});tick()
}
{
 const {p,tick}=duel(36,43);
 equip(tick,1);assert(!p.drawCharge);
 run(tick,7,{attack:true});assert.equal(p.stats.hits,2);assert.equal(p.firstBlade,1);assert(!p.drawCharge);
 run(tick,21);equip(tick,2);run(tick,8,{attack:true});
 assert(p.drawCharge>0);assert.equal(p.heavyBank,5)
}
{
 const {p,tick}=duel(36,97);
 equip(tick,3);tick({special:true});run(tick,21);assert(!p.firstBlade)
}
for(let blade=1;blade<=4;blade++){
 const {p,tick,q}=duel(36,45);
 equip(tick,blade);p.drawCharge=380;tick({edict:1});
 assert.equal(p.attack.label,['雷迅閃','煉獄斬','絶零界','嵐天翼'][blade-1]);
 run(tick,28);assert(q.damage>0,'skill '+blade)
}
{
 const {p,tick}=duel(36,360);equip(tick,2);
 for(let j=4;j>=0;j--){
  tick({heavy:true});assert(p.attack.finisher);assert.equal(p.attack.charge,100);
  assert.equal(p.heavyBank,j);run(tick,65)
 }
 tick({heavy:true});assert(!p.attack.finisher)
}
{
 const {p,tick}=duel(36,330);equip(tick,4);
 for(let j=0;j<10;j++){
  p.y=258;p.ground=false;p.jumps=0;p.vy=1;
  tick({jump:true});assert(p.vy<0);tick()
 }
}
{
 const {p,q,tick}=duel(36,42);equip(tick,3);p.damage=35;
 run(tick,24,{attack:true});assert(p.damage<=23&&q.damage>12)
}
{
 const {p,tick}=duel(37,43);
 tick({grab:true});run(tick,16);assert(p.hold&&p.fury&&p.drawCharge)
}
{
 const {p,tick}=duel(37,43);p.fury=480;
 run(tick,105,{attack:true});assert(p.stats.hits>=18)
}
{
 const {p,tick}=duel(38,43);
 tick({guard:true,x:1});assert.equal(p.vowCount,1);
 run(tick,36);tick({jump:true});run(tick,3);tick({guard:true,x:-1});
 assert(p.drawCharge&&!p.ground)
}
{
 const {p,tick}=duel(38,380);tick({guard:true,x:-1});assert(!p.vowCount)
}
{
 const {p,tick}=duel(39,43);p.damage=40;
 tick({}, {attack:true});run(tick,11,{guard:true});assert(p.drawCharge&&p.damage===28)
}
{
 const {p,tick}=duel(40,190);
 for(let i=0;i<7&&!p.soar;i++){tick({jump:true});run(tick,44)}
 assert(p.soar&&p.drawCharge)
}
{
 const {p,tick}=duel(41,200);run(tick,898);assert(!p.drawCharge);
 tick();assert(p.drawCharge);assert.equal(p.heavyBank,5)
}
console.log('PASS separate awakening conditions, sword skills, multihit frenzy, mixed dodges, infinite jumps, frost healing, five charged attacks')

for(const edict of [1,2,3]){
 const {p,q,tick}=duel(41,edict===2?190:48);
 run(tick,899);tick({edict});run(tick,165);
 assert.equal(p.heavyBank,5+p.stats.hits);
 assert(p.heavyBank>5);assert(q.damage>0);
 if(edict===1)assert.equal(p.stats.damage,34);
 if(edict===2)assert(p.heavyBank>=7);
 if(edict===3)assert.equal(p.heavyBank,11);
 const saved=p.heavyBank;
 p.vowCount=899;tick();assert.equal(p.heavyBank,saved);
 tick({heavy:true});assert.equal(p.heavyBank,saved-1);assert.equal(p.attack.charge,100);
 run(tick,65);p.heavyBank=2;p.vowCount=899;tick();assert.equal(p.heavyBank,5)
}
for(const edict of [1,2,3]){
 const {p,q,tick}=duel(41,47);
 p.heavyBank=5;p.drawCharge=160;
 run(tick,6,{}, {guard:true});tick({edict},{guard:true});
 run(tick,160,{}, {guard:true});assert.equal(q.damage,0);assert.equal(p.heavyBank,5);
 assert(q.stats.blocks>0)
}
{
 const {p,tick}=duel(41,350);p.heavyBank=8;p.drawCharge=160;
 tick({edict:1});run(tick,50);assert.equal(p.heavyBank,8)
}
{
 const {p,tick}=duel(41,47);p.heavyBank=8;
 tick({attack:true});run(tick,28);assert(p.stats.hits);assert.equal(p.heavyBank,8)
}
{
 const {p,q,tick}=duel(41,45);p.drawCharge=160;p.heavyBank=14;
 tick({edict:1});run(tick,20);assert.equal(q.damage,44);assert.equal(p.heavyBank,15)
}
{
 const {p,q,tick}=duel(39,45);p.drawCharge=160;q.damage=110;
 tick({edict:1});run(tick,14);assert.equal(p.stats.damage,38)
}
{
 const {p,tick}=duel(39,45);p.drawCharge=160;p.damage=62;
 tick({edict:3});run(tick,60);assert.equal(p.damage,62)
}
{
 const {p,q,tick}=duel(38,110);p.drawCharge=160;q.hpBoss=true;
 tick({edict:3});run(tick,12);assert.equal(q.damage,26);assert(!q.sealed)
}
console.log('PASS uncapped Seraph reserves, refill floor, misses, blocks, execution, counter and boss variants')
{
 const {p,tick}=duel(41,300);p.drawCharge=160;p.heavyBank=9;
 tick({edict:3});run(tick,11);tick({heavy:true});
 assert(p.genesis>0&&p.attack?.banked);assert.equal(p.heavyBank,8);
 p.dead=1;tick();assert.equal(p.heavyBank,0);assert.equal(p.genesis,0)
}
{
 const {p,q,tick}=duel(38,86);p.drawCharge=160;
 q.ground=false;q.groundOn=null;q.y=230;
 tick({edict:1});run(tick,5);assert.equal(q.launch.profile,'spike');assert(q.vy>0)
}
console.log('PASS free actions during Genesis, stock reset and airborne void strike')
