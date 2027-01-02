import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {NS} from './room-harness.mjs';
import worker,{GameRoom,DailyGate} from '../src/worker.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright'),gamePage=require('./game-page.cjs');
const env={PAGES_ORIGIN:'https://localhost'};
env.GATE=NS(DailyGate,env);env.ROOMS=NS(GameRoom,env);
const join=async query=>(await worker.fetch(new Request(env.PAGES_ORIGIN+'/arena/room'+query,
 {headers:{Upgrade:'websocket',Origin:env.PAGES_ORIGIN}}),env)).webSocket;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
try{
 for(const viewport of [{width:844,height:390},{width:375,height:740}]){
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5500);
  let room,code;
  const send=(ws,type,data={})=>room.webSocketMessage(ws.peer,JSON.stringify({type,...data}));
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(gamePage('arena/')):r.abort());
  await page.routeWebSocket(/\/arena\/room/,async route=>{
   const ws=await join(new URL(route.url()).search);
   code=ws.messages.find(m=>m.type==='room').room.code;
   room=env.ROOMS.objects.get('arena:'+code).instance;
   ws.peer.send=raw=>route.send(raw);
   route.onMessage(raw=>room.webSocketMessage(ws.peer,raw));
   for(const m of ws.messages)route.send(JSON.stringify(m))
  });
  try{
   await page.goto('https://localhost/arena/');
   await page.evaluate(()=>{$('arenaTitleOnline').click();connectRoom(true)});
   await page.waitForFunction(()=>!!roomState);
   await page.locator('.ring-format').tap();
   assert.equal(await page.locator('#ringOracle').isChecked(),false);
   await page.locator('#ringOracle').tap();
   await page.waitForFunction(()=>roomState.oracle);
   await page.evaluate(()=>{roomSend({type:'watch'});$('hostTools').open=false});
   await page.waitForFunction(()=>myZone()==='watch');
   const peers=[await join('?code='+code),await join('?code='+code)];
   for(const [i,p] of peers.entries())await send(p,'seat',{seat:i,fighter:i});
   for(const p of peers)await send(p,'start');
   assert(room.oracle);
   room.match.count=0;room.oracle.delay=3;
   await page.waitForSelector('#oracleBar');
   const moon=page.locator('[data-vote="moon"]'),sun=page.locator('[data-vote="sun"]');
   await moon.tap();
   await page.waitForSelector('[data-vote="moon"][aria-pressed="true"]');
   await sun.tap();
   await page.waitForSelector('[data-vote="sun"][aria-pressed="true"]');
   assert.equal(room.oracle.votes.size,1);
   room.match.oracle.until=room.match.left;
   await page.waitForSelector('#oracleBar',{state:'detached'});
   assert(room.match.players.every(p=>p.powerMeter>=30));
   for(let i=0;i<3;i++){
    room.oracle.delay=1;
    await page.waitForSelector('#oracleBar');
    assert.equal(await page.locator('#oracleBar').count(),1);
    await moon.tap();
    await page.waitForSelector('[data-vote="moon"][aria-pressed="true"]');
    room.match.oracle.until=room.match.left;
    await page.waitForSelector('#oracleBar',{state:'detached'})
   }
   assert.equal(room.oracle.votes.size,0);
   assert.deepEqual(errors,[]);
   console.log('PASS mobile oracle vote, change and resolution',viewport)
  }finally{room?.stopTimer();await page.close()}
 }
}finally{await browser.close()}
