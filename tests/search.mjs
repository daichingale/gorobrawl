import {createRequire} from 'node:module';
import {NS} from './room-harness.mjs';
import worker,{GameRoom,DailyGate} from '../src/worker.mjs';
import {choosePeer} from '../src/matchmaker.mjs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const now=100000,me={score:1000,since:now,expires:now+30000,client:'a'},far={...me,score:1160,client:'b'},close={...me,score:1020,client:'c'};
assert.equal(choosePeer(me,[far],now),undefined);
assert.equal(choosePeer(me,[far],now+10000),far);
assert.equal(choosePeer(me,[far,close],now),close);
assert.equal(choosePeer(me,[me],now),undefined);
assert.equal(choosePeer({...me,fast:true},[{...far,fast:true}],now).client,'b');
const env={PAGES_ORIGIN:'https://localhost'};
env.GATE=NS(DailyGate,env);env.ROOMS=NS(GameRoom,env);
const join=url=>worker.fetch(new Request(url.replace('wss:','https:'),{headers:{Upgrade:'websocket',Origin:env.PAGES_ORIGIN}}),env);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu']});
const errors=[];
try{
for(const kind of ['arena','goro'])for(const lobby of [true,false]){
 const pages=[],homes=[];
 for(const i of [0,1]){
  const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:844,height:390}});
  pages.push(page);page.setDefaultTimeout(6500);
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({path:'public/'+(kind==='arena'?'arena/':'')+'index.html',contentType:'text/html; charset=utf-8'}):r.abort());
  await page.routeWebSocket(/\/room/,async route=>{
   const u=new URL(route.url()),res=await join(u.href);assert.equal(res.status,101);
   const ws=res.webSocket,queue=u.searchParams.has('find');
   const code=queue?'':ws.messages.find(m=>m.type==='room').room.code;
   const obj=queue?env.GATE.objects.get('search:'+kind).instance:env.ROOMS.objects.get((kind==='arena'?'arena:':'')+code).instance;
   let closed=false;
   ws.peer.send=raw=>{if(!closed)route.send(raw)};
   route.onMessage(data=>obj.webSocketMessage(ws.peer,data));
   route.onClose(()=>{closed=true;obj.webSocketClose(ws.peer,1000,'test')});
   for(const m of ws.messages)route.send(JSON.stringify(m))
  });
  await page.goto('https://localhost/'+(kind==='arena'?'arena/':''));
  await page.evaluate(()=>{$('arenaTitleOnline').click()});
  if(lobby){
   await page.evaluate(()=>connectRoom(true));
   await page.waitForFunction(()=>!!roomState);
   homes.push(await page.evaluate(()=>[roomState.code,onlineId]))
  }else if(!i){
   await page.locator('#seekOpen').tap();
   await page.locator('#seekGo').tap();
   await page.locator('#seekCancel').tap();
   assert(!await page.locator('#seekDialog').isVisible())
  }
  await page.locator('#seekOpen').tap();
  await page.locator('[data-control="seekFighter"] button').tap();
  await page.locator('#choicePanel .choice-item').nth(i+1).tap();
  assert.equal(await page.locator('#seekFighter').inputValue(),String(i+1));
  await page.locator('#seekGo').tap();
 }
 for(const p of pages)await p.waitForFunction(()=>$('seekGo').textContent==='準備完了');
 const code=await pages[0].evaluate(()=>roomState.code);
 assert(!homes.some(([h])=>h===code));assert.equal((await join('https://localhost/'+kind+'/room?code='+code)).status,403);
 const room=env.ROOMS.objects.get((kind==='arena'?'arena:':'')+code).instance;
 assert.deepEqual((await room.ctx.storage.get('meta')).tickets,[null,null]);
 assert.deepEqual(room.seats.map(s=>s.fighter).sort(),[1,2]);
 await pages[0].locator('#seekGo').tap();await pages[0].waitForFunction(()=>$('seekGo').textContent==='準備を取り消す');assert(!room.running());
 await pages[1].locator('#seekGo').tap();
 for(const p of pages)await p.waitForFunction(()=>mode==='online'&&scene==='game');
 room.match.frame=180;room.finish(0,'test');
 for(const [i,p] of pages.entries()){
  await p.waitForFunction(()=>onlineResult);
  assert.equal(await p.evaluate(()=>+localStorage.getItem('brawl.search.'+(location.pathname==='/arena/'?'/arena/room':'/goro/room')+'.score')),await p.evaluate(()=>onlineSeat===0?1016:984));
  await p.locator('#back').tap();
  await p.waitForFunction(()=>scene==='lobby'&&!window.crossPlay.busy());
  if(lobby)assert.deepEqual(await p.evaluate(()=>[roomState.code,onlineId]),homes[i]);
  else assert(await p.locator('#onlineEntry').isVisible());
  await p.close()
 }
 console.log('PASS',kind,lobby?'two rooms':'direct + cancel','rating, dedicated seats, invite isolation, both ready, results, return')
}
assert.deepEqual(errors,[])
}finally{for(const {instance} of env.ROOMS.objects.values())instance.stopTimer();await browser.close()}
