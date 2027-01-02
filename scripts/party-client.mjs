export function partyClient(h){
 const entry='<button class="partyEntry" id="openParty">みんなで対戦　<span>2–4人　›</span></button>';
 const modal=`<dialog id="partyDialog">
 <header><strong>みんなで対戦</strong><button id="ptClose" aria-label="退室して閉じる">×</button></header>
 <section id="ptMain">
 <button id="ptPick"><canvas id="ptFace" width="130" height="120"></canvas><b id="ptName"></b><span>変更　›</span></button>
 <div id="ptOffline"><input id="ptNick" maxlength="14" placeholder="プレイヤー名（任意）" aria-label="プレイヤー名">
 <div class="ptRow"><button id="ptCreate">部屋を作る</button><button id="ptRecent" hidden>前の部屋</button></div>
 <div class="ptRow"><input id="ptCode" placeholder="12桁のコード" maxlength="12" aria-label="部屋コード"><button id="ptJoin">参加</button></div></div>
 <div id="ptRoom" hidden><div class="ptRow"><b id="ptNumber"></b><a id="ptLine" class="line-invite" target="_blank" rel="noopener noreferrer">LINEで招待</a><button id="ptInvite">招待QR</button><button id="ptCopy">URLコピー</button></div>
 <canvas id="ptQR" hidden></canvas><div id="ptSeats"></div><button id="ptTeam">所属を変更</button></div>
 <fieldset id="ptRules"><legend>対戦ルール</legend>
 <select id="ptRule" aria-label="ルール"><option value="stock">ストック乱闘</option><option value="team">チーム対戦</option><option value="coins">コイン争奪</option><option value="throne">王座争奪</option><option value="hunt">魔獣狩猟戦　1対3</option></select>
 <div id="ptHunt" hidden></div>
 <select id="ptContract" aria-label="禁忌の契約"><option value="none" selected>契約なし</option><option value="berserker">狂戦士　ガード不可・与ダメージ＋18%・被ダメージ＋12%</option><option value="sky">天空の誓い　地上威力−22%・空中ジャンプ無制限</option></select>
 <select id="ptStage" aria-label="ステージ"><option value="-1">ランダム</option></select><select id="ptGimmicks" aria-label="ステージギミック"><option value="on">ギミック ON</option><option value="off" selected>OFF</option></select>
 <select id="ptStocks" aria-label="ストック"></select><p id="ptHint"></p><label id="ptFriendlyRow"><input type="checkbox" id="ptFriendly"> チームアタックあり</label>
 <div class="ptRow"><select id="ptSize" aria-label="参加人数"><option value="4">4人</option><option value="3">3人</option><option value="2">2人</option></select>
 <select id="ptTime" aria-label="制限時間"><option value="60">1分</option><option value="120">2分</option><option value="180" selected>3分</option><option value="300">5分</option></select></div>
 <small>空席にはCPUが参加します。人数設定を超えた場合は参加者全員で対戦。</small></fieldset>
 <p id="ptStatus" role="status"></p><button id="ptStart" class="primary">CPUと遊ぶ</button></section>
 <div id="ptGrid" hidden></div></dialog>`;
 return h.replace('<div class="seg" id="modes">',entry+'<div class="seg" id="modes">')
 .replace('<div id="onlineEntry">','<div id="onlineEntry">'+entry.replace('openParty','openPartyOnline').replace('みんなで対戦','専用部屋・チーム／コイン等'))
 .replace('</style>',styles+'</style>').replace('<section id="game"',modal+'<section id="game"').replace('</script></body>',()=>';('+setupParty.toString()+')();</script></body>')
 .replace("if(scene==='game'&&match){if(mode==='online')","if(scene==='game'&&match){if(match.rule){window.partyFrame(now,elapsed);return}if(mode==='online')")
 .replace("const seat=mode==='online'?onlineSeat:i;","const seat=match?.rule?match.seat:mode==='online'?onlineSeat:i;")
 .replace("function togglePause(){","function togglePause(){if(match?.rule&&window.partyLive)return;")
 .replace("let flag=p.i?'#ff758a':'#6ee7e7';","let flag=m.rule?p.tint:p.i?'#ff758a':'#6ee7e7';")
 .replace("c.fillText(p.i===1?(m.s.mode","c.fillText(m.rule?((m.seat===p.i?'▼ ':'')+'P'+(p.i+1)):p.i===1?(m.s.mode")
 .replace("c.fillText(p.i?'2':'1',x,y+4)","c.fillText(String(p.i+1),x,y+4)")
 .replace("p.y-(p.f.role==='rush'?99:91)", "p.y-(p.storyBody?90*p.f.size:p.f.role==='rush'?99:91)")
 .replace("function endToMenu(){","function endToMenu(){if(match?.rule)window.partyCleanup?.();")
}
function setupParty(){
 const modal=$('partyDialog'),key='brawlarena.party',colors=['#79e7ff','#ff8994','#ffe27e','#b8ff9a'];
 const beastType=FIGHTERS.findIndex(f=>f.regalia===2);
 let giant;
 let ws=null,room=null,hero=0,invite='',playing=false,nextSend=0,oldMode='cpu';
 const status=t=>$('ptStatus').textContent=t,send=data=>{if(ws?.readyState===1)ws.send(JSON.stringify(data))};
 stageOptions('ptStage');const pool=randomPanel('ptStage');
 function rolePicker(){
  const box=$('ptHunt');
  if(!box.firstChild)box.innerHTML='<label for="ptBeast">魔獣を操る席</label><select id="ptBeast"><option value="0">P1</option><option value="1">P2</option><option value="2">P3</option><option value="3">P4</option></select>';
  return $('ptBeast')
 }
 const rules=()=>({contract:contractId($('ptContract').value),stage:+$('ptStage').value,stagePool:pool.read(),party:$('ptRule').value,stocks:+$('ptStocks').value||3,gimmicks:$('ptGimmicks').value==='on',seconds:+$('ptTime').value,size:+$('ptSize').value,friendly:$('ptFriendly').checked,
  ...($('ptRule').value==='hunt'?{beast:+rolePicker().value,size:4,friendly:false,stocks:2,contract:'none'}:{})});
 function describe(){
  const r=rules();$('ptStocks').hidden=!['stock','team'].includes(r.party);
  const hunt=r.party==='hunt',monster=hunt&&r.beast===(room?.seat??0);
  $('ptPick').hidden=monster;
  if($('colorParty'))$('colorParty').hidden=monster;
  $('ptHunt').hidden=!hunt;$('ptSize').hidden=hunt;$('ptContract').hidden=hunt;
  $('ptHint').textContent={hunt:'P'+(r.beast+1)+' が三頭獣王（空席はCPU）。魔獣は3機、狩人は各2機。80％で咆哮、160％か場外で魔獣は1機失います。時間切れは魔獣の勝利。',stock:'各'+r.stocks+'ストック。最後まで生き残ろう。時間切れは残数、次に蓄積％で判定。',team:'蒼組と紅組で対戦。各'+r.stocks+'ストック。相手チームを全員撃墜しよう。',coins:'空から降る金貨と、攻撃で飛び出す金貨を集めよう。落ちても復活。終了時の所持数で勝負。',throne:'金色の陣地を一人で占拠した合計時間で勝負。陣地は12秒ごとに移動。落ちても復活。'}[r.party];
  $('ptFriendlyRow').hidden=$('ptTeam').hidden=r.party!=='team'
 }
 function pick(id){
  hero=id;lobbyAvatarPaint($('ptFace'),id,1,true);$('ptName').textContent=brawlDisplayName(FIGHTERS[id]);
  $('ptMain').hidden=false;$('ptGrid').hidden=true
 }
 function open(){
  pool.sync(null,true);pick(selected);$('ptNick').value=$('entryName').value||'';status('');describe();
  try{$('ptRecent').hidden=!localStorage.getItem(key)}catch{}
  modal.showModal();modal.scrollTop=0
 }
 function disconnect(){
  const s=ws;ws=room=null;s?.close();$('ptRoom').hidden=$('ptQR').hidden=true;$('ptOffline').hidden=false;
  $('ptRules').disabled=$('ptStart').disabled=false;$('ptStart').textContent='CPUと遊ぶ';$('ptPick').disabled=false;
  $('ptCreate').disabled=$('ptJoin').disabled=false;describe()
 }
 $('openParty').onclick=open;$('openPartyOnline').onclick=()=>{leaveOnlineRoom();open()};
 $('ptClose').onclick=()=>{if(!$('ptGrid').hidden)pick(hero);else modal.close()};
 modal.onclose=()=>{if(!playing)disconnect()};
 $('ptPick').onclick=()=>{
  const grid=$('ptGrid');grid.replaceChildren();grid.hidden=false;$('ptMain').hidden=true;
  FIGHTERS.forEach((f,id)=>{
   const b=document.createElement('button'),art=document.createElement('canvas');art.width=130;art.height=120;
   b.append(art,brawlDisplayName(f));lobbyAvatarPaint(art,id,1,true);b.setAttribute('aria-pressed',id===hero);
   b.onclick=()=>{pick(id);send({type:'pick',id});modal.scrollTop=0};grid.append(b)
  });modal.scrollTop=0
 };
 function render(r){
  room=r;const host=!r.seat,rule=r.rules;
  $('ptRoom').hidden=false;$('ptOffline').hidden=true;$('ptNumber').textContent=r.code;
  if(rule.party==='hunt'){
   rolePicker().value=String(rule.beast);
   if(rule.beast===r.seat&&!$('ptGrid').hidden)pick(hero)
  }
  if(rule.party!=='hunt'){
   $('ptContract').value=contractId(rule.contract);$('ptStocks').value=rule.stocks??3;
   $('ptSize').value=rule.size;$('ptFriendly').checked=rule.friendly
  }
  $('ptStage').value=String(rule.stage??-1);pool.sync(rule.stagePool,host);$('ptRule').value=rule.party;
  $('ptTime').value=rule.seconds;$('ptGimmicks').value=rule.gimmicks?'on':'off';
  $('ptRules').disabled=!host||r.running;$('ptStart').disabled=r.running;
  $('ptPick').disabled=r.running;$('ptStart').textContent=(r.members[r.seat].ready?'準備を取り消す':'対戦開始')+'　'+r.members.filter(x=>x.ready).length+' / '+r.members.length;
  const seats=$('ptSeats');seats.replaceChildren();describe();
  r.members.forEach((p,i)=>{
   const item=document.createElement('div'),art=document.createElement('canvas');art.width=130;art.height=120;
   const hunt=rule.party==='hunt',team=rule.party==='team';
   if(hunt)item.dataset.side=String(+(i===rule.beast));else if(team)item.dataset.side=p.team;else item.style.color=colors[i];lobbyAvatarPaint(art,hunt&&i===rule.beast?beastType:p.type,1,true);
   item.append(art,'P'+(i+1)+' '+(hunt?(i===rule.beast?'魔獣　':'狩人　'):team?['蒼組','紅組'][p.team]+'　':'')+p.label+(i===r.seat?'（自分）':''),document.createElement('br'),r.running?'対戦中':p.ready?'✓ 準備完了':'○ 未準備');seats.append(item)
  });if(!r.running){const waiting=r.members.flatMap((p,i)=>p.ready?[]:['P'+(i+1)+' '+p.label]);status('あと'+waiting.length+'人　'+waiting.join('・')+'　／　CPU '+Math.max(0,rule.size-r.members.length)+'人')}
 }
 function connect(code){
  if(code&&!/^[0-9A-F]{12}$/.test(code))return status('12桁の部屋コードを確認してください');
  if(location.protocol==='file:')return status('通信対戦は公開版から参加できます');
  const creating=!code,config=rules();disconnect();status('接続中…');
  $('ptStart').disabled=$('ptJoin').disabled=$('ptCreate').disabled=true;
  const query=new URLSearchParams({fighter:hero,name:$('ptNick').value.trim(),...(code?{code}:{create:'1'})});
  const s=ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/arena/party?'+query);
  let first=true;
  s.onmessage=e=>{
   if(ws!==s)return;const data=JSON.parse(e.data);
   if(data.type==='room'){
    render(data);invite=location.origin+'/arena/?party='+room.code;setLineInvite('ptLine',invite,room.code,'みんなで対戦');
    try{localStorage.setItem(key,room.code)}catch{}
    if(first&&creating)send({type:'rules',...config});first=false
   }else if(data.type==='frame'){
    const m=data.state;
    for(const p of m.players){
     p.f=p.form==='beast'?NOVA_BEAST:FIGHTERS[p.type].role==='relay'?RELAY_FORMS[p.relay]:FIGHTERS[p.type];
     if(p.twin)p.twin.f={...p.f,color:'#f3b4c2',dark:'#734b62'}
    }
    if(m.hunt){
     const b=m.players[m.hunt.beast];
     b.f=giant??=beastForm(b.f)
    }
    if(!playing||match.over&&!m.over)start(m,room.seat);else bind(m,match.seat)
   }else if(data.type==='error')status(data.message)
  };
  s.onclose=()=>{if(ws!==s)return;if(playing)back();disconnect();status('接続できません。満室・対戦中・コード違い、または通信状態を確認してください。')}
 }
 $('ptCreate').onclick=()=>connect('');$('ptJoin').onclick=()=>{const code=$('ptCode').value.trim().toUpperCase();if(code)connect(code);else status('部屋コードを入力してください')};
 $('ptRecent').onclick=()=>connect(localStorage.getItem(key));$('ptTeam').onclick=()=>send({type:'team'});
 $('ptRules').onchange=()=>{describe();send({type:'rules',...rules()})};
 $('ptStage').onchange=e=>{if(!e)$('ptRules').onchange()};
 $('ptCopy').onclick=async()=>{try{await navigator.clipboard.writeText(invite);status('招待URLをコピーしました')}catch{status(invite)}};
 $('ptInvite').onclick=()=>{
  const can=$('ptQR');can.hidden=!can.hidden;if(can.hidden)return;
  try{
   const qr=GoroQR.create(invite,{errorCorrectionLevel:'M'}),n=qr.modules.size;can.width=can.height=(n+8)*5;
   const ctx=can.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,can.width,can.height);ctx.fillStyle='black';
   for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.modules.get(y,x))ctx.fillRect((x+4)*5,(y+4)*5,5,5)
  }catch{can.hidden=true;status(invite)}
 };
 $('ptStart').onclick=()=>{
  unlockSound();if(ws)return send({type:'start',ready:!room.members[room.seat].ready});
  const config=rules(),seats=Array.from({length:config.size},(_,i)=>({type:i?Math.floor(Math.random()*FIGHTERS.length):hero,label:i?'CPU':$('ptNick').value||'あなた',team:i%2,bot:!!i}));
  start(newMatch({...config,seats}),0)
 };
 function bind(m,i){
  match=m;m.seat=i;for(const p of m.players)p.tint=colors[p.team];
 }
 function start(m,i){
  if(!playing)oldMode=mode;playing=true;window.partyLive=!!ws;modal.close();bind(m,i);mode='party';scene='game';acc=0;paused=false;nextSend=0;
  clearInput();stopBattleMusic(true);selectBattleTrack(m.s.stage);resetResult();unlockSound();syncBattleMusic(true);
  $('game').classList.add('show','partyGame');document.body.classList.add('playing');
  $('overlay').classList.remove('show');$('help').classList.remove('show');
  for(const id of ['menu','onlineLobby','trainingTools','arenaTraining','arenaGameChat','toggleDanmaku','gameChat'])$(id).hidden=true;
  $('pause').disabled=!!ws;$('game').dataset.athletic='false';$('arenaName').textContent=$('ptRule').selectedOptions[0].textContent+' / P'+(i+1);
  $('partyHud').replaceChildren(...m.players.map(()=>document.createElement('div')));
  window.scrollTo(0,0)
 }
 window.partyCleanup=()=>{playing=false;window.partyLive=false;mode=oldMode;$('game').classList.remove('partyGame');$('pause').disabled=false};
 function back(){
  if(playing&&ws&&!match.over){disconnect();status('退室しました。残りの対戦はCPUが引き継ぎます。')}
  endToMenu();match=null;pick(hero);describe();modal.showModal();modal.scrollTop=0
 }
 for(const id of ['back','exit','rematch']){
  const original=$(id).onclick;$(id).onclick=()=>playing?(id==='rematch'&&!ws?$('ptStart').onclick():back()):original()
 }
 const bar=document.createElement('div');bar.id='partyHud';$('arena').appendChild(bar);
 // On a tall screen use the space below the stage. Keep the overlay on
 // wide screens where the touch controls flank the canvas.
 function placeHud(){
  const arena=$('arena');
  if(innerHeight>innerWidth){
   if(bar.parentNode===arena)arena.after(bar)
  }else if(bar.parentNode!==arena)arena.appendChild(bar)
 }
 if(typeof innerHeight==='number'){placeHud();window.addEventListener?.('resize',placeHud)}
 function updateHud(m,local){
  const time=Math.ceil(m.left/60),clock=Math.floor(time/60)+':'+String(time%60).padStart(2,'0');
  if(bar.dataset.clock!==clock)bar.dataset.clock=clock;
  if(bar.dataset.count!==String(m.players.length)){
   bar.dataset.count=m.players.length;bar.style.setProperty('--seats',m.players.length)
  }
  const intro=m.count>180&&!m.over;
  if(bar.hidden!==intro)bar.hidden=intro;
  let status='';
  for(const p of m.players){
   const cell=bar.children[p.i],self=p===local;
   if(!cell.firstChild)cell.innerHTML='<span></span><small></small><strong></strong><b></b><i></i>';
   const [tag,stock,damage,name,power]=cell.children;
   const team=m.rule==='team',out=(team||m.rule==='stock')&&p.lives<=0;
   const pts=m.rule==='coins'?'金 '+p.score:m.rule==='throne'?(p.score/60).toFixed(1)+'秒':out?'':p.lives>3?'●×'+p.lives:'●'.repeat(p.lives);
   const number=Math.round(p.damage),level=Math.floor(p.powerMeter||0);
   const id=(m.hunt?(p.team?'獣':'狩'):team?(p.team?'紅':'蒼'):'')+'P'+(p.i+1);
   setText(tag,(self?'▼':'')+id);setText(stock,pts);setText(damage,out?'脱落':number+'%');
   setText(name,brawlDisplayName(p.f));
   if(team){
    if(cell.dataset.side!==String(p.team))cell.dataset.side=p.team
   }else if(cell.dataset.tint!==p.tint){cell.dataset.tint=p.tint;cell.style.borderTopColor=p.tint}
   cell.classList.toggle('mine',self);cell.classList.toggle('out',out);
   damage.classList.toggle('danger',number>=100&&!out);
   if(power.style.width!==level+'%')power.style.width=level+'%';
   if(self&&!out){
    const extra=arenaMeter(p)?.[0]??({command:Math.floor(p.energy)+'MP',limitblade:'月 '+Math.floor(p.limit)+'%',relic:'遺物 '+p.relic,harvest:'鉱晶 '+p.ore,charge:'溜 '+Math.floor(p.energy)+'%',chain:'上B '+(2-p.recoveryUses)})[p.f.role];
    status=id+'　強 '+level+'%　'+(extra||'')
   }
  }
  if(bar.dataset.status!==status)bar.dataset.status=status
 }
 let still=null;
 const invalidate=()=>{still=null};
 pageFrames.wake.add(invalidate);
 $('battle').addEventListener('contextrestored',invalidate);
 window.partyFrame=(now,elapsed)=>{
  if(still===match&&(match.over||paused))return;
  still=match.over||paused?match:null;
  syncBattleMusic();
  if(mode==='online')onlineTick(now);else if(!match.over&&!paused){
   if(ws){
    if(now>=nextSend){send({type:'input',input:inputFor(0)});nextSend=now+25;tapQueue.clear();touchDirs={};keyQueue.clear()}
   }else{
    acc+=elapsed;
    for(let i=0;acc>=dt&&i<5&&!match.over;i++,acc-=dt){step(match,[inputFor(0)]);tapQueue.clear();touchDirs={};keyQueue.clear()}
   }
  }
  const m=match,local=m.players[m.seat],dual=!!local?.twin&&!local.twin.dead;
  setHudHidden($('twinButtons'),!dual);setHudHidden($('twinStick'),!dual);$('game').classList.toggle('dual-controls',dual);
  draw(m,c,true);c.save();if(m.stage.width)c.scale(960/m.stage.width,960/m.stage.width);
  if(m.hunt?.roar){
   const b=m.players[m.hunt.beast],k=m.hunt.roar/54;
   circle(c,b.x,b.y-24,155,'#ff482520','#ff9948',3);
   circle(c,b.x,b.y-24,155*(1-k),null,'#ffefac',4)
  }
  if(m.zone){
   const floor=m.stage.platforms[0].y;const col=m.crown>=0?m.players[m.crown].tint:'#ffda79';
   c.fillStyle=col+'33';c.fillRect(m.zone-80,floor-88,160,88);line(c,m.zone-80,floor-2,m.zone+80,floor-2,col,5);
   c.fillStyle=col;c.textAlign='center';c.font='bold 17px serif';c.fillText('♛ 王座',m.zone,floor-99)
  }
  for(const q of m.coins){circle(c,q.x,q.y,10,'#e89c26','#fff2a4',2);circle(c,q.x,q.y,6,'#ffda52','#aa5c16',1);line(c,q.x,q.y-4,q.x,q.y+4,'#855516',2)}
  c.restore();
  updateHud(m,local);
  if(mode!=='online'&&m.over&&!$('overlay').classList.contains('show')){
   if(m.rule==='stock'||m.rule==='team'){
    showOverlay(true);$('rematch').hidden=!!ws;$('back').textContent='対戦準備へ';return
   }
   stopBattleMusic(true);playResultMusic();
   $('overlayTitle').textContent=m.reason;$('overlayText').textContent=m.players.map(p=>'P'+(p.i+1)+' '+(m.rule==='coins'?p.score+'枚':m.rule==='throne'?(p.score/60).toFixed(2)+'秒':p.lives+'機')).join('　');
   if(m.rule==='team'&&m.winner>=0&&musicEnabled&&!muted){
    const theme= victoryFighter(m);
    $('overlayText').textContent+='　♫ '+brawlDisplayName(FIGHTERS[theme.type])+'の勝利曲'
   }
   $('resume').hidden=true;$('rematch').hidden=!!ws;$('back').textContent='対戦準備へ';$('overlay').classList.add('show')
  }
 };
 const code=typeof location==='undefined'?null:new URLSearchParams(location.search).get('party');
 if(/^[0-9A-F]{12}$/.test(code||'')){setArenaTitle(false);open();$('ptCode').value=code;status('招待された部屋です。キャラを選んで参加してください')}
}
const styles=`
#menu .partyEntry,#onlineLobby .partyEntry{width:100%;display:flex;align-items:center;justify-content:space-between;margin:0 0 10px;padding:11px 15px;font:600 16px Georgia,"Yu Mincho",serif;letter-spacing:.08em;color:#ffe5ae;border:1px solid #bb985d;background:linear-gradient(90deg,#101620,#151b24a3),url("./gathering-hall.webp") center 54%/cover}
.partyEntry span{font-size:13px}#onlineLobby #openPartyOnline{margin:15px 0 0}
#partyDialog{padding:0;color:#f3e5c9;background:linear-gradient(#09101ac9,#10161cf9 60%),url("./gathering-hall.webp") center/cover;border:1px solid #d3b171;max-height:93dvh;width:min(94vw,500px);max-width:94vw;overscroll-behavior:contain}
#partyDialog::backdrop{background:#03070de3}
#partyDialog header,#partyDialog .ptRow,#ptPick{display:flex;align-items:center;justify-content:space-between;gap:8px}
#partyDialog header{margin:0;padding:10px 16px;background:#10171f;position:sticky;top:0;z-index:2;border-bottom:1px solid #75623e;font:20px Georgia,"Yu Mincho",serif}
#ptMain,#ptGrid{padding:15px}#partyDialog button,#partyDialog select,#partyDialog input{min-width:0;min-height:42px;background-color:#121c26;color:#ffebc7;border:1px solid #8a7858;border-radius:2px;font-size:15px;padding:8px}
#partyDialog button:disabled{opacity:.6}#ptClose{width:42px}#partyDialog button.primary{background:#e2c58c;color:#151920;font-weight:bold}
#partyDialog :is(#ptPick,#ptStart,#ptNick,#ptRule,#ptTeam){width:100%}
#ptPick canvas{width:75px}#ptPick b{font:600 23px Georgia,"Yu Mincho",serif}#ptPick span{font-size:12px}
#partyDialog .ptRow,#ptNick{margin-top:10px}#partyDialog .ptRow>*{flex:auto}
#ptRules{margin:14px 0 0;padding:12px;border:1px solid #a9905c88;min-width:0}
#ptRules legend{font:17px Georgia,"Yu Mincho",serif;letter-spacing:.1em}
#partyDialog p,#ptRules small{font-size:13px;line-height:1.65;color:#dbcaa9;overflow-wrap:anywhere;margin:9px 0}
#ptRules small{display:block;margin-bottom:0}#ptRules #ptFriendly{vertical-align:middle;width:22px;min-height:22px}
[data-side="0"]{--team-edge:#67c7ff;--team-band:#0b5fc6;--team-base:#091e43}
[data-side="1"]{--team-edge:#ff8591;--team-band:#bb1839;--team-base:#420d1d}
#game #partyHud div[data-side],#ptSeats div[data-side]{
 color:white;background:linear-gradient(120deg,var(--team-band),var(--team-base));border-top:3px solid var(--team-edge);box-shadow:none
}
#ptQR{display:block;margin:10px auto;width:185px}
#ptGrid,#ptSeats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}#ptSeats{grid-template-columns:repeat(2,minmax(0,1fr));margin:10px 0}
#ptSeats div{display:flex;align-items:center;overflow-wrap:anywhere;font-size:13px}
#ptSeats canvas{width:42px}#ptGrid canvas{width:100%}#ptGrid button[aria-pressed=true]{box-shadow:inset 0 0 0 2px #ebcb84}
#partyDialog [hidden],#partyHud,.partyGame>.hud{display:none!important}
body.playing #game.partyGame #partyHud:not([hidden]){
 display:grid!important;grid-template-columns:repeat(var(--seats,4),minmax(0,1fr));gap:3px;
 pointer-events:none;position:relative;margin:5px 0 0;color:#fff;font:750 clamp(10px,2.8vw,14px)/1.2 system-ui;
 font-variant-numeric:tabular-nums;text-align:center;text-shadow:0 1px 3px #000
}
#partyHud div{position:relative;display:grid;grid-template-columns:auto 1fr;align-items:center;padding:4px 4px 6px;min-width:0;border-top:3px solid;overflow:hidden}
#partyHud div.mine{outline:1.5px solid #fff0bd;outline-offset:-2px}
#partyHud div.out{filter:saturate(.4);opacity:.78}
#partyHud small{text-align:right;font-size:.92em;white-space:nowrap}
#partyHud strong,#partyHud b{grid-column:1/-1;white-space:nowrap}
#partyHud b{overflow:hidden;text-overflow:ellipsis;font-weight:600}
#partyHud strong{font:bold clamp(22px,6.9vw,38px)/1.1 Arial,sans-serif;letter-spacing:-.04em}
#partyHud strong.danger{color:#ffcc93}
#partyHud .out strong{font-size:1.4em}
#partyHud i{position:absolute;left:0;bottom:0;height:4px;background:#ffe296}
#game #partyHud:before{content:attr(data-clock);font:bold 18px Georgia;color:#ffe8b9}
#partyHud:after{content:attr(data-status);grid-column:2/-1;grid-row:1;align-self:center;text-align:left;font-size:1.1em;padding-left:6px}
#game.partyGame #ringPing{top:3px}
@media (orientation:landscape),(aspect-ratio:1/1){
 body.playing #game.partyGame #partyHud:not([hidden]){
  position:absolute;top:3px;left:4px;right:4px;z-index:3;margin:0;
  grid-template-columns:auto repeat(var(--seats,4),minmax(0,1fr));font-size:clamp(10px,2.8vh,15px)
 }
 #partyHud div{padding:2px 5px 4px}
 #partyHud strong{font-size:clamp(19px,min(6vh,4.4vw),38px)}
 #game #partyHud:before{display:grid;align-items:center;padding:0 5px;font-size:1.45em}
 #partyHud:after{grid-row:2;grid-column:1/-1;justify-self:center;text-align:center;background:#060e18cc;padding:2px 6px;border-radius:3px}
 #partyHud[data-status=""]:after,#partyHud b{display:none}
 #game.partyGame #ringPing{top:auto;bottom:2px}
}
`;
