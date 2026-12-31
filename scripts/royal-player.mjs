// Rows in the smaller player atlases: run, cast, airborne, strike, recoil.
// No dependency on the boss encounter, its hitboxes or the story's camera.
export function royalPlayerArt(root){
 const images=new Map(),pending=new WeakMap();
 const quiet=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
 function image(id){
  if(!images.has(id)&&typeof Image==='function'){
   const img=new Image();
   images.set(id,img);img.decoding='async';img.crossOrigin='anonymous';
   img.src=root+'player'+id+'.webp'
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
 function fx(c,p,id,t,col){
  const a=p.attack;
  if(!a||a.kind==='grab'||a.t>=a.start+a.active)return;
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
   const r=box.r;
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
 function paint(c,p,x,y,z,face,t,pose){
  const f=p.f||p,id=f.regalia,canvas=c.canvas;
  if(canvas&&typeof canvas==='object')pending.delete(canvas);
  if(!id)return false;
  const img=image(id);
  if(!img?.naturalWidth){
   if(img&&!pose&&canvas&&typeof canvas==='object'&&!img.complete){
    const retry=()=>{
     if(pending.get(canvas)!==retry)return;
     c.clearRect(0,0,canvas.width,canvas.height);
     paint(c,p,x,y,z,face,t,pose)
    };
    pending.set(canvas,retry);img.addEventListener?.('load',retry,{once:true})
   }
   return false
  }
  const [row,frame]=frameOf(p,id,t,pose);
  const outfit=p.outfit??canvas?.outfit??0,col=p.blade?ROYAL_BLADES[p.blade][1]:wardrobe.dye(outfit,f.color);
  const scale=z*(f.size||1),factor=[0,.83,.9,.8][id]*(id===2&&row===2?1.12:1);
  const idle=!quiet.matches&&pose&&!p.stun&&!p.attack&&p.ground&&Math.abs(p.vx)<.45;
  c.save();c.translate(x,y);
  c.save();c.scale(face*scale,scale);
  if(p.attack?.dir==='back')c.scale(-1,1);
  if(id===3){
   c.strokeStyle=col+'a0';c.lineWidth=1.2;c.beginPath();c.arc(0,-49,37,0,Math.PI*2);c.stroke()
  }
  if(idle)c.rotate(.015*Math.sin(t*.073));
  if(outfit)c.filter=['none','sepia(1) saturate(4) hue-rotate(-47deg)','sepia(1) saturate(4) hue-rotate(177deg)','sepia(1) saturate(4) hue-rotate(343deg)','sepia(1) saturate(3) hue-rotate(99deg)','sepia(1) saturate(3) hue-rotate(228deg)','grayscale(1) brightness(1.6)','grayscale(1) brightness(.64)'][outfit];
  c.drawImage(img,frame*144,row*126,144,126,-65*factor,-123*factor,144*factor,126*factor);
  c.restore();
  if(pose&&p.attack&&Number.isFinite(p.x)){c.scale(z,z);fx(c,p,id,t,col)}
  c.restore();return true
 }
 return paint
}

export function drawRoyalBolt(c,b){
 c.save();c.translate(b.x,b.y);
 c.shadowBlur=8;c.shadowColor=b.a.moonRing?'#ffbc60':'#ff5421';
 if(b.a.moonRing){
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
