// Each row consists of six independently painted poses. The sheets share a
// registration point at (120,186), between the feet, not the weapon bounds.
export function travellerPlayer(root){
 const sheets=new Map(),pending=new WeakMap();
 const quiet=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
 if(typeof pageFrames!=='undefined')pageFrames.wake.add(()=>{
  for(const [id,img] of sheets)if(img.complete&&!img.naturalWidth)sheets.delete(id)
 });
 // Art slots 9/10 share the renderer, but never activate banner combat rules.
 const idFor=f=>f?.coast?8+f.coast:f?.banner;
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
  const heavy=id===2||id===6||id===10,period=heavy?4:3;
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
  if(p.glide&&!p.stun)return p.insignia?.flap?21:20;
  if(a){
   const at=a.t-a.start,end=a.start+a.active;
   const wind=a.t/Math.max(1,a.start),release=at/Math.max(1,a.active);
   const lag=(a.t-end)/Math.max(1,a.end-end);
   const sequence=(load,hit,rest)=>at<0?pick(wind,load):release<1?pick(release,hit):pick(lag,rest);
   if(a.landed)return 23;
   if(id===9&&a.spinDash){
    if(at<0)return pick(wind,[12,2,3]);
    if(release<1)return pick((at%4)/4,[15,16,16,13]);
    return pick(lag,[16,3,2,17,0])
   }
   if(id===10&&a.kind==='special'&&a.dir==='side')
    return sequence([12,4,13,14],[15,16,16],[16,2,13,17,0]);
   if(id===10&&a.projectile)return sequence([12,13,14],[15,15,16],[16,13,17,0]);
   if(a.dir==='dash'){
    if(id===2)return sequence([7,13,21],[21,22,23],[23,3,2,0]);
    if(id===4||id===7)return sequence([8,2,18],[19,15,16],[20,22,23,0]);
    if(id===6)return sequence([8,4],[4,4,16],[4,2,0]);
    if(id===5||id===8)return sequence([7,14],[15,16,17,13,14,15],[16,17,0]);
    return sequence([7,8,3],[9,15,16],[16,2,17,0])
   }
   if(a.motion==='mirror')return sequence([20,13],[16,15],[14,17,0]);
   if(a.motion==='breaker'||a.motion==='needle')return sequence([4,2,13],[21,15],[16,17,0]);
   if(a.motion==='rally'||a.motion==='standard')return sequence([14,21],[15,16],[23,17,0]);
   if(a.motion==='burst')return sequence([13,14],[15],[16,17,0]);
   if(a.sighting&&!a.spawned)return 15;
   if(a.volley)return sequence([18,14,15],[16],[20,19,17,0]);
   if(a.fuseShot||a.cloud)return sequence([12,13,14],[15],[16,16,17,0]);
   if(a.mound)return sequence([2,14,21],[22,23,16],[2,17,0]);
   if(a.origin)return sequence([2,13],[9,15,16],[16,17,2,0]);
   if(id===4&&a.royalFan)return sequence([13,14,19],[15],[16,17,0]);
   if(id===2&&a.holdMax&&a.released)return sequence([13,14,14],[15,16],[16,23,17,0]);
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
 const tips=[null,[67,-48],[45,-14],[85,-52],[50,-71],[70,-59],[65,-70],[47,-69],[48,-78],[75,-60],[78,-44]];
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
 // Secondary motion follows the weapon and shoulder. Each chain is evaluated
 // from the match tick, so a hit stop freezes the hand and the trailing edge.
 const lean=[0,.14,.29,.115,.23,.18,.095,.075,.116,.125,.165];
 function act(c,p,id,t,key){
  const {sin,cos,PI}=Math,a=p.attack;
  const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
  const at=a?a.t-a.start:0;
  const hold=a?.holdMax&&!a.released?ease((a.held||0)/12):0;
  const prep=a?Math.max(hold,ease(a.t/Math.max(1,a.start)))*(1-ease((at+2)/5)):0;
  const follow=a?1-ease((at-a.active)/Math.max(1,a.end-a.start-a.active)):0;
  const beat=a?.repeatEvery&&at>=0&&at<a.active?sin(PI*at*2/a.repeatEvery):0;
  const reach=a?ease((at+2)/4)*follow:0;
  const stride=p.ground&&!a?Math.min(1,Math.abs(p.vx||0)/5):0;
  const air=p.ground===false&&!p.ledge?1:0,fall=Math.tanh((p.vy||0)*.13);
  const phase=t*(id===2||id===6||id===10?.14:.23),breath=sin(t*.086+id);
  const heavy=id===2||id===6||id===10,cast=reach*(1+.31*beat)-prep*.78;
  const raise=key===21,drop=key===22||a?.talon||a?.motion==='stake';
  const hurt=Math.min(1,(p.stun||0)/9);
  let pitch=lean[id]*cast+.024*breath+.052*stride+.064*air*fall-.23*hurt;
  let lift=0,slide=0;
  if(id===1){slide=cast*4;pitch+=drop?.36:raise?-.17:0}
  if(id===2){pitch+=a?.landed?.18*follow:0;lift=hold*4}
  if(id===3){slide=cast*6;pitch+=a?.motion==='needle'?-.31*reach:.045*beat}
  if(id===4){pitch+=p.glide?.49:drop?.53*reach:air?-.16:0;lift=p.glide?-5+4*sin(phase):0}
  if(id===5){pitch+=a?.mound?.32*reach:0;slide=sin(phase)*reach*5}
  if(id===6){pitch+=p.guard?.13:a?.motion==='breaker'?-.34*reach:0;slide=3*reach}
  if(id===7){pitch+=a?.sighting?Math.atan2(a.boltVy||0,a.boltSpeed)*.72:a?.volley?-.35*reach:0;slide=-4*reach}
  if(id===8){lift=-4-3*breath-7*prep;pitch+=.045*sin(phase)}
  if(id===9){
   slide=cast*5+beat*3;lift=raise?-4*reach:stride*1.5;
   pitch+=drop?.21*reach:raise?-.14*reach:beat*.088
  }
  if(id===10){
   slide=cast*4;lift=3*prep+2*reach;
   pitch+=p.guard?-.075:drop?.18*reach:raise?-.12*reach:-.05*prep
  }
  c.translate(slide,lift+stride*2.3*sin(phase*2)+3*prep+hurt*3);
  c.translate(0,-32);c.rotate(pitch);c.translate(0,32);
  c.scale(1+.017*prep,1-(heavy?.055:.035)*prep+.012*breath);
  if(typeof gameUI!=='undefined'&&gameUI.prefs.Particles===false)return;
  const wind=cast*.35+stride*.24+air*.22;
  if(id===9){
   // Twin scarf tails lag behind the neck as the body lowers.
   const low=key===3||key===18||key===23;
   const y=low?-34:key===2||stride||key===16?-47:-68;
   for(let i=0;i<2;i++){
    const lag=sin(phase*.85-i),tip=sin(phase*.85-i-1.6);
    const x=-53-15*stride-16*reach-6*i;
    c.beginPath();c.moveTo(1,y);
    c.bezierCurveTo(-22,y-9+lag*7,-35,y+14-20*wind,x,y+11+tip*12-24*wind+i*5);
    c.quadraticCurveTo(x+10,y+13+tip*7-16*wind,1,y+5);
    c.fillStyle=i?'#aa134e':'#ff398d';c.fill()
   }
  }
  if(id===10&&(p.guard||a?.counter||prep>.12)){
   // Rotating rays behind the guard. Radius follows the sword lift.
   const r=29+prep*8;
   c.save();c.translate(-6,-48);c.rotate(phase*.16);
   c.strokeStyle='#ffe6a9';c.globalAlpha*=.64;c.lineWidth=1;
   c.beginPath();c.arc(0,0,r,0,PI*2);c.stroke();
   for(let j=0;j<12;j++){
    c.rotate(PI/6);c.beginPath();c.moveTo(-1.6,r);c.lineTo(0,r+(j%3?4:11));c.lineTo(1.6,r);
    c.fillStyle=j%3?'#8de8fb':'#fff4c2';c.fill()
   }
   c.restore()
  }
  // Two ribbons with different mass, or six independently swinging pinions.
  if(id===1||id===5||id===8){
   const flag=id===5;
   for(let i=0;i<2;i++){
    let x=0,y=-58+i*6;
    c.beginPath();c.moveTo(x,y);
    for(let j=0;j<6;j++){
     const theta=.39-.19*i-wind+.32*sin(phase*.71-j*.75+i)+.08*j;
     x-=(flag?13:9)*cos(theta);y+=(flag?13:9)*sin(theta);
     c.lineTo(x,y)
    }
    c.lineTo(x+15,y-6);
    c.quadraticCurveTo(x*.45,-56+wind*24+7*sin(phase),0,-65+i*6);
    c.fillStyle=flag?i?'#871f37':'#c63447':id===1?i?'#254785':'#74b5ef':i?'#225982':'#f4e4cb';
    c.fill();c.lineWidth=.85;c.strokeStyle=flag?'#f3bf62':'#b6edff';c.stroke()
   }
  }
  if(id===4){
   const flap=sin(phase*.94),open=p.glide||raise?1:air?.72:.24+.56*prep;
   for(let j=0;j<7;j++){
    const theta=-.64+j*.19+open*(.72+.54*flap)+.16*sin(phase-.34*j)-reach*.53;
    const length=28+(36+2*j)*open;
    c.save();c.translate(-7,-49);c.rotate(theta);
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-length*.59,-20,-length,-4);
    c.quadraticCurveTo(-length*.6,-5,-length*.54,3);c.lineTo(-length*.3,0);c.lineTo(0,6);
    c.fillStyle=j%2?'#171625':'#332941';c.fill();c.strokeStyle=j===6?'#fbd681':'#7c6a89';c.lineWidth=.9;c.stroke();
    c.restore()
   }
  }
  if(id===6&&(p.guard||a?.reserve||a?.spinDash||a?.dir==='dash')){
   c.save();c.translate(19+9*reach,-37);c.rotate(.27*cast);
   c.beginPath();c.moveTo(0,-39);c.lineTo(20,-28);c.quadraticCurveTo(25,19,0,36);
   c.quadraticCurveTo(-13,17,-9,-28);c.closePath();c.fillStyle='#263a59';c.fill();c.strokeStyle='#f0dcb7';c.lineWidth=2;c.stroke();
   c.beginPath();c.moveTo(2,-32);c.lineTo(15,-24);c.lineTo(3,23);c.lineTo(-5,-25);c.closePath();
   c.fillStyle='#50627f';c.fill();c.strokeStyle='#be9856';c.lineWidth=1;c.stroke();
   c.beginPath();c.moveTo(4,-19);c.lineTo(10,-9);c.lineTo(3,8);c.lineTo(-2,-9);c.closePath();
   c.fillStyle='#e8d3a6';c.fill();c.restore()
  }
  if(id===2){
   for(let i=0;i<6;i++){
    const r=(t*1.4+i*9)%54;
    c.fillStyle=i%2?'#ffbb55':'#ff522f';c.fillRect(-12-r*.53+sin(i+t*.088)*8,-25-r,1.2+i%2,2+4*prep)
   }
  }
 }
 function paint(c,p,x,y,z,face,t,pose){
  const f=p.f||p,id=idFor(f),canvas=c.canvas;
  if(canvas)pending.delete(canvas);
  if(!id)return false;
  // The normal roster grid uses the existing portrait sheet. Do not start
  // downloads for the whole set just because the portrait hasn't decoded yet.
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
  const scale=z*(f.size||1),s=[0,.59,.54,.55,.515,.56,.53,.535,.55,.535,.55][id];
  c.save();c.translate(x,y);c.scale((face||1)*(a?.dir==='back'||p.throwAnim?.dir==='back'?-1:1)*scale,scale);
  c.save();
  const stamp=k=>{
   if(outfit)c.drawImage(tint(img,id,k,outfit),-120*s,-186*s,288*s,192*s);
   else c.drawImage(img,k%6*288,Math.floor(k/6)*192,288,192,-120*s,-186*s,288*s,192*s)
  };
  if(pose&&!quiet.matches&&c.rotate&&c.quadraticCurveTo){
   if(id===3&&a?.origin){
    c.save();c.globalAlpha*=.39;
    c.translate((a.origin.x-x)*(face||1)/scale,(a.origin.y-y)/scale);stamp(13);c.restore()
   }
   if(id===9&&a?.spinDash&&a.t>=a.start&&a.t<a.start+a.active&&
      (typeof gameUI==='undefined'||gameUI.prefs.Particles!==false)){
    c.save();c.globalAlpha*=.23;c.translate(-23,-2);stamp(9);c.restore()
   }
   act(c,p,id,t,key)
   if(id>=9&&key===16)c.scale(1.11,1.12);
  }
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
  if(a&&(id===9||id===10)&&!quiet.matches&&a.t>=a.start&&a.t<a.start+a.active&&
     !a.ward&&!a.counter&&a.kind!=='grab'&&(typeof gameUI==='undefined'||gameUI.prefs.Particles!==false)){
   const u=((a.t-a.start)%(a.repeatEvery||a.active))/Math.max(1,(a.repeatEvery||a.active)-1);
   const blade=id===9?'#ff509e':'#8ceaff';
   c.save();c.translate(10,-44);
   c.rotate((key===21?-1.34:key===22?.91:0)+(u-.5)*(id===9?1.45:1.06));
   c.globalAlpha*=.84-.45*u;
   c.beginPath();c.moveTo(40,-38);c.quadraticCurveTo(84,-13,57,34);
   c.quadraticCurveTo(75,-11,40,-38);c.fillStyle=blade;c.fill();
   c.beginPath();c.moveTo(40,-38);c.quadraticCurveTo(84,-13,57,34);
   c.lineWidth=1.25;c.strokeStyle='#fff8db';c.stroke();c.restore()
  }
  if(a&&key===15)glint(c,a,id,outfit?wardrobe.dye(outfit,f.color):f.color);
  c.restore();
  c.restore();return true
 }
 // Drop references only after a fight. Never evict a sheet mid-frame
 // (including team battles), or disturb outstanding portrait loads.
 paint.keepTeam=players=>{
  const team=new Set((players||[]).map(p=>idFor(p?.f)).filter(Boolean));
  for(const id of sheets.keys())if(!team.has(id))sheets.delete(id);
  for(const code of tiles.keys())if(!team.has(Math.floor(code/(8*24))))tiles.delete(code)
 };
 // A single half-resolution strip for the ten travellers. Never load a
 // 24-pose battle sheet for every passer-by in a room.
 let town,tintCanvas;
 paint.town=(c,f,x,y,z,face,phase,outfit,refresh)=>{
  const id=idFor(f);
  if(!id||typeof Image!=='function')return false;
  if(!town||town.complete&&!town.naturalWidth&&town.failedAt&&Date.now()-town.failedAt>30000){
   town=new Image();town.decoding='async';town.crossOrigin='anonymous';
   town.onerror=()=>{town.failedAt=Date.now()};
   town.src=root+'town-walk.webp'
  }
  if(!town.naturalWidth){
   if(!town.complete)town.addEventListener('load',refresh,{once:true});
   return false
  }
  const k=phase==null?0:1+Math.floor(phase/(id===2||id===6||id===10?5:4))%6;
  const scale=z*(f.size||1)*1.1;
  const stamp=ctx=>ctx.drawImage(town,k*144,(id-1)*96,144,96,0,0,144,96);
  c.save();c.translate(x,y);c.scale(face*scale,scale);c.translate(-60,-93);
  if(!outfit)stamp(c);
  else{
   if(!tintCanvas){
    tintCanvas=document.createElement('canvas');tintCanvas.width=144;tintCanvas.height=96
   }
   const ctx=tintCanvas.getContext('2d');
   ctx.save();ctx.clearRect(0,0,144,96);stamp(ctx);
   ctx.fillStyle=wardrobe.dye(outfit,'#909090');ctx.globalAlpha=.67;
   ctx.globalCompositeOperation='color';ctx.fillRect(0,0,144,96);
   ctx.globalCompositeOperation=outfit===7?'multiply':'screen';
   ctx.globalAlpha=outfit===6?.44:outfit===7?.65:.17;ctx.fillRect(0,0,144,96);
   ctx.globalAlpha=1;ctx.globalCompositeOperation='destination-in';stamp(ctx);ctx.restore();
   c.drawImage(tintCanvas,0,0)
  }
  c.restore();return true
 };
 paint.idFor=idFor;
 paint.warm=warm;
 return paint
}
