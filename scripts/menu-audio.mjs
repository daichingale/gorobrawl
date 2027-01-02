import {createCollection,announcement} from './music-collection.mjs';
import {createMusicDirector} from './music-director.mjs';
// Independent local preferences for the menu and each stage (including variants
// which share an audio bank). No selection is sent to the room or saved as a song.
function makeMusicOdds(base){
 const key='brawl.musicOdds.1.'+(globalThis.location?.pathname||'');
 // Keep this order stable. The song library and the local mix both use saved indices.
 const additions=[
  ['kickoff','KICKOFF','fusion エレクトロスウィング ブラス','♬',156,['menu']],
  ['hyperdrive','HYPERDRIVE','electro フューチャーレイヴ','ϟ',150,['menu']],
  ['skylance','SKY LANCE','rock ポップパンク ドラムンベース','➤',176,['王都の屋根道','星渡りの城塞','湾岸の高楼']],
  ['cinder','火花の剣','rock シンフォニックメタル','♨',168,['灰の中庭','灰の断崖','日蝕の闘技場']],
  ['matsuri','祭雷','world 和太鼓 三味線 EDM','◉',164,['月映しの森','月影の桜','日蝕の闘技場']],
  ['brassknuckle','BRASS KNUCKLE','fusion ビッグバンド ファンク トロンボーン','♬',152,['鉄砂の荒野','灰の中庭','鐘楼の門']],
  ['aurora','極光の彼方','electro トランス ドラムンベース','❄',172,['凍河の渡し','霜の大峡谷','星渡りの城塞']],
  ['violetfire','紫炎のフーガ','electro オルガン ダブステップ','♜',160,['紫紺の天球庫','紫紺の大聖堂','鐘楼の門']],
  ['sunstreak','SUNSTREAK','house サンバハウス ラテン','☀',144,['湾岸の高楼','月映しの森','鉄砂の荒野']],
  ['overclock','OVERCLOCK','chip チップチューン ドラムンベース','ϟ',175,['電光環状線','王都の屋根道','紫紺の天球庫']],
  ['tempest','嵐を駆ける','fusion ケルティックロック フィドル','✦',158,['霜の大峡谷','灰の断崖','月影の桜']],
  ['thunderhead','THUNDERHEAD','fusion マーチング ドラムライン ブラス','⚡',170,['凍河の渡し','電光環状線','紫紺の大聖堂']],
  // Break positions count full 4/4 bars from zero. Meter groups are in eighth notes.
  ['hotstick','HOT STICK','fusion ブラスファンク マーチングスネア リムショット','♬',156,['menu'],{meters:[7,9,7,9],ratio:'3:4',odd:8,poly:24,snare:true}],
  ['spinup','SPIN UP','house エレクトロハウス マーチングスネア リムショット','ϟ',160,['menu'],{meters:[5,5,7,5,5,5],ratio:'5:4',odd:16,poly:8,snare:true}],
  ['crosswind','CROSSWIND','rock ギター ドラムンベース','➤',174,['王都の屋根道','星渡りの城塞','湾岸の高楼'],{meters:[7,7,7,11],ratio:'4:3',odd:12,poly:28}],
  ['redline','REDLINE','electro ハードスタイル','⚡',164,['灰の中庭','灰の断崖','電光環状線'],{meters:[5,5,5,5,5,7],ratio:'5:4',odd:16,poly:24}],
  ['hayate','疾風一閃','world 和風ロック 三味線','◉',168,['月映しの森','月影の桜','灰の断崖'],{meters:[7,7,9,9],ratio:'3:2',odd:8,poly:20}],
  ['switchyard','SWITCHYARD','fusion インダストリアル ジャズ','⚒',152,['鉄砂の荒野','鐘楼の門','電光環状線'],{meters:[11,11,5,5],ratio:'5:3',odd:16,poly:28}],
  ['icefall','ICEFALL','electro リキッド ドラムンベース','❄',172,['凍河の渡し','霜の大峡谷','星渡りの城塞'],{meters:[9,7,9,7],ratio:'3:4',odd:12,poly:28}],
  ['requiem','歯車の鎮魂歌','rock ゴシックメタル','♜',158,['紫紺の天球庫','紫紺の大聖堂','鐘楼の門'],{meters:[13,13,6],ratio:'5:4',odd:8,poly:24}],
  ['siege','城壁を越えて','orchestra フィールドショー ブラス マーチングスネア リムショット','⚑',170,['王都の屋根道','星渡りの城塞','日蝕の闘技場'],{meters:[7,7,7,7,4],ratio:'4:3',odd:16,poly:28,snare:true}],
  ['samba','SAMBA FOGO','house サンバ バトゥカーダ','☀',150,['湾岸の高楼','鉄砂の荒野','日蝕の闘技場'],{meters:[5,7,5,7,8],ratio:'3:2',odd:12,poly:24}],
  ['glitch','GLITCH RIOT','chip チップチューン ニューロファンク','ϟ',176,['電光環状線','紫紺の天球庫','王都の屋根道'],{meters:[7,5,11,9],ratio:'7:4',odd:16,poly:28}],
  ['flare','FLARE UP','rock スカパンク トロンボーン マーチングスネア リムショット','♬',162,['灰の中庭','月影の桜','湾岸の高楼'],{meters:[9,9,7,7],ratio:'3:4',odd:12,poly:24,snare:true}],
  ['duel','真夜中の決闘','fusion ビッグバンド スウィング','♠',154,['鐘楼の門','鉄砂の荒野','紫紺の大聖堂'],{meters:[5,5,5,7,10],ratio:'5:4',odd:8,poly:24}],
  ['eclipse','蝕の狼煙','rock シネマティック エレクトロ マーチングスネア リムショット','☾',166,['日蝕の闘技場','紫紺の天球庫','灰の中庭'],{meters:[11,7,7,7],ratio:'5:3',odd:16,poly:28,snare:true}],
  ['flameline','紅の靴音','world フラメンコ ギター','♨',146,['日蝕の闘技場','灰の断崖','月映しの森'],{meters:[7,5,7,5,8],ratio:'3:2',odd:12,poly:24}],
  ['orbitals','ORBITALS','electro サイケデリックトランス','✦',148,['霜の大峡谷','電光環状線','凍河の渡し'],{meters:[7,9,5,11],ratio:'7:4',odd:8,poly:24}],
  ['toccata','追走のトッカータ','orchestra バロック 弦楽','♯',160,['紫紺の大聖堂','月映しの森','霜の大峡谷'],{meters:[5,5,11,11],ratio:'4:3',odd:16,poly:28}],
  ['marimba','空色マリンバ','fusion カリビアン マリンバ','♫',156,['月影の桜','凍河の渡し','湾岸の高楼'],{meters:[9,5,9,5,4],ratio:'5:4',odd:12,poly:28}]
 ];
 const bonus=new Map();
 for(const [key,,,,,scenes] of additions)for(const scene of scenes){
  if(!bonus.has(scene))bonus.set(scene,[]);
  bonus.get(scene).push(key)
 }
 const menu=['versus','vanguard','ignition','overdrive','starfall','rushlight','turnkey',...bonus.get('menu')];
 const results=resultLoops.map(t=>t.key);
 // Alternate layouts inherit their original arena's electronic track.
 const electro=['airburst','furnace','petalstorm','shockrail','glacier','nightbell'];
 const urban=['skyline','gridlock','prism'];
 // Append to the original stage order so existing per-stage sliders stay aligned.
 const extra={
  '湾岸の高楼':['slipstream','tidal','afterglow'],
  '電光環状線':['switchback','blackout'],
  '王都の屋根道':'kestrel','灰の中庭':'lavaflow',
  '日蝕の闘技場':'redshift','紫紺の天球庫':'bitstorm',
  '凍河の渡し':'underice','霜の大峡谷':'underice',
  '月映しの森':'wildwood',
  '鉄砂の荒野':'ratchet',
  '星渡りの城塞':'cloudwake'
 };
 const url=name=>base+name+'.mp3';
 // One ordered list drives both the preview sliders and the actual in-match draw.
 function pool(scene){
  if(scene==='menu')return menu;
  if(scene==='result')return results;
  const stage=STAGES[scene]||STAGES[0],score=stage.score;
  const bank=STAGE_MUSIC_BANK[stage.base??scene]||STAGE_MUSIC_BANK[0];
  const original=urban.includes(score)?[score,...urban.filter(k=>k!==score)]:score?[...bank,score]:bank;
  const list=original.concat(extra[stage.name]||[]);
  const previous=urban.includes(score)?(score==='skyline'?['airburst','shockrail']:['shockrail','furnace']):electro[stage.base??scene]??electro[0];
  return list.concat(previous,bonus.get(stage.name)||[])
 }
 function track(scene,bank,index){
  const name=pool(scene)[index];
  return {stage:bank,index,name,theme:STAGE_MUSIC_BANK[bank].includes(name)?null:url(name),fallback:false}
 }
 let saved={};
 try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data&&typeof data==='object'&&!Array.isArray(data))saved=data
 }catch{}
 function weights(scene){
  const list=pool(scene),values=saved[scene];
  if(Array.isArray(values)&&values.some(Boolean)&&values.every(v=>Number.isInteger(v)&&v>=0&&v<=20)){
   if(values.length===list.length)return values.slice();
   // Retain existing stage mixes and an original-only menu. Never transfer a
   // fixed arrangement to an unrelated song that now occupies its old slot.
   if(scene==='menu'&&values.length===4){
    if(values[0]&&!values.slice(1).some(Boolean))return list.map((_,i)=>i?0:values[0]);
    if(values.slice(1).some(Boolean))return list.map((_,i)=>i?5:values[0])
   }
   if(values.length>=(scene==='menu'?5:3)&&values.length<list.length){
    const fill=values.every(v=>v===values[0])?values[0]:0;
    return values.concat(Array(list.length-values.length).fill(fill))
   }
  }
  return list.map((k,i)=>i===0&&urban.includes(k)?10:5)
 }
 function stageWeights(scene,values){saved[scene]=values.slice()}
 function persist(){
  try{localStorage.setItem(key,JSON.stringify(saved));return true}catch{return false}
 }
 function set(scene,values){stageWeights(scene,values);return persist()}
 function pick(scene,roll=Math.random()){
  const values=api.collection?api.collection.weights(scene):weights(scene),total=values.reduce((a,b)=>a+b,0);
  let target=(Number.isFinite(roll)?Math.min(.999999999999,Math.max(0,roll)):0)*total;
  for(let i=0;i<values.length;i++)if((target-=values[i])<0)return i;
  return 0
 }
 const api={menu,additions,weights,set,stageWeights,persist,pick,pool,track,url};return api
}

