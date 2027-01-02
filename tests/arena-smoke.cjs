const {fs,vm,assert,no,ctx,el,touchButtons,listeners,IDs,win,context,E}=require('./arena-harness.cjs');
vm.runInContext('profileRefreshLocks()',context);
assert.equal(E.FIGHTERS.length,52);assert.equal(E.HIDDEN_FIGHTERS.length,0);assert.equal(IDs.start.disabled,false);assert.equal(IDs.quickStart.disabled,false);assert.equal(IDs.arenaFighterDialog.open,false);
const pageSource=fs.readFileSync(process.argv[2],'utf8');
assert(pageSource.includes(E.FIGHTERS.length+'の誓い、永夜の巡礼'));
assert(pageSource.includes(E.FIGHTERS.length+'体のファイターから'));
assert(pageSource.includes('id="quickRoom"'));
assert(pageSource.includes('スマホは「みんなで対戦」からオンラインルームを使えます。'));
assert(pageSource.includes('<span>みんなで対戦</span><small>部屋を作る・友だちと参加・観戦</small>'));
assert(pageSource.includes('<h2>みんなで対戦</h2>'));
assert(pageSource.includes('id="arenaTitleSolo"')&&pageSource.includes('id="arenaTitleParty"'));
assert(pageSource.includes('ひとり用モード')&&pageSource.includes('みんな用モード'));
// The standalone title is a navigation layer; legacy battle and room paths remain intact.
assert.equal(IDs.arenaTitle.hidden,false);assert.equal(IDs.menu.hidden,true);
assert.equal(IDs.soloModeItems.hidden,false);assert.equal(IDs.partyModeItems.hidden,false);
IDs.arenaTitleSolo.onclick();assert.equal(IDs.soloModeItems.hidden,true);IDs.arenaTitleSolo.onclick();assert.equal(IDs.soloModeItems.hidden,false);
IDs.arenaTitleParty.onclick();assert.equal(IDs.partyModeItems.hidden,true);IDs.arenaTitleParty.onclick();assert.equal(IDs.partyModeItems.hidden,false);
IDs.arenaTitleBattle.onclick();assert.equal(IDs.arenaTitle.hidden,true);assert.equal(IDs.menu.hidden,false);
vm.runInContext('choose(18)',context);assert.equal(IDs.arenaPreviewName.textContent,'双葉');assert(IDs.arenaPreviewLore.textContent);
IDs.arenaPreviewDetail.onclick();assert.equal(IDs.arenaFighterDialog.open,true);IDs.arenaFighterClose.onclick();
IDs.arenaTitleHome.onclick();assert.equal(IDs.arenaTitle.hidden,false);
IDs.arenaTitleStory.onclick();assert.equal(IDs.arenaTitle.hidden,true);assert.equal(IDs.expStorySetup.hidden,false);
IDs.arenaTitleHome.onclick();assert.equal(IDs.arenaTitle.hidden,false);
// Keep the first encounter a surprise on the room entry screen.
const raidEntry=pageSource.split('id="expRaidEntry"')[1].split('id="expRoom"')[0];
assert.doesNotMatch(raidEntry,/<img|raidFace|ガルム|セレネ|王骸|ノクシア/);
for(const id of ['expCreate','expCode','expJoin','expRecent'])assert(raidEntry.includes('id="'+id+'"'));
IDs.arenaTitleRaid.onclick();assert.equal(IDs.expRaidSetup.hidden,false);IDs.arenaTitleHome.onclick();
IDs.arenaTitleOnline.onclick();assert.equal(IDs.onlineLobby.hidden,false);IDs.arenaTitleHome.onclick();assert.equal(IDs.arenaTitle.hidden,false);
IDs.arenaTitleBattle.onclick();vm.runInContext('choose(0)',context);
console.log('PASS ARENA: title navigation, selected fighter art and lore, direct entry to each mode, safe return to title');
const names=vm.runInContext('FIGHTERS.map(f=>brawlDisplayName(f))',context);assert.equal(new Set(names).size,52);assert(names.every(n=>/[\u3000-\u9fff]/.test(n)));
assert(vm.runInContext('FIGHTERS.every((f,i)=>unlockedFighter(i))',context));
for(let i=0;i<52;i++){const m=E.newMatch({mode:'cpu',p1:i,p2:(i+1)%36,stage:i%6,gimmicks:false,stocks:3,seed:123,level:2});m.count=0;for(let f=0;f<240;f++)E.step(m,[E.cpu(m,m.players[0],m.players[1],2),E.cpu(m,m.players[1],m.players[0],2)]);assert(m.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)))}
console.log('PASS ARENA: all 52 names, initial access, boot ready, 52 simulated bouts',names.join(' / '));
// Verify all new directional specials, including non-damaging utility actions.
const newSpecials=vm.runInContext("ARENA_ADDITIONS.flatMap((_,i)=>['neutral','side','up','down'].map(dir=>move(fighter(0,25+i,300,400,3),'special',dir,1)))",context);
assert.equal(newSpecials.length,108);assert.equal(new Set(newSpecials.map(a=>a.label)).size,108);
for(const a of newSpecials){assert(a.start>0&&a.active>0&&a.end>=a.start+a.active);assert(Number.isFinite(a.dmg));assert(a.r>0||a.projectile||a.action||a.counter)}
console.log('PASS ARENA: 108 distinct directional specials, hitboxes, projectiles and utility actions');
// Visual redesign is an Arena-only layer: exercise every stance/directional pose and form.
assert.equal(vm.runInContext('Object.keys(ARENA_EQUIPMENT).length',context),25);
assert.equal(vm.runInContext("FIGHTERS.slice(0,25).every(f=>!!ARENA_EQUIPMENT[f.role])",context),true);
vm.runInContext(`for(let i=0;i<FIGHTERS.length;i++){
 const p=fighter(0,i,300,400,3);const c=$('arenaPreviewArt').getContext('2d');
 for(const dir of ['neutral','side','up','down','back']){p.attack=move(p,'attack',dir,1);p.attack.t=p.attack.start+2;avatar(c,p,300,400,.92,1,10)}
 for(const dir of ['neutral','side','up','down']){p.attack=move(p,'special',dir,1);p.attack.t=p.attack.start+2;avatar(c,p,300,400,.92,1,12)}
 p.attack=null;avatar(c,p,300,400);if(p.twin)avatar(c,p.twin,340,400);if(i===6)avatar(c,{...p,f:NOVA_BEAST},300,400);if(i===11)for(let j=0;j<3;j++)avatar(c,{...p,f:RELAY_FORMS[j],relay:j},300,400);arenaPortrait(c,i,130,120);
}`,context);
console.log('PASS ARENA: 52 fighter drawings, all directional attacks, twin and alternate forms, equipment labels');
// Exercise room chat and rejoin without a real socket.
const saved=new Map();context.localStorage={getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};
context.location={protocol:'https:',host:'example.workers.dev',search:''};context.URL=URL;
const socketSends=[];let connectedURL='';
let lastSocket;context.WebSocket=class{constructor(url){connectedURL=url;this.readyState=1;lastSocket=this}send(v){socketSends.push(JSON.parse(v))}close(){}};
vm.runInContext("rememberRoom('ABCDEF012345')",context);
assert.equal(saved.get('brawlarena.lastRoom'),'ABCDEF012345');assert.equal(IDs.arenaRecent.hidden,false);
vm.runInContext("rejoinLastRoom()",context);
assert.equal(connectedURL,'wss://example.workers.dev/arena/room?code=ABCDEF012345');
vm.runInContext("roomState={code:lastRoomCode};scene='game';mode='online';onlineSeat=0;setArenaChat(true)",context);
assert.equal(IDs.gameChat.hidden,false);assert.equal(IDs.arenaGameChat.hidden,false);
assert(vm.runInContext("sendChat('対戦よろしく！')",context));assert.equal(socketSends.at(-1).text,'対戦よろしく！');
assert.equal(vm.runInContext("sendChat('連投')",context),false);
vm.runInContext("setArenaChat(false)",context);assert.equal(IDs.gameChat.hidden,true);
console.log('PASS ARENA: room saved, one-tap rejoin uses Arena endpoint, seated chat panel and cooldown');

