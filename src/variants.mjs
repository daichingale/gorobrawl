// Pure frame-based rule shared by the room simulation and local games.
export function variantFrame(m){
 const rule=m.s.variant;
 if(!rule||rule==='normal'||m.over||m.freeze||m.count||m.draft?.pending||m.players.length!==2)return;
 for(const p of m.players){
  if(p.dead||p.lives<1){delete p.ally;continue}
  if(rule==='surge'){
   if((m.frame+1)%300===0)p.powerMeter=Math.min(100,p.powerMeter+30);
   continue
  }
  if(rule==='danger'){
   if(p.startedStock!==p.lives){p.startedStock=p.lives;p.damage=Math.max(100,p.damage)}
   continue
  }
  if(rule!=='assist')continue;
  const i=p.i,foe=m.players[1-i];
  if(p.damage>=60&&p.calledStock!==p.lives){
   const members=m.squad?.[i]||m.draft?.teams[i]||[];
   const index=members.indexOf(p.type),type=members[index+1]??members.find(id=>id!==p.type)??(p.type===0?1:0);
   p.calledStock=p.lives;
   p.ally={type,x:p.x-60*p.face,y:p.y-36,age:0,face:p.face};
   m.lastEvent='P'+(i+1)+' 共闘覚醒';m.eventTimer=75
  }
  const a=p.ally;if(!a)continue;
  if(++a.age>300){delete p.ally;continue}
  const kind=a.type%4;
  a.face=foe.x<a.x?-1:1;
  a.x+=(p.x-a.face*48-a.x)*.14;a.y+=(p.y-26+Math.sin(a.age*.11)*9-a.y)*.16;
  if(foe.dead||a.age%75!==20)continue;
  const dx=foe.x-a.x,dy=foe.y-24-a.y,d=Math.max(1,Math.hypot(dx,dy));
  for(const slope of kind===2?[-.15,.15]:[0]){
   const speed=[10,7,9,13][kind];
   m.bolts.push({x:a.x,y:a.y-16,vx:speed*dx/d,vy:speed*(dy/d+slope),p:i,style:'ray',r:[9,14,7,6][kind],life:kind===1?42:55,
    a:{remote:true,kind:'special',dir:'side',face:a.face,dmg:[5,7,3,4][kind],angle:kind===1?-1.12:-.4,k:4,growth:.03,label:'共闘覚醒'}})
  }
 }
}
