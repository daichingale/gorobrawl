// Cold launch at the bottom of the full roster, with a fresh page per case.
// Only perturb the simulation's rAF. Other UI and browser layout remain live.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright'),gamePage=require('./game-page.cjs');
(async()=>{
 const engine=process.env.WEBKIT?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.WEBKIT||process.env.CHROMIUM});
 try{
  for(const scenario of ['late','missing']){
   const page=await browser.newPage({...devices['iPhone 14 Pro'],viewport:{width:393,height:760}});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(12000);
   await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill(gamePage('arena/'));
    const file='public'+new URL(r.request().url()).pathname;
    return fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort()
   });
   await page.goto('https://brawl.test/arena/');
   const tap=selector=>page.locator(selector).first().tap();
   await tap('#arenaTitle .outputMode [value=on]');
   await tap('#arenaTitleBattle');
   await tap('#roster [data-slot="42"]');
   await page.evaluate(scenario=>{
    scrollTo(0,document.body.scrollHeight);
    const request=requestAnimationFrame,cancel=cancelAnimationFrame;
    const timers=new Map();
    let serial=0;
    window.delayed=0;
    window.requestAnimationFrame=fn=>{
     if(fn.name!=='render')return request(fn);
     delayed++;
     const key=--serial;
     if(scenario==='late')timers.set(key,setTimeout(()=>{timers.delete(key);request(fn)},380));
     return key
    };
    window.cancelAnimationFrame=id=>{
     if(id>=0)return cancel(id);
     clearTimeout(timers.get(id));timers.delete(id)
    };
    window.release=()=>{
     window.requestAnimationFrame=request;window.cancelAnimationFrame=cancel;
     for(const t of timers.values())clearTimeout(t)
    };
    if(scenario==='late'){
     const mark=document.createElement('div');
     mark.style.cssText='position:absolute;width:36px;height:36px;top:50%;left:50%;transform:translate(-50%,-50%);z-index:42';
     $('arena').append(mark)
    }
   },scenario);
   assert(await page.evaluate(()=>scrollY>0));
   await tap('#start');
   await page.waitForFunction(()=>match?.count<267||!$('startupError').hidden,null,{polling:60});
   assert.deepEqual(await page.evaluate(()=>[scene,paused,match.players[0].type,!!settings.cpuRandom,
    delayed>0,$('startupError').hidden]),['game',false,42,true,true,true]);
   // Neither focus nor a visibility event is sent. Continue with the field
   // observer through GO in the missing-callback case.
   if(scenario==='late')await page.evaluate(()=>release());
   await page.waitForFunction(()=>!match.count&&match.frame>2,null,{timeout:22000});
   await page.evaluate(()=>{release();$('exit').click();if($('battleExitGuard').open)$('battleExitQuit').click()});
   await page.waitForFunction(()=>scene==='menu'&&!$('menu').hidden);
   assert.deepEqual(errors,[]);
   console.log('PASS',engine.name(),scenario,'first duel, slot 42 vs random CPU, sound on, GO without focus change');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
