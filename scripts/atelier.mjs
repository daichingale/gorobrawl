// Spending is local, like mastery. Never decrement the lifetime score used
// for unlocks. Arena has no shared points, so it starts with new results.
function installAtelier(){
 const types=['戦士の光','選択枠','戦績枠'];
 const materials=[['蒼星','#77eaff'],['紅蓮','#ff986c'],['月華','#dcb1ff']];
 const prices=[3000,2000,4000];
 const shelf=$('atelier');
 let owner='',equipped=[0,0,0];
 const key=()=>GUEST_KEY+'.atelier.1.'+(profileKey?.slice(0,16)||'guest');
 function read(){
  const v=JSON.parse(localStorage.getItem(key())||'{}');
  const owned=Array.isArray(v.owned)?[...new Set(v.owned.filter(id=>Number.isInteger(id)&&id>=0&&id<9))]:[];
  const items=types.map((_,i)=>{
   const j=v.items?.[i];return [1,2,3].includes(j)&&owned.includes(i*3+j-1)?j:0
  });
  const total=Number.isSafeInteger(v.total)?v.total:0;
  return {owned,items,total}
 }
 function funds(v){
  return Math.max(0,v.total-v.owned.reduce((sum,id)=>sum+prices[Math.floor(id/3)],0))
 }
 function apply(v){
  owner=key();equipped=v.items;
  const b=document.body;
  if(!b?.style?.setProperty)return;
  for(const [i,field] of [[1,'pick'],[2,'result']]){
   const n=v.items[i];
   if(b.dataset[field+'Trim']===String(n))continue;
   b.dataset[field+'Trim']=String(n);
   if(n){
    b.style.setProperty('--'+field+'Trim',materials[n-1][1]);
    b.style.setProperty('--'+field+'Gem','"'+['✧','✹','☾'][n-1]+'"')
   }
  }
 }
 function restore(){
  try{apply(read())}catch{apply({items:[0,0,0]})}
 }
 function credit(points,shared){
  try{
   const v=read();
   const past=shared?Number((profileKey?profileData?.stats:guestProgress)?.battlePoints)||0:0;
   v.total=Math.max(v.total,past)+points;
   if(!Number.isSafeInteger(v.total))return '';
   localStorage.setItem(key(),JSON.stringify(v));
   return '　装飾残高 '+funds(v).toLocaleString('ja-JP')+' pt'
  }catch{return '　装飾残高を保存できませんでした'}
 }
 let kind=0,gem=0,model=0;
 const lines=['夜明けまで消えない、北の星のかけらさ。','炉の一番熱いところから、火をひとつ。','三日月はね、欠けてるから光が映えるのさ。'];
 const money=n=>n.toLocaleString('ja-JP')+' pt';
 function paint(){
  const cv=$('atelierModel'),id=model,f=FIGHTERS[id];
  const draw=()=>{
   if(!cv.isConnected||model!==id)return;
   if(!wardrobe.get(id)&&travellerPortrait(cv.getContext('2d'),f,130,120,1,draw))return;
   lobbyAvatarPaint(cv,id,1,true)
  };
  $('atelierName').textContent=f.name;draw()
 }
 function cycle(step){
  for(let k=0;k<FIGHTERS.length;k++){
   model=(model+step+FIGHTERS.length)%FIGHTERS.length;
   if(unlockedFighter(model))break
  }
  paint()
 }
 function render(note='',confirming=false){
  const list=$('atelierList'),action=$('atelierAction'),back=$('atelierCancel');
  const msg=$('atelierNote'),view=$('atelierView');
  action.disabled=true;back.hidden=true;
  try{
   const v=read();
   const history=Number((profileKey?profileData?.stats:guestProgress)?.battlePoints);
   if(Number.isSafeInteger(history)&&history>v.total){v.total=history;localStorage.setItem(key(),JSON.stringify(v))}
   apply(v);
   const balance=funds(v),account=owner,i=kind,j=gem,id=i*3+j;
   const [name,color]=materials[j],price=prices[i],owned=v.owned.includes(id),wearing=v.items[i]===j+1;
   $('atelierFunds').textContent=money(balance);
   $('atelierLine').textContent=lines[j];
   view.dataset.kind=i;view.dataset.gem=j;view.style.setProperty('--ink',color);
   $('atelierMark').textContent=['✧','✹','☾'][j];
   for(const b of $('atelierTypes').children)b.setAttribute('aria-pressed',String(+b.dataset.kind===i));
   for(const b of list.children){
    const item=+b.dataset.item,n=item%3;
    b.hidden=Math.floor(item/3)!==i;
    if(b.hidden)continue;
    b.setAttribute('aria-pressed',String(item===id));
    b.lastElementChild.textContent=v.items[i]===n+1?'装着中':v.owned.includes(item)?'所持済み':money(price)
   }
   const label=types[i]+'「'+name+'」';
   msg.textContent=note||(confirming?label+'を購入して装着？　残り '+money(balance-price):
    ['対戦中、戦士の周りに'+['星が瞬く','火の粉が舞う','月の光が漂う'][j],'キャラ選択で自分の枠を彩る','リザルト画面を縁取る'][i]);
   action.disabled=!owned&&balance<price;
   action.textContent=wearing?'外す':owned?'装着する':action.disabled?'あと '+money(price-balance):confirming?money(price)+' で購入':'購入へ　'+money(price);
   back.hidden=!confirming;
   action.onclick=()=>{
    if(account!==key())return render('プロフィールが変わりました。');
    if(!owned&&!confirming){render('',true);back.focus({preventScroll:true});return}
    try{
     const current=read();
     if(current.owned.includes(id)!==owned||current.items[i]!==v.items[i]||funds(current)!==balance)return render('残高と装備を更新しました。');
     if(!owned){
      if(funds(current)<price)return render('残高を確認してください。');
      current.owned.push(id)
     }
     current.items[i]=wearing?0:j+1;
     localStorage.setItem(account,JSON.stringify(current));
     render(label+'を'+(wearing?'外しました。':'装着しました。'))
    }catch{render('保存できなかったため、購入は確定していません。')}
   }
  }catch{msg.textContent='保存領域が使用できません。'}
 }
 function setup(){
  shelf.replaceChildren($('atelierTemplate').content.cloneNode(true));
  $('atelierClose').onclick=()=>shelf.close();
  $('atelierCancel').onclick=()=>render();
  $('atelierPrev').onclick=()=>cycle(-1);$('atelierNext').onclick=()=>cycle(1);

  types.forEach((label,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.kind=i;
   b.onclick=()=>{kind=i;render()};$('atelierTypes').append(b)
  });
  types.forEach((_,k)=>materials.forEach(([title,ink],n)=>{
   const b=document.createElement('button');b.type='button';b.dataset.item=k*3+n;
   b.style.setProperty('--ink',ink);
   b.innerHTML='<i aria-hidden="true" style="background-position:'+n*50+'% '+k*50+'%"></i>'+title+'<small></small>';
   b.onclick=()=>{gem=n;render()};
   $('atelierList').append(b)
  }))
 }
 function open(){
  if(shelf.open)return;
  if(!shelf.firstElementChild)setup();
  model=roomState?lobbyAvatarChoice:selected;
  if(!FIGHTERS[model]||!unlockedFighter(model))model=0;
  kind=0;gem=0;
  const cv=document.createElement('canvas');cv.id='atelierModel';cv.width=130;cv.height=120;
  $('atelierModel')?.remove();$('atelierMark').after(cv);
  render();paint();shelf.showModal();shelf.scrollTop=0
 }
 if(shelf?.showModal&&typeof HTMLDialogElement!=='undefined'){
  $('atelierOpen').onclick=open;
  shelf.onclose=()=>{
   if(shelf.open)return;
   $('atelierModel')?.remove();
   $('atelierAction').onclick=null
  };
  restore()
 }
 function effect(c,p,m){
  const n=equipped[0];
  if(!n||p.i!==(mode==='online'?onlineSeat:mode==='party'?m.seat:0)||p.inv||p.dodge||
   typeof gameUI!=='undefined'&&gameUI.prefs.Particles===false)return;
  c.save();c.fillStyle=materials[n-1][1];
  for(let i=0;i<4;i++){
   const t=(m.frame+13*i)%52/52;
   const x=p.x+Math.sin(i*4+t*3)*26,y=p.y-4-t*50;
   c.globalAlpha=.9*Math.sin(t*Math.PI);
   if(n===1){c.fillRect(x-3,y,7,1);c.fillRect(x,y-3,1,7)}
   else if(n===2){c.beginPath();c.moveTo(x,y-6);c.lineTo(x+3,y+2);c.lineTo(x-2,y+2);c.fill()}
   else{c.beginPath();c.ellipse(x,y,4,1.6,t*5,0,7);c.fill()}
  }
  c.restore()
 }
 return {open,restore,credit,effect}
}

