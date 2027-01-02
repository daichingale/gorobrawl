import assert from 'node:assert/strict';
import * as E from '../src/engine.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
import {createBarrage} from '../scripts/barrage.mjs';
const K=createExpeditionKernel(E),all=new Set(),finals=new Set();
function battle(i,form=-1,difficulty='normal',kernel=K){
 const s=kernel.battle({id:'p',fighter:i},{type:form<0?'rival':'king'},difficulty);
 for(let j=0;j<form;j++){s.intro=s.freeze=s.boss.hp=0;kernel.step(s)}
 s.intro=s.freeze=0;
 s.boss.cd=1;
 return s
}
function begin(s,serial){
 if(s.boss.stock)Object.assign(s.pairs.p.players[1],{ground:true,y:388,vy:0});
 s.boss.serial=serial;s.boss.cd=1;s.boss.attack=null;s.freeze=0;
 K.step(s);return s.boss.attack
}
for(let i=0;i<52;i++){
 const s=battle(i),pool=K.repertoire(s.boss,0);
 assert.equal(new Set(pool).size,3);
 for(const id of pool)all.add(id);
 for(let j=0;j<3;j++)assert.equal(begin(s,1+2*j).volley,pool[j]);
}
for(const i of [0,36])for(let form=0;form<3;form++){
 const s=battle(i,form);
 for(let j=0;j<4;j++)finals.add(begin(s,j*2+1).volley)
}
assert.equal(all.size,24);assert.deepEqual(all,finals);
assert.equal(K.volleys.length,27);
console.log('PASS 52 rival repertoires and 6 royal forms, 24 regular attacks');
let depth=0;
const grad={addColorStop(){}};
const c=new Proxy({save(){depth++},restore(){depth--},createRadialGradient:()=>grad,createLinearGradient:()=>grad},
 {get:(o,k)=>o[k]??((...args)=>{for(const a of args)if(typeof a==='number')assert(Number.isFinite(a),k)})});
for(const dir of [-1,1]){
 const fx=createBarrage(K,{matches:dir<0});
 for(let i=0;i<27;i++){
  const a=K.barrage(i,dir===1?726:234,dir,550,'wave',60);
  let live=false;
  for(let frame=-60;frame<=a.len;frame++){
   a.t=Math.max(0,-frame);a.age=Math.max(0,frame);
   a.points=K.royalPath(a,dir,a.age);
   assert.deepEqual(a.points,K.sampleRoyal({face:dir},a,a.age).points);
   for(const [x,y,r,n] of a.points){
    assert(a.shots[n]&&Number.isFinite(x+y)&&r>0);
    if(x>=210&&x<=750&&Math.abs(y-361)<r+18)live=true;
    if(a.refuge){
     const sx=i===25?x:a.refuge,sy=i===25?276:361;
     assert(Math.hypot(x-sx,y-sy)>r+18,'unsafe refuge: '+i)
    }
   }
   fx.behind(c,a,frame);fx.front(c,a,frame);assert.equal(depth,0)
  }
  assert(live,'no ground threat '+i)
 }
}
console.log('PASS every tick, both directions, 27 paths, refuge clearance and fallback rendering');
for(const [i,form,id] of [[0,-1,24],[1,-1,25],[2,-1,26],[0,2,24],[36,2,26]]){
 const s=battle(i,form),b=s.boss,p=s.players[0],q=s.pairs.p.players[1];
 p.inv=9999;
 if(form<0)q.lives=b.lives=1;else b.hp=b.maxHp*.5;
 assert(!begin(s,3).refuge);
 s.frame=725;const a=begin(s,3);assert.equal(a.volley,id);
 let unavailable=0,ticks=0;
 while(b.attack&&ticks++<230){
  K.step(s);
  if(q.inv>0)unavailable++
 }
 assert(!b.attack);assert(unavailable>0&&unavailable<=45);
 assert.equal(q.inv,0);assert.equal(b.recover,78);
 for(let n=0;n<78;n++){
  K.step(s);assert(!b.attack);assert.equal(q.inv,0);assert(Math.abs(q.y-388)<2)
 }
 for(let n=5;n<40;n+=2)assert(!begin(s,n).refuge);
 console.log('PASS finale',i,form,'invulnerable ticks',unavailable,'opening',78)
}
for(const [i,form,serial] of [[0,-1,3],[0,0,1],[36,1,1],[0,2,1]]){
 const s=battle(i,form),q=s.pairs.p.players[1],a=begin(s,serial);
 assert(a.height);s.players[0].inv=999;
 for(let j=0;j<40;j++)K.step(s);
 assert(s.boss.y<325&&Math.abs(q.y-s.boss.y)<3);assert.equal(q.inv,0);
 const before=q.damage;
 assert(E.applyHit(s.pairs.p,s.players[0],q,{kind:'attack',dmg:8,k:2,face:1,angle:-.3},{x:q.x,y:q.y-24}));
 assert(q.damage>before)
}
console.log('PASS airborne rivals and both royals remain hittable');
function trial(id,{guard=false,parry=false,mode='hard'}={}){
 const s=battle(0,0,mode),p=s.players[0],b=s.boss;
 const a=b.attack=K.barrage(id,480,-1,b.x,'lance',0);
 p.x=id===21?410:480;p.inv=0;p.shield=100;
 if(guard&&!parry){p.guard=true;p.guardAge=8}
 for(let j=0;j<a.len+80&&b.attack;j++){
  const contact=K.royalPath(a,b.face,a.age+1).some(([x,y,r])=>Math.hypot(p.x-x,p.y-27-y)<r+18);
  K.step(s,{p:{guard:guard&&(!parry||contact)}});
  if(id!==16&&(p.stats.blocks||p.stats.parries||p.damage))break
 }
 return {damage:p.damage,shield:p.shield,velocity:Math.abs(p.vx),hits:a.hit.length,parries:p.stats.parries}
}
const hard=trial(8),normal=trial(8,{mode:'normal'}),easy=trial(8,{mode:'easy'}),abyss=trial(8,{mode:'abyss'}),combo=trial(16);
assert.equal(hard.damage,18);assert(abyss.damage>hard.damage&&hard.damage>normal.damage&&normal.damage>easy.damage);
assert(hard.velocity>12&&hard.velocity>normal.velocity&&normal.velocity>easy.velocity);
assert.equal(combo.hits,4);assert.equal(combo.damage,16);
const block=trial(21,{guard:true}),parry=trial(21,{guard:true,parry:true});
assert(block.shield<45&&block.damage===0);assert(parry.parries===1&&parry.shield>94);
assert.equal(trial(0).hits,1);
console.log('PASS real hit engine: cannon / easy / hard / four hits / crush / parry',normal,easy,hard,abyss,combo,block,parry)

// Find at least one ordinary jump window per fighter. Use the engine's
// actual jump velocity, air drag and hurtbox rather than a fixed parabola.
for(const id of [4,25])for(let i=0;i<52;i++){
 let escaped=false;
 for(let jump=-10;jump<=28&&!escaped;jump++){
  const s=battle(i,0),p=s.players[0],b=s.boss;
  p.inv=0;p.ground=true;p.y=388;p.x=480;
  const a=b.attack=K.barrage(id,480,-1,675,'wave',30);
  for(let j=-30;j<a.len&&!p.damage;j++)K.step(s,{p:{jump:j===jump}});
  escaped=p.damage===0&&a.age===a.len
 }
 assert(escaped,'no jump window '+i+'/'+id)
}
console.log('PASS all 52 fighters can jump through the spear walls at centre stage')
