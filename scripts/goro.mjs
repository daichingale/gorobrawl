import {names,goroNames} from '../src/arena-names.mjs';
import {lore} from './arena-lore.mjs';
// Restrict substitutions to authored story references. Preserve 硝晶, 結晶,
// 無誓, 誓約, 歯車卿, 響いた and other words which contain short names.
const references=new RegExp('(?<![硝結無])('+Object.keys(goroNames).join('|')+')(?=[はがのをにと」])','gu');
export const goroStory=(s,labels=goroNames)=>s.replace(references,(_,name)=>labels[name]);
const maleStory={
 TEM:[['TEMは孤児','青年TEMは孤児'],['TEMは選ばない','彼はその道を選ばない']],
 KEV:[['彼女は、死者','彼は、死者'],['私にもできる','僕にもできる']],
 TNK:[['その腕が掴む','彼の腕が掴む']],
 AMA:[['彼女を道具ではなく娘と呼び','彼を息子と呼び'],['彼女の胸','彼の胸'],['私、光を届ける人になるね','僕が光を届けるよ']],
 MNM:[['彼女が求める','彼が求める'],['まだ終わっていないわ','まだ終わっちゃいない']],
 KZ:[['KZは兄の羽衣','弟のKZは兄の羽衣']],
 OKD:[['迷子の幼いOKDに','迷子の少年OKDに']]
};
function personalLore(name,text){
 for(const [before,after] of maleStory[name]||[])text=text.replace(before,after);
 return text;
}
export function goroLore(labels=goroNames){
 const entries=Object.entries(lore);
 if(new Set(entries.map(([k])=>labels[k]||k)).size!==entries.length)throw Error('Duplicate fighter name');
 return Object.fromEntries(entries.map(([k,v])=>[labels[k]||k,v.map(t=>personalLore(labels===goroNames?labels[k]:null,goroStory(t,labels)))]));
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
  [3,7,12,17,23,29,37,46].forEach((ko,i)=>extra.push({id:42+i,level:1,ko,comments:ko*2,likes:ko,athletic:i*2+2}));
  return 'const HIDDEN_FIGHTERS='+base+'.concat('+JSON.stringify(extra)+').filter(a=>a.id>=16).sort((a,b)=>a.ko-b.ko);\n'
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
 patch('</style>',`
 #menu #roster .fighter.locked:not(.traveller) > *,#arenaOnlinePicker .arena-picker-card:disabled > *{visibility:hidden!important}
 #menu #roster .fighter.locked:before,#arenaOnlinePicker .arena-picker-card:disabled:before{inset:10%;aspect-ratio:auto;opacity:1}
 #arenaOnlinePicker .arena-picker-card:disabled{opacity:.9;filter:none}
 .challenge-row .secret-seal{display:block;width:44px;height:44px;background:var(--seal) center/contain no-repeat}
 #ceremony{z-index:150;background:radial-gradient(ellipse at center,#514662,#171b29 48%,#080a10 85%)}
 #ceremony[data-phase="intro"] canvas{filter:brightness(0) drop-shadow(0 0 4px #ffe7b9) drop-shadow(0 0 22px #cea7f6)}
 .title-filters{display:flex;gap:6px;margin-bottom:10px}
 .title-filters select{min-width:0;flex:1}
 </style>`);
 patch("card.appendChild(makeProfileNode('b',done?brawlDisplayName(FIGHTERS[a.id])+' 解放済み':'？？？'));",
 "card.dataset.challenge=String(a.id);if(done||FIGHTERS[a.id].banner)card.appendChild(makeProfileNode('b',brawlDisplayName(FIGHTERS[a.id])+(done?' 解放済み':'')));else{const seal=makeProfileNode('b',null,'secret-seal');insignia(seal,a.id);seal.setAttribute('aria-label','未解放');card.appendChild(seal)}");
 patch("' 参戦！！！':'影より来たる挑戦者'","'参戦！！':'挑戦者が現れました。'");
 h=h.replaceAll('挑戦者が現れた！','挑戦者が現れました。');
 patch('<div id="profileAchievements"',`<div class="title-filters">
 <select id="titleGroup" aria-label="称号の種類"><option value="">すべての種類</option></select>
 <select id="titleState" aria-label="獲得状況"><option value="">すべて</option><option value="earned">獲得済み</option><option value="locked">未獲得</option></select></div>
 <div id="profileAchievements"`);
 patch("const list=$('profileAchievements');list.textContent='';let group='';",`const groups=$('titleGroup'),state=$('titleState');
 if(!groups.dataset.ready){
  for(const group of new Set(p.achievements.map(a=>a.group)))groups.appendChild(makeProfileNode('option',group));
  groups.dataset.ready='1';
 }
 groups.onchange=state.onchange=()=>renderTitleList(p);
 renderTitleList(p);
}
function renderTitleList(p){
 const list=$('profileAchievements'),filter=$('titleGroup').value,state=$('titleState').value;
 list.textContent='';let group='';`);
 patch('for(let a of p.achievements){if(group!==a.group)',`for(let a of p.achievements){
 if(filter&&a.group!==filter||state&&a.unlocked!==(state==='earned'))continue;
 if(group!==a.group)`);
 patch('card.appendChild(meter);list.appendChild(card)}',"card.appendChild(meter);list.appendChild(card)}if(!group)list.textContent='該当する称号はありません。'");
 return h;
}
