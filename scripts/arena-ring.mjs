const ui=`<div class="ringModes"><label>対戦形式<select id="ringMode"><option value="duel">1対1</option><option value="multi">みんなで対戦（3〜4人）</option></select></label><label>試合後の交代<select id="rotation"><option value="loser">負け抜け</option><option value="winner">勝ち抜け</option><option value="fixed">同じメンバーで連戦</option></select></label></div><small id="rotationHint"></small>`;
const queue=`<section id="waitBench"><div><strong>対戦待ち</strong><button id="joinQueue">列に並ぶ</button></div><p id="waitLine"></p>
<div id="queueFloor" class="lobby-floor" tabindex="0" role="region" aria-label="対戦待ち。床をタップして参加・移動。矢印キーでも移動できます">
<div id="queueActors"></div><div class="lobby-floor-tip" id="queueTip"></div></div></section>`;
const css=`
#hostTools .bot-actions button[hidden]{display:none!important}
#ringHall[data-multi=true] .ring{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
#ringHall[data-multi=true] .ring-vs,#ringHall .ring button[hidden],#game #battleQueue[hidden]{display:none!important}
#ringHall .ring #seat2{--seat:#ffdf80}#ringHall .ring #seat3{--seat:#b5eb9b}
#ringHall .ring button:disabled[data-occupied=true]{opacity:1}
#ringHall .ring .ringConfirm{font:bold 13px sans-serif;letter-spacing:.06em;color:#ffce86;line-height:1.5}
#ringHall .ring button[data-confirmed=true] .ringConfirm{color:#9bedca}
#ringHall .ring button[data-confirmed=true]{border-color:#88ddb6;box-shadow:inset 0 -24px 26px #1a71432b}
#ringHall .ring button span{max-width:100%;overflow-wrap:anywhere}
#onlineLobby #readyStrip #readyDetail,#waitLine,#ptStatus{white-space:normal;overflow-wrap:anywhere;text-overflow:clip;overflow:visible;max-width:none;color:#edd4a9}
#onlineLobby #readyStrip .ready-copy{min-width:0;flex:1}
#waitBench{padding:12px 15px;background:linear-gradient(100deg,#26313b,#11151c);border-block:1px solid #ab8955}
#onlineLobby #queueFloor{height:clamp(185px,34vw,235px);border:1px solid #a78a5d88;background-position:center,60% 62%,center}
#queueActors{position:absolute;inset:0 0 22px}
#queueActors .actor-label{max-width:112px;overflow:hidden;text-overflow:ellipsis}
#queueFloor:focus-visible{outline:2px solid #eed39d}
#waitBench>div:first-child{display:flex;align-items:center;justify-content:space-between;color:#f2d9a9}
#waitLine{font-size:13px;margin:6px 0;line-height:1.6}
.ringModes{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ringModes label,.ringModes select{min-width:0;width:100%}
#rotationHint{display:block;line-height:1.6;color:#e7c998;margin:8px 0}
@media(max-width:720px){#ringHall[data-multi=true] .ring{grid-template-columns:1fr 1fr;padding:6px}#ringHall[data-multi=true] .ring button{min-height:125px;padding:5px;gap:1px}#ringHall[data-multi=true] .ring canvas{height:59px;width:65px}.ringModes{grid-template-columns:1fr}}
`;
function benchIndex(){return roomState?.queue?.findIndex(p=>p.id===onlineId)??-1}
function joinBench(join,point={}){
 roomSend({type:'queue',join,...point,fighter:arenaFighterId($('onlineFighter').value)??selected,avatar:syncArenaAvatar(false)})
}
function renderBench(r,host,ready){
 const line=r.queue||[],my=benchIndex(),fighters=r.seats.filter(Boolean),people=fighters.filter(p=>!p.bot);
 const pending=people.filter(p=>!p.ready),me=r.seats[onlineSeat];
 $('ringHall').dataset.multi=String(!!r.multi);
 $('ringMode').value=r.multi?'multi':'duel';$('rotation').value=r.rotation||'loser';
 $('rotation').disabled=$('ringMode').disabled=r.running||!host;
 const hint={winner:'勝った人が待機者と交代し、列の最後尾へ。',loser:'負けた人が待機者と交代し、列の最後尾へ。',fixed:'同じメンバーで連戦。空席ができたときだけ交代。'};
 $('rotationHint').textContent=hint[r.rotation||'loser']+' 空席には対戦待ちの先頭から入ります。';
 $('ringStageName').textContent=(r.multi?'みんなで対戦':'1対1')+' ／ '+$('rotation').selectedOptions[0].textContent+' ／ '+stageLabel(r.stage);
 for(let i=0;i<4;i++){
  const b=$('seat'+i),p=r.seats[i],ok=!!(p?.bot||p?.ready);
  b.hidden=i>=r.seats.length;b.dataset.confirmed=String(ok);
  const state=!p?'':r.running?'対戦中':p.bot?('CPU '+(['','やさしい','ふつう','強い','最強'][p.level]||'')):ok?'✓ 準備完了':'○ 未準備';
  $('confirm'+i).textContent=state;
  if(p)b.setAttribute('aria-label','P'+(i+1)+' '+p.label+' '+state)
 }
 const count=(people.length-pending.length)+' / '+people.length;
 const missing=pending.map(p=>'P'+(p.seat+1)+' '+p.label).join('・');
 $('ringState').textContent=r.running?'対戦中':ready?'準備完了 '+count:fighters.length+' / '+r.seats.length+' 人';
 $('onlineStatus').textContent=r.running?'試合中':ready?'全員が対戦開始を押すと始まります':(r.multi?'3〜4人':'2人')+'で対戦できます';
 if(ready&&!people.length){
  $('ringState').textContent='CPU '+fighters.length+'人';
  $('onlineStatus').textContent='部屋の誰でも対戦を開始できます';
  setText($('readyTitle'),'CPU対戦');
  setText($('readyDetail'),'誰か1人が押すと開始');
  $('onlineStart').hidden=false;$('onlineStart').disabled=false;$('onlineStart').textContent='対戦開始'
 }else if(ready&&people.length===1){
  $('ringState').textContent='CPU '+(fighters.length-1)+'人';
  const instruction=me?'あなたが押すと開始':people[0].label+' の開始待ち';
  $('onlineStatus').textContent=instruction;
  setText($('readyTitle'),'CPU対戦');setText($('readyDetail'),instruction);
  $('onlineStart').textContent='対戦開始'
 }else if(ready){
  setText($('readyTitle'),'準備完了　'+count);
  setText($('readyDetail'),pending.length?'あと'+pending.length+'人　'+missing:'全員準備完了');
  $('onlineStart').textContent=me?.ready?'準備を取り消す':'対戦開始'
 }
 $('waitLine').textContent=line.length?line.map((p,i)=>(i+1)+'　'+p.label+(p.id===onlineId?'（自分）':'')).join('　›　'):'待機中の人はいません。空席があればすぐに入場します。';
 for(const id of ['joinQueue','battleQueue']){
  $(id).hidden=id==='battleQueue'?(!!me||!r.running||roomPractice):false;
  $(id).disabled=!!me&&r.running;
  $(id).textContent=me?'リングを降りる':my<0?'対戦待ちに入る':(my+1)+'番目・列を抜ける'
 }
 $('queueFloor').dataset.current=String(my>=0);
 $('queueTip').textContent=me?'リングに参加中':my>=0?'床をタップして移動 ・ 順番は変わりません':r.running?'タップで対戦待ちへ ・ 試合後に入場':'タップで参加 ・ 空席があればリングへ';
 if(my>=0)$('myLocation').textContent='対戦待ち　'+(my+1)+'番目';
}
export function ringLobby(h){
 const patch=(from,to)=>{if(!h.includes(from))throw Error('Ring hook '+from);h=h.replace(from,()=>to)};
 patch('</style>',css+'</style>');
 patch('<label for="onlineStage">',ui+'<label for="onlineStage">');
 patch('<p class="location-line">',queue+'<p class="location-line">');
 patch('<button id="stInGame"', '<button id="battleQueue" hidden>対戦待ちに入る</button><button id="stInGame"');
 patch('<button id="bot1">P2にCPU追加</button>',[1,2,3].map(i=>'<button id="bot'+i+'"'+(i>1?' hidden':'')+'>P'+(i+1)+'にCPU追加</button>').join(''));
 patch("for(let i=0;i<2;i++){let v=r.seats[i],b=$('bot'+i);","for(let i=0;i<4;i++){let v=r.seats[i],b=$('bot'+i);b.hidden=i>=r.seats.length;");
 patch("for(let i=0;i<2;i++)$('bot'+i).onclick","for(let i=0;i<4;i++)$('bot'+i).onclick");
 const seat=h.match(/<button id="seat1".*?<\/button>/)[0];
 patch(seat,seat+[2,3].map(i=>seat.replace(/(seat|ringAvatar|seatName|seatFighter|seatRecord)1/g,'$1'+i).replace('id="seat'+i+'"','id="seat'+i+'" hidden').replaceAll('P2','P'+(i+1))).join(''));
 for(let i=0;i<4;i++)patch('<small class="seat-record" id="seatRecord'+i+'"','<strong class="ringConfirm" id="confirm'+i+'"></strong><small class="seat-record" id="seatRecord'+i+'"');
 patch("function memberZone(v){", "function memberZone(v){if(v?.seat<0&&roomState?.queue?.some(q=>q.id===v.id))return 'queue';");
 patch("watch:'観戦席',lounge:", "watch:'観戦席',queue:'対戦待ち',lounge:");
 patch("$(z==='lounge'?'loungeActors'", "$(z==='queue'?'queueActors':z==='lounge'?'loungeActors'");
 patch("const display=lobbyDisplayName(v);", "const display=(z==='queue'?(r.queue.findIndex(q=>q.id===v.id)+1)+' · ':'')+lobbyDisplayName(v);");
 patch("v.id,v.seat,v.zone,v.avatar", "v.id,v.seat,memberZone(v),v.avatar");
 patch("if(zone!==myZone()){", "if(zone==='queue'&&onlineSeat>=0)return false;if(zone==='queue'&&benchIndex()<0){joinBench(true,xy);return true}if(zone!==myZone()){");
 patch("for(const [id,z] of [['loungeFloor','lounge']", "for(const [id,z] of [['queueFloor','queue'],['loungeFloor','lounge']");
 patch("const rect=floor.getBoundingClientRect();", "const rect=(z==='queue'?$('queueActors'):floor).getBoundingClientRect();");
 patch("onlineSeat>=0||myZone()==='watch')&&(scene", "onlineSeat>=0||myZone()==='watch'||(benchIndex()>=0&&watchPending))&&(scene");
 patch("else roomSend({type:'zone',zone:'lounge'})}endToMenu()", "else if(benchIndex()<0)roomSend({type:'zone',zone:'lounge'})}endToMenu()");
 patch("$('watchRoom').onclick=()=>roomSend({type:'watch'})", "$('watchRoom').onclick=()=>benchIndex()>=0?joinBench(false):roomSend({type:'watch'})");
 patch("if(match?.rule)window.partyCleanup?.();", "$('battleQueue').hidden=true;if(match?.rule&&mode==='party')window.partyCleanup?.();$('game').classList.remove('partyGame');");
 patch('function renderRoom(){',[benchIndex,joinBench,renderBench].join('\n')+'\nfunction renderRoom(){');
 patch('for(let i=0;i<2;i++){let v=r.seats[i],b=$(\'seat\'', "for(let i=0;i<r.seats.length;i++){let v=r.seats[i],b=$('seat'");
 patch("for(let i=0;i<2;i++)$('seat'", "for(let i=0;i<4;i++)$('seat'");
 patch("const ready=!r.running&&r.seats.every(Boolean),key=ready?r.seats.map", "const ready=!r.running&&r.seats.filter(Boolean).length>=(r.multi?3:2),key=ready?r.seats.filter(Boolean).map");
 patch("$('practiceStart').disabled=r.running&&onlineSeat>=0;", "$('practiceStart').disabled=r.running&&onlineSeat>=0;renderBench(r,host,ready);");
 patch("roomSend({type:'rules',stage:", "roomSend({type:'rules',multi:$('ringMode').value==='multi',rotation:$('rotation').value,stage:");
 patch("])$(id).onchange=sendRules;","])$(id).onchange=sendRules;$('ringMode').onchange=$('rotation').onchange=sendRules;");
 patch("$('onlineStart').onclick=()=>roomSend({type:'start'})","$('joinQueue').onclick=$('battleQueue').onclick=()=>onlineSeat>=0?roomSend({type:'watch'}):joinBench(benchIndex()<0);$('onlineStart').onclick=()=>roomSend({type:'start',ready:!roomState.seats[onlineSeat]?.ready})");
 patch("arenaSeat(onlineSeat);else syncArenaAvatar()", "arenaSeat(onlineSeat);else if(benchIndex()>=0)joinBench(true);else syncArenaAvatar()");
 patch("if(msg.type==='snapshot'){let fresh=", "if(msg.type==='spectateStart'){watchPending=true;return}if(msg.type==='snapshot'){let fresh=");
 patch("onlineLatest=msg.match;if(!roomPractice",`onlineLatest=msg.match;if(msg.match.rule){
  msg.match.seat=onlineSeat;
  for(const p of msg.match.players)p.tint=['#79e7ff','#ff8994','#ffe27e','#b8ff9a'][p.i]
 }if(!roomPractice`);
 patch("match=onlineLatest;if(!match.over)",`match=onlineLatest;$('game').classList.toggle('partyGame',!!match.rule);
 if(match.rule)$('partyHud').replaceChildren(...match.players.map(()=>document.createElement('div')));
 if(!match.over)`);
 patch("(p.i?'P2':'P1')+' '+brawlDisplayName(p.f)", "('P'+(p.i+1))+' '+brawlDisplayName(p.f)");
 return h
}

