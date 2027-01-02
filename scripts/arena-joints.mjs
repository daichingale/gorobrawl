// Stateless animation sampling: replay, remote snapshots and hit-stop use the same clock.
export function sampleRig(p,frame,pose){
 const a=p.attack,r=p.f.role,air=!p.ground;
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const speed=Math.min(1,Math.abs(p.vx||0)/5),stride=frame*(p.f.style==='heavy'?.28:.36);
 const q={x:22,y:-30,angle:0,weight:0,lean:0,lift:0,step:0,kick:0,tuck:0,trail:0,
  run:air||a||p.stun?0:speed,phase:stride,roll:pose?.roll||0};
 const boxer=['martial','grappler','flameform','tiger','bear','resonance'].includes(r);
 const thrust=['chain','morph','trap','dual','rush','azure','pennant','veilblade','neonstrike'].includes(r);
 const axe=['power','harvest','limitblade','blood','cinder','bulwark'].includes(r);
 const cast=['command','duet','phase','ranged','charge','oath','yew','orbis'].includes(r);
 const light=p.f.style==='swift',heavy=p.f.style==='heavy';
 const aim=(x,y,angle,weight=1)=>Object.assign(q,{x,y,angle,weight});
 if(air)q.tuck=.42+.46*smooth((2-(p.vy||0))/10);
 const crouch=crouchLevel(p);
 if(crouch){
  q.crouch=crouch;q.mode=crouchKind(p.f);q.run=q.mode==='walk'?Math.min(.8,speed*2):0;
  const gait=Math.sin(frame*.32)*Math.min(1,Math.abs(p.vx)*.8);
  if(q.mode==='crawl'){
   q.tuck=.6;q.trail=-10*gait;q.kneel=gait;
   aim(14,-57-12*gait,-1.5,crouch)
  }else{
   q.step=6*crouch;q.lean=.15*crouch;aim(27,-34,.02,crouch)
  }
 }else if(p.heldBy!=null||p.stun){
  const recoil=Math.min(1,(p.stun||10)/10);
  q.lean=-.28*recoil;q.tuck=air?.9:0;aim(-9,-22,1.8,recoil)
 }else if(p.hold||p.throwAnim){
  const h=p.hold,dir=h?.throwDir||p.throwAnim?.dir;
  const u=h?.finish?smooth(h.age/h.finish.frames):smooth((h?.throwT||0)/9);
  const fade=h?1:smooth(p.throwAnim.t/12);
  const back=dir==='back'||h?.finish?.style==='wheel';
  const arc=h?.finish?Math.sin(Math.PI*u):0;
  q.step=6*fade;q.lean=(back?-.22:.16)*(h?2*u-1:1)*fade;
  aim(back?34*Math.cos(Math.PI*(h?u:1)):34+(h?.pummel>8?7:0),
   -34-34*arc+(dir==='up'?-29:dir==='down'?22:0)*(h?u:1),0,fade)
  if(h?.finish?.style==='kong'){
   const [dx,dy]=kongArc(h.finish,h.age/h.finish.frames);
   q.step=7+5*arc;
   q.lean=dir==='forward'?.42*u-.23*arc:dir==='back'?-.52*u:dir==='down'?.52*u-.13*arc:-.21*u;
   q.lift=dir==='up'?8*arc-7*u:dir==='down'?7*u:3*arc;
   aim(dx*.78,Math.max(-81,dy-24),dir==='up'?-1.45*u:dir==='down'?1.32*u:0)
  }
 }else if(p.guard||p.dodge){
  q.step=5;q.lift=3;q.lean=p.dodge?-.19:.06;aim(23,-51,-1.18)
 }else if(a){
  const t=a.t-a.start,d=a.airMove||a.dir,n=Math.max(1,a.active),u=smooth(t/n);
  const ready=smooth(a.t/Math.max(1,a.start-2)),fire=smooth((t+2)/3);
  const settle=1-smooth((t-n)/Math.max(1,a.end-a.start-n));
  const pull=ready*(1-fire),hit=fire*settle,sweep=hit*(1-u);
  const up=d==='up',low=d==='down',rear=d==='back',dash=d==='dash';
  const force=a.kind==='heavy',special=a.kind==='special';
  const beat=a.repeatEvery&&t>=0?Math.sin(Math.PI*2*t/a.repeatEvery)*settle:0;
  q.weight=ready*settle;q.trail=(pull-hit*.7)*10;
  q.step=(force?7:dash?9:4)*q.weight;
  q.lean=pose?0:(.10*hit-.065*pull);
  if(a.liftId){
   const tip=liftPoint(a,t),swing=Math.atan2(32-tip.y,tip.x);
   const wind=1-fire;
   q.lean=(tip.x*.003-.13*wind)*q.weight;
   q.trail=-tip.x*.26*hit;q.lift=(32-tip.y)*.09*hit;
   if(r==='martial'||r==='flameform'){
    q.round=hit;q.kick=hit;q.reach=tip.x;q.arcHeight=tip.y;
    aim(14,-46,.25,q.weight);q.lean=-.25*hit
   }else{
    aim(tip.x*.64-13*wind,-33+(32-tip.y)*.65+10*wind,swing+.65*wind,q.weight)
   }
  }else if(a.lowReach){
   // Extend at ankle height, point just below the wrist.
   aim(12+31*fire,-30+13*fire,-.22+.32*fire,q.weight);
   q.step=8*q.weight;q.trail=-9*hit
  }else if(a.roundKick||a.jabStyle==='蹴'){
   const turn=smooth((t+2)/3),follow=smooth(t/n);
   q.round=turn*settle;q.kick=q.round;q.sweep=true;
   q.chamber=pull;q.arcHeight=(a.roundKick?9:16)+13*follow;
   q.reach=32+14*Math.sin(Math.PI*follow);
   q.lean=-.26*q.round+.09*pull;q.step=4*pull;
   aim(14+10*pull,-49+8*follow,-.55,q.weight)
  }else if(a.jab){
   const even=a.jab%2===0;
   q.step=(even?6:4)*hit;q.lean=.13*hit-.09*pull;
   switch(a.jabStyle){
    case '拳':{
     const cross=even&&['martial','flameform','grappler'].includes(r);
     aim(cross?16:14+30*fire,cross?-48:-43+(even?4:-3)*fire,0,q.weight);
     q.crossPunch=cross?hit:0;break
    }
    case '突':aim(8+35*fire,-35+(even?-7:3)*fire,even?-.12:.06,q.weight);break;
    case '昇':aim(21-7*fire,-19-48*fire,1.03-2.51*fire,q.weight);q.lean=-.09*hit;break;
    case '払':aim(9+31*fire,-26-9*fire,.65-1.05*fire,q.weight);break;
    case '爪':aim(18+23*fire,-48+22*(even?1-fire:fire),.76*fire,q.weight);break;
    default:aim(6+33*fire,-55+26*fire,-1.72+2.08*fire,q.weight)
   }
  }else if(pose?.roll!=null){
   aim(23+15*hit,-32-7*hit,.2+.25*beat,q.weight);q.tuck=.8*hit
  }else if(a.series){
   // First a descending cut, then the reverse cut. The finisher follows the launch direction.
   const s=a.series===2?-1:1,finish=a.series===3;
   const end=finish?(a.flight==='lift'?-1.35:a.flight==='spike'?.92:0):s*.82;
   const arc=(finish?-end*.9-.48:-s*1.38)*(1-fire)+end*(fire+u)*.5;
   aim(12+30*fire,-38+19*Math.sin(arc),arc,q.weight);
   q.lean=(finish?.24:.14)*hit-.12*pull;q.step=8*hit;q.cross=s*hit
  }else if(a.holdMax){
   const load=smooth((a.held||0)/a.holdMax),bow=a.boltStyle==='arrow';
   const draw=Math.max(ready,smooth((a.held||0)/10))*settle;
   const pitch=(a.pitch||0)*.55;
   q.step=8*draw;q.lift=4*draw*(1-fire);q.lean=draw*(fire*.29-.12);
   if(bow)aim(36+4*fire,-39+24*pitch,pitch,draw);
   else if(a.palm)aim(10-9*load+33*fire,-34-7*fire,0,draw);
   else aim(-6-7*load+45*fire,-54-8*load+28*fire,-2.1+2.18*fire+.45*u,draw);
   q.load=draw*(1-fire)
  }else if(a.hip){
   q.tuck=1.25*hit;q.lean=-.24*hit;q.lift=a.landed?7*hit:0;
   aim(29,-61+32*u,-1.1+u,q.weight)
  }else if(a.action==='wind'||a.action==='rewind'){
   const theta=(a.action==='wind'?1:-1)*Math.PI*2*smooth(a.t/a.end);
   aim(23+11*Math.cos(theta),-35+12*Math.sin(theta),theta,q.weight);
   q.gear=theta;q.lean=.09*Math.sin(theta)
  }else if(a.action==='nap'){
   q.lift=8*hit;q.lean=-.24*hit;aim(17,-25+2*Math.sin(t*.14),.8,q.weight)
  }else if(a.reel||a.pull||a.mound){
   const reach=a.mound?.5+.5*Math.sin(t*.9):a.pull?1-fire:1-u;
   aim(12+32*reach,-36+9*u,-.45+.83*u,q.weight);q.lean=(reach-.5)*.34*q.weight
  }else if(a.kind==='grab'){
   aim(20-8*pull+22*hit,-36-6*pull+4*hit,0,q.weight);q.lean=.16*hit-.1*pull
  }else if(a.defensive||a.counter){
   const reach=a.ward==='heal'?12:a.ward?6:-6;
   aim(26+reach*hit,-47+3*Math.sin(t*.25),-1.1,q.weight);q.lean=-.09*q.weight;q.step=6*q.weight
  }else if(a.projectile||a.boltStyle||a.action==='charge'){
   const recoil=smooth((t+1)/2)*(1-smooth(t/8));
   aim(31-13*recoil,-40-6*recoil,-.32*recoil-.65*pull,q.weight);
   q.lean=-.14*recoil;q.step=5*q.weight
  }else if(force){
   const prep=boxer?[-2,-46]:thrust&&!up&&!low?[1,-38]:[-13,-62];
   const tx=up?9:low?34:boxer?46:41,ty=up?-70:low?-15:-37;
   const target=up?-1.52:low?.28:0;
   const start=up?1.1:boxer?-.7:thrust&&!low?-.3:-2.28;
   aim(prep[0]+(tx-prep[0])*fire, (up?-19:prep[1])*(1-fire)+ty*fire+8*u,
    start+(target-start)*fire+(axe?.86:.32)*u,q.weight);
   q.tuck+=air?.34*pull:0
  }else if(a.ride==='cart'){
   aim(31,-29,-.22,q.weight);q.lift=6*hit;q.tuck=.75*hit
  }else if(a.ride==='kite'||a.ride==='wind'){
   aim(17,-67,-1.34,q.weight);q.lean=.3*hit;q.tuck=.86*hit
  }else if(a.ride==='ram'||a.ride==='tiger'||a.seek){
   aim(32,-42,-.21,q.weight);q.step=9*hit;q.lean=.32*hit-.17*pull;q.lift=5*hit
  }else if(up){
   aim(18-12*hit+7*beat,-25-42*hit,-1.52*fire-.48*hit*u,q.weight);
   q.tuck+=.36*hit;q.lean=-.09*hit
  }else if(low){
   aim(13+21*hit,-48+(air?46:32)*hit,air?1.46*fire:-1.1*pull+.22*fire,q.weight);
   if(air){q.kick=hit;q.heel=true;q.tuck=.86;q.lean=.13*hit}
   else if(boxer){q.kick=hit;q.sweep=true}
  }else if(rear){
   aim(19-47*hit,-40+7*hit,Math.PI*fire,q.weight);
   q.lean=.23*hit;q.kick=hit;q.rear=true;
   if(boxer)aim(20,-47,0,q.weight)
  }else if(a.airMove==='neutral'){
   aim(16+22*hit,-47+15*hit,.45-1.2*sweep,q.weight);
   q.lean=.18*Math.sin(Math.PI*2*u);q.kick=hit;q.tuck=.88
  }else if(dash||a.dash||a.ride||a.warp){
   aim(15+25*hit,-43+11*hit,-.48*sweep,q.weight);q.lean=.17*hit;q.step=9*q.weight
  }else if(cast||special&&a.action&&!a.r){
   aim(16+15*hit,-31-18*sweep,-1.3*sweep+.14*u,q.weight);q.lean=-.06*pull
  }else{
   const jab=d==='neutral',slash=axe||(!boxer&&!thrust&&!jab);
   aim(12+(jab?26:31)*fire+4*beat,-39+(slash?-19*pull+17*u:5*hit)+4*beat,
    slash?-1.65*pull+.72*u:beat*.4-.2*sweep,q.weight);
   if(air&&boxer)q.kick=hit
  }
 }else if(p.glide){
  aim(32,-55,-.52);q.lean=.28;q.tuck=.78
 }else if(p.ledge){
  aim(13,-70,-1.57);q.lean=-.14;q.tuck=.3
 }else if(air){
  q.lean=Math.max(-.14,Math.min(.14,(p.vy||0)*.018));aim(27,-30-16*q.tuck,-.8,.72)
 }else{
  q.lean=q.run*(light?.19:heavy?.08:.12);q.lift=-2*Math.abs(Math.cos(stride))*q.run;
  aim(17-12*Math.sin(stride)*q.run,-28-6*q.run,-.8,q.run*.76)
 }
 q.drop=(pose?.duck||0)*32+q.lift;
 // Low, round torsos have little clearance below the belt.
 if(!air&&(p.f.arenaNew||r==='oath'||r==='threshold'))q.drop=Math.min(q.drop,4);
 if(!air&&q.roll)q.drop-=13*(1-Math.cos(q.roll))*.5;
 q.offX=8*q.run*Math.sin(stride)+q.trail*.65;
 q.offY=-5*q.run*Math.abs(Math.sin(stride))-q.weight*5;
 if(q.crossPunch){q.offX+=58*q.crossPunch;q.offY-=7*q.crossPunch}
 if(q.cross){q.offX+=14*Math.abs(q.cross);q.offY+=q.cross*13}
 if(q.load){q.offX+=13*q.load;q.offY-=8*q.load}
 if(p.guard||a?.defensive){q.offX=15*q.weight;q.offY=-17*q.weight}
 if(a?.kind==='grab'||p.hold){q.offX=29*q.weight;q.offY=(q.y+31)*.55}
 q.tilt=(pose?.shift||0)/40+q.lean-(p.blockLag>0&&p.guard?p.face*p.recoil*Math.min(1,p.blockLag/6)*.019:0);
 return q
}

