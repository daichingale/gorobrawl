// Run against a built edition. Simulate discarded canvases, a lost callback
// and a reset audio session independently of the host's ringer and speakers.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const root=process.env.BRAWL_PUBLIC||'public';
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  for(const edition of ['arena/','']){
   const page=await browser.newPage({viewport:{width:393,height:770},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6000);
   await page.addInitScript(()=>{
    const session=Object.assign(new EventTarget(),{type:'auto',state:'active'});
    Object.defineProperty(navigator,'audioSession',{value:session});
    const make=window.Audio;
    window.players=[];
    window.Audio=function(...args){const a=new make(...args);players.push(a);return a};
    window.audible=()=>players.filter(a=>a.loop&&!a.paused);
    const raf=requestAnimationFrame;
    window.requestAnimationFrame=fn=>raf(t=>{if(!window.drop)fn(t)});
    window.sleepTab=()=>{
     Object.defineProperty(document,'hidden',{configurable:true,value:true});
     document.dispatchEvent(new Event('visibilitychange'));
     window.dispatchEvent(new Event('pagehide'));session.type='auto'
    };
    window.wakeTab=()=>{
     delete document.hidden;
     document.dispatchEvent(new Event('visibilitychange'));
     window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
     window.dispatchEvent(new Event('focus'))
    };
    window.hasPortraitPixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data.some((v,i)=>i%4===3&&v);
   });
   await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill({path:root+'/'+edition+'index.html',contentType:'text/html; charset=utf-8'});
    const f='public'+new URL(r.request().url()).pathname;
    return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()
   });
   await page.goto('https://brawl.test/'+edition);
   const tap=s=>page.locator(s).first().tap();
   const output=v=>tap('#arenaTitle .outputMode [value='+v+']');
   const playing=()=>page.waitForFunction(()=>audible().length===1&&audible()[0].currentTime>0);
   assert.equal(await page.evaluate(()=>navigator.audioSession.type),'ambient');
   await output('on');await playing();
   await page.evaluate(()=>{audible()[0].pause();syncMenuAudio()});
   await playing();
   await page.evaluate(async()=>{sleepTab();await sound.suspend()});
   assert.equal(await page.evaluate(()=>audible().length),0);
   await page.evaluate(()=>wakeTab());
   assert.equal(await page.evaluate(()=>navigator.audioSession.type),'playback');
   await playing();
   await output('off');await page.evaluate(()=>{sleepTab();wakeTab()});
   assert.deepEqual(await page.evaluate(()=>[muted,audible().length]),[true,0]);
   await output('on');await tap('#arenaTitleBattle');
   const id=edition?37:0;
   await tap('#roster [data-slot="'+id+'"]');
   await page.waitForFunction(()=>document.querySelector('.duel-side .prep-art'));
   const restored=()=>page.waitForFunction(id=>{
    const tile=document.querySelector('#roster [data-slot="'+id+'"]');
    const side=document.querySelector('.duel-side .choice-trigger');
    const art=tile.classList.contains('illustrated')?
     tile.readyAtlas?.naturalWidth&&getComputedStyle(tile,'::before').backgroundImage!=='none':
     hasPortraitPixels(tile.querySelector('canvas'));
    return tile.querySelector('span').textContent&&art&&
     hasPortraitPixels(side.querySelector('canvas'))&&getComputedStyle(side,'::before').backgroundImage.includes('svg')
   },id);
   await restored();
   await page.evaluate(()=>{
    sleepTab();
    for(const cv of document.querySelectorAll('#roster canvas,.duel-side canvas'))cv.width=cv.width;
    for(const label of document.querySelectorAll('#roster .fighter span'))label.textContent='';
    wakeTab()
   });
   await restored();
   assert.equal(await page.evaluate(()=>[...document.querySelectorAll('#roster .fighter:not(.locked) span')].every(s=>s.textContent&&s.offsetHeight>0)),true);
   await tap('#start');
   await page.waitForFunction(()=>scene==='game'&&battleMusic&&!battleMusic.paused);
   await page.evaluate(()=>{battleMusic.pause();navigator.audioSession.type='auto';navigator.audioSession.dispatchEvent(new Event('statechange'))});
   await page.waitForFunction(()=>!battleMusic.paused&&navigator.audioSession.type==='playback');
   if(await page.isVisible('#arenaOptionsToggle'))await tap('#arenaOptionsToggle');
   await tap('#bgm');
   assert.deepEqual(await page.evaluate(()=>[musicEnabled,battleMusic.paused]),[false,true]);
   await tap('#bgm');
   await page.waitForFunction(()=>musicEnabled&&!battleMusic.paused);
   await page.evaluate(()=>{window.drop=true});
   await page.waitForTimeout(900);
   await page.evaluate(()=>{window.drop=false;window.oldStamp=last;window.dispatchEvent(new Event('pointerdown'))});
   await page.waitForFunction(()=>last>window.oldStamp);
   // No native frame even after a restore. A timer must bridge the gap
   // and stop again when frame callbacks are delivered.
   await page.evaluate(()=>{window.drop=true;sleepTab();wakeTab();window.pausedFrame=match.frame;window.savedStamp=last});
   await page.waitForFunction(()=>last>window.savedStamp,null,{polling:50});
   await page.evaluate(()=>{window.drop=false;window.savedStamp=last});
   await page.waitForFunction(()=>last>window.savedStamp);
   await page.evaluate(()=>{window.sleepTab();window.wakeTab()});
   await page.waitForTimeout(180);
   assert.deepEqual(await page.evaluate(()=>[paused,match.frame===window.pausedFrame,battleMusic.paused]),[true,true,true]);
   assert.deepEqual(errors,[]);
   console.log('PASS',engine.name(),edition||'goro','music, interrupted tab, stale frame, portraits, labels, crests, pause');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
