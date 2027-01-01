// Check UI privacy with a placeholder only. Do not contact an account server.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const gamePage=require('./game-page.cjs');
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  for(const edition of ['','arena/','ness/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:393,height:745}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(gamePage(edition)):r.abort());
   await page.goto('https://game.test/'+edition);
   const results=await page.evaluate(()=>{
    openProfile();
    profileKey='test-only';$('profileMember').hidden=false;
    const key=$('profileKey'),button=$('profileShowKey'),checks=[];
    const hidden=()=>checks.push(key.hidden&&!key.textContent&&button.getAttribute('aria-expanded')==='false');
    const show=()=>{button.click();checks.push(!key.hidden&&key.textContent===profileKey)};
    for(const type of ['blur','pagehide']){
     show();window.dispatchEvent(new Event(type));hidden()
    }
    show();button.click();hidden();
    const timer=window.setTimeout;
    let timeout;
    window.setTimeout=(fn,ms,...args)=>ms===30000?(timeout=fn,0):timer(fn,ms,...args);
    show();window.setTimeout=timer;timeout();hidden();
    show();$('profileLoginKey').value='test-only';closeProfile();hidden();
    checks.push(!$('profileLoginKey').value);
    showTransferKey();hidden();
    return checks
   });
   assert(results.every(Boolean),edition+JSON.stringify(results));assert.deepEqual(errors,[]);
   console.log('PASS',engine.name(),edition||'goro','profile key timeout, blur, pagehide, closing and delayed reveal');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
