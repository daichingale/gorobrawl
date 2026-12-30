import assert from 'node:assert/strict';
import {newMatch,step,blank,applyHit} from '../src/engine.mjs';
import {seals,crestArt} from '../scripts/arena-crests.mjs';
assert.equal(new Set(seals.map((s,i)=>crestArt(i)[1])).size,36);
assert.equal(new Set(seals.map(s=>s[0])).size,36);
const init=(id,y=1)=>{
 const m=newMatch({mode:'online',arena:true,p1:id,p2:0,stage:3,stocks:3});m.count=0;
 const [p,o]=m.players;p.inv=o.inv=0;p.x=350;o.x=391;
 step(m,[blank(),blank()]);step(m,[{...blank(),special:true,y},blank()]);return {m,p,o}
};
const hit=({m,p,o})=>applyHit(m,o,p,{kind:'attack',face:-1,dmg:12,dir:'side',k:6,growth:.1,angle:-.3},{x:p.x,y:p.y-25});
for(const id of [0,13,14,22]){
 const active=init(id),a=active.p.attack;
 assert.equal(a.active,23);assert.equal(a.end-a.start-a.active,36);
 a.t=a.start+a.active-1;
 hit(active);assert.equal(active.o.damage,19);assert.equal(active.p.damage,0);
 const late=init(id);late.p.attack.t=a.start+a.active;hit(late);assert.equal(late.p.damage,12);
 const miss=init(id);miss.p.attack.t=a.start+a.active;
 for(let f=0;f<36;f++){
  assert.ok(miss.p.attack?.counter);step(miss.m,[{...blank(),guard:true,attack:true},blank()]);assert.ok(!miss.p.guard)
 }
 assert.equal(miss.p.attack,null)
}
for(const id of [25,16]){
 const {m,p,o}=init(id);
 for(let i=0;i<5;i++)step(m,[blank(),blank()]);
 assert.equal(p.inv,14);hit({m,p,o});assert.equal(p.damage,0);
 for(let i=0;i<14;i++)step(m,[blank(),blank()]);
 assert.equal(p.inv,0);assert.ok(p.x>o.x);assert.equal(o.damage,0)
}
const revenge=init(17,0).p.attack;assert.equal(revenge.active,26);assert.equal(revenge.end-revenge.start-revenge.active,36);
console.log('PASS 36 distinct seals, last active counter frame, 36F recovery, shadow dodge and revenge')
