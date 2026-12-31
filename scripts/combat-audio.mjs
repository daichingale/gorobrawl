import fs from 'node:fs';
import {createHash} from 'node:crypto';

const clips=JSON.parse(fs.readFileSync(new URL('./combat-cues.json',import.meta.url)));
const mp3=fs.readFileSync(new URL('../public/audio/combat.mp3',import.meta.url));
const revision=createHash('sha256').update(mp3).digest('hex').slice(0,12);

// The browser observes the rendered match, including remote snapshots. Never
// emit sound from a simulated CPU match, a replay portrait or the room worker.
function createMixer(url,cues){
 let crane,extra;
 function warmBird(){
  if(crane||extra)return extra;
  extra=fetch(url.replace('combat.mp3','white-crane.mp3')).then(r=>{
   if(!r.ok)throw Error('bird');return r.arrayBuffer()
  }).then(bytes=>new Promise((ok,fail)=>sound.decodeAudioData(bytes,ok,fail)))
   .then(buffer=>{crane=buffer}).catch(()=>{}).finally(()=>{extra=null});
  return extra
 }
 const active=new Set(),recent=new Map(),rotation=new Map();
 const prefs=()=>typeof gameUI==='undefined'?{Se:100,Voice:85,Bgm:65}:gameUI.prefs;
 let data,loading,bus,voiceEnd=0,lastActor='',sequence=0,previous=new Map(),lastFrame=-1,lastMode='',royal=null;
 let music,stem,duck,attempt=0,speaking;
 const test=$('soundTest');
 // Integrated track loudness in LUFS. Leave peak headroom on the quietest tracks.
 const integrated={citadel:[-25.3,-23,-25.8],ashen:[-25.3,-25.2,-22.4],moon:[-19.3,-18.6,-20],
  iron:[-28.7,-23.4,-20],frost:[-28.8,-29.5,-23.8],violet:[-18.7,-25.5,-19.3],fang:[-15.6],throne:[-16.3]};
 function trim(name){
  const [key,n]=name.split('-'),level=integrated[key]?.[(+n||1)-1];
  return level?Math.min(2.15,10**((-22.5-level)/20)):1
 }
 function mix(a,track){
  const name=track?.fallback?'':track?.theme?.split('/').pop().split('.')[0]||track?.name||'';
  const gain=prefs().Bgm/100*trim(name);
  if(music!==a){
   stem?.disconnect();duck?.disconnect();stem=duck=null;music=a;
   // Cross-origin streams without CORS have to stay on native playback.
   if(sound?.createMediaElementSource&&(!/^https?:/.test(a.src)||new URL(a.src).origin===location.origin)){
    try{
     const g=sound.createGain(),d=sound.createGain();
     g.connect(d).connect(sound.destination);
     sound.createMediaElementSource(a).connect(g);stem=g;duck=d;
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
 function haltMusic(){
  generation++;decoding=null;
  if(loop){loop.stop();loop.disconnect();loop=null}
 }
 async function startMusic(a){
  if(loop||decoding===a)return;
  const token=++generation;
  try{await a.play();return}catch{}
  if(token!==generation||music!==a||!a.paused||!stem||!match?.rule||scene!=='game')return;
  try{
   decoding=a;
   const response=await fetch(a.src);
   if(!response.ok)return;
   const bytes=await response.arrayBuffer();
   const buffer=await new Promise((ok,fail)=>sound.decodeAudioData(bytes,ok,fail));
   if(token!==generation||music!==a||!a.paused||muted||!musicEnabled||paused||document.hidden||test.open||scene!=='game'||!match?.rule||match.over)return;
   const src=sound.createBufferSource();
   src.buffer=buffer;src.loop=true;src.connect(stem);src.start(0);loop=src
  }catch{} // Another touch can retry media playback.
  finally{if(token===generation)decoding=null}
 }
 function warm(){
  if(!sound?.decodeAudioData||muted||typeof fetch!=='function')return;
  warmBird();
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
 const extras=new Map();
 function loadCue(id){
  if(!extras.has(id)){
   const pending=fetch(chapterAudio+id+'.mp3').then(r=>{
    if(!r.ok)throw Error('Missing cue');return r.arrayBuffer()
   }).then(bytes=>new Promise((ok,fail)=>sound.decodeAudioData(bytes,ok,fail)))
    .catch(()=>{extras.delete(id);return null});
   extras.set(id,pending)
  }
  return extras.get(id)
 }
 async function cue(id,level=.42,preview=false){
  if(!sound||muted||document.hidden||(!preview&&test.open)||!chapterCatalog[id]||typeof fetch!=='function')return;
  const song=chapterCatalog[id][1]==='jingles',token=sequence,t=sound.currentTime;
  if(!preview&&t-(recent.get(id)??-5)<(song?2:.13))return;
  recent.set(id,t);
  const buffer=await loadCue(id);
  if(!buffer||token!==sequence||muted||document.hidden||!!test.open!==preview||active.size>=7)return;
  if(!preview&&sound.currentTime-t>(song?.65:.24))return;
  const vol=song?(musicEnabled?prefs().Bgm:0):prefs().Se;
  if(!vol)return;
  const src=sound.createBufferSource(),g=sound.createGain();
  src.buffer=buffer;g.gain.value=level*vol/100;
  src.connect(g).connect(bus||sound.destination);active.add(src);
  src.onended=()=>{active.delete(src);src.disconnect();g.disconnect()};src.start(0)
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
  const [start,length]=cues[key],source=sound.createBufferSource(),amp=sound.createGain();
  source.buffer=key.startsWith('crane')?crane:data;source.playbackRate.value=rate;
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
    duck.gain.setTargetAtTime(actor==='king'?.76:.89,t,.025);
    duck.gain.setTargetAtTime(1,t+length/rate,.14)
   }
  }
  return true
 }
 const voices='mh fh ml mn ml fh beast ml fh mn fh mn mh mn ml mh beast fh fh ml mn mn beast fh ml fh mh beast beast mn ml mn fh mech mh beast'.split(' ');
 const edged=new Set([0,2,6,8,9,12,15,17,21,24,25,27,31]);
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
  if(id===39||id===41){
   play(damage?(big?'fh4':'fh3'):big?'fh2':next(['fh1','fh0'],'aurelia'),x,.92,1,id===41?'seraph':'weaver');return
  }
  const bank=voices[id]||'mn';
  if(bank==='mech'){play(damage?'mech3':'mech4',x,.66);return}
  const i=bank==='beast'?(damage?1:big?2:0):damage?(big?4:3):big?2:next([0,1]);
  play(bank+i,x,.92,bank==='beast'?.82+(id%4)*.07:1+(id%5-2)*.023,bank)
 }
 function fighter(p,key,id){
  const x=p.x,a=p.attack,old=previous.get(key),strike=a&&a.t>=Math.max(0,(a.start||0)-(a.projectile?0:2));
  const now={id,t:a?.t,kind:a?.kind,strike:!!strike,damage:p.damage,lives:p.lives,parry:p.parryLock,
   block:p.blockLag,blast:p.blastFX,fuse:p.fuse,grab:!!p.hold,jumps:p.jumps,form:p.form,ground:p.ground,vy:p.vy,ledge:!!p.ledge,
   guard:p.guard,shield:p.shield,dead:p.dead,dodge:p.dodge,wall:p.wallKickLock,charge:p.powerMeter,score:p.score,cut:p.jumpCut};
  previous.set(key,now);
  if(!old||old.id!==id)return;
  if(p.lives<old.lives){if(p.lives===1&&old.lives===2)cue('last',.25);play('break',x,1.12);cry(id,x,true,true);return}
  if(p.dead||p.down)return;
  if(old.dead)cue('spawn',.35);
  else if(p.wallKickLock>(old.wall||0))cue('wall',.25);
  else if(p.ledge&&!old.ledge)cue('ledge',.24);
  else if(p.jumpCut>(old.cut||0)&&p.vy<0)cue(old.ground?'leap':'double',.16);
  else if(p.ground&&!old.ground&&old.vy>3)cue(old.vy>13?'slam':'land',.18);
  if(p.guard&&!old.guard)cue('shield',.19);
  if(p.dodge>(old.dodge||0))cue('dodge',.22);
  if(old.shield>0&&p.shield<=0&&p.stun>30)cue('shatter',.56);
  if(old.charge<100&&p.powerMeter>=100)cue('full',.24);
  if(p.score>old.score&&match?.rule==='coins')cue('coin',.24);
  if(p.damage>old.damage&&p.vy>10&&old.vy<=0)cue('meteor',.28);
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
  if(a.warp||a.action==='blink')cue('teleport',.28);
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
  if(a&&!a.age&&a.t<=18&&royal.tell!==b.serial){royal.tell=b.serial;cue('warning',.18)}
  if(!a||!a.age)return;
  // Cross thresholds instead of checking equality. A remote snapshot or a
  // dropped frame can skip one or more of the active ticks.
  const type=a.type,fresh=royal.serial!==b.serial,age=fresh?0:royal.age;
  royal.age=a.age;royal.serial=b.serial;
  const crossed=t=>age<t&&a.age>=t;
  if(type==='claw'&&(crossed(11)||crossed(22)))play('claw',x,.76,a.age>=22?.83:1.13);
  if(type==='dive'&&crossed(.73*a.len))play('fist5',x,1.1,.87);
  if(type==='void'&&crossed(.78*a.len))play('boom2',a.x,1.12,.92);
  if(type==='verdict'&&(crossed(6)||crossed(12)))play('steel3',a.x,.68,1.12);
  if(type==='bound'&&(crossed(.5*a.len)||crossed(.97*a.len)))play('fist4',x,.87);
  if(type==='returnBlade'&&crossed(.56*a.len))play('steel0',x,.76,1.3);
  if(type==='fall'&&crossed(.92*a.len))play('boom0',a.x,.82);
  if(!fresh)return;
  const hit={thread:'steel3',stitch:'steel1',shears:'cleave',plume:'steel4',glide:'steel0',shuttle:'steel2',eclipse:'boom1',spindle:'mech4',hourglass:'boom2',lance:'steel1',rise:'cleave',returnBlade:'steel4',verdict:'break',slash:'steel2',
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
  if(!exp&&lastFrame!==m.frame&&m.frame<=2&&m.frame>0&&m.stage?.sceneId){
   const intro={8:'bell',9:'crowd',10:'water',11:'clock',18:'water'}[m.stage.sceneId];
   if(intro)cue(intro,.32)
  }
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
  if(chapterCatalog[raw]?.[1]==='fx'){await cue(raw,.66,true);return prefs().Se?'':'効果音の音量を確認してください。'}
  if(raw.startsWith('crane'))await warmBird();
  if(token!==sequence||!test.open)return '';
  const key=raw,actor=voice||(/^(king|mh|mn|ml|fh|beast|roar|crane)/.test(key)?'preview':'');
  return play(key,480,key==='king0'||key==='king7'?1.18:key==='king6'?1.23:1,1,actor,true)?'':(actor?'ボイス':'効果音')+'の音量を確認してください。'
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {warm,stop,cue,mix,frame,preview,trim,haltMusic,startMusic,trap(x){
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
 patch('function stopSong(){if(menuSong)', 'function stopSong(){if(scene!=="expedition-game"||state?.status==="running")battleFx.stop();if(menuSong)');
 patch('function draw(m,c,steady=false){',"function draw(m,c,steady=false){if(scene==='game'&&m===match)battleFx.frame(m);");
 patch('const s=state;if(!s)return;\n  const b=s.boss,a=b.attack','const s=state;if(!s)return;battleFx.frame(s,true);\n  const b=s.boss,a=b.attack');
 patch('function stopBattleMusic(reset=false){','function stopBattleMusic(reset=false){battleFx.haltMusic();if(muted||paused&&scene==="game"||reset&&scene!=="expedition-game")battleFx.stop();');
 patch("tone(120,.18,'triangle',.06)", "battleFx.trap(t.x)||tone(120,.18,'triangle',.06)");
 patch('function tone(freq,dur=.08,type=\'triangle\',vol=.04){',"function tone(freq,dur=.08,type='triangle',vol=.04){if(battleFx.ready()&&![380,410,660,120].includes(freq))return;");
 html=html.replace('if(battleMusic)battleMusic.volume=gameUI.prefs.Bgm/100;','');
 patch('battlePlayAttempted=true;try{battleMusic.play()?.catch(()=>{})}catch{}',
  'battlePlayAttempted=true;battleFx.startMusic(battleMusic)');
 // Movement buttons suppress click events. Recover an interrupted mobile
 // context on a real touch, including when the first play request was denied.
 patch("document.addEventListener('click',unlockSound,{capture:true});",`document.addEventListener('click',unlockSound,{capture:true});
 document.addEventListener('touchend',()=>{
  if(scene!=='game'||!match?.rule||match.over||muted||paused||document.hidden||$('soundTest').open)return;
  if(sound?.state!=='running'||!battleFx.ready())unlockSound();
  if(battleMusic?.paused)syncBattleMusic(true)
 },{capture:true,passive:true});`);
 patch("if(!battleMusic.paused)return;","battleFx.mix(battleMusic,battleTrack);if(!battleMusic.paused)return;");
 patch('a.loop=true;a.volume='+(ness?'.65':'gameUI.prefs.Bgm/100')+";a.preload='auto';","a.loop=true;a.preload='auto';");
 html=html.replace("if(newBest)record.best=frames;","if(newBest){record.best=frames;battleFx.cue('record',.45)}")
  .replace("function achievementNotice(earned){","function achievementNotice(earned){if(earned?.length&&scene!=='game'&&gameUI.prefs.Notice)battleFx.cue('medal',.38);")
  .replace("function playResultMusic(){","function playResultMusic(){if(match?.winner===-1){battleFx.cue('draw',.55);return}")
  .replace("if(msg.type==='welcome'){","if(msg.type==='welcome'){battleFx.cue('join',.32);")
  .replace("function roomSend(data){","function roomSend(data){if(data.type==='start'&&data.ready!==false)battleFx.cue('ready',.32);")
  .replace("if(t.broken)return;t.broken=true;","if(t.broken)return;if(scene==='game'&&match===m)battleFx.cue('target',.35);t.broken=true;")
  .replace("playBattle(state);","playBattle(state);battleFx.cue('phase',.32);")
  .replace("K.battle(player,road[ch],difficulty,checkpoint))","K.battle(player,road[ch],difficulty,checkpoint));if(retry)battleFx.cue('revive',.3)")
  .replace("function unlockSound(){",`document.addEventListener('click',e=>{
   if(scene==='game'||scene==='expedition-game'||$('soundTest').open)return;
   const btn=e.target?.closest?.('button');if(!btn||btn.disabled)return;
   battleFx.cue(/戻る|閉じる|キャンセル/.test(btn.textContent)?'cancel':btn.classList.contains('fighter')?'cursor':'confirm',.13)
  });function unlockSound(){`)
  .replace("scene='game';match=onlineLatest;","scene='game';match=onlineLatest;if(match.count>0)battleFx.cue('allset',.35);");
 return html
}
