// Shared feat rules. Keep per-match records out of snapshots.
const moves={
 'air-neutral':['空中ニュートラル','旋風の中心','風眼の支配者'],
 'air-front':['空中前','空路の先陣','天駆ける刃'],
 'air-back':['空中後ろ','背に宿る刃','背面の処刑人'],
 'air-up':['空中上','雲を突く者','天井知らず'],
 'air-down':['空中下','落雷の足音','奈落への片道切符'],
 'attack-neutral':['地上の弱攻撃','小さな火種','最後の小指'],
 'attack-dash':['ダッシュ攻撃','走り抜ける影','一陣の黒風'],
 'attack-side':['地上の横攻撃','水平の刃','地平線を断つ者'],
 'attack-up':['地上の上攻撃','迎撃の構え','対空の名手'],
 'attack-down':['地上の下攻撃','足元の罠','大地を払う者'],
 'heavy-side':['横強打','城門破り','東西を分かつ拳'],
 'heavy-up':['上強打','星への招待状','天蓋粉砕'],
 'heavy-down':['下強打','地鳴りの主','大地の断末魔'],
 'throw-forward':['前投げ','正面玄関はこちら','退場執行人'],
 'throw-back':['後ろ投げ','背中越しの別れ','振り返らぬ王'],
 'throw-up':['上投げ','星空への贈り物','星座を増やす者'],
 'throw-down':['下投げ','石畳の洗礼','大地への供物'],
 'special-neutral':['通常必殺','秘術の門弟','無形の奥義'],
 'special-side':['横必殺','夜を横切る者','一閃の彼方'],
 'special-up':['上必殺','復帰ついで','昇天の道連れ'],
 'special-down':['下必殺','隠し札の使者','切り札は足元に'],
 meteor:['メテオ','墜ちる星','流星の葬列'],
 counter:['カウンター反撃','お返しの一撃','因果応報'],
 full:['ゲージ100％の強打','満ちた一撃','満月の鉄槌'],
 shot:['飛び道具','遠い足音','射程の外から']
};
const moments={
 behind:['逆転の狼煙','残機差をつけられてから勝利'],
 two:['土壇場の英雄','残り1対2から勝利'],
 three:['大逆転','残り1対3から勝利'],
 gap:['百％の奇跡','互いに最終残機で自分の蓄積が相手より100%以上高い状態から勝利'],
 red:['不死鳥の帰還','最終残機で150%以上に達して勝利'],
 redder:['死神の見落とし','最終残機で200%以上に達して勝利'],
 first:['後手必勝','先に残機を失って勝利'],
 clean:['傷ひとつなく','無傷で直接撃墜して勝利'],
 sweep:['王座は揺るがず','3ストック以上の試合で残機を失わず勝利'],
 mirror:['鏡像殺し','同じファイターとの一騎打ちに勝利'],
 clock:['砂時計の勝者','時間切れで勝利'],
 margin:['紙一重の判決','残機同数かつダメージ差5%以内で時間切れ勝利'],
 guard:['盾からの逆襲','ジャストガード成功から2秒以内に撃墜技を当てる'],
 combo:['連撃終止符','4ヒット以上のコンボで撃墜'],
 long:['八連の鎖','8ヒット以上のコンボで撃墜'],
 fast:['開幕の雷鳴','開始15秒以内に直接撃墜'],
 buzzer:['最後の一秒','残り1秒以内の直接撃墜で勝利'],
 risky:['背水の一撃','自分が150%以上で直接撃墜'],
 fresh:['新品の刃','自分が0%で直接撃墜'],
 sky:['天の彼方','上方向の場外へ直接撃墜'],
 pit:['底なしの墓','下方向の場外へ直接撃墜'],
 sniper:['城壁を越えて','画面幅の半分以上離れた位置から飛び道具で撃墜'],
 variety:['三色の刃','同じ試合で通常攻撃・強打・必殺技のすべてで撃墜'],
 twins:['二人目の主役','相棒の分身による直接攻撃で撃墜'],
 crowd:['最後の生存者','4人のストック乱闘に勝利'],
 double:['二枚抜き','別々の相手を同じ試合で直接撃墜'],
 hat:['全員にご挨拶','別々の相手3人を同じ試合で直接撃墜'],
 duel:['一騎当千','4人の乱闘で自分だけ残り1、他の3人全員が残り2以上の状態から勝利'],
 revenge:['即座の報復','復活後10秒以内に自分を直接撃墜した相手を撃墜'],
 clutch:['崖っぷちの流星','最終残機でメテオ撃墜して勝利']
};
// Victory and signature epithets, indexed by the stable fighter ID.
const epithets=[
 ['朧夜の抜け忍','影すら置き去りに'], // HAM
 ['灯火を継ぐ巡礼','落陽の火雨'],
 ['黒鉄の城塞','断頭斧グリム'],
 ['蒼晶の測量士','結界・千針牢'],
 ['鎖を断つ豪腕','天地逆葬'],
 ['星辰の魔女','重力葬・黒い揺籠'],
 ['双貌の獣王','獣月覚醒'],
 ['金色の砲騎士','黎明終砲'],
 ['禁書庫の番人','第零章・世界の末路'],
 ['氷翼の渡り鳥','蒼穹に散る六花'],
 ['黄昏の双灯','魂は二度燃える'],
 ['無重力の亡霊','星環輪舞'],
 ['弔鐘の剣客','燕返し・百花繚乱'],
 ['残響の聖者','終末共鳴'],
 ['修羅道の拳鬼','一拳、天を穿つ'],
 ['風葬の旅人','凪の向こうへ'],
 ['宵闇の番犬','影踏みの鈴'],
 ['緋色の契約者','血で記す終章'],
 ['鏡界の迷い子','双刃残光'],
 ['灰燼の不死鳥','焔環転生'],
 ['遺跡の最後の鍵','封印解除・神代回帰'],
 ['欠け月の剣聖','月蝕一閃'],
 ['臨界の心臓','破滅まであと一秒'],
 ['誓約の殉教者','此の命を代償に'],
 ['地底の錬金術師','大地を砕く楔'],
 ['九命の黒猫','月下爪痕'],
 ['極彩の凶兆','天翔ける七色の死'],
 ['雷鳴の白虎','猛虎崩山撃'],
 ['北天の巨獣','永冬を破る掌'],
 ['深林の捕食者','逃げ場なき長舌'],
 ['眠れる古樹','千年目の反撃'],
 ['辻斬りの鎌鼬','斬風十六夜'],
 ['王都の裏道を知る鼠','窮鼠、竜を噛む'],
 ['真鍮の人形師','終刻機関、再起動'],
 ['悪戯の小鬼','魔宴の幕引き'],
 ['奈落の落胤','獄門開扉'],
 ...Array(6).fill(null), // The six sovereign forms have separate rewards.
 ['決勝の青旗','蒼天に風穴'],['赤銅の挑戦者','大剣で開錠'],['明日を聴く者','静寂の剣客'],['渡し舟の船頭','最後の一羽'],
 ['四人目の旗手','旗印は此処に'],['最後尾の狼','門前払い'],['森の調弦師','一矢千里'],['雷環の案内人','極星の引力'],
 ['雨を断つ光','終電より速く'],['湾口の番人','砕けぬ白波']
];
function signature(f){
 if(['rush','wing','relay','glider','cat','parrot','weasel','mouse'].includes(f.role))return '空中通常攻撃';
 if(['power','tiger','bear','sloth','harvest','limitblade'].includes(f.role))return '強打';
 if(['grappler','anteater'].includes(f.role))return '投げ';
 return '必殺技';
}
export function featCatalog(fighters){
 const rows=[];
 function add(id,title,group,desc,lore,fighter){
  rows.push({id:'feat-'+id,stat:'feat:'+id,target:1,title,group,desc:(['crowd','double','hat','duel'].includes(id)?'ルーム乱闘':'CPU戦・ルーム戦・対応ボス戦')+'・'+desc,lore,fighter});
 }
 for(const [key,[move,base,last]] of Object.entries(moves)){
  add(key,base,'技別撃墜',move+'で撃墜',move+'の軌跡を、客席の誰もが覚えている。');
  add('end-'+key,last,'決着技',move+'の撃墜で勝利','終幕を告げる鐘より先に、'+move+'が響いた。');
 }
 for(const [key,[title,desc]] of Object.entries(moments)){
  const duel=['behind','two','three','gap','first','mirror','margin'].includes(key);
  add(key,title,duel?'一騎打ち':'名場面',(duel?'1対1で':'')+desc,'あの試合を見た者たちは、今も「'+title+'」の名で語り継ぐ。');
 }
 fighters.forEach((f,i)=>!f.regalia&&add('hero-'+i,epithets[i][1],'固有の決め技',f.name+'の'+signature(f)+'で撃墜して勝利',f.name+'の紋章が最後の一撃とともに光った。',i));
 return rows;
}
const records=new WeakMap();
export function startFeats(m){
 records.set(m,m.players.map(()=>({earned:new Set(),victims:new Set(),kinds:new Set(),parry:-Infinity})));
}
export function observeFeats(m){
 const states=records.get(m);if(!states)return;
 for(const p of m.players){
  const s=states[p.i],other=m.players[1-p.i];
  if(!p.lives)continue;
  if(p.dead){s.waiting=true;continue}
  if(s.waiting){s.waiting=false;s.respawn=m.frame}
  if(p.damage>0)s.hurt=true;
  if(p.lives===1&&p.damage>=150)s.red=true;
  if(p.lives===1&&p.damage>=200)s.redder=true;
  if(m.players.length===2&&other.lives){
   if(p.lives<other.lives)s.behind=true;
   if(p.lives===1&&other.lives===2)s.two=true;
   if(p.lives===1&&other.lives===3)s.three=true;
   if(p.lives===1&&other.lives===1&&!other.dead&&p.damage-other.damage>=100)s.gap=true;
  }
  if(m.players.length===4&&p.lives===1&&m.players.every(o=>o===p||o.lives>=2))s.duel=true;
 }
}
export function parryFeat(m,p){
 const s=records.get(m)?.[p.i];if(s&&!p.secondary)s.parry=m.frame;
}
export function hitFeat(m,p,v,a){
 const states=records.get(m);if(!states||v.secondary||p.i===v.i)return;
 const s=states[p.i],keys=[a.airMove?'air-'+a.airMove:a.kind+'-'+a.dir];
 if(a.meteorHit)keys.push('meteor');
 if(a.counterStrike)keys.push('counter');
 if(a.kind==='heavy'&&a.charge>=100)keys.push('full');
 if(a.projectile)keys.push('shot');
 states[v.i].hit={source:p.i,launch:v.launch,keys,kind:a.kind,combo:p.combo,parry:m.frame-s.parry<=120,
  twin:p.secondary&&!a.remote,far:a.projectile&&Math.abs(p.x-v.x)>=480,damage:m.players[p.i].damage,
  hero:signature(m.players[p.i].f)===(a.airMove?'空中通常攻撃':({special:'必殺技',heavy:'強打',throw:'投げ'})[a.kind])};
 if(m.bossBook&&p.i===0)m.bossBook.last={kind:a.kind,keys,hero:states[v.i].hit.hero,frame:m.frame};
}
export function outFeat(m,v){
 const states=records.get(m);if(!states||v.secondary)return;
 const victim=states[v.i],hit=victim.hit;victim.hit=null;
 if(states.length===2&&!states.some(s=>s.lost))victim.first=true;
 victim.lost=true;victim.parry=-Infinity;
 victim.killer=null;victim.respawn=null;victim.waiting=true;
 // Only credit the very same active launch. A ledge grab, recovery or later fall invalidates it.
 if(!hit||!v.launch||v.launch!==hit.launch||!v.stun||v.ledge)return;
 victim.killer=hit.source;
 const s=states[hit.source],p=m.players[hit.source],earn=k=>s.earned.add(k);
 s.victims.add(v.i);s.kinds.add(hit.kind);
 for(const k of hit.keys)if(Object.hasOwn(moves,k))earn(k);
 if(hit.parry)earn('guard');
 if(hit.combo>=4)earn('combo');
 if(hit.combo>=8)earn('long');
 if(m.frame<=900)earn('fast');
 if(hit.damage>=150)earn('risky');
 if(hit.damage===0)earn('fresh');
 if(v.y<-116)earn('sky');
 if(v.y>623)earn('pit');
 if(hit.far)earn('sniper');
 if(hit.twin)earn('twins');
 if(s.victims.size>=2)earn('double');
 if(s.victims.size>=3)earn('hat');
 if(['attack','heavy','special'].every(k=>s.kinds.has(k)))earn('variety');
 if(s.killer===v.i&&!p.dead&&s.respawn!=null&&m.frame-s.respawn<=600)earn('revenge');
 if(v.lives===1&&m.players.every(o=>o===p||o===v||!o.lives))s.finish={...hit,frame:m.frame,left:m.left};
}
export function earnedFeats(m,i){
 const s=records.get(m)?.[i];if(!s||!m.over)return [];
 const awards=new Set(s.earned),p=m.players[i],add=k=>awards.add(k);
 if(m.winner===(m.rule==='team'?p.team:i)){
  for(const k of ['behind','two','three','gap','red','redder','first','duel'])if(s[k])add(k);
  if(m.players.length===2&&p.type===m.players[1-i].type)add('mirror');
  if(m.players.length===4)add('crowd');
  if(!s.lost&&m.s.stocks>=3)add('sweep');
  if(!s.hurt&&!s.lost&&!p.damage&&s.victims.size)add('clean');
  if(m.left<=0){
   add('clock');
   const o=m.players[1-i];
   if(m.players.length===2&&p.lives===o.lives&&o.damage>p.damage&&o.damage-p.damage<=5)add('margin');
  }
  if(s.finish?.frame===m.frame){
   for(const k of s.finish.keys)if(Object.hasOwn(moves,k))add('end-'+k);
   if(s.finish.hero&&!p.f?.regalia)add('hero-'+p.type);
   if(s.finish.left<=60)add('buzzer');
   if(p.lives===1&&s.finish.keys.includes('meteor'))add('clutch');
  }
 }
 return [...awards];
}

