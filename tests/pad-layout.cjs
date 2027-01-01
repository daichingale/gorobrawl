const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu']});
 try{
 for(const edition of ['', 'arena/', 'ness/']){
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:844,height:390}});
  const errors=[];
  page.setDefaultTimeout(3500);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({path:'public/'+edition+'index.html',contentType:'text/html; charset=utf-8'}):r.abort());
  await page.goto('https://localhost/'+edition);
  const open=async()=>{
   await page.evaluate(()=>{$('arenaTitleProfile').click();document.querySelector('#profileNav button:last-child')?.click()});
   await page.locator('#padPref').tap()
  };
  await open();
  for(const n of [2,3,4]){
   await page.locator('[data-preset="'+n+'"]').tap();
   const overlapping=await page.evaluate(()=>{
    const rects=[...$('padField').children].map(b=>b.getBoundingClientRect());
    return rects.some((a,i)=>rects.slice(i+1).some(b=>Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2)<(a.width+b.width)/2-1))
   });assert(!overlapping)
  }
  const button=page.locator('#padField [data-key=attack]');
  const a=await button.boundingBox();
  await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();
  await page.mouse.move(a.x+a.width/2-12,a.y+a.height/2,{steps:5});await page.mouse.up();
  await page.locator('#padScale').fill('120');
  if(process.env.PAD_SHOT&&!edition)await page.screenshot({path:process.env.PAD_SHOT+'editor.png'});
  await page.locator('#padSave').tap();
  await page.reload();
  await page.locator('#arenaTitleBattle').tap();
  await page.locator('#roster [data-slot="0"]').tap();
  await page.locator('#quickStart').tap();
  await page.waitForFunction(()=>scene==='game'&&match?.count<270);
  await page.waitForTimeout(250);
  const check=await page.evaluate(()=>{
   const b=document.querySelector('#touchButtons [data-act=attack]'),r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   return [x,y,r.width,document.elementFromPoint(x,y)?.dataset.act,JSON.parse(localStorage.getItem('brawl.touch.v1')).wide.attack]
  });
  console.log(edition||'goro',check);
  if(process.env.PAD_SHOT&&!edition)await page.screenshot({path:process.env.PAD_SHOT+'game.png'});
  assert(Math.abs(check[0]-8.44*check[4][0])<1);assert(check[4][0]<86);assert.equal(check[2],75);assert.equal(check[3],'attack');
  await page.touchscreen.tap(check[0],check[1]);assert.deepEqual(errors,[]);
  await page.reload();await page.setViewportSize({width:390,height:844});
  await open();await page.locator('[data-preset="3"]').tap();await page.locator('#padSave').tap();
  assert.deepEqual(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('brawl.touch.v1'))).sort()),['tall','wide']);
  await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
