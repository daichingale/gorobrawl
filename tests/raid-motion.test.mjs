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

// Exercise the actual serialized renderer, including the missing frames between
// room ticks. Record socket transforms instead of comparing lossy pixel output.
import {createRaidRig} from '../scripts/raid-rig.mjs';
const rig=Function('return ('+createRaidRig.toString()+')')()(K);
const full=Function('Image','return ('+createRaidMotion.toString()+')')(Image)(K,quiet,()=>{},rig);
const finite=(...args)=>assert(args.every(Number.isFinite));
const stack=[],parts=[];
let rotation=0;
const pen={
 save(){stack.push(rotation)},restore(){assert(stack.length);rotation=stack.pop()},
 scale:finite,translate:finite,arc:finite,beginPath(){},stroke(){},moveTo:finite,lineTo:finite,
 rotate(v){finite(v);rotation+=v},
 drawImage(img,x,y,w,h,...args){
  finite(x,y,w,h,...args);assert(x>=0&&y>=0&&x+w<=1254&&y+h<=1254);
  parts.push([x,y,rotation])
 }
};
let count=0;
for(const [form,def] of K.raidBosses.entries()){
 const b={x:600,y:388,phase:1,face:-1},s={form,boss:b,frame:90};
 const n=images.length;
 full.warm(s);
 assert.equal(images.length,n+1);
 const sheet=images.at(-1);
 const file=readFileSync(new URL('../assets'+sheet.url,import.meta.url));
 assert.equal(file.readUIntLE(24,3)+1,1254);
 assert.equal(file.readUIntLE(27,3)+1,1254);
 sheet.naturalWidth=1254;sheet.onload();
 for(const type of def.moves){
  count++;
  const art=K.raidArts[type],total=art?.[2]??K.raidPatterns[type].start;
  const a=b.attack={type,raidForm:form,from:b.x,startY:b.y,x:240,age:0,t:total,total,dir:b.face,
   len:art?.[3],lanes:[240,560],pattern:!art,refuge:type===def.moves.at(-1)?390:0,
   zone:['furnace','chain'].includes(type)?'spread':['veil','lastLight'].includes(type)?'stack':null};
  K.hydrateRaid(a);
  for(const frame of [1,total-2,total+1,total+Math.floor(a.len*.55),total+a.len-1]){
   a.age=Math.max(0,frame-total);a.t=Math.max(0,total-frame);s.frame=frame+100;
   const before=JSON.stringify(b);
   const sample=sub=>{
    parts.length=0;
    assert(full.draw(pen,s,b,300,null,null,sub));
    assert.equal(stack.length,0);
    assert.equal(JSON.stringify(b),before);
    const pos=K.raidTravel(form,b,a,sub);
    finite(pos.x,pos.y);
    return parts.slice()
   };
   const now=sample(0),half=sample(1);
   assert.notDeepEqual(now,half,type);
   if(form===3){
    const wings=now.filter(([x,y])=>y===0&&(x===0||x===845));
    const forearms=now.filter(([,y])=>y===889||y===891);
    assert.equal(wings.length,4);assert.equal(forearms.length,8);
    assert.equal(new Set(forearms.map(p=>p[2])).size,8)
   }
   if(a.age){
    const expected=K.sampleRoyal(b,a,a.age+1),pos=K.raidTravel(form,b,a,1);
    assert.equal(expected.x,pos.x);assert.equal(expected.y,pos.y);
    if(type==='cleave'&&form===0){
     const axe=K.raidAxe(a.age+1);
     const [x,y]=expected.points.at(-1);
     assert(Math.abs(x-(pos.x-axe.grip-135*Math.cos(axe.angle)))<1e-6);
     assert(Math.abs(y-(pos.y+axe.y-135*Math.sin(axe.angle)))<1e-6)
    }
   }
  }
 }
}
assert.equal(count,70);
images.at(-1).onerror();
assert(images.at(-1).url.endsWith('chimera-magic.webp'));
console.log('PASS 70 move entries, intermediate joint poses, 8 arms and 4 wings, hit arcs and fallback')
