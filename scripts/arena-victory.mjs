// Stable fighter indices are shared by match snapshots and the roster.
function victoryId(id){
 if(id>=42)id=[9,17,12,16,4,2,15,8,0,4][id-42];
 return id
}
function victorySource(id){
 id=victoryId(id);
 return './victory/'+String(id).padStart(2,'0')+'.mp3'
}
// Keep the sound test and the random draw in sync. Each file is a 16-bar loop.
const resultLoops=[
 {key:'loworbit',title:'LOW ORBIT',style:'electro ダンス',bpm:160},
 {key:'sidestreet',title:'SIDE STREET',style:'house ハウス',bpm:152},
 {key:'bluehour',title:'BLUE HOUR',style:'wave シンセウェーブ',bpm:164},
 {key:'voltstep',title:'VOLT STEP',style:'electro エレクトロファンク',bpm:158},
 {key:'sparkline',title:'SPARKLINE',style:'electro リキッド ドラムンベース D&B',bpm:166}
];
function resultJoin(buf){
 // Find the jingle's decay, ignoring quiet padding on longer story cues.
 const data=buf.getChannelData(0),rate=buf.sampleRate;
 let i=data.length;
 while(i>data.length-2.5*rate&&i>0&&Math.abs(data[i-1])<.012)i--;
 return Math.max(0,i/rate-.45)
}
function victoryTheme(id,preview=false,trackUrl,follow=true){
 if(preview&&musicOdds.collection&&!musicOdds.collection.victory(id))return;
 if($('soundTest').open||!Number.isInteger(id)||!FIGHTERS[id])return;
 stopResultMusic();
 const volume=typeof gameUI==='undefined' ? .78 : gameUI.prefs.Victory/100;
 if(!volume||muted||(!preview&&!musicEnabled))return;
 const button=$('listenTheme');
 if(preview){button.textContent='■ 試聴を止める';button.dataset.active='yes'}
 const epoch=resultAudioEpoch;
 const active=()=>epoch===resultAudioEpoch;
 const done=()=>{if(active())stopResultMusic()};
 const url=trackUrl||victorySource(id);
 const pick=!preview&&follow?resultLoops[musicOdds.pick('result')].key:null;
 const next=pick?musicOdds.url(pick):null;
 const ctx=sound;
 // Reuse the same media element on devices without a running AudioContext.
 if(preview||!ctx||ctx.state!=='running'||(location.protocol==='file:'&&!url.startsWith('data:'))){
  try{
   const audio=new Audio(url);
   let timer;
   audio.volume=volume;audio.onerror=done;
   audio.onended=()=>{
    if(!active())return;
    if(!next||muted||!musicEnabled)return done();
    audio.onended=null;audio.loop=true;audio.src=next;audio.volume=0;
    timer=setInterval(()=>{
     const f=Math.min(1,audio.currentTime/1.1);
     audio.volume=volume*f;
     if(f===1)clearInterval(timer)
    },40);
    audio.play().catch(done)
   };
   const sync=()=>{if(document.hidden)audio.pause();else if(active())audio.play().catch(done)};
   resultAudioSource={sync,release:preview?null:function(){
    clearInterval(timer);audio.onended=audio.onerror=null;
    musicDirector.handoff({audio,result:true,key:audio.loop?pick:null,position:()=>audio.currentTime,stop:this.stop})
   },stop(){
    clearInterval(timer);audio.onended=audio.onerror=null;audio.pause();audio.removeAttribute('src')
   }};
   sync()
  }catch{done()}
  return
 }
 const controller=new AbortController(),bus=ctx.createGain(),sources=[];
 bus.connect(ctx.destination);
 let end=0,loopAt=Infinity;
 const sync=()=>{bus.gain.value=document.hidden?0:volume};
 resultAudioSource={sync,release(){
  controller.abort();
  if(!sources.length||ctx.state!=='running')return this.stop();
  const looping=ctx.currentTime>=loopAt;
  if(!looping&&sources[1])sources.pop().stop();
  for(const node of sources)node.onended=null;
  musicDirector.handoff({bus,result:true,key:looping?pick:null,end:looping?Infinity:end,
   position:()=>ctx.currentTime-loopAt,stop:this.stop})
 },stop(){
  controller.abort();
  for(const node of sources){node.onended=null;node.stop()}
  bus.disconnect()
 }};
 sync();
 async function load(path){
  if(musicDirector)return musicDirector.load(path,controller.signal);
  const res=await fetch(path,{signal:controller.signal});
  if(!res.ok)throw Error('victory');
  return ctx.decodeAudioData(await res.arrayBuffer())
 }
 function source(buf){
  const node=ctx.createBufferSource();node.buffer=buf;sources.push(node);return node
 }
 load(url).then(buf=>{
  if(!active())return;
  const jingle=source(buf),start=ctx.currentTime;
  end=start+buf.duration;
  jingle.connect(bus);jingle.start(start);
  if(!next){jingle.onended=done;return}
  // The jingle starts immediately. Only the selected loop is fetched.
  return load(next).then(music=>{
   if(!active())return;
   const loop=source(music),fade=ctx.createGain();
   const at=Math.max(ctx.currentTime,start+resultJoin(buf));
   loopAt=at;
   fade.gain.setValueAtTime(0,at);
   fade.gain.linearRampToValueAtTime(1,at+1.1);
   loop.loop=true;loop.connect(fade);fade.connect(bus);loop.start(at)
  }).catch(()=>{
   // An unavailable loop must never cut off a playing jingle.
   if(!active())return;
   if(ctx.currentTime>=start+buf.duration)done();else jingle.onended=done
  })
 }).catch(done)
}
function victoryFighter(m){
 if(!m||m.winner===-1||m.winner==null)return;
 if(m.rule!=='team')return m.players[m.winner];
 const local=m.players[m.seat];
 if(local?.team===m.winner)return local;
 // Same priorities as a stock match at time-out, with seat order as a stable tie-break.
 return m.players.filter(p=>p.team===m.winner).sort((a,b)=>b.lives-a.lives||a.damage-b.damage||a.i-b.i)[0]
}
function playResultMusic(){
 const hero=victoryFighter(match);
 if(hero)victoryTheme(hero.type)
}
function airGuide(i){
 const p=fighter(0,i,0,0,3);p.ground=false;
 const rows=[];
 for(const [d,name] of [['down','空下'],['side','空前'],['back','空後']]){
  const a=move(p,'attack',d,1);
  if(!a.meteor?.precise)continue;
  const first=a.start+a.meteor.offset+1;
  rows.push(name+' '+first+'〜'+(first+a.meteor.frames-1)+'F')
 }
 const [g,,bend]=airProfile(p);
 return (g>=.9?'速い着地':g<.7?'浮遊型':'緩やかな着地')+(bend?'・曲線ジャンプ':'')+'　／　メテオ　'+rows.join(' ・ ')
}
export function addVictory(h){
 const begin=h.indexOf('const RESULT_MUSIC_MP3='),end=h.indexOf('// Original 32 second battle music.',begin);
 if(begin<0||end<0)throw Error('victory audio markers');
 const old=h.slice(begin,end);
 const unlock=old.slice(old.indexOf('function unlockSound()'),old.indexOf('function stopResultMusic()')).replace('loadResultMusic()','');
 const reset=old.slice(old.indexOf('function resetResult()'),old.indexOf('function playResultMusic()')).replace('stopResultMusic()','stopResultMusic(true)');
 h=h.slice(0,begin)+`
 let musicDirector=null,syncMenuAudio=null;
 let resultFramePainted=false,resultShown=false,resultAudioSource=null,resultAudioEpoch=0;
 ${unlock}
 function stopResultMusic(transition=false){
  resultAudioEpoch++;
  const old=resultAudioSource;resultAudioSource=null;
  if(old){
   if(transition&&musicDirector&&old.release)old.release();
   else old.stop()
  }
  const b=$('listenTheme');b.dataset.active='';b.textContent=b.disabled?'勝利で解放':'♫ 勝利曲を聴く'
 }
 ${reset}
 ${victoryId}
 ${victorySource}
 const resultLoops=${JSON.stringify(resultLoops)};
 ${resultJoin}
 ${victoryTheme}
 document.addEventListener?.('visibilitychange',()=>resultAudioSource?.sync());
 ${victoryFighter}
 ${playResultMusic}
 ${airGuide}
 $('listenTheme').onclick=()=>{const b=$('listenTheme');if(b.dataset.active)stopResultMusic();else victoryTheme(+b.dataset.id,true)};
 $('arenaFighterDialog').addEventListener('close',()=>{if($('listenTheme').dataset.active)stopResultMusic()});
 document.addEventListener?.('pointerdown',()=>{if(!muted&&(!sound||sound.state!=='running'))unlockSound()},true);
 `+h.slice(end);
 return h.replace('id="fighterDetail" class="fighter-detail"','id="fighterDetail" class="fighter-detail"')
 .replace('<div id="fighterDetail"', '<div class="flightStrip"><span id="airStats"></span><button type="button" id="listenTheme">♫ 勝利曲を聴く</button></div><div id="fighterDetail"')
 .replace("$('arenaFighterTitle').textContent=brawlDisplayName(f);","$('listenTheme').dataset.id=i;if(musicOdds.collection){const b=$('listenTheme');b.disabled=!musicOdds.collection.victory(i);b.textContent=b.disabled?'勝利で解放':'♫ 勝利曲を聴く'}$('airStats').textContent=airGuide(i);$('arenaFighterTitle').textContent=brawlDisplayName(f);")
 .replace('musicEnabled=!musicEnabled;','musicEnabled=!musicEnabled;if(!musicEnabled)stopResultMusic();')
 .replace('<h3>操作ガイド</h3>','<h3>操作ガイド</h3><p>ジャンプと攻撃の同時押しで空中攻撃。降下中は下入力で急降下。オレンジの矢印が出る瞬間に相手を捉えるとメテオ。各技のタイミングはキャラ詳細で確認できます。</p>')
 .replace('</style>',`.flightStrip{display:flex;align-items:center;gap:10px;justify-content:space-between;margin:10px 0;color:#dfc590;font-size:12px;line-height:1.7}.flightStrip button#listenTheme{background:#101821;border:1px solid #b89963;color:#f6dda9;flex:none;padding:8px;font:13px Georgia,"Yu Mincho",serif;min-height:42px}.flightStrip #listenTheme[data-active=yes]{box-shadow:inset 0 0 17px #d8ad6444}@media(max-width:360px){.flightStrip{flex-wrap:wrap}}</style>`)
}
