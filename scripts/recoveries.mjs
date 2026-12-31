// Short role keys travel with the attack. Help text and colors stay local.
const routes={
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
 if(a.vine){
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
