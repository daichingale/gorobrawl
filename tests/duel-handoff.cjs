// Run after the edition build. Alternate rematches and fresh selection,
// with a real obstruction during the third start and a lost draw request.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const gamePage=require('./game-page.cjs');
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  for(const edition of ['arena/','']){
   const page=await browser.newPage({viewport:{width:393,height:770},isMobile:true,hasTouch:true});
   page.setDefaultTimeout(7000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill(gamePage(edition));
    const file='public'+new URL(r.request().url()).pathname;
    return fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort()
   });
   await page.goto('https://brawl.test/'+edition);
   const tap=s=>page.locator(s).first().tap();
   await tap('#arenaTitle .outputMode [value=on]');
   await tap('#arenaTitleBattle');
   await tap('#roster .random-slot');
   await page.evaluate(()=>{
    const fill=c.fillText,draw=c.drawImage;
    window.portraits=new Set();
    c.drawImage=function(image,...args){
     if(image.width===600&&image.height===460)portraits.add(image);
     return draw.call(this,image,...args)
    };
    c.fillText=function(text,...args){
     if(text==='VS'&&window.vsAt===null){
      window.vsAt=[match.count,match.frame,!!battleMusic];
      window.initialPortraitCount=portraits.size
     }
     return fill.call(this,text,...args)
    };
    window.coverBoard=()=>{
     const panel=document.createElement('div');
     panel.id='oldView';
     panel.style.cssText='position:fixed;inset:0;background:black;z-index:2147483647';
     document.body.append(panel)
    };
   });
   for(let i=0;i<6;i++){
    if(i&&i%2===0)await tap('#back');
    if(i===3)await page.setViewportSize({width:844,height:390});
    const action=i%2?'#rematch':'#start';
    await page.evaluate(({action,i})=>{
     window.vsAt=null;
     if(i===2)document.querySelector(action).addEventListener('click',coverBoard,{once:true});
     if(i===4)document.querySelector(action).addEventListener('click',()=>{
      // Only the recovery timer is available until the browser resumes.
      const request=window.requestAnimationFrame;
      window.requestAnimationFrame=()=>0;pageFrames.restore();
      window.releaseFrames=()=>{window.requestAnimationFrame=request;pageFrames.restore()}
     },{once:true});
    },{action,i});
    await tap(action);
    if(i===2||i===4){
     await page.waitForTimeout(450);
     assert.deepEqual(await page.evaluate(()=>{
      syncBattleMusic(true);
      return [scene,match.count,match.frame,!!battleMusic,window.vsAt]
     }),['game',270,0,false,null]);
     await page.evaluate(()=>{if($('oldView'))$('oldView').remove();else window.releaseFrames()})
    }
    await page.waitForFunction(()=>!match.over&&match.count<270&&battleMusic&&!battleMusic.paused);
    assert.deepEqual(await page.evaluate(()=>[window.vsAt,$('menu').hidden,$('overlay').classList.contains('show'),
     !!$('lastBurst'),$('arena').classList.contains('finishing'),!!document.querySelector('dialog[open]')]),
     [[270,0,false],true,false,false,false,false]);
    if(i===0)assert.equal(await page.evaluate(()=>window.initialPortraitCount),0,'first VS paint must not allocate portraits');
    // Exercise a complete countdown on the previously problematic third start.
    if(i===2){
     await page.waitForFunction(()=>!match.count&&match.frame>0,null,{timeout:16000});
     assert(await page.evaluate(()=>portraits.size===2&&[...portraits].every(image=>image.width===0)),
      'VS canvas buffers must be released before the fight')
    }
    await page.evaluate(()=>{
     const m=match;m.count=0;m.frame=200;m.left=1800;
     const [a,p]=m.players;a.inv=p.inv=0;p.lives=1;p.dead=0;p.damage=195;
     a.x=460;p.x=515;a.y=p.y=300;
     applyHit(m,a,p,{kind:'heavy',dir:'side',face:1,dmg:28,k:16,growth:.12,angle:-.35},{x:p.x,y:p.y-25});
     for(let j=0;j<90&&!m.over;j++){
      if(!(j%2))draw(m,c,true);
      step(m,[blank(),blank()])
     }
     if(!m.over){m.over=true;m.winner=0;p.lives=0}
     showOverlay(true)
    });
    if(i!==1&&await page.isVisible('#finishSkip'))await tap('#finishSkip')
   }
   await tap('#back');
   assert.equal(await page.evaluate(()=>portraits.size),2);
   assert(await page.evaluate(()=>[...portraits].every(image=>image.width===0)),'VS buffers held in menu');
   // Exiting during layout must invalidate the pending start and its watchdog.
   await page.evaluate(()=>{
    $('start').click();coverBoard();$('exit').click();$('oldView').remove();if($('battleExitGuard').open)$('battleExitQuit').click()
   });
   await page.waitForTimeout(200);
   assert.deepEqual(await page.evaluate(()=>[scene,$('menu').hidden,!!battleMusic&&!battleMusic.paused]),['menu',false,false]);
   // A view that never exposes the field must fail closed, and the
   // following attempt must still work without a tab switch.
   await page.evaluate(()=>{$('start').click();coverBoard()});
   await page.waitForFunction(()=>scene==='menu'&&!$('startupError').hidden);
   assert.equal(await page.evaluate(()=>{
    $('oldView').remove();return !battleMusic&&match.count===270&&match.frame===0
   }),true);
   await tap('#start');
   await page.waitForFunction(()=>scene==='game'&&match.count<270&&battleMusic&&!battleMusic.paused);
   assert.deepEqual(errors,[]);
   console.log('PASS',engine.name(),edition||'goro','6 rounds, blocked view, timer-only recovery, VS before BGM, cancel, timeout, retry and reuse');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
