// Each beat is [horizontal offset, height above feet, radius, damage].
// Timing and coordinates are shared by the simulation, trainer, rig and trails.
const lifts={
 phase_up:['月掃き','前後の足元 → 真上',5,7,9,90,4.7,[[39,16,29,3],[0,66,33,5]],true],
 trap_up:['晶花','前後の足元 → 胸元 → 真上',6,5,10,89,5.1,[[37,13,28,2],[0,43,31,2],[0,78,31,5]],true],
 ranged_up:['火輪','前上 → 真上 → 後ろ上',5,5,9,94,4.9,[[38,43,28,2],[0,70,29,2],[-35,48,30,4]]],
 duet_up:['送り灯','後ろ上 → 真上 → 前上',4,6,8,83,4.9,[[-40,42,28,2],[0,66,30,2],[36,49,30,4]]],
 relay_up:['霧の噴水','前後の足元 → 真上',5,6,9,90,4.8,[[34,14,26,3],[0,71,30,5]],true],
 blood_up:['緋の弧','後ろ上 → 前上',7,7,12,76,5.6,[[-37,49,33,4],[35,59,34,6]]],
 rush_dash:['燕返し','低く斬り込み → 振り上げ',4,6,13,68,5.4,[[32,15,26,3],[34,48,28,6]]],
 cat_dash:['猫じゃらし','爪払い → 跳ね上げ → 追い爪',4,5,12,79,5.1,[[30,13,24,2],[27,36,26,2],[21,61,28,5]]],
 power_dash:['地割り','斧の柄 → 刃で打ち上げ',8,8,18,71,7.2,[[36,23,32,5],[43,50,35,8]]],
 chain_side:['二連刺し','下段突き → 斜め上突き',4,5,9,66,4.8,[[45,14,23,3],[49,42,25,5]]],
 glider_side:['風切り','横払い → 返し刃',5,6,10,78,5.2,[[37,26,27,3],[28,51,30,5]]],
 tiger_side:['虎爪','右爪 → 左爪 → かち上げ',5,5,12,74,5.5,[[31,21,26,2],[37,31,26,2],[29,54,29,5]]],
 martial_special:['連環蹴','足払い → 膝 → 蹴り上げ',5,5,15,76,6.7,[[36,14,27,3],[26,30,27,3],[35,59,30,6]]],
 flameform_special:['火輪蹴','火花 → 炎の蹴り上げ',6,7,16,69,7,[[37,19,29,4],[36,54,32,7]]],
 limitblade_special:['月裂斬','横薙ぎ → 返し斬り → 昇月',7,6,16,82,7.1,[[45,21,33,3],[26,39,34,3],[17,70,35,7]]]
};
const tactics={
 phase_up:'ほうきで前後の足元を同時に掃い、2段目で真上へ。落ちてくる相手にもう一度上弱を合わせてお手玉を狙う。',
 trap_up:'両脇から結晶をせり上げ、胸元に集めて頭上で弾く。3段目で高く浮いたらジャンプして空上へ。',
 relay_up:'霧灯の姿で杖を振り、足元の前後から真上へ噴き上げる。2段目のあと、浮遊で高さを合わせて追撃。',
 ranged_up:'杖を前上から頭上へ回し、背後で振り抜く。正面から飛び越えてくる相手を迎え撃ち、振り向いて追う。',
 duet_up:'背後から灯をすくい、頭上を通して正面へ送る。背中に着地する相手を拾って前方へ追撃。',
 blood_up:'背中側を斬り上げ、返す刃で前上へ飛ばす。相手が背後に回る瞬間に振ると2段とも狙える。',
 rush_dash:'足元へ滑り込み、2段目で斜め前へ斬り上げる。前に跳んで空前で追おう。',
 cat_dash:'爪で足を払い、跳ね上げた相手に追い爪を重ねる。3段目のあとに相手の真下へ潜り込もう。',
 power_dash:'斧の柄を当ててから、重い刃で高く打ち上げる。振り終わりの隙が大きいので、相手の着地を狙おう。',
 chain_side:'足元を突き、2段目で斜め前に浮かせる。先端を当ててから前へ跳び、空中で追いかけよう。',
 glider_side:'横払いから返し刃で頭上へ浮かせる。上を取れそうならジャンプ長押しで滑空に移ろう。',
 tiger_side:'左右の爪で引っかけ、3段目でかち上げる。浮きが低いうちは一歩詰めて追撃を狙おう。',
 martial_special:'足払い、膝、蹴り上げの3段。地上で横＋必殺を一度押せば最後まで出る。近距離で足を止めた相手に。',
 flameform_special:'地上では火花を当ててから炎の蹴りで斜め上へ。下必殺で先に燃やし、消火される前に踏み込もう。',
 limitblade_special:'地上で横薙ぎから返し斬り、最後に頭上へ斬り上げる。臨界中はゲージを残したまま大ダメージを狙える。'
};
function liftMove(p,a){
 if(a.air||p.legacyArena||a.advance||a.command||p.f.role==='relay'&&p.relay)return a;
 const id=p.f.role+'_'+(a.kind==='special'?'special':a.dir),spec=LIFT_BOOK[id];
 if(!spec)return a;
 const [name,route,start,beat,lag,degrees,power,points]=spec;
 const active=beat*(points.length-1)+4;
 const label=({dash:'ダッシュ攻撃',side:'横弱',up:'上弱'})[a.dir];
 Object.assign(a,{liftId:id,baseLabel:(a.kind==='special'?'横必殺':label)+'・'+name,beat,
  start,active,end:start+active+lag,flight:'lift',angle:-degrees*Math.PI/180,angleHigh:-degrees*Math.PI/180,
  k:power,growth:a.kind==='special'?.087:a.dir==='up'?.039:.05,repeatEvery:beat,
  fireEnd:!!a.burn,igniteEnd:!!a.kindle});
 liftBeat(a,0);
 return a
}
function liftBeat(a,t){
 const points=LIFT_BOOK[a.liftId][7],i=Math.floor(t/a.beat),last=i===points.length-1;
 a.chainLink=!last;a.burn=last&&a.fireEnd;a.kindle=last&&a.igniteEnd;
 a.r=t%a.beat<4?points[i][2]:0;
 a.dmg=points[i][3];
 a.label=a.baseLabel+'・'+(i+1)+'段目'
}
function liftPoint(a,elapsed){
 const spec=LIFT_BOOK[a.liftId],points=spec[7];
 const t=clamp(elapsed,0,a.active-1),i=Math.floor(t/a.beat);
 const [x,y,r]=points[i],next=points[i+1]||points[i];
 const u=clamp((t%a.beat-2)/(a.beat-2),0,1);
 return {x:x+(next[0]-x)*u,y:y+(next[1]-y)*u,r,both:!!spec[8]&&i===0}
}
function liftBoxes(p,a){
 const q=liftPoint(a,a.t-a.start);
 const front={x:p.x+a.face*q.x,y:p.y-q.y,r:q.r};
 return q.both?[front,{...front,x:p.x-a.face*q.x}]:[front]
}
function liftTrail(c,p){
 const a=p.attack,t=a.t-a.start;
 if(t<0||t>=a.active+5)return;
 const bright=p.f.color,top=LIFT_BOOK[a.liftId][8];
 c.save();c.translate(p.x,p.y);c.scale(a.face,1);
 for(const side of top?[1,-1]:[1]){
  const xy=f=>{
   const q=liftPoint(a,f);
   return [(q.both?side:1)*q.x,q.y*-1]
  };
  const end=Math.min(a.active-1,t);
  for(let j=0;j<7;j++){
   const f=end-j;
   if(f<0)break;
   const [x,y]=xy(f),[px,py]=f===0?[Math.sign(x)*12,-25]:xy(f-1);
   c.globalAlpha=(1-j/7)*Math.min(1,(a.active+5-t)/5);
   line(c,px,py,x,y,bright,12-j);line(c,px,py,x,y,'#fff7ce',3-j*.3)
  }
  const [x,y]=xy(end);
  c.globalAlpha=.85*Math.min(1,(a.active+5-t)/5);
  const r=10+5*Math.cos(t*1.2);
  path(c,[[x-r,y],[x-2,y-2],[x,y-r*1.4],[x+2,y-2],[x+r,y],[x+2,y+2],[x,y+r*1.4],[x-2,y+2]],'#fffbed',bright,1)
 }
 c.restore()
}
export function installLifts(hook,client){
 const marker='function move(p,kind,dir,face,command,jabIndex=0){';
 hook(marker,'const LIFT_BOOK='+JSON.stringify(lifts)+';\n'+[liftMove,liftBeat,liftPoint,liftBoxes].join('\n')+'\n'+marker);
 hook('lightMove(p,a,jabIndex);','{lightMove(p,a,jabIndex);liftMove(p,a)}');
 hook("return skill.kind==='grab'?grabArt(p,skill):skill", "return skill.kind==='grab'?grabArt(p,skill):dir==='side'&&!command?liftMove(p,skill):skill");
 hook('function hitbox(p,a){','function hitbox(p,a){if(a.liftId)return liftBoxes(p,a)[0];');
 hook('let h=hitbox(p,a),sweet=meteorBox(p,a);',`if(a.liftId){
  const h=liftBoxes(p,a).find(box=>touches(box,o));
  return h?{a,h}:null
 }
 let h=hitbox(p,a),sweet=meteorBox(p,a);`);
 hook('if(a.repeatEvery&&(a.t-a.start)%a.repeatEvery===0)',`if(a.liftId)liftBeat(a,a.t-a.start);
  if(a.repeatEvery&&(a.t-a.start)%a.repeatEvery===0)`);
 hook('hitCourseTargets(m,hitbox(p,a),p.x,p.y-25);','for(const box of a.liftId?liftBoxes(p,a):[hitbox(p,a)])hitCourseTargets(m,box,p.x,p.y-25);');
 hook('function chainVelocity(att,def,a){',`function chainVelocity(att,def,a){
 if(a.liftId){
  const t=a.t-a.start,next=(Math.floor(t/a.beat)+1)*a.beat;
  const q=liftPoint(a,next),frames=Math.max(2,next-t);
  return {vx:clamp(att.vx+(att.x+a.face*q.x-def.x)/frames,-14,14),
   vy:clamp((att.y-q.y+24-def.y)/frames-.85,-12,8)}
 }`);
 hook('if(!p.stun&&p.attack?.spinDash)',"if(p.attack?.liftId&&p.attack.dir==='dash'&&p.attack.t>=p.attack.start-1)p.vx*=.62;\n if(!p.stun&&p.attack?.spinDash)");
 if(!client)return;
 hook('const arenaTips=',`const LIFT_TIPS=${JSON.stringify(tactics)};
 const arenaTips=`);
 hook('for(const f of FIGHTERS)if(arenaTips[f.role])f.desc=arenaTips[f.role];',`
 for(const f of FIGHTERS){
  if(arenaTips[f.role])f.desc=arenaTips[f.role];
  for(const dir of ['up','side','dash','special']){
   const id=f.role+'_'+dir,info=LIFT_BOOK[id];
   if(!info)continue;
   const key={up:'上弱',side:'横弱',dash:'ダッシュ攻撃',special:'地上横必殺'}[dir];
   f.desc=key+'「'+info[0]+'」は'+info[7].length+'段技。'+LIFT_TIPS[id]+' '+f.desc;
  }
 }`);
 hook('if(active&&!a.projectile&&!a.action', 'if(active&&!a.liftId&&!a.projectile&&!a.action');
 hook('if(p.attack.lowReach){',`if(p.attack.liftId){
  const a=p.attack,live=active&&(a.t-a.start)%a.beat<4;
  for(const box of liftBoxes(p,a))circle(c,box.x,box.y,box.r,live?'#ff446540':'#ffe19915',live?'#ff5577':'#ffe199',1)
 }else if(p.attack.lowReach){`);
 hook('function arenaFX(c,p,m){',liftTrail+'\nfunction arenaFX(c,p,m){if(p.attack?.liftId)liftTrail(c,p);')
}
