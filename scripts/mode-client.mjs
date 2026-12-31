import fs from 'node:fs';
function modeClient(){
 const seen=new WeakSet();
 const guestKey='gorobrawl.guest.titles';
 const catalog=[...featCatalog(FIGHTERS),...modeCatalog(FIGHTERS)];catalog.push(...alternateTitles(catalog));
 function read(key){
  try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[]}catch{return []}
 }
 function store(key,values){try{localStorage.setItem(key,JSON.stringify(values))}catch{}}
 function guestRows(keys){
  return catalog.filter(a=>(a.modeKeys??[a.stat.slice(5)]).some(k=>keys.includes(k))&&(a.fighter==null||unlockedFighter(a.fighter)));
 }
 function guest(keys){
  const old=read(guestKey),owned=new Set(guestRows(old).map(a=>a.id)),fresh=guestRows(keys).filter(a=>!owned.has(a.id));
  store(guestKey,[...new Set([...old,...keys])]);achievementNotice(fresh);
 }
 const recruits=recruitTitles(FIGHTERS,HIDDEN_FIGHTERS);
 function recruitName(id){return recruits.find(a=>a.fighter===id)?.title}
 function guestCollection(){return [...recruitTitles(FIGHTERS,formerRecruits(guestProgress.unlocked)),...recruits.filter(a=>unlockedFighter(a.fighter)),...guestRows(read(guestKey))].map(a=>({...a,unlocked:true,progress:1}))}
 const busy=new Set(),pending=new Map();
 const queueKey=()=> 'gorobrawl.results.'+profileKey.slice(0,16);
 function queue(key){if(!pending.has(key))pending.set(key,read(key));return pending.get(key)}
 async function flush(){
  if(!profileKey||!profileData)return;
  const key=queueKey(),items=queue(key);if(busy.has(key)||!items.length)return;
  busy.add(key);
  try{while(items.length&&profileKey&&queueKey()===key){
   await profileQueue('soloResult',items[0]);items.shift();store(key,items);
  }}catch{profileStatus('称号は接続回復後に再保存します。')}finally{busy.delete(key)}
 }
 function submit(result,mode,keys,win){
  if(seen.has(result))return;seen.add(result);
  if(!profileKey){guest(keys);return}
  const key=queueKey(),items=queue(key);
  items.push({mode,keys,win,event:randomEvent()});store(key,items);flush();
 }
 function cpuEnd(m){
  if(!m.over||m.s.mode!=='cpu'||m.s.challenge!=null||m.rule||!records.has(m)||seen.has(m))return;
  submit(m,'cpu',cpuAwards(m),m.winner===0);
 }
 function storyEnd(s){submit(s,'story',bossAwards(s,s.players[0]),s.status==='won')}
 window.addEventListener('online',flush);
 return {cpuEnd,storyEnd,recruitName,guest,guestCollection,flush,startFeats,observeFeats,parryFeat,hitFeat,outFeat};
}
function privateBattle(){
 let pending=null,active=false,timer;
 function reset(){pending=null;clearTimeout(timer)}
 function refresh(){
  const b=$('privateChallenge'),n=readyChallenges().length;
  b.hidden=!roomState||!n;b.disabled=pending!==null||!!roomState?.running&&onlineSeat>=0;
  b.textContent='個人挑戦 · '+n+'体（観戦なし）';
  b.onclick=()=>{const a=readyChallenges()[0];if(a)startChallenge(a.id)};
 }
 function start(id){
  if(!roomState||scene!=='lobby'||pending!==null||roomState.running&&onlineSeat>=0)return;
  closeProfile();closeArenaFighter();pending=id;refresh();
  timer=setTimeout(()=>{if(pending!==null){reset();refresh();$('onlineStatus').textContent='移動を確認できません。再度お試しください。'}},6000);
  roomSend({type:'zone',zone:'lounge'});
 }
 function confirm(){
  if(pending===null||myZone()!=='lounge'||scene!=='lobby')return;
  const id=pending;reset();refresh();
  if(!readyChallenges().some(a=>a.id===id))return;
  active=true;watchPending=false;roomPractice=false;clearDanmaku();
  $('onlineLobby').hidden=true;$('battleQueue').hidden=true;
  startChallenge(id,true);
  if(scene!=='game'){active=false;$('onlineLobby').hidden=false}
 }
 function back(){active=false;if(roomState)returnOnline(false);else endToMenu()}
 function disconnect(){reset();return active}
 return {start,confirm,refresh,reset,back,disconnect,get active(){return active}};
}
export function modeHtml(html,hooks,arena=false){
 const lib=fs.readFileSync(new URL('../src/feats.mjs',import.meta.url),'utf8').replaceAll('export function ','function ');
 const profileButton='<button id="profileButton" type="button">プロフィール</button>';
 patch(profileButton,'');
 patch('<section class="menu" id="menu">',`<section class="menu" id="menu">
 <button type="button" id="profileButton" aria-haspopup="dialog" aria-controls="profileDialog">
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="9" r="3.2"/><path d="M5 19c2-7 12-7 14 0"/></svg>
  <span class="player-identity"><span id="playerHonor" hidden></span><b id="playerAccount">ゲスト</b></span>
  <span class="profile-link" id="profileLink">プロフィール</span>
 </button>`);
 patch('</style>',`#menu{row-gap:14px}
 #menu #profileButton{grid-column:1/-1;position:sticky;top:0;z-index:16;display:flex;align-items:center;justify-content:flex-start;gap:9px;text-align:left;min-width:0;width:100%;min-height:46px;padding:7px 12px;border:1px solid #776341;border-radius:3px;background:linear-gradient(105deg,#222630,#10161e 76%);color:#e5cd98;box-shadow:0 5px 12px #06090d66}
 #menu #profileButton:is(:hover,:focus-visible){border-color:#e6ca8d}
 #profileButton svg,.profile-link{flex:none}
 .player-identity{display:flex;align-items:baseline;min-width:0;gap:4px;flex:1}
 .player-identity>*{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #playerHonor{color:#e7c98d;font-size:13px}
 #playerAccount{color:#fff6e3;font-size:15px}
 .profile-link{border-left:1px solid #796744;padding-left:12px;font-size:12px}
 .profile-link:after{content:'›';margin-left:7px}
 @media(max-width:560px){
 #menu #profileButton{gap:7px;padding:5px 9px}
 .player-identity{flex-direction:column;gap:1px;line-height:1.32}
 .player-identity>*{max-width:100%}
 #playerHonor{font-size:11px}
 #playerAccount{font-size:14px}
 .profile-link{padding-left:8px}
 }
 @media(min-width:801px){#menu .arena-preview{top:60px}}
 </style>`);
 patch("$('profileButton').textContent=guest?'ログイン / プロフィール':profileData.titleName||'プロフィール';",`const title=profileData?.titleName||'',name=profileData?.name||'ゲスト';
 $('playerHonor').hidden=!title;
 $('playerHonor').textContent=title?'【'+title+'】':'';
 $('playerAccount').textContent=name;
 $('profileLink').textContent=guest?'ログイン / プロフィール':'プロフィール';
 $('profileButton').setAttribute('aria-label',(title?'【'+title+'】 ':'')+name+'のプロフィール'+(guest?'・ログイン':''));`);
 patch("$('profileButton').textContent=data.titleName?data.titleName:'プロフィール';",'');
 patch("$('profileButton').textContent='プロフィール';",'');
 if(!arena)patch("$('homeProgress').hidden=!ready.length&&!guest;","$('homeProgress').hidden=!ready.length;");
 patch("$('homeLogin').hidden=!guest;","$('homeLogin').hidden=true;");
 function patch(from,to){
  if(!html.includes(from))throw Error('Missing mode marker '+from);
  html=html.replace(from,()=>to);
 }
 for(const [marker,hook] of hooks)patch(marker,'modeTitles.'+hook+marker);
 patch('unlocked:g.unlocked.filter(id=>HIDDEN_FIGHTERS.some(a=>a.id===id))','unlocked:g.unlocked.filter(id=>Number.isInteger(id)&&id>=0&&id<FIGHTERS.length)');
 patch('const PROFILE_KEY=',`const modeTitles=(()=>{${lib}\nreturn (${modeClient.toString()})();})();
 ${arena?'':'const privateFight=('+privateBattle.toString()+')();'}
 const PROFILE_KEY=`);
 patch('newMatch(settings);selectBattleTrack','newMatch(settings);if(mode==="cpu"&&settings.challenge==null)modeTitles.startFeats(match);selectBattleTrack');
 patch("'新たなファイターが選択可能になりました。'","'称号【'+modeTitles.recruitName(id)+'】獲得！'");
 patch("if(match.course){trackAthletic();return}let ko=","modeTitles.cpuEnd(match);if(match.course){trackAthletic();return}let ko=");
 patch('({newMatch,step,blank,applyHit})','({newMatch,step,blank,applyHit,startFeats:modeTitles.startFeats})');
 patch("finished=true;show('expResult',true);","finished=true;if(kind==='story'&&chapter>=6)modeTitles.storyEnd(s);show('expResult',true);");
 patch("if(m.type==='welcome'){myId=m.id;", "if(m.type==='raidTitles'){if(m.saved&&profileKey)profileQueue('get').catch(()=>profileStatus('称号の再読込に失敗しました'));else if(!profileKey&&m.keys)modeTitles.guest(m.keys);else if(m.saved===false)set('expStatus','称号を保存できませんでした。');return}if(m.type==='welcome'){myId=m.id;");
 patch('profileData=data;profileRefreshLocks();','profileData=data;modeTitles.flush();profileRefreshLocks();');
 patch('<div id="guestChallenges"','<details><summary id="guestTitleCount">獲得した称号</summary><div id="guestTitles" class="profile-list"></div></details><div id="guestChallenges"');
 patch("$('profileGuestProgress').hidden=!!profileData;","$('profileGuestProgress').hidden=!!profileData;if(!profileData)modeTitles.renderGuest();");
 if(arena)return html;
 patch('<strong id="roomCodeLabel"></strong>','<strong id="roomCodeLabel"></strong><button id="privateChallenge" type="button" hidden title="席と順番待ちを離れ、本人だけで挑戦します">個人挑戦</button>');
 patch("function renderRoom(){if(!roomState)return;","function renderRoom(){if(!roomState)return;privateFight.refresh();");
 patch("function renderHomeProgress(){","function renderHomeProgress(){if(roomState)privateFight.refresh();");
 patch("b.disabled=!ready||scene==='game'||!!roomState;if(ready&&roomState)b.textContent='ルーム退出後に挑戦';","b.disabled=!ready||scene==='game'||!!roomState?.running&&onlineSeat>=0;if(ready&&roomState)b.textContent=b.disabled?'試合終了後に挑戦':'個人で挑戦（観戦なし）';");
 patch("function startChallenge(id){","function startChallenge(id,personal=false){if(roomState&&!personal)return privateFight.start(id);");
 patch("scene==='game'||roomState)return;closeProfile();challengeId=id","scene==='game'||(roomState&&!personal))return;closeProfile();challengeId=id");
 patch("p1:unlockedFighter(selected)?selected:0,p2:id","p1:personal&&unlockedFighter(+$('onlineFighter').value)?+$('onlineFighter').value:unlockedFighter(selected)?selected:0,p2:id");
 patch("renderRoom();if(previousHost","renderRoom();privateFight.confirm();if(previousHost");
 patch("if(msg.type==='error'){$('onlineStatus')","if(msg.type==='error'){privateFight.reset();privateFight.refresh();$('onlineStatus')");
 patch("onlineSeat=-1;openOnline();$('onlineStatus')","onlineSeat=-1;if(privateFight.disconnect())return;openOnline();$('onlineStatus')");
 patch("if(msg.type==='spectateStart'){","if(privateFight.active&&(msg.type==='snapshot'||msg.type==='spectateStart'))return;if(msg.type==='spectateStart'){");
 patch("mode==='online'||roomPractice?'ルームへ'","mode==='online'||roomPractice||privateFight.active&&roomState?'ルームへ'");
 html=html.replaceAll("()=>mode==='online'||roomPractice?returnOnline():endToMenu()","()=>privateFight.active?privateFight.back():mode==='online'||roomPractice?returnOnline():endToMenu()");
 patch("id==='battleQueue'?(!!me", "id==='battleQueue'?(privateFight.active||!!me");
 return html;
}
