import {bookButton,bookDialog,bookStyle} from './thread-book.mjs';
// Stage names are stable across the three editions. Fighter names are translated
// only after these personal memories have been checked against the story slots.
export const places={
 'CITADEL ROOF':['王都の屋根道','検問が始まると、伝令たちは瓦を三度鳴らして、門の向こうの家族に無事を知らせた。'],
 'ASHEN COURT':['灰の中庭','村々から奪った火を運ぶ荷車が、今も同じ轍を深く刻んでいる。'],
 'MOON SANCTUM':['月映しの森','月が砕けたあとも、水や硝子には昔の空が映る。旅人は水面の星を頼りに森を抜ける。'],
 'IRON DUNES':['鉄砂の荒野','日時計の影が止まった日、砂漠の揚水機も一斉に止まった。歯の欠けた大輪が、今は隊商の目印だ。'],
 'FROST CAUSEWAY':['凍河の渡し','棺を運ぶ者だけが渡れる橋。欄干には、薬を待つ村の名がいくつも彫られている。'],
 'VIOLET VAULT':['紫紺の天球庫','空から消えた星の位置に、子供たちが一つずつ名札を結んだ。'],
 '灰の断崖':['熔炉への道','谷底の炉から届く槌の音が、六つで途切れる。かつては七つ響いたという。'],
 '鐘楼の門':['王都の城門','双塔の鐘が鳴りやむと、門は内側から封じられた。戸口には小さな手袋が片方だけ残った。'],
 '星渡りの城塞':['天球庫の外廊','かつて船乗りが星を読んだ回廊。空船の帰る方角を、今は小さなオルゴールが知らせる。'],
 '霜の大峡谷':['冬の街道','徴収隊が去ったあと、山小屋へ続く雪道に、小さな足跡と大きな足跡が一列に並んだ。'],
 '紫紺の大聖堂':['祈りの回廊','歌い手たちが声を奪われたあとも、空いた席には毎晩、楽譜が一枚ずつ置かれる。'],
 '日蝕の闘技場':['王城の外苑','王の御前試合が途絶えた石の舞台。観客の消えた席から、今も手拍子だけが返ってくる。'],
 '月影の桜':['宵市の社','灯の消えた市から、社へと続く花びらの道。枝の間には、月が砕ける前の空が残る。'],
 '湾岸スカイライン':['赤い糸に映る未来','王国の港町が、いつか辿り着くかもしれない街。日蝕の影が海を渡ると、橋は裂け、塔の先は落ちる寸前で止まった。'],
 'ネオン環状線':['赤い糸に映る未来','人々が夜空に築いた光の輪は、太陽の代わりになるはずだった。輪が砕けた今も、途切れた軌道に発車の合図が灯る。']
};

