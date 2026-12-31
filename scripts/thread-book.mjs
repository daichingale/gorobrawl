// Mounted inside setupExpedition. Use the same slot permissions, art and win
// records as the story picker. Reading a page never writes to a save.
export function mountBook(groups,hero,K,memories){
 const get=id=>document.getElementById(id);
 const dialog=get('threadBook'),page=get('threadPage'),open=get('threadOpen');
 const can=id=>unlockedFighter(id)&&Array.from(hero.options||[]).some(o=>+o.value===id&&!o.disabled);
 const label=id=>brawlDisplayName(FIGHTERS[id]);
 const won=id=>royalRoster.cleared(id);
 const complete=group=>group.pair.every(({id})=>can(id)&&won(id));
 const find=id=>groups.findIndex(group=>group.pair.some(p=>p.id===id));
 const number=i=>String(i+1).padStart(2,'0');
 let current=0;
 function update(){
  const tally=groups.filter(complete).length+' / '+groups.length;
  get('threadCount').textContent=groups.every(complete)?'終章解放　◆':'結びの章　'+tally;
  get('threadProgress').textContent=tally+' 組'
 }
 function section(view){
  for(const key of ['read','index','world'])get('thread'+key).setAttribute('aria-pressed',String(view===key));
  page.replaceChildren();page.scrollTop=0
 }
 function add(parent,tag,text,cls){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text)el.textContent=text;
  parent.appendChild(el);return el
 }
 function button(parent,text,click){
  const b=add(parent,'button',text);b.type='button';b.onclick=click;return b
 }
 function card(row,entry,side){
  const id=entry.id,box=add(row,'article');
  if(!can(id)){
   box.className='sealed';
   add(box,'small','封じられた記憶');add(box,'h3','？？？');
   add(box,'p','この人物が参戦すると手記を読めます。');return
  }
  const {place,region}=nightWorld.journeys[id];
  const art=add(box,'div',null,'threadArt');
  art.style.backgroundImage='linear-gradient(90deg,#070c17e8,#070c1750),url("'+region.art+'")';
  art.style.backgroundSize='cover,'+region.scale+' auto';art.style.backgroundPosition='center,'+region.position;
  const cv=add(art,'canvas');cv.width=142;cv.height=130;cv.setAttribute('aria-hidden','true');
  lobbyAvatarPaint(cv,id,side?-1:1,true);
  const caption=add(art,'div');
  add(caption,'small',place);add(caption,'h3',label(id));
  const body=add(box,'div',null,'threadText');
  add(body,'p',entry.first+entry.second);
  if(won(id)){
   const detail=add(body,'details');
   add(detail,'summary','踏破済み　·　旅の記録');
   const lore=arenaLore[K.names[id]];
   add(detail,'small','宿敵　／　'+K.foes[id][1]);add(detail,'p',lore[4]);
   add(detail,'small','決戦　／　'+K.lastEnemy(id).name);add(detail,'p',lore[5]);
   add(detail,'p',memories[id][2],'echo')
  }
  const active=id===+hero.value;
  const choose=button(body,active?'選択中':'この視点で巡礼する　›',()=>{
   if(!can(id)||hero.disabled||scene!=='expedition-menu')return;
   hero.value=String(id);hero.onchange();dialog.close();get('expStoryStart').focus()
  });
  choose.disabled=active
 }
 function read(index){
  current=(index+groups.length)%groups.length;
  section('read');
  const group=groups[current],visible=group.pair.some(p=>can(p.id));
  const title=add(page,'div',null,'threadTitle');
  button(title,'‹',()=>read(current-1)).setAttribute('aria-label','前の手記');
  const heading=add(title,'div');
  add(heading,'small','手記　'+number(current)+'　／　'+groups.length);
  add(heading,'h2',visible?group.title:'封じられた記憶');
  if(complete(group))button(heading,'◆ 結びの章へ ↓',()=>final.scrollIntoView({block:'nearest'}));
  button(title,'›',()=>read(current+1)).setAttribute('aria-label','次の手記');
  const row=add(page,'div',null,'threadPair');
  group.pair.forEach((entry,i)=>card(row,entry,i));
  const unlocked=complete(group);
  const final=add(page,'div',null,unlocked?'threadEnd lit':'threadEnd');
  add(final,'small','結びの章　◆　'+group.pair.filter(p=>can(p.id)&&won(p.id)).length+' / 2');
  add(final,'p',unlocked?group.coda:'両方の視点で全8戦をクリアすると、二つの記憶がつながります。難易度は自由です。')
 }
 function index(){
  section('index');
  const all=groups.every(complete);
  const last=add(page,'details',null,'threadEnd'+(all?' lit':''));
  add(last,'summary',all?'終章　／　はじめての日暮れ':'終章　／　全'+groups.length+'組の「結びの章」で解放');
  if(all){
   add(last,'p','その日、いちばん早く窓を閉めたのは、朝の色を尋ねた子だった。西の空が赤く染まり、石畳に長い影が伸びていた。');
   add(last,'p','「また、夜になるの？」');
   add(last,'p','門の向こうで鍋が三度鳴った。窓を開けると、帰ってくる人の列が見えた。明日のパンをこねる音がする。');
   add(last,'p','子供は生まれて初めて、明日の服を枕元に置いて眠った。')
  }else add(last,'p','すべての手記が結ばれると、朝を迎えた王都の続きを読めます。');
  const list=add(page,'div',null,'threadList');
  groups.forEach((g,i)=>{
   const b=button(list,'',()=>read(i)),seen=g.pair.some(p=>can(p.id));
   add(b,'small',number(i)+'　'+(complete(g)?'◆ 結びの章':g.pair.map(p=>can(p.id)?label(p.id):'？？？').join(' × ')));
   add(b,'b',seen?g.title:'封じられた記憶')
  })
 }
 function world(){
  section('world');
  const timeline=add(page,'div',null,'threadWorld');
  const lines=[
   ['星が落ちる日','王都に星が落ちる。その瞬間、永夜王エルディアスと天縫の女神アウレリアが契約を交わした。六枚の翼が太陽を覆い、星が地に触れるまでの一瞬が引き延ばされた。'],
   ['朝の来ない国','空は止まっても、人は歳を重ねる。門が閉ざされ、村から火が奪われ、聖堂から歌が消えた。人々はそれぞれの場所で、夜を越す術を探した。'],
   ['赤い糸の中','糸に織られるのは、過ぎた日の記憶と、まだ訪れていない明日。砕ける前の月と、いつか生まれるかもしれない街が隣り合う。二つの手記を結ぶと、糸の中にもう一つの光景が浮かぶ。'],
   ['巡礼の八戦','最初の三戦では、糸に映る影が姿を変える。第四戦の門衛騎士オルドを越え、仲間の影と二度共闘した先で、第七戦の宿敵が待つ。最後の扉の向こうは、誰の目で夜を見るかで変わる。'],
   ['王と女神の分かれ道','王と女神には、それぞれ三つの姿から始まる物語がある。一つの旅で取り戻した朝は、その旅人の結末。別の旅人の物語は、同じ夜を別の場所から辿る。'],
   ['第七鐘の王骸','仲間とレイドで戦う王骸は、第七の鐘に宿った王の残像。巡礼の決戦とは別に、赤い糸から現れる。']
  ];
  for(const [i,[title,text]] of lines.entries()){
   add(timeline,'h3',number(i)+'　'+title);add(timeline,'p',text)
  }
  for(const [i,stage] of STAGES.entries()){
   if(!['ネオン環状線','湾岸スカイライン'].includes(stage.name))continue;
   const region=nightWorld.regions[i],panel=add(timeline,'div',null,'threadCity');
   panel.style.backgroundImage='linear-gradient(90deg,#080e19f7,#080e1980),url("'+region.art+'")';
   panel.style.backgroundPosition='center,'+region.position;
   add(panel,'small',region.label);add(panel,'h3',stage.name);add(panel,'p',region.text)
  }
 }
 get('threadread').onclick=()=>read(current);
 get('threadindex').onclick=index;get('threadworld').onclick=world;
 get('threadClose').onclick=()=>dialog.close();
 open.onclick=()=>{update();read(find(+hero.value));dialog.showModal()};
 return {
  update,
  passage(id,index){
   const group=groups[find(id)],entry=group.pair.find(p=>p.id===id);
   if(index===1)return entry.first;
   if(index===3)return entry.second;
   return ''
  },
  finish(id){
   const group=groups[find(id)];
   if(groups.every(complete))return '手記の目次に終章「はじめての日暮れ」が開いた。';
   return complete(group)?'結びの章「'+group.title+'」を読むには、選択画面の「赤い糸の手記」へ。':'「赤い糸の手記」に旅の記録が刻まれた。'
  }
 }
}

