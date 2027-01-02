const {chromium,devices}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),gamePage=require('./game-page.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--autoplay-policy=user-gesture-required']});
 try{
  for(const edition of ['ness/','arena/','']){
   const page=await browser.newPage({...devices['iPhone 14 Pro'],viewport:{width:393,height:745},deviceScaleFactor:1});
   page.setDefaultTimeout(5000);
   const errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await page.addInitScript(()=>{
    const A=window.Audio;
    window.tracks=[];
    window.Audio=function(...args){
     const a=new A(...args);
     tracks.push(a);
     return a
    };
   });
   let fail=false;
   await page.route('**/*',r=>{
    const req=r.request();
    if(req.isNavigationRequest())return r.fulfill(gamePage(edition));
    const path='public'+new URL(req.url()).pathname.replace('/brawl/media/','/');
    if(fail&&path.endsWith('/versus.mp3')){fail=false;return r.abort()}
    return fs.existsSync(path)&&fs.statSync(path).isFile()?r.fulfill({path,headers:{'access-control-allow-origin':'*'}}):r.abort()
   });
   await page.goto('https://brawl.test/'+edition);
   const tap=s=>page.locator(s).first().tap();
   const playing=()=>page.waitForFunction(()=>scene==='menu'&&!$('menu').hidden&&
    tracks.some(a=>a.loop&&!a.paused&&a.currentTime>.15&&a.src.endsWith('/versus.mp3')));
   await page.evaluate(()=>musicOdds.set('menu',musicOdds.menu.map((_,i)=>+(i===0))));
   await tap('#arenaTitleBattle');
   await playing();
   await tap('#roster [data-slot="0"]');
   if(!await page.isVisible('[data-mode=training]'))await tap('.edit-match');
   await tap('[data-mode=training]');
   if(await page.isVisible('#matchRules'))await tap('.edit-match');
   for(const fault of ['normal','error','pause','mute']){
    await tap('#start');
    await page.waitForFunction(()=>scene==='game'&&match.s.mode==='training'&&match.frame>15);
    fail=fault==='error'||fault==='mute';
    await tap('#exit');
    assert.equal(await page.locator('#battleExitGuard[open]').count(),0,'training exits without confirmation');
    await page.waitForFunction(()=>scene==='menu');
    if(fault==='mute'){
     await page.waitForFunction(()=>scene==='menu'&&tracks.at(-1).paused);
     await tap('#menu .outputMode [value=off]');
     await page.waitForTimeout(1500);
     assert(await page.evaluate(()=>muted&&tracks.every(a=>a.paused)));
     console.log('PASS',edition||'goro','exit retry respects mute');
     break
    }
    if(fault==='pause'){
     await playing();
     await page.evaluate(()=>tracks.find(a=>!a.paused&&a.src.endsWith('/versus.mp3')).pause())
    }
    await playing();
    // Allow the stage fade to finish before checking for double playback.
    await page.waitForTimeout(400);
    assert.equal(fail,false);
    assert.equal(await page.evaluate(()=>tracks.filter(a=>a.loop&&!a.paused).length),1);
    console.log('PASS',edition||'goro',fault,'training exit → roster BGM')
   }
   assert.deepEqual(errors,[]);
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
