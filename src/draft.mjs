// Shared by the local match and the authoritative room.
export function deal(pool,n,random=Math.random){
 const bag=[...new Set(pool)],hand=[];
 while(hand.length<n&&bag.length)hand.push(bag.splice(Math.floor(random()*bag.length),1)[0]);
 return hand
}
export function draftMatch(create,settings,teams,hands){
 const m=create({...settings,p1:teams[0][0],p2:teams[1][0],stocks:3});
 m.bouts=[];
 m.draft={teams,hands,at:[0,0],round:0,initial:[3,3],
  records:teams.map(team=>team.map(()=>({taken:0,defeated:[]}))),
  pending:{opening:true,ready:[false,false]}
 };
 return m
}
export function advanceDraft(m,create){
 if(!m.draft||!m.over||m.draft.pending)return;
 const {teams,at,records,initial,round}=m.draft;
 if(!round||m.bouts.length>=round)return;
 // Count only stocks removed in this bout, even if the opponent carried one over.
 const stocks=m.players.map(p=>Math.max(0,p.lives));
 const bout={ids:m.players.map(p=>p.type),start:[...initial],end:stocks};
 m.bouts.push(bout);
 for(const i of [0,1]){
  const foe=1-i,record=records[i][at[i]];
  record.taken+=Math.max(0,initial[foe]-stocks[foe]);
  if(!stocks[foe])record.defeated.push(m.players[foe].type)
 }
 if(m.left<=0){
  const [a,b]=m.players.map((p,i)=>p.lives+3*(2-at[i]));
  if(a!==b)m.winner=a>b?0:1;
  bout.timeout=true;
  m.reason='時間切れ・総ストック '+a+' 対 '+b;
  return
 }
 const lost=m.players.map(p=>p.lives<=0);
 if(!lost.some(Boolean))return;
 const out=lost.map((v,i)=>v&&at[i]===2);
 if(out.some(Boolean)){
  m.winner=out[0]&&out[1]?-1:out[0]?1:0;
  m.reason=m.winner<0?'大将同士の相打ち！':'大将撃破！';
  return
 }
 // Keep the finished card while the next fighters are staged, without a live clock.
 m.draft.pending={
  fighters:m.players.map(p=>p.type),
  stocks,
  winner:lost[0]&&lost[1]?-1:lost[0]?1:0,
  ready:[false,false]
 };
 lost.forEach((v,i)=>{if(v)at[i]++});
 const next=create({...m.s,p1:teams[0][at[0]],p2:teams[1][at[1]],seed:m.seed});
 next.players.forEach((p,i)=>{
  // Start directly after confirmation without another countdown.
  if(!lost[i])p.lives=m.players[i].lives;
  p.inv=0;
  if(p.twin)p.twin.inv=0;
  p.stats=m.players[i].stats
 });
 m.draft.initial=next.players.map(p=>p.lives);
 // Keep the same match identity for achievement tracking and the online clock.
 Object.assign(m,next,{frame:m.frame,left:m.left,count:0});
}
export function resumeDraft(m){
 if(!m?.draft?.pending||m.over)return false;
 delete m.draft.pending;
 m.draft.round++;
 return true
}
export function squadSize(rule){
 return rule==='squad3'?3:rule==='squad5'?5:0
}
export function squadMatch(create,settings,teams){
 const m=create({...settings,p1:teams[0][0],p2:teams[1][0],stocks:teams[0].length});
 m.squad=teams;
 m.bouts=[];
 return m
}
// Replace the eliminated fighter during the respawn delay. The other player,
// stage, clock, lingering projectiles and accumulated damage stay in play.
export function rotateStock(m,create){
 // Log both losses together before either fighter is replaced, including the final KO.
 if(!m.over&&!m.players[0].dead&&!m.players[1].dead)return;
 const start=m.bouts.at(-1)?.end||[m.s.stocks,m.s.stocks];
 if(m.players[0].lives<start[0]||m.players[1].lives<start[1]){
  const end=m.players.map(p=>Math.max(0,p.lives));
  m.bouts.push({ids:m.players.map(p=>p.type),start,end});
 }
 if(m.over)return;
 for(let i=0;i<2;i++){
  const p=m.players[i],next=m.squad[i][m.s.stocks-p.lives];
  if(!p.dead||p.lives<=0||next===p.type)continue;
  const slot=i?'p2':'p1';
  m.s[slot]=next;
  const fresh=create(m.s).players[i];
  Object.assign(fresh,{dead:p.dead,lives:p.lives,stats:p.stats});
  if(fresh.twin)fresh.twin.dead=9999;
  m.players[i]=fresh;
 }
}
