import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {STAGES} from '../src/engine.mjs';
import {createLivingWorld} from '../scripts/living-world.mjs';

const quiet={matches:false}, requests=[];
globalThis.matchMedia=()=>quiet;
globalThis.gameUI={prefs:{Particles:true}};
globalThis.Image=class {
 set src(url){this.url=url;requests.push(this)}
};
const fx=createLivingWorld();
const sky=new Set(),war=new Set(),walls=new Set(),rails=new Set();
let count=0;
const c=new Proxy({
 globalAlpha:1,
 createLinearGradient(){return {addColorStop(){}}},
 drawImage(img,x,y,w,h,...dst){
  assert([x,y,w,h,...dst].every(Number.isFinite));
  if(img.url.endsWith('terrain.webp')){
   if(y>420)walls.add([x,y].join());
   else rails.add([Math.floor(x/320),y].join());
   return
  }
  assert(w===100&&h===100&&x>=0&&x<500&&y>=0&&y<500);
  (img.url.endsWith('wards.webp')?war:sky).add([img.url,x,y].join());
  count++
 }
},{get:(o,k)=>o[k]??(()=>{})});
const loaded=()=>requests.forEach(img=>Object.assign(img,{complete:true,naturalWidth:500}));
const p={x:100,y:150,face:1,f:{role:'crown',airJumps:1,airJump:10}};
quiet.matches=true;fx.horizon(c,0,32);fx.accent(c,{...p,guard:true},1);
quiet.matches=false;gameUI.prefs.Particles=false;fx.horizon(c,1,35);fx.accent(c,{...p,guard:true},1);
gameUI.prefs.Particles=true;fx.accent(c,p,1);
assert.equal(requests.length,0);
for(const [id,s] of STAGES.entries()){
 fx.release();requests.length=0;
 fx.horizon(c,id,0);assert.equal(fx.texture(),null);assert.equal(requests.length,2);
 assert.equal(fx.surface(c,s.platforms[0],s,id,null),false);
 fx.accent(c,{...p,guard:true},10);
 loaded();
 for(let frame=0;frame<10500;frame+=51){
  count=0;fx.horizon(c,id,frame,71);
  assert.equal(count,3)
 }
 for(const pl of s.platforms)assert(fx.surface(c,pl,s,id,fx.texture()));
 for(const opts of [{disabled:true},{tempOwner:0}])
  assert(!fx.surface(c,{...s.platforms[0],...opts},s,id,fx.texture()));
 for(const role of ['crown','ranged','trap','sloth','demon']){
  p.f.role=role;
  for(const entry of [{guard:true,blockLag:4},{vy:-9,jumps:0},{parryLock:59},{guardDelay:84,stun:65,shield:0},
   {dodge:10},{evadeBoost:true},{attack:{kind:'heavy',start:9,t:7}},{attack:{kind:'special',start:12,t:8}}]){
   count=0;fx.accent(c,{...p,...entry},10);assert(count>=1&&count<=2)
  }
 }
 assert.equal(requests.length,3);
 assert(requests.reduce((n,img)=>n+statSync('assets'+img.url).size,0)<430000)
}
assert.deepEqual([sky.size,war.size,rails.size,walls.size],[150,25,10,10]);
console.log('15 stages, 195 sprites, disabled effects, delayed images and per-match load budget passed');
