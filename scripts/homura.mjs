// Ordered like FLAME_KEYS. Use the same action dock as the royal roster,
// including story and local P2. No additional polling or animation loop.
export function homuraControls(royal,fx){
 const pads=[];
 function show(index,p,story=false){
  royal.show(index,p,story);
  let pad=pads[index];
  if((p?.f||FIGHTERS[p?.fighter])?.role!=='flameform'||p.down||p.dead||!p.lives||p.legacyArena){
   if(pad&&!pad.root.hidden){pad.pending=0;pad.root.hidden=true}
   return
  }
  fx.warm();
  if(!pad){
   const root=document.createElement('div');
   root.className='crownActions homuraPad'+(index===1?' second':'');
   root.setAttribute('role','group');root.setAttribute('aria-label','焔の秘伝'+(index===1?' 2P':''));
   pad=pads[index]={root,pending:0};
   ['火紋弾','灼熱晶弾','双焔陣','焔昇拳','焔閃拳','反転蹴'].forEach((name,i)=>{
    const b=document.createElement('button');
    b.type='button';b.setAttribute('aria-label','秘伝・'+name);
    b.innerHTML='<i aria-hidden="true"></i><span>'+name+'</span>';
    const choose=()=>{if(!root.hidden)pad.pending=i+1};
    b.onpointerdown=e=>{if(e.button===0){e.preventDefault();e.stopPropagation();choose()}};
    b.onclick=e=>{if(!e.detail)choose()};
    root.appendChild(b)
   });
   const field=story?$('expCanvas').parentElement:$('arena');
   const controls=story?$('expTouch'):$('touchButtons').parentElement;
   const portrait=window.matchMedia?.('(orientation:portrait) and (max-width:850px)');
   const dock=()=>{if(portrait?.matches)controls.after(root);else field.appendChild(root)};
   portrait?.addEventListener?.('change',dock);dock()
  }
  if(pad.root.hidden)pad.root.hidden=false
 }
 function take(index,b){
  const pad=pads[index];
  if(pad?.pending){b.homura=pad.pending;pad.pending=0}
  return royal.take(index,b)
 }
 function reset(){
  royal.reset();
  for(const p of pads)if(p){p.pending=0;p.root.hidden=true}
 }
 return {show,take,reset}
}
export const homuraCSS=`<style>
.crownActions.homuraPad{width:min(70%,372px);bottom:1.4%;gap:3px}
#game>.homuraPad,#expGame>.homuraPad{width:min(100%,432px);margin:0 auto}
.crownActions.homuraPad button{--edge:#f89855;position:relative;overflow:hidden;display:grid;grid-template-rows:25px 16px;justify-items:center;align-items:center;gap:0;min-height:46px;min-width:0;padding:1px 0;border:1px solid var(--edge);border-radius:5px;background:radial-gradient(ellipse at top,#642816,#1d1119 82%);box-shadow:inset 0 0 0 1px #140f16,0 1px 4px #09050c88;color:#fff2d8}
.homuraPad button:after{display:none}
.homuraPad button i{width:27px;height:27px;background:url('/eldias/homura.webp') 0 0/300% 300% no-repeat}
.homuraPad button:nth-child(2) i{background-position:50% 0}
.homuraPad button:nth-child(3) i{background-position:100% 0}
.homuraPad button:nth-child(4) i{background-position:0 50%}
.homuraPad button:nth-child(5) i{background-position:50% 50%}
.homuraPad button:nth-child(6) i{background-position:100% 50%}
.crownActions.homuraPad button:nth-child(3){--edge:#ffe08b;background:linear-gradient(115deg,#7b3312,#171525,#134875)}
.crownActions.homuraPad button:nth-child(5){--edge:#86dbff;background:radial-gradient(ellipse at top,#164783,#111526)}
.homuraPad span{font:800 clamp(10px,3vw,13px)/1.1 serif;white-space:nowrap;letter-spacing:0}
.homuraPad button:active{transform:scale(.94);filter:brightness(1.6)}
@media(orientation:landscape) and (max-height:550px){
 .crownActions.homuraPad{width:min(40vw,344px);left:46%;bottom:1.5%;gap:2px}
 .homuraPad span{font-size:clamp(10px,1.55vw,13px)}
 .crownActions.homuraPad.second{bottom:auto;top:2%}
}
@media(orientation:landscape) and (max-width:620px){
 .crownActions.homuraPad{width:38vw;display:grid;grid-template-columns:repeat(3,1fr);left:44%}
 .crownActions.homuraPad button{grid-template-rows:18px 15px;min-height:38px}
 .homuraPad button i{width:20px;height:20px}
}
</style>`;

