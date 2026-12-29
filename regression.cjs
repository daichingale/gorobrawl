const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const no=()=>{},ctx=new Proxy({createLinearGradient:()=>({addColorStop:no})},{get:(o,p)=>p==='roundRect'?undefined:p in o?o[p]:no,set:(o,p,v)=>(o[p]=v,true)});
let el=()=>({style:{setProperty:no},dataset:{},classList:{toggle:no,add:no,remove:no,contains:()=>false},handlers:{},addEventListener(name,fn){(this.handlers[name]??=[]).push(fn)},setAttribute:no,appendChild:no,querySelector:()=>el(),getContext:()=>ctx,value:'0',getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),setPointerCapture:no});
let touchButtons=['attack','heavy','special','jump','guard','grab'].map(act=>({...el(),dataset:{act}}));let listeners={},IDs={},win={handlers:{},addEventListener(name,fn){(this.handlers[name]??=[]).push(fn)},scrollTo:no,getSelection:()=>({isCollapsed:true})};let context={window:win,document:{getElementById:i=>IDs[i]??=el(),querySelectorAll:q=>q==='[data-act]'?touchButtons:[],createElement:el,addEventListener:(name,fn)=>{(listeners[name]??=[]).push(fn)},body:el()},navigator:{getGamepads(){throw new Error('Gamepad API denied by permissions policy')}},requestAnimationFrame:no,console,Math,Set,Map};vm.createContext(context);vm.runInContext(fs.readFileSync(process.argv[2],'utf8').match(/<script>([\s\S]*)<\/script>/)[1],context);let E=win.RooftopRumble;vm.runInContext('guestProgress.unlocked=HIDDEN_FIGHTERS.map(a=>a.id);profileRefreshLocks()',context);
const {newMatch,step,blank,move,applyHit,cpu,combat}=E;
const neutral=()=>[blank(),blank()];const input=(a,props={})=>({...blank(),[a]:true,...props});
function make(o={}){let m=newMatch({stage:0,p1:0,p2:2,stocks:3,mode:'cpu',level:3,seed:1255,...o});m.count=0;m.players.forEach(p=>p.inv=0);step(m,neutral());return m}
let passed=0;function test(n,f){f();passed++;console.log('PASS',n)}
test('base landing, hit and knockback',()=>{let m=make(),[a,b]=m.players;assert(a.ground);a.x=400;b.x=445;step(m,[input('attack'),blank()]);for(let i=0;i<24;i++)step(m,neutral());assert(b.damage>0);assert(b.x>445);assert(a.stats.hits===1)});
test('jump, air jump, up special recovery',()=>{let m=make(),[a,b]=m.players;step(m,[input('jump'),blank()]);assert(a.vy<0&&a.jumps===a.f.airJumps);step(m,neutral());step(m,[input('jump'),blank()]);assert.equal(a.jumps,a.f.airJumps-1);step(m,neutral());step(m,[input('special',{y:-1}),blank()]);assert(a.recovery&&a.vy<-10)});
test('input during hitstop survives next step',()=>{let m=make();m.freeze=3;step(m,[input('jump'),blank()]);for(let i=0;i<3;i++)step(m,neutral());assert(m.players[0].vy<0)});
test('queued attack within recovery window',()=>{let m=make(),[a]=m.players;a.powerMeter=100;a.attack=move(a,'attack','side',1);a.attack.t=a.attack.end-3;step(m,[input('heavy',{y:-1}),blank()]);for(let i=0;i<4;i++)step(m,neutral());assert.equal(a.attack.kind,'heavy');assert.equal(a.attack.dir,'up')});
test('parry, guard, grab',()=>{let m=make(),[a,b]=m.players;a.x=400;b.x=440;b.guard=true;b.guardAge=2;let h=move(a,'heavy','side',1);applyHit(m,a,b,h,{x:b.x,y:b.y});assert(b.stats.parries===1&&a.stun>0&&b.damage===0);b.guard=true;b.guardAge=10;applyHit(m,a,b,h,{x:b.x,y:b.y});assert(b.shield<100&&b.stats.blocks===1);applyHit(m,a,b,move(a,'grab','side',1),{x:b.x,y:b.y});assert(a.hold&&b.heldBy===a.i&&b.damage===0)});
test('directional influence rotates launch',()=>{let m=make(),[a,b]=m.players;let atk=move(a,'heavy','side',1);applyHit(m,a,b,atk,{x:0,y:0});let base=b.vy;let n=make(),[x,y]=n.players;y.observed.y=-1;applyHit(n,x,y,atk,{x:0,y:0});assert(y.vy<base)});
test('same-frame attacks trade',()=>{let m=make(),[a,b]=m.players;a.x=400;b.x=440;a.attack=move(a,'attack','side',1);b.attack=move(b,'attack','side',-1);a.attack.t=a.attack.start;b.attack.t=b.attack.start;combat(m);assert(a.damage>0&&b.damage>0)});
test('KO, double KO, timer',()=>{let m=make({stocks:1});m.players[0].x=-100;step(m,neutral());assert(m.over&&m.winner===1);m=make({stocks:1});m.players[0].x=-100;m.players[1].x=1100;step(m,neutral());assert(m.over&&m.winner===-1);m=make();m.left=1;m.players[0].damage=25;step(m,neutral());assert(m.over&&m.winner===1)});
test('training respawn and retained damage',()=>{let m=make({mode:'training'});m.training.damage=100;m.players[1].x=-100;step(m,neutral());for(let i=0;i<46;i++)step(m,neutral());assert.equal(m.players[1].damage,100);assert(!m.players[1].dead)});
test('easy CPU gives beginners attack windows and avoids chasing offstage targets',()=>{
 let m=make(),[a,b]=m.players;a.x=500;b.x=540;a.y=b.y=379;a.ground=b.ground=true;
 let easy=0,hard=0;for(let i=1;i<=420;i++){m.frame=i;let e=cpu(m,b,a,1),h=cpu(m,b,a,4);if(e.attack||e.special||e.heavy||e.grab)easy++;if(h.attack||h.special||h.heavy||h.grab)hard++}
 assert.equal(easy,10);assert(hard>easy);a.x=100;b.x=250;m.frame=42;let e=cpu(m,b,a,1);assert(e.x>0&&!e.attack&&!e.special);
});
test('four CPU levels provide increasing attack opportunities and new normal leaves punish windows',()=>{
 let rates=[];
 for(let level=1;level<=4;level++){let m=make({p1:0,p2:0}),[a,b]=m.players;a.x=480;b.x=520;a.y=b.y=379;a.ground=b.ground=true;let n=0;for(let i=1;i<=990;i++){m.frame=i;let z=cpu(m,b,a,level);if(z.attack||z.special||z.heavy||z.grab)n++}rates.push(n)}
 assert.deepEqual(rates,[23,45,110,198]);assert(rates[1]<rates[2]/2);
 let m=make({p1:0,p2:0}),[a,b]=m.players;a.x=80;b.x=250;a.y=b.y=379;a.ground=b.ground=true;m.frame=22;let z=cpu(m,b,a,2);assert(!z.attack&&!z.special&&z.x>0);
 const html=fs.readFileSync(process.argv[2],'utf8');assert.equal((html.match(/<option value="3">強い<\/option><option value="4">最強<\/option>/g)||[]).length,3);
 vm.runInContext("changeMode('training')",context);assert.equal(IDs.difficulty.disabled,false);vm.runInContext("changeMode('local')",context);assert.equal(IDs.difficulty.disabled,true);vm.runInContext("changeMode('cpu')",context);
});
test('jump-only training dummy never attacks and jumps from ground periodically',()=>{
 let m=make({mode:'training'}),[a,b]=m.players;m.training.dummy='jump';b.ground=true;let n=0;
 for(let i=1;i<=210;i++){m.frame=i;let e=cpu(m,b,a,2);assert(!e.attack&&!e.special&&!e.heavy&&!e.grab&&!e.guard);if(e.jump)n++}
 assert.equal(n,3);b.ground=false;m.frame=280;assert(!cpu(m,b,a,2).jump);
 assert(fs.readFileSync(process.argv[2],'utf8').includes('value="jump">ジャンプ'));
});
test('battle BGM loops once, respects mute and pause, and resets at result and menu',()=>{
 let plays=0,pauses=0;context.Audio=class{constructor(src){assert(src.startsWith('data:audio/mpeg;base64,'));this.paused=true;this.currentTime=0}play(){plays++;this.paused=false;return Promise.resolve()}pause(){pauses++;this.paused=true}};
 vm.runInContext("changeMode('cpu');begin();musicEnabled=true;muted=false;syncBattleMusic();syncBattleMusic();",context);
 assert.equal(plays,1);assert(vm.runInContext('battleMusic.loop&&battleMusic.volume<1',context));
 vm.runInContext("togglePause();syncBattleMusic()",context);assert.equal(pauses,1);
 vm.runInContext("togglePause();syncBattleMusic();battleMusic.currentTime=5",context);assert.equal(plays,2);
 vm.runInContext("match.over=true;match.winner=0;showOverlay(true);syncBattleMusic()",context);assert.equal(pauses,2);assert.equal(vm.runInContext('battleMusic.currentTime',context),0);
 vm.runInContext("endToMenu();battleMusic=null;syncBattleMusic()",context);assert.equal(plays,2);delete context.Audio;
});
test('stage BGM has 18 distinct tracks, chooses once per match and falls back on error',()=>{
 const bank=JSON.parse(vm.runInContext('JSON.stringify(STAGE_MUSIC_BANK)',context));assert.equal(bank.length,E.STAGES.length);assert(bank.every(row=>row.length===3));assert.equal(new Set(bank.flat()).size,18);
 win.GOROBRAWL_STAGE_MUSIC_BASE='/music/';
 for(let stage=0;stage<bank.length;stage++)for(let n=0;n<3;n++){
  const track=vm.runInContext('selectBattleTrack('+stage+','+((n+.5)/3)+')',context);
  const path=vm.runInContext('battleMusicSource(battleTrack)',context);assert.equal(track.name,bank[stage][n]);assert.equal(path,'/music/'+track.name+'.mp3');
  const asset=fs.readFileSync(__dirname+'/public'+path);assert(asset.length>50000);assert(asset.subarray(0,3).toString()==='ID3'||asset[0]===255);
 }
 const sources=[];context.Audio=class{constructor(src){sources.push(src);this.paused=true;this.events={}}addEventListener(key,fn){this.events[key]=fn}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}};
 vm.runInContext("changeMode('cpu');begin();musicEnabled=true;muted=false;syncBattleMusic();",context);
 const selected=vm.runInContext('battleTrack.name',context);assert.equal(sources[0],'/music/'+selected+'.mp3');
 vm.runInContext('togglePause();syncBattleMusic();togglePause();syncBattleMusic();',context);assert.equal(sources.length,1);assert.equal(vm.runInContext('battleTrack.name',context),selected);
 vm.runInContext('battleMusic.events.error()',context);assert.equal(sources.length,2);assert(sources[1].startsWith('data:audio/mpeg;base64,'));assert(vm.runInContext('battleTrack.fallback',context));
 vm.runInContext('endToMenu();battleMusic=null',context);delete context.Audio;delete win.GOROBRAWL_STAGE_MUSIC_BASE;
});
test('moving platforms carry grounded fighters and their beacons, no base geometry mutation',()=>{
 for(const stage of [0,4]){
  let m=make({stage,gimmicks:true,mode:'training'}),p=m.players[0],pl=m.stage.platforms[1];
  p.x=pl.x+pl.w/2;p.y=pl.y;p.ground=true;p.groundOn=pl;p.vx=p.vy=0;
  m.traps.push({owner:0,x:pl.x+20,y:pl.y-5,arm:200,life:660,stageIndex:1});
  const rel=p.x-pl.x,bx=m.traps[0].x-pl.x;
  const start=[pl.x,pl.y];for(let i=0;i<90;i++){step(m,neutral());assert(p.ground&&p.groundOn===pl);assert(Math.abs(p.x-pl.x-rel)<.01);assert(Math.abs(p.y-pl.y)<.01)}
  assert(Math.hypot(pl.x-start[0],pl.y-start[1])>25);assert(Math.abs(m.traps[0].x-pl.x-bx)<.01);
  assert(!E.STAGES[stage].platforms[1].moving);
 }
});
test('vanishing platforms warn, become non-solid, destroy supported beacons and reappear',()=>{
 let m=make({stage:5,gimmicks:true,mode:'training'}),p=m.players[0],pl=m.stage.platforms[1];
 m.frame=239;step(m,neutral());assert(pl.warning&&!pl.disabled);
 p.x=pl.x+pl.w/2;p.y=pl.y;p.ground=true;p.groundOn=pl;p.vx=p.vy=0;
 m.traps.push({owner:0,x:p.x,y:pl.y-5,arm:100,life:660,stageIndex:1});
 m.frame=299;step(m,neutral());assert(pl.disabled&&!p.ground);assert(p.y>pl.y);assert(!m.traps.length);
 m.frame=419;step(m,neutral());assert(!pl.disabled&&!pl.warning);assert(!m.stage.platforms[0].disabled);
});
test('stage mobs give symmetric mild bumps without damage, cooldown, or edge danger',()=>{
 let m=make({stage:3,gimmicks:true,mode:'training'}),pl=m.stage.platforms[0];
 for(let i=0;i<2;i++){let p=m.players[i];p.x=m.stageMobs[i].x+(i?-8:8);p.y=pl.y;p.ground=true;p.groundOn=pl;p.vx=0;p.inv=0}
 step(m,neutral());assert(m.players.every(p=>p.mobCooldown===65&&p.damage===0));assert.equal(m.players[0].vx,-m.players[1].vx);
 const bumpFrame=m.frame;assert(m.stageMobs.every(mob=>mob.lastBump===bumpFrame));
 step(m,neutral());assert(m.players.every(p=>p.mobCooldown===64&&p.damage===0));
 assert(m.stageMobs.every(mob=>mob.lastBump===bumpFrame));
 const lines=[];ctx.fillText=text=>lines.push(text);
 try{
  context.mobMatch=JSON.parse(JSON.stringify(m));
  vm.runInContext("draw(mobMatch, $('battle').getContext('2d'))",context);
  assert(lines.includes("通行料は？")&&lines.includes("ここ、通ります"));
  lines.length=0;context.mobMatch.frame=bumpFrame+42;
  vm.runInContext("draw(mobMatch, $('battle').getContext('2d'))",context);
  assert(!lines.includes("通行料は？")&&!lines.includes("ここ、通ります"));
 }finally{delete ctx.fillText}
 let off=make({stage:3,gimmicks:false});for(let i=0;i<500;i++)step(off,neutral());assert(!off.stageMobs);assert.deepEqual(JSON.stringify(off.stage.platforms),JSON.stringify(E.STAGES[3].platforms));
});
test('gimmick modes are deterministic and render all stage snapshots without errors',()=>{
 for(let stage=0;stage<E.STAGES.length;stage++){let a=make({stage,gimmicks:true,mode:'training'}),b=make({stage,gimmicks:true,mode:'training'});
 for(let i=0;i<480;i++){step(a,neutral());step(b,neutral());assert.equal(JSON.stringify(a.stage.platforms),JSON.stringify(b.stage.platforms));assert.equal(JSON.stringify(a.stageMobs),JSON.stringify(b.stageMobs))}
 context.gimmickMatch=JSON.parse(JSON.stringify(a));vm.runInContext("draw(gimmickMatch,$('battle').getContext('2d'))",context);}
 vm.runInContext("changeMode('training');$('stage').value='3';$('stageGimmicks').value='on';$('stageGimmicks').onchange();begin()",context);assert(E.getMatch().s.gimmicks);assert(IDs.stageDescription.textContent.includes('MOB'));E.stop();IDs.stageGimmicks.value='off';IDs.stageGimmicks.onchange();
});
test('stage warnings use snapshot frames and previews distinguish gimmicks only when enabled',()=>{
 const bars=[],dots=[];
 ctx.fillRect=(x,y,w,h)=>bars.push({color:ctx.fillStyle,x,y,w,h});
 ctx.arc=(x,y,r)=>dots.push({x,y,r});
 const m=make({stage:5,gimmicks:true,mode:'training'});
 try {
  for(const [frame,ratio,returnRatio] of [[239,0],[240,1],[270,.5],[299,1/60],[300,0,0],[360,0,.5],[419,0,119/120],[420,0],[660,1]]){
   m.frame=frame-1;step(m,neutral());bars.length=0;
   context.warningMatch=JSON.parse(JSON.stringify(m));
   vm.runInContext("draw(warningMatch,$('battle').getContext('2d'))",context);
   const meter=bars.filter(b=>b.color==='#ff9a70');
   assert.equal(meter.length,ratio?1:0);
   if(ratio)assert.equal(meter[0].w,m.stage.platforms[1].w*ratio);
   const recovery=bars.filter(b=>b.color==='#9ed9d6'&&b.h===5);
   assert.equal(recovery.length,returnRatio===undefined?0:1);
   if(returnRatio!==undefined)assert.equal(recovery[0].w,m.stage.platforms[1].w*returnRatio);
  }
  for(const [frame,gimmicks,expected] of [[1,true,0],[419,true,0],[420,true,1],[437,true,1],[438,true,0],[420,false,0]]){
   const sample=make({stage:5,gimmicks,mode:'training'});
   sample.frame=frame-1;step(sample,neutral());bars.length=0;
   context.warningMatch=JSON.parse(JSON.stringify(sample));
   vm.runInContext("draw(warningMatch,$('battle').getContext('2d'))",context);
   const glows=bars.filter(b=>b.color==='#d5fff4');
   assert.equal(glows.length,expected);
   if(expected)assert.equal(glows[0].w,sample.stage.platforms[1].w);
  }
  const preview=(stage,on)=>{
   bars.length=0;dots.length=0;
   vm.runInContext(`renderStagePreview(${stage},'testStageMap','testStageLabel',${on})`,context);
  };
  preview(0,true);assert.equal(bars.filter(b=>b.color==='#37626a').length,2);
  preview(4,true);assert(bars.some(b=>b.color==='#37626a'&&b.h>3));
  preview(5,true);assert(bars.filter(b=>b.color==='#ff9a70').length>1);assert.equal(dots.length,2);
  preview(5,false);assert(!bars.some(b=>b.color==='#ff9a70'));assert.equal(dots.length,0);
 } finally {
  delete context.warningMatch;ctx.fillRect=no;ctx.arc=no;
 }
});
test('normal CPU drops from warned platforms via ordinary controls and steers inward from both sides',()=>{
 for(const seat of [0,1]){
  const m=make({stage:2,gimmicks:true});
  const p=m.players[seat],o=m.players[1-seat],pl=m.stage.platforms[seat+1];
  m.frame=239;step(m,neutral());
  const place=x=>Object.assign(p,{x,y:pl.y,ground:true,groundOn:pl,vx:0,vy:0});
  place(seat===0?pl.x+4:pl.x+pl.w-4);
  const inward=cpu(m,p,o,4);
  assert.equal(inward.x,seat===0?1:-1);assert(!inward.jump);
  for(let i=0;i<55&&p.groundOn!==m.stage.platforms[0];i++){
   const inputs=neutral();inputs[seat]=cpu(m,p,o,4);step(m,inputs);
  }
  assert.equal(p.groundOn,m.stage.platforms[0]);
 }
 const m=make({stage:5,gimmicks:true}),[p,o]=m.players,pl=m.stage.platforms[1];
 m.frame=239;step(m,neutral());
 Object.assign(p,{x:pl.x+pl.w/2,y:pl.y,ground:true,groundOn:pl,vx:0,vy:0});o.x=p.x;
 const dropping=level=>cpu(m,p,o,level).pulses?.includes('jump');
 assert(dropping(4));assert(!dropping(3));assert(!dropping(2));assert(!dropping(1));
 m.frame=270;assert(dropping(3));assert(!dropping(2));
 m.frame=285;assert(dropping(2));
 m.s.gimmicks=false;assert(!dropping(4));
 m.s.gimmicks=true;m.s.mode='training';assert(!dropping(4));
});
test('seeded repeatability',()=>{let a=make(),b=make();for(let i=0;i<1000;i++){for(let m of [a,b])step(m,[cpu(m,m.players[0],m.players[1],4),cpu(m,m.players[1],m.players[0],4)])};assert.deepEqual(a.players.map(p=>[p.x,p.y,p.damage,p.lives]),b.players.map(p=>[p.x,p.y,p.damage,p.lives]))});
test('five expansive target maps: actual attacks, arbitrary order, fall persists, camera draws',()=>{
 for(let course=4;course<9;course++){
  let m=E.newAthleticMatch({p1:0,course,seed:123}),p=m.players[0],targets=m.course.targets;
  assert.equal(targets.length,10);assert(m.course.width>2000&&m.course.height>1200);assert.equal(new Set(targets.map(t=>t.y)).size,5);assert(m.stage.platforms.some(pl=>pl.motion)&&m.stage.platforms.some(pl=>pl.vanish));assert(m.course.walls.length&&m.course.spikes.length&&m.course.enemies.length);
  step(m,neutral());assert.equal(m.course.next,1);
  const attackTarget=t=>{p.attack=move(p,'attack','side',1);p.attack.t=p.attack.start;p.x=t.x-27;p.y=t.y+25;p.ground=true;p.inv=0;combat(m);assert(t.broken)};
  attackTarget(targets[9]);assert.equal(m.course.next,2);
  p.attack=null;p.x=-100;step(m,neutral());assert.equal(m.course.falls,1);assert(targets[9].broken);assert.equal(m.course.next,2);
  for(let t of targets.slice(0,9).reverse())attackTarget(t);
  step(m,neutral());assert(m.course.finished&&m.over&&m.winner===0);assert.equal(p.stats.ko,0);
  context.testTargetMatch=m;vm.runInContext("draw(testTargetMatch,$('battle').getContext('2d'))",context);
 }
});
test('target projectile sweep, moving platform carries, disappearing platform releases',()=>{
 let m=E.newAthleticMatch({p1:1,course:4,seed:8}),p=m.players[0],t=m.course.targets[0];p.attack=null;
 m.bolts.push({x:t.x-70,y:t.y,vx:140,vy:0,life:10,r:6,p:0,a:{dmg:5,kind:'special'}});combat(m);assert(t.broken);
 let pl=m.stage.platforms.find(q=>q.motion);p.x=pl.x+40;p.y=pl.y;p.ground=true;p.groundOn=pl;p.vx=p.vy=0;m.frame=40;step(m,neutral());assert.equal(p.groundOn,pl);assert(Math.abs(p.x-pl.x-40)<.001);
 pl=m.stage.platforms.find(q=>q.vanish);p.x=pl.x+40;p.y=pl.y;p.ground=true;p.groundOn=pl;p.vx=p.vy=0;m.frame=299-(pl.phase||0);step(m,neutral());assert(pl.disabled&&!p.ground);
});
test('heavy fighter climbs each expedition staircase through physical inputs',()=>{
 for(let course=4;course<9;course++){
  const m=E.newAthleticMatch({p1:2,course,seed:99}),p=m.players[0],stairs=m.stage.platforms.slice(1,4);
  p.x=stairs[0].x+stairs[0].w/2;p.y=m.stage.platforms[0].y;p.ground=true;p.groundOn=m.stage.platforms[0];p.inv=0;
  for(let q of stairs){
   let reached=false,above=false;
   for(let i=0;i<240;i++){
    if(p.y<=q.y)above=true;
    const dest=Math.max(q.x+22,Math.min(q.x+q.w-22,p.x)),aim=dest-p.x-p.vx*3,b=blank();
    b.x=Math.abs(aim)>2?Math.sign(aim)*Math.min(1,Math.abs(aim)/15):0;
    if(p.ground&&p.groundOn!==q||!above&&!p.ground&&p.vy>=-1&&p.y>q.y-14&&p.jumps>0){b.jump=true;b.pulses=['jump']}
    if(!above&&!p.ground&&p.vy>=-1&&p.y>q.y-14&&!p.jumps&&!p.recovery){b.special=true;b.y=-1;b.pulses=['special']}
    step(m,[b,blank()]);if(p.groundOn===q||p.ground&&p.y<=q.y){reached=true;break}
   }
   assert(reached,JSON.stringify({course,q,x:p.x,y:p.y}));
  }
 }
});
test('new fighter mechanics: resonance, mirrored commands, glide, shadow and self-cost',()=>{
 let m=make({p1:13}),p=m.players[0],a=move(p,'attack','side',1);p.damage=150;let b=move(p,'attack','side',1);assert(b.k>a.k*1.5&&b.growth>a.growth*1.5);
 for(let face of [1,-1])for(let [seq,button,label] of [[[2,3,6],'special','環拳弾'],[[6,2,3],'special','昇環拳'],[[4,1,2,3,6],'special','灼紋弾'],[[6,2,3],'attack','雷環拳']]){
  m=make({p1:14});p=m.players[0];p.face=face;p.x=480;p.cmdHistory=[];p.cmdLast=5;
  for(let [i,n] of seq.entries()){let q=blank();q.x=((n-1)%3-1)*face;q.y=1-Math.floor((n-1)/3);if(i===seq.length-1){q[button]=true;q.pulses=[button]}step(m,[q,blank()]);}
  assert(p.attack&&p.attack.label.includes(label),JSON.stringify({seq,face,attack:p.attack?.label}));assert(p.attack.label.includes('秘伝'));
 }
 m=make({p1:15});p=m.players[0];p.ground=false;p.y=200;p.vy=0;step(m,[input('special',{y:1}),blank()]);for(let i=0;i<7;i++)step(m,neutral());assert(p.glide>0&&p.glideUsed);step(m,[{...blank(),y:1},blank()]);assert(p.vy>=6);step(m,[input('guard'),blank()]);assert(!p.glide);
 m=make({p1:16});p=m.players[0];step(m,[input('special',{y:1}),blank()]);for(let i=0;i<7;i++)step(m,neutral());assert(p.inv>0&&p.shadowLock>0);assert.equal(move(p,'special','side',1).boltStyle,'return');
 m=make({p1:17});p=m.players[0];step(m,[input('attack'),blank()]);assert.equal(p.damage,1.8);assert(E.FIGHTERS[17].weight<E.FIGHTERS[2].weight);
});
let heavyUse=Array(E.FIGHTERS.length).fill(0),games=0,steps=0,wins=E.FIGHTERS.map(()=>0),draws=0,stageWins=E.STAGES.map(()=>E.FIGHTERS.map(()=>0)),seatWins=[0,0],stageDraws=E.STAGES.map(()=>0),pairedOutcomes=new Map();test('all fighter/stage matchups, finite positions and complete matches',()=>{for(let seed=0;seed<2;seed++)for(let stage=0;stage<E.STAGES.length;stage++)for(let p1=0;p1<E.FIGHTERS.length;p1++)for(let p2=0;p2<E.FIGHTERS.length;p2++){let m=make({stage,p1,p2,seed:101+seed*100+stage*25+Math.min(p1,p2)*E.FIGHTERS.length+Math.max(p1,p2)});for(let i=0;i<22000&&!m.over;i++){let [a,b]=m.players;step(m,[cpu(m,a,b,4),cpu(m,b,a,4)]);assert(m.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.damage)));steps++}assert(m.over);for(const p of m.players){assert(p.powerMeter>=0&&p.powerMeter<=100);assert(Number.isFinite(p.stats.heavyUsed));heavyUse[p.type]+=p.stats.heavyUsed}if(m.winner<0){draws++;stageDraws[stage]++}else{let winner=m.players[m.winner].type;wins[winner]++;stageWins[stage][winner]++;seatWins[m.winner]++}if(p1!==p2){let key=[seed,stage,Math.min(p1,p2),Math.max(p1,p2)].join('/');let results=pairedOutcomes.get(key)||[];results.push(m.winner<0?-1:m.players[m.winner].type);pairedOutcomes.set(key,results)}games++}});
test('render entry and controls do not throw',()=>{vm.runInContext("let testM=newMatch({stage:0,p1:0,p2:1,stocks:3,mode:'training',level:2});testM.training.hitboxes=true;draw(testM, $('battle').getContext('2d'));changeMode('training');$('opponent').value='1';$('stage').value='0';$('stocks').value='3';$('difficulty').value='2';begin();$('hitboxes').onclick();$('resetTraining').onclick();endToMenu()",context)});
test('start button and frame loop work with blocked gamepad API and without roundRect',()=>{vm.runInContext("changeMode('cpu');$('opponent').value='1';$('stage').value='0';$('stocks').value='3';$('difficulty').value='2';$('start').onclick();for(let t=1;t<=240;t++)loop(t*1000/60)",context);let m=E.getMatch();assert(m&&m.count===0&&m.frame>10);assert.equal(IDs.menu.hidden,true);assert.equal(IDs.startupError.hidden,true);E.stop()});
test('four special directions have distinct moves for all fighters',()=>{for(let type=0;type<E.FIGHTERS.length;type++){let m=make({p1:type});let p=m.players[0];let moves=['neutral','side','up','down'].map(d=>move(p,'special',d,1));assert.equal(new Set(moves.map(a=>a.label)).size,4);assert.equal(moves[0].dir,'neutral');assert.equal(moves[1].dir,'side')}});
test('five aerial normal moves including backwards attack',()=>{let m=make(),p=m.players[0];p.ground=false;let a=['neutral','side','back','up','down'].map(d=>move(p,'attack',d,1));assert.equal(new Set(a.map(x=>x.label)).size,5);assert.equal(a[2].face,-1)});
test('grab catches, restrains, pummels and four throws release',()=>{for(let d of ['forward','back','up','down']){let m=make(),[a,b]=m.players;a.x=400;b.x=443;a.face=1;step(m,[input('grab'),blank()]);for(let i=0;i<13;i++)step(m,neutral());assert(a.hold&&b.heldBy===0);assert.equal(b.damage,0);let before=b.x;for(let i=0;i<3;i++)step(m,[blank(),{...blank(),x:1}]);assert(Math.abs(b.x-before)<6);step(m,[input('attack'),blank()]);assert(b.damage>0);let pummel=b.damage;let v=d==='up'?{y:-1}:d==='down'?{y:1}:d==='back'?{x:-1}:{x:1};step(m,[input('grab',v),blank()]);for(let i=0;i<15;i++)step(m,neutral());assert.equal(a.hold,null);assert.equal(b.heldBy,null);assert(b.damage>pummel);assert.equal(m.lastHitInfo.dir,d);if(d==='back')assert(b.vx<0);if(d==='forward')assert(b.vx>0);if(d==='up'||d==='down')assert(b.vy<0)}});
test('grab escape and simultaneous-grab clash',()=>{let m=make(),[a,b]=m.players;a.x=400;b.x=440;a.face=1;b.face=-1;assert(E.startGrab(m,a,b,move(a,'grab','side',1),{x:430,y:350}));for(let i=0;i<110;i++)step(m,[blank(),i%2?input('jump',{x:1}):input('attack',{x:-1})]);assert.equal(a.hold,null);assert.equal(b.heldBy,null);m=make();[a,b]=m.players;a.x=400;b.x=440;a.attack=move(a,'grab','side',1);b.attack=move(b,'grab','side',-1);a.attack.t=a.attack.start;b.attack.t=b.attack.start;combat(m);assert(!a.hold&&!b.hold);assert(a.stun&&b.stun)});
test('down jump drops only selected platform then lands on next one',()=>{for(let stage=0;stage<E.STAGES.length;stage++){let m=make({stage}),[a,b]=m.players;let pl=m.stage.platforms[1];if(!pl)continue;a.x=pl.x+pl.w*.5;a.y=pl.y;a.ground=true;a.groundOn=pl;a.vx=a.vy=0;step(m,[input('jump',{y:1}),blank()]);for(let i=0;i<55;i++)step(m,neutral());let below=m.stage.platforms.filter(x=>x.y>pl.y&&a.x>x.x&&a.x<x.x+x.w).sort((x,y)=>x.y-y.y)[0];if(below){assert(a.ground&&a.groundOn===below);assert.equal(a.y,below.y)}else assert(!a.ground||a.y>=pl.y)}let m=make(),[a]=m.players;let main=m.stage.platforms[0];a.x=main.x+100;a.y=main.y;a.ground=true;a.groundOn=main;step(m,[input('jump',{y:1}),blank()]);assert(a.y<main.y);assert.equal(a.dropThrough,null)});
test('one-platform-only drop lands on close lower platform and main remains solid',()=>{let m=make(),[a,b]=m.players;let top={x:300,y:280,w:200,h:10};let middle={x:300,y:295,w:200,h:10};let main={x:200,y:310,w:560,h:40,main:true};m.stage={...m.stage,platforms:[main,middle,top]};a.x=400;a.y=280;a.ground=true;a.groundOn=top;step(m,[input('jump',{y:1}),blank()]);for(let i=0;i<15;i++)step(m,neutral());assert.equal(a.groundOn,middle);step(m,[input('jump',{y:1}),blank()]);for(let i=0;i<15;i++)step(m,neutral());assert.equal(a.groundOn,main);assert(a.lives===3)});
test('context menu / selection blocked in game but training select remains native',()=>{vm.runInContext("changeMode('training');$('opponent').value='1';$('stage').value='0';$('stocks').value='3';$('difficulty').value='2';$('start').onclick()",context);for(let ev of ['contextmenu','selectstart','dragstart','gesturestart','gesturechange']){let count=0;let e={target:{closest:()=>null},preventDefault(){count++}};listeners[ev].forEach(fn=>fn(e));assert(count>0,ev);count=0;e.target.closest=()=>({});listeners[ev].forEach(fn=>fn(e));assert.equal(count,0)}E.stop()});
test('render captured and throwing poses',()=>{let m=make(),[a,b]=m.players;a.x=400;b.x=440;E.startGrab(m,a,b,move(a,'grab','side',1),{x:430,y:350});context.poseMatch=m;vm.runInContext("draw(poseMatch, $('battle').getContext('2d'))",context);a.hold.phase='throw';a.hold.throwDir='up';a.hold.throwT=3;vm.runInContext("draw(poseMatch, $('battle').getContext('2d'))",context)});
test('all fighters have distinct frame data per normal and heavy action',()=>{for(let k of ['jab','side','up','down','dash','an','af','ab','au','ad','hs','hu','hd']){assert.equal(new Set(E.NORMALS.map(t=>JSON.stringify(t[k]))).size,E.FIGHTERS.length);for(let row of E.NORMALS){let [start,active,end,dmg,kb,growth,angle,r]=row[k];assert(start>0&&active>0&&end>=start+active&&dmg>0&&kb>0&&growth>0&&r>0)}}});
test('MICA ammo spent, empty action and reload',()=>{let m=make({p1:1}),[a,b]=m.players;a.energy=100;step(m,[input('special'),blank()]);assert(a.energy<80);for(let i=0;i<40;i++)step(m,neutral());assert(m.bolts.length>0||b.damage>0);a.energy=0;a.attack=null;a.stun=0;let dry=move(a,'special','side',1);assert.equal(dry.action,'empty');step(m,[input('special',{y:1}),blank()]);for(let i=0;i<35;i++)step(m,neutral());assert(a.energy>50)});
test('HEX places max two beacons, armed proximity / remote detonation, KO cleanup',()=>{let m=make({p1:3}),[a,b]=m.players;a.x=400;b.x=650;let place=move(a,'special','down',1);for(let i=0;i<3;i++){a.x=350+i*45;E.executeAction(m,a,place)}assert.equal(m.traps.length,2);assert(m.traps.every(t=>t.arm>0));for(let t of m.traps)t.arm=0;b.x=m.traps[0].x+30;b.y=a.y;b.inv=0;E.executeAction(m,a,move(a,'special','side',1));combat(m);assert.equal(m.traps.length,0);assert(b.damage>0);a.x=400;E.executeAction(m,a,place);assert.equal(m.traps.length,1);E.ko(m,a);assert.equal(m.traps.length,0)});
test('RIVET side special command grab and stronger directional throw',()=>{let m=make({p1:4,p2:1}),[a,b]=m.players;a.x=400;b.x=442;let g=move(a,'special','side',1);assert.equal(g.kind,'grab');assert(g.dash>0);assert(E.startGrab(m,a,b,g,{x:440,y:350}));a.hold.phase='throw';a.hold.throwDir='back';a.hold.throwT=8;E.updateGrabs(m,neutral());assert(b.damage>=12&&b.vx<0);assert(!a.hold)});
test('PHASE resources switch and drain then revert, with changed move and fall',()=>{let m=make({p1:5}),a=m.players[0];let base=move(a,'heavy','side',1);E.executeAction(m,a,move(a,'special','down',1));assert.equal(a.phase,'anchor');let charged=move(a,'heavy','side',1);assert(charged.dmg>base.dmg&&charged.growth>base.growth&&charged.end>base.end);a.energy=.1;step(m,neutral());assert.equal(a.phase,'glide');a.energy=10;E.executeAction(m,a,move(a,'special','down',1));assert.equal(a.phase,'glide')});
test('knockback growth and angle differ across types and percentage',()=>{let m=make({p1:0,p2:1}),[a,b]=m.players;a.ground=true;b.damage=0;let low=move(a,'attack','up',1);applyHit(m,a,b,low,{x:0,y:0});let lowK=m.lastHitInfo.knockback;let n=make({p1:2,p2:1}),[x,y]=n.players;y.damage=100;applyHit(n,x,y,move(x,'heavy','side',1),{x:0,y:0});assert(n.lastHitInfo.knockback>lowK*3);assert(Math.abs(y.vx)>Math.abs(y.vy));assert(Math.abs(b.vy)>Math.abs(b.vx))});
test('beacon ignites on proximity, can be disarmed and cannot damage owner',()=>{let m=make({p1:3}),[a,b]=m.players;a.x=400;b.x=620;E.executeAction(m,a,move(a,'special','down',1));let t=m.traps[0];t.arm=0;a.x=t.x;b.x=t.x+10;b.inv=0;combat(m);assert(b.damage>0&&a.damage===0&&m.traps.length===0);m=make({p1:3}),[a,b]=m.players;a.x=400;b.x=475;b.face=-1;E.executeAction(m,a,move(a,'special','down',1));b.attack=move(b,'attack','side',-1);b.attack.t=b.attack.start;combat(m);assert.equal(m.traps.length,0,'enemy attack disarms beacon')});
test('remote parry never stuns distant projectile owner',()=>{let m=make({p1:1}),[a,b]=m.players;b.guard=true;b.guardAge=2;let proj={...move(a,'special','side',1),remote:true};applyHit(m,a,b,proj,{x:b.x,y:b.y});assert.equal(a.stun,0);assert.equal(b.stats.parries,1)});
test('every normal has an explicit flight profile and low/high launch angle',()=>{for(let i=0;i<E.FIGHTERS.length;i++){let m=make({p1:i}),p=m.players[0];for(let [kind,air,dirs] of [['attack',false,['neutral','side','up','down','dash']],['attack',true,['neutral','side','back','up','down']],['heavy',false,['side','up','down']]]){p.ground=!air;for(let dir of dirs){let a=move(p,kind,dir,1);assert(E.FLIGHT[a.flight]);assert(Number.isFinite(a.angleHigh));assert(a.growth>0);}}}});
test('ground jab slides instead of launching, heavy strike sends outward',()=>{let m=make({p1:0,p2:1}),[a,b]=m.players;a.x=400;b.x=445;b.ground=true;let pl=b.groundOn;let weak=move(a,'attack','neutral',1);applyHit(m,a,b,weak,{x:430,y:350});assert.equal(b.launch.profile,'slide');assert(b.ground&&b.vy===0&&b.groundOn===pl);let n=make({p1:2,p2:1}),[x,y]=n.players;y.damage=100;applyHit(n,x,y,move(x,'heavy','side',1),{x:430,y:350});assert(y.launch.profile==='drive'&&Math.abs(y.vx)>Math.abs(y.vy)*5&&!y.ground);assert(n.lastHitInfo.knockback>m.lastHitInfo.knockback*5)});
test('high percentage changes launch direction and power, weak up remains a combo pop',()=>{let m=make({p1:0,p2:1}),[a,b]=m.players;let k=move(a,'attack','up',1);b.damage=0;let l=E.launchVector(a,b,k);b.damage=120;let h=E.launchVector(a,b,k);assert(h.power>l.power&&Math.abs(h.angle-l.angle)>.005);assert(Math.abs(l.vy)>Math.abs(l.vx)*4);assert(l.drag< E.FLIGHT.drive.drag)});
test('RIVET weak pull draws opponent inward at low damage and releases outward at high damage',()=>{let m=make({p1:4,p2:1}),[a,b]=m.players;a.x=400;b.x=440;let k=move(a,'attack','neutral',1);b.damage=0;let low=E.launchVector(a,b,k);assert(low.vx<0);b.damage=120;let high=E.launchVector(a,b,k);assert(high.vx>0);a.x=440;b.x=400;b.damage=0;k=move(a,'attack','neutral',-1);assert(E.launchVector(a,b,k).vx>0)});
test('ground rebound occurs once; offstage spike continues downward',()=>{let m=make({p1:2,p2:1,mode:'training'}),[a,b]=m.players;a.x=400;b.x=440;let k=move(a,'heavy','down',1);assert.equal(k.flight,'bounce');applyHit(m,a,b,k,{x:b.x,y:b.y-20});assert(b.vy>0&&b.launch.bounce);for(let i=0;i<12;i++)step(m,neutral());assert(b.launch?.bounced&&b.vy<0);assert.equal(m.launchTrace.points.filter(p=>p.bounce).length,1);for(let i=0;i<45;i++)step(m,neutral());assert(m.launchTrace.points.filter(p=>p.bounce).length===1);let n=make({p1:2,p2:1}),[x,y]=n.players;x.ground=false;y.ground=false;y.x=120;y.y=310;y.damage=70;applyHit(n,x,y,move(x,'attack','down',1),{x:y.x,y:y.y});assert(y.launch.profile==='spike'&&y.vy>12);for(let i=0;i<12;i++)step(n,neutral());assert(y.y>310&&!y.launch?.bounced)});
test('athletic setup shows only the selected fighter and course record',()=>{
 const storage=context.localStorage;
 context.localStorage={getItem:key=>key==='gorobrawl.course.best.1.0'?'720':null};
 try{
  vm.runInContext("choose(0);changeMode('athletic')",context);
  IDs.athleticCourse.value='1';
  vm.runInContext('refreshCourseRecord()',context);
  assert.match(IDs.athleticRecord.textContent,/12\.00秒/);
  vm.runInContext('choose(1)',context);
  assert.match(IDs.athleticRecord.textContent,/記録なし/);
  vm.runInContext('choose(0)',context);
  IDs.athleticCourse.value='0';
  vm.runInContext('refreshCourseRecord()',context);
  assert.match(IDs.athleticRecord.textContent,/記録なし/);
 }finally{context.localStorage=storage;vm.runInContext("choose(0);changeMode('cpu')",context)}
});
test('three legacy solo athletic courses are clearable through ordinary movement for all fighters',()=>{
 for(let type=0;type<E.FIGHTERS.length;type++)for(let course=0;course<3;course++){
  let m=E.newAthleticMatch({p1:type,course,seed:7}),p=m.players[0];let flight=0;
  assert(m.players[1].dead===9999&&!m.s.gimmicks&&m.s.mode==='training');
  for(let i=0;i<1600&&!m.over;i++){
   let target=m.stage.platforms.find(t=>t.courseGate===m.course.next),b=blank(),dx=target.x+target.w/2-p.x,aim=dx-p.vx*4;
   b.x=Math.abs(aim)>10?Math.sign(aim)*Math.min(1,Math.abs(aim)/30):0;
   if(p.ground){let on=p.groundOn;if(on.courseGate===m.course.next-1&&p.x<on.x+on.w-22)b.x=1;else{b.jump=true;b.pulses=['jump'];flight=0}}
   else{flight++;b.jump=flight<10;if(flight>10&&p.vy>=-2&&p.y>target.y-35&&p.jumps>0){b.jump=true;b.pulses=['jump']}
    if(flight>12&&p.vy>=-2&&p.y>target.y-35&&!p.recovery&&p.jumps===0){b.special=true;b.y=-1;b.pulses=['special']}}
   step(m,[b,blank()]);
  }
  assert(m.course.finished,JSON.stringify({type,course,next:m.course.next,frame:m.frame}));assert.equal(p.stats.ko,0);assert(m.over&&m.winner===0);
 }
});
test('long maze is clearable by every fighter using real inputs, with both seals opened',()=>{
for(let type=0;type<E.FIGHTERS.length;type++){
 let m=E.newAthleticMatch({p1:type,course:3,seed:7}),p=m.players[0],flight=0,oldNext=1,report=[];
 for(let tick=0;tick<8000&&!m.over;tick++){
  let target=m.stage.platforms.find(t=>t.courseGate===m.course.next),b=blank();
  if(!target)break;
  let seal=m.course.walls.find(w=>w.seal&&!w.open&&w.x>p.x-20&&w.x<target.x+target.w);
  // Cross seals before pursuing the following checkpoint.
  if(seal&&p.x>seal.x-180){
   b.x=1;
   if(seal.seal==='kick'){
    if(p.ground||p.wallContact&&!p.stun&&!p.attack){b.jump=true;b.pulses=['jump']}
   }else if(Math.abs(p.x-seal.x)<60&&!p.recovery&&!p.attack&&!p.stun){
    b.x=0;b.y=-1;b.special=true;b.pulses=['special'];
   }
  }else{
   let aim=target.x+Math.min(target.w*.38,70)-p.x-p.vx*4;
   b.x=Math.abs(aim)>10?Math.sign(aim)*Math.min(1,Math.abs(aim)/30):0;
   if(p.ground){
    let on=p.groundOn;
    if(on.courseGate===m.course.next-1&&p.x<on.x+on.w-22)b.x=1;
    else {b.jump=true;b.pulses=['jump'];flight=0}
   } else{
    flight++;b.jump=flight<10;
    if(flight>10&&p.vy>=-2&&p.y>target.y-35&&p.jumps>0){b.jump=true;b.pulses=['jump']}
    if(flight>12&&p.vy>=-2&&p.y>target.y-35&&!p.recovery&&p.jumps===0){b.special=true;b.y=-1;b.pulses=['special']}
   }
  }
  // Anticipate hazards on the path. Normal attacks if close enough to enemies.
  if(!seal||p.x<seal.x-180){
   let z=m.course.spikes.find(z=>p.x>=z.x-85&&p.x<z.x+z.w+24&&Math.abs(p.y-z.y)<10);
   if(z&&p.ground){b.jump=true;b.pulses=['jump'];flight=0;b.x=1}
   let e=m.course.enemies.find(e=>e.hp>0&&Math.abs(e.x-p.x)<65&&Math.abs(e.y-p.y)<35);
   if(e&&!p.attack&&!p.stun&&!b.jump){b.attack=true;b.pulses=['attack'];b.x=Math.sign(e.x-p.x)}
  }
  step(m,[b,blank()]);
  if(m.course.next!==oldNext){report.push([m.course.next,m.frame,Math.round(p.x)]);oldNext=m.course.next}
 }
 assert(m.course.finished,JSON.stringify({type,next:m.course.next,frame:m.frame,report}));
 assert(m.course.walls.filter(w=>w.seal).every(w=>w.open));
 assert(p.x>3600&&p.stats.ko===0&&m.winner===0);
}
});
test('maze walls block crossing, wall kick and up special open only matching seals',()=>{
 let m=E.newAthleticMatch({p1:0,course:3,seed:15}),p=m.players[0],kick=m.course.walls.find(w=>w.seal==='kick'),recover=m.course.walls.find(w=>w.seal==='recover');
 p.x=kick.x-25;p.y=310;p.ground=false;p.groundOn=null;p.vx=38;p.vy=0;
 step(m,[{...blank(),x:1},blank()]);
 assert.equal(p.x,kick.x-16);assert(!kick.open&&!recover.open&&p.wallContact?.wall===kick);
 step(m,[{...blank(),jump:true,pulses:['jump']},blank()]);assert(kick.open&&!recover.open&&p.vx<0&&p.vy<0);
 p.x=recover.x-25;p.y=310;p.vx=38;p.vy=0;p.attack=null;p.wallKickLock=0;
 step(m,[{...blank(),x:1},blank()]);assert.equal(p.x,recover.x-16);
 step(m,[{...blank(),jump:true,pulses:['jump']},blank()]);assert(!recover.open);
 p.x=recover.x-16;p.y=300;p.vx=p.vy=0;p.attack=null;p.recovery=false;
 for(let i=0;i<25&&!recover.open;i++)step(m,[{...blank(),y:-1,special:i===0,pulses:i===0?['special']:[]},blank()]);
 assert(recover.open);
});
test('maze spikes and enemies damage, invulnerability prevents stacking, defeated enemies stay down',()=>{
 let m=E.newAthleticMatch({p1:0,course:3,seed:7}),p=m.players[0],z=m.course.spikes[0],e=m.course.enemies[0];
 p.x=z.x+10;p.y=z.y;p.ground=true;p.groundOn=m.stage.platforms[1];p.vx=p.vy=0;
 step(m,neutral());assert.equal(p.damage,12);assert(p.inv>0);
 p.x=z.x+10;p.y=z.y;step(m,neutral());assert.equal(p.damage,12);
 p.inv=0;p.stun=0;p.x=e.x;p.y=e.y;p.vx=p.vy=0;
 step(m,neutral());assert.equal(p.damage,21);
 for(let i=0;i<2;i++){
  p.inv=10;p.stun=0;p.ground=true;p.groundOn=m.stage.platforms[1];p.x=e.x-35;p.y=e.y;p.vx=p.vy=0;p.face=1;p.attack=move(p,'attack','side',1);p.attack.t=p.attack.start;e.hit=0;
  step(m,neutral());
 }
 assert.equal(e.hp,0);assert.equal(p.stats.ko,0);
});
test('maze fall resumes at unlocked checkpoint and adds two seconds; camera follows world',()=>{
 let m=E.newAthleticMatch({p1:0,course:3,seed:9}),p=m.players[0];m.course.next=4;
 const gate=m.stage.platforms[3];m.course.walls.find(w=>w.seal==='kick').open=true;
 p.x=gate.x+40;p.y=650;p.ground=false;p.groundOn=null;let f=m.frame;step(m,neutral());
 assert(!m.over&&p.groundOn===gate&&p.x>960&&m.course.falls===1&&m.frame===f+121&&p.damage===0);
 assert(m.course.walls.find(w=>w.seal==='kick').open);
 context.scrollTest=m;assert(vm.runInContext('courseCamera(scrollTest)',context)>0);
 vm.runInContext("draw(scrollTest,$('battle').getContext('2d'))",context);
 delete context.scrollTest;
});
test('athletic mode requires sequential landings, stops on falling, and does not earn KO progress',()=>{
 vm.runInContext("changeMode('athletic');$('athleticCourse').value='1';begin()",context);let m=E.getMatch(),p=m.players[0];assert.equal(IDs.game.dataset.athletic,'true');assert(IDs.trainingTools.hidden);
 const place=gate=>{let pl=m.stage.platforms.find(t=>t.courseGate===gate);p.x=pl.x+pl.w/2;p.y=pl.y;p.ground=true;p.groundOn=pl;p.vx=p.vy=0;step(m,neutral())};
 place(m.course.total);assert.equal(m.course.next,1);assert(!m.over);place(1);assert.equal(m.course.next,2);
 let ko=vm.runInContext('currentKo()',context);p.y=650;p.ground=false;p.groundOn=null;step(m,neutral());assert(m.over&&!m.course.finished);vm.runInContext('trackLocalProgress();showOverlay(true)',context);assert.equal(vm.runInContext('currentKo()',context),ko);assert.equal(IDs.overlayTitle.textContent,'TRY AGAIN');
 vm.runInContext("begin(true)",context);assert.equal(E.getMatch().course.next,1);assert(!E.getMatch().over);E.stop();assert.equal(IDs.game.dataset.athletic,'false');vm.runInContext("changeMode('cpu')",context);
});
test('down air extended reach, longer late contact and early meteor for all fighters',()=>{
 for(let type=0;type<E.FIGHTERS.length;type++)for(let face of [-1,1]){
  let m=make({p1:type,p2:1}),[p,o]=m.players;p.x=480;p.y=200;p.ground=o.ground=false;p.face=face;
  let a=move(p,'attack','down',face);assert(a.active>=7);let h=E.hitbox(p,a);assert(h.y===217&&h.r>20);o.x=p.x+5*face;o.y=h.y+h.r+34;
  a.t=a.start+a.active-1;let hit=E.aerialContact(p,a,o);assert(hit&&!hit.a.meteorHit&&hit.a.label.includes('かすり'));
  o.y=p.y+54;a.t=a.start;hit=E.aerialContact(p,a,o);assert(hit?.a.meteorHit);
 }
});
test('recovery drill places every fighter safely outside both edges of each stage and preserves training options',()=>{
 vm.runInContext("changeMode('training');$('opponent').value='1';$('stage').value='0';$('stocks').value='3';$('difficulty').value='2';begin()",context);
 for(let st=0;st<E.STAGES.length;st++)for(let f=0;f<E.FIGHTERS.length;f++)for(const side of ['left','right']){
  vm.runInContext("settings.p1="+f+";match=newMatch({...settings,stage:"+st+"});match.training.damage=100;match.training.dummy='jump';match.training.hitboxes=true;match.training.trajectory=false;resetTrainingPosition('"+side+"')",context);
  let m=E.getMatch(),p=m.players[0],pl=m.stage.platforms[0];
  assert.equal(m.s.stage,st);assert.equal(p.type,f);assert.equal(p.x,side==='left'?pl.x-64:pl.x+pl.w+64);assert.equal(p.face,side==='left'?1:-1);assert.equal(p.y,pl.y+24);assert(!p.ground);assert(p.jumps>0&&!p.recovery&&!p.dead);assert(p.x>-82&&p.x<1042&&p.y<623);
  assert.equal(m.training.dummy,'jump');assert.equal(m.players[1].damage,100);assert(m.training.hitboxes&&!m.training.trajectory);
  // A deterministic inward drift / jump / directional-special sequence must actually reach a platform.
  let dir=side==='left'?1:-1;
  for(let n=0;n<180;n++){
   let b=blank();b.x=dir*(p.x>pl.x+40&&p.x<pl.x+pl.w-40?0:1);
   if(p.ledge||p.f.role!=='relay'&&n<10)b.jump=true;
   else if(p.f.role==='relay'?n===15:n===20&&p.y>pl.y-40){b.y=-1;b.special=true}
   step(m,[b,blank()]);if(p.dead||p.ground)break;
  }
  assert(p.ground&&!p.dead,'recovery: '+st+' '+f+' '+side);
 }
 E.stop();
});
test('recovery drill scores one landing or ring-out per attempt and does not change KO progress',()=>{
 vm.runInContext("changeMode('training');$('opponent').value='1';$('stage').value='0';begin();resetTrainingPosition('left');match.frame=22;match.players[0].ledge={};updateRecoveryDrill();match.frame=23;updateRecoveryDrill()",context);
 assert.equal(vm.runInContext('recoveryRecords.left.finished',context),0);
 assert(IDs.recoveryFeedback.textContent.includes('崖つかまり 22F'));
 vm.runInContext("match.frame=40;match.players[0].ledge=null;match.players[0].ground=true;updateRecoveryDrill();updateRecoveryDrill()",context);assert.equal(vm.runInContext('recoveryRecords.left.success',context),1);assert(IDs.recoveryFeedback.textContent.includes('最速更新'));
 assert(IDs.recoveryFeedback.textContent.includes('崖つかまり 22F'));
 vm.runInContext("resetTrainingPosition('left');match.players[0].dead=45;updateRecoveryDrill();updateRecoveryDrill()",context);assert.equal(vm.runInContext('recoveryRecords.left.finished',context),2);assert(IDs.recoveryFeedback.textContent.includes('復帰失敗'));assert(!IDs.recoveryFeedback.textContent.includes('崖つかまり'));assert.equal(E.getMatch().players[0].stats.ko,0);
 for(const [side,frame,best] of [['left',44,40],['right',60,60],['right',48,48],['right',56,48]]){
  vm.runInContext(`resetTrainingPosition('${side}');match.frame=${frame};match.players[0].ground=true;updateRecoveryDrill()`,context);
  assert(IDs.recoveryFeedback.textContent.includes(frame+'F'));
  assert.equal(IDs.recoveryFeedback.textContent.includes('最速更新'),frame===best);
  assert.equal(vm.runInContext(`recoveryRecords.${side}.best`,context),best);
 }
 vm.runInContext("resetTrainingPosition('left')",context);
 assert(IDs.recoveryFeedback.textContent.includes('左の成功 2/3 · 最速 40F'));
 vm.runInContext("resetTrainingPosition('right')",context);
 assert(IDs.recoveryFeedback.textContent.includes('右の成功 3/3 · 最速 48F'));
 assert.equal(IDs.switchRecoverySide.hidden,false);
 IDs.switchRecoverySide.onclick();
 assert.equal(IDs.recoveryDrill.value,'left');
 assert(IDs.recoveryFeedback.textContent.includes('左の成功 2/3 · 最速 40F'));
 IDs.switchRecoverySide.onclick();
 assert.equal(IDs.recoveryDrill.value,'right');
 vm.runInContext("clearRecoveryDrill()",context);
 assert.equal(IDs.switchRecoverySide.hidden,true);
 assert.equal(vm.runInContext('recoveryRecords.right.best',context),null);
 vm.runInContext("resetTrainingPosition('normal')",context);assert(IDs.recoveryFeedback.hidden);assert.equal(vm.runInContext('recoveryDrill.active',context),false);E.stop();
});
test('trajectory UI toggle and rendered recorded trace',()=>{let m=make({mode:'training',p1:2,p2:1});let [a,b]=m.players;applyHit(m,a,b,move(a,'heavy','up',1),{x:b.x,y:b.y});for(let i=0;i<24;i++)step(m,neutral());assert(m.launchTrace.points.length>2);context.traceMatch=m;vm.runInContext("draw(traceMatch, $('battle').getContext('2d'));changeMode('training');$('opponent').value='1';$('stage').value='0';$('stocks').value='3';$('difficulty').value='2';begin();$('trajectory').onclick()",context);assert.equal(E.getMatch().training.trajectory,false);E.stop()});
test('five aerial attack direction inputs and hitbox positions for all fighters',()=>{for(let i=0;i<E.FIGHTERS.length;i++){for(let [v,name] of [[{},'neutral'],[{x:1},'front'],[{x:-1},'back'],[{y:-1},'up'],[{y:1},'down']]){let m=make({p1:i}),[a,b]=m.players;a.ground=false;a.groundOn=null;a.x=400;a.y=180;a.face=1;b.x=700;step(m,[input('attack',v),blank()]);let atk=a.attack;assert.equal(atk.airMove,name);let h=E.hitbox(a,atk);if(name==='front')assert(h.x>a.x+30);if(name==='back')assert(h.x<a.x-30);if(name==='up')assert(h.y<a.y-55);if(name==='down')assert(h.y>a.y);if(name==='neutral')assert.equal(h.x,a.x)}}});
test('back air is a high-percent finisher for every fighter and form, with mirrored clean/late contact',()=>{
 for(let type=0;type<E.FIGHTERS.length;type++)for(const form of type===6?['base','beast']:type===11?[0,1,2]:type===5?['glide','anchor']:['base'])for(const face of [-1,1]){
  let m=make({p1:type,p2:1,mode:'training'}),[p,o]=m.players;p.ground=o.ground=false;p.x=480;p.y=o.y=200;p.face=face;
  if(type===6&&form==='beast'){p.energy=100;assert(E.setMorph(m,p,'beast'))}
  if(type===5)p.phase=form;
  if(type===11){for(let j=0;j<form;j++){p.relayLock=0;E.executeAction(m,p,move(p,'special','down',face))}}
  const back=move(p,'attack','back',face),front=move(p,'attack','side',face);
  assert.equal(back.face,-face);assert(back.bairClean>=2&&back.active>back.bairClean);assert(!front.bairClean);
  o.damage=0;let low=E.launchVector(p,o,back);o.damage=100;let high=E.launchVector(p,o,back),fwd=E.launchVector(p,o,front);
  assert(high.power>low.power*2&&Math.abs(high.vx)>Math.abs(fwd.vx)*1.12,JSON.stringify({type,form,high:high.power,front:fwd.power}));
  assert.equal(Math.sign(high.vx),-face);
  p.attack=back;back.t=back.start;o.x=E.hitbox(p,back).x;o.damage=100;combat(m);assert(o.damage>100);assert(m.lastHitInfo.label.includes('撃墜'));let clean=m.lastHitInfo.knockback;
  o.attack=null;o.stun=0;o.inv=0;o.damage=100;p.attack=move(p,'attack','back',face);p.attack.t=p.attack.start+p.attack.active-1;o.x=E.hitbox(p,p.attack).x;o.y=p.y;combat(m);
  assert(m.lastHitInfo.label.includes('持続'));assert(m.lastHitInfo.knockback<clean*.8);assert.equal(Math.sign(o.vx),-face);
 }
});
test('rear attack at the ledge can KO at high percent without a full power meter',()=>{
 for(const face of [-1,1]){
  let m=make({p1:0,p2:1,stage:0}),[p,o]=m.players;p.ground=o.ground=false;p.face=face;p.x=face===1?320:640;p.y=o.y=310;
  p.attack=move(p,'attack','back',face);p.attack.t=p.attack.start;o.x=E.hitbox(p,p.attack).x;o.damage=125;p.powerMeter=0;p.vx=p.vy=0;combat(m);
  assert(o.damage>125);assert(p.powerMeter<100);for(let i=0;i<110&&!o.dead;i++)step(m,neutral());assert(o.dead||o.lives<3);
 }
});
test('clean down-air meteor, late hit and side graze use distinct launch',()=>{for(let type=0;type<E.FIGHTERS.length;type++){for(let clean of [true,false]){let m=make({p1:type,p2:1}),[a,b]=m.players;a.ground=b.ground=false;a.x=100;a.y=200;b.x=105;b.y=250;b.damage=80;a.attack=move(a,'attack','down',1);a.attack.t=a.attack.start+(clean?0:a.attack.active-1);combat(m);assert(b.damage>80);assert(clean?b.vy>0:b.vy<0);assert(clean?m.lastHitInfo.label.includes('メテオ'):m.lastHitInfo.label.includes('かすり'));let damage=b.damage;combat(m);assert.equal(b.damage,damage)}}});
test('BOLT forward-air meteor only below fist during early frames',()=>{for(let below of [true,false]){let m=make({p1:2,p2:1}),[a,b]=m.players;a.ground=b.ground=false;a.x=100;a.y=200;b.x=140;b.y=below?237:200;b.damage=75;a.attack=move(a,'attack','side',1);a.attack.t=a.attack.start;combat(m);assert(b.damage>75);assert(below?b.vy>0:b.vy<0);assert.equal(m.lastHitInfo.label.includes('メテオ'),below)}});
test('render each aerial pose and meteor hitbox',()=>{let m=make({mode:'training',p1:2});let a=m.players[0];a.ground=false;m.training.hitboxes=true;context.airMatch=m;for(let d of ['neutral','side','back','up','down']){a.attack=move(a,'attack',d,1);a.attack.t=a.attack.start;vm.runInContext("draw(airMatch, $('battle').getContext('2d'))",context)}});
test('NOVA real input morph and cancel; no free jumps or recovery',()=>{let m=make({mode:'training',p1:6,p2:6}),[a,b]=m.players;a.x=400;b.x=700;a.ground=false;a.groundOn=null;a.y=120;a.jumps=0;a.recovery=true;a.energy=100;a.damage=67;let f=a.f;step(m,[input('special',{y:1}),blank()]);assert.equal(a.form,'base');for(let i=0;i<18;i++)step(m,neutral());assert.equal(a.form,'beast');assert(a.f.weight>f.weight&&a.f.speed<f.speed);assert.equal(b.form,'base');assert.equal(a.damage,67);assert.equal(a.jumps,0);assert.equal(a.recovery,true);assert.equal(a.inv,0);assert.equal(a.lives,3);a.x=400;a.y=m.stage.platforms[0].y;a.ground=true;a.groundOn=m.stage.platforms[0];a.attack=null;a.landing=0;a.vy=0;step(m,[input('special',{y:1}),blank()]);for(let i=0;i<11;i++)step(m,neutral());assert.equal(a.form,'base');assert(a.morphLock>0&&a.energy<50);assert.equal(a.f,f)});
test('NOVA independent stats and full set of two-form moves',()=>{let m=make({p1:6}),a=m.players[0];a.energy=100;let combos=[['attack',true,['neutral','side','up','down','dash']],['attack',false,['neutral','side','back','up','down']],['heavy',true,['side','up','down']],['special',true,['neutral','side','up','down']]];let records=[];for(let form of ['base','beast']){if(form==='beast')assert(E.setMorph(m,a,'beast'));let row=[];for(let [k,g,dirs] of combos){a.ground=g;for(let d of dirs){let v=move(a,k,d,1);assert(v.start>0&&v.end>=v.start+v.active&&Number.isFinite(v.r));row.push([v.start,v.active,v.end,v.dmg,v.k,v.r,v.angle,v.label,v.projectile])}}records.push(row)}assert(records[0].every((v,i)=>JSON.stringify(v)!==JSON.stringify(records[1][i])));assert(records[1][10][3]>records[0][10][3]);assert.equal(E.FIGHTERS[6].style,'swift')});
test('NOVA cannot transform below threshold, during cooldown or after interrupted startup',()=>{let m=make({p1:6}),[a,b]=m.players;a.energy=0;E.executeAction(m,a,move(a,'special','down',1));assert.equal(a.form,'base');a.energy=100;a.morphLock=20;assert(!E.setMorph(m,a,'beast'));a.morphLock=0;step(m,[input('special',{y:1}),blank()]);for(let i=0;i<5;i++)step(m,neutral());applyHit(m,b,a,move(b,'attack','neutral',-1),{x:a.x,y:a.y-20});for(let i=0;i<45;i++)step(m,neutral());assert.equal(a.form,'base')});
test('NOVA meter charges on combat, depletes and resets on KO',()=>{let m=make({p1:6,mode:'training'}),[a,b]=m.players;a.energy=0;applyHit(m,a,b,move(a,'attack','side',1),{x:b.x,y:b.y-20});assert(a.energy>5);a.energy=100;assert(E.setMorph(m,a,'beast'));a.energy=.1;m.freeze=0;step(m,neutral());assert.equal(a.form,'base');assert(a.morphLock>0);a.energy=100;a.morphLock=0;assert(E.setMorph(m,a,'beast'));E.ko(m,a);for(let i=0;i<46;i++)step(m,neutral());assert.equal(a.form,'base');assert.equal(a.f,E.FIGHTERS[6]);assert(a.energy>=55&&a.energy<56);assert.equal(a.morphLock,0)});
test('NOVA beast aerial meteor, both appearances and dual move guide render',()=>{let m=make({p1:6,mode:'training'}),[a,b]=m.players;a.energy=100;assert(E.setMorph(m,a,'beast'));a.ground=b.ground=false;a.x=100;a.y=200;b.x=105;b.y=250;b.damage=80;a.attack=move(a,'attack','down',1);a.attack.t=a.attack.start;combat(m);assert(b.vy>0&&m.lastHitInfo.label.includes('メテオ'));context.novaMatch=m;vm.runInContext("draw(novaMatch, $('battle').getContext('2d'));choose(6)",context);assert(IDs.moveTable.innerHTML.includes('通常形態')&&IDs.moveTable.innerHTML.includes('獣装形態'))});
test('every creature silhouette renders idle, directional attacks, grabs and hit poses in both directions',()=>{vm.runInContext("for(let i=0;i<FIGHTERS.length;i++){let p=fighter(0,i,0,0,3);for(let form of i===6?['base','beast']:['base']){p.form=form;p.f=form==='beast'?NOVA_BEAST:FIGHTERS[i];for(let face of [-1,1]){p.face=face;p.attack=null;avatar($('battle').getContext('2d'),p,100,100,1,face,8);for(let [kind,dirs] of [['attack',['neutral','side','back','up','down']],['heavy',['side','up','down']],['special',['neutral','side','up','down']],['grab',['side']]])for(let dir of dirs){p.ground=kind==='grab';p.attack=move(p,kind,dir,face);p.attack.t=p.attack.start;avatar($('battle').getContext('2d'),p,100,100,1,face,8)}p.attack=null;p.stun=12;avatar($('battle').getContext('2d'),p,100,100,1,face,9);p.stun=0}}}",context)});
const pointer=(el,type,id,x,y)=>{for(let f of el.handlers[type]||[])f({pointerId:id,clientX:x,clientY:y,preventDefault:no})};
const button=a=>touchButtons.find(x=>x.dataset.act===a);
const sample=()=>vm.runInContext('inputFor(0)',context);
const clearTouch=()=>vm.runInContext('clearInput()',context);
test('two-finger tap retains stick direction if stick releases before attack',()=>{clearTouch();pointer(IDs.stick,'pointerdown',10,83,50);pointer(button('attack'),'pointerdown',20,50,50);pointer(IDs.stick,'pointerup',10,83,50);pointer(button('attack'),'pointerup',20,50,50);let b=sample();assert(b.attack&&b.pulses.includes('attack'));assert.equal(b.x,0);assert(b.dirs.attack.x>.9);let m=make();step(m,[b,blank()]);assert.equal(m.players[0].attack.dir,'side');clearTouch()});
test('flick overrides snapshot immediately and release never queues it twice',()=>{clearTouch();pointer(IDs.stick,'pointerdown',10,83,50);pointer(button('special'),'pointerdown',20,50,50);pointer(button('special'),'pointermove',20,50,22);let b=sample();assert(b.special&&b.dirs.special.y===-1);assert.equal(b.dirs.special.x,0);assert(b.x>.9);vm.runInContext('tapQueue.clear();touchDirs={}',context);pointer(button('special'),'pointerup',20,50,22);assert(!sample().special&&!sample().pulses.includes('special'));clearTouch()});
test('flick cancellation and duplicate pointer release do not fire or stick',()=>{clearTouch();pointer(button('heavy'),'pointerdown',21,50,50);pointer(button('heavy'),'pointercancel',21,50,50);pointer(button('heavy'),'pointerup',21,50,50);assert(!sample().heavy);pointer(button('guard'),'pointerdown',22,50,50);pointer(button('guard'),'pointerdown',23,50,50);pointer(button('guard'),'pointerup',22,50,50);vm.runInContext('tapQueue.clear();touchDirs={}',context);assert(sample().guard);pointer(button('guard'),'lostpointercapture',23,50,50);assert(!sample().guard);clearTouch()});
test('down-jump captured on pointerdown passes exactly one platform after stick release',()=>{clearTouch();let m=make({mode:'training'}),p=m.players[0],pl=m.stage.platforms[1];p.x=pl.x+pl.w/2;p.y=pl.y;p.ground=true;p.groundOn=pl;p.vx=p.vy=0;pointer(IDs.stick,'pointerdown',10,50,85);pointer(button('jump'),'pointerdown',20,50,50);pointer(IDs.stick,'pointerup',10,50,85);pointer(button('jump'),'pointerup',20,50,50);let b=sample();assert.equal(b.y,0);assert(b.dirs.jump.y>.9);step(m,[b,blank()]);assert.equal(p.dropThrough,pl);for(let i=0;i<60;i++)step(m,neutral());assert.equal(p.groundOn,m.stage.platforms[0]);clearTouch()});
test('all dark fantasy backgrounds render and preserve original collision geometry',()=>{assert.deepEqual(JSON.parse(JSON.stringify(E.STAGES.slice(0,3).map(s=>s.platforms))),[[{x:228,y:379,w:504,h:38,main:true},{x:265,y:284,w:174,h:12},{x:521,y:284,w:174,h:12}],[{x:174,y:380,w:612,h:38,main:true},{x:407,y:263,w:146,h:12}],[{x:263,y:390,w:434,h:39,main:true},{x:159,y:310,w:137,h:12},{x:664,y:310,w:137,h:12},{x:405,y:223,w:150,h:12}]]);assert.equal(new Set(E.STAGES.map(s=>s.theme)).size,E.STAGES.length);vm.runInContext("for(let stage=0;stage<STAGES.length;stage++){let m=newMatch({stage,p1:0,p2:6,mode:'training',stocks:3});draw(m,$('battle').getContext('2d'));draw(m,$('battle').getContext('2d'))}",context)});
test('stage roster, deterministic random draw, and fixed-stage preservation',()=>{
 assert.equal(E.STAGES.length,6);let selected=new Set();
 for(let seed=0;seed<300;seed++){let a=make({stage:-1,seed}),b=make({stage:-1,seed});assert.equal(a.s.stage,b.s.stage);assert.equal(a.stage.name,E.STAGES[a.s.stage].name);selected.add(a.s.stage)}
 assert.equal(selected.size,E.STAGES.length);
 for(let stage=0;stage<E.STAGES.length;stage++){let m=make({stage}),p=m.stage.platforms;assert.equal(m.s.stage,stage);assert.equal(p.filter(v=>v.main).length,1);assert(p[0].main);for(let v of p){assert(v.x>=0&&v.x+v.w<=960&&v.y>0&&v.y<540);assert(p.some(w=>w.x===960-v.x-v.w&&w.y===v.y&&w.w===v.w))}}
 assert(E.STAGES.some(s=>s.platforms.length===1));assert(E.STAGES.some(s=>s.platforms[0].w>=740));
 vm.runInContext("changeMode('training');$('stage').value='-1';$('stage').onchange();begin();",context);let before=E.getMatch().s.stage;IDs.resetTraining.onclick();assert.equal(E.getMatch().s.stage,before);assert.equal(IDs.stageDescription.textContent,'全6ステージから対戦ごとに抽選');E.stop();
 IDs.stage.value='3';IDs.stage.onchange();assert(IDs.stageDescription.textContent.includes('浮遊台なし'));IDs.stage.value='-1';IDs.stage.onchange();
});
test('hidden fighters unlock through accessible local challenge, training KO and weak CPU',()=>{
 let m=make({mode:'training'});let p=m.players[1];E.ko(m,p);assert.equal(m.players[0].stats.ko,1);
 vm.runInContext("guestProgress={ko:2,unlocked:[]};selected=0;scene='menu';profileRefreshLocks()",context);
 assert.equal(IDs.homeChallenge.hidden,true);assert.equal(IDs.homeLogin.hidden,false);
 vm.runInContext("addLocalKo(1)",context);assert.equal(IDs.homeChallenge.hidden,false);assert.match(IDs.homeChallengeDetail.textContent,/1体/);
 IDs.homeChallengeStart.onclick();let q=E.getMatch();assert(q&&q.s.challenge===6);assert.equal(q.players[1].lives,1);assert.equal(q.players[0].lives,3);
 assert.equal(IDs.ceremony.hidden,false);assert.equal(IDs.ceremony.dataset.phase,'intro');assert.equal(vm.runInContext('paused',context),true);
 assert(!IDs.ceremonyTitle.textContent.includes('YOD'));IDs.ceremonyContinue.onclick();assert(IDs.ceremony.hidden);assert.equal(vm.runInContext('paused',context),false);
 let attacks=0;q.players[1].x=q.players[0].x+40;for(let f=1;f<=240;f++){q.frame=f;if(E.challengeCpu(q,q.players[1],q.players[0]).attack)attacks++}assert(attacks<=2);
 q.over=true;q.winner=0;vm.runInContext('trackLocalProgress();',context);assert(vm.runInContext('unlockedFighter(6)',context));assert.equal(IDs.ceremony.dataset.phase,'reveal');assert.equal(IDs.ceremonyTitle.textContent,'YOD 参戦！！！');IDs.ceremonyContinue.onclick();assert(IDs.ceremony.hidden);E.stop();assert.equal(IDs.homeChallenge.hidden,true);
 vm.runInContext('guestProgress.unlocked=HIDDEN_FIGHTERS.map(a=>a.id);profileRefreshLocks()',context)
});
test('home challenger and login prompts reflect saved progress, guest separation and multiple candidates',()=>{
 vm.runInContext("guestProgress={ko:15,unlocked:[6]};profileData=null;profileRefreshLocks()",context);assert.equal(IDs.homeProgress.hidden,false);assert.match(IDs.homeChallengeDetail.textContent,/2体/);
 vm.runInContext("profileData={stats:{totalKo:7},unlocked:[6],achievements:[],titleName:''};profileRefreshLocks()",context);assert.equal(IDs.homeLogin.hidden,true);assert.equal(IDs.homeProgress.hidden,true);
 vm.runInContext("profileData.stats.totalKo=8;profileRefreshLocks()",context);assert.equal(IDs.homeProgress.hidden,false);assert.match(IDs.homeChallengeDetail.textContent,/1体/);
 vm.runInContext("profileData=null;guestProgress={ko:0,unlocked:HIDDEN_FIGHTERS.map(a=>a.id)};profileRefreshLocks()",context);assert.equal(IDs.homeChallenge.hidden,true);assert.equal(IDs.homeLogin.hidden,false);
 assert.equal(typeof IDs.homeLoginButton.onclick,'function');
});
test('hidden names are masked in roster and selection, restored after unlock; alternate paths are OR conditions',()=>{
 const oldQuery=context.document.querySelectorAll,opts=IDs.opponent.options,oldValue=IDs.opponent.value;
 const cards=E.FIGHTERS.map(()=>{let name=el(),type=el();return {...el(),name,type,querySelector:k=>k==='span'?name:type}});
 context.document.querySelectorAll=q=>q==='.fighter'?cards:oldQuery(q);
 IDs.opponent.options=E.FIGHTERS.map((f,i)=>({value:i,textContent:f.name}));IDs.opponent.value='6';
 try{vm.runInContext("guestProgress={ko:0,unlocked:[],athletic:0};profileData=null;selected=0;profileRefreshLocks()",context);
  assert.equal(cards[6].name.textContent,'？？？');assert.equal(cards[6].type.textContent,'未解放');assert.equal(IDs.opponent.options[6].textContent,'？？？');assert(IDs.opponent.options[6].disabled);assert.equal(IDs.opponent.value,'0');
  for(const field of ['totalKo','comments','likes','athletic']){for(const h of E.HIDDEN_FIGHTERS){const threshold=h[field==='totalKo'?'ko':field];assert(vm.runInContext("challengeReady(HIDDEN_FIGHTERS.find(x=>x.id==="+h.id+"),"+JSON.stringify({[field]:threshold})+")",context));assert(!vm.runInContext("challengeReady(HIDDEN_FIGHTERS.find(x=>x.id==="+h.id+"),"+JSON.stringify({[field]:threshold-1})+")",context))}}
  vm.runInContext("guestProgress={ko:0,unlocked:[6],athletic:8};profileRefreshLocks()",context);
  assert.equal(cards[6].name.textContent,'YOD');assert.equal(IDs.opponent.options[6].disabled,false);assert.equal(vm.runInContext('readyChallenges().length',context),4);
 }finally{context.document.querySelectorAll=oldQuery;IDs.opponent.options=opts;IDs.opponent.value=oldValue;vm.runInContext("guestProgress={ko:0,unlocked:HIDDEN_FIGHTERS.map(a=>a.id)};profileRefreshLocks()",context)}
});
test('athletic attempt counts once for meaningful play, no credit from fall penalty alone',()=>{
 vm.runInContext("guestProgress={ko:0,unlocked:HIDDEN_FIGHTERS.map(a=>a.id),athletic:0};changeMode('athletic');$('athleticCourse').value='3';begin()",context);
 let m=E.getMatch();m.course.falls=2;m.frame=1200;vm.runInContext('trackLocalProgress()',context);assert.equal(vm.runInContext('guestProgress.athletic',context),0);
 m.frame=1440;vm.runInContext('trackLocalProgress();trackLocalProgress()',context);assert.equal(vm.runInContext('guestProgress.athletic',context),1);E.stop();assert.equal(vm.runInContext('guestProgress.athletic',context),1);
 vm.runInContext("changeMode('cpu')",context);
});
test('gimmick-on same-seed full-roster mirrored matchup sweep',()=>{
 let pairs=0,games=0,w=[0,0],draws=0;
 for(let stage=0;stage<E.STAGES.length;stage++)for(let p1=0;p1<E.FIGHTERS.length;p1++)for(let p2=p1;p2<E.FIGHTERS.length;p2++){
 let seed=902+stage*100+p1*E.FIGHTERS.length+p2;
 for(const [a,b] of p1===p2?[[p1,p2]]:[[p1,p2],[p2,p1]]){
  let m=make({stage,p1:a,p2:b,seed,gimmicks:true});
  for(let i=0;i<22000&&!m.over;i++){let [u,v]=m.players;step(m,[cpu(m,u,v,4),cpu(m,v,u,4)]);assert(m.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.damage)))}
  assert(m.over);assert(!m.stage.platforms[0].disabled);games++;if(m.winner<0)draws++;else w[m.winner]++;
 }
 if(p1!==p2)pairs++;
 }
 assert.equal(games,E.STAGES.length*E.FIGHTERS.length**2);assert.equal(pairs,E.STAGES.length*E.FIGHTERS.length*(E.FIGHTERS.length-1)/2);
 console.log(JSON.stringify({gimmickGames:games,pairedMatchups:pairs,seatWins:w,draws}));
});
test('paired same-seed left/right match coverage for every stage',()=>{assert.equal(pairedOutcomes.size,2*E.STAGES.length*E.FIGHTERS.length*(E.FIGHTERS.length-1)/2);assert([...pairedOutcomes.values()].every(v=>v.length===2));assert.equal(seatWins[0]+seatWins[1]+draws,games);assert(stageWins.every((row,i)=>row.reduce((a,b)=>a+b,0)+stageDraws[i]===2*E.FIGHTERS.length**2))});
test('GOROBRAWL roster names and Yoda transform persist in match and result',()=>{assert.deepEqual(Array.from(E.FIGHTERS,f=>f.name),['HAM','TEM','TKH','KEV','TNK','AOB','YOD','AMA','MNM','KZ','OKD','IKS','INM','GNI','KRS','MMN','YOM','CHA','GMD','NMD','YMR','OMA','CYO','AOS','OSY']);assert.deepEqual(Array.from(E.FIGHTERS,f=>f.role),['rush','ranged','power','trap','grappler','phase','morph','charge','command','wing','duet','relay','chain','resonance','martial','glider','trickdog','blood','dual','flameform','relic','limitblade','threshold','oath','harvest']);assert.equal(E.NOVA_BEAST.name,'YOD');vm.runInContext("changeMode('training');choose(6);$('opponent').value='0';$('stage').value='0';$('stocks').value='3';$('difficulty').value='2';begin();match.players[0].energy=100;setMorph(match,match.players[0],'beast');hud()",context);let m=E.getMatch();assert.equal(m.players[0].f.name,'YOD');assert.equal(m.players[0].form,'beast');assert(IDs.n0.textContent.includes('YOD'));assert(m.lastEvent.includes('YOD'));m.winner=0;m.over=true;vm.runInContext('showOverlay(true)',context);assert.equal(IDs.overlayTitle.textContent,'YOD WIN!');assert(IDs.resultStats.textContent.includes('HAM'));E.stop();let html=fs.readFileSync(process.argv[2],'utf8');assert(html.includes('<title>GOROBRAWL — 語録ブロウル</title>'));assert(!html.includes('NOVA / BEAST'))});

