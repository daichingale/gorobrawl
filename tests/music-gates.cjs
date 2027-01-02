// Run after building the editions. Use real local media under the game CSP.
const {chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),gamePage=require('./game-page.cjs');
const root=process.env.BRAWL_PUBLIC||'public';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--autoplay-policy=user-gesture-required']});
 try{
  for(const edition of ['ness/','']){
   const page=await browser.newPage({...devices['iPhone 14 Pro'],viewport:{width:393,height:745},deviceScaleFactor:1});
   page.setDefaultTimeout(7500);
   const errors=[],media=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await page.addInitScript(()=>{
    Object.defineProperty(navigator,'audioSession',{value:undefined});
    const A=window.Audio;
    window.playersForTest=[];
    window.Audio=function(...args){const a=new A(...args);playersForTest.push(a);return a};
    localStorage.setItem('brawlarena.soundtest.1',JSON.stringify({id:0,fav:[0]}))
   });
   await page.route('**/*',r=>{
    const request=r.request(),url=new URL(request.url());
    if(request.isNavigationRequest()){
     if(url.search!=='?final')return r.fulfill(gamePage(edition));
     // Enter the actual final score, movie and title flow without playing eight rounds.
     const body=fs.readFileSync(root+'/index.html','utf8').replace('function afterWin(s,newcomers){',
      "window.testFinal=()=>{solo(7);finished=true;state.status='won';show('expResult',true);results(state)};function afterWin(s,newcomers){");
     return r.fulfill({body,contentType:'text/html; charset=utf-8'})
    }
    const f=root+url.pathname.replace('/brawl/media/','/');
    if(f.endsWith('.mp3'))media.push(f.split('/').pop());
    if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}});
    return r.abort()
   });
   const tap=s=>page.locator(s).first().tap();
   const url='https://brawl.test/'+edition;
   await page.goto(url);
   await tap('#arenaTitleBattle');
   await page.waitForFunction(()=>!muted&&playersForTest.some(a=>a.loop&&!a.paused&&a.currentTime>.1));
   await tap('#menu .outputMode [value=off]');
   await page.reload();await tap('#arenaTitleBattle');
   assert.equal(await page.evaluate(()=>muted),true);
   await tap('#menu .outputMode [value=on]');
   await page.reload();await tap('#arenaTitleBattle');
   await page.waitForFunction(()=>!muted&&playersForTest.some(a=>a.loop&&!a.paused&&a.currentTime>.1));
   if(!edition){
    await page.reload();await tap('#stOpen');
    assert.ok(await page.isDisabled('#stOdds'));
    assert.doesNotMatch(await page.textContent('#stList'),/風に託す便り/);
    assert.notEqual(await page.textContent('#stName'),'風に託す便り');
    await tap('#stClose');await tap('#arenaTitleBattle')
   }
   await page.evaluate(()=>{guestProgress.trials={42:true};profileRefreshLocks();startChallenge(42)});
   assert.equal(await page.textContent('#arrivalName'),'挑戦者');
   await page.waitForTimeout(450);
   await tap('#ceremonyContinue');
   await page.evaluate(()=>{
    match.frame=380;match.count=0;match.over=true;match.winner=0;match.players[1].lives=0;
    Object.assign(match.players[0].stats,{ko:1,damage:180});
    showOverlay(true);trackLocalProgress();finishCamera.reset()
   });
   await page.waitForSelector('#ceremony[data-phase=reveal]');
   assert.equal(await page.textContent('#arrivalName'),'蒼嵐');
   await page.waitForTimeout(450);
   assert.ok(media.includes('omen.mp3')&&media.includes('glory.mp3'));
   await tap('#ceremonyContinue');
   if(!edition){
    const play='#resultStats .songPlay';
    assert.match(await page.textContent('.songDrop output'),/1 \/ 3/);
    await tap('.songDrop button:last-child');
    const title=(await page.textContent(play)).slice(1).trim();
    await tap(play);
    await page.waitForFunction(()=>$('soundTest').classList.contains('playingTrack'));
    assert.equal(await page.textContent('#stName'),title);
    assert.match(await page.textContent('#stHint'),/追加曲/);
    await tap('#stClose');assert.ok(await page.isVisible(play));
    await page.goto(url+'?final');
    await tap('#arenaTitleStory');await tap('#expStoryStart');
    await page.evaluate(()=>testFinal());
    for(const width of [320,393]){
     await page.setViewportSize({width,height:745});
     assert.ok(await page.locator('#expScore .songDrop').evaluate(box=>{
      const screen=document.getElementById('expResult');
      return screen.scrollWidth<=screen.clientWidth+1&&getComputedStyle(box).display==='grid'&&
       [...box.querySelectorAll('button')].every(b=>b.offsetWidth>=44&&b.getBoundingClientRect().right<=innerWidth)
     }));
    }
    await tap('#expScore .songPlay');
    assert.match(await page.textContent('#stHint'),/第8戦/);
    await page.waitForFunction(()=>$('soundTest').classList.contains('playingTrack'));
    await tap('#stClose');
    await tap('#scoreNext');
    await page.waitForSelector('#expFinale[open]');
    assert.equal(await page.isVisible('#songUnlock'),false);
    await tap('#finalSkip');
    await page.waitForSelector('#ceremony[data-phase=reveal]');
    assert.match(await page.textContent('#arrivalName'),/エルディアス/);
    await tap('#ceremonyContinue');
    await page.waitForSelector('#expHonors[data-celebrate]');
    assert.equal(await page.isVisible('#expRoad'),false);
    await tap('#expReturn');
    await page.waitForSelector('#songUnlock[open]');
    await tap('#songUnlock button');await page.reload();
    assert.equal(await page.isVisible('#songUnlock'),false);
    await tap('#stOpen');assert.ok(await page.isEnabled('#stOdds'));
    assert.ok((await page.textContent('#stList')).includes(title));
    await tap('#stOdds');assert.equal(await page.getAttribute('#stOdds','aria-expanded'),'true');
    await tap('#stClose');
    await page.evaluate(()=>{
     const c=musicOdds.collection;
     for(let i=1;i<=8;i++)c.story(i,0);
     c.raid(0);
     for(let i=0;i<200;i++)c.battle({s:{stage:0}},{type:i%42},11000,true)
    });
    await tap('#stOpen');
    const counts=(await page.textContent('#stOwned')).match(/\d+/g);
    assert.equal(counts[0],counts[1],'all songs reachable');
    const hints=await page.evaluate(()=>['clear','march','lion-fury','overdrive','cinder','anthem'].map(musicOdds.collection.condition));
    assert.match(hints[0],/第1戦/);assert.match(hints[1],/第4戦/);
    assert.match(hints[2],/レイド/);assert.match(hints[3],/1万点/);
    assert.match(hints[4],/灰の中庭/);assert.match(hints[5],/最初から/);
   }
   assert.deepEqual(errors,[]);
   console.log('PASS',edition||'goro','mobile audio, challenger, reveal',edition?'':'and song collection, preview, ending and balance');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
