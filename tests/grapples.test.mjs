import assert from 'node:assert/strict';
import {blank,step,newMatch,cpu,applyHit} from '../src/engine.mjs';

const wires=[3,20,24,29,30,33],hands=[4,6,12,27,28,35];
function setup(id,gap,side=1,ground=false,extra={}){
 const m=newMatch({mode:'online',stage:3,p1:id,p2:0,stocks:3,arena:true,seed:44,...extra});
 const [p,o]=m.players,pl=m.stage.platforms[0];m.count=0;
 for(const q of m.players)Object.assign(q,{inv:0,x:480+side*q.i*gap,y:ground?pl.y:270,ground,groundOn:ground?pl:null,face:-side});
 const tick=(a={},b={})=>step(m,m.players.map((q,i)=>({...blank(),...(!i?a:i===1?b:{})})));
 return {m,p,o,tick,pl}
}
for(const id of wires)for(const side of [-1,1]){
 const {p,o,tick}=setup(id,120,side,true);
 for(let t=0;t<24&&!p.hold;t++)tick({x:t?0:side,grab:!t},{guard:true});
 assert.equal(p.hold?.target,1);assert(!o.guard);
 const reach=()=>side*(o.x-p.x);
 while(p.hold.age<3)tick();
 assert(reach()>36&&reach()<120);
 while(p.hold.age<6)tick();
 assert(Math.abs(reach()-36)<1e-6);
 tick({attack:true});assert(o.damage>0&&o.damage<4);
 tick({x:-side});
 for(let n=0;n<14;n++)tick();
 assert(!p.hold&&o.heldBy===null&&o.damage>8&&o.vx*side<0);
}
console.log('PASS 6 ground wires in both directions, shield, pull, pummel and throw');
const dirs={up:[0,-1],down:[0,1],forward:[1,0],back:[-1,0],neutral:[0,0]};
for(const id of [...wires,...hands])for(const side of [-1,1])for(const [dir,[x,y]] of Object.entries(dirs)){
 const {p,o,tick}=setup(id,wires.includes(id)?120:49,side);
 tick({pulses:['grab'],dirs:{grab:{x:side,y:0}}});
 assert(p.attack?.grapple&&p.airGrabUsed);
 const aim=dir==='neutral'?p.attack.finish.dir:dir;
 for(let t=0;t<20&&!p.hold;t++)tick();
 assert(p.hold,id+' / '+side);
 for(let t=0;t<34&&p.hold;t++)tick({x:x*side,y});
 assert(!p.hold&&o.heldBy===null&&o.grabImmune>0&&o.damage>=8);
 assert.equal(p.throwAnim.dir,aim);
 if(aim==='up')assert(o.vy<-7);
 if(aim==='down')assert(o.vy>7);
 if(aim==='back')assert(o.vx*side<-6);
 if(aim==='forward')assert(o.vx*side>6);
 assert(!p.recovery);
}
console.log('PASS 120 air catches with default finish, stick overrides and mirrored launch');
for(const id of wires)for(const side of [-1,1])for(const test of ['catch','down','far','lock','interrupted']){
 const {p,o,tick,pl,m}=setup(id,0,side);
 const edge=side===1?pl.x:pl.x+pl.w;
 Object.assign(p,{x:edge-side*(test==='far'?210:92),y:pl.y+94,ledgeLock:test==='lock'?60:0});
 for(let t=0;t<34&&!p.ledge;t++){
  tick({grab:!t,x:side,y:test==='down'?1:0});
  if(test==='interrupted'&&p.attack?.hookPoint){
   applyHit(m,o,p,{kind:'attack',dir:'side',face:-side,dmg:8,k:5,growth:.1,angle:-.5},{x:p.x,y:p.y-24});
   assert(!p.attack);break
  }
 }
 if(test==='catch'){assert.equal(p.ledge?.x,edge);assert(!p.airGrabUsed)}
 else assert(!p.ledge&&p.airGrabUsed)
}
console.log('PASS both ledges, opt-out, range, regrab lock and interruptions');
{
 const {p,tick}=setup(3,270);
 p.y=60;
 tick({grab:true,x:1});
 for(let t=0;t<41;t++)tick();
 assert(!p.ground&&!p.attack&&p.airGrabUsed);
 tick({grab:true});assert(!p.attack);
 for(let t=0;t<70&&!p.ground;t++)tick();
 assert(p.ground&&!p.airGrabUsed)
}
for(const [id,arena] of [[0,true],[4,false],[3,false]]){
 const {p,tick}=setup(id,30,1,false,{arena});tick({grab:true});
 assert(!p.attack&&!p.airGrabUsed)
}
{
 const {m,tick,p,o}=setup(33,110,1,true,{seconds:120,party:'team',seats:[0,1,1,0].map((team,i)=>({team,type:i?0:33}))});
 const [,,near,ally]=m.players;
 near.x=p.x+101;ally.x=p.x+55;
 for(let t=0;t<22&&!p.hold;t++)tick({grab:!t,x:1});
 assert.equal(p.hold.target,2);assert.equal(ally.heldBy,null);
 applyHit(m,o,p,{kind:'attack',dir:'side',face:-1,dmg:8,k:5,growth:.1,angle:-.5},{x:p.x,y:p.y-24});
 assert(!p.hold&&near.heldBy===null)
}
for(const status of ['inv','dodge','grabImmune','hpBoss']){
 const {p,o,tick}=setup(3,89,1,true);o[status]=60;
 for(let t=0;t<22;t++)tick({grab:!t,x:1});
 assert(!p.hold&&!o.damage,status)
}
{
 const {p,o,m}=setup(20,111,1,true);
 o.guard=true;
 assert(cpu(m,p,o,4).grab);
 Object.assign(p,{x:135,y:460,ground:false,groundOn:null,recovery:true,jumps:0});
 assert(cpu(m,p,o,4).grab)
}
console.log('PASS airtime limit, legacy controls, nearest rival in teams, interruptions, immunity and CPU');