assert.equal(IDs.lobbyAvatar.value,'auto');
vm.runInContext("scene='lobby';onlineSeat=-1;$('onlineFighter').value='6';$('onlineFighter').onchange()",context);
assert.equal(socketSends.at(-1).avatar,6);assert.equal(IDs.lobbyAvatar.value,'auto');assert.equal(saved.has('brawlarena.avatar'),false);
vm.runInContext("$('lobbyAvatar').value='0';$('lobbyAvatar').onchange();$('onlineFighter').value='17';$('onlineFighter').onchange()",context);
assert.equal(socketSends.at(-1).avatar,0);assert.equal(saved.get('brawlarena.avatar'),'0');assert.equal(vm.runInContext("arenaSavedFighter('brawlarena.avatar')",context),0);
vm.runInContext("$('lobbyAvatar').value='auto';$('lobbyAvatar').onchange();onlineSeat=0;$('onlineFighter').value='24';$('onlineFighter').onchange()",context);
assert.equal(saved.has('brawlarena.avatar'),false);assert.deepEqual(socketSends.at(-1),{type:'seat',outfits:'0'.repeat(36),seat:0,fighter:24,avatar:24});assert.equal(saved.get('brawlarena.onlineFighter'),'24');
console.log('PASS ARENA: automatic avatar, explicit fighter 0 override, return to automatic and seat synchronization');

