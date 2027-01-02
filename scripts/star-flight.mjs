// Serialized by dragon.mjs. The course and ghost use simulation ticks, never wall time.
export function flight(day=0,sound=()=>{},best=null){
 let seed=day||403;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const gates=[],trace=[];
 const finish=780+23*480+320;
 const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
 let height=270;
 for(let i=0;i<24;i++){
  const fork=i%4===3;
  if(i)height=clamp(height+(random()>.5?1:-1)*(75+Math.round(random()*85)),105,435);
  const bonus=fork?height+(height>270?-1:1)*182:0;
  // The mine is on the approach, never in a ring. Keep the opening clear.
  const mine=i>1&&!fork&&i%3!==1?clamp(Math.round((height+gates[i-1].y)/2),115,425):0;
  gates.push({x:780+i*480,y:height,bonus,mine})
 }
 const blue={y:270,vy:0,cd:[0,0,0]},s={blue,gates,finish,day,trace,best,
  time:0,distance:0,passed:0,hits:0,gold:0,chain:0,penalty:0,result:'',
  boost:0,brake:0,shield:0,hit:0,wind:0,label:'',flash:0};
 function cue(text,freq){s.label=text;s.flash=36;sound(freq)}
 function tick(x=0,y=0,button=-1){
  if(s.result)return;
  s.time++;
  for(const k of ['boost','brake','shield','wind','hit','flash'])if(s[k])s[k]--;
  for(let i=0;i<3;i++)if(blue.cd[i])blue.cd[i]--;
  if(button>=0&&button<3&&!blue.cd[button]){
   blue.cd[button]=[180,108,210][button];
   if(button===0){s.boost=42;s.brake=0}
   if(button===1){s.brake=42;s.boost=0}
   if(button===2)s.shield=65;
   sound([490,260,680][button])
  }
  blue.vy=blue.vy*.72+clamp(y,-1,1)*1.88;
  blue.y=clamp(blue.y+blue.vy,48,492);
  const speed=5+Math.min(2,Math.floor(s.passed/8))*.65+clamp(x,-1,1)*.9;
  s.distance+=s.brake?2.8:speed+(s.boost?4:0)+(s.wind?2:0);
  if(s.time%6===1)trace.push(Math.round(s.distance),Math.round(blue.y));
  const g=gates[s.passed];
  if(g){
   if(g.mine&&!g.broken&&Math.hypot(g.x-230-s.distance,g.mine-blue.y)<48){
    g.broken=true;
    if(s.shield){s.shield=0;s.wind=48;cue('反射加速',750)}
    else{s.hit=26;s.chain=0;s.penalty+=90;cue('衝突　+1.5秒',120)}
   }
   if(s.distance>=g.x){
    s.passed++;
    const gold=g.bonus&&Math.abs(blue.y-g.bonus)<=43;
    if(gold||Math.abs(blue.y-g.y)<=68){
     s.hits++;s.chain++;
     if(gold){s.gold++;s.wind=80;blue.cd[0]=0}
     else if(s.chain%4===0)s.wind=40;
     cue(gold?'金環　加速！':s.chain%4===0?'連続加速！':s.chain+' 連環',gold?880:550)
    }else{s.chain=0;s.penalty+=120;cue('通過失敗　+2秒',170)}
   }
  }
  if(s.distance>=finish){
   s.score=s.time+s.penalty;
   s.result=s.hits===24?'全環制覇':s.hits>=18?'完走':'記録なし';
   sound(s.hits>=18?880:240)
  }
 }
 return {s,tick}
}

