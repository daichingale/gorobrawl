// Rows in the smaller player atlases: run, cast, airborne, strike, recoil.
// No dependency on the boss encounter, its hitboxes or the story's camera.
export function royalPlayerArt(root,bank){
 const sheets={};
 const images=new Map(),pending=new WeakMap();
 // Do not retain a failed request for the rest of the tab's lifetime.
 if(typeof pageFrames!=='undefined')pageFrames.wake.add(()=>{
  for(const [id,img] of images)if(img.complete&&!img.naturalWidth)images.delete(id)
 });
 const quiet=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
 function image(id){
  if(!images.has(id)&&typeof Image==='function'){
   const img=new Image();
   images.set(id,img);img.decoding='async';img.crossOrigin='anonymous';
   img.src=root+(typeof id==='string'?id:'player'+id)+'.webp'
  }
  return images.get(id)
 }
 function frameOf(p,id,t,pose){
  const a=p.attack;
  if(!pose)return [3,0];
  if(p.stun)return [4,p.stun>14?3:p.stun>6?2:1];
  if(p.dodge||p.ledge)return [4,5];
  if(p.guard||p.crouch>1)return [4,p.crouch>1?5:4];
  if(p.hold||p.throwAnim)return [3,p.hold?2:5];
  if(a){
   const wind=a.t/Math.max(1,a.start),active=(a.t-a.start)/Math.max(1,a.active);
   const end=(a.t-a.start-a.active)/Math.max(1,a.end-a.start-a.active);
   const key=(q,frames)=>frames[Math.min(frames.length-1,Math.floor(Math.max(0,q)*frames.length))];
   const pick=(row,inset,release,rest)=>[row,wind<1?key(wind,inset):active<1?key(active,release):key(end,rest)];
   if(a.kind==='special'&&(a.dropSlam||a.landed||a.dir==='up'&&id!==1)){
    if(a.landed)return [2,key(a.t/a.end,[6,6,7,7,8,0])];
    return pick(2,[0,1,2],[3,4,5],[5,6,7,8])
   }
   if(a.counter)return pick(1,[0,1],[2,3,3],[2,1,0]);
   if(id===1){
    if(a.jab&&a.jab<a.jabCount)return pick(a.jab%2?3:1,[1,2],[3,4,5],[6,7,1]);
    if(a.dir==='up'||a.jabStyle==='昇')return pick(3,[1,2,6],[6,7,8],[8,7,6,1,0]);
    if(a.kind==='heavy'||a.projectile||a.dir==='down'||a.jabStyle==='斬')
     return pick(1,[0,1,2,3,4,5],[5,6,7,8],[8,2,1,0]);
    return pick(3,[0,1,2],[3,4,5],[5,4,3,2,1,0])
   }
   if(id===2){
    if(a.spinDash)return pick(2,[0,1],[2,3,4,5,3,4,5,4,5],[6,7,8]);
    if(a.projectile||a.radial)return pick(3,[0,1,2,3,4,5],[6,7],[7,7,8,1,0]);
    return pick(1,[0,1,2],[3,4,5,6],[7,8,0])
   }
   if(a.mound||a.dir==='up')return pick(1,[0,1,2,3],[4,5,6,7],[8,2,1,0]);
   return pick(3,[0,1,2,3],[4,5,6],[6,5,4,1,0])
  }
  if(p.ground===false)return [2,p.vy<-6?2:p.vy<-1?3:p.vy<2?4:p.vy<9?5:6];
  if(Math.abs(p.vx)>.45)return [0,Math.floor(t*Math.min(.48,.14+Math.abs(p.vx)*.05))%9];
  return [3,0]
 }
 function goddessFrame(p,k,t,pose){
  if(!pose)return 0;
  const a=p.attack;
  if(p.stun)return p.stun>14?24:p.stun>6?25:26;
  if(p.dodge||p.ledge)return 27;
  if(p.guard||p.crouch>1||a?.wheel)return 22;
  if(p.hold||p.throwAnim)return p.hold?21:23;
  if(a){
   if(a.counter||a.ward)return a.t<a.start?21:a.t<a.start+a.active?22:23;
   const row=a.sky===1||a.projectile?0:a.sky===2||a.spinDash||a.pursuit!=null||a.plunge?1:
    a.sky===4||a.kind==='heavy'||a.dir==='up'||a.solar?2:(a.jab||1)%3;
   const start=Math.max(1,a.start),stop=start+Math.max(1,a.active);
   const u=a.holdMax&&!a.released?.33:a.t<start?.4*a.t/start:
    a.t<stop?.4+.45*(a.t-start)/(stop-start):.85+.15*(a.t-stop)/Math.max(1,a.end-stop);
   return bank.sample(k,bank.moves[k][row],u)
  }
  // Six wings hover and glide: the first row is three DIFFERENT headings,
  // not a walking loop. Keep a directional cel until the heading changes.
  if(k===2){
   const vx=(p.vx||0)*(p.face||1),vy=p.vy||0;
   if(p.ground===false&&Math.abs(vy)>Math.max(2.5,Math.abs(vx)*1.1))return vy<0?7:6;
   if(Math.abs(vx)>.65)return vx>0?3:5;
   return p.ground===false?8:0
  }
  if(p.ground===false)return p.vy<-2?6:p.vy>3?8:7;
  if(Math.abs(p.vx)>.45)return bank.sample(k,'run',(t%20)/20);
  return 0
 }
 function fx(c,p,id,t,col){
  const a=p.attack;
  if(!a||a.wheel||a.rite&&!a.r||a.sky===1||a.ward||a.kind==='grab'||a.t>=a.start+a.active)return;
  const progress=(a.t-a.start)/Math.max(1,a.active);
  const arc=(x,y,r,s,e,w,tint)=>{
   c.beginPath();c.arc(x,y,r,s,e);c.lineWidth=w;c.strokeStyle=tint;c.stroke()
  };
  c.save();c.scale(a.face||p.face||1,1);
  if(progress<0||a.counter||a.projectile){
   if(a.kind==='special'||a.kind==='heavy'){
    const r=8+10*Math.min(1,a.t/Math.max(1,a.start));
    arc(25,-32,r,0,Math.PI*2,1.6,col);
    arc(25,-32,r+4,-1.57,-1.57+6.28*Math.min(1,a.t/Math.max(1,a.start)),2,'#fff6dc')
   }
  }else{
   const box=hitbox(p,a),x=(box.x-p.x)*a.face,y=box.y-p.y;
   c.translate(x,y);c.globalAlpha*=.93-.28*progress;
   const r=Math.max(20,box.r);
   if(a.mound){
    c.beginPath();c.moveTo(-17,24);c.lineTo(-10,4);c.lineTo(0,-r);c.lineTo(12,8);c.lineTo(18,24);
    c.fillStyle='#37204f';c.fill();c.strokeStyle=col;c.lineWidth=3;c.stroke();
    arc(0,0,13,0,6.28,1.5,'#f6dcff')
   }else if(a.radial||a.airMove==='neutral'){
    for(let i=0;i<3;i++)arc(0,0,r*(.64+.36*progress)-i*6,0,6.28,i?1:3,i?col:'#fff7df')
   }else{
    if(a.dir==='up')c.rotate(-1.45);
    if(a.dir==='down')c.rotate(1.12);
    if(id===1){
     const end=-.4+progress*1.52;
     arc(-r*.83,0,r*1.72,end-1.35,end,6,col+'ac');
     arc(-r*.83,0,r*1.82,end-1.44,end,2,'#fff3bd')
    }else if(id===2){
     c.rotate(a.jab%2?-.63:.52);
     for(let j=-1;j<=1;j++){
      arc(-r*.61,j*9,r*1.45,-1,.4,4,col);
      arc(-r*.61,j*9,r*1.45,-.7,.32,1.5,'#fff9c9')
     }
    }else{
     c.rotate(quiet.matches?0:t*.12);
     for(let j=0;j<6;j++){
      c.rotate(Math.PI/3);arc(0,0,r*.86,.1,.97,2.5,col);
      c.fillStyle='#f0daff';c.fillRect(r*.35,-1,r*.62,2)
     }
    }
   }
  }
  c.restore()
 }
 // The small selectable versions retain their PvP frame banks. Offset the
 // body inside its original drawing only. Never move the attack box or FX.
 function balance(c,p,id,t){
  const a=p.attack;
  const float=id===5||id===6;
  if(p.stun){c.rotate(-.14*Math.min(1,p.stun/9));return}
  if(p.guard||p.ledge||p.hold||p.throwAnim||p.dodge||p.crouch>1)return;
  if(!a){
   if(id===6){
    // Continuous, velocity-led motion around the torso; no extra sprite,
    // offscreen canvas or per-frame allocation. A small breath in the wings
    // replaces the previous full-body run-cycle flapping.
    const vx=Math.tanh((p.vx||0)*(p.face||1)/3.8),vy=p.ground===false?Math.tanh((p.vy||0)/7):0;
    const breath=Math.sin(t*.046),thrust=Math.max(Math.abs(vx),Math.abs(vy));
    const angle=.145*vx+.045*vy,sin=Math.sin(angle),cos=Math.cos(angle);
    const sx=1+.012*breath-.025*Math.abs(vy),sy=1-.012*breath+.035*Math.abs(vy);
    // Rotate/scale about y=-48 in a single canvas transform.
    const dx=vx*1.5,dy=-2.4+breath*(1-.55*thrust)-Math.max(0,-vy)*1.8;
    c.transform(cos*sx,sin*sx,-sin*sy,cos*sy,dx-48*sin*sy,dy+48*(cos*sy-1));
    return
   }
   const beat=Math.sin(t*.078),speed=Math.min(1,Math.abs(p.vx||0)*.2);
   if(float)c.translate(0,beat*(id===5?2.3:3.2)-3);
   if(p.ground===false)c.rotate(.12*Math.tanh((p.vy||0)/6));
   else{
    const step=t*(id===2?.41:.32);
    c.translate(0,-speed*Math.abs(Math.sin(step))*2.4);
    c.rotate(.017*beat+speed*(.049+.018*Math.sin(2*step)))
   }
   return
  }
  const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
  const age=a.t-a.start,hit=ease(age/Math.min(4,Math.max(1,a.active)));
  const follow=1-ease((age-a.active)/Math.max(1,a.end-a.start-a.active));
  const draw=ease(a.t/Math.max(1,a.start))*(1-hit),cast=hit*follow;
  const burst=a.kind==='heavy'||a.kind==='special'?1:.59;
  const recoil=a.repeatEvery?Math.sin(Math.PI*2*age/a.repeatEvery)*cast:0;
  const weight=id===2?1.22:id===3?1.09:id===6?.65:.9;
  const extend=a.dir==='up'?-.68:a.dir==='down'?1.2:a.projectile?.43:1;
  const load=burst*weight;
  c.translate((cast-draw)*2*load,(draw*2.5-cast*(float?3:1.2))*load);
  c.rotate(load*(extend*.103*cast-draw*.088+.034*recoil));
  c.scale(1+.028*draw,1-.043*draw+.013*cast)
 }
 function paint(c,p,x,y,z,face,t,pose){
  const f=p.f||p,id=f.regalia,canvas=c.canvas;
  if(canvas&&typeof canvas==='object')pending.delete(canvas);
  if(!id)return false;
  const k=f.aurelia-1,img=image(f.aurelia?'aurelia':id);
  if(f.aurelia){
   sheets.aurelia=img;
   if(pose)for(const key of bank.keys(k))sheets[key]=image(key)
  }
  if(!img?.naturalWidth){
   if(img&&!pose&&canvas&&typeof canvas==='object'&&!img.complete){
    const retry=()=>{
     if(pending.get(canvas)!==retry||canvas.outfit!==outfit||canvas.dataset?.fighter==='random')return;
     c.clearRect(0,0,canvas.width,canvas.height);
     paint(c,p,x,y,z,face,t,pose)
    };
    const outfit=canvas.outfit;
    pending.set(canvas,retry);img.addEventListener?.('load',retry,{once:true})
   }
   return false
  }
  const [row,frame]=f.aurelia?[0,0]:frameOf(p,id,t,pose);
  const outfit=p.outfit??canvas?.outfit??0,col=p.blade?ROYAL_BLADES[p.blade][1]:wardrobe.dye(outfit,f.color);
  const scale=z*(f.size||1),factor=[0,.83,.9,.8,1,1,1][id]*(id===2&&row===2?1.12:1);
  c.save();c.translate(x,y);
  c.save();c.scale(face*scale,scale);
  if(p.attack?.dir==='back')c.scale(-1,1);
  if(id===3){
   c.strokeStyle=col+'a0';c.lineWidth=1.2;c.beginPath();c.arc(0,-49,37,0,Math.PI*2);c.stroke()
  }
  if(pose&&!quiet.matches)balance(c,p,id,t);
  if(outfit)c.filter=['none','sepia(1) saturate(4) hue-rotate(-47deg)','sepia(1) saturate(4) hue-rotate(177deg)','sepia(1) saturate(4) hue-rotate(343deg)','sepia(1) saturate(3) hue-rotate(99deg)','sepia(1) saturate(3) hue-rotate(228deg)','grayscale(1) brightness(1.6)','grayscale(1) brightness(.64)'][outfit];
  const a=p.attack,atlas=(id===2||id===3)&&pose?image('arts-B'+id):null;
  if(f.aurelia){
   const size=[88,97,100][k]/bank.heights[k];
   c.scale(-size,size);
   if(!bank.draw(c,sheets,k,goddessFrame(p,k,t,pose)))bank.draw(c,sheets,k,0)
  }else if((a?.sky||a?.cross||a?.recall)&&atlas?.naturalWidth){
   const r=a.sky===1?0:a.sky===2||a.cross?1:2;
   const index=a.t<a.start*.55?0:a.t<a.start?1:
    a.t<a.start+a.active?2-(a.repeatEvery&&Math.floor((a.t-a.start)/a.repeatEvery)%2?1:0):
    a.t<a.end-6?1:0;
   const size=(id===2?116:124)*(r===1?1.16:1);
   c.drawImage(atlas,index*300,r*300,300,300,-size*.5,-size*.986,size,size)
  }else c.drawImage(img,frame*144,row*126,144,126,-65*factor,-123*factor,144*factor,126*factor);
  c.restore();
  if(pose&&p.attack&&Number.isFinite(p.x)){c.scale(z,z);fx(c,p,f.aurelia||id,t,col)}
  c.restore();return true
 }
 return paint
}