export const bookButton='<button type="button" id="threadOpen" aria-haspopup="dialog"><span>赤い糸の手記</span><small id="threadCount"></small> ›</button>';
export const bookDialog=`<dialog id="threadBook" aria-label="赤い糸の手記">
 <div class="threadBar"><strong>赤い糸の手記</strong><small id="threadProgress"></small><button type="button" id="threadClose" aria-label="手記を閉じる">×</button></div>
 <div class="threadTabs"><button type="button" id="threadread">二つの視点</button><button type="button" id="threadindex">目次</button><button type="button" id="threadworld">永夜の由来</button></div>
 <div id="threadPage" tabindex="0" aria-live="polite"></div>
</dialog>`;
export const bookStyle=`
#expedition #expSetup #threadOpen{display:flex;align-items:center;gap:10px;border:1px solid #8b5755;background:linear-gradient(110deg,#412329,#151823);color:#ffe3b7;padding:8px 14px;min-height:44px;font-size:15px}
#threadCount{margin-left:auto;font:12px system-ui;letter-spacing:0}
#threadBook{width:min(840px,96vw);height:min(760px,94dvh);max-width:96vw;max-height:94dvh;margin:auto;padding:0;border:1px solid #a48557;color:#ede8dc;background:radial-gradient(ellipse at top,#39232d88,transparent 62%),#0c121e;box-shadow:0 24px 70px #000b;font:15px/1.8 var(--serif,serif);overflow:hidden;text-align:left}
#threadBook[open]{display:flex;flex-direction:column}
#threadBook::backdrop{background:#01040be3}
#threadBook button{background:#141c29;color:#efdcba;min-height:42px;font:600 14px/1.4 var(--serif,serif);padding:8px 12px;border:1px solid #685845;border-radius:4px;letter-spacing:.04em;cursor:pointer}
#threadBook button:disabled{opacity:.65;cursor:default}
#threadBook button:hover:enabled,#threadBook button[aria-pressed=true]{color:#ffe5a8;background:#40232c;border-color:#cc9070}
#threadBook small{font:12px/1.6 system-ui;color:#dab782;letter-spacing:.06em}
#threadBook .threadBar,#threadBook .threadTabs,#threadBook .threadTitle{display:flex;align-items:center;gap:8px;padding:8px 16px}
#threadBook .threadBar strong{font-size:18px;letter-spacing:.12em}
#threadBook #threadClose{margin-left:auto;font:24px/1 system-ui;padding:6px 12px}
#threadBook .threadTabs{padding-top:0}
#threadBook .threadTabs button{flex:1}
#threadPage{overflow:auto;overscroll-behavior:contain;padding:0 18px 20px;scrollbar-color:#84674b #111623}
#threadBook .threadTitle{text-align:center;justify-content:space-between;padding:6px 0 14px}
#threadBook .threadTitle button{width:44px;font:24px/1 Georgia}
#threadBook h2,#threadBook h3{font:600 clamp(19px,4vw,25px)/1.5 var(--serif,serif);margin:0;color:#ffebc5;letter-spacing:.05em}
#threadBook p{margin:0;font:15px/1.9 var(--serif,serif);color:#eee7da;letter-spacing:.02em}
#threadBook .threadPair,#threadBook .threadList{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
#threadBook article,#threadBook .threadEnd{display:flex;flex-direction:column;background:#111927;border:1px solid #5c5044;border-radius:5px;overflow:hidden}
#threadBook .threadArt{display:flex;align-items:center;min-height:98px;gap:8px}
#threadBook canvas{width:30%;height:98px;object-fit:contain}
#threadBook .threadText{display:flex;flex-direction:column;gap:14px;padding:16px;flex:1}
#threadBook .threadText button{width:100%;margin-top:auto}
#threadBook summary{color:#f6ce87;cursor:pointer;padding:6px 0}
#threadBook details p{font-size:14px;margin:4px 0 10px}
#threadBook .echo{color:#f3dcae}
#threadBook .sealed{padding:24px;justify-content:center;align-items:center;text-align:center;background:repeating-linear-gradient(135deg,#181924,#181924 1px,#101420 1px,#101420 10px)}
#threadBook .sealed p,#threadBook .threadEnd:not(.lit) p{font:13px/1.8 system-ui;color:#bec1ca}
#threadBook .threadEnd{margin-top:16px;padding:16px 20px;gap:6px;border-top:2px solid #aa4a4b;background:linear-gradient(110deg,#2f1b24,#171922)}
#threadBook .threadTitle div button{font:12px/1.4 system-ui;min-height:30px;width:auto;padding:5px 10px;color:#f4c095}
#threadBook .threadList{gap:8px;margin-top:12px}
#threadBook details.threadEnd{display:block;margin-top:4px}
#threadBook details.threadEnd p{margin:10px 0}
#threadBook .threadList button{text-align:left;padding:12px}
#threadBook .threadList b{display:block;margin-top:4px;font-size:16px}
#threadBook .threadWorld{max-width:640px;margin:auto}
#threadBook .threadWorld h3{margin:18px 0 6px;color:#e9c386;font-size:18px}
#threadBook .threadCity{background-size:cover,100% auto;margin-top:18px;padding:16px;text-shadow:0 1px 4px #000}
#threadBook .threadCity h3{margin-top:0}
#expScore .threadNote{margin:8px auto;color:#efd4ae;font:14px/1.5 system-ui}
@media(max-width:620px){
 #threadBook .threadPair,#threadBook .threadList{grid-template-columns:minmax(0,1fr)}
 #threadPage{padding-inline:10px}
 #threadBook .threadTabs{padding-inline:10px;gap:4px}
 #threadBook .threadTabs button{padding-inline:2px;font-size:13px}
 #threadBook .threadText{padding:12px}
 #threadBook .threadCity{background-size:cover,auto 200%}
}
@media(max-height:500px){
 #threadBook .threadBar{padding:2px 12px}
 #threadBook .threadTabs{padding:0 12px 4px}
 #threadBook .threadTitle{padding:0 0 4px}
 #threadBook .threadTitle h2{font-size:18px}
 #threadBook .threadArt,#threadBook canvas{min-height:64px;height:64px}
 #threadBook .threadText{padding:10px;gap:8px}
 #threadBook .threadText p{font-size:14px;line-height:1.65}
}
`;
