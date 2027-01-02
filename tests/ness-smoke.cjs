const {fs,vm,assert,context,IDs,E}=require('./arena-harness.cjs');
assert.match(fs.readFileSync(process.argv[2],'utf8'),/ネス窓BRAWL/);
const run=src=>vm.runInContext(src,context);
// Ness has no gameUI volume panel. An unmuted selection must still complete.
assert.doesNotThrow(()=>run("(()=>{const prior=muted;try{muted=false;window.selectionCue('pick');window.selectionCue('ready')}finally{muted=prior}})()"));
assert.equal(IDs.start.disabled,false);
assert.equal(E.FIGHTERS.length,52);
assert.equal(E.HIDDEN_FIGHTERS.length,40);
assert.equal(run('FIGHTERS.filter((_,i)=>unlockedFighter(i)).length'),6);
assert.equal(run('FIGHTERS.every(f=>arenaLore[f.name]?.length===6)'),true);
const text=i=>run('arenaLore[FIGHTERS['+i+'].name][1]');
const name=i=>E.FIGHTERS[i].name;
assert(text(18).includes(name(10)+'の灯'));
assert(text(3).includes('硝晶'));
assert(text(17).includes(name(23)+'に'));
assert(text(19).includes(name(1)+'の'));
assert(text(12).includes(name(12)+'は'));
assert.equal(new Set(E.FIGHTERS.map(f=>f.name)).size,52);
for(const f of E.FIGHTERS.filter(f=>!f.regalia&&!f.banner))assert.match(f.name,/^\p{Script=Han}{1,5}$/u);
for(const ch of E.HIDDEN_FIGHTERS){
 const trial='challengeReady('+JSON.stringify(ch)+',';
 assert(!run(trial+'{totalKo:999,rounds:999,quotes:999,comments:999,likes:999,athletic:999,battlePoints:9999999,storyPoints:9999999})'));
 assert(run(trial+'{trials:{'+ch.id+':true}})'));
}
assert.match(run('challengeConditionText(HIDDEN_FIGHTERS[0])'),/練習モード/);
assert.match(run('challengeConditionText(HIDDEN_FIGHTERS[1])'),/隣/);
run('guestProgress.unlocked=[HIDDEN_FIGHTERS[2].id]');
assert.match(run('challengeConditionText(HIDDEN_FIGHTERS[1])'),/アスレチック/);
run('guestProgress.unlocked=[]');
const opts=()=>E.FIGHTERS.map((_,i)=>({value:String(i)}));
IDs.onlineFighter.options=opts();IDs.expHero.options=opts();
run('profileRefreshLocks()');
assert.equal(IDs.onlineFighter.options[12].textContent,'？？？');
IDs.arenaTitleStory.onclick();assert.equal(IDs.expHero.options[12].disabled,true);
IDs.arenaTitleHome.onclick();IDs.arenaTitleBattle.onclick();
run("guestProgress.trials={12:true};profileRefreshLocks();startChallenge(12)");
assert.equal(run('match.players[1].lives'),1);
assert.equal(run('match.players[0].lives'),3);
assert.equal(IDs.ceremonyTitle.textContent,'挑戦者が現れました。');assert(run('paused'));
IDs.ceremonyContinue.onclick();assert(!run('paused'));assert(IDs.ceremony.hidden);
run('match.over=true;match.winner=1;trackLocalProgress()');assert(!run('unlockedFighter(12)'));
run('begin(true)');assert.equal(IDs.ceremony.dataset.phase,'intro');IDs.ceremonyContinue.onclick();
run('match.over=true;match.winner=0;trackLocalProgress()');
assert.equal(IDs.ceremony.dataset.phase,'reveal');assert.equal(IDs.ceremonyTitle.textContent,name(12)+'参戦！！');
assert(run('unlockedFighter(12)'));assert(!run('roomAllowed(12)'));
run('endToMenu();choose(12)');
assert.equal(IDs.arenaPreviewName.textContent,E.FIGHTERS[12].name);
run("guestProgress.unlocked=HIDDEN_FIGHTERS.map(a=>a.id);profileRefreshLocks()");
for(let i=0;i<E.FIGHTERS.length;i++){
 if(E.FIGHTERS[i].regalia)continue;
 run('choose('+i+');openArenaFighter('+i+')');
 assert.equal(IDs.arenaPreviewName.textContent,E.FIGHTERS[i].name);
 assert(IDs.arenaLoreText.textContent.length>50);IDs.arenaFighterClose.onclick();
}
IDs.arenaTitleHome.onclick();IDs.arenaTitleStory.onclick();
assert.equal(IDs.expRouteName.textContent,E.FIGHTERS.at(-1).name+'の物語');
console.log('PASS Ness 46 profiles, lore, 40 locks, neighbor hints, 3 vs 1, loss, retry and reveal');
