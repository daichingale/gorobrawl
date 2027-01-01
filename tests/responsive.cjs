const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,ms=5000){let until=Date.now()+ms;while(Date.now()<until){try{let v=await fn();if(v)return v}catch{}await delay(40)}throw Error('Timed out waiting for browser state')}
(async()=>{const profile=fs.mkdtempSync(path.join(os.tmpdir(),'goro-chrome-'));const proc=spawn(process.env.CHROMIUM||'chromium',['--headless','--no-sandbox','--disable-gpu','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});let ws,launchError;proc.on('error',e=>{launchError=e});
try{const port=await wait(()=>fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]).catch(()=>{throw Error('Chromium could not start; set CHROMIUM to an installed executable'+(launchError?' ('+launchError.message+')':''))});let targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});let seq=0,pending=new Map();ws.addEventListener('message',e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}});
const cmd=(method,params={})=>new Promise((resolve,reject)=>{let id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));setTimeout(()=>{if(pending.delete(id))reject(Error(method+' timeout'))},5000).unref()});
const evaluate=async expression=>{let r=await cmd('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
const size=async(w,h)=>cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true,screenOrientation:{type:w>h?'landscapePrimary':'portraitPrimary',angle:w>h?90:0}});
await cmd('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await size(390,844);
await cmd('Page.navigate',{url:pathToFileURL(path.resolve(__dirname,'../game.html')).href});await wait(()=>evaluate("document.readyState==='complete'&&!!window.RooftopRumble"));
for(const width of [320,390,844]){await size(width,width===844?390:844);await delay(100);let prep=await evaluate("(()=>{let r=document.getElementById('start').getBoundingClientRect(),s=document.getElementById('stage');return {width:innerWidth,scroll:document.documentElement.scrollWidth,right:r.right,bottom:r.bottom,height:innerHeight,stage:s.value,options:s.options.length}})()");assert(prep.scroll<=width&&prep.right<=width);assert.equal(prep.stage,'-1');assert.equal(prep.options,7);if(width<=390)assert(prep.bottom<=prep.height);await evaluate("openProfile();true");let dialog=await evaluate("(()=>{let r=document.querySelector('.profile-sheet').getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom}})()");assert(dialog.l>=0&&dialog.r<=width&&dialog.b<=(width===844?390:844));await evaluate("closeProfile();true");console.log('PASS preparation + profile '+width+'px')}
await evaluate("openOnline();document.getElementById('roomPanel').hidden=false;applyDictionaryFeed({phrases:Array.from({length:53},(_,i)=>'長い語録'+i+'語'.repeat(90))});document.getElementById('lobbyQuotePicker').open=true;renderQuotes('lobby');true");
for(const width of [320,390,844]){await size(width,width===844?390:844);await delay(100);const dims=await evaluate("(()=>{let rect=id=>document.getElementById(id).getBoundingClientRect();return {width:innerWidth,scroll:document.documentElement.scrollWidth,send:rect('sendLobbyChat').right,preset:rect('sendLobbyPreset').right,quote:rect('lobbyQuoteNext').right,count:document.getElementById('lobbyQuoteList').children.length}})()");assert.equal(dims.width,width);assert(dims.scroll<=width);assert(dims.send<=width&&dims.preset<=width&&dims.quote<=width);assert.equal(dims.count,6);console.log('PASS long dictionary at '+width+'px',JSON.stringify(dims))}
await size(390,844);await evaluate("endToMenu();document.getElementById('start').click();window.__responsiveMatch=match;true");
const measure=()=>evaluate("(()=>{const rect=id=>{let r=document.getElementById(id).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,right:r.right}};return {width:innerWidth,height:innerHeight,arena:rect('arena'),stick:rect('stick'),buttons:rect('touchButtons'),hud:rect('clock'),p0:rect('p0'),p1:rect('p1'),same:match===window.__responsiveMatch,scene,header:getComputedStyle(document.querySelector('header')).display,overflow:document.documentElement.scrollWidth>innerWidth,axis:touch.x}})()");
let portrait=await wait(async()=>{let v=await measure();return v.width===390&&v.scene==='game'&&v.stick.w>0?v:null});assert.equal(portrait.overflow,false);assert(portrait.arena.w>300);
let x=portrait.stick.x+portrait.stick.w*.8,y=portrait.stick.y+portrait.stick.h*.5;await cmd('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x,y}]});assert(await evaluate('touch.x')>.7);
await size(844,390);let landscape=await wait(async()=>{let v=await measure();return v.width===844&&v.height===390&&v.header==='none'?v:null});assert(landscape.same);assert.equal(landscape.axis,0);assert.equal(landscape.overflow,false);assert(landscape.arena.bottom<=landscape.height);assert(landscape.p0.bottom<=landscape.arena.y&&landscape.p1.bottom<=landscape.arena.y);assert(landscape.p0.bottom<=landscape.stick.y&&landscape.p1.bottom<=landscape.buttons.y);assert(landscape.stick.bottom<=landscape.height&&landscape.buttons.bottom<=landscape.height&&landscape.buttons.right<=landscape.width);
await cmd('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});x=landscape.stick.x+landscape.stick.w*.8;y=landscape.stick.y+landscape.stick.h*.5;await cmd('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:2,x,y}]});assert(await evaluate('touch.x')>.7);await cmd('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.equal(await evaluate('touch.x'),0);
await size(390,844);let back=await wait(async()=>{let v=await measure();return v.width===390&&v.header!=='none'?v:null});assert(back.same);assert.equal(back.axis,0);console.log('PASS Chromium mobile viewport: portrait → landscape → portrait, same match, HUD and controls fit, touch neutral after rotation/release',JSON.stringify({portrait,landscape,back}));
await evaluate("endToMenu();choose(18);document.getElementById('start').click();true");
for(const [width,height] of [[320,844],[390,844],[844,390]]){
 await size(width,height);await delay(150);const dual=await evaluate("(()=>{const rect=id=>{const r=document.getElementById(id).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width}};return {a:rect('touchButtons'),b:rect('twinButtons'),stick:rect('stick'),hidden:document.getElementById('twinButtons').hidden,scroll:document.documentElement.scrollWidth}})()");
 assert(!dual.hidden&&dual.scroll<=width&&dual.b.right<=width&&dual.a.right<=dual.b.left&&dual.stick.right<=dual.a.left&&dual.b.bottom<=height,JSON.stringify(dual));console.log('PASS GMD independent touch pads '+width+'px');
}

// Exercise the shipped Arena rather than the unmodified base game's overlay.
await import('../scripts/build.mjs');
await cmd('Page.navigate',{url:pathToFileURL(path.resolve(__dirname,'../public/arena/index.html')).href});
await wait(()=>evaluate("location.pathname.endsWith('/arena/index.html') && typeof duelScore==='function' && !!window.RooftopRumble"));
await size(320,640);
assert(await evaluate(`(()=>{
 setArenaTitle(false);
 document.querySelector('.edit-match').click();
 const panel=$('stageDescriptionTale');
 $('stage').value='13';$('stage').onchange();panel.open=true;
 const ok=!panel.hidden&&panel.offsetWidth>0&&panel.scrollWidth<=panel.clientWidth&&$('stageDescriptionStory').textContent.includes('橋は裂け');
 $('stage').value='-1';$('stage').onchange();
 return ok&&panel.hidden
})()`));
await evaluate("document.querySelector('.finish-rules').click();true");
for(const [w,h,columns] of [[393,852,7],[844,390,17],[1280,900,17]]){
 await size(w,h);await delay(80);
 assert.deepEqual(await evaluate(`(()=>{
  const tiles=Array.from($('roster').children);
  const sizes=new Set(tiles.filter(b=>b.matches('.fighter')).map(b=>{
   const c=b.querySelector('canvas');return [c.offsetWidth,c.offsetHeight].join('x')
  }));
  return [tiles.length,tiles.filter(b=>b.offsetTop===tiles[0].offsetTop).length,
   document.documentElement.scrollWidth<=innerWidth,sizes.size,tiles.at(-1).matches('.random-slot'),$('startupError').hidden]
 })()`),[51,columns,true,1,true,true]);
 if(h===390)assert(await evaluate("document.querySelector('.board-tabs #quickStart')&&$('roster').getBoundingClientRect().bottom<=innerHeight"));
}
await size(393,852);
assert.deepEqual(await evaluate(`(()=>{
 const tiles=[...$('roster').children];
 for(const i of [2,9,22,31,35])tiles[i].classList.add('locked');
 return [$('start').disabled,$('quickStart').disabled,$('opponent').value,tiles.some(t=>t.dataset.pick)]
})()`),[true,true,'-1',false]);
await delay(100);
assert.deepEqual(await evaluate(`(()=>{
 const rows=new Map();
 for(const t of $('roster').children){
  if(t.offsetWidth)rows.set(t.offsetTop,(rows.get(t.offsetTop)||0)+1);
 }
 const portraits=[...$('roster').querySelectorAll('.fighter:not(.locked) canvas')];
 const sizes=new Set(portraits.map(c=>[c.offsetWidth,c.offsetHeight].join('x')));
 for(const t of $('roster').children)t.classList.remove('locked');
 return [[...rows.values()],portraits.length,sizes.size]
})()`),[[7,7,7,7,6,6,6],45,1]);
assert.deepEqual(await evaluate(`(()=>{
 muted=true;
 const calls=[],original=window.selectionCue;
 window.selectionCue=k=>calls.push(k);
 try{
  const tap=q=>document.querySelector(q).click();
  const title=()=>{$('arenaTitleHome').click();$('arenaTitleBattle').click()};
  const hero=()=>tap('#roster [data-slot="0"]');
  hero();title();
  const selected=!$('start').disabled&&$('roster').firstElementChild.dataset.pick==='P1';
  hero();title();
  const cleared=$('start').disabled&&$('quickStart').disabled&&!$('roster').firstElementChild.dataset.pick;
  tap('#roster .random-slot');title();tap('#roster .random-slot');
  const noRoll=$('start').disabled&&!window.duelLeadRandom();
  tap('[data-mode=local]');hero();hero();
  const auto=$('start').disabled&&!$('roster').firstElementChild.dataset.pick;
  hero();tap('.board-tabs button:nth-child(2)');hero();
  const mirror=!$('start').disabled&&$('roster').firstElementChild.dataset.pick==='VS';
  hero();title();
  window.beforeDuelReload=true;
  return [selected,cleared,noRoll,auto,mirror,$('start').textContent,calls.slice(0,6)]
 }finally{window.selectionCue=original}
})()`),[true,true,true,true,true,'P2を選ぶ',['pick','ready','release','pick','ready','release']]);
await cmd('Page.reload');
await wait(()=>evaluate("!window.beforeDuelReload&&document.readyState==='complete'&&!!window.pickDuelSlot"),10000);
assert.deepEqual(await evaluate(`(()=>{
 muted=true;$('arenaTitleBattle').click();
 const state=[mode,$('roster').firstElementChild.dataset.pick,$('start').textContent,$('quickStart').disabled];
 const tap=q=>document.querySelector(q).click();
 tap('[data-mode=cpu]');tap('.board-tabs button:nth-child(2)');
 tap('#roster [data-slot="3"]');tap('#roster [data-slot="3"]');
 $('arenaTitleHome').click();$('arenaTitleBattle').click();
 state.push($('start').textContent,$('start').disabled);
 tap('#roster .random-slot');tap('.board-tabs button:first-child');tap('#roster [data-slot="0"]');
 return state
})()`),['local','P1','P2を選ぶ',true,'CPUを選ぶ',true]);
console.log('PASS Deselect including random and mirror picks, release cue, title return and reload');
assert.deepEqual(await evaluate(`(()=>{
 muted=true;
 const calls=[],original=window.selectionCue;
 window.selectionCue=k=>calls.push(k);
 try{
  const tap=q=>document.querySelector(q).click();
  tap('#roster [data-slot="0"]');tap('#roster [data-slot="1"]');
  const ok=!$('start').disabled&&!$('quickStart').disabled;
  $('start').click();
  const cpu=scene==='game'&&settings.cpuRandom&&unlockedFighter(match.players[1].type);
  endToMenu();tap('[data-mode="local"]');
  const waiting=$('start').disabled&&$('opponent').value==='-1';
  tap('.board-tabs button:nth-child(2)');tap('#roster [data-slot="3"]');
  const both=!$('start').disabled&&$('opponent').value==='3';
  tap('[data-mode="cpu"]');
  const separate=$('opponent').value==='-1';
  tap('.board-tabs button:nth-child(2)');tap('#roster [data-slot="4"]');tap('.shuffle-foe');
  tap('.board-tabs button:first-child');
  return [ok,cpu,waiting,both,separate,$('opponent').value,calls.slice(0,5)]
 }finally{window.selectionCue=original}
})()`),[true,true,true,true,true,'-1',['pick','ready','pick','pick','ready']]);
console.log('PASS 45 visible fighters, unselected P1, cue order, random CPU and separate local picks');
assert.deepEqual(await evaluate(`(()=>{
 const tap=q=>document.querySelector(q).click(),roll=()=>tap('#roster .random-slot');
 const both=()=>[settings.p1,settings.p2].every((v,i)=>unlockedFighter(v)&&match.players[i].type===v);
 roll();$('quickStart').click();
 const cpu=settings.p1Random&&settings.cpuRandom&&both();
 $('rematch').click();
 const again=settings.p1Random&&settings.cpuRandom&&both();
 endToMenu();tap('[data-mode="local"]');tap('.board-tabs button:nth-child(2)');roll();
 $('start').click();
 const pair=settings.p1Random&&settings.p2Random&&both();
 endToMenu();tap('.board-tabs button:first-child');tap('#roster [data-slot="2"]');$('start').click();
 const fixed=!settings.p1Random&&settings.p1===2&&settings.p2Random&&both();
 endToMenu();tap('[data-mode="cpu"]');
 return [cpu,again,pair,fixed]
})()`),[true,true,true,true]);
console.log('PASS Independent random P1 and P2, CPU rematch and return to a fixed pick');
assert(await evaluate(`(()=>{
 const tap=q=>document.querySelector(q).click();
 tap('#roster [data-slot="1"]');tap('.board-tabs button:nth-child(2)');tap('#roster [data-slot="4"]');
 if(selected!==1||$('opponent').value!=='4'||$('arenaFighterDialog').open)return false;
 tap('.edit-match');tap('[data-control=stocks] .nudge:last-child');
 tap('[data-control=localSeconds] .choice-trigger');tap('#choicePanel [data-index="6"]');
 $('stage').value='0';$('stage').dispatchEvent(new Event('change',{bubbles:true}));
 document.querySelector('.preview-trigger').scrollIntoView({block:'center'});
 return $('stocks').value==='4'&&$('localSeconds').value==='420'&&!$('roster').offsetWidth
})()`));
const terrain=()=>evaluate("document.querySelector('[data-control=stage] canvas').toDataURL()");
await delay(220);const still=await terrain();await delay(275);assert.notEqual(await terrain(),still);
await evaluate("document.querySelector('[data-control=stageGimmicks] button:last-child').click();true");
const fixed=await terrain();await delay(240);assert.equal(await terrain(),fixed);
assert.deepEqual(await evaluate(`(()=>{
 document.querySelector('.finish-rules').click();muted=true;$('start').click();
 const result=[match.s.p1,match.s.p2,match.players[1].lives,match.left,match.s.gimmicks];
 endToMenu();return result
})()`),[1,4,4,420*60,false]);
console.log('PASS 50 fighters plus a random tile, independent CPU targeting, live/frozen stage and timed four-stock duel');
assert.deepEqual(await evaluate(`(()=>{
 const tap=q=>document.querySelector(q).click();
 for(const tab of [1,2]){
  tap('.board-tabs button:nth-child('+tab+')');tap('#roster .random-slot')
 }
 $('start').click();
 const first=match;
 first.over=true;first.players[1].lives=0;first.winner=0;
 $('back').click();$('arenaTitleHome').click();$('arenaTitleBattle').click();
 // Simulate the native stock field losing its selected option on return.
 $('stocks').selectedIndex=-1;$('start').click();
 const ok=()=>match!==first&&settings.p1Random&&settings.cpuRandom&&match.players.every(p=>p.f&&p.lives===4&&!p.dead);
 const restored=ok()&&$('stocks').value==='4'&&match.count===270;
 const marks=[];
 for(let n=270;n>0;n--){
  if(n<=180&&n%60===0||n===270){draw(match,c,true);marks.push(match.frame)}
  step(match,[blank(),blank()])
 }
 draw(match,c,true);
 const ready=ok()&&match.count===0&&match.left===420*60;
 $('rematch').click();
 const again=ok()&&match.count===270;
 endToMenu();return [restored,marks,ready,again]
})()`),[true,[0,0,0,0],true,true]);
console.log('PASS Random duel survives exit, title, cleared stock selection and rematch, with a frozen opening clock');
await evaluate(`(()=>{
 muted=true;setArenaTitle(false);onlineSeat=0;roomState={seats:[]};
 const m=newMatch({mode:'online',arena:true,p1:37,p2:38,stage:0,stocks:3,gimmicks:false,seed:123});
 m.s.names=['はま','CPU'];m.over=true;m.winner=0;m.reason='ストックを奪い切った！';
 m.players[0].stats.damage=118;m.players[1].damage=62;m.players[1].lives=0;
 onlineLatest=m;enterOnlineMatch();hud()
})()`);
for(const [w,h] of [[390,667],[320,550],[568,320],[844,390],[390,667]]){
 await size(w,h);await delay(120);
 const result=await evaluate(`(()=>{
  const box=$('overlay').getBoundingClientRect(),back=$('back').getBoundingClientRect();
  const fits=el=>{const r=el.getBoundingClientRect();return r.top>=box.top-1&&r.bottom<=box.bottom+1&&r.left>=box.left-1&&r.right<=box.right+1&&el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1};
  return {
   title:$('overlayTitle').textContent,
   rows:document.querySelectorAll('.duelScore th[scope=row]').length,
   fits:['overlayTitle','overlayText','resultStats','back'].every(id=>fits($(id)))&&Array.from(document.querySelectorAll('.duelScore td,.duelScore th')).every(fits),
   tap:back.bottom<=innerHeight&&document.elementFromPoint(back.x+back.width/2,back.y+back.height/2)?.id
  }
 })()`);
 assert.match(result.title,/はま.*エルディアス・獣 WIN!/);
 assert.equal(result.rows,2);assert(result.fits,w+'x'+h);assert.equal(result.tap,'back');
}
console.log('PASS Arena Eldias online victory, stats and room button through rotation');

assert(await evaluate("!!document.querySelector('#victoryArt canvas[aria-label*=エルディアス]')"));
const burst=await evaluate(`(()=>{
 resetResult();$('overlay').classList.remove('show');
 const m=match;m.over=false;m.frame=200;m.count=0;m.left=1800;
 const [a,p]=m.players;a.inv=p.inv=0;p.lives=1;p.dead=0;p.damage=195;
 a.x=460;p.x=515;a.y=p.y=300;
 applyHit(m,a,p,{kind:'heavy',dir:'side',face:1,dmg:28,k:16,growth:.12,angle:-.35},{x:p.x,y:p.y-25});
 for(let i=0;i<90&&!m.over;i++){
  if(i%2===0)draw(m,c,true);
  step(m,[blank(),blank()])
 }
 if(!m.over||p.lives!==0)throw Error('Finishing hit missed');
 showOverlay(true);
 return !!document.getElementById('lastBurst')&&$('arena').classList.contains('finishing')
})()`);
assert(burst);
await delay(640);assert(await evaluate("!!document.getElementById('lastBurst')&&getComputedStyle($('overlay')).visibility==='hidden'"));
await wait(()=>evaluate("!document.getElementById('lastBurst')"));
await evaluate(`(()=>{
 resetResult();$('overlay').classList.remove('show');scene='lobby';$('game').classList.remove('show');
 document.body.classList.remove('playing','online-playing');openOnline();onlineId='p0';onlineSeat=0;
 const seats=[18,35,37,38].map((fighter,seat)=>({id:'p'+seat,seat,fighter,avatar:fighter,label:'参加者'+seat,zone:'ring',bot:seat===3}));
 roomState={hostId:onlineId,code:'ABCDEFAABBCC',draw:'fixed',stage:-1,seconds:300,stocks:3,multi:true,rotation:'loser',members:seats,seats,queue:[],sides:[0,1,0,1]};
 window.sentSeats=[];window.sentBot=[];roomSocket={readyState:1,send(s){const data=JSON.parse(s);if(data.type==='seat')sentSeats.push(data);if(data.type==='bot')sentBot.push(data);if(data.type==='rules'){Object.assign(roomState,data);renderRoom()}}};
 renderRoom();$('hostTools').open=true
})()`);
await delay(80);
await evaluate(`document.querySelector('[data-control=ringMode] button:last-child').click();true`);
await delay(80);
assert(await evaluate("roomState.team&&!$('ringTeams').hidden"));
await evaluate("$('side1').click();true");
assert.deepEqual(await evaluate("roomState.sides"),[0,0,0,1]);
await evaluate("$('evenSides').click();true");
assert.deepEqual(await evaluate("roomState.sides"),[0,1,0,1]);
// Reproduce adjacent allies with different seat, ready and CPU accents.
await evaluate("roomState.sides=[0,0,1,1];roomState.seats[1].ready=true;roomState.seats[2].bot=true;roomState.seats[3].level=2;renderRoom();true");
const teamStyles=()=>evaluate(`[0,1,2,3].map(i=>{
 const b=$('seat'+i),badge=b.querySelector('.ring-badge'),style=getComputedStyle(b);
 return {badge:badge.textContent,colors:[style.borderTopColor,style.background,getComputedStyle(badge).backgroundColor,getComputedStyle($('side'+i)).borderTopColor]}
})`);
const seats=await teamStyles();
assert.deepEqual(seats.map(x=>x.badge),['P1　● 蒼組','P2　● 蒼組','P3　◆ 紅組','P4　◆ 紅組']);
assert.deepEqual(seats[0].colors,seats[1].colors);
assert.deepEqual(seats[2].colors,seats[3].colors);
assert(seats[0].colors.every((v,i)=>v!==seats[2].colors[i]));
assert.equal(await evaluate("$('confirm1').textContent"),'✓ 準備完了');
await evaluate("$('side1').click();true");
assert.deepEqual((await teamStyles())[1].colors,seats[2].colors);
assert(await evaluate(`(()=>{
 const panel=$('onlineStageDescriptionTale');
 if(!panel.hidden)return false;
 roomState.stage=14;renderRoom();panel.open=true;
 return !panel.hidden&&panel.offsetWidth>0&&$('onlineStageDescriptionStory').textContent.includes('光の輪')
})()`));
for(const [w,h] of [[320,640],[393,852],[844,390],[1024,768]]){
 await size(w,h);await delay(100);
 const overflow=await evaluate(`(()=>{
  const panel=document.querySelector('.lobby-side'),edge=panel.getBoundingClientRect();
  return [...panel.querySelectorAll('button,summary,canvas,input,details')].filter(el=>{
   const r=el.getBoundingClientRect();return r.width&&(r.left<edge.left-1||r.right>edge.right+1)
  }).map(el=>el.id||el.textContent)
 })()`);
 assert.deepEqual(overflow,[],'Room rules overflow at '+w);
}
await evaluate("openArenaOnlinePicker('onlineFighter');true");
await delay(80);
assert(await evaluate(`(()=>{
 const g=$('arenaOnlinePickerGrid'),b=g.querySelector('.random-slot');
 if(!b?.offsetWidth||!$('arenaOnlinePicker').open)return false;
 b.click();
 if($('arenaOnlinePicker').open||!sentSeats.at(-1)?.random||$('onlineFighterName').textContent!=='おまかせ')return false;
 Object.assign(roomState.seats[0],sentSeats.at(-1));renderRoom();
 if($('seatFighter0').textContent!=='おまかせ'||$('ringAvatar0').dataset.avatar!=='random')return false;
 openArenaOnlinePicker('onlineFighter');
 g.querySelector('[data-fighter="2"]').click();
 return !sentSeats.at(-1).random&&sentSeats.at(-1).fighter===2
})()`));
console.log('PASS Online random stays a question mark until launch and can switch back to a fixed fighter');
await evaluate("$('seat3').click();true");
for(const [w,h] of [[320,640],[393,852],[844,390],[1024,768]]){
 await size(w,h);await delay(100);
 assert(await evaluate(`(()=>{
  const dlg=$('arenaOnlinePicker'),grid=$('arenaOnlinePickerGrid');
  return dlg.open&&$('cpuApply').disabled&&$('cpuStrength').children.length===4&&
    grid.querySelector('[data-fighter="38"]').getBoundingClientRect().height>70&&
    dlg.scrollWidth<=dlg.clientWidth+1&&grid.scrollWidth<=grid.clientWidth+1
 })()`),'CPU editor at '+w);
}
await evaluate(`$('arenaOnlinePicker').close();$('seat3').click();
 document.querySelector('#cpuStrength button[value="4"]').click();
 $('arenaOnlinePickerGrid').querySelector('[data-fighter="0"]').click();$('cpuApply').click();true`);
assert.deepEqual(await evaluate('sentBot.map(b=>[b.action,b.seat,b.botId,b.fighter,b.level])'),[['update',3,'p3',0,4]]);
assert(await evaluate("roomState.hostId='p1';renderRoom();$('seat3').disabled"));
await evaluate("roomState.hostId=onlineId;true");
console.log('PASS Host CPU editor on mobile and desktop sends a single seat update');
assert.deepEqual(await evaluate("musicOdds.weights('menu')"),Array(11).fill(5));
await evaluate("$('stOpen').click();true");
const genreTitles=(value,query='')=>evaluate(`(()=>{
 $('stGenre').value='${value}';$('stGenre').onchange();$('stSearch').value='${query}';$('stSearch').oninput();
 return [...$('stList').querySelectorAll('span')].map(t=>t.textContent)
})()`);
const allTitles=await genreTitles('');
await evaluate("$('stNew').click();true");
assert.deepEqual(await genreTitles(''),['HOT STICK', 'SPIN UP', 'CROSSWIND', 'REDLINE', '疾風一閃', 'SWITCHYARD', 'ICEFALL', '歯車の鎮魂歌', '城壁を越えて', 'SAMBA FOGO', 'GLITCH RIOT', 'FLARE UP', '真夜中の決闘', '蝕の狼煙', '紅の靴音', 'ORBITALS', '追走のトッカータ', '空色マリンバ']);
assert.deepEqual(await evaluate(`(()=>{
 $('stList').querySelector('button').click();
 return [$('stBreaks').hidden,$('stMeters').textContent,$('stRatio').textContent]
})()`),[false,'7/8 9/8 7/8 9/8','3:4']);
assert.deepEqual(await genreTitles('orchestra','170 BPM'),['城壁を越えて']);
assert.deepEqual(await genreTitles('','リムショット'),['HOT STICK','SPIN UP','城壁を越えて','FLARE UP','蝕の狼煙']);
assert.deepEqual(await genreTitles('','7:4'),['GLITCH RIOT','ORBITALS']);
assert.deepEqual(await genreTitles('','13/8'),['歯車の鎮魂歌']);
await evaluate("$('stClear').click();true");
assert.equal(await evaluate("$('stNew').getAttribute('aria-pressed')"),'false');
const wins=await evaluate(`(()=>{
 document.querySelector('#stTabs [data-group=win]').click();
 const titles=[...$('stList').querySelectorAll('span')].map(x=>x.textContent);
 $('stClear').click();return titles
})()`);
assert.deepEqual(wins.slice(42),['LOW ORBIT','SIDE STREET','BLUE HOUR','VOLT STEP','SPARKLINE']);
assert.equal(new Set(wins).size,47);
assert.equal(await evaluate("new Set(FIGHTERS.map((_,i)=>victorySource(i))).size"),42);
assert.deepEqual(await evaluate("[36,37,38,39,40,41].map(i=>victorySource(i).split('/').pop())"),['36.mp3','37.mp3','38.mp3','39.mp3','40.mp3','41.mp3']);
const groups=await evaluate("[...$('stGenre').options].map(o=>o.value).filter(Boolean)");
let classified=[];
for(const value of groups){
 const titles=await genreTitles(value);assert(titles.length);classified.push(...titles);
}
assert.deepEqual(classified.sort(),allTitles.sort());
assert.deepEqual(await genreTitles('house'),['OVERDRIVE','BAYLINE GROOVE','TIDAL SIGNAL','SWITCHBACK','SIDE STREET','SUNSTREAK','SPIN UP','SAMBA FOGO']);
assert.deepEqual(await genreTitles('wave'),['GRIDLOCK','AFTERGLOW','BLACKOUT RUN','BLUE HOUR']);
assert.deepEqual(await genreTitles('electro','リザルト'),['LOW ORBIT','VOLT STEP','SPARKLINE']);
assert.deepEqual((await genreTitles('electro')).slice(-18),['RUSH LIGHT','TURNKEY','AIRBURST','FURNACE','花吹雪','SHOCK RAIL','GLACIER','夜を裂く鐘','HYPERDRIVE','極光の彼方','紫炎のフーガ','REDLINE','ICEFALL','ORBITALS','星を断つ月','星を断つ月・暴走','終鐘の深淵','終鐘の深淵・暴走']);
assert.deepEqual(await genreTitles('chip'),['RED SHIFT','BITSTORM','OVERCLOCK','GLITCH RIOT']);
assert.deepEqual(await genreTitles('house','ディープハウス'),['TIDAL SIGNAL']);
assert.equal(await evaluate("$('stList').textContent.includes('ハウス')"),false);
await evaluate("document.querySelector('#stTabs [data-group=stage]').click();true");
assert.deepEqual(await genreTitles('house'),['BAYLINE GROOVE','TIDAL SIGNAL','SWITCHBACK','SUNSTREAK','SAMBA FOGO']);
await evaluate("$('stShuffle').click();$('stShuffle').click();true");
assert.deepEqual(await evaluate("[$('stGenre').value,$('stList').children.length]"),['house',5]);
assert.deepEqual(await genreTitles('wave','ＮＯＴＦＯＵＮＤ'),[]);
await evaluate("$('stClear').click();true");
assert.equal(await evaluate("$('stList').children.length"),allTitles.length);
for(const [w,h] of [[320,568],[393,852],[844,390]]){
 await size(w,h);await delay(80);
 assert(await evaluate("$('stGenre').clientWidth>100&&$('soundTest').scrollWidth<=$('soundTest').clientWidth+1"),'Genre at '+w)
}
console.log('PASS sound library classification, searches and combined filters');
await evaluate("$('stOdds').click();true");
for(const [w,h] of [[320,568],[393,852],[844,390]]){
 await size(w,h);await delay(80);
 assert(await evaluate(`$('soundTest').open&&$('stWeight0').clientWidth>130&&
   $('soundTest').scrollWidth<=$('soundTest').clientWidth+1`),'Music sliders at '+w);
}
assert.deepEqual(await evaluate(`[...$('stWeights').querySelectorAll('output')].map(o=>o.textContent)`),Array(11).fill('9.1%'));
await evaluate(`[0,1,3,4,5,6,7,8,9,10,2].forEach(i=>{
 const slider=$('stWeight'+i);
 slider.value=0;slider.dispatchEvent(new Event('input',{bubbles:true}))
});true`);
assert.deepEqual(await evaluate(`[...$('stWeights').querySelectorAll('output')].map(o=>o.textContent)`),['0%','0%','100%','0%','0%','0%','0%','0%','0%','0%','0%']);
assert.deepEqual(await evaluate("musicOdds.weights('menu')"),[0,0,1,0,0,0,0,0,0,0,0]);
assert.deepEqual(await evaluate("[0,.25,.5,.999999].map(v=>musicOdds.pick('menu',v))"),[2,2,2,2]);
assert.deepEqual(await evaluate("$('stEqual').click();musicOdds.weights('menu')"),Array(11).fill(5));
console.log('PASS A single menu track can reach 100%, survive the last slider reaching zero and reset');
assert.deepEqual(await evaluate("musicOdds.menu"),['versus','vanguard','ignition','overdrive','starfall','rushlight','turnkey','kickoff','hyperdrive','hotstick','spinup']);
// Older favourites and weighted mixes keep the same order. Equal mixes gain the new songs.
assert.deepEqual(await evaluate("musicOdds.set(8,[0,0,0,12]);musicOdds.weights(8)"),[0,0,0,12,0,0,0,0,0,0,0]);
assert.deepEqual(await evaluate("musicOdds.set(8,[3,2,1]);musicOdds.weights(8)"),[3,2,1,0,0,0,0,0,0,0,0]);
assert.deepEqual(await evaluate("musicOdds.set(13,[2,2,2]);musicOdds.weights(13)"),[2,2,2,2,2,2,2,2,2,2,2,2,2,2]);
assert.deepEqual(await evaluate("musicOdds.set(13,[0,0,0,10]);musicOdds.weights(13)"),[0,0,0,10,0,0,0,0,0,0,0,0,0,0]);
for(const [stage,mix,count] of [[8,'nocturne',11],[11,'flamenco',12],[12,'taiko',10],[13,'skyline',14],[14,'gridlock',13],
 [0,'kestrel',10],[1,'lavaflow',10],[5,'bitstorm',10],[11,'redshift',12],
 [13,'tidal',14],[13,'afterglow',14],[14,'blackout',13],[14,'switchback',13],
 [13,'slipstream',14],[4,'underice',10],[9,'underice',10],[2,'wildwood',10],[3,'ratchet',10],[8,'cloudwake',11],
 [0,'airburst',10],[1,'furnace',10],[2,'petalstorm',10],[3,'shockrail',10],[4,'glacier',10],[5,'nightbell',10],
 [6,'furnace',9],[7,'nightbell',9],[8,'airburst',11],[9,'glacier',10],[10,'nightbell',9],[11,'furnace',12],
 [12,'petalstorm',10],[13,'airburst',14],[13,'shockrail',14],[14,'shockrail',13],[14,'furnace',13],
 ['result','sparkline',5],['menu','rushlight',11],['menu','turnkey',11],
 ['menu','kickoff',11],['menu','hyperdrive',11],[0,'skylance',10],[1,'cinder',10],[2,'matsuri',10],
 [3,'brassknuckle',10],[4,'aurora',10],[5,'violetfire',10],[13,'sunstreak',14],[14,'overclock',13],
 [9,'tempest',10],[10,'thunderhead',9],
 ['menu','hotstick',11],['menu','spinup',11],[0,'crosswind',10],[1,'redline',10],
 [2,'hayate',10],[3,'switchyard',10],[4,'icefall',10],[5,'requiem',10],
 [0,'siege',10],[13,'samba',14],[14,'glitch',13],[1,'flare',10],
 [7,'duel',9],[11,'eclipse',12],[11,'flameline',12],[9,'orbitals',10],
 [10,'toccata',9],[12,'marimba',10]]){
 const result=await evaluate(`(()=>{
  const stage=${JSON.stringify(stage)},mix='${mix}',select=$('stScene');
  select.value=String(stage);select.onchange();$('stEqual').click();
  const list=musicOdds.pool(stage),inputs=[...$('stWeights').querySelectorAll('input')];
  inputs.forEach((slider,i)=>{if(list[i]!==mix){slider.value=0;slider.dispatchEvent(new Event('input'))}});
  if(typeof stage==='string'){
   const name=list[musicOdds.pick(stage,.99)];
   return [inputs.length,name,musicOdds.url(name).endsWith('/'+mix+'.mp3')]
  }
  const track=selectBattleTrack(stage,.99);
  return [inputs.length,track.name,battleMusicSource(track).endsWith('/'+mix+'.mp3')]
 })()`);
 assert.deepEqual(result,[count,mix,true]);
}
console.log('PASS Stage sliders and battle audio agree for moved arrangements and both city stages');
await evaluate("$('stClose').click();true");
assert.deepEqual(await evaluate("musicOdds.set('menu',[1,2,3,4,10]);[.01,.1,.22,.4,.95].map(v=>musicOdds.pick('menu',v))"),[0,1,2,3,4]);
assert.deepEqual(await evaluate("musicOdds.set('10',[5,0,0]);[selectBattleTrack(10,.99).index,selectBattleTrack(5,.99).name]"),[0,'requiem']);
console.log('PASS Weighted menu selection and independent preferences for shared stage music');
await evaluate("roomState.team=false;renderRoom();true");
assert.deepEqual((await teamStyles()).map(x=>x.badge),['P1','P2','P3','P4']);
console.log('PASS Team palettes stay consistent through CPU readiness, seat swaps and mode changes');
console.log('PASS Winner portrait, last-stock zoom, team controls and mobile lobby widths');
}finally{ws?.close();proc.kill();await delay(150);fs.rmSync(profile,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
