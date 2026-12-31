import {installStar} from './echo-star.mjs';
// Short role keys travel with the attack. Help text and colors stay local.
const routes={
 resonance:['廻音星','#80fff4','足元の音弾をスティックで操作。離すと弾が止まる。自分の輪に当てると弾の進行方向へ突進（12％）。真上復帰は上を維持。斜め復帰は崖と反対側の下から自分を狙う。敵に当たると5％で弾が消える。'],
 rush:['翠刃返し','#90ffb5','出始めの5Fは無敵。二段斬りの途中で逆方向を入れると振り返って背後に斬り込む。'],
 power:['玄岩砕天','#ffbf73','拳を構える間に8％以下の攻撃を一度だけ耐える。ダメージは受けるが、反動で高く跳び上がる。'],
 grappler:['天鎖跳ね','#ffd688','相手を空中で捕まえて打ち上げ、反動でもう一度上昇する。命中時の左右入力で跳ぶ方向を選べる。'],
 wing:['蒼翼旋回','#79caff','三段の回転斬り。左右を倒し続けると徐々に傾き、低く遠くへ飛ぶ。離すと再び上向きになる。'],
 glider:['帆風抜刀','#b8ffed','上昇斬りの後半にジャンプを押し続けると、そのまま滑空へ。斜め下で勢いをため、上で上昇。'],
 cat:['宵の足掛け','#eba4ff','紫の輪が見える間にジャンプを押すと、空中ジャンプを1回使い、左右に蹴り出せる。'],
 tiger:['虎牙追天','#ff9d5c','上必殺を押し続けると、斜め上の近い敵を狙って跳びかかる。短押しなら狙わず上昇。'],
 demon:['双焔の翼','#ff799e','翼を広げると左右へ魔火を1発ずつ放つ。各4％。上昇中に左右を入れると火を放った後に横へ移動。'],
 ranged:['火輪噴射','#ff9756','上昇しながら足元に火の玉を1発放つ。左右で反動の向きを選べる。火の玉は4％。'],
 phase:['月のゆりかご','#bda2ff','浮き上がりながら相手を巻き込む。最終段のあとも必殺を押し続けると宙に留まり、左右で移動できる。'],
 trickdog:['影縫い渡り','#ae95ff','発動直後に左右を入れて転移先を決める。真上なら高く、斜めなら遠くへ移り、出現時に斬る。'],
 parrot:['虹羽三連','#73ffdc','3回の羽ばたきで相手を運ぶ。羽ばたくたびに左右を入れ直せる。最後の一蹴で真上に飛ばす。'],
 bear:['峰返し','#ffc273','上昇後に下を入れると急降下。着地時に左右へ12％の衝撃波を放つ。崖外では下を入れずに戻ろう。'],
 sloth:['蔓渡り','#a7ef82','崖の外で崖側に倒すと蔓を伸ばす。真上ならそのまま浮上。蔓を離すには反対方向か下を入力。'],
 weasel:['風切り抜け','#81eaff','上昇から横へ切り返す。浮き上がったら左右を倒して横に突進。左右を入れなければ真上に伸びる。'],
 mouse:['稲光二段','#ffef76','連続で2回跳ぶ。黄色い輪が消えるまでに左右を入れ直すと2段目の方向が変わる。左右を離せば真上へ。'],
 automaton:['蓄勢ばね','#ffcf65','短押しですぐ跳び、必殺長押しでばねを圧縮。離すか最大まで溜めると高く跳ぶ。ゼンマイは消費しない。']
};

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

// Apply after gravity, before collision. All time and aim state belongs to this
// attack, so a hit, ledge catch, or KO automatically cancels the next beat.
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

