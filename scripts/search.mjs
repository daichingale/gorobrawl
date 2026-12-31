function matchSearch(path){
 if(!document.querySelector||!$('seekDialog')?.querySelector)return;
 const dlg=$('seekDialog'),status=$('seekStatus'),go=$('seekGo'),pick=$('seekFighter'),prefs=$('seekSpeed');
 const key='brawl.search.'+path;
 let client,score=1000,queue=null,socket=null,park=null,interval,deadline,startTime,against,scored=null,playing=false,paired=false;
 try{client=localStorage.getItem(key);if(!client){client=crypto.randomUUID();localStorage.setItem(key,client)}
  score=Math.max(600,Math.min(1400,Number(localStorage.getItem(key+'.score'))||1000))
 }catch{}
 function label(){ $('seekRating').textContent='この端末の実力目安　'+score }
 function clean(){
  clearInterval(interval);clearTimeout(deadline);
  const q=queue;queue=null;q?.close()
 }
 function done(note=''){
  clean();dlg.close();
  if(!park)return;
  const old=park;park=null;
  if(socket){const s=socket;socket=null;s.close()}
  document.body.classList.remove('crossDuel');playing=paired=false;
  ringToolsUI.reset();window.duelFilm?.interrupt();endToMenu();mode='cpu';openOnline();
  onlineLatest=null;onlineMatchId=null;onlineResult=false;onlineSeat=-1;
  roomSocket=null;roomState=null;onlineId=null;
  if(old.socket?.readyState===1){
   roomSocket=old.socket;roomSocket.onmessage=old.handler;roomState=old.state;onlineId=old.id;
   network.receive({type:'welcome',stream:1});
   ringToolsUI.message({type:'welcome',id:old.id,resume:old.resume});
   if(typeof syncRoomPool==='function')syncRoomPool(roomState.roster);
   roomSend({type:'zone',zone:old.zone});renderRoom()
  }else if(old.state)connectRoom(false,old.state.code);
  if(note)$('onlineStatus').textContent=note
 }
 function stop(note){
  clean();if(park){done(note);return}
  status.textContent=note;go.disabled=false;go.textContent='相手を探す';pick.disabled=prefs.disabled=false
 }
 function pair(data){
  clean();against=data.opponent;
  park={socket:roomSocket,state:roomState,id:onlineId,zone:myZone(),handler:roomSocket?.onmessage,resume:ringToolsUI.hold()};
  if(roomSocket){
   const saved=park;
   roomSocket.onmessage=e=>{const msg=JSON.parse(e.data);if(msg.type==='room')saved.state=msg.room};
   roomSend({type:'zone',zone:'lounge'})
  }
  roomSocket=null;roomState=null;onlineId=null;onlineSeat=-1;onlineLatest=onlineMatchId=null;
  document.body.classList.add('crossDuel');ringToolsUI.reset();
  const u=url();u.searchParams.set('code',data.code);u.searchParams.set('ticket',data.ticket);u.searchParams.set('fighter',pick.value);
  try{socket=roomSocket=new WebSocket(u.href)}catch{return done('通信を開始できませんでした')}
  const s=socket;status.textContent='対戦相手が見つかりました。接続中…';
  deadline=setTimeout(()=>done('相手が参加できませんでした。再度検索できます。'),18000);
  s.onclose=()=>{if(s===socket)done('対戦を終了しました')};
  s.onmessage=e=>{
   if(s!==socket)return;
   const msg=network.receive(JSON.parse(e.data));if(!msg)return;
   if(ringToolsUI.message(msg))return;
   if(msg.type==='welcome'){
    onlineId=msg.id;return
   }
   if(msg.type==='error'){status.textContent=msg.message;return}
   if(msg.type==='room'){
    roomState=msg.room;
    const seats=roomState.seats;onlineSeat=seats.findIndex(v=>v?.id===onlineId);
    const me=seats[onlineSeat],other=seats[1-onlineSeat];
    if(!me)return;
    if(!other){if(paired&&!playing)return done('相手が退出しました');return}
    if(!paired){paired=true;clearTimeout(deadline);deadline=setTimeout(()=>{if(!playing)done('準備時間が終了しました')},60000)}
    if(playing){if(!roomState.running)renderQuickReady();return}
    go.disabled=false;go.textContent=me.ready?'準備を取り消す':'準備完了';
    status.textContent='対戦相手　'+brawlDisplayName(FIGHTERS[other.fighter])+(other.ready?'　準備完了':'　準備中');
    return
   }
   if(msg.type!=='snapshot')return;
   const m=msg.match;
   if(!playing||onlineMatchId!==msg.matchId){
    clearTimeout(deadline);playing=true;dlg.close();onlineMatchId=msg.matchId;onlineLatest=m;enterOnlineMatch()
   }
   match=onlineLatest=m;window.duelFilm?.sample(m,msg.matchId);
   if(m.over&&!onlineResult){
    onlineResult=true;showOverlay(true);$('back').textContent='元に戻る';$('quickReady').hidden=true;
    if(scored!==msg.matchId&&m.frame>=120&&!/退出|エラー|空になり/.test(m.reason||'')){
     scored=msg.matchId;
     const actual=m.winner<0?.5:m.winner===onlineSeat?1:0;
     const delta=Math.round(32*(actual-1/(1+10**((against-score)/400))));
     score=Math.max(600,Math.min(1400,score+delta));try{localStorage.setItem(key+'.score',score)}catch{}
     $('overlayText').textContent+='　実力目安 '+score
    }
   }
  }
 }
 function url(){return new URL((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+path)}
 function search(){
  if(socket){if(paired)roomSend({type:'start',ready:!roomState.seats[onlineSeat].ready});return}
  if(queue)return;
  client??=crypto.randomUUID();
  const u=url();u.search=new URLSearchParams({find:'1',client,speed:prefs.value,score});
  startTime=Date.now();go.disabled=pick.disabled=prefs.disabled=true;
  try{queue=new WebSocket(u.href)}catch{return stop('接続できませんでした')}
  const s=queue;
  status.textContent='接続中…';
  const ping=()=>{
   if(queue!==s)return;
   const elapsed=Math.floor((Date.now()-startTime)/1000);
   if(elapsed>=120)return stop('相手が見つかりませんでした。もう一度検索できます。');
   if(s.readyState===1){s.send('find');status.textContent='対戦相手を検索中　'+elapsed+'秒'+(elapsed>=10&&prefs.value==='skill'?' ・ 検索範囲を拡大中':'')}
  };
  s.onopen=ping;interval=setInterval(ping,3000);
  s.onmessage=e=>{if(queue===s)pair(JSON.parse(e.data))};
  s.onclose=()=>{if(queue===s)stop('検索を終了しました。再度検索できます。')}
 }
 $('seekOpen').onclick=()=>{
  if(onlineSeat>=0||benchIndex()>=0){$('onlineStatus').textContent='リングと対戦待ちを離れてから検索できます';return}
  pick.replaceChildren();
  FIGHTERS.forEach((f,i)=>{if(path==='/arena/room'||(!f.regalia&&!HIDDEN_FIGHTERS.some(a=>a.id===i)))pick.add(new Option(brawlDisplayName(f),String(i)))});
  if([...pick.options].some(o=>+o.value===selected))pick.value=String(selected);
  stop('匿名の1対1 ・ 3ストック ・ 両者の準備で開始');label();dlg.showModal()
 };
 $('seekOpen').disabled=location.protocol==='file:';
 go.onclick=search;
 $('seekCancel').onclick=()=>done();
 dlg.oncancel=e=>{e.preventDefault();done()};
 for(const id of ['exit','back'])$(id).addEventListener('click',e=>{if(!park)return;e.stopImmediatePropagation();done()},true);
 window.crossPlay={busy:()=>!!park,cancel(){if(queue||dlg.open)done()}}
}
export function withSearch(h,file){
 if(file.includes('/ness/'))return h;
 const path=file.includes('/arena/')?'/arena/room':'/goro/room';
 return h.replace('return {reset,draw,recover,','return {reset,draw,recover,hold:()=>secret,')
 .replace("function enterOnlineMatch(){","function enterOnlineMatch(){if(!window.crossPlay?.busy())window.crossPlay?.cancel();")
 .replace("function renderQuickReady(){","function renderQuickReady(){if(window.crossPlay?.busy()){$('quickReady').hidden=true;return}")
 .replace('id="onlineStatus" class="online-status" role="status"></p>',`id="onlineStatus" class="online-status" role="status"></p>
 <button type="button" id="seekOpen">部屋を越えて対戦　›</button>
 <dialog id="seekDialog" aria-label="部屋を越えて対戦"><h3>部屋を越えて対戦</h3>
 <label>ファイター<select id="seekFighter"></select></label><label>マッチング<select id="seekSpeed"><option value="skill">実力が近い相手</option><option value="fast">速さ優先</option></select></label>
 <small id="seekRating"></small><p id="seekStatus" role="status"></p><button id="seekGo" class="primary">相手を探す</button> <button id="seekCancel">戻る</button>
 <p>同じ版の参加者と対戦します。名前とチャットは非公開。実力目安はこの端末の部屋横断戦で更新します。</p></dialog>`)
 .replace('</head>',`<style>
 #seekOpen{display:block;margin:6px auto;color:#ffdd97;border:1px solid #947954;padding:7px 16px;font-size:13px}
 #seekDialog{width:min(94vw,410px);max-height:94dvh;overflow:auto;border:1px solid #b89753;color:#f5dfb6;background:#101726;padding:16px;text-align:center}
 #seekDialog h3{margin:0 0 8px}#seekDialog label{display:grid;grid-template-columns:100px 1fr;align-items:center;font-size:12px;margin:6px 0}
 #seekDialog select{min-width:0;width:100%}#seekDialog p{font-size:12px;line-height:1.5}#seekDialog::backdrop{background:#02050ddb}
 .crossDuel :is(#arenaGameChat,#toggleDanmaku,#quickReady,#ringNext,#battleQueue){display:none!important}
 </style></head>`)
 .replace('</script>',()=>';('+matchSearch.toString()+')('+JSON.stringify(path)+');</script>')
}
