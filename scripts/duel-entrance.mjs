import {sample} from './selection-cues.mjs';
import {openingFrames} from '../src/match-rules.mjs';

export function duelEntrance(html){
 function patch(key,replacement){
  if(!html.includes(key))throw Error('Missing duel hook: '+key);
  html=html.replace(key,()=>replacement)
 }
 patch('function roomSend(data){',`function roomSend(data){
  if((data.type==='seat'||data.type==='queue')&&data.fighter!=null&&$('onlineFighter').dataset.random==='yes'){
   data.random=true;data.fighter=0
  }`);
 const seat="onlineSeat=roomState.seats.findIndex(v=>v?.id===onlineId);";
 patch(seat,seat+"if(!previousHost&&roomState.seats[onlineSeat]?.random)$('onlineFighter').dataset.random='yes';");
 const ring="let canvas=$('ringAvatar'+i),avatarId=v?v.fighter:i;";
 patch(ring,ring+`
 if(v?.random){
  $('seatFighter'+i).textContent='おまかせ';b.setAttribute('aria-label',name+' / おまかせ');
  if(canvas.dataset.avatar!=='random'){canvas.dataset.avatar='random';paintMystery(canvas)}
  continue
 }`);
 html=html.replace('type:v?.fighter??-1-i','type:v?.random?-1-i:v?.fighter??-1-i')
  .replace('other?.fighter===v.fighter','!other?.random&&other?.fighter===v.fighter')
  .replace('start(newMatch({...config,seats}),0)','start(Object.assign(newMatch({...config,seats}),{count:'+openingFrames+'}),0)');
 patch('function resetResult(){','function resetResult(){window.duelOpening?.reset();');
 patch('if(c)draw(match,c);',"if(!window.duelOpening?.prepare(match)&&c)draw(match,c);");
 patch('function loop(now){try{','function loop(now,native=true){try{');
 patch("last=now;if(scene==='game'&&match){",`last=now;if(scene==='game'&&match){
  const opening=window.duelOpening?.hold(match,native);
  if(opening===true)return;
  if(opening==='start')elapsed=dt;`);
 patch('function syncBattleMusic(gesture=false){','function syncBattleMusic(gesture=false){if(window.duelOpening?.pending(match))return;');
 patch('muted=!muted;', 'muted=!muted;if(muted)window.duelOpening?.stop();');
 patch('paused=!paused;', 'paused=!paused;if(paused)window.duelOpening?.stop();');
 const start=html.indexOf(' if(m.count>0){let number='),end=html.indexOf(' if(m.eventTimer>0){',start);
 if(start<0||end<0)throw Error('Missing countdown');
 html=html.slice(0,start)+` if(!m.over&&!m.course&&!m.draft?.pending&&m.s.mode!=='training'&&(m.count>0||m.frame<36))
  window.duelOpening?.beat(m,c);
`+html.slice(end);
 const sky='backdrop(c,m.stage,m.frame);';
 patch(sky,`if(m.count>180&&!m.over&&scene==='game'&&window.duelOpening?.card(m,c))return;`+sky);
 const pcm=Object.fromEntries(['impact','three','two','one','go'].map(k=>[k,sample(k)]));
 patch('</script></body>',';window.duelOpening=('+install+')('+JSON.stringify(pcm)+','+openingFrames+');</script></body>');
 return html
}

