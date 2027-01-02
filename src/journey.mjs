// Stable IDs. Each condition must be met within a single session, course,
// match or story stage. Legacy lifetime totals never grant a trial.
export const journeyGates=[
 [6,'training','hits',5,'練習モードで攻撃を当ててみよう','練習で攻撃を5回当てる'],
 [7,'course','flags',1,'アスレチックで最初の一歩を','通常コースで第1チェックポイントを通過する'],
 [8,'training','heavy',1,'練習モードで重い一撃を','練習で強攻撃を1回使う'],
 [9,'battle','combo',3,'対戦で攻撃をつなげよう','対戦で3ヒットコンボを決める'],
 [10,'course','targets',2,'アスレチックで封印を狙おう','ターゲットを2個壊す'],
 [11,'battle','blocks',3,'対戦で身を守ろう','対戦で3回ガードする'],
 [12,'training','damage',60,'練習モードでダメージを重ねよう','練習で60％以上のダメージを与える'],
 [13,'course','flags',2,'アスレチックで足場を渡ろう','通常コースで第2チェックポイントを通過する'],
 [14,'battle','hits',10,'対戦で手数を増やそう','対戦で攻撃を10回当てる'],
 [15,'training','combo',3,'練習モードで連撃を試そう','練習で3ヒットコンボを決める'],
 [16,'training','hits',10,'練習モードで攻撃を何度も当てよう','練習で攻撃を10回当てる'],
 [17,'course','targets',3,'アスレチックで封印を破ろう','ターゲットを3個壊す'],
 [18,'battle','parries',1,'対戦で相手の一撃を見切ろう','対戦でジャストガードを1回決める'],
 [19,'training','heavy',3,'練習モードで強攻撃を繰り返そう','練習で強攻撃を3回使う'],
 [20,'course','flags',3,'アスレチックでゴールの近くへ','通常コースで第3チェックポイントを通過する'],
 [21,'training','damage',150,'練習モードで大ダメージを狙おう','練習で150％以上のダメージを与える'],
 [22,'battle','clutchWin',1,'対戦で追い詰められてから逆転を','残り1機かつ100％以上のダメージで対戦に勝つ'],
 [23,'battle','cleanWin',1,'対戦で一度も倒れずに勝とう','ストック戦で相手にダメージを与え、1機も失わずに勝つ'],
 [24,'course','targets',5,'アスレチックで封印の半分を','ターゲットを5個壊す'],
 [25,'training','combo',4,'練習モードで切れ目のない連撃を','練習で4ヒットコンボを決める'],
 [26,'training','ko',1,'練習モードで場外へ吹っ飛ばそう','練習で1回撃墜する'],
 [27,'course','course0',1,'アスレチックで断崖を越えよう','アスレチック「断崖の小径」をクリアする'],
 [28,'course','targets',7,'アスレチックで残りの封印を少なくしよう','ターゲットを7個壊す'],
 [29,'training','hits',25,'練習モードで手数を極めよう','練習で攻撃を25回当てる'],
 [30,'course','course1',1,'アスレチックで天を目指そう','アスレチック「天塔の階段」をクリアする'],
 [31,'battle','combo',5,'対戦で長い連撃を決めよう','対戦で5ヒットコンボを決める'],
 [32,'battle','hits',20,'対戦で猛攻を仕掛けよう','対戦で攻撃を20回当てる'],
 [33,'course','course2',1,'アスレチックで深淵を飛び越えよう','アスレチック「深淵の跳躍」をクリアする'],
 [34,'training','combo',6,'練習モードでさらに長い連撃を','練習で6ヒットコンボを決める'],
 [35,'course','targets',10,'アスレチックで最後の封印まで','ターゲットを10個すべて壊す'],
 [42,'story','points',5000,'ストーリーで最初の高得点を','ストーリーの1ステージで5,000 pt以上獲得する'],
 [43,'battle','ko',2,'対戦で複数撃墜と高得点を','対戦で2回撃墜し、10,000 pt以上獲得する',10000],
 [44,'battle','combo',3,'対戦で連撃ボーナスを狙おう','対戦で3ヒットコンボを決め、8,000 pt以上獲得する',8000],
 [45,'story','stage',2,'ストーリーで序盤を突破しよう','ストーリーの第2戦をクリアする'],
 [46,'story','points',15000,'ストーリーでボーナスを重ねよう','ストーリーの1ステージで15,000 pt以上獲得する'],
 [47,'battle','blocks',5,'対戦で鉄壁の守りを見せよう','対戦で5回ガードし、6,000 pt以上獲得する',6000],
 [48,'battle','hits',15,'対戦で手数を得点に変えよう','対戦で攻撃を15回当て、12,000 pt以上獲得する',12000],
 [49,'story','stage',4,'ストーリーで旅の折り返しへ','ストーリーの第4戦をクリアする'],
 [50,'battle','combo',4,'対戦で素早く斬り込もう','対戦で4ヒットコンボを決める'],
 [51,'battle','blocks',4,'対戦で守りを固めよう','対戦で4回ガードする']
].map(([id,kind,metric,target,hint,condition,minPoints=0])=>({id,level:1,kind,metric,target,hint,condition,minPoints}));
export function journeyReady(ch,s){return s.trials?.[ch.id]===true}
export function collectTrials(s,gates,kind,v,points){
 const counters={...v,points,cleanWin:+(v.win===true&&v.clean===true&&v.damage>0),clutchWin:+(v.win===true&&v.clutch===true&&v.damage>0)};
 let changed=false;
 for(const a of gates){
  if(a.kind!==kind||points<a.minPoints||s.trials?.[a.id]===true)continue;
  if(Number.isFinite(counters[a.metric])&&counters[a.metric]>=a.target){
   (s.trials??={})[a.id]=true;changed=true
  }
 }
 return changed
}
export function addPoints(s,kind,n){
 if(kind==='story')s.storyPoints=(s.storyPoints||0)+n;
 else if(kind==='battle'){
  s.battlePoints=(s.battlePoints||0)+n;
  s.bestBattle=Math.max(s.bestBattle||0,n)
 }
}
// Both the authoritative profile and the client derive the award from
// the same bounded counters. No caller-supplied total for ordinary matches.
export function battleScore(v){
 const rows=[],add=(name,n)=>{if(n)rows.push([name,n])};
 const value=(key,limit)=>Math.min(limit,Math.max(0,Math.floor(Number(v[key])||0)));
 const ko=value('ko',20),damage=value('damage',1500),combo=value('combo',50);
 const parry=value('parries',20),blocks=value('blocks',100),hits=value('hits',200);
 add('完走',2000);
 if(v.win===true)add('勝利',3000);
 add('撃墜 ×'+ko,ko*1500);
 add('与ダメージ '+damage+'%',damage*30);
 if(combo>=3)add('連撃 '+combo+' HIT',Math.min(4000,combo*250));
 if(parry)add('見切り ×'+parry,Math.min(4000,parry*800));
 if(blocks>=5)add('鉄壁 · ガード '+blocks+'回',1200);
 if(hits>=20)add('猛攻 · '+hits+'発命中',1500);
 if(v.win===true&&v.clean===true&&damage)add('不落 · 撃墜されずに勝利',2000);
 if(v.win===true&&v.clutch===true&&damage)add('背水 · 最後の1機で100％以上',2200);
 if(v.rule==='coins')add('金貨 ×'+value('bonus',100),value('bonus',100)*100);
 if(v.rule==='throne')add('王座 '+value('bonus',180)+'秒',value('bonus',180)*70);
 return {rows,points:rows.reduce((a,row)=>a+row[1],0)}
}
