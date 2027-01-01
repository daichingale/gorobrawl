import {prepMarkup,battlePrep} from './battle-prep.mjs';
// The engine owns the original controls, including live room state and tournament entries.
function choices(){
 if(typeof HTMLSelectElement==='undefined'||!document.body?.querySelectorAll)return;
 // A quick second tap after dismissing a modal may hit the newly exposed
 // menu. Only guard that spot, and only while the original layer is gone.
 let lastTap=null,touch=false;
 function guardTap(e){
  if(!e.isTrusted)return;
  if(e.type==='pointerdown')touch=e.pointerType==='touch';
  if(!touch&&e.pointerType!=='touch')return;
  if(e.type==='click'&&!e.detail)return;
  const layer=e.target.closest?.('dialog,#overlay.show');
  const now=performance.now();
  if(lastTap&&now-lastTap.time<300&&lastTap.layer!==layer&&
     !lastTap.layer.matches('dialog[open],#overlay.show')&&
     Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<34){
   e.preventDefault();e.stopImmediatePropagation();return
  }
  if(e.type==='click')lastTap=layer?{layer,time:now,x:e.clientX,y:e.clientY}:null
 }
 for(const type of ['pointerdown','click'])window.addEventListener(type,guardTap,{capture:true,passive:false});
 const direct=new Set(['expHard','cupSize','difficulty','botLevel','ptSize','ringMode','ringFriendly','ptGimmicks','stageGimmicks','onlineGimmicks']);
 const names={ptRule:'対戦ルール',opponent:'対戦相手',lobbyAvatar:'アバター',botFighter:'CPUファイター',practicePick:'練習相手',profileTitleSelect:'称号',trainDamage:'相手の％',trainSelfDamage:'自分の％',onlineDraw:'選出ルール',localDraw:'選出ルール'};
 const el=(tag,cls,txt='')=>{const a=document.createElement(tag);a.className=cls;a.textContent=txt;if(tag==='button')a.type='button';return a};
 const prep=battlePrep(el),syncs=new WeakMap();
 const panel=el('dialog','choice-panel'),head=el('div','choice-head'),title=el('h2','','選択'),close=el('button','','×'),list=el('div','choice-list');
 panel.id='choicePanel';title.id='choiceHeading';close.setAttribute('aria-label','閉じる');panel.setAttribute('aria-labelledby',title.id);
 head.append(title,close);panel.append(head,list);document.body.append(panel);
 let open=null;
 close.onclick=()=>panel.close();
 panel.addEventListener('keydown',e=>{
  e.stopPropagation();
  const items=Array.from(list.querySelectorAll('button:enabled'));
  if(!items.length||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  e.preventDefault();
  const step=e.key==='ArrowDown'?1:-1;
  items[e.key==='Home'?0:e.key==='End'?items.length-1:(items.indexOf(document.activeElement)+step+items.length)%items.length].focus()
 });
 panel.onclick=e=>{if(e.target===panel)panel.close()};
 panel.onclose=()=>{open=null;list.replaceChildren()};
 const controls=new WeakMap();
 function enhance(s){
  if(controls.has(s)||['onlineFighter','practiceFighter','expHero','stScene','stGenre'].includes(s.id)||s.multiple)return;
  const group=el('span','choice-control'),inline=direct.has(s.id);
  const label=s.labels?.[0],name=s.getAttribute('aria-label')||names[s.id]||label?.firstChild?.textContent.trim()||'選択';
  group.dataset.control=s.id;group.setAttribute('role','group');group.setAttribute('aria-label',name);
  s.before(group);s.classList.add('choice-source');
  function choose(i){
   const opt=s.options[i];
   if(s.disabled||!opt||opt.disabled||opt.hidden)return;
   if(open===s)panel.close();
   if(i===s.selectedIndex)return;
   s.selectedIndex=i;
   for(const t of ['input','change'])s.dispatchEvent(new Event(t,{bubbles:true}));
   sync()
  }
  function rows(container){
   const buttons=[];let lastGroup;
   for(const opt of s.options){
    const section=opt.closest('optgroup');
    if(opt.hidden||section?.hidden)continue;
    if(section&&section!==lastGroup)buttons.push(el('strong','choice-category',section.label));
    lastGroup=section;
    const i=opt.index,b=el('button','choice-item',opt.label);
    if(s.id==='expHard'){
     const [jp,en]=opt.label.split(' / ');b.textContent=jp;b.append(el('small','',en))
    }
    prep.tile(b,s,opt);b.dataset.index=i;b.disabled=s.disabled||opt.disabled||!!opt.closest('optgroup[disabled]');
    b.setAttribute('aria-pressed',String(opt.selected));
    b.onclick=e=>{e.preventDefault();choose(i)};buttons.push(b)
   }
   container.replaceChildren(...buttons)
  }
  function show(){
   if(s.disabled||panel.open)return;
   open=s;panel.dataset.kind=prep.kind(s.id);title.textContent=s.id==='opponent'?document.getElementById('oppLabel').textContent:name;rows(list);panel.showModal();
   const focus=list.querySelector('[aria-pressed=true]:enabled')||list.querySelector(':enabled');
   focus?.focus({preventScroll:true});list.scrollTop=focus?focus.offsetTop-(list.clientHeight-focus.offsetHeight)/2:0
  }
  const trigger=el('button','choice-trigger'),caption=el('span','');
  trigger.append(caption);trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',panel.id);
  trigger.onclick=e=>{e.preventDefault();show()};
  if(inline)group.classList.add('choice-inline');else group.append(trigger);
  prep.stepper(s,group,choose);
  function sync(rebuild=false){
   const hidden=s.hidden||s.style.display==='none';
   if(group.hidden!==hidden)group.hidden=hidden;
   if(inline){
    if(rebuild)rows(group);
    else for(const b of group.querySelectorAll('button')){
     const opt=s.options[+b.dataset.index];
     const disabled=s.disabled||!opt||opt.disabled||!!opt.closest('optgroup[disabled]');
     if(b.disabled!==disabled)b.disabled=disabled;
     const pressed=String(!!opt?.selected);
     if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed)
    }
   }else{
    const text=s.selectedOptions[0]?.label||'選択';
    if(!['heroes','scenes'].includes(prep.kind(s.id))&&caption.textContent!==text)caption.textContent=text;
    const label=name+'　'+text,disabled=s.disabled||!s.length;
    // The local fighter card owns its P2/CPU label, including the random state.
    if(s.id!=='opponent'&&trigger.getAttribute('aria-label')!==label)trigger.setAttribute('aria-label',label);
    if(trigger.disabled!==disabled)trigger.disabled=disabled;
    prep.refreshTrigger(s,trigger,caption);prep.syncCounter(s,group);s.refreshMovie?.()
   }
   if(open===s&&panel.open){if(s.disabled||!s.isConnected)panel.close();else if(rebuild)rows(list)}
  }
  controls.set(s,group);syncs.set(s,sync);
  // Room snapshots and presets change the value without firing a DOM change event.
  for(const key of ['value','selectedIndex']){
   const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,key);
   Object.defineProperty(s,key,{configurable:true,get:d.get,set(v){const old=this.selectedIndex;d.set.call(this,v);if(old!==this.selectedIndex)sync()}})
  }
  // A room update often sets the same disabled flag again. Keep buttons
  // under the finger mounted unless the list of choices actually changes.
  new MutationObserver(records=>{
   let refresh=false;
   for(const r of records){
    if(r.type==='attributes'&&r.oldValue===r.target.getAttribute(r.attributeName))continue;
    if(r.target!==s||r.type!=='attributes')return sync(true);
    refresh=true
   }
   if(refresh)sync()
  }).observe(s,{subtree:true,childList:true,characterData:true,attributes:true,attributeOldValue:true,attributeFilter:['disabled','selected','hidden','label','style']});
  s.addEventListener('change',()=>sync());sync(true)
 }
 const count=document.getElementById('cupHumans');
 if(count){
  const wrap=el('span','cup-stepper');
  count.before(wrap);
  const step=dir=>{
   const b=el('button','',dir>0?'＋':'−');
   b.setAttribute('aria-label',dir>0?'人数を増やす':'人数を減らす');
   b.onclick=e=>{
    e.preventDefault();
    if(dir>0)count.stepUp();else count.stepDown();
    count.dispatchEvent(new Event('change',{bubbles:true}))
   };
   return b
  };
  const minus=step(-1),plus=step(1);
  wrap.append(minus,count,plus);
  const limits=()=>{minus.disabled=+count.value<=1;plus.disabled=+count.value>=+count.max};
  count.addEventListener('change',limits);new MutationObserver(limits).observe(count,{attributes:true,attributeFilter:['max']});limits()
 }
 document.querySelectorAll('select').forEach(enhance);
 prep.arrange(s=>syncs.get(s)());
 new MutationObserver(records=>{
  if(open&&!open.isConnected&&panel.open)panel.close();
  for(const r of records)for(const node of r.addedNodes){
   if(node.nodeType!==1||node.tagName==='BUTTON'||node.tagName==='OPTION')continue;
   if(node.tagName==='SELECT')enhance(node);
   else if(node.childElementCount)node.querySelectorAll('select').forEach(enhance)
  }
 }).observe(document.body,{childList:true,subtree:true})
}
export function choiceUI(html){
 return prepMarkup(html).replace('art.dataset.fighter=String(id);lobbyAvatarPaint(art,id,1,true);',"insignia(n('expHeroPick'),id);art.dataset.fighter=String(id);lobbyAvatarPaint(art,id,1,true);")
 .replace('伝承・技データを見る　›</button></div><label>難易度','伝承・技データ　›</button></div><label>難易度')
 .replace('この端末で遊ぶ人数<input','プレイヤー数<input').replace('専用部屋・チーム／コイン等　<span>','みんなで対戦<span>')
 .replace('</head>',()=>'<style>'+theme+'</style></head>')
 .replace('</script></body>',()=>';'+battlePrep+';('+choices+')();</script></body>')
}
const theme=`
body select.choice-source,body .choice-control[hidden]{display:none!important}
:root{--brass:#a38755;--ivory:#fff2d4;--plate:linear-gradient(135deg,#212830,#101721);--lit:linear-gradient(115deg,#ab8750,#f0d399 53%,#bc985e)}
.choice-control{min-width:0;display:flex;gap:5px;width:100%;align-items:stretch;vertical-align:middle}
body .choice-control>button,body #choicePanel button,#expedition #expSetup button,#cupDialog button,#partyDialog #ptMain button:not(.choice-item){
 font:600 14px/1.45 var(--serif,serif);letter-spacing:.025em;border:1px solid #877450;border-radius:3px;background:var(--plate);box-shadow:inset 0 0 0 2px #ffffff04;color:var(--ivory);min-width:0;min-height:44px;padding:9px 12px;margin:0;text-align:center;touch-action:manipulation}
body .choice-control>button{flex:1;white-space:normal;width:auto;padding:8px 5px}
body .choice-control>button.choice-trigger{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;text-align:left}
.choice-trigger span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.choice-trigger:after{content:'';flex:none;width:7px;height:7px;border:solid #d3b67b;border-width:1.5px 1.5px 0 0;transform:rotate(45deg);margin-right:3px}
body :is(#expedition #expSetup,#partyDialog,#cupDialog,#menu,#onlineLobby,main,dialog,.app) .choice-control.choice-inline button[aria-pressed=true],body #choicePanel button[aria-pressed=true]{background:linear-gradient(112deg,#5e492d,#30291e);box-shadow:inset 0 -2px #ecce8a;color:#ffe8ad;border-color:#dec084}
body .choice-control button:disabled{opacity:.55}
body .choice-control button:focus-visible,body #choicePanel button:focus-visible{outline:2px solid #ffdb91;outline-offset:1px}
body #choicePanel{padding:0;width:min(92vw,460px);max-height:84dvh;overflow:hidden;border:1px solid #b69a63;box-shadow:0 18px 68px #000c;color:var(--ivory);background:#0d141e;border-radius:4px}
body #choicePanel[open]{display:flex;flex-direction:column}
#choicePanel::backdrop{background:#03070dd9}
#choicePanel .choice-head{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:10px 14px;background:linear-gradient(110deg,#312a21,#121a23);border-bottom:1px solid #806641}
#choicePanel .choice-category{color:#e0c188;font-size:14px;letter-spacing:.08em;padding:6px}
#choicePanel h2{font:600 19px/1.35 var(--serif,serif);margin:0;letter-spacing:.07em}
#choicePanel .choice-head button{width:44px;flex:none;font-size:21px;padding:0}
#choicePanel .choice-list{overflow:auto;overscroll-behavior:contain;position:relative;padding:10px;display:grid;gap:6px;touch-action:pan-y;scrollbar-color:#ad9263 #111821}
body #choicePanel .choice-item{text-align:left;display:flex;align-items:center;gap:12px;line-height:1.6;overflow-wrap:anywhere}
#choicePanel .choice-item:before{content:'';width:8px;height:8px;transform:rotate(45deg);border:1px solid #bea16c;flex:none}
#choicePanel .choice-item[aria-pressed=true]:before{background:#ffdf9a;box-shadow:0 0 8px #efb45288}
#cupDialog label .choice-control{width:57%}
#cupDialog #cupConfig label{gap:8px;margin:12px 0}
#partyDialog #ptMain .choice-control{margin:5px 0}
#partyDialog #ptMain .ptRow{gap:8px}
#menu .section:has(>.choice-control){min-width:0}
#menu .section>label{margin-bottom:9px}
#menu #battleOptions2 .choice-control{margin-bottom:8px}
#trainingTools .choice-control,.chat-input .choice-control,#practiceTools .choice-control{display:inline-flex;width:auto;max-width:100%}
#trainingTools .choice-control>button,.chat-input .choice-control>button{min-height:36px;padding:6px 9px;font-size:12px}
body #expedition #expSetup{display:grid;gap:14px;max-width:760px;margin:auto;padding:0 0 20px}
#expedition #expSetup>.exp-top{margin:0;min-height:clamp(105px,23vw,164px);padding:15px;border-radius:3px}
#expedition #expSetup #expLeave{width:44px;height:44px;font-size:22px;padding:0;background:#080e18df}
#expedition #expSetup .exp-pick{margin:0;display:grid;grid-template-columns:1fr;gap:14px}
#expSetup .exp-pick>div{display:grid;grid-template-columns:1fr 1fr;gap:7px;min-width:0}
#expedition #expSetup #expHeroPick{grid-column:1/-1;display:grid;grid-template-columns:34% 1fr auto;gap:12px;text-align:left;background:linear-gradient(90deg,#060d1730,#0b1422df 56%,#0a111b),var(--dais) 100% 60%/cover;padding:8px 18px 8px 8px;font-size:22px;color:#e5c388}
#expedition #expSetup #expHeroArt{width:100%;height:clamp(90px,23vw,120px);object-fit:contain;background:var(--seal) center/contain no-repeat}
#expedition #expSetup #expHeroName{font:600 clamp(23px,6vw,32px)/1.25 var(--serif,serif);color:var(--ivory)}
#expedition #expSetup #expHeroType{font:13px/1.45 system-ui;color:#cec6b6;margin-top:5px}
#expedition #expSetup #expHeroInfo{grid-column:2;padding:6px;font-size:13px}
#expedition #expSetup #expHeroInfo:only-of-type,#expedition #expSetup #expHeroPick+#expHeroInfo{grid-column:1/-1}
#expedition #expSetup .exp-pick label{display:grid;gap:8px;letter-spacing:.14em;font:600 14px var(--serif,serif);color:#e6ce9d}
#expedition #expSetup .choice-inline{gap:8px}
#expedition #expSetup .choice-inline button{font-size:17px;letter-spacing:.12em;flex:1;display:flex;align-items:center;justify-content:center;gap:9px;padding:10px 4px}
#expedition #expSetup .choice-inline small{font:11px Georgia;letter-spacing:.09em;color:#dabb84}
#expedition #expSetup .exp-chapter{margin:0;padding:clamp(14px,4vw,24px);display:grid;gap:12px;border:1px solid #6c5b40;background:linear-gradient(115deg,#161e29f5,#0c131de6),var(--dais) center/cover}
#expedition #expSetup .exp-chapter h3{font:600 23px/1.35 var(--serif,serif);letter-spacing:.07em;color:var(--ivory)}
#expedition #expSetup .exp-route{padding:12px 0 0;gap:8px}
#expedition #expSetup #expPromise{font:600 16px/1.7 var(--serif,serif);color:#edce90}
#expedition #expSetup .exp-chapter p{margin:0;line-height:1.85;font-size:14px;color:#e3dfd5}
#expedition #expSetup #expRecord{color:#d4b67e;letter-spacing:.12em}
#expedition #expSetup button.primary,#partyDialog #ptMain button.primary,#cupDialog button.primary{background:var(--lit);color:#16100a;border-color:#f9db9b;box-shadow:inset 0 0 0 3px #4d2f1024;font-weight:700;min-height:49px;width:100%;font-size:16px}
#expedition #expSetup #expRoom .exp-top{min-height:40px;padding:0;border:0;background:none}
#expedition #expSetup #expRoom .exp-top:before{display:none}
#menu #battleOptions2{grid-template-columns:minmax(0,1fr);gap:12px}
#menu #battleOptions2 .section{margin:0}
#menu #battleOptions2 .stage-preview{margin:10px 0 16px;gap:12px;align-items:center}
#menu #battleOptions2 .stage-preview canvas{width:min(40%,160px)}
#menu #battleOptions2 .choice-inline button{font-size:clamp(12px,3.4vw,15px)}
#menu #battleOptions1 #colorOther,#partyDialog #ptMain #colorParty{width:100%;margin-top:7px;padding:6px;min-height:40px;font-size:13px}
#menu #battleOptions1,#menu #battleOptions2{margin:14px 0}
#partyDialog #ptMain #ptPick{padding:5px 12px;background:linear-gradient(100deg,#0d141d60,#0c121cee),var(--dais) center/cover}
#partyDialog #ptMain #ptJoin{min-width:64px}
#partyDialog #ptMain #ptCode{flex:1;width:0}
#partyDialog #ptMain #ptCreate{background:var(--lit);color:#171109}
#partyDialog #ptRules .ptRow{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr)}
#partyDialog #ptRules .choice-inline button{padding:6px 2px;font-size:13px;white-space:nowrap}
#partyDialog #ptRules .choice-trigger{padding:8px}
#cupDialog .cup-stepper{display:grid;grid-template-columns:42px minmax(0,1fr) 42px;gap:2px;width:57%}
#cupDialog #cupHumans{width:100%;font:18px Georgia;text-align:center;background:#0b111a;color:#ffe8bc;border:1px solid #61553e;appearance:textfield;padding:0;border-radius:0}
#cupHumans::-webkit-inner-spin-button,#cupHumans::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
#cupDialog .cup-stepper button{padding:0;font-size:18px}
#cupDialog .cup-stepper button:disabled{opacity:.5}
#cupDialog #cupConfig label{font-size:14px}
#cupDialog #cupConfig .choice-inline button{padding:6px 1px;white-space:nowrap}
#cupDialog #cupEntries{border-top:1px solid #6f5e42}
#cupDialog #cupConfig .choice-trigger{font-size:13px;padding:8px}
#cupDialog footer button{padding:6px;font-size:14px}
#expedition #expSetup button:active,.choice-control button:active,#choicePanel button:active{filter:brightness(1.18)}
#expedition #expSetup .choice-inline button[aria-pressed=true]{background:linear-gradient(125deg,#604c30,#252018);color:#ffe5a9;border-color:#ebc983}
#expedition #expSetup #expEasyHint{color:#edcf9a;font-size:13px;line-height:1.6}
@media(max-width:759px){
 #expedition #expSetup .choice-inline button{flex-direction:column;gap:3px;font-size:clamp(13px,3.9vw,16px);letter-spacing:.03em;min-width:0}
}
@media(min-width:760px){
 #expedition #expSetup .exp-pick{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);align-items:stretch}
 #expedition #expSetup .exp-pick label{grid-template-rows:auto 1fr}
 #expedition #expSetup .choice-inline{flex-direction:column}
}
@media(hover:hover){
 body .choice-control>button:enabled:hover,body #choicePanel button:enabled:hover,#expedition #expSetup button:enabled:hover{border-color:#f9dc9d;filter:brightness(1.15)}
}
`;
