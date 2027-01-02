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
 function render(note=''){
  const list=$('atelierList');list.replaceChildren();
  try{
   const v=read();
   const history=Number((profileKey?profileData?.stats:guestProgress)?.battlePoints);
   if(Number.isSafeInteger(history)&&history>v.total){v.total=history;localStorage.setItem(key(),JSON.stringify(v))}
   apply(v);
   const balance=funds(v);
   $('atelierFunds').textContent=balance.toLocaleString('ja-JP')+' pt';
   $('atelierNote').textContent=note||'対戦で獲得したポイントで購入。装飾と残高はこの端末のプロフィール別に保存します。';
   types.forEach((label,i)=>{
    const h=document.createElement('h3');h.textContent=label;list.append(h);
    materials.forEach(([name,color],j)=>{
     const id=i*3+j,owned=v.owned.includes(id),selected=equipped[i]===j+1;
     const b=document.createElement('button');b.type='button';b.dataset.item=id;
     b.style.setProperty('--ink',color);b.setAttribute('aria-pressed',String(selected));
     b.innerHTML='<span aria-hidden="true">'+['✧','✹','☾'][j]+'</span>'+name+'<small>'+
      (selected?'外す':owned?'装着':prices[i].toLocaleString('ja-JP')+' pt')+'</small>';
     b.disabled=!owned&&balance<prices[i];
     const account=owner;
     const buy=()=>{
      try{
       if(account!==key())return render('プロフィールが変わりました。');
       const current=read();
       if(!current.owned.includes(id)){
        if(owned||funds(current)<prices[i])return render('残高を確認してください。');
        current.owned.push(id)
       }
       current.items[i]=selected?0:j+1;
       localStorage.setItem(account,JSON.stringify(current));
       render(label+'「'+name+'」を'+(selected?'外しました。':'装着しました。'))
      }catch{render('保存できなかったため、購入は確定していません。')}
     };
     b.onclick=()=>{
      if(owned)return buy();
      $('atelierNote').textContent=label+'「'+name+'」を購入して装着しますか？';
      list.replaceChildren();
      const yes=document.createElement('button'),no=document.createElement('button');
      yes.id='atelierBuy';yes.textContent=prices[i].toLocaleString('ja-JP')+' ptで購入';yes.onclick=buy;
      no.textContent='戻る';no.onclick=()=>render();list.append(no,yes);no.focus()
     };
     list.append(b)
    })
   })
  }catch{$('atelierNote').textContent='保存領域が使用できません。'}
 }
 function open(){render();shelf.showModal()}
 if(shelf?.showModal&&typeof HTMLDialogElement!=='undefined'){
  $('atelierOpen').onclick=open;$('atelierClose').onclick=()=>shelf.close();
  shelf.onclose=()=>$('atelierList').replaceChildren();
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
 const markup=`<dialog id="atelier" aria-labelledby="atelierTitle">
 <header><h2 id="atelierTitle">星飾りの工房</h2><button id="atelierClose" aria-label="工房を閉じる">×</button></header>
 <strong id="atelierFunds"></strong><p id="atelierNote" role="status"></p><div id="atelierList"></div></dialog>`;
 const style=`<style>
 #atelier{max-height:90dvh;width:min(440px,95vw);border:1px solid #c3a56d;background:linear-gradient(145deg,#253346,#0c101a 65%);color:#f9e8c4;padding:18px}
 #atelier::backdrop{background:#050c19d6}
 #atelier header{margin-bottom:6px}#atelier h2{font:600 20px serif;margin:0}
 #atelierFunds{font-size:20px;color:#ffe0a2}#atelierNote{font-size:13px;line-height:1.6}
 #atelierList{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
 #atelierList h3{grid-column:1/-1;margin:8px 0 0;font:600 15px serif}
 #atelierList button{border:1px solid var(--ink,#a58f6c);color:#f1e5ce;background:#0f1826;min-width:0;padding:8px 2px;font-size:14px}
 #atelierList #atelierBuy{grid-column:span 2;background:#e3c58f;color:#141722}
 #atelierList button[aria-pressed=true]{box-shadow:inset 0 0 13px var(--ink)}
 #atelierList button:disabled{opacity:.72}
 #atelierList button span{color:var(--ink);font-size:18px;margin-right:3px}
 #atelierList small{display:block;color:var(--ink);font-size:12px}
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
