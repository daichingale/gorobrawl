// Run after building all editions. Check the live hit targets even when the
// decorative animations are held open, and sample the real KO replay.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const engine=process.env.WEBKIT?webkit:chromium;
(async()=>{
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  for(const edition of ['arena/','']){
   const page=await browser.newPage({viewport:{width:390,height:745},hasTouch:true,isMobile:true});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
   await page.route('**/*',r=>r.request().isNavigationRequest()
    ?r.fulfill({path:(process.env.BRAWL_PUBLIC||'public')+'/'+edition+'index.html',contentType:'text/html; charset=utf-8'}):r.abort());
   await page.goto('https://brawl.test/'+edition);
   const tap=s=>page.locator(s).first().tap();
   await page.evaluate(()=>{
    muted=true;
    window.rims=[];
    new MutationObserver(records=>{
     for(const r of records)for(const el of r.addedNodes)if(el.className==='dismiss-rim'){
      rims.push(getComputedStyle(el).pointerEvents);el.getAnimations().forEach(a=>a.pause())
     }
    }).observe(document.body,{childList:true})
   });
   await tap('#arenaTitleProfile');await tap('#profileClose');
   assert.deepEqual(await page.evaluate(()=>rims),['none']);
   await tap('#arenaTitleBattle');await tap('.edit-match');await tap('.edit-match');
   assert.equal(await page.evaluate(()=>getComputedStyle($('roster'),'::after').animationDirection),'reverse');
   await tap('#arenaTitleHome');
   assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('.title-heading')).animationName),'emblemReturn');
   await tap('#stOpen');await page.keyboard.press('Escape');
   await page.waitForFunction(()=>rims.length===2);
   await tap('#arenaTitleBattle');
   assert.equal(await page.evaluate(()=>getComputedStyle($('roster'),'::after').animationDirection),'normal');
   await tap('#roster [data-slot="0"]');
   await tap('#start');
   assert(await page.evaluate(()=>{
    paused=true;
    const m=match,clock=m.left;
    for(const count of [270,258,258,222,183,180,60,0]){
     m.count=count;draw(m,c,true)
    }
    return m.frame===0&&m.left===clock&&m.players.length===2
   }));
   await page.evaluate(()=>{
    const m=match=newMatch({mode:'cpu',arena:true,p1:37,p2:38,stage:0,stocks:3,gimmicks:false,seed:123});m.count=0;m.frame=200;m.left=1800;
    const [a,p]=m.players;a.inv=p.inv=0;p.lives=1;p.dead=0;p.damage=195;
    a.x=460;p.x=515;a.y=p.y=300;
    applyHit(m,a,p,{kind:'heavy',dir:'side',face:1,dmg:28,k:16,growth:.12,angle:-.35},{x:p.x,y:p.y-25});
    for(let i=0;i<90&&!m.over;i++){
     if(i%2===0)draw(m,c,true);
     step(m,[blank(),blank()])
    }
    if(!m.over)throw Error('Expected a finishing hit');
    showOverlay(true)
   });
   await tap('#finishSkip');
   assert(await page.evaluate(()=>{
    const layer=$('overlay'),effects=layer.getAnimations({subtree:true});
    effects.forEach(a=>a.pause());
    return !$('lastBurst')&&!$('arena').classList.contains('finishing')&&effects.some(a=>a.animationName==='championIn')
   }));
   await tap('#rematch');
   assert(await page.evaluate(()=>!match.over&&match.count>0&&!$('overlay').classList.contains('show')));
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.evaluate(()=>{
    match.over=true;match.winner=0;match.players[1].lives=0;match.reason='タイムアップ';showOverlay(true)
   });
   assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#victoryArt canvas')).animationName),'none');
   await tap('#back');
   await tap('#arenaTitleHome');await tap('#arenaTitleProfile');await tap('#profileClose');
   assert.equal(await page.evaluate(()=>rims.length),2);
   assert.deepEqual(errors,[]);
   console.log('PASS',engine.name(),edition||'GORO','return, close, VS clock, skip, rematch and reduced motion');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
