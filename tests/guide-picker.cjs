const {vm,assert,context,IDs,el}=require('./arena-harness.cjs');
const run=src=>vm.runInContext(src,context);
assert.equal(run(`FIGHTERS.filter((f,i)=>{
 const notes=[],rows=guideRows(i,goroArts,notes).join('');
 const key=Object.keys(LIFT_TIPS).find(k=>k.startsWith(f.role+'_'));
 if(!key)return false;
 return !rows.includes(LIFT_TIPS[key])&&!rows.includes(LIFT_BOOK[key][1])&&notes.some(n=>n.text===LIFT_TIPS[key]&&n.route===LIFT_BOOK[key][1])&&rows.includes(LIFT_BOOK[key][0])
}).length`),15);
const cards=[];let count=0;
context.document.createElement=tag=>({...el(),tag,children:[],appendChild(node){this.children.push(node)},toDataURL(){return 'data:image/png;base64,'+(++count)}});
IDs.arenaOnlinePickerGrid.appendChild=card=>cards.push(card);
run("scene='expedition-menu';$('expHero').disabled=false;$('expHero').options=FIGHTERS.map((f,i)=>({value:String(i),disabled:!unlockedFighter(i)}));openArenaOnlinePicker('expHero')");
const arena=process.argv[2].includes('arena/index.html');
assert.equal(cards.length,arena?52:46);
if(arena)assert(cards.every(card=>!card.disabled));
for(const card of cards){
 const art=card.children[0];
 if(run('((f)=>f.regalia||f.banner||f.coast)(FIGHTERS['+card.dataset.fighter+'])')){assert.equal(art.tag,'canvas');continue}
 assert.equal(art.tag,'img');
 assert.equal(Boolean(art.src),!card.disabled);
}
const draws=count;
assert.ok(draws>0);
run("closeArenaOnlinePicker();openArenaOnlinePicker('expHero')");
assert.equal(count,draws);
console.log('PASS 15 move descriptions and cached picker images for '+draws+' available fighters');
run(`(()=>{
 for(const role of ['dual','relay','morph','duet']){
  const type=FIGHTERS.findIndex(f=>f.role===role),f=FIGHTERS[type];
  for(let base=0;base<8;base++){
   const m={players:Array.from({length:4},()=>({type})),s:{outfits:Array(4).fill({[type]:base})}};
   wardrobe.assign(m);
   const paints=[];
   for(const {outfit} of m.players){
    const palette=p=>wardrobe.palette(outfit,p,f);
    paints.push(palette({}));
    if(role==='dual')paints.push(palette({secondary:true}));
    if(role==='morph')paints.push(palette({form:'beast'}));
    if(role==='relay')paints.push(palette({relay:1}),palette({relay:2}));
    if(role==='duet')paints.push(wardrobe.member(outfit,role,1));
   }
   if(new Set(paints.map(i=>wardrobe.dye(i,'#8599b1'))).size!==paints.length)throw Error(role+' duplicate member shade '+base);
  }
 }
})()`);
console.log('PASS independent group palettes in 4-player mirrors for every outfit');
run('renderMoveGuide(5)');
IDs.artSearch.value='月掃き';
IDs.artTipsTab.onclick();
assert.match(IDs.artNotes.innerHTML,/前後の足元 → 真上/);
assert.match(IDs.artNotes.innerHTML,/お手玉/);
assert.equal(IDs.moveTable.hidden,true);
assert.equal(IDs.artCount.textContent,'1件');
IDs.artDataTab.onclick();
assert.equal(IDs.artSearch.value,'月掃き');
assert.equal(IDs.artNotes.hidden,true);
assert.equal(IDs.moveTable.hidden,false);
run('renderMoveGuide(14)');
assert.equal(IDs.artSearch.value,'');
assert.equal(IDs.artNotes.innerHTML,'');
assert.doesNotMatch(IDs.moveTable.innerHTML,/命中後に|被弾威力|消費して|お手玉/);
console.log('PASS separate move data and tactics views, persistent search and fighter reset');
IDs.practicePick.replaceChildren=()=>{};
IDs.practiceCard.hidden=true;
run("scene='game';mode='training';match=newMatch({mode,arena:true,p1:5,p2:2,stage:0,stocks:3});match.count=0");
IDs.practiceMoves.onclick();
assert.equal(IDs.practiceCard.hidden,false);
assert.match(IDs.practiceText.textContent,/お手玉/);
run('step(match,[blank(),blank()])');
assert.ok(run('match.frame')>0);
IDs.practicePrev.onclick();
assert.doesNotMatch(IDs.practiceText.textContent,/お手玉/);
IDs.practiceClose.onclick();
assert.equal(IDs.practiceCard.hidden,true);
console.log('PASS current fighter live move card');
run(`FIGHTERS.forEach((f,i)=>{
 const list=[];guideRows(i,goroArts,[],list);
 if(!list.some(e=>/上必殺の動作後|上必殺で残り/.test(e.tip))||
    !list.some(e=>/撃墜型|コンボ型/.test(e.tip)))throw Error('missing air guide '+i)
})`);
run("scene='menu';$('expStoryOpen').onclick()");
const intros=new Set();
for(let i=0;i<36;i++){
 IDs.expHero.value=String(i);IDs.expHero.onchange();
 const intro=IDs.expRouteText.textContent;
 assert.ok(intro&&IDs.expPromise.textContent,'missing prologue '+i);
 assert.doesNotMatch(intro,/エルディアス|オルド|中ボス|第\d+戦|三形態/);
 intros.add(intro)
}
assert.equal(intros.size,36);
IDs.expHero.value='0';IDs.expHero.onchange();IDs.expHeroInfo.onclick();
assert.equal(IDs.arenaLoreText.textContent,IDs.expRouteText.textContent);
run('closeArenaFighter()');
IDs.expStoryStart.onclick();
assert.doesNotMatch(IDs.expTrack.innerHTML,/gate|rival|king|♜|♛|✦/);
console.log('PASS spoiler-free story selection, details and future stages');
const {listeners,win}=require('./arena-harness.cjs');
context.Audio=class{
 paused=true;
 play(){this.paused=false}
 pause(){this.paused=true}
};
run('musicEnabled=true;muted=false');
IDs.expNext.onclick();
assert(run("scene==='expedition-game'&&!battleMusic.paused"));
run('battleMusic.pause()');
for(const fn of win.handlers.focus)fn({});
assert(run('!battleMusic.paused'));
const down={pointerType:'touch',pointerId:8,clientX:90,clientY:50,preventDefault(){}};
IDs.expStick.setPointerCapture=()=>{throw Error('capture unavailable')};
const press=()=>IDs.expStick.handlers.pointerdown[0](down);
press();
assert.match(IDs.expKnob.style.transform,/translate/);
for(const fn of listeners.pointerup)fn({pointerId:9});
assert(IDs.expKnob.style.transform);
for(const fn of listeners.pointercancel)fn(down);
assert.equal(IDs.expKnob.style.transform,'');
press();
for(const fn of listeners.touchend)fn({touches:[]});
assert.equal(IDs.expKnob.style.transform,'');
press();
for(const fn of win.handlers.orientationchange)fn({});
assert.equal(IDs.expKnob.style.transform,'');
IDs.expBattleLeave.onclick();
assert(run('battleMusic.paused'));
console.log('PASS story stick capture failure, multi-touch release, rotation and music resumption');
// The king's rendered pose and apparent depth never enter XY combat.
for(const [style,reach,height] of [['knight',26,110],['beast',72,72],['abyss',72,216]]){
 const check=(x,y,z)=>run(`touches({x:${x},y:${388-y},z:${z},r:6},{hpBoss:true,royalBody:'${style}',x:0,y:388,f:{style:'heavy',size:1},z:${-z}})`);
 for(const z of [-1000,0,1000]){
  assert(check(reach,23,z));assert(check(-reach,23,z));assert(check(0,height,z));
  assert(!check(245,20,z))
 }
}
console.log('PASS royal hit zones at ground and head height, independent of render depth');