// Visuals sample only simulation time. Reflected projectiles keep their art.
export function homuraEffects(){
 let sheet,retry=0;
 const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const rich=()=>!quiet?.matches&&gameUI.prefs.Particles!==false;
 function warm(){
  if(sheet||typeof Image==='undefined'||Date.now()<retry)return;
  sheet=new Image();sheet.decoding='async';sheet.crossOrigin='anonymous';
  sheet.onerror=()=>{sheet=null;retry=Date.now()+30000};
  sheet.src='/eldias/homura.webp'
 }
 function glyph(c,id,x,y,w,h,rot,alpha,face=1){
  if(!sheet?.naturalWidth||alpha<=0)return;
  c.save();c.translate(x,y);c.scale(face,1);c.rotate(rot);c.globalAlpha*=Math.min(alpha,1);
  c.drawImage(sheet,id%3*192,Math.floor(id/3)*192,192,192,-w/2,-h/2,w,h);c.restore()
 }
 function cast(c,p){
  const a=p.attack,id=a?.homura;
  if(!id)return;
  warm();
  const age=a.t-a.start,t=Math.min(1,a.t/a.start),f=a.face||1,x=p.x,y=p.y-29;
  const vivid=rich(),big=id===3,fade=Math.min(1,(a.end-a.t)/7);
  const col=id===5?'#93e9ff':id===6?'#ff876f':'#ffdc8c';
  if(vivid&&age<13){
   const size=(big?112:73)+34*t;
   glyph(c,6,x,y,size,size,a.t*.065,.78*Math.min(1,(13-age)/11),f);
   if(big)glyph(c,8,x-f*35,y-20,155,120,-.24,.76*Math.min(1,(13-age)/10),f);
   if(age>=0&&age<6)glyph(c,7,x+f*29,y,64+age*12,64+age*12,0,.84-age*.14,f)
  }
  if(id<=3&&age<0){
   const size=(big?60:37)*(.45+t*.55);
   glyph(c,id-1,x+f*26,y,size,size,big&&vivid?a.t*.16:0,.98,f)
  }
  if(id>=4&&age>=-3&&age<a.active+8){
   const u=(age+3)/(a.active+11),weight=Math.min(1,(1-u)*3);
   const size=(id===4?133:108)*(vivid?.78+.28*Math.sin(Math.PI*u):.8);
   const dx=id===4?10:id===5?26+u*38:32,dy=id===4?-30*u:id===5?-10:-4;
   glyph(c,id-1,x+dx*f,y+dy,size,size,id===6&&vivid?u*3.4-1.7:0,.92*weight,f)
  }
  // Compact nameplate stays outside the main contact area.
  c.save();c.globalAlpha*=fade;
  c.translate(x,Math.max(17,p.y-134));
  c.fillStyle='#150f1dec';c.fillRect(-48,-11,96,22);c.fillStyle=col;c.fillRect(-48,10,96,1.5);
  c.textAlign='center';c.textBaseline='middle';c.font='bold 14px serif';
  c.fillText(a.label.split('・').slice(0,2).join('・'),0,0,92);c.restore()
 }
 function bolt(c,b,time){
  const id=b.a?.homura;
  if(!id||id>3)return false;
  warm();if(!sheet?.naturalWidth)return false;
  const field=b.style==='field',x=b.x,y=b.y-(field?22:0),f=b.vx<0?-1:1;
  const turn=rich()?time*.09:0;
  if(field){
   glyph(c,6,x,y,87,87,-turn,.86);
   if(rich()&&b.life%11<5)glyph(c,7,x,y,105,105,turn,.86-.16*(b.life%11))
  }
  const d=field?64:2*b.r+15;
  if(!field&&rich())glyph(c,id-1,x-f*d*.42,y,d*1.36,d*.8,0,.35,f);
  glyph(c,id-1,x-(id===1?5:0)*f,y,d,d,id===3?turn:0,1,f);
  return true
 }
 function impact(c,hit){
  if(!rich())return;
  warm();
  const {id,x,y,t,f}=hit,u=1-t/14,d=(id===3?156:109)*(1+u*.48);
  glyph(c,7,x,y,d,d,.33*u,.92*(1-u));
  if(id===3){
   glyph(c,6,x,y,d*1.1,d*1.1,-u*1.3,1-u);
   glyph(c,8,x+f*u*48,y-18,146,118,-.28,.92*(1-u),f)
  }else if(id===6||id===5){
   glyph(c,id-1,x+f*22*u,y-18*u,d,d,id===6?1.1+u*2:-.42,.84*(1-u),f)
  }
 }
 return {cast,bolt,warm,impact}
}
