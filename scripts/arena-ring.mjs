import {cityClient,cityStyle,cityMarkup} from './city.mjs';
import {citySites,nearestCitySite} from '../src/city.mjs';

const ui=`<div class="ringModes"><label>対戦形式<select id="ringMode"><option value="duel">1対1</option><option value="multi">乱闘</option><option value="team">チーム戦</option></select></label>
<small id="ringModeHint"></small>
<div id="ringTeams" hidden>
 <div class="teamHead"><b>チーム分け</b><button type="button" id="evenSides">均等に分ける</button></div>
 <div class="sideGrid">${Array.from({length:4},(_,i)=>`<button type="button" id="side${i}"><b></b><span></span></button>`).join('')}</div>
 <small id="sideHint"></small>
 <label>味方への攻撃<select id="ringFriendly"><option value="off">なし</option><option value="on">あり</option></select></label>
</div>
<label>試合後の交代<select id="rotation"><option value="loser">負け抜け</option><option value="winner">勝ち抜け</option><option value="fixed">同じメンバーで連戦</option></select></label></div><small id="rotationHint"></small>`;
const queue=`<section id="waitBench"><div><strong>対戦待ち</strong><button id="joinQueue">列に並ぶ</button></div><p id="waitLine"></p>
<div id="queueFloor" class="lobby-floor" tabindex="0" role="region" aria-label="対戦待ち。床をタップして参加・移動。矢印キーでも移動できます">
<div id="queueActors"></div><div class="lobby-floor-tip" id="queueTip"></div></div></section>`;
const css=`#hostTools #oracleRule{display:flex;align-items:center;gap:7px;min-height:40px}
#hostTools #ringOracle{accent-color:#e8c680;width:20px;min-height:20px;margin:0}
#game #oracleBar{position:absolute;bottom:max(10px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:8;background:#0c1323f5;display:flex;gap:4px;align-items:center;border:1px solid #b5985c;padding:5px;max-width:98%;width:max-content;box-sizing:border-box;pointer-events:auto}
#game #oracleBar b{font-size:12px;color:#ffe5ab;padding:0 3px}
#game #oracleBar button{width:auto;min-width:0;min-height:42px;padding:5px;font-size:13px;border:1px solid #7db9d6;color:#bdeaff;background:#102539}
#game #oracleBar button:last-child{background:#361a14;color:#ffcb9b;border-color:#d09858}
#game #oracleBar button[aria-pressed=true]{color:#1b130c;background:#ffdf9f;border-color:#fff}
#onlineLobby .lobby-layout{grid-template-columns:minmax(0,1fr) minmax(288px,31%);gap:14px}
#onlineLobby .lobby-side{min-width:0;display:grid;grid-template-columns:minmax(0,1fr);gap:14px;padding:14px}
#onlineLobby .lobby-side>*{min-width:0;grid-column:1/-1;margin:0}
#onlineLobby .lobby-side h3{color:#ead7b2;letter-spacing:.08em}
#onlineLobby .lobby-avatar-setting{grid-template-columns:50px minmax(0,1fr);align-items:end;gap:10px}
#onlineLobby .lobby-avatar-setting canvas{width:50px;height:50px}
#onlineLobby .lobby-avatar-setting>div,#onlineLobby .lobby-name-row input{min-width:0}
#onlineLobby .lobby-side .online-row{grid-template-columns:1fr}
#onlineLobby .lobby-side .choice-trigger{font-size:13px;padding:8px 10px}
#onlineLobby .lobby-side .choice-trigger span{white-space:normal;overflow-wrap:anywhere}
#onlineLobby .lobby-name-row button{min-width:66px;min-height:44px}
#onlineLobby #hostTools{border-top:1px solid #a58651;padding:5px 0;scroll-margin-top:12px}
#hostTools>summary{line-height:1.5;font:700 16px/1.6 var(--serif,serif);padding:9px 0;color:#ffe5ae}
#hostTools #hostBadge{display:block;font:500 12px/1.6 sans-serif;color:#cfc4ad;margin-top:3px;overflow-wrap:anywhere}
#hostTools .ringModes{display:block}
#hostTools label:not(.stage-pool label){margin:15px 0 6px;line-height:1.55;font-size:13px;font-weight:600;color:#e6dbc3}
#hostTools label>.choice-control{margin-top:6px}
#hostTools .choice-inline button{font-size:13px;line-height:1.35;padding:8px 2px;letter-spacing:0;min-height:44px}
#hostTools [data-control="onlineGimmicks"] button{font-size:12px}
#hostTools .choice-inline[data-control="ringMode"]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
#hostTools .choice-inline[data-control="ringMode"] button{white-space:nowrap}
#hostTools :is(#ringModeHint,#sideHint,#rotationHint,#roomRulesHint){margin:6px 0;color:#c7cbd2;font-size:12px;line-height:1.6}
#hostTools[data-multi=true] label:has(#onlineDraw),#hostTools [hidden]{display:none!important}
#hostTools #ringTeams{margin-top:12px;padding:10px;background:#060c1466;border:1px solid #b3945c55;border-radius:6px}
#hostTools .teamHead{display:flex;justify-content:space-between;align-items:center;font:600 14px var(--serif,serif);color:#eed9ae}
#hostTools #evenSides{font-size:12px;min-height:36px;padding:6px 9px}
#hostTools .sideGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:9px}
#hostTools .sideGrid button{display:grid;gap:4px;min-height:57px;line-height:1.25;padding:8px 4px;min-width:0}
#hostTools .sideGrid b{font-size:14px}
#hostTools .sideGrid span{font:500 12px/1.4 sans-serif;color:#fff;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#hostTools .sideGrid button[data-side]{color:white;background:linear-gradient(140deg,var(--team-band),var(--team-base));border:2px solid var(--team-edge)}
#hostTools .sideGrid button:disabled{opacity:1}
/* In teams, affiliation takes precedence over seat number and readiness. */
#onlineLobby #ringHall[data-team=true] .ring{background:#070e1b}
#onlineLobby #ringHall[data-team=true] .ring>button{
 --seat:var(--team-edge);border:2px solid var(--team-edge);padding:0 0 5px;justify-content:flex-start;
 background:radial-gradient(ellipse 100% 62% at 50% 29%,var(--team-band),transparent),var(--team-base);
 color:#fff;box-shadow:none
}
#onlineLobby #ringHall[data-team=true] .ring>button[data-occupied=false]{border-style:dashed}
#onlineLobby #ringHall[data-team=true] .ring-badge{
 align-self:stretch;background:var(--team-band);border-bottom:1px solid var(--team-edge);
 color:white;font:800 14px/1.75 system-ui,sans-serif;letter-spacing:.04em;text-shadow:0 1px 2px #0007
}
#onlineLobby #ringHall[data-team=true] .ringConfirm{margin-top:auto;color:white;letter-spacing:normal}
#onlineLobby #ringHall[data-team=true] .ring button small{color:#eef4ff}
#onlineLobby #ringHall[data-team=true] .ring button :is(span,small){padding-inline:4px;overflow-wrap:anywhere}
#ringHall .ring button[data-editable=true] .ringConfirm::after{
 content:'変更';display:inline-block;margin-left:5px;padding:2px 5px;border-radius:3px;
 font:700 11px/1.25 system-ui;letter-spacing:normal;background:#ffedbf;color:#221b0d
}
#ringHall .ring button[data-editable=true] .ringConfirm{letter-spacing:0;font-size:12px}
#hostTools .bot-actions button{min-width:0;min-height:42px;padding:6px 3px}
#hostTools label[for=onlineStage],#hostTools label[for=botFighter]{border-top:1px solid #aa8c5a66;padding-top:14px}
#hostTools .stage-preview{grid-template-columns:minmax(0,38%) minmax(0,1fr)}
#hostTools .stage-preview canvas{max-width:100%;height:auto}
#hostTools .stage-pool summary{font-size:12px;line-height:1.45;white-space:normal}
#hostTools #closeRules{width:100%;min-height:44px;margin-top:14px}
#onlineLobby #roomPanel:has(#hostTools[open]) #readyStrip{position:static;max-width:100%;margin:10px 0}
#onlineLobby #readyStrip[data-ready=true]{background:#101924}
#onlineLobby #readyStrip #readyTitle{font-size:clamp(13px,3.8vw,17px)}
@media(max-width:880px){
 #onlineLobby .lobby-layout{grid-template-columns:minmax(0,1fr)}
 #onlineLobby .lobby-side{padding:clamp(10px,3.5vw,18px)}
}
@media(min-width:560px) and (max-width:880px){
 #onlineLobby .lobby-side{grid-template-columns:repeat(2,minmax(0,1fr))}
 #onlineLobby .lobby-side :is(.lobby-name,.lobby-avatar-setting){grid-column:auto}
 #hostTools .sideGrid{grid-template-columns:repeat(4,minmax(0,1fr))}
}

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
${cityStyle}
#waitBench>div:first-child{display:flex;align-items:center;justify-content:space-between;color:#f2d9a9}
#waitLine{font-size:13px;margin:6px 0;line-height:1.6}
.ringModes{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ringModes label,.ringModes select{min-width:0;width:100%}
#rotationHint{display:block;line-height:1.6;color:#e7c998;margin:8px 0}
@media(max-width:720px){#ringHall[data-multi=true] .ring{grid-template-columns:1fr 1fr;padding:6px}#ringHall[data-multi=true] .ring button{min-height:125px;padding:5px;gap:1px}#ringHall[data-multi=true] .ring canvas{height:59px;width:65px}.ringModes{grid-template-columns:1fr}}
`;
function renderOracle(m,id,ack){
 let bar=renderOracle.bar;
 const poll=m?.oracle;
 if(!poll||m.over||m.draft?.pending||onlineSeat>=0||myZone()!=='watch'||roomPractice||mode!=='online'||scene!=='game'){
  if(bar){bar.remove();renderOracle.bar=null}
  return
 }
 if(!bar){
  bar=renderOracle.bar=document.createElement('div');bar.id='oracleBar';bar.setAttribute('role','group');bar.setAttribute('aria-label','観戦者の神託');
  bar.innerHTML='<b></b><button type="button" data-vote="moon">月　全員 −12％</button><button type="button" data-vote="sun">陽　強攻撃 ＋30</button>';
  bar.onclick=e=>{
   const choice=e.target.dataset.vote;
   if(choice)roomSend({type:'oracle',matchId:bar.dataset.match,turn:+bar.dataset.turn,choice})
  };
  $('game').appendChild(bar)
 }
 if(bar.dataset.match!==id||+bar.dataset.turn!==poll.turn){
  bar.dataset.match=id;bar.dataset.turn=poll.turn;delete bar.dataset.vote
 }
 if(ack&&ack.matchId===id&&ack.turn===poll.turn)bar.dataset.vote=ack.choice;
 const label=(bar.dataset.vote?'投票済':'神託')+' '+Math.max(0,Math.ceil((m.left-poll.until)/60))+'秒';
 if(bar.firstChild.textContent===label&&!ack)return;
 bar.firstChild.textContent=label;
 for(const button of bar.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.vote===bar.dataset.vote))
}
function benchIndex(){return roomState?.queue?.findIndex(p=>p.id===onlineId)??-1}
function joinBench(join,point={}){
 roomSend({type:'queue',join,...point,fighter:arenaFighterId($('onlineFighter').value)??selected,avatar:syncArenaAvatar(false)})
}
function renderBench(r,host,ready){
 const line=r.queue||[],my=benchIndex(),fighters=r.seats.filter(Boolean),people=fighters.filter(p=>!p.bot);
 const pending=people.filter(p=>!p.ready),me=r.seats[onlineSeat];
 $('ringHall').dataset.multi=String(!!r.multi);
 const team=!!r.team,sides=r.sides||[0,1,0,1],locked=r.running||!host;
 // Keep the online controls outside the ordinary battle menu's DOM.
 if(!$('ringOracle')){
  $('ringModeHint').insertAdjacentHTML('afterend','<label id="oracleRule"><input type="checkbox" id="ringOracle"> 観戦者の神託</label><small id="oracleHelp" hidden>開始6秒後から25秒ごとに8秒間投票。場にいる全員の蓄積を12％減らすか、強攻撃ゲージを30補充。同票なら効果なし。</small>');
  $('ringOracle').onchange=$('ringFriendly').onchange
 }
 $('ringOracle').checked=!!r.oracle;$('ringOracle').disabled=locked;$('oracleHelp').hidden=!r.oracle;
 $('ringHall').dataset.team=String(team);
 $('hostTools').dataset.multi=String(!!r.multi);
 $('ringTeams').hidden=!team;
 $('ringModeHint').textContent=team?'3〜4人・CPU参加可。蒼組と紅組に分かれて対戦。':r.multi?'3〜4人・最後まで残った人が勝利。':'2人で対戦。CPUも参加できます。';
 $('ringFriendly').value=r.friendly?'on':'off';
 $('evenSides').disabled=$('ringFriendly').disabled=locked;
 $('ringMode').value=team?'team':r.multi?'multi':'duel';$('rotation').value=r.rotation||'loser';
 $('rotation').disabled=$('ringMode').disabled=r.running||!host;
 const hint={winner:'勝った人が待機者と交代し、列の最後尾へ。',loser:'負けた人が待機者と交代し、列の最後尾へ。',fixed:'同じメンバーで連戦。空席ができたときだけ交代。'};
 $('rotationHint').textContent=hint[r.rotation||'loser']+' 空席には対戦待ちの先頭から入ります。';
 $('ringStageName').textContent=(team?'チーム戦'+(r.friendly?'（味方攻撃あり）':''):r.multi?'乱闘':'1対1')+' ／ '+$('rotation').selectedOptions[0].textContent+' ／ '+stageLabel(r.stage);
 for(let i=0;i<4;i++){
  const b=$('seat'+i),p=r.seats[i],ok=!!(p?.bot||p?.ready);
  const editable=!!p?.bot&&!locked;
  if(p?.bot)b.disabled=locked;
  b.dataset.editable=String(editable);
  b.setAttribute('aria-haspopup',editable?'dialog':'false');
  b.hidden=i>=r.seats.length;b.dataset.confirmed=String(ok);
  const state=!p?'':r.running?'対戦中':p.bot?('CPU '+(['','やさしい','ふつう','強い','最強'][p.level]||'')):ok?'✓ 準備完了':'○ 未準備';
  const side=$('side'+i),group=sides[i]?'◆ 紅組':'● 蒼組',badge='P'+(i+1);
  side.disabled=locked;side.dataset.side=String(sides[i]);
  setText(side.querySelector('b'),badge+'　'+group);setText(side.querySelector('span'),p?.label||'空席');
  b.dataset.side=team?String(sides[i]):'';
  setText(b.querySelector('.ring-badge'),badge+(team?'　'+group:''));
  $('confirm'+i).textContent=state;
  b.setAttribute('aria-label','P'+(i+1)+' '+(team?group+' ':'')+(p?.label||'空席')+' '+state+(editable?'　キャラと強さを変更':''))
 }
 const both=!team||new Set(fighters.map(p=>sides[p.seat])).size===2;
 $('sideHint').textContent=both||fighters.length<3?(host?'席をタップして所属を変更':'部屋主がチームを設定します'):'蒼組・紅組に1人以上ずつ配置してください';
 if(team&&!r.running&&!ready)setText($('readyDetail'),both?'3〜4人で開始できます。CPUも参加できます。':$('sideHint').textContent);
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
 patch('</head>','<style>'+css+'</style></head>');
 patch('<div class="online-top"><h2>オンラインルーム</h2>', '<div class="online-top"><h2>オンラインルーム</h2><button id="cityOpen" type="button" aria-controls="cityDistrict">都市を歩く</button>');
 patch('<div id="roomPanel" hidden>', '<div id="roomPanel" hidden>'+cityMarkup);
 patch('function leaveOnlineRoom(){','function leaveOnlineRoom(){cityClient.close?.();');
 patch('function enterOnlineMatch(){','function enterOnlineMatch(){cityClient.close?.();');
 patch("if(msg.type==='room'){","if(msg.type==='city'){cityClient.receive?.(msg);return}if(msg.type==='room'){");
 patch('</small></details><div class="online-row"><button id="watchRoom">','</small><button type="button" id="closeRules">設定を閉じてリングへ</button></details><div class="online-row"><button id="watchRoom">');
 patch("$('ringRules').onclick=()=>{","$('closeRules').onclick=()=>{$('hostTools').open=false;$('ringRules').scrollIntoView?.({block:'center'})};$('ringRules').onclick=()=>{");
 patch("$('hostTools').scrollIntoView?.({block:'center'","$('hostTools').scrollIntoView?.({block:'start'");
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
 patch("if(match?.rule)window.partyCleanup?.();", "if(renderOracle.bar)renderOracle(null);$('battleQueue').hidden=true;if(match?.rule&&mode==='party')window.partyCleanup?.();$('game').classList.remove('partyGame');");
 patch('function renderRoom(){',[renderOracle,benchIndex,joinBench,renderBench,nearestCitySite,cityClient].join('\n')+'\nconst citySites='+JSON.stringify(citySites)+';$("cityOpen").onclick=()=>{cityClient();cityClient.open?.()};\nfunction renderRoom(){');
 patch('for(let i=0;i<2;i++){let v=r.seats[i],b=$(\'seat\'', "for(let i=0;i<r.seats.length;i++){let v=r.seats[i],b=$('seat'");
 patch("for(let i=0;i<2;i++)$('seat'+i).onclick=()=>arenaSeat(i);",
  "for(let i=0;i<4;i++)$('seat'+i).onclick=()=>roomState?.seats[i]?.bot?openArenaOnlinePicker('botFighter',i):arenaSeat(i);");
 patch("const ready=!r.running&&r.seats.every(Boolean),key=ready?r.seats.map", "const ready=!r.running&&r.seats.filter(Boolean).length>=(r.multi?3:2)&&(!r.team||new Set(r.seats.filter(Boolean).map(p=>r.sides[p.seat])).size===2),key=ready?r.seats.filter(Boolean).map");
 patch("$('practiceStart').disabled=r.running&&onlineSeat>=0;", "$('practiceStart').disabled=r.running&&onlineSeat>=0;renderBench(r,host,ready);cityClient.render?.(r);");
 patch("roomSend({type:'rules',stage:", "roomSend({type:'rules',multi:$('ringMode').value!=='duel',team:$('ringMode').value==='team',friendly:$('ringFriendly').value==='on',sides:Array.from({length:4},(_,i)=>Number($('side'+i).dataset.side??i%2)),rotation:$('rotation').value,oracle:$('ringOracle')?.checked,stage:");
 patch("])$(id).onchange=sendRules;","])$(id).onchange=sendRules;$('ringMode').onchange=$('rotation').onchange=sendRules;");
 patch("const sendRules=()=>{",`$('ringFriendly').onchange=()=>sendRules();
 for(let i=0;i<4;i++)$('side'+i).onclick=()=>{const side=$('side'+i);side.dataset.side=String(1-Number(side.dataset.side));sendRules()};
 $('evenSides').onclick=()=>{
  const order=[0,1,2,3].sort((a,b)=>Number(!!roomState.seats[b])-Number(!!roomState.seats[a]));
  order.forEach((i,j)=>$('side'+i).dataset.side=String(j%2));sendRules()
 };
 const sendRules=()=>{`);
 patch("$('onlineStart').onclick=()=>roomSend({type:'start'})","$('joinQueue').onclick=$('battleQueue').onclick=()=>onlineSeat>=0?roomSend({type:'watch'}):joinBench(benchIndex()<0);$('onlineStart').onclick=()=>roomSend({type:'start',ready:!roomState.seats[onlineSeat]?.ready})");
 patch("arenaSeat(onlineSeat);else syncArenaAvatar()", "arenaSeat(onlineSeat);else if(benchIndex()>=0)joinBench(true);else syncArenaAvatar()");
 patch("if(msg.type==='snapshot'){let fresh=", "if(msg.type==='oracleAck'){renderOracle(onlineLatest,onlineMatchId,msg);return}if(msg.type==='snapshot'){let fresh=");
 patch("match=msg.match;if(match.over", "match=msg.match;if(match.oracle||renderOracle.bar)renderOracle(match,onlineMatchId);if(match.over");
 patch("if(msg.type==='snapshot'){let fresh=", "if(msg.type==='spectateStart'){watchPending=true;return}if(msg.type==='snapshot'){let fresh=");
 patch("onlineLatest=msg.match;if(!roomPractice",`onlineLatest=msg.match;if(msg.match.rule){
  msg.match.seat=onlineSeat;
  for(const p of msg.match.players)p.tint=['#79e7ff','#ff8994','#ffe27e','#b8ff9a'][p.team??p.i]
 }if(!roomPractice`);
 patch("match=onlineLatest;if(!match.over)",`match=onlineLatest;$('game').classList.toggle('partyGame',!!match.rule);
 if(match.rule){
  paused=false;unlockSound();
  $('partyHud').replaceChildren(...match.players.map(()=>document.createElement('div')))
 }
 if(!match.over)`);
 patch("(p.i?'P2':'P1')+' '+brawlDisplayName(p.f)", "('P'+(p.i+1))+' '+brawlDisplayName(p.f)");
 return h
}

