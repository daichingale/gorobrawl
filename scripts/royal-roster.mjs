import {homuraControls,homuraCSS,homuraEffects} from './homura.mjs';
import {installArcana} from './arcana.mjs';
import {travellerPlayer} from './traveller-player.mjs';
import {edictControls,edictCSS} from './royal-awakening.mjs';
import {createAurelia} from './aurelia.mjs';
import {royalEffects} from './royal-effects.mjs';
import {royalPlayerArt,drawRoyalBolt} from './royal-player.mjs';
// Permanent network slots are independent of the order in which the local
// player earned them. Never register these portraits as regular challengers.
export function createRoyalRoster(fighters,prefix,allOpen=false){
 const base=[],extra=[],writers=[],wins=[],shown=[];
 fighters.forEach((f,i)=>(f.regalia?extra:base).push(i));
 function read(i,d){
  try{
   const suffix=i+'.'+d;
   if(localStorage.getItem(prefix+suffix)==='1')return true;
   // A best score is written only on the last chapter (before the credits).
   const best=Number(localStorage.getItem('story.best.'+location.pathname+'.'+suffix));
   return Number.isFinite(best)&&best>0
  }catch{return false}
 }
 // The original fighters have permanent slots 0–24 (HAM through ASI).
 // Use slots, never a count of arbitrary clears or the displayed card order.
 const originalCount=25;
 let originalClears=0;
 const won=i=>{
  const w=wins[i];
  return !!(w&&(w.easy||w.normal||w.hard||w.abyss))
 };
 function refresh(){
  originalClears=0;
  for(let i=0;i<originalCount;i++){
   if(won(i))originalClears++
  }
  // Permanent story slots unlock in a readable, non-circular progression:
  // Eldias human = any NORMAL clear, beast = any HARD clear, and Abyss =
  // the first 25 story slots. Aurelia is then earned by any first-part clear;
  // her crane and six-wing forms require clearing the first part as the
  // previous Aurelia form. This lets every form be used in its own story.
  const eligible=[false,wins.some(w=>w?.normal),wins.some(w=>w?.hard),
   originalClears===originalCount,originalClears>0,won(39),won(40)];
  for(const i of extra){
   if(shown.includes(i)||(!allOpen&&!eligible[fighters[i].regalia]))continue;
   shown.push(i);
   for(const write of writers)write(fighters[i],i)
  }
 }
 function scan(){
  for(const i of [...base,...extra]){
   const w=wins[i]??={};
   for(const d of ['easy','normal','hard','abyss'])w[d]||=read(i,d)
  }
  refresh()
 }
 scan();
 function clear(i,d){
  if(!wins[i]||!['easy','normal','hard','abyss'].includes(d))return;
  wins[i][d]=true;
  try{localStorage.setItem(prefix+i+'.'+d,'1')}catch{}
  refresh()
 }
 // Bonus fighters follow the six permanent story slots. Keep numeric order
 // when all are open, and append earned forms without moving existing cards.
 function register(write){writers.push(write);each(write)}
 function each(write){for(const i of allOpen?fighters.keys():[...base,...shown])write(fighters[i],i)}
 function visible(i){return base.includes(i)||shown.includes(i)}
 function slot(i){return allOpen?i:base.includes(i)?base.indexOf(i):base.length+shown.indexOf(i)}
 function option(select,i){return select.options?.[slot(i)]}
 function random(){return allOpen?Math.floor(Math.random()*fighters.length):base[Math.floor(Math.random()*base.length)]}
 return {register,each,clear,visible,slot,option,random,scan,
  // Pre-4.5.4 Abyss clears used "hard" and still grant the beast and access to Abyss.
  beaten(i,d){return !!wins[i]?.[d]},
  cleared(i){return !!(wins[i]?.easy||wins[i]?.normal||wins[i]?.hard)},
  get nightfall(){return allOpen?null:{count:originalClears,goal:originalCount}},
  get regaliaProgress(){return allOpen?{aurelia:true,crane:true,seraph:true}:{aurelia:visible(39),crane:visible(40),seraph:visible(41)}},
  get mask(){return shown.reduce((bits,i)=>bits|(1<<(fighters[i].regalia-1)),0)},
  get count(){return base.length+shown.length}}
}

