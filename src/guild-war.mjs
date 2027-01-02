// One small, edition-local board, in the same transaction as membership.
// Weeks begin Monday 00:00 JST. No timers, match-loop writes or profile migration.
const week=7*86400000, offset=(3*24+9)*3600000; // epoch was Thursday
const sites=['霜晶の砦','東雲の港','星冠城','紅蓮の関','月桜の森'];
const slot='war:v1';
function standings(board){
 const rows=new Map();
 for(const [index,fort] of board.forts.entries()){
  if(!fort.owner)continue;
  const row=rows.get(fort.owner)||{id:fort.owner,name:fort.name,color:fort.color,points:0};
  row.points+=index===2?2:1;
  rows.set(row.id,row)
 }
 return [...rows.values()].sort((a,b)=>b.points-a.points)
}
function fresh(season,last){
 const rows=last?.season===season-1?standings(last):[];
 return {season,previous:rows.filter(r=>r.points===rows[0].points),history:[],
  forts:sites.map(()=>({owner:null,hp:0,rev:0}))}
}
async function current(tx){
 const board=await tx.get(slot),season=Math.floor((Date.now()+offset)/week);
 if(board?.season===season)return board;
 const next=fresh(season,board);
 if(board)await tx.put(slot,next);
 return next
}
// Retire a dissolved army even if nobody has opened the map this week.
export async function updateArmy(tx,g){
 const board=await current(tx);
 let changed=false;
 for(const fort of board.forts)if(fort.owner===g.id){
  if(g.members.length)Object.assign(fort,{name:g.name,color:g.color});
  else Object.assign(fort,{owner:null,name:'',color:'',hp:0});
  fort.rev++;changed=true
 }
 if(changed)await tx.put(slot,board)
}
export async function campaign(tx,g,me,proof,v){
 const board=await current(tx),{season,forts}=board;
 const wins=Number.isSafeInteger(proof.wins)?proof.wins:0;
 const member=me.war?.season===season?me.war:null;
 const orders=member?Math.max(0,wins-member.baseline-member.used):0;
 const outer=forts.some((f,i)=>i!==2&&f.owner===g.id);
 if(v.op!=='map'&&v.season!==season)return {error:'週が替わりました。戦況を更新してください。'};
 if(v.op==='enlist'&&!member){
  me.war={season,baseline:wins,used:0};
  await tx.put('guild:'+g.id,g)
 }
 let result='';
 if(v.op==='march'){
  const i=v.site,f=Number.isInteger(i)&&forts[i];
  if(!member||!f||!orders)return {error:'参戦後の対人戦で勝利し、軍令を獲得してください。'};
  if(v.rev!==f.rev)return {error:'戦況が変わりました。更新してから指示してください。'};
  if(f.owner===g.id){
   if(f.hp>=3)return {error:'守備は最大です。'};
   f.hp++;result='守備を強化'
  }else{
   if(i===2&&!outer)return {error:'星冠城への進軍には外周の領地が必要です。'};
   if(f.hp>1){f.hp--;result='城壁を攻撃'}
   else{
    result=f.owner?'奪取':'占領';
    Object.assign(f,{owner:g.id,name:g.name,color:g.color,hp:1})
   }
  }
  f.rev++;member.used++;
  result=g.name+'　'+sites[i]+(result.includes('を')?'の':'を')+result;
  board.history.unshift(result);board.history.length=Math.min(board.history.length,4);
  await tx.put(slot,board);
  await tx.put('guild:'+g.id,g)
 }
 const enlisted=me.war?.season===season;
 return {season,until:(season+1)*week-offset,enlisted,orders:me.war&&enlisted?Math.max(0,wins-me.war.baseline-me.war.used):0,
  used:enlisted?me.war.used:0,result,previous:board.previous,history:board.history,ranking:standings(board),
  sites:forts.map((f,i)=>({...f,title:sites[i],points:i===2?2:1}))}
}
