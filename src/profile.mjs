import {formerRecruits,recruitTitles,featCatalog,modeCatalog,alternateTitles} from './feats.mjs';
import {importLegacy,nessCatalog,nessStats,nessReady,recruits} from './ness.mjs';
import {arenaText} from './arena-names.mjs';
import {battleScore,addPoints,collectTrials} from './journey.mjs';
import {FIGHTERS as allFighters,STAGES,HIDDEN_FIGHTERS,challengeReady} from './engine.mjs';
const FIGHTERS=allFighters;
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
export const newLoginKey=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
export async function accountId(key){return typeof key==='string'&&/^[a-f0-9]{64}$/i.test(key)?hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key.toLowerCase()))):null}
export const accountStub=(env,id)=>env.GATE.get(env.GATE.idFromName('account:'+id));
const cleanName=v=>typeof v==='string'?Array.from(v.normalize('NFC').replace(/[\p{Cc}\p{Cs}\u2028\u2029\u202a-\u202e\u2066-\u2069]/gu,'').trim()).slice(0,16).join(''):'';
const tiers=(category,id,stat,thresholds,titles)=>thresholds.map((n,i)=>({id:id+'-'+n,title:titles[i],desc:category+' '+n,group:category,target:n,stat}));
const lore={
 matches:['初めて門を叩いた者に、古い石は何も答えなかった。','同じ道を幾度も歩くと、石畳は足音を覚える。','剣を交えぬ夜にも、火は消さなかった。','旅人は敵の名よりも、帰る場所を多く持っていた。','古参は戦の数を忘れ、夜明けの数を覚えた。','屋上に残った影だけが、百の決闘を見届けた。'],
 wins:['一つの火が、長い夜を裂いた。','火花は剣の記憶だと、鍛冶師は語った。','決闘者は勝利の後、誰にも見えぬ墓へ花を置く。','無双を望む者は、己の影を最初の敵とした。','勝者は鐘の音を忘れる。敗者は覚えている。','王座には、名を刻む余白がない。'],
 ko:['空に散った灰は、誰の名を呼ぶのだろう。','落日は幾度も来る。狩人だけがそれを数える。','星を落とす刃は、空の傷を知らない。','崖には番人の足跡ばかりが残った。','匠は撃墜の数を、刻まれた刃で数える。','鐘が鳴るたび、星がひとつ減ってゆく。'],
 cpu:['錆びた心臓にも、恐れは宿るという。','砕かれた鋼の欠片は、月を映していた。','機巧は学び、旅人はそれを越えた。','炉の奥には、まだ消えぬ火があった。','静まり返った人形の王国には、王だけが歩く。'],
 total:['拳に残る傷は、勲章よりも雄弁だ。','誰も見ぬ稽古場にこそ、真の焔は宿る。','磨かれた鋼は、己の影すら映さない。','百の足跡が、同じ扉へ続いていた。','古城の石は、片腕で砕けるという。','修練の終わりを告げる鐘は造られなかった。','極めた者の拳は、もはや何も求めない。'],
 streak:['風は足跡を消すが、刃の記憶は消せない。','街道には足を止めた旅人の像がある。','止まらぬ者は、いつ休むのだろう。','雷鳴を聞いたとき、刃は既に遠くにあった。','無敗とは、終わりを知らぬ呪いである。'],
 parry:['刹那の静寂に、剣の答えがある。','壁は声を上げず、ただ刃を受け止めた。','返す刃には、相手の意志が映る。','門は閉じられたまま、朝を迎えた。','時が止まったと語る者は、時を見たのか。'],
 block:['盾の内側には、とても小さな世界がある。','盾の持ち主は、剣の名を知らなかった。','崩れぬ砦は、一枚の板から始まった。','守るべきものを失っても、盾は残った。'],
 combo:['拳と拳の間に、旋律が生まれた。','鎖は、一つ目の輪から始まる。','細かな打音は、祈りの拍子に似ていた。','途切れた音を拾い、空へ編み直す。','舞踏の終わりを知る者はいない。'],
 unlock:['扉の向こうには、もう一つの影があった。','名を持たぬものに、収集家は名を与えた。','隠された名を呼ぶと、契約の印が灯る。','五つの影を集めた者は、何を失ったのか。','十の名が刻まれた墓碑には、持ち主の名だけがなかった。'],
 loss:['一度の敗北では、火は消えない。','膝をつくたび、地の温もりを知った。','幾百の墓標にも、まだ彼の名はない。','砕かれた冠を拾い、また門を叩く。','敗北の数だけ、朝を迎えた者がいた。'],
 cpuplay:['誰もいない広間で、足音がひとつ響く。','眠らぬ人形は、来訪者を待っていた。','古びた木剣にも、百の物語が宿る。'],
 talk:['声のない廃墟に、初めて言葉が響いた。','灯火の傍で紡いだ言葉は、夜を短くした。','戦いの外にも、名を残す者がいる。','語り部の記憶は、灰となっても消えない。','無数の声が一つの鐘となった。','世界が静まっても、彼の語録は鳴りやまない。'],
 practice:['見守る者のいない庭にも、花は咲く。','師は去った。弟子はなお、木剣を振る。','稽古の跡に、明日を知る者はいない。']
};
const catalog=[
 ...tiers('対人戦参加','matches','matches',[1,5,15,30,60,100],['屋根裏の新参','場慣れした者','戦場の常連','荒野の旅人','決闘の古参','屋上の生還者']),
 ...tiers('再起・敗北','loss','losses',[1,5,15,30,60],['灰から立つ者','不屈の残火','折れぬ誓い','墓標を越えし者','敗北を冠する王']),
 ...tiers('CPU戦参加','cpuplay','cpuMatches',[1,10,30],['無人の稽古場','人形との盟約','静寂の修練者']),
 ...tiers('ルームコメント','talk','comments',[1,10,30,60,120,300],['最初の囁き','火床の語り部','残響の使徒','語録の巡礼者','千夜の伝承','永遠に喋る者']),
 ...tiers('練習の撃墜','practice','practiceKo',[1,20,100],['木剣の弟子','孤独なる鍛錬','無名の達人']),
 ...tiers('対人戦勝利','wins','wins',[1,3,10,20,50,100],['初勝利','火花の剣士','決闘者','無双を志す者','戦場の覇者','語録の帝王']),
 ...tiers('対人戦撃墜','ko','ko',[1,10,30,75,150,300],['最初の一撃','落日の狩人','星を落とす者','崖の番人','撃墜の職人','終焉の鐘']),
 ...tiers('CPU戦勝利','cpu','cpuWins',[1,5,15,30,60],['機械狩り','鋼を砕く者','自動人形の天敵','炉心破壊者','機巧の王']),
 ...tiers('全モード撃墜','total','totalKo',[3,10,25,50,100,250,500],['駆け出しの闘士','稽古の鬼','磨かれた拳','百戦への道','破城の腕','無限修練','極めし者']),
 ...tiers('対人戦連勝','streak','bestStreak',[2,3,5,8,12],['波に乗る者','連勝街道','止まらぬ刃','疾風迅雷','無敗の幻影']),
 ...tiers('対人戦ジャストガード','parry','parries',[1,5,20,50,100],['見切り','静かな壁','返刃の達人','難攻不落','刹那を読む者']),
 ...tiers('対人戦ガード','block','blocks',[10,30,100,250],['堅守','盾の使い手','鉄壁','揺るがぬ城']),
 ...tiers('対人戦最大連続ヒット','combo','combo',[2,4,6,10,15],['連撃の芽','連鎖の技師','旋律の拳','空を編む者','終わらぬ舞']),
 ...tiers('隠しキャラ解放','unlock','unlockCount',[1,2,3,5,10],['秘密への扉','異相の収集家','影を統べる者','全ての契約者','十影の王']),
 ...FIGHTERS.flatMap((f,i)=>f.regalia?[]:[1,5].map(n=>({id:'fighter-'+i+'-'+n,title:f.name+(n===1?'の使い手':'の継承者'),desc:f.name+'で対人戦 '+n+'勝',group:'ファイター',target:n,stat:'fighter:'+i}))),
 ...STAGES.map((s,i)=>({id:'stage-'+i,title:s.name+'の守護者',desc:s.name+'で対人戦3勝',group:'ステージ',target:3,stat:'stage:'+i}))
];
for(const a of catalog){const family=a.id.split('-')[0],pool=lore[family];const tier=pool?catalog.filter(b=>b.group===a.group).indexOf(a):0;a.lore=pool?pool[tier%pool.length]:family==='fighter'?(a.target===1?FIGHTERS[+a.id.split('-')[1]].name+'の刃には、まだ語られぬ記憶が宿る。':FIGHTERS[+a.id.split('-')[1]].name+'の名を受け継ぐ者は、その記憶よりも深い傷を負う。'):['城壁に残された紋章は、屋根を踏む者を見ていた。','灰の庭には、焼け落ちぬ誓いがある。','月は聖域の守護者だけに、真夜中の道を示した。','鉄の砂漠で足跡を残すこと、それは小さな奇跡だ。','凍った橋には、帰らぬ旅人の息が眠る。','紫の霧は、守護者の名も秘めている。','崖に刻んだ爪痕は、灰の底から帰った証。','双塔の間に、主なき鐘が鳴り響く。','星の橋を渡るたび、城の影が遠ざかる。','凍てつく両岸に、ひとつの足音がこだまする。','三層の回廊を抜け、祈りは尖塔に届いた。','太陽が欠けたその瞬間、歓声が石の円環を揺らした。','散りゆく桜を受けた刃に、ひとひらの月が宿る。','橋が裂けた夜、止まった終電の窓から、屋上に立つ影が見えた。','砕けた光の輪の下で、来ない列車を待つように軌道が灯る。'][+a.id.split('-')[1]]}
const arenaTitles=rows=>rows.filter(a=>a.stat!=='unlockCount').map(a=>({
 ...a,title:arenaText(a.title),desc:arenaText(a.desc),lore:arenaText(a.lore)
}));
// Keep Arena's existing catalog and all previously equipped IDs intact.
function milestones(group,key,stat,targets,titles,story){
 return tiers(group,key,stat,targets,titles.split(' ')).map(a=>({...a,lore:story.replace('#',a.target)}));
}
catalog.push(
 ...milestones('アスレチッククリア','course','athletic',[1,2,3,5,8,12,16,20,25,30,50,100],
 '屋根を蹴る者 風の足跡 崩れ橋の旅人 足場の魔術師 宵闇の飛脚 壁を走る影 断崖の舞手 月下の跳躍者 空中回廊の主 雲海の渡り鳥 天を駆ける獣 地に降りぬ星',
 '塔の壁に残された#本の傷は、空へ続く階段だった。'),
 ...milestones('いいね送信','applause','likes',[1,3,5,10,15,20,30,40,50,60,75,100],
 '最前列の拍手 喝采の火種 観客席の灯 讃える者 拍手の指揮者 敵にも花束を 黄昏の応援団長 名勝負の証人 鳴り止まぬ喝采 祝福の鐘 楽団なき指揮者 万雷の観測者',
 '剣を置いた手が、#度の祝福を戦場へ送った。'),
 ...milestones('挑戦者との契約','pact','unlockCount',[4,6,8,12,14,16,18,20,22,24,26,28],
 '四方の鍵 六芒の契り 八門の番人 十二刻の使者 黒曜の名簿 影絵の座長 幽玄の招待主 星図の編纂者 月蝕の司書 封印を解く者 最後の門前 全紋章の盟主',
 '燭台に#つの火が灯り、肖像の瞳が開いた。'),
 ...milestones('通算撃墜の記録','abyss','totalKo',[5,15,35,75,125,175,350,750,1000,1500,2000,3000],
 '場外案内人 空席の仕掛人 帰路を断つ者 流星の猟犬 崖際の処刑人 黄泉路の船頭 落星の執行者 奈落の招き手 千星葬送 黒天の彗星 星喰らい 天幕を裂く者',
 '天文台の帳簿には、星の消えた夜が#度記された。'),
 ...FIGHTERS.flatMap((f,i)=>f.regalia?[]:[15,30,50].map((n,j)=>({
  id:'fighter-'+i+'-'+n,stat:'fighter:'+i,target:n,group:'ファイター熟練度',
  title:f.name+['の相棒','の代行者','の化身'][j],desc:f.name+'で対人戦 '+n+'勝',
  lore:[f.name+'と歩いた道には、二人分の足跡が並ぶ。',f.name+'の構えを見ずとも、次の一手がわかる。','鏡の中で、'+f.name+'がこちらと同時に笑った。'][j]
 }))),
 ...STAGES.flatMap((s,i)=>[1,10,30].map((n,j)=>({
  id:'ground-'+i+'-'+n,stat:'stage:'+i,target:n,group:'戦場の記憶',
  title:s.name+['の旅人','の番人','の城主'][j],desc:s.name+'で対人戦 '+n+'勝',
  lore:s.name+['に初めて勝者の足跡が残った。','の夜風は、戦士の帰還を告げる。','の地図には、王の名が刻まれた。'][j]
 })))
);
const nessTitles=nessCatalog(catalog,FIGHTERS);
// Preserve existing title IDs.
// Keep saved IDs stable while bringing every milestone within 20 challenges.
const goroCatalog=catalog.filter(a=>!a.stat.startsWith('fighter:')).map(a=>{
 if(a.stat!=='unlockCount'||a.target<12)return a;
 const target=a.target===28?20:5+a.target/2;
 return {...a,target,desc:a.group+' '+target,lore:a.lore.replace(String(a.target),String(target))};
});
const feats=[...featCatalog(FIGHTERS),...modeCatalog(FIGHTERS)];
const arenaCatalog=arenaTitles([...catalog,...feats.map(a=>a.modeKeys?{...a,id:'master-'+a.fighter}:a),...alternateTitles(feats)]);
const featIds=new Set(feats.flatMap(a=>a.modeKeys??[a.stat.slice(5)]));
goroCatalog.push(...recruitTitles(FIGHTERS,HIDDEN_FIGHTERS),...feats,...alternateTitles(feats));
const stats=()=>({matches:0,wins:0,losses:0,cpuMatches:0,comments:0,likes:0,athletic:0,ko:0,cpuWins:0,cpuKo:0,practiceKo:0,streak:0,bestStreak:0,parries:0,blocks:0,combo:0,fighters:{},stages:{}});
function count(p,stat){if(stat.startsWith('recruit:'))return Number(p.unlocked.includes(+stat.slice(8)));if(stat.startsWith('feat:'))return p.feats?.[stat.slice(5)]===true?1:0;if(stat==='rounds')return nessStats(p.stats).rounds;if(stat==='totalKo')return p.stats.ko+p.stats.cpuKo+p.stats.practiceKo;if(stat==='unlockCount')return p.unlocked.length;if(stat.startsWith('fighter:'))return p.stats.fighters[stat.slice(8)]||0;if(stat.startsWith('stage:'))return p.stats.stages[stat.slice(6)]||0;return p.stats[stat]||0}
function profileView(p,arena){let title=p.title;
 if(!p.ness&&!arena){
  const legacy=/^(?:fighter-(\d+)-(?:5|15|30|50)|feat-(?:cpu|story|raid)-hero-(\d+))$/.exec(title);
  if(legacy)title='fighter-'+(legacy[1]??legacy[2])+'-1';
 }
 const former=formerRecruits(p.unlocked);
 const list=p.ness?nessTitles:arena?arenaCatalog:former.length?goroCatalog.concat(recruitTitles(FIGHTERS,former)):goroCatalog;
 const achievements=list.map(({modeKeys,...a})=>{
 const legacyCount=!p.ness&&!arena&&a.stat==='unlockCount'&&former.length>0;
 const progress=legacyCount?Math.max(p.unlocked.length-former.length,(p.previousUnlockCount??p.unlocked.length)>=Number(a.id.split('-')[1])?a.target:0):modeKeys?Number(count(p,a.stat)>0||modeKeys.some(k=>p.feats?.[k]===true)):count(p,a.stat);
 const id=a.fighter??(a.stat.startsWith('fighter:')?+a.stat.slice(8):null);const mystery=!arena&&id!==null&&(p.ness?recruits:HIDDEN_FIGHTERS).some(h=>h.id===id)&&!p.unlocked.includes(id);return {...a,...(mystery?{title:'？？？の称号',desc:a.stat.startsWith('recruit:')?'挑戦者を倒して解放する':a.fighter!=null?'ファイター解放後に条件を公開':'未解放ファイターで対人戦 '+a.target+'勝',lore:'名を知らぬ者に、伝承はまだ開かれない。'}:{}),progress,unlocked:!mystery&&progress>=a.target}});return {name:p.name,title,stats:{...(p.ness?nessStats(p.stats):p.stats),totalKo:count(p,'totalKo')},unlocked:p.unlocked,achievements,titleName:achievements.find(a=>a.id===title&&a.unlocked)?.title||''}}
