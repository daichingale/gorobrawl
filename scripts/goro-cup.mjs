function createCup(){
 const dialog=$('cupDialog'),board=$('cupBoard'),go=$('cupGo'),label=$('cupStatus'),body=$('cupBody');
 let cup=null,playing=false,returnY=0;
 const who=p=>p.human?(cup.solo?'あなた':'参加者'+p.number):'CPU'+p.number;
 const name=p=>brawlDisplayName(FIGHTERS[p.id]);
 const title=p=>who(p)+'　'+name(p);
 const roundTitle=n=>n===2?'決勝':n===4?'準決勝':n===8?'準々決勝':'1回戦';
 const current=()=>cup.rounds.at(-1);
 // Play the human bouts first, then resolve the remaining branches.
 const nextPair=()=>current().find(p=>!p.winner&&p.sides[0].human)||current().find(p=>!p.winner);
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function focusRound(r,animate){
  cup.view=r;
  const tree=$('cupTree'),column=tree.children[r];
  const node=column.querySelector('.current,.champion')||column.querySelector('.human')||column.firstElementChild;
  const target=node.getBoundingClientRect(),view=tree.getBoundingClientRect();
  tree.scrollTo({left:tree.scrollLeft+target.left-view.left-12,top:tree.scrollTop+target.top-view.top+(target.height-view.height)/2,
   behavior:animate&&!reduced()?'smooth':'instant'});
  for(const [i,btn] of Array.from($('cupSteps').children).entries())btn.setAttribute('aria-pressed',String(i===r))
 }
 window.addEventListener('resize',()=>{
  if(dialog.open&&cup?.view!=null)focusRound(cup.view,false)
 });
 function buildTree(){
  board.innerHTML='<div id="cupHero"></div><nav id="cupSteps" aria-label="ラウンドを表示"></nav><div id="cupTree" tabindex="0" aria-label="トーナメント表"></div>';
  for(let r=0;r<cup.depth;r++){
   const n=cup.size>>r,btn=document.createElement('button'),col=document.createElement('section');
   btn.textContent=roundTitle(n);btn.onclick=()=>focusRound(r,true);$('cupSteps').appendChild(btn);
   col.setAttribute('aria-label',roundTitle(n));
   col.innerHTML='<div class="cupNode"><div class="cupBout"></div></div>'.repeat(n/2);
   $('cupTree').appendChild(col)
  }
 }
 function paint(){
  const active=nextPair(),win=cup.champion,r=cup.rounds.length-1,stage=roundTitle(current().length*2);
  const hero=$('cupHero'),pic=cup.pic;
  const exit=cup.solo&&cup.rounds.find(round=>round.some(p=>p.winner&&!p.winner.human&&p.sides[0].human));
  const result=exit?'あなたは'+roundTitle(exit.length*2)+'で敗退':'';
  if(win){
   hero.className='champion';
   hero.innerHTML='<div class="cupVictor">'+pic(win.id,0)+'<div><small>CHAMPION</small><strong>優勝</strong><b>'+who(win)+'</b><span>'+name(win)+'</span></div></div>'+
    Array.from({length:26},(_,i)=>'<i style="left:'+i*3.95+'%;animation-delay:-'+(i*1.31%3)+'s"></i>').join('');
   const path=cup.rounds.map(round=>round.find(p=>p.winner===win));
   const taken=path.reduce((sum,p)=>sum+p.scores.at(-1).taken[p.sides.indexOf(win)],0);
   label.textContent=cup.size+'人大会　'+path.length+'勝　'+taken+'ストック奪取'+(exit?' ／ '+result:'');
   window.selectionCue?.('ready')
  }else{
   const [a,b]=active.sides,human=a.human;
   const caption=human?'あと'+(cup.depth-r)+'勝で優勝':result||'他の試合を進行中';
   const fighter=(p,i)=>'<div>'+pic(p.id,i)+'<small>'+who(p)+'</small><b>'+name(p)+'</b></div>';
   hero.classList.toggle('human',!!human);
   hero.innerHTML='<div class="cupFace">'+fighter(a,0)+'<strong>VS</strong>'+fighter(b,1)+'</div>';
   label.textContent=stage+'　'+caption+(active.scores?.at(-1).winner<0?' ／ 引き分け・再試合':'')
  }
  for(const [k,col] of Array.from($('cupTree').children).entries()){
   for(const [i,node] of Array.from(col.children).entries()){
    const pair=cup.rounds[k]?.[i],prior=cup.rounds[k-1];
    const sides=pair?.slots||[prior?.[2*i]?.winner,prior?.[2*i+1]?.winner];
    const live=!!pair&&pair===active,champion=!!win&&k===r;
    node.className='cupNode'+(live?' current':'')+(champion?' champion':'')+
     (sides.some(p=>p?.human)?' human':'')+(pair?.winner?.human?' advanced':'');
    const card=node.firstElementChild;
    const key=sides.map(p=>p?who(p):'-').join('/')+'/'+(pair?.scores?.length||0);
    if(card.dataset.key===key)continue;
    card.dataset.key=key;
    card.innerHTML=sides.map((p,j)=>{
     if(!p)return '<div class="cupEmpty">勝者待ち</div>';
     const state=pair?.winner?(pair.winner===p?'win':'out'):p.human?'human':'cpu';
     const seat=pair?.sides.indexOf(p),score=pair?.scores?.at(-1);
     const tally=score?'<em aria-label="奪取ストック">'+score.taken[seat]+'</em>':'';
     return '<div data-state="'+state+'">'+pic(p.id,j)+'<span><small>'+who(p)+'</small>'+name(p)+'</span>'+tally+'</div>'
    }).join('');
    if(pair?.scores)card.title=pair.scores.map(s=>pair.sides.map((p,j)=>who(p)+' '+s.taken[j]+'奪取').join(' ／ ')+(s.winner<0?' 引き分け':'')).join('\n')
   }
  }
  for(const [i,btn] of Array.from($('cupSteps').children).entries()){
   if(i===r)btn.setAttribute('aria-current','step');else btn.removeAttribute('aria-current')
  }
  if(active?.sides[0].human||win||cup.focused!==r){
   body.scrollTop=0;focusRound(r,cup.focused!=null);cup.focused=r
  }
 }
 function addRound(players){
  const pairs=[];
  for(let i=0;i<players.length;i+=2){
   const slots=players.slice(i,i+2),sides=slots.slice();
   if(!sides[0].human&&sides[1].human)sides.reverse();
   pairs.push({sides,slots})
  }
  cup.rounds.push(pairs)
 }
 function config(pair){
  const [a,b]=pair.sides;
  return {...cup.rules,cupRound:roundTitle(current().length*2),names:pair.sides.map(who),mode:b.human?'local':'cpu',p1:a.id,p2:b.id}
 }
 function record(pair,game){
  (pair.scores??=[]).push({winner:game.winner,taken:[0,1].map(i=>game.s.stocks-Math.max(0,game.players[1-i].lives))});
 }
 function advance(){
  if(!cup)return;
  let pair=nextPair();
  if(!pair){
   const winners=current().map(p=>p.winner);
   if(winners.length===1){
    cup.champion=winners[0];paint();
    go.textContent='新しい大会';go.disabled=false;return
   }
   addRound(winners);pair=nextPair();
  }
  paint();
  if(pair.sides[0].human){
   go.textContent=pair.scores?.length?'再試合':'試合開始';go.disabled=false;return
  }
  go.disabled=true;go.textContent='CPU対戦中…';
  const game=newMatch(config(pair)),owner=cup;
  game.count=0;
  function simulate(){
   if(owner!==cup||!dialog.open)return;
   const until=performance.now()+7;
   cupSimulating=true;
   try{
    do{
     const [l,r]=game.players;
     step(game,[cpu(game,l,r,game.s.level),cpu(game,r,l,game.s.level)])
    }while(!game.over&&performance.now()<until)
   }finally{cupSimulating=false}
   if(!game.over)return setTimeout(simulate,0);
   record(pair,game);
   if(game.winner<0){paint();go.textContent='再試合';go.disabled=false;return}
   pair.winner=pair.sides[game.winner];advance()
  }
  setTimeout(simulate,0)
 }
 function entries(){
  const area=$('cupEntries'),n=+$('cupSize').value;
  $('cupHumans').max=n;
  const count=Math.min(n,Math.max(1,Math.floor(+$('cupHumans').value)||1));
  $('cupHumans').value=count;
  const before=Array.from(area.children||[],v=>v.lastChild.value);
  area.replaceChildren();
  for(let i=0;i<count;i++){
   const l=document.createElement('label'),s=document.createElement('select');
   l.textContent='参加者 '+(i+1);
   FIGHTERS.forEach((f,j)=>{if(unlockedFighter(j))s.add(new Option(f.name+' ／ '+f.type,j))});
   s.value=before[i]??String(i?0:selected);l.appendChild(s);area.appendChild(l)
  }
 }
 function setup(){
  cup=null;playing=false;board.replaceChildren();body.scrollTop=0;dialog.classList.remove('drawn');$('cupConfig').hidden=false;entries();
  label.textContent='空席はCPUが参加。ステージ・ストック・CPUレベルは対戦準備の設定を使用します。';
  go.disabled=false;go.textContent='組み合わせ抽選'
 }
 function draw(){
  const players=Array.from($('cupEntries').children,(l,i)=>({human:true,number:i+1,id:+l.lastChild.value}));
  const solo=players.length===1;
  const pool=FIGHTERS.map((_,i)=>i).filter(unlockedFighter);
  let bag=[],serial=1;
  while(players.length<+$('cupSize').value){
   if(!bag.length)bag=deal(pool,pool.length);
   players.push({number:serial++,id:bag.pop()})
  }
  cup={solo,size:players.length,depth:Math.log2(players.length),pic:drawMode.portraits(),rounds:[],previous:mode,rules:{stage:+$('stage').value,stagePool:localPool.read(),gimmicks:$('stageGimmicks').value==='on',stocks:+$('stocks').value,level:+$('difficulty').value}};
  $('cupConfig').hidden=true;dialog.classList.add('drawn');buildTree();addRound(deal(players,players.length));advance()
 }
 function leave(){
  if(playing||!dialog.open)return;
  cup=null;dialog.close();window.refreshDuel?.();
  $('cupOpen').focus({preventScroll:true});window.scrollTo(0,returnY);
  const rect=$('cupOpen').getBoundingClientRect();
  if(rect.bottom<0||rect.top>innerHeight)$('cupOpen').scrollIntoView({block:'center'})
 }
 function result(){
  if(!playing||!cup)return;
  playing=false;
  const pair=nextPair();
  if(match.over)record(pair,match);
  if(match.over&&match.winner>=0)pair.winner=pair.sides[match.winner];
  endToMenu();changeMode(cup.previous);window.refreshDuel?.();
  dialog.showModal();advance()
 }
 go.onclick=()=>{
  if(playing||!dialog.open||go.disabled)return;
  if(!cup)return draw();
  if(cup.champion)return setup();
  const pair=nextPair();if(!pair.sides[0].human)return advance();
  playing=true;dialog.close();settings=config(pair);mode=settings.mode;challengeId=null;
  safeBegin(true);
  if(scene!=='game'){playing=false;changeMode(cup.previous);window.refreshDuel?.();dialog.showModal();label.textContent='開始できませんでした。もう一度お試しください。';return}
  $('arenaName').textContent=roundTitle(current().length*2)+'　P1 '+title(pair.sides[0])+' ／ P2 '+title(pair.sides[1])
 };
 $('cupOpen').onclick=()=>{returnY=window.scrollY;setup();dialog.showModal()};
 $('cupSize').onchange=$('cupHumans').onchange=entries;
 function requestLeave(){
  if(cup&&!cup.champion&&window.brawlExitGuard){
   window.brawlExitGuard.ask({title:'大会を終了しますか？',message:'続けると現在のトーナメント表に戻ります。',resume:()=>{},exit:leave});return
  }
  leave()
 }
 $('cupClose').onclick=requestLeave;
 dialog.oncancel=e=>{e.preventDefault();requestLeave()};
 return {active:()=>playing,result}
}
export function tournament(h){
 const patch=(a,b)=>{if(!h.includes(a))throw Error('Cup hook '+a);h=h.replace(a,()=>b)};
 patch('<div id="drawSettings"', '<button type="button" class="partyEntry" id="cupOpen">トーナメント戦 <span>4・8・16人　›</span></button><div id="drawSettings"');
 patch('<dialog id="drawDialog"',`<dialog id="cupDialog" aria-labelledby="cupHeading">
 <div id="cupBody" tabindex="-1" autofocus><h2 id="cupHeading">トーナメント戦</h2>
 <div id="cupConfig"><label>大会規模<select id="cupSize"><option value="4">4人</option><option value="8">8人</option><option value="16">16人</option></select></label>
 <label>この端末で遊ぶ人数<input type="number" min="1" max="4" value="1" id="cupHumans"></label>
 <div id="cupEntries"></div></div>
 <p id="cupStatus" role="status"></p><div id="cupBoard"></div></div>
 <footer><button id="cupClose">大会を閉じる</button><button class="primary" id="cupGo"></button></footer>
 </dialog><dialog id="drawDialog"`);
 patch("if(muted||!sound||!gameUI.prefs.Se)return","if(cupSimulating||muted||!sound||!gameUI.prefs.Se)return");
 patch('const drawMode=installDraw();','var cupSimulating=false;\n'+createCup.toString()+'\nconst cupMode=createCup();\nconst drawMode=installDraw();');
 patch("$('pause').textContent=result?'結果':'再開';",`if(cupMode.active()){
  $('rematch').hidden=true;$('back').textContent='大会表へ';
  if(result&&match.winner<0)$('overlayText').textContent='引き分け・再試合'
 }
 $('pause').textContent=result?'結果':'再開';`);
 for(const id of ['back','exit'])patch("$('"+id+"').onclick=()=>", "$('"+id+"').onclick=()=>cupMode.active()?cupMode.result():");
 patch('</head>',`<style>
 body:has(#cupDialog[open]){overflow:hidden}
 #cupDialog{width:min(720px,95vw);max-height:92dvh;background:#10151e;color:#f4ecda;border:1px solid #a28a5f;overflow:hidden;padding:0}
 #cupDialog[open]{display:flex;flex-direction:column}
 #cupDialog::backdrop{background:#030509e6}
 #cupBody{overflow:auto;min-height:0;padding:14px;overscroll-behavior:contain;outline:0}
 #cupDialog h2{font-family:serif;color:#f3d69e;margin:8px 0}
 #cupDialog label{display:flex;justify-content:space-between;align-items:center;margin:8px 0}
 #cupDialog select,#cupDialog input{width:57%;min-width:0}
 #cupDialog p{font-size:14px;line-height:1.6;color:#ebd5ad}
 #cupDialog footer{display:grid;grid-template-columns:1fr 1fr;gap:8px;flex:none;padding:10px 12px;border-top:1px solid #716041;background:#10151e}
 #cupDialog.drawn #cupHeading{display:none}
 #cupDialog.drawn #cupBody{padding:10px;display:flex;flex-direction:column}
 #cupDialog.drawn #cupStatus{text-align:center;font:bold clamp(13px,3.7vw,18px)/1.6 serif;letter-spacing:.04em;color:#ffe1a2;margin:0 0 6px}
 #cupBoard{display:contents}
 #cupHero{flex:none;position:relative;overflow:hidden;border:1px solid #a98955;background:radial-gradient(ellipse at 24% 45%,#305881,transparent 53%),radial-gradient(ellipse at 78% 45%,#833b39,transparent 56%),#060c16}
 #cupHero img{display:block;object-fit:contain;margin:auto;width:100%;height:clamp(62px,14dvh,136px);filter:drop-shadow(0 4px 4px #03040a99)}
 .cupFace{display:grid;grid-template-columns:1fr auto 1fr;text-align:center;align-items:center;padding:6px 0 9px;text-shadow:0 2px 5px #000}
 .cupFace strong{font:italic bold 32px Georgia;color:#ffe2a5}
 #cupHero b,#cupHero small{display:block}
 .cupFace small{font:bold 12px system-ui;color:#9edbff}
 .cupFace div:last-child small{color:#ffc4b7}
 .cupFace b{font:700 clamp(14px,4vw,20px)/1.35 serif}
 #cupHero.champion{background:linear-gradient(105deg,#121626,#63371a)}
 #cupHero.champion:before{content:"";position:absolute;inset:0 0 0 auto;width:68%;aspect-ratio:2;margin:auto 0;background:var(--keyArt) .2% 99.8%/201% 201%;mask-image:linear-gradient(90deg,transparent,#000 65%)}
 .cupVictor{display:flex;align-items:center;position:relative;padding:18px 0;gap:2%;text-shadow:0 2px 6px black}
 #cupHero .cupVictor img{width:32%;height:clamp(94px,20dvh,166px);margin:0}
 .cupVictor strong{display:block;font:900 clamp(40px,11vw,72px)/1.15 serif;color:#ffe89e;text-shadow:0 0 22px #ffb13699,0 3px #64330a}
 .cupVictor small{font:bold 11px Georgia;letter-spacing:.21em;color:#ffe4a4}
 .cupVictor b{font:bold 13px system-ui;margin-top:8px}
 .cupVictor span{font:700 clamp(16px,4vw,24px) serif}
 #cupHero i{position:absolute;top:-10px;width:4px;height:8px;background:#f7d080;pointer-events:none;opacity:0}
 #cupHero i:nth-child(3n){background:#fff1c2;height:4px}
 #cupDialog #cupSteps{display:flex;gap:3px;flex:none;margin:9px 0}
 #cupDialog #cupSteps button{flex:1;padding:5px 0;font-size:13px;min-width:0;min-height:36px;white-space:nowrap}
 #cupDialog #cupSteps [aria-current]{color:#ffe4a3;border-color:#d8b471;background:#47341d}
 #cupDialog #cupSteps [aria-pressed=true]{box-shadow:inset 0 -3px #ffdd95}
 #cupTree{display:flex;overflow:auto;overscroll-behavior:contain;align-items:stretch;min-height:112px;position:relative;background:#080e17;padding:6px 10px;scrollbar-width:thin;scrollbar-color:#9c8152 #171e28}
 #cupTree section{display:grid;flex:1 0 136px;grid-auto-rows:1fr;min-height:max-content}
 #cupTree section+section{margin-left:24px}
 .cupNode{position:relative;min-height:86px;display:flex;align-items:center}
 #cupTree section:not(:last-child) .cupNode:after,#cupTree section+section .cupNode:before{content:"";position:absolute;width:12px;border:solid #7d715b;border-width:2px 2px 0 0;top:50%;right:-13px;height:50%;box-sizing:border-box}
 #cupTree section:not(:last-child) .cupNode:nth-child(even):after{top:0;border-width:0 2px 2px 0}
 #cupTree section+section .cupNode:before{height:0;left:-12px;right:auto}
 #cupTree section .cupNode.advanced:after,#cupTree section .cupNode.human:before{border-color:#ffda89}
 .cupBout{width:100%;border:1px solid #434856;background:#19212f;border-radius:3px;overflow:hidden}
 .cupNode.human .cupBout{border-color:#649fc7}
 .cupNode:is(.current,.champion) .cupBout{border-color:#ffdf91;box-shadow:0 0 0 1px #ffdf91,0 0 12px #ffd77642;background:#483822}
 .cupBout>div{display:flex;align-items:center;min-height:36px;font:bold 12px/1.3 system-ui;gap:4px;padding:2px 4px}
 .cupBout>div+div{border-top:1px solid #ffffff24}
 #cupTree img{height:29px;width:30px;object-fit:contain}
 .cupBout small{display:block;font:600 10px/1.3 system-ui}
 .cupBout em{margin-left:auto;font:bold 15px Georgia}
 .cupBout [data-state=human]{color:#a7e2ff}
 .cupBout [data-state=win]{color:#ffe398}
 .cupBout [data-state=out]{opacity:.62}
 .cupEmpty{justify-content:center;color:#a2acb9}
 @media(prefers-reduced-motion:no-preference){
  .human .cupFace>div,.cupVictor{animation:cupArrive .42s ease-out}
  .cupFace>div:last-child{--offset:20%}
  .cupVictor strong{animation:cupSeal .55s ease-out}
  #cupHero i{animation:cupGold 3s linear 3}
  .cupNode.current .cupBout{animation:cupLight 1.6s ease-in-out infinite alternate}
 }
 @keyframes cupArrive{from{opacity:0;transform:translateX(var(--offset,-20%))}}
 @keyframes cupSeal{from{opacity:0;transform:scale(1.6)}}
 @keyframes cupGold{0%{opacity:.9}100%{transform:translate(-20px,260px) rotate(560deg);opacity:0}}
 @keyframes cupLight{to{box-shadow:0 0 0 1px #fff1bd,0 0 16px #ffd47399}}
 @media(max-height:510px) and (orientation:landscape){
  #cupDialog.drawn #cupBody{display:grid;grid-template-columns:38% 1fr;grid-template-rows:auto 1fr;column-gap:10px}
  #cupHero{grid-area:2/1;align-self:center}
  #cupDialog #cupSteps{grid-area:1/2;margin:0 0 6px}
  #cupTree{grid-area:2/2}
  #cupDialog.drawn #cupStatus{align-self:center;font-size:13px}
  .cupFace b{font-size:13px}
  .cupVictor{padding:8px 0}
 }
 </style></head>`);
 return h
}
