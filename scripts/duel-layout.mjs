// Player names are remote data. Keep them as text and separate from the fighter.
function duelScore(m){
 const stats=$('resultStats'),title=$('overlayTitle');
 const person=mode==='online'&&m.s.names?.[m.winner];
 if(person&&title.textContent.startsWith(person+' / ')){
  title.textContent=title.textContent.slice(person.length+3);
  const player=document.createElement('small');
  player.textContent=person;
  title.prepend(player)
 }
 const table=document.createElement('table');
 table.className='duelScore';
 function row(values,side){
  const tr=document.createElement('tr');
  if(side===m.winner)tr.className='victor';
  values.forEach((value,col)=>{
   const cell=document.createElement(side===undefined||col===0?'th':'td');
   if(side===undefined)cell.scope='col';
   else if(col===0)cell.scope='row';
   cell.textContent=value;
   tr.appendChild(cell)
  });
  table.appendChild(tr)
 }
 row(['ファイター','撃墜','与ダメージ','最大HIT']);
 for(const p of m.players)row(['P'+(p.i+1)+'　'+brawlDisplayName(p.f),p.stats.ko,Math.round(p.stats.damage)+'%',p.stats.maxCombo],p.i);
 stats.textContent='';
 stats.appendChild(table)
}

// Only change the DOM when the fighter or player changes, not on every frame.
function duelLabel(el,side,name,fighter){
 const player=name?side+' '+name:side;
 if(el.dataset.player===player&&el.dataset.hero===fighter)return;
 el.dataset.player=player;el.dataset.hero=fighter;
 el.textContent='';
 for(const text of [player,fighter]){
  const span=document.createElement('span');
  span.textContent=text;
  el.appendChild(span)
 }
}

export function duelLayout(html){
 const stats=/\$\('resultStats'\)\.textContent=match\.players\.map\(p=>[^;]*?\.join\('　｜　'\)/;
 const label=/\$\('n'\+i\)\.textContent=mode==='online'[^;]+;/;
 if(!stats.test(html)||!label.test(html))throw Error('Missing duel results or player labels');
 return html.replace(stats,'duelScore(match)')
  .replace(label,"duelLabel($('n'+i),i?(mode==='cpu'?'CPU':mode==='training'?'DUMMY':'P2'):'P1',mode==='online'&&match.s.names?.[i],brawlDisplayName(p.f));")
  .replace('function showOverlay(result){',()=>duelLabel.toString()+'\n'+duelScore.toString()+'\nfunction showOverlay(result){')
  .replace('</head>',()=>'<style>'+styles+'</style></head>')
}

const styles=`
#game #overlay[data-result=true]:has(.duelScore){
 gap:clamp(8px,2.1vh,22px);padding:12px;container-type:inline-size;
 -webkit-text-size-adjust:100%;text-size-adjust:100%
}
#game #overlay[data-result=true]:has(.duelScore) #overlayTitle{
 font-size:clamp(18px,min(6.6cqi,8dvh),56px);line-height:1.22;letter-spacing:.025em;
 font-style:normal;max-width:100%;text-wrap:balance;overflow-wrap:anywhere
}
#game #overlayTitle small{
 display:block;margin-bottom:5px;font:600 clamp(13px,3.8cqi,20px)/1.3 var(--match-font);letter-spacing:.05em;color:#fff6dc
}
#game #overlay[data-result=true]:has(.duelScore) #overlayText{font-size:clamp(12px,3.6cqi,16px);line-height:1.35}
#game #resultStats:has(.duelScore){width:min(100%,580px);max-width:100%}
#game .duelScore{
 width:100%;border-collapse:collapse;font-size:clamp(11px,3.55cqi,16px);line-height:1.35;
 font-variant-numeric:tabular-nums;color:#e4e8f1
}
.duelScore :is(th,td){padding:clamp(6px,1.1dvh,12px) 2px;text-align:right;white-space:nowrap}
.duelScore th:first-child{text-align:left}
.duelScore th[scope=col]{font-size:.89em;color:#c8b996;font-weight:500}
.duelScore tr+tr{border-top:1px solid #ae956957}
.duelScore tr:last-child{border-bottom:1px solid #ae956957}
.duelScore .victor{color:#ffe4ab;background:linear-gradient(90deg,#d9ad521c,transparent);font-weight:700}
#game #overlay[data-result=true]:has(.duelScore) .actions button{min-height:42px;padding:8px 19px}
#game .hud .player>div:nth-child(2){min-width:0}
#game .hud .name span+span:before{content:' / '}
#game .hud .name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:760px) and (orientation:portrait), (max-width:760px) and (min-height:551px){
 /* The result determines its own height. The gameplay canvas stays 16:9 during play. */
 #game #arena:has(#overlay.show[data-result=true] .duelScore){aspect-ratio:auto;touch-action:pan-y}
 #game #arena:has(#overlay.show[data-result=true] .duelScore)>#battle{position:absolute;inset:0;object-fit:cover}
 #game #arena #overlay.show[data-result=true]:has(.duelScore){
  position:relative;min-height:clamp(286px,53dvh,420px);padding:20px clamp(9px,3vw,20px);gap:clamp(10px,2.4dvh,18px)
 }
 #game:has(#overlay.show[data-result=true] .duelScore)>.touch{display:none}
 #game .hud .player{gap:4px;padding-inline:4px}
 #game .hud .player>div:nth-child(2){flex:1}
 #game .hud .player .name{max-width:none;line-height:1.3}
 #game .hud .name span{display:block;overflow:hidden;text-overflow:ellipsis}
 #game .hud .name span+span:before{content:none}
 #game .hud .name span+span{white-space:normal;overflow-wrap:anywhere;text-wrap:balance}
 #game .hud .stock{overflow-wrap:anywhere}
 #game .hud .player{align-self:stretch}
 #game .hud .percent{font-size:clamp(18px,6.2vw,27px)}
}
@media(orientation:landscape) and (max-height:550px){
 #game #overlay.show[data-result=true]:has(.duelScore){gap:clamp(4px,1.7dvh,10px);padding:6px 12px}
 #game #overlay[data-result=true]:has(.duelScore) #overlayTitle{font-size:clamp(18px,7.4dvh,38px)}
 #game #overlayTitle small{font-size:clamp(11px,3.6dvh,17px);margin-bottom:2px}
 #game #overlay[data-result=true]:has(.duelScore) #overlayText{font-size:clamp(11px,3.6dvh,14px)}
 #game .duelScore{font-size:clamp(11px,3.65dvh,15px)}
 #game .duelScore :is(th,td){padding-block:clamp(2px,1dvh,6px)}
 #game #overlay[data-result=true]:has(.duelScore) .actions button{min-height:34px;padding-block:6px}
}
`;