// The seventh trial is a memory of a place. Use its image and score but keep
// the fixed boss floor and collision coordinates.
export const paths={
 '疾風':['鐘楼の門','北門の検問所','扉の下から、封書の切れ端がのぞいている。'],
 '火乃':['ASHEN COURT','熔炉の灰溜まり','冷えた灰の下で、杖の先と同じ色の火が揺れた。'],
 '玄武':['鐘楼の門','東門の詰所','盾を打つ合図は、かつて同じ門を守った仲間のものだ。'],
 '晶':['MOON SANCTUM','湖畔の墓地','誰かが母の墓から、氷の花を抜き取った。'],
 '金剛':['鐘楼の門','塔の地下獄','七人の名を刻んだ壁の奥で、新たな囚人が助けを求めている。'],
 '浮月':['紫紺の大聖堂','逆月の礼拝堂','天井に浮かぶ寝台の列を、妹と描いた星図が照らす。'],
 '獣牙':['MOON SANCTUM','幼獣の森','足跡は一頭分。喉の奥で、相棒が唸った。'],
 '光莉':['VIOLET VAULT','灯器院','冷たい器が並ぶ棚に、母の手の温もりが残っている。'],
 '紫苑':['VIOLET VAULT','王都の禁書庫','白紙の頁に、教え子の筆圧だけが残っていた。'],
 '蒼羽':['FROST CAUSEWAY','凍河の関所','兄の足跡が途切れた先で、薬箱の留め金が光った。'],
 '灯狐':['月影の桜','宵市の参道','並んだ二つの灯が、行く手の闇を指した。'],
 '三雲':['鐘楼の門','使節の門','謁見を許す印が三つ。護符の奥で二人が息を呑んだ。'],
 '飛燕':['CITADEL ROOF','七鈴の塔','屋根を蹴るたびに、六つの鈴が追いかけてくる。'],
 '響':['紫紺の大聖堂','聖歌隊席','二人分の譜面が、誰もいない席でめくれた。'],
 '烈拳':['日蝕の闘技場','師弟の稽古場','師の構えは、初めて拳を教わった日のままだ。'],
 '風凪':['星渡りの城塞','空船の繋留塔','係留索が張った。雲の底から、聞き慣れた号令が届く。'],
 '影丸':['灰の断崖','処刑場の裏道','煤の匂いの下に、ずっと待っていた人の匂いがした。'],
 '紅蓮':['ASHEN COURT','徴税所跡','焼け残った帳簿を開く。最初の署名は自分のものだった。'],
 '双葉':['月影の桜','宵市の人形工房','作業台の上には、王へ送る箱が一つだけ置かれている。'],
 '焔':['灰の断崖','獄壁の火口','格子の奥から、小さな手が火を起こす印を結んだ。'],
 '遺月':['MOON SANCTUM','月片の市','値札の裏に、祖母の字が透けて見えた。'],
 '月刃':['灰の断崖','七人の鍛冶場','六つの槌が鳴りやんだ。最後の一音を打つ時だ。'],
 '轟':['霜の大峡谷','国境の砦','吹き口に残る三つの傷を、指でひとつずつ確かめた。'],
 '誓':['鐘楼の門','請願の窓口','封の切られていない願いが、床から天井まで積まれていた。'],
 '鉱太':['IRON DUNES','暦層の坑口','父のつるはしを当てると、壁の奥から三度、音が返った。'],
 '夜鈴':['CITADEL ROOF','焼けた屋根裏','足音を忍ばせてきた猫が、ここで初めて鈴を鳴らした。'],
 '羽音':['CITADEL ROOF','鳥籠の広場','広場を埋め尽くす鳥籠から、声がひとつも聞こえない。'],
 '虎珀':['MOON SANCTUM','焼けた巣穴','焦げた木の幹を、小さな爪が引っかいていた。'],
 '熊守':['霜の大峡谷','雪の山小屋','残った子に毛布をかけ、空の椀を抱いて戸を出た。'],
 '長鼻':['MOON SANCTUM','薬草の丘','毒に覆われた土の底から、あの子の薬草がかすかに香った。'],
 '眠樹':['MOON SANCTUM','最後の古木','友の墓を抱く根に、斧の刃が触れた。'],
 '疾鼬':['IRON DUNES','風狩りの荒野','弟の編んだ腕輪が、風の向きとは逆に引かれた。'],
 '小麦':['CITADEL ROOF','城下の穀倉','閉まった扉の向こうで、一粒の麦が跳ねた。'],
 '歯車':['IRON DUNES','砂に沈む修理場','古い作業台に、命令を待つ人形たちが並んでいた。'],
 '翠助':['MOON SANCTUM','村外れの川岸','川風が布の勲章を揺らした。向こう岸で、少年が手を振っている。'],
 '燐':['ASHEN COURT','魔界の門','火を分けた小さな手が、門の隙間から伸びた。'],
 'エルディアス':['鐘楼の門','近衛の詰める城門','磨き上げた銀の盾に、二人でつけた傷が見えた。'],
 'エルディアス・獣':['MOON SANCTUM','鎖の森','猟師の腰で鈴が鳴る。三つの顔が同時に振り向いた。'],
 'エルディアス・異形':['星渡りの城塞','欠月の星見台','巫女の掌の中で、最後の星がまたたいた。'],
 'アウレリア':['月影の桜','赤糸の仕立場','銀の鋏の刃の間に、母と娘が笑った朝が見えた。'],
 'アウレリア・白鶴':['FROST CAUSEWAY','氷の湖岸','群れの先頭を、黒い矢が追っている。'],
 'アウレリア・六翼':['鐘楼の門','止まった時計塔','老匠の指先が、動かない時計の竜頭に触れた。'],
 "蒼嵐":["日蝕の闘技場","東の入場門","青い外套の裾には、逃げた子が握った小さな手の跡があった。"],
 "ヴァルガ":["日蝕の闘技場","西の地下牢","天井の割れ目から、槍を叩く懐かしい剣の音がした。"],
 "リュシアン":["月影の桜","盲目の辻","二つの足跡が、一本の桜の下で途切れていた。"],
 "鴉葬":["鐘楼の門","名簿の渡し場","友の名を消した黒い羽根が、川面を逆向きに流れていく。"],
 "レオナ":["霜の大峡谷","吹きさらしの尾根","白い稜線に一本だけ赤い糸が引っかかっていた。"],
 "グレン":["FROST CAUSEWAY","殿の渡り板","氷に刻まれた五人目の足跡だけが、川の中から始まっている。"],
 "シルヴァ":["MOON SANCTUM","反射の小径","弦を弾くと木々の間で一つだけ遅れて音が返ってきた。"],
 "ミレイア":["星渡りの城塞","逆さの灯台","雲の底に灯台が二つ。どちらにも番人の影はない。"]
};

