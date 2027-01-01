import assert from 'node:assert/strict';
import * as engine from '../src/engine.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
const K=createExpeditionKernel(engine);
function cast(type,fighter=0,x=480,hard=false){
 const s=K.make([{id:'a',fighter}],'raid',0,hard);
 for(let i=0;i<3;i++){s.intro=0;s.boss.hp=0;K.step(s)}
 s.tower.scroll=s.tower.summit;
 Object.assign(s.players[0],{x:480,y:206,vy:3,ground:false});K.step(s);
 const b=s.boss;
 s.intro=0;b.serial=2;b.cd=1;
 if(type==='sever')b.hp=b.maxHp*.6;
 Object.assign(s.players[0],{x});
 K.step(s);assert.equal(b.attack.type,type);
 return s
}
function run(s,move){
 const a=s.boss.attack,p=s.players[0];
 let contact=false;
 for(let t=0;t<320&&s.boss.attack===a&&p.lives===3;t++){
  K.step(s,{a:move(p,a)});
  if(p.damage)contact=true
 }
 return {p,contact}
}
let min=Infinity,max=0;
for(const fighter of engine.FIGHTERS.keys()){
 for(const dir of [-1,1]){
  const escape=run(cast('singularity',fighter,480,true),(p,a)=>({x:a.t>48?0:dir}));
  assert.equal(escape.contact,false,'escape '+fighter);
  assert.equal(escape.p.lives,3,'survive '+fighter);
  min=Math.min(min,Math.abs(escape.p.x-480));max=Math.max(max,Math.abs(escape.p.x-480))
 }
 const partial=run(cast('singularity',fighter,480,true),(_,a)=>({x:a.t>48?0:.85}));
 assert(partial.contact,'partial input should lose ground '+fighter);
 const hit=run(cast('singularity',fighter,220),()=>({guard:true}));
 assert(hit.contact,'gravity '+fighter);
 const dodge=run(cast('sever',fighter),(_,a)=>({x:a.t<=9?1:0,guard:a.t<=9}));
 assert(!dodge.contact&&dodge.p.lives===3,'dodge '+fighter);
 const fail=cast('sever',fighter);
 const {p,contact}=run(fail,()=>({guard:true}));assert(contact,'sever '+fighter);
 for(let i=0;i<80&&p.lives===3;i++)K.step(fail);
 assert.equal(p.lives,2,'launch '+fighter)
}
console.log('PASS all 50 fighters escape gravity in both directions, timed dodge, shield failure and launch',min,max)
