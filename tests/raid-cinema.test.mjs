import assert from 'node:assert/strict';
import fs from 'node:fs';
import {mountRaidEnding} from '../scripts/raid-ending.mjs';
import {paintFusion} from '../scripts/raid-fusion.mjs';

const art=fs.readFileSync(new URL('../assets/eldias/raid/homecoming.webp',import.meta.url));
assert.equal(art.toString('ascii',8,12),'WEBP');
assert.ok(art.length<400000);
let depth=0,draws=[],cast=[],labels=[],mounted,hidden=false;
const c=new Proxy({
 save(){depth++},restore(){assert.ok(--depth>=0)},
 drawImage(img){draws.push(img.src)},
 createLinearGradient(){return {addColorStop(){}}},
 createRadialGradient(){return {addColorStop(){}}},
 fillText(text){labels.push(text)}
},{get(obj,key){return obj[key]??(()=>{})}});
const fakeDocument={createElement:()=>({
 style:{},append(){},getContext:()=>c,remove(){mounted=false}
})};
const words={style:{removeProperty(key){delete this[key]}}};
const page={
 dataset:{},prepend(){mounted=true},
 querySelector:id=>id==='#finalWords'?words:{toggleAttribute(k,on){hidden=on},removeAttribute(){hidden=false}}
};
class Image{naturalWidth=1672;naturalHeight=941}
const FIGHTERS=['一','二','三','四'].map(name=>({name}));
// Run the client in its serialized form, as embedded by the build.
const mount=Function('document','Image','FIGHTERS','avatar','brawlDisplayName','return '+mountRaidEnding.toString())(
 fakeDocument,Image,FIGHTERS,(c,p,x,y)=>cast.push([p.i,p.outfit,x,y]),f=>f.name);
const players=FIGHTERS.map((_,i)=>({fighter:i,id:'id'+i,label:'仲間'+i,down:i===1}));
for(const count of [1,2,3,4]){
 const quiet={matches:false};
 const s={players:players.slice(0,count),summit:{winner:'id'+(count-1)},outfits:{id0:5}};
 const {roll,paint,remove}=mount(page,s,quiet);
 assert.ok(mounted);assert.equal(roll[0][0],0);
 assert.match(roll[0][4],/終焉の神獣/);
 assert.ok(roll[2][4].includes(FIGHTERS[count-1].name));
 assert.ok(roll.some(r=>r[3].includes('団長')));
 for(const [i,[t,tile,title]] of roll.entries()){
  assert.ok(title&&tile>=0&&tile<=7&&t<(roll[i+1]?.[0]??32));
  paint(i,t+.2);assert.equal(depth,0);assert.ok(hidden);
 }
 for(const t of [18,30,2,18]){
  draws=[];cast=[];labels=[];
  paint(roll.findLastIndex(r=>t>=r[0]),t);
  assert.deepEqual(draws,['/eldias/raid/homecoming.webp']);
  assert.equal(depth,0);
  if(t===18){
   assert.equal(cast.length,count);assert.equal(cast[0][1],5);
   assert.ok(labels.some(text=>text==='◆ 仲間'+(count-1)));
   assert.ok(cast.every((v,i)=>v[0]===i&&v[2]>0&&v[2]<960));
  }else assert.equal(cast.length,0)
 }
 quiet.matches=true;cast=[];paint(2,10);const reduced=cast;
 cast=[];paint(2,13);assert.deepEqual(cast,reduced);assert.equal(reduced.length,count);
 remove();assert.ok(!mounted&&!hidden);assert.equal(page.dataset.style,undefined);assert.equal(words.style.opacity,undefined)
}
const images=['lion','oracle','bell','chimera'].map(src=>({src,naturalWidth:768}));
for(const matches of [false,true]){
 for(const [t,expected] of [[3.15,['lion','oracle','bell']],[4.2,['lion','oracle','bell']],[7.8,['chimera']]]){
  const state=Object.freeze({intro:672-60*t});
  draws=[];paintFusion(c,state,images,{matches});assert.deepEqual(draws,expected);
  draws=[];paintFusion(c,state,[],{matches});assert.deepEqual(draws,[]);
  assert.equal(depth,0)
 }
}
console.log('PASS raid fusion, artwork fallback, 1–4 player epilogues, credits, seek, reduced motion and cleanup');
