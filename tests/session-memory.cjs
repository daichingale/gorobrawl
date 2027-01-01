// Run on the built pages. Sample at the same idle screen, after two GCs.
// MEASURE_ONLY permits before/after comparisons with a previous BRAWL_PUBLIC.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const gamePage=require('./game-page.cjs');
const rounds=Number(process.env.ROUNDS||30);
assert(rounds>=15&&rounds%5===0);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const edition of ['arena/','']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:393,height:745}});
   page.setDefaultTimeout(6000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill(gamePage(edition));
    const file='public'+new URL(r.request().url()).pathname;
    return fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort()
   });
   const cdp=await page.context().newCDPSession(page);
   await page.goto('https://game.test/'+edition);
   const collect=()=>cdp.send('HeapProfiler.collectGarbage');
   async function sample(round){
    await page.waitForTimeout(850);
    await collect();await page.waitForTimeout(100);await collect();
    const {usedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage');
    const {nodes,jsEventListeners,documents}=await cdp.send('Memory.getDOMCounters');
    const extra=await page.evaluate(()=>({
     elements:document.querySelectorAll('*').length,canvases:document.querySelectorAll('canvas').length,
     dialogs:document.querySelectorAll('dialog[open]').length
    }));
    const stat={round,heapKB:Math.round(usedSize/1024),backingKB:Math.round(backingStorageSize/1024),
     nodes,jsEventListeners,documents,...extra};
    console.log(edition||'goro',JSON.stringify(stat));
    return stat
   }
   await page.locator('#arenaTitle .outputMode [value=on]').tap();
   const times=[],stats=[];
   for(let i=0;i<rounds;i++){
    if(i%5===0){
     await page.evaluate(()=>{
      $('arenaTitleProfile').click();$('prefTab3').click();$('profileClose').click();
      $('stOpen').click();$('stPlay').click();$('stNext').click()
     });
     await page.waitForTimeout(120);
     await page.evaluate(()=>{
      $('stClose').click();$('arenaTitleOnline').click();$('onlineExit').click();
      $('arenaTitleHome').click()
     })
    }
    const elapsed=await page.evaluate(i=>{
     $('arenaTitleBattle').click();
     const start=performance.now();
     const tile=document.querySelector('#roster [data-slot="'+i%4+'"]');
     tile.click();
     $('colorMain').click();
     if(!$('outfitDialog').open)throw Error('Missing colours');
     $('outfitGrid').querySelectorAll('button')[i%4].click();
     document.querySelector('.fighter-info').click();
     if(!$('arenaFighterDialog').open)throw Error('Missing profile');
     $('moveGuide').querySelector('summary').click();
     $('arenaFighterDone').click();
     const rules=document.querySelector('.edit-match');rules.click();
     if($('matchRules').hidden)throw Error('Missing rules');
     rules.click();
     return performance.now()-start
    },i);
    times.push(elapsed);
    if(i===4){
     const writes=await page.evaluate(()=>{
      const records=new MutationObserver(()=>{});
      records.observe($('menu'),{subtree:true,attributes:true,childList:true});
      for(let j=0;j<20;j++)refreshDuel();
      const count=records.takeRecords().length;records.disconnect();return count
     });
     console.log('unchanged board DOM mutations',writes);
     if(!process.env.MEASURE_ONLY)assert.equal(writes,0)
    }
    await page.evaluate(()=>$('start').click());
    await page.waitForFunction(()=>scene==='game'&&match.count<270&&!match.over);
    await page.evaluate(()=>{
     match.count=0;
     for(let j=0;j<120;j++){
      step(match,[blank(),blank()]);window.duelFilm.sample(match,match)
     }
     match.over=true;match.winner=0;match.players[1].lives=0;window.duelFilm.sample(match,match);showOverlay(true);
     if(!$('finishSkip')?.hidden)$('finishSkip')?.click();
    });
    await page.waitForFunction(()=>$('overlay').classList.contains('show'));
    await page.evaluate(()=>{$('back').click();$('arenaTitleHome').click()});
    if((i+1)%5===0)stats.push(await sample(i+1));
   }
   const median=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)];
   console.log('menu JS ms',median(times.slice(0,10)),median(times.slice(-10)));
   if(!process.env.MEASURE_ONLY){
    const warm=stats[1];
    for(const s of stats.slice(2)){
     assert.equal(s.dialogs,0);
     assert.equal(s.canvases,warm.canvases);
     // Allow GC jitter, a few transient audio listeners and different move tables.
     assert(s.nodes<=warm.nodes+350&&s.jsEventListeners<=warm.jsEventListeners+15);
     assert(s.heapKB<=warm.heapKB+1536&&s.backingKB<=warm.backingKB+512)
    }
   }
   assert.deepEqual(errors,[]);
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
