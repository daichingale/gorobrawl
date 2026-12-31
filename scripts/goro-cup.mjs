function createCup(){
 const dialog=$('cupDialog'),board=$('cupBoard'),go=$('cupGo'),label=$('cupStatus');
 let cup=null,playing=false;
 const title=p=>(p.human?'参加者':'CPU')+p.number+'　'+FIGHTERS[p.id].name;
 const roundTitle=n=>n===2?'決勝':n===4?'準決勝':n===8?'準々決勝':'1回戦';
 const current=()=>cup.rounds.at(-1);
 const nextPair=()=>current().find(pair=>!pair.winner);
 function paint(){
  board.replaceChildren();
  const pic=drawMode.portraits();
  for(const round of cup.rounds){
   const section=document.createElement('section'),h=document.createElement('h3');
   h.textContent=roundTitle(round.length*2);section.appendChild(h);
   for(const pair of round){
    const row=document.createElement('div');row.className='cupPair';
    for(const [i,p] of pair.sides.entries()){
     const b=document.createElement('span');b.textContent=(pair.winner===p?'★ ':'')+title(p);
     b.dataset.state=pair.winner?(pair.winner===p?'win':'out'):p.human?'human':'cpu';
     b.innerHTML=pic(p.id,i)+b.innerHTML;
     for(const score of pair.scores||[]){
      const foe=pair.sides[1-i];
      b.innerHTML+='<small>'+pic(foe.id,1-i)+' ×'+score.taken[i]+' 奪取　'+(score.winner<0?'引分':score.winner===i?'勝利':'敗北')+'</small>'
     }
     row.appendChild(b)
    }
    section.appendChild(row)
   }
   board.prepend(section)
  }
 }
 function addRound(players){
  const pairs=[];
  for(let i=0;i<players.length;i+=2){
   const sides=players.slice(i,i+2);
   if(!sides[0].human&&sides[1].human)sides.reverse();
   pairs.push({sides})
  }
  cup.rounds.push(pairs)
 }
 function config(pair){
  const [a,b]=pair.sides;
  return {...cup.rules,mode:b.human?'local':'cpu',p1:a.id,p2:b.id}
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
    label.textContent='優勝　'+title(cup.champion);go.textContent='新しい大会';go.disabled=false;dialog.scrollTop=0;return
   }
   addRound(winners);pair=nextPair();
  }
  paint();dialog.scrollTop=0;
  const [a,b]=pair.sides;
  label.textContent=roundTitle(current().length*2)+'　'+title(a)+' vs '+title(b);
  go.textContent='試合開始';go.disabled=false;
  if(a.human)return;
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
   if(game.winner<0){paint();label.textContent+='　引き分け';go.textContent='再試合';go.disabled=false;return}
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
  cup=null;playing=false;board.replaceChildren();$('cupConfig').hidden=false;entries();
  label.textContent='空席はCPUが参加。ステージ・ストック・CPUレベルは対戦準備の設定を使用します。';
  go.disabled=false;go.textContent='組み合わせ抽選';dialog.scrollTop=0
 }
 function draw(){
  const players=Array.from($('cupEntries').children,(l,i)=>({human:true,number:i+1,id:+l.lastChild.value}));
  const pool=FIGHTERS.map((_,i)=>i).filter(unlockedFighter);
  let bag=[],serial=1;
  while(players.length<+$('cupSize').value){
   if(!bag.length)bag=deal(pool,pool.length);
   players.push({number:serial++,id:bag.pop()})
  }
  cup={rounds:[],previous:mode,rules:{stage:+$('stage').value,stagePool:localPool.read(),gimmicks:$('stageGimmicks').value==='on',stocks:+$('stocks').value,level:+$('difficulty').value}};
  $('cupConfig').hidden=true;addRound(deal(players,players.length));advance()
 }
 function leave(){
  if(playing)return;
  cup=null;dialog.close()
 }
 function result(){
  const pair=nextPair();
  if(match.over)record(pair,match);
  if(match.over&&match.winner>=0)pair.winner=pair.sides[match.winner];
  playing=false;endToMenu();changeMode(cup.previous);dialog.showModal();advance()
 }
 go.onclick=()=>{
  if(!cup)return draw();
  if(cup.champion)return setup();
  const pair=nextPair();if(!pair.sides[0].human)return advance();
  playing=true;dialog.close();settings=config(pair);mode=settings.mode;challengeId=null;
  safeBegin(true);
  $('arenaName').textContent=roundTitle(current().length*2)+'　P1 '+title(pair.sides[0])+' ／ P2 '+title(pair.sides[1])
 };
 $('cupOpen').onclick=()=>{setup();dialog.showModal()};
 $('cupSize').onchange=$('cupHumans').onchange=entries;
 $('cupClose').onclick=leave;
 dialog.oncancel=()=>{cup=null};
 return {active:()=>playing,result}
}
export function tournament(h){
 const patch=(a,b)=>{if(!h.includes(a))throw Error('Cup hook '+a);h=h.replace(a,()=>b)};
 patch('<div id="drawSettings"', '<button type="button" class="partyEntry" id="cupOpen">トーナメント戦 <span>4・8・16人　›</span></button><div id="drawSettings"');
 patch('<dialog id="drawDialog"',`<dialog id="cupDialog" aria-labelledby="cupHeading">
 <h2 id="cupHeading">トーナメント戦</h2>
 <div id="cupConfig"><label>大会規模<select id="cupSize"><option value="4">4人</option><option value="8">8人</option><option value="16">16人</option></select></label>
 <label>この端末で遊ぶ人数<input type="number" min="1" max="4" value="1" id="cupHumans"></label>
 <div id="cupEntries"></div></div>
 <p id="cupStatus" role="status"></p><div id="cupBoard"></div>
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
 #cupDialog{width:min(540px,94vw);max-height:90dvh;background:#10151e;color:#f4ecda;border:1px solid #a28a5f;overflow:auto;padding:16px}
 #cupDialog::backdrop{background:#030509e6}#cupDialog h2,#cupDialog h3{font-family:serif;color:#f3d69e;margin:8px 0}
 #cupDialog label{display:flex;justify-content:space-between;align-items:center;margin:8px 0}
 #cupDialog select,#cupDialog input{width:57%;min-width:0}#cupDialog p{font-size:14px;line-height:1.6;color:#ebd5ad}
 #cupDialog footer,.cupPair{display:grid;grid-template-columns:1fr 1fr;gap:6px}
 #cupDialog footer{position:sticky;bottom:0;background:#10151e;padding:8px 0}
 .cupPair span{font-size:13px;padding:9px 4px;border-bottom:1px solid #423b32}
 .cupPair [data-state=human]{color:#a2d9fa}.cupPair [data-state=win]{color:#ffdf87}.cupPair [data-state=out]{opacity:.5}
 </style></head>`);
 return h
}
