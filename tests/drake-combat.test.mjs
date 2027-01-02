import assert from 'node:assert/strict';
import {duel} from '../scripts/dragon.mjs';
import {releaseFor} from '../scripts/release.mjs';
assert.equal(releaseFor('battle (#182)'),'4.5.0');

for(const hard of [false,true])for(const defense of [false,true]){
 for(const mode of ['idle','ram','fire','pilot']){
  const {s,tick}=duel(hard,()=>{},defense);
  const {blue,red}=s;
  const sides=new Set();
  for(let i=0;i<7200&&!s.result;i++){
   const close=p=>Math.hypot(p.x-blue.x,p.y-blue.y);
   const danger=s.shots.some(b=>b.owner===red&&close(b)<135)||red.dash&&close(red)<220;
   const action=danger&&!blue.cd[2]?2:!defense&&red.open&&close(red)<300&&!blue.cd[0]?0:1;
   if(mode==='pilot')tick(Math.cos(i*.023),Math.sin(i*.023),action);
   else tick(0,0,mode==='ram'?0:mode==='fire'?1:-1);
   for(const gate of s.gates)sides.add(gate.angle);
   assert(s.shots.length<=128);
   assert(s.foes.length<16)
  }
  if(mode==='pilot'){
   assert.equal(s.result,defense?'防衛成功':'勝利');
   if(defense){
    assert.equal(sides.size,4);
    assert.equal(s.wave,3);
    assert.equal(s.kills+6-s.lamp.hp,39)
   }
  }else{
   assert(['敗北','陥落'].includes(s.result));
   if(!defense&&mode==='ram')assert.equal(red.stocks,3)
  }
 }
}
const {s,tick}=duel();
for(let i=0;i<6;i++)s.shots.push({owner:s.red,x:243,y:270,angle:0,speed:1});
tick();assert(s.blue.charge>0);assert.equal(s.blue.damage,0);
tick();assert.equal(s.graze,0);
while(!s.mark)tick();
const x=s.mark.x;
for(let i=0;i<32;i++)tick(1,0);
assert.equal(s.mark.x,x);
assert(s.blue.x>x+74);
console.log('PASS walls, graze, stationary target, spam losses and mixed play on both courses');
