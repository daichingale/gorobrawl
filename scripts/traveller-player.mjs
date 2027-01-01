// Each row consists of six independently painted poses. The sheets share a
// registration point at (120,186), between the feet, not the weapon bounds.
export function travellerPlayer(root){
 const sheets=new Map(),pending=new WeakMap();
 const quiet=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
 if(typeof pageFrames!=='undefined')pageFrames.wake.add(()=>{
  for(const [id,img] of sheets)if(img.complete&&!img.naturalWidth)sheets.delete(id)
 });
 function warm(id){
  if(!id||typeof Image!=='function')return;
  if(!sheets.has(id)){
   const img=new Image();
   sheets.set(id,img);img.crossOrigin='anonymous';img.decoding='async';
   img.src=root+'travellers/'+id+'.webp'
  }
  return sheets.get(id)
 }
 const pick=(q,keys)=>keys[Math.min(keys.length-1,Math.floor(Math.max(0,q)*keys.length))];
 // Local matches keep player objects, while network snapshots can replace
 // them. Keep cosmetic landing/stride history outside the simulation.
 const gait=new WeakMap();
 function movement(p,id,t){
  const heavy=id===2||id===6,period=heavy?4:3;
  const prev=gait.get(p),dt=prev?t-prev.t:Infinity;
  if(dt===0&&prev.ground===p.ground&&prev.vx===p.vx)return prev;
  const fresh=dt>6||dt<0;
  const landing=fresh?0:p.ground&&prev.ground===false&&prev.vy>2?5:Math.max(0,prev.landing-dt);
  const rate=Math.min(1.12,Math.max(.48,Math.abs(p.vx||0)/(p.f?.speed||5)));
  const phase=fresh?t/period:prev.phase+dt*rate/period;
  const state={ground:p.ground,vx:p.vx,vy:p.vy,phase,landing,t};
  gait.set(p,state);return state
 }
 const stride=[6,7,8,9,10,11];
 function sample(p,id,t){
  const a=p.attack,step=movement(p,id,t);
  if(p.stun||p.heldBy!=null)return p.stun>4||!p.ground?5:2;
  if(p.ledge)return 21;
  if(p.dodge)return p.ground?3:20;
  if(p.hold)return 4;
  if(p.throwAnim)return p.throwAnim.dir==='up'?21:p.throwAnim.dir==='down'?16:15;
  if(p.guard)return 4;
  if(a){
   const at=a.t-a.start,end=a.start+a.active;
   const wind=a.t/Math.max(1,a.start),release=at/Math.max(1,a.active);
   const lag=(a.t-end)/Math.max(1,a.end-end);
   const sequence=(load,hit,rest)=>at<0?pick(wind,load):release<1?pick(release,hit):pick(lag,rest);
   if(a.landed)return 23;
   if(a.ward||a.counter&&!a.parried)return sequence([2,4],[4],[4,2,0]);
   if(a.kind==='grab')return sequence([2,13],[15],[16,2,0]);
   if(a.dir==='up'||a.airMove==='up'||a.jabStyle==='昇')
    return sequence([18,2,19],[21,21,21,20],p.ground?[2,17,0]:[20,19,20]);
   if(a.dropSlam||a.airMove==='down'||a.dir==='down'&&!p.ground&&!a.projectile)
    return sequence([19,20],[22],[22,20,20]);
   if(a.dir==='down'&&!a.projectile&&!a.radial&&!a.mound)
    return sequence([2,3,13],[16,16,3],[3,2,17,0]);
   // Holding special parks the game clock. Rise into the charged pose once,
   // then stay there until the button is released.
   if(a.holdMax&&a.held&&!a.released)return pick(a.held/10,[12,13,id===6?4:14]);
   if(id===7&&a.projectile)return sequence([12,13,14,15],[16],[16,16,17,0]);
   if(id===6&&a.kind==='special')return sequence([12,4,4],[16],[4,12,17,0]);
   if(a.repeatEvery&&at>=0&&release<1)
    return pick((at%a.repeatEvery)/a.repeatEvery,[15,15,16,13,14]);
   if(a.held>9&&at<0)return 14;
   if(a.jab&&a.jab%2===0)return sequence([13,14],[16,15],[14,17,0]);
   return sequence([12,13,13,14,14],id===7?[15,16]:[15,15,16],[16,16,17,17,0])
  }
  if(p.crouch)return p.crouch>2?3:2;
  if(p.landing||p.ground&&step.landing)return Math.max(p.landing||0,step.landing)>3?23:2;
  if(p.ground===false)return p.vy<-7?19:p.vy<2?20:p.vy<7?22:18;
  if(Math.abs(p.vx)>.55)return stride[Math.floor(step.phase)%6];
  return 0
 }
 // Canvas filters are missing on some mobile WebKit releases. Bake only
 // the poses in use, and keep the tile cache below 14 MiB across all modes.
 const tiles=new Map();
 function tint(img,id,k,outfit){
  const code=(id*8+outfit)*24+k;
  if(tiles.has(code)){
   const tile=tiles.get(code);
   tiles.delete(code);tiles.set(code,tile);return tile
  }
  let tile;
  if(tiles.size===64){
   const oldest=tiles.keys().next().value;
   tile=tiles.get(oldest);tiles.delete(oldest)
  }else{
   tile=document.createElement('canvas');tile.width=288;tile.height=192
  }
  const ctx=tile.getContext('2d'),stamp=()=>ctx.drawImage(img,k%6*288,Math.floor(k/6)*192,288,192,0,0,288,192);
  ctx.save();ctx.clearRect(0,0,288,192);stamp();
  ctx.fillStyle=wardrobe.dye(outfit,'#909090');
  ctx.globalAlpha=.67;ctx.globalCompositeOperation='color';ctx.fillRect(0,0,288,192);
  ctx.globalCompositeOperation=outfit===7?'multiply':'screen';
  ctx.globalAlpha=outfit===6?.44:outfit===7?.65:.17;
  ctx.fillRect(0,0,288,192);
  ctx.globalAlpha=1;ctx.globalCompositeOperation='destination-in';stamp();ctx.restore();
  tiles.set(code,tile);return tile
 }
 // Locations of the bright edge in the contact drawing, in local coordinates.
 const tips=[null,[67,-48],[45,-14],[85,-52],[50,-71],[70,-59],[65,-70],[47,-69],[48,-78]];
 function glint(c,a,id,col){
  const at=a.t-a.start;
  if(quiet.matches||at<0||at>=a.active||a.ward||a.counter||a.kind==='grab')return;
  const q=a.repeatEvery?at%a.repeatEvery:at;
  if(q>=3)return;
  c.save();c.translate(...tips[id]);c.globalAlpha*=1-q*.29;
  c.fillStyle=col;c.beginPath();c.arc(0,0,3,0,Math.PI*2);c.fill();
  c.strokeStyle='#fffbe4';c.lineWidth=1.15;
  const r=(a.kind==='heavy'?9:5)-q;
  c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(-2,r*.65);c.lineTo(2,-r*.65);c.stroke();
  c.restore()
 }
 function paint(c,p,x,y,z,face,t,pose){
  const f=p.f||p,id=f.banner,canvas=c.canvas;
  if(canvas)pending.delete(canvas);
  if(!id)return false;
  // The normal roster grid uses the existing portrait sheet. Do not start
  // downloads for all eight just because the portrait hasn't decoded yet.
  const outfit=p.outfit??canvas?.outfit??0;
  if(!pose&&!outfit&&!sheets.has(id))return false;
  const img=warm(id);
  if(!img?.naturalWidth){
   if(!pose&&img&&canvas&&!img.complete){
    const retry=()=>{
     if(pending.get(canvas)!==retry||canvas.outfit!=null&&canvas.outfit!==outfit)return;
     c.clearRect(0,0,canvas.width,canvas.height);paint(c,p,x,y,z,face,t,pose)
    };
    pending.set(canvas,retry);img.addEventListener?.('load',retry,{once:true})
   }
   return false
  }
  const key=pose?sample(p,id,t):0,a=pose&&p.attack;
  const scale=z*(f.size||1),s=[0,.59,.54,.55,.515,.56,.53,.535,.55][id];
  c.save();c.translate(x,y);c.scale((face||1)*(a?.dir==='back'||p.throwAnim?.dir==='back'?-1:1)*scale,scale);
  c.save();
  const stamp=k=>{
   if(outfit)c.drawImage(tint(img,id,k,outfit),-120*s,-186*s,288*s,192*s);
   else c.drawImage(img,k%6*288,Math.floor(k/6)*192,288,192,-120*s,-186*s,288*s,192*s)
  };
  // Follow the transfer of weight from the back foot through impact and
  // settle back under the hips. Sample match ticks, never wall-clock time.
  if(!quiet.matches&&a&&p.ground&&!a.ward&&!a.counter&&a.kind!=='grab'){
   const at=a.t-a.start,heavy=a.kind==='heavy'||a.holdMax;
   const q=at<0?Math.max(0,a.t/a.start):Math.min(1,at/Math.max(1,a.end-a.start));
   const ease=q*q*(3-2*q);
   const step=at<0?-Math.sin(q*Math.PI)*2.6:(heavy?5:2.5)*(1-ease)*Math.min(1,(at+1)/3);
   c.translate(step,0)
  }
  // Only the nearly registered breathing drawings dissolve. Running and
  // weapon poses stay crisp, including when the simulation stops on impact.
  if(pose&&!key&&!a&&!quiet.matches){
   const breath=Math.max(0,Math.min(1,.5-Math.cos((t+id*9)*.071)*1.15));
   if(breath<1)stamp(0);
   if(breath){c.globalAlpha*=breath;stamp(1)}
  }else stamp(key);
  if(a&&key===15)glint(c,a,id,outfit?wardrobe.dye(outfit,f.color):f.color);
  c.restore();
  c.restore();return true
 }
 // Drop references only after a fight. Never evict a sheet mid-frame
 // (including team battles), or disturb outstanding portrait loads.
 paint.keepTeam=players=>{
  const team=new Set((players||[]).map(p=>p?.f?.banner).filter(Boolean));
  for(const id of sheets.keys())if(!team.has(id))sheets.delete(id);
  for(const code of tiles.keys())if(!team.has(Math.floor(code/(8*24))))tiles.delete(code)
 };
 paint.warm=warm;
 return paint
}
