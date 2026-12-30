import {names,goroNames} from '../src/arena-names.mjs';
import {lore} from './arena-lore.mjs';
// Restrict substitutions to authored story references. Preserve 硝晶, 結晶,
// 無誓, 誓約, 歯車卿, 響いた and other words which contain short names.
const references=new RegExp('(?<![硝結無])('+Object.keys(goroNames).join('|')+')(?=[はがのをにと」])','gu');
export const goroStory=(s,labels=goroNames)=>s.replace(references,(_,name)=>labels[name]);
export function goroLore(labels=goroNames){
 const entries=Object.entries(lore);
 if(new Set(entries.map(([k])=>labels[k]||k)).size!==entries.length)throw Error('Duplicate fighter name');
 return Object.fromEntries(entries.map(([k,v])=>[labels[k]||k,v.map(t=>goroStory(t,labels))]));
}
export function goroRoster(s){
 return s.replace(/(\bname['"]?:['"])([^'"]+)(['"])/gu,(_,start,key,end)=>start+(goroNames[names[key]||key]||key)+end)
 .replaceAll('INMは最大2回',goroNames.飛燕+'は最大2回');
}
// Stable numeric IDs are shared with Arena and existing GOROBRAWL saves.
export function goroSource(source){
 return source
 .replace(/(?:ガニメデ|やめろお前|チャオスよ)由来。/g,'')
 .replace(/const HIDDEN_FIGHTERS=(.*);\n/,(_,base)=>{
  const extra=[85,90,95,100,110,120,130].map((ko,i)=>({id:18+i,ko,level:1,
   comments:[115,120,125,135,145,155,165][i],likes:[53,56,60,64,68,72,76][i],athletic:[19,20,21,22,24,26,28][i]}));
  // Interleave new challengers with old milestones; each route works alone.
  const milestones=[
   [5,8,5,1],[11,16,9,3],[19,28,15,4],[32,44,21,6],[44,60,27,9],
   [52,70,32,11],[60,80,38,13],[68,90,43,15],[76,102,48,17],
   [105,140,66,23],[125,160,74,27]
  ];
  milestones.forEach(([ko,comments,likes,athletic],i)=>extra.push({id:25+i,level:1,ko,comments,likes,athletic}));
  return 'const HIDDEN_FIGHTERS='+base+'.concat('+JSON.stringify(extra)+').sort((a,b)=>a.ko-b.ko);\n'
 });
}
export function goroClient(html){
 let h=html
 .replaceAll('brawlarena.','gorobrawl.')
 .replaceAll('/arena/?','/?').replaceAll('/arena/room','/goro/room')
 .replaceAll('/arena/party','/goro/party').replaceAll('/arena/raid','/goro/raid')
 .replaceAll('./victory/','/arena/victory/').replaceAll('./eternal-night.webp','/arena/eternal-night.webp').replaceAll('./gathering-hall.webp','/arena/gathering-hall.webp')
 .replaceAll('BRAWL ARENA','GOROBRAWL').replaceAll('BRAWL <em>ARENA','GORO <em>BRAWL').replaceAll('BRAWL<br><span>ARENA','GORO<br><span>BRAWL').replaceAll('BRAWL</span><span>ARENA','GORO</span><span>BRAWL');
 function patch(from,to){
  if(!h.includes(from))throw Error('Goro marker missing '+from);
  h=h.replace(from,to);
 }
 patch('const names=foes.map(f=>f[0])', 'for(const f of foes){f[0]=('+JSON.stringify(goroNames)+')[f[0]]||f[0]}const names=foes.map(f=>f[0])');
 patch("function openArenaFighter(value){const i=arenaFighterId(value);","function openArenaFighter(value){const i=arenaFighterId(value);if(i!==null&&!unlockedFighter(i)){openProfile();return}");
 patch("card.appendChild(art);card.appendChild(name);","if(card.disabled){name.textContent='？？？';type.textContent='未解放';card.setAttribute('aria-label','未解放');art.style.visibility='hidden'}card.appendChild(art);card.appendChild(name);");
 patch("FIGHTERS.forEach((f,id)=>{\n   const b=document.createElement('button'),art=", "FIGHTERS.forEach((f,id)=>{\n   if(ws?!roomAllowed(id):!unlockedFighter(id))return;const b=document.createElement('button'),art=");
 patch("function enter(k){if(scene===","function enter(k){for(const o of hero.options||[]){const i=+o.value;o.disabled=k==='raid'?!roomAllowed(i):!unlockedFighter(i);o.textContent=o.disabled?'？？？':brawlDisplayName(FIGHTERS[i])+' / '+FIGHTERS[i].type}if(scene===");
 patch("let lobbyAvatarManual=", "function roomAllowed(i){return !HIDDEN_FIGHTERS.some(a=>a.id===i)||!!profileData?.unlocked.includes(i)}\n let lobbyAvatarManual=");
 patch("const id=lobbyAvatarManual??arenaFighterId($('onlineFighter').value)??selected;", "const candidate=lobbyAvatarManual??arenaFighterId($('onlineFighter').value)??selected,id=roomAllowed(candidate)?candidate:0;");
 patch("if($('onlineFighter').options?.length){$('onlineFighter').value=String(i);","if(roomAllowed(i)&&$('onlineFighter').options?.length){$('onlineFighter').value=String(i);");
 patch('function connect(create,code){', 'async function connect(create,code){');
 patch("const query=(create?'create=1'", "let grant='';if(profileData&&profileKey){try{grant='&pass='+(await profileApi('pass')).pass}catch(e){set('expStatus',e.message);return}if(kind!=='raid'||scene!=='expedition-menu')return}const query=(create?'create=1'");
 patch("'/goro/raid?'+query","'/goro/raid?'+query+grant");
 patch('function connect(code){','async function connect(code){');
 patch("const s=ws=new WebSocket(", "if(!roomAllowed(hero)){disconnect();return status('オンラインではログインして解放してください')}if(profileData&&profileKey){try{query.set('pass',(await profileApi('pass')).pass)}catch(e){disconnect();return status(e.message)}if(!modal.open)return}const s=ws=new WebSocket(");
 patch("kind=k;hero.value=String(selected);","kind=k;hero.value=String(k==='raid'&&!roomAllowed(selected)?0:selected);");
 patch("function pickArenaFighter(i){choose(i);","function pickArenaFighter(i){if(!unlockedFighter(i)){openProfile();return}choose(i);");
 patch("for(let opt of sel.options){let i=+opt.value;", "for(let opt of sel.options){if(opt.value==='auto')continue;let i=+opt.value;");
 patch("if(!canUse(+sel.value))", "if(sel.value!=='auto'&&!canUse(+sel.value))");
 patch("by:brawlDisplayName(FIGHTERS[i]),win:true","get by(){return unlockedFighter(i)?brawlDisplayName(FIGHTERS[i]):'？？？'},win:true");
 patch("$('homeChallenge').hidden=!ready.length;", "$('arenaTitleProfile').textContent=ready.length?'挑戦可能 · '+ready.length+'体':guest?'ログイン / プロフィール':'プロフィール';$('homeChallenge').hidden=!ready.length;");
 patch("if(!unlockedFighter(selected))choose(0);", "syncArenaOnlinePicker();if(!unlockedFighter(selected))choose(0);");
 patch("String(lobbyAvatarManual);lobbyAvatarPaint", "String(id);lobbyAvatarPaint");
 return h;
}
