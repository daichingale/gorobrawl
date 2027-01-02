const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const gamePage=require('./game-page.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  for(const edition of ['arena/','','ness/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:393,height:745}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill(gamePage(edition));
    const file='public'+new URL(r.request().url()).pathname;
    return fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort()
   });
   // Keep idle callbacks pending to reproduce a reload immediately after a pick.
   await page.addInitScript(()=>{
    let id=0;window.requestIdleCallback=()=>++id;window.cancelIdleCallback=()=>{};
   });
   await page.goto('https://game.test/'+edition);
   await page.locator('#arenaTitleBattle').tap();
   await page.locator('#roster [data-slot="1"]').tap();
   assert.equal(await page.evaluate(()=>duelChoices()[0]),1);
   assert.equal(await page.evaluate(()=>localStorage.getItem(GUEST_KEY+'.duel.v1.guest')),null);
   // Real pagehide must flush before the new document restores the pick.
   await page.reload();await page.locator('#arenaTitleBattle').tap();
   assert.equal(await page.evaluate(()=>duelChoices()[0]),1);
   await page.locator('#roster [data-slot="2"]').tap();
   assert.equal(await page.evaluate(()=>duelChoices()[0]),2);
   await page.reload();await page.locator('#arenaTitleBattle').tap();
   assert.equal(await page.evaluate(()=>duelChoices()[0]),2);
   // A later explicit online selection must not be overwritten by an idle
   // local preference. Flush queued writes before the immediate online save.
   const saved=await page.evaluate(()=>{
    const key=GUEST_KEY.replace('.guest.progress','.onlineFighter');
    $('onlineFighter').value='1';window.deferDuelSave(key,'1');
    const old=scene;scene='lobby';$('onlineFighter').value='2';arenaRememberFighter();scene=old;
    window.flushDuelSave();return localStorage.getItem(key)
   });
   assert.equal(saved,'2');
   assert.deepEqual(errors,[]);await page.close();
   console.log('PASS deferred local picks, reload and online preference',edition||'goro')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
