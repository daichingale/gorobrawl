// Shared by browser CPU matches and the authoritative room simulation.
// Hunt roles are selected before ready-up, never awarded for losing.
// Use team combat so targeting, friendly fire, and reward accounting agree.
function beastForm(f){
 return {...f,size:2.05,weight:1.72,reach:1.45,power:1.18}
}
function huntMatch(s){
 if(s.seats.length!==4||!Number.isInteger(s.beast)||s.beast<0||s.beast>=4)throw Error('狩猟戦の役割が未確定です');
 const beast=s.beast,type=FIGHTERS.findIndex(f=>f.regalia===2);
 const seats=s.seats.map((p,i)=>({...p,team:i===beast?1:0,type:i===beast?type:p.type}));
 const m=partyMatch({...s,party:'team',seats,stocks:2,friendly:false,contract:'none'});
 const b=m.players[beast];b.lives=3;b.f=beastForm(b.f);
 m.hunt={beast,limit:160,roar:0,spent:false};
 return m
}
function huntEnd(m){
 const h=m.hunt,b=m.players[h.beast];
 if(!b.dead&&b.lives>0){
  if(b.damage>=h.limit)ko(m,b);
  else if(!h.spent&&b.damage>=h.limit/2){
   h.spent=true;h.roar=54;notify(m,'魔獣の咆哮　離れるかガード！')
  }else if(h.roar>0&&!--h.roar){
   for(const o of m.players){
    if(o===b||!eligible(o)||Math.hypot(o.x-b.x,o.y-b.y)>155)continue;
    const face=o.x<b.x?-1:1;
    applyHit(m,b,o,{kind:'special',remote:true,face,dir:'side',dmg:14,k:10,angle:-.58,growth:.08,label:'震天の咆哮'},{x:o.x,y:o.y-26})
   }
   burst(m,b.x,b.y-48,'#ffab54',24);m.shake=10
  }
 }
 if(b.dead){h.roar=0;h.spent=false}
 let hunters=false;
 for(const p of m.players)if(p!==b&&p.lives>0)hunters=true;
 if(m.left>0&&b.lives>0&&hunters)return;
 m.over=true;
 m.winner=b.lives>0?1:hunters?0:-1;
 m.reason=m.winner<0?'相打ち':m.winner===0?'狩猟成功':hunters?'夜明けまで魔獣が生存':'狩猟隊全滅'
}
function partyMatch(s){
 if(s.party==='hunt')return huntMatch(s);
 const m=newMatch({arena:true,mode:'party',stage:s.stage??3,stagePool:s.stagePool,stocks:s.stocks??3,names:s.names,gimmicks:s.gimmicks,contract:s.contract,seed:s.seed,p1:s.seats[0].type,p2:s.seats[1].type});
 const base=m.stage.platforms[0];
 if(s.mode!=='online'&&s.stage==null)m.stage.platforms=[{...base,x:80,w:800,y:388,main:true}];
 m.rule=s.party;m.friendly=s.friendly===true;m.left=s.seconds*60;m.coins=[];
 m.players=s.seats.map(({type,team,bot,label,level},i)=>{
  const pl=m.stage.platforms[0],x=pl.x+pl.w*(s.formation?.[i]??[.14,.86,.38,.62][i]),p=fighter(i,type,x,pl.y,s.stocks??3);
  Object.assign(p,{team:s.party==='team'?team:i,bot,label,level,score:0,spawnX:x,face:x<(m.stage.width||960)/2?1:-1});
  if(p.twin)p.twin.face=p.face;
  return p
 });
 return m
}
function rivals(m,p,onlyEnemy=false){
 if(!m.rule)return [m.players[1-p.i]];
 const owner=m.players[p.i];
 return m.players.filter(o=>o!==owner&&o.lives>0&&!o.dead&&(o.team!==owner.team||!onlyEnemy&&m.friendly))
}
function closest(m,p,point=p){
 if(!m.rule)return m.players[1-p.i];
 const owner=m.players[p.i],includeAllies=point!==p&&m.friendly;
 // Strict comparison keeps the first seat on ties, including mirror matches.
 let best,nearest=Infinity,fallback;
 for(const o of m.players){
  if(o.team!==owner.team)fallback??=o;
  else if(!includeAllies||o===owner)continue;
  if(o.dead||o.lives<=0)continue;
  const d=(o.x-point.x)**2+(o.y-25-point.y)**2;
  if(d<nearest){best=o;nearest=d}
 }
 return best||fallback
}
function exchangeTarget(m,p){
 if(m.course||m.s.arena===false||p.swapLock)return null;
 const distance=o=>(p.x-o.x)**2+(p.y-o.y)**2;
 return rivals(m,p,true).filter(o=>!o.hpBoss&&eligible(o)&&!o.hold&&o.heldBy===null&&!o.ledge).sort((a,b)=>distance(b)-distance(a))[0]
}
function exchange(m,p,a,input){
 if(!input.special){a.cancelSwap=true;delete a.mark;return}
 if(a.cancelSwap||a.t<6||a.t>18)return;
 const o=exchangeTarget(m,p);a.mark=o?.i;
 if(!o||a.t!==18)return;
 delete a.mark;p.swapLock=480;
 for(const key of ['x','y']) [p[key],o[key]]=[o[key],p[key]];
 for(const q of [p,o]){
  q.ground=false;q.groundOn=q.ledge=q.dropThrough=null;q.coyote=0;q.warpEdge=0;
  burst(m,q.x,q.y-25,'#bea4ff',24)
 }
 notify(m,'影替え')
}
function partyDrop(m,x,y,count){
 for(let i=0;i<count&&m.coins.length<45;i++){
  m.coins.push({x:clamp(x,94,866),y:clamp(y,75,355),vx:(i-(count-1)/2)*2.4,vy:-4-i%2*2,age:0})
 }
}
function partyScore(m){
 const base=m.stage.platforms[0],floor=base.y-17;
 const at=t=>base.x+base.w*t;
 if(m.rule==='coins'){
  if(m.frame===1)for(const x of [at(.25),at(.5),at(.75)])partyDrop(m,x,215,1);
  if(m.frame%82===0)partyDrop(m,at(.08+.84*((m.frame/82*277)%700)/700),140,1);
  m.coins=m.coins.filter(q=>{
   q.x+=q.vx;q.vx*=.97;q.y+=q.vy;q.vy+=.35;
   if(q.y>floor){q.y=floor;q.vy=Math.abs(q.vy)>2?-q.vy*.4:0}
   if(q.x<base.x+10||q.x>base.x+base.w-10){q.x=clamp(q.x,base.x+10,base.x+base.w-10);q.vx*=-1}
   if(++q.age>10){
    let p,nearest=33;
    for(const player of m.players){
     if(player.dead)continue;
     const d=Math.hypot(player.x-q.x,player.y-24-q.y);
     if(d<nearest){p=player;nearest=d}
    }
    if(p){p.score++;burst(m,q.x,q.y,'#ffdb70',6);return false}
   }
   return q.age<600
  })
 }else if(m.rule==='throne'){
  m.zone=[at(.5),at(.16875),at(.83125)][Math.floor(m.frame/720)%3];
  const on=m.players.filter(p=>!p.dead&&Math.abs(p.x-m.zone)<=80&&p.y>=base.y-88&&p.y<=base.y+1);
  m.crown=on.length===1?on[0].i:-1;
  if(m.crown>=0)on[0].score++
 }
}
function partyEnd(m){
 if(m.hunt)return huntEnd(m);
 const timed=m.rule==='coins'||m.rule==='throne';
 // Resolve standings only at timeout or once a single side remains.
 // A fighter waiting to respawn still counts while they have stocks.
 if(m.left>0){
  if(timed)return;
  let first;
  for(const p of m.players)if(p.lives>0){
   if(first&&first.team!==p.team)return;
   first=p
  }
 }
 const sides=[...new Set(m.players.map(p=>p.team))].map(id=>{
  const ps=m.players.filter(p=>p.team===id);
  const sum=fn=>ps.reduce((s,p)=>s+fn(p),0);
  return {id,value:timed?ps[0].score:sum(p=>p.lives),damage:timed?0:sum(p=>p.lives?p.damage:0)}
 }).sort((a,b)=>b.value-a.value||a.damage-b.damage);
 const [a,b]=sides;m.over=true;m.winner=a.value===b.value&&a.damage===b.damage?-1:a.id;
 m.reason=m.winner<0?'引き分け':(m.rule==='team'?['蒼組','紅組'][a.id]:'P'+(a.id+1)+' '+m.players[a.id].label)+' の勝利'
}
function hordeInput(m,p){
 const hero=m.players[0],pl=mainPlatform(m),hard=p.level>1,t=m.frame;
 const normalAI=()=>cpu(m,p,hero,p.level);
 // Never interrupt recovery, a throw in progress or a committed attack.
 if(p.ledge||p.hold||p.heldBy!=null||p.attack||p.stun||
    !p.ground&&(p.x<pl.x+5||p.x>pl.x+pl.w-5||p.y>pl.y+10))return normalAI();
 const alive=m.players.filter(q=>q.team===1&&q.lives&&!q.dead);
 const period=hard?120:168,turn=Math.floor(t/period);
 const rank=(alive.indexOf(p)-turn%alive.length+alive.length)%alive.length;
 const leaders=hard?2:t%period>=108?2:1;
 if(!hero.dead&&t>=(hard?22:48)&&rank<leaders&&t>=(m.hordeRest||0)){
  const input=normalAI();
  if(input.attack||input.special||input.heavy||input.grab){
   if(t<(m.nextStrike||0))return blank();
   m.nextStrike=t+(hard?30:61)
  }
  return input
 }
 // The others drift between interior patrol points and sometimes stand still.
 const b=blank(),phase=t+p.i*47,step=Math.floor(phase/100);
 const left=pl.x+44,right=pl.x+pl.w-44;
 const gap=p.x-hero.x,space=hard?102:134;
 let target=left+(right-left)*((p.i*37+step*23)%101)/100;
 if(Math.abs(gap)<space){
  const side=hero.x-left<space?1:right-hero.x<space?-1:Math.sign(gap)||(p.i%2?1:-1);
  target=hero.x+side*(space+26)
 }else if(phase%100<36||Math.sign(target-hero.x)!==Math.sign(gap))return b;
 const dx=clamp(target,left,right)-p.x;
 if(Math.abs(dx)>14)b.x=Math.sign(dx)*.48;
 return b
}
function partyBot(m,p){
 if(p.dead)return blank();
 if(m.horde&&p.team===1)return hordeInput(m,p);
 const o=closest(m,p),input=cpu(m,p,o,p.level??2);
 if(!p.ground||p.hold||p.attack||input.pulses)return input;
 let target=m.rule==='throne'?m.zone:undefined,nearest=Infinity;
 if(m.rule==='coins')for(const coin of m.coins){
  const d=Math.abs(p.x-coin.x);
  if(d<nearest){nearest=d;target=coin.x}
 }
 if(target&&Math.abs(p.x-target)>15&&Math.abs(o.x-p.x)>58){
  input.x=Math.sign(target-p.x);input.y=0;input.guard=input.special=false
 }
 return input
}
export function partyEngine(source){
 let h=source;
 const hook=(a,b)=>{if(!h.includes(a))throw Error(a);h=h.replace(a,()=>b)};
 const defs=[beastForm,huntMatch,huntEnd,partyMatch,rivals,closest,exchangeTarget,exchange,partyDrop,partyScore,partyEnd,hordeInput,partyBot].join('\n');
 hook('function newMatch(s){',"\nfunction newMatch(s){if(s.party)return partyMatch(s);");
 hook('function statusTick(m,p){','function statusTick(m,p){if(p.swapLock)p.swapLock--;');
 hook("if(a.pick)pickMove", "if(p.f.role==='cat'&&a.action==='shadow')exchange(m,p,a,input);if(a.pick)pickMove");
 hook('function respawn(m,p){','function respawn(m,p){p.swapLock=0;');
 hook("p.f=FIGHTERS[p.type];p.form='base'", "p.f=m.hunt?.beast===p.i?beastForm(FIGHTERS[p.type]):FIGHTERS[p.type];p.form='base'");
 hook('p.x=pl.x+pl.w*(p.i?.73:.27)','p.x=p.spawnX??(pl.x+pl.w*(p.i?.73:.27))');
 // Capture the actual attacker before ko() clears launch. Never award a team kill.
 hook('def.launch=L;', 'if(m.rule)L.source=att.i;def.launch=L;');
 hook('attacker:att.i,move:a.kind','attacker:att.i,target:def.i,move:a.kind');
 hook('p.ledge=null;p.launch=null;if(m.launchTrace',`p.ledge=null;
 if(m.rule&&p.launch&&p.stun>0){
  const source=m.players[p.launch.source];
  if(source&&source.team!==p.team)source.stats.ko++
 }
 p.launch=null;if(m.launchTrace`);
 hook('m.players[1-p.i].stats.ko++;p.lives--',`if(m.rule){
  if(m.rule==='stock'||m.rule==='team')p.lives--;
  if(m.reserves>0&&p.team===1){
   m.reserves--;p.lives=1;p.dead=24;p.inv=0;return
  }
  p.dead=p.lives?85:9999;p.inv=0;return
 }
 m.players[1-p.i].stats.ko++;p.lives--`);
 hook("if(m.s.mode!=='training'&&--m.left", "if(m.rule){m.left--;partyScore(m)}else if(m.s.mode!=='training'&&--m.left");
 hook('if(m.course)advanceAthletic(m);','if(m.course)advanceAthletic(m);if(m.rule)partyEnd(m);');
 h=h.replaceAll('for(let i=0;i<2;i++){const p=m.players[i];','for(let i=0;i<m.players.length;i++){const p=m.players[i];');
 hook('function step(m,inputs){',`function step(m,inputs){
 if(m.rule&&!m.over)inputs=m.players.map((p,i)=>p.bot?partyBot(m,p):inputs[i]||blank());`);
 hook('if(a.r&&!a.hit.has(o.i)',"for(const o of rivals(m,p)){if(a.r&&(!m.rule||a.kind!=='grab'||!hits.some(z=>z.p===p&&z.a.kind==='grab'))&&!a.hit.has(o.i)");
 hook('// Gather all contacts first','}\n // Gather all contacts first');
 hook('o=m.players[1-b.p]',"o=closest(m,m.players[b.p],b)");
 hook('o=m.players[1-t.owner]',"o=closest(m,p,t)");
 hook("if(a.sticky){def.defuse", "if(a.sticky){def.bombOwner=att.i;def.defuse");
 hook("applyHit(m,m.players[1-p.i],p,{kind:'special',remote:true,face:p.bombDir","applyHit(m,m.players[p.bombOwner]||closest(m,p),p,{kind:'special',remote:true,face:p.bombDir");
 hook('function applyHit(m,att,def,a,point){',`function applyHit(m,att,def,a,point){
 if(m.horde&&def.i===0&&att.team===1){
  // Include projectiles and specials that bypass the fighter power multiplier.
  a={...a,dmg:Math.min(a.dmg,att.level>1?11:8),k:a.k*(att.level>1?.9:.8)}
 }
 if(m.rule&&!m.friendly&&m.players[att.i].team===m.players[def.i].team)return false;`);
 hook('def.damage+=a.dmg;\n if(att.f.role',`def.damage+=a.dmg;
 if(m.rule==='coins'&&a.dmg>0)partyDrop(m,def.x,def.y-35,Math.min(4,Math.ceil(a.dmg/6)));
 if(att.f.role`);
 // Spread area effects to each eligible recipient, while one-shot projectiles stay single-hit.
 hook('tickTraps(m,hits);let grabs=',`tickTraps(m,hits);
 if(m.rule)for(const hit of hits.slice()){
  const {p,o,a,h,b,trap}=hit;
  if(!trap&&!(b&&(b.style==='field'||h.r>=45)))continue;
  for(const other of rivals(m,p))if(other!==o&&eligible(other)&&touches(h,other))hits.push({...hit,o:other,a:{...a,face:sign(other.x-h.x)||a.face}})
 }
 let grabs=`);
 hook('if(grabs.length===2){','if(m.rule)grabs=grabs.filter(g=>grabs.some(h=>g.p===h.o&&g.o===h.p));if(grabs.length===2||m.rule&&grabs.length>2){');
 hook("a.kind==='grab'&&(grabs.length===2||","a.kind==='grab'&&((m.rule?grabs.includes(hit):grabs.length===2)||");
 h=h.replaceAll('m.players[1-p.i]','closest(m,p)');
 hook('function newMatch(s){',defs+'\nfunction newMatch(s){');
 // Multiplayer contact loops already select their own targets. Only a
 // split companion needs the nearest opponent before gathering contacts.
 hook('if(p.dead||p.lives<=0)continue;let o=closest(m,p);','if(p.dead||p.lives<=0)continue;');
 hook('let q=p.companion,a=o.attack;', 'const o=closest(m,p),q=p.companion,a=o.attack;');
 hook('a.t>=a.start+a.active)continue;let o=closest(m,p);','a.t>=a.start+a.active)continue;');
 hook('if(p.aura>0&&p.aura%24===0&&eligible(o)', 'if(p.aura>0&&p.aura%24===0)for(const o of rivals(m,p))if(eligible(o)');
 hook('if(arenaIntercept(m,b,o,h))continue;', 'if(m.rule?rivals(m,p).some(q=>arenaIntercept(m,b,q,{...h,x:clamp(q.x,Math.min(prev,b.x),Math.max(prev,b.x))})):arenaIntercept(m,b,o,h))continue;');
 if(h.includes('function arenaFX(')){
  hook('function arenaFX(c,p,m){',`function arenaFX(c,p,m){
   if(p.attack?.mark!=null&&m.players[p.attack.mark]){
    const q=m.players[p.attack.mark];circle(c,q.x,q.y-28,38,'#cf7aff22','#ecd3ff',2);line(c,p.x,p.y-25,q.x,q.y-28,'#d6a6ff9b',1)
   }`);
  hook("if(p.f.role==='cat')return", "if(p.swapLock)return ['影替 '+Math.ceil(p.swapLock/60)+'秒',100-p.swapLock/4.8];if(p.f.role==='cat')return");
 }
 return h
}
