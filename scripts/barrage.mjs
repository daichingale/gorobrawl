// Story and raid ordnance. Load the atlas only during battle. Telegraphs and
// trails use the exact same shot schedule as the simulation (including arcs).
export function createBarrage(K,quiet){
 const tau=2*Math.PI;
 const colors=['#ff883f','#7df6ff','#ffa846','#9edfff','#ffbe75','#ff6487','#ff635c','#ce88ff','#ffd29d','#ff9a40'];
 let img;
 function warm(){
  if(img||typeof Image==='undefined')return;
  img=new Image();img.crossOrigin='anonymous';img.decoding='async';
  img.onerror=()=>{img=null};img.src='/eldias/barrage.webp'
 }
 function circle(c,x,y,r,col,width=0){
  c.beginPath();c.arc(x,y,r,0,tau);
  if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  else{c.fillStyle=col;c.fill()}
 }
 function stamp(c,k,x,y,r,angle){
  c.save();c.translate(x,y);c.rotate(angle);
  const blade=k===3||k===5;
  if(img?.naturalWidth&&img.complete){
   const w=blade?r*5.6:r*1.25;
   // The tip, rather than the haft, is the dangerous end of a spear.
   c.drawImage(img,k%3*256,Math.floor(k/3)*256,256,256,blade?-w*1.78:-w,-w,w*2,w*2)
  }else{
   if(blade||k===4){c.fillStyle=colors[k];c.fillRect(-4*r,-r*.26,r*4.5,r*.52)}
   circle(c,0,0,r,colors[k]);circle(c,0,0,r*.7,'#4b2741')
  }
  c.restore()
 }
 const direction=s=>Math.atan2(s.ey-s.sy,s.ex-s.sx);
 function distance(c,a,t,amount){
  c.save();
  const stripe=a.volley===25,at=a.refuge;
  c.fillStyle='rgba(9,3,26,'+(.18+amount*.37)+')';c.fillRect(0,0,960,540);
  const x=stripe?0:at-65,y=stripe?246:0,w=stripe?960:130,h=stripe?80:390;
  const light=c.createLinearGradient(x,y,stripe?0:x+w,stripe?y+h:0);
  light.addColorStop(0,'#60ffce5c');light.addColorStop(.5,'#bfffff12');light.addColorStop(1,'#60ffce5c');
  c.fillStyle=light;c.fillRect(x,y,w,h);
  c.lineWidth=2;c.strokeStyle='#96ffda';c.strokeRect(x,y,w,h);
  const tick=quiet.matches?0:t;
  c.translate(480,173);c.rotate(tick*.009);
  const radius=63+amount*75;
  circle(c,0,0,radius,'#160c2db0');circle(c,0,0,radius,'#ffb96f',2);
  circle(c,0,0,radius*.89,'#ffe8cd88',1);
  c.strokeStyle='#ffc18699';
  for(let i=0;i<24;i++){
   c.rotate(tau/24);c.beginPath();c.moveTo(0,-radius);
   c.lineTo(0,-radius*(i%3?1.04:1.25));c.stroke();
   if(i%3===0){circle(c,0,-radius,5,'#ffe5b3');c.beginPath();c.moveTo(0,-radius);c.lineTo(radius*.89,-radius*.45);c.stroke()}
  }
  c.restore()
 }
 function zones(c,s,a){
  const team=s.players.filter(p=>!p.down&&!p.dead&&!p.disconnected);
  const stack=a.zone==='stack',solo=team.length<2;
  c.save();c.textAlign='center';c.font='bold 16px sans-serif';c.lineWidth=4;
  function ring(x,y,r,safe,label){
   const col=safe?'#61ffcf':'#ff6753';
   circle(c,x,y,r,col+'25');circle(c,x,y,r,col,3);
   c.beginPath();c.arc(x,y,r-6,-tau/4,tau*(.75-a.t/a.total));
   c.strokeStyle='#fff5bf';c.lineWidth=3;c.stroke();
   c.strokeStyle='#07071c';c.lineWidth=4;c.strokeText(label,x,y-r-36);
   c.fillStyle=col;c.fillText(label,x,y-r-36)
  }
  if(stack){
   const count=team.filter(p=>Math.hypot(p.x-a.x,p.y-388)<95).length;
   ring(a.x,388,95,true,solo?'月の加護':count>=2?'加護発動':'ここに2人以上')
  }else if(solo)ring(a.x,357,62,false,'離れろ');
  else for(const p of team){
   const ok=a.protected?a.protected.includes(p.id):K.ward(s,a,p);
   ring(p.x,p.y-30,62,ok,ok?'✓':'散開')
  }
  c.restore()
 }
 function lightning(c,x,t,live){
  const tick=quiet.matches?0:Math.floor(t/3);
  c.save();c.translate(x,0);
  const g=c.createLinearGradient(-36,0,36,0);
  g.addColorStop(0,'#2379ff00');g.addColorStop(.5,live?'#c9ffffeb':'#ff355952');g.addColorStop(1,'#2379ff00');
  c.fillStyle=g;c.fillRect(-36,0,72,390);
  if(live){
   c.beginPath();c.moveTo(0,0);
   for(let i=1;i<=22;i++)c.lineTo(Math.sin(i*9.2+tick*73+x)*(i===22?0:17),i*18);
   for(const [col,w] of [['#5c70ff85',25],['#8dfaff',9],['#ffffff',4]]){
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
   }
  }else{
   c.setLineDash([12,6]);c.strokeStyle='#ff937f';c.lineWidth=2;c.strokeRect(-36,0,72,390)
  }
  c.beginPath();c.ellipse(0,386,47,8,0,0,tau);c.strokeStyle=live?'#cfffff':'#ff896e';c.stroke();
  c.restore()
 }
 function well(c,a,t){
  const live=!!a.age,w=1-a.t/a.total,still=quiet.matches;
  const phase=still?0:t,spin=phase*.039,charge=live?1:w;
  const size=live?96*Math.min(1,.56+a.age*.019):12+42*w;
  c.save();c.translate(480,270);
  const dark=c.createRadialGradient(0,0,1,0,0,526);
  dark.addColorStop(0,'#03000ffa');dark.addColorStop(.41,'#100517cf');
  dark.addColorStop(.69,'#180d265f');dark.addColorStop(1,'#05031610');
  c.fillStyle=dark;c.fillRect(-480,-270,960,540);
  c.lineCap='round';
  // Curved debris streams accelerate inward. Their radius and phase reset
  // beyond the vignette so there is no horizontal band across the core.
  if(!still){
   for(let i=0;i<84;i++){
    const f=((i*.618+phase*(.008+i%5*.0008))%1);
    const r=size+390*(1-f*f);
    const theta=i*19.73+spin*.61+3.7*f*f;
    const sweep=.045+f*.29;
    const outer=r+8+f*29,mid=(outer+r)*.51;
    c.strokeStyle=i%3?'#fad5a7':'#8cbdff';
    c.lineWidth=.65+i%3;c.globalAlpha=Math.sin(Math.PI*f)*.65;
    c.beginPath();c.moveTo(outer*Math.cos(theta-sweep),outer*Math.sin(theta-sweep));
    c.quadraticCurveTo(mid*Math.cos(theta-sweep*.5),mid*Math.sin(theta-sweep*.5),r*Math.cos(theta),r*Math.sin(theta));c.stroke()
   }
   c.globalAlpha=1
  }
  const haze=c.createRadialGradient(0,0,size*.84,0,0,size*2.5);
  haze.addColorStop(0,'#ffffff');haze.addColorStop(.11,'#ee994e');
  haze.addColorStop(.23,'#cb4f907d');haze.addColorStop(.57,'#5117b453');haze.addColorStop(1,'#521cd900');
  circle(c,0,0,size*2.5,haze);
  c.globalCompositeOperation='lighter';
  // Three counter-rotating shear layers. Each ribbon follows a logarithmic
  // spiral, with changing inclination and different orbital speed by depth.
  for(let layer=0;layer<3;layer++){
   const count=still?3:5+layer,turn=layer===1?-.67:1+layer*.31;
   const tilt=.69+.14*Math.sin(.54*spin+layer*2.1);
   c.save();c.rotate(spin*turn*.41+layer*2.09);
   c.scale(1,tilt);
   for(let i=0;i<count;i++){
    const start=i*tau/count+spin*turn+Math.sin(i*25+spin)*.19;
    const hot=(i+layer)%3;
    const hue=layer===1?'#648fff':hot===0?'#ffe6c5':hot===1?'#ff692e':'#bf5aff';
    c.beginPath();
    for(let j=0;j<=22;j++){
     const f=j/22,r=size*(.94+(1.64-layer*.28)*Math.pow(1-f,2))*(1+.065*Math.sin(phase*.06+f*8+i));
     const theta=start+(turn<0?-1:1)*f*(2.7+layer*.47);
     c.lineTo(Math.cos(theta)*r,Math.sin(theta)*r)
    }
    c.strokeStyle=hue;c.globalAlpha=.105*charge;c.lineWidth=size*(.145+hot*.036);c.stroke();
    c.globalAlpha=.55*charge;c.lineWidth=1+i%3;c.stroke()
   }
   c.restore()
  }
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  const corona=c.createRadialGradient(0,0,size*.92,0,0,size*1.27);
  corona.addColorStop(0,'#fffef9');corona.addColorStop(.28,'#ffecb9');
  corona.addColorStop(.57,'#fc8232a6');corona.addColorStop(1,'#a3246200');
  circle(c,0,0,size*1.27,corona);circle(c,0,0,size,'#02000a');
  for(let i=0;i<11;i++){
   const theta=i*2.4+spin*(1.2+i*.112);
   c.beginPath();c.arc(0,0,size*(.984+.026*(i%6)),theta,theta+.52+i*.09);
   c.strokeStyle=['#fffafb','#ffb464','#ffeece','#ceabff'][i%4];c.lineWidth=1+i%3;c.stroke()
  }
  // The escape cues stay level even at full spin.
  for(const d of [-1,1]){
   c.save();c.scale(d,1);
   for(let i=0;i<3;i++){
    const x=143+24*i+(still?0:phase%18);
    c.beginPath();c.moveTo(x,75);c.lineTo(x+13,88);c.lineTo(x,101);
    c.lineWidth=9;c.strokeStyle='#0d0823c9';c.stroke();c.lineWidth=4;c.strokeStyle='#fff1ba';c.stroke()
   }
   c.restore()
  }
  c.restore()
 }
 function cleaveSky(c,a,after=0){
  const hit=!!a.age||!!after,q=hit?1:1-a.t/a.total;
  const cue=!hit&&a.t<=12;
  c.save();c.translate(480,250);
  if(after)c.globalAlpha=Math.min(1,after/35);
  c.fillStyle=hit?'#05031655':'rgba(12,2,22,'+(.16+.35*q)+')';c.fillRect(-480,-250,960,540);
  for(const d of [-1,1]){
   c.save();c.scale(d,1);c.rotate(-.39);
   const x=hit?0:(1-q)*420;
   c.translate(x,0);
   if(!hit){
    c.beginPath();c.moveTo(-630,0);c.lineTo(630,0);
    c.strokeStyle=d<0?'#ffc774':'#ff436d';c.lineWidth=2;c.stroke()
   }
   for(const [w,color] of [[46,d<0?'#ffbb576a':'#be2677a0'],[13,d<0?'#ffe4a0':'#ff3859'],[4,'#fffcee']]){
    const gap=hit?0:480*(1-q);
    c.beginPath();c.moveTo(gap,0);c.lineTo(640,0);c.moveTo(-gap,0);c.lineTo(-640,0);
    c.lineWidth=hit?w*(quiet.matches?1:2):w*.52;c.strokeStyle=color;c.stroke()
   }
   if(hit)for(let i=-7;i<=7;i++){
    const dx=60*i,dy=(i%2?1:-1)*(33+Math.abs(i*7));
    c.beginPath();c.moveTo(dx,0);c.lineTo(dx-13,dy*.42);c.lineTo(dx+6,dy*.64);c.lineTo(dx-16,dy);
    c.lineWidth=2;c.strokeStyle='#f7caffae';c.stroke()
   }
   c.restore()
  }
  if(!hit){
   circle(c,0,0,62,'#06061cc9');circle(c,0,0,64,cue?'#72ffcf':'#ff997c',3);
   circle(c,0,0,64+117*(1-q),'#ffddb7',3);
   c.textAlign='center';c.fillStyle=cue?'#83ffcf':'#fff1d0';c.font='bold 29px serif';
   c.fillText(cue?'回避！':String(Math.ceil((a.t-12)/32)),0,1);
   c.font='bold 16px sans-serif';c.fillText('左右＋ガード',0,28)
  }
  c.restore()
 }
 function frozen(c,p){
  c.save();c.translate(p.x,p.y-32);
  c.globalAlpha=Math.min(1,p.raidIce/9);c.strokeStyle='#c9fcff';c.lineWidth=2;
  for(let i=-2;i<=2;i++){
   c.beginPath();c.moveTo(i*9-14,28);c.lineTo(i*14-10,-16);
   c.lineTo(i*20,-59+Math.abs(i)*12);c.lineTo(i*13+10,-13);c.lineTo(i*10+11,28);c.closePath();
   c.fillStyle=i%2?'#53beff75':'#c2faff4c';c.fill();c.stroke()
  }
  c.restore()
 }
 function behind(c,a,t){
  if(a.zone||a.type==='singularity'||a.type==='sever')return;
  const clock=a.age-a.t;
  if(a.refuge)distance(c,a,t,K.distanceCast(a));
  c.save();c.lineCap='round';
  for(const s of a.shots){
   const wait=s.start-clock,k=s.kind,stationary=s.sx===s.ex&&s.sy===s.ey&&!s.arc;
   if(k===10){
    if(s.sy===26&&wait>0&&wait<=Math.max(44,1-clock))lightning(c,s.sx,t,false);
    continue
   }
   if(k===2&&clock<=s.start+8&&wait<66){
    const d=Math.sign(s.ex-s.sx),ang=direction(s)-(s.arc&&!s.bounces?d*.66:0);
    const kick=quiet.matches?0:wait>0?0:12+1.5*wait;
    stamp(c,4,s.sx-d*(36+kick),s.sy,45,ang);
    if(wait<0)circle(c,s.sx+d*14,s.sy,Math.max(1,24+wait*3),'#ffde90ab')
   }
   // Keep the landing zone visible while the projectile is still in flight.
   if(wait<=0&&clock<=s.end&&(k===0||k===2&&s.arc&&!s.bounces||a.volley===23&&k===1)){
    const r=k===0?(a.type==='hailfire'?s.r:1.55*s.r):k===2?54:74;
    c.beginPath();c.ellipse(s.ex,384,r,9,0,0,tau);
    c.fillStyle='#ff643b66';c.fill();c.strokeStyle='#ffb67c';c.lineWidth=2;c.stroke()
   }
   if(wait<=0||(!a.refuge&&wait>Math.max(42,1-clock)))continue;
   if(k===9)continue; // the impact mark is shown with its incoming shot
   const q=1-Math.min(1,wait/(s.start===1?a.total+1:48));
   const hot=wait<=12?'#ffe49e':'#ff7781';
   c.save();
   if(stationary||k===8){
    const r=s.r+(k===8?9:0),cy=k===8?361:s.ey;
    circle(c,s.ex,cy,r,'#ec294731');circle(c,s.ex,cy,r,hot,2);
    circle(c,s.ex,cy,Math.max(3,r*(1-q)),hot+'9c',1.5)
   }else{
    const count=s.bounces?30:s.arc?14:1;
    c.beginPath();c.moveTo(s.sx,s.sy);
    if(count===1)c.lineTo(s.ex,s.ey);
    else for(let j=1;j<=count;j++){
     const [x,y]=K.position(s,s.start+(s.end-s.start)*j/count);
     c.lineTo(x,y)
    }
    c.lineWidth=s.r*2;c.strokeStyle='rgba(245,55,69,'+(.06+.095*q)+')';c.stroke();
    c.setLineDash([9,9]);c.lineWidth=1.8;c.strokeStyle=hot+'b8';c.stroke();c.setLineDash([]);
    if(s.ey>=360&&(s.sy<0||k===2&&s.arc&&!s.bounces||a.volley===23)){
     const r=k===0?(a.type==='hailfire'?s.r:1.55*s.r):k===2?54:k===1?74:s.r;
     c.beginPath();c.ellipse(s.ex,384,r,9,0,0,tau);c.fillStyle='#ff663857';c.fill();
     c.lineWidth=2;c.strokeStyle=hot;c.stroke();
     c.fillStyle=hot;c.fillRect(s.ex-r*q,381,r*2*q,4)
    }
    if((k===3||k===5)&&s.sy>0&&s.wave===0){
     c.globalAlpha=.85;stamp(c,k,s.sx,s.sy,s.r,direction(s))
    }
   }
   c.restore()
  }
  c.restore()
 }
 function front(c,a,t){
  if(a.type==='singularity')return well(c,a,t);
  if(a.type==='sever')return cleaveSky(c,a);
  c.save();c.lineCap='round';
  for(const [x,y,r,i] of a.points){
   const s=a.shots[i],k=s.kind,col=colors[k],f=(a.age-s.start)/(s.end-s.start);
   if(a.type==='solar'){
    c.beginPath();c.moveTo(x,y);c.lineTo(x-185*Math.sign(s.ex-s.sx),y);
    for(const [w,shade] of [[33,'#ffa72949'],[10,'#ffd65e'],[3,'#ffffed']]){
     c.lineWidth=w;c.strokeStyle=shade;c.stroke()
    }
   }
   if(a.type==='wildfire'){
    circle(c,x,y,r+5,'#ff470880');circle(c,x,y,r,'#ffd055',4)
   }
   if(a.type==='sigils'){
    c.save();c.translate(x,y);c.rotate(quiet.matches?0:t*.06);
    for(let j=0;j<2;j++){
     c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,-r);c.lineTo(.866*r,r/2);c.lineTo(-.866*r,r/2);
     c.closePath();c.lineWidth=2;c.strokeStyle='#ffdcff';c.stroke()
    }
    c.restore()
   }
   if(k===10){if(s.sy===26)lightning(c,x,t,true);continue}
   if(k===9){
    const grad=c.createRadialGradient(x,y,1,x,y,r);
    grad.addColorStop(0,'#fff1b3');grad.addColorStop(.48,'#ff8036bc');grad.addColorStop(1,'#ff4a2b37');
    circle(c,x,y,r,grad);circle(c,x,y,r,col,3);
    if(!quiet.matches)for(let j=0;j<12;j++){
     const theta=j*tau/12+f*.3,h=r*(.41+f*.68);
     circle(c,x+h*Math.cos(theta),y+h*Math.sin(theta),2+j%4,'#ffe792')
    }
    continue
   }
   if(!quiet.matches&&k!==8&&(s.sx!==s.ex||s.sy!==s.ey)){
    const n=k===0||k===1?9:5;
    for(let j=n;j>0;j--){
     if(a.age-j<s.start)continue;
     const [px,py]=K.position(s,a.age-j),[ex,ey]=K.position(s,a.age-j+1);
     c.strokeStyle=col+(j<=2?'94':j<=4?'59':'32');c.lineWidth=r*1.66*(1-j/(n+1));
     c.beginPath();c.moveTo(px,py);c.lineTo(ex,ey);c.stroke()
    }
   }
   const spin=quiet.matches?0:(k===6?.25:k===7?-.067:.059)*t;
   const angle=k===8?0:[1,3,5].includes(k)?direction(s):spin;
   if(k===7||k===0||k===2)circle(c,x,y,r*1.09,col+'6f',4);
   if(k===8){c.save();c.beginPath();c.rect(0,0,960,389);c.clip()}
   stamp(c,k,x,y,r,angle);
   if(k===8)c.restore()
  }
  // A giant wing can cover the background stripe while the boss is winding up.
  if(a.refuge&&a.pattern){
   c.translate(a.refuge,0);
   const shade=c.createLinearGradient(-65,0,65,0);
   shade.addColorStop(0,'#16ffb080');shade.addColorStop(.5,'#0d775728');shade.addColorStop(1,'#16ffb080');
   c.fillStyle=shade;c.fillRect(-65,0,130,388);
   c.strokeStyle='#79ffcd';c.lineWidth=3;c.strokeRect(-65,-4,130,393);
   c.fillStyle='#052420eb';c.fillRect(-48,210,96,31);
   c.textAlign='center';c.fillStyle='#afffe6';c.font='bold 19px sans-serif';c.fillText('退避',0,233);
   c.translate(0,253+(quiet.matches?0:5*Math.sin(t*.16)));
   c.beginPath();c.moveTo(-16,0);c.lineTo(0,11);c.lineTo(16,0);c.lineWidth=6;c.stroke()
  }
  c.restore()
 }
 return {warm,behind,front,zones,frozen,cleaveSky}
}
