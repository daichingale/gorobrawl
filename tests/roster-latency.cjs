// Compare the same finger taps after successive results. Timings are reports,
// not pass/fail thresholds: browser clocks and CI renderers vary significantly.
const {chromium,webkit}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const gamePage=require('./game-page.cjs');
const rounds=Number(process.env.ROUNDS||12);
const edition=process.env.EDITION==='goro'?'':'arena/';
const summary=list=>{
 const a=list.slice().sort((a,b)=>a-b);
 return [.5,.95].map(q=>Math.round(a[Math.ceil(a.length*q)-1])).join('/')
};
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:393,height:770}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(9000);
  await page.route('**/*',r=>{
   if(r.request().isNavigationRequest())return r.fulfill(gamePage(edition));
   const file='public'+new URL(r.request().url()).pathname;
   return fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort()
  });
  await page.goto('https://brawl.test/'+edition);
  await page.locator('#arenaTitleBattle').tap();
  await page.waitForFunction(()=>document.querySelectorAll('#roster .illustrated').length>=16);
  await page.evaluate(()=>{
   const now=()=>performance.now(),grid=$('roster');
   window.samples=[];window.effects=[];
   let start;
   grid.addEventListener('pointerdown',()=>start=now(),true);
   grid.addEventListener('click',e=>{
    const sample={id:+e.target.closest('button').dataset.slot,start};
    samples.push(sample);
    queueMicrotask(()=>{
     sample.handled=now()-sample.start;
     sample.selected=duelChoices()[0];
    });
    // The first frame callback is before paint. Also report the next task
    // queued in that callback as an approximation of rendering latency.
    requestAnimationFrame(()=>{
     sample.frame=now()-sample.start;
     setTimeout(()=>sample.task=now()-sample.start,0)
    })
   },true);
   const animate=Element.prototype.animate;
   Element.prototype.animate=function(frames,...rest){
    if(grid.contains(this)&&frames[0]?.boxShadow)effects.push('shadow');
    return animate.call(this,frames,...rest)
   };
   document.addEventListener('animationstart',e=>{
    if(e.animationName==='rosterSweep'||e.animationName==='readyShine')effects.push(e.animationName)
   })
  });
  await page.locator('#roster [data-slot="0"]').tap();
  await page.waitForTimeout(350);
  // Check the feedback is still there on a fresh pick.
  if(!process.env.MEASURE_ONLY)assert(await page.evaluate(()=>effects.includes('readyShine')));
  const rows=[],starts=[];
  for(let i=0;i<rounds;i++){
   await page.evaluate(()=>$('start').addEventListener('click',()=>window.startedAt=performance.now(),{once:true,capture:true}));
   await page.locator('#start').tap();
   await page.waitForFunction(()=>scene==='game'&&match.count<270);
   starts.push(await page.evaluate(()=>performance.now()-startedAt));
   await page.evaluate(()=>{
    match.count=0;
    for(let j=0;j<120;j++){step(match,[blank(),blank()]);window.duelFilm.sample(match,match)}
    match.over=true;match.winner=0;match.players[1].lives=0;
    window.duelFilm.sample(match,match);showOverlay(true);
    if(!$('finishSkip')?.hidden)$('finishSkip')?.click();
    samples.length=effects.length=0
   });
   await page.locator('#back').tap();
   await page.waitForFunction(()=>scene==='menu'&&!$('menu').hidden);
   // Use screen coordinates so Playwright doesn't wait for animations to
   // settle before every tap. Sample the first two rows without scrolling.
   const ids=Array.from({length:8},(_,j)=>1+(i*8+j)%13);
   const points=await page.evaluate(ids=>ids.map(id=>{
    const r=document.querySelector('#roster [data-slot="'+id+'"]').getBoundingClientRect();
    return [Math.floor(r.left+r.width/2),Math.floor(r.top+r.height/2)]
   }),ids);
   for(const point of points){
    await page.touchscreen.tap(...point);
    await page.waitForTimeout(90)
   }
   await page.waitForFunction(()=>samples.at(-1)?.task!=null);
   const report=await page.evaluate(()=>({samples,effects}));
   assert.deepEqual(report.samples.map(s=>s.id),ids);
   assert.deepEqual(report.samples.map(s=>s.selected),ids);
   assert(report.samples.every(s=>Number.isFinite(s.task)));
   if(!process.env.MEASURE_ONLY){
    assert.deepEqual(report.effects,[]);
    assert.equal(await page.locator('#roster [data-pick="P1"]').getAttribute('data-slot'),String(ids.at(-1)));
   }
   rows.push(report.samples);
   if(process.env.DETAIL)console.log(report.samples.map(s=>s.task.toFixed(0)).join(" "));
   console.log('round',i+1,'effects',report.effects.length,'next task ms',summary(report.samples.map(s=>s.task)))
  }
  // The art for modes below the fold must return as soon as we scroll down
  // and must not change the button positions or their dimensions.
  const before=await page.evaluate(()=>{
   const gallery=$('modeGallery'),h=gallery.offsetHeight;
   gallery.scrollIntoView({block:'center',behavior:'instant'});
   return h
  });
  await page.waitForFunction(()=>[...$('modeGallery').querySelectorAll('button')].every(b=>{
   const style=getComputedStyle(b,'::before');
   return style.content!=='none'&&style.backgroundImage!=='none'&&b.offsetWidth>0
  }));
  assert.equal(await page.evaluate(()=>$('modeGallery').offsetHeight),before);
  for(const [label,data] of [['all',rows],['first tap',rows.map(r=>[r[0]])],['early',rows.slice(0,3)],['late',rows.slice(-3)]]){
   console.log(engine.name(),edition||'goro',label,'p50/p95 ms',
    ...['handled','frame','task'].map(k=>k+' '+summary(data.flat().map(s=>s[k]))))
  }
  console.log(engine.name(),edition||'goro','start to active countdown p50/p95 ms',summary(starts));
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
