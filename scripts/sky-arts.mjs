// Each command owns its hint, lockout (simulation frames) and action. Facing
// changes the direction of a strike, never the position of a menu entry.
const art=(name,tag,tip,kind,wait=0,params)=>({name,tag,tip,kind,wait,params});
const fly=(name,params)=>art(name,'滑空突撃','上下で高度を変えて突撃。空中では着地まで一度。','fly',0,params);
const flurry=(name,params)=>art(name,params[0]===1?'一撃':params[0]+'連撃',
 params[0]===1?'一撃で遠くへ吹き飛ばす。':'近距離で'+params[0]+'段。最後の一撃で吹き飛ばす。','finish',0,params);
const rain=(name,params)=>art(name,'降撃','相手がいた位置へ上空から'+params[0]+'発落とす。','rain',0,params);
export const skyArts=[null,null,
 [
  rain('炎星雨',[3,66,14,8]),
  fly('飛獣牙',[4,3,3.1,10.4]),
  art('喰命牙','吸血','踏み込んで噛みつく。命中時に自分のダメージを18％回復。','bite',420),
  flurry('七爪乱舞',[7,3,2.6,60])
 ],[
  art('影渡り','瞬間移動','最も近い敵の背後へ瞬間移動し、振り向きざまに斬る。','blink',210),
  fly('虚空突',[1,13,20,9.4]),
  art('奈落核','重力崩壊','周囲の敵を引き寄せ、中心で重力を爆発させる。ガード中の相手は引き寄せない。','gravity',300),
  flurry('天壊掌',[1,8,26,67])
 ],[
  rain('天針雨',[5,47,10,6]),
  art('紅糸牢','縫い止め','前方に太い糸を飛ばす。命中した敵を縫い止め、必殺をもう一度押すと糸渡りで追撃。','pin',210),
  art('命紡ぎ','25％回復','詠唱が終わると25％回復し、炎上を消す。詠唱中に攻撃されると失敗。','mend',720),
  flurry('千鳥縫い',[6,3,2.8,53])
 ],[
  art('天翔','上昇','風を巻き起こして上昇し、敵を打ち上げる。','ascend',240),
  fly('渡り風',[5,3,2.9,12.2]),
  art('双羽の舞','分身','その場に分身を6秒間残す。本体が弱攻撃を放つと、分身も少し遅れて攻撃する。','twin',480),
  flurry('一閃嘴',[1,6,21,58])
 ],[
  rain('天罰',[3,85,22,11]),
  art('星の眷属','自動射撃','3つの光球が周囲を巡り、近い敵へ順番に飛ぶ。召喚後は自由に動ける。','orbit',360),
  art('始まりの朝','吸収反撃','↓のまま長押しで敵弾を3発まで吸収。離すと周囲を吹き飛ばし、光弾を撃ち返す。','solar'),
  flurry('六重環',[6,4,3,77])
 ]
];
export function shadowStep(m,p,a,o){
 if(!o||o.dead||!o.lives||m.course)return;
 const toward=sign(o.x-p.x)||p.face;
 const side=o.face||-toward;
 const pl=o.groundOn||mainPlatform(m);
 const behind=o.x-side*(o.hpBoss?69:43);
 const x=o.ground&&pl?clamp(behind,pl.x+8,pl.x+pl.w-8):clamp(behind,18,courseWidth(m)-18);
 const y=clamp(o.y,45,courseHeight(m)-25);
 p.shift={x:p.x,y:p.y,left:14};
 burst(m,p.x,p.y-32,a.tint,18);
 p.x=x;p.y=y-2;p.vx=p.vy=0;p.arc=p.groundOn=p.chainCarry=null;p.ground=false;p.coyote=0;
 a.face=p.face=sign(o.x-x)||toward;p.inv=Math.max(p.inv,7);
 burst(m,x,y-35,a.tint,18)
}
export function castArt(m,p,pick,focus){
 const id=p.f.regalia,data=SKY_ARTS[id][pick-1],{kind,params,wait,name}=data;
 const locks=p.artLocks??=[0,0,0,0];
 if(locks[pick-1]||kind==='fly'&&!p.ground&&p.skyUsed||kind==='blink'&&m.course){
  p.attack=null;
  notify(m,locks[pick-1]?name+'　あと'+Math.ceil(locks[pick-1]/60)+'秒':kind==='blink'?'転移先なし':'着地で突撃回復');
  return
 }
 if(kind==='solar'){
  const normal=p.attack=move(p,'special','down',p.face);
  normal.tapped=true;normal.held=Math.min(40,9+focus);return
 }
 locks[pick-1]=wait;
 const o=closest(m,p),face=p.face;
 const a=p.attack={kind:'special',dir:'side',face,air:!p.ground,label:name,t:0,hit:new Set(),
  rite:kind,start:3,active:1,end:13,r:0,dmg:0,k:0,royalEnd:true,angle:-.55,growth:.11,flight:'arc',tint:p.f.color};
 switch(kind){
 case 'bite':
  Object.assign(a,{sky:2,start:5,active:9,end:32,r:48,dmg:15,k:10,spinDash:true,spinSpeed:8.5});break;
 case 'blink':
  shadowStep(m,p,a,o);
  Object.assign(a,{sky:4,r:58,dmg:19,k:10,start:6,active:5,end:30});break;
 case 'gravity':
  Object.assign(a,{sky:1,radial:true,r:115,start:39,active:6,end:65,dmg:24,k:12.6,angle:-1.1});break;
 case 'pin':
  Object.assign(a,{dir:'neutral',start:5,end:20,dmg:9,k:4,projectile:true,needle:true,
   boltRadius:18,boltLife:34,boltSpeed:18,boltStyle:'ray'});break;
 case 'mend':Object.assign(a,{start:20,end:32,action:'royalMend'});break;
 case 'ascend':
  p.ground=false;p.groundOn=null;p.coyote=0;p.vy=-9;p.arc=null;
  Object.assign(a,{dir:'up',radial:true,r:51,dmg:8,k:7,start:1,active:7});break;
 case 'twin':p.echo={x:p.x,y:p.y,face,life:360};break;
 case 'orbit':p.orbit=108;break;
 case 'rain':{
  const [count,spread,radius,dmg]=params;
  Object.assign(a,{sky:1,dir:'neutral',count,spread,radius,dmg,k:7.8,start:17,end:44,
   targetX:o?.x??p.x+face*140,targetY:o?.y??p.y,action:'skyRain'});break
 }
 case 'fly':case 'finish':{
  const glide=kind==='fly',[count,beat,dmg,extent]=params;
  const start=glide?5:count===1?12:6,active=count*beat,chain=count>1;
  Object.assign(a,{sky:pick,start,active,end:start+active+(glide?17:21),dmg,k:chain?9.6:12,
   r:glide?44:extent,radial:!glide&&(id===2||id===6),spinDash:glide,spinSpeed:glide?extent:0,
   repeatEvery:chain?beat:0,chainLink:chain,royalSeries:chain,upFinish:chain});
  if(glide){
   if(id===3)p.gate={x:p.x,y:p.y,left:35};
   p.skyUsed=true;
   if(p.ground){p.vy=-3.5;p.ground=false;p.groundOn=null;p.coyote=0}
  }
 }
 }
 notify(m,name);burst(m,p.x,p.y-35,p.f.color,15)
}
export function tickRites(m,p){
 const id=p.f.regalia;
 if(id===6||id===5&&!p.drawLock&&!p.ground&&!p.stun&&!p.ledge&&!p.hold&&p.heldBy==null){
  p.vowCount=(p.vowCount||0)+1;
  if(p.vowCount>=(id===6?900:180))fulfill(m,p,id)
 }
 if(p.artLocks)for(let i=0;i<4;i++)if(p.artLocks[i]>0)p.artLocks[i]--;
 if(p.shift&&!--p.shift.left)p.shift=null;
 if(p.drawLock>0)p.drawLock--;
 if(p.drawCharge>0)p.drawCharge--;
 if(p.fireLock>0)p.fireLock--;
 if(p.fury>0)p.fury--;
 if(p.soar>0)p.soar--;
 if(p.orbit>0&&--p.orbit%36===0){
  const o=closest(m,p);
  if(!o||o.dead||o.lives<=0)return;
  const x=p.x,y=p.y-47,dx=o.x-x,dy=o.y-25-y,d=Math.hypot(dx,dy)||1;
  m.bolts.push({x,y,vx:dx/d*12,vy:dy/d*12,life:70,r:16,p:p.i,style:'sun',
   a:{kind:'special',dir:'neutral',face:sign(dx)||p.face,remote:true,eclipseRing:true,label:'星の眷属',
    tint:p.f.color,dmg:8,k:6,growth:.08,angle:-.7,flight:'arc'}})
 }
 const a=p.attack;
 if(a?.rite==='gravity'&&a.t<a.start&&!p.stun){
  for(const o of rivals(m,p,true)){
   if(!eligible(o)||o.hpBoss||o.guard||o.ledge||o.hold||o.heldBy!=null)continue;
   const dx=p.x-o.x,dy=p.y-o.y;
   if(Math.hypot(dx,dy)<295){
    o.vx=clamp(dx*.13,-11,11);
    if(!o.ground)o.vy=clamp(dy*.1,-7,7)
   }
  }
 }
}
export function skyCommand(m,p,input,a){
 const id=p.f.regalia,data=SKY_ARTS[id];
 if(p.ground)p.skyUsed=false;
 if(!data||!a||p.stun)return;
 if(a.sky){
  if(a.rite==='fly'&&a.t>=a.start&&a.t<a.start+a.active){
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
 castArt(m,p,a.choice,a.focus||0)
}
export function skyRain(m,p,a){
 for(let i=0;i<a.count;i++){
  const x=a.targetX+(i-(a.count-1)/2)*a.spread;
  const y=a.targetY-257-22*Math.abs(i-(a.count-1)/2);
  m.bolts.push({x,y,floorY:a.targetY,vx:0,vy:10,gravity:.34,r:a.radius,life:48,p:p.i,style:'skyRain',
   a:{kind:'special',dir:'down',remote:true,royalEnd:true,sky:1,edict:a.edict,label:a.label,face:a.face,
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