function prepareWorld(places,paths){
 const regions=STAGES.map((stage,i)=>{
  const [label,text]=places[stage.name]||[stage.name,''];
  const realm=stage.realmId??stage.base??i;
  const art=realm>=9?'/skies/cities.webp':realm===8?'/skies/sakura.webp':'/arena/realm-'+(realm>>2)+'.webp';
  const position=realm>=9?'center '+(realm===9?'top':'bottom'):realm===8?'center':(realm%2?'right':'left')+' '+(realm&2?'bottom':'top');
  return {label,text,realm,art,position,scale:realm>=8?'100%':'200%'}
 });
 const journeys=paths.map(([key,place,memory])=>{
  const stage=STAGES.findIndex(s=>s.name===key);
  if(stage<0)throw Error('Unknown story location: '+key);
  return {stage,place,memory,region:regions[stage]}
 });
 function showStage(id,stage){
  const panel=$(id+'Tale'),region=regions[stage];
  if(!panel)return;
  panel.hidden=!region?.text;
  if(!region?.text)return;
  $(id+'Title').textContent=region.label;
  $(id+'Story').textContent=region.text;
  const tile=$(id+'Tile');
  tile.dataset.realm=String(region.realm);tile.style.backgroundImage='url("'+region.art+'")';
  tile.style.backgroundPosition=region.position;
  tile.style.backgroundSize=region.scale+' auto'
 }
 return {regions,journeys,showStage}
}

const style=`
.night-place{min-width:0;max-width:100%;overflow-wrap:anywhere;color:#d7dce6;font:13px/1.75 system-ui}
.night-place summary{cursor:pointer;color:#ebcf98;font-weight:700;padding:9px 0}
.night-place p{margin:0 0 10px;font-size:13px;line-height:1.8}
.night-place{margin:8px 0 12px;border-block:1px solid #d6b77942}
.night-place[hidden]{display:none}
.night-place summary{display:flex;align-items:center;gap:10px;list-style:none}
.night-place summary::-webkit-details-marker{display:none}
.night-place summary:after{content:'＋';margin-left:auto}
.night-place[open] summary:after{content:'−'}
.night-place i{flex:0 0 min(30%,92px);aspect-ratio:16/9;border-radius:3px;box-shadow:inset 0 0 0 1px #ffe2ac55}
.night-place i[data-realm="3"]{position:relative}
.night-place i[data-realm="3"]:after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 38% 34%,#191223 8%,#ffe3a7 9%,#df77285e 12%,#180d2466 35%)}
.night-place small{display:block;color:#b2bccb;font:11px/1.6 system-ui}
#arenaLorePlace{margin:0 0 6px;color:#ddba80;font-size:12px;line-height:1.5}
`;
export function addChronicle(html,names){
 const journeys=names.map(name=>{
  if(!paths[name]||!places[paths[name][0]])throw Error('Story location missing for '+name);
  return paths[name]
 });
 for(const id of ['stageDescription','onlineStageDescription']){
  const marker='<span id="'+id+'"></span></div>';
  if(!html.includes(marker))throw Error('Missing stage preview '+id);
  html=html.replace(marker,marker+`<details class="night-place" id="${id}Tale" hidden><summary><i id="${id}Tile" aria-hidden="true"></i><span><small>戦場の記憶</small><b id="${id}Title"></b></span></summary><p id="${id}Story"></p></details>`)
 }
 return html.replace('const arenaLore=',()=> 'const nightWorld=('+prepareWorld+')('+JSON.stringify(places)+','+JSON.stringify(journeys)+');\nconst arenaLore=')
  .replace('cv.dataset.stage=id;', 'cv.dataset.stage=id;nightWorld.showStage(labelId,stage);')
  .replace('<p id="arenaLoreText">','<p id="arenaLorePlace"></p><p id="arenaLoreText">')
  .replace("$('arenaLoreText').textContent=record[1];","$('arenaLoreText').textContent=record[1];const path=nightWorld.journeys[i];$('arenaLorePlace').textContent=path.region.label+'　／　'+path.place;")
  .replace('<h3 id="expRouteName">',bookButton+'<h3 id="expRouteName">')
  .replace('<dialog id="arenaFighterDialog"',bookDialog+'<dialog id="arenaFighterDialog"')
  .replace('各戦の開始時と王の変身時','各戦の開始時と決戦の形態変化時')
  .replace('最大4人で王骸のHPを削れ。','第七の鐘に宿った王の残像が、赤い糸から姿を現す。最大4人で王骸のHPを削れ。')
  .replace('</head>','<style>'+style+bookStyle+'</style></head>')
}
