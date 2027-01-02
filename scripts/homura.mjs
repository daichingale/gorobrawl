// Read-only. Keep ordinary stick, weak and special inputs for every mode.
export function homuraControls(royal,fx){
 const pads=[];
 function show(index,p,story=false){
  royal.show(index,p,story);
  let pad=pads[index];
  if((p?.f||FIGHTERS[p?.fighter])?.role!=='flameform'||p.down||p.dead||!p.lives||p.legacyArena){
   if(pad&&!pad.root.hidden)pad.root.hidden=true;
   return
  }
  fx.warm();
  if(!pad){
   const root=document.createElement('div');
   root.className='crownActions fireMarks'+(index===1?' second':'');
   root.innerHTML='<b></b><span></span>';
   const portrait=window.matchMedia?.('(orientation:portrait) and (max-width:850px)');
   pad=pads[index]={root,portrait};
   pad.dock=()=>{
    if(portrait?.matches)(pad.story?$('expTouch'):$('touchButtons').parentElement).after(root);
    else (pad.story?$('expCanvas').parentElement:$('arena')).appendChild(root)
   };
   portrait?.addEventListener?.('change',pad.dock)
  }
  if(pad.story!==story){pad.story=story;pad.dock()}
  const {root}=pad;
  if(root.hidden)root.hidden=false;
  const mask=p.fireMarks||0,time=Math.ceil((p.dragonTime||0)/60),face=p.cmdHistory?.length?p.cmdFace:p.face;
  if(pad.mask===mask&&pad.time===time&&pad.face===face)return;
  Object.assign(pad,{mask,time,face});
  const f=face===-1?'←':'→';
  const count=mask.toString(2).split('1').length-1;
  root.classList.toggle('awake',!!time);
  root.firstChild.textContent=time?'龍門 '+time+'秒':'火印 '+count+'/3';
  const suggestions=[[1,'↓'+f+'＋必殺'],[5,f+'↓＋弱'],[4,f+'↓＋必殺']];
  root.lastChild.textContent=time?'↓'+f+'↓'+f+'＋必殺':'次の例  '+suggestions.find(([id])=>!(mask&(1<<(id-1))))?.[1]
 }
 function reset(){
  royal.reset();
  for(const p of pads)if(p)p.root.hidden=true
 }
 return {show,take:royal.take,reset}
}
export const homuraCSS=`<style>
.crownActions.fireMarks{width:max-content;white-space:nowrap;align-items:center;bottom:1.5%;padding:4px 9px;gap:9px;pointer-events:none;background:linear-gradient(105deg,#361516ed,#0c1024ed);border:1px solid #ad7443;border-radius:4px;font:700 clamp(11px,1.6vw,14px)/1.25 sans-serif;color:#fff2d5}
#game>.fireMarks,#expGame>.fireMarks{width:max-content;max-width:100%;margin:2px auto}
.fireMarks b{color:#ffbd78}
.fireMarks.awake{background:linear-gradient(110deg,#78220f,#14336a);border-color:#ffdb88}
.fireMarks.awake b{color:#ffed96}
.fireMarks.second{bottom:auto;top:10%}
</style>`;

// Visuals sample only simulation time. Reflected projectiles keep their art.
export function homuraEffects(){
 let sheet,retry=0;
 const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const rich=()=>!quiet?.matches&&(typeof gameUI==='undefined'||gameUI.prefs.Particles!==false);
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
 function aura(c,p,t){
  warm();if(!rich())return;
  glyph(c,6,p.x,p.y-28,105,105,t*.036,.68);
  for(const d of [-1,1])glyph(c,2,p.x+d*36,p.y-28+d*Math.sin(t*.08)*17,29,29,d*t*.1,.95,d)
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
   if(a.dragon)glyph(c,8,x+f*54,y-42,180,153,-.14,.9,-f);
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
  if(b.a.dragon&&rich())glyph(c,8,x-44*f,y-14,160,112,-.1,.86,f);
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
  if(hit.dragon)glyph(c,8,x-f*u*75,y+12,210,176,.26,1-u,-f);
  if(id===3){
   glyph(c,6,x,y,d*1.1,d*1.1,-u*1.3,1-u);
   glyph(c,8,x+f*u*48,y-18,146,118,-.28,.92*(1-u),f)
  }else if(id===6||id===5){
   glyph(c,id-1,x+f*22*u,y-18*u,d,d,id===6?1.1+u*2:-.42,.84*(1-u),f)
  }
 }
 return {aura,cast,bolt,warm,impact}
}