const visualCards=[];IDs.arenaOnlinePickerGrid.appendChild=card=>visualCards.push(card);
vm.runInContext("closeArenaFighter();scene='lobby';onlineSeat=0;$('onlineFighter').disabled=false;syncArenaOnlinePicker()",context);
assert.equal(IDs.onlineFighterName.textContent,'鉱太');
IDs.onlineFighterPick.onclick();assert.equal(IDs.arenaOnlinePicker.open,true);assert.equal(visualCards.length,52);
assert(visualCards.every((card,i)=>Number(card.dataset.fighter)===i));
const grid=IDs.arenaOnlinePickerGrid,sendCount=socketSends.length;
grid.handlers.pointerdown[0]({pointerType:'touch',pointerId:40,clientX:10,clientY:100});
grid.handlers.pointermove[0]({pointerId:40,clientX:10,clientY:20});
visualCards[18].onclick({detail:1});assert.equal(socketSends.length,sendCount);assert.equal(IDs.arenaOnlinePicker.open,true);
grid.handlers.pointerdown[0]({pointerType:'touch',pointerId:41,clientX:10,clientY:100});
visualCards[18].onclick({detail:1});assert.equal(IDs.onlineFighter.value,'18');assert.equal(IDs.onlineFighterName.textContent,'双葉');assert.equal(IDs.arenaOnlinePicker.open,false);assert.equal(IDs.arenaFighterDialog.open,false);assert.deepEqual(socketSends.at(-1),{type:'seat',outfits:'0'.repeat(36),seat:0,fighter:18,avatar:18});assert.equal(socketSends.length,sendCount+1);
IDs.onlineFighterPick.onclick();vm.runInContext("$('onlineFighter').disabled=true;syncArenaOnlinePicker()",context);assert.equal(IDs.onlineFighterPick.disabled,true);assert.equal(IDs.arenaOnlinePicker.open,false);
IDs.onlineFighterPick.onclick();assert.equal(IDs.arenaOnlinePicker.open,false);
IDs.practiceFighterPick.onclick();assert.equal(IDs.arenaOnlinePicker.open,true);visualCards.at(-1).onclick({detail:0});assert.equal(IDs.practiceFighter.value,'51');assert.equal(IDs.practiceFighterName.textContent,names[51]);assert.equal(socketSends.length,sendCount+1);
vm.runInContext("$('onlineFighter').disabled=false;syncArenaOnlinePicker()",context);
console.log('PASS ARENA: visual 52-card online picker, scroll guard, one seat message, avatar synchronization, match lock and practice opponent');


