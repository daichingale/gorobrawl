// Private ballots stay on the room, never in the streamed match or saved profile.
const watching=c=>c.seat<0&&c.zone==='watch'&&!c.wait&&!c.bot;
export function oracleVote(room,c,msg){
 const m=room.match,poll=m?.oracle;
 if(!room.oracle||!poll||m.over||m.draft?.pending||m.left<=poll.until||!watching(c)||msg.matchId!==room.matchId||msg.turn!==poll.turn)return;
 if(msg.choice!=='moon'&&msg.choice!=='sun')return;
 room.oracle.votes.set(c.id,msg.choice);
 room.send(c,{type:'oracleAck',matchId:room.matchId,turn:poll.turn,choice:msg.choice})
}
export function oracleFrame(room){
 const m=room.match,o=room.oracle;
 if(m.over||m.count||m.freeze||m.draft?.pending)return;
 if(!m.oracle){
  if(--o.delay>0||m.left<=480)return;
  m.oracle={turn:++o.turn,until:m.left-480};
  m.lastEvent='観戦席で神託を受付中';m.eventTimer=90;
  return
 }
 if(m.left>m.oracle.until)return;
 let moon=0,sun=0;
 for(const c of room.members.values()){
  if(!watching(c))continue;
  const vote=o.votes.get(c.id);
  if(vote==='moon')moon++;
  if(vote==='sun')sun++
 }
 o.votes.clear();delete m.oracle;o.delay=1020;
 if(!moon&&!sun)return;
 const heal=moon>sun,tie=moon===sun;
 if(!tie)for(const p of m.players){
  if(p.lives<=0||p.dead)continue;
  if(heal)p.damage=Math.max(0,p.damage-12);
  else p.powerMeter=Math.min(100,(p.powerMeter||0)+30)
 }
 m.lastEvent=(tie?'神託は拮抗　効果なし':heal?'月の神託　全員回復 −12％':'陽の神託　強攻撃 ＋30')+'　月'+moon+'／陽'+sun;
 m.eventTimer=150
}
