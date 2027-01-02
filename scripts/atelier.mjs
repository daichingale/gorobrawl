// Spending is local, like mastery. Never decrement the lifetime score used
// for unlocks. Arena has no shared points, so it starts with new results.
// The first nine inventory IDs are permanent. New materials are appended in
// groups of three (aura, selection, result), so old purchases never move.
const MATERIALS=[
 ['蒼星','#77eaff','✧','夜明けまで消えない、北の星のかけらさ。','#c38d42','star',1],
 ['紅蓮','#ff986c','✹','炉の一番熱いところから、火をひとつ。','#b26b3d','flame',1],
 ['月華','#dcb1ff','☾','三日月はね、欠けてるから光が映えるのさ。','#bd9a71','moon',1],
 ['氷晶','#b5f4ff','❄','凍れる聖堂の窓からこぼれた氷晶だ。','#789dc5','crystal',1],
 ['翠森','#8be5a3','❧','古い森の蔓を銀細工に写したよ。','#72994f','leaf',1],
 ['薔薇','#ff9cbb','✿','花弁の形を一枚ずつ打ち出したんだ。','#b8798f','rose',1.25],
 ['深淵','#b6a0ff','◆','光すら飲み込む黒曜の欠片さ。','#67568e','obsidian',1.5],
 ['海王','#54d8dc','≋','波と真珠を深海の銀で縁取った。','#507e96','wave',1.25],
 ['雷紋','#f7e474','ϟ','雷を閉じ込めた黄玉だ。','#b39844','bolt',1.25],
 ['白銀','#e9f3ff','✦','騎士の銀装を、細かな羽根の形に。','#a1aebb','wing',1.5],
 ['黒鉄','#ffa86f','⬡','歯車の都から届いた黒鉄を使ったよ。','#716d75','gear',1.5],
 ['暁冠','#ffdf8a','♛','王都の朝を思わせる、一等の金細工だ。','#d4a33f','crown',2]
];
function inventoryId(kind,gem){return gem<3?kind*3+gem:9+(gem-3)*3+kind}
function inventoryKind(id){return id<9?Math.floor(id/3):(id-9)%3}
function inventoryGem(id){return id<9?id%3:3+Math.floor((id-9)/3)}
function installAtelier(materials,inventoryId,inventoryKind,inventoryGem){
 const types=['戦士の光','選択枠','戦績枠'];
 const prices=[3000,2000,4000];
 const rate=1000;
 const priceFor=(i,j)=>Math.round(prices[i]*materials[j][6]);
 const cost=owned=>owned.reduce((sum,id)=>sum+priceFor(inventoryKind(id),inventoryGem(id)),0);
 const shelf=$('atelier');
 let owner='',equipped=[0,0,0];
 const key=()=>GUEST_KEY+'.atelier.1.'+(profileKey?.slice(0,16)||'guest');
 function read(){
  const v=JSON.parse(localStorage.getItem(key())||'{}');
  const owned=Array.isArray(v.owned)?[...new Set(v.owned.filter(id=>Number.isInteger(id)&&id>=0&&id<materials.length*3))]:[];
  const items=types.map((_,i)=>{
   const j=v.items?.[i];return Number.isInteger(j)&&j>0&&j<=materials.length&&owned.includes(inventoryId(i,j-1))?j:0
  });
  const total=Number.isSafeInteger(v.total)?v.total:0;
  // Old purchases were paid for in battle points. Keep that debit frozen
  // so they neither use new currency nor become exchangeable again.
  const legacy=v.legacy??cost(owned),converted=v.converted??0;
  if(!Number.isSafeInteger(legacy)||legacy<0||legacy>cost(owned)||
     !Number.isSafeInteger(converted)||converted<0||converted>Math.floor(Math.max(0,total-legacy)/rate))throw Error('Invalid balance');
  return {owned,items,total,legacy,converted}
 }
 const unspent=v=>Math.max(0,v.total-v.legacy-v.converted*rate);
 const funds=v=>Math.max(0,v.converted-(cost(v.owned)-v.legacy));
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
    b.style.setProperty('--'+field+'Gem','"'+materials[n-1][2]+'"')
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
   return '　交換可能な対戦ポイント '+money(unspent(v))
  }catch{return '　交換用ポイントを保存できませんでした'}
 }
 let kind=0,gem=0,model=0;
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
   const balance=funds(v),account=owner,i=kind,j=gem,id=inventoryId(i,j);
   const [name,color,symbol,line]=materials[j],price=priceFor(i,j),owned=v.owned.includes(id),wearing=v.items[i]===j+1;
   $('atelierFunds').textContent=money(balance);
   $('atelierLine').textContent=line;
   view.dataset.kind=i;view.dataset.gem=j;view.style.setProperty('--ink',color);
   $('atelierMark').textContent=symbol;
   for(const b of $('atelierPages').children)b.setAttribute('aria-pressed',String(+b.dataset.page===Math.floor(j/3)));
   for(const b of $('atelierTypes').children)b.setAttribute('aria-pressed',String(+b.dataset.kind===i));
   for(const b of list.children){
    const item=+b.dataset.item,n=inventoryGem(item);
    b.hidden=inventoryKind(item)!==i||Math.floor(n/3)!==Math.floor(j/3);
    if(b.hidden)continue;
    b.setAttribute('aria-pressed',String(item===id));
    b.lastElementChild.textContent=v.items[i]===n+1?'装着中':v.owned.includes(item)?'所持済み':money(priceFor(i,n))
   }
   const label=types[i]+'「'+name+'」';
   msg.textContent=note||(confirming?label+'を購入して装着？　残り '+money(balance-price):
    ['対戦中、戦士の足元を彩る光','キャラ選択で自分の枠を彩る','リザルト画面を縁取る'][i]);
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
 function exchange(){
  const account=key(),shop=$('atelierShop'),desk=$('atelierDesk');
  const amount=$('atelierAmount'),accept=$('atelierConvert'),status=$('atelierPreview');
  const exit=note=>{
   desk.hidden=true;shop.hidden=false;$('atelierExchange').hidden=false;
   render(note);$('atelierExchange').focus({preventScroll:true})
  };
  $('atelierReturn').onclick=()=>exit('');
  try{
   const v=read(),available=unspent(v),limit=Math.floor(available/rate);
   shop.hidden=true;desk.hidden=false;$('atelierExchange').hidden=true;
   $('atelierSource').textContent=money(available);
   $('atelierLine').textContent='端数は預かっておくよ。次の一戦でまたおいで。';
   const need=priceFor(kind,gem)-funds(v);
   amount.value=String(Math.min(limit,need>0?need:1));
   amount.max=String(limit);
   amount.disabled=$('atelierMax').disabled=!limit;
   const preview=()=>{
    const n=amount.valueAsNumber;
    accept.disabled=!Number.isSafeInteger(n)||n<1||n>limit;
    status.textContent=!limit?'次の交換まで対戦ポイントがあと '+money(rate-available):
     accept.disabled?'1〜'+limit.toLocaleString('ja-JP')+' の整数を入力':
     '交換後　対戦 '+money(available-n*rate)+' ／ 装飾 '+money(funds(v)+n);
    accept.textContent=accept.disabled?'交換する':'対戦 '+money(n*rate)+' を交換する'
   };
   amount.oninput=preview;
   $('atelierMax').onclick=()=>{amount.value=String(limit);preview()};
   accept.onclick=()=>{
    preview();
    if(accept.disabled||desk.hidden)return;
    try{
     if(key()!==account)return exit('プロフィールが変わりました。');
     const current=read(),n=amount.valueAsNumber;
     if(unspent(current)!==available||funds(current)!==funds(v))return exit('残高が変わりました。もう一度ご確認ください。');
     current.converted+=n;
     localStorage.setItem(account,JSON.stringify(current));
     exit('装飾ポイントを '+money(n)+' 受け取りました。')
    }catch{exit('保存できなかったため、交換は確定していません。')}
   };
   preview();$('atelierReturn').focus({preventScroll:true})
  }catch{exit('保存領域が使用できません。')}
 }
 function setup(){
  shelf.replaceChildren($('atelierTemplate').content.cloneNode(true));
  $('atelierExchange').onclick=exchange;
  $('atelierClose').onclick=()=>shelf.close();
  $('atelierCancel').onclick=()=>render();
  $('atelierPrev').onclick=()=>cycle(-1);$('atelierNext').onclick=()=>cycle(1);

  types.forEach((label,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.kind=i;
   b.onclick=()=>{kind=i;render()};$('atelierTypes').append(b)
  });
  ['原初','自然','神秘','王宝'].forEach((label,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.page=i;
   b.onclick=()=>{gem=i*3;render()};$('atelierPages').append(b)
  });
  types.forEach((_,k)=>materials.forEach(([title,ink],n)=>{
   const b=document.createElement('button');b.type='button';b.dataset.item=inventoryId(k,n);
   b.style.setProperty('--ink',ink);
   b.dataset.material=n;
   const icon=n<3?'<i aria-hidden="true" style="background-position:'+n*50+'% '+k*50+'%"></i>':
    '<i class="new-jewel" aria-hidden="true" style="--jewelArt:var(--atelierArt'+(n+1)+');--jewelIcon:var(--atelierJewel'+(n+1)+')"></i>';
   b.innerHTML=icon+title+'<small></small>';
   b.onclick=()=>{gem=n;render()};
   $('atelierList').append(b)
  }))
 }
 function open(){
  if(shelf.open)return;
  if(!shelf.firstElementChild)setup();
  model=roomState?lobbyAvatarChoice:selected;
  if(!FIGHTERS[model]||!unlockedFighter(model))model=0;
  $('atelierDesk').hidden=true;$('atelierShop').hidden=false;$('atelierExchange').hidden=false;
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
   $('atelierAction').onclick=$('atelierConvert').onclick=$('atelierAmount').oninput=$('atelierMax').onclick=null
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
   const x=p.x+(i%2?1:-1)*(28+14*t),y=p.y-2-t*15;
   c.globalAlpha=.9*Math.sin(t*Math.PI);
   if(n===1){c.fillRect(x-3,y,7,1);c.fillRect(x,y-3,1,7)}
   else if(n===2){c.beginPath();c.moveTo(x,y-6);c.lineTo(x+3,y+2);c.lineTo(x-2,y+2);c.fill()}
   else if(n===3||n===8){c.beginPath();c.ellipse(x,y,4,1.6,t*5,0,7);c.fill()}
   else if(n===4||n===7||n===10){c.beginPath();c.moveTo(x,y-4);c.lineTo(x+3,y);c.lineTo(x,y+4);c.lineTo(x-3,y);c.fill()}
   else if(n===5||n===6){c.beginPath();c.ellipse(x,y,2.7,4,t*5,0,7);c.fill()}
   else if(n===9){c.fillRect(x-1,y-4,2,5);c.fillRect(x+1,y,4,2)}
   else {c.fillRect(x-3,y,7,1);c.fillRect(x,y-3,1,7);c.fillRect(x-1,y-1,3,3)}
  }
  c.restore()
 }
 return {open,restore,credit,effect}
}

