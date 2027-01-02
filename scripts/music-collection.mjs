// Match the local sound preferences and royal clear records. Use stable track
// keys so an update to the playlist cannot transfer a grant to another song.
export function createCollection(odds){
 const key='gorobrawl.songs.1';
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const owned=new Set(['anthem','versus','loworbit','skyline',...STAGE_MUSIC_BANK.map(bank=>bank[0])]);
 const initial=new Set(owned);
 if(Array.isArray(saved.songs))for(const name of saved.songs)owned.add(name);
 const cleared=FIGHTERS.some((_,i)=>royalRoster.cleared(i));
 let balance=cleared||saved.balance===true,pending=saved.pending===true;
 const stages=[...new Set(STAGES.flatMap((_,i)=>odds.pool(i)))];
 const bonus=odds.menu.flatMap((k,i)=>[k,odds.pool('result')[i]]).filter(Boolean);
 const chapters=[['haven','challenger','clear'],['flamenco'],['taiko'],['march'],['nocturne'],['ignition'],['fang'],['throne','dawn']];
 if(cleared)for(const name of chapters.flat())owned.add(name);
 function save(){
  try{localStorage.setItem(key,JSON.stringify({songs:[...owned],balance,pending}))}catch{}
 }
 const has=name=>owned.has(name);
 function next(list){
  const name=list.find(k=>!has(k));
  if(name)owned.add(name)
 }
 function finish(old){
  if(owned.size===old)return [];
  save();
  return [...owned].slice(old)
 }
 function battle(m,player,points,won){
  const old=owned.size,local=odds.pool(m.s.stage);
  next(local.some(name=>!has(name))?local:stages);
  if(points>=10000)next(bonus);
  if(won)owned.add('win.'+victoryId(player.type));
  return finish(old)
 }
 function story(stage,hero){
  const old=owned.size;
  for(const name of chapters[stage-1])owned.add(name);
  next(bonus);next(stages);
  if(stage===8){
   owned.add('win.'+victoryId(hero));
   if(!balance){balance=pending=true;save()}
  }
  return finish(old)
 }
 const extras=bonus.filter(k=>!initial.has(k));
 const raidSongs=['lion','oracle','bell'].flatMap(k=>[k,k+'-fury']).concat('companions');
 function condition(name){
  const stage=STAGES.find((_,i)=>odds.pool(i).includes(name));
  if(initial.has(name))return stage?'「'+stage.name+'」の初期曲':'最初から聴ける曲';
  const chapter=chapters.findIndex(row=>row.includes(name));
  if(raidSongs.includes(name))return 'レイドで聖魔双神を討伐';
  const extra=extras.indexOf(name);
  if(extra>=0){
   const alternate=chapter>=0?'第一部の第'+(chapter+1)+'戦クリアでも解放。':'';
   return alternate+'追加曲リストの'+(extra+1)+'曲目。対戦で1万点以上、または第一部で1勝ごとに未解放の曲を順に獲得'
  }
  if(chapter>=0)return '第一部の第'+(chapter+1)+'戦をクリア';
  if(stage)return '「'+stage.name+'」などの対戦で優先解放。第一部でも1勝ごとに順次解放';
  return '取得済みの楽曲'
 }
 function raid(hero){
  const old=owned.size;
  for(const k of raidSongs)owned.add(k);
  owned.add('win.'+victoryId(hero));
  return finish(old)
 }
 // Ignore a saved mix until the story is clear. Keep a playable fallback
 // if all the old weight was assigned to songs that are now locked.
 function weights(scene){
  const pool=odds.pool(scene);
  const values=balance?odds.weights(scene):pool.map(()=>5);
  const mix=values.map((v,i)=>has(pool[i])?v:0);
  return mix.some(Boolean)?mix:pool.map(k=>has(k)?5:0)
 }
 function announce(){
  if(!pending)return;
  const d=$('songUnlock');
  if(!d?.showModal||d.open)return;
  d.showModal();pending=false;save()
 }
 return {battle,story,raid,has,condition,weights,announce,get pending(){return pending},get balance(){return balance},
  victory:i=>has('win.'+victoryId(i)),get size(){return owned.size}}
}
export const announcement=`<dialog id="songUnlock" aria-labelledby="songUnlockTitle">
 <form method="dialog"><div aria-hidden="true">✦　♫　✦</div>
 <h2 id="songUnlockTitle">「選曲バランス」を解放しました</h2>
 <p>サウンドテストから、メニューや各ステージで解放済みの曲が流れる割合を調整できます。</p>
 <button autofocus>タイトルへ</button></form></dialog>
<style>
#songUnlock{box-sizing:border-box;width:min(92vw,400px);max-height:90dvh;padding:24px 18px;background:radial-gradient(ellipse at top,#493724,#111825 78%);color:#ffdea1;border:1px solid #c59a5e;text-align:center;border-radius:8px}
#songUnlock::backdrop{background:#040610bd}
#songUnlock h2{font-size:clamp(16px,4.6vw,22px);margin:.6em 0}
#songUnlock p{font:14px/1.7 system-ui;color:#eee3cf}
#songUnlock button{min-width:150px;min-height:44px;background:#eed298;color:#151820;border:1px solid #fee3ae}
body .songDrop{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:2px 5px;margin:6px auto 0;padding:5px;box-sizing:border-box;width:100%;max-width:460px;border-block:1px solid #af8953;background:linear-gradient(115deg,#241727,#5e4123,#191525);text-align:center;animation:dropIn .42s ease-out}
body .songDrop output{grid-column:1/-1;color:#ffdd92;font:700 12px/1.3 system-ui;letter-spacing:.08em}
body .songDrop button[type=button]{margin:0;min-height:44px;min-width:44px;width:100%;padding:4px 6px;border:1px solid #e2b77480;background:#0c0e1d99;color:#ffe5ae;font:700 18px system-ui;border-radius:4px}
body :is(#resultStats,#expScore,#expResultText) .songDrop button.songPlay[type=button]{font:bold 14px/1.25 system-ui;letter-spacing:0;background:linear-gradient(110deg,#e9b85d,#fff1bc,#eebb67);color:#281708;overflow-wrap:anywhere;white-space:normal}
body .songDrop button:only-of-type{grid-column:1/-1}
@keyframes dropIn{from{opacity:0;transform:translateY(8px)}}
@media(prefers-reduced-motion:reduce){body .songDrop{animation:none}}
</style>`;
