// The full field fits in the 16:9 combat viewport. Cliffs are solid to the lower blast line.
const fields=[
 ['灰の断崖','絶壁・左右に壁キック',1,960,[[174,390,612,300],[240,275,165],[555,275,165],[403,188,154]]],
 ['鐘楼の門','上空の双塔・下を通過可能',5,960,[[124,413,712,278],[264,135,52,154],[644,135,52,154],[395,242,170],[130,308,108],[722,308,108]]],
 ['星渡りの城塞','広域・空中回廊と地下道',0,1440,[[170,661,1100,310],[76,542,300],[1064,542,300],[410,503,620],[270,379,255],[915,379,255],[586,360,268],[132,249,200],[1108,249,200],[461,221,188],[791,221,188],[290,393,46,108],[1104,393,46,108]]],
 ['霜の大峡谷','広域・段丘と両岸の足場',4,1536,[[322,698,892,320],[91,585,244],[1201,585,244],[386,565,207],[943,565,207],[640,480,256],[174,425,238],[1124,425,238],[481,332,210],[845,332,210],[218,284,65,125],[1253,284,65,125],[692,197,152]]],
 ['紫紺の大聖堂','広域・三層の長廊と尖塔',5,1632,[[135,768,1362,340],[210,623,375],[1047,623,375],[647,610,338],[106,462,222],[1304,462,222],[435,475,762],[310,320,62,126],[1260,320,62,126],[516,304,200],[916,304,200],[722,168,188],[54,311,145],[1433,311,145]]]
];
function landscape(name,layout,base,width,tiles){
 return {...STAGES[base],name,layout,width,height:width*9/16,base,
  platforms:tiles.map(([x,y,w,h],i)=>({x,y,w,h:h||12,solid:!!h,main:i===0}))}
}
// Append-only IDs. Scene indices 8–19 are atlas cells, not stage IDs.
const chapters=[
 ['宵桜の千本鳥居','参道・左右の縁台',2,3,'#fcbbc9',[[192,390,576,260],[242,293,130],[588,293,130],[421,207,118]]],
 ['紅旗の円形闘技場','平地・浮遊台なし',1,6,'#ffbc79',[[129,388,702,280]]],
 ['群青の大航路','船首と帆桁',4,10,'#96e8ff',[[182,398,596,260],[186,300,162],[386,233,188],[612,300,162]]],
 ['十三時の機巧塔','左右非対称・階段',3,15,'#ffd87e',[[207,408,546,260],[154,312,133],[330,239,115],[510,309,149],[709,208,112]]],
 ['翼の浮島','雲海・三つの島',4,21,'#fff3c7',[[269,399,422,48],[91,300,164],[705,300,164],[399,235,162]]],
 ['紅蓮の噴火口','火口・中央の岩棚',1,28,'#ff9965',[[215,382,530,250],[362,249,236]]],
 ['月雨の摩天楼','屋上・高低差あり',5,36,'#bbaaff',[[180,406,600,250],[188,274,168],[428,319,104],[604,274,168],[409,176,142]]],
 ['星詠みの礼拝堂','祭壇・左右の回廊',5,45,'#c5caff',[[155,400,650,280],[196,277,187],[577,277,187]]],
 ['どんぐりの郵便村','木の枝・低い足場',2,2,'#ffd58a',[[182,392,596,260],[261,307,153],[546,307,153]]],
 ['おかしの花園','マカロンの階段',1,8,'#ffd0de',[[190,414,580,260],[120,314,150],[328,238,120],[512,238,120],[690,314,150]]],
 ['珊瑚の小鳥島','南の浜辺・桟橋',4,18,'#a1ffef',[[160,392,640,230],[308,279,344]]],
 ['おひるね三日月','雲の上・二段の雲',5,32,'#ffe5a0',[[228,403,504,48],[190,305,146],[624,305,146],[372,230,216]]]
];
function chapterStage([name,layout,base,need,trim,tiles],index){
 const s=landscape(name,layout,base,960,tiles);
 delete s.base;
 return {...s,need,trim,sceneId:index+8,theme:'chapter'+index}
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
 if(s.sceneId!=null){
  const id=s.sceneId,soft=id>=16;
  const base=['#893d4c','#885045','#754537','#91653e','#7486ac','#7f372f','#392c64','#575081',
   '#915c36','#c26c91','#356879','#675887'][id-8];
  g.addColorStop(0,base);g.addColorStop(.72,'#131329');g.addColorStop(1,'#080f1b');
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=g;c.fillRect(x,y,w,h);
  const band=(dy,height,col)=>{c.fillStyle=col;c.fillRect(x,y+dy,w,height)};
  for(let k=0;k<w+20;k+=40){
   if(soft){
    circle(c,x+k,y+6,21,s.trim+'bb');
    circle(c,x+k,y+10,14,base);
    circle(c,x+k,y+13,5,s.trim);
    for(let j=0;j<4;j++)circle(c,x+k+20*(j%2),y+45+32*j,6-j,s.trim+'5a')
   }else if(id===10||id===8){
    for(let j=0;j<8;j++)line(c,x,y+12+j*20,x+w,y+12+j*20,'#170e1a77',3);
    if(k%80===0){
     c.fillStyle='#171125ad';c.fillRect(x+k-6,y+8,13,h);
     for(let j=0;j<5;j++)circle(c,x+k,y+20+j*26,2.6,s.trim)
    }
   }else if(id===11){
    const angle=k/80;
    c.save();c.translate(x+k,y+35);c.rotate(angle);
    for(let t=0;t<10;t++){c.rotate(Math.PI/5);c.fillStyle='#241729';c.fillRect(-3,13,6,7)}
    circle(c,0,0,14,'#37243b',s.trim,1);circle(c,0,0,5,base,s.trim,1);c.restore()
   }else if(id===14){
    c.fillStyle='#0a1433';c.fillRect(x+k,y+12,36,h);
    for(let j=0;j<8;j++)for(let t=0;t<3;t++){
     c.fillStyle=(k*3+j*5+t*2)%7<2?s.trim+'b0':'#263967';
     c.fillRect(x+k+4+10*t,y+20+j*16,7,9)
    }
   }else{
    const cx=x+k+20;
    path(c,[[cx-18,y+11],[cx+18,y+11],[cx+14,y+35],[cx,y+58],[cx-14,y+35]],'#080d23a0',s.trim+'66',1);
    path(c,[[cx,y+15],[cx+6,y+24],[cx,y+43],[cx-6,y+24]],s.trim+'99');
    if(h>70)line(c,cx,y+61,cx,y+h,s.trim+'55',1)
   }
  }
  band(0,9,'#171529');band(1,4,s.trim);band(8,1,s.trim+'8a');
  c.restore();line(c,x,y,x,y+h,s.trim,2);line(c,x+w,y,x+w,y+h,s.trim,2);return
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
// A single viewport-sized surface also works across newly deserialized room frames.
function landscapeLayer(c,m){
 const stage=m.stage;
 if(m.course||typeof document==='undefined')return null;
 const base=STAGES[m.s.stage],gimmick=m.s.gimmicks?STAGE_GIMMICKS[m.s.stage]:null;
 if(!base||stage.platforms[0].w!==base.platforms[0].w)return null;
 const k=W/(stage.width||W);
 let cache=landscapeLayer.current;
 if(!cache||cache.id!==m.s.stage||cache.gimmick!==gimmick){
  const canvas=cache?.canvas||document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  const g=canvas.getContext('2d');
  if(!g||g===c)return null;
  g.save();g.scale(k,k);
  const fixed=[];
  for(const [i,pl] of base.platforms.entries()){
   if(gimmick?.moving?.[i]||gimmick?.vanishing?.includes(i))continue;
   fixed[i]=true;
   if(pl.solid)masonry(g,pl,stage);else platform(g,pl,stage)
  }
  g.restore();cache=landscapeLayer.current={id:m.s.stage,canvas,fixed,gimmick}
 }
 c.drawImage(cache.canvas,0,0,stage.width||W,stage.height||H);return cache.fixed
}
function randomPanel(id){
 const online=id!=='stage',el=$(id),box=document.createElement('details'),summary=document.createElement('summary');
 box.className='stage-pool';box.appendChild(summary);
 const checks=[],labels=[],key='goro.stages.'+id;
 let shared;
 function available(i){
  if(Array.isArray(shared))return shared.includes(i);
  return !HIDDEN_FIGHTERS.length||!STAGES[i].need||challengeStats().totalKo>=STAGES[i].need
 }
 function title(i){
  const s=STAGES[i];
  if(!available(i))return '🔒 ？？？　累計'+s.need+'撃墜';
  return s.name+(s.need&&HIDDEN_FIGHTERS.length&&!(challengeStats().totalKo>=s.need)?'（ルーム共有）':'')
 }
 let saved;
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 const read=()=>{
  const picked=checks.flatMap((v,i)=>v.checked&&available(i)?[i]:[]);
  return picked.length?picked:checks.flatMap((v,i)=>available(i)?[i]:[])
 };
 function refresh(){
  if(+el.value>=0&&!available(+el.value))el.value='-1';
  const options=new Map(Array.from(el.options||[],o=>[+o.value,o]));
  if(!checks.some((v,i)=>v.checked&&available(i)))checks.forEach((v,i)=>{if(available(i))v.checked=true});
  checks.forEach((v,i)=>{
   const opt=options.get(i),name=title(i);
   if(v.disabled&&available(i)&&!Array.isArray(saved)&&!Array.isArray(shared))v.checked=true;
   v.disabled=!available(i);if(labels[i].textContent!==name)labels[i].textContent=name;
   if(v.disabled)v.checked=false;
   if(opt){
    const line=name+(v.disabled?'':' / '+STAGES[i].layout);
    if(opt.disabled!==v.disabled)opt.disabled=v.disabled;
    if(opt.textContent!==line)opt.textContent=line
   }
  });
  const count=checks.filter((_,i)=>available(i)).length;
  if(options.has(-1))options.get(-1).textContent='ランダム（'+read().length+' / '+count+'）';
  summary.textContent='ランダムステージスイッチ　'+read().length+' / '+count+(HIDDEN_FIGHTERS.length?'　累計 '+(challengeStats().totalKo||0)+' 撃墜':'');
  if(id==='ptStage')return;
  if(!online&&+el.value===-1)$('stageDescription').textContent='選択した'+read().length+'ステージから抽選'
 }
 for(const [i,s] of STAGES.entries()){
  const row=document.createElement('label'),v=document.createElement('input');
  v.type='checkbox';v.checked=!Array.isArray(saved)||saved.includes(i);checks.push(v);
  row.appendChild(v);const name=document.createElement('span');labels.push(name);name.textContent=s.name;row.appendChild(name);box.appendChild(row);
  v.onchange=()=>{if(!checks.some((c,j)=>c.checked&&available(j)))v.checked=true;changed()}
 }
 function changed(){
  try{localStorage.setItem(key,JSON.stringify(read()))}catch{}
  el.value='-1';el.onchange?.();refresh()
 }
 for(const [title,fn] of [['すべて',()=>true],['通常のみ',s=>!s.width],['広域のみ',s=>s.width>960]]){
  const b=document.createElement('button');b.type='button';b.textContent=title;
  b.onclick=()=>{checks.forEach((v,i)=>v.checked=fn(STAGES[i]));changed()};box.appendChild(b)
 }
 (randomPanel.panels??={})[id]=refresh;
 el.parentNode?.insertBefore?.(box,el.nextSibling);refresh();
 return {read,refresh,sync(pool,host,access){
  shared=access;box.hidden=!host;
  if(Array.isArray(pool)&&pool.length)checks.forEach((v,i)=>v.checked=pool.includes(i));
  else if(online)checks.forEach((v,i)=>v.checked=!Array.isArray(saved)||saved.includes(i));
  refresh()
 }}
}
export function landscapes(hook,client){
 hook('const RANDOM_STAGE=-1;', [landscape,chapterStage,wallKickUser,tryWallKick,solidContact].join('\n')+'\nfor(const data of '+JSON.stringify(fields)+')STAGES.push(landscape(...data));\nSTAGES.push(...'+JSON.stringify(chapters)+'.map(chapterStage));\nconst RANDOM_STAGE=-1;');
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
 hook('function draw(m,c,steady=false){',masonry+'\n'+landscapeLayer+'\nfunction draw(m,c,steady=false){');
 hook(' const camera=courseCamera(m),',' if(m.stage.width)c.scale(W/m.stage.width,W/m.stage.width);\n const camera=courseCamera(m),');
 hook('p.x>W||p.y<14)){let x=clamp(p.x,18,W-18),y=clamp(p.y-32,25,H-25)', 'p.x>courseWidth(m)||p.y<14)){let x=clamp(p.x,18,courseWidth(m)-18),y=clamp(p.y-32,25,courseHeight(m)-25)');
 hook('camera+W-124','camera+(m.stage.width||W)-124');
 hook('cameraY+H-105','cameraY+(m.stage.height||H)-105');
 hook(' for(const [index,p] of m.stage.platforms.entries()){',` const cachedTerrain=landscapeLayer(c,m);
 for(const [index,p] of m.stage.platforms.entries()){
  if(cachedTerrain?.[index]&&p.tempOwner===undefined)continue;`);
 // A stage can share another stage's soundtrack. Compare the bank, not the world ID.
 hook('battleTrack.stage!==match.s.stage', 'battleTrack.stage!==(STAGES[match.s.stage]?.base??match.s.stage)');
 hook('function paintMatchFrame(){syncBattleMusic();',`let lastPaint=null,lastTick=-1,lastCount=-1,lastFreeze=-1;
 function paintMatchFrame(){
  if(!match.over&&!paused&&mode!=='training'&&match===lastPaint&&match.frame===lastTick&&match.count===lastCount&&match.freeze===lastFreeze)return;
  lastPaint=paused?null:match;lastTick=match.frame;lastCount=match.count;lastFreeze=match.freeze;
  syncBattleMusic();`);
 hook('   platform(c,p,m.stage);','   if(p.solid)masonry(c,p,m.stage);else platform(c,p,m.stage);');
 hook('const x=p.x/6,y=p.y/7.5,w=p.w/6;', 'const k=960/(s.width||960),x=p.x*k/6,y=p.y*k/7.5,w=p.w*k/6;');
 hook('c.fillRect(x,y,w,p.main?6:3);','c.fillRect(x,y,w,p.solid?Math.min(72-y,p.h*k/7.5):p.main?6:3);');
 hook("stage=Number.isInteger(stage)&&STAGE_MUSIC_BANK[stage]?stage:0;", "stage=STAGES[stage]?.base??stage;stage=Number.isInteger(stage)&&STAGE_MUSIC_BANK[stage]?stage:0;");
 hook("'ランダム（全'+STAGES.length+'）'", "'ランダム'");
 hook('function renderHomeProgress(){','function renderHomeProgress(){for(const refresh of Object.values(randomPanel.panels||{}))refresh();');
 hook('function stageOptions(id){',randomPanel+'\nfunction stageOptions(id){');
 hook("$('stage').onchange();", "$('stage').onchange();let hostPool;const localPool=randomPanel('stage');$('stage').addEventListener('change',localPool.refresh);");
 hook("stageOptions('onlineStage');","stageOptions('onlineStage');hostPool=randomPanel('onlineStage');");
 hook("stage:+$('stage').value,", "stage:+$('stage').value,stagePool:localPool.read(),");
 hook("stage:+$('onlineStage').value,","stage:+$('onlineStage').value,stagePool:hostPool.read(),");
 hook("$('onlineStage').value=String(r.stage);","$('onlineStage').value=String(r.stage);hostPool?.sync(r.stagePool,host,r.stageAccess);");

 hook("'<p>↓ '+(posture", "'<p>'+(wallKickUser(FIGHTERS[i])?'壁キック可　':'')+'↓ '+(posture");
 hook('</style>', '.stage-pool{margin:10px 0;padding:12px;border:1px solid #87765177;color:#ebd29a;font-size:13px}.stage-pool summary{cursor:pointer}.stage-pool label{display:flex;gap:9px;align-items:center;padding:6px 0}.stage-pool input[type=checkbox]{width:19px;height:19px;accent-color:#c6a862}.stage-pool button{padding:7px;margin:3px;font-size:12px}</style>');
}
