// The same four slots are used for local input, room simulation and the guide.
// Up calls projectiles, right travels, down keeps the original down special,
// left is a close-range finisher. Directions are absolute, aim follows the fighter.
export const skyArts=[null,null,
 {names:['炎星雨','飛獣牙','獅子の咆哮','七爪乱舞'],rain:[3,66,14,8],flight:[4,3,3.1,10.4],finish:[7,3,2.6,60]},
 {names:['落月','虚空突','墜星','天壊掌'],rain:[1,0,35,23],flight:[1,13,20,9.4],finish:[1,8,26,67]},
 {names:['天針雨','飛燕縫','返し縫い','千鳥縫い'],rain:[5,47,10,6],flight:[3,4,4,11],finish:[6,3,2.8,53]},
 {names:['羽時雨','渡り風','鏡羽の舞','一閃嘴'],rain:[5,59,13,6.6],flight:[5,3,2.9,12.2],finish:[1,6,21,58]},
 {names:['天罰','光翼突','始まりの朝','六重環'],rain:[3,85,22,11],flight:[1,14,19,9.1],finish:[6,4,3,77]}
];
export function skyCommand(m,p,input,a){
 const id=p.f.regalia,data=SKY_ARTS[id];
 if(p.ground)p.skyUsed=false;
 if(!data||!a||p.stun)return;
 if(a.sky){
  if(a.sky===2&&a.t>=a.start&&a.t<a.start+a.active){
   p.vy=clamp(input.y,-1,1)*4.3-p.f.gravity;
   if(p.vy<0&&input.y<-.2){p.ground=false;p.groundOn=null}
  }
  return
 }
 if(a.kind!=='special'||a.dir!=='down'||a.landed||a.tapped)return;
 if(!a.wheel){
  if(!input.special){
   a.tapped=true;
   if(a.pendingDive){
    a.hip=a.dropSlam=true;a.pendingDive=false;
    if(p.ground)arenaStart(m,p,a)
   }
   return
  }
  // Counters work immediately on tap. Open before a roar or slam connects.
  if((a.held||a.t)<9)return;
  a.wheel=true;a.choice=3;a.active=0;a.r=0;
  a.dropSlam=a.hip=a.armor=a.holdMax=a.counter=a.ward=a.solar=false;
  a.end=99;a.start=98;a.action=null
 }
 a.t=9;
 if(input.guard){p.attack=null;p.buffer={};return}
 if(input.special){
  a.focus=Math.min(31,(a.focus||0)+1);
  const {x,y}=input;
  if(Math.max(Math.abs(x),Math.abs(y))>.48)a.choice=Math.abs(x)>Math.abs(y)?(x>0?2:4):(y>0?3:1);
  return
 }
 const pick=a.choice;
 if(pick===3){
  const normal=p.attack=move(p,'special','down',p.face);
  normal.tapped=true;
  if(normal.solar)normal.held=Math.min(40,9+(a.focus||0));
  if(normal.hip&&p.ground)arenaStart(m,p,normal);
  return
 }
 if(pick===2&&!p.ground&&p.skyUsed){p.attack=null;notify(m,'着地で突撃回復');return}
 const o=closest(m,p),face=p.face;
 const art=p.attack={kind:'special',dir:pick===1?'neutral':'side',face,air:!p.ground,
  sky:pick,label:data.names[pick-1],t:0,hit:new Set(),spawned:false,royalEnd:true,
  angle:-.55,growth:.11,flight:'arc',tint:p.f.color};
 if(pick===1){
  const [count,spread,radius,dmg]=data.rain;
  Object.assign(art,{count,spread,radius,dmg,k:count===1?12:7.8,start:17,active:1,end:44,r:0,
   targetX:o?.x??p.x+face*140,targetY:o?.y??p.y,action:'skyRain'});
 }else{
  const glide=pick===2,[count,beat,dmg,extent]=glide?data.flight:data.finish;
  const start=glide?5:count===1?12:6,active=count*beat,chain=count>1;
  Object.assign(art,{start,active,end:start+active+(glide?17:21),dmg,k:chain?9.6:12,
   r:glide?44:extent,radial:!glide&&(id===6||id===2),spinDash:glide,spinSpeed:glide?extent:0,
   repeatEvery:chain?beat:0,chainLink:chain,royalSeries:chain,upFinish:chain});
  if(glide){
   if(id===3)p.gate={x:p.x,y:p.y,left:35};
   p.skyUsed=true;
   if(p.ground){p.vy=-3.5;p.ground=false;p.groundOn=null;p.coyote=0}
  }
 }
 notify(m,art.label);burst(m,p.x,p.y-35,p.f.color,12)
}
export function skyRain(m,p,a){
 for(let i=0;i<a.count;i++){
  const x=a.targetX+(i-(a.count-1)/2)*a.spread;
  const y=a.targetY-257-22*Math.abs(i-(a.count-1)/2);
  m.bolts.push({x,y,floorY:a.targetY,vx:0,vy:10,gravity:.34,r:a.radius,life:48,p:p.i,style:'skyRain',
   a:{kind:'special',dir:'down',remote:true,royalEnd:true,sky:1,label:a.label,face:a.face,
    tint:a.tint,dmg:a.dmg,k:a.k,growth:a.growth,angle:a.angle,flight:'arc'}})
 }
}

