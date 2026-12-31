import {drawModes} from './goro-draft.mjs';
import {goroColors} from './goro-colors.mjs';
import {namedMoves} from './goro-moves.mjs';
import {goroLore} from './goro.mjs';
import {goroNames} from '../src/arena-names.mjs';
import {legacyIds,nessNames,nessReady,recruits} from '../src/ness.mjs';

// Use the same assembled Arena UI, art, skills, physics and unlock ceremony.
// Never substitute arbitrary strings in player data or embedded media.
export function nessClient(html,fighters){
 const labels={},rename=new Map();
 const ordinary=fighters.filter(f=>!f.regalia);
 for(const f of ordinary){
  const name=nessNames[f.role],entry=Object.entries(goroNames).find(([,v])=>v===f.name);
  if(!entry||!/^\p{Script=Han}{1,5}$/u.test(name))throw Error('Missing Ness name for '+f.role);
  labels[entry[0]]=name;rename.set(f.name,name);
 }
 if(new Set(rename.values()).size!==ordinary.length||recruits.length!==ordinary.length-6)throw Error('Check Ness roster');
 let h=html;
 function patch(from,to){
  if(typeof from==='string'?!h.includes(from):!from.test(h))throw Error('Ness marker missing: '+String(from).slice(0,80));
  h=h.replace(from,()=>to);
 }
 h=h.replace(/(\bname['"]?:['"])([^'"]+)(['"])/gu,(_,a,k,b)=>a+(rename.get(k)||k)+b);
 patch(/const arenaLore=.*?;\n/,'const arenaLore='+JSON.stringify(goroLore(labels))+';\n');
 patch(/for\(const f of foes\)\{f\[0\]=\(.*?\)\[f\[0\]\]\|\|f\[0\]\}/,'for(const f of foes)f[0]=('+JSON.stringify(labels)+')[f[0]]||f[0];');
 patch(goroNames.飛燕+'は最大2回','一部のファイターは最大2回');
 patch(/const HIDDEN_FIGHTERS=.*\nfunction challengeReady.*\n/,'const HIDDEN_FIGHTERS='+JSON.stringify(recruits)+';\n'+nessReady.toString().replace('nessReady','challengeReady')+'\n');
 patch(/<title>.*?<\/title>/,'<title>ネス窓BRAWL — 永夜の巡礼</title>');
 patch('GORO <em>BRAWL','ネス窓 <em>BRAWL');
 patch('GORO</span><span>BRAWL','ネス窓</span><span>BRAWL');
 patch(/<a class="goroku-return"[^>]+>.*?<\/a>/,'<a class="goroku-return" href="/">特おまに戻る</a>');
 patch('</style>',`
 #arenaTitleLogo span:first-child{font-family:"Yu Mincho","Hiragino Mincho ProN",serif;font-weight:700;letter-spacing:.08em}
 #menu #arenaPreviewName{font-size:clamp(24px,5.8vw,39px);letter-spacing:.045em}
 #menu .fighter span{letter-spacing:.02em;font-size:clamp(11px,2.8vw,15px)}
 #profileErase{color:#ffb5ad;border-color:#a66155;background:none;font-size:12px;margin:14px 0}
 #nessRecord{color:#ead3a2;line-height:1.7;font-size:14px;margin:0 0 12px}
 #profileDialog .challenge-row small{overflow-wrap:anywhere}
 </style>`);
 h=h.replaceAll('/goro/','/api/brawl-arena/').replaceAll("'/account'","'/api/brawl-arena/account'")
 .replaceAll('/arena/','/brawl/media/arena/').replaceAll('/music/','/brawl/media/music/')
 .replaceAll("location.origin+'/?","location.origin+'/brawl/?")
 .replaceAll('gorobrawl.lastRoom','tokuoma.brawl.last-room')
 .replaceAll('gorobrawl.profile.key','tokuoma.brawl.login')
 .replaceAll('gorobrawl.playerName','tokuoma.brawl.nickname')
 .replaceAll('gorobrawl.','tokuoma.brawl.arena.')
 .replaceAll('https://tokuoma-draft-migration.trombonedaidai.workers.dev','https://nessmado.pages.dev');
 patch("img.src='./'+name+'.webp'", "img.src='/brawl/media/arena/'+name+'.webp'");
 // A same-origin list, always open and immediately reusable between sends.
 h=h.replace(/<a id="(?:dictionaryConnect|gameDictionaryConnect)"[^>]*>.*?<\/a>/g,'')
 .replaceAll('身内語録を送る','ネス窓語録').replaceAll('<details class="quote-picker"','<details open class="quote-picker"');
 patch(/let dictionaryPresets=[\s\S]+?(?=function cleanChat)/,`let dictionaryPresets=[],dictionarySyncing=false,dictionarySyncStatus='語録を読み込み中…',dictionaryLastSync=0;
`);
 patch(/function saveDictionaryToken[\s\S]+?(?=function chatPresets)/,`function initDictionarySync(){chatPresets();refreshDictionaryQuotes()}
function quoteConnectionUI(){for(const id of ['dictionaryQuoteStatus','gameQuoteStatus'])$(id).textContent=dictionarySyncStatus}
`);
 patch(/function applyDictionaryFeed[\s\S]+?(?=const quoteView=)/,`async function refreshDictionaryQuotes(){
 if(typeof fetch!=='function'||dictionarySyncing||Date.now()-dictionaryLastSync<30000)return;
 dictionarySyncing=true;dictionaryLastSync=Date.now();
 try{
  const r=await fetch('/api/brawl-online/quotes'),next=normalizeDictionaryQuotes((await r.json()).quotes);
  if(!r.ok||!next)throw Error();
  if(JSON.stringify(next)!==JSON.stringify(dictionaryPresets)){
   dictionaryPresets=next;for(const v of Object.values(quoteView))v.random=null;
   renderQuotes();
  }
  dictionarySyncStatus='ネス窓語録 '+next.length+'件';
 }catch{dictionarySyncStatus=dictionaryPresets.length?'保存済みの語録を表示中':'読み込みを再試行します'}
 finally{dictionarySyncing=false;quoteConnectionUI()}
}
`);
 patch("roomSend({type:'chat',text});commentLast", "roomSend({type:'chat',text});if(!profileData&&dictionaryPresets.includes(text))nessGuest('quotes');commentLast");
 patch('onlineResult=true;showOverlay(true)',`onlineResult=true;if(!profileData&&onlineSeat>=0){
  nessGuest('rounds');nessGuest('ko',match.players[onlineSeat]?.stats?.ko||0)
 }showOverlay(true)`);
 // Only import the local ledger once. Online accounts migrate independently through the binding.
 patch(/try\{profileKey=localStorage.*\n/,`function nessGuest(k,n=1){guestProgress[k]=(guestProgress[k]||0)+n;storeGuest();renderHomeProgress()}
try{
 profileKey=localStorage.getItem(PROFILE_KEY)||'';
 const g=JSON.parse(localStorage.getItem(GUEST_KEY)||'null'),num=v=>Math.max(0,Math.floor(Number(v)||0));
 if(g&&Array.isArray(g.unlocked)){
  guestProgress={ko:num(g.ko),athletic:num(g.athletic),rounds:num(g.rounds),quotes:num(g.quotes),unlocked:g.unlocked.filter(id=>HIDDEN_FIGHTERS.some(a=>a.id===id))};
 }else{
  const ids=${JSON.stringify(legacyIds)},base='tokuoma.brawl.v1.',old=k=>localStorage.getItem(base+k);
  const seen=new Set(ids.filter((id,i)=>i>=6&&old('fighter.'+i)==='seen'));
  for(const [event,k,id] of [['match','rounds',8],['ko','ko',9],['quote','quotes',7]]){
   if(old(event)==='seen')seen.add(id);
   let count=['ready','seen'].includes(old(event))?1:0;
   for(let i=0;i<localStorage.length;i++){
    const key=localStorage.key(i);
    if(key.startsWith(base+'event.'+event+'.'))count+=num(localStorage.getItem(key))
   }
   guestProgress[k]=Math.min(24,count);
  }
  guestProgress.unlocked=[...seen];storeGuest();
  const avatar=ids[Number(localStorage.getItem('tokuoma.brawl.avatar'))];
  if(avatar!=null)localStorage.setItem('tokuoma.brawl.arena.avatar',String(avatar));
 }
}catch{}
`);
 patch(/function challengeStats.*\n/,`function challengeStats(){return profileData?profileData.stats:{...guestProgress,totalKo:guestProgress.ko}}
`);
 patch(/function challengeConditionText.*\n/,`function challengeConditionText(a){
 if(!unlockedFighter(a.id-1)&&!(a.id+1<FIGHTERS.length&&unlockedFighter(a.id+1)))return '隣の紋章を解放すると判明';
 const labels={totalKo:'撃墜',quotes:'ネス窓語録を送る',rounds:'対戦を完了'};
 return labels[a.event]+'　'+Math.min(challengeStats()[a.event]||0,a.target)+' / '+a.target
}
`);
 patch('function trackLocalProgress(){if(!match||mode===',`let nessLastRound;
function trackLocalProgress(){
 if(match&&match.over&&nessLastRound!==match&&!match.course&&mode!=='online'&&mode!=='practice'&&!roomPractice&&challengeId===null){
  nessLastRound=match;
  if(!profileData)nessGuest('rounds');
  else profileQueue('round',{event:randomEvent()}).catch(e=>profileStatus(e.message))
 }
 if(!match||mode===`);
 patch('コメント・いいね送信の進行もログイン後に記録されます。','前後どちらかのキャラが参戦すると、挑戦条件が見えるようになります。');
 patch('<div id="profileChallenges"', '<p class="profile-intro">前後どちらかのキャラが参戦すると条件が判明。挑戦者に勝利すると使えるようになります。</p><div id="profileChallenges"');
 patch('function renderProfile(){',`function renderProfile(){
 const record=challengeStats(),count=FIGHTERS.filter((_,i)=>unlockedFighter(i)).length;
 $('nessRecord').textContent='参戦 '+count+' / '+FIGHTERS.length+'　対戦 '+(record.rounds||0)+'回　語録 '+(record.quotes||0)+'回　撃墜 '+currentKo()+'回';
 $('profileErase').disabled=!!roomState;
`);
 patch(/<[^>]*id="profileStatus"[^>]*>/, '<div id="nessRecord"></div>'+h.match(/<[^>]*id="profileStatus"[^>]*>/)[0]);
 patch('    </div>\n  </div>\n</section>\n\n<script>', '    </div>\n    <button id="profileErase" type="button">データを削除</button>\n  </div>\n</section>\n\n<script>');
 patch('function bindProfiles(){',`function bindProfiles(){
 $('profileErase').onclick=async()=>{
  if(profileBusy||roomState||(!profileData&&profileKey))return profileStatus('ルームを退出し、ログイン状態を確認してください');
  if(!confirm((profileData?'ログイン中のアカウントと':'')+'この端末のネス窓BRAWLの記録を削除します。元に戻せません。'))return;
  if(prompt('削除する場合は「削除」と入力してください')!=='削除')return;
  profileBusy=true;
  try{
   if(profileData)await profileApi('delete');
   for(const k of Object.keys(localStorage))if(k.startsWith('tokuoma.brawl.'))localStorage.removeItem(k);
   location.replace('/brawl/');
  }catch(e){profileStatus(e.message)}finally{profileBusy=false}
 };
`);
 if(/miuchi-goroku|身内語録|\/goro\//.test(h))throw Error('Unexpected external community link');
 return goroColors(drawModes(namedMoves(h,rename)),true).replace('gorobrawl.fighter.colors.v1','tokuoma.brawl.fighter.colors.v1');
}
