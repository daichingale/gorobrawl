// Run after the edition build. Keep the entire invite round trip local, including
// the actual room worker. No LINE navigation or messages leave the test browser.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const origin='https://brawl.test';
(async()=>{
 const {default:worker,GameRoom,DailyGate}=await import('../src/worker.mjs');
 const {NS}=await import('./room-harness.mjs');
 const env={};env.ROOMS=NS(GameRoom,env);env.GATE=NS(DailyGate,env);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const edition of ['','arena/','ness/']){
   const url=origin+(edition==='ness/'?'/brawl/':'/'+edition);
   const errors=[],peers=new Map(),attempts=[];
   function flush(){
    for(const [ws,client] of peers)for(const m of client.messages.splice(0))ws.send(JSON.stringify(m))
   }
   async function open(link){
    const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
    page.setDefaultTimeout(5000);
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>r.request().isNavigationRequest()
     ?r.fulfill({path:'public/'+edition+'index.html',contentType:'text/html; charset=utf-8'}):r.abort());
    await page.routeWebSocket('**/*',async ws=>{
     const endpoint=new URL(ws.url().replace('wss:','https:'));
     attempts.push(endpoint.search);
     if(edition==='ness/'){
      endpoint.host='brawl.internal';
      endpoint.pathname=endpoint.pathname.replace('/api/brawl-arena/','/ness/')
     }
     const request=new Request(endpoint,{headers:{Origin:endpoint.origin,Upgrade:'websocket'}});
     const response=await worker.fetch(request,env);
     if(response.status!==101){ws.close();return}
     const client=response.webSocket;
     const room=[...env.ROOMS.objects.values()].find(v=>v.ctx.sockets.includes(client.peer)).instance;
     peers.set(ws,client);
     ws.onMessage(async msg=>{await room.webSocketMessage(client.peer,msg);flush()});
     ws.onClose(()=>peers.delete(ws));flush()
    });
    await page.goto(link);return page
   }
   const host=await open(url+'?source=test#private');
   await host.locator('#arenaTitleOnline').tap();
   await host.locator('#createRoom').tap();
   await host.locator('#showInvite').tap();
   const invite=await host.locator('#inviteURL').inputValue();
   const code=new URL(invite).searchParams.get('room');
   assert.match(code,/^[0-9A-F]{12}$/);
   assert.equal(invite,url+'?room='+code);
   const line=new URL(await host.locator('#lineRoom').getAttribute('href'));
   assert.equal(line.origin+line.pathname,'https://line.me/R/share');
   const text=line.searchParams.get('text');
   assert.equal(text.split('\n').at(-1),invite);
   assert(!text.includes('private')&&!text.includes('source='));
   const guest=await open(invite);
   await guest.locator('#roomPanel').waitFor();
   assert.equal(await guest.locator('#startupError').isVisible(),false);
   assert.equal(await guest.locator('#roomCodeLabel').innerText(),'ROOM '+code);
   assert.deepEqual(attempts,['?create=1','?code='+code]);
   const manual=await open(url);
   await manual.locator('#arenaTitleOnline').tap();
   const field=manual.locator('#roomCodeInput');
   await field.fill('invalid');await manual.locator('#joinRoom').tap();
   assert.match(await manual.locator('#onlineStatus').innerText(),/12桁/);
   const expired=code==='000000000000'?'FFFFFFFFFFFF':'000000000000';
   await field.fill(expired);await field.press('Enter');
   await manual.waitForFunction(()=>$('onlineStatus').textContent.includes('参加できませんでした'));
   assert.equal(await field.inputValue(),expired);
   await field.fill(text);await manual.locator('#joinRoom').tap();
   await manual.locator('#roomPanel').waitFor();
   await host.waitForFunction(()=>roomState.members.length===3);
   assert.equal(await manual.locator('#roomCodeLabel').innerText(),'ROOM '+code);
   assert.equal(await manual.evaluate(code=>roomCodeFrom(code),code.toLowerCase().replace(/(.{4})/g,'$1-')),code);
   assert.deepEqual(errors,[]);
   for(const p of [host,guest,manual])await p.close();
   console.log('PASS',edition||'goro','room creation, invite boot, LINE text, manual retry and shared membership')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
