/* Regression for the exact rotated-arrow collision and inventory migration.
   Runs the real atelier transform with a minimal menu/game DOM. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const {atelier}=await import('../scripts/atelier.mjs');
 const html=atelier(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
 *{box-sizing:border-box}body{background:#07101c;color:white;margin:12px;font-family:sans-serif}
 button{color:white;border:1px solid #75674d;background:#223040}
 #roster{display:flex;gap:4px}.fighter{width:52px;height:78px;padding:5px}
 .choice-trigger{position:relative;width:160px;height:75px;text-align:left;padding:9px 12px}
 .choice-trigger:after{content:'';flex:none;width:7px;height:7px;border:solid #d3b67b;border-width:1.5px 1.5px 0 0;transform:rotate(45deg);margin-right:3px}
 .choice-trigger img,.fighter img{display:block;background:#935ce1;width:100%;height:27px}
 #onlineFighterPick{width:160px;height:64px;padding:10px}#arenaOnlinePickerGrid{display:flex}
 .arena-picker-card{position:relative;width:86px;height:76px;padding:7px}
 #overlay{position:relative;width:300px;height:130px;background:#172a37;padding:18px}#victoryArt{background:#935ce1;height:60px}
 </style></head><body><div class="title-secondary"></div>
 <div id="menu"><div id="roster"><button class="fighter" data-pick="P1"><img alt="">勇者</button></div>
 <div class="duel"><div class="duel-side"><button class="choice-trigger"><img alt=""><span>グレン</span></button></div></div></div>
 <button id="onlineFighterPick">グレン</button><section id="arenaOnlinePicker"><div id="arenaOnlinePickerGrid"><button class="arena-picker-card" aria-pressed="true">グレン</button></div></section>
 <section id="game"><div id="overlay" data-result="true"><div id="victoryArt" hidden></div>VICTORY</div></section>
 <script>
 const $=id=>document.getElementById(id),GUEST_KEY='test',profileKey='',guestProgress={battlePoints:0},profileData=null,roomState=null,selected=0,lobbyAvatarChoice=0,wardrobe=new Map(),FIGHTERS=[{name:'グレン'},{name:'白澪'}],unlockedFighter=()=>true,travellerPortrait=()=>false,lobbyAvatarPaint=(cv)=>{const c=cv.getContext('2d');c.fillStyle='#935ce1';c.fillRect(15,15,100,90)},mode='cpu';
 function readyChallenges(){}
 </script></body></html>`);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://test.local/**',r=>r.request().isNavigationRequest()?r.fulfill({body:html,contentType:'text/html'}):r.abort());
  await page.goto('https://test.local/');
  const tap=s=>page.locator(s).tap(), wallet=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('test.atelier.1.guest')));
  const amount=()=>page.locator('#atelierFunds').textContent();
  await page.evaluate(()=>{localStorage.setItem('test.atelier.1.guest',JSON.stringify({total:30003999,owned:[1],items:[2,0,0]}));atelier.restore()});
  await tap('#atelierOpen');assert.equal(await amount(),'0 pt');
  assert.match(await page.locator('[data-item="1"]').textContent(),/装着中/);
  await tap('#atelierExchange');await tap('#atelierMax');await tap('#atelierConvert');
  assert.equal(await amount(),'30,000 pt');
  assert.equal((await wallet()).legacy,3000);
  const ids=new Set();
  for(let k=0;k<3;k++){
   await tap('#atelierTypes [data-kind="'+k+'"]');
   for(let g=0;g<4;g++){
    await tap('#atelierPages [data-page="'+g+'"]');
    const visible=await page.locator('#atelierList button:visible').evaluateAll(xs=>xs.map(x=>+x.dataset.item));
    assert.equal(visible.length,3);visible.forEach(id=>ids.add(id));
   }
  }
  assert.equal(ids.size,36);
  await tap('#atelierTypes [data-kind="1"]');
  await tap('#atelierList [data-item="34"]'); // final material, selection frame
  assert.match(await page.locator('#atelierList [data-item="34"]').textContent(),/4,000 pt/);
  await tap('#atelierAction');await tap('#atelierAction');
  assert.equal(await amount(),'26,000 pt');
  assert.equal((await wallet()).items[1],12);
  await tap('#atelierClose');
  await page.reload();
  assert.equal(await page.locator('body').getAttribute('data-pick-trim'),'12');
  // Check all variants and all frame surfaces. Compare actual raster pixels
  // in the center against the same unadorned card, not just CSS properties.
  const surfaces=['#roster .fighter','.choice-trigger','#onlineFighterPick','.arena-picker-card','#overlay'];
  async function capture(s){
   const data=await page.locator(s).screenshot({animations:'disabled'});
   return data.toString('base64');
  }
  await page.evaluate(()=>{document.body.dataset.pickTrim='0';document.body.dataset.resultTrim='0'});
  const base=await Promise.all(surfaces.map(capture));
  let checks=0;
  for(let n=1;n<=12;n++){
   await page.evaluate(n=>{document.body.dataset.pickTrim=String(n);document.body.dataset.resultTrim=String(n)},n);
   const props=await page.evaluate(()=>{
    const button=getComputedStyle(document.querySelector('.choice-trigger'));
    const arrow=getComputedStyle(document.querySelector('.choice-trigger'),'::after');
    return [button.borderImageSource,button.borderImageWidth,arrow.width,arrow.transform,arrow.borderImageSource]
   });
   assert.match(props[0],/image\/svg/);assert.equal(props[1],'7px');
   assert.equal(props[2],'7px');assert.notEqual(props[3],'none');assert.equal(props[4],'none');
   for(let i=0;i<surfaces.length;i++){
    const next=await capture(surfaces[i]);
    const counts=await page.evaluate(async([a,b])=>{
     async function pixels(s){
      const img=await createImageBitmap(await(await fetch('data:image/png;base64,'+s)).blob());
      const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;
      const c=cv.getContext('2d');c.drawImage(img,0,0);return {w:cv.width,h:cv.height,d:c.getImageData(0,0,cv.width,cv.height).data};
     }
     const [x,y]=await Promise.all([pixels(a),pixels(b)]);
     if(x.w!==y.w||x.h!==y.h)return {interior:-1,edge:0};
     let interior=0,edge=0;
     for(let j=0;j<x.h;j++)for(let i=0;i<x.w;i++){
      const k=(j*x.w+i)*4;
      if(x.d[k]!==y.d[k]||x.d[k+1]!==y.d[k+1]||x.d[k+2]!==y.d[k+2]){
       if(i>=10&&i<x.w-10&&j>=10&&j<x.h-10)interior++;else edge++;
      }
     }
     return {interior,edge};
    },[base[i],next]);
    assert.equal(counts.interior,0,surfaces[i]+' material '+n+' overlapped the interior');
    assert(counts.edge>0,surfaces[i]+' material '+n+' did not draw a frame');checks++;
   }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS 36 items, legacy balance, new purchase/reload, '+checks+' raster frame checks');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