vm.runInContext("scene='menu';pickArenaFighter(18)",context);
assert.equal(IDs.arenaFighterDialog.open,true);assert.equal(IDs.arenaFighterTitle.textContent,'双葉');assert(IDs.fighterDetail.textContent.includes('B人形'));assert.equal(IDs.arenaLoreTitle.textContent,'片方の葬儀');assert(IDs.arenaLoreText.textContent.includes('灯狐'));assert.equal(IDs.moveGuide.open,false);assert(IDs.moveTable.innerHTML.includes('<table>'));
vm.runInContext("closeArenaFighter();scene='lobby';$('onlineFighter').value='13';$('onlineFighter').onchange()",context);
assert.equal(IDs.arenaFighterDialog.open,true);assert.equal(IDs.arenaFighterTitle.textContent,'響');assert.equal(IDs.fighterDetail.textContent,vm.runInContext('FIGHTERS[13].desc',context));assert.equal(IDs.arenaLoreTitle.textContent,'傷に宿る合唱');
vm.runInContext("closeArenaFighter();$('arenaOnlineFighterInfo').onclick()",context);assert.equal(IDs.arenaFighterDialog.open,true);assert.equal(IDs.arenaFighterTitle.textContent,'響');
vm.runInContext("closeArenaFighter();$('practiceFighter').value='9';$('arenaPracticeFighterInfo').onclick()",context);assert.equal(IDs.arenaFighterTitle.textContent,'蒼羽');assert.equal(IDs.arenaFighterDialog.open,true);
vm.runInContext("closeArenaFighter();scene='game';openArenaFighter(0)",context);assert.equal(IDs.arenaFighterDialog.open,false);
vm.runInContext("scene='menu'",context);
const routes=vm.runInContext('nightWorld.journeys',context);
assert.equal(routes.length,52);
for(const {region,stage,place,memory} of routes)assert.ok(region.label&&stage>=0&&place&&memory);
const loreTitles=new Set(),loreTexts=new Set();for(let i=0;i<52;i++){vm.runInContext('openArenaFighter('+i+')',context);assert.equal(IDs.arenaFighterDialog.open,true);assert.equal(IDs.arenaFighterTitle.textContent,names[i]);assert(IDs.fighterDetail.textContent.length>0);assert.equal(IDs.arenaLore.hidden,false);assert(IDs.arenaLoreText.textContent.length>65);assert(IDs.arenaLorePlace.textContent.includes(routes[i].place));assert(IDs.arenaLoreSource.textContent.startsWith('— '));loreTitles.add(IDs.arenaLoreTitle.textContent);loreTexts.add(IDs.arenaLoreText.textContent);assert(IDs.moveTable.innerHTML.includes('<table>'));vm.runInContext('closeArenaFighter()',context)}
assert.equal(loreTitles.size,52);assert.equal(loreTexts.size,52);
const records=vm.runInContext('arenaLore',context);
const endings=new Set();
for(const name of names){const r=records[name];assert.equal(r.length,6);assert(r[1].length>100);assert(r[3].startsWith('「'));assert(r[4].length>10);assert(r[5].length>10);endings.add(r[5]);}
assert.equal(endings.size,52);assert(IDs.arenaPreviewQuote.textContent.startsWith('「'));
console.log('PASS ARENA: 52 unique connected lore records, vows, first chapter outcomes and finale epilogues');
console.log('PASS ARENA: all 52 fighter detail dialogs, roster and online access, move guide, close and game guard');

// A scroll gesture must not activate a roster card; a fresh tap still selects it.
vm.runInContext("scene='menu';choose(0);closeArenaFighter()",context);
IDs.roster.handlers.pointerdown[0]({pointerType:'touch',pointerId:1,clientX:50,clientY:200});
IDs.roster.handlers.pointermove[0]({pointerId:1,clientX:50,clientY:120});
vm.runInContext("arenaRosterTap(12,{detail:1})",context);assert.equal(vm.runInContext('selected',context),0);assert.equal(IDs.arenaFighterDialog.open,false);
IDs.roster.handlers.pointerdown[0]({pointerType:'touch',pointerId:2,clientX:50,clientY:200});
IDs.roster.handlers.pointerup[0]({pointerId:2,clientX:52,clientY:202});
vm.runInContext("arenaRosterTap(12,{detail:1})",context);assert.equal(vm.runInContext('selected',context),12);assert.equal(IDs.arenaFighterTitle.textContent,'飛燕');
vm.runInContext("closeArenaFighter()",context);
IDs.roster.handlers.pointerdown[0]({pointerType:'touch',pointerId:3,clientX:50,clientY:200});
IDs.roster.handlers.pointercancel[0]({pointerId:3});
vm.runInContext("arenaRosterTap(2,{detail:1})",context);assert.equal(vm.runInContext('selected',context),12);assert.equal(IDs.arenaFighterDialog.open,false);
vm.runInContext("arenaRosterTap(2,{detail:0})",context);assert.equal(vm.runInContext('selected',context),2);
console.log('PASS ARENA: scroll and cancelled touches ignored; new tap and keyboard select exactly one fighter');

