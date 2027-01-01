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
init(24,1,400);run(1,S);run(12);assert.equal(p.ore,0);run(1,{jump:true});assert(p.vy<0&&m.bolts.some(b=>b.style==='cart'));
init(27,1,400);run(1,S);run(23);run(1,{x:-1});assert(p.vx<0&&p.attack.boost===2);run(2,{x:1});assert(p.vx<0);
init(15,1,400);const y0=p.y;run(1,S);run(17,{y:-1});assert(p.y<y0-40);
init(34,1,105);run(1,D);run(29);assert(o.fuse>130);run(160);assert(!o.fuse&&o.damage>=15);
init(34,1,75);run(1,D);run(49);assert(o.fuse);p.x=o.x-50;run(1,S);run(22);assert(!o.fuse&&o.damage>=23&&o.quick);
init(34,1,85);run(1,D);run(38,{}, {guard:true});assert(!o.fuse);
init(31);const anchor=p.x;run(1,D);run(32);p.x+=120;run(1,D);run(7);assert(Math.abs(p.x-anchor)<3&&!p.trace);
init(32);run(1,D);run(15);assert(o.shock&&o.stun);run(40);assert(!o.shock);
init(19,1,103);run(1,D);run(32);assert(o.burn&&o.damage>0);run(60,{}, {guard:true});assert.equal(o.burn,0);
init(19,1,103);run(1,D);run(48);p.x=o.x-50;run(1,S);run(14);assert(o.burn);run(4);assert.equal(o.burn,0);assert(o.damage>19);
init(26,1,150);p.ground=false;p.y-=90;run(5,D);bullet();assert(p.vy<0&&m.bolts[0].p===0);
init(30);p.damage=35;run(1,D);run(90);assert.equal(p.damage,23);
init(20);run(1,D);run(12);assert.equal(p.wall.hp,2);assert.equal(p.relic,5);
init(2,1,130);run(7,{guard:true});m.bolts.push({x:p.x+21,y:p.y-21,vx:-6,vy:0,life:45,p:1,r:12,a:{remote:true,face:-1,dir:'neutral',kind:'special',angle:-.4,growth:.1,dmg:5,k:5}});run(6,{guard:true});run(1,D);assert(p.blockLag);run(4);assert(p.attack?.crush);
init(3,1,165);m.traps=[{x:370,y:p.y-5,arm:0,owner:0,life:120},{x:630,y:p.y-5,arm:0,owner:0,life:120}];run(1,S);run(13);assert(p.beam&&o.damage===14);
init(32,1,110);for(let i=0;i<3;i++){p.x=o.x-110;run(1,S);run(37)}assert.equal(o.nuts,0);assert(o.damage>=21);
console.log('PASS Arena 2.9: cart ejection, turn boost, flight, fuse/early explosion, shield, recall, shock, fire, vault, nap, wall, riposte, linked traps and seed chain');
init(14,1,40);p.powerMeter=40;run(1,{attack:true});run(11);assert(p.linkWindow);const oldPower=p.powerMeter;run(1,S);assert(p.attack?.advance&&p.powerMeter===oldPower-20);
init(10,1,280);run(20,S);assert(p.x>375&&p.companion.split);
init(34,1,90);run(1,D);run(45);assert(o.fuse);
for(let i=0;i<3;i++){p.x=o.x-37;p.y=o.y;p.vx=p.vy=0;p.stun=0;p.inv=0;p.dead=0;run(1,{}, {attack:true});run(27)}
assert(!o.fuse&&o.defuse===3);
// Kazanagi: preserve tap jumps, bank a dive, pull up, and spend flight time only in the air.
function glideTrial(dive){
 init(15,1,330);p.x=250;const hold={jump:true,x:1};
 run(10,hold);assert(!p.glide);run(10,hold);assert(p.glide);
 const start=p.y;run(16,{...hold,y:dive?1:0});const lift=p.windLift;
 run(24,{...hold,y:-1});const end=p.y,remaining=p.sailLeft;
 run(1);assert(!p.glide&&p.windLift===0);
 run(12,{jump:true,x:-1});assert(p.glide&&p.sailLeft<remaining);
 return {lift,climb:start-end}
}
const flat=glideTrial(false),bank=glideTrial(true);
assert.equal(flat.lift,0);assert(bank.lift>12&&bank.climb>45&&bank.climb>flat.climb+60);
init(15);run(3,{jump:true});run(13);assert(!p.glide);
init(15);p.y=100;p.ground=false;p.sailLeft=2;p.sailHold=12;
run(3,{jump:true});assert(!p.glide&&p.sailLeft===0);
run(70);assert(p.ground&&p.sailLeft===120);
for(const offset of [-45,50]){
 init(15,1,offset);run(1,D);assert(p.attack.cyclone);run(55);
 assert.equal(p.stats.hits,4);assert(o.damage>13&&m.lastHitInfo.angle<-60);assert(!p.glide);
}
init(15);p.y=o.y=180;p.ground=o.ground=false;run(1,D);run(54);assert.equal(p.stats.hits,4);
init(15);m.s.arena=false;run(1,D);assert.equal(p.attack.action,'glide');
console.log('PASS jump hold, pull-up, flight budget, grounded and aerial four-hit cyclone, legacy isolation');
for(const dir of [-1,1])for(const index of [0,1]){
 init(25);const pl=m.stage.platforms[index],edge=dir<0?pl.x:pl.x+pl.w;
 Object.assign(p,{x:edge-dir*2,y:pl.y,ground:true,groundOn:pl,vx:dir*6});
 o.x=480;
 run(1,{special:true,x:dir});run(40,{x:dir});
 assert.equal(p.x,edge-dir);assert.equal(p.groundOn,pl);assert.equal(p.vx,0);
 run(1);run(1,{jump:true});run(3,{jump:true});run(1,{special:true,x:dir});run(8,{x:dir});
 assert((p.x-edge)*dir>60);assert(!p.ground);
}
init(25);const lip=m.stage.platforms[0].x+m.stage.platforms[0].w;
p.x=lip-65;o.x=lip+7;run(1,S);run(10);
assert.equal(p.x,lip-1);assert.equal(p.face,1);assert(o.damage>0);
console.log('PASS grounded warp stays on both edges and upper platforms, airborne warp clears edge, outward hit faces target');
// Captures finish even with no throw input. Buffered attacks cannot turn them into pummels.
for(const [id,dist,damage,label] of [[4,64,15,'金剛返し'],[28,64,18,'岩盤落とし'],[29,100,10,'舌の投石機'],[22,120,12,'深淵の咆哮']]){
 init(id,0,dist);run(1,id===22?N:S);
 for(let i=0;i<35&&!p.hold;i++)run(1);
 assert(p.hold?.finish);run(3,{attack:true,y:1},{grab:true,x:-1});
 for(let i=0;i<30&&p.hold;i++)run(1);
 assert(!p.hold&&o.heldBy===null);assert.equal(o.damage,damage);assert.equal(m.lastHitInfo.label,label);
 if(id===4)assert(o.vx<0);if(id===28)assert(m.lastHitInfo.vy>0&&o.launch.bounced&&o.vy<0);
 if(id===29)assert(o.vy<0&&Math.abs(o.vy)>Math.abs(o.vx));if(id===22)assert(o.vx>0&&Math.abs(o.vy)<o.vx);
}
init(4,0,45);run(1,{grab:true});run(14);assert(p.hold&&!p.hold.finish);
init(29,0,155);run(1,N);run(30);assert.equal(o.damage,8);assert(!p.hold);
init(29,0,90);run(1,S,{guard:true});run(35,{},{guard:true});assert.equal(o.damage,10);
for(const [id,dir,index] of [[1,8,0],[1,2,1],[11,8,0],[11,4,1],[11,6,2],[20,4,0],[20,6,1]]){
 init(id,0,330);run(20,id===11?D:N);const a=p.attack;assert(a.wait);assert(!m.bolts.length);
 run(3,{special:true,x:dir===4?-1:dir===6?1:0,y:dir===8?-1:dir===2?1:0});run(2);
 assert.equal(a.choice,index);assert(a.picked);
 if(id===11)assert.equal(p.relay,index);
 if(id===20){assert.equal(p.relic,5);assert.equal(m.bolts.length,index===0?2:1)}
 if(id===1)assert(index===0?m.bolts[0].vy<-5:m.bolts[0].a.burn)
}
init(11);run(1,D);run(14);assert.equal(p.relay,1);
for(const face of [1,-1])for(const [id,motion,name,key='special'] of [[14,'26','環拳弾'],[14,'62','昇環拳'],[14,'623','昇環拳'],[14,'426','灼紋弾'],[14,'62','雷環拳','attack'],[19,'24','反転蹴','attack'],[19,'2626','双焔陣'],[19,'236236','双焔陣'],[19,'41236','灼熱晶弾']]){
 init(id,0,260);p.face=face;p.x=480;
 for(const n of motion)run(5,{x:face*(n==='4'||n==='1'?-1:n==='2'?0:1),y:Number(n)<=3?1:0});
 run(8);run(1,{[key]:true});assert(p.attack.label.includes(name),motion+' '+p.attack.label);assert.equal(p.attack.face,face)
}
init(14);run(1,{y:1});run(1,{x:1});run(18);run(1,N);assert(p.attack.palm);
console.log('PASS four forced throws, normal grab, mound, seven icon options, mirrored simplified and full motions');