{
 const {ctx}=require('./arena-harness.cjs');
 const E=run('({FIGHTERS,UP_ROUTES,guideRows,goroArts,newMatch,step,blank,arenaFX})');
 for(const [role,[name,,tip]] of Object.entries(E.UP_ROUTES)){
  const i=E.FIGHTERS.findIndex(f=>f.role===role),list=[];
  E.guideRows(i,E.goroArts,[],list);
  const row=list.find(r=>r.input==='上必殺'&&r.title===name);
  assert(row?.tip.includes(tip),JSON.stringify([role,row]));
  const m=E.newMatch({mode:'online',stage:3,p1:i,p2:0,arena:true,stocks:3,seed:42});
  const p=m.players[0];m.count=0;
  const edge=m.stage.platforms[0];
  Object.assign(p,{x:edge.x-102,y:edge.y+72,ground:false,groundOn:null,inv:0});
  for(let t=0;t<58;t++){
   E.step(m,[{...E.blank(),special:t===0||i===33||i===5,y:t===0?-1:i===28?1:0,x:t?1:.65},E.blank()]);
   if(!t)assert.equal(p.attack.routeKey,role);
   if(p.attack)E.arenaFX(ctx,p,m)
  }
 }
 console.log('PASS recovery guides, effects and input in',process.argv[2])
}

