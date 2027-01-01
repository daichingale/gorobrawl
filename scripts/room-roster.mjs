// Use temporary options for borrowed story forms. Nothing here writes to the
// profile, the local unlock list, or the permanent portrait registry.
function syncRoomPool(ids,raid=false){
 const key=raid?'raid':'ring',old=syncRoomPool[key];
 if((old||[]).join() === (ids||[]).join())return;
 syncRoomPool[key]=ids;
 const targets=raid?['expHero']:['onlineFighter','practiceFighter','botFighter','lobbyAvatar'];
 for(const name of targets){
  const s=$(name);if(!s?.options)continue;
  const before=s.value;
  for(const option of Array.from(s.options))if(option.dataset?.borrowed)option.remove();
  for(const id of ids||[])if(FIGHTERS[id]?.regalia&&!royalRoster.visible(id)){
   const o=document.createElement('option');o.value=String(id);o.dataset.borrowed='1';s.appendChild(o)
  }
  for(const opt of s.options){
   const id=Number(opt.value);
   if(opt.value==='auto'||id<0||!FIGHTERS[id])continue;
   const ok=ids?ids.includes(id):name==='practiceFighter'?unlockedFighter(id):roomAllowed(id);
   opt.disabled=!ok;
   opt.textContent=ok?brawlDisplayName(FIGHTERS[id])+(['expHero','onlineFighter'].includes(name)?' / '+FIGHTERS[id].type:''):'？？？'
  }
  const chosen=Array.from(s.options).find(o=>o.value===before&&!o.disabled);
  s.value=chosen?before:name==='lobbyAvatar'?'auto':'0'
 }
 const dialog=$('arenaOnlinePicker');
 if(dialog.open&&targets.includes(dialog.dataset.target)){
  const target=dialog.dataset.target,seat=dialog.botDraft?.seat;
  closeArenaOnlinePicker();if(ids)openArenaOnlinePicker(target,seat)
 }
 if(!raid){
  if(old&&old.some(id=>!ids?.includes(id))&&$('drawDialog')?.open&&typeof drawMode!=='undefined')drawMode.close();
  if(lobbyAvatarManual!==null&&!roomAllowed(lobbyAvatarManual))lobbyAvatarManual=null;
  syncArenaAvatar(false)
 }
}
function onlineOption(select,id){
 return Array.from(select.options||[]).find(o=>String(o.value)===String(id))
}
export function shareFighters(html){
 function patch(before,after){
  if(!html.includes(before))throw Error('Missing roster hook '+before);
  html=html.replace(before,()=>after)
 }
 patch('function roomAllowed(i){',syncRoomPool.toString()+'\n'+onlineOption.toString()+'\nfunction roomAllowed(i){if(syncRoomPool.ring)return syncRoomPool.ring.includes(i);');
 patch('&&royalRoster.visible(n)?n:null','&&(royalRoster.visible(n)||syncRoomPool.ring?.includes(n)||syncRoomPool.raid?.includes(n))?n:null');
 patch("if(i!==null&&!unlockedFighter(i)){openProfile()", "if(i!==null&&!unlockedFighter(i)&&!syncRoomPool.ring?.includes(i)&&!syncRoomPool.raid?.includes(i)){openProfile()");
 patch("canUse=i=>['onlineFighter','botFighter','lobbyAvatar'].includes(id)?(!HIDDEN_FIGHTERS.some(a=>a.id===i)||!!profileData?.unlocked.includes(i)):unlockedFighter(i)", "canUse=i=>i===-1||(['onlineFighter','botFighter','lobbyAvatar'].includes(id)||id==='practiceFighter'&&syncRoomPool.ring?roomAllowed(i):unlockedFighter(i))");
 patch("if(HIDDEN_FIGHTERS.some(a=>a.id===lobbyAvatarChoice)&&!profileData?.unlocked.includes(lobbyAvatarChoice))","if(!roomAllowed(lobbyAvatarChoice))");
 patch("if(data.type==='start'&&royalRoster.mask)","if(data.type==='profile'||data.type==='start')");
 patch("roomState=msg.room;rememberRoom","roomState=msg.room;syncRoomPool(roomState.roster);rememberRoom");
 html=html.replaceAll("roomState=null;onlineLatest=null;","roomState=null;syncRoomPool(null);onlineLatest=null;");
 patch("function arenaRememberFighter(){if(scene!=='menu'||!window.refreshDuel)syncArenaOnlinePicker();","function arenaRememberFighter(){if(scene!=='menu'||!window.refreshDuel)syncArenaOnlinePicker();if(!unlockedFighter(+$('onlineFighter').value))return;");
 patch('lobbyAvatarManual=id;try{localStorage','lobbyAvatarManual=id;if(unlockedFighter(id))try{localStorage');
 patch('royalRoster.each((f,i)=>{\n  const card=',`const shared=target==='expHero'?syncRoomPool.raid:syncRoomPool.ring;
 if(shared&&!editing)$('arenaOnlinePickerTitle').textContent+='　·　'+shared.length+'体';
 FIGHTERS.forEach((f,i)=>{
  if(!royalRoster.visible(i)&&!shared?.includes(i))return;
  const card=`);
 patch('card.disabled=!!royalRoster.option(select,i)?.disabled;', 'card.disabled=onlineOption(select,i)?.disabled!==false;');
 patch('if(!royalRoster.visible(i)||select.disabled||royalRoster.option(select,i)?.disabled)return;', 'if(select.disabled||onlineOption(select,i)?.disabled!==false)return;');
 patch("let grant='';if(profileData", "let grant='&crowns='+royalRoster.mask;if(profileData");
 patch("grant='&pass='","grant+='&pass='");
 patch("room=m.room;remember(room.code,resumeToken);","room=m.room;syncRoomPool(room.roster,true);remember(room.code,resumeToken);");
 patch("const me=room.members.find(p=>p.id===myId);","const me=room.members.find(p=>p.id===myId);if(me&&room.roster)hero.value=String(me.fighter);");
 html=html.replaceAll('socket=null;room=null;', 'socket=null;room=null;syncRoomPool(null,true);');
 patch("new URLSearchParams({fighter:hero,name:", "new URLSearchParams({crowns:royalRoster.mask,fighter:hero,name:");
 patch("royalRoster.each((f,id)=>{\n   if(ws?!roomAllowed(id):!unlockedFighter(id))return;", "FIGHTERS.forEach((f,id)=>{\n   if(ws?!(room?.roster?.includes(id)??roomAllowed(id)):!unlockedFighter(id))return;");
 patch('room=r;const host=!r.seat,rule=r.rules;',`const refreshGrid=!$('ptGrid').hidden&&room?.roster?.join()!==r.roster?.join();
  room=r;if(r.roster&&r.members[r.seat].type!==hero)pick(r.members[r.seat].type);
  if(refreshGrid&&!r.running)$('ptPick').onclick();
  const host=!r.seat,rule=r.rules;`);
 patch('const s=ws;ws=room=null;s?.close();','const s=ws;ws=room=null;s?.close();if(!unlockedFighter(hero))pick(selected);');
 return html
}
