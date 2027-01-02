const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  for(const edition of ['arena/','','ness/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
   page.setDefaultTimeout(6500);
   const errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await page.addInitScript(()=>{
    window.tracks=[];
    const A=window.Audio;
    window.Audio=class extends A{constructor(...args){super(...args);tracks.push(this)}}
   });
   await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill(require('./game-page.cjs')(edition));
    const path='public'+new URL(r.request().url()).pathname.replace('/brawl/media/','/');
    return fs.existsSync(path)&&fs.statSync(path).isFile()?r.fulfill({path,headers:{'access-control-allow-origin':'*'}}):r.abort()
   });
   await page.goto('https://game.test/'+edition);
   const tap=s=>page.locator(s).tap();
   const playing=id=>page.waitForFunction(file=>tracks.some(a=>!a.paused&&a.currentTime>.14&&a.src.endsWith('/'+file+'.mp3')),id==='dawn'?'anthem':'sky-'+id);
   const select=async id=>{
    await tap('#skyOpen');
    assert.equal(await page.locator('#skyList button').count(),8);
    await tap('#skyList [data-sky="'+id+'"]');
    assert.equal(await page.locator('#arenaTitle').getAttribute('data-sky'),id)
   };
   await tap('#arenaTitle .outputMode [value=on]');
   await playing('bay');
   assert.equal(await page.evaluate(()=>tracks.some(t=>t.src.includes('sky-neon.mp3'))),false);
   if(process.env.SHOT)await page.screenshot({path:'/tmp/bay'+edition.replace('/','')+'.png'});
   for(const id of ['ice','stars','lava','sakura','eclipse','dawn','neon']){
    await select(id);await playing(id)
   }
   if(process.env.SHOT)await page.screenshot({path:'/tmp/neon'+edition.replace('/','')+'.png'});
   await page.waitForTimeout(650);
   assert.equal(await page.evaluate(()=>tracks.filter(t=>!t.paused).length),1);
   await tap('#arenaTitleBattle');
   await page.waitForFunction(()=>document.querySelector('.title-scene canvas').width===1);
   await tap('#arenaTitleHome');
   await playing('neon');
   await page.reload();
   assert.equal(await page.locator('#arenaTitle').getAttribute('data-sky'),'neon');
   await tap('#arenaTitle .outputMode [value=on]');await playing('neon');
   await tap('#arenaTitle .outputMode [value=off]');await select('bay');
   await page.waitForTimeout(500);
   assert(await page.evaluate(()=>tracks.every(a=>a.paused)));
   assert.deepEqual(errors,[]);
   console.log('PASS',edition||'goro','8 skies, audio playback, save and mute');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
