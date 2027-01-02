import {createLivingWorld} from './living-world.mjs';
// The full field fits in the 16:9 combat viewport. Cliffs are solid to the lower blast line.
const fields=[
 ['灰の断崖','絶壁・左右に壁キック',1,960,[[174,390,612,300],[240,275,165],[555,275,165],[403,188,154]]],
 ['鐘楼の門','上空の双塔・下を通過可能',5,960,[[124,413,712,278],[264,135,52,154],[644,135,52,154],[395,242,170],[130,308,108],[722,308,108]]],
 ['星渡りの城塞','広域・空中回廊と地下道',0,1440,[[170,661,1100,310],[76,542,300],[1064,542,300],[410,503,620],[270,379,255],[915,379,255],[586,360,268],[132,249,200],[1108,249,200],[461,221,188],[791,221,188],[290,393,46,108],[1104,393,46,108]],{score:'nocturne'}],
 ['霜の大峡谷','広域・段丘と両岸の足場',4,1536,[[322,698,892,320],[91,585,244],[1201,585,244],[386,565,207],[943,565,207],[640,480,256],[174,425,238],[1124,425,238],[481,332,210],[845,332,210],[218,284,65,125],[1253,284,65,125],[692,197,152]]],
 ['紫紺の大聖堂','広域・三層の長廊と尖塔',5,1632,[[135,768,1362,340],[210,623,375],[1047,623,375],[647,610,338],[106,462,222],[1304,462,222],[435,475,762],[310,320,62,126],[1260,320,62,126],[516,304,200],[916,304,200],[722,168,188],[54,311,145],[1433,311,145]]],
 ['日蝕の闘技場','円形闘技場・左右の観覧席',1,960,[[155,398,650,270],[172,259,140],[648,259,140]],{realmId:6,score:'flamenco',trim:'#ffd686',ground:'#94543b'}],
 ['月影の桜','桜の社・二段の舞台',2,960,[[206,399,548,270],[244,263,145],[571,263,145],[400,162,160]],{realmId:8,score:'taiko',trim:'#ffc4db',ground:'#863d51'}],
 ['湾岸の高楼','高層ビル・屋上のヘリポート',0,960,[[192,386,576,250],[359,248,242]],{realmId:9,score:'skyline',trim:'#ffd19d',ground:'#415676'}],
 ['電光環状線','電脳都市・空中の高速軌道',5,960,[[157,403,646,240],[81,270,188],[691,270,188],[368,184,224]],{realmId:10,score:'gridlock',trim:'#6cffff',ground:'#55318a'}]
];
function landscape(name,layout,base,width,tiles,details){
 return {...STAGES[base],...details,name,layout,width,height:width*9/16,base,
  platforms:tiles.map(([x,y,w,h],i)=>({x,y,w,h:h||12,solid:!!h,main:i===0}))}
}
function wallKickUser(f){
 return ['rush','morph','wing','chain','martial','glider','trickdog','flameform','cat','weasel','mouse','tiger','parrot','goblin'].includes(f.role)
}
function tryWallKick(m,p,consume){
 if(!m.stage.width||p.ground||p.wallKickLock>0||!p.buffer.jump||!wallKickUser(p.f))return false;
 for(const pl of m.stage.platforms){
  if(!pl.solid||p.y<pl.y+5||p.y>pl.y+pl.h+34)continue;
  const side=p.x<pl.x?-1:p.x>pl.x+pl.w?1:0;
  if(!side||Math.abs(p.x-(side<0?pl.x:pl.x+pl.w))>22)continue;
  consume('jump');p.vx=side*9;p.vy=-Math.max(13,p.f.jump*.94);p.face=side;
  p.jumpCut=0;p.wallKickLock=21;p.coyote=0;p.ledgeLock=16;
  burst(m,p.x-side*10,p.y-18,'#b3fff5',10);notify(m,'WALL KICK!');return true
 }
 return false
}
function solidContact(p,z,oldX,oldY){
 const l=z.x-10,r=z.x+z.w+10,b=z.y+z.h;
 if(p.x<=l||p.x>=r||p.y<=z.y||p.y-43>=b)return;
 if(oldY<=z.y&&p.vy>=0&&p.x>z.x-8&&p.x<z.x+z.w+8)return;
 if(oldY-43>=b&&p.vy<0){p.y=b+43;p.vy=0;return}
 if(oldX<=l||oldX>=r||oldY<=z.y){
  p.x=oldX<z.x+z.w/2?l:r;p.vx=0;return
 }
 // A teleport or a throw may have ended inside the masonry.
 const d=Math.min(p.x-l,r-p.x,p.y-z.y,b+43-p.y);
 if(d===p.y-z.y){p.y=z.y;p.vy=0}
 else if(d===b+43-p.y){p.y=b+43;p.vy=0}
 else{p.x=d===p.x-l?l:r;p.vx=0}
}
function masonry(c,p,s){
 const {x,y,w,h}=p,g=c.createLinearGradient(x,y,x,y+h);
 if(s.realmId===8){
  g.addColorStop(0,'#6a243b');g.addColorStop(.45,'#241028');g.addColorStop(1,'#120e20');
  c.fillStyle=g;c.fillRect(x,y,w,h);
  for(let i=0;i<=6;i++){
   const cx=x+10+i*(w-20)/6;
   c.fillStyle='#340f24';c.fillRect(cx-10,y+10,20,h-10);
   c.fillStyle='#963843';c.fillRect(cx-9,y+10,6,h-10);
   for(const side of [-1,1])if(i+side>=0&&i+side<=6){
    line(c,cx,y+75,cx+side*38,y+32,'#48131e',12);
    line(c,cx,y+71,cx+side*38,y+28,'#ae5249',3)
   }
   c.fillStyle='#d99c6d';c.fillRect(cx-10,y+46,20,5)
  }
  for(const dy of [6,25,84]){
   line(c,x,y+dy,x+w,y+dy,'#441328',13);
   line(c,x,y+dy-3,x+w,y+dy-3,'#b84941',5)
  }
  line(c,x,y,x+w,y,s.trim,5);return
 }
 if(s.realmId>=9){
  // Windows and rail lights stay inside the solid collision surface.
  const neon=s.realmId===10;
  g.addColorStop(0,s.ground);g.addColorStop(.16,'#171933');g.addColorStop(1,'#070a19');
  c.fillStyle=g;c.fillRect(x,y,w,h);
  for(let col=0;col<w-14;col+=18){
   for(let row=0;row<h-48;row+=18){
    const lit=(col*23+row*17+col*row)%67<23;
    c.fillStyle=lit?(neon?'#30aacc66':'#ffd09966'):'#02061788';
    c.fillRect(x+5+col,y+33+row,9,11)
   }
  }
  line(c,x,y,x+w,y,s.trim,5);line(c,x,y+16,x+w,y+16,neon?'#ff479d':'#ffe6aa',3);
  for(const edge of [x,x+w])line(c,edge,y,edge,y+h,s.trim,2);
  return
 }
 g.addColorStop(0,s.ground);g.addColorStop(.36,'#242839');g.addColorStop(1,'#090d17');
 c.fillStyle=g;c.fillRect(x,y,w,h);
 for(let i=0;i<w;i+=52){
  const cx=x+i+Math.min(52,w-i)*.5;
  line(c,x+i,y+5,x+i,y+h,'#121520',3);
  if(w-i<34)continue;
  path(c,[[cx-12,y+h],[cx-12,y+44],[cx,y+22],[cx+12,y+44],[cx+12,y+h]],'#0d1421a8','#6d7081',1);
  line(c,cx,y+42,cx,y+65,s.trim,2)
 }
 line(c,x,y,x+w,y,s.trim,5);line(c,x,y,x,y+h,s.trim,2);line(c,x+w,y,x+w,y+h,s.trim,2);
 line(c,x,y+h,x+w,y+h,'#89785f',2)
}
// Cache only the permanent scenery. Temporary player-built platforms stay live.
// Bound the backing store in whole display pixels. Keep the world transform
// unchanged, including on the wide maps and on deserialized room frames.
function landscapeLayer(c,m){
 const stage=m.stage;
 if(m.course||typeof document==='undefined')return null;
 const base=STAGES[m.s.stage],gimmick=m.s.gimmicks?STAGE_GIMMICKS[m.s.stage]:null;
 if(!base||stage.platforms[0].w!==base.platforms[0].w)return null;
 const k=W/(stage.width||W);
 const art=livingWorld.texture();
 let cache=landscapeLayer.current;
 if(!cache||cache.id!==m.s.stage||cache.gimmick!==gimmick||cache.art!==art){
  const canvas=cache?.canvas||document.createElement('canvas');
  const fixed=[];
  let top=H,bottom=0,left=W,right=0;
  for(const [i,p] of base.platforms.entries()){
   if(gimmick?.moving?.[i]||gimmick?.vanishing?.includes(i))continue;
   fixed[i]=true;
   // Include the vector fallback's shadow, trim, masonry and hanging badges.
   // Align the cropped bitmap to whole pixels. Textured lips are inside
   // the platform, but untextured masonry and shadows need extra room.
   const pad=art?16:48;
   left=Math.min(left,Math.floor((p.x*k-pad)/16)*16);
   right=Math.max(right,Math.ceil(((p.x+p.w)*k+pad)/16)*16);
   top=Math.min(top,Math.floor(p.y*k)-36);
   bottom=Math.max(bottom,Math.ceil((p.y+(p.solid?p.h:0))*k)+(p.solid?14:p.main?96:56))
  }
  top=Math.max(0,Math.floor(top/16)*16);bottom=Math.min(H,bottom);
  left=Math.max(0,left);right=Math.min(W,right);
  if(bottom<=top||right<=left)return null;
  canvas.width=right-left;canvas.height=bottom-top;
  const g=canvas.getContext('2d');
  if(!g||g===c)return null;
  g.save();g.translate(-left,-top);g.scale(k,k);
  for(const [i,pl] of base.platforms.entries()){
   if(!fixed[i])continue;
   if(!livingWorld.surface(g,pl,stage,m.s.stage,art)){
    if(pl.solid)masonry(g,pl,stage);else platform(g,pl,stage)
   }
  }
  g.restore();cache=landscapeLayer.current={id:m.s.stage,canvas,fixed,gimmick,art,top,left}
 }
 c.drawImage(cache.canvas,cache.left/k,cache.top/k,cache.canvas.width/k,cache.canvas.height/k);return cache.fixed
}
function randomPanel(id){
 const online=id!=='stage',el=$(id),box=document.createElement('details'),summary=document.createElement('summary');
 box.className='stage-pool';box.appendChild(summary);
 const checks=[],key='goro.stages.'+id;
 let saved;
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 const read=()=>checks.flatMap((v,i)=>v.checked?[i]:[]);
 function refresh(){
  summary.textContent='ランダムステージスイッチ　'+read().length+' / '+checks.length;
  if(id==='ptStage')return;
  if(!online&&+el.value===-1)$('stageDescription').textContent='選択した'+read().length+'ステージから抽選'
 }
 for(const [i,s] of STAGES.entries()){
  const row=document.createElement('label'),v=document.createElement('input');
  v.type='checkbox';v.checked=!Array.isArray(saved)||saved.includes(i);checks.push(v);
  row.appendChild(v);const name=document.createElement('span');name.textContent=s.name;row.appendChild(name);box.appendChild(row);
  v.onchange=()=>{if(!read().length)v.checked=true;changed()}
 }
 function changed(){
  try{localStorage.setItem(key,JSON.stringify(read()))}catch{}
  el.value='-1';el.onchange?.();refresh()
 }
 for(const [title,fn] of [['すべて',()=>true],['通常のみ',s=>!s.width],['広域のみ',s=>s.width>960]]){
  const b=document.createElement('button');b.type='button';b.textContent=title;
  b.onclick=()=>{checks.forEach((v,i)=>v.checked=fn(STAGES[i]));changed()};box.appendChild(b)
 }
 if(!read().length)checks.forEach(v=>v.checked=true);
 el.parentNode?.insertBefore?.(box,el.nextSibling);refresh();
 return {read,refresh,sync(pool,host){box.hidden=!host;if(host&&Array.isArray(pool)&&pool.length){checks.forEach((v,i)=>v.checked=pool.includes(i));refresh()}}}
}
export function landscapes(hook,client){
 hook('const RANDOM_STAGE=-1;', [landscape,wallKickUser,tryWallKick,solidContact].join('\n')+'\nfor(const data of '+JSON.stringify(fields)+')STAGES.push(landscape(...data));\nconst RANDOM_STAGE=-1;');
 hook('function resolveStage(stage,seed){',`function resolveStage(stage,seed,pool){
 let choices;
 if(stage===-1&&Array.isArray(pool)){
  const valid=STAGES.map((_,i)=>i).filter(i=>pool.includes(i));
  if(valid.length)choices=valid
 }`);
 hook('if(seed==null)return Math.floor(Math.random()*STAGES.length);', 'const choose=n=>choices?choices[n%choices.length]:n%STAGES.length;if(seed==null)return choose(Math.floor(Math.random()*(choices?.length||STAGES.length)));');
 hook('return ((h^(h>>>16))>>>0)%STAGES.length','return choose((h^(h>>>16))>>>0)');
 hook('stage:resolveStage(s.stage,s.seed)','stage:resolveStage(s.stage,s.seed,s.stagePool)');
 hook('m.course?.width||W','m.course?.width||m.stage?.width||W');
 hook('m.course?.height||H','m.course?.height||m.stage?.height||H');
 hook('  if(!z.oreBlock||','  if(z.solid){solidContact(p,z,oldX,oldY);continue}\n  if(!z.oreBlock||');
 hook('if(courseWallKick(m,p,consume))','if(tryWallKick(m,p,consume)||courseWallKick(m,p,consume))');
 hook('!p.groundOn.main&&jumpDir.y','!p.groundOn.main&&!p.groundOn.solid&&jumpDir.y');
 if(!client)return;
 hook('backdrop(c,m.stage,m.frame);','backdrop(c,m.stage,m.frame);if(!m.course)livingWorld.horizon(c,m.s.stage,m.frame,m.s.seed??((m.s.p1||0)*131+(m.s.p2||0)*53));');
 hook('function draw(m,c,steady=false){','const livingWorld=('+createLivingWorld+')();\n'+masonry+'\n'+landscapeLayer+'\nfunction draw(m,c,steady=false){');
 hook(' const camera=courseCamera(m),',' if(m.stage.width)c.scale(W/m.stage.width,W/m.stage.width);\n const camera=courseCamera(m),');
 hook('p.x>W||p.y<14)){let x=clamp(p.x,18,W-18),y=clamp(p.y-32,25,H-25)', 'p.x>courseWidth(m)||p.y<14)){let x=clamp(p.x,18,courseWidth(m)-18),y=clamp(p.y-32,25,courseHeight(m)-25)');
 hook('camera+W-124','camera+(m.stage.width||W)-124');
 hook('cameraY+H-105','cameraY+(m.stage.height||H)-105');
 hook(' for(const [index,p] of m.stage.platforms.entries()){',` const cachedTerrain=landscapeLayer(c,m);
 for(const [index,p] of m.stage.platforms.entries()){
  if(cachedTerrain?.[index]&&p.tempOwner===undefined)continue;`);
 // A stage can share another stage's soundtrack. Compare the bank, not the world ID.
 hook('battleTrack.stage!==match.s.stage', 'battleTrack.stage!==(STAGES[match.s.stage]?.base??match.s.stage)');
 hook('function paintMatchFrame(){syncBattleMusic();if(match.over&&resultFramePainted)return;',`let lastPaint=null,lastTick=-1,lastCount=-1,lastFreeze=-1;
 let pausedPaint=null;
 function invalidateBattle(){
  if(landscapeLayer.current)landscapeLayer.current.canvas.width=0;
  pausedPaint=lastPaint=null;resultFramePainted=false;landscapeLayer.current=null
 }
 pageFrames.wake.add(invalidateBattle);
 $('battle').addEventListener('contextrestored',invalidateBattle);
 function paintMatchFrame(){
  if(match.over&&resultFramePainted)return;
  // Training tools can still update the stage while the simulation is paused.
  if(paused&&pausedPaint===match&&!match.over&&mode!=='training')return;
  pausedPaint=paused?match:null;
  if(!match.over&&!paused&&mode!=='training'&&match===lastPaint&&match.frame===lastTick&&match.count===lastCount&&match.freeze===lastFreeze)return;
  lastPaint=paused?null:match;lastTick=match.frame;lastCount=match.count;lastFreeze=match.freeze;
  if(!paused&&!match.over)syncBattleMusic();`);
 hook('   platform(c,p,m.stage);','   if(m.course||!livingWorld.surface(c,p,m.stage,m.s.stage,livingWorld.texture())){if(p.solid)masonry(c,p,m.stage);else platform(c,p,m.stage)}');
 hook('const x=p.x/6,y=p.y/7.5,w=p.w/6;', 'const k=960/(s.width||960),x=p.x*k/6,y=p.y*k/7.5,w=p.w*k/6;');
 hook('c.fillRect(x,y,w,p.main?6:3);','c.fillRect(x,y,w,p.solid?Math.min(72-y,p.h*k/7.5):p.main?6:3);');
 hook("stage=Number.isInteger(stage)&&STAGE_MUSIC_BANK[stage]?stage:0;", "stage=STAGES[stage]?.base??stage;stage=Number.isInteger(stage)&&STAGE_MUSIC_BANK[stage]?stage:0;");
 hook('function stageOptions(id){',randomPanel+'\nfunction stageOptions(id){');
 hook("$('stage').onchange();", "$('stage').onchange();let hostPool;const localPool=randomPanel('stage');$('stage').addEventListener('change',localPool.refresh);");
 hook("stageOptions('onlineStage');","stageOptions('onlineStage');hostPool=randomPanel('onlineStage');");
 hook("stage:+$('stage').value,", "stage:+$('stage').value,stagePool:localPool.read(),");
 hook("stage:+$('onlineStage').value,","stage:+$('onlineStage').value,stagePool:hostPool.read(),");
 hook("$('onlineStage').value=String(r.stage);","$('onlineStage').value=String(r.stage);hostPool?.sync(r.stagePool,host);");

 hook("'<p>↓ '+(posture", "'<p>'+(wallKickUser(FIGHTERS[i])?'壁キック可　':'')+'↓ '+(posture");
 hook('</style>', '.stage-pool{margin:10px 0;padding:12px;border:1px solid #87765177;color:#ebd29a;font-size:13px}.stage-pool summary{cursor:pointer}.stage-pool label{display:flex;gap:9px;align-items:center;padding:6px 0}.stage-pool input[type=checkbox]{width:19px;height:19px;accent-color:#c6a862}.stage-pool button{padding:7px;margin:3px;font-size:12px}</style>');
}
