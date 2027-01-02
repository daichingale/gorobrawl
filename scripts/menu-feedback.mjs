// Kept independent of the match clock. Native click covers touch, mouse and
// keyboard activation; delegated programmatic clicks must not echo.
export function menuFeedback(){
 if(!document.addEventListener||!document.querySelector)return;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 // Observe the actual screen changes, including Escape and programmatic
 // returns. Nothing waits for a close event or an animation to finish.
 if(typeof MutationObserver==='function'&&document.querySelectorAll&&document.body?.animate){
  const title=$('arenaTitle'),menu=$('menu'),lobby=$('onlineLobby'),entry=$('onlineEntry');
  const sheet=$('matchRules'),profile=$('profileDialog'),overlay=$('overlay');
  const dialogs=[...document.querySelectorAll('dialog')];
  const sizes=new WeakMap();
  let echo=null;
  if(typeof ResizeObserver==='function'){
   const measure=new ResizeObserver(entries=>{
    for(const {target,borderBoxSize} of entries){
     const box=borderBoxSize?.[0];
     if(box?.inlineSize&&box.blockSize)sizes.set(target,box)
    }
   });
   for(const el of [...dialogs,$('profileSheet'),overlay])if(el)measure.observe(el)
  }
  function dismiss(el){
   const frame=document.createElement('div'),box=sizes.get(el);
   frame.className='dismiss-rim';frame.setAttribute('aria-hidden','true');
   if(box){
    frame.style.width=box.inlineSize+'px';frame.style.height=box.blockSize+'px'
   }
   const parent=dialogs.find(d=>d.open);
   (parent||document.body).append(frame);
   const fx=frame.animate([
    {opacity:.85,transform:'translate(-50%,-50%)'},
    {opacity:0,transform:'translate(-50%,calc(-50% + 15px)) scale(.84,.88)'}
   ],{duration:185,easing:'cubic-bezier(.25,.7,.3,1)'});
   echo=fx;
   fx.onfinish=fx.oncancel=()=>{frame.remove();if(echo===fx)echo=null}
  }
  let fromTitle=!title.hidden;
  const changes=new MutationObserver(records=>{
   const changed=el=>records.some(r=>r.target===el&&(r.oldValue!==null)!==el.hasAttribute(r.attributeName));
   const leaving=records.find(r=>r.target.tagName==='DIALOG'&&r.oldValue!==null&&!r.target.open);
   const opening=records.some(r=>r.target.tagName==='DIALOG'&&r.oldValue===null&&r.target.open);
   const resumed=records.some(r=>r.target===overlay&&r.oldValue?.split(/\s+/).includes('show')&&!overlay.classList.contains('show'));
   if(changed(title)&&!title.hidden)title.classList.add('returning');
   if(changed(menu)&&!menu.hidden)menu.classList.toggle('returning',!fromTitle);
   if(changed(lobby)&&!lobby.hidden)lobby.classList.toggle('returning',!fromTitle&&scene==='lobby'&&!$('roomPanel').hidden);
   if(changed(entry)&&!entry.hidden&&!lobby.hidden)entry.classList.toggle('returning',!changed(lobby));
   if(changed(sheet)||changed(menu))menu.classList.toggle('from-rules',changed(sheet)&&sheet.hidden&&!menu.hidden&&!changed(menu));
   fromTitle=!title.hidden;
   if(!leaving&&!opening&&!resumed&&![title,menu,lobby,entry,sheet,profile].some(changed))return;
   echo?.cancel();
   if(opening||reduced?.matches||document.hidden)return;
   if(changed(profile)&&profile.hidden)dismiss($('profileSheet'));
   else if(leaving&&!(scene==='game'&&match?.count>180))dismiss(leaving.target);
   else if(resumed&&scene==='game'&&!match?.count)dismiss(overlay)
  });
  for(const el of [title,menu,lobby,entry,sheet,profile,...dialogs,overlay]){
   if(el)changes.observe(el,{attributes:true,attributeOldValue:true,attributeFilter:[el===overlay?'class':el.tagName==='DIALOG'?'open':'hidden']})
  }
 }
 const levels=()=>typeof gameUI==='undefined' ? .65 : gameUI.prefs.Se*(gameUI.prefs.Ui??65)/10000;
 // delay, initial Hz, final Hz, peak gain, decay end. These are short
 // non-musical sweeps. The second partial fades out behind the first.
 const tones={
  confirm:[[0,720,1510,.068,.105],[.026,2130,2540,.018,.158]],
  cancel:[[0,760,325,.057,.112],[.006,1180,570,.012,.086]],
  travel:[[0,340,665,.049,.16],[.032,940,1230,.021,.19]],
  tick:[[0,1140,870,.038,.051]]
 };
 let previous=-Infinity,live=[];
 function hush(){
  for(const {gain,osc} of live){
   const t=gain.context.currentTime;
   if(gain.gain.cancelAndHoldAtTime)gain.gain.cancelAndHoldAtTime(t);
   else gain.gain.cancelScheduledValues(t);
   gain.gain.setTargetAtTime(0,t,.004);
   osc.stop(t+.018)
  }
  live=[]
 }
 function ping(kind){
  try{
   const level=levels();
   if(muted||!level||document.hidden){hush();return}
   const now=performance.now();
   if(now-previous<(kind==='tick'?105:75))return;
   if(!sound||sound.state!=='running')unlockSound();
   if(!sound?.createOscillator)return;
   hush();previous=now;
   const t=sound.currentTime;
   for(const [delay,from,to,peak,end] of tones[kind]){
    const osc=sound.createOscillator(),gain=sound.createGain(),start=t+delay;
    osc.frequency.setValueAtTime(from,start);
    osc.frequency.exponentialRampToValueAtTime(to,start+Math.min(.065,end*.38));
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(peak*level,start+.006);
    gain.gain.exponentialRampToValueAtTime(.00001,start+end);
    osc.connect(gain).connect(sound.destination);
    const part={osc,gain};live.push(part);
    osc.onended=()=>{osc.disconnect();gain.disconnect();live=live.filter(v=>v!==part)};
    osc.start(start);osc.stop(start+end+.005)
   }
  }catch{} // An interrupted audio session never blocks the action.
 }
 const intent=new Map();
 function bind(kind,ids){for(const id of ids.trim().split(/\s+/))intent.set(id,kind)}
 bind('cancel',`arenaTitleHome skyDone onlineExit seekCancel closeRules stClose ptClose filmClose exit back
  arenaCloseChat practiceClose expLeave expRaidBack expBattleLeave finalSkip expQrClose threadClose
  outfitClose draftLeave cupClose drawCancel arenaFighterClose arenaFighterDone arenaOnlinePickerClose
  padCancel padUndo profileClose profileLogout expReturn expSkip filmDelete finishSkip`);
 bind('travel',`arenaTitleBattle arenaTitleStory arenaTitleOnline arenaTitleRaid arenaTitleProfile skyOpen
  stOpen stInGame profileButton lobbyProfileButton homeLoginButton openOnline openParty openPartyOnline
  cupOpen expStoryOpen expRaidOpen seekOpen arenaLobbyChat ringRules practiceStart queueTrain viewMatch
  watchRoom ptPick filmLast filmResult padEdit padPref manual arenaTraining practiceMoves
  expHeroPick expShowQR threadOpen expReplay expBattleInvite scoreNext expNext ceremonyContinue`);
 bind('confirm',`start quickStart homeChallengeStart arenaRecent arenaTitleRecent recentRoom joinRoom createRoom
  seekGo copyRoom cpuApply evenSides onlineStart saveLobbyName ptCreate ptRecent ptJoin ptCopy ptStart
  filmTry filmRetry resume rematch quickReady expStoryStart expCreate expJoin expRecent expRaidStart
  expCopy expQrCopy expRetry draftGo cupGo drawConfirm padSave profileSaveTitle profileCreate profileLogin
  arenaMessageSave sendLobbyChat sendGameChat sendLobbyPreset sendGamePreset resetTraining`);
 function action(b){
  const id=b.id;
  if(b.tagName==='SUMMARY')return b.parentElement.open?'cancel':'travel';
  if(b.matches('input[type=checkbox]'))return b.checked?'tick':'cancel';
  if(b.matches('.choice-head button,.finish-rules'))return 'cancel';
  if(b.hasAttribute('aria-expanded'))return b.getAttribute('aria-expanded')==='true'?'cancel':'travel';
  if(id==='ptInvite')return $('ptQR').hidden?'travel':'cancel';
  if((id==='ptStart'||id==='expRaidStart')&&b.textContent.includes('取り消'))return 'cancel';
  if(id==='onlineStart'&&roomState?.seats[onlineSeat]?.ready)return 'cancel';
  if(id==='joinQueue'||id==='battleQueue')return onlineSeat>=0||benchIndex()>=0?'cancel':'confirm';
  if(/^bot[0-3]$/.test(id))return roomState?.seats[+id.slice(-1)]?.bot?'cancel':'confirm';
  if(/^seat[0-3]$/.test(id))return roomState?.seats[+id.slice(-1)]?.bot?'travel':'confirm';
  if(id==='pause')return paused?'confirm':'travel';
  if(intent.has(id))return intent.get(id);
  if(b.matches('.title-route,.edit-match,.other-modes,.ring-format,.ring-bots,.choice-trigger,[aria-haspopup=dialog],#profileNav button,.rule-tabs button,[data-mode]'))return 'travel';
  if(b.matches('.colorButton,.fighter-info,#arenaOnlineFighterInfo,#arenaPracticeFighterInfo,#expHeroInfo,#outfitGrid button,#skyList button,#ptGrid button,.line-invite,#choicePanel .choice-item'))return 'confirm';
  return b.classList.contains('primary')?'confirm':'tick'
 }
 const ink={confirm:'#ffe3a0',cancel:'#a4c9dc',travel:'#f3cd86',tick:'#e9dbb6'};
 const glints=new WeakMap();
 const touchBoard=window.matchMedia?.('(pointer:coarse),(hover:none)');
 function shine(b,kind){
  if(reduced?.matches||!b.animate||b.closest('#overlay:not(.show)'))return;
  // The picker already paints a pressed outline and a persistent selection.
  // Animated inset shadows on successive tiles overlap and repaint the grid.
  if((activating===b||touchBoard?.matches)&&b.closest('#roster,#arenaOnlinePickerGrid,.duel-side .choice-trigger,.board-tabs [aria-pressed]'))return;
  const color=ink[kind];
  glints.get(b)?.cancel();
  const flash=b.animate([
   {boxShadow:'inset 0 0 0 1px '+color+', inset 0 0 16px '+color+'55'},
   {boxShadow:'inset 0 0 0 0 '+color+'00, inset 0 0 8px '+color+'00'}
  ],{duration:kind==='tick'?130:195,easing:'ease-out'});
  glints.set(b,flash)
 }
 // Menus can be replaced between touchstart and the compatibility click.
 // Only activate the original button, on a single stationary release.
 const excluded='[data-act],[data-exp-act],.crownActions,#padField,.touch,#expTouch';
 const layers='dialog[open],#overlay.show,#profileDialog:not([hidden])';
 let gesture=null,activating=null,lastTap=null,blocked=false;
 function overlaps(target,point){
  return lastTap&&performance.now()-lastTap.time<300&&
   (!lastTap.layer||!lastTap.layer.matches(layers)&&target.closest(layers)!==lastTap.layer)&&
   Math.hypot(point.clientX-lastTap.x,point.clientY-lastTap.y)<34
 }
 // Transient dialogs release the touch guard's reference on close. Keeping
 // this listener on the ephemeral dialog avoids any permanent global handler.
 function releaseTransientTap(e){
  if(lastTap?.layer===e.currentTarget)lastTap.layer=null
 }
 function rememberTap(target,point){
  const layer=target.closest(layers);
  lastTap=layer?{layer,time:performance.now(),x:point.clientX,y:point.clientY}:null;
  if(layer?.hasAttribute('data-ephemeral-dialog'))layer.addEventListener('close',releaseTransientTap,{once:true})
 }
 const passive={capture:true,passive:true};
 const active={capture:true,passive:false};
 window.addEventListener('pointerdown',e=>{
  if(!e.isTrusted)return;
  blocked=e.pointerType==='touch'&&overlaps(e.target,e);
  if(blocked){e.preventDefault();e.stopImmediatePropagation()}
 },active);
 window.addEventListener('click',e=>{
  if(!e.isTrusted||!e.detail)return;
  if(blocked){e.preventDefault();e.stopImmediatePropagation();return}
  if(e.pointerType==='touch')rememberTap(e.target,e)
 },active);
 function control(target){
  const el=target?.closest('button,summary,label,input,a,textarea,select,[contenteditable]');
  if(el?.matches('button,summary'))return el;
  const input=el?.control||el;
  return input?.matches('input[type=checkbox],input[type=radio]')?input:null
 }
 const moved=(g,t)=>Math.hypot(t.clientX-g.x,t.clientY-g.y)>10;
 function cancel(){if(gesture)gesture.cancelled=true}
 document.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){cancel();return}
  gesture=null;
  const b=control(e.target);
  if(!b||b.closest(excluded))return;
  const t=e.touches[0];
  // Compare scroll offsets, not animated button bounds. A pending scroll
  // event from the preceding gesture must not veto a fresh tap.
  const path=e.composedPath().filter(node=>node.nodeType===1)
   .map(node=>({node,x:node.scrollLeft,y:node.scrollTop}));
  gesture={b,path,id:t.identifier,x:t.clientX,y:t.clientY,
   cancelled:overlaps(b,t)||b.matches(':disabled')}
 },passive);
 document.addEventListener('touchmove',e=>{
  if(gesture&&(e.touches.length!==1||moved(gesture,e.touches[0])))cancel()
 },passive);
 const scrolled=g=>g.path.some(({node,x,y})=>
  Math.abs(node.scrollTop-y)>5||Math.abs(node.scrollLeft-x)>5);
 document.addEventListener('scroll',()=>{
  if(gesture&&!gesture.cancelled&&scrolled(gesture))cancel()
 },passive);
 document.addEventListener('pointercancel',cancel,passive);
 document.addEventListener('touchcancel',()=>{gesture=null},passive);
 document.addEventListener('touchend',e=>{
  const g=gesture;gesture=null;
  if(!g||!e.isTrusted||e.defaultPrevented)return;
  const t=e.changedTouches[0],b=g.b;
  blocked=!!g.cancelled||!t||t.identifier!==g.id||e.touches.length!==0||
   moved(g,t)||scrolled(g)||!b.isConnected||
   b.matches(':disabled,[aria-disabled=true]')||
   control(document.elementFromPoint(t.clientX,t.clientY))!==b;
  if(!e.cancelable)return;
  e.preventDefault();
  if(blocked)return;
  rememberTap(b,t);
  activating=b;
  try{b.click()}finally{activating=null}
 },active);
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||(!e.isTrusted&&e.target!==activating))return;
  const b=e.target.closest?.('button,summary,.line-invite,input[type=checkbox]');
  if(!b||b.matches(':disabled')||b.getAttribute('aria-disabled')==='true'||b.closest('[data-act],[data-exp-act],.crownActions,#padField'))return;
  const picker=b.closest('#arenaOnlinePickerGrid');
  if(picker&&e.detail&&picker.dataset.cancelled==='true')return;
  const kind=action(b);
  shine(b,kind);
  // The roster, readiness, audio previews and game attacks already have
  // dedicated sounds. Never play a generic chirp over a requested sample.
  if(b.closest('#roster,.shuffle-foe,#stPads,#stList button:first-child,#stPlay,#stPrev,#stNext,#stOdd,#stPoly,#listenTheme,.outputMode,#audio'))return;
  if(picker){
   if(scene==='expedition-menu')ping('confirm');
   return
  }
  ping(kind)
 },true);
 // Audio output buttons must use the new mute state, including the very
 // first gesture that enables sound on mobile.
 document.addEventListener('click',e=>{
  if((e.isTrusted||e.target===activating)&&e.target.closest?.('.outputMode button,#audio'))ping('tick')
 });
 document.addEventListener('change',e=>{
  if(e.isTrusted&&e.target.id==='prefUi')ping('confirm')
 });
 document.addEventListener('cancel',e=>{
  if(e.isTrusted&&e.target.tagName==='DIALOG')ping('cancel')
 },true);
 document.addEventListener('keydown',e=>{
  if(!e.isTrusted||e.repeat||e.isComposing)return;
  if(e.key==='Escape'&&e.target.closest?.('#profileDialog'))ping('cancel');
  if(e.key==='Enter'&&e.target.id==='roomCodeInput'){shine($('joinRoom'),'confirm');ping('confirm')}
 },true)
}

