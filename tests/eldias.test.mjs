import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as Core from '../src/engine.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
import {createEldias} from '../scripts/eldias.mjs';

const K=createExpeditionKernel(Core);
const graphics=createEldias(K,{matches:false});
const variants=[
 ['slash','lance','rise','returnBlade','verdict','dive','rush','wheel'],
 ['pounce','claw','howl','bound','ember','rush','dive','wave'],
 ['fall','palm','thorn','orbit','dive','void','wheel','wave','pounce','torrent']
];
const lengths={rush:24,slash:19,wave:46,dive:35,fall:26,pounce:30,wheel:57,torrent:58};
const cels=new Map();
function checkCel(b){
 const cel=graphics.sample(b);
 if(!cel)return;
 assert(graphics.keys.includes(cel.key));
 assert(Number.isInteger(cel.frame)&&cel.frame>=0&&cel.frame<9);
 assert(cel.scale>0&&Number.isFinite(cel.shift+cel.tilt));
 if(!cels.has(cel.key))cels.set(cel.key,new Set());
 cels.get(cel.key).add(cel.frame);
 return cel
}
let ticks=0;
for(const [form,types] of variants.entries()){
 const style=K.forms[form][1];
 for(const duration of [60,64,94]){
  for(let i=duration;i>0;i--)checkCel({style,stagger:i,staggerTime:duration});
  assert.equal(graphics.sample({style,stagger:0,staggerTime:duration}),null)
 }
 for(const type of types)for(const face of [-1,1]){
  const s=K.make([{id:'p',fighter:0}],'story',1,false);
  const b=s.boss,from=480-face*140,x=480+face*140;
  s.intro=0;s.form=form;s.players[0].inv=1000;
  Object.assign(b,{style,x:from,y:388,face,r:K.forms[form][3]});
  const a=b.attack={type,age:0,len:K.techniques[type]?.len??lengths[type],from,x,hit:[],points:[],lanes:[480,332,628,184,776],total:48,t:48};
  for(let t=48;t>=0;t--)checkCel({...b,attack:{...a,t}});
  a.t=0;
  const original=structuredClone(b);
  const prediction=Array.from({length:a.len},(_,i)=>K.sampleRoyal(b,a,i+1));
  assert.deepEqual(b,original);
  for(const [i,p] of prediction.entries()){
   K.step(s);
   assert.equal(a.age,i+1,type);
   assert.deepEqual(a.points,p.points,type);
   assert.equal(b.x,p.x);assert.equal(b.y,p.y);
   const cel=checkCel(b);
   if(['rush','pounce','bound','dive'].includes(type)){
    assert.equal(cel.key,'flight'+(form+1));
    if(type==='bound'&&a.age===24)assert.equal(cel.frame,7);
    assert.equal(graphics.pose(null,b,0,false,{}),false)
   }
   ticks++
  }
  K.step(s);assert.equal(b.follow.type,type);
  for(let left=b.follow.duration;left>0;left--)checkCel({...b,follow:{...b.follow,left}})
 }
}
assert.equal(new Set(variants.flat()).size,20);
assert.equal(cels.size,9);
for(const [id,n] of cels){
 assert.equal(n.size,9,id+' unused animation frames');
 const image=readFileSync(new URL('../assets/eldias/'+id+'.webp',import.meta.url));
 assert.equal(image.toString('ascii',8,12),'WEBP')
}
console.log('PASS 81 animation cels, 3 break timings and '+ticks+' attack frames in both directions');
