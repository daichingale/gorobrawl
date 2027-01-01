// The two 4x8 sheets for each enemy are registered at (160,313).
// Poses are sampled from room time, never incremented by a browser animation loop.
export function createRaidMotion(K,quiet,invalidate,rig,fx){
 const clamp=x=>Math.min(1,Math.max(0,x));
 const pick=(q,frames)=>frames[Math.min(frames.length-1,Math.floor(clamp(q)*frames.length))];
 const span=(q,i,j)=>i+Math.round(clamp(q)*(j-i));
 let form=-1,images=[],old=null;
 function release(){form=-1;images=[];old=null}
 function warm(s,previous){
  if(form===s.form)return;
  old=previous&&form===s.form-1&&form<2&&s.intro>96?{images,b:previous.boss,form}:null;
  form=s.form;images=[];
  if(typeof Image!=='function')return;
  const art=K.raidBosses[form].art;
  const current=images;
  // Only load the old frame sheets on failure or for reduced motion.
  if(rig&&!quiet.matches){
   const img=new Image();current.rig=img;img.decoding='async';img.crossOrigin='anonymous';
   img.onload=()=>{if(current===images)invalidate()};
   img.onerror=()=>{if(current===images){current.rig=null;fallback()}};
   img.src='/eldias/raid/'+(form===3?'noxia':art+'-rig')+'.webp';
   return
  }
  fallback();
  function fallback(){
   for(const suffix of ['-poses','-magic']){
    const img=new Image();
    images.push(img);img.decoding='async';img.crossOrigin='anonymous';
    img.onload=()=>{if(images.includes(img))invalidate()};
    img.src='/eldias/raid/'+art+suffix+'.webp'
   }
  }
 }
 function pose(i,b,t,hard,fall){
  if(fall!=null)return pick(fall/38,i===3?[12,13,14,14,15,15]:[13,60,61,14,62,63]);
  const a=b.attack,rage=t-b.roarAt;
  if(b.stagger){
   const elapsed=(hard?64:94)-b.stagger;
   return b.stagger<13?pick(1-b.stagger/13,[14,8,0]):pick(elapsed/18,[13,13,14,14,15])
  }
  if(!a&&rage>=0&&rage<78){
   const cry=[[8,28,29,56,57,58,59,12,12,12,58,57,29,0],
    [8,28,29,9,30,31,12,12,12,31,30,10,3,0],
    [8,4,0,1,2,3,9,10,12,12,12,9,3,2,1],
    [15,14,0,1,2,3,8,9,10,11,63,63,62,61,60,0]];
   return pick(rage/78,cry[i])
  }
  if(!a){
   if(b.flash>3)return 13;
   if(b.recover)return pick((52-b.recover)/50,i===3?[12,13,14,14,14,8,0]:[13,14,14,8,4,0]);
   const moving=Math.abs(b.stride||0)>.95;
   if(quiet.matches)return 0;
   const beat=t*(b.phase===3?1.35:b.phase===2?1.15:1);
   if(moving)return i===3?span(beat%48/48,0,7):16+Math.floor(beat/(i===0?6:8))%4;
   return i===3?pick(beat%92/92,[0,1,2,3,4,5,6,7,6,5,4,3,2,1]):pick(beat%62/62,[0,1,2,3,2,1])
  }
  const {type,age,len}=a,wind=1-a.t/a.total,q=age/len;
  const act=(ready,strike)=>age?pick(q,strike):pick(wind,ready);
  if(i===0){
   switch(type){
    case 'cleave':return age?span(age/23,40,45):span(wind,32,39);
    case 'charge':return age?pick(q,[52,53,54,55,52,53,54,55,11]):span(wind,48,51);
    case 'vault':return age?pick(age/35,[9,10,10,10,5,6,7,11]):pick(wind,[0,4,8,48,49,50,51]);
    case 'quake':case 'fault':case 'jaws':
     return age?pick(q,[44,44,44,45,46,47,4,0]):span(wind,32,43);
    case 'saws':case 'stampede':
     return act([20,21,22,23,24,25],[26,27,27,26,25,24,25,26,27,20]);
    case 'foundry':case 'hailfire':
     return act([0,28,29,30,31],[30,31,30,29,30,31,30,29,28,0]);
    case 'anvils':case 'crater':return act([4,20,21,22,23,5],[5,22,21,6,7,7,4,0]);
    default:return act([4,8,28,29,56,57,58,59],[12,12,12,58,57,30,31,4,0])
   }
  }
  if(i===1){
   switch(type){
    case 'shower':case 'petals':case 'zenith':case 'eclipseFall':
     return age?span(q,40,47):span(wind,32,39);
    case 'needles':case 'dawn':case 'binary':
     return age?span(q,50,59):pick(wind,[0,4,24,25,48,49]);
    case 'scissor':case 'mirror':
     return act([0,1,2,10,30,31],[10,1,29,28,4,5,11,8,0]);
    case 'comet':case 'pendulum':
     return act([8,20,21,22,5,24,25],[26,27,7,6,7,26,25,24,4,0]);
    case 'veil':case 'waning':return act([0,8,4,28,29,30,31],[31,10,9,2]);
    default:return act([8,20,21,22,23],[9,12,31,30,10,3,2,1])
   }
  }
  if(i===2){
   switch(type){
    case 'gaze':return act([0,1,20,21,21],[22,22,22,22,23,4]);
    case 'descent':return age?(age<32?span(age/31,40,44):span((age-32)/36,45,47)):span(wind,32,39);
    case 'crossbolt':case 'vortex':case 'chain':
     return age?span(q,51,59):pick(wind,[0,4,5,48,49,50]);
    case 'rifts':case 'thunder':case 'requiem':
     return act([8,4,24,25,9],[26,27,11,8,7,6,5,4,1]);
    case 'toll':case 'gate':return act([0,1,2,3,12,31],[31,3,2,1,5,4,28,15,4]);
    default:return act([0,4,28,29,30,9],[30,31,12,9,3,2,1,0])
   }
  }
  switch(type){
   case 'singularity':return age?pick(q,[27,26,27,28,29,30,31,31,30,29,28,16]):span(wind,16,27);
   case 'sever':return age?44:span(wind,32,43);
   case 'cleave':case 'sixWings':case 'coronation':
    return age?span(q,40,47):span(wind,32,39);
   case 'permafrost':case 'solar':case 'needles':case 'mirror':
    return act([0,1,48,49,50],[51,51,50,49,48,8,9,10,11]);
   case 'wildfire':case 'crater':case 'crucible':case 'ragnarok':
    return act([0,52,53,54,55],[55,54,53,52,60,61,62,63]);
   case 'sigils':case 'chain':case 'plasma':case 'trinity':
    return act([1,2,3,56,57,58,59],[59,58,57,56,57,58,59,11,10,9,8]);
   case 'descent':case 'charge':return act([0,14,15,14,8],[9,10,11,12,14,15,14,8]);
   case 'extinction':return act([15,14,13,60,61,62,63,32,36,39],[40,41,42,43,44,45,46,47]);
   default:return act([0,1,60,61,62,63],[63,62,61,60,8,9,10,11,7,6])
  }
 }
 function stamp(c,sheets,idx,size,still){
  const sheet=sheets[idx>>5];
  if(!sheet?.naturalWidth){
   if(!still?.naturalWidth)return false;
   c.drawImage(still,-size/2,-size,size,size);return true
  }
  const id=idx%32,width=size*320/290;
  c.drawImage(sheet,(id%4)*320+2,(id>>2)*320+2,316,316,-width*158/320,-width*311/320,width*316/320,width*316/320);
  return true
 }
 function farewell(c,s,sizes,stills){
  if(!old)return false;
  const age=132-s.intro;
  if(age>=36||quiet.matches){old=null;return false}
  const {form:i,b,images:prior}=old;
  c.save();c.globalAlpha=1-clamp((age-22)/14);
  c.translate(b.x,388);c.scale(-b.face,1);
  if(prior.rig?.naturalWidth)rig.paint(c,prior.rig,i,b,s.frame+age,age*1.25,fx);
  else stamp(c,prior,pose(i,b,0,false,age*1.25),sizes[i],stills[i]);
  c.restore();return true
 }
 function draw(c,s,b,size,still,death,sub=0){
  const i=s.form,fall=s.tower?.tick??death;
  if(images.rig?.naturalWidth){
   const t=quiet.matches?0:s.frame+sub;
   rig.paint(c,images.rig,i,b,t,fall,quiet.matches?null:fx,sub);return true
  }
  const idx=pose(i,b,s.frame,s.hard,fall);
  return stamp(c,images,idx,size,still)
 }
 return {warm,draw,release,pose,farewell}
}
