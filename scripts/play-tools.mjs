import {withFilm} from './film.mjs';
import {withGallery} from './gallery.mjs';
function installPlayTools(){
 if(!document.querySelector || !$('padDesigner')?.querySelector)return;
 const dialog=$('padDesigner'),key='brawl.pad.v1',names=['guard','jump','grab','special','attack','heavy'];
 const presets=[
  [[70,65],[82,65],[94,65],[70,87],[82,87],[94,87]],
  [[72,26],[81,62],[94,58],[70,84],[82,85],[94,82]],
  [[24,25],[81,63],[77,25],[69,84],[82,86],[94,80]]
 ].map(row=>row.map(([x,y])=>[x,y,100]));
 let layout=null,draft,selectedPad=1;
 try{const v=JSON.parse(localStorage.getItem(key));if(Array.isArray(v)&&v.length===6&&v.every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)&&a[0]>=0&&a[0]<=100&&a[1]>=0&&a[1]<=100&&a[2]>=70&&a[2]<=140))layout=v}catch{}
 const preview=$('padField'),scale=$('padScale'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const dots=names.map((name,i)=>{
  const el=document.createElement('button');el.type='button';el.textContent=document.querySelector('#touchButtons [data-act="'+name+'"]').textContent;
  el.onpointerdown=e=>{selectedPad=i;el.setPointerCapture(e.pointerId);paint()};
  el.onpointermove=e=>{
   if(!el.hasPointerCapture(e.pointerId))return;
   const r=preview.getBoundingClientRect();
   draft[i][0]=clamp((e.clientX-r.left)*100/r.width,5,95);
   draft[i][1]=clamp((e.clientY-r.top)*100/r.height,20,90);paint()
  };
  el.onclick=()=>{selectedPad=i;paint()};preview.appendChild(el);return el
 });
 function position(b,[x,y,s],w,h,small){
  const d=clamp(Math.min(h*.156,w*.087)*s/100,small?22:34,small?52:88);
  Object.assign(b.style,{width:d+'px',height:d+'px',left:clamp(x*w/100-d/2,6,w-d-6)+'px',top:clamp(y*h/100-d/2,small?3:43,h-d-7)+'px'})
 }
 function apply(){
  const on=layout&&innerWidth>innerHeight&&$('twinButtons')?.hidden;
  for(const b of document.querySelectorAll('#touchButtons [data-act],#expTouch [data-exp-act]')){
   const i=names.indexOf(b.dataset.act||b.dataset.expAct);
   if(i<0)continue;
   if(on){b.classList.add('movedPad');position(b,layout[i],innerWidth,innerHeight,false)}
   else if(b.classList.contains('movedPad')){b.classList.remove('movedPad');for(const k of ['width','height','left','top'])b.style.removeProperty(k)}
  }
 }
 function paint(){
  dots.forEach((b,i)=>{position(b,draft[i],preview.clientWidth,preview.clientHeight,true);b.setAttribute('aria-pressed',String(i===selectedPad))});
  scale.value=draft[selectedPad][2];$('padLabel').textContent=dots[selectedPad].textContent+' '+scale.value+'%';
  const rects=dots.map(b=>b.getBoundingClientRect());
  const conflict=rects.some((r,i)=>rects.slice(i+1).some(t=>Math.hypot(t.x+t.width/2-r.x-r.width/2,t.y+t.height/2-r.y-r.height/2)<(t.width+r.width)*.43));
  $('padSave').disabled=conflict;$('padHint').textContent=conflict?'重なったボタンを離してください':'ドラッグで移動 ・ 選んだボタンのサイズを変更'
 }
 scale.oninput=()=>{draft[selectedPad][2]=Number(scale.value);paint()};
 const copy=a=>a.map(p=>p.slice());
 presets.forEach((v,i)=>$('pad'+i).onclick=()=>{draft=copy(v);paint()});
 function save(v){layout=v;try{localStorage.setItem(key,JSON.stringify(v))}catch{}apply();dialog.close()}
 $('padSave').onclick=()=>save(draft);$('padReset').onclick=()=>save(null);
 $('padClose').onclick=()=>dialog.close();
 function edit(){clearInput();draft=copy(layout||presets[0]);dialog.showModal();paint()}
 $('padEdit').onclick=edit;if($('padPref'))$('padPref').onclick=edit;
 window.addEventListener('resize',()=>{apply();if(dialog.open)paint()});
 if($('twinButtons'))new MutationObserver(apply).observe($('twinButtons'),{attributes:true,attributeFilter:['hidden']});
 apply();
 $('queueTrain').onclick=()=>{if(benchIndex()>=0&&!roomPractice)startRoomPractice()};
 $('quickReady').onclick=()=>{
  if(onlineSeat<0||roomState?.running)return;
  returnOnline(false);
  if(!$('onlineStart').disabled&&!roomState.seats[onlineSeat]?.ready)$('onlineStart').click()
 };
}
const styles=`
#padDesigner{width:min(94vw,720px);border:1px solid #ae9162;background:#131624;color:#fae9bf;border-radius:14px;padding:12px;max-height:96dvh;overflow:auto}
#padDesigner::backdrop{background:#060814e8}
#padDesigner header,#padDesigner footer{display:flex!important;align-items:center;gap:6px;flex-wrap:wrap;margin:0;padding:2px}
#padDesigner button{min-height:0;padding:6px 10px;font-size:12px}
#padClose,#padSave{margin-left:auto}
#padField{position:relative;background:radial-gradient(ellipse at center,#384256,#090f1c);margin:7px auto;width:min(100%,115dvh);aspect-ratio:2.1;touch-action:none;border:1px solid #536078;border-radius:10px}
#padField:after{content:'移動';position:absolute;bottom:4%;left:3%;border:1px dashed #8995ac;border-radius:50%;height:33%;aspect-ratio:1;display:grid;place-items:center;font-size:10px;pointer-events:none}
#padDesigner #padField button{position:absolute;touch-action:none;border-radius:50%;padding:0;font-size:10px;background:#254368;color:white}
#padField button[aria-pressed=true]{outline:2px solid #ffde89}
#padHint{font-size:11px;margin:4px 0}#padScale{width:min(25vw,145px)}
body #game #touchButtons button.movedPad,body #expTouch button.movedPad{position:fixed!important;pointer-events:auto;min-width:0;min-height:0;padding:0;max-width:none;max-height:none}
#quickReady[hidden],#queueTrain[hidden]{display:none!important}
`;
export function playTools(h,file){
 if(file.includes('/ness/'))return h;
 const patch=(s,v)=>{if(!h.includes(s))throw Error('Play tools hook missing '+s);h=h.replace(s,()=>v)};
 patch('</head>','<style>'+styles+'</style></head>');
 patch('<button id="battleQueue"','<button id="padEdit">横画面のボタン配置</button><button id="battleQueue"');
 patch('<div id="prefPanel3" hidden>','<div id="prefPanel3" hidden><button id="padPref">横画面のボタン配置</button>');
 patch('<button id="joinQueue"','<button id="queueTrain" hidden>順番を保って練習</button><button id="joinQueue"');
 patch('<button id="rematch"','<button id="quickReady" hidden>次戦の準備</button><button id="rematch"');
 patch("roomPractice||myZone()!=='practice'","roomPractice||(myZone()!=='practice'&&benchIndex()<0)");
 patch("function resetResult(){","function resetResult(){$('quickReady').hidden=true;");
 patch('finishCamera.play(match)','finishCamera.play(match);if(mode==="online")renderQuickReady()');
 patch("function renderRoom(){if(!roomState)return;",`function renderQuickReady(){
 const seats=roomState?.seats||[],me=seats[onlineSeat],b=$('quickReady');
 b.hidden=!(scene==='game'&&mode==='online'&&match?.over&&!roomState?.running&&me&&!me.ready&&seats.filter(Boolean).length>=(roomState.multi?3:2));
 b.textContent=roomState?.draw==='fixed'?'次戦の準備':'次の選出へ'
}
function renderRoom(){if(!roomState)return;renderQuickReady();
 $('queueTrain').hidden=benchIndex()<0;
 if(roomPractice&&onlineSeat>=0){$('padDesigner').close?.();returnOnline(false);$('onlineStatus').textContent='出番です。準備ができたら対戦開始を押してください';return}
 if(roomPractice&&benchIndex()>=0)$('arenaName').textContent='対戦待ち '+(benchIndex()+1)+'番目 ・ 練習中';
 `);
 patch("textContent='個人練習室 / '+match.stage.name","textContent=benchIndex()>=0?'対戦待ち '+(benchIndex()+1)+'番目 ・ 練習中':'個人練習室 / '+match.stage.name");
 patch('<section id="game"',`<dialog id="padDesigner" aria-label="横画面のボタン配置"><header>横画面 <button id="pad0">2本指</button><button id="pad1">3本指</button><button id="pad2">4本指</button><button id="padClose">閉じる</button></header><div id="padField"></div><p id="padHint"></p><footer><label id="padLabel" for="padScale"></label><input id="padScale" type="range" min="70" max="140" step="5"><button id="padReset">標準に戻す</button><button id="padSave" class="primary">保存</button></footer></dialog><section id="game"`);
 return withFilm(withGallery(h.replace('</script>',()=>';('+installPlayTools.toString()+')();</script>')))
}