// Two equal segments. The perpendicular component collapses as a joint straightens.
export function jointXY(sx,sy,ex,ey,length,bend){
 const dx=ex-sx,dy=ey-sy,d=Math.hypot(dx,dy);
 const k=bend*Math.sqrt(Math.max(0,length*length-d*d*.25))/Math.max(d,1);
 return [(sx+ex)*.5-dy*k,(sy+ey)*.5+dx*k]
}
export function footTarget(q,side,span,air){
 const phase=q.phase+(side<0?Math.PI:0);
 let x=side*(span+q.step)+Math.sin(phase)*10*q.run;
 let y=-3-q.drop-Math.max(0,Math.cos(phase))*10*q.run;
 if(air||q.roll){
  y+=q.drop;
  x=side*(span+5+3*q.tuck)-5*q.tuck;y-=q.tuck*(side>0?8:12)
 }
 if(side===1&&q.chamber){x-=14*q.chamber;y-=15*q.chamber}
 if(q.round&&side===1){
  x+=(q.reach-x)*q.round;y+=(-q.arcHeight-q.drop-y)*q.round
 }else if(q.kick&&side===(q.rear?-1:1)){
  x+=((q.heel?9:q.rear?-39:39)-x)*q.kick;
  y+=((q.heel?9:q.sweep?-5:-21)-y)*q.kick
 }
 return [x+y*q.tilt,y]
}

