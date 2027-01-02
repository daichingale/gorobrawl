import assert from 'node:assert/strict';
import {flight} from '../scripts/star-flight.mjs';
import {releaseFor} from '../scripts/release.mjs';
assert.equal(releaseFor('war (#180)'),'4.3.0');
assert.equal(releaseFor('race (#181)'),'4.4.0');
assert.deepEqual(flight(20822).s.gates,flight(20822).s.gates);
assert.notDeepEqual(flight(20822).s.gates,flight(20823).s.gates);
for(const day of [0,...Array.from({length:365},(_,i)=>20822+i)]){
 const {s,tick}=flight(day);
 while(!s.result&&s.time<4000){
  const g=s.gates[s.passed];
  tick(0,Math.sign((g?.bonus||g?.y||270)-s.blue.y))
 }
 assert.equal(s.hits,24);
 assert.equal(s.gold,6);
 assert.equal(s.result,'全環制覇');
 assert.equal(s.score,s.time+s.penalty);
 assert.equal(s.trace.length,Math.ceil(s.time/6)*2);
 const t=s.time;tick(1,1,0);assert.equal(s.time,t)
}
const idle=flight();
while(!idle.s.result&&idle.s.time<4500)idle.tick(-1,1);
assert.equal(idle.s.result,'記録なし');
assert(idle.s.penalty>=120*(24-idle.s.hits));
for(const protect of [true,false]){
 const {s,tick}=flight();
 const i=s.gates.findIndex(g=>g.mine);
 s.distance=s.gates[i].x-236;s.passed=i;s.blue.y=s.gates[i].mine;
 tick(0,0,protect?2:-1);
 assert.equal(s.penalty,protect?0:90);
 assert.equal(s.wind,protect?48:0);
 assert(s.gates[i].broken);
 tick();assert.equal(s.penalty,protect?0:90)
}
const boost=flight(),slow=flight();
boost.tick(0,0,0);slow.tick(0,0,1);
assert(boost.s.distance>slow.s.distance);
assert.equal(boost.s.blue.cd[0],180);
boost.tick(0,0,0);assert.equal(boost.s.blue.cd[0],179);
console.log('PASS 365 daily routes + fixed, all gates, time, penalties, cooldowns and reflection');