// Each definition drives both the guide and the award decision.
const modeRules={
 cpu:[
 ['first','人形破り','勝利する',x=>x.win],
 ['brave','鋼の挑戦状','強い以上に勝つ',x=>x.win&&x.level>=3],
 ['peak','演算の彼方','最強に勝つ',x=>x.win&&x.level===4],
 ['mirror','自分越え','同キャラの最強に勝つ',x=>x.win&&x.level===4&&x.mirror],
 ['turn','計算違い','残機劣勢から逆転勝ち',x=>x.win&&x.keys.has('behind')],
 ['quick','秒針の追手','3ストック以上で90秒以内に勝つ',x=>x.win&&x.stocks>=3&&x.time<=90],
 ['full','無欠の歯車','3ストック以上で残機を失わず勝つ',x=>x.win&&x.stocks>=3&&x.lives===x.stocks],
 ['edge','薄氷の勝算','残り1機かつ100%以上で勝つ',x=>x.win&&x.lives===1&&x.damage>=100],
 ['parry','鋼の見切り','ジャストガードを決めて勝つ',x=>x.win&&x.parries>0],
 ['combo','機械仕掛けの舞','6ヒットコンボを決めて勝つ',x=>x.win&&x.combo>=6],
 ['light','羽の拳','強打を使わず直接撃墜して勝つ',x=>x.win&&x.heavy===0&&x.direct],
 ['guard','盾を置く日','ガード成功もジャストガードもなしで勝つ',x=>x.win&&!x.blocks&&!x.parries],
 ['ring','一発勝負の鬼','1ストックで最強に勝つ',x=>x.win&&x.level===4&&x.stocks===1],
 ['last','終盤の魔術師','タイムアップで勝つ',x=>x.win&&x.keys.has('clock')],
 ['crash','鉄屑の雨','メテオを決めて勝つ',x=>x.win&&x.keys.has('meteor')],
 ['grab','機巧の投げ師','投げで勝負を決める',x=>x.win&&x.end==='throw'],
 ['spell','術式の解答','必殺技で勝負を決める',x=>x.win&&x.end==='special'],
 ['sky','雲上の決闘','空中通常攻撃で勝負を決める',x=>x.win&&x.air],
 ['heavy','一撃の解法','強打で勝負を決める',x=>x.win&&x.end==='heavy'],
 ['fall','明日の対策班','最強から直接撃墜を奪って敗れる',x=>x.loss&&x.level===4&&x.direct]
 ],
 story:[
 ['rival','因縁に幕を','宿敵を倒す',x=>x.win&&!x.king],
 ['hard','修羅の旅路','難モードで宿敵を倒す',x=>x.win&&!x.king&&x.hard],
 ['crown','夜を終わらせた者','永夜の王を倒す',x=>x.win&&x.king],
 ['abyss','深淵を踏破せし者','深淵（ABYSS）で最終決戦に勝つ',x=>x.win&&x.king&&x.abyss],
 ['sun','太陽の奪還者','難モードで王を倒す',x=>x.win&&x.king&&x.hard],
 ['phase','砕かれた仮面','王の第2形態まで進む',x=>x.king&&x.form>=1],
 ['final','深淵の目撃者','王の最終形態まで進む',x=>x.king&&x.form===2],
 ['perfect','朝露のままに','宿敵戦で残機を失わず勝つ',x=>x.win&&!x.king&&x.lives===3],
 ['alive','不落の巡礼者','王の全形態を残機を失わず突破',x=>x.win&&x.king&&x.lives===3],
 ['last','最後の灯芯','残り1機で王を倒す',x=>x.win&&x.king&&x.lives===1],
 ['danger','血染めの夜明け','自分が120%以上で勝つ',x=>x.win&&x.damage>=120],
 ['parry','王命拒絶','ボスをジャストガードして勝つ',x=>x.win&&x.parries>0],
 ['combo','連なる頁','5ヒット以上のコンボで勝つ',x=>x.win&&x.combo>=5],
 ['burst','逆襲の章','残機劣勢から宿敵に勝つ',x=>x.win&&!x.king&&x.keys.has('behind')],
 ['time','急ぎ足の旅人','90秒以内に宿敵を倒す',x=>x.win&&!x.king&&x.time<=90],
 ['rush','暁の早駆け','180秒以内に王を倒す',x=>x.win&&x.king&&x.time<=180],
 ['stun','膝をつく王','王の体勢を崩す',x=>x.breaks>0],
 ['stagger','戴冠式の終わり','体勢を崩した王にとどめを刺す',x=>x.win&&x.king&&x.exposed],
 ['heavy','王冠を砕く槌','強打で決着をつける',x=>x.win&&x.end==='heavy'],
 ['spell','禁書の終章','必殺技で決着をつける',x=>x.win&&x.end==='special'],
 ['retry','未完の叙事詩','王の最終形態で敗れる',x=>x.loss&&x.king&&x.form===2]
 ],
 raid:[
 ['first','深淵討伐隊','攻撃に参加して三連戦を制する',x=>x.win],
 ['hard','黒き星の討ち手','難モードで勝つ',x=>x.win&&x.hard],
 ['solo','ただ一人の遠征','最初から最後まで単独で勝つ',x=>x.win&&x.solo],
 ['duo','双灯の遠征','2人で勝つ',x=>x.win&&x.size===2],
 ['trio','三本の松明','3人で勝つ',x=>x.win&&x.size===3],
 ['party','四方の盟約','4人で勝つ',x=>x.win&&x.size===4],
 ['all','誰も欠けぬ帰還','2人以上で全員に残機を残して勝つ',x=>x.win&&x.size>=2&&x.all],
 ['alone','最後の盾','2人以上で自分だけ残機を残して勝つ',x=>x.win&&x.size>=2&&x.alone],
 ['join','駆けつけた援軍','戦闘開始後に途中参加して勝つ',x=>x.win&&x.late],
 ['vengeance','託した一撃','自分の残機が尽きた後に仲間が勝つ',x=>x.win&&x.lives===0],
 ['breaker','破城の先鋒','体勢崩しの引き金となる一撃を当てる',x=>x.breaks>0],
 ['weak','好機を逃さぬ者','体勢崩し中に合計100ダメージを与える',x=>x.bonus>=100],
 ['finish','王骸の鎮魂歌','王骸にとどめを刺す',x=>x.win&&x.final],
 ['spell','封印の詠唱','必殺技でとどめを刺す',x=>x.win&&x.end==='special'],
 ['heavy','深淵に鳴る槌','強打でとどめを刺す',x=>x.win&&x.end==='heavy'],
 ['parry','巨影の見切り','ジャストガードして勝つ',x=>x.win&&x.parries>0],
 ['share','討伐の立役者','2人以上で全ボスの合計HPの半分以上を削り勝つ',x=>x.win&&x.size>=2&&x.share>=.5],
 ['safe','帰還の旗手','開戦から参加し残機を失わず勝つ',x=>x.win&&!x.late&&!x.usedStock&&x.lives===3],
 ['fast','電光の遠征','180秒以内に勝つ',x=>x.win&&x.time<=180],
 ['edge','消えかけた篝火','残り1機でとどめを刺す',x=>x.win&&x.lives===1&&x.final]
 ]
};
const modeLabels={cpu:'CPU戦',story:'ストーリー',raid:'レイド'};
export function modeCatalog(fighters){
 const rows=[];
 for(const [mode,group] of Object.entries(modeLabels)){
  const add=(key,title,desc,lore,fighter)=>{
   const id=mode+'-'+key;
   rows.push({id:'feat-'+id,stat:'feat:'+id,target:1,title,group,desc:group+'・'+(mode==='raid'?'攻撃参加のうえ、':'')+desc,lore,fighter});
  };
  for(const [key,title,desc] of modeRules[mode])add(key,title,desc,'「'+title+'」の名は、'+({cpu:'稽古場の壁',story:'旅人の手記',raid:'遠征隊の旗'}[mode])+'に刻まれた。');
 }
 fighters.forEach(({name,regalia},i)=>!regalia&&rows.push({
  id:'fighter-'+i+'-1',stat:'fighter:'+i,target:1,group:'ファイター',fighter:i,
  title:epithets[i][0],desc:name+'で次のいずれかを達成。対人戦で勝利／CPU「強い」以上に勝利／永夜の王を撃破／レイドで王骸にダメージを与えて勝利',
  lore:'「'+epithets[i][0]+'」と呼ばれた夜、'+name+'の伝承が始まった。',
  modeKeys:Object.keys(modeLabels).map(mode=>mode+'-hero-'+i)
 }));
 return rows;
}
export function modeAwards(mode,x){
 const keys=new Set(x.keys);
 for(const [id,, ,test] of modeRules[mode])if(test(x))keys.add(mode+'-'+id);
 if(epithets[x.fighter]&&x.win&&(mode==='raid'||(mode==='story'?x.king:x.level>=3)))keys.add(mode+'-hero-'+x.fighter);
 return [...keys];
}
export function cpuAwards(m){
 const s=records.get(m)?.[0];
 if(!s||!m.over||m.s.mode!=='cpu'||m.s.challenge!=null||m.rule)return [];
 const p=m.players[0],win=m.winner===0,hit=win&&s.finish?.frame===m.frame?s.finish:null;
 return modeAwards('cpu',{keys:new Set(earnedFeats(m,0)),fighter:p.type,level:m.s.level,win,loss:m.winner===1,
  stocks:m.s.stocks,lives:p.lives,damage:p.damage,time:m.frame/60,mirror:p.type===m.players[1].type,
  combo:p.stats.maxCombo,parries:p.stats.parries,blocks:p.stats.blocks,heavy:p.stats.heavyUsed,
  direct:s.victims.size>0,end:hit?.kind,air:hit?.keys.some(k=>k.startsWith('air-'))});
}
export function bossAwards(s,p){
 const m=s.pairs[p.id],r=m.bossBook;
 if(!r||s.status==='running'||p.disconnected)return [];
 const raid=s.kind==='raid',win=s.status==='won',king=!raid&&s.chapter===1;
 if(raid&&!r.dealt)return [];
 const group=s.players.filter(q=>!q.disconnected);
 const keys=new Set();
 let end;
 if(s.boss.stock){
  for(const key of earnedFeats(m,0))if(key!=='mirror')keys.add(key);
  const h=records.get(m)?.[0].finish;
  if(win&&h?.frame===m.frame)end=h.kind;
 }else if(win&&r.final&&r.finish){
  end=r.finish.kind;
  for(const k of r.finish.keys)if(Object.hasOwn(moves,k)){keys.add(k);keys.add('end-'+k)}
  if(r.finish.hero&&epithets[p.fighter])keys.add('hero-'+p.fighter);
 }
 return modeAwards(s.kind,{win,loss:!win,keys,king,form:s.form,hard:s.hard||s.difficulty==='hard',abyss:s.difficulty==='abyss',fighter:p.fighter,
  lives:p.lives,damage:p.damage,combo:Math.max(r.combo,p.stats.maxCombo),parries:r.parries+p.stats.parries,
  time:s.frame/60,breaks:r.breaks,bonus:r.bonus,final:r.final,end,exposed:r.exposed,late:r.late,
  size:group.length,solo:!r.multi&&!r.late,usedStock:r.usedStock,share:r.dealt/(s.boss.maxHp+(s.clearedHp||0)),
  all:group.every(q=>q.lives>0),alone:p.lives>0&&group.every(q=>q===p||!q.lives)});
}

