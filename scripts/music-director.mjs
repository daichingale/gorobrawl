// Runs inside each edition. The UI never waits for the music. Keep the previous
// deck audible until the next one can play, then schedule on the audio clock.
export function createMusicDirector(){
 const tempo={anthem:144,versus:120,vanguard:160,ignition:180,overdrive:150,starfall:174,rushlight:150,turnkey:140};
 for(const [key,,,,bpm] of musicOdds.additions)tempo[key]=bpm;
 Object.assign(tempo,{'sky-bay':135,'sky-neon':162,'sky-ice':122.4,'sky-lava':156,'sky-sakura':129.6,'sky-stars':149.76,'sky-eclipse':117});
 for(const song of resultLoops)tempo[song.key]=song.bpm;
 let live=null,pending=null,tail=null,deadline,resume=null;
 const running=()=>sound?.state==='running';
 const allowed=()=>!document.hidden&&!muted&&musicEnabled&&!$('soundTest').open&&!$('listenTheme').dataset.active;

 // decodeAudioData takes ownership of its input. Cache only compressed copies,
 // never PCM or data URLs already resident in offline builds.
 const cache=new Map(),limit=2*1024*1024;
 let size=0;
 async function load(path,signal){
  let bytes=cache.get(path);
  if(bytes){
   cache.delete(path);cache.set(path,bytes);
   return sound.decodeAudioData(bytes.slice(0))
  }
  const res=await fetch(path,{signal});
  if(!res.ok)throw Error('music');
  bytes=await res.arrayBuffer();
  const copy=!signal.aborted&&!path.startsWith('data:')&&bytes.byteLength<=limit?bytes.slice(0):null;
  const decoded=await sound.decodeAudioData(bytes);
  if(copy&&!signal.aborted&&!cache.has(path)){
   while(size+copy.byteLength>limit){
    const key=cache.keys().next().value;
    size-=cache.get(key).byteLength;cache.delete(key)
   }
   cache.set(path,copy);size+=copy.byteLength
  }
  return decoded
 }
 function cancel(){
  clearTimeout(deadline);
  pending?.stop();pending=null
 }
 function flush(){
  tail?.stop();tail=null
 }
 function retire(old,at,short=false){
  if(!old)return;
  flush();
  const bus=old.bus,ctx=sound;
  let timer;
  const stop=()=>{clearTimeout(timer);old.stop();if(tail?.stop===stop)tail=null};
  tail={stop};
  if(!bus||!running()){
   // Media-only playback. Keep the original element until its successor plays.
   if(!old.audio||old.audio.paused)return stop();
   const start=performance.now(),vol=old.audio.volume;
   const step=()=>{
    const f=(performance.now()-start)/150;
    if(f>=1)return stop();
    old.audio.volume=vol*(1-f);timer=setTimeout(step,16)
   };
   step();return
  }
  const now=ctx.currentTime;
  const beat=60/tempo[old.key],rhythm=old.result&&beat>0&&!short;
  const title=(old.key==='anthem'||old.key?.startsWith('sky-'))&&!short;
  // Remove the outgoing bass before the new downbeat. No feedback path:
  // each tap only repeats the last fragment and cannot build up on fast taps.
  const high=ctx.createBiquadFilter(),dry=ctx.createGain();
  high.type='highpass';high.Q.value=-3;
  high.frequency.setValueAtTime(22,now);
  high.frequency.exponentialRampToValueAtTime(rhythm?950:530,at+.025);
  bus.disconnect();bus.connect(high);high.connect(dry);dry.connect(ctx.destination);
  const end=at+(short ? .09 : rhythm ? .055 : title ? .19 : .14);
  dry.gain.setValueAtTime(1,now);
  dry.gain.linearRampToValueAtTime(.52,at);
  dry.gain.linearRampToValueAtTime(0,end);
  const taps=rhythm?[[beat/2,.23],[beat,.105]]:title?[[.047,.18],[.091,.12],[.157,.08]]:[];
  if(taps.length){
   const send=ctx.createGain(),low=ctx.createBiquadFilter();
   low.frequency.value=rhythm?3400:4700;
   send.gain.setValueAtTime(0,now);
   send.gain.linearRampToValueAtTime(1,at);
   send.gain.linearRampToValueAtTime(0,end);
   high.connect(send);send.connect(low);
   for(const [seconds,level] of taps){
    const delay=ctx.createDelay(1),amp=ctx.createGain();
    delay.delayTime.value=seconds;amp.gain.value=level;
    low.connect(delay);delay.connect(amp);amp.connect(ctx.destination);
    // Disconnect delayed output as well when muting mid-transition.
    old.outputs.push(amp)
   }
  }
  old.outputs.push(dry);
  timer=setTimeout(stop,1000*(end-now+(taps.at(-1)?.[0]||0)) + 50)
 }
 function joinTime(old){
  const now=sound.currentTime;
  if(!old?.bus)return now;
  const left=old.end-now;
  if(left>0&&left<.72)return now+Math.max(.035,left-.125);
  const beat=60/tempo[old.key];
  if(!beat)return now+.105;
  // Give the filter a small lead-in. The slowest exit is one beat away.
  const position=old.position();
  if(position<0)return now;
  return now+.065+beat-((Math.max(0,position)+.065)%beat)
 }
 function adopt(deck){
  deck.outputs=[];
  const dispose=deck.stop;
  deck.stop=()=>{for(const node of deck.outputs)node.disconnect();dispose()};
  live=deck
 }
 function leave(hard=false){
  cancel();
  if(hard)flush();
  const old=live;live=null;
  if(!old)return;
  if(hard){
   if(!old.result)resume={key:old.key,time:Math.max(0,old.position())};
   old.stop()
  }else{
   resume=null;
   retire(old,(sound?.currentTime||0)+.045,true)
  }
 }
 function handoff(deck){
  if(!allowed())return deck.stop();
  leave(true);adopt(deck);
  // A rematch has no menu to consume the result. Re-evaluate after the
  // synchronous scene change (including online return-to-lobby).
  queueMicrotask(()=>{if(live===deck)syncMenuAudio()})
 }
 function play(key,level){
  if(pending?.key===key&&!pending.interrupted()){pending.level=level;return}
  // Decoded loops deliberately keep their media element paused.
  if(live?.key===key&&live.interrupted?.())leave(true);
  cancel();
  if(live?.key===key){
   live.route?.();live.volume(level);return
  }
  live?.route?.();
  const ctx=sound,url=musicOdds.url(key),audio=new Audio();
  const offset=resume?.key===key?resume.time:0;
  resume=null;
  let bus,delay,node,controller,origin,mediaSource;
  const deck=pending={key,audio,level,
   interrupted:()=>!node&&!controller&&audio.paused,
   stalled:()=>!node&&!controller&&!audio.currentTime,
   position:()=>node?ctx.currentTime-origin:audio.currentTime-(delay?.delayTime.value||0),
   volume(v){this.level=v;if(bus)bus.gain.value=v;else audio.volume=v},
   stop(){
    controller?.abort();audio.onplaying=audio.onerror=audio.onloadedmetadata=null;
    mediaSource?.disconnect();delay?.disconnect();
    audio.pause();audio.removeAttribute('src');audio.load?.();
    if(node){node.stop();node.disconnect()}
    bus?.disconnect()
   }
  };
  function route(){
   if(bus||!running()||location.protocol==='file:'||!sound.createMediaElementSource)return;
   try{
    const output=sound.createGain(),line=sound.createDelay(1);
    mediaSource=sound.createMediaElementSource(audio);
    mediaSource.connect(line);
    line.connect(output);output.connect(sound.destination);
    bus=deck.bus=output;delay=line;audio.volume=1;
    bus.gain.value=live===deck?deck.level:0
   }catch{} // Native playback still works without MediaElementSource.
  }
  deck.route=route;
  function ready(){
   if(pending!==deck)return;
   if(!allowed())return leave(true);
   clearTimeout(deadline);
   audio.onplaying=null;
   route();live?.route?.(); // Unlock an already-playing title on the first gesture.
   // A second click can arrive while the intermediate song is still
   // inside its delay line. Skip it without cutting the first song's tail.
   if(live&&!live.result&&live.position()<0){live.stop();live=null}
   const at=bus&&running()?joinTime(live):0;
   if(node){origin=at-offset;node.start(at,offset)}
   else if(delay&&live){
    const lead=key==='haven' ? .31 : ['turnkey','rushlight','kickoff','hyperdrive'].includes(key) ? 0 : .025;
    delay.delayTime.value=Math.min(.9,Math.max(0,at-sound.currentTime+audio.currentTime-offset-lead))
   }
   deck.volume(deck.level);
   retire(live,at||((sound?.currentTime||0)+.045));
   pending=null;adopt(deck)
  }
  function failed(){
   if(pending===deck){cancel();if(live?.result)leave()}
   else if(live===deck)leave(true)
  }
  async function blocked(){
   if(pending!==deck)return;
   if(!running()||!bus||!ctx||audio.error)return failed();
   // No fresh activation on a remote room event. Fall back to the unlocked
   // Web Audio context only when the browser refuses streaming playback.
   try{
    controller=new AbortController();
    const buffer=await load(url,controller.signal);
    if(pending!==deck)return;
    node=ctx.createBufferSource();node.buffer=buffer;node.loop=true;node.connect(bus);ready()
   }catch{failed()}
  }
  if(/^https?:/.test(url))audio.crossOrigin='anonymous';
  audio.loop=true;audio.volume=live?0:level;audio.src=url;
  if(offset)audio.onloadedmetadata=()=>{audio.currentTime=audio.duration?offset%audio.duration:offset};
  route();audio.onplaying=ready;audio.onerror=failed;
  // Bound the lifetime of an old result on a stalled connection.
  if(live?.result)deadline=setTimeout(()=>{if(pending===deck&&live?.result){retire(live,(sound?.currentTime||0)+.05);live=null}},1800);
  audio.play().catch(blocked)
 }
 // Let the fight's final hit and the victory cue take the foreground.
 function finishBattle(audio,bus,stop){
  if(!allowed()||!running()||!bus)return false;
  retire({audio,bus,stop,outputs:[]},sound.currentTime+.095);
  return true
 }
 // A native player may accept play() but never start its clock. Do not
 // restart an audible stream or interrupt the Web Audio fallback.
 function discardStalled(key){
  if(pending?.key===key&&pending.stalled())cancel();
  if(live?.key===key&&live.stalled?.())leave(true)
 }
 return {play,leave,handoff,load,finishBattle,discardStalled}
}
