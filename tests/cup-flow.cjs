// Run after npm run build. Use a touch browser and the built HTML, without a server.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const edition of ['arena/','']){
   const page=await browser.newPage({viewport:{width:393,height:745},isMobile:true,hasTouch:true});
   const errors=[];
   page.setDefaultTimeout(5000);
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().isNavigationRequest()
    ?r.fulfill({path:'public/'+edition+'index.html',contentType:'text/html; charset=utf-8'}):r.abort());
   await page.goto('https://brawl.test/'+edition);
   const tap=id=>page.locator('#'+id).tap();
   const size=edition?16:4;
   await page.evaluate(n=>{
    setArenaTitle(false);muted=true;
    $('cupSize').value=n;$('cupHumans').value=1;
   },size);
   await tap('cupOpen');
   const scroll=await page.evaluate(()=>window.scrollY);
   await tap('cupGo');
   assert.equal(await page.locator('.cupNode').count(),size-1);
   for(const round of ['1回戦','準々決勝','準決勝','決勝'].slice(-Math.log2(size))){
    await page.waitForFunction(()=>!$('cupGo').disabled,null,{timeout:60000});
    assert.equal(await page.locator('#cupSteps [aria-current]').textContent(),round);
    assert.equal(await page.locator('.current.human').count(),1);
    assert.match(await page.locator('#cupHero').textContent(),/あなた/);
    const names=await page.locator('.cupFace small').allTextContents();
    await tap('cupGo');
    assert.deepEqual(await page.evaluate(()=>[scene,match.s.cupRound,match.s.names]),['game',round,names]);
    // Complete the human match deterministically. CPU-only branches play normally.
    await page.evaluate(()=>{
     match.count=0;match.frame=700;match.over=true;match.winner=0;
     match.players[1].lives=0;match.reason='タイムアップ';showOverlay(true)
    });
    await tap('back');
    assert.deepEqual(await page.evaluate(()=>[scene,$('cupDialog').open,document.activeElement.id]),['menu',true,'cupBody'])
   }
   await page.waitForSelector('#cupHero.champion');
   assert.match(await page.locator('#cupHero').textContent(),/優勝あなた/);
   assert.equal(await page.locator('.advanced').count(),Math.log2(size));
   assert.equal(await page.locator('#cupTree [data-state=win]').count(),size-1);
   for(const [width,height] of [[320,568],[844,390],[393,745]]){
    await page.setViewportSize({width,height});
    assert(await page.evaluate(()=>{
     const d=$('cupDialog'),a=$('cupTree').getBoundingClientRect(),b=$('cupGo').getBoundingClientRect();
     return d.scrollWidth<=d.clientWidth&&a.bottom<=b.top&&b.bottom<=innerHeight
    }),'bracket stays above footer '+width)
   }
   // A second tap at exactly the same point must not activate a control behind the dialog.
   const point=await page.evaluate(()=>{
    const b=$('cupClose').getBoundingClientRect(),probe=document.createElement('button');
    probe.id='probe';probe.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:99999';
    probe.onclick=()=>probe.dataset.hit='yes';document.body.appendChild(probe);
    return [b.x+b.width/2,b.y+b.height/2]
   });
   await page.touchscreen.tap(...point);await page.touchscreen.tap(...point);
   assert.deepEqual(await page.evaluate(()=>[$('cupDialog').open,document.activeElement.id,$('start').textContent,scrollY,$('probe').dataset.hit]),[false,'cupOpen','P1を選ぶ',scroll,undefined]);
   await page.waitForTimeout(330);await page.touchscreen.tap(...point);
   assert.equal(await page.locator('#probe').getAttribute('data-hit'),'yes');
   await page.evaluate(()=>{
    $('probe').remove();$('openParty').click();$('ptRule').value='team';$('ptSize').value='4';
    $('ptStart').click();paused=true;match.count=0;match.frame=400;
    match.players.forEach((p,i)=>{p.damage=[136,96,35,151][i];p.lives=[2,3,1,0][i]});
    $('ringPing').hidden=false;$('ringPing').textContent='P1 25ms　P3 30ms'
   });
   await page.waitForSelector('#partyHud strong');
   for(const [width,height] of [[393,745],[844,390],[320,568]]){
    await page.setViewportSize({width,height});
    await page.waitForFunction(()=>($('partyHud').parentNode===$('arena'))===(innerWidth>innerHeight));
    assert.deepEqual(await page.locator('#partyHud strong').allTextContents(),['136%','96%','35%','脱落']);
    assert(await page.evaluate(()=>{
     const a=$('partyHud').getBoundingClientRect(),b=$('ringPing').getBoundingClientRect();
     return (a.bottom<=b.top||a.top>=b.bottom)&&document.querySelectorAll('#partyHud .mine').length===1&&
      [...document.querySelectorAll('#partyHud strong')].every((v,i)=>v.scrollWidth<=v.clientWidth+1&&(i===3||parseFloat(getComputedStyle(v).fontSize)>=22))
    }),'readable HUD '+width)
   }
   assert.deepEqual(errors,[]);await page.close();
   console.log('PASS',edition||'GORO',size,'entrants, bracket, championship, return, double tap and rotated four-player HUD')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
