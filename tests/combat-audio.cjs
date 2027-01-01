// Run against the generated game in its normal scope, with Web Audio nodes
// replaced by a recorder so the test works in CI without a sound device.
const {assert,context,vm,IDs,fs}=require('./arena-harness.cjs');
const cues=JSON.parse(fs.readFileSync('scripts/combat-cues.json'));
const starts=[],targets=[];
const param=()=>({value:1,setTargetAtTime(v){targets.push(v)},cancelScheduledValues(){}});
function node(){
 return {gain:param(),threshold:param(),ratio:param(),knee:param(),attack:param(),release:param(),playbackRate:param(),
  connect(to){return to},disconnect(){},start(t,offset,len){
   const key=Object.keys(cues).find(k=>cues[k][0]===offset&&cues[k][1]===len);
   assert(key);
   assert.equal(this.buffer.effort,/^(m[hnl]|f[hl])\d+$/.test(key),'Wrong audio file for '+key);
   if(key.startsWith('king'))assert([1,.76,.54].includes(this.playbackRate.value));starts.push(key)
  },stop(){}}
}
const device={currentTime:1,state:'running',destination:node(),createGain:node,createMediaElementSource:node,
 createBufferSource:node,createDynamicsCompressor:node,decodeAudioData(bytes,ok){ok({effort:bytes.effort,duration:cues.claw[0]+cues.claw[1]+.1})}};
