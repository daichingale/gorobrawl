// Run after build with CHROMIUM or WEBKIT set to the browser executable.
const {chromium,webkit}=require('playwright'),fs=require('fs');
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
 const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{
   let path='public'+new URL(r.request().url()).pathname;
   if(r.request().isNavigationRequest())return r.fulfill(require('./game-page.cjs')('arena/'));
   return fs.existsSync(path)&&fs.statSync(path).isFile()?r.fulfill({path}):r.abort()
 });
 await page.goto('https://brawl.test/arena/');
 await page.evaluate(()=>{
    muted=true;setArenaTitle(false);changeMode('training');
    settings={mode:'training',arena:true,p1:19,p2:1,stage:0,stocks:3,seconds:300,gimmicks:false,level:2};
    safeBegin(true);match.count=0;match.frame=10;match.players.forEach(p=>p.inv=0);
    paintMatchFrame();
 });
 const assert=require('assert/strict');
 await page.evaluate(()=>{
  const advance=step;
  window.fired=[];
  step=function(m,b){
   const p=m.players[0],prev=p.attack;
   advance(m,b);
   if(prev!==p.attack&&(p.attack?.homura||p.attack?.crestStrike))fired.push(p.attack.label)
  }
 });
   const steer=(event,n)=>page.locator("#stick").evaluate((el,[event,n])=>{
    const rect=el.getBoundingClientRect();
    el.dispatchEvent(new PointerEvent(event,{pointerId:31,pointerType:"touch",isPrimary:true,bubbles:true,cancelable:true,buttons:event==="pointerup"?0:1,clientX:rect.x+rect.width*({2:.5,6:.82,4:.18,1:.24,3:.76})[n],clientY:rect.y+rect.height*("123".includes(n)?.82:.5)}))
   },[event,n]);
 for(const [width,height] of [[390,844],[844,390],[320,568],[667,375]]){
  await page.setViewportSize({width,height});
  await page.evaluate(()=>{
   match=newMatch({...settings,mode:'training',arena:true,p1:19,p2:1});match.count=0;match.frame=40;
   fired.length=0
  });
  const hud=page.locator('.fireMarks').first();
  await hud.waitFor({state:'visible',timeout:3000});
  assert.equal(await page.locator('.homuraPad button,.fireMarks button').count(),0);
  for(const [seq,button,gap,expected] of [
   ['26','special',125,'秘伝・火紋弾'],
   ['62','attack',44,'秘伝・焔閃拳'],
   ['426','special',125,'秘伝・灼熱晶弾'],
   ['2626','special',125,'双焔陣・龍門']
  ]){
   await page.evaluate(gap=>{
    const [p,o]=match.players;
    match.freeze=0;match.bolts=[];
    for(const [i,f] of [p,o].entries())Object.assign(f,{x:340+i*gap,y:match.stage.platforms[0].y,ground:true,face:i?-1:1,inv:0,attack:null,damage:0,stun:0,launch:null,vx:0,vy:0,cmdHistory:[],cmdLast:5,flameHit:null});
   },gap);
   let down=false;
   for(const n of seq){
    await steer(down?"pointermove":"pointerdown",n);down=true;
    await page.waitForFunction(n=>String(match.players[0].cmdHistory.at(-1)?.n)===n,n,{timeout:900})
   }
   await steer("pointerup",seq.at(-1));
   await page.locator('#touchButtons [data-act='+button+']').tap({timeout:2000});
   await page.waitForFunction(()=>match.players[1].damage>0,null,{timeout:2000});
   assert.equal(await page.evaluate(()=>fired.at(-1)),expected);
   if(seq==='426'){
    await page.waitForFunction(()=>document.querySelector(".fireMarks").textContent.includes("龍門"),null,{timeout:1000});
    assert.match(await hud.textContent(),/龍門/);
    assert((await hud.boundingBox()).width<width);
   }
  }
  assert.equal(await page.evaluate(()=>match.players[0].fireMarks),0);
  await page.evaluate(()=>{
   match=newMatch({...settings,mode:'training',arena:true,p1:22,p2:1});match.count=0;match.frame=40;
   fired.length=0;
   const [p,o]=match.players;
   for(const [i,f] of [p,o].entries())Object.assign(f,{x:480+i*43,y:match.stage.platforms[0].y,ground:true,face:i?-1:1,inv:0,damage:i?0:105})
  });
  await page.waitForFunction(()=>match.players[0].crest?.left,null,{timeout:2000});
  const tap=()=>page.locator('#touchButtons [data-act=special]').tap({timeout:2000});
  await steer('pointerdown','2');await tap();await steer('pointerup','2');
  await page.waitForFunction(()=>match.players[0].crest?.link,null,{timeout:2000});
  await steer('pointerdown','6');await tap();await steer('pointerup','6');
  await page.waitForFunction(()=>fired.length>0,null,{timeout:1400});
  assert.equal(await page.evaluate(()=>fired[0]),'奈落返し');
  const weak=()=>page.locator('#touchButtons [data-act=attack]').tap({timeout:2000});
  const face=width>height?-1:1,front=face===1?'6':'4',diag=face===1?'1':'3';
  const prepare=id=>page.evaluate(([id,f])=>{
   match=newMatch({...settings,mode:'training',arena:true,p1:id,p2:1});match.count=0;match.frame=40;
   fired.length=0;
   const [p,o]=match.players;
   for(const [i,who] of [p,o].entries())Object.assign(who,{x:480+i*f*(id===19?37:48),y:match.stage.platforms[0].y,ground:true,face:i?-f:f,inv:0});
   if(id===0){p.crest={};crestWake(match,p)}
  },[id,face]);
  await prepare(19);
  await steer('pointerdown','2');
  await page.waitForFunction(()=>match.players[0].cmdLast===2,null,{timeout:900});
  await steer('pointermove',diag);
  await page.waitForFunction(()=>match.players[0].cmdLast===1,null,{timeout:900});
  await steer('pointerup',diag);await weak();
  await page.waitForFunction(()=>match.players[1].damage===17,null,{timeout:1500});
  assert.equal(await page.evaluate(()=>fired[0]),'秘伝・反転蹴');
  await prepare(0);
  await steer('pointerdown',front);await tap();await steer('pointerup',front);
  await page.waitForFunction(()=>match.players[0].attack?.series===1&&match.players[0].attack.t>=5,null,{timeout:1100});
  await tap();await page.waitForFunction(()=>match.players[0].crest?.link,null,{timeout:1500});
  await steer('pointerdown','2');
  await page.waitForFunction(()=>match.players[0].crest?.flick>0,null,{timeout:800});
  await steer('pointerup','2');await weak();
  await page.waitForFunction(()=>fired.includes('四ノ太刀・風断'),null,{timeout:1200});
  await prepare(4);
  await steer('pointerdown',front);await tap();await steer('pointerup',front);
  await page.waitForFunction(()=>match.players[0].hold,null,{timeout:1200});
  await steer('pointerdown','2');await tap();await steer('pointerup','2');
  await page.waitForFunction(()=>match.lastHitInfo?.label==='地鳴らし',null,{timeout:1500});
  console.log(engine.name(),width,'touch PASS Dragon Gate / Naraku / heel / Hayate / Kongo')

 }
 await page.evaluate(()=>{match=newMatch({...settings,mode:'training',arena:true,p1:3,p2:1});match.count=0;match.frame=40});
 await page.waitForFunction(()=>document.querySelector('.fireMarks').hidden,null,{timeout:1500});
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})()
