const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu']});
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(require('./game-page.cjs')('arena/')):
   /asteria-|town-walk/.test(r.request().url())?r.fulfill({path:'public'+new URL(r.request().url()).pathname}):r.abort());
  await page.goto('https://localhost/arena/');
  await page.locator('#arenaTitleOnline').tap();
  for(const width of [320,390,768]){
   await page.setViewportSize({width,height:844});
   await page.waitForTimeout(300);
   const close=await page.locator('#onlineExit').boundingBox(),town=await page.locator('#cityOpen').boundingBox();
   assert(close.x+close.width<=width&&close.y<=town.y+5);
   if(process.env.SHOT)await page.screenshot({path:'/tmp/head'+width+'.png'});
  }
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{
   window.__townFrames=[];
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
    if(img.src?.endsWith('town-walk.webp'))window.__townFrames.push([this.canvas.id,args[0],args[1]]);
    return draw.call(this,img,...args)
   };
   window.__cityMessages=[];
   roomSocket={readyState:1,send:s=>window.__cityMessages.push(JSON.parse(s))};
   onlineId='city-self';onlineSeat=-1;scene='lobby';
   roomState={code:'CITYTEST123456',running:false,hostId:'city-self',queue:[],seats:[null,null],members:[
    {id:'city-self',label:'団長',zone:'watch',x:.5,y:.65,avatar:50,fighter:50,seat:-1,title:''},
    {id:'city-guest',label:'旅人A',zone:'lounge',x:.68,y:.52,avatar:51,fighter:51,seat:-1,title:''}
   ],multi:false,team:false,rotation:'loser',stage:0,gimmicks:true,stocks:3,seconds:300};
   $('menu').hidden=true;$('arenaTitle').hidden=true;$('onlineLobby').hidden=false;$('onlineEntry').hidden=true;$('roomPanel').hidden=false;
   renderRoom();
  });
  await page.locator('#cityOpen').tap();
  await page.locator('#cityDistrict').waitFor({state:'visible'});
  assert.equal(await page.locator('#cityCanvas').count(),1);
  assert.equal(await page.locator('#cityMinimap').count(),1);
  assert.equal(await page.locator('#roomPanel').getAttribute('data-city'),'true');
  await page.waitForTimeout(400);
  await page.waitForFunction(()=>__townFrames.some(([id,x,y])=>id==='cityCanvas'&&!x&&y===8*96));
  assert(await page.evaluate(()=>__townFrames.some(([,x,y])=>!x&&y===9*96)));
  if(process.env.SHOT)await page.screenshot({path:'/tmp/asteria.png'});
  await page.keyboard.press('g');
  assert.match(await page.locator('#cityNPC').textContent(),/泉守/);
  await page.locator('#cityDismiss').tap();
  const s=await page.locator('#cityStick').boundingBox(),j=await page.locator('#cityJump').boundingBox();
  const session=await page.context().newCDPSession(page);
  const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
  const right={x:s.x+s.width-4,y:s.y+s.height/2,id:1};
  const leap={x:j.x+30,y:j.y+30,id:2};
  await touch('touchStart',right);
  await page.waitForTimeout(80);
  await touch('touchStart',right,leap);
  await page.waitForTimeout(340);
  await touch('touchEnd');
  await page.waitForTimeout(520);
  const moves=await page.evaluate(()=>__cityMessages.filter(m=>m.action==='move'));
  assert(moves.some(m=>m.z>0&&m.x>.5));
  assert.equal(moves.at(-1).z,0);
  assert(await page.evaluate(()=>__townFrames.some(([id,x,y])=>id==='cityCanvas'&&x>0&&y===8*96)));
  const movement=await page.evaluate(()=>({x:roomState.members.find(p=>p.id===onlineId).x,messages:window.__cityMessages}));
  assert.equal(movement.x,.5);
  assert(movement.messages.some(m=>m.type==='zone'&&m.zone==='lounge'));
  assert(movement.messages.some(m=>m.type==='city'&&m.action==='enter'));
  assert(movement.messages.some(m=>m.type==='city'&&m.action==='move'&&m.x>.5));
  assert(!movement.messages.some(m=>m.type==='lobbyMove'));
  const dimensions=await page.locator('#cityMap').evaluate(e=>({w:e.clientWidth,h:e.clientHeight,scroll:e.scrollWidth,canvas:e.querySelector('canvas').width}));
  assert(dimensions.w>0&&dimensions.h>0&&dimensions.scroll<=dimensions.w+1&&dimensions.canvas>=320);
  await page.locator('#cityRoutes button').nth(4).tap();
  await page.locator('#cityTalk').waitFor({state:'visible'});
  await page.waitForTimeout(300);
  if(process.env.SHOT)await page.screenshot({path:'/tmp/forge.png'});
  await page.locator('#cityDismiss').tap();
  assert.equal(await page.locator('#cityAct').textContent(),'入る');
  await page.locator('#cityAct').tap();
  await page.getByText('装飾を購入・装着').tap();
  assert.equal(await page.locator('#atelierList button').count(),108);
  await page.locator('#atelierClose').tap();
  await page.locator('#cityRoutes button').nth(3).tap();
  await page.getByText('注文を覚える').tap();
  const order=(await page.locator('#cityLine').textContent()).split('\n')[1].split('　·　');
  assert.equal(order.length,5);
  await page.getByText('覚えた').tap();
  for(const name of order)await page.getByRole('button',{name,exact:true}).tap();
  assert.match(await page.locator('#cityLine').textContent(),/薄明/);
  await page.getByText('街に戻る').tap();
  await page.evaluate(()=>{
   window.pad={connected:true,buttons:[{},{},{pressed:false}],axes:[0,0]};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
   window.dispatchEvent(new Event('gamepadconnected'))
  });
  await page.waitForTimeout(90);
  await page.evaluate(()=>pad.buttons[2].pressed=true);
  await page.locator('#cityTalk').waitFor({state:'visible'});
  await page.evaluate(()=>pad.buttons[2].pressed=false);
  await page.locator('#cityDismiss').tap();
  await page.evaluate(()=>{pad.axes=[-.8,.55];pad.buttons[0].pressed=true});
  await page.waitForTimeout(390);
  await page.evaluate(()=>{pad.axes=[0,0];pad.buttons[0].pressed=false});
  await page.waitForTimeout(600);
  assert(await page.evaluate(()=>__cityMessages.some(m=>m.action==='move'&&m.x<.17&&m.z>0)));
  await page.keyboard.down('ArrowLeft');
  await page.keyboard.press('Space');
  await page.waitForTimeout(800);
  await page.keyboard.up('ArrowLeft');
  await page.waitForTimeout(300);
  const last=await page.evaluate(()=>__cityMessages.filter(m=>m.action==='move').at(-1));
  assert.equal(last.x,.06);assert.equal(last.z,0);
  assert.equal(await page.locator('#cityDistrict').isVisible(),true);
  await page.locator('#cityRoutes button').nth(1).tap();
  await page.getByText('騎士団を開く').tap();
  await page.locator('#guildClose').tap();
  await page.setViewportSize({width:844,height:390});
  await page.waitForTimeout(250);
  if(process.env.SHOT)await page.screenshot({path:'/tmp/land.png'});
  await page.locator('#cityClose').tap();
  assert.deepEqual(errors,[]);
  assert.equal(await page.locator('#cityDistrict').isHidden(),true);
  assert.equal(await page.locator('#roomPanel').getAttribute('data-city'),'false');
  // Resume under the first star, land on it, then walk off without losing a seat.
  await page.locator('#cityOpen').tap();
  await page.evaluate(()=>{
   __cityMessages.length=0;
   cityClient.receive({peers:[[onlineId,.39,.79,0,0]]})
  });
  // An input can arrive after the browser has stamped the next RAF.
  // Simulate a first tick clamped to zero elapsed time.
  await page.evaluate(()=>{
   const now=performance.now.bind(performance);
   performance.now=()=>now()+100;
   try{$('cityJump').click()}finally{delete performance.now}
  });
  await page.waitForFunction(()=>__cityMessages.filter(m=>m.action==='move').at(-1)?.z===26);
  await page.waitForTimeout(320);
  assert.equal(await page.evaluate(()=>__cityMessages.filter(m=>m.action==='move').at(-1).z),26);
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(580);
  await page.keyboard.up('ArrowDown');
  await page.waitForFunction(()=>__cityMessages.filter(m=>m.action==='move').at(-1)?.z===0);
  assert.equal(await page.evaluate(()=>roomState.running),false);
  await page.locator('#cityClose').tap();
  assert.deepEqual(errors,[]);
  console.log('PASS city movement, keyboard, touch, pad, inn reward, guild, workshop, close and mobile bounds',JSON.stringify(movement));
  await page.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