test('jump reserves, seven aerial jumps, and no additional mid-air jump',()=>{for(let type=0;type<E.FIGHTERS.length;type++){let m=make({p1:type}),p=m.players[0];assert.equal(p.jumps,p.f.airJumps+1);step(m,[input('jump'),blank()]);assert.equal(p.jumps,p.f.airJumps);for(let i=0;i<p.f.airJumps;i++){step(m,neutral());step(m,[input('jump'),blank()]);assert.equal(p.jumps,p.f.airJumps-i-1)}step(m,neutral());let v=p.vy;step(m,[input('jump'),blank()]);assert.equal(p.jumps,0);assert(p.vy>=v)}assert.equal(E.FIGHTERS[9].airJumps,7)});
test('fall speeds maintain light/weight distinction and sword tip range',()=>{let m=make({p1:8}),[p,o]=m.players;p.ground=true;p.face=1;p.x=400;let a=move(p,'heavy','side',1),h=E.hitbox(p,a);assert(h.x-p.x>135&&a.tip);assert(E.FIGHTERS[0].fall<E.FIGHTERS[2].fall*.7);assert(E.FIGHTERS[9].fall<E.FIGHTERS[2].fall*.6);o.x=h.x;o.y=p.y;assert(E.touches(h,o));o.x=p.x+25;assert(!E.touches(h,o))});
test('AMA charge, cancel, and charge-dependent projectile',()=>{let m=make({p1:7}),[p,o]=m.players;p.x=350;o.x=650;step(m,[input('special'),blank()]);for(let i=0;i<65;i++)step(m,neutral());assert(p.energy>35&&p.charging);step(m,[input('guard'),blank()]);assert(!p.charging&&p.energy>35);step(m,neutral());let a=move(p,'special','neutral',1);assert(a.chargeFire&&a.dmg>10);step(m,[input('special'),blank()]);assert.equal(p.energy,0);for(let i=0;i<12;i++)step(m,neutral());assert(m.bolts.some(b=>b.a.dmg>10))});
test('MNM command cycles and consumes magic, insufficient energy cannot cast',()=>{let m=make({p1:8}),[p,o]=m.players;p.x=350;o.x=650;step(m,[input('special',{y:1}),blank()]);for(let i=0;i<12;i++)step(m,neutral());assert.equal(p.spell,1);let a=move(p,'special','neutral',1);assert(a.label.includes('氷槍'));step(m,[input('special'),blank()]);assert(p.energy<80);for(let i=0;i<15;i++)step(m,neutral());assert(m.bolts.some(b=>b.a.label.includes('氷槍')));p.energy=0;assert.equal(move(p,'special','neutral',1).action,'empty')});

