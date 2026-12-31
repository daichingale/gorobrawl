// Align the corona with the painted disc in the 1440 × 810 title artwork.
function eclipse(){
 const title=document.getElementById('arenaTitle'),scene=title?.querySelector?.('.title-scene');
 if(!scene||!window.ResizeObserver||!window.MutationObserver)return;
 const skies=[
  ['dawn','暁の聖剣','#ffcf77'],['ice','氷天の聖堂','#8effef'],
  ['sakura','月影の桜','#ffb4cd'],['lava','紅蓮の城塞','#ff7534'],
  ['stars','星詠みの塔','#ffe2ad'],['eclipse','永夜の日食','#ffce85']
 ];
 const key='gorobrawl.title.sky',dialog=document.getElementById('skyDialog');
 const image=id=>id==='eclipse'?'/arena/eternal-night.webp':'/skies/'+id+'.webp';
 let chosen='dawn';
 try{const saved=localStorage.getItem(key);if(skies.some(([id])=>id===saved))chosen=saved}catch{}
 function select(id){
  chosen=id;title.dataset.sky=id;
  scene.style.setProperty('--sky','url("'+image(id)+'")');
  for(const b of dialog.querySelectorAll('[data-sky]'))b.setAttribute('aria-pressed',String(id===b.dataset.sky));
 }
 select(chosen);
 document.getElementById('skyOpen').onclick=()=>{
  if(!dialog.querySelector('[data-sky]')){
   for(const [id,name] of skies){
    const b=document.createElement('button'),img=document.createElement('img'),caption=document.createElement('span');
    img.src=image(id);img.alt='';caption.textContent=name;b.type='button';b.dataset.sky=id;
    b.setAttribute('aria-pressed',String(id===chosen));b.append(img,caption);
    b.onclick=()=>{select(id);try{localStorage.setItem(key,id)}catch{}dialog.close();sync()};
    document.getElementById('skyList').appendChild(b)
   }
  }
  dialog.showModal()
 };
 document.getElementById('skyDone').onclick=()=>dialog.close();
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 canvas.width=canvas.height=360;
 canvas.style.cssText='position:absolute;pointer-events:none;mix-blend-mode:screen';
 scene.appendChild(canvas);
 let alignX=.72,timer=0,visible=false;
 const arc=(a,r)=>[180+r*Math.cos(a),180+r*Math.sin(a)];
 function drift(t){
  const w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  const ice=chosen==='ice',petal=chosen==='sakura',stars=chosen==='stars',lava=chosen==='lava';
  const color=skies.find(([id])=>id===chosen)[2];
  const scale=Math.max(w/1672,h/941),offset=(w-1672*scale)*alignX;
  const [mx,my]=ice?[1190,276]:petal?[1260,111]:stars?[1250,260]:lava?[1260,412]:[1205,350];
  const cx=offset+mx*scale,cy=(h-941*scale)/2+my*scale;
  const r=scale*(lava?220:ice?245:stars?120:155);
  const pulse=0.5+0.5*Math.sin(t*(lava?2.7:1.1));
  const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  ctx.fillStyle=g;ctx.globalAlpha=.12+.26*pulse;
  ctx.fillRect(cx-r,cy-r,r*2,r*2);
  if(ice){
   ctx.save();ctx.translate(cx,cy);ctx.scale(1.45,.32);ctx.rotate(.08*Math.sin(t*.4));
   ctx.globalAlpha=.24;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore()
  }
  for(let i=0;i<(petal?31:65);i++){
   const seed=i*.61803399%1,q=(t*(.021+.005*(i%6))+.732*i)%1;
   const size=(.6+seed)*Math.min(1.15,h/500);
   let x=(.06+.93*seed)*w,y=(ice||petal?q:1-q)*h;
   x+=Math.sin(t*(.48+seed)+i)*(petal?26:9)+(petal?45:10)*(.5-q);
   let alpha=Math.sin(q*Math.PI)*(.44+.4*seed);
   if(stars){
    x=seed*w;y=(i*.437%1)*h*.68;
    alpha=.18+.66*Math.pow(.5+.5*Math.sin(t*(.6+seed)+i),4)
   }
   ctx.globalAlpha=alpha;ctx.fillStyle=i%4?color:'#fff8d9';
   ctx.beginPath();
   if(petal)ctx.ellipse(x,y,3.8*size,(.4+1.35*Math.abs(Math.sin(t+i)))*size,t*.86+i,0,Math.PI*2);
   else ctx.arc(x,y,size*(lava?1.1:.84),0,Math.PI*2);
   ctx.fill();
   if(stars&&alpha>.59){
    ctx.fillRect(x-.32,y-4*size,.64,8*size);ctx.fillRect(x-3*size,y-.32,6*size,.64)
   }
  }
 }
 function draw(){
  const t=performance.now()/1000;
  if(chosen!=='eclipse')return drift(t);
  ctx.clearRect(0,0,360,360);
  // Fade into the clouds at either end, leaving the bell tower in shadow.
  for(let j=0;j<160;j++){
   const u=j/160,a=2.62+3.02*u;
   const fade=Math.min(1,u*9,(1-u)*7);
   const wave=Math.sin(17*a-t*1.4)+.6*Math.sin(31*a+t*2)+.4*Math.sin(71*a-t*3);
   const heat=(.75+.25*Math.sin(5*a-t))*(1+.27*wave);
   const len=9+heat*14+4*Math.sin(117*a+2*t);
   const [x,y]=arc(a,117),[tx,ty]=arc(a+.045*Math.sin(11*a+t),117+len);
   const g=ctx.createLinearGradient(x,y,tx,ty);
   g.addColorStop(0,'#ffecad');g.addColorStop(.32,'#ffad47ac');g.addColorStop(1,'#ff691300');
   ctx.globalAlpha=Math.min(.64,.39*heat*fade);
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(...arc(a-.023,117));
   ctx.quadraticCurveTo(...arc(a-.028,123+len*.3),tx,ty);
   ctx.quadraticCurveTo(...arc(a+.023,122+len*.4),...arc(a+.024,117));ctx.fill();
  }
  for(let i=0;i<24;i++){
   const q=(i*.618+t*(.16+i%5*.025))%1,a=2.85+2.52*((i*17)%24)/24;
   const [x,y]=arc(a+.024*Math.sin(t+i),122+q*27);
   ctx.globalAlpha=.63*Math.sin(Math.PI*q);ctx.fillStyle='#ffd88a';
   ctx.beginPath();ctx.arc(x,y-q*q*9,.5+i%4*.24,0,Math.PI*2);ctx.fill();
  }
 }
 function sync(){
  const w=scene.clientWidth,h=scene.clientHeight,k=Math.max(w/1440,h/810);
  const align=parseFloat(getComputedStyle(scene).backgroundPositionX.split(',')[2])/100;
  alignX=align;
  const x=(w-1440*k)*align+1098*k,y=(h-810*k)*.5+137*k;
  const original=chosen==='eclipse';
  const d=Math.min(1,960/Math.max(w,h,1));
  canvas.width=original?360:Math.round(w*d);canvas.height=original?360:Math.round(h*d);
  if(!original)Object.assign(canvas.style,{left:'0',top:'0',width:'100%',height:'100%'});
  else Object.assign(canvas.style,{left:x-180*k+'px',top:y-180*k+'px',width:360*k+'px',height:360*k+'px'});
  visible=!title.hidden&&!document.hidden&&!motion.matches&&w>0&&h>0&&(!original||(x-170*k<w&&y+170*k>0));
  canvas.hidden=!visible;
  if(visible){draw();if(!timer)timer=setInterval(draw,50)}
  if(!visible&&timer){clearInterval(timer);timer=0}
 }
 new ResizeObserver(sync).observe(scene);
 new MutationObserver(sync).observe(title,{attributes:true,attributeFilter:['hidden']});
 motion.addEventListener?.('change',sync);document.addEventListener('visibilitychange',sync);sync();
}
export const addEclipse=html=>html
 .replace('<title>GOROBRAWL — 対戦アクション','<title>GORO BRAWL — 暁の継承者')
 .replace(' · 永夜の巡礼</div>',' · 暁の継承者</div>')
 .replace('class="title-chapter">永夜の巡礼','class="title-chapter">暁の継承者')
 .replace(/(\.title-scene\{[^}]*?)url\("\/arena\/eternal-night\.webp"\)/g,'$1var(--sky,url("/skies/dawn.webp"))')
 .replace('<button id="arenaTitleRecent"', '<button id="skyOpen" type="button" aria-haspopup="dialog">背景変更</button><button id="arenaTitleRecent"')
 .replace('<section id="arenaTitle"', '<dialog id="skyDialog" aria-labelledby="skyHeading"><header><h2 id="skyHeading">タイトル背景</h2><button id="skyDone" type="button">閉じる</button></header><div id="skyList"></div></dialog><section id="arenaTitle"')
 .replace('</head>',`<style>
#arenaTitle .title-secondary{column-gap:16px}
#arenaTitle:not([data-sky=eclipse]) .title-scene{background-position:center,center,72% center,center}
#skyDialog{width:min(650px,94vw);max-height:90dvh;overflow:auto;padding:18px;background:linear-gradient(150deg,#1b212b,#0b1018);color:#f4e9d3;border:1px solid #99805a;box-shadow:0 20px 85px #000c}
#skyDialog::backdrop{background:#040609da}
#skyDialog header{display:flex;align-items:center;justify-content:space-between;margin:0 0 15px;padding:0;background:none}
#skyDialog h2{margin:0;font:500 20px "Yu Mincho",serif;letter-spacing:.12em}
#skyDone{color:#f3dfbc;background:transparent;border:1px solid #7b6b50;padding:7px 12px;font-size:13px}
#skyList{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#skyList button{position:relative;padding:0;border:1px solid #5b5244;border-radius:2px;background:#111722;color:#efe6d6;overflow:hidden}
#skyList button[aria-pressed=true]{border-color:#ffda87;box-shadow:0 0 0 1px #ffda87;color:#ffda87}
#skyList button[aria-pressed=true]:before{content:'◆';position:absolute;top:6px;left:7px;text-shadow:0 1px 4px black}
#skyList img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}
#skyList span{display:block;padding:8px 0;font:500 14px "Yu Mincho",serif;letter-spacing:.08em}
@media(min-width:580px){#skyList{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:410px){#arenaTitle .title-secondary{column-gap:12px}#arenaTitle .title-secondary button{font-size:11px}}
</style></head>`)
 .replace('</script></body>',';('+eclipse.toString()+')();</script></body>');
