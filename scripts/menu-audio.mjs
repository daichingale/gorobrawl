// Independent local preferences for the menu and each stage (including variants
// which share an audio bank). No selection is sent to the room or saved as a song.
function makeMusicOdds(){
 const key='brawl.musicOdds.1.'+(globalThis.location?.pathname||'');
 const menu=['versus','flamenco','taiko','nocturne','rally','veil'];
 let saved={};
 try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data&&typeof data==='object'&&!Array.isArray(data))saved=data
 }catch{}
 function weights(scene){
  const count=scene==='menu'?menu.length:(STAGE_MUSIC_BANK[STAGES[scene]?.base??scene]?.length||3),values=saved[scene];
  if(Array.isArray(values)&&values.length<=count&&values.some(Boolean)&&
     values.every(v=>Number.isInteger(v)&&v>=0&&v<=20))return values.concat(Array(count-values.length).fill(values.some(v=>v===0)?0:5));
  return Array(count).fill(5)
 }
 function set(scene,values){
  saved[scene]=values.slice();
  try{localStorage.setItem(key,JSON.stringify(saved));return true}catch{return false}
 }
 function pick(scene,roll=Math.random()){
  const values=weights(scene),total=values.reduce((a,b)=>a+b,0);
  let target=(Number.isFinite(roll)?Math.min(.999999999999,Math.max(0,roll)):0)*total;
  for(let i=0;i<values.length;i++)if((target-=values[i])<0)return i;
  return 0
 }
 return {menu,weights,set,pick}
}

