import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createExpeditionKernel} from '../src/expedition.mjs';
import {createStoryRig} from '../scripts/story-rig.mjs';
import {createRivalPlayer} from '../scripts/rival-player.mjs';
import {royalPlayerArt} from '../scripts/royal-player.mjs';
import {createAurelia} from '../scripts/aurelia.mjs';
const K=createExpeditionKernel({}),rig=createStoryRig();
const clips=[
 ['slash','lance','rise','returnBlade','dive','verdict','wheel','rush'],
 ['pounce','claw','howl','bound','ember','rush','dive','wave'],
 ['fall','palm','thorn','orbit','dive','void','wheel','wave','pounce'],
 ...createAurelia().moves
];
const durations={rush:24,slash:19,wave:46,dive:35,fall:26,pounce:30,wheel:57,torrent:58};
let depth=0,stamps=0,pose=[];
function point(...values){assert(values.every(Number.isFinite));pose.push(...values)}
const c=new Proxy({canvas:{width:960},globalAlpha:1,save(){depth++},restore(){assert(--depth>=0)},
 translate:point,rotate:point,scale:point,bezierCurveTo:point,moveTo:point,lineTo:point,arc:point,
 drawImage(image,x,y,w,h,...dst){
  stamps++;point(x,y,w,h,...dst);
  assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=image.naturalWidth+.001&&y+h<=image.naturalHeight+.001)
 }},{get:(o,k)=>k in o?o[k]:()=>{}});
let samples=0;
for(let k=0;k<6;k++){
 const key=rig.keys[k],bytes=fs.readFileSync('assets/eldias/'+key+'.webp');
 assert.equal(bytes.toString('ascii',12,16),'VP8X');assert(bytes[20]&16);
 assert.equal(bytes.readUIntLE(24,3)+1,836);assert.equal(bytes.readUIntLE(27,3)+1,836);
 const sheets={[key]:{complete:true,naturalWidth:836,naturalHeight:836}};
 const base={loom:k>=3,style:K.forms[k%3][1],x:460,y:388,face:-1,r:K.forms[k%3][3]};
 assert(!rig.paint(c,{},base,1));
 for(const type of clips[k]){
  const art=K.techniques[type],len=art?.len||durations[type],total=art?.start||47;
  let last;
  for(let i=-total;i<=len+12;i++){
   const a=i>len?null:Object.freeze({type,len,total,t:Math.max(0,-i),age:Math.max(0,i)});
   const b=Object.freeze({...base,attack:a,follow:a?null:{type,duration:12,left:len+13-i}});
   const draw=()=>{
    stamps=0;pose=[];assert(rig.paint(c,sheets,b,i,false,b.loom));assert.equal(depth,0);
    assert(stamps>=8&&stamps<=27);return pose
   };
   const now=draw();
   assert.notDeepEqual(now,last,type);last=now;
   if(i%11===0)assert.deepEqual(now,draw());
   samples++
  }
 }
 for(const b of [{flash:6},{stagger:65},{walk:130,gaitWeight:1},{collapse:1},{face:1,reveal:.9}]){
  assert(rig.paint(c,sheets,{...base,...b},1));assert.equal(depth,0)
 }
}
globalThis.Image=class {naturalWidth=1440;naturalHeight=768;complete=true};
const mounts=new Set();
const rivals=createRivalPlayer({stamp(c,id,...coords){assert(id>=0&&id<48);point(...coords);mounts.add(id)}});
for(let variant=0;variant<50;variant++){
 const b=Object.freeze({x:435,y:388,r:48,variant,face:1,style:K.foes[variant][3]});
 for(let i=0;i<32;i++){
  pose=[];assert(rivals.draw(c,b,i));assert.equal(depth,0);
  assert(pose.length>18)
 }
}
assert(mounts.size>=15);
globalThis.wardrobe={dye:()=> '#ffdbba'};
const player=royalPlayerArt('/eldias/',createAurelia());
for(let id=1;id<=6;id++){
 globalThis.Image=class {naturalWidth=2000;naturalHeight=2000;complete=true};
 const f={regalia:id,aurelia:id>3?id-3:0};
 for(let t=0;t<34;t++){
  const attack=Object.freeze({t,start:11,active:7,end:34,dir:'up',kind:'heavy'});
  assert(player(c,Object.freeze({f,attack}),0,0,1,1,t,true));assert.equal(depth,0)
 }
}
console.log('PASS',samples,'story frames, 6 forms, 50 personal relics and playable variants');
