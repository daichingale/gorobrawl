// Compact pose samples for playback. A takeover is a private branch of a duel.
function filmRoom(){
 if(!document.querySelector||!$('filmScreen')?.getContext)return;
 const box=$('filmBox'),bar=$('filmSeek'),ctx=$('filmScreen').getContext('2d');
 let id,completed=false,frames=[],best=[],stride=4,peak=-1,peakAt=0,latest=null,active=null,list=[],raf,lab=null,slot=0;
 const db=new Promise(resolve=>{
  try{const r=indexedDB.open('brawl.film.1.'+location.pathname,1);
   r.onupgradeneeded=()=>r.result.createObjectStore('clips');
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null);r.onblocked=()=>resolve(null)
  }catch{resolve(null)}
 });
 async function storeFilm(value){
  const d=await db;if(!d)return;
  try{const t=d.transaction('clips','readwrite'),s=t.objectStore('clips');
   if(value)s.put(value,'last');else s.delete('last');
   // Retain the in-memory fallback until the transaction actually commits.
   // An open player has its own reference and can continue uninterrupted.
   t.oncomplete=()=>{
    if(value!==latest)return;
    latest=null;
    $('filmNote').textContent=value?'この端末に保存済み':''
   };
   t.onabort=()=>{if(value&&value===latest)$('filmNote').textContent='空き容量不足のため今回のみ再生できます'}
  }catch{}
 }
 // Only check the key on startup. A long fight can contain 900 snapshots.
 const previous=$('filmLast');
 let revision=0,screen=0;
 db.then(d=>{
  if(!d||revision)return;
  try{
   const r=d.transaction('clips').objectStore('clips').count('last');
   r.onsuccess=()=>{if(!revision&&r.result)previous.hidden=false}
  }catch{} // Storage may become unavailable after opening.
 });
 function readClip(d){
  return new Promise((resolve,reject)=>{
   const r=d.transaction('clips').objectStore('clips').get('last');
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
  })
 }
 function validFrames(a){
  return Array.isArray(a)&&a.length>0&&a.length<=900&&a.every(f=>
   Number.isFinite(f?.frame)&&f.s&&f.stage&&Array.isArray(f.players)&&f.players.length===2&&
   f.players.every(p=>p?.f&&Number.isFinite(p.damage)&&Number.isFinite(p.lives)))
 }
 function discardRecording(){
  frames=[];best=[];stride=4;peak=-1;peakAt=0
 }
 function leaveMatch(){
  id=undefined;completed=false;discardRecording()
 }
 function sample(m,token){
  if(!m||lab||m.rule||m.course||m.squad||m.draft||m.count||m.players.length!==2||!['local','cpu','online'].includes(m.s.mode)||m.s.challenge!=null||m.s.lab)return;
  if(id===token&&completed)return;
  if(id!==token){id=token;completed=false;discardRecording();$('filmResult').hidden=true}
  if(!m.over&&m.frame-(frames.at(-1)?.frame??-stride)<stride)return;
  try{
   // Display names belong to the live room, not the device's saved replay.
   const {names,...config}=m.s;
   const shot=structuredClone({...m,s:config,particles:[],launchTrace:null});
   frames.push(shot);
   if(frames.length>900){frames=frames.filter((_,i)=>!(i%2));stride*=2}
   const score=Math.max(...m.players.map(p=>(p.stats?.maxCombo||0)*8+(p.stats?.ko||0)*50+(p.stats?.parries||0)*4));
   if(score>peak){peak=score;peakAt=m.frame;best=frames.filter(f=>f.frame>=peakAt-225)}
   else if(m.frame<=peakAt+60)best.push(shot);
   if(!m.over)return;
   completed=true;revision++;
   latest={frames,best:peak>0?best:frames.filter(f=>f.frame>=m.frame-240),side:onlineSeat===1&&mode==='online'?1:0};
   discardRecording();
   $('filmResult').hidden=false;$('filmLast').hidden=false;
   $('filmNote').textContent='このブラウザで再生可能';storeFilm(latest)
  }catch{discardRecording()}
 }
 function stop(){cancelAnimationFrame(raf);$('filmPlay').textContent='再生'}
 function seek(i){
  bar.value=slot=Math.min(list.length-1,Math.max(0,i));const s=list[slot];
  draw(s,ctx,true);
  $('filmTime').textContent=(s.frame/60).toFixed(1)+'秒　'+s.players.map(p=>Math.round(p.damage)+'% ×'+p.lives).join(' ／ ');
  $('filmTry').disabled=s.over||roomState?.running&&onlineSeat>=0
 }
 function play(){
  if($('filmPlay').textContent==='停止'){stop();return}
  if(slot>=list.length-1)seek(0);
  const t=performance.now(),f=list[slot].frame;
  $('filmPlay').textContent='停止';
  function tick(now){
   if(!box.open)return stop();
   let j=slot;while(j+1<list.length&&list[j+1].frame<=f+(now-t)*.06)j++;
   if(j!==slot)seek(j);
   if(j===list.length-1)return stop();raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
 }
 function select(highlight){
  stop();list=highlight?active.best:active.frames;bar.max=list.length-1;
  $('filmAll').setAttribute('aria-pressed',String(!highlight));$('filmBest').setAttribute('aria-pressed',String(highlight));
  seek(0);play()
 }
 let loading=false;
 async function open(event){
  if(loading||box.open||lab)return;
  let clip=latest;
  if(!clip){
   const button=event.currentTarget,label=button.textContent,version=revision,view=screen;
   const stale=()=>version!==revision||view!==screen||button.hidden||document.hidden||
    document.querySelector('dialog[open]')||!$('profileDialog').hidden||
    (button===previous?$('menu').hidden:!$('overlay').classList.contains('show'));
   loading=true;button.disabled=true;button.textContent='読み込み中…';
   try{
    const data=await readClip(await db);
    if(stale())return;
    if(!validFrames(data?.frames))throw Error('Invalid replay');
    clip={frames:data.frames,best:validFrames(data.best)?data.best:data.frames,side:data.side===1?1:0}
   }catch{
    if(!stale()){$('filmResult').hidden=previous.hidden=true}
    return
   }finally{loading=false;button.disabled=false;button.textContent=label}
  }
  active=clip;$('filmSide').value=String(active.side);box.showModal();select(false)
 }
 $('filmLast').onclick=$('filmResult').onclick=open;
 $('filmAll').onclick=()=>select(false);$('filmBest').onclick=()=>select(true);
 $('filmClose').onclick=()=>box.close();box.onclose=()=>{
  if(box.open)return;
  stop();
  if(!lab){list=[];active=null}
 };
 $('filmDelete').onclick=()=>{if(!confirm('保存した試合を削除しますか？'))return;stop();revision++;latest=active=null;frames=[];best=[];list=[];storeFilm(null);box.close();$('filmLast').hidden=$('filmResult').hidden=true};
 $('filmPlay').onclick=play;bar.oninput=()=>{stop();seek(+bar.value)};
 $('filmRewind').onclick=()=>{stop();const f=list[slot].frame-180;seek(list.findIndex(v=>v.frame>=f))};
 function restore(p){
  p.prev=blank();p.cmdHistory=[];p.buffer={};p.observed??={};p.bot=false;p.aiPlan=null;
  if(p.twin)restore(p.twin)
 }
 function tryScene(){
  if(!list[slot]||list[slot].over||roomState?.running&&onlineSeat>=0)return;
  stop();box.close();setArenaTitle(false);resetResult();clearInput();paused=false;acc=0;
  lab={side:+$('filmSide').value};mode='lab';scene='game';match=structuredClone(list[slot]);match.players.forEach(restore);
  settings=match.s={...match.s,mode:'cpu',lab:true,level:3};
  $('game').classList.add('show');document.body.classList.remove('online-watch','online-playing');document.body.classList.add('playing');
  $('menu').hidden=$('onlineLobby').hidden=$('trainingTools').hidden=true;
  $('arenaName').textContent='再現練習　P'+(lab.side+1)+' vs CPU';
  $('overlay').classList.remove('show');$('filmRetry').hidden=false;$('pause').disabled=false;resultFramePainted=false;last=performance.now()
 }
 $('filmTry').onclick=$('filmRetry').onclick=tryScene;
 function leave(reopen=false){
  if(!lab)return;
  if(!reopen){list=[];active=null}
  $('filmRetry').hidden=true;lab=null;mode='cpu';if(roomState)returnOnline(false);else{endToMenu();changeMode('cpu')}
 }
 function tick(elapsed){
  if(!lab)return false;
  if(!paused){
   acc+=elapsed;
   for(let n=0;n<5&&acc>=dt&&!match.over;n++,acc-=dt){
    const side=lab.side,p=match.players,b=[blank(),blank()];
    b[side]=inputFor(0);b[1-side]=cpu(match,p[1-side],p[side],3);
    step(match,b);tapQueue.clear();touchDirs={};keyQueue.clear()
   }
   if(match.over){leave(true);box.showModal();seek(slot);return true}
  }
  paintMatchFrame();return true
 }
 for(const name of ['exit','back','rematch'])$(name).addEventListener('click',e=>{if(lab){e.stopImmediatePropagation();if(name==='rematch')tryScene();else leave()}},true);
 window.duelFilm={sample,tick,leave,leaveMatch,changeScreen(){screen++},interrupt(){if(box.open)box.close();leave()},get playing(){return !!lab}}
}
export function withFilm(h){
 return h.replace('<button id="quickReady"', '<button id="filmResult" hidden>リプレイ</button><button id="quickReady"')
 .replace('<div class="cols" id="battleOptions1">','<button id="filmLast" hidden>前の試合を見る・再現練習</button><div class="cols" id="battleOptions1">')
 .replace('<button id="padEdit"', '<button id="filmRetry" hidden>同じ場面から</button><button id="padEdit"')
 .replace('<section id="game"',`<dialog id="filmBox" aria-label="直近の1対1"><header><button id="filmAll">全体</button><button id="filmBest">ベストプレイ</button><button id="filmClose">閉じる</button></header>
 <canvas id="filmScreen" width="960" height="540"></canvas><input id="filmSeek" type="range" min="0" aria-label="再生位置">
 <div id="filmTime"></div><footer><button id="filmRewind">3秒戻す</button><button id="filmPlay">再生</button><select aria-label="操作する側" id="filmSide"><option value="0">P1</option><option value="1">P2</option></select><button id="filmTry" class="primary">ここからCPUと練習</button></footer>
 <small>直近の1対1を自動保存 ・ 練習は戦績対象外</small> <small id="filmNote"></small> <button id="filmDelete">削除</button></dialog><section id="game"`)
 .replace('</head>',`<style>
 #filmBox{width:min(96vw,850px);border:1px solid #bd995c;background:#0e111c;color:#ffe1ac;text-align:center;max-height:98dvh;padding:8px;overflow:auto}
 #filmBox::backdrop{background:#030510e8}#filmBox header,#filmBox footer{display:flex!important;justify-content:center;flex-wrap:wrap;gap:5px;margin:0;padding:0}
 #filmScreen{display:block;width:min(100%,calc((100dvh - 165px)*1.7778));margin:4px auto}#filmSeek{width:95%;touch-action:none}
 #filmBox :is(button,select){width:auto;font-size:12px;min-height:28px;padding:5px 9px}#filmBox button[aria-pressed=true]{color:#ffdc85;border-color:currentColor}
 #filmTime,#filmBox small{font-size:11px}#filmResult[hidden],#filmRetry[hidden],#filmLast[hidden]{display:none!important}
 #overlay .actions{flex-wrap:wrap}#filmDelete{background:transparent;border:0;color:#df9d9d}
 </style></head>`)
 .replace("function setArenaTitle(open){","function setArenaTitle(open){if(open)window.duelFilm?.changeScreen();")
 .replace("function endToMenu(){","function endToMenu(){window.duelFilm?.leaveMatch();")
 .replace("function resetResult(){","function resetResult(){window.duelFilm?.changeScreen();$('filmResult').hidden=true;")
 .replace("if(match.squad)rotateStock(match,newMatch);","window.duelFilm?.sample(match,match);if(match.squad)rotateStock(match,newMatch);")
 .replace("onlineLatest=msg.match;","onlineLatest=msg.match;if(onlineSeat>=0)window.duelFilm?.sample(msg.match,msg.matchId);")
 .replace("function enterOnlineMatch(){","function enterOnlineMatch(){window.duelFilm?.interrupt();")
 .replace('const ready=!paused&&!match.over&&!match.count','if(window.duelFilm?.tick(elapsed))return;const ready=!paused&&!match.over&&!match.count')
 .replace("const local=match.players[mode==='online'?onlineSeat:0]","const local=match.players[mode==='online'?onlineSeat:mode==='lab'?+$('filmSide').value:0]")
 .replace('</script>',()=>';('+filmRoom.toString()+')();</script>')
}
