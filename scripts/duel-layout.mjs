// Keep a short sequence of render poses, not a second simulation. Network
// snapshots can skip ticks, so replay using their actual frame numbers.
function finalBurst(){
 let clip=null,buffer=null,raf=0,session=0;
 const quiet=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)');
 function reset(){
  clip=null;
  if(raf)cancelAnimationFrame(raf);
  raf=0;session++;
  if(buffer){buffer.remove();buffer.width=0;buffer=null}
  $('finishSkip').onclick=null;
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
  if(!buffer){
   buffer=document.createElement('canvas');buffer.width=W;buffer.height=H;
   buffer.id='lastBurst';buffer.setAttribute('aria-hidden','true')
  }
  const arena=$('arena'),canvas=buffer;
  const ctx=canvas.getContext('2d');if(!ctx||ctx.isContextLost?.())return;
  ctx.reset?.();ctx.clearRect(0,0,W,H);
  const current=++session;arena.appendChild(canvas);arena.classList.add('finishing');
  $('finishSkip').onclick=reset;
  const start=performance.now();
  let index=0;
  function replay(now){
   if(current!==session)return;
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
    // Pick up the angle of the gold cut from the opening card. Keep the
    // centre visible through the hit, then sweep out to reveal the result.
    if(t<.32&&$('victoryArt').dataset.sparks!=='false'){
     ctx.save();ctx.translate(W/2,H/2);
     ctx.globalAlpha=.85*(1-t/.32);ctx.strokeStyle='#ffe699';
     for(let i=0;i<24;i++){
      ctx.rotate(Math.PI/12);ctx.lineWidth=2+i%4;
      const from=143+t*680+(i*27)%76;
      ctx.beginPath();ctx.moveTo(from,0);ctx.lineTo(from+52+i%3*60,0);ctx.stroke()
     }
     ctx.restore()
    }
    if(t>.81){
     ctx.save();ctx.translate(((t-.81)/.19)*1.55*W-.3*W,0);ctx.transform(1,0,-.22,1,0,0);
     const g=ctx.createLinearGradient(-170,0,170,0);
     g.addColorStop(0,'#edbb6500');g.addColorStop(.5,'#ffdf9755');g.addColorStop(1,'#edbb6500');
     ctx.fillStyle=g;ctx.fillRect(-170,0,340,H);ctx.fillStyle='#fff4bdcc';ctx.fillRect(0,0,3,H);ctx.restore()
    }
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
 box.dataset.sparks=String(typeof gameUI==='undefined'||gameUI.prefs.Particles!==false);
 const previous=Array.from(box.children||[]);
 box.textContent='';
 const winners=m.players.filter(p=>(m.rule==='team'?p.team:p.i)===m.winner);
 if(m.winner<0||m.course||m.squad||m.draft?.round||!winners.length){box.hidden=true;return}
 box.hidden=false;
 for(const [i,p] of winners.entries()){
  const canvas=previous[i]||document.createElement('canvas');
  if(!previous[i]){canvas.width=300;canvas.height=240}
  canvas.outfit=p.outfit??m.s.outfits?.[p.i]?.[p.type]??0;
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label',brawlDisplayName(p.f));
  box.appendChild(canvas);
  const ctx=canvas.getContext('2d');
  if(ctx){
   ctx.clearRect(0,0,canvas.width,canvas.height);
   arenaPortrait(ctx,p.type,canvas.width,canvas.height,i===0?1:-1)
  }
 }
}

// Player names are remote data. Keep them as text and separate from the fighter.
function duelScore(m){
 const stats=$('resultStats'),title=$('overlayTitle');
 const person=mode==='online'&&m.s.names?.[m.winner];
 if(m.rule==='team'){
  title.textContent=m.hunt?m.reason:m.winner<0?'DRAW':(m.winner?'紅組':'蒼組')+' WIN!';
  $('overlayText').textContent=[0,1].map(t=>(m.hunt?(t?'魔獣':'狩猟隊'):t?'紅組':'蒼組')+'　残り '+m.players.filter(p=>p.team===t).reduce((n,p)=>n+p.lives,0)+'機').join('　／　')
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
 for(const p of m.players)row([(m.hunt?(p.team?'獣 ':'狩 '):m.rule==='team'?(p.team?'紅 ':'蒼 '):'')+'P'+(p.i+1)+'　'+brawlDisplayName(p.f),p.stats.ko,Math.round(p.stats.damage)+'%',p.stats.maxCombo],p.i);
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
 // Interactive result controls need their native compatibility click on
 // touchscreens. Keep the gameplay pointer guard on the field and pads.
 return html.replace(stats,'duelScore(match)')
  .replace("function gameSurface(e){return scene==='game'&&", "function gameSurface(e){return scene==='game'&&!e.target?.closest?.('#finishSkip,#overlay button')&&")
  .replace('<div id="overlay" class="overlay">','<button id="finishSkip" type="button" aria-label="フィニッシュ演出をスキップ">スキップ　»</button><div id="overlay" class="overlay">')
  .replace('<h2 id="overlayTitle">','<div id="victoryArt" hidden></div><h2 id="overlayTitle">')
  .replace(capture,capture+'if(scene==="game"&&m===match)finishCamera.sample(m,c);')
  .replace('function resetResult(){',"function resetResult(){finishCamera.reset();$('overlay').classList.remove('show');$('victoryArt').hidden=true;" )
  .replace("if(result)resultShown=true;","if(result){resultShown=true;victoryPortraits(match);finishCamera.play(match)}else $('victoryArt').hidden=true;")
  .replace(label,"duelLabel($('n'+i),i?(mode==='cpu'?'CPU':mode==='training'?'DUMMY':'P2'):'P1',mode==='online'&&match.s.names?.[i],brawlDisplayName(p.f));")
  .replace('function showOverlay(result){',()=>[finalBurst,victoryPortraits,duelLabel,duelScore].join('\n')+'\nconst finishCamera=finalBurst();\nfunction showOverlay(result){')
  .replace('</head>',()=>'<style>'+styles+'</style></head>')
}

// A single vector ornament scales with the portrait on either layout.
const branch=`<path d="M-22 55Q-109 42 -81 -38" fill="none" stroke="#cf9a4e" stroke-width="1.6"/>
 <path d="M-80 -27Q-88 -44 -70 -55Q-69 -38 -80 -27
 M-84 -10Q-101 -15 -95 -37Q-83 -28 -84 -10 M-83 -7Q-81 -29 -66 -32Q-68 -14 -83 -7
 M-80 11Q-102 4 -102 -15Q-84 -5 -80 11 M-78 10Q-80 -11 -64 -14Q-65 3 -78 10
 M-67 30Q-91 28 -99 9Q-77 14 -67 30 M-65 28Q-77 16 -64 4Q-57 13 -65 28
 M-47 45Q-70 50 -86 36Q-68 31 -47 45 M-48 42Q-62 34 -56 21Q-43 24 -48 42
 M-22 56Q-42 66 -61 53Q-43 48 -22 56 M-26 52Q-44 49 -38 33Q-22 37 -26 52Z"/>`;
const laurels=encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-124 -74 248 148">
 <linearGradient id="gold" x2="0" y2="1"><stop stop-color="#ffe5a1"/><stop offset=".35" stop-color="#b77632"/><stop offset=".56" stop-color="#ffedbe"/><stop offset="1" stop-color="#be7c2b"/></linearGradient>
 <g fill="url(#gold)">${branch}<g transform="scale(-1 1)">${branch}</g>
 <path d="M0 -74L6 -63L28 -61L6 -59L0 -48L-6 -59L-28 -61L-6 -63ZM0 44L6 54L20 56L6 58L0 68L-6 58L-20 56L-6 54Z"/></g>
 <g stroke="#f7da8a" fill="none" opacity=".65"><circle r="61"/><circle r="57" stroke-dasharray="1 5"/>
 <path d="M-124 0h20m208 0h20"/></g></svg>`);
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

#game #finishSkip{display:none}
#game #arena.finishing #finishSkip{
 display:block;position:absolute;top:5px;right:6px;z-index:15;min-height:38px;padding:5px 12px;
 font:600 12px system-ui;background:#060b15b8;border:1px solid #eacc8759;color:#ffe5a7;touch-action:manipulation
}
#game #arena:not(.finishing) #overlay.show[data-result=true]:has(#victoryArt:not([hidden])){
 isolation:isolate;
 background:radial-gradient(ellipse at var(--podium,50% 22%),#86512952,transparent 55%),
 linear-gradient(165deg,#161620ec,#0b101bf7 70%,#132131ee);
 box-shadow:inset 0 0 0 1px #d6b573,inset 0 0 32px #0009
}
#game #victoryArt{isolation:isolate}
#game #victoryArt::before{
 content:'';position:absolute;inset:-11% auto;left:50%;translate:-50% 0;width:min(96cqi,226%);
 z-index:-1;pointer-events:none;
 background:url("data:image/svg+xml,${laurels}") center/contain no-repeat,
 radial-gradient(ellipse closest-side,#f8b13c66,#dfa03920 65%,transparent)
}
#game #victoryArt:has(canvas:nth-child(2))::before{width:min(95cqi,132%)}
@media(orientation:landscape) and (max-height:550px), (min-width:761px) and (max-width:970px){
 #game #overlay[data-result=true]:has(.duelScore){--podium:17% 50%}
 #game #overlay #victoryArt::before{width:111%;inset-block:0}
 #game #overlay #victoryArt:has(canvas:nth-child(2))::before{width:111%}
}
#game #overlay.show[data-result=true]:has(#victoryArt:not([hidden])) #overlayTitle{
 color:#ffecb5;text-shadow:0 2px 1px #633d18,0 0 19px #ffb32c5c
}
#game #overlay.show[data-result=true]:has(.duelScore){overflow:clip}
#game .duelScore tr.victor{box-shadow:inset 3px 0 #f8cc78;background:linear-gradient(90deg,#d1964430,#b78a3912)}
@media(prefers-reduced-motion:no-preference){
 #game #arena:not(.finishing) #overlay.show[data-result=true] #victoryArt canvas{animation:championIn .48s cubic-bezier(.2,.85,.23,1)}
 @keyframes championIn{0%{scale:1.4;opacity:.12;translate:0 -8px}52%{scale:.93;opacity:1}78%{scale:1.05}100%{scale:1;translate:0 0}}
 #game #arena:not(.finishing) #overlay.show[data-result=true] #victoryArt::before{animation:laurelOpen .52s ease-out}
 @keyframes laurelOpen{from{scale:.42;opacity:.12;rotate:-12deg}65%{scale:1.09}to{scale:1;opacity:1;rotate:0deg}}
 #game #arena:not(.finishing) #overlay.show[data-result=true] #overlayTitle{animation:victoryStamp .36s ease-out}
 @keyframes victoryStamp{from{opacity:.5;scale:.82;translate:0 8px}68%{scale:1.05}to{scale:1;opacity:1;translate:0 0}}
 #game #arena:not(.finishing) #overlay.show[data-result=true]:has(#victoryArt:not([hidden]))::before,
 #game #arena:not(.finishing) #overlay.show[data-result=true]:has(#victoryArt[data-sparks=true]:not([hidden]))::after{
  content:'';position:absolute;inset:0;pointer-events:none;z-index:-1;opacity:0;
  background:repeating-conic-gradient(from -10deg at var(--podium,50% 22%),#ffd68738 0deg,transparent 3deg 16deg,#e7a54920 18deg,transparent 23deg 29deg);
  mask-image:radial-gradient(ellipse at var(--podium,50% 22%),#000 10%,transparent 70%);
  animation:victoryRays .8s ease-out
 }
 #game #arena:not(.finishing) #overlay.show[data-result=true]:has(#victoryArt[data-sparks=true]:not([hidden]))::after{
  background:radial-gradient(ellipse 2px 4px at 9% 30%,#ffd377 70%,transparent),
   radial-gradient(circle 2px at 37% 15%,#ffefad 65%,transparent),radial-gradient(ellipse 2px 5px at 78% 51%,#eab668 65%,transparent),
   radial-gradient(circle 1px at 60% 81%,white 80%,transparent);
  background-size:157px 137px;mask-image:radial-gradient(ellipse at var(--podium,50% 22%),black 10%,transparent 70%);
  animation:victoryEmbers 1.1s ease-out
 }
 @keyframes victoryRays{0%{opacity:.1}20%{opacity:1}100%{opacity:0}}
 @keyframes victoryEmbers{from{opacity:0;translate:0 0}28%{opacity:1}to{opacity:0;translate:0 -20%}}
}
`;
