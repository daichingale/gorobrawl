const style=`
#padPref{font:600 13px system-ui;padding:8px 12px;min-height:36px;color:#fae3ae}
#padDesigner{padding:0;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;border:0;margin:0;background:#080f18;color:#eee3c9;overscroll-behavior:none;user-select:none;-webkit-user-select:none}
#padDesigner[open]{display:flex;flex-direction:column;padding:env(safe-area-inset-top) max(7px,env(safe-area-inset-right)) env(safe-area-inset-bottom) max(7px,env(safe-area-inset-left))}
#padDesigner *{box-sizing:border-box}
#padDesigner nav,#padDesigner label{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;padding:4px;margin:0;font:600 12px system-ui}
#padDesigner button{font:600 13px system-ui;letter-spacing:0;min-height:35px;min-width:0;padding:6px 10px;margin:0;touch-action:none;color:#e8dfcc;background:#141f30;border:1px solid #806f50;border-radius:5px}
#padDesigner button[aria-pressed=true],#padDesigner #padSave{color:#241e15;background:#efd298;border-color:#ffe3aa}
#padBoard{min-height:0;flex:1;display:grid;place-items:center;position:relative;overflow:hidden}
#padField{position:relative;touch-action:none;overflow:hidden;background:linear-gradient(#98aec00e 1px,transparent 1px),linear-gradient(90deg,#98aec00e 1px,transparent 1px),radial-gradient(ellipse at 50% 45%,#25384c,#0c1522);background-size:5% 10%,5% 10%,auto;outline:1px solid #5d584e}
#padField:before{content:"";position:absolute;inset:55% 23% 0;border-top:2px solid #c9aa714d}
#padField button{position:absolute;display:grid;place-items:center;border-radius:50%;padding:0;min-height:0;line-height:1;background:#192534e0;color:#fff2d8;transform:translate(-50%,-50%);white-space:nowrap}
#padField [data-key=stick]{border:1px dashed #a5c5da;background:radial-gradient(circle,#446378 33%,#142434 34%)}
#padDesigner input{width:min(32vw,260px);accent-color:#e7c785;touch-action:none;padding:0}
#padScaleLabel{min-width:100px;text-align:right;font-variant-numeric:tabular-nums}
#padHelp{font:12px system-ui;color:#9fb6c8;text-align:center;padding:2px}
@media(max-width:500px){#padDesigner button{font-size:12px;padding:5px 7px}#padDesigner nav{gap:3px}}
`;
const markup=`<style id="padApplied"></style><dialog id="padDesigner" aria-label="タッチ配置">
<nav><button id="pad0" data-preset="2">2本指</button><button id="pad1" data-preset="3">3本指</button><button id="pad2" data-preset="4">4本指</button><button id="padReset">標準</button><button id="padCancel">戻る</button><button id="padSave">保存</button></nav>
<div id="padBoard"><div id="padField"></div></div>
<label><output id="padScaleLabel"></output><input id="padScale" aria-label="選択中のボタンサイズ" type="range" min="65" max="160" step="5"><button id="padUndo">元に戻す</button></label>
<div id="padHelp">ドラッグで移動 ・ 選んだボタンの大きさを調整</div></dialog>`;
function installPads(){
 const storageKey='brawl.touch.v1';
 const names={stick:'移動',attack:'攻撃',special:'必殺技',heavy:'強攻撃',guard:'ガード',jump:'ジャンプ',grab:'つかみ'};
 const keys=Object.keys(names);
 const wide=()=>innerWidth>innerHeight;
 const field=$('padField'),editor=$('padDesigner'),size=$('padScale');
 let saved={},draft={},active='attack',drag=null,undo=null;
 const orientation=()=>wide()?'wide':'tall';
 function preset(n){
  const points=wide()?[[15,73],[83,83],[74,81],[92,81],[74,59],[83,59],[92,59]]:
   [[21,77],[73,85],[54,85],[91,85],[54,72],[73,72],[91,72]];
  if(n>=3)points[4]=wide()?[13,34]:[16,55];
  if(n===4){points[5]=wide()?[86,32]:[84,55];points[6]=wide()?[88,59]:[85,72];points[3]=wide()?[78,59]:[65,72]}
  if(n===4)points[2]=wide()?[73,82]:[55,87];
  if(n===4)points[1]=wide()?[86,82]:[80,87];
  return Object.fromEntries(keys.map((key,i)=>[key,[...points[i],100]]))
 }
 function read(){
  try{
   let raw=JSON.parse(localStorage.getItem(storageKey));
   if(!raw){
    const legacy=JSON.parse(localStorage.getItem('brawl.pad.v1'));
    if(Array.isArray(legacy)&&legacy.length===6){
     const wide={stick:[15,73,100]};
     ['guard','jump','grab','special','attack','heavy'].forEach((key,i)=>wide[key]=legacy[i]);
     raw={wide}
    }
   }
   for(const k of ['wide','tall'])if(keys.every(id=>{
    const a=raw?.[k]?.[id];
    return Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)&&a[0]>=0&&a[0]<=100&&a[1]>=0&&a[1]<=100&&a[2]>=65&&a[2]<=160
   }))saved[k]=raw[k]
  }catch{}
 }
 function geometry(key,[x,y,z]){
  const w=innerWidth,h=innerHeight,unit=Math.min(wide()?w*.078:w*.16,h*.16,78);
  const d=Math.round(Math.max(36,unit*z/100*(key==='stick'?1.93:1)));
  const edge=d/2+5;
  return {x:Math.max(edge,Math.min(w-edge,w*x/100)),y:Math.max(edge+32,Math.min(h-edge,h*y/100)),d,font:Math.min(16,Math.max(9,d/5))}
 }
 function apply(){
  const layout=saved[orientation()];
  for(const b of document.querySelectorAll('#touchButtons [data-act],#expTouch [data-exp-act]'))b.classList.toggle('movedPad',!!layout);
  $('padApplied').textContent=layout?keys.map(key=>{
   const {x,y,d,font}=geometry(key,layout[key]);
   const a=key==='stick'?'#stick':'#touchButtons [data-act="'+key+'"]';
   const b=key==='stick'?'#expStick':'[data-exp-act="'+key+'"]';
   const left='clamp(calc(env(safe-area-inset-left,0px) + 4px),'+(x-d/2)+'px,calc(100vw - '+(d+4)+'px - env(safe-area-inset-right,0px)))';
   const top='min('+(y-d/2)+'px,calc(100dvh - '+(d+3)+'px - env(safe-area-inset-bottom,0px)))';
   return 'body.playing #game.show:not(.dual-controls) .touch '+a+',body.expedition-playing #expTouch '+b+'{position:fixed!important;left:'+left+'!important;top:'+top+'!important;right:auto!important;bottom:auto!important;width:'+d+'px!important;height:'+d+'px!important;min-height:0!important;min-width:0!important;max-width:none!important;max-height:none!important;padding:0!important;margin:0!important;font-size:'+font+'px!important;white-space:nowrap;border-radius:50%!important;pointer-events:auto;touch-action:none;z-index:2}'
  }).join('')+'body.playing #game.show:not(.dual-controls) .touch .touch-buttons,body.expedition-playing #expTouch .touch-buttons{pointer-events:none!important}':''
 }
 function render(){
  const board=$('padBoard'),scale=Math.min((board.clientWidth-4)/innerWidth,(board.clientHeight-4)/innerHeight);
  field.style.width=innerWidth*scale+'px';field.style.height=innerHeight*scale+'px';
  const plan=draft[orientation()]||preset(2);
  for(const button of field.children){
   const key=button.dataset.key,{x,y,d,font}=geometry(key,plan[key]);
   Object.assign(button.style,{left:x*scale+'px',top:y*scale+'px',width:d*scale+'px',height:d*scale+'px',fontSize:Math.max(8,font*scale)+'px'});
   button.setAttribute('aria-pressed',key===active)
  }
  const points=keys.map(k=>geometry(k,plan[k]));
  const conflict=!!draft[orientation()]&&points.some((a,i)=>points.slice(i+1).some(b=>Math.hypot(a.x-b.x,a.y-b.y)<(a.d+b.d)*.43));
  $('padSave').disabled=conflict;
  size.value=plan[active][2];
  $('padScaleLabel').textContent=names[active]+'　'+size.value+'%';
  $('padUndo').disabled=!undo;
  $('padHelp').textContent=conflict?'重なったボタンを離してください':(wide()?'横画面':'縦画面')+(draft[orientation()]?' ・ ドラッグで移動 ・ 個別にサイズ調整':' ・ 標準設定中 ・ 選択または移動でカスタム');
 }
 function edit(){return draft[orientation()]??=preset(2)}
 function snapshot(){undo=JSON.stringify(draft)}
 for(const key of keys){
  const b=document.createElement('button');b.type='button';b.dataset.key=key;b.textContent=names[key];field.appendChild(b);
  b.onpointerdown=e=>{
   if(drag)return;e.preventDefault();active=key;snapshot();
   const r=b.getBoundingClientRect();
   drag={id:e.pointerId,x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};
   b.setPointerCapture(e.pointerId);render()
  };
  b.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   const r=field.getBoundingClientRect(),p=edit()[key];
   p[0]=Math.min(100,Math.max(0,(e.clientX-r.left-drag.x)*100/r.width));
   p[1]=Math.min(100,Math.max(0,(e.clientY-r.top-drag.y)*100/r.height));render()
  };
  b.onlostpointercapture=()=>{drag=null};
  b.onclick=()=>{active=key;render()}
 }
 for(const b of editor.querySelectorAll('[data-preset]'))b.onclick=()=>{
  snapshot();draft[orientation()]=preset(+b.dataset.preset);render()
 };
 size.onpointerdown=snapshot;size.oninput=()=>{edit()[active][2]=+size.value;render()};
 $('padUndo').onclick=()=>{if(undo){draft=JSON.parse(undo);undo=null;render()}};
 $('padReset').onclick=()=>{snapshot();delete draft[orientation()];render();$('padSave').click()};
 $('padPref').onclick=()=>{clearInput();draft=JSON.parse(JSON.stringify(saved));undo=drag=null;editor.showModal();render()};
 if($('padEdit'))$('padEdit').onclick=$('padPref').onclick;
 $('padCancel').onclick=()=>editor.close();
 $('padSave').onclick=()=>{
  saved=draft;apply();
  try{localStorage.setItem(storageKey,JSON.stringify(saved));editor.close()}
  catch{$('padHelp').textContent='端末に保存できません。今回はこの配置を使います。'}
 };
 window.addEventListener('resize',()=>{apply();if(editor.open)render()});
 read();apply()
}
export function padLayout(html){
 const anchor=html.includes('<h3>操作</h3>')?'<h3>操作</h3>':'<button id="profileClose"';
 if(!html.includes(anchor))throw Error('missing pad menu');
 const button='<button id="padPref" type="button">タッチ配置</button>';
 return html.replace(anchor,()=>anchor.startsWith('<button')?button+anchor:anchor+button)
 .replace('</head>',()=>'<style>'+style+'</style></head>')
 .replace('<section id="profileDialog"',()=>markup+'<section id="profileDialog"')
 .replace('</script></body></html>',()=>'\nif(typeof HTMLDialogElement!=="undefined"&&$("padDesigner")?.showModal&&$("padField")?.appendChild)('+installPads.toString()+')();\n</script></body></html>')
}
