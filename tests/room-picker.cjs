const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu']});
 try{
  for(const edition of ['','ness/']){
   const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
   await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({path:'public/'+edition+'index.html',contentType:'text/html; charset=utf-8'}):r.abort());
   await page.goto('https://localhost/'+edition);
   const result=await page.evaluate(()=>{
    $('arenaTitleOnline').click();
    const card=i=>$('arenaOnlinePickerGrid').querySelector('[data-fighter="'+i+'"]');
    const select=$('onlineFighter'),base=[...select.options].filter(o=>!o.disabled).map(o=>Number(o.value));
    syncRoomPool([...base,16,41]);
    openArenaOnlinePicker('onlineFighter');
    const visible=!!card(41)&&!card(41).disabled&&!card(16).disabled&&!card(40);
    card(41).click();
    const choice=select.value;
    openArenaOnlinePicker('onlineFighter');syncRoomPool(base);
    const removed=!card(41)&&select.value!=='41'&&!unlockedFighter(41);
    closeArenaOnlinePicker();syncRoomPool(null);
    return [visible,choice,removed,!!onlineOption(select,41)]
   });
   assert.deepEqual(result,[true,'41',true,false]);
   console.log('PASS temporary online picker',edition||'goro');await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
