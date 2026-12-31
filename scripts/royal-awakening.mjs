// Short labels also appear in the move guide, battle log and on touch screens.
export const edicts=[null,
 ['天断剣','星葬雨','聖還'],
 ['滅爪葬','紅蓮雨','獣王咆'],
 ['虚無天','砕月','冥転'],
 ['断命鋏','千針葬','命紡ぎ'],
 ['白夜翔','流星羽','転生羽'],
 ['終天輪','日蝕雨','再創世']
];
export const vows=[null,
 ['二剣共鳴','同じストック中に異なる2属性の剣で近接攻撃を当てる。飛び道具とガードは対象外。'],
 ['血爪解放','つかみ成功。8秒間、移動速度1.6倍。すべての地上・空中弱が3ヒット。'],
 ['深淵歩','相手の近くで回避2回。地上は左右を入れてガード、空中はガード。地上と空中の合計でよい。ジャスト回避は1回で覚醒。影渡りも再使用可能に。'],
 ['命の織機','2回ガード、または近接ジャストガード1回。発動時に12％回復。'],
 ['天翔無窮','空中で合計3秒行動。8秒間、空中移動速度1.5倍で空中ジャンプ無制限。'],
 ['終焉五刻','生存15秒ごとに最大威力の強打を5回分装填。']
];
export function fulfill(m,p,id){
 if(p.f.regalia!==id||p.legacyArena||p.dead||p.lives<=0||p.drawLock>0)return;
 p.drawCharge=480;p.drawLock=id===6?0:720;p.vowCount=p.firstBlade=0;
 if(id===2)p.fury=480;
 if(id===3&&p.artLocks)p.artLocks[0]=0;
 if(id===4)p.damage=Math.max(0,p.damage-12);
 if(id===5)p.soar=480;
 if(id===6)p.heavyBank=5;
 burst(m,p.x,p.y-25,p.f.color,24);notify(m,vows[id][0]+'・覚醒')
}
export function vowMeter(p){
 const id=p.f.regalia,n=p.vowCount||0;
 if(p.heavyBank&&id===6)return ['強×'+p.heavyBank+' '+Math.ceil((900-n)/60)+'秒',p.heavyBank*20];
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
 const label=pick===1&&blade?ROYAL_BLADES[blade][3]:EDICTS[id][pick-1],o=closest(m,p),face=p.face;
 const a={kind:'special',face,dir:'side',air:!p.ground,label,t:0,hit:new Set(),decree:true,
  edict:pick,blade,royalEnd:true,tint:blade?ROYAL_BLADES[blade][1]:p.f.color,growth:.118,angle:-.66,flight:'arc'};
 if(pick===1){
  Object.assign(a,{finisher:label,start:id===3||id===6?11:7,active:7,end:40,
   dmg:[0,26,25,30,26,24,28][id],k:13,r:[0,96,83,102,88,76,113][id],radial:true,sky:id===2||id===3?4:0});
  if(id===2||id===4){
   const count=id===2?5:4;
   Object.assign(a,{repeatEvery:3,chainLink:true,royalSeries:true,upFinish:true,active:count*3,
    dmg:id===2?4:4.6,end:44})
  }
  if(id===5)Object.assign(a,{spinDash:true,spinSpeed:14,active:12,angle:-.42});
  p.vx=face*4;
  if(blade===1){
   shadowStep(m,p,a,o);
   Object.assign(a,{start:2,active:9,repeatEvery:3,chainLink:true,royalSeries:true,upFinish:true,dmg:6})
  }
  if(blade===2)Object.assign(a,{burn:true,r:119,dmg:36,k:15});
  if(blade===3)Object.assign(a,{frost:true,r:150,dmg:20});
  if(blade===4){
   p.ground=false;p.arc=p.groundOn=null;p.vy=-9;
   Object.assign(a,{dir:'up',start:1,active:18,repeatEvery:3,chainLink:true,royalSeries:true,
    upFinish:true,dmg:4.5,r:90,angle:-1.49})
  }
 }else if(pick===2){
  Object.assign(a,{start:15,active:1,end:41,r:0,count:5,spread:53,radius:19,
   dmg:13,k:10,sky:1,targetX:o?.x??p.x+face*140,targetY:o?.y??p.y,action:'skyRain'})
 }else{
  Object.assign(a,{dir:'up',start:1,active:10,end:31,dmg:10,k:9.3,r:78,radial:true,angle:-1.28});
  p.damage=Math.max(0,p.damage-15);p.inv=Math.max(p.inv,14);
  p.ground=false;p.groundOn=null;p.coyote=0;p.vy=-12;p.vx=face*2
 }
 p.attack=a;p.buffer={};p.drawCharge=0;
 burst(m,p.x,p.y-33,p.f.color,28);notify(m,label)
}
export function edictControls(){
 const slots=[];
 function show(index,p,story=false){
  const form=p?.f?.regalia||FIGHTERS[p?.fighter]?.regalia;
  let slot=slots[index];
  if(!form||p.dead||p.down||!p.lives||!(p.drawCharge>0)){
   if(slot){slot.root.hidden=true;slot.pending=0}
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
  root.hidden=false;
  const blade=form===1?p.blade||0:0;
  if(slot.form!==form||slot.blade!==blade){
   slot.blade=blade;slot.form=form;slot.pending=0;
   buttons.forEach((b,i)=>{
    const key=index===1?7+i:1+i;
    const title=i===0&&blade?ROYAL_BLADES[blade][3]:EDICTS[form][i],tip=['周囲を撃墜','頭上を狙う','15％回復＋上昇'][i];
    b.innerHTML='<small>'+['撃','天','癒'][i]+'　'+key+'</small><strong>'+title+'</strong>';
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
