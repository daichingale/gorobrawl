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
 patch('muted=!muted;', 'muted=!muted;if(muted)window.duelOpening?.stop();');
 patch('paused=!paused;', 'paused=!paused;if(paused)window.duelOpening?.stop();');
 const start=html.indexOf(' if(m.count>0){let number='),end=html.indexOf(' if(m.eventTimer>0){',start);
 if(start<0||end<0)throw Error('Missing countdown');
 html=html.slice(0,start)+` if(!m.over&&!m.course&&!m.draft?.pending&&m.s.mode!=='training'&&(m.count>0||m.frame<36))
  window.duelOpening?.beat(m,c);
`+html.slice(end);
 const sky='backdrop(c,m.stage,m.frame);';
 patch(sky,sky+`if(m.count>180&&!m.over&&scene==='game'&&window.duelOpening?.card(m,c))return;`);
 const pcm=Object.fromEntries(['impact','three','two','one','go'].map(k=>[k,sample(k)]));
 patch('</script></body>',';window.duelOpening=('+install+')('+JSON.stringify(pcm)+','+openingFrames+');</script></body>');
 return html
}

// Use simulation time for both offline and authoritative online countdowns.
// A snapshot can repeat or skip a frame. Never replay an earlier cue.
function install(pcm,total){
 const buffers={},names=['impact','three','two','one','go'];
 const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 let last=-1,playing=null,art=[];
 function stop(){
  if(!playing)return;
  const {gain,source}=playing;playing=null;
  gain.gain.setTargetAtTime(0,sound.currentTime,.009);source.stop(sound.currentTime+.04)
 }
 function reset(){stop();last=-1;art=[]}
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
  const key=p.type+':'+p.outfit+':'+face;
  if(art[i]?.key===key)return art[i].canvas;
  const canvas=document.createElement('canvas');canvas.width=600;canvas.height=460;
  const ctx=canvas.getContext('2d');
  avatar(ctx,{...p,attack:null,face},300,418,4.15/(p.f.size||1),face,0,false);
  art[i]={key,canvas};return canvas
 }
 function card(m,c){
  if(!c.canvas||!c.createLinearGradient)return false;
  const age=total-m.count,rest=quiet?0:(1-unit(age/19))**3;
  cue(0,age);
  const count=m.players.length,w=W/count,duel=count===2,slant=duel?54:19;
  c.save();c.textAlign='center';c.textBaseline='alphabetic';
  c.fillStyle='#06091455';c.fillRect(0,0,W,H);
  for(const [i,p] of m.players.entries()){
   const side=i<count/2?1:-1,x=(i+.5)*w,blue=i%2===0;
   c.save();c.translate(x,0);c.beginPath();
   c.moveTo(-w/2+(i?slant:0),0);c.lineTo(w/2+(i<count-1?slant:0),0);
   c.lineTo(w/2-(i<count-1?slant:0),436);c.lineTo(-w/2-(i?slant:0),436);c.closePath();c.clip();
   const wash=c.createLinearGradient(-side*w/2,0,side*w/2,265);
   wash.addColorStop(0,blue?'#0c2546e0':'#512131e0');wash.addColorStop(1,blue?'#29548955':'#9a3d4b55');
   c.fillStyle=wash;c.fillRect(-w,0,w*2,436);
   c.translate(-side*(rest*120+(duel?10:0)),220);
   const k=(duel ? .91 : w/485)*(quiet?1:1+age*.00062);
   c.scale(k,k);c.shadowColor='#020612bb';c.shadowBlur=17;c.shadowOffsetY=10;
   c.drawImage(portrait(p,i,side),-300,-230);c.restore();
   if(i){
    c.beginPath();c.moveTo(i*w+slant,0);c.lineTo(i*w-slant,436);
    c.lineWidth=3;c.strokeStyle='#ebce8f99';c.stroke()
   }
  }
  c.fillStyle='#080e1cf2';c.fillRect(0,436,W,H-436);
  c.fillStyle='#e2bd79';c.fillRect(0,434,W,2);c.fillRect(0,0,W,3);
  for(const [i,p] of m.players.entries()){
   const x=(i+.5)*w;
   c.fillStyle=i%2?'#ffaf91':'#96d9ff';c.font='bold 19px system-ui';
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
  if(duel){
   c.translate(W/2,255);const k=quiet?1:1+.6*(1-unit(age/14))**3;
   c.scale(k,k);lettering(c,'VS',105)
  }
  c.restore();return true
 }
 function beat(m,c){
  if(!c.canvas||scene!=='game'||m.count>180)return;
  const number=Math.ceil(m.count/60),go=!number,age=go?m.frame:number*60-m.count;
  cue(4-number,age);
  if(art.length)art=[];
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
 return {card,beat,stop,reset}
}
