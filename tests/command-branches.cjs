const {E,context:c,assert,vm,ctx}=require('./arena-harness.cjs');
let m,p,o;
function init(id,f=1,gap=55,air=false){
 m=E.newMatch({mode:'training',arena:true,stage:0,p1:id,p2:1,stocks:3,seed:38});m.count=0;
 [p,o]=m.players;
 const floor=m.stage.platforms[0];
 for(const [who,i] of [[p,0],[o,1]])Object.assign(who,{x:480+gap*f*i,y:floor.y-(air?76:0),face:i?-f:f,ground:!air,groundOn:air?null:floor,inv:0,vy:0,vx:0})
}
function tick(input={},n=1){
 for(let t=0;t<n;t++)E.step(m,[{...E.blank(),...input},E.blank()])
}
function waitFor(fn,max=70){
 for(let j=0;j<max;j++){if(fn())return;tick()}
 assert.fail([p.f.name,p.attack?.label,m.lastHitInfo?.label,p.x,o.x,o.damage,JSON.stringify(p.crest)].join(' '))
}
for(const f of [1,-1]){
 for(const seq of ['24','21','14','214','2141','21...','2....4','2'.repeat(39)+'1']){
  init(19,f,39);
  for(const n of seq)tick({x:['4','1'].includes(n)?-f:0,y:['2','1'].includes(n)?1:0});
  tick({attack:true});
  assert.equal(p.attack?.homura,6,seq);
  assert.equal(p.attack.face,f);
  waitFor(()=>o.damage);assert.equal(o.damage,17)
 }
 for(const seq of ['413','416','423','426']){
  init(19,f,106);
  for(const n of seq)tick({x:f*([1,4].includes(+n)?-1:n==='2'?0:1),y:+n<=3?1:0});
  tick({special:true});assert.equal(p.attack?.homura,2,seq);assert.equal(p.attack.face,f)
 }
 init(19,f);tick({x:-f},10);tick({},4);tick({y:1});tick({x:f,y:1,attack:true});
 assert.equal(p.attack?.homura,6);assert.equal(p.attack.face,-f);
 for(const q of [{x:-f},{x:-f,y:1},{y:1},{}]){
  init(19,f);tick(q,6);tick({...q,attack:true});assert(!p.attack?.homura)
 }
 init(19,f);tick({y:1});tick({x:-f,y:1});tick({},26);tick({attack:true});assert(!p.attack?.homura);
 for(const [x,y,release] of [[0,1,0],[1,.6,0],[-1,0,0],[0,1,12],[-1,0,9],[0,1,22],[0,1,27],[1,0,0],[0,0,0]]){
  init(0,f,48);p.crest={};c.crestWake(m,p);
  tick({x:f,special:true});tick({},6);tick({special:true});
  waitFor(()=>p.crest.link);
  if(release){tick({x:x*f,y});tick({},release)}
  tick({x:release?0:x*f,y:release?0:y,attack:true});waitFor(()=>!m.freeze);tick();
  if(release>=24||x===1&&!y||!x&&!y)assert(!p.attack?.crestStrike);
  else {assert(p.attack?.crestStrike,JSON.stringify([x,y,release,f]));assert.equal(p.attack.face,f)}
 }
}
console.log('PASS mirrored down-back rolls, drift, expiry, no single direction, actual Hayate second strike and stick release')
for(const f of [-1,1])for(const air of [false,true]){
 for(const [dir,x,y,dmg,name] of [['forward',1,0,14,'砲丸送り'],['back',-1,0,19,'逆落とし'],['up',0,-1,12,'天柱昇'],['down',0,1,10,'地鳴らし']]){
  init(4,f,50,air);tick({x:f,special:true});waitFor(()=>p.hold);
  tick({},air?6:14);tick({x:x*f,y,[air?'grab':'special']:true});
  waitFor(()=>p.hold?.finish.style==='kong');
  assert.equal(p.hold.finish.dir,dir);
  c.arenaFX(ctx,p,m);
  waitFor(()=>!p.hold);assert.equal(o.heldBy,null);assert.equal(o.damage,dmg);
  assert.equal(m.lastHitInfo.label,name);
  if(dir==='forward')assert(o.vx*f>0);
  if(dir==='back')assert(o.vx*f<0);
  if(dir==='up')assert(o.vy<0);
  if(dir==='down')assert(m.lastHitInfo.vy>0)
 }
 init(4,f,50,air);tick({x:f,special:true});waitFor(()=>p.hold);
 tick({x:f},30);assert.equal(o.damage,15);assert.equal(m.lastHitInfo.label,'金剛返し');
 init(4,f,50,air);p.crest={};c.crestWake(m,p);tick({x:f,special:true});waitFor(()=>p.hold);
 tick({y:-1,special:true});waitFor(()=>p.crest.link);tick({y:1,attack:true});waitFor(()=>p.attack?.crestStrike);
 assert.equal(p.attack.label,'大車輪・地鳴り')
}
const rows=c.guideRows(4,vm.runInContext('goroArts',c)).join('');
for(const name of ['砲丸送り','逆落とし','天柱昇','地鳴らし'])assert(rows.includes(name));
console.log('PASS 4 Kongo command throws, ground and air, default throw, mirrored inputs, awakening and move guide')
init(4,1,52);tick({x:1,special:true});waitFor(()=>p.hold);
assert(m.freeze);tick({y:1});tick({},7);tick({special:true});waitFor(()=>!p.hold);
assert.equal(m.lastHitInfo.label,'地鳴らし');
for(const delay of [4,13]){
 init(4,1,52);tick({x:1,special:true});waitFor(()=>p.hold);
 tick({},5);tick({y:1});tick({},delay);tick({special:true});waitFor(()=>!p.hold);
 assert.equal(m.lastHitInfo.label,delay===4?'地鳴らし':'金剛返し')
}
init(4,1,52);tick({x:1,special:true});waitFor(()=>p.hold);
tick({y:-1},4);tick({special:true});waitFor(()=>!p.hold);
assert(!p.crest?.left);assert.equal(p.crest.bits,4);
waitFor(()=>!p.landing);Object.assign(o,{x:p.x+52,y:p.y,vx:0,vy:0,stun:0,launch:null,ground:true,grabImmune:0,inv:0});
tick({x:1,special:true});waitFor(()=>p.hold);tick({y:1,special:true});waitFor(()=>p.crest.link);
assert(p.crest.left);tick({y:1,attack:true});waitFor(()=>p.attack?.crestStrike)
console.log('PASS stick release window and two different Kongo throws into awakening')