// Two analog sticks can be held simultaneously in opposite directions.
vm.runInContext("closeArenaFighter();mode='cpu';scene='game';match=newMatch({mode:'cpu',p1:18,p2:0,stage:0,gimmicks:false,stocks:3,seed:123});match.count=0;clearInput()",context);
const pointer=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,pointerType:'touch',preventDefault:no});
IDs.stick.handlers.pointerdown[0](pointer(11,90,50));
IDs.twinStick.handlers.pointerdown[0](pointer(12,10,10));
let twinInputValue=vm.runInContext('inputFor(0)',context);assert(twinInputValue.x>.9&&twinInputValue.twin.x<-.6&&twinInputValue.twin.y<-.6);
const bAttack=touchButtons.find(b=>b.dataset.act==='battack');bAttack.handlers.pointerdown[0](pointer(13,50,50));bAttack.handlers.pointerup[0](pointer(13,50,50));
twinInputValue=vm.runInContext('inputFor(0)',context);assert.equal(twinInputValue.attack,false);assert.equal(twinInputValue.twin.attack,true);assert(twinInputValue.twin.dirs.attack.x<-.6);
IDs.twinStick.handlers.pointercancel[0](pointer(12,10,10));twinInputValue=vm.runInContext('inputFor(0)',context);assert(twinInputValue.x>.9);assert.equal(twinInputValue.twin.x,0);assert.equal(twinInputValue.twin.y,0);
vm.runInContext("clearInput();keys.add('KeyD');keys.add('KeyZ')",context);twinInputValue=vm.runInContext('inputFor(0)',context);assert.equal(twinInputValue.x,1);assert.equal(twinInputValue.twin.x,-1);
const twinMatch=E.newMatch({mode:'cpu',p1:18,p2:0,stage:0,gimmicks:false,stocks:3,seed:123});twinMatch.count=0;const aStart=twinMatch.players[0].x,bStart=twinMatch.players[0].twin.x;
for(let i=0;i<15;i++)E.step(twinMatch,[{...E.blank(),x:1,twin:{...E.blank(),x:-1}},E.blank()]);
assert(twinMatch.players[0].x>aStart+20&&twinMatch.players[0].twin.x<bStart-20);
console.log('PASS ARENA: simultaneous independent sticks, directional B attack, release isolation, keyboard, and independent engine movement');

vm.runInContext("scene='menu';$('expStoryOpen').onclick()",context);
assert.equal(IDs.expedition.hidden,false);assert.equal(IDs.expStorySetup.hidden,false);
const introductions=new Set();
for(const [id,f] of E.FIGHTERS.entries()){
 if(!f.banner)continue;
 IDs.expHero.value=String(id);IDs.expHero.onchange();
 const intro=IDs.expRouteText.textContent;
 assert.ok(intro?.length>20&&!intro.includes('undefined'),f.name);
 introductions.add(intro)
}
assert.equal(introductions.size,8);
IDs.expHero.value='18';IDs.expHero.onchange();assert.match(IDs.expRouteText.textContent,/姉の葉と妹の芽/);
assert.doesNotMatch(IDs.expRouteText.textContent,/人形師|王座|オルド/);
assert.match(IDs.expPromise.textContent,/ふたりで帰ろう/);
IDs.expStoryStart.onclick();assert.equal(IDs.expGame.hidden,false);
assert.equal(vm.runInContext('scene',context),'expedition-game');
IDs.expBattleLeave.onclick();assert.equal(IDs.expSetup.hidden,false);IDs.expLeave.onclick();assert.equal(IDs.menu.hidden,false);
IDs.expRaidOpen.onclick();assert.equal(IDs.expRaidSetup.hidden,false);IDs.expCreate.onclick();assert(connectedURL.startsWith('wss://example.workers.dev/arena/raid?create=1&outfit=0&fighter='));
context.location.origin='https://example.workers.dev';
const raidToken='1234567890abcdef1234567890abcdef',raidCode='ABCDEF000001';
lastSocket.onmessage({data:JSON.stringify({type:'welcome',id:'raid-me',resume:raidToken,fighter:2})});
lastSocket.onmessage({data:JSON.stringify({type:'room',room:{code:raidCode,host:'raid-me',hard:false,running:false,reserved:0,members:[{id:'raid-me',label:'ME',fighter:2}]}})});
assert.equal(JSON.parse(saved.get('brawlarena.raid.recent')).code,raidCode);assert.equal(IDs.expRecent.hidden,false);
IDs.expShowQR.onclick();assert.equal(IDs.expInviteDialog.open,true);assert.equal(IDs.expQrURL.value,'https://example.workers.dev/arena/?raid='+raidCode);assert(IDs.expQR.width>100);IDs.expQrClose.onclick();
IDs.expRaidBack.onclick();IDs.expRecent.onclick();assert(connectedURL.includes('code='+raidCode)&&connectedURL.includes('resume='+raidToken));
console.log('PASS ARENA: raid QR, private resume token, previous room shortcut');
IDs.expLeave.onclick();console.log('PASS ARENA: story and raid navigation, hero lore, start and exit');