const reply=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store'}});
export async function accountAction(ctx,req){
 const action=new URL(req.url).pathname.slice('/account/'.length);let v;try{v=await req.json()}catch{return reply({error:'無効なリクエスト'},400)}
 const view=p=>profileView(p,v.arena===true);
 return ctx.storage.transaction(async tx=>{
 let p=await tx.get('profile');
 if(action==='import'&&v.ness){
  if(p)return reply(view(p));
  if(!v.legacy?.stats||!Array.isArray(v.legacy.revealed))return reply({error:'旧データがありません'},404);
  p={ness:true,name:cleanName(v.legacy.name)||'PLAYER',stats:stats(),recent:[]};
  importLegacy(p,v.legacy);await tx.put('profile',p);return reply(view(p))
 }
 if(action==='delete'&&v.ness){await tx.delete('profile');await tx.delete('passes');return reply({ok:true})}
 if(action==='create'){if(p)return reply({error:'既に登録済み'},409);p={...(v.ness?{ness:true}:{}),name:cleanName(v.name)||'PLAYER',title:'',stats:stats(),unlocked:[],recent:[]};await tx.put('profile',p);return reply(view(p))}
 if(!p)return reply({error:'ログインキーが見つかりません'},404);
 p.stats={...stats(),...p.stats}; // migrate old profiles without resetting existing counters
 if(action==='guildProof')return reply({name:p.name,matches:p.stats.matches,wins:p.stats.wins});
 // One-use grants keep durable login keys out of WebSocket URLs.
 if(action==='pass'||action==='redeem'){
  const now=Date.now(),passes=(await tx.get('passes')||[]).filter(t=>t.until>now);
  if(action==='pass'){
   const pass=crypto.randomUUID();
   await tx.put('passes',[...passes.slice(-3),{pass,until:now+30000}]);
   return reply({pass})
  }
  if(!passes.some(t=>t.pass===v.token))return reply({error:'期限切れ'},403);
  await tx.put('passes',passes.filter(t=>t.pass!==v.token));
  return reply({unlocked:p.unlocked})
 }
 if(action==='get')return reply(view(p));
 if(action==='title'){const title=typeof v.title==='string'?v.title:'';if(title&&!view(p).achievements.some(a=>a.id===title&&a.unlocked))return reply({error:'未取得の称号です'},403);p.title=title}
 else if(action==='points'&&!v.arena){
  if(typeof v.event!=='string'||!/^[-a-f0-9]{36}$/.test(v.event)||!['story','battle','training','course'].includes(v.kind))return reply({error:'無効な得点記録'},400);
  if(p.recent.includes(v.event))return reply(view(p));
  if(!v.counters||typeof v.counters!=='object'||Array.isArray(v.counters))return reply({error:'無効な戦績'},400);
  const n=v.kind==='story'?v.points:v.kind==='battle'?battleScore(v.counters).points:0;
  if(!Number.isSafeInteger(n)||n<0||n>500000||v.kind==='story'&&!n)return reply({error:'得点範囲外'},400);
  collectTrials(p.stats,p.ness?recruits:HIDDEN_FIGHTERS,v.kind,v.counters,n);
  p.recent.push(v.event);p.recent=p.recent.slice(-256);
  addPoints(p.stats,v.kind,n)
 }
 else if(action==='round'&&p.ness){
  if(typeof v.event!=='string'||!/^[-a-f0-9]{36}$/.test(v.event))return reply({error:'無効な対戦記録'},400);
  if(p.recent.includes(v.event))return reply(view(p));
  p.recent.push(v.event);p.recent=p.recent.slice(-256);p.stats.localMatches=(p.stats.localMatches||0)+1
 }
 else if((action==='soloResult'||action==='raidResult')&&!p.ness){
  const raid=action==='raidResult';
  if(!raid&&!['cpu','story'].includes(v.mode))return reply({error:'無効なモード'},400);
  if(!Array.isArray(v.keys)||v.keys.length>128||typeof v.event!=='string'||!/^[-a-f0-9]{36}$/.test(v.event))return reply({error:'無効な戦績'},400);
  if(p.recent.includes(v.event))return reply(view(p));
  p.recent.push(v.event);p.recent=p.recent.slice(-256);
  p.feats??={};
  for(const k of v.keys){
   if(!featIds.has(k)||(!raid&&(k.startsWith('raid-')||['crowd','double','hat','duel'].includes(k))))continue;
   if(/^(cpu|story|raid)-/.test(k)&&!k.startsWith((raid?'raid':v.mode)+'-'))continue;
   const hero=/^(?:.*-)?hero-(\d+)$/.exec(k);
   if(!v.arena&&hero&&HIDDEN_FIGHTERS.some(h=>h.id===+hero[1])&&!p.unlocked.includes(+hero[1]))continue;
   p.feats[k]=true;
  }
  if(!raid&&v.mode==='cpu'){
   p.stats.cpuMatches++;
   if(v.win===true)p.stats.cpuWins++;
  }
 }
 else if(action==='practice'){// Local practice progression is intentionally separate from verified online statistics.
  if(!Number.isInteger(v.ko)||v.ko<1||v.ko>100||typeof v.event!=='string'||!/^[-a-f0-9]{36}$/.test(v.event))return reply({error:'無効な練習記録'},400);
  if(p.recent.includes(v.event))return reply(view(p));p.recent.push(v.event);p.recent=p.recent.slice(-256);p.stats.practiceKo+=v.ko
 }else if(action==='unlock'){const challenge=(p.ness?recruits:HIDDEN_FIGHTERS).find(a=>a.id===v.fighter);
  const ready=ch=>p.ness?nessReady(ch,{...nessStats(p.stats),totalKo:count(p,'totalKo')}):challengeReady(ch,{...p.stats,totalKo:count(p,'totalKo')});
  if(!challenge||!ready(challenge))return reply({error:'挑戦条件を満たしていません'},403);if(!p.unlocked.includes(challenge.id)){
   // Preserve only milestones already earned before the starter expansion.
   if(!p.ness&&formerRecruits(p.unlocked).length)p.previousUnlockCount??=p.unlocked.length;
   p.unlocked.push(challenge.id)
  }}
 else if(action==='athletic'){
  if(typeof v.event!=='string'||!/^[-a-f0-9]{36}$/.test(v.event))return reply({error:'無効なアスレチック記録'},400);
  if(p.recent.includes(v.event))return reply(view(p));p.recent.push(v.event);p.recent=p.recent.slice(-256);p.stats.athletic++;
 }
 else if(action==='comment'){ // internal room-only action; never publicly accepted
  const now=Date.now(),day=new Date(now).toISOString().slice(0,10);
  if((!p.ness&&p.stats.comments>=300&&(v.like!==true||p.stats.likes>=100))||now-(p.lastCommentAt||0)<1500)return reply(view(p));
  if(p.commentDay!==day){p.commentDay=day;p.commentDaily=0}
  if((p.commentDaily||0)>=120)return reply(view(p));
  p.lastCommentAt=now;p.commentDaily=(p.commentDaily||0)+1;p.stats.comments++;if(p.ness&&v.quote)p.stats.quotes=(p.stats.quotes||0)+1;if(v.like===true)p.stats.likes++;
 }
 else if(action==='match'){if(typeof v.id!=='string'||p.recent.includes(v.id))return reply(view(p));p.recent.push(v.id);p.recent=p.recent.slice(-256);let t=p.stats,st=v.stats||{},n=k=>Math.max(0,Math.min(10000,Math.floor(Number(st[k])||0)));
  if(!p.ness&&Array.isArray(v.feats)){
   p.feats??={};
   for(const key of v.feats)if(featIds.has(key))p.feats[key]=true;
  }
  if(v.loss===true&&!v.win)t.losses++;if(v.cpu){t.cpuMatches++;t.cpuKo+=n('ko');if(v.win)t.cpuWins++}
  else{t.matches++;t.ko+=n('ko');t.parries+=n('parries');t.blocks+=n('blocks');t.combo=Math.max(t.combo,n('maxCombo'));if(v.win){t.wins++;t.streak++;t.bestStreak=Math.max(t.bestStreak,t.streak);t.fighters[v.fighter]=(t.fighters[v.fighter]||0)+1;t.stages[v.stage]=(t.stages[v.stage]||0)+1}else t.streak=0}
 }else return reply({error:'Not found'},404);
 await tx.put('profile',p);return reply(view(p))
 });
}
