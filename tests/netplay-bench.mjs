// Run this same file against the built baseline or candidate by setting GAME_ROOT.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
const root=resolve(process.env.GAME_ROOT||'.');
const load=path=>import(pathToFileURL(resolve(root,path)));
const {NS}=await load('tests/room-harness.mjs');
const {default:worker,GameRoom,DailyGate}=await load('src/worker.mjs');
const {step,blank,newMatch}=await load('src/engine.mjs');
const origin='https://localhost',env={PAGES_ORIGIN:origin};
env.GATE=NS(DailyGate,env);env.ROOMS=NS(GameRoom,env);
async function join(query){
 const res=await worker.fetch(new Request(origin+'/arena/room'+query,{headers:{Upgrade:'websocket',Origin:origin}}),env);
 assert.equal(res.status,101);return res.webSocket
}
function game(c){
 const code=c.messages.find(m=>m.type==='room').room.code;
 const room=env.ROOMS.objects.get('arena:'+code).instance;
 return {room,add:()=>join('?code='+code),send:(ws,type,data={})=>room.webSocketMessage(ws.peer,JSON.stringify({type,...data}))}
}
async function bandwidth(){
 const random=Math.random;
 const host=await join('?create=1'),{room,add,send}=game(host),clients=[host];
 await send(host,'rules',{multi:true});
 while(clients.length<4)clients.push(await add());
 for(const [seat,ws] of clients.entries())await send(ws,'seat',{seat,fighter:seat});
 const seats=clients.map((_,i)=>({type:i,label:'Bench '+i,bot:false}));
 const options={arena:true,mode:'online',party:'stock',stage:0,seconds:180,stocks:3,seats,seed:78591};
 for(const count of [0,4,8,16]){
  while(clients.length<4+count){const ws=await add();clients.push(ws);await send(ws,'watch')}
  let bytes=[0,0],copies=[0,0],full=0,us=0;
  for(const [i,c] of clients.entries()){
   c.peer.send=raw=>{
    const k=+(i>=4);bytes[k]+=Buffer.byteLength(raw);copies[k]++;
    if(!i&&raw.startsWith('{"type":"snapshot"'))full++
   };
   await send(c,'stream',{v:1})
  }
  let seed=2468;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  room.streamBase=null;const m=room.match=newMatch(options);m.count=0;room.matchId='01234567-0123-4abc-8def-00000000000'+count%10;
  const duration=20;
  for(let f=0;f<60*duration;f++){
   const inputs=m.players.map((p,i)=>{
    const a=blank(),t=f+11*i;
    a.x=Math.abs(p.x-480)>80?Math.sign(480-p.x):t%90<45?1:-1;
    a.attack=t%33===0;a.special=t%117===0;a.jump=t%139===0;a.guard=t%97<6;return a
   });
   step(m,inputs);room.ticks=f+1;
   if(f%2){
    const t=performance.now();room.snapshot();us+=performance.now()-t
   }
  }
  assert(!m.over);assert.deepEqual(copies,[2400,600*count]);
  console.log(JSON.stringify({count,bytes,copies,full,totalMBps:(bytes[0]+bytes[1])/duration/1e6,us:Math.round(us*1000/600),state:m.players.map(p=>[p.x,p.lives,p.damage])}));
  room.match=null;Math.random=random
 }
}
async function responsiveness(){
 const {chromium}=createRequire(import.meta.url)('playwright');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu']});
 let room,rtt=50,variable=false,resyncs=0,inputBytes=0,epoch=0;
 const errors=[];
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:844,height:390}});
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({path:resolve(root,'public/arena/index.html'),contentType:'text/html; charset=utf-8'}):r.abort());
  await page.routeWebSocket(/\/arena\/room/,async route=>{
   const c=await join('?create=1'),g=game(c);room=g.room;
   // Preserve WebSocket ordering under jitter on both directions.
   const pipe=cb=>{
    const fifo=[];
    let last=0;
    function drain(){
     const now=performance.now();
     while(fifo.length&&fifo[0].at<=now+.5)cb(fifo.shift().raw);
     if(fifo.length)setTimeout(drain,Math.max(1,Math.round(fifo[0].at-now)))
    }
    return raw=>{
     const now=performance.now(),slot=Math.floor((now-epoch)*.06);
     const extra=variable?[0,8,40,4,25,0,65,0,5,0][slot%10]:0;
     last=Math.max(last,now+rtt/2+extra);
     fifo.push({raw,at:last});
     if(fifo.length===1)setTimeout(drain,Math.round(last-now))
    }
   };
   c.peer.send=pipe(raw=>route.send(raw));
   route.onMessage(pipe(raw=>{if(raw.startsWith('{"type":"stream"'))resyncs++;if(raw.startsWith('{"type":"input"'))inputBytes+=Buffer.byteLength(raw);room.webSocketMessage(c.peer,raw)}));
   for(const m of c.messages)c.peer.send(JSON.stringify(m));
   await g.send(c,'rules',{multi:true,rotation:'fixed'});room.meta.stage=0;
   for(let seat=1;seat<4;seat++){
    const guest=await g.add();guest.peer.send=()=>{};
    await g.send(guest,'seat',{seat,fighter:seat})
   }
  });
  await page.goto(origin+'/arena/');
  await page.evaluate(()=>{$('arenaTitleOnline').click();connectRoom(true)});
  await page.waitForFunction(()=>roomState?.seats[3]);
  await page.evaluate(()=>arenaSeat(0));await page.waitForFunction(()=>onlineSeat===0);
  for(const c of room.seats)await room.webSocketMessage(c.ws,JSON.stringify({type:'start'}));
  assert(room.running());room.match.count=0;
  await page.waitForFunction(()=>scene==='game'&&match.frame>5);
  for(const condition of [50,100,200,'jitter']){
   epoch=performance.now();variable=condition==='jitter';rtt=variable?200:condition;await wait(550);resyncs=inputBytes=0;
   const results=await page.evaluate(async n=>{
    const sleep=ms=>new Promise(done=>setTimeout(done,ms));
    const rawDraw=draw,out=[];
    let trial=null;
    draw=function(m,...args){
     const x=m.players[0].x;
     const result=rawDraw(m,...args);
     if(trial){
      const dt=Math.round(performance.now()-trial.t);
      if(!trial.first&&(x-trial.x)*trial.dir>.05)trial.first=dt;
      if(!trial.confirmed&&(onlineLatest.players[0].x-trial.x)*trial.dir>.05)trial.confirmed=dt
     }
     return result
    };
    try{
     for(let i=0;i<n;i++){
      const p=onlineLatest.players[0],dir=p.x<300?1:p.x>580?-1:i%2?-1:1;
      if(!p.ground||Math.abs(p.vx)>.02||p.dead)throw Error('unstable start '+[p.x,p.vx,p.dead]);
      const code=dir===1?'KeyD':'KeyA';
      trial={x:p.x,dir,t:performance.now()};
      document.body.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));
      await sleep(100);
      document.body.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}));
      await sleep(830+((i*7)%16));
      if(!trial.first||!trial.confirmed)throw Error('missing input '+JSON.stringify([trial,onlineLatest.players[0].x,match.frame]));
      out.push([trial.first,trial.confirmed]);trial=null
     }
    }finally{draw=rawDraw}
    return out
   },Number(process.env.SAMPLES||12));
   const summary=i=>{
    const a=results.map(pair=>pair[i]).sort((a,b)=>a-b),n=a.length;
    return [(a[Math.floor((n-1)/2)]+a[Math.floor(n/2)])/2,a.at(-1)]
   };
   console.log(JSON.stringify({condition,visible:summary(0),confirmed:summary(1),inputBytes,resyncs,results}));
   assert.equal(resyncs,0);assert.deepEqual(errors,[])
  }
 }finally{room?.stopTimer();await browser.close()}
}
if(!process.env.INPUT_ONLY)await bandwidth();
if(!process.env.LOAD_ONLY)await responsiveness();
