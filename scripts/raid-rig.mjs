// Joints are registered in source pixels. The first four values clip one
// illustration and the last two pin its socket to a point on the parent bone.
export function createRaidRig(K){
 const parts=[
  [[0,0,427,419,202,217],[460,0,316,421,619,226],[803,0,451,418,843,192],
   [104,419,254,362,248,525],[508,428,204,358,630,466],[905,419,231,363,1012,509],
   [43,788,244,448,191,829],[355,791,899,463,891,973]],
  [[61,0,332,414,211,316],[471,0,319,417,631,277],[836,0,418,409,1047,177],
   [78,421,280,387,284,485],[477,420,334,351,524,467],[812,420,442,368,895,516],
   [0,835,408,416,345,1057],[410,786,428,468,625,823],[869,828,362,391,1052,1016]],
  [[0,0,393,410,327,209],[393,0,465,401,627,281],[860,0,394,417,929,211],
   [68,410,327,410,244,519],[421,410,400,432,624,616],[889,420,365,414,944,471],
   [0,895,370,303,321,947],[343,846,566,408,624,875],[913,842,341,412,1082,1074]],
  [[0,0,401,465,375,228],[402,0,436,410,622,356],[845,0,409,465,875,228],
   [12,466,397,345,129,510],[452,413,336,385,622,596],[832,465,400,326,905,507],
   [0,889,440,283,37,989],[472,799,291,455,621,825],[812,891,442,213,839,989]]
 ];
 const {sin,cos,PI,atan2}=Math;
 const sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>(x=sat(x),x*x*(3-2*x));
 const mix=(a,b,t)=>a+(b-a)*t;
 function paint(c,img,form,b,time,fall,fx,sub=0){
  const a=b.attack,type=a?.type,side=b.face||1;
  const age=a?.age?a.age+sub:0,wind=a?sat(1-(a.t-(a.t?sub:0))/a.total):0;
  const u=age?sat(age/a.len):0;
  const tempo=b.phase===3?1.35:b.phase===2?1.13:1;
  const beat=time*tempo;
  const dead=fall!=null?smooth(fall/40):0;
  const stagger=b.stagger?smooth(b.stagger/12):0;
  const hurt=Math.max(dead,stagger,(b.flash||0)*.045);
  const roar=b.roarAt==null?0:sin(PI*sat((time-b.roarAt)/75));
  const release=age?smooth(age/Math.min(8,a.len)):0;
  const draw=smooth(wind)*(1-release);
  const cast=release*(1-smooth((u-.63)/.37));
  const recoil=b.recover?smooth(b.recover/18)*smooth((56-b.recover+sub)/12)*.57:0;
  const slam=type==='descent'||type==='vault';
  const dive=slam?sin(PI*sat(age/(type==='descent'?32:34))):0;
  const landing=slam?sin(PI*sat((age-29)/14)):0;
  const wave=age?sin(PI*u)*sin(PI*u*5):0;
  function part(n,x,y,r,k,flip=1){
   const [sx,sy,w,h,px,py]=parts[form][n];
   c.save();c.translate(x,y);c.rotate(r);if(flip<0)c.scale(-1,1);
   c.drawImage(img,sx,sy,w,h,(sx-px)*k,(sy-py)*k,w*k,h*k);c.restore()
  }
  function spark(id,x,y,size,angle,alpha=1){
   if(fx&&alpha>.02)fx.stamp(c,id,x,y,size,size,angle,Math.min(1,alpha))
  }
  function orbit(x,y,r,angle,tint,teeth){
   c.save();c.translate(x,y);c.rotate(angle);c.lineWidth=1.4;c.strokeStyle=tint;
   c.beginPath();c.arc(0,0,r,0,2*PI);c.moveTo(r*.85,0);c.arc(0,0,r*.85,0,PI*2);c.stroke();
   c.beginPath();
   for(let j=0;j<teeth;j++){
    const t=2*PI*j/teeth,dx=cos(t),dy=sin(t),l=j%3?1.06:1.24;
    c.moveTo(dx*r*.86,dy*r*.86);c.lineTo(dx*r*l,dy*r*l)
   }
   c.stroke();c.restore()
  }
  // Angles are measured independently for the upper arm and the wrist.
  function limb(up,low,x,y,upper,lower,base,end,d,k,h){
   part(up,x,y,upper-base,k);
   const ex=x+d*cos(upper),ey=y+d*sin(upper);
   part(low,ex,ey,lower-end,k);
   return [ex+h*cos(lower),ey+h*sin(lower)]
  }
  if(form===0){
   // Two-link chains for the planted legs and the hands on the same haft.
   function bend(x,y,tx,ty,reach,sign){
    const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy)||1;
    const height=sign*Math.sqrt(Math.max(0,reach*reach-d*d*.25));
    return [(x+tx)/2-height*dy/d,(y+ty)/2+height*dx/d]
   }
   const chop=type==='cleave',dash=type==='charge';
   const settle=!a&&b.axeAt!=null?1-smooth((time-b.axeAt)/12):0;
   const step=beat*(dash?.35:.17),moving=dash?cast:!a?sat(Math.abs(b.stride||0)/3):0;
   const run=sin(step)*moving;
   const lift=draw*(chop?1:dash?.12:.77);
   const swing=chop?smooth(age/21):cast+settle;
   const crouch=draw*(dash?28:12)+hurt*46+landing*21+recoil*20;
   const hx=13*draw-20*swing-14*dive,hy=-109+crouch+sin(beat*.087)*3+Math.abs(run)*7-9*dive;
   for(const d of [1,-1]){
    const x=hx+23*d,y=hy+5,ax=d*(55+run*40)+dive*24*d,ay=-30-Math.max(0,cos(step)*d)*moving*38-dive*(d>0?45:19);
    const [kx,ky]=bend(x,y,ax,ay,53,1);
    part(5,x,y,atan2(ky-y,kx-x)-1.37,Math.max(.25,Math.hypot(kx-x,ky-y)/223));
    part(6,kx,ky,atan2(ay-ky,ax-kx)-1.49,Math.max(.206,Math.hypot(ax-kx,ay-ky)/272))
   }
   const tilt=.19*lift-.35*swing-.26*hurt-.21*moving+.12*roar;
   const cx=hx+48*sin(tilt)-6,cy=hy-52*cos(tilt);
   part(2,cx+21,cy,.16+sin(.13*beat)*.12-.45*moving-.44*swing,.37);
   part(1,hx,hy,tilt,.41);
   part(0,cx-23,cy-25+hurt*22,tilt*.66+sin(beat*.09)*.056+roar*.36+.27*lift-.19*hurt,.294);
   const axe=(chop||settle)&&K.raidAxe(settle?24:age);
   const angle=axe?mix(-.14,axe.angle,settle||smooth(wind)):
    -.12+lift*1.35-.26*swing+.22*dive-.31*hurt+.05*sin(beat*.11);
   const gx=axe?mix(cx-28,-axe.grip,settle||smooth(wind)):cx-28+31*lift-20*swing-16*moving;
   const gy=axe?mix(cy+64,axe.y,settle||smooth(wind)):cy+64-98*lift-26*swing-24*dive;
   const grasp=d=>{
    const x=cx+d*38,y=cy+d*6,tx=gx+d*31*cos(angle),ty=gy+d*31*sin(angle);
    const [ex,ey]=bend(x,y,tx,ty,49,d);
    part(3,x,y,atan2(ey-y,ex-x)-1.93,Math.max(.232,Math.hypot(ex-x,ey-y)/228));
    part(4,ex,ey,atan2(ty-ey,tx-ex)-1.71,Math.max(.206,Math.hypot(tx-ex,ty-ey)/247))
   };
   grasp(-1);part(7,gx,gy,angle,.295);grasp(1);
   spark(0,gx-109*cos(angle),gy-109*sin(angle),75+28*draw,angle,.75*draw);
   if(landing||cast)spark(28,hx-65,-8,159,0,.72*Math.max(landing,cast*(1-u)));
   return
  }
  const float=sin(beat*.079),sway=sin(beat*.047);
  if(form===1){
   const x=8*sway+17*draw-21*cast,y=-151+float*8-15*draw+46*hurt+13*recoil;
   const lean=.18*draw-.23*cast-.28*hurt+.05*sway;
   const nx=x+sin(lean)*57,ny=y-59;
   orbit(nx,ny-11,75+19*draw,beat*.012,'#ffce8277',24);
   part(2,nx,ny-10,-beat*.017-1.6*wind,.43);
   part(5,nx-4,ny-16,.16+sin(beat*.1)*.15-.33*cast,.354);
   for(const d of [-1,1])part(6,x+23*d,y+35,d*(.16+sin(.096*beat+d)*.29+draw*.43),.36,-d);
   part(7,x,y-.5,-.13*sway+.2*cast,.337);
   part(1,x,y,lean,.299,-1);
   for(const d of [-1,1])for(let row=0;row<2;row++){
    const lag=row*5+(d===1?4:0);
    const throwArm=sin(PI*sat((age-lag)/25))+wave*.46;
    const reach=sin(beat*.083+row*2+d)*.17;
    const upper=.22+row*.61+reach-.92*draw-throwArm*.5+hurt*.83;
    const lower=-.79+row*.73+.24*cos(beat*.113+lag)-.58*draw+.73*throwArm+hurt;
    c.save();c.scale(d,1);
    const [px,py]=limb(3,4,d*nx+23,ny+14+row*22,upper,lower,2.10,.91,49,.155,54);
    if(!row||draw+cast>0)part(8,px,py-13,beat*.033+d*row,.052+.089*draw+.047*Math.abs(throwArm));
    spark(22,px,py,95,-beat*.028,.69*cast);
    c.restore()
   }
   part(0,nx,ny,lean*.62+.12*roar+.06*float,.254);
   return
  }
  if(form===2){
   const gaze=type==='gaze';
   const x=gaze?-16:9*sway+12*draw-24*cast-24*dive;
   const y=gaze?-198:-181+float*7+18*draw+24*landing-14*cast+56*hurt;
   for(const d of [-1,1]){
    const flap=sin(.095*beat+d*.38);
    part(d===1?2:0,x+39*d,y-37,d*(flap*.29-.37*draw+.49*cast+.87*dive+hurt*.58),.426);
    part(6,x+32*d,y+47,d*(.14+.24*flap-.4*dive),.312,-d)
   }
   part(7,x,y+40,sway*.12-.23*dive,.334);
   part(4,x,y,draw*.12-cast*.18-.33*dive,.368);
   for(const d of [-1,1]){
    const lag=sin(beat*.081+d*1.23);
    c.save();c.scale(d,1);
    const [px,py]=limb(3,5,x*d+48,y-26,.71+.22*lag-.58*draw+.46*cast-.84*dive,1.1+.27*lag+.47*draw-1.12*cast+wave*.32,2.02,1.05,71,.242,65);
    if(draw+cast>.01)part(8,px,py,beat*.086,.20*draw+.13*cast);
    c.restore()
   }
   part(1,x,y-56+19*hurt,.08*sway+.18*draw-.29*dive,.306);
   spark(1,x,y-78,54+68*draw,-time*.05,.83*draw);
   return
  }
  // Noxia faces the camera. Keep the white and dark halves in world order.
  const well=type==='singularity',sever=type==='sever',rush=type==='charge';
  const after=b.fracture?smooth((b.fracture-sub)/20):0;
  const spread=cast+roar+after,fold=draw+(well?.55*cast:0);
  const cut=sever?draw:0;
  const cx=sway*6+side*(21*cast-15*draw+23*dive);
  const cy=-201+float*6+26*hurt+dead*51+19*recoil-17*draw+20*landing;
  const lean=.047*sway+side*(.13*cast-.15*draw+.31*dive+.19*(rush?cast:0));
  c.translate(cx,cy);c.rotate(lean);
  // Primary and lower wings each have an independent shoulder and wingbeat.
  for(const d of [-1,1]){
   const flap=sin(beat*.087+d*.52);
   const wide=.17*flap+.16*sin(beat*.132+d*.83)+.68*dive+.63*hurt;
   const thrust=sin(PI*sat((age-(d+1)*3)/22));
   const root=d===1?2:0;
   part(root,d*25,-10,d*(-.48+.18*cos(beat*.076+d)+.42*fold+.38*thrust+hurt),.302);
   part(root,d*32,-45+7*flap,d*(wide+.32*fold-.38*spread+.43*thrust+.57*cut),.456);
  }
  const nx=-lean*18,ny=-51+hurt*16;
  orbit(nx,ny-51,63+8*roar,beat*.013,'#f8bf65c7',36);
  orbit(nx,ny-51,49+6*fold,-beat*.019,'#ffe4a998',15);
  part(7,0,48,-lean*1.48+.13*sin(beat*.074),.32);
  // Each pair has its own attack envelope, elbow angle and wrist target.
  function pair(row){
   for(const d of [-1,1]){
    c.save();c.scale(d,1);
    const delay=row*4+(d===1?4:0),phase=beat*.079+d*.69+row*1.87;
    const ripple=sin(PI*sat((age-delay)/24));
    const chant=sin(phase*1.33+u*PI*4);
    const gather=smooth((wind-delay*.012)/.84)*(1-release);
    const reach=cast*(.51+.39*chant)+ripple*.55;
    let up=-.84+row*.545+sin(phase)*.137-.36*gather+.72*reach;
    let low=-1.08+row*.53+cos(phase*.91)*.196-.76*gather+.48*reach;
    if(well){
     const suck=gather+cast;
     up=mix(up,.91-row*.43+chant*.19,suck);
     low=mix(low,-2.43+row*.81+chant*.28,suck)
    }else if(sever||after){
     const slash=sever?release:after;
     const sign=row<2?1:-1;
     up+=sign*(1.18*gather-.46*slash);
     low+=sign*(2.13*gather-.48*slash)
    }else if(type==='permafrost'||type==='wildfire'){
     const rise=sin(PI*sat((age-delay)/31));
     up+=.77*gather-.95*rise;
     low+=1.31*gather-1.24*rise
    }else if(type==='plasma'||type==='solar'||type==='sigils'){
     const period=type==='plasma'?35:30;
     const volley=sin(PI*sat(((age+period-delay)%period)/18))*cast;
     up-=.54*volley+.26*gather;
     low+=1.28*volley-.56*gather
    }else if(type==='sixWings'||type==='cleave'){
     up-=.38*gather+side*d*reach*.78;
     low-=.41*gather+side*d*reach*.94
    }
    up=mix(up,1.23+row*.08,hurt);low=mix(low,1.7+row*.13,hurt);
    const k=row===3?.22:.249;
    const [px,py]=limb(d<0?3:5,d<0?6:8,31+5*sin(row),-32+row*19,up,low,.55,0,303*k,k,266*k);
    if(fold+cast>.05){
     const id=well?3:type==='plasma'?1:type==='permafrost'?2:type==='wildfire'?0:d>0?15:13;
     spark(id,px,py,32+24*reach+20*gather,phase,.93*(fold+cast))
    }
    c.restore()
   }
  }
  pair(0);pair(3);
  part(4,0,0,0,.364);
  part(1,nx,ny,.078*sin(beat*.056)+.13*side*draw-.25*hurt,.321);
  pair(1);pair(2);
  const core=14+6*fold+4*spread;
  orbit(0,0,core,beat*.032,'#ffefae8f',12);
  spark(30,0,0,78+67*draw,beat*.07,.79*Math.max(roar,release*(1-u)));
  if(sever||type==='sixWings')spark(26,0,-3,280+125*release,side*(wind-.6)*1.6,.87*(cut+release))
 }
 return {paint}
}
