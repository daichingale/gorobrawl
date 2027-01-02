import fs from 'node:fs';
import {createHash} from 'node:crypto';

const clips=JSON.parse(fs.readFileSync(new URL('./combat-cues.json',import.meta.url)));
const mp3=fs.readFileSync(new URL('../public/audio/combat.mp3',import.meta.url));
const revision=createHash('sha256').update(mp3).update(fs.readFileSync(new URL('../public/audio/efforts.mp3',import.meta.url))).digest('hex').slice(0,12);

// The browser observes the rendered match, including remote snapshots. Never
// emit sound from a simulated CPU match, a replay portrait or the room worker.
function createMixer(url,cues){
 // Never fall back to the dialogue at the old combat.mp3 offsets.
 const effort=/^(?:m[hnl]|f[hl])\d+$/;
 let efforts,fetching,retry=0;
 function warmEfforts(){
  if(efforts||fetching||Date.now()<retry)return fetching;
  fetching=fetch(url.replace('combat.mp3','efforts.mp3')).then(r=>{
   if(!r.ok)throw Error('efforts');return r.arrayBuffer()
  }).then(bytes=>new Promise((ok,fail)=>sound.decodeAudioData(bytes,ok,fail)))
   .then(buffer=>{
    if(buffer.duration<cues.fl5[0]+cues.fl5[1])throw Error('short efforts');
    efforts=buffer
   }).catch(()=>{retry=Date.now()+4000}).finally(()=>{fetching=null});
  return fetching
 }
 let crane,extra,birdRetry=0;
 function warmBird(){
  if(crane||extra||Date.now()<birdRetry)return extra;
  extra=fetch(url.replace('combat.mp3','white-crane.mp3')).then(r=>{
   if(!r.ok)throw Error('bird');return r.arrayBuffer()
  }).then(bytes=>new Promise((ok,fail)=>sound.decodeAudioData(bytes,ok,fail)))
   .then(buffer=>{crane=buffer}).catch(()=>{birdRetry=Date.now()+4000}).finally(()=>{extra=null});
  return extra
 }
 const active=new Set(),recent=new Map(),rotation=new Map();
 const prefs=()=>typeof gameUI==='undefined'?{Se:100,Voice:85,Bgm:65}:gameUI.prefs;
 let data,loading,bus,voiceEnd=0,lastActor='',sequence=0,previous=new Map(),lastFrame=-1,lastMode='',royal=null;
 let music,mediaNode,stem,duck,attempt=0,speaking;
 const test=$('soundTest');
 // Stage files are mastered together at -23 LUFS. Only older boss scores need attenuation.
 function trim(name){
  const level=name==='fang'?-15.6:name==='throne'?-16.3:null;
  return level?10**((-22.5-level)/20):1
 }
 // Removing src alone leaves an idle decoder and its media element alive.
 // Only release retired tracks. Pause/resume must keep the playback position.
 function releaseTrack(audio,node){
  audio.unwatchBattle?.();node?.disconnect();
  audio.pause?.();audio.removeAttribute?.('src');audio.load?.()
 }
 function mix(a,track){
  const name=track?.fallback?'':track?.theme?.split('/').pop().split('.')[0]||track?.name||'';
  const opening=typeof match!=='undefined'&&match?.s&&scene==='game'&&!match.over&&!match.course&&match.s.mode!=='training'&&match.count!=null;
  const lift=opening?Math.min(1,Math.max(0,(match.frame-16)/36)):1;
  const gain=prefs().Bgm/100*trim(name)*(.58+.42*lift);
  if(music!==a){
   if(music)releaseTrack(music,mediaNode);
   stem?.disconnect();duck?.disconnect();mediaNode=stem=duck=null;music=a;
   // Cross-origin streams without CORS have to stay on native playback.
   if(sound?.createMediaElementSource&&(!/^https?:/.test(a.src)||new URL(a.src).origin===location.origin)){
    try{
     const g=sound.createGain(),d=sound.createGain();
     g.connect(d).connect(sound.destination);
     mediaNode=sound.createMediaElementSource(a);mediaNode.connect(g);stem=g;duck=d;
     g.gain.value=gain
    }catch{}
   }
  }
  if(stem){
   if(stem.gain.value!==gain)stem.gain.value=gain
  }else a.volume=Math.min(1,gain);
 }
 // A room starts from a socket message, outside the original ready tap.
 // If media playback is blocked, use the already unlocked effects context
 // and the same gain/duck path. Invalidate late decodes on pause or exit.
 let loop=null,decoding=null,generation=0;
 function haltMusic(reset=false){
  generation++;decoding=null;
  if(reset&&music&&battleMusic===music&&(!music.paused||loop)&&musicDirector){
   const audio=music,node=mediaNode,source=loop,input=stem,output=duck;
   if(musicDirector.finishBattle(audio,output,()=>{
    releaseTrack(audio,node);
    if(source){source.stop();source.disconnect()}
    input.disconnect();output.disconnect()
   })){
    battleMusic=music=mediaNode=stem=duck=loop=null;return
   }
  }
  if(loop){loop.stop();loop.disconnect();loop=null}
 }
 function canRecover(){
  return !muted&&musicEnabled&&prefs().Bgm>0&&!document.hidden&&!test.open&&
   (scene==='game'&&match&&!match.over&&!paused||scene==='expedition-game'&&expMusicStage!==null)
 }
 async function startMusic(a){
  if(loop||decoding===a)return;
  const token=++generation;
  try{await a.play();return}catch{}
  if(token!==generation||music!==a||!a.paused||!stem||!canRecover())return;
  try{
   decoding=a;
   const response=await fetch(a.src);
   if(!response.ok)return;
   const bytes=await response.arrayBuffer();
   const buffer=await new Promise((ok,fail)=>sound.decodeAudioData(bytes,ok,fail));
   if(token!==generation||music!==a||!a.paused||!canRecover())return;
   const src=sound.createBufferSource();
   src.buffer=buffer;src.loop=true;src.playbackRate.value=a.playbackRate||1;src.connect(stem);src.start(0);loop=src
  }catch{} // Another touch can retry media playback.
  finally{if(token===generation)decoding=null}
 }
 function warm(){
  if(!sound?.decodeAudioData||muted||typeof fetch!=='function')return;
  warmBird();warmEfforts();
  if(data||loading||Date.now()<attempt)return loading;
  attempt=Date.now()+4000;
  loading=fetch(url).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()})
   .then(bytes=>new Promise((ok,fail)=>sound.decodeAudioData(bytes,ok,fail)))
   .then(buffer=>{
    if(buffer.duration<cues.claw[0]+cues.claw[1]-.03)throw Error('short audio');
    const compressor=sound.createDynamicsCompressor();
    compressor.threshold.value=-9;compressor.ratio.value=8;compressor.knee.value=6;
    compressor.attack.value=.002;compressor.release.value=.14;
    compressor.connect(sound.destination);bus=compressor;data=buffer
   }).catch(()=>{}).finally(()=>{loading=null})
  return loading
 }
 function stop(){
  sequence++;
  for(const s of active)try{s.stop()}catch{}
  active.clear();recent.clear();voiceEnd=0;lastActor='';
  if(duck){duck.gain.cancelScheduledValues(sound.currentTime);duck.gain.setTargetAtTime(1,sound.currentTime,.03)}
 }
 function next(list,scope='battle'){
  const key=scope+':'+list[0]+':'+list.length,n=rotation.get(key)||0;
  rotation.set(key,(n+1)%list.length);return list[n]
 }
 function play(key,x=480,level=1,rate=1,actor='',preview=false){
  if(!data||muted||document.hidden||(!preview&&test.open)||!cues[key])return false;
  const t=sound.currentTime,vol=(actor?prefs().Voice:prefs().Se)/100;
  if(!vol||active.size>=10||(!preview&&!actor&&(active.size>=8||t-(recent.get(key)??-1)<.065)))return false;
  if(actor&&!preview&&key!=='king6'&&t<voiceEnd&&!(actor==='king'&&lastActor!=='king'))return false;
  if(key.startsWith('crane')&&!crane)key=key==='crane0'?'beast0':'beast2';
  const buffer=effort.test(key)?efforts:key.startsWith('crane')?crane:data;
  if(!buffer)return false;
  const [start,length]=cues[key],source=sound.createBufferSource(),amp=sound.createGain();
  source.buffer=buffer;source.playbackRate.value=rate;
  const deep=actor==='abyssPlayer'||actor==='king'&&royal?.form===2;
  const layers=deep?[[.76,.027,.44],[.54,.068,.3]]:
   actor==='seraph'?[[1.17,.026,.36],[.79,.068,.39]]:null;
  if(layers)level*=.78;
  amp.gain.value=vol*level*(preview?1:1/Math.sqrt(1+active.size*.26));
  let tail=source.connect(amp);
  // Give the final form more chest resonance without changing speech timing.
  if(deep&&key.startsWith('king')&&sound.createBiquadFilter){
   const body=sound.createBiquadFilter();
   body.type='lowshelf';body.frequency.value=190;body.gain.value=2.8;
   tail=tail.connect(body)
  }
  if(sound.createStereoPanner){
   const pan=sound.createStereoPanner();pan.pan.value=Math.max(-.32,Math.min(.32,(x-480)/1580))||0;
   tail=tail.connect(pan)
  }
  tail.connect(bus);active.add(source);recent.set(key,t);
  source.onended=()=>{active.delete(source);tail.disconnect();source.disconnect()};
  source.start(t,start,length);
  if(actor){
   for(const s of speaking||[])if(active.delete(s))try{s.stop()}catch{}
   speaking=[source];
   // Independent offsets and pitches keep the consonants in front of the choir.
   for(const [scale,delay,gain] of layers||[]){
    if(active.size>=10)break;
    const copy=sound.createBufferSource(),level=sound.createGain();
    copy.buffer=source.buffer;copy.playbackRate.value=rate*scale;
    level.gain.value=gain*amp.gain.value;
    copy.connect(level).connect(bus);active.add(copy);speaking.push(copy);
    copy.onended=()=>{active.delete(copy);copy.disconnect();level.disconnect()};
    copy.start(t+delay,start,length)
   }
   lastActor=actor;voiceEnd=t+length/rate+(actor==='king'?.06:.38);
   if(duck&&!preview){
    duck.gain.cancelScheduledValues(t);
    duck.gain.setTargetAtTime(key==='roar'?.42:actor==='king'?.76:.89,t,.025);
    duck.gain.setTargetAtTime(1,t+length/rate,.14)
   }
  }
  return true
 }
 const voices='mh fh ml mn ml fh beast ml fh mn fh mn mh mn ml mh beast fh fh ml mn mn beast fh ml fh mh beast beast mn ml mn fh mech mh beast - - - fh - fh mn ml mh beast fl ml fh fl'.split(' ');
 const edged=new Set([0,2,6,8,9,12,15,17,21,24,25,27,31,42,43,44,45,46,47,50,51]);
 function cry(id,x,damage,big){
  if(id===36||id===38){
   const actor=id===38?'abyssPlayer':'kingPlayer';
   const lines=damage?['kingB4','kingB5']:big?['king2','kingB1','kingB0']:['king1','kingB0','king1','king3'];
   play(next(lines,actor),x,.88,1,actor);return
  }
  if(id===37){
   play(damage?'beast1':big?next(['beast2','beast4']):next(['beast0','beast3']),x,.96,.89,'lion');return
  }
  if(id===40){play(big&&!damage?'crane1':'crane0',x,.95,damage?.85:1,'crane');return}
  const bank=voices[id]||'mn';
  if(bank==='mech'){play(damage?'mech3':'mech4',x,.66);return}
  if(bank==='beast'){
   play('beast'+(damage?1:big?next([2,0,4],'beast'):0),x,.92,.82+(id%4)*.07,bank);return
  }
  // Advance only on audible hits. A repeated snapshot, muted voice or another
  // fighter's active shout must not consume a take from this voice's cycle.
  const actor=id===41?'seraph':id===39?'weaver':bank;
  const scope=actor+(damage?':hurt':big?':heavy':':short');
  const cycle=damage?[3,4]:big?[2,1,5,0]:[0,1];
  const n=rotation.get(scope)||0;
  let j=n;
  if(cycle[j]===rotation.get('heard:'+bank))j=(j+1)%cycle.length;
  const i=cycle[j];
  const rate=id>=42?[.98,.93,1.04,1,.97,1.06,1,1.08,1.09,.92][id-42]:1+(id%5-2)*.023;
  if(play(bank+i,x,damage?.66:.78,rate,actor)){
   rotation.set(scope,(j+1)%cycle.length);rotation.set('heard:'+bank,i)
  }
 }
 function fighter(p,key,id){
  const x=p.x,a=p.attack,old=previous.get(key),strike=a&&a.t>=Math.max(0,(a.start||0)-(a.projectile?0:2));
  const now={id,t:a?.t,kind:a?.kind,strike:!!strike,damage:p.damage,lives:p.lives,parry:p.parryLock,
   block:p.blockLag,blast:p.blastFX,fuse:p.fuse,grab:!!p.hold,jumps:p.jumps,form:p.form};
  previous.set(key,now);
  if(!old||old.id!==id)return;
  if(p.lives<old.lives){play('break',x,1.12);cry(id,x,true,true);return}
  if(p.dead||p.down)return;
  if(p.blastFX>(old.blast||0))play('boom0',x);
  if(p.fuse&&!old.fuse)play('mech0',x,.67);
  if(p.hold&&!old.grab)play('fist3',x,.68);
  if(p.form!==old.form&&p.form==='beast')play('beast3',x,.88,.85,'beast');
  if(p.parryLock>(old.parry||0))play('parry',x,.92);
  else if(p.blockLag>(old.block||0))play('mech1',x,.65,1.35);
  if(p.damage>old.damage){
   const delta=p.damage-old.damage,big=delta>=10;
   play(big?next(['hurt4','hurt5','fist5']):next(['punch','hurt0','hurt2','fist3']),x,big?1.16:.84,big?.94:1.05);
   if(big||delta>=5&&next([true,false,false]))cry(id,x,true,big)
  }
  if(!strike||old.strike&&a.t>=old.t&&a.kind===old.kind)return;
  const big=a.kind==='heavy',skill=a.kind==='special',blade=edged.has(id),mech=id===33;
  let name=a.projectile?(mech?'mech2':id===7?'canon':next(['gun0','gun1','gun2'])):
   mech?next(['mech1','mech3','mech0']):blade?(big?'cleave':id===25||id===27?'claw':next(['steel0','steel1','steel3','steel2'])):
   big?'fist5':next(['fist1','fist0','fist2']);
  if(id===39)name=a.needle?'steel4':big?'cleave':'steel1';
  if(id===40)name=a.ward?'parry':a.plume?'steel4':'claw';
  if(id===41)name=a.solar?'boom2':a.mound?'break':a.eclipseRing?'mech2':'boom0';
  if(id===36)name=a.projectile?'steel4':big?'cleave':'steel1';
  if(id===37)name=a.projectile?'boom0':a.radial?'boom1':'claw';
  if(id===38&&skill)name=a.mound?'break':a.dropSlam?'boom2':'punch';
  if(id===45)name=a.projectile?'steel4':'claw';
  if(id===48&&a.projectile)name='steel0';
  if(id===49)name=a.ward?'parry':big?'boom2':'steel4';
  if(a.kind==='grab')name='fist1';
  if(['trap','set','build','mirror'].includes(a.action))name='mech0';
  if(a.beam)name='canon';
  play(name,x,big||skill?.88:.59,1+(a.air?.05:0)-(big?.08:0));
  if(big||a.edict||a.rite||a.action==='roar'||skill&&next([true,false]))cry(id,x,false,big||!!a.edict||a.action==='roar')
 }
 function boss(s){
  const b=s.boss,a=b.attack,x=b.x,king=s.kind==='story'&&s.chapter===1&&!b.loom;
  if(!royal||royal.form!==s.form){
   royal={form:s.form,hp:b.hp,damage:b.damage,serial:-1,intro:false,won:false};
  }
  if(s.kind==='raid'){
   if(loop&&music?.playbackRate&&loop.playbackRate.value!==music.playbackRate)loop.playbackRate.value=music.playbackRate;
   if(!royal.roared&&s.frame-b.roarAt<35&&!s.tower){
    royal.roared=play('roar',x,1.13,[1,1.32,.87,.72][s.form],'king')
   }
   if(s.tower&&!royal.cracked&&s.tower.tick>=48&&s.tower.tick<90){
    royal.cracked=play('boom2',480,1.14,.8)
   }
  }
  if(b.loom&&!royal.intro&&data){
   royal.intro=true;cry(39+s.form,x,false,true)
  }
  if(king&&!royal.intro&&data){
   royal.intro=true;
   if(s.intro||!b.serial){
    if(!s.form)play(next(['king0','king7']),x,1.18,1,'king');
    else if(s.form===1)play('roar',x,.84,1.16,'king');
    else play('kingNight',x,1,1,'king')
   }
  }
  if(b.hp<royal.hp||b.damage>royal.damage){
   play(next(['hurt1','hurt3','punch']),x,.83);
   if(b.stagger&&!royal.stagger&&king&&s.status!=='won')play(s.form===1?'beast1':next(['kingB4','kingB5']),x,1,s.form===1?.88:1,'king')
  }
  royal.hp=b.hp;royal.damage=b.damage;royal.stagger=b.stagger;
  if(king&&s.status==='won'&&!royal.won){royal.won=true;play('king6',x,1.23,1,'king')}
  if(s.status==='won')return;
  // Start the long line during the tell so "here" lands with the collapse.
  // Remember the serial across repeated render frames and skip the release call.
  if(king&&a?.type==='void'&&!a.age&&a.t<=30&&royal.warned!==b.serial){
   if(play('kingB3',x,1,1,'king'))royal.warned=b.serial
  }
  if(a?.type==='sever'&&a.t>0&&a.t<=12&&royal.signal!==b.serial){
   royal.signal=b.serial;play('steel4',480,1,1.4)
  }
  if(!a||!a.age)return;
  // Cross thresholds instead of checking equality. A remote snapshot or a
  // dropped frame can skip one or more of the active ticks.
  const type=a.type,fresh=royal.serial!==b.serial,age=fresh?0:royal.age;
  royal.age=a.age;royal.serial=b.serial;
  const crossed=t=>age<t&&a.age>=t;
  if(s.kind==='raid'){
   if((type==='descent'||type==='vault')&&crossed(30))play('fist5',a.x,1.08,.79);
   if(type==='comet'&&crossed(37))play('steel4',a.x,.7,1.3);
   if((type==='storm'||type==='zenith')&&crossed(type==='storm'?28:52))play('boom2',a.x,.9,.89)
  }
  if(type==='sever'||type==='singularity'){
   if(fresh){play('boom2',480,1.1,type==='sever'?.85:.54);if(type==='sever')play('steel3',480,1,1.17)}
   if(type==='singularity'&&crossed(65))play('break',480,.8,.65);
   return
  }
  if(a.shots){
   // Many parallel lanes share a single cue. Keep hit-stop frames silent.
   const cue=a.shots.find(s=>crossed(s.start));
   if(cue){
    const sound=['boom0','steel4','boom2','steel3',null,'steel1','mech4','break','fist5','boom1','boom2'][cue.kind];
    play(sound,cue.sx,.83,cue.kind===2?.75:1+cue.wave*.04)
   }
   return
  }
  if(type==='claw'&&(crossed(11)||crossed(22)))play('claw',x,.76,a.age>=22?.83:1.13);
  if(type==='dive'&&crossed(.73*a.len))play('fist5',x,1.1,.87);
  if(type==='void'&&crossed(.78*a.len))play('boom2',a.x,1.12,.92);
  if(type==='verdict'&&(crossed(6)||crossed(12)))play('steel3',a.x,.68,1.12);
  if(type==='bound'&&(crossed(.5*a.len)||crossed(.97*a.len)))play('fist4',x,.87);
  if(type==='returnBlade'&&crossed(.56*a.len))play('steel0',x,.76,1.3);
  if(type==='fall'&&crossed(.92*a.len))play('boom0',a.x,.82);
  if(!fresh)return;
  const hit={cleave:'cleave',charge:'roar',quake:'fist5',vault:'beast0',caldera:'boom2',
   shower:'steel3',scissor:'steel2',comet:'steel4',halo:'mech4',zenith:'break',
   gaze:'gun3',rifts:'break',storm:'mech4',descent:'claw',toll:'boom1',
   thread:'steel3',stitch:'steel1',shears:'cleave',plume:'steel4',glide:'steel0',shuttle:'steel2',eclipse:'boom1',spindle:'mech4',hourglass:'boom2',lance:'steel1',rise:'cleave',returnBlade:'steel4',verdict:'break',slash:'steel2',
   claw:'claw',howl:'boom1',ember:'boom0',bound:'fist5',palm:'punch',thorn:'break',orbit:'boom1',
   void:'boom1',wave:'boom1',torrent:'gun3',wheel:'steel4',fall:'mech4',pounce:'claw',dive:'fist1',rush:'fist1'};
  play(hit[type]||'fist4',x,.95,.94);
  if(b.loom){cry(39+s.form,x,false,['shears','shuttle','hourglass'].includes(type));return}
  if(!king){if(type==='pounce')play('beast0',x,.8,.83,'beast');return}
  if(royal.warned===b.serial)return;
  // Leave occasional swings to the weapon and reserve words for signature moves.
  if(s.form!==1&&['rush','slash','wheel','wave','fall','dive','pounce','torrent'].includes(type)){
   if(!next(['swing',null,'swing']))return;
   play(next(['king1','kingB0','king2','king3']),x,.97,1,'king');
   return
  }
  const line={lance:'king2',rise:'kingB1',returnBlade:'kingB2',verdict:'king4',
   howl:'beast4',ember:'beast3',claw:'beast0',bound:'beast2',palm:'king1',thorn:'kingB2',orbit:'kingEnough',void:'kingB3'};
  const key=s.form===1?(line[type]?.startsWith('beast')?line[type]:'beast0'):line[type]||next(['king1','kingB0','king3']);
  play(key,x,1,s.form===1?.85:1,'king')
 }
 function frame(s,exp=false){
  if(!s||!sound||muted||document.hidden||test.open||!exp&&paused)return;
  const m=s.duel||s,mode=exp?s.kind+':'+s.encounter+':'+s.form:'battle';
  if(mode!==lastMode||m.frame<lastFrame){previous.clear();royal=null;lastMode=mode;stop()}
  lastFrame=m.frame;
  if(exp&&!s.duel)boss(s);
  for(const p of m.players){
   const key=p.id??p.i,id=p.type??p.fighter;
   fighter(p,key,id);
   if(p.twin)fighter(p.twin,'twin'+key,id)
  }
 }
 async function preview(list){
  stop();const token=sequence;
  if(muted)return '音声をONにすると試聴できます。';
  unlockSound();await warm();
  if(token!==sequence||!test.open)return '';
  if(!data)return '音源を読み込めませんでした。';
  const [raw,voice]=next(list,'preview').split('@');
  if(raw.startsWith('crane'))await warmBird();
  if(effort.test(raw))await warmEfforts();
  if(token!==sequence||!test.open)return '';
  if(effort.test(raw)&&!efforts)return '音源を読み込めませんでした。';
  const key=raw,actor=voice||(effort.test(key)||/^(king|beast|roar|crane)/.test(key)?'preview':'');
  return play(key,480,key==='king0'||key==='king7'?1.18:key==='king6'?1.23:1,1,actor,true)?'':(actor?'ボイス':'効果音')+'の音量を確認してください。'
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {warm,stop,mix,frame,preview,trim,haltMusic,startMusic,trap(x){
  if(!data)return false;
  if(typeof cupSimulating==='undefined'||!cupSimulating)play('boom0',x);
  return true
 },reset(){stop();royal=null;previous.clear()},ready:()=>!!data}
}

