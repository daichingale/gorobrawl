import {arenaCount} from './arena-roster.mjs';
// Arena-only front-end. No battle-engine or combat-HUD rules are changed.
export function applyArenaPresentation(html,{online=true}={}){
 let h=html;
 function replace(from,to){if(!h.includes(from))throw Error('Presentation marker missing: '+from.slice(0,100));h=h.replace(from,to)}
 replace('2.0 · 永夜の巡礼','2.20 · 永夜の巡礼');
 replace('<div class="version">2.20 · 永夜の巡礼</div></header>','<div class="arena-header-right"><button type="button" id="arenaTitleHome" aria-label="タイトルに戻る">タイトルへ</button><div class="version">2.20 · 永夜の巡礼</div></div></header>');
 replace('<section class="menu" id="menu">',`<section id="arenaTitle" hidden aria-labelledby="arenaTitleLogo">
 <div class="title-scene" aria-hidden="true"></div>
 <div class="title-content">
  <div class="title-heading">
   <div class="title-seal" aria-hidden="true"><i></i></div>
   <h1 id="arenaTitleLogo"><span>BRAWL</span><span>ARENA</span></h1>
   <p class="title-chapter">永夜の巡礼</p>
  </div>
  <nav class="title-nav" aria-label="ゲームモード">
   <section class="title-mode" id="soloMode">
    <button class="title-mode-head" id="arenaTitleSolo" type="button" aria-expanded="true" aria-controls="soloModeItems"><span>ひとり用モード</span><small>CPU対戦・ストーリーモード</small><i aria-hidden="true"></i></button>
    <div class="title-mode-items" id="soloModeItems">
     <button class="title-route" id="arenaTitleBattle" type="button"><span>CPU対戦</span><small>練習・ルール対戦・ひとりで遊ぶ</small><i aria-hidden="true"></i></button>
     <button class="title-route" id="arenaTitleStory" type="button"><span>ストーリーモード</span><small>${arenaCount}の誓い、永夜の巡礼</small><i aria-hidden="true"></i></button>
    </div>
   </section>
   <section class="title-mode" id="partyMode"${online?'':' hidden'}>
    <button class="title-mode-head" id="arenaTitleParty" type="button" aria-expanded="true" aria-controls="partyModeItems"><span>みんな用モード</span><small>友だちと部屋で遊ぶ・協力する</small><i aria-hidden="true"></i></button>
    <div class="title-mode-items" id="partyModeItems">
     <button class="title-route" id="arenaTitleOnline" type="button"><span>みんなで対戦</span><small>部屋を作る・友だちと参加・観戦</small><i aria-hidden="true"></i></button>
     <button class="title-route" id="arenaTitleRaid" type="button"><span>レイドバトル</span><small>最大4人で巨大なボスに挑む</small><i aria-hidden="true"></i></button>
    </div>
   </section>
  </nav>
  <div class="title-secondary"><button id="arenaTitleProfile" type="button">プロフィール</button><button id="arenaTitleRecent" type="button" hidden>前回の部屋に戻る</button></div>
 </div>
 <footer class="title-footer"><span> BRAWL ARENA </span><span>Version 2.20</span></footer>
 </section><section class="menu" id="menu">`);
 replace('<div class="visual"><canvas id="cover" width="660" height="500"></canvas><div class="hero-copy"><div class="tiny">対戦アクション</div><h1>BRAWL<br><span>ARENA</span></h1><p>打ち合え。飛び回れ。生き残れ。</p></div></div>',`<div class="visual arena-preview">
 <canvas id="cover" width="660" height="500" hidden aria-hidden="true"></canvas>
 <div class="preview-halo" aria-hidden="true"></div>
 <div class="preview-top"><span>選択中のファイター</span><b id="arenaPreviewNumber"></b></div>
 <canvas id="arenaPreviewArt" width="320" height="300" aria-hidden="true"></canvas>
 <div class="preview-copy"><p id="arenaPreviewLore"></p><h2 id="arenaPreviewName"></h2><p id="arenaPreviewType"></p><p id="arenaPreviewQuote"></p><button id="arenaPreviewDetail" type="button">伝承・技データを見る</button></div>
 </div>`);
 replace('selected=i;if($(\'onlineFighter\').options?.length)',"selected=i;refreshArenaPreview(i);if($('onlineFighter').options?.length)");
 replace("function endToMenu(){closeArenaFighter();","function endToMenu(){if(typeof drawTravellerPlayer!=='undefined')drawTravellerPlayer.keepTeam(match?.players);setArenaTitle(false);closeArenaFighter();");
 replace("function begin(reuse=false){","function begin(reuse=false){setArenaTitle(false);");
 replace('</script></body></html>','\n'+arenaPresentationClient.toString()+'\narenaPresentationClient();\n'+travellerAtlas.toString()+'\n'+rosterPortrait.toString()+'\n'+travellerPortrait.toString()+'\n'+refreshArenaPreview.toString()+'\n'+setArenaTitle.toString()+'\n</script></body></html>');
 replace('</style>',`\n${presentationCSS}\n</style>`);
 return h;
}
// Separate sheets keep hidden forms out of the normal unlock path. The grid
// and the selected fighter must agree on the crop and facing direction.
function travellerAtlas(f){
 if(f.coast){
  const img=travellerPortrait.coast??=new Image();
  if(!img.src)img.src='/eldias/coast-pair.webp';
  return {img,cols:2,x:f.coast-1,y:0,flip:f.coast===1?1:-1}
 }
 const royal=!!f.regalia,cols=royal?3:4,n=(f.regalia||f.banner)-1;
 const img=travellerPortrait[royal?'royals':'image']??=new Image();
 if(!img.src)img.src=royal?'/eldias/royal-six.webp':'/eldias/banner-eight.webp';
 const flip=royal?n===3||n===4:n===1||n===5;
 return {img,cols,x:n%cols,y:Math.floor(n/cols),flip:flip?-1:1}
}
// The grid shares one decoded image. It stays visible even if WebKit
// discards canvas backing stores. Keep a drawn fallback for a failed atlas.
function rosterPortrait(card,cv,id,visible=false){
 if(card.dataset?.locked==='true')return;
 const f=FIGHTERS[id];
 const base=id>=0&&id<36;
 if((base||f.banner||f.regalia||f.coast)&&typeof Image==='function'&&card.style?.setProperty){
  // The initial 36 portraits share the same unmasked art in all editions.
  // No 2D context is needed for a tile unless its image is unavailable.
  const {img,cols,x,y,flip}=base?
   {img:travellerPortrait.base??=new Image(),cols:6,x:id%6,y:Math.floor(id/6),flip:1}:travellerAtlas(f);
  if(base&&!img.src)img.src='/eldias/roster-36-v1.webp';
  if(!img.complete&&img.addEventListener){
   if(card.pendingAtlas!==img){
    card.pendingAtlas=img;
    const finish=()=>{
     img.removeEventListener('load',finish);img.removeEventListener('error',finish);
     if(card.pendingAtlas!==img)return;
     card.pendingAtlas=null;rosterPortrait(card,cv,id)
    };
    img.addEventListener('load',finish);img.addEventListener('error',finish)
   }
   // If the user already opened the board on a slow connection, show
   // the normal drawing while this sheet is still in flight.
   if(!visible)return
  }
  if(img.naturalWidth){
   if(card.readyAtlas===img&&card.classList.contains('illustrated'))return;
   card.readyAtlas=img;
   card.style.setProperty('--sheet','url("'+img.src+'")');
   card.style.setProperty('--sheet-width',cols*100+'%');
   card.style.setProperty('--sheet-height',f.coast?'100%':'200%');
   card.style.setProperty('--crop',(x*100/(cols-1))+'% '+(base?y*20:y*100)+'%');
   card.style.setProperty('--flip',String(flip));
   if(base)card.classList.add('base-portrait');
   card.classList.add('illustrated');
   return
  }
  card.readyAtlas=null;card.classList.remove('illustrated')
 }
 const ctx=cv.getContext('2d');
 if(!ctx||ctx.isContextLost?.())return;
 ctx.clearRect(0,0,cv.width,cv.height);
 arenaPortrait(ctx,id,cv.width,cv.height)
}
function travellerPortrait(ctx,f,w,h,face=1,refresh){
 if(!ctx||!(f.banner||f.regalia||f.coast)||typeof Image==='undefined')return false;
 const {img,cols,x,y,flip}=travellerAtlas(f);
 if(!img.complete||!img.naturalWidth){
  if(refresh&&img.addEventListener&&!img.complete){
   const done=()=>{
    img.removeEventListener('load',done);img.removeEventListener('error',done);
    refresh()
   };
   img.addEventListener('load',done);img.addEventListener('error',done);
   // Avoid starting an unrelated full-body sheet request while the royal
   // portrait is pending. An error retries the normal avatar path once.
   if(f.regalia){ctx.clearRect(0,0,w,h);return true}
  }
  return false
 }
 ctx.clearRect(0,0,w,h);
 const s=img.naturalWidth/cols,size=Math.min(w,h);
 ctx.save();ctx.translate(w/2,h/2);ctx.scale(face*flip,1);
 ctx.drawImage(img,x*s+2,y*s+2,s-4,s-4,-size/2,-size/2,size,size);
 ctx.globalCompositeOperation='destination-in';
 const fade=ctx.createRadialGradient(0,0,size*.29,0,0,size*.5);
 fade.addColorStop(0,'#fff');fade.addColorStop(1,'transparent');
 ctx.fillStyle=fade;ctx.fillRect(-size/2,-size/2,size,size);ctx.restore();
 return true
}
function refreshArenaPreview(i){
 const f=FIGHTERS[i],art=$('arenaPreviewArt');if(!f||!art)return;
 const name=brawlDisplayName(f),record=typeof arenaLore==='undefined'?null:arenaLore[name];
 $('arenaPreviewNumber').textContent=String(i+1).padStart(2,'0')+' / '+FIGHTERS.length;
 $('arenaPreviewName').textContent=name;$('arenaPreviewType').textContent=f.type;$('arenaPreviewLore').textContent=record?.[0]||'';$('arenaPreviewQuote').textContent=record?.[3]||'';
 const ctx=art.getContext('2d');if(ctx){ctx.clearRect(0,0,320,300);if(!art.outfit&&travellerPortrait(ctx,f,320,300,1,()=>{if(selected===i)refreshArenaPreview(i)}))return;if(['morph','relay','dual'].includes(f.role))arenaPortrait(ctx,i,320,256);else avatar(ctx,{f,face:1},160,246,2.65,1,0,false)}
}
function setArenaTitle(open){
 const title=$('arenaTitle');if(!title)return;
 if(open&&scene!=='menu')return;
 title.hidden=!open;document.body.classList.toggle('arena-title-open',open);
 if(open)musicOdds.collection?.announce();
 if(open){$('menu').hidden=true;$('arenaTitleRecent').hidden=typeof location==='undefined'||location.protocol==='file:'||!/^[A-F0-9]{12}$/.test(lastRoomCode);window.scrollTo?.(0,0)}
 else if(scene==='menu')$('menu').hidden=false;
}
function arenaPresentationClient(){
 [['arenaTitleSolo','soloModeItems'],['arenaTitleParty','partyModeItems']].forEach(([headId,itemsId])=>{
  const head=$(headId),items=$(itemsId);if(!head||!items)return;
  items.hidden=false;head._titleOpen=true;
  head.onclick=()=>{const open=head._titleOpen===false;head._titleOpen=open;head.setAttribute?.('aria-expanded',String(open));items.hidden=!open}
 });
 $('arenaTitleBattle').onclick=()=>{setArenaTitle(false);window.scrollTo?.(0,0)};
 $('arenaTitleStory').onclick=()=>{setArenaTitle(false);$('expStoryOpen').onclick();window.scrollTo?.(0,0)};
 $('arenaTitleOnline').onclick=()=>{setArenaTitle(false);openOnline();window.scrollTo?.(0,0)};
 $('arenaTitleRaid').onclick=()=>{setArenaTitle(false);$('expRaidOpen').onclick();window.scrollTo?.(0,0)};
 $('arenaTitleProfile').onclick=()=>openProfile();
 $('arenaTitleRecent').onclick=()=>{setArenaTitle(false);rejoinLastRoom()};
 $('arenaPreviewDetail').onclick=()=>openArenaFighter(selected);
 $('arenaTitleHome').onclick=()=>{
  if(scene==='game'||scene==='expedition-game')return;
  if(scene==='lobby')leaveOnlineRoom();
  else if(scene==='expedition-menu')$('expLeave').onclick();
  if(scene==='menu')setArenaTitle(true);
 };
 refreshArenaPreview(selected);
 // Some modes open before presentation setup. Room invites open at DOMContentLoaded.
 if(scene==='menu')setArenaTitle(true);
}
const presentationCSS=`
/* The dark-fantasy palette is scoped to non-combat surfaces. */
body:not(.playing):not(.expedition-playing){background:radial-gradient(ellipse at 80% -5%,#1c2630 0,transparent 45%),#101419;color:#e7e0d1}
body:not(.playing):not(.expedition-playing) .app>header{border-bottom:1px solid #77694b66;padding-bottom:13px;margin-bottom:26px}
body:not(.playing):not(.expedition-playing) .app>header .brand{font:500 21px/1 Georgia,"Times New Roman",serif;letter-spacing:.13em;color:#f0e8d8;font-style:normal}
body:not(.playing):not(.expedition-playing) .app>header .brand em{color:#c6ac78}
.arena-header-right{display:flex;gap:12px;align-items:center;justify-content:flex-end}
#arenaTitleHome{font-size:12px;border:0;background:none;color:#cbb88f;padding:7px 0;white-space:nowrap}
body.playing #arenaTitleHome,body.expedition-playing #arenaTitleHome{display:none}
#arenaTitle[hidden],#arenaTitle [hidden]{display:none!important}
body.arena-title-open .app{max-width:none;padding:0}
body.arena-title-open .app>header{display:none}
#arenaTitle{min-height:100vh;min-height:100svh;position:relative;isolation:isolate;overflow:hidden;display:flex;flex-direction:column;justify-content:center;padding:clamp(40px,7vh,95px) max(7vw,env(safe-area-inset-right,0px)) max(40px,env(safe-area-inset-bottom,0px)) max(8vw,env(safe-area-inset-left,0px));background:#10151e;color:#eee7da}
.title-scene{position:absolute;z-index:-2;inset:0;background:linear-gradient(90deg,#0a0d13f5 0%,#0a0d13b0 39%,#0a0d1320 72%,#0a0d1330 100%),linear-gradient(0deg,#0a0d13f0 0%,transparent 35%),url("./eternal-night.webp") center center/cover no-repeat,radial-gradient(ellipse at 78% 25%,#454b54,#101722 52%,#0a0d13 80%)}
#arenaTitle:after{content:"";position:absolute;z-index:-1;inset:0;pointer-events:none;box-shadow:inset 0 0 130px #070a0dbc;background:linear-gradient(180deg,#0a0d1340,transparent 24%,transparent 70%,#0a0d1360)}
.title-content{position:relative;width:min(100%,490px);max-width:100%;margin:0;animation:title-appear .18s ease-out}
@keyframes title-appear{from{opacity:.8}to{opacity:1}}
.title-heading{text-align:left;margin-bottom:clamp(28px,5vh,55px)}
.title-seal{position:relative;width:34px;height:34px;border:1px solid #c8b178a0;border-radius:50%;margin:0 0 20px 4px;transform:rotate(45deg)}
.title-seal:before,.title-seal:after{content:"";position:absolute;inset:6px;border:1px solid #ceb981;transform:rotate(45deg)}
.title-seal:after{inset:12px;background:#d9c292;box-shadow:0 0 10px #eacc80}
.title-seal i{position:absolute;left:50%;top:-7px;height:46px;border-left:1px solid #c8b178a0}
#arenaTitleLogo{font:400 clamp(58px,9vw,118px)/.79 Georgia,"Times New Roman",serif;letter-spacing:.025em;margin:0;text-shadow:0 2px 3px #000,0 0 28px #a5b0c02b;color:#f8f2e5}
#arenaTitleLogo span{display:block}
#arenaTitleLogo span:last-child{font-size:.47em;letter-spacing:.41em;margin-top:15px;color:#d6bc8b}
.title-chapter{margin:23px 0 0;color:#d9d0bf;letter-spacing:.48em;font:500 15px/1.3 "Yu Mincho","Hiragino Mincho ProN",serif}
.title-nav{display:flex;flex-direction:column;gap:0;border-top:1px solid #b3a07b68;width:min(100%,390px)}
#arenaTitle .title-route{position:relative;display:grid;grid-template-columns:1fr 14px;grid-template-rows:auto auto;align-items:center;text-align:left;gap:3px 12px;min-height:67px;padding:12px 17px 12px 15px;border:0;border-left:2px solid transparent;border-bottom:1px solid #b3a07b38;border-radius:0;background:linear-gradient(90deg,#10151c99,transparent);font-weight:500;color:#f1e9d8;transition:background .16s,border-color .16s}
#arenaTitle .title-route span{font:600 clamp(17px,2.4vw,22px)/1.15 "Yu Mincho","Hiragino Mincho ProN",serif;letter-spacing:.09em}
#arenaTitle .title-route small{font-size:11px;font-weight:400;color:#a9afa9;grid-column:1;line-height:1.25}
#arenaTitle .title-route i{grid-column:2;grid-row:1/3;display:block;width:7px;height:7px;transform:rotate(45deg);border-top:1px solid #bda97f;border-right:1px solid #bda97f}
#arenaTitle .title-route:is(:hover,:focus-visible,:active){background:linear-gradient(90deg,#8a714141,#25252640 75%,transparent);border-left-color:#e3c890;outline:none;color:#fff8e6}
#arenaTitle .title-route:focus-visible{box-shadow:inset 0 0 0 1px #cbb17e}
#arenaTitle .title-mode{border-top:1px solid #b3a07b68;width:min(100%,390px)}
#arenaTitle .title-mode-head{position:relative;display:grid;grid-template-columns:1fr 14px;grid-template-rows:auto auto;align-items:center;text-align:left;gap:3px 12px;width:100%;min-height:58px;padding:10px 17px 9px 15px;border:0;border-bottom:1px solid #b3a07b38;border-left:2px solid #d4b875;background:linear-gradient(90deg,#80683a30,transparent);color:#f4dfb5}
#arenaTitle .title-mode-head span{font:700 18px/1.15 "Yu Mincho","Hiragino Mincho ProN",serif;letter-spacing:.1em}
#arenaTitle .title-mode-head small{font-size:11px;color:#bdb39e;grid-column:1;line-height:1.25}
#arenaTitle .title-mode-head i{grid-column:2;grid-row:1/3;width:8px;height:8px;border-right:1px solid #d8bd83;border-bottom:1px solid #d8bd83;transform:rotate(45deg);transition:transform .15s}
#arenaTitle .title-mode-head[aria-expanded=true] i{transform:rotate(225deg)}
#arenaTitle .title-mode-head:is(:hover,:focus-visible){background:linear-gradient(90deg,#a383493d,transparent);outline:none}
#arenaTitle .title-mode-items{padding-left:12px;display:grid;grid-template-columns:minmax(0,1fr)}
#arenaTitle .title-mode-head[aria-expanded=true] small{display:none}
#arenaTitle .title-mode-head[aria-expanded=true]{min-height:42px;padding-block:7px}
.profile-places{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}
.profile-places button{min-height:44px}
#arenaTitle .outputMode:last-child{padding-bottom:calc(18px + env(safe-area-inset-bottom,0px))}
.dictionary-link{margin:6px 0;color:#dfc58b;font-size:14px}
.dictionary-link summary{cursor:pointer;padding:10px 0}
.dictionary-link .quote-sync{padding-bottom:8px}
#arenaTitle .title-mode-items[hidden]{display:none}
#arenaTitle .title-mode-items .title-route{min-height:56px;padding-block:9px}
.title-secondary{display:flex;flex-wrap:wrap;gap:11px 20px;margin-top:21px}
#arenaTitle .title-secondary button{color:#c4c0b4;font-size:12px;font-weight:500;padding:8px 0;background:none;border:0;border-radius:0;border-bottom:1px solid #93836360}
#arenaTitle .title-secondary button:hover{color:#e5c99b;border-color:#cbb17e}
.title-footer{position:absolute;bottom:max(13px,env(safe-area-inset-bottom,0px));left:max(8vw,env(safe-area-inset-left,0px));right:max(7vw,env(safe-area-inset-right,0px));display:flex;justify-content:space-between;gap:10px;color:#b3ac9c;font:11px Georgia,serif;letter-spacing:.12em;pointer-events:none}

/* Preparation, roster, lobby, expedition setup and profile share the same materials. */
:is(#menu,#onlineLobby,#expSetup,#profileDialog,#arenaFighterDialog){--menu-gold:#cdb483;--menu-border:#625941;--menu-dim:#b7b0a1;color:#e6e0d4}
:is(#menu,#onlineLobby,#expSetup,#profileDialog,#arenaFighterDialog) :is(button,select,input){border:1px solid #585544;background:#23282c;color:#e9e2d5;border-radius:5px;box-shadow:none}
:is(#menu,#onlineLobby,#expSetup,#profileDialog,#arenaFighterDialog) :is(button,select,input):focus-visible{outline:2px solid #d8b981;outline-offset:2px}
:is(#menu,#onlineLobby,#expSetup,#profileDialog,#arenaFighterDialog) button:not(:disabled):hover{border-color:#bea77a}
:is(#menu,#onlineLobby,#expSetup,#profileDialog,#arenaFighterDialog) button.primary{background:linear-gradient(105deg,#b39967,#d5be90);color:#181b1c;font-weight:800;border:1px solid #d0b88a}
:is(#menu,#onlineLobby,#expSetup,#profileDialog,#arenaFighterDialog) :is(h2,h3){font-family:"Yu Mincho","Hiragino Mincho ProN",Georgia,serif;color:#eee1c7;letter-spacing:.05em}
:is(#menu,#onlineLobby,#expSetup,#profileDialog) label{color:#c6bcaa;font-weight:600}
#menu{grid-template-columns:minmax(245px,.78fr) minmax(0,1.25fr);align-items:start;gap:clamp(18px,3.2vw,42px)}
#menu[hidden]{display:none}
#menu .arena-preview{position:sticky;top:14px;min-height:470px;border:1px solid #6d6249;border-radius:3px;isolation:isolate;display:flex;flex-direction:column;justify-content:flex-end;background:linear-gradient(180deg,#0d151b80,#10151b40 42%,#10151bf5 96%),url("./eternal-night.webp") 72% center/cover no-repeat,#182129;box-shadow:0 18px 35px #0003}
#menu #cover{display:none}
.preview-top{position:absolute;top:0;left:0;right:0;padding:19px 19px 13px;display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:11px;letter-spacing:.08em;color:#d3c5a7;background:linear-gradient(#14161bc0,transparent)}
.preview-top b{font-weight:500;white-space:nowrap;color:#d3bc90;font-variant-numeric:tabular-nums}
#menu .arena-preview #arenaPreviewArt{width:100%;height:68%;position:absolute;top:8%;bottom:auto;object-fit:contain;filter:drop-shadow(0 8px 13px #000b);z-index:-1}
.preview-halo{position:absolute;z-index:-1;inset:12% 6% auto;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#d0b4842a 0%,transparent 64%)}
.preview-copy{padding:20px 21px 24px;background:linear-gradient(0deg,#14191df0 30%,#14191d00);position:relative;z-index:1}
.preview-copy #arenaPreviewName{font-size:clamp(34px,4vw,50px);line-height:1.1;font-weight:600;margin:5px 0 6px}
.preview-copy #arenaPreviewLore{color:#d8bb86;font-size:13px;letter-spacing:.13em;margin:0}
.preview-copy #arenaPreviewType{color:#bdb5a6;font-size:13px;margin:0 0 16px}
#arenaPreviewDetail{font-size:12px;font-weight:500;min-height:37px;background:#1b2024d0;color:#e2d6bd;padding:7px 13px}
#menu .menu-top{border-bottom:1px solid #62594188;margin-bottom:13px;padding:0 0 10px}
#menu .menu-top h2{font-size:25px}
#menu #profileButton{background:transparent;color:#c9bb9e;font-size:12px}
#menu .seg{padding:0;background:none;border:0;gap:5px}
#menu .seg button{font-size:13px;font-weight:600;min-height:40px;background:#1d2327;border:1px solid #504d40;border-radius:3px;color:#c9c4b8}
#menu .seg button[aria-pressed=true]{background:linear-gradient(120deg,#403927,#292a26);color:#f5dfad;border:1px solid #bca474;box-shadow:inset 0 -2px #c4a777}
#menu .exp-entry{margin:3px 0 13px}
#menu .exp-entry button{background:linear-gradient(120deg,#252a2d,#191d20);border-color:#675c46;padding:10px 12px;border-radius:3px}
#menu .exp-entry b{color:#e6c894;font-family:"Yu Mincho",serif;font-size:15px}
#menu .exp-entry small{color:#b6b4aa}
#menu .section>label{color:#d4c9b1;letter-spacing:.065em}
#menu .roster{gap:6px;grid-template-columns:repeat(5,minmax(0,1fr))}
#menu .roster .fighter{padding:3px;border:1px solid #414846;background:linear-gradient(145deg,#232a2f,#191e22);border-radius:3px;min-width:0}
#menu .roster .fighter canvas{background:radial-gradient(ellipse,#56617035,transparent 70%),#141a20;aspect-ratio:1.65;height:auto;width:100%;object-fit:contain}
#menu .roster .fighter span{font-size:15px;font-weight:700;padding:3px 5px 0;color:#eee5d3;line-height:1.2}
#menu .roster .fighter small{font-size:10px;line-height:1.2;padding:3px 5px 6px;color:#b4b1a6;overflow-wrap:anywhere}
#menu .roster .fighter.active,#menu .roster .fighter.active:hover{border-color:#e8c384;box-shadow:inset 0 0 0 1px #d6b678;background:linear-gradient(145deg,#3b3728,#252b2c)}
#menu .roster .fighter.active canvas{background:radial-gradient(ellipse,#a4915b3b,transparent 72%),#1d2528}
#menu .roster .fighter:not(.active):hover{border-color:#b39a68}
#menu .menu-actions{background:#181c20f5;border-color:#605641}
#menu .menu-actions .start{border-radius:3px}
#onlineLobby{max-width:1050px}
#onlineLobby .online-top{border-bottom:1px solid #665b46;padding-bottom:10px;align-items:center}
#onlineLobby .online-top h2{margin:0 auto 0 0;font-size:clamp(20px,4vw,29px)}
#onlineLobby #onlineEntry{max-width:680px;margin:25px auto;padding:clamp(16px,3vw,30px);border:1px solid #6f634b;background:linear-gradient(140deg,#232a2d,#161b1f);border-radius:4px;box-shadow:0 14px 32px #0003}
#onlineLobby :is(.lobby-ring,.lobby-side,.chat-box,.lobby-zone,.practice-zone,.ready-strip,.invite-panel,.room-tools,.lobby-toolbar){border-color:#645b46;background-color:#1c2226;border-radius:4px}
#onlineLobby .lobby-floor{border-color:#625c4d;background-color:#252c32}
#onlineLobby .lobby-ring-title,#onlineLobby .spectator-label{color:#d4c3a0;letter-spacing:.045em}
#onlineLobby .ring>button{background:radial-gradient(ellipse at 50% 35%,#444c5060,transparent 65%),#171e23;border-color:#6a5c44;border-radius:3px}
#onlineLobby .ring>button[data-occupied=true]{border-color:#bc9d68}
#onlineLobby .ready-strip[data-ready=true]{border-color:#bba16d}
#onlineLobby .ready-strip[data-ready=true] #readyTitle{color:#e6c894}
#expSetup .exp-top{padding-bottom:12px;border-bottom:1px solid #625941}
#expSetup .exp-top h2{font-size:clamp(27px,5vw,39px)}
#expSetup .exp-chapter{background:linear-gradient(140deg,#242b2d,#1b2024);border-color:#6b5d44;border-radius:4px;padding:clamp(14px,3vw,24px)}
#expSetup .exp-route{border-top-color:#655d49}
#expSetup .exp-route p,#expSetup .exp-chapter p{color:#d0c8ba}
#arenaFighterDialog,#profileDialog .profile-sheet{background:linear-gradient(145deg,#252a2c,#161d22);border:1px solid #857454;border-radius:5px;box-shadow:0 20px 65px #000b;color:#e7dfcd}
#arenaFighterDialog .arena-fighter-head{border-bottom-color:#6b604b}
#arenaFighterDialog #arenaLore{background:linear-gradient(130deg,#312b22,#20262b);border-color:#76664b;border-radius:3px}
#arenaFighterDialog #fighterDetail{border-left-color:#b89b69;color:#d4ccbd}
#profileDialog .profile-sheet .profile-head{background:#20262a;border-color:#6b6049}
#profileDialog .profile-block{background:#1c2327;border-color:#605743;border-radius:4px}
@media (max-width:800px){
 body:not(.playing):not(.expedition-playing) .app>header{margin-bottom:13px;padding-bottom:9px}
 body:not(.playing):not(.expedition-playing) .app>header .brand{font-size:16px;letter-spacing:.09em}
 .arena-header-right{gap:8px}.arena-header-right .version{font-size:10px}
 #arenaTitle{padding:clamp(30px,6vh,58px) max(23px,env(safe-area-inset-right,0px)) max(43px,env(safe-area-inset-bottom,0px)) max(23px,env(safe-area-inset-left,0px));justify-content:center}
 .title-scene{background:linear-gradient(180deg,#0a0d1380,#0a0d1350 30%,#0a0d13ce 59%,#0a0d13f5 100%),linear-gradient(90deg,#0a0d1380,transparent 95%),url("./eternal-night.webp") 65% center/cover no-repeat,#182029}
 .title-heading{margin-bottom:27px}.title-seal{margin-bottom:13px}
 #arenaTitleLogo{font-size:clamp(64px,13vw,86px)}
 .title-chapter{margin-top:18px;font-size:13px}
 .title-content{max-width:380px}.title-nav{width:100%}
 #arenaTitle .title-route{min-height:61px;padding:11px 10px}
 #arenaTitle .title-route span{font-size:18px}#arenaTitle .title-route small{font-size:11px}
 .title-secondary{margin-top:14px}
 .title-footer{left:23px;right:23px;font-size:10px}
 #menu{grid-template-columns:1fr;gap:14px}
 #menu .arena-preview{position:relative;top:auto;min-height:170px;height:170px}
 #menu .arena-preview #arenaPreviewArt{width:51%;height:135%;left:auto;right:1%;top:-17%;object-fit:contain}
 .preview-halo{inset:0 0 auto auto;width:50%}
 .preview-top{padding:9px 12px;font-size:10px}.preview-copy{padding:25px 12px 12px;max-width:64%;background:none}
 .preview-copy #arenaPreviewName{font-size:30px;margin:4px 0}
 .preview-copy #arenaPreviewLore{font-size:10px;letter-spacing:.06em}
 .preview-copy #arenaPreviewType{font-size:11px;margin:0 0 7px}
 #arenaPreviewDetail{font-size:10px;padding:6px 8px;min-height:34px}
 #menu .roster{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
 #menu .roster .fighter span{font-size:14px}
 #menu .roster .fighter small{font-size:9px;padding:2px 3px 5px}
 #menu .roster .fighter canvas{height:auto}
 #menu .menu-top h2{font-size:21px}
}
@media(orientation:landscape) and (max-height:550px){
 #arenaTitle{padding:14px max(5vw,env(safe-area-inset-right,0px)) max(25px,env(safe-area-inset-bottom,0px)) max(5vw,env(safe-area-inset-left,0px));justify-content:center}
 .title-content{width:min(100%,800px);max-width:none;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;column-gap:30px}
 .title-heading{margin:0}.title-seal{margin-bottom:12px;width:25px;height:25px}.title-seal i{height:37px}.title-seal:after{inset:9px}
 #arenaTitleLogo{font-size:clamp(48px,8vw,75px)}.title-chapter{margin:12px 0 0;font-size:11px}
 #arenaTitle .title-route{min-height:46px;padding:6px 9px}
 #arenaTitle .title-route span{font-size:15px}#arenaTitle .title-route small{font-size:10px}
 .title-secondary{grid-column:2;margin:8px 0 0;gap:12px}.title-secondary button{padding:3px 0}
 .title-footer{bottom:5px}
}
@media(prefers-reduced-motion:reduce){.title-content{animation:none}#arenaTitle .title-route{transition:none}}
`;

