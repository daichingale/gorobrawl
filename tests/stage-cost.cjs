// Compare BRAWL_PUBLIC builds using the same assets, browser and viewport.
// Canvas bytes are pixel area × 4, not a device GPU or process memory reading.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:844,height:390}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
   if(r.request().isNavigationRequest())return r.fulfill(require('./game-page.cjs')('arena/'));
   const f='public'+new URL(r.request().url()).pathname;
   return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()
  });
  await page.goto('https://game.test/arena/');
  const result=await page.evaluate(async()=>{
   const cv=document.createElement('canvas');cv.width=960;cv.height=540;
   const c=cv.getContext('2d');
   const size=v=>v?v.width*v.height*4:0;
   const retained=()=>[realm.cache?.sky,realm.cache?.mist,...sceneryCache.values(),landscapeLayer.current?.canvas].reduce((sum,v)=>sum+size(v),0);
   const make=(stage,gimmicks)=>newMatch({mode:'online',party:'stock',seconds:180,stocks:3,stage,gimmicks,seats:[0,1,2,3].map(type=>({type}))});
   const m=make(0,true);m.count=0;
   for(let i=0;i<STAGES.length;i++)backdrop(c,STAGES[i],0);
   draw(m,c,true);
   await Promise.all(realm.images.map(v=>v.decode()));
   for(let i=0;i<100&&!livingWorld.texture();i++)await new Promise(r=>setTimeout(r,20));
   if(!livingWorld.texture())throw Error('Missing terrain');
   const areas=[];let maxMean=0,maxAlpha=0;
   const ref=document.createElement('canvas');ref.width=960;ref.height=540;
   const g=ref.getContext('2d');
   const out=document.createElement('canvas');out.width=960;out.height=540;
   const target=out.getContext('2d');
   for(let i=0;i<STAGES.length;i++)for(const on of [false,true]){
    const test=make(i,on);
    c.clearRect(0,0,960,540);
    c.save();const k=960/(test.stage.width||960);c.scale(k,k);landscapeLayer(c,test);c.restore();
    areas.push(size(landscapeLayer.current.canvas));
    const pixels=new Uint32Array(c.getImageData(0,0,960,540).data.buffer);
    g.clearRect(0,0,960,540);g.save();g.scale(k,k);
    const scene=test.stage;
    const gimmick=on?STAGE_GIMMICKS[i]:null;
    for(const [idx,pl] of STAGES[i].platforms.entries()){
     if(gimmick?.moving?.[idx]||gimmick?.vanishing?.includes(idx))continue;
     if(!livingWorld.surface(g,pl,scene,i,livingWorld.texture())){
      if(pl.solid)masonry(g,pl,scene);else platform(g,pl,scene)
     }
    }
    g.restore();
    target.clearRect(0,0,960,540);target.save();target.scale(k,k);target.drawImage(ref,0,0,scene.width||960,scene.height||540);target.restore();
    const other=new Uint32Array(target.getImageData(0,0,960,540).data.buffer);
    let delta=0;
    for(let j=0;j<other.length;j++)if(other[j]!==pixels[j]){
     maxAlpha=Math.max(maxAlpha,Math.abs((other[j]>>>24)-(pixels[j]>>>24)));
     for(let bit=0;bit<32;bit+=8){
      const d=Math.abs(((other[j]>>>bit)&255)-((pixels[j]>>>bit)&255));
      delta+=d
     }
    }
    maxMean=Math.max(maxMean,delta/(other.length*4));
   }
   const times=[];
   for(let run=0;run<13;run++){
    const start=performance.now();
    for(let i=0;i<20;i++){m.frame++;draw(m,c,true)}
    c.getImageData(0,0,1,1);
    if(run>1)times.push((performance.now()-start)/20)
   }
   const battle=retained();endToMenu();
   const warmBanks=realm.images?.filter(Boolean).length||0;
   times.sort((a,b)=>a-b);
   return {maxMean,maxAlpha,warmBanks,meanTerrainKiB:Math.round(areas.reduce((a,b)=>a+b)/areas.length/1024),battleKiB:battle/1024,menuKiB:retained()/1024,medianMs:times[5],p90Ms:times[9]}
  });
  console.log(JSON.stringify(result));
  assert.deepEqual(errors,[]);
  // Allow slight gradient dithering and antialiasing differences after translating.
  assert(result.maxMean<.1&&result.maxAlpha<16);
  if(!process.env.MEASURE_ONLY){assert.equal(result.menuKiB,0);assert(result.warmBanks<=1);assert(result.meanTerrainKiB<1600)}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
