// Run after npm run build when a base fighter's art changes. Bump the
// atlas revision in the URL and offline build when replacing the file.
const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']});
 try{
  let sheet;
  for(const edition of ['arena/','','ness/']){
   const page=await browser.newPage({viewport:{width:393,height:770},isMobile:true,hasTouch:true});
   await page.route('**/*',r=>r.request().isNavigationRequest()?
    r.fulfill({path:'public/'+edition+'index.html',contentType:'text/html; charset=utf-8'}):r.abort());
   await page.goto('https://brawl.test/'+edition);
   const data=await page.evaluate(()=>{
    const a=document.createElement('canvas'),w=156,h=126;
    a.width=w*6;a.height=h*6;
    const ctx=a.getContext('2d');
    for(let i=0;i<36;i++){
     ctx.save();ctx.translate((i%6)*w,Math.floor(i/6)*h);
     ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
     arenaPortrait(ctx,i,w,h);ctx.restore()
    }
    return a.toDataURL('image/webp',.95)
   });
   assert(data.startsWith('data:image/webp;base64,'));
   sheet??=data;
   assert.equal(data===sheet,true,'Base art differs in '+edition);
   await page.close()
  }
  fs.writeFileSync('assets/eldias/roster-36-v1.webp',Buffer.from(sheet.split(',')[1],'base64'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
