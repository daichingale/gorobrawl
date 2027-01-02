import {practiceList} from './practice-moves.mjs';
// Each line follows the move guide: jab string | ground | air | heavy | grab, pummel, forward/back/up/down throws.
// Underscores are spaces inside English names.
export const book={
 蒼嵐:'露突 二の穂 風薙|水平穿 雲割 水面突 青駆|翼輪 風穴 返し穂 雲抜き 天楔|蒼穹貫き 天門裂 潮断ち|柄絡め 石突 風送 背負い風 昇翼 縫い留め',
 ヴァルガ:'火掻き 鉄断|焼刃 噴煙 灰払い 紅進|火環 炉割り 火の粉 角突 焼杭|熔断 天焦し 灰燼|鉄拳 柄打ち 火葬 火口投げ 噴火 鉄床',
 リュシアン:'一糸 二糸 三糸 針昇|曙光 白雨 露払い 薄明|銀輪 一筋 裏縫い 朝霧 寒雨|無音の剣 白虹 黎明|袖取り 鍔音 糸送り 裏拍子 天秤 影踏み',
 鴉葬:'爪痕 夜爪 翼蹴|翼斬 嘴突 羽払い 低空飛行|黒輪 夜啼 返り爪 宵月 墜鴉|葬送の翼 天葬 闇裂|鉤爪 啄み 巣立ち 返礼 飛翔 地葬',
 レオナ:'旗払 切先 掲旗|突貫 天衝 地擦り 駆足|旗風 先駆け 追風 高跳び 落槍|先陣の槍 揚旗 大旋風|穂掛け 軸打 先送り 肩越し 掲揚 杭打',
 グレン:'楯打 狼斬|銀牙 盾上げ 足払い 密集突撃|盾旋 前牙 裏牙 遠吠え 鉄槌|破城剣 天狼 大地割り|襟取り 頭突き 追放 門外 放物線 石畳',
 シルヴァ:'弓打ち 蹴上げ|弦払い 枝打ち 根切り 森駆け|木の輪 青葉 返り枝 若芽 落葉|大樹断ち 天樹 下草刈り|弦絡め 末弭 放矢 返し弦 打上げ 矢留め',
 緋雨:'宵抜き 雨針 霞払い 昇光|瞬突き 燕返し 路地斬り 滑走|雨輪 露払い 残光 雷昇 落滴|紫電 夜明け 月輪|襟取り 柄打ち 路地送り 夜返し 雨上げ 石畳',
 白澪:'潮押し 袈裟斬り|白波 沖天 船底 波頭|渦潮 船首 海風 飛沫 投錨|防波堤 朝日 大潮|錨掛け 鐔打ち 出航 引き潮 噴潮 座礁',
 ミレイア:'星屑 月払い 日昇|弧光 天球 地平線 彗星|公転 流星 逆行 天頂 隕石|超新星 北極光 星震|引力 火花 遠心力 逆転 星昇 重力井戸',
 'アウレリア':'一針 二針 糸払い 銀針 天縫|縫い目 針山 裾縫い 早縫い|綾輪 刺繍 返し針 繭昇 切糸|紅蓮の鋏 天蓋の綾 織り返し|糸絡み 糸締め 結び目 裏返し 紡錘 地縫い',
 'アウレリア・白鶴':'一羽 二羽 羽払い 朝風|風薙ぎ 風上 水鏡 早瀬|羽衣 風渡り 返り羽 上弦 滝落とし|白羽一閃 渡り月 水飛沫|鉤爪 啄み 送り風 返し風 空送り 沼落とし',
 'アウレリア・六翼':'光点 星雲 日輪|翼刃 星昇 影踏み 日没|黒点 光冠 月影 星座 落日|暁の門 天の柱 地平の輪|引力 脈動 放射 反転 天球 星屑落とし',
 'エルディアス':'抜剣 穿月 霞払い 星斬り 戴冠|白銀払い 暁剣 影縫い 王道|輪舞 明星 残照 月天 断頭|断罪の剣 天蓋割り 二日月|勅命 鍔打ち 追放 帰城 天秤 伏礼',
 'エルディアス・獣':'一牙 二牙 三爪 炎爪 裂陽 咬月|裂爪 天牙 尾払い 牙襲|炎輪 乱牙 逆鱗 望月 落牙|獣王爪 炎柱 地を裂く波|捕食 甘噛み 牙送り 尾返し 突き上げ 噛み伏せ',
 'エルディアス・異形':'黒拳 影波 破星 無明|夜払い 北辰 影這い 崩落|月蝕 暗星 残骸 天球 流星|虚空崩壊 天蓋の終焉 永夜震|幽閉 烙印 星送り 反転 放逐 地葬',
 HAM:'袈裟時雨 霞払 蜂針 影裂 天狼|一文字 飛燕 蛇突 早駆|葉隠 空蝉 裏月 風穴 落椿|百鬼夜断 天地開闢 地獄車|蜘蛛糸 寸鉄 追風 裏切 朧昇 土蜘蛛',
 TEM:'火打ち石 狼煙|松明振り 星拾い 火の粉 坂道点火|火の輪 灯送り 置き土産 打上花火 流れ星|大筒一番 星祭り 野火渡り|導火線 火傷 門出 帰り火 空砲 焼き印',
 TKH:'横薙鉄斧 兜割|城壁崩 斧天衝 断根 進軍|鋼鉄旋風 迎撃斧 背面断罪 天蓋破砕 墓標落|王城両断 凱旋門崩落 大陸沈下|鉄枷 鐘打 追放刑 反逆裁判 攻城投石 磔刑',
 KEV:'Ping Echo Uplink|Side_Band High_Pass Low_Pass Fast_Track|Pulse_Ring Blue_Shift Blind_Spot Sky_Hook Dead_Zone|Overclock Polar_Flare System_Crash|Lock_On Bit_Flip Launch Rollback Upload Shutdown',
 TNK:'左拳 右拳 剛脚|張り手 かち上げ 足払い ぶちかまし|大車輪 鬼瓦 振り返り 肩鉄砲 尻餅|雷電掌 無双天昇 大地鳴動|鯖折り 頭突き 山嵐 裏投げ 千秋楽 奈落送り',
 AOB:'三日月 箒星|月の振り子 夜空の綻び 星屑掃き 夜間飛行|惑星軌道 金星の矢 月の裏側 天文塔 星降る庭|皆既月食 天体衝突 黒い潮汐|引力圏 月の雫 星流し 逆行公転 銀河旅行 重い願い',
 YOD:'石英針 玻璃払い 翡翠突|晶刃 石筍 水晶杭 岩走り|晶環 硝子羽 逆鱗 天晶 雹撃|金剛破 霊峰噴破 晶脈断層|晶牢 ひび割れ 欠片飛ばし 反射光 結晶塔 砕石',
 beast:'牙狼 裂帛 剛腕 角衝|獣爪 獅子昂 首狩り 猛進|荒魂 牙城 蹴爪 逆角 獣墜|王牙滅裂 天喰大角 震獣大葬|捕食圏 甘噛み 獲物飛ばし 縄張り返し 角投げ 噛み伏せ',
 AMA:'ノック リコイル|サイドアーム アッパーバレル ローショット チャージイン|ハロー フラッシュ バックファイア サテライト ダイブボム|ソーラーバスター オーロラレイ ゼロインパクト|マグネット スパーク イジェクト リバース リフトオフ メルトダウン',
 MNM:'第一節 句読点 追記 感嘆符|禁書の角 栞の羽 裾払い 駆け足詠唱|魔法円 羽根ペン 裏表紙 天の頁 落丁|禁術・白紙化 秘術・昇天録 封術・閉架|貸出禁止 督促 返却口 巻き戻し 空飛ぶ本棚 重版出来',
 KZ:'ライム スノウ フロスト|アイスエッジ ピーク スケート グライド|ブリザード ウイングレット テールフィン アイスピック ツララ|ホワイトアウト ダイアモンドダスト アバランチ|フリーズ コールドタッチ フリング スイッチ アップドラフト アイスブレイク',
 OKD:'ひとつ灯 ふたつ灯 灯明|灯火渡し 宵の明星 影踏み 狐火行列|灯籠巡り 迎え火 送り火 昇り灯 火垂れ|双魂大祭 天灯千夜 百燈消し|魂結び 灯芯 道しるべ 彼岸返し 魂送り 消灯',
 IKS:'白霧 露打 朝靄|霧払い 霞立ち 霧雨 漂流|海霧 霧笛 隠れ礁 雲海 白波|五里霧中 雲散霧消 霧の墓場|霧隠し 水滴 出航 回航 雲渡し 沈没',
 rust:'ボルト ハンマー スピン|ストック マズル ダスト ラッシュ|チェンバー スラッグ バックブラスト フレア アンカー|サンダーカノン スカイシェル ラストバンカー|クランプ リベット シュート リロード ロケット スタンプ',
 wheel:'始動 加速 一回転|外輪 前輪 内輪 疾走|独楽 早輪 逆回転 火輪 水車|大旋風 天輪廻 車軸粉砕|巻き込み 軋み 発車 切り返し 観覧車 脱輪',
 INM:'一針 二針 縫い上げ|燕尾 翼針 低空刺突 春疾風|飛燕 円舞刺 燕返剣 巣立ち 雨燕|葬送刺繍 白銀天幕 落花繚乱|糸絡み 指貫 旅立ち 返し縫い 巣送り 玉結び',
 GNI:'Do Re Mi Fa Sol|Accent Crescendo Pedal Presto|Rondo Forte Ritornello Alto Bass|Sforzando Grand_Finale Dies_Irae|Legato Staccato Coda Da_Capo Glissando Fermata',
 KRS:'正拳 逆突 旋脚|掌打 顎砕 掃腿 迅雷歩|空輪脚 飛膝 裏蹴 昇龍脚 踵落|剛拳砕岩 昇天龍虎脚 震脚崩山|袖取 肘打 巴投 背負投 飛燕投 大外刈',
 MMN:'凪 そよ風 上昇風|横風 つむじ風 草薙 帆走|風車 風見鶏 帰り風 夏雲 夕立|暴風前線 天まで届け 嵐のあと|帆綱 帆鳴り 順風 逆風 風船 着陸',
 YOM:'おて おかわり しっぽ|あそぼ おやつ？ ほりほり おさんぽ！|ぐるぐる キャッチ うしろだよ ぴょん おすわり|とってこーい！ ごはんの時間 おふとん直し|だっこ あむっ ぽーい おうち帰る？ たかいたかい ふせっ',
 CHA:'切創 失血 脈動|紅線 赤雨 血溜 夜襲|紅環 血刃 残り香 血飛沫 滴下|血染十字 緋天穿孔 赤き断頭台|血印 脈打 放血 血の逆流 供物 埋葬',
 MKG:'幕開け 糸針 裁断 幕間|綱渡り 吊り糸 足絡み 早替え|輪舞曲 手繰り 暗転 宙吊り 幕落とし|一人二役 天井桟敷 悲劇の終幕|操り糸 糸締め 花道 奈落返し 吊り上げ 糸切り',
 BHI:'点火 赤熱 焔脚 爆心 噴火|火拳 昇炎 火掃 焔走|火車 飛火 背焔 炎柱 火山弾|焦熱無間 炎帝昇華 紅蓮地獄|火掴 火花 火葬 火返し 昇煙 灰化',
 OSG:'発掘 銀砂|古代の鍵 尖塔 遺構踏査 遺跡荒らし|銀盤 遠征 黄昏の盾 天球儀 砂時計|失われた王朝 古代の狼煙 遺跡陥没|封印 銀貨 追放の儀 歴史改変 神への献上 石棺',
 KKK:'欠月 弦月|月光斬 望月 水月 月影歩|月輪 弧月 裏月光 暁月 落月|無月一刀 天月無双斬 月下彼岸|月の鎖 月痕 十六夜 宵戻し 月見櫓 月の墓',
 NKY:'雑音 耳鳴り 軋轢 悲鳴 静寂|不協和 叫喚 地鳴り 衝動|音圧 破裂音 反響 悲鳴の塔 低周波|鼓膜崩壊 天を裂く声 世界の沈黙|触腕 歯軋り 拒絶 逆襲 発狂 深淵帰還',
 OMY:'誓詞 祝福|日射し 暁光 陽炎 朝駆け|光輪 日矢 残照 日の出 日没|白昼の審判 天日顕現 落日の契り|指切り 捺印 宣告 約束違反 昇華 破門',
 ASI:'採掘 選鉱|横穴 立坑 地ならし 坑道突進|回転掘削 鉱脈探査 背負い籠 鍾乳洞 落盤|岩盤粉砕 鉱山噴出 露天大爆破|鉤爪 石割り 出荷 積み戻し 巻上機 埋め戻し',
 NTW:'ちょい ちょいちょい いらにゃい もういっこ のびーっ|じゃれつき ねこじゃらし すりすり カリカリの音|毛づくろい とびつき しっぽで返事 虫みっけ 箱入り|そこわたしの席！ カーテン登頂 ふみふみの時間|むぎゅ はむはむ これ落とすね 寝返り ひらひらだ おひざ借りるね',
 TST:'ピッ ピピッ ピヨッ|クチバシ トサカ ツイバミ バタバタ|ワルツ ハミング オウム返し ソプラノ キュウコウカ|アンコール！ オクターブアップ ライブ終了|ハグ カプッ テイクオフ プレイバック ハイトーン ミュート',
 MWK:'虎爪 虎拳 虎脚|裂牙 猛虎昇 尾撃 疾駆|虎旋 空牙 逆虎爪 飛虎 猛虎落|百獣覇王爪 天翔虎王撃 虎伏震山|虎口 噛砕 放虎 虎返投 放天牙 獲物伏せ',
 DUH:'ぽん よいしょ|はちみつ探し 背くらべ きのこ採り 鮭だ！|ごろごろ 手のひら かゆいとこ 木の実取り ぺたん|大きなかぶ もうすぐ春だ 川で水あそび|ぎゅうっ ぽふ いってらっしゃい くるりん お空だぞ お昼寝しよう',
 HNZ:'ひと舐め おかわりの舌|味見 鼻先 あり探し つまみ食い|舌回し ぺろり しっぽ掃除 つま先立ち 食べこぼし|一網舌尽 天までぺろり 蟻の巣大捜索|いただきます もぐもぐ おすそわけ 好き嫌い 乾杯 ごちそうさま',
 KTN:'んー あくび|そっち？ まぶしいな あと５分 ちょっと急ぐね|ゆらゆら おいで 寝がえり 枕どこ すやぁ|起きたら本気出す もう朝なの？ 二度寝します|つかまった うとうと またあした そっちで寝て 雲の上へ おやすみなさい',
 IKG:'鎌先 風切 辻斬 旋尾|野分 昇風 草刈 風穴抜き|旋刃 飛鎌 返し鎌 空裂 木枯|一陣千刃 風神大鎌 真空断層|風縛 鎌傷 吹き流し 風向反転 吹き上げ 凪落とし',
 YKB:'ちゅ ちゅう ちゅっ ちゅー！|ひげピン チーズ！ パンくず こそこそ|くるくる お先に しっぽ注意 届くかな ちょこん|とっておきの一粒 棚の上まで 大穴あけちゃった|両手いっぱい かじかじ お届けもの 忘れもの ぽんぽーん 巣にしまう',
 TSR:'Boot Load Tick Tock Run|Piston Crank Ratchet Express|Rotor Drill Reverse Turbine Hammer|Full_Throttle Sky_Engine Emergency_Stop|Clamp Click Release Rewind Lift Press',
 AYY:'コツン ゴツン ブンッ|ナナメ棒 フタ飛ばし スネ狙い 持ち逃げ|ガラクタ旋回 抜け駆け 不意打ち 値上げ 叩き売り|大当たり！ 打ち上げセール 在庫一掃|現行犯 小銭チェック 返品 横流し 吊り上げ 売約済み',
 IPK:'Sin Hex Rise|Scythe Horn Ash Hellhound|Eclipse Harpoon Betrayal Ascension Fall|Black_Sabbath Last_Judgment Gates_of_Hell|Pact Bite Exile Treason Rapture Damnation'
};

