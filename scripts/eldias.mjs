// Client-only battle animation. No wall-clock timers or random sampling:
// rewinding, pausing and hit stop all preserve the same body and particle poses.
export function createEldias(K,quiet){
 const pi=Math.PI,tau=pi*2,{sin,cos}=Math,clamp=v=>Math.min(1,Math.max(0,v));
 const colors={knight:['#ffd872','#ff923a','#fff6d7'],beast:['#ff8547','#ec3425','#ffe7a4'],abyss:['#c788ff','#8959ff','#f4e6ff']};
 const index={knight:1,beast:2,abyss:3};
 const tracks=new WeakMap();
 function track(b,a){
  let item=tracks.get(a);
  if(item)return item;
  // Cache the complete envelope once per attack. Nonzero winding avoids bright
  // overlaps. Sweeps use the same radii and centres as active frames.
  const poses=[],zone=new Path2D();
  for(let n=1;n<=a.len;n++){
   const pos=K.sampleRoyal(b,a,n);
   poses[n]=pos;
   for(const [x,y,r] of pos.points){zone.moveTo(x+r,y);zone.arc(x,y,r,0,tau)}
  }
  item={poses,zone};tracks.set(a,item);return item
 }
 function line(c,x,y,X,Y,w,col){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 function ring(c,x,y,r,color,width=1,s=0,e=tau){
  c.beginPath();c.arc(x,y,r,s,e);c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function haze(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col+'b0');g.addColorStop(.46,col+'42');g.addColorStop(1,col+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function shard(c,x,y,dx,dy,w,col){
  const size=w/(Math.hypot(dx,dy)||1);
  c.beginPath();c.moveTo(x,y);
  c.lineTo(x+dx*.28-dy*size,y+dy*.28+dx*size);
  c.lineTo(x+dx,y+dy);c.lineTo(x+dx*.28+dy*size,y+dy*.28-dx*size);
  c.closePath();c.fillStyle=col;c.fill()
 }
 function rune(c,x,y,r,k,col,N=8){
  c.save();c.translate(x,y);c.rotate(k);
  ring(c,0,0,r,col,1.2);ring(c,0,0,r*.77,col,.7);
  for(let j=0;j<N;j++){
   c.rotate(tau/N);
   ring(c,0,0,.91*r,col,1.7,.1,tau/N-.1);
   shard(c,.68*r,0,.51*r,0,.07*r,col);
   if(j%2===0)line(c,.73*r,0,0,.73*r,1,col)
  }
  c.restore()
 }
 function windup(c,b,t){
  const a=b.attack,[main,hot,light]=colors[b.style],q=clamp(1-a.t/a.total),f=quiet.matches?0:t;
  const {zone,poses}=track(b,a);
  c.save();
  c.fillStyle='rgba(246,35,71,'+(.17+.19*q)+')';c.fill(zone);
  // Advancing ticks show direction without disguising the danger boundary.
  const p=poses[1+Math.floor(q*(a.len-1))];
  if(!quiet.matches)for(const [x,y,r] of p.points){
   ring(c,x,y,r*.87,'#ffd8b68a',2,-2.72,-.42);
   ring(c,x,y,r*.87,'#ffd8b68a',2,.42,2.72)
  }
  const form=index[b.style],x=b.x+b.face*[0,68,104,125][form],y=b.y-[0,56,60,120][form];
  const r=11+q*15+(form===3?10:0);
  c.globalCompositeOperation='lighter';haze(c,x,y,r*1.36,hot);
  rune(c,x,y,r,f*.027,main+'ce',form===2?6:8);
  ring(c,x,y,r+6,light,2,-pi/2,-pi/2+q*tau);
  if(!quiet.matches)for(let i=0;i<13;i++){
   const u=(q*2+i*.618)%1,theta=i*2.4+q*1.6,d=(r+50)*(1-u)+3;
   const dx=cos(theta),dy=sin(theta);
   shard(c,x+dx*d,y+dy*d,-12*dx,-12*dy,1.7*sin(u*pi),i%3?main:light)
  }
  c.restore()
 }
 // A tapered fan joins the actual blade centres over the last few simulation
 // samples. A sharp edge indicates a live hit; translucent wakes deal no damage.
 function slashFrame(u){return u<.47?5:u<.61?6:u<.77?7:8}
 function blade(c,b,a,main,hot,light){
  const first=a.points[0],last=a.points.at(-1);
  if(!first||!last)return;
  const [x,y]=last,dx=x-first[0],dy=y-first[1];
  const angle=Math.atan2(dy,dx||(!dy?b.face:0)),rise=a.type==='rise';
  const length=Math.hypot(dx,dy)+(a.type==='lance'?37:42);
  c.save();c.translate(x,y);c.rotate(angle);
  const sign=rise?-b.face:b.face;
  c.scale(1,sign);
  const turn=f=>rise?1.96*f:2.34*f*f*(3-2*f);
  const sweep=a.type==='lance'?0:turn(a.age/a.len)-turn(Math.max(0,(a.age-6)/a.len));
  if(sweep){
   c.save();c.translate(-length,0);
   for(let j=0;j<4;j++){
    const r=length+11-j*7;
    ring(c,0,0,r,[light,main+'bc',main+'66',hot+'70'][j],[2,7,12,1][j],-sweep*(1-j*.13),.015)
   }
   for(let i=0;i<16&&!quiet.matches;i++){
    const h=-sweep*(.1+(i*.618%1)*.9),r=length+12+15*sin(i*4+a.age*.16);
    shard(c,r*cos(h),r*sin(h),-9*sin(h),-12*cos(h),1.4,light)
   }
   c.restore()
  }
  if(a.type==='lance'&&!quiet.matches){
   for(let j=0;j<12;j++){
    const v=(j*.618+a.age*.08)%1,H=(j%2?1:-1)*(14+7*sin(j));
    shard(c,-v*length,H,-(18+v*28),H*.14,1.4,main+'ae')
   }
  }
  // Keep the arc centred on the collision pivot, then attach the bright
  // blade itself to the sword hand in each drawing (forward, above foot).
  const u=a.age/a.len;
  const grip=a.type==='slash'?[[10,138],[50,127],[46,111],[31,54]][slashFrame(u)-5]:
   rise?(u<1/6?[50,60]:u<2/6?[49,70]:u<4/6?[52,104]:[23,130]):
   (u<1/7?[50,70]:u<2/7||u>=5/7?[70,76]:[79,76]);
  const hx=b.x+b.face*grip[0],hy=b.y-grip[1],reach=Math.hypot(x-hx,y-hy);
  c.restore();c.save();c.translate(x,y);c.rotate(Math.atan2(y-hy,x-hx));
  c.globalCompositeOperation='lighter';
  const grad=c.createLinearGradient(-reach,0,21,0);
  grad.addColorStop(0,hot+'00');grad.addColorStop(.57,main+'a0');grad.addColorStop(1,light);
  shard(c,-reach,0,reach+23,0,Math.min(13,reach*.13),grad);
  for(let d of [-1,1])shard(c,-reach,d*5,reach+16,-d*5,1.9,main);
  haze(c,-reach,0,14,main);line(c,-reach,0,17,0,2.5,light);haze(c,0,0,27,main);
  shard(c,0,-21,0,42,2,light);c.restore()
 }
 function furrows(c,x,y,col,u){
  c.save();c.translate(x,y);c.scale(1,.23);
  ring(c,0,0,22+u*74,col,4);ring(c,0,0,18+u*41,col+'98',7);c.restore();
  for(let j=-6;j<=6;j++){
   const h=16+(j*j*13%38),v=1-u;
   shard(c,x+j*(4+u*10),y-h*sin(u*pi),j*2*v,-12*v,2.4*v,col)
  }
 }
 function projectile(c,b,a,x,y,r,j,t){
  const [main,hot,light]=colors[b.style],d=b.face,u=a.age/a.len,at=a.type;
  if(x<-135||x>1095||y<-110||y>650)return;
  c.save();c.translate(x,y);c.scale(r/30,r/30);
  haze(c,0,0,46,hot);
  if(at==='howl'||at==='returnBlade'||at==='wheel'){
   if(at==='howl'){
    c.scale(x>b.x?1:-1,1);
    for(let i=0;i<4;i++){
     const R=26+9*i;
     ring(c,-i*15,0,R, i?main+'af':light,4-i,-1.24,1.24)
    }
    for(let k=-2;k<=2;k++)shard(c,-33,k*12,52-5*Math.abs(k),-k*5,2,light);
   }else{
    const rot=(at==='returnBlade'?(u<.5?1:-1):x>b.x?1:-1);
    c.rotate(rot*t*.2);ring(c,0,0,27,light,2);rune(c,0,0,17,-t*.12,main,6);
    for(let k=0;k<(at==='wheel'?6:3);k++){
     c.rotate(tau/(at==='wheel'?6:3));
     c.beginPath();c.moveTo(7,-12);c.quadraticCurveTo(36,-18,28,18);
     c.quadraticCurveTo(24,-4,7,-12);c.fillStyle=light;c.fill()
    }
   }
  }else if(at==='thorn'){
   const height=400-y;
   c.beginPath();c.moveTo(-21,height*1.2);c.quadraticCurveTo(-6,12,0,-29);
   c.lineTo(10,8);c.lineTo(23,1);c.lineTo(14,26);c.lineTo(19,height*1.2);c.closePath();
   c.fillStyle='#150c2dd0';c.fill();c.strokeStyle=main;c.lineWidth=1.8;c.stroke();
   shard(c,0,-28,0,height*1.28,5,light);
   for(let k=0;k<3;k++)ring(c,0,8+k*18,14+k*3,main,1,t*.09+k,t*.09+k+pi);
  }else if(at==='orbit'||at==='void'){
   c.rotate(t*.072*(j?-1:1));const dark=at==='void';
   if(dark){c.beginPath();c.arc(0,0,26,0,tau);c.fillStyle='#0e071b';c.fill()}
   for(let h=0;h<3;h++){
    c.rotate(tau/3);ring(c,0,0,27,main,2,.17,2.04);ring(c,0,0,31,light,1,.5,1.65)
   }
   if(dark){
    c.scale(1,.32);
    ring(c,0,0,42,light,2);ring(c,0,0,39,main+'ac',5);ring(c,0,0,12,light,2);
   }else for(let k=0;k<8;k++){c.rotate(pi/4);shard(c,0,0,0,k%2?21:36,k%2?3:7,k%2?main:light)}
  }else if(at==='ember'||at==='wave'){
   c.scale((at==='wave'?x>b.x?1:-1:d),1);
   if(at==='wave')c.rotate(-.55);
   for(let k=-2;k<=2;k++){
    const offset=sin(k+t*.42)*9;
    c.beginPath();c.moveTo(26,1);c.quadraticCurveTo(-3,k*19,-78+k*10,offset+k*6);
    c.quadraticCurveTo(-14,k*9,26,1);
    c.fillStyle=k%2?hot+'d9':main+'de';c.fill()
   }
   shard(c,-44,0,70,0,11,light);haze(c,6,0,24,light)
  }else if(at==='verdict'||at==='fall'||at==='torrent'){
   // Falling swords and meteors have different heads and a translucent tail.
   if(at==='verdict'){
    shard(c,0,-100,0,131,10,light);shard(c,-26,-44,52,0,5,main);
    rune(c,0,-43,11,t*.07,hot,4)
   }else{
    for(let i=-2;i<=2;i++)shard(c,i*6,15,i*3,-(110-i*i*12),7,main+'99');
    shard(c,0,-42,0,72,16,'#1b1329');ring(c,0,0,24,main,2);shard(c,0,-15,0,44,5,light)
   }
  }else if(at==='palm'){
   c.scale(d,1);
   ring(c,-17,0,40,main,4,-1.02,1.02);ring(c,-13,0,41,light,2,-.8,.8);
   for(let k=-1;k<=1;k++)shard(c,-48,k*14,68,-k*4,3,light)
  }else if(at==='rush'){
   c.scale(d,1);
   for(let k=-3;k<=3;k++){
    const y=k*7,reach=45+17*sin(4*k+t*.41);
    shard(c,29-Math.abs(k)*4,y*.45,-reach,y,1.1,k%2?main:light)
   }
   ring(c,-5,0,34,light,2,-1.03,1.03);
   if(b.style==='knight')shard(c,-47,0,81,0,4,light)
  }else if(at==='bound'){
   c.scale(d,1);
   // The arc reverses its lean as the beast crosses each apex.
   c.rotate(-Math.atan2(11*Math.cos((a.age%24)*pi/24),Math.abs(a.from-a.x)/48));
   for(let k=-1;k<=1;k+=2){
    ring(c,0,0,28,light,2,k<0?-1.8:.18,k<0?-.18:1.8);
    shard(c,24,k*11,-64,k*15,3,main);
    shard(c,12,k*24,-64,k*8,1.2,light)
   }
  }else if(at==='pounce'&&b.style==='abyss'){
   rune(c,0,0,27,t*.08,light,6);
   for(let k=-1;k<=1;k++)shard(c,d*21,k*9,-d*70,k*13,2,main)
  }else if(at==='claw'||at==='pounce'){
   c.scale(d,1);
   const pass=Math.min(2,Math.floor(a.age/11));
   c.rotate(at==='claw'?[.57,-.55,.08][pass]:-.28+.65*u);
   if(at==='pounce')c.scale(.86,.84);
   for(let k=-1;k<=1;k++){
    const v=k*14;c.beginPath();c.moveTo(-61,v-10);
    c.bezierCurveTo(-18,v-27,21,v-14,32,v+12);
    c.quadraticCurveTo(4,v-15,-61,v-10);
    c.fillStyle=k?main:light;c.fill()
   }
  }else if(at==='dive'){
   for(let k=-3;k<=3;k++)shard(c,k*6,5,k*4,-26+3*Math.abs(k),4,main);
   ring(c,0,0,27,light,2,.05,pi-.05)
  }
  c.restore()
 }
 function trails(c,b,a){
  if(quiet.matches||a.age<2||!['returnBlade','ember','bound','orbit','void','wave','wheel','pounce'].includes(a.type))return;
  const {poses}=track(b,a),[col,hot]=colors[b.style];
  c.save();c.lineCap='round';c.globalCompositeOperation='lighter';
  for(let i=1;i<=8&&i<a.age;i++){
   const prev=poses[a.age-i].points,cur=poses[a.age-i+1].points;
   if(prev.length!==cur.length)break;
   c.globalAlpha=(9-i)*.057;
   for(let j=0;j<cur.length;j++){
    const [x,y]=cur[j],[X,Y]=prev[j];
    line(c,x,y,X,Y,17-i*1.8,hot);line(c,x,y,X,Y,3,col)
   }
  }
  c.restore()
 }
 // The nine atlases are registered on a 512 by 448 design grid, with a
 // common centre of mass at x=232 and contact plane at y=436.
 const keys=[1,2,3].flatMap(i=>['flight'+i,'art'+i,'break'+i]);
 const airborne=['dive','bound','pounce','rush'];
 function sample(b){
  const form=index[b.style],a=b.attack,move=a?.cast||a?.type||b.follow?.type;
  if(b.collapse||b.reveal>.05||!form)return null;
  const wind=a&&!a.age?clamp(1-a.t/a.total):0;
  const u=a?.age?a.age/a.len:0,back=!a&&b.follow?1-b.follow.left/b.follow.duration:0;
  const select=(q,...frames)=>frames[Math.min(frames.length-1,Math.floor(q*frames.length))];
  let frame,scale=[0,.39,.398,.75][form],id='art',shift=0,tilt=0;
  if(b.stagger||(!move&&b.flash)){
   const q=b.stagger?clamp(1-b.stagger/(b.staggerTime||94)):1-b.flash/7;
   id='break';
   frame=b.stagger?q<.27?select(q/.27,1,2,2,3,4,5):q<.73?5:select((q-.73)/.27,6,6,7,8,0):select(q,1,2,2,1,1,0,0);
   shift=-Math.sin(Math.min(1,q*3)*pi)*9
  }else if(airborne.includes(move)){
   id='flight';scale=[0,.421,.46,.715][form];
   const rush=move==='rush',jump=move==='bound'&&u<1?u*2%1:u;
   if(form===3&&move==='dive')scale-=.197*4*u*(1-u);
   if(!a)frame=select(back,6,7,7,8,8,0);
   else if(!u)frame=move==='bound'?select(wind,0,1,1,1,1):rush?
    select(wind,0,0,0,1,1):select(wind,0,0,1,1,1,2);
   else if(rush){
    frame=form===1?select(u,2,2,3,4,5,5,6):select(u,2,3,4,5,3,4,5,6);
    shift=9*sin(pi*u)
   }else{
    // Land at the midpoint of a double jump, with an immediate second push.
    frame=jump===0?7:select(jump,2,2,3,3,4,4,4,5,5,5,6);
    if(move==='bound'&&jump>0&&jump<.1)frame=u>.5?1:2;
    tilt=sin(jump*tau)*-.065;
   }
   if(!u&&a)shift=-7*sin(wind*pi)
  }else if(form===1&&['lance','rise'].includes(move)){
   const rise=move==='rise';
   frame=!a?(rise?select(back,8,7,6,1,0):select(back,3,2,1,0)):!u?
    select(wind,0,1,1,2,2,rise?6:2):rise?select(u,6,3,7,7,8,8):select(u,3,4,5,5,5,4,3);
   shift=a&&u?13*sin(Math.min(1,u*1.45)*pi):-wind*5
  }else if(form===2&&['ember','howl','wave'].includes(move)){
   const howl=move==='howl';
   frame=!a?select(back,8,1,0):!u?select(wind,0,1,2,2,3,4,5):howl?
    select(u,5,5,6,6,7,7,8):select(u,6,7,7,8,7,8,8);
   shift=-6*sin(u*pi*2)
  }else if(form===3&&['palm','thorn','void','wave'].includes(move)){
   const cast=move==='void'||move==='thorn';
   frame=!a?(cast?select(back,8,7,5,1,0):select(back,6,4,1,0)):!u?
    select(wind,0,1,2,2,3):cast?select(u,4,5,6,6,7,8,8):select(u,4,5,5,6,6,6);
   shift=cast?0:14*sin(u*pi)
  }else return null;
  return {key:id+form,frame,scale,shift,tilt}
 }
 function pose(c,b,t,ghost,sheets){
  const cel=sample(b),image=cel&&sheets[cel.key];
  if(!image?.naturalWidth||!image.complete)return false;
  const {frame,scale,shift,tilt}=cel,w=image.naturalWidth/3,h=image.naturalHeight/3;
  c.save();c.translate(b.x,b.y);c.scale(b.face,1);
  c.translate(shift,0);c.rotate(tilt);
  const draw=()=>c.drawImage(image,frame%3*w,Math.floor(frame/3)*h,w,h,-232*scale,-436*scale,512*scale,448*scale);
  draw();
  if(b.flash&&!ghost&&!quiet.matches){c.globalCompositeOperation='lighter';c.globalAlpha*=b.flash/15;draw()}
  c.restore();return true
 }
 function behind(c,b,t,sheets){
  const a=b.attack;
  if(b.stagger){
   c.save();c.translate(b.x,b.y-2);c.scale(1,.21);
   const r=b.r+29;
   rune(c,0,0,r,quiet.matches?0:t*.012,'#ffd887',10);
   ring(c,0,0,r+6,'#fff4d0',5,-pi/2,-pi/2+tau*b.stagger/(b.staggerTime||94));
   c.restore()
  }
  if(!a?.age)return;
  trails(c,b,a);
  if(quiet.matches)return;
  if(a.type==='void'){
   // Curved streams converge on the same centre as the two orbs. Fade
   // the collapsing rim as soon as the actual large hit becomes active.
   const q=a.age/a.len,collapse=clamp((q-.78)/.22);
   c.save();c.translate(a.x,344);c.globalAlpha=.8*(1-collapse);
   const r=q<.78?67+128*(1-q/.78):67+61*collapse;
   for(let k=0;k<12;k++){
    c.rotate(pi/6);
    const v=(k*.618+q*1.5)%1;
    ring(c,0,0,r*(1-.6*v),'#daa3ff95',1+v,t*.066,t*.066+.37);
    shard(c,r*(1-v),0,-7,15,1.7,'#f2d7ff')
   }
   ring(c,0,0,r,'#b389ff80',1.5);
   c.restore()
  }
  if(a.type==='palm'&&a.points.length){
   const [x,y]=a.points[0];
   c.save();c.translate(x,y-47);c.scale(b.face,1);
   c.globalAlpha=.54;c.globalCompositeOperation='lighter';
   for(let j=-2;j<=2;j++){
    const l=j*25;
    c.beginPath();c.moveTo(-75,l*.45);
    c.quadraticCurveTo(-35,l*1.4,17,l);
    c.strokeStyle=j%2?'#bc81ff':'#e6dbff';c.lineWidth=1.7;c.stroke()
   }
   c.scale(.32,1);rune(c,0,0,76,t*.058,'#d4a6ff',10);c.restore()
  }
  if(!airborne.includes(a.type))return;
  const {poses}=track(b,a);
  c.save();
  for(let n=6;n>0;n-=3){
   const p=poses[a.age-n];
   if(!p||Math.hypot(b.x-p.x,b.y-p.y)<12)continue;
   c.globalAlpha=n===6?.085:.18;
   pose(c,{...b,x:p.x,y:p.y,attack:{...a,age:a.age-n}},t-n,true,sheets)
  }
  c.restore()
 }
 function front(c,b,t){
  const a=b.attack,[main,hot,light]=colors[b.style];
  if(a&&!a.age){windup(c,b,t);return}
  if(a?.type==='torrent'){
   // Unreleased columns remain visible until their own meteor starts.
   c.save();
   for(const [i,x] of a.lanes.entries())if(i*8>a.age){
    c.fillStyle='#fc344539';c.fillRect(x-33,0,66,390);
    line(c,x-32,386,x+32,386,3,'#ffc789')
   }
   c.restore()
  }
  if(a?.age){
   if(['lance','rise','slash'].includes(a.type))blade(c,b,a,main,hot,light);
   else a.points.forEach(([x,y,r],j)=>projectile(c,b,a,x,y,r,j,quiet.matches?0:t));
  }
  if(quiet.matches)return;
  if(a?.type==='thorn'){
   for(const [x,y] of a.points){
    c.save();c.translate(x,388);c.scale(1,.22);
    rune(c,0,0,15+(389-y)*.17,t*.052,main,6);c.restore()
   }
  }
  const rebound=a?.type==='bound'&&a.age>=a.len/2&&a.age<a.len/2+12;
  if(rebound||(!a&&b.follow&&airborne.includes(b.follow.type))){
   const u=rebound?(a.age-a.len/2)/12:1-b.follow.left/b.follow.duration;
   c.save();c.globalAlpha=1-u;
   furrows(c,rebound?track(b,a).poses[a.len/2].x:b.x,388,main,u);c.restore()
  }
  if(a?.type==='rush'){
   c.save();c.globalAlpha=.72*sin(pi*a.age/a.len);
   for(let j=0;j<10;j++){
    const q=(a.age*.074+j*.618)%1;
    shard(c,b.x-b.face*q*100,387-(11+j%4*7)*sin(q*pi),-b.face*(5+10*q),-2,1.4,main)
   }
   c.restore()
  }
  if(b.stagger){
   const u=clamp(((b.staggerTime||94)-b.stagger)/26);
   if(u>=1)return;
   c.save();c.globalAlpha=1-u;
   c.translate(b.x,b.y-b.r);
   for(let j=0;j<16;j++){
    const k=j*2.4,r=b.r*(.5+u*(.9+.45*cos(j)));
    shard(c,r*cos(k),r*sin(k)+u*u*50,cos(k)*17,sin(k)*17,3,j%3?main:light)
   }
   c.restore()
  }
 }
 return {keys,sample,behind,front,pose,slashFrame}
}
