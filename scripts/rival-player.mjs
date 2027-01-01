// The animation clock belongs to the simulation. No timers or per-fighter
// animation state are written into the replay, AI, hitboxes or snapshots.
export function createRivalPlayer(){
 // Stride period (ticks), preparation delay, forward weight transfer, body
 // scale, and the accent for this fighter's weapon. Indices follow K.foes.
 const cues=[
  [17,.46, 9,1,'point'],[29,.14, 6,1.10,'maul'],[33,.12, 7,1.09,'maul'],[26,.20,3,1,'shard'],
  [23,.32, 7,1.04,'chain'],[28,.24,3,1.01,'moon'],[15,.56,10,1.06,'claw'],[25,.28,5,.99,'light'],
  [22,.35, 6,.99,'quill'],[21,.43,8,1.05,'point'],[18,.36,6,.98,'fan'],[24,.26,4,1,'prism'],
  [22,.21, 7,1.02,'bell'],[28,.19,5,1,'music'],[19,.47,10,1.04,'fist'],[24,.28,8,1.03,'anchor'],
  [25,.20, 7,1.08,'axe'],[24,.31,4,1.01,'scale'],[27,.29,5,.98,'thread'],[26,.18,7,1.06,'brand'],
  [18,.42, 7,.97,'moon'],[28,.15,7,1.10,'forge'],[19,.32,11,1.10,'horn'],[25,.23,8,1.04,'blade'],
  [34,.08, 6,1.13,'rock'],[15,.58,10,.96,'hook'],[23,.35,4,1,'music'],[20,.30,9,1.07,'blade'],
  [32,.12, 8,1.11,'ice'],[26,.27,3,1,'venom'],[31,.11,8,1.09,'axe'],[17,.40,9,.99,'scythe'],
  [16,.52,10,.97,'fang'],[30,.17,5,1.08,'gear'],[23,.33,8,1.03,'club'],[20,.24,8,1.06,'fire'],
  [22,.34, 7,1.06,'shield'],[21,.27,9,1.02,'chain'],[26,.30,4,.99,'moon'],[16,.53,10,.98,'shears'],
  [20,.29, 5,1,'arrow'],[29,.18,4,1.02,'gear'],[22,.37,8,1.04,'point'],[26,.20,8,1.08,'blade'],
  [17,.55,10,1,'point'],[24,.26,5,1.01,'quill'],[19,.36,9,1.04,'axe'],[30,.12,8,1.09,'maul'],
  [17,.45,10,1,'fang'],[26,.24,4,1,'star']
 ];
 const quiet=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
 // Only one personal rival can be on screen at a time. Do not accumulate
 // a decoded atlas for every previous journey in a long running tab.
 let current=null,slot=-1,retry=0;
 function release(){current=null;slot=-1;retry=0}
 function warm(id){
  if(!Number.isInteger(id)||!cues[id]||typeof Image!=='function')return;
  if(id===slot&&current&&(!retry||Date.now()<retry))return current;
  const img=new Image();
  current=img;slot=id;retry=0;
  img.decoding='async';img.crossOrigin='anonymous';
  img.onerror=()=>{if(img===current)retry=Date.now()+5000};
  img.src='/eldias/rivals/'+id+'.webp';
  return img
 }
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>x*x*(3-2*x);
 // Columns are preparation, anticipation, transition, release, follow-through,
 // recovery. Rows 2 and 3 are different actions painted for each weapon.
 function sample(b,t){
  const [period,delay,reach,,accent]=cues[b.variant];
  const a=b.attack;
  if(b.stun||b.flash)return [b.stun>4||b.flash?4:2,0,0];
  const type=a?.cast||a?.type||b.follow?.type,rush=b.style==='rush',rain=b.style==='rain';
  const first=a?.cast?a.cast==='fall':rush?type==='rush':rain?type==='fall'||type==='torrent':
   type==='dive'||type==='fall'||type==='torrent'||b.style==='slam'&&type==='wave';
  const row=first?12:18,leap=type==='dive'||type==='pounce',charge=type==='rush',arc=type==='slash';
  if(!a){
   if(b.y<384||b.y>395)return [b.y<300?3:2,0,0];
   if(b.follow){
    const left=b.follow.left/b.follow.duration;
    if(leap&&left>.64)return [5,0,0];
    if((charge||arc||leap)&&left>.29)return [row+5,0,0];
    if(left>.16)return [2,0,0]
   }
   if(Math.abs(b.stride)>.38){
    const phase=((t%period)+period)%period/period;
    return [6+Math.floor(phase*6),0,quiet.matches?0:-1.8*Math.sin(phase*Math.PI*2)**2]
   }
   if(quiet.matches)return [0,0,0];
   return [0,0,0,clamp(.5-1.35*Math.cos((t+b.variant*3)*Math.PI/(period*2)))]
  }
  if(!a.age){
   const w=clamp(1-a.t/Math.max(1,a.total)),pull=smooth(clamp((w-delay)/(1-delay)));
   const pose=w<delay*.32?3:w<delay?2:pull<.25?row:pull<.77||leap?row+1:row+2;
   return [pose,quiet.matches?0:-reach*.5*pull,0]
  }
  const u=clamp(a.age/Math.max(1,a.len));
  // Match the collision path: a plunge lands at .93, a pounce at 1,
  // and the sword passes through the horizontal late in its arc.
  let j,shift=0;
  if(leap){
   j=u<.18?1:u<(type==='dive'?.74:.58)?2:u<.91?3:4;
   if(u>.96)return [5,0,0];
   shift=smooth(u)*reach*.42
  }else if(charge||arc){
   const quick=accent==='point'||accent==='fang'||accent==='claw';
   const contact=charge?(quick?.16:accent==='shield'?.11:.27):
    accent==='scythe'?.40:accent==='axe'?.65:.55;
   j=u<contact?2:u<(charge?.72:.81)?3:u<.94?4:5;
   shift=reach*Math.sin(Math.PI*smooth(u))
  }else{
   const burst=type==='torrent'&&(a.age-1)%8<3&&a.age<=35;
   j=burst||u<.19?3:u<.52?4:5;
   if(u>.88)return [2,0,0];
   shift=reach*(1-smooth(u))
  }
  return [row+j,quiet.matches?0:shift,0]
 }
 // Draw the actual combat points, including the gaps between falling lanes.
 // The same attack can be a talon rake, a seal, or a blade sweep.
 function strike(c,b,a,col,t){
  const accent=cues[b.variant][4],type=a.type,u=a.age/a.len;
  const claw=accent==='claw'||accent==='hook'||accent==='shears';
  const heavy=['maul','rock','axe','forge','ice','fist','club','gear'].includes(accent);
  const edge=accent==='point'||accent==='fang'||accent==='quill'||accent==='arrow';
  const tau=Math.PI*2,white='#fff5d8',angle=quiet.matches?0:t*.1;
  function line(x,y,tx,ty,w,ink){
   c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke()
  }
  function ring(x,y,r,w,ink,start=0,end=tau){
   c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.arc(x,y,r,start,end);c.stroke()
  }
  function glow(x,y,r){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  c.save();c.lineCap='round';
  if(type==='slash'){
   const spin=2.34*smooth(u);
   c.translate(a.from,332);c.scale(b.face,1);c.rotate(spin-1.95);
   const start=-Math.min(spin,.87);
   const count=claw?3:accent==='scythe'?2:1;
   for(let i=0;i<count;i++){
    const r=133-16*i;
    ring(0,0,r,heavy?23:10,col+'55',start,0);
    ring(0,0,r,2.5,white,start,0)
   }
   glow(126,0,35);
   if(accent==='chain'||accent==='anchor'){
    for(let x=34;x<128;x+=14)ring(x,0,6,2,col);
    ring(129,0,18,4,white,-1.8,2.2)
   }else{
    line(32,0,139,0,heavy?12:6,col+'bf');line(41,0,145,0,2,white);
    if(heavy)for(let j=-2;j<=2;j++)line(130,j*4,146+j*3,j*12,2,col)
   }
  }else for(const [x,y,r] of a.points){
   c.save();c.translate(x,y);
   if(type==='rush'||type==='pounce'){
    c.scale(b.face,1);
    if(type==='pounce')c.rotate((u-.5)*1.4);
    const count=claw?3:accent==='horn'?2:1;
    for(let j=0;j<count;j++){
     const offset=(j-(count-1)*.5)*15;
     if(edge){
      line(-21,offset,46,offset,7,col+'77');line(5,offset,46,offset,1.7,white)
     }else{
      ring(0,offset,38,7,col+'88',-1.05,.84);ring(0,offset,40,1.5,white,-1.12,.72)
     }
    }
    if(!quiet.matches)for(let j=0;j<3;j++){
     const y=-31+j*28;
     line(-81-16*Math.sin(t*.25+j),y,-43,y-3,2-j*.43,col+'b0')
    }
   }else if(type==='dive'||type==='wave'){
    glow(0,0,r*1.45);
    if(type==='wave')c.scale(x<b.x?-1:1,1);
    const n=type==='dive'?9:5;
    for(let j=0;j<n;j++){
     const v=j/(n-1)*2-1,h=r*(1-Math.abs(v)*.65);
     c.fillStyle=j%2?col+'df':white;
     c.beginPath();c.moveTo(v*r-7,5);c.lineTo(v*r+(type==='wave'?-18:v*12),-h);
     c.lineTo(v*r+8,6);c.fill()
    }
    line(-r,6,r,6,3,white)
   }else if(type==='wheel'){
    glow(0,0,r*2);
    c.rotate(angle*1.6);ring(0,0,r,3,col);ring(0,0,r*.85,1.3,white);
    const n=accent==='gear'?12:accent==='fan'?7:accent==='moon'?2:5;
    for(let j=0;j<n;j++){
     c.rotate(tau/n);
     if(accent==='moon')ring(0,0,19,5,white,-.8,.9);
     else line(5,0,r-1,0,2.5,white)
    }
   }else{
    glow(0,0,r*1.5);
    line(0,-63,0,8,5,col+'aa');
    if(accent==='music'||accent==='bell'||accent==='light'){
     for(let d=1;d<=3;d++)ring(0,3,9*d,2.6,white,.26,Math.PI-.26);
     line(-8,-24,0,3,3,col);line(8,-24,0,3,3,col)
    }else if(accent==='moon'||accent==='fan'){
     c.rotate(angle);ring(0,0,25,7,col,-2.1,2.1);ring(0,0,29,2,white,-2.1,2.1)
    }else if(accent==='arrow'||accent==='quill'||accent==='thread'){
     line(0,-67,0,29,3,white);
     for(const d of [-1,1]){
      line(0,30,d*13,6,4,col);line(0,-35,d*11,-57,4,white)
     }
    }else{
     const n=accent==='star'?5:accent==='venom'?8:4;
     c.rotate(angle*.5);c.beginPath();
     for(let j=0;j<n*2;j++){
      const r=j%2?11:32;
      c.lineTo(Math.cos(j*Math.PI/n)*r,Math.sin(j*Math.PI/n)*r)
     }
     c.closePath();c.fillStyle=col;c.fill();c.lineWidth=1.7;c.strokeStyle=white;c.stroke()
    }
   }
   c.restore()
  }
  c.restore()
 }
 function draw(c,b,t){
  const id=b.variant,img=warm(id);
  if(!img?.naturalWidth||img.naturalWidth!==1440||img.naturalHeight!==768)return false;
  const portrait=c.canvas?.width===480;
  const [key,dx,dy,breath]=portrait?[0,0,0]:sample(b,t);
  const scale=portrait?1.64:b.r/48*.704*cues[id][3];
  c.save();c.translate(b.x+b.face*dx,b.y+dy);c.scale(b.face*scale,scale);
  if(b.inv%6>2)c.globalAlpha*=.52;
  if(b.flash){c.shadowColor='#ffe9c2';c.shadowBlur=10}
  const stamp=k=>c.drawImage(img,k%6*240,Math.floor(k/6)*192,240,192,-105,-186,240,192);
  if(!breath||breath<1)stamp(key);
  if(breath){c.globalAlpha*=breath;stamp(1)}
  c.restore();return true
 }
 return {warm,release,draw,strike,sample,cues}
}
