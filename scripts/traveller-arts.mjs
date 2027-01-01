// One entry per banner. These rows also feed the in-match practice card.
const lessons=[
 [['穂先跳び','槍の先端ヒット → 必殺','横弱・ダッシュ攻撃・通常必殺・横必殺などを槍の先端で当てると銀翼が点灯。再入力で突き上げながら跳ぶ。'],
  ['流星杭','穂先跳び → 弱','上昇中に弱で急降下。足元の相手を下へ叩く。着地まで再跳躍不可。']],
 [['熔炉','通常必殺を溜める／横必殺','溜め16F・32Fで各1、火を放つと1蓄熱。上限は3。満タンの下必殺で着地時に大噴火。'],
  ['火走り・起爆','横必殺 → 通常必殺','飛んでいる炎をその場で爆発させる。飛び越えようとした相手の着地に合わせよう。']],
 [['残照返し','横必殺 → 必殺','突進後の光が残る間に再入力。残像へ戻って斬る。'],
  ['白夜の針','横必殺 → 弱','その場から細剣で刺し上げる。残像には戻れない。']],
 [['鉤爪落とし','空中下必殺 → 弱','滑空を切って斜め下に急襲。命中すると蹴り返して跳ねる。'],
  ['羽ばたき','滑空中に必殺','黒羽を1枚使い、左右を選んで再上昇。着地で2枚回復。']],
 [['戦旗','地上下必殺 → 通常必殺 → 必殺','陣穿ちで6秒間、旗を設置。円舞中の再入力で旗の周囲を打ち上げる。'],
  ['帰陣','戦旗あり・横必殺 → 必殺','突進中に再入力すると旗の位置へ戻って薙ぎ払う。どちらの派生も旗を消費。']],
 [['盾圧','ガード成功 → 通常必殺','防御で1、ジャストガードで2蓄積。最大3。盾圧をすべて使い、盾から衝撃波を放つ。'],
  ['城門崩し','横必殺 → 弱','盾での突進を止め、上へ剣を振り上げる。ガードを大きく削る。']],
 [['照準射ち','通常必殺 → 上下を倒して保持','弓を引いて上下で照準を変え、必殺を離して放つ。方向を入れなければ速射。'],
  ['三葉散らし','横必殺の構え → 弱','火矢を3方向の軽い矢に変更。後方に跳びながら放つ。']],
 [['雷雲操作','横必殺を保持 → 上下','雷球を上下に動かす。離すとその位置に停止し、時間切れで爆発。'],
  ['星雷崩し','雷球がある間に通常必殺','雷球を起爆。下必殺で引き寄せてから、狙った位置で爆発させよう。']]
];
// Forward tilt owns a different contact shape and rhythm for every weapon.
// startup, duration, recovery, radius, centre X/Y, damage, power, angle.
const tilts=[
 ['蒼穂突き',6,4,13,17,64,-31,6,5.1,-.38],
 ['炉床割り',14,6,19,37,36,-16,12,8,-.72],
 ['霞二針',3,7,10,18,48,-29,3.2,3.1,-.32],
 ['鴉羽掬い',4,5,10,28,26,-38,5,4.8,-1.28],
 ['旗槍払い',7,7,12,26,45,-21,6.5,5.8,-.27],
 ['盾押し',8,6,14,28,32,-26,7,7.7,-.14],
 ['弓返し',5,4,11,21,33,-27,5.4,5.9,-.6],
 ['星の振り子',9,8,14,19,49,-34,6.8,5.5,-1.08]
];
const dashes=[
 ['銀翼串刺し',5,6,18,18,57,-33,8,6.1,-.46],
 ['焼鉄落とし',11,5,23,36,27,-15,13,8.8,-.89],
 ['縫い抜け',4,8,12,21,23,-31,3.6,3.4,-.59],
 ['鴉飛び',5,9,15,28,23,-18,7.2,5.4,-1.18],
 ['紅蓮車',6,11,15,29,36,-28,4.1,4.6,-.75],
 ['城壁突進',8,8,21,31,31,-31,9.4,8.2,-.19],
 ['退き蹴り',5,5,13,23,35,-21,6,6,-.54],
 ['星環公転',6,12,16,24,38,-28,5.2,4.8,-1.2]
];
function travellerTilt(p,a){
 const id=p.f.banner;
 const dash=a.dir==='dash';
 if(a.air||!dash&&a.dir!=='side'||a.kind!=='attack'||a.command)return;
 const [name,start,active,lag,r,x,y,dmg,k,angle]=TRAVEL_TILTS[dash?1:0][id-1];
 Object.assign(a,{label:(dash?'ダッシュ攻撃・':'横弱・')+name,start,active,end:start+active+lag,r,gripX:x,gripY:y,dmg,k,angle,angleHigh:angle,growth:id===2?.095:.064});
 if(id===1)a.edge='tip';
 if(id===3)a.repeatEvery=5;
 if(dash&&(id===5||id===8))a.repeatEvery=6;
 if(id===6)a.crush=true
}
function travellerBegin(m,p,a){
 const id=p.f.banner;
 if(a.kind!=='special')return;
 const s=p.insignia??={};
 if(m.course&&a.recoverMode==='blink')a.recoverMode='arc';
 if(id===3&&a.dir==='side')a.origin={x:p.x,y:p.y};
 if(id===6&&a.dir==='neutral'&&s.shields){
  a.reserve=s.shields;s.shields=0;a.label='狼門の盾・盾圧解放'
 }
 if(id===8&&a.dir==='side')a.cloud=true;
 if(id===2&&a.dir==='side')a.fuseShot=true
}
function travellerCharge(p,n){
 if(p.f?.banner!==6||p.legacyArena)return;
 const s=p.insignia??={};s.shields=Math.min(3,(s.shields||0)+n)
}
function travellerHit(m,p,a){
 const s=p.insignia??={};
 if(p.f.banner===1&&a.sweet&&a.edge==='tip'&&!s.vaulted){
  s.wing=94;burst(m,p.x,p.y-39,'#9aeaff',7)
 }
 if(p.f.banner===4&&a.talon&&p.attack?.talon&&!p.ground&&!p.stun){
  p.vy=-9;p.vx=-a.face*3;p.attack=null;p.glide=0;
  burst(m,p.x,p.y,'#ffcf72',8)
 }
}
function travellerLand(m,p,a){
 const s=p.insignia;
 if(p.f.banner!==2||s?.heat!==3)return;
 s.heat=0;Object.assign(a,{label:'熔炉・大噴火',dmg:17,k:10.4,r:99,active:8,end:35,burn:true,eruption:true});
 burst(m,p.x,p.y-16,'#ff6032',24)
}
// A follow-up replaces the attack, including its hit history. It cannot
// inherit a counter, a projectile, a charge or a previous victim list.
function travellerFollow(p,label,motion,start,active,end,r,dmg,k,angle){
 const a={kind:'special',dir:'neutral',face:p.face,air:!p.ground,label,motion,t:0,hit:new Set(),
  start,active,end,r,dmg,k,angle,growth:.08,flight:'arc'};
 p.attack=a;p.guard=false;p.glide=0;
 return a
}
function travellerWarp(m,p,point){
 if(m.course||Math.hypot(point.x-p.x,point.y-p.y)>540||
  m.stage.platforms.some(z=>!z.disabled&&(z.solid||z.oreBlock)&&point.x>z.x-10&&point.x<z.x+z.w+10&&point.y>z.y+1&&point.y-43<z.y+z.h))return false;
 burst(m,p.x,p.y-32,p.f.color,9);
 p.face=sign(p.x-point.x)||p.face;p.x=point.x;p.y=point.y;p.vx=p.vy=0;
 p.arc=null;p.ground=false;p.groundOn=null;p.coyote=0;
 burst(m,p.x,p.y-28,p.f.color,10);return true
}
function travellerInput(m,p){
 const id=p.f.banner,a=p.attack,s=p.insignia??={},buf=p.buffer;
 if(p.ground){if(s.vaulted)s.vaulted=false;if(s.flaps)s.flaps=0}
 if(s.wing)s.wing--;
 if(s.flash&&!--s.flash.life)s.flash=null;
 if(s.flag){
  const f=s.flag,z=m.stage.platforms[f.index];
  if(!--f.life||!z||z.disabled||f.w!==z.w||z.tempOwner!=null)s.flag=null;
  else{f.x=z.x+f.dx;f.y=z.y}
 }
 if(p.stun||p.guard||p.dodge||p.landing||p.blockLag||p.heldBy!=null||p.hold||p.ledge)return;
 const press=buf.special,light=buf.attack;
 const special=a?.kind==='special'&&!a.motion,side=special&&a.dir==='side';
 const at=a?a.t-a.start:0;
 if(id===1){
  if(s.wing&&press&&!s.vaulted&&(!a||a.edge==='tip'&&at>=0)&&press.y>-.4){
   delete buf.special;
   s.wing=0;s.vaulted=true;p.ground=false;p.groundOn=null;p.arc=null;p.coyote=0;
   p.vy=-11.6;p.vx=p.face*5.7;
   Object.assign(travellerFollow(p,'穂先跳び','vault',2,9,26,32,6.5,5,-1.36),{dir:'up',gripX:17,gripY:-56});
  }else if(a?.motion==='vault'&&light&&a.t>=5){
   delete buf.attack;p.vy=2;
   Object.assign(travellerFollow(p,'流星杭','stake',4,16,31,24,10,7.8,1.41),{dropSlam:true,gripX:7,gripY:8,flight:'spike'})
  }
 }
 if((id===2&&side||id===8&&(!a||side||special&&a.dir==='down'&&at>=0))&&press&&direction(press.x,press.y)==='neutral'){
  const orb=m.bolts.find(b=>b.p===p.i&&!b.a.reflected&&(id===2?b.a.fuseShot:b.a.cloud)&&b.life>0);
  if(orb){
   delete buf.special;orb.life=1;orb.vx=orb.vy=orb.gravity=0;
   orb.a.blast=id===2?62:80;orb.a.dmg=id===2?10.5:12;orb.a.angle=-1.12;
   orb.a.label=id===2?'火走り・起爆':'星雷崩し';
   if(!a)travellerFollow(p,orb.a.label,'burst',2,1,18,0,0,0,0)
  }
 }
 if(id===3&&side&&at>=3&&a.origin&&(press||light)){
  if(press&&travellerWarp(m,p,a.origin)){
   delete buf.special;
   Object.assign(travellerFollow(p,'残照返し','mirror',3,5,25,45,8.5,6.7,-.66),{radial:true});
  }else if(light){
   delete buf.attack;p.vx=0;
   Object.assign(travellerFollow(p,'白夜の針','needle',3,5,24,23,7.3,6,-1.28),{gripX:24,gripY:-48})
  }
 }
 if(id===4&&p.glide&&!p.ground){
  if(light){
   delete buf.attack;p.vx=p.face*7.8;p.vy=1;
   Object.assign(travellerFollow(p,'鉤爪落とし','talon',3,17,28,31,8,6.5,1.2),{talon:true,dropSlam:true,gripX:17,gripY:-1,flight:'spike'})
  }else if(press&&(s.flaps||0)<2&&press.y>-.4){
   delete buf.special;s.flaps=(s.flaps||0)+1;
   if(Math.abs(press.x)>.4)p.face=sign(press.x);
   p.glide=Math.max(16,p.glide-12);p.attack=null;p.vx=p.face*6;p.arc=null;s.flap=9;
   burst(m,p.x,p.y-18,p.f.color,9)
  }
 }
 if(id===5&&s.flag&&special&&press&&at>=1&&(side||a.dir==='neutral')){
  const f=s.flag;
  if(side&&!travellerWarp(m,p,f))return;
  delete buf.special;s.flag=null;
  const swing=travellerFollow(p,side?'帰陣':'緋旗開花',side?'rally':'standard',side?5:10,5,30,side?49:67,side?8:11,7.1,-1.24);
  if(side)swing.radial=true;
  else Object.assign(swing,{pin:{x:f.x,y:f.y-27},remote:true})
 }
 if(id===6&&side&&light&&at>=0){
  delete buf.attack;p.vx*=.2;
  Object.assign(travellerFollow(p,'城門崩し','breaker',6,6,33,35,10,8,-1.19),{gripX:30,gripY:-49,crush:true})
 }
 if(id===7&&side&&light&&!a.spawned&&at<0){
  delete buf.attack;
  Object.assign(a,{royalFan:true,volley:true,blast:0,boltGravity:.025,boltSpeed:11,boltVy:0,boltRadius:6,boltLife:35,dmg:4,k:4.3,label:'三葉散らし'})
 }
}
function travellerTick(m,p,input){
 const a=p.attack,s=p.insignia??={},id=p.f.banner;
 if(s.flap>0){
  if(!p.glide||p.stun||p.ground)s.flap=0;
  else s.flap--
 }
 if(id===8){
  s.cloud=null;
  for(const z of m.bolts)if(z.p===p.i&&z.a.cloud&&!z.a.reflected&&z.life>1){
   if(!input.special||z.life<34)z.parked=true;
   z.vy=z.parked?0:clamp(input.y,-1,1)*4.7;if(z.parked)z.vx=0;
   s.cloud={x:z.x,y:z.y,t:z.life}
  }
 }
 if(!a||p.stun)return;
 const at=a.t-a.start;
 if(a.gripX&&a.dir==='dash'&&at>=0&&at<a.active){
  const u=at/(a.active-1);
  if(id===1)p.vx=a.face*6;
  if(id===2){p.vx*=.38;a.gripY=-58+46*Math.sin(u*Math.PI/2)}
  if(id===3){p.vx=a.face*8;a.gripX=22-39*u}
  if(id===4&&at===0){p.vy=-4.8;p.ground=false;p.groundOn=null;p.coyote=0;p.vx=6*a.face}
  if(id===5){a.gripX=46*Math.cos(Math.PI*2*u);a.gripY=-32+19*Math.sin(Math.PI*2*u)}
  if(id===6)p.vx=5.4*a.face;
  if(id===7&&at===1)p.vx=-6.5*a.face;
  if(id===8){a.gripX=49*Math.cos(Math.PI*2*u);a.gripY=-30-38*Math.sin(Math.PI*2*u)}
 }
 if(a.gripX&&a.dir==='side'&&a.kind==='attack'){
  if(id===8){const u=clamp(at/a.active,0,1);a.gripX=31+42*Math.sin(Math.PI*u);a.gripY=-55+48*u}
  if(id===3&&at===4)p.vx=a.face*4;
  if(id===7&&at===0)p.vx=-a.face*4.5;
  if(id===5&&at===0)p.vx=a.face*4
 }
 if(a.kind!=='special'||a.motion)return;
 if(a.dir==='up'&&at>=0&&at<a.active){
  if(id===1&&at===0)p.vx=clamp(input.x||a.aim,-1,1)*9;
  if(id===5&&s.flag){
   const dx=s.flag.x-p.x;
   if(dx*input.x>=0)p.vx+=clamp(dx*.08-p.vx,-1.8,1.8)
  }
  if(id===7&&at===0){
   m.bolts.push({x:p.x+a.face*13,y:p.y-12,vx:a.face*6.4,vy:9,gravity:.1,style:'ray',r:6,life:22,p:p.i,
    a:{label:'梢渡り・落葉',kind:'special',remote:true,dir:'down',face:a.face,dmg:4,k:4.5,growth:.048,angle:.65,flight:'arc',leaf:true}})
  }
 }
 if(id===2){
  if(a.hip&&!a.air&&!a.landed&&a.t===0){p.vy=-7.5;p.arc=null}
  if(a.fuseShot&&at===0||a.holdMax&&!a.released&&input.special&&(a.held===15||a.held===31)){
   s.heat=Math.min(3,(s.heat||0)+1);burst(m,p.x,p.y-35,'#ff873a',6)
  }
 }
 if(id===5&&a.mound&&p.ground&&at===0&&!m.course){
  const z=p.groundOn,index=m.stage.platforms.indexOf(z);
  if(z&&index>=0&&z.tempOwner==null&&z.w>=30){
   const dx=clamp(p.x+a.face*40-z.x,12,z.w-12);
   s.flag={x:z.x+dx,y:z.y,dx,w:z.w,index,life:360}
  }
 }
 if(id===6&&a.reserve&&at===0&&!a.discharged){
  a.discharged=true;
  const n=a.reserve;
  m.bolts.push({x:p.x+a.face*40,y:p.y-24,vx:a.face*(6+1.6*n),vy:0,gravity:0,style:'ray',r:10+4*n,life:12+5*n,p:p.i,
   a:{label:'盾圧波',kind:'special',remote:true,dir:'side',face:a.face,dmg:3+2*n,k:4.7+n,growth:.076,angle:-.48,flight:'drive',shockwave:true}})
 }
 if(id===7){
  if(a.dir==='neutral'&&a.projectile&&!a.spawned){
   if(at<0&&input.special&&(a.sighting||Math.abs(input.y)>.35)){
    a.sighting=true;a.pitch=clamp(input.y,-1,1);
    if(at===-1&&(a.aimTime||0)<54){a.aimTime=(a.aimTime||0)+1;a.t--}
   }
   if(a.sighting){a.boltVy=a.pitch*10;a.boltSpeed=15.8+(a.aimTime||0)*.08;a.dmg=6.2+(a.aimTime||0)*.075}
  }
  if(a.volley&&at===0){
   p.ground=false;p.groundOn=null;p.coyote=0;p.arc=null;p.vy=-5.4;p.vx=-a.face*7.5
  }
 }
}
function travellerMeter(p){
 const s=p.insignia||{},a=p.attack;
 switch(p.f.banner){
  case 1:return s.wing?['銀翼  必殺で跳躍',100*s.wing/94]:a?.motion==='vault'?['弱で急降下',100]:[s.vaulted?'着地で回復':'穂先狙い',0];
  case 2:return [s.heat===3?'下必殺  大噴火':'蓄熱 '+(s.heat||0)+'/3',(s.heat||0)*100/3];
  case 3:return a?.origin?['必殺 戻る／弱 突く',100*(1-a.t/a.end)]:['残像',0];
  case 4:return [p.glide?'弱で急襲':'黒羽 '+(2-(s.flaps||0))+'/2',100-50*(s.flaps||0)];
  case 5:return s.flag?['戦旗 '+(s.flag.life/60).toFixed(1)+'秒',s.flag.life/3.6]:['下必殺で戦旗',0];
  case 6:return ['盾圧 '+(s.shields||0)+'/3',(s.shields||0)*100/3];
  case 7:return a?.sighting?['照準  離して射撃',(a.aimTime||0)*100/54]:a?.volley?['三葉散らし',100]:['弓  上下で照準',0];
  case 8:return s.cloud?['通常必殺で起爆',s.cloud.t*100/70]:['雷雲待機',0]
 }
}
function travellerFX(c,p,m){
 const id=p.f.banner,s=p.insignia||{},a=p.attack;
 const col=p.f.color,gold='#ffecaa',d=p.face||1,x=p.x,y=p.y;
 const quiet=TRAVEL_REDUCED?.matches||typeof gameUI!=='undefined'&&gameUI.prefs.Particles===false;
 const t=quiet?0:m.frame||0,pulse=Math.sin(t*.13);
 c.save();
 function flag(x,y){
  line(c,x,y,x,y-88,'#362339',5);line(c,x,y,x,y-88,gold,1.5);
  c.fillStyle='#aa2437';c.strokeStyle=gold;c.lineWidth=1.2;
  c.beginPath();c.moveTo(x,y-83);c.quadraticCurveTo(x+24,y-90+6*pulse,x+54,y-79-6*pulse);
  c.lineTo(x+38,y-68);c.lineTo(x+53,y-56-6*pulse);c.quadraticCurveTo(x+26,y-63+6*pulse,x,y-56);c.closePath();c.fill();c.stroke();
  arcana.stamp(c,12,x+15,y-70,19,19,t*.02)
 }
 if(s.flag)flag(s.flag.x,s.flag.y);
 if(a?.pin){
  const z=a.pin,q=Math.min(1,a.t/a.start);
  flag(z.x,z.y+27);circle(c,z.x,z.y,a.r,'#df23352e',gold,2);
  circle(c,z.x,z.y,Math.max(1,a.r*(1-q)),null,col,2);
  if(q===1)arcana.stamp(c,16,z.x,z.y,156,156,t*.31)
 }
 if(a?.origin){
  const q=a.origin;
  line(c,x,y-32,q.x,q.y-32,col+'9a',1.4);
  circle(c,q.x,q.y-26,29,'#95fbe51a',col,1.2);
  arcana.stamp(c,4,q.x,q.y-26,55,55,t*.11,.74)
 }
 if(s.flash){
  const z=s.flash,q=z.life/12,r=z.r*(1-.38*q*q);
  circle(c,z.x,z.y,r,null,col,2*q);
  arcana.stamp(c,id===2?16:17,z.x,z.y,2.35*r,2.35*r,t*.14,q);
  if(!quiet)arcana.stamp(c,30,z.x,z.y,r*1.7,r*1.7,-t*.21,q*.67)
 }
 if(s.cloud){
  const z=s.cloud;
  circle(c,z.x,z.y,23+2*pulse,'#7adcff27',col,1);
  arcana.stamp(c,1,z.x,z.y,51,51,-t*.14)
 }
 if(a?.sighting&&!a.spawned){
  const vx=(15.8+(a.aimTime||0)*.08)*a.face,vy=a.pitch*10;
  for(let n=1;n<=8;n++)circle(c,x+a.face*27+vx*n*1.65,y-24+vy*n*1.65,n===8?5:1.8,n===8?null:gold,col,1);
 }
 if(a?.gripX!=null&&a.t>=a.start-3&&a.t<a.start+a.active){
  const X=x+a.gripX*a.face,Y=y+a.gripY,live=a.t>=a.start;
  c.globalAlpha=live?.94:.37;
  line(c,x,y-32,X,Y,col,2);
  const style=[0,29,16,29,25,23,28,20,1][id];
  arcana.stamp(c,style,X,Y,a.r*2.6,a.r*2.6,Math.atan2(a.gripY+32,a.gripX),1,a.face);
  c.globalAlpha=1
 }
 if(a?.eruption&&a.t<a.active)for(let j=-2;j<=2;j++)
  arcana.stamp(c,16,x+j*37,y-30+5*Math.abs(j),65,125,-1.4+j*.28);
 if(quiet){c.restore();return}
 c.translate(x,y);c.scale(d,1);
 if(s.wing)for(let j=0;j<2;j++)arcana.stamp(c,9,-24-j*5,-50+j*12,47,47,2.7+pulse*.27);
 if(s.heat)for(let j=0;j<s.heat;j++)arcana.stamp(c,0,-24-j*4,-19-16*j+pulse*3,20,20,-1.1+t*.04);
 if(id===4&&p.glide)for(let j=0;j<2-(s.flaps||0);j++)arcana.stamp(c,36,-35-j*12,-57+4*pulse,28,28,2.5);
 if(s.shields||a?.reserve)for(let j=0;j<(s.shields||a.reserve);j++)arcana.stamp(c,45,29+2*pulse,-16-j*17,15,17);
 if(id===8)arcana.stamp(c,46,7,-71+3*pulse,28,28,t*.045);
 c.restore()
}
export function installTravellerArts(hook,client){
 const runtime=[travellerTilt,travellerBegin,travellerCharge,travellerHit,travellerLand,travellerFollow,travellerWarp,travellerInput,travellerTick];
 hook('function arenaStart(m,p,a){','const TRAVEL_TILTS='+JSON.stringify([tilts,dashes])+';\n'+runtime.join('\n')+'\nfunction arenaStart(m,p,a){if(p.f.banner)travellerBegin(m,p,a);');
 hook('function respawn(m,p){','function respawn(m,p){if(p.f.banner)p.insignia=null;');
 hook('h={x:b.x,y:b.y,r:b.a.blast};b.life=0;',`h={x:b.x,y:b.y,r:b.a.blast};b.life=0;
   if((b.a.cloud||b.a.fuseShot)&&!b.a.reflected&&p.insignia){
    p.insignia.flash={...h,life:12};p.insignia.cloud=null
   }`);
 hook('function hitbox(p,a){',`function hitbox(p,a){
 if(a.pin)return {x:a.pin.x,y:a.pin.y,r:a.r};
 if(a.gripX!=null)return {x:p.x+a.face*a.gripX,y:p.y+a.gripY,r:a.r};`);
 hook('if(p.buffer.edict)awaken(m,p);','if(!p.legacyArena&&p.f.banner)travellerInput(m,p);if(p.buffer.edict)awaken(m,p);');
 hook("if(k==='attack'&&!p.legacyArena&&!p.ground&&(p.attack||","if(k==='attack'&&!p.legacyArena&&!p.ground&&(p.attack&&!(p.f.banner&&p.attack.kind==='special')||");
 hook('function arenaTick(m,p,input){','function arenaTick(m,p,input){if(p.f.banner)travellerTick(m,p,input);');
 hook('let trueCombo=def.stun','if(att.f.banner&&!att.legacyArena)travellerHit(m,att,a);let trueCombo=def.stun');
 hook('function registerParry(m,att,def){','function registerParry(m,att,def){travellerCharge(def,2);');
 hook('function blockImpact(m,att,def,a){','function blockImpact(m,att,def,a){travellerCharge(def,1);');
 hook('lightMove(p,a,jabIndex);liftMove(p,a)','lightMove(p,a,jabIndex);liftMove(p,a);if(p.f.banner)travellerTilt(p,a)');
 hook('p.vy=y>.4?7:y<-.4?.15:1.25;', 'p.vy=p.insignia?.flap>0?-6.6:y>.4?7:y<-.4?.15:1.25;');
 hook('if(wasGround&&!p.ground)p.jumps=',"if(!wasGround&&p.ground&&p.attack?.landed)travellerLand(m,p,p.attack);if(wasGround&&!p.ground)p.jumps=");
 if(!client)return;
 hook('function arenaMeter(p){',"const TRAVEL_REDUCED=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');const TRAVEL_LESSONS="+JSON.stringify(lessons)+';\n'+travellerMeter+'\nfunction arenaMeter(p){if(p.f.banner)return travellerMeter(p);');
 hook('function arenaFX(c,p,m){',travellerFX+'\nfunction arenaFX(c,p,m){if(p.f.banner)travellerFX(c,p,m);')
}
