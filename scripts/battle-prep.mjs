import {nightMarkup} from './night-parade.mjs';
import {growthMarkup} from './battle-growth.mjs';
import {stocks,durations,openingFrames} from '../src/match-rules.mjs';

// Applied to all shipped editions after their individual roster and lobby hooks.
export function prepMarkup(html){
 const options=(values,selected,format)=>values.map(v=>'<option value="'+v+'"'+(v===selected?' selected':'')+'>'+format(v)+'</option>').join('');
 const lives=options(stocks,3,v=>v+' 機'),time=minutes=>options(durations,minutes*60,v=>v/60+' 分');
 return nightMarkup(growthMarkup(html)).replaceAll('あり（カジュアル）','ON').replaceAll('なし（固定足場）','OFF')
 .replace(/(<select id="(stocks|onlineStocks|ptStocks|onlineSeconds|ptTime)"[^>]*>).*?<\/select>/g,
  (_,tag,id)=>tag+(id==='ptTime'?time(3):id==='onlineSeconds'?time(5):lives)+'</select>'+
  (id==='stocks'?'<label for="localSeconds">制限時間</label><select id="localSeconds">'+time(5)+'</select>':''))
 .replaceAll("stocks:+$('stocks').value,level:", "stocks:window.duelStocks?.()||+$('stocks').value||3,seconds:+$('localSeconds').value||300,contract:contractId($('localContract')?.value),level:")
 .replace('return;pickArenaFighter(i)}','return;if(window.pickDuelSlot)return window.pickDuelSlot(i);pickArenaFighter(i)}')
 .replace("mode==='training'?'∞':'●'.repeat(Math.max(0,p.lives))","mode==='training'?'∞':match.s.stocks>5?'● × '+p.lives:'●'.repeat(Math.max(0,p.lives))")
 .replace("course:+$('athleticCourse').value}};", `course:+$('athleticCourse').value};
  if((mode==='cpu'||mode==='local')&&!$('opponent').disabled){
   // The pick board owns the choices. Preview selects can still point to
   // a fighter from a previous match, practice session or challenge.
   const choices=window.duelChoices?.();
   if(choices){
    if(choices.includes(null))throw Error('ファイターを選んでください');
    [settings.p1,settings.p2]=choices
   }
   if(settings.p1===-1)settings.p1Random=true;
   if(settings.p2===-1)settings[mode==='cpu'?'cpuRandom':'p2Random']=true
  }
 }
 if(!${JSON.stringify(stocks)}.includes(settings.stocks))settings.stocks=window.duelStocks?.()||3;
 if(settings.p1Random||settings.cpuRandom||settings.p2Random){
  const pool=FIGHTERS.map((_,i)=>i).filter(unlockedFighter);
  if(!pool.length)throw Error('抽選できるファイターがいません');
  const roll=()=>pool[Math.floor(Math.random()*pool.length)];
  if(settings.p1Random)settings.p1=roll();
  if(settings.cpuRandom||settings.p2Random)settings.p2=roll()
 }`)
 .replace(/match=mode==='athletic'\?newAthleticMatch\(settings\):(?:drawMode\.create|newMatch)\(settings\);/,create=>create+`
 if(mode==='cpu'||mode==='local'){
  if(match?.players?.length!==2||match.players.some(p=>!p?.f||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isInteger(p.lives)||p.lives<1||p.dead))
   throw Error('ファイターを配置できませんでした。もう一度選択してください');
  chooseGrowth(match,$('localDraw')?.value);
  nightBegin(match,$('localDraw')?.value);
  if(!match.draft)match.count=${openingFrames}
 }`)
 // The mounted board owns both pressed states. Keep the original preview
 // only for initialisation and clients without the board.
 .replace('selected=i;refreshArenaPreview(i);','selected=i;if(!window.refreshDuel)refreshArenaPreview(i);')
 .replace("refreshCourseRecord();document.querySelectorAll('.fighter')","refreshCourseRecord();if(window.refreshDuel)return window.refreshDuel();document.querySelectorAll('.fighter')")
 .replace('</head>',()=>'<style>'+prepStyle+'</style></head>')
}

