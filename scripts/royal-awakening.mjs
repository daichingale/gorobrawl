// Short labels also appear in the move guide, battle log and on touch screens.
export const edicts=[null,
 [['天断剣','剣','装備中の剣に応じて転移三連斬、炎の大斬撃、広域凍結、上昇六連撃に変化。'],
  ['巡王剣','巡','往復で二度斬る回転剣。雷は加速、炎は炎上、氷は凍結、風は範囲拡大。'],
  ['聖還','癒','炎上を消し、15％回復。短い無敵を得て上昇する。']],
 [['滅爪葬','吸','五連の爪で敵を捕らえ、命中ごとに4％ずつ回復する。'],
  ['獄炎走','突','炎をまとって一直線に突進。ガードを砕き、直撃した敵を燃やす。'],
  ['獣王咆','咆','咆哮で周囲を打ち上げ、三重爪と加速をさらに4秒延長する。']],
 [['虚空葬','転','一瞬で敵の背後へ転移。地上の敵は打ち上げ、空中の敵は真下へ叩き落とす。'],
  ['双獄門','挟','敵の左右に門を開き、内向きの魔弾で挟み撃ちにする。'],
  ['時喰い','封','周囲の敵を約1.2秒間停止させる。巨大ボスには停止の代わりに大ダメージ。']],
 [['断命鋏','断','傷が深い敵ほど威力が増す。相手の蓄積が100％以上で最大威力。'],
  ['星繭陣','罠','敵のいた場所に糸の罠を張る。0.5秒後に閉じ、命中した敵を縫い止める。'],
  ['命返し','返','近接攻撃に反撃。成功すると22％回復し、相手の動きを封じる。']],
 [['白夜翔','翔','上下で高度を操りながら五連撃で敵を運ぶ。'],
  ['千羽扇','扇','7本の羽根を扇状に放つ。至近距離なら複数の羽根が当たる。'],
  ['風返し','風','羽ばたきで敵を押し出し、飛び道具を反射しながら後方へ跳び上がる。']],
 [['終天輪','輪','周囲に大爆発。基本24％に、残り強打1回につき2％を加算。最大44％。強打は消費しない。'],
  ['日蝕雨','雨','敵の頭上から5つの光弾を落とす。ダメージを与えた弾ごとに強打＋1回。'],
  ['再創世','環','自身を中心に6回の衝撃波を放つ。発動後は自由に動いて追撃できる。']]
];
export const vows=[null,
 ['二剣共鳴','同じストック中に異なる2属性の剣で近接攻撃を当てる。飛び道具とガードは対象外。'],
 ['血爪解放','つかみ成功。8秒間、移動速度1.6倍。すべての地上・空中弱が3ヒット。'],
 ['深淵歩','相手の近くで回避2回。地上は左右を入れてガード、空中はガード。地上と空中の合計でよい。ジャスト回避は1回で覚醒。影渡りも再使用可能に。'],
 ['命の織機','2回ガード、または近接ジャストガード1回。発動時に12％回復。'],
 ['天翔無窮','空中で合計3秒行動。8秒間、空中移動速度1.5倍で空中ジャンプ無制限。'],
 ['終焉五刻','15秒ごとに覚醒。強打が5回未満なら5回まで補充。覚醒技でダメージを与えるたびに強打＋1回。5回を超えた分も同じストック中は持ち越す。']
];
export function fulfill(m,p,id){
 if(p.f.regalia!==id||p.legacyArena||p.dead||p.lives<=0||p.drawLock>0)return;
 p.drawCharge=480;p.drawLock=id===6?0:720;p.vowCount=p.firstBlade=0;
 if(id===2)p.fury=480;
 if(id===3&&p.artLocks)p.artLocks[0]=0;
 if(id===4)p.damage=Math.max(0,p.damage-12);
 if(id===5)p.soar=480;
 if(id===6)p.heavyBank=Math.max(5,p.heavyBank||0);
 burst(m,p.x,p.y-25,p.f.color,24);notify(m,vows[id][0]+'・覚醒')
}
export function vowMeter(p){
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
export function awaken(m,p){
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
export function edictVolley(m,p,a){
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
export function genesisWave(m,p,hits){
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
export function edictControls(){
 const slots=[];
 function show(index,p,story=false){
  const form=p?.f?.regalia||FIGHTERS[p?.fighter]?.regalia;
  let slot=slots[index];
  if(!form||p.dead||p.down||!p.lives||!(p.drawCharge>0)){
   if(slot&&!slot.root.hidden){slot.root.hidden=true;slot.pending=0}
   return
  }
  if(!slot){
   const root=document.createElement('div');
   root.className='crownActions'+(index===1?' second':'');
   root.setAttribute('role','group');root.setAttribute('aria-label','覚醒技');
   slot=slots[index]={root,buttons:[],pending:0};
   for(let i=0;i<3;i++){
    const b=document.createElement('button');
    b.type='button';
    b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(e.button===0)choose(index,i+1)};
    b.onclick=e=>{if(!e.detail)choose(index,i+1)};
    slot.buttons.push(b);root.appendChild(b)
   }
   const parent=story?document.getElementById('expCanvas').parentElement:document.getElementById('arena');
   const pad=story?document.getElementById('expTouch'):document.getElementById('touchButtons').parentElement;
   const portrait=window.matchMedia?.('(orientation:portrait) and (max-width:850px)');
   const dock=()=>{if(portrait?.matches)pad.after(root);else parent.appendChild(root)};
   portrait?.addEventListener?.('change',dock);dock()
  }
  const {root,buttons}=slot;
  if(root.hidden)root.hidden=false;
  const blade=form===1?p.blade||0:0;
  if(slot.form!==form||slot.blade!==blade){
   slot.blade=blade;slot.form=form;slot.pending=0;
   buttons.forEach((b,i)=>{
    const key=index===1?7+i:1+i;
    const [name,tag,tip]=EDICTS[form][i],title=i===0&&blade?ROYAL_BLADES[blade][3]:name;
    b.innerHTML='<small>'+tag+'　'+key+'</small><strong>'+title+'</strong>';
    b.title=title+'　'+tip;b.setAttribute('aria-label',b.title)
   })
  }
  const time=Math.ceil(p.drawCharge/4.8);
  if(time!==slot.time){slot.time=time;root.style.setProperty('--left',time+'%')}
 }
 function choose(index,n){
  const s=slots[index];
  if(s&&!s.root.hidden)s.pending=n
 }
 function take(index,b){
  const s=slots[index];
  if(s?.pending){b.edict=s.pending;s.pending=0}
  return b
 }
 function reset(){for(const s of slots)if(s){s.pending=0;s.root.hidden=true}}
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.('input,textarea,select,dialog,[contenteditable=true]'))return;
  const n=Number(e.code?.match(/^(?:Digit|Numpad)([123789])$/)?.[1]);
  if(n&&scene==='expedition-game')choose(2,n<=3?n:0);
  if(n&&scene==='game'&&!paused)choose(n<=3?0:1,n<=3?n:n-6)
 });
 return {show,take,reset}
}

