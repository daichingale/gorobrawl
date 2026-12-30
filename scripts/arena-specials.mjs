// Shared by the Arena page and room simulation. No client-supplied ability state.
const tips={
 rush:'横必殺「疾風三連」から必殺をあと2回。追加入力の上で打ち上げ、下で叩き落とし、横で撃墜。上必殺は1〜5F無敵。',
 ranged:'通常必殺は着弾・地形接触・時間切れで爆発する火球。横必殺は高速光線。下必殺で弾を補充。',
 power:'通常必殺を長押しして斧を溜め、離して振り下ろす。溜め12F以降はつかみ以外の攻撃に耐える。ダメージは受ける。',
 trap:'通常必殺で飛び道具を反射（3〜19F）。下必殺で感応罠を2基まで設置し、横必殺で起爆。空中下必殺は足場を作る。',
 grappler:'通常必殺で両腕を広げて回転。前後を巻き込み、最後に吹き飛ばす。横必殺は突進つかみ。',
 phase:'通常必殺で前方の相手を吸い寄せて打ち上げる。ガードで吸引を防げる。横必殺は重力柱。下必殺で重力切替。',
 morph:'通常形態の横必殺は前方220以内の相手を追尾。圏外では短い踏み込み。変身後は獣の突進。下必殺はゲージ60%以上で変身。',
 wing:'通常必殺のブーメランは貫通し、行きと帰りで各1回ヒット。横必殺は回転攻撃。空中ジャンプ7回。',
 resonance:'通常必殺の共鳴核が命中すると音符を1つ獲得。横必殺で全消費し、音符ごとに追撃が1回増える。最大3つ。被ダメージで吹っ飛ばしも増加。',
 martial:'通常必殺を長押しして掌底。最大溜めで放すと出始め6F無敵。右向きで ↓↘→＋必殺は気弾、→↓↘＋必殺は無敵付きの昇り拳。左向きは左右反転。',
 glider:'通常必殺を長押しで弓を引く。上下で狙い、離して射る。長く引くほど高速・高威力。空中下必殺で滑空。',
 trickdog:'通常必殺で影分身を残す。3秒間、分身がその場から通常攻撃を少し遅れて再現。横必殺は帰還輪、下必殺は影抜け。',
 blood:'通常必殺の構え中（4〜21F）に攻撃を受けると、ダメージを半減して次の一撃を最大2倍に。つかみには無効。攻撃時の自傷に注意。',
 threshold:'通常必殺で正面を吸い込み、地上で近づいた相手を捕獲。方向入力で投げる。空中は吸引のみ。100%以上で下必殺が覚醒。',
 bear:'通常必殺は小さく跳んでヒップドロップ。落下中の直撃と着地時の衝撃波がある。横必殺は地上突進つかみ、下必殺で強打蓄力。',
 cat:'横必殺で前方に瞬間移動して斬る。近くの相手の背後に回り込む。空中は着地まで1回。下必殺で影抜け。',
 demon:'通常必殺で敵の飛び道具を吸収し、威力に応じて最大12%回復。横必殺は地を這う火、下必殺は急降下。空中ジャンプ4回。',
 automaton:'下必殺でゼンマイを1段巻く（最大3）。横必殺で全段を使い回転時間と速度を強化。通常必殺は戻る歯車。',
 anteater:'地上の横必殺は舌を伸ばし、ガード中の相手も捕獲。方向入力で投げる。空中では舌の先で突く。通常必殺は中距離を払う。',
 goblin:'通常必殺は跳ねる爆弾。起爆前にもう一度通常必殺を押すと即爆発。横必殺は棍棒、下必殺で反撃。'
};
function arenaMove(p,a,command){
 const role=p.f.role,d=a.dir,n=d==='neutral',s=d==='side',u=d==='up';
 function set(label,start,active,end,r,dmg,k,extra={}){
  return {kind:'special',dir:d,air:a.air,face:a.face,t:0,hit:new Set(),spawned:false,
   label:(n?'通常':s?'横':u?'上':'下')+'必殺・'+label,start,active,end,r,dmg,k,angle:-.45,growth:.09,flight:'arc',...extra}
 }
 if(role==='rush'&&s)return set('疾風三連・初段',5,5,28,38,4,2.4,{series:1,dash:6,growth:.01,angle:-.16});
 if(role==='rush'&&u||role==='martial'&&u&&command==='rise')a.safe=role==='rush'?5:7;
 if(role==='ranged'&&n&&a.projectile)Object.assign(a,{label:'通常必殺・炸裂火球',blast:53,boltLife:45});
 if(role==='power'&&n)return set('城門割り',12,6,39,53,11,8,{holdMax:60,armor:true});
 if(role==='trap'&&n)return set('晶の鏡',3,17,35,0,0,0,{ward:'reflect',action:'mirror'});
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
 if(role==='automaton'&&d==='down')return set('ゼンマイ巻き',18,1,40,0,0,0,{action:'wind'});
 if(role==='automaton'&&s){const wind=p.wind||0;Object.assign(a,{wind,active:14+wind*6,end:39+wind*6,spinSpeed:7+wind*1.5})}
 if(role==='anteater'&&s&&p.ground)return set('舌絡み',13,5,43,46,0,0,{kind:'grab',grabRange:76});
 if(role==='goblin'&&n)a.remoteBomb=true;
 return a
}
function arenaStart(m,p,a){
 if(a.safe)p.inv=Math.max(p.inv,a.safe);
 if(a.chord!=null)p.notes=0;
 if(a.wind!=null)p.wind=0;
 if(a.hip&&p.ground){p.ground=false;p.groundOn=null;p.vy=-8;p.jumps=Math.min(p.jumps,p.f.airJumps)}
 if(a.warp){if(m.course){a.warp=false;a.dash=10}else if(!p.ground&&p.warpUsed){p.attack={...a,warp:false,r:0,end:12};notify(m,'着地で転移回復')}else if(!p.ground)p.warpUsed=true}
 if(a.remoteBomb){const b=m.bolts.find(b=>b.p===p.i&&b.a.remoteBomb);if(b){b.life=1;a.projectile=false;a.end=16}}
}
function arenaTick(m,p,input){
 const a=p.attack,o=m.players[1-p.i];
 if(p.ground)p.warpUsed=false;
 if(!a||p.stun)return;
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
 const dx=o.x-p.x,dy=o.y-p.y,dist=Math.hypot(dx,dy);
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
  p.x=clamp(cross?o.x+34*a.face:p.x+114*a.face,10,courseWidth(m)-10);
  if(cross){a.face*=-1;p.face=a.face}p.inv=Math.max(p.inv,4);p.vx=0;burst(m,p.x,p.y-24,p.f.color,12)
 }
 if((a.spin||a.chord)&&a.t===a.start+a.active-(a.spin?7:5)){a.finalSpin=true;a.dmg=8;a.k=8.5;a.growth=.105;a.angle=-.52}
}
function arenaIntercept(m,b,o,h){
 const a=o.attack;
 if(!a?.ward||o.dead||o.stun||a.t<a.start||a.t>=a.start+a.active||b.style==='field'||b.life<=0||!touches({...h,r:h.r+28},o))return false;
 if(a.ward==='heal'){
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
 burst(m,h.x,h.y,p.f.color,9);const o=m.players[1-p.i];
 if(eligible(o)&&touches(h,o))hits.push({p,o,h,a:{kind:'special',remote:true,face:q.face,dir:q.dir,label:'影の追撃',dmg:5,k:4,growth:.045,angle:-.62}})
}
function arenaFX(c,p,m){
 const a=p.attack,col=p.f.color,x=p.x,y=p.y-28;
 if(p.echo){c.save();c.globalAlpha=.42;avatar(c,{...p,attack:null,face:p.echo.face},p.echo.x,p.echo.y,.92,p.echo.face,m.frame);c.restore()}
 if(!a)return;
 c.save();
 if(a.ward||a.action==='revenge'){
  const live=a.t>=a.start&&a.t<a.start+a.active,tint=a.ward==='heal'?'#8dffba':a.ward?'#8deaff':'#ff846a';
  if(live){circle(c,x,y,46,tint+'22',tint,2);for(let i=0;i<6;i++){let t=i*Math.PI/3+m.frame*.1;circle(c,x+46*Math.cos(t),y+46*Math.sin(t),3,tint)}}
 }
 if(a.pull&&a.t<a.start)for(let i=0;i<6;i++){let dx=(i*32+m.frame*9)%a.pull,dy=Math.sin(i*5)*dx*.25;line(c,x+a.face*dx,y+dy,x+a.face*(dx+14),y+dy*1.12,col,2)}
 if(a.holdMax&&!a.released){
  const v=(a.held||0)/a.holdMax;
  circle(c,x,y-45,12,'#101522ce',col,1);c.beginPath();c.arc(x,y-45,10,-Math.PI/2,2*Math.PI*v-Math.PI/2);c.strokeStyle=v===1?'#fff5b4':col;c.lineWidth=4;c.stroke();
  if(a.armor&&a.held>=12)circle(c,x,y,38,'#ffc57624','#ffd996',2);
  if(a.boltStyle==='arrow'){c.translate(x+a.face*25,y);c.scale(a.face,1);c.rotate(Math.atan2((a.pitch||0)*6-1,9+v*11));c.beginPath();c.arc(-8,0,28,-1.12,1.12);c.strokeStyle='#ecce89';c.lineWidth=4;c.stroke();line(c,4,-25,-v*16,0,'#ebf5ff',1);line(c,4,25,-v*16,0,'#ebf5ff',1);line(c,-16*v,0,33,0,'#defaff',3)}
 }
 if(a.spin&&a.t<a.start+a.active){const dx=Math.sin(a.t*.55)*52;line(c,x-dx,y+5,x+dx,y-5,'#d5b099',8);circle(c,x,y,54,null,col,2)}
 if(a.seek&&a.lock&&a.t<17){const o=m.players[1-p.i];circle(c,o.x,o.y-24,26,null,'#ffd28a',2)}
 if(a.landed&&a.t<a.start+a.active)circle(c,x,p.y,72,'#ffb65730','#ffd08a',3);
 c.restore();
 
}
function arenaMeter(p){
 if(p.f.role==='blood')return ['報復 ×'+(p.revenge||1).toFixed(2),100*((p.revenge||1)-1)];
 if(p.f.role==='automaton')return ['巻き '+(p.wind||0)+'/3',(p.wind||0)*100/3];
 if(p.f.role==='resonance')return ['♪'+(p.notes||0)+'/3 ×'+(1+clamp(p.damage,0,150)*.0045).toFixed(2),(p.notes||0)*100/3];
 if(p.f.role==='cat')return [p.warpUsed?'転移待機':'転移可',p.warpUsed?0:100];
}
export function specials(source){
 let h=source;
 function hook(from,to){if(!h.includes(from))throw Error('special hook '+from);h=h.replace(from,()=>to)}
 const library=[arenaMove,arenaStart,arenaTick,arenaIntercept,arenaEcho].map(f=>f.toString()).join('\n');
 hook('function move(p,kind,dir,face,command){',library+'\nfunction move(p,kind,dir,face,command){');
 hook(' return a\n}\nfunction hitbox(p,a){',` return kind==='special'&&!p.legacyArena?arenaMove(p,a,command):a
}
function hitbox(p,a){
 if(a.radial)return {x:p.x,y:p.y-(a.landed?6:27),r:a.r};`);
 hook('function respawn(m,p){','function respawn(m,p){p.notes=p.wind=p.revenge=0;p.echo=null;p.warpUsed=false;');
 hook('function updatePlayer(m,p,input){','function updatePlayer(m,p,input){p.legacyArena=m.s.arena===false;');
 hook('    const special=p.attack;', '    const special=p.attack;if(!p.legacyArena)arenaStart(m,p,special);');
 hook(' if(!p.guard)p.guardAge=0;', ' if(!p.legacyArena)arenaTick(m,p,input);\n if(!p.guard)p.guardAge=0;');
 hook(' if(wasGround&&!p.ground)p.jumps=',` if(!wasGround&&p.ground&&p.attack?.hip&&!p.attack.landed){
  Object.assign(p.attack,{landed:true,radial:true,dropSlam:false,start:0,t:0,active:5,end:25,r:72,angle:-1.05,flight:'lift',dmg:12,k:9,hit:new Set()});burst(m,p.x,p.y,'#ffc480',25)
 }
 if(wasGround&&!p.ground)p.jumps=`);
 hook(' switch(a.action){',` switch(a.action){
 case 'wind':p.wind=Math.min(3,(p.wind||0)+1);notify(m,'巻き '+p.wind+'/3');break;
 case 'echo':p.echo={x:p.x,y:p.y,face:p.face,life:180};break;`);
 hook(' if(p.i===0&&p.aura>0',' arenaEcho(m,p,hits);\n  if(p.i===0&&p.aura>0');
 hook('function launchVector(att,def,a){',`function launchVector(att,def,a){
 if(((a.spin||a.chord)&&!a.finalSpin)||a.series&&a.series<3){
  const vx=clamp((att.x+(a.spin?sign(def.x-att.x)*25:a.face*36)-def.x)*.14,-6,6);
  return {profile:'scoop',power:2,vx,vy:-1.15,angle:-.4,sliding:false,drag:.96,airDrag:1,gravity:.7,bounce:false,bounced:false,stun:11}
 }`);
 hook(' let trueCombo=def.stun',` if(att.revenge>1&&a.dmg>0){a={...a,dmg:a.dmg*att.revenge,k:a.k*Math.sqrt(att.revenge)};att.revenge=0}
 if(a.note&&!a.reflected&&att.f.role==='resonance')att.notes=Math.min(3,(att.notes||0)+1);
 const stance=def.attack;
 if(stance?.action==='revenge'&&stance.t>=stance.start&&stance.t<stance.start+stance.active&&a.kind!=='throw'){
  def.revenge=1+Math.min(1,a.dmg/16);def.damage+=a.dmg*.5;att.stats.hits++;att.stats.damage+=a.dmg*.5;def.attack=null;def.inv=8;burst(m,def.x,def.y-25,'#ff8475',20);notify(m,'報復 ×'+def.revenge.toFixed(2));return true
 }
 if(stance?.armor&&!stance.released&&stance.held>=12&&a.kind!=='throw'){
  def.damage+=a.dmg;att.stats.hits++;att.stats.damage+=a.dmg;def.hitFlash=5;burst(m,def.x,def.y-24,'#ffd985',10);notify(m,'アーマー');return true
 }
 let trueCombo=def.stun`);
 hook('  if(b.style===\'return\'&&b.life<46)',`  if(b.a.wingReturn&&b.life===45)b.returning=true;
  if(b.style==='return'&&b.life<46)`);
 hook('  hitCourseProjectile(m,b,prev,prevY);',`  if(arenaIntercept(m,b,o,h))continue;
  if(b.a.blast&&(terrain||b.life<=0||eligible(o)&&touches(h,o))){
   h={x:b.x,y:b.y,r:b.a.blast};b.life=0;burst(m,b.x,b.y,'#ffad58',26);hitCourseTargets(m,h,b.x,b.y);
   if(eligible(o)&&touches(h,o))hits.push({p,o,a:{...b.a,face:sign(o.x-b.x)||b.a.face},h,b});continue
  }
  hitCourseProjectile(m,b,prev,prevY);
  if(b.a.wingReturn&&!terrain){
   const key=b.returning?'backHit':'outHit';
   if(!b[key]&&eligible(o)&&touches(h,o)){b[key]=true;hits.push({p,o,a:{...b.a,face:sign(b.vx)||b.a.face},h,b})}continue
  }`);
 hook("if(b.style!=='field')b.life=0;","if(b.style!=='field'&&!b.a.wingReturn)b.life=0;");
 hook('function cpu(m,p,o,level){',`function cpu(m,p,o,level){
 if(m.s.arena!==false&&!p.dead&&!p.stun&&!p.hold&&p.heldBy==null&&!(m.s.mode==='training'&&m.training.dummy!=='cpu')){
  const a=p.attack;
  if(a?.holdMax&&!a.released)return {...blank(),special:(a.held||0)<(Math.abs(o.x-p.x)>145?42:12)};
  if(a?.series<3&&a.t===8)return {...blank(),special:true,pulses:['special'],y:o.y<p.y-20?-1:0};
  if(!a&&p.ground&&level>=2&&['trap','demon','blood'].includes(p.f.role)&&m.bolts.some(b=>b.p!==p.i&&b.style!=='field'&&(p.x-b.x)*b.vx>0&&Math.abs(p.y-25-b.y)<46&&Math.abs(b.x-p.x)<125))return {...blank(),special:true};
 }`);
 if(!h.includes('function renderMoveGuide('))return h;
 hook('function renderMoveGuide(i){',`const arenaTips=${JSON.stringify(tips)};
 for(const f of FIGHTERS)if(arenaTips[f.role])f.desc=arenaTips[f.role];
 ${arenaMeter.toString()}
 ${arenaFX.toString()}
 function renderMoveGuide(i){`);
 hook('  if(p.hover>0){c.save();','  arenaFX(c,p,m);\n  if(p.hover>0){c.save();');
 hook("if(b.style==='field'){for(let j=0;j<4;j++)",`if(b.style==='arrow'){c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));line(c,-26,0,5,0,'#ead3a3',3);path(c,[[10,0],[1,-5],[1,5]],'#ceefff');line(c,-22,-4,-17,0,col,3);line(c,-22,4,-17,0,col,3);c.restore();continue}
 if(b.a.wingReturn){c.save();c.translate(b.x,b.y);c.rotate(b.life*.47);path(c,[[-18,-9],[0,-2],[18,-9],[13,0],[0,8],[-13,0]],'#c2effc',col,2);c.restore();continue}
 if(b.style==='field'){for(let j=0;j<4;j++)`);
 hook("node=$('r'+i);node.hidden=",`node=$('r'+i);const meter=arenaMeter(p);if(meter){node.hidden=false;setText($('rt'+i),meter[0]);$('rb'+i).style.setProperty('--meter',meter[1]+'%');continue}node.hidden=`);
 return h
}
