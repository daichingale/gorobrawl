// Per-edition directory on the existing GATE namespace. Membership and invite
// updates share a transaction. No battle snapshots, timers or profile migrations.
import {campaign,updateArmy} from './guild-war.mjs';
import {accountStub} from './profile.mjs';
const cap=16,goal=30;
const reply=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
const bad=(message,status=400)=>reply({error:message},status);
const cleanName=v=>typeof v==='string'?Array.from(v.normalize('NFC').replace(/[\p{Cc}\p{Cs}\u2028\u2029\u202a-\u202e\u2066-\u2069]/gu,'').trim()).slice(0,20).join(''):'';
const colors=['gold','blue','red','purple','green','silver'];
const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
const member=(account,proof)=>({account,id:crypto.randomUUID(),name:proof.name,baseline:count(proof.matches),contribution:0});
async function invite(tx){
 for(let i=0;i<8;i++){
  const code=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
  if(!await tx.get('invite:'+code))return code
 }
 throw Error('Invite generation failed')
}
function view(g,me,proof){
 if(!g)return {guild:null};
 return {guild:{id:g.id,name:g.name,color:g.color,code:g.code,total:g.total,goal,
  members:g.members.map(m=>({id:m.id,name:m.name,contribution:m.contribution,leader:m.id===g.leader})),capacity:cap},
  me:me.id,unreported:Math.max(0,count(proof.matches)-me.baseline)}
}
async function remove(tx,g,m){
 await tx.delete('member:'+m.account);
 g.members=g.members.filter(x=>x!==m);
 if(!g.members.length){await updateArmy(tx,g);await tx.delete('guild:'+g.id);await tx.delete('invite:'+g.code);return}
 if(g.leader===m.id)g.leader=g.members[0].id;
 await tx.put('guild:'+g.id,g)
}
export const guildStub=(env,edition)=>env.GATE.get(env.GATE.idFromName('guild-directory:'+edition));
export async function guildAction(ctx,env,req){
 if(req.method!=='POST')return bad('Method',405);
 const v=await req.json(),account=v.account;
 if(typeof account!=='string'||!/^(?:(?:arena|ness):)?[a-f0-9]{64}$/.test(account))return bad('無効なアカウント');
 const op=v.op,allowed=['get','create','join','leave','report','edit','rotate','kick','transfer','forget','map','enlist','march'];
 if(!allowed.includes(op))return bad('無効な操作');
 return ctx.storage.transaction(async tx=>{
  // The profile proof is read-only and fresh even if a transaction retries.
  // It cannot be supplied by the browser or claimed using a local guest save.
  const proofResult=op==='forget'?null:await accountStub(env,account).fetch('https://internal/account/guildProof',{method:'POST',body:'{}'});
  if(proofResult&&!proofResult.ok)return bad('ログインしてください',403);
  const proof=proofResult?await proofResult.json():null;
  const id=await tx.get('member:'+account),g=id?await tx.get('guild:'+id):null,me=g?.members.find(m=>m.account===account);
  if(op==='forget'){if(me)await remove(tx,g,me);return reply({ok:true})}
  if(op==='get')return reply(view(me?g:null,me,proof));
  if(op==='create'||op==='join'){
   if(me)return bad('既に騎士団に所属しています',409);
   let target;
   if(op==='create'){
    const name=cleanName(v.name);if(!name||!colors.includes(v.color))return bad('騎士団名と紋章を指定してください');
    const code=await invite(tx),id=crypto.randomUUID();
    target={id,name,color:v.color,code,total:0,members:[],leader:null};
    await tx.put('invite:'+code,id)
   }else{
    const code=typeof v.code==='string'?v.code.trim().toUpperCase():'';
    const guildId=/^[A-F0-9]{12}$/.test(code)?await tx.get('invite:'+code):null;
    target=guildId?await tx.get('guild:'+guildId):null;
    if(!target||target.code!==code)return bad('招待コードが見つかりません',404);
    if(target.members.length>=cap)return bad('騎士団が満員です',409)
   }
   const m=member(account,proof);target.members.push(m);target.leader??=m.id;
   await tx.put('member:'+account,target.id);await tx.put('guild:'+target.id,target);
   return reply(view(target,m,proof))
  }
  if(!me||v.guild!==g.id)return bad('騎士団の情報が変わりました。更新してください',409);
  if(['map','enlist','march'].includes(op)){
   const war=await campaign(tx,g,me,proof,v);
   return war.error?bad(war.error,409):reply({...view(g,me,proof),war})
  }
  if(op==='leave'){await remove(tx,g,me);return reply({guild:null})}
  if(op==='report'){
   const n=count(proof.matches),delta=Math.max(0,n-me.baseline);
   me.baseline=Math.max(me.baseline,n);me.contribution+=delta;g.total+=delta;me.name=proof.name
  }else{
   if(g.leader!==me.id)return bad('団長のみ操作できます',403);
   if(op==='edit'){
    const name=cleanName(v.name);if(!name||!colors.includes(v.color))return bad('騎士団名と紋章を指定してください');
    g.name=name;g.color=v.color;await updateArmy(tx,g)
   }else if(op==='rotate'){
    const code=await invite(tx);await tx.delete('invite:'+g.code);g.code=code;await tx.put('invite:'+code,g.id)
   }else{
    const other=g.members.find(m=>m.id===v.member&&m!==me);
    if(!other)return bad('団員が見つかりません',404);
    if(op==='transfer')g.leader=other.id;
    else if(op==='kick'){
     const code=await invite(tx);await tx.delete('invite:'+g.code);g.code=code;await tx.put('invite:'+code,g.id);
     await remove(tx,g,other);return reply(view(g,me,proof))
    }
   }
  }
  await tx.put('guild:'+g.id,g);return reply(view(g,me,proof))
 })
}
