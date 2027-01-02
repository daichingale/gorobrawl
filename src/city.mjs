// Normalised points on the illustrated street plan. Keep the same entrance
// radius for the client and the room's shared lantern checks.
export const citySites=[[.5,.615],[.283,.278],[.8,.28],[.171,.481],[.287,.732],[.799,.65]];
export function nearestCitySite(sites,x,y){
 return sites.findIndex(([u,v])=>Math.hypot(x-u,(y-v)*.78)<.096)
}

// Only people who opened the city receive movement. Never mutate a seat,
// queue position, combat avatar, or normal lobby coordinates here.
export function cityAction(room,c,m,now){
 const send=(data,skip)=>{
  const raw=JSON.stringify({type:'city',...data});
  for(const p of room.members.values())if(p.city&&p!==skip)room.send(p,raw)
 };
 const row=p=>[p.id,p.city.x,p.city.y,p.city.lamps,p.city.trim,...(p.city.z?[p.city.z]:[])];
 const coord=v=>Math.min(.94,Math.max(.06,v));
 const a=c.city;
 if(m.action==='leave'){
  if(!a)return;
  delete c.city;room.persist(c);send({left:c.id});return
 }
 if(!room.meta.arena||c.seat>=0&&room.running())return;
 if(m.action==='enter'){
  c.city??={x:citySites[0][0],y:citySites[0][1],lamps:0,trim:0};
  const peers=[...room.members.values()].filter(p=>p.city);
  room.send(c,{type:'city',peers:peers.map(row)});
  if(!a){room.persist(c);send({peer:row(c)},c)}
  return
 }
 if(!a)return;
 if(m.action==='move'){
  if(!Number.isFinite(m.x)||!Number.isFinite(m.y)||now-(c.cityMoved||0)<120)return;
  c.cityMoved=now;a.x=coord(m.x);a.y=coord(m.y);
  a.z=Number.isFinite(m.z)?Math.max(0,Math.min(134,Math.round(m.z))):0;
  room.persist(c);send({peer:row(c)},c);return
 }
 if(m.action==='wave'&&now-(c.cityWave||0)>=2000){
  c.cityWave=now;send({wave:c.id});return
 }
 if(m.action==='trim'&&[0,1,2,3].includes(m.trim)){
  a.trim=m.trim;room.persist(c);send({peer:row(c)});return
 }
 if(m.action!=='light'||!Number.isFinite(m.x)||!Number.isFinite(m.y))return;
 a.x=coord(m.x);a.y=coord(m.y);
 const site=nearestCitySite(citySites,a.x,a.y);
 const bit=({1:1,2:2,5:4})[site];
 if(!bit)return;
 const peers=[...room.members.values()].filter(p=>p.city);
 const lit=peers.reduce((mask,p)=>mask|p.city.lamps,0);
 if(lit&bit)return;
 a.lamps|=bit;
 if((lit|bit)!==7){room.persist(c);send({peer:row(c)});return}
 const helpers=peers.filter(p=>p.city.lamps);
 for(const p of helpers){p.city.lamps=0;room.persist(p)}
 send({peers:peers.map(row),festival:helpers.map(p=>p.id)})
}