test('online client room state, player input, spectator read-only and result',()=>{context.location={protocol:'http:',host:'localhost'};context.WebSocket=class{constructor(){this.readyState=1;this.sent=[]}send(v){this.sent.push(JSON.parse(v))}close(){this.readyState=3}};vm.runInContext("openOnline();connectRoom(true);roomSocket.onopen();roomSocket.onmessage({data:JSON.stringify({type:'welcome',id:'me'})});roomSocket.onmessage({data:JSON.stringify({type:'room',room:{code:'ABC123',count:3,stage:0,running:true,seats:[{id:'me',label:'PLAYER 1',fighter:7},{id:'other',label:'PLAYER 2',fighter:9}]}})});let wireMatch=newMatch({stage:0,mode:'online',p1:7,p2:9,stocks:3});roomSocket.onmessage({data:JSON.stringify({type:'snapshot',matchId:'test',match:wireMatch})});onlineTick(100);",context);assert.equal(E.getMatch().players[0].f.name,'AMA');assert.equal(vm.runInContext("roomSocket.sent.at(-1).type",context),'input');vm.runInContext("onlineSeat=-1;let sentCount=roomSocket.sent.length;onlineTick(200);",context);assert.equal(vm.runInContext("roomSocket.sent.length===sentCount",context),true);vm.runInContext("wireMatch.over=true;wireMatch.winner=1;roomSocket.onmessage({data:JSON.stringify({type:'snapshot',matchId:'test',match:wireMatch})})",context);assert.equal(IDs.overlayTitle.textContent,'KZ WIN!');vm.runInContext("returnOnline(false);roomSocket=null;mode='cpu'",context);E.stop()});
test('lobby avatar selection and move clamp, rate limit and seat lock',()=>{vm.runInContext("openOnline();connectRoom(true);onlineId='me';roomState={code:'ROOM',count:1,stage:0,running:false,seats:[null,null],members:[{id:'me',label:'PLAYER 1234',seat:-1,avatar:0,x:.5,y:.65}]};renderRoom();lobbyAvatarSet(8);lobbyAvatarSet(9);lobbyMove(-7,9,1000);lobbyMove(.5,.5,1100)",context);const messages=vm.runInContext("roomSocket.sent",context);assert.equal(messages.at(-2).type,'profile');assert.equal(messages.at(-2).avatar,9);assert(!messages.some(m=>m.type==='profile'&&m.avatar===8));assert.equal(messages.at(-1).type,'lobbyMove');assert.equal(messages.at(-1).x,.09);assert.equal(messages.at(-1).y,.92);assert.equal(vm.runInContext("onlineSeat=0;lobbyMove(.3,.4,2000)",context),false);assert.equal(vm.runInContext("onlineSeat=-1;roomState.running=true;lobbyMove(.3,.4,3000)",context),false);vm.runInContext("roomSocket=null;roomState=null;endToMenu()",context)});
test('player name stored, synced on welcome and updated without replacing avatar',()=>{
 const storage=new Map();context.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 vm.runInContext("openOnline();$('entryName').value='  団長  ';connectRoom(true);roomSocket.onmessage({data:JSON.stringify({type:'welcome',id:'me'})});roomState={code:'ROOM',count:2,stage:0,running:false,seats:[{id:'me',label:'団長',fighter:7},null],members:[{id:'me',label:'団長',seat:0,avatar:8,x:.5,y:.65},{id:'other',label:'友達',seat:-1,avatar:9,x:.6,y:.65}]};renderRoom()",context);
 assert.equal(storage.get('gorobrawl.playerName'),'団長');assert.equal(vm.runInContext("roomSocket.sent.at(-1).name",context),'団長');
 assert.equal(IDs.seatName0.textContent,'団長（自分）');assert.equal(vm.runInContext("lobbyActors.get('other').label.textContent",context),'友達');
 vm.runInContext("roomState.members[1].label='別名';renderRoom();lobbyNameSet('  新しい名前  ')",context);assert.equal(vm.runInContext("lobbyActors.get('other').label.textContent",context),'別名');assert.equal(vm.runInContext("roomSocket.sent.at(-1).name",context),'新しい名前');assert.equal(storage.get('gorobrawl.playerName'),'新しい名前');
 vm.runInContext("openOnline()",context);assert.equal(IDs.entryName.value,'新しい名前');assert.equal(vm.runInContext("cleanLobbyName('あ'.repeat(30)).length",context),16);
});
test('ring floor tap sends atomic watch placement, correct win streak labels and local QR',()=>{
 context.URL=URL;context.TextEncoder=TextEncoder;context.location.href='https://gorobrawl.trombonedaidai.workers.dev/';
 vm.runInContext("openOnline();connectRoom(true);onlineId='me';onlineSeat=0;roomState={code:'ABCDEF123456',count:2,stage:0,hostId:'me',stocks:2,seconds:60,running:false,seats:[{id:'me',label:'A',fighter:7,wins:3,streak:2},null],members:[]};renderRoom();lobbyFloorAction(.8,.7);showRoomInvite()",context);
 const msg=vm.runInContext("roomSocket.sent.at(-1)",context);assert.equal(msg.type,'watch');assert.equal(msg.x,.8);assert.equal(msg.y,.7);assert.equal(IDs.seatRecord0.textContent,'3勝 · 2連勝中');assert.equal(IDs.inviteURL.value,'https://gorobrawl.trombonedaidai.workers.dev/?room=ABCDEF123456');assert(IDs.inviteQR.width>100);assert.equal(IDs.invitePanel.hidden,false);
 assert.equal(vm.runInContext("GoroQR.create(roomInviteURL(),{errorCorrectionLevel:'M'}).modules.get(0,0)",context),1);
 vm.runInContext("commentLast=0;sendChat('語録のテスト');appendChat({label:'A',text:'テスト'})",context);assert.equal(vm.runInContext("roomSocket.sent.at(-1).text",context),'語録のテスト');assert.equal(vm.runInContext("commentRows.at(-1).text",context),'テスト');assert.equal(vm.runInContext("sendChat('連投')",context),false)
});
test('online result has one room button, frozen final canvas and exactly one fanfare',()=>{
 let paints=0,randomCalls=0,starts=0,stops=0;const oldClear=ctx.clearRect,oldRandom=Math.random;
 ctx.clearRect=()=>paints++;Math.random=()=>{randomCalls++;return .5};context.resultSource={state:'running',destination:{},createBufferSource(){return {connect:no,start(){starts++},stop(){stops++}}}};
 try{
 vm.runInContext("openOnline();connectRoom(true);onlineId='me';onlineSeat=0;onlineLatest=newMatch({stage:0,mode:'online',p1:0,p2:4,stocks:1});onlineLatest.over=true;onlineLatest.winner=1;onlineLatest.shake=12;sound=resultSource;resultAudioBuffer={};muted=false;enterOnlineMatch();loop(100);loop(116);loop(132);showOverlay(true)",context);
 assert.equal(IDs.rematch.hidden,true);assert.equal(IDs.back.hidden,false);assert.equal(IDs.back.textContent,'ルームへ');assert.equal(IDs.resume.hidden,true);assert.equal(paints,1);assert.equal(randomCalls,0);assert.equal(starts,1);
 vm.runInContext("$('audio').onclick();$('audio').onclick();showOverlay(true)",context);assert.equal(stops,1);assert.equal(starts,1);
 vm.runInContext("returnOnline(false);changeMode('cpu');$('opponent').value='4';$('stage').value='0';$('stocks').value='1';$('difficulty').value='2';begin();match.over=true;match.winner=0;showOverlay(true)",context);
 assert.equal(IDs.rematch.hidden,false);assert.equal(IDs.rematch.textContent,'再戦');assert.equal(IDs.back.textContent,'選択へ');assert.equal(starts,2);
 vm.runInContext("endToMenu();sound=null;resultAudioBuffer=null",context);assert.equal(stops,2);
 }finally{ctx.clearRect=oldClear;Math.random=oldRandom}
});
test('ring P2 can start; host in lounge cannot; practice remains local during a live match',()=>{
 vm.runInContext("openOnline();connectRoom(true);onlineId='me';onlineSeat=-1;roomState={code:'ABCDEF123456',count:3,stage:1,hostId:'me',stocks:2,seconds:60,running:false,seats:[{id:'a',label:'A',fighter:0,seat:0},{id:'b',label:'B',fighter:1,seat:1}],members:[{id:'me',label:'Me',zone:'lounge',seat:-1,x:.5,y:.7}]};renderRoom()",context);
 assert.equal(IDs.onlineStart.disabled,true);assert.equal(IDs.readyTitle.textContent,'READY TO FIGHT');assert.equal(IDs.myLocation.textContent,'交流ラウンジ');assert.equal(IDs.loungeCount.textContent,'1人');
 vm.runInContext("onlineSeat=1;renderRoom()",context);assert.equal(IDs.onlineStart.disabled,false);
 vm.runInContext("onlineSeat=-1;lobbyFloorAction(.6,.7,'practice')",context);assert.equal(vm.runInContext("roomSocket.sent.at(-1).zone",context),'practice');
 vm.runInContext("roomState.running=true;roomState.members[0].zone='practice';renderRoom();$('onlineFighter').value='7';$('practiceFighter').value='9';$('practiceLevel').value='3';startRoomPractice()",context);
 assert.equal(IDs.practiceCount.textContent,'1人');assert.equal(IDs.myLocation.textContent,'個人練習室');assert.equal(vm.runInContext("roomPractice&&mode==='training'&&match.training.dummy==='cpu'&&match.s.p1===7&&match.s.p2===9",context),true);
 vm.runInContext("roomSocket.onmessage({data:JSON.stringify({type:'snapshot',matchId:'other',match:newMatch({stage:0,p1:0,p2:1,stocks:1,mode:'online'})})})",context);assert.equal(vm.runInContext("match.s.mode",context),'training');
 vm.runInContext("$('exit').onclick()",context);assert.equal(vm.runInContext("scene==='lobby'&&!roomPractice&&myZone()==='practice'",context),true);
 vm.runInContext("endToMenu()",context)
});
test('ready dock follows readiness, seat and match state without a duplicate start button',()=>{
 vm.runInContext("openOnline();connectRoom(true);onlineId='me';onlineSeat=1;roomState={code:'ABCDEF123456',count:2,stage:0,hostId:'other',stocks:3,seconds:60,running:false,seats:[{id:'other',label:'A',fighter:0,seat:0},{id:'me',label:'B',fighter:1,seat:1}],members:[]};renderRoom()",context);
 assert.equal(IDs.readyStrip.dataset.ready,'true');assert.equal(IDs.roomPanel.dataset.ready,'true');assert.equal(IDs.onlineStart.disabled,false);assert.equal(IDs.onlineStart.hidden,false);
 vm.runInContext("onlineSeat=-1;renderRoom()",context);assert.equal(IDs.onlineStart.hidden,true);assert.equal(IDs.readyStrip.dataset.ready,'true');
 vm.runInContext("roomState.running=true;renderRoom()",context);assert.equal(IDs.readyStrip.dataset.ready,'false');assert.equal(IDs.roomPanel.dataset.ready,'false');assert.equal(IDs.viewMatch.hidden,false);
 vm.runInContext("roomState.running=false;roomState.seats[1]=null;renderRoom()",context);assert.equal(IDs.readyStrip.dataset.ready,'false');assert.equal(IDs.onlineStart.disabled,true);
 vm.runInContext("openOnline()",context);assert.equal(IDs.readyStrip.dataset.ready,'false');assert.equal(IDs.roomPanel.hidden,true);assert.equal((fs.readFileSync(process.argv[2],'utf8').match(/id="onlineStart"/g)||[]).length,1);
});
test('stick recovers from global release, missing capture, iOS touch end and rotation without breaking long hold',()=>{
 clearTouch();pointer(IDs.stick,'pointerdown',30,85,50);assert(sample().x>.9);
 for(let i=0;i<240;i++)assert(sample().x>.9);
 for(const f of listeners.pointerup||[])f({pointerId:99});assert(sample().x>.9);
 for(const f of listeners.pointerup||[])f({pointerId:30});assert.equal(sample().x,0);
 pointer(IDs.stick,'pointerdown',31,10,50);for(const f of IDs.stick.handlers.touchstart)f({changedTouches:[{identifier:4}]});
 for(const f of listeners.touchend||[])f({touches:[{identifier:4}]});assert(sample().x<-.9);
 for(const f of listeners.touchend||[])f({touches:[{identifier:7}]});assert.equal(sample().x,0);
 let captured=true;IDs.stick.hasPointerCapture=()=>captured;IDs.stick.releasePointerCapture=no;pointer(IDs.stick,'pointerdown',32,85,50);assert(sample().x>.9);captured=false;assert.equal(sample().x,0);delete IDs.stick.hasPointerCapture;
 vm.runInContext("changeMode('training');$('opponent').value='2';$('stage').value='0';$('stocks').value='3';$('difficulty').value='2';begin()",context);pointer(IDs.stick,'pointerdown',33,85,50);for(const f of win.handlers.orientationchange||[])f({});assert.equal(sample().x,0);pointer(IDs.stick,'pointerdown',34,85,50);context.document.hidden=true;for(const f of listeners.visibilitychange||[])f({});assert.equal(sample().x,0);context.document.hidden=false;vm.runInContext('endToMenu()',context)
});
test('practice behavior starts idle or guarding and survives reset and rematch',()=>{
 vm.runInContext("openOnline();connectRoom(true);onlineId='me';onlineSeat=-1;roomState={code:'ABCDEF123456',count:1,stage:0,hostId:'me',stocks:3,seconds:60,running:false,seats:[null,null],members:[{id:'me',zone:'practice',seat:-1}]};renderRoom();$('onlineFighter').value='0';$('practiceFighter').value='2';$('practiceLevel').value='2';$('practiceBehavior').value='idle';startRoomPractice()",context);
 assert.equal(vm.runInContext('match.training.dummy',context),'idle');assert.equal(IDs.dummy.value,'idle');
 vm.runInContext("$('resetTraining').onclick();$('rematch').onclick()",context);assert.equal(vm.runInContext('match.training.dummy',context),'idle');
 vm.runInContext("$('dummy').onchange({target:{value:'guard'}});$('rematch').onclick()",context);assert.equal(vm.runInContext('match.training.dummy',context),'guard');vm.runInContext("$('exit').onclick()",context)
});
test('last successfully joined room can be rejoined after exit',()=>{
 vm.runInContext("openOnline();connectRoom(true);roomSocket.onmessage({data:JSON.stringify({type:'welcome',id:'me'})});roomSocket.onmessage({data:JSON.stringify({type:'room',room:{code:'AABBCCDDEEFF',count:1,hostId:'me',stage:0,stocks:3,seconds:60,running:false,seats:[null,null],members:[]}})});leaveOnlineRoom();openOnline()",context);
 assert.equal(IDs.recentRoom.hidden,false);assert.equal(IDs.roomCodeInput.value,'AABBCCDDEEFF');vm.runInContext("rejoinLastRoom();roomSocket.onopen()",context);assert.equal(vm.runInContext("roomSocket.sent.at(-1).code",context),'AABBCCDDEEFF');vm.runInContext('endToMenu()',context)
});
test('heavy works at any charge, scales base and growth, consumes meter on startup, no auto repeat',()=>{
 const values=[];for(let meter of [0,50,100]){let m=make(),[a,b]=m.players;a.powerMeter=meter;step(m,[input('heavy'),blank()]);assert.equal(a.attack.kind,'heavy');assert.equal(a.attack.charge,meter);assert.equal(a.powerMeter,0);assert.equal(a.stats.heavyUsed,1);let atk=a.attack;b.damage=0;let low=E.launchVector(a,b,atk).power;b.damage=100;let high=E.launchVector(a,b,atk).power;assert(high>low);values.push([low,high]);for(let i=0;i<70;i++)step(m,[input('heavy'),blank()]);assert.equal(a.stats.heavyUsed,1)}
 assert(values[0][0]<values[1][0]&&values[1][0]<values[2][0]);assert(values[2][1]>values[0][1]*2.5)
});
test('heavy gauge rewards defense, throws and aerials more than repeated ground normals; no passive farming',()=>{
 let m=make(),[a,b]=m.players;a.ground=true;b.ground=true;let jab=move(a,'attack','neutral',1);for(let i=0;i<4;i++){E.gainNormalPower(m,a,jab);m.frame+=20}assert(a.powerMeter<=17);let weakTotal=a.powerMeter;
 a.powerMeter=0;a.powerGroundFrame=-999;a.powerLastMove=null;for(let d of ['side','up','down','dash']){E.gainNormalPower(m,a,move(a,'attack',d,1));m.frame+=20}assert(a.powerMeter<30);
 a.powerMeter=0;a.ground=false;E.gainNormalPower(m,a,move(a,'attack','up',1));assert.equal(a.powerMeter,17);a.ground=true;b.ground=true;a.x=400;b.x=440;b.guard=true;b.guardAge=10;b.shield=100;b.powerMeter=0;
 applyHit(m,a,b,jab,{x:b.x,y:b.y});assert(b.powerMeter>=14);let blocked=b.powerMeter;b.guard=true;b.guardAge=1;applyHit(m,a,b,jab,{x:b.x,y:b.y});assert.equal(b.powerMeter-blocked,29);
 a.stun=0;let before=a.powerMeter;assert(E.startGrab(m,a,b,move(a,'grab','side',1),{x:b.x,y:b.y}));assert.equal(a.powerMeter-before,26);E.releaseGrab(m,a);b.inv=0;b.guard=false;applyHit(m,a,b,{kind:'throw',dir:'up',face:1,dmg:6,k:5,angle:-1},{x:b.x,y:b.y});assert.equal(a.powerMeter-before,38);
 let n=make();let [x,y]=n.players;for(let i=0;i<60;i++)step(n,[input('guard'),blank()]);assert.equal(x.powerMeter,0);let p=move(x,'special','side',1);applyHit(n,x,y,p,{x:y.x,y:y.y});assert.equal(x.powerMeter,0);assert(weakTotal<26)
});
test('heavy gauge survives a stock loss, clamps and training refill works',()=>{
 let m=make(),[a]=m.players;E.gainPower(m,a,150);assert.equal(a.powerMeter,100);E.ko(m,a);assert.equal(a.powerMeter,100);for(let i=0;i<90;i++)step(m,neutral());assert.equal(a.powerMeter,100);
 vm.runInContext("changeMode('training');$('opponent').value='2';$('stage').value='0';$('stocks').value='3';$('difficulty').value='2';begin();$('fillPower').onclick()",context);assert.equal(E.getMatch().players[0].powerMeter,100);assert.equal(IDs.powerText0.textContent,'強 READY');E.stop()
});
test('air braking and opposite input work for all characters on both sides',()=>{
 for(let type=0;type<E.FIGHTERS.length;type++)for(let dir of [-1,1]){
  let m=make({mode:'training',p1:type}),p=m.players[0];p.ground=false;p.groundOn=null;p.x=480;p.y=140;p.vx=dir*p.f.air;p.vy=0;let start=p.x;
  for(let i=0;i<12;i++)step(m,neutral());assert(Math.abs(p.vx)<p.f.air*.18);assert(Math.abs(p.x-start)<p.f.air*6.5);
  p.vx=dir*p.f.air;p.y=100;for(let i=0;i<10;i++)step(m,[{...blank(),x:-dir},blank()]);assert(p.vx*dir<0);
 }
});
test('ledge capture enlarged on both edges and all stages; no down, away, stun or deep snap',()=>{
 for(let stage=0;stage<E.STAGES.length;stage++)for(let side of [1,-1]){
  for(let situation of ['near','down','away','stun','deep','inside','locked','fast','recovery']){
   let m=make({mode:'training',stage}),p=m.players[0],pl=m.stage.platforms[0],edge=side===1?pl.x:pl.x+pl.w;
   p.ground=false;p.groundOn=null;p.x=edge-side*26;p.y=pl.y+47;p.vx=0;p.vy=1;p.ledgeLock=0;let b=blank();
   if(situation==='down')b.y=1;if(situation==='away')b.x=-side;if(situation==='stun')p.stun=8;if(situation==='deep')p.y=pl.y+80;if(situation==='inside')p.x=edge+side*20;if(situation==='locked')p.ledgeLock=40;
   if(situation==='fast'){p.y=pl.y+60;p.vy=22}
   if(situation==='recovery'){p.attack=move(p,'special','up',side);p.attack.t=p.attack.start+p.attack.active;p.recovery=true;p.vy=-8}
   step(m,[b,blank()]);assert.equal(!!p.ledge,['near','fast','recovery'].includes(situation),stage+':'+side+':'+situation);
   if(p.ledge){assert.equal(p.vx,0);assert.equal(p.vy,0);assert.equal(p.recovery,false);assert.equal(p.attack,null)}
  }
 }
});
test('OKD companion can separate, reposition, assist and reunite; HP and cooldown are bounded',()=>{
 let m=make({p1:10}),[p,o]=m.players;p.x=400;o.x=650;
 E.executeAction(m,p,move(p,'special','down',1));assert(p.companion.split);let x=p.companion.x;E.executeAction(m,p,move(p,'special','side',1));assert(p.companion.x>x);
 o.x=p.companion.x;o.y=p.companion.y+26;p.attack=move(p,'attack','neutral',1);p.attack.t=p.attack.start+2;combat(m);assert(o.damage>0);assert(p.attack.echoed);
 p.attack=null;o.attack=move(o,'heavy','side',-1);o.attack.t=o.attack.start;o.x=p.companion.x+35;o.y=p.companion.y+25;p.companion.hp=1;combat(m);assert(p.companion.cool>0&&!p.companion.split);E.executeAction(m,p,move(p,'special','down',1));assert(!p.companion.split)
});
test('IKS three bodies change movement and attacks but preserve damage, stock and spent jumps',()=>{
 let m=make({p1:11}),[p]=m.players;p.damage=72;p.jumps=0;p.ground=false;p.recovery=true;let speed=p.f.speed,labels=[];
 for(let i=0;i<3;i++){labels.push(move(p,'special','neutral',1).label);p.relayLock=0;E.executeAction(m,p,move(p,'special','down',1));assert.equal(p.relay,(i+1)%3);assert.equal(p.damage,72);assert.equal(p.jumps,0);assert(p.recovery);assert.equal(p.lives,3);if(i===0)assert.notEqual(p.f.speed,speed)}
 assert.equal(new Set(labels).size,3);let lock=p.relayLock;E.executeAction(m,p,move(p,'special','down',1));assert.equal(p.relay,0);assert.equal(p.relayLock,lock)
});
test('INM exactly two airborne up specials and hit-confirmed side cancel; landing resets',()=>{
 let m=make({p1:12}),[p,o]=m.players;p.ground=false;p.groundOn=null;p.x=480;p.y=260;p.jumps=0;o.x=780;
 step(m,[input('special',{y:-1}),blank()]);assert.equal(p.recoveryUses,1);
 p.attack=null;step(m,neutral());step(m,[input('special',{y:-1}),blank()]);assert.equal(p.recoveryUses,2);
 p.attack=null;step(m,neutral());step(m,[input('special',{y:-1}),blank()]);assert.equal(p.recoveryUses,2);assert(!p.attack);
 p.recoveryUses=0;p.attack=move(p,'special','side',1);p.attack.t=p.attack.start;o.x=p.x+34;o.y=p.y;combat(m);assert(p.attack.confirmed);
 p.attack.t=p.attack.start+p.attack.active;m.freeze=0;step(m,neutral());step(m,[input('special',{y:-1}),blank()]);assert.equal(p.attack.dir,'up');assert.equal(p.recoveryUses,1);
 p.attack=null;p.x=480;p.y=m.stage.platforms[0].y-2;p.vy=4;p.ground=false;step(m,neutral());assert(p.ground);assert.equal(p.recoveryUses,0);assert.equal(p.airSideUses,0)
});
test('TKH slower normal and heavy startup and lower absolute durability',()=>{
 let m=make({p1:2,p2:4}),[p,o]=m.players;
 assert(p.f.weight<o.f.weight&&p.f.weight>1);
 assert(move(p,'attack','neutral',1).start>=7);assert(move(p,'heavy','side',1).start>=19);
 let a=move(o,'heavy','side',-1);p.damage=o.damage=100;
 assert(E.launchVector(o,p,a).power>E.launchVector(p,o,a).power);
});
test('INM linked specials connect repeatedly at low and high percent in both directions',()=>{
 for(let seat of [0,1])for(let dir of ['side','up'])for(let damage of [0,100,200]){
 let m=make({p1:seat?0:12,p2:seat?12:0,mode:'training'}),p=m.players[seat],o=m.players[1-seat],face=seat?-1:1;
 p.x=480;p.y=300;p.ground=false;p.groundOn=null;p.coyote=0;p.vx=p.vy=0;p.face=face;
 o.x=p.x+face*(dir==='up'?9:32);o.y=p.y-(dir==='up'?48:7);o.ground=false;o.groundOn=null;o.vx=o.vy=0;o.damage=damage;
 let inputs=neutral();inputs[seat]=input('special',{x:dir==='side'?face:0,y:dir==='up'?-1:0});step(m,inputs);
 for(let i=0;i<31;i++)step(m,neutral());
 assert(p.stats.hits>=3,JSON.stringify({seat,dir,damage,hits:p.stats.hits,p:[p.x,p.y],o:[o.x,o.y]}));
 assert(o.damage-damage<=8.001);assert(!o.chainCarry);
 }
 let m=make({p1:12}),[p,o]=m.players;let a=move(p,'special','side',1);
 o.damage=0;let lo=E.launchVector(p,o,a);o.damage=200;assert.deepEqual(E.launchVector(p,o,a),lo);
 p.attack=a;a.t=a.start;applyHit(m,p,o,a,{x:o.x,y:o.y-26});assert(o.chainCarry);p.attack=null;m.freeze=0;step(m,neutral());assert(!o.chainCarry);
});
test('IKS hover descends on down, expires, and switching cannot refund jump',()=>{
 let m=make({p1:11,mode:'training'}),[p,o]=m.players;o.x=800;
 p.x=480;p.y=160;p.ground=false;p.groundOn=null;p.coyote=0;p.jumps=1;
 step(m,[input('jump'),blank()]);assert(p.hover>0&&p.jumps===0);let y=p.y;
 for(let i=0;i<10;i++)step(m,neutral());assert(Math.abs(p.y-y)<5);
 y=p.y;for(let i=0;i<5;i++)step(m,[{...blank(),y:1},blank()]);assert(p.y>y+15);
 for(let i=0;i<60;i++)step(m,neutral());assert.equal(p.hover,0);
 p.ground=false;p.jumps=0;E.executeAction(m,p,move(p,'special','down',1));assert.equal(p.jumps,0);
 let a=move(p,'special','neutral',1);assert(a.stopper&&a.projectile&&a.dmg<=2);o.damage=0;let lo=E.launchVector(p,o,a);o.damage=200;assert.deepEqual(E.launchVector(p,o,a),lo);assert(lo.stun===11&&lo.power<3);
 p.relayLock=0;E.executeAction(m,p,move(p,'special','down',1));assert(p.f.speed>8);p.x=480;p.y=160;p.ground=false;p.attack=null;p.vx=p.vy=0;p.stun=0;
 step(m,[input('special',{x:1}),blank()]);assert(p.attack.spinDash);for(let i=0;i<12;i++)step(m,[{...blank(),x:-1},blank()]);assert(p.vx>12);assert(p.attack.end>p.attack.start+p.attack.active+10)
});
test('utility specials create bounded isolated terrain, items, counter, aura, and limit',()=>{
 let m=make({p1:3}),[p]=m.players;p.ground=false;p.y=210;p.x=480;let base=m.stage.platforms.length;E.executeAction(m,p,move(p,'special','down',1));assert.equal(m.stage.platforms.length,base+1);assert.equal(E.STAGES[0].platforms.length,base);E.executeAction(m,p,move(p,'special','down',1));assert.equal(m.stage.platforms.length,base+1);m.stage.platforms.at(-1).life=1;step(m,neutral());assert.equal(m.stage.platforms.length,base);
 m=make({p1:7});p=m.players[0];E.executeAction(m,p,move(p,'special','down',1));assert(p.item);p.attack=move(p,'special','side',1);assert(p.attack.throwItem);p.attack.t=p.attack.start;combat(m);assert(!p.item&&m.bolts.length);
 m=make({p1:0,p2:1});let [a,b]=m.players;a.x=400;b.x=440;a.attack=move(a,'special','down',1);a.attack.t=a.attack.start;applyHit(m,b,a,move(b,'attack','side',-1),{x:a.x,y:a.y-24});assert(a.damage===0&&b.damage>0);
 m=make({p1:9});[a,b]=m.players;a.x=400;b.x=420;E.executeAction(m,a,move(a,'special','down',1));assert(a.aura>0);a.aura=120;combat(m);assert(b.damage>0);E.executeAction(m,a,move(a,'special','down',1));assert.equal(a.aura,120);
 m=make({p1:2});[a,b]=m.players;a.x=350;b.x=700;step(m,[input('special',{y:1}),blank()]);for(let i=0;i<60;i++)step(m,neutral());assert(a.powerMeter>=35&&a.powerMeter<55);assert(a.limitLock>0)
});
test('quote search, recent-first order, random order and deleted quotes',()=>{
 let result=vm.runInContext("JSON.stringify(quoteChoices(['火','水','風'],'',['風','削除'],null))",context);assert.deepEqual(JSON.parse(result),['風','火','水']);
 assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(quoteChoices(['語録A','語録B'],'b',[],null))",context)),['語録B']);
 assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(quoteChoices(['火','水'],'',[],['水','火','削除']))",context)),['水','火']);
});
test('original techniques cover independent recovery curves, no fallback dash, and projectile behaviors',()=>{
 const modes=[];for(let i=0;i<10;i++){let m=make({p1:i}),p=m.players[0];p.ground=false;p.y=160;p.x=480;p.vx=0;let a=move(p,'special','up',1);modes.push(a.recoverMode);step(m,[input('special',{y:-1}),blank()]);assert(p.recovery);assert.equal(p.jumps,0);assert(p.vy<0);for(let t=0;t<17;t++)step(m,neutral());assert(Number.isFinite(p.y));}
 assert.equal(new Set(modes).size,10);
 let m=make({p1:0}),p=m.players[0];assert.equal(move(p,'special','side',1).specialStyle,'blade');assert(!move(p,'special','side',1).dash);
 m=make({p1:3});p=m.players[0];p.attack=move(p,'special','neutral',1);p.attack.t=p.attack.start;combat(m);assert.equal(m.bolts[0].style,'bomb');assert(m.bolts[0].vy<0);let b=m.bolts[0];b.life=1;b.x=m.players[1].x;b.y=m.players[1].y-25;b.vx=b.vy=0;combat(m);assert(m.players[1].damage>0);
 m=make({p1:5});p=m.players[0];p.attack=move(p,'special','side',1);p.attack.t=p.attack.start;combat(m);b=m.bolts[0];b.life=1;combat(m);assert.equal(m.bolts[0].style,'field');assert(m.bolts[0].life>1);
});
test('live dictionary feed replaces additions, edits and deletions; no manual presets or truncation',()=>{
 const storage=new Map([['gorobrawl.dictionarySyncToken','old'],['gorobrawl.dictionaryQuotes','["古い"]'],['gorobrawl.quotes','["手動"]']]);context.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const token='v1.'+'a'.repeat(64)+'.'+(Date.now()+60000)+'.'+'b'.repeat(64);
 context.location={hash:'#goroku-sync='+token,pathname:'/',search:'?room=ABC'};let replaced='';context.history={replaceState:(a,b,c)=>{replaced=c;context.location.hash=''}};
 vm.runInContext('initDictionarySync()',context);assert.equal(replaced,'/?room=ABC');assert.equal(storage.get('gorobrawl.dictionarySyncToken.v2'),token);assert(!storage.has('gorobrawl.dictionarySyncToken'));assert.equal(vm.runInContext('dictionaryOrigin',context),'https://miuchi-goroku-migration.trombonedaidai.workers.dev');assert(!storage.has('gorobrawl.quotes'));assert(!storage.has('gorobrawl.dictionaryQuotes'));
 context.feed={phrases:['語録A','語録A','よろしくお願いします！',null,'語'.repeat(100)]};assert(vm.runInContext('applyDictionaryFeed(feed)',context));assert.equal(vm.runInContext('dictionaryPresets.length',context),2);assert(IDs.dictionaryQuoteStatus.textContent.includes('2件'));
 context.feed={phrases:['編集後','新規']};vm.runInContext('applyDictionaryFeed(feed)',context);assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(dictionaryPresets)',context)),['編集後','新規']);context.feed={phrases:[]};vm.runInContext('applyDictionaryFeed(feed)',context);assert.equal(vm.runInContext('dictionaryPresets.length',context),0);
 assert.equal(vm.runInContext("cleanChat('語'.repeat(100)).length",context),100);assert(!fs.readFileSync(process.argv[2],'utf8').includes('id="addPreset"'));
});
test('global comments flow in lobby, active players, spectators and individual practice with local opt-out',()=>{
 vm.runInContext("roomState={code:'ABC'};danmakuOn=true;clearChat();scene='lobby';appendChat({label:'A',text:'こんにちは！'});scene='game';mode='online';onlineSeat=0;appendChat({label:'A',text:'ナイス！'});onlineSeat=-1;appendChat({label:'A',text:'GG'});mode='training';roomPractice=true;appendChat({label:'A',text:'お疲れさま！'})",context);
 assert.equal(vm.runInContext('commentNodes.length',context),4);assert.equal(vm.runInContext('commentRows.length',context),4);
 vm.runInContext("toggleDanmaku();appendChat({label:'A',text:'test'})",context);assert.equal(vm.runInContext('commentNodes.length',context),0);assert.equal(vm.runInContext('commentRows.length',context),5);assert.equal(IDs.lobbyToggleDanmaku.textContent,'流れるコメント OFF');vm.runInContext("roomPractice=false;roomState=null;endToMenu()",context)
});
test('all fighter aerial starters float opponents at 15 percent and retain high-percent scaling',()=>{
 for(let type=0;type<E.FIGHTERS.length;type++)for(let seat of [0,1])for(let dir of ['neutral','side']){
  const m=make({p1:seat?1:type,p2:seat?type:1,mode:'training'}),p=m.players[seat],o=m.players[1-seat],face=seat?-1:1;
  p.ground=false;p.x=480;o.x=480+face*30;o.ground=false;
  let a=move(p,'attack',dir,face);assert(a.comboStarter);
  o.damage=15+a.dmg;const lo=E.launchVector(p,o,a);
  assert(lo.vy<0&&lo.comboLift>=.8&&lo.stun>=22&&Math.abs(lo.vx)<Math.abs(lo.vy),JSON.stringify({type,seat,dir,lo}));
  o.damage=125;const hi=E.launchVector(p,o,a);assert(hi.comboLift===0&&hi.power>lo.power);
 }
});
test('HAM neutral and forward aerial chain into up aerial at 15 percent with ordinary inputs',()=>{
 for(const dir of ['neutral','side']){
  let m=make({p1:0,p2:1,mode:'training'}),[p,o]=m.players;
  p.x=475;p.y=250;p.ground=false;p.groundOn=null;p.vx=0;p.vy=1;p.face=1;o.x=505;o.y=250;o.ground=false;o.groundOn=null;o.damage=15;
  for(let i=0;i<75;i++){
   let b=blank();if(i===0){b.attack=true;b.x=dir==='side'?1:0}
   else if(p.stats.hits===1&&!p.attack&&!p.landing&&!p.stun){b.y=-1;b.attack=true;b.jump=p.ground||o.y<p.y-60;b.x=Math.abs(o.x-p.x)>12?Math.sign(o.x-p.x)*.7:0;b.pulses=['attack'];if(b.jump)b.pulses.push('jump')}
   else if(p.stats.hits===1)b.x=Math.abs(o.x-p.x)>12?Math.sign(o.x-p.x)*.7:0;
   step(m,[b,blank()]);if(p.stats.hits>=2)break;
  }
  assert.equal(p.combo,2,dir);assert.equal(m.lastHitInfo.dir,'up');
 }
});
test('air neutral escape cannot cancel hitstun, but holding attack buffers it on the first actionable frame',()=>{
 const m=make({p1:0,p2:1,mode:'training'}),[p,o]=m.players;
 p.x=480;p.y=170;p.ground=false;p.groundOn=null;o.x=510;o.y=170;o.ground=false;o.groundOn=null;o.damage=15;
 const a=move(p,'attack','neutral',1);applyHit(m,p,o,a,{x:o.x,y:o.y-24});p.x=800;m.training.dummy='nair';
 assert(o.stun>20);let first=false;
 for(let i=0;i<60;i++){let was=o.stun;const b=cpu(m,o,p,2);step(m,[blank(),b]);if(o.stun>0)assert(!o.attack);if(o.attack){assert(was<=1&&o.stun===0&&o.attack.air&&o.attack.airMove==='neutral');first=true;break}}
 assert(first);
 // A missed true-combo window resets the combo counter rather than freezing the victim.
 o.attack=null;applyHit(m,p,o,a,{x:o.x,y:o.y-24});assert.equal(p.combo,1);
});
test('linked recovery strikes connect repeatedly and finish upwards',()=>{
 for(const [type,count] of [[3,3],[5,3],[9,3],[12,4]])for(let seat of [0,1]){
  let m=make({p1:seat?1:type,p2:seat?type:1,mode:'training'}),p=m.players[seat],o=m.players[1-seat],face=seat?-1:1;
  p.x=480;p.y=260;p.ground=false;p.groundOn=null;p.coyote=0;p.face=face;o.x=480+9*face;o.y=212;o.ground=false;o.groundOn=null;o.damage=80;
  let b=neutral();b[seat]=input('special',{y:-1});step(m,b);for(let i=0;i<40;i++)step(m,neutral());
  assert.equal(p.stats.hits,count,JSON.stringify({type,seat,hits:p.stats.hits}));assert(m.lastHitInfo.angle<-75&&m.lastHitInfo.angle>-105);assert(!o.chainCarry);
  let a=move(p,'special','up',face);a.t=a.start;o.damage=15;let low=E.launchVector(p,o,a);o.damage=120;assert.deepEqual(E.launchVector(p,o,a),low);
  a.t=a.start+a.active-a.repeatEvery;let high=E.launchVector(p,o,a);o.damage=15;assert(high.power>E.launchVector(p,o,a).power+6);
 }
});
test('KZ can carry with two up aerials into up special and a high percent recovery can KO above',()=>{
 let m=make({p1:9,p2:1,mode:'training'}),[p,o]=m.players;
 p.x=480;p.y=250;p.ground=false;p.groundOn=null;p.coyote=0;p.vy=-2;o.x=485;o.y=215;o.ground=false;o.groundOn=null;o.damage=15;
 for(let i=0;i<100;i++){let b=blank();if(i===0){b.y=-1;b.attack=true}
 else if(p.stats.hits>0&&!p.attack&&!p.landing&&!p.stun){b.y=-1;b.attack=p.stats.hits<2;b.special=p.stats.hits>=2;b.jump=b.attack&&p.y-o.y>35;b.pulses=b.attack?['attack']:['special'];if(b.jump)b.pulses.push('jump')}
 let dx=o.x-p.x;if(Math.abs(dx)>12)b.x=Math.sign(dx)*.6;step(m,[b,blank()]);if(p.stats.hits>=3)break}
 assert.equal(p.combo,3);assert.equal(m.lastHitInfo.move,'special');
 m=make({p1:9,p2:1,mode:'training'});[p,o]=m.players;p.x=480;p.y=260;p.ground=false;p.groundOn=null;p.coyote=0;o.x=489;o.y=212;o.ground=false;o.groundOn=null;o.damage=80;
 step(m,[input('special',{y:-1}),blank()]);for(let i=0;i<40;i++)step(m,neutral());assert(o.dead&&p.stats.ko===1);
});
test('single up specials scale upward and AMA and beast YOD have early downward meteors',()=>{
 for(let type=0;type<E.FIGHTERS.length;type++){
 const m=make({p1:type,p2:1,mode:'training'}),[p,o]=m.players;let a=move(p,'special','up',1);
 if(a.upFinish)continue;assert(!a.chainLink&&a.label.includes('単発'));a.t=a.start;o.damage=15;let low=E.launchVector(p,o,a);o.damage=120;let high=E.launchVector(p,o,a);assert(high.vy<low.vy-6&&Math.abs(high.vx)<Math.abs(high.vy));
 }
 for(const type of [7,6]){
 const m=make({p1:type,p2:1,mode:'training'}),[p,o]=m.players;if(type===6){p.energy=100;assert(E.setMorph(m,p,'beast'))}
 p.ground=false;p.x=480;p.y=180;o.x=480;o.y=229;o.ground=false;o.damage=80;
 const a=move(p,'special','up',1);assert(a.meteor?.recovery);a.t=a.start;let hit=E.aerialContact(p,a,o);assert(hit?.a.meteorHit);assert(E.launchVector(p,o,hit.a).vy>0);
 a.t=a.start+3;assert(!E.aerialContact(p,a,o)?.a.meteorHit);
 o.y=p.y-35;a.t=a.start;hit=E.aerialContact(p,a,o);assert(hit&&!hit.a.meteorHit&&E.launchVector(p,o,hit.a).vy<0);
 }
});

