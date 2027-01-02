
export function createExpeditionKernel(E){
 const foes=[
 ['疾風','黒翅の検問官','封書の行方を知る黒翅の検問官だけが、伝令の帰還を禁じた。','rush'],
 ['火乃','熔炉卿ヴァルド','熔炉卿ヴァルドは、最後の燠に刻まれた名を奪いに来るという。','fire'],
 ['玄武','東門の石胴騎士','東門の石胴騎士は、門衛の鎧を内側から叩いていたという。','slam'],
 ['晶','硝晶の墓母','硝晶の墓母は、名のない墓にだけ花を供えない。','rain'],
 ['金剛','空鎖の獄王','空鎖の獄王の独房には、七人分の影が繋がれている。','rush'],
 ['浮月','逆月の司祭','逆月の司祭は、棺がすべて軽くなる日を待ち続けている。','rain'],
 ['獣牙','王狩りの二面狼','王狩りの二面狼の二つの顔には、同じ傷跡がある。','rush'],
 ['光莉','無光灯主エルハ','無光灯主エルハは、盗まれた朝を一つずつ数えていた。','fire'],
 ['紫苑','頁喰いの書記','頁喰いの書記は、白紙に残る最後の名前を読むことができる。','rain'],
 ['蒼羽','凍河の棺守','凍河の棺守は、空の棺を一つだけ開けることを拒んだ。','rush'],
 ['灯狐','宵市の灯喰い','宵市の灯喰いは、狐の失われた灯を腹の中に隠したという。','fire'],
 ['三雲','三面の偽使節','三面の偽使節は、三人分の謁見許可証を持っている。','rain'],
 ['飛燕','七鈴の墜塔侯','七鈴の墜塔侯の首には、奪われた七つ目の鈴が揺れている。','rush'],
 ['響','喉なき聖歌長','喉なき聖歌長は、傷口から漏れる歌の最後の一節を知る。','rain'],
 ['烈拳','九十九手の師骸','九十九手の師骸は、百番目の型だけを弟子に打たせようとする。','slam'],
 ['風凪','星なき船長','星なき船長は、雲海の下で帰らぬ船員の名を呼び続ける。','rush'],
 ['影丸','煤冠の処刑人','煤冠の処刑人は、犬の足音を聞くたび自らの影を斬る。','rush'],
 ['紅蓮','灰血の徴税卿','灰血の徴税卿は、誓約の署名欄に王の血を要求した。','fire'],
 ['双葉','片葬の人形師','片葬の人形師は、二体のうち一体にだけ墓を用意している。','rain'],
 ['焔','獄印の看守長','獄印の看守長は、最後の印を結ぶたび獄の扉を閉じる。','fire'],
 ['遺月','月片の収奪者','月片の収奪者は、最後の破片に記された名を削ろうとした。','rain'],
 ['月刃','六手の鍛造公','六手の鍛造公の鎚は、空席の七人目を呼ぶように脈打つ。','slam'],
 ['轟','死境の角獣','死境の角獣は、三眼の異界の住人が砦を守った夜を覚えている。','rush'],
 ['誓','無誓の執行騎士','無誓の執行騎士は、請願の内容を誰にも明かさない。','slam'],
 ['鉱太','暦層の晶巨人','暦層の晶巨人の胸には、世界が始まる前の日付がある。','slam'],
 ['夜鈴','白面の猫狩り','白面の猫狩りとの決着をつけ、朝を取り戻す。','rush'],
 ['羽音','無音の鳥籠侯','無音の鳥籠侯との決着をつけ、朝を取り戻す。','rain'],
 ['虎珀','鉄鎖の虎将ラガ','鉄鎖の虎将ラガとの決着をつけ、朝を取り戻す。','rush'],
 ['熊守','氷牙の徴収官','氷牙の徴収官との決着をつけ、朝を取り戻す。','slam'],
 ['長鼻','蟻塚の疫病王','蟻塚の疫病王との決着をつけ、朝を取り戻す。','rain'],
 ['眠樹','枯枝の伐採公','枯枝の伐採公との決着をつけ、朝を取り戻す。','slam'],
 ['疾鼬','風狩りの鎌騎士','風狩りの鎌騎士との決着をつけ、朝を取り戻す。','rush'],
 ['小麦','穀倉の鼠喰い','穀倉の鼠喰いとの決着をつけ、朝を取り戻す。','rush'],
 ['歯車','無心の歯車卿','無心の歯車卿との決着をつけ、朝を取り戻す。','slam'],
 ['翠助','翠角の略奪王','翠角の略奪王との決着をつけ、朝を取り戻す。','fire'],
 ['燐','獄炎の序列侯','獄炎の序列侯との決着をつけ、朝を取り戻す。','fire'],
 ['エルディアス','銀鏡の近衛長','銀鏡の近衛長は、かつて王が下した最後の命令を守り続けている。','rush'],
 ['エルディアス・獣','鎖狩りの猟師','鎖狩りの猟師の腰に、幼い日に失くした鈴が揺れる。','fire'],
 ['エルディアス・異形','欠月の巫女','欠月の巫女が、王の名を覚えている最後の星を消そうとしていた。','rain'],
 ['アウレリア','断糸の仕立人','断糸の仕立人が、少女に残された母の記憶を裁ち落とそうとしている。','rush'],
 ['アウレリア・白鶴','黒羽の射手','黒羽の射手が、湖へ帰る群れの先頭に狙いを定めた。','rain'],
 ['アウレリア・六翼','刻守の老匠','刻守の老匠は、王に託された砂時計を夜の終わりで止めている。','fire'],
 ["蒼嵐","鉄環の審判長","鉄環の審判長が、東の入場門で行く手を阻む。","rush"],
 ["ヴァルガ","赤銅の鎖番","赤銅の鎖番が、西の地下牢で行く手を阻む。","fire"],
 ["リュシアン","白磁の予言者","白磁の予言者が、盲目の辻で行く手を阻む。","rush"],
 ["鴉葬","弔鐘の代筆人","弔鐘の代筆人が、名簿の渡し場で行く手を阻む。","rain"],
 ["レオナ","吹雪の旗狩り","吹雪の旗狩りが、吹きさらしの尾根で行く手を阻む。","rush"],
 ["グレン","雪原の追跡卿","雪原の追跡卿が、殿の渡り板で行く手を阻む。","slam"],
 ["シルヴァ","鏡森の狩猟伯","鏡森の狩猟伯が、反射の小径で行く手を阻む。","rush"],
 ["ミレイア","星盗りの灯台守","星盗りの灯台守が、逆さの灯台で行く手を阻む。","rain"],
 ["緋雨","赤信号の追跡者","赤信号の追跡者が停電した高架を駆ける。","rush"],
 ["白澪","沈没船の提督","沈没船の提督が水門を封じた。","slam"]];
 const king='永夜王・エルディアス',raid='第七鐘の王骸';
 const forms=[['人型・空席の王','knight',300,54],['獣型・飢えた王','beast',420,73],['異形・永夜の化身','abyss',600,110]];
 // Keep the original collision profiles and retry slots. Only the final story
 // node changes. Neither the personal rivals nor the raid use the loom.
 const weaver='天縫の女神・アウレリア';
 const woven=[['金針の織手','knight',300,54],['追憶の白鶴','beast',420,73],['日蝕の六翼','abyss',600,110]];
 const vows=[
  ['「剣を抜く前の朝へ、あなたを戻しましょう」','「あの友と交わした約束まで、消させはしない」'],
  ['「あの子が幼いままの森で、ずっと眠りなさい」','鈴の向こうで、今のあの子が呼んでいる。'],
  ['「星を奪う前に戻れば、あなたの名も残るのに」','「あの子がつけた星の名は、今にしかない」']
 ];
 function lastEnemy(i){
  return i>=36&&i<39?{name:weaver,forms:woven,vow:vows[i-36]}:{name:king,forms}
 }
 const names=foes.map(f=>f[0]),validFighter=n=>Number.isInteger(n)&&n>=0&&n<names.length;
 const actions=['jump','attack','heavy','special','guard','grab'],blank=()=>({x:0,y:0,jump:false,attack:false,heavy:false,special:false,guard:false,grab:false});
 const bound=n=>typeof n==='number'&&Number.isFinite(n)?Math.max(-1,Math.min(1,n)):0;
 function cleanInput(v){const b=blank();if(Number.isInteger(v?.edict)&&v.edict>=1&&v.edict<=3)b.edict=v.edict;b.x=bound(v?.x);b.y=bound(v?.y);for(const k of actions)b[k]=v?.[k]===true;return b}
 // Run a real combat pair per teammate. The HP boss shares pose and health across pairs.
 function join(s,v,i){
  const fighter=validFighter(v.fighter)?v.fighter:0;
  const m=E.newMatch({arena:true,mode:'vs',stage:0,stocks:3,p1:fighter,p2:2,seed:37+i});
  m.count=0;m.left=1e8;const width=s.kind==='raid'?756:540;m.stage.platforms=[{x:480-width/2,y:388,w:width,h:40,main:true}];
  const [p,q]=m.players;
  Object.assign(p,{id:v.id,label:v.label||names[fighter],fighter,x:(s.kind==='raid'?210:290)+78*i,y:388,inv:0,down:false});
  if(p.twin)Object.assign(p.twin,{x:p.x-35,y:388,inv:0});
  Object.assign(q,{x:s.kind==='raid'?728:670,y:388,inv:0,lives:s.beginner?1:s.easy?2:s.hard?5:3});
  if(E.startFeats){
   E.startFeats(m);
   m.bossBook={late:s.frame>0,multi:i>0,bonus:0,breaks:0,dealt:0,combo:0,parries:0};
   for(const pair of Object.values(s.pairs))if(pair.bossBook)pair.bossBook.multi=true;
  }
  if(s.kind==='story')m.bossBook??={dealt:0,combo:0,parries:0,breaks:0,bonus:0};
  s.pairs[v.id]=m;s.players.push(p);return p
 }
 // Shared with the client so previews and live collision points use the same paths.
 const raidBosses=[
  {name:'熔斧の獅子ガルム',art:'lion',color:'#ff873c',realm:1,hp:520,r:103,style:'beast',moves:['cleave','charge','quake','vault','caldera']},
  {name:'星詠みの女王セレネ',art:'oracle',color:'#ec99ff',realm:5,hp:680,r:96,style:'abyss',moves:['shower','scissor','comet','halo','zenith']},
  {name:raid,art:'bell',color:'#53e8ff',realm:4,hp:920,r:118,style:'abyss',moves:['gaze','rifts','storm','descent','toll']},
  {name:'聖魔双神・ノクシア',art:'chimera',color:'#ffd873',realm:6,hp:1240,r:126,style:'beast',
   moves:['charge','halo','descent','cleave','toll','chain','crater','needles','gate','mirror']}
 ];
 // Name, counterplay, tell, duration, damage, launch power, angle.
 const raidArts={
  cleave:['断頭の斧','背後へ',42,24,17,8,-.77],
  charge:['炎獅子の突進','跳び越せ',48,32,14,7,-.43],
  quake:['地走り','地面を離れろ',44,58,12,7,-1.15],
  vault:['紅蓮跳び','着地点から離れろ',38,40,16,9,-.92],
  caldera:['噴火葬','火柱の間へ',61,68,19,9,-1.22],
  shower:['流星群','星の印から離れろ',49,55,13,6,-.96],
  scissor:['双月の鋏','挟撃を跳べ',52,51,15,7,-.72],
  comet:['彗星返し','戻りは足元が安全',41,74,13,7,-.52],
  halo:['星の揺り籠','内側へ入れ',52,71,14,7,-.8],
  zenith:['蝕の天蓋','光の隙間へ',68,66,19,9,-1.1],
  gaze:['蒼眼の光槍','照準から離れろ',45,28,16,8,-.78],
  rifts:['冥界の裂け目','足元に注意',47,58,15,8,-1.27],
  storm:['雷葬','雷の列から離れろ',52,62,15,7,-.98],
  descent:['黒翼墜とし','着地後に跳べ',53,76,18,9,-.95],
  toll:['第七鐘','王骸の懐へ',72,58,23,10,-.82]
 };
 // Each entry describes counterplay, windup and the damage profile of one wave.
 // Only the compact cast parameters are transmitted. The same function generates
 // the simulation, preview and late-join geometry, including ballistic arcs.
 const raidPatterns={};
 function library(form,list){
  for(const [id,[name,hint,start,damage,power,role='launch',finish=0,angle=-.81]] of Object.entries(list)){
   raidPatterns[id]={name,hint,start,damage,power,role,finish,angle};
   raidBosses[form].moves.push(id)
  }
 }
 library(0,{
  anvils:['双星の鉄槌','着弾の間へ',55,18,9,'crush'],
  fault:['熔岩断層','噴火を飛び越せ',46,8,4,'multi',8],
  foundry:['熔鉱砲台','砲撃の隙間へ',51,12,7,'crush'],
  saws:['双輪の処刑','左右の刃を跳べ',50,13,8],
  furnace:['灼熱の烙印','散開！ 赤い輪を離せ',84,17,8],
  stampede:['百獣の進軍','二度跳べ',52,9,4,'multi',9],
  crater:['火口崩し','隕石のあと跳べ',54,12,6,'multi',9],
  hailfire:['火の粉の嵐','斜めの弾道を読め',44,7,4,'multi',7],
  jaws:['獅子の咬門','中央へ、最後に跳べ',57,10,5,'multi',9],
  inferno:['大噴火・熔天','緑の帯へ',92,23,10,'crush']
 });
 library(1,{
  needles:['流星の織機','斜めの槍を抜けろ',51,7,4,'multi',8],
  mirror:['鏡月の剣陣','下段を跳べ',56,11,7],
  iris:['虹彩の花','中央の花を離れろ',54,9,5,'multi',7],
  veil:['月光の加護','集合！ 仲間と輪の中へ',96,18,8,'crush'],
  pendulum:['月の振り子','往復する星を避けろ',49,10,6,'multi',8],
  petals:['千花の雨','剣の間へ',45,11,7],
  binary:['双子星の墜落','交差点を離れろ',53,16,9],
  dawn:['明けの明星','氷の扇を跳べ',48,8,4,'multi',8],
  waning:['欠けゆく月','足元の星から離れろ',55,12,8,'crush'],
  eclipseFall:['皆既蝕・星葬','緑の帯へ',92,22,10]
 });
 library(2,{
  thunder:['雷帝の行進','落雷の列を抜けろ',55,11,6,'multi',9],
  knell:['弔鐘の波紋','広がる波を跳べ',49,8,5,'multi',8],
  chain:['雷鎖の刻印','散開！ 赤い輪を離せ',84,19,9],
  midnight:['真夜中の墓標','大剣の隙間へ',54,17,9,'crush'],
  gate:['冥府の門','両側の雷を抜けて外へ',60,11,7],
  vortex:['黒翼の螺旋','渦の下をくぐれ',52,7,4,'multi',7],
  crossbolt:['双翼の雷槍','交差する槍を跳べ',55,14,8],
  abyssBell:['奈落の鐘','黒い星のあと跳べ',57,10,6,'multi',9],
  requiem:['鎮魂の列柱','左・右の順に避けろ',58,12,8],
  judgment:['七鐘・天罰','緑の帯へ',92,24,10,'crush']
 });
 library(3,{
  trinity:['三禍・天地鳴動','地走りを跳び、星槍の間へ',65,10,5,'multi',9],
  ragnarok:['雷火の大葬','雷のあとに隕石',56,13,8,'crush'],
  coronation:['天輪戴冠','双輪を跳んで中央を離れろ',58,11,5,'multi',10],
  sixWings:['六翼の剣舞','上段の後に下段を跳べ',54,9,4,'multi',9],
  eventide:['落日と月影','隕石の間で雷を避けろ',67,15,9,'crush'],
  crucible:['煉獄の詠唱','炎の弾道を見て跳べ',55,9,5,'multi',9],
  lastLight:['星火の防壁','集合！ 仲間と輪の中へ',88,20,9,'crush'],
  singularity:['暗黒・万象喰らい','中央から全力で離れろ',78,52,9,'launch',0,-1.13],
  sever:['光闇・天地両断','防御不能　合図で左右＋ガード',108,35,46,'launch',0,-1.19],
  permafrost:['氷・零度の牢獄','氷柱の間へ',65,13,7,'crush'],
  solar:['光・白夜の聖槍','下段の光を跳べ',57,12,7,'multi',9],
  sigils:['魔導・反転法陣','内から外へ抜けろ',62,9,4,'multi',9],
  plasma:['雷・三連天罰','稲妻の間を縫え',58,12,6,'multi',9],
  wildfire:['炎・焦土の輪廻','中央で炎を跳べ',55,11,6,'multi',9],
  extinction:['終焉・三界消滅','緑の帯へ',100,26,11,'crush']
 });
 function hydrateRaid(a){
  if(!a?.pattern)return;
  const {type,x,from,dir:d,lanes,refuge}=a,shots=[];
  const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
  const both=fn=>{fn(-1);fn(1)};
  const add=(kind,wave,start,duration,sx,sy,ex,ey,r,arc=0,bounces=0)=>
   shots.push({kind,wave,start,end:start+duration,sx,sy,ex,ey,r,arc,bounces});
  const orb=(k,w,t,at,y,r,n=13)=>add(k,w,t,n,at,y,at,y,r);
  const rock=(w,t,at,r,dx=0)=>{
   add(0,w,t,35,at+dx,-42,at,368,r);orb(9,w,t+35,at,368,1.55*r)
  };
  const sweep=(k,w,t,side,y,r,n=55,arc=0)=>add(k,w,t,n,480-side*465,y,480+side*465,y,r,arc);
  const fang=(w,t,at,h=146)=>add(8,w,t,22,at,410,at,410,30,h,1);
  const surge=(w,t,at,k=6)=>both(j=>add(k,w,t,53,at,367,at+j*800,367,25));
  const bolt=(w,t,at)=>each(7,i=>orb(10,w,t,at,26+60*i,36,14));
  const fan=(k,w,t,at,y,n,r)=>each(n,i=>{
   const theta=Math.PI*(.12+.76*i/(n-1));
   add(k,w,t,52,at,y,at+710*Math.cos(theta),y+520*Math.sin(theta),r)
  });
  const blades=(t,offset,w=0)=>each(5,i=>add(5,w,t+Math.abs(i-2)*4,34,offset+i*180,-50,offset+i*180,407,25));
  const wheels=()=>both(j=>add(6,0,1,58,480+j*470,357,480-j*210,357,34));
  const mark=a.zone;
  if(mark){
   // Shield and separation verdicts are locked at detonation, once per seat.
   if(mark==='stack')each(10,i=>orb(7,0,1,30+i*100,352,53,10));
   else lanes.forEach(v=>orb(type==='chain'?7:9,0,1,v,357,62,10))
  }else if(refuge){
   each(11,i=>{
    const at=30+i*90;
    if(Math.abs(at-refuge)<145)return;
    if(type==='inferno'||type==='extinction')rock(0,1+i%3*4,at,41);
    if(type==='eclipseFall'||type==='extinction')add(5,0,12,39,at,-65,at,419,39);
    if(type==='judgment'||type==='extinction')bolt(0,type==='judgment'?9+i%3*6:44,at)
   })
  }else switch(type){
   case 'anvils':both(j=>rock(0,1,x+j*116,60,j*108));break;
   case 'fault':each(11,i=>fang(Math.floor(i/4),1+i*6,480+d*(i-5)*75));break;
   case 'foundry':each(5,i=>{
    const at=140+i*170,t=1+i%2*28;
    add(2,i%2,t,48,i%2?900:60,278,at,370,29,196);orb(9,i%2,t+48,at,370,54)
   });break;
   case 'saws':wheels();break;
   case 'stampede':each(2,i=>sweep(6,i,1+i*43,i?-d:d,361,32,47));break;
   case 'crater':rock(0,1,x,53);surge(1,44,x);break;
   case 'hailfire':each(3,i=>each(4,j=>add(0,i,1+19*i,37,18+j*244+i*54-d*160,-24,18+j*244+i*54,411,20)));break;
   case 'jaws':each(5,i=>both(j=>fang(i===4?1:0,1+i*11,480+j*(392-i*92),i===4?94:182)));break;
   case 'needles':each(2,i=>each(6,j=>add(3,i,1+i*30,38,55+166*j+(i?-203:203),10,55+j*166+60*i,422,17)));break;
   case 'mirror':each(2,i=>both(j=>sweep(5,i,1+i*31,j,i?352:225,22)));break;
   case 'iris':case 'vortex':each(3,i=>fan(type==='iris'?1:7,i,1+18*i,type==='iris'?x:480+210*(i-1),90+i*20,7,18));break;
   case 'pendulum':each(2,i=>sweep(7,i,1+56*i,i?-d:d,198,38,56,-155));break;
   case 'petals':blades(1,110);break;
   case 'binary':both(j=>add(1,0,1,44,x+j*344,10,x-j*52,406,43));orb(7,0,39,x,352,84);break;
   case 'dawn':each(2,i=>each(5,j=>add(1,i,1+36*i,55,i?895:65,346,i?20:940,374-82*j,18)));break;
   case 'waning':lanes.forEach((v,i)=>orb(7,0,1+i*6,v,361,65,24));break;
   case 'thunder':each(8,i=>bolt(i>>2,1+i*9,480+d*(i-3.5)*102));break;
   case 'knell':each(3,i=>surge(i,1+26*i,from,7));break;
   case 'midnight':each(4,i=>add(5,0,1+i*6,32,150+220*i,-78,150+220*i,403,42));break;
   case 'gate':each(4,i=>both(j=>bolt(0,1+i*14,480+j*(392-i*108))));break;
   case 'crossbolt':both(j=>each(3,i=>add(3,0,1+i*6,46,480+j*441,156+76*i,480-j*441,401+i*18,21)));break;
   case 'abyssBell':add(7,0,1,36,x,40,x,367,62);surge(1,39,x);break;
   case 'requiem':each(2,i=>each(4,j=>bolt(i,1+i*36,100+i*106+j*215)));break;
   case 'singularity':orb(7,0,1,480,270,96,148);break;
   case 'sever':orb(5,0,1,480,270,780,3);break;
   case 'permafrost':each(5,i=>{
    const at=128+i*176,t=1+Math.abs(i-2)*9;
    add(1,0,t,28,at,440,at,164,32);
    add(1,0,t+28,32,at,164,at,421,32)
   });break;
   case 'solar':each(3,i=>both(j=>sweep(3,i,1+i*30,j,[122,212,362][i],22,39)));break;
   case 'sigils':each(3,i=>both(j=>orb(7,i,1+i*31,480+j*(360-125*i),345,66,19)));break;
   case 'plasma':each(3,i=>each(4,j=>bolt(i,1+i*35,96+220*j+(i%2)*110)));break;
   case 'wildfire':both(j=>add(6,0,1,56,480+j*420,356,480,356,37));surge(1,57,480);break;
   case 'trinity':surge(0,1,from);blades(22,120,1);each(3,i=>bolt(2,73,205+i*275));break;
   case 'ragnarok':lanes.forEach(v=>{bolt(0,1,v);rock(1,14,v,37,d*110)});break;
   case 'coronation':wheels();fan(1,1,37,480,62,9,19);bolt(2,74,480);break;
   case 'sixWings':each(3,i=>both(j=>sweep(i?5:3,i,1+i*27,j,[160,235,361][i],21,44)));break;
   case 'eventide':both(j=>rock(0,1,480+j*216,66,-j*144));bolt(1,45,480);break;
   case 'crucible':fan(0,0,1,from,116,9,21);surge(1,45,from,7);break
  }
  a.shots=shots;a.len=Math.max(...shots.map(v=>v.end));a.last=Math.max(...shots.map(v=>v.wave));
  a.points=a.age?barragePath(a,a.age):[]
 }
 function ward(s,a,p){
  const alive=s.players.filter(v=>!v.down&&!v.dead&&!v.disconnected);
  if(a.zone==='stack'){
   const inside=v=>Math.hypot(v.x-a.x,v.y-388)<95;
   return inside(p)&&alive.filter(inside).length>=Math.min(2,alive.length)
  }
  return alive.length===1?Math.abs(p.x-a.x)>75:!alive.some(v=>v!==p&&Math.abs(v.x-p.x)<124)
 }
 // Compare outward input to each fighter's achievable ground speed. Displace
 // after the engine step so normal acceleration, recovery and hit-stop still apply.
 function gravityWell(p,input,a,id=p.id){
  if(p.dead||p.down||p.inv||p.dodge||a.hit.includes(id+(p.secondary?':B':'')+'#0'))return;
  const dx=480-p.x,dir=Math.sign(dx);
  const force=p.f.speed*(p.phase==='anchor'?.75:1);
  const ramp=Math.min(1,a.age/18,(a.len-a.age+1)/10);
  const outward=Math.max(0,-dir*input.x);
  const pull=force*(.94+Math.min(.65,3.3*(1-outward)))*ramp;
  // Catch a sprint at the outer rim during the tell and release, before it carries a runner off the ledge.
  const rim=p.ground?force*Math.min(1.2,Math.max(0,(Math.abs(dx)-258)/50)):0;
  p.x+=dir*Math.min(Math.abs(dx),Math.max(rim,pull));
  if(a.age&&!p.ground&&!p.ledge&&Math.abs(dx)<250){
   p.y+=Math.max(-4,Math.min(4,(297-p.y)*.045))*ramp
  }
 }
 function raidHealth(count,hard,form=0){
  return Math.round(raidBosses[form].hp*(1+.65*(count-1))*(hard?1.7:1))
 }
 function planRaid(s,b,target){
  const def=raidBosses[s.form],gap=Math.abs(target.x-b.x);
  const team=s.players.filter(p=>!p.down&&!p.dead);
  const spread=Math.max(...team.map(p=>p.x))-Math.min(...team.map(p=>p.x));
  const near=gap<176,packed=team.length>1&&spread<180;
  const weights=[
   [near?6:1,near?1:5,packed?4:2,near?2:4,4],
   [spread>220?6:2,packed?6:2,near?1:4,near?5:2,4],
   [near?2:5,packed?5:2,spread>220?6:2,near?2:4,5],
   [near?1:4,near?4:2,3,near?5:1,4]
  ][s.form];
  // Weighted shuffle bag. Keep a cooldown across bag boundaries and guarantee
  // the signature cast as each HP threshold is crossed.
  const recent=b.recent??=[],used=b.used??=[],last=def.moves.length-1;
  function weight(key,i){
   if(recent.includes(key)||used.includes(key)||i===last||i===4&&b.phase===1)return 0;
   if(key==='sever'&&b.phase===1||key==='singularity'&&b.serial<2)return 0;
   if(i<5)return weights[i];
   if(key==='chain'||key==='furnace')return packed?8:2;
   if(key==='veil'||key==='lastLight')return spread>220?8:3;
   return s.summit&&i>=10?6:3
  }
  let choices=def.moves.map(weight);
  if(!choices.some(Boolean)){used.length=0;choices=def.moves.map(weight)}
  s.raidSeed=(Math.imul(s.raidSeed??37,1664525)+1013904223)>>>0;
  let roll=s.raidSeed/4294967296*choices.reduce((a,v)=>a+v,0);
  let index=choices.findIndex(w=>(roll-=w)<0);
  if(b.phase===3&&!b.finaleUsed)index=last;
  else if(s.summit&&b.phase>=2&&!b.verdict)index=def.moves.indexOf('sever');
  else if(s.summit&&b.serial>=2&&!b.well)index=def.moves.indexOf('singularity');
  else if(b.phase>1&&!b.ultimate)index=4;
  else if(s.summit&&!b.serial)index=def.moves.indexOf('trinity');
  if(index===4)b.ultimate=true;
  if(index===last)b.finaleUsed=true;
  const type=def.moves[index],pattern=raidPatterns[type];
  if(type==='singularity')b.well=true;
  if(type==='sever')b.verdict=true;
  const wind=pattern?.start??raidArts[type][2],len=raidArts[type]?.[3];
  used.push(type);recent.push(type);if(recent.length>4)recent.shift();
  const clamp=x=>Math.max(128,Math.min(832,x));
  const from=b.x,dir=target.x>=from?1:-1;
  const x=clamp(target.x+(type==='charge'?dir*145:0));
  let lanes=[x];
  if(type==='shower'||type==='storm'){
   for(const p of team)if(lanes.every(v=>Math.abs(v-clamp(p.x))>115))lanes.push(clamp(p.x));
   for(const d of [-155,155,-310,310])if(lanes.length<2+b.phase&&x+d>=100&&x+d<=860&&lanes.every(v=>Math.abs(v-x-d)>115))lanes.push(x+d)
  }
  if(type==='caldera'||type==='rifts')lanes=[0,-1,1,-2,2,-3,3].map(i=>x+i*172).filter(v=>v>=80&&v<=880);
  if(type==='zenith'){
   const safe=1+s.raidSeed%4;
   lanes=Array.from({length:6},(_,i)=>165+126*i).filter((_,i)=>i!==safe)
  }
  if(pattern){
   const zone=['chain','furnace'].includes(type)?'spread':['veil','lastLight'].includes(type)?'stack':null;
   const refuge=index===last?300+90*(s.raidSeed%5):0;
   const t=wind-(s.hard?6:0)-2*(b.phase-1);
   if(zone==='spread')lanes=team.map(p=>p.x);
   if(type==='waning'||type==='ragnarok'){
    for(const p of team)if(lanes.every(v=>Math.abs(v-clamp(p.x))>140))lanes.push(clamp(p.x))
   }
   b.serial++;b.face=dir;
   b.attack={type,pattern:true,dir,raidForm:s.form,startY:b.y,t,total:t,age:0,x:zone==='stack'?Math.min(652,Math.max(308,x)):x,
    from,refuge,zone,lanes,target:target.id,hit:[]};
   hydrateRaid(b.attack);return
  }
  const t=wind-(s.hard?7:0)-3*(b.phase-1);
  b.serial++;b.face=dir;b.attack={type,t,total:t,len,age:0,from,raidForm:s.form,startY:b.y,x,hit:[],points:[],lanes,target:target.id}
 }
 // Sample the same root for contact, rendering and telegraphed trajectories.
 // Telegraph coordinates remain locked on the chosen target throughout the cast.
 function raidTravel(form,b,a,sub=0){
  const {type,from,x,len}=a,d=b.face;
  const ease=v=>(v=Math.min(1,Math.max(0,v)),v*v*(3-2*v));
  const age=a.age?Math.min(len,a.age+sub):0;
  const q=age/len,w=ease(1-Math.max(0,a.t-sub)/a.total);
  const base=(a.startY??388)+(388-(a.startY??388))*w;
  if(type==='charge')return {x:from+(x-from)*q-d*28*w*(1-ease(age/6)),y:base};
  if(type==='vault'||type==='descent'){
   const v=Math.min(1,age/(type==='vault'?34:32));
   return {x:from+(x-from)*ease(v)-d*26*w*(1-ease(v*3)),y:base-118*Math.sin(Math.PI*v)}
  }
  const thrust=ease(age/Math.min(12,len*.28)),end=ease((q-.62)/.38);
  const hold=w*(1-thrust),strike=thrust-end;
  const swing=Math.sin(q*Math.PI*2)*Math.sin(q*Math.PI);
  const high=type==='shower'||type==='storm'||type==='plasma'||type==='zenith';
  let shift=-28*hold+38*strike+15*swing,alt=0;
  if(form===1){shift=-47*hold+52*strike+46*swing;alt=42*hold+18*strike+16*Math.abs(swing)}
  if(form===2){shift=-36*hold+43*strike+18*swing;alt=26*hold+10*strike}
  if(form===3){shift=-32*hold+46*strike+25*swing;alt=14*hold+9*strike}
  if(high)alt+=12*hold;
  if(type==='gaze')shift=-32*hold;
  if(type==='cleave')shift=-34*hold+42*strike;
  if(type==='singularity'){
   const edge=from>480?724:236;
   shift=(edge-from)*d*w*(1-end);alt=28*w*(1-end)
  }
  if(type==='sever'){shift=-52*hold;alt=22*hold}
  return {x:Math.max(108,Math.min(852,from+d*shift)),y:base-alt}
 }
 // Both hands, the blade and the danger trail use this single arc.
 function raidAxe(age){
  const v=Math.min(1,age/21),q=v*v*(3-2*v);
  return {grip:12+51*q,y:-169+93*q,angle:1.72-2.07*q}
 }
 function raidPath(b,a){
  const {from,x,age,len,lanes,type}=a,d=b.face,u=age/len,pi=Math.PI;
  const both=fn=>[-1,1].map(fn);
  const wave=(origin,v)=>both(k=>[origin+k*(35+v*810),372,24]);
  switch(type){
   case 'cleave':{
    if(a.raidForm===0){
     const {grip,y,angle}=raidAxe(age);
     return [31,74,108,135].map(r=>[b.x+d*(grip+r*Math.cos(angle)),b.y+y-r*Math.sin(angle),31])
    }
    const theta=-1.74+2.04*Math.min(1,u*1.23);
    return [52,99,146,183].map(r=>[from+d*r*Math.cos(theta),319+r*Math.sin(theta),31])
   }
   case 'charge':
    if(a.raidForm==null)b.x=from+(x-from)*u;return [[b.x+d*46,337,45],[b.x,352,39]];
   case 'quake':return wave(from,u);
   case 'vault':case 'descent':{
    const v=Math.min(1,age/(type==='vault'?34:32));
    if(a.raidForm==null){b.x=from+(x-from)*v*v*(3-2*v);b.y=388-118*Math.sin(pi*v)}
    return v<.82?[]:age<=37?[[b.x,b.y-15,78]]:type==='vault'?[]:wave(x,(age-37)/(len-37))
   }
   case 'caldera':case 'rifts':
    return lanes.flatMap((lane,i)=>{
     const v=(age-i*5)/30;
     return v>0&&v<1?[[lane,400-(type==='caldera'?198:126)*Math.sin(v*pi),36]]:[]
    });
   case 'shower':case 'storm':case 'zenith':
    return lanes.flatMap((lane,i)=>{
     const v=(age-i*(type==='zenith'?0:5))/(type==='zenith'?58:32);
     return v>0&&v<=1?[[lane,30+390*v*v,type==='zenith'?55:32]]:[]
    });
   case 'scissor':return both(k=>[x+k*(362-488*u),356-63*(1-u),32]);
   case 'comet':return [[from+d*(60+675*Math.sin(u*pi)),360-118*u*u,31]];
   case 'halo':return both(k=>[x+k*(135+42*Math.cos(u*pi*2)),313+58*Math.sin(u*pi*3),34]);
   case 'gaze':{
    const eye=from+d*16;
    return Array.from({length:10},(_,i)=>[eye+(x-eye)*i/9,112+264*i/9,30])
   }
   case 'toll':return both(k=>[from+k*(882-705*u),345,63])
  }
 }
 function nextRaid(s){
  s.clearedHp=(s.clearedHp||0)+s.boss.maxHp;
  const party=s.players;
  s.players=[];s.form++;
  for(const [i,old] of party.entries()){
   const book=s.pairs[old.id].bossBook;
   const p=join(s,old,i);
   if(book){
    book.parries+=old.stats.parries;
    book.combo=Math.max(book.combo,old.stats.maxCombo);
    book.last=null;book.usedStock||=old.lives<3;
    s.pairs[p.id].bossBook=book
   }
   if(old.disconnected){p.disconnected=true;p.down=true}
  }
  spawn(s)
 }
 function spawn(s){
  const i=s.players[0].fighter,f=foes[i],raidMode=s.kind==='raid',stock=!raidMode&&!s.chapter;
  const final=lastEnemy(i),loom=!!final.vow&&!stock&&!raidMode;
  const boss=raidBosses[s.form];
  const [name,style,base,r]=raidMode?[boss.name,boss.style,0,boss.r]:stock?[f[1],f[3],0,48]:final.forms[s.form];
  const hp=raidMode?raidHealth(s.players.length,s.hard,s.form):Math.round(base*(s.beginner ? 0.35 : s.easy ? 0.6 : s.hard ? 4.5 : 1));
  s.boss={loom,name:raidMode||stock?name:final.name+' / '+name,style,stock,hp,maxHp:hp,r,x:s.kind==='raid'?728:670,y:388,face:-1,lives:s.beginner?1:s.easy?2:s.hard?5:3,damage:0,phase:1,cd:42,stagger:0,poise:0,limit:raidMode?85+38*s.players.length:s.easy?64:96,attack:null,serial:0,flash:0,variant:i};
  if(s.easy&&stock)s.boss.maxLives=s.boss.lives;
  for(const p of s.players){
   // Remember scoring conditions before clearing damage and replenishing stocks.
   if(s.easy&&s.form){
    if(p.lives<3)s.usedStock=true;
    if(p.damage>0)s.wounded=true;
    p.lives=3;p.damage=0
   }
   const m=s.pairs[p.id];m.bolts=[];m.traps=[];m.freeze=0;
   const q=m.players[1];q.f={...q.f,size:r/33,weight:stock?1.13:2};
   if(!raidMode&&s.form&&m.bossBook){const r=m.bossBook;r.combo=Math.max(r.combo,p.stats.maxCombo);r.parries+=p.stats.parries;r.last=null}
   if(!raidMode&&s.form){const fresh=E.newMatch(m.s).players[0];Object.assign(p,fresh,{lives:p.lives,damage:p.damage,x:290,y:388,inv:55});m.players[1]=Object.assign(E.newMatch(m.s).players[1],{f:q.f,inv:0,x:s.kind==='raid'?728:670,y:388})}
  }
  if(raidMode){
   s.intro=s.form?132:96;s.event=name;s.freeze=0;
   s.remaining=60*(s.hard?240:180);
   return
  }
  s.intro=s.form?45:84;s.event=loom?(s.form?name:'赤い糸をジャストガードで断て'):name;s.freeze=0
 }
 // Combat flags are independent of the save key. Boolean callers retain
 // their original presets, including raid rooms using the wire hard flag.
 function storyRules(difficulty){
  return {difficulty,beginner:difficulty==='easy',easy:difficulty==='easy'||difficulty==='normal',
   hard:difficulty===true||difficulty==='abyss'}
 }
 function make(fighters,kind='story',chapter=0,difficulty=false){
  const rules=kind==='story'?storyRules(difficulty):{easy:false,hard:difficulty===true||difficulty==='hard'};
  const {hard}=rules;
  const s={kind,chapter,...rules,form:0,players:[],pairs:{},frame:0,remaining:60*(hard?540:360),status:'running',freeze:0};
  fighters.slice(0,4).forEach((v,i)=>join(s,v,i));spawn(s);return s
 }
 // Story routes stay fixed through retries. Boss chapters retain their save and award IDs.
 function route(hero,available=names.slice(0,36).map((_,i)=>i),random=Math.random){
  function sample(source,count){
   const pool=[...new Set(source)],result=[];
   while(result.length<count&&pool.length)result.push(pool.splice(Math.floor(random()*pool.length),1)[0]);
   return result
  }
  const regular=available.filter(id=>validFighter(id)&&id!==hero&&(id<36||id>41));
  const ids=sample(regular,5);
  if(ids.length<5)throw Error('Not enough story rivals');
  // Keep single-body silhouettes for all six small rivals and the giant.
  const single=id=>![6,11,18].includes(id);
  for(const slot of [2,4]){
   if(single(ids[slot]))continue;
   const swap=ids.findIndex((id,i)=>i!==2&&i!==4&&single(id));
   if(swap>=0)[ids[swap],ids[slot]]=[ids[slot],ids[swap]]
  }
  // Standard or compact fields, reserving the extra-large causeway for six simultaneous enemies.
  const stages=sample([0,2,3,5],4);
  stages.splice(2,0,4);
  const road=ids.map((id,i)=>({type:'duel',id,name:names[id],stage:stages[i],level:i<3?1:2}));
  const others=(omit,count)=>sample(regular.filter(i=>!omit.includes(i)),count);
  Object.assign(road[2],{type:'horde',name:names[ids[2]]+'軍団'});
  const [partner,second]=others([ids[3],ids[4]],2);
  Object.assign(road[3],{type:'pair',allies:[partner],second,name:names[ids[3]]+'＆'+names[second]});
  Object.assign(road[4],{type:'giant',allies:others([ids[4]],2),name:'ジャイアント'+names[ids[4]]});
  road.splice(3,0,{type:'gate',name:'門衛騎士オルド'});
  road.push({type:'rival',name:foes[hero][1]},{type:'king',name:lastEnemy(hero).name});
  return road
 }
 function squad(player,node,rules,lives){
  const {easy,hard,beginner}=rules;
  const horde=node.type==='horde',pair=node.type==='pair';
  const seat=(type,team)=>({type,bot:true,team,label:names[type],level:team===0?2:easy?1:hard?4:node.level});
  const seats=[{...seat(player.fighter,0),bot:false},seat(node.id,1)];
  if(horde)for(let i=0;i<5;i++)seats.push(seat(node.id,1));
  else{
   seats.push(seat(node.allies[0],0));
   seats.push(pair?seat(node.second,1):seat(node.allies[1],0))
  }
  const formation=horde?[.5,.07,.93,.21,.79,.33,.67]:pair?[.17,.83,.35,.65]:[.25,.78,.1,.4];
  const m=E.newMatch({arena:true,mode:'story',stage:node.stage,formation,stocks:1,seats,seconds:300,party:'team',friendly:false,seed:123+node.id});
  m.seat=0;m.horde=horde;m.reserves=horde?14:0;
  const hero=m.players[0];
  Object.assign(hero,{id:player.id,fighter:player.fighter,label:player.label,lives});
  for(const p of m.players){
   p.tint=p.team?'#ff8994':p.i?'#83dfff':'#aaffeb';
   if(easy&&p.team===1)p.f={...p.f,power:p.f.power*(beginner?.5:.8)};
   if(p.team===1&&!pair){
    p.f=horde?{...p.f,size:.60,weight:.28,speed:p.f.speed*(hard?.83:.68),acc:p.f.acc*.8,power:p.f.power*(hard?.5:.4),reach:p.f.reach*.78}:
      {...p.f,size:2.1,weight:2.15,power:p.f.power*1.25,reach:p.f.reach*1.38};
    p.storyBody=p.f
   }
  }
  const count=horde?20:pair?2:1;
  return {encounter:node.type,kind:'story',chapter:0,form:0,...rules,players:[hero],pairs:{[player.id]:m},duel:m,
   frame:0,intro:0,event:'',remaining:m.left,status:'running',level:easy?1:hard?4:node.level,
   boss:{name:node.name,stock:true,lives:count,maxLives:count,damage:0}}
 }
 function battle(player,node,difficulty,lives=3){
  const rules=storyRules(difficulty),{easy,hard,beginner}=rules;
  if(easy)lives=3;
  if(['horde','pair','giant'].includes(node.type))return squad(player,node,rules,lives);
  const s=make([player],'story',node.type==='king'?1:0,difficulty);
  s.encounter=node.type;
  if(node.type==='duel'){
   const m=E.newMatch({arena:true,mode:'vs',stage:node.stage,stocks:3,p1:player.fighter,p2:node.id,seed:113+node.id*31+node.stage});
   const [p,q]=m.players;
   Object.assign(p,{id:player.id,fighter:player.fighter,label:player.label});
   q.lives=1;
   if(easy)q.f={...q.f,power:q.f.power*(beginner?.5:.8),weight:q.f.weight*(beginner?.75:1)};
   s.players=[p];s.pairs[player.id]=m;s.duel=m;s.level=easy?1:hard?4:node.level;
   s.intro=0;s.event='';s.remaining=m.left;
   s.boss={name:node.name,stock:true,lives:q.lives,damage:0,maxLives:q.lives}
  }else if(node.type==='gate'){
   Object.assign(s.boss,{name:node.name,style:'knight',variant:7,cd:28,r:55});
   s.pairs[player.id].players[1].f.size=55/33;
   s.event=node.name
  }
  s.players[0].lives=Math.max(1,Math.min(3,lives));
  if(node.type==='king')s.startingLives=s.players[0].lives;
  return s
 }
 // Store only completed phases. Rebuild transient physics and attacks on every retry.
 function retryKing(player,node,difficulty,save){
  if(node.type!=='king'||![1,2].includes(save?.form))throw Error('Invalid royal checkpoint');
  // Resume the saved phase with a full stock, keeping completed-phase stats.
  const s=battle(player,node,difficulty);
  s.form=save.form;
  spawn(s);
  s.frame=save.frame;
  s.remaining=Math.max(120*60,save.remaining);
  s.extraTime=s.remaining-save.remaining+save.extraTime;
  s.wounded=save.wounded;s.usedStock=save.usedStock;
  s.records={...save.records};
  s.pairs[player.id].bossBook={...save.book};
  s.royalSave=save;
  return s
 }
 // Shared action data. Active frames are relative to release, in 60 Hz ticks.
 // Each path is sampled for both the telegraph and the actual collision tests.
 const loomArts=[
  ['thread','stitch','shears','stitch'],
  ['plume','glide','shuttle','glide'],
  ['eclipse','spindle','hourglass','spindle']
 ];
 const arts={
  thread:['緋糸の一針',37,39,12,7,-.42,'needle'],
  stitch:['返し縫い',43,48,13,7,-1.18,'needle'],
  shears:['断ち鋏',47,36,16,8,-.92,'thread'],
  plume:['風切羽',45,48,12,7,-.78,'feather'],
  glide:['白鶴渡り',40,43,14,8,-.54,'feather'],
  shuttle:['月の梭',44,58,13,7,-1.19,'thread'],
  eclipse:['日蝕環',49,68,15,8,-.79,'sun'],
  spindle:['星紡ぎ',47,54,14,8,-1.17,'sun'],
  hourglass:['始まりの朝',61,62,18,10,-.92,'sun'],
  lance:['王の一閃',34,19,12,7,-.34,'blade'],
  rise:['天翔剣',32,24,14,8,-1.43,'blade'],
  returnBlade:['月輪返し',41,58,11,6,-.69,'ring'],
  verdict:['断罪の剣雨',50,44,16,9,-.94,'sword'],
  claw:['三連牙',35,33,6,4,-.72,'claw'],
  howl:['獅子の咆哮',46,32,13,10,-.38,'ring'],
  ember:['三首の炎',41,47,11,7,-.57,'flame'],
  bound:['流星跳び',43,48,15,9,-.81,'claw'],
  palm:['深淵の掌',45,25,19,10,-.46,'palm'],
  thorn:['荊の王座',52,41,15,8,-1.31,'thorn'],
  orbit:['蝕の衛星',47,70,12,7,-.83,'star'],
  void:['虚空崩壊',54,47,18,10,-1.06,'void']
 };
 const techniques=Object.fromEntries(Object.entries(arts).map(([key,[name,start,len,damage,power,angle,fx]])=>
  [key,{name,start,len,damage,power,angle,fx}]));
 function royalPath(a,d,t){
  if(a.shots)return barragePath(a,t);
  const u=t/a.len,x=a.from,at=a.x,sin=Math.sin,pi=Math.PI;
  const front=(offset,h,r)=>[x+d*offset,388-h,r];
  switch(a.type){
   // The target is recorded at the tell. Evading never moves the hazard.
   case 'thread':return [front(28+553*u,43+16*sin(pi*u),18)];
   case 'stitch':return [-1,0,1].flatMap((k,i)=>{
    const v=(t-10*i)/28;
    return v>=0&&v<=1?[[at+k*124,405-133*sin(pi*v),20]]:[]
   });
   case 'shears':return [-1,1].map(k=>[at+k*218*(1-u),352-96*(1-u)**2,26]);
   case 'plume':return [-2,-1,0,1,2].map(k=>[at+k*115+84*(1-u),44+347*u*u,17]);
   case 'glide':return [[x+(at-x)*u,342-78*sin(pi*u),40]];
   case 'shuttle':return [front(30+490*sin(pi*u),43+94*sin(pi*u)**2,25)];
   case 'eclipse':return [0,pi].map(phi=>[at+168*Math.cos(t/34*pi+phi),277+81*sin(t/34*pi+phi),27]);
   case 'spindle':return [-1,1].map(k=>[at+k*(32+u*325),347-53*Math.abs(sin(3*pi*u)),23]);
   case 'hourglass':return u<.69?[-1,1].map(k=>[at+k*(154-215*u),120+323*u,22]):
    [[at,348,46+(u-.69)*156]];
   case 'lance':return t>12?[]:[38,81,124,167,210].filter(n=>n<=40+t*31).map(n=>front(n,47,23));
   case 'rise':return [42,88,132].map(n=>front(23+n*Math.cos(u*1.96),24+n*sin(u*1.96),26));
   case 'returnBlade':return [front(38+435*sin(u*pi),39+65*u,28)];
   case 'verdict':return [-1,0,1].map((k,i)=>[at+k*114,-34+(t-i*6)*14,23]).filter(p=>p[1]<403);
   case 'claw':return t%11>7?[]:[front(36+13*(t%11),32+Math.floor(t/11)*17,34)];
   case 'howl':return [-1,1].map(k=>front(k*(22+u*320),63+u*26,42));
   case 'ember':return [-1,0,1].map(k=>front(55+u*555,73+k*(32+u*84)+22*sin(u*pi),19));
   case 'bound':return [[x+(at-x)*u,351-110*Math.abs(sin(2*pi*u)),38]];
   case 'palm':return t>18?[]:[0,1,2].map(i=>front(70+116*sin(t*pi/36),37+47*i,35));
   case 'thorn':return [-2,-1,0,1,2].flatMap(k=>{
    const v=(t-7*Math.abs(k))/24;
    return v>0&&v<1?[[at+k*105,389-125*sin(v*pi),25]]:[]
   });
   case 'orbit':return [0,pi].map(phi=>front(210*Math.cos(u*2*pi+phi),94+70*sin(u*2*pi+phi),29));
   case 'void':return u<.78?[-1,1].map(k=>[at+k*235*(1-u/.78),355-110*(1-u/.78),24]):[[at,344,67]];
   default:return []
  }
 }
 // The order here is the stable repertoire index for the 50 story routes.
 // Wind-up, damage per wave, launch, angle, role and any final-wave bonus.
 const volleys=[
  ['天墜・赤き月','着弾円の外へ',80,19,13,-1.04,'launch'],
  ['流星群・七つ火','隕石の間へ',60,7,5,-.85,'multi'],
  ['双星の葬列','左右を避けてから移動',67,12,7,-.8,'crush'],
  ['砕星の余震','着弾後に跳べ',71,8,6,-.85,'multi',11],
  ['天槍の回廊','中段の隙間へ跳べ',65,6,5,-.48,'multi'],
  ['挟撃・白銀の翼','地上で待ち、下段を跳べ',68,9,7,-.45,'multi'],
  ['斜陽の雨','斜線の間へ',62,10,7,-.75,'crush'],
  ['王旗の一穿','低い槍を跳べ',66,16,15,-.34,'launch'],
  ['城塞砲・黒鉄','砲口を見て跳べ',74,18,15,-.37,'launch'],
  ['舷側三連砲','下段・上段・下段',57,6,4,-.42,'multi',11],
  ['跳弾・海蛇','弧の下をくぐれ',63,14,8,-.72,'crush'],
  ['迫撃・火薬庫','赤い着弾円から離れろ',68,11,7,-1.1,'crush'],
  ['断頭輪・往還','戻る刃も跳べ',58,8,6,-.66,'multi',10],
  ['連鋸・地走り','二枚の間へ降りろ',64,10,6,-.42,'crush'],
  ['狼牙の断層','牙の列を跳び越せ',59,7,6,-1.16,'multi',10],
  ['獣王の墓標','中央の大牙を避けろ',71,17,14,-1.47,'launch'],
  ['夜鐘・四重奏','刻印を離れろ',64,4,3,-1.16,'multi',12],
  ['黒蝕の坩堝','中央へ逃げ込め',69,12,6,-.7,'crush'],
  ['終焉の双輪','中央を離れろ',70,16,13,-1.26,'launch'],
  ['虚空の脈動','三つの印の外へ',58,5,4,-.8,'multi',11],
  ['緋剣・縫い止め','三連の突きを跳べ',55,4,3,-.4,'multi',12],
  ['鏡剣の天蓋','剣の落ちない列へ',67,13,8,-.95,'crush'],
  ['氷晶・扇舞','扇の隙間を抜けろ',61,9,6,-.64,'multi'],
  ['白夜の彗星','斜めの軌道から離れろ',73,18,14,-.63,'launch'],
  ['終幕・天蓋崩落','光の柱へ',94,20,13,-1.14,'launch'],
  ['終幕・千槍葬','光の帯へ跳べ',89,17,12,-.57,'launch'],
  ['終幕・蝕の大聖堂','光の柱へ',98,15,9,-1.13,'crush']
 ].map(([name,hint,start,damage,power,angle,role,finish])=>({name,hint,start,damage,power,angle,role,finish}));
 const rivals=[
  [4,20,7],[0,11,3],[8,15,13],[21,22,23],[13,5,18],
  [18,16,2],[14,15,20],[3,17,0],[6,20,21],[7,4,22],
  [1,19,3],[5,21,12],[16,8,14],[19,16,18],[20,13,15],
  [9,10,8],[12,0,15],[17,8,16],[20,5,19],[3,13,7],
  [23,18,12],[11,8,0],[15,14,7],[21,4,20],[22,2,15],
  [20,12,5],[16,4,6],[14,13,9],[2,15,22],[19,10,1],
  [13,14,15],[12,6,23],[14,20,10],[10,12,9],[8,14,7],
  [0,3,11],[5,21,7],[9,13,20],[18,2,16],[12,20,21],
  [6,4,22],[16,10,17],[7,5,8],[11,9,13],[21,23,19],
  [19,6,16],[4,22,2],[15,2,10],[22,7,5],[1,0,23],[5,11,20],[17,10,6]
 ];
 const crowns=[
  [[4,8,21,7],[14,3,10,15],[0,18,5,11]],
  [[20,6,12,13],[22,9,1,23],[16,17,19,2]]
 ];
 function repertoire(b,form){
  return b.stock?rivals[b.variant]:crowns[+b.loom]?.[form]
 }
 // Lock aim when the tell starts. The renderer, impact sounds and collision
 // sampler all refer to this one finite set of shots, in simulation ticks.
 function barrage(id,x,d,from,cast,t){
  const shots=[];
  function add(kind,wave,delay,span,sx,sy,ex,ey,r,arc=0,bounces=0){
   shots.push({kind,wave,start:1+delay,end:delay+span,sx,sy,ex,ey,r,arc,bounces})
  }
  const times=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
  const across=(kind,wave,delay,span,dir,y,r,arc=0,bounces=0)=>
   add(kind,wave,delay,span,480-dir*406,y,480+dir*406,y,r,arc,bounces);
  const fall=(kind,wave,delay,at,r,dx=0,span=32)=>add(kind,wave,delay,span,at-dx,-r,at,376,r);
  const burst=(wave,delay,at,r,kind=9,span=10)=>add(kind,wave,delay,span,at,363,at,363,r);
  const rock=(wave,delay,at,r,dx,span)=>{
   fall(0,wave,delay,at,r,dx,span);burst(wave,delay+span,at,r*1.55)
  };
  const side=i=>i%2?-d:d;
  // The sanctuary never spawns off the stage or directly on the target.
  const safe=x<400||x>560?480:x<480?300:660;
  switch(id){
   case 0:rock(0,0,x,68,d*142,47);break;
   case 1:times(7,i=>rock(i%3,i%3*14,150+110*i,21,78*d,30));break;
   case 2:for(const k of [-1,1])rock(0,0,x+k*102,37,-k*125,38);rock(1,33,x,35,0,32);break;
   case 3:
    rock(0,0,x,42,0,34);
    for(const k of [-1,1])add(1,1,42,31,x,364,x+k*520,364,24);
    break;
   case 4:times(3,i=>{for(const y of [96,148,201,378])across(3,i,i*8,39,d,y,13)});break;
   case 5:times(2,i=>{for(const k of [-1,1])for(const y of i?[353,198]:[151,225,279])across(3,i,i*35,48,k,y,15)});break;
   case 6:times(6,i=>fall(3,0,3*i,130+i*140,17,d*240,39));break;
   case 7:for(const y of [165,352])across(3,0,0,33,d,y,31);break;
   case 8:across(2,0,0,36,d,347,38);break;
   case 9:times(3,i=>across(2,i,i*31,44,d,i===1?235:359,i===2?28:20));break;
   case 10:across(2,0,0,86,d,364,27,139,3);break;
   case 11:times(3,i=>{
    const at=x+(i-1)*148;
    add(2,i,i*18,44,480-side(i)*400,304,at,366,21,218);
    burst(i,i*18+44,at,54)
   });break;
   case 12:times(2,i=>across(6,i,i*48,48,side(i),355,31));break;
   case 13:times(2,i=>across(6,i,i*38,57,d,357,29));break;
   case 14:times(9,i=>add(8,Math.floor(i/3),i*6,20,480+d*(i-4)*77,405,480+d*(i-4)*77,405,25,101,1));break;
   case 15:for(const k of [0,1,-1])add(8,0,0,26,x+k*76,406,x+k*76,406,k?32:51,k?87:185,1);break;
   case 16:times(4,i=>burst(i,i*15,x,46+i*9,7,9));break;
   case 17:for(const k of [-1,1])add(7,0,0,50,480+k*397,351,480+k*110,351,49);break;
   case 18:for(const k of [-1,1])add(7,0,0,44,x+k*212,129,x,354,38);burst(0,44,x,85,7,13);break;
   case 19:times(3,i=>burst(i,i*17,x+(i-1)*116,60,7,12));break;
   case 20:times(3,i=>across(5,i,i*11,40,d,357-(i%2)*19,19));break;
   case 21:times(6,i=>fall(5,0,4*Math.min(i,5-i),130+i*140,21));break;
   case 22:times(2,i=>times(5,j=>add(1,i,i*29,46,480-side(i)*405,348,480+side(i)*405,370-j*92,16)));break;
   case 23:add(1,0,0,42,x-d*346,8,x,361,47);burst(0,42,x,74,7);break;
   case 24:times(11,i=>{
    const at=30+i*90;
    if(Math.abs(at-safe)>90)rock(0,(i%3)*4,at,43,0,30)
   });break;
   case 25:times(2,i=>times(7,j=>{
    const y=[28,73,118,162,206,367,407][j];
    across(3,0,5*i,38,side(i),y,18)
   }));break;
   case 26:times(11,i=>{
    const at=30+i*90;
    if(Math.abs(at-safe)>90)times(5,j=>add(7,0,3*j+7,18,at,44+80*j,at,44+80*j,51))
   });break
  }
  const len=Math.max(...shots.map(s=>s.end)),last=Math.max(...shots.map(s=>s.wave));
  return {type:'volley'+id,volley:id,refuge:id>=24?safe:0,shots,cast,last,t,total:t,len,age:0,from,x,hit:[],points:[]}
 }
 function position(s,t){
  let f=Math.max(0,Math.min(1,(t-s.start)/(s.end-s.start)));
  if(s.kind===0||s.kind===5&&s.sy<0)f*=f;
  const arc=s.arc*(s.bounces?Math.abs(Math.sin(Math.PI*s.bounces*f)):4*f*(1-f));
  const r=s.sx===s.ex&&s.sy===s.ey?s.r*Math.min(1,.55+f*1.8):s.r;
  return [s.sx+(s.ex-s.sx)*f,s.sy+(s.ey-s.sy)*f-arc,r]
 }
 function barragePath(a,t){
  const points=[];
  for(let i=0;i<a.shots.length;i++){
   const s=a.shots[i];
   if(t>=s.start&&t<=s.end)points.push([...position(s,t),i])
  }
  return points
 }
 // The distant silhouette is cosmetic during entry and return. Only the
 // central portion of this once-per-battle attack reject hits.
 function distanceCast(a){
  if(!a?.refuge)return 0;
  return Math.max(0,Math.min(1,(20-a.t)/16,(a.len-a.age)/9))
 }
 function lift(a){
  if(!a?.height)return 388;
  const u=Math.min(1,(a.total-a.t)/30,(a.len-a.age)/16);
  return 388-u*u*(3-2*u)*(a.height+5*Math.sin(a.age*.14))
 }
 function prepare(s,b,target){
  const patterns={
   rush:['rush','pounce','slash','rush'],fire:['wave','fall','dive','wheel'],rain:['fall','wheel','rush','fall'],
   slam:['dive','wave','slash','pounce'],knight:['slash','lance','rise','returnBlade','dive','verdict','wheel','rush'],
   beast:['pounce','claw','howl','bound','ember','rush','dive','wave'],abyss:['fall','palm','thorn','orbit','dive','void','wheel','wave','pounce']
  };
  if(s.kind==='raid')return planRaid(s,b,target);
  const order=patterns[b.style];
  const serial=b.serial++,gap=Math.abs(target.x-b.x);
  const pool=s.encounter==='gate'?null:repertoire(b,s.form);
  const index=pool?Math.floor(serial/2):serial;
  if(pool&&serial%2){
   const far=!b.finaleUsed&&s.frame>=720&&serial>=3&&
    (b.stock?b.lives===1:s.form===2&&b.hp<=b.maxHp*.55);
   const id=far?(b.stock?24+b.variant%3:b.loom?26:24):pool[index%pool.length],move=volleys[id];
   if(far)b.finaleUsed=true;
   const x=Math.max(231,Math.min(729,target.x)),d=target.x>=b.x?1:-1;
   const lead=move.start+(s.beginner?54:s.easy?30:s.hard?-10:0)-3*(b.phase-1);
   const high=id<4||[6,11,14,15,16,18,19,21,23].includes(id);
   const cast=b.stock?(high?'fall':'wave'):b.loom?loomArts[s.form][index%3]:
    [['lance','rise'],['ember','howl'],['palm','void']][s.form][+high];
   b.face=d;b.attack=barrage(id,x,d,b.x,cast,lead);b.attack.target=target.id;
   if(!far){
    // Ranged and quick fighters glide up frequently, heavies only on
    // their last cast. Their actual hurtbox follows the same vertical path.
    const air=b.stock?(b.style==='slam'?index%3===2:index%3===1||b.style==='rain'&&index%3===0):
     index%2===0;
    if(air)b.attack.height=b.stock?76+b.variant%4*8:84+12*s.form
   }
   return
  }
  let type=b.loom?loomArts[s.form][(index+(b.variant-36))%loomArts[s.form].length]:order[(index+(b.stock?b.variant%order.length:0))%order.length];
  if(type==='slash'&&gap>185)type='rush';
  if(type==='rush'&&gap<98&&b.style!=='abyss')type=b.style==='beast'?'pounce':'slash';
  if(b.phase>=2&&type==='fall')type='torrent';
  if(b.phase===3&&type==='wave')type='wheel';
  const art=techniques[type];
  const t=(art?art.start-(s.hard?10:0):s.hard?31:47)-4*(b.phase-1)+(type==='torrent'?10:type==='pounce'?-5:0)+(s.beginner?54:s.easy?30:0),dir=target.x>=b.x?1:-1;
  const edge=231,clamp=x=>Math.max(edge,Math.min(960-edge,x));
  let x=clamp(target.x+(type==='rush'?dir*76:0));
  if(type==='glide')x=clamp(target.x+dir*105);
  if(type==='slash')x=b.x+dir*126;
  const len=art?.len??{rush:24,slash:19,wave:46,dive:35,fall:26,pounce:30,wheel:57,torrent:58}[type];
  const lanes=[x];
  if(type==='torrent'){
   for(const delta of [-148,148,-296,296]){
    const pos=x+delta;if(pos>=80&&pos<=880)lanes.push(pos)
   }
  }
  b.face=dir;b.attack={type,t,total:t,len,age:0,from:b.x,x,hit:[],points:[],lanes,target:target.id}
 }
 function motion(b,a){
  if(a.raidForm!=null)Object.assign(b,raidTravel(a.raidForm,b,a));
  if(a.shots){if(a.raidForm==null)b.y=lift(a);return barragePath(a,a.age)}
  if(raidArts[a.type])return raidPath(b,a);
  const u=a.age/a.len,d=b.face,from=a.from,ease=u*u*(3-2*u);
  if(techniques[a.type]){
   if(a.type==='glide'){b.x=from+(a.x-from)*u;b.y=388-78*Math.sin(Math.PI*u)}
   if(a.type==='bound'){b.x=from+(a.x-from)*u;b.y=388-110*Math.abs(Math.sin(2*Math.PI*u))}
   if(a.type==='claw'&&a.age%11===0)a.hit=[];
   return royalPath(a,d,a.age)
  }
  if(a.type==='rush'){
   b.x=from+(a.x-from)*ease;return [[b.x+d*19,348,46]]
  }
  if(a.type==='slash'){
   const t=-1.95+ease*2.34;
   return [56,98,131].map(r=>[from+d*r*Math.cos(t),332+r*Math.sin(t),29])
  }
  if(a.type==='wave')return [-1,1].map(k=>[from+k*780*u,369,26]);
  if(a.type==='wheel'){
   return [-1,1].map(k=>[from+k*796*u,352-94*Math.abs(Math.sin(u*3*Math.PI)),30])
  }
  if(a.type==='fall')return a.lanes.map(x=>[x,8+u*382,36]);
  if(a.type==='torrent')return a.lanes.flatMap((x,i)=>{
   const v=(a.age-i*8)/26;return v>=0&&v<=1?[[x,8+v*v*382,33]]:[]
  });
  if(a.type==='pounce'){
   b.x=from+(a.x-from)*ease;b.y=388-104*4*u*(1-u);
   return [[b.x+d*18,b.y-35,42]]
  }
  b.x=from+(a.x-from)*Math.min(1,ease*1.65);b.y=388-170*4*u*(1-u);
  return u<.73?[]:[[b.x,b.y-10,u>.93?78:44]]
 }
 // Rendering samples the real collision routine on copies, including aerial root motion.
 function sampleRoyal(b,a,age){
  const pose={x:a.from,y:388,face:b.face};
  const points=motion(pose,{...a,age});
  return {x:pose.x,y:pose.y,points}
 }
 // The tower scrolls in screen coordinates. Collisions, checkpoints and the
 // camera advance on the room clock, never on a client's render cadence.
 const towerCenters=[480,347,495,648,492,320,470,637,727,562,406,251,399,565,707,551,395,244,388,540,480];
 function towerPlatforms(t){
  const platforms=[];
  for(const [i,center] of towerCenters.entries()){
   const y=388+t.scroll-i*96,top=i===towerCenters.length-1;
   if(y<-40||y>540||!i&&t.tick>=138)continue;
   const w=!i?756:top?300:i%5===0?236:178;
   const dx=i%4===0&&i&&!top?Math.sin(.035*t.tick+i)*38:0;
   platforms.push({i,x:Math.round(center+dx-w/2),y,w,top})
  }
  return platforms
 }
 function towerSpawn(s,p){
  const floor=s.tower.platforms.filter(pl=>!pl.top&&(pl.i||s.tower.tick<75))
   .sort((a,b)=>Math.abs(a.y-330)-Math.abs(b.y-330))[0];
  Object.assign(p,{x:floor.x+floor.w/2,y:floor.y,vx:0,vy:0,ground:true,stepId:floor.i,
   dead:0,down:!!p.disconnected,inv:48,jumps:2,heldJump:false,grace:5,queued:0})
 }
 function collapse(s){
  const b=s.boss;
  b.attack=null;b.stagger=0;b.flash=0;b.effects=[];b.phase=3;
  s.tower={tick:0,scroll:0,summit:(towerCenters.length-1)*96-180};
  s.tower.platforms=towerPlatforms(s.tower);
  s.remaining=60*60;s.freeze=0;s.event='王骸 撃破';
  for(const p of s.players){
   const m=s.pairs[p.id];m.bolts=[];m.traps=[];m.particles=[];
   if(p.lives<=0)continue;
   Object.assign(p,{attack:null,stun:0,guard:false,hitFlash:0,twin:null,hold:null,ledge:null});
   if(p.dead||p.x<105||p.x>855||p.y>400)towerSpawn(s,p);
   else Object.assign(p,{y:Math.max(80,p.y),stepId:0,ground:p.y===388,vy:0,vx:0,jumps:2,queued:0,grace:5})
  }
 }
 function climb(s,inputs){
  const t=s.tower,old=t.platforms;
  t.tick++;s.frame++;
  if(--s.remaining<=0){s.status='lost';return s}
  if(t.tick>84)t.scroll=Math.min(t.summit,t.scroll+(s.hard?1.55:1.16));
  t.platforms=towerPlatforms(t);
  s.event=t.tick<48?'王骸 撃破':t.tick<190?'足場が崩れる！　左右移動 ＋ 2段ジャンプ':t.scroll>=t.summit?'頂上の鐘へ！':t.tick<360?'誰か1人が登頂すれば全員合流！':'';
  for(const p of s.players){
   if(p.down)continue;
   if(p.dead){
    if(!--p.dead)towerSpawn(s,p);
    continue
   }
   if(p.inv)p.inv--;
   const input=cleanInput(inputs[p.id]),jump=input.jump||input.y<-.6;
   if(jump&&!p.heldJump)p.queued=7;
   p.heldJump=jump;
   const floor=t.platforms.find(pl=>pl.i===p.stepId);
   if(p.ground&&floor){
    p.x+=floor.x-(old.find(pl=>pl.i===p.stepId)?.x??floor.x);
    p.y=floor.y;p.grace=5;p.jumps=2
   }else if(p.grace)p.grace--;
   const axis=Math.abs(input.x)>.12?input.x:0;
   p.vx+=(axis*6.6-p.vx)*.35;if(axis)p.face=Math.sign(axis);
   p.x=Math.max(55,Math.min(905,p.x+p.vx));
   if(!p.grace)p.jumps=Math.min(1,p.jumps);
   if(p.queued&&p.jumps){
    p.vy=-11.6;p.jumps--;p.queued=p.grace=0
   }else if(p.queued)p.queued--;
   const prev=p.y;
   p.vy=Math.min(15,p.vy+.53);p.y+=p.vy;
   if(p.y<53){p.y=53;p.vy=Math.max(0,p.vy)}
   p.ground=false;
   if(p.vy>=0){
    for(const pl of t.platforms){
     if(prev>pl.y+.5||p.y<pl.y||p.x<pl.x-6||p.x>pl.x+pl.w+6)continue;
     p.ground=true;p.stepId=pl.i;p.y=pl.y;p.vy=0;p.jumps=2;p.grace=5;
     if(pl.top){
      s.summit={winner:p.id};delete s.tower;
      nextRaid(s);s.intro=672;
      return s
     }
     break
    }
   }
   if(p.y>540){
    p.lives--;p.down=p.lives<=0;p.dead=p.down?0:42;
    p.damage=0
   }
  }
  if(s.players.every(p=>p.down))s.status='lost';
  return s
 }
 function advance(s,inputs={},botInput=E.cpu){
  if(s.status!=='running')return s;
  if(s.tower)return climb(s,inputs);
  if(s.duel){
   const m=s.duel,[p,q]=m.players;
   if(m.rule){
    const before=p.damage;
    E.step(m,[cleanInput(inputs[p.id])]);
    if(m.horde&&p.damage>before){
     const chained=m.frame-(m.lastWound??-999)<90;
     m.lastWound=m.frame;
     m.hordeRest=m.frame+(s.beginner?115:s.hard?25:50);
     if(chained){
      m.hordeRest+=s.hard?15:32;
      p.inv=Math.max(p.inv,s.hard?22:42)
     }
    }
    const enemies=m.players.filter(v=>v.team===1);
    for(const v of enemies)if(v.storyBody&&v.f!==v.storyBody){
     v.f=v.storyBody;
     if(m.horde)v.inv=Math.min(12,v.inv)
    }
    s.frame=m.frame;s.remaining=m.left;
    s.boss.lives=m.reserves+enemies.reduce((sum,v)=>sum+v.lives,0);
    s.boss.damage=q.damage;
    if(!p.lives)s.status='lost';
    else if(!s.boss.lives)s.status='won';
    else if(m.over)s.status='lost';
    return s
   }
   // Allow time to approach and recover between hits without interrupting offstage recovery.
   const rest=s.level===1&&q.ground&&!q.attack&&!q.hold&&q.heldBy==null&&
    (m.frame<(s.beginner?128:40)||q.stats.hits>0&&m.frame-q.lastHit<(s.beginner?165:60));
   E.step(m,[cleanInput(inputs[p.id]),rest?blank():botInput(m,q,p,s.level)]);
   s.frame=m.frame;s.remaining=m.left;s.boss.damage=q.damage;s.boss.lives=q.lives;
   if(m.over)s.status=m.winner===0?'won':'lost';
   return s
  }
  if(s.intro){s.intro--;if(!s.intro)s.event='';return s}
  if(s.freeze){s.freeze--;return s}
  if(--s.remaining<=0){s.status='lost';return s}
  s.frame++;
  const b=s.boss,alive=s.players.filter(p=>!p.down&&!p.dead);
  const oldX=b.x;
  if(b.follow&&!--b.follow.left)b.follow=null;
  const target=s.kind==='raid'?alive[b.serial%alive.length]:alive[0];
  if(b.impact&&!--b.impact.life)b.impact=null;
  if(b.stagger&&!--b.stagger)b.cut=false;
  if(!b.stock&&s.kind==='raid')b.limit=85+38*s.players.length;
  if(b.flash)b.flash--;
  b.phase=b.stock?(b.lives===1?2:1):b.hp<b.maxHp*.33?3:b.hp<b.maxHp*.65?2:1;
  if(s.kind==='raid'&&b.phase===3&&b.roarAt==null&&b.hp>0){
   b.roarAt=s.frame;b.attack=null;b.y=388;b.cd=80
  }
  const rival=s.pairs[s.players[0].id].players[1];
  const free=!b.stagger&&(!b.stock||(!rival.stun&&!rival.dead&&rival.heldBy===null));
  if(!free)b.attack=null;
  const recovering=b.recover>0;
  if(recovering)b.recover--;
  if(b.fracture)b.fracture--;
  if(b.axeAt!=null&&s.frame-b.axeAt>=12)delete b.axeAt;
  if(target&&free&&!b.attack&&(!b.stock||rival.ground)&&--b.cd<=0)prepare(s,b,target);
  const a=b.attack;
  if(a?.zone&&a.t===0&&!a.age){
   a.protected=alive.filter(p=>ward(s,a,p)).map(p=>p.id);
   if(a.zone==='spread'){
    a.lanes=alive.length>1?alive.map(p=>p.x):[a.x];
    hydrateRaid(a)
   }
  }
  if(a){if(a.t>0){a.t--;if(a.height)b.y=lift(a);else if(!b.stock)b.y+=(388-b.y)*.26;}else if(++a.age<=a.len)a.points=motion(b,a);else{
    if(s.kind==='story'&&(!b.stock||s.encounter==='rival')){
     const duration=a.type==='slash'?18:12;
     b.follow={type:a.cast||a.type,left:duration,duration}
    }
    b.attack=null;b.cd=s.beginner?112:s.easy?72:(s.hard?24:48)-4*b.phase;b.y=388;
    if(!s.easy&&(b.style==='beast'||b.style==='rush'||b.phase>1)&&b.serial%3!==0)b.cd=s.hard?6:13;
    if(a.type==='cleave'&&s.form===0)b.axeAt=s.frame;
    if(a.type==='sever')b.fracture=20;
    if(a.type==='sever'||a.type==='singularity'){b.recover=52;b.cd=53}
    if(a.refuge){b.recover=78;b.cd=79}
   }}
  else if(target&&free&&!b.stock&&!recovering){b.face=target.x>b.x?1:-1;const reach=b.serial===0?127:b.style==='beast'?88:b.style==='knight'?134:205;
   const stride=b.serial===0?.014:b.style==='beast'?.038:.023;
   const speed=s.kind==='raid'||!b.serial?1:(s.easy?.84:s.hard?1.12:1)*
    (b.style==='beast'?1.2:b.style==='abyss'?.9:1)*(1+.1*(b.phase-1));
   b.x+=speed*Math.max(-5,Math.min(5,(target.x-b.x-b.face*reach)*stride));
   b.y=388-(b.serial>0&&b.style==='abyss'?15+14*Math.sin(s.frame*.065):0);const edge=s.kind==='raid'?126:234;b.x=Math.max(edge,Math.min(960-edge,b.x))}
  if(s.kind==='raid'&&b.attack&&!a.age)Object.assign(b,raidTravel(s.form,b,b.attack));
  b.effects=[];
  for(const p of s.players){
   if(p.down)continue;
   const m=s.pairs[p.id],q=m.players[1],bot=blank(),was=q.damage;
   if(!b.stock){
    Object.assign(q,{x:b.x,y:b.y,damage:0,vx:0,vy:0,stun:0,launch:null,inv:distanceCast(a)===1?2:0,dead:0,ground:false,heldBy:null});
    q.royalBody=s.kind==='raid'?'abyss':b.style;
    q.hpBoss=true;q.grabImmune=2;p.hold=null
   }else if(free){
    if(distanceCast(a)===1)q.inv=Math.max(q.inv,2);
    if(a?.height||a&&a.age&&['dive','rush','pounce'].includes(a.type)){Object.assign(q,{x:b.x,y:b.y,vx:0,vy:0,ground:false,groundOn:null})}
    else if(!a){
     if(!q.ground&&(q.x<218||q.x>742)){bot.x=q.x<480?1:-1;bot.jump=q.vy>1&&q.y>320&&q.jumps>0;if(!q.jumps&&q.y>404){bot.special=true;bot.y=-1}}
     else if(target&&q.ground&&!recovering){
      const gap=Math.abs(q.x-target.x),dir=Math.sign(target.x-q.x);
      const range={rush:72,fire:175,rain:220,slam:96}[b.style]||120;
      const move=gap>range+20?dir:gap<range-35?-dir:0;
      const speed=b.style==='rush'?.94:b.style==='slam'?.52:.69;
      if((move>0&&q.x<704)||(move<0&&q.x>256))bot.x=move*(s.encounter==='gate'?.62:
       Math.min(1,speed*(s.easy?.82:s.hard?1.12:1)*(b.phase>1?1.08:1)))
     }
    }
   }
   if(p.raidIce)p.raidIce=p.dead?0:p.raidIce-1;
   if(p.twin?.raidIce)p.twin.raidIce=p.twin.dead?0:p.twin.raidIce-1;
   const controls=cleanInput(inputs[p.id]);
   E.step(m,[controls,bot]);
   if(a?.type==='singularity'&&b.attack){
    gravityWell(p,controls,a);
    if(p.twin)gravityWell(p.twin,controls,a,p.id)
   }
   if(!b.stock){
    if(q.damage>0){
     const dealt=Math.min(b.hp,q.damage*(b.stagger?1.35:1)),r=m.bossBook;
     if(r&&dealt>0){
      r.dealt+=dealt;
      if(b.stagger)r.bonus+=dealt;
      else if(b.poise<b.limit&&b.poise+q.damage>=b.limit&&dealt<b.hp)r.breaks++;
      if(dealt===b.hp&&s.form===(s.kind==='raid'?3:2)){
       r.final=true;r.exposed=!!b.stagger;
       r.finish=r.last?.frame===m.frame?r.last:null
      }
     }
     b.hp-=dealt;b.flash=7;
     if(!b.stagger)b.poise+=q.damage
    }
    q.x=b.x;q.y=b.y;q.vx=q.vy=0
   }else{
    if(q.damage>was){b.flash=7;b.attack=null;b.cd=Math.max(b.recover||0,s.easy?32:14)}q.f={...q.f,size:b.r/33,weight:1.13};
    Object.assign(b,{x:q.x,y:q.y,damage:q.damage,lives:q.lives,dead:q.dead,inv:q.inv,stun:q.stun});
    if(!a)b.face=q.face
   }
   if(q.shock||q.burn||q.fuse||q.blastFX||q.nuts)b.effects.push({shock:q.shock,burn:q.burn,fuse:q.fuse,defuse:q.defuse,blastFX:q.blastFX,nuts:q.nuts});
   if(b.attack&&a.age&&!q.dead&&(!b.stock||!q.stun)){
    for(const victim of p.twin?[p,p.twin]:[p]){
     const key=p.id+(victim.secondary?':B':'');
     if(victim.dead||a.protected?.includes(p.id)||(!a.shots&&a.hit.includes(key)))continue;
     // A volley can hit once per wave. Overlapping shafts and the splash
     // of a meteor are the same hit. A twin has a separate contact window.
     const volley=a.pattern?raidPatterns[a.type]:volleys[a.volley];
     if(volley&&a.age-(a.lastHit?.[key]??-20)<8)continue;
     const pt=a.points.find(([x,y,r,i])=>Math.hypot(victim.x-x,victim.y-27-y)<r+18&&
      (!volley||!a.hit.includes(key+'#'+a.shots[i].wave)));
     if(!pt)continue;
     const shot=a.shots?.[pt[3]],finisher=volley?.finish&&shot.wave===a.last;
     const dir=shot?Math.sign(shot.ex-shot.sx)||Math.sign(victim.x-pt[0])||b.face:
      ['rush','slash'].includes(a.type)?b.face:Math.sign(victim.x-b.x)||b.face;
     const move=raidArts[a.type];
     const art=move?{name:move[0],damage:move[4],power:move[5],angle:move[6]}:volley||techniques[a.type];
     const damage=art?art.damage*(s.hard?1.5:1)*(volley&&!s.easy?1+.06*(b.phase-1):1):(s.hard?22:14)+b.phase*2;
     const power=finisher?volley.finish:art?.power??(a.type==='dive'?9:7);
     const before=victim.stats.parries;
     const fatal=a.type==='sever'||a.type==='singularity';
     if(fatal&&!victim.inv&&!victim.dodge)victim.guard=false;
     if(E.applyHit(m,q,victim,{kind:'special',dir:'side',face:dir,
      dmg:s.beginner?damage*.38:s.easy?damage*.65:damage,k:s.beginner?power*.55:s.easy?power*.8:power,growth:s.easy ? 0.078 : 0.099,
      angle:art?.angle??(a.type==='dive'?-.99:-.55),label:art?.name||b.name,
      shock:a.type==='permafrost'?33:a.type==='plasma'&&!finisher?13:0,
      burn:a.type==='wildfire',crush:volley?.role==='crush',remote:!!shot,stopper:!!volley?.finish&&!finisher},{x:victim.x,y:victim.y-27})){
      if(a.type==='permafrost'&&victim.shock)victim.raidIce=33;
      if(b.loom&&victim.stats.parries>before){
       b.stagger=b.staggerTime=s.hard?39:55;b.attack=null;b.y=388;b.cd=26;
       b.cut=true;b.poise=0;victim.royalCharge=180;
       if(m.bossBook)m.bossBook.breaks++
      }else if(q.parryLock===60){b.attack=null;b.cd=20;if(!b.stock){b.stagger=60;if(s.kind==='story')b.staggerTime=60}}
      if(shot)(a.lastHit??={})[key]=a.age;
      a.hit.push(shot?key+'#'+shot.wave:key);m.freeze=Math.max(m.freeze,volley?.role==='multi'&&!finisher?3:7);
      b.impact={x:victim.x,y:victim.y-28,dir,life:12}
     }
    }
   }
   s.freeze=Math.max(s.freeze,m.freeze);m.freeze=0;p.down=p.lives<=0
  }
  b.stride=b.x-oldX;
  if(s.kind==='story'&&!b.stock){
   const travelling=!a||a.type==='rush';
   const distance=travelling?Math.min(7,Math.abs(b.stride)):0;
   b.walk=(b.walk||0)+distance;
   const weight=b.gaitWeight||0;
   b.gaitWeight=weight+.3*(Math.min(1,distance/3)-weight)
  }
  if(!b.stock&&b.hp>0&&b.poise>=b.limit&&!b.stagger){
   b.stagger=s.hard?64:94;if(s.kind==='story')b.staggerTime=b.stagger;b.poise=0;b.attack=null;b.cd=20;b.y=388;s.freeze=Math.max(s.freeze,8)
  }
  if(s.players.every(p=>p.down))s.status='lost';
  else if(b.stock?b.lives<=0:b.hp<=0){
   if(s.kind==='raid'){
    if(s.summit){b.attack=null;b.fracture=0;b.y=388;s.status='won';s.event='聖魔双神 討伐'}
    else if(s.form===2)collapse(s);
    else nextRaid(s)
   }
   else if(s.kind==='story'&&s.chapter===1&&s.form<2){s.form++;spawn(s);s.fallen={x:b.x,y:b.y,face:b.face}}else s.status='won'
  }
  return s
 }
 function snapshot(s){
  const {pairs,raidSeed,...view}=s;
  if(s.kind==='raid'){
   const {used,recent,...boss}=s.boss;view.boss=boss;
   if(boss.attack?.pattern){
    const {shots,hit,points,lastHit,...cast}=boss.attack;
    boss.attack=cast
   }
  }
  view.players=s.players.map(p=>{
   const {id,label,fighter,x,y,vx,vy,face,lives,damage,dead,down,disconnected,inv,guard,ground,attack,stun,hitFlash,twin,echo,powerMeter,form}=p;
   return {crest:p.crest,fireMarks:p.fireMarks,dragonTime:p.dragonTime,flameHit:p.flameHit,insignia:p.insignia,raidIce:p.raidIce,jumps:p.jumps,firstBlade:p.firstBlade,vowCount:p.vowCount,shift:p.shift,artLocks:p.artLocks,heavyBank:p.heavyBank,drawCharge:p.drawCharge,drawLock:p.drawLock,fireLock:p.fireLock,fury:p.fury,soar:p.soar,orbit:p.orbit,genesis:p.genesis,suns:p.suns,gate:p.gate,blade:p.blade,bladeFlash:p.bladeFlash,royalImpact:p.royalImpact,royalCharge:p.royalCharge,sealed:p.sealed,sealTint:p.sealTint,recoil:p.recoil,blockLag:p.blockLag,evadeBoost:p.evadeBoost,parryLock:p.parryLock,relay:p.relay,anchorClock:p.anchorClock,ore:p.ore,relic:p.relic,relicTimer:p.relicTimer,stepsLeft:p.stepsLeft,hold:p.hold,throwAnim:p.throwAnim,glide:p.glide,windLift:p.windLift,wall:p.wall,beam:p.beam,trace:p.trace,shock:p.shock,fuse:p.fuse,burn:p.burn,defuse:p.defuse,blastFX:p.blastFX,nuts:p.nuts,companion:p.companion,riposte:p.riposte,linkWindow:p.linkWindow,notes:p.notes,wind:p.wind,revenge:p.revenge,energy:p.energy,spell:p.spell,limit:p.limit,charge:p.charge,id,label,fighter,x,y,vx,vy,face,lives,damage,dead,down,disconnected,inv,guard,ground,attack,stun,hitFlash,echo,powerMeter,form,twin:twin&&{raidIce:twin.raidIce,x:twin.x,y:twin.y,face:twin.face,dead:twin.dead,attack:twin.attack}}
  });
  // Standard raid missiles need a direction for the artwork, not two velocities.
  view.effects=s.tower?[]:s.players.filter(p=>!p.down).map(p=>{const m=pairs[p.id];return {owner:p.id,bolts:m.bolts.map(({x,y,r,style,a,vx,vy,life,p:seat})=>({x,y,r,style,...(a?.homura?{vx,life,a:{homura:a.homura,dragon:a.dragon}}:style==='echoStar'?{vx,vy,life,p:seat,a:{reflected:!!a.reflected}}:a?.moonRing||a?.royalFan||a?.sky||a?.needle||a?.eclipseRing?{vx,vy,life,a:{sky:a.sky,needle:a.needle,plume:a.plume,tint:a.tint,eclipseRing:a.eclipseRing,moonRing:a.moonRing,royalFan:a.royalFan,blade:a.blade}}:{heading:Math.round(Math.atan2(vy||0,vx||0)*128/Math.PI)})})),particles:m.particles.slice(-20),traps:m.traps,stage:{platforms:m.stage.platforms}}});
  return view
 }
 function score(s,startingLives,retries){
  if(s.status!=='won'||s.kind!=='story')return null;
  const p=s.players[0],stats=p.stats,book=s.pairs[p.id].bossBook;
  const seconds=Math.max(0,Math.floor((s.remaining-(s.extraTime||0))/60));
  const damage=Math.round(s.encounter==='king'&&book?book.dealt:stats.damage);
  const combo=Math.max(stats.maxCombo,book?.combo||0),parries=stats.parries+(book?.parries||0);
  const bonus=[],add=(label,value)=>bonus.push([label,value]);
  if(!s.usedStock&&p.lives===startingLives){
   add('不落の誓い · ノーミス',3000);
   if(!s.wounded&&!p.damage)add('無傷の凱旋',6000)
  }
  if(s.frame<=1800)add('電光石火 · 30秒以内',2500);
  if(combo>=4)add('連撃の舞 · '+combo+' HIT',Math.min(5000,combo*300));
  if(parries)add('見切り · パリィ ×'+parries,Math.min(5000,parries*1000));
  if(p.lives===1&&p.damage>=100)add('背水の陣',4000);
  if(s.encounter==='horde')add('軍団撃破 · 20体',4000);
  if(s.duel?.players.some(v=>v.i&&v.team===0&&v.lives))add('戦友と生還',2000);
  if(s.encounter==='giant')add('巨人狩り',3000);
  const marks=s.records||{};
  if(marks.first)add('先手必勝 · 開幕5秒以内に先制',900);
  if(marks.air>=5)add('空の支配者 · 空中で5発命中',1500);
  if(marks.breakaway)add('反撃の狼煙 · 復活後5秒以内に命中',1000);
  if(marks.peak>=150&&!s.usedStock&&p.lives===startingLives)add('不死鳥 · 150％を耐え抜く',3200);
  if(marks.hits>=20)add('怒涛の攻勢 · 20発命中',1800);
  if(marks.blocks>=5)add('鉄壁 · ガード5回',1200);
  if(combo>=10)add('終わらぬ剣舞 · 10連撃',2500);
  if(parries>=3)add('明鏡止水 · パリィ3回',2000);
  if(s.remaining>0&&s.remaining<=300)add('最後の一秒まで · 残り5秒以内',2500);
  if(s.encounter==='horde'&&s.frame<=60*60&&s.boss.lives===0)add('一騎当千 · 軍団を60秒以内に撃破',3000);
  if(s.encounter==='pair'&&s.duel.players.filter(v=>v.team===0).every(v=>v.lives&&v.stats.hits))add('二人の剣 · ふたりで攻めて生還',1600);
  if(s.encounter==='giant'&&s.duel.players.filter(v=>v.team===0&&v.lives).length===3)add('三人の誓い · 全員生還',2400);
  if(s.encounter==='gate'&&stats.blocks>=1&&parries)add('門衛の流儀 · ガードとパリィ',1600);
  if(s.encounter==='rival'&&s.frame<=5400)add('因縁の決着 · 90秒以内',2500);
  if(s.encounter==='king'){
   if(book?.breaks)add((s.boss.loom?'運命断ち':'王冠砕き')+' · 体勢崩し ×'+book.breaks,Math.min(6000,book.breaks*750));
   if(book?.bonus>=200)add('好機を逃さず · 崩し中に200ダメージ',2200);
   if(book?.exposed)add(s.boss.loom?'天糸を断つ一閃 · 体勢崩し中に決着':'王を討つ一閃 · 体勢崩し中に決着',3500);
   add('巡礼完遂',10000);
   if(!retries)add('不屈 · 再挑戦なし',12000)
  }
  const base=[['勝利',5000],['残り時間　'+seconds+'秒',seconds*30],['与ダメージ　'+damage,damage*50]];
  if(s.hard||s.difficulty==='hard')add('難しい · 基礎点＋50%',base.reduce((a,r)=>a+r[1],0)/2);
  return {base,bonus,points:[...base,...bonus].reduce((a,r)=>a+r[1],0)}
 }
 function step(s,...args){
  if(s.kind!=='story'||s.status!=='running')return advance(s,...args);
  const p=s.players[0],r=s.records??={hits:0,blocks:0,air:0,peak:0};
  const hits=p.stats.hits,blocks=p.stats.blocks,air=!p.ground,dead=p.dead,form=s.form;
  const result=advance(s,...args);
  if(p.damage>0)s.wounded=true;
  r.peak=Math.max(r.peak,p.damage);
  if(dead&&!p.dead)r.respawn=s.frame;
  if(form!==s.form){
   // spawn has already rolled up the previous form's damage, parries and max combo.
   if(p.lives<s.startingLives)s.usedStock=true;
   s.royalSave={form:s.form,lives:p.lives,frame:s.frame,remaining:s.remaining,extraTime:s.extraTime||0,
    wounded:s.wounded,usedStock:s.usedStock,records:{...r},book:{...s.pairs[p.id].bossBook}};
  }else{
   const landed=Math.max(0,p.stats.hits-hits);
   if(landed){
    if(!r.hits&&!s.wounded&&s.frame<=300)r.first=true;
    if(r.respawn!=null&&s.frame-r.respawn<=300)r.breakaway=true;
    r.hits+=landed;
    if(air)r.air+=landed
   }
   r.blocks+=Math.max(0,p.stats.blocks-blocks)
  }
  return result
 }
 return {raidAxe,raidTravel,distanceCast,volleys,repertoire,barrage,position,lastEnemy,techniques,royalPath,sampleRoyal,route,score,battle,retryKing,foes,names,king,raid,forms,raidBosses,raidArts,raidPatterns,hydrateRaid,ward,raidHealth,towerSpawn,validFighter,blank,cleanInput,make,join,step,snapshot}
}
