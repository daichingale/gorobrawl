function outfitSystem(){
 const names=['標準','紅蓮','蒼天','黄金','翡翠','紫苑','白銀','黒曜'];
 const shades=[[0,0,0],[248,57,79],[53,133,255],[255,179,36],[34,211,150],[176,104,252],[214,234,253],[76,75,103]];
 // The network and saves carry only the owner's original 0–7 palette.
 // Two extra swatches per outfit keep the same member recognizable after swaps.
 shades.push(
  [255,102,140],[41,209,229],[255,145,64],[81,112,244],
  [233,97,184],[123,231,132],[188,67,63],[255,194,89],
  [35,200,180],[219,176,255],[62,242,190],[240,75,110],
  [161,115,255],[255,206,85],[28,118,171],[107,221,251]
 );
 function member(base,role,part=0){
  if(!part)return base;
  if(role==='relay'&&part===2)return 16+base;
  return 8+base
 }
 function palette(base,p,f){
  if(f.role==='dual'&&(p.secondary||f.color==='#f3b4c2'))return member(base,f.role,1);
  if(f.role==='morph'&&(p.form==='beast'||f.style==='heavy'))return member(base,f.role,1);
  if(f.role==='relay')return member(base,f.role,p.relay??(f.color==='#c8b288'?1:f.color==='#93e3e0'?2:0));
  return base
 }
 const cache=shades.map(()=>new Map());
 // Recolour vector paints once per distinct swatch; no full-canvas filters or pixel reads.
 function dye(index,col){
  if(!index||typeof col!=='string'||col.length!==7||col[0]!=='#')return col;
  const table=cache[index];
  if(table.has(col))return table.get(col);
  const rgb=parseInt(col.slice(1),16),r=rgb>>16,g=rgb>>8&255,b=rgb&255;
  const lum=(r*.29+g*.57+b*.14)/255;
  let paint=col;
  if(lum>.126&&lum<.94&&!['#e8c9a4','#11141e','#e3cead','#141824','#f2d9a1','#e8c9a5'].includes(col)){
   const l=index===6?.25+lum*.77:index===7?.10+lum*.50:lum;
   const mix=shades[index].map((v,j)=>{
    const channel=l<.56?v*l/.56:v+(255-v)*(l-.56)/.44;
    return Math.round(channel*.91+[r,g,b][j]*.09)
   });
   paint='rgb('+mix.join(',')+')'
  }
  table.set(col,paint);return paint
 }
 const key='gorobrawl.fighter.colors.v1',saved=['',''];
 try{
  const data=JSON.parse(localStorage.getItem(key));
  for(let i=0;i<2;i++)if(typeof data?.[i]==='string'&&/^[0-7]{36,52}$/.test(data[i]))saved[i]=data[i]
 }catch{}
 const get=(id,slot=0)=>Number(saved[slot]?.[id])||0;
 function assign(m){
  const list=m.players,sets=m.s?.outfits;
  for(let i=0;i<list.length;i++){
   const p=list[i],id=p.fighter??p.type;
   let pick=m.horde&&i?i-1:sets?Number(sets[i]?.[id])||0:m.outfits?m.outfits[p.id]||0:get(id,i);
   let used=0;
   for(let j=0;j<i;j++){
    const q=list[j];
    if((q.fighter??q.type)===id)used|=1<<q.outfit
   }
   if(used&(1<<pick)){
    const order=[1,3,7,10,12,16,17,19,22,27,30,32].includes(id)?[2,1,4,6]:[1,2,3,6];
    pick=order.find(k=>!(used&(1<<k)))
   }
   p.outfit=pick;
   if(p.twin)p.twin.outfit=pick
  }
 }
 function open(id,slot=0,done=()=>{}){
  const f=FIGHTERS[id];if(!f)return;
  const dlg=$('outfitDialog'),grid=$('outfitGrid');
  $('outfitTitle').textContent=f.name+'　カラー選択';
  $('outfitMembers').textContent=({dual:'左から A人形・B人形',relay:'左から 霧灯・錆筒・疾輪',morph:'左から 通常形態・獣装形態',duet:'灯霊は本体と別の色で表示'})[f.role]||'';
  // Keep just one set of eight canvases. A repeat visit only needs
  // the pressed marker and a fresh callback for the active slot.
  const repaint=grid.dataset.hero!==String(id);
  // All eight swatches, including the first, use the same battle pose.
  if(repaint&&(f.banner||f.coast)&&typeof drawTravellerPlayer!=='undefined')drawTravellerPlayer.warm(drawTravellerPlayer.idFor(f));
  names.forEach((name,index)=>{
   let b=grid.children[index];
   if(!b){
    b=document.createElement('button');
    const art=document.createElement('canvas'),text=document.createElement('span');
    b.type='button';art.width=130;art.height=120;art.swatch=true;
    text.textContent=(index+1)+'　'+name;b.append(art,text);grid.appendChild(b)
   }
   if(repaint)lobbyAvatarPaint(b.firstElementChild,id,1,true,index);
   const active=String(get(id,slot)===index);
   if(b.getAttribute('aria-pressed')!==active)b.setAttribute('aria-pressed',active);
   b.onclick=()=>{
    if(get(id,slot)===index){dlg.close();return}
    const a=saved[slot].padEnd(FIGHTERS.length,'0').split('');a[id]=String(index);saved[slot]=a.join('');
    try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
    dlg.close();
    if(!slot){
     if(id===selected&&!window.refreshDuel)refreshArenaPreview(id);
     for(const k of ['onlineFighterArt','ptFace','expHeroArt']){
      const c=$(k);if(c&&Number(c.dataset.fighter)===id)lobbyAvatarPaint(c,id,1,true,index)
     }
    }
    if(scene==='menu')dlg.dispatchEvent(new Event('outfitchange'));
    done()
   }
  });
  if(repaint)grid.dataset.hero=String(id);
  dlg.showModal();dlg.scrollTop=0
 }
 return {open,get,assign,dye,names,palette,member,pack:()=>saved[0].padEnd(36,'0')}
}

