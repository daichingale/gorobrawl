import assert from 'node:assert/strict';
import {royalPlayerArt} from '../scripts/royal-player.mjs';
import {createAurelia} from '../scripts/aurelia.mjs';

// Observe the real renderer's selected atlas cel and canvas transforms.
let images=0,depth=0,cel=-1,transforms=[];
globalThis.Image=class{constructor(){images++;this.naturalWidth=1254;this.complete=true}};
globalThis.wardrobe={dye:()=> '#ffdbba'};
const bank=createAurelia(),draw=bank.draw;
bank.draw=(c,s,k,i)=>{cel=i;return draw(c,s,k,i)};
const c={canvas:{},save(){depth++},restore(){assert(--depth>=0)},
 translate(...v){transforms.push(...v)},rotate(v){transforms.push(v)},scale(...v){transforms.push(...v)},transform(...v){transforms.push(...v)},drawImage(){}};
const paint=royalPlayerArt('/eldias/',bank),f={regalia:6,aurelia:3,size:1,color:'#ffdbba'};
for(const {motion,expected,face} of [
 {motion:{ground:true,vx:0,vy:0},expected:0,face:1},
 {motion:{ground:true,vx:4,vy:0},expected:3,face:1},
 {motion:{ground:true,vx:-4,vy:0},expected:3,face:-1},
 {motion:{ground:true,vx:-4,vy:0},expected:5,face:1},
 {motion:{ground:false,vx:1,vy:-9},expected:7,face:1},
 {motion:{ground:false,vx:-1,vy:9},expected:6,face:-1},
 {motion:{ground:false,vx:0,vy:0},expected:8,face:1},
 {motion:{ground:false,vx:4,vy:-1},expected:3,face:1}
]){
 const p=Object.freeze({f,face,...motion});let previous;
 for(let t=0;t<160;t++){
  transforms=[];assert(paint(c,p,0,0,1,face,t,true));assert.equal(cel,expected);
  assert.equal(depth,0);assert(transforms.every(Number.isFinite));
  if(previous)assert(Math.max(...transforms.map((v,i)=>Math.abs(v-previous[i])))<.15,'no abrupt body jitter');
  previous=transforms
 }
}
assert.equal(images,4,'existing base and three atlas sheets only');
for(const [motion,expected] of [[{guard:true},22],[{stun:20},24],[{dodge:3},27]]){
 assert(paint(c,{f,face:1,ground:true,vx:4,...motion},0,0,1,1,0,true));assert.equal(cel,expected)
}
console.log('PASS six-wing idle, forward, retreat, mirrored flight, rise, fall, hover, attack-state priority and bounded atlas loading');
