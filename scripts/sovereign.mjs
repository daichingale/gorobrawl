// A private depth buffer for the artwork. No projected coordinate goes back to combat.
export function sovereignArt(){
 const {sin,cos,abs,max,min,PI,sqrt}=Math;
 // Reduce only the offscreen surface on slower devices. Keep the same world units.
 let W=480,H=448,mid=W/2,quality=1,cost=0,samples=0;
 function allocate(){
  W=Math.round(480*quality);H=Math.round(448*quality);mid=W/2;
  canvas.width=W;canvas.height=H;
  context=canvas.getContext('2d');img=context.createImageData(W,H);
  pixels=new Uint32Array(img.data.buffer);depth=new Float32Array(W*H)
 }
 let floor=H-22;
 let canvas,context,img,pixels,depth,zoom,yaw,light,cache;
 const steel=0x526383,gold=0xd29243,black=0x212236,bone=0xead6aa,red=0x912134,violet=0x624382;
 const fire=-0xff8732,star=-0xfff1a1,eye=-0xd997ff;
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
 const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 function unit(v){const f=1/(sqrt(dot(v,v))||1);return [v[0]*f,v[1]*f,v[2]*f]}
 const rings=Array.from({length:17},(_,n)=>Array.from({length:n},(_,i)=>[cos(i*2*PI/n),sin(i*2*PI/n)]));
 const buffers=Array.from({length:2},()=>Array.from({length:16},()=>new Float64Array(6)));
 function vertex(out,x,y,z,dx,dy,dz,col){
  const X=x*yaw[0]-z*yaw[1],Z=z*yaw[0]+x*yaw[1],k=zoom*1000/(1000-Z);
  const nx=dx*yaw[0]-dz*yaw[1],ny=dy,nz=dz*yaw[0]+dx*yaw[1];
  const l=max(0,.49*nx+.78*ny+.39*nz),rim=max(0,1-abs(nz))**3;
  let exponent=max(0,.31*nx+.47*ny+.826*nz);
  exponent*=exponent;exponent*=exponent;exponent*=exponent;
  const spec=exponent*exponent*exponent*190;
  let glint=max(0,-.81*nx+.57*ny+.14*nz);glint*=glint;glint*=glint;glint*=glint;
  const shade=col<0?1:.28+.85*l,base=abs(col),hi=col<0?0:spec+glint*88;
  out[0]=mid+X*k;out[1]=floor-y*k;out[2]=Z;out[3]=
   min(255,(base>>16)*shade+hi+rim*45+light);out[4]=
   min(255,((base>>8)&255)*shade+hi+rim*65+light*.85);out[5]=
   min(255,(base&255)*shade+hi+rim*112+glint*66+light*.62);
 }
 function triangle(a,b,c){
  const ax=a[0],ay=a[1],bx=b[0]-ax,by=b[1]-ay,cx=c[0]-ax,cy=c[1]-ay;
  const d=bx*cy-by*cx;if(abs(d)<.04)return;
  const left=max(0,Math.ceil(min(ax,b[0],c[0]))),right=min(W-1,max(ax,b[0],c[0]));
  const low=max(0,Math.ceil(min(ay,b[1],c[1]))),high=min(H-1,max(ay,b[1],c[1]));
  const du=cy/d,dv=-by/d;
  for(let y=low;y<=high;y++){
   let u=(left-ax)*du-(y-ay)*cx/d,v=(left-ax)*dv+(y-ay)*bx/d;
   for(let x=left,i=y*W+x;x<=right;x++,i++,u+=du,v+=dv){
    if(u<-.0001||v<-.0001||u+v>1.0001)continue;
    const w=1-u-v,z=w*a[2]+u*b[2]+v*c[2];
    if(z<depth[i])continue;
    depth[i]=z;
    const r=w*a[3]+u*b[3]+v*c[3],g=w*a[4]+u*b[4]+v*c[4],blue=w*a[5]+u*b[5]+v*c[5];
    pixels[i]=0xff000000|((blue|0)<<16)|((g|0)<<8)|(r|0)
   }
  }
 }
 // Sweep rings along a joint chain. Radii belong to each joint.
 function tube(col,points,N=8,flat=1){
  let basis,prev;
  for(let i=0;i<points.length;i++){
   const [x,y,z,r]=points[i],next=points[min(i+1,points.length-1)],last=points[max(0,i-1)];
   const delta=diff(next,last),axis=unit(dot(delta,delta)?delta:diff(points[points.length-1],points[0]));
   if(!basis)basis=abs(axis[2])>.9?[0,1,0]:[0,0,1];
   const side=unit(cross(axis,basis));basis=cross(side,axis);
   const slope=(last[3]-next[3])/(sqrt(dot(delta,delta))||1);
   const ring=buffers[i%2],directions=rings[N],l=1/sqrt(1+slope*slope);
   for(let j=0;j<N;j++){
    const h=directions[j][0],v=directions[j][1]*flat;
    const dx=h*side[0]+v*basis[0],dy=h*side[1]+v*basis[1],dz=h*side[2]+v*basis[2];
    const sc=flat===1?l:1/sqrt(h*h+v*v+slope*slope);
    vertex(ring[j],x+r*dx,y+r*dy,z+r*dz,(dx+axis[0]*slope)*sc,(dy+axis[1]*slope)*sc,(dz+axis[2]*slope)*sc,col)
   }
   if(prev)for(let j=0;j<N;j++){
    const k=(j+1)%N;
    if(last[3]>.01)triangle(prev[j],prev[k],ring[j]);
    if(r>.01)triangle(ring[j],prev[k],ring[k])
   }
   prev=ring
  }
 }
 function rod(col,a,b,r,end=r,n=8){
  const chain=[[...a,0],[...a,r],[...b,end]];
  if(end)chain.push([...b,0]);
  tube(col,chain,n)
 }
 function oval(col,x,y,z,w,h=w,d=w){
  tube(col,[[x,y-h,z,0],[x,y-h*.74,z,w*.7],[x,y,z,w],[x,y+h*.74,z,w*.7],[x,y+h,z,0]],10,d/w)
 }
 const smooth=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
 function pose(b,t,w,u,step){
  const type=b.attack?.type||b.follow?.type;
  const settle=b.follow&&!b.attack?smooth(b.follow.left/b.follow.duration):0;
  const strike=b.attack?.age>0?1:0;
  const release=strike*(1-smooth(u*4)),wind=smooth(w)+release;
  const leap=type==='pounce'||type==='dive',dive=type==='dive';
  const flight=leap?strike*sin(PI*u):0;
  const land=leap?(strike*smooth((u-.78)/.22)+settle):0;
  const rush=type==='rush'?strike*(.65*sin(PI*u)+.35*smooth(u*4))+settle*.35:0;
  const cast=type==='wave'||type==='wheel';
  const burst=cast?strike*smooth(u*8)*(1-smooth(u*2.7)):0;
  const wave=cast?wind:0;
  const recoil=b.flash?sin(b.flash*PI/8):0;
  const stagger=b.stagger?min(1,b.stagger/12):0;
  const intro=b.reveal||0;
  const gait=(b.walk||0)*.074;
  return {type,flight,dive,land,rush,burst,wave,wind,strike,settle,recoil,stagger,intro,gait}
 }
 function knight(t,w,u,f,step,b){
  const {type,flight,land,rush,wave,burst,wind,strike,settle,recoil,stagger,gait}=pose(b,t,w,u,step);
  const kneel=max(b.collapse||0,smooth(b.reveal||0));
  const slash=type==='slash',sway=sin(t*.066),walk=sin(gait)*step;
  const sweep=slash?(strike?smooth(u):settle):0;
  const raise=slash?wind:0;
  const plunge=type==='dive'?strike*smooth((u-.3)*2.1)*(1-smooth((u-.66)*3)):0;
  const lean=rush*13+land*9+7*sweep-6*raise-4*recoil+8*stagger+11*kneel;
  const x=lean,y=64+1.6*sway-7*wind-16*stagger-abs(walk)*3-15*land-7*rush+6*flight-19*kneel;
  yaw=[cos(.68+.28*raise-.45*sweep+.07*walk-.26*rush),sin(.68+.28*raise-.45*sweep+.07*walk-.26*rush)];
  for(let i=-3;i<=3;i++){
   const l=sin(i+t*.091)*4+24*flight+13*rush+8*raise;
   tube(i%2?0x711534:red,[[x-7,y+17,i*4,5],[-18,58,i*6,7],[-28-l,33,i*7,8],[-42-l-step*16,7+abs(i)*5+l,i*9,3],[-54-l-step*22,3+abs(i)*6+l,i*10,0]],6)
  }
  for(const k of [-1,1]){
   const dx=13*k+walk*15*k+7*k*rush+6*k*sweep,dy=max(0,k*cos(gait))*step*10+flight*(k>0?29:11);
   const knee=[dx+4+9*kneel,24+dy-kneel*(k>0?10:16),k*10],ankle=[dx-4,5+dy,k*13];
   rod(black,[0,48-14*kneel,k*7],knee,9,6);rod(steel,knee,ankle,7,4);
   oval(gold,knee[0]+3,knee[1],knee[2],6,7,6);oval(black,dx,4+dy,k*13,12,5,6);
   for(let j=0;j<4;j++)rod(j===0?gold:steel,[x*.4,52-j*4-14*kneel,8*k],[x*.25-2,46-j*5-14*kneel,(11+j*1.5)*k],10,11)
  }
  tube(steel,[[0,41-14*kneel,0,11],[x*.5,55-18*kneel,0,10],[x,y+5,0,17],[x,y+15,0,14],[x,y+20,0,6]],14,1.35);
  for(let j=0;j<4;j++)oval(j===0?gold:black,x*.6,48+j*3-15*kneel,0,12+j*.38,3.1,16);
  for(const k of [-1,1]){
   rod(gold,[x+17,y,0],[x+9,y+12,17*k],1.8,3);
   const far=k===-1;
   const shoulder=[x,y+12,k*21];
   // Keep the edge in the gameplay plane even while the torso twists.
   const slashAngle=strike?1.95-2.34*sweep:.72+1.23*raise-1.11*sweep;
   const angle=slash?slashAngle:.72+.66*wave-1.04*flight-.9*plunge-.63*rush-1.04*land-.55*burst-.6*stagger-1.05*kneel;
   const z=15;
   const projected=(sx,sy)=>[(sx*(1-z/1000)+z*yaw[1])/yaw[0],sy,z];
   const brace=slash?raise+sweep:0;
   const grip=projected(18-11*brace+13*cos(angle)+rush*7,53+13*sin(angle)-11*land-11*stagger-12*kneel);
   const hand=far?[x+11+17*wave+21*burst+10*brace,y-14+38*wave+9*burst+17*raise,-18+24*brace]:grip;
   const elbow=[(shoulder[0]+hand[0])*.5-5,(shoulder[1]+hand[1])*.5-9+12*raise,k*25];
   rod(black,shoulder,elbow,7);rod(steel,elbow,hand,6,5);oval(black,...hand,6);
   for(let j=0;j<3;j++)oval(j===1?gold:steel,x,y+9+j*4,k*21,14-j,6,13-j);
   tube(gold,[[x,y+15,k*24,5],[x-4,y+22,k*28,3],[x-9,y+29,k*30,0]]);
   if(!far){
    const point=(r,h=0)=>[hand[0]+(r*cos(angle)-h*sin(angle))*yaw[0],hand[1]+r*sin(angle)+h*cos(angle),hand[2]-(r*cos(angle)-h*sin(angle))*yaw[1]];
    rod(gold,point(-14),point(13),2.4);rod(gold,point(10,-15),point(10,15),3,2);
    tube(bone,[[...point(12),5],[...point(23),8],[...point(86),5],[...point(101),0]],6,.4);
    rod(gold,point(14),point(87),2.9,.3);
    for(let j=0;j<4;j++){
     const mark=point(20+j*8);mark[2]+=4;
     oval(raise||sweep?star:red,...mark,1.7,1.7,1.2)
    }oval(fire,...point(11),3.5)
   }
  }
  oval(fire,x+17,y+4,0,3,6,3);
  const h=y+30-6*kneel;
  tube(black,[[x+6,h-14,0,2],[x+3,h-5,0,10],[x,h+7,0,11],[x,h+13,0,4]],12);
  for(let k of [-1,1]){
   rod(fire,[x+13,h-2,0],[x+7,h+1,9*k],1.6,.7);
   rod(gold,[x+12,h,0],[x+6,h+5,k*11],2.1,1);
   rod(gold,[x+7,h+2,k*8],[x-2,h+20,k*16],3,.1)
  }
  oval(gold,x,h+7,0,11.6,3,12);
  for(let i=0;i<7;i++){
   const a=2*PI*i/7;
   rod(gold,[x+10*cos(a),h+7,10*sin(a)],[x+13*cos(a),h+23+5*cos(a*3),14*sin(a)],3,.1,5)
  }
  rod(gold,[x+12,h+9,0],[x+14,h-12,0],2,.5)
 }
 function beast(t,w,u,f,step,b){
  const {type,flight,dive,land,rush,wind,wave,burst,stagger,gait,recoil,intro}=pose(b,t,w,u,step);
  const fall=b.collapse||0;
  const run=min(1,step+1.2*rush)*(1-flight),breath=sin(t*.104),yawAngle=.37+.08*breath-.22*flight+.19*wave;
  const stretch=flight*(dive?sin(u*PI*2):1);
  const crouch=wind+land;
  yaw=[cos(yawAngle),sin(yawAngle)];
  const h=49+breath*2-14*crouch+9*stretch-16*stagger+6*wave-8*rush-13*intro-22*fall;
  tube(black,[[-42,39,0,11],[-25,43,0,23],[0,h-2,0,20],[24,h+2,0,29],[40,h,0,17],[51,h,0,0]],14);
  const lash=-31*fall+14*sin(t*.082)-26*flight+9*wind-12*rush+10*land;
  tube(red,[[-26,42,0,14],[-65,42+lash*.4,-4,10],[-87,59+lash,-12,7],[-101,86+lash,-5,4],[-120,93+lash,14,0]]);
  for(let j=0;j<11;j++){
   const x=-67+j*10,y=x< -36?48+lash*.5:h+14+7*sin(j*.8);
   rod(j%3?red:gold,[x,y,0],[x-19-10*f,y+20+j*1.6,0],8,0,5);
   rod(fire,[x-5,y+6,2],[x-15,y+17+j,1],2,.1)
  }
  for(const k of [-1,1]){
   for(const front of [-1,1]){
    const phase=gait*1.36+u*PI*4*rush+(front===k?0:PI)+(front===1?.8:0);
    const lift=max(0,sin(phase))*run*11+flight*(front===1?19:7);
    const root=[front*27,front>0?h:39,k*14];
    const toe=[front*(41+18*flight+7*land+4*wind)+11*cos(phase)*run,6+lift+stretch*7,k*23];
    const joint=[root[0]-front*13+cos(phase)*9,22+lift+wind*4,k*24];
    oval(front>0?red:black,...root,18,23,14);
    rod(black,root,joint,14,9);rod(red,joint,toe,10,6);
    oval(steel,...toe,12,8,9);
    for(let j=-1;j<=1;j++)rod(bone,[toe[0]+5,toe[1]+2,toe[2]+5*j],[toe[0]+17-abs(j)*2,toe[1]-5,toe[2]+7*j],3,0)
   }
   for(let i=0;i<5;i++){
    const x=i*9-5;
    rod(i%2?steel:red,[x,h+5,k*19],[x-24,h+30-i*3,k*36],10,0);
    rod(fire,[x,h+9,k*25],[x-13,h+18,k*32],1.9,0)
   }
  }
  const snap=type==='slash'?sin(u*PI):rush;
  const x=41+14*snap-7*wind-6*recoil,y=h+8+13*wave+6*stretch-5*snap+8*intro+land*7-8*fall;
  const open=5+wind*11+burst*16+flight*11+8*snap+sin(PI*intro)*18+8*fall;
  tube(steel,[[x-11,y,0,11],[x+4,y,0,21],[x+18,y-4,0,14],[x+36,y-7,0,9],[x+39,y-8,0,0]],12);
  rod(fire,[x+6,y-9,0],[x+24,y-8-open*.65,0],6,2);
  rod(red,[x+4,y-10,0],[x+33,y-10-open,0],10,5);
  for(const k of [-1,1]){
   tube(bone,[[x+9,y+10,11*k,7],[x-6,y+22,22*k,5],[x-29,y+30,25*k,3],[x-39,y+44,27*k,0]]);
   rod(black,[x+6,y+11,k*13],[x+24,y+1,k*11],6,2);
   rod(star,[x+7,y+5,k*18],[x+22,y,k*12],2.6,.5);
   for(let j=0;j<5;j++){
    const a=x+14+5*j;
    rod(bone,[a,y-10,k*9],[a+1,y-17-(j===3?7:0),k*8],2.6,0);
    rod(bone,[a,y-11-open*(j+1)/5,k*7],[a+1,y-5-open*(j+1)/5,k*7],1.8,0)
   }
  }
 }
 function abyss(t,w,u,f,step,b){
  const {type,flight,land,wind,wave,burst,strike,settle,recoil,stagger,intro}=pose(b,t,w,u,step);
  const storm=type==='torrent'||type==='fall',wheel=type==='wheel';
  const a=.1+.11*sin(t*.038)+.12*f+.16*wave;
  yaw=[cos(a),sin(a)];
  const h=119+4*sin(t*.065)-wind*14+f*6-29*stagger-22*land-38*intro;
  for(let j=-6;j<=6;j++){
   const q=j*(.206-.118*intro)+.055*sin(t*.05+j),d=sin(q),v=cos(q);
   tube(j%2?black:violet,[[0,h,-25,18],[74*d,h+55*v,-24,19],[92*d,h+97*v,-13,11],[143*d,h+128*v+10*sin(t*.07+j),-33,4],[158*d,h+156*v,-9,0]]);
   rod(gold,[86*d,h+87*v,-1],[135*d,h+127*v,4],4,0)
  }
  for(let j=-4;j<=4;j++){
   const sway=11*sin(t*.05+j);
   tube(j%2?violet:black,[[j*5,h-12,0,15],[j*9,70,sway,18],[j*15+sway,21,j*4,12],[j*21+sway,0,3,1]])
  }
  tube(black,[[0,10,0,14],[0,56,0,42],[0,h,0,56],[0,h+27,0,70],[0,h+40,0,24]],16,.72);
  for(const k of [-1,1]){
   for(let j=0;j<6;j++){
    const y=h+22-j*13;
    tube(j===0?gold:bone,[[k*57,y+6,-2,7],[k*46,y+10,26,7],[k*22,y-7,38,4],[k*6,y-8,40,0]])
   }
   for(let j=0;j<3;j++){
    const ripple=sin(t*.044+j*1.6+k),delay=(j*2+(k>0?1:0))*.12;
    const lag=type==='fall'?delay*.36:delay;
    const drop=storm?strike*smooth((u-lag)*6)*(1-smooth((u-lag-.12)*4)):0;
    const swing=(storm?drop:flight+land)+burst*.7;
    const reach=storm?Math.max(wind,strike*(1-smooth((u-lag)*6)))*38:wave*18;
    const curl=wind*.83+drop*.84+stagger*.65+.12*sin(t*.061+j*2);
    const spread=flight+burst;
    const orbit=wheel?sin(u*PI*2+j)*sin(u*PI)*strike:0;
    const shoulder=[k*(59-j*9),h+27-j*24,0];
    const elbow=[k*(103-j*6+wind*10),h+45-j*50+ripple*14-22*swing,8];
    const palm=[k*(127-j*19+ripple*7-25*swing+16*spread-42*intro+19*orbit),max(41,h+82-j*74+reach-swing*(j===2?24:83)+orbit*34-18*stagger-38*intro),30+swing*37];
    rod(black,shoulder,elbow,18,10);rod(violet,elbow,palm,14,9);
    rod(gold,elbow,[elbow[0]+k*15,elbow[1]+32,0],8,0);
    oval(bone,...palm,15,18,11);
    oval(eye,palm[0],palm[1],palm[2]+11,6,9,3);
    for(let i=-2;i<=2;i++){
     const [x,y,z]=palm,d=j? -1:1;
     tube(bone,[[x+i*5,y+7*d,z,4],[x+i*(9-3*curl),y+(25-6*curl)*d,z+10+6*curl,3],[x+i*(10-6*curl)-k*7,y+(38-abs(i)*4-24*curl)*d,z+19+7*curl,0]],6)
    }
   }
  }
  const y=h+47+5*wind-6*recoil;
  oval(violet,0,y,10,40,48,29);
  for(const k of [-1,1]){
   tube(gold,[[k*12,y+9,24,13],[k*33,y+27,21,11],[k*51,y+57,13,6],[k*39,y+87,18,0]]);
   tube(bone,[[k*34,y+18,18,10],[k*30,y-11,29,10],[k*13,y-41,33,1]])
  }
  for(let j=-2;j<=2;j++)rod(gold,[j*11,y+26,26],[j*15,y+87-abs(j)*16,12],7,0,5);
  const lid=(1-.89*smooth(intro))*(1-.93*max(0,cos(t*.039))**90*(1-wind)),iris=15+4*wind;
  oval(black,0,y,36,30,23,8);oval(eye,0,y,43,24,iris*lid,5);
  oval(black,-5*sin(t*.048),y,48,5,iris*lid,3);oval(star,6,y+6*lid,50,3,3*lid,2);
  const gape=4+wind*6+burst*7;
  oval(black,0,y-28,34,19,gape+3,6);
  for(let i=-3;i<=3;i++){
   const offset=abs(i)*1.6;
   rod(bone,[i*5,y-29+gape-offset,41],[i*5+1,y-34+gape-offset,43],2,0,5);
   rod(gold,[i*5,y-29-gape+offset,41],[i*5-1,y-25-gape+offset,43],2,0,5)
  }
  oval(gold,0,h-26,41,14,25,5);oval(eye,0,h-26,46,9,18,4)
 }
 return function draw(c,b,t,portrait,ghost=false){
  const human=b.style==='knight',animal=b.style==='beast',model=human?knight:animal?beast:abyss;
  const a=b.attack,w=a&&!a.age?1-a.t/a.total:0,u=a?.age?a.age/a.len:0;
  const f=sin(u*PI),step=b.gaitWeight??min(1,abs(b.stride||0)/3);
  const key=[b.style,b.attack?.type,Math.floor(t/2),a?.type==='slash'?a.age:0,!!b.flash,portrait].join('/');
  if(!canvas){
   canvas=document.createElement('canvas');allocate()
  }
  if((!ghost&&cache!==key)||!cache){
   if(samples>=18&&quality===1&&cost>13){quality=.77;allocate()}
   const begin=performance.now();
   floor=H-quality*(human?127:animal?37:54);zoom=quality*(human?1.72:animal?1.54:1.15);light=b.flash?min(105,b.flash*15):0;
   pixels.fill(0);depth.fill(-Infinity);
   model(t,w,u,f,step,b);context.putImageData(img,0,0);cache=key;
   if(!portrait){cost=cost*.88+min(40,performance.now()-begin)*.12;samples++}
  }
  const scale=(portrait?human?2:animal?1.83:.94:human?1.07:animal?1.04:1.18)/zoom;
  c.save();c.translate(b.x,b.y);c.scale(b.face*scale,scale);
  c.drawImage(canvas,-mid,-floor);c.restore()
 }
}