function drawPlayerTag(c,m,p,name,x,y){
 if(m.rule!=='team'){c.fillText(name,x,y);return}
 const label=(p.team?'紅 ':'蒼 ')+name;
 c.save();c.font='bold 15px system-ui';
 const width=Math.ceil(c.measureText(label).width)+12;
 c.fillStyle=p.team?'#bb1839':'#0b5fc6';c.fillRect(x-width/2,y-16,width,22);
 c.strokeStyle=p.team?'#ff8591':'#67c7ff';c.lineWidth=1;c.strokeRect(x-width/2,y-16,width,22);
 c.fillStyle='white';c.fillText(label,x,y+1);c.restore()
}

export function goroColors(h,renderOnly=false){
 function patch(a,b){if(!h.includes(a))throw Error('Colour hook missing '+a);h=h.replace(a,()=>b)}
 patch('const $=id=>document.getElementById(id);','const $=id=>document.getElementById(id);\n'+outfitSystem.toString()+'\nconst wardrobe=outfitSystem();')
 patch('const S=(d,col,st=edge,w=2.2)=>ink(c,d,col,st,w),E=(x,y,w,h,col,st=edge,th=2,r=0)=>oval(c,x,y,w,h,col,st,th,r),D=(x1,y1,x2,y2,col,w=1.6)=>line(c,x1,y1,x2,y2,col,w);',`const baseOutfit=p.outfit??c.canvas?.outfit??0;
 const shade=wardrobe.palette(baseOutfit,p,f);
 const dye=col=>shade?wardrobe.dye(shade,col):col;
 const S=(d,col,st=edge,w=2.2)=>ink(c,d,dye(col),dye(st),w),E=(x,y,w,h,col,st=edge,th=2,r=0)=>oval(c,x,y,w,h,dye(col),dye(st),th,r),D=(x1,y1,x2,y2,col,w=1.6)=>line(c,x1,y1,x2,y2,dye(col),w);`)
 patch('const G=(y0,y1,...cols)=>{let g=c.createLinearGradient(0,y0,0,y1);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));','const G=(y0,y1,...cols)=>{let g=c.createLinearGradient(0,y0,0,y1);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),dye(v)));')
 patch('function draw(m,c,steady=false){',drawPlayerTag.toString()+'\nfunction draw(m,c,steady=false){wardrobe.assign(m);')
 patch("function lobbyAvatarPaint(canvas,id,face=1,group=false){", `function lobbyAvatarPaint(canvas,id,face=1,group=false,outfit=wardrobe.get(id)){
 if(canvas){
  canvas.outfit=outfit;canvas.portraitId=id;
  const f=FIGHTERS[id];
  if((f?.coast||f?.banner)&&!group&&(canvas.id==='myAvatar'||canvas.parentElement?.classList?.contains('lobby-actor'))){
   const ctx=canvas.getContext('2d');
   const refresh=()=>{
    if(canvas.isConnected&&canvas.portraitId===id&&canvas.outfit===outfit)lobbyAvatarPaint(canvas,id,face,false,outfit)
   };
   ctx.clearRect(0,0,canvas.width,canvas.height);
   if(drawTravellerPlayer.town(ctx,f,65,110,1.12,face,null,outfit,refresh))return;
   if(travellerPortrait(ctx,f,canvas.width,canvas.height,face))return
  }
  if(group&&(f?.regalia||f?.coast||f?.banner)&&!outfit&&!canvas.swatch){
   const refresh=()=>{
    if(canvas.portraitId===id&&!canvas.outfit&&canvas.dataset?.fighter!=='random')lobbyAvatarPaint(canvas,id,face,true,0)
   };
   if(travellerPortrait(canvas.getContext('2d'),f,canvas.width,canvas.height,face,refresh))return
  }
 }`)
 patch("const f=h.f||FIGHTERS[p.fighter],fig={...h,f,i:0};",`const f=h.f||(h.form==='beast'?NOVA_BEAST:h.relay?RELAY_FORMS[h.relay]:FIGHTERS[p.fighter]),fig={...h,f,i:0,secondary:h===p.twin,outfit:p.outfit};`);
 patch("for(const p of team){\n   if(p.down||p.dead)continue;\n   for(const h of [p,p.twin])", "wardrobe.assign(s);for(const p of team){\n   if(p.down||p.dead)continue;\n   for(const h of [p,p.twin])")
 patch("c.fillStyle=q.f.color;c.font='bold 13px system-ui';c.textAlign='center';c.fillText('B '+Math.round(q.damage)+'%',q.x,q.y-84);",`c.fillStyle=m.rule?p.tint:p.i?'#ff94a5':'#8dfcfc';c.font='bold 13px system-ui';c.textAlign='center';drawPlayerTag(c,m,p,'P'+(p.i+1)+' B '+Math.round(q.damage)+'%',q.x,q.y-94);`);
 const tag=h.match(/c.fillText\((m.rule\?\(\(m.seat===p.i\?.*?:'P1'),p.x,p.y-/);
 if(!tag)throw Error('No player label');
 const local=renderOnly?'':"!m.rule&&m.s.mode==='online'&&p.i===onlineSeat&&m.players[0].type===m.players[1].type?'▼ P'+(p.i+1):";
 patch(tag[0],`drawPlayerTag(c,m,p,(${local}${tag[1]})+(p.twin?' A':p.f.role==='relay'?' '+RELAY_NAMES[p.relay||0]:''),p.x,p.y-`);
 patch("if(h.inv%5>2)c.globalAlpha=.5;",`if(fig.secondary){
     c.fillStyle=ink;c.fillRect(h.x-32,h.y-111,64,19);
     c.fillStyle=p.id===myId?'#aefff8':bone;c.font='bold 13px sans-serif';c.textAlign='center';
     c.fillText((p.id===myId?'自分':p.label)+' B',h.x,h.y-97,61)
    }
    if(h.inv%5>2)c.globalAlpha=.5;`);
 patch("(p.id===myId?'自分':p.label)+' '+Math.floor(p.damage)", "(p.id===myId?'自分':p.label)+(p.twin?' A':FIGHTERS[p.fighter].role==='relay'?' '+RELAY_NAMES[p.relay||0]:'')+' '+Math.floor(p.damage)");
 patch("orb(-31,-57,8,'#ffc17a');poly([[-39,-53],[-32,-44],[-25,-54]],'#f3c692')",`const spirit=wardrobe.dye(wardrobe.member(baseOutfit,'duet',1),'#8599b1');orb(-31,-57,8,spirit);poly([[-39,-53],[-32,-44],[-25,-54]],spirit)`);
 const lamp=h.match(/if\(p.f.role==='duet'&&!p.companion.cool\).*?q.hp.*?\n/)[0];
 patch(lamp,lamp.replaceAll('p.f.color','spirit').replace('let q=p.companion;', "let q=p.companion;const spirit=wardrobe.dye(wardrobe.member(p.outfit,'duet',1),'#8599b1');").replace("spirit+'66'","p.f.color+'66'"));
 patch("if(h.guard)orb(h.x,h.y-27,36",`if(f.role==='duet'&&h.companion?.split&&!h.companion.cool){
     const q=h.companion,spirit=wardrobe.dye(wardrobe.member(p.outfit,'duet',1),'#8599b1');
     orb(q.x,q.y,15,'#292938',spirit,2);
     orb(q.x,q.y,9,spirit);orb(q.x,q.y,4,'#fff9ce')
    }
    if(h.guard)orb(h.x,h.y-27,36`);
 if(renderOnly)return h;
 patch("const f=FIGHTERS[i],art=$('arenaPreviewArt');if(!f||!art)return;","const f=FIGHTERS[i],art=$('arenaPreviewArt');if(!f||!art)return;art.outfit=wardrobe.get(i);$('colorMain').textContent=f.name+'　カラー変更　／　'+wardrobe.names[art.outfit];")
 patch('<div id="drawSettings"', '<button class="colorButton" id="colorMain" type="button">カラー変更</button><div id="drawSettings"')
 patch('<select id="opponent"></select>','<select id="opponent"></select><button class="colorButton" id="colorOther" type="button">相手のカラー変更</button>')
 patch('</button></div></div><button id="ringRules"', '</button></div><button class="colorButton" id="colorRoom" type="button">カラー変更</button></div><button id="ringRules"')
 patch('<button type="button" id="expHeroInfo"', '<button type="button" class="colorButton" id="colorHero">カラー変更</button><button type="button" id="expHeroInfo"')
 patch('<div id="ptOffline">','<button class="colorButton" id="colorParty" type="button">カラー変更</button><div id="ptOffline">')
 patch("hero=id;lobbyAvatarPaint($('ptFace'),id,1,true);","hero=id;$('ptFace').dataset.fighter=String(id);lobbyAvatarPaint($('ptFace'),id,1,true);")
 patch("const drawMode=installDraw();",`const drawMode=installDraw();
 $('colorMain').onclick=()=>wardrobe.open(selected);
 $('colorOther').onclick=()=>wardrobe.open(+$('opponent').value,1);
 $('colorParty').onclick=()=>wardrobe.open(+$('ptFace').dataset.fighter||0);
 $('colorHero').onclick=()=>wardrobe.open(+$('expHero').value);
 $('colorRoom').onclick=()=>wardrobe.open(+$('onlineFighter').value,0,()=>{
  if(onlineSeat>=0)arenaSeat(onlineSeat);else if(benchIndex()>=0)joinBench(true)
 });`)
 patch("function roomSend(data){","function roomSend(data){if(['start','seat','queue'].includes(data.type))data.outfits=wardrobe.pack();")
 patch("send({type:'start',ready:!room.members", "send({type:'start',outfits:wardrobe.pack(),ready:!room.members")
 patch("+'&fighter='+(Number(hero.value)||0)", "+'&outfit='+wardrobe.get(+hero.value)+'&fighter='+(Number(hero.value)||0)")
 patch("send({type:'start',ready:!room?.members","send({type:'start',outfit:wardrobe.get(+hero.value),ready:!room?.members")
 patch("for(let i=0;i<r.seats.length;i++){let v=r.seats[i],b=$('seat'+i)",`$('colorRoom').disabled=r.running;
 const ringLooks={players:r.seats.map((v,i)=>({type:v?.fighter??-1-i})),s:{outfits:r.seats.map(v=>({[v?.fighter]:v?.outfit||0}))}};
 wardrobe.assign(ringLooks);
 for(let i=0;i<r.seats.length;i++){let v=r.seats[i],b=$('seat'+i)`)
 patch('if(canvas.dataset.avatar!==String(avatarId)){canvas.dataset.avatar=String(avatarId);lobbyAvatarPaint(canvas,avatarId,i?-1:1)}',`const color=ringLooks.players[i].outfit;
 if(v&&r.seats.some((other,j)=>i!==j&&other?.fighter===v.fighter))$('seatFighter'+i).textContent+=' ・ '+wardrobe.names[color];
 if(canvas.dataset.avatar!==String(avatarId)||canvas.outfit!==color){canvas.dataset.avatar=String(avatarId);lobbyAvatarPaint(canvas,avatarId,i?-1:1,true,color)}`)
 patch('<dialog id="draftResult"',`<dialog id="outfitDialog" aria-labelledby="outfitTitle"><div><b id="outfitTitle"></b><button type="button" id="outfitClose">閉じる</button></div><small id="outfitMembers"></small><div id="outfitGrid"></div><small>同じキャラで色が重なると、後のプレイヤーの色が自動で変わります。</small></dialog><dialog id="draftResult"`)
 patch(" $('colorMain').onclick", " $('outfitClose').onclick=()=>$('outfitDialog').close();\n $('colorMain').onclick")
 patch('</head>',`<style>
 button.colorButton,#menu button.colorButton{color:#f6dca8;background:#171a22;border:1px solid #8c744d;padding:10px 12px;font:600 13px system-ui;min-height:38px;margin:6px 0}
 #colorMain,#colorOther{width:100%}#battleOptions1:has(#opponent:disabled) #colorOther{display:none}
 #outfitDialog{box-sizing:border-box;width:min(94vw,640px);max-height:94dvh;padding:14px;border:1px solid #bd995f;background:linear-gradient(145deg,#232734,#0b1018);color:#fff1da}
 #outfitDialog::backdrop{background:#03050ad9}
 #outfitDialog>div:first-child{display:flex;align-items:center;justify-content:space-between;font:18px serif}
 #outfitGrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:12px 0}
 #outfitGrid button{display:block;padding:5px 1px;font:600 12px system-ui;background:#10151d;color:#ddd4c3;border:1px solid #53525a}
 #outfitGrid canvas{display:block;width:100%;height:auto;max-height:28vh;object-fit:contain}
 #outfitGrid button[aria-pressed=true]{border:2px solid #ffd28a;color:#ffe3a5;background:#463623}
 #outfitDialog small{color:#d5c8ac;font:12px system-ui}
 #drawOrder button{font:12px system-ui;padding:6px;color:#ffe5b3;background:#232735}
 @media(max-width:480px) and (orientation:portrait){#outfitGrid{grid-template-columns:repeat(2,minmax(0,1fr))}#outfitGrid canvas{height:13vh}}
 </style></head>`)
 return h
}