// The backdrop uses the same atlas crop as the stage guide. The small terrain
// layer runs stageGimmickState on private geometry, never on the live match.
export function battlePrep(el){
 const control=id=>document.querySelector('[data-control="'+id+'"]');
 const group=(cls,...children)=>{const g=el('div',cls);g.append(...children.filter(Boolean));return g};
 // Balance full rows without changing DOM order or the permanent fighter IDs.
 const packed=new WeakMap();
 function pack(container,force=false){
  if(force)packed.delete(container);
  const tiles=Array.from(container.children).filter(t=>!t.hidden&&(!t.classList.contains('locked')||t.classList.contains('traveller'))&&!(t.classList.contains('arena-picker-card')&&t.disabled));
  const n=tiles.length,width=container.clientWidth;if(!n||!width)return;
  const maximum=innerWidth<360?6:innerWidth<560?7:n>36?Math.max(14,Math.ceil(n/3)):12;
  const rows=Math.ceil(n/Math.min(maximum,Math.max(1,Math.floor(width/38))));
  const key=[n,width,rows].join('/');
  if(packed.get(container)===key)return;
  packed.set(container,key);
  const base=Math.floor(n/rows),extra=n%rows;
  // Only the gutters may grow on shorter rows. Keep every portrait at
  // the size of the narrowest cell and leave space for its divider.
  container.style.setProperty('--portrait-width',Math.floor(width/Math.ceil(n/rows))-1+'px');
  let k=0;
  for(let row=0;row<rows;row++){
   const count=base+(row<extra?1:0);
   for(let col=0;col<count;col++){
    const style=tiles[k++].style;
    style.setProperty('--row-size',count);
    style.setProperty('--label-width',Math.floor(width/count)-3+'px')
   }
  }
 }
 // Repacking changes the grid's own height. Run outside the resize
 // delivery cycle so that revealing a menu can't trigger a resize loop.
 const resize=new ResizeObserver(entries=>requestAnimationFrame(()=>{
  for(const e of entries){
   if(e.target.id==='roster'&&e.contentRect.height>0)
    e.target.style.setProperty('--board-height',e.contentRect.height+'px');
   pack(e.target)
  }
 }));
 function randomSlot(){
  const b=el('button','random-slot');
  b.setAttribute('aria-label','おまかせ（ランダム）');
  b.append(el('i','','?'),el('span','','おまかせ'));
  return b
 }
 function observeBoard(container){
  resize.observe(container);
  // A change of selection never changes tile sizes. Only repack for
  // insertion, unlocking or a change to the picker's available fighters.
  const attrs=container.id==='roster'?['data-locked','hidden']:['disabled','hidden'];
  new MutationObserver(records=>{
   if(records.some(r=>r.target===container||r.type==='attributes'&&r.target.parentNode===container))pack(container,true)
  }).observe(container,{childList:true,subtree:true,attributes:true,attributeFilter:attrs})
 }
 const fighterIds=['opponent','botFighter','seekFighter'];
 const stageIds=['stage','onlineStage','ptStage'];
 const counters=['stocks','onlineStocks','ptStocks','localSeconds','onlineSeconds','ptTime'];
 function mark(button,id){
  if(SEALS[id])insignia(button,id);
  else button.style.removeProperty('--seal')
 }
 // Two persistent slots. Choice list thumbnails have their own lifetime.
 const slotArt=[];
 function portrait(id,slot=0,outfit=wardrobe.get(id,slot),persistent=false){
  const f=FIGHTERS[id];
  if(!f)return el('i','mystery','?');
  let cv=persistent&&slotArt[slot];
  if(!cv){
   cv=el('canvas','prep-art');cv.width=130;cv.height=120;
   cv.setAttribute('aria-hidden','true');
   cv.addEventListener('contextrestored',()=>cv.redraw());
   if(persistent)slotArt[slot]=cv
  }
  cv.portraitId=id;cv.outfit=outfit;
  const redraw=cv.redraw=()=>{
   // A slow sheet from an earlier pick may finish after a new selection.
   if(cv.redraw!==redraw)return;
   const ctx=cv.getContext('2d');
   if(!ctx||ctx.isContextLost?.())return;
   // The grid has already decoded the 6x6 sheet. Reuse its default poses
   // in the two live previews, with the same baseline as lobbyAvatarPaint.
   // Alternate outfits and unavailable sheets still use the live renderer.
   const sheet=persistent&&!outfit&&id>=0&&id<36&&travellerPortrait.base;
   if(sheet?.naturalWidth&&sheet.naturalHeight){
    const w=sheet.naturalWidth/6,h=sheet.naturalHeight/6;
    const scale=cv.height/h;
    ctx.clearRect(0,0,cv.width,cv.height);
    ctx.save();ctx.translate(cv.width/2,0);ctx.scale(slot?-scale:scale,scale);
    ctx.drawImage(sheet,(id%6)*w,Math.floor(id/6)*h,w,h,-w/2,0,w,h);
    ctx.restore();return
   }
   if((f.banner||f.coast||f.regalia)&&!outfit&&travellerPortrait(ctx,f,130,120,slot?-1:1,redraw))return;
   lobbyAvatarPaint(cv,id,slot?-1:1,true,outfit)
  };
  redraw();
  return cv
 }
 function showPortrait(button,art,caption,name,detail){
  if(!caption.firstElementChild)caption.replaceChildren(el('strong',''),el('small',''));
  setText(caption.firstElementChild,name);
  setText(caption.lastElementChild,detail);
  if(button.firstElementChild!==art||button.lastElementChild!==caption)button.replaceChildren(art,caption)
 }
 function sky(i){
  const s=el('span','arena-sky'),r=nightWorld.regions[i];
  s.setAttribute('aria-hidden','true');
  s.style.backgroundImage='url("'+r.art+'")';
  s.style.backgroundPosition=r.position;
  s.style.backgroundSize=r.scale+' '+(r.realm===8?'100%':'200%');
  return s
 }
 function terrain(i){
  const stage=STAGES[i],box=sky(i),cv=el('canvas','');
  cv.width=560;cv.height=315;box.append(cv);
  const c=cv.getContext('2d'),k=cv.width/(stage.width||W);
  const m={s:{stage:i,gimmicks:true},stage:{...stage,platforms:stage.platforms.map(p=>({...p}))},players:[],traps:[]};
  function paint(frame,on){
   if(!c||c.isContextLost?.())return;
   c.setTransform(k,0,0,k,0,0);
   m.frame=frame;
   if(on)stageGimmickState(m);
   c.clearRect(0,0,cv.width/k,cv.height/k);
   for(const p of m.stage.platforms){
    if(p.disabled)continue;
    c.save();
    if(p.warning)c.globalAlpha=.4+.4*Math.sin(frame*.24);
    if(p.solid)masonry(c,p,stage);else platform(c,p,stage);
    line(c,p.x,p.y,p.x+p.w,p.y,p.warning?'#ff8656':stage.trim,p.main?5:4);
    c.restore()
   }
   if(m.stageMobs)demoBump(c,m)
  }
  paint(0,false);
  return {box,paint}
 }
 // A highlighted target illustrates knockback at contact. Mobs only push.
 function demoBump(c,m){
  const p=m.stage.platforms[0],mid=p.x+p.w/2;
  for(const [j,mob] of m.stageMobs.entries()){
   const sign=j?1:-1,dist=Math.abs(mob.x-mid),hit=Math.max(0,(dist-83)/27);
   c.save();c.translate(mob.x,mob.y);c.scale(1.6,1.6);
   circle(c,0,-14,14,'#62515a','#1a1727',2);
   path(c,[[-16,-22],[-9,-32],[0,-26],[10,-32],[16,-22]],'#f2cb86','#241829',2);
   for(const x of [-6,6])circle(c,x,-15,3.4,'#fff1b0');
   c.restore();
   const x=mid+sign*(122+hit*87),y=p.y-5-hit*43;
   c.save();c.translate(x,y);c.rotate(sign*hit*.65);
   circle(c,0,-49,13,'#ffeabc','#211e27',3);
   round(c,-12,-36,24,32,6,'#86c6ea','#151e36',3);
   c.restore();
   if(hit>0)for(let a=-1;a<=1;a++)line(c,mob.x+sign*30,p.y-23,mob.x+sign*56,p.y-28+a*18,'#ffda7c',5)
  }
 }
 function kind(id){
  return fighterIds.includes(id)?'heroes':stageIds.includes(id)?'scenes':counters.includes(id)?'numbers':''
 }
 function tile(b,s,opt){
  const i=+opt.value;
  if(kind(s.id)==='heroes'){
   const f=FIGHTERS[i],locked=opt.disabled||opt.hidden;
   b.replaceChildren(locked?el('i','mystery','◇'):portrait(i,+(s.id==='opponent')),
    el('strong','',locked?'？？？':f?brawlDisplayName(f):opt.label));
   if(!locked&&f)b.append(el('small','',f.type))
  }else if(kind(s.id)==='scenes'){
   const stage=STAGES[i],g=STAGE_GIMMICKS[i];
   b.replaceChildren(stage?terrain(i).box:el('i','mystery','?'),el('strong','',stage?.name||opt.label),
    el('small','',stage?g?.label||stage.layout:'候補から抽選'))
  }
 }
 function refreshTrigger(s,trigger,caption){
  if(!fighterIds.includes(s.id))return;
  const i=+s.value,f=FIGHTERS[i],slot=+(s.id==='opponent');
  const blocked=s.disabled&&s.id==='opponent';
  const looks={players:[{type:slot&&s.dataset.noLead==='true'?-1:selected},{type:i}]};
  wardrobe.assign(looks);
  const outfit=slot?looks.players[1].outfit:wardrobe.get(i);
  const key=[i,mode,outfit,s.dataset.waiting,blocked,blocked&&$('localDraw')?.value,!!s.selectedOptions[0]?.disabled].join('/');
  if(trigger.dataset.art===key)return;
  trigger.dataset.art=key;
  if(slot)mark(trigger,blocked||s.selectedOptions[0]?.disabled?-1:i);
  if(slot&&i===-1&&!blocked){
   const waiting=s.dataset.waiting==='true';
   trigger.replaceChildren(el('i','slot-symbol',waiting?'+':'?'),el('strong','',waiting?(mode==='cpu'?'CPU':'P2')+'を選ぶ':'おまかせ'));
   return
  }
  const unknown=blocked||s.selectedOptions[0]?.disabled;
  const name=blocked?($('localDraw')?.value==='random'?'おまかせ':'開始時に選出'):unknown?'？？？':f?brawlDisplayName(f):'ランダム';
  showPortrait(trigger,portrait(unknown?-1:i,slot,outfit,!!slot),caption,name,unknown?'':f?.type||'対戦ごとに抽選');
  trigger.setAttribute('aria-label',s.getAttribute('aria-label')+'　'+name)
 }
 function stepper(s,wrap,choose){
  if(!counters.includes(s.id))return;
  wrap.classList.add('rule-step');
  for(const delta of [-1,1]){
   const b=el('button','nudge',delta<0?'−':'＋');
   b.setAttribute('aria-label',wrap.getAttribute('aria-label')+(delta<0?'を減らす':'を増やす'));
   b.onclick=e=>{e.preventDefault();choose(s.selectedIndex+delta)};
   if(delta<0)wrap.prepend(b);else wrap.append(b)
  }
 }
 function syncCounter(s,g){
  if(!counters.includes(s.id))return;
  g.firstChild.disabled=s.disabled||s.selectedIndex<=0;
  g.lastChild.disabled=s.disabled||s.selectedIndex>=s.length-1
 }
 const opp=$('opponent'),top=$('battleOptions1'),rules=$('battleOptions2');
 opp.setAttribute('aria-label','対戦相手');$('botFighter').setAttribute('aria-label','CPUファイター');
 const lead=el('button','choice-trigger'),left=group('duel-side',group('choice-control',lead));
 const films=[],motion=matchMedia('(prefers-reduced-motion: reduce)');
 let raf=0,last=0;
 function tick(now){
  raf=0;
  if(document.hidden||motion.matches)return;
  if(now-last>=66){
   last=now;
   for(const f of films)if(f.visible&&f.animate)f.update(now)
  }
  if(films.some(f=>f.animate&&f.visible))raf=requestAnimationFrame(tick)
 }
 function resume(){if(!raf&&!motion.matches&&!document.hidden)raf=requestAnimationFrame(tick)}
 document.addEventListener('visibilitychange',resume);
 motion.addEventListener?.('change',resume);
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)films.find(f=>f.button===entry.target).visible=entry.isIntersecting;
  resume()
 });
 function movie(id,gid){
  const select=$(id),toggle=$(gid),button=control(id).querySelector('button');
  const name=el('strong',''),note=el('small',''),art=group('stage-frame'),copy=group('stage-copy',name,note);
  button.classList.add('preview-trigger');button.prepend(art,copy);
  const pool=select.parentElement.querySelector('.stage-pool');
  let ids=[],key='',start=0,current=-1,sceneArt;
  const film={button,on:false,visible:false,update(now){
   const index=ids[Math.floor(Math.max(0,now-start)/3500)%ids.length]??0;
   const g=STAGE_GIMMICKS[index];
   if(index!==current){
    current=index;sceneArt=terrain(index);art.replaceChildren(sceneArt.box);
    name.textContent=(+select.value<0?'ランダム　/　':'')+STAGES[index].name;
    note.textContent=!g?'固定ステージ':!film.on?'足場固定・MOBなし':g.mobs?(g.vanishing?'消える台・':'')+'MOBの体当たり':g.label;
   }
   if(g&&film.on)sceneArt.paint(Math.floor(Math.max(0,now-start)*.12),true)
  }};
  films.push(film);observer.observe(button);
  function sync(){
   const i=+select.value;
   const checked=id==='onlineStage'&&roomState?.hostId!==onlineId&&roomState?.stagePool?.length?roomState.stagePool:
    Array.from(pool?.querySelectorAll('input')||[]).flatMap((v,i)=>v.checked?[i]:[]);
   const next=[i,toggle.value,checked.join(',')].join('/');
   if(key===next)return;
   key=next;film.on=toggle.value==='on';current=-1;start=performance.now();
   ids=i>=0?[i]:checked.length?checked:STAGES.map((_,i)=>i);
   film.animate=film.on&&(ids.length>1||!!STAGE_GIMMICKS[ids[0]]);

   if(pool)pool.classList.toggle('fixed-stage',i>=0);
   film.update(start);resume()
  }
  select.addEventListener('change',sync);toggle.addEventListener('change',sync);
  pool?.addEventListener('change',sync);pool?.addEventListener('click',()=>queueMicrotask(sync));
  sync();return sync
 }
 function arrange(sync){
  const duel=group('duel-line');
  const right=opp.parentElement,difficulty=$('difficulty').parentElement;
  right.classList.add('duel-side');
  const versus=el('i','versus','VS');
  duel.append(left,versus,right);top.prepend(duel);
  for(const [side,label,id,slot] of [[left,'P1','colorMain',0],[right,'CPU','colorOther',1]]){
   const info=el('button','fighter-info','技・詳細');
   info.onclick=()=>openArenaFighter(slot?+opp.value:selected);
   const color=$(id);
   if(color)color.setAttribute('aria-label',label+' カラー変更');
   side.prepend(el('b','side-label',label));
   side.append(group('side-actions',info,color))
  }
  const countersRow=(stocks,time)=>{
   const field=id=>group('rule-field',$(id).labels[0],control(id),$(id));
   return group('rule-pair',field(stocks),field(time))
  };
  const row=countersRow('stocks','localSeconds');
  rules.lastElementChild.remove();rules.prepend(row);
  const stage=$('stage').parentElement;
  const gimmicks=group('hazards',$('stageGimmicks').labels[0],control('stageGimmicks'),$('stageGimmicks'));
  control('stage').after(gimmicks);
  stage.append($('stageDescriptionTale'));
  const gallery=$('modeGallery'),grid=$('roster'),board=grid.parentElement;
  const modes=$('modes'),actions=$('start').parentElement;
  const heading=group('board-tabs'),switcher=el('button','edit-match');
  const leadCaption=group('duel-copy');
  const slots=[lead,control('opponent').querySelector('button')];
  const picker=$('arenaOnlinePickerGrid');
  const lucky=randomSlot();
  lucky.dataset.slot='-1';
  lucky.onclick=e=>arenaRosterTap(-1,e);
  grid.append(lucky);
  observeBoard(grid);observeBoard(picker);
  // Repack before centering the selected CPU, even on the first open.
  new MutationObserver(()=>{
   if(!$('arenaOnlinePicker').open)return;
   if($('arenaOnlinePicker').dataset.target==='onlineFighter'&&!picker.querySelector('.random-slot')){
    const roll=randomSlot(),select=$('onlineFighter');
    roll.setAttribute('aria-pressed',String(select.dataset.random==='yes'));
    roll.onclick=e=>{
     if(select.disabled||e.detail!==0&&picker.dataset.cancelled==='true')return;
     select.dataset.random='yes';
     window.selectionCue?.('pick');closeArenaOnlinePicker();
     select.onchange(false);$('onlineFighterPick').focus?.()
    };
    picker.append(roll)
   }
   pack(picker);
   if($('arenaOnlinePicker').dataset.target==='botFighter')
    picker.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center',behavior:'instant'})
  }).observe($('arenaOnlinePicker'),{attributes:true,attributeFilter:['open']});
  const random=el('button','shuffle-foe','⚄ おまかせ');
  random.setAttribute('aria-label','CPUをおまかせに戻す');
  right.append(random);
  const selectors=[el('button','','P1'),el('button','','CPU')];
  const summary=el('span',''),map=el('span','thumb'),caption=el('b','','ルール');
  switcher.append(map,group('rule-summary',caption,summary));
  heading.append(...selectors,switcher);board.querySelector('label').replaceWith(heading);
  const configs=group('rule-sheet',rules,$('drawSettings'));
  const close=el('button','finish-rules','キャラ選択に戻る');
  configs.append(close);
  const layout=group('match-layout',board,top,configs);
  configs.id='matchRules';switcher.setAttribute('aria-controls',configs.id);
  modes.after(layout,$('athleticSetup'),actions);
  // Reserve the mode cards at full size, but don't decode and scale their
  // shared artwork while the first touch is landing on a restored roster.
  const galleryObserver=gallery&&new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting))showGalleryArt()
  },{rootMargin:'128px 0px'});
  function showGalleryArt(){
   galleryObserver.unobserve(gallery);
   gallery.classList.remove('defer-art')
  }
  if(gallery){
   const jump=el('button','other-modes','他のモード');
   jump.onclick=()=>{showGalleryArt();gallery.scrollIntoView({block:'center'})};
   gallery.addEventListener('focusin',showGalleryArt);
   modes.previousElementSibling?.querySelector('h2')?.after(jump);
   queueMicrotask(()=>{const sound=document.querySelector('#menu .outputMode');if(sound)gallery.after(sound)})
  }

  // Other modes still need a valid hero for their previews. A preview is
  // independent from the explicit confirmation required for a local duel.
  let target=0,editing=false,confirmed=null,wasReady=false;
  // null is unconfirmed, -1 is a confirmed random choice, 0+ is a fighter ID.
  const rivals={cpu:-1,local:null,training:+opp.value};
  // Persist explicit choices only. Other modes may change the preview or
  // roll actual match IDs, neither of which should overwrite the pick board.
  const storageKey=()=>GUEST_KEY+'.duel.v1.'+(profileData?'player.'+profileData.name:'guest');
  let owner,duelMode='cpu',silent=false,autoFrom=null;
  // The two local choice preferences are not combat state. Coalesce writes
  // after the selection has painted, and flush before switching profiles or
  // leaving the page. A blocked storage device still cannot block gameplay.
  const choiceWrites=new Map();
  let saveDelay=null,saveIdle=null;
  function cancelChoiceSave(){
   if(saveDelay!==null){clearTimeout(saveDelay);saveDelay=null}
   if(saveIdle!==null){cancelIdleCallback(saveIdle);saveIdle=null}
  }
  function flushChoices(){
   cancelChoiceSave();
   for(const [key,value] of choiceWrites)try{localStorage.setItem(key,value)}catch{}
   choiceWrites.clear()
  }
  window.deferDuelSave=(key,value)=>{
   choiceWrites.set(key,value);cancelChoiceSave();
   // Wait until rapid picks have stopped. An immediate idle callback can
   // run just after the first paint and delay the next touch task on phones.
   saveDelay=setTimeout(()=>{
    saveDelay=null;
    if(typeof requestIdleCallback==='function'&&typeof cancelIdleCallback==='function')
     saveIdle=requestIdleCallback(()=>{saveIdle=null;flushChoices()},{timeout:400});
    else flushChoices()
   },180)
  };
  window.flushDuelSave=flushChoices;
  window.addEventListener('pagehide',flushChoices);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flushChoices()});
  function remember(){
   if(!standard()||owner!==storageKey())return;
   duelMode=mode;
   const state={mode,p1:confirmed,cpu:rivals.cpu,p2:rivals.local,target,autoFrom};
   window.deferDuelSave(owner,JSON.stringify(state))
  }
  function restore(){
   flushChoices();owner=storageKey();
   let saved;
   try{saved=JSON.parse(localStorage.getItem(owner))}catch{}
   function valid(i,fallback=null){
    if(i===null||i===-1)return i;
    return Number.isInteger(i)&&FIGHTERS[i]&&unlockedFighter(i)?i:fallback
   }
   confirmed=valid(saved?.p1);
   rivals.cpu=valid(saved?.cpu,-1);
   rivals.local=valid(saved?.p2);
   target=saved?.target===1?1:0;
   autoFrom=saved?.autoFrom===1-target?saved.autoFrom:null;
   duelMode=saved?.mode==='local'?'local':'cpu';
  }
  window.duelLeadRandom=()=>confirmed===-1;
  window.duelChoices=()=>[confirmed,rivals[mode]];
  // A cleared native select reads as '' and converts to zero. Keep the
  // player's last normal rule separate from forced draft/squad stocks.
  let lastStocks=3;
  window.duelStocks=()=>{
   const field=$('stocks'),value=+field.value;
   if(field.selectedIndex>=0&&Number.isInteger(value)&&value>0){
    if(!field.disabled)lastStocks=value;
    return value
   }
   field.value=String(lastStocks);
   return lastStocks
  };
  const vacant=el('option','','おまかせ');vacant.value='-1';opp.append(vacant);
  const start=$('start'),quick=$('quickStart'),booted=!start.disabled;
  const compact=matchMedia('(orientation:landscape) and (max-height:550px)');
  const home=document.createComment('quickStart');
  quick.before(home);
  const placeStart=()=>compact.matches?heading.append(quick):home.after(quick);
  compact.addEventListener('change',placeStart);placeStart();
  const standard=()=>['cpu','local'].includes(mode)&&!opp.disabled;
  function readiness(){
   const needs=standard(),ready=needs&&confirmed!==null&&rivals[mode]!==null;
   const blocked=!booted||(needs&&!ready);
   if(start.disabled!==blocked)start.disabled=blocked;
   if(quick.disabled!==blocked)quick.disabled=blocked;
   if(needs)setText(start,ready?'対戦開始':confirmed===null?'P1を選ぶ':role()+'を選ぶ');
   if(ready&&!wasReady&&!silent){
    window.selectionCue?.('ready');
    for(const b of [start,quick])b.classList.add('arm')
   }
   if(!ready)for(const b of [start,quick])b.classList.remove('arm');
   if(start.dataset.armed!==String(ready))start.dataset.armed=String(ready);wasReady=ready
  }
  function clearRival(){
   if(mode!=='cpu'||opp.disabled||rivals.cpu===-1)return;
   window.selectionCue?.('pick');
   autoFrom=null;opp.value='-1';opp.dispatchEvent(new Event('change',{bubbles:true}));remember()
  }
  random.onclick=clearRival;
  const role=()=>mode==='local'?'P2':mode==='training'?'練習相手':'CPU';
  function attr(node,key,value){
   const text=String(value);
   if(node.getAttribute(key)!==text)node.setAttribute(key,text)
  }
  // A new selection only changes the old and new pair. Re-index on
  // unlocks, replacement tiles or a rule that disables the whole grid.
  const tileIndex=new Map();
  let previousLead,previousRival,boardDisabled;
  function syncBoard(){
   const course=mode==='athletic';
   if(course){target=0;editing=false}
   if(opp.disabled)target=0;
   setHudHidden(switcher,course);setHudHidden(selectors[1],course);
   attr(switcher,'aria-expanded',editing);
   setText(caption,editing?'戻る　×':'ルール　›');
   layout.classList.toggle('editing',editing);setHudHidden(configs,!editing);
   for(const [i,b] of selectors.entries()){
    setText(b,i?(mode==='cpu'&&standard()&&rivals.cpu===-1?'⚄ CPU':role()):'P1');
    const disabled=!!i&&opp.disabled;
    if(b.disabled!==disabled)b.disabled=disabled;
    attr(b,'aria-pressed',!editing&&target===i);
    attr(slots[i],'aria-pressed',!editing&&target===i);
    attr(slots[i],'aria-controls','roster');
    attr(slots[i],'aria-label',(i?role():'P1')+'を選ぶ　'+slots[i].textContent);
    slots[i].removeAttribute('aria-haspopup')
   }
   if(lucky.hidden!==!standard())lucky.hidden=!standard();
   const leadId=standard()?confirmed:selected;
   const rivalId=course?null:rivals[mode];
   const disabled=opp.disabled&&!course;
   const rebuild=boardDisabled!==disabled||tileIndex.size!==grid.children.length;
   const touched=rebuild?grid.children:new Set([previousLead,previousRival,leadId,rivalId]);
   if(rebuild)tileIndex.clear();
   for(const entry of touched){
    const tile=rebuild?entry:tileIndex.get(entry);
    if(!tile)continue;
    const id=+tile.dataset.slot;
    if(rebuild)tileIndex.set(id,tile);
    const foe=id===rivalId&&(id!==-1||mode==='local'||target===1);
    const which=opp.disabled&&!course?'':id===leadId&&foe?'VS':id===leadId?'P1':foe?role():'';
    if(tile.dataset.pick!==which){
     tile.dataset.pick=which;tile.setAttribute('aria-pressed',String(!!which));
     tile.classList.toggle('active',id===leadId)
    }
    if(tile.disabled!==disabled)tile.disabled=disabled
   }
   previousLead=leadId;previousRival=rivalId;boardDisabled=disabled;
   readiness()
  }
  function focus(i){
   autoFrom=null;target=i;editing=false;syncBoard();remember();
   if(heading.getBoundingClientRect().top<0||grid.getBoundingClientRect().bottom>innerHeight)heading.scrollIntoView({block:'start'})
  }
  for(const [i,b] of selectors.entries())b.onclick=slots[i].onclick=()=>focus(i);
  switcher.onclick=()=>{
   editing=configs.hidden;syncBoard();
   // A visible tab alone does not mean the controls underneath are visible
   // (short screens, browser chrome, keyboard or a restored scroll offset).
   const rect=heading.getBoundingClientRect();
   const height=window.visualViewport?.height||innerHeight;
   if(rect.top<0||rect.bottom+(editing?190:90)>height)
    heading.scrollIntoView({block:'start',behavior:'instant'})
  };
  close.onclick=()=>{focus(target);selectors[target].focus({preventScroll:true})};
  window.pickDuelSlot=i=>{
   if(i===-1&&!standard())return;
   if(i!==-1&&!unlockedFighter(i)){
    openProfile();
    if(HIDDEN_FIGHTERS.some(a=>a.id===i)){
     if(typeof gameUI!=='undefined')gameUI.select(1);
     const row=$('profileDialog').querySelector('[data-challenge="'+i+'"]');
     if(row){
      row.tabIndex=-1;row.focus({preventScroll:true});
      row.scrollIntoView({block:'center',behavior:'instant'})
     }
    }
    return
   }
   if(opp.disabled&&mode!=='athletic')return;
   const duel=standard();
   // After auto-advance, a second tap on the same portrait still belongs to
   // its original player. Explicit slot focus allows a deliberate mirror.
   if(duel&&autoFrom!==null&&(autoFrom?rivals[mode]:confirmed)===i)target=autoFrom;
   autoFrom=null;
   const leadPick=!target||mode==='athletic';
   const current=leadPick?(duel?confirmed:selected):rivals[mode];
   if(duel&&current===i){
    if(leadPick)confirmed=null;
    else rivals[mode]=null;
    window.selectionCue?.('release');
    local();remember();return
   }
   if(current!==i)window.selectionCue?.('pick');
   if(leadPick){
    if(duel)confirmed=i;
    if(duel&&rivals[mode]===null){autoFrom=0;target=1}
    if(i===-1)local();else choose(i);
   }else{
    if(duel&&confirmed===null){autoFrom=1;target=0}
    opp.value=String(i);opp.dispatchEvent(new Event('change',{bubbles:true}));
   }
   remember()
  };
  let lastStage=null,preview;
  function digest(){
   const i=+$('stage').value,stage=i<0?localPool.read()[0]??0:i;
   if(stage!==lastStage){preview=terrain(stage);map.replaceChildren(preview.box);lastStage=stage}
   map.classList.toggle('random-map',i<0);
   const pact=contractId($('localContract')?.value);
   const base=mode==='training'?'練習':window.duelStocks()+'機・'+(+$('localSeconds').value/60)+'分';
   const nightOption=$('nightOption'),draw=$('localDraw');
   if(nightOption&&nightOption.hidden!==(mode!=='cpu'))nightOption.hidden=mode!=='cpu';
   if(mode!=='cpu'&&draw?.value==='night'){
    draw.value='fixed';draw.dispatchEvent(new Event('change',{bubbles:true}))
   }
   const night=mode==='cpu'&&draw?.value==='night';
   const growth=(mode==='cpu'||mode==='local')&&$('localDraw')?.value==='growth';
   const hint=$('drawHint');
   if(hint){
    const nightHelp='全十陣。鬼九体を攻撃やジャストガードで祓い、大将は表示％に達するか場外で討伐。陣突破で20％回復、残り時間＋12秒。';
    if(night){setText(hint,nightHelp);setHudHidden(hint,false)}
    else if(growth){setText(hint,hint.dataset.growth);setHudHidden(hint,false)}
    else if(hint.textContent===hint.dataset.growth||hint.textContent===nightHelp){setText(hint,'');setHudHidden(hint,true)}
    if(!$('onlineDraw'))setHudHidden($('drawSettings'),mode!=='cpu'&&mode!=='local')
   }
   setText(summary,night?'百鬼夜行':growth?'進化戦'+(pact==='none'?'':'・'+contractName(pact)):pact==='none'?base:contractName(pact));
   attr(switcher,'title',(i<0?'ランダム':STAGES[stage].name)+' ／ '+summary.textContent);
   attr(switcher,'aria-label',caption.textContent+' '+switcher.title)
  }
  function local(){
   const changed=owner!==storageKey();
   if(changed){restore();silent=true}
   if(confirmed!==null&&confirmed>=0&&!unlockedFighter(confirmed))confirmed=null;
   if(standard()&&confirmed!==null&&confirmed>=0&&selected!==confirmed){
    selected=confirmed
   }
   const f=FIGHTERS[selected],automatic=opp.disabled&&mode!=='athletic';
   if(rivals[mode]!=null&&rivals[mode]>=0&&!unlockedFighter(rivals[mode]))
    rivals[mode]=mode==='training'?0:mode==='cpu'?-1:null;
   if(mode in rivals&&+opp.value!==(rivals[mode]??-1))opp.value=String(rivals[mode]??-1);
   const empty=standard()&&confirmed===null,rolling=standard()&&confirmed===-1;
   attr(opp,'data-waiting',standard()&&rivals[mode]===null);
   attr(opp,'data-no-lead',empty||rolling);
   const leadKey=empty?'empty':rolling?'random':automatic?'auto/'+$('localDraw')?.value:selected+'/'+wardrobe.get(selected);
   if(lead.disabled!==automatic)lead.disabled=automatic;
   if(lead.dataset.art!==leadKey){
    lead.dataset.art=leadKey;
    mark(lead,empty||rolling||automatic?-1:selected);
    if(empty||rolling)lead.replaceChildren(el('i','slot-symbol',rolling?'?':'+'),el('strong','',rolling?'おまかせ':'P1を選ぶ'));
    else showPortrait(lead,portrait(automatic?-1:selected,0,undefined,true),leadCaption,
     automatic?($('localDraw')?.value==='random'?'おまかせ':'開始時に選出'):brawlDisplayName(f),automatic?'':f.type)
   }
   sync(opp);
   setText(right.firstElementChild,role());
   attr(right.querySelector('.fighter-info'),'aria-label',role()+'の技・詳細');
   attr(left.querySelector('.fighter-info'),'aria-label','P1の技・詳細');
   setHudHidden(left.querySelector('.side-actions'),automatic||empty||rolling);
   setHudHidden(right.querySelector('.side-actions'),automatic||+opp.value===-1);
   setHudHidden(random,automatic||mode!=='cpu'||rivals.cpu===-1||rivals.cpu===null);
   setHudHidden(difficulty,mode==='local');setHudHidden(row,mode==='training');
   if($('colorMain'))setText($('colorMain'),'カラー');
   if($('colorOther'))setText($('colorOther'),'カラー');
   syncBoard();digest();if(changed)silent=false
  }
  // A restored canvas can be empty even when its selection key is unchanged.
  // Reuse the buttons (focus, handlers and selection) and rebuild only the art.
  function restoreCard(card){
   const online=card.dataset.fighter!=null,id=Number(online?card.dataset.fighter:card.dataset.slot);
   const f=FIGHTERS[id];
   if(!f||online&&card.disabled||card.dataset.locked==='true')return;
   const label=card.querySelector(online?'strong':'span');
   if(!label.textContent)fighterLabel(label,brawlDisplayName(f),true);
   if(card.readyAtlas?.naturalWidth&&card.classList.contains('illustrated'))return;
   const cv=card.querySelector('canvas');
   if(!cv)return;
   if(online&&!(f.regalia||f.banner||f.coast))return lobbyAvatarPaint(cv,id,1,true);
   rosterPortrait(card,cv,id,true)
  }
  for(const board of [grid,picker])board.addEventListener('contextrestored',e=>{
   const card=e.target.closest('.fighter,.arena-picker-card');
   if(card)restoreCard(card)
  },true);
  // Retry once per visit or foreground restoration, never on every paint.
  function restoreGrid(){
   if($('menu').hidden){
    // The match is still ready when we return, but it didn't just become
    // ready. Don't restart both button sweeps on every display change.
    for(const b of [start,quick])b.classList.remove('arm');
    if(galleryObserver){
     gallery.classList.add('defer-art');
     galleryObserver.observe(gallery)
    }
    return
   }
   for(const key of ['base','image','royals']){
    const img=travellerPortrait[key];
    if(img?.complete&&!img.naturalWidth)travellerPortrait[key]=null
   }
   // Returning from a match doesn't fire pageshow or visibilitychange.
   // A retained selection key doesn't mean its canvas survived the match.
   local();
   for(const slot of slots)slot.querySelector('.prep-art')?.redraw?.();
   preview?.paint(0,false);
   grid.querySelectorAll('.fighter').forEach(restoreCard)
  }
  new MutationObserver(restoreGrid).observe($('menu'),{attributes:true,attributeFilter:['hidden']});
  pageFrames.wake.add(()=>{
   restoreGrid();
   if($('arenaOnlinePicker').open){
    picker.querySelectorAll('.arena-picker-card').forEach(restoreCard);pack(picker)
   }
   if(raf)cancelAnimationFrame(raf);
   raf=0;resume()
  });
  window.refreshDuel=local;
  $('outfitDialog')?.addEventListener('outfitchange',local);
  new MutationObserver(local).observe(opp,{attributes:true,attributeFilter:['disabled']});
  new MutationObserver(()=>{
   // Royal forms can be appended later, without reloading the menu.
   if(grid.lastElementChild!==lucky)grid.append(lucky);
   tileIndex.clear();
   syncBoard()
  }).observe(grid,{childList:true});
  new MutationObserver(local).observe(top,{attributes:true,attributeFilter:['hidden']});
  modes.addEventListener('click',()=>{
   editing=false;autoFrom=null;target=0;local();remember()
  });
  $('arenaTitleBattle').addEventListener('click',()=>{
   if(owner!==storageKey())restore();
   silent=true;editing=false;
   if(mode!==duelMode)changeMode(duelMode);
   local();silent=false
  });
  opp.addEventListener('change',()=>{if(mode in rivals)rivals[mode]=+opp.value;local()});
  new MutationObserver(local).observe(grid,{attributes:true,subtree:true,attributeFilter:['data-locked']});
  $('localDraw')?.addEventListener('change',local);
  local();
  for(const id of ['stocks','localSeconds','stage','localDraw','localContract'])$(id)?.addEventListener('change',digest);

  const host=$('hostTools'),ring=$('ringRules'),prep=ring.parentElement;
  const tabs=group('rule-tabs'),panes=[];
  const onlineRow=countersRow('onlineStocks','onlineSeconds');
  function split(first,end,title){
   const pane=group('rule-pane'),tab=el('button','',title);
   for(let n=first;n&&n!==end;){const next=n.nextElementSibling;pane.append(n);n=next}
   tabs.append(tab);panes.push({pane,tab});
   tab.onclick=()=>{for(const x of panes){x.pane.hidden=x.pane!==pane;x.tab.setAttribute('aria-pressed',String(x.pane===pane))}};
   return pane
  }
  const stageLabel=$('onlineStage').labels[0],botLabel=$('botFighter').labels[0];
  const modePane=split(host.querySelector('summary').nextElementSibling,stageLabel,'対戦形式');
  const mapPane=split(stageLabel,botLabel,'ステージ');
  const cpuPane=split(botLabel,$('roomRulesHint'),'CPU設定');
  host.querySelector('summary').after(tabs,modePane,mapPane,cpuPane);
  mapPane.prepend(onlineRow);
  control('onlineStage').after(group('hazards',$('onlineGimmicks').labels[0],control('onlineGimmicks'),$('onlineGimmicks')));
  prep.after(host);
  const add=el('button','ring-bots','＋ CPU設定'),format=el('button','ring-format','対戦形式');
  prep.append(group('ring-jumps',format,add));
  function show(which){
   host.open=true;panes[which].tab.click();host.scrollIntoView({block:'nearest'})
  }
  format.onclick=()=>show(0);ring.onclick=()=>show(1);add.onclick=()=>show(2);panes[1].tab.click();
  const mini=group('ring-view');ring.prepend(mini);
  stage.querySelector('.stage-pool')?.addEventListener('click',()=>queueMicrotask(digest));
  const updates=[movie('stage','stageGimmicks'),movie('onlineStage','onlineGimmicks'),movie('ptStage','ptGimmicks')];
  let previous='';
  function reflect(){
   updates[1]();
   if(!roomState)return;
   add.hidden=roomState.hostId!==onlineId||roomState.running;
   const stage=roomState.stage>=0?roomState.stage:roomState.stagePool?.[0]??0;
   const badge=[$('onlineStocks').value,$('onlineSeconds').value,stage,roomState.gimmicks].join('/');
   if(badge===previous)return;
   previous=badge;mini.replaceChildren(terrain(stage).box);
   ring.querySelector('small').textContent='ルール　'+$('onlineStocks').value+'機・'+(+$('onlineSeconds').value/60)+'分　›'
  }
  new MutationObserver(reflect).observe($('hostBadge'),{childList:true});
  new MutationObserver(updates[2]).observe($('ptHint'),{childList:true});
  stageIds.forEach((id,i)=>{
   const sync=()=>{updates[i]();if(i===0)digest()};
   $(id).refreshMovie=sync;$(['stageGimmicks','onlineGimmicks','ptGimmicks'][i]).refreshMovie=sync
  });
  reflect()
 }
 return {kind,tile,stepper,syncCounter,refreshTrigger,arrange}
}

