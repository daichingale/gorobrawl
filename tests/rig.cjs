// 20 independent motion passes across the real roster. Check each frame of the
// animation, then draw both facings at startup, impact and recovery.
const {E,context,vm,assert}=require('./arena-harness.cjs');
const {sampleRig,attackPose,footTarget,jointXY,avatar}=vm.runInContext('({sampleRig,attackPose,footTarget,jointXY,avatar})',context);
const passes=[
 ...['neutral','side','up','down','dash'].map(d=>['attack',d,false]),
 ...['neutral','side','back','up','down'].map(d=>['attack',d,true]),
 ...['side','up','down'].map(d=>['heavy',d,false]),
 ...['neutral','side','up','down'].map(d=>['special',d,true]),
 ['grab','side',false],['run','side',false],['throw','back',true]
];
let depth=0,draws=0,samples=0,tag;
function numeric(...args){
 for(const x of args)if(typeof x==='number'&&!Number.isFinite(x))throw Error('Bad coordinate '+tag)
}
const c=new Proxy({canvas:{width:960},save(){depth++},restore(){assert(--depth>=0)},createLinearGradient(...args){numeric(...args);return {addColorStop:numeric}}},{get:(o,k)=>k in o?o[k]:numeric});
for(const [index,[kind,dir,air]] of passes.entries()){
 for(let id=0;id<E.FIGHTERS.length;id++){
  const p=E.newMatch({mode:'online',arena:true,p1:id,p2:0,stage:0,stocks:3}).players[0];
  p.ground=!air;p.vx=kind==='run'?5:0;
  const a=p.attack=['run','throw'].includes(kind)?null:E.move(p,kind,dir,1);
  if(kind==='throw')p.hold={finish:{style:'wheel',frames:16},age:0};
  const last=a?a.end-1:kind==='run'?24:16,keys=new Set();
  const drawAt=new Set([0,Math.floor(last/2),last,a?.start,a?.start-2,a?.start+a?.active-1]);
  for(let t=0;t<=last;t++){
   tag=[p.f.name,kind,dir,t].join(' ');
   if(a)a.t=t;if(p.hold)p.hold.age=t;
   const before=JSON.stringify(p.attack);
   const q=sampleRig(p,t,attackPose(p));samples++;
   numeric(...Object.values(q));keys.add(JSON.stringify(q));
   assert(q.weight>=0&&q.weight<=1,tag);
   for(const side of [-1,1]){
    const [x,y]=footTarget(q,side,12,air);numeric(x,y);
    if(!air&&side===1&&q.chamber)assert(y+q.drop<-3,tag);
    if(!air&&(side===-1||!q.kick&&!q.chamber)&&!q.roll&&!q.run)assert(Math.abs(y+q.drop+3)<.001,tag);
    numeric(...jointXY(side*8,-25,x,y,13,-1))
   }
   if(drawAt.has(t))for(const f of [-1,1]){
    avatar(c,p,300,340,.92,f,t);draws++;assert.equal(depth,0,tag)
   }
   assert.equal(JSON.stringify(p.attack),before,tag)
  }
  if(last>3)assert(keys.size>=3,tag)
 }
 console.log('PASS',index+1,kind,dir,air?'air':'ground',E.FIGHTERS.length)
}
assert.equal(passes.length,20);
console.log({draws,samples})
// Secondary states reached only through repeated inputs and charge holds.
for(const id of [0,2,14,15]){
 const p=E.newMatch({mode:'online',arena:true,p1:id,p2:1,stage:0,stocks:3}).players[0];
 p.ground=true;
 const a=p.attack=E.move(p,'special',id?'neutral':'side',1);
 const keys=new Set();
 for(let n=0;n<3;n++){
  if(id){a.held=a.holdMax*n/2;a.pitch=n-1}
  else{a.series=n+1;a.flight=n===2?'lift':'drive';a.t=a.start+2}
  const q=sampleRig(p,0,attackPose(p));
  keys.add(JSON.stringify([q.x,q.y,q.angle,q.weight]));
  avatar(c,p,100,100,1,1,0);assert.equal(depth,0)
 }
 assert.equal(keys.size,3,p.f.name)
}
for(const side of [-1,1]){
 const tuck=footTarget({phase:0,step:0,drop:0,run:0,tuck:.9,tilt:0},side,13,true);
 assert(tuck[1]<-3)
}
console.log('PASS charge holds, three cuts and tucked ankles')
