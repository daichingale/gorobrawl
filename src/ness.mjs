// Arena IDs stay stable across editions. Only the values are display names.
export const nessNames = {
 crown:'エルディアス',trilion:'エルディアス・獣',nightfall:'エルディアス・異形',
 rush:'瞬影連刃', ranged:'双弾葬', power:'地砕鉄鬼', trap:'封界陣師',
 grappler:'獄掌羅刹', phase:'反天重禍', morph:'双貌獣王', charge:'黎明終砲',
 command:'冥鎖魔侯', wing:'蒼穹七翼', duet:'双魂燈狐', relay:'三界幻装',
 chain:'墜星燕', resonance:'傷刻響刃', martial:'雷環武鬼', glider:'風帆天翔',
 trickdog:'影喰猟犬', blood:'灰血断命', dual:'双影傀儡', flameform:'紅蓮蹴皇',
 relic:'遺月葬剣', limitblade:'月鋼臨界', threshold:'瀕死羅王', oath:'一撃誓刃',
 harvest:'晶鉱錬師', cat:'宵闇鈴猫', parrot:'雷鏡鸚王', tiger:'裂天白虎',
 bear:'巌鎧巨熊', anteater:'穿地舌槍', sloth:'眠森幽鬼', weasel:'辻風鎌鼬',
 mouse:'紫電鼠', automaton:'逆刻機兵', goblin:'爆刻小鬼', demon:'獄焔魔童',
 azure:'銀翼蒼槍',cinder:'紅角獄剣',veilblade:'白面巡剣',corvid:'金嘴葬鴉',
 pennant:'緋旗戦姫',bulwark:'灰狼盾将',yew:'翠森弓姫',orbis:'星環雷導'
};
export const legacyIds=[0,1,2,3,4,5,6,7,8,9,13,14,15,16,17];
// Each fighter has one route. Keep the nine original thresholds.
export const recruits=Object.entries({
 rounds:[[8,1],[14,2],[6,3],[16,4],[11,6],[18,8],[21,11],[24,15],[27,20],[30,26],[33,33],[42,5],[43,7],[44,9],[45,13],[46,17],[47,19],[48,23],[49,29]],
 quotes:[[7,1],[15,2],[17,4],[10,7],[19,11],[22,16],[25,22],[28,29],[31,37],[34,46]],
 totalKo:[[9,1],[13,3],[12,6],[20,10],[23,15],[26,21],[29,28],[32,36],[35,45]]
}).flatMap(([event,items])=>items.map(([id,target])=>({id,event,target,level:1}))).sort((a,b)=>a.id-b.id);
export function nessReady(ch,s){return (s[ch.event]||0)>=ch.target}
export function nessStats(stats){
 return {...stats,rounds:stats.matches+stats.cpuMatches+(stats.localMatches||0),quotes:stats.quotes||0};
}
export function importLegacy(p,old){
 const n=k=>Math.max(0,Math.floor(old.stats?.[k]||0))+Math.max(0,Math.floor(old.saved?.[k]||0));
 Object.assign(p.stats,{matches:n('match'),wins:n('wins'),ko:n('ko'),comments:n('quote'),quotes:n('quote')});
 p.unlocked=[...new Set((old.revealed||[]).map(i=>legacyIds[i]).filter(i=>i>=6))];
 p.title=old.title||'';
}
export function nessCatalog(catalog,fighters){
 const rows=catalog.map(a=>{
  if(!a.stat.startsWith('fighter:'))return a;
  const f=fighters[Number(a.stat.slice(8))],name=nessNames[f.role];
  const text=v=>v.replaceAll(f.name,name);
  return {...a,title:text(a.title),desc:text(a.desc),lore:text(a.lore)};
 });
 // Preserve equipped titles and their thresholds from the original edition.
 for(const [id,title,stat,target] of [
  ['visitor','城門の旅人','rounds',0],['ringside','闘技場の常連','rounds',5],
  ['victor','一閃の勝者','wins',3],['falling-star','落星の狩人','totalKo',5],
  ['storyteller','語録の語り部','quotes',5],['challenger','影門の覇者','unlockCount',1],
  ['collector','九影の継承者','unlockCount',9]
 ])rows.push({id,title,stat,target,group:'ネス窓',desc:({rounds:'対戦',wins:'勝利',totalKo:'撃墜',quotes:'語録送信',unlockCount:'隠しキャラ解放'})[stat]+' '+target,lore:'永夜を越えて受け継がれた、ネス窓の記憶。'});
 return rows;
}
