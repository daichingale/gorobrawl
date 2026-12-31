import {squadSize,squadMatch,rotateStock,deal,draftMatch,advanceDraft,resumeDraft} from '../src/draft.mjs';

function installDraw(){
 const dlg=$('drawDialog'),local=$('localDraw'),online=$('onlineDraw');
 const pool=()=>FIGHTERS.map((_,i)=>i).filter(unlockedFighter);
 const enabled=()=>mode==='cpu'||mode==='local';
 let prepared=null,remote=false,normalStocks=null;
 function sync(){
  $('drawSettings').hidden=!enabled();
  const size=enabled()?squadSize(local.value):0,draft=enabled()&&local.value==='draft';
  $('opponent').disabled=enabled()&&['random','draft','squad3','squad5'].includes(local.value);
  if(draft||size){
   normalStocks??=$('stocks').value;
   $('stocks').value=String(size||3)
  }else if(normalStocks!==null){$('stocks').value=normalStocks;normalStocks=null}
  $('stocks').disabled=mode==='training'||draft||!!size;
  $('drawHint').textContent=size?size+'体を出場順に選択。1体1ストック、相手の％はそのまま交代。':draft?'5体から3体を選出。双方が確定したら候補と出場順を公開。勝者の残りストックは次戦に持ち越します。':local.value==='random'?'毎試合、両者とも解放済みの中から抽選します。':'';
  $('drawHint').hidden=!$('drawHint').textContent;
  if(enabled())$('start').textContent=size?'出場順を選ぶ':draft?'5体から選ぶ':'対戦開始';
 }
 function chooseHand(ids,side,done,size=0){
  const need=size||3,colorSlot=side==='P2'&&!remote?1:0;
  $('drawKicker').textContent=size?'SQUAD　／　'+size+' vs '+size:'FIGHTER DRAFT　／　5 → 3';
  $('drawHelp').textContent='出場順に'+need+'体を選択。もう一度押すと取り消せます。';
  $('drawAuto').onclick=()=>{selected.splice(0,selected.length,...deal(ids,need));refresh()};
  const selected=[],grid=$('drawGrid'),ok=$('drawConfirm');
  $('drawTitle').textContent=side+(size?' ／ おかわり':' ／ 特おま対戦');
  grid.replaceChildren();
  const buttons=ids.map(id=>{
   const b=document.createElement('button'),art=document.createElement('canvas'),n=document.createElement('b'),s=document.createElement('small');
   b.type='button';art.width=130;art.height=120;lobbyAvatarPaint(art,id,1,true,wardrobe.get(id,colorSlot));
   n.textContent=FIGHTERS[id].name;s.textContent=FIGHTERS[id].type;b.append(art,n,s);
   b.onclick=()=>{
    const index=selected.indexOf(id);
    if(index>=0)selected.splice(index,1);else if(selected.length<need)selected.push(id);
    refresh()
   };
   grid.appendChild(b);return b
  });
  function refresh(){
   buttons.forEach((b,i)=>{
    const pos=selected.indexOf(ids[i]);
    b.setAttribute('aria-pressed',String(pos>=0));b.disabled=pos<0&&selected.length===need;
    b.dataset.rank=pos<0?'':String(pos+1)
   });
   $('drawOrder').replaceChildren(...(need===5?['先鋒','次鋒','中堅','副将','大将']:['先鋒','中堅','大将']).map((s,j)=>{
    const id=selected[j],slot=document.createElement(id==null?'span':'button');
    slot.textContent=s+' '+(FIGHTERS[id]?.name||'—');
    if(id!=null){
     slot.textContent+=' ・ 色 '+(1+wardrobe.get(id,colorSlot));
     slot.onclick=()=>wardrobe.open(id,colorSlot,()=>{
      lobbyAvatarPaint(buttons[ids.indexOf(id)].querySelector('canvas'),id,1,true,wardrobe.get(id,colorSlot));refresh()
     })
    }
    return slot
   }));
   ok.disabled=selected.length!==need;
  }
  refresh();
  ok.onclick=()=>{if(selected.length!==need)return;dlg.close();done(selected.slice())};
  if(!dlg.open)dlg.showModal();dlg.scrollTop=0
 }
 function launch(){
  prepared=null;
  if(!enabled()||!['random','draft','squad3','squad5'].includes(local.value))return safeBegin(false);
  const eligible=pool();
  if(local.value==='random'){
   prepared={pair:deal(eligible,2)};return safeBegin(false)
  }
  remote=false;
  const size=squadSize(local.value),hands=size?[eligible,eligible]:[deal(eligible,5),deal(eligible,5)];
  chooseHand(hands[0],'P1',first=>{
   const finish=second=>{prepared={size,hands,teams:[first,second]};safeBegin(false)};
   if(mode==='cpu')finish(deal(hands[1],size||3));else chooseHand(hands[1],'P2',finish,size)
  },size)
 }
 function create(s){
  const pick=prepared;prepared=null;
  if(!pick||s.challenge!=null||!enabled())return newMatch(s);
  if(pick.size)return squadMatch(newMatch,s,pick.teams);
  if(pick.teams)return draftMatch(newMatch,s,pick.teams,pick.hands);
  return newMatch({...s,drawRandom:true,p1:pick.pair[0],p2:pick.pair[1]})
 }
 function room(r,host){
  online.value=r.draw||'fixed';online.disabled=!host||r.running||!!r.multi;
  $('drawRoomHint').textContent=squadSize(r.draw)?'おかわり ／ '+squadSize(r.draw)+'体・1体1ストック':r.draw==='draft'?'特おま ／ 5体から3体を選出。双方の確定後に候補と出場順を公開':r.draw==='random'?'おまかせ ／ 開始時に両者を抽選':'';
  if(['draft','random'].includes(r.draw)&&r.drawCount)$('drawRoomHint').textContent+='　共有 '+r.drawCount+'体';
  $('drawRoomHint').hidden=!$('drawRoomHint').textContent;
  if(remote&&dlg.open&&(r.running||remote!==r.draw||onlineSeat<0))dlg.close()
 }
 function hand(ids){
  if(!roomState||!squadSize(roomState.draw)&&roomState.draw!=='draft'||onlineSeat<0||roomState.running)return;
  remote=roomState.draw;
  chooseHand(ids,'P'+(onlineSeat+1),order=>roomSend({type:'start',ready:true,order}),squadSize(roomState.draw))
 }
 const result=$('draftResult'),go=$('draftGo');
 let shown=null;
 function closeResult(){
  if(!shown)return;
  shown=null;result.close();clearInput();acc=0
 }
 // Render each outfit once, even when the same opponent lost several stocks.
 function portraits(){
  const cache=new Map(),canvas=document.createElement('canvas');
  canvas.width=130;canvas.height=120;
  return (id,side,color=0)=>{
   const key=id+'/'+color+'/'+side;
   if(!cache.has(key)){
    lobbyAvatarPaint(canvas,id,side?-1:1,true,color);
    cache.set(key,canvas.toDataURL?.()||'')
   }
   const name=brawlDisplayName(FIGHTERS[id]);
   return '<img class="boutIcon" alt="'+name+'" title="'+name+'" src="'+cache.get(key)+'">'
  }
 }
 function report(m,opening=false){
  const pic=portraits(),teams=m.draft?.teams||m.squad;
  const label=i=>i===1&&m.s.mode==='cpu'?'CPU':'P'+(i+1);
  const ranks=['先鋒','中堅','大将'],bouts=[...(m.bouts||[])];
  // A time limit or disconnect can end a match without another elimination.
  if(m.over&&(m.draft?m.draft.round>bouts.length:m.players.every(p=>p.lives>0))){
   const end=m.players.map(p=>Math.max(0,p.lives));
   bouts.push({ids:m.players.map(p=>p.type),start:m.draft?.initial||bouts.at(-1)?.end||[m.s.stocks,m.s.stocks],end,timeout:m.left<=0,stopped:true})
  }
  const name=id=>brawlDisplayName(FIGHTERS[id]);
  const totals=teams.map(team=>team.map(()=>({taken:0,targets:[]})));
  const history=bouts.map((b,n)=>{
   const players=b.ids.map(type=>({type}));
   wardrobe.assign({players,s:m.s});
   const taken=b.end.map((v,i)=>Math.max(0,b.start[1-i]-b.end[1-i]));
   const lost=b.end.map((left,i)=>m.squad?left<b.start[i]:left===0);
   const winner=lost[0]===lost[1]?-1:lost[0]?1:0;
   const title=b.timeout?'時間切れ':b.stopped?'終了':winner<0?'相打ち':label(winner)+' 勝利';
   const sides=b.ids.map((id,i)=>{
    const foe=1-i,icon=pic(id,i,players[i].outfit),row=totals[i][teams[i].indexOf(id)];
    row.icon=icon;
    if(taken[i]){
     row.taken+=taken[i];
     const target=b.ids[foe],last=b.end[foe]===0||!!m.squad;
     row.targets.push('<div class="boutTarget">'+pic(target,foe,players[foe].outfit)+'<span>'+name(target)+'</span><b>×'+taken[i]+'</b>'+(last?'<em>撃破</em>':'')+'</div>')
    }
    const count=m.squad?(taken[foe]?0:1):b.end[i];
    return '<div class="boutSide">'+icon+'<div><b>'+name(id)+'</b><small>'+label(i)+'　'+(m.squad?1:b.start[i])+' → '+count+' 機</small></div></div>'
   });
   return '<section class="boutPair"><div>第'+(n+1)+'戦　'+title+'</div>'+sides.join('')+'</section>'
  }).join('');
  const board='<div class="seriesBoard">'+teams.map((team,i)=>{
   const cur=m.draft?m.draft.at[i]:Math.min(team.length-1,m.s.stocks-m.players[i].lives);
   const rows=team.map((id,j)=>{
    const out=j<cur||j===cur&&m.players[i].lives<=0,row=totals[i][j];
    const status=out?'敗退':j>cur?(m.over?'未出場':'待機'):'';
    const rank=m.draft?ranks[j]:(j+1)+'番';
    const icon=row.icon||pic(id,i,m.s.outfits?.[i]?.[id]??wardrobe.get(id,i));
    return '<div class="seriesRow'+(out?' fallen':'')+'"><div class="boutFighter">'+icon+'<div><small>'+rank+' '+status+'</small><b>'+name(id)+'</b></div></div>'+
     (opening?'':'<strong>'+row.taken+' ストック奪取</strong>'+row.targets.join(''))+'</div>'
   }).join('');
   if(opening){
    const hand=m.draft.hands[i].map(id=>'<span class="'+(team.includes(id)?'picked':'bench')+'">'+name(id)+'</span>').join(' ');
    return '<div><div class="seriesHeading">'+label(i)+' 抽選候補</div><div class="seriesPool">'+hand+'</div>'+rows+'</div>'
   }
   return '<div><div class="seriesHeading">'+label(i)+'　計 '+totals[i].reduce((n,r)=>n+r.taken,0)+' 機奪取</div>'+rows+'</div>'
  }).join('')+'</div>';
  return {board,history}
 }
 function finalBoard(){
  if(!(match?.draft?.round||match?.squad)||!match.over)return;
  const stats=$('resultStats'),{board,history}=report(match);
  const total=match.players.map((p,i)=>(i===1&&match.s.mode==='cpu'?'CPU':'P'+(i+1))+'　与ダメージ '+Math.round(p.stats.damage)+'% ・ 最大 '+p.stats.maxCombo+' HIT').join('<br>');
  const win=match.winner;
  if(win===0||win===1){
   const side=win===1&&match.s.mode==='cpu'?'CPU':'P'+(win+1);
   $('overlayTitle').textContent=side+' 総合勝利';
  }
  $('overlayText').textContent=match.reason;
  stats.innerHTML='<div class="boutReport"><h3>全対戦リザルト</h3>'+history+'<h3>キャラ別の奪取記録</h3>'+board+'<div class="boutTotal">'+total+'</div></div>';
  stats.scrollTop=0
 }
 function intermission(){
  const d=match?.draft,p=d?.pending;
  if(!p||match.over){closeResult();return false}
  if(p===shown)return true;
  const net=mode==='online',seats=net?roomState?.seats:[],bots=net&&seats?.length===2&&seats.every(v=>v?.bot);
  const label=i=>!net&&i===1&&mode==='cpu'?'CPU':net&&seats?.[i]?.bot?'CPU '+(i+1):'P'+(i+1);
  const name=i=>FIGHTERS[p.fighters[i]].name;
  if(!shown){stopBattleMusic();clearInput();acc=0;paused=false}
  wardrobe.assign(match);shown=p;
  $('draftRoster').innerHTML=report(match,p.opening).board;
  if(p.opening){
   $('draftRound').textContent='特おま対戦　／　出場順決定';
   $('draftWin').textContent='両チームの選出';
   $('draftScore').textContent='金色が出場する3体';
   $('draftNext').textContent='第1戦　先鋒対決'
  }else{
  $('draftRound').textContent='特おま対戦　／　第'+d.round+'戦 結果';
  $('draftWin').textContent=p.winner<0?'相打ち':label(p.winner)+'　'+name(p.winner)+' の勝利';
  $('draftScore').textContent=name(0)+'　'+p.stocks[0]+' − '+p.stocks[1]+'　'+name(1);
  $('draftNext').textContent='次の対戦　／　第'+(d.round+1)+'戦';
  }
  for(const [i,v] of match.players.entries()){
   const id='draftSide'+i;
   $(id+'Label').textContent=label(i)+'　'+['先鋒','中堅','大将'][d.at[i]];
   $(id+'Name').textContent=FIGHTERS[v.type].name;
   if(match.players[0].type===match.players[1].type)$(id+'Label').textContent+=' ・ '+wardrobe.names[v.outfit];
   $(id+'Stocks').textContent=v.lives+' ストック';
   $(id+'Note').textContent=(p.opening?'先発':p.stocks[i]?'持ち越し':'新登場')+(net&&p.ready[i]?' ・ 準備完了':'');
   lobbyAvatarPaint($(id+'Art'),v.type,i?-1:1,true,v.outfit)
  }
  const watching=net&&onlineSeat<0&&!bots,waiting=net&&p.ready[onlineSeat];
  go.hidden=watching;go.disabled=!!waiting;go.textContent=waiting?'相手の準備待ち':p.opening?'対戦開始':'次の対戦へ';
  $('draftStatus').textContent=watching?'対戦者の準備待ち':net&&!bots?'対戦者全員の準備ができると開始します':'両者ともダメージは0％から';
  $('draftLeave').textContent=watching?'観戦を終了':'対戦を終了';
  if(!result.open)result.showModal();
  return true
 }
 go.onclick=()=>{
  if(!shown||match?.draft?.pending!==shown||match.over)return;
  if(mode==='online'){
   roomSend({type:'draftNext',matchId:onlineMatchId,round:match.draft.round});return
  }
  if(resumeDraft(match)){closeResult();last=performance.now()}
 };
 result.oncancel=e=>e.preventDefault();
 function allowExit(){
  if(!match?.draft||match.over||scene!=='game'||mode==='online'&&onlineSeat<0)return true;
  return window.confirm('特おま対戦を終了しますか？\nこの対戦の続きからは再開できません。')
 }
 $('draftLeave').onclick=()=>{if(allowExit()){closeResult();$('exit').onclick()}};
 for(const id of ['exit','back','rematch'])$(id).addEventListener('click',e=>{
  if(!allowExit()){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 $('drawCancel').onclick=()=>dlg.close();
 local.onchange=sync;
 return {portraits,finalBoard,intermission,closeResult,launch,create,hand,room,sync,close(){if(remote&&dlg.open)dlg.close()}}
}
export function drawModes(h){
 function patch(a,b){if(!h.includes(a))throw Error('Missing draft hook '+a);h=h.replace(a,()=>b)}
 const options='<option value="fixed">通常対戦</option><option value="random">おまかせ対戦</option><option value="draft">特おま対戦</option><option value="squad3">団体戦・おかわり 3対3</option><option value="squad5">団体戦・おかわり 5対5</option>';
 patch('<div class="section"><label>ファイターを選ぶ',`<div id="drawSettings" class="section"><label for="localDraw">選出ルール</label><select id="localDraw">${options}</select><small hidden id="drawHint"></small></div><div class="section"><label>ファイターを選ぶ`);
 patch('<small id="rotationHint">','<label>選出ルール（1対1）<select id="onlineDraw">'+options+'</select></label><small id="rotationHint">');
 patch('<div class="ready-strip" id="readyStrip">','<p id="drawRoomHint" hidden></p><div class="ready-strip" id="readyStrip">');
 patch('<dialog id="arenaFighterDialog"',`<dialog id="drawDialog" aria-labelledby="drawTitle">
 <small id="drawKicker">FIGHTER DRAFT　／　5 → 3</small><h2 id="drawTitle"></h2>
 <p id="drawHelp">出場順に3体を選択。もう一度押すと取り消せます。</p>
 <div id="drawGrid"></div><div class="drawBottom"><p id="drawOrder" aria-live="polite"></p>
 <footer><button type="button" id="drawCancel">戻る</button><button type="button" id="drawAuto">おまかせ</button><button class="primary" type="button" id="drawConfirm">この順で確定</button></footer></div></dialog><dialog id="arenaFighterDialog"`);
 patch('function changeMode(next){', [deal,draftMatch,advanceDraft,resumeDraft,squadSize,squadMatch,rotateStock,installDraw].map(f=>f.toString()).join('\n')+'\nconst drawMode=installDraw();\nfunction changeMode(next){');
 patch("'P2 ファイター':mode==='training'?'練習相手':'対戦相手'}","'P2 ファイター':mode==='training'?'練習相手':'対戦相手';drawMode.sync()}");
 patch("$('start').onclick=()=>safeBegin(false)","$('start').onclick=drawMode.launch");
 patch("mode==='online'?returnOnline():safeBegin(true)","mode==='online'?returnOnline():match?.draft||match?.squad||match?.s.drawRandom?drawMode.launch():safeBegin(true)");
 patch('newAthleticMatch(settings):newMatch(settings)','newAthleticMatch(settings):drawMode.create(settings)');
 patch('settings.level)]);updateRecoveryDrill();','settings.level)]);if(match.squad)rotateStock(match,newMatch);if(match.draft&&match.over){advanceDraft(match,newMatch);if(drawMode.intermission()){trackLocalProgress();return}}updateRecoveryDrill();');
 patch("match.s.stocks-p.lives))}","match.s.stocks-p.lives));if(match.squad&&p.lives>1)$('s'+i).textContent+=' › '+FIGHTERS[match.squad[i][match.s.stocks-p.lives+1]].name;if(match.draft)$('s'+i).textContent=['先鋒','中堅','大将'][match.draft.at[i]]+' '+$('s'+i).textContent}");
 patch("roomSend({type:'rules',multi:","roomSend({type:'rules',draw:$('onlineDraw').value,multi:");
 patch("$('ringMode').onchange=$('rotation').onchange=sendRules;","$('onlineDraw').onchange=$('ringMode').onchange=$('rotation').onchange=sendRules;");
 patch("if(msg.type==='chat'){appendChat(msg);return}","if(msg.type==='draftHand'){drawMode.hand(msg.hand);return}if(msg.type==='chat'){appendChat(msg);return}");
 patch("let joined=!!roomState;roomSocket=null;","drawMode.close();let joined=!!roomState;roomSocket=null;");
 patch("+(r.stocks??3)+'機 / '","+(squadSize(r.draw)||(r.draw==='draft'?3:r.stocks??3))+'機 / '");
 patch("$('onlineStocks').value=String(r.stocks??3);","drawMode.room(r,host);$('onlineStocks').disabled=r.running||!host||r.draw==='draft'||!!squadSize(r.draw);$('onlineStocks').value=String(squadSize(r.draw)||(r.draw==='draft'?3:r.stocks??3));");
 patch('<dialog id="drawDialog"',`<dialog id="draftResult" aria-labelledby="draftWin">
 <small id="draftRound"></small><h2 id="draftWin"></h2><div id="draftScore"></div>
 <div id="draftNext"></div><div class="draftCards">
 ${[0,1].map(i=>`<section><small id="draftSide${i}Label"></small>
 <canvas id="draftSide${i}Art" width="130" height="120" aria-hidden="true"></canvas>
 <strong id="draftSide${i}Name"></strong><b id="draftSide${i}Stocks"></b><small id="draftSide${i}Note"></small></section>`).join('<i>VS</i>')}
 </div><div id="draftRoster"></div><p id="draftStatus" aria-live="polite"></p><footer><button id="draftLeave" type="button"></button><button id="draftGo" type="button" autofocus>対戦開始</button></footer></dialog><dialog id="drawDialog"`);
 patch('function loop(now){try{let elapsed=',"function loop(now){try{if(scene!=='game')drawMode.closeResult();let elapsed=");
 patch("if(mode==='online'){onlineTick(now);paintMatchFrame();return}", "if(drawMode.intermission())return;if(mode==='online'){onlineTick(now);paintMatchFrame();return}");
 patch("$('pause').textContent=result?'結果':'再開';","if(result)drawMode.finalBoard();$('pause').textContent=result?'結果':'再開';");
 patch("function togglePause(){","function togglePause(){if(match?.draft?.pending)return;");
 patch("function endToMenu(){","function endToMenu(){drawMode.closeResult();");
 patch("if(scene==='game'&&e.target?.closest?.('.arena,.touch,.hud,.touch-info'))", "if(scene==='game'&&!e.target?.closest?.('#resultStats')&&e.target?.closest?.('.arena,.touch,.hud,.touch-info'))");
 patch('</head>',`<style>
 body.playing #arena:has(#overlay.show .boutReport){touch-action:pan-y;overflow:visible}
 body.playing #game #overlay.show[data-result=true]:has(.boutReport){
  position:fixed;inset:0;z-index:95;gap:6px;box-sizing:border-box;height:100dvh;
  padding:max(12px,env(safe-area-inset-top)) 8px max(12px,env(safe-area-inset-bottom));background:#080d15f7;
 }
 body.playing #game #overlay:has(.boutReport) h2{font:600 clamp(21px,4.5dvh,36px) Georgia,serif;letter-spacing:.03em}
 #overlay:has(.boutReport) #overlayText{font-size:12px}
 #game #resultStats:has(.boutReport){width:min(100%,580px);max-width:100%;min-height:0;overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain}
 .boutReport h3{margin:10px 0 5px;color:#f5d697;font:600 16px Georgia,"Yu Mincho",serif;letter-spacing:.1em}
 .boutReport .boutPair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;background:linear-gradient(95deg,#142631,#181a22 50%,#2d1e29);margin:5px 0;padding:4px 6px;border-block:1px solid #ab92604a}
 .boutPair>div:first-child{grid-column:1/-1;letter-spacing:.07em;color:#eace92;font-weight:bold}
 .boutIcon{object-fit:contain;width:36px;height:36px;flex:none}
 .boutSide,.seriesRow .boutFighter,.seriesRow .boutTarget{display:flex;align-items:center;text-align:left;gap:4px;overflow-wrap:anywhere}
 .boutSide:last-child{flex-direction:row-reverse;text-align:right}
 .boutSide b,.boutFighter b{display:block;font-size:13px;color:#fff6e2}
 .boutSide small,.boutFighter small{display:block;color:#c4ccd6;font:11px system-ui}
 .seriesBoard .seriesRow.fallen{filter:none}
 .seriesBoard .seriesRow.fallen .boutFighter{filter:grayscale(1);opacity:.7}
 .seriesBoard .seriesRow strong{float:none;display:block;font-size:11px;padding:2px 0;color:#f8d78d}
 .seriesRow .boutTarget{border-top:1px solid #cbae7530;gap:2px;line-height:1.2;min-height:26px}
 .seriesRow .boutTarget img{width:30px;height:30px}
 #resultStats .seriesRow .boutTarget{font-size:12px;gap:4px}
 #resultStats .seriesRow .boutTarget span{font-size:12px}
 .seriesRow .boutTarget span{color:#fff2de;flex:1}
 .seriesRow .boutTarget b{color:#fff;text-decoration:none;white-space:nowrap}
 .seriesRow .boutTarget em{font:10px system-ui;color:#ffdb8d;white-space:nowrap}
 .boutTotal{padding:10px 0;color:#dfd7c6}
 #cupBoard .cupPair span{display:flex;align-items:center;flex-wrap:wrap}
 #cupBoard .cupPair small{width:100%;color:#f3d698}
 #cupBoard .cupPair [data-state=out]{opacity:.84}
 #cupBoard .cupPair img{width:28px;height:28px}
 #cupBoard .cupPair small img{vertical-align:middle}

 #draftResult{box-sizing:border-box;text-align:center;color:#f6efdf;width:min(94vw,490px);max-height:94dvh;overflow:auto;background:linear-gradient(135deg,#202332,#0c101a 68%);border:1px solid #c5a46a;padding:clamp(12px,3vh,24px);box-shadow:inset 0 0 0 4px #10141d,inset 0 0 0 5px #a9905b61}
 #draftResult::backdrop{background:#04060adc}
 #draftResult h2{margin:5px 0;color:#fff1cd;font:600 clamp(18px,3vh,26px) serif}
 #draftResult small,#draftNext,#draftScore{font:13px system-ui;color:#dfc696}
 #draftScore{letter-spacing:.09em;color:#e8e5df}
 #draftNext{display:flex;align-items:center;gap:12px;justify-content:center;margin:12px 0 8px}
 #draftNext:before,#draftNext:after{content:'';flex:1;height:1px;background:#a58e665e}
 .draftCards{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px}
 .draftCards section{padding:9px 0;background:radial-gradient(ellipse at 50% 35%,#324758,#111622 79%);border:1px solid #698ca2}
 .draftCards section:last-child{background:radial-gradient(ellipse at 50% 35%,#583842,#18121b 79%);border-color:#aa7376}
 .draftCards i{color:#cdaf79;font:italic 16px Georgia}
 .draftCards canvas{display:block;height:min(15vh,104px);width:auto;max-width:100%;margin:0 auto}
 .draftCards strong,.draftCards b{display:block;font:600 23px Georgia}
 .draftCards b{font:600 16px system-ui;color:#ffdf9c;margin:3px 0}
 #draftStatus{font:12px system-ui;margin:10px 0;color:#cacbd5}
 #draftResult button:focus-visible{outline:2px solid #ffe2a4;outline-offset:2px}
 #draftResult footer{display:flex;gap:10px}
 #draftResult button{padding:10px 8px;flex:1;border:1px solid #ae9870;background:#1d2028;color:#f3e7d5}
 #draftResult #draftGo{flex:2;background:linear-gradient(110deg,#bd995c,#f4db9f,#c49c64);color:#251904;font:bold 17px serif}
 @media(max-height:490px){#draftResult{padding:9px 15px}#draftNext,#draftStatus,#draftResult h2{margin:2px 0}.draftCards section{padding:5px}.draftCards canvas{float:left;height:15vh;max-width:40%}.draftCards b{margin:0;font-size:14px}.draftCards strong{font-size:18px}#draftResult button{padding:7px}}
 #draftResult{width:min(96vw,570px);padding:clamp(10px,2vh,18px)}
 .seriesBoard{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;text-align:left;color:#f5eedf;font:12px/1.35 system-ui;margin:9px auto 0;width:100%}
 .seriesBoard .seriesHeading{display:block;background:none;padding:2px 0 4px;min-height:0;border:0;color:#b3dafe;text-align:center;font:bold 12px system-ui}
 .seriesBoard>div+div .seriesHeading{color:#ffb9b2}
 .seriesRow{padding:4px 6px;border-top:1px solid #dfcb9b33;background:#ffffff05}
 .seriesRow span,.seriesRow div{color:#d0c8b9;font-size:11px}
 .seriesRow strong{float:right;font-weight:500;color:#f5cf8c}
 .seriesRow.fallen{filter:grayscale(1);background:#070b13;color:#adadad}
 .seriesRow.fallen b{text-decoration:line-through}
 .seriesRow.fallen strong{color:#c8c8c8}
 .seriesPool{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;margin-bottom:6px}
 .seriesPool span{font:600 12px Georgia;border:1px solid #554c40;padding:4px;color:#afaeb3}
 .seriesPool .picked{background:#483826;color:#ffe4a6;border-color:#ad8956}
 #draftResult footer{position:sticky;bottom:0;background:#0f1320;z-index:1}
 #draftResult #draftLeave{font-size:12px;background:none;border-color:#736750;color:#d2c9bc}
 #draftResult #draftGo{flex:2.6}
 #draftResult #draftGo[hidden]{display:none}
 #draftResult #draftGo:disabled{opacity:.75}
 #resultStats:has(.seriesBoard){overflow:auto;width:min(96%,520px);min-height:0}
 @media(orientation:landscape) and (max-height:515px){
  #draftResult{width:min(96vw,800px);display:none;padding:10px}
  #draftResult[open]{display:grid;grid-template-columns:1fr 1fr;column-gap:14px;align-items:center}
  #draftResult>*{grid-column:1}
  #draftResult #draftRoster{grid-column:2;grid-row:1/6}
  #draftResult footer,#draftResult #draftStatus{grid-column:1/-1}
  #draftResult .draftCards{gap:3px}
  #draftResult .draftCards canvas{float:none;height:13vh;max-width:100%}
  #draftResult .draftCards small{font-size:11px}
  #draftResult .seriesBoard{gap:5px;margin:0}
  #draftResult .seriesRow{padding:3px}
  #draftResult .seriesPool span{font-size:11px;padding:2px}
 }
 #drawSettings{margin:12px 0}#drawHint,#drawRoomHint,#drawDialog small{color:#d8be8a}#drawHint:not([hidden]){display:block;margin:6px 0}
 #drawDialog{background:linear-gradient(150deg,#20232c,#090e16);border:1px solid #af9364;color:#f6ebd6;width:min(660px,94vw);max-height:92dvh;padding:clamp(12px,3vw,24px);overflow:auto}
 #drawDialog::backdrop{background:#030509e6}#drawDialog h2{margin:8px 0;font:600 22px serif}
 #drawDialog p{font-size:13px;line-height:1.6}
 #drawGrid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
 #drawGrid button{position:relative;min-width:0;padding:4px;border:1px solid #5c574a;background:#10141b;color:#fff4d7}
 #drawGrid canvas{display:block;width:100%;height:auto}
 #drawGrid small,#drawGrid b{display:block;font:600 17px Georgia,serif}
 #drawGrid small{font:11px system-ui;min-height:2.6em}
 #drawGrid [aria-pressed=true]{border-color:#f2d88e;background:#3a3023;box-shadow:inset 0 0 0 1px #e5c88b}
 #drawGrid [aria-pressed=true]:after{content:attr(data-rank);position:absolute;top:3px;left:3px;background:#efd291;color:#20190e;width:21px;line-height:21px;border-radius:50%}
 .drawBottom{position:sticky;bottom:0;padding:5px;background:#10151ef7}#drawOrder{display:flex;justify-content:center;gap:3px 12px;flex-wrap:wrap;text-align:center;color:#f4d89e}#drawDialog footer{display:flex;gap:8px}#drawDialog footer button{flex:auto;font-size:13px;padding:10px 5px}#drawDialog button:focus:not(:focus-visible){outline:none}
 #drawDialog .primary,#cupDialog .primary{background:#e3c084;color:#221c17;border-color:#ffe6b1}
 #drawDialog button:focus-visible,#cupDialog button:focus-visible{outline:2px solid #ffe7ac;outline-offset:2px}
 @media(max-width:520px){#drawGrid{grid-template-columns:repeat(3,1fr)}}
 </style></head>`);
 return h
}