// Use simulation time for both offline and authoritative online countdowns.
// A snapshot can repeat or skip a frame. Never replay an earlier cue.
function install(pcm,total){
 const buffers={},names=['impact','three','two','one','go'];
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let last=-1,playing=null,entry=null;
 const art=[];
 let cardActive=false;
 const seals=new Map();
 pageFrames.wake.add(()=>{
  seals.clear();
  for(const item of art)if(item)item.key=null;
  if(entry)entry.painted=false
 });
 function drawSeal(c,id,w){
  if(!SEALS[id]||typeof Image==='undefined')return;
  if(!seals.has(id)){
   const img=new Image();img.src=SEALS[id][1];seals.set(id,img)
  }
  const img=seals.get(id);
  if(!img.naturalWidth)return;
  const size=Math.min(456,w*1.1);
  c.save();c.globalAlpha*=.29;
  c.drawImage(img,-size/2,218-size/2,size,size);c.restore()
 }
 function stop(){
  if(!playing)return;
  const {gain,source}=playing;playing=null;
  gain.gain.setTargetAtTime(0,sound.currentTime,.009);source.stop(sound.currentTime+.04)
 }
 function clearEntry(){
  if(entry)clearTimeout(entry.timeout);
  entry=null
 }
 function releaseCard(){
  if(!cardActive)return;
  cardActive=false;seals.clear();
  // Reuse the same canvas objects while discarding their pixel buffers.
  for(const item of art)if(item){item.key=null;item.canvas.width=0}
 }
 function reset(){clearEntry();stop();releaseCard();last=-1}
 // Local duels own their clock. Leave remote snapshots, draft reveals and
 // the separate challenger ceremony on their respective timelines.
 function pending(m){return !!entry&&entry.match===m&&!m.over&&m.count===total}
 function prepare(m){
  if(!document.elementFromPoint||!['cpu','local'].includes(mode)||m.count!==total||m.draft||challengeId!==null)return false;
  const gate=entry={match:m,painted:false,retried:false,reason:'描画待ち'};
  // The frame pump recovers independently. Never cancel a queued first
  // paint here, especially while decoding art on a cold start.
  function check(){
   if(entry!==gate||scene!=='game'||!pending(match))return;
   if(!paused&&!document.hidden){
    if(gate.retried){
     $('exit').onclick();
     const error=$('startupError');
     error.textContent='対戦画面を表示できませんでした（'+gate.reason+'）。もう一度開始してください。';
     error.hidden=false;return
    }
    gate.retried=true;
    if(!c||c.isContextLost?.()){
     const field=$('battle');
     field.width=field.width;c=field.getContext('2d')
    }
    if(!gate.painted)$('battle').scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
   }
   gate.timeout=setTimeout(check,1500)
  }
  gate.timeout=setTimeout(check,1500);
  return true
 }
 function visible(){
  entry.reason='描画領域';
  if(!c)c=$('battle').getContext('2d');
  if(!c)return false;
  const canvas=c.canvas;
  entry.reason='画面切替';
  if(document.hidden||!$('menu').hidden||$('overlay').classList.contains('show')||
     $('arena').classList.contains('finishing')||c.isContextLost?.())return false;
  entry.reason='表示位置';
  const r=canvas.getBoundingClientRect();
  if(!r.width||!r.height||canvas.checkVisibility?.({checkOpacity:true,checkVisibilityCSS:true})===false)return false;
  const x=r.left+r.width/2,y=r.top+r.height/2;
  // A long roster can still be scrolling when the match layout takes over.
  // Correct this once, then require the normal unobstructed canvas check.
  if(!entry.aligned&&(y<0||y>=innerHeight||x<0||x>=innerWidth)){
   entry.aligned=true;
   canvas.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
   return false
  }
  entry.reason='画面の重なり';
  function exposed(px,py){
   const front=document.elementFromPoint(px,py);
   return front===canvas||!!front?.closest('#game .touch,#game .hud')
  }
  if(exposed(x,y))return true;
  // A small control or effect can intercept the exact midpoint. Require
  // the surrounding field to be visible, still rejecting a covering view.
  const dx=r.width/4,dy=r.height/4;
  return exposed(x-dx,y-dy)&&exposed(x+dx,y-dy)&&exposed(x-dx,y+dy)&&exposed(x+dx,y+dy)
 }
 function hold(m,native){
  // Timer ticks can retry rendering, but must not play a local fight blind.
  if(!native&&!m.over&&(mode==='cpu'||mode==='local')){
   acc=0;return true
  }
  if(!entry)return false;
  if(!pending(m)){clearEntry();return false}
  acc=0;
  if(!native||paused||!visible()){entry.painted=false;return true}
  if(!entry.painted){
   // Paint the first VS frame only after the previous view has gone away.
   c.reset?.();draw(m,c,true);
   entry.painted=true;entry.reason='次の描画待ち';
   return true
  }
  // The opener survived a browser paint opportunity. Start sound and the
  // first countdown tick together, never catch up time spent loading art.
  clearEntry();cue(0,0);syncBattleMusic(true);
  return 'start'
 }
 function cue(index,age){
  if(index<=last||scene!=='game')return;
  last=index;
  const prefs=typeof gameUI==='undefined'?{Se:100,Voice:85}:gameUI.prefs;
  const volume=index?prefs.Voice:prefs.Se;
  if(age>16||muted||paused||document.hidden||!volume||!sound?.createBufferSource)return;
  try{
   const kind=names[index],source=sound.createBufferSource(),gain=sound.createGain();
   source.buffer=buffers[kind]??=uiSample(pcm[kind]);
   gain.gain.value=(index ? .72 : .55)*Math.min(1,volume/100);
   source.connect(gain).connect(sound.destination);
   source.onended=()=>{source.disconnect();gain.disconnect();if(playing?.source===source)playing=null};
   stop();playing={source,gain};source.start()
  }catch{} // The match clock is independent of audio support.
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 const unit=t=>Math.max(0,Math.min(t,1));
 function gold(c,y,h){
  const g=c.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,'#fffef1');g.addColorStop(.48,'#ffeab2');g.addColorStop(.52,'#ffc65e');g.addColorStop(1,'#db8239');return g
 }
 function lettering(c,label,size){
  c.textAlign='center';c.textBaseline='alphabetic';
  c.font='italic 900 '+size+'px Georgia,serif';c.lineJoin='round';
  c.shadowColor='#0b0717';c.shadowBlur=13;c.shadowOffsetY=6;
  c.strokeStyle='#191424';c.lineWidth=size*.085;c.strokeText(label,0,0);
  c.shadowBlur=c.shadowOffsetY=0;
  c.fillStyle=gold(c,-size*.71,size*.74);c.fillText(label,0,0)
 }
 function portrait(p,i,face){
  if((p.f.banner||p.f.coast)&&typeof drawTravellerPlayer!=='undefined')drawTravellerPlayer.warm(drawTravellerPlayer.idFor(p.f));
  const key=p.type+':'+p.outfit+':'+face;
  if(art[i]?.key===key)return art[i].canvas;
  const canvas=art[i]?.canvas||document.createElement('canvas');
  if(!art[i])canvas.height=460;
  if(!canvas.width||!art[i])canvas.width=600;
  const ctx=canvas.getContext('2d');
  if(!ctx||ctx.isContextLost?.())return null;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if((p.f.banner||p.f.coast)&&!p.outfit&&travellerPortrait(ctx,p.f,600,460,face)){
   art[i]={key,canvas};return canvas
  }
  avatar(ctx,{...p,attack:null,face},300,418,4.15/(p.f.size||1),face,0,false);
  if(!(p.f.banner||p.f.coast)||p.outfit)art[i]={key,canvas};else art[i]={key:null,canvas};return canvas
 }
 // All of the streaks and sparks are sampled from the match clock. The
 // network can skip snapshots without changing the final composition.
 function trails(c,side,w,age,blue){
  c.save();c.scale(side,1);c.translate(-w/2,0);
  for(let j=0;j<13;j++){
   const y=(j*157+18)%460;
   const x=((j*119+age*2+Math.min(age,15)*12)%(w*1.6))-w*.56;
   const length=w*(.33+j%4*.15);
   c.fillStyle=j%4===0?'#fff5d84a':blue?'#76d9ff35':'#ff866835';
   c.beginPath();c.moveTo(x,y);c.lineTo(x+length,y+(218-y)*.22);
   c.lineTo(x,y+2+(j%5)*1.7);c.fill()
  }
  c.restore()
 }
 function clash(c,x,age,duel,quiet,particles,firstPaint=false){
  const opacity=c.globalAlpha;
  const t=unit((age-10)/34),heat=quiet?0:Math.sin(Math.PI*t)*(1-t)*1.7;
  c.save();c.translate(x,218);
  // Keep the very first local VS frame inexpensive: the player can see
  // the match-up immediately, before glow shaders and ornaments are drawn.
  // Full effects appear when the portrait slide begins two ticks later.
  if(firstPaint&&duel){
   c.fillStyle='#0c0c19ee';c.beginPath();c.arc(0,0,77,0,Math.PI*2);c.fill();
   c.strokeStyle='#f7da94';c.lineWidth=3;c.stroke();
   c.font='italic 900 89px Georgia,serif';c.textAlign='center';
   c.fillStyle='#ffeab2';c.fillText('VS',0,33);c.restore();return
  }
  const halo=c.createRadialGradient(0,0,2,0,0,(duel?154:62)+heat*80);
  halo.addColorStop(0,'#fff4be');halo.addColorStop(.36,duel?'#f9953480':'#ffb04855');halo.addColorStop(1,'#f8741200');
  c.fillStyle=halo;c.fillRect(-235,-235,470,470);
  if(particles&&!quiet&&age>=10){
   for(let j=0;j<(duel?34:12);j++){
    const life=unit((age-10-j%6)/(26+(j*17)%52));
    if(life===1)continue;
    const a=j*2.4,r=(duel?69:6)+(1-(1-life)**2)*(84+j%9*31);
    const dx=Math.cos(a),dy=Math.sin(a)*.78;
    const tail=(1-life)**3*(22+j%6*11)+3;
    c.globalAlpha=opacity*(1-life)**.7;c.strokeStyle=j%3?'#fff2b3':'#ff9c4d';c.lineWidth=j%4+1;
    c.beginPath();c.moveTo(dx*r,dy*r+life*life*82);c.lineTo(dx*(r+tail),dy*(r+tail)+life*life*82);c.stroke()
   }
   c.globalAlpha=opacity
  }
  if(duel){
   const press=quiet?1:1+.7*(1-unit(age/13))**3+.075*heat;
   c.scale(press,press);
   c.fillStyle='#0c0c19ee';c.beginPath();c.arc(0,0,77,0,Math.PI*2);c.fill();
   c.strokeStyle=gold(c,-90,180);c.lineWidth=3;c.stroke();
   c.save();c.rotate(quiet?0:age*.012);c.lineWidth=2;
   for(let j=0;j<8;j++){
    c.rotate(Math.PI/4);c.beginPath();c.arc(0,0,86,.07,.71);c.stroke();
    c.fillStyle='#ffdf91';c.beginPath();c.moveTo(80,0);c.lineTo(87,-5);c.lineTo(j%2?97:108,0);c.lineTo(87,5);c.fill()
   }
   c.restore();c.translate(-3,33);lettering(c,'VS',89)
  }
  c.restore()
 }
 function card(m,c){
  if(!c.canvas||!c.createLinearGradient)return false;
  cardActive=true;
  const quiet=motion?.matches,age=Math.max(0,total-m.count);
  const particles=typeof gameUI==='undefined'||gameUI.prefs.Particles!==false;
  const exit=quiet?0:unit((age-(total-190))/10)**2;
  // The first local VS paint and clock handoff only need the panels,
  // names and clash. Start the slide from the edge after that handoff.
  const delay=m.players.length===2&&scene==='game'&&(mode==='cpu'||mode==='local')&&!m.draft?2:0;
  const rest=quiet?0:(1-unit((age-delay)/(16-delay)))**3+exit;
  const firstPaint=!quiet&&age<delay;
  if(!pending(m))cue(0,age);
  const count=m.players.length,w=W/count,duel=count===2,slant=duel?54:19;
  // Decode in parallel with the entrance. Avoid constructing a temporary
  // scenery canvas and rasterising the whole sky on the first visible frame.
  if(age<12){
   // The sky is not visible until frame 12. Keep its image decode
   // out of the first VS paint and the start of the local clock.
   if(age>=2)warmRealm(m.stage.realmId??STAGES.findIndex(v=>v.theme===m.stage.theme));
   c.fillStyle='#0b1222';c.fillRect(0,0,W,H)
  }else{
   backdrop(c,m.stage,m.frame);
   if(age<27&&!quiet){
    c.save();c.globalAlpha=(27-age)/15;c.fillStyle='#0b1222';c.fillRect(0,0,W,H);c.restore()
   }
  }
  c.save();c.textAlign='center';c.textBaseline='alphabetic';
  c.globalAlpha=1-exit;
  c.fillStyle='#06091455';c.fillRect(0,0,W,H);
  for(const [i,p] of m.players.entries()){
   const side=i<count/2?1:-1,x=(i+.5)*w,blue=m.rule==='team'?p.team===0:i%2===0;
   c.save();c.translate(x,0);c.beginPath();
   c.moveTo(-w/2+(i?slant:0),0);c.lineTo(w/2+(i<count-1?slant:0),0);
   c.lineTo(w/2-(i<count-1?slant:0),436);c.lineTo(-w/2-(i?slant:0),436);c.closePath();c.clip();
   const wash=c.createLinearGradient(-side*w/2,0,side*w/2,265);
   wash.addColorStop(0,blue?'#0c2546e0':'#512131e0');wash.addColorStop(1,blue?'#29548955':'#9a3d4b55');
   c.fillStyle=wash;c.fillRect(-w,0,w*2,436);
   if(age>=3)drawSeal(c,p.type,w);
   if(!quiet&&particles&&!firstPaint)trails(c,side,w,age,blue);
   if(!quiet&&age<delay){c.restore();continue}
   c.translate(-side*(rest*w*.72+(duel?18:0)),220);
   const k=(duel ? .91 : w/485)*(quiet?1:1+age*.00062);
   c.scale(k,k);
   if(age>=8||quiet){c.shadowColor='#020612bb';c.shadowBlur=17;c.shadowOffsetY=10}
   const image=portrait(p,i,side);
   if(image)c.drawImage(image,-300,-230);
   else avatar(c,{...p,attack:null,face:side},0,188,4.15/(p.f.size||1),side,0,false);
   c.restore();
  }
  c.save();c.beginPath();c.rect(0,0,W,436);c.clip();
  for(let i=1;i<count;i++){
   const power=quiet?0:Math.max(0,1-Math.abs(age-12)/13);
   c.beginPath();c.moveTo(i*w+slant,0);c.lineTo(i*w-slant,436);
   c.lineWidth=13+power*24;c.strokeStyle='#ff913846';c.stroke();
   c.lineWidth=3+power*5;c.strokeStyle='#ffe19d';c.stroke();
   clash(c,i*w,age,duel,quiet,particles,firstPaint)
  }
  c.restore();
  c.fillStyle='#080e1cf2';c.fillRect(0,436,W,H-436);
  c.fillStyle='#e2bd79';c.fillRect(0,434,W,2);c.fillRect(0,0,W,3);
  for(const [i,p] of m.players.entries()){
   const x=(i+.5)*w;
   const tab=c.createLinearGradient(i*w,0,(i+1)*w,0);
   const red=m.rule==='team'?p.team===1:i%2===1;
   const hue=red?'#a7374f':'#246fa2';
   tab.addColorStop(0,hue+'22');tab.addColorStop(.5,hue+'94');tab.addColorStop(1,hue+'22');
   c.fillStyle=tab;c.fillRect(i*w,436,w,H-436);
   c.fillStyle=red?'#ff937d':'#83deff';
   const line=w*.4*(quiet?1:unit(age/18));
   c.fillRect(x-line,436,2*line,4);
   c.fillStyle=red?'#ffaf91':'#96d9ff';c.font='bold 19px system-ui';
   c.fillText(m.s.names?.[i]||(i===1&&m.s.mode==='cpu'?'CPU':'P'+(i+1)),x,465,w-24);
   c.fillStyle='#fff3d3';c.font='bold '+(duel?46:34)+'px Georgia,serif';
   c.fillText(brawlDisplayName(p.f),x,514,w-26)
  }
  if(m.s.cupRound){
   const final=m.s.cupRound==='決勝',t=quiet?1:1-(1-unit(age/18))**3;
   c.save();c.translate(W/2,0);c.globalAlpha=t;
   const ribbon=c.createLinearGradient(-310,0,310,0);
   ribbon.addColorStop(0,'#070b1200');ribbon.addColorStop(.32,'#070b12ef');
   ribbon.addColorStop(.68,'#070b12ef');ribbon.addColorStop(1,'#070b1200');
   c.fillStyle=ribbon;c.fillRect(-310,3,620,86);
   c.fillStyle=final?'#ffcf68':'#ddc391';
   for(const side of [-1,1])c.fillRect(side*125,46,side*118*t,3);
   c.font='900 '+(final?65:50)+'px serif';c.shadowColor='#ee9229';c.shadowBlur=final?20:6;
   c.fillStyle=gold(c,15,58);c.fillText(m.s.cupRound,0,65-22*(1-t));c.restore()
  }
  c.restore();return true
 }
 function beat(m,c){
  if(!c.canvas||scene!=='game'||m.count>180)return;
  // Online frames can skip the exact VS/countdown boundary.
  if(cardActive)releaseCard();
  const quiet=motion?.matches;
  const number=Math.ceil(m.count/60),go=!number,age=go?m.frame:number*60-m.count;
  cue(4-number,age);
  const t=unit(age/(go?36:60)),strike=quiet?0:(1-unit(age/13))**3;
  c.save();c.translate(W/2,go?143:168);
  c.globalAlpha=unit((1-t)*(go?2:5));
  const radius=89+strike*34;
  c.strokeStyle='#ffe7a85e';c.lineWidth=2;
  if(!go){
   c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.stroke();
   c.beginPath();c.arc(0,0,radius,-Math.PI/2,(1.5-2*t)*Math.PI);
   c.strokeStyle='#ffdf98';c.lineWidth=5;c.stroke()
  }
  if(!quiet){
   c.strokeStyle='#ffdf92';c.lineWidth=2;
   for(let i=0;i<(go?28:14);i++){
    const a=i*2.4,d=radius+8+(go?170:48)*t*(1+i%4*.16),x=Math.cos(a)*(go?1.56:1),y=Math.sin(a)*(go ? .61 : 1);
    c.beginPath();c.moveTo(d*x,d*y);c.lineTo((d+17*(1-t))*x,(d+17*(1-t))*y);c.stroke()
   }
  }
  const k=quiet?1:1+strike*.65+(go?t*.4:Math.sin(t*Math.PI*2)*.042);
  c.scale(k,k);c.translate(0,44);lettering(c,go?'GO!':String(number),go?128:143);
  c.restore()
 }
 return {card,beat,stop,reset,prepare,hold,pending}
}
