const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const gamePage=require('./game-page.cjs');
(async()=>{
 const {duel}=await import('../scripts/dragon.mjs');
 const {releaseFor}=await import('../scripts/release.mjs');
 assert.equal(releaseFor('atelier (#173)'),'4.0.11');
 assert.equal(releaseFor('duel (#174)'),'4.1.0');
 for(const hard of [false,true]){
  for(const play of [false,true]){
   const {s,tick}=duel(hard);
   for(let i=0;i<6000&&!s.result;i++){
    const close=Math.hypot(s.blue.x-s.red.x,s.blue.y-s.red.y)<300;
    const block=s.shots.some(b=>b.owner===s.red&&Math.hypot(b.x-s.blue.x,b.y-s.blue.y)<135)||s.red.dash&&Math.hypot(s.red.x-s.blue.x,s.red.y-s.blue.y)<220;
    tick(0,0,play?(block&&!s.blue.cd[2]?2:close&&!s.blue.cd[0]?0:1):-1);
   }
   assert.equal(s.result,play?'勝利':'敗北');
   assert.equal((play?s.red:s.blue).stocks,0);
  }
 }
 const {s,tick}=duel();
 s.shots.push({owner:s.red,x:250,y:270,speed:8,angle:Math.PI});
 tick(0,0,2);
 assert.equal(s.blue.damage,0);
 assert.equal(s.shots[0].owner,s.blue);
 assert(s.blue.charge>0);
 s.ring={x:210,y:270};tick();
 assert.equal(s.ring,null);
 tick(0,0,1);
 assert.equal(s.shots.length,4);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  // Mouse and keyboard focus the start button before the overlay is hidden.
  const desktop=await browser.newPage();
  desktop.setDefaultTimeout(3000);
  await desktop.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(gamePage('arena/')):r.abort());
  await desktop.goto('https://localhost/arena/');
  await desktop.click('#dragonOpen');
  await desktop.click('#drakeStart');
  await desktop.waitForTimeout(200);
  assert(await desktop.isVisible('#drakePause'),'start button blur must not pause the duel');
  await desktop.keyboard.press('KeyP');
  await desktop.focus('#drakeStart');
  await desktop.keyboard.press('Enter');
  await desktop.keyboard.press('KeyX');
  await desktop.waitForFunction(()=>document.querySelector('[data-key=X] small').textContent.includes('秒'));
  await desktop.evaluate(()=>window.dispatchEvent(new Event('blur')));
  assert.equal(await desktop.textContent('#drakeStart'),'再開');
  assert(await desktop.isVisible('#drakeStart'));
  await desktop.close();
  for(const edition of ['arena/','','ness/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
   page.setDefaultTimeout(5000);
   const errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   const cdp=await page.context().newCDPSession(page);
   await page.addInitScript(()=>{
    window.drakeRefs=[];
    window.Image=class extends Image{
     set src(v){
      if(v.endsWith('drake.webp'))drakeRefs.push(new WeakRef(this));
      super.src=v;
     }
     get src(){return super.src}
    };
   });
   let loads=0;
   await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill(gamePage(edition));
    const path=new URL(r.request().url()).pathname;
    if(!/^\/eldias\/(drake|view-ice|view-lava)\.webp$/.test(path))return r.abort();
    if(path.includes('drake'))loads++;
    return r.fulfill({path:'assets'+path,contentType:'image/webp',headers:{'access-control-allow-origin':'*'}});
   });
   await page.goto('https://localhost/'+edition);
   assert.equal(loads,0);
   const before=await page.locator('canvas').count();
   for(const landscape of [false,true]){
    if(landscape)await page.setViewportSize({width:812,height:375});
    await page.locator('#dragonOpen').tap();
    await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('drake.webp')));
    if(landscape)await page.tap('#drakeLevel');
    if(process.env.PREVIEW&&!landscape&&edition==='arena/')await page.screenshot({path:'/tmp/dragon-open.png'});
    await page.tap('#drakeStart');
    await page.tap('[data-key=X]');
    await page.waitForFunction(()=>document.querySelector('[data-key=X] small').textContent.includes('秒'));
    assert(await page.locator('#drakeSky').evaluate(el=>el.getContext('2d').getImageData(205,265,10,10).data.some(x=>x)));
    if(process.env.PREVIEW&&edition==='arena/')await page.screenshot({path:'/tmp/dragon-'+landscape+'.png'});
    await page.tap('#drakePause');
    assert.equal(await page.textContent('#drakeStart'),'再開');
    await page.tap('#drakeStart');
    if(landscape&&edition==='arena/'){
     const box=await page.locator('#drakePad').boundingBox();
     const thumb={x:box.x+box.width/2,y:box.y+box.height/2,id:1};
     const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
     await send('touchStart',[thumb]);
     thumb.y-=25;
     await send('touchMove',[thumb]);
     assert.match(await page.locator('#drakePad span').evaluate(e=>e.style.transform),/translate/);
     const b=await page.locator('[data-key=Z]').boundingBox();
     await send('touchStart',[thumb,{x:b.x+15,y:b.y+15,id:2}]);
     await page.waitForFunction(()=>document.querySelector('[data-key=Z] small').textContent.includes('秒'));
     await send('touchEnd',[]);
     await page.waitForFunction(()=>document.querySelector('#drakeStart').textContent==='再戦',null,{timeout:45000});
     await page.tap('#drakeStart');
     assert.match(await page.textContent('#drakeBlue'),/◆◆◆.*0%/);
    }
    await page.tap('#drakeClose');if(await page.isVisible('#battleExitGuard'))await page.tap('#battleExitQuit');
    await page.waitForSelector('#dragonDialog',{state:'detached'});
    assert.equal(await page.locator('canvas').count(),before);
   }
   await page.locator('#dragonOpen').tap();
   await page.tap('#drakeDefense');
   assert.match(await page.textContent('#drakeRed'),/第1波.*灯火 6/);
   await page.tap('#drakeStart');
   const x=await page.locator('[data-key=X]').boundingBox();
   const input=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
   await input('touchStart',[{x:x.x+20,y:x.y+20,id:1}]);
   await page.waitForTimeout(720);
   await page.waitForFunction(()=>document.querySelector('[data-key=X] small').textContent.includes('秒'));
   if(process.env.PREVIEW&&edition==='arena/'){
    await page.waitForTimeout(2100);
    await page.screenshot({path:'/tmp/dragon-defense.png'})
   }
   await input('touchCancel',[]);
   await page.waitForTimeout(380);
   assert.doesNotMatch(await page.textContent('[data-key=X] small'),/秒/);
   await page.tap('#drakeClose');if(await page.isVisible('#battleExitGuard'))await page.tap('#battleExitQuit');
   await page.waitForSelector('#dragonDialog',{state:'detached'});
   assert.equal(await page.locator('canvas').count(),before);
   await page.waitForTimeout(250);
   for(let i=0;i<2;i++)await cdp.send('HeapProfiler.collectGarbage');
   assert.equal(await page.evaluate(()=>drakeRefs.filter(r=>r.deref()).length),0);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(edition||'goro','dragon OK');
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
