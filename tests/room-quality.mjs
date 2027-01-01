// Run after npm run build. Playwright Chromium, no external room or network required.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {setTimeout as sleep} from 'node:timers/promises';
import {NS} from './room-harness.mjs';
import worker,{GameRoom,DailyGate} from '../src/worker.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const env={PAGES_ORIGIN:'https://localhost'};
env.GATE=NS(DailyGate,env);env.ROOMS=NS(GameRoom,env);
const join=async query=>{
 const response=await worker.fetch(new Request(env.PAGES_ORIGIN+'/arena/room'+query,{headers:{Upgrade:'websocket',Origin:env.PAGES_ORIGIN}}),env);
 assert.equal(response.status,101);return response.webSocket
};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu']});
let room,code,client,route,rtt=50,peers=[],stallResume=false,rejoins=0;
const send=(ws,type,data={})=>room.webSocketMessage(ws.peer,JSON.stringify({type,...data}));
const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:844,height:390}});
const wait=fn=>page.waitForFunction(fn,null,{timeout:5500});
const errors=[];
page.on('pageerror',e=>{errors.push(e.message);if(errors.length<=3)console.error(e.message)});
await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({path:'public/arena/index.html',contentType:'text/html; charset=utf-8'}):r.abort());
await page.routeWebSocket(/\/arena\/room/,async s=>{
 const ws=await join(new URL(s.url()).search);client=ws;route=s;
 code=ws.messages.find(m=>m.type==='room').room.code;
 room=env.ROOMS.objects.get('arena:'+code).instance;
 const later=fn=>setTimeout(()=>{if(ws===client)fn()},rtt/2);
 const reconnect=new URL(s.url()).searchParams.has('resume');
 if(reconnect)rejoins++;
 const stall=stallResume&&reconnect&&rejoins===1;
 ws.peer.send=raw=>{
  if(!stall||JSON.parse(raw).type==='welcome')later(()=>s.send(raw))
 };
 s.onMessage(raw=>later(()=>room.webSocketMessage(ws.peer,raw)));
 for(const m of ws.messages)ws.peer.send(JSON.stringify(m))
});
async function guest(){
 const ws=await join('?code='+code);await send(ws,'stream',{v:1});ws.peer.send=raw=>{if(raw.startsWith('{"type":"echo"'))setTimeout(()=>send(ws,"echo",JSON.parse(raw)),50)};peers.push(ws);return ws
}
try{
 await page.goto('https://localhost/arena/');
 await page.evaluate(()=>{$('arenaTitleOnline').click();connectRoom(true)});
 await wait(()=>!!roomState);
 await send(client,'rules',{multi:true,rotation:'fixed'});
 for(let i=1;i<4;i++)await send(await guest(),'seat',{seat:i,fighter:i+1});
 await page.evaluate(()=>arenaSeat(0));
 await wait(()=>onlineSeat===0);
 for(const ws of [client,...peers])await send(ws,'start');
 assert(room.running());room.match.count=0;
 await wait(()=>scene==='game'&&match.frame>2);
 const probeLoop=setInterval(()=>peers.forEach(w=>send(w,"probe")),1800);probeLoop.unref();console.log('connected',await page.evaluate(()=>[scene,mode,onlineSeat,$('ringPing').textContent]));
 for(rtt of [50,100,200]){
  await sleep(450);
  const values=await page.evaluate(async n=>{
   const result=[];
   function assertStationary(){
    const p=match.players[0];if(Math.abs(p.vx)>.01||p.lives<3)throw Error('Not stationary '+JSON.stringify([p.x,p.vx,p.lives]));
   }
   for(let i=0;i<n;i++){
    const x=match.players[0].x,sign=i%2?-1:1;
    assertStationary();const t=performance.now();touch.x=sign;setTimeout(()=>touch.x=0,90);
    const dt=await new Promise((resolve,reject)=>{
     const saved=window.partyFrame;
     const timeout=setTimeout(()=>{window.partyFrame=saved;reject(Error('No render '+[match.frame,x,match.players[0].x,scene,mode,onlineSeat,match.count]))},2400);
     window.partyFrame=function(...args){
      saved(...args);
      if((match.players[0].x-x)*sign>.05){clearTimeout(timeout);window.partyFrame=saved;resolve(performance.now()-t)}
     }
    });
    touch.x=0;result.push(Math.round(dt));await new Promise(res=>setTimeout(res,700))
   }
   return result
  },Number(process.env.SAMPLES||12));
  const display=await page.evaluate(()=>$('ringPing').textContent);
  const sorted=values.slice().sort((a,b)=>a-b),n=values.length;
  console.log({rtt,values,median:(sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2,max:sorted[n-1],display});
  if(n>=12&&rtt===200)assert(display.includes('回線低下'))
 }
 // Check a short touch pulse at high RTT and verify that the server
 // accepted the jump before testing the interrupted transport.
 const jump=page.locator('#touchButtons [data-act="jump"]');
 await jump.tap({timeout:3500});
 await wait(()=>!onlineLatest.players[0].ground&&onlineLatest.players[0].vy<0);
 await wait(()=>onlineLatest.players[0].ground);
 assert(room.members.get(client.peer).stream);
 console.log('PASS 200ms touch jump and landing');
 // Incoming network changes from 200ms to 100ms. Preserve the live game.
 rtt=100;
 const id=room.seats[0].id,matchId=room.matchId;
 room.match.players[0].damage=47;
 const lives=room.match.players[0].lives;
 const t=performance.now();
 await room.webSocketClose(client.peer,1006,'lost');
 assert(room.seats[0].standin);
 await route.close({code:4001,reason:'network switch'});
 await wait(()=>onlineSeat===0&&roomSocket?.readyState===1&&match.players[0].damage===47&&!match.players[0].bot);
 assert.equal(id,room.seats[0].id);assert.equal(room.matchId,matchId);assert.equal(room.match.players[0].lives,lives);
 console.log('transport switch + 4P reconnect ms',Math.round(performance.now()-t));
 // The new socket receives a rotated credential, then no room state.
 rejoins=0;stallResume=true;
 await room.webSocketClose(client.peer,1006,'lost');
 await route.close({code:4001,reason:'network switch'});
 await page.waitForFunction(()=>onlineSeat===-1&&onlineId&&!roomState,null,{timeout:3500});
 await page.waitForFunction(()=>onlineSeat===0&&roomState?.running&&match.players[0].damage===47,null,{timeout:10000});
 assert.equal(rejoins,2);assert.equal(room.seats[0].id,id);assert.equal(room.matchId,matchId);
 console.log('PASS stalled welcome retries with the updated seat token');
 stallResume=false;
 const cdp=await page.context().newCDPSession(page);
 for(const paused of [3000,10000]){
 await cdp.send('Page.setWebLifecycleState',{state:'frozen'});await sleep(paused);
 const start=performance.now(),frame=room.match.frame;
 await cdp.send('Page.setWebLifecycleState',{state:'active'});
 await page.waitForFunction(f=>match.frame>f,frame,{timeout:5000});
 console.log('foreground to fresh frame ms',paused,Math.round(performance.now()-start));
 await sleep(500);assert.equal(id,room.seats[0].id);assert.equal(room.matchId,matchId);
 await wait(()=>onlineSeat===0&&roomSocket?.readyState===1);
 }
 clearInterval(probeLoop);room.finish(0,'test');await wait(()=>!$('quickReady').hidden&&!$('ringNext').hidden);
 await page.locator('#quickReady').tap({timeout:3500});await wait(()=>roomState.seats[0].ready);
 console.log('one tap ready',await page.evaluate(()=>scene));
 for(const ws of peers)await send(ws,'start');
 assert(room.running());room.stopTimer();
 let bytes=0,copies=0;
 function count(raw){bytes+=Buffer.byteLength(raw);copies++}
 for(const ws of [client,...peers])ws.peer.send=count;
 for(const n of [0,4,8,16]){
  while(peers.length<3+n){const ws=await guest();await send(ws,'watch');ws.peer.send=count}
  for(let i=0;i<100;i++)room.snapshot();
  bytes=copies=0;const start=performance.now();
  for(let i=0;i<1000;i++)room.snapshot();
  console.log({spectators:n,usPerSnapshot:Math.round(performance.now()-start),copies:copies/1000,MBps:Math.round(bytes*.00000003*100)/100});
  assert.equal(copies,(n+4)*1000)
 }
 assert.deepEqual(errors,[])
}finally{room?.stopTimer();await browser.close()}
