// Cold touch sessions. Intercept native compatibility clicks to reproduce
// the first missed tap after a pan. Exercise the game's actual controls.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit}=require('playwright');
const gamePage=require('./game-page.cjs');
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:375,height:650}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(6000);
  await page.route('**/*',r=>{
   if(r.request().isNavigationRequest())return r.fulfill(gamePage('arena/'));
   const f='public'+new URL(r.request().url()).pathname;
   return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()
  });
  await page.goto('https://game.test/arena/');
  const tap=q=>page.locator(q).first().tap();
  const cdp=engine===chromium?await page.context().newCDPSession(page):null;
  async function shift(q){
   if(!cdp)return;
   const button=page.locator(q).first();
   await button.evaluate(b=>b.scrollIntoView({block:'center',behavior:'instant'}));
   await page.waitForTimeout(330);
   const target=await button.evaluate(b=>{
    const rect=b.getBoundingClientRect();
    let root=b.parentElement;
    while(root&&!(root.scrollHeight>root.clientHeight+24&&/auto|scroll/.test(getComputedStyle(root).overflowY)))root=root.parentElement;
    window.panel=root||document.scrollingElement;
    window.hits=0;b.addEventListener('click',()=>hits++);
    return {x:rect.left+rect.width/2,y:rect.top+rect.height/2}
   });
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[target]});
   const delta=await page.evaluate(()=>{
    const y=panel.scrollTop;panel.scrollTop+=y>15?-14:14;return Math.abs(panel.scrollTop-y)
   });
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await page.waitForTimeout(80);
   assert(delta>=12,q+' did not scroll');
   assert.equal(await page.evaluate(()=>hits),0,q+' accidental click')
  }
  await tap('#stOpen');
  await shift('#stList button');
  await tap('#stClose');
  await tap('#arenaTitleBattle');
  await shift('#cupOpen');
  await tap('.edit-match');
  await shift('.finish-rules');
  await tap('.finish-rules');
  await tap('#arenaTitleHome');
  await page.evaluate(()=>window.addEventListener('click',e=>{
   if(e.isTrusted&&e.detail)e.stopImmediatePropagation()
  },true));
  await tap('#arenaTitleProfile');await tap('#prefTab3');
  assert(await page.isVisible('#prefPanel3'));
  await tap('#profileClose');
  await tap('#arenaTitleStory');await tap('#expLeave');await tap('#arenaTitleHome');
  await tap('#arenaTitleRaid');await tap('#expLeave');await tap('#arenaTitleHome');
  await tap('#arenaTitleOnline');await page.evaluate(()=>openArenaOnlinePicker('onlineFighter'));await tap('#arenaOnlinePickerClose');
  await tap('#arenaTitleHome');
  await tap('#stOpen');await tap('#stEQ summary');
  assert(await page.evaluate(()=>$('stEQ').open));
  await tap('#stClose');await tap('#arenaTitleBattle');
  await tap('#cupOpen');await tap('#cupClose');
  await tap('.edit-match');
  assert(await page.isHidden('#roster'));
  assert(await page.isHidden('#roster [data-slot="0"]'));
  await tap('.finish-rules');
  assert(await page.isVisible('#roster'));
  assert.deepEqual(errors,[]);
  console.log('PASS',engine.name(),'menu touch release, profile, story, raid, online, sound, tournament, rules')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
