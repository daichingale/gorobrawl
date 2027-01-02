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
function inventoryId(kind,gem){return kind>=3?36+(kind-3)*12+gem:gem<3?kind*3+gem:9+(gem-3)*3+kind}
function inventoryKind(id){return id>=36?3+Math.floor((id-36)/12):id<9?Math.floor(id/3):(id-9)%3}
function inventoryGem(id){return id>=36?(id-36)%12:id<9?id%3:3+Math.floor((id-9)/3)}
function installAtelier(materials,inventoryId,inventoryKind,inventoryGem,drawAura,root){
 const types=['戦士の光','選択バナー','戦績バナー','登場','撃墜・勝利','使い魔','武器の光','挨拶・ポーズ','プロフィール'];
 const prices=[3000,2000,4000,2500,3500,3000,2000,1500,2000];
 const rate=1000;
 const priceFor=(i,j)=>Math.round(prices[i]*materials[j][6]);
 const cost=owned=>owned.reduce((sum,id)=>sum+priceFor(inventoryKind(id),inventoryGem(id)),0);
 const shelf=$('atelier');
 let owner='',equipped=[0,0,0];
 const key=()=>GUEST_KEY+'.atelier.1.'+(profileKey?.slice(0,16)||'guest');
 function read(){
  const v=JSON.parse(localStorage.getItem(key())||'{}');
  const owned=Array.isArray(v.owned)?[...new Set(v.owned.filter(id=>Number.isInteger(id)&&id>=0&&id<materials.length*types.length))]:[];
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
  const previous=owner&&packed();
  owner=key();equipped=v.items;
  dress($('profileButton'),equipped[8]);dress($('profileDialogTitle'),equipped[8]);
  if(previous&&previous!==packed()&&typeof roomState!=='undefined'&&roomState)roomSend({type:'look',look:packed()});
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
  try{apply(read())}catch{apply({items:types.map(()=>0)})}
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
 let kind=0,gem=0,model=0,previewRAF=0,previewHit=-Infinity;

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
 function preview(){
  if(previewRAF||!shelf.open||[1,2,8].includes(kind))return;
  const cv=$('atelierAura');
  if(!cv)return;
  const ctx=cv.getContext('2d');
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick=now=>{
   previewRAF=0;
   if(!shelf.open||[1,2,8].includes(kind)||!cv.isConnected)return;
   ctx.clearRect(0,0,cv.width,cv.height);
   const t=reduced?18:(now-previewHit)/16.67,progress=(t%62)/62;
   if(kind===5)pet(ctx,gem+1,75,126,119,-1,t,preview);
   else if(kind===6)weapon(ctx,77,75,1,gem+1,progress);
   else if(kind>=3)burst(ctx,75,65,gem+1,progress,57);
   else drawAura(ctx,cv.width/2,cv.height-13,reduced?18:now/16.67,materials[gem][1],gem+1,1.05,reduced?0:Math.max(0,1-(now-previewHit)/700));
   if(!reduced)previewRAF=requestAnimationFrame(tick)
  };
  tick(performance.now())
 }
 function replay(){
  previewHit=performance.now();
  const modelCanvas=$('atelierModel');pose(modelCanvas,0);void modelCanvas.offsetWidth;pose(modelCanvas,kind===7?gem+1:0);
  const view=$('atelierView');
  view.classList.remove('showcase');void view.offsetWidth;view.classList.add('showcase');
  preview()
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
   $('atelierReplay').textContent=i===0?'撃墜演出を試す':'登場演出を試す';
   $('atelierAura').hidden=[1,2,8].includes(i);
   pose($('atelierModel'),i===7?j+1:0);
   $('atelierSet').textContent=name+' 一式　'+types.filter((_,k)=>v.owned.includes(inventoryId(k,j))).length+'/9';
   $('atelierReplay').textContent=i===7?greetings[j]:i===0?'撃墜演出を試す':'演出を試す';
   if(![1,2,8].includes(i))preview();else if(previewRAF){cancelAnimationFrame(previewRAF);previewRAF=0}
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
    (i===5?pets[j]+' ・ ':'')+descriptions[i]);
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
  $('atelierReplay').onclick=replay;
  $('atelierSet').onclick=()=>{try{collection()}catch{render('保存領域を確認してください。')}};
  $('atelierPrev').onclick=()=>cycle(-1);$('atelierNext').onclick=()=>cycle(1);

  types.forEach((label,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.kind=i;
   b.onclick=()=>{kind=i;render();replay()};$('atelierTypes').append(b)
  });
  ['原初','自然','神秘','王宝'].forEach((label,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.page=i;
   b.onclick=()=>{gem=i*3;render();replay()};$('atelierPages').append(b)
  });
  types.forEach((_,k)=>materials.forEach(([title,ink],n)=>{
   const b=document.createElement('button');b.type='button';b.dataset.item=inventoryId(k,n);
   b.style.setProperty('--ink',ink);
   b.dataset.material=n;
   b.style.setProperty('--itemScene','var(--atelierScene'+(n+1)+')');
   b.style.setProperty('--jewelArt','var(--atelierArt'+(n+1)+')');
   b.innerHTML='<i class="scene-card" aria-hidden="true"></i>'+title+'<small></small>';
   b.onclick=()=>{gem=n;render();replay()};
   if(k===5){const icon=document.createElement('em');icon.className='atelierPet';sprite(icon,n);b.firstElementChild.append(icon)}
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
  const aura=document.createElement('canvas');aura.id='atelierAura';aura.width=150;aura.height=130;aura.setAttribute('aria-hidden','true');
  $('atelierAura')?.remove();$('atelierMark').before(aura);
  const cv=document.createElement('canvas');cv.id='atelierModel';cv.width=130;cv.height=120;
  $('atelierModel')?.remove();$('atelierMark').after(cv);
  render();paint();shelf.showModal();shelf.scrollTop=0;replay()
 }
 if(shelf?.showModal&&typeof HTMLDialogElement!=='undefined'){
  $('atelierOpen').onclick=open;
  shelf.onclose=()=>{
   if(shelf.open)return;
   $('atelierModel')?.remove();$('atelierAura')?.remove();
   if(previewRAF){cancelAnimationFrame(previewRAF);previewRAF=0}
   $('atelierAction').onclick=$('atelierConvert').onclick=$('atelierAmount').oninput=$('atelierMax').onclick=null
  };
 }
 const pets=['星フクロウ','仔竜','月ウサギ','氷狐','若鹿','薔薇猫','夜コウモリ','海竜','雷ネズミ','銀翼獣','時計甲虫','王冠ライオン'];
 const greetings=['星に誓う！','燃えてきた！','良い夜を','冷静に！','よろしく！','ごきげんよう','闇へようこそ','波に乗ろう！','いくぞ！','健闘を！','準備完了！','勝負だ！'];
 const descriptions=['足元に光が舞い、撃墜に反応','選択画面とリング席の背景','戦績を彩る背景','開戦時に紋章が出現','撃墜時の祝福と勝利の光','王都とロビーで一緒に行動','攻撃時に輝く宝石と斬撃の軌跡','王都の挨拶と勝利ポーズ','プロフィールとロビーの動く背景'];
 const packed=()=>types.map((_,i)=>(equipped[i]||0).toString(16)).join('');
 const unpack=s=>typeof s==='string'&&/^[0-9abc]{9}$/.test(s)?Array.from(s,x=>parseInt(x,16)):[];
 const color=n=>materials[n-1]?.[1]||'#fff';
 let atlas;
 function pet(c,n,x,y,size,dir,t,refresh){
  if(!n||typeof Image==='undefined')return;
  if(!atlas){atlas=new Image();atlas.crossOrigin='anonymous';atlas.src=root+'atelier/familiars.webp'}
  if(!atlas.naturalWidth){if(refresh&&!atlas.complete)atlas.onload=refresh;return}
  c.save();c.translate(x,y+Math.sin(t*.1)*2);c.scale(dir,1);
  c.drawImage(atlas,(n-1)%4*120,Math.floor((n-1)/4)*120,120,120,-size/2,-size,size,size);c.restore()
 }
 function town(c,member,x,y,dir,t,wave,self,refresh){
  const a=self?equipped:unpack(member?.look);
  pet(c,a[5],x-dir*33,y-1,wave?36:29,dir,t,refresh);
  if(wave&&a[7])burst(c,x,y-25,a[7],(t%60)/60,34);
  return wave?greetings[a[7]-1]||'よろしく！':member?.label||'旅人'
 }
 function dress(el,n){
  if(!el?.style?.setProperty)return;
  if(n){el.style.setProperty('--portraitScene','var(--atelierScene'+n+')');el.dataset.regalia=String(n)}
  else if(el.dataset.regalia){delete el.dataset.regalia;el.style.removeProperty('--portraitScene')}
 }
 function seat(el,v){const a=unpack(v?.look);dress(el,a[1]||a[8]);dress(el.querySelector?.('[id^=seatName]'),a[1]?a[8]:0)}
 function actor(node,v){
  const a=unpack(v.look);dress(node.label,a[8]);
  if(a[5]){
   if(!node.pet){node.pet=document.createElement('i');node.pet.className='atelierPet';node.el.appendChild(node.pet)}
   sprite(node.pet,a[5]-1)
  }else if(node.pet){node.pet.remove();node.pet=null}
 }
 function sprite(el,j){el.style.backgroundPosition=(j%4)*100/3+'% '+Math.floor(j/4)*50+'%'}
 function burst(c,x,y,n,t,r){
  c.save();c.translate(x,y);c.strokeStyle=color(n);c.fillStyle=color(n);c.globalAlpha=.85*(1-t*t);
  c.rotate(t*(n%2?1:-1));const count=5+n%5;
  for(let i=0;i<count;i++){
   c.rotate(Math.PI*2/count);c.save();c.translate(r*(.68+.45*t),0);
   if(n%3===0){c.beginPath();c.ellipse(0,0,6,2,t*4,0,7);c.fill()}
   else if(n%3===1){c.rotate(.785);c.strokeRect(-3,-3,6,6)}
   else{c.beginPath();c.moveTo(-6,0);c.lineTo(7,-3);c.lineTo(4,2);c.fill()}
   c.restore()
  }
  c.restore()
 }
 function weapon(c,x,y,dir,n,t){
  c.save();c.translate(x,y);c.scale(dir,1);c.rotate(-.9+t*1.55);
  c.strokeStyle=color(n);c.globalAlpha=.7;c.lineWidth=2;
  c.beginPath();c.arc(0,0,39,-.85,.12);c.stroke();
  c.translate(39,0);c.rotate(.785);c.fillStyle=color(n);c.fillRect(-4,-4,8,8);
  c.strokeStyle='#fff1bd';c.lineWidth=1;c.strokeRect(-4,-4,8,8);c.fillStyle='white';c.fillRect(-2,-2,3,3);c.restore()
 }
 function look(i){
  if(mode==='online')return unpack(roomState?.seats?.[i]?.look);
  return i===(mode==='party'?match?.seat??0:0)?equipped:[]
 }
 const pulses=[];
 function effect(c,p,m){
  if(typeof gameUI!=='undefined'&&gameUI.prefs.Particles===false)return;
  const a=mode==='party'?(p.i===m.seat?equipped:[]):look(p.i);
  const frame=m.frame,ko=p.stats?.ko||0;
  let state=pulses[p.i];
  if(!state||state.frame>frame||state.ko>ko||m.count>0||state.seed!==m.s?.seed)
   state=pulses[p.i]={frame,ko,seed:m.s?.seed,hit:-Infinity};
  if(ko>state.ko)state.hit=frame;
  state.frame=frame;state.ko=ko;
  const age=frame-state.hit;
  if(a[3]&&m.count>0&&m.count<=100)burst(c,p.x,p.y-32,a[3],1-m.count/100,49);
  if(a[4]&&age<40)burst(c,p.x,p.y-33,a[4],age/40,50);
  if(p.inv||p.dodge)return;
  if(a[6]&&p.attack)weapon(c,p.x,p.y-31,p.face||1,a[6],Math.min(1,(p.attack.t||0)/Math.max(8,p.attack.start+p.attack.active||16)));
  if(a[0])drawAura(c,p.x,p.y,frame,color(a[0]),a[0],1,Math.max(0,1-age/40))
 }
 function pose(el,n){
  if(!el?.dataset)return;
  if(n)el.dataset.salute=String(1+(n-1)%4);else delete el.dataset.salute
 }
 function victory(box,winners){
  const a=winners.length?look(winners[0].i):[];
  dress(box,a[2]);
  if(a[4]){box.style.setProperty('--cheer',color(a[4]));box.dataset.cheer='1'}else delete box.dataset.cheer;
  winners.forEach((p,i)=>pose(box.children[i],look(p.i)[7]))
 }
 function collection(){
  const account=key(),j=gem,v=read(),missing=types.filter((_,k)=>!v.owned.includes(inventoryId(k,j)));
  const cost=types.reduce((s,_,k)=>s+(v.owned.includes(inventoryId(k,j))?0:priceFor(k,j)),0);
  const action=$('atelierAction');
  $('atelierNote').textContent=materials[j][0]+' 一式　'+(missing.length?'未所持 '+missing.length+' 点を購入して':'所持済みの9点を')+'装着しますか？';
  $('atelierCancel').hidden=false;
  action.disabled=funds(v)<cost;
  action.textContent=action.disabled?'あと '+money(cost-funds(v)):cost?money(cost)+' で一括購入':'一式を装着';
  action.onclick=()=>{
   try{
    const next=read();
    if(account!==key()||JSON.stringify(next)!==JSON.stringify(v)||funds(next)<cost)return render('残高や装備が変わりました。');
    types.forEach((_,k)=>{const id=inventoryId(k,j);if(!next.owned.includes(id))next.owned.push(id);next.items[k]=j+1});
    localStorage.setItem(account,JSON.stringify(next));render('一式を装着しました。')
   }catch{render('装備を保存できませんでした。')}
  }
 }
 if(shelf?.showModal)restore();
 return {open,restore,credit,effect,packed,town,seat,actor,victory}
}
// Fixed-cost cosmetic VFX. Drawn before avatar(), entirely independent of
// collision, damage, hitstop, RNG and the online simulation.
function drawAtelierAura(c,x,y,frame,color,n,scale=1,surge=0){
 c.save();c.translate(x,y);c.scale(scale,scale);
 c.strokeStyle=color;c.fillStyle=color;c.lineWidth=1.4;
 const circle=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()};
 const ring=(rx,ry,a)=>{c.beginPath();c.ellipse(0,0,rx,ry,0,a,a+Math.PI*1.55);c.stroke()};
 const poly=(points,fill=true)=>{c.beginPath();for(let i=0;i<points.length;i+=2)i?c.lineTo(points[i],points[i+1]):c.moveTo(points[i],points[i+1]);if(fill){c.closePath();c.fill()}else c.stroke()};
 // The low floor motif creates the identity even when particles are between beats.
 c.globalAlpha=.44+.28*surge;
 switch(n){
  case 1: ring(31+8*surge,8,frame*.018);ring(24,5,-frame*.022);break;
  case 2: for(let j=0;j<3;j++)ring(17+j*7,5+j*1.5,frame*.03+j);break;
  case 3: ring(35,10,frame*.016);c.globalAlpha*=.55;ring(29,7,frame*.016+.6);break;
  case 4: for(const sign of [-1,1])poly([sign*13,1,sign*21,-9,sign*29,0,sign*38,-6],false);break;
  case 5: for(const sign of [-1,1]){c.beginPath();c.moveTo(sign*8,2);c.quadraticCurveTo(sign*25,-11,sign*36,0);c.stroke()}break;
  case 6: ring(32,8,frame*.009);break;
  case 7: ring(34,8,-frame*.024);ring(27,5,frame*.024);break;
  case 8: ring(17+(frame%42)*.42,5+(frame%42)*.12,0);ring(34,9,Math.PI);break;
  case 9: poly([-38,0,-21,-5,-12,1,4,-7,15,0,28,-6,38,0],false);break;
  case 10: for(const sign of [-1,1]){c.beginPath();c.moveTo(sign*4,1);c.quadraticCurveTo(sign*28,3,sign*38,-13);c.stroke()}break;
  case 11: ring(35,9,frame*.023);for(let i=0;i<8;i++){const a=i*Math.PI/4+frame*.023;poly([30*Math.cos(a),8*Math.sin(a),35*Math.cos(a),11*Math.sin(a)],false)}break;
  case 12: ring(37,10,0);ring(29,7,Math.PI);break;
 }
 for(let i=0;i<6;i++){
  const t=((frame+13*i)%78)/78,side=i%2?1:-1;
  const dx=side*(22+14*t+surge*9),dy=-3-t*(13+12*surge);
  c.save();c.translate(dx,dy);c.globalAlpha=(.48+.45*surge)*Math.sin(t*Math.PI);
  switch(n){
   case 1: c.rotate(t*3);poly([0,-6,1.8,-1.8,6,0,1.8,1.8,0,6,-1.8,1.8,-6,0,-1.8,-1.8]);break;
   case 2: c.beginPath();c.moveTo(-3,4);c.quadraticCurveTo(-7,-1,0,-8);c.quadraticCurveTo(-1,-1,4,-4);c.quadraticCurveTo(8,5,0,6);c.fill();break;
   case 3: c.rotate(t*2);c.beginPath();c.arc(0,0,5,-1.1,2.75);c.quadraticCurveTo(-1,-1,2,-5);c.fill();break;
   case 4: c.rotate(side*.3);poly([0,-9,4,-2,2,5,-3,2,-4,-3]);c.globalAlpha*=.7;c.strokeStyle='#effcff';poly([0,-8,0,4],false);break;
   case 5: c.rotate(side*t*4);c.beginPath();c.moveTo(-4,4);c.quadraticCurveTo(-5,-6,5,-5);c.quadraticCurveTo(5,4,-4,4);c.fill();break;
   case 6: c.rotate(side*t*5);c.beginPath();c.ellipse(0,0,3.5,6,.6,0,Math.PI*2);c.fill();break;
   case 7: c.rotate(t*6);poly([0,-6,5,-1,2,5,-5,2]);c.globalAlpha*=.85;c.strokeStyle='#f0d7ff';poly([0,-6,0,5],false);break;
   case 8: circle(0,0,1.5+3*t);c.fillRect(-1,-2,1,1);break;
   case 9: c.lineWidth=2;poly([-2,-6,2,-2,-1,0,4,4],false);break;
   case 10: c.rotate(side*t*5);c.beginPath();c.moveTo(-5,6);c.quadraticCurveTo(-7,-5,6,-6);c.quadraticCurveTo(3,2,-5,6);c.fill();poly([-5,6,3,-3],false);break;
   case 11: c.rotate(frame*.045+i);circle(0,0,4);for(let j=0;j<4;j++){c.rotate(Math.PI/2);c.fillRect(3,-1,3,2)}break;
   case 12: c.rotate(side*t*3);poly([-6,-4,-3,0,0,-6,3,0,6,-4,4,5,-4,5]);break;
  }
  c.restore()
 }
 if(surge>0){
  // A small reactive burst under the local fighter, never a screen flash.
  c.globalAlpha=surge*.72;c.lineWidth=1.5;
  ring(35+22*(1-surge),8+9*(1-surge),0);
  for(const sign of [-1,1])for(let i=0;i<3;i++){
   const r=(1-surge)*20;const xx=sign*(28+r+i*3);
   poly([xx,-4-i*5,xx+sign*5,-9-i*5],false)
  }
 }
 c.restore()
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
  return {n,url,css:'body[data-pick-trim="'+n+'"]{--pickArt:var(--atelierArt'+n+')}body[data-result-trim="'+n+'"]{--resultArt:var(--atelierArt'+n+')}#atelierView[data-gem="'+i+'"]{--sampleArt:var(--atelierArt'+n+')} '};
 });
 return ':root{'+rules.map(({n,url})=>'--atelierArt'+n+':'+url+';').join('')+'}'+rules.map(x=>x.css).join('')
}

