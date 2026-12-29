// Standalone public edition generated from the same battle engine.
const names=Object.freeze({
 HAM:'疾風',TEM:'火乃',TKH:'玄武',KEV:'晶',TNK:'金剛',AOB:'浮月',YOD:'獣牙',AMA:'光莉',MNM:'紫苑',KZ:'蒼羽',
 OKD:'灯狐',IKS:'三雲',INM:'飛燕',GNI:'響',KRS:'烈拳',MMN:'風凪',YOM:'影丸',CHA:'紅蓮',
 GMD:'双葉',MKG:'双葉',NMD:'焔',BHI:'焔',YMR:'遺月',OSG:'遺月',OMA:'月刃',KKK:'月刃',
 CYO:'轟',NKY:'轟',AOS:'誓',OMY:'誓',OSY:'鉱太',ASI:'鉱太'
});
export function makeArena(original,{online=true}={}){
 let h=original;
 function replace(from,to){if(typeof from==='string'?!h.includes(from):!from.test(h))throw Error('Arena source marker missing: '+String(from).slice(0,100));h=h.replace(from,to)}
 replace(/<title>.*?<\/title>/,'<title>BRAWL ARENA — 対戦アクション</title>');
 replace(/<header><div class="brand">.*?<\/header>/,'<header><div class="brand">BRAWL <em>ARENA</em></div><div class="version">1.1 · 全25体使用可能</div></header>');
 replace('身内語録 × 対戦アクション','対戦アクション');
 replace('GORO<br><span>BRAWL</span>','BRAWL<br><span>ARENA</span>');
 replace(/const HIDDEN_FIGHTERS=\[.*?\n/,'const HIDDEN_FIGHTERS=[];\n');
 replace(/const TOKUOMA_EMBED_ORIGINS=[\s\S]*?(?=let stickTouchId)/,
   'const arenaNames='+JSON.stringify(names)+';\nfunction brawlDisplayName(f){return arenaNames[f.name]||f.name}\nfunction brawlWinnerLabel(m){if(m.winner===-1)return "DRAW";const f=m.players[m.winner].f,person=mode==="online"&&m.s.names?.[m.winner];return (person?person+" / ":"")+brawlDisplayName(f)+" WIN!"}\n');
 h=h.replace(/(?:ガニメデ|やめろお前|チャオスよ)由来。/g,'');
 // Remove the dictionary connection, not merely hide the link.
 h=h.replace(/<a id="(?:dictionaryConnect|gameDictionaryConnect)"[^>]*>.*?<\/a>/g,'');
 h=h.replace(/<span id="(?:dictionaryQuoteStatus|gameQuoteStatus)"[^>]*><\/span>/g,'');
 h=h.replaceAll('身内語録を送る','定型メッセージ').replaceAll('語録を検索','メッセージを検索').replaceAll('語録がありません','メッセージがありません');
 replace(/let dictionaryPresets=[\s\S]*?(?=function cleanChat)/,'let dictionaryPresets=["よろしく！","対戦ありがとう！","ナイスプレイ！","もう一戦！","いい勝負！","GG","準備OK！","観戦します"];\n');
 replace(/function normalizeDictionaryQuotes[\s\S]*?(?=function chatPresets)/,'function initDictionarySync(){chatPresets()}\nfunction quoteConnectionUI(){}\n');
 replace(/function applyDictionaryFeed[\s\S]*?(?=const quoteView)/,'function refreshDictionaryQuotes(){}\n');
 h=h.replaceAll('gorobrawl.','brawlarena.');
 replace("return '/account'","return '/arena/account'");
 replace("location.host+'/room'","location.host+'/arena/room'");
 replace('>ログインして戦績・解放を保存<','>ログインして戦績を保存<');
 replace('称号や隠しファイターをオンラインでも使おう。ゲストの記録はこの端末のみ・アカウントとは別です。','全ファイターはゲストでも使用可能。ログインは任意です。');
 replace('自分の戦績を残し、実績・称号・隠しファイターを解放しよう。','自分の戦績を残し、実績と称号を集めよう。');
 replace(/<section id="profileGuestProgress"[\s\S]*?<\/section>/,'<section id="profileGuestProgress" class="profile-block"><h3>全ファイター使用可能</h3><p>ログイン・解放条件は不要です。</p><div id="guestChallenges"></div></section>');
 replace('挑戦・隠しファイター','ファイター');
 replace("$('homeProgress').hidden=!ready.length&&!guest;","$('homeProgress').hidden=true;");
 replace("o.textContent=f.name+' / '+f.type","o.textContent=brawlDisplayName(f)+' / '+f.type");
 replaceAllSafe();
 function replaceAllSafe(){h=h.replaceAll("+' / '+p.f.name","+' / '+brawlDisplayName(p.f)").replaceAll("+' / '+FIGHTERS[v.fighter].name","+' / '+brawlDisplayName(FIGHTERS[v.fighter])")}
 // Preserve network IDs; translate every fighter achievement label on receipt.
 replace('function applyProfile(data){','function applyProfile(data){if(data?.achievements){for(const a of data.achievements){for(const key of ["title","desc","lore"]){if(typeof a[key]==="string"){for(const [code,name] of Object.entries(arenaNames))a[key]=a[key].replaceAll(code,name);a[key]=a[key].replaceAll("語録","伝承")}}}if(typeof data.titleName==="string"){for(const [code,name] of Object.entries(arenaNames))data.titleName=data.titleName.replaceAll(code,name);data.titleName=data.titleName.replaceAll("語録","伝承")}}');
 replace('<div class="menu-top"><h2>対戦準備</h2>','<div class="menu-top"><h2>対戦準備</h2><button id="quickStart" class="primary" type="button" disabled>すぐ対戦</button>');
 replace("$('start').disabled=false","$('start').disabled=false;$('quickStart').disabled=false;$('quickStart').onclick=()=>$('start').click()");
 replace('</style>','\n.menu-top{flex-wrap:wrap}.menu-top h2{margin-right:auto}.brand{letter-spacing:-.5px}.roster{grid-template-columns:repeat(5,minmax(0,1fr))}.fighter span{white-space:normal}.hero-copy .tiny{font-size:12px}.visual{min-height:350px}@media(max-width:640px){.roster{grid-template-columns:repeat(4,minmax(0,1fr))}.visual{min-height:180px}.hero-copy h1{font-size:42px}.menu-top{gap:6px}.menu-top button{font-size:12px;padding:8px}.menu-top h2{font-size:20px}}\n</style>');
 // Room chat and one-tap return, independent of community accounts.
 replace('<button id="quickStart" class="primary" type="button" disabled>すぐ対戦</button>', '<button id="quickStart" class="primary" type="button" disabled>すぐ対戦</button><button id="arenaRecent" hidden type="button" class="recent-room">前回の部屋に戻る</button>');
 replace('<button id="copyRoom">招待URLをコピー</button>','<button id="copyRoom">招待URLをコピー</button><button id="arenaLobbyChat" type="button">コメントを書く</button>');
 replace('<button id="toggleDanmaku"','<button id="arenaGameChat" type="button" hidden aria-expanded="false" aria-controls="gameChat">コメント</button> <button id="toggleDanmaku"');
 replace('<h3>観戦コメント</h3>','<div class="arena-chat-head"><h3>ルームコメント</h3><button id="arenaCloseChat" type="button">閉じる</button></div>');
 h=h.replaceAll('maxlength="160" placeholder="コメント"','maxlength="100" placeholder="コメントを入力"').replaceAll('観戦コメント履歴','ルームコメント履歴').replaceAll('aria-label="観戦コメント"','aria-label="ルームコメント"');
 for(const p of ['lobby','game'])replace('<div class="chat-actions"><button id="'+p+'Clap"', '<div id="'+p+'ChatStatus" class="arena-chat-status" role="status"></div><div class="chat-actions"><button id="'+p+'Clap"');
 replace("function rememberRoom(code){if(!/^[A-Z0-9]{6,12}$/.test(code||''))return;lastRoomCode=code;try{localStorage.setItem('brawlarena.lastRoom',code)}catch{}}", "function syncArenaRecent(){const b=$('arenaRecent');b.hidden=typeof location==='undefined'||location.protocol==='file:'||!/^[A-F0-9]{12}$/.test(lastRoomCode);b.textContent='前回の部屋に戻る'+(lastRoomCode?' · '+lastRoomCode:'')}\nfunction rememberRoom(code){if(!/^[A-F0-9]{12}$/.test(code||''))return;lastRoomCode=code;try{localStorage.setItem('brawlarena.lastRoom',code)}catch{}syncArenaRecent()}");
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
 replace("$('onlineStatus').textContent='接続が切れました。再参加してください。'","$('onlineStatus').textContent=joined?'接続が切れました。「前回の部屋に再参加」で戻れます。':create?'部屋を作成できませんでした。通信状況を確認してください。':'部屋に参加できませんでした。部屋の有効期限・満員・通信状況を確認してください。';");
 replace("let oldSocket=roomSocket,socket=new WebSocket(uri);","let oldSocket=roomSocket,socket;try{socket=new WebSocket(uri)}catch{$('onlineStatus').textContent='接続できませんでした。通信状況を確認してください。';return}");
 replace("$('createRoom').disabled=$('joinRoom').disabled=location.protocol==='file:';","$('createRoom').disabled=$('joinRoom').disabled=location.protocol==='file:';syncArenaRecent();");
 replace('</style>','\n#arenaRecent[hidden],#arenaGameChat[hidden]{display:none!important}#arenaRecent{width:100%;margin:8px 0 0}.arena-chat-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.arena-chat-status{font-size:12px;color:#ffba99;min-height:0}.arena-chat-status:empty{display:none}#gameChat:not([hidden]){display:grid!important;position:fixed;z-index:120;top: max(40px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));width:min(400px,calc(100vw - 16px));max-height:calc(100dvh - 56px);overflow:auto;overscroll-behavior:contain;background:#171e2b;box-shadow:0 10px 35px #000b;border:1px solid #65717c;border-radius:12px;touch-action:pan-y}#gameChat input{user-select:text!important;-webkit-user-select:text!important;-webkit-touch-callout:default!important}#gameChat[hidden]{display:none!important}.gamebar #arenaGameChat{color:var(--lime)}@media(max-height:450px){#gameChat:not([hidden]){top:34px;max-height:calc(100dvh - 42px)}#gameChat .chat-log{height:55px}}\n</style>');
 if(online)replace("<script>\n'use strict';","<script>\n'use strict';\nwindow.GOROBRAWL_ROOM_ENDPOINT='same-origin';window.GOROBRAWL_STAGE_MUSIC_BASE='/music/';");
 else replace('id="openOnline"','id="openOnline" hidden style="display:none"');
 if(/miuchi-goroku-migration|tokuoma-draft-migration|ガニメデ由来|チャオスよ由来/.test(h))throw Error('External community integration remains');
 return h;
}

