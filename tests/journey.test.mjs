import assert from 'node:assert/strict';
import {journeyGates,collectTrials,journeyReady,battleScore} from '../src/journey.mjs';

assert.deepEqual(journeyGates.map(a=>a.id),Array.from({length:40},(_,i)=>i<30?i+6:i+12));
for(const a of journeyGates){
 const s={rounds:999,totalKo:999,athletic:999,battlePoints:1e6,storyPoints:1e6};
 const check=(n,p=a.minPoints,kind=a.kind)=>{
  const v=a.metric==='cleanWin'?{win:true,clean:!!n,damage:30}:
   a.metric==='clutchWin'?{win:true,clutch:!!n,damage:100}:{[a.metric]:n};
  return collectTrials(s,[a],kind,v,a.metric==='points'?n:p)
 };
 assert(!journeyReady(a,s));
 assert(!check(a.target,a.minPoints,'other'));
 for(let i=0;i<5;i++)assert(!check(a.target-1));
 if(a.minPoints)assert(!check(a.target,a.minPoints-1));
 assert(check(a.target));
 assert(journeyReady(a,JSON.parse(JSON.stringify(s))));
 assert(!check(a.target));
 assert(a.hint&&a.condition&&!/\d/.test(a.hint))
}
assert.equal(battleScore({}).points,2000);
assert.equal(battleScore({rule:'coins',bonus:5}).points,2500);
assert.equal(battleScore({rule:'throne',bonus:10}).points,2700);
console.log('PASS 40 individual challenge thresholds, session isolation, score rules and durable progress');
