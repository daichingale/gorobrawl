const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});const errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 await p.route('https://**/*',r=>r.abort());await p.goto(pathToFileURL(path.resolve('public/index.html')).href);
 const data=await p.evaluate(()=>{
  changeMode('cpu');$('variantLocal').value='assist';$('start').click();match.count=0;
  const [a,b]=match.players;
  for(let i=0;i<32;i++)battleLab.learn(match,{special:true,y:-1});
  a.damage=60;battleLab.live(match,[blank(),blank()]);draw(match,c,true);
  const called=a.ally?.type;endToMenu();$('ghostOn').checked=true;$('variantLocal').value='danger';$('start').click();match.count=0;
  const reply=battleLab.ghost(match,match.players[1],match.players[0],2);
  battleLab.live(match,[blank(),blank()]);return [called,match.s.ghost,reply.special,reply.y,match.players[0].damage]
 });
 assert.deepEqual(data,[1,true,true,-1,100]);assert.deepEqual(errors,[]);console.log('PASS ghost, special direction, summon, drawing and danger')
 }finally{await b.close()}
})()
