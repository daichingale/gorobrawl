export const cityMarkup=`<section id="cityDistrict" hidden aria-labelledby="cityTitle">
 <header><div><small id="cityCoords"></small><h2 id="cityTitle">王都アステリア</h2></div>
 <button id="cityWave" type="button">挨拶</button><button id="cityClose" type="button">戻る</button></header>
 <div id="cityMap" tabindex="0" role="application" aria-label="王都。スティックか矢印で移動、スペースでジャンプ。目的地をタップで自動移動。決定はEnter">
 <canvas id="cityCanvas" width="1" height="1"></canvas>
 <canvas id="cityMinimap" width="180" height="120" aria-label="街の地図"></canvas>
 <div id="cityNotice" role="status"></div></div>
 <div class="city-controls">
 <div id="cityStick" role="group" aria-label="移動スティック"><i></i></div>
 <button type="button" id="cityJump">ジャンプ</button>
 <div id="cityStatus"></div><button id="cityAct" class="primary"></button></div>
 <nav id="cityRoutes" aria-label="行き先"></nav>
 <dialog id="cityTalk" aria-labelledby="cityNPC">
 <div id="cityInside"><div id="cityFace"></div><button id="cityDismiss" aria-label="会話を閉じる">×</button></div>
 <article><small id="cityPlace"></small><h2 id="cityNPC"></h2><p id="cityLine"></p><div id="cityActions"></div></article>
 </dialog></section>`;

