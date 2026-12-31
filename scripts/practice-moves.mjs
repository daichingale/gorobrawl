// A non-modal reference card: switching moves never changes simulation state.
function installPracticeList(){
 const button=$('practiceMoves'),card=$('practiceCard'),pick=$('practicePick');
 let entries=[],index=0,owner=null;
 function display(n){
  index=(n+entries.length)%entries.length;
  const e=entries[index];
  pick.value=String(index);
  $('practiceInput').textContent=e.input;
  $('practiceNumbers').textContent=[e.start&&'発生 '+e.start,e.damage&&e.damage+'%',e.flight].filter(Boolean).join('  ·  ');
  $('practiceText').textContent=[e.route,e.tip].filter(Boolean).join('　');
  $('practiceText').hidden=!$('practiceText').textContent;
  $('practiceBody').scrollTop=0;
 }
 function close(){
  card.hidden=true;button.setAttribute('aria-expanded','false')
 }
 function open(){
  if(scene!=='game'||mode!=='training'||!match||match.over)return;
  if(!card.hidden)return close();
  const id=match.players[0].type,f=FIGHTERS[id];
  setArenaOptions(false);
  if(window.matchMedia?.('(orientation:landscape) and (max-height:550px)')?.matches){
   $('trainingTools').hidden=true;$('arenaTraining').setAttribute('aria-expanded','false')
  }
  if(owner!==id){
   owner=id;entries=[];
   guideRows(id,goroArts,[],entries);
   const first=entries.findIndex(e=>e.route);
   index=first<0?0:first;
   entries.unshift({group:'基本',title:brawlDisplayName(f),input:'キャラの特徴',tip:f.desc});
   if(first>=0)index++;
   entries.push(
    {group:'防御',title:'ガード',input:'地上でガード長押し',tip:'重い一撃ほど長く止まり、押し戻される。重量級は踏みとどまりやすい。'},
    {group:'防御',title:'ジャストガード',input:'攻撃が当たる直前にガード',tip:'受付は最初の3F。同じ相手に同一ストック中に3回成功すると相手が60F硬直。'},
    {group:'防御',title:'ジャスト回避',input:'方向＋ガード',tip:'回避の最初の4Fで攻撃を避けると、次の一撃の威力が25％、吹っ飛ばしが18％アップ。空振りやガードでは消費しない。'}
   );
   pick.replaceChildren();
   let last,section;
   entries.forEach((e,j)=>{
    if(last!==e.group){
     section=document.createElement('optgroup');last=section.label=e.group;pick.appendChild(section)
    }
    const option=document.createElement('option');
    option.value=String(j);option.textContent=e.title+' ／ '+e.input;section.appendChild(option)
   });
   pick.setAttribute('aria-label',brawlDisplayName(f)+'の技リスト')
  }
  card.hidden=false;button.setAttribute('aria-expanded','true');display(index)
 }
 button.onclick=open;
 $('practiceClose').onclick=close;
 $('practiceDock').onclick=()=>{card.dataset.side=card.dataset.side==='right'?'left':'right'};
 $('practicePrev').onclick=()=>display(index-1);
 $('practiceNext').onclick=()=>display(index+1);
 pick.onchange=()=>{display(+pick.value);pick.blur?.()};
 $('arenaTraining').addEventListener('click',()=>{
  if(window.matchMedia?.('(orientation:landscape) and (max-height:550px)')?.matches)close()
 });
 return close
}
export function practiceList(page){
 function patch(a,b){if(!page.includes(a))throw Error('Missing practice list hook: '+a);page=page.replace(a,()=>b)}
 patch('<button id="arenaOptionsToggle"', '<button type="button" id="practiceMoves" aria-expanded="false" aria-controls="practiceCard" hidden>技リスト</button><button id="arenaOptionsToggle"');
 patch('<p class="hint touch-info">',`<section id="practiceCard" hidden aria-label="練習中の技リスト">
 <div class="moveNav"><button id="practicePrev" aria-label="前の技">‹</button><select id="practicePick"></select><button id="practiceNext" aria-label="次の技">›</button><button id="practiceDock" aria-label="左右を入れ替え">⇆</button><button id="practiceClose" aria-label="技リストを閉じる">×</button></div>
 <div id="practiceBody" aria-live="polite"><strong id="practiceInput"></strong> <span id="practiceNumbers"></span><div id="practiceText"></div></div>
 </section><p class="hint touch-info">`);
 patch('function renderMoveGuide(i){',installPracticeList.toString()+'\nconst closePracticeList=installPracticeList();\nfunction renderMoveGuide(i){');
 patch("$('arenaTraining').hidden=mode!=='training';","closePracticeList();$('practiceMoves').hidden=mode!=='training';$('arenaTraining').hidden=mode!=='training';");
 patch("function endToMenu(){","function endToMenu(){closePracticeList();$('practiceMoves').hidden=true;");
 patch("function enterOnlineMatch(){","function enterOnlineMatch(){closePracticeList();$('practiceMoves').hidden=true;");
 patch('</head>',`<style>
 #game #practiceMoves[hidden],#practiceCard[hidden],#game:has(#arenaTraining[hidden]) #practiceMoves{display:none!important}
 #game #practiceMoves{color:#f2d593;border-color:#bca16c}
 #game #practiceMoves[aria-expanded=true]{color:#18140c;background:#e6cb92}
 #practiceCard{color:#f5ebd9;background:linear-gradient(120deg,#202936f5,#0c111bf2);border:1px solid #a38958;border-radius:5px;margin:6px auto;width:min(100%,620px);padding:5px;box-sizing:border-box;text-align:left;touch-action:pan-y}
 .moveNav{display:grid;grid-template-columns:34px minmax(0,1fr) 34px 34px;gap:4px}
 #practiceCard .moveNav>*{min-width:0;min-height:34px;width:100%;border:1px solid #75654c;border-radius:4px;background:#141a23;color:#ffdfa0;font:600 20px/1 Georgia,serif;padding:0;touch-action:manipulation}
 #practiceCard #practicePick{padding:0 5px;font:600 14px system-ui;text-overflow:ellipsis}
 #practiceCard #practiceDock{display:none}
 #practiceBody{max-height:6.4em;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;font:13px/1.5 system-ui;margin:5px 4px 0}
 #practiceInput{color:#ffe1a6;margin-right:6px}
 #practiceNumbers{font-size:11px;color:#bcd4e8}
 #practiceText{margin-top:2px}
 @media(orientation:portrait) and (max-width:420px){
 #game .gamebar:has(#practiceMoves:not([hidden])) button{padding-inline:5px}
 }
 @media(orientation:landscape) and (max-height:550px){
 body.playing #game.show:has(#practiceMoves:not([hidden])){--arena-tools:138px}
 #game #practiceCard{position:absolute;top:34px;left:3px;width:clamp(236px,36vw,355px);margin:0;z-index:8;background:#0c1420e8;padding:3px}
 #practiceCard[data-side=right]{left:auto;right:3px}
 #practiceCard #practiceDock{display:block}
 #practiceCard .moveNav{grid-template-columns:30px minmax(0,1fr) 30px 30px 30px;gap:3px}
 #practiceCard .moveNav>*{min-height:30px}
 #practiceCard #practicePick{font-size:12px}
 #practiceBody{max-height:min(6em,calc(58dvh - 88px));font-size:12px;margin:3px}
 #game:has(#trainingTools:not([hidden])) #practiceMoves{display:none}
 }
 @media(min-width:851px) and (min-height:551px){
 #game:has(#practiceCard:not([hidden])) .arena{max-height:calc(100dvh - 275px);width:min(100%,calc((100dvh - 275px)*1.77778))}
 }
 </style></head>`);
 return page
}
