const {assert,context,vm,E,ctx}=require('./arena-harness.cjs');
const run=s=>vm.runInContext(s,context);
let created=0,plays=0;
context.Audio=class {
 constructor(){created++;this.paused=true}
 play(){plays++;this.paused=false}
 pause(){this.paused=true}
};
run("scene='game';mode='cpu';paused=false;muted=false;musicEnabled=true;");
for(const [stage,s] of E.STAGES.entries()){
 context.testMatch=E.newMatch({stage,arena:true,mode:'cpu',p1:0,p2:1,stocks:3});
 run("match=testMatch;selectBattleTrack(match.s.stage);");
 created=plays=0;
 run('for(let i=0;i<120;i++)syncBattleMusic()');
 assert.equal(created,1,s.name);assert.equal(plays,1,s.name);
 assert.equal(run('battleTrack.stage'),s.base??stage);
 run('syncBattleMusic(true)');assert.equal(created,1);
}
assert.deepEqual(Array.from(run("musicOdds.set('menu',[7,0,0,0]);musicOdds.weights('menu')")),[7,0,0,0,0,0,0,0,0,0,0]);
assert.deepEqual(Array.from(run("musicOdds.set('menu',[0,0,7,0]);musicOdds.weights('menu')")),[0,5,5,5,5,5,5,5,5,5,5]);
assert.deepEqual(Array.from(run("musicOdds.set('8',[1,0,0]);musicOdds.weights('8')")),[1,0,0,0,0,0,0,0,0,0,0]);
assert.equal(run("selectBattleTrack(8,.99).name"),'citadel-1');
assert.deepEqual(Array.from(run("musicOdds.set('menu',[0,0,0,0,8]);musicOdds.weights('menu')")),[0,0,0,0,8,0,0,0,0,0,0]);
assert.deepEqual(Array.from(run("musicOdds.set('menu',[4,4,4,4,4]);musicOdds.weights('menu')")),Array(11).fill(4));
assert.deepEqual(Array.from(run("musicOdds.set('menu',[0,0,0,0,0,0,9]);musicOdds.weights('menu')")),[0,0,0,0,0,0,9,0,0,0,0]);
const additions=run('musicOdds.additions');
assert.equal(new Set(additions.map(row=>row[0])).size,30);
const breaks=additions.filter(row=>row[6]);
assert.equal(breaks.length,18);
assert.equal(breaks.filter(row=>row[6].snare).length,5);
for(const [key,,,,bpm,scenes,{meters,ratio,odd,poly}] of breaks){
 assert.equal(meters.reduce((a,b)=>a+b),32,key);
 assert(new Set(meters).size>1 && Math.abs(odd-poly)>=4,key);
 assert(/^\d+:\d+$/.test(ratio)&&bpm>0,key);
 assert(scenes.every(name=>name==='menu'||E.STAGES.some(s=>s.name===name)),key);
 assert(require('node:fs').existsSync('public/arena/victory/'+key+'.mp3'),key)
}
for(const [i,stage] of E.STAGES.entries()){
 const pool=Array.from(run('musicOdds.pool('+i+')'));
 const extra=additions.filter(row=>row[5].includes(stage.name));
 assert(extra.length>=5,stage.name);
 assert.deepEqual(pool.slice(-extra.length),Array.from(extra,row=>row[0]));
 assert.equal(new Set(pool).size,pool.length)
}
context.screen={drawImage(){}};
const layer=run('landscapeLayer');
for(const [stage,sub] of [[0,false],[2,false],[6,true],[8,true],[10,true]]){
 const m=E.newMatch({stage,arena:true,mode:'cpu',p1:0,p2:1,stocks:3,gimmicks:true});
 const fixed=layer(context.screen,m);
 assert(fixed[0]);assert.equal(!!fixed[1],sub);
 m.stage.platforms.push({tempOwner:0,x:300,y:240,w:80});
 assert.equal(layer(context.screen,m),fixed);
 assert(!fixed[m.stage.platforms.length-1]);
 m.s.gimmicks=false;assert(layer(context.screen,m)[1]);
 assert(!layer(context.screen,{...m,course:{}}))
}
console.log('PASS one BGM instance per match, moving, vanishing and built platforms remain dynamic')
