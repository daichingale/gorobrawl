import {menuFeedback,feedbackMarkup} from './menu-feedback.mjs';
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
 return feedbackMarkup(html)
 .replace('</script></body>',()=>';'+uiSample+';('+installCues+')('+samples+');('+menuFeedback+')();</script></body>')
 .replace('select.value=String(i);closeArenaOnlinePicker();',"select.value=String(i);if(scene==='lobby')window.selectionCue?.('pick');closeArenaOnlinePicker();")
 .replace("d.botDraft.fighter=i;paintBotDraft();","if(d.botDraft.fighter!==i)window.selectionCue?.('pick');d.botDraft.fighter=i;paintBotDraft();")
 .replace("if(key!==readyKey){$('readyStrip')","if(key!==readyKey){if(key&&!readyKey&&onlineSeat>=0&&scene==='lobby')window.selectionCue?.('ready');$('readyStrip')")
}
function installCues(pcm){
 const buffers={},last={pick:-Infinity,ready:-Infinity,release:-Infinity};
 let playing=null;
 window.selectionCue=kind=>{
  const volume=typeof gameUI==='undefined'?65:gameUI.prefs.Se*(gameUI.prefs.Ui??65)/100;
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
