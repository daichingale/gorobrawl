// Exercise the bottom row and a dropped request *after* the start gate has
// already finished. No focus, input or visibility event may be needed.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const gamePage=require('./game-page.cjs');
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  for(const edition of ['arena/','']){
   const page=await browser.newPage({viewport:{width:393,height:660},isMobile:true,hasTouch:true});
   page.setDefaultTimeout(10000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   let failAtlas=!edition,royalLoads=0;
   await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill(gamePage(edition));
    const file='public'+new URL(r.request().url()).pathname;
    if(file.endsWith('/royal-six.webp'))royalLoads++;
    if(failAtlas&&file.endsWith('/banner-eight.webp'))return r.abort();
    return fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort()
   });
   await page.goto('https://brawl.test/'+edition);
   const tap=s=>page.locator(s).first().tap();
   const last='#roster [data-slot="49"]';
   await tap('#arenaTitleBattle');
   if(edition){
    await page.waitForFunction(()=>document.querySelectorAll('#roster .royal-portrait.illustrated').length===6);
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('#roster .royal-portrait')].map(card=>{
     const style=getComputedStyle(card,'::before');
     return [card.dataset.slot,style.backgroundImage.includes('royal-six.webp'),style.backgroundPosition,
      style.backgroundSize,style.display!=='none'&&card.offsetHeight>0]
    })),Array.from({length:6},(_,i)=>[String(36+i),true,(i%3)*50+'% '+(i<3?0:100)+'%','300% 200%',true]));
    // Playwright routing disables HTTP caching. Chromium can request the CSS background again.
    assert(royalLoads>=1&&royalLoads<=2);
    assert(await page.evaluate(()=>[36,37,38,39,40,41].every(id=>travellerAtlas(FIGHTERS[id]).img===travellerPortrait.royals)));
    console.log('PASS',engine.name(),'six distinct royal crops sharing one atlas')
   }else{
    assert.equal(royalLoads,0);
    assert.equal(await page.locator('#roster .royal-portrait').count(),0)
   }
   if(!edition){
    assert.equal(await page.locator('#roster .traveller.locked').count(),8);
    assert(await page.evaluate(()=>[...document.querySelectorAll('#roster .traveller')].every(b=>
     !b.classList.contains('illustrated')&&getComputedStyle(b,'::before').backgroundImage.includes('data:image/svg')&&
     b.querySelector('span').textContent==='？？？'&&!b.getAttribute('aria-label').includes(FIGHTERS[b.dataset.slot].name))));
    await tap(last);
    assert.deepEqual(await page.evaluate(()=>[gameUI.current,document.activeElement.dataset.challenge,
     unlockedFighter(49),$('start').disabled]),[1,'49',false,true]);
    await tap('#profileClose');
    await page.evaluate(()=>{guestProgress.unlocked.push(49);profileRefreshLocks()});
    await page.waitForFunction(()=>travellerPortrait.image?.complete);
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('#roster .traveller:not(.locked) canvas')).every(cv=>
     cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data.some((v,i)=>i%4===3&&v)));
    await tap('#arenaTitleHome');
    failAtlas=false;
    await tap('#arenaTitleBattle');
   }
   await page.waitForFunction(n=>document.querySelectorAll('#roster .traveller.illustrated').length===n,edition?8:1);
   assert.deepEqual(await page.evaluate(()=>{
    const tiles=[...document.querySelectorAll('#roster .traveller')];
    const shown=tiles.filter(b=>{
     const style=getComputedStyle(b,'::before'),id=+b.dataset.slot;
     return b.offsetHeight>0&&style.display!=='none'&&style.backgroundImage.includes('banner-eight.webp')&&
      b.querySelector('span').textContent===brawlDisplayName(FIGHTERS[id])
    });
    return [shown.length,new Set(shown.map(b=>getComputedStyle(b,'::before').backgroundPosition)).size,
     tiles.filter(b=>unlockedFighter(+b.dataset.slot)).length,$('roster').lastElementChild.dataset.slot]
   }),[edition?8:1,edition?8:1,edition?8:1,'-1']);
   await tap(last);
   await page.evaluate(()=>{
    window.probe={};
    pageFrames.add((now,reset,native)=>{
     if(!native||scene!=='game'||match.count>=265)return;
     if(!probe.at){
      // The frame pump queues its next callback after all listeners run.
      const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=()=>{window.requestAnimationFrame=raf;return 0};
      probe.at=performance.now();probe.count=match.count
     }else if(!probe.elapsed&&match.count<probe.count)probe.elapsed=performance.now()-probe.at
    })
   });
   await tap('#start');
   await page.waitForFunction(()=>probe.elapsed,null,{polling:50,timeout:5500});
   const delay=await page.evaluate(()=>Math.round(probe.elapsed));
   if(edition){
    // Multiple missing frames must not let a local duel run underneath a
    // frozen view. Restore the browser API only, without calling game code.
    await page.evaluate(()=>{
     probe.raf=window.requestAnimationFrame;
     window.requestAnimationFrame=()=>0
    });
    await page.waitForTimeout(260);
    const before=await page.evaluate(()=>[match.count,match.frame]);
    await page.waitForTimeout(710);
    assert.deepEqual(await page.evaluate(()=>{
     window.requestAnimationFrame=probe.raf;return [match.count,match.frame]
    }),before)
   }
   await page.waitForFunction(()=>match.frame>2&&match.count===0,null,{timeout:20000});
   assert.deepEqual(await page.evaluate(()=>[scene,paused,match.players[0].type,$('startupError').hidden]),['game',false,49,true]);
   assert.deepEqual(errors,[]);
   console.log('PASS',engine.name(),edition||'goro','unlocked portraits, bottom row, dropped frame to countdown progress',delay,'ms, GO without tab switch');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