// An alternate name for an existing feat is earned retroactively from the same record.
export function alternateTitles(rows){
 const sets={
  '闇の二つ名':[
   ['three','終焉を覆す叛逆者'],['gap','死線を縫う黒糸'],['redder','冥府より二度還る'],['end-meteor','天墜の黙示録'],
   ['end-air-back','背徳の黒翼'],['end-counter','因果を喰らう鏡'],['end-full','黒日解放・臨界零式'],['story-sun','黎明を盗んだ咎人'],
   ['raid-finish','神骸を葬る者'],['raid-alone','独り残されし聖剣'],['cpu-peak','機神断罪'],['buzzer','刻を屠る一閃']
  ],
  'ダジャレ':[
   ['throw-forward','投げ技だけに、お手上げ'],['guard','盾だけに立て直した'],['sky','上に飛ばして気分上々'],['pit','落ち着いて落とす'],
   ['end-heavy-side','横着な横強打'],['end-throw-up','上投げで気分もアゲアゲ'],['end-air-down','空下、決まりま下'],['clock','時間切れでもキレてない'],
   ['story-crown','王を倒して、おうしまい'],['raid-breaker','体勢崩して大勢で攻める'],['cpu-spell','秘技あり、異議なし'],['mirror','似た者どうし、どうしよう']
  ],
  '対戦あるある':[
   ['first','ここから本気出す'],['behind','今のは様子見'],['cpu-fall','実質こっちの勝ち'],['cpu-mirror','俺のキャラの方が強い'],
   ['fast','まだ手あったまってないって'],['margin','判定の人ありがとう'],['end-special-up','復帰したかっただけ'],['end-attack-neutral','今の弱で飛ぶん？'],
   ['revenge','さっきの一回なしな'],['story-retry','次でラスト（五回目）'],['raid-vengeance','みんなのおかげで勝ちました'],['raid-join','今来た、何すればいい？']
  ],
  '脱力系':[
   ['fresh','新品未開封'],['clean','本日も定時退社'],['throw-back','お出口あちらです'],['sniper','リモート勤務'],
   ['cpu-guard','盾は家に置いてきた'],['cpu-light','省エネ運転中'],['raid-solo','現地集合、現地ひとり'],['raid-duo','ふたりは残業'],
   ['raid-all','全員出席えらい'],['story-phase','まだあるんかい'],['story-final','まだまだあるんかい'],['end-throw-down','床と仲良くしてね']
  ]
 };
 const byId=new Map(rows.map(a=>[a.id,a]));
 return Object.entries(sets).flatMap(([group,entries])=>entries.map(([key,title])=>{
  const source=byId.get('feat-'+key);
  if(!source)throw Error('Unknown title source '+key);
  return {...source,id:'alias-'+key,group,title,lore:'同時獲得　【'+source.title+'】'};
 }));
}

