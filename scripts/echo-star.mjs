// The note is an ordinary remote hit. The dash only starts on physical contact
// with its caster, never on a timer, a button release, or an enemy hit.
function echoNote(m,p){
 return m.bolts?.find(b=>b.style==='echoStar'&&b.p===p.i&&!b.a.reflected&&b.life>0)
}

function steerStar(m,p,input){
 const a=p.attack,t=a.t;
 if(a.fired){
  const u=t-a.start;
  if(u<a.active){p.vx=a.dx*17;p.vy=a.dy*17}
  else if(u===a.active){p.vx*=.32;p.vy*=.32}
  return
 }
 if(a.lost)return;
 // A little lift at cast keeps the caster clear of the floor.
 p.vx=t===0?a.aim*1.4:0;p.vy=t<3?-2:0;
 if(t<a.start)return;
 if(t===a.start){
  const dx=-.72*a.aim,v=6.8/Math.hypot(dx,1);
  m.bolts.push({style:'echoStar',p:p.i,x:p.x,y:p.y-26,vx:dx*v,vy:v,
   r:10,life:a.active,a:{kind:'special',remote:true,dir:'up',label:'廻音星・音弾',
    dmg:5,k:4.2,growth:.055,angle:-.78,flight:'arc',face:a.face}})
 }
 const b=echoNote(m,p);
 if(!b){
  a.lost=true;a.end=t+8;a.active=t-a.start;
  return
 }
 if(t-a.start<10)return;
 const mag=Math.hypot(input.x,input.y);
 const speed=mag>.22?8.5/Math.max(1,mag):0;
 // Leave extra time to line up a return after a deliberate detour.
 if(!a.extended&&speed&&(input.y>=0||Math.abs(input.x)>.6)){
  a.extended=true;b.life+=36;a.active+=36;a.end+=36
 }
 b.vx=speed?input.x*speed:0;b.vy=speed?input.y*speed:0;
 if(Math.abs(b.vx)>.1)b.a.face=sign(b.vx);
 // Limit the control radius. Reversing the stick always brings the note back.
 const x=b.x+b.vx-p.x,y=b.y+b.vy-p.y+26,d=Math.hypot(x,y);
 if(d>192){b.vx-=x*(1-192/d);b.vy-=y*(1-192/d)}
}

function catchStar(m,p,b){
 const a=p.attack;
 if(a?.routeKey!=='resonance'||a.fired||a.lost||p.dead||p.stun){
  b.life=0;return true
 }
 const speed=Math.hypot(b.vx,b.vy);
 if(a.t-a.start<10||speed<1||Math.hypot(p.x-b.x,p.y-26-b.y)>22)return false;
 b.life=0;
 a.fired=true;a.dx=b.vx/speed;a.dy=b.vy/speed;
 if(Math.abs(a.dx)>.1)p.face=a.face=sign(a.dx);
 a.start=a.t+1;a.active=12;a.end=a.start+23;
 a.r=37;a.radial=true;a.label='上必殺・廻音星・共鳴突進';
 a.angle=a.angleHigh=clamp(Math.atan2(a.dy,Math.abs(a.dx)),-1.49,.95);
 a.flight=a.dy<-.6?'lift':'drive';
 burst(m,p.x,p.y-26,'#76f6ff',18);tone(740,.1,'sine',.06);
 return true
}

function starFX(c,b){
 const col=b.a.reflected?'#ff9ca3':'#80fff4';
 c.save();c.translate(b.x,b.y);
 circle(c,0,0,18,col+'33',col,1);
 circle(c,0,0,10,'#143258',col,2);
 if(Math.hypot(b.vx,b.vy)>1){
  c.rotate(Math.atan2(b.vy,b.vx));
  path(c,[[29,0],[15,-6],[18,0],[15,6]],col);
  line(c,-13,0,-32,0,col,2)
 }
 c.rotate(b.life*.1);
 path(c,[[0,-13],[3,-3],[10,0],[3,3],[0,13],[-3,3],[-10,0],[-3,-3]],'#fff');
 c.restore()
}

export function installStar(hook,client){
 const move='function arenaMove(p,a,command){';
 hook(move,[echoNote,steerStar,catchStar,move].join('\n'));
 const travel='b.x+=b.vx;b.y+=b.vy;b.life--;';
 hook(travel,travel+"if(b.style==='echoStar'&&!b.a.reflected&&catchStar(m,p,b))continue;");
 const terrain='let terrain=m.stage.platforms.find(';
 hook(terrain,"let terrain=b.style!=='echoStar'&&m.stage.platforms.find(");
 // Remove an interrupted cast in the same snapshot as the hit. A reflected
 // note belongs to the defender and continues as a normal projectile.
 const filter='m.bolts=m.bolts.filter(b=>b.life>0';
 hook(filter,filter+"&&(b.style!=='echoStar'||b.a.reflected||m.players[b.p].attack?.routeKey==='resonance')");
 if(!client)return;
 const fx='function arenaFX(c,p,m){';
 hook(fx,starFX+'\n'+fx);
 const bolt="if(b.style==='spark'){";
 hook(bolt,"if(b.style==='echoStar'){starFX(c,b);continue}\n "+bolt);
}
