const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const gamePage=require('./game-page.cjs');
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:393,height:680}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(gamePage('arena/')):r.abort());
  await page.goto('https://game.test/arena/');
  const tap=s=>page.locator(s).first().tap({timeout:5500});
  const pick=i=>tap('#roster [data-slot="'+i+'"]');
  const state=()=>page.evaluate(()=>[duelChoices()[0],$('start').disabled,Math.round($('difficulty').parentElement.getBoundingClientRect().top+scrollY)]);
  await tap('#arenaTitleBattle');
  await page.waitForTimeout(400);
  await page.evaluate(()=>scrollTo(0,155));
  if(engine===chromium){
   const cdp=await page.context().newCDPSession(page);
   const finger=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:110,y}]:[]});
   await finger('touchStart',450);
   for(let y=440;y>=250;y-=10)await finger('touchMove',y);
   await finger('touchEnd');
   await page.waitForFunction(()=>scrollY>220);
   await page.waitForTimeout(500);
   assert.equal((await state())[0],null);
   await page.evaluate(()=>scrollTo(0,380));
   // Scroll content under a stationary finger. Releasing must not select.
   await finger('touchStart',300);
   await page.evaluate(()=>scrollBy(0,14));
   await finger('touchEnd');
   assert.equal((await state())[0],null)
  }
  await page.evaluate(()=>scrollTo(0,380));
  const [,disabled,y]=await state();assert(disabled);
  await pick(45);
  const selected=await state();
  console.log(engine.name(),'layout shift',selected[2]-y,'px');
  assert.deepEqual(selected,[45,false,y]);
  await pick(45);assert.deepEqual(await state(),[null,true,y]);
  // Simulate a browser dropping the compatibility click following a pan.
  await page.evaluate(()=>document.addEventListener('click',e=>{
   if(e.isTrusted&&e.target.closest('#roster'))e.stopImmediatePropagation()
  },true));
  await pick(42);assert.deepEqual(await state(),[42,false,y]);
  await pick(42);assert.deepEqual(await state(),[null,true,y]);
  await tap('#roster .random-slot');assert.deepEqual(await state(),[-1,false,y]);
  await tap('#start');
  await page.waitForFunction(()=>scene==='game'&&match.count<265,null,{timeout:7000});
  assert.deepEqual(errors,[]);
  console.log('PASS',engine.name(),'scroll, single tap, deselect, random and VS')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
