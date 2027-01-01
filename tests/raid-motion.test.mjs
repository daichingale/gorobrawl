import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createExpeditionKernel} from '../src/expedition.mjs';
import {createRaidMotion} from '../scripts/raid-motion.mjs';
const K=createExpeditionKernel({});
const quiet={matches:false};
const requests=[],draws=[],images=[];
let invalidations=0;
const c={drawImage(...args){draws.push(args)},save(){},restore(){},translate(){},scale(){}};
const still={naturalWidth:1024};
const Image=class{set src(url){requests.push(url);images.push(this);this.url=url}};
const motion=Function('Image','return ('+createRaidMotion.toString()+')')(Image)(K,quiet,()=>invalidations++);
for(const [form,def] of K.raidBosses.entries()){
 const s={form,frame:0,intro:132,boss:{x:480,face:-1}};
 const b=s.boss;
 const seen=new Set();
 function sample(t,fall){
  const idx=motion.pose(form,b,t,false,fall);
  assert.ok(Number.isInteger(idx)&&idx>=0&&idx<64,def.art+' '+idx);
  seen.add(idx);
 }
 for(let t=0;t<140;t++){
  b.stride=0;sample(t);b.stride=1;sample(t);sample(t,t);
  b.roarAt=0;sample(t);delete b.roarAt;
  b.stagger=Math.max(0,94-t);sample(t);delete b.stagger
 }
 for(const type of def.moves){
  const art=K.raidArts[type];
  const total=art?.[2]??K.raidPatterns[type].start;
  const a=b.attack={type,total,dir:-1,x:480,from:688,lanes:[365,545],refuge:type===def.moves.at(-1)?390:0,zone:['furnace','chain'].includes(type)?'spread':['veil','lastLight'].includes(type)?'stack':null,age:0,len:art?.[3],pattern:!art};
  K.hydrateRaid(a);assert.ok(a.len>0,type);
  for(a.t=total-1;a.t>=0;a.t--)sample(100);
  a.t=0;
  for(a.age=1;a.age<=a.len;a.age++)sample(100)
 }
 const missing=Array.from({length:64},(_,i)=>i).filter(id=>!seen.has(id));
 assert.deepEqual(missing,[],def.art+' unreachable '+missing);
 motion.warm(s);motion.warm(s);
 assert.equal(requests.length,(form+1)*2);
 for(const path of requests.slice(-2)){
  const buf=readFileSync(new URL('../assets'+path,import.meta.url));
  assert.equal(buf.toString('ascii',12,16),'VP8X');
  assert.equal(buf.readUIntLE(24,3)+1,1280);
  assert.equal(buf.readUIntLE(27,3)+1,2560)
 }
 b.attack=null;b.stride=0;
 assert.ok(motion.draw(c,s,b,300,still));assert.equal(draws.at(-1)[0],still);
 assert.equal(motion.draw(c,s,b,300,null),false);
 for(const sheet of images.slice(-2)){sheet.naturalWidth=1280;sheet.onload()}
 assert.equal(invalidations,2*(form+1));
 assert.ok(motion.draw(c,s,b,300,still));
 assert.equal(draws.at(-1)[0],images.at(-2));
 assert.deepEqual(draws.at(-1).slice(1,5),[2,2,316,316]);
 if(form===3){
  b.attack={type:'sever',t:0,age:1,total:108,len:4};
  motion.draw(c,s,b,300,still);
  assert.equal(draws.at(-1)[0],images.at(-1));
  assert.deepEqual(draws.at(-1).slice(1,5),[2,962,316,316])
 }
}
motion.release();
for(const sheet of images)sheet.onload();
assert.equal(invalidations,8);
console.log('PASS all 256 raid cels reachable, lazy loading, fallback, atlas dimensions')
