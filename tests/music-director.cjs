// Drive the director in the shipped page's lexical scope. No browser or speakers.
const {context,vm,assert,IDs}=require('./arena-harness.cjs');
const run=s=>vm.runInContext(s,context);
const flush=()=>new Promise(r=>setImmediate(r));
const media=[],timers=new Map(),delays=[],buffers=[],requests=[];
function param(){
 return {value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}
}
function node(){
 return {gain:param(),frequency:param(),Q:param(),delayTime:param(),
  connect(n){return n},disconnect(){this.off=true},start(time){this.at=time},stop(){this.stopped=true}}
}
const ctx={currentTime:5,state:'running',destination:{},createGain:node,createBiquadFilter:node,
 createMediaElementSource:node,createDelay(){const d=node();delays.push(d.delayTime);return d},
 createBufferSource(){const b=node();buffers.push(b);return b},
 async decodeAudioData(){return {duration:4,sampleRate:1000,getChannelData:()=>new Float32Array(4000).fill(.1)}}};
Object.assign(context,{device:ctx,queueMicrotask,AbortController,
 setTimeout(fn,ms){timers.set(fn,ms);return fn},clearTimeout(fn){timers.delete(fn)},
 fetch:async path=>{requests.push(path);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(500000)}},
 Audio:class {
  constructor(){media.push(this);this.currentTime=0}
  play(){this.paused=false;return Promise.resolve()}
  pause(){this.paused=true}
  removeAttribute(){}
 }});
const expire=()=>{for(const fn of [...timers.keys()])fn()};
(async()=>{
 const {createMusicDirector}=await import('../scripts/music-director.mjs');
 const mix=run('sound=device;muted=false;musicEnabled=true;syncMenuAudio=()=>{};musicDirector=('+createMusicDirector+')()');
 mix.play('anthem',.5);media[0].onplaying();media[0].currentTime=1;
 mix.play('versus',.4);mix.play('versus',.4);
 assert.equal(media.length,2);assert(!media[0].paused);
 media[1].onplaying();
 assert(!media[0].paused,'keep title alive through the delayed downbeat');
 assert(Math.abs(delays[1].value-.225)<.001);
 assert.deepEqual(delays.slice(-3).map(x=>x.value),[.047,.091,.157]);
 expire();assert(media[0].paused&&!media[1].paused);
 mix.play('haven',.3);const late=media[2].onplaying;
 mix.play('versus',.4);late();assert(media[2].paused&&!media[1].paused);
 mix.leave(true);assert(media[1].paused);
 for(const [i,{bpm}] of run('resultLoops').entries()){
  run("musicOdds.set('result',resultLoops.map((_,j)=>+(j==="+i+")));victoryTheme(0)");
  await flush();
  const loop=buffers.at(-1);assert(loop.loop);
  ctx.currentTime=loop.at+.11;
  run('resetResult()');await flush();
  mix.play('ignition',.38);assert(!loop.stopped);
  media.at(-1).onplaying();
  assert(!loop.stopped);
  assert.deepEqual(delays.slice(-2).map(x=>x.value),[30/bpm,60/bpm]);
  mix.leave(true);assert(loop.stopped&&media.at(-1).paused);assert.equal(timers.size,0)
 }
 assert.equal(requests.filter(x=>x.endsWith('/00.mp3')).length,1);
 // Return before a scheduled loop starts: cancel that loop, keep the jingle.
 run('victoryTheme(0)');await flush();
 const [jingle,future]=buffers.slice(-2);
 run('resetResult()');await flush();
 assert(future.stopped&&!jingle.stopped);
 mix.play('turnkey',.3);
 IDs.soundTest.open=true;media.at(-1).onplaying();
 assert(jingle.stopped&&media.every(a=>a.paused));assert.equal(timers.size,0);
 IDs.soundTest.open=false;
 for(const [key,bpm] of [['kickoff',156],['hyperdrive',150],['hotstick',156],['spinup',160]]){
  mix.play(key,.4);media.at(-1).onplaying();media.at(-1).currentTime=.11;
  mix.play('versus',.4);media.at(-1).onplaying();
  assert(Math.abs(delays.at(-1).value-(60/bpm-.11-.025))<.001,key);
  mix.leave(true)
 }
 mix.play('anthem',.4);
 const stalled=media.at(-1);stalled.pause();mix.play('anthem',.4);
 assert.notEqual(media.at(-1),stalled);
 const interrupted=media.at(-1);interrupted.onplaying();interrupted.currentTime=3.25;interrupted.pause();
 mix.play('anthem',.4);
 const retry=media.at(-1);assert.notEqual(retry,interrupted);
 retry.onloadedmetadata();assert.equal(retry.currentTime,3.25);retry.onplaying();mix.leave(true);
 console.log('PASS music timing, delayed media, rapid navigation, five tempo exits, compressed reuse and immediate silence')
})().catch(e=>{console.error(e);process.exitCode=1})
