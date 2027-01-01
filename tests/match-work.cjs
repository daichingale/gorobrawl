// node tests/match-work.cjs after building. MEASURE_ONLY with BRAWL_PUBLIC
// also runs on old builds for a comparison on the same browser.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  for(const edition of ['arena/','','ness/']){
   const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:770}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().isNavigationRequest()
    ?r.fulfill({path:(process.env.BRAWL_PUBLIC||'public')+'/'+edition+'index.html',contentType:'text/html; charset=utf-8'}):r.abort());
   await page.goto('https://brawl.test/'+edition);
   const stats=await page.evaluate(()=>{
    muted=true;setArenaTitle(false);changeMode('cpu');
    settings={mode:'cpu',p1:0,p2:1,stage:0,stocks:3,seconds:300,gimmicks:false,level:2};
    safeBegin(true);match.count=0;match.frame=10;match.players.forEach(p=>p.inv=0);
    paintMatchFrame();
    const observer=new MutationObserver(()=>{});
    observer.observe($('game'),{attributes:true,childList:true,subtree:true});
    for(let j=0;j<120;j++)hud();
    const changes=observer.takeRecords().length;observer.disconnect();
    match.players[1].damage=112;match.players[1].lives=2;hud();
    if($('p1').textContent!=='112%'||!$('s1').textContent.includes('○'))throw Error('Stale HUD');
    let paints=0,stops=0;
    const clear=c.clearRect,stop=stopBattleMusic;
    c.clearRect=function(...params){paints++;return clear.apply(this,params)};
    stopBattleMusic=(...args)=>{stops++;return stop(...args)};
    togglePause();
    const start=performance.now();
    for(let j=0;j<120;j++)paintMatchFrame();
    const result={changes,paints,stops,pausedMs:Math.round((performance.now()-start)*10)/10};
    togglePause();paints=0;paintMatchFrame();
    if(!paints)throw Error('No paint after resume');
    match.over=true;match.winner=0;showOverlay(true);paintMatchFrame();
    stops=0;for(let j=0;j<120;j++)paintMatchFrame();
    result.resultStops=stops;
    endToMenu();
    return result
   });
   console.log(engine.name(),edition||'goro',JSON.stringify(stats));
   if(!process.env.MEASURE_ONLY){
    assert.equal(stats.changes,0);assert(stats.paints<=1);assert(stats.stops<=1);assert.equal(stats.resultStops,0)
   }
   assert.deepEqual(errors,[]);await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