export function combatAudio(html,ness=false){
 const base=ness?'https://gorobrawl.trombonedaidai.workers.dev':'';
 const url=base+'/audio/combat.mp3?v='+revision;
 function patch(marker,replace){
  if(html.split(marker).length!==2)throw Error('Combat audio hook: '+marker);
  html=html.replace(marker,()=>replace)
 }
 patch('function unlockSound(){','const battleFx=('+createMixer+')('+JSON.stringify(url)+','+JSON.stringify(clips)+');\nfunction unlockSound(){');
 patch("if(sound.state!=='running')sound.resume().catch(()=>{});","if(sound.state!=='running')sound.resume().catch(()=>{});battleFx.warm();");
 patch('state=s;finished=false;acc=0;last=0;', 'state=s;finished=false;acc=0;last=0;battleFx.reset();');
 patch('function stopSong(){expMusicStage=null;', 'function stopSong(){if(scene!=="expedition-game"||state?.status==="running")battleFx.stop();expMusicStage=null;');
 patch('function draw(m,c,steady=false){',"function draw(m,c,steady=false){if(scene==='game'&&m===match)battleFx.frame(m);");
 patch('const s=state;if(!s)return;\n  const b=s.boss,a=b.attack','const s=state;if(!s)return;battleFx.frame(s,true);\n  const b=s.boss,a=b.attack');
 patch('function stopBattleMusic(reset=false){','function stopBattleMusic(reset=false){battleFx.haltMusic(reset);if(muted||paused&&scene==="game"||reset&&scene!=="expedition-game")battleFx.stop();');
 patch("tone(120,.18,'triangle',.06)", "battleFx.trap(t.x)||tone(120,.18,'triangle',.06)");
 patch('function tone(freq,dur=.08,type=\'triangle\',vol=.04){',"function tone(freq,dur=.08,type='triangle',vol=.04){if(battleFx.ready()&&![380,410,660,120].includes(freq))return;");
 html=html.replace('if(battleMusic)battleMusic.volume=gameUI.prefs.Bgm/100;','');
 patch('battlePlayAttempted=true;try{battleMusic.play()?.catch(()=>{})}catch{}',
  'battlePlayAttempted=true;battleFx.startMusic(battleMusic)');
 // Movement buttons suppress click events. Recover an interrupted mobile
 // context on a real touch, including when the first play request was denied.
 patch("document.addEventListener('click',unlockSound,{capture:true});",`document.addEventListener('click',unlockSound,{capture:true});
 document.addEventListener('touchend',()=>{
  if(muted||document.hidden||$('soundTest').open)return;
  if(scene==='game'?(!match||match.over||paused):(scene!=='expedition-game'||expMusicStage===null))return;
  if(sound?.state!=='running'||!battleFx.ready())unlockSound();
  if(battleMusic?.paused)syncBattleMusic(true)
 },{capture:true,passive:true});`);
 patch("if(!battleMusic.paused)return;","battleFx.mix(battleMusic,battleTrack);if(!battleMusic.paused)return;");
 patch('a.loop=true;a.volume='+(ness?'.65':'gameUI.prefs.Bgm/100')+";a.preload='auto';","a.loop=true;a.preload='auto';");
 return html
}
