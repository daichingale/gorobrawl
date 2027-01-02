// Exercise the actual built combat hooks and the mobile rule picker together.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),gamePage=require('./game-page.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  for(const edition of ['arena/','','ness/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:375,height:740}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(7000);
   await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill(gamePage(edition)):r.abort());
   await page.goto('https://game.test/'+edition);
   await page.locator('#arenaTitleBattle').tap();
   await page.locator('#roster [data-slot="0"]').tap();
   await page.locator('.edit-match').tap();
   assert.equal(await page.locator('#localDraw').inputValue(),'fixed');
   assert.equal(await page.locator('#onlineDraw [value=night]').count(),0);
   await page.locator('[data-control="localDraw"] button').first().tap();
   await page.locator('#choicePanel button').filter({hasText:'百鬼夜行'}).tap();
   assert.match(await page.locator('#drawHint').innerText(),/大将.*12秒/);
   await page.locator('.edit-match').tap();
   assert.match(await page.locator('.edit-match').textContent(),/百鬼夜行/);
   await page.locator('#start').tap();
   await page.waitForFunction(()=>scene==='game'&&match?.count<270);
   const result=await page.evaluate(()=>{
    const check=(ok,text)=>{if(!ok)throw Error(text)};
    const make=(mode='cpu',properties={})=>{
     const m=newMatch({mode,stage:0,p1:0,p2:1,stocks:3,seconds:300,...properties});
     m.count=0;nightBegin(m,'night');return m
    };
    check(!make('local').night&&!make('online').night&&!make('training').night&&!make('cpu',{challenge:1}).night,'mode isolation');
    const el=make(),[hero,boss]=el.players;
    el.left=1;step(el,[blank(),blank()]);
    check(el.over&&el.winner===1&&el.reason.includes('時間切れ'),'timeout');
    const loss=make();loss.players[0].lives=1;loss.players[0].y=2000;
    step(loss,[blank(),blank()]);
    check(loss.over&&loss.winner===1&&loss.reason.includes('力尽きた'),'loss');
    const duel=make(),player=duel.players[0],n=duel.night;
    for(let i=0;i<40;i++)step(duel,[blank(),blank()]);
    check(n.spirits.length===1,'first spirit');
    const ghost=n.spirits[0];
    player.inv=0;
    for(let j=0;j<300&&!ghost.wind;j++){duel.frame++;nightTick(duel)}
    check(ghost.wind>0,'warning');
    const target=ghost.tx;player.x+=45;nightTick(duel);
    check(ghost.tx===target,'locked aim');
    const strike=()=>Object.assign(ghost,{x:player.x,y:player.y-24,rush:2,wind:0,vx:0,vy:0});
    strike();player.dodge=5;nightTick(duel);
    check(player.damage===0&&n.down===0,'dodge');
    strike();player.dodge=0;player.guard=true;player.guardAge=9;nightTick(duel);
    check(player.damage===0&&n.down===0,'guard');
    strike();player.guardAge=1;nightTick(duel);
    check(n.down===1&&player.damage===0,'parry');
    strike();n.spirits.push(ghost);player.guard=false;nightTick(duel);
    check(player.damage>0,'unblocked');
    const melee=make(),fighter0=melee.players[0];
    fighter0.ground=true;
    const swipe=move(fighter0,'attack','side',1);
    swipe.t=swipe.start;fighter0.attack=swipe;
    const box=hitbox(fighter0,swipe);
    melee.night.spirits.push({x:box.x,y:box.y,r:18,tint:'#fff'});
    combat(melee);check(melee.night.down===1,'normal melee collision');
    const prev=n.down;
    hitCourseProjectile(duel,{p:1,x:ghost.x+90,y:ghost.y,a:{dmg:5}},ghost.x-90,ghost.y);
    check(n.down===prev,'enemy projectile');
    hitCourseProjectile(duel,{p:0,x:ghost.x+90,y:ghost.y,a:{dmg:5}},ghost.x-90,ghost.y);
    check(n.down===prev+1,'swept projectile');
    const m=match,[a,b]=m.players;
    check(m.night?.wave===1,'selected');
    m.count=0;m.left=18000;
    let max=0;
    const cv=document.createElement('canvas');cv.width=960;cv.height=540;
    const ctx=cv.getContext('2d');
    for(let w=1;w<=10;w++){
     const state=m.night;
     check(state.wave===w&&state.captain&&!b.dead,'captain '+w);
     if(w%2)ko(m,b);
     check(!m.over,'early KO');
     for(let t=0;t<800&&state.down<(w-1)*10+9+(w%2);t++){
      m.frame++;nightTick(m);
      max=Math.max(max,state.spirits.length);
      if(state.spirits.length&&(state.spirits.length===4||t%120===119)){
       nightDraw(m,ctx);
       hitCourseTargets(m,{x:400,y:200,r:1500},0,0)
      }
     }
     check(state.issued===9&&!state.spirits.length,'all spirits '+w);
     if(w%2===0)b.damage=state.limit;
     const left=m.left;a.damage=65;nightTick(m);
     check(state.down===10*w,'score '+w);
     if(w===10)break;
     check(m.left===left+720&&a.damage===45&&state.rest>0,'reward');
     for(let k=0;k<64;k++){m.frame++;nightTick(m)}
    }
    hud();
    check(m.over&&m.winner===0&&m.night.down===100,'clear');
    check(max===4&&$('s0').textContent.includes('100/100'),'HUD or cap');
    showOverlay(true);finishCamera.reset();showOverlay(true);
    return {title:$('overlayTitle').textContent,reason:m.reason}
   });
   assert.match(result.title,/完遂/);
   assert.match(result.reason,/100 \/ 100/);
   await page.locator('#rematch').tap();
   await page.waitForFunction(()=>match?.night?.down===0&&!match.over);
   const reset=await page.evaluate(()=>{
    const sheet=nightDraw.faces;
    endToMenu();
    if(!sheet||sheet.width!==0||nightDraw.faces)throw Error('retained mask atlas');
    changeMode('local');refreshDuel();
    return [$('localDraw').value,$('nightOption').hidden]
   });
   assert.deepEqual(reset,['fixed',true]);
   assert.deepEqual(errors,[]);
   console.log('PASS',edition||'goro','night touch, captain, 100 enemies, reward, parry, projectiles, timeout, stock loss, rematch and mode isolation');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
