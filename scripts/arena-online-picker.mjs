// Visual fighter picker for online rooms. The original select retains the
// authoritative value, so seat messages, stored preferences and avatars agree.
export function applyArenaOnlinePicker(html){
 let h=html;
 function replace(from,to){if(!h.includes(from))throw Error('Online picker marker missing: '+from.slice(0,100));h=h.replace(from,to)}
 for(const [id,label] of [['onlineFighter','対戦ファイター'],['practiceFighter','練習相手']]){
  replace('<label for="'+id+'">'+label+'</label>','<label for="'+id+'Pick">'+label+'</label>');
  replace('<select id="'+id+'"></select>',`<select id="${id}" hidden aria-hidden="true" tabindex="-1"></select><button class="arena-online-pick" id="${id}Pick" type="button" aria-haspopup="dialog" aria-controls="arenaOnlinePicker" aria-label="${label}を選ぶ"><canvas id="${id}Art" width="130" height="120" aria-hidden="true"></canvas><span class="arena-online-pick-copy"><strong id="${id}Name"></strong><small id="${id}Type"></small></span><i aria-hidden="true"></i></button>`);
 }
 replace('</dialog><div class="danmaku-layer"',`</dialog><dialog id="arenaOnlinePicker" aria-labelledby="arenaOnlinePickerTitle"><div class="arena-picker-head"><h2 id="arenaOnlinePickerTitle">ファイターを選ぶ</h2><button id="arenaOnlinePickerClose" type="button" aria-label="キャラ選択を閉じる" autofocus>×</button></div><div id="arenaOnlinePickerGrid" class="arena-picker-grid"></div>
 <div id="cpuEditor">
  <div id="cpuStrength" role="group" aria-label="CPUの強さ"></div>
  <div class="cpu-choice"><strong id="cpuSelection"></strong><button type="button" id="cpuRandom">ランダム</button><button type="button" id="cpuApply">変更する</button></div>
 </div></dialog><div class="danmaku-layer"`);
 replace("function arenaRememberFighter(){try{","function arenaRememberFighter(){if(scene!=='menu'||!window.refreshDuel)syncArenaOnlinePicker();try{");
 replace("function syncArenaAvatar(send=true){","function syncArenaAvatar(send=true){syncArenaOnlinePicker();");
 replace("$('onlineFighter').disabled=r.running&&onlineSeat>=0;","$('onlineFighter').disabled=r.running&&onlineSeat>=0;syncArenaOnlinePicker();");
 replace("$('onlineFighter').onchange=()=>{arenaRememberFighter();if(onlineSeat>=0)arenaSeat(onlineSeat);else syncArenaAvatar();openArenaFighter($('onlineFighter').value)};","$('onlineFighter').onchange=(showDetail=true)=>{arenaRememberFighter();if(onlineSeat>=0)arenaSeat(onlineSeat);else syncArenaAvatar();if(showDetail!==false)openArenaFighter($('onlineFighter').value)};");
 replace('function closeArenaFighter(){','function closeArenaFighter(){closeArenaOnlinePicker();');
 replace('</script></body></html>', '\n'+[editableBot,botOption,paintBotDraft,paintMystery,storyClearRank,syncArenaOnlinePicker].join('\n')+'\n'+closeArenaOnlinePicker.toString()+'\n'+openArenaOnlinePicker.toString()+'\n'+selectArenaOnlineFighter.toString()+'\n'+setupArenaOnlinePicker.toString()+'\nsetupArenaOnlinePicker();\n</script></body></html>');
 replace('</style>',`\n${pickerCSS}\n</style>`);
 return h;
}
function editableBot(seat){
 if(scene!=='lobby'||!roomState||roomState.running||roomState.hostId!==onlineId)return null;
 const bot=roomState.seats[seat];
 return bot?.bot?bot:null
}
function botOption(i){
 // botFighter starts with a random option and may omit locked forms.
 return Array.from($('botFighter').options).find(opt=>opt.value===String(i))
}
function paintBotDraft(){
 const {fighter,level,seat}=$('arenaOnlinePicker').botDraft;
 const current=editableBot(seat);
 for(const button of $('cpuStrength').children)button.setAttribute('aria-pressed',String(+button.value===level));
 $('cpuRandom').setAttribute('aria-pressed',String(fighter===-1));
 $('cpuSelection').textContent=fighter===-1?'ランダム':brawlDisplayName(FIGHTERS[fighter]);
 $('cpuApply').disabled=!current||(current.random?-1:current.fighter)===fighter&&current.level===level;
 for(const card of $('arenaOnlinePickerGrid').children)card.setAttribute('aria-pressed',String(+card.dataset.fighter===fighter))
}
function paintMystery(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const w=canvas.width,h=canvas.height;
 ctx.save();ctx.clearRect(0,0,w,h);ctx.fillStyle='#ffdc96';
 ctx.font='italic bold '+Math.round(h*.78)+'px Georgia,serif';
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',w*.47,h*.55);ctx.restore()
}
function storyClearRank(i){
 if(typeof royalRoster==='undefined'||!royalRoster.beaten)return '';
 if(royalRoster.beaten(i,'abyss'))return 'gold';
 if(royalRoster.beaten(i,'hard'))return 'silver';
 if(royalRoster.beaten(i,'normal'))return 'bronze';
 if(royalRoster.beaten(i,'easy'))return 'bronze';
 return ''
}
function syncArenaOnlinePicker(){
 for(const id of ['onlineFighter','practiceFighter']){
  const select=$(id),button=$(id+'Pick'),i=arenaFighterId(select.value)??0,f=FIGHTERS[i],art=$(id+'Art');
  if(!f||!button||!art)continue;
  if(button.disabled!==!!select.disabled)button.disabled=!!select.disabled;
  if(id==='onlineFighter'){
   const random=select.dataset.random==='yes';
   const info=$('arenaOnlineFighterInfo'),color=$('colorRoom'),locked=random||!!roomState?.running;
   if(info.disabled!==random)info.disabled=random;
   if(color&&color.disabled!==locked)color.disabled=locked;
   if(random){
    if(art.dataset.fighter==='random')continue;
    art.dataset.fighter='random';paintMystery(art);
    $(id+'Name').textContent='おまかせ';$(id+'Type').textContent='対戦直前に抽選';
    button.setAttribute('aria-label','おまかせ・対戦直前に抽選');
    continue
   }
  }
  if(art.dataset.fighter!==String(i)){
   art.dataset.fighter=String(i);lobbyAvatarPaint(art,i,1,true);
   $(id+'Name').textContent=brawlDisplayName(f);$(id+'Type').textContent=f.type;
   button.setAttribute('aria-label',(id==='onlineFighter'?'対戦ファイター':'練習相手')+'を選ぶ：'+brawlDisplayName(f));
  }
 }
 const d=$('arenaOnlinePicker');
 if(d?.open&&(scene!=='lobby'||$(d.dataset.target).disabled||
  d.dataset.target==='botFighter'&&editableBot(d.botDraft.seat)?.id!==d.botDraft.botId))closeArenaOnlinePicker();
}
function closeArenaOnlinePicker(){
 const d=$('arenaOnlinePicker');if(d?.open)d.close();
}
function openArenaOnlinePicker(target,seat){
 if(target==='expHero'?scene!=='expedition-menu':scene!=='lobby'||!['onlineFighter','practiceFighter','botFighter'].includes(target))return;
 const editing=target==='botFighter',bot=editing&&editableBot(seat);
 if($(target).disabled||editing&&!bot)return;
 closeArenaFighter();
 const d=$('arenaOnlinePicker'),grid=$('arenaOnlinePickerGrid'),select=$(target),selected=editing?(bot.random?-1:bot.fighter):select.dataset.random==='yes'?-1:arenaFighterId(select.value);
 d.botDraft=editing?{seat,botId:bot.id,fighter:selected,level:bot.level}:null;
 d.dataset.target=target;grid.textContent='';$('arenaOnlinePickerTitle').textContent=editing?'P'+(seat+1)+'　CPU設定':target==='expHero'?'ファイターを選ぶ':target==='onlineFighter'?'対戦ファイターを選ぶ':'練習相手を選ぶ';
 // One reusable drawing surface. Scrolling cards keep decoded images, not live canvas layers.
 const portraits=openArenaOnlinePicker.portraits??=new Map();
 const brush=document.createElement('canvas');brush.width=130;brush.height=120;
 const ctx=brush.getContext('2d',{willReadFrequently:true});
 FIGHTERS.forEach((f,i)=>{
  const card=document.createElement('button');card.type='button';card.className='arena-picker-card';card.dataset.fighter=String(i);
  card.setAttribute('aria-pressed',String(i===selected));card.setAttribute('aria-label',brawlDisplayName(f)+' '+f.type);if(editing){
   const opt=botOption(i);card.disabled=!opt||opt.disabled||opt.hidden
  }else card.disabled=!!select.options?.[i]?.disabled;
  const illustrated=f.regalia||f.banner||f.coast;
  const art=document.createElement(illustrated?"canvas":"img");art.width=130;art.height=120;art.alt='';art.draggable=false;
  if(illustrated){if(!card.disabled)rosterPortrait(card,art,i,true)}
  else if(!card.disabled){
   const color=typeof wardrobe==='undefined'?0:wardrobe.get(i);
   let entry=portraits.get(i);
   if(entry?.color!==color){
    const source=$('roster').children?.[i]?.querySelector('canvas');
    let url;
    if(ctx&&!ctx.isContextLost?.()){
     lobbyAvatarPaint(brush,i,1,true,color);
     url=brush.toDataURL?.();
    }
    if(!url||url==='data:,')url=source?.toDataURL?.();
    entry={color,url};
    if(url&&url!=='data:,')portraits.set(i,entry);
   }
   if(entry.url)art.src=entry.url;
  }
  const name=document.createElement('strong');name.textContent=brawlDisplayName(f);const type=document.createElement('small');type.textContent=f.type;
  card.appendChild(art);card.appendChild(name);card.appendChild(type);grid.appendChild(card);
  if(target==='expHero'&&!card.disabled){
   const rank=storyClearRank(i);
   if(rank){card.dataset.storyClear=rank;card.setAttribute('aria-label',brawlDisplayName(f)+' '+f.type+'・ストーリークリア '+({gold:'金',silver:'銀',bronze:'銅'}[rank]))}
  }
  card.onclick=e=>selectArenaOnlineFighter(i,e);
 });
 brush.width=brush.height=0;
 if(editing)paintBotDraft();
 grid.dataset.cancelled='false';if(!d.open)d.showModal();d.scrollTop=0;
 grid.scrollTop=0;
 if(editing)grid.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center',behavior:'instant'});
}
function selectArenaOnlineFighter(i,e){
 const d=$('arenaOnlinePicker'),grid=$('arenaOnlinePickerGrid'),target=d.dataset.target;
 if(!d.open||(target==='expHero'?scene!=='expedition-menu':scene!=='lobby'||!['onlineFighter','practiceFighter','botFighter'].includes(target))||!Number.isInteger(i)||!FIGHTERS[i]||(e?.detail!==0&&grid.dataset.cancelled==='true'))return;
 if(target==='botFighter'){
  const opt=botOption(i);
  if(!opt||opt.disabled||opt.hidden)return;
  d.botDraft.fighter=i;paintBotDraft();return
 }
 const select=$(target);if(select.disabled||select.options?.[i]?.disabled)return;
 if(target==='onlineFighter')select.dataset.random='no';
 select.value=String(i);closeArenaOnlinePicker();
 // Reuse the existing change path, omitting the extra details popup.
 if(typeof select.onchange==='function')select.onchange(false);
 syncArenaOnlinePicker();$(target+'Pick').focus?.();
}
function setupArenaOnlinePicker(){
 const grid=$('arenaOnlinePickerGrid'),d=$('arenaOnlinePicker');
 bindRosterInput(grid);
 for(const id of ['onlineFighter','practiceFighter'])$(id+'Pick').onclick=()=>openArenaOnlinePicker(id);
 $('arenaOnlinePickerClose').onclick=closeArenaOnlinePicker;
 for(const opt of $('botLevel').options||[]){
  const b=document.createElement('button');b.type='button';b.value=opt.value;b.textContent=opt.textContent;
  b.onclick=()=>{d.botDraft.level=+b.value;paintBotDraft()};
  $('cpuStrength').appendChild(b)
 }
 $('cpuRandom').onclick=()=>{d.botDraft.fighter=-1;paintBotDraft()};
 $('cpuApply').onclick=()=>{
  const draft=d.botDraft;
  if(!d.open||!draft||editableBot(draft.seat)?.id!==draft.botId)return closeArenaOnlinePicker();
  roomSend({type:'bot',action:'update',...draft,levelVersion:2});
  closeArenaOnlinePicker()
 };
 d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeArenaOnlinePicker()});
 syncArenaOnlinePicker();
}
const pickerCSS=`
#expHero[hidden]{display:none!important}
#expSetup .exp-pick{grid-template-columns:minmax(0,1.65fr) minmax(105px,1fr);align-items:center}
#expSetup #expHeroPick{width:100%;display:flex;align-items:center;justify-content:space-between;padding:5px;text-align:left;background:radial-gradient(ellipse at left,#4c4636,#131920);color:#f7dea4}
#expHeroArt{width:45%;height:auto}
#expHeroPick strong,#expHeroPick small{display:block}
#expHeroPick strong{font:600 21px Georgia,serif;letter-spacing:.08em}
#expHeroPick small{font-size:11px;color:#dfd5c5}
#expSetup #expHeroInfo{font-size:12px;width:100%;padding:7px;color:#f0d89e}
#expMembers .raid-ready{color:#e8ce83}

#onlineFighter[hidden],#practiceFighter[hidden]{display:none!important}
#onlineLobby .arena-fighter-select{gap:6px}
#onlineLobby .arena-online-pick{display:grid;grid-template-columns:50px minmax(0,1fr) 9px;align-items:center;gap:8px;flex:1 1 0;min-width:0;padding:4px 9px 4px 4px;text-align:left;min-height:53px;background:linear-gradient(120deg,#323532,#20262b);border-color:#837453;border-radius:4px;white-space:normal}
#onlineLobby .arena-online-pick canvas{width:50px;height:46px;object-fit:contain;border-radius:3px;background:radial-gradient(ellipse,#6b6c5a44,#181f25)}
.arena-online-pick-copy{display:flex;flex-direction:column;gap:3px;min-width:0}
.arena-online-pick-copy strong{font-size:16px;line-height:1.15;font-family:"Yu Mincho","Hiragino Mincho ProN",serif;color:#f2e4cb}
.arena-online-pick-copy small{font-size:10px;line-height:1.2;color:#c4bba9;overflow-wrap:anywhere}
.arena-online-pick i{width:7px;height:7px;transform:rotate(45deg);border-right:1px solid #cbb886;border-bottom:1px solid #cbb886;align-self:center;margin-top:-3px}
#arenaOnlinePicker{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(660px,calc(100vw - 24px));max-width:none;max-height:calc(100vh - 24px);max-height:min(88dvh,calc(100dvh - 24px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px)));padding:0;border:1px solid #93815a;border-radius:5px;color:#f2e6d1;background:linear-gradient(142deg,#272d30,#151c21);box-shadow:0 18px 65px #000b;overflow:auto;overscroll-behavior:contain;touch-action:pan-y pinch-zoom}
#cpuEditor{display:none}
#arenaOnlinePicker[data-target=botFighter][open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden}
#arenaOnlinePicker[data-target=botFighter] .arena-picker-grid{grid-auto-rows:max-content;overflow-y:auto;overscroll-behavior:contain;scroll-padding:6px}
#arenaOnlinePicker[data-target=botFighter] #cpuEditor{display:grid;gap:9px;padding:10px 12px 12px;border-top:1px solid #a28b62;background:#121a22}
#cpuStrength{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
#cpuEditor button{min-height:42px;min-width:0;line-height:1.2;padding:5px 2px;border:1px solid #7a6d53;border-radius:3px;background:#1d2630;color:#f3e9ce;font:bold clamp(12px,3.4vw,15px) system-ui;letter-spacing:0}
#cpuEditor button[aria-pressed=true]{background:#4c3b21;border-color:#ffda87;color:#ffdf99;box-shadow:inset 0 -3px #f8ce7f}
#cpuEditor .cpu-choice{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:7px}
#cpuSelection{font:700 clamp(13px,3.7vw,17px)/1.25 system-ui;color:#fff0c7;overflow-wrap:anywhere}
#cpuEditor .cpu-choice button{padding-inline:9px}
#cpuEditor #cpuApply{background:linear-gradient(120deg,#e8c17f,#ffe4a6);color:#241b0c;border-color:#ffe1a1}
#cpuEditor #cpuApply:disabled{opacity:.5}
@media(orientation:landscape) and (max-height:520px){
 #arenaOnlinePicker[data-target=botFighter] #cpuEditor{grid-template-columns:1fr 1fr;gap:8px;padding:6px 8px}
 #cpuEditor button{font-size:12px;min-height:38px}
 #cpuEditor .cpu-choice button{padding-inline:5px}
 #cpuSelection{font-size:12px}
}
#arenaOnlinePicker:not([open]){display:none}
#arenaOnlinePicker::backdrop{background:#05080dd9}
body:has(#arenaOnlinePicker[open]){overflow:hidden}
.arena-picker-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 16px;background:#252b2d;border-bottom:1px solid #706044}
.arena-picker-head h2{font-family:"Yu Mincho","Hiragino Mincho ProN",serif;font-size:22px;font-weight:600;color:#eedcc0;letter-spacing:.04em;margin:0}
#arenaOnlinePickerClose{min-width:37px;min-height:37px;padding:4px;border:1px solid #6b5d48;border-radius:3px;color:#e5d7be;background:#1a2125;font-size:20px;line-height:1}
.arena-picker-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px;padding:12px;touch-action:pan-y pinch-zoom}
#arenaOnlinePicker .arena-picker-card{position:relative;display:flex;flex-direction:column;text-align:left;align-items:flex-start;gap:3px;min-width:0;border:1px solid #4e5045;background:linear-gradient(140deg,#272f33,#1b2024);border-radius:3px;padding:4px 4px 7px;touch-action:pan-y pinch-zoom;overflow:hidden;white-space:normal}
#arenaOnlinePicker .arena-picker-card :is(img,canvas){position:relative;display:block;flex:none;width:100%;aspect-ratio:1.12;height:auto;object-fit:contain;background:radial-gradient(ellipse,#4b555b66,transparent 75%),#171e23;pointer-events:none}
#arenaOnlinePicker .arena-picker-card strong{padding:0 3px;font-size:16px;line-height:1.2;color:#ede3d1}
#arenaOnlinePicker .arena-picker-card small{padding:0 3px;color:#b8b3a8;font-size:10px;font-weight:500;line-height:1.2;overflow-wrap:anywhere}
#arenaOnlinePicker .arena-picker-card[aria-pressed=true]{border-color:#e2bd79;background:linear-gradient(140deg,#3d392c,#292c2b);box-shadow:inset 0 0 0 1px #d8b675}
#arenaOnlinePicker[data-target=expHero] .arena-picker-card[data-story-clear=gold]{border-color:#ffe18b;box-shadow:inset 0 0 0 2px #d6a82e,0 0 15px #e2af3c66}
#arenaOnlinePicker[data-target=expHero] .arena-picker-card[data-story-clear=silver]{border-color:#d9e4ef;box-shadow:inset 0 0 0 2px #8999aa,0 0 12px #b9c8d844}
#arenaOnlinePicker[data-target=expHero] .arena-picker-card[data-story-clear=bronze]{border-color:#d49a6c;box-shadow:inset 0 0 0 2px #956037,0 0 10px #b86e3f44}
#arenaOnlinePicker[data-target=expHero] .arena-picker-card[data-story-clear]::after{content:'✓';position:absolute;right:5px;top:4px;width:19px;height:19px;border-radius:50%;display:grid;place-items:center;background:#111b;color:#ffe3a0;font:bold 12px/1 system-ui;box-shadow:0 0 7px currentColor}
#arenaOnlinePicker[data-target=expHero] .arena-picker-card[data-story-clear=silver]::after{color:#e5edf5}
#arenaOnlinePicker[data-target=expHero] .arena-picker-card[data-story-clear=bronze]::after{color:#e4ac7d}
#arenaOnlinePicker .arena-picker-card[aria-pressed=true]:after{content:"✓";position:absolute;top:6px;right:6px;background:#d9b973;color:#182023;border-radius:50%;display:grid;place-items:center;width:19px;height:19px;font-size:12px;font-weight:800}
#arenaOnlinePicker .arena-picker-card:focus-visible{outline:2px solid #dfc18a;outline-offset:1px}
@media(hover:hover){#arenaOnlinePicker .arena-picker-card:hover{border-color:#d2b479}}
@media(max-width:520px){.arena-picker-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:8px}.arena-picker-head{padding:9px 12px}.arena-picker-head h2{font-size:19px}#arenaOnlinePicker .arena-picker-card strong{font-size:14px}#arenaOnlinePicker .arena-picker-card small{font-size:9px}#onlineLobby .arena-online-pick{grid-template-columns:42px minmax(0,1fr) 7px;min-height:48px;gap:5px}#onlineLobby .arena-online-pick canvas{width:42px;height:39px}.arena-online-pick-copy strong{font-size:14px}}
@media(orientation:landscape) and (max-height:550px){.arena-picker-grid{grid-template-columns:repeat(6,minmax(0,1fr))}.arena-picker-head{padding:7px 10px}.arena-picker-head h2{font-size:18px}}
`;