// Only the border strips are painted (no center fill). Orient the corner
// artwork on a square sheet, then use a fixed-width nine-slice on each card.
function filigree(){
 const cuts={
  star:'M0-11 2-3 8-7 4-1 11 0 3 2 6 7 1 4 0 11-2 3-8 7-4 0-9-5-2-3Z',
  flame:'M-1-11Q8-6 5 0L8-3Q11 8 0 10Q-11 7-7-4L-4 0Q0-3-1-11Z',
  moon:'M5-9A10 10 0 1 0 10 4Q-4 6 5-9Z',
  crystal:'M0-12 7-5 7 5 0 12-7 5-7-5Z M0-12V12M-7-5 7 5M7-5-7 5',
  leaf:'M-9 9Q-12-9 10-10Q10 10-9 9Z M-9 9 6-6',
  rose:'M0-4C-10-14-16 1-6 4C-10 15 3 15 3 7C12 15 17 1 7 0C12-10 1-14 0-4Z',
  obsidian:'M0-12 9-3 6 7 0 12-6 7-9-3Z',
  wave:'M-11 5Q-5-11 1-4T11-3Q5 7-1 3T-11 5Z',
  bolt:'M2-12-8 2H-1L-3 12 10-4H3Z',
  wing:'M-10 9Q-10-9 11-11L4-5 10-6 2 1 7 0-2 7Z',
  gear:'M-5-12H5L6-7 11-6 12 3 7 5 5 11H-5L-7 6-12 4-11-5-6-7Z M0-4A4 4 0 1 1 0 4A4 4 0 1 1 0-4Z',
  crown:'M-11-7-5 0 0-11 5 0 11-7 8 9H-8Z'
 };
 const ornaments={
  star:'M4 38Q7 16 18 18T38 4M10 36Q6 10 36 10',
  flame:'M4 38Q2 20 16 22Q10 10 22 16T38 4',
  moon:'M4 38Q-1 12 18 18Q12-1 38 4',
  crystal:'M5 38 10 24 24 10 38 5M11 31 14 17 31 11',
  leaf:'M4 38Q17 35 9 20Q35 17 38 4M8 22Q22 20 20 8',
  rose:'M4 38Q25 30 15 18Q30 25 38 4M8 30Q1 17 16 15Q17 1 30 8',
  obsidian:'M4 38 8 20 20 8 38 4M12 34 16 24 24 16 34 12',
  wave:'M4 38Q20 34 10 22Q30 27 30 10Q34 20 38 4',
  bolt:'M4 38 12 23 8 20 22 12 20 8 38 4',
  wing:'M4 38Q7 12 38 4M9 31 20 22 30 9M4 24 16 15 24 4',
  gear:'M4 38V29H10V23H16V16H23V10H29V4H38',
  crown:'M4 38 8 25 17 28 15 15 28 17 25 8 38 4'
 };
 const rules=MATERIALS.map(([name,color,symbol,line,metal,shape],i)=>{
  const corner='<path d="M0 0H40L28 6H17L6 17V28L0 40Z" fill="url(#metal)"/>'+
   '<path d="'+ornaments[shape]+'" stroke="url(#metal)" stroke-width="2.6" fill="none"/>'+
   '<path d="M1 13 13 1 26 13 13 26Z" fill="#080f1b" stroke="url(#metal)" stroke-width="2"/>'+
   '<path d="'+cuts[shape]+'" transform="translate(13 13) scale(.82)" fill-rule="evenodd" fill="url(#gem)" stroke="'+color+'" stroke-width=".35"/>'+
   '<path d="M27 4 37 6 26 9 23 6ZM4 27 6 37 9 26 6 23Z" fill="'+color+'"/>';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">'+
   '<defs><linearGradient id="metal" x2=".8" y2="1"><stop stop-color="#fff8d5"/><stop offset=".28" stop-color="'+metal+'"/><stop offset=".56" stop-color="#fff0c9"/><stop offset="1" stop-color="'+metal+'"/></linearGradient>'+
   '<radialGradient id="gem"><stop stop-color="#fff"/><stop offset="1" stop-color="'+color+'"/></radialGradient></defs>'+
   [0,90,180,270].map(a=>'<g transform="rotate('+a+' 60 60)">'+corner+
   '<path stroke="'+metal+'" stroke-width="3" d="M35 2H85"/><path stroke="'+color+'" stroke-width="1.2" d="M35 6H85"/></g>').join('')+'</svg>';
  const n=i+1,url='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  const jewel=i<3?'': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">'+
   '<defs><radialGradient id="halo"><stop stop-color="'+color+'" stop-opacity=".5"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></radialGradient>'+
   '<linearGradient id="setting" x2=".8" y2="1"><stop stop-color="#fff6d6"/><stop offset=".28" stop-color="'+metal+'"/><stop offset=".56" stop-color="#f9edc1"/><stop offset="1" stop-color="#352a33"/></linearGradient>'+
   '<linearGradient id="stone" x1=".15" y1="0" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".23" stop-color="'+color+'"/><stop offset=".62" stop-color="'+color+'"/><stop offset="1" stop-color="#10182f"/></linearGradient></defs>'+
   '<circle cx="48" cy="48" r="38" fill="url(#halo)"/><circle cx="48" cy="48" r="29" stroke="url(#setting)" stroke-width="2" fill="#101a2b"/>'+
   '<circle cx="48" cy="48" r="26" stroke="'+color+'" stroke-opacity=".55" stroke-width=".7" stroke-dasharray="3 2" fill="none"/>'+
   [0,90,180,270].map(a=>'<g transform="rotate('+a+' 48 48)"><path d="M48 10 56 23 48 27 40 23Z" fill="url(#setting)" stroke="#241d25"/><path d="M44 18 48 13 52 18 48 22Z" fill="'+color+'"/><path d="M18 32Q17 16 32 18M18 28Q23 23 28 18" stroke="url(#setting)" fill="none" stroke-width="1.3"/></g>').join('')+
   '<path d="'+cuts[shape]+'" transform="translate(48 48) scale(1.96)" fill-rule="evenodd" fill="url(#stone)" stroke="url(#setting)" stroke-width=".8"/>'+
   '<path d="M30 37 45 29 38 41Z" fill="#fff" opacity=".6"/><path d="M63 57 65 50 67 57 74 59 67 61 65 68 63 61 56 59Z" fill="#fff5d5" opacity=".85"/></svg>';
  return {n,url,jewel:jewel?'url("data:image/svg+xml,'+encodeURIComponent(jewel)+'")':'none',css:'body[data-pick-trim="'+n+'"]{--pickArt:var(--atelierArt'+n+')}body[data-result-trim="'+n+'"]{--resultArt:var(--atelierArt'+n+')}#atelierView[data-gem="'+i+'"]{--sampleArt:var(--atelierArt'+n+')} '};
 });
 return ':root{'+rules.map(({n,url,jewel})=>'--atelierArt'+n+':'+url+';--atelierJewel'+n+':'+jewel+';').join('')+'}'+rules.map(x=>x.css).join('')
}

