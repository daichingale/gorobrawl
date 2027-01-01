import assert from 'node:assert/strict';
import {FIGHTERS,newMatch,step,blank,applyHit} from '../src/engine.mjs';
function build(party='stock',friendly=false,types=[25,0,1,2]){
 const seats=types.map((type,i)=>({label:'test'+i,team:i%2,type}));
 const m=newMatch({seats,seconds:60,party,friendly,seed:54});
 m.count=0;m.players.forEach((p,i)=>{p.inv=0;p.x=150+i*200});return m
}
function run(m,n,a={}){for(let i=0;i<n;i++)step(m,[{...blank(),...a}])}
const down={special:true,y:1};
let m=build();run(m,19,down);assert.ok(m.players[0].x>740&&m.players[3].x<260);
m=build('team',true);m.players[2].x=820;run(m,19,down);assert.ok(m.players[0].x<760&&m.players[3].x<260);assert.equal(m.players[2].x,820);
m=build();run(m,7,down);run(m,15);assert.ok(m.players[0].x<260);
for(const ff of [true,false]){
 m=build('team',ff,[21,1,2,3]);m.players.forEach((p,i)=>p.x=400+i*25);m.players[0].limit=100;run(m,18,down);
 assert.deepEqual(m.players.map(p=>p.damage),[0,28,ff?28:0,28]);
}
m=build('coins');run(m,1);
const [p,o]=m.players;
assert.equal(m.coins.length,3);applyHit(m,p,o,{kind:'attack',dir:'side',face:1,k:4,dmg:10,angle:-.35,growth:.08},{x:o.x,y:o.y});
assert.equal(m.coins.length,5);m.coins=[{x:p.x,y:p.y-24,vx:0,vy:0,age:12}];run(m,16);assert.equal(p.score,1);
p.y=1200;run(m,100);assert.equal(p.score,1);assert.equal(p.dead,0);m.left=1;run(m,1);assert.equal(m.winner,0);
m=build('throne');m.players[0].x=480;m.players[2].x=730;run(m,60);assert.equal(m.players[0].score,60);
m.players[1].x=460;run(m,60);assert.equal(m.players[0].score,60);run(m,600);assert.equal(m.zone,215);
m=build('team');m.players[1].lives=m.players[3].lives=1;m.players[1].y=1300;run(m,2);assert.ok(!m.over);m.players[3].y=1300;run(m,2);assert.equal(m.winner,0);
// A respawn delay must not decide the match, and simultaneous last-stock
// eliminations must still draw. Timed team results use damage as tiebreak.
m=build('team');m.players[1].dead=20;m.players[3].dead=20;
run(m,2);assert.equal(m.over,false);
m=build('stock');for(const p of m.players){p.lives=1;p.y=1300}
run(m,1);assert(m.over);assert.equal(m.winner,-1);
m=build('team');m.left=1;m.players[0].damage=10;run(m,1);assert.equal(m.winner,1);
m=build('coins');run(m,1);
m.players[0].x=m.players[1].x=270;
m.coins=[{x:270,y:m.players[0].y-24,vx:0,vy:0,age:12}];run(m,1);
assert.deepEqual(m.players.map(p=>p.score),[1,0,0,0]);
// No sorting is needed to play a quiet frame with four living fighters.
m=build('stock');const sort=Array.prototype.sort;let sorts=0;
try{
 Array.prototype.sort=function(...args){sorts++;return sort.apply(this,args)};
 run(m,20)
}finally{Array.prototype.sort=sort}
assert.equal(sorts,0);
for(let i=0;i<FIGHTERS.length;i+=4){
 const m=build(['stock','team','coins','throne'][i/4%4],false,[0,1,2,3].map(j=>(i+j)%FIGHTERS.length));m.players.forEach(p=>p.bot=true);
 run(m,5500);assert.ok(m.over);assert.ok(m.players.every(p=>Number.isFinite(p.x+p.y+p.damage+p.score)))
}
console.log('PASS party: swap, team damage, simultaneous area hits, coins, respawns, throne, elimination, '+FIGHTERS.length+' fighters');
