const panel=`<dialog id="soundTest" aria-labelledby="stTitle">
 <div class="stHead"><div><small>OPTIONS　/　MUSIC</small><h2 id="stTitle">サウンドテスト</h2></div><button type="button" id="stOdds" aria-expanded="false" aria-controls="stBalance">選曲バランス</button><button id="stClose" aria-label="閉じる">×</button></div>
 <div id="stCollection" hidden><strong id="stOwned"></strong><span id="stHint"></span><span id="stBalanceHint" hidden>第一部クリアで「選曲バランス」を解放</span></div>
 <section id="stBalance" hidden>
  <div class="stTarget"><select id="stScene" aria-label="選曲の対象"></select><button id="stEqual">均等に戻す</button></div>
  <div id="stWeights"></div><p id="stSaveNote" role="status"></p>
 </section>
 <div class="stBody">
 <section class="stDeck">
 <div class="stCover"><div id="stArt"></div><canvas width="560" height="80" id="stSpectrum"></canvas><span id="stIndex"></span></div>
 <div class="stCaption"><small id="stWho"></small><h3 id="stName"></h3></div>
 <div class="stSeek"><output id="stNow">0:00</output><input type="range" id="stSeek" aria-label="再生位置" min="0" max="1000" value="0"><output id="stEnd">–:––</output></div>
 <div id="stBreaks" hidden>
 <button type="button" id="stOdd">▶ 変拍子<small id="stMeters"></small></button>
 <button type="button" id="stPoly">▶ ポリリズム<small id="stRatio"></small></button></div>
 <div class="stControls">
 <button id="stShuffle" aria-label="シャッフル" aria-pressed="false">⇄<small>ランダム</small></button>
 <button id="stPrev" aria-label="前の曲">|◀</button><button id="stPlay" aria-label="再生">▶</button><button id="stNext" aria-label="次の曲">▶|</button>
 <button id="stRepeat" aria-pressed="false">↻<small>リピート</small></button></div>
 <div class="stVol"><label for="stVol">音量</label><input id="stVol" type="range" min="0" max="100" value="70"><output id="stPercent">70%</output></div>
 <details id="stCombat"><summary>効果音・ボイス　<small>試聴</small></summary><div id="stPads"></div><small class="stCast">エルディアス　／　英語ボイス</small></details>
 <details id="stEQ"><summary>イコライザー　<small>3 BAND EQ</small></summary>
 <div class="stPresets"><button data-eq="0,0,0">フラット</button><button data-eq="5,0,-1">重低音</button><button data-eq="-2,2,4">クリア</button><button data-eq="3,-2,3">迫力</button></div>
 ${['低音','中音','高音'].map((v,i)=>'<label>'+v+'<input id="stBand'+i+'" type="range" min="-10" max="10" value="0"><output id="stDb'+i+'">0 dB</output></label>').join('')}
 </details>
 <div role="status" id="stNotice"></div>
 </section>
 <section class="stLibrary"><div id="stTabs"><button data-group="all">全曲</button><button data-group="win">勝利曲</button><button data-group="stage">ステージ</button><button data-group="story">ストーリー</button><button data-group="boss">ボス戦</button><button data-group="menu">メニュー</button><button data-group="ending">終幕</button><button data-group="fav" aria-label="お気に入り">♥</button></div>
 <div class="stFilters"><select id="stGenre" aria-label="ジャンル"><option value="">全ジャンル</option></select>
 <input id="stSearch" placeholder="曲名・キャラ名" type="search" aria-label="楽曲検索"></div>
 <select id="stStage" aria-label="ステージ別" hidden><option value="">全ステージ</option></select>
 <div class="stMatches"><output id="stCount" aria-live="polite"></output><button id="stNew" type="button" aria-pressed="false">新曲</button><button id="stClear" hidden>絞り込み解除</button></div>
 <div id="stList"></div></section>
 </div></dialog>`;
