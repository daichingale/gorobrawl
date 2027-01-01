import assert from 'node:assert/strict';
import * as E from '../src/engine.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
const B={special:true},side={...B,x:1},down={...B,y:1},A={attack:true};
function duel(id,range=380,air=0,face=1){
 const m=E.newMatch({arena:true,mode:'local',p1:id,p2:1,stage:3,stocks:3,seed:222});m.count=0;
 const [p,o]=m.players,pl=m.stage.platforms[0];
 for(const f of [p,o])Object.assign(f,{inv:0,x:(face===1?290:670)+(f.i?range*face:0),face:f.i?-face:face,y:pl.y-(f.i?0:air),ground:!!f.i||!air,groundOn:f.i||!air?pl:null});
 function tick(inp={},n=1){
  for(let j=0;j<n;j++){
   while(m.freeze>0)E.step(m,[E.blank(),E.blank()]);
   E.step(m,[{...E.blank(),...inp},E.blank()])
  }
 }
 return {m,p,o,tick,pl}
}
const labels=new Set();
for(let id=42;id<=49;id++)for(const face of [-1,1]){
 const {p,tick,o}=duel(id,44,0,face);
 tick({...A,x:face});
 assert(p.attack.gripX);labels.add(p.attack.label);
 tick({},20);assert(o.damage>0,'side tilt '+id)
}
assert.equal(labels.size,8);
for(let id=42;id<=49;id++)for(const face of [-1,1]){
 const {p,tick,o}=duel(id,id===43?75:65,0,face);
 p.vx=face*p.f.speed;
 tick({...A,x:face});assert.equal(p.attack.dir,'dash');labels.add(p.attack.label);
 tick({},22);assert(o.damage>0,'dash '+id)
}
assert.equal(labels.size,16);
{
 const {p,tick}=duel(42,71);tick({...A,x:1});tick({},7);
 assert(p.insignia.wing);tick(B);assert.equal(p.attack.motion,'vault');assert(p.vy<0);
 tick({},5);tick(A);assert.equal(p.attack.motion,'stake');tick({},5);assert(p.vy>0)
}
{
 const {p,tick}=duel(42,42);tick({...A,x:1});tick({},7);assert(!p.insignia.wing)
}
{
 const {p,tick,m}=duel(43);
 tick(side);tick({},14);assert.equal(p.insignia.heat,1);assert.equal(m.bolts.length,1);
 tick(B);assert.equal(m.bolts.length,0);tick({},27);tick(B,33);assert.equal(p.insignia.heat,3);
 tick({},52);tick(down);assert(p.vy<0&&!p.ground);for(let t=0;t<24&&!p.attack?.landed;t++)tick();
 assert(p.attack?.eruption);assert(!p.insignia.heat)
}
for(const back of [true,false]){
 const {p,tick}=duel(44);const start=p.x;tick(side);tick({},12);
 assert(p.x>start+50);tick(back?B:A);
 assert.equal(p.attack?.motion,back?'mirror':'needle');
 if(back)assert(Math.abs(p.x-start)<2)
}
{
 const {p,tick}=duel(45,350,127);tick(down);tick({},6);assert(p.glide>0);
 for(let n=1;n<=2;n++){tick(B);assert(p.vy<0);assert.equal(p.insignia.flaps,n);tick({},10)}
 tick(A);assert.equal(p.attack.motion,'talon');assert(!p.glide)
}
for(const back of [true,false]){
 const {p,tick}=duel(46);
 tick(down);tick({},44);assert(p.insignia.flag);
 const x=p.insignia.flag.x;
 tick(back?side:B);tick({},10);tick(B);
 assert.equal(p.attack.motion,back?'rally':'standard');assert(!p.insignia.flag);
 assert(Math.abs((back?p.x:p.attack.pin.x)-x)<3)
}
{
 const {p,o,tick,m}=duel(47,220);
 tick({guard:true},6);
 const strike={kind:'attack',dir:'side',label:'test',face:-1,dmg:5,k:5,growth:.06,angle:-.8};
 E.applyHit(m,o,p,strike,{x:p.x,y:p.y-26});assert.equal(p.insignia.shields,1);
 tick({},20);tick(B);tick({},10);assert(!p.insignia.shields);assert(m.bolts.some(b=>b.a.shockwave));
 tick({},28);tick(side);tick({},10);tick(A);assert.equal(p.attack?.motion,'breaker')
}
{
 const {tick,m,p}=duel(48);tick(B);tick({...B,y:-1},19);assert.equal(m.bolts.length,0);tick({},3);
 assert(m.bolts[0].vy<0);tick({},24);
 tick(side);tick({},4);tick(A);tick({},11);assert(p.attack.volley);assert.equal(m.bolts.filter(z=>z.a.volley).length,3);assert(p.vy<0)
}
{
 const {tick,m,p}=duel(49);tick(side,16);tick({...B,y:-1},8);const z=m.bolts[0];
 assert(z.vy<0);tick({},3);assert.equal(z.vx,0);assert.equal(z.vy,0);tick(B);assert.equal(m.bolts.length,0);assert.equal(p.insignia.flash.r,80)
}
for(let id=42;id<=49;id++){
 const {tick,p,m}=duel(id,300,60),x=p.x;
 tick({special:true,y:-1,x:.58});tick({},7);
 assert(Number.isFinite(p.x)&&p.vy<0);
 if(id===44)assert(p.x>x+35);
 if(id===48)assert(m.bolts.some(b=>b.a.leaf&&b.vy>0));
}
const K=createExpeditionKernel(E),s=K.make([{id:'a',fighter:46}],'raid');
s.intro=0;
for(let i=0;i<44;i++)K.step(s,{a:{...K.blank(),...(!i?down:{})}});
assert(K.snapshot(s).players[0].insignia.flag);
console.log('PASS 8 distinct tilts and 8 dash attacks, precision, heat, feint, flight, rally, shield, aim, lightning and raid state');
