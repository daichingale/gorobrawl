function gallery(){
 if(!document.querySelector||!$('standings')?.replaceChildren)return;
 let focus=0,last=0;
 function standings(){
  const r=roomState;if(!r?.members)return;
  const players=r.members.filter(p=>!p.bot).sort((a,b)=>b.wins-a.wins||b.streak-a.streak||a.label.localeCompare(b.label));
  const me=players.find(p=>p.id===onlineId);
  const duel=p=>me?.duels?.find(row=>row[0]===p.id);
  const rivals=players.filter(p=>duel(p)).sort((a,b)=>duel(b)[1]+duel(b)[2]-duel(a)[1]-duel(a)[2]);
  const rival=rivals[0],record=rival&&duel(rival);
  const banner=record?'宿敵　'+rival.label+'　'+record[1]+'勝 '+record[2]+'敗':'部屋の順位 ・ 対戦成績';
  const board=$('standings'),signature=JSON.stringify([onlineId,players.map(p=>[p.id,p.label,p.wins,p.streak,duel(p)])]);
  if(board.signature===signature)return;
  board.signature=signature;
  $('rivalBanner').textContent=banner;
  const lines=[['順位','名前','勝利','連勝','自分の対戦成績'],...players.map((p,i)=>{
   const pair=duel(p);
   return [i+1,(p===me?'● ':p===rival?'⚔ ':'')+p.label,p.wins||0,p.streak||0,pair?pair[1]+'勝 '+pair[2]+'敗':'—']
  })];
  board.replaceChildren(...lines.map((line,i)=>{
   const tr=document.createElement('tr');
   for(const v of line){const cell=document.createElement(i?'td':'th');cell.textContent=v;tr.appendChild(cell)}
   return tr
  }))
 }
 const badge=$('focusWatch');
 function update(m,force=false){
  const visible=mode==='online'&&onlineSeat<0&&scene==='game'&&!m.over&&!roomPractice;
  badge.hidden=!visible;if(!visible)return;
  const now=performance.now();if(!force&&now-last<200)return;last=now;
  focus%=m.players.length;
  const p=m.players[focus],stats=p.stats||{};
  badge.textContent='P'+(focus+1)+' '+(m.s.names?.[focus]||p.f.name)+'　撃墜 '+(stats.ko||0)+'　最大 '+(stats.maxCombo||0)+' HIT　›';
  badge.title='タップで注目選手を切替';
 }
 badge.onclick=()=>{focus++;update(match,true)};
 window.ringGallery={standings,update}
}
export function withGallery(h){
 return h.replace('<section id="waitBench">',`<details id="league"><summary id="rivalBanner">部屋の順位 ・ 対戦成績</summary><table id="standings"></table><small>この部屋での勝利数順。自分との成績は在室中の1対1のみ。</small></details><section id="waitBench">`)
 .replace('<div id="overlay"', '<button type="button" id="focusWatch" hidden></button><div id="overlay"')
 .replace('</head>',`<style>
 #league{border-block:1px solid #a58c594d;color:#eeddbf;margin:8px 0;padding:9px 6px;overflow:auto;max-height:45dvh;background:#0d111ec9}
 #league summary{cursor:pointer;font-weight:bold;font-size:13px}
 #standings{width:100%;font-size:12px;text-align:center;border-collapse:collapse}
 #standings td,#standings th{padding:6px 2px;border-bottom:1px solid #ffffff18;overflow-wrap:anywhere}
 #standings tr:nth-child(2){color:#ffda8f}#league small{color:#b8bdce;font-size:10px}
 #focusWatch{position:absolute;z-index:4;left:50%;transform:translateX(-50%);bottom:6px;max-width:90%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:1px solid #b39457;background:#080f1edb;color:#ffe0a0;padding:5px 12px;font-size:11px;pointer-events:auto}
 #focusWatch[hidden]{display:none!important}</style></head>`)
 .replace("function renderQuickReady(){","function renderQuickReady(){window.ringGallery?.standings();")
 .replace("onlineLatest=msg.match;","onlineLatest=msg.match;window.ringGallery?.update(msg.match);")
 .replace("function resetResult(){","function resetResult(){$('focusWatch').hidden=true;")
 .replace('</script>',()=>';('+gallery.toString()+')();</script>')
}
