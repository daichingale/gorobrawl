// Retain Ness inputs on top of the current Arena engine. The shared worker
// only activates these rules on matches created by the Ness room service.
export function nessTech(src,client=false){
 let s=src;
 function patch(a,b){if(!s.includes(a))throw Error('Missing tech marker '+a);s=s.replace(a,()=>b)}
 patch('function step(m,inputs){',`function step(m,inputs){
 ${client?'m.ness=true;':''}
 if(m.ness&&!m.over){
  for(const p of m.players){
   const input=inputs[p.i]||blank(),x=input.x||0;
   if(Math.abs(x)>.6&&Math.sign(x)!==p.lastAxis)p.flick={dir:sign(x),frame:m.frame};
   p.lastAxis=Math.abs(x)>.6?sign(x):0;
   const l=p.launch;
   if(!m.freeze&&l?.pendingNessDI){
    l.pendingNessDI=false;
    const y=input.y||0,len=Math.hypot(x,y),k=clamp((len-.25)/.75,0,1)/(len||1);
    const dx=Math.cos(l.baseAngle),dy=Math.sin(l.baseAngle);
    l.angle=l.baseAngle+(dx*y-dy*x)*k*Math.PI/10;
    const speed=l.power*(1+(dx*x+dy*y)*k*.075);
    p.vx=l.vx=Math.cos(l.angle)*speed;p.vy=l.vy=Math.sin(l.angle)*speed
   }
  }
 }`);
 patch("return {profile,power,vx,vy,angle:Math.atan2(vy,vx),sliding,", "return {profile,power,vx,vy,baseAngle:Math.atan2(baseY,baseX),angle:Math.atan2(vy,vx),sliding,");
 patch('def.launch=L;def.vx=',"if(m.ness&&!L.sliding&&Number.isFinite(L.baseAngle))L.pendingNessDI=true;def.launch=L;def.vx=");
 patch("const q=p.buffer[k]={ttl:", "const q=p.buffer[k]={low:input.shortHop||input.dirs?.[k]?.low,ttl:");
 patch("p.jumpCut=9;if(!p.legacyArena)",`p.jumpCut=9;if(m.ness&&fromGround&&(jumpDir.low||pressed('attack'))){p.vy*=.68;p.jumpCut=0;if(m.s.mode==='training')notify(m,'小ジャンプ')}if(!p.legacyArena)`);
 patch("if(q.command)p.face=q.commandFace;else if(q.x",`const reverse=m.ness&&!p.ground&&kind==='special'&&!q.command?{face:p.face,vx:p.vx,frame:m.frame}:null;
   if(q.command)p.face=q.commandFace;
   else if(reverse&&dir==='neutral'&&p.flick?.dir===-p.face&&m.frame-p.flick.frame<=4)p.face=-p.face;
   else if(q.x`);
 patch('const special=p.attack;if(!p.legacyArena)', 'const special=p.attack;if(reverse)special.nessReverse=reverse;if(!p.legacyArena)');
 patch('if(!p.legacyArena)arenaTick(m,p,input);',`if(m.ness){
  const a=p.attack,r=a?.nessReverse;
  if(r&&!p.ground&&a.t<a.start&&m.frame-r.frame<=4&&p.flick?.frame>=r.frame&&p.flick.dir===-a.face){
   const dir=Math.sign(r.vx)||r.face,turn=r.face!==a.face;
   p.vx=-dir*Math.max(Math.abs(r.vx),Math.abs(p.vx),p.f.air*.6);
   p.face=a.face=-a.face;a.aim=-dir;p.reverseDrift=8;delete a.nessReverse;
   burst(m,p.x,p.y-27,'#b4e4ff',7);
   if(m.s.mode==='training')notify(m,'空ダ '+(turn?(dir===r.face?4:2):(dir===r.face?1:3))+'式')
  }
  if(p.ground||p.stun)p.reverseDrift=0
 }
 if(!p.legacyArena)arenaTick(m,p,input);`);
 patch("else if(p.attack?.kind==='special'){if(x)", "else if(m.ness&&p.reverseDrift>0){p.reverseDrift--;p.vx*=.985}else if(p.attack?.kind==='special'){if(x)");
 if(client){
  patch('const controlled=new Set([',"const controlled=new Set(['KeyC','KeyN',");
  patch('if(i===0){if(touch.x)',`const lowKey=i?'KeyN':'KeyC';if(keys.has(lowKey)||keyQueue.has(lowKey)||g?.buttons[7]?.pressed){b.jump=b.shortHop=true;if(keyQueue.has(lowKey))b.pulses.push('jump')}
 if(i===0){if(touch.x)`);
  patch('上＋必殺技で復帰','短押し、ジャンプと通常攻撃の同時押し、C（P2はN）またはR2で小ジャンプ。空中で必殺直後に逆方向を入力すると空ダ。被弾時の方向入力で最大18°のベク変。上＋必殺技で復帰');
 }
 return s;
}