function soundTest(){
 const dialog=$('soundTest'),storage='brawlarena.soundtest.1',clock=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
 const pads=[
  ['斬撃','steel0 steel1 steel2 steel3 steel4 steel5 cleave claw'],['打撃','punch fist0 fist1 fist2 fist3 fist4 fist5'],['射撃','gun0 gun1 gun2 gun3 canon'],['爆発','boom0 boom1 boom2'],
  ['被弾','hurt0 hurt1 hurt2 hurt3 hurt4 hurt5'],['機械','mech0 mech1 mech2 mech3 mech4'],['防御','parry break'],['魔獣','beast0 beast1 beast2 beast3 beast4 roar'],
  ['男性・高','mh0 mh1 mh2 mh5 mh3 mh4'],['男性・低','ml0 ml1 ml2 ml5 ml3 ml4'],['男性・中','mn0 mn1 mn2 mn5 mn3 mn4'],['女性・高','fh1 fh0 fh2 fh5 fh3 fh4'],['女性・低','fl0 fl1 fl2 fl5 fl3 fl4'],
  ['王・開戦','king0 king7'],['王・剣撃','king1 king2 kingB0 kingB1 king3 kingB2'],['王・深淵','kingNight kingB3 king4 kingEnough'],['王・被弾','kingB4 kingB5 king6'],
  ['獣王・咆哮','beast2@lion beast4@lion'],['異形・重唱','king2@abyssPlayer kingB1@abyssPlayer'],
  ['織手・戦声','fh1@weaver fh2@weaver'],['白鶴・鳴声','crane0 crane1'],['六翼・重唱','fh2@seraph fh0@seraph']
 ];
 if(typeof battleFx==='undefined')$('stCombat').hidden=true;
 else for(const [label,keys] of pads){
  const button=document.createElement('button');button.type='button';button.textContent=label;
  button.onclick=async()=>{
   $('stNotice').textContent='';const notice=await battleFx.preview(keys.split(' '));
   if(notice)$('stNotice').textContent=notice
  };
  $('stPads').append(button)
 }
 const titles=['風に託す便り','明日も灯る炉','最後の城門','硝子の庭','断鎖','妹の星座','二つの咆哮','光の器','封印の頁','青空の葬列','狐火の道','三つの名','燕返し','遠い聖歌','百手の先','帆を上げよ','影の足音','灰に咲く紅','ふたりぶんの明日','火の拳','六つの祈り','月鋼一閃','死境からの帰還','最後の願い','地底の朝','屋根裏の鈴','空の伝言','虎王の凱旋','雪解けの家','小さな命','枝の上の夢','弟の待つ丘','パン屑の行進曲','心臓のワルツ','やさしい怪物','奈落に咲く灯',
  '剣を返す日','三つの咆哮、ひとつの鈴','最後の星を返す影','金の針を置いて','春を運ぶ白い翼','六翼の夜明け'];
 // Keep category (where it plays) separate from family and searchable arrangement.
 const families={
  house:['ハウス','house'],wave:['シンセウェーブ','synthwave シンセウェイヴ'],
  fusion:['冒険・フュージョン','adventure fusion'],chip:['チップチューン','chiptune 8bit 8ビット'],
  electro:['エレクトロ','electronic EDM'],rock:['ロック','rock'],
  orchestra:['オーケストラ','orchestra'],world:['民族・和風','world folk'],ambient:['アンビエント','ambient']
 };
 const victoryStyles=[
  'orchestra 幻想序曲','world アコースティック','orchestra ホルン行進曲','ambient ガラスの小品',
  'orchestra ブラス','orchestra 木管小品','world 祭礼の太鼓','orchestra 弦楽','orchestra 幻想交響曲',
  'orchestra 叙情弦楽','world 和風撥弦','orchestra 木管アンサンブル','orchestra 弦楽舞曲',
  'orchestra 室内楽','world 太鼓','fusion 民族フュージョン','electro ダークエレクトロ','orchestra 交響詩',
  'ambient オルゴール','rock ハードロック','world 民族笛','rock メロディックロック','orchestra ブラス',
  'orchestra 木管','world 民族弦楽','world 和風','fusion マリンバ','world 民族打楽器','orchestra ホルン',
  'ambient 木琴','ambient ドリーム','world 民族舞曲','world フォーク','orchestra ワルツ',
  'world アコースティック','orchestra 幻想交響曲',
  'orchestra 金管 トロンボーン','rock ヘヴィメタル','orchestra オルガン チェレスタ',
  'orchestra ヴァイオリン ハープ','world 和風 篠笛','orchestra 交響ファンファーレ'
 ];
 const bank={
  citadel:[['屋根道の伝令','orchestra 弦楽'],['閉ざされた城門','orchestra 吹奏楽 行進曲'],['星の降る王都','orchestra シンフォニック']],
  ashen:[['熔炉の鼓動','orchestra 管弦楽'],['残り火の舞','world 地中海 ウード'],['灰の協奏曲','orchestra バロック ヴァイオリン']],
  moon:[['月明かりの獣道','fusion ジャズ'],['木々のささやき','world マリンバ'],['泉に映る星','ambient 民族笛']],
  iron:[['鉄と砂の行進','orchestra インダストリアル 打楽器'],['砂塵の決闘','rock ウェスタン'],['錆びた動力炉','electro ブレイクビーツ']],
  frost:[['凍河を越えて','orchestra ファンタジー'],['氷晶の舞踏会','orchestra グラスベル 室内楽'],['雪原の遠征隊','orchestra 弦楽']],
  violet:[['天球の大聖堂','orchestra オルガン'],['欠けた星の旋律','orchestra ピアノ協奏曲'],['星図の迷路','fusion ジャズファンク']]
 };
 function victory(i){
  return {title:titles[i],style:victoryStyles[i],by:brawlDisplayName(FIGHTERS[i]),win:true,fighter:i,url:victorySource(i)}
 }
 function mixedTrack([mix,title,style,icon]){
   const menu=musicOdds.menu.includes(mix);
   const stages=STAGES.filter((s,i)=>musicOdds.pool(i).includes(mix)).map(s=>s.name);
   return {mix,title,style,by:menu?'対戦・オンライン':stages.join(' / '),category:menu?'menu':'stage',icon,url:musicOdds.url(mix)}
 }
 // Favourites and last played are stored by library index, independent of fighter ID.
 const tracks=titles.slice(0,36).map((_,i)=>victory(i));
 STAGE_MUSIC_BANK.forEach((list,stage)=>list.forEach((name,index)=>{
  const [title,style]=bank[name.split('-')[0]][index];
  const by=STAGES.filter((s,i)=>musicOdds.pool(i).includes(name)).map(s=>s.name).join(' / ');
  tracks.push({title,by,style,stage,mix:name,url:battleMusicSource({name,stage,index})})
 }));
 tracks.push({title:'暁の凱旋',by:'永夜の巡礼 · ステージクリア',category:'story',icon:'✦',style:'orchestra ファンファーレ',song:'clear',url:'./victory/clear.mp3'});
 tracks.push({title:'挑戦の刻',by:'永夜の巡礼 · 対戦前',category:'story',icon:'⚔',style:'orchestra ブラス',song:'challenger',url:'./victory/challenger.mp3'});
 tracks.push(
  {title:'飢えた王',by:'エルディアス · 獣型',category:'boss',icon:'♞',style:'orchestra 戦闘打楽器',song:'fang',url:'./victory/fang.mp3'},
  {title:'空席の王座',by:'エルディアス · 最終形態',category:'boss',icon:'♛',style:'orchestra ダークオーケストラ',song:'throne',url:'./victory/throne.mp3'},
  {title:'月下の聖堂',by:'巡礼の支度',category:'menu',icon:'☽',style:'ambient ピアノ',song:'haven',url:'./victory/haven.mp3'},
  {title:'八つの景色、ひとつの朝',by:'ストーリー · 終幕組曲',category:'ending',icon:'☀',style:'orchestra 終幕組曲',song:'dawn',url:'./victory/dawn.mp3'},
  {title:'第七鐘の帰還',by:'レイド · 討伐の余韻',category:'ending',icon:'♜',style:'ambient 幻想曲',song:'companions',url:'./victory/companions.mp3'},
  {title:'黒き暁の行進',by:'旧タイトル',category:'menu',icon:'♛',style:'orchestra 行進曲',song:'march',url:'./victory/march.mp3'},
  {title:'火花を散らせ',by:'対戦・オンライン',category:'menu',icon:'⚔',mix:'versus',style:'rock シンフォニックロック',url:'./victory/versus.mp3'},
  {title:'暁を裂く刃',by:'タイトル',category:'menu',icon:'♛',style:'orchestra シンフォニック',song:'anthem',url:'./victory/anthem.mp3'},
  // Keep the three moved arrangements at their original library indices.
  ...[
   ['flamenco','火花を散らせ · 朱の舞','world スパニッシュ フラメンコ','♬'],
   ['taiko','火花を散らせ · 桜吹雪','world 和太鼓','◉'],
   ['nocturne','火花を散らせ · 星の夜','ambient 夜想曲','☽'],
   ['vanguard','勝鬨のファンファーレ','orchestra ファンファーレ','♜'],
   ['ignition','限界を越えて','rock シンフォニックロック','⚔'],
   ['overdrive','OVERDRIVE','house エレクトロハウス','ϟ'],
   ['starfall','STARFALL','electro ドラムンベース D&B','✦'],
   ['skyline','BAYLINE GROOVE','house ファンキーハウス','◈'],
   ['gridlock','GRIDLOCK','wave シンセウェーブ','⬡'],
   ['prism','PRISM SHIFT','electro フューチャーベース','◇'],
   ['slipstream','SLIPSTREAM','fusion ブラスフュージョン','➤'],
   ['underice','氷の下の星空','ambient アンビエント・ブレイクス','❄'],
   ['wildwood','月夜の大追跡','fusion パーカッションファンク','☽'],
   ['ratchet','RATCHET RUSH','electro インダストリアルD＆B ドラムンベース','⚙'],
   ['cloudwake','雲を追い越せ','fusion ケルティックロック','♬'],
   ['tidal','TIDAL SIGNAL','house ディープハウス Deep House','◈'],
   ['switchback','SWITCHBACK','house ピアノハウス スピードガラージ','ϟ'],
   ['afterglow','AFTERGLOW','wave アウトラン Outrun','☀'],
   ['blackout','BLACKOUT RUN','wave ダークシンセ Darksynth','⬡'],
   ['lavaflow','火の谷を駆けて','fusion アフロラテン ジャズフュージョン','♨'],
   ['kestrel','屋根伝いの追い風','fusion レースフュージョン スティールパン','➤'],
   ['redshift','RED SHIFT','chip チップメタル ロック 変拍子','⚔'],
   ['bitstorm','BITSTORM','chip チップパンク ロック','✦']
  ].map(mixedTrack)
 );
 for(let i=36;i<titles.length;i++)tracks.push(victory(i));
 // Append only, since saved favorites refer to track indices.
 for(const {key,title,style,bpm} of resultLoops){
  tracks.push({title,style,mix:key,by:'リザルト',bpm,category:'win',icon:'♫',url:musicOdds.url(key)})
 }
 tracks.push(...[
  ['rushlight','RUSH LIGHT','electro エレクトロポップ','ϟ'],
  ['turnkey','TURNKEY','electro フレンチエレクトロ','◈'],
  ['airburst','AIRBURST','electro ドラムンベース D&B','➤'],
  ['furnace','FURNACE','electro アシッドテクノ ハードダンス','♨'],
  ['petalstorm','花吹雪','electro 和風エレクトロ ブレイクス','✿'],
  ['shockrail','SHOCK RAIL','electro ブレイクビーツ','⚙'],
  ['glacier','GLACIER','electro アップリフティングトランス','❄'],
  ['nightbell','夜を裂く鐘','electro ゴシックエレクトロ','♜']
 ].map(mixedTrack));
 for(const entry of musicOdds.additions){
  tracks.push({...mixedTrack(entry),recent:!!entry[6],bpm:entry[4],breaks:entry[6]})
 }
 // Append to preserve the user's saved song indices.
 for(const [id,title,by,style] of [
  ['lion','熔炉の咆哮','ガルム','rock シンフォニックメタル'],
  ['oracle','星を断つ月','セレネ','electro ブレイクビーツ'],
  ['bell','終鐘の深淵','第七鐘の王骸','electro オーケストラ D＆B']
 ])for(const rage of [false,true]){
  tracks.push({title:title+(rage?'・暴走':''),by:'レイド · '+by,category:'boss',icon:'♜',style,song:id+(rage?'-fury':''),url:'/eldias/raid/'+id+(rage?'-fury':'')+'.mp3'})
 }
 const stageFilter=$('stStage');
 const stageCode=i=>'S'+String(i+1).padStart(2,'0');
 const stagePools=STAGES.map((s,i)=>{
  const opt=document.createElement('option');opt.value=String(i);
  opt.textContent=stageCode(i)+'　'+s.name;stageFilter.appendChild(opt);
  return musicOdds.pool(i)
 });
 const tempo={anthem:144,versus:120,vanguard:160,ignition:180,overdrive:150,starfall:174,rushlight:150,turnkey:140};
 const speed=t=>'BPM '+(t.bpm||'—');
 const mark=t=>{
  if(category(t)!=='stage')return {boss:'強敵',story:'物語',menu:'選択',win:'結果',ending:'終幕'}[category(t)];
  const selected=stageFilter.value;
  const i=selected&&stagePools[selected].includes(t.mix)?+selected:t.firstStage;
  return i<0?'共通':stageCode(i)
 };
 const collection=musicOdds.collection;
 const available=t=>!collection||(t.win?collection.victory(t.fighter):collection.has(t.mix||t.song));
 const artist=t=>collection&&t.win&&!unlockedFighter(t.fighter)?'勝利のファンファーレ':t.by;
 let stamp='';
 const genre=$('stGenre'),recent=$('stNew');
 let recentOnly=false;
 const normalize=v=>v.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
 for(const [value,[label]] of Object.entries(families)){
  const opt=document.createElement('option');opt.value=value;opt.textContent=label;genre.appendChild(opt)
 }
 for(const t of tracks){
  t.bpm??=tempo[t.mix||t.song];
  t.firstStage=stagePools.findIndex(pool=>pool.includes(t.mix));
  const [family,...description]=t.style.split(' ');
  t.genre=family;t.style=description.join(' ');
  const rhythm=t.breaks?['変拍子','ポリリズム',t.breaks.ratio,...t.breaks.meters.map(n=>n+'/8')]:[];
  t.search=normalize([t.title,...rhythm,...families[family],t.style,t.bpm?speed(t)+' '+t.bpm+' BPM':''].join(' '))
 }
 const category=t=>t.category||(t.win?'win':'stage');
 const tags={story:'STORY',boss:'BOSS',menu:'MENU',ending:'FINALE',win:'VICTORY',stage:'STAGE'};
 let prefs={};try{prefs=JSON.parse(localStorage.getItem(storage)||'{}')||{}}catch{}
 const fav=new Set(Array.isArray(prefs.fav)?prefs.fav:[]),bands=[0,1,2].map(i=>$('stBand'+i));
 let id=tracks[prefs.id]&&available(tracks[prefs.id])?Number(prefs.id):tracks.findIndex(available),player,ctx,gain,analyser,filters=[],data,frame,group='all',order=null,repeat=0,shuffle=false,resume=false,serial=0;
 // Audio changes are immediate. Persist a slider gesture once on release,
 // with a trailing save for embedded browsers that omit the change event.
 function deferredWrite(write){
  let timer=null;
  function cancel(){if(timer!==null)clearTimeout(timer);timer=null}
  function now(){cancel();write()}
  function queue(){cancel();timer=setTimeout(now,300)}
  function flush(){if(timer!==null)now()}
  return {now,queue,flush}
 }
 const settings=deferredWrite(()=>{
  try{localStorage.setItem(storage,JSON.stringify({fav:[...fav],id,vol:$('stVol').value,eq:bands.map(b=>b.value)}))}catch{}
 });
 const odds=deferredWrite(()=>{
  if(!musicOdds.persist())setText($('stSaveNote'),'この端末に保存できません。今回のみ反映されます。')
 });
 const save=settings.now;
 function flush(){settings.flush();odds.flush()}
 function adjust(){levels();settings.queue()}
 window.addEventListener('pagehide',flush);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
 function levels(){
  const vol=+$('stVol').value/100;
  const level=typeof battleFx==='undefined'?vol:vol*battleFx.trim(tracks[id].url.split('/').pop().split('.')[0]);
  setText($('stPercent'),Math.round(vol*100)+'%');
  bands.forEach((b,i)=>{setText($('stDb'+i),(+b.value>0?'+':'')+b.value+' dB');filters[i]?.gain.setTargetAtTime(+b.value,ctx.currentTime,.02)});
  if(gain)gain.gain.setTargetAtTime(level,ctx.currentTime,.02);else if(player)player.volume=Math.min(1,level);
 }
 let fallback=false,recovery,quietSince=0,bookmark=null;
 // Some hosts serve the whole MP3 without byte ranges. A local blob lets
 // the browser seek into those files even on a slow connection.
 let breakURL,breakRequest;
 function cancelSeek(){
  if(!breakRequest)return;
  breakRequest.abort();breakRequest=null;
  $('stNotice').textContent=''
 }
 function clearBreak(){
  cancelSeek();
  if(breakURL)URL.revokeObjectURL(breakURL);
  breakURL=null
 }
 async function seekBreak(time){
  const a=player;
  cancelSeek();
  const ranges=a.seekable;
  let ready=breakURL||a.src.startsWith('data:');
  for(let i=0;i<ranges.length;i++)if(ranges.start(i)<=time&&time<=ranges.end(i))ready=true;
  if(ready){
   $('stNotice').textContent='';
   a.currentTime=time;playTrack();return
  }
  const request=breakRequest=new AbortController();
  $('stNotice').textContent='ブレイクを読み込み中…';
  wake();
  if(a!==player)return;
  try{
   const res=await fetch(a.src,{signal:request.signal});
   if(!res.ok)throw Error();
   const blob=await res.blob();
   if(a!==player||request.signal.aborted)return;
   breakURL=URL.createObjectURL(blob);
   a.src=breakURL;a.currentTime=time;
   $('stNotice').textContent='';playTrack()
  }catch{
   if(!request.signal.aborted&&a===player)$('stNotice').textContent='読み込めませんでした。もう一度お試しください。'
  }finally{if(breakRequest===request)breakRequest=null}
 }
 function media(){
  const a=new Audio();
  if(!fallback)a.crossOrigin='anonymous';
  a.preload='auto';
  a.onplay=a.onpause=()=>{if(a===player)controls()};
  a.onended=()=>{
   if(a!==player||!dialog.open)return;
   if(!$('stBalance').hidden){controls();return}
   if(repeat===2)choose(id,true);else advance(1,true)
  };
  a.onerror=()=>{
   if(a!==player||!dialog.open)return;
   if(!fallback){direct();return}
   $('stNotice').textContent='曲を読み込めませんでした。再生で再試行できます。';controls()
  };
  a.ontimeupdate=a.onloadedmetadata=()=>{if(a===player)progress()};
  return a
 }
 function disconnect(){
  clearBreak();clearTimeout(recovery);cancelAnimationFrame(frame);
  const old=player;player=null;
  if(old){
   old.onplay=old.onpause=old.onended=old.onerror=old.ontimeupdate=old.onloadedmetadata=null;
   old.pause();old.removeAttribute('src');old.load()
  }
  const graph=ctx;ctx=null;gain=analyser=null;filters=[];
  if(graph){
   graph.onstatechange=null;
   if(graph.state!=='closed')graph.close().catch(()=>{})
  }
 }
 // A partially connected MediaElementSource cannot be detached and reused as plain audio.
 function direct(){
  if(fallback||!dialog.open)return;
  const position=player?.currentTime||0;
  disconnect();fallback=true;player=media();levels();$('stEQ').hidden=true;
  $('stNotice').textContent='通常再生に切り替えました（EQ休止中）';
  player.src=tracks[id].url;
  if(position)player.currentTime=position;
  playTrack()
 }
 function wake(){
  if(!ctx||ctx.state==='running'||!dialog.open)return;
  const graph=ctx;
  if(graph.state==='closed'){direct();return}
  graph.resume().catch(()=>{if(graph===ctx&&dialog.open&&!player.paused)direct()});
  clearTimeout(recovery);
  recovery=setTimeout(()=>{
   if(graph===ctx&&graph.state!=='running'&&dialog.open&&!document.hidden&&!player.paused)direct()
  },1000)
 }
 dialog.addEventListener('outputchange',()=>{
  if(muted)player?.pause();
  $('stNotice').textContent=muted?'音声をONにすると試聴できます。':''
 });
 function playTrack(){
  if(muted){$('stNotice').textContent='音声をONにすると試聴できます。';controls();return}
  const a=player,token=++serial;quietSince=0;
  wake();
  if(a!==player)return;
  a.play().catch(()=>{
   if(token!==serial||a!==player||!dialog.open)return;
   $('stNotice').textContent='再生ボタンを押してください。';controls()
  })
 }
 function prepare(){
  if(player)return;
  player=media();
  try{
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   gain=ctx.createGain();analyser=ctx.createAnalyser();analyser.fftSize=256;data=new Uint8Array(analyser.frequencyBinCount);
   filters=['lowshelf','peaking','highshelf'].map((type,i)=>{const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=[180,1100,5000][i];f.Q.value=.75;return f});
   const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-5;limiter.ratio.value=9;
   const src=ctx.createMediaElementSource(player);
   src.connect(filters[0]).connect(filters[1]).connect(filters[2]).connect(gain).connect(limiter).connect(analyser).connect(ctx.destination);
   ctx.onstatechange=()=>{if(ctx&&player&&!player.paused&&!document.hidden)wake()}
  }catch{
   disconnect();fallback=true;player=media()
  }
  $('stEQ').hidden=fallback
 }
 function recover(){
  if(dialog.open&&player&&!document.hidden&&!player.paused)wake()
 }
 document.addEventListener('visibilitychange',recover);
 window.addEventListener('pageshow',recover);
 function progress(){
  const d=player?.duration??bookmark?.duration,t=player?.currentTime||bookmark?.time||0;
  $('stNow').textContent=clock(t);$('stEnd').textContent=Number.isFinite(d)?clock(d):'–:––';
  $('stSeek').value=d?t/d*1000:0
 }
 function controls(){
  const active=player&&!player.paused&&!player.ended;
  $('stPlay').textContent=active?'Ⅱ':'▶';$('stPlay').setAttribute('aria-label',active?'一時停止':'再生');
  dialog.classList.toggle('playingTrack',!!active);
  for(const b of $('stWeights').querySelectorAll('button')){
   const playing=!!active&&+b.dataset.track===id;
   b.textContent=playing?'Ⅱ':'▶';b.setAttribute('aria-pressed',String(playing))
  }
  cancelAnimationFrame(frame);if(active&&analyser)paint()
 }
 function paint(){
  if(!dialog.open||!player||player.paused)return;
  const c=$('stSpectrum').getContext('2d');analyser.getByteFrequencyData(data);c.clearRect(0,0,560,80);
  // Some mobile browsers advance the media clock while the audio graph produces no signal.
  if(!document.hidden&&+$('stVol').value>0&&gain.gain.value>.001&&player.readyState>=2&&!player.seeking&&!data.some(Boolean)){
   if(!quietSince)quietSince=player.currentTime;
   if(player.currentTime-quietSince>2.5&&player.duration-player.currentTime>2){direct();return}
  }else quietSince=0;
  for(let j=0;j<56;j++){const h=2+data[Math.floor(108*(j/56)**2)]/255*72;c.fillStyle='#e7c68b';c.fillRect(j*10,80-h,5,h)}
  frame=requestAnimationFrame(paint)
 }
 function filtered(){
  const q=normalize($('stSearch').value);
  return tracks.map((t,i)=>i).filter(i=>{
   const t=tracks[i];return available(t)&&(group!=='stage'||!stageFilter.value||stagePools[stageFilter.value].includes(t.mix))&&(!recentOnly||t.recent)&&(group==='all'||group==='fav'&&fav.has(i)||group===category(t))&&(!genre.value||t.genre===genre.value)&&(t.search.includes(q)||normalize(artist(t)).includes(q))
  })
 }
 function queue(){
  if(!shuffle)return filtered();
  if(order)return order;
  order=filtered();
  const pos=order.indexOf(id);
  if(pos!==-1)order.splice(pos,1);
  for(let k=order.length-1;k>0;k--){
   const j=Math.floor(Math.random()*(k+1));[order[k],order[j]]=[order[j],order[k]]
  }
  if(pos!==-1)order.unshift(id);
  return order
 }
 // Selection changes only move the marker. Keep the scroll position,
 // keyboard focus and touch targets intact between tracks.
 const visibleRows=new Map();
 function locate(){
  const list=$('stList'),row=visibleRows.get(id);
  if(row)list.scrollTop=row.offsetTop-(list.clientHeight-row.offsetHeight)/2
 }
 function library(){
  stageFilter.hidden=group!=='stage';
  const list=$('stList'),fragment=document.createDocumentFragment();visibleRows.clear();
  const ids=queue();
  $('stCount').textContent=ids.length+' 曲';
  recent.setAttribute('aria-pressed',String(recentOnly));
  $('stClear').hidden=!(recentOnly||group!=='all'||genre.value||$('stSearch').value);
  for(const i of ids){
   const t=tracks[i],row=document.createElement('div'),b=document.createElement('button'),heart=document.createElement('button');
   row.dataset.current=String(id===i);b.innerHTML='<i></i><span></span><small></small>';
   if(t.win)insignia(b,t.fighter);else b.querySelector('i').textContent=mark(t);
   b.querySelector('span').textContent=t.title;b.querySelector('small').textContent=speed(t)+' · '+(t.breaks?t.style:artist(t));
   b.onclick=()=>{bookmark=null;choose(i,true)};
   heart.setAttribute('aria-label',t.title+' お気に入り');heart.setAttribute('aria-pressed',String(fav.has(i)));heart.textContent=fav.has(i)?'♥':'♡';
   heart.onclick=()=>{
    if(fav.has(i))fav.delete(i);else fav.add(i);
    save();
    if(group==='fav'){order=null;library();return}
    heart.setAttribute('aria-pressed',String(fav.has(i)));heart.textContent=fav.has(i)?'♥':'♡'
   };
   visibleRows.set(i,row);row.append(b,heart);fragment.append(row)
  }
  list.replaceChildren(fragment);
  if(!list.children.length)list.textContent=group==='fav'&&!fav.size?'♡ でお気に入りに追加できます':'該当する曲がありません';
  for(const b of $('stTabs').children)b.setAttribute('aria-pressed',String(group===b.dataset.group))
 }
 function choose(i,play){
  if(!tracks[i]||!available(tracks[i]))return;
  if(i!==id){
   const old=visibleRows.get(id),next=visibleRows.get(i);
   if(old)old.dataset.current='false';
   if(next)next.dataset.current='true'
  }
  id=i;const t=tracks[id];
  if(collection){
   const fighters=t.win?FIGHTERS.filter((_,i)=>victoryId(i)===t.fighter&&unlockedFighter(i)).map(f=>brawlDisplayName(f)):[];
   $('stHint').textContent=t.win?(fighters.join('・')||'対応する戦士')+'で対戦に勝利、第一部クリア、またはレイド討伐':collection.condition(t.mix||t.song)
  }
  $('stWho').textContent=speed(t)+' · '+tags[category(t)]+'　'+artist(t);$('stName').textContent=t.title;
  $('stBreaks').hidden=!t.breaks;
  if(t.breaks){
   $('stMeters').textContent=t.breaks.meters.map(n=>n+'/8').join(' ');
   $('stRatio').textContent=t.breaks.ratio
  }
  const libraryIds=collection?tracks.filter(available):tracks;
  $('stIndex').textContent=String(libraryIds.indexOf(t)+1).padStart(2,'0')+' / '+libraryIds.length;
  $('stNotice').textContent='';$('stArt').style.setProperty('--seal',t.win?'url("'+SEALS[t.fighter][1]+'")':'none');
  dialog.dataset.album=category(t);$('stArt').textContent=t.win?'':mark(t);
  if(!play){locate();return}
  prepare();levels();save();clearBreak();player.src=t.url;
  if(bookmark?.id===id&&bookmark.time>0)player.currentTime=bookmark.time;
  bookmark=null;progress();playTrack()
 }
 function advance(dir,auto=false){
  const ids=queue();if(!ids.length){controls();return}
  const pos=ids.indexOf(id);
  if(auto&&!repeat&&pos===ids.length-1){controls();return}
  const next=ids[pos<0?0:(pos+dir+ids.length)%ids.length];
  choose(next,true);locate()
 }
 function filter(){order=null;library();$('stList').scrollTop=0}
 const sceneSelect=$('stScene'),balance=$('stBalance'),rows=$('stWeights');
 for(const [value,name] of [['menu','メニュー・オンライン'],['result','リザルト'],...STAGES.map((s,i)=>[String(i),s.name])]){
  const opt=document.createElement('option');opt.value=value;opt.textContent=name;sceneSelect.appendChild(opt)
 }
 function renderWeights(){
  const key=sceneSelect.value,menu=key==='menu';
  const choices=musicOdds.pool(key).map(mix=>tracks.find(t=>t.mix===mix));
  const weights=collection?collection.weights(key):musicOdds.weights(key),outputs=[];
  rows.replaceChildren();
  function refresh(save){
   const total=weights.reduce((a,b)=>a+b,0);
   outputs.forEach((out,i)=>{
    const pct=(100*weights[i]/total).toFixed(1).replace(/\.0$/,'')+'%';
    if(out.textContent!==pct){out.textContent=pct;out.previousElementSibling.setAttribute('aria-valuetext',pct)}
   });
   setText($('stSaveNote'),menu?'次にメニューやルームに入るときに反映します。':
    key==='result'?'勝利ジングルの後に流れる曲を選べます。':'次の対戦から反映します。0%の曲は流れません。');
   if(save){musicOdds.stageWeights(key,weights.map((v,i)=>choices[i]&&!available(choices[i])?5:v));odds.queue()}
  }
  choices.forEach((t,i)=>{
   if(!t||!available(t))return;
   const row=document.createElement('div'),btn=document.createElement('button'),name=document.createElement('label');
   const slider=document.createElement('input'),out=document.createElement('output');
   const title=t.mix==='versus'?'火花を散らせ（原曲）':t.title;
   name.textContent=title;name.htmlFor=slider.id='stWeight'+i;
   btn.dataset.track=tracks.indexOf(t);btn.setAttribute('aria-label',title+'の試聴・停止');
   btn.onclick=()=>{
    if(id===+btn.dataset.track&&player&&!player.paused){player.pause();return}
    bookmark=null;choose(+btn.dataset.track,true);
    if(muted)$('stSaveNote').textContent='音声をONにすると試聴できます。'
   };
   slider.type='range';slider.min='0';slider.max='20';slider.value=weights[i];
   slider.onchange=odds.flush;
   slider.oninput=()=>{
    weights[i]=+slider.value;
    if(!weights.some(Boolean)){weights[i]=1;slider.value=1}
    refresh(true)
   };
   outputs[i]=out;row.append(btn,name,slider,out);rows.appendChild(row)
  });
  refresh(false);controls()
 }
 function editBalance(active){
  if(active&&collection&&!collection.balance)return;
  cancelSeek();balance.hidden=!active;
  $('stOdds').setAttribute('aria-expanded',String(active));
  $('stOdds').textContent=active?'曲一覧へ':'選曲バランス';
  $('stTitle').textContent=active?'選曲バランス':'サウンドテスト';
  if(active)renderWeights();
  dialog.scrollTop=0
 }
 $('stOdds').onclick=()=>editBalance(balance.hidden);
 sceneSelect.onchange=()=>{player?.pause();renderWeights()};
 $('stEqual').onclick=()=>{
  const key=sceneSelect.value;
  musicOdds.stageWeights(key,musicOdds.weights(key).fill(5));renderWeights();odds.now()
 };
 let activeSession=false;
 function open(){
  if(dialog.open)return;
  // A native close event is queued. A quick reopen must never inherit
  // the last player or let a delayed close stop the new session.
  if(activeSession)finish();
  resume=scene==='game'&&!paused&&!match?.over&&mode!=='online'&&!window.partyLive;
  if(resume)paused=true;
  stopResultMusic();stopBattleMusic(false);clearInput();setArenaOptions(false);
  if(collection){
   const known=tracks.filter(available);
   $('stOwned').textContent='解放曲　'+known.length+' / '+tracks.length;
   $('stBalanceHint').hidden=collection.balance;
   $('stCollection').hidden=false;$('stOdds').disabled=!collection.balance;
   const mask=tracks.map(t=>+available(t)).join('');
   if(mask!==stamp){
    stamp=mask;order=null;rows.replaceChildren();$('stList').replaceChildren();
    if(!available(tracks[id])){id=tracks.indexOf(known[0]);bookmark=null}
   }
  }
  dialog.showModal();activeSession=true;dialog.scrollTop=0;
  if(!$('stList').hasChildNodes())library();
  choose(id,false);progress();controls()
 }
 // Results stay mounted under the native player. Closing it returns to
 // the same scorecard, with its selection intact even for a multi-song drop.
 if(collection)collection.present=(parent,keys)=>{
  if(!parent||!keys?.length)return;
  const ids=keys.map(key=>tracks.findIndex(t=>(t.win?'win.'+t.fighter:t.mix||t.song)===key&&available(t))).filter(i=>i>=0);
  if(!ids.length)return;
  const box=document.createElement('div'),label=document.createElement('output');
  box.className='songDrop';box.appendChild(label);
  let pos=0;
  function button(text,action,aria){
   const b=document.createElement('button');b.type='button';b.textContent=text;
   if(aria)b.setAttribute('aria-label',aria);
   b.onclick=action;box.appendChild(b);return b
  }
  function select(step){
   pos=(pos+step+ids.length)%ids.length;
   label.textContent='♫　新しい楽曲を解放！　'+(pos+1)+' / '+ids.length;
   play.textContent='▶　'+tracks[ids[pos]].title;
   play.setAttribute('aria-label',tracks[ids[pos]].title+' を再生')
  }
  if(ids.length>1)button('‹',()=>select(-1),'前の解放曲');
  const play=button('',()=>{
   const i=ids[pos];
   if(dialog.open||!available(tracks[i]))return;
   recentOnly=false;group='all';stageFilter.value=genre.value='';$('stSearch').value='';order=null;
   open();bookmark=null;library();choose(i,true);locate()
  });
  play.className='songPlay';
  if(ids.length>1)button('›',()=>select(1),'次の解放曲');
  select(0);parent.appendChild(box)
 };
 $('stOpen').onclick=$('stInGame').onclick=open;
 $('stClose').onclick=()=>{dialog.close();finish()};
 dialog.onclose=()=>{if(!dialog.open)finish()};
 function finish(){
  if(!activeSession)return;
  activeSession=false;flush();
  // The unlocked list grows after every match. Drop its detached player
  // controls between sessions and rebuild on open with the current filter.
  if(collection){visibleRows.clear();$('stList').replaceChildren()}
  editBalance(false);
  if(typeof battleFx!=='undefined')battleFx.stop();
  if(player)bookmark=player.ended||player.error?null:{id,time:player.currentTime,duration:player.duration};
  serial++;disconnect();fallback=false;$('stEQ').hidden=false;
  if(resume&&scene==='game'){paused=false;acc=0;clearInput()}resume=false;syncBattleMusic(true)
 }
 $('stPlay').onclick=()=>{
  cancelSeek();
  if(!player||player.paused){const ids=queue();if(!ids.length)return;if(!ids.includes(id)){choose(ids[0],true);return}}
  prepare();if(!player.paused){player.pause();return}
  if(!player.src||player.error||player.ended)choose(id,true);
  else{ $('stNotice').textContent='';playTrack() }
 };
 $('stPrev').onclick=()=>advance(-1);$('stNext').onclick=()=>advance(1);
 function auditionBreak(section){
  const t=tracks[id];
  if(!t.breaks)return;
  // Leave a beat of the groove before the change.
  const time=(4*t.breaks[section]-1)*60/t.bpm;
  if(!player?.src||player.error){bookmark=null;choose(id,true)}
  seekBreak(time)
 }
 $('stOdd').onclick=()=>auditionBreak('odd');
 $('stPoly').onclick=()=>auditionBreak('poly');
 $('stSeek').oninput=()=>{if(player&&Number.isFinite(player.duration)){cancelSeek();player.currentTime=player.duration*$('stSeek').value/1000}};
 $('stRepeat').onclick=()=>{repeat=(repeat+1)%3;$('stRepeat').setAttribute('aria-pressed',String(!!repeat));$('stRepeat').querySelector('small').textContent=['リピート','全曲','1曲'][repeat]};
 $('stShuffle').onclick=()=>{
  shuffle=!shuffle;order=null;
  $('stShuffle').setAttribute('aria-pressed',String(shuffle));
  library();locate()
 };
 for(const b of $('stTabs').children)b.onclick=()=>{group=b.dataset.group;stageFilter.value='';filter()};
 $('stSearch').oninput=filter;
 stageFilter.onchange=genre.onchange=filter;
 recent.onclick=()=>{recentOnly=!recentOnly;filter()};
 $('stClear').onclick=()=>{recentOnly=false;group='all';stageFilter.value=genre.value='';$('stSearch').value='';filter()};
 bands.forEach((b,i)=>{b.value=prefs.eq?.[i]??0;b.oninput=adjust;b.onchange=flush});
 $('stVol').value=prefs.vol??70;$('stVol').oninput=adjust;$('stVol').onchange=flush;
 for(const b of dialog.querySelectorAll('[data-eq]'))b.onclick=()=>{b.dataset.eq.split(',').forEach((v,i)=>bands[i].value=v);levels();save()};
 levels()
}
export function addSoundTest(h){
 return h.replace('<button id="arenaTitleRecent"', '<button id="stOpen" type="button">オプション</button><button id="arenaTitleRecent"')
 .replace('<button id="manual"', '<button id="stInGame" type="button">サウンドテスト</button><button id="manual"')
 .replace('<dialog id="partyDialog">',panel+'<dialog id="partyDialog">')
 .replace('function battleMusicSource(track){','function battleMusicSource(track){if(track.theme&&!track.fallback)return track.theme;')
 .replace('function syncBattleMusic(gesture=false){',"function syncBattleMusic(gesture=false){if($('soundTest').open)return;")
 .replace("if(scene==='game'&&$('gameChat').hidden", "if(scene==='game'&&!$('soundTest').open&&$('gameChat').hidden")
 .replace('function inputFor(i){',"function inputFor(i){if($('soundTest').open)return blank();")
 .replace('</script></body>',()=>';if(document.getElementById("soundTest").showModal&&typeof Audio==="function"&&document.getElementById("stTabs").children)('+soundTest.toString()+')();</script></body>')
 .replace('</style>',skin+'</style>')
}
const skin=`
#stCollection:not([hidden]){display:flex;align-items:center;flex-wrap:wrap;gap:3px 14px;padding:6px 13px;border-bottom:1px solid #cba45c4d;background:#241f1a;font:12px/1.5 system-ui;color:#ebdec8}
#stOwned{color:#ffda8d;white-space:nowrap}
#soundTest #stOdds:disabled{color:#dec89a;opacity:.68}
#soundTest{background:linear-gradient(130deg,#121d29,#0b1016 68%);color:#f5e7ca;border:1px solid #ad905a;padding:0;width:min(870px,96vw);max-width:96vw;max-height:94dvh;box-shadow:0 15px 85px #000a;overscroll-behavior:contain}
#soundTest::backdrop{background:#01060bd9;backdrop-filter:blur(6px)}
#soundTest button{background:none;color:#e7dac0;border:1px solid transparent;border-radius:2px;min-height:39px;min-width:0;padding:5px 9px;cursor:pointer}
#soundTest button[aria-pressed=true],#soundTest button:hover{color:#ffdc88;border-color:#9e805480;background:#cfaa601a}
#soundTest .stHead,#soundTest .stControls,#soundTest .stVol,#soundTest .stSeek,#soundTest #stTabs,#soundTest .stPresets,#soundTest #stEQ label{display:flex;align-items:center;justify-content:space-between;gap:7px}
#soundTest #stOdds{margin-left:auto;color:#ffe2a4;border-color:#b39862;font:bold 13px system-ui;letter-spacing:0;padding-inline:8px}
#soundTest:has(#stBalance:not([hidden])) .stBody{display:none}
#stBalance{padding:12px clamp(10px,3vw,26px) 16px;max-width:640px;margin:auto}
#stBalance .stTarget{display:flex;gap:8px;margin-bottom:8px}
#stScene{min-width:0;flex:1;font:600 14px system-ui;padding:9px 6px;background:#151f2b;border:1px solid #9a845f;color:#fff2cf}
#soundTest #stEqual{font-size:12px;border-color:#85785c}
#stWeights>div{display:grid;grid-template-columns:42px minmax(0,1fr) 59px;gap:0 10px;align-items:center;padding:12px 0 6px;border-bottom:1px solid #c1a36c48}
#stWeights label{font:600 15px/1.4 system-ui;text-align:left;overflow-wrap:anywhere}
#soundTest #stWeights button{grid-row:1/3;border:1px solid #b49761;border-radius:50%;height:42px;padding:0}
#soundTest #stWeights input[type=range]{grid-column:2;grid-row:2;min-width:0;width:100%;height:33px;accent-color:#f6ce7b;margin:0}
#soundTest #stWeights output{grid-column:3;grid-row:1/3;text-align:right;color:#ffdb92;font:bold 16px system-ui;font-variant-numeric:tabular-nums}
#stSaveNote{margin:12px 0 0;font:12px/1.6 system-ui;color:#dfd6c8}
@media(max-width:380px){#soundTest .stHead #stTitle{font-size:15px;letter-spacing:0}#soundTest #stOdds{font-size:12px;padding:4px}}
#soundTest .stHead{position:sticky;top:0;background:#111922fa;z-index:2;padding:13px 20px;border-bottom:1px solid #9a825568}
#soundTest h2,#soundTest h3{font:500 24px Georgia,"Yu Mincho",serif;letter-spacing:.08em;margin:3px 0}
#soundTest small,#stIndex{font:11px Georgia,serif;color:#c4ab77;letter-spacing:.13em}
#soundTest #stClose{font-size:22px;width:42px;border-color:#8e7e655e}
#soundTest .stBody{display:grid;grid-template-columns:1fr 1fr;gap:22px;padding:18px}
#soundTest section{min-width:0}
.stCover{height:clamp(150px,27vh,270px);position:relative;background:linear-gradient(#08131c29,#0c121cbd),url("./gathering-hall.webp") center/cover;border:1px solid #9e805480;display:grid;place-items:center}
#stArt{height:90%;aspect-ratio:1;background:var(--seal) center/contain no-repeat;color:#f3d193;display:grid;place-items:center;font-size:78px;filter:drop-shadow(0 1px 6px #000)}
#stIndex{position:absolute;top:10px;right:10px}
#stSpectrum{position:absolute;bottom:0;left:0;width:100%;height:27%;opacity:.6}
.stCaption{text-align:center;padding:10px 0 4px}
#soundTest input[type=range]{flex:1;width:0;min-width:0;accent-color:#dfbe80;background:transparent;padding:0;border:0;height:28px}
#soundTest output,.stVol label,#soundTest #stEQ label{font:12px system-ui;color:#c7c5bf;font-variant-numeric:tabular-nums}
#soundTest #stEQ output{min-width:44px;text-align:right}
#stBreaks:not([hidden]){display:grid;grid-template-columns:3fr 2fr;gap:6px;margin:3px 0 7px}
#soundTest #stBreaks button{border:1px solid #b9995e77;border-radius:4px;font:600 12px system-ui;color:#ffda91;min-height:44px;padding:4px 2px}
#stBreaks small{display:block;margin-top:2px;color:#e1ddd7;font:11px system-ui;letter-spacing:0}
#soundTest .stControls button{font-size:17px}
#soundTest .stControls small{display:block;font:10px system-ui;letter-spacing:0}
#soundTest #stPlay{background:#e6c789;color:#111821;border-radius:50%;width:52px;height:52px;border:3px double #7a603a}
#soundTest #stEQ{border-block:1px solid #8a77494d;padding:10px 0;font-size:13px}
#stEQ summary,#stCombat summary{cursor:pointer}
#stCombat{padding:9px 0;font-size:13px;border-top:1px solid #8a77494d}
#soundTest .stCast{display:block;margin:10px 0 2px;font:12px system-ui;letter-spacing:.02em}
#stPads{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin-top:9px}
#soundTest #stPads button{font:500 12px/1.25 system-ui;letter-spacing:0;padding:4px 1px;border:1px solid #8a77494d}
#soundTest #stPads button:nth-child(n+13){color:#efce89;background:#ddac5314}
#soundTest #stPads button:active{background:#dfbe80;color:#111a22}
#soundTest .stPresets{gap:1px}#soundTest .stPresets button{font-size:12px;padding:4px}
#soundTest #stTabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
#soundTest #stTabs button{font:600 clamp(11px,3.15vw,13px)/1.3 var(--serif,serif);border:1px solid #8b745247;padding:5px 0;letter-spacing:0;min-height:40px}
#soundTest #stTabs button[aria-pressed=true]{border-color:#d9b571;box-shadow:inset 0 -2px #d9b571;color:#ffe4a1}
#soundTest[data-album=menu] .stCover{background:linear-gradient(#080f1944,#080e19ab),var(--dais) center/cover}
#soundTest:is([data-album=story],[data-album=boss]) .stCover{background:linear-gradient(#080f1955,#080e19bd),var(--keyArt) 0 0/201% 201%}
#soundTest[data-album=boss] .stCover{background-position:right top}
#soundTest[data-album=ending] .stCover{background:linear-gradient(#080f1944,#080e19be),url("./victory/journey.webp") 100% 100%/201% 401%}
#soundTest #stList button:first-child{min-width:0}
#soundTest #stStage[hidden]{display:none}
#soundTest #stStage{flex:none;margin-bottom:5px}
#soundTest #stList button i:not(:empty){font:600 13px system-ui;color:#f7d598;border:1px solid #aa8a584d;border-radius:4px}
#soundTest #stArt:not(:empty){font:600 clamp(20px,5vh,42px) Georgia,serif}
#stWho{overflow-wrap:anywhere}

#soundTest .stFilters{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:7px;margin-top:8px}
#soundTest .stMatches{display:flex;min-height:34px;align-items:center;justify-content:space-between}
#soundTest #stNew{margin:0 10px 0 auto;min-height:32px;padding:3px 12px;font:600 13px system-ui;color:#ffda91;border:1px solid #b9995e77;border-radius:3px}
#soundTest #stNew[aria-pressed=true]{background:#e6cd99;color:#161720}
#soundTest #stClear{font:12px system-ui;color:#f5d394;letter-spacing:0;padding:3px 0;min-height:34px}
#soundTest #stClear[hidden]{display:none}
#soundTest #stList :is(small,span){overflow-wrap:anywhere;letter-spacing:.03em}
#soundTest #stSearch,#soundTest #stStage,#soundTest #stGenre{min-width:0;width:100%;color:#f2e6cf;background:#070d1566;border:1px solid #977b5655;border-radius:2px;font:16px system-ui;margin:0;padding:8px;min-height:42px}
#soundTest #stStage,#soundTest #stGenre{color:#ffe09b;border-color:#ae915d;background-color:#1a2330;font:600 14px system-ui;padding:6px 3px;letter-spacing:0}
#stList{position:relative;max-height:54vh;overflow-y:auto;font-size:13px;overscroll-behavior:contain}
#stList>div{display:flex;border-bottom:1px solid #b79d6329}
#stList>div[data-current=true]{background:linear-gradient(90deg,#c4a66233,transparent);box-shadow:inset 2px 0 #d4b87b}
#soundTest #stList button:first-child{flex:1;display:grid;grid-template-columns:42px 1fr;gap:3px 8px;text-align:left;align-items:center;font:15px Georgia,"Yu Mincho",serif}
#stList button i{grid-row:span 2;width:40px;height:40px;background:var(--seal,none) center/contain no-repeat;display:grid;place-items:center;font-size:21px}
#soundTest #stList button:last-child{font-size:19px;min-width:40px}
#stNotice{color:#ffbd9b;font-size:12px}
@media(max-width:680px){#soundTest .stBody{display:block;padding:12px}#soundTest .stHead{padding:7px 13px}#soundTest h2,#soundTest h3{font-size:19px}.stCover{height:145px}.stLibrary{margin-top:9px}#stList{max-height:41dvh}#soundTest .stControls{gap:2px}#soundTest #stTabs{gap:2px}}
@media(max-height:490px) and (min-width:681px){.stCover{height:90px}#soundTest .stHead{position:static}.stCaption{padding:2px 0}#soundTest h3{font-size:17px}#stArt{font-size:40px}}
`;
