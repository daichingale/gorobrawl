import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import worker,{DailyGate} from '../src/worker.mjs';
import {accountStub,accountId} from '../src/profile.mjs';
import {NS} from './room-harness.mjs';
const require=createRequire(import.meta.url),{chromium}=require('playwright'),gamePage=require('./game-page.cjs');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
const env={PAGES_ORIGIN:'https://game.test'};env.GATE=NS(DailyGate,env);
const endpoint=e=>e==='ness/'?'https://brawl.internal/ness/account':'https://game.test/'+e+'account';
async function api(e,data){
 const res=await worker.fetch(new Request(endpoint(e),{method:'POST',headers:{Origin:env.PAGES_ORIGIN,'Content-Type':'application/json'},body:JSON.stringify(data)}),env);
 assert.equal(res.status,200);return res.json()
}
const keyName=e=>e==='arena/'?'brawlarena.profile.key':e==='ness/'?'tokuoma.brawl.login':'gorobrawl.profile.key';
try{
 for(const edition of ['arena/','','ness/']){
  const a=(await api(edition,{action:'create',name:'騎士テストA'})).key,b=(await api(edition,{action:'create',name:'騎士テストB'})).key;
  for(const viewport of [{width:375,height:740},{width:844,height:390}]){
   const pages=[],errors=[];
   let guildRequests=0;
   async function open(key){
    const page=await browser.newPage({viewport,isMobile:true,hasTouch:true});pages.push(page);
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(8000);
    if(key)await page.addInitScript(([name,key])=>localStorage.setItem(name,key),[keyName(edition),key]);
    await page.route('**/*',async route=>{
     if(route.request().isNavigationRequest())return route.fulfill(gamePage(edition));
     if(route.request().method()==='POST'&&new URL(route.request().url()).pathname.endsWith('/account')){
      const data=route.request().postDataJSON();if(data.action==='guild')guildRequests++;
      const res=await worker.fetch(new Request(endpoint(edition),{method:'POST',headers:{Origin:env.PAGES_ORIGIN,'Content-Type':'application/json'},body:JSON.stringify(data)}),env);
      return route.fulfill({status:res.status,contentType:'application/json',body:await res.text()})
     }
     const art=new URL(route.request().url()).pathname;
     if(/^\/eldias\/thumb-[a-z]+\.webp$/.test(art))return route.fulfill({path:'public'+art});
     return route.abort()
    });
    await page.goto('https://game.test/'+edition);
    await page.tap('#arenaTitleProfile');
    return page
   }
   try{
    const guest=await open();await guest.locator('#guildOpen').tap();assert(await guest.locator('#guildLogin').isVisible());
    assert.equal(guildRequests,0);await guest.locator('#guildClose').tap();await guest.locator('#guildHall').waitFor({state:'detached'});await guest.close();
    const host=await open(a),joiner=await open(b);
    assert.equal(guildRequests,0);
    for(const p of [host,joiner]){
     await p.locator('#guildOpen').tap();await p.locator('#guildCreate').waitFor()
    }
    await host.locator('#guildName').fill('蒼空騎士団');await host.locator('[data-guild-color=blue]').tap();
    await host.locator('#guildCreate').tap();
    await host.locator('#guildInvite').waitFor();const code=await host.locator('#guildInvite').inputValue();
    await joiner.locator('#guildJoinCode').fill(code);await joiner.locator('#guildJoin').tap();
    await joiner.locator('#guildRoster li').nth(1).waitFor();
    await host.locator('#guildRefresh').tap();await host.locator('#guildRoster li').nth(1).waitFor();
    assert.equal(await joiner.getByText('団長に任命',{exact:true}).count(),0);
    if(viewport.height===740){
     // Opening and closing the hall repeatedly must not keep a roster tree
     // or create battle canvases. WeakRefs do not keep the nodes alive.
     const cdp=await host.context().newCDPSession(host);
     await host.evaluate(()=>window.guildRefs=[]);
     await host.locator('#guildClose').tap();await host.locator('#guildHall').waitFor({state:'detached'});
     await cdp.send('HeapProfiler.collectGarbage');
     const first=await cdp.send('Runtime.getHeapUsage');
     const canvases=await host.locator('canvas').count();
     for(let i=0;i<10;i++){
      await host.locator('#guildOpen').tap();await host.locator('#guildInvite').waitFor();
      await host.tap("#warOpen");await host.locator("#warSite2").waitFor();
      await host.evaluate(()=>guildRefs.push(new WeakRef(document.getElementById('guildHall'))));
      await host.locator('#guildClose').tap();await host.locator('#guildHall').waitFor({state:'detached'})
     }
     await host.waitForTimeout(100);await cdp.send('HeapProfiler.collectGarbage');await host.waitForTimeout(100);await cdp.send('HeapProfiler.collectGarbage');
     const last=await cdp.send('Runtime.getHeapUsage');
     const live=await host.evaluate(()=>guildRefs.filter(r=>r.deref()).length);
     assert.equal(live,0);assert.equal(await host.locator('canvas').count(),canvases);
     console.log('PASS guild 10 visits heap KiB',edition||'goro',Math.round(first.usedSize/1024),Math.round(last.usedSize/1024),'retained dialogs',live,'Canvas',canvases);
     await host.locator('#guildOpen').tap();await host.locator('#guildInvite').waitFor()
    }
    await joiner.tap('#warOpen');
    await joiner.tap('#warEnlist');
    await joiner.waitForFunction(()=>document.querySelector('#warPanel')?.textContent.includes('CPU'));
    await joiner.tap('#warBack');
    await joiner.locator('#guildReport').waitFor();
    const id=(edition?edition.slice(0,-1)+':':'')+await accountId(b);
    await accountStub(env,id).fetch('https://internal/account/match',{method:'POST',body:JSON.stringify({id:crypto.randomUUID(),arena:edition==='arena/',cpu:false,win:true,fighter:0,stage:0,stats:{}})});
    await joiner.locator('#guildReport').tap();await joiner.waitForFunction(()=>document.querySelector('#guildHall progress')?.value===1);
    await joiner.tap('#warOpen');await joiner.locator('#warSite2').waitFor();
    if(edition==="ness/")assert((await joiner.locator("#warSite2").evaluate(b=>getComputedStyle(b).backgroundImage)).includes("https://gorobrawl.trombonedaidai.workers.dev/eldias/thumb-stars.webp"));
    assert.match(await joiner.textContent('#warPanel'),/外周/);
    await joiner.tap('#warSite0');
    if(process.env.PREVIEW&&edition==='arena/')await joiner.screenshot({path:'/tmp/war'+viewport.width+'.png'});
    await joiner.tap('#warMarch');
    await joiner.waitForFunction(()=>document.querySelector('#warSite0')?.textContent.includes('自領'));
    await host.tap('#warOpen');
    await host.waitForFunction(()=>document.querySelector('#warSite0')?.textContent.includes('自領'));
    assert.match(await host.textContent('#guildContent'),/蒼空騎士団.*1点/);
    // The dialog fits and scrolls in both orientations; no horizontal overflow.
    for(const p of [host,joiner]){
     const geom=await p.locator('#guildHall').evaluate(d=>({w:d.clientWidth,sw:d.scrollWidth,r:d.getBoundingClientRect().right,v:innerWidth,h:d.getBoundingClientRect().height,vh:innerHeight}));
     assert(geom.sw<=geom.w+2&&geom.r<=geom.v+1&&geom.h<=geom.vh+1,JSON.stringify(geom));
    }
    for(const p of [host,joiner]){await p.tap('#warBack');await p.locator('#guildInvite').waitFor()}
    await host.getByText('団長に任命',{exact:true}).tap();await host.locator('#guildConfirmYes').tap();
    await host.waitForFunction(()=>!document.getElementById('guildEdit'));
    await joiner.locator('#guildRefresh').tap();await joiner.locator('#guildEdit').waitFor();
    await joiner.locator('#guildLeave').tap();await joiner.locator('#guildConfirmYes').tap();await joiner.locator('#guildCreate').waitFor();
    await host.locator('#guildRefresh').tap();await host.waitForFunction(()=>document.querySelectorAll('#guildRoster li').length===1);
    await host.locator('#guildLeave').tap();await host.locator('#guildConfirmYes').tap();await host.locator('#guildCreate').waitFor();
    for(const p of [host,joiner]){
     await p.locator('#guildClose').tap();await p.locator('#guildHall').waitFor({state:'detached'});
     await p.tap('#profileClose');
     await p.locator('#arenaTitleBattle').tap();await p.locator('#roster').waitFor({state:'visible'});
     await p.locator('#guildHall').waitFor({state:'detached'})
    }
    assert.deepEqual(errors,[]);
    console.log('PASS mobile guild create, join, report, transfer, leave and normal battle',edition||'goro',viewport)
   }finally{for(const p of pages)if(!p.isClosed())await p.close()}
  }
 }
}finally{await browser.close()}