function scenes(root){
 return ':root{'+MATERIALS.map((_,i)=>'--atelierScene'+(i+1)+':url("'+root+'atelier/banner-'+(i+1)+'.webp");').join('')+'}'+
  MATERIALS.map((_,i)=>'body[data-pick-trim="'+(i+1)+'"]{--pickScene:var(--atelierScene'+(i+1)+')}body[data-result-trim="'+(i+1)+'"]{--resultScene:var(--atelierScene'+(i+1)+')}#atelierView[data-gem="'+i+'"]{--sampleScene:var(--atelierScene'+(i+1)+')}').join('')
}
export function atelier(html,edition='arena'){
 const root=edition==='ness'?'https://gorobrawl.trombonedaidai.workers.dev/eldias/':'/eldias/';
 const markup=`<dialog id="atelier" aria-labelledby="atelierTitle"></dialog>
 <template id="atelierTemplate">
 <header><h2 id="atelierTitle">星飾りの工房</h2><button id="atelierClose" aria-label="工房を閉じる">×</button></header>
 <div class="forge">
 <div id="atelierView">
 <div class="mirror">
 <div class="model"><b id="atelierMark"></b></div>
 <div class="switch"><button id="atelierPrev" aria-label="前の戦士">‹</button><span id="atelierName"></span><button id="atelierNext" aria-label="次の戦士">›</button></div><button id="atelierReplay">演出を試す</button>
 </div>
 <div class="smith"><b>鍛冶師　ゼナ</b><div id="atelierLine"></div></div>
 </div>
 <div class="catalog">
 <div class="purse"><span>装飾ポイント　<strong id="atelierFunds"></strong></span><button id="atelierExchange">交換所 ›</button></div>
 <div id="atelierShop">
 <div id="atelierTypes"></div><div id="atelierPages" aria-label="宝飾シリーズ"></div><div id="atelierList"></div>
 <button id="atelierSet"></button><div id="atelierNote" role="status"></div>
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
 #atelierView{position:relative;min-height:380px;background:linear-gradient(0deg,#060a12 0%,transparent 40%),url('${root}zena.webp') left center/auto 100% no-repeat}
 #atelier .smith{position:absolute;inset:auto 0 0;padding:28px 16px 16px;background:linear-gradient(transparent,#070c15dc 44%);font-size:14px;text-shadow:0 1px 4px black}
 #atelier .smith b{display:block;color:#ffce84;letter-spacing:.14em;font-size:13px;margin-bottom:4px}
 #atelier .mirror{position:absolute;right:3%;bottom:23%;width:48%;display:grid;justify-items:center;background:radial-gradient(ellipse,#0a1020e6,transparent 72%)}
 #atelier .switch{gap:0;background:#080f1be8;border-block:1px solid #aa844e;width:100%;justify-content:space-between;text-align:center;font-size:14px}
 #atelier .model{position:relative;width:min(180px,100%);height:124px;display:grid;place-items:center;overflow:clip;background:radial-gradient(ellipse,#344658,#0b1421cc 67%,transparent 72%);margin-bottom:8px}
 #atelierModel{display:block;position:relative;z-index:1;width:100%;height:100%;max-height:100%;object-fit:contain;pointer-events:none}
 #atelierMark{display:none}
 #atelierView .model{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
 #atelierView:is([data-kind="0"],[data-kind="3"],[data-kind="4"],[data-kind="7"]) #atelierModel{width:68%;height:68%}
 #atelierView:is([data-kind="5"],[data-kind="6"]) #atelierModel{width:55%;height:83%;justify-self:start;margin-left:2%}
 #atelierView[data-kind="6"] #atelierModel{width:47%}
 #atelierView[data-kind="5"] #atelierAura{left:58%;width:41%;height:60%;top:22%;object-fit:contain}
 #atelierAura{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
 #atelierAura[hidden]{display:none}
 #atelier #atelierReplay{min-height:29px;width:100%;margin-top:3px;background:#0a1322e8;border:1px solid #a18252;color:#f3deb1;font-size:12px}
 #atelierView .model{isolation:isolate;background:linear-gradient(0deg,#070b15a6,transparent 50%),var(--sampleScene,none) center/cover no-repeat,#10192a}
 #atelierView[data-kind="1"] .model,#atelierView[data-kind="2"] .model{outline:2px double var(--ink);background-color:#111b2a}
 #atelierView[data-kind="2"] .model:after{content:"VICTORY";position:absolute;bottom:4px;z-index:2;color:#ffe0a2;font:600 11px Georgia;letter-spacing:.15em;text-shadow:0 1px 4px black}
 #atelierView[data-kind="2"] #atelierModel{width:100px}
 @media(prefers-reduced-motion:no-preference){
  #atelierView.showcase .model{animation:atelierSceneReveal .7s ease-out}
  @keyframes atelierSceneReveal{from{background-size:auto,130%}to{background-size:auto,100%}}
 }
 #atelier .catalog{min-width:0;padding:18px;border-left:1px solid #86683e;background:radial-gradient(ellipse at top,#202e40,transparent 80%)}
 #atelierTypes,#atelierList{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 #atelierTypes{border-bottom:1px solid #786749;margin-bottom:5px}
 #atelierTypes button{height:44px;color:#c7c3bc;font-size:15px}
 #atelierTypes [aria-pressed=true]{background:linear-gradient(transparent,#e8b25033);box-shadow:inset 0 -3px #f3c777;color:#ffe5ae}
 #atelierPages{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:0 0 7px}
 #atelier #atelierPages button{min-height:34px;color:#bdb8b1;font-size:13px;border:1px solid #3b4550;border-radius:3px}
 #atelier #atelierPages [aria-pressed=true]{color:#ffdfa6;border-color:#b59152;background:#433620}
 #atelierList button{background:#090f19;border:1px solid #4e535f;padding:4px 0 9px;font-size:16px;letter-spacing:.09em;border-radius:4px}
 #atelierList .scene-card{display:block;margin:0 auto 4px;width:calc(100% - 4px);max-width:150px;aspect-ratio:1;box-sizing:border-box;border:1px solid transparent;border-image:var(--jewelArt) 40 / 5px stretch;background:var(--itemScene) center/cover no-repeat,#131d2e}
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
  #atelier .mirror{bottom:23%;right:2%;width:46%}
  #atelier .model{height:106px;width:100%;max-width:145px;margin-bottom:3px}
  #atelier .smith{font-size:13px;padding:14px 12px 7px}
  #atelier .smith b{margin-bottom:1px}
  #atelier .catalog{padding:0 12px 10px;border:none}
  #atelierTypes{margin-bottom:5px}
  #atelierList .scene-card{max-width:clamp(74px,13dvh,120px)}
  #atelierNote{padding:9px 0;font-size:13px;min-height:39px}
  #atelier footer{margin-top:7px}
 }
 @media(max-width:760px) and (max-height:650px){
  #atelier .model{height:90px}
  #atelier .switch button{height:32px}
  #atelier .mirror{bottom:22%}
 }
 @media(min-width:761px) and (max-height:510px){
  #atelierView{min-height:280px}
  #atelierList .scene-card{max-width:70px}
  #atelier .catalog{padding:0 10px 3px}
  #atelier .purse{padding:0}
  #atelierTypes button{height:38px}
  #atelierDesk p,#atelierDesk h3{margin:2px 0}
  #atelierList .scene-card{height:58px;width:58px}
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
 ${scenes(root)}
 /* Draw on the actual border, not the rotated choice-menu arrow pseudo-element.
    Keep the entire central image and label area free of ornament geometry. */
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu #roster .fighter[data-pick=P1],
 body[data-pick-trim]:not([data-pick-trim="0"]) #arenaOnlinePicker #arenaOnlinePickerGrid .arena-picker-card[aria-pressed=true]{
  border-image:var(--pickArt) 40 / 4px stretch}
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu .duel-side:first-child .choice-trigger,
 body[data-pick-trim]:not([data-pick-trim="0"]) #onlineFighterPick{
  border-image:var(--pickArt) 40 / 7px stretch}
 /* Painted scenes are backgrounds, never top-layer masks. Keep portrait/name
    and existing button hit targets untouched; opaque dark scrims protect copy. */
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu #roster .fighter[data-pick=P1],
 body[data-pick-trim]:not([data-pick-trim="0"]) #arenaOnlinePicker #arenaOnlinePickerGrid .arena-picker-card[aria-pressed=true]{
  background:linear-gradient(0deg,#080b13e8 0%,#080b1399 21%,transparent 55%),var(--pickScene) center/cover no-repeat,#111a29}
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu .duel-side:first-child .choice-trigger,
 body[data-pick-trim]:not([data-pick-trim="0"]) #onlineFighterPick{
  background:linear-gradient(90deg,#080d1622 0%,#080d1640 40%,#080d16d9 72%),var(--pickScene) center 57%/cover no-repeat,#111a29}
 body[data-pick-trim]:not([data-pick-trim="0"]) #menu .duel-side:first-child .choice-trigger:before{display:none}
 body[data-result-trim]:not([data-result-trim="0"]) #game #overlay[data-result=true],
 body[data-result-trim]:not([data-result-trim="0"]) #game #arena:not(.finishing) #overlay.show[data-result=true]:has(#victoryArt:not([hidden])){
  background:linear-gradient(155deg,#070c1488,#080d16bb 58%,#090e18e8),var(--resultScene) center/cover no-repeat,#111a29}
 body[data-result-trim]:not([data-result-trim="0"]) #game #overlay[data-result=true] #victoryArt::before{
  background:radial-gradient(ellipse closest-side,transparent 30%,#070b1440 80%,transparent);opacity:.8}
 @media(prefers-reduced-motion:no-preference){
  body[data-result-trim]:not([data-result-trim="0"]) #game #overlay.show[data-result=true] #victoryArt::before{
   animation:atelierPodiumOpen .7s ease-out}
  @keyframes atelierPodiumOpen{0%{opacity:0;scale:.7}60%{opacity:1;scale:1.1}100%{opacity:.8;scale:1}}
 }
 #atelierView:not([data-kind="0"]) .model{
  border:1px solid transparent;border-image:var(--sampleArt) 40 / 7px stretch;box-shadow:none}
 #atelierView:not([data-kind="0"]) #atelierMark{display:none}
 body[data-result-trim]:not([data-result-trim="0"]) #game #overlay[data-result=true] .atelierFrame{
  display:block;position:absolute;inset:2px;pointer-events:none;z-index:4;border:1px solid transparent;
  border-image:var(--resultArt) 40 / 8px stretch}
 #atelier #atelierTypes button{height:34px;font-size:13px;border-bottom:1px solid #73654b55}
 #atelierTypes{gap:1px}
 #atelier #atelierSet{display:block;width:100%;margin-top:6px;min-height:34px;color:#ffdf93;border:1px solid #90774b;background:#211d19}
 #atelier .scene-card{position:relative}
 .atelierPet{display:block;pointer-events:none;background:url('${root}atelier/familiars.webp') no-repeat;background-size:400% 300%;aspect-ratio:1}
 #atelier .atelierPet{position:absolute;inset:8%;filter:drop-shadow(0 2px 3px #000)}
 #onlineLobby .lobby-actor .atelierPet{position:absolute;bottom:3px;right:82%;width:32px}
 #onlineLobby .lobby-actor.facing-left .atelierPet{right:auto;left:82%;transform:scaleX(-1)}
 #onlineLobby [data-regalia],#profileButton[data-regalia],#profileDialogTitle[data-regalia],#game #victoryArt[data-regalia]{
  background:linear-gradient(90deg,#070b1466,#070b14ba 55%,#070b1433),var(--portraitScene) center/cover no-repeat,#121828;
  color:#fff;text-shadow:0 1px 3px #000}
 #profileDialogTitle[data-regalia]{padding:8px 18px}
 @media(prefers-reduced-motion:no-preference){
  #profileButton[data-regalia],#profileDialogTitle[data-regalia],#onlineLobby [data-regalia]{animation:regaliaDrift 10s ease-in-out infinite alternate}
  @keyframes regaliaDrift{from{background-position:center,50% 28%}to{background-position:center,50% 72%}}
  #game #victoryArt[data-cheer]{animation:regaliaWin 1.1s ease-out}
  @keyframes regaliaWin{40%{box-shadow:inset 0 0 28px var(--cheer)}}
  #game #arena:not(.finishing) #overlay.show[data-result=true] #victoryArt canvas[data-salute],#atelierModel[data-salute]{animation:salute .95s ease-out;transform-origin:50% 90%}
  [data-salute="1"]{--gesture:rotate(-12deg)}
  [data-salute="2"]{--gesture:translateY(-9%) rotate(7deg)}
  [data-salute="3"]{--gesture:scaleY(.82) rotate(-5deg)}
  [data-salute="4"]{--gesture:translateY(-7%) scale(1.09)}
  @keyframes salute{35%{transform:var(--gesture)}70%{transform:translateY(-2%)}}
 }
 @media(max-width:760px){#atelierList .scene-card{max-width:clamp(62px,10dvh,92px)}#atelierView{height:clamp(220px,29dvh,266px)}#atelierNote{padding:4px 0;min-height:28px}}
 </style>`;
 return html.replace('</head>',style+'</head>').replace('<div id="profileStatus"','<div class="profile-places"><button type="button" id="atelierOpen">装飾工房</button></div>$&')
  .replace('<section id="game"',markup+'<section id="game"')
  .replace('<div id="victoryArt" hidden></div>','$&<span class="atelierFrame" aria-hidden="true"></span>')
  .replace('function readyChallenges(){',()=> 'const atelier=('+installAtelier+')('+JSON.stringify(MATERIALS)+','+inventoryId+','+inventoryKind+','+inventoryGem+','+drawAtelierAura+','+JSON.stringify(root)+');\nfunction readyChallenges(){')
  .replace('function storeProfileKey(key){profileKey=key;','$&atelier.restore();')
  .replace('function renderRoom(){if(!roomState)return;', '$&if(typeof cityClient!=="undefined")cityClient.refresh?.();')
  .replace("onlineId=msg.id;if(secret)", "onlineId=msg.id;roomSend({type:'look',look:atelier.packed()});if(secret)")
  .replace("b.dataset.occupied=String(!!v);","$&atelier.seat(b,v);")
  .replace('n.label.title=display;', '$&atelier.actor(n,v);')
  .replace("arenaPortrait(ctx,p.type,canvas.width,canvas.height,i===0?1:-1)", "$&;if(i===winners.length-1)atelier.victory(box,winners)")
  .replace('avatar(c,p,p.x,p.y,.92,p.face,m.frame);','atelier.effect(c,p,m);$&')
}