{
 const {ctx,touchButtons,no}=require('./arena-harness.cjs');
 const api=run('({FIGHTERS,GRAPPLE_BOOK,guideRows,goroArts,newMatch,step,blank,arenaFX})');
 const button=touchButtons.find(b=>b.dataset.act==='grab');
 const event=(x,y)=>({pointerId:811,clientX:x,clientY:y,pointerType:'touch',preventDefault:no});
 const press=(dy=0)=>{
  button.handlers.pointerdown[0](event(50,50));
  button.handlers.pointerup[0](event(50,50+dy));
  return run('(()=>{const input=inputFor(0);tapQueue.clear();touchDirs={};return input})()')
 };
 for(const [role,[wire,name]] of Object.entries(api.GRAPPLE_BOOK)){
  const i=api.FIGHTERS.findIndex(f=>f.role===role),list=[];
  api.guideRows(i,api.goroArts,[],list);
  assert(list.some(r=>r.input==='空中つかみ'&&r.title===name&&r.tip.includes('上下左右')));
  assert.equal(list.some(r=>r.title==='ワイヤー復帰'),!!wire);
  if(wire)assert(list.some(r=>r.title===wire&&r.input==='地上ワイヤーつかみ'));
  const m=run("mode='cpu';scene='game';clearInput();match=newMatch({mode:'cpu',p1:"+i+",p2:0,stage:3,arena:true,stocks:3,seed:4})");
  const [p,o]=m.players;m.count=0;
  for(const q of m.players)Object.assign(q,{x:335+q.i*(wire?116:48),y:255,inv:0,ground:false,groundOn:null});
  for(let t=0;t<55&&!o.damage;t++){
   const input=!t?press():p.hold?.reeling&&p.hold.age===5?press(-36):api.blank();
   api.step(m,[input,api.blank()]);
   api.arenaFX(ctx,p,m)
  }
  assert(o.damage>0&&p.throwAnim?.dir==='up',role)
 }
 console.log('PASS 12 grapple guides, simulated touch grabs, throw flicks and effects in',process.argv[2])
}

{
 const {ctx}=require('./arena-harness.cjs');
 const E=run('({FIGHTERS,groundThrow,guideRows,goroArts,newMatch,step,blank,arenaFX})');
 for(const [type,f] of E.FIGHTERS.entries()){
  const list=[];E.guideRows(type,E.goroArts,[],list);
  const forms=f.role==='morph'?2:f.role==='relay'?3:1;
  for(let form=0;form<forms;form++)for(const dir of ['forward','back','up','down']){
   const p={type,f,face:1,form:f.role==='morph'&&form?'beast':'base',relay:f.role==='relay'?form:0};
   const a=E.groundThrow(p,dir);
   const row=list.filter(r=>r.input===a.label)[form];
   assert.equal(row?.title,a.artName,[type,form,dir]);
   assert.equal(+row.damage,a.dmg);
   assert(row.tip.includes(a.lag+'F')&&!row.tip.includes('undefined'));
   if(a.link)assert(row.tip.includes('下投げ → 上弱'));
   if(a.art==='echo')assert(row.tip.includes('撃墜'))
  }
 }
 for(const [p1,x,y] of [[13,-1,0],[0,0,1],[24,0,1],[28,0,-1]]){
  const m=E.newMatch({mode:'online',stage:3,p1,p2:1,arena:true,stocks:3,seed:7});
  const [p,o]=m.players,pl=m.stage.platforms[0];m.count=0;
  for(const q of [p,o])Object.assign(q,{x:370+q.i*39,y:pl.y,ground:true,groundOn:pl,inv:0});
  for(let i=0;i<55&&!o.damage;i++){
   E.step(m,[{...E.blank(),grab:!i,...(p.hold?.age>=7?{x,y}:{})},E.blank()]);
   E.arenaFX(ctx,p,m)
  }
  assert(o.damage>0)
 }
 console.log('PASS throw names, tips, damage and windup effects in',process.argv[2])
}
