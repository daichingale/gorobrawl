const panel=`<dialog id="soundTest" aria-labelledby="stTitle">
 <div class="stHead"><div><small>OPTIONS　/　MUSIC</small><h2 id="stTitle">サウンドテスト</h2></div><button id="stClose" aria-label="閉じる">×</button></div>
 <div class="stBody">
 <section class="stDeck">
 <div class="stCover"><div id="stArt"></div><canvas width="560" height="80" id="stSpectrum"></canvas><span id="stIndex"></span></div>
 <div class="stCaption"><small id="stWho"></small><h3 id="stName"></h3></div>
 <div class="stSeek"><output id="stNow">0:00</output><input type="range" id="stSeek" aria-label="再生位置" min="0" max="1000" value="0"><output id="stEnd">–:––</output></div>
 <div class="stControls">
 <button id="stShuffle" aria-label="シャッフル" aria-pressed="false">⇄<small>ランダム</small></button>
 <button id="stPrev" aria-label="前の曲">|◀</button><button id="stPlay" aria-label="再生">▶</button><button id="stNext" aria-label="次の曲">▶|</button>
 <button id="stRepeat" aria-pressed="false">↻<small>リピート</small></button></div>
 <div class="stVol"><label for="stVol">音量</label><input id="stVol" type="range" min="0" max="100" value="70"><output id="stPercent">70%</output></div>
 <details id="stEQ"><summary>イコライザー　<small>3 BAND EQ</small></summary>
 <div class="stPresets"><button data-eq="0,0,0">フラット</button><button data-eq="5,0,-1">重低音</button><button data-eq="-2,2,4">クリア</button><button data-eq="3,-2,3">迫力</button></div>
 ${['低音','中音','高音'].map((v,i)=>'<label>'+v+'<input id="stBand'+i+'" type="range" min="-10" max="10" value="0"><output id="stDb'+i+'">0 dB</output></label>').join('')}
 </details>
 <div role="status" id="stNotice"></div>
 </section>
 <section class="stLibrary"><div id="stTabs"><button data-group="all">全曲</button><button data-group="win">勝利曲</button><button data-group="stage">ステージ</button><button data-group="story">ストーリー</button><button data-group="boss">ボス戦</button><button data-group="menu">メニュー</button><button data-group="ending">終幕</button><button data-group="fav" aria-label="お気に入り">♥</button></div>
 <input id="stSearch" placeholder="キャラ名・曲名で検索" type="search" aria-label="楽曲検索">
 <div id="stList"></div></section>
 </div></dialog>`;
