import assert from 'node:assert/strict';
import {newMatch,step,blank} from '../src/engine.mjs';
let m,p,o;
function tick(n=1,input={},other={}){
 for(let i=0;i<n;i++)step(m,[{...blank(),...input},{...blank(),...other}])
}
function setup(id,d=280){
 m=newMatch({mode:'online',arena:true,stage:0,stocks:3,p1:id,p2:0,seed:32});
 m.count=0;[p,o]=m.players;p.x=350;o.x=p.x+d;p.inv=o.inv=0;tick(2)
}
function air(q=p,vy=8){Object.assign(q,{y:90,ground:false,groundOn:null,vy})}
const special={special:true},side={...special,x:1};
for(const f of [1,-1])for(const d of [.01,-.01,140]){
 setup(4,f*d);p.face=f;tick(10,{grab:true});
 assert.equal(!!p.hold,d===.01,'grab '+f+' '+d)
}
setup(4);air();tick(18,side);assert.equal(p.y,90);tick();assert(p.vy>0);
setup(4,93);air();air(o,-2);tick(12,side);
assert(p.hold?.airClamp);assert.equal(o.heldBy,0);
tick(13);assert.equal(p.y,90);assert(p.hold);
tick(12);assert(!p.hold);assert.equal(o.damage,15);assert(p.y>90);
setup(3);air();tick(1,special);assert(p.vy<0);tick(26);
const y=p.y;tick(1,special);assert(p.y<y);assert.equal(p.attack.t,1);
setup(35);air();tick(1,special);assert(p.vy<0);tick(57);
assert(!p.ground);tick(1,special);assert(p.vy>0&&p.vy<=.85);
tick(100);assert(p.ground);air();tick(1,special);assert(p.vy<0);
setup(0);air();tick(8,{...special,y:1});assert.equal(p.y,90);
tick(8);assert(p.vy>0&&p.vy<=1.25);
function shot(height){
 m.bolts.push({x:p.x+5,y:p.y-height,vx:-5,vy:0,life:30,p:1,r:4,a:{remote:true,face:-1,dir:'neutral',kind:'special',angle:-.35,growth:.10,dmg:6,k:6}});
 tick()
}
setup(0);shot(50);assert.equal(p.damage,6);
setup(0);tick(6,{attack:true,y:1});shot(50);assert.equal(p.damage,0);
shot(20);assert.equal(p.damage,6);
console.log('Grab, air brakes, throw, stance collision OK')
for(const airborne of [true,false]){
 setup(4,.01);if(airborne){air();air(o,-2)}
 tick(12,side);assert(p.hold?.finish)
}
function strike(at,held=false,early=false){
 setup(2,55);p.powerMeter=80;
 const h={heavy:true};tick(1,h);
 const start=p.attack.start;
 for(let t=1;t<=start;t++)tick(1,held||t===start-at||early&&t===3?h:{});
 assert(o.damage>0);return [o.damage,o.launch.power]
}
const base=strike(0,true);
for(const n of [6,1]){
 const [d,k]=strike(n);assert(Math.abs(d/base[0]-1.2)<.001);assert(k>base[1])
}
for(const result of [strike(7),strike(0),strike(3,false,true)])assert.deepEqual(result,base);
console.log('Point blank clamps and timed heavy boundaries OK')
