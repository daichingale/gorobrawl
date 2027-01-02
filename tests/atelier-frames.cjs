/* Regression for the exact rotated-arrow collision and inventory migration.
   Runs the real atelier transform with a minimal menu/game DOM. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
const crypto=require('node:crypto');
(async()=>{
 const {atelier}=await import('../scripts/atelier.mjs');
 const hashes=new Set();for(let i=1;i<=12;i++){const art=fs.readFileSync('assets/eldias/atelier/banner-'+i+'.webp');assert.equal(art.toString('ascii',8,12),'WEBP');assert(art.length<50000);hashes.add(crypto.createHash('sha256').update(art).digest('hex'))}assert.equal(hashes.size,12);
 const html=atelier(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
 *{box-sizing:border-box}body{background:#07101c;color:white;margin:12px;font-family:sans-serif}
 button{color:white;border:1px solid #75674d;background:#223040}
 #roster{display:flex;gap:4px}.fighter{width:52px;height:78px;padding:5px}
 .choice-trigger{position:relative;width:160px;height:75px;text-align:left;padding:9px 12px}
 .choice-trigger:after{content:'';flex:none;width:7px;height:7px;border:solid #d3b67b;border-width:1.5px 1.5px 0 0;transform:rotate(45deg);margin-right:3px}
 .choice-trigger .portrait,.fighter .portrait{position:relative;z-index:1;display:block;background:#935ce1;width:100%;height:27px}
 #onlineFighterPick{width:160px;height:64px;padding:10px}#arenaOnlinePickerGrid{display:flex}
 .arena-picker-card{position:relative;width:86px;height:76px;padding:7px}
 #overlay{position:relative;width:300px;height:130px;background:#172a37;padding:18px}#victoryArt{background:#935ce1;height:60px}
 </style></head><body><div class="title-secondary"></div>
 <div id="menu"><div id="roster"><button class="fighter" data-pick="P1"><div class="portrait" aria-hidden="true"></div>勇者</button></div>
 <div class="duel"><div class="duel-side"><button class="choice-trigger"><div class="portrait" aria-hidden="true"></div><span>グレン</span></button></div></div></div>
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
  await page.route('https://test.local/**',r=>r.request().isNavigationRequest()?r.fulfill({body:html,contentType:'text/html'}):/\/eldias\/atelier\/banner-\d+\.webp$/.test(r.request().url())?r.fulfill({path:'assets'+new URL(r.request().url()).pathname,contentType:'image/webp'}):r.abort());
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
  for(let k=0;k<9;k++){
   await tap('#atelierTypes [data-kind="'+k+'"]');
   for(let g=0;g<4;g++){
    await tap('#atelierPages [data-page="'+g+'"]');
    const visible=await page.locator('#atelierList button:visible').evaluateAll(xs=>xs.map(x=>+x.dataset.item));
    assert.equal(visible.length,3);visible.forEach(id=>ids.add(id));
    const thumbs=await page.locator('#atelierList button:visible .scene-card').evaluateAll(xs=>xs.map(x=>getComputedStyle(x).backgroundImage));
    assert.equal(new Set(thumbs).size,3);assert(thumbs.every(t=>/banner-\d+\.webp/.test(t)));
   }
  }
  assert.equal(ids.size,108);
  await tap('#atelierTypes [data-kind="5"]');
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:844});
   const portrait=await page.locator("#atelierModel").boundingBox(),pet=await page.locator("#atelierAura").boundingBox();
   assert(portrait.x+portrait.width<=pet.x && pet.width>40,"Pet needs a dedicated area beside the portrait");
  }
  await page.setViewportSize({width:390,height:844});
  await tap('#atelierTypes [data-kind="1"]');
  await tap('#atelierList [data-item="34"]'); // final material, selection frame
  assert.match(await page.locator('#atelierList [data-item="34"]').textContent(),/4,000 pt/);
  await tap('#atelierAction');await tap('#atelierAction');
  assert.equal(await amount(),'26,000 pt');
  assert.equal((await wallet()).items[1],12);
  await tap('#atelierClose');
  await page.reload();
  assert.equal(await page.locator('body').getAttribute('data-pick-trim'),'12');
  await page.evaluate(()=>{const key="test.atelier.1.guest",v=JSON.parse(localStorage.getItem(key));v.total=100003999;v.converted=100000;localStorage.setItem(key,JSON.stringify(v))});
  await tap("#atelierOpen");await tap('#atelierPages [data-page="3"]');await tap('#atelierList [data-item="33"]');
  await tap("#atelierSet");await tap("#atelierAction");
  assert.deepEqual((await wallet()).items,Array(9).fill(12));assert.equal(await amount(),"53,000 pt");
  await tap("#atelierClose");
  // Banner images are intentionally behind the foreground. Verify the
  // avatar's opaque pixels remain visible, then isolate the frame from the
  // painted backdrop for the original strict interior pixel regression.
  await page.evaluate(()=>{document.body.dataset.pickTrim='0';document.body.dataset.resultTrim='0'});
  const portraits=['#roster .fighter .portrait','.choice-trigger .portrait'];
  const portraitShot=async s=>{const b=await page.locator(s).boundingBox();return page.screenshot({clip:{x:b.x+3,y:b.y+3,width:b.width-6,height:b.height-6}})};
  const clean=await Promise.all(portraits.map(portraitShot));
  for(let n=1;n<=12;n++){
   await page.evaluate(n=>{document.body.dataset.pickTrim=String(n);document.body.dataset.resultTrim=String(n)},n);
   for(const selector of ['#roster .fighter','.choice-trigger','#onlineFighterPick','.arena-picker-card','#overlay']){
    const art=await page.locator(selector).evaluate(e=>getComputedStyle(e).backgroundImage);
    assert(art.includes('banner-'+n+'.webp'),selector+' missing illustrated scene '+n);
   }
   for(let i=0;i<portraits.length;i++)assert.deepEqual(await portraitShot(portraits[i]),clean[i],'portrait covered by art '+n);
  }
  await page.addStyleTag({content:'body #menu #roster .fighter,body #menu .duel-side .choice-trigger,body #onlineFighterPick,body #arenaOnlinePicker #arenaOnlinePickerGrid .arena-picker-card{background:#223040!important}body #game #overlay{background:#172a37!important}'});
  // Compare the isolated border against the original unadorned card.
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
  // Each equipped aura renders, responds to a KO and has distinct geometry.
  const effects=await page.evaluate(()=>{
   const cv=document.createElement('canvas');cv.width=180;cv.height=100;const c=cv.getContext('2d');
   const outputs=[];
   for(let n=1;n<=12;n++){
    const id=n<=3?n-1:9+(n-4)*3;
    localStorage.setItem('test.atelier.1.guest',JSON.stringify({total:90000000,legacy:0,converted:90000,owned:[id],items:[n,0,0]}));atelier.restore();
    const p={i:0,x:90,y:60,stats:{ko:0}};
    c.clearRect(0,0,180,100);atelier.effect(c,p,{frame:11});const before=cv.toDataURL();
    c.clearRect(0,0,180,100);p.stats.ko=1;atelier.effect(c,p,{frame:11});const after=cv.toDataURL();
    c.clearRect(0,0,180,100);atelier.effect(c,p,{frame:80});const settled=cv.toDataURL();
    outputs.push({before,after,settled,visible:c.getImageData(0,0,180,100).data.some(x=>x>0)});
   }
   return outputs
  });
  assert.equal(new Set(effects.map(x=>x.before)).size,12);
  assert(effects.every(x=>x.visible&&x.before!==x.after&&x.after!==x.settled));
  assert.deepEqual(errors,[]);
  console.log('PASS 108 items, legacy balance, 12 unique illustrated banners, 24 portrait checks, 12 reactive effects, '+checks+' raster frame checks');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
