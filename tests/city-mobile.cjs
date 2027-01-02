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
  // The jump finger can remain down after the stick finger is released.
  await touch('touchStart',right);
  await touch('touchStart',right,leap);
  await touch('touchEnd',leap);
  assert.notEqual(await page.locator('#cityStick i').evaluate(el=>el.style.transform),'');
  await touch('touchStart',right,leap);
  await touch('touchEnd',right);
  const knob=()=>page.locator('#cityStick i').evaluate(el=>el.style.transform);
  assert.equal(await knob(),'');
  await touch('touchEnd');
  await touch('touchStart',right);
  await touch('touchMove',{...right,x:s.x+s.width+75});
  await touch('touchCancel');
  assert.equal(await knob(),'');
  await page.evaluate(()=>{
   const el=$('cityStick'),box=el.getBoundingClientRect();
   const down=()=>el.dispatchEvent(new PointerEvent('pointerdown',{pointerId:81,clientX:box.right,clientY:box.top+45,isPrimary:true}));
   for(const type of ['pointerup','pointercancel','lostpointercapture','visibilitychange','blur','pagehide']){
    down();
    if(!el.firstElementChild.style.transform)throw Error('input was not acquired');
    const target=['blur','pagehide'].includes(type)?window:document;
    target.dispatchEvent(new PointerEvent(type,{pointerId:81}));
    if(el.firstElementChild.style.transform)throw Error('input retained after '+type)
   }
  });
  await page.waitForTimeout(1000);
  const stopped=await page.evaluate(()=>__cityMessages.length);
  await page.waitForTimeout(370);
  assert.equal(await page.evaluate(()=>__cityMessages.length),stopped);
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
  assert(last.x>.13&&last.x<.17);assert.equal(last.z,0);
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
  const lastMove=()=>page.evaluate(()=>__cityMessages.filter(m=>m.action==='move').at(-1));
  // Neither walking nor jumping north can enter the fountain.
  await page.locator('#cityOpen').tap();
  await page.keyboard.down('ArrowUp');
  await page.keyboard.press('Space');
  await page.waitForTimeout(1000);
  await page.keyboard.up('ArrowUp');
  const rim=await lastMove();
  assert(rim.y>=334/600&&rim.y<.59);
  await page.locator('#cityClose').tap();
  await page.locator('#cityOpen').tap();
  await page.evaluate(()=>{
   __cityMessages.length=0;
   cityClient.receive({peers:[[onlineId,.5,.9,0,0]]})
  });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(450);
  await page.keyboard.up('ArrowRight');
  const edge=await lastMove();
  assert(edge.x<=.57&&edge.z===0);
  // A zero-duration first frame must preserve the takeoff velocity.
  await page.evaluate(()=>{
   const now=performance.now.bind(performance);
   performance.now=()=>now()+100;
   try{$('cityJump').click()}finally{delete performance.now}
  });
  await page.waitForFunction(()=>__cityMessages.some(m=>m.z>0));
  await page.waitForTimeout(1000);
  await page.locator('#cityClose').tap();
  // Gameplay caps each step at 60 ms. Drive the precision jumps by animation
  // time so a busy test host cannot shorten or extend a 360 ms key press.
  const epoch=Date.now();
  await page.clock.install({time:epoch});
  await page.clock.pauseAt(epoch+5000);
  await page.locator('#cityOpen').tap();
  await page.evaluate(()=>{__cityMessages.length=0;cityClient.receive({peers:[[onlineId,.5,.9,0,0]]})});
  for(const height of [28,58,88]){
   await page.keyboard.down('ArrowRight');await page.keyboard.press('Space');
   await page.clock.runFor(360);await page.keyboard.up('ArrowRight');
   await page.clock.runFor(850);
   assert.equal((await lastMove()).z,height)
  }
  await page.keyboard.down('ArrowRight');await page.clock.runFor(1100);await page.keyboard.up('ArrowRight');
  assert.equal((await lastMove()).z,88);
  assert.equal((await lastMove()).x,.87);
  assert.equal(await page.evaluate(()=>roomState.running),false);
  await page.locator('#cityClose').tap();
  assert.deepEqual(errors,[]);
  console.log('PASS city movement, keyboard, touch, pad, inn reward, guild, workshop, close and mobile bounds',JSON.stringify(movement));
  await page.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
