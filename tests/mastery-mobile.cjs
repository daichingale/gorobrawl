const {chromium}=require('playwright');
const assert=require('node:assert/strict'), gamePage=require('./game-page.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  for(const edition of ['arena/','','ness/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:375,height:740}});
   page.setDefaultTimeout(6500);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(gamePage(edition)):r.abort());
   await page.goto('https://game.test/'+edition);
   await page.locator('#arenaTitleBattle').tap();
   await page.locator('#roster [data-slot="0"]').tap();
   await page.locator('.edit-match').tap();
   assert.equal(await page.locator('#localContract').inputValue(),'none');
   await page.locator('[data-control="localContract"] button').tap();
   await page.locator('#choicePanel button').filter({hasText:'狂戦士'}).tap();
   await page.locator('.edit-match').tap();
   assert.match(await page.locator('.edit-match').textContent(),/狂戦士/);
   await page.locator('#start').tap();
   await page.waitForFunction(()=>scene==='game'&&match?.count<270);
   const result=await page.evaluate(()=>{
    const id=match.players[0].type;
    match.count=0;match.frame=600;match.over=true;match.winner=0;match.players[1].lives=0;
    showOverlay(true);finishCamera.reset();showOverlay(true);
    const mark=fighterMastery(id);
    const summary=document.querySelector('.pointBoard .heroMastery')?.textContent;
    rewards.battle(match);
    const same=fighterMastery(id);
    const next=newMatch({...match.s,p1:id,p2:1,stage:0});
    next.over=true;next.winner=1;next.frame=620;rewards.battle(next);
    const rank=fighterMastery(id);
    const drill=newMatch({...next.s,mode:'training'});
    drill.over=true;drill.winner=0;rewards.battle(drill);
    return {id,contract:match.s.contract,mark,same,summary,rank,practice:fighterMastery(id)}
   });
   assert.equal(result.contract,'berserker');
   assert.match(result.summary,/2 \/ 3/);assert.equal(result.same,result.mark);
   assert.match(result.rank,/門弟.*3 \/ 10/);assert.equal(result.practice,result.rank);
   await page.reload();
   await page.evaluate(id=>{setArenaTitle(false);changeMode('cpu');openArenaFighter(id)},result.id);
   assert.match(await page.locator('#heroRank').innerText(),/門弟.*3 \/ 10/);
   assert.equal(await page.locator('#localContract').inputValue(),'none');
   assert.deepEqual(errors,[]);console.log('PASS',edition||'goro','touch contract, mastery, duplicate, training and reload');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
