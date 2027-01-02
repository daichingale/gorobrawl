// Exercise a real result -> character select transition without a focus,
// visibility or contextrestored event. Mimic eviction while the menu is hidden.
const {chromium,webkit}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const gamePage=require('./game-page.cjs');
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  for(const edition of ['arena/','']){
   const page=await browser.newPage({viewport:{width:393,height:770},isMobile:true,hasTouch:true});
   page.setDefaultTimeout(8000);
   const errors=[];
   let blockBase=!edition;
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill(gamePage(edition));
    const file='public'+new URL(r.request().url()).pathname;
    if(blockBase&&file.endsWith('/roster-36-v1.webp'))return r.abort();
    return fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort()
   });
   await page.goto('https://brawl.test/'+edition);
   const tap=s=>page.locator(s).first().tap();
   await tap('#arenaTitleBattle');
   if(edition)await page.waitForFunction(()=>travellerPortrait.base?.naturalWidth>0);
   await page.evaluate(()=>{
    const draw=CanvasRenderingContext2D.prototype.drawImage;
    window.portraitBlits=0;
    CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
     if(img===travellerPortrait.base&&this.canvas.classList.contains('prep-art'))portraitBlits++;
     return draw.call(this,img,...args)
    }
   });
   await tap('#roster [data-slot="0"]');
   await page.waitForFunction(()=>document.querySelector('.duel-side .prep-art'));
   assert.equal(await page.evaluate(()=>portraitBlits>0),!!edition);
   await page.evaluate(()=>{window.firstSlot=document.querySelector('.duel-side .prep-art')});
   const missing=()=>page.evaluate(()=>{
    const hasPixels=cv=>cv&&cv.getContext('2d')?.getImageData(0,0,cv.width,cv.height).data.some((v,i)=>i%4===3&&v);
    const items=[...document.querySelectorAll('#roster .fighter')].filter(b=>b.offsetWidth>0);
    const absent=items.filter(b=>{
     if(!b.querySelector('span').textContent)return true;
     if(b.classList.contains('locked'))return b.classList.contains('illustrated')||
      !getComputedStyle(b,'::before').backgroundImage.includes('data:image/svg')||getComputedStyle(b.querySelector('canvas')).visibility!=='hidden';
     if(b.classList.contains('illustrated')){
      const css=getComputedStyle(b,'::before');
      return !b.readyAtlas?.naturalWidth||css.display==='none'||!css.backgroundImage.includes(b.readyAtlas.src)
     }
     return !hasPixels(b.querySelector('canvas'))
    });
    return {visible:items.length,missing:absent.map(b=>+b.dataset.slot),slots:[...document.querySelectorAll('.duel-side .prep-art')].map(hasPixels)}
   });
   const travellers=await page.evaluate(()=>FIGHTERS.filter(f=>f.banner||f.coast).length);
   assert(travellers>=10,'Includes both coastal fighters');
   assert.equal(await page.locator('#roster .traveller').count(),travellers);
   if(edition)await page.waitForFunction(n=>document.querySelectorAll('#roster .traveller.illustrated').length===n,travellers);
   else assert.equal(await page.locator('#roster .traveller.locked').count(),travellers);
   if(edition){
    await page.waitForFunction(()=>document.querySelectorAll('#roster .base-portrait.illustrated').length===36);
    assert.equal(await page.evaluate(()=>new Set([...document.querySelectorAll('#roster .base-portrait')].map(b=>
     getComputedStyle(b,'::before').backgroundPosition)).size),36)
   }else assert.equal(await page.locator('#roster .base-portrait').count(),0);
   assert.deepEqual((await missing()).missing,[]);
   console.log('first',engine.name(),edition,await missing());
   for(let i=0;i<3;i++){
    await tap('#start');
    await page.waitForFunction(()=>scene==='game'&&match.count<270);
    await page.evaluate(i=>{
     match.count=0;match.frame=200;match.over=true;match.winner=0;match.players[1].lives=0;
     showOverlay(true);
     if(i>0)for(const cv of document.querySelectorAll('#roster canvas,.duel-side canvas'))cv.width=cv.width;
    },i);
    if(i===2)blockBase=false;
    if(await page.isVisible('#finishSkip'))await tap('#finishSkip');
    await tap('#back');
    await page.waitForFunction(()=>scene==='menu'&&!$('menu').hidden);
    if(!blockBase)await page.waitForFunction(()=>document.querySelector('#roster [data-slot="0"]').classList.contains('illustrated'));
    await page.waitForTimeout(150);
    const result=await missing();
    console.log('return',i,result);
    assert(result.visible>=(edition?50:24));assert.deepEqual(result.missing,[]);assert(result.slots.length&&result.slots.every(Boolean));
    const next=i+1;
    await tap('#roster [data-slot="'+next+'"]');
    assert.equal(await page.evaluate(()=>duelChoices()[0]),next);
    assert.equal(await page.evaluate(()=>document.querySelector('.duel-side .prep-art').portraitId),next)
   }
   assert(await page.evaluate(()=>firstSlot===document.querySelector('.duel-side .prep-art')));
   assert.deepEqual(errors,[]);await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
