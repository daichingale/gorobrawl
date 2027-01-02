import {installCrests} from './crest.mjs';
import {installTravellerArts} from './traveller-arts.mjs';
import {drawTraveller} from "./banner-art.mjs";
import {installThrows} from './throws.mjs';
import {installGrapples} from './grapples.mjs';
import {installRecoveries} from './recoveries.mjs';
import {installRoyalCombat} from './royal-combat.mjs';
import {installLinks} from './air-links.mjs';
import {installDefense} from './arena-defense.mjs';
import {installLifts} from './arena-lifts.mjs';
import {landscapes} from './arena-landscapes.mjs';
import {installCrouch} from './arena-crouch.mjs';
import {installJabs} from './arena-jabs.mjs';
import {arenaAir} from "./arena-air.mjs";
import {partyEngine} from "./arena-party.mjs";
import {resources} from "./arena-resources.mjs";
import {specials} from './arena-specials.mjs';
// Append-only Arena roster. The first 25 IDs remain stable for saves and rooms.
// The same transform feeds the browser and the authoritative online engine.
const b=(label,start,active,end,r,dmg,k,extra={})=>({label,start,active,end,r,dmg,k,projectile:false,growth:.075,angle:-.45,flight:'arc',...extra});
const shot=(label,start,end,speed,dmg,k,extra={})=>b(label,start,1,end,0,dmg,k,{projectile:true,boltSpeed:speed,boltLife:65,boltRadius:9,...extra});
const up=(label,r,dmg,k,lift,drift,extra={})=>b(label,5,10,33,r,dmg,k,{recoverMode:'arc',lift,drift,angle:-1.4,...extra});
const down=(label,action,start=8,end=30)=>b(label,start,1,end,0,0,0,{action});
const counter=(label,start=6,active=12,end=38)=>b(label,start,active,end,0,0,0,{counter:true});
const list=[
 // [name, role, type, description, colors, base, statistic overrides, normal tuning, four specials]
 ['夜鈴','cat','猫・暗殺機動','素早い爪の連撃と横必殺の飛びかかり。下必殺は身を隠し、一瞬だけ無敵になる（再使用2.5秒）。軽量で短いリーチ。','#bfd3df','#4d596f',0,{size:.80,speed:7.2,acc:1.04,air:6.6,weight:.73,reach:.88,airJumps:3},[-1,.88,.90,.91],[b('鈴爪乱舞',4,12,23,30,2.5,2.8,{repeatEvery:4,growth:.03,specialStyle:'spin'}),b('月影飛び',6,10,27,33,8.3,6.3,{spinDash:true,spinSpeed:10.7}),up('屋根駆け',30,6.5,5.6,.92,6.1),down('夜陰隠れ','shadow',5,32)]],
 ['羽音','parrot','オウム・雷と反射','声の反響弾と帰還する羽根。空中ジャンプ6回、下必殺で滑空（一着地一度）。軽く空中戦を得意とする。','#80cdbb','#356a68',9,{size:.82,speed:5.15,air:7.0,gravity:.35,weight:.74,airJumps:6,airJump:5.7},[1,.97,.91,.95],[shot('反響の声',9,25,10,6.8,5,{boltStyle:'ray',boltRadius:8}),shot('帰り羽',11,30,10,6,5.3,{boltStyle:'return',boltLife:82}),up('羽ばたき',32,6.2,5.2,.77,5.5),down('風渡り','glide',4,20)]],
 ['虎珀','tiger','虎・突進強撃','長い爪と高い突進力。咆哮で周囲を払い、横必殺で一直線に突進。下必殺は飛び上がりから強襲。動き出しと後隙は大きい。','#e8b878','#925431',2,{size:1.10,speed:5.75,acc:.76,air:5.0,weight:1.12,reach:1.15,airJumps:2,gravity:.57,fall:17},[-1,.94,.97,.97],[b('暁の咆哮',18,9,43,63,13,9.4,{specialStyle:'fist'}),b('猛虎駆け',10,13,37,44,13.5,8.9,{spinDash:true,spinSpeed:10.8}),up('牙突き上げ',40,10,7.5,.92,3.4),b('虎落とし',10,19,45,47,12,8.9,{dropSlam:true,angle:1.25})]],
 ['熊守','bear','クマ・鉄壁怪力','重く吹っ飛びにくい。長い溜めの爪撃と横必殺の地上突進つかみ。下必殺で強打ゲージを溜める。空中移動と復帰は弱い。','#c8a27f','#604a42',2,{size:1.22,speed:4.0,acc:.52,air:3.7,weight:1.36,reach:1.14,airJumps:1,gravity:.67,fall:20,recover:13.8},[3,1.07,1.03,1.03],[b('巨掌',24,7,52,62,19,11.1,{specialStyle:'fist'}),b('抱き締め',12,8,42,35,9,7,{dash:8,groundGrab:true}),up('山越え',45,9,7,.89,2.6),b('守りの誓い',12,34,63,0,0,0,{action:'limit'})]],
 ['長鼻','anteater','アリクイ・長舌制圧','舌の長い間合いを生かす中距離型。横必殺は伸びる舌の先で攻撃。下必殺は地面から飛び出す舌弾。近距離の小技は遅い。','#b6bdb0','#454b49',8,{size:1.01,speed:4.55,acc:.62,air:4.65,reach:1.25,weight:.98,airJumps:2},[1,.91,1.13,.89],[b('長舌払い',13,7,34,33,9,6.2,{reachOffset:47,tip:true}),b('舌の槍',16,5,41,28,11,7.8,{reachOffset:91,tip:true}),up('木登り跳ね',36,7,6.1,.98,4),shot('地走りの舌',15,38,7,8,5.5,{boltStyle:'fieldSeed',boltVy:3,boltGravity:.15})]],
 ['眠樹','sloth','ナマケモノ・待ち伏せ','足は極めて遅いが、長い腕と重い一撃。横必殺で敵を引き寄せ、上必殺で崖へ蔓を伸ばす。下必殺は眠って回復。','#bdb5a4','#675c50',4,{size:1.02,speed:3.25,acc:.39,air:4.15,gravity:.36,fall:11.5,weight:1.12,reach:1.22,airJumps:3,airJump:6.8},[3,1.11,1.13,1.03],[b('まどろみの掌',20,10,47,52,15,9.6,{specialStyle:'fist'}),b('梢の振り子',15,9,40,36,12,8.1,{reachOffset:55}),up('枝渡り',38,8,6.4,.59,4,{recoverMode:'float',active:17,end:40}),counter('静かな拒絶',8,18,48)]],
 ['疾鼬','weasel','イタチ・風刃連撃','低い姿勢と素早い旋回。横必殺は長く続く回転斬り、通常必殺は風刃、下必殺は一瞬のすり抜け（再使用2.5秒）。','#d4b58e','#876c4c',0,{size:.78,speed:7.65,acc:1.10,air:6.4,weight:.70,reach:.86,airJumps:2},[-1,.81,.91,.88],[shot('鎌風',7,23,13,5.5,4.5,{boltStyle:'disc',boltRadius:7,boltLife:39}),b('旋風走り',5,17,34,31,2.8,2.5,{spinDash:true,spinSpeed:12.1,repeatEvery:6,growth:.023,specialStyle:'spin'}),up('風跳び',31,6,5.5,1.0,5.8),down('風隠れ','shadow',6,34)]],
 ['小麦','mouse','ネズミ・感電連鎖','小さな身体で軽快。下必殺で感応罠を置き、横必殺で起爆。通常必殺は小さな木の実爆弾。吹っ飛ばされやすい。','#d6c1ad','#725d61',3,{size:.69,speed:6.15,acc:.90,air:6.05,weight:.64,reach:.82,airJumps:3,airJump:8.4},[-2,.81,.84,.84],[shot('木の実弾',8,27,6.5,7,5.1,{boltStyle:'bomb',boltVy:-4.4,boltGravity:.22,boltLife:63}),down('仕掛け起爆','detonate',8,25),up('壁蹴り',28,5,4.8,1.08,5.4),down('小さな仕掛け','placeTrap',9,27)]],
 ['歯車','automaton','からくり人形・機構制圧','自ら巻いたゼンマイで戦う。通常必殺の歯車は帰還し、横必殺は高速回転。下必殺で3回巻くと全開。横必殺後に下必殺で巻き戻せる。','#c7b088','#726049',7,{size:1.02,speed:4.75,acc:.63,air:4.65,weight:1.13,gravity:.48,airJumps:2},[1,1.04,1,.98],[shot('帰還歯車',11,32,8,8.4,6.1,{boltStyle:'return',boltRadius:12,boltLife:85}),b('機関回転',10,16,41,39,3.6,3.2,{repeatEvery:6,spinDash:true,spinSpeed:8.2,specialStyle:'spin',growth:.032}),up('ばね跳躍',36,8,7,1.07,3.5,{recoverMode:'rocket'}),b('ゼンマイ巻き',13,34,65,0,0,0,{action:'limit'})]],
 ['翠助','goblin','ゴブリン・時限爆弾','廃材の棍棒と跳ねる手製爆弾。横必殺で棍棒を振り、下必殺の受け流しで反撃。標準的な性能で扱いやすい。','#9ac78b','#49664c',4,{size:.88,speed:5.5,acc:.75,air:5.1,weight:.92,reach:1.04,airJumps:2},[0,.91,1.03,.95],[shot('廃材爆弾',10,31,6,9,6.3,{boltStyle:'bomb',boltVy:-5,boltGravity:.22,boltLife:75}),b('勇気の棍棒',10,7,32,43,10,7.5,{reachOffset:12,specialStyle:'blade'}),up('荷袋跳ね',34,7.2,6.2,1.0,4.7),counter('仲間を庇う構え',6,13,39)]],
 ['燐','demon','レッサーデーモン・魔火','小さな翼と火炎弾。横必殺は地を這う火、上必殺は翼による上昇。下必殺は空から炎をまとい急降下する。軽めの攻撃型。','#df9791','#743d4e',13,{size:.92,speed:5.8,acc:.82,air:6.15,weight:.85,reach:1.05,airJumps:4,airJump:6.7},[0,1.05,1,1.02],[shot('燐火',11,30,8,8,5.8,{boltStyle:'ember',boltVy:-2,boltGravity:.10,boltLife:82}),shot('地獄の小火',13,36,7.3,10,7.2,{boltStyle:'fieldSeed',boltVy:2.3,boltGravity:.15,boltLife:60}),up('黒翼昇火',36,9,7.4,.87,5.2,{recoverMode:'flare'}),b('火の抱擁',11,15,41,43,12,8.5,{dropSlam:true,angle:1.22,specialStyle:'fist'})]],
 ['エルディアス','crown','永夜王・人型','弱長押しで五連斬。命中中は必殺か強打で追撃できる。下必殺は短押しで反撃、長押しで属性剣を選択。方向を入れて離すと装備、ガードで取消。近接ジャストガードで敵を時封。王命中かゲージ最大で強打が「天断・日蝕剣」に変わる。','#ffdb88','#744226',0,{regalia:1,style:'balanced',size:1,speed:5.65,acc:.81,air:5.3,weight:1,reach:1.1,airJumps:2,recover:14.4,power:1},[1,1.03,1.07,1.01],[
  shot('月輪返し',12,33,9,7,5.2,{boltStyle:'return',wingReturn:true,moonRing:true,boltLife:72,boltRadius:13}),
  b('王の一閃',10,6,34,29,11,7.4,{reachOffset:30,dash:8.6,tip:true,specialStyle:'blade'}),
  up('天翔剣',38,9,7.1,1.02,4.9,{safe:3,specialStyle:'blade'}),counter('鏡の誓約',5,12,40)]],
 ['エルディアス・獣','trilion','ビーストモード','弱長押しで六連爪。途中から三連牙や六段の流星跳びへ。三方向の炎と背後まで届く咆哮で相手を追い込む。近接ジャストガードで相手を時封。王命中かゲージ最大で強打が「三獣・紅蓮裂」に変わる。','#ff984e','#783720',0,{regalia:2,style:'swift',size:.97,speed:6.85,acc:1.02,air:6.05,weight:.91,reach:.97,airJumps:3,airJump:7.2,recover:13.8,gravity:.54,power:.95},[0,.95,1,.96],[
  shot('三首の炎',15,40,7.8,4.4,4.6,{boltStyle:'ember',boltGravity:.025,boltLife:37,boltRadius:8,royalFan:true}),
  b('三連牙',7,15,37,36,3.4,4.9,{spinDash:true,spinSpeed:8.2,repeatEvery:5,chainLink:true,growth:.063,specialStyle:'spin'}),
  up('流星跳び',33,8,6.2,.96,6.4),b('獅子の咆哮',15,6,43,59,11.5,8.7,{radial:true,action:'roar',angle:-.63})]],
 ['エルディアス・異形','nightfall','アビスモード','弱長押しで四連撃。上必殺は敵を四段で空へ運ぶ。横必殺は溜めると攻撃を耐え、下必殺は着地で周囲を吹き飛ばす。近接ジャストガードで相手を時封。王命中かゲージ最大で全周強打「崩星・虚無天」が発動。','#c397ff','#482563',2,{regalia:3,style:'heavy',size:1.12,speed:4.15,acc:.57,air:4.2,weight:1.24,reach:1.14,airJumps:1,gravity:.55,fall:17,recover:14.7,power:1.07},[0,.97,1.01,.98],[
  b('荊の王座',15,21,55,29,10,7.2,{mound:true,angle:-1.25}),
  b('深淵の掌',13,7,45,43,12.5,8.6,{holdMax:43,reachOffset:15,specialStyle:'fist'}),
  up('蝕の衛星',40,8,6.6,.95,4.1,{recoverMode:'float',active:15,end:40}),
  b('墜星',11,24,46,43,6,5.6,{dropSlam:true,hip:true,action:'royalDive',angle:1.3,flight:'spike'})]],
 ['アウレリア','weaver','金針の織手','緋糸で相手を縫い止め、剣先を通す技の使い手。','#ffb59c','#8d3541',0,{regalia:4,aurelia:1,style:'balanced',size:.99,speed:5.93,acc:.9,air:5.55,weight:.95,reach:1.12,airJumps:2,recover:14.4,power:1},[0,1,1.05,1.01],[
  shot('緋糸の一針',8,27,13,6.2,5,{boltLife:38,boltRadius:9,needle:true}),
  b('断ち鋏',5,12,30,39,3.4,9.2,{spinDash:true,spinSpeed:8.6,repeatEvery:4,chainLink:true,royalSeries:true,upFinish:true,growth:.107}),
  up('天縫い',46,2.7,9.2,1.03,5.1,{safe:5}),counter('返し縫い',3,19,38)]],
 ['アウレリア・白鶴','crane','追憶の白鶴','風を纏う白鶴。','#74f9df','#086863',0,{regalia:5,aurelia:2,style:'swift',size:.96,speed:6.65,acc:.96,air:6.8,weight:.87,reach:1.02,airJumps:4,airJump:6.95,recover:13.7,gravity:.49,fall:14,power:.96},[0,.97,1,.98],[
  shot('風切羽',8,28,10.2,4.3,4.4,{boltLife:40,boltRadius:8,royalFan:true,plume:true}),
  b('白鶴渡り',4,12,30,39,3,8.6,{spinDash:true,spinSpeed:10.4,repeatEvery:3,chainLink:true,royalSeries:true,upFinish:true,growth:.10}),
  up('月の梭',48,3.8,8.8,.98,7.5,{safe:4,recoverMode:'spiral'}),
  b('鏡羽の舞',3,18,36,0,0,0,{ward:'reflect',action:'mirrorWing'})]],
 ['アウレリア・六翼','seraph','日蝕の六翼','日蝕の力で戦場を包む。','#ffdf8b','#503086',2,{regalia:6,aurelia:3,style:'heavy',size:1.08,speed:4.42,acc:.61,air:4.7,weight:1.17,reach:1.16,airJumps:2,airJump:6.75,gravity:.54,fall:15,recover:14.1,power:1.06},[1,1.03,1.04,1.01],[
  shot('日蝕環',12,36,8,8,5.8,{boltStyle:'return',wingReturn:true,eclipseRing:true,boltLife:76,boltRadius:15}),
  b('星紡ぎ',10,21,43,37,14,9.5,{mound:true,angle:-1.1,growth:.107}),
  up('六翼昇天',55,2.7,9.1,1,4.7,{recoverMode:'float',safe:4}),
  b('始まりの朝',12,7,42,85,13,9.1,{holdMax:40,armor:true,radial:true,solar:true,action:'sunrise',growth:.11,angle:-.98})]],
 ['蒼嵐','azure','銀翼騎士・長槍','長い槍の穂先で間合いを制する。通常必殺は溜め突き、横必殺は低い姿勢で一気に踏み込む。下必殺で飛び道具を返せる。','#79bfff','#143980',0,{banner:1,style:'swift',size:1,speed:6.2,air:5.55,weight:.99,reach:1.14,airJumps:2,recover:14.4},[0,.96,1.1,1],[
  b('蒼天穿ち',10,5,34,26,10,7,{holdMax:40,edge:'tip',reachOffset:42,specialStyle:'blade'}),
  b('蒼嵐一騎',7,6,32,25,9,7.6,{dash:10,edge:'tip',reachOffset:31,specialStyle:'blade'}),
  up('銀翼翔',32,8,6.2,1,5.9,{safe:3}),b('風車返し',4,16,36,0,0,0,{ward:'reflect',action:'mirror'})]],
 ['ヴァルガ','cinder','紅角騎士・大剣','通常必殺は攻撃を耐えながら溜める一撃。横必殺で火を走らせ、飛び越えた相手を上必殺の斬り上げで迎え撃つ。下必殺は着地で周囲を吹き飛ばす。','#ff6450','#851724',2,{banner:2,style:'heavy',size:1.1,speed:4.25,air:4.2,weight:1.22,reach:1.16,airJumps:1,recover:15.2},[1,1.02,1.02,1.02],[
  b('赤熱断城',16,7,47,53,14,9.4,{holdMax:49,armor:true,specialStyle:'blade',growth:.105}),
  shot('焼け野の牙',13,39,8,8.5,6,{boltStyle:'ember',boltGravity:.035,boltLife:41,boltRadius:12}),
  up('熔鉄逆巻',45,12,8.4,1,3.6,{recoverMode:'flare'}),b('落城の焔',9,26,48,39,7,5.5,{dropSlam:true,hip:true,angle:1.31,flight:'spike'})]],
 ['リュシアン','veilblade','白面の巡礼者・細剣','連続突きから、横必殺のすれ違い斬りへ。軽い身のこなしと下必殺のカウンターで相手の大振りを誘う。','#b7e5cf','#22534d',0,{banner:3,style:'swift',size:.98,speed:6.8,air:6.15,weight:.85,airJumps:2,recover:14},[-1,.92,1.02,.96],[
  b('盲目の三針',4,11,27,29,2.6,3.1,{repeatEvery:5,reachOffset:18,growth:.04}),
  b('陽炎抜き',5,9,27,30,8,6.7,{spinDash:true,spinSpeed:10.6,specialStyle:'blade'}),
  up('天糸の剣',31,7,6.6,1.04,4.4,{safe:5,recoverMode:'blink'}),counter('静寂の一拍',3,10,36)]],
 ['鴉葬','corvid','金嘴の騎士・鉤爪','黒羽を放ち、四度の空中ジャンプと下必殺の滑空で狙いを外す。横必殺は羽を畳んで突っ込む連続攻撃。','#dba354','#473459',9,{banner:4,style:'swift',size:1.01,speed:5.35,air:6.5,weight:.89,gravity:.43,airJumps:4,airJump:6.7,recover:13.2},[0,.95,1,.96],[
  shot('黒羽の葬列',11,35,9.6,4.6,4.8,{royalFan:true,plume:true,boltLife:37,boltRadius:7}),
  b('烏羽時雨',6,13,34,32,3,4.3,{spinDash:true,spinSpeed:7.9,repeatEvery:6,chainLink:true}),
  up('夜渡り',35,7,6.1,.94,6.6,{recoverMode:'spiral'}),down('風見の翼','glide',4,21)]],
 ['レオナ','pennant','緋旗の先鋒・戦槍','味方の先に飛び込む遊撃手。通常必殺で周囲を薙ぎ、横必殺の多段突進で押し込む。下必殺は敵の足元から槍を突き上げる。','#ffd27a','#b12c30',0,{banner:5,style:'swift',size:.96,speed:6.45,air:5.85,weight:.93,airJumps:3,airJump:7.1,recover:14.3},[0,.97,1.04,.98],[
  b('旗槍円舞',6,15,36,48,3.1,3.6,{repeatEvery:7,radial:true,spin:true,growth:.04}),
  b('突破の号令',7,12,33,37,3.3,4.8,{spinDash:true,spinSpeed:8.8,repeatEvery:5,chainLink:true}),
  up('緋燕跳',37,8,6.9,1,6.5),b('陣穿ち',11,19,41,26,8,6.9,{mound:true,angle:-1.3})]],
 ['グレン','bulwark','灰狼の殿衛・剣盾','重い盾を構えて踏み込む近接型。通常必殺で敵を押し返し、横必殺で距離を詰める。下必殺で大技を受け流し、反撃に転じる。','#c4cfdd','#455673',2,{banner:6,style:'heavy',size:1.06,speed:4.65,air:4.65,weight:1.16,airJumps:2,recover:14.65},[0,.97,.98,1],[
  b('狼門の盾',8,6,30,36,8,8.1,{angle:-.22,holdMax:23,armor:true}),
  b('灰狼の進軍',9,9,36,37,10,7.6,{spinDash:true,spinSpeed:7.1}),
  up('城壁越え',42,9,7.5,1.01,4.7,{safe:4}),counter('殿の誓い',5,15,41)]],
 ['シルヴァ','yew','森番の射手・長弓','通常必殺は速い直射、横必殺は弧を描く爆矢。下必殺の回転蹴りで間合いを作り直す。接近される前に狙いたい。','#a4e889','#28644d',1,{banner:7,style:'swift',size:.94,speed:6,air:5.9,weight:.86,airJumps:2,recover:14.1},[-1,.94,.94,.95],[
  shot('一葉抜き',8,28,15.8,6.2,5.2,{boltStyle:'ray',boltLife:36,boltRadius:6}),
  shot('夕立の火矢',16,44,9.3,9,7.1,{boltVy:-4.5,boltGravity:.27,blast:42,boltLife:49}),
  up('梢渡り',29,6,5.8,1.02,7.3,{recoverMode:'recoil'}),b('鹿追い旋',5,7,29,42,7.5,6.6,{radial:true,spin:true,angle:-.72})]],
 ['ミレイア','orbis','星環の導師・天球杖','通常必殺は戻ってくる星環。横必殺は低速の雷球を放つ。下必殺で敵を引き寄せて打ち上げ、上必殺で空へ追う。','#79edff','#28469c',1,{banner:8,style:'balanced',size:.98,speed:4.8,air:5.35,gravity:.44,weight:.9,airJumps:2,recover:14.6},[1,1.01,1.03,1],[
  shot('星環回帰',12,35,8.4,6,5.1,{boltStyle:'return',wingReturn:true,moonRing:true,boltLife:75,boltRadius:12}),
  shot('雷雲の種',15,42,5.8,9,6.9,{boltRadius:15,boltLife:70,blast:46}),
  up('星階浮遊',34,7.5,6.3,.96,4.9,{recoverMode:'float',active:15,end:40}),b('極星の井戸',20,7,46,51,9.5,7.5,{pull:168,radial:true,angle:-1.34})]],
 ['緋雨','neonstrike','雨夜の抜刀士・光刀','通常必殺は溜め抜き。切先で間合いを測り、横必殺の連続斬りで駆け抜ける。上必殺で瞬間移動し、下必殺で飛び道具を反射する。','#ff4c99','#80143e',0,{coast:1,style:'swift',size:.97,speed:6.55,air:5.9,weight:.88,airJumps:2,recover:14},[-1,.93,1.03,.96],[
  b('雨断ち',6,5,28,30,8,6.8,{holdMax:30,edge:'tip',reachOffset:23,specialStyle:'blade'}),
  b('走り時雨',5,10,31,26,2.5,3,{spinDash:true,spinSpeed:10.6,repeatEvery:4,specialStyle:'blade'}),
  up('瞬光渡り',31,7,6.6,1.04,4.4,{safe:5,recoverMode:'blink'}),b('水鏡',4,16,36,0,0,0,{ward:'reflect',action:'mirror'})]],
 ['白澪','baywarden','黎明の銀騎士・大剣','通常必殺の波で進路を塞ぎ、横必殺で相手の攻撃に耐えながら踏み込む。上必殺で潮に乗り、下必殺で大技を受けて反撃する。','#ffdb92','#a1bbd4',2,{coast:2,style:'heavy',size:1.06,speed:4.6,air:4.35,weight:1.16,airJumps:1,recover:15},[1,1,1.02,1.01],[
  shot('沖つ波',13,38,7,8,6.4,{boltLife:65,boltRadius:14}),
  b('砕波の一歩',12,8,43,44,12,8.5,{armor:true,dash:6,specialStyle:'blade'}),
  up('潮騰り',41,9,7,1,4,{recoverMode:'float'}),counter('白銀の逆潮',4,14,40)]]
];
export const ARENA_LEGACY_COUNT=25;
export const arenaCount=ARENA_LEGACY_COUNT+list.length;
export const newArenaNames=list.map(x=>x[0]);
export function expandedArenaEngine(source){
 const marker='const RELAY_FORMS=';
 if(!source.includes(marker))throw Error('roster marker missing');
 const data=list.map(([name,role,type,desc,color,dark,base,stats,tuning,specials])=>({name,role,type,desc,color,dark,base,stats,tuning,specials}));
 let h=source.replace(marker,'const ARENA_ADDITIONS='+JSON.stringify(data)+';\nfor(const x of ARENA_ADDITIONS)FIGHTERS.push({...FIGHTERS[x.base],...x.stats,name:x.name,role:x.role,type:x.type,desc:x.desc,color:x.color,dark:x.dark,arenaNew:true});\n'+marker);
 h=h.replace('const SPELLS=[','for(const x of ARENA_ADDITIONS){NORMALS.push(tuneTable(NORMALS[x.base],...x.tuning));LAUNCHES.push(tuneFlight(LAUNCHES[x.base],1));}\nconst SPELLS=[');
 h=h.replace(" if(role==='flameform'&&kind==='attack'&&['electric','heel'].includes(command))",` if(kind==='special'&&p.f.arenaNew){const data=ARENA_ADDITIONS[p.type-25],slot=({neutral:0,side:1,up:2,down:3})[dir];if(data&&slot!==undefined){Object.assign(a,data.specials[slot]);a.label=['通常必殺・','横必殺・','上必殺・','下必殺・'][slot]+a.label;if(a.groundGrab&&!air)Object.assign(a,{kind:'grab',r:30,grabRange:47,dmg:0,k:0});if(dir==='up'&&a.r>0)a.angle=-1.4;}}\n if(role==='flameform'&&kind==='attack'&&['electric','heel'].includes(command))`);
 // Fail builds rather than silently ship a different roster or missing specials.
 if(!h.includes('for(const x of ARENA_ADDITIONS){NORMALS.push')||!h.includes('data.specials[slot]'))throw Error('Arena fighter rules missing');
 h=h.replace('trajectory:true,damage:0','trajectory:true,damage:0,selfDamage:0')
    .replace("m.s.mode==='training'&&p.i===1?m.training.damage:0","m.s.mode==='training'?(p.i===1?m.training.damage:m.training.selfDamage):0");
 h=arenaAir(partyEngine(resources(specials(h))));
 for(const install of [installJabs,installCrouch,landscapes,installLifts,installDefense,installLinks,installRoyalCombat,installRecoveries,installGrapples,installThrows,installTravellerArts,installCrests])install((from,to)=>{
  if(!h.includes(from))throw Error('Missing ground combat hook '+from);
  h=h.replace(from,()=>to)
 },h.includes('function avatar('));
 const fan='if(a.splitFire&&a.spawned&&!a.divided)';
 if(!h.includes(fan))throw Error('Missing bolt spawn');
 return h.replace(fan,`if(a.royalFan&&a.spawned&&!a.divided){
   const center=m.bolts.at(-1);a.divided=true;
   for(const slope of [-1,1])m.bolts.push({...center,vx:center.vx*.94,vy:slope*2.45,a:{...center.a}})
  }
  `+fan);
}
export function expandedArenaArt(source){
 const marker=' switch(f.role){';
 if(!source.includes(marker))throw Error('avatar marker missing');
 return source.replace('scale*=p.f?.size||p.size||1;','scale*=p.f?.size||p.size||1;if(p.f?.arenaNew&&p.type==null&&c.canvas?.width)scale=Math.min(scale,(y-4)/101,(x-4)/64,(c.canvas.width-x-4)/64);').replace(marker,` if(f.banner||f.coast){(${drawTraveller})(c,f,a,frame,rig,aim,active,grab,S,E,D,G,gem,legs,hand,limb);c.restore();return}
 if(f.arenaNew){
  const species=f.role,fur=G(-83,0,f.color,f.dark,'#222a32'),light=G(-84,-35,'#ebdeca',f.color,f.dark),t=f.dark,eye='#f2d9a1';
  const ellipse=(x,y,w,h,col,st=edge,th=2)=>E(x,y,w,h,col,st,th);
  const tail=(d,col,th=10)=>{
   c.save();
   if(rig){const [,x,y]=d[0];c.translate(x,y);c.rotate(Math.sin(frame*.13)*.11+rig.trail*.025);c.translate(-x,-y)}
   trace(d,edge,th+3);trace(d,col,th);c.restore()
  };
  const cheek=(r=15)=>{E(6,-57,r,8,'#e3cead');E(14,-61,5,3,edge);D(14,-58,16,-55,edge,1.2)};
  const pupil=(x,y)=>{if(rig&&a?.action==='nap'&&rig.weight>.75){D(x-4,y,x+4,y,edge,2);return}E(x,y,4.5,5.5,eye);E(x+1,y,1.8,3,edge,null,0)};
  const ears=(round=false)=>{if(round){E(-17,-79,9,11,f.dark);E(16,-79,9,11,f.dark);E(-17,-80,5,7,f.color);E(16,-80,5,7,f.color)}else{S([['M',-22,-65],['L',-23,-91],['L',-3,-76],['Z']],fur);S([['M',9,-76],['L',25,-90],['L',24,-63],['Z']],fur);S([['M',-19,-84],['L',-18,-72],['L',-9,-76],['Z']],'#b88c87',null);S([['M',15,-76],['L',22,-83],['L',20,-69],['Z']],'#b88c87',null)}};
  const scarf=(col='#a7865c')=>{S([['M',-20,-48],['Q',-2,-42,17,-50],['L',19,-41],['Q',0,-34,-20,-42],['Z']],col);S([['M',-14,-45],['L',-34-walk,-33],['L',-39-walk,-39],['L',-17,-49],['Z']],col);gem(8,-42,3,'#d9c28b')};
  if(species==='cat'||species==='tiger'||species==='weasel'||species==='mouse'||species==='bear'||species==='sloth'||species==='anteater'){
   const large=species==='bear'||species==='tiger',long=species==='anteater'||species==='weasel';
   if(species==='cat')tail([['M',-15,-18],['Q',-45,-18,-41,-42],['Q',-40,-58,-25,-53]],f.dark,8);
   if(species==='tiger'){tail([['M',-18,-16],['Q',-53,-9,-47,-37],['Q',-39,-51,-30,-42]],'#bd8049',10);D(-46,-34,-52,-35,edge,5);D(-38,-44,-40,-49,edge,5)}
   if(species==='mouse')tail([['M',-13,-15],['Q',-43,-6,-43,-28],['Q',-46,-40,-54,-35]],'#bc8b8c',4);
   if(species==='weasel')tail([['M',-15,-20],['Q',-45,-19,-49,-34],['Q',-56,-37,-50,-45]],f.dark,13);
   if(species==='anteater')S([['M',-19,-43],['Q',-62,-54,-58,-12],['Q',-47,0,-17,-13],['Z']],G(-50,-5,'#aca69a','#4a504d'));
   if(species==='bear')E(-25,-12,10,10,f.dark);
   legs(t,large?10:long?6:7);
   E(0,-29,large?29:long?25:21,large?29:24,fur);E(3,-28,large?15:12,18,light,null,0);
   if(species==='sloth'){limb(-18,-44,-30,-10,f.dark,11);E(-30,-10,7,7,f.color);for(let j=0;j<3;j++)D(-35+j*4,-8,-37+j*4,0,'#e4ded0',2)}
   else limb(-15,-39,-20+(rig?.offX||0),-18+(rig?.offY||0),t,large?11:6);
   let [hx,hy]=hand(large?21:15,-39,fur,large?12:8);
   if(active)for(let j=0;j<3;j++)D(hx+3,hy-5+j*4,hx+10+ext*4,hy-5+j*4,'#eadac4',2.5);
   if(species==='mouse'){E(-17,-76,15,15,f.dark);E(15,-76,15,15,f.dark);E(-17,-76,10,10,'#bc8e91');E(15,-76,10,10,'#bc8e91');E(1,-62,20,19,light);E(19,-56,5,4,edge);pupil(-7,-65);pupil(10,-65);D(15,-54,29,-51,'#eadaca');D(16,-58,31,-61,'#eadaca')}
   else if(species==='anteater'){E(-7,-77,7,8,f.dark);E(10,-77,7,8,f.dark);S([['M',-20,-69],['Q',-16,-86,6,-79],['Q',16,-73,19,-64],['L',36+ext*12,-53],['Q',35,-44,25,-46],['L',-8,-51],['Z']],fur);E(35+ext*12,-51,5,4,edge);pupil(5,-69);S([['M',-23,-43],['L',-8,-43],['L',17,-13],['L',2,-7],['Z']],'#464a4c');if(active&&a?.kind==='special'){tail([['M',37,-52],['Q',55,-47,63+ext*31,-57]],'#c88988',3)}}
   else if(species==='sloth'){E(0,-65,24,22,fur);E(0,-64,19,17,'#e0d3b5');E(-9,-64,9,7,'#7a6757',null,0,-.4);E(9,-64,9,7,'#7a6757',null,0,.4);pupil(-9,-64);pupil(9,-64);E(0,-55,4,3,edge);D(-5,-51,5,-51,'#5b4942',1.5);if(active)for(let j=0;j<3;j++)D(hx+4,hy-5+j*4,hx+13,hy+j*4,'#e4ded0',2)}
   else {ears(large);E(0,-64,large?27:22,22,fur);if(species==='bear'){E(4,-57,16,12,'#bca38a');E(11,-61,7,5,edge);D(10,-56,13,-51,edge,2)}else cheek(species==='tiger'?17:13);pupil(-8,-66);pupil(10,-66);
    if(species==='tiger'){for(let j=0;j<3;j++){D(-23,-73+j*8,-12,-69+j*7,edge,3.2);D(23,-74+j*8,15,-70+j*7,edge,3.2)}D(-4,-84,0,-74,edge,3);D(4,-84,4,-76,edge,3);D(-18,-28,-9,-23,edge,4);D(19,-31,10,-25,edge,4)}
    if(species==='cat'){D(16,-58,32,-61,'#d9d4c8');D(15,-55,32,-51,'#d9d4c8');D(-15,-59,-30,-61,'#d9d4c8');D(-15,-55,-29,-51,'#d9d4c8')}
    if(species==='weasel'){S([['M',-20,-72],['Q',-12,-77,-3,-69],['L',-4,-61],['L',-16,-62],['Z']],'#5b493c',null);E(0,-54,14,8,'#e6d4ad',null,0)}
   }
   scarf(species==='cat'?'#6c7d91':species==='mouse'?'#9c7448':species==='tiger'?'#9b5c42':'#7d725c');
  }else if(species==='parrot'){
   S([['M',-7,-28],['L',-37,-7],['L',-18,-36],['L',-45,-17],['L',-20,-52],['Z']],'#3e7581');legs('#ba9b69',5);
   E(0,-34,21,28,fur);E(6,-31,14,19,'#b8c79a');E(2,-67,22,22,fur);
   S([['M',-14,-80],['L',-7,-99],['L',0,-82],['L',8,-96],['L',13,-78],['Z']],f.color);E(13,-67,12,11,'#e1dfbb');pupil(15,-69);
   S([['M',19,-67],['Q',42,-69,31,-51],['L',22,-58],['Z']],'#d1a560');S([['M',-15,-50],['Q',-37-ext*12,-35,-30-ext*15,-15],['L',-4,-27],['Z']],G(-52,-10,'#7ca8af','#2f5465'));for(let j=0;j<3;j++)D(-18,-32+j*5,-29-ext*12,-22+j*3,'#c5d3bc',1.3);limb(12,-43,active?ax:19,active?ay:-20,f.dark,9);scarf('#876b4b');
  }else if(species==='automaton'){
   const charged=p.wind===3||p.attack?.wind===3,plate=charged?G(-84,-48,'#fffeaa','#ffb83c','#994020'):metal,core=charged?'#57fffc':'#a6ddd5';
   legs('#967c5b',7);S([['M',-22,-51],['L',21,-51],['L',25,-13],['L',-22,-13],['Z']],charged?'#18677d':gold);
   E(0,-32,13,13,'#2b343c');for(let j=0;j<8;j++){let q=j*Math.PI/4+(rig?.gear||0);D(Math.cos(q)*10,-32+Math.sin(q)*10,Math.cos(q)*15,-32+Math.sin(q)*15,'#c3a676',4)}gem(0,-32,6,core);
   S([['M',-24,-76],['L',0,-87],['L',23,-76],['L',22,-50],['L',-21,-50],['Z']],plate);E(-8,-65,7,7,'#34404a');E(8,-65,7,7,'#34404a');E(-8,-65,3,3,core,null,0);E(8,-65,3,3,core,null,0);D(-9,-53,10,-53,'#343438',2);D(-27,-32,-39,-32,'#cab080',5);E(-44,-32,6,12,gold);limb(-23,-40,-28+(rig?.offX||0),-19+(rig?.offY||0),plate,7);hand(20,-40,plate,8);
  }else if(species==='goblin'){
   legs('#53534c',7);cloak(G(-50,-4,'#9c8b69','#534841'),'#beac89',23);E(0,-31,21,23,fur);S([['M',-14,-66],['L',-42,-78],['L',-25,-55],['L',-16,-51],['Z']],fur);S([['M',13,-66],['L',42,-78],['L',26,-55],['L',16,-50],['Z']],fur);E(0,-65,24,22,fur);S([['M',3,-65],['L',19,-57],['L',4,-56],['Z']],f.dark);eyes(-9,-66,10,-66,'#f2deac',4);E(-7,-52,3,4,'#dad1b4');D(-7,-51,10,-50,edge,1.6);scarf('#99714e');let [hx,hy]=hand(17,-36,f.color,8);c.save();c.translate(hx,hy);c.rotate(active?aim:-.85);D(0,0,36,0,'#624a38',8);E(32,0,14,8,'#897455');D(29,-6,29,6,'#c8b184',3);c.restore();
  }else{
   tail([['M',-16,-16],['Q',-45,-12,-45,-36],['L',-35,-47]],'#9a5c63',6);S([['M',-36,-55],['L',-28,-44],['L',-48,-43],['Z']],f.color);
   S([['M',-8,-48],['L',-44-ext*10,-77],['L',-40,-38],['L',-24,-48],['L',-15,-23],['Z']],G(-76,-20,'#986174','#3e3043'));S([['M',10,-48],['L',42+ext*10,-76],['L',38,-38],['L',24,-47],['L',14,-24],['Z']],G(-76,-20,'#986174','#3e3043'));legs(f.dark,6);E(0,-31,20,25,fur);gem(0,-35,6,'#f5bc85');E(0,-66,23,23,fur);S([['M',-18,-78],['L',-25,-96],['L',-4,-85],['Z']],bone);S([['M',9,-84],['L',27,-97],['L',21,-76],['Z']],bone);eyes(-9,-66,9,-66,'#ffe1a6',5);E(6,-54,8,3,'#4e3545');E(11,-53,2,3,'#e9d5b7');let [hx,hy]=hand(17,-38,f.color,7);if(active)E(hx+7,hy-3,7+ext*5,9+ext*6,'#e99a6b','#ffdf96');
  }
  c.restore();return;
 }
 switch(f.role){`);
}
