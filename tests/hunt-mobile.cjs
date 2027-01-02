const assert=require('node:assert/strict'),{chromium}=require('playwright');
const gamePage=require('./game-page.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  await roomTest(browser);
  for(const edition of ['arena/','','ness/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:375,height:740}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(4500);
   await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(gamePage(edition)):r.abort());
   await page.goto('https://game.test/'+edition);
   const tap=selector=>page.locator(selector).tap();
   const rule=async pattern=>{
    await tap('[data-control="ptRule"] button');
    await page.locator('#choicePanel button').filter({hasText:pattern}).tap()
   };
   await tap('#arenaTitleBattle');
   await tap('#openParty');
   await rule(/狩猟戦/);
   assert(await page.locator('[data-control="ptContract"]').isHidden());
   assert(await page.locator('[data-control="ptSize"]').isHidden());
   for(const i of [0,2]){
    await page.locator('[data-control="ptBeast"] button').filter({hasText:'P'+(i+1)}).tap();
    assert.equal(await page.locator('#ptPick').isHidden(),i===0);
    await tap('#ptStart');
    await page.waitForFunction(()=>match?.hunt&&match.count<270);
    const result=await page.evaluate(i=>{
     const b=match.players[i];
     match.count=0;b.damage=80;
     return [match.hunt.beast,b.f.regalia,b.lives,match.players.length,!!b.bot]
    },i);
    assert.deepEqual(result,[i,2,3,4,i!==0]);
    await page.waitForFunction(()=>match.hunt.roar>0);
    await page.waitForFunction(()=>$('partyHud').textContent.includes('獣P'));
    await page.evaluate(i=>{
     const b=match.players[i];
     if(i===0)match.left=1;
     else {b.lives=1;b.damage=165}
    },i);
    await page.waitForSelector('#overlay.show');
    assert.match(await page.locator('#overlayTitle').innerText(),i===0?/魔獣が生存/:/狩猟成功/);
    await tap('#back');
    await page.waitForSelector('#partyDialog[open]');
   }
   await rule(/ストック乱闘/);
   assert(await page.locator('#ptHunt').isHidden());
   assert(await page.locator('[data-control="ptContract"]').isVisible());
   await tap('#ptStart');
   await page.waitForFunction(()=>match?.rule==='stock');
   assert(await page.evaluate(()=>!match.hunt&&match.players.every(p=>p.f.size!==2.05)));
   assert.deepEqual(errors,[]);
   console.log('PASS mobile hunt',edition||'goro');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
async function roomTest(browser){
 const {PartyRoom}=await import('../src/party-room.mjs');
 const {CTX}=await import('./room-harness.mjs');
 const room=new PartyRoom(new CTX(),'123456ABCDEF');
 const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:844,height:390}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(5500);
 try{
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(gamePage('arena/')):r.abort());
  await page.routeWebSocket(/\/arena\/party/,route=>{
   const ws=room.connect(new Request(route.url())).webSocket;
   ws.peer.send=msg=>route.send(msg);
   route.onMessage(msg=>room.message(ws.peer,msg));
   for(const data of ws.messages)route.send(JSON.stringify(data))
  });
  await page.goto('https://game.test/arena/');
  await page.evaluate(()=>{
   $('arenaTitleBattle').click();$('openParty').click();$('ptRule').value='hunt';$('ptRule').dispatchEvent(new Event('change',{bubbles:true}));$('ptBeast').value='0';$('ptCreate').click()
  });
  await page.waitForFunction(()=>$('ptSeats').textContent.includes('魔獣'));
  await page.locator('#ptStart').tap();
  await page.waitForFunction(()=>match?.hunt&&match.count<270);
  assert.equal(await page.evaluate(()=>match.players[0].f.size),2.05);
  assert(room.match.players.slice(1).every(p=>p.bot));
  room.match.count=0;room.match.players[0].damage=80;
  await page.waitForFunction(()=>match.hunt.roar>0);
  room.match.left=1;
  await page.waitForSelector('#overlay.show');
  assert(await page.locator('#rematch').isHidden());
  assert.equal(await page.locator('#resultStats .duelScore tr').count(),5);
  await page.locator('#back').tap();
  await page.waitForSelector('#partyDialog[open]');
  assert.deepEqual(errors,[]);
  console.log('PASS hunt WebSocket, CPU seats, online result, return')
 }finally{clearInterval(room.timer);await page.close()}
}
