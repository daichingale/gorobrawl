const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});const errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 await p.route('https://**/*',r=>r.abort());await p.goto(pathToFileURL(path.resolve('public/index.html')).href);
 assert(await p.evaluate(()=>{
  changeMode('cpu');$('start').click();match.count=0;match.left=270;
  for(let i=0;i<270;i++){step(match,[blank(),blank()]);window.duelFilm.sample(match,match)}
  showOverlay(true);return match.over&&!$('filmResult').hidden
 }));
 await p.evaluate(()=>$('filmResult').click());
 await p.waitForFunction(()=>$('filmNote').textContent.includes('保存済み'),null,{timeout:3000});
 await p.reload();await p.waitForFunction(()=>!$('filmLast').hidden,null,{timeout:3000});
 assert(await p.evaluate(()=>{
  $('filmLast').click();$('filmBest').click();$('filmRewind').click();$('filmSide').value='1';$('filmTry').click();const before=match.frame;
  window.duelFilm.tick(.05);const advanced=match.frame>before&&window.duelFilm.playing;
  $('filmRetry').click();const reset=match.frame===before;$('exit').click();
  return advanced&&reset&&scene==='menu'&&mode==='cpu'
 }));
 assert.deepEqual(errors,[]);console.log('PASS clip save, reload, highlight, rewind, player two, branch reset and leave')
 }finally{await b.close()}
})()
