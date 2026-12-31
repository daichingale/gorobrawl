// Training only. Keep the move list and the last eight hits out of online snapshots.
function practicedArt(p,a){
 const key=p.form==='beast'?'beast':p.f.role==='relay'&&p.relay?['IKS','rust','wheel'][p.relay]:p.f.name;
 const names=goroArts[key];
 if(!names)return '';
 if(a.kind==='pummel')return names[4][1];
 if(a.kind==='throw'&&!a.style)return names[4][['forward','back','up','down'].indexOf(a.dir)+2];
 if(a.kind==='heavy')return names[3][['side','up','down'].indexOf(a.dir)];
 if(a.kind!=='attack'||a.label?.startsWith('秘伝・')||a.label?.startsWith('補助・'))return '';
 if(a.jab)return names[0][a.jab-1];
 if(a.airMove)return names[2][['neutral','front','back','up','down'].indexOf(a.airMove)];
 return names[1][['side','up','down','dash'].indexOf(a.dir)]
}
function trainingHit(m,p,a){
 const h=m.lastHitInfo,name=practicedArt(p,a);
 if(name)h.label=name+'（'+h.label+'）';
 const hits=m.training.recentHits??=[];
 hits.unshift({label:h.label,damage:h.damage,frame:m.frame,player:p.i});
 if(hits.length>8)hits.pop()
}
function updateHistory(){
 const hits=match?.training?.recentHits||[],list=$('hitList');
 if(!$('hitHistory').open||list.lastEntry===hits[0])return;
 list.lastEntry=hits[0];list.textContent='';
 hits.forEach((h,i)=>{
  const row=document.createElement('li'),other=hits[i+1];
  const delta=other?'　+'+(h.frame-other.frame)+'F':'';
  row.textContent=(h.player===0?'自分　':'相手　')+h.label+'　'+h.damage.toFixed(1)+'%'+delta;
  list.appendChild(row);
 })
}
export function practiceTools(h){
 function patch(from,to){
  if(!h.includes(from))throw Error('Missing training hook '+from);
  h=h.replace(from,to);
 }
 patch('<span id="frameInfo">','<details id="hitHistory"><summary>命中履歴</summary><p>最新8件・上が最新・＋は前の命中からの経過フレーム</p><ol id="hitList"></ol></details><span id="frameInfo">');
 patch('function hud(){',practicedArt.toString()+'\n'+trainingHit.toString()+'\n'+updateHistory.toString()+`
 $('hitHistory').ontoggle=updateHistory;
 function resetHistory(){
  if(match?.training)delete match.training.recentHits;
  $('hitHistory').open=false;$('hitList').lastEntry=null;$('hitList').textContent='';
 }
 function hud(){`);
 patch('vx:L.vx,vy:L.vy,frame:m.frame};','vx:L.vx,vy:L.vy,frame:m.frame};if(m.s.mode==="training")trainingHit(m,att,a);');
 patch('damage:dmg,stun:0,knockback:0,frame:m.frame}', 'damage:dmg,stun:0,knockback:0,frame:m.frame};if(m.s.mode==="training")trainingHit(m,p,{kind:"pummel"})');
 patch("if(mode==='training'&&match.lastHitInfo){","if(mode==='training'&&match.lastHitInfo){if($('hitHistory').open)updateHistory();");
 h=h.replaceAll("$('frameInfo').textContent='技を当てるとデータ表示'", "resetHistory();$('frameInfo').textContent='技を当てるとデータ表示'");
 return h.replace('</head>',`<style>
 #hitHistory summary{cursor:pointer;color:#f4d494;padding:6px}
 #hitHistory[open],#frameInfo{flex-basis:100%}
 #hitHistory p{color:#b7c2ce;margin:4px}
 #hitList{padding:0 6px;margin:0;list-style:none;font-variant-numeric:tabular-nums}
 #hitList:empty:before{content:"まだ命中していません"}
 #hitList li{padding:5px 0;border-top:1px solid #ffffff22}
 #hitList li:first-child{color:#ffe4a3}
 </style></head>`);
}
