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

// Default and migrated weights, including the sparse stage banks.
assert.equal(run('Object.keys(chapterCatalog).length'),60);
assert.equal(run('musicOdds.weights("menu").length'),6);
run('musicOdds.set("menu",[0,5,0,0])');
assert.equal(run('musicOdds.pick("menu",.99999)'),1);
assert.equal(run('localPool.read().length'),11);
run('guestProgress.ko=45;renderHomeProgress()');
assert.equal(run('localPool.read().length'),23);
for(const [i,stage] of E.STAGES.entries()){
 const bank=run('STAGE_MUSIC_BANK['+(stage.base??i)+']');
 assert.equal(run('musicOdds.weights('+i+').length'),bank.length);
 for(const [j,name] of bank.entries()){
  const selected=run('selectBattleTrack('+i+','+((j+.5)/bank.length)+')');
  assert.equal(selected.name,name);
  if(stage.need||j>=3){
   assert(run('battleMusicSource(battleTrack)').endsWith('/audio/chapter/'+name+'.mp3'));
   assert(require('fs').statSync('public/audio/chapter/'+name+'.mp3').size>4096)
  }
 }
}
console.log('PASS Chapter stages, menu migration and weighted audio paths');
