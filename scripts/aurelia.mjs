// Reusable, deterministic animation bank. A cell is addressed by form (0..2)
// and local index (0..29). The foot plane is y=0. Scale the whole context
// uniformly for a smaller fighter, and mirror once when facing right.
export function createAurelia(){
 const base=[
  [[0,0,390,360,200],[397,0,400,360,180],[798,0,456,360,211]],
  [[0,361,407,370,166],[409,361,387,370,159],[796,361,458,370,210]],
  [[0,733,360,521,184],[361,733,451,521,234],[812,733,442,521,222]]
 ];
 const heights=[156,178,303];
 // Registration for each new cel: horizontal pivot, drawn square extent,
 // optional vertical pivot, optional direction reversal.
 const pivots=[
  [
   [143,170],[135,178],[138,176],[132,173],[138,160],[139,164],[136,162],[132,174],[132,171],
   [149,158],[177,195],[178,191],[162,181],[180,178],[163,183],[125,158],[148,164],[154,159],
   [153,158],[131,158],[173,190],[134,161],[133,174],[168,160],[138,168],[126,170],[146,158]
  ],[
   [111,193],[115,204],[117,214],[104,186],[106,190],[97,191],[110,187],[124,204],[126,186],
   [115,184],[131,205],[128,207],[126,195],[119,212],[123,215],[134,198],[115,199],[135,194],
   [98,176],[126,177],[154,213],[91,176],[127,175],[120,183],[134,179],[118,181],[102,178]
  ],[
   [104,276],[164,283],[205,276,295,-1],[154,287],[151,304],[152,305],[151,302],[150,304],[154,296],
   [151,302],[150,303],[151,307],[99,291],[163,312,295,-1],[150,294],[150,303],[150,303],[151,306],
   [150,302],[150,303],[168,304],[161,291],[199,300],[144,296],[148,278],[157,293],[150,305]
  ]
 ];
 const keys=k=>[0,1,2].map(bank=>'aurelia-'+k+bank);
 const forms=base.map((row,k)=>{
  const list=row.map(([x,y,w,h,ax])=>({key:'aurelia',x,y,w,h,ax,ay:h,scale:heights[k]/h,flip:1}));
  const names=keys(k);
  for(const [i,[ax,size,ay=295,flip=1]] of pivots[k].entries()){
   list.push({key:names[Math.floor(i/9)],x:i%3*300,y:Math.floor(i%9/3)*300,w:300,h:300,ax,ay,scale:size/300,flip})
  }
  return list
 });
 function draw(c,sheets,k,id){
  const f=forms[k][id],image=sheets[f.key];
  if(!image?.naturalWidth)return false;
  c.save();c.scale(f.scale*f.flip,f.scale);
  c.drawImage(image,f.x,f.y,f.w,f.h,-f.ax,-f.ay,f.w,f.h);
  c.restore();return true
 }
 const moves=[['thread','stitch','shears'],['plume','glide','shuttle'],['eclipse','spindle','hourglass']];
 // Progress is normalized separately for takeoff, airtime and landing.
 const clips={
  idle:[0],run:[3,4,5,4],jump:[6,7,8],land:[9,10,11,6,0],
  guard:[21,22,22],parry:[22,23,21,0],hit:[24,25,26],down:[26,27,27],
  rise:[27,28,21,0],victory:[28,29,29,29]
 };
 // Nonnegative entries refer to the local three-frame attack row.
 // Negative entries borrow a cel from the same form (-1 is idle).
 const patterns={
  thread:[[-1,-22,0,0],[1,1,2,2,2],[1,-22,-1]],
  stitch:[[-1,-7,0,0],[1,2,2,1,2],[1,-22,-1]],
  shears:[[-1,0,1,1],[2,2,1,1,2],[0,-22,-1]],
  plume:[[-1,-7,0,0],[1,2,1,0,1,2],[1,-22,-1]],
  glide:[[-1,-7,-8,0],[1,1,2,2,2,1],[-10,-11,-12]],
  shuttle:[[-1,0,0,1],[2,2,1,2,1],[-10,-11,-12]],
  eclipse:[[-1,0,1,1],[2,2,1,1,2,2],[1,0,-1]],
  spindle:[[-1,-23,0,0],[1,1,2,2,1],[2,-22,-1]],
  hourglass:[[-1,-23,0,1,1],[1,1,1,1,2,2],[1,0,-1]]
 };
 const select=(seq,u)=>seq[Math.max(0,Math.min(seq.length-1,Math.floor(u*seq.length)))];
 function sample(k,name,u){
  const seq=clips[name];
  if(seq)return select(seq,u);
  const j=moves[k].indexOf(name);
  if(j<0)return 0;
  const i=12+j*3;
  // Release begins at 40%. Match the impact silhouette to the move.
  const [windup,release,end]=patterns[name];
  const frame=u<.4?select(windup,u/.4):u<.85?select(release,(u-.4)/.45):select(end,(u-.85)/.15);
  return frame<0?-frame-1:i+frame
 }
 function boss(k,b,intro=0){
  if(intro>0&&intro<=45)return intro>21?sample(k,'jump',1-(intro-21)/24):sample(k,'land',1-intro/21);
  const a=b.attack;
  if(b.stagger){
   const elapsed=b.staggerTime-b.stagger;
   if(elapsed<11)return sample(k,'hit',elapsed/11);
   if(b.stagger<=15)return sample(k,'rise',1-b.stagger/15);
   return sample(k,'down',(elapsed-11)/16)
  }
  if(a)return sample(k,a.cast||a.type,a.age ? .4+.45*(a.age-1)/a.len : .4*(1-(a.t+1)/(a.total+1)));
  if(b.follow)return sample(k,b.follow.type,1-.15*b.follow.left/b.follow.duration);
  if(b.flash>2)return 24;
  if(b.gaitWeight>.32)return sample(k,'run',(b.walk%78)/78);
  return 0
 }
 return {forms,keys,heights,draw,clips,moves,sample,boss}
}
