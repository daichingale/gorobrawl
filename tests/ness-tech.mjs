import {newMatch,blank,step,applyHit} from '../src/engine.mjs';
import assert from 'node:assert/strict';
function create(){const m=newMatch({arena:true,p1:1,p2:2,stage:0,stocks:3,mode:'training',level:1,seed:42});m.ness=true;m.count=0;return m}
function tick(m,input={}){step(m,[{...blank(),...input},blank()])}
for(let turn of [false,true])for(let dir of [1,-1]){
 let m=create(),p=m.players[0];Object.assign(p,{x:240,y:200,face:1,vx:5*dir,ground:false});if(turn)tick(m,{x:-1});tick(m,{special:true});let prev=p.face;tick(m,{x:-prev});assert.equal(p.face,-prev);assert.equal(Math.sign(p.vx),-dir);
 assert.equal(m.lastEvent,'空ダ '+(turn?(dir>0?4:2):(dir>0?1:3))+'式')
}
for(let low of [false,true]){let m=create(),p=m.players[0];for(let i=0;i<50;i++)tick(m);tick(m,{jump:true,shortHop:low});assert(low?p.vy>-8&&p.vy<0:p.vy<-9)}
let m=create(),p=m.players[0];p.inv=0;applyHit(m,m.players[1],p,{face:1,angle:0,dmg:12,k:14,kind:'attack',label:'x'},{x:p.x,y:p.y});for(let i=0;i<6;i++)tick(m,{y:-1});assert(Math.abs(p.launch.angle-p.launch.baseAngle+Math.PI/10)<1e-6);
console.log('PASS Ness 1–4 reversals, short hop and 18 degree DI');
