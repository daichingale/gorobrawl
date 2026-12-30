import assert from 'node:assert/strict';
import {newMatch,blank,step} from '../src/engine.mjs';
function make(type,arena=true){
 const m=newMatch({mode:'online',stage:3,stocks:3,p1:type,p2:0,seed:1,arena});m.count=0;
 step(m,[blank(),blank()]);const [p,o]=m.players;p.inv=o.inv=0;
 return {m,p,o,tick:(q={})=>step(m,[{...blank(),...q},blank()])}
}
function jump(type,arena=true,fast=false){
 const {p,tick}=make(type,arena);const x=p.x;let curve=0;
 for(let j=1;j<=150;j++){
  tick({jump:true,y:fast&&p.vy>0?1:0});curve=Math.max(curve,Math.abs(p.x-x));
  if(p.ground)return {frames:j,curve}
 }
 assert.fail('failed to land')
}
assert.ok(jump(5).curve>30);assert.ok(jump(0).frames>jump(0,false).frames);
assert.ok(jump(5,true,true).frames<jump(5).frames);
assert.ok(jump(28).frames<jump(0).frames);
const {p,tick}=make(0);
tick({jump:true,attack:true,x:.3});assert.equal(p.attack.airMove,'front');
tick({attack:false});tick({attack:true,y:1});for(let j=0;j<23;j++)tick({attack:true,y:1});
assert.equal(p.attack,null);
const held=make(1);held.p.ground=false;held.p.y-=80;held.p.stun=4;
for(let i=0;i<8;i++)held.tick({attack:true});assert.equal(held.p.attack,null);
let total=0;
for(let id=0;id<36;id++){
 for(const [move,input] of [['down',{y:1}],['front',{x:1}],['back',{x:-1}]]){
  const {p,o,tick}=make(id);p.y=200;p.ground=false;p.groundOn=null;p.vy=0;
  tick({...input,attack:true});const a=p.attack;assert.equal(a.airMove,move);
  if(move==='down')assert.ok(a.meteor);
  if(!a.meteor)continue;
  const {offset,frames,x,y}=a.meteor;total++;
  assert.ok(frames>=2&&frames<=3&&offset>=0&&offset+frames<=a.active);
  // Place a vulnerable opponent on the sweet spot throughout startup and the delayed hit.
  while(a.t<=a.start+offset){
   o.ground=false;o.groundOn=null;o.x=p.x+x*a.face;o.y=p.y+y+26;o.vx=o.vy=0;
   tick();if(a.t<=a.start+offset)assert.equal(o.damage,0);
  }
  assert.ok(o.vy>0&&o.damage>0,id+' '+move);
  assert.ok(o.launch.profile==='spike'||o.launch.profile==='bounce')
 }
}
console.log('PASS air movement, direct input only, delayed meteors:',total)
