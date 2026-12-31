const {chromium}=require('playwright'), path=require('path'), {pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu']});
 try{
 for(const file of ['public/index.html','public/arena/index.html']){
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('https://**/*',r=>r.abort());
 await p.goto(pathToFileURL(path.resolve(file)).href);
 assert.deepEqual(await p.evaluate(()=>{
   $('padPref').click();const ok=[0,1,2].map(i=>{$('pad'+i).click();return !$('padSave').disabled});
   $('padScale').value=110;$('padScale').oninput();$('padSave').click();changeMode('cpu');$('start').click();return ok
 }),[true,true,true]);
 assert(await p.evaluate(()=>[...document.querySelectorAll('#touchButtons button')].every(b=>{
  const r=b.getBoundingClientRect();return b.classList.contains('movedPad')&&r.bottom<=innerHeight&&r.left>0&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b
 })));
 await p.reload();
 const actual=await p.evaluate(()=>{
  const custom=document.querySelectorAll('#touchButtons .movedPad').length;
  $('padPref').click();$('padReset').click();
  openOnline();onlineId='me';onlineSeat=-1;
  const seats=['first','second'].map((id,seat)=>({id,seat,fighter:seat,avatar:seat,label:id,zone:'ring'}));
  const me={id:onlineId,seat:-1,zone:'watch',label:'Me',fighter:0,avatar:0};
  roomState={hostId:'first',code:'ABCDEFAABBCC',draw:'fixed',stage:0,seconds:300,stocks:3,multi:false,rotation:'loser',running:true,members:[...seats,me],seats,queue:[me]};
  const sent=[];roomSocket={readyState:1,send(s){sent.push(JSON.parse(s).type)}};
  renderRoom();$('queueTrain').click();const training=roomPractice&&mode==='training'&&benchIndex()===0;
  roomState.running=false;roomState.queue=[];onlineSeat=1;me.seat=1;roomState.seats[1]=me;renderRoom();
  const called=scene==='lobby'&&!roomPractice;
  onlineLatest=newMatch({mode:'online',arena:true,stage:0,p1:0,p2:1,stocks:3,level:2,seed:1});enterOnlineMatch();match.over=true;match.winner=0;showOverlay(true);renderRoom();
  const quick=!$('quickReady').hidden;$('quickReady').click();
  return [custom,training,called,quick,sent.filter(t=>['start','zone','queue'].includes(t))]
 });
 assert.deepEqual(await p.evaluate(()=>{roomState.members[0].wins=3;roomState.members.at(-1).duels=[['first',1,2]];renderRoom();mode='online';scene='game';onlineSeat=-1;match.over=false;window.ringGallery.update(match,true);$('focusWatch').click();return [$('rivalBanner').textContent,$('standings').rows[1].cells[1].textContent,$('focusWatch').textContent.slice(0,2)]}),['宿敵　first　1勝 2敗','⚔ first','P2']);
 assert.deepEqual(actual,[6,true,true,true,['start']]);assert.deepEqual(errors,[]);console.log('PASS',file,actual);await p.close()
 }
 }finally{await browser.close()}
})()
