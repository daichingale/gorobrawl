// Install after the edition-specific client patches, sharing the game's lexical scope.
function installRing(){
 let secret='',retry=null,timer=0,last=0,stats=new Map(),seen=0;
 const now=()=>Date.now();
 function reset(){
  if(timer)clearTimeout(timer);retry=null;secret='';stats.clear();last=seen=0;
  $('ringPing').hidden=$('ringNext').hidden=true
 }
 function dial(){
  if(!retry)return;
  if(timer)clearTimeout(timer);
  if(now()>retry.end){const old=roomSocket;roomSocket=null;old?.close();reset();openOnline();$('onlineStatus').textContent='復帰期限が切れました。前の部屋に再参加できます。';return}
  retry.dialing=true;
  connectRoom(false,retry.code);
  // Some radios leave the socket indefinitely in CONNECTING.
  timer=setTimeout(()=>{if(retry)dial()},6500)
 }
 function recover(){
  if(!retry){
   if(!secret||!roomState?.running||onlineSeat<0||!roomState.multi||mode!=='online'||scene!=='game')return false;
   retry={code:roomState.code,end:now()+60000,wait:350}
  }
  retry.dialing=false;clearInput();if(timer)clearTimeout(timer);
  $('ringPing').hidden=false;$('ringPing').dataset.warn='true';$('ringPing').textContent='通信切断 · 同じ席に復帰中…';
  timer=setTimeout(dial,retry.wait);retry.wait=Math.min(3500,retry.wait*2);
  return true
 }
 function draw(){
  const r=roomState;if(!r||retry||!$('ringInfo')?.firstElementChild)return;
  const stale=now()-last>5500;
  const seats=r.seats.filter(Boolean);
  const value=p=>stats.get(p.id)?.[1];
  const warn=p=>!p.bot&&(stale||stats.get(p.id)?.[2]||value(p)==null&&now()-seen>7000);
  const label=p=>p.bot?'CPU':stale||value(p)==null?'…':value(p)+'ms';
  const next=(r.rotation!=='fixed'||seats.length<r.seats.length)&&r.queue?.[0];
  const line=seats.map(p=>'P'+(p.seat+1)+' '+p.label).join(' ／ ');
  const box=$('ringInfo');
  box.firstElementChild.textContent=(r.running?'対戦中　':'次の対戦　')+(line||'参加待ち')+(next?'　｜ 次の挑戦者　'+next.label:'');
  box.lastElementChild.textContent=r.members.filter(p=>!p.bot).sort((a,b)=>(a.seat<0?10:a.seat)-(b.seat<0?10:b.seat)).map(p=>(warn(p)?'⚠ ':'')+(p.seat>=0?'P'+(p.seat+1)+' ': '')+p.label+' '+label(p)).join('　');
  box.dataset.warn=String(r.members.some(warn));
  const ping=$('ringPing');
  ping.hidden=!(r.running&&mode==='online'&&scene==='game'&&!roomPractice&&!onlineResult);
  ping.dataset.warn=String(stale||seats.some(warn));
  ping.textContent=(ping.dataset.warn==='true'?'⚠ 回線低下　':'')+seats.filter(p=>!p.bot).map(p=>'P'+(p.seat+1)+' '+label(p)).join('　');
  const result=mode==='online'&&scene==='game'&&onlineResult&&!r.running;
  $('ringNext').hidden=!result;
  if(result){
   $('ringNext').textContent='次の対戦　'+line+(next?'　｜ 次の挑戦者　'+next.label:'');
   if($('quickReady'))return;
   const b=$('rematch');b.hidden=onlineSeat<0||seats.length<(r.multi?3:2)||r.team&&new Set(seats.map(p=>r.sides[p.seat])).size<2||!!r.seats[onlineSeat]?.ready;
   b.textContent=['draft','squad3','squad5'].includes(r.draw)?'次の選出へ':'次戦に準備完了'
  }
 }
 function poll(){
  if(retry||!secret||!roomState||document.hidden)return;
  if(now()-last>8500&&recover()){dial();return}
  roomSend({type:'probe'});draw()
 }
 if(typeof setInterval==='function')setInterval(poll,1800);
 function resume(){
  if(document.hidden)return;
  if(!retry)poll();
  else if(!retry.dialing)dial()
 }
 window.addEventListener('online',resume);
 document.addEventListener('visibilitychange',resume);
 return {reset,draw,recover,
  url(uri,code){
   if(!retry||code!==retry.code){reset();return uri}
   const u=new URL(uri);u.searchParams.set('resume',secret);return u.href
  },
  message(msg){
   // A resumed socket can stall between welcome and the room state.
   // Keep the retry deadline alive, but use the newly issued resume token.
   if(retry&&msg.type==='room'&&msg.room.code===retry.code){
    if(timer)clearTimeout(timer);timer=0;retry=null
   }
   if(msg.type==='welcome'){
    if(retry&&!msg.rejoined){
     reset();openOnline();$('onlineStatus').textContent='対戦が終了したか、復帰期限が切れました。'
    }
    secret=msg.resume||'';stats.clear();seen=last=now();
    onlineId=msg.id;if(secret)roomSend({type:'probe'});return !!msg.rejoined
   }
   if(msg.type==='echo'){last=now();roomSend(msg);return true}
   if(msg.type==='quality'){stats=new Map(msg.rows.map(row=>[row[0],row]));draw();return true}
   return false
  }
 }
}
export function ringTools(html){
 function patch(a,b){if(!html.includes(a))throw Error(a);html=html.replace(a,()=>b)}
 const before=(a,b)=>patch(a,b+a);
 before('</head>',`<style>
 #ringInfo,#ringNext{margin:6px 0;font:600 12px/1.6 system-ui;color:#ecd6a0;overflow-wrap:anywhere;text-align:left}
 #ringInfo div{font-size:11px;color:#95d9cf;max-height:4.9em;overflow:auto;font-variant-numeric:tabular-nums}
 #ringPing{position:absolute;pointer-events:none;top:13%;left:50%;transform:translateX(-50%);background:#060e18bc;border-radius:5px;padding:2px 6px;color:#b6ede0;z-index:4;font:600 clamp(9px,1.35vw,13px)/1.3 system-ui;white-space:nowrap}
 #ringInfo[data-warn=true] div,#ringPing[data-warn=true]{color:#ffb985}
 #ringNext{font-size:clamp(10px,2.8vh,14px);text-align:center;max-width:94%;line-height:1.25}
 </style>`);
 before('<div class="ready-strip" id="readyStrip"', '<section id="ringInfo"><b></b><div></div></section>');
 before('<div id="overlay" class="overlay">','<div hidden id="ringPing"></div>');
 before('<div class="result-stats" id="resultStats"', '<div id="ringNext" hidden></div>');
 before('let oldSocket=roomSocket,socket;', 'uri=ringToolsUI.url(uri,clean);');
 before("if(msg.type==='welcome')","if(ringToolsUI.message(msg))return;");
 patch('onlineSeat=roomState.seats.findIndex(v=>v?.id===onlineId);','onlineSeat=roomState.seats.findIndex(v=>v?.id===onlineId);ringToolsUI.draw();');
 patch('let joined=!!roomState;roomSocket=null;', 'let joined=!!roomState;roomSocket=null;if(ringToolsUI.recover())return;ringToolsUI.reset();');
 patch('function leaveOnlineRoom(){','function leaveOnlineRoom(){ringToolsUI.reset();');
 patch("function resetResult(){","function resetResult(){$('ringNext').hidden=$('ringPing').hidden=true;");
 patch("watchPending=false;enterOnlineMatch();","watchPending=false;enterOnlineMatch();ringToolsUI.draw();");
 if(!html.includes('id="quickReady"'))patch("mode==='online'?returnOnline():","mode==='online'?(returnOnline(false),roomSend({type:'start',ready:true})):");
 before('</script></body></html>', '\nconst ringToolsUI=('+installRing.toString()+')();\n');
 return html
}
