import {variantFrame} from '../src/variants.mjs';
function battleLab(){
 if(!document.querySelector||!$('variantLocal')?.options)return;
 const tips={normal:'',assist:'60%で仲間が5秒間援護。各ストック1回。団体戦・特おまは味方の出場メンバーが登場。',surge:'5秒ごとに強攻撃のゲージを30回復。',danger:'毎ストック100%で開始。'};
 const key='brawl.ghost.v1.'+location.pathname,actions=['attack','special','heavy','guard','grab','jump'];
 let style={},total=0;
 try{const x=JSON.parse(localStorage.getItem(key));if(x&&Number.isSafeInteger(x.total)&&x.style){style=x.style;total=x.total}}catch{}
 function describe(){
  $('variantHint').textContent=tips[$('variantLocal').value];
  $('ghostChoice').hidden=mode!=='cpu';
  $('ghostInfo').textContent=total?'記録 '+total+'回':'通常戦で自分の技選びを記録';
  $('ghostErase').hidden=!total;
 }
 $('variantLocal').onchange=describe;
 $('ghostErase').onclick=()=>{style={};total=0;$('ghostOn').checked=false;try{localStorage.removeItem(key)}catch{}describe()};
 function save(){try{localStorage.setItem(key,JSON.stringify({style,total}))}catch{}}
 window.addEventListener('pagehide',save);
 const situation=(p,o)=>(p.ground?'g':'a')+(Math.abs(p.x-o.x)<120?'close':'far')+(p.damage>=90?'high':'low');
 function learn(m,b){
  if(m.count||m.freeze||m.over||m.s.lab||m.s.challenge!=null||m.s.ghost||m.s.mode==='training'||m.course)return;
  const [p,o]=m.players,act=actions.find(k=>b.pulses?.includes(k)||b[k]&&!p.prev?.[k]);
  if(!act||p.dead||p.stun)return;
  const group=situation(p,o),row=style[group]??={};
  const dir=Math.abs(b.y)>.55?b.y<0?'u':'d':Math.abs(b.x)>.4?'s':'n';
  const label=act+dir;
  row[label]=(Number(row[label])||0)+1;
  if(++total%32===0)save()
 }
 function ghost(m,p,o,level){
  const b=cpu(m,p,o,level);
  if(!m.s.ghost||p.dead||p.stun||p.attack||m.count||p.y>mainPlatform(m).y+5||p.x<mainPlatform(m).x||p.x>mainPlatform(m).x+mainPlatform(m).w)return b;
  const entries=Object.entries(style[situation(p,o)]||{}).filter(([k,n])=>actions.includes(k.slice(0,-1))&&n>0&&Number.isFinite(n));
  if(!entries.length||!actions.some(k=>b[k])&&m.frame%29!==0)return b;
  let r=Math.random()*entries.reduce((s,[,n])=>s+n,0);
  const pick=entries.find(([,n])=>(r-=n)<=0)?.[0];if(!pick)return b;
  for(const k of actions)b[k]=k===pick.slice(0,-1);
  b.x=pick.endsWith('s')?Math.sign(o.x-p.x):0;b.y=pick.endsWith('d')?1:pick.endsWith('u')?-1:0;
  return b
 }
 function configure(s){
  if(s.challenge!=null||cupMode.active()||!['cpu','local'].includes(s.mode))return;
  s.variant=$('variantLocal').value;s.ghost=s.mode==='cpu'&&$('ghostOn').checked&&total>0
 }
 function live(m,inputs){learn(m,inputs[0]);variantFrame(m);step(m,inputs);if(m.over){save();describe()}}
 function room(r,host){
  const box=$('variantNet');box.disabled=!host||r.running||!!r.multi;
  box.value=r.variant||'normal';$('variantOnlineHint').textContent=tips[box.value]
 }
 function render(c,p,m){
  const a=p.ally;if(!a)return;
  c.save();c.globalAlpha=.73;const q=fighter(p.i,a.type,a.x,a.y,1,true);
  q.inv=0;q.face=a.face;
  avatar(c,q,a.x,a.y,.67,a.face,m.frame);
  c.fillStyle=p.i?'#ffac92':'#85efff';c.fillRect(a.x-18,a.y+5,36*(1-a.age/300),3);
  c.restore()
 }
 describe();window.battleLab={configure,ghost,live,room,render,describe,learn}
}
export function variants(h){
 const options='<option value="normal">通常</option><option value="assist">共闘覚醒</option><option value="surge">強攻撃ラッシュ</option><option value="danger">100% 決戦</option>';
 return h.replace('<label for="localDraw">',`<details id="variantFold"><summary>特殊ルール・ゴースト</summary><select id="variantLocal" aria-label="特殊ルール">${options}</select><small id="variantHint"></small><div id="ghostChoice"><label><input type="checkbox" id="ghostOn"> 自分のゴーストと対戦</label><small id="ghostInfo"></small> <button type="button" id="ghostErase">記録を消去</button></div></details><label for="localDraw">`)
 .replace('<label>選出ルール（1対1）',`<label>特殊ルール（1対1）<select id="variantNet">${options}</select><small id="variantOnlineHint"></small></label><label>選出ルール（1対1）`)
 .replace("function room(r,host){","function room(r,host){window.battleLab?.room(r,host);")
 .replace("function changeMode(next){mode=next;","function changeMode(next){mode=next;window.battleLab?.describe();")
 .replace("roomSend({type:'rules',draw:", "roomSend({type:'rules',variant:$('variantNet').value,draw:")
 .replace("$('onlineDraw').onchange=", "$('variantNet').onchange=$('onlineDraw').onchange=")
 .replace('unlockSound();match=mode===','window.battleLab?.configure(settings);unlockSound();match=mode===')
 .replace("step(match,[inputFor(0),mode==='athletic'", "(window.battleLab?.live||step)(match,[inputFor(0),mode==='athletic'")
 .replace('cpu(match,p[1],p[0],settings.level)]);window.duelFilm','(window.battleLab?.ghost||cpu)(match,p[1],p[0],settings.level)]);window.duelFilm')
 .replace("avatar(c,p,p.x,p.y,.92,p.face,m.frame);","if(p.ally)window.battleLab?.render(c,p,m);avatar(c,p,p.x,p.y,.92,p.face,m.frame);")
 .replace("if(c)draw(match,c);if(challengeId", "if(match.s.ghost)$('arenaName').textContent+=' ／ ゴースト';if(c)draw(match,c);if(challengeId")
 .replace('</head>',`<style>#variantFold{grid-column:1/-1;color:#efdaae;margin:5px 0;text-align:left;font-size:13px}#variantFold summary{cursor:pointer;padding:6px}#variantFold small,#variantOnlineHint{display:block;line-height:1.45;color:#b5c7d6}#ghostChoice input{width:auto}#ghostChoice[hidden],#ghostErase[hidden]{display:none!important}</style></head>`)
 .replace('</script>',()=>';'+variantFrame.toString()+';('+battleLab.toString()+')();</script>')
}