// Each form has its own trigger outside the directional menu. Use slot IDs,
// not live references, so this state also travels in room snapshots.
export function signatureInput(m,p,input){
 const id=p.f.regalia,a=p.attack,link=p.thread;
 if(p.gate&&--p.gate.left<=0)p.gate=null;
 if(link&&--link.left<=0)p.thread=null;
 if(p.stun||p.dodge||p.hold||p.heldBy!=null||p.guard||p.ledge||a?.wheel||p.dead)return;
 function strike(label,face,start,active,dmg,k,r,extra){
  p.face=face;p.buffer={};p.arc=null;
  p.attack={kind:'special',face,dir:'side',t:0,air:true,hit:new Set(),label,start,active,
   end:start+active+14,dmg,k,r,angle:-.62,growth:.1,flight:'arc',royalEnd:true,...extra};
  burst(m,p.x,p.y-34,p.f.color,14);notify(m,label)
 }
 if(id===3&&p.gate&&p.buffer.guard&&a?.sky===2&&a.t>=a.start+3){
  const g=p.gate;
  strike('影戻り',-a.face,1,4,10,8.4,67,{radial:true,recall:true});
  p.gate=null;p.x=g.x;p.y=g.y;p.vx=p.vy=0;p.ground=false;p.groundOn=null;
  p.inv=Math.max(p.inv,4);burst(m,g.x,g.y-30,p.f.color,25);
  return
 }
 if(id===5&&!a&&!p.ground&&p.vy>=0&&p.buffer.attack?.y>.45){
  strike('鶴返し',p.face,2,17,11,8,39,{plunge:true,dir:'down',angle:1.45,flight:'spike'});
  p.vx=input.x*5;
  return
 }
 if(!p.thread)return;
 const o=m.players[link.target];
 if(!o||o.dead||!o.lives||o.heldBy!=null||Math.hypot(p.x-o.x,p.y-o.y)>550){
  p.thread=null;return
 }
 const cross=id===2;
 if(cross?(!input.attack||a&&!a.spinDash):(!p.buffer.special||a&&!a.needle))return;
 const face=sign(o.x-p.x)||p.face;
 p.thread=null;
 const frames=cross?7:clamp(Math.ceil(Math.abs(o.x-p.x)/32),4,13);
 strike(cross?'裏牙':'糸渡り',cross?-face:face,frames,5,cross?10:8.5,cross?9.7:7.3,42,
  {pursuit:link.target,cross,fromX:p.x,fromY:p.y});
 p.ground=false;p.groundOn=null;p.coyote=0
}
export function signatureTick(m,p,a){
 if(!a||p.stun)return;
 if(a.plunge){
  if(a.bounced)return;
  if(p.ground){a.end=Math.min(a.end,a.t+10);a.active=0}
  else if(a.t<a.start+a.active)p.vy=a.t<a.start?-1:16
 }
 if(a.pursuit!=null){
  const o=m.players[a.pursuit];
  if(a.t<a.start&&o&&!o.dead&&o.lives>0){
   const u=(a.t+1)/a.start;
   const x=o.x-a.face*38,y=o.y-3-(a.cross?61:19)*Math.sin(Math.PI*u);
   p.vx=(x-p.x)/(a.start-a.t);
   p.vy=(o.y-3-a.fromY)/a.start-(a.cross?61:19)*(Math.sin(Math.PI*u)-Math.sin(Math.PI*a.t/a.start))-p.f.gravity;
   if(a.t===a.start-1)p.vy=y-p.y-p.f.gravity
  }else if(a.t===a.start){p.vx=p.vy=0}
 }
}
export function catchSun(m,b,p,h){
 const a=p.attack;
 if(p.f.regalia!==6||p.stun||p.dead||p.suns>=3||b.life<=0||b.style==='field'||b.a?.returnedSun||
    !(a?.solar&&!a.released||a?.wheel&&a.choice===3)||!touches({...h,r:h.r+58},p))return false;
 p.suns=(p.suns||0)+1;b.life=0;
 burst(m,b.x,b.y,p.f.color,12);notify(m,'捕光　'+p.suns+' / 3');return true
}
export function releaseSun(m,p,a){
 if(!p.suns)return;
 const o=closest(m,p),face=sign(o.x-p.x)||p.face;
 for(let j=0;j<p.suns;j++){
  const y=p.y-32-j*32,x=p.x+face*34;
  const vy=clamp((o.y-29-y)/Math.max(1,Math.abs(o.x-x)/11),-6,6);
  m.bolts.push({x,y,vx:face*11,vy,life:58,r:13,p:p.i,style:'sun',
   a:{kind:'special',dir:'neutral',face,remote:true,returnedSun:true,eclipseRing:true,label:'返照',
    tint:a.tint||p.f.color,dmg:7,k:7,growth:.09,angle:-.62,flight:'arc'}})
 }
 p.suns=0;notify(m,'返照')
}
