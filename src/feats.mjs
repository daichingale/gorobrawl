// Room-only awards. No client submissions or extra state in snapshots.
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
const signatures='疾風の終止符 火線の向こう 鉄拳の裁き 仕掛け人の夜 豪腕の招待状 位相の裂け目 獣王の咆哮 深紅の溜め息 秘伝の入力 蒼穹の片翼 双灯の誓い 浮遊の達人 連環の極意 共鳴の一撃 武神の拳 風乗りの誇り 影法師の笑み 紅の代償 双身の残響 火焔の輪 遺物の解放者 限界の先へ 臨界の鼓動 誓いの代価 鉱脈の覇者 夜を狩る爪 羽ばたく凶兆 虎の威光 冬眠明けの剛腕 長き間合い 遅咲きの牙 鎌風の残像 穀倉の影 機巧の心臓 緑の悪戯 獄炎の帰還'.split(' ');
function signature(f){
 if(['rush','wing','relay','glider','cat','parrot','weasel','mouse'].includes(f.role))return '空中通常攻撃';
 if(['power','tiger','bear','sloth','harvest','limitblade'].includes(f.role))return '強打';
 if(['grappler','anteater'].includes(f.role))return '投げ';
 return '必殺技';
}
export function featCatalog(fighters){
 const rows=[];
 function add(id,title,group,desc,lore,fighter){
  rows.push({id:'feat-'+id,stat:'feat:'+id,target:1,title,group,desc:'ルーム戦（CPU可）・'+desc,lore,fighter});
 }
 for(const [key,[move,base,last]] of Object.entries(moves)){
  add(key,base,'技別撃墜',move+'で撃墜',move+'の軌跡を、客席の誰もが覚えている。');
  add('end-'+key,last,'決着技',move+'の撃墜で勝利','終幕を告げる鐘より先に、'+move+'が響いた。');
 }
 for(const [key,[title,desc]] of Object.entries(moments)){
  const duel=['behind','two','three','gap','first','mirror','margin'].includes(key);
  add(key,title,duel?'一騎打ち':'名場面',(duel?'1対1で':'')+desc,'あの試合を見た者たちは、今も「'+title+'」の名で語り継ぐ。');
 }
 fighters.forEach((f,i)=>add('hero-'+i,signatures[i],'固有の決め技',f.name+'の'+signature(f)+'で撃墜して勝利',f.name+'の紋章が最後の一撃とともに光った。',i));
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
 if(m.winner===i){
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
   if(s.finish.hero)add('hero-'+p.type);
   if(s.finish.left<=60)add('buzzer');
   if(p.lives===1&&s.finish.keys.includes('meteor'))add('clutch');
  }
 }
 return [...awards];
}
