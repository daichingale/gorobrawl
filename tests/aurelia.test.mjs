import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createAurelia} from '../scripts/aurelia.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
import * as E from '../src/engine.mjs';

const bank=createAurelia(),K=createExpeditionKernel(E);
const files=new Set(),cels=new Set();
for(const [k,form] of bank.forms.entries()){
 assert.equal(form.length,30);
 for(const [i,f] of form.entries()){
  if(!files.has(f.key)){
   const image=readFileSync(new URL('../assets/eldias/'+f.key+'.webp',import.meta.url));
   assert.equal(image.toString('ascii',8,12),'WEBP');
   if(i){
    assert.equal(image.toString('ascii',12,16),'VP8X');
    assert(image[20]&16);
    assert.equal(image.readUIntLE(24,3)+1,900);
    assert.equal(image.readUIntLE(27,3)+1,900);
    assert(image.length<500000)
   }
   files.add(f.key)
  }
  const limit=i<3?1254:900;
  assert(f.x+f.w<=limit&&f.y+f.h<=limit&&f.ax<f.w&&f.ay<=f.h&&f.scale>0);
  cels.add([f.key,f.x,f.y].join('/'));
  assert.equal(bank.draw(null,{},k,i),false);
  let drawn=0;
  const ctx={save(){},scale(){},restore(){},drawImage(img,...args){assert(args.every(Number.isFinite));drawn++}};
  assert(bank.draw(ctx,{[f.key]:{naturalWidth:limit}},k,i));
  assert.equal(drawn,1)
 }
 const available=new Set();
 for(const name of [...Object.keys(bank.clips),...bank.moves[k]]){
  for(let t=0;t<=100;t++)available.add(bank.sample(k,name,t/100))
 }
 for(let i=3;i<30;i++)assert(available.has(i));
 const s=K.make([{id:'a',fighter:36}],'story',1);
 for(let i=0;i<k;i++){s.intro=s.freeze=s.boss.hp=0;K.step(s)}
 const used=new Set(),moves=new Set();
 for(let ticks=0;ticks<1800;ticks++){
  s.players[0].inv=999;
  const b=s.boss;
  const cel=bank.boss(k,b,s.intro);
  assert(form[cel]);used.add(cel);
  if(b.attack&&!b.attack.shots)moves.add(b.attack.type);
  assert.equal(bank.boss(k,{...b,face:-b.face},s.intro),cel);
  K.step(s)
 }
 assert.deepEqual(moves,new Set(bank.moves[k]));
 for(let i=12;i<=20;i++)assert(used.has(i),'missing attack cel '+k+'/'+i);
 for(let i=39;i>0;i--)used.add(bank.boss(k,{stagger:i,staggerTime:39}));
 for(let i=24;i<=28;i++)assert(used.has(i))
}
assert.equal(files.size,10);assert.equal(cels.size,90);
console.log('PASS Aurelia · 90 registered cels, nine attacks, stagger, mirroring and asset fallback')