// Runs only when opening the fighter's data. Keep the simulation and network payload unchanged.
function guideRows(i,book,notes=[],list){
 let category;
 const rows=[],base=FIGHTERS[i],role=base.role;
 const heading=s=>{category=s;rows.push('<tr class="moveGroup"><th colspan="6">'+s+'</th></tr>')};
 const deg=x=>Math.round(x*180/Math.PI);
 function row(title,input,a={},tip=''){
  const explain=(text,route='')=>{notes[rows.length]={title,input,text,route}};

  if(a.liftId){
   const [name,path,,,,angle,,points]=LIFT_BOOK[a.liftId];
   const frames=points.map((_,i)=>a.start+i*a.beat+'F').join(' → ');
   const damage=points.map(pt=>pt[3]).join('＋');
   const control=a.kind==='special'?'横必殺':({side:'横弱',up:'上弱',dash:'ダッシュ攻撃'})[a.dir];
   title=a.kind==='special'?name:title+'・'+name;
   input=(a.kind==='special'?'地上':'')+control+'・'+points.length+'段';
   explain(LIFT_TIPS[a.liftId],path);
   list?.push({group:category,title,input,route:path,tip:LIFT_TIPS[a.liftId]+(a.dir==='up'?' 10〜54％では2回を目安に空中技で追撃。':''),start:frames,damage});
   rows.push('<tr><td><b class="artName">'+title+'</b><small>'+input+'</small></td><td>'+frames+'</td><td>'+a.end+'F</td><td>'+damage+'</td><td>−'+angle+'°</td><td>打ち上げ</td></tr>');
   return
  }
  const effect=title.match(/・(単発|多段)( \/ 下側メテオ)?$/);
  if(effect){
   title=title.slice(0,-effect[0].length);
   tip=(effect[1]==='多段'?'続けて複数回ヒットする。':'一撃で吹き飛ばす。')+(effect[2]?'下側を当てるとメテオになる。':'');
  }
  if(a.roundKick){input='下弱';tip='回し蹴りで浮かせる。命中後は上弱やジャンプで追撃できる。'}
  if(!tip&&/^空中.*・/.test(input)){
   const [action,kind]=input.split('・');
   input=action;
   tip=({浮かせ:'相手を浮かせて追撃を狙う。',撃墜:'相手を大きく吹き飛ばしたいときに使う。',運び:'上空へ運びながら追撃する。'})[kind]||kind;
  }
  if(!tip&&/^(空中)?(上下|通常|横|上|下)必殺$/.test(input)){
   const detail=(arenaTips[role]||'').split('。').find(s=>s.trim().startsWith(input));
   if(detail)tip=detail.trim()+'。';
  }
  if(a.linkFrames)tip='低〜中％で約'+a.linkAngle+'°上へ浮かせ、基本硬直は'+a.linkFrames+'F。着地直前に当て、振り向いてスティックを戻し、ジャンプ後に空後の出始めを硬直中に当てると撃墜力アップ。';
  if(a.airMove==='up')tip=a.comboStarter==='up'?
   'コンボ型。低〜中％でほぼ真上に浮かせる。基本硬直は'+a.linkFrames+'F。空中ジャンプで追って、もう一度空上か上必殺へ。':
   '撃墜型。相手の％が高いほど真上に強く飛ばす。高い位置で着地を狙う相手に下から合わせよう。';
  if(base.banner&&a.kind==='special'&&a.dir==='up')tip=[
   '左右を入れると上昇しながら槍で踏み込む。','炎を噴き上げて縦に強く上昇する。','斜め上入力で横へ瞬間移動し、再加速する。',
   '翼を巻いて上昇。滑空と羽ばたきで距離を稼いでから使おう。','戦旗へ向けて上昇する。逆方向を押して引き寄せを解除。','出始めの4フレームは無敵。盾を前に出して崖へ戻る。',
   '斜め下に矢を放つ。真上入力なら後ろへ跳び、斜め入力ならその方向へ跳ぶ。','左右で軌道を変えながら長く浮き上がる。'
  ][base.banner-1];
  if(a.routeKey)tip=UP_ROUTES[a.routeKey][2];
  if(a.kind==='special'&&a.dir==='up')tip+=(keepAirJumps({type:i})?
   ' 上必殺の動作後、残っている空中ジャンプを使える。回数は回復しない。':
   ' 上必殺で残りの空中ジャンプを使い切る。先に跳んで高さを稼ごう。');
  if(a.swings)tip=a.swings+'段攻撃。途中で相手を引き寄せ、最終段で浮かせる。'+tip;
  if(a.area)tip='自分を中心に前後を巻き込む。'+tip;
  if(a.edge)tip=(a.edge==='tip'?'金の弧の先端を当てると威力が32％増す。':'密着して根元で当てると威力が25％増す。')+tip;
  if(a.kind==='attack'&&!a.air&&a.dir==='up')tip+='相手が10〜54％なら2回まで浮かせやすい。続けて当てると横に逃げるので空中技へ。';
  if(a.homura)tip=(a.dragon?'火印が3つ揃ってから8秒以内に入力。広範囲に一撃。空振りでも覚醒終了。':'斜めは省略可。左向きでは左右反転。異なる秘伝3種を当てると8秒間覚醒。')+tip;
  if(tip)explain(tip);
  if(a.finish)a={...a,...a.finish};
  const hit=a.dmg>0;
  const damage=a.royalSeries?(a.dmg*(a.active/a.repeatEvery-1+(role==='trilion'?2.45:2.8))).toFixed(1)+'（計'+a.active/a.repeatEvery+'段）':a.swings?a.totalDamage.toFixed(1)+'（計'+a.swings+'段）':hit?a.dmg.toFixed(1)+(a.upFinish?' × '+Math.ceil(a.active/a.repeatEvery):''):'—';
  const angle=hit&&Number.isFinite(a.angle)?deg(a.angle)+(a.angleHigh!=null&&a.angleHigh!==a.angle?'→'+deg(a.angleHigh):''):'—';
  list?.push({group:category,title,input,tip:tip||(/コマンド技/.test(category)?'右向きの入力。左向きでは左右を反転。':category.startsWith('弱 ')?category:''),start:a.start==null?'':a.start+'F',damage:hit?damage:'',flight:hit&&a.flight?FLIGHT[a.flight].name:''});
  const frames=n=>n==null?'—':n+'F';
  rows.push('<tr><td><b class="artName">'+title+'</b><small>'+input+'</small></td><td>'+frames(a.start)+'</td><td>'+frames(a.end)+'</td><td>'+damage+'</td><td>'+angle+'</td><td>'+(hit&&a.flight?FLIGHT[a.flight].name:'—')+'</td></tr>');
 }
 const forms=role==='morph'?[base.name,'beast']:role==='relay'?[base.name,'rust','wheel']:[base.name];
 for(const [idx,key] of forms.entries()){
  const p=fighter(0,i,0,0,3);
  if(role==='relay'){p.relay=idx;p.f=RELAY_FORMS[idx]}
  if(key==='beast'){p.form='beast';p.f=NOVA_BEAST}
  const prefix=role==='relay'?RELAY_NAMES[idx]+' ／ ':role==='morph'?(idx?'獣装形態 ／ ':'通常形態 ／ '):'';
  const [jab,ground,air,heavy,grab]=book[key];
  p.ground=true;
  const first=move(p,'attack','neutral',1);
  heading(prefix+'弱 '+first.jabCount+'段　'+(first.autoJab?'長押し可':'段ごとに入力'));
  for(let j=0;j<first.jabCount;j++){
   const a=move(p,'attack','neutral',1,null,j);
   row(jab[j],a.label,a)
  }
  for(const [group,names,dirs] of [
   ['地上攻撃',ground,['side','up','down','dash']],
   ['空中攻撃',air,['neutral','side','back','up','down']],
   ['強打',heavy,['side','up','down']]
  ]){
   heading(prefix+group);p.ground=names!==air;
   dirs.forEach((dir,j)=>{
    const a=move(p,names===heavy?'heavy':'attack',dir,1);
    if(names===heavy)chargeHeavy(a,100);
    if(a.gripX!=null)row(a.label.split('・')[1],a.dir==='dash'?'ダッシュ攻撃':'横弱',a,a.dir==='dash'?['槍の穂先から穂先跳びに派生。','走りを急停止し、大剣を上から振り下ろす。','相手をすり抜けながら背後まで刺す。','小さく跳ね、低い位置から蹴り上げる。','戦槍を水平に一回転させ、背後も薙ぐ。','盾を押し込み、ガードを大きく削る。','蹴った直後に飛び退いて弓の間合いへ。','星環が頭上から背後、足元へ一周する。'][base.banner-1]:'');else row(names[j],a.label,a)
   });
  }
  if(base.regalia){
   const [vow,how]=vows[base.regalia];
   heading('覚醒・'+vow);
   row(vow,'覚醒条件',{},how+' 8秒以内に専用ボタンを1つ選ぶ。'+(base.regalia===6?'':'次の覚醒条件は発動から12秒後に受け付ける。'));
   EDICTS[base.regalia].forEach(([name,tag,tip],i)=>row(name,'専用ボタン '+(i+1)+'・'+tag,{},tip+' 強ゲージは消費しない。'));
   heading(base.aurelia?'天縫の加護':'王の権能');
   if(base.aurelia)row('加護','近接ジャストガード',{},'敵の動きを一瞬封じ、3秒間、次の強打か横必殺を一度強化する。');
   else row('時封','近接ジャストガード',{},'相手の動きを約0.6秒封じる。続く3秒間は王命。次の強打か横必殺を一度強化する。');
   const ult=move({...p,ground:true,powerMeter:100},'heavy','side',1);
   row(ult.finisher,base.aurelia?'加護中 または ゲージ最大で強打':'王命中 または ゲージ最大で強打',{},'全方向の強打が奥義に変わる。弱コンボの途中で強打や必殺を押して追撃できる。')
  }
  if(base.regalia>1){
   const arts=SKY_ARTS[base.regalia];
   heading('固有技');
   const [name,command,hint]=[
    ['裏牙','横必殺か飛獣牙が当たったら弱長押し','最終段を当てると相手を飛び越え、背中側から噛み戻す。'],
    ['影戻り','虚空突で突進中にガード','出発地点へ戻り、周囲に衝撃波を放つ。空振りを誘っても使える。'],
    ['糸渡り','金針を当てて再び必殺','赤い糸が見える間に必殺を押すと、相手の懐へ飛び込んで斬る。'],
    ['鶴返し','落下中に↓＋弱','急降下して相手を踏みつける。命中で跳ね上がり、空中ジャンプを1回取り戻す。'],
    ['捕光・返照','下必殺を↓のまま長押し','飛び道具を3発まで吸収。離すと「始まりの朝」と同時に光弾を撃ち返す。']
   ][base.regalia-2];
   row(name,command,{},hint);
   heading('下必殺長押し　方向を選び必殺を離す');
   arts.forEach(({name,tip,wait},j)=>row(name,'下必殺長押し → '+['↑','→','↓','←'][j],{},tip+(wait?' 再使用まで'+(wait/60)+'秒。':'')))
  }
  if(base.banner){
   heading('固有操作・派生技');
   for(const [name,control,tip] of TRAVEL_LESSONS[base.banner-1])row(name,control,{},tip)
  }
  heading(prefix+'必殺技');
  function special(dir,state={},note='',command,tip=''){
   const a=move({...p,ground:true,...state},'special',dir,1,command);
   const input=({neutral:'通常',side:'横',up:'上',down:'下'})[dir]+'必殺';
   row(a.label.replace(/^(通常|横|上|下)必殺・/,''),note||input,a,tip);
   return a
  }
  for(const dir of ['neutral','side','up','down']){
   if(role==='command'&&dir==='neutral'){
    for(const sp of SPELLS)row(sp.name,'通常必殺 ／ 魔導選択 MP '+sp.cost,sp);
    continue
   }
   const a=special(dir);
   if(a.counter&&role==='crown'){
    row('鏡の誓約','下必殺・短押し',{},'近接攻撃を返し、相手を約0.6秒止める。');
    for(const [j,key] of ['↑','→','↓','←'].entries()){
     const blade=ROYAL_BLADES[j+1];
     row(blade[0],'下必殺長押し → '+key+' → 離す',{},[
      '移動速度2倍。地上・空中の弱が2ヒット。覚醒中は背後へ転移して3連斬。',
      '攻撃力38％増と炎上。抜刀時に最大強打を5回装填。使い切ってから再び抜刀して補充。装填間隔12秒。覚醒中は大火力の一撃。',
      '弱・横必殺・月輪で凍結。氷剣の近接追撃で氷を砕くと追加12％ダメージ、自分は12％回復。覚醒中は広範囲を凍結。',
      '空中ジャンプ無制限。移動速度1.25倍、リーチと上必殺の上昇力も強化。覚醒中は6段の上昇斬り。'
     ][j]+' 専用ボタン1は「'+blade[3]+'」。')
    }
   }else if(a.counter)row('返刃反撃','カウンター',{},a.label.split('・').pop()+'の成功時に発動。受けた攻撃の威力に7を加えて反撃する。最大23％。');
   const flying=move({...p,ground:false},'special',dir,1);
   if(flying.label!==a.label||flying.airClamp)special(dir,{ground:false},'空中'+({neutral:'通常',side:'横',down:'下',up:'上'})[dir]+'必殺');
   if(a.pick==='fire'||a.pick==='silver'){
    const fire=a.pick==='fire';
    for(const sign of [-1,1]){
     const b={...a,t:a.start};
     pickMove(p,b,{special:false,x:fire?0:sign,y:fire?sign:0});
     row(b.label.split('・').pop(),'通常必殺 長押し＋'+(fire?(sign<0?'↑':'↓'):(sign<0?'←':'→')),b)
    }
   }
  }
  if(role==='trap'){
   row('ビーコン爆発','設置後に横必殺',{dmg:12.5,angle:-1.15});
   row('双晶光線','横必殺・2基',{dmg:14,angle:-1.32},'ビーコンを2基同時に起爆すると、2基の間に光線が走る。');
  }
  if(role==='duet')row('灯霊追撃','通常攻撃',{dmg:3.1,angle:-.85},'灯霊の分離中に通常攻撃を出すと、灯霊も追撃する。');
  if(role==='trickdog')row('影の追撃','通常攻撃',{dmg:5,angle:-.62},'影写しの間は通常攻撃に合わせて影も攻撃する。');
  if(role==='mouse')row('ほっぺがいっぱい！','横必殺・木の実3個目',{dmg:13,angle:-1.22});
  if(role==='goblin'){
   row('抜き打ち点火','通常必殺',{},'爆弾がある間に通常必殺で点火する。');
   row('時限爆破','下必殺',{},'貼り付けた爆弾は時間が経つと自動で起爆する。最大13％。');
   row('早めの店じまい','横必殺',{},'爆弾を貼り付けた相手に横必殺を当てると、時間を待たずに起爆する。');
  }
  if(role==='charge')special('neutral',{energy:100},'通常必殺・蓄光最大');
  if(role==='power')special('down',{riposte:1},'ガード成功後に下必殺');
  if(role==='limitblade')special('down',{limit:100},'下必殺・臨界最大');
  if(role==='threshold')special('down',{damage:100},'下必殺・100%以上');
  if(role==='oath')special('down',{oathReady:false},'下必殺・契約破り後');
  if(role==='automaton')special('down',{anchorClock:{}},'下必殺',null,'ゼンマイを3回巻いて横必殺を出したあとに使える。');
  if(role==='martial')special('side',{linkWindow:1,powerMeter:20},'横必殺',null,'通常攻撃が命中したあとに横必殺で踏み込む。強ゲージを20消費する。');
  if(role==='rush'){
   row('疾風三連・二段','横必殺→必殺',{start:4,end:26,dmg:4,angle:-.2,flight:'arc'});
   for(const [title,input,angle,flight] of [['天','↑',-1.43,'lift'],['風','中立',-.29,'drive'],['地','↓',1.28,'spike']])
    row('疾風三連・'+title,'三段目・'+input+'＋必殺',{start:4,end:33,dmg:9,angle,flight});
  }
  if(role==='martial'||role==='flameform'){
   heading(role==='flameform'?'秘伝 ／ 右向き・斜め省略可':'コマンド技 ／ 右向き');
   special('neutral',{},'↓↘→＋必殺','orb');
   special('neutral',{},'←↙↓↘→＋必殺','ember');
   special('up',{},'→↓↘＋必殺','rise');
   if(role==='flameform'){
    special('neutral',{},'↓→↓→＋必殺','double');
    row('双焔陣・龍門','覚醒中 ↓→↓→＋必殺',dragonGate(move(p,'special','neutral',1,'double')))
   }
   for(const cmd of role==='martial'?['electric']:['electric','heel']){
    const a=move(p,'attack','side',1,cmd);
    row(a.label,cmd==='electric'?'→↓↘＋弱':'↓↙＋弱 ／ ↓←＋弱',a,cmd==='heel'?'下を入れた瞬間の向きが基準。斜め後ろで止めて、指を離してから弱でも出せる。':'')
   }
  }
  heading(prefix+'つかみ・投げ');
  const hand=move(p,'grab','side',1);
  if(hand.wire)row(hand.label,'地上ワイヤーつかみ',hand,'離れた相手を引き寄せる。弱で追撃、方向入力で投げる。空振りの隙に注意。');
  else row(grab[0],'つかみ',hand);
  if(GRAPPLE_BOOK[role]){
   const sky=move({...p,ground:false},'grab','side',1);
   const aim={forward:'前方へ飛ばす',back:'背後へ投げる',up:'上空へ放る',down:'下へ叩き落とす'}[sky.finish.dir];
   row(sky.label,'空中つかみ',sky,(sky.wire?'ワイヤーで引き寄せる。':'正面の相手を捕まえる。')+
    '方向入力なしで'+aim+'。つかんだ直後に上下左右で投げ分ける。着地か崖つかまりまで1回。');
   if(sky.wire)row('ワイヤー復帰','崖の外で内側へ＋つかみ',{},'相手に当たらなければ、近くの崖に引っ掛けて戻る。下入力で崖つかまりを見送れる。空中つかみと回数を共有。')
  }
  if(role==='grappler'){
   heading('金剛返し ／ 横必殺でつかんだ後');
   row('金剛返し','追加入力なし',move(p,'special','side',1).finish, '頭上を通して背後に投げる。投げ分けはつかみ成立後、地上24フレーム・空中20フレームまで。');
   for(const [dir,entry] of Object.entries(kongArts)){
    const art=kongRelease(dir,1);
    row(art.label,entry[9]+'＋必殺を押し直す',{...art,start:art.frames,end:art.frames+art.lag},
     entry[10]+' 横必殺でつかんだ後、方向＋必殺か方向＋つかみ。指を離して0.2秒以内も可。空中でも使用可。HPボスには通常の金剛返しが直接命中。')
   }
   heading('通常のつかみ・投げ')
  }
  const t=role==='grappler';
  row(grab[1],'つかみ中に弱',{dmg:(t?2.4:1.8)*p.f.power});
  ['forward','back','up','down'].forEach((dir,j)=>{
   const a=groundThrow(p,dir);
   const tips={
    send:'斜めに投げて距離を取り、着地を狙う。',sweep:'低く飛ばす。崖を背負わせて復帰を狙おう。',
    pitch:'前方へ速く飛ばす。崖際ほど有利。',cannon:'崖を正面にして狙う撃墜投げ。外へ低く飛ばす。',
    loft:'斜め上に放り、着地先を追いかける。',toss:'斜めに飛ばして間合いを取る。',wheel:'背中側の崖に向けて大きく放り出す。',
    reverse:'崖を背負ってつかめば高％で撃墜を狙える。',suplex:'低％から強く飛ばす。背中側の崖が近ければ撃墜のチャンス。',
    echo:'低％では短く、高％で急激に伸びる撃墜投げ。崖を背負えば早くから狙える。',
    orbit:'頭上を回して背後に飛ばす。高％なら斜め上へ撃墜できる。',
    high:'高く打ち上げて着地を待つ。',column:'真上に飛ばす撃墜投げ。高い足場で狙おう。',star:'高％で上方向に強く伸びる。中央でも撃墜を狙える。',
    chase:'隙が短い。投げたらすぐジャンプして空上で追う。',fan:'斜め上へ浮かせ、空前で着地を狙う。',
    bounce:'地面で跳ねた相手に空中攻撃を狙う。',crush:'大ダメージの叩きつけ。崖の外ならそのまま下に落とす。',
    bury:'短く浮かせて着地に攻撃を重ねる。',trip:'足元を払い、低い軌道で崖へ追い出す。',float:'斜め上に浮かせる。前に跳んで追撃を狙おう。'
   };
   const tip=a.link?'コンボ始動。低〜中％で下投げ → 上弱（↑＋弱）。高％では遠くへ飛ぶ。':tips[a.art];
   const bonus=a.note?'音符が1つ増える。横必殺で使おう。':a.drain?'自分のダメージを7％回復。':a.mine?'鉱晶を1つ採掘する。':a.windUp?'歯車が1回巻き上がる。':'';
   row(grab[j+2],a.label,a,tip+bonus+' 投げた後の隙は'+a.lag+'F。')
  });
  if(role==='dual')row('拘束突き','B人形・つかみ',move(p.twin,'grab','side',1));
 }
 const spec=crestBook[i];
 if(spec){
  const [wake,goal,name,starter,key,shape,sprite,n,dmg,k,angle,start,tip]=spec;
  heading('覚醒派生 ／ '+wake);
  const boss=[2,4,7,17,23,28,29,47].includes(i)?' HPボスには弱→横必殺の命中でも覚醒し、弱でも派生可能。':'';
  const aid=crestAid[i];
  row(wake,'覚醒条件',{},goal+'。'+(aid?.seconds??8)+'秒間だけ派生可能。'+(base.regalia?'専用ボタンと選択制。':'使用・時間切れ後は4秒間再覚醒不可。')+boss);
  if(aid){
   const traits=[];
   if(aid.run>1)traits.push('走りと空中移動の速度・加速＋'+Math.round((aid.run-1)*100)+'％');
   if(aid.jump>1)traits.push('ジャンプ初速＋'+Math.round((aid.jump-1)*100)+'％');
   if(aid.safe)traits.push('派生受付前の最初の'+aid.move+'は出始め'+aid.safe+'フレーム無敵。空振りでも消費');
   if(aid.blink)traits.push('地上で前方の敵が遠いとき、派生受付前の蔓引きで一度だけ敵の手前に転移。壁越し・空中の敵は対象外');
   row(aid.title,'覚醒中',{},traits.join('。')+'。')
  }
  const route=i===0?'二段命中後 ↓＋弱 ／ 後ろ＋弱':(i===4?'金剛返し・投げ分け':starter)+'命中 → '+key.replace('必','＋必殺').replace('弱','＋弱');
  row(name,route,{dmg,k,angle,start,end:start+(n-1)*(shape==='pulse'?10:shape==='quake'?8:shape==='rush'?4:6)+4+(n===1?27:19)},
   (i===0?'二段目の向きが基準。下か後ろに弾き、指を離してから0.4秒以内に弱でも可。':'')+tip+'。'+n+'段合計の基本威力。命中後1.5秒以内、左向きは左右反転。'+(i===8?'魔力10消費。':'')+'外しても覚醒終了。')
 }
 return rows
}

