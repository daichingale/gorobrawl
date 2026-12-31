// Exercise the shipped victory chain without relying on wall-clock audio timing.
const {assert,context,vm,IDs,fs}=require('./arena-harness.cjs');
const run=code=>vm.runInContext(code,context);
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const played=[],ramps=[],requests=[];
const clip={duration:5,sampleRate:1000,getChannelData:()=>new Float32Array(5000).fill(.2,0,4500)};
context.AbortController=AbortController;
context.Math=Object.create(Math);
context.fetch=async(path,{signal})=>{
 requests.push({path,signal});
 return {ok:true,arrayBuffer:async()=>path}
};
context.device={
 state:'running',currentTime:2,destination:{},
 decodeAudioData:async()=>clip,
 createGain:()=>({connect(){},disconnect(){},gain:{
  setValueAtTime(v,t){ramps.push([v,t])},linearRampToValueAtTime(v,t){ramps.push([v,t])}
 }}),
 createBufferSource:()=>({connect(){},start(at){this.at=at;played.push(this)},stop(){this.stopped=true}})
};
(async()=>{
 run('sound=device;muted=false;musicEnabled=true;gameUI.prefs.Victory=60');
 const pool=['loworbit','sidestreet','bluehour','voltstep','sparkline'];
 for(let i=0;i<pool.length;i++){
  const track=pool[i];
  assert(fs.statSync('public/arena/victory/'+track+'.mp3').size>0);
  context.Math.random=()=>(i+.5)/pool.length;
  run(i===2?"victoryTheme(4,false,'./victory/clear.mp3')":
   'match={winner:0,players:[{type:'+i+'}]};playResultMusic()');
  await flush();
  assert.deepEqual(requests.map(r=>r.path),['./victory/'+['00','01','clear','03','04'][i]+'.mp3','./victory/'+track+'.mp3']);
  assert.equal(played.length,2);
  assert(!played[0].loop&&played[1].loop);
  assert.equal(played[1].at,6.05);
  assert.deepEqual(ramps,[[0,6.05],[1,7.15]]);
  run('resetResult()');
  assert(played.every(a=>a.stopped));
  played.length=ramps.length=requests.length=0
 }
 run("victoryTheme(0,false,'./victory/challenger.mp3',false)");
 await flush();assert.equal(played.length,1);played[0].onended();
 assert.equal(run('resultAudioSource'),null);
 run('muted=true;victoryTheme(0);muted=false;musicEnabled=false;victoryTheme(1);musicEnabled=true');
 assert.equal(requests.length,1);
 let release;
 context.device.decodeAudioData=async path=>path.endsWith('02.mp3')?clip:new Promise(r=>{release=r});
 run('victoryTheme(2)');await flush();
 run('stopResultMusic()');assert(requests.at(-1).signal.aborted);
 release(clip);await flush();assert.equal(played.length,2);
 const media=[];
 context.Audio=class{
  constructor(src){this.src=src;media.push(this)}
  play(){return Promise.resolve()}pause(){this.paused=true}removeAttribute(){}
 };
 context.setInterval=setInterval;context.clearInterval=clearInterval;
 run('victoryTheme(3,true)');media[0].onended();
 assert(!media[0].loop&&!IDs.listenTheme.dataset.active);
 run("musicOdds.set('result',[0,0,5,0,0]);sound=null;victoryTheme(4)");media[1].onended();
 assert(media[1].loop&&media[1].src.endsWith('/bluehour.mp3'));
 run('stopResultMusic()');assert(media[1].paused);
 console.log('PASS five result loops, story, gain timing, resets, late decoding, mute, preview and media fallback')
})().catch(e=>{console.error(e);process.exitCode=1});
