import {ringDecoder} from '../src/ring-stream.mjs';

// Only paint unacknowledged movement. No speculative attacks, RNG, combat
// callbacks, audio, damage, stock use, ledge catches or replay samples.
export function projectMotion(m,seat,pending,now){
 const p=m.players[seat];
 if(!p||!pending.length||m.over||m.count||m.freeze||m.draft?.pending||
    p.dead||!p.lives||p.stun||p.attack||p.dodge||p.ledge||p.hold||p.heldBy!=null||
    p.launch||p.blockLag||p.frostLock||p.sealed||p.glide||p.hover||p.guard||p.twin||
    p.chainCarry||p.wallContact||p.dropThrough||now-pending[0].time>300)return m;
 const q={...p,arc:p.arc?{...p.arc}:null},f=p.f;
 const multiplier=(powered(p)?1.2:1)*(f.regalia&&!p.legacyArena?
   p.blade===1?2:p.fury?1.6:p.soar&&!p.ground?1.5:p.blade===4?1.25:1:1);
 let frames=0;
 outer:for(let i=0;i<pending.length;i++){
  const {input:b,time,jump}=pending[i],x=Math.abs(b.x)>.21?b.x:0;
  if(b.guard||b.attack||b.grab||b.heavy||b.special||b.edict||b.homura)break;
  if(!x&&!jump&&q.ground&&Math.abs(q.vx)<.02)continue;
  const ticks=Math.max(1,Math.round(((pending[i+1]?.time??now)-time)*.06));
  for(let step=0;step<ticks;step++){
   if(++frames>10)break outer;
   if(!step&&jump&&q.ground&&b.y<=.3&&!q.landing){
    q.vy=-f.jump*(powered(q)?1.2:1)*(q.phase==='anchor'?.86:1);
    q.ground=false;q.jumpCut=9;if(!p.legacyArena)startArc(q,true,x);
    if(m.ness&&b.shortHop){q.vy*=.68;q.jumpCut=0}
   }
   const speed=(q.ground?f.speed:f.air)*(q.phase==='anchor'?.75:1)*multiplier;
   const acc=(q.ground?f.acc:f.airAcc)*multiplier;
   if(q.ground){
    if(x){
     q.face=Math.sign(x);
     if(Math.abs(q.vx)<speed||Math.sign(q.vx)!==q.face)q.vx=clamp(q.vx+x*acc,-speed,speed)
    }else q.vx*=.73;
    const platform=q.groundOn;
    if(!platform||platform.disabled||q.x+q.vx<platform.x||q.x+q.vx>platform.x+platform.w)break outer
   }else{
    if(x){
     const target=speed*x,brake=Math.sign(q.vx)!==Math.sign(x)||Math.abs(q.vx)>Math.abs(target);
     const rate=acc*(brake?1.65:1.12);
     q.vx+=clamp(target-q.vx,-rate,rate)
    }else q.vx*=f.style==='swift'?.82:f.style==='heavy'?.86:.84;
    if(q.arc)arcStep(q,x);
    if(q.jumpCut>0){
     q.jumpCut--;
     if(!b.jump&&q.vy<-5){q.vy*=f.style==='heavy'?.64:.79;q.jumpCut=0}
    }
    const [g,terminal]=q.vy>=-1.25&&!(b.y>.4&&q.vy>0)?airProfile(q):[1,1];
    q.vy=Math.min(q.vy+f.gravity*(q.phase==='anchor'?1.55:1)*g+(b.y>.4&&q.vy>0?.43:0),f.fall*terminal);
    if(q.vy>=0&&m.stage.platforms.some(pl=>!pl.disabled&&q.y<=pl.y&&q.y+q.vy>=pl.y&&q.x>=pl.x&&q.x<=pl.x+pl.w))break outer;
    q.y+=q.vy
   }
   q.x+=q.vx
  }
 }
 if(!Number.isFinite(q.x+q.y)||q.x===p.x&&q.y===p.y)return m;
 const players=m.players.slice();players[seat]=q;
 return {...m,players}
}

