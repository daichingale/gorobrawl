// Align the corona with the painted disc in the 1440 × 810 title artwork.
function eclipse(){
 const title=document.getElementById('arenaTitle'),scene=title?.querySelector?.('.title-scene');
 if(!scene||!window.ResizeObserver||!window.MutationObserver)return;
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 canvas.width=canvas.height=360;
 canvas.style.cssText='position:absolute;pointer-events:none;mix-blend-mode:screen';
 scene.appendChild(canvas);
 let timer=0,visible=false;
 const arc=(a,r)=>[180+r*Math.cos(a),180+r*Math.sin(a)];
 function draw(){
  const t=performance.now()/1000;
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
  const x=(w-1440*k)*align+1098*k,y=(h-810*k)*.5+137*k;
  Object.assign(canvas.style,{left:x-180*k+'px',top:y-180*k+'px',width:360*k+'px',height:360*k+'px'});
  visible=!title.hidden&&!document.hidden&&!motion.matches&&w>0&&h>0&&x-170*k<w&&y+170*k>0;
  canvas.hidden=!visible;
  if(visible&&!timer){draw();timer=setInterval(draw,50)}
  if(!visible&&timer){clearInterval(timer);timer=0}
 }
 new ResizeObserver(sync).observe(scene);
 new MutationObserver(sync).observe(title,{attributes:true,attributeFilter:['hidden']});
 motion.addEventListener?.('change',sync);document.addEventListener('visibilitychange',sync);sync();
}
export const addEclipse=html=>html.replace('</script></body>',';('+eclipse.toString()+')();</script></body>');
