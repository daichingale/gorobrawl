// Run after the edition build with Playwright. Assert work counts rather
// than wall clock deadlines, so the checks also run on slower CI hosts.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const edition of ['arena/','','ness/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:393,height:745}});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(4500);
   await page.route('**/*',r=>r.request().isNavigationRequest()
    ?r.fulfill({path:'public/'+edition+'index.html',contentType:'text/html; charset=utf-8'}):r.abort());
   await page.goto('https://game.test/'+edition);
   await page.evaluate(()=>{
    setArenaTitle(false);muted=false;musicEnabled=false;if(typeof gameUI!=='undefined')gameUI.prefs.Se=65;
    window.metrics={paint:0,tones:0,picks:0,guides:0};
    for(const [obj,fn,key] of [[AudioContext.prototype,'createOscillator','tones'],[window,'lobbyAvatarPaint','paint'],[window,'renderMoveGuide','guides']]){
     const original=obj[fn];obj[fn]=function(...args){metrics[key]++;return original.apply(this,args)}
    }
    new MutationObserver(changes=>metrics.picks+=changes.length).observe($('roster'),{subtree:true,attributes:true,attributeFilter:['data-pick']})
   });
   const tap=selector=>page.locator(selector).first().tap();
   const pick=i=>tap('#roster [data-slot="'+i+'"]');
   const center=()=>page.evaluate(()=>document.querySelector('.duel-line').scrollIntoView({block:'center'}));
   await pick(0);await pick(1);
   assert.equal(await page.evaluate(()=>metrics.picks),3);
   await center();
   // The embedded Ness build has a move guide but no outfit editor.
   if(edition==='ness/'){
    await tap('.fighter-info');await tap('#moveGuide summary');
    await page.waitForFunction(()=>metrics.guides===1);
    assert(await page.evaluate(()=>metrics.tones>0));
    assert.deepEqual(errors,[]);await page.close();
    console.log('PASS Ness detail, lazy guide and action sound');continue
   }
   const initial=await page.evaluate(()=>[scrollY,metrics.tones]);
   await tap('#colorMain');
   assert(await page.locator('#outfitDialog').isVisible());
   assert.equal(await page.evaluate(()=>metrics.tones),initial[1]+2);
   assert.equal(await page.locator('#outfitGrid canvas').count(),8);
   await tap('#outfitGrid button:nth-child(3)');
   assert.deepEqual(await page.evaluate(()=>[scrollY,wardrobe.get(1),document.querySelector('.duel-side .prep-art').outfit]),[initial[0],2,2]);
   await page.evaluate(()=>{metrics.paint=metrics.tones=0;gameUI.prefs.Se=0});
   await tap('#colorMain');
   assert.equal(await page.locator('#outfitGrid button:nth-child(3)').getAttribute('aria-pressed'),'true');
   assert.deepEqual(await page.evaluate(()=>[metrics.paint,metrics.tones]),[0,0]);
   await tap('#outfitClose');
   await page.evaluate(()=>{gameUI.prefs.Se=65;muted=true});
   for(const id of [1,0]){
    if(!id){await pick(0);await center()}
    await tap('.fighter-info');
    assert.equal(await page.evaluate(()=>metrics.guides),1-id);
    assert(await page.evaluate(()=>$('arenaFighterDialog').open&&!$('moveGuide').open));
    await tap('#moveGuide summary');
    await page.waitForFunction(n=>metrics.guides===n,2-id);
    assert(await page.evaluate(()=>$('moveTable').querySelectorAll('tr').length>10));
    await tap('#artTipsTab');
    assert(await page.locator('#artNotes').isVisible());
    await tap('#arenaFighterDone')
   }
   assert.equal(await page.evaluate(()=>metrics.tones),0);
   // A default CPU and a player can use the same hero without sharing saved colours.
   await tap('.board-tabs>button:nth-child(2)');await pick(0);await center();
   await tap('#colorOther');await tap('#outfitGrid button:nth-child(5)');
   assert.deepEqual(await page.evaluate(()=>[wardrobe.get(0,0),wardrobe.get(0,1),...window.duelChoices()]),[0,4,0,0]);
   await page.evaluate(()=>{
    window.oldButton=document.querySelector('[data-control="difficulty"] button');
    for(let i=0;i<10;i++)$('difficulty').disabled=$('difficulty').disabled
   });
   assert(await page.evaluate(()=>oldButton.isConnected));
   await page.setViewportSize({width:844,height:390});
   await center();await tap('#colorMain');assert(await page.locator('#outfitDialog').isVisible());
   await tap('#outfitClose');
   assert.deepEqual(errors,[]);await page.close();
   console.log('PASS',edition||'goro','single taps, independent colours, canvas reuse, lazy guides, chirp and mute, stable controls')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
