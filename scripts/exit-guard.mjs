// A single modal owns the exit decision. It must not create extra games,
// timers, canvases or snapshots; a solo fight simply retains its live state.
function install(){
 const dlg=$('battleExitGuard'),title=$('battleExitTitle'),message=$('battleExitMessage'),resume=$('battleExitResume');
 let pending=null,confirming=false,holdBattle=false;
 function ask(next){
  if(pending||dlg.open)return;
  pending=next;title.textContent=next.title;message.textContent=next.message;
  $('battleExitQuit').textContent=next.quitLabel||'終了して戻る';
  dlg.showModal();resume.focus?.({preventScroll:true})
 }
 function finish(quit){
  const next=pending;if(!next)return;
  pending=null;dlg.close();
  if(quit){confirming=true;try{next.exit()}finally{confirming=false}}
  else next.resume()
 }
 resume.onclick=()=>finish(false);
 $('battleExitQuit').onclick=()=>finish(true);
 dlg.addEventListener('cancel',e=>{e.preventDefault();finish(false)});
 dlg.addEventListener('close',()=>{if(!dlg.open&&pending)finish(false)});
 const guard={ask,get open(){return pending!==null},get confirming(){return confirming},get holdBattle(){return holdBattle}};
 // Listen only on exit controls, never on roster or attack clicks.
 // Confirmation replays the original click including menu/audio cleanup.
 function request(e){
  // Training has no match progression to lose: keep the original instant exit.
  if(confirming||scene!=='game'||!match||match.over||mode==='training')return;
  const button=e.currentTarget;
  e.preventDefault();e.stopImmediatePropagation();
  if(pending)return;
  const current=match,wasPaused=paused,live=mode==='online'||mode==='party'&&window.partyLive;
  neutralizeControls();
  if(!live){holdBattle=true;paused=true;stopBattleMusic(false);window.duelOpening?.stop()}
  function release(){
   holdBattle=false;
   if(scene==='game'&&match===current&&!live){paused=wasPaused;acc=0;last=performance.now()}
   neutralizeControls()
  }
  ask({
   title:live?'対戦を中断しますか？':'一時停止',
   quitLabel:button.id==='rematch'?'対戦をやり直す':undefined,
   message:live?'確認中もほかのプレイヤーの対戦は進行します。':'続けると現在の位置・ダメージ・ストックから再開します。終了・やり直しを選ぶと今回の対戦は破棄されます。',
   resume:()=>{release();if(!live&&!paused&&scene==='game'&&match===current)syncBattleMusic(true)},
   exit:()=>{release();button.click()}
  })
 }
 for(const id of ['exit','back','rematch','draftLeave'])$(id)?.addEventListener('click',request,true);
 return guard
}
export function exitGuard(html){
 const patch=(a,b)=>{if(!html.includes(a))throw Error('Missing exit guard hook '+a);html=html.replace(a,()=>b)};
 patch('<section id="game"',`<dialog id="battleExitGuard" aria-labelledby="battleExitTitle" aria-describedby="battleExitMessage">
 <h2 id="battleExitTitle">一時停止</h2><p id="battleExitMessage"></p>
 <div class="exitActions"><button id="battleExitResume" class="primary" type="button" autofocus>続ける</button><button id="battleExitQuit" type="button">終了して戻る</button></div>
 </dialog><section id="game"`);
 patch('</style>',`
 #battleExitGuard{box-sizing:border-box;width:min(92vw,440px);max-height:90dvh;overflow:auto;margin:auto;padding:24px;border:1px solid #bba16d;border-radius:5px;background:linear-gradient(145deg,#192536,#0b101a);color:#fff0cf;box-shadow:0 20px 65px #000a}
 #battleExitGuard::backdrop{background:#03060ac9}
 #battleExitGuard h2{font-size:clamp(20px,5vw,28px);margin:0 0 12px;color:#f4d49b}
 #battleExitGuard p{font-size:15px;line-height:1.7;margin:0 0 22px;overflow-wrap:anywhere}
 #battleExitGuard .exitActions{display:grid;gap:10px;grid-template-columns:1fr}
 #battleExitGuard button{min-height:48px;width:100%;touch-action:manipulation}
 #battleExitGuard #battleExitQuit{border-color:#a78860;background:#111923;color:#e5cda7}
 </style>`);
 patch("window.addEventListener('keydown',e=>{if(scene==='game'","window.addEventListener('keydown',e=>{if(window.brawlExitGuard?.open)return;if(scene==='game'");
 patch('function inputFor(i){','function inputFor(i){if(window.brawlExitGuard?.open)return blank();');
 patch("last=now;if(scene==='game'&&match){","last=now;if(scene==='game'&&match){if(window.brawlExitGuard?.holdBattle)return;");
 patch('</script></body>',';window.brawlExitGuard=('+install+')();</script></body>');
 return html
}
