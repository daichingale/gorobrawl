const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:393,height:745}});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await page.route('**/*',r=>{
   if(r.request().isNavigationRequest())return r.fulfill(require('./game-page.cjs')('arena/'));
   const path='public'+new URL(r.request().url()).pathname.replace('/brawl/media/','/');
   return fs.existsSync(path)&&fs.statSync(path).isFile()?r.fulfill({path,headers:{'access-control-allow-origin':'*'}}):r.abort()
  });
  await page.goto('https://game.test/arena/');
  const tap=s=>page.locator(s).tap();
  await tap('#arenaTitleStory');await tap('#expHeroPick');
  const grid='#arenaOnlinePickerGrid ';
  await page.waitForFunction(()=>document.querySelectorAll('#arenaOnlinePickerGrid .illustrated').length===16);
  for(let i=42;i<52;i++){
   const card=page.locator(grid+'[data-fighter="'+i+'"]');
   assert((await card.evaluate(b=>getComputedStyle(b,'::before').backgroundImage)).includes(i>=50?'coast-pair':'banner-eight'));
  }
  await tap(grid+'[data-fighter="51"]');
  assert.equal(await page.inputValue('#expHero'),'51');
  await page.reload();await tap('#stOpen');
  const captions=await page.locator('#stList small').allTextContents();
  assert(captions.length>80&&captions.every(s=>/^BPM (—|\d+(\.\d+)?) · /.test(s)));
  assert(captions.every(s=>s.split('BPM').length===2));
  await tap('#stTabs [data-group=stage]');
  const total=await page.locator('#stStage option').count();
  assert.equal(total,16);
  for(let i=0;i<total-1;i++){
   await page.selectOption('#stStage',String(i));
   const codes=await page.locator('#stList i').allTextContents();
   assert(codes.length&&codes.every(x=>x==='S'+String(i+1).padStart(2,'0')),String(i));
  }
  await tap('#stClear');
  assert(await page.isHidden('#stStage'));
  assert.equal(await page.locator('#stList small').count(),captions.length);
  assert.deepEqual(errors,[]);
  console.log('PASS story portraits, 15 stage filters, BPM metadata',captions.filter(x=>!x.includes('—')).length,'of',captions.length)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
