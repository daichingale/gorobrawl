// Only one fallback is visible while the atlas decodes. Discard its pixels
// once the real sky is ready, even if the user never leaves the room.
function discardFallback(){
 for(const canvas of sceneryCache.values())if(canvas)canvas.width=0;
 sceneryCache.clear()
}
function releaseRealm(){
 discardFallback();
 if(realm.cache){realm.cache.sky.width=realm.cache.mist.width=0;realm.cache=null}
 // Keep only the last successfully loaded atlas for a quick rematch.
 // Never keep unused banks, failed images or canvases in the menu.
 const warm=realm.images?.[realm.bank];
 realm.images=[];
 if(warm?.naturalWidth){
  realm.images[realm.bank]=warm;
  clearTimeout(realm.expire);
  realm.expire=setTimeout(()=>{realm.images=null;realm.expire=0},20000)
 }
}
// Both atlases have four full-bleed quadrants. Inset sampling prevents colour bleed.
function warmRealm(id){
 if(typeof Image==='undefined'||!(id>=0))return;
 const bank=id>=9?3:id>>2;
 if(realm.expire){clearTimeout(realm.expire);realm.expire=0}
 realm.bank=bank;
 if(!realm.images)realm.images=[];
 if(!realm.images[bank]){
  const image=new Image();image.decoding='async';image.src=bank===2?'/skies/sakura.webp':bank===3?'/skies/cities.webp':'/arena/realm-'+bank+'.webp';realm.images[bank]=image
 }
 return realm.images[bank]
}
function realm(c,id,t){
 const img=warmRealm(id),bank=realm.bank;if(!img?.naturalWidth)return false;
 if(sceneryCache.size)discardFallback();
 // Only the currently displayed realm is retained. The sky tint and atlas
 // crop never change during a match, unlike the rain and embers.
 let cache=realm.cache;
 if(!cache||cache.id!==id){
  const w=img.naturalWidth/(bank>=2?1:2),h=img.naturalHeight/(bank===2?1:2);
  const col=bank>=2?0:id%2,row=bank===3?id-9:(id>>1)%2;
  const sky=cache?.sky||document.createElement('canvas');
  sky.width=960;sky.height=540;
  const bg=sky.getContext('2d');
  if(!bg||bg===c)return false;
  bg.drawImage(img,col*w+3,row*h+3,w-6,h-6,0,0,960,540);
  const tone=bg.createLinearGradient(0,0,0,540);
  tone.addColorStop(0,'#070c2433');tone.addColorStop(.26,'#070c2419');tone.addColorStop(.67,'#070d24a6');tone.addColorStop(1,'#060918c7');
  bg.fillStyle=tone;bg.fillRect(0,0,960,540);
  const tint=['#9fcdfd','#ff8640','#86ffdf','#ffc779','#c0faff','#c896ff','#ffe0a2','#ff6173','#ffb2d0','#ff995c','#64eeff'][id];
  if(id===3){
   // The ring is tied to the original solar disc in the cached 960×540 sky.
   const x=365,y=182;
   const corona=bg.createRadialGradient(x,y,51,x,y,390);
   corona.addColorStop(0,'#ffda86');corona.addColorStop(.02,'#ff983199');corona.addColorStop(.20,'#59203869');corona.addColorStop(1,'#130f25a1');
   bg.fillStyle=corona;bg.fillRect(0,0,960,540);
   bg.save();bg.translate(x,y);
   bg.globalCompositeOperation='lighter';
   for(let i=0;i<240;i++){
    const len=56+14*Math.sin(i*31)**4+23*Math.cos(i*.1)**12;
    bg.beginPath();bg.moveTo(-1,52);bg.lineTo(0,len);bg.lineTo(1,52);
    bg.fillStyle='#ffbe6c39';bg.fill();bg.rotate(Math.PI/120)
   }
   bg.globalCompositeOperation='source-over';
   const shade=bg.createRadialGradient(-10,-9,3,0,0,53);
   shade.addColorStop(0,'#090b18');shade.addColorStop(.91,'#200e21');shade.addColorStop(1,'#702622');
   bg.beginPath();bg.arc(0,0,53,0,Math.PI*2);bg.fillStyle=shade;bg.fill();
   bg.strokeStyle='#fff4b7';bg.lineWidth=2;bg.stroke();bg.restore()
  }
  const mist=cache?.mist||document.createElement('canvas');
  mist.width=580;mist.height=128;
  const fog=mist.getContext('2d');if(!fog)return false;
  fog.translate(290,64);fog.scale(1,.22);
  const g=fog.createRadialGradient(0,0,0,0,0,290);g.addColorStop(0,tint+'1b');g.addColorStop(1,tint+'00');
  fog.fillStyle=g;fog.fillRect(-290,-290,580,580);
  cache=realm.cache={sky,mist,tint,id}
 }
 const {sky,mist,tint}=cache;
 // Only the far plane drifts. Keep ledges, hitboxes and camera perfectly still.
 const reduced=realm.reduced??=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};
 if(reduced.matches)t=0;
 c.save();
 const phase=t*.005+id*1.9;
 const dx=-6+5*Math.sin(phase),dy=-4+2*Math.cos(phase*.67);
 c.drawImage(sky,dx,dy,972,548);
 const mod=(x,n)=>(x%n+n)%n;
 const sin=Math.sin;
 if(id>=9){
  // Animate only the corona, suspended fragments and broken rail contacts.
  c.translate(dx,dy);c.scale(972/960,548/540);
  c.globalCompositeOperation='lighter';
  const bay=id===9,x=bay?524:797,y=bay?78:87;
  const glow=c.createRadialGradient(x,y,bay?42:78,x,y,bay?122:164);
  glow.addColorStop(0,'#ff925105');glow.addColorStop(.13,bay?'#ff932c74':'#ff326f44');glow.addColorStop(1,'#ff446600');
  c.globalAlpha=.48+.24*sin(phase*4);c.fillStyle=glow;c.fillRect(x-172,y-172,344,344);
  const cycle=(t%210)/210;
  const px=bay?116:562,py=bay?117:241;
  c.fillStyle=bay?'#ffab57':'#a8eaff';
  for(let i=0;i<14;i++){
   const life=mod(cycle+i*.618,1);
   c.globalAlpha=.74*sin(life*Math.PI)**2;
   c.fillRect(px+sin(i*7.2)*18*life,py+life*life*70,1.4,1.6+life*2.4)
  }
  c.restore();return true
 }
 c.globalCompositeOperation='lighter';
 // Soft moving light across the sky, using the existing cached fog texture.
 c.save();
 c.globalAlpha=.5+.4*sin(phase*1.7);
 c.translate(480+235*sin(phase*.61),id===1?165:86);
 c.rotate(id%2?.21:-.21);c.scale(1.5,2.4);
 c.drawImage(mist,-290,-64);c.restore();
 // Keep the sand and low haze still, without streaks across the fighters.
 if(id===3){
  c.globalAlpha=.32+.14*sin(phase*4);
  c.drawImage(mist,dx+365*972/960-150,dy+182*548/540-50,300,100);
  c.restore();return true
 }
 if(id===4){
  const g=c.createLinearGradient(0,-112,0,0);g.addColorStop(0,'#39fabc00');g.addColorStop(1,'#57ffb522');
  for(let j=0;j<60;j++){
   const x=370+j*10,y=80+33*sin(j*.09+t*.013)+21*sin(j*.17-t*.012);
   c.save();c.translate(x,y);c.fillStyle=g;c.fillRect(0,-112,10,112);c.restore()
  }
 }
 if(id===8){
  for(let j=0;j<28;j++){
   const a=t*.022+j,px=mod(j*163,940)+10+12*sin(a),py=mod(j*j*17+t*(.38+j%4*.08),560)-10;
   c.fillStyle='#ffa6cd';c.globalAlpha=.25+.25*sin(a*.6);
   c.save();c.translate(px,py);c.rotate(a);c.beginPath();c.ellipse(0,0,3,1.4,0,0,Math.PI*2);c.fill();c.restore()
  }
  c.restore();return true
 }
 const wet=id===0||id===7;
 c.fillStyle=tint;
 for(let i=0;i<(wet?94:54);i++){
  const z=.45+(i%7)*.14;
  let x=mod(i*163,1000)-20;
  let y=mod(i*i*17+t*z*(wet?8.7:id===4?1.2:-.69),570)-15;
  c.globalAlpha=(.28+.16*sin(t*.034+i))*z;
  if(wet){
   // The rain uses vertical butt-ended strokes. Draw the identical bounds
   // directly, without constructing and stroking 94 separate paths.
   c.fillRect(x-z*.5,y,z,16*z)
  }else{
   x+=sin(t*.017+i)*23;y+=14*sin(i+t*.027);
   if(id===5){c.save();c.translate(x,y);c.rotate(i+t*.018);c.fillRect(-z,-4*z,z*2,z*8);c.restore()}
   else{c.beginPath();c.arc(x,y,z*(id===4?2:1.55),0,Math.PI*2);c.fill()}
  }
 }
 c.restore();return true
}
function ornament(c,p,s){
 if(!p.main)return;
 const x=p.x,y=p.y,w=p.w;
 c.save();c.translate(x+w/2,y+21);
 const glow=c.createLinearGradient(0,-20,0,33);glow.addColorStop(0,s.trim+'44');glow.addColorStop(1,'#020710fa');
 c.fillStyle=glow;c.fillRect(12-w/2,-18,w-24,41);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  for(let j=0;j<3;j++){
   const k=w/2-34-j*16;
   path(c,[[k,-14],[k+11,-14],[k-5,18],[k-15,22]],s.trim+'69','#121726',1)
  }
  line(c,6,0,w/2-85,0,s.trim+'77',1);c.restore()
 }
 const n={castle:4,ash:3,grove:7,dunes:10,frost:6,vault:8}[s.theme]||6;
 circle(c,0,0,22,'#111528','#b89b69',2);
 for(let j=0;j<n;j++){c.rotate(Math.PI*2/n);path(c,[[0,-19],[4,-7],[0,-3],[-4,-7]],s.trim,'#b2966a',1)}
 circle(c,0,0,3,'#fff1c9');c.restore()
}
export function addRealms(h){
 const start='function backdrop(c,s,frame,cover=false){',end="line(c,x,y,x+w,y,s.trim,p.main?4:2.7);";
 if(!h.includes(start)||!h.includes(end))throw Error('landscape hook');
 return h.replace(start,()=>[discardFallback,releaseRealm,warmRealm,realm,ornament,start].join('\n')+'if(realm(c,s.realmId??STAGES.findIndex(v=>v.theme===s.theme),frame))return;')
  .replace('sceneryCache.set(s.name||s.theme,cache)','discardFallback();sceneryCache.set(s.name||s.theme,cache)')
  .replace(end,end+'ornament(c,p,s);')
}
