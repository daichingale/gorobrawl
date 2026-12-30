
import assert from 'node:assert/strict';
import {createExpeditionKernel} from '../src/expedition.mjs';
const K=createExpeditionKernel();
const party=[{id:'a',fighter:0}];
assert.equal(K.foes.length,36);
assert.equal(new Set(K.foes.map(f=>f[1])).size,36);
for(let i=0;i<36;i++){const f=K.foes[i];assert(f[2].includes(f[1]));const s=K.make([{id:'a',fighter:i}]);assert.equal(s.boss.name,f[1]);assert(K.make([{id:'a',fighter:i}],'story',1).boss.name.startsWith(K.king))}
const normal=K.make(party,'story',1,false),hard=K.make(party,'story',1,true);
assert.equal(hard.boss.hp,4.5*normal.boss.hp);
for(const s of [normal,hard]){s.intro=0;s.boss.cd=1;K.step(s)}
assert(hard.boss.attack.t<normal.boss.attack.t);
const s=K.make(party,'story',1,true);const hps=[];for(let i=0;i<3;i++){assert.equal(s.form,i);assert.equal(s.status,'running');hps.push(s.boss.maxHp);s.boss.hp=0;s.intro=0;K.step(s)}
assert.equal(s.status,'won');assert(hps[0]<hps[1]&&hps[1]<hps[2]);
const four=K.make(Array.from({length:4},(_,i)=>({id:String(i),fighter:i})),'raid',0,true);
assert.equal(four.players.length,4);assert(four.boss.hp>K.make(party,'raid',0,true).boss.hp);
four.intro=0;const [a,b]=four.players;const ax=a.x,bx=b.x;K.step(four,{'0':{x:1},'1':{x:-1}});assert(a.x>ax&&b.x<bx);
a.x=four.boss.x-10;a.y=430;const hp=four.boss.hp;K.step(four,{'0':{heavy:true}});assert(four.boss.hp<hp);
for(const p of four.players){p.hp=0;p.down=true}K.step(four);assert.equal(four.status,'lost');
console.log('PASS 36 personal bosses, all three king forms, difficulty, independent raid movement, damage, team wipe');