function filterGuide(rows,notes){
 const search=$('artSearch'),group=$('artGroup');
 search.value='';group.value='';
 const norm=v=>v.normalize('NFKC').toLowerCase().replace(/\s/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 const sections=[],panel=$('artNotes'),table=$('moveTable'),data=$('artDataTab'),tips=$('artTipsTab');
 let reading=false;
 for(const [index,html] of rows.entries()){
  const text=html.replace(/<[^>]*>/g,' ');
  if(html.includes('class="moveGroup"'))sections.push({html,text,items:[]});
  else{
   const note=notes[index];
   const key=norm(html.split('</small>')[0].replace(/<[^>]*>/g,'')+(note?note.route+note.text:''));
   sections.at(-1).items.push({html,key,note});
  }
 }
 function refresh(){
  const query=norm(search.value),out=[],cards=[];let count=0,explained=0;
  data.setAttribute('aria-pressed',String(!reading));tips.setAttribute('aria-pressed',String(reading));
  panel.hidden=!reading;table.hidden=reading;
  for(const section of sections){
   if(group.value&&!section.text.includes(group.value))continue;
   const hits=section.items.filter(a=>a.key.includes(query)||norm(section.text).includes(query));
   if(hits.length){out.push(section.html,...hits.map(a=>a.html));count+=hits.length}
   const info=hits.map(item=>item.note).filter(Boolean);
   explained+=info.length;
   if(info.length)cards.push('<h4>'+section.text.trim()+'</h4>'+info.map(n=>
    '<article><b>'+n.title+'</b><small>'+n.input+'</small>'+
    (n.route?'<div>'+n.route+'</div>':'')+'<p>'+n.text+'</p></article>').join(''));

  }
  if(reading){
   panel.innerHTML=cards.join('')||'<p>この条件の解説はありません。技データで数値を確認できます。</p>';
   count=explained;
  }else table.querySelector('tbody').innerHTML=out.join('');
  $('artCount').textContent=count?count+'件':'該当なし';
 }
 const guide=$('moveGuide');
 guide.ontoggle=()=>{if(guide.open)guide.scrollIntoView?.({block:'start'})};
 tips.hidden=!notes.some(Boolean);
 data.onclick=()=>{reading=false;refresh()};
 tips.onclick=()=>{reading=true;refresh()};
 table.hidden=false;panel.hidden=true;panel.innerHTML='';
 data.setAttribute('aria-pressed','true');tips.setAttribute('aria-pressed','false');
 search.oninput=group.onchange=refresh;
 $('artClear').onclick=()=>{group.value=search.value='';refresh()};
 $('artCount').textContent=sections.reduce((n,g)=>n+g.items.length,0)+'件';
}
export function namedMoves(html,rename=new Map()){
 const names=Object.fromEntries(Object.entries(book).map(([key,line])=>{
  const groups=line.split('|').map(g=>g.split(' ').map(n=>n.replaceAll('_',' ')));
  if(groups.map(g=>g.length).slice(1).join()!=='4,5,3,6')throw Error('Invalid move list '+key);
  return [rename.get(key)||key,groups]
 }));
 const start=html.indexOf('function renderMoveGuide(i){'),end=html.indexOf('const posture=crouchKind(FIGHTERS[i]);',start);
 if(start<0||end<0)throw Error('Missing Goro move guide');
 return practiceList((html.slice(0,start)+'const goroArts='+JSON.stringify(names)+';\n'+filterGuide.toString()+'\n'+guideRows.toString()+'\nfunction renderMoveGuide(i){const notes=[],rows=guideRows(i,goroArts,notes);\n'+html.slice(end))
 .replace('<div id="moveTable">',`<div id="artViews" role="group" aria-label="技の表示"><button type="button" id="artDataTab" aria-controls="moveTable">技データ</button><button type="button" id="artTipsTab" aria-controls="artNotes">特徴・使い方</button></div><div id="artFilters"><input id="artSearch" type="search" placeholder="技名・操作・形態" aria-label="技を検索"><select id="artGroup" aria-label="技の種類"><option value="">すべて</option><option>弱</option><option>地上攻撃</option><option>空中攻撃</option><option>強打</option><option>必殺技</option><option>コマンド技</option><option>つかみ・投げ</option></select><button type="button" id="artClear">解除</button><output id="artCount"></output></div><div id="artNotes" hidden></div><div id="moveTable">`)
 .replace("rows.join('')+'</tbody></table>';","rows.join('')+'</tbody></table>';filterGuide(rows,notes);")
 .replace('<th>技</th><th>発生','<th>技名 ／ 操作</th><th>発生')
 .replace('</head>',`<style>
 #artViews{display:flex;gap:4px;margin-top:10px}
 #artViews button{flex:1;padding:9px 3px;background:#141b24;color:#deceb1;border:1px solid #77664b;border-radius:3px;font:600 13px system-ui}
 #artViews button[aria-pressed=true]{background:#e3c88e;color:#161820}
 #artViews button[hidden],#artNotes[hidden],#moveTable[hidden]{display:none!important}
 #artNotes h4{margin:10px 0 0;padding:5px 8px;background:#28262a;color:#dfc98f;font-size:12px}
 #artNotes article{padding:12px 8px;border-bottom:1px solid #85704666}
 #artNotes b{font:600 16px Georgia,"Yu Mincho",serif;color:#ffe4a3}
 #artNotes small{display:block;font:12px system-ui;color:#bcc5d0;margin:4px 0}
 #artNotes article div{font-size:13px;color:#e9d2a2;margin-top:8px}
 #artNotes p{font:14px/1.75 system-ui;color:#e6e8ed;margin:6px 0 0;text-align:left}
 #artFilters{display:grid;grid-template-columns:minmax(0,1fr) minmax(0, .8fr) auto;gap:6px;align-items:center;margin:8px 0}
 #artFilters>*{min-width:0;padding:7px 5px;font-size:13px}
 #artFilters input{font-size:16px;background:#10151d;color:#fff;border:1px solid #766447;border-radius:5px}
 #artFilters output{grid-column:1/-1;padding:0;color:#e6cd94}
 #moveTable .artName{display:block;color:#ffe4a3;font:600 14px/1.4 Georgia,"Yu Mincho",serif;overflow-wrap:anywhere}
 #moveTable td small{display:block;font-size:11px;color:#bbc4d1;line-height:1.4}
 #moveTable td:first-child{white-space:normal;min-width:88px;max-width:15em;padding-block:7px}
 #moveTable .moveGroup th{text-align:left;color:#e6cd94;background:#242328;padding:7px;letter-spacing:.06em}
 #moveTable thead th,#moveTable td:not(:first-child){white-space:nowrap}
 @media(max-width:480px){#arenaFighterDialog #moveTable table{min-width:0}#moveTable td,#moveTable th{padding-inline:2px;font-size:10.5px}}
 </style></head>`));
}
