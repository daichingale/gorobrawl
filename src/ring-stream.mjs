// One shared reference per ring. Delta nodes use [] for deletion, [value]
// for replacement and alternating key/patch pairs for changed subtrees.
function changes(a,b,commit){
 if(a===b)return;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b)
    ||Array.isArray(b)&&a.length!==b.length){
  // Never put mutable simulation objects in the stream reference.
  return [b&&typeof b==='object'?JSON.parse(JSON.stringify(b)):b]
 }
 let patch;
 for(const k in b){
  const v=b[k];
  if(a[k]===v||v===undefined)continue;
  const part=changes(a[k],v,commit);
  if(!part)continue;
  if(commit&&part.length===1)a[k]=part[0];
  (patch??=[]).push(k,part)
 }
 for(const k in a)if(!Object.hasOwn(b,k)||b[k]===undefined){
  (patch??=[]).push(k,[]);
  if(commit)delete a[k]
 }
 return patch
}

// Spark positions are only used for canvas drawing. Keep all simulation,
// animation and hit data at original precision.
function compact(m){
 return {...m,particles:m.particles.map(p=>[Math.round(p.x),Math.round(p.y),Math.round(p.size*10),Math.ceil(p.life),p.color])}
}

export function broadcast(room,view,target=null,early=false){
 const previous=room.streamBase;
 const shared=!target&&!early;
 const id=room.matchId;
 const next=(previous?.seq||0)+1;
 const keyframe=!previous||previous.id!==id||next%60===0||view.over||view.draft?.pending;
 let standard,full,delta,wire,ack,base=null;
 for(const c of target?[target]:room.members.values()){
  if(c.seat<0&&c.zone!=='watch'||early&&!c.urgent)continue;
  c.urgent=false;
  // Do not build up seconds of obsolete updates on a slow socket. Let
  // the queue drain before sending a single fresh, independent frame.
  const limit=c.stream?(c.congested?4096:24576):160000;
  if((c.ws.bufferedAmount||0)>=limit&&!view.over){
   c.congested=true;c.base=null;continue
  }
  c.congested=false
  if(!c.stream){
   if(!early)room.send(c,standard??=JSON.stringify({type:'snapshot',matchId:id,match:view}));
   continue
  }
  // Ephemeral frames sent to an individual never move the common baseline.
  const canPatch=!keyframe&&c.base===previous;
  if(early&&!canPatch)continue;
  if(!wire){
   ack=room.seats.map(p=>p?.applied||0);
   wire=compact(view)
  }
  if(canPatch){
   delta??=JSON.stringify({type:'patch',matchId:id,from:previous.seq,seq:shared?next:0,ack,d:changes(previous.clean,wire,shared)||null});
   room.send(c,delta)
  }else{
   full??=JSON.stringify({type:'snapshot',matchId:id,seq:shared?next:0,ack,match:wire});
   room.send(c,full)
  }
  if(shared){
   // Advance the common reference once, including when all recipients
   // needed a new full snapshot. A targeted update never mutates it.
   c.base=base??={id,seq:next}
  }
 }
 if(shared){
  if(base)base.clean=delta?previous.clean:JSON.parse(full).match;
  room.streamBase=base
 }
}

// This function is also embedded in the three browser builds.
export function ringDecoder(){
 let base=null;
 function apply(obj,d){
  if(!d)return obj;
  if(d.length===1)return d[0];
  for(let i=0;i<d.length;i+=2){
   const k=d[i],v=d[i+1];
   if(k==='__proto__'||k==='constructor'||k==='prototype')continue;
   if(!v.length)delete obj[k];else obj[k]=apply(obj[k],v)
  }
  return obj
 }
 return msg=>{
  if(msg.type==='welcome')base=null;
  if(msg.type!=='patch'&&!(msg.type==='snapshot'&&msg.seq!==undefined))return msg;
  const {matchId,seq,ack}=msg;
  if(msg.type==='patch'&&(!base||base.seq!==msg.from||base.id!==matchId))return null;
  let clean=msg.match;
  if(msg.type==='patch')clean=apply(seq?base.clean:structuredClone(base.clean),msg.d);
  // Rendering assigns tints, outfits and local state, so never expose the base.
  if(seq){base={id:matchId,seq,clean};clean=structuredClone(clean)}
  clean.particles=clean.particles.map(([x,y,size,life,color])=>({x,y,size:size/10,life,color}));
  return {type:'snapshot',matchId,match:clean,ack}
 }
}
