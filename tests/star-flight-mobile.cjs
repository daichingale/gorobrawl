const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const pageContent=require('./game-page.cjs');
(async()=>{
 const {flight}=await import('../scripts/star-flight.mjs');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const edition of ['arena/','','ness/']){
   const p=await browser.newPage({viewport:{width:375,height:740},isMobile:true,hasTouch:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4400);
   let loads=0;
   await p.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill(pageContent(edition));
    const path=new URL(r.request().url()).pathname;
    if(!/^\/eldias\/(drake|view-(ice|stars|eclipse))\.webp$/.test(path))return r.abort();
    loads++;
    return r.fulfill({path:'assets'+path,contentType:'image/webp',headers:{'access-control-allow-origin':'*'}})
   });
   await p.goto('https://localhost/'+edition);
   assert.equal(loads,0);
   const initial=await p.locator('canvas').count();
   const check=async()=>assert(await p.locator('#dragonDialog').evaluate(d=>
    d.scrollWidth<=d.clientWidth+1&&[...d.querySelectorAll('button')].every(b=>{
     const r=b.getBoundingClientRect();
     return !r.width||(r.x>=0&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight+1)
    })));
   const shot=async name=>{if(process.env.PREVIEW&&edition==='arena/')await p.screenshot({path:'/tmp/race-'+name+'.png'})};
   await p.tap('#dragonOpen');await p.tap('#drakeRace');
   assert.match(await p.textContent('#drakeHint'),/18/);
   await check();await shot('menu');
   await p.tap('#drakeLevel');assert.match(await p.textContent('#drakeLevel'),/日替わり/);
   await p.tap('#drakeStart');await p.tap('[data-key=Z]');
   await p.waitForFunction(()=>document.querySelector('[data-key=Z] small').textContent.includes('秒'));
   await p.tap('#drakePause');
   const paused=await p.textContent('#drakeRed');
   await p.waitForTimeout(120);assert.equal(await p.textContent('#drakeRed'),paused);
   await p.setViewportSize({width:812,height:375});await check();
   await p.tap('#drakeStart');await p.tap('[data-key=C]');
   await p.waitForFunction(()=>document.querySelector('[data-key=C] small').textContent.includes('秒'));
   await check();await shot('active');
   await p.tap('#drakeClose');if(await p.isVisible('#battleExitGuard'))await p.tap('#battleExitQuit');await p.waitForSelector('#dragonDialog',{state:'detached'});
   assert.equal(await p.locator('canvas').count(),initial);
   if(edition==='arena/'){
    const epoch=Date.now();
    await p.clock.install({time:epoch});await p.clock.pauseAt(epoch+5000);
    await p.tap('#dragonOpen');await p.tap('#drakeRace');await p.tap('#drakeStart');
    // Steer with actual key events, changing direction ten times per second.
    const model=flight();
    let held='';
    for(let t=0;t<420&&!model.s.result;t++){
     const s=model.s,g=s.gates[s.passed],dy=(g?.y||270)-s.blue.y;
     const key=Math.abs(dy)<24?'':dy<0?'ArrowUp':'ArrowDown';
     if(held!==key){if(held)await p.keyboard.up(held);if(key)await p.keyboard.down(key);held=key}
     for(let j=0;j<6;j++)model.tick(0,key?Math.sign(dy):0);
     await p.clock.runFor(100)
    }
    if(held)await p.keyboard.up(held);
    await p.clock.runFor(500);
    assert.match(await p.textContent('#drakeStatus'),/新記録/);
    await shot('result');
    await p.tap('#drakeDuel');await p.tap('#drakeRace');
    assert.match(await p.textContent('#drakeHint'),/自己ベスト/);
    await p.tap('#drakeLevel');assert.doesNotMatch(await p.textContent('#drakeHint'),/自己ベスト/);
    await p.tap('#drakeLevel');await p.tap('#drakeStart');await p.clock.runFor(2200);
    await shot('ghost');await p.tap('#drakeClose');if(await p.isVisible('#battleExitGuard'))await p.tap('#battleExitQuit');
    await p.waitForSelector('#dragonDialog',{state:'detached'});
    assert.equal(await p.locator('canvas').count(),initial)
   }
   assert.deepEqual(errors,[]);
   await p.close();
   console.log('PASS flight controls and release',edition||'goro')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
