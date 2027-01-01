const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});const errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 await p.addInitScript(()=>{
  window.reads=window.writes=0;
  for(const [method,key] of [['get','reads'],['put','writes']]){
   const original=IDBObjectStore.prototype[method];
   IDBObjectStore.prototype[method]=function(...args){
    if(this.name==='clips')window[key]++;
    return original.apply(this,args)
   }
  }
 });
 await p.route('https://**/*',r=>r.abort());await p.goto(pathToFileURL(path.resolve('public/index.html')).href);
 assert(await p.evaluate(()=>{
  $('arenaTitleBattle').click();document.querySelector('#roster [data-slot="0"]').click();$('start').click();match.count=0;match.left=270;
  for(let i=0;i<270;i++){step(match,[blank(),blank()]);window.duelFilm.sample(match,match)}
  for(let n=0;n<4;n++)window.duelFilm.sample(match,match);
  showOverlay(true);return match.over&&!$('filmResult').hidden
 }));
 await p.waitForFunction(()=>$('filmNote').textContent.includes('保存済み'),null,{timeout:3000});
 assert.equal(await p.evaluate(()=>window.writes),1);
 // A result remains playable after the full in-memory copy has been released.
 await p.evaluate(()=>$('filmResult').click());
 await p.waitForFunction(()=>$('filmBox').open);
 assert.equal(await p.evaluate(()=>window.reads),1);
 await p.reload();await p.waitForFunction(()=>!$('filmLast').hidden,null,{timeout:3000});
 assert.equal(await p.evaluate(()=>window.reads),0);
 await p.evaluate(()=>{$('arenaTitleBattle').click();$('filmLast').click()});
 await p.waitForFunction(()=>$('filmBox').open);
 assert.equal(await p.evaluate(()=>window.reads),1);
 assert(await p.evaluate(()=>{
  $('filmBest').click();$('filmRewind').click();$('filmSide').value='1';$('filmTry').click();const before=match.frame;
  window.duelFilm.tick(.05);const advanced=match.frame>before&&window.duelFilm.playing;
  $('filmRetry').click();const reset=match.frame===before;$('exit').click();
  return advanced&&reset&&scene==='menu'&&mode==='cpu'
 }));
 // Leave and come straight back before IndexedDB delivers the previous read.
 await p.evaluate(()=>{$('filmLast').click();$('arenaTitleHome').click();$('arenaTitleBattle').click()});
 await p.waitForFunction(()=>!$('filmLast').disabled);
 assert.equal(await p.evaluate(()=>$('filmBox').open),false);
 assert.deepEqual(errors,[]);console.log('PASS clip save, reload, highlight, rewind, player two, branch reset and leave')
 }finally{await b.close()}
})()
