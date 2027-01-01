// Controlled 120 Hz clock, local sockets, no live accounts or external requests.
// Replay identical snapshots at 30 Hz, then stop packets to check the result screen.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const gamePage=require('./game-page.cjs');
(async()=>{
 const core=await import('../src/engine.mjs');
 const K=(await import('../src/expedition.mjs')).createExpeditionKernel(core);
 const members=Array.from({length:4},(_,fighter)=>({fighter,id:'seat'+fighter,label:'MEMBER '+fighter}));
 const state=K.make(members,'raid',0,false,core.FIGHTERS);
 const snapshot=JSON.parse(JSON.stringify(K.snapshot(state)));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const edition of ['arena/','']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:393,height:745}});
   const errors=[],requests=new Set();
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{
    const queue=new Map();let serial=0;
    window.requestAnimationFrame=fn=>{queue.set(++serial,fn);return serial};
    window.cancelAnimationFrame=id=>queue.delete(id);
    window.t=1000;
    window.frameStep=()=>{
     t+=1000/120;
     const items=[...queue.values()];queue.clear();for(const fn of items)fn(t)
    };
    window.writes=[];
    const set=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){writes.push(key);return set.call(this,key,value)};
    window.WebSocket=class{
     constructor(){window.link=this;this.readyState=1;this.inputs=0}
     send(data){if(JSON.parse(data).type==='input')this.inputs++}
     emit(obj){this.onmessage({data:JSON.stringify(obj)})}
     close(){this.readyState=3}
    }
   });
   await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill(gamePage(edition));
    const path=new URL(r.request().url()).pathname;
    requests.add(path);
    const file='public'+path;
    return fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort()
   });
   await page.goto('https://game.test/'+edition);
   const skies=[...requests].filter(path=>/\/(eternal-night|gathering-hall)\.webp$/.test(path));
   const stats=await page.evaluate(async({members,snapshot})=>{
    const advance=n=>{while(n--)frameStep()};
    const count=re=>writes.filter(v=>re.test(v)).length;
    muted=true;musicEnabled=false;
    window.draws=0;pageFrames.add(()=>draws++);
    advance(3);draws=0;advance(120);
    const result={idle:draws};
    $('stOpen').click();writes.length=0;
    const vol=$('stVol');
    for(let i=1;i<=100;i++){vol.value=i;vol.dispatchEvent(new Event('input'))}
    vol.dispatchEvent(new Event('change'));$('stClose').click();
    result.soundWrites=count(/soundtest/);
    if($('stPercent').textContent!=='100%')throw Error('Volume did not update');
    const key=writes.find(s=>s.includes('soundtest'));
    if(JSON.parse(localStorage.getItem(key)).vol!=='100')throw Error('Volume did not persist');
    const eq=$('stBand0');
    eq.value=4;eq.dispatchEvent(new Event('input'));
    window.dispatchEvent(new Event('pagehide'));
    if(JSON.parse(localStorage.getItem(key)).eq[0]!=='4')throw Error('Lost EQ on pagehide');
    window.dispatchEvent(new Event('pageshow'));
    $('stOpen').click();$('stOdds').click();writes.length=0;
    const slider=$('stWeight0');
    for(let i=0;i<100;i++){slider.value=i%20;slider.dispatchEvent(new Event('input'))}
    if(musicOdds.weights('menu')[0]!==19)throw Error('Stale live odds');
    slider.dispatchEvent(new Event('change'));$('stClose').click();
    result.oddsWrites=count(/musicOdds/);
    if(JSON.parse(localStorage.getItem(writes.find(k=>k.includes('musicOdds')))).menu[0]!==19)throw Error('Lost weights');
    $('arenaTitleRaid').click();$('expCreate').click();
    await Promise.resolve();
    const resume='a'.repeat(32),code='123456789ABC',host=members[0].id;
    link.emit({type:'welcome',id:host,resume,fighter:0});
    const packet={type:'room',room:{code,host,members,running:true,reserved:0,hard:false}};
    writes.length=0;
    const list=$('expMembers'),rows=new MutationObserver(()=>{});
    rows.observe(list,{childList:true});
    for(let i=0;i<20;i++)link.emit(packet);
    result.created=rows.takeRecords().reduce((n,r)=>n+r.addedNodes.length,0);rows.disconnect();
    result.roomWrites=count(/raid.recent/);
    link.emit({...packet,room:{...packet.room,members:[{...members[0],ready:true,label:'A&B'}]}});
    if(list.children.length!==1||!list.firstChild.textContent.includes('A&B')||!list.firstChild.classList.contains('raid-ready'))throw Error('Stale member');
    link.emit(packet);

    const recentKey=writes.find(s=>s.includes('raid.recent'));
    if(JSON.parse(localStorage.getItem(recentKey)).resume!==resume)throw Error('Lost resume');
    const rotated='b'.repeat(32);
    link.emit({type:'welcome',id:host,resume:rotated,fighter:0});link.emit(packet);
    if(JSON.parse(localStorage.getItem(recentKey)).resume!==rotated)throw Error('Stale token');
    link.emit({type:'snapshot',state:snapshot});
    await Promise.resolve();advance(3);
    const paints=new Set(),ctx=$('expCanvas').getContext('2d'),fill=ctx.fillRect;
    ctx.fillRect=function(...args){paints.add(t);return fill.apply(this,args)};
    const clear=ctx.clearRect;ctx.clearRect=function(...args){paints.add(t);return clear.apply(this,args)};
    const mo=new MutationObserver(()=>{});
    for(const id of ['expBossName','expBossHP','expTime','expPartyHP','expEvent'])mo.observe($(id),{childList:true});
    link.inputs=0;
    for(let i=0;i<120;i++){
     if(i%4===0){snapshot.frame+=2;link.emit({type:'snapshot',state:snapshot})}
     advance(1)
    }
    result.raidPaints=paints.size;result.labels=mo.takeRecords().length;mo.disconnect();
    result.inputs=link.inputs;
    snapshot.players[0].damage=111;
    link.emit({type:'snapshot',state:snapshot});advance(1);
    if(!$('expPartyHP').textContent.includes('111%'))throw Error('Stale HP');
    snapshot.status='lost';
    link.emit({type:'snapshot',state:snapshot});advance(1);
    if($('expResult').hidden)throw Error('Missing result');
    paints.clear();link.inputs=0;advance(120);
    result.resultPaints=paints.size;result.resultInputs=link.inputs;
    $('expBattleLeave').click();$('expLeave').click();await Promise.resolve();advance(3);
    draws=0;advance(120);result.afterExit=draws;
    $('expStoryOpen').click();$('expStoryStart').click();$('expNext').click();
    await Promise.resolve();advance(3);paints.clear();advance(120);
    result.storyPaints=paints.size;
    // Drive the opening countdown and capture one full finish-shot ring.
    const shots=new Set(),proto=CanvasRenderingContext2D.prototype,blit=proto.drawImage;
    proto.drawImage=function(src,...args){
     if(src===ctx.canvas&&this.canvas.width===800&&this.canvas.height===450)shots.add(this.canvas);
     return blit.call(this,src,...args)
    };
    performance.now=()=>t;
    for(let i=0;i<150&&shots.size<22;i++){t+=85;advance(1)}
    result.shots=shots.size;
    $('expBattleLeave').click();
    result.sizedAfterExit=[...shots].filter(c=>c.width*c.height).length;
    proto.drawImage=blit;delete performance.now;
    return result
   },{members,snapshot});
   console.log(edition||'goro',JSON.stringify({skies,...stats}));
   assert.deepEqual(errors,[]);
   if(!process.env.MEASURE_ONLY){
    assert(skies.every(url=>url==='/arena/eternal-night.webp'));
    assert(stats.inputs>=25&&stats.inputs<=31);
    assert.equal(stats.idle+stats.afterExit+stats.labels+stats.resultPaints+stats.resultInputs,0);
    assert.equal(stats.oddsWrites,1);assert.equal(stats.created,4);
    assert.equal(stats.shots,22);assert.equal(stats.sizedAfterExit,0);
    assert(stats.storyPaints>=59&&stats.storyPaints<=61);
    assert.equal(stats.roomWrites,1);assert.equal(stats.soundWrites,1);assert.equal(stats.raidPaints,30)
   }
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
