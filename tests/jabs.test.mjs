import assert from 'node:assert/strict';
import {newMatch,step,blank,FIGHTERS} from '../src/engine.mjs';
let p,o,m;
function init(id,d=40,f=1){
 m=newMatch({mode:'online',arena:true,p1:id,p2:0,stocks:3,stage:0,seed:32});m.count=0;
 [p,o]=m.players;p.inv=o.inv=0;p.x=400;p.face=f;o.x=p.x+d*f;run(2)
}
function run(n,input={},other={}){for(let i=0;i<n;i++)step(m,[{...blank(),...input},{...blank(),...other}])}
const weak={attack:true},down={y:1},low={...down,...weak};
const counts={},auto=[];
for(let id=0;id<FIGHTERS.length;id++){
 init(id);run(1,weak);
 const {jabCount:n,autoJab}=p.attack;
 if(autoJab)auto.push(p.f.name);
 counts[n]=(counts[n]||0)+1;
 const seen=new Set(),moves=[];
 for(let t=0;t<100&&p.attack;t++){
  const a=p.attack;
  const press=autoJab||a.t===2&&!seen.has(a.jab);
  if(press)seen.add(a.jab);
  let hits=p.stats.hits;
  run(1,press?weak:{});
  if(p.stats.hits>hits)moves.push([a.jab,a.jabStyle,o.launch?.angle])
 }
 assert.equal(moves.length,n,p.f.name);
 assert.equal(p.combo,n,p.f.name);
 assert.notEqual(moves[0][2],moves.at(-1)[2]);
 if(id===12||id===14)assert.equal(moves.map(m=>m[1]).join(''),id===12?'突突昇':'拳拳蹴');
}
assert.deepEqual(counts,{2:15,3:20,4:8,5:8,6:1});assert.equal(auto.length,23);
for(const id of [4,13,14,19,27,28]){
 init(id,30);run(1,low);
 for(let t=0;t<45&&p.attack;t++){
  if(p.attack.kickHit&&p.attack.t>=p.attack.start+3&&!m.freeze)run(1,{attack:true,y:-1});
  else run(1);
 }
 assert.equal(p.combo,2,p.f.name)
}
for(const f of [-1,1]){
 for(const d of [1,85,-15,130]){
  init(12,d,f);run(18,low);assert.equal(o.damage>0,d>0&&d<100,'thrust at '+d)
 }
}
init(0);run(100,weak);assert(p.stats.hits>=5);assert(p.attack?.autoJab);
init(14);run(60,weak);assert.equal(p.stats.hits,1);
init(14);run(1,low);
for(let i=0;i<20&&!p.attack?.kickHit;i++)run(1);assert(p.attack?.kickHit);
run(12,{jump:true});assert(!p.ground&&p.vy<0);
function projectile(id,height,crouch){
 init(id,200);run(5,crouch?down:{});
 m.bolts.push({x:p.x+5,y:p.y-height,vx:-5,vy:0,life:30,p:1,r:5,a:{remote:true,face:-1,dir:'neutral',kind:'special',angle:-.35,growth:.10,dmg:6,k:6}});
 run(1,crouch?down:{});return p.damage
}
for(const id of [21,25,32]){
 assert.equal(projectile(id,29,false),6);
 assert.equal(projectile(id,29,true),0);
 assert.equal(projectile(id,8,true),6)
}
init(21);run(8,{x:.65,y:.8});assert(p.x>400&&p.crouch===4);run(1);assert(!p.crouch);
init(32);run(8,{x:.65,y:.8});assert.equal(p.x,400);run(1,low);assert.equal(p.attack.dir,'down');assert(!p.crouch);
console.log('PASS 52 strings, hold and release, kicks, thrusts and crouch dodges')
init(0);run(1,weak);run(30);assert.equal(p.stats.hits,1);
init(14);run(1,weak);run(30,weak);assert.equal(p.stats.hits,1);
init(21);run(6,down);run(1,{jump:true});assert(!p.ground&&!p.crouch);
init(32);run(6,down);run(1,{},low);assert.equal(p.crouch,0);