export function royalClient(html,allOpen=false){
 const prefix=html.match(/record=localStorage.getItem\('([^']+\.story\.)'/)?.[1];
 if(!prefix)throw Error('Story record key missing');
 let h=html;
 function patch(from,to){
  if(!h.includes(from))throw Error('Royal roster marker: '+from);
  h=h.replace(from,()=>to)
 }
 patch('function brawlDisplayName(f){',createRoyalRoster.toString()+'\nconst royalRoster=createRoyalRoster(FIGHTERS,'+JSON.stringify(prefix)+','+allOpen+');\nfunction brawlDisplayName(f){');
 // Register the permanent UI elements once. Reusable pickers rebuild on entry.
 h=h.replaceAll(/FIGHTERS\.forEach\(\(f,i\)=>\{(?=let b=document.createElement\('button'\)|(?:let|const) o=document.createElement\('option'\))/g,'royalRoster.register((f,i)=>{');
 if(h.split('royalRoster.register(').length!==6)throw Error('Unexpected fighter selector count');
 patch("b.className='fighter';","b.className='fighter';b.dataset.slot=String(i);");
 patch("forEach((b,i)=>{let locked=!unlockedFighter(i);","forEach((b,i)=>{i=Number(b.dataset.slot??i);let locked=!unlockedFighter(i);");
 patch("forEach((b,j)=>{b.classList.toggle('active',i===j);","forEach((b,j)=>{j=Number(b.dataset.slot??j);b.classList.toggle('active',i===j);");
 patch('function unlockedFighter(id){','function unlockedFighter(id){if(!royalRoster.visible(id))return false;');
 patch('n>=0&&n<FIGHTERS.length?n:null','n>=0&&n<FIGHTERS.length&&royalRoster.visible(n)?n:null');
 patch("String(i+1).padStart(2,'0')+' / '+FIGHTERS.length","String(royalRoster.slot(i)+1).padStart(2,'0')+' / '+royalRoster.count");
 patch('FIGHTERS.forEach((f,i)=>{\n  const card=', 'royalRoster.each((f,i)=>{\n  const card=');
 patch('FIGHTERS.forEach((f,id)=>{\n   ', 'royalRoster.each((f,id)=>{\n   ');
 patch("const select=$(target);if(select.disabled", "const select=$(target);if(!royalRoster.visible(i)||select.disabled");
 patch("$('roster').children?.[i]", "$('roster').children?.[royalRoster.slot(i)]");
 h=h.replaceAll('select.options?.[i]?.disabled','royalRoster.option(select,i)?.disabled')
  .replace('Math.floor(Math.random()*FIGHTERS.length)','royalRoster.random()')
  .replace("function roomAllowed(i){return ","function roomAllowed(i){if(!royalRoster.visible(i))return false;return ")
  .replace("+' / '+FIGHTERS.length+'　対戦 '","+' / '+royalRoster.count+'　対戦 '");
 patch("if(b.a.wingReturn){c.save();",`if(b.a.moonRing||b.a.royalFan||b.a.sky||b.a.needle||b.a.eclipseRing){drawRoyalBolt(c,b);continue}
 if(b.a.wingReturn){c.save();`);
 patch("if(z.style==='cart'){mountFX", "if(z.a?.moonRing||z.a?.royalFan||z.a?.sky||z.a?.needle||z.a?.eclipseRing){drawRoyalBolt(c,z);continue}if(z.style==='cart'){mountFX");
 const media=html.includes("tokuoma.brawl.arena.story.")?"https://gorobrawl.trombonedaidai.workers.dev/eldias/":"/eldias/";
 patch(" c.restore();\n if(m.course?.targets){"," royalEffects(m,c,camera,cameraY);\n c.restore();\n if(m.course?.targets){");
 patch("function arenaMeter(p){","function arenaMeter(p){if(p.f.regalia)return vowMeter(p);");
 const avatar="function avatar(c,p,x,y,scale=1,face=p.face,frame=0,pose=true){";
 patch("function roomSend(data){","function roomSend(data){if(data.type==='start'&&royalRoster.mask)data.crowns=royalRoster.mask;");
 patch('</head>',edictCSS+homuraCSS+'</head>');
 patch('function clearInput(){','function clearInput(){crowns.reset();');
 patch('}return b}\nfunction clearInput()', '}return crowns.take(i,b)}\nfunction clearInput()');
 patch("if(scene==='game'&&match){if(match.rule)",`if(scene==='game'&&match){
   const ready=!paused&&!match.over&&!match.count&&!match.draft?.pending&&$('gameChat').hidden&&(mode!=='training'||$('trainingTools').hidden);
   const seat=match.rule?match.seat??0:mode==='online'?onlineSeat:0;
   crowns.show(0,ready&&match.players[seat]);
   crowns.show(1,ready&&mode==='local'&&match.players[1]);
   if(match.rule)`);
 patch(avatar,"const homura=("+homuraEffects.toString()+")();\nconst crowns=("+homuraControls.toString()+")(("+edictControls.toString()+")(),homura);\n"+royalEffects.toString()+"\n"+drawRoyalBolt.toString()+"\nconst drawTravellerPlayer=("+travellerPlayer.toString()+")("+JSON.stringify(media)+");\nconst drawRoyalPlayer=("+royalPlayerArt.toString()+")("+JSON.stringify(media)+",("+createAurelia.toString()+")());\n"+avatar+"if(drawTravellerPlayer(c,p,x,y,scale,face,frame,pose))return;if(drawRoyalPlayer(c,p,x,y,scale,face,frame,pose))return;");
 installArcana(patch);
 return h
}
