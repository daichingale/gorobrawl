import {FIGHTERS,STAGES,HIDDEN_FIGHTERS} from './engine.mjs';
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
export const newLoginKey=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
export async function accountId(key){return typeof key==='string'&&/^[a-f0-9]{64}$/i.test(key)?hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key.toLowerCase()))):null}
export const accountStub=(env,id)=>env.GATE.get(env.GATE.idFromName('account:'+id));
const cleanName=v=>typeof v==='string'?Array.from(v.normalize('NFC').replace(/[\p{Cc}\p{Cs}\u2028\u2029\u202a-\u202e\u2066-\u2069]/gu,'').trim()).slice(0,16).join(''):'';
const tiers=(category,id,stat,thresholds,titles)=>thresholds.map((n,i)=>({id:id+'-'+n,title:titles[i],desc:category+' '+n,group:category,target:n,stat}));
const catalog=[
 ...tiers('対人戦参加','matches','matches',[1,5,15,30,60,100],['屋根裏の新参','場慣れした者','戦場の常連','荒野の旅人','決闘の古参','屋上の生還者']),
 ...tiers('対人戦勝利','wins','wins',[1,3,10,20,50,100],['初勝利','火花の剣士','決闘者','無双を志す者','戦場の覇者','語録の帝王']),
 ...tiers('対人戦撃墜','ko','ko',[1,10,30,75,150,300],['最初の一撃','落日の狩人','星を落とす者','崖の番人','撃墜の職人','終焉の鐘']),
 ...tiers('CPU戦勝利','cpu','cpuWins',[1,5,15,30,60],['機械狩り','鋼を砕く者','自動人形の天敵','炉心破壊者','機巧の王']),
 ...tiers('全モード撃墜','total','totalKo',[3,10,25,50,100,250,500],['駆け出しの闘士','稽古の鬼','磨かれた拳','百戦への道','破城の腕','無限修練','極めし者']),
 ...tiers('対人戦連勝','streak','bestStreak',[2,3,5,8,12],['波に乗る者','連勝街道','止まらぬ刃','疾風迅雷','無敗の幻影']),
 ...tiers('対人戦ジャストガード','parry','parries',[1,5,20,50,100],['見切り','静かな壁','返刃の達人','難攻不落','刹那を読む者']),
 ...tiers('対人戦ガード','block','blocks',[10,30,100,250],['堅守','盾の使い手','鉄壁','揺るがぬ城']),
 ...tiers('対人戦最大連続ヒット','combo','combo',[2,4,6,10,15],['連撃の芽','連鎖の技師','旋律の拳','空を編む者','終わらぬ舞']),
 ...tiers('隠しキャラ解放','unlock','unlockCount',[1,2,3,5],['秘密への扉','異相の収集家','影を統べる者','全ての契約者']),
 ...FIGHTERS.flatMap((f,i)=>[1,5].map(n=>({id:'fighter-'+i+'-'+n,title:f.name+(n===1?'の使い手':'の継承者'),desc:f.name+'で対人戦 '+n+'勝',group:'ファイター',target:n,stat:'fighter:'+i}))),
 ...STAGES.map((s,i)=>({id:'stage-'+i,title:s.name+'の守護者',desc:s.name+'で対人戦3勝',group:'ステージ',target:3,stat:'stage:'+i}))
];
const stats=()=>({matches:0,wins:0,ko:0,cpuWins:0,cpuKo:0,practiceKo:0,streak:0,bestStreak:0,parries:0,blocks:0,combo:0,fighters:{},stages:{}});
function count(p,stat){if(stat==='totalKo')return p.stats.ko+p.stats.cpuKo+p.stats.practiceKo;if(stat==='unlockCount')return p.unlocked.length;if(stat.startsWith('fighter:'))return p.stats.fighters[stat.slice(8)]||0;if(stat.startsWith('stage:'))return p.stats.stages[stat.slice(6)]||0;return p.stats[stat]||0}
function view(p){let achievements=catalog.map(a=>({...a,progress:count(p,a.stat),unlocked:count(p,a.stat)>=a.target}));return {name:p.name,title:p.title,stats:{...p.stats,totalKo:count(p,'totalKo')},unlocked:p.unlocked,achievements,titleName:achievements.find(a=>a.id===p.title&&a.unlocked)?.title||''}}
const reply=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store'}});
export async function accountAction(ctx,req){
 const action=new URL(req.url).pathname.slice('/account/'.length);let v;try{v=await req.json()}catch{return reply({error:'無効なリクエスト'},400)}
 return ctx.storage.transaction(async tx=>{
 let p=await tx.get('profile');
 if(action==='create'){if(p)return reply({error:'既に登録済み'},409);p={name:cleanName(v.name)||'PLAYER',title:'',stats:stats(),unlocked:[],recent:[]};await tx.put('profile',p);return reply(view(p))}
 if(!p)return reply({error:'ログインキーが見つかりません'},404);
 if(action==='get')return reply(view(p));
 if(action==='title'){const title=typeof v.title==='string'?v.title:'';if(title&&!catalog.some(a=>a.id===title&&count(p,a.stat)>=a.target))return reply({error:'未取得の称号です'},403);p.title=title}
 else if(action==='practice'){// Local practice progression is intentionally separate from verified online statistics.
  if(!Number.isInteger(v.ko)||v.ko<1||v.ko>100||typeof v.event!=='string'||!/^[-a-f0-9]{36}$/.test(v.event))return reply({error:'無効な練習記録'},400);
  if(p.recent.includes(v.event))return reply(view(p));p.recent.push(v.event);p.recent=p.recent.slice(-256);p.stats.practiceKo+=v.ko
 }else if(action==='unlock'){const challenge=HIDDEN_FIGHTERS.find(a=>a.id===v.fighter);if(!challenge||count(p,'totalKo')<challenge.ko)return reply({error:'挑戦条件を満たしていません'},403);if(!p.unlocked.includes(challenge.id))p.unlocked.push(challenge.id)}
 else if(action==='match'){if(typeof v.id!=='string'||p.recent.includes(v.id))return reply(view(p));p.recent.push(v.id);p.recent=p.recent.slice(-256);let t=p.stats,st=v.stats||{},n=k=>Math.max(0,Math.min(10000,Math.floor(Number(st[k])||0)));
  if(v.cpu){t.cpuKo+=n('ko');if(v.win)t.cpuWins++}
  else{t.matches++;t.ko+=n('ko');t.parries+=n('parries');t.blocks+=n('blocks');t.combo=Math.max(t.combo,n('maxCombo'));if(v.win){t.wins++;t.streak++;t.bestStreak=Math.max(t.bestStreak,t.streak);t.fighters[v.fighter]=(t.fighters[v.fighter]||0)+1;t.stages[v.stage]=(t.stages[v.stage]||0)+1}else t.streak=0}
 }else return reply({error:'Not found'},404);
 await tx.put('profile',p);return reply(view(p))
 });
}
