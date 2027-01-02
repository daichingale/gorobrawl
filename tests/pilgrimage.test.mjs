import assert from 'node:assert/strict';
import {createPilgrimage} from '../scripts/pilgrimage.mjs';

const data=new Map(),store=()=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)});
const run=createPilgrimage(),key='story.best./.5.easy';
function attempt(start,stop,...damage){
 const p={damage:0},s={frame:start,players:[p]};
 run.watch(s);
 for(const d of damage)p.damage=d;
 s.frame=stop;run.settle(s);run.settle(s);
 p.damage=999
}
data.set(key,'43000');
for(let i=0;i<7;i++)attempt(0,600,15,5,20,0,5);
attempt(0,650,50,0,25);
attempt(600,780,10);
const result=run.finish(key,40000,store);
assert.deepEqual(result.map(x=>x.value),['01:23.83','330.0%','40,000']);
assert.deepEqual(result.map(x=>x.status),['初記録','初記録','更新なし']);
assert.equal(data.get(key),'43000');
run.reset();attempt(0,800,350);
assert.deepEqual(run.finish(key,44000,store).map(x=>x.status),['新記録','更新なし','新記録']);
run.reset();attempt(0,800,0);
assert.deepEqual(run.finish(key,44000,store).map(x=>x.status),['タイ記録','新記録','タイ記録']);
run.reset();attempt(0,801,1);
assert.deepEqual(run.finish(key,44000,store).map(x=>x.status),['更新なし','更新なし','タイ記録']);
assert.deepEqual(run.finish(key+'alt',100,store).map(x=>x.status),['初記録','初記録','初記録']);
assert.ok(run.finish(key,1,()=>{throw Error('private')}).every(x=>x.status==='保存不可'));
console.log('PASS pilgrimage clocks, checkpoint retry, healing, KO, ties, legacy scores and blocked storage');
