import assert from 'node:assert/strict';
import fs from 'node:fs';
import {travellerPlayer} from '../scripts/traveller-player.mjs';
import {FIGHTERS} from '../src/engine.mjs';

const loads=[],seen=[];
globalThis.Image=class {set src(v){loads.push(v)}};
const draw=travellerPlayer('/eldias/');
const c={rotate(v){assert(Number.isFinite(v))},bezierCurveTo(){},quadraticCurveTo(){},closePath(){},fillRect(){},save(){},restore(){},scale(){},translate(){},beginPath(){},arc(){},moveTo(){},lineTo(){},fill(){},stroke(){},globalAlpha:1,
 drawImage(img,x,y,w,h,dx,dy,dw,dh){
  assert.equal(w,288);assert.equal(h,192);assert(Math.abs(dy+dh*186/192)<1e-6);
  seen.push(x/w+6*y/h)
 }};
assert(!draw(c,{f:FIGHTERS[0]},0,0,1,1,0,true));
for(let i=1;i<=10;i++){
 const f=FIGHTERS[41+i];assert.equal(draw.idFor(f),i);
 const paint=(extra={},t=0,live=true)=>{
  seen.length=0;
  draw(c,{f,ground:true,...extra},0,0,1,1,t,live);
  return seen.at(-1)
 };
 assert.equal(paint({},0,false),undefined);
 assert.equal(loads.length,i-1);
 assert.equal(paint(),undefined);
 const img=draw.warm(i);
 assert.equal(loads.length,i);
 const data=fs.readFileSync('public'+loads.at(-1));
 assert.equal(data.toString('ascii',12,16),'VP8X');
 assert(data[20]&16,'Expected alpha channel');
 assert.equal(data.readUIntLE(24,3)+1,1728);assert.equal(data.readUIntLE(27,3)+1,768);
 img.naturalWidth=1728;
 assert.equal(paint({guard:true}),4);
 assert.equal(paint({stun:9}),5);
 assert.equal(paint({ground:false,vy:-11}),19);
 assert.equal(paint({ground:false,vy:1}),20);
 assert.equal(paint({landing:7}),23);
 const falling={f,ground:false,vy:8};
 draw(c,falling,0,0,1,1,20,true);
 falling.ground=true;falling.vy=0;
 draw(c,falling,0,0,1,1,21,true);
 assert.equal(seen.at(-1),23);
 assert(!('landing' in falling));
 assert.equal(paint({crouch:4}),3);
 const cycle=new Set(Array.from({length:24},(_,t)=>paint({vx:5},t)));
 assert.deepEqual([...cycle],[6,7,8,9,10,11]);
 const action=(t,extra={})=>paint({attack:{kind:'heavy',t,start:10,active:6,end:30,...extra}});
 assert.equal(action(0),12);assert.equal(action(8),14);
 assert.equal(action(10),15);assert.equal(action(15),16);
 assert.equal(action(23),17);assert.equal(action(29),0);
 assert.equal(action(10,{dir:'up'}),21);
 assert.equal(action(10,{airMove:'down'}),22);
 assert.equal(action(0,{held:40,holdMax:55}),i===6?4:14);
 assert.equal(action(10,{repeatEvery:4}),action(14,{repeatEvery:4}));
 assert.equal(loads.length,i)
}
const team=[1,4,9,10].map(i=>({f:FIGHTERS[41+i]}));
const kept=team.map(p=>draw.warm(draw.idFor(p.f)));
draw.keepTeam(team);
team.forEach((p,i)=>assert.equal(draw.warm(draw.idFor(p.f)),kept[i]));
assert.equal(loads.length,10);
assert(!draw.warm(2).naturalWidth);
assert.equal(loads.length,11);
console.log('PASS ten registered transparent sheets, run cycles, guard, jump, hit timing, charged and repeated attacks');