function soundTest(){
 const dialog=$('soundTest'),storage='brawlarena.soundtest.1',clock=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
 const titles=['風に託す便り','明日も灯る炉','最後の城門','硝子の庭','断鎖','妹の星座','二つの咆哮','光の器','封印の頁','青空の葬列','狐火の道','三つの名','燕返し','遠い聖歌','百手の先','帆を上げよ','影の足音','灰に咲く紅','ふたりぶんの明日','火の拳','六つの祈り','月鋼一閃','死境からの帰還','最後の願い','地底の朝','屋根裏の鈴','空の伝言','虎王の凱旋','雪解けの家','小さな命','枝の上の夢','弟の待つ丘','パン屑の行進曲','心臓のワルツ','やさしい怪物','奈落に咲く灯'];
 const tracks=titles.map((title,i)=>({title,by:brawlDisplayName(FIGHTERS[i]),win:true,url:'./victory/'+String(i).padStart(2,'0')+'.mp3'}));
 STAGE_MUSIC_BANK.forEach((bank,stage)=>bank.forEach((name,index)=>tracks.push({title:STAGES[stage].name+'　'+['Ⅰ','Ⅱ','Ⅲ'][index],by:'ステージ '+(stage+1),stage,url:battleMusicSource({name,stage,index})})));
 tracks.push({title:'暁の凱旋',by:'永夜の巡礼 · ステージクリア',category:'story',icon:'✦',url:'./victory/clear.mp3'});
 tracks.push({title:'挑戦の刻',by:'永夜の巡礼 · 対戦前',category:'story',icon:'⚔',url:'./victory/challenger.mp3'});
 tracks.push(
  {title:'飢えた王',by:'エルディアス · 獣型',category:'boss',icon:'♞',url:'./victory/fang.mp3'},
  {title:'空席の王座',by:'エルディアス · 最終形態',category:'boss',icon:'♛',url:'./victory/throne.mp3'},
  {title:'月下の聖堂',by:'巡礼の支度',category:'menu',icon:'☽',url:'./victory/haven.mp3'},
  {title:'八つの景色、ひとつの朝',by:'ストーリー · 終幕組曲',category:'ending',icon:'☀',url:'./victory/dawn.mp3'},
  {title:'第七鐘の帰還',by:'レイド · 討伐の余韻',category:'ending',icon:'♜',url:'./victory/companions.mp3'}
 );
 const category=t=>t.category||(t.win?'win':'stage');
 const tags={story:'STORY',boss:'BOSS',menu:'MENU',ending:'FINALE',win:'VICTORY',stage:'STAGE'};
 let prefs={};try{prefs=JSON.parse(localStorage.getItem(storage)||'{}')||{}}catch{}
 const fav=new Set(Array.isArray(prefs.fav)?prefs.fav:[]),bands=[0,1,2].map(i=>$('stBand'+i));
 let id=tracks[prefs.id]?Number(prefs.id):0,player,ctx,gain,analyser,filters=[],data,frame,group='all',history=[],bag=[],repeat=0,shuffle=false,resume=false,serial=0;
 function save(){try{localStorage.setItem(storage,JSON.stringify({fav:[...fav],id,vol:$('stVol').value,eq:bands.map(b=>b.value)}))}catch{}}
 function levels(){
  const vol=+$('stVol').value/100;
  $('stPercent').textContent=Math.round(vol*100)+'%';
  bands.forEach((b,i)=>{$('stDb'+i).textContent=(+b.value>0?'+':'')+b.value+' dB';filters[i]?.gain.setTargetAtTime(+b.value,ctx.currentTime,.02)});
  if(gain)gain.gain.setTargetAtTime(vol,ctx.currentTime,.02);else if(player)player.volume=vol;
  save()
 }
 function prepare(){
  if(!player){
   player=new Audio();player.crossOrigin='anonymous';player.preload='metadata';
   player.onplay=player.onpause=controls;
   player.onended=()=>{if(repeat===2)choose(id,true);else advance(1,true)};
   player.onerror=()=>{$('stNotice').textContent='読み込めませんでした。別の曲を選ぶか、再生を押してください。';controls()};
   player.ontimeupdate=player.onloadedmetadata=progress;
   try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    gain=ctx.createGain();analyser=ctx.createAnalyser();analyser.fftSize=256;data=new Uint8Array(analyser.frequencyBinCount);
    filters=['lowshelf','peaking','highshelf'].map((type,i)=>{const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=[180,1100,5000][i];f.Q.value=.75;return f});
    const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-5;limiter.ratio.value=9;
    const src=ctx.createMediaElementSource(player);
    src.connect(filters[0]).connect(filters[1]).connect(filters[2]).connect(gain).connect(limiter).connect(analyser).connect(ctx.destination)
   }catch{gain=null;filters=[];$('stEQ').hidden=true}
   levels()
  }
  if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
 }
 function progress(){
  const d=player?.duration,t=player?.currentTime||0;
  $('stNow').textContent=clock(t);$('stEnd').textContent=Number.isFinite(d)?clock(d):tracks[id].win?'0:08':'–:––';
  $('stSeek').value=d?t/d*1000:0
 }
 function controls(){
  const active=player&&!player.paused&&!player.ended;
  $('stPlay').textContent=active?'Ⅱ':'▶';$('stPlay').setAttribute('aria-label',active?'一時停止':'再生');
  dialog.classList.toggle('playingTrack',!!active);
  cancelAnimationFrame(frame);if(active&&analyser)paint()
 }
 function paint(){
  if(!dialog.open||!player||player.paused)return;
  const c=$('stSpectrum').getContext('2d');analyser.getByteFrequencyData(data);c.clearRect(0,0,560,80);
  for(let j=0;j<56;j++){const h=2+data[Math.floor(108*(j/56)**2)]/255*72;c.fillStyle='#e7c68b';c.fillRect(j*10,80-h,5,h)}
  frame=requestAnimationFrame(paint)
 }
 function filtered(){
  const q=$('stSearch').value.trim().toLowerCase();
  return tracks.map((t,i)=>i).filter(i=>{
   const t=tracks[i];return (group==='all'||group==='fav'&&fav.has(i)||group===category(t))&&(t.title+t.by).toLowerCase().includes(q)
  })
 }
 function library(){
  const list=$('stList');list.replaceChildren();
  for(const i of filtered()){
   const t=tracks[i],row=document.createElement('div'),b=document.createElement('button'),heart=document.createElement('button');
   row.dataset.current=String(id===i);b.innerHTML='<i></i><span></span><small></small>';
   if(t.win)insignia(b,i);else b.querySelector('i').textContent=t.icon||'♫';
   b.querySelector('span').textContent=t.title;b.querySelector('small').textContent=t.by;
   b.onclick=()=>{bag=[];history=[];choose(i,true)};
   heart.setAttribute('aria-label',t.title+' お気に入り');heart.setAttribute('aria-pressed',String(fav.has(i)));heart.textContent=fav.has(i)?'♥':'♡';
   heart.onclick=()=>{if(fav.has(i))fav.delete(i);else fav.add(i);bag=[];save();library()};
   row.append(b,heart);list.append(row)
  }
  if(!list.children.length)list.textContent=group==='fav'?'♡ でお気に入りに追加できます':'該当する曲がありません';
  for(const b of $('stTabs').children)b.setAttribute('aria-pressed',String(group===b.dataset.group))
 }
 function choose(i,play){
  id=i;const t=tracks[id];const token=++serial;
  $('stWho').textContent=tags[category(t)]+'　'+t.by;$('stName').textContent=t.title;
  $('stIndex').textContent=String(id+1).padStart(2,'0')+' / '+tracks.length;
  $('stNotice').textContent='';$('stArt').style.setProperty('--seal',t.win?'url("'+SEALS[i][1]+'")':'none');
  dialog.dataset.album=category(t);$('stArt').textContent=t.win?'':t.icon||['♜','♨','☾','⚒','❄','✧'][t.stage];
  library();save();
  if(!play)return;
  prepare();player.src=t.url;progress();player.play().catch(()=>{if(serial===token)$('stNotice').textContent='再生ボタンを押してください。'})
 }
 function advance(dir,auto=false){
  const ids=filtered();if(!ids.length){controls();return}
  let next;const pos=ids.indexOf(id);
  if(shuffle){
   if(dir<0&&history.length)next=history.pop();
   else{
    if(!bag.length){
     if(auto&&!repeat&&history.length>=ids.length-1){controls();return}
     bag=ids.filter(i=>i!==id);for(let k=bag.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[bag[k],bag[j]]=[bag[j],bag[k]]}
    }
    if(pos>=0)history.push(id);next=bag.pop()??ids[0]
   }
  }else{
   if(auto&&!repeat&&pos===ids.length-1){controls();return}
   next=ids[pos<0?0:(pos+dir+ids.length)%ids.length]
  }
  choose(next,true);
  const active=$('stList').querySelector('[data-current=true]');if(active)$('stList').scrollTop=active.offsetTop-45
 }
 function filter(){bag=[];history=[];library();$('stList').scrollTop=0}
 function open(){
  resume=scene==='game'&&!paused&&!match?.over&&mode!=='online'&&!window.partyLive;
  if(resume)paused=true;
  stopResultMusic();stopBattleMusic(false);clearInput();setArenaOptions(false);
  dialog.showModal();dialog.scrollTop=0;choose(id,false);progress();controls()
 }
 $('stOpen').onclick=$('stInGame').onclick=open;
 $('stClose').onclick=()=>dialog.close();
 dialog.onclose=()=>{
  serial++;player?.pause();cancelAnimationFrame(frame);ctx?.suspend().catch(()=>{});
  if(resume&&scene==='game'){paused=false;acc=0;clearInput()}resume=false;syncBattleMusic(true)
 };
 $('stPlay').onclick=()=>{
  if(!player||player.paused){const ids=filtered();if(!ids.includes(id)&&ids.length){choose(ids[0],true);return}}
  prepare();if(!player.paused){player.pause();return}
  if(!player.src||player.error||player.ended)choose(id,true);
  else player.play().catch(()=>{$('stNotice').textContent='再生を開始できませんでした'})
 };
 $('stPrev').onclick=()=>advance(-1);$('stNext').onclick=()=>advance(1);
 $('stSeek').oninput=()=>{if(player&&Number.isFinite(player.duration))player.currentTime=player.duration*$('stSeek').value/1000};
 $('stRepeat').onclick=()=>{repeat=(repeat+1)%3;$('stRepeat').setAttribute('aria-pressed',String(!!repeat));$('stRepeat').querySelector('small').textContent=['リピート','全曲','1曲'][repeat]};
 $('stShuffle').onclick=()=>{shuffle=!shuffle;bag=[];history=[];$('stShuffle').setAttribute('aria-pressed',String(shuffle))};
 for(const b of $('stTabs').children)b.onclick=()=>{group=b.dataset.group;filter()};
 $('stSearch').oninput=filter;
 bands.forEach((b,i)=>{b.value=prefs.eq?.[i]??0;b.oninput=levels});
 $('stVol').value=prefs.vol??70;$('stVol').oninput=levels;
 for(const b of dialog.querySelectorAll('[data-eq]'))b.onclick=()=>{b.dataset.eq.split(',').forEach((v,i)=>bands[i].value=v);levels()};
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
 .replace('function victoryTheme(id,preview=false,trackUrl){',"function victoryTheme(id,preview=false,trackUrl){if($('soundTest').open)return;")
 .replace('</script></body>',()=>';if(document.getElementById("soundTest").showModal&&typeof Audio==="function"&&document.getElementById("stTabs").children)('+soundTest.toString()+')();</script></body>')
 .replace('</style>',skin+'</style>')
}
const skin=`
#soundTest{background:linear-gradient(130deg,#121d29,#0b1016 68%);color:#f5e7ca;border:1px solid #ad905a;padding:0;width:min(870px,96vw);max-width:96vw;max-height:94dvh;box-shadow:0 15px 85px #000a;overscroll-behavior:contain}
#soundTest::backdrop{background:#01060bd9;backdrop-filter:blur(6px)}
#soundTest button{background:none;color:#e7dac0;border:1px solid transparent;border-radius:2px;min-height:39px;min-width:0;padding:5px 9px;cursor:pointer}
#soundTest button[aria-pressed=true],#soundTest button:hover{color:#ffdc88;border-color:#9e805480;background:#cfaa601a}
#soundTest .stHead,#soundTest .stControls,#soundTest .stVol,#soundTest .stSeek,#soundTest #stTabs,#soundTest .stPresets,#soundTest #stEQ label{display:flex;align-items:center;justify-content:space-between;gap:7px}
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
#soundTest .stControls button{font-size:17px}
#soundTest .stControls small{display:block;font:10px system-ui;letter-spacing:0}
#soundTest #stPlay{background:#e6c789;color:#111821;border-radius:50%;width:52px;height:52px;border:3px double #7a603a}
#soundTest #stEQ{border-block:1px solid #8a77494d;padding:10px 0;font-size:13px}
#stEQ summary{cursor:pointer}
#soundTest .stPresets{gap:1px}#soundTest .stPresets button{font-size:12px;padding:4px}
#soundTest #stTabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
#soundTest #stTabs button{font:600 clamp(11px,3.15vw,13px)/1.3 var(--serif,serif);border:1px solid #8b745247;padding:5px 0;letter-spacing:0;min-height:40px}
#soundTest #stTabs button[aria-pressed=true]{border-color:#d9b571;box-shadow:inset 0 -2px #d9b571;color:#ffe4a1}
#soundTest[data-album=menu] .stCover{background:linear-gradient(#080f1944,#080e19ab),var(--dais) center/cover}
#soundTest:is([data-album=story],[data-album=boss]) .stCover{background:linear-gradient(#080f1955,#080e19bd),var(--keyArt) 0 0/201% 201%}
#soundTest[data-album=boss] .stCover{background-position:right top}
#soundTest[data-album=ending] .stCover{background:linear-gradient(#080f1944,#080e19be),url("./victory/journey.webp") 100% 100%/201% 401%}
#soundTest #stList button:first-child{min-width:0}
#stWho{overflow-wrap:anywhere}

#soundTest #stSearch{width:100%;color:#f2e6cf;background:#070d1566;border:1px solid #977b5655;border-radius:2px;font-size:16px;margin:8px 0;padding:8px}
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
