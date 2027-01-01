// Run after the edition build. Supply WEBKIT for the optional WebKit pass.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const root=process.env.BRAWL_PUBLIC||'public';
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  for(const edition of ['arena/','']){
   const page=await browser.newPage({viewport:{width:393,height:745},hasTouch:true,isMobile:true});
   page.setDefaultTimeout(6000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>{
    const path=new URL(r.request().url()).pathname;
    if(r.request().isNavigationRequest())return r.fulfill({path:root+'/'+edition+'index.html',contentType:'text/html; charset=utf-8'});
    const file='public'+path;
    return fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort()
   });
   await page.goto('https://brawl.test/'+edition);
   const tap=s=>page.locator(s).first().tap();
   await tap('#arenaTitle .outputMode [value=on]');
   await tap('#stOpen');
   await page.evaluate(()=>{
    window.eventsSeen={rows:0,clicks:0,animated:false};
    new MutationObserver(records=>{
     for(const r of records)eventsSeen.rows+=r.addedNodes.length
    }).observe($('stList'),{childList:true});
    const rules=document.querySelector('.edit-match');
    rules.addEventListener('click',()=>eventsSeen.clicks++);
    // Simulate a webview not synthesizing a mouse click on finger release.
    document.addEventListener('touchend',e=>{
     if(rules.contains(e.target)&&e.cancelable)e.preventDefault()
    },{passive:false});
    new MutationObserver(()=>{
     if(!$('menu').hidden){
      const motion=$('roster').getAnimations({subtree:true}).find(a=>a.animationName==='rosterSweep');
      if(motion){motion.pause();eventsSeen.animated=true}
     }
    }).observe($('menu'),{attributes:true,attributeFilter:['hidden']})
   });
   await tap('#stPlay');
   await page.waitForFunction(()=>$('soundTest').classList.contains('playingTrack'));
   for(let n=0;n<24;n++)await tap('#stNext');
   assert.deepEqual(await page.evaluate(()=>[eventsSeen.rows,document.querySelectorAll('#stList [data-current=true]').length]),[0,1]);
   const current=await page.textContent('#stName');
   await tap('#stClose');
   await tap('#arenaTitleBattle');
   await tap('.edit-match');
   assert.deepEqual(await page.evaluate(()=>[eventsSeen.clicks,eventsSeen.animated,$('matchRules').hidden,$('soundTest').open]),[1,true,false,false]);
   await tap('[data-control=stocks] .nudge:last-child');
   assert.equal(await page.inputValue('#stocks'),'4');
   await tap('.edit-match');
   assert.deepEqual(await page.evaluate(()=>[eventsSeen.clicks,$('matchRules').hidden]),[2,true]);
   await tap('#arenaTitleHome');
   await tap('#stOpen');
   assert.equal(await page.textContent('#stName'),current);
   // A stale close callback must not release the next player.
   await page.evaluate(()=>{$('stClose').click();$('stOpen').click();$('stPlay').click()});
   await page.waitForFunction(()=>$('soundTest').classList.contains('playingTrack'));
   await page.waitForTimeout(180);
   assert(await page.evaluate(()=>$('soundTest').classList.contains('playingTrack')));
   await tap('#stClose');
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.setViewportSize({width:667,height:375});
   await tap('#arenaTitleBattle');
   assert.equal(await page.evaluate(()=>$('roster').getAnimations({subtree:true}).some(a=>a.animationName==='rosterSweep')),false);
   await tap('.edit-match');
   await page.locator('#matchRules').waitFor();
   await page.locator('.edit-match').press('Enter');
   assert(await page.isHidden('#matchRules'));
   assert.deepEqual(errors,[]);
   console.log('PASS',engine.name(),edition||'GORO','repeated playback, first tap during motion, rules, reopen, landscape, keyboard');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
