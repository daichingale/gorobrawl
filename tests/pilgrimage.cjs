const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const gamePage=require('./game-page.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:393,height:745},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[],loads=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(7000);
  const html=fs.readFileSync(gamePage('arena/').path,'utf8').replace('function afterWin(s,newcomers){',`
   window.simulateClear=(delta)=>{
    for(let i=0;i<8;i++){
     solo(i);state.frame=600+delta;state.remaining-=state.frame;state.players[0].damage=20.5;state.players[0].damage=0;
     state.status='won';finished=true;show('expResult',true);results(state)
    }
   };
   window.testArt=id=>run.present(n('expResult'),id,brawlDisplayName(FIGHTERS[id]),'hard',1,memories[id][2]);
   window.testMovieArt=id=>{
    const reel=mountReel(n('finalPage'),[[0,-1,'','', '']],id,quiet);
    reel.paint(0,0);
    const style=n('finalPage').querySelector('.epShot>div').style;
    const info=[style.backgroundImage,style.backgroundSize,style.backgroundPosition];reel.remove();return info
   };
   window.endMovie=()=>Object.defineProperty(finale.audio,'ended',{value:true});
   function afterWin(s,newcomers){`);
  await page.route('**/*',r=>{
   if(r.request().isNavigationRequest())return r.fulfill({body:html,contentType:'text/html'});
   const path='public'+new URL(r.request().url()).pathname;
   if(path.includes('/honors/'))loads.push(path);
   return fs.existsSync(path)&&fs.statSync(path).isFile()?r.fulfill({path}):r.abort()
  });
  await page.goto('https://brawl.test/arena/');
  const tap=id=>page.tap('#'+id);
  const art=()=>page.waitForFunction(()=>document.querySelector('#expHonors img')?.naturalWidth>0);
  await tap('arenaTitleStory');
  for(const id of [22,23]){
  await page.evaluate(id=>{
   const hero=document.getElementById('expHero');hero.value=String(id);hero.dispatchEvent(new Event('change'))
  },id);
  const initialLoads=loads.length;
  assert.match(await page.textContent('#expEasyHint'),/HARDをクリア/);
  assert.doesNotMatch(await page.textContent('#expEasyHint'),/現在選択できません/);
  for(const delta of [0,-60]){
   await tap('expStoryStart');
   await page.evaluate(n=>simulateClear(n),delta);
   if(!delta)assert.equal(loads.length,initialLoads);
   await tap('scoreNext');await page.waitForSelector('#expFinale[open]');
   assert.equal(await page.locator('#finalHeading').textContent(),id===22?'三つの眼、ひとつの朝':'届かなかった願い');
   await page.waitForFunction(id=>Array.from(document.querySelectorAll('.epShot>div')).some(e=>e.style.backgroundImage.includes('/epilogue/'+id+'.webp')),id);
   assert.ok((await page.locator('#finalLine').textContent()).includes(id===22?'三眼の誓い':'ただ一度の請願'));
   if(delta)await tap('finalSkip');else await page.evaluate(()=>endMovie());
   await page.waitForSelector('#expFinale[open]',{state:'hidden'});
   await page.waitForSelector('#expHonors[data-celebrate]');
   await art();
   assert.equal(await page.isVisible('#expRoad'),false);
   assert.equal(await page.isVisible('#expNext'),false);
   assert.ok(loads.at(-1).endsWith('/honors/'+id+'.webp'));
   assert.deepEqual(await page.locator('#expHonors em').allTextContents(),delta?['新記録','タイ記録','新記録']:['初記録','初記録','初記録']);
   const stats=await page.locator('#expHonors dd').allTextContents();
   assert.ok(stats[0].startsWith(delta?'01:12.00':'01:20.00'));assert.ok(stats[1].startsWith('164.0%'));
   if(!delta)assert.equal(loads.length,initialLoads+1);
   if(!delta||id===22){await tap('expReturn');assert.equal(await page.locator('#expHonors').count(),0)}
  }
  }
  for(const [width,height] of [[393,745],[320,568],[844,390],[1280,800]]){
   await page.setViewportSize({width,height});
   assert.ok(await page.locator('#expReturn').evaluate(e=>e.getBoundingClientRect().top>=document.querySelector('#expHonors').getBoundingClientRect().bottom));
   if(process.env.PREVIEW)await page.screenshot({path:'/tmp/honors-'+width+'.png'});
   assert.ok(await page.locator('#expResult').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'overflow '+width)
  }
  await page.setViewportSize({width:393,height:745});
  for(let id=0;id<52;id++){
   await page.evaluate(id=>testArt(id),id);
   await art();
   assert.equal(await page.locator('#expHonors img').getAttribute('src'),'/eldias/honors/'+id+'.webp');
   assert.equal(await page.locator('#expHonors').count(),1);
   const [movie,size,position]=await page.evaluate(id=>testMovieArt(id),id);
   if(id<42){assert.match(movie,new RegExp('/epilogue/'+id+'\\.webp'));assert.equal(size,'400% 100%');assert.equal(position,'0% center')}
   else if(id<50){assert.match(movie,/banner-eight\.webp/);assert.equal(size,'400% 200%');assert.equal(position,`${Math.round((id-42)%4*100/3*10000)/10000}% ${id<46?0:100}%`)}
   else{assert.match(movie,/coast-pair\.webp/);assert.equal(size,'200% 100%');assert.equal(position,`${(id-50)*100}% center`)}
  }
  await tap('expReturn');assert.equal(await page.locator('#expHonors').count(),0);
  assert.deepEqual(errors,[]);console.log('PASS NKY and OMY each 8 battles, end / skip, improvements, 52 individual images and cleanup')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