export function atelier(html){
 const markup=`<dialog id="atelier" aria-labelledby="atelierTitle"></dialog>
 <template id="atelierTemplate">
 <header><h2 id="atelierTitle">星飾りの工房</h2><strong id="atelierFunds"></strong><button id="atelierClose" aria-label="工房を閉じる">×</button></header>
 <div class="forge">
 <div id="atelierView">
 <div class="mirror">
 <div class="model"><b id="atelierMark"></b><i></i><i></i><i></i><i></i></div>
 <div class="switch"><button id="atelierPrev" aria-label="前の戦士">‹</button><span id="atelierName"></span><button id="atelierNext" aria-label="次の戦士">›</button></div>
 </div>
 <div class="smith"><b>鍛冶師　ゼナ</b><div id="atelierLine"></div></div>
 </div>
 <div class="catalog">
 <div id="atelierTypes"></div><div id="atelierList"></div>
 <div id="atelierNote" role="status"></div>
 <div class="checkout"><button id="atelierCancel" hidden>戻る</button><button id="atelierAction"></button></div>
 <footer>対戦で獲得したポイントを使用　·　端末のプロフィール別に保存</footer>
 </div></div></template>`;
 const style=`<style>
 #atelier{width:min(900px,96vw);max-width:none;max-height:94dvh;border:1px solid #af8953;border-radius:6px;background:#080f1b;color:#fff1d8;padding:0;overflow:auto;overscroll-behavior:contain;font-family:serif;contain:layout paint}
 #atelier::backdrop{background:#030711e0}
 #atelier header,#atelier .switch,#atelier .checkout{display:flex;align-items:center;gap:8px}
 #atelier header{background:linear-gradient(115deg,#30271f,#101721 50%);padding:5px 9px 5px 16px;border-bottom:1px solid #806039;margin:0}
 #atelier h2{font:600 clamp(16px,4vw,22px) serif;letter-spacing:.06em;margin:0 auto 0 0}
 #atelierFunds{font:600 16px Georgia,serif;color:#ffdc95}
 #atelierFunds:before{content:"◈ ";color:#ffc459}
 #atelier button{min-width:0;min-height:0;margin:0;padding:0;background:none;border:1px solid transparent;color:inherit;font:inherit;box-shadow:none;touch-action:manipulation}
 #atelier button[hidden]{display:none}
 #atelier button:focus-visible{outline:2px solid #ffdc96;outline-offset:-3px}
 #atelier #atelierClose,#atelier .switch button{width:40px;height:40px;font:24px/1 serif;color:#f6dbac}
 #atelier .forge{display:grid;grid-template-columns:1fr 1.15fr}
 #atelierView{position:relative;min-height:380px;background:linear-gradient(0deg,#060a12 0%,transparent 40%),url('/eldias/zena.webp') left center/auto 100% no-repeat}
 #atelier .smith{position:absolute;inset:auto 0 0;padding:28px 16px 16px;background:linear-gradient(transparent,#070c15dc 44%);font-size:14px;text-shadow:0 1px 4px black}
 #atelier .smith b{display:block;color:#ffce84;letter-spacing:.14em;font-size:13px;margin-bottom:4px}
 #atelier .mirror{position:absolute;right:3%;bottom:25%;width:46%;display:grid;justify-items:center;background:radial-gradient(ellipse,#0a1020e6,transparent 72%)}
 #atelier .switch{gap:0;background:#080f1be8;border-block:1px solid #aa844e;width:100%;justify-content:space-between;text-align:center;font-size:14px}
 #atelier .model{position:relative;width:135px;height:124px;display:grid;place-items:center;background:radial-gradient(ellipse,#344658,#0b1421cc 67%,transparent 72%);margin-bottom:8px}
 #atelierModel{display:block;width:100%;height:auto}
 #atelierMark{position:absolute;left:4px;top:1px;color:var(--ink)}
 #atelierView[data-kind="0"] #atelierMark{display:none}
 #atelierView[data-kind="1"] .model,#atelierView[data-kind="2"] .model{outline:3px double var(--ink);box-shadow:inset 0 0 14px color-mix(in srgb,var(--ink) 50%,transparent);background:#111b2a}
 #atelierView[data-kind="2"] .model{width:96%;outline:4px double var(--ink);outline-offset:-4px}
 #atelierView[data-kind="2"] .model:after{content:"VICTORY";position:absolute;bottom:5px;color:#ffe0a2;font:600 12px Georgia;letter-spacing:.15em;text-shadow:0 1px 4px black}
 #atelierView[data-kind="2"] canvas{width:110px}
 #atelierView[data-kind="2"] #atelierMark{inset:5px auto auto 7px;text-shadow:0 0 8px var(--ink)}
 #atelierView[data-kind="0"] i{position:absolute;left:15%;top:70%;width:9px;height:9px;background:var(--ink);animation:forgeRise 1.8s infinite linear;clip-path:polygon(40% 40%,50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%)}
 #atelierView[data-gem="1"] i{clip-path:polygon(40% 0,85% 100%,10% 100%)}
 #atelierView[data-gem="2"] i{clip-path:ellipse(48% 22%)}
 #atelierView i:nth-of-type(2){left:77%;top:65%;animation-delay:-.45s}
 #atelierView i:nth-of-type(3){left:26%;top:88%;animation-delay:-.9s}
 #atelierView i:nth-of-type(4){left:86%;top:92%;animation-delay:-1.35s}
 @keyframes forgeRise{0%,100%{opacity:0}50%{opacity:1;transform:translate(9px,-32px)}100%{transform:translateY(-70px)}}
 @media(prefers-reduced-motion:reduce){#atelierView i{animation:none!important}}
 #atelier .catalog{min-width:0;padding:18px;border-left:1px solid #86683e;background:radial-gradient(ellipse at top,#202e40,transparent 80%)}
 #atelierTypes,#atelierList{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 #atelierTypes{border-bottom:1px solid #786749;margin-bottom:14px}
 #atelierTypes button{height:44px;color:#c7c3bc;font-size:15px}
 #atelierTypes [aria-pressed=true]{background:linear-gradient(transparent,#e8b25033);box-shadow:inset 0 -3px #f3c777;color:#ffe5ae}
 #atelierList button{background:#090f19;border:1px solid #4e535f;padding:4px 0 9px;font-size:16px;letter-spacing:.09em;border-radius:4px}
 #atelierList i{display:block;margin:auto;width:96%;max-width:134px;aspect-ratio:1;background:url('/eldias/jewels.webp') 0 0/300% 300%;clip-path:inset(2% 0 4%)}
 #atelierList small{display:block;font:14px/1.5 Georgia,serif;letter-spacing:0;color:var(--ink)}
 #atelierList [aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 20px color-mix(in srgb,var(--ink) 28%,transparent),0 0 0 1px var(--ink)}
 #atelierNote{text-align:center;font-size:14px;line-height:1.6;padding:12px 0;color:#f1d9b1;min-height:46px}
 #atelier .checkout button{height:46px;border-color:#91784e;flex:1}
 #atelier #atelierAction{flex:2;background:linear-gradient(115deg,#c59b59,#ffe5ac,#c49754);color:#241808;font-weight:bold;border:3px double #936f3c}
 #atelier #atelierAction:disabled{background:#202834;opacity:1;color:#d9c6a4;border:1px solid #806a47}
 #atelier #atelierCancel{order:2;flex:1.2}
 #atelier footer{font:11px/1.5 sans-serif;text-align:center;color:#bdb6ae;margin-top:11px}
 @media(max-width:760px){
  #atelier{width:min(460px,96vw)}
  #atelier .forge{display:block}
  #atelierView{min-height:0;height:clamp(214px,33dvh,290px);background-size:cover,cover;background-position:left 36%}
  #atelier .mirror{bottom:22%;right:2%;width:44%}
  #atelier .model{height:106px;width:115px;margin-bottom:5px}
  #atelier .smith{font-size:13px;padding:14px 12px 7px}
  #atelier .smith b{margin-bottom:1px}
  #atelier .catalog{padding:0 12px 10px;border:none}
  #atelierTypes{margin-bottom:10px}
  #atelierList i{max-width:clamp(74px,13dvh,120px)}
  #atelierNote{padding:9px 0;font-size:13px;min-height:39px}
  #atelier footer{margin-top:7px}
 }
 @media(min-width:761px) and (max-height:510px){
  #atelierView{min-height:280px}
  #atelierList i{max-width:70px}
  #atelier .catalog{padding:0 10px 6px}
  #atelierTypes{margin-bottom:6px}
  #atelierNote{padding:6px 0;min-height:34px}
  #atelier footer{margin-top:4px}
 }
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu #roster [data-pick=P1],
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu .duel-side:first-child .choice-trigger{
  outline:3px double var(--pickTrim);outline-offset:-3px;box-shadow:inset 0 0 14px color-mix(in srgb,var(--pickTrim) 50%,transparent)}
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu .duel-side:first-child .side-label:before{content:var(--pickGem);color:var(--pickTrim);margin-right:4px}
 body[data-result-trim]:not([data-result-trim="0"]) #game #overlay[data-result=true]{
  outline:4px double var(--resultTrim);outline-offset:-6px;box-shadow:inset 0 0 24px color-mix(in srgb,var(--resultTrim) 40%,transparent)}
 .atelierFrame{display:none}
 body[data-result-trim]:not([data-result-trim="0"]) #game #overlay[data-result=true] .atelierFrame{
  display:block;position:absolute;inset:9px;pointer-events:none;z-index:4;color:var(--resultTrim)}
 .atelierFrame i{position:absolute;top:0;left:0;border:solid;border-width:2px 0 0 2px;width:42px;height:42px;clip-path:polygon(0 0,100% 0,0 100%);text-align:left;line-height:1}
 .atelierFrame i:before{content:var(--resultGem);font:normal 20px/1 serif;margin-left:2px}
 .atelierFrame i:nth-child(2){left:auto;right:0;transform:scaleX(-1)}
 .atelierFrame i:nth-child(3){top:auto;bottom:0;transform:scaleY(-1)}
 .atelierFrame i:nth-child(4){inset:auto 0 0 auto;transform:rotate(180deg)}
 </style>`;
 return html.replace('</head>',style+'</head>').replace('<div class="title-secondary">','$&<button type="button" id="atelierOpen">装飾工房</button>')
  .replace('<section id="game"',markup+'<section id="game"')
  .replace('<div id="victoryArt" hidden></div>','$&<span class="atelierFrame" aria-hidden="true"><i></i><i></i><i></i><i></i></span>')
  .replace('function readyChallenges(){',()=> 'const atelier=('+installAtelier+')();\nfunction readyChallenges(){')
  .replace('function storeProfileKey(key){profileKey=key;','$&atelier.restore();')
  .replace('avatar(c,p,p.x,p.y,.92,p.face,m.frame);','atelier.effect(c,p,m);$&')
}