function installNetwork(decode,project){
 let serial=0,lastSent=-Infinity,lastInput=null,enabled=false,token=null,waiting=false;
 const pending=[];
 function clear(){pending.length=0;lastInput=null;lastSent=-Infinity}
 function receive(msg){
  if(msg.type==='welcome'){
   enabled=waiting=false;token=null;clear();
   if(msg.stream===1)roomSend({type:'stream',v:1})
  }
  const packet=decode(msg);
  if(!packet){
   if(!waiting){roomSend({type:'stream',v:1});waiting=true}
   clear();return null
  }
  if(packet.type==='snapshot'){
   if(token!==packet.matchId){token=packet.matchId;clear()}
   enabled=!!packet.ack;waiting=false;
   const p=packet.match.players[onlineSeat],ack=packet.ack?.[onlineSeat];
   if(!enabled||!p||p.dead||p.stun||packet.match.freeze||packet.match.count||packet.match.over||packet.match.draft?.pending)pending.length=0;
   else while(pending.length&&pending[0].seq<=ack)pending.shift()
  }
  return packet
 }
 const moving=v=>v&&(v.x||v.y||v.edict||v.homura||actions.some(a=>v[a])||v.pulses?.length);
 function tick(edge=false){
  if(mode!=='online'||scene!=='game'||onlineSeat<0||!match||match.over||roomPractice||
     roomSocket?.readyState!==1||document.hidden||match.draft?.pending)return;
  const time=performance.now(),elapsed=time-lastSent;
  // Do not consume one-shot commands or taps while the transport is blocked.
  if((elapsed<14&&(!edge||moving(lastInput)||lastInput?.twin))||roomSocket.bufferedAmount>8192)return;
  const b=$('gameChat').hidden?inputFor(0):blank();
  if(enabled&&elapsed<90&&lastInput&&!moving(b)&&!moving(lastInput)&&!b.twin&&!lastInput.twin)return;
  const seq=++serial;
  if(enabled){
   const jump=b.jump&&!lastInput?.jump||b.pulses?.includes('jump');
   pending.push({seq,time,input:b,jump});
   if(pending.length>24)pending.shift()
  }
  lastInput=b;lastSent=time;
  roomSend({type:'input',input:b,seq});tapQueue.clear();touchDirs={};keyQueue.clear()
 }
 function view(m){
  if(!enabled||mode!=='online'||m!==match||onlineSeat<0||!pending.length)return m;
  const projected=project(m,onlineSeat,pending,performance.now());
  if(projected!==m)battleFx.frame(m);
  return projected
 }
 // Existing handlers own button/gesture interpretation. Flush their changes
 // promptly, retaining the frame loop for held axes and controllers.
 function edge(e){
  if(!enabled||mode!=='online'||scene!=='game'||e.repeat)return;
  if(e.type.startsWith('key')?!controlled.has(e.code):!e.target?.closest?.('.touch'))return;
  tick(true)
 }
 for(const k of ['keydown','keyup','pointerdown','pointermove','pointerup','pointercancel'])window.addEventListener(k,edge);
 window.addEventListener('blur',clear);
 document.addEventListener('visibilitychange',clear);
 return {tick,view,receive,clear,active:()=>enabled&&pending.length>0}
}
export function netplay(html){
 function patch(key,value){
  if(!html.includes(key))throw Error('Missing network hook '+key);
  html=html.replace(key,()=>value)
 }
 const incoming='socket.onmessage=e=>{if(roomSocket!==socket)return;let msg;try{msg=JSON.parse(e.data)}catch{return}';
 patch(incoming,incoming+'msg=network.receive(msg);if(!msg)return;');
 const old=html.match(/function onlineTick\(now\)\{[^\n]+/)[0];
 patch(old,'function onlineTick(){network.tick()}');
 patch('function neutralizeControls(){clearInput();','function neutralizeControls(){network.clear();clearInput();');
 patch('draw(m,c,true);c.save();if(m.stage.width)','draw(network.view(m),c,true);c.save();if(m.stage.width)');
 patch('draw(match,c,paused||match.over);hud();','draw(network.view(match),c,paused||match.over);hud();');
 patch("if(!match.over&&!paused&&mode!=='training'&&match===lastPaint","if(!match.over&&!paused&&mode!=='training'&&!(mode==='online'&&onlineSeat>=0&&network.active())&&match===lastPaint");
 patch('</script></body></html>', '\nconst network=('+installNetwork.toString()+')(('+ringDecoder.toString()+')(),'+projectMotion.toString()+');\n</script></body></html>');
 return html
}
