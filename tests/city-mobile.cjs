const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu']});
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({path:'public/arena/index.html',contentType:'text/html; charset=utf-8'}):r.abort());
  await page.goto('https://localhost/arena/');
  await page.evaluate(()=>{
   window.__cityMessages=[];
   roomSocket={readyState:1,send:s=>window.__cityMessages.push(JSON.parse(s))};
   onlineId='city-self';onlineSeat=-1;scene='lobby';
   roomState={code:'CITYTEST123456',running:false,hostId:'city-self',queue:[],seats:[null,null],members:[
    {id:'city-self',label:'団長',zone:'watch',x:.5,y:.65,avatar:0,fighter:0,seat:-1,title:''},
    {id:'city-guest',label:'旅人A',zone:'lounge',x:.68,y:.52,avatar:1,fighter:1,seat:-1,title:''}
   ],multi:false,team:false,rotation:'loser',stage:0,gimmicks:true,stocks:3,seconds:300};
   $('menu').hidden=true;$('arenaTitle').hidden=true;$('onlineLobby').hidden=false;$('onlineEntry').hidden=true;$('roomPanel').hidden=false;
   renderRoom();
  });
  await page.locator('#cityOpen').tap();
  await page.locator('#cityDistrict').waitFor({state:'visible'});
  assert.equal(await page.locator('#cityCanvas').count(),1);
  assert.equal(await page.locator('#cityMinimap').count(),1);
  assert.equal(await page.locator('#roomPanel').getAttribute('data-city'),'true');
  await page.locator('[data-city-dir=\".08,0\"]').tap();
  await page.waitForTimeout(180);
  const movement=await page.evaluate(()=>({x:roomState.members.find(p=>p.id===onlineId).x,messages:window.__cityMessages}));
  assert(movement.x>.5);
  assert(movement.messages.some(m=>m.type==='zone'&&m.zone==='lounge'));
  assert(movement.messages.some(m=>m.type==='lobbyMove'));
  const dimensions=await page.locator('#cityMap').evaluate(e=>({w:e.clientWidth,h:e.clientHeight,scroll:e.scrollWidth,canvas:e.querySelector('canvas').width}));
  assert(dimensions.w>0&&dimensions.h>0&&dimensions.scroll<=dimensions.w+1&&dimensions.canvas>=320);
  await page.locator('#cityClose').tap();
  assert.equal(await page.locator('#cityDistrict').isHidden(),true);
  assert.equal(await page.locator('#roomPanel').getAttribute('data-city'),'false');
  console.log('PASS city preview movement, shared actors, close and mobile bounds',JSON.stringify(movement));
  await page.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
