// Run on each built edition. Use real move definitions and accepted engine
// contacts; tests put the dummy back at the same mark between exchanges.
const {E,context:c,assert,vm,ctx}=require('./arena-harness.cjs');
const book=vm.runInContext('crestBook',c);
assert.equal(book.filter(Boolean).length,51);
assert.equal(new Set(book.filter(Boolean).map(a=>a[2])).size,51);
let m,p,o,i;
function init(n,face=1){
 i=n;m=E.newMatch({mode:'training',arena:true,stage:0,p1:i,p2:1,stocks:3,seed:32});m.count=0;
 [p,o]=m.players;p.x=480;p.face=face;p.inv=0;p.ground=true;
 reset()
}
function reset(dist=43){
 m.freeze=0;
 Object.assign(o,{x:p.x+dist*p.face,y:p.y,damage:0,dead:0,inv:0,vx:0,vy:0,launch:null,stun:0,guard:false,ground:true});
}
function frame(q={}){E.step(m,[{...E.blank(),...q},E.blank()])}
function special(dir='neutral',state={}){return c.move({...p,...state},'special',dir,p.face)}
function hit(extra={},owner=p){
 reset();
 const a={kind:'attack',dir:'neutral',face:p.face,dmg:5,k:5,growth:.075,angle:-.55,label:'弱',...extra};
 c.applyHit(m,owner,o,a,{x:o.x,y:o.y-25});
 m.freeze=0
}
function goal(){
 const up=()=>{p.ground=false;p.y=220;p.groundOn=null};
 const guard=()=>{p.guard=true;p.guardAge=1;c.applyHit(m,o,p,{kind:'attack',dir:'side',face:-1,dmg:3,k:3,angle:-.5},{x:p.x,y:p.y-22});m.freeze=0;p.guard=false;p.blockLag=0};
 switch(i){
 case 0:for(const flight of ['drive','lift'])hit({...special('side'),series:3,flight});break;
 case 1:hit({label:'火乃・地火'});hit(special('side'));break;
 case 2:guard();hit(special('down'));break;
 case 3:hit({label:'双晶光線'});break;
 case 4:for(const d of ['back','up'])hit(c.groundThrow(p,d));break;
 case 5:up();hit();p.phase='anchor';frame();break;
 case 6:hit(special());hit(special('side',{form:'beast'}));break;
 case 7:p.energy=77;guard();hit(special());break;
 case 8:for(let spell=0;spell<3;spell++)hit(special('neutral',{spell,energy:100}));break;
 case 9:up();for(const crestReturn of [false,true])hit({...special(),crestCast:4,crestReturn});break;
 case 10:hit();hit({kind:'special',label:'灯霊追撃'});break;
 case 11:for(let j=0;j<3;j++){p.relay=j;hit()}break;
 case 12:hit(special('down'));up();hit();break;
 case 13:for(let j=0;j<3;j++)hit(special());break;
 case 14:hit();p.powerMeter=60;c.arenaStart(m,p,special('side'));hit();break;
 case 15:up();p.glide=20;p.vy=-4;frame();hit(special());break;
 case 16:hit();hit({kind:'special',label:'影の追撃'});break;
 case 17:p.attack=special();p.attack.t=p.attack.start;c.applyHit(m,o,p,{kind:'attack',dir:'side',face:-1,dmg:6,k:3,angle:-.4},{x:p.x,y:p.y-25});hit(special('side'));break;
 case 18:hit();hit({},p.twin);break;
 case 20:p.relic=0;hit();break;
 case 21:p.limit=100;frame();break;
 case 22:p.damage=101;frame();break;
 case 23:p.oathReady=false;guard();break;
 case 24:p.groundOn={tempOwner:0};hit();break;
 case 25:hit(special('side'));hit();break;
 case 26:up();hit(special('side'));hit(special());break;
 case 27:hit(special('down'));hit(c.move(p,'attack','side',1));break;
 case 28:guard();hit(special());break;
 case 29:hit(special());hit(special('side').finish);break;
 case 30:p.damage=24;frame({y:1,special:true});for(let j=0;j<73;j++)frame();break;
 case 31:p.trace={x:410,y:p.y,life:145};hit(special());c.executeAction(m,p,special('down'));break;
 case 32:for(let j=0;j<3;j++)hit(special('side'));break;
 case 33:p.wind=3;frame();break;
 case 34:hit({label:'時限爆破'});break;
 case 35:hit(special('side'));frame();break;
 case 42:hit({motion:'stake',label:'流星杭'});break;
 case 43:p.insignia={heat:3};hit({...special('side'),fuseShot:true,blast:62});break;
 case 44:for(const motion of ['mirror','needle'])hit({motion});break;
 case 45:up();hit({talon:true});p.insignia={flap:5};frame();break;
 case 46:hit({motion:'rally'});break;
 case 47:p.insignia={shields:3};frame();break;
 case 48:for(const pitch of [-1,1])hit({...special(),sighting:true,pitch});break;
 case 49:p.insignia={cloud:{x:460,y:260,t:40}};hit(special('down'));break;
 case 50:hit(special('side'));break;
 case 51:hit(special());break;
 default:c.fulfill(m,p,i-35);frame()
 }
}
function starter(){
 const names={0:'疾風三連・二段',1:'火乃・地火',10:'灯霊追撃',16:'影の追撃',42:'穂先跳び',44:'白夜の針',47:'城門崩し',48:'三葉散らし',49:'星雷崩し'};
 if(names[i])return {kind:'special',label:names[i]};
 if([3,14,20,37,45].includes(i))return {kind:'attack',dir:'neutral',air:i===45};
 if(i===41)return {...special(),crestReturn:true};
 if(i===11)return special('side');
 const moves=['neutral','side','down'].map(dir=>special(dir,{ground:true,damage:105,energy:100,oathReady:false}));
 return moves.map(a=>a.finish||a).find(a=>c.crestStarter(i,a))
}
function button(){
 const k=book[i][4],f=p.crest?.face||p.face;
 return {[k.endsWith('弱')?'attack':'special']:true,x:k[0]==='←'?-f:k[0]==='→'?f:0,y:k[0]==='↑'?-1:k[0]==='↓'?1:0}
}
const errors=[];
for(const [id,row] of book.entries())if(row){
 try{
  init(id);frame(button());assert(!p.attack?.crestStrike);
  init(id);goal();assert(p.crest?.left,'wake '+JSON.stringify(p.crest));
  assert(c.guideRows(i,vm.runInContext('goroArts',c)).join('').includes(row[2]));
  const a=starter();assert(a,'starter');hit(a);assert(p.crest.link,'link '+JSON.stringify(a));
  reset();frame(button());
  assert(p.attack?.crestStrike,'activation '+p.attack?.label);assert.equal(p.attack.label,row[2]);
  assert(!p.crest.left&&!p.drawCharge);
  for(let t=0;t<60;t++){c.arenaFX(ctx,p,m);frame();assert(Number.isFinite(o.x+o.y+p.x+p.y+o.damage))}
  assert(o.damage>0,'contact');
  assert(!p.crest?.left,'repeated');
  init(id,-1);goal();hit(starter());reset();frame(button());assert(p.attack?.crestStrike,'mirror')
 }catch(e){errors.push([id,row[2],e.message.slice(0,135),e.stack.split('\n')[1]])}
}
if(errors.length){console.error(errors);process.exit(1)}
console.log('PASS 51 goals, starters, directional branches both ways, hit / FX and move guide')
// Full directional inputs with no starter injection. After the first frame
// use real hitstop, launch, movement, and the same controls as a client.
function until(check,max=140){
 for(let j=0;j<max;j++){if(check())return;frame()}
 assert.fail('timeout '+i+' '+JSON.stringify(p.crest)+' '+p.attack?.label)
}
init(22);p.damage=102;frame();assert(p.crest.left);
frame({y:1,special:true});until(()=>p.crest.link);
assert(m.freeze);
frame(button());until(()=>p.attack?.crestStrike);
until(()=>o.damage>17);assert.equal(p.crest.left,0);
init(33);
for(let n=0;n<3;n++){
 frame({special:true,y:1});until(()=>!p.attack);frame()
}
assert(p.crest.left);
frame({special:true,x:1});until(()=>p.crest.link);
frame(button());until(()=>p.attack?.crestStrike);assert(!p.anchorClock);
init(30);goal();until(()=>!p.attack);reset(80);
frame({special:true,x:1});until(()=>p.crest.link);frame(button());until(()=>p.attack?.crestStrike);
init(21);goal();frame(button());assert(!p.attack?.crestStrike);
init(21);goal();hit(starter());p.stun=8;frame(button());assert(!p.attack?.crestStrike&&!p.crest.link);
init(21);goal();p.dead=1;frame();assert(!p.crest?.left);
init(22);goal();for(let t=0;t<730;t++)frame();assert(!p.crest?.left);
init(30);goal();p.crest.link=1;frame(button());assert(!p.attack?.crestStrike);
init(36);goal();hit(starter());frame({edict:1});assert(!p.drawCharge);frame(button());assert(!p.attack?.crestStrike);
init(9);goal();hit(starter());p.ground=false;p.y=215;
p.attack=special('side');m.freeze=4;frame(button());until(()=>p.attack?.crestStrike);
init(1);o.guard=true;o.guardAge=5;
c.applyHit(m,p,o,{...special(),label:'火乃・地火'},{x:o.x,y:o.y-27});hit(special('side'));assert(!p.crest?.left);
init(35);m.s.arena=false;frame();hit(special('side'));frame();assert(!p.crest);
console.log('PASS real command routes, airborne hitstop, guard, interruption, expiry, stock and royal exclusion')
for(const id of [2,4,7,17,23,28,29,47]){
 init(id);o.hpBoss=true;
 hit();hit(special('side'));assert(p.crest.left,'boss goal '+id);
 hit();frame(button());assert(p.attack?.crestStrike,'boss branch '+id)
}
console.log('PASS HP boss alternatives including converted throws')
// Compare motion with and without the crest on the same stage and fighter.
// The actual goal for every slot is covered in the loop above.
const aids=vm.runInContext('crestAid',c);
function lineUp(id,awake=true,face=1,dist=250){
 init(id,face);
 const floor=m.stage.platforms[0];
 Object.assign(p,{x:480-170*face,y:floor.y,ground:true,groundOn:floor,vy:0,vx:0});
 reset(dist);o.groundOn=floor;
 if(awake){p.crest={};c.crestWake(m,p)}
}
function motionSample(id,awake,jump){
 lineUp(id,awake);
 const {x,y}=p;let height=0;
 for(let t=0;t<30;t++){frame(jump?{jump:true}:{x:1});height=Math.max(height,y-p.y)}
 return jump?height:p.x-x
}
for(const [id,seconds] of [[2,10],[4,10],[22,9],[28,10],[30,10],[34,8],[43,9],[47,9],[0,8]]){
 lineUp(id);assert.equal(p.crest.left,seconds*60);
 const notes=[];c.guideRows(i,vm.runInContext('goroArts',c),notes);const guide=JSON.stringify(notes);
 assert(guide.includes(seconds+'秒間だけ派生可能'));
 if(aids[id])assert(guide.includes(aids[id].title));
 for(const jump of [false,true]){
  const base=motionSample(id,false,jump),buff=motionSample(id,true,jump);
  if(aids[id]?.[jump?'jump':'run']>1)assert(buff>base+10,id+' mobility');
  else assert.equal(base,buff)
 }
 lineUp(id);for(let t=0;t<seconds*60-1;t++)frame();
 assert.equal(p.crest.left,1);frame();assert.equal(p.crest.left,0);
 assert.equal(p.crest.cool,239)
}
for(const [id,frames] of [[2,6],[4,4],[28,6],[47,5]]){
 lineUp(id);
 const input={x:id===2?0:1,special:true};
 frame(input);assert.equal(p.inv,frames);assert(p.crest.used);
 c.arenaFX(ctx,p,m);
 for(let t=0;t<frames;t++){assert(!c.eligible(p));frame()}
 assert(c.eligible(p));until(()=>!p.attack);
 frame(input);assert(p.attack);assert.equal(p.inv,0);
 lineUp(id,false);frame(input);assert.equal(p.inv,0)
}
for(const face of [1,-1]){
 lineUp(30,true,face);
 const x=p.x;
 frame({x:face,special:true});assert(p.attack.rootStep);assert(p.crest.used);
 assert((p.x-x)*face>160&&(o.x-p.x)*face>70);
 c.arenaFX(ctx,p,m);
 until(()=>p.crest.link);frame(button());until(()=>p.attack?.crestStrike);
 assert.equal(p.crest.left,0)
}
// Blink onto a raised platform, but the opponent can still dodge during startup.
lineUp(30);const upper=m.stage.platforms[2];
Object.assign(o,{x:650,y:upper.y,groundOn:upper});p.x=410;
frame({x:1,special:true});assert(p.attack.rootStep);assert.equal(p.groundOn,upper);
o.inv=30;for(let t=0;t<22;t++)frame();assert(!p.crest.link&&p.crest.used);
for(const blocked of ['air','behind','edge','far','wall','broken','close','spent']){
 lineUp(30);
 if(blocked==='air')o.ground=false;
 if(blocked==='behind')o.x=p.x-160;
 if(blocked==='edge')o.x=780;
 if(blocked==='far')o.x=p.x+310;
 if(blocked==='wall')m.stage.platforms.push({x:392,y:301,w:25,h:80,solid:true});
 if(blocked==='broken')m.stage.platforms[0].disabled=true;
 if(blocked==='close')o.x=p.x+72;
 if(blocked==='spent')p.crest.used=true;
 const x=p.x;frame({x:1,special:true});
 assert(!p.attack.rootStep&&Math.abs(p.x-x)<3,blocked);
 if(blocked!=='spent')assert(!p.crest.used,blocked)
}
console.log('PASS variable durations, buff isolation, single-use invulnerability, mirrored blink, wall and edge checks')
