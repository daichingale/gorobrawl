import {squadSize,squadMatch,rotateStock,deal,draftMatch,advanceDraft} from '../src/draft.mjs';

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
  $('drawHint').textContent=size?size+'体を出場順に選択。1体1ストック、相手の％はそのまま交代。':draft?'解放済みの5体から3体を選出。1体3ストック、勝者は残機を引き継ぎます。':local.value==='random'?'毎試合、両者とも解放済みの中から抽選します。':'';
  $('drawHint').hidden=!$('drawHint').textContent;
  if(enabled())$('start').textContent=size?'出場順を選ぶ':draft?'5体から選ぶ':'対戦開始';
 }
 function chooseHand(ids,side,done,size=0){
  const need=size||3;
  $('drawKicker').textContent=size?'SQUAD　／　'+size+' vs '+size:'FIGHTER DRAFT　／　5 → 3';
  $('drawHelp').textContent='出場順に'+need+'体を選択。もう一度押すと取り消せます。';
  $('drawAuto').onclick=()=>{selected.splice(0,selected.length,...deal(ids,need));refresh()};
  const selected=[],grid=$('drawGrid'),ok=$('drawConfirm');
  $('drawTitle').textContent=side+(size?' ／ おかわり':' ／ 特おま対戦');
  grid.replaceChildren();
  const buttons=ids.map(id=>{
   const b=document.createElement('button'),art=document.createElement('canvas'),n=document.createElement('b'),s=document.createElement('small');
   b.type='button';art.width=130;art.height=120;lobbyAvatarPaint(art,id,1,true);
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
    const slot=document.createElement('span');slot.textContent=s+' '+(FIGHTERS[selected[j]]?.name||'—');return slot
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
   const finish=second=>{prepared={size,teams:[first,second]};safeBegin(false)};
   if(mode==='cpu')finish(deal(hands[1],size||3));else chooseHand(hands[1],'P2',finish,size)
  },size)
 }
 function create(s){
  const pick=prepared;prepared=null;
  if(!pick||s.challenge!=null||!enabled())return newMatch(s);
  if(pick.size)return squadMatch(newMatch,s,pick.teams);
  if(pick.teams)return draftMatch(newMatch,s,pick.teams);
  return newMatch({...s,drawRandom:true,p1:pick.pair[0],p2:pick.pair[1]})
 }
 function room(r,host){
  online.value=r.draw||'fixed';online.disabled=!host||r.running||!!r.multi;
  $('drawRoomHint').textContent=squadSize(r.draw)?'おかわり ／ '+squadSize(r.draw)+'体・1体1ストック':r.draw==='draft'?'特おま ／ 開始を押して5体から3体を選出・各3ストック':r.draw==='random'?'おまかせ ／ 開始時に両者を抽選':'';
  $('drawRoomHint').hidden=!$('drawRoomHint').textContent;
  if(remote&&dlg.open&&(r.running||remote!==r.draw||onlineSeat<0))dlg.close()
 }
 function hand(ids){
  if(!roomState||!squadSize(roomState.draw)&&roomState.draw!=='draft'||onlineSeat<0||roomState.running)return;
  remote=roomState.draw;
  chooseHand(ids,'P'+(onlineSeat+1),order=>roomSend({type:'start',ready:true,order}),squadSize(roomState.draw))
 }
 $('drawCancel').onclick=()=>dlg.close();
 local.onchange=sync;
 return {launch,create,hand,room,sync,close(){if(remote&&dlg.open)dlg.close()}}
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
 patch('function changeMode(next){', [deal,draftMatch,advanceDraft,squadSize,squadMatch,rotateStock,installDraw].map(f=>f.toString()).join('\n')+'\nconst drawMode=installDraw();\nfunction changeMode(next){');
 patch("'P2 ファイター':mode==='training'?'練習相手':'対戦相手'}","'P2 ファイター':mode==='training'?'練習相手':'対戦相手';drawMode.sync()}");
 patch("$('start').onclick=()=>safeBegin(false)","$('start').onclick=drawMode.launch");
 patch("mode==='online'?returnOnline():safeBegin(true)","mode==='online'?returnOnline():match?.draft||match?.squad||match?.s.drawRandom?drawMode.launch():safeBegin(true)");
 patch('newAthleticMatch(settings):newMatch(settings)','newAthleticMatch(settings):drawMode.create(settings)');
 patch('settings.level)]);updateRecoveryDrill();','settings.level)]);if(match.squad)rotateStock(match,newMatch);if(match.draft&&match.over)advanceDraft(match,newMatch);updateRecoveryDrill();');
 patch("match.s.stocks-p.lives))}","match.s.stocks-p.lives));if(match.squad&&p.lives>1)$('s'+i).textContent+=' › '+FIGHTERS[match.squad[i][match.s.stocks-p.lives+1]].name;if(match.draft)$('s'+i).textContent=['先鋒','中堅','大将'][match.draft.at[i]]+' '+$('s'+i).textContent}");
 patch("roomSend({type:'rules',multi:","roomSend({type:'rules',draw:$('onlineDraw').value,multi:");
 patch("$('ringMode').onchange=$('rotation').onchange=sendRules;","$('onlineDraw').onchange=$('ringMode').onchange=$('rotation').onchange=sendRules;");
 patch("if(msg.type==='chat'){appendChat(msg);return}","if(msg.type==='draftHand'){drawMode.hand(msg.hand);return}if(msg.type==='chat'){appendChat(msg);return}");
 patch("let joined=!!roomState;roomSocket=null;","drawMode.close();let joined=!!roomState;roomSocket=null;");
 patch("+(r.stocks??3)+'機 / '","+(squadSize(r.draw)||(r.draw==='draft'?3:r.stocks??3))+'機 / '");
 patch("$('onlineStocks').value=String(r.stocks??3);","drawMode.room(r,host);$('onlineStocks').disabled=r.running||!host||r.draw==='draft'||!!squadSize(r.draw);$('onlineStocks').value=String(squadSize(r.draw)||(r.draw==='draft'?3:r.stocks??3));");
 patch('</head>',`<style>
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