(async()=>{
 const token=vm.runInContext('dictionaryToken',context);let calls=0,code=200;context.AbortController=AbortController;context.setTimeout=setTimeout;context.clearTimeout=clearTimeout;context.document.hidden=false;
 context.fetch=async(url,opts)=>{calls++;assert(url.endsWith('/api/gorobrawl/quotes'));assert.equal(opts.headers.Authorization,'Bearer '+token);assert.equal(opts.credentials,'omit');return {status:code,ok:code===200,json:async()=>({phrases:['自動取得']})}};
 await vm.runInContext('refreshDictionaryQuotes(true)',context);assert.equal(calls,1);assert.equal(vm.runInContext('dictionaryPresets[0]',context),'自動取得');
 await vm.runInContext('refreshDictionaryQuotes()',context);assert.equal(calls,1);
 code=401;await vm.runInContext('refreshDictionaryQuotes(true)',context);assert.equal(vm.runInContext('dictionaryToken',context),'');assert.equal(vm.runInContext('dictionaryPresets.length',context),0);assert.equal(IDs.dictionaryConnect.hidden,false);passed++;console.log('PASS authenticated polling, rate limit and expiry cleanup');
 console.log(JSON.stringify({passed,games,steps,heavyUse,wins,draws,stageWins,stageDraws,seatWins,pairedMatchups:pairedOutcomes.size}));

})().catch(e=>{console.error(e);process.exitCode=1});
test('GMD independent twin input, hit, stock and respawn',()=>{
 let m=make({p1:18}),[p,o]=m.players,q=p.twin;q.inv=0;p.x=400;q.x=450;o.x=490;q.y=p.y;q.ground=true;
 step(m,[{...blank(),twin:input('attack')},blank()]);assert(!p.attack&&q.attack?.kind==='attack');
 q.attack.t=q.attack.start;combat(m);assert(o.damage>0);assert(p.stats.hits===1);
 q.x=-200;m.freeze=0;step(m,neutral());assert(q.dead&&p.lives===3);
 p.x=-200;m.freeze=0;step(m,neutral());assert.equal(p.lives,2);for(let i=0;i<100;i++)step(m,neutral());assert(!p.twin.dead&&p.twin!==q);
});
test('new fighter resource consumption, unlock and recharge',()=>{
 const cast=(m,dir)=>{let p=m.players[0];p.attack=null;p.stun=0;p.prev=blank();p.observed=blank();p.buffer={};m.freeze=0;step(m,[input('special',{x:dir==='side'?1:0,y:dir==='up'?-1:dir==='down'?1:0}),blank()]);return p.attack};
 let m=make({p1:20}),p=m.players[0];assert.equal(p.relic,6);assert(cast(m,'side').stockCost===2);assert.equal(p.relic,4);p.relic=0;assert(cast(m,'side').action==='empty');assert(!move(p,'special','up',1).stockCost);
 m=make({p1:21});p=m.players[0];p.limit=100;assert(cast(m,'side').limitSpend);assert.equal(p.limit,0);cast(m,'down');for(let i=0;i<50;i++)step(m,neutral());assert(p.limit>20&&p.limit<=100);
 m=make({p1:22});p=m.players[0];assert(!move(p,'special','down',1).awakening);p.damage=100;assert(cast(m,'down').awakening);assert(p.awakeLock>0);assert(!move(p,'special','down',1).awakening);
 m=make({p1:23});p=m.players[0];assert(cast(m,'down').oathSpend);assert.equal(p.oathReady,false);assert(!move(p,'special','down',1).oathSpend);
 m=make({p1:24});p=m.players[0];p.ore=0;assert(cast(m,'side').action==='empty');cast(m,'down');for(let i=0;i<40;i++)step(m,neutral());assert.equal(p.ore,1);p.ore=3;cast(m,'neutral');for(let i=0;i<25;i++)step(m,neutral());assert(p.forge>0&&p.ore===1);
});
test('NMD flame commands recognize both facing directions and double motion',()=>{
 for(let face of [1,-1])for(let [seq,button,label] of [[[2,3,6],'special','火紋弾'],[[6,2,3],'special','焔昇拳'],[[4,1,2,3,6],'special','灼熱晶弾'],[[2,3,6,2,3,6],'special','双焔陣'],[[2,1,4],'attack','反転蹴']]){
  let m=make({p1:19}),p=m.players[0];p.face=face;p.x=480;p.cmdHistory=[];p.cmdLast=5;
  for(let [i,n] of seq.entries()){let q=blank();q.x=((n-1)%3-1)*face;q.y=1-Math.floor((n-1)/3);if(i===seq.length-1){q[button]=true;q.pulses=[button]}step(m,[q,blank()])}
  assert(p.attack?.label.includes(label),JSON.stringify({seq,face,label:p.attack?.label}));
 }
});
