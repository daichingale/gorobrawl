// Fixed 60 Hz. The authoring code is also serialized into the three clients.
export function duel(hard=false,sound=()=>{},defense=false){
 const rider=x=>({x,y:270,stocks:3,damage:0,vx:0,vy:0,stun:0,safe:0,dash:0,guard:0,fire:0,charge:0,cd:[0,0,0]});
 const blue=rider(210),red=rider(750),pi=Math.PI;
 const s={blue,red,hard,defense,shots:[],sparks:[],ring:null,rest:0,time:0,result:'',warn:null,
  gates:[],foes:[],lamp:{x:480,y:270,hp:6},wave:1,kills:0,graze:0,mark:null,burst:0,caption:'',flash:0};
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const aim=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
 const phase=()=>defense?s.wave-1:3-red.stocks;
 const flash=(p,color)=>{if(s.sparks.length<12)s.sparks.push({x:p.x,y:p.y,color,t:21})};
 const cue=text=>{s.caption=text;s.flash=45};
 const armor=()=>{red.max=red.armor=(hard?25:20)+phase()*3;red.open=0;red.damage=0};
 armor();
 let lock=90,next=40,pattern=0,wall=155,side=0,volley=null,spawn=0;
 const add=(p,angle,speed,owner=red,kind='ember')=>{
  if(s.shots.length<128)s.shots.push({x:p.x,y:p.y,angle,speed,owner,kind})
 };
 function target(){
  if(!defense)return red;
  let best=null,d=Infinity;
  for(const f of s.foes){
   const gap=distance(f,s.lamp);
   if(gap<d){d=gap;best=f}
  }
  return best||s.lamp
 }
 function drop(p){
  p.stocks--;flash(p,'#fff4bc');
  if(!p.stocks){s.result=p===red?'勝利':'敗北';return}
  s.rest=42;s.down=p===red?'敵機 撃墜':'自機 撃墜';
  if(p===red){
   armor();red.x=blue.x>480?180:780;red.y=270;red.dash=0;
   red.safe=34;pattern=3-red.stocks
  }else Object.assign(blue,rider(210),{stocks:blue.stocks,safe:85});
  s.shots.length=s.gates.length=0;s.ring=s.warn=s.mark=volley=null;next=54;wall=120
 }
 function wound(angle,ram=false){
  if(blue.safe)return;
  blue.damage+=ram?40:hard?34:28;
  blue.safe=37;blue.stun=ram?14:8;blue.dash=0;
  blue.vx=Math.cos(angle)*6;blue.vy=Math.sin(angle)*6;
  flash(blue,'#ffa574');sound(135);
  if(blue.damage>=100)drop(blue)
 }
 function hit(p,n){
  if(p!==red){
   p.hp-=n;
   if(p.hp<=0){
    s.foes.splice(s.foes.indexOf(p),1);s.kills++;flash(p,'#ffd482');
    if(s.kills%5===0)s.ring={x:p.x,y:p.y}
   }
   return
  }
  if(red.safe)return;
  red.fire=5;
  if(red.armor){
   red.armor=Math.max(0,red.armor-n);
   if(!red.armor){
    red.open=hard?224:276;red.dash=0;s.warn=volley=null;next=85;
    flash(red,'#ffe489');cue('破甲　突撃！');sound(780)
   }
  }else{
   red.damage+=n*3;
   if(red.damage>=100)drop(red)
  }
 }
 function fire(){
  if(blue.cd[1]||blue.stun||blue.dash)return;
  blue.cd[1]=12;blue.fire=5;
  const a=aim(blue,target());
  add(blue,a,18,blue,'bolt');
  if(blue.charge)for(const k of [-1,1]){
   const p={x:blue.x+Math.cos(s.time*.05)*52*k,y:blue.y+Math.sin(s.time*.05)*52*k};
   add(p,aim(p,target()),17,blue,'wing')
  }
  if(s.time%30<10||s.time===1)sound(410)
 }
 function act(k){
  if(blue.stun||blue.dash||blue.cd[k])return;
  if(k===1)return fire();
  if(k===2){blue.guard=24;blue.cd[2]=105;return}
  if(k!==0||blue.guard)return;
  blue.angle=aim(blue,target());blue.dash=17;blue.cd[0]=98;sound(355)
 }
 function counter(){
  blue.guard=0;blue.safe=27;blue.charge=160;blue.cd[0]=0;s.burst=19;
  flash(blue,'#aaffff');sound(660);cue('反撃　双翼展開');
  for(const b of s.shots)if(b.owner===red&&distance(blue,b)<170){
   b.owner=blue;b.kind='counter';b.angle=aim(b,target());b.speed=17
  }
 }
 function move(x,y){
  const len=Math.max(1,Math.hypot(x,y)),speed=blue.guard?2.5:5.8;
  if(blue.stun)blue.stun--;
  else{
   blue.vx=blue.dash?Math.cos(blue.angle)*22:blue.vx*.63+x/len*speed*.37;
   blue.vy=blue.dash?Math.sin(blue.angle)*22:blue.vy*.63+y/len*speed*.37
  }
  blue.x=clamp(blue.x+blue.vx,28,932);blue.y=clamp(blue.y+blue.vy,32,508);
  if(blue.dash){
   blue.dash--;
   const p=target();
   if(p!==s.lamp&&distance(blue,p)<66){
    blue.dash=0;blue.vx=blue.vy=0;
    if(defense){hit(p,8);blue.safe=14}
    else if(red.armor||red.safe){
     cue('装甲あり　連射で破壊');
     blue.vx=-Math.cos(blue.angle)*10;blue.vy=-Math.sin(blue.angle)*10;blue.stun=14;
     flash(red,'#cc9aff');
     for(let i=-2;i<=2;i++)add(red,blue.angle+pi+i*.32,4)
    }else{drop(red);blue.safe=32}
   }
  }
 }
 // Wide openings in a wall are marked before the first projectile enters.
 function edge(){
  // A fixed target remains on the ground. Never follow the player after locking.
  if(!--lock){
   s.mark={x:blue.x,y:blue.y,t:68};
   lock=(hard?131:158)-phase()*10
  }
  if(s.mark){
   const m=s.mark;
   if(--m.t===0&&distance(m,blue)<74)wound(aim(m,blue));
   if(m.t<-15)s.mark=null
  }
  if(s.rest||s.result)return;
  if(!--wall){
   const edge=[0,2,1,3][side++%4],wide=edge%2===0;
   const count=wide?12:7;
   const gap=1+((side*3+phase())%(count-2));
   for(let i=0;i<count;i++){
    if(i===gap||(!hard&&i===gap+1))continue;
    const u=(i+.5)/count;
    const x=wide?960*u:edge===1?960:0,y=wide?edge===0?0:540:540*u;
    // Do not spawn a shot directly on the pilot at the warning instant.
    if(Math.hypot(x-blue.x,y-blue.y)>95)s.gates.push({x,y,angle:(1+edge)*pi/2,t:54})
   }
   wall=(hard?164:210)-phase()*18
  }
  for(let i=s.gates.length-1;i>=0;i--){
   const g=s.gates[i];
   if(!--g.t){add(g,g.angle,hard?4.7:3.8,red,'shard');s.gates.splice(i,1)}
  }
 }
 function rival(){
  if(red.safe)red.safe--;
  if(red.fire)red.fire--;
  if(red.open&&!--red.open){armor();cue('装甲再生')}
  if(red.dash){
   red.x=clamp(red.x+Math.cos(red.angle)*14,65,895);
   red.y=clamp(red.y+Math.sin(red.angle)*14,65,475);
   red.dash--;
   if(distance(red,blue)<47){red.dash=0;if(blue.guard){counter();hit(red,6)}else wound(red.angle,true)}
   return
  }
  if(volley){
   const v=volley;
   if(v.t%7===0){
    for(let i=0;i<3;i++)add(red,v.angle+v.t*.058+i*2*pi/3,4.1,red,'pulse')
   }
   if(++v.t>=49)volley=null;
   return
  }
  if(s.warn){
   const w=s.warn;
   if(--w.frames)return;
   s.warn=null;next=(hard?45:62)-phase()*5;
   if(!w.kind){red.dash=22;red.angle=w.angle}
   else if(w.kind===1){
    const n=hard?4:3;
    for(let j=-n;j<=n;j++)add(red,w.angle+j*.22,5.2+phase()*.5)
   }else if(w.kind===2){
    const n=hard?19:14;
    for(let j=0;j<n;j++)add(red,w.angle+2*pi*j/n,4.2,red,'pulse')
   }else volley={t:0,angle:w.angle};
   return
  }
  const angle=s.time*.016;
  const x=480+Math.cos(angle)*307,y=270+Math.sin(angle*1.61)*171;
  const speed=red.open?1.25:hard?4.2:3.5;
  red.vx=clamp((x-red.x)*.05,-speed,speed);red.vy=clamp((y-red.y)*.05,-speed,speed);
  red.x+=red.vx;red.y+=red.vy;
  if(!red.open&&--next<=0){
   const kind=[1,2,0,3,1,0,2,3][pattern++%8];
   s.warn={kind,angle:aim(red,blue),frames:hard?30:44}
  }
 }
 function siege(){
  const elapsed=(s.time-1)%660;
  s.wave=Math.min(3,1+Math.floor((s.time-1)/660));
  if(s.time<=1980&&elapsed%(60-(s.wave-1)*8)===0){
   const a=(spawn++*2.4+s.wave*.7),x=Math.cos(a),y=Math.sin(a);
   const r=Math.min(447/Math.abs(x),239/Math.abs(y));
   const tank=spawn%4===0;
   s.foes.push({x:480+x*r,y:270+y*r,hp:tank?6:3,tank,t:0,side:spawn%2?1:-1})
  }
  for(let i=s.foes.length-1;i>=0;i--){
   const p=s.foes[i],a=aim(p,s.lamp)+Math.sin(p.t*.035)*.39*p.side;
   p.t++;
   if(p.t===60||p.t===144){
    const angle=aim(p,blue);
    for(const d of p.tank?[-.36,0,.36]:[0])add(p,angle+d,4.3)
   }
   if(p.t<=32)continue;
   const speed=(p.tank?1.05:1.35)+.19*s.wave+(hard?.4:0);
   p.x+=Math.cos(a)*speed;p.y+=Math.sin(a)*speed;
   if(distance(p,s.lamp)<38){
    s.foes.splice(i,1);flash(s.lamp,'#ff9f61');sound(140);
    if(!--s.lamp.hp){s.result='陥落';return}
   }
  }
  if(s.time>1980&&!s.foes.length)s.result='防衛成功'
 }
 function bullets(){
  for(let i=s.shots.length-1;i>=0;i--){
   const b=s.shots[i];
   b.x+=Math.cos(b.angle)*b.speed;b.y+=Math.sin(b.angle)*b.speed;
   let used=false;
   if(b.owner===blue){
    const p=defense?s.foes.find(f=>distance(b,f)<34):red;
    if(p&&distance(p,b)<44){hit(p,b.kind==='counter'?2:1);used=true}
   }else{
    const d=distance(b,blue);
    if(blue.guard&&d<64){counter();continue}
    if(d<18){
     wound(b.angle);used=true
    }else if(!b.grazed&&!blue.safe&&d<46){
     b.grazed=true;
     if(++s.graze===6){s.graze=0;blue.charge=260;cue('かすり　双翼展開');sound(720)}
    }
   }
   if(s.rest||s.result)return;
   if(used||b.x<0||b.x>960||b.y<0||b.y>540)s.shots.splice(i,1)
  }
 }
 function tick(x=0,y=0,button=-1){
  if(s.result)return;
  if(s.rest){s.rest--;return}
  s.time++;
  for(const k of ['safe','guard','charge','fire'])if(blue[k])blue[k]--;
  for(let i=0;i<3;i++)if(blue.cd[i])blue.cd[i]--;
  if(s.flash)s.flash--;if(s.burst)s.burst--;
  if(s.time%510===190)s.ring={x:480,y:s.time%1020===190?140:400};
  if(button>=0)act(button);
  move(x,y);
  if(s.rest||s.result)return;
  if(defense)siege();else rival();
  if(s.rest||s.result)return;
  if(s.ring&&distance(blue,s.ring)<47){
   s.ring=null;blue.charge=260;blue.cd.fill(0);flash(blue,'#fff1a6');sound(660)
  }
  edge();if(!s.rest&&!s.result)bullets();
  for(let i=s.sparks.length-1;i>=0;i--)if(!--s.sparks[i].t)s.sparks.splice(i,1)
 }
 Object.defineProperty(s,"target",{get:target});
 return {s,tick}
}
