import * as Core from '../src/engine.mjs';

import assert from 'node:assert/strict';
import {createExpeditionKernel} from '../src/expedition.mjs';
const K=createExpeditionKernel(Core);
const party=[{id:'a',fighter:0}];
assert.equal(K.foes.length,52);
assert.equal(new Set(K.foes.map(f=>f[1])).size,52);
for(let i=0;i<52;i++){const f=K.foes[i];assert(f[2].includes(f[1]));const s=K.make([{id:'a',fighter:i}]);assert.equal(s.boss.name,f[1]);assert(K.make([{id:'a',fighter:i}],'story',1).boss.name.startsWith(i<36||i>=39?K.king:'天縫の女神・アウレリア'))}
const normal=K.make(party,'story',1,false),hard=K.make(party,'story',1,true);
assert.equal(hard.boss.hp,4.5*normal.boss.hp);
for(const s of [normal,hard]){
 s.intro=0;s.boss.cd=1;K.step(s);assert(s.boss.attack)
}
assert(hard.boss.attack.t<normal.boss.attack.t);
const s=K.make(party,'story',1,true),hps=[];
for(let i=0;i<3;i++){
 assert.equal(s.form,i);assert.equal(s.status,'running');assert(!s.boss.stock);
 hps.push(s.boss.maxHp);s.boss.hp=0;s.intro=0;s.players[0].damage=38;s.players[0].lives=2;K.step(s);
 assert.equal(s.players[0].lives,2);assert.equal(s.players[0].damage,38)
}
assert.equal(s.status,'won');assert(hps[0]<hps[1]&&hps[1]<hps[2]);
const personal=K.make(party);personal.intro=0;
for(let left=2;left>=0;left--){
 const q=personal.pairs.a.players[1];q.dead=0;q.y=710;q.ground=false;
 K.step(personal);assert.equal(personal.boss.lives,left)
}
assert.equal(personal.status,'won');
const four=K.make(Array.from({length:4},(_,i)=>({id:String(i),fighter:i})),'raid',0,true);
assert.equal(four.players.length,4);assert(four.boss.hp>K.make(party,'raid',0,true).boss.hp);
four.intro=0;const [a,b]=four.players;const ax=a.x,bx=b.x;K.step(four,{'0':{x:1},'1':{x:-1}});assert(a.x>ax&&b.x<bx);
a.x=four.boss.x-65;const hp=four.boss.hp;for(let i=0;i<20;i++)K.step(four,{'0':{attack:i===0}});assert(four.boss.hp<hp);
four.freeze=0;a.damage=150;a.y=710;a.ground=false;K.step(four);assert.equal(a.lives,2);assert.equal(b.lives,3);
for(let i=0;i<110;i++)K.step(four);
assert.equal(a.damage,0);assert.equal(a.dead,0);assert(a.inv>0);
const contact=K.make(party,'raid');contact.intro=0;contact.boss.cd=1;const p=contact.players[0];
K.step(contact);while(contact.boss.attack.t)K.step(contact);assert.equal(p.damage,0);
for(let i=0;i<30&&!p.damage;i++)K.step(contact);
assert(p.damage>0);assert(contact.freeze>=7);const x=p.x;
while(contact.freeze){K.step(contact);assert.equal(p.x,x)}K.step(contact);assert.notEqual(p.x,x);
for(const p of four.players){p.down=true;p.lives=0}K.step(four);assert.equal(four.status,'lost');
for(let i=0;i<52;i++){
 const st=K.make([{id:'a',fighter:i}]);st.intro=0;assert(st.boss.stock);
 for(let j=0;j<510;j++)K.step(st,{a:{special:j%60<16,x:j%120<65?1:0,jump:j%53===1}});
 assert(Number.isFinite(st.players[0].x));assert(Number.isFinite(st.boss.x))
}
console.log('PASS 52 story duels, three king HP forms, raid stocks, respawn, shared HP, contact and hit stop');
for(const [id,damage] of [[4,15],[28,18],[29,10],[22,12]]){
 const st=K.make([{id:'a',fighter:id}],'raid');st.intro=0;st.players[0].x=st.boss.x-99;
 const hp=st.boss.hp;
 for(let t=0;t<40;t++)K.step(st,{a:{special:t===2,x:t===2&&id!==22?1:0}});
 assert.equal(hp-st.boss.hp,damage);assert(!st.players[0].hold)
}
console.log('PASS unthrowable raid targets receive finisher damage once');
const group=Array.from({length:4},(_,fighter)=>({id:'r'+fighter,fighter}));
function raidAt(form,difficult=false){
 const st=K.make(group,'raid',0,difficult);
 for(let i=0;i<form;i++){
  st.intro=0;st.boss.hp=0;K.step(st);assert.equal(st.status,'running');
  if(st.tower){
   st.tower.scroll=st.tower.summit;
   Object.assign(st.players[0],{x:480,y:206,vy:3,ground:false});
   K.step(st);assert.equal(st.form,3)
  }
 }
 st.intro=0;return st
}
const seen=new Set();
for(let form=0;form<4;form++){
 const st=raidAt(form),b=st.boss;
 assert.equal(b.name,K.raidBosses[form].name);
 const history=[];
 for(let serial=0;serial<68;serial++){
  b.cd=1;b.attack=null;b.hp=b.maxHp*(serial<10?1:serial<24?.6:.32);
  if(serial===24){K.step(st);assert.equal(b.roarAt,st.frame);assert.equal(b.phase,3);b.cd=1}
  K.step(st);
  const attack=b.attack,type=attack.type;
  assert.equal(attack.target,group[serial%4].id);
  assert(!history.slice(-2).includes(type));history.push(type);
  assert(K.raidBosses[form].moves.includes(type));
  if(serial<10)assert.notEqual(type,K.raidBosses[form].moves[4]);
  const packet=JSON.parse(JSON.stringify(K.snapshot(st))).boss.attack;
  if(attack.pattern){
   assert(!packet.shots&&!packet.points);K.hydrateRaid(packet);
   assert.deepEqual(packet.shots,attack.shots);
   if(serial===24)assert(attack.refuge);
  }
  if(seen.has(type))continue;
  seen.add(type);
  const run=structuredClone(st),action=run.boss.attack;
  while(action.t>0)K.step(run);
  assert(!action.points.length);assert(run.players.every(p=>p.damage===0));
  let active=0;
  for(let i=1;i<=action.len;i++){
   const expected=K.sampleRoyal(run.boss,action,i);
   run.freeze=0;K.step(run);
   assert.deepEqual(action.points,expected.points);
   if(action.pattern){
    packet.age=i;K.hydrateRaid(packet);assert.deepEqual(packet.points,action.points);
    if(action.refuge)assert(action.points.every(([x,y,r])=>Math.abs(x-action.refuge)>=r+83))
   }
   assert(action.points.flat().every(Number.isFinite));active+=action.points.length;
   assert.equal(run.boss.x,expected.x);assert.equal(run.boss.y,expected.y)
  }
  assert(active>0)
 }
 assert(K.raidBosses[form].moves.every(id=>history.includes(id)))
}
assert.equal(seen.size,60);
for(const difficult of [false,true]){
 const run=raidAt(2,difficult);run.boss.hp=0;K.step(run);
 assert(run.tower);assert.equal(run.status,'running');
 const hero=run.players[0],fallen=run.players[1];fallen.y=560;fallen.ground=false;
 K.step(run);assert.equal(fallen.lives,2);assert(fallen.dead);
 let target=1;
 for(let i=0;i<2500&&run.tower&&run.status==='running';i++){
  if(hero.ground)target=hero.stepId+1;
  const floor=run.tower.platforms.find(v=>v.i===target);
  const delta=floor?floor.x+floor.w/2-hero.x:0;
  const jump=!!(hero.ground&&floor&&floor.y>=90&&i>=62);
  const dead=fallen.dead;
  K.step(run,{r0:{jump,x:!hero.ground||jump?Math.max(-1,Math.min(1,delta/20)):0}});
  if(dead===1){
   assert(fallen.ground&&fallen.y>150&&fallen.y<440);
   assert(run.tower.platforms.some(pl=>pl.y===fallen.y&&fallen.x===pl.x+pl.w/2))
  }
 }
 assert.equal(run.status,'running');assert.equal(run.form,3);assert.equal(run.summit.winner,hero.id);
 assert.equal(run.intro,672);assert(run.players.every(p=>p.lives===3&&p.damage===0));
 const time=run.remaining;
 for(let i=0;i<672;i++)K.step(run,{r0:{attack:true,x:1}});
 assert.equal(run.remaining,time);assert(!run.boss.attack);assert.equal(run.intro,0);
 run.boss.hp=0;K.step(run);assert.equal(run.status,'won');assert(!run.tower);
 assert.equal(hero.lives,3);assert.equal(hero.stepId,20);
 assert.equal(fallen.lives,0)
}
// Check real light/heavy contact, including a player disconnecting mid-cast.
function detonate(zone,positions){
 const st=raidAt(zone==='stack'?1:0),b=st.boss;
 for(let i=0;i<20;i++){
  b.cd=1;b.attack=null;K.step(st);
  if(b.attack.zone===zone)break
 }
 const a=b.attack;assert.equal(a.zone,zone);a.t=0;
 st.players.forEach((p,i)=>{
  if(i>=positions.length){p.down=true;p.disconnected=true;return}
  p.x=a.x+positions[i];p.inv=0
 });
 for(let i=0;i<12;i++){st.freeze=0;K.step(st)}
 return st.players.slice(0,positions.length).map(p=>p.damage>0)
}
assert.deepEqual(detonate('spread',[0,35,197,340]),[true,true,false,false]);
assert.deepEqual(detonate('stack',[0,20,120,305]),[false,false,true,true]);
assert.deepEqual(detonate('stack',[0,188]),[true,true]);
assert.deepEqual(detonate('stack',[0]),[false]);
assert.deepEqual(detonate('spread',[130]),[false]);
assert.deepEqual(detonate('spread',[0]),[true]);
console.log('PASS raid separation, shared wards, solo transition and disconnected teammates');
const stranded=raidAt(2);stranded.boss.hp=0;K.step(stranded);
for(let i=0;i<1800&&stranded.status==='running';i++)K.step(stranded);
assert.equal(stranded.status,'lost');assert(stranded.players.every(p=>p.lives===0));
for(const difficult of [true,false]){
 const st=K.make([{id:'a',fighter:4}],'raid',0,difficult),b=st.boss;
 st.intro=0;b.cd=1;K.step(st);assert(b.attack);
 b.poise=b.limit;K.step(st);
 assert.equal(K.snapshot(st).boss.stagger,difficult?64:94);
 assert.equal(b.poise,0);assert.equal(b.attack,null);
 st.freeze=0;st.players[0].x=b.x-99;
 const hp=b.hp;
 for(let t=0;t<40;t++)K.step(st,{a:{special:t===2,x:t===2?1:0}});
 assert(Math.abs(hp-b.hp-15*1.35)<.001);
 assert(!b.attack)
}
console.log('PASS raid target rotation, 60 telegraphs, two tower climbs, moving respawns, delayed hits, stagger and damage multiplier');
const groupRaid=K.make([{id:'three',fighter:11},{id:'two',fighter:18}],'raid');
groupRaid.players[0].relay=2;
const groupView=K.snapshot(groupRaid);
assert.equal(groupView.players[0].relay,2);
assert.ok(groupView.players[1].twin);