// Draw only nearby gates, one sprite for the rider and at most one ghost.
export function paintFlight(c,s,atlas){
 const {distance:d,time:t,blue}=s;
 const cyan='#83faff',gold='#ffe390',red='#ff795f';
 c.clearRect(0,0,960,540);
 function line(x,y,a,b,color,width){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function oval(x,y,w,h,color,width){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  else{c.fillStyle=color;c.fill()}
 }
 for(let i=0;i<36;i++){
  const x=990-((i*151+d*(.35+i%4*.18))%1080),y=42+i*157%474;
  line(x,y,x+(s.boost||s.wind?78:18),y,'#f1fdff70',1+i%2)
 }
 function ring(x,y,rare){
  const h=rare?43:68,col=rare?gold:cyan;
  oval(x,y,27,h,rare?'#f0ac3152':'#0ddaf338');
  oval(x,y,32,h+6,'#061129cb',9);
  oval(x,y,32,h+6,col,5);
  oval(x,y,41,h+14,col,1.5);
  for(let i=0;i<6;i++){
   const a=t*.045+i*Math.PI/3;
   oval(x+41*Math.cos(a),y+(h+14)*Math.sin(a),4,5,'white')
  }
  line(x-8,y-12,x+6,y,col,5);line(x+6,y,x-8,y+12,col,5)
 }
 const origin=184;
 for(let i=Math.max(0,s.passed-1);i<s.gates.length;i++){
  const g=s.gates[i],x=origin+g.x-d;
  if(x>1250)break;
  if(g.mine&&!g.broken){
   c.save();c.translate(x-230,g.mine);c.rotate(t*.032);
   oval(0,0,48,48,'#f031323a');
   c.beginPath();
   for(let j=0;j<16;j++){
    const a=j*Math.PI/8,r=j%2?19:43;
    c.lineTo(Math.cos(a)*r,Math.sin(a)*r)
   }
   c.closePath();c.fillStyle='#411833';c.fill();c.strokeStyle=red;c.lineWidth=4;c.stroke();
   oval(0,0,11,11,red);oval(0,0,5,5,'#fff');c.restore()
  }
  if(x>1010)continue;
  if(i<s.passed)c.globalAlpha=.28;
  ring(x,g.y,false);if(g.bonus)ring(x,g.bonus,true);
  c.globalAlpha=1
 }
 const end=origin+s.finish-d;
 if(end<970){
  for(let i=0;i<26;i++){
   c.fillStyle=i%2?'#ffe4a3':'#fff';
   c.fillRect(end+i%2*14,i*21,14,21)
  }
 }
 function drake(x,y,ghost){
  c.save();c.translate(x,y);
  if(ghost)c.globalAlpha=.38;
  else c.rotate(blue.vy*.038);
  const frame=[0,1,2,3,2,4][Math.floor(t/5)%6];
  if(atlas.naturalWidth)c.drawImage(atlas,frame%3*240,Math.floor(frame/3)*240,240,240,-83,-83,166,166);
  else oval(0,0,25,18,ghost?gold:cyan);
  c.restore()
 }
 // Show the pace marker even if the two riders overlap or fly far apart.
 if(s.best&&t){
  const n=Math.floor((t-1)/6)*2,b=s.best.trace,u=(t-1)%6/6;
  if(n+3<b.length){
   const x=origin+b[n]+(b[n+2]-b[n])*u-d;
   const y=b[n+1]+(b[n+3]-b[n+1])*u;
   const pin=Math.max(49,Math.min(x,911));
   if(x>-90&&x<1050){
    drake(x,y,true);
    line(x-80,y,x-40,y,'#d7b8ffb0',3)
   }
   const tag=y>95?y-62:y+62;
   c.fillStyle='#190e35c9';c.fillRect(pin-45,tag-17,90,34);
   c.font='bold 23px serif';c.textAlign='center';c.fillStyle='#efdfff';
   c.fillText(x<0?'◀ 残影':x>960?'残影 ▶':'残影',pin,tag+8)
  }
 }
 if(s.boost||s.wind)for(let j=-1;j<=1;j++)line(0,blue.y+j*17,origin,blue.y+j*11,'#ffe9a57a',7);
 if(s.shield||s.hit){
  oval(origin,blue.y,61,61,s.hit?'#ef41284d':'#45caff33');
  oval(origin,blue.y,61,61,s.hit?red:cyan,4)
 }
 drake(origin,blue.y,false);
 oval(origin,blue.y,9,9,'#071525');oval(origin,blue.y,5,5,'white');
 line(0,5,960,5,'#081421',10);line(0,5,960*d/s.finish,5,gold,10);
 if(s.brake){
  for(let i=0;i<3;i++)line(origin-99-i*13,blue.y-25,origin-99-i*13,blue.y+25,cyan,4)
 }
 if(s.flash){
  c.fillStyle='#071328dc';c.fillRect(338,22,284,48);
  c.fillStyle=s.hit||!s.chain?red:gold;c.font='bold 29px serif';c.textAlign='center';
  c.fillText(s.label,480,56)
 }
}