export const cityStyle=`
#onlineLobby #cityOpen{min-height:36px;padding:6px 10px;font-size:12px;white-space:nowrap}
#onlineLobby #cityDistrict[hidden],#onlineLobby #roomPanel[data-city=true]>:not(#cityDistrict){display:none!important}
#onlineLobby #cityDistrict{position:fixed;inset:0;z-index:800;display:flex;flex-direction:column;overflow:auto;background:#090f19;color:#ffe7ba;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);overscroll-behavior:contain}
body.city-active{overflow:hidden}
#cityDistrict header,#cityDistrict .city-controls,#cityRoutes{display:flex;align-items:center;gap:8px;padding:8px 3%;background:linear-gradient(105deg,#1b2735,#0c121d);border-block:1px solid #866d45}
#cityDistrict header{margin:0}
#cityDistrict header div{margin-right:auto}
#onlineLobby #cityDistrict #cityAct{border-radius:50%;width:72px;height:72px;border:3px double #ffe5a3;box-shadow:0 0 14px #ffc47738,inset 0 0 15px #57250780;background:radial-gradient(#ffe9ac,#bb8944);color:#291709;font:bold 16px serif;padding:2px}
#onlineLobby #cityDistrict h2{font:600 clamp(16px,3vw,24px)/1.4 'Yu Mincho',serif;letter-spacing:.1em;margin:0}
#cityDistrict small{font:11px system-ui;color:#e2ba7e;letter-spacing:.09em}
#onlineLobby #cityDistrict button{font-size:13px;min-height:40px;min-width:0;padding:5px 10px;touch-action:manipulation}
#cityMap{flex:1;min-height:220px;position:relative;overflow:hidden;background:radial-gradient(#233950,#0e1a31);touch-action:none;cursor:pointer}
#cityMap:focus{outline:none}
#cityCanvas{width:100%;height:100%;position:absolute;inset:0;display:block}
#cityMinimap{position:absolute;right:8px;top:8px;width:84px;height:56px;border:1px solid #bf9c61;box-shadow:0 3px 12px #0008}
#cityNotice{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);background:#08101bea;padding:7px 16px;border-block:1px solid #b69a68;font-size:13px;text-align:center;width:max-content;max-width:95%;pointer-events:none}
#cityNotice:empty{display:none}
#cityStatus{flex:1;line-height:1.55;color:#efe3c5;font-size:12px;overflow-wrap:anywhere}
#cityStatus b{display:block;font-size:14px;color:#ffda92}
#cityDistrict #cityRoutes{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;border-top:none;padding-top:0}
#onlineLobby #cityRoutes button{padding:3px 1px;background:#101a26;color:#efdab5;font-family:serif}
#onlineLobby #cityRoutes button[aria-current=true]{border-color:#f1c378;background:#493825;color:#fff4ca}
#onlineLobby #cityTalk{padding:0;border:1px solid #d8ab67;background:#101923;color:#f3e4ce;width:min(420px,94vw);max-height:92dvh;overflow:auto;box-shadow:0 10px 65px #000b}
#cityTalk::backdrop{background:#050918b8}
#cityInside{position:relative;height:clamp(88px,25dvh,200px);background-size:300% auto;border-bottom:1px solid #b58d53}
#cityFace{width:clamp(80px,16dvh,132px);aspect-ratio:1;position:absolute;bottom:-12px;left:16px;border:2px solid #caa567;border-radius:50%;box-shadow:0 5px 14px #000b;background-size:300% 200%}
#cityDismiss{position:absolute;right:8px;top:8px;width:40px}
#cityTalk article{padding:20px 18px 16px}
#cityTalk p{white-space:pre-line;line-height:1.7;margin:8px 0 14px;font-size:14px}
#cityActions{display:flex;gap:6px;flex-wrap:wrap}
#cityActions button{flex:auto}
@media(max-width:600px){#cityDistrict #cityRoutes{grid-template-columns:repeat(3,1fr)}#onlineLobby #cityAct{max-width:27%;padding:5px}}
@media(max-height:500px) and (orientation:landscape){
 #onlineLobby #cityDistrict{display:grid;grid-template-columns:1fr 210px;grid-template-rows:auto 1fr auto}
 #cityMap{grid-row:1/4;grid-column:1}#cityDistrict header{flex-wrap:wrap}#cityDistrict header div{width:100%}
 #cityDistrict .city-controls{display:grid;grid-template-columns:1fr auto;align-content:center;gap:4px}
 #cityStatus{grid-column:1/-1;grid-row:1;text-align:center}
 #cityStatus b{display:inline;margin-right:8px}
 #cityMinimap{top:auto;bottom:6px}
 #cityDistrict #cityRoutes{grid-template-columns:repeat(3,1fr)}#onlineLobby #cityRoutes button{font-size:11px}
}
#onlineLobby .online-top{
 display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 42px;
 grid-template-areas:"title title exit" "town profile profile";align-items:center;
 gap:10px;padding:14px;border:1px solid #9b8152;border-radius:5px;
 background:linear-gradient(100deg,#091221ee,#0e182c70 68%,#080e19aa),url(/eldias/asteria-town.webp) center 38%/cover;
 box-shadow:inset 0 0 30px #06091499;margin:5px 0 0
}
#onlineLobby .online-top h2{grid-area:title;font-size:clamp(18px,5vw,26px);color:#fff0ca;letter-spacing:.08em;text-shadow:0 2px 4px #000}
#onlineLobby .online-top h2:before{content:'ASTERIA   /   ONLINE';display:block;color:#f8d397;font:11px Georgia;letter-spacing:.23em;margin-bottom:4px}
#onlineLobby .online-top #onlineExit{grid-area:exit;border-radius:50%;width:42px;height:42px;padding:0;background:#0c1527d9;color:#ffebc8;border:1px solid #dbc598a3;font-size:20px}
#onlineLobby .online-top :is(#cityOpen,#lobbyProfileButton){width:100%;min-width:0;min-height:44px;border-radius:3px;font:600 clamp(11px,3.3vw,15px) serif;letter-spacing:.04em;padding:4px;border:1px solid #bda67a;background:#0b1424e8;color:#fff1ce}
#onlineLobby .online-top #cityOpen{grid-area:town;color:#24190c;background:linear-gradient(115deg,#d3ab68,#ffedbc,#dfba78);border-color:#ffdfa0;text-shadow:none}
#onlineLobby .online-top #cityOpen:before{content:'✧';margin-right:.45em}
#onlineLobby .online-top #lobbyProfileButton{grid-area:profile}
#onlineLobby>.outputMode{display:flex;justify-content:flex-end;align-items:center;gap:3px;margin:0;padding:6px 0;border:0}
#onlineLobby>.outputMode button{font-size:12px;padding:3px 12px;min-height:34px}
#onlineLobby #onlineStatus{font-size:13px;line-height:1.55;margin:0 0 7px;color:#ded9cd}
#onlineLobby #seekOpen{width:100%;min-height:43px;background:linear-gradient(100deg,#13233a,#223950,#13233a);font:600 14px serif;letter-spacing:.1em}
@media(min-width:720px){
 #onlineLobby .online-top{grid-template-columns:1fr 144px 174px 42px;grid-template-areas:"title town profile exit";padding:20px}
}
#cityDistrict #cityStick{position:relative;display:grid;place-items:center;flex:none;width:96px;height:96px;border:3px double #ad925e;border-radius:50%;touch-action:none;user-select:none;background:repeating-conic-gradient(#c8ae763d 0 2deg,transparent 2deg 45deg),radial-gradient(#32475b,#0b101e 68%);box-shadow:inset 0 0 12px #000}
#cityStick i{pointer-events:none;width:43px;height:43px;border-radius:50%;border:1px solid #ffe6ae;background:radial-gradient(circle at 35% 26%,#fffbd9,#ce9a53 58%,#56351a);box-shadow:0 4px 7px #000a,inset 0 -3px 5px #6f411a}
#onlineLobby #cityDistrict #cityJump{flex:none;touch-action:none;user-select:none;border-radius:50%;width:68px;height:68px;border:3px double #98e5ff;background:radial-gradient(at 40% 20%,#43698b,#101e33);color:#ecfaff;font-weight:bold;padding:0}
#cityDistrict #cityStatus{order:1}
#cityDistrict #cityJump{order:2}
#cityDistrict #cityAct{order:3}
#cityJump:before{content:'↑';display:block;font-size:19px}
#cityDistrict #cityAct{flex:none}
@media(max-width:365px){#cityDistrict .city-controls{gap:4px;padding-inline:4px}#cityDistrict #cityStick{width:80px;height:80px}}
@media(max-height:500px) and (orientation:landscape){
 #cityDistrict #cityStick{position:fixed;bottom:14px;left:16px}
 #cityDistrict .city-controls{grid-template-columns:1fr 1fr;justify-items:center}
}
`;

