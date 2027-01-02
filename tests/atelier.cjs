const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const gamePage=require('./game-page.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu']});
 try{
  for(const edition of ['arena/','','ness/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
   page.setDefaultTimeout(5000);
   const errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(gamePage(edition)):/\/eldias\/atelier\/banner-\d+\.webp$/.test(r.request().url())?r.fulfill({path:'assets'+new URL(r.request().url()).pathname,contentType:'image/webp'}):r.abort());
   await page.goto('https://localhost/'+edition);
   await page.tap('#arenaTitleProfile');
   await page.locator('#atelierOpen').tap();
   assert(await page.locator('#atelierReplay').isVisible());
   assert.match(await page.locator('#atelierList button:visible .scene-card').first().evaluate(e=>getComputedStyle(e).backgroundImage),/banner-1\.webp/);
   const action=page.locator('#atelierAction');
   const item=id=>page.locator('#atelierList [data-item="'+id+'"]');
   const category=i=>page.locator('#atelierTypes button').nth(i);
   assert.equal(await page.locator('#atelierList button:visible').count(),3);
   assert.equal(await page.locator('#atelierList button').count(),108);
   await page.locator('#atelierPages [data-page="3"]').tap();
   assert.equal(await page.locator('#atelierList button:visible').count(),3);
   assert.match(await item(33).textContent(),/暁冠/);
   await page.locator('#atelierPages [data-page="0"]').tap();
   assert(await action.isDisabled());
   await item(2).tap();
   assert.equal(await page.locator('#atelierView').getAttribute('data-gem'),'2');
   const hero=await page.locator('#atelierName').textContent();
   await page.locator('#atelierNext').tap();
   assert.notEqual(await page.locator('#atelierName').textContent(),hero);
   assert(await action.isDisabled());
   await page.setViewportSize({width:844,height:390});
   assert(await page.locator('#atelier').evaluate(el=>el.scrollWidth<=el.clientWidth));
   await page.setViewportSize({width:390,height:844});
   await page.locator('#atelierClose').tap();
   await page.locator('#atelierModel').waitFor({state:'detached'});
   await page.locator('#atelierAura').waitFor({state:'detached'});
   const report=await page.evaluate(()=>{
    const m=newMatch({mode:'cpu',stage:0,p1:0,p2:1,stocks:3,seed:123});
    m.players[0].stats.damage=100;m.winner=0;m.over=true;
    const balance=()=>JSON.parse(localStorage.getItem(GUEST_KEY+'.atelier.1.guest')||'{}').total;
    guestProgress.battlePoints=550;
    mode='training';rewards.battle(m);const practice=balance();
    mode='cpu';rewards.battle(m);const once=balance();
    rewards.battle(m);
    return {practice,once,twice:balance(),history:guestProgress.battlePoints}
   });
   assert.equal(report.practice,undefined);
   assert.equal(report.once,edition==='arena/'?10000:10550);
   assert.equal(report.twice,report.once);
   await page.locator('#atelierOpen').tap();
   const desk=page.locator('#atelierExchange'),input=page.locator('#atelierAmount'),convert=page.locator('#atelierConvert');
   const wallet=()=>page.evaluate(()=>JSON.parse(localStorage.getItem(GUEST_KEY+'.atelier.1.guest')));
   assert(await action.isDisabled());
   await desk.tap();
   assert.equal(await page.locator('#atelierSource').textContent(),report.once.toLocaleString('ja-JP')+' pt');
   for(const invalid of ['0','-1','1.5','11','']){
    await input.fill(invalid);assert(await convert.isDisabled())
   }
   await input.fill('3');await convert.tap();
   assert.equal((await wallet()).converted,3);
   await desk.tap();await page.locator('#atelierMax').tap();
   assert.equal(await input.inputValue(),'7');
   await convert.tap();
   await desk.tap();
   assert(await convert.isDisabled());
   assert.equal(await page.locator('#atelierSource').textContent(),edition==='arena/'?'0 pt':'550 pt');
   await page.locator('#atelierReturn').tap();
   assert.equal(await page.locator('#atelierFunds').textContent(),'10 pt');
   await page.locator('#atelierClose').tap();
   // A pre-exchange save, with 3,000 already spent and 999 carried over.
   await page.evaluate(()=>localStorage.setItem(GUEST_KEY+'.atelier.1.guest',JSON.stringify({total:10003999,owned:[1],items:[2,0,0]})));
   await page.reload();
   await page.tap('#arenaTitleProfile');
   const savedHistory=await page.evaluate(()=>guestProgress.battlePoints);
   await page.locator('#atelierOpen').tap();
   assert.match(await item(1).textContent(),/装着中/);
   await desk.tap();
   assert.equal(await page.locator('#atelierSource').textContent(),'10,000,999 pt');
   await page.locator('#atelierMax').tap();await convert.tap();
   assert.equal((await wallet()).legacy,3000);
   assert.equal((await wallet()).converted,10000);
   await desk.tap();
   assert.equal(await page.locator('#atelierSource').textContent(),'999 pt');
   await page.locator('#atelierReturn').tap();
   await action.tap();
   await item(2).tap();
   assert(await page.locator('#atelierCancel').isHidden());
   await action.tap();
   await page.locator('#atelierCancel').tap();
   assert.equal(await page.locator('#atelierFunds').textContent(),'10,000 pt');
   for(const id of [0,3,6]){
    await category(id/3).tap();
    await item(id).tap();
    await action.tap();
    assert(await page.locator('#atelierCancel').isVisible());
    await action.tap();
    assert.equal(await action.textContent(),'外す')
   }
   const funds=()=>page.locator('#atelierFunds').textContent();
   assert.equal(await funds(),'1,000 pt');
   assert.equal(await page.evaluate(()=>guestProgress.battlePoints),savedHistory);
   await category(1).tap();
   for(let i=0;i<2;i++)await action.tap();
   assert.equal(await funds(),'1,000 pt');
   await desk.tap();
   assert.equal(await page.locator('#atelierSource').textContent(),'999 pt');
   await page.evaluate(()=>atelier.credit(1,false));
   await page.locator('#atelierReturn').tap();await desk.tap();
   assert.equal(await input.inputValue(),'1');
   await page.evaluate(()=>atelier.credit(1,false));
   await convert.tap();
   assert.equal((await wallet()).converted,10000);
   await desk.tap();await convert.tap();
   assert.equal(await funds(),'1,001 pt');
   if(process.env.SHOT&&!edition)await page.screenshot({path:'/tmp/atelier.png'});
   await page.reload();
   assert.equal(await page.locator('body').getAttribute('data-pick-trim'),'1');
   assert.equal(await page.locator('body').getAttribute('data-result-trim'),'1');
   const visible=await page.evaluate(()=>{
    const c=document.createElement('canvas').getContext('2d');
    mode='cpu';
    atelier.effect(c,{i:0,x:60,y:80},{frame:28});
    return c.getImageData(0,0,120,90).data.some(x=>x>0)
   });
   assert(visible);
   if(edition==='arena/'){
    await page.locator('#arenaTitleBattle').tap();
    await page.locator('#roster [data-slot="0"]').tap();
    const outline=selector=>page.locator(selector).evaluate(e=>getComputedStyle(e).outlineStyle);
    assert.equal(await outline('#roster [data-pick="P1"]'),'double');
    assert.equal(await outline('.duel-side:first-child .choice-trigger'),'double');
    const choice=page.locator('.duel-side:first-child .choice-trigger');
    assert.equal(await choice.evaluate(e=>getComputedStyle(e).borderImageWidth),'7px');
    assert.equal(await choice.evaluate(e=>getComputedStyle(e,'::after').borderImageSource),'none');
    assert.match(await page.locator('#roster [data-pick="P1"]').evaluate(e=>getComputedStyle(e).borderImageSource),/image\/svg/);
    await page.locator('#start').tap();
    await page.waitForFunction(()=>scene==='game'&&match.count<270);
    await page.evaluate(()=>{
     match.count=0;match.over=true;match.winner=0;match.players[1].lives=0;
     showOverlay(true);
     if(!$('finishSkip')?.hidden)$('finishSkip')?.click()
    });
    await page.locator('#overlay .atelierFrame').waitFor({state:'visible'});
    assert.equal(await outline('#overlay'),'double');
    assert.match(await page.locator('.atelierFrame').evaluate(e=>getComputedStyle(e).borderImageSource),/image\/svg/);
    await page.locator('#back').tap();
    await page.waitForFunction(()=>scene==='menu'&&!$('menu').hidden)
   }
   assert.deepEqual(errors,[]);
   console.log('PASS',edition||'goro','training excluded, duplicate result, credit, purchase, equip, persist and draw',report);
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