export const edictCSS=`<style>
.crownActions{position:absolute;bottom:2.8%;left:50%;transform:translateX(-50%);display:flex;gap:5px;z-index:6;pointer-events:none;isolation:isolate;width:min(78%,312px);justify-content:center}
.crownActions[hidden],#arena:has(#overlay.show) .crownActions,.exp-field:has(#expResult:not([hidden])) .crownActions{display:none!important}
#game:has(>#trainingTools:not([hidden])) .crownActions{display:none!important}
.crownActions.second{bottom:auto;top:11%}
#game>.crownActions,#expGame>.crownActions{position:relative;top:auto;left:auto;bottom:auto;transform:none;width:min(100%,340px);margin:5px auto}
#game:has(#overlay.show) .crownActions,#expGame:has(#expResult:not([hidden])) .crownActions{display:none!important}
.crownActions button{position:relative;pointer-events:auto;touch-action:none;display:grid;place-content:center;flex:1;min-width:0;min-height:44px;padding:3px 1px;line-height:1.12;border:1px solid var(--light);border-radius:3px;background:linear-gradient(135deg,var(--shade),#10101dfc 63%);box-shadow:inset 0 0 0 2px #100e19,0 2px 8px #080619a6;white-space:nowrap;--light:#ffc277;--shade:#83311f}
.crownActions button:nth-child(2){--light:#d8baff;--shade:#51278b}
.crownActions button:nth-child(3){--light:#85fbe4;--shade:#12645d}
.crownActions button:after{content:'';position:absolute;bottom:0;left:0;height:2px;width:var(--left);background:var(--light)}
.crownActions button small{font:700 10px/1.2 sans-serif;color:var(--light)}
.crownActions button strong{font:900 clamp(14px,3.85vw,19px)/1.2 serif;color:#fff6de}
.crownActions button:active{filter:brightness(1.7)}
@media (max-height:550px) and (orientation:landscape){
 .crownActions{left:46%;width:min(36vw,280px);bottom:2%;gap:3px}
 .crownActions button strong{font-size:clamp(13px,2.2vw,17px)}
}
@media(max-width:600px) and (orientation:landscape){
 .crownActions{left:43%;width:31vw}.crownActions button strong{font-size:12px}
}
</style>`;
