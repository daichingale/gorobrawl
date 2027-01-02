// The gate uses only an opaque combat silhouette. Reveal the portrait atlas
// and name after victory. A late image must never paint the next challenge.
function arrivalArt(id,phase){
 const el=$('ceremony'),art=$('ceremonyArt'),ctx=art.getContext('2d');
 const reveal=phase==='reveal',f=FIGHTERS[id];
 const stamp=art.arrival={};
 art.width=640;art.height=540;
 $('arrivalCaption').textContent=reveal?'FIGHTER UNLOCKED':'CHALLENGER';
 $('arrivalName').textContent=reveal?brawlDisplayName(f):'挑戦者';
 $('arrivalImpact').textContent=reveal?'参戦!!':'出現!!';
 if(el.style?.setProperty){
  insignia(el,id);
  el.style.setProperty('--arrival-name',Math.min(.93,5/Array.from($('arrivalName').textContent).length)+'em')
 }
 function paint(){
  if(art.arrival!==stamp)return;
  ctx.clearRect(0,0,640,540);
  if((f.banner||f.regalia||f.coast)&&reveal&&typeof Image==='function'){
   const {img,cols,x,y,flip}=travellerAtlas(f);
   if(!img.complete){img.addEventListener('load',paint,{once:true})}
   else if(img.naturalWidth){
    ctx.save();ctx.translate(320,270);ctx.scale(-flip,1);
    const cell=img.naturalWidth/cols;
    ctx.drawImage(img,x*cell+2,y*cell+2,cell-4,cell-4,-295,-295,590,590);ctx.restore();
    el.classList.add('arrivalPortrait');return
   }
  }
  const p=fighter(1,id,0,0,1);p.face=-1;p.ground=true;
  avatar(ctx,p,320,470,(f.banner||f.coast)?3.5:4.7,-1,0,false)
 }
 el.classList.remove('arrivalPortrait');
 if((f.banner||f.coast)&&!reveal&&typeof drawTravellerPlayer!=='undefined'){
  const img=drawTravellerPlayer.warm?.(drawTravellerPlayer.idFor(f));
  if(img&&!img.complete)img.addEventListener('load',paint,{once:true})
 }
 paint();
 if(typeof Audio==='function'){
  musicDirector?.leave(true);
  victoryTheme(id,false,reveal?'/audio/glory.mp3':'/audio/omen.mp3',false)
 }
}
// Royal forms bypass the challenger battle. Reveal only newly gained forms
// after the movie, then restore the normal challenge button and return flow.
function celebrateRoyals(ids,done){
 const el=$('ceremony'),button=$('ceremonyContinue');
 let i=0;
 function advance(){
  stopResultMusic();
  el.hidden=true;$('ceremonyArt').arrival=null;
  if(i===ids.length){
   button.onclick=dismissCeremony;done();$('expReturn').focus?.();return
  }
  const id=ids[i++];
  el.dataset.phase='reveal';
  arrivalArt(id,'reveal');
  $('ceremonyTitle').textContent=brawlDisplayName(FIGHTERS[id])+'参戦！！';
  $('ceremonyText').textContent='新たな姿で、次の戦いへ。';
  button.textContent='続ける';button.onclick=advance;
  el.hidden=false;button.focus?.()
 }
 advance()
}
export function arrival(html){
 const banner=`<div class="arrivalCopy" aria-hidden="true"><div id="arrivalCaption"></div>
 <div id="arrivalName"></div><div id="arrivalImpact"></div></div>`;
 return html.replace('<h2 id="ceremonyTitle">',banner+'<h2 id="ceremonyTitle">')
 .replace('function showCeremony(id,phase){',()=>celebrateRoyals.toString()+'\n'+arrivalArt.toString()+'\nfunction showCeremony(id,phase){')
 .replace(/ const art=\$\('ceremonyArt'\).*\n/,' arrivalArt(id,phase);\n')
 .replace("function dismissCeremony(){","function dismissCeremony(){if(ceremonyMatch){stopResultMusic();$('ceremonyArt').arrival=null}")
 .replace('</head>',()=>'<style>'+skin+'</style></head>')
}
const skin=`
#ceremony{--ink:#48051c;--flare:#ef233f;--light:#ffb289;isolation:isolate;z-index:1100;padding:0;background:#06060c;overflow:hidden;touch-action:manipulation}
#ceremony[data-phase=reveal]{--ink:#10294b;--flare:#076ba2;--light:#87fbff}
#ceremony:before,#ceremony:after{content:'';position:absolute;inset:0;pointer-events:none}
#ceremony:before{z-index:-2;background:radial-gradient(ellipse at 69% 48%,white 0%,var(--light) 6%,transparent 33%),repeating-conic-gradient(from 14deg at 69% 48%,#fff2 0deg,transparent 1.4deg 8deg,#ffd99921 9deg 9.5deg,transparent 10deg 19deg),linear-gradient(140deg,#080610 1%,var(--ink) 33%,var(--flare) 68%,var(--ink));clip-path:polygon(0 15%,100% 4%,100% 85%,0 96%);animation:arrivalCut .34s ease-out}
#ceremony:after{background:linear-gradient(102deg,transparent 40%,#fff8 48%,white 49%,transparent 54%);transform:translateX(110%);animation:arrivalGlint .52s .15s both}
#ceremony .ceremony-card{padding:0;border:0;isolation:isolate;display:grid;align-items:center;justify-items:center;grid-template-columns:48% 52%;grid-template-rows:1fr auto auto;box-sizing:border-box;width:min(1080px,96vw);height:min(90dvh,715px);background:none;box-shadow:none}
#ceremony .ceremony-card:before{content:'';position:absolute;width:min(63vw,95vh);aspect-ratio:1;left:72%;top:43%;transform:translate(-50%,-50%);background:var(--seal) center/contain no-repeat;opacity:.38;animation:arrivalTurn 22s linear infinite;z-index:-1}
#ceremony .ceremony-card:after{content:'';position:absolute;inset:-8vh -40vw;pointer-events:none;background:repeating-linear-gradient(-13deg,transparent 0 78px,#fff2 79px,transparent 80px 95px,#ffe8ab50 96px,transparent 98px 143px);animation:arrivalSpeed .62s ease-out both;z-index:-1}
#ceremony #ceremonyTitle{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
#ceremony #ceremonyArt{grid-area:1/2;width:min(62vw,calc((93dvh - 90px)*1.18),638px);height:auto;animation:arrivalSlam .56s cubic-bezier(.18,.85,.15,1.12) both;filter:drop-shadow(0 8px 15px #03061299)}
#ceremony[data-phase=intro] #ceremonyArt{filter:brightness(0) drop-shadow(0 0 4px #fff) drop-shadow(0 0 22px var(--light))}
#ceremony.arrivalPortrait #ceremonyArt{mask-image:radial-gradient(ellipse,#000 44%,transparent 70%)}
.arrivalCopy{grid-area:1/1;position:relative;width:100%;transform:rotate(-6deg);font:900 min(8.7vw,15vh,104px)/1.04 system-ui,sans-serif;letter-spacing:-.05em;text-shadow:0 .07em #090611,0 .1em .18em #0c091c;animation:arrivalType .45s .13s both;z-index:1}
#arrivalCaption{font:bold .23em/2 Georgia;letter-spacing:.22em;color:#ffe5b6;background:linear-gradient(90deg,transparent,#080913df 15% 85%,transparent);margin:0 auto .42em}
#arrivalName{color:#fff;font-style:italic;font-size:var(--arrival-name,.93em);white-space:nowrap}
#arrivalImpact{font-size:1.28em;color:#ffd25b;font-style:italic;letter-spacing:-.09em;animation:arrivalStamp .33s .39s both}
#ceremony #ceremonyText{grid-area:2/1/3/-1;color:white;margin:0 0 10px;padding:4px 16px;font:bold clamp(12px,2.8vw,16px)/1.6 system-ui;background:linear-gradient(90deg,transparent,#080a13df 12% 88%,transparent);text-shadow:0 1px 3px #000}
#ceremony #ceremonyContinue{grid-area:3/1/4/-1;min-height:46px;font-weight:900;letter-spacing:.18em;background:linear-gradient(#fff0bd,#deb264);color:#211322;border:1px solid #ffeaa2;border-radius:3px}
@media(orientation:portrait){
 #ceremony:before{inset:-8% -40% -6% -95%;transform:translateX(-4%)}
 #ceremony .ceremony-card{grid-template-columns:minmax(0,1fr);grid-template-rows:1fr auto auto auto;height:min(92dvh,970px)}
 #ceremony .ceremony-card:before{left:50%;top:31%;width:110vw}
 #ceremony #ceremonyArt{grid-area:1/1;width:min(104vw,54dvh);margin-bottom:-3vh}
 #ceremony .arrivalCopy{grid-area:2/1;font-size:min(15vw,8dvh);margin:-4dvh 0 2.8dvh}
 #ceremony #ceremonyText{grid-area:3/1}
 #ceremony #ceremonyContinue{grid-area:4/1}
}
@keyframes arrivalCut{from{clip-path:polygon(0 49%,100% 41%,100% 42%,0 50%)}}
@keyframes arrivalSlam{from{opacity:0;transform:translateX(24%) scale(1.55)}}
@keyframes arrivalStamp{from{opacity:0;transform:scale(2.2)}}
@keyframes arrivalGlint{from{transform:translateX(-110%)}}
@keyframes arrivalTurn{to{transform:translate(-50%,-50%) rotate(360deg)}}
@keyframes arrivalSpeed{from{transform:translateX(-40%)}to{opacity:.25}}
@keyframes arrivalType{from{transform:translateX(-85%) rotate(-6deg);opacity:0}}
@media(prefers-reduced-motion:reduce){#ceremony *,#ceremony:before,#ceremony:after,#ceremony .ceremony-card:before,#ceremony .ceremony-card:after{animation:none!important}}
`;