// Atmospheric layers shared by selection and social spaces; no battle styles.
export function applyArenaAtmosphere(html){
 const css=`
body:not(.playing):not(.expedition-playing):not(.arena-title-open){background:linear-gradient(180deg,#0a1015c9,#10161ced 400px,#0d1319 900px),url("./eternal-night.webp") center top/100% auto no-repeat,#0d1319}
#menu .arena-preview{min-height:510px;background:linear-gradient(0deg,#0b1117f8,transparent 75%),url("./eternal-night.webp") 72% center/cover no-repeat}
#menu .arena-preview .preview-copy{padding:24px 22px;background:linear-gradient(0deg,#0b1117ee 35%,transparent)}
#arenaPreviewQuote{font-family:"Yu Mincho","Hiragino Mincho ProN",Georgia,serif;color:#e2d2ad;font-size:14px;line-height:1.6;margin:0 0 14px;max-width:24em}
#menu .arena-preview #arenaPreviewArt{top:3%;height:66%;filter:drop-shadow(0 12px 14px #000d)}
#menu .roster .fighter{padding:5px;border-color:#75674d80;background:linear-gradient(156deg,#292d2b,#141c22);box-shadow:0 3px 9px #0004}
#menu .roster .fighter canvas{aspect-ratio:1.25;background:radial-gradient(ellipse at 50% 45%,#797e7445,transparent 65%),linear-gradient(150deg,#1d252d,#11161b)}
#menu .roster .fighter span,#arenaOnlinePicker .arena-picker-card strong{font-family:"Yu Mincho","Hiragino Mincho ProN",Georgia,serif;font-weight:700;letter-spacing:.03em}
#menu .roster .fighter small{font-size:11px;line-height:1.35}
#menu .section>label{font-family:"Yu Mincho","Hiragino Mincho ProN",serif;font-size:19px;font-weight:600;border-bottom:1px solid #8d79523d;padding-bottom:7px}
#menu .menu-top{display:flex;align-items:center;gap:7px}
#menu .menu-top h2{flex:1 0 auto}
#menu .menu-actions{box-shadow:0 -8px 35px #090d13a0;background:#12181eee}
#menu .exp-entry button{background:linear-gradient(100deg,#12191fe0,#22292a80),url("./eternal-night.webp") 80% 52%/cover}
#onlineLobby #onlineEntry{background:linear-gradient(90deg,#10161be8,#12191dc5),url("./eternal-night.webp") 66% center/cover;padding:clamp(22px,5vw,44px)}
#onlineLobby #roomCodeLabel,#onlineLobby .lobby-people li.self,#arenaFighterDialog .arena-fighter-head p,#arenaFighterDialog .move-guide summary{color:#dfc48f}
#onlineLobby #readyStrip[data-ready="true"]{border-color:#bca16d;border-left-color:#e2c58b;box-shadow:0 5px 28px #000c,0 0 15px #c6a66b40}
#onlineLobby .lobby-hall{border:1px solid #8d795363;border-radius:5px;background:#10161b}
#onlineLobby .lobby-ring{padding:20px 18px;background:linear-gradient(180deg,#10161cd9,#11171ddd),url("./gathering-hall.webp") center 45%/cover no-repeat,#141b21;border-bottom:1px solid #736344}
#onlineLobby .lobby-ring-title,#onlineLobby .spectator-label{font-family:"Yu Mincho","Hiragino Mincho ProN",Georgia,serif;font-size:17px;font-weight:600;letter-spacing:.07em;color:#e9d6b2}
#onlineLobby .ring{border:1px solid #967e51;border-bottom:3px solid #5e503b;background:linear-gradient(180deg,#171b22a0,#151a2190),url("./gathering-hall.webp") center 65%/cover;box-shadow:0 12px 26px #0008;padding:10px;gap:7px}
#onlineLobby .ring:before,#onlineLobby .ring:after{opacity:.45}
#onlineLobby .ring>button{min-width:0;min-height:146px;background:radial-gradient(ellipse at 50% 45%,#74766a35,transparent 70%),#10171cbb;border:1px solid #86734e;border-radius:2px}
#onlineLobby .ring>button[data-occupied=true]{background:radial-gradient(ellipse at 50% 40%,#ba9b4e35,transparent 74%),#10171cbb;border-color:#dfbd7d}
#onlineLobby .ring-vs{font-family:Georgia,serif;color:#dbbe87;font-size:18px;font-weight:500;letter-spacing:.05em}
#onlineLobby .ring-badge{font-family:Georgia,serif;letter-spacing:.1em}
#onlineLobby .location-line{background:#151c20;color:#b9b8b0;border-bottom:1px solid #6a604c}
#onlineLobby #myLocation{color:#e9c88b}
#onlineLobby .lobby-zones{gap:1px;background:#655844}
#onlineLobby :is(.lobby-zone,.practice-zone){background:#161d21;border-color:#655844;border-radius:0}
#onlineLobby .lobby-floor{background:linear-gradient(180deg,#10151bb8,#10182070 55%,#171a1ed9),url("./gathering-hall.webp") 12% center/cover no-repeat,#1c2428;border-top:1px solid #6b6049;isolation:isolate}
#onlineLobby .lounge-floor{background-position:center,80% 55%}
#onlineLobby .practice-floor{background-position:center,52% 72%}
#onlineLobby .lobby-floor:before{border-color:#b8a27644}
#onlineLobby .lobby-floor[data-current="true"],#onlineLobby .lobby-floor[data-stand="true"]{outline:1px solid #e5c88a;outline-offset:-2px;box-shadow:inset 0 0 28px #ccad7020}
#onlineLobby .lobby-actor .actor-label{background:#11171de8;color:#eadbbc;border:1px solid #a18b5d;border-radius:2px}#onlineLobby .lobby-actor.self .actor-label{background:#d7bf89;color:#15191c;border-color:#e6cd94}#onlineLobby .lobby-actor.self:before{border-color:#e6c784}#onlineLobby .lobby-actor canvas{filter:drop-shadow(0 3px 4px #000b)}
#onlineLobby .lobby-floor-tip{background:#0c1219bd;padding:5px 7px;bottom:0;color:#ded5c2;line-height:1.35}
#onlineLobby .ready-strip[data-ready="true"]{background:linear-gradient(90deg,#4c4029,#20262a);border-color:#bfa16c}
#onlineLobby .arena-online-pick{background:linear-gradient(120deg,#33302b,#151d22);border-color:#ab9262}
#onlineLobby .arena-online-pick canvas{background:radial-gradient(ellipse,#94794b3c,transparent),#141a20}
#onlineLobby .ring-prep{grid-template-columns:minmax(0,1.55fr) minmax(0,1fr)}
#onlineLobby #ringRules{min-width:0}
#onlineLobby #ringRules b{white-space:normal;line-height:1.25;overflow-wrap:anywhere}
#arenaOnlinePicker{background:linear-gradient(145deg,#171e23ed,#10161af9),url("./eternal-night.webp") center/cover}
#arenaOnlinePicker .arena-picker-head{background:linear-gradient(100deg,#2e2c24,#151d22);border-bottom-color:#b59a65}
#arenaOnlinePicker .arena-picker-card{background:linear-gradient(145deg,#31332b,#171e22);border-color:#78694c}
#arenaOnlinePicker .arena-picker-card img{background:radial-gradient(ellipse,#7b796343,transparent 70%),#151d22}
#arenaFighterDialog{width:min(540px,calc(100vw - 24px));background:linear-gradient(140deg,#151b21f5,#0e151bf5),url("./eternal-night.webp") center/cover}
#arenaFighterDialog .arena-fighter-head{background:linear-gradient(90deg,#171c23b0,#10161b40),url("./eternal-night.webp") right 40%/cover;padding:12px;border:1px solid #776342;border-radius:3px}
#arenaFighterDialog #arenaFighterArt{background:radial-gradient(ellipse,#80715655,transparent 70%);border-color:transparent}
#arenaFighterDialog #arenaLore{background:linear-gradient(145deg,#2d2921,#171d23);padding:18px;border:1px solid #786749}
#arenaLoreQuote{font-family:"Yu Mincho","Hiragino Mincho ProN",Georgia,serif;font-size:17px;line-height:1.55;color:#f6d9a1;margin:7px 0 15px;padding:0 0 12px;border-bottom:1px solid #977b4755}
#arenaFighterDialog #arenaLoreText{font-size:14px;line-height:1.9}
#arenaFighterDialog #arenaLoreTitle{font-size:17px;letter-spacing:.1em}
#expSetup .exp-chapter{background:linear-gradient(145deg,#1b2228f0,#15191fed),url("./eternal-night.webp") right center/cover}
#expSetup #expRouteText{line-height:1.85;font-family:"Yu Mincho","Hiragino Mincho ProN",serif}
#expResult #expResultText{max-width:min(90%,45em);text-align:center;line-height:1.55;color:#e5d0ad}
@media(max-width:800px){
 #menu .arena-preview{min-height:205px;height:205px}
 #menu .arena-preview #arenaPreviewArt{width:52%;height:118%;right:0;top:-8%}
 #menu .arena-preview .preview-copy{max-width:66%;padding:16px 12px 10px;background:linear-gradient(90deg,#11171de0,#11171d00)}
 #arenaPreviewQuote{font-size:11px;margin:4px 0 8px;line-height:1.45}
 #menu .roster{grid-template-columns:repeat(4,minmax(0,1fr))}
 #menu .roster .fighter small{font-size:10px}
 #onlineLobby .online-top{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px}
 #onlineLobby .online-top h2{font-size:clamp(14px,4.2vw,20px);white-space:nowrap;letter-spacing:0}
 #onlineLobby .online-top #lobbyProfileButton{font-size:10px;padding:7px;min-height:36px;white-space:nowrap}
 #onlineLobby .online-top #onlineExit{min-width:33px;min-height:36px;padding:5px}
 #onlineLobby .lobby-ring{padding:12px 10px}
 #onlineLobby .ring-prep{grid-template-columns:minmax(0,1fr);gap:8px}
 #onlineLobby #ringRules{display:flex;gap:8px;align-items:center;justify-content:space-between;min-height:38px;padding:8px;text-align:right}
 #onlineLobby #ringRules small{flex:none;font-size:11px}
 #onlineLobby #ringRules b{font-size:11px}
 #onlineLobby .ring>button{min-height:132px}
 #onlineLobby .lobby-ring-title,#onlineLobby .spectator-label{font-size:15px}
 #onlineLobby .lobby-floor{height:clamp(130px,40vw,220px)}
 #onlineLobby .practice-zone{grid-template-columns:minmax(0,1fr)}
 #onlineLobby .practice-zone .lobby-floor{height:110px}
 #onlineLobby .practice-controls{padding:12px}
}
@media(max-width:380px){#menu .roster{grid-template-columns:repeat(3,minmax(0,1fr))}#arenaPreviewQuote{font-size:10px}#menu .arena-preview .preview-copy{max-width:70%}}
@media(orientation:landscape) and (max-height:550px){#menu .arena-preview{min-height:190px;height:190px}#menu .arena-preview #arenaPreviewArt{height:110%}}
`;
 return html.replace('</style>',css+'\n</style>');
}
