function moonFull(p){return !p.legacyArena&&p.f.role==='limitblade'&&p.limit>=100}
function powered(p){return moonFull(p)||p.wind===3}
function resourceStep(m,p){
 if(p.anchorClock&&!--p.anchorClock.left)p.anchorClock=null;
 if(p.relicTimer>0&&!--p.relicTimer){
  p.relic=6;burst(m,p.x,p.y-25,'#a6ffdb',18);notify(m,'遺物 全回復')
 }
 if(p.stepTimer>0&&!--p.stepTimer&&++p.stepsLeft<3)p.stepTimer=90
}
function resourceBuild(m,p,ore){
 if(p.ground||p.buildLock||(ore?!p.ore:!(p.stepsLeft??3)))return;
 const w=ore?68:78,h=ore?58:8,x=p.x-w/2,y=p.y+1;
 const overlap=t=>x<t.x+t.w&&x+w>t.x;
 if(y<45||m.stage.platforms.some(t=>overlap(t)&&!t.disabled&&y<t.y+Math.max(10,t.h||0)-.05&&y+h>t.y+2))return;
 if(ore&&m.players.some(q=>q!==p&&Math.abs(q.x-p.x)<w/2+13&&q.y>y&&q.y-46<y+h))return;
 if(ore){
  p.ore--;p.buildLock=24;
  m.stage.platforms=m.stage.platforms.filter(t=>!t.oreBlock||t.tempOwner!==p.i)
 }else{
  p.stepsLeft=(p.stepsLeft??3)-1;p.stepTimer ||= 90
 }
 m.stage.platforms.push({x,y,w,h,tempOwner:p.i,life:ore?240:120,oreBlock:ore,crystalStep:!ore});
 p.vy=1;burst(m,p.x,y,ore?'#ffc478':'#9deaff',10)
}
function blockSides(m,p,oldX,oldY){
 if(p.hpBoss)return;
 for(const z of m.stage.platforms){
  if(!z.oreBlock||z.tempOwner===p.i||p.y<=z.y||oldY<=z.y+1||p.y-44>=z.y+z.h)continue;
  const left=z.x-12,right=z.x+z.w+12;
  if(oldX<=left&&p.x>left){p.x=left;p.vx=0}
  if(oldX>=right&&p.x<right){p.x=right;p.vx=0}
 }
}
function resourcePlatform(c,z){
 if(!z.oreBlock&&!z.crystalStep)return false;
 c.save();c.translate(z.x,z.y);c.globalAlpha*=Math.min(1,z.life/20);
 const w=z.w,h=z.h,ore=z.oreBlock,edge=ore?'#ffd798':'#bafaff';
 const g=c.createLinearGradient(0,0,0,h);
 g.addColorStop(0,ore?'#ac7855':'#70dfff');g.addColorStop(1,ore?'#2e2330':'#494ea9');
 c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle=edge;c.strokeRect(0,0,w,h);
 c.shadowColor=edge;c.shadowBlur=7;line(c,0,0,w,0,'#fffada',2);
 for(let i=1;i<=3;i++){
  const x=w*i/4,r=ore?(i===2?18:9):5;
  c.beginPath();c.moveTo(x,h/2-r);c.lineTo(x+r*.6,h/2);c.lineTo(x,h/2+r);c.lineTo(x-r*.6,h/2);c.closePath();c.fillStyle=ore?'#543847':'#f4ffff';c.fill();c.stroke()
 }
 c.restore();return true
}
function moonFX(c,p,m){
 const a=p.attack,blast=a?.moonBurst;
 if(!blast&&!moonFull(p))return;
 const dt=blast?a.t-a.start:0,r=blast?(dt<0?32-dt*5:a.r):37;
 if(dt>20)return;
 c.save();c.translate(p.x,p.y-27);c.rotate(m.frame*.05);
 c.globalAlpha*=Math.min(1,(20-dt)/13);c.shadowColor='#82bcff';c.shadowBlur=12;
 circle(c,0,0,r,blast&&dt>=0?'#b9e6ff55':'#94cbff19','#a2dfff',1.5);
 for(let i=0;i<6;i++){
  c.rotate(Math.PI/3);c.beginPath();c.arc(0,0,r*.9,0,.72);c.strokeStyle='#f4fcff';c.lineWidth=blast?4:2;c.stroke();
  line(c,r*.8,0,r*1.08,0,'#beeaff',2)
 }
 c.restore()
}
export function resources(source){
 let h=source;
 function hook(a,b){if(!h.includes(a))throw Error(a);h=h.replace(a,()=>b)}
 const inject=(key,fn)=>hook(key,fn.map(f=>f.toString()).join('\n')+'\n'+key);
 inject('function statusTick(m,p){',[moonFull,powered,resourceStep,resourceBuild,blockSides]);
 hook('function statusTick(m,p){','function statusTick(m,p){resourceStep(m,p);');
 hook('function respawn(m,p){','function respawn(m,p){p.anchorClock=null;p.relicTimer=p.stepTimer=0;p.stepsLeft=3;');
 hook('function arenaStart(m,p,a){','function arenaStart(m,p,a){if(a.stockCost&&p.relic===a.stockCost)p.relicTimer=600;');
 hook("const full=(p.limit||0)>=100","const full=p.legacyArena&&(p.limit||0)>=100");
 hook("if(role==='anteater'&&n)",`
 if(role==='limitblade'&&d==='down'&&moonFull(p))return set('月蝕',14,7,58,126,28,13,{limitSpend:true,moonBurst:true,radial:true,growth:.13,angle:-.68,action:'moonBurst'});
 if(role==='trap'&&d==='down'&&a.air)return set('結晶階段',2,1,7,0,0,0,{action:'build'});
 if(a.action==='oreBuild')return set('鉱晶砦',4,1,18,0,0,0,{action:'oreBuild'});
 if(role==='anteater'&&n)`);
 hook("if(a.kind==='grab')return startGrab","if(a.moonBurst)a={...a,face:def.x>=att.x?1:-1};if(a.kind==='grab')return startGrab");
 hook('if(def.guard&&a.kind','if(powered(att)&&a.dmg>0&&!a.moonBurst)a={...a,dmg:a.dmg*1.2};if(def.guard&&a.kind');
 hook("if(att.f.role==='limitblade')att.limit=clamp((att.limit||0)+a.dmg*1.4","if(att.f.role==='limitblade'&&!a.moonBurst)att.limit=clamp((att.limit||0)+a.dmg*(att.legacyArena?1.4:1.05)");
 hook('(def.limit||0)+a.dmg*.9','(def.limit||0)+a.dmg*(def.legacyArena?.9:.65)');
 hook('(p.limit||0)+1.45','(p.limit||0)+(p.legacyArena?1.45:1.05)');
 hook('p.f.airAcc)*mul;','p.f.airAcc)*mul;if(powered(p)){speed*=1.2;acc*=1.2}');
 hook('fromGround?p.f.jump:p.f.airJump)*','fromGround?p.f.jump:p.f.airJump)*(powered(p)?1.2:1)*');
 for(const key of ['oreBuild','build'])hook("case '"+key+"':{","case '"+key+"':{if(!p.legacyArena){resourceBuild(m,p,"+(key==='oreBuild')+");break}");
 hook('collideCourseWalls(m,p,coursePrevX,coursePrevY);','blockSides(m,p,coursePrevX,coursePrevY);collideCourseWalls(m,p,coursePrevX,coursePrevY);');
 if(h.includes('function arenaFX(')){
  inject('function arenaFX(c,p,m){',[resourcePlatform,moonFX]);
  hook('function arenaFX(c,p,m){','function arenaFX(c,p,m){moonFX(c,p,m);');
  hook('if(p.tempOwner!==undefined){round(c,p.x','if(resourcePlatform(c,p))continue;if(p.tempOwner!==undefined){round(c,p.x');
  hook('function arenaMeter(p){',`function arenaMeter(p){
   if(p.relicTimer)return ['回復 '+Math.ceil(p.relicTimer/60)+'秒',(600-p.relicTimer)/6];
   if(moonFull(p))return ['臨界 ×1.2',100];
   if(p.f.role==='trap'&&(!p.ground||p.stepTimer))return ['結晶 '+(p.stepsLeft??3)+'/3',100*((p.stepsLeft??3)+(p.stepTimer?1-p.stepTimer/90:0))/3];`)
 }
 return h
}
