import assert from 'node:assert/strict';
import {newMatch,step,blank} from '../src/engine.mjs';
let m,p,o;
function init(id,enemy=0,dist=60){
 m=newMatch({mode:'online',arena:true,stage:0,stocks:3,p1:id,p2:enemy,seed:32});m.count=0;[p,o]=m.players;p.x=350;o.x=p.x+dist;p.inv=o.inv=0;run(2)
}
function run(n,a={},b={}){for(let i=0;i<n;i++)step(m,[{...blank(),...a},{...blank(),...b}])}
const N={special:true},S={...N,x:1},U={...N,y:-1},D={...N,y:1};
function bullet(dmg=10){m.bolts.push({x:p.x+27,y:p.y-25,vx:-9,vy:0,life:45,p:1,r:9,a:{remote:true,face:-1,dir:'neutral',kind:'special',angle:-.35,growth:.10,dmg,k:6}});run(1,p.attack?.armor?N:{})}
init(3,0,120);run(5,N);bullet();assert.equal(m.bolts[0].p,0);run(12);assert.equal(o.damage,12);assert.equal(p.damage,0);
init(35);p.damage=20;run(7,N);bullet();assert.equal(p.damage,12);assert.equal(m.bolts.length,0);
init(17);run(6,N);bullet(16);assert.equal(p.revenge,2);run(8);run(1,{attack:true});run(14);assert.equal(p.revenge,0);assert(o.damage>6);
init(2);run(16,N);bullet();run(4,N);assert(p.attack?.armor&&p.damage===10);run(24);assert(o.damage>11);
init(2);run(18,N);run(10,N,{grab:true});assert(o.hold);
init(14);run(48,N);run(1);assert(p.inv>0&&p.attack.dmg===22);
init(14);run(1,{y:1});run(1,{x:1,y:1});run(1,S);assert(p.attack.projectile);
init(14);run(1,{x:1});run(1,{y:1});run(1,{x:1,y:1,special:true});assert(p.inv&&p.attack.dir==='up');
init(15,0,240);run(1,N);run(35,{...N,y:-1});run(9);assert(m.bolts[0]?.style==='arrow'&&m.bolts[0].vx>15&&m.bolts[0].vy<0);
init(0);run(1,U);assert.equal(p.inv,5);run(5);assert.equal(p.inv,0);
init(0,1,250);run(1,S);run(7);run(1,N);assert.equal(p.attack.series,2);run(7);run(1,U);assert.equal(p.attack.series,3);assert.equal(p.attack.flight,'lift');
init(25,1,82);run(1,S);run(12);assert(p.x>o.x&&p.face===-1&&o.damage>0);
init(5,1,152);run(1,N);run(19);assert(o.x<450);
init(22,1,120);run(1,N);run(23);assert(p.hold);
init(29,1,100);run(1,S);run(16);assert(p.hold);
init(28,1,70);run(1,N);run(24);assert(p.attack?.landed&&o.damage>0);
init(6,1,178);run(1,S);run(11);assert(p.attack?.lock&&p.x>410);
init(6,1,260);run(1,S);run(11);assert(!p.attack?.lock&&p.x<395);
init(13,1,100);run(1,N);run(33);assert.equal(p.notes,1);run(1,S);assert.equal(p.attack.chord,1);assert.equal(p.notes,0);
init(33);run(1,D);run(40);assert.equal(p.wind,1);run(1,S);assert(p.attack.wind===1&&p.wind===0);
init(34,1,220);run(1,N);run(32);assert(m.bolts.length);run(1,N);assert.equal(m.bolts.length,0);
init(16);run(1,N);run(27);assert(p.echo);p.x-=150;run(1,{attack:true});run(22);assert.equal(o.damage,5);
init(9,1,120);run(1,N);run(68);assert(o.damage>=10);
init(4);run(1,N);run(35);assert(o.damage>3);
init(1,0,130);run(1,N);run(35);assert(o.damage>0&&m.bolts.length===0);
init(3);m.s.arena=false;run(1,N);assert.equal(p.attack.boltStyle,'bomb');
console.log('PASS Arena 2.8: input, immunity, reflection, healing, revenge, armor/grab, charge, commands, 3-stage chain, movement, capture, echo, return hits and gauges');
