// Cards already show the form below the name. Preserve the full name in
// accessible labels, the large preview, the detail sheet and game data.
function fighterLabel(el,name,card=false){
 const text=card?name.replace(/^(エルディアス|アウレリア)・(獣|異形|白鶴|六翼)$/,'$1'):name;
 el.textContent=text;
 const length=Array.from(text).length;
 el.style?.setProperty?.('--name-units',String(Math.max(1,length)));
}

// Give long pairs a natural break at the separator, never inside a word.
function fighterType(el,type){
 el.textContent=type;
 if(type.length<=7||!type.includes('・'))return;
 const [kind,action]=type.split('・');
 el.textContent='';
 for(const part of [kind,'・',action]){
  const item=document.createElement('i');
  item.textContent=part;
  el.appendChild(item)
 }
}

export function fighterLayout(html){
 const labels=[
  ["b.querySelector('span').textContent=brawlDisplayName(f);","fighterLabel(b.querySelector('span'),brawlDisplayName(f),true);fighterType(b.querySelector('small'),f.type);"],
  ["b.querySelector('span').textContent=locked?'？？？':brawlDisplayName(FIGHTERS[i]);","fighterLabel(b.querySelector('span'),locked&&!FIGHTERS[i].banner?'？？？':brawlDisplayName(FIGHTERS[i]),true);"],
  ["const name=document.createElement('strong');name.textContent=brawlDisplayName(f);","const name=document.createElement('strong');fighterLabel(name,brawlDisplayName(f),true);"],
  ["const type=document.createElement('small');type.textContent=f.type;","const type=document.createElement('small');fighterType(type,f.type);"],
  ["b.querySelector('small').textContent=locked?'未解放':FIGHTERS[i].type","fighterType(b.querySelector('small'),locked?'未解放':FIGHTERS[i].type)"],
  ["$('arenaPreviewName').textContent=name;","fighterLabel($('arenaPreviewName'),name);"],
  ["$('arenaFighterTitle').textContent=brawlDisplayName(f);","fighterLabel($('arenaFighterTitle'),brawlDisplayName(f));"]
 ];
 for(const [before,after] of labels){
  if(!html.includes(before))throw Error('Missing fighter label: '+before);
  html=html.replace(before,()=>after)
 }
 return html.replace('function brawlDisplayName(f){',()=>fighterType.toString()+'\n'+fighterLabel.toString()+'\nfunction brawlDisplayName(f){')
 .replace('</head>',()=>'<style>'+layout+'</style></head>')
}

const layout=`
/* Keep portrait baselines aligned even when one description wraps. */
#menu #roster .fighter,#arenaOnlinePicker .arena-picker-card{
 container-type:inline-size;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:0;
 min-width:0;padding:3px 2px 6px;scroll-margin-block:70px calc(76px + env(safe-area-inset-bottom))}
#menu #roster .fighter span,#arenaOnlinePicker .arena-picker-card strong{
 width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere;text-wrap:balance;
 font-size:12px;font-size:clamp(11px,calc(91cqi / var(--name-units,6)),16px);letter-spacing:.015em;
 line-height:1.25;padding:0;min-height:26px;display:grid;place-items:center}
#menu #roster .fighter small,#arenaOnlinePicker .arena-picker-card small{
 width:100%;padding:0 1px;white-space:normal;overflow-wrap:anywhere;text-wrap:balance;
 font-size:10px;font-size:clamp(9px,12cqi,12px);line-height:1.4;letter-spacing:0}
:is(#roster,#arenaOnlinePickerGrid) small i{font-style:normal}
@container (max-width:135px){
 :is(#roster,#arenaOnlinePickerGrid) small i{display:block;letter-spacing:-.07em}
 :is(#roster,#arenaOnlinePickerGrid) small i:nth-child(2){display:none}
}
#menu #roster .fighter canvas,#arenaOnlinePicker .arena-picker-card :is(canvas,img){
 display:block;width:100%;height:auto;aspect-ratio:1.24;object-fit:contain;flex:none}
#menu .arena-preview .preview-copy,.arena-fighter-head>div{container-type:inline-size;min-width:0}
#menu #arenaPreviewName,#arenaFighterDialog #arenaFighterTitle{
 overflow-wrap:anywhere;white-space:normal;text-wrap:balance;letter-spacing:.035em;
 font-size:20px;font-size:clamp(13px,calc(89cqi / var(--name-units,6)),var(--name-max,46px))}
#arenaFighterDialog #arenaFighterTitle{--name-max:26px}
#arenaFighterDialog #crestCaption{gap:4px;letter-spacing:0;text-wrap:balance}
#arenaFighterDialog #crestCaption:before{width:36px;height:36px;flex:none}
#arenaFighterDialog #crestView[open] div{max-width:100%}
@media(min-width:801px){#menu .arena-preview .sealLabel{top:54px}}
@media(max-width:480px){
 #arenaFighterDialog .arena-fighter-sheet{padding:10px}
 #arenaFighterDialog .arena-fighter-head{padding:10px;gap:8px;grid-template-columns:21% minmax(0,1fr) 40px}
 #arenaFighterDialog .arena-fighter-head canvas{width:100%;height:auto}
 #arenaFighterDialog #crestCaption{font-size:12px}
}
@media(max-width:800px){
 /* All three text blocks participate in flow, including the crest. */
 #menu .arena-preview{height:auto;min-height:232px;justify-content:flex-start;--gutter:clamp(13px,4vw,22px)}
 #menu .arena-preview .preview-top{position:relative;padding:14px var(--gutter) 6px;line-height:1.35}
 #menu .arena-preview .sealLabel{position:static;margin:0 var(--gutter);font-size:11px;line-height:1.3;letter-spacing:.06em}
 #menu .arena-preview #sealMark{width:25px;height:25px}
 #menu .arena-preview .preview-copy{width:54%;max-width:none;padding:8px 0 14px var(--gutter);margin-block:auto;background:none}
 #menu #arenaPreviewName{--name-max:34px;margin:4px 0 6px;line-height:1.18}
 #menu #arenaPreviewType{margin:0 0 7px;font-size:11px;line-height:1.45}
 #menu #arenaPreviewLore{font-size:11px;letter-spacing:.06em;line-height:1.45}
 #menu #arenaPreviewQuote{font-size:11px;line-height:1.5;margin:0 0 9px;text-wrap:balance}
 #menu #arenaPreviewDetail{font-size:11px;letter-spacing:0;padding:6px 5px;max-width:100%;min-height:35px;white-space:normal}
 #menu .arena-preview #arenaSeal{width:min(45%,198px);inset:52% 1.5% auto auto}
 #menu .arena-preview #arenaPreviewArt{width:min(46%,204px);height:94%;right:1%;top:5%}
}
@media(max-width:369px){
 #menu #roster,#arenaOnlinePicker .arena-picker-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
 #menu #arenaPreviewDetail{font-size:10px}
}
`;