context.fetch=async url=>({ok:true,arrayBuffer:async()=>({effort:url.includes('efforts.mp3')})});
context.device=device;
const run=code=>vm.runInContext(code,context);
(async()=>{
 await run('sound=device; muted=false; battleFx.warm()');
 const fx=run('battleFx');
 assert(fx.ready());assert(fx.trim('fang')<.5);assert.equal(fx.trim('frost-2'),1);assert.equal(fx.trim('iron-1'),1);
 const retired=context.retired=new EventTarget();
 let loads=0,errors=0;
 retired.src='/music/iron-1.mp3';retired.load=()=>loads++;
 const remove=retired.removeEventListener.bind(retired);
 retired.removeEventListener=(name,fn)=>{if(name==='error')errors++;remove(name,fn)};
 run('watchBattleTrack(retired,{})');
 fx.mix(retired,{name:'iron-1'});
 fx.haltMusic(false);
 assert.equal(errors,0);assert.equal(loads,0);
 fx.mix({src:'/music/iron-2.mp3'},{name:'iron-2'});
 assert.equal(errors,1);assert.equal(loads,1);assert.equal(retired.unwatchBattle,null);
 const p={i:0,type:0,x:200,damage:0,lives:3},m={frame:1,players:[p]};
 fx.frame(m);p.attack={kind:'heavy',t:7,start:9};fx.frame(m);fx.frame(m);
 assert.deepEqual(starts,['cleave','mh2']);assert(targets.includes(.89));
 fx.reset();starts.length=0;run('musicEnabled=false;gameUI.prefs.Voice=0');
 p.attack=null;fx.frame(m);p.damage=14;fx.frame(m);
 assert.equal(starts.length,1);assert(starts[0].startsWith('hurt'));
 run('gameUI.prefs.Se=0;gameUI.prefs.Voice=85');
 fx.reset();starts.length=0;
 for(const [id,call,layers=1] of [[36,'king2'],[37,'beast2'],[38,'king2',3],[36,'kingB1'],[39,'fh2'],[40,'crane1'],[41,'fh1',3]]){
  p.type=id;p.attack=null;fx.frame(m);p.attack={kind:'heavy',t:7,start:9};fx.frame(m);
  assert.deepEqual(starts,Array(layers).fill(call));fx.reset();starts.length=0
 }
 for(const [id,bank] of [[42,'mn'],[43,'ml'],[44,'mh'],[45,'beast'],[46,'fl'],[47,'ml'],[48,'fh'],[49,'fl']]){
  const heard=[];
  for(let j=0;j<4;j++){
   device.currentTime+=3;p.type=id;p.attack=null;fx.frame(m);p.attack={kind:'heavy',t:7,start:9};fx.frame(m);fx.frame(m);
   assert.equal(starts.length,1);assert(starts[0].startsWith(bank));
   assert.notEqual(heard.at(-1),starts[0]);heard.push(starts.pop());fx.reset()
  }
  assert.equal(new Set(heard).size,id===45?3:4)
 }
 p.type=0;p.attack=null;
 IDs.soundTest.open=true;await fx.preview(['king0','king7']);
 assert.deepEqual(starts,['king0']);IDs.soundTest.open=false;fx.stop();starts.length=0;
 const boss={x:600,hp:400,serial:0},s={kind:'story',chapter:1,frame:0,form:0,intro:84,players:[p],boss};
 fx.frame(s,true);fx.frame(s,true);assert.deepEqual(starts,['king0']);assert(targets.includes(.76));
 run('gameUI.prefs.Se=100');
 device.currentTime+=2;boss.serial++;boss.attack={type:'lance',age:1,len:19};
 fx.frame(s,true);fx.frame(s,true);assert.deepEqual(starts,['king0','steel1','king2']);
 s.form=1;s.intro=0;boss.serial++;boss.attack={type:'claw',age:1,len:33};
 for(const t of [1,3,12,12,23,24]){device.currentTime+=.2;boss.attack.age=t;fx.frame(s,true)}
 assert.equal(starts.filter(k=>k==='claw').length,3);
 s.form=2;s.intro=45;boss.attack=null;fx.frame(s,true);
 assert.equal(starts.at(-1),'kingNight');
 device.currentTime+=3;s.intro=0;boss.serial++;boss.attack={type:'void',t:30,age:0,len:47};
 fx.frame(s,true);fx.frame(s,true);assert.equal(starts.at(-1),'kingB3');
 device.currentTime+=.5;boss.attack.age=1;fx.frame(s,true);
 assert.equal(starts.at(-1),'boom1');
 device.currentTime+=3;
 assert.equal(starts.filter(k=>k==='kingB3').length,3);
 fx.frame(s,true);assert.equal(starts.filter(k=>k==='kingB3').length,3);
 boss.attack.age=38;fx.frame(s,true);assert.equal(starts.at(-1),'boom2');
 // Parallel shots fire one cue, including when a missed frame spans launch.
 device.currentTime+=2;boss.serial++;
 const cuesBefore=starts.length;
 boss.attack={type:'volley9',shots:[{kind:2,start:1,sx:300},{kind:2,start:1,sx:300},{kind:2,start:32,sx:300}]};
 for(const t of [2,2,31,34,34]){device.currentTime+=.2;boss.attack.age=t;fx.frame(s,true)}
 assert.deepEqual(starts.slice(cuesBefore),['boom2','boom2']);
 s.status='won';fx.frame(s,true);fx.frame(s,true);
 assert.equal(starts.at(-1),'king6');assert.equal(starts.filter(k=>k==='king6').length,3);
 const count=starts.length;run('muted=true');boss.serial++;fx.frame(s,true);
 assert.equal(starts.length,count);run('muted=false');IDs.soundTest.open=true;
 for(const key of Object.keys(cues)){assert.equal(await fx.preview([key]),'');assert.equal(starts.at(-1),key)}
 // The room server may start play after a mobile browser's user activation expires.
 IDs.soundTest.open=false;
 run("scene='game';mode='online';match={rule:'team',over:false};paused=false;musicEnabled=true");
 const blocked={src:'/music/iron-1.mp3',paused:true,play:async()=>{throw Error('blocked')}};
 let loops=0,stops=0;
 device.createBufferSource=()=>({...node(),start(){assert(this.loop);loops++},stop(){stops++}});
 fx.mix(blocked,{name:'iron-1'});
 await fx.startMusic(blocked);await fx.startMusic(blocked);
 assert.equal(loops,1);
 run('stopBattleMusic(true)');assert.equal(stops,1);
 for(const setup of ["scene='game';match={over:false};mode='cpu'","scene='expedition-game';match=null;expMusicStage=0"]){
  run(setup);await fx.startMusic(blocked);await fx.startMusic(blocked);
  run('stopBattleMusic(false)')
 }
 assert.equal(loops,3);assert.equal(stops,3);
 run("scene='game';match={over:false};expMusicStage=null");
 let finish;
 device.decodeAudioData=(_,ok)=>{finish=ok};
 const delayed=fx.startMusic(blocked);
 await new Promise(resolve=>setImmediate(resolve));
 await fx.startMusic(blocked);
 run('stopBattleMusic(true)');finish({});await delayed;
 assert.equal(loops,3,'A late decode must not start music after leaving');
 console.log('PASS Team music recovery after denied playback, no duplicate loops or late starts');
 console.log('PASS combat clips, voice/SE/mute isolation, music trim and duck, snapshot deduplication and six royal forms')
})().catch(e=>{console.error(e);process.exitCode=1});
