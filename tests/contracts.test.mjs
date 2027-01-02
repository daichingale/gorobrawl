import assert from 'node:assert/strict';
import {newMatch, step, blank, applyHit} from '../src/engine.mjs';

function match(contract='none') {
  const m = newMatch({mode:'cpu', p1:0, p2:1, stage:0, stocks:3, seconds:60, contract});
  m.count=0;
  for (const p of m.players) { p.inv=0; p.dead=0; p.lives=3; }
  return m;
}

function hit(m) {
  const [att, def] = m.players;
  att.x=300; def.x=340; att.y=300; def.y=300;
  return applyHit(m, att, def, {kind:'attack', air:false, dmg:10, k:1, growth:.1, angle:-.4, dir:'side'}, {x:def.x, y:def.y});
}

const normal=match();
assert.equal(hit(normal), true);
const normalDamage=normal.players[1].damage;

const berserker=match('berserker');
assert.equal(berserker.s.contract, 'berserker');
assert.equal(hit(berserker), true);
assert.ok(berserker.players[1].damage > normalDamage * 1.29 && berserker.players[1].damage < normalDamage * 1.33, `berserker damage=${berserker.players[1].damage}`);
berserker.players[0].ground=true;
step(berserker, [{...blank(), guard:true}, blank()]);
assert.equal(berserker.players[0].guard, false, 'berserker cannot guard');

// Guard can become active after input capture, once the spawn/attack ends.
for(const id of ['none','berserker','sky']){
 const m=match(id);
 for(let t=0;t<90;t++)step(m,[{...blank(),guard:true},blank()]);
 assert.equal(m.players[0].guard,id!=='berserker');
 if(id==='berserker')assert.equal(m.players[0].shield,100);
}
const roll=match('berserker');
step(roll,[{...blank(),guard:true,x:1},blank()]);
assert(roll.players[0].dodge>0,'roll without blocking');
const sky=match('sky');
assert.equal(sky.s.contract, 'sky');
assert.equal(hit(sky), true);
assert.ok(sky.players[1].damage < normalDamage * .8, `sky damage=${sky.players[1].damage}`);
const flyer=sky.players[0]; flyer.ground=false; flyer.jumps=0; flyer.y=200;
step(sky, [blank(), blank()]);
assert.equal(flyer.jumps, 99, 'sky oath restores air jumps');

// A pact changes impact values, but follow-ups must stay on the live move.
for(const id of ['none','berserker','sky']){
 const m=match(id),[att,def]=m.players;
 m.frame=47;
 const move=att.attack={kind:'attack',dir:'side',air:false,dmg:5,k:3,growth:.08,angle:-.4,face:1,
   chain:true,chainLink:true,t:4,start:3,active:13,repeatEvery:3};
 assert.equal(applyHit(m,att,def,move,{x:def.x,y:def.y}),true);
 assert.equal(move.confirmed,true,id+' chain confirm');
 assert.equal(move.chainId,47,id+' multi-hit link');
 assert.deepEqual(def.chainCarry,{owner:att.i,id:47});
 assert.equal(move.dmg,5,'no cumulative damage scaling');
}

const party=newMatch({party:'stock',contract:'berserker',stage:0,stocks:3,seconds:60,seats:[0,1,2,3].map(type=>({type}))});
party.count=0;
for(let i=0;i<90;i++)step(party,party.players.map(()=>({...blank(),guard:true})));
assert(party.players.every(p=>!p.guard&&p.shield===100));
assert.equal(match(['sky']).s.contract,'none');
const invalid=match('unknown');
assert.equal(invalid.s.contract, 'none', 'invalid contract is safe');
console.log('PASS 3.3 contracts: berserker guard/damage, sky air-jumps/ground damage, invalid fallback');
