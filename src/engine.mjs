import {parryFeat,hitFeat,outFeat,observeFeats} from './feats.mjs';
const W=960,H=540,dt=1/60;
// Original data-driven roster. All frame data is independently authored.
const FIGHTERS=[
{name:'HAM',type:'高速コンボ',role:'rush',desc:'細かい弱攻撃から上方向の連携。素早い空中移動と長めの剣撃で追撃。下必殺は返刃の構え。軽く、撃墜されやすい。',color:'#86ff91',dark:'#227a64',speed:6.6,acc:.90,jump:11.5,air:6.9,airAcc:.76,gravity:0.47,fall:15.2,recover:16.1,weight:.84,reach:1.17,power:.93,style:'swift',airJumps:3,airJump:7.8},
{name:'TEM',type:'飛び道具',role:'ranged',desc:'弱い近接技と2種類の射撃。通常必殺は弧を描く炎弾、横必殺は高速光線。残弾を下必殺で回復。',color:'#ffbc64',dark:'#a5554a',speed:5.1,acc:.66,jump:10.9,air:4.8,airAcc:.45,gravity:0.43,fall:14,recover:16.2,weight:.97,reach:0.94,power:.97,style:'balanced',airJumps:2,airJump:8.2},
{name:'TKH',type:'重量パワー',role:'power',desc:'発生と後隙が長い重量ファイター。先読みした強打や溜めゲージで撃墜を狙う。下必殺で隙を晒して強攻撃ゲージを蓄える。',color:'#a6a7ff',dark:'#525aca',speed:4.25,acc:.56,jump:11.8,air:4.4,airAcc:.35,gravity:0.74,fall:22,recover:14.8,weight:1.13,reach:1.16,power:1.04,style:'heavy',airJumps:1,airJump:10.7},
{name:'KEV',type:'設置・制圧',role:'trap',desc:'下必殺で最大2基の感応ビーコンを設置。横必殺で起動済みの装置を遠隔爆破。通常必殺は跳ねて爆発する時限晶弾。空中下必殺で一時足場を生成。',color:'#7cdcff',dark:'#2567a5',speed:4.9,acc:.64,jump:11.1,air:5.1,airAcc:.52,gravity:0.44,fall:14.6,recover:16.5,weight:.98,reach:1.05,power:.94,style:'balanced',airJumps:4,airJump:7.0},
{name:'TNK',type:'つかみ・投げ',role:'grappler',desc:'横必殺で地上の突進つかみ。高威力の前・後投げ、上投げからの追撃が得意。復帰距離は短い。',color:'#fa827b',dark:'#943c46',speed:4.65,acc:.73,jump:12,air:4.7,airAcc:.39,gravity:0.74,fall:22,recover:15.1,weight:1.16,reach:1.1,power:1.02,style:'heavy',airJumps:1,airJump:10.9},
{name:'AOB',type:'重力ギミック',role:'phase',desc:'下必殺で滑空モードと高重力モードを切替。滑空は空中戦、高重力は撃墜に特化。高重力はエネルギーを消費。',color:'#f1a0ef',dark:'#7654a7',speed:5.3,acc:.7,jump:10.6,air:6.1,airAcc:.60,gravity:0.34,fall:12.4,recover:15.7,weight:.9,reach:1.03,power:1,style:'swift',airJumps:6,airJump:6.1},
{name:'YOD',type:'変身・二形態',role:'morph',desc:'通常形態は高速の連携と結晶弾。変身ゲージが60%以上で下必殺を使うと獣型装甲へ。全通常技・必殺技・移動性能が変化。ゲージが尽きるか再度下必殺で解除。',color:'#a0e5bd',dark:'#236f70',speed:5.85,acc:.79,jump:11.4,air:6.2,airAcc:.64,gravity:0.43,fall:14.8,recover:16.7,weight:.89,reach:1.16,power:1,style:'swift',airJumps:5,airJump:6.9},
{name:'AMA',type:'チャージ射撃',role:'charge',desc:'通常必殺で蓄光開始、もう一度押すと溜めた光弾を発射。ガードで蓄光中断（ゲージ保持）。横必殺は速射、下必殺で晶石を生成し、横必殺で投げる。',color:'#f7d18a',dark:'#9b6355',speed:4.7,acc:.62,jump:11.2,air:4.9,airAcc:.46,gravity:.45,fall:14.5,recover:15.4,weight:1.04,reach:1.02,power:1,style:'balanced',airJumps:2,airJump:8.4},
{name:'MNM',type:'魔導・超リーチ',role:'command',desc:'下必殺で魔導コマンド（閃光弾・氷槍・破城炎・星紋陣）を切替、通常必殺で選択した魔法を発動。横強・横強打は長い鎖刃の先端で制圧。近距離は弱い。',color:'#c3a9f8',dark:'#76577e',speed:4.5,acc:.60,jump:10.8,air:4.6,airAcc:.4,gravity:.42,fall:14,recover:15,weight:.96,reach:1.14,power:.97,style:'balanced',airJumps:3,airJump:7.0},
{name:'KZ',type:'多段ジャンプ',role:'wing',desc:'空中ジャンプ最大7回。小さな跳躍と空中移動で追撃。遠距離の蒼翼輪と旋翼で連携。軽量で一撃の威力は控えめ。',color:'#a0d9ed',dark:'#526883',speed:5.8,acc:.78,jump:10.2,air:6.5,airAcc:.68,gravity:.39,fall:12.8,recover:13.2,weight:.76,reach:1.12,power:.88,style:'swift',airJumps:7,airJump:5.4},
{name:'OKD',type:'双魂・分離連携',role:'duet',desc:'小さな灯霊と共闘。下必殺で分離・合流、横必殺で灯霊を移動、通常必殺で灯霊から射撃。分離中の通常攻撃は灯霊が追撃する。灯霊は攻撃を受けると一時消失。',color:'#e6c498',dark:'#67534c',speed:5.05,acc:.66,jump:11.1,air:5.3,airAcc:.48,gravity:.45,fall:14.5,recover:15.8,weight:.93,reach:1.09,power:.96,style:'balanced',airJumps:3,airJump:7.4},
{name:'IKS',type:'三相交代',role:'relay',desc:'下必殺で霧灯・錆筒・疾輪を交代。霧灯は空中ジャンプで約1秒浮遊（下入力で降下）、錆筒は低威力の制止弾、疾輪は高速回転。ダメージ・残りジャンプを引き継ぐ。',color:'#e8b1d0',dark:'#704d76',speed:5.05,acc:.68,jump:11.1,air:5.35,airAcc:.58,gravity:.43,fall:13.5,recover:15.6,weight:.94,reach:1.03,power:.89,style:'balanced',airJumps:2,airJump:5.2},
{name:'INM',type:'空中連続技',role:'chain',desc:'空中の上必殺を2回まで使用可能。横必殺は命中後、別の横・上必殺へ連携できる。空中ジャンプは2回、着地・崖つかまりで回数回復。',color:'#e9a1bd',dark:'#704460',speed:5.6,acc:.77,jump:11.0,air:6.1,airAcc:.62,gravity:.48,fall:15.7,recover:11.8,weight:.83,reach:1.02,power:.91,style:'swift',airJumps:2,airJump:8},
{"name":"GNI","type":"傷痕共鳴","role":"resonance","desc":"軽量。被ダメージが増えるほど技の吹っ飛ばしが強くなる。通常必殺は共鳴弾、下必殺は受け流し。","color":"#9be6ff","dark":"#395b88","speed":5.7,"acc":0.75,"jump":11.5,"air":6.2,"airAcc":0.58,"gravity":0.43,"fall":14.3,"recover":15.2,"weight":0.78,"reach":1.08,"power":0.91,"style":"swift","airJumps":3,"airJump":8.2},
{"name":"KRS","type":"連環武術","role":"martial","desc":"方向入力から必殺技が変化。前向き基準で↓↘→＋必殺、→↓↘＋必殺、←↙↓↘→＋必殺、→↓↘＋弱で精密拳。","color":"#eab888","dark":"#694838","speed":5.0,"acc":0.73,"jump":11.4,"air":5.1,"airAcc":0.48,"gravity":0.46,"fall":15.4,"recover":15.5,"weight":1.02,"reach":1.02,"power":1.0,"style":"balanced","airJumps":2,"airJump":9.2},
{"name":"MMN","type":"風帆滑空","role":"glider","desc":"空中下必殺で風帆を展開し滑空。下入力で急降下、ガードで中止。着地まで一度。空中ジャンプ5回。","color":"#b0b3ef","dark":"#48445f","speed":5.7,"acc":0.72,"jump":10.8,"air":6.5,"airAcc":0.57,"gravity":0.42,"fall":14,"recover":14.7,"weight":0.8,"reach":1.16,"power":0.92,"style":"swift","airJumps":5,"airJump":6.6},
{"name":"YOM","type":"影絵の猟犬","role":"trickdog","desc":"非常に軽い影絵犬。跳ねる時限弾と帰還する輪、下必殺は一瞬だけ無敵のすり抜け。","color":"#f0c5a8","dark":"#675165","speed":5.3,"acc":0.67,"jump":11.3,"air":5.9,"airAcc":0.57,"gravity":0.42,"fall":13.9,"recover":15.7,"weight":0.72,"reach":1.0,"power":0.89,"style":"balanced","airJumps":3,"airJump":7.9},
{"name":"CHA","type":"灰血の誓約","role":"blood","desc":"攻撃するたび自分にも傷を負う。非常に軽いが撃墜力が高く、空振りでも代償がある。","color":"#ff8c92","dark":"#6b3347","speed":5.8,"acc":0.8,"jump":11.7,"air":6.0,"airAcc":0.6,"gravity":0.51,"fall":16.0,"recover":15.3,"weight":0.66,"reach":1.08,"power":1.04,"style":"swift","airJumps":2,"airJump":9.1},
{"name":"MKG","type":"双人形","role":"dual","desc":"移動共有・二組の技ボタン。B人形は独自のジャンプ・技・ガード、個別ダメージ。Bの撃墜でAのストックは減らず、Aの次ストックで復活。","color":"#c2b8f5","dark":"#474b76","speed":5.2,"acc":0.69,"jump":11.5,"air":5.2,"airAcc":0.51,"gravity":0.46,"fall":14.8,"recover":16,"weight":0.9,"reach":1,"power":0.88,"style":"balanced","airJumps":2,"airJump":8.5,"size":0.88},
{"name":"BHI","type":"焔式拳法","role":"flameform","desc":"236+B、623+B、41236+Bで発火技。236236+Bで双焔奥義、214+Aで反転蹴り。数値は前向き基準。","color":"#ff9a61","dark":"#7b493d","speed":5.6,"acc":0.77,"jump":11.4,"air":5.5,"airAcc":0.51,"gravity":0.47,"fall":15.2,"recover":15.6,"weight":0.94,"reach":1.0,"power":0.98,"style":"balanced","airJumps":2,"airJump":8.7,"size":1.05},
{"name":"OSG","type":"遺物の残数","role":"relic","desc":"遺物6個を使い分ける。通常・横・下必殺で各1・2・1個消費。残数はストックで回復、復帰は無料。","color":"#9adfc3","dark":"#42675f","speed":4.9,"acc":0.64,"jump":11.5,"air":5.1,"airAcc":0.45,"gravity":0.44,"fall":14.4,"recover":16,"weight":0.93,"reach":1.06,"power":0.97,"style":"balanced","airJumps":2,"airJump":8.4,"size":1.06},
{"name":"KKK","type":"月鋼の臨界","role":"limitblade","desc":"攻守の命中と下必殺で独自の臨界ゲージを蓄積。満タン時の通常・横・上必殺で一回使い切る。","color":"#c6d8fe","dark":"#41516b","speed":5.3,"acc":0.7,"jump":11.5,"air":5.4,"airAcc":0.52,"gravity":0.45,"fall":14.7,"recover":15.9,"weight":0.99,"reach":1.13,"power":1.03,"style":"balanced","airJumps":2,"airJump":8.4,"size":1.12},
{"name":"NKY","type":"臨死覚醒","role":"threshold","desc":"100%以上で下必殺が絶叫波に変化。連続使用はできず、3秒の再使用間隔。巨大な異界生物。","color":"#b7ec86","dark":"#456341","speed":4.8,"acc":0.63,"jump":12,"air":5.1,"airAcc":0.46,"gravity":0.49,"fall":15.5,"recover":16.5,"weight":1.14,"reach":1.09,"power":1.02,"style":"heavy","airJumps":2,"airJump":9.0,"size":1.22},
{"name":"OMY","type":"一撃の契約","role":"oath","desc":"一ストック一度、下必殺で契約破り。空振りでも消費。使用後は弱い反撃技に変わる。小型の一頭身。","color":"#f4d786","dark":"#947344","speed":5.8,"acc":0.79,"jump":11.3,"air":5.8,"airAcc":0.58,"gravity":0.42,"fall":14,"recover":15.8,"weight":0.81,"reach":0.91,"power":0.94,"style":"swift","airJumps":3,"airJump":7.8,"size":0.78},
{"name":"ASI","type":"鉱晶工匠","role":"harvest","desc":"地上下必殺で鉱晶採取、通常必殺で武器強化（2個）、横必殺は晶弾（2個）、空中下必殺で短命足場（1個）。","color":"#9bc9e4","dark":"#4c606e","speed":4.95,"acc":0.67,"jump":11.4,"air":5.1,"airAcc":0.48,"gravity":0.45,"fall":14.8,"recover":16,"weight":0.98,"reach":1.07,"power":0.98,"style":"balanced","airJumps":2,"airJump":8.5,"size":1.0}
];
const ARENA_ADDITIONS=[{"name":"NTW","role":"cat","type":"猫・暗殺機動","desc":"素早い爪の連撃と横必殺の飛びかかり。下必殺は身を隠し、一瞬だけ無敵になる（再使用2.5秒）。軽量で短いリーチ。","color":"#bfd3df","dark":"#4d596f","base":0,"stats":{"size":0.8,"speed":7.2,"acc":1.04,"air":6.6,"weight":0.73,"reach":0.88,"airJumps":3},"tuning":[-1,0.88,0.9,0.91],"specials":[{"label":"鈴爪乱舞","start":4,"active":12,"end":23,"r":30,"dmg":2.5,"k":2.8,"projectile":false,"growth":0.03,"angle":-0.45,"flight":"arc","repeatEvery":4,"specialStyle":"spin"},{"label":"月影飛び","start":6,"active":10,"end":27,"r":33,"dmg":8.3,"k":6.3,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","spinDash":true,"spinSpeed":10.7},{"label":"屋根駆け","start":5,"active":10,"end":33,"r":30,"dmg":6.5,"k":5.6,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":0.92,"drift":6.1},{"label":"夜陰隠れ","start":5,"active":1,"end":32,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","action":"shadow"}]},{"name":"TST","role":"parrot","type":"オウム・雷と反射","desc":"声の反響弾と帰還する羽根。空中ジャンプ6回、下必殺で滑空（一着地一度）。軽く空中戦を得意とする。","color":"#80cdbb","dark":"#356a68","base":9,"stats":{"size":0.82,"speed":5.15,"air":7,"gravity":0.35,"weight":0.74,"airJumps":6,"airJump":5.7},"tuning":[1,0.97,0.91,0.95],"specials":[{"label":"反響の声","start":9,"active":1,"end":25,"r":0,"dmg":6.8,"k":5,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":10,"boltLife":65,"boltRadius":8,"boltStyle":"ray"},{"label":"帰り羽","start":11,"active":1,"end":30,"r":0,"dmg":6,"k":5.3,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":10,"boltLife":82,"boltRadius":9,"boltStyle":"return"},{"label":"羽ばたき","start":5,"active":10,"end":33,"r":32,"dmg":6.2,"k":5.2,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":0.77,"drift":5.5},{"label":"風渡り","start":4,"active":1,"end":20,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","action":"glide"}]},{"name":"MWK","role":"tiger","type":"虎・突進強撃","desc":"長い爪と高い突進力。咆哮で周囲を払い、横必殺で一直線に突進。下必殺は飛び上がりから強襲。動き出しと後隙は大きい。","color":"#e8b878","dark":"#925431","base":2,"stats":{"size":1.1,"speed":5.75,"acc":0.76,"air":5,"weight":1.12,"reach":1.15,"airJumps":2,"gravity":0.57,"fall":17},"tuning":[-1,0.94,0.97,0.97],"specials":[{"label":"暁の咆哮","start":18,"active":9,"end":43,"r":63,"dmg":13,"k":9.4,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","specialStyle":"fist"},{"label":"猛虎駆け","start":10,"active":13,"end":37,"r":44,"dmg":13.5,"k":8.9,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","spinDash":true,"spinSpeed":10.8},{"label":"牙突き上げ","start":5,"active":10,"end":33,"r":40,"dmg":10,"k":7.5,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":0.92,"drift":3.4},{"label":"虎落とし","start":10,"active":19,"end":45,"r":47,"dmg":12,"k":8.9,"projectile":false,"growth":0.075,"angle":1.25,"flight":"arc","dropSlam":true}]},{"name":"DUH","role":"bear","type":"クマ・鉄壁怪力","desc":"重く吹っ飛びにくい。長い溜めの爪撃と横必殺の地上突進つかみ。下必殺で強打ゲージを溜める。空中移動と復帰は弱い。","color":"#c8a27f","dark":"#604a42","base":2,"stats":{"size":1.22,"speed":4,"acc":0.52,"air":3.7,"weight":1.36,"reach":1.14,"airJumps":1,"gravity":0.67,"fall":20,"recover":13.8},"tuning":[3,1.07,1.03,1.03],"specials":[{"label":"巨掌","start":24,"active":7,"end":52,"r":62,"dmg":19,"k":11.1,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","specialStyle":"fist"},{"label":"抱き締め","start":12,"active":8,"end":42,"r":35,"dmg":9,"k":7,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","dash":8,"groundGrab":true},{"label":"山越え","start":5,"active":10,"end":33,"r":45,"dmg":9,"k":7,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":0.89,"drift":2.6},{"label":"守りの誓い","start":12,"active":34,"end":63,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","action":"limit"}]},{"name":"HNZ","role":"anteater","type":"アリクイ・長舌制圧","desc":"舌の長い間合いを生かす中距離型。横必殺は伸びる舌の先で攻撃。下必殺は地面から飛び出す舌弾。近距離の小技は遅い。","color":"#b6bdb0","dark":"#454b49","base":8,"stats":{"size":1.01,"speed":4.55,"acc":0.62,"air":4.65,"reach":1.25,"weight":0.98,"airJumps":2},"tuning":[1,0.91,1.13,0.89],"specials":[{"label":"長舌払い","start":13,"active":7,"end":34,"r":33,"dmg":9,"k":6.2,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","reachOffset":47,"tip":true},{"label":"舌の槍","start":16,"active":5,"end":41,"r":28,"dmg":11,"k":7.8,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","reachOffset":91,"tip":true},{"label":"木登り跳ね","start":5,"active":10,"end":33,"r":36,"dmg":7,"k":6.1,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":0.98,"drift":4},{"label":"地走りの舌","start":15,"active":1,"end":38,"r":0,"dmg":8,"k":5.5,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":7,"boltLife":65,"boltRadius":9,"boltStyle":"fieldSeed","boltVy":3,"boltGravity":0.15}]},{"name":"KTN","role":"sloth","type":"ナマケモノ・待ち伏せ","desc":"足は極めて遅いが、長い腕と重い一撃。横必殺で敵を引き寄せ、上必殺で崖へ蔓を伸ばす。下必殺は眠って回復。","color":"#bdb5a4","dark":"#675c50","base":4,"stats":{"size":1.02,"speed":3.25,"acc":0.39,"air":4.15,"gravity":0.36,"fall":11.5,"weight":1.12,"reach":1.22,"airJumps":3,"airJump":6.8},"tuning":[3,1.11,1.13,1.03],"specials":[{"label":"まどろみの掌","start":20,"active":10,"end":47,"r":52,"dmg":15,"k":9.6,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","specialStyle":"fist"},{"label":"梢の振り子","start":15,"active":9,"end":40,"r":36,"dmg":12,"k":8.1,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","reachOffset":55},{"label":"枝渡り","start":5,"active":17,"end":40,"r":38,"dmg":8,"k":6.4,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"float","lift":0.59,"drift":4},{"label":"静かな拒絶","start":8,"active":18,"end":48,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","counter":true}]},{"name":"IKG","role":"weasel","type":"イタチ・風刃連撃","desc":"低い姿勢と素早い旋回。横必殺は長く続く回転斬り、通常必殺は風刃、下必殺は一瞬のすり抜け（再使用2.5秒）。","color":"#d4b58e","dark":"#876c4c","base":0,"stats":{"size":0.78,"speed":7.65,"acc":1.1,"air":6.4,"weight":0.7,"reach":0.86,"airJumps":2},"tuning":[-1,0.81,0.91,0.88],"specials":[{"label":"鎌風","start":7,"active":1,"end":23,"r":0,"dmg":5.5,"k":4.5,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":13,"boltLife":39,"boltRadius":7,"boltStyle":"disc"},{"label":"旋風走り","start":5,"active":17,"end":34,"r":31,"dmg":2.8,"k":2.5,"projectile":false,"growth":0.023,"angle":-0.45,"flight":"arc","spinDash":true,"spinSpeed":12.1,"repeatEvery":6,"specialStyle":"spin"},{"label":"風跳び","start":5,"active":10,"end":33,"r":31,"dmg":6,"k":5.5,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":1,"drift":5.8},{"label":"風隠れ","start":6,"active":1,"end":34,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","action":"shadow"}]},{"name":"YKB","role":"mouse","type":"ネズミ・感電連鎖","desc":"小さな身体で軽快。下必殺で感応罠を置き、横必殺で起爆。通常必殺は小さな木の実爆弾。吹っ飛ばされやすい。","color":"#d6c1ad","dark":"#725d61","base":3,"stats":{"size":0.69,"speed":6.15,"acc":0.9,"air":6.05,"weight":0.64,"reach":0.82,"airJumps":3,"airJump":8.4},"tuning":[-2,0.81,0.84,0.84],"specials":[{"label":"木の実弾","start":8,"active":1,"end":27,"r":0,"dmg":7,"k":5.1,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":6.5,"boltLife":63,"boltRadius":9,"boltStyle":"bomb","boltVy":-4.4,"boltGravity":0.22},{"label":"仕掛け起爆","start":8,"active":1,"end":25,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","action":"detonate"},{"label":"壁蹴り","start":5,"active":10,"end":33,"r":28,"dmg":5,"k":4.8,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":1.08,"drift":5.4},{"label":"小さな仕掛け","start":9,"active":1,"end":27,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","action":"placeTrap"}]},{"name":"TSR","role":"automaton","type":"からくり人形・機構制圧","desc":"自ら巻いたゼンマイで戦う。通常必殺の歯車は帰還し、横必殺は高速回転。下必殺で3回巻くと全開。横必殺後に下必殺で巻き戻せる。","color":"#c7b088","dark":"#726049","base":7,"stats":{"size":1.02,"speed":4.75,"acc":0.63,"air":4.65,"weight":1.13,"gravity":0.48,"airJumps":2},"tuning":[1,1.04,1,0.98],"specials":[{"label":"帰還歯車","start":11,"active":1,"end":32,"r":0,"dmg":8.4,"k":6.1,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":8,"boltLife":85,"boltRadius":12,"boltStyle":"return"},{"label":"機関回転","start":10,"active":16,"end":41,"r":39,"dmg":3.6,"k":3.2,"projectile":false,"growth":0.032,"angle":-0.45,"flight":"arc","repeatEvery":6,"spinDash":true,"spinSpeed":8.2,"specialStyle":"spin"},{"label":"ばね跳躍","start":5,"active":10,"end":33,"r":36,"dmg":8,"k":7,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"rocket","lift":1.07,"drift":3.5},{"label":"ゼンマイ巻き","start":13,"active":34,"end":65,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","action":"limit"}]},{"name":"AYY","role":"goblin","type":"ゴブリン・時限爆弾","desc":"廃材の棍棒と跳ねる手製爆弾。横必殺で棍棒を振り、下必殺の受け流しで反撃。標準的な性能で扱いやすい。","color":"#9ac78b","dark":"#49664c","base":4,"stats":{"size":0.88,"speed":5.5,"acc":0.75,"air":5.1,"weight":0.92,"reach":1.04,"airJumps":2},"tuning":[0,0.91,1.03,0.95],"specials":[{"label":"廃材爆弾","start":10,"active":1,"end":31,"r":0,"dmg":9,"k":6.3,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":6,"boltLife":75,"boltRadius":9,"boltStyle":"bomb","boltVy":-5,"boltGravity":0.22},{"label":"勇気の棍棒","start":10,"active":7,"end":32,"r":43,"dmg":10,"k":7.5,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","reachOffset":12,"specialStyle":"blade"},{"label":"荷袋跳ね","start":5,"active":10,"end":33,"r":34,"dmg":7.2,"k":6.2,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":1,"drift":4.7},{"label":"仲間を庇う構え","start":6,"active":13,"end":39,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","counter":true}]},{"name":"IPK","role":"demon","type":"レッサーデーモン・魔火","desc":"小さな翼と火炎弾。横必殺は地を這う火、上必殺は翼による上昇。下必殺は空から炎をまとい急降下する。軽めの攻撃型。","color":"#df9791","dark":"#743d4e","base":13,"stats":{"size":0.92,"speed":5.8,"acc":0.82,"air":6.15,"weight":0.85,"reach":1.05,"airJumps":4,"airJump":6.7},"tuning":[0,1.05,1,1.02],"specials":[{"label":"燐火","start":11,"active":1,"end":30,"r":0,"dmg":8,"k":5.8,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":8,"boltLife":82,"boltRadius":9,"boltStyle":"ember","boltVy":-2,"boltGravity":0.1},{"label":"地獄の小火","start":13,"active":1,"end":36,"r":0,"dmg":10,"k":7.2,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":7.3,"boltLife":60,"boltRadius":9,"boltStyle":"fieldSeed","boltVy":2.3,"boltGravity":0.15},{"label":"黒翼昇火","start":5,"active":10,"end":33,"r":36,"dmg":9,"k":7.4,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"flare","lift":0.87,"drift":5.2},{"label":"火の抱擁","start":11,"active":15,"end":41,"r":43,"dmg":12,"k":8.5,"projectile":false,"growth":0.075,"angle":1.22,"flight":"arc","dropSlam":true,"specialStyle":"fist"}]},{"name":"エルディアス","role":"crown","type":"永夜王・人型","desc":"弱長押しで五連斬。命中中は必殺か強打で追撃できる。下必殺は短押しで反撃、長押しで属性剣を選択。方向を入れて離すと装備、ガードで取消。近接ジャストガードで敵を時封。王命中かゲージ最大で強打が「天断・日蝕剣」に変わる。","color":"#ffdb88","dark":"#744226","base":0,"stats":{"regalia":1,"style":"balanced","size":1,"speed":5.65,"acc":0.81,"air":5.3,"weight":1,"reach":1.1,"airJumps":2,"recover":14.4,"power":1},"tuning":[1,1.03,1.07,1.01],"specials":[{"label":"月輪返し","start":12,"active":1,"end":33,"r":0,"dmg":7,"k":5.2,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":9,"boltLife":72,"boltRadius":13,"boltStyle":"return","wingReturn":true,"moonRing":true},{"label":"王の一閃","start":10,"active":6,"end":34,"r":29,"dmg":11,"k":7.4,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","reachOffset":30,"dash":8.6,"tip":true,"specialStyle":"blade"},{"label":"天翔剣","start":5,"active":10,"end":33,"r":38,"dmg":9,"k":7.1,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":1.02,"drift":4.9,"safe":3,"specialStyle":"blade"},{"label":"鏡の誓約","start":5,"active":12,"end":40,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","counter":true}]},{"name":"エルディアス・獣","role":"trilion","type":"ビーストモード","desc":"弱長押しで六連爪。途中から三連牙や六段の流星跳びへ。三方向の炎と背後まで届く咆哮で相手を追い込む。近接ジャストガードで相手を時封。王命中かゲージ最大で強打が「三獣・紅蓮裂」に変わる。","color":"#ff984e","dark":"#783720","base":0,"stats":{"regalia":2,"style":"swift","size":0.97,"speed":6.85,"acc":1.02,"air":6.05,"weight":0.91,"reach":0.97,"airJumps":3,"airJump":7.2,"recover":13.8,"gravity":0.54,"power":0.95},"tuning":[0,0.95,1,0.96],"specials":[{"label":"三首の炎","start":15,"active":1,"end":40,"r":0,"dmg":4.4,"k":4.6,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":7.8,"boltLife":37,"boltRadius":8,"boltStyle":"ember","boltGravity":0.025,"royalFan":true},{"label":"三連牙","start":7,"active":15,"end":37,"r":36,"dmg":3.4,"k":4.9,"projectile":false,"growth":0.063,"angle":-0.45,"flight":"arc","spinDash":true,"spinSpeed":8.2,"repeatEvery":5,"chainLink":true,"specialStyle":"spin"},{"label":"流星跳び","start":5,"active":10,"end":33,"r":33,"dmg":8,"k":6.2,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":0.96,"drift":6.4},{"label":"獅子の咆哮","start":15,"active":6,"end":43,"r":59,"dmg":11.5,"k":8.7,"projectile":false,"growth":0.075,"angle":-0.63,"flight":"arc","radial":true,"action":"roar"}]},{"name":"エルディアス・異形","role":"nightfall","type":"アビスモード","desc":"弱長押しで四連撃。上必殺は敵を四段で空へ運ぶ。横必殺は溜めると攻撃を耐え、下必殺は着地で周囲を吹き飛ばす。近接ジャストガードで相手を時封。王命中かゲージ最大で全周強打「崩星・虚無天」が発動。","color":"#c397ff","dark":"#482563","base":2,"stats":{"regalia":3,"style":"heavy","size":1.12,"speed":4.15,"acc":0.57,"air":4.2,"weight":1.24,"reach":1.14,"airJumps":1,"gravity":0.55,"fall":17,"recover":14.7,"power":1.07},"tuning":[0,0.97,1.01,0.98],"specials":[{"label":"荊の王座","start":15,"active":21,"end":55,"r":29,"dmg":10,"k":7.2,"projectile":false,"growth":0.075,"angle":-1.25,"flight":"arc","mound":true},{"label":"深淵の掌","start":13,"active":7,"end":45,"r":43,"dmg":12.5,"k":8.6,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","holdMax":43,"reachOffset":15,"specialStyle":"fist"},{"label":"蝕の衛星","start":5,"active":15,"end":40,"r":40,"dmg":8,"k":6.6,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"float","lift":0.95,"drift":4.1},{"label":"墜星","start":11,"active":24,"end":46,"r":43,"dmg":6,"k":5.6,"projectile":false,"growth":0.075,"angle":1.3,"flight":"spike","dropSlam":true,"hip":true,"action":"royalDive"}]},{"name":"アウレリア","role":"weaver","type":"金針の織手","desc":"緋糸で相手を縫い止め、剣先を通す技の使い手。","color":"#ffb59c","dark":"#8d3541","base":0,"stats":{"regalia":4,"aurelia":1,"style":"balanced","size":0.99,"speed":5.93,"acc":0.9,"air":5.55,"weight":0.95,"reach":1.12,"airJumps":2,"recover":14.4,"power":1},"tuning":[0,1,1.05,1.01],"specials":[{"label":"緋糸の一針","start":8,"active":1,"end":27,"r":0,"dmg":6.2,"k":5,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":13,"boltLife":38,"boltRadius":9,"needle":true},{"label":"断ち鋏","start":5,"active":12,"end":30,"r":39,"dmg":3.4,"k":9.2,"projectile":false,"growth":0.107,"angle":-0.45,"flight":"arc","spinDash":true,"spinSpeed":8.6,"repeatEvery":4,"chainLink":true,"royalSeries":true,"upFinish":true},{"label":"天縫い","start":5,"active":10,"end":33,"r":46,"dmg":2.7,"k":9.2,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":1.03,"drift":5.1,"safe":5},{"label":"返し縫い","start":3,"active":19,"end":38,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","counter":true}]},{"name":"アウレリア・白鶴","role":"crane","type":"追憶の白鶴","desc":"風を纏う白鶴。","color":"#74f9df","dark":"#086863","base":0,"stats":{"regalia":5,"aurelia":2,"style":"swift","size":0.96,"speed":6.65,"acc":0.96,"air":6.8,"weight":0.87,"reach":1.02,"airJumps":4,"airJump":6.95,"recover":13.7,"gravity":0.49,"fall":14,"power":0.96},"tuning":[0,0.97,1,0.98],"specials":[{"label":"風切羽","start":8,"active":1,"end":28,"r":0,"dmg":4.3,"k":4.4,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":10.2,"boltLife":40,"boltRadius":8,"royalFan":true,"plume":true},{"label":"白鶴渡り","start":4,"active":12,"end":30,"r":39,"dmg":3,"k":8.6,"projectile":false,"growth":0.1,"angle":-0.45,"flight":"arc","spinDash":true,"spinSpeed":10.4,"repeatEvery":3,"chainLink":true,"royalSeries":true,"upFinish":true},{"label":"月の梭","start":5,"active":10,"end":33,"r":48,"dmg":3.8,"k":8.8,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"spiral","lift":0.98,"drift":7.5,"safe":4},{"label":"鏡羽の舞","start":3,"active":18,"end":36,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","ward":"reflect","action":"mirrorWing"}]},{"name":"アウレリア・六翼","role":"seraph","type":"日蝕の六翼","desc":"日蝕の力で戦場を包む。","color":"#ffdf8b","dark":"#503086","base":2,"stats":{"regalia":6,"aurelia":3,"style":"heavy","size":1.08,"speed":4.42,"acc":0.61,"air":4.7,"weight":1.17,"reach":1.16,"airJumps":2,"airJump":6.75,"gravity":0.54,"fall":15,"recover":14.1,"power":1.06},"tuning":[1,1.03,1.04,1.01],"specials":[{"label":"日蝕環","start":12,"active":1,"end":36,"r":0,"dmg":8,"k":5.8,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":8,"boltLife":76,"boltRadius":15,"boltStyle":"return","wingReturn":true,"eclipseRing":true},{"label":"星紡ぎ","start":10,"active":21,"end":43,"r":37,"dmg":14,"k":9.5,"projectile":false,"growth":0.107,"angle":-1.1,"flight":"arc","mound":true},{"label":"六翼昇天","start":5,"active":10,"end":33,"r":55,"dmg":2.7,"k":9.1,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"float","lift":1,"drift":4.7,"safe":4},{"label":"始まりの朝","start":12,"active":7,"end":42,"r":85,"dmg":13,"k":9.1,"projectile":false,"growth":0.11,"angle":-0.98,"flight":"arc","holdMax":40,"armor":true,"radial":true,"solar":true,"action":"sunrise"}]},{"name":"AZR","role":"azure","type":"銀翼騎士・長槍","desc":"長い槍の穂先で間合いを制する。通常必殺は溜め突き、横必殺は低い姿勢で一気に踏み込む。下必殺で飛び道具を返せる。","color":"#79bfff","dark":"#143980","base":0,"stats":{"banner":1,"style":"swift","size":1,"speed":6.2,"air":5.55,"weight":0.99,"reach":1.14,"airJumps":2,"recover":14.4},"tuning":[0,0.96,1.1,1],"specials":[{"label":"蒼天穿ち","start":10,"active":5,"end":34,"r":26,"dmg":10,"k":7,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","holdMax":40,"edge":"tip","reachOffset":42,"specialStyle":"blade"},{"label":"蒼嵐一騎","start":7,"active":6,"end":32,"r":25,"dmg":9,"k":7.6,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","dash":10,"edge":"tip","reachOffset":31,"specialStyle":"blade"},{"label":"銀翼翔","start":5,"active":10,"end":33,"r":32,"dmg":8,"k":6.2,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":1,"drift":5.9,"safe":3},{"label":"風車返し","start":4,"active":16,"end":36,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","ward":"reflect","action":"mirror"}]},{"name":"VLG","role":"cinder","type":"紅角騎士・大剣","desc":"通常必殺は攻撃を耐えながら溜める一撃。横必殺で火を走らせ、飛び越えた相手を上必殺の斬り上げで迎え撃つ。下必殺は着地で周囲を吹き飛ばす。","color":"#ff6450","dark":"#851724","base":2,"stats":{"banner":2,"style":"heavy","size":1.1,"speed":4.25,"air":4.2,"weight":1.22,"reach":1.16,"airJumps":1,"recover":15.2},"tuning":[1,1.02,1.02,1.02],"specials":[{"label":"赤熱断城","start":16,"active":7,"end":47,"r":53,"dmg":14,"k":9.4,"projectile":false,"growth":0.105,"angle":-0.45,"flight":"arc","holdMax":49,"armor":true,"specialStyle":"blade"},{"label":"焼け野の牙","start":13,"active":1,"end":39,"r":0,"dmg":8.5,"k":6,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":8,"boltLife":41,"boltRadius":12,"boltStyle":"ember","boltGravity":0.035},{"label":"熔鉄逆巻","start":5,"active":10,"end":33,"r":45,"dmg":12,"k":8.4,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":1,"drift":3.6},{"label":"落城の焔","start":9,"active":26,"end":48,"r":39,"dmg":7,"k":5.5,"projectile":false,"growth":0.075,"angle":1.31,"flight":"spike","dropSlam":true,"hip":true}]},{"name":"LCN","role":"veilblade","type":"白面の巡礼者・細剣","desc":"連続突きから、横必殺のすれ違い斬りへ。軽い身のこなしと下必殺のカウンターで相手の大振りを誘う。","color":"#b7e5cf","dark":"#22534d","base":0,"stats":{"banner":3,"style":"swift","size":0.98,"speed":6.8,"air":6.15,"weight":0.85,"airJumps":2,"recover":14},"tuning":[-1,0.92,1.02,0.96],"specials":[{"label":"盲目の三針","start":4,"active":11,"end":27,"r":29,"dmg":2.6,"k":3.1,"projectile":false,"growth":0.04,"angle":-0.45,"flight":"arc","repeatEvery":5,"reachOffset":18},{"label":"陽炎抜き","start":5,"active":9,"end":27,"r":30,"dmg":8,"k":6.7,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","spinDash":true,"spinSpeed":10.6,"specialStyle":"blade"},{"label":"天糸の剣","start":5,"active":10,"end":33,"r":31,"dmg":7,"k":6.6,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":1.04,"drift":4.4,"safe":5},{"label":"静寂の一拍","start":3,"active":10,"end":36,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","counter":true}]},{"name":"CRV","role":"corvid","type":"金嘴の騎士・鉤爪","desc":"黒羽を放ち、四度の空中ジャンプと下必殺の滑空で狙いを外す。横必殺は羽を畳んで突っ込む連続攻撃。","color":"#dba354","dark":"#473459","base":9,"stats":{"banner":4,"style":"swift","size":1.01,"speed":5.35,"air":6.5,"weight":0.89,"gravity":0.43,"airJumps":4,"airJump":6.7,"recover":13.2},"tuning":[0,0.95,1,0.96],"specials":[{"label":"黒羽の葬列","start":11,"active":1,"end":35,"r":0,"dmg":4.6,"k":4.8,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":9.6,"boltLife":37,"boltRadius":7,"royalFan":true,"plume":true},{"label":"烏羽時雨","start":6,"active":13,"end":34,"r":32,"dmg":3,"k":4.3,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","spinDash":true,"spinSpeed":7.9,"repeatEvery":6,"chainLink":true},{"label":"夜渡り","start":5,"active":10,"end":33,"r":35,"dmg":7,"k":6.1,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"spiral","lift":0.94,"drift":6.6},{"label":"風見の翼","start":4,"active":1,"end":21,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","action":"glide"}]},{"name":"LEO","role":"pennant","type":"緋旗の先鋒・戦槍","desc":"味方の先に飛び込む遊撃手。通常必殺で周囲を薙ぎ、横必殺の多段突進で押し込む。下必殺は敵の足元から槍を突き上げる。","color":"#ffd27a","dark":"#b12c30","base":0,"stats":{"banner":5,"style":"swift","size":0.96,"speed":6.45,"air":5.85,"weight":0.93,"airJumps":3,"airJump":7.1,"recover":14.3},"tuning":[0,0.97,1.04,0.98],"specials":[{"label":"旗槍円舞","start":6,"active":15,"end":36,"r":48,"dmg":3.1,"k":3.6,"projectile":false,"growth":0.04,"angle":-0.45,"flight":"arc","repeatEvery":7,"radial":true,"spin":true},{"label":"突破の号令","start":7,"active":12,"end":33,"r":37,"dmg":3.3,"k":4.8,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","spinDash":true,"spinSpeed":8.8,"repeatEvery":5,"chainLink":true},{"label":"緋燕跳","start":5,"active":10,"end":33,"r":37,"dmg":8,"k":6.9,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":1,"drift":6.5},{"label":"陣穿ち","start":11,"active":19,"end":41,"r":26,"dmg":8,"k":6.9,"projectile":false,"growth":0.075,"angle":-1.3,"flight":"arc","mound":true}]},{"name":"GRN","role":"bulwark","type":"灰狼の殿衛・剣盾","desc":"重い盾を構えて踏み込む近接型。通常必殺で敵を押し返し、横必殺で距離を詰める。下必殺で大技を受け流し、反撃に転じる。","color":"#c4cfdd","dark":"#455673","base":2,"stats":{"banner":6,"style":"heavy","size":1.06,"speed":4.65,"air":4.65,"weight":1.16,"airJumps":2,"recover":14.65},"tuning":[0,0.97,0.98,1],"specials":[{"label":"狼門の盾","start":8,"active":6,"end":30,"r":36,"dmg":8,"k":8.1,"projectile":false,"growth":0.075,"angle":-0.22,"flight":"arc","holdMax":23,"armor":true},{"label":"灰狼の進軍","start":9,"active":9,"end":36,"r":37,"dmg":10,"k":7.6,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","spinDash":true,"spinSpeed":7.1},{"label":"城壁越え","start":5,"active":10,"end":33,"r":42,"dmg":9,"k":7.5,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":1.01,"drift":4.7,"safe":4},{"label":"殿の誓い","start":5,"active":15,"end":41,"r":0,"dmg":0,"k":0,"projectile":false,"growth":0.075,"angle":-0.45,"flight":"arc","counter":true}]},{"name":"SLV","role":"yew","type":"森番の射手・長弓","desc":"通常必殺は速い直射、横必殺は弧を描く爆矢。下必殺の回転蹴りで間合いを作り直す。接近される前に狙いたい。","color":"#a4e889","dark":"#28644d","base":1,"stats":{"banner":7,"style":"swift","size":0.94,"speed":6,"air":5.9,"weight":0.86,"airJumps":2,"recover":14.1},"tuning":[-1,0.94,0.94,0.95],"specials":[{"label":"一葉抜き","start":8,"active":1,"end":28,"r":0,"dmg":6.2,"k":5.2,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":15.8,"boltLife":36,"boltRadius":6,"boltStyle":"ray"},{"label":"夕立の火矢","start":16,"active":1,"end":44,"r":0,"dmg":9,"k":7.1,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":9.3,"boltLife":49,"boltRadius":9,"boltVy":-4.5,"boltGravity":0.27,"blast":42},{"label":"梢渡り","start":5,"active":10,"end":33,"r":29,"dmg":6,"k":5.8,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"arc","lift":1.02,"drift":7.3},{"label":"鹿追い旋","start":5,"active":7,"end":29,"r":42,"dmg":7.5,"k":6.6,"projectile":false,"growth":0.075,"angle":-0.72,"flight":"arc","radial":true,"spin":true}]},{"name":"MIR","role":"orbis","type":"星環の導師・天球杖","desc":"通常必殺は戻ってくる星環。横必殺は低速の雷球を放つ。下必殺で敵を引き寄せて打ち上げ、上必殺で空へ追う。","color":"#79edff","dark":"#28469c","base":1,"stats":{"banner":8,"style":"balanced","size":0.98,"speed":4.8,"air":5.35,"gravity":0.44,"weight":0.9,"airJumps":2,"recover":14.6},"tuning":[1,1.01,1.03,1],"specials":[{"label":"星環回帰","start":12,"active":1,"end":35,"r":0,"dmg":6,"k":5.1,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":8.4,"boltLife":75,"boltRadius":12,"boltStyle":"return","wingReturn":true,"moonRing":true},{"label":"雷雲の種","start":15,"active":1,"end":42,"r":0,"dmg":9,"k":6.9,"projectile":true,"growth":0.075,"angle":-0.45,"flight":"arc","boltSpeed":5.8,"boltLife":70,"boltRadius":15,"blast":46},{"label":"星階浮遊","start":5,"active":15,"end":40,"r":34,"dmg":7.5,"k":6.3,"projectile":false,"growth":0.075,"angle":-1.4,"flight":"arc","recoverMode":"float","lift":0.96,"drift":4.9},{"label":"極星の井戸","start":20,"active":7,"end":46,"r":51,"dmg":9.5,"k":7.5,"projectile":false,"growth":0.075,"angle":-1.34,"flight":"arc","pull":168,"radial":true}]}];
for(const x of ARENA_ADDITIONS)FIGHTERS.push({...FIGHTERS[x.base],...x.stats,name:x.name,role:x.role,type:x.type,desc:x.desc,color:x.color,dark:x.dark,arenaNew:true});
const RELAY_FORMS=[FIGHTERS[11],{...FIGHTERS[11],color:'#c8b288',dark:'#77634f',style:'balanced',speed:4.25,acc:.54,jump:10.6,air:4.15,airAcc:.34,gravity:.53,fall:16.4,recover:13.3,weight:1.01,reach:.93,power:.87,airJumps:2,airJump:7.7},{...FIGHTERS[11],color:'#93e3e0',dark:'#467985',style:'swift',speed:8.15,acc:1.12,jump:10.6,air:5.7,airAcc:.58,gravity:.48,fall:15.8,recover:13.8,weight:.78,reach:.86,power:.86,airJumps:2,airJump:7.0}];
const RELAY_NAMES=['霧灯','錆筒','疾輪'];
const NOVA_BEAST={...FIGHTERS[6],color:'#ffca76',dark:'#8d4737',speed:4.4,acc:.53,jump:10.9,air:4.3,airAcc:.36,gravity:.82,fall:25,recover:14.2,weight:1.28,reach:1.17,power:1.12,style:'heavy',airJumps:1,airJump:9.5};
const NOVA_BASE_NORMALS={jab:[3,4,12,3.7,3.4,.047,-48,27],side:[4,5,16,5.2,4.4,.061,-46,34],up:[4,6,16,5.8,4.5,.052,-82,36],down:[5,4,16,4.9,4.1,.045,-64,35],dash:[5,7,22,7.6,5.7,.067,-46,39],an:[4,8,21,5.7,4.7,.059,-62,37],af:[5,5,21,7.0,5.4,.078,-40,38],ab:[6,5,24,8.8,6.7,.095,-22,39],au:[4,6,18,6.2,4.7,.06,-85,35],ad:[7,6,25,7.1,5.8,.075,75,38],hs:[13,6,34,13.2,9.7,.12,-30,51],hu:[12,7,32,12.6,9.4,.114,-83,49],hd:[12,7,34,12.1,9.4,.115,-16,50]};
const NOVA_BEAST_NORMALS={jab:[6,4,20,6.5,5.4,.072,-13,34],side:[9,5,26,10.1,7.4,.103,-17,48],up:[8,6,28,10.4,7.5,.098,-76,47],down:[8,6,27,9.0,6.7,.086,-10,46],dash:[10,8,32,11.8,8.6,.109,-23,52],an:[8,8,32,10.3,7.1,.09,-31,48],af:[11,6,35,13.1,9.2,.12,-26,52],ab:[10,5,35,13.8,10.2,.132,-15,51],au:[9,6,32,11.5,8,.104,-84,47],ad:[12,7,39,13.6,9.4,.113,85,48],hs:[19,6,46,20.2,14,.15,-15,63],hu:[18,7,45,19.0,13.2,.144,-86,60],hd:[16,8,44,17.6,12.1,.137,65,61]};
const NOVA_BASE_FLIGHT={jab:['pop',-49,-64,.86,.78],side:['scoop',-57,-66,.94,.86],up:['scoop',-84,-89,.95,.88],down:['pop',-70,-65,.91,.81],dash:['arc',-48,-33,.98,1],an:['pop',-64,-52,.94,.87],af:['arc',-42,-32,.96,.97],ab:['drive',-18,-10,1,1.04],au:['scoop',-88,-85,.96,.91],ad:['spike',75,87,.96,1],hs:['arc',-33,-20,1,1.05],hu:['lift',-84,-89,1,1],hd:['sweep',-15,-7,1,1.02]};
const NOVA_BEAST_FLIGHT={jab:['drive',-14,-7,1,.95],side:['drive',-13,-6,1,1.04],up:['lift',-76,-87,1,1],down:['sweep',-9,-4,1,1.06],dash:['drive',-21,-12,1,1],an:['arc',-30,-42,1,1],af:['arc',-29,-19,1,1.05],ab:['drive',-12,-4,1,1.1],au:['lift',-86,-90,1,1.04],ad:['spike',85,90,1,1.07],hs:['drive',-12,-5,1,1.09],hu:['lift',-86,-90,1,1.03],hd:['bounce',60,78,1,1.03]};
// start, active duration, total frames, damage, base launch, launch growth per %, angle degrees, radius
// ground: jab/side/up/down/dash; air: neutral/front/back/up/down; heavy: side/up/down
const NORMALS=[
{jab:[2,4,10,3.4,3.0,.045,-27,24],side:[4,5,14,5.5,4.4,.055,-35,36],up:[3,6,15,5.4,4.6,.042,-83,35],down:[4,4,13,4.8,3.8,.044,-56,35],dash:[4,8,21,7,5.1,.065,-43,36],an:[3,9,19,5.8,4.5,.058,-49,35],af:[5,6,20,7.2,5.2,.075,-32,36],ab:[5,4,22,9.6,7.2,.104,-20,36],au:[3,6,17,5.9,4.3,.053,-85,36],ad:[6,6,23,6.5,5.3,.072,65,35],hs:[12,5,32,13.8,10,.13,-26,51],hu:[11,6,31,12.8,9.7,.116,-81,49],hd:[11,7,32,12.4,9.9,.12,-13,49]},
{jab:[4,4,15,3.8,3.8,.045,-19,24],side:[6,3,23,5.1,4.0,.063,-13,32],up:[6,5,21,6.3,5.1,.066,-75,35],down:[7,5,22,5.5,4.2,.058,-40,34],dash:[7,7,29,7.4,6.1,.074,-35,39],an:[5,7,24,6.4,5.4,.067,-37,35],af:[7,5,28,7.4,6.3,.086,-22,35],ab:[7,5,27,8,6.8,.093,-28,35],au:[5,6,23,6.5,5.3,.08,-80,33],ad:[8,5,31,8.1,6.7,.09,73,37],hs:[16,5,40,14.4,11,.137,-24,51],hu:[15,8,39,13.6,10.4,.12,-85,49],hd:[14,6,37,12.7,10,.119,-16,51]},
{jab:[6,5,21,6.2,5,.07,-18,31],side:[8,6,24,9.3,6.6,.1,-25,48],up:[9,7,27,9.8,7,.09,-80,47],down:[7,6,26,8.4,6.3,.08,-16,45],dash:[10,9,34,12,8.7,.101,-32,50],an:[8,10,34,10.6,7.3,.085,-40,49],af:[10,6,33,12.6,8.7,.114,-28,51],ab:[10,5,36,13.6,10,.135,-19,50],au:[9,7,31,10,7.5,.098,-83,48],ad:[13,6,38,14,9.2,.105,80,49],hs:[19,7,47,21,14.3,.152,-27,63],hu:[18,7,45,19.8,13.8,.15,-83,60],hd:[17,8,45,18.2,13,.144,-12,62]},
{jab:[4,3,16,3.6,3.9,.044,-25,26],side:[7,5,24,6.8,5.5,.064,-15,43],up:[5,7,22,6.6,5.1,.057,-78,40],down:[6,6,22,6.7,4.7,.057,-53,41],dash:[8,8,31,8.5,6.3,.077,-41,42],an:[5,8,26,6.9,5.3,.066,-45,42],af:[6,6,27,7.5,5.7,.073,-29,44],ab:[8,5,30,8.3,7.2,.103,-22,42],au:[5,7,23,6.8,5.4,.063,-81,40],ad:[8,7,29,8.4,6.8,.08,68,43],hs:[17,6,43,15.6,11.1,.13,-23,56],hu:[16,7,41,14.2,11,.127,-84,54],hd:[15,6,39,13.8,10.4,.122,-13,54]},
{jab:[4,5,17,5.5,3.9,.044,-24,29],side:[6,6,22,8.0,5.3,.071,-42,42],up:[6,7,23,8.4,5.6,.063,-87,41],down:[5,5,21,6.7,4.8,.045,-65,39],dash:[7,8,27,9.9,7.0,.086,-33,44],an:[6,8,27,8.2,5.9,.075,-38,43],af:[8,5,30,9.5,6.6,.091,-32,44],ab:[7,5,28,10.4,7.7,.102,-26,43],au:[6,6,24,8.6,5.6,.064,-86,42],ad:[10,6,32,11,7.5,.1,79,43],hs:[17,6,43,16.6,11.9,.132,-24,56],hu:[16,7,43,15.8,11.3,.125,-83,53],hd:[15,7,41,15.1,11.2,.126,-19,55]},
{jab:[3,4,13,4,3.5,.044,-32,26],side:[5,5,17,6,4.5,.056,-48,37],up:[4,7,18,6.5,4.9,.055,-90,37],down:[5,5,18,5.5,4.2,.05,-65,38],dash:[5,8,25,7.9,6.0,.069,-49,40],an:[4,10,22,6,4.4,.054,-65,42],af:[5,6,21,7.5,5.3,.069,-40,39],ab:[6,5,24,8.6,6.4,.091,-31,40],au:[4,6,20,6.6,4.8,.054,-88,38],ad:[7,6,26,7.8,6.4,.078,72,41],hs:[14,6,36,14,10.0,.12,-36,54],hu:[13,7,34,14.4,10.2,.118,-88,52],hd:[13,7,35,13.5,9.8,.112,-23,51]}
,NOVA_BASE_NORMALS
];

// New original frame tables: [startup, active, total, damage, base, growth, angle, radius].
NORMALS.push(
{jab:[5,4,18,3.9,3.9,.049,-25,27],side:[7,5,25,6.4,5.1,.069,-22,39],up:[6,6,23,6.9,5.2,.059,-81,39],down:[7,5,24,5.7,4.7,.06,-48,36],dash:[8,7,29,8.3,6.1,.079,-35,42],an:[6,8,25,6.3,5.3,.066,-39,39],af:[8,6,28,8.1,6.2,.087,-28,40],ab:[8,5,29,9.1,7.0,.099,-19,39],au:[6,6,24,6.9,5.4,.067,-82,39],ad:[9,6,30,8.9,6.7,.092,76,42],hs:[17,6,43,15.3,10.9,.126,-23,53],hu:[16,7,42,14.7,10.6,.126,-84,52],hd:[16,6,40,13.9,10.1,.121,-18,53]},
{jab:[5,3,18,3.1,3.2,.043,-36,24],side:[12,4,35,8.4,5.9,.079,-14,25],up:[8,5,26,6.6,5.0,.065,-82,39],down:[8,5,24,5.9,4.5,.054,-53,37],dash:[10,6,34,7.7,5.9,.072,-42,38],an:[6,7,25,5.7,4.6,.059,-53,37],af:[11,5,32,8.1,6.0,.085,-20,26],ab:[10,5,31,8.9,6.9,.094,-24,26],au:[7,6,24,6.3,5.1,.065,-85,38],ad:[9,6,30,8.2,6.1,.081,78,40],hs:[22,5,52,16.6,11.5,.139,-15,30],hu:[17,7,42,14.1,10.3,.124,-86,52],hd:[18,6,43,13.9,10.4,.123,-20,52]},
{jab:[3,3,12,2.8,3.1,.042,-42,25],side:[4,4,16,4.6,3.9,.054,-45,32],up:[4,5,16,4.8,4.1,.046,-83,34],down:[5,4,17,4.2,3.7,.043,-61,32],dash:[5,6,22,6.0,4.8,.059,-38,35],an:[3,7,18,4.7,4.1,.051,-50,34],af:[4,5,18,5.4,4.7,.066,-34,33],ab:[5,4,21,7.0,5.9,.086,-21,34],au:[4,5,18,5.1,4.3,.052,-85,34],ad:[7,5,24,6.1,4.9,.067,74,35],hs:[13,5,34,11.8,8.8,.112,-25,45],hu:[12,6,33,11.2,8.5,.108,-83,45],hd:[12,6,34,10.8,8.3,.106,-14,45]});

// Flight profiles are independent of hitbox size and damage. Angle interpolation
// uses the target's accumulated damage; all data is original.
const FLIGHT={
 slide:{name:'地上押し出し',drag:.86,gravity:1,stun:.83,airDrag:.94},
 pop:{name:'小浮かせ',drag:.86,gravity:.94,stun:1.18,airDrag:.92},
 scoop:{name:'追撃打ち上げ',drag:.91,gravity:.9,stun:1.12,airDrag:.95},
 pull:{name:'引き寄せ',drag:.86,gravity:.93,stun:1.08,airDrag:.91},
 drive:{name:'低空横飛び',drag:.99,gravity:1.03,stun:1.03,airDrag:.985},
 arc:{name:'斜め吹き飛ばし',drag:.982,gravity:.96,stun:1,airDrag:.982},
 lift:{name:'高空打ち上げ',drag:.93,gravity:.85,stun:1.13,airDrag:.996},
 spike:{name:'急降下メテオ',drag:.96,gravity:1.25,stun:1.02,airDrag:.99,bounce:true},
 bounce:{name:'地面バウンド',drag:.96,gravity:1.19,stun:1.08,airDrag:.99,bounce:true},
 sweep:{name:'低い払い飛ばし',drag:.985,gravity:1.08,stun:1.04,airDrag:.98}
};
// [flight profile, low damage angle, high damage angle, base multiplier, growth multiplier].
// 0 degrees outward, -90 upwards, +90 downwards. Pull reverses direction while low damage.
const LAUNCHES=[
 {jab:['slide',0,-10,.85,.68],side:['pop',-52,-43,.87,.85],up:['scoop',-84,-88,.97,.80],down:['scoop',-67,-56,.86,.78],dash:['arc',-47,-35,.96,1],an:['pop',-65,-53,.9,.86],af:['arc',-44,-27,1,1],ab:['drive',-13,-7,1,1.08],au:['scoop',-88,-84,.97,.90],ad:['spike',73,82,.95,1.05],hs:['drive',-16,-9,1,1.12],hu:['lift',-87,-89,1,1],hd:['sweep',-10,-5,1,1.08]},
 {jab:['slide',0,-9,.9,.68],side:['drive',-5,-12,.91,.90],up:['pop',-67,-78,.95,.87],down:['pop',-43,-61,.9,.85],dash:['arc',-31,-40,.96,1],an:['arc',-38,-55,.97,.92],af:['drive',-11,-14,1,1],ab:['arc',-34,-42,1,1],au:['lift',-77,-87,.94,1],ad:['spike',55,72,.95,1],hs:['drive',-9,-5,1,1.08],hu:['lift',-72,-85,1,1],hd:['bounce',42,63,.88,.95]},
 {jab:['drive',-8,-19,1,.91],side:['drive',-22,-10,1,1.06],up:['lift',-73,-79,1,1],down:['sweep',-7,-4,.97,1.06],dash:['drive',-17,-12,1,1.01],an:['arc',-34,-47,1,.98],af:['arc',-42,-34,1,1.04],ab:['drive',-6,-4,1,1.1],au:['lift',-84,-90,1,1],ad:['spike',84,90,1,1.13],hs:['drive',-4,-3,1,1.08],hu:['lift',-90,-90,1,1.04],hd:['bounce',55,79,.98,1.03]},
 {jab:['pop',-76,-64,.83,.72],side:['sweep',-11,-6,.96,.94],up:['scoop',-76,-82,.94,.83],down:['scoop',-59,-70,.9,.8],dash:['arc',-54,-45,.94,.95],an:['pop',-66,-49,.87,.86],af:['drive',-17,-9,.96,1],ab:['arc',-48,-33,1,1],au:['scoop',-86,-90,.96,.88],ad:['bounce',43,67,.96,1],hs:['arc',-43,-29,1,1.03],hu:['lift',-79,-88,1,1.04],hd:['sweep',-14,-6,1,1.05]},
 {jab:['pull',-30,-40,.77,.58],side:['pop',-69,-54,.94,.83],up:['scoop',-89,-86,.98,.83],down:['pull',-56,-67,.87,.73],dash:['arc',-38,-29,1,1],an:['pop',-57,-64,.91,.84],af:['arc',-36,-27,1,1],ab:['drive',-12,-7,1,1.08],au:['scoop',-90,-84,.94,.86],ad:['spike',69,83,1,1.06],hs:['arc',-36,-23,1,1.10],hu:['lift',-83,-90,1,1.04],hd:['bounce',47,70,.95,1.08]},
 {jab:['pop',-58,-68,.83,.76],side:['scoop',-65,-74,.90,.85],up:['scoop',-90,-89,.96,.84],down:['pop',-79,-65,.92,.80],dash:['arc',-59,-48,.96,.97],an:['scoop',-75,-83,.92,.82],af:['arc',-51,-38,.96,.96],ab:['drive',-21,-12,1,1.03],au:['lift',-90,-86,.96,.91],ad:['spike',68,79,.97,1.02],hs:['arc',-51,-36,1,1.04],hu:['lift',-89,-90,1,1],hd:['sweep',-13,-5,1,1.05]}
,NOVA_BASE_FLIGHT
];

// Explicit, individually tuned flight profiles for new roster.
LAUNCHES.push(
{jab:['slide',-3,-13,.87,.75],side:['drive',-20,-11,.96,1],up:['scoop',-83,-89,.95,.91],down:['pop',-56,-62,.9,.85],dash:['arc',-42,-33,1,1],an:['arc',-48,-39,.96,.95],af:['arc',-28,-21,1,1],ab:['drive',-16,-9,1,1.06],au:['lift',-82,-89,.95,1],ad:['spike',74,86,1,1],hs:['drive',-19,-9,1,1.03],hu:['lift',-84,-89,1,1],hd:['sweep',-14,-6,1,1]},
{jab:['pop',-47,-58,.85,.74],side:['drive',-12,-6,1,1],up:['scoop',-82,-88,.94,.88],down:['pop',-54,-64,.9,.82],dash:['arc',-41,-31,.96,1],an:['pop',-56,-63,.94,.85],af:['drive',-20,-11,1,1],ab:['drive',-13,-7,1,1.04],au:['scoop',-87,-89,.96,.9],ad:['spike',78,87,1,1],hs:['drive',-11,-5,1,1.07],hu:['lift',-85,-90,1,1],hd:['sweep',-18,-8,1,1]},
{jab:['pop',-48,-65,.85,.72],side:['scoop',-56,-65,.9,.85],up:['scoop',-85,-89,.94,.85],down:['pop',-63,-69,.87,.79],dash:['arc',-44,-34,.97,.96],an:['pop',-62,-53,.92,.85],af:['arc',-38,-32,.97,.96],ab:['drive',-18,-10,1,1.02],au:['scoop',-89,-86,.94,.88],ad:['spike',74,84,.95,.98],hs:['arc',-27,-17,1,1],hu:['lift',-83,-89,1,1],hd:['sweep',-15,-7,1,1]});
// Individual frame/trajectory tables for new fighters and alternate relay bodies.
function tuneTable(base,dt,damage,reach,force){return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,[Math.max(2,v[0]+dt),v[1],Math.max(v[0]+dt+v[1]+2,v[2]+dt*2),+(v[3]*damage).toFixed(2),+(v[4]*force).toFixed(2),+(v[5]*force).toFixed(4),v[6],Math.round(v[7]*reach)]]))}
function tuneFlight(base,mul){return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,[v[0],v[1],v[2],v[3]*mul,v[4]*mul]]))}
NORMALS.push(tuneTable(NORMALS[3],1,.94,1.03,.94),tuneTable(NORMALS[6],1,1.04,1.08,.98),tuneTable(NORMALS[9],1,1.12,1.06,.94));
LAUNCHES.push(tuneFlight(LAUNCHES[3],.98),tuneFlight(LAUNCHES[6],1.03),tuneFlight(LAUNCHES[9],.94));
NORMALS.push(tuneTable(NORMALS[0],1,.90,.89,1.03),tuneTable(NORMALS[4],1,.99,.97,.94),tuneTable(NORMALS[9],2,1.01,1.02,1.07),tuneTable(NORMALS[3],2,.82,.83,.95),tuneTable(NORMALS[2],-1,.91,1.08,.91));
LAUNCHES.push(tuneFlight(LAUNCHES[0],.89),tuneFlight(LAUNCHES[4],1.01),tuneFlight(LAUNCHES[9],1.03),tuneFlight(LAUNCHES[3],.86),tuneFlight(LAUNCHES[2],1.10));
NORMALS.push(tuneTable(NORMALS[0],2,.67,.86,.80),tuneTable(NORMALS[4],-1,.94,1.01,.90),tuneTable(NORMALS[3],3,1.02,1.01,.97),tuneTable(NORMALS[6],2,.94,1.14,.97),tuneTable(NORMALS[2],1,.92,1.14,.90),tuneTable(NORMALS[9],1,.91,.84,1.04),tuneTable(NORMALS[7],2,.95,1.06,.95));
LAUNCHES.push(tuneFlight(LAUNCHES[0],.83),tuneFlight(LAUNCHES[4],.98),tuneFlight(LAUNCHES[3],.95),tuneFlight(LAUNCHES[6],1.04),tuneFlight(LAUNCHES[2],.96),tuneFlight(LAUNCHES[9],.93),tuneFlight(LAUNCHES[7],.97));
// TKH retains high payoff, but slow commitments are punishable.
NORMALS[2]=Object.fromEntries(Object.entries(NORMALS[2]).map(([key,v])=>{let d=key.startsWith('h')?4:2;return [key,[v[0]+d,v[1],v[2]+d+2,v[3]*.90,v[4]*.90,v[5]*.91,v[6],v[7]]]}));
const RELAY_NORMALS=[
{jab:[6,4,17,3.1,2.8,.039,-60,24],side:[8,5,24,4.7,4,.05,-54,30],up:[6,6,21,4.5,3.7,.043,-88,32],down:[8,4,23,4.2,3.5,.04,-65,29],dash:[10,7,29,5.4,4.4,.057,-51,34],an:[5,7,23,4.6,3.8,.048,-67,34],af:[7,6,26,5.1,4.2,.058,-44,34],ab:[9,4,29,6.4,5.1,.068,-30,35],au:[6,6,24,4.6,3.9,.048,-84,32],ad:[10,5,32,5.8,4.9,.06,72,30],hs:[17,5,43,11,8,.088,-35,43],hu:[16,5,40,10.8,7.9,.086,-85,42],hd:[17,6,44,10,7.7,.083,-23,43]},
{jab:[7,3,20,2.8,2.6,.035,-24,22],side:[8,4,25,4,3.6,.042,-21,28],up:[9,5,29,4.5,3.6,.043,-80,29],down:[6,4,23,3.7,3.1,.038,-30,27],dash:[11,5,31,5,4.1,.051,-34,31],an:[8,5,28,4.4,3.7,.044,-45,28],af:[9,4,29,5.3,4.5,.055,-26,30],ab:[8,4,27,5.6,4.6,.056,-29,29],au:[10,4,29,4.6,3.9,.044,-82,30],ad:[12,4,34,5.5,4.3,.054,75,29],hs:[19,5,47,10.7,8.2,.09,-21,40],hu:[20,6,48,11.3,8.3,.084,-84,41],hd:[18,6,45,10.5,7.8,.082,-16,40]},
{jab:[3,3,14,2.6,2.5,.034,-36,21],side:[5,4,20,3.9,3.2,.04,-39,26],up:[5,4,19,3.8,3.1,.038,-84,27],down:[5,4,20,3.7,3.1,.039,-34,26],dash:[5,6,24,5.7,4.6,.057,-36,30],an:[4,6,20,3.8,3.2,.04,-48,28],af:[6,4,23,4.6,4,.052,-43,28],ab:[7,4,26,5.2,4.4,.057,-27,29],au:[5,4,20,3.9,3.2,.04,-82,26],ad:[8,4,27,4.9,4.2,.055,74,27],hs:[14,5,37,10,7.5,.084,-29,38],hu:[15,5,39,9.7,7.2,.079,-83,37],hd:[13,6,37,9.6,7.1,.078,-17,39]}];
// Offset poor reach with purposeful aerial and melee payoff; form identities remain separate.
for(const [i,keys] of [[0,['an','af','ab','au','ad','hu']],[1,['hs','hu','hd','side']],[2,['dash','af','ab','hs']]])for(const k of keys){let v=RELAY_NORMALS[i][k];v[3]*=1.23;v[4]*=1.19;v[5]*=1.18;v[7]+=4}
for(const [i,keys] of [[0,['jab','side','up']],[1,['jab','up','an']],[2,['jab','side','up']]])for(const k of keys){let v=RELAY_NORMALS[i][k];v[0]=Math.max(3,v[0]-1);v[2]-=2;v[7]+=3}
for(const table of RELAY_NORMALS)for(const k of ['hs','hu','hd']){let v=table[k];v[4]*=1.12;v[5]*=1.14}
const relayProfiles=['pop','arc','scoop','slide','arc','pop','arc','drive','lift','spike','drive','lift','sweep'];
const RELAY_FLIGHTS=RELAY_NORMALS.map((table,i)=>Object.fromEntries(Object.entries(table).map(([key,v],j)=>[key,[relayProfiles[j],v[6],v[6]+([2,0,-3][i]),1,.93]])));
NORMALS[11]=RELAY_NORMALS[0];LAUNCHES[11]=RELAY_FLIGHTS[0];
for(const x of ARENA_ADDITIONS){NORMALS.push(tuneTable(NORMALS[x.base],...x.tuning));LAUNCHES.push(tuneFlight(LAUNCHES[x.base],1));}
const SPELLS=[
{name:'閃光弾',cost:16,dmg:7.2,k:5.7,growth:.07,speed:12,r:8,life:52,angle:-.2,flight:'drive',start:8,end:26},
{name:'氷槍',cost:27,dmg:11,k:7.6,growth:.098,speed:8.2,r:14,life:78,angle:-.75,flight:'arc',start:13,end:35},
{name:'破城炎',cost:42,dmg:18,k:12.4,growth:.133,speed:5.3,r:21,life:98,angle:-.25,flight:'drive',start:21,end:49},
{name:'星紋陣',cost:24,dmg:4.1,k:3.1,growth:.035,speed:7,r:9,life:45,angle:-1.1,flight:'scoop',start:12,end:33,style:'fieldSeed'}
];

const STAGES=[
{name:'CITADEL ROOF',layout:'標準 · 左右2台',theme:'castle',sky:['#161d2e','#485b6c','#877f7d'],ground:'#596471',trim:'#d1d2b6',platforms:[{x:228,y:379,w:504,h:38,main:true},{x:265,y:284,w:174,h:12},{x:521,y:284,w:174,h:12}]},
{name:'ASHEN COURT',layout:'広め · 中央1台',theme:'ash',sky:['#3c2c40','#7f5358','#bd9178'],ground:'#76616a',trim:'#e2b980',platforms:[{x:174,y:380,w:612,h:38,main:true},{x:407,y:263,w:146,h:12}]},
{name:'MOON SANCTUM',layout:'狭め · 3台',theme:'grove',sky:['#182139','#435a70','#777c8b'],ground:'#506176',trim:'#b9d5e4',platforms:[{x:263,y:390,w:434,h:39,main:true},{x:159,y:310,w:137,h:12},{x:664,y:310,w:137,h:12},{x:405,y:223,w:150,h:12}]},
{name:'IRON DUNES',layout:'標準 · 浮遊台なし',theme:'dunes',sky:['#24232c','#77584f','#b58a65'],ground:'#74615e',trim:'#e7c698',platforms:[{x:210,y:386,w:540,h:42,main:true}]},
{name:'FROST CAUSEWAY',layout:'特大 · 左右2台',theme:'frost',sky:['#192b3b','#45616d','#91aeb6'],ground:'#506a7b',trim:'#c6e5e9',platforms:[{x:105,y:388,w:750,h:42,main:true},{x:176,y:285,w:176,h:12},{x:608,y:285,w:176,h:12}]},
{name:'VIOLET VAULT',layout:'標準 · 中央低台＋左右高台',theme:'vault',sky:['#211b35','#504269','#82739b'],ground:'#665774',trim:'#dfc4eb',platforms:[{x:220,y:395,w:520,h:40,main:true},{x:393,y:317,w:174,h:12},{x:225,y:238,w:144,h:12},{x:591,y:238,w:144,h:12}]}];
// Stage hazard profiles are symmetric and evaluated from the authoritative game frame.
const STAGE_GIMMICKS=[
 {label:'左右の台が横移動',moving:{1:[42,0],2:[-42,0]}},
 {label:'お散歩MOB',mobs:true},
 {label:'左右の台が消えて復活',vanishing:[1,2]},
 {label:'お散歩MOB',mobs:true},
 {label:'左右の台が昇降',moving:{1:[0,46],2:[0,46]}},
 {label:'中央の台が消える＋MOB',vanishing:[1],mobs:true}
];
const VANISH_CYCLE=420,VANISH_WARNING=240,VANISH_START=300;
const HIDDEN_FIGHTERS=[{id:6,ko:3,level:1},{id:8,ko:8,level:1},{id:10,ko:15,level:2},{id:11,ko:25,level:2},{id:12,ko:40,level:2},{id:13,ko:48,level:1},{id:14,ko:56,level:1},{id:15,ko:64,level:1},{id:16,ko:72,level:2},{id:17,ko:80,level:2}].map((a,i)=>({...a,comments:[5,12,22,35,55,65,75,85,95,110][i],likes:[3,7,12,18,25,30,35,40,45,50][i],athletic:[1,2,3,5,8,10,12,14,16,18][i]})).concat([{"id":18,"ko":85,"level":1,"comments":115,"likes":53,"athletic":19},{"id":19,"ko":90,"level":1,"comments":120,"likes":56,"athletic":20},{"id":20,"ko":95,"level":1,"comments":125,"likes":60,"athletic":21},{"id":21,"ko":100,"level":1,"comments":135,"likes":64,"athletic":22},{"id":22,"ko":110,"level":1,"comments":145,"likes":68,"athletic":24},{"id":23,"ko":120,"level":1,"comments":155,"likes":72,"athletic":26},{"id":24,"ko":130,"level":1,"comments":165,"likes":76,"athletic":28},{"id":25,"level":1,"ko":5,"comments":8,"likes":5,"athletic":1},{"id":26,"level":1,"ko":11,"comments":16,"likes":9,"athletic":3},{"id":27,"level":1,"ko":19,"comments":28,"likes":15,"athletic":4},{"id":28,"level":1,"ko":32,"comments":44,"likes":21,"athletic":6},{"id":29,"level":1,"ko":44,"comments":60,"likes":27,"athletic":9},{"id":30,"level":1,"ko":52,"comments":70,"likes":32,"athletic":11},{"id":31,"level":1,"ko":60,"comments":80,"likes":38,"athletic":13},{"id":32,"level":1,"ko":68,"comments":90,"likes":43,"athletic":15},{"id":33,"level":1,"ko":76,"comments":102,"likes":48,"athletic":17},{"id":34,"level":1,"ko":105,"comments":140,"likes":66,"athletic":23},{"id":35,"level":1,"ko":125,"comments":160,"likes":74,"athletic":27},{"id":42,"level":1,"ko":3,"comments":6,"likes":3,"athletic":2},{"id":43,"level":1,"ko":7,"comments":14,"likes":7,"athletic":4},{"id":44,"level":1,"ko":12,"comments":24,"likes":12,"athletic":6},{"id":45,"level":1,"ko":17,"comments":34,"likes":17,"athletic":8},{"id":46,"level":1,"ko":23,"comments":46,"likes":23,"athletic":10},{"id":47,"level":1,"ko":29,"comments":58,"likes":29,"athletic":12},{"id":48,"level":1,"ko":37,"comments":74,"likes":37,"athletic":14},{"id":49,"level":1,"ko":46,"comments":92,"likes":46,"athletic":16}]).filter(a=>a.id>=16).sort((a,b)=>a.ko-b.ko);
function challengeReady(ch,stats){return (stats.totalKo||0)>=ch.ko||(stats.comments||0)>=ch.comments||(stats.likes||0)>=ch.likes||(stats.athletic||0)>=ch.athletic}
function landscape(name,layout,base,width,tiles,details){
 return {...STAGES[base],...details,name,layout,width,height:width*9/16,base,
  platforms:tiles.map(([x,y,w,h],i)=>({x,y,w,h:h||12,solid:!!h,main:i===0}))}
}
function wallKickUser(f){
 return ['rush','morph','wing','chain','martial','glider','trickdog','flameform','cat','weasel','mouse','tiger','parrot','goblin'].includes(f.role)
}
function tryWallKick(m,p,consume){
 if(!m.stage.width||p.ground||p.wallKickLock>0||!p.buffer.jump||!wallKickUser(p.f))return false;
 for(const pl of m.stage.platforms){
  if(!pl.solid||p.y<pl.y+5||p.y>pl.y+pl.h+34)continue;
  const side=p.x<pl.x?-1:p.x>pl.x+pl.w?1:0;
  if(!side||Math.abs(p.x-(side<0?pl.x:pl.x+pl.w))>22)continue;
  consume('jump');p.vx=side*9;p.vy=-Math.max(13,p.f.jump*.94);p.face=side;
  p.jumpCut=0;p.wallKickLock=21;p.coyote=0;p.ledgeLock=16;
  burst(m,p.x-side*10,p.y-18,'#b3fff5',10);notify(m,'WALL KICK!');return true
 }
 return false
}
function solidContact(p,z,oldX,oldY){
 const l=z.x-10,r=z.x+z.w+10,b=z.y+z.h;
 if(p.x<=l||p.x>=r||p.y<=z.y||p.y-43>=b)return;
 if(oldY<=z.y&&p.vy>=0&&p.x>z.x-8&&p.x<z.x+z.w+8)return;
 if(oldY-43>=b&&p.vy<0){p.y=b+43;p.vy=0;return}
 if(oldX<=l||oldX>=r||oldY<=z.y){
  p.x=oldX<z.x+z.w/2?l:r;p.vx=0;return
 }
 // A teleport or a throw may have ended inside the masonry.
 const d=Math.min(p.x-l,r-p.x,p.y-z.y,b+43-p.y);
 if(d===p.y-z.y){p.y=z.y;p.vy=0}
 else if(d===b+43-p.y){p.y=b+43;p.vy=0}
 else{p.x=d===p.x-l?l:r;p.vx=0}
}
for(const data of [["灰の断崖","絶壁・左右に壁キック",1,960,[[174,390,612,300],[240,275,165],[555,275,165],[403,188,154]]],["鐘楼の門","上空の双塔・下を通過可能",5,960,[[124,413,712,278],[264,135,52,154],[644,135,52,154],[395,242,170],[130,308,108],[722,308,108]]],["星渡りの城塞","広域・空中回廊と地下道",0,1440,[[170,661,1100,310],[76,542,300],[1064,542,300],[410,503,620],[270,379,255],[915,379,255],[586,360,268],[132,249,200],[1108,249,200],[461,221,188],[791,221,188],[290,393,46,108],[1104,393,46,108]],{"score":"nocturne"}],["霜の大峡谷","広域・段丘と両岸の足場",4,1536,[[322,698,892,320],[91,585,244],[1201,585,244],[386,565,207],[943,565,207],[640,480,256],[174,425,238],[1124,425,238],[481,332,210],[845,332,210],[218,284,65,125],[1253,284,65,125],[692,197,152]]],["紫紺の大聖堂","広域・三層の長廊と尖塔",5,1632,[[135,768,1362,340],[210,623,375],[1047,623,375],[647,610,338],[106,462,222],[1304,462,222],[435,475,762],[310,320,62,126],[1260,320,62,126],[516,304,200],[916,304,200],[722,168,188],[54,311,145],[1433,311,145]]],["日蝕の闘技場","円形闘技場・左右の観覧席",1,960,[[155,398,650,270],[172,259,140],[648,259,140]],{"realmId":6,"score":"flamenco","trim":"#ffd686","ground":"#94543b"}],["月影の桜","桜の社・二段の舞台",2,960,[[206,399,548,270],[244,263,145],[571,263,145],[400,162,160]],{"realmId":8,"score":"taiko","trim":"#ffc4db","ground":"#863d51"}],["湾岸スカイライン","高層ビル・屋上のヘリポート",0,960,[[192,386,576,250],[359,248,242]],{"realmId":9,"score":"skyline","trim":"#ffd19d","ground":"#415676"}],["ネオン環状線","電脳都市・空中の高速軌道",5,960,[[157,403,646,240],[81,270,188],[691,270,188],[368,184,224]],{"realmId":10,"score":"gridlock","trim":"#6cffff","ground":"#55318a"}]])STAGES.push(landscape(...data));
const RANDOM_STAGE=-1;
function resolveStage(stage,seed,pool){
 let choices;
 if(stage===-1&&Array.isArray(pool)){
  const valid=STAGES.map((_,i)=>i).filter(i=>pool.includes(i));
  if(valid.length)choices=valid
 }
 if(Number.isInteger(stage)&&stage>=0&&stage<STAGES.length)return stage;
 const choose=n=>choices?choices[n%choices.length]:n%STAGES.length;if(seed==null)return choose(Math.floor(Math.random()*(choices?.length||STAGES.length)));
 let h=(seed>>>0)^0x9e3779b9;h=Math.imul(h^(h>>>16),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);return choose((h^(h>>>16))>>>0)
}
function stageLabel(stage){return STAGES[stage]?.name||'ランダム（全'+STAGES.length+'）'}

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), sign=v=>v<0?-1:1, lerp=(a,b,t)=>a+(b-a)*t;
const blank=()=>({x:0,y:0,jump:false,attack:false,heavy:false,special:false,guard:false,grab:false});
const actions=['jump','attack','heavy','special','guard','grab'];
function direction(x=0,y=0){return Math.max(Math.abs(x),Math.abs(y))<.36?'neutral':Math.abs(y)>Math.abs(x)?(y<0?'up':'down'):'side'}
function throwDirection(x,y,face){let d=direction(x,y);return d==='side'?(x*face<0?'back':'forward'):d==='neutral'?null:d}
let mode='cpu',selected=0,settings=null,match=null,scene='menu',paused=false,keys=new Set(),touch=blank(),touchIds=new Map(),tapQueue=new Set(),touchGestures=new Map(),touchDirs={},keyQueue=new Set(),stickId=null,last=0,acc=0,sound=null,muted=false;
function tone(freq,dur=.08,type='triangle',vol=.04){try{if(muted||!sound)return;let o=sound.createOscillator(),g=sound.createGain();o.type=type;o.frequency.setValueAtTime(freq,sound.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(42,freq*.53),sound.currentTime+dur);g.gain.setValueAtTime(vol,sound.currentTime);g.gain.exponentialRampToValueAtTime(.001,sound.currentTime+dur);o.connect(g).connect(sound.destination);o.start();o.stop(sound.currentTime+dur)}catch{}}
// Input buffering and combat rules use simulation frames, not display refresh rate.
const BUFFER=7, COYOTE=5;
const POWER_MAX=100;
function chargeHeavy(a,meter){let t=Math.pow(clamp(meter/100,0,1),1.15);a.charge=meter;a.label+=' · '+Math.floor(meter)+'%';a.dmg*=.52+.54*t;a.k*=.24+.9*t;a.growth*=.29+.91*t;return a}
function gainPower(m,p,amount){if(!Number.isFinite(amount)||amount<=0)return;let before=p.powerMeter||0;p.powerMeter=clamp(before+amount,0,POWER_MAX);p.stats.powerGained=(p.stats.powerGained||0)+p.powerMeter-before;}
function gainNormalPower(m,p,a){let key=(a.air?'air:':'ground:')+a.dir,repeat=p.powerLastMove===key&&m.frame-p.powerLastMoveFrame<=150;p.powerRepeat=repeat?Math.min(3,(p.powerRepeat||0)+1):0;p.powerLastMove=key;p.powerLastMoveFrame=m.frame;let base=a.air?17:a.dir==='neutral'?7:10;if(a.air){p.powerGroundStreak=0;p.powerGroundFrame=-999}else p.powerGroundStreak=m.frame-p.powerGroundFrame<=150?Math.min(3,p.powerGroundStreak+1):0;if(!a.air)p.powerGroundFrame=m.frame;let mult=Math.min((a.air?[1,.8,.65,.5]:[1,.6,.35,.25])[p.powerRepeat],a.air?1:[1,.7,.5,.35][p.powerGroundStreak]);gainPower(m,p,Math.max(2,Math.round(base*mult)))}
function ledgeSweep(x0,y0,x1,y1,edge,top,side){
 let low=0,high=1;
 for(const [a,b,min,max] of [[(x0-edge)*side,(x1-edge)*side,-32,7],[y0-top,y1-top,2,68]]){
  let d=b-a;if(!d){if(a<min||a>max)return false;continue}
  let t0=(min-a)/d,t1=(max-a)/d;low=Math.max(low,Math.min(t0,t1));high=Math.min(high,Math.max(t0,t1));if(low>high)return false
 }return true
}
function fighter(i,type,x,y,lives,secondary=false){const p={i,type,f:FIGHTERS[type],x,y,vx:0,vy:0,face:i? -1:1,ground:false,groundOn:null,jumps:FIGHTERS[type].airJumps,damage:0,lives,powerMeter:0,recoveryUses:0,airSideUses:0,relay:0,relayLock:0,hover:0,chainCarry:null,companion:{split:false,x,y:y-35,cool:0,hp:18},item:false,buildLock:0,aura:0,auraLock:0,limitLock:0,powerLastMove:null,powerLastMoveFrame:-999,powerRepeat:0,powerGroundStreak:0,powerGroundFrame:-999,inv:100,stun:0,attack:null,shield:100,guard:false,guardDelay:0,dodge:0,recovery:false,airDodge:false,drop:0,dropThrough:null,hold:null,heldBy:null,launch:null,grabImmune:0,charging:false,spell:0,spellMenu:0,energy:['ranged','command'].includes(FIGHTERS[type].role)?100:FIGHTERS[type].role==='phase'||FIGHTERS[type].role==='morph'?55:0,form:'base',morphLock:0,morphFlash:0,phase:"glide",throwAnim:null,ledge:null,ledgeLock:0,prev:blank(),observed:blank(),buffer:{},coyote:0,landing:0,guardAge:0,jumpCut:0,dead:0,aiTick:0,aiPlan:blank(),aiHold:0,hitFlash:0,combo:0,lastHit:0,lastCombo:-999,trail:[],stats:{hits:0,damage:0,blocks:0,parries:0,ko:0,maxCombo:0,heavyUsed:0,powerGained:0}};
 p.secondary=secondary;if(p.f.role==='relic')p.relic=6;if(p.f.role==='limitblade')p.limit=0;if(p.f.role==='threshold')p.awakeLock=0;if(p.f.role==='oath')p.oathReady=true;if(p.f.role==='harvest'){p.ore=2;p.forge=0}
 if(p.f.role==='dual'&&!secondary){p.twin=fighter(i,type,x+(i?38:-38),y,1,true);p.twin.f={...p.f,color:'#f3b4c2',dark:'#734b62',weight:.78};p.twin.inv=p.inv}
 return p}

function partyMatch(s){
 const m=newMatch({arena:true,mode:'party',stage:s.stage??3,stagePool:s.stagePool,stocks:s.stocks??3,names:s.names,gimmicks:s.gimmicks,seed:s.seed,p1:s.seats[0].type,p2:s.seats[1].type});
 const base=m.stage.platforms[0];
 if(s.mode!=='online'&&s.stage==null)m.stage.platforms=[{...base,x:80,w:800,y:388,main:true}];
 m.rule=s.party;m.friendly=s.friendly===true;m.left=s.seconds*60;m.coins=[];
 m.players=s.seats.map(({type,team,bot,label,level},i)=>{
  const pl=m.stage.platforms[0],x=pl.x+pl.w*(s.formation?.[i]??[.14,.86,.38,.62][i]),p=fighter(i,type,x,pl.y,s.stocks??3);
  Object.assign(p,{team:s.party==='team'?team:i,bot,label,level,score:0,spawnX:x,face:x<(m.stage.width||960)/2?1:-1});
  if(p.twin)p.twin.face=p.face;
  return p
 });
 return m
}
function rivals(m,p,onlyEnemy=false){
 if(!m.rule)return [m.players[1-p.i]];
 const owner=m.players[p.i];
 return m.players.filter(o=>o!==owner&&o.lives>0&&!o.dead&&(o.team!==owner.team||!onlyEnemy&&m.friendly))
}
function closest(m,p,point=p){
 if(!m.rule)return m.players[1-p.i];
 const owner=m.players[p.i],includeAllies=point!==p&&m.friendly;
 // Strict comparison keeps the first seat on ties, including mirror matches.
 let best,nearest=Infinity,fallback;
 for(const o of m.players){
  if(o.team!==owner.team)fallback??=o;
  else if(!includeAllies||o===owner)continue;
  if(o.dead||o.lives<=0)continue;
  const d=(o.x-point.x)**2+(o.y-25-point.y)**2;
  if(d<nearest){best=o;nearest=d}
 }
 return best||fallback
}
function exchangeTarget(m,p){
 if(m.course||m.s.arena===false||p.swapLock)return null;
 const distance=o=>(p.x-o.x)**2+(p.y-o.y)**2;
 return rivals(m,p,true).filter(o=>!o.hpBoss&&eligible(o)&&!o.hold&&o.heldBy===null&&!o.ledge).sort((a,b)=>distance(b)-distance(a))[0]
}
function exchange(m,p,a,input){
 if(!input.special){a.cancelSwap=true;delete a.mark;return}
 if(a.cancelSwap||a.t<6||a.t>18)return;
 const o=exchangeTarget(m,p);a.mark=o?.i;
 if(!o||a.t!==18)return;
 delete a.mark;p.swapLock=480;
 for(const key of ['x','y']) [p[key],o[key]]=[o[key],p[key]];
 for(const q of [p,o]){
  q.ground=false;q.groundOn=q.ledge=q.dropThrough=null;q.coyote=0;q.warpEdge=0;
  burst(m,q.x,q.y-25,'#bea4ff',24)
 }
 notify(m,'影替え')
}
function partyDrop(m,x,y,count){
 for(let i=0;i<count&&m.coins.length<45;i++){
  m.coins.push({x:clamp(x,94,866),y:clamp(y,75,355),vx:(i-(count-1)/2)*2.4,vy:-4-i%2*2,age:0})
 }
}
function partyScore(m){
 const base=m.stage.platforms[0],floor=base.y-17;
 const at=t=>base.x+base.w*t;
 if(m.rule==='coins'){
  if(m.frame===1)for(const x of [at(.25),at(.5),at(.75)])partyDrop(m,x,215,1);
  if(m.frame%82===0)partyDrop(m,at(.08+.84*((m.frame/82*277)%700)/700),140,1);
  m.coins=m.coins.filter(q=>{
   q.x+=q.vx;q.vx*=.97;q.y+=q.vy;q.vy+=.35;
   if(q.y>floor){q.y=floor;q.vy=Math.abs(q.vy)>2?-q.vy*.4:0}
   if(q.x<base.x+10||q.x>base.x+base.w-10){q.x=clamp(q.x,base.x+10,base.x+base.w-10);q.vx*=-1}
   if(++q.age>10){
    let p,nearest=33;
    for(const player of m.players){
     if(player.dead)continue;
     const d=Math.hypot(player.x-q.x,player.y-24-q.y);
     if(d<nearest){p=player;nearest=d}
    }
    if(p){p.score++;burst(m,q.x,q.y,'#ffdb70',6);return false}
   }
   return q.age<600
  })
 }else if(m.rule==='throne'){
  m.zone=[at(.5),at(.16875),at(.83125)][Math.floor(m.frame/720)%3];
  const on=m.players.filter(p=>!p.dead&&Math.abs(p.x-m.zone)<=80&&p.y>=base.y-88&&p.y<=base.y+1);
  m.crown=on.length===1?on[0].i:-1;
  if(m.crown>=0)on[0].score++
 }
}
function partyEnd(m){
 const timed=m.rule==='coins'||m.rule==='throne';
 // Resolve standings only at timeout or once a single side remains.
 // A fighter waiting to respawn still counts while they have stocks.
 if(m.left>0){
  if(timed)return;
  let first;
  for(const p of m.players)if(p.lives>0){
   if(first&&first.team!==p.team)return;
   first=p
  }
 }
 const sides=[...new Set(m.players.map(p=>p.team))].map(id=>{
  const ps=m.players.filter(p=>p.team===id);
  const sum=fn=>ps.reduce((s,p)=>s+fn(p),0);
  return {id,value:timed?ps[0].score:sum(p=>p.lives),damage:timed?0:sum(p=>p.lives?p.damage:0)}
 }).sort((a,b)=>b.value-a.value||a.damage-b.damage);
 const [a,b]=sides;m.over=true;m.winner=a.value===b.value&&a.damage===b.damage?-1:a.id;
 m.reason=m.winner<0?'引き分け':(m.rule==='team'?['蒼組','紅組'][a.id]:'P'+(a.id+1)+' '+m.players[a.id].label)+' の勝利'
}
function hordeInput(m,p){
 const hero=m.players[0],pl=mainPlatform(m),hard=p.level>1,t=m.frame;
 const normalAI=()=>cpu(m,p,hero,p.level);
 // Never interrupt recovery, a throw in progress or a committed attack.
 if(p.ledge||p.hold||p.heldBy!=null||p.attack||p.stun||
    !p.ground&&(p.x<pl.x+5||p.x>pl.x+pl.w-5||p.y>pl.y+10))return normalAI();
 const alive=m.players.filter(q=>q.team===1&&q.lives&&!q.dead);
 const period=hard?120:168,turn=Math.floor(t/period);
 const rank=(alive.indexOf(p)-turn%alive.length+alive.length)%alive.length;
 const leaders=hard?2:t%period>=108?2:1;
 if(!hero.dead&&t>=(hard?22:48)&&rank<leaders&&t>=(m.hordeRest||0)){
  const input=normalAI();
  if(input.attack||input.special||input.heavy||input.grab){
   if(t<(m.nextStrike||0))return blank();
   m.nextStrike=t+(hard?30:61)
  }
  return input
 }
 // The others drift between interior patrol points and sometimes stand still.
 const b=blank(),phase=t+p.i*47,step=Math.floor(phase/100);
 const left=pl.x+44,right=pl.x+pl.w-44;
 const gap=p.x-hero.x,space=hard?102:134;
 let target=left+(right-left)*((p.i*37+step*23)%101)/100;
 if(Math.abs(gap)<space){
  const side=hero.x-left<space?1:right-hero.x<space?-1:Math.sign(gap)||(p.i%2?1:-1);
  target=hero.x+side*(space+26)
 }else if(phase%100<36||Math.sign(target-hero.x)!==Math.sign(gap))return b;
 const dx=clamp(target,left,right)-p.x;
 if(Math.abs(dx)>14)b.x=Math.sign(dx)*.48;
 return b
}
function partyBot(m,p){
 if(p.dead)return blank();
 if(m.horde&&p.team===1)return hordeInput(m,p);
 const o=closest(m,p),input=cpu(m,p,o,p.level??2);
 if(!p.ground||p.hold||p.attack||input.pulses)return input;
 let target=m.rule==='throne'?m.zone:undefined,nearest=Infinity;
 if(m.rule==='coins')for(const coin of m.coins){
  const d=Math.abs(p.x-coin.x);
  if(d<nearest){nearest=d;target=coin.x}
 }
 if(target&&Math.abs(p.x-target)>15&&Math.abs(o.x-p.x)>58){
  input.x=Math.sign(target-p.x);input.y=0;input.guard=input.special=false
 }
 return input
}
function newMatch(s){if(s.party)return partyMatch(s);s={...s,stage:resolveStage(s.stage,s.seed,s.stagePool)};let stage={...STAGES[s.stage],platforms:STAGES[s.stage].platforms.map(p=>({...p}))},p=stage.platforms[0];return {s,stage,players:[fighter(0,s.p1,p.x+p.w*.27,p.y,s.stocks),fighter(1,s.p2,p.x+p.w*.73,p.y,s.stocks)],frame:0,left:60*(s.seconds||300),particles:[],bolts:[],traps:[],shake:0,freeze:0,count: s.mode==='training'?0:180,over:false,winner:null,reason:'',lastEvent:'',eventTimer:0,seed:(s.seed??Date.now())>>>0,training:{dummy:"idle",hitboxes:false,trajectory:true,damage:0,selfDamage:0},launchTrace:null,lastHitInfo:null}}
function stageGimmickState(m){
 if(!m.s.gimmicks)return;
 const g=STAGE_GIMMICKS[m.s.stage];if(!g)return;
 const wave=Math.sin(m.frame*Math.PI*2/360),phase=m.frame%VANISH_CYCLE;
 for(let i=1;i<STAGES[m.s.stage].platforms.length;i++){
  const p=m.stage.platforms[i],base=STAGES[m.s.stage].platforms[i],move=g.moving?.[i],vanish=g.vanishing?.includes(i);
  if(!p||(!move&&!vanish))continue;
  const ox=p.x,oy=p.y;p.stageIndex=i;p.previousY=oy;
  if(move){p.x=base.x+move[0]*wave;p.y=base.y+move[1]*wave;p.moving=true}
  if(vanish){p.disabled=phase>=VANISH_START;p.warning=phase>=VANISH_WARNING&&phase<VANISH_START}
  for(const f of m.players.flatMap(f=>f.twin?[f,f.twin]:[f]))if(f.groundOn===p&&f.ground){
   if(p.disabled){f.ground=false;f.groundOn=null;f.jumps=Math.min(f.jumps,f.f.airJumps)}
   else{f.x+=p.x-ox;f.y+=p.y-oy}
  }
  for(const t of m.traps)if(t.stageIndex===i){if(p.disabled)t.life=0;else{t.x+=p.x-ox;t.y+=p.y-oy}}
 }
 if(g.mobs){
  const pl=mainPlatform(m),mid=pl.x+pl.w/2,travel=Math.min(110,pl.w*.19);
  const offset=travel*(.55+.45*Math.sin(m.frame*Math.PI*2/270));
  m.stageMobs=[mid-offset,mid+offset].map((x,i)=>({x,y:pl.y,lastBump:m.stageMobs?.[i]?.lastBump??null}));
 }
}
function bumpStageMobs(m){
 if(!m.s.gimmicks||!m.stageMobs?.length)return;
 const pl=mainPlatform(m);
 for(const p of m.players){
  if(p.mobCooldown>0)p.mobCooldown--;
  if(p.dead||p.inv||p.stun||p.dodge||p.hold||p.heldBy!==null||p.mobCooldown||p.groundOn!==pl||!p.ground)continue;
  if(p.x<pl.x+75||p.x>pl.x+pl.w-75)continue;
  const mob=m.stageMobs.find(q=>Math.abs(q.x-p.x)<25);
  if(mob){p.vx+=p.x===mob.x?(p.x<W/2?-3:3):Math.sign(p.x-mob.x)*3;p.mobCooldown=65;mob.lastBump=m.frame;burst(m,p.x,p.y-16,'#cfaf80',4)}
 }
}
function rng(m){let x=m.seed||0x9e3779b9;x^=x<<13;x^=x>>>17;x^=x<<5;m.seed=x>>>0;return m.seed/4294967296}
function notify(m,msg){m.lastEvent=msg;m.eventTimer=100}
function burst(m,x,y,color,n=12){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,r=2+Math.random()*6;m.particles.push({x,y,vx:Math.cos(a)*r,vy:Math.sin(a)*r,life:12+Math.random()*17,max:30,color,size:2+Math.random()*5})}if(m.particles.length>220)m.particles.splice(0,m.particles.length-220)}
function defenseWindow(a){
 const stance=a.counter||a.action==='revenge';
 if(stance||a.ward){
  a.active=stance?(a.counter?23:26):a.ward==='vault'?18:24;
  a.end=a.start+a.active+(stance?36:30);
  a.defensive=true
 }
 return a
}
function autoThrow(m,p,v,h){
 const a=h.finish,u=Math.min(1,h.age/a.frames),arc=Math.sin(Math.PI*u);
 const side=p.face;
 v.buffer={};p.buffer={};
 switch(a.style){
  case 'wheel':v.x=p.x+side*42*Math.cos(Math.PI*u);v.y=p.y-8-arc*54;break;
  case 'crush':v.x=p.x+side*(27+10*u);v.y=p.y-9-arc*68;break;
  case 'spit':v.x=p.x+side*(34-28*arc);v.y=p.y-5-arc*13;break;
  case 'sling':v.x=p.x+side*(h.reach*(1-u)+26*u);v.y=p.y-4-34*u*u;break
 }
 if(h.age<a.frames)return;
 releaseGrab(m,p);p.throwAnim={dir:a.dir,t:13};p.landing=a.lag;v.inv=0;
 applyHit(m,p,v,a,{x:v.x,y:v.y-26});
 burst(m,v.x,v.y-24,a.color,22);m.freeze=Math.max(m.freeze,6);notify(m,a.label)
}
function grabArt(p,a){
 const r=p.f.role;
 const data={
  grappler:['金剛返し','wheel',16,15,12.4,.118,-.54,'back','arc',20,'#ffc068'],
  bear:['岩盤落とし','crush',19,18,13,.087,1.25,'down','bounce',24,'#ffb083'],
  threshold:['深淵の咆哮','spit',14,12,11.7,.125,-.21,'forward','drive',18,'#a9f778'],
  anteater:['舌の投石機','sling',13,10,8.4,.078,-1.43,'up','lift',12,'#ffa5cb']
 }[r];
 if(!data)return a;
 const [label,style,frames,dmg,k,growth,angle,dir,flight,lag,color]=data;
 a.label=(a.dir==='neutral'?'通常':'横')+'必殺・'+label;
 a.finish={label,style,frames,dmg,k,growth,angle,dir,flight,lag,color,kind:'throw',face:a.face*(dir==='back'?-1:1)};
 return a
}
function pickMove(p,a,input){
 if(!a.pick||a.picked)return;
 if(!input.special&&a.t<a.start-1){a.picked=true;return}
 if(a.t<a.start-1)return;
 const x=input.x,y=input.y;
 if(a.pick==='relay'){
  if(y<-.4)a.choice=0;
  else if(Math.abs(x)>.42)a.choice=x<0?1:2
 }else if(a.pick==='fire'&&Math.abs(y)>.4)a.choice=y<0?0:1;
 else if(a.pick==='silver'&&Math.abs(x)>.4)a.choice=x<0?0:1;
 if(input.special&&(a.wait||0)<100){
  a.wait=(a.wait||0)+1;a.t--;return
 }
 a.picked=true;
 if(a.pick==='fire'){
  if(a.choice===0)Object.assign(a,{label:'火乃・天火',boltVy:-7,boltSpeed:4.8,boltGravity:.24,boltLife:68,blast:68,dmg:12,k:8,angle:-1.1});
  if(a.choice===1)Object.assign(a,{label:'火乃・地火',boltVy:0,boltSpeed:11,boltGravity:0,boltLife:39,blast:38,burn:true,dmg:5,k:5})
 }
 if(a.pick==='silver'){
  if(a.choice===0)Object.assign(a,{label:'遺月・双月',splitFire:true,boltStyle:'disc',boltSpeed:8,boltLife:27,dmg:6,k:5});
  if(a.choice===1)Object.assign(a,{label:'遺月・銀槍',boltStyle:'ray',boltSpeed:16,boltRadius:6,boltLife:42,dmg:11,k:7.8})
 }
}
function motionCode(p,k,q){
 // Keep the pre-motion facing direction even if the stick crosses behind.
 const history=p.cmdHistory,face=p.cmdFace;
 let seq=history.map(v=>v.n).join('');
 const end=5+(Math.abs(q.x)>.32?sign(q.x)*face:0)-3*(Math.abs(q.y)>.32?sign(q.y):0);
 if(end!==5&&!seq.endsWith(String(end)))seq+=end;
 if(p.cmdFrame-history.at(-1).t>16)return;
 seq=seq.replace(/(.)\1+/g,'$1');
 const flame=p.f.role==='flameform',special=k==='special';
 let command;
 if(special&&flame&&/2[23]*6[63]*2[23]*6$/.test(seq))command='double';
 else if(special&&/4[41]*2[23]*6$/.test(seq))command='ember';
 else if(!special&&flame&&/2[21]*4$/.test(seq))command='heel';
 else if(/6[63]*2[23]*$/.test(seq))command=special?'rise':'electric';
 else if(special&&/2[23]*6$/.test(seq))command='orb';
 if(command){q.command=command;q.commandFace=face}
 p.cmdHistory=[]
}
function sailStep(p,input){
 if(p.ground||p.ledge){p.sailLeft=120;p.windLift=0}
 if(!input.jump||p.ground||p.ledge||p.stun||p.dodge||input.guard||p.attack||p.hold||p.heldBy!=null){
  p.sailHold=p.glide=p.windLift=0;return false
 }
 p.sailHold=(p.sailHold||0)+1;
 if(p.sailHold<12||!(p.sailLeft??120)){p.glide=p.windLift=0;return false}
 p.glide=p.sailLeft??120;p.sailLeft=p.glide-1;
 const x=input.x,y=input.y,side=Math.abs(x)>.32,turn=side&&x*p.face<0;
 const diving=y>.32&&side,up=y<-.32;
 if(turn){p.face=sign(x);p.windLift=(p.windLift||0)*.45}
 const speed=diving?11.4:up?5.4:7.2;
 const aim=side?p.face*speed:p.face*4.6;
 p.vx+=clamp(aim-p.vx,-1.22,1.22);
 let lift=p.windLift||0;
 if(up&&lift>0){
  p.vy=Math.max(-9.2,p.vy-2.35);
  lift=Math.max(0,lift-1)
 }else{
  const fall=diving?6.3:y>.32?8:up?.48:1.08;
  // Preserve the rising part of the jump and ease out of a bank.
  p.vy+=clamp(fall-p.vy,-1.55,diving?1.12:.52);
  if(diving&&p.vy>0&&p.vx*p.face>4)lift=Math.min(18,lift+Math.min(1.45,p.vy*.28));
  else lift=Math.max(0,lift-.18)
 }
 p.windLift=lift;
 return true
}
function tactics(p,a,d,set){
 const r=p.f.role,s=d==='side',down=d==='down';
 if(!s&&!down)return a;
 if(down&&r==='parrot'&&!p.ground)return set('風切り返し',3,7,27,0,0,0,{ward:'vault',action:'vault'});
 if(s&&r==='mouse')return set('木の実の連鎖',7,1,26,0,4,3,{projectile:true,boltStyle:'nut',boltSpeed:9,boltRadius:9,boltLife:40,nut:true});
 if(down&&r==='relic'&&a.stockCost)return set('鏡の石壁',10,1,34,0,0,0,{action:'wall',stockCost:1});
 if(down&&r==='power'&&p.riposte)return set('盾返し',4,6,33,55,13,9,{crush:true,angle:-1.14});
 if(s&&r==='martial'&&p.linkWindow&&p.powerMeter>=20)return set('踏み込み',1,6,9,0,0,0,{advance:true});
 if(s&&r==='harvest'&&a.oreCost)return set('鉱山トロッコ',6,32,53,36,10,7,{ride:'cart',oreCost:2});
 if(s&&r==='tiger')return set('虎返し',6,28,52,34,8,6,{ride:'tiger'});
 if(down&&r==='glider')return set('旋風四連',5,19,42,52,2.2,2,{radial:true,repeatEvery:6,cyclone:true});
 if(s&&r==='glider')return set('風乗り',5,22,43,32,7,6,{ride:'kite'});
 if(s&&r==='power')return set('破城槌',15,16,54,47,14,10,{ride:'ram'});
 if(s&&r==='parrot')return set('雷鳴の羽',11,1,39,0,4,2,{projectile:true,boltStyle:'spark',boltSpeed:9,boltLife:36,boltRadius:11,shock:23});
 if(s&&r==='sloth')return set('蔓引き',14,5,45,45,5,3,{reachOffset:62,reel:true});
 if(s&&r==='goblin')return set('導火線切り',8,5,33,41,8,7,{ignite:true});
 if(s&&r==='wing')return set('羽根車',6,18,39,46,3,3,{radial:true,repeatEvery:6,vortex:true});
 if(s&&r==='blood')return set('吸血刃',11,6,44,43,8,6,{dash:7,drain:true});
 if(s&&r==='weasel')return set('鎌鼬',6,18,37,36,7,6,{ride:'wind'});
 if(down&&r==='goblin')return set('貼り付き爆弾',10,1,42,0,2,2,{projectile:true,boltStyle:'sticky',boltSpeed:7,boltVy:-2,boltGravity:.14,boltRadius:10,boltLife:44,sticky:true});
 if(down&&r==='mouse')return set('静電気',9,6,47,64,3,2,{shock:28,radial:true});
 if(down&&r==='weasel')return set('残風の印',5,1,25,0,0,0,{action:'trace'});
 if(down&&r==='sloth')return set('冬眠',8,70,101,0,0,0,{action:'nap'});
 if(down&&r==='wing')return set('吹き下ろし',8,6,33,65,6,6,{radial:true,angle:1.34,flight:'spike',liftOff:true});
 if(down&&r==='bear'&&p.ground)return set('地割れ',19,5,52,97,12,8,{radial:true,quake:true,angle:-1.44});
 if(down&&r==='flameform')return set('火走り',13,1,42,0,6,5,{projectile:true,boltSpeed:6,boltLife:56,boltRadius:15,burn:true,splitFire:true});
 if(down&&r==='chain')return set('燕返し',6,22,46,37,7,5,{dropSlam:true,rebound:true,angle:1.32,flight:'spike'});
 if(down&&r==='tiger')return set('威嚇',14,5,51,86,5,4,{radial:true,fright:true});
 if(r==='flameform'&&s){a.burn=true;a.kindle=true}else if(r==='demon')a.burn=true;
 return a
}
function inflict(m,att,def,a){
 if(att.f.role==='martial'&&a.kind==='attack')att.linkWindow=15;
 if(att.fuse>0&&a.dmg>0&&a.label!=='時限爆破'){
  if(++att.defuse>=3){att.fuse=0;notify(m,'爆弾解除！');burst(m,att.x,att.y-25,'#7fffc8',14)}
 }
 if(a.sticky){def.bombOwner=att.i;def.defuse=0;def.quick=false;def.fuse=150;def.bombDir=a.face;notify(m,'時限爆弾！')}
 if(a.ignite&&def.fuse){def.fuse=1;def.quick=true;def.bombDir=a.face}
 if(a.nut){def.nutLife=240;def.nuts=(def.nuts||0)+1;if(def.nuts>=3){def.nuts=0;burst(m,def.x,def.y-35,'#ffde52',25)}}
 if(a.burn){def.burn=100;burst(m,def.x,def.y-23,'#ff763a',12)}
 if(a.shock||a.fright&&def.face===-a.face){
  const n=a.shock||22;def.stun=def.shock=n;def.vx=def.vy=0;def.launch=null;burst(m,def.x,def.y-25,'#7ceaff',16)
 }else def.shock=0;
 if(a.reel){def.vx=clamp((att.x+32*a.face-def.x)*.12,-10,10);def.vy=-2;def.stun=20}
 if(a.drain)att.damage=Math.max(0,att.damage-7);
 if(a.rebound){att.vy=-11;att.ground=false;att.groundOn=null;att.attack=null;att.recovery=false;att.recoveryUses=0}
}
function moonFull(p){return !p.legacyArena&&p.f.role==='limitblade'&&p.limit>=100}
function powered(p){return moonFull(p)||p.wind===3}
function resourceStep(m,p){
 if(p.anchorClock&&!--p.anchorClock.left)p.anchorClock=null;
 if(p.relicTimer>0&&!--p.relicTimer){
  p.relic=6;burst(m,p.x,p.y-25,'#a6ffdb',18);notify(m,'遺物 全回復')
 }
 if(p.stepTimer>0&&!--p.stepTimer&&++p.stepsLeft<3)p.stepTimer=90
}
function resourceBuild(m,p,ore){
 if(p.ground||p.buildLock||(ore?!p.ore:!(p.stepsLeft??3)))return;
 const w=ore?68:78,h=ore?58:8,x=p.x-w/2,y=p.y+1;
 const overlap=t=>x<t.x+t.w&&x+w>t.x;
 if(y<45||m.stage.platforms.some(t=>overlap(t)&&!t.disabled&&y<t.y+Math.max(10,t.h||0)-.05&&y+h>t.y+2))return;
 if(ore&&m.players.some(q=>q!==p&&Math.abs(q.x-p.x)<w/2+13&&q.y>y&&q.y-46<y+h))return;
 if(ore){
  p.ore--;p.buildLock=24;
  m.stage.platforms=m.stage.platforms.filter(t=>!t.oreBlock||t.tempOwner!==p.i)
 }else{
  p.stepsLeft=(p.stepsLeft??3)-1;p.stepTimer ||= 90
 }
 m.stage.platforms.push({x,y,w,h,tempOwner:p.i,life:ore?240:120,oreBlock:ore,crystalStep:!ore});
 p.vy=1;burst(m,p.x,y,ore?'#ffc478':'#9deaff',10)
}
function blockSides(m,p,oldX,oldY){
 if(p.hpBoss)return;
 for(const z of m.stage.platforms){
  if(z.solid){solidContact(p,z,oldX,oldY);continue}
  if(!z.oreBlock||z.tempOwner===p.i||p.y<=z.y||oldY<=z.y+1||p.y-44>=z.y+z.h)continue;
  const left=z.x-12,right=z.x+z.w+12;
  if(oldX<=left&&p.x>left){p.x=left;p.vx=0}
  if(oldX>=right&&p.x<right){p.x=right;p.vx=0}
 }
}
function statusTick(m,p){if(p.swapLock)p.swapLock--;resourceStep(m,p);
 if(p.dead)return;
 if(p.riposte)p.riposte--;
 if(p.linkWindow)p.linkWindow--;
 if(p.wall&&--p.wall.life<=0)p.wall=null;
 if(p.beam&&--p.beam.life<=0)p.beam=null;
 if(p.nutLife&&!--p.nutLife)p.nuts=0;
 if(p.trace&&--p.trace.life<=0)p.trace=null;
 if(p.shock>0){p.shock--;if(p.shock%5===0)burst(m,p.x,p.y-30,'#83edff',3)}
 if(p.burn>0){
  if(p.guard&&p.guardAge>=10){p.burn=0;burst(m,p.x,p.y-24,'#accada',8)}
  else if(--p.burn%20===0){p.damage+=1.5;closest(m,p).stats.damage+=1.5;burst(m,p.x,p.y-23,'#ff862b',6)}
 }
 if(p.fuse>0&&!--p.fuse){
  burst(m,p.x,p.y-28,'#ff8f34',30);p.blastFX=14;
  applyHit(m,m.players[p.bombOwner]||closest(m,p),p,{kind:'special',remote:true,face:p.bombDir,dir:'side',dmg:13-4*p.defuse,k:9-2*p.defuse,growth:.1,angle:p.quick?-.28:-1.25,label:'時限爆破'},{x:p.x,y:p.y-28})
 }else if(p.blastFX)p.blastFX--
}
function rideStep(m,p,input){
 const a=p.attack;
 if(a?.advance&&!p.stun){p.vx=a.t<6?a.face*10:0;return}
 if(!a?.ride||p.stun||a.t<a.start||a.t>=a.start+a.active)return;
 const t=a.t-a.start;
 if(a.ride==='cart'){
  if(t>1&&p.buffer.jump){delete p.buffer.jump;p.attack=null;p.ground=false;p.groundOn=null;p.vy=-11;p.vx=a.face*4;
   m.bolts.push({x:p.x,y:p.y-16,vx:a.face*10,vy:0,r:19,life:27,p:p.i,style:'cart',a:{...a,ride:null,remote:true}});return}
  p.vx=a.face*Math.min(12,5+.36*t)
 }else if(a.ride==='kite'){
  a.heading=clamp((a.heading||0)+input.y*.105,-1.15,1.15);
  p.vx=a.face*10*Math.cos(a.heading);p.vy=10*Math.sin(a.heading);if(p.vy<0){p.ground=false;p.groundOn=null}
 }else if(a.ride==='ram'){p.vx=a.face*(12-t*.53);a.dmg=15-t*.45}
 else{
  if(!a.turned&&t>=5&&input.x*a.face<-.55){p.face=a.face=-a.face;a.turned=true;a.hit.clear();a.boost=a.ride==='tiger'?(t>=17?2:t>=11?1:0):0;a.dmg=6+3*a.boost;a.k+=a.boost*1.7;burst(m,p.x,p.y-22,'#edcd85',10)}
  p.vx=a.face*(a.ride==='wind'?13:9+2*(a.boost||0));
  if(a.ride==='wind')p.vy=Math.sin(t*.35)*4
 }
}
function echoNote(m,p){
 return m.bolts?.find(b=>b.style==='echoStar'&&b.p===p.i&&!b.a.reflected&&b.life>0)
}
function steerStar(m,p,input){
 const a=p.attack,t=a.t;
 if(a.fired){
  const u=t-a.start;
  if(u<a.active){p.vx=a.dx*17;p.vy=a.dy*17}
  else if(u===a.active){p.vx*=.32;p.vy*=.32}
  return
 }
 if(a.lost)return;
 // A little lift at cast keeps the caster clear of the floor.
 p.vx=t===0?a.aim*1.4:0;p.vy=t<3?-2:0;
 if(t<a.start)return;
 if(t===a.start){
  const dx=-.72*a.aim,v=6.8/Math.hypot(dx,1);
  m.bolts.push({style:'echoStar',p:p.i,x:p.x,y:p.y-26,vx:dx*v,vy:v,
   r:10,life:a.active,a:{kind:'special',remote:true,dir:'up',label:'廻音星・音弾',
    dmg:5,k:4.2,growth:.055,angle:-.78,flight:'arc',face:a.face}})
 }
 const b=echoNote(m,p);
 if(!b){
  a.lost=true;a.end=t+8;a.active=t-a.start;
  return
 }
 if(t-a.start<10)return;
 const mag=Math.hypot(input.x,input.y);
 const speed=mag>.22?8.5/Math.max(1,mag):0;
 // Leave extra time to line up a return after a deliberate detour.
 if(!a.extended&&speed&&(input.y>=0||Math.abs(input.x)>.6)){
  a.extended=true;b.life+=36;a.active+=36;a.end+=36
 }
 b.vx=speed?input.x*speed:0;b.vy=speed?input.y*speed:0;
 if(Math.abs(b.vx)>.1)b.a.face=sign(b.vx);
 // Limit the control radius. Reversing the stick always brings the note back.
 const x=b.x+b.vx-p.x,y=b.y+b.vy-p.y+26,d=Math.hypot(x,y);
 if(d>192){b.vx-=x*(1-192/d);b.vy-=y*(1-192/d)}
}
function catchStar(m,p,b){
 const a=p.attack;
 if(a?.routeKey!=='resonance'||a.fired||a.lost||p.dead||p.stun){
  b.life=0;return true
 }
 const speed=Math.hypot(b.vx,b.vy);
 if(a.t-a.start<10||speed<1||Math.hypot(p.x-b.x,p.y-26-b.y)>22)return false;
 b.life=0;
 a.fired=true;a.dx=b.vx/speed;a.dy=b.vy/speed;
 if(Math.abs(a.dx)>.1)p.face=a.face=sign(a.dx);
 a.start=a.t+1;a.active=12;a.end=a.start+23;
 a.r=37;a.radial=true;a.label='上必殺・廻音星・共鳴突進';
 a.angle=a.angleHigh=clamp(Math.atan2(a.dy,Math.abs(a.dx)),-1.49,.95);
 a.flight=a.dy<-.6?'lift':'drive';
 burst(m,p.x,p.y-26,'#76f6ff',18);tone(740,.1,'sine',.06);
 return true
}
const UP_ROUTES={"resonance":["廻音星","#80fff4","足元の音弾をスティックで操作。離すと弾が止まる。自分の輪に当てると弾の進行方向へ突進（12％）。真上復帰は上を維持。斜め復帰は崖と反対側の下から自分を狙う。敵に当たると5％で弾が消える。"],"rush":["翠刃返し","#90ffb5","出始めの5Fは無敵。二段斬りの途中で逆方向を入れると振り返って背後に斬り込む。"],"power":["玄岩砕天","#ffbf73","拳を構える間に8％以下の攻撃を一度だけ耐える。ダメージは受けるが、反動で高く跳び上がる。"],"grappler":["天鎖跳ね","#ffd688","相手を空中で捕まえて打ち上げ、反動でもう一度上昇する。命中時の左右入力で跳ぶ方向を選べる。"],"wing":["蒼翼旋回","#79caff","三段の回転斬り。左右を倒し続けると徐々に傾き、低く遠くへ飛ぶ。離すと再び上向きになる。"],"glider":["帆風抜刀","#b8ffed","上昇斬りの後半にジャンプを押し続けると、そのまま滑空へ。斜め下で勢いをため、上で上昇。"],"cat":["宵の足掛け","#eba4ff","紫の輪が見える間にジャンプを押すと、空中ジャンプを1回使い、左右に蹴り出せる。"],"tiger":["虎牙追天","#ff9d5c","上必殺を押し続けると、斜め上の近い敵を狙って跳びかかる。短押しなら狙わず上昇。"],"demon":["双焔の翼","#ff799e","翼を広げると左右へ魔火を1発ずつ放つ。各4％。上昇中に左右を入れると火を放った後に横へ移動。"],"ranged":["火輪噴射","#ff9756","上昇しながら足元に火の玉を1発放つ。左右で反動の向きを選べる。火の玉は4％。"],"phase":["月のゆりかご","#bda2ff","浮き上がりながら相手を巻き込む。最終段のあとも必殺を押し続けると宙に留まり、左右で移動できる。"],"trickdog":["影縫い渡り","#ae95ff","発動直後に左右を入れて転移先を決める。真上なら高く、斜めなら遠くへ移り、出現時に斬る。"],"parrot":["虹羽三連","#73ffdc","3回の羽ばたきで相手を運ぶ。羽ばたくたびに左右を入れ直せる。最後の一蹴で真上に飛ばす。"],"bear":["峰返し","#ffc273","上昇後に下を入れると急降下。着地時に左右へ12％の衝撃波を放つ。崖外では下を入れずに戻ろう。"],"sloth":["蔓渡り","#a7ef82","崖の外で崖側に倒すと蔓を伸ばす。真上ならそのまま浮上。蔓を離すには反対方向か下を入力。"],"weasel":["風切り抜け","#81eaff","上昇から横へ切り返す。浮き上がったら左右を倒して横に突進。左右を入れなければ真上に伸びる。"],"mouse":["稲光二段","#ffef76","連続で2回跳ぶ。黄色い輪が消えるまでに左右を入れ直すと2段目の方向が変わる。左右を離せば真上へ。"],"automaton":["蓄勢ばね","#ffcf65","短押しですぐ跳び、必殺長押しでばねを圧縮。離すか最大まで溜めると高く跳ぶ。ゼンマイは消費しない。"]};
function routeMove(role,a){
 const route=UP_ROUTES[role];
 a.routeKey=role;
 a.recoverMode='route';
 if(role==='resonance')Object.assign(a,{start:3,active:54,end:65,r:0,dmg:12,k:a.k*1.17});
 if(role==='rush')Object.assign(a,{safe:5,start:4,active:16,end:34,repeatEvery:8,chainLink:true,upFinish:true,dmg:4.8,r:43});
 if(role==='power')Object.assign(a,{start:7,active:10,lift:.6});
 if(role==='wing')a.radial=true;
 if(role==='cat')a.end=36;
 if(role==='demon')a.dmg=7;
 if(role==='phase'||role==='sloth')a.recoverMode='float';
 if(role==='mouse'||role==='parrot'){
  const mouse=role==='mouse';
  Object.assign(a,{start:2,active:mouse?18:21,repeatEvery:mouse?9:7,
   chainLink:true,upFinish:true,dmg:mouse?3.6:2.8,k:mouse?6.2:6.8,
   r:mouse?33:36,end:mouse?33:36});
 }
 if(role==='trickdog')Object.assign(a,{start:8,active:5,r:38,end:32});
 if(role==='weasel')Object.assign(a,{active:13,end:34});
 if(role==='bear')Object.assign(a,{lift:1.04,active:7});
 if(role==='ranged')a.dmg=7.5;
 a.label='上必殺・'+route[0]+(a.upFinish?'・多段':'・単発');
 return a
}
function routeStep(m,p,input){
 const a=p.attack,key=a.routeKey,t=a.t,u=t-a.start;
 const x=clamp(input.x||0,-1,1),axis=Math.abs(x)>.25?x:0;
 const spark=()=>burst(m,p.x,p.y-24,UP_ROUTES[key][1],9);
 if(a.landed)return;
 switch(key){
 case 'resonance':
  steerStar(m,p,input);
  break;
 case 'rush':
  if(t===12&&axis*a.face<0){
   p.face=a.face=-a.face;a.turned=true;spark()
  }
  if(a.turned&&t<20){p.vx=a.face*10;p.vy=-5}
  if(a.turned&&t===20)p.vx*=.42;
  break;
 case 'power':
  if(!u){p.vy=a.braced?-16.6:-14;p.vx=(axis||a.aim)*5;spark()}
  break;
 case 'grappler':
  if(a.caught&&!a.kicked){
   a.kicked=true;p.vy=-14;p.vx=axis*7;a.active=u;a.end=t+13;spark()
  }
  break;
 case 'wing':
  if(u>=0&&u<a.active){
   a.bank=clamp((a.bank||0)+clamp(axis-(a.bank||0),-.14,.14),-1,1);
   p.vx=9*a.bank;p.vy=-10+5*Math.abs(a.bank);
   if(u%6===0)spark()
  }else if(u===a.active)p.vx*=.5;
  break;
 case 'glider':
  if(u>=a.active&&input.jump&&(p.sailLeft??120)>0){
   p.sailHold=11;p.attack=null;delete p.buffer.jump;
   sailStep(p,input);spark()
  }
  break;
 case 'cat':
  if(t>=12&&t<=24&&!a.kicked&&p.jumps>0&&p.buffer.jump){
   delete p.buffer.jump;p.jumps--;a.kicked=true;
   p.vx=axis*10;p.vy=axis?-9:-12;
   a.end=t+10;spark()
  }
  break;
 case 'tiger':
  if(t<a.start&&input.special){
   let best=188;
   delete a.prey;
   for(const o of rivals(m,p,true)){
    const dx=o.x-p.x,dy=o.y-p.y,d=Math.hypot(dx,dy);
    if(d<best&&dy<-26&&eligible(o)&&(!axis||dx*axis>=0)){
     a.prey=o.i;best=d
    }
   }
  }else if(t<=a.start&&!input.special)delete a.prey;
  if(!u&&a.prey!=null){
   const o=m.players[a.prey];
   if(o&&eligible(o)&&o.y<p.y){
    a.pounce=clamp(Math.atan2(o.x-p.x,p.y-o.y),-1.18,1.18);
    if(a.pounce)p.face=a.face=sign(a.pounce);
    spark()
   }
   delete a.prey
  }
  if(a.pounce!=null&&u<a.active){p.vx=14*Math.sin(a.pounce);p.vy=-14*Math.cos(a.pounce)}
  if(a.pounce!=null&&u===a.active){p.vx*=.32;p.vy*=.55}
  break;
 case 'demon':
  if(!u){
   for(const side of [-1,1])m.bolts.push({style:'fire',p:p.i,x:p.x+side*21,y:p.y-22,
    vx:side*6.4,vy:1.4,gravity:.13,r:9,life:24,a:{kind:'special',dir:'up',face:side,
     label:'双焔の翼・魔火',remote:true,dmg:4,k:3.6,growth:.065,angle:-.51,flight:'arc'}});
   spark()
  }
  if(u>=0&&u<a.active)p.vx+=clamp(axis*8-p.vx,-1.3,1.3);
  break;
 case 'ranged':
  if(!u){
   const aim=axis||a.aim;
   p.vx=aim*7.2;p.vy=-15;
   m.bolts.push({x:p.x,y:p.y-4,vx:-aim*2,vy:10,r:10,life:21,p:p.i,style:'fire',
    a:{kind:'special',remote:true,dir:'up',label:'火輪噴射・火の玉',face:-a.face,
     dmg:4,k:3.4,growth:.055,angle:-.72,flight:'arc'}});
   spark()
  }
  break;
 case 'phase':
  if(u>=a.active&&input.special&&!a.releasedFloat){
   p.vy=.28;p.vx+=clamp(x*6-p.vx,-.75,.75);
   if(u===a.active)spark()
  }else if(u>=a.active)a.releasedFloat=true;
  break;
 case 'trickdog':
  if(u<0){
   if(axis)a.aim=axis;
   p.vx=a.aim*1.4;p.vy=-1.6
  }else if(!u){
   spark();p.x+=a.aim*115;p.y-=120-58*Math.abs(a.aim);
   p.vy=-9.2;p.vx=a.aim*3.2;p.inv=Math.max(p.inv,3);spark()
  }
  break;
 case 'parrot':
 case 'mouse': {
  const mouse=key==='mouse',beat=a.repeatEvery;
  if(u<0){p.vy=-3;break}
  if(u>=a.active){if(u===a.active)p.vx*=.42;break}
  if(u%beat===0){
   a.turn=axis||(u===0?a.aim:0);
   if(a.turn)p.face=a.face=sign(a.turn);
   spark()
  }
  const along=Math.abs(a.turn);
  if(mouse){
   const rush=u%beat<7;
   p.vx=rush?a.turn*13:0;
   p.vy=rush?-14+along*7:-1
  }else{
   p.vx=a.turn*(7-.48*(u%beat));
   p.vy=-12+along*2+1.45*(u%beat)
  }
  break
 }
 case 'bear':
  if(u>=a.active&&u<a.active+10&&input.y>.55&&!a.hip){
   a.hip=a.dropSlam=true;a.end=t+35;spark()
  }
  if(a.hip){p.vy=17;p.vx*=.78}
  break;
 case 'sloth': {
  const pl=mainPlatform(m),side=p.x<pl.x?1:p.x>pl.x+pl.w?-1:0;
  if(t<a.start&&!a.vine&&!a.cutVine&&side&&!p.ledgeLock&&!pl.disabled&&
     (axis||a.aim)*side>.25&&input.y<=.4){
   const edge=side>0?pl.x:pl.x+pl.w;
   if(Math.hypot(edge-p.x,pl.y-p.y)<=186&&p.y>=pl.y-45){
    a.vine=side;a.active=11
   }
  }
  if(!a.vine)break;
  if(x*a.vine<-.3||input.y>.4||pl.disabled){
   a.vine=0;a.cutVine=true;a.active=17;p.vy=-8;break
  }
  const frames=Math.max(1,a.start+a.active-t+1);
  const edge=a.vine>0?pl.x:pl.x+pl.w;
  p.vx=(edge-a.vine*11-p.x)/frames;
  p.vy=(pl.y+33-p.y)/frames;
  break
 }
 case 'weasel':
  if(t===8){
   a.turn=axis;
   if(axis)p.face=a.face=sign(axis);
   spark()
  }
  if(t>=8&&t<18){p.vx=a.turn*12;p.vy=-10+8*Math.abs(a.turn)}
  if(t===18){p.vx*=.35;p.vy=-5}
  break;
 case 'automaton':
  if(t===0&&input.special&&(a.coil||0)<16){
   a.coil=(a.coil||0)+1;a.t=-1;p.vx=x*1.6;p.vy=-.4
  }else if(!t){
   p.vy=-14-(a.coil||0)*.21;p.vx=(axis||a.aim)*4;spark()
  }
  break
 }
}
function arenaMove(p,a,command){
 if(a.dir==='up'&&!command&&UP_ROUTES[p.f.role])return routeMove(p.f.role,a);
 const role=p.f.role,d=a.dir,n=d==='neutral',s=d==='side',u=d==='up';
 function set(label,start,active,end,r,dmg,k,extra={}){
  return {kind:'special',dir:d,air:a.air,face:a.face,t:0,hit:new Set(),spawned:false,
   label:(n?'通常':s?'横':u?'上':'下')+'必殺・'+label,start,active,end,r,dmg,k,angle:-.45,growth:.09,flight:'arc',...extra}
 }
 
 if(role==='limitblade'&&d==='down'&&moonFull(p))return set('月蝕',14,7,58,126,28,13,{limitSpend:true,moonBurst:true,radial:true,growth:.13,angle:-.68,action:'moonBurst'});
 if(role==='trap'&&d==='down'&&a.air)return set('結晶階段',2,1,7,0,0,0,{action:'build'});
 if(a.action==='oreBuild')return set('鉱晶砦',4,1,18,0,0,0,{action:'oreBuild'});
 if(role==='anteater'&&n)return set('蟻塚崩し',10,21,48,29,8,6,{mound:true,angle:-1.15});
 if(role==='ranged'&&n&&a.projectile)a.pick='fire';
 if(role==='relic'&&n&&a.stockCost)a.pick='silver';
 if(role==='relay'&&d==='down'&&!p.relayLock)a.pick='relay';
 if(role==='rush'&&s)return set('疾風三連・初段',5,5,28,38,4,2.4,{series:1,dash:6,growth:.01,angle:-.16});
 if(role==='rush'&&u||role==='martial'&&u&&command==='rise')a.safe=role==='rush'?5:7;
 if(role==='ranged'&&n&&a.projectile)Object.assign(a,{label:'通常必殺・炸裂火球',blast:53,boltLife:45});
 if(role==='power'&&n)return set('城門割り',12,6,39,53,11,8,{holdMax:60,armor:true});
 if(role==='trap'&&n)return set('晶の鏡',3,17,35,0,0,0,{ward:'reflect',action:'mirror'});
 if(role==='grappler'&&s&&a.air)return set('金剛返し',10,8,34,26,0,0,{kind:'grab',grabRange:46,dash:6,airClamp:true});
 if(role==='grappler'&&n)return set('鉄鎖旋回',5,21,43,54,3,2.4,{radial:true,repeatEvery:7,growth:.02,spin:true});
 if(role==='phase'&&n)return set('月の引力',24,6,46,52,9,7,{pull:195,angle:-1.32});
 if(role==='morph'&&p.form!=='beast'&&s)return set('追牙',6,13,39,34,9,7.3,{seek:true});
 if(role==='wing'&&n)Object.assign(a,{label:'通常必殺・蒼翼返し',boltStyle:'return',boltLife:69,wingReturn:true,dmg:5,k:4.2});
 if(role==='resonance'&&n)a.note=true;
 if(role==='resonance'&&s){const count=p.notes||0;return set('残響の連鎖',7,5+7*count,29+7*count,49,count?3:8,count?2:7,{repeatEvery:7,chord:count,growth:count?.015:.09})}
 if(role==='martial'&&n&&!command)return set('不動掌',6,5,28,37,7,5.5,{holdMax:48,palm:true});
 if(role==='glider'&&n)return set('風読みの弓',7,1,27,0,5,4,{holdMax:52,projectile:true,boltStyle:'arrow',boltRadius:6,boltLife:78,boltSpeed:9,boltGravity:.14});
 if(role==='trickdog'&&n)return set('影写し',8,1,27,0,0,0,{action:'echo'});
 if(role==='blood'&&n)return set('血の報復',4,18,43,0,0,0,{action:'revenge'});
 if(role==='threshold'&&n)return set('深淵の口',19,12,52,p.ground?38:0,0,0,{pull:210,kind:p.ground?'grab':'special',grabRange:35,action:p.ground?null:'inhale'});
 if(role==='bear'&&n)return set('山崩し',9,38,59,37,10,7,{dropSlam:true,hip:true,angle:1.32,flight:'spike'});
 if(role==='cat'&&s)return set('月下転移',10,5,33,33,8,6,{warp:true});
 if(role==='demon'&&n)return set('火喰い',4,20,41,0,0,0,{ward:'heal',action:'eat'});
 if(role==='automaton'&&d==='down'){
  if(p.anchorClock)return set('巻き戻し',2,1,16,0,0,0,{action:'rewind',safe:7});
  return set('ゼンマイ巻き',14,1,32,0,0,0,{action:'wind'})
 }
 if(role==='automaton'&&s){
  const wind=p.wind||0;
  return set('機巧輪舞',5,10+5*wind,31+5*wind,44,2,2,{wind,radial:true,repeatEvery:5,chainLink:true,growth:0,spinDash:true,spinSpeed:7+wind,specialStyle:'spin'})
 }
 if(role==='anteater'&&s&&p.ground)return set('舌絡み',13,5,43,46,0,0,{kind:'grab',grabRange:76});
 if(role==='goblin'&&n)a.remoteBomb=true;
 return tactics(p,a,d,set)
}
const GRAPPLE_BOOK={"trap":["晶鎖","水晶振り子",132,10,"back",9,9.5,"#80f5ff"],"relic":["月環鎖","月輪返し",146,12,"up",9,8.2,"#c8acff"],"harvest":["採掘鉤","鉱石落とし",156,14,"down",11,9,"#ffbb69"],"anteater":["伸縮舌","舌車",125,8,"forward",8,9.7,"#ff97b6"],"sloth":["枝絡み","蔓の揺り籠",164,15,"back",10,10.6,"#a5f6a4"],"automaton":["巻取機","歯車射出",140,11,"forward",10,10.4,"#ffe58b"],"grappler":[null,"金剛空転",54,6,"back",14,12.6,"#ffc475"],"morph":[null,"獣牙放り",49,7,"forward",12,11.1,"#ffa071"],"chain":[null,"燕返し投げ",42,4,"up",8,8,"#98faff"],"tiger":[null,"虎爪落とし",47,6,"down",11,9.6,"#ffab55"],"bear":[null,"大熊落とし",58,10,"down",15,11,"#ffa784"],"demon":[null,"鬼火送り",51,8,"up",12,10.7,"#ff858d"]};
function canAirGrab(p){
 return !p.secondary&&!p.legacyArena&&!p.airGrabUsed&&!!GRAPPLE_BOOK[p.f.role]
}
function aimThrow(f,dir,face){
 const [style,flight,angle]={
  forward:['spit','drive',-.34],back:['wheel','arc',-.53],
  up:['sling','lift',-1.43],down:['crush','spike',1.29]
 }[dir];
 return Object.assign(f,{dir,style,flight,angle,face:dir==='back'?-face:face})
}
function equipGrapple(p,a){
 const [wire,name,reach,windup,dir,dmg,k,color]=GRAPPLE_BOOK[p.f.role];
 if(!wire&&!a.air)return a;
 const active=wire?8:5,start=wire&&a.air?Math.ceil(windup/2):windup;
 Object.assign(a,{grapple:true,wire:!!wire,label:a.air?name:wire,grabRange:reach,r:wire?11:19,
  start,active,end:start+active+(wire?22:17),airClamp:a.air,color});
 if(a.air)a.finish=aimThrow({kind:'throw',label:name,dmg,k,color,frames:11,
  growth:wire?.077:.098,lag:wire?15:13},dir,a.face);
 return a
}
function grappleTip(p,a){
 if(a.hookPoint)return a.hookPoint;
 const t=a.t-a.start;
 const u=a.wire?clamp(Math.min((t+1)/5,1-(t-a.active)/9),0,1):1;
 return {x:p.x+a.face*(22+(a.grabRange-22)*u),y:p.y-29,r:a.r}
}
function grappleTargets(m,p,a){
 const enemies=rivals(m,p);
 if(!a.grapple)return enemies;
 return enemies.filter(o=>!o.hold&&o.heldBy===null&&!o.grabImmune&&!o.hpBoss&&Math.abs(p.y-o.y)<=43&&
  !(m.course?.walls&&wallBetween(m,p.x,p.y-29,o.x,o.y-29)))
  .sort((l,r)=>Math.abs(l.x-p.x)-Math.abs(r.x-p.x))
}
function reelGrab(p,v,h,input){
 // Air throws accept a direction throughout the catch, then commit once.
 const frames=h.finish?12:6,u=Math.min(1,h.age/frames);
 if(h.wire){
  const ease=(1-u)**2;
  v.x+=(h.fromX-v.x)*ease;v.y+=(h.fromY-v.y)*ease-9*Math.sin(u*Math.PI)
 }
 if(!h.finish)return false;
 const q=p.buffer.grab||input;
 p.buffer={};v.buffer={};
 const dir=throwDirection(q.x,q.y,p.face);
 if(dir)aimThrow(h.finish,dir,p.face);
 if(u===1){h.age=0;h.reeling=false;h.reach=36}
 return true
}
function wireLedge(m,p,input){
 const a=p.attack,t=a.t-a.start-a.active;
 // Only after the final active frame may a missed wire attach to the lip.
 if(!a.air||t<0||t>9||p.ground||p.stun||p.ledgeLock||input.y>.4||input.x*a.face<-.35){
  a.hookPoint=null;return
 }
 const pl=mainPlatform(m),edge=a.face===1?pl.x:pl.x+pl.w;
 if(t===0){
  if(!pl.main||pl.disabled||(edge-p.x)*a.face<=0||p.y<pl.y-6||
   Math.hypot(edge-p.x,pl.y+29-p.y)>a.grabRange||
   m.course?.walls&&wallBetween(m,p.x,p.y-29,edge,pl.y))return;
  a.hookPoint={x:edge,y:pl.y};
  burst(m,edge,pl.y,a.color,7)
 }
 if(!a.hookPoint)return;
 a.hookPoint.x=edge;a.hookPoint.y=pl.y;
 p.vx=(edge-a.face*11-p.x)/(10-t);p.vy=(pl.y+33-p.y)/(10-t)
}
function arenaStart(m,p,a){
 if(a.grapple&&a.air)p.airGrabUsed=true;
 if(a.action==='royalDive'&&!a.tapped){a.pendingDive=true;a.hip=a.dropSlam=false}if(a.stockCost&&p.relic===a.stockCost)p.relicTimer=600;
 if(a.ride&&['wind','kite'].includes(a.ride)&&!p.ground){
  if(p.rideUsed){a.ride=null;a.r=0;a.end=12}else p.rideUsed=true
 }
 if(a.advance){p.linkWindow=0;p.powerMeter-=20}
 if(a.crush)p.riposte=0;
 if(a.safe)p.inv=Math.max(p.inv,a.safe);
 if(a.chord!=null)p.notes=0;
 if(a.wind!=null){
  if(a.wind===3)p.anchorClock={x:p.x,y:p.y,left:150};
  p.wind=0
 }
 if(a.hip&&p.ground){p.ground=false;p.groundOn=null;p.vy=-8;p.jumps=Math.min(p.jumps,p.f.airJumps)}
 if(a.warp){if(m.course){a.warp=false;a.dash=10}else if(!p.ground&&p.warpUsed){p.attack={...a,warp:false,r:0,end:12};notify(m,'着地で転移回復')}else if(!p.ground)p.warpUsed=true}
 if(a.remoteBomb){const b=m.bolts.find(b=>b.p===p.i&&b.a.remoteBomb);if(b){b.life=1;a.projectile=false;a.end=16}}
}
const vows=[null,["二剣共鳴","同じストック中に異なる2属性の剣で近接攻撃を当てる。飛び道具とガードは対象外。"],["血爪解放","つかみ成功。8秒間、移動速度1.6倍。すべての地上・空中弱が3ヒット。"],["深淵歩","相手の近くで回避2回。地上は左右を入れてガード、空中はガード。地上と空中の合計でよい。ジャスト回避は1回で覚醒。影渡りも再使用可能に。"],["命の織機","2回ガード、または近接ジャストガード1回。発動時に12％回復。"],["天翔無窮","空中で合計3秒行動。8秒間、空中移動速度1.5倍で空中ジャンプ無制限。"],["終焉五刻","15秒ごとに覚醒。強打が5回未満なら5回まで補充。覚醒技でダメージを与えるたびに強打＋1回。5回を超えた分も同じストック中は持ち越す。"]];
const EDICTS=[null,[["天断剣","剣","装備中の剣に応じて転移三連斬、炎の大斬撃、広域凍結、上昇六連撃に変化。"],["巡王剣","巡","往復で二度斬る回転剣。雷は加速、炎は炎上、氷は凍結、風は範囲拡大。"],["聖還","癒","炎上を消し、15％回復。短い無敵を得て上昇する。"]],[["滅爪葬","吸","五連の爪で敵を捕らえ、命中ごとに4％ずつ回復する。"],["獄炎走","突","炎をまとって一直線に突進。ガードを砕き、直撃した敵を燃やす。"],["獣王咆","咆","咆哮で周囲を打ち上げ、三重爪と加速をさらに4秒延長する。"]],[["虚空葬","転","一瞬で敵の背後へ転移。地上の敵は打ち上げ、空中の敵は真下へ叩き落とす。"],["双獄門","挟","敵の左右に門を開き、内向きの魔弾で挟み撃ちにする。"],["時喰い","封","周囲の敵を約1.2秒間停止させる。巨大ボスには停止の代わりに大ダメージ。"]],[["断命鋏","断","傷が深い敵ほど威力が増す。相手の蓄積が100％以上で最大威力。"],["星繭陣","罠","敵のいた場所に糸の罠を張る。0.5秒後に閉じ、命中した敵を縫い止める。"],["命返し","返","近接攻撃に反撃。成功すると22％回復し、相手の動きを封じる。"]],[["白夜翔","翔","上下で高度を操りながら五連撃で敵を運ぶ。"],["千羽扇","扇","7本の羽根を扇状に放つ。至近距離なら複数の羽根が当たる。"],["風返し","風","羽ばたきで敵を押し出し、飛び道具を反射しながら後方へ跳び上がる。"]],[["終天輪","輪","周囲に大爆発。基本24％に、残り強打1回につき2％を加算。最大44％。強打は消費しない。"],["日蝕雨","雨","敵の頭上から5つの光弾を落とす。ダメージを与えた弾ごとに強打＋1回。"],["再創世","環","自身を中心に6回の衝撃波を放つ。発動後は自由に動いて追撃できる。"]]];
function awaken(m,p){
 const pick=p.buffer.edict?.pick,id=p.f.regalia;
 if(!pick||!id||p.legacyArena||p.dead||p.stun||p.guard||p.dodge||p.ledge||p.hold||p.heldBy!=null)return;
 if(!(p.drawCharge>0)){delete p.buffer.edict;return}
 if(p.attack&&!p.attack.linked&&!p.attack.wheel)return;
 const blade=id===1?p.blade||0:0;
 const label=pick===1&&blade?ROYAL_BLADES[blade][3]:EDICTS[id][pick-1][0],o=closest(m,p),face=p.face;
 const a={kind:'special',face,dir:'side',air:!p.ground,label,t:0,hit:new Set(),decree:true,
  edict:pick,blade,royalEnd:true,tint:blade?ROYAL_BLADES[blade][1]:p.f.color,growth:.118,angle:-.66,flight:'arc'};
 const targetX=o?.x??p.x+face*140,targetY=o?.y??p.y;
 const set=extra=>Object.assign(a,extra);
 const rise=(x,y)=>{
  p.ground=false;p.arc=p.groundOn=null;p.coyote=0;p.vy=y;p.vx=x
 };
 // A single cast owns its hit set. The two persistent effects run independently.
 set({start:7,active:6,end:37,dmg:0,k:0,r:0});
 switch(id*10+pick){
 case 11:
  set({finisher:label,radial:true,r:96,dmg:26,k:13});p.vx=face*4;
  if(blade===1){
   shadowStep(m,p,a,o);
   set({start:2,active:9,repeatEvery:3,chainLink:true,royalSeries:true,upFinish:true,dmg:6})
  }
  if(blade===2)set({burn:true,r:119,dmg:36,k:15});
  if(blade===3)set({frost:true,r:150,dmg:20});
  if(blade===4){
   rise(face*3,-9);
   set({dir:'up',start:1,active:18,repeatEvery:3,chainLink:true,royalSeries:true,
    upFinish:true,dmg:4.5,r:90,angle:-1.49})
  }
  break;
 case 12:
  set({projectile:true,wingReturn:true,boltStyle:'return',boltSpeed:blade===1?16:13,boltLife:69,
   boltRadius:blade===4?34:23,sky:1,dmg:blade===2?19:15,k:7,burn:blade===2,frost:blade===3,
   boltVy:0,angle:-.32});break;
 case 13:
  set({dir:'up',start:1,active:10,end:31,dmg:10,k:9.3,r:78,radial:true,angle:-1.28});
  p.damage=Math.max(0,p.damage-15);p.burn=0;p.inv=Math.max(p.inv,14);rise(face*2,-12);break;
 case 21:
  set({finisher:label,active:15,repeatEvery:3,chainLink:true,royalSeries:true,upFinish:true,
   radial:true,r:83,dmg:4,k:13,clawHeal:4});break;
 case 22:
  set({sky:2,start:4,active:17,end:39,spinDash:true,spinSpeed:15,burn:true,crush:true,
   dmg:24,k:13,r:55,finisher:label});break;
 case 23:
  p.fury=(p.fury||0)+240;
  set({start:5,active:9,r:147,radial:true,dmg:18,k:11,angle:-1.5});break;
 case 31:
  shadowStep(m,p,a,o);
  set({start:4,sky:4,radial:true,r:92,dmg:28,k:14,voidStrike:true,finisher:label});break;
 case 32:
  set({action:'edictVolley',sky:1,start:12,targetX,targetY,dmg:14,k:7,angle:-.82});break;
 case 33:
  set({start:9,active:4,end:24,radial:true,r:178,dmg:8,k:2,bind:72});break;
 case 41:
  set({sky:4,execute:true,r:83,start:10,dmg:19,k:10,finisher:label});break;
 case 42:
  set({start:30,active:7,end:45,sky:1,snare:true,remote:true,targetX,targetY,r:87,
   dmg:17,k:5,bind:51});break;
 case 43:
  set({counter:true,restore:22,start:1,active:36,end:49});break;
 case 51:
  rise(face*4,-2);
  set({sky:2,rite:'fly',spinDash:true,spinSpeed:13,start:3,active:20,end:40,
   repeatEvery:4,chainLink:true,royalSeries:true,upFinish:true,r:61,dmg:4.2,k:13,finisher:label});break;
 case 52:
  set({action:'edictVolley',sky:1,start:4,dmg:5,k:5.8,growth:.052,angle:-.48});break;
 case 53:
  rise(-face*3,-7);
  set({start:1,active:20,end:31,ward:'reflect',r:108,radial:true,dmg:12,k:16,angle:-.24});break;
 case 61:{
  const power=Math.min(10,p.heavyBank||0);
  set({start:11,radial:true,r:113+3*power,dmg:24+2*power,k:13+power*.25,finisher:label});break
 }
 case 62:
  set({start:15,active:1,end:41,count:5,spread:39,radius:23,dmg:13,k:10,sky:1,
   targetX,targetY,action:'skyRain'});break;
 case 63:
  p.genesis=108;set({start:1,active:1,end:9});break;
 default:return
 }
 p.attack=a;p.buffer={};p.drawCharge=0;
 burst(m,p.x,p.y-33,p.f.color,28);notify(m,label)
}
const SKY_ARTS=[null,null,[{"name":"炎星雨","tag":"降撃","tip":"相手がいた位置へ上空から3発落とす。","kind":"rain","wait":0,"params":[3,66,14,8]},{"name":"飛獣牙","tag":"滑空突撃","tip":"上下で高度を変えて突撃。空中では着地まで一度。","kind":"fly","wait":0,"params":[4,3,3.1,10.4]},{"name":"喰命牙","tag":"吸血","tip":"踏み込んで噛みつく。命中時に自分のダメージを18％回復。","kind":"bite","wait":420},{"name":"七爪乱舞","tag":"7連撃","tip":"近距離で7段。最後の一撃で吹き飛ばす。","kind":"finish","wait":0,"params":[7,3,2.6,60]}],[{"name":"影渡り","tag":"瞬間移動","tip":"最も近い敵の背後へ瞬間移動し、振り向きざまに斬る。","kind":"blink","wait":210},{"name":"虚空突","tag":"滑空突撃","tip":"上下で高度を変えて突撃。空中では着地まで一度。","kind":"fly","wait":0,"params":[1,13,20,9.4]},{"name":"奈落核","tag":"重力崩壊","tip":"周囲の敵を引き寄せ、中心で重力を爆発させる。ガード中の相手は引き寄せない。","kind":"gravity","wait":300},{"name":"天壊掌","tag":"一撃","tip":"一撃で遠くへ吹き飛ばす。","kind":"finish","wait":0,"params":[1,8,26,67]}],[{"name":"天針雨","tag":"降撃","tip":"相手がいた位置へ上空から5発落とす。","kind":"rain","wait":0,"params":[5,47,10,6]},{"name":"紅糸牢","tag":"縫い止め","tip":"前方に太い糸を飛ばす。命中した敵を縫い止め、必殺をもう一度押すと糸渡りで追撃。","kind":"pin","wait":210},{"name":"命紡ぎ","tag":"25％回復","tip":"詠唱が終わると25％回復し、炎上を消す。詠唱中に攻撃されると失敗。","kind":"mend","wait":720},{"name":"千鳥縫い","tag":"6連撃","tip":"近距離で6段。最後の一撃で吹き飛ばす。","kind":"finish","wait":0,"params":[6,3,2.8,53]}],[{"name":"天翔","tag":"上昇","tip":"風を巻き起こして上昇し、敵を打ち上げる。","kind":"ascend","wait":240},{"name":"渡り風","tag":"滑空突撃","tip":"上下で高度を変えて突撃。空中では着地まで一度。","kind":"fly","wait":0,"params":[5,3,2.9,12.2]},{"name":"双羽の舞","tag":"分身","tip":"その場に分身を6秒間残す。本体が弱攻撃を放つと、分身も少し遅れて攻撃する。","kind":"twin","wait":480},{"name":"一閃嘴","tag":"一撃","tip":"一撃で遠くへ吹き飛ばす。","kind":"finish","wait":0,"params":[1,6,21,58]}],[{"name":"天罰","tag":"降撃","tip":"相手がいた位置へ上空から3発落とす。","kind":"rain","wait":0,"params":[3,85,22,11]},{"name":"星の眷属","tag":"自動射撃","tip":"3つの光球が周囲を巡り、近い敵へ順番に飛ぶ。召喚後は自由に動ける。","kind":"orbit","wait":360},{"name":"始まりの朝","tag":"吸収反撃","tip":"↓のまま長押しで敵弾を3発まで吸収。離すと周囲を吹き飛ばし、光弾を撃ち返す。","kind":"solar","wait":0},{"name":"六重環","tag":"6連撃","tip":"近距離で6段。最後の一撃で吹き飛ばす。","kind":"finish","wait":0,"params":[6,4,3,77]}]];
function skyCommand(m,p,input,a){
 const id=p.f.regalia,data=SKY_ARTS[id];
 if(p.ground)p.skyUsed=false;
 if(!data||!a||p.stun)return;
 if(a.sky){
  if(a.rite==='fly'&&a.t>=a.start&&a.t<a.start+a.active){
   p.vy=clamp(input.y,-1,1)*4.3-p.f.gravity;
   if(p.vy<0&&input.y<-.2){p.ground=false;p.groundOn=null}
  }
  return
 }
 if(a.kind!=='special'||a.dir!=='down'||a.landed||a.tapped)return;
 if(!a.wheel){
  if(!input.special){
   a.tapped=true;
   if(a.pendingDive){
    a.hip=a.dropSlam=true;a.pendingDive=false;
    if(p.ground)arenaStart(m,p,a)
   }
   return
  }
  // Counters work immediately on tap. Open before a roar or slam connects.
  if((a.held||a.t)<9)return;
  a.wheel=true;a.choice=3;a.active=0;a.r=0;
  a.dropSlam=a.hip=a.armor=a.holdMax=a.counter=a.ward=a.solar=false;
  a.end=99;a.start=98;a.action=null
 }
 a.t=9;
 if(input.guard){p.attack=null;p.buffer={};return}
 if(input.special){
  a.focus=Math.min(31,(a.focus||0)+1);
  const {x,y}=input;
  if(Math.max(Math.abs(x),Math.abs(y))>.48)a.choice=Math.abs(x)>Math.abs(y)?(x>0?2:4):(y>0?3:1);
  return
 }
 castArt(m,p,a.choice,a.focus||0)
}
function skyRain(m,p,a){
 for(let i=0;i<a.count;i++){
  const x=a.targetX+(i-(a.count-1)/2)*a.spread;
  const y=a.targetY-257-22*Math.abs(i-(a.count-1)/2);
  m.bolts.push({x,y,floorY:a.targetY,vx:0,vy:10,gravity:.34,r:a.radius,life:48,p:p.i,style:'skyRain',
   a:{kind:'special',dir:'down',remote:true,royalEnd:true,sky:1,edict:a.edict,label:a.label,face:a.face,
    tint:a.tint,dmg:a.dmg,k:a.k,growth:a.growth,angle:a.angle,flight:'arc'}})
 }
}
const ROYAL_BLADES=[["聖剣","#ffdb88","王の剣"],["雷剣","#b7a0ff","倍速・双撃","雷迅閃"],["炎剣","#ff783d","強打×5","煉獄斬"],["氷剣","#70dfff","氷砕回復","絶零界"],["風剣","#66ffbb","無限跳躍","嵐天翼"]];
function fulfill(m,p,id){
 if(p.f.regalia!==id||p.legacyArena||p.dead||p.lives<=0||p.drawLock>0)return;
 p.drawCharge=480;p.drawLock=id===6?0:720;p.vowCount=p.firstBlade=0;
 if(id===2)p.fury=480;
 if(id===3&&p.artLocks)p.artLocks[0]=0;
 if(id===4)p.damage=Math.max(0,p.damage-12);
 if(id===5)p.soar=480;
 if(id===6)p.heavyBank=Math.max(5,p.heavyBank||0);
 burst(m,p.x,p.y-25,p.f.color,24);notify(m,vows[id][0]+'・覚醒')
}
function vowMeter(p){
 const id=p.f.regalia,n=p.vowCount||0;
 if(p.heavyBank&&id===6)return ['強×'+p.heavyBank+' '+Math.ceil((900-n)/60)+'秒',Math.min(100,p.heavyBank*20)];
 if(p.fury||p.soar)return [(p.fury?'三重爪 ':'跳躍∞ ')+Math.ceil((p.fury||p.soar)/60)+'秒',(p.fury||p.soar)/4.8];
 if(p.drawCharge)return ['覚醒 '+Math.ceil(p.drawCharge/60)+'秒',p.drawCharge/4.8];
 if(p.drawLock)return ['再覚醒 '+Math.ceil(p.drawLock/60)+'秒',100-p.drawLock/7.2];
 if(id===1)return [ROYAL_BLADES[p.blade||0][0]+' '+(p.firstBlade?ROYAL_BLADES[p.firstBlade][0][0]+'済':'0/2'),p.firstBlade?50:0];
 if(id===2)return ['つかみ',0];
 if(id===3)return ['回避 '+n+'/2',n*50];
 if(id===4)return ['防御 '+n+'/2',n*50];
 if(id===5)return ['滞空 '+(n/60).toFixed(1)+'/3',n/1.8];
 if(id===6)return ['五刻 '+Math.ceil((900-n)/60)+'秒',n/9]
}
function edictVolley(m,p,a){
 const feather=p.f.regalia===5;
 for(const i of feather?[-3,-2,-1,0,1,2,3]:[-1,1]){
  const face=feather?a.face:-i;
  const x=feather?p.x+face*22:clamp(a.targetX+i*155,8,courseWidth(m)-8);
  const y=(feather?p.y:a.targetY)-28;
  const vx=face*(feather?14*Math.cos(i*.16):12),vy=feather?14*Math.sin(i*.16):0;
  burst(m,x,y,a.tint,8);
  m.bolts.push({x,y,vx,vy,r:feather?10:21,life:feather?39:30,p:p.i,style:'ray',
   a:{kind:'special',remote:true,sky:1,plume:feather,dir:'side',label:a.label,face,
    edict:a.edict,tint:a.tint,dmg:a.dmg,k:a.k,angle:a.angle,growth:a.growth,flight:'arc'}})
 }
}
function genesisWave(m,p,hits){
 if(!p.genesis||p.dead||!p.lives)return;
 if(--p.genesis%18)return;
 const last=!p.genesis,h={x:p.x,y:p.y-27,r:last?135:101};
 burst(m,h.x,h.y,p.f.color,last?30:10);
 for(const foe of rivals(m,p))for(const o of foe.twin?[foe,foe.twin]:[foe]){
  if(!touches(h,o))continue;
  const a={kind:'special',remote:true,dir:'neutral',edict:3,royalEnd:true,
   label:EDICTS[6][2][0],face:sign(o.x-p.x)||p.face,flight:'arc',angle:-.95,
   dmg:last?14:4,k:last?11:1.5,growth:last?.11:.008};
  if(o.justWindow)justDodge(m,p,o,a);
  if(eligible(o))hits.push({p,o,a,h})
 }
}
function shadowStep(m,p,a,o){
 if(!o||o.dead||!o.lives||m.course)return;
 const toward=sign(o.x-p.x)||p.face;
 const side=o.face||-toward;
 const pl=o.groundOn||mainPlatform(m);
 const behind=o.x-side*(o.hpBoss?69:43);
 const x=o.ground&&pl?clamp(behind,pl.x+8,pl.x+pl.w-8):clamp(behind,18,courseWidth(m)-18);
 const y=clamp(o.y,45,courseHeight(m)-25);
 p.shift={x:p.x,y:p.y,left:14};
 burst(m,p.x,p.y-32,a.tint,18);
 p.x=x;p.y=y-2;p.vx=p.vy=0;p.arc=p.groundOn=p.chainCarry=null;p.ground=false;p.coyote=0;
 a.face=p.face=sign(o.x-x)||toward;p.inv=Math.max(p.inv,7);
 burst(m,x,y-35,a.tint,18)
}
function castArt(m,p,pick,focus){
 const id=p.f.regalia,data=SKY_ARTS[id][pick-1],{kind,params,wait,name}=data;
 const locks=p.artLocks??=[0,0,0,0];
 if(locks[pick-1]||kind==='fly'&&!p.ground&&p.skyUsed||kind==='blink'&&m.course){
  p.attack=null;
  notify(m,locks[pick-1]?name+'　あと'+Math.ceil(locks[pick-1]/60)+'秒':kind==='blink'?'転移先なし':'着地で突撃回復');
  return
 }
 if(kind==='solar'){
  const normal=p.attack=move(p,'special','down',p.face);
  normal.tapped=true;normal.held=Math.min(40,9+focus);return
 }
 locks[pick-1]=wait;
 const o=closest(m,p),face=p.face;
 const a=p.attack={kind:'special',dir:'side',face,air:!p.ground,label:name,t:0,hit:new Set(),
  rite:kind,start:3,active:1,end:13,r:0,dmg:0,k:0,royalEnd:true,angle:-.55,growth:.11,flight:'arc',tint:p.f.color};
 switch(kind){
 case 'bite':
  Object.assign(a,{sky:2,start:5,active:9,end:32,r:48,dmg:15,k:10,spinDash:true,spinSpeed:8.5});break;
 case 'blink':
  shadowStep(m,p,a,o);
  Object.assign(a,{sky:4,r:58,dmg:19,k:10,start:6,active:5,end:30});break;
 case 'gravity':
  Object.assign(a,{sky:1,radial:true,r:115,start:39,active:6,end:65,dmg:24,k:12.6,angle:-1.1});break;
 case 'pin':
  Object.assign(a,{dir:'neutral',start:5,end:20,dmg:9,k:4,projectile:true,needle:true,
   boltRadius:18,boltLife:34,boltSpeed:18,boltStyle:'ray'});break;
 case 'mend':Object.assign(a,{start:20,end:32,action:'royalMend'});break;
 case 'ascend':
  p.ground=false;p.groundOn=null;p.coyote=0;p.vy=-9;p.arc=null;
  Object.assign(a,{dir:'up',radial:true,r:51,dmg:8,k:7,start:1,active:7});break;
 case 'twin':p.echo={x:p.x,y:p.y,face,life:360};break;
 case 'orbit':p.orbit=108;break;
 case 'rain':{
  const [count,spread,radius,dmg]=params;
  Object.assign(a,{sky:1,dir:'neutral',count,spread,radius,dmg,k:7.8,start:17,end:44,
   targetX:o?.x??p.x+face*140,targetY:o?.y??p.y,action:'skyRain'});break
 }
 case 'fly':case 'finish':{
  const glide=kind==='fly',[count,beat,dmg,extent]=params;
  const start=glide?5:count===1?12:6,active=count*beat,chain=count>1;
  Object.assign(a,{sky:pick,start,active,end:start+active+(glide?17:21),dmg,k:chain?9.6:12,
   r:glide?44:extent,radial:!glide&&(id===2||id===6),spinDash:glide,spinSpeed:glide?extent:0,
   repeatEvery:chain?beat:0,chainLink:chain,royalSeries:chain,upFinish:chain});
  if(glide){
   if(id===3)p.gate={x:p.x,y:p.y,left:35};
   p.skyUsed=true;
   if(p.ground){p.vy=-3.5;p.ground=false;p.groundOn=null;p.coyote=0}
  }
 }
 }
 notify(m,name);burst(m,p.x,p.y-35,p.f.color,15)
}
function tickRites(m,p){
 const id=p.f.regalia;
 if(id===6||id===5&&!p.drawLock&&!p.ground&&!p.stun&&!p.ledge&&!p.hold&&p.heldBy==null){
  p.vowCount=(p.vowCount||0)+1;
  if(p.vowCount>=(id===6?900:180))fulfill(m,p,id)
 }
 if(p.artLocks)for(let i=0;i<4;i++)if(p.artLocks[i]>0)p.artLocks[i]--;
 if(p.shift&&!--p.shift.left)p.shift=null;
 if(p.drawLock>0)p.drawLock--;
 if(p.drawCharge>0)p.drawCharge--;
 if(p.fireLock>0)p.fireLock--;
 if(p.fury>0)p.fury--;
 if(p.soar>0)p.soar--;
 if(p.orbit>0&&--p.orbit%36===0){
  const o=closest(m,p);
  if(!o||o.dead||o.lives<=0)return;
  const x=p.x,y=p.y-47,dx=o.x-x,dy=o.y-25-y,d=Math.hypot(dx,dy)||1;
  m.bolts.push({x,y,vx:dx/d*12,vy:dy/d*12,life:70,r:16,p:p.i,style:'sun',
   a:{kind:'special',dir:'neutral',face:sign(dx)||p.face,remote:true,eclipseRing:true,label:'星の眷属',
    tint:p.f.color,dmg:8,k:6,growth:.08,angle:-.7,flight:'arc'}})
 }
 const a=p.attack;
 if(a?.rite==='gravity'&&a.t<a.start&&!p.stun){
  for(const o of rivals(m,p,true)){
   if(!eligible(o)||o.hpBoss||o.guard||o.ledge||o.hold||o.heldBy!=null)continue;
   const dx=p.x-o.x,dy=p.y-o.y;
   if(Math.hypot(dx,dy)<295){
    o.vx=clamp(dx*.13,-11,11);
    if(!o.ground)o.vy=clamp(dy*.1,-7,7)
   }
  }
 }
}
function signatureInput(m,p,input){
 const id=p.f.regalia,a=p.attack,link=p.thread;
 if(p.gate&&--p.gate.left<=0)p.gate=null;
 if(link&&--link.left<=0)p.thread=null;
 if(p.stun||p.dodge||p.hold||p.heldBy!=null||p.guard||p.ledge||a?.wheel||p.dead)return;
 function strike(label,face,start,active,dmg,k,r,extra){
  p.face=face;p.buffer={};p.arc=null;
  p.attack={kind:'special',face,dir:'side',t:0,air:true,hit:new Set(),label,start,active,
   end:start+active+14,dmg,k,r,angle:-.62,growth:.1,flight:'arc',royalEnd:true,...extra};
  burst(m,p.x,p.y-34,p.f.color,14);notify(m,label)
 }
 if(id===3&&p.gate&&p.buffer.guard&&a?.sky===2&&a.t>=a.start+3){
  const g=p.gate;
  strike('影戻り',-a.face,1,4,10,8.4,67,{radial:true,recall:true});
  p.gate=null;p.x=g.x;p.y=g.y;p.vx=p.vy=0;p.ground=false;p.groundOn=null;
  p.inv=Math.max(p.inv,4);burst(m,g.x,g.y-30,p.f.color,25);
  return
 }
 if(id===5&&!a&&!p.ground&&p.vy>=0&&p.buffer.attack?.y>.45){
  strike('鶴返し',p.face,2,17,11,8,39,{plunge:true,dir:'down',angle:1.45,flight:'spike'});
  p.vx=input.x*5;
  return
 }
 if(!p.thread)return;
 const o=m.players[link.target];
 if(!o||o.dead||!o.lives||o.heldBy!=null||Math.hypot(p.x-o.x,p.y-o.y)>550){
  p.thread=null;return
 }
 const cross=id===2;
 if(cross?(!input.attack||a&&!a.spinDash):(!p.buffer.special||a&&!a.needle))return;
 const face=sign(o.x-p.x)||p.face;
 p.thread=null;
 const frames=cross?7:clamp(Math.ceil(Math.abs(o.x-p.x)/32),4,13);
 strike(cross?'裏牙':'糸渡り',cross?-face:face,frames,5,cross?10:8.5,cross?9.7:7.3,42,
  {pursuit:link.target,cross,fromX:p.x,fromY:p.y});
 p.ground=false;p.groundOn=null;p.coyote=0
}
function signatureTick(m,p,a){
 if(!a||p.stun)return;
 if(a.plunge){
  if(a.bounced)return;
  if(p.ground){a.end=Math.min(a.end,a.t+10);a.active=0}
  else if(a.t<a.start+a.active)p.vy=a.t<a.start?-1:16
 }
 if(a.pursuit!=null){
  const o=m.players[a.pursuit];
  if(a.t<a.start&&o&&!o.dead&&o.lives>0){
   const u=(a.t+1)/a.start;
   const x=o.x-a.face*38,y=o.y-3-(a.cross?61:19)*Math.sin(Math.PI*u);
   p.vx=(x-p.x)/(a.start-a.t);
   p.vy=(o.y-3-a.fromY)/a.start-(a.cross?61:19)*(Math.sin(Math.PI*u)-Math.sin(Math.PI*a.t/a.start))-p.f.gravity;
   if(a.t===a.start-1)p.vy=y-p.y-p.f.gravity
  }else if(a.t===a.start){p.vx=p.vy=0}
 }
}
function catchSun(m,b,p,h){
 const a=p.attack;
 if(p.f.regalia!==6||p.stun||p.dead||p.suns>=3||b.life<=0||b.style==='field'||b.a?.returnedSun||
    !(a?.solar&&!a.released||a?.wheel&&a.choice===3)||!touches({...h,r:h.r+58},p))return false;
 p.suns=(p.suns||0)+1;b.life=0;
 burst(m,b.x,b.y,p.f.color,12);notify(m,'捕光　'+p.suns+' / 3');return true
}
function releaseSun(m,p,a){
 if(!p.suns)return;
 const o=closest(m,p),face=sign(o.x-p.x)||p.face;
 for(let j=0;j<p.suns;j++){
  const y=p.y-32-j*32,x=p.x+face*34;
  const vy=clamp((o.y-29-y)/Math.max(1,Math.abs(o.x-x)/11),-6,6);
  m.bolts.push({x,y,vx:face*11,vy,life:58,r:13,p:p.i,style:'sun',
   a:{kind:'special',dir:'neutral',face,remote:true,returnedSun:true,eclipseRing:true,label:'返照',
    tint:a.tint||p.f.color,dmg:7,k:7,growth:.09,angle:-.62,flight:'arc'}})
 }
 p.suns=0;notify(m,'返照')
}
function aureliaTick(m,p,input,a){
 if(p.stun||p.dead||p.ledge||p.heldBy!=null||p.hold||p.dodge)return;
 if(p.f.aurelia===2&&!a&&!p.ground&&!p.launch&&input.jump&&input.y<.4&&p.vy>0){
  p.vy=Math.min(p.vy,1.1);
  p.vx+=clamp(input.x*p.f.air-p.vx,-.32,.32)
 }
 if(input.special&&(a?.solar&&!a.released&&(a.held||0)<a.holdMax||
    a?.wheel&&p.f.aurelia===3&&a.choice===3&&a.focus<31)){
  for(const o of rivals(m,p)){
   if(!eligible(o)||o.hpBoss||o.guard||o.ledge||o.hold||o.heldBy!=null)continue;
   const dx=p.x-o.x,dy=p.y-o.y,dist=Math.hypot(dx,dy);
   if(dist>32&&dist<168){
    o.vx+=clamp(dx*.018,-1.85,1.85);
    if(!o.ground)o.vy+=clamp(dy*.014,-1.15,1.15)
   }
  }
 }
}
function royalMove(p,a){
 const id=p.f.regalia;
 if(!id||a.kind==='grab')return a;
 const special=a.kind==='special',heavy=a.kind==='heavy',side=special&&a.dir==='side';
 const blade=id===1?p.blade||0:0;
 a.blade=blade;
 if(special&&a.dir==='up'){
  // The first hit belongs to the takeoff, before the old frame-five whiff.
  const count=[0,5,6,4,5,3,6][id],beat=id===3||id===5?5:3;
  Object.assign(a,{start:1,active:count*beat,end:count*beat+16,r:[0,49,46,57,46,48,55][id],
   chainLink:true,repeatEvery:beat,upFinish:true,royalSeries:true,safe:5,
   dmg:[0,2.4,2.1,3.5,2.7,3.8,2.7][id],k:[0,9,8.4,10,9.2,8.8,9.1][id],growth:.108,angle:-1.42,angleHigh:-1.48,
   label:a.label.split('・').slice(0,2).join('・')+'・'+count+'段'})
 }else if(a.jab){
  const last=a.jab===a.jabCount;
  a.start=last?4:id===3||id===6?3:2;a.active=last?4:3;a.end=a.start+(last?14:7);
  a.r=Math.max(a.r,id===3||id===6?41:36);
  a.dmg=last?[0,6.2,5.7,8.1,6.5,6.7,9.2][id]:[0,2.5,2.1,3.6,2.4,2.8,4.1][id];
  if(last)Object.assign(a,{k:id===3?8.6:7.2,growth:.083,royalEnd:true})
 }else if(heavy){
  a.start=Math.max(8,a.start-(id===3?6:3));a.active+=2;a.end-=3;
  a.r+=10;a.dmg*=1.12;a.royalEnd=true;
  if(p.heavyBank&&(blade===2||id===6))a.banked=true;
  if(p.powerMeter>=100||p.royalCharge||a.banked){
   a.finisher=['','天断・日蝕剣','三獣・紅蓮裂','崩星・虚無天','天衣・千針葬','追憶・白夜翔','終天・暁光'][id];
   a.label+='・'+a.finisher;
   a.r+=id===3?19:14;a.dmg*=1.12;a.k*=1.1;a.growth*=1.12;
   if(id===3||id===6)a.radial=true;
   if(id===4)a.reachOffset=18;
   if(id===5)a.start=6
  }
 }else if(side){
  a.royalEnd=true;
  if(id===1)Object.assign(a,{start:6,active:8,end:29,dmg:14.5,k:9.2,growth:.115,r:42,reachOffset:9,dash:7});
  if(id===2)Object.assign(a,{start:4,active:12,repeatEvery:4,royalSeries:true,upFinish:true,r:44,dmg:3.7,k:8.9,growth:.104,angle:-.48,end:31});
  if(id===3)Object.assign(a,{start:9,holdMax:33,armor:true,dmg:14,k:9.6,r:51,end:37});
 }else if(a.counter){
  a.start=3;a.active=19;a.end=37;return a
 }else if(a.plume||a.needle||a.eclipseRing){
  return a
 }else if(a.ward&&id===5){
  a.active=18;a.end=36
 }else if(a.solar){
  a.royalEnd=true
 }else if(a.moonRing||a.royalFan){
  a.start-=4;a.end-=5;if(a.moonRing){a.boltRadius+=3;a.boltSpeed+=1.5}else a.boltLife+=10;a.dmg+=1.6
 }else if(a.action==='roar'){
  Object.assign(a,{start:10,end:35,r:80,dmg:15,k:10,growth:.115,royalEnd:true})
 }else if(a.mound){
  Object.assign(a,{start:10,end:44,r:37,dmg:13,k:8.6,growth:.096})
 }else if(a.kind==='attack'){
  a.r+=5;a.dmg*=1.13
 }
 if(blade===1){
  a.start=Math.max(1,a.start-2);a.end=Math.max(a.start+a.active+3,a.end-4);
  if(a.projectile)a.boltSpeed+=4;
  if(side){a.dash=14;a.safe=5}
  if(a.jab&&!a.royalEnd)a.dmg+=.65
 }
 if(a.kind==='attack'&&(blade===1||p.fury)){
  // airBeat also works on grounded attacks. Keep the original hitbox and
  // launch angle, with the knockback reserved for the last beat.
  a.swings=p.fury?3:2;a.repeatEvery=2;
  a.totalDamage=a.dmg*(p.fury?1.95:1.65);a.r+=p.fury?12:8;
  a.active=a.swings*2;a.end=Math.max(a.end,a.start+a.active+3);
  a.label+='・'+a.swings+'連';airBeat(a,0)
 }
 if(blade===2){a.dmg*=1.38;a.k*=1.12;a.burn=true}
 if(blade===3){
  if(a.moonRing||a.kind==='attack'||side)a.frost=true;
  a.dmg*=1.18
 }
 if(blade===4){
  if(a.r)a.r+=23;
  if(a.moonRing)a.boltRadius+=7;
  if(side)a.dash+=5;
  if(a.royalSeries)a.lift=(a.lift||1)*1.24
 }
 if(p.royalCharge&&(side||heavy)){
  a.decree=true;a.r+=12;a.dmg*=1.25;a.k*=1.18;a.growth*=1.15;a.label+=p.f.aurelia?'・加護':'・王命'
 }
 return a
}
function royalTick(m,p,input){
 const a=p.attack;
 if(p.f.regalia>1){
  skyCommand(m,p,input,a);signatureTick(m,p,p.attack)
 }
 if(p.f.aurelia)aureliaTick(m,p,input,a);
 if(p.royalCharge>0)p.royalCharge--;
 if(p.bladeFlash>0)p.bladeFlash--;
 if(!a||p.stun||a.wheel&&p.f.regalia!==1)return;
 if(a.decree)p.royalCharge=0;
 if(a.royalSeries&&!a.finalBeat&&chainLast(a)){
  a.finalBeat=a.royalEnd=true;
  a.dmg*=p.f.regalia===2?2.45:2.8;
  a.r+=9;
  if(a.spinDash)a.spinSpeed=2.6
 }
 if(!a.counter||p.f.regalia!==1)return;
 if(!input.special&&!a.wheel)a.tapped=true;
 if(a.tapped||a.t<15)return;
 if(input.guard||!input.special){
  if(!input.guard&&a.choice){
   p.blade=a.choice;p.bladeFlash=30;
   if(p.blade===2&&!p.fireLock&&!p.heavyBank){p.heavyBank=5;p.fireLock=720}
   burst(m,p.x,p.y-36,ROYAL_BLADES[p.blade][1],25);notify(m,ROYAL_BLADES[p.blade][0]+'・抜刀')
  }
  p.attack=null;return
 }
 a.wheel=true;a.active=0;a.t=15;
 const {x,y}=input;
 if(Math.max(Math.abs(x),Math.abs(y))>.48)a.choice=Math.abs(x)>Math.abs(y)?(x>0?2:4):(y>0?3:1)
}
function royalBind(m,att,def,n,color){
 if(def.hpBoss||def.dead||def.lives<=0||def.heldBy!=null)return;
 def.stun=Math.max(def.stun,n);def.sealed=n;def.sealTint=color;
 def.attack=def.launch=def.chainCarry=def.arc=null;def.buffer={};def.vx=def.vy=0;
 def.guard=false;def.ledge=null;def.guardAge=0;
 burst(m,def.x,def.y-36,color,24)
}
function royalParry(m,p,o){
 if(o.hpBoss||o.dead||o.lives<=0)return;
 royalBind(m,p,o,36,p.f.color);p.royalCharge=180;
 notify(m,p.f.aurelia?'時封・加護':'時封・王命');m.freeze=Math.max(m.freeze,7)
}
function royalImpact(m,p,o,a){
 if(a.bind)royalBind(m,p,o,a.bind,p.f.color);
 if(p.f.regalia===1&&a.blade&&a.dmg>0&&!p.drawLock&&!a.remote&&!a.projectile&&!a.moonRing&&!a.edict){
  if(!p.firstBlade){p.firstBlade=a.blade;notify(m,ROYAL_BLADES[a.blade][0]+'・一印')}
  else if(p.firstBlade!==a.blade)fulfill(m,p,1)
 }
 if(p.f.regalia===2&&a.spinDash&&a.finalBeat&&!o.secondary){
  p.thread={target:o.i,left:20}
 }
 if(p.f.regalia===4&&a.needle&&!o.secondary)p.thread={target:o.i,left:48};
 if(p.f.regalia===5&&a.plunge&&!p.attack?.bounced&&p.attack){
  p.attack.bounced=true;p.attack.active=0;p.attack.end=p.attack.t+5;
  p.ground=false;p.groundOn=null;p.vy=-12;p.vx*=.32;
  p.jumps=Math.min(p.f.airJumps,p.jumps+1);burst(m,p.x,p.y,p.f.color,20)
 }
 if(a.rite==='bite'&&p.attack&&!p.attack.fed){
  p.attack.fed=true;p.damage=Math.max(0,p.damage-18);notify(m,'喰命牙・吸収')
 }
 if(a.jab&&p.attack){p.attack.linked=true;gainPower(m,p,4)}
 if(a.needle&&!o.frostLock&&!o.hpBoss){
  royalBind(m,p,o,a.rite==='pin'?40:24,'#ff7992');o.frostLock=86
 }
 if(a.frost&&(!o.frostLock||a.edict===1)&&!o.hpBoss){
  royalBind(m,p,o,a.edict===1?55:38,ROYAL_BLADES[3][1]);o.frostLock=92
 }
 if(!a.royalEnd||a.royalSeries&&!a.finalBeat)return;
 const col=a.blade?ROYAL_BLADES[a.blade][1]:p.f.color;
 p.royalImpact={x:o.x,y:o.y-31,t:a.finisher?24:15,col,angle:Math.atan2(o.vy,o.vx),big:a.decree||a.kind==='heavy'||a.landed,finisher:a.finisher};
 if(a.finisher){m.freeze=Math.max(m.freeze,10);m.shake=Math.max(m.shake,11)}
 burst(m,o.x,o.y-30,col,22);m.freeze=Math.max(m.freeze,a.decree?10:a.jab?4:6)
}
function arenaTick(m,p,input){
 if(p.f.regalia)royalTick(m,p,input);
 const a=p.attack;
 if(p.ground)p.wingKick=p.warpUsed=p.rideUsed=false;
 if(!a||p.stun)return;
 if(a.shadowOrigin&&a.t>a.start&&a.t<a.start+8)p.vx=a.face*9;
 if(a.defensive&&a.t>=a.start+a.active&&!a.parried)p.vx*=.64;
 if(a.wind!=null&&a.t>=a.start){
  if(a.hit.size)a.spinSpeed=2.8;
  if(a.t===a.start+a.active-5){
   Object.assign(a,{chainLink:false,dmg:7+3*a.wind,k:6.8+1.65*a.wind,growth:.115,angle:-.55,r:47+6*a.wind,spinSpeed:1});
   burst(m,p.x,p.y-24,'#ffd675',14+6*a.wind)
  }
 }
 if(p.f.role==='cat'&&a.action==='shadow')exchange(m,p,a,input);if(a.pick)pickMove(p,a,input);
 if(a.ward==='vault'&&Math.abs(input.x)>.35)a.aimX=input.x;
 if(a.action==='companionShift'&&a.t>=13&&input.special&&p.companion.split&&!p.companion.cool){
  const q=p.companion,x=q.x-p.x,y=q.y+35-p.y;a.tether=true;
  p.vx=clamp(x*.23,-11,11);p.vy=clamp(y*.23,-9,9);
  if(p.vy<0){p.ground=false;p.groundOn=null}
 }
 if(a.action==='nap'&&p.ground&&a.t>=20&&a.t<=70&&a.t%10===0){p.damage=Math.max(0,p.damage-2);burst(m,p.x,p.y-35,'#76ffbb',5)}
 if(a.liftOff&&a.t===a.start&&!p.wingKick){p.wingKick=true;p.ground=false;p.groundOn=null;p.vy=-8}
 if(a.cyclone&&a.t<a.start+a.active){
  p.vx*=.65;
  if(!p.ground)p.vy=clamp(p.vy,-1.6,.35);
  if(a.t===a.start+18){a.finalSpin=true;a.dmg=7;a.k=8.8;a.growth=.11;a.angle=-1.25;a.r=61}
 }
 if(a.vortex&&a.t>=a.start){p.vx=a.face*4;if(a.t===a.start+12){a.finalSpin=true;a.dmg=7;a.k=8}}
 if(a.holdMax&&!a.released){
  if(input.special&&(a.held||0)<a.holdMax){
   a.held=(a.held||0)+1;a.t=-1;
   if(a.boltStyle==='arrow')a.pitch=clamp(input.y,-1,1);
  }else{
   a.released=true;const q=(a.held||0)/a.holdMax;
   a.dmg+=q*(a.palm?15:a.armor?14:10);a.k+=q*6;a.r+=a.projectile?0:q*12;
   if(a.palm&&q===1)p.inv=Math.max(p.inv,6);
   if(a.projectile){a.boltSpeed=9+q*11;a.boltVy=(a.pitch||0)*6-1;a.boltGravity=.14-.105*q}
  }
 }
 if(a.series&&a.series<3&&a.t>=6&&a.t<=21&&p.buffer.special){
  const key=p.buffer.special;delete p.buffer.special;
  const finish=a.series===2,high=key.y<-.35,low=key.y>.35;
  p.attack={...a,t:0,hit:new Set(),series:a.series+1,start:4,active:5,end:finish?33:26,
   label:finish?(high?'疾風三連・天':low?'疾風三連・地':'疾風三連・風'):'疾風三連・二段',
   dmg:finish?9:4,k:finish?8:2.6,growth:finish?.10:.012,angle:finish?(high?-1.43:low?1.28:-.29):-.2,
   flight:finish?(high?'lift':low?'spike':'drive'):'arc',r:finish?48:41};p.vx=a.face*6;
 }
 if(a.pull||a.seek||a.warp){
  const o=closest(m,p),dx=o.x-p.x,dy=o.y-p.y,dist=Math.hypot(dx,dy);
  if(a.pull&&a.t>=3&&a.t<a.start&&!o.guard&&eligible(o)&&!o.ledge&&!o.hold&&o.heldBy===null&&dx*a.face>32&&dist<a.pull){
   o.vx=-a.face*Math.min(7,(Math.abs(dx)-32)*.18);if(!o.ground)o.vy=clamp(-dy*.1,-4,4)
  }
  if(a.seek&&a.t===3)a.lock=eligible(o)&&dx*a.face>=0&&dist<=220;
  if(a.seek&&a.t>=4&&a.t<17){
   if(a.lock&&dist>18){p.vx=dx/dist*13;p.vy=dy/dist*13;if(p.vy<0)p.ground=false}
   else p.vx=a.face*3
  }
  if(a.warp&&a.t===6&&!m.course){
   burst(m,p.x,p.y-24,p.f.color,12);
   const cross=dx*a.face>0&&dx*a.face<124&&Math.abs(dy)<65;
   const pl=!a.air&&p.groundOn,goal=cross?o.x+34*a.face:p.x+114*a.face;
   p.x=pl?clamp(goal,pl.x+1,pl.x+pl.w-1):clamp(goal,10,courseWidth(m)-10);
   if(cross&&(p.x-o.x)*a.face>0){a.face*=-1;p.face=a.face}p.inv=Math.max(p.inv,4);p.vx=0;burst(m,p.x,p.y-24,p.f.color,12)
  }
 }
 if((a.spin||a.chord||a.vortex)&&a.t===a.start+a.active-(a.spin?7:5)){a.finalSpin=true;a.dmg=8;a.k=8.5;a.growth=.105;a.angle=-.52}
}
function arenaIntercept(m,b,o,h){if(catchSun(m,b,o,h))return true;
 const wall=o.wall;
 if(wall&&b.style!=='field'&&Math.abs(b.x-wall.x)<b.r+9&&Math.abs(b.y-wall.y)<b.r+42){
  if(!--wall.hp)o.wall=null;b.life=0;burst(m,b.x,b.y,'#a7ebff',15);return true
 }
 const a=o.attack;
 if(!a?.ward||o.dead||o.stun||a.t<a.start||a.t>=a.start+a.active||b.style==='field'||b.life<=0||!touches({...h,r:h.r+28},o))return false;
 a.parried=true;a.end=Math.min(a.end,a.t+10);
 if(a.ward==='vault'){
  o.vy=-11;o.vx=(a.aimX||o.face)*8;o.ground=false;o.groundOn=null;b.p=o.i;b.a.reflected=true;
  b.vx=-sign(o.vx)*10;b.vy=2;b.a.face=sign(b.vx);b.x=o.x+b.a.face*35;b.life=Math.max(24,b.life);a.ward=null
 }else if(a.ward==='heal'){
  const amount=Math.min(o.damage,12,b.a.dmg*.8);o.damage-=amount;b.life=0;notify(m,'回復 '+amount.toFixed(1)+'%')
 }else{
  b.p=o.i;b.vx=-b.vx||-b.a.face*8;b.vy*=-.5;b.a.face=sign(b.vx);b.life=Math.max(24,b.life);
  b.a.dmg=Math.min(30,b.a.dmg*1.2);b.a.k=Math.min(14,b.a.k*1.1);b.x=o.x+b.a.face*47;b.a.reflected=true;b.outHit=b.backHit=false;notify(m,'反射！')
 }
 burst(m,o.x,o.y-30,o.f.color,14);return true
}
function arenaEcho(m,p,hits){
 const q=p.echo;if(!q)return;
 if(p.dead||--q.life<=0){p.echo=null;return}
 if(p.attack?.kind==='attack'&&p.attack.t===p.attack.start&&!q.delay){q.delay=9;q.face=p.attack.face;q.dir=p.attack.dir}
 if(!q.delay||--q.delay)return;
 const h={x:q.x+q.face*28,y:q.y-26+(q.dir==='up'?-28:q.dir==='down'?19:0),r:33};
 burst(m,h.x,h.y,p.f.color,9);const o=closest(m,p);
 if(eligible(o)&&touches(h,o))hits.push({p,o,h,a:{kind:'special',remote:true,face:q.face,dir:q.dir,label:'影の追撃',dmg:5,k:4,growth:.045,angle:-.62}})
}
function airProfile(p){
 if(p.phase==='anchor'||p.form==='beast')return [1,1,0];
 switch(p.f.role){
  case 'power':case 'grappler':case 'bear':return [1,1,0];
  case 'tiger':case 'flameform':case 'martial':return [.93,.94,0];
  case 'phase':return [.54,.59,43];
  case 'sloth':return [.56,.6,14];
  case 'crane':return [.65,.69,31];
  case 'seraph':return [.77,.77,15];
  case 'wing':return [.61,.66,34];
  case 'parrot':return [.6,.64,32];
  case 'demon':return [.66,.69,25];
  case 'chain':case 'weasel':return [.78,.79,36];
  case 'cat':case 'mouse':case 'trickdog':return [.74,.78,24];
  case 'command':case 'duet':case 'resonance':return [.66,.69,19];
  default:return [.75,.78,0]
 }
}
function startArc(p,fromGround,axis){
 const bend=airProfile(p)[2];
 if(!bend){p.arc=null;return}
 const side=Math.abs(axis)>.21?sign(axis):p.face;
 const weave=['wing','parrot','phase','demon'].includes(p.f.role);
 const dir=weave&&!fromGround&&Math.abs(axis)<=.21?-side:side;
 p.arc={t:0,dir,reach:bend*(fromGround?.78:1),span:fromGround?27:21,weave}
}
function arcStep(p,axis){
 const a=p.arc;if(!a)return;
 if(p.ground||p.ledge||p.stun||p.attack?.kind==='special'||p.dodge||p.launch||p.hover||p.hold||p.heldBy!==null||p.wallKickLock||axis*a.dir<-.21){
  p.arc=null;return
 }
 const curve=t=>a.weave?Math.sin(Math.PI*t)**2:(1-Math.cos(Math.PI*t))*.5;
 const delta=curve((a.t+1)/a.span)-curve(a.t/a.span);
 p.x+=a.dir*a.reach*delta*(Math.abs(axis)>.21?.35:1);
 if(++a.t>=a.span)p.arc=null
}
function aerialPower(p,a){
 a.start=Math.max(2,a.start-1);
 a.active+=2;
 a.end=Math.max(a.start+a.active+3,a.end-3);
 a.r*=1.13;
 a.dmg*=a.airMove==='back'?1.12:1.16;
 if(a.bairClean){a.bairClean+=2;a.k*=1.08}
 // A falling heel, a forward hammer and a rear talon have different contact times.
 const role=p.f.role;
 if(a.airMove==='front'&&(a.meteor||['grappler','bear','tiger','harvest','limitblade','automaton','flameform'].includes(role)))
  a.meteor={x:43,y:1,r:21,front:true};
 if(a.airMove==='back'&&['wing','parrot','chain','cat','weasel','demon'].includes(role))
  a.meteor={x:44,y:-2,r:18,front:true};
 if(a.meteor){
  const heavy=['power','grappler','bear','threshold','harvest','tiger'].includes(role);
  const quick=['rush','chain','weasel','cat','mouse','martial'].includes(role);
  const frames=heavy?3:2;
  const delay=a.airMove==='back'?1:a.airMove==='front'?(heavy?4:2):quick?0:heavy?5:['phase','sloth','wing','parrot'].includes(role)?7:3;
  Object.assign(a.meteor,{frames,offset:Math.min(delay,a.active-frames),precise:true});
  a.meteor.r+=2
 }
}
function aimAir(x,y){
 if(Math.max(Math.abs(x),Math.abs(y))<.27)return 'neutral';
 if(Math.abs(y)>=Math.abs(x)*.83)return y<0?'up':'down';
 return 'side'
}
function meteorActive(a){
 const t=a.t-a.start-(a.meteor.offset||0);
 return t>=0&&t<a.meteor.frames
}
const JAB_STRINGS={"rush":"*斬払突斬昇","ranged":"打昇","power":"払斬","trap":"突突昇","grappler":"拳拳蹴","phase":"払昇","morph":"突払突","charge":"打拳","command":"*打払打昇","wing":"*斬払蹴","duet":"打打昇","relay":"*拳打蹴","chain":"突突昇","resonance":"*拳拳打拳昇","martial":"拳拳蹴","glider":"斬突昇","trickdog":"*爪爪払","blood":"斬払昇","dual":"*払突斬蹴","flameform":"拳拳蹴拳昇","relic":"打払","limitblade":"斬昇","threshold":"*拳打拳打払","oath":"打昇","harvest":"打払","cat":"*爪爪払爪昇","parrot":"*突突蹴","tiger":"爪拳蹴","bear":"拳昇","anteater":"突払","sloth":"打昇","weasel":"*爪払爪蹴","mouse":"*拳打拳蹴","automaton":"*拳拳打拳蹴","goblin":"打打払","demon":"爪爪昇","crown":"*斬突払斬昇","trilion":"*爪爪払爪爪昇","nightfall":"*拳払打拳","weaver":"*突突払突昇","crane":"*爪蹴払昇","seraph":"*打払拳","azure":"突突払","cinder":"払斬","veilblade":"*突突突昇","corvid":"*爪爪蹴","pennant":"*払突昇","bulwark":"打斬","yew":"打蹴","orbis":"打払昇"},JAB_NAMES={"拳":"パンチ","蹴":"回し蹴り","突":"突き","昇":"突き上げ","斬":"斬り下ろし","払":"横払い","打":"打撃","爪":"爪撃"};
function lightMove(p,a,index=0){
 const role=p.f.role,beast=p.form==='beast';
 if(a.dir==='down'){
  if((['rush','chain','limitblade','dual','glider','blood','morph','weaver','azure','pennant','veilblade','cinder','bulwark'].includes(role)&&!beast)||(role==='harvest'&&p.forge>0)){
   const reach=role==='rush'?65:role==='chain'?84:78;
   Object.assign(a,{lowReach:reach,r:10,label:'下弱・足元突き',angle:-.52,angleHigh:-.31,flight:'sweep'})
  }else if(['martial','flameform','grappler','resonance','tiger','bear'].includes(role)||beast){
   Object.assign(a,{roundKick:true,r:21,label:'下弱・浮かせ回し蹴り',angle:-1.38,angleHigh:-1.23,flight:'scoop',k:5.7,growth:.053})
  }
  return a
 }
 const raw=beast?'*爪爪拳昇':JAB_STRINGS[role];
 if(!raw||a.dir!=='neutral')return a;
 const auto=raw[0]==='*',seq=auto?raw.slice(1):raw,style=seq[index],last=index===seq.length-1;
 const angle=last?({昇:-81,蹴:-58,突:-19,斬:-35,払:-16,拳:-32}[style]??-37):
  style==='蹴'?-68:index%2?-46:-13;
 const name=style==='拳'&&index%2?'ストレート':JAB_NAMES[style];
 Object.assign(a,{jab:index+1,jabCount:seq.length,jabStyle:style,autoJab:auto,
  label:'弱'+(index+1)+'・'+name,angle:angle*Math.PI/180,angleHigh:angle*Math.PI/180,
  flight:last?(style==='昇'?'lift':style==='払'?'drive':'arc'):'pop'});
 if(index)a.start=last?5:3;
 a.active=last?4:3;
 a.end=last?a.start+15:Math.max(a.start+7,a.end);
 if(last){
  a.dmg*=seq.length>3?1.08:1.23;a.k=Math.max(6.3,a.k*1.45);a.growth=Math.max(.078,a.growth);
 }else{
  a.dmg*=seq.length>=4?.54:.75;a.k=index%2?1.95:1.42;a.growth=0
 }
 return a
}
function nextLight(p,input){
 const a=p.attack;
 const repeat=p.repeatJab;p.repeatJab=false;
 if(!a&&repeat&&input.attack&&p.ground&&!p.stun&&!p.dodge&&!p.landing&&!p.guard&&!input.guard&&
   !Object.keys(p.buffer).length&&direction(input.x,input.y)==='neutral')p.buffer.attack={x:0,y:0,ttl:1};
 if(!a||p.legacyArena||!p.ground||p.dodge||p.stun||p.guard||p.landing)return;
 const key=p.buffer.attack;
 if(a.roundKick&&a.kickHit&&a.t>=a.start+3){
  if(p.buffer.jump||key&&!key.command&&direction(key.x,key.y)==='up')p.attack=null;
  return
 }
 if(!a.jab)return;
 if(a.autoJab&&a.t===a.end-1&&input.attack&&direction(input.x,input.y)==='neutral')p.repeatJab=true;
 if(a.jab>=a.jabCount)return;
 if(key&&!key.command&&direction(key.x,key.y)==='neutral'){
  a.nextJab=true;delete p.buffer.attack
 }
 if(a.t<a.start+a.active)return;
 if(a.nextJab||a.autoJab&&input.attack&&direction(input.x,input.y)==='neutral'){
  p.attack=move(p,'attack','neutral',a.face,null,a.jab)
 }
}
function linkVelocity(att,def,a){
 const space=(def.x-att.x)*a.face;
 // Keep light hits within striking distance without dragging distant opponents in.
 const vx=a.face*Math.min(clamp((57-space)*.14,0,2),a.k*Math.cos(a.angle));
 const vy=a.k*Math.sin(a.angle);
 return {profile:'pop',power:Math.hypot(vx,vy),vx,vy,angle:Math.atan2(vy,vx),sliding:false,
  drag:.86,airDrag:.92,gravity:1,bounce:false,bounced:false,stun:12}
}
const LIFT_BOOK={"phase_up":["月掃き","前後の足元 → 真上",5,7,9,90,4.7,[[39,16,29,3],[0,66,33,5]],true],"trap_up":["晶花","前後の足元 → 胸元 → 真上",6,5,10,89,5.1,[[37,13,28,2],[0,43,31,2],[0,78,31,5]],true],"ranged_up":["火輪","前上 → 真上 → 後ろ上",5,5,9,94,4.9,[[38,43,28,2],[0,70,29,2],[-35,48,30,4]]],"duet_up":["送り灯","後ろ上 → 真上 → 前上",4,6,8,83,4.9,[[-40,42,28,2],[0,66,30,2],[36,49,30,4]]],"relay_up":["霧の噴水","前後の足元 → 真上",5,6,9,90,4.8,[[34,14,26,3],[0,71,30,5]],true],"blood_up":["緋の弧","後ろ上 → 前上",7,7,12,76,5.6,[[-37,49,33,4],[35,59,34,6]]],"rush_dash":["燕返し","低く斬り込み → 振り上げ",4,6,13,68,5.4,[[32,15,26,3],[34,48,28,6]]],"cat_dash":["猫じゃらし","爪払い → 跳ね上げ → 追い爪",4,5,12,79,5.1,[[30,13,24,2],[27,36,26,2],[21,61,28,5]]],"power_dash":["地割り","斧の柄 → 刃で打ち上げ",8,8,18,71,7.2,[[36,23,32,5],[43,50,35,8]]],"chain_side":["二連刺し","下段突き → 斜め上突き",4,5,9,66,4.8,[[45,14,23,3],[49,42,25,5]]],"glider_side":["風切り","横払い → 返し刃",5,6,10,78,5.2,[[37,26,27,3],[28,51,30,5]]],"tiger_side":["虎爪","右爪 → 左爪 → かち上げ",5,5,12,74,5.5,[[31,21,26,2],[37,31,26,2],[29,54,29,5]]],"martial_special":["連環蹴","足払い → 膝 → 蹴り上げ",5,5,15,76,6.7,[[36,14,27,3],[26,30,27,3],[35,59,30,6]]],"flameform_special":["火輪蹴","火花 → 炎の蹴り上げ",6,7,16,69,7,[[37,19,29,4],[36,54,32,7]]],"limitblade_special":["月裂斬","横薙ぎ → 返し斬り → 昇月",7,6,16,82,7.1,[[45,21,33,3],[26,39,34,3],[17,70,35,7]]]};
function liftMove(p,a){
 if(a.air||p.legacyArena||a.advance||a.command||p.f.role==='relay'&&p.relay)return a;
 const id=p.f.role+'_'+(a.kind==='special'?'special':a.dir),spec=LIFT_BOOK[id];
 if(!spec)return a;
 const [name,route,start,beat,lag,degrees,power,points]=spec;
 const active=beat*(points.length-1)+4;
 const label=({dash:'ダッシュ攻撃',side:'横弱',up:'上弱'})[a.dir];
 Object.assign(a,{liftId:id,baseLabel:(a.kind==='special'?'横必殺':label)+'・'+name,beat,
  start,active,end:start+active+lag,flight:'lift',angle:-degrees*Math.PI/180,angleHigh:-degrees*Math.PI/180,
  k:power,growth:a.kind==='special'?.087:a.dir==='up'?.039:.05,repeatEvery:beat,
  fireEnd:!!a.burn,igniteEnd:!!a.kindle});
 liftBeat(a,0);
 return a
}
function liftBeat(a,t){
 const points=LIFT_BOOK[a.liftId][7],i=Math.floor(t/a.beat),last=i===points.length-1;
 a.chainLink=!last;a.burn=last&&a.fireEnd;a.kindle=last&&a.igniteEnd;
 a.r=t%a.beat<4?points[i][2]:0;
 a.dmg=points[i][3];
 a.label=a.baseLabel+'・'+(i+1)+'段目'
}
function liftPoint(a,elapsed){
 const spec=LIFT_BOOK[a.liftId],points=spec[7];
 const t=clamp(elapsed,0,a.active-1),i=Math.floor(t/a.beat);
 const [x,y,r]=points[i],next=points[i+1]||points[i];
 const u=clamp((t%a.beat-2)/(a.beat-2),0,1);
 return {x:x+(next[0]-x)*u,y:y+(next[1]-y)*u,r,both:!!spec[8]&&i===0}
}
function liftBoxes(p,a){
 const q=liftPoint(a,a.t-a.start);
 const front={x:p.x+a.face*q.x,y:p.y-q.y,r:q.r};
 return q.both?[front,{...front,x:p.x-a.face*q.x}]:[front]
}
function keepAirJumps(p){
 return ['rush','phase','wing','duet','chain','glider','trickdog','dual','relic','cat','parrot','sloth','weasel','mouse','demon'].includes(FIGHTERS[p.type].role)
}
function tuneUpAir(p,a){
 const carry=['rush','ranged','trap','phase','morph','wing','duet','relay','chain','resonance','glider','dual','cat','parrot','anteater','weasel','mouse','goblin'].includes(FIGHTERS[p.type].role);
 if(carry){
  if(FIGHTERS[p.type].role==='relay'&&!p.relay)a.hoverLink=true;
  if(FIGHTERS[p.type].role==='goblin')a.end=Math.max(a.start+a.active+3,a.end-5);
  a.comboStarter='up';a.flight='scoop';a.label='空中上・運び';
  a.linkAngle=86;a.linkFrames=clamp(a.end-a.start+11,24,31);
  a.angle=a.angleHigh=-86*Math.PI/180;
  a.k=clamp(a.k,4.6,5.5);a.growth=.064
 }else{
  a.comboStarter=null;a.flight='lift';a.label='空中上・撃墜';
  a.angle=-79*Math.PI/180;a.angleHigh=-87*Math.PI/180;
  a.k=clamp(a.k*1.12,5.4,7.75);a.growth=.126;
  a.end+=3
 }
}
function tuneAir(p,a){
 if(a.airMove==='up')tuneUpAir(p,a);
 const role=p.f.role,n=a.airMove==='neutral',front=a.airMove==='front';
 const swift=['rush','cat','weasel','chain','trickdog','mouse'].includes(role);
 const float=['wing','phase','glider','parrot','duet'].includes(role);
 if(n||front){
  a.linkFrames=clamp(a.end-a.start+(n?11:10)+(swift?3:float?2:0),n?24:22,n?31:29);
  a.linkAngle=n?(float?82:swift?72:77):(swift?61:float?71:65);
 }
 if(['rush','azure'].includes(role)&&['front','back','up','neutral'].includes(a.airMove))a.edge='tip';
 if(['power','grappler','bear','tiger','automaton','cinder','bulwark'].includes(role)&&(front||n||a.airMove==='back'))a.edge='base';
 if(n&&['phase','glider','threshold','command','resonance','relic'].includes(role)){
  a.area=true;a.r*=1.28
 }
 const count=n&&['wing','parrot','chain','mouse'].includes(role)?3:
  n&&['dual','duet','relay','automaton'].includes(role)||front&&['cat','weasel','martial','trickdog','chain'].includes(role)?2:1;
 if(count>1){
  a.swings=count;a.repeatEvery=4;a.active=count*4;
  a.end=Math.max(a.end,a.start+a.active+3);a.totalDamage=a.dmg*1.1;
  airBeat(a,0)
 }
}
function airBeat(a,t){
 const i=Math.floor(t/a.repeatEvery);
 a.chainLink=i<a.swings-1;
 a.dmg=a.totalDamage*(a.chainLink?.45/(a.swings-1):.55);
 a.beatNumber=i+1
}
function edgeContact(p,a,o){
 const distance=a.airMove==='up'?p.y-o.y:a.airMove==='neutral'?Math.hypot(o.x-p.x,o.y-p.y):(o.x-p.x)*a.face;
 const tip=a.edge==='tip';
 const sweet=tip?distance>=(a.airMove==='up'?56:a.airMove==='neutral'?34:58):Math.abs(distance)<=36;
 const scale=sweet?(tip?1.32:1.25):tip&&distance<31?.87:1;
 return {...a,dmg:a.dmg*scale,k:a.k*(sweet?1.16:scale<1?.9:1),growth:a.growth*(sweet?1.12:1),sweet,
  label:a.label+(sweet?tip?'・先端':'・根元':'')}
}
function comboRoute(m,att,def,a){
 if(a.chainLink||a.meteorHit)return a;
 const prior=def.juggle;
 const up=a.kind==='attack'&&!a.air&&a.dir==='up';
 const starter=a.linkFrames>0;
 const repeat=prior?.owner===att.i&&m.frame-prior.frame<55;
 const chase=repeat&&prior.air&&def.stun>0&&a.bairClean&&a.t<a.start+a.bairClean;
 def.juggle={owner:att.i,frame:m.frame,air:starter,up:up?(repeat?prior.up:0)+1:0};
 if(chase){
  notify(m,'空後追撃！');
  return {...a,k:a.k*1.13,growth:a.growth*1.17}
 }
 if(up){
  const count=def.juggle.up;
  const window=def.damage>=10&&def.damage<55;
  if(count>(window?2:1)){
   return {...a,escape:true,face:sign(def.x-att.x)||a.face,angle:-.69,angleHigh:-.69,k:Math.max(8,a.k),flight:'arc'}
  }
  if(window)return {...a,juggleWindow:true}
 }
 return a
}
function move(p,kind,dir,face,command,jabIndex=0){
 let air=!p.ground;
 let a={kind,dir,face,t:0,hit:new Set(),spawned:false,air,label:'',growth:.1};
 if(kind==='attack'){
  if(dir==='neutral')Object.assign(a,air?{start:4,active:10,end:23,dmg:7,k:5.4,angle:-.36,r:40,label:'空中ニュートラル'}:{start:3,active:4,end:12,dmg:4.5,k:3.8,angle:-.17,r:26,label:'弱攻撃'});
  else if(dir==='dash')Object.assign(a,{start:5,active:9,end:25,dmg:9,k:7,angle:-.45,r:43,label:'ダッシュ攻撃'});
  else if(dir==='back')Object.assign(a,{start:6,active:5,end:25,dmg:10,k:8,angle:-.27,r:40,label:'空中後ろ',face:-face});
  else if(dir==='up')Object.assign(a,{start:4,active:7,end:air?21:17,dmg:7,k:5,angle:-1.25,r:40,label:air?'空中上':'上強攻撃'});
  else if(dir==='down')Object.assign(a,{start:5,active:6,end:air?25:18,dmg:7,k:5.5,angle:air?1.18:-.27,r:42,label:air?'空中下':'下強攻撃'});
  else Object.assign(a,{start:air?6:4,active:6,end:air?23:15,dmg:air?9:6,k:air?6.7:5,angle:-.28,r:41,label:air?'空中前':'横強攻撃'});
 }
 if(kind==='heavy'){
  if(dir==='neutral')a.dir=dir='side';
  Object.assign(a,dir==='up'?{start:15,active:7,end:38,dmg:16,k:12,angle:-1.28,r:55,label:'上強打'}:dir==='down'?{start:13,active:8,end:35,dmg:14,k:11,angle:air?1.35:-.18,r:58,label:'下強打'}:{start:14,active:7,end:35,dmg:17,k:12.5,angle:-.43,r:60,label:'横強打'});
 }
 if(kind==='special'){
  if(dir==='up')Object.assign(a,{start:3,active:12,end:31,dmg:10,k:8,angle:-1.2,r:44,label:'上必殺・リフト'});
  else if(dir==='down')Object.assign(a,{start:8,active:10,end:29,dmg:12,k:8,angle:air?1.15:-.55,r:56,label:'下必殺・グラウンドバースト'});
  else if(dir==='neutral'){
   if(p.f.style==='balanced')Object.assign(a,{start:11,active:1,end:30,dmg:8,k:5.8,angle:-.24,r:0,projectile:true,boltSpeed:7.5,boltLife:105,label:'通常必殺・オーブ'});
   else if(p.f.style==='swift')Object.assign(a,{start:6,active:8,end:23,dmg:7,k:5.7,angle:-.28,r:36,label:'通常必殺・パルス'});
   else Object.assign(a,{start:15,active:7,end:36,dmg:14,k:9.5,angle:-.5,r:59,label:'通常必殺・衝撃波'});
  }else if(p.f.style==='heavy')Object.assign(a,{start:9,active:12,end:33,dmg:15,k:10,angle:-.45,r:64,label:'横必殺・突進'});
  else if(p.f.style==='swift')Object.assign(a,{start:5,active:12,end:26,dmg:9,k:8,angle:-.32,r:37,label:'横必殺・閃光'});
  else Object.assign(a,{start:9,active:1,end:31,dmg:10,k:7.2,angle:-.3,r:0,projectile:true,boltSpeed:12,boltLife:55,label:'横必殺・スパーク'});
 }
 if(kind==='grab')Object.assign(a,{dir:'side',start:7,active:4,end:28,dmg:0,k:0,angle:0,r:20,label:'つかみ'});
 const role=p.f.role;
 if(kind==='attack'||kind==='heavy'){
  let key=kind==='heavy'?({up:'hu',down:'hd',side:'hs'}[a.dir]||'hs'):air?({neutral:'an',side:'af',back:'ab',up:'au',down:'ad',dash:'af'}[dir]):({neutral:'jab',side:'side',up:'up',down:'down',dash:'dash',back:'side'}[dir]);
  let [start,active,end,dmg,k,growth,deg,r]=(p.form==='beast'?NOVA_BEAST_NORMALS:role==='relay'?RELAY_NORMALS[p.relay||0]:NORMALS[p.type])[key];
  let [flight,low,high,baseMul,growthMul]=(p.form==='beast'?NOVA_BEAST_FLIGHT:role==='relay'?RELAY_FLIGHTS[p.relay||0]:LAUNCHES[p.type])[key];
  if(kind==='heavy'&&air&&dir==='down'){flight='spike';low=73;high=87}
  Object.assign(a,{start,active,end,dmg,k:k*baseMul,growth:growth*growthMul,angle:low*Math.PI/180,angleHigh:high*Math.PI/180,flight,r});
  if(['rush','morph','wing','command'].includes(role)&&p.form!=='beast'&&['side','back','dash'].includes(dir)){a.r*=p.f.reach;a.reachOffset=7;}
  if(role==='command'&&['hs','side','af','ab'].includes(key)){a.reachOffset=key==='hs'?105:key==='side'?84:70;a.r=key==='hs'?30:25;a.tip=true;}
  if(role==='ranged'&&kind==='attack'&&!air&&dir==='side')Object.assign(a,{r:0,projectile:true,boltSpeed:11,boltLife:15,boltRadius:6,label:'横強・ショートビーム'});
  if(role==='phase'&&p.phase==='anchor'){a.start+=2;a.end+=5;a.dmg*=1.15;a.k*=1.12;a.growth*=1.12;if(dir!=='up'&&!(air&&dir==='down')){a.angle=Math.max(a.angle,-.44);a.angleHigh=Math.max(a.angleHigh,-.21);a.flight=kind==='heavy'?'drive':'arc'}a.r+=4;}
 }else if(kind==='grab'){
  a.r*=p.f.reach;if(role==='grappler'){a.start=6;a.end=24;a.r=25;a.grabRange=48}else if(role==='ranged'){a.start=9;a.end=32;a.r=18}
 }else{
  a.r*=p.f.reach;a.dmg*=p.f.power;
  if(role==='ranged'){
   if(dir==='neutral'||dir==='side'){a.cost=dir==='neutral'?24:18;a.boltRadius=dir==='neutral'?13:7;a.growth=dir==='neutral'?.085:.063;a.dmg=dir==='neutral'?9:6;a.k=dir==='neutral'?6.5:5.1;if(p.energy<a.cost)Object.assign(a,{projectile:false,action:'empty',dmg:0,k:0,r:0,start:4,active:1,end:18,label:'弾切れ'});}
   if(dir==='down')Object.assign(a,{action:'reload',start:16,active:1,end:34,r:0,dmg:0,k:0,label:'下必殺・充填'});
  }
  if(role==='trap'){
   if(dir==='neutral')Object.assign(a,{start:12,active:1,end:34,r:0,projectile:true,boltSpeed:5.1,boltLife:130,boltRadius:10,homing:.1,dmg:7.5,k:5.2,growth:.075,label:'通常必殺・追尾パルス'});
   if(dir==='side')Object.assign(a,{start:10,active:1,end:29,r:0,projectile:false,action:'detonate',label:'横必殺・遠隔起動'});
   if(dir==='down')Object.assign(a,{start:10,active:1,end:26,r:0,projectile:false,action:'placeTrap',label:'下必殺・ビーコン設置'});
  }
  if(role==='grappler'){
   if(dir==='side'&&!air)Object.assign(a,{kind:'grab',start:10,active:9,end:42,r:26,grabRange:46,dash:9,label:'横必殺・クランプ'});
   if(dir==='side'&&air)Object.assign(a,{start:10,active:8,end:34,r:38,dmg:9,k:7,growth:.085,dash:6,label:'横必殺・エアクランプ'});
   if(dir==='neutral')Object.assign(a,{start:13,active:8,end:37,r:49,dmg:12,k:8.8,growth:.1,label:'通常必殺・圧壊'});
   if(dir==='down')Object.assign(a,{start:10,active:7,end:30,r:45,dmg:8.8,k:6,growth:.06,angle:air?1.2:-1.02,label:'下必殺・跳ね上げ'});
  }
  if(role==='phase'){
   if(dir==='down')Object.assign(a,{start:11,active:1,end:24,r:0,action:'phase',dmg:0,k:0,label:'下必殺・重力転換'});
   if(dir==='neutral')Object.assign(a,{start:5,active:10,end:24,r:38,dmg:p.phase==='anchor'?10:7,k:p.phase==='anchor'?8:4.8,growth:p.phase==='anchor'?.12:.06,angle:p.phase==='anchor'?-.32:-1.23,label:'通常必殺・極性パルス'});
   if(dir==='side')Object.assign(a,{start:7,active:7,end:27,r:40,dmg:8,k:6,growth:.085,dash:p.phase==='anchor'?8:13,label:'横必殺・スライド'});
  }
  if(dir==='up'){a.growth=.09;a.k=role==='power'?10:role==='rush'?6.6:8;a.angle=role==='power'?-1.05:-1.38;a.label='上必殺・'+({rush:'ジェット',ranged:'反動浮上',power:'ロケット',trap:'リフト',grappler:'アッパー',phase:'反重力',morph:'結晶上昇',charge:'光翼上昇',command:'魔導跳躍',wing:'羽刃上昇'})[role]}
 }
 if(role==='morph'&&kind==='special'){
  let beast=p.form==='beast';
  if(dir==='down')Object.assign(a,{start:beast?10:18,active:1,end:beast?26:36,r:0,projectile:false,action:'morph',dmg:0,k:0,label:beast?'下必殺・装甲解除':'下必殺・獣装変身'});
  else if(dir==='neutral')Object.assign(a,beast?{start:13,active:7,end:34,r:52,projectile:false,dmg:12.8,k:9.2,growth:.105,angle:-.32,flight:'drive',label:'通常必殺・結晶咆哮'}:{start:9,active:1,end:25,r:0,projectile:true,boltSpeed:9.5,boltLife:60,boltRadius:8,dmg:6.8,k:5.1,growth:.072,angle:-.35,flight:'arc',label:'通常必殺・結晶弾'});
  else if(dir==='up')Object.assign(a,beast?{start:6,active:9,end:33,r:49,dmg:12,k:8.5,growth:.105,angle:-1.26,flight:'lift',label:'上必殺・獣角突き上げ'}:{start:3,active:10,end:27,r:34,dmg:7.8,k:6.2,growth:.075,angle:-1.43,flight:'scoop',label:'上必殺・結晶跳躍'});
  else Object.assign(a,beast?{start:10,active:10,end:37,r:54,projectile:false,dash:9.3,dmg:13.3,k:9.0,growth:.115,angle:-.23,flight:'drive',label:'横必殺・獣装突進'}:{start:5,active:7,end:24,r:34,projectile:false,dash:12.5,dmg:8.4,k:6.2,growth:.08,angle:-.65,flight:'arc',label:'横必殺・閃結走'});
 }
 if(kind==='special'&&role==='charge'){
  if(dir==='neutral')Object.assign(a,(p.charging||p.energy>=1)?{start:9,active:1,end:27+Math.round(p.energy*.12),r:0,projectile:true,chargeFire:true,boltSpeed:8+p.energy*.065,boltLife:90,boltRadius:6+p.energy*.17,dmg:4+p.energy*.17,k:4+p.energy*.09,growth:.052+p.energy*.0008,angle:-.25,flight:'drive',label:'通常必殺・蓄光弾'}:{start:5,active:1,end:13,r:0,projectile:false,action:'chargeStart',dmg:0,k:0,label:'通常必殺・蓄光開始'});
  if(dir==='side')Object.assign(a,{start:7,active:1,end:25,r:0,projectile:true,boltSpeed:14,boltLife:32,boltRadius:6,dmg:5,k:4.8,growth:.055,label:'横必殺・速射'});
  if(dir==='down')Object.assign(a,{start:11,active:6,end:30,r:43,projectile:false,dmg:8,k:6.2,growth:.085,angle:-.9,label:'下必殺・爆光'});
 }
 if(kind==='special'&&role==='command'){
  if(dir==='neutral'){let c=SPELLS[p.spell||0];Object.assign(a,p.energy>=c.cost?{start:c.start,active:1,end:c.end,r:0,projectile:true,cost:c.cost,boltStyle:c.style||'',boltVy:c.style==='fieldSeed'?1:0,boltGravity:c.style==='fieldSeed'?.1:0,boltSpeed:c.speed,boltRadius:c.r,boltLife:c.life,dmg:c.dmg,k:c.k,growth:c.growth,angle:c.angle,flight:c.flight,label:'通常必殺・'+c.name}:{start:4,active:1,end:16,r:0,projectile:false,action:'empty',dmg:0,k:0,label:'魔力不足'});}
  if(dir==='down')Object.assign(a,{start:3,active:1,end:10,r:0,projectile:false,action:'selectSpell',dmg:0,k:0,label:'下必殺・魔導選択'});
  if(dir==='side')Object.assign(a,{start:15,active:5,end:38,projectile:false,r:27,reachOffset:100,tip:true,dmg:9.2,k:7.2,growth:.1,angle:-.15,flight:'drive',label:'横必殺・鎖刃伸長'});
 }
 if(kind==='special'&&role==='wing'){
  if(dir==='neutral')Object.assign(a,{start:5,active:8,end:23,r:34,dmg:5.9,k:5.1,growth:.07,angle:-.6,label:'通常必殺・双翼刃'});
  if(dir==='side')Object.assign(a,{start:6,active:7,end:24,r:33,dash:10.8,dmg:7,k:5.9,growth:.079,angle:-.45,label:'横必殺・滑空斬'});
  if(dir==='down')Object.assign(a,{start:9,active:8,end:29,r:35,dmg:8.5,k:6.5,growth:.094,angle:air?1.25:-.65,label:'下必殺・落翼'});
  if(dir==='up')Object.assign(a,{start:3,active:9,end:26,r:33,dmg:6.1,k:5.8,growth:.077,label:'上必殺・羽刃上昇'});
 }
 // Independent, original special techniques. Each recovery has a distinct movement curve.
 if(kind==='special'){
  if(role==='rush'){
   if(dir==='neutral')Object.assign(a,{start:8,active:7,end:25,r:43,reachOffset:18,dmg:8,k:6.1,angle:-.35,specialStyle:'blade',label:'通常必殺・翠閃斬'});
   if(dir==='side')Object.assign(a,{start:10,active:5,end:29,r:48,reachOffset:28,dmg:10,k:7.2,angle:-.28,specialStyle:'blade',label:'横必殺・月弧斬'});
  }
  if(role==='ranged'&&a.action!=='empty'){
   if(dir==='neutral')Object.assign(a,{boltStyle:'ember',boltVy:-2.6,boltGravity:.12,boltSpeed:6.8,boltLife:100,label:'通常必殺・弧炎弾'});
   if(dir==='side')Object.assign(a,{boltStyle:'ray',boltSpeed:16,boltLife:42,label:'横必殺・閃光射撃'});
  }
  if(role==='power'){
   if(dir==='neutral')Object.assign(a,{start:28,active:6,end:57,r:59,dmg:19,k:11.5,growth:.105,specialStyle:'fist',label:'通常必殺・震鉄拳'});
   if(dir==='side')Object.assign(a,{start:18,active:6,end:42,r:49,reachOffset:12,dmg:14,k:9.8,specialStyle:'fist',label:'横必殺・破城拳'});
  }
  if(role==='trap'&&dir==='neutral')Object.assign(a,{start:12,active:1,end:32,projectile:true,boltStyle:'bomb',boltSpeed:5.5,boltVy:-5.8,boltGravity:.32,boltLife:62,boltRadius:11,homing:0,dmg:10,k:7,growth:.075,label:'通常必殺・時限晶弾'});
  if(role==='phase'&&dir==='side')Object.assign(a,{start:11,active:1,end:31,projectile:true,r:0,dash:0,boltStyle:'fieldSeed',boltSpeed:8,boltVy:1.1,boltGravity:.10,boltLife:50,boltRadius:9,dmg:5,k:3.4,growth:.045,angle:-1.1,label:'横必殺・歪曲柱'});
  if(role==='wing'&&dir==='neutral')Object.assign(a,{start:9,active:1,end:25,r:0,projectile:true,boltStyle:'disc',boltSpeed:9.5,boltLife:48,boltRadius:10,dmg:6.5,k:4.7,label:'通常必殺・蒼翼輪'});
  if(role==='wing'&&dir==='side')Object.assign(a,{start:5,active:18,end:37,r:34,dash:0,specialStyle:'spin',dmg:3.2,k:2.7,growth:.025,repeatEvery:7,label:'横必殺・旋翼'});
  if(role==='morph'&&dir==='side'&&p.form!=='beast')Object.assign(a,{start:8,active:6,end:27,r:43,reachOffset:18,dash:0,specialStyle:'blade',label:'横必殺・結晶斬'});
  if(dir==='up'){
   const recover={
    rush:['bladeRise','翠刃昇斬',1.04,4.5,5,12,32],
    ranged:['recoil','反動噴射',.97,7.2,4,9,32],
    power:['uppercut','鉄拳昇撃',.99,2.5,7,8,37],
    trap:['rocket','晶火推進',.74,3.8,5,16,36],
    grappler:['clutch','昇天抱撃',.94,3.4,5,12,35],
    phase:['float','重力浮揚',.53,5.5,4,17,39],
    morph:p.form==='beast'?['horn','獣角昇撃',1.04,3.0,6,9,34]:['blink','結晶転移',.34,2.5,7,5,31],
    charge:['flare','蓄光噴炎',.91,4.3,5,13,34],
    command:['arc','雷紋跳躍',.70,5.8,6,14,36],
    wing:['spiral','螺旋翼',.68,4.7,3,18,33]
   }[role];
   if(recover){let [recoverMode,label,lift,drift,start,active,end]=recover;Object.assign(a,{recoverMode,label:'上必殺・'+label,lift,drift,start,active,end,specialStyle:recoverMode});if(recoverMode==='spin'||recoverMode==='spiral')Object.assign(a,{repeatEvery:7,dmg:2.6,k:2.5,growth:.025});if(recoverMode==='blink')Object.assign(a,{dmg:7.5,k:6.5,r:38});if(recoverMode==='clutch')Object.assign(a,{airCatch:true,r:28,dmg:8,k:7,angle:-.65,active:7});}
  }
 }
 if(kind==='special'){
  if(dir==='down'){
   const util={rush:{start:5,active:13,end:41,r:0,dmg:0,k:0,counter:true,label:'下必殺・返刃の構え'},power:{start:12,active:36,end:65,r:0,dmg:0,k:0,action:'limit',label:'下必殺・鉄心の蓄力'},grappler:{start:9,active:20,end:44,r:45,dmg:10.2,k:7.2,growth:.085,angle:-.72,dropSlam:true,label:'下必殺・落星'},charge:{start:12,active:1,end:32,r:0,dmg:0,k:0,action:'craft',label:'下必殺・晶石生成'},wing:{start:9,active:1,end:31,r:0,dmg:0,k:0,action:'aura',label:'下必殺・羽環結界'}};
   if(util[role])Object.assign(a,util[role]);
   if(role==='trap'&&air)Object.assign(a,{start:9,active:1,end:25,action:'build',r:0,dmg:0,k:0,label:'下必殺・晶足場'});
  }
  if(role==='charge'&&dir==='side'&&p.item)Object.assign(a,{start:8,active:1,end:29,r:0,projectile:true,throwItem:true,boltStyle:'ember',boltSpeed:9,boltVy:-4,boltGravity:.24,boltRadius:12,boltLife:72,dmg:10,k:7.2,growth:.08,label:'横必殺・晶石投擲'});
  if(role==='duet'){
   if(dir==='down')Object.assign(a,{start:9,active:1,end:24,r:0,dmg:0,k:0,action:'split',label:'下必殺・双魂分離／合流'});
   if(dir==='neutral')Object.assign(a,{start:10,active:1,end:26,r:0,projectile:true,fromCompanion:true,boltStyle:'ember',boltSpeed:7,boltLife:69,boltRadius:10,dmg:6.6,k:4.8,growth:.055,label:'通常必殺・灯霊弾'});
   if(dir==='side')Object.assign(a,{start:8,active:1,end:27,projectile:false,r:0,dmg:0,k:0,action:'companionShift',label:'横必殺・灯霊指令'});
   if(dir==='up')Object.assign(a,{recoverMode:'float',lift:.85,drift:4.8,start:5,active:10,end:33,dmg:7,k:6.5,r:36,label:'上必殺・双灯浮揚'});
  }
  if(role==='relay'){
   const form=p.relay||0;
   if(dir==='down')Object.assign(a,{start:13,active:1,end:33,r:0,dmg:0,k:0,action:'relay',label:'下必殺・三相交代'});
   if(dir==='neutral')Object.assign(a,[{start:10,active:5,end:29,r:33,reachOffset:5,projectile:false,specialStyle:'blade',dmg:5.8,k:4.4,growth:.06,label:'通常必殺・霧灯刃'},{start:6,active:1,end:24,r:0,projectile:true,stopper:true,boltStyle:'ray',boltSpeed:10,boltLife:32,boltRadius:6,dmg:2,k:1.5,growth:0,label:'通常必殺・制止弾'},{start:13,active:8,end:36,r:25,projectile:false,spinDash:true,spinSpeed:8.8,dmg:5.5,k:4.2,growth:.055,label:'通常必殺・輪転'}][form]);
   if(dir==='side')Object.assign(a,[{start:11,active:1,end:32,r:0,projectile:true,boltStyle:'disc',boltSpeed:6,boltLife:38,boltRadius:11,dmg:4.5,k:3.6,growth:.045,label:'横必殺・霧灯輪'},{start:13,active:1,end:35,r:0,projectile:true,boltStyle:'ray',boltSpeed:15,boltLife:23,boltRadius:7,dmg:4.1,k:3.2,growth:.035,label:'横必殺・穿孔弾'},{start:9,active:15,end:42,r:28,projectile:false,spinDash:true,spinSpeed:13.5,dmg:6.2,k:4.8,growth:.06,label:'横必殺・疾輪走'}][form]);
   if(dir==='up')Object.assign(a,[{recoverMode:'float',lift:.85,drift:4,start:5,active:10,end:34,r:26,dmg:4.5,k:3.6,growth:.04,label:'上必殺・霧灯浮揚'},{recoverMode:'recoil',lift:.92,drift:3.3,start:8,active:5,end:36,r:27,dmg:5,k:4.2,growth:.05,label:'上必殺・反動跳躍'},{recoverMode:'arc',lift:.88,drift:4.4,start:6,active:8,end:35,r:26,dmg:5.3,k:4.1,growth:.05,label:'上必殺・跳輪'}][form]);
  }
  if(role==='chain'){
   if(dir==='neutral')Object.assign(a,{start:7,active:1,end:24,r:0,projectile:true,boltStyle:'ray',boltSpeed:13,boltLife:38,boltRadius:6,dmg:5,k:4.4,label:'通常必殺・細光弾'});
   if(dir==='side')Object.assign(a,{start:4,active:16,end:34,r:36,projectile:false,dash:6.8,chain:true,chainLink:true,repeatEvery:4,dmg:2.0,k:3.2,growth:0,angle:-1.05,specialStyle:'blade',label:'横必殺・連月蹴'});
   if(dir==='up')Object.assign(a,{recoverMode:'spiral',lift:.92,drift:3.8,start:4,active:16,end:34,r:37,dmg:1.8,k:3.2,growth:0,repeatEvery:4,chainLink:true,angle:-1.31,chain:true,label:'上必殺・繭糸昇旋'});
   if(dir==='down')Object.assign(a,{start:6,active:12,end:38,r:0,dmg:0,k:0,counter:true,label:'下必殺・影返し'});
  }
 }
 if(kind==='special'&&['resonance','martial','glider','trickdog','blood'].includes(role)){
  const bolt=(label,speed,dmg,k,extra={})=>Object.assign(a,{label,start:9,active:1,end:29,r:0,projectile:true,boltSpeed:speed,boltLife:70,boltRadius:10,dmg,k,growth:.075,...extra});
  const slash=(label,start,active,end,r,dmg,k,extra={})=>Object.assign(a,{label,start,active,end,r,dmg,k,growth:.105,projectile:false,...extra});
  if(role==='resonance'){
   if(dir==='neutral')bolt('通常必殺・共鳴核',8,6,4.8,{boltRadius:12});
   if(dir==='side')slash('横必殺・反響斬',9,7,30,39,8,6.8,{reachOffset:13,specialStyle:'blade'});
   if(dir==='up')slash('上必殺・残響昇光',5,9,32,32,8,7.2,{recoverMode:'arc',lift:.86,drift:5});
   if(dir==='down')slash('下必殺・受け流し',6,11,37,0,0,0,{counter:true});
  }
  if(role==='martial'){
   if(dir==='neutral'||command==='ember'||command==='orb')bolt(command==='ember'?'秘伝・灼紋弾':command==='orb'?'秘伝・環拳弾':'通常必殺・環拳弾',command==='ember'?6.4:9,command==='ember'?12:command==='orb'?9:6,command==='ember'?7:5,{boltRadius:command==='ember'?18:9,boltStyle:command==='ember'?'ember':'ray',start:command==='ember'?13:8});
   else if(dir==='side')slash('横必殺・連環蹴',7,12,33,36,8.5,6.6,{dash:6});
   else if(dir==='up')slash(command==='rise'?'秘伝・昇環拳':'上必殺・昇環拳',command==='rise'?4:7,8,35,38,command==='rise'?13:9,command==='rise'?9.4:7.1,{recoverMode:'uppercut',lift:1.01,drift:2.6});
   else slash('下必殺・鉄身の構え',7,12,40,0,0,0,{counter:true});
  }
  if(role==='glider'){
   if(dir==='neutral')bolt('通常必殺・帆刃',10,6.5,5,{boltStyle:'disc'});
   if(dir==='side')slash('横必殺・裂風',8,7,28,38,8,6.3,{reachOffset:15,specialStyle:'blade'});
   if(dir==='up')slash('上必殺・風紋昇斬',4,11,32,37,8,7.5,{recoverMode:'arc',lift:.9,drift:5});
   if(dir==='down')slash('下必殺・風帆展開',5,1,14,0,0,0,{action:'glide'});
  }
  if(role==='trickdog'){
   if(dir==='neutral')bolt('通常必殺・骨飴爆弾',6.2,8,6,{boltStyle:'bomb',boltVy:-5,boltGravity:.24,boltLife:76});
   if(dir==='side')bolt('横必殺・帰還輪',10,6,5.2,{boltStyle:'return',boltLife:76,boltRadius:8});
   if(dir==='up')slash('上必殺・影跳ね',5,8,30,32,7,6.8,{recoverMode:'recoil',lift:1.05,drift:5});
   if(dir==='down')slash('下必殺・影抜け',5,7,35,0,0,0,{action:'shadow'});
  }
  if(role==='blood'){
   if(dir==='neutral')bolt('通常必殺・灰血弾',8,9,7,{boltStyle:'ember',boltRadius:13});
   if(dir==='side')slash('横必殺・断命拳',15,5,43,49,15,11,{specialStyle:'fist',growth:.13});
   if(dir==='up')slash('上必殺・焔血昇拳',5,9,36,37,11,9.4,{recoverMode:'uppercut',lift:1.06,drift:3.3});
   if(dir==='down')slash('下必殺・紅の代償',12,9,42,49,13,9.4,{dropSlam:true,angle:air?1.35:-.55,growth:.13});
  }
 }
 if(role==='martial'&&kind==='attack'&&command==='electric')Object.assign(a,{dir:'side',label:'秘伝・雷環拳',start:4,active:4,end:30,r:35,reachOffset:9,dmg:11,k:7.8,growth:.10,angle:-1.35,angleHigh:-1.48,flight:'lift'});
 if(kind==='special'&&['dual','flameform','relic','limitblade','threshold','oath','harvest'].includes(role)){
  const shot=(label,dmg,k,extra={})=>Object.assign(a,{label,start:10,active:1,end:30,r:0,projectile:true,boltSpeed:8,boltRadius:10,boltLife:72,dmg,k,growth:.075,...extra});
  const blow=(label,start,active,end,r,dmg,k,extra={})=>Object.assign(a,{label,start,active,end,r,dmg,k,growth:.095,projectile:false,...extra});
  const utility=(label,action,start=12,end=30,extra={})=>blow(label,start,1,end,0,0,0,{action,...extra});
  const rise=(label,dmg=8,k=7,lift=.92)=>blow(label,6,10,34,36,dmg,k,{recoverMode:'arc',lift,drift:4.7});
  if(role==='dual'){
   if(dir==='neutral')shot('通常必殺・糸環',4.5,3.4,{boltSpeed:8,boltStyle:'disc'});
   if(dir==='side')blow('横必殺・操糸斬',8,6,27,30,5.2,4.4,{reachOffset:12,specialStyle:'blade'});
   if(dir==='up')rise('上必殺・糸昇り',5,5.4,.92);
   if(dir==='down')utility('下必殺・糸寄せ','twinRecall',8,24);
  }
  if(role==='flameform'){
   if(dir==='neutral')shot(command==='double'?'秘伝・双焔陣':command==='ember'?'秘伝・灼熱晶弾':command==='orb'?'秘伝・火紋弾':'通常必殺・灯弾',command==='double'?15:command==='ember'?12:command==='orb'?9:6.5,command==='double'?8.8:command==='ember'?7:5.2,{boltStyle:command==='double'?'fieldSeed':'ember',boltRadius:command==='double'?19:command==='ember'?15:9,boltSpeed:command==='double'?6:9,start:command==='double'?17:command==='ember'?13:8});
   if(dir==='side')blow('横必殺・火輪蹴',8,9,31,38,9,7,{dash:5.7});
   if(dir==='up')rise(command==='rise'?'秘伝・焔昇拳':'上必殺・火柱拳',command==='rise'?12:8,command==='rise'?9:7,1.04);
   if(dir==='down')blow('下必殺・残火の構え',7,11,36,0,0,0,{counter:true});
  }
  if(role==='relic'){
   if(dir==='neutral')shot('通常必殺・銀片弾',8,5.6,{stockCost:1,boltStyle:'return'});
   if(dir==='side')shot('横必殺・封函爆弾',13,8.5,{stockCost:2,boltStyle:'bomb',boltVy:-3,boltGravity:.2,boltLife:65});
   if(dir==='up')rise('上必殺・遺物の翼',7.4,6.7,1.02);
   if(dir==='down')shot('下必殺・古灯の陣',4,3.2,{stockCost:1,boltStyle:'fieldSeed',boltSpeed:4,boltVy:2,boltGravity:.13});
   if(a.stockCost>(p.relic??6))utility(a.label+'・残数なし','empty',5,20,{stockCost:0});
  }
  if(role==='limitblade'){
   const full=p.legacyArena&&(p.limit||0)>=100&&dir!=='down';
   if(dir==='neutral')shot(full?'臨界・月断波':'通常必殺・月刃弾',full?16:7,full?10:5.2,{boltStyle:'ray',boltSpeed:full?14:9,boltRadius:full?18:8});
   if(dir==='side')blow(full?'臨界・断月連斬':'横必殺・月裂斬',full?7:9,full?10:6,full?33:31,45,full?17:9,full?10.2:6.4,{reachOffset:full?30:15,specialStyle:'blade'});
   if(dir==='up')rise(full?'臨界・月昇天':'上必殺・月昇斬',full?14:8,full?9.5:7,full?1.16:.91);
   if(dir==='down')utility('下必殺・臨界蓄積','limitCharge',8,52);
   if(full)a.limitSpend=true;
  }
  if(role==='threshold'){
   if(dir==='neutral')shot('通常必殺・異界胞子',7,5,{boltGravity:.15,boltVy:-2,boltStyle:'ember'});
   if(dir==='side')blow('横必殺・棘殻衝撃',12,7,36,47,10,7,{reachOffset:9});
   if(dir==='up')rise('上必殺・触腕跳躍',9,7.8,1.02);
   if(dir==='down'){if(p.damage>=100&&!p.awakeLock)blow('覚醒・虚空絶叫',13,8,43,70,17,12,{awakening:true,growth:.13,angle:-.65});else blow('下必殺・殻の防壁',7,13,39,0,0,0,{counter:true})}
  }
  if(role==='oath'){
   if(dir==='neutral')shot('通常必殺・日輪粒',6,4.5,{boltStyle:'disc'});
   if(dir==='side')blow('横必殺・星殻回転',7,8,29,31,7.5,6,{specialStyle:'spin',dash:5});
   if(dir==='up')rise('上必殺・日輪跳ね',7,6.6,.98);
   if(dir==='down'){if(p.oathReady!==false)blow('契約破り・一閃',16,5,50,49,21,13,{oathSpend:true,growth:.15,specialStyle:'fist',angle:-.42});else blow('下必殺・残響拳',12,5,34,31,5.5,4.5)}
  }
  if(role==='harvest'){
   if(dir==='neutral')utility('通常必殺・晶刃鍛造','forgeOre',12,31,{oreCost:2});
   if(dir==='side')shot('横必殺・鉱晶弾',9,6.7,{oreCost:2,boltStyle:'ember',boltRadius:13});
   if(dir==='up')rise('上必殺・晶翼昇降',8,7.2,1.03);
   if(dir==='down'){if(air)utility('下必殺・鉱晶足場','oreBuild',9,26,{oreCost:1});else utility('下必殺・鉱晶採取','mineOre',17,36)}
   if(a.oreCost>(p.ore??2))utility(a.label+'・鉱晶不足','empty',5,20,{oreCost:0});
  }
 }
 if(kind==='special'&&p.f.arenaNew){const data=ARENA_ADDITIONS[p.type-25],slot=({neutral:0,side:1,up:2,down:3})[dir];if(data&&slot!==undefined){Object.assign(a,data.specials[slot]);a.label=['通常必殺・','横必殺・','上必殺・','下必殺・'][slot]+a.label;if(a.groundGrab&&!air)Object.assign(a,{kind:'grab',r:30,grabRange:47,dmg:0,k:0});if(dir==='up'&&a.r>0)a.angle=-1.4;}}
 if(role==='flameform'&&kind==='attack'&&['electric','heel'].includes(command))Object.assign(a,{dir:'side',label:command==='heel'?'秘伝・反転蹴':'秘伝・焔閃拳',start:5,active:4,end:30,r:34,reachOffset:9,dmg:10,k:7.1,growth:.1,angle:-1.25,angleHigh:-1.4,flight:'lift'});
 if(role==='harvest'&&p.forge>0&&['attack','heavy'].includes(kind)){a.dmg*=1.18;a.k*=1.13;a.growth*=1.10;a.r*=1.13;a.label+='・晶刃'}
 if(role==='dual'&&p.secondary&&kind==='grab')Object.assign(a,{kind:'attack',start:7,active:5,end:26,r:24,dmg:4,k:3.5,growth:.04,angle:-.8,label:'補助・拘束突き'});
 if(kind==='special'&&dir==='up'&&a.r>0){
  // Recovery and air-use limits stay unchanged; only contact/launch changes.
  const multi=role==='wing'||role==='trap'||role==='phase'||role==='chain';
  if(multi){
   a.upFinish=true;
   if(role!=='chain'){
    const count=3,interval=role==='wing'?6:5;
    a.repeatEvery=interval;a.active=count*interval;a.chainLink=true;
    a.dmg=role==='wing'?3.3:role==='trap'?3.7:3.0;
    a.k=role==='wing'?7.0:role==='trap'?7.6:6.8;a.growth=role==='wing'?.106:role==='trap'?.105:.098;
   }else{a.k=5.2;a.growth=.075}
   a.flight='lift';a.angle=-1.36;a.angleHigh=-1.50;
   a.label+='・多段';
  }else{
   a.k=Math.min(10.8,a.k*1.10);
   a.growth=clamp(a.growth*1.28+.025,.10,.145);
   a.flight='lift';a.angle=clamp(a.angle,-1.53,-1.23);a.angleHigh=-1.48;
   a.label+='・単発';
   if(role==='charge'||role==='morph'&&p.form==='beast'){
    a.meteor={x:0,y:19,r:role==='charge'?18:21,frames:3,recovery:true};a.label+=' / 下側メテオ';
   }
  }
 }
 if(kind==='attack'&&air){
  a.airMove=({neutral:'neutral',side:'front',dash:'front',back:'back',up:'up',down:'down'})[dir];
  if(a.airMove==='neutral'||a.airMove==='front'){
   a.comboStarter=a.airMove;
   a.label=a.airMove==='neutral'?'空中ニュートラル・浮かせ':'空中前・浮かせ';
  }
  if(a.airMove==='up'&&p.f.airJumps>=4){
   a.comboStarter='up';a.label='空中上・運び';
  }
  // Rear attacks reward a deliberate turnaround and timing, not low-percent combo spam.
  if(a.airMove==='back'){
   a.bairClean=Math.max(2,Math.ceil(a.active*.6));
   a.k*=.90;a.growth=Math.max(.115,a.growth*1.33+.018);
   a.angle=clamp(a.angle,-.78,-.32);a.angleHigh=clamp(a.angleHigh,-.62,-.34);
   a.flight='drive';a.label='空中後ろ・撃墜';
   a.end+=2; // short punish window remains after the swing
  }
  if(a.airMove==='down'){
   a.r*=1.18;a.active+=4;a.end+=4;
   a.meteor={x:5,y:21,r:(p.form==='beast'?23:([16,15,22,17,20,17,17,17,17,16,17,18,16][p.type]??17))+3,frames:(p.form==='beast'?3:([2,2,3,3,3,2,2,2,2,2,2,2,2][p.type]??2))+1};
  }
  if(a.airMove==='front'&&(role==='power'||p.form==='beast'))a.meteor={x:40,y:0,r:19,frames:3,front:true};
 }
 if(a.airMove&&!p.legacyArena){aerialPower(p,a);tuneAir(p,a)}if(role==='resonance'&&a.dmg){const resonance=1+clamp(p.damage||0,0,150)*.0045;a.k*=resonance;a.growth*=resonance;}
 if(!p.legacyArena&&kind==='attack'&&!a.air&&!command){lightMove(p,a,jabIndex);liftMove(p,a)}
 if(kind==='grab'&&!p.legacyArena&&!p.secondary&&GRAPPLE_BOOK[role])return equipGrapple(p,a);
 if(kind==='special'&&!p.legacyArena){const skill=defenseWindow(arenaMove(p,a,command));if(p.f.regalia)return royalMove(p,skill);return skill.kind==='grab'?grabArt(p,skill):dir==='side'&&!command?liftMove(p,skill):skill}
 return !p.legacyArena&&p.f.regalia?royalMove(p,a):a
}
function hitbox(p,a){if(a.grapple)return grappleTip(p,a);if(a.snare)return {x:a.targetX,y:a.targetY-27,r:a.r};if(a.liftId)return liftBoxes(p,a)[0];
 if(a.lowReach)return {x:p.x+a.face*a.lowReach,y:p.y-10,r:a.r};
 if(a.roundKick)return {x:p.x+a.face*32,y:p.y-14,r:a.r};
 if(a.jab)return {x:p.x+a.face*30,y:p.y-(a.jabStyle==='昇'?38:a.jabStyle==='蹴'?20:26),r:a.r};
 if(a.mound)return {x:p.x+a.face*(40+57*clamp(Math.floor((a.t-a.start)/7),0,2)),y:p.y-24,r:a.r};
 if(a.radial)return {x:p.x,y:p.y-(a.landed?6:27),r:a.r};
 if(a.spinDash)return {x:p.x+a.face*9,y:p.y-25,r:a.r};
 if(a.chainLink&&!a.swings)return {x:p.x+a.face*(a.dir==='up'?9:27),y:p.y-(a.dir==='up'?42:29),r:a.r};
 if(a.airMove){let d=({neutral:[0,-29,.96],front:[39,-29,.83],back:[41,-28,.82],up:[4,-62,.83],down:[5,17,.83]})[a.airMove];return {x:p.x+(d[0]+(d[0]>10?(a.reachOffset||0):0))*a.face,y:p.y+d[1],r:a.r*d[2]}}
 let off=a.dir==='up'?{x:10*a.face,y:-52}:a.dir==='down'?{x:17*a.face,y:-4}:a.dir==='neutral'&&a.air&&a.kind==='attack'?{x:0,y:-27}:a.kind==='grab'?{x:(a.grabRange||35*p.f.reach)*a.face,y:-29}: {x:(35*p.f.reach+(a.reachOffset||0))*a.face,y:-25};
 return {x:p.x+off.x,y:p.y+off.y,r:a.r}
}
function meteorBox(p,a){let d=a.meteor;if(!d)return null;return {x:p.x+d.x*a.face,y:p.y+d.y,r:d.r}}
function aerialContact(p,a,o){if(a.quake&&(!o.ground||Math.abs(p.y-o.y)>12))return null;
 if(a.liftId){
  const h=liftBoxes(p,a).find(box=>touches(box,o));
  return h?{a,h}:null
 }
 let h=hitbox(p,a),sweet=meteorBox(p,a);
 if(a.lowReach){
  if((o.x-p.x)*a.face<0)return null;
  h.x=p.x+a.face*clamp((o.x-p.x)*a.face,12,a.lowReach)
 }
 if(a.kind==='grab'&&!p.legacyArena){
  if((o.x-p.x)*a.face<0)return null;
  // Sweep the hand from the chest to its old tip, retaining the outer reach.
  h.x=clamp(o.x,Math.min(p.x,h.x),Math.max(p.x,h.x))
 }
 if(sweet&&meteorActive(a)&&o.y-26>=p.y+(a.meteor.recovery?3:a.meteor.front?-15:-3)&&touches(sweet,o)){
  let m={...a,k:a.meteor.precise?a.k*1.24:a.k,meteorHit:true,label:a.label+'・メテオ',flight:a.flight==='bounce'?'bounce':'spike',angle:(a.meteor.front?66:80)*Math.PI/180,angleHigh:Math.PI*.49};
  return {a:m,h:sweet}
 }
 if(sweet&&a.t<a.start+(a.meteor.offset||0)&&o.y-26>=p.y+(a.meteor.front?-15:-3)&&touches(sweet,o))return null;
 if(!touches(h,o))return null;
 if(a.edge)a=edgeContact(p,a,o);if(a.bairClean&&a.t>=a.start+a.bairClean)return {a:{...a,label:'空中後ろ・持続',dmg:a.dmg*.8,k:a.k*.78,growth:a.growth*.65,flight:'arc'},h};
 if(a.meteor&&!a.meteor.front&&!a.meteor.recovery)return {a:{...a,label:a.label+'・かすり',dmg:a.dmg*.68,k:a.k*.62,growth:a.growth*.62,flight:'arc',angle:-.52,angleHigh:-.31},h};
 return {a,h}
}
function attackPose(p){
 const a=p.attack;
 if(!a||p.legacyArena||p.stun||p.hpBoss)return null;
 const t=a.t-a.start,u=clamp(t/a.active,0,1);
 const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 const fade=1-smooth((t-a.active)/(a.end-a.start-a.active||1));
 if(a.spin||a.spinDash||a.cyclone||a.vortex||a.specialStyle==='spin'||a.specialStyle==='spiral'){
  const turns=Math.max(1,Math.round(a.active/9)),coil=smooth(a.t/a.start)*(1-smooth((t+2)/3));
  return {roll:Math.PI*2*turns*u-.24*coil,duck:.16*Math.sin(Math.PI*u),shift:0}
 }
 if(a.kind!=='heavy'&&!(a.kind==='attack'&&!a.air&&['down','dash','side','up'].includes(a.dir)))return null;
 const heavy=a.kind==='heavy',low=a.dir==='down',up=a.dir==='up';
 const ready=smooth(a.t/Math.max(1,a.start-3)),strike=smooth((t+3)/4);
 const draw=ready*(1-strike)*(heavy?1:.42),extend=strike*fade*(heavy||low||a.dir==='dash'?1:.6);
 const duck=a.air?0:low?.32*ready*fade:a.dir==='dash'?.22*ready*fade:up?.21*draw:.12*draw;
 return {duck,shift:(up?2:6)*extend-7*draw,draw,extend,heavy}
}
function airBrake(m,p){
 const grab=p.attack;
 if(grab?.kind==='grab'&&grab.t<grab.start+grab.active&&p.vx*grab.face>0){
  for(const o of rivals(m,p)){
   if(!o||!eligible(o)||o.grabImmune||Math.abs(p.y-o.y)>43)continue;
   const gap=(o.x-p.x)*grab.face;
   if(gap>=0&&gap<=Math.abs(p.vx))p.vx=0
  }
 }
 const a=p.attack;
 if(p.ground||p.stun||p.dodge||!a?.air||a.t>=a.start+a.active)return;
 if(a.grapple){
  const pl=mainPlatform(m),outside=p.x<pl.x||p.x>pl.x+pl.w;
  p.vy=Math.min(a.wire&&outside?0:2.4,p.vy)
 }else if(a.airClamp)p.vy=Math.min(0,p.vy);
 else if(a.defensive){
  if(a.ward==='reflect')p.vy=Math.min(p.vy,a.t===0?-2.5:a.t<10?0:.43);
  else if(a.ward==='heal'){
   if(!a.t&&!p.absorbLiftUsed){p.absorbLiftUsed=true;p.vy=Math.min(p.vy,-5)}
   else p.vy=Math.min(p.vy,.85)
  }else p.vy=Math.min(p.vy,a.t<8?0:1.25)
 }
}
function crouchKind(f){
 if(['chain','limitblade','sloth','anteater','trickdog'].includes(f.role))return 'crawl';
 if(['rush','martial','flameform','wing','glider','tiger','morph','blood'].includes(f.role))return 'walk';
 return (f.size||1)<=.88?'flat':'low'
}
function crouchLevel(p){
 return p.ground&&!p.attack&&!p.dead&&!p.ledge&&!p.hold&&p.heldBy==null&&!p.guard&&!p.stun&&!p.dodge&&!p.throwAnim&&!p.hpBoss&&!p.legacyArena?(p.crouch||0)/4:0
}
function crouchStep(p,x,y){
 const down=p.ground&&y>.48&&!p.attack&&!p.dead&&!p.ledge&&!p.hold&&p.heldBy==null&&!p.guard&&!p.stun&&!p.dodge&&!p.throwAnim&&!p.hpBoss&&!p.landing;
 p.crouch=down?Math.min(4,(p.crouch||0)+1):0;
 if(!down)return;
 const crawl=['crawl','walk'].includes(crouchKind(p.f));
 p.vx=crawl?x*1.75:0;
 if(crawl&&x)p.face=Math.sign(x)
}
function hurtbox(p){let h=(p.f.style==='heavy'?59:p.f.style==='swift'?53:56)*(p.f.size||1),r=(p.f.style==='heavy'?20:p.f.style==='swift'?15:17)*(p.f.size||1);const level=crouchLevel(p);
 if(level){
  const mode=crouchKind(p.f),ratio=mode==='flat'?.27:mode==='crawl'?.33:.62;
  const height=h*(1-level*(1-ratio)),radius=Math.min(r,height/2);
  const half=level*(mode==='crawl'?h*.51:mode==='flat'?r*.58:0)+r-radius;
  return {x:p.x,top:p.y-height+radius,bottom:p.y-radius,r:radius,half}
 }
 const pose=attackPose(p);
 if(pose)h=Math.max(2*r,h*(1-pose.duck));
 return {x:p.x+(pose?pose.shift*p.attack.face*(p.f.size||1):0),top:p.y-h+r,bottom:p.y-r,r}}
function touches(h,p){
 if(p.royalBody){
  const x=Math.abs(h.x-p.x),y=p.y-h.y;
  const body=(half,low,high,r)=>Math.hypot(Math.max(0,x-half),y-clamp(y,low,high))<=h.r+r;
  if(p.royalBody==='beast'&&body(56,24,62,24))return true;
  if(p.royalBody==='knight'&&body(9,22,108,22))return true;
  if(p.royalBody==='abyss'&&(body(42,38,150,38)||body(12,154,222,41)))return true
 }let b=hurtbox(p),py=clamp(h.y,b.top,b.bottom);return Math.hypot(Math.max(0,Math.abs(h.x-b.x)-(b.half||0)),h.y-py)<=h.r+b.r}
function eligible(p){return !(p.inv>0||p.dodge>0||p.dead||p.lives<=0)}
function captureInput(p,input){
 if(p.f.regalia&&!p.legacyArena&&Number.isInteger(input.edict)&&input.edict>=1&&input.edict<=3&&
    p.drawCharge>0)p.buffer.edict={pick:input.edict,ttl:18};
 if(['martial','flameform'].includes(p.f.role)){
  p.cmdFrame=(p.cmdFrame||0)+1;p.cmdHistory=(p.cmdHistory||[]).filter(v=>p.cmdFrame-v.t<=(p.legacyArena?29:52));
  if(!p.legacyArena&&p.cmdHistory.length&&p.cmdFrame-p.cmdHistory.at(-1).t>24)p.cmdHistory=[];
  if(!p.cmdHistory.length)p.cmdFace=p.face;
  const x=Math.abs(input.x)>.35?sign(input.x)*p.cmdFace:0,y=Math.abs(input.y)>.35?sign(input.y):0,n=5+x-3*y;
  if(n!==p.cmdLast&&n!==5)p.cmdHistory.push({n,t:p.cmdFrame});p.cmdLast=n;
 }

 for(let k of actions)if(input.pulses?.includes(k)||input[k]&&!p.observed[k]){
  // Score the first fresh press, never a buffered or held input.
  if(!p.legacyArena&&k==='heavy'&&p.attack?.kind==='heavy'&&p.attack.t<p.attack.start){
   const a=p.attack;
   if(!a.triedTiming&&a.start-a.t<=6){
    a.just=true;a.dmg*=1.2;a.k*=1.12;a.growth*=1.12;a.label+='・一閃'
   }
   a.triedTiming=true;continue
  }
  if(k==='attack'&&!p.legacyArena&&!p.ground&&(p.attack||p.stun||p.dodge||p.landing||p.ledge||p.heldBy!=null||p.hold))continue;
  const q=p.buffer[k]={low:input.shortHop||input.dirs?.[k]?.low,ttl:k==='attack'&&!p.legacyArena&&!p.ground?1:BUFFER,x:input.dirs?.[k]?.x??input.x,y:input.dirs?.[k]?.y??input.y};
  if(['martial','flameform'].includes(p.f.role)&&['special','attack'].includes(k)&&p.cmdHistory.length){
   const seq=p.cmdHistory.map(v=>v.n).join(''),age=p.cmdFrame-p.cmdHistory.at(-1).t;
   if(!p.legacyArena)motionCode(p,k,q);else if(age<=5){q.command=p.f.role==='flameform'&&k==='special'&&seq.endsWith('236236')?'double':p.f.role==='flameform'&&k==='attack'&&seq.endsWith('214')?'heel':k==='attack'&&seq.endsWith('623')&&age<=2?'electric':k==='special'?(seq.endsWith('41236')?'ember':seq.endsWith('623')?'rise':seq.endsWith('236')?'orb':null):null;q.commandFace=p.cmdFace;if(q.command)p.cmdHistory=[]}
  }
 }
 // Holding the light attack while airborne in hitstun queues one escape attempt.
 // It does not cancel hitstun, change startup, or auto-repeat in free movement.
 if(p.legacyArena&&p.stun>0&&p.stun<=BUFFER&&!p.ground&&input.attack&&!p.buffer.attack)
  p.buffer.attack={ttl:BUFFER,x:input.dirs?.attack?.x??input.x,y:input.dirs?.attack?.y??input.y};
 p.observed={...input};
}
function ageInput(p){for(let k of Object.keys(p.buffer))if(--p.buffer[k].ttl<=0)delete p.buffer[k]}
function releaseGrab(m,holder,escape=false){
 let h=holder.hold;if(!h)return;let v=m.players[h.target];holder.hold=null;
 if(v.heldBy===holder.i){v.heldBy=null;v.grabImmune=22;if(escape){v.stun=Math.max(v.stun,8);v.vx=holder.face*4;holder.stun=Math.max(holder.stun,12);holder.vx=-holder.face*3}}
}
function startGrab(m,p,o,a,point){
 if(!eligible(o)||o.heldBy!==null||o.hold||o.grabImmune||p.hold||p.heldBy!==null||p.dead||(!p.ground&&!a.airClamp)||Math.abs(p.y-o.y)>43||(o.x-p.x)*a.face<0)return false;
 fulfill(m,p,2);p.crouch=o.crouch=0;p.hold={target:o.i,age:0,airClamp:!!a.airClamp,finish:a.finish,reach:Math.abs(p.x-o.x),time:Math.round(clamp((p.f.role==='grappler'?61:52)+o.damage*.26,52,110)),lastDir:throwDirection(p.observed.x,p.observed.y,p.face),pummel:0,phase:'hold',throwDir:null,throwT:0};
 if(a.grapple)Object.assign(p.hold,{wire:a.wire,color:a.color,fromX:o.x,fromY:o.y,reeling:!!a.finish});
 p.attack=null;p.vx=p.vy=0;p.face=a.face;o.heldBy=p.i;o.attack=null;o.launch=null;o.guard=false;o.guardAge=0;o.stun=0;o.dodge=0;o.vx=o.vy=0;o.ledge=null;o.jumpCut=0;o.buffer={};
 p.powerGroundStreak=0;p.powerGroundFrame=-999;gainPower(m,p,26);m.freeze=Math.max(m.freeze,3);burst(m,point.x,point.y,'#fff0a5',8);tone(180,.08,'triangle',.035);notify(m,a.finish?.label||'GRAB!');return true
}
const THROW_BOOK=[[["sweep","追風"],["send","裏切"],["fan","朧昇"],["spring","土蜘蛛"]],[["pitch","門出"],["loft","帰り火"],["high","空砲"],["trip","焼き印"]],[["cannon","追放刑"],["wheel","反逆裁判"],["column","攻城投石"],["crush","磔刑"]],[["send","Launch"],["loft","Rollback"],["chase","Upload"],["bounce","Shutdown"]],[["cannon","山嵐"],["suplex","裏投げ"],["column","千秋楽"],["palm","奈落送り"]],[["loft","星流し"],["orbit","逆行公転"],["star","銀河旅行"],["float","重い願い"]],[["send","欠片飛ばし"],["toss","反射光"],["chase","結晶塔"],["sweepUp","砕石"]],[["pitch","イジェクト"],["send","リバース"],["column","リフトオフ"],["bounce","メルトダウン"]],[["loft","返却口"],["wheel","巻き戻し"],["star","空飛ぶ本棚"],["float","重版出来"]],[["sweep","フリング"],["toss","スイッチ"],["chase","アップドラフト"],["spring","アイスブレイク"]],[["send","道しるべ"],["wheel","彼岸返し"],["fan","魂送り"],["float","消灯"]],[["loft","出航"],["send","回航"],["high","雲渡し"],["float","沈没"]],[["sweep","旅立ち"],["loft","返し縫い"],["chase","巣送り"],["spring","玉結び"]],[["loft","Coda"],["echo","Da Capo"],["fan","Glissando"],["sweepUp","Fermata"]],[["pitch","巴投"],["wheel","背負投"],["high","飛燕投"],["palm","大外刈"]],[["loft","順風"],["toss","逆風"],["chase","風船"],["float","着陸"]],[["send","ぽーい"],["reverse","おうち帰る？"],["fan","たかいたかい"],["trip","ふせっ"]],[["pitch","放血"],["toss","血の逆流"],["column","供物"],["bury","埋葬"]],[["send","花道"],["loft","奈落返し"],["chase","吊り上げ"],["palm","糸切り"]],[["pitch","火葬"],["wheel","火返し"],["column","昇煙"],["sweepUp","灰化"]],[["toss","追放の儀"],["reverse","歴史改変"],["high","神への献上"],["bounce","石棺"]],[["pitch","十六夜"],["reverse","宵戻し"],["fan","月見櫓"],["bury","月の墓"]],[["cannon","拒絶"],["toss","逆襲"],["high","発狂"],["crush","深淵帰還"]],[["send","宣告"],["wheel","約束違反"],["star","昇華"],["bury","破門"]],[["pitch","出荷"],["send","積み戻し"],["column","巻上機"],["crush","埋め戻し"]],[["sweep","これ落とすね"],["loft","寝返り"],["fan","ひらひらだ"],["spring","おひざ借りるね"]],[["loft","テイクオフ"],["toss","プレイバック"],["star","ハイトーン"],["float","ミュート"]],[["cannon","放虎"],["suplex","虎返投"],["high","放天牙"],["palm","獲物伏せ"]],[["cannon","いってらっしゃい"],["wheel","くるりん"],["star","お空だぞ"],["crush","お昼寝しよう"]],[["send","おすそわけ"],["toss","好き嫌い"],["fan","乾杯"],["bounce","ごちそうさま"]],[["loft","またあした"],["reverse","そっちで寝て"],["high","雲の上へ"],["bury","おやすみなさい"]],[["sweep","吹き流し"],["send","風向反転"],["chase","吹き上げ"],["sweepUp","凪落とし"]],[["send","お届けもの"],["loft","忘れもの"],["chase","ぽんぽーん"],["spring","巣にしまう"]],[["pitch","Release"],["wheel","Rewind"],["high","Lift"],["trip","Press"]],[["sweep","返品"],["toss","横流し"],["fan","吊り上げ"],["trip","売約済み"]],[["toss","Exile"],["orbit","Treason"],["column","Rapture"],["bury","Damnation"]],[["pitch","追放"],["reverse","帰城"],["star","天秤"],["bounce","伏礼"]],[["cannon","牙送り"],["suplex","尾返し"],["high","突き上げ"],["crush","噛み伏せ"]],[["cannon","星送り"],["wheel","反転"],["star","放逐"],["bury","地葬"]],[["loft","結び目"],["orbit","裏返し"],["chase","紡錘"],["sweepUp","地縫い"]],[["sweep","送り風"],["wheel","返し風"],["star","空送り"],["spring","沼落とし"]],[["pitch","放射"],["orbit","反転"],["column","天球"],["float","星屑落とし"]],[["sweep","風送"],["reverse","背負い風"],["column","昇翼"],["spring","縫い留め"]],[["cannon","火葬"],["suplex","火口投げ"],["column","噴火"],["bury","鉄床"]],[["send","糸送り"],["wheel","裏拍子"],["chase","天秤"],["trip","影踏み"]],[["loft","巣立ち"],["orbit","返礼"],["fan","飛翔"],["bounce","地葬"]],[["pitch","先送り"],["wheel","肩越し"],["chase","掲揚"],["spring","杭打"]],[["cannon","追放"],["reverse","門外"],["high","放物線"],["bury","石畳"]],[["sweep","放矢"],["reverse","返し弦"],["fan","打上げ"],["trip","矢留め"]],[["toss","遠心力"],["orbit","逆転"],["star","星昇"],["float","重力井戸"]],[["cannon","獲物飛ばし"],["reverse","縄張り返し"],["column","角投げ"],["crush","噛み伏せ"]],[["pitch","シュート"],["wheel","リロード"],["column","ロケット"],["bounce","スタンプ"]],[["sweep","発車"],["pitch","切り返し"],["fan","観覧車"],["trip","脱輪"]]],THROW_STYLES={"send":[9,5.7,0.068,-33,"arc",14,34,9],"sweep":[8,6.8,0.056,-15,"sweep",12,39,6],"pitch":[11,5.3,0.083,-26,"drive",17,42,13],"cannon":[13,4.4,0.083,-21,"drive",20,44,16],"loft":[8,6.4,0.063,-54,"arc",11,27,19],"toss":[10,5,0.083,-38,"arc",16,32,13],"wheel":[11,5.5,0.081,-40,"arc",16,34,16],"reverse":[12,4.2,0.104,-32,"arc",19,37,19],"echo":[10,1.5,0.154,-36,"arc",20,43,24],"orbit":[10,3.1,0.132,-43,"arc",18,37,31],"suplex":[14,5.4,0.084,-27,"drive",18,41,7],"high":[9,7.5,0.072,-84,"lift",14,10,34],"column":[11,6.6,0.102,-87,"lift",19,5,39],"star":[12,5.1,0.12,-89,"lift",21,2,42],"chase":[7,5.4,0.035,-81,"scoop",7,11,25],"fan":[8,6.6,0.051,-68,"scoop",10,21,29],"spring":[6,3.6,0.026,-85,"scoop",6,16,3],"sweepUp":[7,3.2,0.03,-80,"pop",7,17,3],"palm":[8,3.4,0.027,-88,"scoop",8,13,4],"bounce":[10,7.6,0.044,78,"bounce",12,22,4],"crush":[14,10,0.074,72,"bounce",19,26,5],"bury":[12,4.7,0.043,-61,"pop",13,24,3],"trip":[8,6.3,0.055,-12,"sweep",10,33,4],"float":[7,6.8,0.035,-66,"scoop",9,20,5]};
function groundThrow(p,dir){
 const alt=THROW_BOOK.length-3;
 const type=p.form==='beast'?alt:p.f.role==='relay'&&p.relay?alt+p.relay:p.type;
 const index=['forward','back','up','down'].indexOf(dir);
 const [art,artName]=THROW_BOOK[type][index];
 const [dmg,k,growth,degrees,flight,lag,dx,dy]=THROW_STYLES[art];
 const link=['spring','sweepUp','palm'].includes(art);
 const finisher=['echo','orbit','suplex','reverse','star','column','cannon'].includes(art);
 return {kind:'throw',dir,face:dir==='back'?-p.face:p.face,art,artName,link,finisherThrow:finisher,
  note:p.f.role==='resonance'&&dir==='up',drain:p.f.role==='blood'&&dir==='back',
  mine:p.f.role==='harvest'&&dir==='down',windUp:p.f.role==='automaton'&&dir==='back',
  start:9,dmg,k,growth,angle:degrees*Math.PI/180,flight,lag,dx,dy,label:['前投げ','後投げ','上投げ','下投げ'][index]}
}
function groundThrowStep(m,p,v,h){
 const a=groundThrow(p,h.throwDir),u=++h.throwT/a.start;
 const back=a.dir==='back',down=a.dir==='down';
 const arc=Math.sin(Math.PI*u);
 v.x=p.x+p.face*(back?(36+a.dx)*.5*Math.cos(Math.PI*u)+(36-a.dx)*.5:36+(a.dx-36)*u);
 v.y=p.y-4-(a.dy-4)*u-arc*(back?(a.art==='echo'||a.art==='orbit'?64:36):down?(a.flight==='bounce'?56:23):a.dir==='up'?5:13);
 if(u<1)return;
 releaseGrab(m,p);
 p.throwAnim={dir:a.dir,t:Math.min(12,a.lag),link:a.link,target:v.i};
 p.landing=a.lag;v.inv=0;
 if(!applyHit(m,p,v,a,{x:v.x,y:v.y-28}))return;
 if(a.mine)p.ore=Math.min(8,p.ore+1);
 if(a.windUp)p.wind=Math.min(3,(p.wind||0)+1);
 notify(m,a.artName);
 if(a.finisherThrow&&v.launch?.power>=15){
  burst(m,v.x,v.y-30,p.f.color,16);m.freeze=Math.max(m.freeze,7)
 }else if(a.link)burst(m,v.x,p.y-3,p.f.color,8)
}
function throwGrab(m,p,h){
 let v=m.players[h.target],d=h.throwDir,face=p.face*(d==='back'?-1:1);
 let a={kind:'throw',dir:d,face,dmg:(d==='down'?7:9)*p.f.power,k:d==='up'?10:d==='down'?6.5:11,growth:d==='down'?.05:.1,angle:d==='up'?-1.48:d==='down'?-1.09:-.42,label:({up:'上投げ',down:'下投げ',forward:'前投げ',back:'後投げ'})[d]};
 if(p.f.role==='grappler'){a.dmg=d==='down'?10:d==='up'?9.5:13;a.k=d==='down'?5.1:d==='up'?7.2:d==='back'?13:12;a.growth=d==='down'?.03:d==='up'?.045:.15;a.angle=d==='up'?-1.5:d==='down'?-1.17:d==='back'?-.24:-.37;}
 releaseGrab(m,p);p.throwAnim={dir:d,t:12};p.landing=16;v.inv=0;v.x=p.x+face*34;v.y=p.y-8;applyHit(m,p,v,a,{x:v.x,y:v.y-28});notify(m,a.label);
}
function updateGrabs(m,inputs){
 for(const p of m.players){let h=p.hold;if(!h)continue;let v=m.players[h.target],input=inputs[p.i],vi=inputs[v.i];
  if(p.dead||v.dead||v.heldBy!==p.i||(!p.ground&&!h.airClamp)){releaseGrab(m,p,true);continue}
  h.age++;p.vx=p.vy=0;v.x=p.x+p.face*36;v.y=p.y-4;v.face=-p.face;v.vx=v.vy=0;v.ground=false;v.groundOn=null;
  if((h.reeling||h.wire&&!h.finish&&h.age<=6)&&reelGrab(p,v,h,input))continue;
  if(h.finish){autoThrow(m,p,v,h);continue}
  if(h.phase==='throw'&&!p.legacyArena){groundThrowStep(m,p,v,h);continue}
  if(h.phase==='throw'){if(++h.throwT>=9)throwGrab(m,p,h);else if(h.throwDir==='up')v.y-=h.throwT*2;else if(h.throwDir==='back')v.x=p.x+p.face*(36-h.throwT*7);else if(h.throwDir==='down')v.y=p.y-4+Math.min(5,h.throwT);continue}
  h.time--;if(h.pummel>0)h.pummel--;
  let mash=actions.filter(k=>v.buffer[k]).length,dir=direction(vi.x,vi.y);if(dir!=='neutral'&&dir!==h.vDir)mash++;h.vDir=dir;h.time-=Math.min(5,mash*2);v.buffer={};
  if(h.time<=0){releaseGrab(m,p,true);notify(m,'ESCAPE!');continue}
  let d=throwDirection(input.x,input.y,p.face),q=p.buffer.grab;
  let byButton=q?throwDirection(q.x,q.y,p.face):null;
  if(h.age>=7&&((d&&d!==h.lastDir)||q||p.buffer.special||p.buffer.heavy)){h.phase='throw';h.throwDir=byButton||d||'forward';h.throwT=0;p.buffer={};continue}
  h.lastDir=d;
  if(h.age>=5&&p.buffer.attack&&h.pummel===0){delete p.buffer.attack;h.pummel=13;let dmg=(p.f.role==='grappler'?2.4:1.8)*p.f.power;v.damage+=dmg;p.stats.damage+=dmg;p.stats.hits++;v.hitFlash=6;burst(m,v.x,v.y-32,'#fff0a5',5);tone(260,.06,'triangle',.032);m.lastHitInfo={attacker:p.i,move:'pummel',label:'つかみ打撃',damage:dmg,stun:0,knockback:0,frame:m.frame}}
 }
}
function chainLast(a){return a.t>=a.start+a.active-a.repeatEvery}
function chainVelocity(att,def,a){
 if(a.swings)return {vx:att.vx+(att.x+(a.airMove==='front'?a.face*33:0)-def.x)*.16,vy:att.vy+(att.y-def.y)*.14-.65};
 if(a.liftId){
  const t=a.t-a.start,next=(Math.floor(t/a.beat)+1)*a.beat;
  const q=liftPoint(a,next),frames=Math.max(2,next-t);
  return {vx:clamp(att.vx+(att.x+a.face*q.x-def.x)/frames,-14,14),
   vy:clamp((att.y-q.y+24-def.y)/frames-.85,-12,8)}
 }let up=a.dir==='up',tx=att.x+a.face*(up?9:29),ty=att.y-(up?25:7);return {vx:clamp(att.vx+(tx-def.x)*.28+(def.observed?.x||0)*.7,-13,13),vy:clamp(att.vy+(ty-def.y)*.25+(def.observed?.y||0)*.6,-15,8)}}
function launchVector(att,def,a){
 if(a.jab&&a.jab<a.jabCount)return linkVelocity(att,def,a);
 if(((a.spin||a.chord||a.vortex||a.cyclone)&&!a.finalSpin)||a.series&&a.series<3){
  const vx=clamp((att.x+(a.spin||a.cyclone?sign(def.x-att.x)*25:a.face*36)-def.x)*.14,-6,6);
  return {profile:'scoop',power:2,vx,vy:-1.15,angle:-.4,sliding:false,drag:.96,airDrag:1,gravity:.7,bounce:false,bounced:false,stun:11}
 }
 if(a.chainLink&&!(a.upFinish&&chainLast(a))||a.stopper){let v=a.stopper?{vx:a.face*1.6,vy:-1.05}:chainVelocity(att,def,a),last=a.chainLink&&chainLast(a);return {profile:'scoop',power:Math.hypot(v.vx,v.vy),...v,angle:Math.atan2(v.vy,v.vx),sliding:false,drag:.97,airDrag:1,gravity:.65,bounce:false,bounced:false,stun:a.stopper?11:last?17:12}}

 let profile=a.flight||'arc',f=FLIGHT[profile],percent=def.damage;
 let power=(a.k+a.dmg*.10+percent*(a.growth??.1))/(def.f.weight*(def.f.role==='phase'&&def.phase==='anchor'?1.12:1));if(a.kind==='throw'&&a.art){
  // Soften weight extremes without overriding directional influence.
  if(a.link)power+=Math.max(0,percent-52)*.145/def.f.weight;
  power*=Math.sqrt(def.f.weight);
 }
 power=clamp(power,0,49);
 let angle=lerp(a.angle,a.angleHigh??a.angle,clamp((percent-15)/125,0,1)),face=a.face;
 // Low/mid-percent aerial starters float close enough for pursuit. The original
 // curve returns above ~90%, and a clean power-fighter meteor is unaffected.
 const lift=a.linkFrames&&!a.meteorHit?clamp(((a.sweet?68:88)-percent)/26,0,1):a.comboStarter&&!a.meteorHit?clamp((percent-8)/12,0,1)*clamp((95-percent)/30,0,1):0;
 if(lift>0){
  const neutral=a.comboStarter==='neutral',up=a.comboStarter==='up',weight=def.f.weight*(def.f.role==='phase'&&def.phase==='anchor'?1.12:1);
  const soft=clamp((a.k+a.dmg*.1)*.86+percent*.032,4.9,up?7.0:neutral?8.3:9)/Math.sqrt(weight);
  power=lerp(power,a.linkFrames?clamp(soft,5.2,neutral?7.4:7.85)*(a.sweet?1.12:1):soft,lift);
  angle=lerp(angle,(a.linkAngle?-a.linkAngle:up?-86:neutral?-76:-59)*Math.PI/180,lift);
  if(lift>=.5){profile=neutral?'pop':'scoop';f=FLIGHT[profile]}
  if(neutral&&Math.abs(def.x-att.x)>4)face=sign(def.x-att.x);
 }
 if(profile==='pull'&&percent<65&&Math.abs(def.x-att.x)>14)face=sign(att.x-def.x);
 let sliding=profile==='slide'&&def.ground&&percent<95&&power<9;
 // Glancing sweeps can skim the floor, while a downward hit bounces once on solid ground.
 if(sliding)angle=0;else if(profile==='slide'&&Math.abs(angle)<.13)angle=-.16;
 let baseX=face*Math.cos(angle),baseY=Math.sin(angle),ix=def.observed.x||0,iy=def.observed.y||0;
 let cross=clamp(baseX*iy-baseY*ix,-1,1),theta=Math.atan2(baseY,baseX)+(sliding?0:cross*Math.PI/15);
 let vx=Math.cos(theta)*power,vy=sliding?0:Math.sin(theta)*power;
 const normalStun=clamp((9+power*1.3)*f.stun,10,64);
 const floatStun=a.linkFrames?a.linkFrames:lift>0?clamp(Math.max(24,a.end-a.start+8)+clamp((percent-15)*.045,0,3),24,34):normalStun;
 return {profile,power,vx,vy,baseAngle:Math.atan2(baseY,baseX),angle:Math.atan2(vy,vx),sliding,drag:f.drag,airDrag:f.airDrag,gravity:f.gravity,bounce:!!f.bounce,bounced:false,stun:Math.round(lerp(normalStun,floatStun,lift)),comboLift:lift};
}
function blockImpact(m,att,def,a){
 const weight=def.f.weight*(def.phase==='anchor'?1.12:1);
 const impact=clamp((2+a.dmg*.32+(a.k||0)*.36+(a.kind==='heavy'?2:0))/weight,3,16);
 const dir=a.face||sign(def.x-att.x)||1;
 def.blockLag=Math.round(impact)+1;
 def.recoil=dir*impact;
 def.vx=dir*impact*.72;
 if(!a.remote&&!a.chainLink)att.vx-=dir*Math.min(3,impact*.21/att.f.weight);
 m.freeze=Math.max(m.freeze,Math.round(impact*.7))
}
function registerParry(m,att,def){
 def.guardAge=4;
 const marks=def.parryMarks??={};
 const n=marks[att.i]=(marks[att.i]||0)+1;
 if(n<3){notify(m,'PARRY  '+n+'/3');return}
 marks[att.i]=0;
 if(att.hold)releaseGrab(m,att,true);
 att.stun=Math.max(att.stun,60);
 att.attack=null;att.buffer={};att.guard=false;att.guardAge=att.dodge=att.justWindow=att.blockLag=0;
 att.parryLock=60;
 burst(m,att.x,att.y-35,'#ffd16b',28);
 notify(m,'三連パリィ！')
}
function justDodge(m,p,o,a){
 if(!o.justWindow||!o.dodge||o.dead||o.inv>0||o.lives<=0||a.kind==='grab'||!(a.dmg>0))return;
 o.justWindow=0;o.evadeBoost=true;
 m.freeze=Math.max(m.freeze,4);
 burst(m,o.x,o.y-26,'#6efbff',18);
 notify(m,'ジャスト回避！');fulfill(m,o,3)
}
function applyHit(m,att,def,a,point){
 if(m.horde&&def.i===0&&att.team===1){
  // Include projectiles and specials that bypass the fighter power multiplier.
  a={...a,dmg:Math.min(a.dmg,att.level>1?11:8),k:a.k*(att.level>1?.9:.8)}
 }
 if(m.rule&&!m.friendly&&m.players[att.i].team===m.players[def.i].team)return false;if(!eligible(def)){if(att.hpBoss&&def.justWindow)justDodge(m,att,def,a);if(def.justWindow)justDodge(m,att,def,a);return false}
 if(def.hpBoss&&a.kind==='grab'&&att.f.regalia===2){
   const hit=applyHit(m,att,def,{kind:'throw',dir:'side',face:a.face,dmg:12,k:7,growth:.07,angle:-.6,flight:'arc',label:'獣王牙'},point);
   if(hit)fulfill(m,att,2);return hit
  }
  if(a.finish&&def.hpBoss)return applyHit(m,att,def,a.finish,point);
 if(a.moonBurst)a={...a,face:def.x>=att.x?1:-1};if(a.kind==='grab')return startGrab(m,att,def,a,point);
 const ice=def.sealed>0&&def.sealTint===ROYAL_BLADES[3][1];
 def.sealed=0;
 let counter=def.attack;
 if(counter?.counter&&!a.remote&&!a.counterStrike&&!a.airCatch&&counter.t>=counter.start&&counter.t<counter.start+counter.active&&!def.stun&&Math.hypot(att.x-def.x,att.y-def.y)<115){
  if(counter.restore)def.damage=Math.max(0,def.damage-counter.restore);
  def.attack=null;if(!def.legacyArena){def.inv=Math.max(def.inv,9);burst(m,def.x,def.y-25,'#ffdc7c',22)}gainPower(m,def,16);notify(m,'COUNTER!');applyHit(m,def,att,{kind:'special',dir:'side',face:sign(att.x-def.x),dmg:def.legacyArena?Math.min(15,5+a.dmg*.7):Math.min(23,7+a.dmg),k:def.legacyArena?7:9.2,growth:def.legacyArena?.09:.115,angle:-.43,counterStrike:true,label:'返刃反撃'},{x:att.x,y:att.y-25});if((def.f.regalia===1||def.f.aurelia===1)&&!def.legacyArena)royalParry(m,def,att);return true
 }
 if(def.hold)releaseGrab(m,def,true);if(def.heldBy!==null)releaseGrab(m,m.players[def.heldBy]);
 if(powered(att)&&a.dmg>0&&!a.moonBurst)a={...a,dmg:a.dmg*1.2};if(def.guard&&a.kind!=='grab'&&!a.airCatch){
  if(m.s.arena!==false&&def.f.role==='power')def.riposte=24;
  if(def.guardAge<=3&&def.guardAge>0){parryFeat(m,def);def.stats.parries++;def.powerGroundStreak=0;def.powerGroundFrame=-999;gainPower(m,def,29);def.shield=Math.max(0,def.shield-2);if(!a.remote){att.stun=Math.max(att.stun,18);att.attack=null;}burst(m,point.x,point.y,'#f3ffb0',20);tone(880,.13,'sine',.055);m.freeze=Math.max(m.freeze,6);registerParry(m,att,def);if(def.f.regalia&&!def.legacyArena&&!a.remote){royalParry(m,def,att);fulfill(m,def,4)}return true}
  if(def.f.regalia===4&&!def.drawLock){
   def.vowCount=(def.vowCount||0)+1;if(def.vowCount>=2)fulfill(m,def,4)
  }
  def.stats.blocks++;def.shield=Math.max(0,def.shield-a.dmg*(a.crush?4.5:1.55));blockImpact(m,att,def,a);burst(m,point.x,point.y,'#a5defa',8);tone(180,.06,'sine');m.freeze=Math.max(m.freeze,3);
  if(def.shield<=0){def.guard=false;def.stun=95;def.guardDelay=90;notify(m,'GUARD BREAK')}else{def.powerGroundStreak=0;def.powerGroundFrame=-999;gainPower(m,def,Math.round(clamp(12+a.dmg*.65,14,22)))}return true
 }
 if(a.execute){
  const cut=def.hpBoss?1:Math.min(1,def.damage/100);
  a={...a,dmg:a.dmg+cut*19,k:a.k+cut*6}
 }
 if(a.bind&&def.hpBoss)a={...a,dmg:a.dmg+18};
 if(a.voidStrike)a=def.ground||def.hpBoss?{...a,angle:-1.43}:{...a,angle:1.54,flight:'spike'};
 if(att.revenge>1&&a.dmg>0){a={...a,dmg:a.dmg*att.revenge,k:a.k*Math.sqrt(att.revenge)};att.revenge=0}
 if(a.note&&!a.reflected&&att.f.role==='resonance')att.notes=Math.min(3,(att.notes||0)+1);
 const stance=def.attack;
 if(stance?.action==='revenge'&&stance.t>=stance.start&&stance.t<stance.start+stance.active&&a.kind!=='throw'){
  def.revenge=1+Math.min(1,a.dmg/16);def.damage+=a.dmg*.5;att.stats.hits++;att.stats.damage+=a.dmg*.5;def.attack=null;def.inv=8;burst(m,def.x,def.y-25,'#ff8475',20);notify(m,'報復 ×'+def.revenge.toFixed(2));return true
 }
 if(stance?.routeKey==='power'&&!stance.braced&&stance.t<stance.start&&a.kind!=='throw'&&!a.airCatch&&a.dmg>0&&a.dmg<=8){
  stance.braced=true;def.damage+=a.dmg;att.stats.hits++;att.stats.damage+=a.dmg;
  def.hitFlash=4;burst(m,def.x,def.y-26,'#ffbf73',10);return true
 }
 if(stance?.armor&&!stance.released&&stance.held>=12&&a.kind!=='throw'){
  def.damage+=a.dmg;att.stats.hits++;att.stats.damage+=a.dmg;def.hitFlash=5;burst(m,def.x,def.y-24,'#ffd985',10);notify(m,'アーマー');return true
 }
 if(ice&&a.blade===3&&!a.remote&&a.dmg>0){
  a={...a,dmg:a.dmg+12,k:a.k*1.22};att.damage=Math.max(0,att.damage-12);
  burst(m,def.x,def.y-30,'#70dfff',32);notify(m,'氷砕・命還')
 }
 if(a.roundKick&&att.attack?.roundKick)att.attack.kickHit=true;
 let trueCombo=def.stun>0&&m.frame-att.lastHit<90;if(a.chain&&att.attack===a)a.confirmed=true;
 if(a.kindle&&def.burn){a={...a,burn:false,dmg:a.dmg+def.burn*.085,k:a.k+def.burn*.045,angle:-1.18};def.burn=0;burst(m,def.x,def.y-28,'#ffaf59',28)}
 if(a.nut&&def.nuts===2)a={...a,dmg:13,k:9,angle:-1.22,shock:0};
 if(a.meteorHit&&a.meteor.precise){burst(m,def.x,def.y-22,'#ff9e56',24);notify(m,'METEOR!');m.freeze=Math.max(m.freeze,6)}
 a=comboRoute(m,att,def,a);
 if(a.sweet)burst(m,point.x,point.y,'#ffe398',15);
 const boost=att.evadeBoost&&a.dmg>0;
 if(boost){att.evadeBoost=false;a={...a,dmg:a.dmg*1.25};burst(m,point.x,point.y,'#7effec',20)}
 def.damage+=a.dmg;
 if(m.rule==='coins'&&a.dmg>0)partyDrop(m,def.x,def.y-35,Math.min(4,Math.ceil(a.dmg/6)));
 if(att.f.role==='limitblade'&&!a.moonBurst)att.limit=clamp((att.limit||0)+a.dmg*(att.legacyArena?1.4:1.05),0,100);
 if(def.f.role==='limitblade')def.limit=clamp((def.limit||0)+a.dmg*(def.legacyArena?.9:.65),0,100);
 if(att.f.role==='phase'&&att.phase!=='anchor')att.energy=clamp(att.energy+a.dmg*1.2,0,100);if(def.f.role==='phase'&&def.phase!=='anchor')def.energy=clamp(def.energy+a.dmg*.6,0,100);if(att.f.role==='morph'&&att.form==='base')att.energy=clamp(att.energy+a.dmg*1.3,0,100);if(def.f.role==='morph'&&def.form==='base')def.energy=clamp(def.energy+a.dmg*.7,0,100);let L=launchVector(att,def,a);
 if(a.linkFrames&&L.comboLift>0){L.airDrag=lerp(L.airDrag,.98,L.comboLift);L.gravity=lerp(L.gravity,a.hoverLink?1.1:.64,L.comboLift)}
 if(a.kind==='throw'&&a.link){
  const window=clamp((74-def.damage)/24,0,1);
  L.stun=Math.round(lerp(Math.min(13,L.stun),a.lag+15,window))
 }
 if(a.escape)L.stun=Math.min(10,L.stun);
 if(a.juggleWindow)L.stun=clamp(a.end-a.start+5,18,25);
 if(boost){L.vx*=1.18;L.vy*=1.18;L.power*=1.18}
 let power=L.power;
 if(L.comboLift>0&&trueCombo&&att.combo>=2)L.stun=Math.max(12,L.stun-Math.round(Math.min(12,(att.combo-1)*3)*L.comboLift));
 if(m.rule)L.source=att.i;if(m.ness&&!L.sliding&&Number.isFinite(L.baseAngle))L.pendingNessDI=true;def.launch=L;def.vx=L.vx;def.vy=L.vy;def.hover=0;def.chainCarry=a.chainLink&&!chainLast(a)&&att.attack===a?{owner:att.i,id:a.chainId??(a.chainId=m.frame)}:null;
 if(!L.sliding){if(def.ground)def.jumps=Math.min(def.jumps,def.f.airJumps);def.ground=false;def.groundOn=null}
 def.arc=null;def.charging=false;def.dropThrough=null;def.drop=0;def.coyote=0;def.jumpCut=0;def.ledge=null;def.attack=null;def.guard=false;def.guardAge=0;def.crouch=0;def.stun=a.roundKick?Math.max(23,L.stun):L.stun;def.hitFlash=9;
 if(m.s.mode==='training')m.launchTrace={target:def.i,profile:L.profile,points:[{x:def.x,y:def.y-24}],start:m.frame,done:false};
 if(a.airCatch){gainPower(m,att,18);if(att.attack?.routeKey==='grappler')att.attack.caught=true;notify(m,'AIR CATCH!')}if(a.kind==='attack')gainNormalPower(m,att,a);else if(a.kind==='throw')gainPower(m,att,12);att.stats.hits++;att.stats.damage+=a.dmg;att.combo=trueCombo?att.combo+1:1;att.stats.maxCombo=Math.max(att.stats.maxCombo,att.combo);att.lastHit=m.frame;att.lastCombo=m.frame;
 if(m.s.arena!==false){inflict(m,att,def,a);if(att.f.regalia)royalImpact(m,att,def,a)}
 hitFeat(m,att,def,a);m.lastHitInfo={attacker:att.i,target:def.i,move:a.kind,label:a.label||a.kind,dir:a.dir,damage:a.dmg,stun:def.stun,knockback:power,flight:L.profile,angle:Math.round(L.angle*180/Math.PI),vx:L.vx,vy:L.vy,frame:m.frame};
 m.freeze=Math.max(m.freeze,a.kind==='heavy'?7:a.chainLink?2:4);m.shake=Math.max(m.shake,Math.min(13,power*.54));burst(m,point.x,point.y,a.kind==='heavy'?'#ffe089':'#e6ffff',a.kind==='heavy'?22:13);tone(a.kind==='heavy'?105:240,.1,'triangle',.07);if(a.meteorHit){burst(m,point.x,point.y,'#ff8d55',22);notify(m,'METEOR!')}else if(a.bairClean&&a.t<a.start+a.bairClean&&power>21){burst(m,point.x,point.y,'#ffdf9c',12);notify(m,'BACK STRIKE!')}else if(a.finisher)notify(m,a.finisher);else if(power>21)notify(m,'BREAKOUT!');return true
}
function mainPlatform(m){return m.stage.platforms[0]}
function respawn(m,p){p.airGrabUsed=false;p.royalImpact=null;p.royalCharge=p.sealed=p.frostLock=p.bladeFlash=0;p.genesis=0;p.skyUsed=false;p.thread=p.gate=p.shift=p.artLocks=null;p.vowCount=p.firstBlade=p.fury=p.soar=p.heavyBank=p.orbit=p.drawCharge=p.drawLock=p.fireLock=p.blade=0;p.suns=0;p.evadeBoost=false;p.parryMarks={};p.justWindow=p.parryLock=p.blockLag=0;p.juggle=null;p.crouch=0;p.arc=null;p.swapLock=0;p.anchorClock=null;p.relicTimer=p.stepTimer=0;p.stepsLeft=3;p.cmdHistory=[];p.cmdLast=5;p.warpEdge=0;p.sailLeft=120;p.sailHold=p.windLift=0;p.riposte=p.linkWindow=0;p.wall=p.beam=p.trace=null;p.nuts=p.nutLife=0;p.wingKick=p.rideUsed=false;p.shock=p.fuse=p.burn=p.blastFX=0;p.notes=p.wind=p.revenge=0;p.echo=null;p.warpUsed=false;p.absorbLiftUsed=false;if(p.f.role==='relic')p.relic=6;if(p.f.role==='limitblade')p.limit=0;if(p.f.role==='threshold')p.awakeLock=0;if(p.f.role==='oath')p.oathReady=true;if(p.f.role==='harvest'){p.ore=2;p.forge=0}if(p.twin){p.twin=fighter(p.i,p.type,p.x,p.y,1,true);p.twin.f={...p.f,color:'#f3b4c2',dark:'#734b62',weight:.78};}p.glide=0;p.glideUsed=false;p.shadowLock=0;p.cmdHistory=[];p.cmdLast=5;p.cmdFace=p.face;let pl=mainPlatform(m);p.x=p.spawnX??(pl.x+pl.w*(p.i?.73:.27));p.y=pl.y-105;p.vx=p.vy=0;if(p.twin){p.twin.x=p.x-p.face*38;p.twin.y=p.y;}p.damage=m.s.mode==='training'?(p.i===1?m.training.damage:m.training.selfDamage):0;p.powerLastMove=null;p.powerRepeat=0;p.powerGroundStreak=0;p.powerGroundFrame=-999;p.dead=0;p.inv=m.s.mode==='training'?0:135;p.stun=0;p.attack=null;p.ground=false;p.groundOn=null;p.jumps=FIGHTERS[p.type].airJumps;p.recovery=false;p.recoveryUses=0;p.airSideUses=0;p.airDodge=false;p.dodge=0;p.shield=100;p.guard=false;p.ledge=null;p.ledgeLock=0;p.prev=blank();p.observed=blank();p.buffer={};p.coyote=0;p.landing=0;p.guardAge=0;p.jumpCut=0;p.guardDelay=0;p.drop=0;p.dropThrough=null;p.hold=null;p.heldBy=null;p.launch=null;p.throwAnim=null;p.grabImmune=0;p.f=FIGHTERS[p.type];p.form='base';p.relay=0;p.relayLock=0;p.hover=0;p.chainCarry=null;p.companion={split:false,x:p.x,y:p.y-35,cool:0,hp:18};p.item=false;p.buildLock=0;p.aura=0;p.auraLock=0;p.limitLock=0;p.recoveryUses=0;p.airSideUses=0;p.morphLock=0;p.morphFlash=0;p.charging=false;p.spell=0;p.spellMenu=0;p.energy=['ranged','command'].includes(p.f.role)?100:p.f.role==='phase'||p.f.role==='morph'?55:0;p.phase='glide';p.trail=[]}
function ko(m,p){if(p.dead||p.lives<=0)return;if(p.secondary){p.dead=9999;p.lives=0;p.attack=null;notify(m,'B人形 離脱');return}outFeat(m,p);if(p.twin){p.twin.dead=9999;p.twin.lives=0;p.twin.attack=null;}m.bolts=m.bolts.filter(b=>b.p!==p.i);m.traps=m.traps.filter(t=>t.owner!==p.i);m.stage.platforms=m.stage.platforms.filter(t=>t.tempOwner!==p.i);p.aura=0;p.hover=0;p.chainCarry=null;if(p.hold)releaseGrab(m,p);if(p.heldBy!==null)releaseGrab(m,m.players[p.heldBy]);burst(m,clamp(p.x,15,courseWidth(m)-15),clamp(p.y,15,courseHeight(m)-15),p.f.color,40);tone(72,.27,'sawtooth',.045);m.shake=12;p.attack=null;p.charging=false;p.guard=false;p.ledge=null;
 if(m.rule&&p.launch&&p.stun>0){
  const source=m.players[p.launch.source];
  if(source&&source.team!==p.team)source.stats.ko++
 }
 p.launch=null;if(m.launchTrace?.target===p.i)m.launchTrace.done=true;
 if(m.s.mode==='training'){if(p.i===1)m.players[0].stats.ko++;p.dead=45;p.inv=0;return}
 if(m.rule){
  if(m.rule==='stock'||m.rule==='team')p.lives--;
  if(m.reserves>0&&p.team===1){
   m.reserves--;p.lives=1;p.dead=24;p.inv=0;return
  }
  p.dead=p.lives?85:9999;p.inv=0;return
 }
 closest(m,p).stats.ko++;p.lives--;if(!p.lives){p.dead=9999;m.over=true;m.winner=closest(m,p).lives===0?-1:1-p.i;m.reason=m.winner===-1?'相打ち！':'ストックを奪い切った！';return}p.dead=85;notify(m,'RING OUT')}
function recoverCPU(m,p,pl,level){
 const b=blank(),inward=sign(pl.x+pl.w/2-p.x),depth=p.y-pl.y;
 b.x=inward;
 if(p.stun||p.dodge||p.landing)return b;
 if(p.ledge){b.jump=true;b.pulses=['jump'];return b}
 if(p.attack)return b;
 const skilled=level===4,falling=p.vy>=0;
 if(p.jumpCut>0&&p.vy<0){b.jump=true;return b}
 if(p.jumps>0&&falling&&depth>(skilled?-66:-36)&&depth<72){
  if(skilled||m.frame%10===0){b.jump=true;b.pulses=['jump']}
  return b
 }
 const usable=!p.recovery||p.f.role==='chain'&&p.recoveryUses<2;
 const grip=m.s.arena!==false&&GRAPPLE_BOOK[p.f.role];
 if(level>=3&&grip?.[0]&&!usable&&!p.ledgeLock&&canAirGrab(p)&&falling&&depth>10&&
    Math.hypot((inward>0?pl.x:pl.x+pl.w)-p.x,depth-29)<grip[2]-6)
  return {...b,grab:true,pulses:['grab']};
 if(usable&&(falling||depth>64&&p.vy>-3)&&depth>(skilled?-42:-12)){
  // Equal x/y maps to side special. Keep full drift, aim strictly upward.
  b.y=-1;b.special=true;b.dirs={special:{x:inward*.65,y:-1}};b.pulses=['special']
 }
 return b
}
function fightCPU(m,p,o,lv){
 const b=blank(),pl=mainPlatform(m),left=pl.x,right=left+pl.w;
 const dx=o.x-p.x,dy=o.y-p.y,d=Math.abs(dx),dir=sign(dx)||p.face,high=lv===4;
 const role=p.f.role,edge=dir>0?right-p.x:p.x-left;
 const near=Math.abs(dy)<54,finish=o.damage>=85||o.damage>=60&&edge<138;
 const safe=o.x>left+25&&o.x<right-25;
 const act=(key,x=0,y=0)=>{
  b[key]=true;b.pulses=[key];b.dirs={[key]:{x,y}};
  return b
 };
 if(p.stun){if(high)b.x=sign(W/2-p.x);return b}
 if(p.aiHold>0){p.aiHold--;b.guard=true;return b}
 // Leave real openings after a hit and between approaches. Recovery, escape
 // and ledge actions are handled before this, so a rest cannot walk offstage.
 if(lv<=2&&p.ground&&!p.attack){
  if(p.stats.hits&&m.frame-p.lastHit<(lv===1?90:42))return b;
  if(lv===1&&(m.frame+37*p.i)%150<66)return b
 }
 const pace=[0,.32,.47,.79,1][lv];
 if(d>34)b.x=dir*pace;
 if(edge<(high?31:55)&&!safe)b.x=edge<19?-dir:0;
 if(p.attack){
  const a=p.attack;
  if(high&&!p.legacyArena){
   if(a.kind==='heavy'&&!a.triedTiming&&a.start-a.t===4)return act('heavy');
   if(a.jab&&a.jab<a.jabCount&&a.t===a.start)return act('attack');
   if(p.linkWindow&&p.powerMeter>=20&&edge>165&&d<120)return act('special',dir)
  }
  if(role==='chain'&&p.attack.chain&&p.attack.confirmed&&!p.ground&&p.attack.t>=p.attack.start+p.attack.active){
   if(dy<-24&&p.recoveryUses<2)return act('special',dir*.55,-1);
   if(d<145&&p.airSideUses<2&&edge>105)return act('special',dir)
  }
  if(p.attack.ride&&edge<95)b.x=-dir;
  return b
 }
 if(p.throwAnim?.link&&p.landing<=1&&lv>=3&&!p.dodge&&p.throwAnim.target===o.i&&o.stun&&d<50&&dy>-74){
  b.x=0;return act('attack',0,-1)
 }
 if(p.landing||p.dodge)return b;
 if(!p.ground&&p.jumpCut>0&&p.vy<0&&dy<0)b.jump=true;
 const tick=(p.ground?[0,79,54,21,1]:[0,36,22,9,1])[lv];
 if((m.frame+(lv<=2?17*p.i:0))%tick!==0)return b;
 if(high&&!p.inv&&p.shield>0&&!p.guardDelay){
  // React to visible startup and incoming projectiles, never queued inputs.
  const attack=o.attack;
  const close=attack&&near&&d<99&&attack.t<attack.start+attack.active;
  const bolt=m.bolts.some(z=>z.p!==p.i&&(!m.rule||m.friendly||m.players[z.p]?.team!==p.team)&&
   z.style!=='field'&&(p.x-z.x)*z.vx>0&&Math.abs(p.y-25-z.y)<37&&Math.abs(z.x-p.x)<34+Math.abs(z.vx)*2);
  if(close&&attack.kind==='grab'&&p.ground&&d<66&&attack.start-attack.t<=3){
   b.x=edge>85?dir:-dir;return act('guard',b.x)
  }
  if(bolt||close&&attack.kind!=='grab'){
   if(!bolt&&attack.start-attack.t>3&&attack.start-attack.t<12){b.x=0;return b}
   if(bolt||attack.start-attack.t<=3){
    if(p.ground){b.x=0;b.guard=true;return b}
    if(!p.airDodge&&safe)return act('guard',dir)
   }
  }
 }
 const grip=m.s.arena!==false&&GRAPPLE_BOOK[role];
 if(grip&&lv>=3&&!o.inv&&!o.grabImmune&&!o.dodge&&Math.abs(dy)<25&&d<=grip[2]){
  if(p.ground&&grip[0]&&o.guard&&d>54)return act('grab',dir);
  if(!p.ground&&canAirGrab(p)&&safe&&(o.guard||!o.ground&&o.vy>=0)&&rng(m)<.46)return act('grab',dir)
 }
 if(!p.ground){
  const y=dy+(o.vy-p.vy)*4;
  if(d<81&&Math.abs(y)<78){
   if(y<-31)return act('attack',0,-1);
   if(y>38){
    if(p.vy<0||dy>104)return b;
    return act('attack',0,1)
   }
   if(d<34&&!finish&&rng(m)<.6)return act('attack');
   return act('attack',dir)
  }
  if(high&&p.jumps&&dy<-86&&p.vy>0&&safe&&d<128&&o.vy<0)return act('jump');
  return b
 }
 if(!p.groundOn?.main&&dy>65&&d<110)return act('jump',0,1);
 const threat=o.attack&&o.attack.t<o.attack.start+o.attack.active&&near&&d<94;
 if(high&&o.inv>4&&d<98&&near){b.x=edge<pl.w-66?-dir:0;return b}
 if(d<55&&near&&o.guard&&rng(m)<[0,.04,.18,.61,1][lv])return act('grab',dir);
 if(high&&near&&d<82){
  if(p.powerMeter>=62&&(finish||o.stun>=14||o.landing>=14))return act('heavy',dir);
  if(d<47&&dy>-22&&!finish&&p.face===dir&&o.damage<45)return act('attack');
  if(dy<-23||d<53&&o.damage>=12&&o.damage<52)return act('attack',0,-1);
  if(finish&&d<47&&edge<155)return act('grab',dir);
  return act('attack',dir)
 }
 if(threat&&lv===3&&rng(m)<.12){
  if(role==='blood')return act('special');
  if(move(p,'special','down',dir).counter)return act('special',0,1);
  b.x=0;p.aiHold=7;b.guard=true;return b
 }
 if(dy<-44&&d<81&&dy>-118){
  if(p.powerMeter>=66&&finish)return act('heavy',0,-1);
  if(high&&edge>85&&rng(m)<.46)return act('special',dir*.48,-1);
  if(dy>-69&&rng(m)<.45)return act('attack',0,-1);
  return act('jump')
 }
 if(dy<-62&&safe&&d<168&&o.vy<2&&rng(m)<.38)return act('jump');
 if(!near||d>420||(!safe&&edge<48&&d>74))return b;
 b.x=lv>=3?dir:dir*pace;
 const r=rng(m);
 if(lv<=2&&d<63&&r<.09)return act('heavy',dir);
 if(d<72&&finish&&p.powerMeter>=62&&r<.84)return act('heavy',dir);
 if(d<51&&r<(role==='grappler'?.5:finish?.35:.21))return act('grab',dir);
 if(d<75&&p.powerMeter>=84&&r<.52)return act('heavy',dir);
 if(d>31&&d<144&&safe&&r>[0,.97,.95,.89,.97][lv]){
  b.shortHop=true;return act('jump',dir)
 }
 // Inspect the actual kit, including transformations and available resources.
 const neutral=move(p,'special','neutral',dir),side=move(p,'special','side',dir),down=move(p,'special','down',dir);
 const ready=a=>a.action!=='empty'&&(!a.cost||p.energy>=a.cost);
 if(role==='charge'&&p.charging){
  if(p.energy>=65||d<138)return act('special');
  return b
 }
 if(role==='limitblade'&&p.limit>=100&&d<135)return act('special',0,1);
 if(role==='automaton'&&p.wind===3&&d<188&&edge>132)return act('special',dir);
 if(role==='ranged'&&p.energy<24&&d>110)return act('special',0,1);
 if(role==='trap'&&m.traps.some(t=>t.owner===p.i&&t.arm<=0&&Math.hypot(t.x-o.x,t.y-o.y)<68))return act('special',dir);
 const setup=d>103&&d<310&&(
  role==='automaton'&&p.wind<3&&!p.anchorClock||
  role==='command'&&p.energy>55||role==='trap'&&m.traps.filter(t=>t.owner===p.i).length<2||
  role==='duet'&&!p.companion.split&&!p.companion.cool||role==='relay'&&!p.relayLock||
  role==='morph'&&p.form==='base'&&p.energy>=60&&!p.morphLock||
  role==='power'&&p.powerMeter<40&&!p.limitLock||role==='wing'&&!p.auraLock||
  role==='charge'&&!p.item||role==='harvest'&&p.ore<2||role==='phase'&&p.energy>50&&p.phase==='glide');
 if(setup&&r<(role==='automaton'?.65:.2))return act('special',0,1);
 if(d>74&&r>.66)return b;
 if(high&&d>100&&(m.frame+p.i*3)%14!==0)return b;
 const choices=[];
 if(ready(neutral)&&!neutral.ward&&neutral.action!=='revenge'&&
   (neutral.projectile||neutral.chargeFire||neutral.action==='chargeStart'||d<(neutral.pull||84)))choices.push([0,0]);
 const drive=side.ride||side.dash||side.seek||side.spinDash||side.warp;
 if(ready(side)&&(side.projectile||d<(drive?177:side.grabRange||106))&&
    (!drive||edge>(side.ride||side.spinDash?176:97)))choices.push([dir,0]);
 if(ready(down)&&!down.counter&&(down.projectile||d<77&&(down.dmg||down.dropSlam||down.radial)))choices.push([0,1]);
 if(choices.length&&(d>74||rng(m)<(finish?.61:.49))){
  const [x,y]=choices[Math.floor(rng(m)*choices.length)];
  return act('special',x,y)
 }
 if(d<79)return dy<-22?act('attack',0,-1):act('attack',dir);
 if(!safe&&edge<48)b.x=0;
 return b
}
function cpu(m,p,o,level){
 const b=blank(),pl=mainPlatform(m);
 level=[1,2,3,4].includes(Number(level))?Number(level):2;
 if(p.dead||m.count||m.over)return b;
 if(p.attack?.routeKey==="resonance"&&!p.attack.fired){
  const star=echoNote(m,p);
  if(star){
   const dx=p.x-star.x,dy=p.y-26-star.y,len=Math.hypot(dx,dy)||1;
   b.x=dx/len;b.y=dy/len
  }
  return b
 }
 if(m.s.mode==='training'&&m.training.dummy!=='cpu'){
  if(p.heldBy!=null)return b;
  if(m.training.dummy==='guard')b.guard=true;
  if(m.training.dummy==='jump')b.jump=p.ground&&m.frame%70===0;
  if(m.training.dummy==='nair')b.attack=!p.ground&&p.stun>0;
  return b
 }
 if(p.heldBy!=null){
  const mash=[0,24,12,5,2][level];
  if(m.frame%mash===0){b.x=m.frame%(2*mash)===0?1:-1;b.jump=true}
  return b
 }
 if(p.hold){
  if(p.hold.finish||p.hold.phase!=='hold'||p.hold.age<[0,30,17,8,6][level])return b;
  const v=m.players[p.hold.target],mid=pl.x+pl.w/2;
  if(level>=3&&m.s.arena!==false){
   const outward=sign(p.x-mid)||p.face,side=outward===p.face?'forward':'back';
   const throwAt=(x,y)=>({...b,grab:true,pulses:['grab'],x,y});
   if(v.damage<44&&groundThrow(p,'down').link)return throwAt(0,1);
   if(v.damage>=76&&groundThrow(p,side).finisherThrow&&Math.abs(p.x-mid)>pl.w*.21)return throwAt(outward,0);
   if(v.damage>=104&&groundThrow(p,'up').finisherThrow)return throwAt(0,-1);
   if(v.damage>=96&&side==='back'&&groundThrow(p,'back').finisherThrow)return throwAt(outward,0)
  }
  const combo=v.damage<48&&level>=3&&Math.abs(p.x-mid)<pl.w*.32;
  const up=p.f.role!=='grappler'&&Math.abs(p.x-mid)<62&&v.damage>=90;
  return {...b,grab:true,pulses:['grab'],x:combo||up?0:sign(p.x-mid)||p.face,y:combo?1:up?-1:0}
 }
 if(m.stage.width&&!p.stun&&!p.attack&&!p.ledge){
  for(const wall of m.stage.platforms){
   if(!wall.solid||p.y<=wall.y||p.y>wall.y+wall.h+38)continue;
   const side=p.x<wall.x?-1:1,edge=side<0?wall.x:wall.x+wall.w;
   if(Math.abs(p.x-edge)>20||(o.x-p.x)*side>=0)continue;
   if(p.ground||p.jumps>0||wallKickUser(p.f)&&!p.wallKickLock)return {...b,jump:true,pulses:['jump'],x:-side}
  }
 }
 if(p.ledge||!p.ground&&(p.x<pl.x+5||p.x>pl.x+pl.w-5||p.y>pl.y+10))return recoverCPU(m,p,pl,level);
 if(level>=3&&m.s.gimmicks&&p.ground&&p.groundOn?.warning&&!p.stun&&!p.attack){
  const remaining=VANISH_START-m.frame%VANISH_CYCLE;
  if(level===4||remaining<=18){
   const x=p.x+p.vx*4;
   if(x<pl.x+32)b.x=1;
   else if(x>pl.x+pl.w-32)b.x=-1;
   else{b.y=1;b.jump=true;b.pulses=['jump']}
   return b
  }
 }
 if(m.s.arena!==false&&!p.stun){
  const a=p.attack;
  if(a?.holdMax&&!a.released)return {...b,special:(a.held||0)<(Math.abs(o.x-p.x)>145?42:12)};
  if(a?.series<3&&a.t===8)return {...b,special:true,pulses:['special'],y:o.y<p.y-20?-1:0};
  if(!a&&p.ground&&level>=3&&['trap','demon','blood'].includes(p.f.role)&&m.bolts.some(z=>z.p!==p.i&&z.style!=='field'&&(p.x-z.x)*z.vx>0&&Math.abs(p.y-25-z.y)<46&&Math.abs(z.x-p.x)<125))return {...b,special:true}
 }
 return fightCPU(m,p,o,level)
}
function updatePlayer(m,p,input){p.legacyArena=m.s.arena===false;
 if(p.dead){if(p.dead<9999&&!--p.dead)respawn(m,p);return}
 if(p.justWindow>0)p.justWindow--;if(p.blockLag>0)p.blockLag--;if(p.parryLock>0)p.parryLock--;if(!p.legacyArena)statusTick(m,p);
 const coursePrevX=p.x,coursePrevY=p.y;if(p.wallKickLock>0)p.wallKickLock--;
 if(p.lives<=0)return;
 if(p.f.regalia&&!p.legacyArena)tickRites(m,p);
 if(p.royalImpact&&--p.royalImpact.t<=0)p.royalImpact=null;
 if(p.frostLock>0)p.frostLock--;
 if(p.sealed>0&&p.stun>0&&p.heldBy==null){
  p.sealed--;p.stun--;p.hitFlash=Math.max(0,p.hitFlash-1);p.buffer={};p.prev={...input};return
 }
 p.sealed=0;
 if(p.awakeLock>0)p.awakeLock--;if(p.forge>0)p.forge--;if(p.attack?.action==='limitCharge'&&p.attack.t>=p.attack.start&&p.attack.t<p.attack.end-6&&!p.stun)p.limit=clamp((p.limit||0)+(p.legacyArena?1.45:1.05),0,100);
 for(const k of ['relayLock','buildLock','auraLock','limitLock','shadowLock'])if(p[k]>0)p[k]--;
 if(p.aura>0)p.aura--;
 if(p.f.role==='duet'){
  let q=p.companion;if(q.cool>0){if(!--q.cool){q.hp=18;q.split=false}} 
  if(!q.split||q.cool){q.x=p.x-p.face*28;q.y=p.y-42}
  else if(Math.hypot(q.x-p.x,q.y-(p.y-35))>270){q.split=false;q.x=p.x-p.face*28;q.y=p.y-42}
 }
 if(p.attack?.action==='limit'&&p.attack.t>=p.attack.start&&p.attack.t<p.attack.start+p.attack.active&&!p.stun&&p.attack.limitEnabled)gainPower(m,p,1.25);
 if(p.f.role==='morph'){
  if(p.morphLock>0)p.morphLock--;if(p.morphFlash>0)p.morphFlash--;
  p.energy=clamp(p.energy+(p.form==='beast'?-.22:p.morphLock?0:.12),0,100);
  if(p.form==='beast'&&p.energy<=0&&!p.attack&&!p.hold&&p.heldBy===null)setMorph(m,p,'base',false);
 }
 if(p.f.role==='ranged')p.energy=clamp(p.energy+.035,0,100);
 if(p.f.role==='command'){p.energy=clamp(p.energy+.105,0,100);if(p.spellMenu>0)p.spellMenu--;}
 if(p.f.role==='charge'&&p.charging){if(p.stun||input.guard||p.heldBy!==null||p.hold)p.charging=false;else{p.energy=Math.min(100,p.energy+.82);if(p.energy>=100)p.charging=false;}}
 if(p.f.role==='phase'){p.energy=clamp(p.energy+(p.phase==='anchor'?-.45:.115),0,100);if(p.energy===0&&p.phase==='anchor'){p.phase='glide';notify(m,'GLIDE')}} 
 if(p.grabImmune>0)p.grabImmune--;if(p.throwAnim&&--p.throwAnim.t<=0)p.throwAnim=null;if(p.hold||p.heldBy!==null){if(!p.legacyArena&&p.f.role==="glider")p.sailHold=p.glide=p.windLift=0;p.hover=0;p.chainCarry=null;ageInput(p);return}
 let pressed=k=>!!p.buffer[k], consume=k=>{let r=p.buffer[k];delete p.buffer[k];return r}, x=Math.abs(input.x)>.21?input.x:0,y=Math.abs(input.y)>.35?input.y:0,dir=direction(x,y);
 if(p.ground)p.coyote=COYOTE;else if(p.coyote>0)p.coyote--;if(p.landing>0)p.landing--;if(p.inv>0)p.inv--;if(p.hitFlash>0)p.hitFlash--;if(p.stun>0)p.stun--;if(!p.stun)p.launch=null;if(p.dodge>0)p.dodge--;if(p.guardDelay>0)p.guardDelay--;if(p.drop>0)p.drop--;if(p.dropThrough&&(p.drop<=0||p.y>p.dropThrough.y+5))p.dropThrough=null;if(p.ledgeLock>0)p.ledgeLock--;
 if(p.ledge){p.vx=p.vy=0;p.ledge.time--;if(pressed('jump')||input.y<-.4||p.ledge.time<=0){consume('jump');let L=p.ledge;p.x=L.x+L.side*13;p.y=L.y-4;p.vy=-9;p.jumps=1;p.ledge=null;p.ledgeLock=45;p.inv=20}else if(y>.4||x* p.ledge.side<-.4){p.ledge=null;p.ledgeLock=45;p.vy=2}p.prev={...input};ageInput(p);return}
 if(p.f.role==='chain'&&p.attack?.chain&&p.attack.confirmed&&p.attack.t>=p.attack.start+p.attack.active&&p.buffer.special&&!p.stun&&!p.ground){
  const q=p.buffer.special,d=direction(q.x,q.y);if(d==='up'&&p.recoveryUses<2||d==='side'&&p.airSideUses<2)p.attack=null;
 }
 // Only a fresh neutral reflector can interrupt its own aerial recovery.
 if(!p.ground&&!p.stun&&!p.dodge&&p.attack?.air&&p.attack.ward==='reflect'&&p.attack.t>=p.attack.start+p.attack.active&&pressed('special')){
  const q=p.buffer.special;
  if(!q.command&&direction(q.x,q.y)==='neutral'){
   consume('special');p.attack=move(p,'special','neutral',p.face);arenaStart(m,p,p.attack)
  }
 }
 if(p.linkWindow&&p.attack?.kind==='attack'&&p.powerMeter>=20&&p.buffer.special&&!p.buffer.special.command&&direction(p.buffer.special.x,p.buffer.special.y)==='side'&&!p.guard)p.attack=null;
 if(p.buffer.edict)awaken(m,p);
 if(!p.legacyArena&&p.f.regalia>1)signatureInput(m,p,input);
 if(p.f.regalia&&p.attack?.linked&&p.attack.jab<p.attack.jabCount&&
  (p.buffer.special||p.buffer.heavy)&&!p.stun)p.attack=null;
 nextLight(p,input);
 if(p.blockLag>0&&p.guard&&p.ground&&!p.stun){p.guardAge++}else if(!p.stun&&!p.attack&&!p.dodge&&!p.landing){
  if(x&&p.ground)p.face=sign(x);
  if(tryWallKick(m,p,consume)||courseWallKick(m,p,consume)){}
  else if(pressed('jump')&&(p.jumps>0||p.coyote>0||p.blade===4||p.soar>0)){p.glide=0;let jumpDir=consume('jump');
   if(p.ground&&p.groundOn&&!p.groundOn.main&&!p.groundOn.solid&&jumpDir.y>.3){p.drop=17;p.dropThrough=p.groundOn;p.ground=false;p.groundOn=null;p.coyote=0;p.jumps=Math.min(p.jumps,p.f.airJumps);p.y+=1.5;p.vy=2;}
   else if(p.jumps>0||p.coyote>0||p.blade===4||p.soar>0){let fromGround=p.ground||p.coyote>0;p.vy=-(fromGround?p.f.jump:p.f.airJump)*(powered(p)?1.2:1)*(p.phase==='anchor'?.86:1);p.ground=false;p.groundOn=null;p.jumps=fromGround?Math.min(p.jumps,p.f.airJumps):Math.max(0,p.jumps-1);p.coyote=0;p.jumpCut=9;if(m.ness&&fromGround&&(jumpDir.low||pressed('attack'))){p.vy*=.68;p.jumpCut=0;if(m.s.mode==='training')notify(m,'小ジャンプ')}if(!p.legacyArena)startArc(p,fromGround,jumpDir.x);if(!fromGround&&p.f.role==='relay'&&p.relay===0){p.hover=65;p.vy=-1.5;p.jumpCut=0}p.guard=false;tone(380,.045,'sine',.016)}
  }
  if(input.guard&&p.guardDelay===0&&p.shield>0){
   if(pressed('guard')&&(!p.ground&&!p.airDodge||p.ground&&Math.abs(x)>.4)){consume('guard');p.dodge=17;p.justWindow=4;
    if(p.f.regalia===3&&!p.drawLock&&rivals(m,p,true).some(o=>o&&!o.dead&&o.lives>0&&Math.hypot(o.x-p.x,o.y-p.y)<=240)){
     p.vowCount=(p.vowCount||0)+1;
     if(p.vowCount>=2)fulfill(m,p,3);else notify(m,'深淵歩　1 / 2')
    }p.guard=false;p.vx=x?x*9:p.vx*.2;p.vy=p.ground?0:y*6;p.shield=Math.max(0,p.shield-12);if(!p.ground)p.airDodge=true;p.guardDelay=30}
   else if(p.ground){consume('guard');p.guardAge=p.guard?p.guardAge+1:1;p.guard=true;p.shield-=.38;if(p.shield<=0){p.guard=false;p.stun=95;p.guardDelay=90;notify(m,'GUARD BREAK')}}
  }else p.guard=false;
  let kind=pressed('grab')&&(p.ground||canAirGrab(p))?'grab':pressed('special')?'special':pressed('heavy')?'heavy':pressed('attack')?'attack':null;
  if(kind&&!p.dodge&&(!p.guard||kind==='grab')){let q=consume(kind);dir=direction(q.x,q.y);
   if(!p.legacyArena&&!p.ground&&kind==='attack'&&!q.command)dir=aimAir(q.x,q.y);if(q.command)dir=q.command==='rise'?'up':['electric','heel'].includes(q.command)?'side':'neutral';
   if(!q.command&&kind==='attack'&&!p.ground&&dir==='side'&&q.x*p.face<0)dir='back';
   if(!q.command&&kind==='attack'&&p.ground&&dir==='side'&&Math.abs(p.vx)>p.f.speed*.72)dir='dash';
   const reverse=m.ness&&!p.ground&&kind==='special'&&!q.command?{face:p.face,vx:p.vx,frame:m.frame}:null;
   if(q.command)p.face=q.commandFace;
   else if(reverse&&dir==='neutral'&&p.flick?.dir===-p.face&&m.frame-p.flick.frame<=4)p.face=-p.face;
   else if(q.x&&dir!=='back'&&Math.abs(q.x)>.36&&(p.ground||kind==='special'||kind==='grab'))p.face=sign(q.x);
   if(!(kind==='special'&&dir==='up'&&p.recovery&&!p.ground&&(p.f.role!=='chain'||p.recoveryUses>=2))&&!(kind==='special'&&dir==='side'&&p.f.role==='chain'&&!p.ground&&p.airSideUses>=2)){
    p.guard=false;if(p.glide)p.glide=0;p.attack=move(p,kind,dir,p.face,q.command);
    const special=p.attack;if(reverse)special.nessReverse=reverse;if(!p.legacyArena)arenaStart(m,p,special);if(special.stockCost)p.relic=Math.max(0,p.relic-special.stockCost);if(special.oreCost)p.ore=Math.max(0,p.ore-special.oreCost);if(special.limitSpend)p.limit=0;if(special.awakening)p.awakeLock=180;if(special.oathSpend)p.oathReady=false;if(p.f.role==='blood'&&kind!=='grab')p.damage+=kind==='attack'?1.8:3.8;if(kind==='heavy'){if(p.attack.banked){
     chargeHeavy(p.attack,100);p.heavyBank--
    }else{chargeHeavy(p.attack,p.f.regalia?Math.max(p.attack.decree?90:40,p.powerMeter):p.powerMeter);p.powerMeter=0}p.stats.heavyUsed=(p.stats.heavyUsed||0)+1}if(p.attack.chargeFire){p.charging=false;p.energy=0}else if(p.charging&&p.attack.action!=='chargeStart')p.charging=false;if(p.attack.cost&&p.energy>=p.attack.cost&&p.attack.action!=='empty')p.energy-=p.attack.cost;if(p.f.role==='command'&&kind==='special'&&dir==='neutral')p.spellMenu=0;
    if(kind==='attack'&&dir==='dash')p.vx=p.face*p.f.speed*1.45;
    if(kind==='special'&&dir==='up'){p.hover=0;p.ground=false;p.groundOn=null;p.recovery=true;p.recoveryUses++;p.vy=-p.f.recover*(p.attack.lift||1)*(p.phase==='anchor'?.92:1);p.coyote=0;p.jumps=!p.legacyArena&&keepAirJumps(p)?Math.min(p.jumps,p.f.airJumps):0;p.vx=x*(p.attack.drift||4.6);p.attack.aim=p.attack.routeKey?clamp(x||q.x||0,-1,1):x}
    if(kind==='special'&&dir==='down'&&p.attack.dropSlam&&p.ground){p.ground=false;p.groundOn=null;p.vy=-6.5;p.jumps=Math.min(p.jumps,p.f.airJumps)}else if(kind==='special'&&dir==='down'&&!p.ground&&!(p.f.regalia>1)&&!p.attack.action&&!p.attack.counter)p.vy=p.attack.dropSlam?1:9;
    if(kind==='special'&&dir==='side'){let dash=p.attack.dash||0;if(dash)p.vx=p.face*dash;if(p.f.role==='chain'){p.airSideUses++;p.ground=false;p.groundOn=null;p.vy=-4.4;p.jumps=Math.min(p.jumps,p.f.airJumps)}}
   }
  }
 }else p.guard=false;
 if(m.ness){
  const a=p.attack,r=a?.nessReverse;
  if(r&&!p.ground&&a.t<a.start&&m.frame-r.frame<=4&&p.flick?.frame>=r.frame&&p.flick.dir===-a.face){
   const dir=Math.sign(r.vx)||r.face,turn=r.face!==a.face;
   p.vx=-dir*Math.max(Math.abs(r.vx),Math.abs(p.vx),p.f.air*.6);
   p.face=a.face=-a.face;a.aim=-dir;p.reverseDrift=8;delete a.nessReverse;
   burst(m,p.x,p.y-27,'#b4e4ff',7);
   if(m.s.mode==='training')notify(m,'空ダ '+(turn?(dir===r.face?4:2):(dir===r.face?1:3))+'式')
  }
  if(p.ground||p.stun)p.reverseDrift=0
 }
 if(!p.legacyArena)arenaTick(m,p,input);
 if(p.attack?.wheel){x=y=0;if(p.ground)p.vx=0}
 if(!p.guard)p.guardAge=0;
 if(!p.guard&&!p.dodge&&p.guardDelay===0)p.shield=clamp(p.shield+.28,0,100);
 if(!p.stun&&!p.dodge&&!p.guard){
  let mul=p.attack?(p.attack.kind==='special'?.32:.38):1;
  let speed=(p.ground?p.f.speed:p.f.air)*(p.phase==='anchor'?.75:1)*mul,acc=(p.ground?p.f.acc:p.f.airAcc)*mul;
  if(p.f.regalia&&!p.legacyArena){
   const boost=p.blade===1?2:p.fury?1.6:p.soar&&!p.ground?1.5:p.blade===4?1.25:1;
   speed*=boost;acc*=boost
  }if(powered(p)){speed*=1.2;acc*=1.2}
  if(p.ground){if(x){if(Math.abs(p.vx)<speed||Math.sign(p.vx)!==Math.sign(x))p.vx=clamp(p.vx+x*acc,-speed,speed)}else p.vx*=.73}
  else if(p.attack?.airClamp){p.vx*=.985}else if(m.ness&&p.reverseDrift>0){p.reverseDrift--;p.vx*=.985}else if(p.attack?.kind==='special'){if(x){if(Math.abs(p.vx)<speed||Math.sign(p.vx)!==Math.sign(x))p.vx=clamp(p.vx+x*acc,-speed,speed)}else p.vx*=.985;}
  else if(x){let target=speed*x,delta=target-p.vx,brake=Math.sign(p.vx)!==Math.sign(x)||Math.abs(p.vx)>Math.abs(target);let rate=acc*(brake?1.65:1.12);p.vx+=clamp(delta,-rate,rate)}
  else{let drag=p.attack?.kind==='attack'?.89:p.f.style==='swift'?.82:p.f.style==='heavy'?.86:.84;p.vx*=drag;if(Math.abs(p.vx)<.08)p.vx=0}
 }else p.vx*=p.guard?(p.blockLag>0?.8:.57):(p.launch?(p.ground&&p.launch.sliding?.80:p.launch.drag):.985);
 if(p.attack?.liftId&&p.attack.dir==='dash'&&p.attack.t>=p.attack.start-1)p.vx*=.62;
 if(!p.stun&&p.attack?.spinDash){let a=p.attack;if(a.t<a.start)p.vx*=.68;else if(a.t<a.start+a.active)p.vx=a.face*a.spinSpeed;else p.vx*=p.ground?.76:.88}
 if(p.ground&&p.attack&&p.attack.kind==='heavy')p.vx*=.86;
 if(p.arc)arcStep(p,x);if(p.jumpCut>0){p.jumpCut--;if(!input.jump&&!p.attack&&!p.stun&&p.vy<-5){p.vy*=p.f.style==='heavy'?.64:.79;p.jumpCut=0}}
 if(!p.ground&&!p.stun&&p.attack?.recoverMode){
  let a=p.attack,t=a.t,mode=a.recoverMode;
  if(t===a.start&&mode==='blink'){p.x+=clamp(a.aim,-1,1)*68;p.vy=-p.f.recover*1.08;burst(m,p.x,p.y-28,p.f.color,14)}
  if(t>=a.start&&t<a.start+a.active){
   if(mode==='rocket'||mode==='flare')p.vy=Math.min(p.vy,-p.f.recover*.69);
   if(mode==='float'){p.vy=Math.min(p.vy,-p.f.recover*.48);p.vx+=clamp(x*p.f.air*.75-p.vx,-.45,.45)}
   if(mode==='spiral')p.vy=Math.min(p.vy,-p.f.recover*.58);
   if(mode==='arc'){p.vy=Math.min(p.vy,-p.f.recover*.61);p.vx+=clamp(x*6-p.vx,-.8,.8)}
   if(mode==='recoil'&&t===a.start){p.vx=(a.aim||-a.face*.7)*a.drift;p.vy-=2}
  }
 }
 if(!p.ground&&p.attack?.dropSlam&&p.attack.t>=p.attack.start&&p.attack.t<p.attack.start+p.attack.active&&!p.stun){p.vy=Math.max(p.vy,17);p.vx*=.86}
 if(p.hover>0&&(p.ground||p.stun||p.dodge||p.relay!==0))p.hover=0;
 if(p.glide&&(p.ground||p.stun||p.dodge||input.guard||pressed('jump')))p.glide=0;
 if(!p.legacyArena&&p.f.role==='glider'&&sailStep(p,input)){/* sailStep owns flight velocity */}
 else if(p.glide){p.glide--;p.vx+=clamp((x||p.face*.65)*p.f.air-p.vx,-.55,.55);p.vy=y>.4?7:y<-.4?.15:1.25;}
 else if(p.hover>0){p.hover--;p.vy=y>.4?4.6:p.vy*.38}
 else if(!p.ground){let L=p.launch;if(L&&p.vy<0)p.vy*=L.airDrag;
 let gravity=p.dodge?.22:p.f.gravity*(p.phase==='anchor'?1.55:1)*(L?.gravity||1);
 let maxFall=p.f.fall*(p.phase==='anchor'?1.25:1);
 if(!p.legacyArena&&!p.stun&&!L&&!p.dodge&&!p.attack?.dropSlam&&!p.attack?.recoverMode&&!p.attack?.ride&&!p.attack?.hip&&!p.attack?.dive&&p.vy>=-1.25&&!(y>.4&&!p.attack&&p.vy>0)){
  const [g,terminal]=airProfile(p);gravity*=g;maxFall*=terminal
 }if(L?.bounce&&!L.bounced)maxFall=Math.max(maxFall,36);else if(L&&p.vy>maxFall)maxFall=Math.max(maxFall,p.vy*.98);
 p.vy=Math.min(p.vy+gravity+(y>.4&&!p.attack&&!p.stun&&p.vy>0?.43:0),maxFall)}
 if(!p.legacyArena){if(p.attack?.routeKey&&!p.ground&&!p.stun)routeStep(m,p,input);rideStep(m,p,input);if(p.attack?.wire)wireLedge(m,p,input);airBrake(m,p);crouchStep(p,x,y)}
 let prevX=p.x,prevY=p.y,wasGround=p.ground,standingOn=p.groundOn;p.x+=p.vx;p.y+=p.vy;
 if(!p.legacyArena&&p.f.role==='cat'){
  const groundedWarp=p.attack?.warp&&!p.attack.air;
  if(!standingOn||p.stun||p.dodge||p.attack&&!groundedWarp||x*p.warpEdge<=0)p.warpEdge=0;
  if(standingOn&&(groundedWarp||p.warpEdge)){
   const edge=clamp(p.x,standingOn.x+1,standingOn.x+standingOn.w-1);
   if(p.x!==edge){p.warpEdge=sign(p.x-edge);p.x=edge;p.vx=0}
  }
 }
 blockSides(m,p,coursePrevX,coursePrevY);collideCourseWalls(m,p,coursePrevX,coursePrevY);
 p.ground=false;p.groundOn=null;
 if(p.vy>=0){
  // Find the highest surface crossed this step. Equal heights keep stage
  // order, as in a stable sort. Never reorder the shared platform list.
  let landing=null;
  for(const pl of m.stage.platforms){
   if(pl===p.dropThrough||pl.disabled||(!p.legacyArena&&p.f.role==='glider'&&p.glide&&y>.32&&pl!==mainPlatform(m)))continue;
   if(landing&&pl.y>=landing.y)continue;
   const top=wasGround&&standingOn===pl?pl.y:(pl.previousY??pl.y);
   if(prevY<=top+1&&p.y>=pl.y&&p.x>pl.x-8&&p.x<pl.x+pl.w+8)landing=pl
  }
  const pl=landing;
  if(pl){
   if(p.launch?.bounce&&!p.launch.bounced&&p.stun>0&&p.vy>2.5){
    p.launch.bounced=true;p.y=pl.y-.6;p.vy=-clamp(p.vy*.63,4.2,16);p.vx*=.76;p.stun=Math.max(p.stun,14);
    burst(m,p.x,pl.y,'#ffdc8f',12);tone(120,.09,'triangle',.04);notify(m,'BOUNCE!');
    if(m.launchTrace?.target===p.i)m.launchTrace.points.push({x:p.x,y:p.y-24,bounce:true});
   }else{
    p.y=pl.y;p.vy=0;p.hover=0;p.arc=null;if(!wasGround&&p.attack&&p.attack.air&&p.attack.kind!=='special'){p.landing=p.attack.kind==='heavy'?10:p.legacyArena?5:3;p.attack=null}p.ground=true;p.groundOn=pl;p.airGrabUsed=false;p.absorbLiftUsed=false;p.glide=0;p.glideUsed=false;p.dropThrough=null;p.drop=0;p.jumps=p.f.airJumps+1;p.jumpCut=0;p.recovery=false;p.recoveryUses=0;p.airSideUses=0;p.airDodge=false;
   }
  }
 }
 if(!wasGround&&p.ground&&p.attack?.hip&&!p.attack.landed){
  Object.assign(p.attack,{landed:true,radial:true,dropSlam:false,start:0,t:0,active:5,end:25,r:72,angle:-1.05,flight:'lift',dmg:12,k:9,...(p.f.regalia===3?{r:98,dmg:16,k:10.5,growth:.112,royalEnd:true}:{}),hit:new Set()});burst(m,p.x,p.y,'#ffc480',25)
 }
 if(wasGround&&!p.ground)p.jumps=Math.min(p.jumps,p.f.airJumps);
 let lateRecovery=!!p.attack?.hookPoint||p.attack?.kind==='special'&&p.attack.dir==='up'&&p.attack.t>=p.attack.start+p.attack.active;
 if(!p.ground&&!p.ledgeLock&&!p.stun&&!p.dodge&&y<=.4&&(!p.attack&&p.vy>=0||lateRecovery)){let pl=mainPlatform(m);for(let side of [1,-1]){let edge=side===1?pl.x:pl.x+pl.w;if(x*side>=0&&ledgeSweep(prevX,prevY,p.x,p.y,edge,pl.y,side)){p.hover=0;p.glide=0;p.glideUsed=false;p.sailLeft=120;p.sailHold=p.windLift=0;p.ledge={x:edge,y:pl.y,side,time:85};p.airGrabUsed=false;p.x=edge-side*11;p.y=pl.y+33;p.vx=p.vy=0;p.face=side;p.inv=22;p.jumps=1;p.recovery=false;p.recoveryUses=0;p.airSideUses=0;p.attack=null;break}}}
 if(!p.ledge&&!p.ground&&(Math.abs(p.vx)>9||Math.abs(p.vy)>11)){p.trail.push({x:p.x,y:p.y,l:12});if(p.trail.length>10)p.trail.shift()}p.trail=p.trail.filter(t=>--t.l>0);
 if(m.launchTrace?.target===p.i&&!m.launchTrace.done){let trace=m.launchTrace;if(m.frame%2===0&&trace.points.length<100)trace.points.push({x:p.x,y:p.y-24});if(!p.stun||p.dead||trace.points.length>=100)trace.done=true}
 if(m.course&&p.y<56){p.y=56;p.vy=Math.max(0,p.vy)}
 if(p.x<-82||p.x>courseWidth(m)+82||p.y>courseHeight(m)+83||p.y<-116)ko(m,p);
 p.prev={...input};ageInput(p);
}
function setMorph(m,p,form,manual=true){
 if(p.f.role!=='morph'||p.form===form)return false;
 if(form==='beast'&&(p.energy<60||p.morphLock||p.stun||p.heldBy!==null))return false;
 p.form=form;p.f=form==='beast'?NOVA_BEAST:FIGHTERS[p.type];p.jumps=Math.min(p.jumps,p.f.airJumps+(p.ground?1:0));
 if(form==='base'){p.energy=manual?p.energy*.5:0;p.morphLock=150}
 p.morphFlash=22;burst(m,p.x,p.y-32,p.f.color,30);notify(m,p.f.name+(form==='beast'?' / 獣装形態':' / 通常形態'));tone(form==='beast'?145:520,.22,'triangle',.055);
 return true;
}
function executeAction(m,p,a){
 switch(a.action){case 'edictVolley':edictVolley(m,p,a);break;case 'royalMend':p.damage=Math.max(0,p.damage-25);p.burn=0;burst(m,p.x,p.y-35,'#73ffb0',22);break;case 'sunrise':releaseSun(m,p,a);break;case 'skyRain':skyRain(m,p,a);break;
 case 'wall':p.wall={x:p.x+a.face*54,y:p.y-40,life:210,hp:2};break;
 case 'trace':{
 if(m.course)break;
 if(p.trace){p.x=p.trace.x;p.y=p.trace.y;p.vx=p.vy=0;p.ground=false;p.groundOn=null;p.trace=null;burst(m,p.x,p.y-20,'#80ffed',15)}
 else p.trace={x:p.x,y:p.y,life:180};break}
 case 'rewind':{
  const q=p.anchorClock;if(!q)break;
  burst(m,p.x,p.y-25,'#ffd977',16);p.x=q.x;p.y=q.y;p.vx=p.vy=0;p.ground=false;p.groundOn=null;p.anchorClock=null;
  burst(m,p.x,p.y-25,'#80eaff',16);notify(m,'巻き戻し');break
 }
 case 'wind':p.wind=Math.min(3,(p.wind||0)+1);notify(m,'巻き '+p.wind+'/3');break;
 case 'echo':p.echo={x:p.x,y:p.y,face:p.face,life:180};break;
 case 'twinRecall':{const owner=m.players[p.i],q=owner.twin;if(q&&!q.dead&&!q.stun&&!q.attack){q.vx=clamp((owner.x-q.x)*.13,-8,8);q.vy=Math.min(q.vy,-4);}break}
 case 'limitCharge':notify(m,'臨界蓄積');break;
 case 'mineOre':if(p.ground){p.ore=Math.min(8,p.ore+1);notify(m,'鉱晶 +1');burst(m,p.x,p.y-10,p.f.color,8)}break;
 case 'forgeOre':p.forge=480;notify(m,'晶刃・8秒');break;
 case 'oreBuild':{if(!p.legacyArena){resourceBuild(m,p,true);break}if(!p.ground&&!p.buildLock){const x=p.x-42,y=p.y+12;if(!m.stage.platforms.some(t=>x<t.x+t.w&&x+84>t.x&&Math.abs(t.y-y)<20)){m.stage.platforms=m.stage.platforms.filter(t=>t.tempOwner!==p.i);m.stage.platforms.push({x,y,w:84,h:9,tempOwner:p.i,life:120});p.buildLock=180;notify(m,'鉱晶足場')}}break}
 case 'glide':if(!p.ground&&!p.glideUsed){p.glide=110;p.glideUsed=true;p.vy=1;notify(m,'風帆展開')}break;
 case 'shadow':if(!p.shadowLock){if(!p.legacyArena){a.shadowOrigin={x:p.x,y:p.y};burst(m,p.x,p.y-24,'#ca99ff',10)}p.shadowLock=150;p.inv=Math.max(p.inv,14);p.vx=a.face*8;notify(m,'影抜け')}break;
 case 'split':{let q=p.companion;if(q.cool){notify(m,'灯霊 回復中');break}q.split=!q.split;q.x=p.x+p.face*46;q.y=p.y-39;notify(m,q.split?'灯霊分離':'灯霊合流');break}
 case 'companionShift':{let q=p.companion;if(q.cool){notify(m,'灯霊 回復中');break}if(!q.split){q.split=true;q.x=p.x+p.face*56;q.y=p.y-39}else{q.x=clamp(q.x+a.face*83,p.x-240,p.x+240);q.y=p.y-39}burst(m,q.x,q.y,p.f.color,8);break}
 case 'relay':{if(p.relayLock){notify(m,'交代待機中');break}p.hover=0;p.relay=a.choice??((p.relay+1)%3);p.f=RELAY_FORMS[p.relay];p.jumps=Math.min(p.jumps,p.f.airJumps+(p.ground?1:0));p.relayLock=130;p.morphFlash=22;notify(m,RELAY_NAMES[p.relay]);break}
 case 'limit':if(!p.limitLock){p.limitLock=160;a.limitEnabled=true;notify(m,'蓄力開始')}else notify(m,'蓄力待機中');break;
 case 'craft':if(!p.item){p.item=true;notify(m,'晶石を生成');burst(m,p.x,p.y-34,p.f.color,9)}else notify(m,'晶石を所持中');break;
 case 'aura':if(!p.auraLock){p.aura=126;p.auraLock=260;notify(m,'羽環結界')}else notify(m,'結界待機中');break;
 case 'build':{if(!p.legacyArena){resourceBuild(m,p,false);break}let pl=mainPlatform(m),x=clamp(p.x-40,pl.x-60,pl.x+pl.w-20),y=p.y+18;if(p.buildLock||y>=pl.y-18||y<75||Math.abs(p.x-(x+40))>52||m.stage.platforms.some(t=>x<t.x+t.w&&x+80>t.x&&Math.abs(t.y-y)<24)){notify(m,'足場生成不可');break}
  m.stage.platforms=m.stage.platforms.filter(t=>t.tempOwner!==p.i);m.stage.platforms.push({x,y,w:80,h:9,tempOwner:p.i,life:180});p.buildLock=270;notify(m,'晶足場生成');break}
 case 'morph':if(!setMorph(m,p,p.form==='beast'?'base':'beast'))notify(m,p.morphLock?'RECOVERING':'変身ゲージ不足');break;
 case 'chargeStart':p.charging=true;notify(m,'蓄光開始');break;
 case 'selectSpell':p.spell=(p.spell+1)%SPELLS.length;p.spellMenu=150;notify(m,SPELLS[p.spell].name);break;
 case 'reload':p.energy=clamp(p.energy+56,0,100);notify(m,'RELOAD');burst(m,p.x,p.y-36,p.f.color,12);break;
 case 'empty':notify(m,'NO AMMO');break;
 case 'phase':if(p.phase==='anchor'){p.phase='glide';notify(m,'GLIDE')}else if(p.energy>=30){p.phase='anchor';notify(m,'ANCHOR')}else notify(m,'ENERGY LOW');burst(m,p.x,p.y-30,p.f.color,14);break;
 case 'placeTrap':{
  let x=p.x+p.face*28,pl=m.stage.platforms.filter(pl=>!pl.disabled&&x>pl.x+8&&x<pl.x+pl.w-8&&pl.y>=p.y-4&&pl.y-p.y<=105).sort((a,b)=>a.y-b.y)[0];
  if(!pl){notify(m,'足場が必要');break}
  let owned=m.traps.filter(t=>t.owner===p.i);if(owned.length>=2)m.traps.splice(m.traps.indexOf(owned[0]),1);
  m.traps.push({owner:p.i,x,y:pl.y-5,arm:23,life:660,stageIndex:pl.stageIndex});notify(m,'BEACON SET');tone(410,.1,'sine',.04);break;
 }
 case 'detonate':{let armed=m.traps.filter(t=>t.owner===p.i&&t.arm<=0);if(!armed.length){notify(m,'NO ACTIVE BEACON');break}if(m.s.arena!==false&&armed.length===2){
  const [l,r]=armed,x=r.x-l.x,y=r.y-l.y,o=closest(m,p),u=clamp(((o.x-l.x)*x+(o.y-12-l.y)*y)/(x*x+y*y||1),0,1);
  p.beam={x:l.x,y:l.y-13,X:r.x,Y:r.y-13,life:12};
  const h={x:l.x+u*x,y:l.y-13+u*y,r:13};
  if(touches(h,o)&&Math.min(Math.abs(o.x-l.x),Math.abs(o.x-r.x))>83)applyHit(m,p,o,{kind:'special',remote:true,face:p.face,dir:'up',dmg:14,k:8,growth:.1,angle:-1.32,label:'双晶光線'},h)
 }for(let t of armed)t.detonate=true;break}
 }
}
function tickTraps(m,hits){
 for(const t of m.traps){t.life--;if(t.arm>0)t.arm--;if(t.life<=0)continue;let p=m.players[t.owner],o=closest(m,p,t);
  if(p.dead||p.lives<=0){t.life=0;continue}
  // melee hits can disarm an enemy beacon before it explodes
  let a=o.attack;if(a&&a.r&&a.kind!=='grab'&&a.t>=a.start&&a.t<a.start+a.active){let h=hitbox(o,a);if(Math.hypot(h.x-t.x,h.y-t.y)<h.r+11){t.life=0;burst(m,t.x,t.y,'#83c8dc',8);continue}}
  if(t.arm>0)continue;
  if(t.detonate||eligible(o)&&Math.hypot(t.x-o.x,t.y-(o.y-22))<47){
   let h={x:t.x,y:t.y-12,r:68},a={kind:'special',remote:true,dir:'up',face:sign(o.x-t.x),dmg:12.5,k:7.8,growth:.088,angle:-1.15,label:'ビーコン爆発'};
   if(p.i===0)hitCourseTargets(m,h,t.x,t.y-12);if(eligible(o)&&touches(h,o))hits.push({p,o,a,h,trap:t});t.life=0;burst(m,t.x,t.y-8,p.f.color,30);tone(120,.18,'triangle',.06);notify(m,'BEACON BURST');
  }
 }
 m.traps=m.traps.filter(t=>t.life>0);
}
function combat(m){
 const hits=[];
 for(const p of m.players){
  if(p.dead||p.lives<=0)continue;
  arenaEcho(m,p,hits);
  if(p.i===0&&p.aura>0&&p.aura%24===0)hitCourseTargets(m,{x:p.x,y:p.y-29,r:37},p.x,p.y-29);
  if(p.aura>0&&p.aura%24===0)for(const o of rivals(m,p))if(eligible(o)&&touches({x:p.x,y:p.y-29,r:37},o))hits.push({p,o,a:{kind:'special',remote:true,dir:'neutral',face:sign(o.x-p.x),dmg:2.5,k:3.1,growth:.025,angle:-.55,label:'羽環結界'},h:{x:p.x,y:p.y-29,r:37}});
  if(p.f.role==='duet'&&p.companion.split&&!p.companion.cool){
   const o=closest(m,p),q=p.companion,a=o.attack;
   if(a?.r&&a.kind!=='grab'&&a.t>=a.start&&a.t<a.start+a.active&&!a.companionHit){let h=hitbox(o,a);if(Math.hypot(h.x-q.x,h.y-q.y)<h.r+12){a.companionHit=true;q.hp-=a.dmg;if(q.hp<=0){q.cool=210;q.split=false;notify(m,'灯霊休止')}}}
   let own=p.attack;if(own?.kind==='attack'&&own.t>=own.start+2&&own.t<own.start+own.active+2&&!own.echoed&&eligible(o)&&touches({x:q.x,y:q.y,r:24},o)){own.echoed=true;hits.push({p,o,a:{kind:'special',remote:true,dir:'neutral',face:sign(o.x-q.x),dmg:3.1,k:2.8,growth:.025,angle:-.85,label:'灯霊追撃'},h:{x:q.x,y:q.y,r:24}})}
  }
 }
 for(const p of m.players.flatMap(p=>p.twin?[p,p.twin]:[p])){let a=p.attack;if(p.dead||p.heldBy!==null||p.hold||!a||a.t<a.start||a.t>=a.start+a.active)continue;
  if(a.action&&!a.spawned){a.spawned=true;executeAction(m,p,a)}
  if(a.projectile&&!a.spawned){a.spawned=true;if(a.throwItem)p.item=false;let q=a.fromCompanion&&p.companion&&!p.companion.cool?p.companion:null;m.bolts.push({x:q?q.x+a.face*12:p.x+a.face*27,y:q?q.y:p.y-24,vx:(a.boltSpeed||8.7)*a.face,vy:a.boltVy||0,gravity:a.boltGravity||0,style:a.boltStyle||'',r:a.boltRadius||9,homing:a.homing||0,life:a.boltLife||85,p:p.i,a:{...a,kind:'special',remote:true}});tone(480,.09,'sine',.04)}
  if(a.royalFan&&a.spawned&&!a.divided){
   const center=m.bolts.at(-1);a.divided=true;
   for(const slope of [-1,1])m.bolts.push({...center,vx:center.vx*.94,vy:slope*2.45,a:{...center.a}})
  }
  if(a.splitFire&&a.spawned&&!a.divided){const b=m.bolts[m.bolts.length-1];a.divided=true;m.bolts.push({...b,x:p.x-a.face*27,vx:-b.vx,a:{...b.a,face:-a.face}})}
  if(a.swings)airBeat(a,a.t-a.start);if(a.liftId)liftBeat(a,a.t-a.start);
  if(a.repeatEvery&&(a.t-a.start)%a.repeatEvery===0)a.hit.clear();
  if(p.i===0&&a.r&&a.dmg>0&&a.kind!=='grab'){for(const box of a.liftId?liftBoxes(p,a):[hitbox(p,a)])hitCourseTargets(m,box,p.x,p.y-25);let sweet=meteorBox(p,a);if(sweet&&meteorActive(a))hitCourseTargets(m,sweet,p.x,p.y-25)}
  for(const o of grappleTargets(m,p,a)){
   if(o.justWindow&&a.r&&!a.hit.has(o.i)&&aerialContact(p,a,o))justDodge(m,p,o,a);
   if(o.twin?.justWindow&&a.r&&!a.hit.has('twin'+o.i)&&aerialContact(p,a,o.twin))justDodge(m,p,o.twin,a);
   if(a.r&&(!m.rule||a.kind!=='grab'||!hits.some(z=>z.p===p&&z.a.kind==='grab'))&&!a.hit.has(o.i)&&eligible(o)){let contact=aerialContact(p,a,o);if(contact)hits.push({p,o,...contact})}
  if(a.r&&a.kind!=='grab'&&o.twin&&eligible(o.twin)&&!a.hit.has('twin'+o.i)){let contact=aerialContact(p,a,o.twin);if(contact)hits.push({p,o:o.twin,...contact})}
 }
 }
 // Gather all contacts first; attacks that meet on the same frame can trade.
 // A blocked or parried strike is resolved using the defender state at contact.
 for(const b of m.bolts){let prev=b.x,prevY=b.y,o=closest(m,m.players[b.p],b),p=m.players[b.p];if(b.homing){b.vy=clamp(b.vy+(o.y-24-b.y)*.013,-2.2,2.2);b.vx+=sign(o.x-b.x)*b.homing;b.vx=clamp(b.vx,-7,7);if(Math.abs(b.vx)>.5)b.a.face=sign(b.vx)}
  if(b.a.wingReturn&&b.life===45)b.returning=true;
  if(b.style==='return'&&b.life<46){b.vx+=clamp((p.x-b.x)*.05-b.vx,-1.8,1.8);b.vy=clamp((p.y-24-b.y)*.08,-5,5);if(b.life<36&&Math.hypot(p.x-b.x,p.y-24-b.y)<18){b.life=0;continue}}
  b.vy=(b.vy||0)+(b.gravity||0);b.x+=b.vx;b.y+=b.vy;b.life--;if(b.style==='echoStar'&&!b.a.reflected&&catchStar(m,p,b))continue;let h={x:clamp(o.x,Math.min(prev,b.x),Math.max(prev,b.x)),y:b.y,r:b.r||9};
  let terrain=b.style!=='echoStar'&&m.stage.platforms.find(pl=>(b.floorY==null||pl.y>=b.floorY-1)&&!pl.disabled&&b.x>=pl.x&&b.x<=pl.x+pl.w&&b.y>=pl.y&&b.y<=pl.y+pl.h);
  if(m.rule?rivals(m,p).some(q=>arenaIntercept(m,b,q,{...h,x:clamp(q.x,Math.min(prev,b.x),Math.max(prev,b.x))})):arenaIntercept(m,b,o,h))continue;
  if(o.justWindow||o.twin?.justWindow){
   let box=b.a.blast&&(terrain||b.life<=0)?{x:b.x,y:b.y,r:b.a.blast}:
    b.style==='bomb'?(b.life===0?{x:b.x,y:b.y,r:55}:null):
    b.style==='field'?(b.life>0&&b.life%11===0?{x:b.x,y:b.y-22,r:30}:null):
    b.life>0&&!terrain&&b.style!=='fieldSeed'&&!(b.a.wingReturn&&b[b.returning?'backHit':'outHit'])?h:null;
   if(box&&o.justWindow&&touches(box,o))justDodge(m,p,o,b.a);
   if(box===h&&o.twin?.justWindow&&touches({...h,x:clamp(o.twin.x,Math.min(prev,b.x),Math.max(prev,b.x))},o.twin))justDodge(m,p,o.twin,b.a)
  }
  if(b.a.blast&&(terrain||b.life<=0||eligible(o)&&touches(h,o))){
   h={x:b.x,y:b.y,r:b.a.blast};b.life=0;burst(m,b.x,b.y,'#ffad58',26);hitCourseTargets(m,h,b.x,b.y);
   if(eligible(o)&&touches(h,o))hits.push({p,o,a:{...b.a,face:sign(o.x-b.x)||b.a.face},h,b});continue
  }
  hitCourseProjectile(m,b,prev,prevY);
  if(b.a.wingReturn&&!terrain){
   const key=b.returning?'backHit':'outHit';
   if(!b[key]&&eligible(o)&&touches(h,o)){b[key]=true;hits.push({p,o,a:{...b.a,face:sign(b.vx)||b.a.face},h,b})}continue
  }
  if(b.style==='bomb'){if(terrain){if(prevY<=terrain.y){b.y=terrain.y-1;b.vy=-Math.abs(b.vy)*.50;b.vx*=.72}else{b.x=prev;b.y=prevY;b.vx*=-.65;b.vy*=.6}}if(b.life===0){h={x:b.x,y:b.y,r:55};hitCourseTargets(m,h,b.x,b.y);burst(m,b.x,b.y,'#ffb86c',24);if(eligible(o)&&touches(h,o))hits.push({p,o,a:{...b.a,face:sign(o.x-b.x)},h,b})}continue}
  if(b.style==='field'){if(b.life>0&&b.life%11===0&&eligible(o)&&touches({x:b.x,y:b.y-22,r:30},o))hits.push({p,o,a:{...b.a,face:sign(o.x-b.x)},h:{x:b.x,y:b.y-22,r:30},b});continue}
  if(b.style==='fieldSeed'&&(terrain||b.life===0||eligible(o)&&touches(h,o))){b.style='field';b.vx=b.vy=b.gravity=0;b.life=45;b.r=29;if(terrain)b.y=terrain.y-3;burst(m,b.x,b.y,p.f.color,12);continue}
  if(terrain){b.life=0;continue}if(b.life>0&&o.f.role==='duet'&&o.companion.split&&!o.companion.cool&&Math.hypot(o.companion.x-clamp(o.companion.x,Math.min(prev,b.x),Math.max(prev,b.x)),o.companion.y-b.y)<b.r+12){let q=o.companion;q.hp-=b.a.dmg;b.life=0;if(q.hp<=0){q.cool=210;q.split=false;notify(m,'灯霊休止')}continue}if(b.life>0&&eligible(o)&&touches(h,o))hits.push({p,o,a:b.a,h,b})
  else if(b.life>0&&o.twin&&eligible(o.twin)){const ht={...h,x:clamp(o.twin.x,Math.min(prev,b.x),Math.max(prev,b.x))};if(touches(ht,o.twin))hits.push({p,o:o.twin,a:b.a,h:ht,b})}
 }
 // A simultaneous strike beats a grab; simultaneous grabs clash.
 for(const p of m.players)if(p.genesis)genesisWave(m,p,hits);
 tickTraps(m,hits);
 if(m.rule)for(const hit of hits.slice()){
  const {p,o,a,h,b,trap}=hit;
  if(!trap&&!(b&&(b.style==='field'||h.r>=45)))continue;
  for(const other of rivals(m,p))if(other!==o&&eligible(other)&&touches(h,other))hits.push({...hit,o:other,a:{...a,face:sign(other.x-h.x)||a.face}})
 }
 let grabs=hits.filter(h=>h.a.kind==='grab');
 if(m.rule)grabs=grabs.filter(g=>grabs.some(h=>g.p===h.o&&g.o===h.p));if(grabs.length===2||m.rule&&grabs.length>2){for(const h of grabs){h.p.attack=null;h.p.stun=12;h.p.vx=-h.a.face*4}notify(m,'GRAB CLASH!')}
 for(const hit of hits){let {p,o,a,h,b}=hit;if(a.kind==='grab'&&((m.rule?grabs.includes(hit):grabs.length===2)||hits.some(other=>other.p===o&&other.o===p&&other.a.kind!=='grab')))continue;const beforeHits=p.stats.hits,beforeDamage=p.stats.damage;if(applyHit(m,p,o,a,h)){
  if(a.edict&&!a.reflected&&p.stats.damage>beforeDamage){
   if(a.clawHeal)p.damage=Math.max(0,p.damage-a.clawHeal);
   if(p.f.regalia===6&&!p.dead&&p.lives>0&&(!m.rule||p.team!==o.team)){
    p.heavyBank=(p.heavyBank||0)+1;
    notify(m,'強打＋1　残り'+p.heavyBank+'回');burst(m,p.x,p.y-24,'#ffdb87',12)
   }
  }
  if(b){if(b.style!=='field'&&!b.a.wingReturn)b.life=0;}else if(a.hit)a.hit.add(o.secondary?'twin'+o.i:o.i);if(p.secondary){const owner=m.players[p.i];owner.stats.hits+=p.stats.hits-beforeHits;owner.stats.damage+=p.stats.damage-beforeDamage;owner.stats.maxCombo=Math.max(owner.stats.maxCombo,p.stats.maxCombo)}}}
 if(hits.length===2&&hits.every(h=>!h.b&&!h.trap)&&hits[0].p===hits[1].o&&hits[1].p===hits[0].o)notify(m,'TRADE!')
 m.bolts=m.bolts.filter(b=>b.life>0&&(b.style!=='echoStar'||b.a.reflected||m.players[b.p].attack?.routeKey==='resonance')&&b.x>-60&&b.x<courseWidth(m)+60);
 for(const p of m.players.flatMap(p=>p.twin?[p,p.twin]:[p])){if(p.attack&&++p.attack.t>=p.attack.end)p.attack=null}
}
// Solo course shares movement and landing physics, but never counts as a fight.
const ATHLETIC_COURSES=[
 {name:'断崖の小径',stage:0,points:[[32,432,138],[214,366,96],[389,300,92],[568,246,88],[766,180,136]]},
 {name:'天塔の階段',stage:2,points:[[24,452,136],[218,365,84],[408,285,84],[588,211,90],[780,138,142]]},
 {name:'深淵の跳躍',stage:5,points:[[24,418,116],[200,330,74],[380,396,78],[550,311,80],[709,229,80],[845,148,93]]},
 {name:'灰燼の迷宮',stage:1,width:4120,points:[
  [0,420,400],[510,390,420],[1020,420,550],[1570,420,480],
  [2150,380,570],[2720,380,460],[3260,410,340],[3660,370,390]
 ],walls:[
  {x:1090,y:55,w:230,h:125},
  {x:1380,y:0,w:40,h:565,seal:'kick'},
  {x:1630,y:55,w:240,h:150},
  {x:2210,y:0,w:130,h:100},
  {x:2600,y:0,w:40,h:565,seal:'recover'},
  {x:2820,y:52,w:215,h:132},
  {x:3480,y:0,w:110,h:105}
 ],spikes:[[660,390,72],[1755,420,85],[2350,380,82],[3355,410,78]],
 enemies:[[820,390,770,890],[1930,420,1885,2015],[3010,380,2855,3130],[3860,370,3820,3990]]}
];
// Five expansive, non-linear ten-target expeditions. Stable stairways provide
// a route for every fighter; mechanisms are alternate routes and hazards.
function targetCourse(name,stage,width,height,shafts,mirrored){
 const points=[],targets=[],walls=[],spikes=[],enemies=[],mechanisms=[];
 const bottom=height-100;
 for(let row=0;row<5;row++){
  const y=bottom-row*235,split=Math.round(width*shafts[row]);
  if(row===0)points.push([40,y,width-80]);else points.push([50,y,split-95],[split+65,y,width-split-115]);
  const left=Math.round(split*.54),right=Math.round(split+(width-split)*.54);
  targets.push({x:left,y:y-30,r:19},{x:right,y:y-30,r:19});
  const hazardX=mirrored?left+105:right-170;
  spikes.push([hazardX,y,66]);enemies.push([mirrored?left-135:right+110,y,mirrored?left-200:right+65,mirrored?left-70:right+180]);
  if(row<4){
   const nextSplit=Math.round(width*shafts[row+1]);
   for(let k=1;k<=3;k++){
    const sx=nextSplit+(k%2? -105:35),sy=y-k*59;
    points.push([sx,sy,126]);
   }
   mechanisms.push({x:Math.round(width*(mirrored?.22:.78)),y:y-112,w:105,motion:{dx:row%2?90:0,dy:row%2?0:55,phase:row*70+stage*27}});
   mechanisms.push({x:Math.round(width*.48)+row*32,y:y-120,w:100,vanish:true,phase:row*50});
   walls.push({x:Math.round(width*(mirrored?.69:.31))+row*25,y:y-115,w:38,h:115,motion:{dx:row%2?35:0,dy:row%2?0:36,phase:row*60}});
  }
 }
 if(stage===1){for(let k=0;k<4;k++)mechanisms.push({x:width*.12+k*width*.2,y:bottom-60-k*205,w:112,motion:{dx:125,dy:0,phase:k*80}})}
 if(stage===2){for(let k=0;k<7;k++)points.push([width*.12+(k%2)*105,bottom-120-k*122,135]);}
 if(stage===4){for(let k=0;k<4;k++)mechanisms.push({x:width*.83-k*105,y:bottom-170-k*212,w:125,vanish:true,phase:k*70});}
 if(stage===5){for(let k=0;k<4;k++)walls.push({x:width*.50+k*125,y:bottom-180-k*230,w:66,h:100,motion:{dx:70,dy:35,phase:k*80}})}
 // Keep a clear approach on either side of every target, even at maximum block travel.
 for(const w of walls)if(targets.some(t=>Math.abs(t.y-(w.y+w.h/2))<w.h/2+85&&Math.abs(t.x-(w.x+w.w/2))<w.w/2+Math.abs(w.motion.dx)+90))w.x+=180;
 return {name,stage,width,height,points,targets,walls,spikes,enemies,mechanisms};
}
ATHLETIC_COURSES.push(
 targetCourse('灰の地下聖堂',0,2480,1300,[.44,.44,.38,.57,.49],false),
 targetCourse('沈む星の水路',1,3000,1380,[.55,.62,.42,.66,.35],true),
 targetCourse('虚ろの時計塔',2,2220,1580,[.48,.32,.56,.35,.63],false),
 targetCourse('逆さの庭園',4,3260,1440,[.40,.66,.35,.59,.44],true),
 targetCourse('黒鉄の大迷宮',5,3580,1660,[.60,.38,.67,.31,.56],false)
);
function newAthleticMatch(s){
 const index=Number.isInteger(s.course)&&ATHLETIC_COURSES[s.course]?s.course:4,course=ATHLETIC_COURSES[index];
 const m=newMatch({...s,mode:'training',stage:course.stage,gimmicks:false,stocks:1,p2:0});
 m.stage={...m.stage,name:course.name,platforms:course.points.map(([x,y,w],i)=>({x,y,w,h:i===0?20:12,main:i===0,courseGate:i}))};
 const p=m.players[0],start=m.stage.platforms[0];p.x=start.x+start.w*.54;p.y=start.y;p.ground=true;p.groundOn=start;p.inv=0;p.companion.x=p.x-28;p.companion.y=p.y-35;
 m.players[1].dead=9999;m.players[1].lives=0;m.course={index,next:1,total:course.points.length-1,finished:false};
 if(course.targets){
  m.stage.platforms.forEach((pl,i)=>{delete pl.courseGate;pl.safe=true;pl.courseId=i});
  for(const q of course.mechanisms)m.stage.platforms.push({...q,h:12,baseX:q.x,baseY:q.y,moving:!!q.motion});
  Object.assign(m.course,{width:course.width,height:course.height,total:10,targets:course.targets.map(q=>({...q,broken:false})),walls:course.walls.map(w=>({...w,baseX:w.x,baseY:w.y})),spikes:course.spikes.map(([x,y,w])=>({x,y,w})),enemies:course.enemies.map(([x,y,min,max],i)=>({x,y,min,max,dir:i%2?-1:1,hp:2,hit:0})),falls:0,checkpoint:{id:0,x:90}});
  p.x=90;p.companion.x=p.x-28;notify(m,'10個の封印を破壊せよ！');
 }else if(course.width){
  Object.assign(m.course,{width:course.width,walls:course.walls.map(w=>({...w,open:false})),spikes:course.spikes.map(([x,y,w])=>({x,y,w})),
   enemies:course.enemies.map(([x,y,min,max],i)=>({x,y,min,max,dir:i%2?-1:1,hp:2,hit:0})),falls:0});
  // Long walkway starts near its left edge. Other courses retain their spawn.
  p.x=70;p.companion.x=p.x-28;notify(m,'右へ進もう！');
 }else notify(m,'光る足場へ！');
 if(p.twin){p.twin.x=p.x-25;p.twin.y=p.y;p.twin.ground=true;p.twin.groundOn=p.groundOn;p.twin.inv=0}
 return m
}
function courseHeight(m){return m.course?.height||m.stage?.height||H}
function courseCameraY(m){return m.course?.height?clamp(m.players[0].y-H*.64,0,m.course.height-H):0}
function updateTargetPlatforms(m){
 if(!m.course?.targets)return;
 const p=m.players[0];
 for(const pl of m.stage.platforms){
  pl.previousY=pl.y;
  if(pl.motion){const oldX=pl.x,oldY=pl.y,t=(m.frame+pl.motion.phase)*Math.PI/180;pl.x=pl.baseX+Math.sin(t)*pl.motion.dx;pl.y=pl.baseY+Math.sin(t)*pl.motion.dy;if(p.groundOn===pl){p.x+=pl.x-oldX;p.y+=pl.y-oldY}}
  if(pl.vanish){const t=(m.frame+(pl.phase||0))%VANISH_CYCLE;pl.warning=t>=VANISH_WARNING&&t<VANISH_START;pl.disabled=t>=VANISH_START;if(pl.disabled&&p.groundOn===pl){p.ground=false;p.groundOn=null;p.jumps=Math.min(p.jumps,p.f.airJumps)}}
 }
 for(const w of m.course.walls){const t=(m.frame+w.motion.phase)*Math.PI/180;w.x=w.baseX+Math.sin(t)*w.motion.dx;w.y=w.baseY+Math.sin(t)*w.motion.dy}
}
function wallBetween(m,x,y,tx,ty){
 for(const w of m.course.walls){if(w.open)continue;let lo=0,hi=1;for(const [o,d,min,max] of [[x,tx-x,w.x,w.x+w.w],[y,ty-y,w.y,w.y+w.h]]){if(Math.abs(d)<.00001){if(o<min||o>max){lo=2;break}}else{const a=(min-o)/d,b=(max-o)/d;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))}}if(lo<=hi)return true}return false
}
function breakTarget(m,t){
 if(t.broken)return;t.broken=true;m.course.next++;burst(m,t.x,t.y,'#ffe09b',24);tone(660,.12,'triangle',.045);notify(m,'TARGET '+(m.course.next-1)+' / 10');
}
function hitCourseTargets(m,h,x,y){
 if(!m.course?.targets)return;
 for(const t of m.course.targets)if(!t.broken&&Math.hypot(h.x-t.x,h.y-t.y)<=h.r+t.r&&!wallBetween(m,x,y,t.x,t.y))breakTarget(m,t)
}
function hitCourseProjectile(m,b,x,y){
 if(!m.course?.targets||b.p!==0||!b.a.dmg)return;
 if(wallBetween(m,x,y,b.x,b.y)){b.life=0;return}
 const dx=b.x-x,dy=b.y-y,d=dx*dx+dy*dy;
 for(const t of m.course.targets){if(t.broken)continue;const u=d?clamp(((t.x-x)*dx+(t.y-y)*dy)/d,0,1):0;if(Math.hypot(t.x-x-u*dx,t.y-y-u*dy)<=t.r+(b.r||9)&&!wallBetween(m,x,y,t.x,t.y)){breakTarget(m,t);if(!['bomb','field','fieldSeed'].includes(b.style)){b.life=0;break}}}
}
function courseWidth(m){return m.course?.width||m.stage?.width||W}
function courseCamera(m){return m.course?.width?clamp(m.players[0].x-W*.42,0,m.course.width-W):0}
function courseWallKick(m,p,consume){
 if(!m.course?.width||p.ground||!p.wallContact||p.wallKickLock>0||!p.buffer.jump)return false;
 const wall=p.wallContact.wall,side=p.wallContact.side;
 if(wall.open||Math.abs(p.x-(side<0?wall.x-16:wall.x+wall.w+16))>6)return false;
 consume('jump');p.vx=side*8.8;p.vy=-Math.max(13,p.f.jump*.9);p.jumpCut=0;p.wallKickLock=18;p.coyote=0;p.ground=false;p.groundOn=null;p.wallContact=null;
 if(wall.seal==='kick'){wall.open=true;notify(m,'壁キック成功！ 封印解除')}
 else notify(m,'WALL KICK!');
 burst(m,p.x,p.y-27,'#9ce8dc',12);return true;
}
function collideCourseWalls(m,p,prevX,prevY){
 if(!m.course?.width)return;
 p.wallContact=null;
 const r=16,h=50;
 for(const wall of m.course.walls){
  if(wall.open)continue;
  const left=wall.x-r,right=wall.x+wall.w+r,bottom=wall.y+wall.h,top=wall.y;
  const overlapsY=Math.max(prevY,p.y)>top&&Math.min(prevY,p.y)-h<bottom;
  if(overlapsY&&prevX<=left&&p.x>=left){p.x=left;p.vx=Math.min(0,p.vx);p.wallContact={wall,side:-1}}
  else if(overlapsY&&prevX>=right&&p.x<=right){p.x=right;p.vx=Math.max(0,p.vx);p.wallContact={wall,side:1}}
  else if(p.x>left&&p.x<right){
   if(prevY-h>=bottom&&p.y-h<bottom){p.y=bottom+h;p.vy=Math.max(0,p.vy)}
   else if(prevY<=top&&p.y>=top){p.y=top;p.vy=0}else if(m.course.targets&&overlapsY&&wall.motion){const side=p.x<wall.x+wall.w/2?-1:1;p.x=side<0?left:right;p.wallContact={wall,side};p.vx=0}
  }
 }
}
function hurtCourse(m,p,damage,sourceX){
 if(p.inv||p.dead)return;
 p.damage+=damage;p.inv=55;p.stun=16;p.hitFlash=12;p.attack=null;p.guard=false;p.ground=false;p.groundOn=null;
 p.vx=(p.x<sourceX?-1:1)*Math.min(10,4+p.damage*.04);p.vy=-8;
 burst(m,p.x,p.y-20,'#ffa67e',14);notify(m,'+'+damage+'%');tone(180,.08,'triangle',.045);
}
function updateCourseHazards(m){
 const course=m.course,p=m.players[0];
 if(!course?.width||p.dead)return;
 for(const wall of course.walls){
  if(wall.seal==='recover'&&!wall.open&&Math.abs(p.x-wall.x)<110&&p.y<280&&p.attack?.kind==='special'&&p.attack.dir==='up'){
   wall.open=true;notify(m,'上必殺成功！ 封印解除');burst(m,wall.x,p.y,'#ffe09b',18)
  }
 }
 for(const z of course.spikes)if(p.x+14>z.x&&p.x-14<z.x+z.w&&p.y>=z.y-23&&p.y-50<z.y)hurtCourse(m,p,12,z.x+z.w/2);
 for(const [i,e] of course.enemies.entries()){
  if(e.hp<=0)continue;
  if(e.hit>0)e.hit--;
  e.x+=e.dir*1.25;
  if(e.x>e.max||e.x<e.min){e.x=clamp(e.x,e.min,e.max);e.dir*=-1}
  const a=p.attack,key='course-enemy-'+i;
  let hit=false;
  if(a&&a.r&&a.t>=a.start&&a.t<a.start+a.active&&!a.hit.has(key)){
   const box=hitbox(p,a);
   if(Math.hypot(box.x-e.x,box.y-(e.y-17))<=box.r+16){a.hit.add(key);hit=true}
  }
  for(const b of m.bolts)if(b.p===0&&b.life>0&&Math.hypot(b.x-e.x,b.y-(e.y-17))<=(b.r||9)+16){b.life=0;hit=true}
  if(hit&&!e.hit){e.hp--;e.hit=22;burst(m,e.x,e.y-17,'#ffdb93',12);if(!e.hp)notify(m,'敵を撃退！')}
  if(e.hp>0&&!e.hit&&Math.abs(p.x-e.x)<30&&Math.abs(p.y-e.y)<36)hurtCourse(m,p,9,e.x)
 }
}
function retryCourseCheckpoint(m){
 const p=m.players[0],course=m.course,gate=course.next-1;
 const pl=course.targets?m.stage.platforms.find(t=>t.courseId===course.checkpoint.id):m.stage.platforms.find(t=>t.courseGate===gate);
 respawn(m,p);p.x=course.targets?clamp(course.checkpoint.x,pl.x+12,pl.x+pl.w-12):pl.x+Math.min(45,pl.w*.35);p.y=pl.y;p.ground=true;p.groundOn=pl;p.jumps=p.f.airJumps+1;p.inv=90;p.wallContact=null;p.wallKickLock=0;if(p.twin){p.twin.x=p.x-25;p.twin.y=p.y;p.twin.ground=true;p.twin.groundOn=pl;p.twin.inv=p.inv}
 m.bolts=[];m.traps=[];m.stage.platforms=m.stage.platforms.filter(t=>t.tempOwner===undefined);course.falls++;m.frame+=120;notify(m,'チェックポイントから再開 +2秒');
}
function advanceAthletic(m){
 if(!m.course||m.over)return;
 const p=m.players[0],course=m.course;
 if(m.frame>=(course.targets?300:180)*60){m.over=true;m.winner=-1;m.reason='タイムアップ';return}
 if(p.dead&&course.width){retryCourseCheckpoint(m);return}
 if(p.dead){m.over=true;m.winner=-1;m.reason='落下！ 足場を順番に渡ろう';return}
 if(course.targets){
  if(course.next>course.total){course.finished=true;m.over=true;m.winner=0;m.reason='10個の封印を破壊！';notify(m,'ALL TARGETS BROKEN!');return}
  if(p.ground&&p.groundOn?.safe&&!course.spikes.some(z=>Math.abs(z.y-p.y)<5&&p.x>z.x-40&&p.x<z.x+z.w+40))course.checkpoint={id:p.groundOn.courseId,x:p.x};
  return
 }
 if(!p.ground||p.groundOn?.courseGate!==course.next)return;
 course.next++;
 if(course.next>course.total){course.finished=true;m.over=true;m.winner=0;m.reason='全チェックポイント通過！';notify(m,'COURSE CLEAR!')}
 else{notify(m,'CHECKPOINT '+(course.next-1)+' / '+course.total);burst(m,p.x,p.y-10,'#ffe09b',10)}
}
function twinInput(input){const q=input.twin||input;return {...blank(),...q,x:Number.isFinite(q.x)?q.x:input.x,y:Number.isFinite(q.y)?q.y:input.y,twin:undefined}}
function step(m,inputs){
 
 if(m.ness&&!m.over){
  for(const p of m.players){
   const input=inputs[p.i]||blank(),x=input.x||0;
   if(Math.abs(x)>.6&&Math.sign(x)!==p.lastAxis)p.flick={dir:sign(x),frame:m.frame};
   p.lastAxis=Math.abs(x)>.6?sign(x):0;
   const l=p.launch;
   if(!m.freeze&&l?.pendingNessDI){
    l.pendingNessDI=false;
    const y=input.y||0,len=Math.hypot(x,y),k=clamp((len-.25)/.75,0,1)/(len||1);
    const dx=Math.cos(l.baseAngle),dy=Math.sin(l.baseAngle);
    l.angle=l.baseAngle+(dx*y-dy*x)*k*Math.PI/10;
    const speed=l.power*(1+(dx*x+dy*y)*k*.075);
    p.vx=l.vx=Math.cos(l.angle)*speed;p.vy=l.vy=Math.sin(l.angle)*speed
   }
  }
 }
 if(m.rule&&!m.over)inputs=m.players.map((p,i)=>p.bot?partyBot(m,p):inputs[i]||blank());
 if(m.over)return;for(let i=0;i<m.players.length;i++){const p=m.players[i];p.legacyArena=m.s.arena===false;if(p.twin)p.twin.legacyArena=p.legacyArena;captureInput(p,inputs[i]);if(p.twin&&!p.twin.dead)captureInput(p.twin,twinInput(inputs[i]));}if(m.count>0){m.count--;for(const p of m.players){ageInput(p);if(p.twin)ageInput(p.twin)}return}if(m.freeze){if(m.s.arena!==false)for(const p of m.players){if(!p.ground)delete p.buffer.attack;if(p.twin&&!p.twin.ground)delete p.twin.buffer.attack}m.freeze--;return}m.frame++;
 observeFeats(m);if(m.rule){m.left--;partyScore(m)}else if(m.s.mode!=='training'&&--m.left<=0){let a=m.players[0],b=m.players[1];m.winner=a.lives!==b.lives?(a.lives>b.lives?0:1):a.damage!==b.damage?(a.damage<b.damage?0:1):-1;m.over=true;m.reason='タイムアップ';return}
 m.stage.platforms=m.stage.platforms.filter(pl=>pl.tempOwner===undefined||--pl.life>0);stageGimmickState(m);updateTargetPlatforms(m);
 updateGrabs(m,inputs);
 for(const def of m.players){let link=def.chainCarry;if(!link)continue;let att=m.players[link.owner],a=att.attack;if(!a?.chainLink||a.chainId!==link.id||a.t>=a.start+a.active||att.dead||def.dead||!def.stun||def.heldBy!==null||Math.hypot(att.x-def.x,att.y-def.y)>90){def.chainCarry=null;continue}let v=chainVelocity(att,def,a);def.vx=v.vx;def.vy=v.vy}
 for(let i=0;i<m.players.length;i++){const p=m.players[i];updatePlayer(m,p,inputs[i]);if(p.twin&&!p.dead&&!p.twin.dead)updatePlayer(m,p.twin,twinInput(inputs[i]));}bumpStageMobs(m);
 if(!m.over){updateCourseHazards(m);combat(m)}if(m.eventTimer>0)m.eventTimer--;m.shake*=.82;
 m.particles=m.particles.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.18;return --p.life>0});if(m.course)advanceAthletic(m);if(m.rule)partyEnd(m);
}

export {FIGHTERS, STAGES, HIDDEN_FIGHTERS, challengeReady, newMatch, step, blank, cpu, applyHit, NORMALS, LAUNCHES, NOVA_BEAST, NOVA_BEAST_NORMALS, NOVA_BEAST_FLIGHT};
export const GAME_VERSION="0.47.0";
