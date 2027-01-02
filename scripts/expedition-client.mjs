
export function setupExpedition(K,online,renderKing,renderRival,memories,storyReel,mountReel,createEldias,createAurelia,mountBook,groups,createBarrage,mountRaidEnding,paintFusion,createRaidMotion,createRaidRig,createStoryRig,soulStory,createPilgrimage){
 const n=id=>document.getElementById(id),show=(id,v)=>setHudHidden(n(id),!v),set=(id,v)=>setText(n(id),String(v));
 const hero=n('expHero'),hard=n('expHard'),canvas=n('expCanvas');let c=canvas.getContext('2d');
 let kind='story',chapter=0,state=null,socket=null,room=null,myId='solo',keys={},touch=K.blank(),pointer=null,last=0,acc=0,sent=0,finished=false;
 const recentKey='brawlarena.raid.recent',validCode=v=>/^[A-F0-9]{12}$/.test(v||'');
 function recent(){try{const v=JSON.parse(localStorage.getItem(recentKey)||'null');return validCode(v?.code)?v:null}catch{return null}}
 function refreshRecent(){const v=recent();show('expRecent',!!v&&online&&location.protocol!=='file:');set('expRecent',v?'前回のレイドに戻る · '+v.code:'前回のレイドに戻る')}
 function remember(code,resume){
  if(!validCode(code))return;
  const old=recent(),token=/^[0-9a-f]{32}$/.test(resume||'')?resume:old?.code===code?old.resume:null;
  if(old?.code===code&&old.resume===token)return;
  try{localStorage.setItem(recentKey,JSON.stringify({code,resume:token}))}catch{}
  refreshRecent()
 }
 let resumeToken=null,joiningCode=null,rejoined=false;
 function closeInvite(){const d=n('expInviteDialog');if(d.open)d.close();clear()}
 function openInvite(){if(!room)return;set('expQrStatus','');const u=location.origin+'/arena/?raid='+room.code;n('expQrURL').value=u;try{const qr=GoroQR.create(u,{errorCorrectionLevel:'M'}),can=n('expQR'),size=qr.modules.size,scale=5;can.width=can.height=(size+8)*scale;const ctx=can.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,can.width,can.height);ctx.fillStyle='#111';for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(qr.modules.get(y,x))ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale)}catch{set('expQrStatus','QRコードを表示できません。URLをコピーしてください。')}show('expQrRunning',scene==='expedition-game');clear();n('expInviteDialog').showModal()}
 const send=m=>{if(socket?.readyState===1)socket.send(JSON.stringify(m))};
 FIGHTERS.forEach((f,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=brawlDisplayName(f)+' / '+f.type;hero.appendChild(o)});
 n('expHeroPick').onclick=()=>openArenaOnlinePicker('expHero');
 // Spoiler-free introductions by roster slot, shared by all name sets.
 const prologues=[
  '王命を届けて戻った夜、門の外に残っていたのは妹の手袋だけだった。あの日、門を閉ざした宿敵を追い、今度こそ帰りを待つ人のもとへ走る。',
  '孤児たちが焼きたてのパンを分け合った小さな炉は、もう冷たい。あの火を奪った者と決着をつけ、もう一度、子供たちの朝食を焼きたい。',
  '東門を守る盾には、守り切れなかった人々の面影が宿る。今もその背に隠れて震える子がいる。かつての因縁が立ちはだかろうと、ここからは一歩も退けない。',
  '母と手入れした墓地には、もう花が咲かない。大切な人の名まで消えてしまう前に、眠りを乱す者を退け、花を手向けられる春を取り戻す。',
  '牢を開け、七人を逃がそうとした。生き残ったのは自分だけだった。あの夜の宿敵が守る扉を、今度はこの腕で打ち破る。',
  '妹の澪と星空を見たかった。今はあの子の星図を抱いて、朝を待つ。妹の夢を閉ざした因縁を断つため、夜空を押し上げる。',
  '傷ついた幼獣を助けた日から、ひとりと一匹は家族になった。ふたりを引き裂いた過去に立ち向かい、人も獣も帰れる森を取り戻す。',
  '夜明けを集める器に、母と呼べる人ができた。与えてもらったぬくもりを胸に、光を奪う者へと向かう。朝の光で、もう一度あの顔を見たい。',
  '「続きは明日ね」と本を閉じたまま、朝が来なくなった。子供たちとの約束を果たすため、物語の続きを奪った者に挑む。',
  '山あいの村で薬を待つ人がいる。兄が何度も通った道を断たれても、空にはまだ道を描ける。行く手を阻む宿敵のもとへ、翼を広げる。',
  '迷子だった自分に、旅の母娘は名前と二つの灯をくれた。今度は自分が道を照らす番だ。帰り道を奪う者が、どこで待っていようとも。',
  '三人で届けるはずだった和平の言葉は、誰かの手で歪められた。宿敵の嘘を暴き、戦を止める。その願いだけは三人とも変わらない。',
  '塔の上で宙返りをすると、妹たちは声を上げて笑った。あの笑い声を忘れないうちに、奪われた最後の鈴を取り返しに行く。',
  '隣の席の少年と、いつか二人で歌う約束をした。声を奪った者に立ち向かう今も、耳の奥には彼の歌が残っている。',
  '戦で親を亡くした自分に、拳は弱い者を守るために握れと教えてくれた人がいる。その教えを守り抜くため、いちばん戦いたくなかった相手に拳を向ける。',
  '父のように育ててくれた船長と、あの日港へ帰れなかった仲間たち。行く手に宿敵が待っていても、今度は自分が迎えに行く。',
  '名前をくれた人が帰らない。夜ごと同じ道をたどり、懐かしい匂いを探す。あの人を縛る呪いを解いて、また一緒に散歩がしたい。',
  '命令に従うまま、守るべき人々から暮らしを奪った。かつて逆らえなかった相手に背を向けず、この手で彼らの暮らしを取り戻す。',
  '姉の葉と妹の芽。どちらか一人しか帰れないと告げられた夜、二人は手をつないで逃げ出した。今度はその手を離さず、二人を引き裂こうとする宿敵に立ち向かう。',
  '獄中で生まれた自分に、皆が青空の話をしてくれた。あの壁を守る者を越えて、今度は子供たちと一緒に、本物の空を見上げたい。',
  '暮らしのために手放した祖母の形見。砕けた月のかけらに、その懐かしい名前を見つけた。人の思い出を奪う者には、もう何ひとつ渡さない。',
  '七人で打ち上げるはずだった剣を、末弟の自分が握っている。兄弟子たちの願いを踏みにじった宿敵に、人を守るための剣を見せる。',
  '国境で負傷者を背負うとき、敵か味方かは聞かなかった。戦場に残った仲間との約束を果たすため、帰り道をふさぐ相手に挑む。',
  '薬を待ちながら、父は誰かを憎むために生きるなと言い残した。あの日の願いを握り潰した者と向き合い、貧しさで命の重さが変わる国を変えたい。',
  '家族に暖炉を買いたくて、鉱山で働き始めた。今は、地の底に残された人たちを連れ帰りたい。地上への道を閉ざす者のもとへ、つるはしを担いで進む。',
  '首の鈴は、目の見えない少女が自分を見つけられるようにつけてくれた。家を焼き、少女を連れ去った者を追う。もう一度、あの子に鈴の音を届けたい。',
  '祖父に教わった声まねで、いつも皆が笑ってくれた。声を奪われた仲間のために、覚えている限りの名前を呼びながら、因縁の地へ飛ぶ。',
  '焼け落ちた巣穴には、小さな爪痕が残っていた。家族の居場所を奪った相手を退け、子供たちが背中に寄りかかって眠れる森を取り戻す。',
  '迷子の兄弟と木の実を分け合い、山小屋で冬を越した。一人を失い、残った子に毛布をかけた。もう誰も凍えさせないために、食糧を奪った者の前に立つ。',
  '町の誰もが逃げるなか、薬草師の少女だけは隣に座ってくれた。病に倒れた友のため、畑を毒で覆った宿敵を追い、薬草の育つ土を取り戻す。',
  '手を伸ばすのが、ほんの少し遅かった。あの日の悔しさを胸に、森を脅かす者のもとへ歩き続ける。次は必ず、この長い腕で受け止める。',
  'どれほど速く走れても、振り向いたとき弟がいなければ意味がない。二人を引き離した宿敵を追う。帰りは弟の歩幅に合わせて走ると決めた。',
  '地下で待つ子ネズミたちには、パン屑ひとつが明日の朝ごはんだ。食べ物を奪う者の前で、小さな体を精いっぱい大きく見せて立ち上がる。',
  '戦うための体を直し続けてくれた、年老いた修理工がいた。あの人が教えてくれた、選ぶ自由を守りたい。歯車を巻くのは、今度こそ自分の意志だ。',
  '村を追われ、町で石を投げられた自分に、少年が布の勲章をくれた。その小さな勇気に報いるため、少年を脅かす相手の前に立つ。',
  '弱い者を追い出す掟に背き、凍える子供に火を分けた。あの子がもう火を怖がらずに済むように、故郷で逆らえなかった相手に挑む。',
 '近衛長に剣を預けた日のことを、王はまだ覚えていた。友の手紙から、昨日の出来事だけが消えていた。紙に縫い込まれた赤い糸は、玉座の奥へ続いている。',
  '首輪を断ち切った夜、三つの頭が遠い鈴の音に耳を澄ませた。鎖には赤い糸が絡みついていた。糸を辿るたびに、鈴の音が幼くなっていく。',
  '子供が迷った道には、かつて星が輝いていた。今夜、星図の上を金の針が走り、あの子が書いた星の名を消していく。',
  '少女の記憶から悲しみを抜いたら、母の顔まで消えてしまった。夜の城に預けた赤い糸を、今度はこの手で縫い戻しに行く。',
  '凍った湖を離れた仲間に、春が来たら迎えにくると約束した。王が空を閉ざすなら、この翼で道を開く。',
  '星の落ちる一瞬を永遠に引き延ばしたのは私だ。明日の空を子供たちに返すため、永夜の王との契約を解きに行く。',
  '決勝の朝、蒼嵐は槍の穂先で石畳を叩いた。足の下から、三度、小さな返事があった。赤い騎士と目が合う。次の一突きで、二人の決闘は始まる。',
  '地下牢の子供たちに、空の色を何度も聞かれた。ヴァルガは大剣に火を溜める。三つ目の火が灯ったら、あの青い騎士が跳ぶ手筈だ。',
  '明日死ぬ者の足音が聞こえる。今朝は一人分。リュシアンは白い残像を辻に残し、黒い羽の友より先に、予言者の待つ道へ踏み込んだ。',
  '名簿の最後に、まだ生きている友の名があった。鴉葬は黒羽を墨に浸した。自分の名を書き終えるより先に、対岸で弔鐘が鳴った。',
  '三人の姿を確かめ、レオナは四人目を待った。「お前だよ」と笑った声が、今は吹雪の向こうにある。今夜も帰り道の目印に、緋色の旗を立てる。',
  '雪を踏む音が一つ多い。グレンは歩みを緩め、隊の最後尾で盾を構えた。三度、鋼を叩く音がした。四度目はこちらの番だ。',
  'まだ矢を射ていないのに、崖の向こうで合図の光が揺れた。シルヴァは矢羽から鏡を外し、霧の切れ間に弓を向けた。',
  '矢羽を照らすと、霧の中に帰り道が二つ浮かんだ。ミレイアは雷を星環に閉じ込め、耳を澄ました。かすかに、友が弦を調える音がする。',
  '途切れた線路の先に、取り残された船影が見える。緋雨は水面へ三度、刀の光を送った。',
  '三度の光を受けた白澪は、父の汽笛を握りしめた。夜明けに間に合うのは、今しかない。'
 ];
 function prologue(id){return prologues[id]||arenaLore[K.foes[id][0]]?.[1]||K.foes[id][2]}
 n('expHeroInfo').onclick=()=>{
  openArenaFighter(hero.value);
  if(kind==='story')set('arenaLoreText',prologue(Number(hero.value)||0))
 };
 function heroArt(){
  const id=Number(hero.value)||0,art=n('expHeroArt');
  n('expHeroPick').disabled=hero.disabled;
  if(art.dataset.fighter===String(id))return;
  art.dataset.fighter=String(id);
  const draw=()=>{
   if(art.dataset.fighter!==String(id))return;
   if(!travellerPortrait(art.getContext('2d'),FIGHTERS[id],art.width,art.height,1,draw))lobbyAvatarPaint(art,id,1,true)
  };
  draw();
  set('expHeroName',brawlDisplayName(FIGHTERS[id]));set('expHeroType',FIGHTERS[id].type)
 }
 const book=mountBook(groups,hero,K,memories);
 const run=createPilgrimage();
 const souls=soulStory(step,cpu,FIGHTERS,brawlDisplayName,tone);
 let second=false,branch='',pendingChapter=0,borrow=0;
 function bodyLabel(){
  const labels=['守護の魂印','追撃の魂印','転位の魂印','残影の魂印'];
  const tips=['回復＋短い無敵','敵に追加14％','離脱＋空中ジャンプ','直近3か所を再攻撃・各8％'];
  set('soulBody',labels[borrow]+'　↻　'+tips[borrow]);
  n('soulBody').dataset.aspect=String(borrow)
 }
 n('soulBody').onclick=()=>{
  if(second&&waiting&&!n('soulBody').hidden){borrow=(borrow+1)%4;bodyLabel()}
 };
 function soulKey(difficulty){
  return GUEST_KEY+'.soul.v1.'+(profileKey?.slice(0,16)||'guest')+'.'+hero.value+'.'+difficulty
 }
 function readSoul(difficulty=hard.value){
  try{return JSON.parse(localStorage.getItem(soulKey(difficulty)))||{}}catch{return {}}
 }
 function rememberSoul(index){
  const save=readSoul();
  if(typeof save!=='object'||Array.isArray(save))return;
  if(index===4)save[branch]=true;
  save.index=index;save.branch=branch;
  try{localStorage.setItem(soulKey(hard.value),JSON.stringify(save))}catch{}
 }
 // Preserve pre-gate progress only for that profile and fighter.
 function soulUnlocked(){
  return royalRoster.cleared(Number(hero.value))||['easy','normal','hard'].some(d=>{
   const save=readSoul(d);
   return [1,2,3,4].includes(save.index)||save.tie===true||save.cut===true
  })
 }
 function soulMenu(){
  const ready=soulUnlocked();
  const fighterName=brawlDisplayName(FIGHTERS[Number(hero.value)||0]);
  n('soulStart').disabled=!ready;
  if(!ready){
   show('soulContinue',false);
   set('soulRecord','「'+fighterName+'」で第一部をクリアすると解放（難易度自由）');
   return
  }
  const save=readSoul();
  set('soulRecord','「'+fighterName+'」で解放済み　・　全４戦　・　結末 '+(Number(!!save.tie)+Number(!!save.cut))+' / 2');
  const can=[1,2,3].includes(save.index)&&(save.index!==3||['tie','cut'].includes(save.branch));
  show('soulContinue',can);
  if(can)set('soulContinue','第二部　第'+(save.index+1)+'章から再開　›')
 }
 function refresh(){
  const story=kind==='story',abyss=n('expAbyss');
  show('expEasyHint',story);
  show('expNightfall',false);
  if(story){
   abyss.disabled=!royalRoster.beaten(Number(hero.value),'hard');
   if(abyss.disabled&&hard.value==='abyss')hard.value='hard';
   const hints={
    easy:'敵の攻撃はゆっくり。各戦と王の変身時に全回復します。',
    normal:'敵の攻撃は控えめ。各戦と王の変身時に全回復します。',
   hard:'敵は復帰技も使います。',
    abyss:'最強の敵に挑む腕試し。クリア報酬は称号「深淵を踏破せし者」。'
   };
   set('expEasyHint',hints[hard.value]+(abyss.disabled?' この戦士でHARDをクリアすると深淵（ABYSS）に挑めます。':''));
   soulMenu()
  }
  heroArt();if(story)book.update();
  let id=Number(hero.value)||0,f=K.foes[id];set('expRouteName',f[0]+'の物語');set('expPromise',arenaLore[f[0]]?.[3]||'');set('expRouteText',prologue(id));let record=false;try{record=localStorage.getItem('brawlarena.story.'+id+'.'+hard.value)==='1'}catch{}show('expReplay',record&&kind==='story');set('expRecord',record?'討伐済み / '+hard.value:'未踏の巡礼')}
 function stopSong(){expMusicStage=null;n('expGame').dataset.cinema='';stopBattleMusic(true)}
 function setup(){expeditionPaused=false;run.reset();second=false;show('soulTie',false);show('soulBody',false);releaseMotion();rivalPreview++;renderRival.release();invalidateFrame();closeFinale();if(film)endFilm();clearRoyalArt();stopSong();clear();releaseShots();show("expScore",false);waiting=false;n('expResult').dataset.route='';show('expRoad',false);show('expResultText',true);set('expReturn','戻る');stopResultMusic(true);state=null;finished=false;scene='expedition-menu';document.body.classList.remove('expedition-playing');show('expGame',false);show('expSetup',true);show('expStorySetup',kind==='story');show('expRaidSetup',kind==='raid');show('expRoom',!!room);show('expRaidEntry',!room);refreshRecent();hero.disabled=!!room?.running;hard.disabled=!!room&&room.host!==myId;refresh();clear()}
 let storyDifficulty='normal',raidDifficulty='normal';
 function chooseMode(k){
  if(kind==='story')storyDifficulty=hard.value;
  else raidDifficulty=hard.value;
  const easy=n('expEasy');
  easy.disabled=easy.hidden=k==='raid';
  n('expAbyss').hidden=k==='raid';
  n('expStoryHard').textContent=k==='raid'?'深淵 / ABYSS':'試練 / HARD';
  hard.value=k==='story'?storyDifficulty:raidDifficulty
 }
 function enter(k){if(scene==='game'||scene==='lobby')return;closeArenaFighter();chooseMode(k);kind=k;hero.value=String(selected);set('expHomeTitle',kind==='story'?'永夜の巡礼':'レイドバトル');show('menu',false);show('expedition',true);set('expStatus','');setup()}
 function disconnect(){closeInvite();const old=socket;socket=null;room=null;if(old)old.close();hero.disabled=false;hard.disabled=false;myId='solo'}
 function leave(){expeditionPaused=false;run.reset();const sky=n("expSky");if(sky)delete sky.dataset.realm;if(typeof releaseRealm==="function")releaseRealm();clearRoyalArt();releaseMotion();rivalPreview++;renderRival.release();releaseShots();invalidateFrame();stopSong();stopResultMusic(true);disconnect();state=null;clear();show('expedition',false);show('menu',true);document.body.classList.remove('expedition-playing');scene='menu'}
 function start(s){expeditionPaused=false;releaseMotion();stopSong();closeArenaFighter();stopResultMusic();state=s;finished=false;acc=0;last=0;scene='expedition-game';document.body.classList.add('expedition-playing');show('expSetup',false);show('expGame',true);show('expResult',false);show('expBattleInvite',kind==='raid');clear();
  rivalPreview++;
  if(s.kind==='raid'||s.encounter==='rival'||s.encounter==='king')barrage.warm();
  if(s.encounter==='rival'){renderRival.warm(s.boss.variant);arcana.warm()}
  else renderRival.release();
  if(s.encounter==='king')loadRoyalArt(!!s.boss.loom,s.form);else clearRoyalArt();
  if(s.kind==='raid'){loadRaidArt();raidMotion.warm(s)}
  expMusicStage=s.duel?.s.stage??(kind==='raid'?[1,5,4,6][s.form]:s.encounter==='rival'?nightWorld.journeys[s.players[0].fighter].stage:s.encounter==='gate'?4:5);
  playBattle(s)}
 function playBattle(s){
  const prepared=s.kind==='raid'&&battleTrack?.raidNext;
  const track=selectBattleTrack(expMusicStage);
  if(s.kind==='raid'){
   track.theme=raidMusic(s);
   if(prepared?.src?.endsWith(track.theme)&&!prepared.error){
    battleMusic=prepared;prepared.loop=true;
    watchBattleTrack(prepared,track)
   }
   if(typeof Audio==="function"&&!track.theme.endsWith("-fury.mp3")){
    const next=new Audio();next.preload='auto';
    next.src='/eldias/raid/'+K.raidBosses[s.form].art+(fusing(s)?'.mp3':'-fury.mp3');
    track.raidNext=next
   }
  }
  if(s.kind==='story'&&s.chapter===1&&s.form)track.theme=s.form===1?'./victory/fang.mp3':'./victory/throne.mp3';
  syncBattleMusic(true)
 }
 let road=[],waiting=false;
 let tally=[],retries=0,frames=[],cursor=0,recorded=0,replay=0;
 const quiet=typeof matchMedia==='undefined'?{matches:true}:matchMedia('(prefers-reduced-motion: reduce)');
 const barrage=createBarrage(K,quiet);
 const eldias=createEldias(K,quiet),aurelia=createAurelia();
 const fmt=v=>v.toLocaleString('ja-JP');
 function releaseShots(){
  // Reset backing stores at the end of their lifetime, even if a browser
  // retains the detached canvas objects until a later collection.
  for(const cell of frames)cell.image.width=0;
  frames.length=cursor=recorded=replay=0
 }
 function capture(s,now){
  if(quiet.matches||now-recorded<31||s.intro||s.duel?.count)return;
  if(!s.boss.stock&&s.form<2)return;
  recorded=now;
  const p=s.players[0],scale=960/(s.duel?.stage.width||960);
  const x=p.x*scale,y=(p.y-30)*scale;
  if(p.dead||x<0||x>960||y<0||y>540)return;
  const cell=frames[cursor]||(frames[cursor]={image:document.createElement('canvas')});
  if(cell.image.width!==800){cell.image.width=800;cell.image.height=450}
  cell.image.getContext('2d').drawImage(canvas,0,0,800,450);
  cell.x=x;cell.y=y;
  cell.hero={...p,attack:p.attack&&{...p.attack}};
  cell.frame=s.frame;cell.scale=scale;cell.duel=!!s.duel;
  cursor=(cursor+1)%22
 }
 function finishShot(now){
  if(quiet.matches||frames.length<5)return false;
  if(!replay){replay=now;clear()}
  const t=(now-replay)/1500;
  if(t>=1)return false;
  const a=frames[(cursor+Math.floor(Math.min(1,t*1.13)*(frames.length-1)))%frames.length];
  const u=1-(1-t)**3,z=1+1.5*u;
  const x=Math.max(960-960*z,Math.min(0,480-(480+(a.x-480)*u)*z));
  const y=Math.max(540-540*z,Math.min(0,270-(270+(a.y-270)*u)*z));
  c.save();c.drawImage(a.image,x,y,960*z,540*z);
  c.save();c.translate(x,y);c.scale(z*a.scale,z*a.scale);
  const h=a.hero;
  c.globalAlpha=u;glow(h.x,h.y-30,74,'#ffda7755');
  c.shadowColor='#ffe0a0';c.shadowBlur=10;
  avatar(c,h,h.x,h.y,a.duel ? .92 : 1,h.face,a.frame,!a.duel);
  c.restore();
  const v=c.createRadialGradient(480,270,90,480,270,530);
  v.addColorStop(0,'#fff1be00');v.addColorStop(1,'#100c09cc');
  c.fillStyle=v;c.fillRect(0,0,960,540);
  c.fillStyle='#08090e';c.fillRect(0,0,960,43*u);c.fillRect(0,540-43*u,960,43*u);
  c.fillStyle='#ffdc92';c.fillRect(0,43*u,960,1);c.fillRect(0,539-43*u,960,1);
  c.textAlign='center';c.font='bold 20px Georgia';c.fillText('✦   F I N I S H   ✦',480,569-42*u);
  c.restore();return true
 }
 const board=n('expScore');
 function results(s){
  waiting=true;clear();
  const r=K.score(s,checkpoint,retries),end=chapter===7;
  const newcomers=[];
  const unlockSoul=end&&!soulUnlocked();
  if(end&&s.kind==='story'&&s.status==='won'){
   const before=royalRoster.mask;
   royalRoster.clear(s.players[0].fighter,s.difficulty);
   const gained=royalRoster.mask&~before;
   if(gained)FIGHTERS.forEach((f,i)=>{if(f.regalia&&(gained&(1<<(f.regalia-1))))newcomers.push(i)})
  }
  tally[chapter]=r.points;
  const total=tally.reduce((a,v)=>a+v,0);
  run.settle(s);
  const key='story.best.'+location.pathname+'.'+hero.value+'.'+hard.value;
  const scoreRecord=end?run.finish(key,total,()=>localStorage)[2]:null;
  const best=scoreRecord?.before??0;
  const rows=items=>items.map(([k,v])=>'<div><span>'+k+'</span><b>+'+fmt(v)+'</b></div>').join('');
  const special=r.bonus.length?rows(r.bonus):'<small>今回はボーナスなし</small>';
  board.innerHTML='<header>STAGE 0'+(chapter+1)+'　／　'+s.difficulty.toUpperCase()+'</header>'+
   '<strong>'+(end?'ALL CLEAR':'STAGE CLEAR')+'</strong><section><article><h3>戦績</h3>'+rows(r.base)+
   '</article><article><h3>特別ボーナス　'+r.bonus.length+'件</h3>'+special+'</article></section>'+
   '<footer><span>今回の得点<b>+'+fmt(r.points)+'</b></span><span>巡礼スコア<b id="expTotal">'+fmt(total)+'</b></span></footer>'+
   (end?'<details><summary>'+(scoreRecord.status==='保存不可'?'記録を保存できません':total>best?'自己ベスト更新':'自己ベスト　'+fmt(best))+'　·　全8戦の記録</summary>'+rows(tally.map((v,i)=>['第'+(i+1)+'戦',v]))+'</details>':'')+
   (end?'<p class="threadNote">'+(unlockSoul?'第二部「魂印共鳴」解放！　':'')+book.finish(s.players[0].fighter)+'</p>':'')+
   '<button type="button" id="scoreNext">'+(end?'エンディングを見る':'次の対戦を見る')+'　›</button>';
  n('expResult').dataset.route='yes';n('expResult').scrollTop=0;show('expScore',true);
  const counter=n('expTotal'),start=performance.now();
  if(!quiet.matches)requestAnimationFrame(function tick(now){
   if(!counter.isConnected||board.hidden)return;
   const t=Math.min(1,Math.max(0,(now-start)/850));
   counter.textContent=fmt(total-Math.round(r.points*(1-t)**3));
   if(t<1)requestAnimationFrame(tick)
  });
  n('scoreNext').onclick=()=>{if(!board.hidden){show('expScore',false);afterWin(s,newcomers)}}
 }
 let checkpoint=3;
 function solo(ch,retry=false){
  releaseShots();waiting=false;chapter=ch;
  const id=Number(hero.value)||0;
  const player={id:'solo',fighter:id,label:K.names[id]},difficulty=hard.value;
  if(second){
   const node=road[ch];
   const s=K.battle(player,node,difficulty,3);
   souls.bind(s,ch,node,branch,borrow);
   if(s.link.trace)s.link.ghost=echoActor(id);
   start(s);return
  }
  const save=retry&&road[ch].type==='king'&&state?.royalSave;
  const attempt=save?K.retryKing(player,road[ch],difficulty,save):K.battle(player,road[ch],difficulty,checkpoint);
  run.watch(attempt);
  start(attempt)
 }
 // One visual stand-in per battle, outside the simulation and replay roster.
 function echoActor(id){
  const actor=fighter(0,id,0,0,1);
  actor.outfit=wardrobe.get(id,0);actor.ground=true;
  actor.attack={kind:'attack',dir:'side',start:5,active:8,end:18,t:0};
  return (x,y,face,age)=>{
   actor.face=actor.attack.face=face;actor.attack.t=Math.max(0,age-16);
   avatar(c,actor,x,y,.92,face,age,true)
  }
 }
 let rivalPreview=0;
 // Repaint the whole side together so a late portrait never erases its ally.
 function prepareRoadArt(index,node){
  const epoch=++rivalPreview,slot=Number(hero.value);
  const images=new Set();
  if(node.type==='rival')images.add(renderRival.warm(slot));
  else renderRival.release();
  if(typeof Image!=='undefined'){
   for(const id of [slot,node.id,node.second,...(node.allies||[])]){
    const f=FIGHTERS[id];
    if(f&&(f.banner||f.coast||f.regalia))images.add(travellerAtlas(f).img)
   }
  }
  for(const img of images){
   if(!img||img.complete||!img.addEventListener)continue;
   const redraw=()=>{
    img.removeEventListener('load',redraw);img.removeEventListener('error',redraw);
    if(epoch!==rivalPreview||road[index]!==node||Number(hero.value)!==slot||!waiting)return;
    portrait('expLeft',index,true);portrait('expRight',index,false)
   };
   img.addEventListener('load',redraw);img.addEventListener('error',redraw)
  }
 }
 function roadPortrait(ctx,f,x,y,size,face){
  if(!(f.banner||f.coast||f.regalia)||typeof Image==='undefined')return false;
  const {img,cols,x:col,y:row,flip}=travellerAtlas(f);
  if(!img.naturalWidth)return !img.complete;
  const cell=img.naturalWidth/cols;
  ctx.save();ctx.translate(x,y);ctx.scale(face*flip,1);
  ctx.beginPath();ctx.arc(0,0,size/2,0,Math.PI*2);ctx.clip();
  ctx.drawImage(img,col*cell+2,row*cell+2,cell-4,cell-4,-size/2,-size/2,size,size);
  ctx.lineWidth=5;ctx.strokeStyle='#e9ce89';ctx.stroke();ctx.restore();
  return true
 }
 function portrait(id,index,player){
  const panel=n(id),ctx=panel.getContext('2d'),node=road[index];
  ctx.clearRect(0,0,480,320);
  const face=player?1:-1;
  if(player||node.id!=null){
   const types=player?[Number(hero.value),...(node.allies||[])]:node.type==='horde'?Array(6).fill(node.id):node.type==='pair'?[node.id,node.second]:[node.id];
   const layout=types.length===6?[[140,156,1.45],[270,150,1.56],[398,162,1.45],[128,309,1.65],[268,310,1.8],[410,311,1.62]]:
    types.length===3?[[200,314,2.67],[91,177,1.82],[330,199,1.95]]:
    types.length===2?[[270,310,2.57],[104,246,2.11]]:[[201,314,!player&&node.type==='giant'?4:3.55]];
   for(let j=types.length-1;j>=0;j--){
    const type=types[j],[x,y,scale]=layout[j];
    const cx=types.length===6||player?x:480-x;
    const size=types.length===6?136:types.length===3?172:types.length===2?202:node.type==='giant'?310:282;
    const cy=types.length===6?y-72:types.length===1?160:j?115:210;
    if(roadPortrait(ctx,FIGHTERS[type],Math.max(size/2,Math.min(480-size/2,cx)),cy,size,face))continue;
    const p=fighter(player?0:1,type,0,0,3);
    p.ground=true;p.face=face;p.outfit=types.length===6?j:wardrobe.get(type,player?0:1);
    avatar(ctx,p,cx,y,scale/(p.f.size||1),face,18+j*5,true)
   }
  }else{
   if(node.type==='rival'&&renderRival.warm(Number(hero.value))?.complete===false)return;
   const previous=c;
   try{
    c=ctx;
    const b=K.battle({id:'solo',fighter:Number(hero.value)},node,false);
    if(node.type==='king'&&state?.status==='lost'&&state.form)b.boss.style=K.lastEnemy(Number(hero.value)).forms[state.form][1];
    monarch(b,{...b.boss,x:272,y:316,r:106,face:-1},node.type==='king'?'#ffdc77':'#ffa687',12)
   }finally{c=previous}
  }
 }
 const emblems={
  horde:'M8 5L5 4 1 6V12L4 16M16 5L19 4 23 6V12L20 16M12 6L6 9V15Q6 18 12 22Q18 18 18 15V9ZM12 10V17',
  pair:'M4 21L9 16M5 14L11 20M7 15L17 4 22 2 20 7 10 18M20 21L15 16M19 14L13 20M9 12L3 6 2 2 7 4 12 9M15 12L18 15',
  giant:'M12 5L16 9 15 14 12 16 9 14 8 9ZM5 17L9 15M19 17L15 15M12 1L13 2 12 3 11 2ZM3 18L5 20 3 22 1 20ZM21 18L23 20 21 22 19 20Z',
  gate:'M3 21V4H6V7H9V4H15V7H18V4H21V21H15V15Q12 9 9 15V21ZM4 10H20',
  rival:'M12 2L15 9 22 12 15 15 12 22 9 15 2 12 9 9ZM4 4L7 7M17 17L20 20M4 20L7 17M17 7L20 4',
  king:'M4 16L2 6 8 11 12 3 16 11 22 6 20 16ZM5 20H19M12 12V13'
 };
 function crest(type){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+emblems[type]+'"/></svg>'
 }
 // Paint the same view behind the two portraits, including the eclipse overlay.
 function roadSky(node){
  const sky=n('expSky'),duel=sky.parentElement;
  if(!duel||typeof Image==='undefined')return;
  const id=node.type==='rival'?nightWorld.journeys[Number(hero.value)].region.realm:
   node.type==='gate'?4:node.type==='king'?6:nightWorld.regions[node.stage].realm;
  delete duel.dataset.sky;sky.hidden=true;sky.dataset.realm=String(id);
  function paint(){
   if(sky.dataset.realm!==String(id)||!realm(sky.getContext('2d'),id,0))return false;
   duel.dataset.sky='';sky.hidden=false;return true
  }
  if(!paint())realm.images[id>=9?3:id>>2]?.addEventListener('load',paint,{once:true})
 }
 function preview(index,outcome,text=''){
  waiting=true;clear();
  stopResultMusic();
  if(outcome!=='end'&&(typeof gameUI==='undefined'||gameUI.prefs.Bgm))victoryTheme(Number(hero.value),false,'./victory/challenger.mp3',false);
  if(outcome==='loss')checkpoint=3;
  else if(outcome==='next')checkpoint=state.easy?3:state.players[0].lives;
  const resume=outcome==='loss'&&road[index].type==='king'?state.royalSave:null;
  if(resume)text='第'+(resume.form+1)+'形態から再挑戦　·　3ストック／0％';
  set('expRetry',resume?'第'+(resume.form+1)+'形態に再挑戦':'再挑戦');
  const node=road[index],win=outcome==='end',loss=outcome==='loss',first=outcome==='start';
  n('expResult').dataset.route='yes';
  show('expResult',true);show('expRoad',true);
  set('expResultTitle',win?'巡礼完遂':loss?'第'+(index+1)+'戦　敗北':first?'永夜の巡礼':'第'+index+'戦　勝利');
  set('expStage','STAGE '+String(index+1).padStart(2,'0'));
  set('expStageKind',({duel:'対戦',horde:'軍団戦 · 20体',pair:'2 対 2',giant:'3 対 1',gate:'中ボス',rival:'宿敵',king:'決戦'})[node.type]+'　/　全8戦　　自分 ◆×'+(win?state.players[0].lives:checkpoint));
  if(!loss&&!win&&node.type==='rival'){
   const path=nightWorld.journeys[Number(hero.value)];
   text=path.place+'　／　'+path.memory
  }else if(first)text='赤い糸に触れると、最初の影が立ち上がった。';
  else if(!text&&node.type==='horde')text='凍河の氷が、ひとつの影を無数に映し出した。';
  if(!loss&&!win&&!text)text=book.passage(Number(hero.value),index);
  set('expResultText',text);show('expResultText',!!text);
  set('roadP1',[Number(hero.value),...(node.allies||[])].map(i=>brawlDisplayName(FIGHTERS[i])).join('＆'));
  set('roadP2',resume?K.lastEnemy(Number(hero.value)).forms[resume.form][0]:node.type==='duel'?brawlDisplayName(FIGHTERS[node.id]):node.name);
  const track=n('expTrack');
  track.style.setProperty('--progress',(index/(road.length-1)*100)+'%');
  track.style.setProperty('--previous',((first||loss||win?index:index-1)/(road.length-1)*100)+'%');
  track.innerHTML=road.map((e,i)=>{
   const done=win||i<index,active=!done&&i===index;
   const revealed=done||active;
   const symbol=revealed&&emblems[e.type]?crest(e.type):done?'✓':i+1;
   const style=revealed?e.type:i<2?'duel':'sealed';
   return '<span class="'+style+(done?' done':active?' current':'')+'" '+(active?'aria-current="step"':'')+' aria-label="第'+(i+1)+'戦'+(done?' 勝利':active?' 現在地':'')+'"><i>'+symbol+'</i></span>'
  }).join('');
  if(node.type==='king')loadRoyalArt(!!K.lastEnemy(Number(hero.value)).vow,loss?state.form:0);
  prepareRoadArt(index,node);roadSky(node);portrait('expLeft',index,true);portrait('expRight',index,false);
  show('expNext',!loss&&!win);show('expRetry',loss);
  set('expNext','第'+(index+1)+'戦へ　›');set('expReturn',win?(musicOdds.collection?.pending?'タイトルへ':'物語を閉じる'):'選択に戻る');
  if(second){
   pendingChapter=index;
   if(!loss&&index===0)borrow=0;
   show('soulBody',index>0&&!win);
   if(index>0&&!win)bodyLabel();
   const fork=index===2&&!win&&!loss;
   show('soulTie',fork);
   set('expStage',node.name);
   set('expStageKind',win?'第二部　終幕':'第二部　／　第'+(index+1)+'章　全４章'+(branch==='tie'?'　結び守り':branch==='cut'?'　断糸':''));
   set('expResultTitle',win?(branch==='tie'?'結末　ふたりの鐘守':'結末　声のない朝'):loss?'魂が途切れた':'鐘の向こうの君へ');
   set('expResultText',win?(branch==='tie'?
    '少女は二人の手首を結んだ。「これなら、交代で眠れるね」。以来、王都の朝と夕べには、少しずつ音色の違う鐘が鳴る。':
    '鐘が砕けた。少女が父を呼ぶと、初めてその声が石畳に響いた。もう鐘の向こうから返事はない。すぐ隣で、父が笑った。'):
    (loss?'鐘の蓄積は撃墜で消える。３ストックでこの章から再挑戦。':node.line)+'　'+node.rule);
   show('expResultText',true);
   set('expNext',fork?'赤い糸を断つ':index===0?'影を追う　›':'次の鐘へ　›');
   set('expReturn',win?'物語を閉じる':'選択に戻る');
   if(!loss&&!first)rememberSoul(win?4:index)
  }
  n('expResult').scrollTop=0
 }
 function begin(partTwo=false,resume=false){
  if(partTwo&&!soulUnlocked())return;
  if(hard.value==='abyss'&&!royalRoster.beaten(Number(hero.value),'hard'))return;
  run.reset();second=partTwo;branch='';
  stopSong();
  const id=Number(hero.value)||0;
  const available=FIGHTERS.map((_,i)=>i).filter(i=>!FIGHTERS[i].regalia&&royalRoster.visible(i)&&!hero.options?.[i]?.disabled);
  road=second?souls.route(id,available):K.route(id,available);
  const save=resume?readSoul():null;
  const index=save&&[1,2,3].includes(save.index)?save.index:0;
  if(index===3)branch=save.branch==='tie'?'tie':'cut';
  chapter=0;checkpoint=3;tally=[];retries=0;finished=false;state=null;scene='expedition-game';
  document.body.classList.add('expedition-playing');show('expSetup',false);show('expGame',true);
  show('expBattleInvite',false);preview(index,'start')
 }
 let jumpTap=false;
 function clear(){jumpTap=false;crowns.show(2,null);for(const id of held.keys())release(id);keys={};touch=K.blank();pointer=null;n('expKnob').style.transform='';}
 n('expStoryOpen').onclick=()=>enter('story');n('expRaidOpen').onclick=()=>enter('raid');n('expLeave').onclick=leave;hero.onchange=()=>{refresh();send({type:'fighter',fighter:Number(hero.value)})};hard.onchange=()=>{refresh();send({type:'rules',hard:hard.value==='hard'})};n('expStoryStart').onclick=()=>begin();
 n('soulStart').onclick=()=>begin(true);
 n('soulContinue').onclick=()=>begin(true,true);
 n('soulTie').onclick=()=>{
  if(second&&waiting&&!n('soulTie').hidden){branch='tie';solo(2)}
 };
 // A live story keeps its simulation and route in memory until the player
 // explicitly leaves. Cooperative raids remain authoritative on the server.
 function requestExpeditionExit(button){
  const guard=window.brawlExitGuard;
  if(!guard||guard.confirming)return;
  const time=performance.now(),story=kind==='story';
  if(story){expeditionPaused=true;stopBattleMusic(false)}
  clear();
  if(!story)send({type:'input',input:K.blank()});
  guard.ask({
   title:story?'巡礼を一時停止':'レイドから退室しますか？',
   message:story?'この戦いの続きから再開できます。終了すると今回の途中経過は失われます。':'確認中も仲間の戦闘は進行します。',
   resume:()=>{
    if(!story)return;
    expeditionPaused=false;
    const now=performance.now(),elapsed=now-time;
    if(film)film.start+=elapsed;
    if(replay)replay+=elapsed;
    last=now;acc=0;checkMusic=now;invalidateFrame();
    if(!waiting&&state?.status==='running')syncBattleMusic(true)
   },
   exit:()=>{expeditionPaused=false;button.click()}
  });
 }
 n('expBattleLeave').onclick=()=>{if(kind==='raid'){disconnect();set('expStatus','退室しました');setup()}else setup()};
 for(const id of ['expBattleLeave','expReturn'])n(id).addEventListener('click',e=>{
  if(!window.brawlExitGuard||window.brawlExitGuard.confirming||scene!=='expedition-game')return;
  // The final results are safe to close; intermediate story screens are not.
  if(id==='expReturn'&&(kind==='raid'||state?.status==='won'&&chapter===(second?3:7)))return;
  if(kind==='raid'&&state?.status!=='running')return;
  e.preventDefault();e.stopImmediatePropagation();requestExpeditionExit(n(id))
 },true);
 n('expNext').onclick=()=>{if(waiting&&!n('expNext').hidden){
  if(second&&pendingChapter===2)branch='cut';
  solo(second?pendingChapter:state?chapter+1:0)
 }};n('expRetry').onclick=()=>{if(waiting&&!n('expRetry').hidden)solo(chapter,true)};n('expReturn').onclick=()=>{
  if(kind==='story'&&chapter===7&&state?.status==='won'&&musicOdds.collection?.pending){
   leave();setArenaTitle(true);return
  }
  const back=()=>{if(kind==='raid')send({type:'return'});setup()};
  if(kind==='raid'&&state?.status==='won')ending(state,back);else back()
 };
 function updateMembers({members,host}){
  const list=n('expMembers');
  members.forEach((p,i)=>{
   const row=list.children[i]||list.appendChild(document.createElement('li'));
   const style=p.ready?'raid-ready':'';
   if(row.className!==style)row.className=style;
   setText(row,(p.id===host?'部屋主 · ':'')+p.label+' / '+K.names[p.fighter]+(p.ready?'　◆ 準備完了':'　待機中'))
  });
  while(list.children.length>members.length)list.lastElementChild.remove()
 }
 function connect(create,code){if(!online||location.protocol==='file:'){set('expStatus','オンライン版で遊んでください。');return}if(!create&&!validCode(code)){set('expStatus','12桁のルームコードを入力してください。');return}disconnect();set('expStatus','接続中…');joiningCode=create?null:code;resumeToken=null;rejoined=false;const previous=recent(),resume=!create&&previous?.code===code&&/^[0-9a-f]{32}$/.test(previous.resume||'')?previous.resume:null;const query=(create?'create=1':'code='+encodeURIComponent(code))+'&fighter='+(Number(hero.value)||0)+(resume?'&resume='+resume:'');let s;try{s=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/arena/raid?'+query)}catch{set('expStatus','接続できません');return}socket=s;s.onmessage=e=>{if(socket!==s)return;let m;try{m=JSON.parse(e.data)}catch{return}
 if(m.type==='welcome'){myId=m.id;resumeToken=m.resume;rejoined=m.rejoined===true;if(rejoined&&K.validFighter(m.fighter))hero.value=String(m.fighter);else send({type:'fighter',fighter:Number(hero.value)||0});if(create)send({type:'rules',hard:hard.value==='hard'})}
 if(m.type==='room'){room=m.room;remember(room.code,resumeToken);if(!room.running)loadRaidArt(0);show('expRoom',true);show('expRaidEntry',false);set('expRoomCode','ROOM '+room.code);set('expCount',room.members.length+'/4'+(room.reserved?' · 再接続待ち '+room.reserved:'')+(room.running?' · 討伐中':''));set('expStatus',rejoined?'前回のレイドに復帰しました。':'');set('expHP',room.members.length+'人　'+(room.running?'ボス':'第1戦')+' HP '+(room.bossHp||K.raidHealth(room.members.length,room.hard)).toLocaleString('ja-JP')+(room.running?'':'　全員の準備で開始'));
 updateMembers(room);
 const url=location.origin+'/arena/?raid='+room.code;
 if(n('expInvite').value!==url){
  n('expInvite').value=url;
  for(const id of ['expLine','expQrLine'])setLineInvite(id,url,room.code,'レイド')
 }
 const me=room.members.find(p=>p.id===myId);
 n('expRaidStart').disabled=room.running||!me;
 set('expRaidStart',(me?.ready?'準備を取り消す':'討伐開始')+'　'+room.members.filter(p=>p.ready).length+' / '+room.members.length);
 hero.disabled=room.running;heroArt();hard.disabled=room.host!==myId||room.running;hard.value=room.hard?'hard':'normal';if(!room.running&&scene==='expedition-game'&&state?.status==='running')setup()}
 if(m.type==='snapshot'){K.hydrateRaid(m.state.boss?.attack);if(scene!=='expedition-game'&&m.state.status==='running')start(m.state);else if(scene==='expedition-game'){
  if(kind==='raid'&&state?.form!==m.state.form){
   raidMotion.warm(m.state,state);clear();loadRaidArt();expMusicStage=[1,5,4,6][m.state.form];playBattle(m.state)
  }
  state=m.state
 }}
 if(m.type==='error')set('expStatus',m.message)};s.onclose=()=>{if(socket!==s)return;socket=null;room=null;closeInvite();setup();set('expStatus',myId!=='solo'?'接続が切れました。「前回のレイドに戻る」で90秒以内に戦闘へ復帰できます。':'部屋に参加できませんでした。満員・有効期限・通信状況を確認してください。')};s.onerror=()=>set('expStatus','通信できませんでした')}
 n('expCreate').onclick=()=>connect(true);n('expJoin').onclick=()=>connect(false,n('expCode').value.trim().toUpperCase());n('expRecent').onclick=()=>{const v=recent();if(v){n('expCode').value=v.code;connect(false,v.code)}};n('expRaidBack').onclick=()=>{disconnect();setup()};n('expRaidStart').onclick=()=>send({type:'start',ready:!room?.members.find(p=>p.id===myId)?.ready});n('expShowQR').onclick=n('expBattleInvite').onclick=openInvite;n('expQrClose').onclick=closeInvite;n('expInviteDialog').addEventListener('close',clear);
 async function copyInvite(source,status){try{await navigator.clipboard.writeText(n(source).value);set(status,'招待URLをコピーしました')}catch{n(source).select();set(status,'招待URLをコピーしてください')}}
 n('expCopy').onclick=()=>copyInvite('expInvite','expStatus');n('expQrCopy').onclick=()=>copyInvite('expQrURL','expQrStatus');
 const map={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'jump',ArrowDown:'down',s:'down',' ':'jump',f:'jump',g:'attack',h:'heavy',t:'special',y:'guard',r:'grab'};
 window.addEventListener('keydown',e=>{if(scene!=='expedition-game'||finale||window.brawlExitGuard?.open||n('expInviteDialog').open)return;const a=map[e.key]||map[e.key.toLowerCase()];if(a){e.preventDefault();if(state?.tower&&!e.repeat&&(a==='jump'||a==='up'))jumpTap=true;keys[a]=true}});
 window.addEventListener('keyup',e=>{const a=map[e.key]||map[e.key.toLowerCase()];if(a)keys[a]=false});
 const stick=n('expStick'),held=new Map();
 function release(id){
  const h=held.get(id);if(!h)return;
  held.delete(id);
  if(id===pointer){pointer=null;touch.x=touch.y=0;n('expKnob').style.transform=''}
  else touch[h.action]=[...held.values()].some(v=>v.action===h.action);
  try{if(h.el.hasPointerCapture?.(id))h.el.releasePointerCapture(id)}catch{}
 }
 function move(e){
  if(pointer!==e.pointerId)return;
  const r=stick.getBoundingClientRect();
  if(!r.width||!r.height||!Number.isFinite(e.clientX+e.clientY)||e.pointerType==='mouse'&&!e.buttons){release(pointer);return}
  const x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);
  touch.x=Math.max(-1,Math.min(1,x));touch.y=Math.max(-1,Math.min(1,y));
  n('expKnob').style.transform='translate('+touch.x*24+'px,'+touch.y*24+'px)'
 }
 let checkMusic=0;
 function resumeSong(){if(expMusicStage!==null&&battleMusic?.paused)syncBattleMusic(true)}
 for(const ev of ['pointerdown','pageshow','focus'])window.addEventListener(ev,resumeSong,true);
 const active=()=>!window.brawlExitGuard?.open&&!expeditionPaused&&!film&&scene==='expedition-game'&&!waiting&&!finished&&!n('expInviteDialog').open;
 for(const el of [stick,...document.querySelectorAll('#expTouch button[data-exp-act]')]){
  el.addEventListener('pointerdown',e=>{
   if(!active())return;
   e.preventDefault();
   const id=e.pointerId;
   if(el===stick&&pointer!==null){
    const old=held.get(pointer);
    if(!e.isPrimary&&pointer!==id&&old?.captured&&stick.hasPointerCapture(pointer))return;
    release(pointer)
   }
   release(id);
   const h={el,action:el.dataset.expAct,type:e.pointerType};
   held.set(id,h);
   try{el.setPointerCapture(id);h.captured=el.hasPointerCapture(id)}catch{}
   if(el===stick){pointer=id;move(e)}else{touch[h.action]=true;if(state?.tower&&h.action==='jump')jumpTap=true}
  },{passive:false});
  el.addEventListener('lostpointercapture',e=>{if(e.target===el)release(e.pointerId)});
  el.addEventListener('touchstart',e=>{
   for(const h of held.values())if(h.el===el&&h.finger==null&&e.changedTouches.length)h.finger=e.changedTouches[0].identifier
  },{passive:true})
 }
 document.addEventListener('pointermove',move,{capture:true,passive:true});
 for(const t of ['pointerup','pointercancel'])document.addEventListener(t,e=>release(e.pointerId),true);
 for(const t of ['touchend','touchcancel'])document.addEventListener(t,e=>{
  const live=Array.from(e.touches||[]);
  for(const [id,h] of held)if(h.type==='touch'&&(!live.length||h.finger!=null&&!live.some(f=>f.identifier===h.finger)))release(id)
 },{capture:true,passive:true});
 for(const event of ['pagehide','orientationchange'])window.addEventListener(event,clear);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){clear();if(finale&&!finale.audio.paused)n('finalPause').click()}
 });
 function interrupt(){if(active()&&kind==='raid')send({type:'input',input:K.blank()});clear()}
 window.addEventListener('blur',interrupt);
 function gameplay(e){
  return (scene==='game'||active())&&!e.target?.closest?.('input,textarea,select,[contenteditable=true],dialog,#expResult,#resultStats')
 }
 for(const event of ['gesturestart','gesturechange','gestureend','dblclick','contextmenu','selectstart','dragstart']){
  document.addEventListener(event,e=>{if(gameplay(e)&&e.cancelable)e.preventDefault()},{capture:true,passive:false})
 }
 for(const event of ['touchstart','touchmove'])document.addEventListener(event,e=>{
  if(gameplay(e)&&e.cancelable&&(e.target?.closest?.('#expTouch,#expCanvas')||e.touches?.length>1))e.preventDefault()
 },{capture:true,passive:false});
 function input(){if(window.brawlExitGuard?.open||n('expInviteDialog').open)return K.blank();let i={...touch};i.y=touch.y||(keys.down?1:0)-(keys.up?1:0);i.x=touch.x||(keys.right?1:0)-(keys.left?1:0);if(keys.up&&!keys.special)i.jump=true;for(const a of ['jump','attack','heavy','special','grab','guard'])i[a]=i[a]||!!keys[a];return crowns.take(2,i)}
 const skies=[];
 function fallbackSky(i){
  if(typeof Image==='undefined')return;
  if(!skies[i]){
   const img=skies[i]=new Image();
   img.onload=invalidateFrame;
   img.src=i?'./gathering-hall.webp':'./eternal-night.webp'
  }
  return skies[i]
 }
 const tau=Math.PI*2,ink='#0a0c1b',bone='#fff1cb';
 function path(d,fill,stroke,w=1){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}}
 function orb(x,y,r,col,stroke,w=1){c.beginPath();c.arc(x,y,r,0,tau);if(col){c.fillStyle=col;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}}
 // Reuse small radial textures for large washes. No per-frame allocation
 // for the seven drifting lights or the two giant forms.
 const washes=new Map();
 function glow(x,y,r,col){
  if(kind==='story'&&r>=90&&typeof OffscreenCanvas==='function'){
   let tex=washes.get(col);
   if(!tex){
    if(washes.size===8)washes.clear();
    tex=new OffscreenCanvas(128,128);
    const ctx=tex.getContext('2d');
    const g=ctx.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);washes.set(col,tex)
   }
   c.drawImage(tex,x-r,y-r,r*2,r*2);return
  }
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function seal(x,y,r,spin,col,N){
  c.save();c.translate(x,y);c.rotate(spin);orb(0,0,r,null,col,1);orb(0,0,r*.89,null,col);
  for(let i=0;i<N;i++){c.rotate(tau/N);path('M-5 '+(-r)+' l5 -13 5 13 -5 9Z',ink,col);c.fillStyle=col;c.fillRect(-.6,-r*.86,1.2,6)}
  c.restore()
 }
 const raidMotion=createRaidMotion(K,quiet,invalidateFrame,createRaidRig(K),arcana);
 let subFrame=0,drawAt=0;
 let deathStart=null,deathFrame=null;
 function releaseMotion(){backdrop=null;washes.clear();raidMotion.release();deathStart=deathFrame=null}
 const raidImages=[];
 function loadRaidArt(only){
  if(typeof Image!=='function')return;
  K.raidBosses.forEach(({art},i)=>{
   if(raidImages[i]||(only!=null&&only!==i))return;
   const img=raidImages[i]=new Image();
   img.decoding='async';img.onload=invalidateFrame;
   img.onerror=()=>{raidImages[i]=null};
   img.src='/eldias/raid/'+art+'.webp';
  })
 }
 const raidSize=[260,286,342,374];
 function paintRaidBoss(s,b,col,t,ghost){
  const img=raidImages[s.form];
  const a=b.attack,size=raidSize[s.form],wind=a?.t?1-a.t/a.total:0;
  const offset=subFrame&&a?K.raidTravel(s.form,b,a,subFrame):null;
  c.save();c.translate(offset?.x??b.x,offset?.y??b.y);
  // The two halves of the god must stay on the same side of the screen.
  c.scale(s.summit?1:-b.face,1);
  if(deathFrame!=null)c.globalAlpha=Math.min(1,(58-deathFrame)/22);
  if(!ghost){
   const roar=s.frame-b.roarAt;
   if(roar>=0&&roar<160&&!quiet.matches){
    for(const offset of [0,55,110]){
     const r=(roar+offset)%165;
     orb(0,-size*.64,r*1.9,null,col+'75',5-r/36)
    }
   }
   glow(0,-size*.52,size*.72,col+'4d');
   if(s.summit&&!quiet.matches&&deathFrame==null){
    for(let i=0;i<3;i++){
     const theta=i*tau/3+(quiet.matches?0:t*.014);
     const x=Math.cos(theta)*176,y=-184+Math.sin(theta)*118;
     const tint=K.raidBosses[i].color;
     glow(x,y,65,tint+'ad');seal(x,y,23,theta,tint,6);orb(x,y,7,bone,tint)
    }
   }
   if(wind>0){
    seal(0,-size*.51,size*(.44+wind*.09),quiet.matches?0:t*.012,col+'ad',12);
    glow(0,-size*.48,94+70*wind,col+'66')
   }
  }
  if(!raidMotion.draw(c,s,b,size,img,deathFrame,subFrame)){c.restore();return false}
  if(!ghost){
   c.globalCompositeOperation='lighter';
   if(s.summit&&wind)glow(0,-size*.54,22+wind*30,'#67faff77');
   if(b.flash)glow(0,-size*.35,size*.42,'#ffbb6c99');
   if(!quiet.matches)for(let i=0;i<14+6*b.phase;i++){
    const v=((t+i*31)%98+98)%98/98;
    c.globalAlpha=Math.sin(v*tau/2)*.86*(deathFrame==null?1:1-deathFrame/58);
    const dx=Math.sin(i*91+v)*size*.51;
    c.fillStyle=i%3?col:bone;c.fillRect(dx,-size*v,2,2+5*wind)
   }
  }
  c.restore();return true
 }
 function raidIntro(s,col){
  const left=s.intro;
  if(!left)return;
  const img=raidImages[s.form],age=Math.max(0,(s.summit?132:96)-left);
  c.save();
  c.globalAlpha=quiet.matches?1:Math.min(1,(age+4)/12,left/18);
  const grad=c.createLinearGradient(0,0,960,0);
  grad.addColorStop(0,'#040711fc');grad.addColorStop(.58,'#05091cef');grad.addColorStop(1,'#060b1f88');
  c.fillStyle=grad;c.fillRect(0,0,960,540);
  if(img?.naturalWidth){
   glow(740,220,410,col+'85');
   const w=quiet.matches?524:492+age*.47;
   c.drawImage(img,(s.summit?747:716)-w/2,13,w,w);
   if(s.summit){
    const veil=c.createLinearGradient(399,0,593,0);
    veil.addColorStop(0,'#05091ce0');veil.addColorStop(1,'#05091c00');
    c.fillStyle=veil;c.fillRect(399,0,194,540)
   }
  }
  c.textAlign='left';c.fillStyle=col;c.font='bold 23px serif';
  c.fillText(['I    /    III      熔炉の門','II    /    III      星の祭壇','III    /    III      第七鐘楼','FINAL      天頂の祭壇'][s.form],80,182);
  c.fillRect(80,204,352,2);
  c.fillStyle=bone;c.font='bold 41px serif';c.fillText(s.boss.name,78,260,412);
  c.font='21px sans-serif';c.fillStyle='#dbe5f0';
  c.fillText(s.summit?'最後の決戦　・　全員 3 ストックで再出撃':s.form?'前戦突破　・　全員 3 ストックで再出撃':'討伐開始　・　各戦 3 ストック',80,311,380);
  c.restore()
 }
 function raidStrike(b,a,col,t){
  const key=a.type,wind=!a.age;
  const lanes=['storm','shower','zenith','caldera','rifts'].includes(key);
  c.save();
  if(lanes){
   const rising=key==='caldera'||key==='rifts';
   const y=rising?(key==='rifts'?238:166):36;
   const r=key==='zenith'?55:rising?36:32;
   for(const [i,x] of a.lanes.entries()){
    if(a.age>(key==='zenith'?58:i*5+(rising?30:32)))continue;
    const paint=c.createLinearGradient(0,y,0,388);
    paint.addColorStop(0,col+'0a');paint.addColorStop(1,col+'68');
    c.fillStyle=paint;c.fillRect(x-r,y,r*2,388-y);
    c.fillStyle=bone;c.fillRect(x-r,384,2*r,4);
    if(wind)seal(x,rising?360:100,r*.64,t*.035,col,6)
   }
  }else if(wind){
   // Sample the authoritative path without moving the boss or its target.
   const tracks=[];
   for(let age=1;age<=a.len;age+=2){
    const pts=K.sampleRoyal(b,a,age).points;
    if(key==='gaze'){
     tracks.push(pts);break
    }
    if(key==='vault'||key==='descent'){
     if(age===31)tracks.push([[a.x,373,78]]);
     if(age<=37)continue
    }
    pts.forEach((pt,i)=>{(tracks[i+(key==='descent'?1:0)]??=[]).push(pt)})
   }
   c.lineCap=c.lineJoin='round';
   for(const line of tracks){
    if(!line?.length)continue;
    const [x,y,r]=line[0];
    c.beginPath();c.moveTo(x,y);
    for(const [xx,yy] of line)c.lineTo(xx,yy);
    c.strokeStyle='#fe6d4844';c.lineWidth=2*r;c.stroke();
    c.strokeStyle='#ffe0acdd';c.lineWidth=2;c.stroke();
    const end=line[line.length-1];orb(end[0],end[1],end[2],null,'#ffdb98',2)
   }
   if(['toll','halo'].includes(key)){
    const safe=key==='toll'?a.from:a.x;
    c.fillStyle='#51f6c54d';c.fillRect(safe-56,302,112,85);
    c.save();c.translate(safe,327);path('M-13 -5L0 6 13 -5',null,'#afffce',4);c.restore()
   }
  }
  if(wind){
   const progress=1-a.t/a.total;
   c.fillStyle='#070e1c';c.fillRect(346,39,268,6);
   c.fillStyle=col;c.fillRect(346,39,268*progress,6)
  }else if(key==='gaze'||key==='cleave'){
   const points=a.points;
   if(key==='cleave'&&!quiet.matches){
    for(let dt=Math.min(a.age-1,7);dt>=1;dt--){
     const trail=K.sampleRoyal(b,a,a.age-dt).points;
     c.beginPath();for(const [x,y] of trail)c.lineTo(x,y);
     c.globalAlpha=(8-dt)/20;c.strokeStyle=col;c.lineWidth=42-dt*4;c.stroke()
    }
    c.globalAlpha=1
   }
   c.lineCap='round';
   if(key==='cleave'&&a.raidForm===0){
    const [x,y]=points.at(-1);
    glow(x,y,60,col+'ac');
    if(!quiet.matches)arcana.stamp(c,16,x,y,116,116,K.raidAxe(a.age).angle,.84,-b.face)
   }else for(const [width,shade] of [[60,col+'60'],[33,col],[11,bone]]){
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    c.lineWidth=width;c.strokeStyle=shade;c.stroke()
   }
  }else for(const [x,y,r] of a.points){
   c.save();c.translate(x,y);glow(0,0,r*2.1,col+'c9');
   if(key==='storm'||key==='rifts'||key==='caldera'){
    const sign=key==='storm'?-1:1;
    c.scale(1,sign);
    path('M-17 120L-27 20 -10 35 0 -32 12 18 29 2 14 120Z',col,bone,2);
    path('M-6 94L0 -18 9 94Z',bone)
   }else if(key==='charge'||key==='quake'||key==='descent'||key==='vault'){
    c.scale(x<b.x?-r/32:r/32,r/32);
    path('M-55 25Q-6 7 -21 -36Q23 -18 31 19L0 29Z',col+'cc',bone,3);
    path('M-33 20L-3 -13 16 16Z',bone)
   }else{
    orb(0,0,r,col+'64',bone,2);
    seal(0,0,r*.75,t*.09,col,8);
    c.scale(r/30,r/30);
    path('M0 -30L7 -7 30 0 7 7 0 30 -7 7 -30 0 -7 -7Z',bone)
   }
   c.restore()
  }
  c.restore()
 }
 function drawTower(s,col){
  const t=s.tower,dy=t.scroll,frame=t.tick;
  if(frame<48){
   c.save();c.globalAlpha=1-frame/48;
   monarch(s,s.boss,col,s.frame);
   glow(s.boss.x,242,220,'#f6fffff0');c.restore();return
  }
  c.save();
  const light=dy/t.summit;
  const sky=c.createLinearGradient(0,0,0,540);
  sky.addColorStop(0,'#f8ab60aa');sky.addColorStop(1,'#4d2c51a1');
  c.globalAlpha=light;c.fillStyle=sky;c.fillRect(0,0,960,540);c.globalAlpha=1;
  for(const side of [-1,1]){
   c.save();c.translate(side===1?0:960,0);c.scale(side,1);
   for(let i=-1;i<=2;i++){
    const y=i*265+dy%265;
    c.save();c.translate(0,y);
    path('M0 0H88V265H0Z','#111723','#62637a',2);
    path('M6 8H73V257H6Z','#1f283b','#555770');
    path('M8 0H96L86 13H0 M89 90 Q115 20 208 -23 Q120 1 89 47Z','#12172b','#90755e');
    path('M14 32H62V224H14Z','#101625','#4e5463');
    path('M37 51L51 130 37 202 23 130Z','#252941','#b08a58',2);
    glow(38,128,58,col+'88');orb(38,128,7,bone);c.restore()
   }
   c.restore()
  }
  if(frame>=138&&frame<194){
   for(let i=0;i<9;i++){
    const f=frame-138;
    c.save();c.translate(144+84*i,388+dy+f*f*(.09+.03*(i%4)));
    c.rotate((i-4)*.02*f);
    path('M-41 0H41L29 22 5 47 -32 25Z','#191827','#ff8356',3);
    c.restore()
   }
  }
  if(!quiet.matches)for(let i=0;i<28;i++){
   const y=(i*67+frame*(1.9+i%4)+dy)%630-40;
   c.save();c.translate(96+(i*197)%764,y);c.rotate(i+frame*.013);
   c.scale(.38+i%6*.13,.38+i%4*.17);
   path('M-18 9L-11 -8 8 -12 19 3 3 12Z','#14192d','#81715f');c.restore()
  }
  for(const pl of t.platforms){
   const {i,x,y,w,top}=pl;
   c.save();c.translate(x,y);
   const color=top?'#ffda87':i?col:'#ff8356';
   if(!i){
    for(let j=0;j<9;j++){
     const fall=Math.max(0,frame-52-j*5);
     c.save();c.translate(j*84+42,Math.min(11,fall*.2));c.rotate(Math.sin(j*39)*fall*.002);
     path('M-41 0H41L29 22 5 47 -32 25Z','#191827','#996243',2);
     c.fillStyle=color;c.fillRect(-41,0,82,4);c.restore()
    }
   }else{
    c.fillStyle='#101420';c.fillRect(0,0,w,19);
    c.fillStyle='#54465a';c.fillRect(4,7,w-8,6);
    c.fillStyle=color;c.fillRect(0,0,w,4);
    for(const k of [17,w/2,w-17]){
     c.save();c.translate(k,11);path('M-14 1L0 21 14 1 0 -7Z',ink,'#b69564',2);
     path('M-5 2L0 10 5 2 0 -3Z',color);c.restore()
    }
   }
   if(top){
    c.translate(w/2,-56);glow(0,0,145,'#ffd475c0');seal(0,0,52,frame*.014,'#ffdb89',12);
    path('M-32 22Q-22 10 -22 -15Q0 -56 22 -15Q22 10 32 22Z','#dd9e4a',bone,3);
    path('M-29 18H29M-20 -6H20',null,'#744127',4);orb(0,28,6,bone)
   }
   c.restore()
  }
  const haze=c.createLinearGradient(0,444,0,540);
  haze.addColorStop(0,'#f7542700');haze.addColorStop(1,'#f75427aa');
  c.fillStyle=haze;c.fillRect(0,444,960,96);
  c.restore()
 }
 function fusing(s){return !!s.summit&&s.intro>132}
 function raidMusic(s){
  if(fusing(s))return '/eldias/raid/fusion.mp3';
  const fury=s.tower||s.boss.phase===3&&s.frame-s.boss.roarAt>=290;
  return '/eldias/raid/'+K.raidBosses[s.form].art+(fury?'-fury':'')+'.mp3'
 }
 function followRaid(s){
  if(s.status!=='running')return;
  if(battleTrack?.theme!==raidMusic(s))playBattle(s);
  if(battleTrack&&battleMusic){
   if(fusing(s)){
    battleMusic.loop=false;
    const pos=(672-s.intro)/60;
    if(battleMusic.readyState>=1&&Math.abs(battleMusic.currentTime-pos)>.32)battleMusic.currentTime=pos;
    return
   }
   const rate=s.tower?1.12:s.boss.phase===2?1.08:s.boss.phase===3?1.1:1;
   if(battleMusic.playbackRate!==rate){
    battleMusic.preservesPitch=true;battleMusic.playbackRate=rate
   }
  }
 }
 let backdrop=null;
 function distant(s,col,t,id){
  c.fillStyle='#151830';c.fillRect(0,0,960,540);
  const painted=realm(c,id,t),img=painted?null:fallbackSky(s.kind==='raid'||s.chapter?0:1);
  if(!painted&&img?.naturalWidth){const z=Math.max(1000/img.width,565/img.height);c.drawImage(img,480-img.width*z/2+Math.sin(t*.004)*13,270-img.height*z/2,img.width*z,img.height*z)}
  c.fillStyle=painted?'#050b1814':'#080d20aa';c.fillRect(0,0,960,540);glow(490,310,435,col+'44');
  if(!s.tower)livingWorld.horizon(c,id===6?11:id===7?0:id>=8?id+4:id,t,s.form);
  const g=c.createLinearGradient(0,245,0,540);g.addColorStop(0,'#11193300');g.addColorStop(.55,col+'21');g.addColorStop(1,'#05091a');c.fillStyle=g;c.fillRect(0,245,960,295);
  for(let j=0;j<1;j++){c.save();c.globalAlpha=.09;for(let i=0;i<6;i++)glow(((i*249+t*(.18+j*.19))%1510)-220,340+j*64+17*Math.sin(i+t*.02),190,col+'88');c.restore()}
  for(let side of [-1,1]){
   c.save();c.translate(side===1?0:960,0);c.scale(side,1);
   path('M0 0H175 Q41 35 38 214 L47 217 43 242 32 247 39 540H0Z','#080c19');
   path('M14 205 Q21 45 154 0 M30 240 L32 435',null,'#977e6055',2);
   for(let i=0;i<16;i++){let x=187-i*7,y=i*12;c.save();c.translate(x,y);c.rotate(.45);c.strokeStyle='#070b16';c.lineWidth=3;c.beginPath();c.ellipse(0,0,4,10,0,0,tau);c.stroke();c.restore()}
   path('M74 188L94 210 75 260 57 210Z',ink,'#877659',2);glow(75,219,43,col+'aa');path('M75 200L82 216 75 240 67 216Z',bone,col);c.restore()
  }
 }
 // The landscape drifts by a fraction of a pixel per tick. Reuse two
 // intervening frames. Never cache platforms, fighters, tells or effects.
 function scenery(s,col,t){
  const id=s.kind==='raid'?K.raidBosses[s.form].realm:s.chapter?6:s.encounter==='gate'?4:nightWorld.journeys[s.players[0].fighter].region.realm;
  if(s.kind==='story'&&typeof OffscreenCanvas==='function'){
   if(!backdrop){
    const layer=new OffscreenCanvas(960,540);
    backdrop={layer,ctx:layer.getContext('2d'),tick:-Infinity}
   }
   if(!backdrop.ctx||backdrop.ctx.isContextLost?.()){
    distant(s,col,t,id);backdrop=null
   }else{
    if(backdrop.id!==id||backdrop.col!==col||t<backdrop.tick||t-backdrop.tick>=3){
     const target=c;
     try{c=backdrop.ctx;distant(s,col,t,id)}finally{c=target}
     backdrop.id=id;backdrop.col=col;backdrop.tick=t
    }
    c.drawImage(backdrop.layer,0,0)
   }
  }else distant(s,col,t,id);
  for(let i=0;i<32;i++){let x=(i*227+t*.18)%986+Math.sin(t*.017+i)*12,y=540-(i*93+t*(.21+i%6*.12))%540;c.globalAlpha=.46+.39*Math.sin(t*.04+i);orb(x,y,i%5*.36+.35,i%3?col:bone)}c.globalAlpha=1;
  c.save();
  if(s.tower&&s.tower.tick>=48){c.restore();drawTower(s,col);return}
  if(s.kind==='story'){c.translate(480,0);c.scale(540/756,1);c.translate(-480,0)}
  path('M102 388H858L840 414 732 432 682 481 581 457 480 530 350 452 222 439 119 409Z',ink,'#79624c',2);
  for(let i=0;i<18;i++){c.save();c.translate(123+42*i,390);path('M-21 0H21L16 16 0 27 -16 16Z',i%2?'#242132':'#302b37','#826854');path('M-7 10L0 2 7 10 0 19Z',ink,col+'88');c.restore()}
  seal(480,433,47,t*.004,col+'66',12);path('M103 390H857',null,col,5);path('M103 387H857',null,bone,2);c.restore();
  if(s.tower)drawTower(s,col)
 }
 function warning(b,a,t){
  const q=1-a.t/a.total;
  c.save();c.strokeStyle='#ff8586';c.lineWidth=1.6;
  const zone=(x,y,w,h,p=q)=>{
   c.fillStyle='rgba(232,23,55,'+(.14+p*.18)+')';c.fillRect(x,y,w,h);c.strokeRect(x,y,w,h);
   c.fillStyle='#ffb095';c.fillRect(x+w*(1-p)*.5,y+h-4,w*p,4);
   c.beginPath();c.moveTo(x+w/2-6,y+h-16);c.lineTo(x+w/2,y+h-10);c.lineTo(x+w/2+6,y+h-16);c.stroke()
  };
  const art=K.techniques[a.type];
  if(art){
   // One compound path keeps intersecting warning discs equally translucent.
   c.beginPath();
   for(let f=1;f<=a.len;f++)for(const [x,y,r] of K.royalPath(a,b.face,f)){
    c.moveTo(x+r,y);c.arc(x,y,r,0,Math.PI*2)
   }
   c.fillStyle='rgba(255,37,64,'+(.18+q*.22)+')';c.fill();
   c.fillStyle='#180816de';c.fillRect(370,57,220,39);c.textAlign='center';c.fillStyle=bone;
   c.font='bold 23px "Yu Mincho",serif';c.fillText(art.name,480,85);
   c.fillStyle='#ff866a';c.fillRect(480-110*q,96,220*q,3);
   c.restore();return
  }
  if(a.type==='fall'||a.type==='torrent'){
   a.lanes.forEach((x,i)=>{
    const delay=a.type==='torrent'?i*8:0;
    if(a.age>delay)return;
    const p=(a.total-a.t+a.age)/(a.total+delay);
    zone(x-35,0,70,388,p);
    seal(x,66,17+9*p,t*.03,'#ff9687',6)
   })
  }
  if(!a.age){
   if(a.type==='dive')zone(a.x-78,308,156,80);
   if(a.type==='wave')zone(72,342,816,46);
   if(a.type==='rush')zone(Math.min(a.from,a.x)+19*b.face-46,302,Math.abs(a.x-a.from)+92,86);
   if(a.type==='slash')zone(b.x+(b.face>0?-30:-160),176,190,212);
   if(a.type==='pounce'||a.type==='wheel'){
    const leap=a.type==='pounce';
    for(const dir of leap?[1]:[-1,1]){
     c.beginPath();
     for(let i=0;i<=56;i++){
      const f=i/56;
      const x=leap?a.from+(a.x-a.from)*f*f*(3-2*f)+18*b.face:a.from+796*dir*f;
      const y=leap?353-416*f*(1-f):352-94*Math.abs(Math.sin(f*3*Math.PI));
      c.lineTo(x,y)
     }
     c.lineWidth=leap?84:60;c.strokeStyle='#fa254533';c.stroke();
     c.setLineDash([10,7]);c.lineDashOffset=-t;c.lineWidth=2;c.strokeStyle='#ff907d';c.stroke();c.setLineDash([])
    }
   }
  }
  c.restore()
 }
 function mantle(b,col,t,u,w){
  const raid=b.style==='abyss',beast=b.style==='beast',v=b.variant;
  if(raid){
   // Jointed tendrils with tapering spines on either side of the eye.
   for(const side of [-1,1])for(let n=0;n<3;n++){
    c.save();c.scale(side,1);c.translate(13,-44-n*10);
    c.rotate(-n*.48+.29+Math.sin(t*.053+n+side)*.21-w*.55+Math.sin(u*Math.PI)*.63);
    for(let j=0;j<8;j++){
     const r=9-j*.87;
     c.rotate(.19*Math.sin(t*.066-j*.57+n)+.065*(n-1));
     path('M-1 '+(-r)+' Q5 '+(-r-2)+' 13 '+(1-r)+' L13 '+(r-1)+' Q4 '+r+' -1 '+r+'Z',j%2?'#211e36':'#15162d',col+'b0',.65);
     if(j%2===0)path('M2 '+(-r)+'l-4 -10 11 10Z',bone,ink,.7);
     c.translate(12,0)
    }
    path('M-1 -4Q11 -7 20 -18Q14 1 -1 5Z',bone,col);c.restore()
   }
  }
 }
 function clash(b,t,col){
  if(!b.stock&&(b.poise||b.stagger)){
   const x=Math.max(76,Math.min(884,b.x)),y=state.kind==='raid'?Math.max(58,b.y-raidSize[state.form]-10):b.style==='abyss'&&state.kind==='story'?48:Math.max(62,b.y-(b.style==='knight'&&state.kind==='story'?174:b.r*2.38+18));
   const ratio=b.stagger?b.stagger/(b.staggerTime||(state.hard?64:94)):b.poise/b.limit;
   c.fillStyle='#090c1edb';c.fillRect(x-58,y-4,116,8);
   c.fillStyle=b.stagger?'#fff1b4':col;c.fillRect(x-56,y-2,112*Math.min(1,ratio),4);
   for(let j=-1;j<=1;j++){c.fillStyle=ink;c.fillRect(x+28*j,y-2,2,4)}
   if(b.stagger&&state.kind!=='story'){
    seal(b.x,b.y-65,52+8*Math.sin(t*.1),t*.06,'#ffdb91',8);
    glow(b.x,b.y-55,105,'#ffbc573d')
   }
  }
  const hit=b.impact;if(!hit)return;
  if(quiet.matches&&state.kind==='story'&&!b.stock){
   orb(hit.x,hit.y,24,null,'#fff5ce',2);return
  }
  const f=1-hit.life/12;c.save();c.translate(hit.x,hit.y);c.scale(hit.dir,1);
  c.globalAlpha=1-f;glow(0,0,89,'#fff6c6b0');orb(0,0,21+64*f,null,'#fff5ce',3*(1-f)+.5);
  for(let j=0;j<15;j++){
   c.rotate(2.4);const d=16+j*3;
   path('M'+(d*f)+' -2 L'+(d*(1.4+f))+' 0 L'+(d*f)+' 3Z',j%2?bone:col)
  }
  c.restore()
 }
 // Atlas coordinates in source pixels. Each pose has its own ground anchor,
 // display scale and luminous detail (sword, jewel, or exposed heart).
 const royalFrames={
  knight:[
   [0,0,603,632,290,611,.236,565,465],
   [621,0,633,632,925,610,.236,1184,128],
   [0,669,703,585,255,1205,.25,693,788],
   [706,728,548,526,967,1171,.24,1163,827]],
  beast:[
   [0,0,613,540,327,508,.273,449,282],
   [617,0,637,531,942,501,.28,1014,448],
   [0,657,652,485,334,1081,.295,450,892],
   [654,548,600,706,955,1235,.255,1047,753]],
  abyss:[
   [0,0,624,624,322,611,.48,383,304],
   [632,0,622,622,963,610,.49,993,346],
   [0,652,646,602,317,1238,.48,291,991],
   [646,626,608,628,970,1235,.49,1009,844]]
 };
 const sheets={},storyRig=createStoryRig();
 // Hold only this form, its portrait/fallback and the upcoming interlude.
 // During a transformation film.strip owns the preceding strip until endFilm.
 function clearRoyalArt(keep){
  for(const key in sheets)if(!keep?.includes(key)){
   sheets[key].onload=sheets[key].onerror=null;delete sheets[key]
  }
 }
 function loadRoyalArt(loom,form=0,transition=false){
  if(typeof Image!=='function')return;
  const base=loom?'aurelia':K.forms[form][1],rig=storyRig.keys[form+(loom?3:0)];
  const keys=[base];
  const fallback=loom?aurelia.keys(form):['stride','cast','art','break','flight'].map(prefix=>prefix+(form+1));
  if(!quiet.matches){
   if(fallback.some(name=>sheets[name]))keys.push(...fallback);
   else keys.push(rig);
   if(form<2)keys.push(loom?'loom':'film'+(form+1));
  }
  if(transition&&form)keys.push(loom?'loom':K.forms[form-1][1]);
  clearRoyalArt(keys);
  function request(key){
   if(sheets[key])return;
   const image=sheets[key]=new Image();
   image.decoding='async';
   if(key==='loom'||key.startsWith('film'))image.fetchPriority='low';
   image.onerror=()=>{
    if(sheets[key]!==image)return;
    delete sheets[key];
    if(key===rig)fallback.forEach(request)
   };
   image.onload=()=>{
    if(sheets[key]!==image)return;
    if(key===base&&waiting&&road[7]&&!n('expRoad').hidden&&n('expStage').textContent==='STAGE 08')portrait('expRight',7,false);
    invalidateFrame()
   };
   image.src=key==='loom'?'./victory/epilogue/loom.webp':'/eldias/'+key+'.webp';
   if(key===rig)image.decode?.().catch(()=>{})
  }
  keys.forEach(request)
 }
 // Hand-registered animation cels. Keep the feet on the same plane and
 // advance the walk by travelled distance, never by wall time during hitstop.
 const cycles={
  stride1:[[0,408,822,1254],[389,797,1220],218,.378],
  stride2:[[0,430,851,1254],[357,768,1191],210,.405],
  stride3:[[0,400,815,1254],[378,783,1200],225,.785],
  cast1:[[0,380,818,1254],[369,794,1200],181,.397],
  cast2:[[0,369,781,1254],[345,759,1212],210,.389],
  cast3:[[0,377,772,1254],[350,750,1184],214,.812]
 };
 const choreography={
  knight:[0,1,2,3,4,5,6,7,8],beast:[0,1,2,3,4,5,6,7,8],abyss:[0,1,2,3,4,5,6,7,8],
  lance:[0,1,3,3,3,3,7,7,8],rise:[0,1,1,1,1,1,2,4,5],
  slash:[0,1,2,3,4,5,6,7,8],claw:[0,1,2,3,4,5,7,6,7],
  palm:[0,1,2,3,4,5,7,7,8],thorn:[0,1,2,3,4,5,6,6,8]
 };
 function royalCel(b,t,ghost){
  const action=b.attack,move=action?.type||b.follow?.type,style=b.style;
  const form=style==='knight'?1:style==='beast'?2:3;
  const walk=!move&&b.gaitWeight>.14;
  if((!walk&&!move)||b.stagger||b.collapse||b.reveal>.05)return false;
  const id=(walk?'stride':'cast')+form,img=sheets[id];
  if(!img?.naturalWidth||!img.complete)return false;
  const u=action?.age?action.age/action.len:0;
  const wind=action&&!action.age?1-action.t/action.total:0;
  const back=!action&&b.follow?b.follow.left/b.follow.duration:0;
  const leap=['dive','rush','pounce','bound'].includes(move);
  if(leap&&u&&u<.94)return false;
  let frame;
  if(walk)frame=Math.floor(b.walk/(form===1?6:form===2?9:7))%9;
  else if(back){
   const recover=form===1?(move==='rise'?[5,4,3,2,1,0]:[8,8,1,1,0,0]):form===2?[8,3,2,2,1,0]:[8,8,2,1,0,0];
   frame=recover[Math.floor((1-back)*6)]
  }
  else if(leap)frame=u?1:Math.floor(wind*(form===2?4:3));
  else{
   const path=choreography[move]||choreography[style];
   const release=move==='lance' ? .16 : move==='slash' ? .98 : .76;
   const f=u?5+Math.min(3,3*u/release):5*Math.min(1,wind*1.15);
   frame=path[Math.round(f)];
   if(move==='claw'&&u)frame=action.age%11<5?7:6;
   if(move==='slash'&&u)frame=eldias.slashFrame(u);
   if(move==='lance'&&u)frame=u<.72?7:8
  }
  const [rows,feet,anchor,z]=cycles[id],row=Math.floor(frame/3),col=frame%3;
  let left=418*col,right=left+418,top=rows[row],bottom=rows[row+1];
  if(id==='cast1'&&frame===8)left=825;
  if(id==='cast2'&&frame===5)left=830;
  if(id==='cast2'&&frame===4)right=829;
  if(id==='cast1'&&frame===7)right=823;
  if(id==='stride2'){left=[0,424,846][col];right=[424,846,1254][col]}
  if(id==='stride3'&&row===0)bottom=389;
  if(id==='stride3'&&row===2)top=826;
  c.save();c.translate(b.x,b.y);
  if(!walk){
   const weight=back?-back:Math.sin(Math.PI*u)-wind*.5;
   c.translate(b.face*weight*(form===3?14:6),0);c.rotate(b.face*weight*.042)
  }
  c.scale(z*b.face,z);
  const x=left-418*col-anchor,y=top-feet[row];
  const paint=()=>c.drawImage(img,left,top,right-left,bottom-top,x,y,right-left,bottom-top);
  paint();
  if(!ghost&&b.flash&&!quiet.matches){c.globalCompositeOperation='lighter';c.globalAlpha*=b.flash/10;paint()}
  c.restore();return true
 }
 function drawArt(b,a,t,art){
  const d=b.face,col=b.style==='knight'?'#ffda77':b.style==='beast'?'#ff7344':'#cb88ff';
  for(const [x,y,r] of a.points){
   c.save();c.translate(x,y);c.scale(d*r/30,r/30);glow(0,0,57,col+'a0');
   switch(art.fx){
    case 'blade':c.rotate(a.type==='rise'?-1.96*a.age/a.len:0);path('M-55 0L-5 -8 34 0 -5 8Z',bone,col,3);break;
    case 'sword':path('M0 30L-8 -13 -22 -20 -4 -21 0 -54 5 -21 22 -20 8 -13Z',bone,col,3);break;
    case 'ring':seal(0,0,28,t*.18,col,9);orb(0,0,20,ink+'77',bone,2);break;
    case 'claw':for(let i=-1;i<=1;i++) {c.translate(0,i*13);path('M-42 -19Q48 -4 20 23Q23 2 -42 -19Z',bone,col,2);c.translate(0,-i*13)}break;
    case 'flame':path('M-62 -14Q-32 -8 -19 -26C48 -29 32 51 -61 6L-26 4Z',col,bone,2);orb(3,0,12,bone);break;
    case 'palm':path('M-59 -29Q47 -23 9 30L-5 18Q12 -17 -59 -15Z',col,bone,3);break;
    case 'thorn':path('M-18 135L-8 12 -28 -12 -7 -3 0 -30 13 32 27 19 14 55 25 135Z',ink,col,3);break;
    case 'star':c.rotate(t*.16);path('M-31 0L-7 -7 0 -31 7 -7 31 0 7 7 0 31 -7 7Z',bone,col,3);break;
    case 'void':orb(0,0,27,'#080311',col,3);seal(0,0,30,t*.15,bone,8);break
   }
   c.restore()
  }
 }
 function drawRoyal(ctx,b,t,portrait,ghost){
  if(!portrait&&!quiet.matches&&storyRig.paint(ctx,sheets,b,t,ghost))return;
  if(!portrait&&eldias.pose(ctx,b,t,ghost,sheets))return;
  if(!portrait&&royalCel(b,t,ghost))return;
  const image=sheets[b.style];
  if(!image?.naturalWidth||!image.complete)return renderKing(ctx,b,t,portrait,ghost);
  const human=b.style==='knight',beast=b.style==='beast',giant=!human&&!beast;
  const a=b.attack,move=a?.type||b.follow?.type,post=b.follow;
  const charge=a&&!a.age?1-a.t/a.total:0,u=a?.age?a.age/a.len:0;
  const recovery=post?post.left/post.duration:0,fall=b.collapse||0;
  const spell=['fall','torrent','wheel','wave'].includes(move);
  let pose=0;
  if(!portrait){
   if(fall||b.stagger)pose=human?3:beast?1:2;
   else if(b.reveal>.18)pose=human?3:beast?1:3;
   else if(a||recovery>.54){
    if(spell)pose=human?1:3;
    else if(move==='dive')pose=a&&u<.73?1:2;
    else if(move==='slash')pose=a&&u<.52?1:2;
    else pose=a&&!u?1:2
   }
  }
  const [sx,sy,w,h,px,py,scale,lx,ly]=royalFrames[b.style][pose];
  const zoom=portrait?(giant?.95:beast?1.8:1.96):1;
  const stride=portrait?0:b.gaitWeight||0;
  const breath=portrait?0:Math.sin(t*.069);
  const wind=Math.sin(Math.PI*charge/2);
  const drive=Math.sin(u*Math.PI),lean=spell?0:drive*8-wind*7+recovery*5;
  const float=human?stride*(5+Math.sin(t*.16)*2):0;
  // Follow the strike through rather than snapping upright on impact.
  const swing=human&&move==='slash'&&pose===2;
  const recoil=swing?(u?Math.sin((u-.78)*1.8):.34*recovery):0;
  const shock=b.flash||0;
  const color=human?'#ffce64':beast?'#ff5e29':'#d76aff';
  ctx.save();
  ctx.translate(b.x,b.y-float);
  ctx.scale(b.face*zoom,zoom);
  ctx.translate(lean-shock*.55,0);
  ctx.rotate(.012*breath+stride*.032+drive*.06-wind*.047+fall*.12+recoil*.38);
  ctx.scale(scale,scale*(1+breath*.012-.15*fall));
  ctx.imageSmoothingEnabled=true;
  // The trailing corner of the kneeling mantle shares the thrust's bounding box.
  if(human&&pose===2){
   ctx.beginPath();ctx.moveTo(-px,sy-py);ctx.lineTo(w-px,sy-py);
   ctx.lineTo(w-px,900-py);ctx.lineTo(620-px,975-py);
   ctx.lineTo(620-px,1254-py);ctx.lineTo(-px,1254-py);ctx.closePath();ctx.clip()
  }
  const paint=()=>ctx.drawImage(image,sx,sy,w,h,sx-px,sy-py,w,h);
  paint();
  if(!ghost){
   if(shock){
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=shock/10;paint();ctx.restore()
   }
   const pulse=(1+Math.cos(t*.13))*.5;
   glow(lx-px,ly-py,23+20*pulse+42*wind,color+'99');
   if(wind||drive)glow(lx-px,ly-py,10+16*wind,'#fff4e8cc');
   if(human&&stride>.1&&!a&&!portrait){
    ctx.globalAlpha*=stride;
    for(let i=0;i<9;i++){
     const v=((t+i*11)%38+38)%38/38;
     glow(-v*260,-6-32*Math.sin(v*Math.PI+i),12*(1-v)+1,'#ffcc78cc')
    }
   }
  }
  ctx.restore()
 }
 function royalScene(s,b,t,ghost){
  const human=b.style==='knight',beast=b.style==='beast',giant=!human&&!beast;
  const portrait=c!==canvas.getContext('2d'),a=b.attack;
  if(quiet.matches)t=0;
  const shade=human?'#ffc373':beast?'#ff572a':'#b884ff';
  const height=giant?190:human?74:53;
  const reveal=portrait||b.collapse?0:Math.min(1,(s.intro||0)/(s.form?75:84));
  if(!ghost){
   c.save();
   if(!portrait){
    const shadow=giant?105:beast?79:48;
    c.fillStyle='#08051199';c.beginPath();c.ellipse(b.x,388,shadow,8,0,0,2*Math.PI);c.fill()
   }
   c.translate(b.x,b.y-height);
   glow(0,0,giant?222:112,shade+'42');
   if(giant){
    seal(0,0,125,t*.003,shade+'88',18);seal(0,0,114,-t*.005,'#efbc7988',12);
    for(let i=0;i<24;i++){
     const angle=i*tau/24+t*.009,d=124+sinWave(i)*16;
     orb(d*Math.cos(angle),d*Math.sin(angle),i%3?1.3:2.6,'#fbdfbb')
    }
   }
   function sinWave(i){return Math.sin(i+t*.067)}
   for(let j=0;j<(giant?23:10);j++){
    const age=((j*39+t*1.34)%101+101)%101;
    c.globalAlpha=.8*Math.sin(age*.031);
    orb((giant?158:68)*Math.sin(j*4.17)+sinWave(j)*11,height-age*(giant?3:1.28),1.5,shade)
   }
   c.restore()
  }
  drawRoyal(c,{...b,reveal},t,portrait,ghost);
  if(ghost)return;
  if(a?.t&&human&&a.type==='slash'&&!sheets.knight?.naturalWidth){
   const charge=1-a.t/a.total;
   c.save();c.translate(b.x,b.y-56);c.scale(b.face,1);
   const theta=-.72-1.23*charge*charge*(3-2*charge);
   glow(12+121*Math.cos(theta),121*Math.sin(theta),8+25*charge,'#ffdc76c9');c.restore()
  }
  if(giant){
   glow(b.x,b.y-113,45,'#ebb7ff66');
   if(a?.t&&['torrent','fall'].includes(a.type))glow(b.x,b.y-181,28+38*(1-a.t/a.total),'#fb85ff88')
  }
 }
 function drawWeaver(b,t,portrait=false,intro=0){
  const k=b.style==='knight'?0:b.style==='beast'?1:2,a=b.attack;
  const charge=a&&!a.age?1-a.t/a.total:0;
  const beat=quiet.matches||portrait?0:Math.sin(t*.064);
  const height=aurelia.heights[k],cy=-height*.59;
  const col=['#ffdb89','#87f4e4','#ffe4ae'][k];
  const id=portrait||sheets[storyRig.keys[3+k]]?.naturalWidth?0:aurelia.boss(k,b,intro);
  const hovering=k===2&&!b.stagger&&!a;
  const landing=intro>12&&intro<40&&!quiet.matches;
  const depth=landing?-4*(k===2?35:61)*(40-intro)*(intro-12)/784:hovering?beat*6:0;
  c.save();c.translate(b.x,b.y+depth);c.scale(-b.face,1);
  if(portrait)c.scale(268/height,268/height);
  glow(0,cy,height*.69,col+'55');
  if(!b.stagger){
   seal(0,cy,height*(.38+.044*charge),quiet.matches?0:t*.006,col+'98',12);
   for(let j=-2;j<=2;j++){
    const x=j*27,h0=cy*.79;
    c.beginPath();c.moveTo(x,h0);c.quadraticCurveTo(x*2+beat*21,h0+19,3*x,-height*1.36);
    c.strokeStyle=j?'#ee606c6e':'#ffb2908c';c.lineWidth=1;c.stroke()
   }
  }
  c.save();
  const rigged=!portrait&&!quiet.matches&&storyRig.paint(c,sheets,b,t,false,true);
  // A late or failed bank can never hide the boss or change a hitbox.
  if(!rigged&&!aurelia.draw(c,sheets,k,id)&&!aurelia.draw(c,sheets,k,a?.age?2:charge>.16?1:0)){
   orb(0,cy,36,ink,col,3);seal(0,cy,52,t*.02,bone,8)
  }
  c.restore();
  if(charge)glow(-height*.28,cy,13+28*charge,'#ff9476e0');
  if(b.stagger){
   for(let j=-2;j<=2;j++)orb(j*11,-height*.7+6*Math.sin(t*.16+j),2.7,col)
  }
  c.restore()
 }
 function loomStrike(b,a,t){
  const fx=K.techniques[a.type].fx,light=fx==='feather'?'#a9ffef':fx==='sun'?'#ffe79b':'#ffb0ad';
  const prev=K.royalPath(a,b.face,Math.max(0,a.age-1));
  for(const [i,[x,y,r]] of a.points.entries()){
   const [px,py]=prev[i]||[b.x,b.y-77];
   c.save();c.beginPath();c.moveTo(b.x,b.y-b.r*1.38);
   c.quadraticCurveTo((b.x+x)*.5,y-57+21*Math.sin(t*.11+i),x,y);
   c.strokeStyle='#ff516599';c.lineWidth=1.5;c.stroke();
   glow(x,y,r*1.85,light+'9d');
   c.translate(x,y);c.rotate(Math.atan2(y-py,x-px));
   orb(0,0,r,'#b6224126',light+'cd',1.5);
   if(fx==='sun'){
    orb(0,0,r*.73,'#150821',light,2.7);seal(0,0,r*.84,t*.03,bone,8);
    orb(0,0,r*.27,'#fff7cc')
   }else if(fx==='feather'){
    path('M-27 0Q-4 -19 17 0Q-4 19 -27 0Z','#41babb',bone,1.7);
    path('M-35 0H15 M-13 0L-21 -8 M-5 0L-12 7',null,bone,2)
   }else if(fx==='needle'){
    path('M-48 0L-9 -6 20 0 -9 6Z','#ffcf71',bone,1.5);
    path('M-62 0H18',null,'#fff9cb',2)
   }else{
    for(let j=0;j<3;j++){
     c.rotate(tau/3);path('M-4 -3Q23 -35 19 0Q9 -14 0 4Z','#e03855',bone,1)
    }
   }
   c.restore()
  }
 }
 function loomFilm(s,u){
  const hero=s.players[0].fighter,chapter=K.lastEnemy(hero),k=s.form;
  const old=!quiet.matches&&u<.38,p=quiet.matches?.72:old?u/.38:(u-.38)/.62;
  const cut=old?k-1:k;
  c.save();c.fillStyle='#060a17';c.fillRect(0,0,960,540);
  const img=sheets.loom;
  if(img?.naturalWidth){
   const sw=img.naturalWidth/3,w=sw*(.98-.12*p);
   c.drawImage(img,(cut+.5)*sw-w/2,sw*.39-w*.235,w,w*.47,0,42,960,451);
   const g=c.createLinearGradient(0,231,0,490);g.addColorStop(0,'#07102000');g.addColorStop(1,'#070913');c.fillStyle=g;c.fillRect(0,231,960,264)
  }else drawWeaver({x:480,y:378,face:-1,style:chapter.forms[cut][1]},u*230,true);
  for(let j=0;j<11;j++){
   const y=44+j*45,dx=old?0:Math.min(500,p*735);
   for(const sign of [-1,1]){
    c.beginPath();c.moveTo(480+sign*485,y);c.lineTo(480+sign*dx,271+(y-270)*dx/500);
    c.strokeStyle='#ff77719c';c.lineWidth=1.3;c.stroke()
   }
  }
  c.textAlign='center';c.shadowColor='#000';c.shadowBlur=7;c.fillStyle='#ffe0a1';c.font='bold 34px "Yu Mincho",serif';
  c.fillText(chapter.forms[cut][0],480,395);
  c.font='22px "Yu Mincho",serif';c.fillStyle=bone;
  c.fillText(old?'赤い糸が、一本ずつほどけていく。':chapter.vow[k-1],480,451,886);
  if(!quiet.matches){c.globalAlpha=Math.max(0,1-p*9,(p-.88)/.12);c.fillStyle='#060913';c.fillRect(0,0,960,540)}
  c.restore()
 }
 function monarch(s,b,col,t,ghost=false){
  if(b.dead)return;
  if(s.kind==='story'){
   if(b.stock)renderRival(c,b,t,s.encounter==='gate',ghost);
   else if(b.loom)drawWeaver(b,t,c.canvas.width===480,quiet.matches?0:s.intro);
   else royalScene(s,b,t,ghost);
   return
  }
  if(s.kind==='raid'&&paintRaidBoss(s,b,col,t,ghost))return;
  const a=b.attack,w=a?.t?1-a.t/a.total:0,u=a?.age?a.age/a.len:0,drive=Math.sin(u*Math.PI),beast=b.style==='beast',abyss=b.style==='abyss',v=b.variant;
  const robe=b.flash?'#efe3bf':abyss?'#291f46':beast?'#472235':'#18172c';
  c.save();c.translate(b.x,b.y);c.scale(b.face*b.r/55,b.r/55);
  if(b.inv%6>2)c.globalAlpha=.54;
  const pulse=Math.sin(t*.055),lean=b.stagger?.52:b.stun?-.33:-.23*w+drive*(a?.type==='pounce'?.54:.32);
  c.translate(-w*9+drive*6,pulse*2+w*7+(b.stagger?18:0));
  c.rotate(lean);c.scale(1+w*.08,1-w*.12+drive*.07);
  mantle(b,col,t,u,w);
  glow(0,-57,93,col+'77');
  if(abyss){
   seal(0,-73,61,t*.006,col+'bb',16);seal(0,-73,49,-t*.009,'#fff0ceaa',8);
   if(s.kind==='raid')for(const d of [1,-1]){
    c.save();c.scale(d,1);
    path('M22 -71 Q107 -84 85 -151 Q131 -95 62 -54 L69 -73 33 -48Z',robe,bone,2);
    path('M43 -71 Q99 -94 90 -129 Q109 -96 43 -71Z',col);
    c.restore()
   }
   for(let i=-4;i<=4;i++){
    c.save();c.translate(0,-58);c.rotate(i*.43+Math.sin(t*.045+i)*.1+drive*i*.08);
    path('M-8 0Q-21 -36 -9 -62L-6 -39Q6 -66 0 -100 Q22 -55 9 -33L20 -48Q15 -10 0 0Z',robe,col,1);
    path('M0 -8Q9 -40 1 -78Q6 -27 -5 -12Z',col+'99');c.restore()
   }
   for(const k of [-1,1]){
    c.save();c.scale(k,1);c.translate(31,-49+10*Math.sin(t*.053+k)+drive*19);c.rotate(.28*k+w*.5);
    path('M0 -11Q12 -29 24 -22L24 -9 34 -13 29 6 11 18 -6 5Z',robe,col,1.5);
    for(let j=0;j<4;j++){c.save();c.translate(j*7,6);c.rotate((1.4-j)*(.26+w*.24));path('M-4 0L3 0Q7 18 -4 30L-2 14Z',bone,ink,1.5);c.restore()}c.restore()
   }
   path('M-33 -91L-18 -79 0 -102 18 -79 33 -91 23 -42 12 -28 0 -5 -10 -32 -22 -40Z',robe,bone,1.8);
   path('M-22 -59 Q0 -90 22 -59 Q0 -31 -22 -59Z',bone,col,2);orb(0,-60,11,col);orb(3,-60,7,ink);orb(6,-64,2.6,'white');
   for(const side of [-1,1]){
    c.save();c.scale(side,1);c.translate(23,-70);c.rotate(.35+w*.32);
    path('M-6 -2L0 -29 6 -8 15 -13 5 8Z','#452b47',bone,1);
    orb(1,-8,3,col);c.restore()
   }
   for(let j=0;j<3;j++)path('M-19 '+(-46+j*8)+' l19 11 19 -11',null,col,1);
  }
  c.restore()
 }
 // A separate, wall-clock scene. The simulation, its clock and the replay buffer stay idle.
 let film=null;
 function endFilm(){
  if(film&&state?.encounter==='king')loadRoyalArt(!!state.boss.loom,state.form);
  invalidateFrame();film=null;n('expGame').dataset.cinema='';show('expSkip',false);
  clear();last=acc=0
 }
 function startFilm(now){
  const strip=!state.boss.loom&&sheets['film'+state.form];
  loadRoyalArt(!!state.boss.loom,state.form,true);
  playBattle(state);
  clear();releaseShots();acc=0;
  const ready=!quiet.matches&&strip?.complete&&strip.naturalWidth;
  film={start:now,duration:quiet.matches?2200:state.boss.loom?4750:ready?8200:5900,strip:ready?strip:null};
  n('expGame').dataset.cinema='yes';show('expSkip',true);
  set('expEvent',K.lastEnemy(state.players[0].fighter).forms[state.form][0])
 }
 n('expSkip').onclick=()=>{if(film)endFilm()};
 window.addEventListener('keydown',e=>{
  if(film&&!window.brawlExitGuard?.open&&['Enter','Escape',' '].includes(e.key)&&!e.repeat){e.preventDefault();endFilm()}
 });
 // Nine new shots per transformation. Use the simulation-independent film
 // clock for cuts, camera movement, embers and the title reveal.
 function succession(image,third,u){
  const cuts=third?[0,.105,.195,.276,.38,.46,.57,.652,.739,1]:[0,.115,.203,.304,.395,.47,.555,.651,.74,1];
  const i=cuts.findIndex(v=>v>u)-1;
  const q=(u-cuts[i])/(cuts[i+1]-cuts[i]),ease=q*q*(3-2*q);
  const col=third?'#cb8cff':'#ffca66',sw=image.naturalWidth/3,sh=image.naturalHeight/3;
  const shot=(j,p)=>{
   const z=1.035+([2,5,8].includes(j)?1-p:p)*(j===8?.24:.116);
   const w=sw/z,h=w*.46;
   const pan=(sw-w-6)*.43*(j%2?1:-1)*(p*2-1);
   const tilt=(sh-h-6)*.38*(j===8?1-p:p-.5);
   c.drawImage(image,(j%3+.5)*sw-w/2+pan,(Math.floor(j/3)+.5)*sh-h/2+tilt,w,h,0,49,960,442)
  };
  c.save();c.fillStyle='#040409';c.fillRect(0,0,960,540);
  c.beginPath();c.rect(0,49,960,442);c.clip();
  const blend=i&&[1,2,4,6,8].includes(i)&&q<.24;
  if(blend){shot(i-1,1);c.globalAlpha=q/.24}
  shot(i,ease);c.globalAlpha=1;
  const shade=c.createRadialGradient(480,255,142,480,255,553);
  shade.addColorStop(0,'#03051300');shade.addColorStop(1,'#020210c0');c.fillStyle=shade;c.fillRect(0,0,960,540);
  for(let k=0;k<60;k++){
   const v=(k*.618+u*(1.7+k%4*.36))%1;
   const x=(k*139+u*111)%960+Math.sin(v*7+k)*33,y=498-458*v;
   c.globalAlpha=.75*Math.sin(Math.PI*v);orb(x,y,1+k%3*.47,col)
  }
  c.globalAlpha=1;
  if(i>=4&&i<=6){
   const k=(u-cuts[4])/(cuts[7]-cuts[4]);
   c.globalAlpha=.55*Math.sin(Math.PI*k);
   c.translate(480,248);c.rotate(k*3);
   for(let j=0;j<22;j++){
    c.rotate(tau/22);c.save();c.translate(40+490*((k+j*.17)%1),0);
    path('M-46 -2L0 -5 24 0 0 5Z',col);c.restore()
   }
   c.rotate(-k*3);c.translate(-480,-248)
  }
  c.globalAlpha=1;
  for(const hit of [cuts[2],cuts[5],cuts[8]]){
   const pulse=Math.max(0,1-Math.abs(u-hit)/.024);
   if(pulse){c.globalAlpha=.83*pulse;glow(480,240,710,col+'ff')}
  }
  c.globalAlpha=1;
  if(i===8){
   const v=Math.min(1,q*4);
   c.globalAlpha=v;
   const fog=c.createLinearGradient(0,310,0,490);
   fog.addColorStop(0,'#05041000');fog.addColorStop(1,'#050410fc');
   c.fillStyle=fog;c.fillRect(0,310,960,190);
   c.textAlign='center';c.shadowBlur=8;c.shadowColor='#04040b';c.fillStyle=col;
   c.font='bold 21px Georgia';c.fillText(third?'P H A S E   Ⅲ':'P H A S E   Ⅱ',480,391);
   for(const d of [-1,1])c.fillRect(480+d*110,384,d*182*v,1);
   c.font='600 46px "Yu Mincho",serif';c.fillStyle=bone;
   c.fillText(K.forms[state.form][0].split('・')[1],480,454+14*(1-v))
  }
  c.globalAlpha=Math.max(0,1-u*22,(u-.948)/.052);c.fillStyle='#030309';c.fillRect(0,0,960,540);c.restore()
 }
 function movie(now){
  const s=state,u=Math.max(0,(now-film.start)/film.duration);
  if(u>=1){endFilm();renderExpedition();return}
  if(s.boss.loom){loomFilm(s,u);return}
  if(film.strip){succession(film.strip,s.form===2,u);return}
  const third=s.form===2,t=quiet.matches?151:u*275;
  const smooth=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
  const old=!quiet.matches&&u<.36,q=quiet.matches?1:old?u/.36:(u-.36)/.64;
  const color=old?(third?'#ff8055':'#ffd68d'):(third?'#c49bff':'#ff8045');
  const style=K.forms[s.form-(old?1:0)][1],giant=style==='abyss';
  c.save();
  c.fillStyle='#070710';c.fillRect(0,0,960,540);
  c.save();c.translate(480,270);c.scale(1.16,1.16);c.translate(-480,-270);
  realm(c,old?6:third?5:1,t);
  c.restore();
  c.fillStyle='#080710aa';c.fillRect(0,0,960,540);
  const x=old?480:third?515:535,y=old?245:245;
  glow(x,y,410,color+'80');
  // The old seal breaks. Fragments reverse direction as the next body emerges.
  c.save();c.translate(x,y);
  const radius=old?190-75*smooth(q):162+76*smooth(q*1.8);
  seal(0,0,radius,t*.004,color+'85',third?18:9);
  seal(0,0,radius+15,-t*.002,'#ffedc444',24);
  for(let i=0;i<76;i++){
   const v=(i*.317+t*.002)%1,d=40+v*480,angle=i*2.4+t*.001;
   c.save();c.rotate(angle);c.translate(d,0);c.rotate(i+t*.013);
   c.globalAlpha=.85*Math.sin(v*Math.PI);
   path('M0 -11L3 2 0 6 -3 2Z',i%4?color:bone);c.restore()
  }
  c.restore();
  const z=old?(third?2:2.4)+q*.65:giant?1.24+.66*(1-smooth(q*1.65)):1.94+.62*(1-smooth(q*1.65));
  const rise=old?76*smooth(q):95*(1-smooth(q*2.4));
  c.save();c.translate(x,y+rise);c.scale(z,z);
  const body={...s.boss,style,x:0,y:giant?148:style==='knight'?70:52,face:-1,
   collapse:old?smooth(q):0,reveal:old?0:1-smooth(q*1.9),walk:t*.25,
   gaitWeight:old||giant?0:Math.sin(q*Math.PI)*.7};
  drawRoyal(c,body,t,false,false);
  c.restore();
  const shade=c.createLinearGradient(0,305,0,478);
  shade.addColorStop(0,'#04040900');shade.addColorStop(1,'#040409');
  c.fillStyle=shade;c.fillRect(0,305,960,200);
  c.fillStyle='#030407';c.fillRect(0,0,960,47);c.fillRect(0,481,960,59);
  c.textAlign='center';c.shadowBlur=9;c.shadowColor='#000';
  c.fillStyle=color;c.font='bold 22px Georgia';
  c.fillText(old?'E L D I A S':third?'P H A S E   Ⅲ':'P H A S E   Ⅱ',480,389);
  c.fillRect(170,381,184,1);c.fillRect(606,381,184,1);
  c.fillStyle=bone;c.font='600 43px "Yu Mincho",serif';
  c.fillText(old?(third?'獣の影が、空を覆う。':'王冠が、砕けた。'):K.forms[s.form][0].split('・')[1],480,449);
  c.shadowBlur=0;
  c.globalAlpha=Math.max(1-smooth(u*12),smooth((u-.91)/.09),quiet.matches?0:1-smooth(Math.abs(u-.36)*14));
  c.fillStyle='#020207';c.fillRect(0,0,960,540);c.restore()
 }
 function renderExpedition(){
  const s=state;if(!s)return;
  const b=s.boss,a=b.attack,t=s.frame-s.intro,col=s.encounter==='rival'?renderRival.color(b.variant):s.kind==='raid'?K.raidBosses[s.form].color:b.loom?['#ffb488','#53dccb','#ffd775'][s.form]:({fire:'#ff995c',slam:'#ffcf75',rain:'#baabff',rush:'#78efec',knight:'#ffd383',beast:'#ff675d',abyss:s.kind==='raid'?'#56eada':'#c19bff'})[b.style];
  if(s.kind==='raid'){
   followRaid(s);
   if(fusing(s)){
    n('expGame').dataset.cinema='yes';
    paintFusion(c,s,raidImages,quiet);return
   }
   if(n('expGame').dataset.cinema)n('expGame').dataset.cinema=''
  }
  if(s.duel){draw(s.duel,c);if(s.link)souls.paint(s,c,quiet.matches,s.link.ghost)}
  else{
  scenery(s,col,t);
  const farewell=s.kind==='raid'&&raidMotion.farewell(c,s,raidSize,raidImages);
  const royal=s.kind==='story'&&!b.stock&&!b.loom;
  const telegraph=a&&(!a.age||a.type==='torrent');
  if(a?.shots)barrage.behind(c,a,t);
  else if(royal)eldias.behind(c,b,t,sheets);
  else if(a?.age&&['pounce','rush','dive'].includes(a.type)){
   for(let i=quiet.matches&&s.encounter==='rival'?0:b.style==="abyss"?1:3;i>0;i--){
    const f=Math.max(0,(a.age-i*2)/a.len),rise=a.type==='rush'?0:a.type==='dive'?170:104;
    const progress=f*f*(3-2*f);
    const x=a.from+(a.x-a.from)*Math.min(1,progress*(a.type==='dive'?1.65:1));
    c.save();c.globalAlpha=.19/i;monarch(s,{...b,x,y:388-rise*4*f*(1-f),attack:s.encounter==='rival'?{...a,age:Math.max(1,a.age-i*2)}:a},col,t-i*2,true);c.restore()
   }
  }
  const depth=K.distanceCast(a);
  if(depth){
   c.save();
   const scale=1-depth*.55;
   c.translate(b.x+(480-b.x)*depth,b.y-175*depth);c.scale(scale,scale);c.translate(-b.x,-b.y);
   c.globalAlpha=1-depth*.32;
   monarch(s,{...b,inv:0},col,t);c.restore()
  }else if(!s.tower&&!farewell)monarch(s,b,col,t);
  const raidArt=s.kind==='raid'&&a&&K.raidArts[a.type];
  if(telegraph&&!royal&&!raidArt&&!a.shots)warning(b,a,t);
  for(const fx of b.effects||[])tacticalFX(c,{...fx,x:b.x,y:b.y-b.r*.7},t);
  if(b.fracture)barrage.cleaveSky(c,{},b.fracture);
  if(a?.shots)barrage.front(c,a,t+subFrame);
  else if(raidArt)raidStrike(b,a,col,t);
  else if(b.loom&&a?.age)loomStrike(b,a,t);
  else if(royal)eldias.front(c,b,t);
  else if(a?.age&&K.techniques[a.type])drawArt(b,a,t,K.techniques[a.type]);
  else if(a?.age&&s.encounter==='rival')renderRival.strike(c,b,a,col,t);
  else if(a?.age&&a.type==='slash'){
   const f=a.age/a.len;
   c.save();c.translate(a.from,332);c.scale(b.face,1);c.rotate(-1.95+f*f*(3-2*f)*2.34);
   path('M32 2 Q70 -33 53 -132 Q157 -84 155 1Z',col+'55');
   if(b.stock||b.style!=='knight')path('M28 0L131 -17 159 0 131 17Z',bone,col,3);
   else{
    const sweep=f*f*(3-2*f)*2.34;
    if(sheets.knight?.naturalWidth){
     glow(129,0,23,'#ffbc44cc');
     path('M21 0 L111 -4 143 0 111 4Z','#ffefb9')
    }
    for(let j=0;j<8;j++){
     const len=Math.min(.79,sweep);
     c.beginPath();c.arc(0,0,128,-len*(j+1)/8,-len*j/8);
     c.strokeStyle='rgba(255,213,133,'+(.74-.085*j)+')';c.lineWidth=15-j*1.7;c.stroke()
    }
   }
   if(b.stock||b.style!=='knight')path('M34 0L131 -8 144 0 131 8Z',col);c.restore()
  }else if(a?.age)for(let [x,y,r] of a.points){
   c.save();c.translate(x,y);glow(0,0,r*2,col+'bb');
   if(a.type==='wheel'){
    seal(0,0,r,t*.16,col,8);orb(0,0,r*.59,ink,bone,2);
    c.rotate(t*.21);path('M-29 0Q-6 -8 0 -28Q4 -6 29 0Q6 5 0 28Q-4 6 -29 0Z',bone,col,2)
   }else if(a.type==='fall'||a.type==='torrent')path('M-12 -146L0 -87 14 -146 10 -5 0 34 -12 -6Z',bone,col,4);
   else if(a.type==='dive'){
    if(r>50){
     c.scale(r/80,1);
     path('M-80 7L-42 -5 -74 -42 -21 -18 -30 -68 0 -23 32 -68 21 -18 74 -42 42 -5 80 7Z',col+'ad',bone,2);
     c.beginPath();c.ellipse(0,5,80,12,0,0,7);c.strokeStyle=bone;c.lineWidth=3;c.stroke()
    }else path('M-39 -54L0 36 39 -54 0 -8Z',col,bone,2)
   }else if(a.type==='wave'){c.scale(x<b.x?-1:1,1);path('M-92 13Q-44 9 -9 -46L-7 -14 14 -29 29 19H-91Z',col,bone,2)}
   else {c.scale(b.face,1);path('M-107 -36 Q43 -59 32 8 Q23 39 -104 42Q93 0 -107 -36Z',col+'bf',bone,2)}
   c.restore()
  }
  const team=s.tower?s.players.slice().sort((a,b)=>Number(a.id===myId)-Number(b.id===myId)):s.players;
  for(const p of team){
   if(p.down||p.dead)continue;
   for(const h of [p,p.twin]){
    if(!h||h.dead)continue;
    const f=h.f||FIGHTERS[p.fighter],fig={...h,f,i:0};c.save();
    if(h.inv%5>2)c.globalAlpha=.5;
    if(s.tower&&p.id!==myId)c.globalAlpha=.45;
    avatar(c,fig,h.x,h.y,1,h.face,t,true);
    const fx=s.pairs?.[p.id]||s.effects?.find(e=>e.owner===p.id);
    arenaFX(c,fig,{frame:t,players:[fig,b],bolts:fx?.bolts,stage:fx?.stage});
    if(h.raidIce)barrage.frozen(c,h);
    if(h.guard)orb(h.x,h.y-27,36,'#87f9ff44','#99ffff',2);
    const strike=h.attack;
    if(strike?.r&&strike.t>=strike.start&&strike.t<strike.start+strike.active){const box=hitbox(fig,strike);if(!arcana.stroke(c,fig,strike,box)){glow(box.x,box.y,box.r*1.6,'#fff6b978');orb(box.x,box.y,box.r,null,'#fffce2aa',2)}}
    c.restore()
   }
   if(s.tower){
    if(p.id===myId){
     c.save();c.translate(p.x,p.y-87);
     path('M-10 -10L0 1 10 -10Z','#8fffe4',ink,2);c.restore()
    }
    continue
   }
   if(p.id===myId){
    const f=FIGHTERS[p.fighter],role=f.role,info=f.banner?arenaMeter(p.f?p:{...p,f})?.[0]:role==='command'?SPELLS[p.spell||0].name+' '+Math.floor(p.energy)+'MP':role==='resonance'?'♪ '+(p.notes||0)+'/3':p.anchorClock?'巻戻し '+(p.anchorClock.left/60).toFixed(1):p.wind===3?'全開 ×1.2':role==='automaton'?'巻 '+(p.wind||0)+'/3':p.revenge?'×'+p.revenge.toFixed(1):role==='relic'?(p.relicTimer?'回復 '+Math.ceil(p.relicTimer/60)+'秒':'遺物 '+p.relic):role==='trap'?'結晶 '+(p.stepsLeft??3):role==='harvest'?'鉱晶 '+p.ore:p.limit>=100?'臨界 ×1.2':role==='limitblade'?'月鋼 '+Math.floor(p.limit||0):'';
    c.fillStyle=ink;c.fillRect(p.x-42,p.y-91,84,4);c.fillStyle='#ffd884';c.fillRect(p.x-42,p.y-91,.84*p.powerMeter,4);
    if(info){c.font='bold 14px sans-serif';c.textAlign='center';c.fillStyle=bone;c.fillText(info,p.x,p.y-115)}
   }
   c.font='bold 14px sans-serif';c.textAlign='center';c.fillStyle=ink;c.fillRect(p.x-44,p.y-111,88,20);c.fillStyle=p.id===myId?'#aefff8':bone;c.fillText((p.id===myId?'自分':p.label)+' '+Math.floor(p.damage)+'%',p.x,p.y-96,84);
  }
  for(const m of s.effects||Object.values(s.pairs)){
   for(const z of m.particles)orb(z.x,z.y,z.size,z.color);
   const owner=m.bolts.length&&s.effects?s.players.find(p=>p.id===m.owner):null;
   for(const z of m.bolts){
    const caster=m.players?.[z.p]?.f||FIGHTERS[owner?.fighter];
    if(homura.bolt(c,z,t)||arcana.bolt(c,z,caster,t))continue;
    if(z.style==='echoStar'){starFX(c,z);continue}if(z.style==='cart'){mountFX(c,z.x,z.y+16,t);continue}glow(z.x,z.y,z.r*3,'#62f8ffbb');orb(z.x,z.y,z.r,bone,'#6bdaff',2)}
   for(const z of m.traps)orb(z.x,z.y,9,'#ee8e44',bone);
   for(const z of m.stage?.platforms.slice(1)||[]){if(resourcePlatform(c,z))continue;c.fillStyle=col;c.fillRect(z.x,z.y,z.w,6)}
  }
  if(a?.zone)barrage.zones(c,s,a);
  if(!s.tower&&!farewell)clash(b,t,col);
  if(s.kind==='raid'&&!farewell)raidIntro(s,col);
  royalEffects({frame:t,stage:{},players:s.players.filter(p=>!p.down).map(p=>({...p,f:p.f||FIGHTERS[p.fighter],attack:p.id!==myId&&p.attack?.wheel?null:p.attack}))},c,0,0);
  }
  const squad=s.duel?.rule?s.duel.players:null;
  if(s.tower&&s.tower.tick>=48){
   set('expBossName','第七鐘楼　登頂戦');
   set('expBossHP',Math.floor(s.tower.scroll/s.tower.summit*100)+'%');
   n('expBossFill').style.width=s.tower.scroll/s.tower.summit*100+'%'
  }else{
  set('expBossName',(s.link?'魂 '+(chapter+1)+'/4　':s.kind==='story'?(chapter+1)+'/8　':s.summit?'決戦　':(s.form+1)+'/3　')+b.name+(s.chapter===1&&s.kind==='story'?'  '+['Ⅰ','Ⅱ','Ⅲ'][s.form]:''));
  set('expBossHP',s.encounter==='horde'?'撃破 '+(20-b.lives)+' / 20':s.encounter==='pair'?squad.filter(p=>p.team===1).map(p=>'P'+(p.i+1)+' '+(p.lives?Math.floor(p.damage)+'%':'×')).join('　'):b.stock?'◆×'+b.lives+'  '+Math.floor(b.damage)+'%':Math.ceil(b.hp)+' / '+b.maxHp+' HP');
  n('expBossFill').style.width=(100*(b.stock?b.lives/(b.maxLives||(s.hard?5:3)):b.hp/b.maxHp))+'%';
  }
  let sec=Math.ceil(s.remaining/60);set('expTime',Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'));
  set('expPartyHP',squad?squad.filter(p=>p.team===0).map(p=>(p.i?'P'+(p.i+1):'自分 ◆×'+p.lives)+' '+(p.lives?Math.floor(p.damage)+'%':'×')).join('　'):s.players.map(p=>(s.link?'自分 P'+(s.link.seat+1)+' '+brawlDisplayName(p.f):p.id===myId?'自分':p.label)+' ◆×'+p.lives+' '+Math.floor(p.damage)+'%'+(p.disconnected?' (再接続待ち)':'')).join('　'));const names={slash:'断罪の剣',rush:'疾駆',wave:'地を裂く波',fall:'天槍',wheel:'双輪',dive:'墜星',pounce:'牙襲',torrent:'流星雨'};
  const info=s.kind==='raid'&&a&&K.raidArts[a.type];
  const rage=s.kind==='raid'&&!s.tower&&s.frame-b.roarAt<150;
  const volley=K.raidPatterns[a?.type]||K.volleys[a?.volley];
  const role=volley?.role;
  const soloZone=a?.zone&&s.players.filter(p=>!p.down&&!p.dead&&!p.disconnected).length<2;
  const call=a?.type==='sever'?(a.age?'天地両断':a.t<=12?'今だ！　左右＋ガード':'天地両断　防御不能　輪が重なる瞬間に回避'):
   a?.type==='singularity'?'万象喰らい　中央から左右へ全力ダッシュ！':a?.zone?volley.name+'　'+(soloZone?(a.zone==='stack'?'輪の中へ':'印から離れろ'):volley.hint):b.recover?'反撃の好機':volley?
   (a.refuge?'奥義':role==='multi'?'連撃':role==='crush'?'盾削り':'吹き飛ばし')+'　'+volley.name+'　'+volley.hint:info?(a.target===myId?'▶ ':'')+info[0]+'　'+info[1]:a&&!a.age?(K.techniques[a.type]?.name||names[a.type]||'')+(s.kind==='raid'&&a.target===myId?'　狙われています':''):'';
  set('expEvent',s.kind==='raid'&&s.intro?'':s.event||(rage&&!a?'暴走　／　最終段階':b.stagger&&b.cut?'断糸　与ダメージ ×1.35':b.stagger?'体勢崩し　与ダメージ ×1.35':call));
 if(deathFrame!=null&&deathFrame<58)return;
 if(!finished&&s.status!=='running'&&expMusicStage!==null)stopSong();
 if(kind==='story'&&!finished){
   if(!s.link&&s.status==='running')capture(s,performance.now());
   if(!s.link&&s.status==='won'&&finishShot(performance.now()))return;
   if(s.status!=='running')releaseShots()
  }
 if(!finished&&s.status!=='running'){finished=true;show('expResult',true);const won=s.status==='won';if(won&&kind==='story')victoryTheme(s.players[0].fighter,false,'./victory/clear.mp3');else if(won)victoryTheme((s.players.find(p=>p.id===myId)||s.players[0])?.fighter);if(kind==='raid'){
   const music=won&&musicOdds.collection?.raid((s.players.find(p=>p.id===myId)||s.players[0]).fighter);
   set('expReturn',won?'エンディングを見る':'部屋へ戻る');set('expResultTitle',won?'討伐成功':'敗北');set('expResultText',won?'聖魔双神を討ち、第七の鐘を取り戻した。':s.tower?'鐘楼が崩れ落ちた。再び頂上へ。':'第'+(s.form+1)+'戦　'+s.boss.name+'　残りHP '+Math.ceil(s.boss.hp));
   musicOdds.collection?.present?.(n('expResultText'),music);
   show('expNext',false);show('expRetry',false);return
  }
  if(s.link){
   if(!won)preview(chapter,'loss');
   else if(chapter===3)preview(3,'end','終幕');
   else preview(chapter+1,'next','魂印共鳴');
   return
  }
  if(!won){run.settle(s);retries++;preview(chapter,'loss','巡礼スコア　'+fmt(tally.reduce((a,v)=>a+v,0))+'　·　3ストック／0％で再挑戦');return}
  results(s)
 }}
 n('expReplay').onclick=()=>{
  if(kind!=='story'||n('expReplay').hidden||finale)return;
  ending({kind:'story',players:[{fighter:Number(hero.value)}]},()=>{waiting=false})
 };
 let finale=null;
 function closeFinale(complete=false){
  if(!finale)return;
  const {audio,done,timer,reel}=finale;
  finale.dispose();reel?.remove();
  finale=null;clearInterval(timer);audio.pause();audio.removeAttribute('src');
  n('expFinale').close();n('expFinale').classList.remove('cinema');
  if(complete)done()
 }
 function ending(s,done){
  if(finale)return;
  stopResultMusic();stopSong();clear();waiting=true;
  const raid=s.kind==='raid',lead=s.players[0],lore=arenaLore[K.names[lead.fighter]];
  const id=lead.fighter,name=brawlDisplayName(FIGHTERS[id]);
  const raidReel=raid?mountRaidEnding(n('finalPage'),s,quiet):null;
  const roll=raidReel?.roll??storyReel(name,K.foes[id][1],lore,memories[id],K.lastEnemy(id).vow,id-36);
  const dlg=n('expFinale'),cast=n('finalCast'),audio=new Audio(raid?'./victory/companions.mp3':'./victory/dawn.mp3');
  const duration=raid?32:168;let index=-1,elapsed=0,lastTick=performance.now(),paused=false,blocked=false;
  const volume=typeof gameUI==='undefined' ? .65 : gameUI.prefs.Bgm/100;
  audio.volume=volume;audio.muted=muted||!musicEnabled||!volume;
  dlg.classList.add('cinema');
  const reel=raid?raidReel:mountReel(n('finalPage'),roll,id,quiet);
  cast.replaceChildren();
  set('finalTitle',raid?'第七鐘の帰還':'八つの景色、ひとつの朝');
  const seek=n('finalSeek');seek.max=duration;seek.value=0;
  function paint(){
   let next=0;
   while(next+1<roll.length&&elapsed>=roll[next+1][0])next++;
   if(index!==next){
    index=next;
    const [,tile,chapter,title,line]=roll[index];
    const tileIndex=raid?tile:Math.min(7,Math.floor(index*8/roll.length));
    n('finalScene').style.backgroundPosition=(tileIndex%2*100)+'% '+Math.floor(tileIndex/2)*100/3+'%';
    set('finalChapter',chapter);
    set('finalHeading',title);set('finalLine',line);
   }
   reel?.paint(index,elapsed);
   seek.value=elapsed;
   set('finalTime',Math.floor(elapsed/60)+':'+String(Math.floor(elapsed%60)).padStart(2,'0'))
  }
  // Some hosts return a full 200 response to a byte-range request. On the first
  // unsupported seek, keep one local, seekable copy until this dialog closes.
  let loading=false,objectURL=null,attempt=0;
  const controller=new AbortController();
  function dispose(){
   attempt++;controller.abort();
   if(objectURL)URL.revokeObjectURL(objectURL)
  }
  async function localTrack(){
   loading=true;attempt++;audio.pause();
   set('finalTitle','再生位置を調整中…');
   try{
    const result=await fetch(audio.src,{signal:controller.signal});
    if(!result.ok)throw Error('soundtrack');
    const blob=await result.blob();
    if(controller.signal.aborted)return;
    objectURL=URL.createObjectURL(blob);
    audio.src=objectURL;
    audio.currentTime=elapsed;
    set('finalTitle',raid?'第七鐘の帰還':'八つの景色、ひとつの朝')
   }catch{
    if(controller.signal.aborted)return;
    blocked=true;set('finalTitle','音声を読み込めないため字幕で進行中')
   }
   loading=false;
   if(!paused)play()
  }
  function play(){
   paused=false;lastTick=performance.now();set('finalPause','一時停止');
   if(loading)return;
   const active=++attempt;
   if(!blocked)audio.play().catch(()=>{if(active===attempt&&finale?.audio===audio&&!paused){blocked=true;set('finalTitle','音声を再生できないため字幕で進行中')}})
  }
  function tick(){
   if(finale?.audio!==audio)return;
   const now=performance.now();
   if(!paused&&!loading){
    if(blocked||audio.error)elapsed+=(now-lastTick)/1000;
    else elapsed=audio.currentTime;
    paint();
    if(audio.ended||elapsed>=duration)closeFinale(true)
   }
   lastTick=now
  }
  n('finalPause').onclick=()=>{
   if(paused){play();return}
   paused=true;audio.pause();set('finalPause','再生')
  };
  seek.oninput=()=>{
   elapsed=+seek.value;paint();
   if(blocked||loading)return;
   const ranges=audio.seekable;
   if(!objectURL&&ranges&&(!ranges.length||ranges.end(ranges.length-1)+.1<elapsed)){
    localTrack();return
   }
   audio.currentTime=elapsed
  };
  n('finalSkip').onclick=()=>closeFinale(true);
  dlg.oncancel=e=>{e.preventDefault();closeFinale(true)};
  finale={audio,done,reel,dispose,timer:setInterval(tick,quiet.matches?100:40)};
  dlg.showModal();paint();play()
 }
 function afterWin(s,newcomers){
  const lore=arenaLore[K.names[s.players[0].fighter]];
  if(chapter===7){

   const id=s.players[0].fighter,panel=n('expResult');
   // Prepare only the winner's illustration behind the movie. Never
   // briefly expose the stage preview when leaving the cinema or ceremony.
   run.present(panel,id,brawlDisplayName(FIGHTERS[id]),s.difficulty,retries,memories[id]?.[2]||lore?.[5]||'永夜が明け、街に朝が戻った。');
   set('expReturn',musicOdds.collection?.pending?'タイトルへ':'物語を閉じる');
   const finish=()=>{
    const card=n('expHonors');
    if(!card)return;
    card.dataset.celebrate='yes';panel.scrollTop=0;
    n('expReturn').focus?.({preventScroll:true})
   };
   ending(s,()=>newcomers.length&&typeof celebrateRoyals==='function'?celebrateRoyals(newcomers,finish):finish())
  }else preview(chapter+1,'next',chapter===6&&road[7].name!==K.king?'「今の記憶をすべてほどけば、あの日に帰れます」　赤い糸の先で、女神が針を掲げた。':chapter===6?lore?.[4]:chapter===3?'門衛は剣を地に突き、黙って道を開けた。':'')
 }
 // Authoritative raid snapshots are immutable between messages. Keep input
 // and music clocks independent of drawing, including on 120 Hz displays.
 let painted=null;
 function invalidateFrame(){painted=null;if(backdrop)backdrop.tick=-Infinity}
 canvas.addEventListener('contextrestored',invalidateFrame);
 pageFrames.wake.add(invalidateFrame);
 function loop(now){
  const running=scene==='expedition-game'&&state&&!waiting&&!expeditionPaused;
  crowns.show(2,running&&!film&&!state.tower&&!state.intro&&!finished&&(state.players.find(p=>p.id===myId)||kind==='story'&&state.players[0]),true);
  if(!running)return;
  if(now-checkMusic>2000){checkMusic=now;resumeSong()}
  if(film){movie(now);return}
  const d=last?Math.min(100,now-last):0;
  last=now;
  if(kind==='story'){
   acc+=d;
   // Story mutates in place. Draw the first frame and every simulation step.
   // Finish shots use wall time, so keep drawing them between steps.
   if(acc<1000/60&&painted===state&&state.status==='running')return;
   while(acc>=1000/60){
    const previous=state.form;
    if(state.link)souls.advance(state,input());
    else K.step(state,{solo:input()},cpu);
    if(state.form!==previous){startFilm(now);movie(now);return}
    acc-=1000/60
   }
  }else{
   if(!finished&&state.summit&&state.status==='won'&&!quiet.matches){
    deathStart??=now;deathFrame=Math.min(58,(now-deathStart)*.06);painted=null
   }
   if(!finished&&state.status==='running'&&now-sent>33){
    sent=now;const controls=input();
    if(jumpTap){controls.jump=true;jumpTap=false}
    send({type:'input',input:controls})
   }
   // The raid room sends two simulation steps per packet. Draw the intervening
   // pose once without predicting contact, changing inputs or replaying impact.
   if(painted===state){
    if(subFrame||now-drawAt<12||quiet.matches||state.intro||state.freeze||state.tower||state.status!=='running')return;
    subFrame=1
   }else{drawAt=now;subFrame=0}
  }
  if(kind!=='raid')subFrame=0;
  renderExpedition();
  painted=state
 }
 pageFrames.add((now,reset)=>{
  if(reset){acc=0;last=now;checkMusic=0}
  loop(now)
 });
 if(online&&typeof location!=='undefined'){const code=new URLSearchParams(location.search).get('raid');if(/^[A-F0-9]{12}$/.test(code||'')){enter('raid');n('expCode').value=code;connect(false,code)}}
}

