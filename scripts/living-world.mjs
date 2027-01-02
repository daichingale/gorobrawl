// Unchanging geometry stays in landscapeLayer. The sky, terrain trim and
// fighter accents are render-only and never participate in input or snapshots.
export function createLivingWorld(){
 const materials=[0,1,2,3,4,5,1,6,0,4,5,7,2,8,9];
 const files=['/eldias/world/citadel.webp','/eldias/world/ember.webp','/eldias/world/moon.webp',
  '/eldias/world/void.webp','/eldias/world/frost.webp','/eldias/world/neon.webp',
  '/eldias/world/terrain.webp','/eldias/world/wards.webp'];
 // Each scene has its own travellers, distant landmarks and smaller ornaments.
 const scenes=[
  [0,[0,1,2,3,4],[5,6,7,8,9],[10,11,12,13,14]],
  [1,[0,1,2,3,4],[5,6,7,8,9,20],[10,11,12,13,14]],
  [2,[3,2,4,17,18],[8,7,24,22],[20,21,23,17,18]],
  [3,[17,18,15,16,19],[20,21,22,23,24],[19,15,16]],
  [4,[0,1,2,3,4],[5,6,7,8,9],[10,11,12,13,14]],
  [3,[0,1,2,3,4],[5,6,7,8,9],[10,11,12,13,14]],
  [1,[2,0,4,3,1],[8,5,6,7,9],[14,13,10,11,12]],
  [0,[15,16,17,18,19],[20,21,22,23,24],[10,11,14,18]],
  [0,[2,17,0,16,1],[6,7,5,9,8],[13,12,14,11,10]],
  [4,[15,16,17,18,19],[5,8,6,7,9],[20,21,22,23,24]],
  [3,[4,2,3,0,1],[7,5,9,8,6],[12,11,13,10,14]],
  [1,[15,16,17,18,19,23],[24,21,22],[10,13,14,11]],
  [2,[0,1,2,3,4],[5,6,7,8,9],[10,11,12,13,14,15,16,19]],
  [5,[0,2,4,7,5,3,1],[15,16,17,18,19],[5,6,7,8,9]],
  [5,[1,10,11,12,13,14],[16,19,21,17,18],[20,21,22,23,24]]
 ];
 const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const enabled=()=>!quiet?.matches&&(typeof gameUI==='undefined'||gameUI.prefs.Particles!==false);
 let sky,stone,ward;
 function load(current,id){
  if(current?.id===id&&(!current.failed||Date.now()<current.retry))return current;
  if(typeof Image==='undefined')return;
  const img=new Image(),entry={id,img};
  img.decoding='async';img.crossOrigin='anonymous';
  img.onerror=()=>{entry.failed=true;entry.retry=Date.now()+30000};
  img.src=files[id];return entry
 }
 function ready(entry){return entry?.img?.complete&&entry.img.naturalWidth?entry.img:null}
 function stamp(c,img,n,x,y,size,opacity,angle=0,face=1){
  c.save();c.translate(x,y);if(face<0)c.scale(-1,1);if(angle)c.rotate(angle);
  c.globalAlpha*=opacity;
  c.drawImage(img,n%5*100,Math.floor(n/5)*100,100,100,-size/2,-size/2,size,size);
  c.restore()
 }
 const cycle=(set,i)=>set[((i%set.length)+set.length)%set.length];
 function horizon(c,stage,t,seed=0){
  const scene=scenes[stage];
  if(!scene||!enabled())return;
  const [id,actors,land,props]=scene;
  sky=load(sky,id);
  const img=ready(sky);if(!img)return;
  const city=id===5,high=stage===7||stage===8||stage===9||stage===10;
  const offset=seed>>>0;
  // One pass at a time. Change sprites at opposite ends outside the viewport.
  const span=city?484:840,clock=t+span*.22;
  const pass=Math.floor(clock/span),u=clock/span-pass;
  const dir=(offset+pass)%2?-1:1;
  const hero=cycle(actors,pass+offset),x=480+(u-.5)*1200*dir;
  const wave=Math.sin(u*Math.PI*2);
  const y=(high?69:city?134:108)+wave*19+Math.sin(t*.028)*4;
  const size=city?125:high?92:116;
  // Landmarks and ornaments change during a short fade at the end of each phrase.
  const tick=(t+155)/735,index=Math.floor(tick),mix=Math.min(1,(tick-index)*9,(1-tick+index)*9);
  const far=cycle(land,index+(offset>>>4)),east=(offset+index)%2===0;
  const anchor=east?778:182;
  const small=cycle(props,index+(offset>>>9));
  stamp(c,img,far,anchor+12*Math.sin(t*.003),high?144:190+8*Math.sin(t*.01),high?96:132,.44*mix,
    id===0&&far===21?t*.004:0);
  stamp(c,img,hero,x,y,size,.67,city?0:Math.cos(u*6.28)*.075,dir);
  const drifter=city||stage===2||stage===3||id===4;
  if(drifter){
   const v=(t+230)%600/600;
   const ornament=cycle(props,Math.floor((t+230)/600)+(offset>>>9));
   stamp(c,img,ornament,1080-v*1200,high?100:168+8*Math.sin(t*.02),city?54:39,.48,Math.sin(t*.027)*.22,-1)
  }else{
   // Pendulum, with the upper anchor fixed to the scenery.
   const ax=east?58:902,swing=.11*Math.sin(t*.024),px=ax+98*Math.sin(swing);
   c.save();c.globalAlpha*=.47*mix;c.strokeStyle='#af9776';c.lineWidth=1.6;
   c.beginPath();c.moveTo(ax,0);c.lineTo(px,82);c.stroke();c.restore();
   stamp(c,img,small,px+24*Math.sin(swing),104,55,.72*mix,-swing)
  }
 }
 function texture(){
  stone=load(stone,6);return ready(stone)
 }
 // All panel draws are bounded by x..x+w. Slice the end caps and jewel from
 // the centre rails instead of stretching the whole design on wide floors.
 function surface(c,p,s,stage,img){
  const k=materials[stage];
  if(!img||k==null||p.disabled||p.tempOwner!==undefined)return false;
  const {x,y,w,h}=p,unit=(s.width||960)/960;
  const depth=p.main?Math.min(72*unit,w*.16):p.solid?Math.min(20*unit,w*.29):Math.min(27*unit,w*.20);
  const sx=k%2*320,sy=Math.floor(k/2)*84;
  c.save();
  if(p.solid||p.main){
   const tall=p.solid?h:depth*.92,cols=Math.max(1,Math.round(w/(unit*102))),cell=w/cols;
   c.save();
   if(!p.solid){
    c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w-depth*.54,y+tall);
    c.lineTo(x+depth*.54,y+tall);c.closePath();c.clip()
   }
   c.fillStyle='#101329';c.fillRect(x,y,w,tall);
   for(let i=0;i<cols;i++){
    c.drawImage(img,k%5*128+1,421+Math.floor(k/5)*256,126,254,x+i*cell,y,cell,tall)
   }
   const shade=c.createLinearGradient(0,y,0,y+tall);
   shade.addColorStop(0,'#040715bd');shade.addColorStop(.32,'#070d214a');shade.addColorStop(1,'#050913e8');
   c.fillStyle=shade;c.fillRect(x,y,w,tall);c.restore();
   if(p.solid){
    c.strokeStyle=s.trim;c.lineWidth=2.2*unit;c.strokeRect(x+unit,y+unit,w-2*unit,h-2*unit)
   }
  }
  const lip=p.main?depth*.78:depth;
  const top=y-lip*.115;
  if(w<lip*7)c.drawImage(img,sx,sy,320,84,x,top,w,lip);
  else{
   const cap=lip*.83,badge=lip*1.27,rail=(w-badge)*.5-cap;
   const slice=(left,width,dx,dw)=>c.drawImage(img,sx+left,sy,width,84,x+dx,top,dw,lip);
   slice(0,63,0,cap);slice(63,54,cap,rail);
   slice(117,86,cap+rail,badge);
   slice(203,54,cap+rail+badge,rail);slice(257,63,w-cap,cap)
  }
  c.fillStyle='#080919';c.fillRect(x,y-1,w,4*unit);
  c.fillStyle=p.warning?"#ff9258":s.trim;c.fillRect(x,y,w,2*unit);c.restore();return true
 }
 // Colours and wing silhouettes belong to the fighter, independent of player
 // tint. Each cue uses the existing transition timers, including during hit-stop.
 const affinity={
  power:0,bear:0,chain:0,relay:0,anteater:0,crown:0,azure:0,pennant:0,charge:0,oath:0,bulwark:0,grappler:0,automaton:0,seraph:0,parrot:0,
  ranged:1,cinder:1,tiger:1,trilion:1,martial:1,flameform:1,goblin:1,blood:1,
  morph:2,trap:2,wing:2,crane:2,limitblade:2,veilblade:2,relic:2,harvest:2,orbis:2,neonstrike:2,baywarden:4,
  sloth:3,mouse:3,glider:3,weasel:3,rush:3,yew:3,duet:3,dual:3,weaver:3,resonance:3,
  phase:4,threshold:4,cat:4,demon:4,trickdog:4,nightfall:4,command:4,corvid:4
 };
 function accent(c,p,t){
  if(!enabled())return;
  const a=p.attack,age=a?a.t-a.start:0;
  const jump=!p.ground&&!p.stun&&!p.launch&&!p.dodge&&!a&&p.vy< -3&&p.jumps<p.f.airJumps;
  const broken=p.guardDelay>70&&p.stun>0&&p.shield<=0;
  if(!p.guard&&!broken&&!jump&&!p.evadeBoost&&!p.dodge&&!p.parryLock&&!a)return;
  ward=load(ward,7);
  const art=ready(ward);if(!art)return;
  const x=p.x,y=p.y-30,f=p.face||1,k=affinity[p.f.role]??0;
  if(broken){
   const u=(90-p.guardDelay)/20;
   stamp(c,art,21,x+f*21,y-10*u,70+40*u,1-u,u*.38,f)
  }else if(p.guard){
   const n=p.guardAge||0;
   stamp(c,art,k,x+f*26,y,36+Math.max(0,6-n)*3,.74,0,f);
   if(p.blockLag)stamp(c,art,24,x+f*39,y,52,Math.min(.94,p.blockLag*.14),0,f)
  }else if(p.parryLock>47){
   stamp(c,art,20,x,y,96,(p.parryLock-47)/14,t*.03)
  }else if(p.dodge>0){
   stamp(c,art,22,x-f*18,y,40,.7*Math.min(1,p.dodge/9),t*.09,f)
  }else if(jump){
   const u=Math.min(1,(-p.vy-3)/Math.max(1,p.f.airJump-3));
   stamp(c,art,5+k,x,y-9,72+27*u,.73*u,0,f)
  }else if(a?.kind==='heavy'&&age>=-5&&age<5){
   const size=67+(age+5)*4;
   stamp(c,art,10+k,x-f*12,y-5,size,.58*(1-Math.abs(age)/6),0,f)
  }else if(a?.kind==='special'&&age>=-10&&age<2){
   const u=(age+10)/12;
   stamp(c,art,15+k,x,y,46+u*50,.64*Math.sin(Math.PI*u),u*.78,f)
  }else if(p.evadeBoost){
   stamp(c,art,23,x-f*24,y-14,25,.76+.13*Math.sin(t*.13))
  }
 }
 function release(){sky=ward=stone=null}
 return {horizon,texture,surface,accent,release}
}
