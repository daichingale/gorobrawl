// CPU-only survival. Keep the selected rival and the same stage in memory.
// Lesser spirits use a bounded list of circles, not additional fighters or sheets.
function nightBegin(m,rule){
 if(rule!=='night'||m.s.mode!=='cpu'||m.s.challenge!=null||m.rule||m.squad||m.draft||m.course)return;
 m.night={wave:1,down:0,limit:36,issued:0,next:34,spirits:[],captain:true,rest:0};
}
function nightEnd(m,win,reason){
 m.over=true;m.winner=win?0:1;
 m.reason=reason+'　'+m.night.down+' / 100体　・　第'+m.night.wave+'陣';
 if(win)m.players[1].lives=0
}
function nightCaptain(m,p){
 const n=m.night;
 if(n.captain){n.captain=false;n.down++;notify(m,'大将討伐！')}
 p.dead=9999;p.inv=0;p.vx=p.vy=0;
 p.x=mainPlatform(m).x+mainPlatform(m).w/2;p.y=mainPlatform(m).y
}
function nightStrike(m,x,y,r,x0=x,y0=y){
 const n=m.night,dx=x-x0,dy=y-y0,d=dx*dx+dy*dy;
 for(let i=n.spirits.length-1;i>=0;i--){
  const s=n.spirits[i],u=d?clamp(((s.x-x0)*dx+(s.y-y0)*dy)/d,0,1):0;
  if((s.x-x0-u*dx)**2+(s.y-y0-u*dy)**2>(s.r+r)**2)continue;
  n.spirits.splice(i,1);n.down++;
  burst(m,s.x,s.y,s.tint,9);gainPower(m,m.players[0],4)
 }
}
function nightTick(m){
 const n=m.night,p=m.players[0],boss=m.players[1];
 if(m.over){nightEnd(m,false,'力尽きた');return}
 if(m.frame===36)notify(m,'第一陣　百鬼夜行');
 if(n.rest){
  if(--n.rest)return;
  n.wave++;n.issued=0;n.next=m.frame+32;n.captain=true;n.limit=30+n.wave*6;
  respawn(m,boss);boss.inv=28;
  notify(m,'第'+n.wave+'陣　'+(n.wave===10?'夜明けの決戦':n.wave%3===0?'天狗襲来':n.wave%3===1?'鬼火の列':'狐の舞'));
  return
 }
 if(n.captain&&boss.damage>=n.limit)ko(m,boss);
 if(n.down===n.wave*10){
  if(n.wave===10){nightEnd(m,true,'夜明け　百鬼討伐達成！');return}
  n.rest=64;m.left+=720;
  if(!p.dead)p.damage=Math.max(0,p.damage-20);
  notify(m,'陣突破　回復20%　＋12秒');return
 }
 if(p.dead)return;
 if(n.issued<9&&m.frame>=n.next&&n.spirits.length<Math.min(4,2+Math.floor(n.wave/4))){
  const j=n.issued++,side=(j+n.wave)%2?1:-1,kind=(j+n.wave-1)%3;
  const floor=mainPlatform(m);
  n.spirits.push({kind,side,r:18,x:clamp(floor.x+floor.w*(side>0?.96:.04),24,W-24),
   y:kind===2?70:floor.y-(kind?100:26),age:0,wind:0,rush:0,
   tint:kind===0?'#ff795f':kind===1?'#69f3e1':'#cf94ff'});
  n.next=m.frame+64-3*n.wave
 }
 for(let i=n.spirits.length-1;i>=0;i--){
  const s=n.spirits[i];s.age++;
  if(s.rush){
   s.x+=s.vx;s.y+=s.vy;s.rush--;
   if(eligible(p)&&touches(s,p)){
    if(p.guard&&p.guardAge>0&&p.guardAge<=3){
     nightStrike(m,s.x,s.y,0);notify(m,'鬼返し！');return
    }
    if(!p.guard&&!p.hold&&p.heldBy===null)hurtCourse(m,p,4+Math.ceil(n.wave/3),s.x);
    s.rush=0
   }
   if(!s.rush){s.x=clamp(s.x,24,W-24);s.y=clamp(s.y,40,H-55);s.side*=-1;s.age=0}
  }else if(s.wind){
   if(--s.wind===0){
    const dx=s.tx-s.x,dy=s.ty-s.y;
    s.rush=Math.max(12,Math.ceil(Math.hypot(dx,dy)/((s.kind===2?9:6)+n.wave*.32)));
    s.vx=dx/s.rush;s.vy=dy/s.rush
   }
  }else{
   const phase=s.age*.075;
   const x=p.x+s.side*(s.kind===2?45:s.kind===1?125+40*Math.cos(phase):108);
   const y=p.y-(s.kind===2?182:s.kind===1?60+46*Math.sin(phase):25);
   s.x+=clamp(x-s.x,-4,4);s.y+=clamp(y-s.y,-4,4);
   s.x=clamp(s.x,22,W-22);s.y=clamp(s.y,35,H-45);
   if(s.age>=53&&Math.hypot(p.x-s.x,p.y-25-s.y)<245){
    s.wind=(s.kind===2?53:s.kind===1?39:47)-n.wave;s.tx=p.x;s.ty=p.y-24
   }
  }
 }
}
function nightBadge(m,c){
 const n=m.night;
 if(!m.count&&!m.over&&m.frame>=36){
  c.save();c.translate(W*.5,19);
  round(c,-85,-15,170,32,8,'#0f0c1fd9','#ae8752');
  c.textAlign='center';c.font='bold 16px system-ui';c.fillStyle='#ffe6ad';
  c.fillText('第'+n.wave+'陣',-51,6);
  for(let i=0;i<10;i++){
   const x=-13+i*9;
   c.fillStyle=i<n.down-(n.wave-1)*10?'#ffd16f':'#6d5e73';
   c.beginPath();c.moveTo(x,-6);c.lineTo(x+3.5,0);c.lineTo(x,6);c.lineTo(x-3.5,0);c.fill()
  }
  c.restore()
 }
}
// Six small mask cells (41.25 KiB) shared by every wave. Only the wings,
// fire and charge indicators change shape each frame.
function nightMasks(){
 const sheet=document.createElement('canvas');sheet.width=120;sheet.height=88;
 const ctx=sheet.getContext('2d');if(!ctx)return null;
 for(let k=0;k<3;k++)for(let row=0;row<2;row++){
  ctx.save();ctx.translate(20+40*k,21+44*row);
  nightFace(ctx,k,row,row?'#ffe28e':['#ff795f','#69f3e1','#cf94ff'][k]);
  ctx.restore()
 }
 return sheet
}
function nightFace(c,kind,flash,glow){
  const fox=kind===1,crow=kind===2;
  circle(c,0,0,16,'#170e26',glow,2);
  c.fillStyle=flash?'#fff9cb':crow?'#bea4ec':fox?'#ffe9cf':'#eb5542';c.beginPath();
  c.moveTo(-14,-7);c.lineTo(0,-12);c.lineTo(14,-7);c.lineTo(fox?8:11,6);c.lineTo(0,16);c.lineTo(fox?-8:-11,6);c.fill();
  if(crow){
   c.fillStyle='#ffc36b';c.beginPath();c.moveTo(-5,4);c.lineTo(0,0);c.lineTo(5,4);c.lineTo(0,20);c.fill()
  }
  for(let side=-1;side<=1;side+=2){
   line(c,side*4,1,side*10,-2,'#291632',5);
   circle(c,side*7,0,1.5,'#fff8af');
   if(!kind)line(c,side*6,10,side*5,6,'#fff0be',3);
   if(fox)line(c,side*8,4,side*4,8,'#b32d40',2)
  }
  if(!crow)line(c,-2,8,2,8,'#381328',2);
  circle(c,0,-6,2.6,fox?'#a82630':'#fff1ad')
}
function nightDraw(m,c){
 const n=m.night;
 c.save();
 for(const s of n.spirits){
  const flash=s.wind>0,glow=flash?'#ffe28e':s.tint;
  if(flash){
   line(c,s.x,s.y,s.tx,s.ty,'#310c20aa',5);
   line(c,s.x,s.y,s.tx,s.ty,glow,1.5);
   circle(c,s.tx,s.ty,9+s.wind*.35,null,glow,2)
  }
  c.save();c.translate(s.x,s.y);
  c.rotate(s.rush?Math.atan2(s.vy,s.vx)+Math.PI/2:Math.sin(s.age*.09)*.14);
  const t=Math.sin(s.age*.16)*5;
  const fox=s.kind===1,crow=s.kind===2;
  circle(c,0,0,23,s.tint+'34');
  if(flash){
   c.beginPath();c.arc(0,0,23,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-s.wind/54));
   c.strokeStyle='#ffe6a0';c.lineWidth=2;c.stroke()
  }
  c.fillStyle=s.tint;c.beginPath();c.moveTo(-14,0);
  c.quadraticCurveTo(-20,-15,t-8,-30);c.lineTo(1,-19);c.lineTo(t+6,-39);
  c.quadraticCurveTo(19,-13,14,2);c.closePath();c.fill();
  for(let side=-1;side<=1;side+=2){
   c.save();c.scale(side,1);c.strokeStyle='#241729';c.lineWidth=1.6;
   c.fillStyle=crow?'#413055':fox?'#fff1c2':'#ffce71';c.beginPath();c.moveTo(5,-8);
   if(crow){
    c.lineTo(34,-18+t);c.lineTo(26,-6+t);c.lineTo(33,-8+t);c.lineTo(23,2);
    c.lineTo(28,2);c.lineTo(12,9)
   }else if(fox){c.lineTo(21,-24);c.lineTo(15,5)}
   else{c.quadraticCurveTo(15,-17,12,-26);c.quadraticCurveTo(23,-12,11,1)}
   c.closePath();c.fill();c.stroke();
   if(crow){
    line(c,13,-5,29,-14+t,glow,2);line(c,15,0,24,-4+t,glow,1.5)
   }else if(fox)line(c,16,-15,13,-7,'#b1383d',3);
   c.restore()
  }
  const atlas=nightDraw.faces||(nightDraw.faces=nightMasks());
  if(atlas)c.drawImage(atlas,s.kind*40,flash?44:0,40,44,-20,-21,40,44);
  else nightFace(c,s.kind,flash,glow);c.restore()
 }
 c.restore()
}
export function nightMarkup(html){
 const functions=[nightBegin,nightEnd,nightCaptain,nightStrike,nightTick,nightBadge,nightFace,nightMasks,nightDraw].join('\n');
 function hook(needle,replacement){
  if(!html.includes(needle))throw Error('Missing night parade hook: '+needle);
  html=html.replace(needle,()=>replacement)
 }
 const growth='<option value="growth">進化戦</option>';
 hook(growth,growth+'<option id="nightOption" value="night">百鬼夜行</option>');
 hook('function hitCourseTargets(m,h,x,y){',functions+'\nfunction hitCourseTargets(m,h,x,y){if(m.night)nightStrike(m,h.x,h.y,h.r);');
 hook('function hitCourseProjectile(m,b,x,y){','function hitCourseProjectile(m,b,x,y){if(m.night&&b.p===0&&b.a.dmg>0)nightStrike(m,b.x,b.y,b.r||9,x,y);');
 html=html.replaceAll('hitCourseTargets(m,h,b.x,b.y);','if(!m.night||b.p===0)hitCourseTargets(m,h,b.x,b.y);');
 hook("if(m.s.mode==='training'){if(p.i===1)", "if(m.night&&p.i===1){nightCaptain(m,p);return}if(m.s.mode==='training'){if(p.i===1)");
 hook("m.s.mode!=='training'&&--m.left<=0){", "m.s.mode!=='training'&&--m.left<=0){if(m.night){nightEnd(m,false,'時間切れ');return}");
 hook('updateCourseHazards(m);combat(m)}','updateCourseHazards(m);combat(m)}if(m.night)nightTick(m);');
 hook('for(let t of m.traps){let color=', 'if(m.night)nightDraw(m,c);for(let t of m.traps){let color=');
 hook(' if(m.count>0){let number=', ' if(m.night)nightBadge(m,c);\n if(m.count>0){let number=');
 hook('function endToMenu(){','function endToMenu(){if(nightDraw.faces){nightDraw.faces.width=0;nightDraw.faces=null}');
 hook('function brawlWinnerLabel(m){',"function brawlWinnerLabel(m){if(m.night)return m.winner===0?'百鬼夜行　完遂':'百鬼夜行　敗北';");
 hook("if(!match.course)setText($('s'+i),stockText)",`if(match.night){
    const n=match.night;
    stockText=i?(n.captain?'大将 '+n.limit+'%':'大将討伐済'):'×'+p.lives+'　'+n.down+'/100'
   }
   if(!match.course)setText($('s'+i),stockText)`);
 return html
}
