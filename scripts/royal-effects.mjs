// Render after the combatants, while world coordinates are still active.
export function royalEffects(m,c,camera,cameraY){
 if(!m.players.some(p=>p.f.regalia||p.sealed))return;
 const quiet=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tau=Math.PI*2;
 function path(points,color,width=0){
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  else{c.closePath();c.fillStyle=color;c.fill()}
 }
 function ring(r,col,w=1,start=0,end=tau){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,start,end);c.stroke()
 }
 function sword(id,L){
  const color=ROYAL_BLADES[id][1];c.save();c.scale(L/54,L/54);
  c.shadowColor=color;c.shadowBlur=8;
  const profiles=[[],[[0,0],[18,-6],[17,-2],[37,-7],[31,-1],[54,0],[22,5],[26,0],[8,4]],
   [[0,0],[8,-6],[6,-2],[28,-6],[25,-2],[43,-4],[54,0],[25,5],[8,5]],
   [[0,0],[9,-6],[39,-3],[54,0],[39,3],[9,6]],
   [[0,0],[12,-4],[42,-3],[54,-10],[39,0],[10,5]]];
  path(profiles[id],color);path([[0,-1],[20,-2],[51,id===4?-8:0],[13,2]],'#fffde9');
  if(id===4)path([[4,6],[30,4],[44,0],[24,7]],color);
  path([[2,-9],[0,0],[2,9],[-3,3],[-12,1],[-12,-1],[-3,-3]],'#ffdd91');
  path([[-5,0],[0,-3],[5,0],[0,3]],color);c.restore()
 }
 function wheel(p){
  const w=m.stage.width||960,s=w/960;
  const px=(p.x-camera)/s,py=(p.y-cameraY)/s;
  const x=clamp(px+(py<310?(px>480?-145:145):0),116,844),y=clamp(py-184,121,402);
  c.save();c.translate(camera+x*s,cameraY+y*s);c.scale(s,s);
  const data=SKY_ARTS[p.f.regalia];
  const sel=p.attack.choice,ink=ROYAL_BLADES[sel||0][1];
  ring(52,'#060814eb',96);ring(100,'#c4a261');ring(96,'#f8e6ac6d');
  for(let j=1;j<=4;j++){
   const angle=(j-2)*Math.PI/2,col=ROYAL_BLADES[j][1],on=j===sel;
   c.save();c.rotate(angle);
   ring(65,on?col+'55':'#d5dfff0e',58,-.75,.75);
   ring(94,on?col:col+'80',on?5:1,-.74,.74);
   c.translate(68,0);c.rotate(-angle);c.textAlign='center';
   c.font='bold 18px sans-serif';c.fillStyle=on?'#ffffff':col;
   const cooldown=data?p.artLocks?.[j-1]:j===2&&!p.heavyBank?p.fireLock:0;
   c.fillText(data?data[j-1].name:ROYAL_BLADES[j][0],0,0,76);
   c.font='bold 13px sans-serif';c.fillStyle=col;c.fillText(cooldown?Math.ceil(cooldown/60)+'秒':data?data[j-1].tag:j===2&&p.heavyBank?'強打×'+p.heavyBank:ROYAL_BLADES[j][2],0,17,70);
   c.restore()
  }
  ring(34,ink,1.4);
  if(data){c.font="bold 19px serif";c.fillStyle=ink;c.textAlign="center";c.fillText("奥義",0,7)}else if(sel){c.save();c.rotate(-.82);c.translate(-14,0);sword(sel,40);c.restore()}
  c.textAlign='center';c.fillStyle='#0c0d19ee';c.fillRect(-98,103,196,24);
  c.font='bold 14px sans-serif';c.fillStyle='#ffeec4';c.fillText('離して決定　ガードで取消',0,120);
  c.restore()
 }
 for(const p of m.players){
  if(p.dead||!p.lives)continue;
  const id=p.f.regalia,a=p.attack,t=quiet?0:m.frame;
  if(!id&&!p.sealed)continue;
  const col=p.blade?ROYAL_BLADES[p.blade][1]:p.f.color;
  if(a?.count&&a.sky===1&&a.t<a.start){
   for(let i=0;i<a.count;i++){
    c.save();c.translate(a.targetX+(i-(a.count-1)/2)*a.spread,a.targetY-6);
    path([[-a.radius,0],[0,-227],[a.radius,0]],col+'44');
    c.scale(1,.32);ring(a.radius+7,col,3);ring(a.radius+7, '#fff',4,-1.57,-1.57+tau*a.t/a.start);c.restore()
   }
  }
  c.save();c.translate(p.x,p.y-33);
  if(p.shift){
   c.save();c.translate(p.shift.x-p.x,p.shift.y-p.y);c.scale(.35,1);c.globalAlpha*=p.shift.left/14;
   ring(50,col,6);ring(39,'#fff',2);ring(20,'#170925cb',32);c.restore()
  }
  if(id===3&&!p.drawLock&&m.players.some(o=>o!==p&&!o.dead&&o.lives>0&&
    (!m.rule||p.team!==o.team)&&Math.hypot(o.x-p.x,o.y-p.y)<=240)){
   c.save();c.translate(0,32);c.scale(1,.24);
   ring(37,'#e7ceff',4);ring(42,col,2);c.restore()
  }
  if(p.genesis){
   c.save();
   const u=quiet?.75:1-p.genesis%18/18,r=p.genesis<=18?135:101;
   c.rotate(t*.038);ring(r,col+'92',1.6);ring(r*(.35+.65*u),'#fff7cb',2);
   for(let j=0;j<6;j++){
    c.rotate(tau/6);
    if(j<Math.ceil(p.genesis/18)){
     path([[r-18,0],[r,-7],[r+17,0],[r,7]],col);
     path([[r-8,0],[r,-3],[r+9,0],[r,3]],'#fffbe2')
    }
    ring(r-6,col,3,-.37,.37)
   }
   c.restore()
  }
  if(a?.edict&&a.t<a.start+a.active){
   const u=clamp(a.t/a.start,0,1),v=clamp((a.t-a.start)/a.active,0,1);
   c.save();
   if(a.snare){
    c.translate(a.targetX-p.x,a.targetY-p.y+6);
    const r=a.r*(1-.62*v);
    ring(a.r,'#ffb6c6',1.6);ring(a.r+4,'#ff487d',4,-1.57,-1.57+u*tau);
    c.rotate(-t*.037);
    for(let j=0;j<8;j++){
     c.rotate(tau/8);
     path([[r,0],[0,r],[-r,0]],'#ff5788bc',2);
     path([[r-9,0],[r+9,4],[r+19,0],[r+9,-4]],'#ffe4ce')
    }
   }else if(a.action==='edictVolley'&&id===3){
    for(const d of [-1,1]){
     c.save();c.translate(clamp(a.targetX+d*155,8,(m.stage?.width||960)-8)-p.x,a.targetY-p.y+5);
     c.scale(.36,1);ring(57*u,'#140921',36*u+1);ring(64*u,col,6);ring(47*u,'#fff3ff',3);c.restore()
    }
   }else if(a.bind){
    c.rotate(-t*.04);ring(a.r*u,col+'ac',2);ring(a.r*u*.96,'#f2deff',1);
    for(let j=0;j<12;j++){
     c.rotate(tau/12);path([[a.r*u-16,0],[a.r*u,3],[a.r*u+5,0],[a.r*u,-3]],col)
    }
    path([[0,-a.r*.8*u],[0,0],[a.r*.5*u,0]],'#fff3ff',3)
   }else if(a.restore||id===5&&a.ward){
    c.scale(a.face,1);c.translate(30,0);c.scale(.46,1);
    ring(65,col,6);ring(57,'#fff6df',3);c.rotate(t*.09);
    for(let j=0;j<6;j++){c.rotate(tau/6);path([[56,0],[-28,48]],col,2)}
   }else if(id===2&&a.edict===3||id===6&&a.edict===1){
    for(let j=0;j<3;j++)ring(a.r*(.21+.78*u)*(1-j*.12),j===1?'#ffe8ab':col,2+j);
    if(id===6){ring(38*u,'#100724',48*u+1);ring(62*u,'#fff4c2',3)}
   }
   c.restore()
  }
  if(a?.rite==='gravity'&&a.t<a.start){
   c.save();c.rotate(t*.09);const r=25+a.t*1.7;
   ring(r*.46,'#14052dbb',r*.9);ring(r,col,4);
   for(let i=0;i<6;i++){c.rotate(tau/6);ring(r+12+i%2*29,'#f5edffbb',3,0,.8)}
   c.restore()
  }
  if(p.orbit){
   for(let j=0;j<Math.ceil(p.orbit/36);j++){
    const x=t*.07+j*tau/3;
    c.save();c.translate(Math.cos(x)*69,Math.sin(x)*41-15);
    c.shadowBlur=12;c.shadowColor=col;ring(9,col,5);ring(4,'#fff7e8',8);c.restore()
   }
  }
  if(p.fury||p.soar||p.blade===1&&Math.abs(p.vx)>5){
   c.save();c.scale(-p.face,1);
   for(let j=0;j<4;j++){
    const x=32+(t*3+j*19)%50,y=j*13-24;
    path([[9,y],[x,y-2],[x+22,y+2]],j%2?col:'#ffefd9c0')
   }
   c.restore()
  }
  if(id===6&&p.heavyBank>5){
   c.save();c.translate(0,43);
   path([[-40,0],[-30,-12],[30,-12],[40,0],[30,12],[-30,12]],'#160c28ef');
   path([[-40,0],[-30,-12],[30,-12],[40,0],[30,12],[-30,12],[-40,0]],'#fcd98e',1.5);
   c.textAlign='center';c.fillStyle='#ffe8ab';c.font='bold 17px sans-serif';
   c.fillText('強×'+p.heavyBank,0,6,59);c.restore()
  }else if(p.blade===2||p.heavyBank&&id===6){
   c.save();c.translate(-26,39);
   for(let i=0;i<5;i++){
    path([[-5,0],[0,-6],[5,0],[0,6]],i<p.heavyBank?col:'#1d122c');
    path([[-5,0],[0,-6],[5,0],[0,6],[-5,0]],'#fff2d9',1);c.translate(13,0)
   }
   c.restore()
  }
  if(id===1&&a?.edict===3||a?.rite==='mend'){
   c.save();c.scale(1,.32);
   for(let j=0;j<3;j++){
    const u=(a.t+j*10)%30/30;
    c.save();c.globalAlpha*=1-u;c.translate(0,90-u*315);
    ring(63+u*32,'#9cffec',5);ring(68+u*32,'#fff9df',2);c.restore()
   }
   c.restore()
  }
  if(p.gate&&a?.sky===2){
   c.save();c.translate(p.gate.x-p.x,p.gate.y-p.y);c.scale(.48,1);
   ring(33,'#0f031fbb',55);ring(55,col,4);ring(47,'#fff7ea',2,t*.15,t*.15+3);c.restore()
  }
  const target=m.players[p.thread?.target];
  if(target){
   const dx=target.x-p.x,dy=target.y-p.y;
   if(id===4){
    c.strokeStyle='#f95473';c.lineWidth=2.5;c.beginPath();c.moveTo(0,0);
    c.quadraticCurveTo(dx*.5,dy*.5+14*Math.sin(t*.32),dx,dy);c.stroke()
   }
   c.save();c.translate(dx,dy);c.rotate(t*.08);
   for(let j=0;j<3;j++){c.rotate(tau/3);ring(41,col,3,-.8,.43);path([[31,0],[52,4],[52,-4]],col)}
   c.restore()
  }
  if(a?.pursuit!=null&&a.t<a.start+4){
   const dx=a.fromX-p.x,dy=a.fromY-p.y;
   for(const d of [-6,0,6])path([[dx,dy],[0,d*2],[8,d]],d?col+'b0':'#fff3c2',d?2:4)
  }
  if(a?.plunge&&!a.bounced){
   for(const d of [-1,1])path([[0,47],[d*49,-68],[d*12,-21]],col+'a0')
  }
  for(let j=0;j<p.suns;j++){
   c.save();c.rotate(t*.05+tau*j/3);c.translate(62,0);
   c.shadowBlur=12;c.shadowColor=col;ring(7,'#fff9df',9);ring(13,col,2);c.restore()
  }
  if(a?.sky===2&&a.t>=a.start&&a.t<a.start+a.active){
   c.save();c.scale(a.face,1);
   for(let n=-2;n<=2;n++){const y=n*12;path([[-120+Math.abs(y)*2,y*1.7],[8,y-3],[50,y*.4],[6,y+4]],n?col+'9a':'#fff7be')}
   c.restore()
  }
  if(a?.solar&&!a.released||id===6&&a?.wheel&&a.choice===3&&a.focus<31){
   c.save();c.rotate(t*.07);
   for(let i=0;i<6;i++){c.rotate(tau/6);ring(155-i%2*26,col+'ab',3,-.3,.37)}
   c.restore()
  }
  if(p.sealed){
   c.save();c.rotate(t*.023);const tint=p.sealTint;
   ring(39,tint,1.6);ring(44,tint+'9e');
   for(let j=0;j<8;j++){
    c.rotate(tau/8);path([[29,0],[42,-4],[52,0],[42,4]],tint);
    path([[0,0],[41,0]],tint+'80',1)
   }
   c.restore()
  }
  if(p.royalCharge||p.bladeFlash){
   c.save();c.scale(1,.24);c.translate(0,113);c.rotate(t*.045);
   for(let j=0;j<6;j++){c.rotate(tau/6);ring(47,col,4,0,.84)}
   ring(38,'#fff3c2',2);c.restore()
  }
  if(p.blade&&!p.stun&&!p.dodge&&!p.guard&&!a?.wheel){
   c.save();c.scale(a?.face||p.face,1);
   const q=a?clamp((a.t-a.start+2)/(a.active+3),0,1):0;
   c.translate(12,1);
   c.rotate(!a?.r? .68:a.dir==='up'?-1.35+q*.6:a.dir==='side'?-.15:-1.35+q*2.24);
   c.shadowBlur=quiet.matches?0:10;c.shadowColor=col;
   const length=p.blade===4?78:p.blade===2?65:54;
   sword(p.blade,length);
   if(p.blade===1&&!quiet.matches){
    const d=Math.sin(t*.66)*7;path([[6,0],[22,d+4],[26,-d],[length+5,1]],'#ede3ff',1.5)
   }
   c.restore()
  }
  if(a?.royalSeries&&a.t>=a.start&&a.t<=a.start+a.active){
   c.save();c.scale(a.face,1);
   const q=quiet?.5:(a.t-a.start)%a.repeatEvery/a.repeatEvery;
   if(a.dir==='up')c.rotate(-1.57);
   c.shadowColor=col;c.shadowBlur=7;
   for(let j=0;j<3;j++){
    c.save();c.translate(-16*j,0);c.scale(1,.82-j*.11);
    c.globalAlpha=1-j*.25;
    const end=-.48+q*2.8;
    ring(a.r+6,col,j?3:6,end-2.25,end);ring(a.r+9,'#fffbdc',1.75,end-1.72,end);
    c.restore()
   }
   c.restore()
  }
  if(a?.kind==='heavy'||a?.holdMax&&a.held||a?.decree){
   const q=clamp((a.held||a.t)/(a.holdMax||a.start),0,1);
   if(a.t<a.start){
    c.save();c.rotate(-t*.055);ring(46-q*14,col,1.5);
    for(let j=0;j<10;j++){
     c.rotate(tau/10);path([[28,0],[47+25*q,-2],[64+19*q,0],[47+25*q,2]],col+'d9')
    }
    c.restore()
   }
  }
  c.restore();
  const h=p.royalImpact;
  if(!h)continue;
  c.save();c.translate(h.x,h.y);c.rotate(h.angle);
  const q=quiet?.65:1-h.t/(h.finisher?24:15),R=(h.big?116:78)*(.38+.62*Math.sqrt(q));
  if(h.finisher){
   c.save();c.globalAlpha=1-q*q;
   const glow=c.createRadialGradient(0,0,3,0,0,145);
   glow.addColorStop(0,h.col+'cd');glow.addColorStop(.4,h.col+'4a');glow.addColorStop(1,h.col+'00');
   c.fillStyle=glow;c.fillRect(-146,-146,292,292);
   c.shadowBlur=12;c.shadowColor=h.col;
   if(id===1||id===4){
    // Two crossing blades, followed by a delayed white-gold cut.
    for(const tilt of [-.77,.77,0]){
     c.save();c.rotate(tilt);
     const length=(tilt?175:263)*(.66+q);
     path([[-length,0],[-15,-9],[length,0],[15,9]],h.col);
     path([[-length,0],[-8,-4],[length,0],[8,4]],'#ffffea');c.restore()
    }
   }else if(id===2||id===5){
    c.rotate(-.7);
    for(const n of [-1,0,1]){
     c.save();c.translate(0,n*35);c.rotate(n*.18);
     const r=123+q*70;
     c.fillStyle='#ff5b19';c.beginPath();c.moveTo(-r,-30);c.quadraticCurveTo(0,38,r,-40);c.quadraticCurveTo(0,86,-r,-30);c.fill();
     c.fillStyle='#fff4b1';c.beginPath();c.moveTo(-r,-30);c.quadraticCurveTo(0,44,r,-40);c.quadraticCurveTo(0,67,-r,-30);c.fill();
     c.restore()
    }
   }else{
    const r=64*(1-q*.75);
    c.fillStyle='#090316';c.beginPath();c.arc(0,0,r,0,tau);c.fill();ring(r,'#fff5ff',3);
    for(let j=0;j<3;j++){
     c.save();c.rotate(j*Math.PI/3+q*2.4);c.scale(1,.22);
     ring(108+q*67,h.col,6);ring(113+q*67,'#fffaff',2);c.restore()
    }
   }
   c.restore()
  }
  c.globalAlpha=(1-q)*.94;
  ring(R,h.col,2);ring(R*.8,h.col+'60',7);
  for(let j=0;j<(quiet?8:18);j++){
   c.save();c.rotate(j*2.39996);
   const r=R*(.62+.13*(j%6)),i=R*q*.87;
   path([[i,0],[r*.7,-1.8],[r*1.42,0],[r*.7,1.8]],j%3?h.col:'#fffac3');
   c.restore()
  }
  c.shadowColor=h.col;c.shadowBlur=12;
  for(const d of [-.35,.35]){
   c.save();c.rotate(d);path([[-R,0],[0,-4],[R*1.9,0],[0,4]],'#fffbe4');c.restore()
  }
  c.restore()
 }
 for(const p of m.players)if(p.attack?.wheel&&!p.dead)wheel(p)
}
