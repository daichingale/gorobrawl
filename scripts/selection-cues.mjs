import fs from 'node:fs';

// Tiny mono samples are available on the first gesture, even on the Ness
// media proxy. Strip the WAV container at build time, not on the audio thread.
export function sample(name){
 const wav=fs.readFileSync(new URL('../assets/ui/'+name+'.wav',import.meta.url));
 const data=wav.indexOf('data'),fmt=wav.indexOf('fmt ')+8;
 if(data<0||fmt<8||wav.readUInt16LE(fmt)!==1||wav.readUInt16LE(fmt+2)!==1||
   wav.readUInt32LE(fmt+4)!==24000||wav.readUInt16LE(fmt+14)!==16)throw Error('Expected mono PCM16 at 24 kHz');
 return wav.subarray(data+8,data+8+wav.readUInt32LE(data+4)).toString('base64')
}
export function selectionCues(html){
 const samples=JSON.stringify({pick:sample('lock'),ready:sample('ready'),release:sample('release')});
 return html.replace('</head>',()=>'<style>'+feedbackStyle+'</style></head>')
 .replace('</script></body>',()=>';'+uiSample+';('+installCues+')('+samples+');('+menuFeedback+')();</script></body>')
 .replace('select.value=String(i);closeArenaOnlinePicker();',"select.value=String(i);if(scene==='lobby')window.selectionCue?.('pick');closeArenaOnlinePicker();")
 .replace("d.botDraft.fighter=i;paintBotDraft();","if(d.botDraft.fighter!==i)window.selectionCue?.('pick');d.botDraft.fighter=i;paintBotDraft();")
 .replace("if(key!==readyKey){$('readyStrip')","if(key!==readyKey){if(key&&!readyKey&&onlineSeat>=0&&scene==='lobby')window.selectionCue?.('ready');$('readyStrip')")
}
function installCues(pcm){
 const buffers={},last={pick:-Infinity,ready:-Infinity,release:-Infinity};
 let playing=null;
 window.selectionCue=kind=>{
  const volume=typeof gameUI==='undefined'?100:gameUI.prefs.Se;
  if(typeof document==='undefined'||document.hidden||muted||!volume||!['menu','lobby'].includes(scene))return;
  const now=globalThis.performance?.now()??Date.now();
  if(now-last[kind]<(kind==='ready'?900:85))return;
  try{
   unlockSound();
   if(!sound?.createBufferSource)return;
   if(!buffers[kind]){
    buffers[kind]=uiSample(pcm[kind])
   }
   const at=sound.currentTime+(kind==='ready'?Math.max(0,125-(now-last.pick))/1000:0);
   if(playing){
    const {source,gain}=playing;
    gain.gain.setTargetAtTime(0,at,.006);source.stop(at+.025)
   }
   const source=sound.createBufferSource(),gain=sound.createGain();
   source.buffer=buffers[kind];
   gain.gain.value=({pick:.54,ready:.31,release:.23})[kind]*Math.min(1,volume/100);
   source.connect(gain).connect(sound.destination);
   source.onended=()=>{source.disconnect();gain.disconnect();if(playing?.source===source)playing=null};
   source.start(at);last[kind]=now;playing={source,gain}
  }catch{} // Audio availability must never prevent choosing a fighter.
 }
}

function uiSample(pcm){
 const raw=atob(pcm),b=sound.createBuffer(1,raw.length/2,24000),out=b.getChannelData(0);
 for(let i=0;i<out.length;i++){
  const word=raw.charCodeAt(2*i)|(raw.charCodeAt(2*i+1)<<8);
  out[i]=(word<<16>>16)/32768
 }
 return b
}

// Feedback is limited to menu actions. The existing fighter lock, release
// and ready samples keep their own channel and timing.
function menuFeedback(){
 if(!document.addEventListener||!document.querySelector)return;
 const actions='.fighter-info,.colorButton,#arenaOnlineFighterInfo,#expHeroInfo,#outfitGrid button,#artViews button,#moveGuide summary,.edit-match,.finish-rules,.board-tabs>button:not(#quickStart),.arena-online-pick,#cpuApply,#cupSteps button';
 let previous=-Infinity;
 function ping(confirm){
  const volume=typeof gameUI==='undefined'?100:gameUI.prefs.Se;
  if(muted||!volume||document.hidden||!['menu','lobby','expedition-menu'].includes(scene))return;
  const now=performance.now();
  if(now-previous<75)return;
  try{
   if(!sound||sound.state!=='running')unlockSound();
   if(!sound?.createOscillator)return;
   previous=now;
   const t=sound.currentTime,level=Math.min(1,volume/100);
   // A short upward glassy chirp with a much quieter, inharmonic tail.
   for(const [delay,from,to,peak,end] of [[0,720,1510,.065,.105],[.026,2130,2540,.018,.158]]){
    const osc=sound.createOscillator(),gain=sound.createGain(),start=t+delay;
    const pitch=confirm?1.16:1;
    osc.frequency.setValueAtTime(from*pitch,start);
    osc.frequency.exponentialRampToValueAtTime(to*pitch,start+.039);
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(peak*level,start+.006);
    gain.gain.exponentialRampToValueAtTime(.00001,start+end);
    osc.connect(gain).connect(sound.destination);
    osc.onended=()=>{osc.disconnect();gain.disconnect()};
    osc.start(start);osc.stop(start+end+.005)
   }
  }catch{} // The menu remains usable without an audio context.
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.(actions);
  if(!b||b.disabled||e.defaultPrevented)return;
  ping(!!b.closest('#outfitGrid'));
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
   b.animate?.([{boxShadow:'inset 0 0 0 2px #fff1bf, inset 0 0 18px #ffd07977'},{boxShadow:'inset 0 0 0 0 #ffd07900'}],{duration:185,easing:'ease-out'})
 },true)
}

const feedbackStyle=`
:is(.side-actions button,.colorButton,#arenaOnlineFighterInfo,#expHeroInfo,#outfitGrid button,#artViews button,#moveGuide summary,.board-tabs button,.arena-online-pick,.finish-rules){
 touch-action:manipulation;-webkit-tap-highlight-color:#ffdd9455
}
:is(.side-actions button,.colorButton,#arenaOnlineFighterInfo,#expHeroInfo,#outfitGrid button,#artViews button,#moveGuide summary,.board-tabs button,.arena-online-pick,.finish-rules):not(:disabled):active{
 filter:brightness(1.45);outline:1px solid #ffdfa1;outline-offset:-2px
}
@media(prefers-reduced-motion:no-preference){
 :is(#outfitDialog,#arenaFighterDialog,#arenaOnlinePicker)[open]::before{
  content:'';position:absolute;top:0;left:0;width:100%;height:3px;pointer-events:none;z-index:6;
  background:linear-gradient(90deg,transparent,#f4c476 30%,#fffcea,#f4c476 70%,transparent);
  box-shadow:0 2px 12px #ffd97e80;animation:choiceGlint .34s ease-out both
 }
 @keyframes choiceGlint{0%{transform:scaleX(.08);opacity:1}48%{opacity:1}100%{transform:scaleX(1);opacity:0}}
}
`;
