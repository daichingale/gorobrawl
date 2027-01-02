const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const gamePage=require('./game-page.cjs');
(async()=>{
 const {releaseFor}=await import('../scripts/release.mjs');
 assert.equal(releaseFor('city (#178)'),'4.1.4');
 assert.equal(releaseFor('story (#179)'),'4.2.0');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const edition of ['arena/','','ness/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
   const errors=[];
   page.setDefaultTimeout(6000);
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill(gamePage(edition));
    const file='public'+new URL(r.request().url()).pathname;
    return fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort();
   });
   if(!edition)await page.addInitScript(()=>localStorage.setItem('gorobrawl.title.sky','bay'));
   await page.goto('https://localhost/'+edition);
   const tap=id=>page.tap('#'+id);
   const label=id=>page.textContent('#'+id);
   const shot=async name=>{if(process.env.PREVIEW&&edition==='arena/')await page.screenshot({path:'/tmp/soul-'+name+'.png'})};
   assert.equal(await page.locator('#arenaTitle #atelierOpen,#arenaTitle #guildOpen').count(),0);
   assert.equal(await page.locator('.profile-places button').count(),2);
   if(edition===''){
    await page.evaluate(()=>document.getElementById('arenaTitleRecent').hidden=false);
    for(const [width,height] of [[360,680],[390,844]]){
     await page.setViewportSize({width,height});
     assert(await page.evaluate(()=>{
      const rect=sel=>document.querySelector('#arenaTitle '+sel).getBoundingClientRect();
      return rect('.title-heading').top>=0&&rect('#arenaTitleRecent').bottom<=rect('.outputMode').top&&
       rect('.outputMode').bottom<=rect('.title-footer').top&&rect('.title-secondary').right<=innerWidth
     }),'title controls fit '+width)
    }
    if(process.env.PREVIEW)await page.screenshot({path:'/tmp/goro-title-check.png'});
    await tap('arenaTitleProfile');
    await page.tap('.dictionary-link summary');
    assert(await page.isVisible('#dictionaryConnect'));
    await tap('profileClose');
    assert(await page.isHidden('#lobbyQuotePicker'));
    assert(await page.isHidden('#gameQuotePicker'));
    assert.equal(await page.locator('.title-footer a').count(),0);
    await page.evaluate(()=>applyDictionaryFeed({phrases:['テスト用の一言']}));
    assert.equal(await page.locator('#lobbyQuotePicker').evaluate(el=>el.hidden),false)
   }
   await shot('title');
   await tap('arenaTitleRaid');
   const tiers=page.locator('[data-control="expHard"] button');
   assert.deepEqual(await tiers.locator('small').allTextContents(),['NORMAL','ABYSS']);
   await tiers.last().tap();assert.equal(await page.inputValue('#expHard'),'hard');
   await tap('arenaTitleHome');
   await tap('arenaTitleStory');
   assert.deepEqual(await tiers.locator('small').allTextContents(),['EASY','NORMAL','HARD','ABYSS']);
   assert.equal(await page.inputValue('#expHard'),'normal');
   assert(await tiers.last().isDisabled());
   await tiers.nth(2).tap();
   assert.match(await label('expEasyHint'),/エルディアス・獣/);
   await tiers.nth(1).tap();
   await shot('locked');
   assert(await page.isDisabled('#soulStart'));
   assert.match(await label('soulRecord'),/第一部をクリアすると解放/);
   assert.match(await label('soulRecord'),new RegExp('「'+await label('expHeroName')+'」'));
   const id=await page.inputValue('#expHero');
   const select=value=>page.evaluate(value=>{
    const el=document.getElementById('expHero');
    el.value=value;el.dispatchEvent(new Event('change'))
   },value);
   const other=await page.locator('#expHero').evaluate(el=>Array.from(el.options).find(o=>!o.disabled&&!o.selected).value);
   await page.evaluate(id=>royalRoster.clear(+id,'easy'),id);
   await page.reload();await tap('arenaTitleStory');await select(id);
   assert(await page.isEnabled('#soulStart'));
   await select(other);
   assert(await page.isDisabled('#soulStart'));
   assert.match(await label('soulRecord'),new RegExp('「'+await label('expHeroName')+'」で第一部'));
   await page.evaluate(()=>document.querySelector('#soulStart').onclick());
   assert(await page.isVisible('#expStorySetup'));
   await select(id);await shot('menu');
   assert(await tiers.last().isDisabled());
   await page.evaluate(id=>royalRoster.clear(+id,'hard'),id);
   await page.reload();await tap('arenaTitleStory');await select(id);
   assert(await page.evaluate(()=>royalRoster.visible(37)));
   await tiers.last().tap();assert.equal(await page.inputValue('#expHard'),'abyss');
   await select(other);assert(await tiers.last().isDisabled());
   assert.equal(await page.inputValue('#expHard'),'hard');
   await select(id);await tiers.nth(1).tap();
   // Keep the real controller and renderer. Fast-forward only the countdown and
   // the final KO so both branches are reproducible across the three rosters.
   await page.evaluate(()=>{
    const base=draw;
    draw=(m,...args)=>{
     window.fight=m;
     m.count=0;
     if(window.outcome!==undefined){
      m.over=true;m.winner=window.outcome;delete window.outcome;return;
     }
     base(m,...args)
    }
   });
   async function end(seat){
    await page.evaluate(seat=>window.outcome=seat,seat);
    await page.waitForSelector('#expResult:visible')
   }
   async function play(id='expNext'){
    await tap(id);
    await page.waitForSelector('#expResult',{state:'hidden'});
    await page.waitForFunction(()=>window.fight&&!fight.over&&fight.frame>1)
   }
   for(const tie of [false,true]){
    await tap('soulStart');
    assert.match(await label('expResultText'),/自分の身体のまま戦う/);
    await shot('intro');
    await play();
    assert.match(await label('expPartyHP'),/P1.*◆×3/);
    await shot('duel');
    if(!tie){
     await end(1);
     assert.match(await label('expResultTitle'),/途切れ/);
     await play('expRetry');
    }
    await end(0);
    assert.match(await label('expStage'),/傷の記憶/);
    await tap('expReturn');
    await tap('soulContinue');
    assert.match(await label('expStage'),/傷の記憶/);
    if(tie){
     await tap('soulBody');
     assert.match(await label('soulBody'),/魂印/);
     await tap('soulBody');
     assert.match(await label('soulBody'),/転位の魂印/);
     await play();assert.match(await label('expPartyHP'),/P1.*◆×3/);
     await end(0)
    }else{await play();await end(0)}
    await shot('choice');
    if(tie)assert(await page.locator('#soulTie').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
    await play(tie?'soulTie':'expNext');
    assert.equal((await label('expEvent')).includes('守り'),tie);
    await end(0);await tap('expReturn');
    await tap('soulContinue');await play();await end(0);
    assert.match(await label('expResultTitle'),tie?/ふたりの鐘守/:/声のない朝/);
    await tap('expReturn');
    if(!tie)await page.setViewportSize({width:844,height:390});
   }
   assert.match(await label('soulRecord'),/2 \/ 2/);
   assert.equal(await page.isVisible('#soulContinue'),false);
   // Existing second-part saves on a different fighter retain access only there.
   await page.evaluate(({id,other})=>{
    const key=Object.keys(localStorage).find(k=>k.includes('.soul.v1.')&&k.split('.').at(-2)===id);
    const fields=key.split('.');fields[fields.length-2]=other;
    localStorage.setItem(fields.join('.'),JSON.stringify({index:1}))
   },{id,other});
   await select(other);assert(await page.isVisible('#soulContinue'));
   await select(id);assert.match(await label('soulRecord'),/2 \/ 2/);
   await tap('expStoryStart');
   assert.match(await label('expStageKind'),/全8戦/);
   assert.deepEqual(errors,[]);
   console.log('PASS',edition||'goro','two endings, loss, resume and original story');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