const glyphs={
 arenaTitleBattle:'M5 3l5 2 15 17-3 3L5 10zM19 26l7-7M24 24l5 5M18 11l5-6 5-2-2 7-5 4M11 18l-4 4 3 3 4-4M6 19l7 7M8 24l-5 5',
 arenaTitleStory:'M16 14Q11 9 3 10v15q7-1 13 3 6-4 13-3V10q-8-1-13 4v14M7 15l5 1.5M7 19l5 1.5M20 17l5-2M20 21l5-2M16 2l1.3 3.5L21 7l-3.7 1.2L16 12l-1.3-3.8L11 7l3.7-1.5z',
 arenaTitleOnline:'M29 16a13 13 0 1 1-26 0 13 13 0 1 1 26 0ZM16 3c-9 7-9 19 0 26 9-7 9-19 0-26ZM5 9q11 6 22 0M5 23q11-6 22 0M3 16h26',
 arenaTitleRaid:'M3 5l7 9 6-11 6 11 7-9-4 18-9 5-9-5zM8 20l4 1M24 20l-4 1M16 12l-2 5 2 5 2-5z',
 arenaOnlineFighterInfo:'M6 4h16l4 4v20H6zM11 10h6M11 16h10M11 22h8',
 colorRoom:'M16 3a13 13 0 1 0 0 26c4 0 1-4 1-6 0-4 5-2 8-3 7-2 4-17-9-17ZM9 16a1 1 0 1 1-2 0 1 1 0 1 1 2 0M14 10a1 1 0 1 1-2 0 1 1 0 1 1 2 0M22 11a1 1 0 1 1-2 0 1 1 0 1 1 2 0'
};
export function feedbackMarkup(html){
 return html.replace(/<button [^>]*\bid="(\w+)"[^>]*>/g,(tag,id)=>{
  if(!Object.hasOwn(glyphs,id))return tag;
  return tag+'<svg class="menu-glyph" aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[id]+'"/></svg>'
 }).replace('</svg>詳細</button>','</svg>技・詳細</button>')
 .replace('</head>',()=>'<style>'+feedbackStyle+'</style></head>')
}
const feedbackStyle=`
.menu-glyph{pointer-events:none;flex:none;width:18px;height:18px;color:#edce90}
#arenaTitle .title-route{grid-template-columns:30px minmax(0,1fr) 12px;column-gap:12px;color:#fff4dd}
#arenaTitle .title-route .menu-glyph{width:28px;height:28px;grid-column:1;grid-row:1/3}
#arenaTitle .title-route :is(span,small){grid-column:2}
#arenaTitle .title-route small{color:#c2c7c5}
#arenaTitle .title-route i{grid-column:3}
#arenaTitle .title-route:is(:focus-visible,:active) .menu-glyph{color:#fff4c3;filter:drop-shadow(0 0 5px #e2af68aa)}
#arenaTitle .title-secondary button{color:#dfd7c7}
@media(max-width:350px),(orientation:landscape) and (max-height:550px){
 #arenaTitle .title-route{grid-template-columns:22px minmax(0,1fr) 9px;column-gap:7px}
 #arenaTitle .title-route .menu-glyph{width:21px;height:21px}
}
#onlineLobby .ring-prep>div:first-child:has(#colorRoom){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;align-content:start}
#onlineLobby .ring-prep>div:has(#colorRoom) :is(label,#onlineFighterPick){grid-column:1/-1;margin-bottom:0}
#onlineLobby .ring-prep>div:has(#colorRoom) .arena-fighter-select{display:contents}
#onlineLobby .ring-prep>div:has(#colorRoom) :is(#arenaOnlineFighterInfo,#colorRoom){
 display:flex;align-items:center;justify-content:center;gap:5px;min-height:42px;width:100%;padding:5px 2px;
 font:600 13px system-ui;margin:0;background:linear-gradient(#242c36,#161f28);border-color:#9e855d
}
#onlineLobby #showInvite[aria-expanded=true]{color:#ffedc1;border-color:#ebcc87;background:#4a3924}
#onlineLobby .online-top #onlineExit{min-width:40px;min-height:40px}
@media(orientation:landscape) and (max-height:550px){
 #arenaTitle .outputMode{grid-column:1;grid-row:2;justify-content:center;margin:6px 0 0}
 #arenaTitle .title-secondary{grid-column:2;grid-row:2;justify-content:center;gap:4px 12px;margin-top:6px}
 #arenaTitle .title-secondary button{padding:5px 0;min-height:32px}
}
@media(orientation:landscape) and (max-width:650px){
 #arenaTitle .outputMode span{font-size:10px;margin-right:0}
 body #arenaTitle .outputMode button{min-width:42px;padding:4px}
}
:is(button,summary,.line-invite,input[type=checkbox]):not([data-act],[data-exp-act],.crownActions button,#padField button){touch-action:manipulation}
:is(button,summary,.line-invite,input[type=checkbox]):not(:disabled,[data-act],[data-exp-act],.crownActions button,#padField button):active{
 filter:brightness(1.32);outline:1px solid #ffdfa1;outline-offset:-2px
}
:where(button,summary,.line-invite):focus-visible{outline:2px solid #ffe5ac;outline-offset:-2px}
@media(prefers-reduced-motion:no-preference){
 :is(#outfitDialog,#arenaFighterDialog,#arenaOnlinePicker,#partyDialog,#seekDialog,#cupDialog,#choicePanel)[open]::before{
  content:'';position:absolute;top:0;left:0;width:100%;height:3px;pointer-events:none;z-index:6;
  background:linear-gradient(90deg,transparent,#f4c476 30%,#fffcea,#f4c476 70%,transparent);
  box-shadow:0 2px 12px #ffd97e80;animation:choiceGlint .34s ease-out both
 }
 @keyframes choiceGlint{0%{transform:scaleX(.08);opacity:1}48%{opacity:1}100%{transform:scaleX(1);opacity:0}}
 /* Reveal artwork and headings on display, leaving controls at their final
    coordinates. No screen captures, input locks or animation-end handlers. */
 :is(#menu .menu-top h2,#onlineLobby .online-top h2,#expSetup .exp-top h2,
     #roomCodeLabel,#profileDialogTitle,#stTitle,#choiceHeading,.lobby-ring-title>span:first-child){
  animation:menuHeading .21s cubic-bezier(.17,.75,.24,1)
 }
 @keyframes menuHeading{from{opacity:.42;translate:-12px 0}to{opacity:1;translate:0 0}}
 #arenaTitle .title-heading,#onlineEntry .hall-crest,#soundTest #stArt{
  animation:emblemRise .28s cubic-bezier(.16,.7,.26,1)
 }
 @keyframes emblemRise{from{opacity:.52;scale:.94;translate:0 8px}to{opacity:1;scale:1;translate:0 0}}
 #matchRules .stage-frame,#roomPanel .ring-view{animation:stageArrival .24s cubic-bezier(.18,.78,.28,1)}
 @keyframes stageArrival{from{translate:8% 0;opacity:.2}to{translate:0 0}}
 :is(#arenaTitle .title-nav,#menu .board-tabs,#onlineLobby .online-top,#expSetup .exp-top,#roomPanel .lobby-toolbar){position:relative}
 :is(#arenaTitle .title-nav,#menu .board-tabs,#onlineLobby .online-top,#expSetup .exp-top,#roomPanel .lobby-toolbar)::after{
  content:'';position:absolute;pointer-events:none;inset:0 0 auto;height:2px;
  background:linear-gradient(90deg,transparent,#d9aa59 24%,#fff6ca 74%,transparent);
  transform-origin:left;opacity:0;animation:menuTrace .27s ease-out
 }
 @keyframes menuTrace{from{transform:scaleX(.02);opacity:.7}60%{opacity:.95}to{transform:scaleX(1);opacity:0}}
 #menu #roster::after{
  content:'';position:absolute;pointer-events:none;inset:0;z-index:3;opacity:0;
  background:linear-gradient(108deg,transparent 27%,#f9e0a41a 45%,#ffe2a840 50%,transparent 66%);
  animation:rosterSweep .28s cubic-bezier(.3,.3,.3,1)
 }
 @keyframes rosterSweep{from{transform:translateX(-80%);opacity:.8}50%{opacity:1}to{transform:translateX(80%);opacity:0}}
 #profileDialog .profile-sheet,#soundTest .stBody,#stBalance,#menu .rule-sheet,
 #onlineEntry,#roomPanel .ready-strip,#expSetup .exp-chapter,#choicePanel .choice-list,
 :is(#partyDialog,#cupDialog,#arenaOnlinePicker,#arenaFighterDialog,#outfitDialog,#skyDialog,#seekDialog)[open]{
  animation:panelIn .16s ease-out
 }
 @keyframes panelIn{from{opacity:.74}to{opacity:1}}
 #arenaTitle.returning .title-heading,#onlineEntry.returning .hall-crest{animation-name:emblemReturn}
 @keyframes emblemReturn{from{opacity:.58;scale:1.06;translate:0 -9px}to{opacity:1;scale:1;translate:0 0}}
 #menu.returning .menu-top h2,#onlineLobby.returning :is(.online-top h2,#roomCodeLabel){animation-name:headingReturn}
 @keyframes headingReturn{from{opacity:.42;translate:12px 0}to{opacity:1;translate:0 0}}
 #arenaTitle.returning .title-nav::after,#menu.returning .board-tabs::after,#onlineLobby.returning :is(.online-top,.lobby-toolbar)::after{
  transform-origin:right
 }
 #menu:is(.returning,.from-rules) #roster::after{animation-direction:reverse}
}
@media(pointer:coarse),(hover:none){
 /* Keep the entrance from the title, but don't sweep over fresh input
    while restoring a saved matchup or switching back from the rules. */
 #menu:is(.returning,.from-rules) #roster::after,
 #menu.returning .board-tabs::after{content:none;animation:none}
 #menu.returning .menu-top h2{animation:none}
 #menu #roster button:active,#arenaOnlinePickerGrid button:active{filter:none}
}
.dismiss-rim{
 position:fixed;top:50%;left:50%;z-index:190;box-sizing:border-box;pointer-events:none;
 width:min(90vw,600px);height:70dvh;max-width:98vw;max-height:98dvh;border:1px solid #e6c486b3;
 background:linear-gradient(180deg,#eec4871c,transparent 28%,transparent 78%,#a6885424);
 box-shadow:0 0 16px #fdcf7333,inset 0 0 22px #fdcf7322;opacity:0
}
.dismiss-rim::before,.dismiss-rim::after{
 content:'';position:absolute;inset:-1px 0 auto;height:2px;
 background:linear-gradient(90deg,transparent,#f8d487 32%,#fff8da,#f8d487 68%,transparent);
 animation:rimFold .18s ease-in both
}
.dismiss-rim::after{top:auto;bottom:-1px}
@keyframes rimFold{to{transform:scaleX(.06)}}
@media(prefers-reduced-motion:reduce){
 .dismiss-rim{display:none}
}
`;
