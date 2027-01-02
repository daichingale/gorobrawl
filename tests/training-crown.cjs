// Real browser regression: no overlapping inputs while training settings are open.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
   if(r.request().isNavigationRequest())return r.fulfill(require('./game-page.cjs')('arena/'));
   const f='public'+new URL(r.request().url()).pathname;
   return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()
  });
  await page.goto('https://brawl.test/arena/');
  for(const [width,height] of [[390,844],[844,390],[320,568],[667,375]]){
   await page.setViewportSize({width,height});
   for(const [id,selector] of [[41,'.crownActions:not(.fireMarks)'],[19,'.fireMarks']]){
    await page.evaluate(id=>{
     muted=true;setArenaTitle(false);changeMode('training');
     settings={mode:'training',arena:true,p1:id,p2:1,stage:0,stocks:3,seconds:300,gimmicks:false,level:2};
     safeBegin(true);match.count=0;match.players[0].drawCharge=480;
    },id);
    const crown=page.locator(selector).first();
    await crown.waitFor({state:'visible'});
    assert(await page.locator('#trainingTools').isHidden());
    // Use the same menu handlers as a player, without relying on nested dropdown visibility.
    await page.evaluate(()=>$('arenaTraining').click());
    assert(await page.locator('#trainingTools').isVisible());
    await crown.waitFor({state:'hidden'});
    await page.evaluate(()=>$('arenaTraining').click());
    assert(await page.locator('#trainingTools').isHidden());
    await crown.waitFor({state:'visible'});
    await page.evaluate(()=>endToMenu());
   }
  }
  assert.deepEqual(errors,[]);console.log('PASS portrait and landscape: awakening and Homura panels hide during training settings and return afterward')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
