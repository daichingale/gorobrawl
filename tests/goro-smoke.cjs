const {fs,vm,assert,context,IDs,E}=require('./arena-harness.cjs');
const titlePage=fs.readFileSync(process.argv[2],"utf8");
assert(titlePage.includes('class="title-chapter">暁の継承者'));
assert(titlePage.includes('id="skyOpen"'));
for(const sky of ["dawn","ice","sakura","lava","stars"])assert.equal(fs.readFileSync("public/skies/"+sky+".webp").toString("ascii",8,12),"WEBP");
assert.doesNotMatch(titlePage,/身内語録へ戻る/);
assert.match(titlePage,/<details class="quote-picker" hidden id="lobbyQuotePicker"/);
assert.match(titlePage,/<details class="dictionary-link"><summary>外部サービス連携<\/summary>.*dictionaryConnect/);
const run=src=>vm.runInContext(src,context);
assert.equal(IDs.start.disabled,false);
assert.equal(E.FIGHTERS.length,52);
assert.equal(E.FIGHTERS.slice(25,36).map(f=>f.name).join(' '),'NTW TST MWK DUH HNZ KTN IKG YKB TSR AYY IPK');
assert.equal(E.HIDDEN_FIGHTERS.length,30);
assert.equal(run('FIGHTERS.filter((_,i)=>unlockedFighter(i)).length'),16);
assert.equal(run('FIGHTERS.filter((_,i)=>unlockedFighter(i)&&roomAllowed(i)).map(f=>f.name).join(" ")'),'HAM TEM TKH KEV TNK AOB YOD AMA MNM KZ OKD IKS INM GNI KRS MMN');
assert.equal(run('FIGHTERS.every(f=>arenaLore[f.name]?.length===6)'),true);
const text=i=>run('arenaLore[FIGHTERS['+i+'].name][1]');
const name=i=>E.FIGHTERS[i].name;
assert(text(18).includes(name(10)+'の灯'));
assert(text(3).includes('硝晶'));
assert(text(17).includes(name(23)+'に'));
assert(text(19).includes(name(1)+'の'));
assert(text(25).includes(name(25)+'は'));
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
assert.equal(IDs.onlineFighter.options[25].textContent,'？？？');
IDs.arenaTitleStory.onclick();assert.equal(IDs.expHero.options[25].disabled,true);
IDs.arenaTitleHome.onclick();IDs.arenaTitleBattle.onclick();
run("guestProgress.trials={25:true};profileRefreshLocks();startChallenge(25)");
assert.equal(run('match.players[1].lives'),1);
assert.equal(run('match.players[0].lives'),3);
assert.equal(IDs.ceremonyTitle.textContent,'挑戦者が現れました。');assert(run('paused'));
IDs.ceremonyContinue.onclick();assert(!run('paused'));assert(IDs.ceremony.hidden);
run('match.over=true;match.winner=1;trackLocalProgress()');assert(!run('unlockedFighter(25)'));
run('begin(true)');assert.equal(IDs.ceremony.dataset.phase,'intro');IDs.ceremonyContinue.onclick();
run('match.over=true;match.winner=0;trackLocalProgress()');
assert.equal(IDs.ceremony.dataset.phase,'reveal');assert.equal(IDs.ceremonyTitle.textContent,name(25)+'参戦！！');
assert(run('unlockedFighter(25)'));assert(!run('roomAllowed(25)'));
run('endToMenu();choose(25)');
assert.equal(IDs.arenaPreviewName.textContent,E.FIGHTERS[25].name);
run("guestProgress.unlocked=HIDDEN_FIGHTERS.map(a=>a.id);profileRefreshLocks()");
for(let i=0;i<E.FIGHTERS.length;i++){
 if(E.FIGHTERS[i].regalia)continue;
 run('choose('+i+');openArenaFighter('+i+')');
 assert.equal(IDs.arenaPreviewName.textContent,E.FIGHTERS[i].name);
 assert(IDs.arenaLoreText.textContent.length>50);IDs.arenaFighterClose.onclick();
}
IDs.arenaTitleHome.onclick();IDs.arenaTitleStory.onclick();
assert.equal(IDs.expRouteName.textContent,E.FIGHTERS.at(-1).name+'の物語');
console.log('PASS GORO 44 lore, 28 locks, special conditions, 3 vs 1, guest unlock and story');
for(const id of [0,1,2,3,4,6,7,8,9,10]){
 const story=run('arenaLore[FIGHTERS['+id+'].name].join("")');
 assert.doesNotMatch(story,/彼女/);
 assert.match(story,/彼|弟の|青年|少年|息子/);
}
assert.match(text(7),/息子/);
Object.assign(context,{setTimeout:()=>1,clearTimeout:()=>{}});
run("guestProgress.unlocked=[];guestProgress.trials={25:true};profileRefreshLocks();scene='lobby';onlineId='self';roomState={code:'123456789ABC',seats:[null,null],members:[{id:onlineId,seat:-1,zone:'watch'}],queue:[]};globalThis.eventsSent=[];roomSocket={readyState:1,send(s){eventsSent.push(JSON.parse(s))}};privateFight.refresh();startChallenge(25)");
assert.equal(run('scene'),'lobby');
assert.equal(run('JSON.stringify(eventsSent)'),JSON.stringify([{type:'zone',zone:'lounge'}]));
run("roomState.members[0].zone='lounge';privateFight.confirm()");
assert(run("privateFight.active && mode==='cpu' && scene==='game' && challengeId===25"));
IDs.ceremonyContinue.onclick();
run('match.over=true;match.winner=0;trackLocalProgress()');
assert(run('unlockedFighter(25)&&eventsSent.length===1'));
assert.equal(IDs.ceremonyText.textContent,'称号【黒猫に選ばれし者】獲得！');
assert.equal(run("modeTitles.guestCollection().filter(a=>a.group==='参戦記念').length"),1);
IDs.ceremonyContinue.onclick();
IDs.rotation.selectedOptions=[{textContent:'連戦'}];
IDs.back.onclick();
assert(run("scene==='lobby'&&!privateFight.active&&roomState.code==='123456789ABC'"));
console.log('PASS private challenge and same-room return, no broadcast, Goro story roles');
run("applyProfile({name:'団長',titleName:'正面玄関はこちら',stats:{},achievements:[],unlocked:[]})");
assert.equal(IDs.playerAccount.textContent,'団長');
assert.equal(IDs.playerHonor.textContent,'【正面玄関はこちら】');
assert.equal(IDs.profileLink.textContent,'プロフィール・設定');
run("applyProfile({name:'団長',titleName:'',stats:{},achievements:[],unlocked:[]})");
assert(IDs.playerHonor.hidden);
run("profileData=null;renderHomeProgress()");
assert.equal(IDs.playerAccount.textContent,'ゲスト');
console.log('PASS persistent profile label and equipped title');
run('openProfile()');
assert.equal(run('gameUI.current'),0);
assert(IDs.prefPanel2.hidden);
IDs.prefTab3.onclick();
IDs.prefStick.value='130';IDs.prefStick.oninput();
assert.equal(run('gameUI.prefs.Stick'),130);
IDs.prefNotice.checked=false;IDs.prefNotice.oninput();
assert.equal(run('gameUI.prefs.Notice'),false);
IDs.resetPrefs.onclick();
assert.equal(run('gameUI.prefs.Stick'),100);
assert.equal(run('gameUI.prefs.Notice'),true);
console.log('PASS profile tabs, game options and reset');
let namedCount=0;
for(let i=0;i<E.FIGHTERS.length;i++){
 run('renderMoveGuide('+i+')');
 const table=IDs.moveTable.innerHTML;
 assert.doesNotMatch(table,/undefined|NaN|<b class="artName"><\/b>/);
 const names=table.match(/class="artName"/g).length;
 assert.equal(names,table.match(/<tr><td>/g).length);
 assert(names>=24);
 for(const label of ['弱1','ダッシュ攻撃','空中前','空中後ろ','下強打','つかみ中に弱','前投げ','後投げ','上投げ','下投げ'])assert(table.includes(label),i+' '+label);
 namedCount+=names;
}
for(const [id,labels] of [[6,['石英針','牙狼']],[11,['白霧','ボルト','始動']],[14,['秘伝・雷環拳']],[19,['秘伝・双焔陣']],[30,['あと５分']],[33,['Full Throttle','巻き戻し']]]){
 run('renderMoveGuide('+id+')');
 for(const label of labels)assert(IDs.moveTable.innerHTML.includes(label),label)
}
console.log('PASS Goro names and controls for '+namedCount+' entries across 52 fighters');
run(`{
 const cfg={mode:'cpu',stage:0,level:1,stocks:3};
 const hands=[[0,1,2,8,9],[3,4,5,6,7]];
 const d=draftMatch(newMatch,cfg,[[0,1,2],[3,4,5]],hands);
 if(!d.draft.pending.opening||d.draft.round||!resumeDraft(d))throw Error('reveal');
 if(d.count!==180)throw Error('opening countdown');
 d.players[0].lives=1;
 for(let j=0;j<3;j++){
  d.over=true;d.players[1].lives=0;d.winner=0;
  const frame=d.frame,left=d.left;
  advanceDraft(d,newMatch);
  if(j<2){
   if(d.count||d.freeze||d.players.some(p=>p.inv)||d.players[1].lives!==3)throw Error('relay handoff');
   if(d.draft.round!==j+1||d.draft.pending.fighters[1]!==3+j||d.draft.pending.stocks.join()!=='1,0')throw Error('draft results');
   if(!resumeDraft(d)||resumeDraft(d)||d.draft.pending)throw Error('manual resume');
   const x=d.players[0].x;
   step(d,[{...blank(),x:1},blank()]);
   if(d.frame!==frame+1||d.left!==left-1||d.players[0].x<=x)throw Error('immediate relay input');
  }
  if(j<2&&(d.over||d.players[1].type!==4+j||d.players[0].lives!==1))throw Error('draft order');
 }
 if(!d.over||d.winner!==0||d.draft.pending)throw Error('draft result');
 if(d.draft.records[0][0].taken!==9||d.draft.records[0][0].defeated.join()!=='3,4,5'||d.draft.records[1][0].taken!==2||d.draft.records[1][1].taken!==0)throw Error('individual records');
 const tie=draftMatch(newMatch,cfg,[[0,1,2],[3,4,5]],hands);
 resumeDraft(tie);
 tie.over=true;tie.players.forEach(p=>p.lives=0);
 advanceDraft(tie,newMatch);
 if(tie.draft.pending.winner!==-1||tie.players.some(p=>p.lives!==3)||tie.draft.at.join()!=='1,1')throw Error('double KO');
 resumeDraft(tie);tie.left=0;tie.over=true;advanceDraft(tie,newMatch);
 if(tie.draft.pending||!tie.over)throw Error('timeout must end the series');
 const s=squadMatch(newMatch,cfg,[[0,18,6,11,1],[5,4,3,2,7]]);
 const foe=s.players[1],stage=s.stage;foe.damage=99;
 for(const next of [18,6,11,1]){
  const p=s.players[0];p.dead=85;p.lives--;rotateStock(s,newMatch);
  if(s.players[0].type!==next||s.players[1]!==foe||foe.damage!==99||s.stage!==stage)throw Error('stock swap');
 }
 const t=newMatch({...cfg,mode:'training',p1:0,p2:1});
 for(let j=0;j<10;j++){
  t.frame=j;t.lastHitInfo={label:'弱1',damage:1};
  trainingHit(t,t.players[0],{kind:'attack',jab:1})
 }
 if(t.training.recentHits.length!==8||t.training.recentHits[0].label!=='袈裟時雨（弱1）')throw Error('hit history')
}`);
console.log('PASS Goro draft, stock rotation, practice history');
run(`{
 for(let id=0;id<FIGHTERS.length;id++)for(let color=0;color<8;color++){
  const m={s:{outfits:Array(4).fill({[id]:color})},players:Array.from({length:4},()=>({type:id}))};
  wardrobe.assign(m);
  if(m.players[0].outfit!==color||new Set(m.players.map(p=>p.outfit)).size!==4)throw Error('mirror '+id+' '+color)
 }
}`);
console.log('PASS Goro four-player mirrors across 52 fighters and 8 colours');
vm.runInContext(`(()=>{
 const cfg={mode:'cpu',stage:0,level:1,stocks:3},teams=[[0,1,2],[3,4,5]];
 const saved=match;
 const d=draftMatch(newMatch,cfg,teams,teams);
 for(const score of [[1,0],[0,1],[2,0],[0,2],[1,0]]){
  resumeDraft(d);d.over=true;
  d.players.forEach((p,i)=>p.lives=score[i]);advanceDraft(d,newMatch)
 }
 advanceDraft(d,newMatch);
 if(d.bouts.length!==5||d.bouts[1].start.join()!=='1,3')throw Error('series carry');
 match=d;drawMode.finalBoard();
 const html=$('resultStats').innerHTML;
 if((html.match(/class="boutPair"/g)||[]).length!==5||!html.includes('×2')||!html.includes('×1')||(html.match(/<em>撃破/g)||[]).length!==5||!html.includes('9 機奪取')||!html.includes('8 機奪取'))throw Error('split stock credit');
 const s=squadMatch(newMatch,cfg,teams);
 for(let i=0;i<3;i++){
  s.players[1].dead=85;s.players[1].lives--;s.over=i===2;
  rotateStock(s,newMatch);rotateStock(s,newMatch)
 }
 if(s.bouts.map(b=>b.ids[1]).join()!=='3,4,5')throw Error('final squad knockout');
 match=s;drawMode.finalBoard();
 if(!$('resultStats').innerHTML.includes('3 機奪取'))throw Error('squad totals');
 match=saved;
})()`,context);
console.log('PASS final series results, split credit, exact carry-over and last squad stock');