// Recruitment is derived from the roster, including saves made before these titles existed.
// Former challengers retain their commemorative titles only on existing saves.
export function formerRecruits(ids){
 return [6,8,10,11,12,13,14,15].filter(id=>ids.includes(id)).map(id=>({id}))
}
export function recruitTitles(fighters,hidden){
 const names={
  morph:'仮面の下の盟友',command:'禁書に刻まれた名',duet:'三つ目の灯火',
  relay:'霧の渡し守',chain:'燕の帰る場所',resonance:'魂の調律師',
  martial:'拳で交わす契り',glider:'風の航路を拓く者',trickdog:'影犬が懐いた日',
  blood:'血盟の証人',dual:'鏡越しの握手',flameform:'灰より灯す火',
  relic:'第七の遺物',limitblade:'月を繋ぎし者',threshold:'絶叫の理解者',
  oath:'破られざる約束',harvest:'星鉱の発見者',cat:'黒猫に選ばれし者',
  parrot:'虹羽の密約',tiger:'虎穴の客人',bear:'冬の終わりを告ぐ者',
  anteater:'長い舌に巻かれて',sloth:'千年待ちの友',weasel:'疾風と肩を並べて',
  mouse:'小さな王の共犯者',automaton:'止まった時を巻く者',goblin:'悪だくみは二人から',
  demon:'魔界との不可侵条約',azure:'銀翼の立会人',cinder:'破城の共犯者',veilblade:'仮面の道連れ',
  corvid:'名簿にない旅人',pennant:'緋旗の下に',bulwark:'盾を預かる者',yew:'鏡森の道標',orbis:'星環を灯す者',neonstrike:'雨夜の一閃',baywarden:'白帆の守り手'
 };
 return hidden.map(({id})=>{
  const f=fighters[id];
  return {id:'recruit-'+id,stat:'recruit:'+id,target:1,fighter:id,group:'参戦記念',
   title:names[f.role],desc:f.name+'を解放する',lore:'かつての挑戦者、'+f.name+'と同じ旗の下に立った。'};
 });
}