export function articulatedArt(html){
 const start=html.indexOf('function avatar(c,p,x,y,');
 const end=html.indexOf(' if(f.arenaNew){',start);
 if(start<0||end<0)throw Error('Avatar boundaries missing');
 let body=html.slice(start,end);
 function replace(marker,code){
  if(!body.includes(marker))throw Error('Avatar rig marker '+marker);
  body=body.replace(marker,()=>code)
 }
 function line(marker,code){
  const i=body.indexOf(marker);
  if(i<0)throw Error('Avatar rig marker '+marker);
  replace(body.slice(i,body.indexOf('\n',i)),code)
 }
 line('const active=!!a',`const rig=pose&&p.f&&p.ground!=null&&!p.legacyArena&&!p.hpBoss?sampleRig(p,frame,attackPose(p)):null;
 const active=rig?rig.weight>0:!!a||!!p.hold||!!p.throwAnim,grab=a?.kind==='grab'||p.hold;
 if(rig){
  ax=22+(rig.x-22)*rig.weight;ay=-31+(rig.y+31)*rig.weight;
  walk+=rig.trail;bob=rig.drop+(rig.run||a||!p.ground?0:Math.sin(frame*.1)*.7);ext=Math.max(ext,rig.kick)
 }`);
 replace('c.rotate(lean);if(spread)',`if(rig){
  if(rig.crouch){
   const v=rig.crouch;
   if(rig.mode==='crawl'){
    c.translate(0,-40+28*v);c.scale(1-.12*v,1-.51*v);
    c.rotate(v*Math.PI/2);c.translate(0,40)
   }else c.scale(1+(rig.mode==='flat'?.24:.09)*v,1-(rig.mode==='flat'?.78:.4)*v)
  }
  c.transform(1,0,-rig.tilt,1,0,0);
  if(rig.roll){c.translate(0,-38);c.rotate(rig.roll);c.translate(0,38)}
 }else c.rotate(lean);if(spread&&!rig)`);
 replace('const aim=back?', 'const aim=rig?rig.angle:back?');
 replace('const limb=(sx,sy,ex,ey,col,w=7)=>{',`const limb=(sx,sy,ex,ey,col,w=7,knee=0)=>{
  if(rig){
   const bend=knee?-1:Math.max(-1,Math.min(1,(ex-sx)/7));
   const [mx,my]=jointXY(sx,sy,ex,ey,knee?13:16,bend);
   const chain=[['M',sx,sy],['L',mx,my],['L',ex,ey]];
   trace(chain,edge,w+3);trace(chain,col,w);E(mx,my,w*.51,w*.51,col,null,0);
   return
  }`);
 replace('const legs=(col,w=7)=>{',`const planted=(col,w,span)=>{
  for(const side of [-1,1]){
   const [tx,ty]=footTarget(rig,side,span,!p.ground);
   const ankle=ty+(rig.kneel||0)*side*9;
   limb(side*8,-25,tx,ankle-1,col,w,side);
   c.save();c.translate(tx,ankle);
   c.rotate(rig.kick&&(rig.rear?-1:1)===side?(rig.heel?1.2:rig.rear?-1.9:-.58)*rig.kick:-rig.tuck*.28);
   foot(0,0,col,w);c.restore()
  }
 };
 const grip=(sx,sy,ix,iy)=>{
  let x=ix+(rig.x-ix)*rig.weight,y=iy+(rig.y-iy)*rig.weight;
  if(rig.rear&&rig.x<0)sx*=1-2*rig.kick;
  const reach=f.role==='sloth'?45:35,dist=Math.hypot(x-sx,y-sy);
  if(dist>reach){x=sx+(x-sx)*reach/dist;y=sy+(y-sy)*reach/dist}
  return [x,y,sx]
 };
 const legs=(col,w=7)=>{if(rig)return planted(col,w,11);`);
 replace('if(back)sx=-Math.abs(sx);limb(', 'if(rig)[ex,ey,sx]=grip(sx,sy,sx+5,sy+8);else if(back)sx=-Math.abs(sx);limb(');
 return html.slice(0,start)+[sampleRig,jointXY,footTarget].join('\n')+'\n'+body+html.slice(end)
}
