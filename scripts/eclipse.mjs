// Align the corona with the painted disc in the 1440 × 810 title artwork.
function eclipse(){
 const title=document.getElementById('arenaTitle'),scene=title?.querySelector?.('.title-scene');
 if(!scene||!window.ResizeObserver||!window.MutationObserver)return;
 const skies=[
  ['bay','黎明の湾岸','#ffcd89'],['neon','雨夜のネオン','#83ecff'],
  ['dawn','暁の聖剣','#ffcf77'],['ice','氷天の聖堂','#8effef'],
  ['sakura','月影の桜','#ffb4cd'],['lava','紅蓮の城塞','#ff7534'],
  ['stars','星詠みの塔','#ffe2ad'],['eclipse','永夜の日食','#ffce85']
 ];
 const key='gorobrawl.title.sky',dialog=document.getElementById('skyDialog');
 const mixes={bay:'潮風の序曲',neon:'電光疾走',dawn:'暁を裂く刃・原曲',ice:'氷晶の残響',sakura:'花霞の舞',lava:'焔の進軍',stars:'星降る円舞',eclipse:'影の逆流'};
 // Stable roster slots, never the temporary pool shared by a room.
 const portraits={dawn:[46,47],ice:[42],sakura:[44,48],lava:[43],stars:[49],eclipse:[45]};
 const scenes={dawn:'背中合わせの誓い',ice:'銀翼と氷の聖堂',sakura:'月下の道連れ',lava:'鎖を断つ一合',stars:'掌の銀河',eclipse:'黒翼の急降下'};
 const missing=id=>portraits[id].filter(slot=>!unlockedFighter(slot)).length;
 const edition=location.pathname.split('/')[1];
 const viewKey=key+'.portrait.'+edition;
 const urban=id=>id==='bay'||id==='neon';
 const image=(id,thumb=false,hero=false)=>thumb&&!hero&&!urban(id)?'/eldias/view-'+id+'.webp':hero||urban(id)?'/eldias/'+(thumb?'thumb-':'title-')+id+'.webp':id==='eclipse'?'/arena/eternal-night.webp':'/skies/'+id+'.webp';
 let chosen='dawn',preferred='',portrait=false;
 try{
  const saved=localStorage.getItem(key);
  if(skies.some(([id])=>id===saved))chosen=saved;
  preferred=localStorage.getItem(viewKey)||''
 }catch{}
 const list=document.getElementById('skyList');
 function select(){
  portrait=preferred===chosen&&!!portraits[chosen]&&!missing(chosen);
  title.dataset.sky=chosen;
  title.classList.toggle('portrait-art',portrait);
  title.style.setProperty('--skyTone',skies.find(row=>row[0]===chosen)[2]);
  document.getElementById('skyOpen').textContent='背景・音楽';
  title.querySelector('.sky-credit').textContent='♪　'+mixes[chosen];
  title.dataset.theme=chosen==='dawn'?'anthem':'sky-'+chosen;
  scene.style.setProperty('--sky','url("'+image(chosen,false,portrait)+'")');
 }
 select();
 function renderList(){
  list.replaceChildren();
  for(const hero of [false,true]){
   const heading=document.createElement('h3');
   heading.textContent=hero?'戦士の情景　'+Object.keys(portraits).filter(id=>!missing(id)).length+' / 6':'基本の風景';
   list.append(heading);
   for(const [id,name] of skies){
    if(hero&&!portraits[id])continue;
    const b=document.createElement('button'),caption=document.createElement('span');
    b.type='button';
    if(hero&&missing(id)){
     b.disabled=true;b.textContent='◆　'+name;
     caption.textContent='対象の戦士をあと'+missing(id)+'人解放';
     b.append(caption);list.append(b);continue
    }
    const img=document.createElement('img');
    img.loading='lazy';img.src=image(id,true,hero);img.alt='';
    caption.textContent=hero?scenes[id]:name;
    if(hero)b.dataset.portrait=id;else b.dataset.sky=id;
    const song=document.createElement('small');
    song.textContent=hero?portraits[id].map(i=>brawlDisplayName(FIGHTERS[i])).join('・')+' ／ ♪ '+mixes[id]:'♪ '+mixes[id];
    caption.append(song);
    b.setAttribute('aria-pressed',String(id===chosen&&portrait===hero));b.append(img,caption);
    b.onclick=()=>{
     if(hero&&missing(id))return;
     chosen=id;preferred=hero?id:'';select();
     try{localStorage.setItem(key,id);localStorage.setItem(viewKey,preferred)}catch{}
     dialog.close();sync();syncMenuAudio?.()
    };
    list.append(b)
   }
  }
 }
 document.getElementById('skyOpen').onclick=()=>{
  renderList();dialog.showModal();
  list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 };
 dialog.addEventListener('close',()=>list.replaceChildren());
 window.refreshTitleArt=()=>{
  if(portraits[chosen]&&preferred===chosen&&portrait!==(missing(chosen)===0)){select();sync()}
  if(dialog.open)renderList()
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
 // Coordinates refer to the right-hand 920px of the artwork at 75% scale.
 const {sin,cos,PI,abs,pow}=Math, tau=PI*2;
 const path=(d,fill)=>{ctx.fillStyle=fill;ctx.fill(new Path2D(d))};
 function haze(x,y,w,h,c,a){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);ctx.globalAlpha*=a;
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,c);g.addColorStop(1,c+'00');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function line(points,color,width){
  ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
 }
 let next=0,procession=[],visit=0;
 // Trace the ridge in the same coordinate system as the painted ruins.
 const ridge=[[60,298],[94,286],[110,280],[128,275],[136,270],[156,266],[161,259],[173,256],[182,251],[188,246],[202,242],[217,241],[225,237],[237,236],[243,232],[259,229],[270,224],[292,222],[320,216]];
 const ground=new Path2D('M60 90L320 90');
 for(let i=ridge.length-1;i>=0;i--)ground.lineTo(...ridge[i]);
 ground.closePath();
 function floorAt(x){
  const i=ridge.findIndex(([px])=>px>=x);
  const [left,a]=ridge[i-1],[right,b]=ridge[i];
  return a+(b-a)*(x-left)/(right-left)
 }
 function dawn(t){
  if(t>=next){
   const giant=!next||Math.random()<.54,dir=Math.random()<.5?1:-1,n=giant?1+Math.floor(Math.random()*2):4+Math.floor(Math.random()*6);
   const speed=giant?7:9,group={};
   for(let i=0;i<n;i++)procession.push({dir,group,offset:Math.random()*.83,start:t+i*(giant?6:1.12)-(next?0:13),speed,giant,h:(giant?46:10)*(1+.32*Math.random())});
   next=t+14+Math.random()*13
  }
  procession=procession.filter(p=>t-p.start<30);
  ctx.save();ctx.clip(ground);
  let prev=null;
  for(const {dir,start,speed,giant,h,offset,group} of procession){
   const x=dir>0?94+(t-start)*speed:296-(t-start)*speed;
   if(x<94||x>296)continue;
   const phase=(t-start)*(giant?1.85:5.6)+offset,step=sin(phase),ink=giant?'#171316':'#120e10';
   const y=floorAt(x);
   const edge=Math.min(1,Math.max(0,(Math.min(x-94,296-x)-13)/36));
   ctx.save();ctx.globalAlpha=(giant?.85:.95)*edge*edge*(3-2*edge);
   const drop=pow(abs(step),3)*(giant?2.6:1.8),sway=sin(phase-.45);
   const wrist=[x+dir*h*.14,y+1+h*(-24+drop+1.8*sway)/50];
   if(!giant&&prev?.group===group){
    const [ax,ay]=prev.wrist;
    ctx.beginPath();ctx.moveTo(ax,ay);
    ctx.quadraticCurveTo((x+ax)*.5,(ay+wrist[1])*.5+3+.92*sin(phase+.7),...wrist);
    ctx.lineWidth=.61;ctx.strokeStyle=ink;ctx.stroke()
   }
   prev={group,wrist};
   ctx.translate(x,y+1);ctx.scale(dir*h/50,h/50);ctx.lineCap='round';
   for(const side of [-1,1]){
    const lift=Math.max(0,side*cos(phase)),foot=side*step*(giant?6:9);
    const ankle=(floorAt(x+dir*foot*h/50)-y)*50/h-lift*(giant?4:6);
    line([[0,-22+drop],[foot*.52+2+lift*3,-12+ankle*.54],[foot,ankle],[foot+3,ankle+.6*lift]],ink,giant?4.5:4)
   }
   ctx.translate(0,drop-22);ctx.rotate((giant?.022:.11)+.055*sway);ctx.translate(0,22);
   path('M-5 -41 Q3 -47 10 -40 L6 -29 10 -16 1 -20 -6 -15 -10 -19 -5 -28Z',ink);
   ctx.fillStyle=ink;ctx.beginPath();ctx.ellipse(6+sin(phase-.8),-45+.65*sin(2*phase-.8),4,5,-.45,0,tau);ctx.fill();
   for(const side of [-1,1]){
    const swing=side*sin(phase-.35);
    line([[side*4,-39+side*1.6*sway],[swing*5,-27],giant?[4+side*10*sin(phase-.66),-15+2*swing*swing]:[7,-24+1.8*sway]],ink,3.5)
   }
   if(giant){
    path('M-8 -38L-12 -52 -2 -42 4 -47 1 -36Z',ink);
    path('M-6 -32Q-11 -24 -15 '+(-16+2.4*sin(phase-.9))+'L-6 -20Z',ink)
   }
   ctx.restore()
  }
  ctx.restore();
  // Fade the completed silhouettes, including overlapped limbs and chains.
  // Both extremes are transparent before any figure reaches a clip edge.
  ctx.save();
  const fog=ctx.createLinearGradient(94,0,296,0);
  for(const [q,a] of [[0,0],[.045,0],[.085,.46],[.15,.92],[.3,1],[.69,1],[.85,.92],[.915,.46],[.955,0],[1,0]])
   fog.addColorStop(q,'rgba(0,0,0,'+a+')');
  ctx.globalCompositeOperation='destination-in';ctx.fillStyle=fog;
  ctx.fillRect(50,80,285,240);ctx.restore()
 }
 function ice(t){
  ctx.save();
  ctx.clip(new Path2D('M0 0H403L378 61 370 109 346 103 341 69 322 170 293 190 282 162 276 194 242 203 230 110 215 162 205 139 191 210 0 232Z M454 0H690V119L510 138 488 54 472 101Z'));
  ctx.globalCompositeOperation='screen';
  for(let band=0;band<3;band++){
   const hue=175+50*sin(t*.23+band*1.6);
   const g=ctx.createLinearGradient(0,0,0,-121);
   for(const [q,alpha] of [[0,0],[.08,.9],[.21,.48],[.7,.12],[1,0]])
    g.addColorStop(q,'hsla('+(hue+q*68)+',94%,62%,'+alpha+')');
   ctx.fillStyle=g;
   for(let x=0;x<690;x+=2){
    const y=band===0?135+73*sin(x*.009-.65+t*.17):band===1?163-105*Math.tanh((x-122-28*sin(t*.36))/62):61+34*cos(x*.021+t*.3);
    const ripple=sin(x*.067+t*.6)+sin(x*.21-t*.9)+sin(x*.41+t*.5)*.42;
    ctx.save();ctx.translate(x,y+5*sin(x*.064+t*.42));ctx.transform(1,0,-.16+.09*sin(x*.023+t*.25),.82+.1*ripple,0,0);
    ctx.globalAlpha=.107+.022*ripple;ctx.fillRect(-3,-121,7,121);ctx.restore()
   }
  }
  ctx.restore()
 }
 const art=new Map();
 function asset(id){
  if(!art.has(id)){
   const img=new Image();img.crossOrigin='anonymous';img.src=image(id);art.set(id,img)
  }
  const img=art.get(id);
  return img.complete&&img.naturalWidth?img:null
 }
 function sakura(t){
  const light=pow(.5+.5*cos(t*.94),5);
  ctx.save();ctx.globalCompositeOperation='screen';
  haze(382,83,93,86,'#ffdecf',.65*light);haze(382,83,52,50,'#fff7dc',light*.96);ctx.restore();
  for(let i=0;i<19;i++){
   const q=(i*.618+t*(.043+.004*(i%4)))%1;
   ctx.fillStyle='#ffd1de';ctx.globalAlpha=.67*sin(PI*q);
   ctx.beginPath();ctx.ellipse(95+i*32-175*q+18*sin(i+t),q*500,2.9,1+.7*sin(i+t*3),i+t,0,tau);ctx.fill()
  }
 }
 // Fixed contact points on the painted ground: x, y, sprite size, facing.
 const perches=[
  [342,355,29,1], [383,348,26,-1], [313,290,26,1],
  [296,324,27,1], [372,311,18,-1], [618,207,18,1]
 ];
 const night=document.createElement('canvas'),nightCtx=night.getContext('2d');
 night.width=260;night.height=90;
 night.style.cssText='position:absolute;pointer-events:none';
 scene.appendChild(night);
 let lastScene='',role=-1,bag=[],quietUntil=0;
 // Lead-in, motion, pause, release in seconds. Keep the lantern bearer’s original loop.
 const gestures=[[2.3,.92,.65,1.07],[2.8,1.45,.83,1.63],[4.1,.94,.36,1.29],[3.6,1.48,1.04,1.55],[2.1,1.04,.52,1.2]];
 function visitorFrame(role,elapsed){
  if(role===5)return Math.floor(elapsed*4)%16;
  const [start,lift,hold,lower]=gestures[role],time=elapsed-start;
  const u=Math.max(0,Math.min(1,time/lift,(lift+hold+lower-time)/lower));
  return Math.round(15*u*u*(3-2*u))
 }
 function visitors(t){
  if(lastScene!==chosen){lastScene=chosen;visit=quietUntil=0}
  if(chosen==='dawn'||t<quietUntil)return;
  const atlas=asset('visitors');
  if(!atlas)return;
  if(!visit){
   if(chosen==='sakura'){
    if(!bag.length){
     bag=[-1,0,1];
     for(let i=2;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [bag[i],bag[j]]=[bag[j],bag[i]]
     }
     if(bag[2]===role)[bag[0],bag[2]]=[bag[2],bag[0]]
    }
    role=bag.pop()
   }else role={ice:2,stars:3,lava:4,eclipse:5}[chosen];
   if(role===-1)asset('shinobi');
   visit=t+2+Math.random()*3
  }
  const elapsed=t-visit;
  if(elapsed<0)return;
  const duration=role===-1?2.22:[9,10,14,13,9,11][role];
  if(elapsed>duration){
   visit=0;
   // A quiet interval between appearances, independent of the menu timer.
   quietUntil=t+7+Math.random()*13;
   return
  }
  if(role===-1)return shinobi(elapsed);
  const c=role===5?nightCtx:ctx;
  const [x,y,size,dir]=perches[role];
  const frame=visitorFrame(role,elapsed);
  c.save();
  if(role===5)c.setTransform(2,0,0,2,-1140,-350);
  c.translate(x,y);c.scale(dir,1);
  c.globalAlpha=.84*Math.min(1,elapsed/.85,(duration-elapsed)/1.2);
  c.fillStyle='#09091388';c.beginPath();c.ellipse(0,0,size*.24,size*.035,0,0,tau);c.fill();
  c.drawImage(atlas,frame*96,role*96,96,96,-size*.5,-size*.93,size,size);
  if(role===5||role===3){
   if(role===5)c.translate(size*.128,-size*.337);
   else c.translate(size*.143,-size*.694);
   const g=c.createRadialGradient(0,0,0,0,0,3.3);
   g.addColorStop(0,'#fff1ae');g.addColorStop(.28,'#ffbd61b0');g.addColorStop(1,'#ffab4b00');
   c.fillStyle=g;c.fillRect(-4,-4,8,8)
  }
  c.restore()
 }
 function shinobi(elapsed){
  const ninja=asset('shinobi');
  if(!ninja)return;
   // Land, straighten up, hold the hand seal, then dissolve in place.
   const u=Math.min(1,elapsed/1.78),frame=Math.round(u*31);
   const fall=Math.max(0,1-u/.225),fade=Math.max(0,(elapsed-1.51)/.71);
   const x=367-83*fall,y=144-81*fall+31*fall*fall;
   ctx.save();
   haze(367,144,12,2,'#170f1b',.56*(1-fall)*(1-fade));
   ctx.globalAlpha=.9*Math.min(1,3*(1-fall))*Math.max(0,1-fade*2.8);
   ctx.translate(x,y);ctx.rotate(.20*(1-fall));
   ctx.drawImage(ninja,(frame%8)*160,Math.floor(frame/8)*160,160,160,-21,-34.3,42,42);
   ctx.restore();
   if(fade>0){
    mist??=plume();
    for(let i=0;i<9;i++){
     const r=7+fade*(9+i%4),a=i*2.4;
     ctx.save();
     ctx.globalAlpha=.58*Math.min(1,fade*6)*pow(1-fade,1.6);
     ctx.translate(x+(3+11*fade)*cos(a)-12*fade,y-11+7*sin(a)-fade*(12+i));
     ctx.rotate(a+.8*fade);
     ctx.drawImage(mist,-r,-r,r*2,r*2);
     ctx.restore()
    }
   }
  }
 // Cache layered noise so smoke has structure without per-frame pixel work.
 let mist;
 function plume(){
  const c=document.createElement('canvas');c.width=c.height=128;
  const a=c.getContext('2d'),im=a.createImageData(128,128),noise=Float32Array.from({length:4096},()=>Math.random());
  const n=(x,y)=>noise[(x&63)+(y&63)*64],mix=(a,b,u)=>a+(b-a)*u;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   let v=0;
   for(let s=32;s>=1;s/=2){
    const i=x/s|0,j=y/s|0,u=x/s-i,f=y/s-j;
    v+=(mix(mix(n(i,j),n(i+1,j),u),mix(n(i,j+1),n(i+1,j+1),u),f)-.5)*Math.sqrt(s/32)
   }
   const k=(y*128+x)*4,l=24+v*19;
   im.data.set([l+10,l,l+1,Math.max(0,1-Math.hypot(x-64,y-64)/63)*Math.max(0,224+v*275)],k)
  }
  a.putImageData(im,0,0);return c
 }
 // Trace molten pixels in the painted falls once, then advect noise through
 // their curved channels. The opaque rock and the banks stay completely still.
 let molten;
 function traceFalls(img){
  const c=document.createElement('canvas');c.width=580;c.height=182;
  const a=c.getContext('2d');
  a.drawImage(img,752,290/.75,580/.75,182/.75,0,0,580,182);
  const im=a.getImageData(0,0,580,182),d=im.data,flow=[];
  const noise=plume().getContext('2d').getImageData(0,0,128,128).data;
  for(const [cx,top,w,bend] of [[26,402,27,9],[210,344,14,13],[316,332,43,19],[449,319,17,9],[549,301,28,12]]){
   for(let y=top-5;y<472;y++){
    const h=Math.max(0,y-top),curve=bend*(1-Math.exp(-h/18)),center=cx-curve;
    for(let x=Math.max(0,Math.floor(center-w));x<center+w;x++){
     const k=4*((y-290)*580+x);
     const weight=Math.min(1,(d[k]-155)/78,(d[k+1]-12)/40,(d[k]-d[k+2]-118)/80,(y-top+5)/12,(w-abs(x-center))/5,(472-y)/20);
     if(weight<=0)continue;
     const col=x+curve+1.8*sin(h*.115+x*.047)+1.1*sin(h*.17+x*.142);
     flow.push([k,weight,Math.floor(col*2.45)&127,Math.floor(42*Math.log1p(h/33)+5*sin(col*.33)),Math.floor(col*.88)&127])
    }
   }
  }
  d.fill(0);
  return t=>{
   const v=t*30|0,f=t*51|0;
   for(const [k,w,x,y,b] of flow){
    const heat=(noise[4*(((y-v)&127)*128+x)]+noise[4*(((y*2-f)&127)*128+b)]-68)/31;
    d[k]=heat>0?255:101;d[k+1]=heat>0?202:15;d[k+2]=heat>0?64:8;
    d[k+3]=Math.min(155,abs(heat)*135)*w
   }
   a.putImageData(im,0,0);ctx.drawImage(c,0,290)
  }
 }
 function lava(t){
  mist??=plume();
  ctx.save();ctx.clip(new Path2D('M0 0H690V162L631 95 605 152 448 84 424 96 409 43 402 89 391 51 381 110 280 130 98 229 0 261Z'));
  for(let i=0;i<10;i++){
   const x=(i*107+t*6)%1070-190;
   ctx.globalAlpha=.62;ctx.drawImage(mist,x-177,18+49*sin(i*3.7)-78,354,156)
  }
  for(const [x,y] of [[449,87],[303,127]]){
   for(let i=0;i<19;i++){
    const q=(i/19+t*.155)%1,r=14+q*85;
    ctx.save();ctx.translate(x+q*q*115+q*19*sin(i),y-139*q);ctx.rotate(i+q*1.3);
    ctx.globalAlpha=(1-q)*(.6+.4*sin(t*1.42-q*9));ctx.drawImage(mist,-r,-r,r*2,r*2);ctx.restore()
   }
  }
  ctx.restore();
  const img=asset('lava');
  if(!img)return;
  molten??=traceFalls(img);molten(t);
  ctx.globalCompositeOperation='screen';
  for(const [x,y,w] of [[301,368,68],[445,366,22],[540,341,38],[206,370,17]]){
   haze(x,y,w,88,'#ff5612',.15+.065*sin(t*2.4+x))
  }
 }
 // Project bronze bands from three rotating planes. Painter order includes the core.
 let plate;
 function stars(t){
  const sky=asset('stars');
  if(!sky)return;
  if(!plate){
   plate=document.createElement('canvas');plate.width=plate.height=300;
   const a=plate.getContext('2d'),g=a.createLinearGradient(0,0,0,300);
   g.addColorStop(0,'#211839');g.addColorStop(.55,'#714878');g.addColorStop(1,'#d69587');
   a.fillStyle=g;a.fillRect(0,0,300,300);
   // Carry the original nebula, bronze supports and light source through
   // the moving rings, under the same menu shading as the surrounding sky.
   a.globalAlpha=.64;a.drawImage(sky,636,0,400,275,0,0,300,300);
   a.globalAlpha=1;
   const mask=document.createElement('canvas');mask.width=mask.height=300;
   const m=mask.getContext('2d');
   m.drawImage(sky,1052,40/.75,400,400,0,0,300,300);
   const fade=m.createRadialGradient(150,150,0,150,150,150);
   for(const [q,v] of [[0,1],[.16,1],[.4,0],[.74,0],[.92,.56],[.98,1]])
    fade.addColorStop(q,'rgba(0,0,0,'+v+')');
   m.globalCompositeOperation='destination-in';m.fillStyle=fade;m.fillRect(0,0,300,300);
   a.drawImage(mask,0,0)
  }
  ctx.save();ctx.translate(375,190);
  ctx.clip(new Path2D('M-138 0 A138 143 0 0 1 138 0 L137 21 105 25 102 63 86 93 28 96 -68 107 -101 77 -112 36 -138 20Z'));
  ctx.drawImage(plate,-150,-150);
  haze(0,0,112,108,'#ffb470',.32);
  const facets=[];
  for(let i=0;i<3;i++){
   const r=110-i*17,a=[.51,-.65,1.36][i]+[.146,-.18,.112][i]*t;
   const b=1.12+.48*sin(i*2+t*(.27+i*.052)),ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
   function point(u,r,z){
    const x=r*cos(u),y=r*sin(u)*cb-z*sb;
    return [x*ca-y*sa,x*sa+y*ca-5,r*sin(u)*sb+z*cb]
   }
   let last;
   for(let j=0;j<=96;j++){
    const u=j*tau/96+t*.08,p=[point(u,r,4),point(u,r-7,4),point(u,r-7,-4),point(u,r,-4)];
    if(last){
     const prev=last;
     const light=pow(.5+.5*cos(2*u+a*2+.48),5),shine=pow(.5+.5*sin(u*3-t*.8),12);
     facets.push({z:p[0][2],render(){
      for(const k of [sb*sin(u)>0?1:3,cb>0?0:2]){
       const patina=2.6*sin(91*j+i)+1.7*sin(53*j);
       const l=(k%2?13:22)+light*22+shine*14+patina+5*sin(u+a);
       const gold=sin(u+a)>.12?32:21;
       const m=(k+1)%4;
       ctx.beginPath();for(const v of [prev[k],p[k],p[m],prev[m]])ctx.lineTo(v[0],v[1]);ctx.closePath();
       ctx.fillStyle='hsl('+gold+','+(27+light*24+shine*15)+'%,'+l+'%)';ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.6;ctx.stroke();
       line([prev[k],p[k]],'hsl(36,53%,'+(l+10+light*18)+'%)',.76);
       if(j%8===0)line([p[k],p[m]],'#25141f66',.67)
      }
     }})
    }
    last=p
   }
  }
  facets.push({z:0,render(){
   ctx.save();ctx.globalCompositeOperation='screen';
   haze(0,0,69,67,'#ffca84',.54);haze(0,0,17,17,'#fff3c2',.94);ctx.restore()
  }});
  facets.sort((a,b)=>a.z-b.z);for(const f of facets)f.render();
  haze(0,0,99,89,'#ffc682',.16);
  haze(-28,-87,145,70,'#1b142a',.25);
  ctx.restore()
 }
 function drift(t){
  const w=canvas.width,h=canvas.height,s=Math.max(w/1672,h/941);
  ctx.clearRect(0,0,w,h);ctx.save();
  ctx.translate((w-1672*s)*alignX+752*s,(h-941*s)/2);ctx.scale(s/.75,s/.75);
  const render={dawn,ice,sakura,lava,stars}[chosen];
  ctx.save();render(t);ctx.restore();visitors(t);ctx.restore()
 }
 function draw(){
  const t=performance.now()/1000;
  if(portrait||urban(chosen)){
   const w=canvas.width,h=canvas.height;
   ctx.clearRect(0,0,w,h);ctx.save();
   if(chosen==='neon'){
    ctx.strokeStyle='#aceeff59';ctx.lineWidth=.9;ctx.beginPath();
    for(let i=0;i<85;i++){
     const y=((i*.618+t*(.66+i%4*.13))%1)*(h+42)-21;
     const x=(i*.317%1)*w-y*.13;
     ctx.moveTo(x,y);ctx.lineTo(x-2.3,y+17)
    }
    ctx.stroke()
   }else{
    const petals=chosen==='sakura',snow=chosen==='ice',stars=chosen==='stars';
    const embers=chosen==='lava'||chosen==='eclipse';
    for(let i=0;i<36;i++){
     const u=(t*(embers ? .14 : .07)*(1+i%4*.17)+i*.618)%1;
     const x=w*((i*.382+t*(stars?0:.013))%1);
     const y=h*(stars?(i*.717%1)*.55:snow||petals?u:1-u*.85);
     ctx.globalAlpha=.72*sin(u*PI);
     ctx.fillStyle=petals?'#ffb4cd':snow||stars?'#ddfaff':embers?'#ffa14b':chosen==='bay'&&i%3===0?'#ffb8b4':'#ffe6bb';
     ctx.beginPath();
     if(stars||snow)ctx.arc(x+(snow?sin(t+i)*10:0),y,1+i%3*.4,0,7);
     else ctx.ellipse(x+sin(t+i)*13,y,1+i%3,1,embers?-1.2:t+i,0,7);
     ctx.fill()
    }
   }
   ctx.restore();return
  }
  if(chosen!=='eclipse')return drift(t);
  nightCtx.clearRect(0,0,260,90);visitors(t);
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
  const original=!portrait&&chosen==='eclipse';
  const d=Math.min(window.devicePixelRatio||1,(portrait||urban(chosen)?960:1350)/Math.max(w,h,1));
  canvas.width=original?360:Math.round(w*d);canvas.height=original?360:Math.round(h*d);
  canvas.style.mixBlendMode=original?"screen":"normal";
  if(!original)Object.assign(canvas.style,{left:'0',top:'0',width:'100%',height:'100%'});
  else Object.assign(canvas.style,{left:x-180*k+'px',top:y-180*k+'px',width:360*k+'px',height:360*k+'px'});
  visible=!title.hidden&&!document.hidden&&!motion.matches&&w>0&&h>0&&(!original||(x-170*k<w&&y+170*k>0));
  canvas.hidden=!visible;
  if(!visible)canvas.width=canvas.height=1;
  night.hidden=!visible||!original;
  if(original)Object.assign(night.style,{left:x+(570/.6-1098)*k+'px',top:y+(175/.6-137)*k+'px',width:130*k/.6+'px',height:45*k/.6+'px'});
  if(visible){draw();if(!timer)timer=setInterval(draw,50)}
  if(!visible&&timer){clearInterval(timer);timer=0}
 }
 new ResizeObserver(sync).observe(scene);
 new MutationObserver(sync).observe(title,{attributes:true,attributeFilter:['hidden']});
 motion.addEventListener?.('change',sync);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)sync()});
 pageFrames.wake.add(()=>{
  if(timer)clearInterval(timer);
  timer=0;
  if(!title.hidden)sync()
 });
 canvas.addEventListener('contextrestored',sync);
 sync();
}
export const addEclipse=(html,arena=false)=>html
 .replace('function profileRefreshLocks(){','$&window.refreshTitleArt?.();')
 .replace('<div class="title-secondary">','<div class="sky-credit"></div>$&')
 .replace('<title>GOROBRAWL — 対戦アクション','<title>GORO BRAWL — 暁の継承者')
 .replace(arena?'__skip__':' · 永夜の巡礼</div>',' · 暁の継承者</div>')
 .replace(arena?'__skip__':'class="title-chapter">永夜の巡礼','class="title-chapter">暁の継承者')
 .replace(/(\.title-scene\{[^}]*?)url\("\/arena\/eternal-night\.webp"\)/g,'$1var(--sky,url("/skies/dawn.webp"))')
 .replace('<button id="arenaTitleRecent"', '<button id="skyOpen" type="button" aria-haspopup="dialog">背景変更</button><button id="arenaTitleRecent"')
 .replace('<section id="arenaTitle"', '<dialog id="skyDialog" aria-labelledby="skyHeading"><header><h2 id="skyHeading">タイトル背景</h2><button id="skyDone" type="button">閉じる</button></header><div id="skyList"></div></dialog><section id="arenaTitle"')
 .replace('</head>',`<style>
#arenaTitle .title-secondary{column-gap:16px}
#arenaTitle:is([data-sky=bay],[data-sky=neon]) .title-scene{background-image:linear-gradient(90deg,#070e1ee8,transparent 67%),linear-gradient(0deg,#080e19e6,transparent 40%),var(--sky),none}
#arenaTitle .sky-credit{color:var(--skyTone);font:500 12px/1.6 serif;letter-spacing:.14em;text-shadow:0 1px 4px #000;margin:8px 0}
#arenaTitle[data-sky] .title-chapter{color:var(--skyTone)}
#arenaTitle[data-sky] .title-route{border-left:3px solid var(--skyTone);background:linear-gradient(110deg,#080e1cf2,#141f33bf);border-radius:2px 14px 2px 2px}
#arenaTitle[data-sky] .title-route:hover,#arenaTitle[data-sky] .title-route:focus-visible{border-color:var(--skyTone);background:#203454}
#arenaTitle[data-sky] .title-route svg{color:var(--skyTone)}
#arenaTitle[data-sky=neon] .title-route{background:linear-gradient(105deg,#091324f5,#24142fd6);border-color:#b9599c;border-left-color:#83ecff}
#arenaTitle[data-sky=neon] #arenaTitleLogo{filter:drop-shadow(0 1px 9px #ec348468)}
#arenaTitle:is([data-sky=bay],[data-sky=neon]) .title-scene{background-position:center,center,77% center,center}
#skyList small{display:block;font:11px/1.5 system-ui;letter-spacing:0;color:#d6c39e}
@media(orientation:portrait) and (max-width:700px){
 #arenaTitle:is([data-sky=bay],[data-sky=neon]) .title-heading{margin-inline:0;width:min(61%,31svh);margin-bottom:clamp(52px,15svh,160px)}
 #arenaTitle:is([data-sky=bay],[data-sky=neon]) .title-scene{background-position:center,center,70% center,center}
 #arenaTitle[data-sky] .title-chapter{font-size:11px;letter-spacing:.24em}
}
@media(max-height:550px){#arenaTitle .sky-credit{display:none}}
#arenaTitle:not([data-sky=eclipse]) .title-scene{background-position:center,center,72% center,center}
#arenaTitle[data-sky=dawn] .title-scene{background-position:center,center,67% center,center}
#arenaTitle[data-sky=stars] .title-scene{background-position:center,center,80% center,center}
#arenaTitle[data-sky=sakura] .title-scene,#arenaTitle[data-sky=lava] .title-scene{background-position:center,center,78% center,center}
@media(orientation:portrait) and (min-height:740px) and (max-width:500px){
 #arenaTitle[data-sky=dawn] .title-heading{position:relative;bottom:min(10vh,78px)}
}
#arenaTitle[data-sky=stars] .title-scene::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0a0d13f5 0%,#0a0d13b0 39%,#0a0d1320 72%,#0a0d1330 100%),linear-gradient(0deg,#0a0d13f0 0%,transparent 35%);pointer-events:none}
#arenaTitle[data-sky=stars] .title-scene{background-image:none,none,var(--sky),none}
@media(max-width:700px){#arenaTitle[data-sky=stars] .title-scene::after{background:linear-gradient(180deg,#0a0d1380,#0a0d1350 30%,#0a0d13ce 59%,#0a0d13f5 100%),linear-gradient(90deg,#0a0d1380,transparent 95%)}}
#arenaTitle.portrait-art[data-sky] .title-scene{background-image:linear-gradient(90deg,#070e1ee8,transparent 67%),linear-gradient(0deg,#080e19e6,transparent 40%),var(--sky),none}
#arenaTitle.portrait-art .title-scene::after{display:none}
@media(orientation:landscape){#arenaTitle.portrait-art:is([data-sky=ice],[data-sky=sakura]) .title-scene{background-position:center,center,70% 15%,center}}
@media(orientation:landscape) and (max-height:550px){
 #arenaTitle.portrait-art:is([data-sky=ice],[data-sky=sakura]) .title-nav{grid-area:1/1}
 #arenaTitle.portrait-art:is([data-sky=ice],[data-sky=sakura]) .title-heading{grid-area:1/2;align-self:end;justify-self:center;position:relative;right:9%;width:min(56%,36svh);filter:drop-shadow(0 2px 5px black)}
 #arenaTitle.portrait-art:is([data-sky=ice],[data-sky=sakura]) .title-chapter{display:none}
}
#arenaTitle.portrait-art[data-sky=dawn] .title-heading{bottom:auto}
#skyList h3{grid-column:1/-1;margin:8px 0 0;color:#ead29d;font:500 15px serif}
#skyList button:disabled{min-height:92px;background:#111620;color:#b9ac97}
#skyList button:disabled span{font:11px system-ui;color:#a7adba}
@media(orientation:portrait){
 #arenaTitle.portrait-art[data-sky] .title-scene{
  background-color:#080e19;
  background-image:linear-gradient(125deg,#060c1dab,transparent 39%),linear-gradient(180deg,transparent 34%,#080e19 56%),var(--sky),none;
  background-size:100% 100%,100% 100%,auto 56%,auto;
  background-position:center,center,var(--focus,69%) top,center
 }
 #arenaTitle[data-sky=dawn]{--focus:73%}
 #arenaTitle:is([data-sky=dawn],[data-sky=stars]) .title-heading{background:radial-gradient(ellipse,#080e19a6,transparent 75%)}
 #arenaTitle[data-sky=sakura]{--focus:72%}
 #arenaTitle[data-sky=ice]{--focus:55%}
 #arenaTitle[data-sky=lava]{--focus:60%}
 #arenaTitle.portrait-art[data-sky] .title-heading{width:min(40%,22svh);margin-inline:0;filter:drop-shadow(0 2px 5px #000)}
}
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
