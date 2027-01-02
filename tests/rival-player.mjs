import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRivalPlayer} from '../scripts/rival-player.mjs';
import {nemesisArt} from '../scripts/nemesis.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
import * as engine from '../src/engine.mjs';
const K=createExpeditionKernel(engine),player=createRivalPlayer(),draw=nemesisArt(player);
const events=[],keys=new Set(),files=new Set();
globalThis.Image=class {set src(name){events.push(name)}};
let depth=0;
const c=new Proxy({canvas:{width:960},globalAlpha:1,save(){depth++},restore(){depth--},
 createRadialGradient(){return {addColorStop(){}}},
 drawImage(img,x,y,w,h,left,top){
  assert(x>=0&&x<=1200&&y>=0&&y<=576,[x,y,events.at(-1)].join(" "));
  assert.equal(x%240+y%192,0);assert.deepEqual([w,h,left,top],[240,192,-105,-186]);
  keys.add(x/240+y/192*6)
 }},{get:(o,k)=>k in o?o[k]:()=>{}});
const patterns={rush:['rush','slash','pounce'],slam:['dive','wave','slash','pounce','rush'],
 fire:['wave','fall','torrent','dive','wheel'],rain:['fall','wheel','rush','slash','torrent']};
const durations={rush:24,slash:19,wave:46,dive:35,fall:26,pounce:30,wheel:57,torrent:58};
assert.equal(player.cues.length,K.foes.length);
for(let i=0;i<K.foes.length;i++){
 const hero={id:'solo',fighter:i},s=K.battle(hero,{type:'rival'},false),b=s.boss;
 assert.equal(b.variant,i);assert.equal(b.name,K.foes[i][1]);
 assert.equal(player.draw(c,b,0),false);
 const img=draw.warm(i);
 assert.equal(events.at(-1),'/eldias/rivals/'+(i===50?44:i===51?47:i)+'.webp');
 assert.equal(events.length,i+1);
 const bytes=fs.readFileSync('public'+events.at(-1));
 assert.equal(bytes.toString('ascii',12,16),'VP8X');assert(bytes[20]&16);
 img.naturalWidth=bytes.readUIntLE(24,3)+1;img.naturalHeight=bytes.readUIntLE(27,3)+1;
 assert.deepEqual([img.naturalWidth,img.naturalHeight],[1440,768]);
 assert.equal(player.draw(c,b,0),true);files.add(createHash('sha256').update(bytes).digest('hex'));
 keys.clear();
 for(let t=0;t<145;t++)draw(c,b,t,false);
 draw(c,{...b,stun:9},10,false);
 for(let t=0;t<40;t++)draw(c,{...b,stride:-3},t,false);
 for(const type of patterns[b.style]){
  const len=durations[type],base={type,len,from:670,x:344,total:47,lanes:[300,448,596]};
  for(let age=-47;age<=len;age++){
   const a={...base,age:Math.max(0,age),t:Math.max(-age,0)};
   const p=age>0?K.sampleRoyal(b,a,age):{x:670,y:388,points:[]};
   a.points=p.points;
   const pose=Object.freeze({...b,x:p.x,y:p.y,attack:Object.freeze(a)});
   draw(c,pose,age+47,false);
   if(age>0)draw.strike(c,pose,a,draw.color(i),age+47);
   assert.equal(depth,0)
  }
  for(let left=12;left>0;left--){
   const resting={...b,y:388,attack:null,follow:{type,left,duration:12}};
   draw(c,resting,60-left,false);
   if(left===12&&['dive','pounce'].includes(type))assert.equal(player.sample(resting,48)[0],5)
  }
 }
 assert([...Array(12).keys()].every(k=>keys.has(k)||k===5));
 assert([12,13,14,15,16,18,19,20,21,22].every(k=>keys.has(k)),i+' missing a weapon phase');
 assert.equal(events.length,i+1)
}
assert.equal(files.size,50);
draw.release();
const a=draw.warm(7);draw.release();const b=draw.warm(7);assert.notEqual(a,b);
a.onerror();assert.equal(draw.warm(7),b);
for(const path of ['public/index.html','public/arena/index.html','public/ness/index.html']){
 const html=fs.readFileSync(path,'utf8');
 assert(html.includes('function createRivalPlayer('));
 assert(html.includes("img.src='"+(path.includes('ness/')?'https://gorobrawl.trombonedaidai.workers.dev':'')+"/eldias/rivals/'"));
}
console.log('PASS 50 unique rival sheets, 8 attack paths, pose timing, atlas lifetime and media roots');