export function atelier(html){
 const markup=`<dialog id="atelier" aria-labelledby="atelierTitle"></dialog>
 <template id="atelierTemplate">
 <header><h2 id="atelierTitle">星飾りの工房</h2><button id="atelierClose" aria-label="工房を閉じる">×</button></header>
 <div class="forge">
 <div id="atelierView">
 <div class="mirror">
 <div class="model"><b id="atelierMark"></b><i></i><i></i><i></i><i></i></div>
 <div class="switch"><button id="atelierPrev" aria-label="前の戦士">‹</button><span id="atelierName"></span><button id="atelierNext" aria-label="次の戦士">›</button></div>
 </div>
 <div class="smith"><b>鍛冶師　ゼナ</b><div id="atelierLine"></div></div>
 </div>
 <div class="catalog">
 <div class="purse"><span>装飾ポイント　<strong id="atelierFunds"></strong></span><button id="atelierExchange">交換所 ›</button></div>
 <div id="atelierShop">
 <div id="atelierTypes"></div><div id="atelierPages" aria-label="宝飾シリーズ"></div><div id="atelierList"></div>
 <div id="atelierNote" role="status"></div>
 <div class="checkout"><button id="atelierCancel" hidden>戻る</button><button id="atelierAction"></button></div>
 </div>
 <div id="atelierDesk" hidden>
 <h3>王都の交換所</h3>
 <div class="rate">対戦 1,000 pt　→　装飾 1 pt</div>
 <p>交換できる対戦ポイント　<b id="atelierSource"></b></p>
 <div class="checkout"><label for="atelierAmount">受取額（pt）</label><input type="number" min="1" step="1" inputmode="numeric" id="atelierAmount"><button id="atelierMax">最大</button></div>
 <p id="atelierPreview" role="status"></p>
 <div class="checkout"><button id="atelierReturn">戻る</button><button id="atelierConvert"></button></div>
 <footer>交換は取り消せません。累計戦績と解放条件には影響しません。</footer>
 </div>
 <footer>この端末のプロフィール別に保存</footer>
 </div></div></template>`;
 const style=`<style>
 #atelier{width:min(900px,96vw);max-width:none;max-height:94dvh;border:1px solid #af8953;border-radius:6px;background:#080f1b;color:#fff1d8;padding:0;overflow:auto;overscroll-behavior:contain;font-family:serif;contain:layout paint}
 #atelier::backdrop{background:#030711e0}
 #atelier header,#atelier .switch,#atelier .checkout{display:flex;align-items:center;gap:8px}
 #atelier header{background:linear-gradient(115deg,#30271f,#101721 50%);padding:5px 9px 5px 16px;border-bottom:1px solid #806039;margin:0}
 #atelier h2{font:600 clamp(16px,4vw,22px) serif;letter-spacing:.06em;margin:0 auto 0 0}
 #atelier .purse{display:flex;align-items:center;justify-content:space-between;font-size:13px;border-bottom:1px solid #947144;padding:4px 0}
 #atelier #atelierExchange{border:1px solid #af8d57;background:#312617;color:#ffde9f;padding:0 12px;height:40px}
 #atelierDesk{font-size:14px;text-align:center}
 #atelierDesk h3{margin:12px 0}
 #atelierDesk .rate{padding:9px;background:linear-gradient(90deg,transparent,#423421,transparent);color:#ffda91;font-size:16px}
 #atelierDesk p{margin:10px 0;line-height:1.5}
 #atelier #atelierAmount{width:38%;min-width:0;background:#080f1b;border:1px solid #92744d;color:white;font:16px Georgia;height:44px;text-align:center}
 #atelier #atelierConvert{flex:3;background:#f2d39c;color:#19131a}
 #atelier #atelierConvert:disabled{opacity:.55}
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
 #atelierModel{display:block;position:relative;z-index:1;width:100%;height:auto}
 #atelierMark{position:absolute;left:4px;top:1px;color:var(--ink)}
 #atelierView[data-kind="0"] #atelierMark{display:none}
 #atelierView[data-kind="1"] .model,#atelierView[data-kind="2"] .model{outline:3px double var(--ink);box-shadow:inset 0 0 14px color-mix(in srgb,var(--ink) 50%,transparent);background:#111b2a}
 #atelierView[data-kind="2"] .model{width:96%;outline:4px double var(--ink);outline-offset:-4px}
 #atelierView[data-kind="2"] .model:after{content:"VICTORY";position:absolute;bottom:5px;color:#ffe0a2;font:600 12px Georgia;letter-spacing:.15em;text-shadow:0 1px 4px black}
 #atelierView[data-kind="2"] canvas{width:110px}
 #atelierView[data-kind="2"] #atelierMark{inset:5px auto auto 7px;text-shadow:0 0 8px var(--ink)}
 #atelierView[data-kind="0"] i{position:absolute;left:3%;top:78%;width:9px;height:9px;background:var(--ink);animation:forgeRise 1.8s infinite linear;clip-path:polygon(40% 40%,50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%)}
 #atelierView[data-gem="1"] i{clip-path:polygon(40% 0,85% 100%,10% 100%)}
 #atelierView[data-gem="2"] i{clip-path:ellipse(48% 22%)}
 #atelierView i:nth-of-type(2){left:91%;top:78%;animation-delay:-.45s}
 #atelierView i:nth-of-type(3){left:8%;top:88%;animation-delay:-.9s}
 #atelierView i:nth-of-type(4){left:88%;top:92%;animation-delay:-1.35s}
 @keyframes forgeRise{0%,100%{opacity:0}50%{opacity:1;transform:translate(2px,-8px)}100%{transform:translateY(-18px)}}
 @media(prefers-reduced-motion:reduce){#atelierView i{animation:none!important}}
 #atelier .catalog{min-width:0;padding:18px;border-left:1px solid #86683e;background:radial-gradient(ellipse at top,#202e40,transparent 80%)}
 #atelierTypes,#atelierList{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 #atelierTypes{border-bottom:1px solid #786749;margin-bottom:5px}
 #atelierTypes button{height:44px;color:#c7c3bc;font-size:15px}
 #atelierTypes [aria-pressed=true]{background:linear-gradient(transparent,#e8b25033);box-shadow:inset 0 -3px #f3c777;color:#ffe5ae}
 #atelierPages{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:0 0 7px}
 #atelier #atelierPages button{min-height:34px;color:#bdb8b1;font-size:13px;border:1px solid #3b4550;border-radius:3px}
 #atelier #atelierPages [aria-pressed=true]{color:#ffdfa6;border-color:#b59152;background:#433620}
 #atelierList button{background:#090f19;border:1px solid #4e535f;padding:4px 0 9px;font-size:16px;letter-spacing:.09em;border-radius:4px}
 #atelierList i{display:block;margin:auto;width:96%;max-width:134px;aspect-ratio:1;background:url('/eldias/jewels.webp') 0 0/300% 300%;clip-path:inset(2% 0 4%)}
 #atelierList .new-jewel{display:grid;place-items:center;clip-path:none;box-sizing:border-box;border:1px solid var(--ink);border-image:var(--jewelArt) 40 / 13px stretch;background:var(--jewelIcon) center/92% 92% no-repeat,radial-gradient(ellipse at center,color-mix(in srgb,var(--ink) 26%,#101a28),#080d15 72%);color:var(--ink);font-style:normal}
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
  #atelierTypes{margin-bottom:5px}
  #atelierList i{max-width:clamp(74px,13dvh,120px)}
  #atelierNote{padding:9px 0;font-size:13px;min-height:39px}
  #atelier footer{margin-top:7px}
 }
 @media(min-width:761px) and (max-height:510px){
  #atelierView{min-height:280px}
  #atelierList i{max-width:70px}
  #atelier .catalog{padding:0 10px 3px}
  #atelier .purse{padding:0}
  #atelierTypes button{height:38px}
  #atelierDesk p,#atelierDesk h3{margin:2px 0}
  #atelierList i{height:58px;width:58px}
  #atelierTypes{margin-bottom:4px}
  #atelier #atelierPages button{min-height:30px}
  #atelierNote{padding:6px 0;min-height:34px}
  #atelier footer{margin-top:4px}
 }
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu #roster [data-pick=P1],
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu .duel-side:first-child .choice-trigger{
  outline:3px double var(--pickTrim);outline-offset:-2px}
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu .duel-side:first-child .side-label:before{content:var(--pickGem);color:var(--pickTrim);margin-right:4px}
 body[data-result-trim]:not([data-result-trim="0"]) #game #overlay[data-result=true]{
  outline:4px double var(--resultTrim);outline-offset:-3px}
 .atelierFrame{display:none}
 ${filigree()}
 /* Draw on the actual border, not the rotated choice-menu arrow pseudo-element.
    Keep the entire central image and label area free of ornament geometry. */
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu #roster .fighter[data-pick=P1],
 body[data-pick-trim]:not([data-pick-trim="0"]) #arenaOnlinePicker #arenaOnlinePickerGrid .arena-picker-card[aria-pressed=true]{
  border-image:var(--pickArt) 40 / 4px stretch}
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu .duel-side:first-child .choice-trigger,
 body[data-pick-trim]:not([data-pick-trim="0"]) #onlineFighterPick{
  border-image:var(--pickArt) 40 / 7px stretch}
 #atelierView:not([data-kind="0"]) .model{
  border:1px solid transparent;border-image:var(--sampleArt) 40 / 7px stretch;box-shadow:none}
 #atelierView:not([data-kind="0"]) #atelierMark{display:none}
 body[data-result-trim]:not([data-result-trim="0"]) #game #overlay[data-result=true] .atelierFrame{
  display:block;position:absolute;inset:2px;pointer-events:none;z-index:4;border:1px solid transparent;
  border-image:var(--resultArt) 40 / 8px stretch}
 </style>`;
 return html.replace('</head>',style+'</head>').replace('<div class="title-secondary">','$&<button type="button" id="atelierOpen">装飾工房</button>')
  .replace('<section id="game"',markup+'<section id="game"')
  .replace('<div id="victoryArt" hidden></div>','$&<span class="atelierFrame" aria-hidden="true"></span>')
  .replace('function readyChallenges(){',()=> 'const atelier=('+installAtelier+')('+JSON.stringify(MATERIALS)+','+inventoryId+','+inventoryKind+','+inventoryGem+');\nfunction readyChallenges(){')
  .replace('function storeProfileKey(key){profileKey=key;','$&atelier.restore();')
  .replace('avatar(c,p,p.x,p.y,.92,p.face,m.frame);','atelier.effect(c,p,m);$&')
}
