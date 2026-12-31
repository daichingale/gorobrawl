// Keep a short sequence of render poses, not a second simulation. Network
// snapshots can skip ticks, so replay using their actual frame numbers.
function finalBurst(){
 let clip=null,screen=null,raf=0;
 const quiet=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)');
 function reset(){
  clip=null;
  if(raf)cancelAnimationFrame(raf);
  raf=0;screen?.remove();screen=null;
  $('arena').classList.remove('finishing')
 }
 const copy=p=>({...p});
 const pose=p=>({...p,attack:p.attack&&copy(p.attack),companion:p.companion&&copy(p.companion),twin:p.twin&&pose(p.twin)});
 function sample(m,c){
  if(!c.canvas||c.canvas!==$('battle')||m.over||m.count||m.course||m.s.mode==='training'||quiet?.matches)return;
  if(m.rule&&m.rule!=='stock'&&m.rule!=='team')return;
  const hit=m.lastHitInfo;
  if(clip){
   const v=m.players[clip.seat];
   if(m.frame<clip.at||m.frame-clip.at>104||!v||v.lives!==1||v.ledge||(!v.stun&&v.ground))clip=null
  }
  if(hit&&hit.frame!==clip?.at&&m.frame-hit.frame<=9){
   const victim=m.players[hit.target];
   if(victim?.lives===1&&!victim.dead&&victim.hitFlash>0&&victim.stun>0&&m.players[hit.attacker]){
    clip={seat:victim.i,type:victim.type,at:hit.frame,attacker:hit.attacker,frames:[]}
   }
  }
  if(!clip)return;
  const list=clip.frames,v=m.players[clip.seat],k=W/(m.stage.width||W);
  if(list.length>=26||list.length&&m.frame-list[list.length-1].frame<2)return;
  if(v.x*k<0||v.x*k>W||(v.y-25)*k<0||(v.y-25)*k>H)return;
  list.push({...m,players:m.players.map(pose),particles:m.particles.map(copy),bolts:m.bolts.map(copy),
   stage:{...m.stage,platforms:m.stage.platforms.map(copy)},traps:m.traps.map(copy),stageMobs:m.stageMobs?.map(copy)})
 }
 function blend(a,b,t){
  if(!b)return a;
  const out={...a,x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
  if(a.twin&&b.twin)out.twin=blend(a.twin,b.twin,t);
  return out
 }
 function play(m){
  const seq=clip;clip=null;
  if(!seq?.frames.length||!m.over||m.left<=0||m.frame<seq.at||m.frame-seq.at>104||quiet?.matches)return;
  const p=m.players[seq.seat];
  if(p?.type!==seq.type||p.lives!==0||m.course||m.draft?.pending)return;
  const frames=seq.frames,first=frames[0],last=frames[frames.length-1];
  const arena=$('arena'),canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;canvas.id='lastBurst';canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');if(!ctx)return;
  screen=canvas;arena.appendChild(canvas);arena.classList.add('finishing');
  const start=performance.now();
  let index=0;
  function replay(now){
   if(screen!==canvas)return;
   const t=Math.max(0,(now-start)/1500);
   if(t>=1||scene!=='game'||quiet?.matches||!$('overlay').classList.contains('show')){reset();return}
   const progress=Math.min(1,Math.max(0,(t-.09)/.83));
   const frame=first.frame+(last.frame-first.frame)*progress;
   while(index+1<frames.length&&frames[index+1].frame<=frame)index++;
   const a=frames[index],b=frames[index+1]||a,r=(frame-a.frame)/Math.max(1,b.frame-a.frame);
   const players=a.players.map((v,i)=>blend(v,b.players[i],r));
   const target=players[seq.seat],source=players[seq.attacker],k=W/(a.stage.width||W);
   const u=1-(1-t)**3,z=1+1.5*u;
   const x=(target.x+clamp((source.x-target.x)*.43,-74,74)*(1-progress))*k;
   const y=(target.y-30+clamp((source.y-target.y)*.42,-46,46)*(1-progress))*k;
   const pan=(size,focus)=>clamp(size/2-focus*z,size*(1-z),0);
   try{
    ctx.save();ctx.translate(pan(W,x),pan(H,y));ctx.scale(z,z);
    draw({...a,players,frame:Math.round(frame),eventTimer:0},ctx,true);
    ctx.restore();
    const bar=43*u;
    ctx.fillStyle='#08090e';ctx.fillRect(0,0,W,bar);ctx.fillRect(0,H-bar,W,bar);
    ctx.fillStyle='#ffdc92';ctx.fillRect(0,bar,W,1);ctx.fillRect(0,H-bar,W,1);
    ctx.textAlign='center';ctx.font='bold 20px Georgia';ctx.fillText('✦   F I N I S H   ✦',W/2,H+29-bar);
    raf=requestAnimationFrame(replay)
   }catch(error){reset();console.error(error)}
  }
  raf=requestAnimationFrame(replay)
 }
 return {sample,play,reset}
}

