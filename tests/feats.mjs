import assert from 'node:assert/strict';
import {newMatch,applyHit,step,blank,FIGHTERS,STAGES} from '../src/engine.mjs';
import {startFeats,earnedFeats,featCatalog} from '../src/feats.mjs';
import {accountAction} from '../src/profile.mjs';
const catalog=featCatalog(FIGHTERS);
assert.equal(catalog.length,126);
assert.equal(new Set(catalog.map(a=>a.title)).size,126);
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
assert.equal(initial.achievements.length,430+4*STAGES.length);
assert.equal(initial.achievements.find(a=>a.id==='feat-hero-25').title,'？？？の称号');
assert((await act('title',{title:'feat-three'})).error);
await act('match',{id:'a',win:true,feats:earned,cpu:true});
await act('match',{id:'a',win:true,feats:['counter']});
assert.equal((await act('title',{title:'feat-three'})).titleName,'大逆転');
assert((await act('title',{title:'feat-counter'})).error);
const arenaRows=(await act('get',{arena:true})).achievements;
assert(arenaRows.some(a=>a.id==='feat-hero-25'&&a.title!=='？？？の称号'));
assert(!arenaRows.some(a=>a.stat==='unlockCount'||a.stat.startsWith('recruit:')));
assert.equal(new Set(arenaRows.map(a=>a.id)).size,arenaRows.length);
console.log('PASS 126 special titles, active launches, self-KO, defeat, comeback, masking, persistence and isolation');
import {modeCatalog,cpuAwards,bossAwards} from '../src/feats.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
const modes=modeCatalog(FIGHTERS);
assert.equal(new Set(modes.map(a=>a.title)).size,107);
for(const label of ['CPU戦','ストーリー','レイド'])assert.equal(modes.filter(a=>a.group===label).length,label==='ストーリー'?21:20);
const cpuMatch=duel();Object.assign(cpuMatch.s,{mode:'cpu',level:4});cpuMatch.players[1].lives=1;
strike(cpuMatch);cpuMatch.players[1].x=1100;tick(cpuMatch);
const got=cpuAwards(cpuMatch);
for(const key of ['end-air-back','cpu-peak','cpu-hero-0','cpu-sky'])assert(got.includes(key),key);
cpuMatch.s.challenge=25;assert.deepEqual(cpuAwards(cpuMatch),[]);
const K=createExpeditionKernel({newMatch,step,blank,applyHit,startFeats});
const story=K.make([{id:'solo',fighter:0}],'story',0,false);
story.intro=0;story.pairs.solo.players[1].lives=1;
strike(story.pairs.solo);story.pairs.solo.freeze=0;story.pairs.solo.players[1].x=1100;
K.step(story);
assert.equal(story.status,'won');
const book=bossAwards(story,story.players[0]);
assert(book.includes('story-rival')&&book.includes('end-air-back')&&!book.includes('story-crown'));
for(const tier of ['normal','hard','abyss']){
 const s=K.make([{id:'solo',fighter:0}],'story',1,tier);
 s.status='won';
 const got=bossAwards(s,s.players[0]);
 assert.equal(got.includes('story-sun'),tier!=='normal');
 assert.equal(got.includes('story-abyss'),tier==='abyss')
}
const raid=K.make([{id:'one',fighter:0},{id:'two',fighter:1}],'raid');
for(let round=0;round<3;round++){
 raid.intro=0;raid.boss.hp=1;raid.boss.x=250;K.step(raid);
 for(let j=0;j<45&&raid.form===round&&!raid.tower;j++)K.step(raid,{one:{attack:true}});
 assert.deepEqual(bossAwards(raid,raid.players[0]),[])
}
assert(raid.tower);
raid.tower.scroll=raid.tower.summit;
Object.assign(raid.players[0],{x:480,y:206,vy:3,ground:false});
K.step(raid);
assert.equal(raid.status,'running');assert.equal(raid.form,3);
assert.deepEqual(bossAwards(raid,raid.players[0]),[]);
raid.intro=0;raid.boss.hp=1;raid.boss.x=250;K.step(raid);
for(let j=0;j<45&&raid.status==='running';j++)K.step(raid,{one:{attack:true}});
assert.equal(raid.status,'won');
const prize=bossAwards(raid,raid.players[0]);
for(const k of ['raid-first','raid-finish','raid-duo','raid-hero-0'])assert(prize.includes(k),k);
assert.deepEqual(bossAwards(raid,raid.players[1]),[]);
assert(!JSON.stringify(K.snapshot(raid)).includes('bossBook'));
console.log('PASS CPU, rival, co-op raid damage and last hit, 61 mode titles and 46 shared victories');
const aliases=initial.achievements.filter(a=>a.id.startsWith('alias-'));
assert.equal(aliases.length,48);
assert.equal(new Set(aliases.map(a=>a.title)).size,48);
assert.equal((await act('title',{title:'alias-three'})).titleName,'終焉を覆す叛逆者');
assert((await act('title',{title:'alias-raid-solo'})).error);
console.log('PASS 48 alternate titles, prior unlocks, equipment and locked state');
const pairs=[...catalog,...modes].filter(a=>a.fighter!=null);
assert.equal(new Set(pairs.map(a=>a.title)).size,92);
for(const [i,f] of FIGHTERS.entries()){
 const pair=pairs.filter(a=>a.fighter===i);
 if(f.regalia){assert.equal(pair.length,0);continue}
 assert.equal(pair.length,2);
 assert(pair.every(a=>!a.title.includes(f.name)));
}
saved.stats.fighters[0]=50;
for(const n of [1,5,15,30,50]){
 saved.title='fighter-0-'+n;
 const data=await act('get');
 assert.equal(data.title,'fighter-0-1');
 assert.equal(data.titleName,'朧夜の抜け忍');
}
saved.stats.fighters={};
for(const mode of ['cpu','story','raid']){
 const key=mode+'-hero-0';
 saved.feats={[key]:true};
 saved.title='feat-'+key;
 assert.equal((await act('get')).titleName,'朧夜の抜け忍');
}
console.log('PASS 46 unique pairs and legacy equipment migration');
const recruitment=p=>p.achievements.filter(a=>a.group==='参戦記念');
assert.equal(recruitment(initial).length,30);
assert(recruitment(initial).every(a=>!a.unlocked&&a.title==='？？？の称号'));
assert((await act('title',{title:'recruit-25'})).error);
saved.stats.athletic=1;
assert((await act('unlock',{fighter:25})).error);
await act('points',{kind:'training',event:crypto.randomUUID(),counters:{combo:4,ko:1}});
const joined=await act('unlock',{fighter:25});
assert.equal(recruitment(joined).filter(a=>a.unlocked).length,1);
assert.equal((await act('title',{title:'recruit-25'})).titleName,'黒猫に選ばれし者');
saved.unlocked=recruitment(initial).map(a=>a.fighter);
const retro=await act('get');
assert(recruitment(retro).every(a=>a.title&&a.unlocked&&a.progress===1));
assert.equal(new Set(recruitment(retro).map(a=>a.title)).size,30);
assert(!recruitment(retro).some(a=>retro.achievements.some(b=>b.id!==a.id&&b.title===a.title)));
assert(retro.achievements.filter(a=>a.stat==='unlockCount').every(a=>a.unlocked));
saved.unlocked=[6,8,10,11,12,13,14,15];saved.title='recruit-6';
const old=await act('get');
assert.equal(old.titleName,'仮面の下の盟友');
assert(!old.achievements.find(a=>a.id==='pact-28').unlocked);
saved.stats.practiceKo=100;
await act('unlock',{fighter:25});
const migrated=await act('unlock',{fighter:26});
assert(migrated.achievements.find(a=>a.id==='pact-8').unlocked);
assert(!migrated.achievements.find(a=>a.id==='unlock-10').unlocked);
console.log('PASS 30 challengers, legacy equipment, masking and milestones');