export function drawRoyalBolt(c,b){
 c.save();c.translate(b.x,b.y);
 c.shadowBlur=8;c.shadowColor=b.a.moonRing?'#ffbc60':'#ff5421';
 if(b.a.sky||b.a.needle||b.a.plume||b.a.eclipseRing){
  const col=b.a.tint||(b.a.needle?'#ff7090':b.a.plume?'#7cffe3':'#ffda80');
  c.shadowColor=col;c.rotate(Math.atan2(b.vy,b.vx));
  const r=b.r||10;
  if(b.a.sky){
   c.fillStyle=col+'91';c.beginPath();c.moveTo(-94,0);c.lineTo(0,-r);c.lineTo(0,r);c.fill()
  }
  if(b.a.eclipseRing||b.a.sky&&r>=20){
   c.rotate(b.life*.19);
   c.fillStyle='#190e37';c.strokeStyle=col;c.lineWidth=3;
   c.beginPath();c.arc(0,0,r*.86,0,Math.PI*2);c.fill();c.stroke();
   c.fillStyle='#fffae0';
   for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(r*.66,-2);
    c.lineTo(r*1.26,3);c.lineTo(r*.72,4);c.fill()}
  }else{
   c.fillStyle=col;c.beginPath();c.moveTo(r,0);c.quadraticCurveTo(-r,-r*1.4,-3*r,-r*.5);
   c.lineTo(-r*.9,r*.56);c.fill();
   c.strokeStyle='#fffce1';c.lineWidth=2;c.beginPath();c.moveTo(-r*2.7,0);c.lineTo(r,0);c.stroke();
   if(b.a.needle){
    c.strokeStyle='#ff375e';c.beginPath();c.moveTo(-r,0);
    c.bezierCurveTo(-33,-16,-55,17,-77,4*Math.sin(b.life));c.stroke()
   }
  }
 }else if(b.a.moonRing){
  c.rotate(b.life*.27);
  c.strokeStyle=ROYAL_BLADES[b.a.blade||0][1];c.lineWidth=2;c.beginPath();c.arc(0,0,12,0,Math.PI*2);c.stroke();
  for(let j=0;j<3;j++){
   c.rotate(Math.PI*2/3);
   c.fillStyle='#fff9d7';c.beginPath();c.moveTo(3,-7);c.quadraticCurveTo(20,-10,14,10);
   c.quadraticCurveTo(10,0,3,-7);c.fill()
  }
 }else{
  c.rotate(Math.atan2(b.vy,b.vx));
  for(let i=0;i<2;i++){
   c.fillStyle=i?'#fff4a6':'#ff732e';c.beginPath();c.moveTo(9,0);
   c.quadraticCurveTo(4,-16,-29,Math.sin(b.life*.5)*4);
   c.quadraticCurveTo(4,16,9,0);c.fill();c.scale(.68,.55)
  }
 }
 c.restore()
}