// Run in the game's lexical scope so all editions use the same master mute.
function installMenuAudio(base){
 if(typeof HTMLAudioElement==='undefined'||!document.body?.querySelectorAll)return;
 const mobile=/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1;
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
 const key='brawl.output.'+location.pathname;
 const test=$('soundTest'),toggle=$('audio'),bars=[];
 let mode='auto',current='',away=false,screen='',choice='';
 try{if(localStorage.getItem(key)==='off')mode='off'}catch{}
 // Leave the ringer decision to iOS. No audio probes or inferred switch state.
 function session(type){
  try{
   if(!navigator.audioSession||!('type' in navigator.audioSession))return false;
   navigator.audioSession.type=type;
   return navigator.audioSession.type===type
  }catch{return false}
 }
 const music=new Audio();
 music.loop=true;
 function sync(){
  const level=typeof gameUI==='undefined' ? .65 : gameUI.prefs.Bgm/100;
  const next=scene==='lobby'?'lobby':scene==='menu'?(!$('arenaTitle').hidden?'title':!$('menu').hidden?'menu':''):'';
  // Resuming a hidden tab, a sound test or a muted menu must not reroll.
  if(next!==screen){
   screen=next;
   choice=!next?'':next==='title'?'anthem':musicOdds.menu[musicOdds.pick('menu')]
  }
  const track=choice;
  const allowed=track&&!away&&!document.hidden&&!muted&&musicEnabled&&level&&!test.open&&!$('listenTheme')?.dataset.active;
  if(!allowed||current!==track)music.pause();
  if(!allowed)return;
  if(track!==current){current=track;music.src=(chapterCatalog[track]?chapterAudio:base)+track+'.mp3'}
  music.volume=level*.55;
  if(music.paused)music.play().catch(()=>{}) // Retry on the next user gesture.
 }
 function apply(next,initial=false){
  mode=next;
  if(!initial)try{localStorage.setItem(key,mode==='off'?'off':'auto')}catch{}
  const accepted=session(mode==='on'?'playback':'ambient');
  muted=mode==='off'||(mode==='auto'&&mobile&&!(apple&&accepted));
  for(const bar of bars){
   bar.firstChild.textContent=mode==='auto'&&muted?'音声 自動消音':'♪ 音声';
   for(const button of bar.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.value===mode))
  }
  toggle.textContent=muted?'音 OFF':mode==='auto'?'音 自動':'音 ON';
  toggle.setAttribute('aria-label','音声切替・現在'+toggle.textContent);
  if(muted){stopResultMusic();stopBattleMusic(false)}
  else if(!initial){unlockSound();syncBattleMusic(true)}
  if(test.open)test.dispatchEvent(new Event('outputchange'));
  sync()
 }
 function controls(anchor,where){
  const row=document.createElement('div');row.className='outputMode';
  row.setAttribute('role','group');row.setAttribute('aria-label','音声設定');
  row.append(document.createElement('span'));
  for(const [value,label,hint] of [['auto','自動','端末の消音に従う（非対応のスマホでは消音）'],['off','OFF','音声を切る'],['on','ON','消音中も再生（今回のみ）']]){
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
 apply(mode,true);
 const observer=new MutationObserver(sync);
 for(const node of [$('arenaTitle'),$('menu'),$('onlineLobby'),$('game'),$('expedition'),$('expSetup'),test,$('listenTheme')]){
  if(node)observer.observe(node,{attributes:true,attributeFilter:['hidden','open','data-active']})
 }
 document.addEventListener('click',sync);
 document.addEventListener('keydown',sync);
 document.addEventListener('input',()=>queueMicrotask(sync));
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>{away=true;sync()});
 window.addEventListener('pageshow',()=>{away=false;sync()})
}
import catalog from './chapter-audio.json' with {type:'json'};
export function menuAudio(html,ness){
 const origin=ness?'https://gorobrawl.trombonedaidai.workers.dev':'';
 const extra=[
  ['citadel-4','citadel-5'],['ashen-4'],['moon-4','moon-5'],['iron-4','iron-5'],['frost-4','frost-5'],['violet-4','violet-5']
 ];
 const chapterBanks=[
  ['sakura-1','sakura-2'],['colosseum-1','colosseum-2'],['ocean-1','ocean-2'],
  ['clock-1'],['sky-1'],['lava-1'],['city-1'],['crown'],['acorn'],['candy'],['lagoon'],['dream']
 ];
 for(const name of [...extra,...chapterBanks].flat())if(!catalog[name])throw Error('Unknown track '+name);
 const setup='const chapterAudio='+JSON.stringify(origin+'/audio/chapter/')+',chapterCatalog='+JSON.stringify(catalog)+';\n';
 html=html.replace('const W=960,H=540,dt=1/60;',m=>setup+m)
  .replace('const STAGE_MUSIC_INLINE=',m=>JSON.stringify(extra)+'.forEach((names,i)=>STAGE_MUSIC_BANK[i].push(...names));'+JSON.stringify(chapterBanks)+'.forEach((names,i)=>STAGE_MUSIC_BANK[11+i]=names);'+m)
  .replace('function battleMusicSource(track){',m=>m+"if(!track.fallback&&!track.theme&&chapterCatalog[track.name])return chapterAudio+track.name+'.mp3';");

 const base=html.match(/url:'([^']*victory\/)anthem\.mp3'/)?.[1];
 if(!base)throw Error('Missing title track');
 const prior='const index=Math.min(2,Math.max(0,Math.floor((Number.isFinite(roll)?roll:0)*3)));';
 const hook='function selectBattleTrack(stage,roll=Math.random()){';
 if(!html.includes(prior)||!html.includes(hook))throw Error('Missing stage music hook');
 return html.replace(hook,()=> 'const musicOdds=('+makeMusicOdds+')();\n'+hook+'const sourceStage=stage;')
 .replace(prior,"const index=musicOdds.pick(sourceStage,roll);")
 .replace('!preview&&(muted||!musicEnabled)','muted||(!preview&&!musicEnabled)')
 .replace('</head>',`<style>
body .outputMode{display:flex;align-items:center;justify-content:flex-end;gap:3px;grid-column:1/-1;margin:6px 0 10px;color:#eed9ad;font:12px system-ui}
#arenaTitle .outputMode{justify-content:flex-start;margin:10px 0 0;grid-column:-2/-1}
.outputMode span{margin-right:7px}
body :is(#menu,#arenaTitle,#onlineLobby,#soundTest) .outputMode button{display:block;width:auto;min-width:49px;min-height:34px;margin:0;padding:4px 8px;border:1px solid #bfa67869;border-radius:3px;background:#0b101ad9;color:#f6ebd6;font:600 12px system-ui;letter-spacing:.04em}
body :is(#menu,#arenaTitle,#onlineLobby,#soundTest) .outputMode button[aria-pressed=true]{background:#e6cd99;color:#161720;border-color:#fff0c3}
</style></head>`)
 .replace('</script></body>',()=>';('+installMenuAudio+')('+JSON.stringify(base)+');</script></body>')
}