function routeFX(c,p,m){
 const a=p.attack,key=a.routeKey,t=a.t,col=UP_ROUTES[key][1];
 if(a.landed)return;
 const x=p.x,y=p.y-28;
 c.save();
 if(key==='resonance'&&!a.fired&&!a.lost){
  circle(c,x,y,22,'#75fdff15',col,2);
  c.beginPath();c.arc(x,y,27,-Math.PI/2,Math.PI*2*(1-t/(a.start+a.active))-Math.PI/2);
  c.strokeStyle=col;c.lineWidth=3;c.stroke();
  const b=echoNote(m,p);
  if(b){
   line(c,x,y,b.x,b.y,'#a2ffe97a',1);
   const angle=Math.atan2(y-b.y,x-b.x);
   c.translate(x,y);c.rotate(angle);
   path(c,[[54,0],[34,-6],[37,0],[34,6]],col)
  }
 }else if(key==='cat'&&!a.kicked&&t>=12&&t<=24&&p.jumps>0){
  circle(c,x,y,28+(24-t)*.85,null,col,3)
 }else if(key==='power'&&t<a.start){
  circle(c,x,y,39,a.braced?'#ffdf8055':'#ffbf7314',col,a.braced?5:2)
 }else if(a.prey!=null&&m.players[a.prey]){
  const o=m.players[a.prey];
  circle(c,o.x,o.y-27,31-t,null,col,2);
  line(c,x,y,o.x,o.y-27,col+'88',1)
 }else if(a.vine&&m.stage?.platforms?.length){
  const pl=mainPlatform(m),end=a.vine>0?pl.x:pl.x+pl.w;
  line(c,x,y,end,pl.y,'#365131',5);line(c,x,y,end,pl.y,col,2);
  circle(c,end,pl.y,6,'#284232',col,2)
 }else if(key==='trickdog'&&t<=a.start){
  const dx=x+a.aim*115,dy=y-120+58*Math.abs(a.aim);
  line(c,x,y,dx,dy,col+'88',1);
  circle(c,dx,dy,21-t,null,col,2);circle(c,dx,dy,4,'#fff5fc')
 }else if(key==='automaton'&&t===0&&a.coil){
  const gap=7-a.coil*.28;
  for(let i=0;i<4;i++)line(c,x-12,y+18+i*gap,x+12,y+14+i*gap,col,3);
  circle(c,x,y,29,null,col,1+a.coil*.2)
 }else if(key==='phase'&&t>=a.start+a.active&&!a.releasedFloat){
  circle(c,x,y,36+Math.sin(t*.4)*3,'#bf8cff18',col,2)
 }else if(t<a.start+a.active||a.hip){
  if(key==='mouse'&&t>=a.start+6&&t<a.start+9)
   circle(c,x,y,34-(t-a.start-6)*7,null,col,3);
  c.translate(x,y);c.rotate(Math.atan2(p.vy,p.vx));
  const length=clamp(Math.hypot(p.vx,p.vy)*4,14,64);
  for(const s of [-1,1]){
   const spread=key==='parrot'?36+12*Math.cos(t*.9):19;
   path(c,[[13,0],[-length*.6,s*spread],[-length,s*spread*.7],[-12,s*8]],col+'88');
   line(c,10,0,-length*.6,s*spread,col,2)
  }
 }
 c.restore()
}

export function installRecoveries(hook,client){
 installStar(hook,client);
 const stance='if(stance?.armor&&!stance.released';
 hook(stance,`if(stance?.routeKey==='power'&&!stance.braced&&stance.t<stance.start&&a.kind!=='throw'&&!a.airCatch&&a.dmg>0&&a.dmg<=8){
  stance.braced=true;def.damage+=a.dmg;att.stats.hits++;att.stats.damage+=a.dmg;
  def.hitFlash=4;burst(m,def.x,def.y-26,'#ffbf73',10);return true
 }
 `+stance);
 const caught='if(a.airCatch){gainPower(m,att,18);';
 hook(caught,caught+"if(att.attack?.routeKey==='grappler')att.attack.caught=true;");
 const marker='function arenaMove(p,a,command){';
 hook(marker,'const UP_ROUTES='+JSON.stringify(routes)+';\n'+routeMove+'\n'+routeStep+'\n'+marker+
  "\n if(a.dir==='up'&&!command&&UP_ROUTES[p.f.role])return routeMove(p.f.role,a);");
 hook('p.attack.aim=x}', 'p.attack.aim=p.attack.routeKey?clamp(x||q.x||0,-1,1):x}');
 const step='rideStep(m,p,input);';
 hook(step,"if(p.attack?.routeKey&&!p.ground&&!p.stun)routeStep(m,p,input);"+step);
 if(!client)return;
 hook("if(b.style==='spark'){",`if(b.style==='fire'){
   line(c,b.x-b.vx*2,b.y-b.vy*2,b.x,b.y,'#ff803f99',8);
   circle(c,b.x,b.y,r,'#ffc16a','#ff7740',2);circle(c,b.x,b.y,r*.6,'#fff8cf');continue
  }
  if(b.style==='spark'){`);
 hook('function arenaFX(c,p,m){',routeFX+'\nfunction arenaFX(c,p,m){if(p.attack?.routeKey)routeFX(c,p,m);')
}
