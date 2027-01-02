// Local duels only. State belongs to the bout, including across stock losses.
// Install after the shared combat hooks so the wire format and server stay unchanged.
export function startGrowth(m){
 m.growth=m.players.map(()=>({xp:0,level:1,path:'',ready:0}));
 return m
}
export function growthLabel(g){
 if(!g.path&&g.level>=2)return 'Lv'+g.level+' 地／空';
 const next=[0,25,60,110][g.level];
 return 'Lv'+g.level+(g.path?' '+g.path:' '+Math.floor(g.xp)+'/'+next)
}
export function growthHit(m,att,def,a){
 if(!(a.dmg>0)||att.i===def.i||att.secondary||def.secondary)return;
 const g=m.growth[att.i],other=m.growth[def.i];
 if(!g||!other)return;
 const air=a.air===true;
 // The first deliberate melee hit AFTER reaching level two selects the path.
 // A lingering projectile or a forced follow-up must never choose for the player.
 const choose=!g.path&&g.level>=2&&!a.remote&&!a.chainLink&&
  (a.kind==='attack'||a.kind==='heavy'||a.kind==='throw'||a.kind==='special');
 if(choose)g.path=air?'蒼天':'紅蓮';
 for(const progress of [g,other]){
  const last=progress.level;
  progress.xp=Math.min(110,progress.xp+a.dmg*(progress===g?1:.5));
  progress.level=progress.xp>=110?4:progress.xp>=60?3:progress.xp>=25?2:1;
  const fighter=progress===g?att:def;
  if(progress.level!==last||progress===g&&choose){
   burst(m,fighter.x,fighter.y-30,progress.path==='蒼天'?'#85e4ff':progress.path?'#ff957a':'#ffdf93',16);
   notify(m,'P'+(fighter.i+1)+'　'+growthLabel(progress)+(!progress.path?'　次の一撃で進化':''))
  }
 }
 if(!g.path||m.frame<g.ready||a.remote||a.chainLink||att.dead)return;
 if(g.path==='紅蓮'&&!air){
  att.damage=Math.max(0,att.damage-(g.level-1)*2);
  burst(m,att.x,att.y-18,'#ff9672',7)
 }else if(g.path==='蒼天'&&air&&!att.ground){
  if(att.jumps<att.f.airJumps&&m.s.contract!=='sky')att.jumps++;
  else gainPower(m,att,g.level*2);
  burst(m,att.x,att.y,'#77eaff',8)
 }else return;
 g.ready=m.frame+180-30*g.level
}

export function chooseGrowth(m,rule){
 if(rule==='growth'&&(m.s.mode==='cpu'||m.s.mode==='local')&&m.s.challenge==null&&!m.draft&&!m.squad){
  startGrowth(m)
 }
 return m
}

export function growthMarkup(html){
 const option='<option value="growth">進化戦</option>';
 const help='攻撃を当てるか受けると成長。Lv2から次の直接攻撃で進化！ 地上は紅蓮でダメージ回復、空中は蒼天でジャンプ回復（満タン時は強攻撃ゲージ）。Lv4まで強化。';
 // Ness has no draft picker. Offer just the two local rules there.
 if(!html.includes('id="localDraw"')){
  html=html.replace('<label for="localContract">','<div id="drawSettings"><label for="localDraw">対戦ルール</label><select id="localDraw"><option value="fixed">通常対戦</option></select><small hidden id="drawHint"></small></div><label for="localContract">')
 }
 const functions=[startGrowth,growthLabel,growthHit,chooseGrowth].join('\n');
 return html.replace(/(<select id="localDraw">[^]*?)<\/select>/,'$1'+option+'</select>')
  .replace('function applyHit(m,att,def,a,point){',functions+'\nfunction applyHit(m,att,def,a,point){')
  .replace('if(a.airCatch){gainPower(m,att,18);','if(m.growth)growthHit(m,att,def,a);if(a.airCatch){gainPower(m,att,18);')
  .replace("if(!match.course)setText($('s'+i),stockText)","if(match.growth)stockText='×'+p.lives+' '+growthLabel(match.growth[i]);if(!match.course)setText($('s'+i),stockText)")
  .replace('id="drawHint"','id="drawHint" data-growth="'+help+'"')
}
