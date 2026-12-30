import assert from 'node:assert/strict';
import {newMatch,applyHit,step,blank,FIGHTERS} from '../src/engine.mjs';
import {startFeats,earnedFeats,featCatalog} from '../src/feats.mjs';
import {accountAction} from '../src/profile.mjs';
const catalog=featCatalog(FIGHTERS);
assert.equal(catalog.length,116);
assert.equal(new Set(catalog.map(a=>a.title)).size,116);
assert(catalog.every(a=>a.title&&a.desc&&a.lore));
function duel(){
 const m=newMatch({mode:'online',arena:true,p1:0,p2:1,stage:3,stocks:3,seed:17});
 startFeats(m);m.count=0;m.frame=200;m.left=1200;
 for(const p of m.players)p.inv=0;
 return m;
}
const tick=m=>{m.freeze=0;step(m,m.players.map(()=>blank()))};
function strike(m,opts={}){
 const [p,v]=m.players;
 assert(applyHit(m,p,v,{kind:'attack',air:true,airMove:'back',dir:'back',face:1,k:11,growth:.12,dmg:15,angle:-.2,...opts},{x:v.x,y:v.y}));
}
const m=duel(),[p,v]=m.players;
p.lives=1;tick(m);v.lives=2;tick(m);
v.lives=1;p.damage=155;tick(m);
strike(m);v.x=1100;tick(m);
assert.equal(m.winner,0);
const earned=earnedFeats(m,0);
for(const k of ['three','two','gap','behind','red','risky','air-back','end-air-back','hero-0'])assert(earned.includes(k),k);
assert(!earnedFeats(m,1).includes('air-back'));
const fall=duel();fall.players[1].lives=1;strike(fall);
Object.assign(fall.players[1],{launch:null,stun:0,x:1100});tick(fall);
assert(fall.over&&!earnedFeats(fall,0).includes('air-back'));
const loss=duel();strike(loss);loss.players[1].x=1100;tick(loss);
loss.players[0].lives=1;loss.players[0].x=-180;tick(loss);
assert(loss.winner===1&&earnedFeats(loss,0).includes('air-back')&&!earnedFeats(loss,0).includes('end-air-back'));
for(const [key,params] of [['full',{kind:'heavy',dir:'side',charge:100}],['throw-back',{kind:'throw',dir:'back'}],['special-up',{kind:'special',dir:'up'}],['meteor',{meteorHit:true,meteor:{precise:false},airMove:'down'}]]){
 const d=duel();d.players[1].lives=1;strike(d,{airMove:null,...params});d.players[1].x=1100;tick(d);
 assert(earnedFeats(d,0).includes('end-'+key),key);
}
let saved;
const ctx={storage:{transaction:f=>f({get:()=>structuredClone(saved),put:(k,v)=>saved=structuredClone(v)})}};
async function act(action,data={}){
 const r=await accountAction(ctx,new Request('https://internal/account/'+action,{method:'POST',body:JSON.stringify(data)}));
 return r.json();
}
const initial=await act('create');
assert.equal(initial.achievements.length,439);
assert.equal(initial.achievements.find(a=>a.id==='feat-hero-25').title,'？？？の称号');
assert((await act('title',{title:'feat-three'})).error);
await act('match',{id:'a',win:true,feats:earned,cpu:true});
await act('match',{id:'a',win:true,feats:['counter']});
assert.equal((await act('title',{title:'feat-three'})).titleName,'大逆転');
assert((await act('title',{title:'feat-counter'})).error);
assert(!(await act('get',{arena:true})).achievements.some(a=>a.id.startsWith('feat-')));
console.log('PASS 116 special titles, active launches, self-KO, defeat, comeback, masking, persistence and isolation');
