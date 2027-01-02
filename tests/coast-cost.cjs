// Isolated drawing cost. Readback forces Canvas commands to finish.
// Run after build, using scripts/test-browser.mjs.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:393,height:745}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
   if(r.request().isNavigationRequest())return r.fulfill(require('./game-page.cjs')('arena/'));
   const path='public'+new URL(r.request().url()).pathname.replace('/brawl/media/','/');
   return fs.existsSync(path)&&fs.statSync(path).isFile()?r.fulfill({path}):r.abort()
  });
  await page.goto('https://game.test/arena/');
  const result=await page.evaluate(async()=>{
   const cv=document.createElement('canvas');cv.width=640;cv.height=240;
   const ctx=cv.getContext('2d',{willReadFrequently:true});
   const pair=[50,51].map((id,i)=>fighter(i,id,0,0,3));
   const frame=t=>{
    ctx.clearRect(0,0,640,240);
    pair.forEach((p,i)=>{
     p.ground=t%96<70;p.vx=5;p.vy=t%26-13;
     p.attack=t%48<30?{kind:'special',dir:'side',start:7,active:10,end:30,t:t%48,spinDash:!i}:null;
     avatar(ctx,p,i?480:160,188,1.5,i?-1:1,t,true)
    })
   };
   frame(0);
   if(drawTravellerPlayer.idFor)await Promise.all(pair.map(p=>drawTravellerPlayer.warm(drawTravellerPlayer.idFor(p.f)).decode()));
   const times=[];
   for(let j=-12;j<120;j++){
    const t=performance.now();
    for(let k=0;k<12;k++)frame((j+12)*12+k);
    ctx.getImageData(0,0,1,1);
    if(j>=0)times.push((performance.now()-t)/12)
   }
   times.sort((a,b)=>a-b);
   for(let x of [0,320])if(!ctx.getImageData(x,0,320,240).data.some((v,i)=>i%4===3&&v>160))throw Error('Empty fighter');
   return {p50:times[59],p95:times[113],painted:!!drawTravellerPlayer.idFor}
  });
  console.log(result);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
