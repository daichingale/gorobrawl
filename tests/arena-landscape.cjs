const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,ms=5000){let until=Date.now()+ms;while(Date.now()<until){try{let v=await fn();if(v)return v}catch{}await delay(40)}throw Error('Timed out waiting for browser state')}
(async()=>{const profile=fs.mkdtempSync(path.join(os.tmpdir(),'goro-chrome-'));const proc=spawn(process.env.CHROMIUM||'chromium',['--headless','--no-sandbox','--disable-gpu','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});let ws,launchError;proc.on('error',e=>{launchError=e});
try{const port=await wait(()=>fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]).catch(()=>{throw Error('Chromium could not start; set CHROMIUM to an installed executable'+(launchError?' ('+launchError.message+')':''))});let targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});let seq=0,pending=new Map();ws.addEventListener('message',e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}});
const cmd=(method,params={})=>new Promise((resolve,reject)=>{let id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));setTimeout(()=>{if(pending.delete(id))reject(Error(method+' timeout'))},5000).unref()});
const evaluate=async expression=>{let r=await cmd('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
const size=async(w,h)=>cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true,screenOrientation:{type:w>h?'landscapePrimary':'portraitPrimary',angle:w>h?90:0}});
await cmd('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await size(390,844);
await cmd('Page.navigate',{url:pathToFileURL(path.resolve(__dirname,'../public/arena/index.html')).href});await wait(()=>evaluate("document.readyState==='complete'&&!!window.RooftopRumble"));
await evaluate("document.getElementById('start').click();window.__arenaInitialMatch=match;true");
const measure=()=>evaluate(`(()=>{const rect=id=>{let r=(id.startsWith('.')?document.querySelector(id):document.getElementById(id)).getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};return {width:innerWidth,height:innerHeight,scroll:document.documentElement.scrollWidth,arena:rect('arena'),hud:rect('.hud'),clock:rect('clock'),panel:rect('.hud .player'),options:rect('arenaOptionsToggle'),optionsMenu:rect('arenaGameOptions'),p0:rect('p0'),p1:rect('p1'),stick:rect('stick'),a:rect('touchButtons'),b:rect('twinButtons'),same:match===window.__arenaInitialMatch,dual:!document.getElementById('twinButtons').hidden}})()`);
for(const [w,h] of [[568,300],[667,375],[844,390],[932,430],[640,320],[780,325]]){
 await size(w,h);await delay(150);const m=await measure();
 assert(m.same&&m.scroll<=w,JSON.stringify(m));assert(m.arena.height>=Math.min(h-34,(w-8)*9/16)-2,JSON.stringify(m));assert(m.arena.bottom<=h+1);assert(m.stick.bottom<=h&&m.a.bottom<=h&&m.a.right<=w);
 assert(m.hud.height<=32&&m.hud.bottom<=m.arena.top+1&&m.panel.height<=32,JSON.stringify(m));assert(m.options.width>0&&m.optionsMenu.width===0&&m.hud.right<=m.options.left+2,JSON.stringify(m));assert(m.p0.bottom<=m.arena.top&&m.p1.bottom<=m.arena.top);assert(m.stick.right<=m.a.left);
 await evaluate("document.getElementById('arenaOptionsToggle').click();true");const opened=await measure();assert(opened.optionsMenu.width>0&&opened.optionsMenu.right<=w&&opened.arena.height===m.arena.height);await evaluate("document.getElementById('arenaOptionsToggle').click();true");assert((await measure()).optionsMenu.width===0);
 console.log('PASS Arena compact landscape '+w+'×'+h,JSON.stringify(m));
}
await size(390,844);await delay(150);const portrait=await measure();assert(portrait.same&&portrait.arena.width>300&&portrait.scroll<=390&&portrait.options.width===0&&portrait.optionsMenu.width>0);
await evaluate("endToMenu();choose(18);document.getElementById('start').click();window.__arenaInitialMatch=match;true");
await size(844,390);await delay(150);const dual=await measure();assert(dual.dual&&dual.stick.right<=dual.a.left&&dual.a.right<=dual.b.left&&dual.b.right<=844&&dual.b.bottom<=390);
console.log('PASS Arena independent twin pads and portrait return');
}finally{ws?.close();proc.kill();await delay(150);fs.rmSync(profile,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
