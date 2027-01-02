const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const gamePage=require('./game-page.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const edition of ['','arena/','ness/']){
   const page=await browser.newPage({viewport:{width:393,height:745},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
   page.setDefaultTimeout(9000);
   const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('page error',e.message)});
   await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill(gamePage(edition));
    const path='public'+new URL(r.request().url()).pathname;
    return fs.existsSync(path)&&fs.statSync(path).isFile()?r.fulfill({path}):r.abort()
   });
   await page.goto('https://brawl.test/'+edition);
   const tap=id=>page.tap('#'+id),open=async()=>{try{await page.waitForSelector('#battleExitGuard[open]')}catch(e){console.error('guard state',edition,await page.evaluate(()=>({scene,expeditionPaused,guard:window.brawlExitGuard?.open,dialog:$('battleExitGuard').open,stage:$('expStage').textContent,frame:window.fight?.frame,paused})));throw e}};
   const closed=()=>page.waitForSelector('#battleExitGuard[open]',{state:'hidden'});
   await tap('arenaTitleBattle');await page.locator('#roster [data-slot="0"]').tap();await tap('start');
   await page.waitForFunction(()=>scene==='game'&&match.count<270);
   await tap('exit');await open();
   const snap=()=>page.evaluate(()=>({frame:match.frame,count:match.count,players:match.players.map(p=>[p.x,p.y,p.lives,p.damage])}));
   const frozen=await snap();
   await page.waitForTimeout(450);assert.deepEqual(await snap(),frozen);
   await tap('battleExitResume');await closed();
   await page.waitForFunction(({frame,count})=>match.frame!==frame||match.count!==count,frozen);
   await tap('exit');await open();await tap('battleExitQuit');await closed();
   await page.waitForFunction(()=>scene==='menu');
   await tap('arenaTitleHome');await tap('arenaTitleStory');
   // The real scene/renderer/controller is left intact: expose the ordinary
   // duel snapshot and shorten countdowns only for regression testing.
   await page.evaluate(()=>{
    const original=draw;
    draw=(m,...args)=>{window.fight=m;m.count=0;original(m,...args)}
   });
   await tap('expStoryStart');await tap('expNext');
   await page.waitForFunction(()=>window.fight?.frame>0);
   await tap('expBattleLeave');await open();
   const storySnap=()=>page.evaluate(()=>({frame:fight.frame,players:fight.players.map(p=>[p.x,p.y,p.lives,p.damage])}));
   const story=await storySnap();await page.waitForTimeout(450);assert.deepEqual(await storySnap(),story);
   await tap('battleExitResume');await closed();
   await page.waitForFunction(f=>fight.frame>f,story.frame);
   // Stage two must remain available after cancelling at the intermission.
   await page.evaluate(()=>{fight.over=true;fight.winner=0});
   await page.waitForSelector('#expScore:visible');await tap('scoreNext');
   await page.waitForSelector('#expReturn:visible');
   const stage=await page.textContent('#expStage');assert.match(stage,/02/);
   await tap('expReturn');await open();await tap('battleExitResume');await closed();
   assert.equal(await page.textContent('#expStage'),stage);
   await tap('expNext');await page.waitForSelector('#expBattleLeave:visible');
   await tap('expBattleLeave');await open();await tap('battleExitQuit');await closed();
   await page.waitForSelector('#expStoryStart:visible');
   // Story replay controls remain inside the viewport in both orientations.
   const hero=await page.inputValue('#expHero');
   await page.evaluate(id=>royalRoster.clear(+id,'normal'),hero);
   await page.reload();await tap('arenaTitleStory');
   for(const [width,height] of [[320,568],[393,745],[844,390]]){
    await page.setViewportSize({width,height});
    await tap('expReplay');await page.waitForSelector('#expFinale[open]');
    const layout=await page.evaluate(()=>{
     const dialog=$('expFinale').getBoundingClientRect();
     return ['finalSkip','finalSeek','finalPause'].map(id=>{
      const r=$(id).getBoundingClientRect();
      return [id,r.left>=dialog.left-1&&r.right<=dialog.right+1&&r.top>=dialog.top-1&&r.bottom<=Math.min(dialog.bottom,innerHeight)+1,r.width,r.height]
     })
    });
    assert(layout.every(r=>r[1]),JSON.stringify({edition,width,height,layout}));
    await tap('finalSkip');
    await page.waitForSelector('#expFinale[open]',{state:'hidden'});
   }
   await page.setViewportSize({width:393,height:745});
   await tap('arenaTitleHome');await tap('dragonOpen');await tap('drakeRace');await tap('drakeStart');
   await tap('drakeClose');await open();
   const race=await page.textContent('#drakeRed');
   await page.waitForTimeout(400);assert.equal(await page.textContent('#drakeRed'),race);
   await tap('battleExitResume');await closed();assert(await page.isVisible('#drakePause'));
   await tap('drakeClose');await open();await tap('battleExitQuit');await closed();
   await page.waitForSelector('#dragonDialog',{state:'detached'});
   assert.deepEqual(errors,[]);await page.close();
   console.log('PASS',edition||'goro','CPU pause, exact live story pause, intermission, explicit exit, skip/seek/pause within 3 viewports, flight pause/exit')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