// Run in the game's lexical scope so all editions use the same master mute.
function installMenuAudio(createDirector){
 if(typeof HTMLAudioElement==='undefined'||!document.body?.querySelectorAll)return;
 const mobile=/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1;
 let engaged=!mobile;
 const key='brawl.output.'+location.pathname;
 const test=$('soundTest'),toggle=$('audio'),bars=[];
 let mode='auto',away=false,screen='',choice='',exitCheck;
 try{const saved=localStorage.getItem(key);if(saved==='off'||saved==='on')mode=saved}catch{}
 // Leave the ringer decision to iOS. No audio probes or inferred switch state.
 function session(type){
  try{
   if(!navigator.audioSession||!('type' in navigator.audioSession))return false;
   if(navigator.audioSession.type!==type)navigator.audioSession.type=type;
   return navigator.audioSession.type===type
  }catch{return false}
 }
 musicDirector=createDirector();
 syncMenuAudio=sync;
 function sync(){
  const level=typeof gameUI==='undefined' ? .65 : gameUI.prefs.Bgm/100;
  if(musicEnabled){
   const label=muted?'BGM 消音':!level?'BGM 0%':'BGM ON';
   if(bgm.textContent!==label)bgm.textContent=label
  }
  const next=scene==='expedition-menu'&&!$('expFinale')?.open?'story':scene==='lobby'?'lobby':scene==='menu'?(!$('arenaTitle').hidden?'title':!$('menu').hidden?'menu':''):'';
  // Resuming a hidden tab, a sound test or a muted menu must not reroll.
  if(next!==screen){
   clearTimeout(exitCheck);
   screen=next;
   choice=!next||next==='title'?'':next==='story'?'haven':musicOdds.menu[musicOdds.pick('menu')]
  }
  if(next==='title')choice=$('arenaTitle').dataset.theme||'anthem';
  if(!engaged||away||document.hidden||muted||!musicEnabled||!level||test.open||$('listenTheme')?.dataset.active)return musicDirector.leave(true);
  if(!choice)return musicDirector.leave();
  musicDirector.play(choice,level*(choice==='haven' ? .36 : .55))
 }
 function apply(next,initial=false){
  mode=next;
  if(!initial)try{localStorage.setItem(key,mode)}catch{}
  // An unavailable Audio Session API says nothing about the ringer.
  if(!initial)engaged=true;
  session(mode==='on'?'playback':'ambient');
  muted=mode==='off';
  for(const bar of bars){
   bar.firstChild.textContent='♪ 音声';
   for(const button of bar.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.value===mode))
  }
  toggle.textContent=muted?'音 OFF':mode==='auto'?'音 自動':'音 ON';
  toggle.setAttribute('aria-label','音声切替・現在'+toggle.textContent);
  if(muted){stopResultMusic();stopBattleMusic(false)}
  else if(!initial){
   if(mode==='on'&&choice)musicDirector.leave(true);
   unlockSound();syncBattleMusic(true)
  }
  if(test.open)test.dispatchEvent(new Event('outputchange'));
  sync()
 }
 function controls(anchor,where){
  const row=document.createElement('div');row.className='outputMode';
  row.setAttribute('role','group');row.setAttribute('aria-label','音声設定');
  row.append(document.createElement('span'));
  for(const [value,label,hint] of [['auto','自動','タップで再生（対応端末では消音設定に従う）'],['off','OFF','音声を切る'],['on','ON','消音中も再生・この端末に保存']]){
   const b=document.createElement('button');b.type='button';b.value=value;b.textContent=label;b.title=hint;
   b.setAttribute('aria-label','音声 '+label+'・'+hint);b.onclick=()=>apply(value);row.append(b)
  }
  bars.push(row);anchor.insertAdjacentElement(where,row)
 }
 controls(document.querySelector('#arenaTitle .title-secondary'),'afterend');
 controls($('menu'),'afterbegin');
 controls(document.querySelector('#onlineLobby .online-top'),'afterend');
 controls(test.querySelector('.stHead'),'afterend');
 toggle.onclick=()=>apply(muted?'on':'off');
 const bgm=$('bgm'),changeMusic=bgm.onclick;
 function restoreOutput(){
  session(mode==='on'?'playback':'ambient');
  if(!muted&&sound&&sound.state!=='running')unlockSound()
 }
 bgm.onclick=()=>{
  if(!musicEnabled&&!document.hidden&&!muted)restoreOutput();
  changeMusic();sync()
 };
 apply(mode,true);
 // Run after the exit handler, still in the tap that returned to the roster.
 // One check per exit covers a failed request or a stalled mobile decoder
 // without polling during play or changing the player's selected track.
 $('exit').addEventListener('click',()=>{
  if(scene!=='menu'||$('menu').hidden||away||document.hidden||muted||!musicEnabled||test.open)return;
  restoreOutput();
  sync();
  if(!choice||typeof gameUI!=='undefined'&&!gameUI.prefs.Bgm)return;
  clearTimeout(exitCheck);
  exitCheck=setTimeout(()=>{
   if(scene!=='menu'||screen!=='menu'||away||document.hidden||muted||!musicEnabled||test.open)return;
   musicDirector.discardStalled(choice);
   sync()
  },1200)
 });
 const observer=new MutationObserver(sync);
 for(const node of [$('arenaTitle'),$('menu'),$('onlineLobby'),$('game'),$('expedition'),$('expSetup'),$('expFinale'),test,$('listenTheme')]){
  if(node)observer.observe(node,{attributes:true,attributeFilter:['hidden','open','data-active']})
 }
 function activate(e){
  if(document.hidden||away)return;
  const first=!engaged;
  engaged=true;
  if(muted||test.open||e.target.closest?.('.outputMode button,#audio'))return;
  if(first)session(mode==='on'?'playback':'ambient');
  if(scene==='game'||scene==='expedition-game')return;
  if(!sound||sound.state!=='running')unlockSound();
  sync()
 }
 // Touch-only menu buttons can suppress click. Resume in the trusted event.
 document.addEventListener('touchend',activate,{capture:true,passive:true});
 document.addEventListener('click',activate,true);
 document.addEventListener('keydown',activate,true);
 document.addEventListener('click',sync);
 document.addEventListener('keydown',sync);
 document.addEventListener('input',()=>queueMicrotask(sync));
 function recover(){
  if(document.hidden)return;
  away=false;restoreOutput();
  if(scene==='game'||scene==='expedition-game')syncBattleMusic(true);
  sync()
 }
 pageFrames.wake.add(recover);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)sync()});
 window.addEventListener('pagehide',()=>{away=true;sync();stopBattleMusic(false)});
 window.addEventListener('focus',()=>{if(!away&&!document.hidden&&sound&&sound.state!=='running')recover()});
 try{navigator.audioSession?.addEventListener?.('statechange',()=>{
  if(!away&&navigator.audioSession.state==='active'&&sound&&!muted)recover()
 })}catch{}
}
export function menuAudio(html,collect=false){
 if(collect)html=html.replace(/<body[^>]*>/,tag=>tag+announcement);
 const base=html.match(/url:'([^']*victory\/)anthem\.mp3'/)?.[1];
 if(!base)throw Error('Missing title track');
 const prior='const index=Math.min(2,Math.max(0,Math.floor((Number.isFinite(roll)?roll:0)*3)));';
 const hook='function selectBattleTrack(stage,roll=Math.random()){';
 if(!html.includes(prior)||!html.includes(hook))throw Error('Missing stage music hook');
 return html.replace(hook,()=> 'const musicOdds=('+makeMusicOdds+')('+JSON.stringify(base)+');\n'+(collect?'musicOdds.collection=('+createCollection+')(musicOdds);\n':'')+hook+'const sourceStage=stage;')
 .replace(prior,"const index=musicOdds.pick(sourceStage,roll);")
 .replace("battleTrack={stage,index,name:STAGE_MUSIC_BANK[stage][index],fallback:false};","battleTrack=musicOdds.track(sourceStage,stage,index);")
 .replace('</head>',`<style>
body .outputMode{display:flex;align-items:center;justify-content:flex-end;gap:3px;grid-column:1/-1;margin:6px 0 10px;color:#eed9ad;font:12px system-ui}
#arenaTitle .outputMode{justify-content:flex-start;margin:10px 0 0;grid-column:-2/-1}
.outputMode span{margin-right:7px}
body :is(#menu,#arenaTitle,#onlineLobby,#soundTest) .outputMode button{display:block;width:auto;min-width:49px;min-height:34px;margin:0;padding:4px 8px;border:1px solid #bfa67869;border-radius:3px;background:#0b101ad9;color:#f6ebd6;font:600 12px system-ui;letter-spacing:.04em}
body :is(#menu,#arenaTitle,#onlineLobby,#soundTest) .outputMode button[aria-pressed=true]{background:#e6cd99;color:#161720;border-color:#fff0c3}
</style></head>`)
 .replace('</script></body>',()=>';('+installMenuAudio+')('+createMusicDirector+');</script></body>')
}
