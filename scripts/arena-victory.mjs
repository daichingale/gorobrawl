// Stable fighter indices are shared by match snapshots and the roster.
function victorySource(id){
 return './victory/'+String(id).padStart(2,'0')+'.mp3'
}
function victoryTheme(id,preview=false,trackUrl){
 if(!Number.isInteger(id)||!FIGHTERS[id])return;
 stopResultMusic();
 const button=$('listenTheme');
 if(!preview&&(muted||!musicEnabled))return;
 if(preview){button.textContent='■ 試聴を止める';button.dataset.active='yes'}
 const epoch=resultAudioEpoch;
 const done=()=>{if(epoch===resultAudioEpoch)stopResultMusic()};
 const url=trackUrl||victorySource(id);
 // A user-initiated preview is independent of the battle BGM preference.
 if(preview||!sound||sound.state!=='running'||location.protocol==='file:'){
  try{
   const audio=new Audio(url);audio.volume=.78;audio.onended=done;audio.onerror=done;
   resultAudioSource={stop(){audio.pause();audio.removeAttribute('src')}};
   audio.play().catch(done)
  }catch{done()}
  return
 }
 fetch(url).then(res=>{if(!res.ok)throw Error('victory');return res.arrayBuffer()})
 .then(bytes=>sound.decodeAudioData(bytes)).then(buf=>{
  if(epoch!==resultAudioEpoch||!musicEnabled||muted)return;
  const source=sound.createBufferSource(),gain=sound.createGain();
  gain.gain.value=.78;source.buffer=buf;source.connect(gain);gain.connect(sound.destination);
  resultAudioSource=source;source.onended=done;source.start()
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
 const reset=old.slice(old.indexOf('function resetResult()'),old.indexOf('function playResultMusic()'));
 h=h.slice(0,begin)+`
 let resultFramePainted=false,resultShown=false,resultAudioSource=null,resultAudioEpoch=0;
 ${unlock}
 function stopResultMusic(){
  resultAudioEpoch++;
  if(resultAudioSource){try{resultAudioSource.stop()}catch{}resultAudioSource=null}
  const b=$('listenTheme');b.dataset.active='';b.textContent='♫ 勝利曲を聴く'
 }
 ${reset}
 ${victorySource}
 ${victoryTheme}
 ${victoryFighter}
 ${playResultMusic}
 ${airGuide}
 $('listenTheme').onclick=()=>{const b=$('listenTheme');if(b.dataset.active)stopResultMusic();else victoryTheme(+b.dataset.id,true)};
 $('arenaFighterDialog').addEventListener('close',()=>{if($('listenTheme').dataset.active)stopResultMusic()});
 document.addEventListener?.('pointerdown',()=>{if(!muted&&(!sound||sound.state!=='running'))unlockSound()},true);
 `+h.slice(end);
 return h.replace('id="fighterDetail" class="fighter-detail"','id="fighterDetail" class="fighter-detail"')
 .replace('<div id="fighterDetail"', '<div class="flightStrip"><span id="airStats"></span><button type="button" id="listenTheme">♫ 勝利曲を聴く</button></div><div id="fighterDetail"')
 .replace("$('arenaFighterTitle').textContent=brawlDisplayName(f);","$('listenTheme').dataset.id=i;$('airStats').textContent=airGuide(i);$('arenaFighterTitle').textContent=brawlDisplayName(f);")
 .replace('musicEnabled=!musicEnabled;','musicEnabled=!musicEnabled;if(!musicEnabled)stopResultMusic();')
 .replace('<h3>操作ガイド</h3>','<h3>操作ガイド</h3><p>ジャンプと攻撃の同時押しで空中攻撃。降下中は下入力で急降下。オレンジの矢印が出る瞬間に相手を捉えるとメテオ。各技のタイミングはキャラ詳細で確認できます。</p>')
 .replace('</style>',`.flightStrip{display:flex;align-items:center;gap:10px;justify-content:space-between;margin:10px 0;color:#dfc590;font-size:12px;line-height:1.7}.flightStrip button#listenTheme{background:#101821;border:1px solid #b89963;color:#f6dda9;flex:none;padding:8px;font:13px Georgia,"Yu Mincho",serif;min-height:42px}.flightStrip #listenTheme[data-active=yes]{box-shadow:inset 0 0 17px #d8ad6444}@media(max-width:360px){.flightStrip{flex-wrap:wrap}}</style>`)
}