export function cityClient(){
 const root=$('cityDistrict');
 if(!root?.querySelectorAll){cityClient.render=()=>{};return}
 const map=$('cityMap'),canvas=$('cityCanvas'),mini=$('cityMinimap'),talk=$('cityTalk');
 const places=['星泉広場','騎士団広間','王都大門','宵待亭','鍛冶工房','修練塔'];
 const names=['泉守 リュネ','騎士長 オルガ','門番 ヴェラ','宿主 ミロ','鍛冶師 ゼナ','剣師 朔'];
 const colors=['#ffe081','#64e5ff','#ff926e','#df9bff'];
 const lights=[0,1,2,0,0,4];
 const paths=[...citySites,[.353,.471],[.397,.351],[.595,.35],[.654,.474],[.385,.56],[.61,.56],[.5,.745],[.504,.94]];
 const edges=[[0,10],[10,6],[6,7],[7,8],[8,9],[9,11],[11,0],[1,7],[2,8],[3,6],[4,10],[5,11],[0,12],[12,13]];
 const distance=(a,b)=>Math.hypot(a[0]-b[0],(a[1]-b[1])*2/3);
 const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const bound=(v,l,h)=>Math.max(l,Math.min(h,v));
 function road(p){
  let best=Infinity,out;
  for(const [i,j] of edges){
   const a=paths[i],b=paths[j],dx=b[0]-a[0],dy=(b[1]-a[1])*2/3;
   const t=bound(((p[0]-a[0])*dx+(p[1]-a[1])*dy*2/3)/(dx*dx+dy*dy),0,1);
   const q=lerp(a,b,t),delta=distance(q,p);
   if(delta<best){best=delta;out={i,j,q}}
  }
  return out
 }
 // Shortest path around the fountain, never through the water or the houses.
 function route(from,to){
  const s=road(from),t=road(to),v=[...paths,s.q,t.q],a=paths.length,b=a+1;
  const graph=[...edges,[a,s.i],[a,s.j],[b,t.i],[b,t.j]];
  if(s.i===t.i&&s.j===t.j)graph.push([a,b]);
  const dist=v.map(()=>Infinity),prev=[],done=new Set();dist[a]=0;
  while(!done.has(b)){
   let u=-1;
   for(let i=0;i<v.length;i++)if(!done.has(i)&&(u<0||dist[i]<dist[u]))u=i;
   done.add(u);
   for(const [i,j] of graph){
    if(i!==u&&j!==u)continue;
    const n=i===u?j:i,d=dist[u]+distance(v[u],v[n]);
    if(d<dist[n]){dist[n]=d;prev[n]=u}
   }
  }
  const list=[];for(let i=b;i!==a;i=prev[i])list.unshift(v[i]);
  return list
 }
 const key='brawl.asteria.1.'+location.pathname;
 let earned=0,trim=0;
 try{
  const v=JSON.parse(localStorage.getItem(key));
  earned=(v?.earned|0)&7;
  if([1,2,3].includes(v?.trim)&&earned&(1<<(v.trim-1)))trim=v.trim
 }catch{}
 const peers=new Map(),waves=new Map(),motion=new Map();
 let portraits;
 let pos=citySites[0],goal=[],face=1,last=0,frame=0,noticeTimer,waveTimer,stepTimer,festival=0,sceneImage;
 let sent=0,dirty=false,link,active=-1,site=-2,opening=-1,connected=false,mask=0;
 let w,h,ratio,scale,left,top;
 const send=(action,extra)=>{if(link&&link===roomSocket)roomSend({type:'city',action,...extra})};
 const near=()=>nearestCitySite(citySites,...pos);
 const buttons=places.map((name,i)=>{
  const b=document.createElement('button');b.textContent=name;b.type='button';
  b.onclick=()=>go(i);$('cityRoutes').append(b);return b
 });
 function notice(message){
  clearTimeout(noticeTimer);$('cityNotice').textContent=message;
  noticeTimer=setTimeout(()=>$('cityNotice').textContent='',3600)
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify({earned,trim}))}catch{notice('保存できないため、この画面でのみ有効です')}
 }
 function refresh(){
  let lit=0;
  for(const p of peers.values())lit|=p[3];
  const i=near();
  setText($('cityCoords'),'旅人 '+Math.max(1,peers.size)+'人　／　星灯 '+lights.filter(b=>lit&b).length+' / 3');
  if(site===i&&lit===mask)return;
  site=i;mask=lit;
  for(const [n,b] of buttons.entries()){
   b.setAttribute('aria-current',String(i===n));
   setText(b,(lights[n]&lit?'✦ ':'')+places[n])
  }
  const place=i<0?'王都の回廊':places[i];
  $('cityStatus').innerHTML='<b>'+place+'</b>'+(i<0?'行き先を選んで歩く':names[i]);
  setText($('cityAct'),i<0?'広場へ':i===3||i===4?'入る':'話す')
 }
 function resize(){
  if(root.hidden)return;
  w=map.clientWidth;h=map.clientHeight;if(!w||!h)return;
  ratio=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(1400000/(w*h)));
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  scale=Math.max(w,h*1.5,660);
  paint(performance.now())
 }
 function paint(now){
  if(root.hidden||!w||!h)return;
  const c=canvas.getContext('2d'),m=mini.getContext('2d'),height=scale*2/3;
  left=bound(w/2-pos[0]*scale,w-scale,0);
  top=bound(h/2-pos[1]*height,h-height,0);
  top=Math.max(top,Math.min(0,Math.min(110,h*.46)-pos[1]*height));
  const x=p=>left+p[0]*scale,y=p=>top+p[1]*height;
  c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);
  if(sceneImage?.naturalWidth)c.drawImage(sceneImage,left,top,scale,height);
  m.fillStyle='#0b1523';m.fillRect(0,0,180,120);
  for(const [i,j] of edges){
   const u=paths[i],v=paths[j];
   m.strokeStyle='#8c826c';m.lineWidth=3;m.beginPath();m.moveTo(u[0]*180,u[1]*120);m.lineTo(v[0]*180,v[1]*120);m.stroke();
   if(!sceneImage?.naturalWidth){
    c.strokeStyle='#465564';c.lineWidth=20;c.beginPath();c.moveTo(x(u),y(u));c.lineTo(x(v),y(v));c.stroke()
   }
  }
  if(goal.length){
   c.beginPath();c.moveTo(x(pos),y(pos));
   for(const p of goal)c.lineTo(x(p),y(p));
   c.setLineDash([3,5]);c.lineWidth=3;c.strokeStyle='#fff3ac';c.stroke();c.setLineDash([])
  }
  function tag(label,u,v,ink){
   c.font='bold 12px system-ui';c.textAlign='center';
   const length=Math.min(118,c.measureText(label).width)+14;
   c.fillStyle='#091323e8';c.fillRect(u-length/2,v-15,length,21);
   c.fillStyle=ink;c.fillText(label,u,v,118)
  }
  for(const [i,p] of citySites.entries()){
   const lit=mask&lights[i],tone=lit?'#7fffe9':'#ffdc96';
   m.fillStyle=tone;m.fillRect(p[0]*180-5,p[1]*120-5,10,10);
   const u=x(p)+(i===site?(x(p)>w/2?-52:52):0),v=y(p)-33;
   if(portraits?.naturalWidth){
    const a=portraits.naturalWidth/3,b=portraits.naturalHeight/2;
    c.save();c.beginPath();c.arc(u,v,18,0,Math.PI*2);c.clip();
    c.drawImage(portraits,a*(i%3),i<3?0:b,a,b,u-18,v-18,36,36);c.restore();
    c.strokeStyle=tone;c.lineWidth=1.8;c.stroke()
   }
   if(u>18&&u<w-18)tag((lit?'✦ ':'')+(i===site?names[i]:places[i]),bound(u,46,w-46),Math.max(16,v-26),tone);
   if(lit){
    c.fillStyle='#92fff8';c.beginPath();c.arc(x(p),y(p),5,0,7);c.fill()
   }
  }
  for(const [px,py,level] of stones){
   const u=x([px,py]),v=y([px,py]),r=scale*.05;
   c.save();c.translate(u,v);
   function disc(offset,fill,stroke){
    c.beginPath();c.ellipse(0,offset,r,r*.6,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=1.4;c.stroke()}
   }
   disc(0,'#02091888');
   const rim=c.createLinearGradient(-r,0,r,0);
   ['#62411f','#f4cc80','#725333','#362a22','#edc779'].forEach((tone,i)=>rim.addColorStop(i/4,tone));
   const glass=c.createRadialGradient(0,-level,0,0,-level,r);
   glass.addColorStop(0,'#65d2d6');glass.addColorStop(.5,'#23445d');glass.addColorStop(1,'#0d192b');
   disc(8-level,rim,'#402819');
   disc(4-level,'#102133','#ffdfa2');
   disc(-level,glass,'#fed38a');
   c.save();c.translate(0,-level);c.scale(1,.6);
   for(let i=0;i<16;i++){
    c.rotate(Math.PI/8);c.fillStyle='#ffe5a8';c.fillRect(-1,r*.84,2,r*.1);
    if(i===1){c.strokeStyle='#ffeabaad';c.strokeRect(-r*.48,-r*.48,r*.96,r*.96);c.rotate(Math.PI/4);c.strokeRect(-r*.48,-r*.48,r*.96,r*.96);c.rotate(-Math.PI/4)}
   }
   c.restore();
   {
    c.strokeStyle='#8adeda';c.beginPath();c.ellipse(0,-level,r*.81,r*.445,0,0,7);c.stroke();
    c.fillStyle='#ffe4a0';c.textAlign='center';c.font='18px serif';c.fillText('✦',0,6-level)
   }
   c.restore()
  }
  function actor(id,p,style,self,lift){
   const u=x(p),base=y(p),v=Math.max(49,base-lift),color=colors[style]||colors[0];
   m.fillStyle=self?'#fff':'#76d4ff';m.beginPath();m.arc(p[0]*180,p[1]*120,self?6:4,0,7);m.fill();
   if(u< -60||v<0||u>w+60||v>h+75)return;
   const person=roomState?.members?.find(a=>a.id===id),moving=self?walking||goal.length:motion.has(id);
   const art=lobbyActors.get(id)?.canvas||(self?$('myAvatar'):null);
   c.fillStyle='#0b0c179f';c.strokeStyle=color;c.lineWidth=self?2:1;
   c.beginPath();c.ellipse(u,base-floorAt(p,lift),19,6,0,0,7);c.fill();c.stroke();
   if(style){
    c.fillStyle=color;
    for(let j=0;j<6;j++)c.fillRect(u+23*Math.cos(j*1.047)-2,v+10*Math.sin(j*1.047)-2,4,4)
   }
   const fid=person?.avatar??(self?lobbyAvatarChoice:0);
   const fighter=FIGHTERS[fid]||FIGHTERS[0],dir=self?face:motion.get(id)?.dir||1;
   const greeting=atelier.town(c,person,u,v,dir,now*.06,waves.get(id)>now,self,redraw);
   const traveller=fighter.coast||fighter.banner;
   const outfit=self?wardrobe.get(fid):art?.outfit||0;
   if(traveller&&drawTravellerPlayer.town(c,fighter,u,v,.65,dir,moving?now*.06:null,outfit,redraw)){
    // The same town sheet supplies both idle and walking frames.
   }else if((moving&&!traveller)||!art){
    avatar(c,{f:fighter,ground:true,vx:moving?3:0,face:dir,outfit},u,v,.61,dir,now*.06,!traveller)
   }else{
    c.save();c.translate(u,v);c.scale(self?face:1,1);c.drawImage(art,-36,-61,72,67);c.restore()
   }
   tag(greeting,u,Math.min(h-8,v+21),self?color:'#aeebff')
  }
  for(const [id,row] of peers)if(id!==onlineId){
   const step=motion.get(id),dest=[row[1],row[2]];
   if(step&&now>=step.end)motion.delete(id);
   actor(id,step?lerp(step.start,dest,bound(1-(step.end-now)/230,0,1)):dest,row[4],false,step?(row[5]||0)+(step.z-(row[5]||0))*bound((step.end-now)/230,0,1):row[5]||0)
  }
  actor(onlineId,pos,trim,true,z);
  if(now<festival){
   const t=(festival-now)/2000;
   c.globalAlpha=t;c.fillStyle='#fff3a8';
   for(let j=0;j<50;j++)c.fillRect(j*47%w,h*(j%9/9+t-1),3,5);
   c.globalAlpha=1
  }
 }
 function redraw(){
  if(!root.hidden&&!frame)frame=requestAnimationFrame(tick)
 }
 function tick(now){
  frame=0;if(root.hidden)return;
  const dt=bound(now-last,0,60)/1000;last=now;
  advance(dt);
  let step=dt*.38;
  if(goal.length){
   while(goal.length&&step>0){
    const d=distance(pos,goal[0]);
    if(Math.abs(goal[0][0]-pos[0])>.0001)face=goal[0][0]>pos[0]?1:-1;
    if(step>=d){pos=goal.shift();step-=d}
    else{pos=lerp(pos,goal[0],step/d);step=0}
   }
   dirty=true
  }
  if(dirty&&now-sent>=225){send('move',{x:pos[0],y:pos[1],z:Math.round(z)});sent=now;dirty=false}
  refresh();paint(now);
  if(!goal.length&&opening>=0){
   const dest=opening;opening=-1;
   if(near()===dest)speak(dest)
  }
  if(walking||vz||z>floorAt(pos,z)||goal.length||motion.size||dirty||now<festival)redraw()
 }
 function walk(target,i=-1){
  if(talk.open||root.hidden)return;
  goal=route(pos,target);opening=i;last=performance.now();redraw()
 }
 function go(i){if(near()===i&&!goal.length)speak(i);else walk(citySites[i],i)}
 const stick=$('cityStick'),keys=new Set();
 const directions={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
 const stones=[[.39,.79,26],[.5,.83,53],[.61,.79,80]];
 let z=0,vz=0,pointer=null,analog=[0,0],pad=[0,0],walking=false,jumpHeld=false;
 function floorAt(p,max){
  let level=0;
  for(const [x,y,height] of stones)
   if(height<=max&&Math.hypot((p[0]-x)/.05,(p[1]-y)/.045)<=1)level=height;
  return level
 }
 function jump(){
  if(root.hidden||talk.open||vz||z!==floorAt(pos,z))return;
  vz=310;goal=[];opening=-1;last=performance.now();redraw()
 }
 function steer(e){
  if(e.pointerId!==pointer)return;
  const r=stick.getBoundingClientRect(),limit=(r.width-44)/2;
  const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
  const k=Math.max(limit,Math.hypot(dx,dy));
  analog=[dx/k,dy/k];stick.firstElementChild.style.transform='translate('+dx/k*limit+'px,'+dy/k*limit+'px)';redraw()
 }
 function release(e){
  if(e&&e.pointerId!==pointer)return;
  pointer=null;analog=[0,0];stick.firstElementChild.style.transform=''
 }
 function stopInput(){keys.clear();release();pad=[0,0];walking=false}
 stick.onpointerdown=e=>{
  if(pointer!==null)return;
  pointer=e.pointerId;stick.setPointerCapture(pointer);e.preventDefault();steer(e)
 };
 stick.onpointermove=steer;stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=release;
 $('cityJump').onpointerdown=e=>{e.preventDefault();jump()};
 $('cityJump').onclick=e=>{if(!e.detail)jump()};
 function unkey(e){keys.delete(e.code)}
 function advance(dt){
  let [dx,dy]=pointer!==null?analog:pad;
  for(const key of keys){dx+=directions[key][0];dy+=directions[key][1]}
  const length=Math.hypot(dx,dy);
  walking=length>.14&&!talk.open;
  if(walking){
   goal=[];opening=-1;
   const d=.34*dt/Math.max(1,length);
   pos=[bound(pos[0]+dx*d,.06,.94),bound(pos[1]+dy*d*1.5,.06,.94)];
   if(Math.abs(dx)>.08)face=Math.sign(dx);
   dirty=true
  }
  const ground=floorAt(pos,z);
  if(vz||z>ground){
   z+=vz*dt-460*dt*dt;vz-=920*dt;
   if(vz<=0&&z<=ground){z=ground;vz=0}
   dirty=true
  }
 }
 function tap(e,overview){
  const r=e.currentTarget.getBoundingClientRect();
  const p=overview?[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]:
   [(e.clientX-r.left-left)/scale,(e.clientY-r.top-top)*1.5/scale];
  const i=nearestCitySite(citySites,...p);
  if(i>=0)go(i);else walk(p)
 }
 canvas.onclick=e=>tap(e,false);mini.onclick=e=>tap(e,true);
 function interact(){
  if(!talk.open)$('cityAct').click();
  else if(actions.contains(document.activeElement))document.activeElement.click();
  else actions.querySelector('button.primary,button:only-child')?.click()
 }
 function controls(e){
  if(root.hidden||document.querySelector('dialog[open]:not(#cityTalk)'))return;
  if(!talk.open&&(e.code==='Space'||directions[e.code])){
   e.preventDefault();e.stopImmediatePropagation();
   if(e.code==='Space'){if(!e.repeat)jump()}else{keys.add(e.code);redraw()}
   return
  }
  if(keymaps.some(k=>e.code===k.attack)){
   e.preventDefault();e.stopImmediatePropagation();
   if(e.repeat)return;
   interact();
   return
  }
  if(talk.open)return;
  if(e.key==='Enter'&&e.target===map)$('cityAct').click();
  else if(e.key==='Escape')$('cityClose').click()
 };
 let padFrame=0,held=true;
 function pollPad(now){
  padFrame=0;
  if(root.hidden)return;
  let g;
  try{g=Array.from(navigator.getGamepads()).find(p=>p?.connected)}catch{return}
  if(!g){pad=[0,0];return}
  const pressed=!!g.buttons[2]?.pressed;
  pad=[0,0];
  if(!document.hidden&&document.hasFocus()&&!document.querySelector('dialog[open]:not(#cityTalk)')){
   if(pressed&&!held)interact();
   if(!talk.open){
    if(g.buttons[0]?.pressed&&!jumpHeld)jump();
    jumpHeld=!!g.buttons[0]?.pressed;
    const x=g.buttons[14]?.pressed?-1:g.buttons[15]?.pressed?1:g.axes[0]||0;
    const y=g.buttons[12]?.pressed?-1:g.buttons[13]?.pressed?1:g.axes[1]||0;
    if(Math.hypot(x,y)>.18){pad=[x,y];redraw()}
   }
  }
  held=pressed;padFrame=requestAnimationFrame(pollPad)
 }
 function connectPad(){if(!padFrame)padFrame=requestAnimationFrame(pollPad)}
 $('cityAct').onclick=()=>go(near()<0?0:near());
 cityClient.refresh=redraw;
 $('cityWave').onclick=()=>send('wave');
 const actions=$('cityActions'),line=$('cityLine');
 function option(text,fn,primary=false){
  const b=document.createElement('button');b.type='button';b.textContent=text;
  if(primary)b.className='primary';
  b.onclick=fn;actions.append(b);return b
 }
 function reward(index,story){
  earned|=1<<(index-1);trim=index;save();send('trim',{trim});redraw();
  actions.replaceChildren();line.textContent=story+'\n街の光輪「'+['','星泉','残火','薄明'][index]+'」を装着。工房で変更できます。';
  option('街に戻る',()=>talk.close(),true)
 }
 function game(i){
  actions.replaceChildren();clearTimeout(stepTimer);
  function retry(text){
   line.textContent=text;actions.replaceChildren();option('もう一度',()=>game(i),true);option('戻る',()=>speak(i))
  }
  if(i===3){
   const runes=['月','星','陽'],seq=Array.from({length:5},()=>Math.floor(Math.random()*3));
   line.textContent='注文を覚えてくれ！\n'+seq.map(n=>runes[n]).join('　·　');
   option('覚えた',()=>{
    let index=0;
    actions.replaceChildren();line.textContent='順番に五つ、頼んだぞ。';
    runes.forEach((name,j)=>option(name,()=>{
     if(j!==seq[index])return retry('おっと、そこは「'+runes[seq[index]]+'」だ。また頼めるか？');
     index++;line.textContent='◆'.repeat(index)+'◇'.repeat(5-index);
     if(index===5)reward(3,'全員に行き渡った！ こいつは店からのお礼だ。')
    }))
   },true)
  }else{
   line.textContent='「斬」が出たら一度だけ押せ。先走るな。';
   let at;
   const strike=option('構え',()=>{
    clearTimeout(stepTimer);
    if(!at)return retry('早い。刃が光るまで待て。');
    const ms=Math.round(performance.now()-at);
    if(ms>650)return retry(ms+'ミリ秒。次は650ミリ秒以内を狙え。');
    reward(2,'見事。'+ms+'ミリ秒で見切ったな。')
   });
   stepTimer=setTimeout(()=>{
    strike.textContent='斬';strike.className='primary';at=performance.now()
   },1100+Math.random()*1900)
  }
 }
 function speak(i){
  stopInput();
  if(i<0||root.hidden)return;
  clearTimeout(stepTimer);active=i;goal=[];opening=-1;
  const panel=$('cityInside'),portrait=$('cityFace'),column=i%3*50+'% ';
  panel.style.backgroundImage='url('+inside+')';panel.style.backgroundPosition=column+(i<3?'10%':'90%');
  portrait.style.backgroundImage='url('+faces+')';portrait.style.backgroundPosition=column+(i<3?'0%':'100%');
  $('cityPlace').textContent=places[i];$('cityNPC').textContent=names[i];actions.replaceChildren();
  line.textContent=[
   '永夜に道を失った人たちのため、広間・大門・修練塔に星灯を。仲間と分担してもいいの。街を出ると自分の灯は消えるわ。',
   '団旗の下に集え。騎士団では仲間と任務に挑めるぞ。',
   'この門の向こうは討伐隊の領域。出立すると今の対戦部屋から退出する。',
   '月、星、陽。うちの看板料理さ。今夜は注文が多くてね、少し手伝わないかい？',
   '灯をつないだ者、刃を見切った者、宿を助けた者。あんたの旅の証を光輪に仕立てるよ。\n星泉＝三灯　残火＝見切り　薄明＝注文',
   '焦れば剣先は鈍る。合図に合わせて一閃、試していくか。'
  ][i];
  if(lights[i]){
   if(mask&lights[i])line.textContent+='\nこの星灯はもう灯っている。';
   else option('星灯をともす',()=>{
    if(!connected){line.textContent='街と通信中です。接続後にもう一度お試しください。';return}
    talk.close();
    // Send the final position with the action even between movement packets.
    send('light',{x:pos[0],y:pos[1]})
   },true)
  }
  if(i===0){
   const next=lights.findIndex(b=>b&&!(mask&b));
   if(next>=0)option('次の灯へ・'+places[next],()=>{talk.close();go(next)},true);
   option(roomState.running?'観戦席へ':'対戦リングへ',()=>{
    close();if(roomState?.running&&onlineSeat<0)$('viewMatch').click()
   })
  }
  if(i===1)option('騎士団を開く',()=>{talk.close();$('guildOpen').click()});
  if(i===2)option('遠征の支度',()=>{
   actions.replaceChildren();
   line.textContent='今の部屋を退出してレイドへ移動しますか？ 席・待機順は引き継げません。';
   option('街に残る',()=>speak(i));option('退出してレイドへ',()=>{
    close();leaveOnlineRoom();$('expRaidOpen').click();window.scrollTo(0,0)
   },true)
  });
  if(i===3)option('注文を覚える',()=>game(i),true);
  if(i===4)option('装飾を購入・装着',()=>{talk.close();atelier.open()},true);
  if(i===4)['外す','星泉','残火','薄明'].forEach((name,j)=>{
   const b=option((trim===j?'◆ ':'')+name,()=>{
    trim=j;save();send('trim',{trim});redraw();speak(i)
   },j===trim);
   b.disabled=!!j&&!(earned&(1<<(j-1)))
  });
  if(i===5){
   option('見切り稽古',()=>game(i));
   if(onlineSeat<0)option('CPU練習室へ',()=>{
    close();
    if(benchIndex()>=0||myZone()==='practice')startRoomPractice();
    else{roomSend({type:'zone',zone:'practice',keepSeat:true});$('practiceStart').scrollIntoView({block:'center'})}
   })
  }
  if(!talk.open)talk.showModal()
 }
 $('cityDismiss').onclick=()=>talk.close();
 talk.onclose=()=>{if(!talk.open){clearTimeout(stepTimer);active=-1}};
 const town='/eldias/asteria-town.webp',faces='/eldias/asteria-guild.webp',inside='/eldias/asteria-inside.webp';
 function close(){
  if(root.hidden)return;
  if(talk.open)talk.close();
  if($('atelier')?.open)$('atelier').close();
  if($('guildHall')?.open)$('guildHall').close();
  document.body.classList.remove('city-active');
  window.removeEventListener('gamepadconnected',connectPad);
  cancelAnimationFrame(padFrame);padFrame=0;held=true;
  window.removeEventListener('keydown',controls,true);
  window.removeEventListener('keyup',unkey,true);window.removeEventListener('blur',stopInput);
  stopInput();z=vz=0;jumpHeld=false;
  send('leave');
  cancelAnimationFrame(frame);frame=0;goal=[];dirty=false;opening=-1;site=-2;active=-1;
  clearTimeout(noticeTimer);clearTimeout(waveTimer);clearTimeout(stepTimer);
  $('cityNotice').textContent='';$('cityInside').style.backgroundImage=$('cityFace').style.backgroundImage='';
  root.hidden=true;$('roomPanel').dataset.city='false';
  sceneImage.onload=sceneImage.onerror=portraits.onload=null;sceneImage=portraits=null;motion.clear();
  canvas.width=canvas.height=1;mini.width=mini.width;
  peers.clear();waves.clear();link=null;connected=false;festival=0;mask=0;
  window.removeEventListener('resize',resize)
 }
 function join(){
  link=roomSocket;connected=false;send('enter');if(trim)send('trim',{trim})
 }
 $('cityClose').onclick=()=>{close();$('cityOpen').focus()};
 cityClient.open=$('cityOpen').onclick=()=>{
  if(!roomState){$('onlineStatus').textContent='部屋を作成するか、コードで参加すると王都に入れます。';return}
  if(!root.hidden||scene!=='lobby')return;
  pos=citySites[0];sent=0;face=1;last=performance.now();
  root.hidden=false;$('roomPanel').dataset.city='true';
  document.body.classList.add('city-active');
  window.addEventListener('gamepadconnected',connectPad);connectPad();
  sceneImage=new Image();sceneImage.decoding='async';sceneImage.onload=redraw;
  sceneImage.onerror=()=>notice('地図の読み込みに失敗しました。簡易地図で移動できます。');
  sceneImage.src=town;
  portraits=new Image();portraits.decoding='async';portraits.onload=redraw;portraits.src=faces;
  window.addEventListener('keydown',controls,true);
  window.addEventListener('keyup',unkey,true);window.addEventListener('blur',stopInput);
  if(onlineSeat<0&&benchIndex()<0&&myZone()==='watch')roomSend({type:'zone',zone:'lounge',keepSeat:true});
  join();refresh();resize();notice('広場の南で星の足場にジャンプ');window.addEventListener('resize',resize);map.focus({preventScroll:true})
 };
 cityClient.close=close;
 cityClient.render=()=>{
  if(root.hidden)return;
  if(!roomState||scene!=='lobby'||onlineSeat>=0&&roomState.running)return close();
  if(roomSocket!==link)join();
  redraw()
 };
 cityClient.receive=m=>{
  if(root.hidden||link!==roomSocket)return;
  if(m.peers){
   if(!connected){
    const own=m.peers.find(r=>r[0]===onlineId);
    if(own&&!goal.length&&!sent&&!dirty){pos=[own[1],own[2]];z=floorAt(pos,own[5]||0)}
    connected=true
   }
   motion.clear();peers.clear();for(const row of m.peers)peers.set(row[0],row)
  }
  if(m.peer){
   const [id,x,y]=m.peer,old=peers.get(id);
   if(id!==onlineId&&old&&(x!==old[1]||y!==old[2]||m.peer[5]!==old[5]))
    motion.set(id,{start:[old[1],old[2]],z:old[5]||0,end:performance.now()+230,dir:x>old[1]?1:-1});
   peers.set(id,m.peer)
  }
  if(m.left){motion.delete(m.left);peers.delete(m.left);waves.delete(m.left)}
  if(m.wave){festival=Math.max(festival,performance.now()+1000);waves.set(m.wave,performance.now()+1800);clearTimeout(waveTimer);waveTimer=setTimeout(redraw,1850)}
  const before=mask;refresh();
  if(m.festival){
   if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)festival=performance.now()+2000;
   if(m.festival.includes(onlineId)){
    earned|=1;trim=1;save();send('trim',{trim});
    notice('三灯点火　✦　星泉の光輪を獲得')
   }else notice('三灯点火　✦　王都に星が帰った')
  }else if(before!==mask&&m.peer)notice('星灯がともった');
  if(talk.open&&lights[active]&&(before^mask)&lights[active]&&actions.querySelector('button')?.textContent==='星灯をともす')speak(active);
  redraw()
 }
}

