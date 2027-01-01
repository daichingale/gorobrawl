// Serialized into the game next to mountReel. The finale dialog owns playback,
// seeking and dismissal. Every effect is a function of its audio clock.
export function mountRaidEnding(page,s,quiet){
 const party=s.players.map((p,i)=>{
  const f=FIGHTERS[p.fighter],face=i<s.players.length/2?1:-1,name=brawlDisplayName(f);
  return {
   figure:{f,face,i,type:p.fighter,ground:true,vy:0,vx:0,outfit:p.outfit??s.outfits?.[p.id]??0},
   name,label:p.label&&p.label!==name?p.label:'P'+(i+1),first:p.id===s.summit?.winner,twin:!!p.twin
  }
 });
 const first=party.find(p=>p.first)||party[0];
 const roll=[
  [0,4,'第七鐘楼　／　頂上','三つの影が消えた日','終焉の神獣が光にほどけた。ひび割れた鐘が、一度だけ鳴った。'],
  [5,6,'山あいの街','灯りの返事','谷の向こうで、ひとつ、またひとつ。窓に灯りがともっていく。'],
  [10,7,'夜明けの回廊','帰り道',party.length===1?'遠い街の灯りを頼りに、'+first.name+'は朝もやの中を歩きだした。':first.name+'が振り返る。崩れる塔を駆け上がった仲間が、みんないた。'],
  [15.5,7,'討伐隊の記録','第七鐘楼、踏破',party.length===1?'たったひとりで、三つの災いに終止符を打った。':'「帰ろうか」　誰かがそう言って、みんなが笑った。'],
  [22,7,'企画・制作','団長　×　ChatGPT','エンディング曲　「第七鐘の帰還」','credit'],
  [27,7,'第七鐘の帰還','「おかえりなさい」','街じゅうの鐘が、帰ってきた'+(party.length===1?'英雄':'英雄たち')+'を迎えた。']
 ];
 const screen=document.createElement('div'),canvas=document.createElement('canvas');
 screen.className='epScreen';
 canvas.width=960;canvas.height=540;canvas.style.cssText='display:block;width:100%;height:100%';
 canvas.textContent=party.map(p=>(p.first?'先着　':'')+p.label+'　'+p.name).join('、');
 const c=canvas.getContext('2d'),words=page.querySelector('#finalWords'),fallback=page.querySelector('#finalScene');
 screen.append(canvas);page.prepend(screen);
 const art=new Image(),clamp=x=>Math.min(1,Math.max(0,x));
 let last;
 art.onload=()=>{if(last&&screen.isConnected)paint(...last)};
 art.src='/eldias/raid/homecoming.webp';
 function glow(x,y,r,colour){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,colour);g.addColorStop(1,'#ffab4200');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function bell(t){
  for(let i=0;i<3;i++){
   const u=clamp((t-.55-i*.46)/3);
   if(!u||u===1)continue;
   c.save();c.globalAlpha*=.6*(1-u);
   glow(795,303,160,'#ffda89');
   c.strokeStyle='#fff6b6';c.lineWidth=3-2*u;c.beginPath();c.ellipse(795,330,970*u,177*u,-.1,0,Math.PI*2);c.stroke();
   c.restore()
  }
 }
 function village(t){
  // Windows follow the roads in the second quadrant of the painting.
  const lights=[[730,158],[695,196],[662,206],[611,231],[561,244],[533,267],[485,276],[451,296],[427,326],[383,340],[351,353],[316,379],[280,401],[232,421],[179,434]];
  lights.forEach(([x,y],i)=>{
   const u=clamp((t-5.2-i*.25)*3);
   if(!u)return;
   glow(x,y,u*(24+i),'#ffc466d9');
   c.fillStyle='#fffadc';c.fillRect(x,y,2*u,6*u)
  })
 }
 function homecoming(t){
  const step=party.length===4?215:242;
  for(const [i,p] of party.entries()){
   const {figure:f,first,twin}=p;
   const target=480+(i-(party.length-1)/2)*step;
   const left=Math.max(0,190*(13.45-t));
   const x=target-f.face*left,y=335;
   f.vx=left?f.face*2:0;
   const frame=t*30+i*9;
   c.save();
   c.fillStyle='#180f23a8';c.beginPath();c.ellipse(x,y+1,twin?85:62,10,0,0,Math.PI*2);c.fill();
   const size=(twin?1.45:party.length===4?1.82:2.06)/(f.f.size||1);
   if(twin)avatar(c,{...f,secondary:true},x-f.face*39,y-2,size,-f.face,frame+7,true);
   avatar(c,f,x+(twin?f.face*39:0),y,size,f.face,frame,true);
   c.restore();
   const alpha=clamp((t-15.5-i*.21)*2);
   if(!alpha)continue;
   c.save();c.globalAlpha*=alpha;c.translate(target,44);
   const gold=first?'#ffe291':'#eedaca';
   c.fillStyle='#0b1124d9';c.fillRect(-100,0,200,77);
   c.fillStyle=gold;c.fillRect(-100,0,200,1.5);
   c.textAlign='center';c.font='600 22px system-ui,sans-serif';
   c.fillText((first?'◆ ':'')+p.label,0,27,186);
   c.fillStyle='#fff9ee';c.font='bold 28px "Yu Mincho",serif';c.fillText(p.name,0,62,186);
   c.restore()
  }
 }
 function dawn(t){
  for(let i=0;i<7;i++){
   const x=(t-22)*85+40-i*35,y=174-(t-22)*9+i*11+18*Math.sin(i);
   const wing=8*Math.sin(t*6+i*.6);
   c.fillStyle='#40354b';c.beginPath();c.moveTo(x-12,y-wing);
   c.quadraticCurveTo(x-4,y-4,x,y);c.quadraticCurveTo(x+4,y-4,x+12,y-wing);
   c.quadraticCurveTo(x+5,y-1,x,y+4);c.quadraticCurveTo(x-5,y-1,x-12,y-wing);c.fill()
  }
 }
 function draw(k,t,alpha){
  const frame=[0,1,2,2,3,3][k],w=art.naturalWidth/2,h=art.naturalHeight/2;
  c.save();c.globalAlpha=alpha;
  if(w&&h)c.drawImage(art,frame%2*w+2,Math.floor(frame/2)*h+2,w-4,h-4,0,0,960,540);
  [bell,village,homecoming,dawn][frame](t);
  for(let i=0;i<42;i++){
   const x=(i*271+t*19+10*Math.sin(i+t))%980-10,y=(i*221+3000-t*(15+i%8))%560-10;
   c.fillStyle=i%3?'#ffe9a8a6':'#fff6eadb';
   c.beginPath();c.ellipse(x,y,1+i%3,1+i%2,t+i,0,2*Math.PI);c.fill()
  }
  c.restore()
 }
 function paint(k,t){
  last=[k,t];
  const start=roll[k][0],end=roll[k+1]?.[0]??32,still=quiet.matches;
  const blend=still||k===3||k===5?1:clamp((t-start)/.8);
  fallback?.toggleAttribute('hidden',!!art.naturalWidth);
  page.dataset.style=roll[k][5]||'scene';
  words.style.opacity=still?1:clamp(Math.min((t-start)/.65,(end-t)/.52));
  screen.style.opacity=still?1:clamp((32-t)/.75);
  c.clearRect(0,0,960,540);
  if(blend<1&&k>0)draw(k-1,t,1);
  draw(k,still?end-.5:t,blend)
 }
 return {roll,paint,remove(){
  art.onload=null;screen.remove();fallback?.removeAttribute('hidden');
  words.style.removeProperty('opacity');delete page.dataset.style
 }}
}
