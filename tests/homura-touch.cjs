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
  const inputFn=inputFor;
  window.hits=[];
  inputFor=function(index){
   let b=inputFn(index);
   if(b.homura)hits.push(b.homura);
   return b
  };
  const advance=step;
  window.fired=[];
  step=function(m,b){advance(m,b);if(b[0]?.homura)fired.push(m.players[0].attack?.homura)}
 });
 for(const [width,height] of [[390,844],[844,390],[320,568],[667,375]]){
  await page.setViewportSize({width,height});
  for(let i=0;i<6;i++){
   await page.evaluate(()=>{
    match=newMatch({...settings,mode:'training',arena:true,p1:19,p2:1});match.count=0;match.frame=40;
    const [p,o]=match.players;p.x=330;o.x=710;p.inv=o.inv=0;hits.length=fired.length=0;
   });
   let btn=page.locator('.homuraPad button').nth(i);
   await btn.tap({timeout:2500});await page.waitForFunction(()=>window.fired.length,null,{timeout:1500});
   const r=await page.evaluate(()=>[hits,fired]);
   assert.deepEqual(r,[[i+1],[i+1]])
  }
  console.log(engine.name(),width,'6 taps passed')
 }
 await page.evaluate(()=>{match=newMatch({...settings,mode:'training',arena:true,p1:3,p2:1});match.count=0;match.frame=40});
 await page.waitForFunction(()=>document.querySelector('.homuraPad').hidden,null,{timeout:1500});
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})()
