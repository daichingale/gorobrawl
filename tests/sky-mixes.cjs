const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  for(const edition of ['arena/','','ness/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
   page.setDefaultTimeout(6500);
   const errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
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
    assert.equal(await page.locator('#skyList [data-sky]').count(),8);
    await tap('#skyList [data-sky="'+id+'"]');
    assert.equal(await page.locator('#arenaTitle').getAttribute('data-sky'),id)
   };
   await tap('#arenaTitle .outputMode [value=on]');
   await playing("dawn");await select("bay");
   await playing('bay');
   assert.equal(await page.evaluate(()=>tracks.some(t=>t.src.includes('sky-neon.mp3'))),false);
   if(process.env.SHOT)await page.screenshot({path:'/tmp/bay'+edition.replace('/','')+'.png'});
   for(const id of ['ice','stars','lava','sakura','eclipse','dawn','neon']){
    await select(id);await playing(id)
    if(process.env.SHOT)await page.screenshot({path:"/tmp/"+id+edition.replace("/","")+".png"});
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
   const art='#skyList [data-portrait]';
   const openArt=async count=>{
    await tap('#skyOpen');
    assert.equal(await page.locator(art).count(),count);
    assert.equal(await page.locator('#skyList button:disabled').count(),6-count)
   };
   const chooseArt=async id=>{
    await tap('#skyList [data-portrait="'+id+'"]');
    await page.waitForFunction(id=>document.querySelector('#arenaTitle.portrait-art')?.dataset.sky===id,id);
    await page.evaluate(async id=>{
     const img=new Image();img.src='/eldias/title-'+id+'.webp';await img.decode()
    },id);
    if(process.env.SHOT)await page.screenshot({path:'/tmp/new-'+id+'.png'})
   };
   if(edition==='arena/'){
    for(const id of ['ice','stars','lava','sakura','eclipse','dawn']){
     await openArt(6);await chooseArt(id)
    }
   }else{
    await openArt(0);
    assert.equal(await page.locator('#skyList [disabled] img').count(),0);
    await tap('#skyDone');
    await page.evaluate(()=>{guestProgress.unlocked.push(42,46);profileRefreshLocks()});
    await openArt(1);await chooseArt('ice');
    await page.evaluate(()=>{guestProgress.unlocked.push(47);profileRefreshLocks()});
    await openArt(2);await chooseArt('dawn');
    await page.evaluate(()=>{guestProgress.unlocked=[];profileRefreshLocks()});
    assert.equal(await page.locator('#arenaTitle.portrait-art').count(),0)
   }
   await page.reload();
   assert.equal(await page.locator('#arenaTitle.portrait-art').count(),edition==='arena/'?1:0);
   await select('dawn');
   assert.equal(await page.locator('#arenaTitle.portrait-art').count(),0);
   assert.deepEqual(errors,[]);
   console.log('PASS',edition||'goro','8 skies, portrait unlocks, audio playback, save and mute');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
