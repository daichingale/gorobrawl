// Run after the edition build. Exercise trusted touch and keyboard events,
// including actual room state, without contacting a production server.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const {default:worker,GameRoom,DailyGate}=await import('../src/worker.mjs');
 const {NS}=await import('./room-harness.mjs');
 const env={};env.ROOMS=NS(GameRoom,env);env.GATE=NS(DailyGate,env);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const edition of ['arena/','']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:568,height:320}});
   const errors=[];
   page.setDefaultTimeout(5000);
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().isNavigationRequest()
    ?r.fulfill({path:'public/'+edition+'index.html',contentType:'text/html; charset=utf-8'}):r.abort());
   await page.routeWebSocket('**/*',async ws=>{
    const url=new URL(ws.url().replace('wss:','https:'));
    const response=await worker.fetch(new Request(url,{headers:{Origin:url.origin,Upgrade:'websocket'}}),env);
    const client=response.webSocket;
    const room=[...env.ROOMS.objects.values()].find(v=>v.ctx.sockets.includes(client.peer)).instance;
    function flush(){for(const m of client.messages.splice(0))ws.send(JSON.stringify(m))}
    ws.onMessage(async msg=>{await room.webSocketMessage(client.peer,msg);flush()});
    flush()
   });
   await page.goto('https://brawl.test/'+edition);
   await page.waitForTimeout(700);
   assert(await page.evaluate(()=>[...document.querySelectorAll('#arenaTitle :is(.title-route,.outputMode button)')].every(b=>{
    const r=b.getBoundingClientRect();return r.width&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth
   })));
   await page.setViewportSize({width:390,height:844});
   await page.evaluate(()=>{
    musicEnabled=false;
    window.notes=[];window.flashes=[];
    const start=AudioParam.prototype.setValueAtTime,anim=Element.prototype.animate;
    AudioParam.prototype.setValueAtTime=function(v,...args){
     if(v>100)notes.push(v);
     return start.call(this,v,...args)
    };
    Element.prototype.animate=function(frames,options){
     if(frames[0]?.boxShadow)flashes.push(this.id);
     return anim.call(this,frames,options)
    }
   });
   const travel=[340,940],cancel=[760,1180],confirm=[720,2130],tick=[1140];
   async function tap(selector,expected,flash=true,key=false){
    await page.waitForTimeout(120);
    await page.evaluate(()=>{notes.length=flashes.length=0});
    const target=page.locator(selector);
    if(key)await target.press('Enter');else await target.tap();
    const data=await page.evaluate(()=>({notes,flashes}));
    assert.deepEqual(data.notes,expected,selector+' tones '+data.notes);
    assert.equal(data.flashes.length,Number(flash),selector+' flashes '+data.flashes)
   }
   await tap('#arenaTitle .outputMode [value=on]',tick);
   await page.waitForTimeout(125);
   await page.evaluate(()=>{notes.length=flashes.length=0});
   await page.locator('#arenaTitle .outputMode [value=on]').dblclick();
   assert.deepEqual(await page.evaluate(()=>[notes,flashes.length]),[tick,2]);
   await tap('#stOpen',travel);
   await tap('#stPlay',[]);
   await tap('#stClose',cancel);
   await tap('#arenaTitleBattle',travel);
   await tap('.edit-match',travel);
   await tap('.finish-rules',cancel);
   await tap('#arenaTitleHome',cancel);
   await tap('#arenaTitle .outputMode [value=off]',[]);
   await tap('#arenaTitleProfile',[]);
   await tap('#profileClose',[]);
   await tap('#arenaTitle .outputMode [value=on]',tick);
   await tap('#arenaTitleProfile',travel,true,true);
   await tap('#prefTab3',travel);
   assert.equal(await page.inputValue('#prefUi'),'65');
   await page.locator('#prefUi').press('Home');
   await tap('#profileClose',[]);
   await tap('#arenaTitleProfile',[]);
   await tap('#prefTab3',[]);
   await page.locator('#prefUi').press('End');
   await tap('#profileClose',cancel);
   await page.emulateMedia({reducedMotion:'reduce'});
   await tap('#arenaTitleOnline',travel,false);
   await page.emulateMedia({reducedMotion:'no-preference'});
   await tap('#createRoom',confirm);
   await tap('#showInvite',travel);
   await tap('#showInvite',cancel);
   await tap('#seat0',confirm);
   await tap('#colorRoom',confirm);
   await tap('#outfitClose',cancel);
   await tap('#arenaOnlineFighterInfo',confirm);
   await tap('#arenaFighterDone',cancel);
   await tap('#onlineFighterPick',travel);
   await tap('#arenaOnlinePickerClose',cancel);
   await page.evaluate(()=>gameUI.prefs.Se=0);
   await tap('#showInvite',[]);
   await page.reload();
   assert.equal(await page.inputValue('#prefUi'),'100');
   assert.deepEqual(errors,[]);
   await page.close();
   console.log('PASS',edition||'GORO','title, room, settings, sound routing, mute, reduced motion and keyboard')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
