// Keep the title, battle canvas and touch controls independent of the menus.
export function polishHall(html){
 const crest=`<svg class="hall-crest" viewBox="0 0 160 88" fill="none" stroke="currentColor" aria-hidden="true">
 <path d="M0 43h51m58 0h51M21 39h23l10-10m52 0 10 10h23M21 47h23l10 10m52 0 10-10h23"/>
 <circle cx="80" cy="43" r="29"/><circle cx="80" cy="43" r="25" stroke-dasharray="1 3"/>
 <path d="M80 2l8 26 19 15-19 15-8 26-8-26-19-15 19-15zM51 14l58 58m0-58L51 72"/>
 <path d="M80 25l9 18-9 18-9-18Z" fill="currentColor"/></svg>`;
 html=html.replace('<div id="onlineEntry">','<div id="onlineEntry"><div class="hall-scene">'+crest+'<span>ONLINE ARENA</span><strong>永夜の闘技場</strong></div>')
 .replace('<span>選択中のファイター</span>','<span aria-label="選択中のファイター">◆　FIGHTER SELECT</span>')
 .replace('満タン時の通常・横・上必殺で一回使い切る。','満タン中は移動・ジャンプ・攻撃が1.2倍。下必殺で全消費し月蝕を放つ。')
 .replace('残数はストックで回復、復帰は無料。','使い切ると10秒後に全回復。復帰は無料。');
 // Larger transparent silhouettes, with the fighter's own palette behind them.
 html=html.replace(/let c=b\.querySelector\('canvas'\)\.getContext\('2d'\);let g=c\.createLinearGradient\(0,0,180,110\);[^\n]*?let o=document\.createElement\('option'\);/, `
 const portrait=b.querySelector('canvas');
 b.style?.setProperty?.('--hue',f.color);portrait.width=156;portrait.height=126;
 if(f.banner||f.coast)b.classList.add('traveller');
 if(f.regalia)b.classList.add('royal-portrait');
 rosterPortrait(b,portrait,i);let o=document.createElement('option');`);
 return html.replace('</style>',hallCSS+'\n</style>')
}
const hallCSS=`
:is(#menu,#onlineLobby,#arenaOnlinePicker){--serif:"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",Georgia,serif;--gold:#e6c68a}
:is(#menu,#onlineLobby) :is(h2,.primary,.seg button,.start,.ring span,#ringRules b){font-family:var(--serif);letter-spacing:.06em}
#menu .arena-preview,#onlineLobby #onlineEntry,#onlineLobby .lobby-hall{
 position:relative;border:1px solid #927a51;border-radius:1px;box-shadow:0 16px 40px #0009,inset 0 0 0 4px #090e1570,inset 0 0 0 5px #b693563d;overflow:hidden}
#menu .arena-preview:before,#onlineLobby #onlineEntry:before,#onlineLobby .lobby-hall:before{
 content:"";position:absolute;inset:4px;z-index:3;pointer-events:none;--corner:linear-gradient(#eace91,#d1ad72);
 background:var(--corner) left top/21px 2px,var(--corner) left top/2px 21px,var(--corner) right top/21px 2px,var(--corner) right top/2px 21px,var(--corner) left bottom/21px 2px,var(--corner) left bottom/2px 21px,var(--corner) right bottom/21px 2px,var(--corner) right bottom/2px 21px;background-repeat:no-repeat}
#menu .arena-preview{position:sticky;min-height:555px;background:linear-gradient(0deg,#080e15 2%,#0a111760 55%,#080d1450),url("./eternal-night.webp") 69% center/cover}
#menu .preview-top{padding:17px 20px;color:#ffe2a6;font:11px Georgia,serif;letter-spacing:.19em;text-shadow:0 2px 4px black}
#menu .preview-halo{inset:10% auto auto 15%;width:70%;border:1px solid #ffdb9277;box-shadow:0 0 0 6px #0002,0 0 0 7px #ffdf9955,inset 0 0 40px #f9d88044;background:repeating-conic-gradient(#ffdf9020 0deg 1deg,transparent 1deg 12deg);transform:rotate(10deg)}
#menu .preview-halo:before,#menu .preview-halo:after{content:"";position:absolute;inset:14%;transform:rotate(45deg);border:1px solid #f3d5a278}
#menu .preview-halo:after{transform:rotate(0deg)}
#menu .arena-preview #arenaPreviewArt{top:6%;filter:drop-shadow(0 5px 9px #000e) drop-shadow(0 0 12px #ffcf6a55)}
#menu #arenaPreviewName{font:600 clamp(34px,4vw,52px)/1.15 var(--serif);letter-spacing:.12em;color:#fff5df;text-shadow:0 3px 6px #000}
#menu #arenaPreviewLore{font-family:var(--serif);color:#efcb88}
#menu #arenaPreviewDetail{border:0;border-block:1px solid #baa16b88;background:linear-gradient(90deg,#ca9f502c,transparent);border-radius:0;font-family:var(--serif);color:#f5dba6}
#arenaPreviewDetail:after{content:"　›"}
#menu .section:has(#roster){display:flex;flex-direction:column;gap:10px}
#menu .section:has(#roster)>label{display:flex;align-items:center;gap:12px;margin:0;border:0;padding:0;color:#f8ecd2;font:600 17px var(--serif)}
#menu .section:has(#roster)>label:after{content:"";height:1px;flex:1;background:linear-gradient(90deg,#c3a474,transparent)}
#menu .exp-entry{order:2;margin:8px 0}
#menu .seg button{border-radius:0;background:linear-gradient(0deg,#15212b99,#090f1699);border-color:#8894a140}
#menu .seg button[aria-pressed=true]{background:linear-gradient(90deg,#98723b30,#e9bc6040,#98723b30);color:#ffdf99;border-color:#c6a368;box-shadow:inset 0 -2px #dbb371}
#menu .seg button[aria-pressed=true]:before{content:"◆ ";font-size:9px;vertical-align:middle}
#menu #roster .fighter,#arenaOnlinePicker .arena-picker-card{
 position:relative;align-items:center;border-radius:1px;overflow:hidden;text-align:center;padding:3px 2px 7px;border:1px solid #88795688;
 background:linear-gradient(0deg,#090e14 22%,#131d2899),url("./gathering-hall.webp") center/cover;box-shadow:0 4px 9px #0006;transition:border-color .16s,box-shadow .16s}
#menu #roster .fighter canvas,#arenaOnlinePicker .arena-picker-card img{
 width:100%;height:auto;aspect-ratio:1.24;object-fit:contain;background:radial-gradient(ellipse at 50% 58%,color-mix(in srgb,var(--hue,#a4ccea) 38%,transparent),transparent 69%);filter:drop-shadow(0 3px 2px #0009)}
#arenaOnlinePicker .arena-picker-card img{filter:none;pointer-events:none}
#menu #roster .fighter span,#arenaOnlinePicker .arena-picker-card strong{display:block;text-align:center;font:600 15px var(--serif);letter-spacing:.08em;color:#f6ead6;padding:3px 0}
#menu #roster .fighter small,#arenaOnlinePicker .arena-picker-card small{display:block;text-align:center;color:#bcb9af;font-weight:400;padding:0 2px;line-height:1.35}
#menu #roster .fighter.active,#arenaOnlinePicker .arena-picker-card[aria-pressed=true]{border-color:#ffe1a1;box-shadow:inset 0 0 0 2px #cca25e,inset 0 -25px 35px #b8872844,0 0 13px #f4be5144}
#menu #roster .fighter.active:after,#arenaOnlinePicker .arena-picker-card[aria-pressed=true]:after{content:"◆";position:absolute;right:3px;top:2px;color:#ffda89;background:none;font-size:12px;text-shadow:0 0 6px #ffba3a}
:is(#menu,#onlineLobby) button.primary,#menu .menu-actions .start.primary{background:linear-gradient(110deg,#b99a65,#ffe1a6 48%,#c4a169);border:1px solid #f7ddaa;box-shadow:inset 0 0 0 2px #6a502b88,0 3px 12px #0005;border-radius:1px;color:#17120c}
#onlineLobby #onlineEntry{max-width:760px;margin:0 auto 30px;padding:0 clamp(18px,5vw,55px) 18px;background:linear-gradient(0deg,#080e16 12%,#0b121bea 49%,transparent 85%),url("./gathering-hall.webp") center 40%/cover}
#onlineLobby .hall-scene{min-height:clamp(200px,32vh,340px);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;color:#ffe1a6;text-shadow:0 2px 8px #000}
.hall-crest{width:150px;filter:drop-shadow(0 1px 4px black)}
.hall-scene span{font:11px Georgia,serif;letter-spacing:.36em}
.hall-scene strong{font:500 clamp(26px,5vw,44px) var(--serif);color:#fff3d9;letter-spacing:.17em}
#onlineLobby #onlineEntry input{border:1px solid #776749;background:#080d15cd;border-radius:1px;color:#ffefd6}
#onlineLobby #onlineEntry .room-entry{display:grid;grid-template-columns:1fr auto;gap:10px}
#onlineLobby #createRoom{grid-column:1/-1;font:600 17px var(--serif);min-height:49px}
#onlineLobby #joinRoom{min-width:84px}
#onlineLobby #recentRoom{width:100%;margin-top:10px}
#onlineLobby .lobby-toolbar,#onlineLobby #readyStrip{background:linear-gradient(90deg,#1c2631cc,#0d131cce);border-radius:0;border-block:1px solid #c6a97666;padding:10px}
#onlineLobby #roomCodeLabel,#onlineLobby #readyTitle{font:600 15px Georgia,serif;letter-spacing:.12em;color:#ebcb90}
#onlineLobby .lobby-ring{background:linear-gradient(#080e16ea,#080e1660 65%,#080e16dd),url("./gathering-hall.webp") center/cover;padding:18px 14px}
#onlineLobby .lobby-ring-title{font:600 19px var(--serif);letter-spacing:.13em;color:#f5dfb8}
#onlineLobby .lobby-ring-title span:first-child:before{content:"◆　";font-size:11px}
#onlineLobby .ring{background:linear-gradient(90deg,#10324799,transparent 44%,#58192c77),url("./gathering-hall.webp") center 62%/cover;border:1px solid #dfbb7e88;box-shadow:inset 0 -32px 50px #080e16,0 7px 18px #0007;padding:8px;gap:0}
#onlineLobby .ring:before,#onlineLobby .ring:after{display:none}
#onlineLobby .ring>button{--seat:#8fe8ff;border:1px solid color-mix(in srgb,var(--seat) 45%,transparent);border-radius:0;min-height:170px;background:linear-gradient(0deg,#070d15ee,transparent 80%),linear-gradient(125deg,#1b72804d,transparent)}
#onlineLobby .ring>#seat1{--seat:#ffa3a8;background:linear-gradient(0deg,#070d15ee,transparent 80%),linear-gradient(235deg,#91294952,transparent)}
#onlineLobby .ring>button[data-occupied=true]{box-shadow:inset 0 0 26px color-mix(in srgb,var(--seat) 24%,transparent);border-color:var(--seat)}
#onlineLobby .ring-badge{color:var(--seat);font-size:16px}
#onlineLobby .ring>button canvas{width:clamp(76px,20vw,130px);height:auto;filter:drop-shadow(0 5px 5px #000)}
#onlineLobby .ring-vs{font:italic 23px Georgia,serif;color:#ffe6ae;text-shadow:0 2px 8px black}
#onlineLobby .lobby-floor[data-current=true]{outline:2px solid #f1cf88;outline-offset:-3px;box-shadow:inset 0 0 25px #e4b8673b}
@media(max-width:800px){
 #menu .arena-preview{position:relative;top:0;height:216px;min-height:216px}
 #menu .preview-halo{inset:18% 6% auto auto;width:min(38%,142px)}
 #menu .arena-preview #arenaPreviewArt{top:-2%;height:113%;width:51%}
 #menu .arena-preview .preview-copy{padding:12px 0 14px 17px;max-width:62%}
 #menu .preview-top{font-size:10px}
 #menu .menu-top{flex-wrap:wrap}
 #menu #modes{grid-template-columns:repeat(4,minmax(0,1fr));gap:3px}
 #menu #modes button{padding:3px 0;font-size:clamp(10px,3vw,13px);min-height:43px;letter-spacing:0}
 #menu #roster{grid-template-columns:repeat(4,minmax(0,1fr))}
 #menu #roster .fighter small{font-size:10px}
 #onlineLobby #readyStrip{display:flex;align-items:center;gap:5px}
 #onlineLobby #readyStrip[hidden]{display:none}
 #onlineLobby #readyStrip button{width:auto;flex:none}
 #onlineLobby .online-status{font-size:13px}
}
@media(max-width:360px){#menu #roster{grid-template-columns:repeat(3,minmax(0,1fr))}#menu #modes{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-height:480px){#onlineLobby .hall-scene{min-height:100px}#onlineLobby .hall-crest{display:none}}
`;
