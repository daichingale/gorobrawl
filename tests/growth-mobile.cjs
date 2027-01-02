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
   assert.equal(await page.locator('#onlineDraw [value=growth]').count(),0);
   await page.locator('[data-control="localDraw"] button').first().tap();
   await page.locator('#choicePanel button').filter({hasText:'進化戦'}).tap();
   assert.match(await page.locator('#drawHint').innerText(),/紅蓮.*蒼天/);
   await page.locator('.edit-match').tap();
   assert.match(await page.locator('.edit-match').textContent(),/進化戦/);
   await page.locator('#start').tap();
   await page.waitForFunction(()=>scene==='game'&&match?.count<270);
   const result=await page.evaluate(()=>{
    const m=match,[a,b]=m.players;
    m.count=0;m.frame=100;
    const hit=(p,q,dmg,air=false,remote=false)=>{
     q.inv=q.dead=q.dodge=q.stun=0;q.guard=false;q.attack=null;p.ground=!air;
     return applyHit(m,p,q,{kind:'attack',dir:'side',air,dmg,k:3,growth:.08,angle:-.4,face:1,remote},{x:q.x,y:q.y})
    };
    hit(a,b,26);
    const before=m.growth.map(g=>[g.level,g.path]);
    hit(a,b,4,true,true);
    const delayed=m.growth[0].path;
    a.damage=35;
    hit(a,b,5);
    const healed=a.damage;
    hit(a,b,5);
    const blocked=a.damage;
    m.frame+=125;
    hit(a,b,12);
    const recovered=a.damage;
    b.jumps=0;
    hit(b,a,6,true);
    const jumps=b.jumps;
    b.jumps=0;
    hit(b,a,6,true);
    const limit=b.jumps;
    hit(a,b,85);
    hud();
    const stock=$('s0'),label=stock.textContent;
    const reset=chooseGrowth(newMatch(m.s),'growth').growth[0].xp;
    const challenge=!!chooseGrowth(newMatch({...m.s,challenge:1}),'growth').growth;
    $('localDraw').value='fixed';
    return {before,delayed,healed,blocked,recovered,jumps,limit,paths:m.growth.map(g=>g.path),
     label,reset,challenge,normal:!!chooseGrowth(newMatch(m.s),$('localDraw').value).growth}
   });
   assert.deepEqual(result.before,[[2,''],[1,'']]);
   assert.equal(result.delayed,'');
   assert.deepEqual([result.healed,result.blocked,result.recovered],[33,33,31]);
   assert.deepEqual([result.jumps,result.limit],[1,0]);
   assert.deepEqual(result.paths,['紅蓮','蒼天']);
   assert.match(result.label,/Lv4 紅蓮/);
   assert.deepEqual([result.reset,result.challenge,result.normal],[0,false,false]);
   assert.deepEqual(errors,[]);console.log('PASS',edition||'goro','growth selection, branches, cooldowns, level cap, rematch, exclusions');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