function victoryPortraits(m){
 const box=$('victoryArt');
 box.textContent='';
 const winners=m.players.filter(p=>(m.rule==='team'?p.team:p.i)===m.winner);
 if(m.winner<0||m.course||m.squad||m.draft?.round||!winners.length){box.hidden=true;return}
 box.hidden=false;
 for(const [i,p] of winners.entries()){
  const canvas=document.createElement('canvas');
  canvas.width=300;canvas.height=240;canvas.outfit=p.outfit??m.s.outfits?.[p.i]?.[p.type]??0;
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label',brawlDisplayName(p.f));
  box.appendChild(canvas);
  const ctx=canvas.getContext('2d');
  if(ctx)arenaPortrait(ctx,p.type,canvas.width,canvas.height,i===0?1:-1)
 }
}

// Player names are remote data. Keep them as text and separate from the fighter.
function duelScore(m){
 const stats=$('resultStats'),title=$('overlayTitle');
 const person=mode==='online'&&m.s.names?.[m.winner];
 if(m.rule==='team'){
  title.textContent=m.winner<0?'DRAW':(m.winner?'紅組':'蒼組')+' WIN!';
  $('overlayText').textContent=[0,1].map(t=>(t?'紅組':'蒼組')+'　残り '+m.players.filter(p=>p.team===t).reduce((n,p)=>n+p.lives,0)+'機').join('　／　')
 }else if(person&&title.textContent.startsWith(person+' / ')){
  title.textContent=title.textContent.slice(person.length+3);
  const player=document.createElement('small');
  player.textContent=person;
  title.prepend(player)
 }
 const table=document.createElement('table');
 table.className='duelScore';
 function row(values,side){
  const tr=document.createElement('tr');
  if(side!==undefined){
   const p=m.players[side];
   if(m.rule==='team')tr.dataset.side=String(p.team);
   if((m.rule==='team'?p.team:side)===m.winner)tr.className='victor'
  }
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
 for(const p of m.players)row([(m.rule==='team'?(p.team?'紅 ':'蒼 '):'')+'P'+(p.i+1)+'　'+brawlDisplayName(p.f),p.stats.ko,Math.round(p.stats.damage)+'%',p.stats.maxCombo],p.i);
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
 const capture=' royalEffects(m,c,camera,cameraY);';
 if(!html.includes(capture))throw Error('Missing final hit capture hook');
 return html.replace(stats,'duelScore(match)')
  .replace('<h2 id="overlayTitle">','<div id="victoryArt" hidden></div><h2 id="overlayTitle">')
  .replace(capture,capture+'if(scene==="game"&&m===match)finishCamera.sample(m,c);')
  .replace('function resetResult(){','function resetResult(){finishCamera.reset();')
  .replace("if(result)resultShown=true;","if(result){resultShown=true;victoryPortraits(match);finishCamera.play(match)}else $('victoryArt').hidden=true;")
  .replace(label,"duelLabel($('n'+i),i?(mode==='cpu'?'CPU':mode==='training'?'DUMMY':'P2'):'P1',mode==='online'&&match.s.names?.[i],brawlDisplayName(p.f));")
  .replace('function showOverlay(result){',()=>[finalBurst,victoryPortraits,duelLabel,duelScore].join('\n')+'\nconst finishCamera=finalBurst();\nfunction showOverlay(result){')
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
.duelScore tr[data-side] th{color:white;box-shadow:inset 3px 0 var(--team-edge);padding-left:7px;background:linear-gradient(90deg,var(--team-band),transparent)}
.duelScore tr+tr{border-top:1px solid #ae956957}
.duelScore tr:last-child{border-bottom:1px solid #ae956957}
.duelScore .victor{color:#ffe4ab;background:linear-gradient(90deg,#d9ad521c,transparent);font-weight:700}
#game #overlay[data-result=true]:has(.duelScore) .actions button{min-height:42px;padding:8px 19px}
#game .hud .player>div:nth-child(2){min-width:0}
#game .hud .name span+span:before{content:' / '}
#game .hud .name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:760px) and (orientation:portrait), (max-width:760px) and (min-height:551px){
 /* The result determines its own height. The gameplay canvas stays 16:9 during play. */
 #game #arena:not(.finishing):has(#overlay.show[data-result=true] .duelScore){aspect-ratio:auto;touch-action:pan-y}
 #game #arena:not(.finishing):has(#overlay.show[data-result=true] .duelScore)>#battle{position:absolute;inset:0;object-fit:cover}
 #game #arena:not(.finishing) #overlay.show[data-result=true]:has(.duelScore){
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
#game #arena.finishing{aspect-ratio:16/9;isolation:isolate;overflow:hidden}
#game #arena.finishing #overlay.show{position:absolute;inset:0;visibility:hidden;pointer-events:none}
#game #arena #lastBurst{position:absolute;inset:0;z-index:12;pointer-events:none;transform-origin:center}
#game #arena.finishing:after{content:'';position:absolute;inset:0;z-index:13;pointer-events:none;background:radial-gradient(ellipse,transparent 42%,#08040da6 99%);box-shadow:inset 0 0 26px #ffd47955}
#game #victoryArt[hidden]{display:none!important}
#game #victoryArt{
 display:flex;flex:none;align-items:center;justify-content:center;position:relative;max-width:100%;
 height:clamp(80px,min(26cqi,19dvh),188px);margin-bottom:-5px;gap:4px;pointer-events:none;
 background:radial-gradient(ellipse,#c6944b26,transparent 70%)
}
#game #victoryArt:after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,#eac485aa,transparent)}
#game #victoryArt canvas{width:auto;height:100%;min-width:0;object-fit:contain;filter:drop-shadow(0 3px 4px #0009)}
#game #overlay:not([data-result=true]) #victoryArt{display:none}
#game #overlay[data-result=true]:has(.duelScore) .actions{flex-shrink:0}
@media (orientation:landscape) and (max-height:550px), (min-width:761px) and (max-width:970px){
 #game #arena #overlay.show[data-result=true]:has(.duelScore):has(#victoryArt:not([hidden])){
  display:grid;grid-template-columns:minmax(0,30%) minmax(0,1fr);grid-template-rows:auto auto auto auto;
  align-content:center;justify-items:center;column-gap:2%;row-gap:clamp(3px,1.6dvh,9px);padding-inline:3%
 }
 #game #victoryArt{grid-row:1/5;width:100%;height:auto;max-height:90%;flex-wrap:wrap;gap:0}
 #game #victoryArt canvas{width:100%;height:auto;max-height:36dvh}
 #game #victoryArt:has(canvas:nth-child(2)) canvas{width:74%;max-height:27dvh}
 #game #victoryArt:has(canvas:nth-child(3)) canvas{width:50%}
 #game #overlay[data-result=true] #overlayTitle{font-size:clamp(16px,min(4.4cqi,6.8dvh),32px)}
 #game .duelScore{font-size:clamp(10px,2.35cqi,15px)}
}
@media(max-width:420px){
 #game #arena:not(.finishing) #overlay.show[data-result=true]:has(.duelScore){padding-block:14px;gap:11px}
 #game #victoryArt{height:clamp(86px,27vw,110px)}
 #game #overlay:has(.duelScore tr:nth-child(4)) .duelScore{font-size:clamp(10px,3.25cqi,13px)}
}
`;
