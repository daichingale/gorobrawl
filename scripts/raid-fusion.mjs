// The server counts down 672 → 132, then hands off to the regular title card.
// Keep the film stateless so late spectators and reconnects see the same cut.
export function paintFusion(c,s,raidImages,quiet){
 const age=(672-s.intro)/60,still=quiet.matches;
 const t=still?(age<1.1?.8:age<3.45?3.2:age<6.2?4.6:7.8):age;
 const tau=Math.PI*2,clamp=x=>Math.min(1,Math.max(0,x));
 const ramp=(a,b)=>clamp((t-a)/(b-a));
 const shades=['#ff8337','#f997ff','#68eafa'],ivory='#fff0cc';
 const loaded=img=>!!img?.naturalWidth;
 const glow=(x,y,r,col,opacity=1)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col+'00');
  c.save();c.globalAlpha*=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
 };
 function segment(x1,y1,x2,y2){
  c.moveTo(x1,y1);c.lineTo(x2,y2)
 }
 function crest(x,y,r,col,angle){
  c.save();c.translate(x,y);c.rotate(angle);
  c.strokeStyle=col;c.lineWidth=1;
  for(const d of [r,r*.93,r*.71]){
   c.beginPath();c.arc(0,0,d,0,tau);c.stroke()
  }
  c.beginPath();
  for(let i=0;i<72;i++){
   segment(0,r*.93,0,r*(i%6?.88:1.09));
   if(!(i%12)){
    c.moveTo(0,r*.35);c.lineTo(-r*.09,r*.7);c.lineTo(0,r*.89);
    c.lineTo(r*.09,r*.7);c.closePath()
   }
   c.rotate(tau/72)
  }
  for(let i=0;i<2;i++){
   c.moveTo(0,-r*.71);c.lineTo(r*.615,r*.355);c.lineTo(-r*.615,r*.355);c.closePath();
   c.rotate(Math.PI)
  }
  c.stroke();c.restore()
 }
 function bell(r){
  c.save();c.translate(480,258);c.scale(r/65,r/65);
  c.lineWidth=3;c.strokeStyle=ivory;c.fillStyle='#180e22';
  c.beginPath();c.arc(0,-40,7,0,tau);c.moveTo(-9,30);c.arc(0,30,9,Math.PI,0,true);c.stroke();
  c.beginPath();c.moveTo(0,-35);
  c.quadraticCurveTo(25,-35,27,-5);c.quadraticCurveTo(28,15,41,23);
  c.lineTo(41,28);c.lineTo(-41,28);c.lineTo(-41,23);
  c.quadraticCurveTo(-28,15,-27,-5);c.quadraticCurveTo(-25,-35,0,-35);
  c.fill();c.stroke();
  c.strokeStyle='#ff9e66';c.beginPath();
  c.moveTo(9,-33);c.lineTo(-4,-6);c.lineTo(6,-9);c.lineTo(-10,28);
  segment(-36,20,36,20);c.stroke();
  c.restore()
 }
 function caption(text){
  c.save();c.textAlign='center';c.fillStyle=ivory;c.shadowColor='#000';c.shadowBlur=8;
  c.font='bold 28px "Yu Mincho","Noto Serif CJK JP",serif';
  c.fillText(text,480,467,840);c.restore()
 }
 c.save();
 c.globalAlpha=still?1:clamp(age*4);
 c.fillStyle='#05040e';c.fillRect(0,0,960,540);
 glow(480,256,580,t<6.2?'#332551':'#791435',.76);
 for(let i=0;i<95;i++){
  const x=(i*433+13*t)%960,y=(i*211+720-16*t)%540;
  c.fillStyle=i%4?'#f8de9f99':'#d5c5ff';c.fillRect(x,y,1+i%2,1+i%2)
 }
 if(t<3.45){
  crest(480,260,190,'#caa46585',t*.22);
  crest(480,260,340,'#e7c48b47',-t*.14);
  glow(480,260,145,'#ffa43c',.85);
  glow(480,260,58,ivory);
  c.fillStyle='#070615';c.beginPath();c.arc(480,258,68,0,tau);c.fill();
  bell(70);
  if(t<1.1)caption('第 七 鐘 楼　 ／　 頂 上');
  for(let i=0;i<3;i++){
   // Angled cuts isolate each defeated boss before the three converge.
   const t0=1.1+i*.75;
   if(t<t0)continue;
   const img=raidImages[i],col=shades[i],x=160+i*320;
   c.save();c.translate(x,0);
   c.beginPath();c.moveTo(i? -115:-215,0);c.lineTo(i===2?215:205,0);
   c.lineTo(i===2?215:115,540);c.lineTo(i?-205:-215,540);c.closePath();c.clip();
   c.fillStyle='#080613';c.fillRect(-220,0,440,540);
   glow(0,180,355,col,.47);crest(0,198,165,col+'93',t*.3);
   if(loaded(img)){
    const size=[590,570,580][i],offset=[-.355,-.50,-.464][i];
    c.drawImage(img,offset*size,57,size,size)
   }
   glow([0,-25,0][i],165,95,col,.45);
   const shade=c.createLinearGradient(0,265,0,502);
   shade.addColorStop(0,'#07091600');shade.addColorStop(.8,'#070916f8');
   c.fillStyle=shade;c.fillRect(-220,265,440,275);
   c.textAlign='center';c.fillStyle=col;c.font='600 18px Georgia,serif';
   c.fillText(['Ⅰ','Ⅱ','Ⅲ'][i],-20,411);c.fillRect(-120,403,75,1);c.fillRect(5,403,75,1);
   c.fillStyle=ivory;c.font='bold 30px "Yu Mincho","Noto Serif CJK JP",serif';
   c.fillText(['熔斧の獅子','星詠みの女王','第七鐘の王骸'][i],-20,457);
   c.strokeStyle=col;c.lineWidth=4;c.beginPath();
   if(i)segment(-115,0,-205,540);
   if(i!==2)segment(205,0,115,540);
   c.stroke();
   if(!still)glow(0,220,410,col,.64*(1-ramp(t0,t0+.28)));
   c.restore()
  }
 }else if(t<6.2){
  const pull=ramp(3.45,5.75);
  crest(480,258,201,'#fcd7a55e',pull*pull*3);
  crest(480,258,278,'#ff948d60',-pull*pull*2);
  for(let i=0;i<3;i++){
   const img=raidImages[i],col=shades[i],x=[168,480,792][i],y=[266,123,266][i];
   const size=i===1?190:271;
   glow(x,y,166,col,.58*(1-pull));
   if(loaded(img)){
    c.save();c.globalAlpha=1-ramp(4+i*.15,5.25+i*.15);
    c.drawImage(img,x-size/2,y-size/2,size,size);c.restore()
   }
   // A curved wake, with a different path and speed for every spark.
   c.save();c.globalCompositeOperation='lighter';
   const dx=480-x,dy=258-y;
   for(let braid=0;braid<3;braid++){
    c.beginPath();c.moveTo(x,y);
    for(let k=0;k<=32;k++){
     const a=k/32,bend=Math.sin(a*Math.PI)*(.32+.12*Math.cos(t*6+a*7+braid*tau/3));
     c.lineTo(x+dx*a-dy*bend,y+dy*a+dx*bend)
    }
    c.globalAlpha=ramp(3.45,4)*(1-ramp(5,5.7));
    c.strokeStyle=col+'4f';c.lineWidth=6;c.stroke();
    c.strokeStyle=col;c.lineWidth=1;c.stroke()
   }
   for(let j=0;j<62;j++){
    const u=(t-3.45-j*.021)/(.71+(j%5)*.063);
    if(u<=0||u>=1)continue;
    const a=u*u,b=1-a,angle=u*5+j*23,length=b*(25+j%8*12);
    const arc=Math.sin(a*Math.PI)*.34;
    const px=x+dx*a-dy*arc+length*Math.cos(angle),py=y+dy*a+dx*arc+length*Math.sin(angle);
    c.globalAlpha=Math.sin(u*Math.PI);
    c.strokeStyle=col;c.lineWidth=1+j%3;c.beginPath();
    const slope=Math.cos(a*Math.PI);
    segment(px,py,px+(dx-dy*slope)*u*.042,py+(dy+dx*slope)*u*.042);c.stroke();
    if(j%6===0)glow(px,py,14,col)
   }
   c.restore()
  }
  const r=24+pull*52;
  glow(480,258,r*2.8,'#ff4068');glow(480,258,r*1.6,ivory);
  c.fillStyle='#160517';c.beginPath();c.arc(480,258,r,0,tau);c.fill();
  crest(480,258,r*1.45,'#ffdba878',pull*3);
  bell(r);
  caption('三つの魂が、鐘の中へ吸い込まれていく。');
  c.globalAlpha=ramp(5.8,6.08);c.fillStyle='#05030b';c.fillRect(0,0,960,540)
 }else{
  const burst=ramp(6.2,6.85),reveal=ramp(6.55,6.97);
  glow(480,238,457,'#d11e42',.85);
  crest(480,240,210,'#ffc776a6',t*.21);
  crest(480,240,371,'#ff8d626e',-t*.37);
  c.save();c.translate(480,235);
  for(let i=0;i<85;i++){
   c.rotate(2.4);
   const r=(8+i%7*10)+(580+i%19*10)*burst*burst;
   c.fillStyle=i%3?'#f26e4fbc':'#fff1aa';c.beginPath();
   c.moveTo(r,0);c.lineTo(r+12+i%17*3,-3);c.lineTo(r+14,4);c.closePath();c.fill()
  }
  c.restore();
  const img=raidImages[3];
  if(loaded(img)){
   c.save();c.globalAlpha=reveal;
   c.drawImage(img,176,0,608,608);c.restore()
  }else crest(480,240,138,ivory,t*.43);
  if(!still)glow(480,243,600,ivory,1-burst);
  const veil=c.createLinearGradient(0,310,0,514);
  veil.addColorStop(0,'#05030a00');veil.addColorStop(1,'#05030afc');
  c.fillStyle=veil;c.fillRect(0,310,960,230);
  if(t>6.9)caption('「祈りも呪いも、同じ手から生まれる。」');
  c.globalAlpha=ramp(8.67,9);c.fillStyle='#040611';c.fillRect(0,0,960,540);
  c.globalAlpha=1
 }
 c.fillStyle='#020107';c.fillRect(0,0,960,36);c.fillRect(0,504,960,36);
 c.restore()
}
