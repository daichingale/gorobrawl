// Short labels also appear in the move guide, battle log and on touch screens.
export const edicts=[null,
 ['天断剣','星葬雨','聖還'],
 ['滅爪葬','紅蓮雨','獣王咆'],
 ['虚無天','砕月','冥転'],
 ['断命鋏','千針葬','命紡ぎ'],
 ['白夜翔','流星羽','転生羽'],
 ['終天輪','日蝕雨','再創世']
];
export function awaken(m,p){
 const pick=p.buffer.edict?.pick,id=p.f.regalia;
 if(!pick||!id||p.legacyArena||p.dead||p.stun||p.guard||p.dodge||p.ledge||p.hold||p.heldBy!=null)return;
 if(!(p.powerMeter>=100||p.royalCharge>0)){delete p.buffer.edict;return}
 if(p.attack&&!p.attack.linked&&!p.attack.wheel)return;
 const label=EDICTS[id][pick-1],o=closest(m,p),face=p.face;
 const a={kind:'special',face,dir:'side',air:!p.ground,label,t:0,hit:new Set(),decree:true,
  edict:pick,royalEnd:true,tint:p.f.color,growth:.118,angle:-.66,flight:'arc'};
 if(pick===1){
  Object.assign(a,{finisher:label,start:id===3||id===6?11:7,active:7,end:40,
   dmg:[0,26,25,30,26,24,28][id],k:13,r:[0,96,83,102,88,76,113][id],radial:true,sky:id===2||id===3?4:0});
  if(id===2||id===4){
   const count=id===2?5:4;
   Object.assign(a,{repeatEvery:3,chainLink:true,royalSeries:true,upFinish:true,active:count*3,
    dmg:id===2?4:4.6,end:44})
  }
  if(id===5)Object.assign(a,{spinDash:true,spinSpeed:14,active:12,angle:-.42});
  p.vx=face*4
 }else if(pick===2){
  Object.assign(a,{start:15,active:1,end:41,r:0,count:5,spread:53,radius:19,
   dmg:13,k:10,sky:1,targetX:o?.x??p.x+face*140,targetY:o?.y??p.y,action:'skyRain'})
 }else{
  Object.assign(a,{dir:'up',start:1,active:10,end:31,dmg:10,k:9.3,r:78,radial:true,angle:-1.28});
  p.damage=Math.max(0,p.damage-15);p.inv=Math.max(p.inv,14);
  p.ground=false;p.groundOn=null;p.coyote=0;p.vy=-12;p.vx=face*2
 }
 p.attack=a;p.buffer={};p.powerMeter=p.royalCharge=0;
 burst(m,p.x,p.y-33,p.f.color,28);notify(m,label)
}
export function edictControls(){
 const slots=[];
 function show(index,p,story=false){
  const form=p?.f?.regalia||FIGHTERS[p?.fighter]?.regalia;
  let slot=slots[index];
  if(!form||p.dead||p.down||!p.lives||!(p.powerMeter>=100||p.royalCharge>0)){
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
  if(slot.form!==form){
   slot.form=form;slot.pending=0;
   buttons.forEach((b,i)=>{
    const key=index===1?7+i:1+i;
    const title=EDICTS[form][i],tip=['周囲を撃墜','頭上を狙う','15％回復＋上昇'][i];
    b.innerHTML='<small>'+['撃','天','癒'][i]+'　'+key+'</small><strong>'+title+'</strong>';
    b.title=title+'　'+tip;b.setAttribute('aria-label',b.title)
   })
  }
  const time=p.powerMeter>=100?100:Math.ceil(p.royalCharge/1.8);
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
