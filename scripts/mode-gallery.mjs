import fs from 'node:fs';

// Run after the tournament, party and story buttons have been assembled.
export function modeGallery(html,embedded){
 const asset=name=>{
  const bytes=fs.readFileSync(new URL('../assets/'+name+'.webp',import.meta.url));
  if(embedded)return 'data:image/webp;base64,'+bytes.toString('base64');
  fs.writeFileSync('public/arena/'+name+'.webp',bytes);
  return '/arena/'+name+'.webp'
 };
 const modes=[
  ['openParty','みんなで対戦','2〜4人'],
  ['cupOpen','トーナメント戦','4・8・16人'],
  ['expStoryOpen','ストーリー','永夜の巡礼'],
  ['expRaidOpen','レイドバトル','最大4人協力']
 ];
 const cards=modes.filter(([id])=>id!=="cupOpen"||html.includes('id="cupOpen"')).map(([id,name,tag])=>{
  const button=new RegExp('<button[^>]* id="'+id+'"[^>]*>.*?</button>');
  if(!button.test(html))throw Error('Missing menu button '+id);
  html=html.replace(button,'');
  return '<button type="button" id="'+id+'"><b>'+name+'</b><small>'+tag+'</small></button>'
 }).join('');
 const gallery='<nav id="modeGallery" aria-label="その他のゲームモード">'+cards+'</nav>';
 html=html.replace('<div class="exp-entry"></div>','')
  .replace(/(<div class="seg" id="modes">.*?<\/div>)/,"$1"+gallery)
  .replace("if(!f||!art)return;","if(!f||!art)return;art.style.setProperty('--aura',f.color);")
  .replace('CHRONICLE / 永夜の巡礼','<span id="journeyKind">STORY</span>')
  .replace("kind=k;hero.value=", "kind=k;set('journeyKind',k==='raid'?'RAID':'STORY');n('expSetup').dataset.kind=k;hero.value=");
 if(!html.includes('id="modeGallery"'))throw Error('Missing mode gallery');
 const style=`<style>
 :root{--keyArt:url("${asset('modes')}");--dais:url("${asset('sanctuary')}")}
 #menu .arena-preview{background:linear-gradient(0deg,#050b16 0%,transparent 60%),var(--dais) 84% top/auto 72% no-repeat,#070e17}
 #menu .arena-preview #arenaPreviewArt{filter:drop-shadow(0 5px 5px #000d) drop-shadow(0 0 13px color-mix(in srgb,var(--aura,#efbe73) 54%,transparent))}
 #menu #roster .fighter,#arenaOnlinePicker .arena-picker-card,#ptGrid button{
  background:linear-gradient(0deg,#070e18 13%,#08121ec7 37%,transparent 86%),radial-gradient(ellipse at 50% 28%,color-mix(in srgb,var(--hue,#a88864) 27%,transparent),transparent 63%),var(--dais) 86% 50%/cover;
 }
 #menu #roster .fighter.active,#arenaOnlinePicker .arena-picker-card[aria-pressed=true]{border-color:#ffd889;box-shadow:inset 0 0 0 1px #ebc370,0 0 10px #e6b56138}
 #menu #roster .fighter canvas,#arenaOnlinePicker .arena-picker-card img{background:transparent}
 #menu #modes{margin:0;gap:5px}
 #menu #modeGallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:16px 0;padding:0}
 #menu #modeGallery button{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;position:relative;isolation:isolate;overflow:hidden;min-width:0;min-height:104px;aspect-ratio:1.67;width:100%;border:1px solid #90754d;border-radius:3px;background:#090e17;color:#fff4d9;text-align:left;padding:10px 12px;box-shadow:0 4px 12px #0006;transition:border-color .18s}
 #menu #modeGallery:not(:has(#cupOpen)) #openParty{grid-column:1/-1;aspect-ratio:auto;min-height:94px}
 #menu #modeGallery:not(:has(#cupOpen)) #openParty:before{width:68%;top:-25%;mask-image:linear-gradient(90deg,transparent,black 33%)}
 #openParty,#partyDialog>header,#onlineLobby #openPartyOnline{--scene:99.8% 99.8%}
 #cupOpen,#cupHeading{--scene:.2% 99.8%}
 #expStoryOpen,#expSetup .exp-top{--scene:.2% .2%}
 #expRaidOpen{--scene:99.8% .2%}
 #expSetup[data-kind=raid]>.exp-top{--keyArt:url("/eldias/raid/homecoming.webp");--scene:.2% .2%}
 #menu #modeGallery button:before,#partyDialog>header:before,#cupDialog #cupHeading:before,#expSetup .exp-top:before,#onlineLobby #openPartyOnline:before{
  content:"";position:absolute;top:0;right:0;width:100%;aspect-ratio:2;z-index:-2;background:var(--keyArt) var(--scene)/201% 201% no-repeat;pointer-events:none;transition:transform .25s}
 #menu #modeGallery button:after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,#060a12 3%,#080d17ed 19%,transparent 62%),linear-gradient(60deg,#02060bb0,transparent 61%)}
 #menu #modeGallery b{font:600 clamp(15px,3.9vw,21px)/1.35 var(--serif);letter-spacing:.04em;text-shadow:0 2px 5px black;white-space:nowrap}
 #menu #modeGallery small{display:flex;align-items:center;justify-content:space-between;color:#e5c997;width:100%;font:500 12px/1.25 system-ui;letter-spacing:.06em;margin:3px 0 0}
 #menu #modeGallery small:after{content:"›";font:21px/.7 Georgia;color:#f1d496}
 #menu #modeGallery button:focus-visible{outline:2px solid #ffe2a4;outline-offset:2px}
 #menu #modeGallery button:active{border-color:#fff1c5;filter:brightness(1.2)}
 @media(hover:hover) and (prefers-reduced-motion:no-preference){
  #menu #modeGallery button:hover:before{animation:galleryDrift 4s ease-in-out infinite alternate}
  #menu .arena-preview:hover #arenaSeal{animation:sigilGlow 2.8s ease-in-out infinite alternate}
  #menu #roster .fighter:hover canvas,#arenaOnlinePicker .arena-picker-card:hover img{scale:1.06}
 }
 @keyframes galleryDrift{0%{transform:scale(1)}100%{transform:scale(1.08) translateX(-1%);filter:brightness(1.16)}}
 @keyframes sigilGlow{to{scale:1.05;opacity:1;rotate:4deg}}
 @media(prefers-reduced-motion:no-preference){
  #menu #modeGallery button:is(:focus-visible,:active):before{animation:galleryDrift 3s ease-in-out infinite alternate}
  #menu .arena-preview:focus-within #arenaSeal,#menu .arena-preview:active #arenaSeal{animation:sigilGlow 2.8s ease-in-out infinite alternate}
  #menu #roster .fighter canvas,#arenaOnlinePicker .arena-picker-card img{transition:scale .3s}
  #menu #roster .fighter:is(:focus-visible,:active) canvas,#arenaOnlinePicker .arena-picker-card:is(:focus-visible,:active) img{scale:1.06}
  #menu #modeGallery button:hover{border-color:#ffeac0}
 }
 #menu #colorMain{margin:0 0 10px}
 #menu .menu-top{row-gap:9px}
 #menu #arenaRecent{white-space:nowrap;max-width:100%;min-width:0;text-overflow:ellipsis;overflow:hidden}
 #expSetup .exp-top,#partyDialog>header,#cupDialog #cupHeading,#onlineLobby #openPartyOnline{
  position:relative;isolation:isolate;overflow:hidden;background:#090f19;padding:14px 18px;min-height:clamp(100px,23vw,146px);border:1px solid #997b4e;color:#ffedcc;display:flex;align-items:center;text-shadow:0 2px 6px #000}
 #partyDialog>header{position:sticky;min-height:85px}
 #cupDialog #cupHeading{font-size:clamp(18px,5vw,25px);margin:0 0 16px}
 #expSetup .exp-top:before,#partyDialog>header:before,#cupDialog #cupHeading:before,#onlineLobby #openPartyOnline:before{top:50%;transform:translateY(-50%);width:66%;mask-image:linear-gradient(to right,transparent,#000 38%)}
 #expSetup .exp-top:before{width:59%;min-width:210px}
 #expSetup[data-kind=raid]>.exp-top:before{right:48px;width:64%;mask-image:linear-gradient(90deg,transparent,#000 38%,#000 86%,transparent)}
 #partyDialog>header:before,#cupDialog #cupHeading:before{width:57%;min-width:177px}
 #expSetup .exp-top small{font:12px Georgia;letter-spacing:.24em;color:#efcf95}
 #expSetup .exp-top h2{font-family:var(--serif,serif);font-size:clamp(21px,5vw,32px);margin:6px 0 0}
 #expSetup .exp-chapter{background:linear-gradient(120deg,#19202afb,#0b101be8),var(--dais) center/cover}
 #expSetup #expHeroPick,#partyDialog #ptPick{background:linear-gradient(90deg,#101c28aa,#090e17ec),var(--dais) right center/cover}
 #onlineLobby #openPartyOnline{min-height:70px}
 #onlineLobby #openPartyOnline span{background:#070b13c9;padding:4px}
 @media(max-width:800px){
  #menu .arena-preview{background:linear-gradient(90deg,#060b13a8,transparent 65%),var(--dais) center/100% 100% no-repeat}
  #menu .arena-preview #arenaPreviewArt{top:-6%;right:1%;width:50%;height:109%}
  #menu #modeGallery{gap:9px;margin:14px 0}
  #menu #modeGallery button{padding:8px 10px}
 }
 @media(max-width:365px){
  #menu #modeGallery button{padding:7px;min-height:96px}
  #menu #modeGallery b{font-size:14px;letter-spacing:0}
  #menu #modeGallery small{font-size:11px}
 }
 @media(orientation:landscape) and (max-height:550px){
  #menu #modeGallery{grid-template-columns:repeat(4,minmax(0,1fr))}
  #menu #modeGallery button{padding:6px;min-height:86px}
  #menu #modeGallery b{font-size:clamp(12px,1.48vw,16px);white-space:normal;letter-spacing:0}
  #menu #modeGallery small{font-size:10px;letter-spacing:0}
  #menu .arena-preview #arenaPreviewArt{height:60%;top:8%}
  #menu .arena-preview{min-height:440px}
  @media(max-width:800px){
   #menu .arena-preview{min-height:204px}
   #menu .arena-preview #arenaPreviewArt{height:107%;top:-5%}
  }
  #partyDialog>header,#cupDialog #cupHeading,#expSetup .exp-top{min-height:64px;padding:7px 12px}
 }
 </style>`;
 return html.replace('</head>',()=>style+'</head>')
}
