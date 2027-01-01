// Synthetic long recording. Keep the exact same pair, time and screen across builds.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const gamePage=require('./game-page.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:393,height:745}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(gamePage('arena/')):r.abort());
  const cdp=await page.context().newCDPSession(page);
  await page.goto('https://game.test/arena/');
  await page.evaluate(()=>{
   muted=true;musicEnabled=false;$('arenaTitleBattle').click();
   window.record=(n,finish)=>{
    const m=newMatch({mode:'cpu',stage:0,p1:0,p2:1,stocks:3,seconds:300,level:2,gimmicks:false});
    m.count=0;m.s.names=['PLAYER ONE','PLAYER TWO'];
    const start=performance.now();
    for(let i=0;i<n;i++){
     m.frame=i*4;m.left=18000-m.frame;
     m.players[0].damage=i/10;
     m.over=finish&&i===n-1;
     window.duelFilm.sample(m,m)
    }
    return Math.round(performance.now()-start)
   };
   record(8,true)
  });
  async function measure(label){
   await page.waitForTimeout(400);
   await cdp.send('HeapProfiler.collectGarbage');
   await cdp.send('HeapProfiler.collectGarbage');
   const kb=Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1024);
   console.log(label,kb,'KiB');
   if(!process.env.MEASURE_ONLY&&label!=='warm'){
    const budget=label==='next match'?5500:1536;
    assert(kb-start<budget,label+' kept too much heap')
   }
   return kb
  }
  const saved=()=>page.waitForFunction(()=>$('filmNote').textContent.includes('保存済み'));
  await saved();const start=await measure('warm');
  for(let i=0;i<3;i++){
   console.log('sample + queue save (ms)',await page.evaluate(()=>record(900,true)));
   await saved();await measure('saved');
   if(!i){
    await page.evaluate(()=>$('filmLast').click());
    await page.waitForFunction(()=>$('filmBox').open);
    assert.equal(await page.evaluate(()=>$('filmSeek').max),'899');
    await page.evaluate(()=>{$('filmPlay').click();$('filmSeek').value='850';$('filmSeek').dispatchEvent(new Event('input'))});
    assert(await page.evaluate(()=>$('filmTime').textContent.includes('85%')));
    await page.evaluate(()=>$('filmClose').click());
    await measure('closed')
   }
   await page.evaluate(()=>record(899,false));
   await measure('next match');
   await page.evaluate(()=>endToMenu());
   await measure('abandoned')
  }
  if(!process.env.MEASURE_ONLY){
   const anonymous=await page.evaluate(()=>new Promise((resolve,reject)=>{
    const r=indexedDB.open('brawl.film.1.'+location.pathname);
    r.onerror=()=>reject(r.error);
    r.onsuccess=()=>{
     const read=r.result.transaction('clips').objectStore('clips').get('last');
     read.onsuccess=()=>resolve(read.result.frames.every(f=>!('names' in f.s)));
     read.onerror=()=>reject(read.error);r.result.close()
    }
   }));
   assert(anonymous);
   // Quota failure must leave the newest clip playable, even with an older copy on disk.
   await page.evaluate(()=>{
    const original=IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put=function(...args){
     this.transaction.abort();return undefined
    };
    record(12,true);
    setTimeout(()=>{IDBObjectStore.prototype.put=original},100)
   });
   await page.waitForFunction(()=>$('filmNote').textContent.includes('空き容量'));
   await page.evaluate(()=>$('filmLast').click());
   await page.waitForFunction(()=>$('filmBox').open);
   assert.equal(await page.evaluate(()=>$('filmSeek').max),'11')
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
