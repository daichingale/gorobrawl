import fs from 'node:fs';
function modeClient(){
 const seen=new WeakSet();
 const guestKey='gorobrawl.guest.titles';
 const catalog=[...featCatalog(FIGHTERS),...modeCatalog(FIGHTERS)];
 function read(key){
  try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[]}catch{return []}
 }
 function store(key,values){try{localStorage.setItem(key,JSON.stringify(values))}catch{}}
 function guestRows(keys){
  return catalog.filter(a=>keys.includes(a.stat.slice(5))&&(a.fighter==null||unlockedFighter(a.fighter)));
 }
 function guest(keys){
  const old=read(guestKey),fresh=guestRows(keys.filter(k=>!old.includes(k)));
  store(guestKey,[...new Set([...old,...keys])]);achievementNotice(fresh);
 }
 function renderGuest(){
  const target=$('guestTitles');target.textContent='';
  const rows=guestRows(read(guestKey));
  $('guestTitleCount').textContent='獲得した称号 · '+rows.length;
  for(const a of rows){
   const card=makeProfileNode('article',null,'achievement-row earned');
   card.appendChild(makeProfileNode('b',a.title));card.appendChild(makeProfileNode('small',a.desc));target.appendChild(card);
  }
  if(!rows.length)target.textContent='CPU戦・ストーリー・レイドで獲得できます。';
 }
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
 return {cpuEnd,storyEnd,guest,renderGuest,flush,startFeats,observeFeats,parryFeat,hitFeat,outFeat};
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
export function modeHtml(html,hooks){
 const lib=fs.readFileSync(new URL('../src/feats.mjs',import.meta.url),'utf8').replaceAll('export function ','function ');
 function patch(from,to){
  if(!html.includes(from))throw Error('Missing mode marker '+from);
  html=html.replace(from,()=>to);
 }
 for(const [marker,hook] of hooks)patch(marker,'modeTitles.'+hook+marker);
 patch('const PROFILE_KEY=',`const modeTitles=(()=>{${lib}\nreturn (${modeClient.toString()})();})();
 const privateFight=(${privateBattle.toString()})();
 const PROFILE_KEY=`);
 patch('newMatch(settings);selectBattleTrack','newMatch(settings);if(mode==="cpu"&&settings.challenge==null)modeTitles.startFeats(match);selectBattleTrack');
 patch("if(match.course){trackAthletic();return}let ko=","modeTitles.cpuEnd(match);if(match.course){trackAthletic();return}let ko=");
 patch('({newMatch,step,blank,applyHit})','({newMatch,step,blank,applyHit,startFeats:modeTitles.startFeats})');
 patch("finished=true;show('expResult',true);","finished=true;if(kind==='story')modeTitles.storyEnd(s);show('expResult',true);");
 patch("if(m.type==='welcome'){myId=m.id;", "if(m.type==='raidTitles'){if(m.saved&&profileKey)profileQueue('get').catch(()=>profileStatus('称号の再読込に失敗しました'));else if(!profileKey&&m.keys)modeTitles.guest(m.keys);else if(m.saved===false)set('expStatus','称号を保存できませんでした。');return}if(m.type==='welcome'){myId=m.id;");
 patch('profileData=data;profileRefreshLocks();','profileData=data;modeTitles.flush();profileRefreshLocks();');
 patch('<div id="guestChallenges"','<details><summary id="guestTitleCount">獲得した称号</summary><div id="guestTitles" class="profile-list"></div></details><div id="guestChallenges"');
 patch("$('profileGuestProgress').hidden=!!profileData;","$('profileGuestProgress').hidden=!!profileData;if(!profileData)modeTitles.renderGuest();");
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
