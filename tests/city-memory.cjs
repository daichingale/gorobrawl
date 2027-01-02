const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu']});
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  await page.addInitScript(()=>{
   window.cityImages=[];
   window.Image=class extends Image{constructor(...args){super(...args);cityImages.push(new WeakRef(this))}}
  });
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(require('./game-page.cjs')('arena/')):
   process.env.CITY_ART&&r.request().url().includes('asteria-')?r.fulfill({path:'public'+new URL(r.request().url()).pathname}):r.abort());
  await page.goto('https://localhost/arena/');
  await page.evaluate(()=>{
   window.__cityMessages=[];roomSocket={readyState:1,send:s=>window.__cityMessages.push(JSON.parse(s))};
   onlineId='city-self';onlineSeat=-1;scene='lobby';
   roomState={code:'CITYMEMORY1234',running:false,hostId:'city-self',queue:[],seats:[null,null],members:[{id:'city-self',label:'団長',zone:'watch',x:.5,y:.65,avatar:0,fighter:0,seat:-1,title:''},{id:'city-guest',label:'旅人A',zone:'lounge',x:.68,y:.52,avatar:1,fighter:1,seat:-1,title:''}],multi:false,team:false,rotation:'loser',stage:0,gimmicks:true,stocks:3,seconds:300};
   $('menu').hidden=true;$('arenaTitle').hidden=true;$('onlineLobby').hidden=false;$('onlineEntry').hidden=true;$('roomPanel').hidden=false;renderRoom();
  });
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('HeapProfiler.collectGarbage');const before=await cdp.send('Runtime.getHeapUsage');const canvasBefore=await page.locator('canvas').count();
  for(let i=0;i<20;i++){await page.locator('#cityOpen').tap();await page.locator('#cityCanvas').waitFor({state:'visible'});await page.locator('[data-city-dir=".08,0"]').tap();await page.locator('#cityClose').tap()}
  await page.waitForTimeout(120);await cdp.send('HeapProfiler.collectGarbage');await cdp.send('HeapProfiler.collectGarbage');const after=await cdp.send('Runtime.getHeapUsage');
  const retained=await page.evaluate(()=>({canvases:document.querySelectorAll('canvas').length,dialogs:document.querySelectorAll('dialog[open]').length,cityOpen:!$('cityDistrict').hidden,canvas:[$('cityCanvas').width,$('cityCanvas').height]}));
  assert.equal(retained.dialogs,0);assert.equal(retained.cityOpen,false);assert.equal(retained.canvases,canvasBefore);assert.deepEqual(retained.canvas,[1,1]);
  const images=await page.evaluate(()=>cityImages.filter(ref=>ref.deref()?.src.includes('asteria-')).length);
  assert.equal(images,0);
  console.log('PASS city 20 visits heap KiB',Math.round(before.usedSize/1024),Math.round(after.usedSize/1024),'deltaKiB',Math.round((after.usedSize-before.usedSize)/1024),'Canvas',JSON.stringify(retained));
  await page.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
