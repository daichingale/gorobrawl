import assert from 'node:assert/strict';
import {variantFrame} from '../src/variants.mjs';
import {blank,newMatch,step,FIGHTERS} from '../src/engine.mjs';
import {squadMatch} from '../src/draft.mjs';
const opts={mode:'online',arena:true,p1:0,p2:1,stocks:3,stage:0,seed:876};
for(const variant of ['normal','danger','surge','assist']){
 const m=newMatch({...opts,variant});m.count=0;
 for(let j=0;j<300;j++){variantFrame(m);step(m,[blank(),blank()])}
 assert.equal(m.players[0].damage,variant==='danger'?100:0);
 assert.equal(m.players[1].powerMeter,variant==='surge'?30:0)
}
for(let id=0;id<FIGHTERS.length;id++){
 const m=squadMatch(newMatch,{...opts,variant:'assist'},[[id===0?1:0,id,2],[3,4,5]]);
 const [a,b]=m.players;m.count=0;a.damage=60;a.x=390;b.x=500;a.inv=b.inv=0;
 for(let j=0;j<340;j++){
  variantFrame(m);if(j===0)assert.equal(a.ally.type,id);step(m,[blank(),blank()]);
  assert(Number.isFinite(a.x+b.x+b.damage))
 }
 assert(!a.ally);assert(b.damage>0);a.lives--;variantFrame(m);assert(a.ally)
}
console.log('PASS 42 reserves, stock reset, 5-second assist, surge, danger and normal')
