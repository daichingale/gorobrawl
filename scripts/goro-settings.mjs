const tabs=['登録情報','挑戦者','称号コレクション','オプション'];
const settings=[
 ['サウンド',[['Bgm','対戦BGM',65,0,100],['Victory','勝利BGM',78,0,100],['Se','効果音',100,0,100],['Voice','ボイス',85,0,100],['Music','BGM再生',true]]],
 ['操作',[['Stick','仮想スティック感度',100,70,150],['Opacity','タッチ操作の濃さ',86,30,100]]],
 ['画面・通知',[['Shake','画面の揺れ',true],['Particles','攻撃の火花',true],['Corona','タイトルの背景演出',true],['Notice','称号の獲得通知',true],['Chat','流れるコメント',true]]]
];
const panel=settings.map(([group,items])=>`<section class="profile-block"><h3>${group}</h3>${items.map(([id,label,value,min,max])=>`<label class="pref-row"><span>${label}</span>${typeof value==='number'?`<input type="range" min="${min}" max="${max}" value="${value}" id="pref${id}"><output id="val${id}"></output>`:`<input type="checkbox" role="switch" id="pref${id}">`}</label>`).join('')}</section>`).join('');
const style=`
#profileDialog .profile-head{flex-wrap:wrap;gap:6px;padding:8px 0;margin:0 0 8px}
#profileDialog #profileDialogTitle{font-size:18px}
#profileNav{width:100%;display:grid;grid-template-columns:1fr .8fr 1.8fr 1.1fr;gap:3px}
#profileNav button,#profileDialog .pager button{min-height:38px;font-size:clamp(10px,2.85vw,13px);letter-spacing:0;padding:3px 0;white-space:nowrap}
#profileDialog #profileNav button[aria-pressed=true]{background:#dfc58a;color:#191913;border-color:#ebd499}
#profileDialog .pref-row{display:flex;gap:6px;min-height:44px;align-items:center;margin:0;font-size:13px;color:#eee6d4}
.pref-row span{flex:1}.pref-row output{width:41px;text-align:right;font-variant-numeric:tabular-nums}
#profileDialog .pref-row input{accent-color:#dfc58a;min-width:0;padding:0;margin:0;width:42%;cursor:pointer}
#profileDialog .pref-row input[type=checkbox]{appearance:none;width:41px;height:24px;min-height:0;border-radius:15px;background:#3d464b;position:relative}
#profileDialog .pref-row input[type=checkbox]:before{content:"";position:absolute;left:3px;top:3px;background:#f6f1e6;width:16px;height:16px;border-radius:100%}
#profileDialog .pref-row input:checked{background:#c6a669}
#profileDialog .pref-row input:checked:before{left:20px;background:#161a21}
#profileDialog #titleSearch{width:100%;min-height:42px;padding:8px 10px;margin:8px 0;font-size:16px}
#profileDialog .pager{display:flex;align-items:center;justify-content:space-between;font-size:12px;margin:8px 0}
#profileDialog .pager button{padding:5px 14px}
#profileDialog .achievement-row{grid-template-columns:minmax(0,1fr) auto;align-items:center}
#profileDialog .achievement-row>*{grid-column:1/-1}
#profileDialog .achievement-row b{grid-column:1}
#profileDialog .achievement-row button{grid-column:2;grid-row:1;min-height:34px;padding:4px 10px;font-size:12px}
#profileDialog .achievement-row progress{width:100%}
#profileDialog .pref-note{color:#c5bdac;font-size:12px;line-height:1.6}
#profileDialog select{max-width:100%}
#profileDialog .profile-status:empty{display:none}
#menu #profileLink{font-size:clamp(10px,3vw,12px)}
body.custom-touch :is(#game,#expTouch) :is(.stick,.touch-buttons){opacity:var(--pad-opacity)!important}
@media(max-height:450px){#profileDialog .profile-head{padding:2px 0;gap:2px}#profileDialog #profileClose{min-height:32px;height:32px}}
`;
function setupSettings(defs){
 const key='gorobrawl.settings.1',prefs={},fields=defs.flatMap(d=>d[1]);
 let saved={};try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
 function set(field,v){
  const [id,,def,min,max]=field,el=$('pref'+id);
  if(typeof v!==typeof def)v=def;
  if(typeof def==='number'){
   v=Math.max(min,Math.min(v,max));el.value=v;$('val'+id).textContent=v+'%';
  }else el.checked=v;
  prefs[id]=v;
 }
 function apply(){
  document.body.style.setProperty('--pad-opacity',String(prefs.Opacity/100));
  document.body.classList.toggle('custom-touch',true);
  document.body.dataset.corona=prefs.Corona?'on':'off';
 }
 for(const field of fields){
  const [id,,def]=field,el=$('pref'+id);
  set(field,saved[id]);
  el.oninput=()=>{
   set(field,typeof def==='number'?Number(el.value):el.checked);
   if(id==='Chat'&&danmakuOn!==prefs.Chat)toggleDanmaku();
   if(id==='Music'&&musicEnabled!==prefs.Music)$('bgm').onclick();
   apply();save();
  };
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(prefs));profileStatus('この端末に保存しました')}catch{profileStatus('この端末には保存できません。今回のみ適用します。')}
 }
 $('resetPrefs').onclick=()=>{
  for(const f of fields)set(f,f[2]);
  if(!danmakuOn)toggleDanmaku();if(!musicEnabled)$('bgm').onclick();
  apply();save();profileStatus('オプションを初期値に戻しました');
 };
 apply();
 let active=0,page=0;
 const size=16;
 function select(i){
  active=i;
  for(let j=0;j<4;j++){
   $('prefTab'+j).setAttribute('aria-pressed',String(i===j));$('prefPanel'+j).hidden=i!==j;
  }
  $('profileSheet').scrollTop=0;profileStatus('');
  $('profileKey').hidden=true;$('profileKey').textContent='';
  if(i===3){prefs.Music=$('prefMusic').checked=musicEnabled;prefs.Chat=$('prefChat').checked=danmakuOn}
  if(i===2){page=0;renderProfile()}
  if(i===1)renderProfile();
 }
 function collection(){
  if(active!==2)return;
  const rows=profileData?.achievements||modeTitles.guestCollection();
  const group=$('titleGroup'),state=$('titleState').value,search=$('titleSearch').value.trim().normalize('NFKC').toLowerCase();
  const groups=[...new Set(rows.map(a=>a.group))];
  if(group.dataset.groups!==groups.join('|')){
   group.dataset.groups=groups.join('|');group.textContent='';
   for(const g of ['',...groups]){const o=makeProfileNode('option',g||'全ジャンル');o.value=g;group.appendChild(o)}
  }
  const hits=rows.filter(a=>(!group.value||a.group===group.value)&&(!state||a.unlocked===(state==='earned'))&&
   (!search||[a.title,a.desc,a.group].join(' ').normalize('NFKC').toLowerCase().includes(search)));
  const pages=Math.max(1,Math.ceil(hits.length/size));page=Math.max(0,Math.min(page,pages-1));
  $('titleTotal').textContent=profileData?'獲得 '+rows.filter(a=>a.unlocked).length+' / '+rows.length:'ゲスト · この端末で獲得した称号';
  $('titlePosition').textContent=hits.length+'件　'+(page+1)+' / '+pages;
  $('titlesPrev').disabled=!page;$('titlesNext').disabled=page+1>=pages;
  $('titleState').hidden=!profileData;$('titleEquip').hidden=!profileData;
  const list=$('profileAchievements');list.textContent='';
  for(const a of hits.slice(page*size,page*size+size)){
   const card=makeProfileNode('article',null,'achievement-row'+(a.unlocked?' earned':''));
   card.appendChild(makeProfileNode('b',(a.unlocked?'✓ ':'')+a.title));
   if(profileData&&a.unlocked){
    const equipped=a.id===profileData.title,b=makeProfileNode('button',equipped?'装備中':'装備');
    b.disabled=equipped;b.onclick=()=>{$('profileTitleSelect').value=a.id;$('profileSaveTitle').onclick()};
    card.appendChild(b);
   }
   card.appendChild(makeProfileNode('small',a.desc+(profileData&&a.target>1?' · '+Math.min(a.progress,a.target)+'/'+a.target:'')));
   if(a.lore)card.appendChild(makeProfileNode('p',a.lore,'achievement-lore'));
   if(profileData&&!a.unlocked&&a.target>1){
    const meter=makeProfileNode('progress');meter.max=a.target;meter.value=a.progress;meter.setAttribute('aria-label',a.desc);card.appendChild(meter)
   }
   list.appendChild(card);
  }
  if(!hits.length)list.textContent=rows.length?'該当する称号はありません。':'CPU戦・ストーリー・レイドで称号を獲得できます。';
 }
 for(let i=0;i<4;i++)$('prefTab'+i).onclick=()=>select(i);
 $('titleGroup').onchange=$('titleState').onchange=$('titleSearch').oninput=()=>{page=0;collection()};
 $('titlesPrev').onclick=()=>{page--;collection()};$('titlesNext').onclick=()=>{page++;collection()};
 return {prefs,select,collection,get current(){return active}};
}
export function goroSettings(html,arena=false){
 function patch(a,b){
  if(!html.includes(a))throw Error('Missing settings marker '+a);
  html=html.replace(a,()=>b);
 }
 function cut(a,b,replacement=''){
  const from=html.indexOf(a),to=html.indexOf(b,from+a.length);
  if(from<0||to<0)throw Error('Missing profile section '+a);
  const part=html.slice(from,to);
  html=html.slice(0,from)+replacement+html.slice(to);
  return part;
 }
 patch('</style>',style.trim()+'</style>');
 patch('<div class="profile-sheet">','<div class="profile-sheet" id="profileSheet">');
 patch('プレイヤープロフィール','プロフィール・設定');
 patch('プロフィールを閉じる','プロフィール・設定を閉じる');
 patch('<button id="profileClose" type="button" class="profile-close" aria-label="プロフィール・設定を閉じる">×</button>',`<button id="profileClose" type="button" class="profile-close" aria-label="プロフィール・設定を閉じる">×</button>
 <nav id="profileNav" aria-label="プロフィール・設定">${tabs.map((t,i)=>'<button id="prefTab'+i+'" aria-controls="prefPanel'+i+'">'+t+'</button>').join('')}</nav>`);
 patch('<div id="profileGuest">','<div id="prefPanel0"><div id="profileGuest">');
 cut('<section id="profileGuestProgress"','</section></div>');
 patch('</section></div>\n    <div id="profileMember"','</div>\n    <div id="profileMember"');
 const equip=cut('<label for="profileTitleSelect">','</section>');
 cut('<section class="profile-block">\n        </section>\n      <section class="profile-block">\n        <h3>'+(arena?'ファイター':'挑戦・隠しファイター'),'<section class="profile-block profile-key-block">');
 patch('    </div>\n  </div>\n</section>\n\n<script>',`    </div></div>
 <div id="prefPanel1" hidden>
 <section class="profile-block"><h3>挑戦・隠しファイター</h3>
 <div id="profileGuestProgress"><p class="pref-note">ゲストの進行はこの端末に保存されます。</p><div id="guestChallenges" class="profile-list"></div></div>
 <div id="profileChallenges" class="profile-list"></div></section></div>
 <div id="prefPanel2" hidden><section class="profile-block" id="titleEquip">${equip}</section>
 <section class="profile-block"><h3 id="titleTotal"></h3>
 <input type="search" id="titleSearch" placeholder="称号名・獲得条件を検索" aria-label="称号名・獲得条件を検索">
 <div class="title-filters"><select id="titleGroup" aria-label="ジャンル"></select>
 <select id="titleState" aria-label="獲得状況"><option value="">すべて</option><option value="earned">獲得済み</option><option value="locked">未獲得</option></select></div>
 <div class="pager"><button id="titlesPrev">‹　前へ</button><span id="titlePosition" aria-live="polite"></span><button id="titlesNext">次へ　›</button></div>
 <div id="profileAchievements" class="profile-list"></div></section></div>
 <div id="prefPanel3" hidden><p class="pref-note">変更はこの端末に自動保存されます。</p>${panel}<button id="resetPrefs">オプションを初期値に戻す</button></div>
 </div></section>

<script>`);
 html=html.replaceAll("guest?'ログイン / プロフィール':'プロフィール'","'プロフィール・設定'").replaceAll(">プロフィール</",">プロフィール・設定</");
 if(!arena)patch("ready.length?'挑戦可能 · '+ready.length+'体':'プロフィール・設定'","'プロフィール・設定'+(ready.length?'（挑戦可 '+ready.length+'）':'')");
 patch("name+'のプロフィール'","name+'のプロフィール・設定'");
 patch("$('lobbyProfileButton').textContent='プロフィール';","$('lobbyProfileButton').textContent='プロフィール・設定';");
 patch('id="stOpen" type="button">オプション','id="stOpen" type="button" aria-label="エクストラ・サウンドテスト">エクストラ');
 patch('OPTIONS　/　MUSIC','EXTRA　/　MUSIC');
 patch('const PROFILE_KEY=',`const gameUI=(${setupSettings.toString()})(${JSON.stringify(settings)});
const PROFILE_KEY=`);
 patch("$('profileDialog').hidden=false;renderProfile();","$('profileDialog').hidden=false;gameUI.select(0);renderProfile();");
 patch("if(!profileData)modeTitles.renderGuest();","$('profileChallenges').hidden=!profileData;");
 patch('for(let a of HIDDEN_FIGHTERS){let card=',"if(gameUI.current===1)for(let a of HIDDEN_FIGHTERS){let card=");
 patch('if(!profileData)return;\n let p=profileData,unlocked=',"if(!profileData){gameUI.collection();return}\n let p=profileData,unlocked=");
 patch("let sel=$('profileTitleSelect');","if(gameUI.current!==2)return;let sel=$('profileTitleSelect');");
 cut(arena?"const list=$('profileAchievements');list.textContent='';let group='';":"const groups=$('titleGroup'),state=$('titleState');","function openProfile(){","gameUI.collection();\n}\n");

 patch('if(muted||!sound)return;let o=',"if(muted||!sound||!gameUI.prefs.Se)return;vol*=gameUI.prefs.Se/100;let o=");
 patch('audio.volume=.78','audio.volume=gameUI.prefs.Victory/100');
 patch('gain.gain.value=.78','gain.gain.value=gameUI.prefs.Victory/100');
 patch('a.volume=.65','a.volume=gameUI.prefs.Bgm/100');
 patch("if(!musicEnabled||muted||document.hidden||scene", "if(battleMusic)battleMusic.volume=gameUI.prefs.Bgm/100;if(!musicEnabled||muted||!gameUI.prefs.Bgm||document.hidden||scene");
 patch('if(!preview&&(muted||!musicEnabled))','if(!gameUI.prefs.Victory||!preview&&(muted||!musicEnabled))');
 patch('!steady&&m.shake>1','!steady&&gameUI.prefs.Shake&&m.shake>1');
 patch('for(let p of m.particles){c.globalAlpha','if(gameUI.prefs.Particles)for(let p of m.particles){c.globalAlpha');
 patch('for(const z of m.particles)orb','if(gameUI.prefs.Particles)for(const z of m.particles)orb');
 patch('if(!earned.length)return;const a=earned[0];','if(!gameUI.prefs.Notice||!earned.length)return;const a=earned[0];');
 html=html.replaceAll('n=Math.max(R,Math.hypot(x,y))','n=Math.max(R*100/gameUI.prefs.Stick,Math.hypot(x,y))');
 patch('touch.x=Math.max(-1,Math.min(1,x));touch.y=Math.max(-1,Math.min(1,y));','touch.x=clamp(x*gameUI.prefs.Stick/100,-1,1);touch.y=clamp(y*gameUI.prefs.Stick/100,-1,1);');
 patch('visible=!title.hidden','visible=document.body.dataset.corona!=="off"&&!title.hidden');
 patch('new ResizeObserver(sync).observe(scene);',"new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-corona']});new ResizeObserver(sync).observe(scene);");
 return html;
}
