import {createPilgrimage,honorsCSS} from './pilgrimage.mjs';
import {soulStory} from './soul-story.mjs';
import {createRivalPlayer} from './rival-player.mjs';
import {mountBook} from './thread-book.mjs';
import {compileThreads} from './threads.mjs';
import {createAurelia} from './aurelia.mjs';
import {createEldias} from './eldias.mjs';
import {memories,storyReel,mountReel,cinemaCSS} from './ending.mjs';
import {sovereignArt} from './sovereign.mjs';
import {nemesisArt} from './nemesis.mjs';
import {battleStyle} from './arena-battle-style.mjs';
import {articulatedArt} from './arena-joints.mjs';
import {addRealms} from "./realms.mjs";
import {goroClient,goroLore,goroRoster,goroStory} from './goro.mjs';
import {ringLobby} from "./arena-ring.mjs";
import {addSoundTest} from "./arena-sound.mjs";
import {addVictory} from "./arena-victory.mjs";
import {adorn} from "./arena-crests.mjs";
import {partyClient} from "./party-client.mjs";
import {polishHall} from "./arena-hall.mjs";
import {applyClassicArt} from './arena-classic-art.mjs';
import {expandedArenaEngine,expandedArenaArt} from './arena-roster.mjs';
import {applyArenaOnlinePicker} from './arena-online-picker.mjs';
import {applyArenaPresentation,applyArenaAtmosphere} from './arena-presentation.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
import {mountRaidEnding} from './raid-ending.mjs';
import {createStoryRig} from './story-rig.mjs';
import {createRaidRig} from './raid-rig.mjs';
import {createRaidMotion} from './raid-motion.mjs';
import {paintFusion} from './raid-fusion.mjs';
import {createBarrage} from './barrage.mjs';
import {setupExpedition} from './expedition-client.mjs';
// Standalone public edition generated from the same battle engine.
import {names} from '../src/arena-names.mjs';
import {lore} from './arena-lore.mjs';
import {addChronicle} from './chronicle.mjs';
// Shared server engine accepts distinct twin axes, with legacy/shared input as fallback.
export function independentTwinEngine(source){
 const marker='function twinInput(input){return {...blank(),...(input.twin||input),x:input.x,y:input.y,twin:undefined}}';
 if(!source.includes(marker))throw Error('Twin engine marker missing');
 return source.replace(marker,'function twinInput(input){const q=input.twin||input;return {...blank(),...q,x:Number.isFinite(q.x)?q.x:input.x,y:Number.isFinite(q.y)?q.y:input.y,twin:undefined}}');
}
export function makeArena(original,{online=true,goro=false}={}){
 let h=articulatedArt(applyClassicArt(expandedArenaArt(expandedArenaEngine(independentTwinEngine(original)))));
 function replace(from,to){if(typeof from==='string'?!h.includes(from):!from.test(h))throw Error('Arena source marker missing: '+String(from).slice(0,100));h=h.replace(from,to)}
 // Contracts are room-wide rules: the host selects one before the ring is
 // locked, and every client receives the same normalized value.
 h=h.replace('<label for="onlineStage">','<label for="onlineContract">禁忌の契約</label><select id="onlineContract"><option value="none" selected>なし</option><option value="berserker">狂戦士　ガード不可・与ダメージ＋18%・被ダメージ＋12%</option><option value="sky">天空の誓い　地上威力−22%・空中ジャンプ無制限</option></select><label for="onlineStage">');
 h=h.replace("$('onlineSeconds').value=String(r.seconds??300);", "$('onlineSeconds').value=String(r.seconds??300);$('onlineContract').value=contractId(r.contract);");
 h=h.replace("['onlineStage','onlineGimmicks','onlineStocks','onlineSeconds','botFighter','botLevel']", "['onlineContract','onlineStage','onlineGimmicks','onlineStocks','onlineSeconds','botFighter','botLevel']");
 h=h.replace("seconds:+$('onlineSeconds').value})", "seconds:+$('onlineSeconds').value,contract:contractId($('onlineContract').value)})");
 h=h.replace("for(const id of ['onlineStage','onlineGimmicks','onlineStocks','onlineSeconds'])$(id).onchange=sendRules;", "for(const id of ['onlineContract','onlineStage','onlineGimmicks','onlineStocks','onlineSeconds'])$(id).onchange=sendRules;");
 h=h.replace("stage:roomState.stage,gimmicks:roomState.gimmicks===true,stocks:3,level:+$('practiceLevel').value", "stage:roomState.stage,gimmicks:roomState.gimmicks===true,contract:contractId(roomState.contract),stocks:3,level:+$('practiceLevel').value");
 // Translate the source roster before deriving alternate forms and training helpers.
 if(goro)h=goroRoster(h);else{
 h=h.replace(/(\bname['"]?:['"])([A-Z]{2,3})(['"])/g,(_,start,key,end)=>start+(names[key]||key)+end);
 replace('INMは最大2回','飛燕は最大2回');
 }
 replace(/<title>.*?<\/title>/,'<title>BRAWL ARENA — 対戦アクション</title>');
 replace(/<header><div class="brand">.*?<\/header>/,'<header><div class="brand">BRAWL <em>ARENA</em></div><div class="version">2.0 · 永夜の巡礼</div></header>');
 replace('身内語録 × 対戦アクション','対戦アクション');
 replace("function lobbyAvatarPaint(canvas,id,face=1){","function lobbyAvatarPaint(canvas,id,face=1,group=false){if(group&&canvas&&['morph','relay','dual'].includes(FIGHTERS[id]?.role)){const c=canvas.getContext('2d');if(c){const w=canvas.width||130,h=canvas.height||120;c.clearRect(0,0,w,h);arenaPortrait(c,id,w,h,face)}return}");

 replace('GORO<br><span>BRAWL</span>','BRAWL<br><span>ARENA</span>');
 if(!goro){
 replace(/const HIDDEN_FIGHTERS=\[.*?\n/,'const HIDDEN_FIGHTERS=[];\n');
 replace(/const TOKUOMA_EMBED_ORIGINS=[\s\S]*?(?=let stickTouchId)/,
   'const arenaNames='+JSON.stringify(names)+';\nfunction brawlDisplayName(f){return arenaNames[f.name]||f.name}\nfunction brawlWinnerLabel(m){if(m.winner===-1)return "DRAW";const f=m.players[m.winner].f,person=mode==="online"&&m.s.names?.[m.winner];return (person?person+" / ":"")+brawlDisplayName(f)+" WIN!"}\n');
 }
 h=h.replace(/(?:ガニメデ|やめろお前|チャオスよ)由来。/g,'');
 // Remove the dictionary connection, not merely hide the link.
 if(!goro){
 h=h.replace(/<a id="(?:dictionaryConnect|gameDictionaryConnect)"[^>]*>.*?<\/a>/g,'');
 h=h.replace(/<span id="(?:dictionaryQuoteStatus|gameQuoteStatus)"[^>]*><\/span>/g,'');
 h=h.replaceAll('身内語録を送る','定型メッセージ').replaceAll('語録を検索','メッセージを検索').replaceAll('語録がありません','メッセージがありません');
 replace(/let dictionaryPresets=[\s\S]*?(?=function cleanChat)/,'let dictionaryPresets=["よろしく！","対戦ありがとう！","ナイスプレイ！","もう一戦！","いい勝負！","GG","準備OK！","観戦します"];\n');
 replace(/function normalizeDictionaryQuotes[\s\S]*?(?=function chatPresets)/,'function initDictionarySync(){chatPresets()}\nfunction quoteConnectionUI(){}\n');
 replace(/function applyDictionaryFeed[\s\S]*?(?=const quoteView)/,'function refreshDictionaryQuotes(){}\n');
 }
 h=h.replaceAll('gorobrawl.','brawlarena.');
 // Automatic lobby avatar follows the chosen fighter unless an explicit override exists.
 replace("try{const v=Number(localStorage.getItem('brawlarena.avatar'));if(Number.isInteger(v)&&v>=0&&v<FIGHTERS.length)lobbyAvatarChoice=v}catch{}",`function arenaFighterId(raw){if(raw===null||raw===undefined||raw===''||raw==='auto')return null;const n=Number(raw);return Number.isInteger(n)&&n>=0&&n<FIGHTERS.length?n:null}
 function arenaSavedFighter(key){try{return arenaFighterId(localStorage.getItem(key))}catch{return null}}
 let lobbyAvatarManual=arenaSavedFighter('brawlarena.avatar');
 function arenaRememberFighter(){try{const key='brawlarena.onlineFighter',value=String($('onlineFighter').value);if(scene==='menu'&&window.deferDuelSave)window.deferDuelSave(key,value);else{window.flushDuelSave?.();localStorage.setItem(key,value)}}catch{}}
 function syncArenaAvatar(send=true){const id=lobbyAvatarManual??arenaFighterId($('onlineFighter').value)??selected;lobbyAvatarChoice=id;$('lobbyAvatar').value=lobbyAvatarManual===null?'auto':String(lobbyAvatarManual);lobbyAvatarPaint($('myAvatar'),id);if(send)roomSend({type:'profile',avatar:id});return id}
 function arenaSeat(i){const f=arenaFighterId($('onlineFighter').value);if(f===null)return;roomSend({type:'seat',seat:i,fighter:f,avatar:syncArenaAvatar(false)})}`);
 replace("function lobbyAvatarSet(id){if(!Number.isInteger(id)||!FIGHTERS[id]||HIDDEN_FIGHTERS.some(a=>a.id===id)&&!profileData?.unlocked.includes(id))return;lobbyAvatarChoice=id;try{localStorage.setItem('brawlarena.avatar',String(id))}catch{}lobbyAvatarPaint($('myAvatar'),id);roomSend({type:'profile',avatar:id})}",`function lobbyAvatarSet(value){if(value==='auto'){lobbyAvatarManual=null;try{localStorage.removeItem('brawlarena.avatar')}catch{}}else{const id=arenaFighterId(value);if(id===null)return;lobbyAvatarManual=id;try{localStorage.setItem('brawlarena.avatar',String(id))}catch{}}syncArenaAvatar()}`);
 replace("selected=i;refreshCourseRecord();","selected=i;if($('onlineFighter').options?.length){$('onlineFighter').value=String(i);arenaRememberFighter()}refreshCourseRecord();");
 replace("FIGHTERS.forEach((f,i)=>{let o=document.createElement('option');o.value=i;o.textContent=brawlDisplayName(f)+' / '+f.type;$('onlineFighter').appendChild(o);let a=document.createElement('option');a.value=i;a.textContent=brawlDisplayName(f);$('lobbyAvatar').appendChild(a)});","const autoAvatarOption=document.createElement('option');autoAvatarOption.value='auto';autoAvatarOption.textContent='対戦キャラに連動（自動）';$('lobbyAvatar').appendChild(autoAvatarOption);FIGHTERS.forEach((f,i)=>{let o=document.createElement('option');o.value=i;o.textContent=brawlDisplayName(f)+' / '+f.type;$('onlineFighter').appendChild(o);let a=document.createElement('option');a.value=i;a.textContent=brawlDisplayName(f);$('lobbyAvatar').appendChild(a)});");
 replace("$('lobbyAvatar').value=String(lobbyAvatarChoice);lobbyAvatarPaint($('myAvatar'),lobbyAvatarChoice);","$('onlineFighter').value=String(arenaSavedFighter('brawlarena.onlineFighter')??selected);syncArenaAvatar(false);");
 replace("$('lobbyAvatar').onchange=()=>lobbyAvatarSet(+$('lobbyAvatar').value);","$('lobbyAvatar').onchange=()=>lobbyAvatarSet($('lobbyAvatar').value);");
 replace("for(let i=0;i<2;i++)$('seat'+i).onclick=()=>roomSend({type:'seat',seat:i,fighter:+$('onlineFighter').value});","for(let i=0;i<2;i++)$('seat'+i).onclick=()=>arenaSeat(i);");
 replace("$('onlineFighter').onchange=()=>{if(onlineSeat>=0)roomSend({type:'seat',seat:onlineSeat,fighter:+$('onlineFighter').value})};","$('onlineFighter').onchange=()=>{arenaRememberFighter();if(onlineSeat>=0)arenaSeat(onlineSeat);else syncArenaAvatar()};");
 replace("function openOnline(){refreshDictionaryQuotes();","function openOnline(){syncArenaAvatar(false);refreshDictionaryQuotes();");
 replace("roomSend({type:'profile',avatar:lobbyAvatarChoice,name:lobbyNameChoice});return","roomSend({type:'profile',avatar:syncArenaAvatar(false),name:lobbyNameChoice});return");
 replace("$('lobbyAvatar').disabled=r.running;","$('lobbyAvatar').disabled=r.running&&onlineSeat>=0;");

 if(!goro) replace("return '/account'","return '/arena/account'");
 replace("location.host+'/room'","location.host+'/arena/room'");
 if(!goro){
 replace('>ログインして戦績・解放を保存<','>ログインして戦績を保存<');
 replace('称号や隠しファイターをオンラインでも使おう。ゲストの記録はこの端末のみ・アカウントとは別です。','全ファイターはゲストでも使用可能。ログインは任意です。');
 replace('自分の戦績を残し、実績・称号・隠しファイターを解放しよう。','自分の戦績を残し、実績と称号を集めよう。');
 replace(/<section id="profileGuestProgress"[\s\S]*?<\/section>/,'<section id="profileGuestProgress" class="profile-block"><h3>全ファイター使用可能</h3><p>ログイン・解放条件は不要です。</p><div id="guestChallenges"></div></section>');
 replace('挑戦・隠しファイター','ファイター');
 replace("$('homeProgress').hidden=!ready.length&&!guest;","$('homeProgress').hidden=true;");
 }
 replace("o.textContent=f.name+' / '+f.type","o.textContent=brawlDisplayName(f)+' / '+f.type");
 replaceAllSafe();
 function replaceAllSafe(){h=h.replaceAll("+' / '+p.f.name","+' / '+brawlDisplayName(p.f)").replaceAll("+' / '+FIGHTERS[v.fighter].name","+' / '+brawlDisplayName(FIGHTERS[v.fighter])")}
 // Preserve network IDs; translate every fighter achievement label on receipt.
 if(!goro) replace('function applyProfile(data){','function applyProfile(data){if(data?.achievements){for(const a of data.achievements){for(const key of ["title","desc","lore"]){if(typeof a[key]==="string"){for(const [code,name] of Object.entries(arenaNames))a[key]=a[key].replaceAll(code,name);a[key]=a[key].replaceAll("語録","伝承")}}}if(typeof data.titleName==="string"){for(const [code,name] of Object.entries(arenaNames))data.titleName=data.titleName.replaceAll(code,name);data.titleName=data.titleName.replaceAll("語録","伝承")}}');
 replace('<div class="menu-top"><h2>対戦準備</h2>','<div class="menu-top"><h2>対戦準備</h2><button id="quickStart" class="primary" type="button" disabled>ひとりで対戦</button><button id="quickRoom" class="secondary" type="button">みんなで対戦</button>');
 replace("$('start').disabled=false","$('start').disabled=false;$('quickStart').disabled=false;$('quickStart').onclick=()=>$('start').click();$('quickRoom')?.addEventListener('click',()=>{openOnline();requestAnimationFrame(()=>$('createRoom')?.click())})");
 replace('2人対戦は同じ端末でキーボード・ゲームパッドを使用します。','同じ端末はキーボード・ゲームパッド、スマホは「みんなで対戦」からオンラインルームを使えます。');
 replace('オンライン / 観戦','みんなで対戦 / 観戦');
 replace('</style>','\n.menu-top{flex-wrap:wrap}.menu-top h2{margin-right:auto}.brand{letter-spacing:-.5px}.roster{grid-template-columns:repeat(5,minmax(0,1fr))}.fighter span{white-space:normal}.hero-copy .tiny{font-size:12px}.visual{min-height:350px}@media(max-width:640px){.roster{grid-template-columns:repeat(4,minmax(0,1fr))}.visual{min-height:180px}.hero-copy h1{font-size:42px}.menu-top{gap:6px}.menu-top button{font-size:12px;padding:8px}.menu-top h2{font-size:20px}}\n</style>');
 // Training settings can be collapsed to use the same large landscape field.
 // Damage settings are independent starting values, not live damage locks.
 const percentages=[0,10,15,20,30,40,50,60,70,75,80,90,99,100,110,120,130,140,150,175,200,250,300]
  .map(n=>`<option value="${n}">${n}%</option>`).join('');
 replace(/<label>相手ダメージ <select id="trainDamage">.*?<\/select><\/label>/,
  `<label>自分の％ <select id="trainSelfDamage">${percentages}</select></label><label>相手の％ <select id="trainDamage">${percentages}</select></label>`);
 replace("$('trainDamage').value='0';","$('trainSelfDamage').value=$('trainDamage').value='0';");
 replace(/\$\('trainDamage'\)\.onchange=.*?;?$/m,`for(const [id,index,key] of [['trainSelfDamage',0,'selfDamage'],['trainDamage',1,'damage']]){
  $(id).onchange=e=>{
   if(mode!=='training'||match?.s.mode!=='training'||match.course)return;
   const value=Number(e.target.value);
   match.training[key]=value;match.players[index].damage=value;hud();
  };
 }`);
 replace("match.players[1].damage=t.damage;","match.players[0].damage=t.selfDamage;match.players[1].damage=t.damage;");
 replace('<button id="manual">操作</button>', '<button id="manual">操作</button> <button id="arenaTraining" type="button" hidden aria-controls="trainingTools" aria-expanded="false">練習設定</button>');
 replace("$('trainingTools').hidden=mode!=='training';", "$('arenaTraining').hidden=mode!=='training';$('trainingTools').hidden=true;$('arenaTraining').setAttribute('aria-expanded','false');");
 replace("$('trainingTools').hidden=true;$('help').classList.remove('show');", "$('trainingTools').hidden=true;$('arenaTraining').hidden=true;$('help').classList.remove('show');");
 replace("$('start').disabled=false;$('quickStart').disabled=false;", "$('start').disabled=false;$('arenaTraining').onclick=()=>{if(mode!=='training')return;$('trainingTools').hidden=!$('trainingTools').hidden;$('arenaTraining').setAttribute('aria-expanded',String(!$('trainingTools').hidden));clearInput()};$('quickStart').disabled=false;");
 // Room chat and one-tap return, independent of community accounts.
 replace('<button id="quickStart" class="primary" type="button" disabled>ひとりで対戦</button><button id="quickRoom" class="secondary" type="button">みんなで対戦</button>', '<button id="quickStart" class="primary" type="button" disabled>ひとりで対戦</button><button id="quickRoom" class="secondary" type="button">みんなで対戦</button><button id="arenaRecent" hidden type="button" class="recent-room">前回の部屋に戻る</button>');
 if(!online)replace('<button id="quickRoom" class="secondary" type="button">みんなで対戦</button>','');
 replace('<div class="invite-actions">','<button id="arenaLobbyChat" type="button">コメントを書く</button><div class="invite-actions">');
 replace('<button id="toggleDanmaku"','<button id="arenaGameChat" type="button" hidden aria-expanded="false" aria-controls="gameChat">コメント</button> <button id="toggleDanmaku"');
 replace('<h3>観戦コメント</h3>','<div class="arena-chat-head"><h3>ルームコメント</h3><button id="arenaCloseChat" type="button">閉じる</button></div>');
 h=h.replaceAll('maxlength="160" placeholder="コメント"','maxlength="100" placeholder="コメントを入力"').replaceAll('観戦コメント履歴','ルームコメント履歴').replaceAll('aria-label="観戦コメント"','aria-label="ルームコメント"');
 for(const p of ['lobby','game'])replace('<div class="chat-actions"><button id="'+p+'Clap"', '<div id="'+p+'ChatStatus" class="arena-chat-status" role="status"></div><div class="chat-actions"><button id="'+p+'Clap"');
 replace("function rememberRoom(code){if(!/^[A-Z0-9]{6,12}$/.test(code||''))return;lastRoomCode=code;try{localStorage.setItem('brawlarena.lastRoom',code)}catch{}}", "function syncArenaRecent(){const b=$('arenaRecent');b.hidden=typeof location==='undefined'||location.protocol==='file:'||!/^[A-F0-9]{12}$/.test(lastRoomCode);b.textContent='前回の部屋に戻る'+(lastRoomCode?' · '+lastRoomCode:'')}\nfunction rememberRoom(code){if(code===lastRoomCode||!/^[A-F0-9]{12}$/.test(code||''))return;lastRoomCode=code;try{localStorage.setItem('brawlarena.lastRoom',code)}catch{}syncArenaRecent()}");
 replace("function rejoinLastRoom(){if(lastRoomCode)connectRoom(false,lastRoomCode)}","function rejoinLastRoom(){if(!/^[A-F0-9]{12}$/.test(lastRoomCode))return;if(scene!=='lobby')openOnline();connectRoom(false,lastRoomCode)}");
 replace("$('recentRoom').onclick=rejoinLastRoom;","syncArenaRecent();$('arenaRecent').onclick=$('recentRoom').onclick=rejoinLastRoom;$('arenaLobbyChat').onclick=()=>{$('lobbyChat').scrollIntoView?.({block:'center',behavior:'smooth'});$('lobbyChatInput').focus?.()};$('arenaGameChat').onclick=()=>setArenaChat($('gameChat').hidden);$('arenaCloseChat').onclick=()=>setArenaChat(false);");
 replace("function enterOnlineMatch(){","function setArenaChat(open){const enabled=!!roomState&&scene==='game'&&(mode==='online'||roomPractice),shown=enabled&&open;$('gameChat').hidden=!shown;$('arenaGameChat').hidden=!enabled;$('arenaGameChat').setAttribute('aria-expanded',String(shown));if(shown)neutralizeControls();else {clearInput();$('gameChatInput').blur?.()}}\nfunction enterOnlineMatch(){");
 replace("$('gameChat').hidden=onlineSeat>=0;","setArenaChat(false);");
 replace("$('toggleDanmaku').hidden=!roomPractice;","$('toggleDanmaku').hidden=!roomPractice;$('gameChat').hidden=true;$('arenaGameChat').hidden=!roomPractice;$('arenaGameChat').setAttribute('aria-expanded','false');");
 replace("$('toggleDanmaku').hidden=true;resetResult();","$('toggleDanmaku').hidden=true;$('gameChat').hidden=true;$('arenaGameChat').hidden=true;resetResult();");
 replace("input:inputFor(0)});tapQueue.clear()","input:$('gameChat').hidden?inputFor(0):blank()});tapQueue.clear()");
 replace("if(scene==='game'&&!(mode==='online'&&onlineSeat<0)&&!e.target?.closest?.('input,textarea,select')","if(scene==='game'&&$('gameChat').hidden&&!(mode==='online'&&onlineSeat<0)&&!e.target?.closest?.('input,textarea,select')");
 replace("if(scene==='game'&&!(mode==='online'&&onlineSeat<0))clearNativeSelection()","if(scene==='game'&&$('gameChat').hidden&&!(mode==='online'&&onlineSeat<0))clearNativeSelection()");
 replace("id==='toggleDanmaku'?'コメント ':'流れるコメント '","id==='toggleDanmaku'?'流れる表示 ':'流れるコメント '");
 replace("if(!text||!roomState||now-commentLast<350||roomSocket?.readyState!==1)return false;commentLast=now;roomSend({type:'chat',text});return true","const status=$(scene==='game'?'gameChatStatus':'lobbyChatStatus');if(!text){status.textContent='コメントを入力してください';return false}if(!roomState||roomSocket?.readyState!==1){status.textContent='接続が切れています。部屋に再参加してください';return false}if(now-commentLast<350){status.textContent='少し待ってから送信してください';return false}try{roomSend({type:'chat',text});commentLast=now;status.textContent='';return true}catch{status.textContent='送信できませんでした。再参加してください';return false}");
 replace("let reason=e?.reason;roomSocket=null;","let joined=!!roomState;roomSocket=null;");
 replace("$('onlineStatus').textContent='接続が切れました。再参加してください。'","$('onlineStatus').textContent=joined?'接続が切れました。「前回の部屋に再参加」で戻れます。':create?'部屋を作成できませんでした。通信状況を確認してください。':'部屋に参加できませんでした。部屋の有効期限・満員・通信状況を確認してください。';if(!joined&&!create)$('roomCodeInput').value=clean;");
 replace("let oldSocket=roomSocket,socket=new WebSocket(uri);","let oldSocket=roomSocket,socket;try{socket=new WebSocket(uri)}catch{$('onlineStatus').textContent='接続できませんでした。通信状況を確認してください。';return}");
 replace("$('createRoom').disabled=$('joinRoom').disabled=location.protocol==='file:';","$('createRoom').disabled=$('joinRoom').disabled=location.protocol==='file:';syncArenaRecent();");
 replace('</style>','\n#arenaRecent[hidden],#arenaGameChat[hidden]{display:none!important}#arenaRecent{width:100%;margin:8px 0 0}.arena-chat-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.arena-chat-status{font-size:12px;color:#ffba99;min-height:0}.arena-chat-status:empty{display:none}#gameChat:not([hidden]){display:grid!important;position:fixed;z-index:120;top: max(40px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));width:min(400px,calc(100vw - 16px));max-height:calc(100dvh - 56px);overflow:auto;overscroll-behavior:contain;background:#171e2b;box-shadow:0 10px 35px #000b;border:1px solid #65717c;border-radius:12px;touch-action:pan-y}#gameChat input{user-select:text!important;-webkit-user-select:text!important;-webkit-touch-callout:default!important}#gameChat[hidden]{display:none!important}.gamebar #arenaGameChat{color:var(--lime)}@media(max-height:450px){#gameChat:not([hidden]){top:34px;max-height:calc(100dvh - 42px)}#gameChat .chat-log{height:55px}}\n</style>');
 replace('</style>',"\n/* Arena landscape: one compact top bar, full-height 16:9 field, HUD above thumb zone. */\n@media (orientation:landscape) and (max-height:550px) and (any-pointer:coarse),(orientation:landscape) and (max-height:550px) and (max-width:1100px){\n body.playing .app{padding:env(safe-area-inset-top,0px) max(4px,env(safe-area-inset-right,0px)) env(safe-area-inset-bottom,0px) max(4px,env(safe-area-inset-left,0px))}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden]))){position:relative;display:flex;flex-direction:column;width:100%;min-height:calc(100vh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));min-height:calc(100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.gamebar{order:0;height:28px;min-height:28px;margin:0 0 2px;gap:4px;z-index:9}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.gamebar>div{display:flex;align-items:center;gap:3px;white-space:nowrap}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.gamebar button{font-size:10px;padding:4px 6px;min-height:25px;white-space:nowrap}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.gamebar button[hidden]{display:none!important}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.arena{order:1;width:min(100%,calc((100vh - 30px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))*1.7777778));width:min(100%,calc((100dvh - 30px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))*1.7777778));height:auto;aspect-ratio:16/9;align-self:center;margin:0 auto;border:0;border-radius:5px;flex-shrink:0}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud{position:absolute;order:2;z-index:3;top:33px;left:50%;transform:translateX(-50%);width:min(100%,760px);max-width:none;min-height:0;height:auto;margin:0;gap:5px;pointer-events:none}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .player{gap:5px;min-width:0;padding:3px 6px 12px;background:#111a29d9;border-radius:6px}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .percent{font-size:clamp(23px,7dvh,31px);line-height:1}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .name{max-width:clamp(66px,22vw,190px);font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .stock{font-size:10px;line-height:1.1}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .power-meter{bottom:3px;height:8px;font-size:8px}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .clock{background:#111a29d9;border-radius:6px;font-size:17px;padding:5px 7px}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.touch{top:30px;bottom:0;left:3px;right:3px;height:auto;margin:0;padding:0 2px 7px;align-items:flex-end;z-index:7;pointer-events:none}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.touch .stick{width:clamp(88px,32dvh,142px);height:clamp(88px,32dvh,142px);opacity:.86}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.touch .knob{width:43%;height:43%}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.touch .touch-buttons{grid-template-columns:repeat(3,clamp(42px,15dvh,64px));grid-auto-rows:clamp(42px,15dvh,64px);gap:5px;opacity:.86}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.touch .touch-buttons button{font-size:clamp(10px,3dvh,13px);font-weight:800}\n body.playing .game.show.dual-controls:not(:has(>#trainingTools:not([hidden])))>.touch .touch-buttons{grid-template-columns:repeat(2,clamp(36px,12dvh,52px));grid-auto-rows:clamp(36px,12dvh,52px);gap:3px}\n body.playing .game.show.dual-controls:not(:has(>#trainingTools:not([hidden])))>.touch .touch-buttons button{font-size:10px}\n body.playing .game.show:has(.overlay.show)>.touch{visibility:hidden;pointer-events:none}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.help.show{top:30px;max-height:calc(100dvh - 34px);z-index:12}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden]))) .overlay{gap:8px;padding:8px}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden]))) .overlay h2{font-size:clamp(22px,9dvh,43px)}\n body.playing .game.show:not(:has(>#trainingTools:not([hidden]))) .overlay .actions button{min-height:34px}\n}\n</style>");
 // Landscape: move all battle status into a thin top strip outside the field.
 replace('<span class="title" id="arenaName">王都の屋根道</span><div><button id="audio"', '<span class="title" id="arenaName">王都の屋根道</span><div class="arena-game-tools"><button id="arenaOptionsToggle" type="button" aria-label="対戦メニュー" aria-expanded="false" aria-controls="arenaGameOptions">設定</button><div id="arenaGameOptions"><button id="audio"');
 replace('<button class="secondary" id="exit" aria-label="対戦から戻る">×</button></div></div>', '</div><button class="secondary" id="exit" aria-label="対戦から戻る">×</button></div></div>');
 replace("function endToMenu(){","function endToMenu(){setArenaOptions(false);");
 replace("function setArenaChat(open){","function setArenaChat(open){if(open)setArenaOptions(false);");
 replace("$('arenaCloseChat').onclick=()=>setArenaChat(false);","$('arenaCloseChat').onclick=()=>setArenaChat(false);$('arenaOptionsToggle').onclick=()=>setArenaOptions($('arenaOptionsToggle').getAttribute('aria-expanded')!=='true');$('arenaGameOptions').addEventListener('click',e=>{if(['manual','pause','arenaTraining','arenaGameChat'].includes(e.target?.id))setArenaOptions(false)});");
 replace("function setArenaChat(open){","function setArenaOptions(open){$('arenaOptionsToggle').setAttribute('aria-expanded',String(open));$('arenaGameOptions').dataset.open=String(open)}\nfunction setArenaChat(open){");
 replace('</style>',`
 #arenaOptionsToggle{display:none}
 #arenaGameOptions{display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap}
 #arenaGameOptions button[hidden]{display:none!important}
 @media (orientation:landscape) and (max-height:550px){
  body.playing #game.show>#trainingTools:not([hidden]){position:fixed;inset:calc(88px + env(safe-area-inset-top,0px)) 0 auto;z-index:24;margin:0 auto;width:min(620px,90vw);max-height:calc(100dvh - 100px - env(safe-area-inset-top,0px));overflow:auto;box-shadow:0 10px 32px #0009;justify-content:center;touch-action:pan-y}
 }
 @media (orientation:landscape) and (max-height:550px){
  body.playing .app{max-width:none;padding:env(safe-area-inset-top,0px) max(4px,env(safe-area-inset-right,0px)) env(safe-area-inset-bottom,0px) max(4px,env(safe-area-inset-left,0px))}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden]))){--arena-strip:32px;--arena-tools:76px;position:relative;display:flex;flex-direction:column;width:100%;min-height:calc(100vh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));min-height:calc(100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.gamebar{position:absolute;top:0;right:0;height:30px;min-height:0;max-width:var(--arena-tools);margin:0;display:flex;z-index:16;justify-content:flex-end}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.gamebar>.title{display:none}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.gamebar .arena-game-tools{display:flex;gap:3px;align-items:center}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden]))) #arenaOptionsToggle{display:inline-block}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.gamebar button{font-size:11px;padding:4px 7px;min-height:27px;white-space:nowrap}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden]))) #arenaGameOptions{display:none;position:absolute;right:0;top:32px;width:min(240px,calc(100vw - 16px));padding:8px;gap:6px;background:#111927f5;border:1px solid #45516a;border-radius:8px;box-shadow:0 8px 28px #0009;flex-wrap:wrap;justify-content:flex-start}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden]))) #arenaGameOptions[data-open="true"]{display:flex}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden]))) #arenaGameOptions button{min-height:34px;font-size:12px}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud{position:relative;order:0;top:auto;left:auto;transform:none;width:calc(100% - var(--arena-tools));max-width:none;height:30px;max-height:30px;min-height:0;flex:0 0 30px;margin:0 0 2px;gap:5px;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;pointer-events:none;z-index:3}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .player{height:30px;min-height:0;min-width:0;gap:4px;padding:0 2px 2px;border:0;border-radius:0;background:transparent}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .player:after{height:1px;opacity:.55}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .percent{font-size:clamp(18px,5.4dvh,23px);line-height:1;flex:none}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .player>div:nth-child(2){flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:1px 4px}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .name{font-size:10px;line-height:1.1;max-width:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .stock{font-size:9px;line-height:1.1;letter-spacing:0;white-space:nowrap}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .resource{grid-column:1/-1;min-width:0;white-space:nowrap;font-size:9px;line-height:1.1;overflow:hidden;text-overflow:ellipsis}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .resource-bar{width:22px;height:3px;margin-left:2px}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .power-meter{position:static;flex:0 0 37px;display:flex;flex-direction:column;gap:2px;align-items:center;justify-content:center;height:auto;font-size:8px;line-height:1}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .power-meter i{width:100%;height:3px;flex:0 0 3px}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.hud .clock{background:none;border-radius:0;font-size:16px;line-height:1;padding:0 4px;white-space:nowrap}
  body.playing .game.show[data-athletic="true"]:not(:has(>#trainingTools:not([hidden])))>.hud{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
  body.playing .game.show[data-athletic="true"]:not(:has(>#trainingTools:not([hidden])))>.hud .clock{font-size:12px;white-space:normal}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.arena{order:1;width:min(100%,calc((100vh - var(--arena-strip) - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))*1.7777778));width:min(100%,calc((100dvh - var(--arena-strip) - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))*1.7777778));height:auto;aspect-ratio:16/9;margin:0 auto;align-self:center;flex-shrink:0}
  body.playing .game.show:not(:has(>#trainingTools:not([hidden])))>.touch{top:32px;bottom:0;height:auto}
 }
 </style>`);
 // A single fighter detail dialog is shared by the roster and online selection.
 replace('<div id="fighterDetail" class="fighter-detail"></div><details id="moveGuide" class="move-guide"><summary>技データを見る</summary><div id="moveTable"></div></details>', '');
 replace('</main></div><div class="danmaku-layer"', `</main></div><dialog id="arenaFighterDialog" aria-labelledby="arenaFighterTitle" aria-describedby="fighterDetail"><div class="arena-fighter-sheet"><div class="arena-fighter-head"><canvas id="arenaFighterArt" width="130" height="120" aria-hidden="true"></canvas><div><h2 id="arenaFighterTitle"></h2><p id="arenaFighterType"></p><span id="arenaFighterJumps"></span></div><button id="arenaFighterClose" type="button" aria-label="キャラ詳細を閉じる" autofocus>×</button></div><details id="moveGuide" class="move-guide"><summary>技データを見る</summary><div id="moveTable"></div></details><div id="fighterDetail" class="fighter-detail"></div><button id="arenaFighterDone" class="primary" type="button">閉じる</button></div></dialog><div class="danmaku-layer"`);
 replace('<select id="onlineFighter"></select>', '<div class="arena-fighter-select"><select id="onlineFighter"></select><button id="arenaOnlineFighterInfo" type="button" aria-label="対戦ファイターの詳細">詳細</button></div>');
 replace('<select id="practiceFighter"></select>', '<div class="arena-fighter-select"><select id="practiceFighter"></select><button id="arenaPracticeFighterInfo" type="button" aria-label="練習相手の詳細">詳細</button></div>');
 replace("function choose(i){",`function closeArenaFighter(){const d=$('arenaFighterDialog');if(d.open)d.close()}
 function openArenaFighter(value){const i=arenaFighterId(value);if(i===null||scene==='game')return;const f=FIGHTERS[i],d=$('arenaFighterDialog');$('arenaFighterTitle').textContent=brawlDisplayName(f);$('arenaFighterType').textContent=f.type+(ARENA_EQUIPMENT[f.role]?' / '+ARENA_EQUIPMENT[f.role]:'');$('arenaFighterJumps').textContent='空中ジャンプ '+f.airJumps+'回';$('fighterDetail').textContent=f.desc;$('moveGuide').open=false;const guide=$('moveGuide');
 // The table can contain hundreds of cells and starts collapsed.
 if(typeof HTMLDetailsElement==='undefined')renderMoveGuide(i);
 else guide.ontoggle=()=>{
  if(!guide.open)return;
  renderMoveGuide(i);
  guide.scrollIntoView({block:'start'})
 };
 lobbyAvatarPaint($('arenaFighterArt'),i,1,true);if(!d.open)d.showModal();d.scrollTop=0}
 function pickArenaFighter(i){choose(i);openArenaFighter(i)}
 $('arenaFighterClose').onclick=$('arenaFighterDone').onclick=closeArenaFighter;
 $('arenaFighterDialog').addEventListener('click',e=>{const d=$('arenaFighterDialog');if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeArenaFighter()});
 function choose(i){`);
 replace("$('fighterDetail').textContent=FIGHTERS[i].desc+' 空中ジャンプ：'+FIGHTERS[i].airJumps+'回。';renderMoveGuide(i);","");
 replace("b.onclick=()=>choose(i);","b.onclick=()=>pickArenaFighter(i);");
 replace("$('onlineFighter').onchange=()=>{arenaRememberFighter();if(onlineSeat>=0)arenaSeat(onlineSeat);else syncArenaAvatar()};","$('onlineFighter').onchange=()=>{arenaRememberFighter();if(onlineSeat>=0)arenaSeat(onlineSeat);else syncArenaAvatar();openArenaFighter($('onlineFighter').value)};$('arenaOnlineFighterInfo').onclick=()=>openArenaFighter($('onlineFighter').value);$('arenaPracticeFighterInfo').onclick=()=>openArenaFighter($('practiceFighter').value);");
 replace("function endToMenu(){","function endToMenu(){closeArenaFighter();");
 replace("function enterOnlineMatch(){","function enterOnlineMatch(){closeArenaFighter();");
 replace("function startRoomPractice(){","function startRoomPractice(){closeArenaFighter();");
 replace('</style>',`
 #arenaFighterDialog{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(450px,calc(100vw - 24px));max-width:none;max-height:calc(100vh - 32px);max-height:min(85dvh,calc(100dvh - 32px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px)));padding:0;border:1px solid #526179;border-radius:16px;background:#161e2d;color:#f3f6fb;box-shadow:0 16px 65px #0009;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch}
 #arenaFighterDialog:not([open]){display:none}
 #arenaFighterDialog::backdrop{background:#060a13da}
 body:has(#arenaFighterDialog[open]){overflow:hidden}
 .arena-fighter-sheet{padding:18px;display:grid;gap:14px;min-width:0}
 .arena-fighter-head{display:grid;grid-template-columns:104px minmax(0,1fr) auto;align-items:center;gap:12px;min-width:0}
 .arena-fighter-head canvas{display:block;width:104px;height:96px;background:radial-gradient(ellipse at center,#344055,#1a2331 75%);border-radius:12px;border:1px solid #39465c}
 .arena-fighter-head h2{font-size:27px;line-height:1.15;margin:0 0 5px;font-weight:900;overflow-wrap:anywhere}
 .arena-fighter-head p{color:var(--lime);font-size:13px;font-weight:700;margin:0 0 6px}
 #arenaFighterJumps{font-size:12px;color:#b7c5d8}
 #arenaFighterClose{align-self:start;min-width:40px;min-height:40px;padding:4px;font-size:21px;line-height:1}
 #arenaFighterDialog .fighter-detail{min-height:0;margin:0;padding:6px 0 6px 12px;font-size:15px;line-height:1.65;overflow-wrap:anywhere}
 #arenaFighterDialog .move-guide{margin:0;min-width:0}
 #arenaFighterDialog .move-guide summary{font-size:14px;min-height:44px;padding:11px 12px;cursor:pointer;background:linear-gradient(100deg,#4c3d27,#171e28);border:1px solid #937849;border-radius:3px}
 #arenaFighterDialog #moveTable{overflow-x:auto;max-width:100%}
 #arenaFighterDialog .move-guide table{min-width:300px}
 #arenaFighterDone{min-height:46px;width:100%;font-size:15px}
 .arena-fighter-select{display:flex;align-items:center;gap:6px;width:100%;min-width:0}
 .arena-fighter-select select{min-width:0;flex:1;width:100%}
 .arena-fighter-select button{flex:0 0 auto;white-space:nowrap;min-height:40px;font-size:12px;padding:6px 9px}
 @media (max-width:480px){.arena-fighter-sheet{padding:14px;gap:12px}.arena-fighter-head{grid-template-columns:90px minmax(0,1fr) auto;gap:10px}.arena-fighter-head canvas{width:90px;height:84px}.arena-fighter-head h2{font-size:24px}.arena-fighter-select button{padding:5px 7px}}
 </style>`);
 // Touch scrolling must not make a second fighter look selected or activate a card.
 replace("b.onclick=()=>pickArenaFighter(i);","b.onclick=e=>arenaRosterTap(i,e);");
 replace("function pickArenaFighter(i){choose(i);openArenaFighter(i)}",`function bindRosterInput(grid){
  let pointer=null;
  const passive={passive:true};
  const moved=(start,point)=>Math.hypot(point.clientX-start.x,point.clientY-start.y)>10;
  const cancel=()=>{grid.dataset.cancelled='true'};
  function track(e){
   if(pointer?.id===e.pointerId&&moved(pointer,e))cancel()
  }
  grid.addEventListener('pointerdown',e=>{
   if(e.isPrimary===false){cancel();return}
   grid.dataset.cancelled='false';
   pointer=e.pointerType==='touch'||e.pointerType==='pen'?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
  },passive);
  grid.addEventListener('pointermove',track,passive);
  grid.addEventListener('pointerup',e=>{track(e);pointer=null},passive);
  grid.addEventListener('pointercancel',e=>{if(pointer?.id===e.pointerId){pointer=null;cancel()}},passive);
 }
 bindRosterInput($('roster'));
 function arenaRosterTap(i,e){if(e?.detail!==0&&$('roster').dataset.cancelled==='true')return;pickArenaFighter(i)}
 function pickArenaFighter(i){choose(i);openArenaFighter(i)}`);
 replace('</style>',`
 #roster,#roster .fighter{touch-action:pan-y pinch-zoom}
 #roster .fighter{border:1px solid #3b465c}
 #roster .fighter:not(.active):hover{border-color:#708098}
 #roster .fighter.active,#roster .fighter.active:hover{border-color:var(--lime);box-shadow:inset 0 0 0 1px var(--lime)}
 #roster .fighter:focus-visible{outline:2px solid #8fa7c5;outline-offset:2px}
 @media (hover:none),(pointer:coarse){#roster .fighter:not(.active):hover,#roster .fighter:not(.active):active{border-color:#3b465c;box-shadow:none}}
 </style>`);
 // Readable fictional lore fragments; real fighter mechanics remain separate.
 replace('<div id="fighterDetail" class="fighter-detail"></div>', '<div id="fighterDetail" class="fighter-detail"></div><section id="arenaLore" aria-label="キャラクターの伝承"><h3 id="arenaLoreTitle"></h3><p id="arenaLoreQuote"></p><p id="arenaLoreText"></p><p id="arenaLoreSource"></p></section>');
 replace("function openArenaFighter(value){","const arenaLore="+JSON.stringify(goro?goroLore():lore)+";\nfunction openArenaFighter(value){");
 replace("$('fighterDetail').textContent=f.desc;$('moveGuide').open=false;","$('fighterDetail').textContent=f.desc;const record=arenaLore[brawlDisplayName(f)];$('arenaLore').hidden=!record;if(record){$('arenaLoreTitle').textContent=record[0];$('arenaLoreText').textContent=record[1];$('arenaLoreQuote').textContent=record[3];$('arenaLoreSource').textContent='— '+record[2]}$('moveGuide').open=false;");
 replace('</style>',`
 #arenaLore{margin:0;padding:13px 14px;border:1px solid #66594a;border-left:2px solid #b19b70;border-radius:8px;background:linear-gradient(135deg,#292722,#1e242c 78%);color:#e1d7c3;min-width:0}
 #arenaLore[hidden]{display:none}
 #arenaLoreTitle{font-size:15px;color:#d9be87;font-family:Georgia,"Yu Mincho","Hiragino Mincho ProN",serif;letter-spacing:.035em;font-weight:700;line-height:1.45;margin:0 0 8px}
 #arenaLoreText{font-size:13px;line-height:1.85;font-family:Georgia,"Yu Mincho","Hiragino Mincho ProN",serif;white-space:normal;overflow-wrap:anywhere;margin:0}
 #arenaLoreSource{font-size:11px;line-height:1.4;color:#b7a68b;text-align:right;margin:9px 0 0}
 </style>`);
 // Dual fighter: independent movement, directional attack input, and stick lifecycles.
 replace('移動共有・二組の技ボタン。B人形は独自のジャンプ・技・ガード、個別ダメージ。','A・B人形を別々のスティックと技ボタンで操作。移動・ジャンプ・技・ガード・ダメージは個別。');
 replace('<div class="stick" id="stick" aria-label="移動スティック"><div class="knob" id="knob"></div></div>', '<div class="arena-sticks"><div class="stick" id="stick" aria-label="A人形・移動スティック"><span class="arena-stick-label" aria-hidden="true">A</span><div class="knob" id="knob"></div></div><div class="stick" id="twinStick" aria-label="B人形・移動スティック" hidden><span class="arena-stick-label" aria-hidden="true">B</span><div class="knob" id="twinKnob"></div></div></div>');
 replace('const twinKeys=',`let twinTouch={x:0,y:0},twinStickId=null,twinTouchId=null,twinCaptured=false;
 const twinAxes=[{x:['KeyZ','KeyC'],y:['KeyQ','KeyX']},{x:['Comma','Slash'],y:['Period','Semicolon']}];
 const twinKeys=`);
 replace("function inputFor(i){if(i===0&&stickId", "function inputFor(i){if(i===0&&twinStickId!==null&&twinCaptured&&typeof $('twinStick').hasPointerCapture==='function'&&!$('twinStick').hasPointerCapture(twinStickId))resetTwinStick();if(i===0&&stickId");
 replace("q.x=b.x;q.y=b.y;const tk=twinKeys[i];", "const ax=twinAxes[i];q.x=+keys.has(ax.x[1])-+keys.has(ax.x[0]);q.y=+keys.has(ax.y[1])-+keys.has(ax.y[0]);if(g){const gx=g.axes[2]||0,gy=g.axes[3]||0;if(Math.abs(gx)>.2)q.x=gx;if(Math.abs(gy)>.2)q.y=gy}if(i===0&&twinStickId!==null){q.x=twinTouch.x;q.y=twinTouch.y}const tk=twinKeys[i];");
 replace("...twinKeys.flatMap(k=>Object.values(k))","...twinKeys.flatMap(k=>Object.values(k)),...twinAxes.flatMap(k=>[...k.x,...k.y])");
 replace("keyQueue.clear();resetStick();","keyQueue.clear();resetStick();resetTwinStick();");
 replace("// Attack buttons: tap uses the left stick direction;",`// Independent second analog stick, with pointer-capture and touch-end recovery.
 function resetTwinStick(){const id=twinStickId;twinStickId=null;twinTouchId=null;twinCaptured=false;twinTouch.x=twinTouch.y=0;$('twinKnob').style.transform='';if(id!==null)try{if($('twinStick').hasPointerCapture?.(id))$('twinStick').releasePointerCapture(id)}catch{}}
 function twinStickMove(e){const r=$('twinStick').getBoundingClientRect();if(!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY)||r.width<=0||r.height<=0){resetTwinStick();return}const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,R=r.width*.34,n=Math.max(R,Math.hypot(x,y));twinTouch.x=x/n;twinTouch.y=y/n;$('twinKnob').style.transform='translate('+twinTouch.x*R+'px,'+twinTouch.y*R+'px)'}
 $('twinStick').addEventListener('pointerdown',e=>{if(twinStickId!==null){if(twinCaptured&&$('twinStick').hasPointerCapture&&!$('twinStick').hasPointerCapture(twinStickId))resetTwinStick();else return}e.preventDefault();clearNativeSelection();twinStickId=e.pointerId;try{$('twinStick').setPointerCapture(e.pointerId);twinCaptured=$('twinStick').hasPointerCapture?.(e.pointerId)===true}catch{}twinStickMove(e)});
 $('twinStick').addEventListener('pointermove',e=>{if(e.pointerId===twinStickId){if(e.pointerType==='mouse'&&e.buttons===0)resetTwinStick();else twinStickMove(e)}});
 document.addEventListener('pointermove',e=>{if(e.pointerId===twinStickId&&!twinCaptured&&e.target!==$('twinStick')){if(e.pointerType==='mouse'&&e.buttons===0)resetTwinStick();else twinStickMove(e)}},{capture:true,passive:true});
 function releaseTwinStick(e){if(e.pointerId===twinStickId)resetTwinStick()}
 for(const ev of ['pointerup','pointercancel','lostpointercapture']){$('twinStick').addEventListener(ev,releaseTwinStick);document.addEventListener(ev,releaseTwinStick,{capture:true,passive:true})}
 $('twinStick').addEventListener('touchstart',e=>{if(twinTouchId===null&&e.changedTouches?.length)twinTouchId=e.changedTouches[0].identifier},{passive:true});
 function releaseTwinTouch(e){if(twinStickId===null)return;const touches=Array.from(e.touches||[]);if(!touches.length||twinTouchId!==null&&!touches.some(t=>t.identifier===twinTouchId))resetTwinStick()}
 for(const ev of ['touchend','touchcancel'])document.addEventListener(ev,releaseTwinTouch,{capture:true,passive:true});
 function stickForAction(a){return a?.startsWith('b')?twinTouch:touch}
 // Attack buttons: tap uses the corresponding stick direction;`);
 replace("function tapDirection(g){let now={x:touch.x,y:touch.y};","function tapDirection(g){const stick=stickForAction(g.act);let now={x:stick.x,y:stick.y};");
 replace("stick:{x:touch.x,y:touch.y},threshold:","act:a,stick:{x:stickForAction(a).x,y:stickForAction(a).y},threshold:");
 replace("flick:flickActions.has(a)||(a==='grab'&&!!match?.players[0]?.hold)","flick:flickActions.has(a)||(a==='grab'&&!!match?.players[mode==='online'?onlineSeat:0]?.hold)||(a==='bgrab'&&!!match?.players[mode==='online'?onlineSeat:0]?.twin?.hold)");
 // Give quick flicks priority, then sustain the button until its owning pointer is released.
 replace("touchGestures.set(e.pointerId,g);",`touchGestures.set(e.pointerId,g);
  if(a==='special'||a==='bspecial'){
   const id=e.pointerId;
   setTimeout(()=>{
    if(touchGestures.get(id)!==g||g.fired)return;
    g.flick=false;touch[a]=true;fire(g,g.stick);
   },110)
  }`);
 replace("if(dir)fire(g,dir)});","if(dir){if(a==='special'||a==='bspecial'){g.flick=false;touch[a]=true}fire(g,dir)}});");
 replace("fire(g,{x:touch.x,y:touch.y})","fire(g,{x:stickForAction(a).x,y:stickForAction(a).y})");
 replace("$('twinButtons').hidden=!dual;$('game').classList.toggle('dual-controls',!!dual);","setHudHidden($('twinButtons'),!dual);setHudHidden($('twinStick'),!dual);if(!dual&&twinStickId!==null)resetTwinStick();$('game').classList.toggle('dual-controls',!!dual);");
 replace("+'% · PC 1〜6'","+'%'");
 replace('id="arenaFighterJumps"></span>','id="arenaFighterJumps"></span><p id="arenaTwinKeyboard" hidden>PC：B移動 Z/C・Q/X、技 1〜6</p>');
 replace("$('arenaFighterJumps').textContent='空中ジャンプ '+f.airJumps+'回';","$('arenaFighterJumps').textContent='空中ジャンプ '+f.airJumps+'回';$('arenaTwinKeyboard').hidden=f.role!=='dual';");
 replace('</style>',`
 .arena-sticks{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:8px;flex:none;min-width:0;pointer-events:none}
 .arena-sticks .stick{pointer-events:auto}
 .arena-stick-label{display:none}
 #game.dual-controls .arena-stick-label{display:block;position:absolute;top:3px;left:50%;transform:translateX(-50%);z-index:2;color:#e3eafa;font-size:11px;font-weight:900;line-height:1;pointer-events:none}
 #twinStick[hidden]{display:none!important}
 #twinStick{border-color:#b984a7;background:radial-gradient(#493348,#281e31)}
 #twinStick .knob{background:#be8ca9;border-color:#f3c7dc}
 #arenaTwinKeyboard{font-size:10px;margin:4px 0 0;color:#b7c5d8;line-height:1.35}
 #game.dual-controls .arena-sticks .stick{width:clamp(64px,17vw,100px);height:clamp(64px,17vw,100px);margin:0;aspect-ratio:1}
 #game.dual-controls .arena-sticks .knob{width:43%;height:43%}
 @media (orientation:landscape) and (max-height:550px){
  body.playing #game.dual-controls .touch .arena-sticks{align-self:flex-end;margin-right:auto;gap:7px}
  body.playing #game.dual-controls .touch .arena-sticks .stick{width:clamp(58px,28dvh,110px);height:clamp(58px,28dvh,110px);margin:0;opacity:.9}
 }
 </style>`);
 // Original story and raid modes use a shared deterministic boss battle simulation.
 replace('<div class="menu-top"><h2>対戦準備</h2>', '<div class="menu-top"><h2>対戦準備</h2>');
 replace('<div id="roster" class="roster"></div>', '<div class="exp-entry"><button id="expStoryOpen" type="button"><b>ストーリー</b><small>永夜の巡礼</small></button><button id="expRaidOpen" type="button"><b>レイドバトル</b><small>最大4人協力</small></button></div><div id="roster" class="roster"></div>');
 replace('</main></div><dialog id="arenaFighterDialog"',`<section id="expedition" hidden><div id="expSetup"><div class="exp-top"><div><small>CHRONICLE / 永夜の巡礼</small><h2 id="expHomeTitle"></h2></div><button id="expLeave" type="button" aria-label="戻る">×</button></div><div class="exp-pick"><div><select id="expHero" hidden aria-label="ファイター"></select><button type="button" id="expHeroPick" aria-haspopup="dialog"><canvas width="130" height="120" id="expHeroArt"></canvas><span><strong id="expHeroName"></strong><small id="expHeroType"></small></span>›</button><button type="button" id="expHeroInfo">伝承・技データを見る　›</button></div><label>難易度<select id="expHard"><option id="expEasy" value="easy">黎明 / EASY</option><option value="normal" selected>巡礼 / NORMAL</option><option id="expStoryHard" value="hard">試練 / HARD</option><option id="expAbyss" value="abyss">深淵 / ABYSS</option></select></label></div><div id="expStorySetup"><button id="soulStart" type="button"><small>第二部　／　魂印共鳴</small><strong>鐘の向こうの君へ　›</strong><span id="soulRecord"></span></button><button id="soulContinue" type="button" hidden>続きから</button><div class="exp-chapter"><small id="expRecord"></small><small id="expNightfall" style="white-space:pre-line;line-height:1.6" hidden></small><p id="expEasyHint" hidden>ボスの攻撃予告が長くなります。各戦の開始時と王の変身時に、残り3ストック・ダメージ0％に戻ります。</p><h3 id="expRouteName"></h3><div class="exp-route"><b id="expPromise"></b><p id="expRouteText"></p></div><button id="expReplay" type="button" hidden>▶　エンディングを観る</button><button id="expStoryStart" class="primary" type="button">巡礼を始める</button></div></div><div id="expRaidSetup" hidden><div id="expRaidEntry" class="exp-chapter"><h3>第七鐘の奪還　／　討伐隊</h3><p>1〜4人で挑戦。次の戦いでは全員が3ストックで復活します。</p><button id="expCreate" class="primary" type="button">部屋を作る</button><div class="exp-join"><input id="expCode" maxlength="12" placeholder="ルームコード" aria-label="ルームコード"><button id="expJoin" type="button">参加</button></div><button id="expRecent" type="button" hidden>前回のレイドに戻る</button><p>戦闘中の部屋にも空きがあれば参加できます。</p></div><div id="expRoom" class="exp-chapter" hidden><div class="exp-top"><b id="expRoomCode"></b><span id="expCount"></span></div><p id="expHP"></p><ul id="expMembers"></ul><div class="exp-join exp-invite-links"><input id="expInvite" readonly aria-label="招待URL"><a id="expLine" class="line-invite" target="_blank" rel="noopener noreferrer">LINEで招待</a><button id="expShowQR" type="button">招待QR</button><button id="expCopy" type="button">コピー</button></div><button id="expRaidStart" class="primary" type="button">討伐開始</button><button id="expRaidBack" type="button">退室</button></div></div><p id="expStatus" role="status"></p></div><div id="expGame" hidden><div class="exp-hud"><div class="exp-boss"><div><b id="expBossName"></b><small id="expBossHP"></small></div><div class="exp-hp"><i id="expBossFill"></i></div></div><span id="expTime"></span><div class="exp-hud-actions"><button id="expBattleInvite" type="button" hidden aria-label="レイド招待QR">QR</button><button id="expBattleLeave" type="button" aria-label="対戦を終了">×</button></div><div id="expPartyHP"></div></div><div class="exp-field"><canvas id="expCanvas" width="960" height="540" aria-label="ストーリー・レイド戦"></canvas><button id="expSkip" type="button" hidden>スキップ　›</button><div id="expEvent" aria-live="polite"></div><div id="expResult" hidden><div id="expScore" hidden></div><h2 id="expResultTitle"></h2><div id="expRoad" hidden><div id="expTrack" aria-label="巡礼の進行状況"></div><strong id="expStage"></strong><span id="expStageKind"></span><div class="roadDuel"><canvas id="expSky" width="960" height="540" aria-hidden="true" hidden></canvas><canvas id="expLeft" width="480" height="320"></canvas><canvas id="expRight" width="480" height="320"></canvas><i class="roadVs">VS</i></div><div class="roadNames"><b id="roadP1"></b><b id="roadP2"></b></div></div><p id="expResultText"></p><div class="soulChoices"><button id="soulBody" type="button" hidden></button><button class="primary" id="expNext" type="button">次へ進む</button><button id="soulTie" type="button" hidden>赤い糸を結ぶ</button><button id="expRetry" type="button">再挑戦</button></div><button id="expReturn" type="button">戻る</button></div></div><div id="expTouch"><div class="stick" id="expStick" aria-label="移動"><div class="knob" id="expKnob"></div></div><div class="touch-buttons"><button data-exp-act="guard">ガード</button><button data-exp-act="jump">ジャンプ</button><button data-exp-act="grab">つかみ</button><button data-exp-act="special">必殺技</button><button data-exp-act="attack">攻撃</button><button data-exp-act="heavy">強攻撃</button></div></div></div><dialog id="expFinale" aria-labelledby="finalHeading"><div id="finalPage"><button type="button" id="finalSkip" aria-label="エンディングをスキップ">スキップ ›</button><div id="finalScene"></div><div id="finalWords"><small id="finalChapter"></small><h2 id="finalHeading"></h2><p id="finalLine"></p></div><div id="finalCast"></div></div><footer><input id="finalSeek" type="range" min="0" step="0.1" aria-label="終幕の再生位置"><small id="finalTitle"></small><span id="finalTime"></span><button type="button" id="finalPause">一時停止</button></footer></dialog><dialog id="expInviteDialog" aria-labelledby="expQrTitle"><div class="exp-qr-head"><h3 id="expQrTitle">レイド招待QR</h3><button id="expQrClose" type="button" aria-label="閉じる">×</button></div><canvas id="expQR" aria-label="レイド参加用QRコード"></canvas><div class="exp-join exp-invite-links"><input id="expQrURL" readonly aria-label="レイド招待URL"><a id="expQrLine" class="line-invite" target="_blank" rel="noopener noreferrer">LINEで招待</a><button id="expQrCopy" type="button">コピー</button></div><p id="expQrRunning" hidden>招待中も戦闘は進行します。</p><p id="expQrStatus" role="status"></p></dialog></section></main></div><dialog id="arenaFighterDialog"`);
 replace('</style>',`
 .exp-entry{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:9px 0 12px}
 .exp-entry button{background:linear-gradient(135deg,#382b29,#1a2638);border:1px solid #9e805d;text-align:left;padding:12px}.exp-entry button:nth-child(2){background:linear-gradient(135deg,#283744,#231e35);border-color:#64778c}
 .exp-entry b,.exp-entry small{display:block}.exp-entry b{font-size:16px;color:#f2d6a4}.exp-entry small{font-size:11px;color:#bfc8d5;margin-top:4px}
 #expGame[data-cinema=yes] :is(.exp-hud,#expEvent,#expTouch){visibility:hidden;pointer-events:none}
 #expGame #expSkip{position:absolute;top:4px;right:5px;z-index:50;min-height:40px;border:none;background:#04060ba8;color:#ffdf9d;font:14px serif;padding:6px 12px;touch-action:manipulation}
 #expScore article div{gap:9px;padding:3px 0;font-size:13px}
 #expScore article b{white-space:nowrap}
 #expFinale{padding:0;background:#070c14;color:#fff2d7;width:min(980px,98vw);max-width:98vw;max-height:96dvh;border:1px solid #a58853;font-family:var(--serif,serif);box-shadow:0 18px 90px #000}
 #expFinale::backdrop{background:#020408f5}
 #finalPage{position:relative;isolation:isolate;min-height:min(62dvh,565px);overflow:hidden;display:flex;align-items:end;justify-content:space-between;gap:20px;padding:clamp(18px,4vw,50px)}
 #finalScene{position:absolute;right:0;top:0;height:100%;aspect-ratio:1.125;min-width:60%;mask-image:linear-gradient(90deg,transparent,#000 24%);z-index:-2;background:url("./victory/journey.webp") 0 0/201% 404% no-repeat}
 #finalPage:before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#080c13 25%,#080c13d9 42%,transparent 79%),linear-gradient(0deg,#070c14 0%,transparent 43%);z-index:-1}
 #finalWords{max-width:52%;text-shadow:0 2px 8px #000}
 #expFinale small,#finalChapter{color:#e9c98b;letter-spacing:.13em;font:13px Georgia,serif}
 #finalHeading{font-size:clamp(23px,3.4vw,41px);letter-spacing:.08em;margin:10px 0;padding-bottom:10px;border-bottom:1px solid #b3965a84}
 #finalLine{font-size:clamp(14px,1.65vw,18px);line-height:1.9;margin:0}
 #finalCast{display:flex;min-width:0;align-items:end;max-width:46%;gap:4px}
 #finalCast figure{margin:0;text-align:center;min-width:0;text-shadow:0 1px 4px black}
 #finalCast canvas{width:100%;max-width:154px;filter:drop-shadow(0 5px 8px #000)}
 #finalCast figcaption{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}
 #expFinale footer{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 16px 16px;border-top:1px solid #89734b66}
 #finalSeek{min-width:0;width:100%;accent-color:#e6c582;height:22px;touch-action:none}
 #finalTitle{margin-right:auto}
 #expFinale #finalSkip{position:absolute;top:8px;right:8px;z-index:8;min-height:44px;padding:6px 12px;border:1px solid #ad9461;background:#0a101be8;color:#ffe7b8;border-radius:3px;font-size:13px;touch-action:manipulation}
 #expFinale footer button{border:1px solid #a98d52;border-radius:2px;font:14px var(--serif,serif);padding:8px 12px;min-height:42px;background:#121c2a;color:#fce3b2}
 @media(max-width:660px) and (orientation:portrait){
  #finalPage{flex-direction:column-reverse;align-items:stretch;gap:12px;min-height:60dvh;justify-content:end;padding-top:26vw}
  #finalScene{width:100%;height:auto;mask-image:none}
  #finalPage:before{background:linear-gradient(0deg,#070c14 12%,#070c14ef 38%,transparent 81%)}
  #finalWords,#finalCast{max-width:100%;justify-content:center}
  #finalCast canvas{max-width:100px}#finalTitle{width:100%}#finalTime{margin-right:auto}
 }
 @media(max-height:500px){
  #finalPage{min-height:61dvh;padding:12px 20px}
  #expFinale footer{padding:5px 12px;gap:5px}
  #finalHeading{font-size:21px;margin:4px 0}#finalLine{line-height:1.45;font-size:13px}
  #finalCast canvas{max-width:110px}
 }
 ${cinemaCSS}
 #expedition[hidden],#expedition [hidden]{display:none!important}
 #expedition{max-width:820px;margin:auto;color:#dfe8f4}.exp-top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:12px 0}.exp-top h2{font-size:28px;margin:3px 0;color:#e8c991}.exp-top small{font-size:11px;letter-spacing:.07em;color:#b7a68e}
 .exp-pick{display:grid;grid-template-columns:1fr 1fr;gap:8px}.exp-pick label{min-width:0;color:#b9c6d7;font-size:12px}.exp-pick select{width:100%;margin-top:4px;font-size:14px;padding:10px}
 .exp-chapter{padding:16px;border:1px solid #526074;border-radius:12px;background:#1c2534;margin:12px 0;display:grid;gap:10px}.exp-chapter h3{margin:0;color:#f0d3a2;font-size:20px}.exp-chapter p{margin:0;line-height:1.6;color:#c9d2df;font-size:14px}.exp-chapter small{color:#aac18e}.exp-route{display:grid;gap:4px;padding:12px 0;border-top:1px solid #45506a}.exp-route span{font-size:11px;color:#b9a788}.exp-route b{font-size:17px}#expPromise{color:#eed39c;line-height:1.6;margin-bottom:7px;font-family:Georgia,"Yu Mincho",serif}.exp-chapter button{min-height:43px}.exp-join{display:flex;gap:6px;min-width:0}.exp-join input{flex:1;min-width:0;width:100%;background:#101824;color:#f3f5fb;border:1px solid #4c5d73;border-radius:8px;padding:10px;font-size:14px}.exp-join button{flex:none}
 .exp-hud-actions{display:flex;gap:5px;align-items:center}#expInviteDialog{width:min(370px,calc(100% - 24px));max-height:88dvh;overflow:auto;padding:16px;border:1px solid #b39d74;border-radius:6px;background:#1c2327;color:#e8dfcf;margin:auto;box-shadow:0 12px 60px #000b}#expInviteDialog::backdrop{background:#06090cbb}.exp-qr-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.exp-qr-head h3{margin:0;font-size:18px}#expQR{display:block;width:min(100%,238px);height:auto;margin:14px auto;background:white;image-rendering:pixelated}#expInviteDialog p{font-size:12px;color:#d5bf98;margin:8px 0 0}#expInviteDialog p:empty{display:none}@media(orientation:landscape) and (max-height:550px){#expQR{width:min(100%,160px);margin:8px auto}#expInviteDialog{padding:9px}}
 #expMembers{padding-left:20px;margin:0;line-height:1.8}#expStatus{color:#f4c58d;font-size:13px}
 body.expedition-playing .app{max-width:none;padding:8px}body.expedition-playing .app>header{display:none}body.expedition-playing #expedition{max-width:1200px;position:relative}
 #expGame{position:relative}.exp-hud{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:4px 8px;margin-bottom:5px}.exp-boss>div:first-child{display:flex;justify-content:space-between;align-items:center;gap:6px}.exp-boss b{font-size:13px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#f4d7a5}.exp-boss small{font-size:11px;white-space:nowrap}.exp-hp{height:8px;background:#353944;border-radius:4px;overflow:hidden}.exp-hp i{display:block;height:100%;background:#d6666b}.exp-hud button{min-width:30px;padding:4px 7px}.exp-hud #expTime{font-size:14px;font-weight:800;font-variant-numeric:tabular-nums}#expPartyHP{grid-column:1/-1;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#beeadb}
 .exp-field{position:relative;aspect-ratio:16/9;width:100%;margin:auto;overflow:hidden;border:1px solid #43536b;border-radius:8px;background:#101824;touch-action:none}.exp-field canvas{width:100%;height:100%;display:block}.exp-field #expEvent{position:absolute;top:4px;left:50%;transform:translateX(-50%);color:#ffe4ae;background:#151b27c9;padding:3px 8px;border-radius:5px;font-size:12px;white-space:nowrap;pointer-events:none}.exp-field #expEvent:empty{display:none}
 #expGame #expResult[data-route=yes]:not([hidden]){
  --gold:#f7d591;position:fixed;z-index:1000;inset:0;overflow-y:auto;touch-action:pan-y;
  background:linear-gradient(180deg,#070a10da,#080d18a6 40%,#07090ff7),url("./eternal-night.webp") 68% 42%/cover;
  display:flex;align-items:center;justify-content:safe center;gap:clamp(7px,1.8dvh,20px);border:0;border-radius:0;
  padding:max(16px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));
  font-family:Georgia,"Yu Mincho",serif
 }
 #expResult[data-route=yes]>*{flex:none}
 #expGame #expResult[data-route=yes] :is(#expNext,#expRetry){background:linear-gradient(105deg,#b38b50,#f7dfa7 48%,#bf9a63);border-color:#ffe2ab;color:#1c1510;font-weight:800}
 @media(prefers-reduced-motion:no-preference){
 #expLeft{--from:-35%;animation:roadFace .55s cubic-bezier(.2,.7,.3,1)}
 #expRight{--from:35%;animation:roadFace .55s cubic-bezier(.2,.7,.3,1)}
 .roadVs{animation:roadClash .7s ease-out}
 .roadDuel{box-shadow:0 8px 26px #0009}
 }
 @keyframes roadFace{from{translate:var(--from) 0;opacity:0}}
 @keyframes roadClash{0%,25%{scale:1.75;opacity:0}65%{scale:.94;opacity:1}}
 
 #expGame #expResult[data-route=yes] #expResultTitle{font:600 clamp(14px,2.4dvh,24px) Georgia,serif;letter-spacing:.23em;color:var(--gold)}
 #expedition #expSetup #expStorySetup #soulStart{display:grid;text-align:left;gap:5px;width:100%;margin:0 0 12px;padding:15px 18px;border:1px solid #c49c68;border-radius:5px;background:linear-gradient(100deg,#070e1dfc,#10192bb0 55%,#55193440),url('/eldias/view-eclipse.webp') center 47%/cover;color:#ffefd2;text-shadow:0 1px 4px #090916}
 #soulStart:disabled{opacity:1;filter:saturate(.45);cursor:default}#soulStart:disabled strong{color:#c4bcaf}#soulStart strong{font:600 20px serif;letter-spacing:.09em}
 #soulStart small,#soulStart span{font:12px serif;color:#ffe1a7;letter-spacing:.11em}
 #expedition #expSetup #expStorySetup #soulContinue{width:100%;margin:0 0 12px}
 .soulChoices{display:contents}
 #expGame #expResult .soulChoices #soulBody{border-color:#7de4ed;color:#b2f8ff;background:#142d3f}
 #expGame #expResult .soulChoices #soulTie{background:linear-gradient(110deg,#571b36,#39182d);border-color:#ff9ea8;color:#ffe2c6}
 #expRoad{width:min(940px,100%);text-align:center}
 #expTrack{position:relative;display:flex;justify-content:space-between;align-items:center;margin:10px 8% clamp(12px,3dvh,36px);height:28px}
 #expTrack:before,#expTrack:after{content:"";position:absolute;left:0;width:100%;height:2px;background:#716858}
 #expTrack:after{width:var(--progress);background:#ffda89;box-shadow:0 0 12px #ffae3a;animation:roadTravel .85s ease-out}
 #expTrack span{position:relative;width:0;display:grid;place-content:center;z-index:1}
 #expTrack i{width:clamp(22px,5.8vw,32px);aspect-ratio:1;display:grid;place-items:center;border-radius:50%;border:1px solid #968c7d;color:#c8c0b5;background:#111620;font:bold clamp(12px,3.5vw,17px) Georgia,serif}
 #expTrack span:not(.duel) i{outline:1px solid #b59a67;outline-offset:3px;border-radius:4px}
 #expTrack svg{width:84%;height:84%}
 #expTrack span.sealed i{outline:1px solid #756a5999;outline-offset:1px;color:#a49b8d;background:linear-gradient(135deg,#292931,#0b1018);border-color:#605b54}
 #expTrack .king i{color:#ffdf9a}
 #expTrack span.done:not(.duel) i{background:#231d18;color:#ffdf93}
 #expTrack span.done:not(.duel):after{content:'✓';position:absolute;bottom:-6px;left:4px;background:#ffe1a4;color:#271b13;font:bold 10px/13px system-ui;border-radius:50%;width:13px}
 @media(prefers-reduced-motion:no-preference){#expTrack .current svg{animation:unseal .85s ease-out}}
 @keyframes unseal{from{opacity:0;transform:scale(.2) rotate(-60deg)}70%{transform:scale(1.16)}}
 #expTrack .done i{background:#d9b878;color:#171109;border-color:#ffe4a0}
 #expTrack .current i{color:#ffefbf;background:#5a3716;border-color:#ffe09b;box-shadow:0 0 14px #ffb540;animation:roadPulse 1.45s ease-in-out infinite}
 #expTrack .current:before{content:"";width:8px;height:8px;position:absolute;left:-4px;top:-15px;background:var(--gold);transform:rotate(45deg);box-shadow:0 0 9px gold}
 @keyframes roadPulse{50%{background:#ffe09a;color:#180d05;box-shadow:0 0 25px 5px #ffab4777;transform:scale(1.14)}}
 @keyframes roadTravel{from{width:var(--previous)}}
 #expStage{display:block;font:italic 600 clamp(30px,min(10vw,8dvh),72px)/1 Georgia,serif;letter-spacing:.14em;color:#fff2d7;text-shadow:0 2px 10px #060a13}
 #expStageKind{display:block;margin:6px 0 14px;font-size:13px;color:var(--gold);letter-spacing:.14em}
 .roadDuel{position:relative;isolation:isolate;display:flex;height:clamp(145px,32dvh,345px);border-block:1px solid #b79a61;overflow:hidden;background:#151b29}
 .roadDuel #expSky{position:absolute;inset:0;width:100%;height:100%;z-index:-2;object-fit:cover}
 .roadDuel[data-sky]::before{background:linear-gradient(110deg,#142746a6,#36618842)}
 .roadDuel[data-sky]::after{background:linear-gradient(100deg,#32132877,#8e34356b)}
 .roadDuel:before,.roadDuel:after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(110deg,#142746a6,#36618885),url("./gathering-hall.webp") center/cover;clip-path:polygon(0 0,54% 0,46% 100%,0 100%)}
 .roadDuel:after{background:linear-gradient(100deg,#321328b3,#8e3435aa),url("./eternal-night.webp") right center/cover;clip-path:polygon(54% 0,100% 0,100% 100%,46% 100%)}
 #expGame .roadDuel canvas:not(#expSky){width:50%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 8px #060914cc)}
 .roadVs{position:absolute;inset:0;display:grid;place-items:center;font:italic bold clamp(36px,8vw,82px) Georgia,serif;color:#ffe7af;text-shadow:2px 2px #38230d,0 0 19px #050303}
 .roadVs:before{content:"";position:absolute;height:150%;width:2px;transform:rotate(14deg);background:linear-gradient(#f6b754,transparent 39% 61%,#f6b754);box-shadow:0 0 18px #fbb653}
 .roadNames{display:grid;grid-template-columns:1fr 1fr;align-items:center;color:#fff5df;font-size:clamp(16px,3.6vw,27px);letter-spacing:.06em;padding-top:10px}
 .roadNames b{padding:0 5px;text-wrap:balance;overflow-wrap:anywhere}
 #expResult[data-route=yes] #expResultText{max-width:46em;font-size:14px;line-height:1.65}
 #expGame #expResult[data-route=yes] button:where(:not(.songDrop button)){min-height:44px;width:min(72vw,320px);letter-spacing:.13em}
 #expGame #expResult[data-route=yes] #expReturn{background:transparent;color:#d0c6b3;border:0}
 #expGame:has(#expResult[data-route=yes]:not([hidden])) #expTouch{display:none}
 @media(orientation:portrait){
 .roadDuel{height:clamp(148px,46vw,340px)}
 #expGame .roadDuel canvas:not(#expSky){transform:scale(1.19)}
 }
 @media(max-height:530px) and (orientation:landscape){
 #expGame #expResult[data-route=yes]:not([hidden]){gap:4px;padding-block:6px}
 #expRoad{width:min(90%,155dvh)}
 #expTrack{margin:10px 9% 4px;height:22px}
 #expTrack i{width:20px;font-size:12px}
 #expStage{display:inline-block;font-size:24px}
 #expStageKind{display:inline-block;margin:0 0 5px 10px;font-size:11px}
 .roadDuel{height:36dvh}
 .roadNames{font-size:15px;padding-top:3px}
 #expGame #expResult[data-route=yes] button:where(:not(.songDrop button)){min-height:32px;padding:4px}
 #expGame #expResult[data-route=yes] .soulChoices:has(#soulBody:not([hidden])){display:flex;gap:6px;width:min(94vw,720px);justify-content:center}
 #expGame #expResult[data-route=yes] .soulChoices:has(#soulBody:not([hidden])) button{width:auto;flex:1;letter-spacing:0;font-size:14px;min-height:40px}
 #expGame #expResult[data-route=yes] .soulChoices #soulBody:not([hidden]){flex:1.5}
 #expResult:has(#soulBody:not([hidden])) .roadDuel{height:29dvh}
 #expGame #expResult[data-route=yes] #expReturn{position:absolute;top:4px;right:3%;font-size:12px;min-width:0;width:auto}
 }
 @media(prefers-reduced-motion:reduce){#expTrack:after,#expTrack .current i{animation:none}}
 #expGame #expResult:has(#expScore:not([hidden]))>:not(#expScore){display:none}
 #expScore{width:min(750px,96%);text-align:center;font:14px Georgia,"Yu Mincho",serif;font-variant-numeric:tabular-nums;color:#f5e7ca}
 ${honorsCSS}
 #expScore header{letter-spacing:.24em;font-size:12px;color:#f2ce8f}
 #expScore strong{display:block;font:clamp(28px,6vw,62px) Georgia;letter-spacing:.09em;margin:10px 0 20px;background:linear-gradient(#fff6d9 25%,#eab65e 76%,#af7033);color:transparent;background-clip:text;filter:drop-shadow(0 2px 14px #eeb45266)}
 #expScore section{display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:left}
 #expScore article,#expScore details{background:linear-gradient(120deg,#171e28e8,#090d15e8);border:1px solid #ac905d80;padding:12px 18px}
 #expScore h3{font-size:15px;letter-spacing:.14em;margin:0 0 6px;padding-bottom:7px;border-bottom:1px solid #ccab6a55;color:#edca8a}
 #expScore h3:before{content:'✦　'}
 #expScore article div,#expScore footer{display:flex;align-items:center;justify-content:space-between;line-height:1.85}
 #expScore b{font-family:Georgia;color:#ffdf9e;font-size:17px;font-weight:400}
 #expScore footer{background:linear-gradient(90deg,transparent,#48362999,transparent);border-block:1px solid #cca75e;margin:18px 0;padding:9px 5%;text-align:left;font-size:13px}
 #expScore footer span:last-child{text-align:right}
 #expScore footer b{display:block;line-height:1.15;font-size:clamp(23px,4vw,36px)}
 #expScore #expTotal{color:#fff4c9;text-shadow:0 0 16px #efae59aa}
 #expScore details{margin-bottom:12px;cursor:pointer}
 #expGame #expResult #scoreNext{background:linear-gradient(110deg,#bd9556,#ffe8b6,#bc985e);color:#191412;border:1px solid #f8e6ba;font-weight:700}
 @media(max-width:600px){#expScore section{grid-template-columns:1fr}}
 @media(max-height:760px){#expScore strong{margin:4px 0 8px}#expScore article{padding:8px 12px}#expScore article div{line-height:1.55}#expScore footer{margin:8px 0}}
 @media(max-height:500px){#expScore{font-size:12px}#expScore strong{margin:2px;font-size:28px}#expScore article,#expScore details{padding:5px 12px}#expScore h3{font-size:13px;margin:0;padding:2px}#expScore article div{line-height:1.4}#expScore b{font-size:14px}#expScore footer,#expScore details{margin:5px 0;padding-block:2px}#expScore footer b{font-size:22px}}
 #expResult{position:absolute;inset:0;background:#0a101ae8;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;z-index:10;color:#f0dcc2}#expResult h2{font-size:clamp(22px,5vw,40px);margin:0}#expResult p{margin:0;font-size:13px}#expResult button:where(:not(.songDrop button)){min-width:150px;min-height:38px}
 body:is(.playing,.expedition-playing) :is(#game,#expGame) :not(input,textarea,select,[contenteditable=true]){
  -webkit-touch-callout:none;-webkit-user-select:none;user-select:none
 }
 #expGame :is(#expTouch,#expTouch *,#expCanvas),#game .touch *{touch-action:none;overscroll-behavior:none}
 #expKnob,#knob,#twinKnob{pointer-events:none}
 body :is(button,summary){touch-action:manipulation}
 @media(pointer:coarse){body :is(input,textarea,select){font-size:max(16px,1em)}}
 #expTouch{display:none;justify-content:space-between;align-items:center;gap:12px;padding:9px 0;touch-action:none}#expTouch button[data-exp-act=attack]{background:#dfff64;color:#171c23;border-color:#e8ffb5}#expTouch button[data-exp-act=special]{background:#268cbd}#expTouch button[data-exp-act=heavy]{background:#9e4555}
 @media (any-pointer:coarse),(max-width:850px){#expTouch{display:flex}#expTouch .stick{width:110px;height:110px}}
 @media (orientation:landscape) and (max-height:550px){body.expedition-playing .app{padding:env(safe-area-inset-top,0px) max(4px,env(safe-area-inset-right,0px)) env(safe-area-inset-bottom,0px) max(4px,env(safe-area-inset-left,0px))}#expGame{min-height:calc(100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))}.exp-hud{height:36px;gap:2px 7px;margin:0 0 2px}.exp-boss b{font-size:11px}.exp-boss small{font-size:10px}.exp-hp{height:5px}#expPartyHP{font-size:10px;line-height:1}.exp-field{width:min(100%,calc((100dvh - 38px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))*1.77778));border:0}#expTouch{position:absolute;inset:38px 3px 3px;align-items:flex-end;pointer-events:none;padding:0;z-index:5}#expTouch .stick,#expTouch .touch-buttons{pointer-events:auto;opacity:.86}#expTouch .stick{width:clamp(72px,29dvh,120px);height:clamp(72px,29dvh,120px)}#expTouch .knob{width:43%;height:43%}#expTouch .touch-buttons{grid-template-columns:repeat(3,clamp(38px,14dvh,58px));grid-auto-rows:clamp(38px,14dvh,58px)}#expTouch .touch-buttons button{font-size:10px}#expGame:has(#expResult:not([hidden])) #expTouch{display:none}}
 </style>`);
 replace('</script></body></html>', '\n('+setupExpedition.toString()+')(('+(goro?goroStory(createExpeditionKernel.toString()):createExpeditionKernel.toString())+')({newMatch,step,blank,applyHit}),'+JSON.stringify(online)+',('+sovereignArt.toString()+')(),('+nemesisArt.toString()+')(('+createRivalPlayer.toString()+')(arcana)),'+JSON.stringify(memories)+','+storyReel.toString()+','+mountReel.toString()+','+createEldias.toString()+','+createAurelia.toString()+','+mountBook.toString()+','+JSON.stringify(compileThreads(createExpeditionKernel({}).names))+','+createBarrage.toString()+','+mountRaidEnding.toString()+','+paintFusion.toString()+','+createRaidMotion.toString()+','+createRaidRig.toString()+','+createStoryRig.toString()+','+soulStory.toString()+','+createPilgrimage.toString()+');\n</script></body></html>');
 replace('function syncBattleMusic(gesture=false){','let expMusicStage=null,expeditionPaused=false;function syncBattleMusic(gesture=false){');
 replace("scene!=='game'||!match||match.over||paused){stopBattleMusic(!!match?.over)", "scene!=='game'&&(scene!=='expedition-game'||expMusicStage===null||expeditionPaused)||scene==='game'&&(!match||match.over||paused)){stopBattleMusic(scene==='game'&&!!match?.over)");
 replace('if(!battleTrack||battleTrack.stage!==',"if(scene==='expedition-game'){if(!battleTrack)selectBattleTrack(expMusicStage)}else if(!battleTrack||battleTrack.stage!==");
 h=applyArenaPresentation(h,{online});
 h=applyArenaOnlinePicker(h);
 h=addSoundTest(addVictory(adorn(partyClient(polishHall(applyArenaAtmosphere(h))))));
 replace('function setArenaOptions(open){',`window.matchMedia?.('(orientation:landscape) and (max-height:550px)')?.addEventListener?.('change',e=>{
  setArenaOptions(false);
  if(scene!=='game'||mode!=='training')return;
  $('trainingTools').hidden=true;
  $('arenaTraining').setAttribute('aria-expanded','false');
  clearInput();
 });
 function setArenaOptions(open){`);
 h=addChronicle(addRealms(ringLobby(h)),createExpeditionKernel({}).names);
 replace('</head>',battleStyle+'</head>');
 if(online)replace("<script>\n'use strict';","<script>\n'use strict';\nwindow.GOROBRAWL_ROOM_ENDPOINT='same-origin';window.GOROBRAWL_STAGE_MUSIC_BASE='/music/';");
 else replace('id="openOnline"','id="openOnline" hidden style="display:none"');
 if(goro){
  const back=original.match(/<a class="goroku-return"[^>]*>.*?<\/a>/)?.[0];
  if(!online)return goroClient(h);
  if(!back)throw Error('Missing dictionary return link');
  replace('<footer class="title-footer"><span> BRAWL ARENA </span>','<footer class="title-footer">'+back);
  replace('</style>','.title-footer .goroku-return{pointer-events:auto;color:inherit;letter-spacing:normal;border:none;padding:7px 0;margin:-7px 0}</style>');
  return goroClient(h);
 }
 if(/miuchi-goroku-migration|tokuoma-draft-migration|ガニメデ由来|チャオスよ由来/.test(h))throw Error('External community integration remains');
 return h;
}