// Hold down before, during and after jumping, as on the touch stick.
function checkFloorJump(s){
 s.intro=0;s.boss.cd=300;
 const down=Object.fromEntries(s.players.map(p=>[p.id,{y:1}]));
 const jump=Object.fromEntries(s.players.map(p=>[p.id,{y:1,jump:true}]));
 for(let i=0;i<5;i++)K.step(s,down);
 for(const p of s.players)assert(p.ground);
 K.step(s,jump);
 for(const p of s.players){
  assert(p.vy<0&&p.y<388,s.encounter||s.kind);
  assert.equal(p.dropThrough,null)
 }
 for(let i=0;i<80;i++)K.step(s,down);
 for(const p of s.players){
  assert.equal(p.groundOn,s.pairs[p.id].stage.platforms[0]);
  assert.equal(p.lives,3)
 }
}
for(const fighter of [0,36]){
 const route=K.route(fighter);
 for(const stage of [3,6,7])checkFloorJump(K.battle({id:'solo',fighter},route[stage],'normal'))
}
const floorRaid=K.make(party,'raid');
K.join(floorRaid,{id:'late',fighter:41},1);
checkFloorJump(floorRaid);
console.log('PASS down+jump takes off and lands on the main floor at the gate, rival, both final bosses and raid');

for(let hero=0;hero<52;hero++){
 const road=K.route(hero,undefined,()=>.36);
 assert.deepEqual(road.map(r=>r.type),['duel','duel','horde','gate','pair','giant','rival','king']);
 for(const node of road){
  const s=K.battle({id:'size',fighter:hero},node,false);
  const floor=s.pairs.size.stage.platforms[0];
  assert.equal(floor.main,true,node.type);
  assert(node.type==='horde'?floor.w===750:floor.w<=540,node.type);
 }
 const ids=road.filter(r=>r.id!=null).map(r=>r.id);
 assert.equal(new Set(ids).size,5);assert(!ids.includes(hero));
 const player={id:'solo',fighter:hero};
 assert.equal(K.battle(player,road[6],false).boss.name,K.foes[hero][1]);
 assert.equal(K.battle(player,road[7],false).chapter,1);
 const gate=K.battle(player,road[3],false);
 for(let i=0;i<140;i++)K.step(gate);
 assert.ok(gate.boss.stock&&gate.boss.serial>0);
 const s=K.battle(player,road[0],false);
 const m=s.duel,[self,cpu]=m.players;
 const oldX=cpu.x;
 for(let i=0;i<245;i++)K.step(s);
 assert.ok(cpu.x!==oldX||cpu.attack);
 cpu.lives=1;cpu.x=1600;cpu.inv=0;cpu.dead=0;m.freeze=0;
 K.step(s);assert.equal(s.status,'won');
 const loss=K.battle(player,road[0],true);
 assert.equal(loss.level,4);loss.duel.count=0;
 Object.assign(loss.players[0],{x:-1200,lives:1,inv:0});K.step(loss);assert.equal(loss.status,'lost');
 const retry=K.battle(player,road[0],true);
 assert.equal(retry.duel.players[1].type,cpu.type);
 assert.equal(retry.duel.s.stage,m.s.stage);assert.equal(retry.players[0].lives,3);
 assert.deepEqual(road.filter(r=>r.id!=null).map(r=>r.level),[1,1,1,2,2]);
 for(const node of road){
  const next=K.battle(player,node,false,2);
  assert.equal(next.players[0].lives,2);
  assert.equal(next.players[0].damage,0);
  if(next.duel){
   assert.equal(next.duel.players[1].lives,1);
   assert.equal(next.boss.maxLives,({horde:20,pair:2})[node.type]||1);
   assert.equal(next.level,node.level)
  }else if(node.type!=='king')assert.equal(next.boss.lives,3)
 }
}
assert.deepEqual(K.route(0,[0,1,2,3,4,5],()=>0).filter(r=>r.id!=null).map(r=>r.id),[1,2,3,4,5]);
console.log('PASS 52 eight-stage story routes, gatekeeper, CPU motion, KO, defeat and retry');
// Every unlocked royal form remains playable, but none can be drawn
// as a regular opponent, horde, giant or ally even with the full roster.
for(const hero of [0,36,37,38,39,40,41,51]){
 for(const random of [()=>0,()=>.5,()=>.74,()=>.99999]){
  const road=K.route(hero,Core.FIGHTERS.map((_,i)=>i),random);
  for(const node of road){
   for(const id of [node.id,node.second,...(node.allies||[])].filter(Number.isInteger)){
    assert(!Core.FIGHTERS[id].regalia,'Royal form in regular route: '+id);
    assert.notEqual(id,hero)
   }
  }
  assert.equal(road[7].type,'king')
 }
}
const road=K.route(0,undefined,()=>0);
for(const i of [2,4,5]){
 const s=K.battle(party[0],road[i],false,2),m=s.duel;
 const allies=m.players.filter(p=>!p.team),enemies=m.players.filter(p=>p.team);
 assert.deepEqual([allies.length,enemies.length],i===2?[1,6]:i===4?[2,2]:[3,1]);
 assert(!m.friendly);
 const strike={kind:'attack',face:1,dmg:10,k:7,growth:.1,angle:-.4};
 if(i!==2)assert.equal(Core.applyHit(m,allies[0],allies[1],strike,{x:400,y:300}),false);
 m.count=0;
 for(let j=0;j<35;j++)K.step(s);
 assert(m.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
 let count=0;
 while(s.status==='running'&&count<21){
  m.freeze=0;
  for(const p of enemies)if(p.lives){
   Object.assign(p,{dead:0,inv:0,stun:1,x:1500,y:340,ledge:null});count++
  }
  K.step(s);
  assert.equal(s.boss.lives,s.boss.maxLives-count);
  if(s.status==='running')for(let j=0;j<25;j++)K.step(s)
 }
 assert.equal(count,s.boss.maxLives);assert.equal(s.status,'won');
}
console.log('PASS 20 opponents in six slots, 2v2 and giant 3v1 friendly fire and victory');
function launchSpeed(i){
 const m=K.battle(party[0],road[i],false,2).duel;
 const [hero,target]=m.players;
 target.inv=0;
 assert.equal(hero.lives,2);
 assert.equal(target.lives,1);
 if(i===2)assert(target.f.size<.7);
 if(i===5)assert(target.f.size>=2);
 assert(Core.applyHit(m,hero,target,{kind:'attack',dir:'side',face:1,dmg:10,k:7,growth:.1,angle:-.4},{x:400,y:300}));
 return Math.hypot(target.vx,target.vy)
}
const normalSpeed=launchSpeed(4);
assert(launchSpeed(2)>normalSpeed&&normalSpeed>launchSpeed(5));
console.log('PASS miniature and giant launch speeds relative to normal');
{
 const s=K.battle(party[0],road[2],false,3);
 assert.equal(K.score(s,3,0),null);
 s.status='won';s.frame=1801;s.remaining=60*90;
 Object.assign(s.players[0].stats,{damage:120,parries:1,maxCombo:5});
 const clear=K.score(s,3,0);
 assert.equal(clear.points,5000+2700+6000+3000+6000+1500+1000+4000);
 s.wounded=true;
 assert.equal(K.score(s,3,0).points,clear.points-6000);
 s.players[0].lives=2;
 assert.equal(K.score(s,3,0).points,clear.points-9000);
 s.status='lost';assert.equal(K.score(s,3,0),null);
 const king=K.battle(party[0],road[7],true,3);
 king.status='won';
 assert.equal(K.score(king,3,0).points-K.score(king,3,1).points,12000);
 console.log('PASS stage points, no damage, lost stock, defeat and retry bonus');
}
{
 const trial=K.battle(party[0],road[2],false,3),m=trial.duel;
 m.count=0;
 const [hero,enemy]=m.players;
 const base=K.battle(party[0],{...road[2],type:'duel'},false,3).duel.players[1];
 assert(enemy.f.speed<base.f.speed);
 const origin=m.players.map(p=>p.x);
 for(let i=0;i<45;i++)K.step(trial);
 assert(m.players.some(p=>p.team&&Math.abs(p.x-origin[p.i])>10));
 assert(m.players.every(p=>!p.attack));
 assert.equal(hero.damage,0);
 hero.inv=0;
 Core.applyHit(m,enemy,hero,{kind:'heavy',face:1,dir:'side',dmg:25,k:8,angle:-.4},{x:400,y:300});
 assert.equal(hero.damage,8);
 const simulated=createExpeditionKernel({...Core,step(match){match.players[0].damage++;match.frame++}});
 const wave=simulated.battle(party[0],road[2],false,3);
 simulated.step(wave);simulated.step(wave);
 assert(wave.players[0].inv>=40);
 assert(wave.duel.hordeRest-wave.duel.frame>=80);
 console.log('PASS horde patrol, opening grace, damage cap and escape window');
}
{
 const story=K.battle(party[0],road[7],false,3);
 for(const style of ['knight','beast','abyss']){
  story.intro=0;
  K.step(story);
  const b=story.boss;
  assert.equal(b.style,style);
  assert.equal(story.pairs.a.players[1].royalBody,style);
  b.attack={type:'dive',age:35,len:35,t:0,from:b.x,x:b.x,hit:[],points:[]};
  K.step(story);
  assert.equal(b.follow.type,'dive');
  assert.equal(b.y,388);
  for(let i=0;i<12;i++)K.step(story);
  assert.equal(b.follow,null);
  b.hp=0;K.step(story);
  if(style!=='abyss')assert.equal(story.fallen.x,b.x)
 }
 assert.equal(story.status,'won');
 console.log('PASS royal form changes, landing recovery and fixed gameplay plane')
}
{
 for(const hard of [false,true]){
  const king=road[7],player={id:'solo',fighter:2};
  let s=K.battle(player,king,hard,3);
  for(const form of [1,2]){
   s.intro=0;s.boss.hp=0;s.players[0].lives=3-form;s.players[0].damage=95;
   s.pairs.solo.bossBook.dealt=500*form;
   s.players[0].stats.parries=2;
   K.step(s);
   const save=s.royalSave;
   assert.equal(save.form,form);assert.equal(save.lives,3-form);
   s.pairs.solo.bossBook.dealt+=600;s.records.air=80;
   s.intro=0;s.remaining=1;K.step(s);
   assert.equal(s.status,'lost');assert.equal(K.score(s,3,1),null);
   for(let retry=0;retry<2;retry++){
    s=K.retryKing(player,king,hard,s.royalSave);
    assert.equal(s.form,form);assert.equal(s.players[0].damage,0);
    assert.equal(s.players[0].lives,3);assert.equal(s.boss.hp,K.forms[form][2]*(hard?4.5:1));
    assert.equal(s.pairs.solo.bossBook.dealt,500*form);
    assert.equal(s.pairs.solo.bossBook.parries,form*2);assert.equal(s.records.air,0);
    assert.equal(s.frame,save.frame);assert.equal(s.royalSave,save)
   }
  }
  s.intro=0;s.boss.hp=0;K.step(s);
  const result=K.score(s,3,2);
  assert.equal(result.base[2][1],50000);
  assert(!result.bonus.some(([k])=>/再挑戦なし|ノーミス|無傷/.test(k)));
  assert(result.bonus.some(([k])=>k.includes('明鏡止水')))
 }
 console.log('PASS phase II and III retry, full HP, three fresh stocks and no repeated scoring');
}
{
 const s=K.battle(party[0],road[7],false);
 s.status='won';s.remaining=200;s.records={first:true,air:6,blocks:5,hits:21,peak:180,breakaway:true};
 Object.assign(s.pairs.a.bossBook,{breaks:3,bonus:250,exposed:true});
 const r=K.score(s,3,1);
 for(const name of ['先手必勝','空の支配者','鉄壁','怒涛の攻勢','王冠砕き','好機を逃さず','王を討つ一閃'])assert(r.bonus.some(([k])=>k.startsWith(name)));
 assert.equal(r.points,[...r.base,...r.bonus].reduce((t,[,value])=>t+value,0));
 console.log('PASS special bonuses and total')
}

{
 assert.deepEqual(K.forms.map(f=>f[2]),[300,420,600]);
 const seen=new Set();
 for(let form=0;form<3;form++){
  const s=K.make(party,'story',1,false);
  for(let j=0;j<form;j++){s.intro=0;s.boss.hp=0;K.step(s)}
  s.intro=0;
  for(let j=0;j<2650;j++){
   s.players[0].inv=300;K.step(s);
   const b=s.boss,a=b.attack;
   if(!a||!K.techniques[a.type]||!a.age)continue;
   assert.deepEqual(a.points,K.royalPath(a,b.face,a.age));
   for(const [x,y,r] of a.points){
    assert(Number.isFinite(x+y)&&r>0);
    if(x>=0&&x<=960&&y>=0&&y<=388)seen.add(a.type)
   }
  }
 }
 assert.equal(seen.size,12);
 console.log('PASS 12 royal techniques and matching telegraphs across all three forms')
}

{
 const player={id:'easy',fighter:0};
 for(let fighter=0;fighter<52;fighter++){
  const route=K.route(fighter,undefined,()=>.42);
  for(const node of route){
   const s=K.battle({...player,fighter},node,'easy',1);
   assert.equal(s.easy,true);assert.equal(s.hard,false);
   assert.equal(s.players[0].lives,3);
   if(s.duel)assert.equal(s.level,1);
   if(s.duel?.rule)for(const p of s.duel.players.filter(p=>p.team===1))assert.equal(p.level,1);
   if(['gate','rival'].includes(node.type)){
    assert.equal(s.boss.lives,1);assert.equal(s.boss.maxLives,1);
    assert.equal(s.pairs.easy.players[1].lives,1)
   }
  }
 }
 const king=road[7];
 for(const [mode,hp] of [['hard',300],[false,300],['abyss',1350],[true,1350]]){
  const s=K.battle(player,king,mode,1);
  assert.equal(s.boss.hp,hp);assert.equal(s.players[0].lives,1);
  assert.equal(s.easy,false)
 }
 // Hard keeps the original route levels, including recovery on both sides.
 for(const side of [-1,1]){
  const duel=K.battle(player,road[0],'hard'),m=duel.duel,q=m.players[1],pl=m.stage.platforms[0];
  assert.equal(duel.level,road[0].level);
  m.count=0;
  Object.assign(q,{x:side<0?pl.x-90:pl.x+pl.w+90,y:pl.y+24,vy:3,jumps:0,ground:false,groundOn:null,coyote:0});
  K.step(duel);
  assert.equal(q.attack?.kind,'special');assert.equal(q.attack.dir,'up')
 }
 const normalKing=K.battle(player,king,'normal',1);
 assert.equal(normalKing.boss.hp,180);assert.equal(normalKing.players[0].lives,3);
 assert.equal(K.make([player],'raid',0,'hard').boss.hp,K.raidHealth(1,true));
 const raid=K.make([player],'raid',0,'easy');
 assert.equal(raid.easy,false);assert.equal(raid.boss.hp,K.raidHealth(1,false));
 let s=K.battle(player,king,'easy',1);
 for(const [i,hp] of [105,147,210].entries()){
  assert.equal(s.form,i);assert.equal(s.boss.maxHp,hp);assert.equal(s.boss.hp,hp);
  assert.equal(s.boss.limit,64);assert.equal(s.players[0].damage,0);
  assert.equal(s.players[0].lives,3);
  s.intro=0;s.boss.hp=0;s.players[0].lives=i===0?1:3;s.players[0].damage=i===0?110:0;
  K.step(s);
  if(i<2){
   assert.equal(s.players[0].lives,3);assert.equal(s.players[0].damage,0);
   assert.equal(s.royalSave.lives,3);
   s=K.retryKing(player,king,'easy',s.royalSave)
  }
 }
 assert.equal(s.status,'won');
 assert.ok(!K.score(s,3,2).bonus.some(([name])=>/ノーミス|無傷|難しい/.test(name)));
 function firstAttack(mode){
  let strike;
  const engine=createExpeditionKernel({...Core,applyHit(m,q,p,a){strike=a;return true}});
  const s=engine.battle(player,king,mode);
  s.intro=0;
  for(let i=0;i<100&&!s.boss.attack;i++)engine.step(s);
  const lead=s.boss.attack.total;
  for(let i=0;i<220&&s.boss.attack;i++)engine.step(s);
  assert.ok(strike);return {lead,strike,rest:s.boss.cd}
 }
 const normal=firstAttack('hard'),easy=firstAttack('normal'),beginner=firstAttack('easy');
 assert.equal(beginner.lead,easy.lead+24);assert.equal(beginner.rest,112);
 assert.ok(beginner.strike.dmg<easy.strike.dmg&&beginner.strike.k<easy.strike.k);
 assert.equal(easy.lead,normal.lead+30);assert.equal(easy.rest,72);
 assert.equal(easy.strike.dmg,normal.strike.dmg*.65);
 assert.ok(easy.strike.k<normal.strike.k&&easy.strike.growth<normal.strike.growth);
 console.log('PASS four story tiers for 52 fighters, full refresh, phase retries, scoring, attack timing and raid isolation')
}

{
 const moves=new Set(),title='天縫の女神・アウレリア';
 assert.equal(K.route(0)[7].name,K.king);
 for(const fighter of [36,37,38]){
  const me={id:'a',fighter},route=K.route(fighter),node=route[7];
  assert.equal(node.name,title);
  assert.equal(K.battle(me,route[6],'normal').boss.name,K.foes[fighter][1]);
  assert.equal(K.make([me],'raid',1).boss.name,K.raidBosses[0].name);
  for(const mode of ['normal','easy','hard']){
   const s=K.battle(me,node,mode);
   for(let form=0;form<3;form++){
    const b=s.boss;
    assert(b.loom&&b.name===title+' / '+K.lastEnemy(fighter).forms[form][0]);
    if(form){
     const retry=K.retryKing(me,node,mode,{...s.royalSave,lives:1});
     assert.equal(retry.players[0].lives,3);assert.equal(retry.players[0].damage,0);
     assert.equal(retry.boss.name,b.name);assert.equal(retry.boss.hp,b.maxHp)
    }
    s.intro=0;s.freeze=0;b.cd=1;s.players[0].inv=4000;
    const seen=new Set();
    for(let j=0;j<2200&&seen.size<3;j++){
     K.step(s);const a=b.attack;
     if(a?.age){
      assert.deepEqual(a.points,K.royalPath(a,b.face,a.age));
      for(const pt of a.points)assert(pt.every(Number.isFinite));
      if(!a.shots&&a.age===a.len){moves.add(a.type);seen.add(a.type)}
     }
    }
    assert.equal(seen.size,3);
    b.hp=0;s.freeze=0;K.step(s)
   }
   assert.equal(s.status,'won')
  }
 }
 assert.equal(moves.size,9);
 const s=K.make([{id:'a',fighter:36}],'story',1),b=s.boss,p=s.players[0];
 s.intro=0;b.cd=1;K.step(s);
 assert.equal(b.attack.type,'thread');
 for(let j=0;j<100&&!b.stagger;j++){
  const a=b.attack;
  const guard=a.t===0&&K.royalPath(a,b.face,a.age+1).some(([x,y,r])=>Math.hypot(p.x-x,p.y-27-y)<r+18);
  K.step(s,{a:{guard}})
 }
 assert(b.stagger&&b.cut&&!b.attack&&p.royalCharge===180&&p.damage===0);
 console.log('PASS Aurelia story branches, nine moves, thread parry, all difficulties, checkpoints and raid isolation')
}
