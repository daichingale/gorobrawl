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
   await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(gamePage(edition)):r.abort());
   await page.goto('https://localhost/'+edition);
   await page.locator('#atelierOpen').tap();
   const action=page.locator('#atelierAction');
   const item=id=>page.locator('#atelierList [data-item="'+id+'"]');
   const category=i=>page.locator('#atelierTypes button').nth(i);
   assert.equal(await page.locator('#atelierList button:visible').count(),3);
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
   await action.tap();
   await item(1).tap();
   assert(await page.locator('#atelierCancel').isHidden());
   await action.tap();
   await page.locator('#atelierCancel').tap();
   assert.equal(await page.locator('#atelierFunds').textContent(),report.once.toLocaleString('ja-JP')+' pt');
   for(const id of [0,3,6]){
    await category(id/3).tap();
    await item(id).tap();
    await action.tap();
    assert(await page.locator('#atelierCancel').isVisible());
    await action.tap();
    assert.equal(await action.textContent(),'外す')
   }
   const funds=()=>page.locator('#atelierFunds').textContent();
   assert.equal(await funds(),edition==='arena/'?'1,000 pt':'1,550 pt');
   assert.equal(await page.evaluate(()=>guestProgress.battlePoints),report.history);
   await category(1).tap();
   for(let i=0;i<2;i++)await action.tap();
   assert.equal(await funds(),edition==='arena/'?'1,000 pt':'1,550 pt');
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
    await page.locator('#start').tap();
    await page.waitForFunction(()=>scene==='game'&&match.count<270);
    await page.evaluate(()=>{
     match.count=0;match.over=true;match.winner=0;match.players[1].lives=0;
     showOverlay(true);
     if(!$('finishSkip')?.hidden)$('finishSkip')?.click()
    });
    await page.locator('#overlay .atelierFrame').waitFor({state:'visible'});
    assert.equal(await outline('#overlay'),'double');
    await page.locator('#back').tap();
    await page.waitForFunction(()=>scene==='menu'&&!$('menu').hidden)
   }
   assert.deepEqual(errors,[]);
   console.log('PASS',edition||'goro','training excluded, duplicate result, credit, purchase, equip, persist and draw',report);
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