const prepStyle=`
#menu #battleOptions1:not([hidden]),#menu #battleOptions2:not([hidden]){display:grid;grid-template-columns:minmax(0,1fr);gap:9px;margin:12px 0}
#menu #battleOptions1 .section,#menu #battleOptions2 .section{margin:0;min-width:0}
#menu #battleOptions1 [hidden],#menu #battleOptions2 [hidden],#onlineLobby .ring-bots[hidden]{display:none!important}
#menu #oppLabel,#menu label[for=stage],#hostTools label[for=onlineStage],#menu .stage-preview,#hostTools .stage-preview,.stage-pool.fixed-stage,#menu #battleOptions2 .section:empty{display:none!important}
.duel-line{display:grid;position:relative;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.duel-side{position:relative;min-width:0;--hue:#83c6ed;--wash:#385c79}
.duel-side:last-child{--hue:#ffae8c;--wash:#834234}
#menu .duel-side .choice-trigger,#hostTools [data-control=botFighter] .choice-trigger,#seekDialog [data-control=seekFighter] .choice-trigger{
 display:flex;flex-direction:column;align-items:center;gap:1px;justify-content:center;position:relative;padding:2px 4px 9px;
 background:radial-gradient(ellipse at 50% 86%,var(--wash,#5e503b),transparent 73%),linear-gradient(125deg,#141f2c,#0c101a);
 border:1px solid color-mix(in srgb,var(--hue,#deb36f) 55%,#15151c);overflow:hidden;text-align:center}
#menu .duel-side .choice-trigger:after,#hostTools [data-control=botFighter] button:after{position:absolute;right:9px;top:14px}
.side-label{z-index:1;position:absolute;left:10px;top:8px;font:bold 12px Georgia,serif;letter-spacing:.08em;color:var(--hue);pointer-events:none}
.versus{position:absolute;left:50%;top:43%;transform:translate(-50%,-50%);font:italic bold 21px Georgia;color:#efd59f;text-shadow:0 2px 7px #04060b,0 0 4px #04060b;z-index:2;pointer-events:none}
.prep-art,.mystery{width:100px;height:90px;object-fit:contain;display:block;filter:drop-shadow(0 3px 4px #08091275)}
.mystery{font:italic 48px/87px Georgia;text-align:center;color:#ffdf9a}
.duel-side .choice-trigger span{width:100%}
.choice-trigger strong,#choicePanel .choice-item strong{display:block;color:#fff2d4;font-size:clamp(14px,4vw,17px);white-space:normal;line-height:1.35}
.choice-trigger small,#choicePanel .choice-item small{font:500 11px/1.4 system-ui;color:#e1d8c5;display:block;white-space:normal}
/* Keep the controls below the portraits anchored when P1 is toggled. */
@media (pointer:coarse) and (orientation:portrait){
 #menu .match-layout #battleOptions1 .duel-side .choice-trigger{min-height:78px}
 #menu .match-layout #battleOptions1 .duel-side:first-child .side-actions[hidden]{
  display:flex!important;visibility:hidden;pointer-events:none}
 #menu .match-layout #roster,#arenaOnlinePickerGrid{overflow-anchor:none}
}
#menu .side-actions{display:flex;gap:4px;margin-top:4px}
#menu #battleOptions1 .side-actions :is(button,#colorOther){flex:1;width:auto;min-width:0;min-height:44px;scroll-margin-bottom:82px;font:600 13px/1.3 system-ui;color:#eddbb8;padding:3px;margin:0;background:#121b25;border:1px solid #746246}
#menu #battleOptions1 label,#menu #battleOptions2 label:not(.stage-pool label),#hostTools .rule-field label,#hostTools .hazards label{
 display:block;font:600 12px/1.4 system-ui;letter-spacing:.04em;border:0;margin:0 0 5px;padding:0;color:#dcc7a2}
#menu #battleOptions1 .choice-inline button,#hostTools [data-control=botLevel] button{padding:4px 1px;font-size:clamp(11px,3.2vw,14px);white-space:nowrap;min-height:40px}
.rule-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;min-width:0}
.rule-field{min-width:0}
body .choice-control.rule-step{display:grid;grid-template-columns:minmax(33px,1fr) minmax(50px,1.5fr) minmax(33px,1fr);gap:0}
body :is(#menu,#onlineLobby,#partyDialog #ptMain) .rule-step button{font-size:16px;justify-content:center;text-align:center;padding:0;min-width:0;border-radius:0;height:43px;min-height:40px}
body .rule-step .choice-trigger:after{display:none}
body :is(#menu,#onlineLobby,#partyDialog #ptMain) .rule-step .choice-trigger{background:#111821;border-inline:0;color:#ffdfa2}
body :is(#menu,#onlineLobby,#partyDialog #ptMain) .rule-step .nudge{font:500 20px system-ui;color:#e8cd96}
body :is(#menu,#onlineLobby,#partyDialog #ptMain) button.preview-trigger{position:relative;isolation:isolate;min-height:116px;overflow:hidden;text-align:left;padding:12px;border:1px solid #af915f;background:#111624;display:flex;align-items:center;gap:0}
.preview-trigger>span:empty{display:none}
.stage-frame{position:absolute;inset:0;z-index:-1;display:flex;justify-content:flex-end}
.arena-sky{display:block;position:relative;aspect-ratio:16/9;background-color:#202735;overflow:hidden;pointer-events:none}
.stage-frame .arena-sky{width:72%;height:100%;mask-image:linear-gradient(to right,transparent,black 36%)}
.arena-sky canvas{width:100%;height:100%;display:block}
.stage-copy{width:55%;text-shadow:0 2px 4px #03060a,0 0 6px #04070b}
.stage-copy:before{content:'STAGE　›';font:600 11px/1.6 Georgia;letter-spacing:.18em;color:#ecc88b}
.stage-copy strong{margin:3px 0}
.hazards{display:flex;align-items:center;gap:10px;margin:8px 0}
#menu #battleOptions2 .hazards label,#hostTools .hazards label{flex:none;margin:0}
.hazards .choice-control{flex:1}
body :is(#menu #battleOptions2,#onlineLobby #hostTools) .hazards button{padding:4px 1px;font:600 13px system-ui;min-height:40px}
#menu .other-modes,#onlineLobby .ring-bots{font-size:12px;padding:5px 8px;color:#ffe0a9;min-height:37px}
#menu .menu-top{flex-wrap:wrap}
#onlineLobby #hostTools{margin:8px 0;min-width:0;width:100%;box-sizing:border-box}
#onlineLobby #hostTools:not([open]){display:none}
#onlineLobby #hostTools summary{display:block;line-height:1.5;font-size:12px}
#hostTools .rule-tabs{display:flex;gap:4px;margin:8px 0}
#hostTools .rule-tabs button{flex:1;min-width:0;padding:5px;font-size:13px;min-height:42px}
#hostTools .rule-tabs button[aria-pressed=true]{background:var(--lit);color:#150e09}
#hostTools .rule-pair{margin:10px 0}
#hostTools .rule-pane{min-width:0}
#onlineLobby .ring-bots{grid-column:1/-1;width:100%}
#onlineLobby #ringRules{position:relative;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;min-height:80px;text-align:left;gap:5px;padding:10px;color:#fff1d7;text-shadow:0 1px 3px #000}
#onlineLobby #ringRules :is(small,b){position:relative;white-space:normal;line-height:1.5;color:#fff1d7}
.ring-view{position:absolute;inset:0;z-index:-1;opacity:.58}
.ring-view .arena-sky{height:100%;width:100%;mask-image:linear-gradient(95deg,#0003,#000)}
body #choicePanel:is([data-kind=heroes],[data-kind=scenes]){width:min(96vw,750px)}
#choicePanel .choice-list{grid-auto-rows:max-content;align-content:start}
#choicePanel[data-kind=heroes] .choice-list{grid-template-columns:repeat(auto-fit,minmax(min(29%,112px),1fr))}
#choicePanel[data-kind=scenes] .choice-list{grid-template-columns:repeat(auto-fit,minmax(min(43%,195px),1fr))}
#choicePanel[data-kind=numbers] .choice-list{grid-template-columns:repeat(3,minmax(0,1fr))}
body #choicePanel:not([data-kind=""]) .choice-item{position:relative;flex-direction:column;text-align:center;padding:5px 2px;gap:3px;justify-content:center}
body #choicePanel:not([data-kind=""]) .choice-item:before{display:none}
body #choicePanel:not([data-kind=""]) .choice-item[aria-pressed=true]:after{content:'✓';position:absolute;top:3px;left:3px;background:#ebd29c;color:#21180d;border-radius:50%;width:20px;font:700 14px/20px system-ui}
#choicePanel .prep-art,#choicePanel .mystery{width:min(100%,83px);height:74px;line-height:74px}
#choicePanel .choice-item strong{font-size:13px}
body #choicePanel[data-kind=heroes] button.choice-item{min-height:64px}
body #choicePanel[data-kind=heroes] .choice-list{grid-template-columns:repeat(6,minmax(0,1fr));gap:3px;padding:6px}
body #choicePanel[data-kind=heroes] .choice-item :is(.prep-art,.mystery){height:clamp(36px,10vw,65px);line-height:1;font-size:34px}
body #choicePanel[data-kind=heroes] .choice-item strong{font-size:clamp(9px,2.6vw,13px);line-height:1.2}
body #choicePanel[data-kind=heroes] .choice-item small{display:none}
body #choicePanel[data-kind=heroes] .choice-item{justify-content:start;gap:2px}
@media(min-width:560px){body #choicePanel[data-kind=heroes] .choice-list{grid-template-columns:repeat(12,minmax(0,1fr))}}
body #choicePanel[data-kind=scenes] button.choice-item{min-height:144px}
#choicePanel .arena-sky{width:100%}
#choicePanel .choice-item:disabled{opacity:.5}
#partyDialog [data-control=ptStocks],#partyDialog [data-control=ptGimmicks]{margin:8px 0}
@media(max-width:759px){
 #menu:has(#battleOptions1:not([hidden])) .visual.arena-preview{display:none}
 #menu #modes{margin-bottom:9px}
 #menu .menu-top h2{font-size:18px}
 #menu #battleOptions1 .prep-art{height:79px}
}
@media(min-width:760px){
 .stage-frame .arena-sky{max-width:300px}
 #menu #battleOptions1 .prep-art{height:109px;width:125px}
}

/* The roster is the main surface. Keep the sheet in place so changing a
   rule and returning to the board never loses the slot or scroll context. */
body #menu #profileButton{position:relative;top:auto}
body #menu{grid-template-columns:minmax(0,1fr);row-gap:8px}
body #menu .visual.arena-preview{display:none}
/* The opaque sheet hides all cards. Preserve their measured height so
   opening a modal midway down a phone screen doesn't move the controls. */
body:has(#arenaFighterDialog[open],#outfitDialog[open]) #menu #roster[style*="--board-height"]{
 content-visibility:hidden;contain-intrinsic-block-size:var(--board-height)
}
body :is(#arenaFighterDialog,#outfitDialog)::backdrop{
 background:radial-gradient(ellipse at top,#213145,#0c111c 58%,#050810)
}
body:has(#outfitDialog[open]){overflow:hidden}
body #menu .menu-top{margin:0 0 7px;padding:0 0 6px}
body #menu .menu-top h2{font-size:19px}
body #menu .match-layout .section:has(#roster){gap:6px;margin:0;min-width:0}
#menu .match-layout [hidden]{display:none!important}
body #menu .match-layout.editing :is(#roster,#battleOptions1){display:none!important}
/* Retain the card layout while editing. Collapse the box, including its
   borders, and exclude the hidden buttons from focus and hit testing. */
@supports (content-visibility:hidden){
 body #menu .match-layout.editing #roster{
  display:flex!important;content-visibility:hidden;visibility:hidden;
  height:0;min-height:0;border:0;pointer-events:none
 }
}
#menu .board-tabs{display:flex;align-items:stretch;gap:5px;margin-top:8px;scroll-margin-top:6px}
#menu .board-tabs button{min-width:0;flex:1;min-height:44px;font:600 13px/1.25 system-ui;padding:5px;color:#f8e5be;border:1px solid #846d46;background:#131d27}
#menu .board-tabs button:first-child[aria-pressed=true]{border-color:#98dbff;background:linear-gradient(115deg,#214463,#15202f);color:#bce6ff;box-shadow:inset 0 -2px #88cef4}
#menu .board-tabs button:nth-child(2)[aria-pressed=true]{border-color:#ffa884;background:linear-gradient(115deg,#622d22,#291e1b);color:#ffcbad;box-shadow:inset 0 -2px #ffa884}
#menu .board-tabs button.edit-match{display:flex;justify-content:center;align-items:center;gap:7px;padding:2px 5px;flex:1.38}
#menu .edit-match>*{pointer-events:none}
#menu .edit-match .thumb{flex:1;max-width:90px;min-width:0}
#menu .thumb .arena-sky{width:100%;max-height:40px}
#menu .random-map{position:relative}
#menu .random-map:after{content:'?';position:absolute;inset:0;display:grid;place-items:center;background:#09101866;color:#ffe5a7;font:italic bold 21px Georgia;text-shadow:0 2px 3px black}
#menu .rule-summary{font-size:12px;line-height:1.4;text-align:left}
#menu .rule-summary span{display:block;font-size:11px;font-weight:500}
#menu .edit-match[aria-expanded=true],#menu .finish-rules{color:#211606;background:var(--lit)}
#menu .finish-rules{min-height:44px;width:100%;margin:5px 0}
#menu .rule-sheet{max-width:690px;margin:auto}
/* One quiet moving light across the entire cast. Rows absorb the last
   few slots evenly, including newly unlocked royal forms. */
#menu .match-layout #roster,#arenaOnlinePicker #arenaOnlinePickerGrid{
 position:relative;isolation:isolate;display:flex;flex-wrap:wrap;align-content:flex-start;
 gap:0;padding:0;overflow:hidden;border:1px solid #9d8658;
 background:linear-gradient(120deg,#111e2d,#2d3c4c 27%,#252638 54%,#393443 73%,#161f2a)}
#arenaOnlinePicker #arenaOnlinePickerGrid{margin:6px;overflow-y:auto}
#menu .match-layout #roster:before,#arenaOnlinePicker #arenaOnlinePickerGrid:before{
 content:'';position:absolute;inset:0 -38%;z-index:-1;pointer-events:none;
 background:linear-gradient(115deg,transparent 21%,#a9dafa20 40%,#ffc78313 55%,transparent 76%);
 animation:rosterLight 19s ease-in-out infinite alternate}
#arenaOnlinePicker #arenaOnlinePickerGrid:before{
 inset:0;background-size:175% 100%;animation-name:pickerLight}
@keyframes pickerLight{from{background-position:0% 50%}to{background-position:100% 50%}}
@keyframes rosterLight{from{transform:translateX(-18%)}to{transform:translateX(18%)}}
#menu .match-layout #roster :is(.fighter,.random-slot),#arenaOnlinePicker #arenaOnlinePickerGrid :is(.arena-picker-card,.random-slot){
 display:flex;align-items:center;justify-content:center;position:relative;box-sizing:border-box;
 flex:1 0 calc(100% / var(--row-size,7) - .1px);margin:0;
 padding:0;overflow:hidden;min-width:0;min-height:43px;border-radius:0;
 background:transparent;box-shadow:none;border:0;border-right:1px solid #cddced42;border-bottom:1px solid #cddced42}
#menu .match-layout #roster .fighter.locked:not(.traveller),#arenaOnlinePicker #arenaOnlinePickerGrid .arena-picker-card:disabled{display:none}
#menu .match-layout #roster .fighter:before,#arenaOnlinePicker #arenaOnlinePickerGrid .arena-picker-card:before{display:none}
#menu .match-layout #roster .fighter.illustrated canvas,
#arenaOnlinePicker #arenaOnlinePickerGrid .arena-picker-card.illustrated canvas{visibility:hidden}
#menu .match-layout #roster .fighter.illustrated:before,
#arenaOnlinePicker #arenaOnlinePickerGrid .arena-picker-card.illustrated:before{
 content:'';display:block;position:absolute;inset:0 0 15px;margin:auto;height:calc(100% - 15px);width:auto;
 aspect-ratio:1;transform:scaleX(var(--flip));opacity:1;z-index:1;pointer-events:none;
 background:var(--sheet) var(--crop)/var(--sheet-width) var(--sheet-height,200%) no-repeat;
 mask-image:radial-gradient(circle,#000 42%,transparent 71%)}
/* The placeholder provides the same layout on load and on error. */
#menu .match-layout #roster .fighter.base-portrait.illustrated:before{
 inset:0 0 15px;width:var(--portrait-width,100%);height:auto;aspect-ratio:156/126;
 max-height:78px;background-size:600% 600%;mask-image:none;scale:1.12;transform-origin:center 85%}
#menu .match-layout #roster .traveller.locked:is(.fighter):before{
 content:'';position:absolute;display:block;inset:14%;width:auto;height:auto;opacity:.86;mask-image:none;
 background:var(--seal) center/contain no-repeat;transform:none}
#menu .match-layout #roster .traveller.locked canvas{visibility:hidden!important}
#menu .match-layout #roster .traveller.locked:is(.fighter):after{
 content:'未解放';display:block;position:absolute;inset:0 auto auto 0;background:#101826e6;color:#f3dba3;
 font:600 8px/1.6 system-ui;letter-spacing:0;padding:0 3px;z-index:2}
#profileSheet .challenge-row:focus{outline:2px solid #f4d694;outline-offset:-2px;background:#403626}
#menu .match-layout #roster .random-slot,#arenaOnlinePicker #arenaOnlinePickerGrid .random-slot{
 flex-direction:column;gap:0;color:#ffe1a0;background:radial-gradient(ellipse,#eab95619,transparent 74%)}
:is(#roster,#arenaOnlinePickerGrid) .random-slot i{
 display:grid;place-items:center;font:bold italic clamp(25px,calc(var(--portrait-width)*.74),62px)/1 Georgia,serif;
 text-shadow:0 1px 4px #130f08;flex:1;min-height:0}
:is(#roster,#arenaOnlinePickerGrid) .random-slot span{
 font:600 clamp(8px,calc(var(--portrait-width)*.2),11px)/15px system-ui;white-space:nowrap;letter-spacing:0}
#menu .match-layout #roster :is(.fighter,.random-slot):focus-visible,#arenaOnlinePicker #arenaOnlinePickerGrid :is(.arena-picker-card,.random-slot):focus-visible{outline-offset:-3px}
@media(hover:hover){
 #menu .match-layout #roster :is(.fighter,.random-slot):enabled:hover,#arenaOnlinePicker #arenaOnlinePickerGrid :is(.arena-picker-card,.random-slot):hover{background:#fff1cd17}
}
#arenaOnlinePicker #arenaOnlinePickerGrid :is(.arena-picker-card,.random-slot)[aria-pressed=true]{background:#ffdf9e19;box-shadow:inset 0 0 0 2px #ffe1a3}
#menu .match-layout #roster .fighter canvas,#arenaOnlinePicker #arenaOnlinePickerGrid .arena-picker-card :is(canvas,img){
 width:var(--portrait-width,100%);height:auto;aspect-ratio:1.15;max-height:78px;object-fit:contain;scale:1.12;transform-origin:center 85%;background:none;z-index:1}
#menu .match-layout #roster .fighter small,#arenaOnlinePicker #arenaOnlinePickerGrid .arena-picker-card small{display:none}
#menu .match-layout #roster .fighter span,#arenaOnlinePicker #arenaOnlinePickerGrid .arena-picker-card strong{position:relative;z-index:1;min-height:15px;line-height:1.2;padding:1px 0 2px;white-space:nowrap;color:#f6edda;overflow:hidden;font-size:clamp(8px,calc(var(--label-width,51px) * .97 / var(--name-units,6)),11px);flex:none;text-overflow:ellipsis;display:block}
#menu .match-layout #roster :is(.fighter,.random-slot)[data-pick=""]{box-shadow:none}
#menu .match-layout #roster :is(.fighter,.random-slot)[data-pick=""]:after{display:none}
#menu .match-layout #roster :is(.fighter,.random-slot):not([data-pick=""]){--accent:#ffae8f;box-shadow:inset 0 0 0 2px var(--accent);background:color-mix(in srgb,var(--accent) 11%,transparent)}
#menu .match-layout #roster :is(.fighter,.random-slot)[data-pick=P1]{--accent:#87d7ff}
#menu .match-layout #roster :is(.fighter,.random-slot)[data-pick=VS]{--accent:#ffd170}
#menu .match-layout #roster :is(.fighter,.random-slot):not([data-pick=""]):after{content:attr(data-pick);position:absolute;top:0;left:0;right:auto;color:#10161b;background:var(--accent);font:900 10px/1.4 system-ui;padding:0 3px;z-index:2;text-shadow:none}
#menu .duel-side .choice-trigger[aria-pressed=true]{border-color:var(--hue);box-shadow:inset 0 -2px var(--hue)}
#menu .duel-side .choice-trigger:after{display:none}
#menu .duel-side .choice-trigger{isolation:isolate}
#menu .duel-side .choice-trigger:before{
 content:'';position:absolute;pointer-events:none;z-index:-1;left:29%;top:50%;
 height:124%;aspect-ratio:1;transform:translate(-50%,-50%);
 background:var(--seal,none) center/contain no-repeat;opacity:.31}
#menu .duel-side .choice-trigger strong{text-wrap:balance;word-break:keep-all;text-shadow:0 1px 3px #090e17}
#menu .match-layout .duel-side .choice-trigger{min-height:76px;flex-direction:row;padding:2px 5px;gap:2px}
#menu .duel-side .choice-trigger :is(.duel-copy,span){width:auto;flex:1;min-width:0;overflow-wrap:anywhere}
#menu .match-layout #battleOptions1 .prep-art,#menu .match-layout .mystery{width:44%;height:72px;line-height:70px;object-position:center bottom}
#menu .match-layout .side-label{left:6px;top:4px;font-size:10px}
#menu .duel-side .choice-trigger strong{font-size:clamp(12px,3.5vw,17px)}
#menu .duel-side .choice-trigger small{font-size:10px}
#menu .duel-line{gap:14px}
#menu .versus{top:33%;font-size:16px}
#menu .match-layout #battleOptions1{margin:7px 0;gap:7px}
#menu .match-layout #battleOptions1 .section:has(#difficulty){display:flex;align-items:center;gap:8px}
#menu .match-layout #battleOptions1 label[for=difficulty]{margin:0;flex:none}
#menu #battleOptions1 #oppLabel{display:none}
#menu #battleOptions1 .duel-side:last-child{justify-content:flex-start;gap:0}
#menu .match-layout .duel-side:last-child{display:block}
#onlineLobby .ring-jumps{display:flex;gap:6px;grid-column:1/-1}
#onlineLobby .ring-jumps button{flex:1;min-height:40px;padding:5px;font-size:13px}
body #partyDialog #ptRules .ptRow{grid-template-columns:minmax(0,1fr)}
body #partyDialog #ptRules .stage-pool summary{font-size:11px;line-height:1.45;white-space:normal}
body #partyDialog #ptRules .rule-step{min-width:0;width:100%}
#arenaOnlinePicker[data-target=botFighter] #arenaOnlinePickerGrid .arena-picker-card{min-height:72px}
@media(max-width:359px){
 #menu .board-tabs button{font-size:11px}
 #menu .match-layout #battleOptions1 label[for=difficulty]{font-size:10px}
}
@media(min-width:560px){
 body #arenaOnlinePicker{width:min(96vw,1120px)}
 body #choicePanel[data-kind=heroes]{width:min(96vw,1080px)}
}
@media(min-width:761px){
 body #menu #modeGallery{grid-template-columns:repeat(4,minmax(0,1fr))}
 #menu .match-layout #battleOptions1:not([hidden]){grid-template-columns:minmax(0,2.3fr) minmax(0,1fr);gap:16px;align-items:center}
 #menu .match-layout #battleOptions1 .section:has(#difficulty){display:block}
 #menu .match-layout #battleOptions1 label[for=difficulty]{margin:0 0 6px}
 #menu .match-layout [data-control=difficulty]{display:grid;grid-template-columns:1fr 1fr}
 #menu .match-layout .duel-side .choice-trigger{min-height:94px}
 #menu .match-layout #battleOptions1 .prep-art{height:88px}
 #menu .board-tabs button{font-size:15px}
 #menu .menu-actions{position:sticky;bottom:0;z-index:6;padding:5px;margin:5px 0}
}
@media(orientation:landscape) and (max-height:550px){
 #menu .match-layout #roster .fighter.base-portrait.illustrated:before,
 #menu .match-layout #roster .fighter canvas{max-height:clamp(31px,10vh,54px)}
 #menu #roster .random-slot i{font-size:clamp(24px,8vh,40px)}
 body #menu .menu-actions{position:static}
 body #menu .board-tabs{margin-top:2px}
 body #menu .board-tabs button{padding-block:2px}
 body #menu .board-tabs .thumb .arena-sky{max-height:32px}
 body #menu .menu-top{margin:0 0 4px;padding:0}
 body #menu #modes{margin-bottom:4px}
 body #menu #profileButton{padding-block:4px}
 body:not(.playing):not(.expedition-playing) .app:has(#menu:not([hidden]))>header{margin-bottom:6px;padding-bottom:5px}
 body #menu:has(#profileButton) > div:has(>#modes),body #menu #profileButton{grid-area:1/1}
 body #menu #profileButton{align-self:start;width:43%;min-height:38px}
 body #menu:has(#profileButton) .menu-top{margin-left:44%;flex-wrap:nowrap;justify-content:flex-end}
 body #menu .menu-top:has(#arenaRecent:not([hidden])) h2{display:none}
 body #menu .menu-top #arenaRecent{flex:1;min-width:0;width:auto;margin:0;font-size:12px}
 body #menu .menu-top .other-modes{flex:none}
 body #menu .match-layout #battleOptions1 label[for=difficulty]{display:none}
 body #menu .match-layout #battleOptions1 .choice-inline button{min-height:41px}
 body #menu .match-layout #battleOptions1{gap:12px}
 body #menu #battleOptions1 .side-actions :is(button,#colorOther){min-height:38px;font-size:12px}
 #menu .match-layout #roster .fighter span{font-size:10px;min-height:12px}
 #menu .match-layout #battleOptions1:not([hidden]){grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:12px}
 #menu .match-layout #battleOptions1 .section:has(#difficulty){display:block}
 #menu .match-layout [data-control=difficulty]{display:grid;grid-template-columns:1fr 1fr}
 #menu .match-layout #battleOptions1 .duel-side .choice-trigger{min-height:56px}
 #menu .match-layout #battleOptions1 .prep-art{height:53px}
 #menu .menu-actions .start{min-height:39px}
 #menu .board-tabs button{min-height:38px}
}

#menu .duel-side .choice-trigger .slot-symbol{
 color:var(--hue);font:400 34px/1 system-ui;opacity:.9;font-style:normal}
#menu .duel-side .choice-trigger:has(.slot-symbol){gap:10px}
#menu .duel-side .choice-trigger:has(.slot-symbol) strong{font-size:14px}
#menu .shuffle-foe{margin-top:4px;min-height:34px;padding:4px 8px;width:100%;font-size:12px;line-height:1.25;background:#1c1a22;color:#f5d6b4;border:1px solid #725c49}
#menu .board-tabs #quickStart:enabled{background:var(--lit);color:#251702;border-color:#e4c384}
#menu :is(#start,#quickStart){isolation:isolate;overflow:hidden;position:relative}
#menu #start:disabled,#menu #quickStart:disabled{background:#202936;color:#b9c4d3;border:1px solid #637284;box-shadow:none;opacity:1}
#menu #start[data-armed=true]{box-shadow:inset 0 0 0 2px #72532d66,0 0 13px #efbb5d33}
#menu :is(#start,#quickStart).arm:after{content:'';position:absolute;inset:0;pointer-events:none;
 background:linear-gradient(110deg,transparent 31%,#fff7cf99 50%,transparent 69%);
 animation:readyShine .56s ease-out both}
@keyframes readyShine{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
/* Keep the selection highlight, without repainting a full scrolling
   grid for ambient movement or translucent button transitions. */
@media(pointer:coarse),(hover:none){
 #menu #modeGallery.defer-art button:before{content:none}
 #menu .match-layout #roster:before,#arenaOnlinePicker #arenaOnlinePickerGrid:before{display:none;animation:none}
 #menu .match-layout #roster .fighter,#arenaOnlinePicker #arenaOnlinePickerGrid .arena-picker-card{contain:layout paint;transition:none}
}
@media(prefers-reduced-motion:reduce){
 #menu .match-layout #roster:before,#arenaOnlinePicker #arenaOnlinePickerGrid:before,#menu :is(#start,#quickStart).arm:after{animation:none;display:none}
}
`;