vm.runInContext("mode='training';scene='game';settings={mode,p1:22,p2:0,stocks:3,stage:0};match=newMatch(settings)",context);
const changeDamage=(id,n)=>IDs[id].onchange({target:{value:String(n)}});
const damagePair=()=>vm.runInContext("match.players.map(p=>p.damage).join(',')",context);
changeDamage('trainDamage',75);changeDamage('trainSelfDamage',100);
assert.equal(damagePair(),'100,75');
vm.runInContext("match.players[0].damage=137;resetTrainingPosition('left')",context);
assert.equal(damagePair(),'100,75');
vm.runInContext('respawn(match,match.players[0]);respawn(match,match.players[1])',context);
assert.equal(damagePair(),'100,75');
changeDamage('trainSelfDamage',0);assert.equal(damagePair(),'0,75');
vm.runInContext("mode='cpu'",context);changeDamage('trainSelfDamage',150);
assert.equal(damagePair(),'0,75');
console.log('PASS independent training damage, recovery reset, respawn and mode guard');
// A long touch sustains special for directional choices. A released gesture's timer must not reactivate it.
const specialBtn=touchButtons.find(b=>b.dataset.act==='special'),holdTimers=[];
context.setTimeout=fn=>holdTimers.push(fn);
vm.runInContext('clearInput()',context);
specialBtn.handlers.pointerdown[0](pointer(510,42,42));
assert(!vm.runInContext('touch.special',context));holdTimers.shift()();
assert(vm.runInContext('touch.special',context));
specialBtn.handlers.pointerup[0](pointer(510,42,42));assert(!vm.runInContext('touch.special',context));
specialBtn.handlers.pointerdown[0](pointer(511,42,42));
specialBtn.handlers.pointerup[0](pointer(511,42,42));holdTimers.shift()();
assert(!vm.runInContext('touch.special',context));
console.log('PASS sustained touch and cancelled timer isolation');
{
 const markup=fs.readFileSync(process.argv[2],'utf8').split('<script>')[0];
 assert(markup.includes('飛燕は最大2回'));
 const ids=vm.runInContext('Object.keys(arenaNames)',context);
 assert(!new RegExp('\\b('+ids.join('|')+'|GOROBRAWL)\\b|語録|ネス窓|特おま','i').test(markup.replaceAll('https://gorobrawl.trombonedaidai.workers.dev/arena/','').replace(/<style>[\s\S]*?<\/style>/g,'')));
 assert(E.FIGHTERS.every(f=>!ids.includes(f.name)));
 for(let i=0;i<4;i++)assert.equal(typeof IDs['bot'+i].onclick,'function');
 console.log('PASS localized Arena help, roster and four CPU controls');
}
{
 const chooseSong=vm.runInContext('victoryFighter',context);
 const players=[0,1,2,3].map(i=>({i,type:10+i,team:i%2,lives:i===2?2:1,damage:i===0?5:20}));
 const team={rule:'team',winner:0,players};
 assert.equal(chooseSong({...team,seat:0}).type,10);
 assert.equal(chooseSong({...team,seat:2}).type,12);
 assert.equal(chooseSong({...team,seat:1}).type,12);
 players[2].lives=1;
 assert.equal(chooseSong({...team,seat:3}).type,10);
 assert.equal(chooseSong({...team,winner:-1}),undefined);
 console.log('PASS team victory music for each winner, opponents and draw');
}
{
 const page=fs.readFileSync(process.argv[2],'utf8');
 const root='https://gorobrawl.trombonedaidai.workers.dev/arena/';
 assert(page.includes('property="og:image" content="'+root+'moon.jpg"'));
 assert(page.includes('property="og:url" content="'+root+'"'));
 assert(!page.includes('暁の継承者')&&!page.includes('/goro/room'));
 assert(page.includes('id="arenaTitleLogo"><img')&&page.includes("let chosen='dawn'")&&page.includes("['eclipse','永夜の日食'"));
 for(const id of ['cupOpen','localDraw','onlineDraw','hitHistory','colorMain','colorRoom','artSearch','prefTab3','arenaMessageSave'])assert(page.includes('id="'+id+'"'));
 assert(vm.runInContext("FIGHTERS.every((f,i)=>unlockedFighter(i)&&goroArts[f.name]?.length===5)",context));
 IDs.arenaMessages.value='次もよろしく！\n次もよろしく！';
 IDs.arenaMessageSave.onclick();
 assert.equal(vm.runInContext("dictionaryPresets.filter(x=>x==='次もよろしく！').length",context),1);
 console.log('PASS Arena artwork, share URLs, all move books, message presets and shared modes');
}
