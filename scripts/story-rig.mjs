// Socket coordinates are in the 1254px master drawings. Each clip is
// [left, top, right, bottom, rootX, rootY, optional endX, endY].
// All six puppets use the simulation clock, even on a replay or hit stop.
export function createStoryRig(){
 const keys=['knight','beast','abyss','queen','bird','seraph'].map(k=>'story-'+k);
 const atlas=[
  [[30,0,394,383,202,340],[416,13,831,386,804,122],[879,0,1210,406,1087,378,1047,46],
   [121,415,300,812,248,455,203,781],[544,412,696,800,632,453,628,725],[943,408,1148,820,1046,749],
   [126,838,333,1252,205,872,259,1221],[499,827,731,1251,598,865,554,1225],[808,822,1248,1254,1207,863]],
  [[0,12,415,404,367,199],[419,0,821,412,576,244],[835,3,1254,405,988,243],
   [0,452,578,796,273,618],[590,421,805,812,651,462,720,760],[901,420,1254,815,995,461,1090,746],
   [61,830,333,1254,271,870,147,1190],[453,837,777,1254,589,879,584,1214],[851,821,1230,1253,1024,1212]],
  [[0,0,494,417,305,219],null,[824,0,1246,416,1046,346,1067,38],
   [55,418,353,820,311,462,208,784],[502,418,729,820,640,443,644,779],[897,421,1197,789,1047,479],
   [55,822,339,1254,150,866,174,1220],[465,822,789,1254,518,865,576,1203],[843,821,1246,1254,1038,876]],
  [[0,0,455,375,369,240],null,[909,0,1168,372,1057,326,1032,46],
   [133,383,302,763,253,431,207,725],[531,383,751,763,585,419,692,647],[981,379,1116,762,1047,715],
   [0,768,417,1254,257,790],[431,768,731,1254,695,804],[732,765,1254,1254,1226,793]],
  [[35,0,428,419,269,392],null,[508,39,1167,412,854,193],
   [17,427,413,821,111,471],[417,415,835,821,804,784],[1001,414,1150,818,1061,800],
   [0,839,421,1254,394,876],[427,955,843,1146,818,1044],[953,827,1191,1254,1008,865]],
  [[0,0,417,410,210,203],[522,74,745,302,630,190],[843,0,1247,410,1046,380,1045,86],
   [0,411,412,821,356,715],[414,411,836,819,806,792],[970,413,1132,820,1057,794],
   [0,823,414,1254,218,838],[480,821,719,1254,636,851,595,1216],[932,825,1173,1254,1027,853,1050,1112]]
 ];
 const {PI,cos,sin,atan2,hypot}=Math;
 const sat=v=>Math.min(1,Math.max(0,v)),ease=v=>(v=sat(v),v*v*(3-2*v));
 const mix=(a,b,f)=>a+(b-a)*f;
 function paint(c,sheets,b,t,ghost=false,local=false){
  const form=(b.loom?3:0)+(b.style==='knight'?0:b.style==='beast'?1:2);
  const img=sheets[keys[form]];
  if(!img?.complete||!img.naturalWidth)return false;
  const clips=atlas[form],scale=img.naturalWidth/1254;
  function part(n,x,y,r,k,flip=1){
   const [l,h,R,B,px,py]=clips[n];
   c.save();c.translate(x,y);c.rotate(r);c.scale(k*flip,k);
   c.drawImage(img,l*scale,h*scale,(R-l)*scale,(B-h)*scale,l-px,h-py,R-l,B-h);
   c.restore()
  }
  function bone(n,x,y,X,Y,width=1){
   const p=clips[n],dx=p[6]-p[4],dy=p[7]-p[5];
   part(n,x,y,atan2(Y-y,X-x)-atan2(dy,dx),hypot(X-x,Y-y)/hypot(dx,dy),width)
  }
  // Solve the elbow/knee on the perpendicular bisector. Limit joint
  // compression when a foot is tucked or the fist crosses the chest.
  function pair(i,j,x,y,X,Y,length,bend){
   const u=X-x,v=Y-y,d=hypot(u,v)||1;
   const h=bend*Math.sqrt(Math.max(0,length*length-d*d*.25))/d;
   const mx=x+u*.5-v*h,my=y+v*.5+u*h;
   const width=form===1?1.52:form===2?1.33:1;
   bone(i,x,y,mx,my,width);bone(j,mx,my,X,Y,width)
  }
  const a=b.attack,post=!a&&b.follow,type=a?.cast||a?.type||post?.type;
  const age=a?.age||0,u=post?1:age?sat(age/a.len):0,back=post?ease(post.left/post.duration):1;
  const charge=a?ease(1-a.t/a.total):post?1:0;
  const snap=post?1:ease(age/(type==='slash'?14:type==='palm'?15:7));
  const wind=charge*(1-snap),strike=snap*back,drive=strike*(1-.72*ease((u-.62)/.38));
  const lift=sin(PI*u),settle=post?sin(PI*back):0,beat=sin(t*.069);
  const hurt=Math.max(b.collapse||0,ease((b.stagger||0)/12),sat((b.flash||0)*.074));
  const gait=(b.gaitWeight||0)*(1-charge)*(1-hurt),step=(b.walk||0)*.103;
  const rush=type==='rush',leap=type==='dive'||type==='pounce',high=type==='fall'||type==='torrent'||type==='verdict';
  const airborne=leap?lift:rush?drive:0;
  const entry=b.reveal?sin(PI*b.reveal):0;
  c.save();
  if(local)c.scale(-1,1);
  else{c.translate(b.x,b.y);c.scale(b.face||1,1)}
  if(b.inv%6>2)c.globalAlpha*=.54;
  if(form===0||form===3){
   const queen=form===3,cut=type==='slash',stab=type==='lance'||type==='thread',up=type==='rise';
   const sewing=type==='stitch'?sin(u*PI*6)*lift:0;
   const shear=type==='shears'?ease((u-.45)/.48)*back:0;
   const pitch=.045+.04*beat-.24*wind+.29*drive+.33*airborne+.41*hurt+.11*gait+.11*sewing;
   const hip=11*drive-9*wind+3*sewing-6*hurt;
   const y=-74+8*wind+23*hurt+6*settle-2*beat-3*gait*Math.abs(sin(step))+9*entry;
   const nx=hip+45*sin(pitch),ny=y-45*cos(pitch);
   const hem=sin(t*.095-.8)*.11+.48*airborne+.22*gait+.18*drive;
   // Cloth trails a shoulder turn. The supporting foot stays at y=0.
   part(8,nx-8,ny+6,-.26+hem,.223);
   if(!queen){
    for(let j=-1;j<=1;j+=2){
     const x=j*(14+15*drive+sin(step)*22*gait+16*airborne);
     const foot=-2-16*gait*Math.max(0,j*cos(step))-airborne*(j<0?28:13);
     pair(6,7,hip+j*5,y,x,foot,38,-1)
    }
    part(8,hip-6,y+1,-.12+hem,.159);
    part(1,nx-3,ny-11,-.33+hem+.09*sin(t*.1),.173)
   }else part(6,hip,y-5,.033*beat+.09*airborne,(5-y)/447);
   const offX=nx+12+25*wind-38*drive+32*shear,offY=ny+42-24*wind-22*shear;
   if(queen)part(7,nx+7,ny+11,-.45+hem,.155);
   pair(3,4,nx+9,ny+9,offX,offY,23,1);
   bone(2,hip,y+2,nx,ny-2);
   part(0,nx,ny,-pitch*.51+.12*wind+.16*hurt,queen?.117:.077);
   let wx=24+hip+beat*3,wy=ny+51,blade=.88+.07*beat;
   let aim=high?-1.5:stab?0:up?-.02-1.96*u:queen?-.6-.72*sewing+.92*shear:airborne?-.24:.25;
   let tx=nx+39,ty=ny+29+13*sewing;
   if(cut){
    aim=-1.95+ease(u)*2.34;
    tx=29*cos(aim);ty=-56+40*sin(aim)
   }else if(up){tx=25+25*cos(aim);ty=-53+38*sin(aim)}
   else if(stab){tx=nx+40;ty=-49}
   else if(high){tx=nx+16;ty=ny-34}
   else if(type==='returnBlade'){aim=-.53-PI*2*ease(u);tx=nx+41-35*u;ty=ny+21-20*lift}
   else if(type==='wheel'){aim=.16-.94*lift;tx=nx+46;ty=ny+39-26*lift}
   else if(queen){tx=nx+38-19*sewing;ty=ny+22-26*sewing+23*shear}
   const raised=cut||high||type==='shears';
   wx+=(nx+(raised?-13:-25)-wx)*wind+(tx-wx)*strike;
   wy+=(ny+(raised?-29:42)-wy)*wind+(ty-wy)*strike;
   blade=mix(blade,raised?-1.95:up?.45:-.89,wind)+strike*(aim-.88-.07*beat);
   if(post&&type==='returnBlade')blade+=2*PI*back;
   const sx=nx-11,sy=ny+12;
   if(queen)part(7,sx,sy,.13+hem+.67*drive,.139);
   part(5,wx,wy,blade+PI/2,queen?.204:.30);
   pair(3,4,sx,sy,wx,wy,26,1);
   if(queen){
    c.strokeStyle='#ff7979cf';c.lineWidth=1.4;c.beginPath();c.moveTo(offX,offY);
    c.bezierCurveTo(-88,ny-48+beat*14,95,-12+23*sewing,wx,wy);c.stroke()
   }
  }else if(form===1){
   const claw=type==='claw',roar=type==='howl'||type==='ember';
   const bound=type==='bound'?Math.abs(sin(2*PI*u)):airborne;
   const x=13*drive-8*wind,y=-64+14*wind+19*hurt+7*settle+beat*2-13*drive;
   const tilt=.06*beat+.23*wind-.45*drive*(roar?1:.44)+.17*bound*cos(u*PI*2);
   const shoulder=x+32,sy=y+31*sin(tilt);
   part(8,x-50,y+4,-1.15+.35*sin(t*.085)+.62*drive,.228);
   for(let j=-1;j<=1;j+=2){
    const stride=sin(step)*gait*j;
    pair(6,7,x-36+j*9,y+10,-45+j*13+stride*29,-6-16*Math.max(0,j*cos(step))*gait-18*bound,31,-1);
    if(j===-1)pair(4,5,shoulder,sy,39-stride*20+bound*38,-10-35*bound,32,1)
   }
   part(3,x,y,tilt,.24);
   part(0,shoulder+17,sy-27,tilt+.15*sin(t*.11),.227);
   for(let j=-1;j<=1;j++){
    const bite=claw?Math.max(0,sin((age-j*3)*PI/5.5))*drive:0;
    const nod=sin(t*.103+j*1.8),height=j===0?-50:j<0?-7:-29;
    const neck=shoulder+14+(j<0?31:j>0?-13:15)+17*bite+10*drive+5*nod;
    part(j?2:1,neck,sy+height+4*nod-16*drive*(roar?1:.25),tilt+nod*.115+.24*bite-.34*drive*(roar?1:0),j?.167:.201)
   }
   const rake=claw?Math.max(0,sin((age%11)*PI/10))*back:0;
   const pawX=30+27*sin(step)*gait+58*rake+36*bound;
   const pawY=-5-25*wind-41*rake-21*bound-28*drive*(roar?1:0)-13*gait*Math.max(0,-cos(step));
   pair(4,5,shoulder-5,sy+2,pawX,pawY,33,1)
  }else if(form===2){
   const palm=type==='palm',voidCast=type==='void',press=palm?sin(PI*sat(age/36))*back:0;
   const crush=voidCast?ease((u-.55)/.3)*back:0;
   const y=-107+39*hurt+14*wind+13*settle+beat*4,x=13*drive+13*press;
   const nx=x+25+26*press-21*wind,ny=y-113+32*hurt+12*press;
   for(let j=-1;j<=1;j+=2)pair(6,7,x+j*25,y,j*(55+gait*sin(step)*39),-8-23*gait*Math.max(0,j*cos(step)),57,-1);
   for(let j=1;j>=-1;j-=2){
    const near=j<0,cast=near||palm?1:.73,swirl=type==='orbit'?sin(u*PI*4+j)*lift:0;
    const sx=nx+43*j,sy=ny+28;
    let X=nx+j*(96+36*wind)+12*beat+swirl*60-j*82*crush;
    let Y=y+25+22*sin(t*.072+j)-128*wind-82*drive-65*swirl;
    if(palm&&!near){const extend=ease(age/13)*back;X=mix(X,48+116*press,extend);Y=mix(Y,-84,extend)}
    if(high||voidCast||type==='thorn')Y-=95*drive-58*crush;
    if(leap){X+=j*48*lift;Y+=111*(u-.5)*lift}
    if(type==='wheel'){X-=j*32*lift;Y+=j*53*sin(PI*u*2)}
    if(type==='wave')Y+=55*drive;
    if(hurt){X+=20*hurt;Y+=30*hurt}
    pair(3,4,sx,sy,X,Y,76,near?1:-1);
    part(palm&&!near||voidCast||high||type==='thorn'||!a?8:5,X,Y,near?-.16+.15*beat:.13+.11*beat-1.46*press,.213*cast,near?1:-1);
    if(!near){
     bone(2,x,y,nx,ny);
     part(0,nx,ny+4,beat*.055+.18*hurt-.23*wind,.377)
    }
   }
  }else if(form===4){
   const glide=type==='glide'?lift:0;
   const flap=sin(t*.137)+.56*sin(t*.274-.7);
   const beatDown=type==='plume'?sin(PI*u*4)*lift:0;
   const y=-74+13*wind+22*hurt+6*settle-7*beat-11*drive;
   const reach=type==='shuttle'?sin(u*PI):glide;
   const pitch=-.15+.18*beat+.48*reach+.1*wind;
   for(let j=-1;j<=1;j+=2){
    part(8,-7+j*10,y+19,.19+gait*sin(step)*j*.57+1.09*glide+.23*drive,.147)
   }
   part(6,-54,y+6,.17+.43*glide+.11*beat,.229);
   for(let j=0;j<4;j++)part(7,-43,y+6,-.74+.21*j+sin(t*.109-.61*j)*.13+.48*glide,.27+.024*j);
   for(let j=-1;j<=1;j+=2){
    const a=.43-.26*flap+.22*wind-.47*beatDown+.19*j-.44*glide;
    const x=7-j*13,Y=y-1+j*4;
    const ex=x-48*cos(a),ey=Y-48*sin(a);
    part(3,x,Y,a+2.37,.15);
    part(4,ex,ey,a-.56-.42*sin(t*.137-.85)+.29*wind-.5*beatDown,.188);
    if(j<0){
     part(2,0,y,pitch,.23);
     part(0,47,y-12,1.02*reach+.08*drive+.07*beat-.35*wind,.233)
    }
   }
  }else{
   const close=type==='hourglass'?ease((u-.49)/.22)*back:0;
   const wheel=type==='eclipse'?sin(u*PI*2)*lift:0;
   const twirl=type==='spindle'?sin(u*PI*6)*lift:0;
   const y=-146+7*beat+38*hurt+15*wind-12*drive;
   const nx=10*wheel,ny=y-89+27*hurt;
   for(let j=-1;j<=1;j+=2){
    c.save();c.scale(j,1);
    for(let i=2;i>=0;i--){
     const wave=t*.074-.73*i+.23*j;
     const angle=.22-i*.56+.17*sin(wave)+.55*wind-.26*drive+.42*hurt+.52*close+.26*j*wheel;
     const x=-26,Y=ny+23+19*i;
     const ex=x-51*cos(angle)+16*sin(angle),ey=Y-51*sin(angle)-16*cos(angle);
     const sweep=angle-.41+.29*sin(wave-.9)+.22*twirl-.29*drive;
     part(3,x,Y,angle,.191);
     part(4,ex,ey,sweep,.214-i*.012);
     part(5,ex,ey,sweep-.97+.13*sin(wave-1.29),.224-i*.013)
    }
    c.restore()
   }
   part(6,0,y-14,.11*beat+.19*wheel,.356);
   bone(2,0,y,nx,ny);
   for(let j=-1;j<=1;j+=2){
    const X=j*(87-28*wind+23*drive-99*close+11*beat),Y=ny+61-85*wind+42*wheel*j+28*twirl+31*close;
    pair(7,8,nx+j*22,ny+9,X,Y,47,j)
   }
   part(0,nx,ny-14,t*.006+wheel*.49,.267+.021*wind);
   part(1,nx,ny-14,-t*.036+twirl,.059+drive*.085+.036*wind);
   const gemY=ny+22;
   part(1,nx,gemY,t*.044,.09+drive*.044+.012*beat)
  }
  if(b.flash&&!ghost){
   c.globalCompositeOperation='lighter';c.globalAlpha*=sat(b.flash/12);
   c.translate(0,-b.r);c.fillStyle='#ffe7ae';
   for(let j=0;j<6;j++){
    c.rotate(PI/3);c.beginPath();c.moveTo(0,-3);c.lineTo(b.r*(j%2?.57:.94),0);c.lineTo(0,3);c.fill()
   }
  }
  c.restore();return true
 }
 return {keys,paint}
}
