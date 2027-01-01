// Sample the generated client with the real move table. Do not start a second
// simulation clock or feed rendering data back into the shared move objects.
const {assert,fs,E,vm,context}=require('./arena-harness.cjs');
const fx=vm.runInContext('arcana',context);
const ids=new Set(),seen=[];
let sprite,loads=0,depth=0;
context.Image=class{set src(path){loads++;sprite=this;assert(path.endsWith('/eldias/arcana.webp'))}};
const finite=(...v)=>assert(v.every(Number.isFinite),v.join(','));
const c={save(){depth++},restore(){depth--},globalAlpha:1,beginPath(){},stroke(){},moveTo:finite,lineTo:finite,
 translate:finite,rotate:finite,scale:finite,bezierCurveTo:finite,
 drawImage(img,x,y,w,h,...rect){
  assert.equal(img,sprite);finite(x,y,w,h,...rect);
  assert(x>=0&&x+w<=512&&y>=0&&y+h<=1536);
  const id=x/128+y/128*4;
  ids.add(id);seen.push(id)
 }};
const fighter=i=>E.newMatch({stage:0,arena:true,p1:i,p2:1,mode:'cpu',stocks:3}).players[0];
assert(fs.existsSync('assets/eldias/arcana.webp'));
const p=fighter(0);
fx.cues(c,p);
assert(!fx.bolt(c,{style:'arrow'},p.f,1));
sprite.complete=true;sprite.naturalWidth=512;
let shots=0,attacks=0;
for(const [i,f] of E.FIGHTERS.entries()){
 const q=fighter(i);
 for(const face of [-1,1])for(const ground of [true,false]){
  q.face=face;q.ground=ground;
  for(const kind of ['heavy','special','attack'])for(const dir of ['side','up','down','neutral']){
   const a=q.attack=E.move(q,kind,dir,face);
   a.t=a.start-1;fx.cues(c,q);
   a.t=a.start;
   const before=JSON.stringify(a);
   const ok=fx.stroke(c,q,a,E.hitbox(q,a));
   if(kind==='heavy'&&dir==='side')assert(ok,f.name);
   if(ok)attacks++;
   if(a.projectile){
    const z={a,x:90,y:202,vx:face*a.boltSpeed,vy:a.boltVy||0,r:a.boltRadius||9,style:a.boltStyle||''};
    if(fx.bolt(c,z,q.f,42))shots++;
    else assert(['cart','echoStar'].includes(z.style)||a.sky,f.name+' '+a.label);
    if(f.role==='corvid'&&a.plume)assert.equal(seen.at(-1),14);
    if(f.role==='crane'&&a.plume)assert.equal(seen.at(-1),36);
    if(f.role==='orbis'&&a.moonRing)assert.equal(seen.at(-1),46)
   }
   assert.equal(JSON.stringify(a),before);assert.equal(depth,0)
  }
 }
}
const king=fighter(36);
for(const [blade,id] of [26,17,16,18,20].entries()){
 king.blade=blade;
 const a=E.move(king,'heavy','side',1);a.t=a.start+3;
 fx.stroke(c,king,a,E.hitbox(king,a));assert.equal(seen.at(-1),id)
}
fx.cues(c,{...p,anchorClock:{x:1,y:2}});
const hook=fighter(24);hook.ground=true;hook.attack=E.move(hook,'grab','side',1);hook.attack.t=hook.attack.start+4;
vm.runInContext('grappleFX',context)(c,hook,{players:[hook]});assert.equal(seen.at(-1),39);
const ring=E.move(king,'special','neutral',1);
fx.bolt(c,{x:10,y:30,a:ring,style:ring.boltStyle,vx:8,vy:0},king.f,12);assert.equal(seen.at(-1),4);
for(const [role,style,r] of [['command','',14],['goblin','sticky',10],['relic','bomb',10],['command','field',29]]){
 assert(fx.bolt(c,{x:20,y:90,heading:128,style,r},{role},50))
}
assert.equal(loads,1);
assert.equal(ids.size,48,'unused cells '+Array.from({length:48},(_,i)=>i).filter(i=>!ids.has(i)));
vm.runInContext('gameUI.prefs.Particles=false',context);
const a=E.move(p,'heavy','side',1);a.t=a.start;
assert(!fx.stroke(c,p,a,E.hitbox(p,a)));
assert(fx.bolt(c,{style:'arrow',heading:0,x:22,y:23},p.f,55));
assert(!fx.bolt(c,{style:'echoStar'},p.f,1));
assert(!fx.bolt(c,{style:'cart'},p.f,1));
assert.equal(depth,0);
console.log('PASS',E.FIGHTERS.length,'fighters,',attacks,'melee,',shots,'projectiles,',ids.size,'arcana cells');
