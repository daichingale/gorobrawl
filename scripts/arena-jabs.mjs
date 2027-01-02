// Each symbol selects both the contact direction and the pose. * enables held attack.
const strings={
 rush:'*斬払突斬昇',ranged:'打昇',power:'払斬',trap:'突突昇',grappler:'拳拳蹴',
 phase:'払昇',morph:'突払突',charge:'打拳',command:'*打払打昇',wing:'*斬払蹴',
 duet:'打打昇',relay:'*拳打蹴',chain:'突突昇',resonance:'*拳拳打拳昇',
 martial:'拳拳蹴',glider:'斬突昇',trickdog:'*爪爪払',blood:'斬払昇',dual:'*払突斬蹴',
 flameform:'拳拳蹴拳昇',relic:'打払',limitblade:'斬昇',threshold:'*拳打拳打払',
 oath:'打昇',harvest:'打払',cat:'*爪爪払爪昇',parrot:'*突突蹴',tiger:'爪拳蹴',
 bear:'拳昇',anteater:'突払',sloth:'打昇',weasel:'*爪払爪蹴',mouse:'*拳打拳蹴',
 automaton:'*拳拳打拳蹴',goblin:'打打払',demon:'爪爪昇',crown:'*斬突払斬昇',trilion:'*爪爪払爪爪昇',nightfall:'*拳払打拳',weaver:'*突突払突昇',crane:'*爪蹴払昇',seraph:'*打払拳',
 azure:'突突払',cinder:'払斬',veilblade:'*突突突昇',corvid:'*爪爪蹴',pennant:'*払突昇',bulwark:'打斬',yew:'打蹴',orbis:'打払昇',neonstrike:'*斬突払昇',baywarden:'払斬'
};
const strikes={拳:'パンチ',蹴:'回し蹴り',突:'突き',昇:'突き上げ',斬:'斬り下ろし',払:'横払い',打:'打撃',爪:'爪撃'};
function lightMove(p,a,index=0){
 const role=p.f.role,beast=p.form==='beast';
 if(a.dir==='down'){
  if((['rush','chain','limitblade','dual','glider','blood','morph','weaver','azure','pennant','veilblade','cinder','bulwark'].includes(role)&&!beast)||(role==='harvest'&&p.forge>0)){
   const reach=role==='rush'?65:role==='chain'?84:78;
   Object.assign(a,{lowReach:reach,r:10,label:'下弱・足元突き',angle:-.52,angleHigh:-.31,flight:'sweep'})
  }else if(['martial','flameform','grappler','resonance','tiger','bear'].includes(role)||beast){
   Object.assign(a,{roundKick:true,r:21,label:'下弱・浮かせ回し蹴り',angle:-1.38,angleHigh:-1.23,flight:'scoop',k:5.7,growth:.053})
  }
  return a
 }
 const raw=beast?'*爪爪拳昇':JAB_STRINGS[role];
 if(!raw||a.dir!=='neutral')return a;
 const auto=raw[0]==='*',seq=auto?raw.slice(1):raw,style=seq[index],last=index===seq.length-1;
 const angle=last?({昇:-81,蹴:-58,突:-19,斬:-35,払:-16,拳:-32}[style]??-37):
  style==='蹴'?-68:index%2?-46:-13;
 const name=style==='拳'&&index%2?'ストレート':JAB_NAMES[style];
 Object.assign(a,{jab:index+1,jabCount:seq.length,jabStyle:style,autoJab:auto,
  label:'弱'+(index+1)+'・'+name,angle:angle*Math.PI/180,angleHigh:angle*Math.PI/180,
  flight:last?(style==='昇'?'lift':style==='払'?'drive':'arc'):'pop'});
 if(index)a.start=last?5:3;
 a.active=last?4:3;
 a.end=last?a.start+15:Math.max(a.start+7,a.end);
 if(last){
  a.dmg*=seq.length>3?1.08:1.23;a.k=Math.max(6.3,a.k*1.45);a.growth=Math.max(.078,a.growth);
 }else{
  a.dmg*=seq.length>=4?.54:.75;a.k=index%2?1.95:1.42;a.growth=0
 }
 return a
}
function nextLight(p,input){
 const a=p.attack;
 const repeat=p.repeatJab;p.repeatJab=false;
 if(!a&&repeat&&input.attack&&p.ground&&!p.stun&&!p.dodge&&!p.landing&&!p.guard&&!input.guard&&
   !Object.keys(p.buffer).length&&direction(input.x,input.y)==='neutral')p.buffer.attack={x:0,y:0,ttl:1};
 if(!a||p.legacyArena||!p.ground||p.dodge||p.stun||p.guard||p.landing)return;
 const key=p.buffer.attack;
 if(a.roundKick&&a.kickHit&&a.t>=a.start+3){
  if(p.buffer.jump||key&&!key.command&&direction(key.x,key.y)==='up')p.attack=null;
  return
 }
 if(!a.jab)return;
 if(a.autoJab&&a.t===a.end-1&&input.attack&&direction(input.x,input.y)==='neutral')p.repeatJab=true;
 if(a.jab>=a.jabCount)return;
 if(key&&!key.command&&direction(key.x,key.y)==='neutral'){
  a.nextJab=true;delete p.buffer.attack
 }
 if(a.t<a.start+a.active)return;
 if(a.nextJab||a.autoJab&&input.attack&&direction(input.x,input.y)==='neutral'){
  p.attack=move(p,'attack','neutral',a.face,null,a.jab)
 }
}
function linkVelocity(att,def,a){
 const space=(def.x-att.x)*a.face;
 // Keep light hits within striking distance without dragging distant opponents in.
 const vx=a.face*Math.min(clamp((57-space)*.14,0,2),a.k*Math.cos(a.angle));
 const vy=a.k*Math.sin(a.angle);
 return {profile:'pop',power:Math.hypot(vx,vy),vx,vy,angle:Math.atan2(vy,vx),sliding:false,
  drag:.86,airDrag:.92,gravity:1,bounce:false,bounced:false,stun:12}
}
export function installJabs(hook,client){
 const lib='const JAB_STRINGS='+JSON.stringify(strings)+',JAB_NAMES='+JSON.stringify(strikes)+';\n'+[lightMove,nextLight,linkVelocity].join('\n');
 hook('function move(p,kind,dir,face,command){',lib+'\nfunction move(p,kind,dir,face,command,jabIndex=0){');
 hook(" if(kind==='special'&&!p.legacyArena){const skill=", " if(!p.legacyArena&&kind==='attack'&&!a.air&&!command)lightMove(p,a,jabIndex);\n if(kind==='special'&&!p.legacyArena){const skill=");
 hook(' if(a.mound)return',` if(a.lowReach)return {x:p.x+a.face*a.lowReach,y:p.y-10,r:a.r};
 if(a.roundKick)return {x:p.x+a.face*32,y:p.y-14,r:a.r};
 if(a.jab)return {x:p.x+a.face*30,y:p.y-(a.jabStyle==='昇'?38:a.jabStyle==='蹴'?20:26),r:a.r};
 if(a.mound)return`);
 hook('let h=hitbox(p,a),sweet=meteorBox(p,a);',`let h=hitbox(p,a),sweet=meteorBox(p,a);
 if(a.lowReach){
  if((o.x-p.x)*a.face<0)return null;
  h.x=p.x+a.face*clamp((o.x-p.x)*a.face,12,a.lowReach)
 }`);
 hook('function launchVector(att,def,a){',`function launchVector(att,def,a){
 if(a.jab&&a.jab<a.jabCount)return linkVelocity(att,def,a);`);
 hook(' let trueCombo=def.stun',` if(a.roundKick&&att.attack?.roundKick)att.attack.kickHit=true;
 let trueCombo=def.stun`);
 hook('def.stun=L.stun;', 'def.stun=a.roundKick?Math.max(23,L.stun):L.stun;');
 hook(' if(!p.stun&&!p.attack&&!p.dodge&&!p.landing){',` nextLight(p,input);
 if(!p.stun&&!p.attack&&!p.dodge&&!p.landing){`);
 if(!client)return;
 hook("if(p.attack.kind==='grab'&&!p.legacyArena){",`if(p.attack.lowReach){
  round(c,Math.min(p.x+p.attack.face*12,h.x)-h.r,h.y-h.r,p.attack.lowReach-12+2*h.r,2*h.r,h.r,active?'#ff446540':'#ffe19915',active?'#ff5577':'#ffe199')
 }else if(p.attack.kind==='grab'&&!p.legacyArena){`);
 hook("if(kind==='heavy')chargeHeavy(a,100);rows.push",`if(kind==='heavy')chargeHeavy(a,100);
 if(a.jab){
  rows.push('<tr><th colspan="6">弱 '+a.jabCount+'段　'+(a.autoJab?'長押し可':'段ごとに入力')+'</th></tr>');
  for(let j=0;j<a.jabCount;j++){
   const b=move(p,'attack','neutral',1,null,j);
   rows.push('<tr><td>'+b.label+'</td><td>'+b.start+'F</td><td>'+b.end+'F</td><td>'+b.dmg.toFixed(1)+'</td><td>'+Math.round(b.angle*180/Math.PI)+'</td><td>'+FLIGHT[b.flight].name+'</td></tr>')
  }
  continue
 }
 if(a.roundKick)a.label+='（命中後に上弱・ジャンプ可）';
 rows.push`);
}
