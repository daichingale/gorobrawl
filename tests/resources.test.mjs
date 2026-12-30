import assert from 'node:assert/strict';
import {newMatch,step,blank} from '../src/engine.mjs';
let m,p,o;
function init(id,enemy=0,dist=60){
 m=newMatch({mode:'online',arena:true,stage:0,stocks:3,p1:id,p2:enemy,seed:32});m.count=0;[p,o]=m.players;p.x=350;o.x=p.x+dist;p.inv=o.inv=0;run(2)
}
function run(n,a={},b={}){for(let i=0;i<n;i++)step(m,[{...blank(),...a},{...blank(),...b}])}
const N={special:true},S={...N,x:1},U={...N,y:-1},D={...N,y:1};
init(20,0,310);p.relic=1;run(1,D);assert.equal(p.relicTimer,600);run(599);assert.equal(p.relic,0);run(1);assert.equal(p.relic,6);
init(21,0,300);run(52,D);assert.ok(p.limit>38&&p.limit<42);p.limit=100;run(1,S);assert.equal(p.limit,100);
for(const side of [-1,1]){
 init(21,0,side*95);p.limit=100;run(1,D);assert.equal(p.limit,0);run(18);assert.equal(o.damage,28);assert.equal(p.limit,0);assert.equal(Math.sign(o.vx),side)
}
function air(){p.y=m.stage.platforms[0].y-86;p.ground=false;p.groundOn=null;p.vy=0}
init(24,0,115);air();run(7,D);let block=m.stage.platforms.find(t=>t.oreBlock);assert.ok(block);assert.equal(p.ore,1);assert.ok(p.ground);
o.y=block.y+40;o.vy=0;o.ground=false;o.x=block.x+block.w+15;o.vx=-9;run(1);assert.ok(o.x>=block.x+block.w+12);
init(3,0,220);air();for(let i=1;i<=3;i++){run(1,D);run(7);assert.equal(p.stepsLeft,3-i);assert.ok(p.ground);run(5,{jump:true})}
assert.equal(m.stage.platforms.filter(t=>t.crystalStep).length,3);run(90);assert.equal(p.stepsLeft,1);
init(33,0,90);for(let i=1;i<=3;i++){run(1,D);run(34);assert.equal(p.wind,i)}
const origin=p.x;run(1,S);run(59);assert.ok(o.damage>=20,o.damage);assert.equal(p.wind,0);assert.ok(p.anchorClock);run(5,D);assert.equal(p.x,origin);assert.ok(!p.anchorClock);
for(const id of [21,33]){
 init(id,0,35);run(15,{attack:true});const normal=o.damage;assert.ok(normal>0);
 init(id,0,35);if(id===21)p.limit=100;else p.wind=3;
 run(15,{attack:true});assert.ok(Math.abs(o.damage-normal*1.2)<1e-6)
}
init(24,0,220);air();p.y=m.stage.platforms[0].y-28;run(8,D);assert.equal(p.ore,2);
init(33,0,300);p.wind=3;run(1,S);run(151);assert.ok(!p.anchorClock);
console.log('PASS relic recharge, moon burst, ore collision, crystal jumps, overdrive and rewind');
