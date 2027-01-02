const {chromium}=require('playwright'),assert=require('node:assert/strict');
const gamePage=require('./game-page.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  for(const edition of ['','ness/','arena/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:393,height:745}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(gamePage(edition)):r.abort());
   await page.goto('https://game.test/'+edition);
   const guest=edition!=='arena/';
   await page.evaluate(()=>{muted=true;setArenaTitle(false);changeMode('cpu')});
   if(guest){
    const status=await page.evaluate(()=>{
     const settings={stage:0,p1:0,p2:1,mode:'training',stocks:3};
     const t=newMatch(settings);
     mode='training';Object.assign(t.players[0].stats,{hits:10,maxCombo:4});
     rewards.practice(t);rewards.practice(t);
     mode='athletic';
     const c=newAthleticMatch({...settings,course:4});
     c.course.next=4;rewards.practice(c);
     const first=readyChallenges().map(a=>a.id);
     mode='cpu';
     const s={kind:'story',status:'won',players:[{fighter:0}]};
     rewards.story(s,6000,1);rewards.story(s,6000,1);
     pickDuelSlot(42);
     const row=document.querySelector('[data-challenge="42"]');
     const card=document.querySelector('#roster [data-slot="42"]');
     return {first,ready:readyChallenges().map(a=>a.id),story:guestProgress.storyPoints,battle:guestProgress.battlePoints,
      row:row?.innerText,seal:!!row?.querySelector('.secret-seal'),name:FIGHTERS[42].name,
      canvas:getComputedStyle(card.querySelector('canvas')).visibility,
      label:card.getAttribute('aria-label'),locked:card.dataset.locked}
    });
    assert(!status.first.includes(50)&&!status.first.includes(51));
    for(const id of [50,51]){
     const hint=await page.locator('[data-challenge="'+id+'"]').innerText();
     assert(hint.includes(id===50?'4ヒットコンボ':'4回ガード')&&hint.includes('挑戦者に勝利'));
    }
    assert(status.first.includes(25)&&status.first.includes(16)&&status.first.includes(17));
    assert.equal(status.battle,undefined);assert.equal(status.story,6000);assert(status.ready.includes(42));
    assert(status.seal&&!status.row.includes(status.name)&&!status.label.includes(status.name));
    assert.match(status.row,/隣/);assert.match(status.row,/挑戦する/);
    assert.equal(status.canvas,'hidden');assert.equal(status.locked,'true');
    const hints=await page.evaluate(()=>{
     const row=()=>document.querySelector('[data-challenge="42"]').innerText;
     guestProgress.unlocked.push(43);renderProfile();const hint=row();
     guestProgress.unlocked.push(42);storeGuest();profileRefreshLocks();renderProfile();const done=row();
     closeProfile();return {hint,done}
    });
    assert.match(hints.hint,/ストーリー/);assert(!hints.hint.includes('5,000')&&!hints.hint.includes(status.name));
    assert(hints.done.includes(status.name)&&hints.done.includes('5,000'));
    await page.reload();
    assert(await page.evaluate(()=>unlockedFighter(42)&&readyChallenges().some(a=>a.id===25)));
   }
   const result=await page.evaluate(()=>{
    muted=true;setArenaTitle(false);changeMode('cpu');
    settings={mode:'cpu',arena:true,p1:0,p2:1,stage:0,stocks:3,seconds:300,gimmicks:false,level:2};
    safeBegin(true);match.count=0;match.frame=500;match.over=true;match.winner=0;
    Object.assign(match.players[0].stats,{ko:2,damage:222,hits:20,maxCombo:5,blocks:5,parries:1});
    showOverlay(true);finishCamera.reset();showOverlay(true);
    return {summary:document.querySelector('.pointBoard')?.textContent,count:document.querySelectorAll('.pointBoard').length,total:guestProgress.battlePoints}
   });
   assert.match(result.summary,/連撃/);assert.match(result.summary,/鉄壁/);assert.equal(result.count,1);
   if(guest)assert(result.total>12000);
   await page.locator('.pointBoard summary').tap({timeout:4000});
   assert(await page.locator('.pointGrid').isVisible());
   if(guest){
    await page.reload();
    for(const id of [50,51]){
     const state=await page.evaluate(id=>{
      muted=true;setArenaTitle(false);changeMode('cpu');
      if(!readyChallenges().some(a=>a.id===id)||unlockedFighter(id))return 'gate';
      startChallenge(id);
      if(match.players[1].type!==id)return 'opponent';
      $('ceremonyContinue').click();
      match.over=true;match.winner=1;trackLocalProgress();
      if(unlockedFighter(id))return 'defeat';
      begin(true);$('ceremonyContinue').click();
      match.over=true;match.winner=0;trackLocalProgress();
      return unlockedFighter(id)?'won':'failure'
     },id);
     assert.equal(state,'won');
     await page.reload();
     assert(await page.evaluate(id=>unlockedFighter(id),id));
    }
   }
   assert.deepEqual(errors,[]);
   console.log('PASS',edition||'goro','mobile seals, trial records and match score');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
