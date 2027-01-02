import {battleScore,addPoints,collectTrials} from '../src/journey.mjs';
import {atelier} from './atelier.mjs';

function journeyCondition(a){
 if(FIGHTERS[a.id]?.coast)return '出現条件　'+a.condition+'　／　挑戦者に勝利で解放';
 const i=HIDDEN_FIGHTERS.findIndex(ch=>ch.id===a.id);
 // Story rewards have separate rules and aren't part of the seal list.
 const left=HIDDEN_FIGHTERS[i-1]?.id??a.id-1,right=HIDDEN_FIGHTERS[i+1]?.id;
 return unlockedFighter(left)||(right!=null&&unlockedFighter(right))?'ヒント　'+a.hint:'隣の紋章を解放するとヒントが現れます'
}
// Device-local cosmetic progress. Use the same profile boundary as point receipts.
// Read only on results and details, never in the input or render loop.
function fighterMastery(type,gain=0){
 if(!Number.isInteger(type)||!FIGHTERS[type])return '';
 const key=GUEST_KEY+'.mastery.1.'+(profileKey?.slice(0,16)||'guest')+'.'+type;
 const levels=[0,3,10,25,50,100],titles=['見習い','門弟','熟練者','達人','剣聖','伝説'];
 try{
  const raw=Number(localStorage.getItem(key));
  const old=Number.isSafeInteger(raw)&&raw>=0?Math.min(100,raw):0;
  const value=Math.min(100,old+gain);
  const rank=levels.filter(n=>n<=value).length-1;
  if(value!==old)localStorage.setItem(key,String(value));
  const up=old<levels[rank],next=levels[rank+1];
  if(gain&&old===100)return '';
  return (up?'昇格！ ':'')+'熟練 '+titles[rank]+'　'+'◆'.repeat(rank)+'◇'.repeat(5-rank)+
   (next?'　'+value+' / '+next:'　皆伝')+(gain?'　+'+(value-old):'　完走＋1・勝利でさらに＋1（この端末）');
 }catch{return ''}
}

function resultRewards(shared){
 const seen=new WeakSet(),fmt=n=>n.toLocaleString('ja-JP');
 const gates=HIDDEN_FIGHTERS;
 const sum=s=>(s.battlePoints||0)+(s.storyPoints||0);
 const pending=new Map();
 let sending=false;
 function queue(key){
  if(!pending.has(key)){
   let data=[];
   try{const a=JSON.parse(localStorage.getItem(GUEST_KEY+'.points.'+key.slice(0,16)));if(Array.isArray(a))data=a}catch{}
   pending.set(key,data)
  }
  return pending.get(key)
 }
 function save(key){
  try{const name=GUEST_KEY+'.points.'+key.slice(0,16),q=queue(key);
   if(q.length)localStorage.setItem(name,JSON.stringify(q));else localStorage.removeItem(name)
  }catch{}
 }
 async function sync(){
  if(!shared||!profileKey||!profileData||sending)return;
  const key=profileKey,q=queue(key);
  sending=true;
  try{
   while(q.length&&key===profileKey){
    await profileQueue('points',q[0]);q.shift();save(key)
   }
  }catch{profileStatus('ポイントは接続回復後に再送します')}
  finally{sending=false;if(profileKey!==key)sync()}
 }
 if(shared)window.addEventListener('online',sync);
 function apply(s,{kind,counters,points}){
  addPoints(s,kind,points);
  collectTrials(s,gates,kind,counters,points)
 }
 function award(m,kind,n,counters){
  if(!shared||!Number.isSafeInteger(n)||n<0)return '';
  if(n&&seen.has(m))return '';
  if(n)seen.add(m);
  const stats=challengeStats(),after={...stats,trials:{...stats.trials}};
  const q=profileData&&profileKey?queue(profileKey):null;
  if(q)for(const x of q)apply(after,x);
  const before={...after.trials},payload={kind,points:n,counters};
  apply(after,payload);
  const count=gates.filter(a=>!unlockedFighter(a.id)&&!before[a.id]&&after.trials[a.id]).length;
  if(!n&&!count)return '';
  if(q){
   const event=randomEvent();
   if(!event)return '記録の保存に失敗しました';
   q.push({...payload,event});save(profileKey);sync()
  }else{
   apply(guestProgress,payload);storeGuest();renderHomeProgress()
  }
  return (n?'累計 '+fmt(sum(after))+' pt':'')+(count?'　新たに'+count+'人に挑戦可能':'')
 }
 const last=new WeakMap();
 function practice(m){
  if(!shared||!m||mode==='online'||(!m.course&&mode!=='training'))return;
  const c=m.course,s=m.players[0].stats;
  // Check thresholds only when the relevant counters change. A course
  // internally uses training physics but must never grant training awards.
  const prev=last.get(m);
  if(c?prev===c.next:prev&&prev.hits===s.hits&&prev.combo===s.maxCombo&&prev.heavy===s.heavyUsed&&prev.ko===s.ko&&prev.damage===s.damage)return;
  const data=c?{[c.targets?'targets':'flags']:c.next-1,['course'+c.index]:+c.finished}:
   {hits:s.hits,combo:s.maxCombo,heavy:s.heavyUsed,ko:s.ko,damage:s.damage};
  last.set(m,c?c.next:data);
  const message=award(m,c?'course':'training',0,data);
  if(message)notify(m,message.trim())
 }
 function counters(m,p){
  const s=p.stats||{},win=m.winner===(m.rule==='team'?p.team:p.i);
  return {win,ko:s.ko,damage:s.damage,combo:s.maxCombo,parries:s.parries,blocks:s.blocks,hits:s.hits,
   clean:p.lives===(m.hunt&&m.hunt.beast===p.i?3:m.s.stocks)&&!m.squad&&!m.draft&&(!m.rule||['stock','team'].includes(m.rule)),
   clutch:p.lives===1&&p.damage>=100,rule:m.rule,bonus:m.rule==='throne'?p.score/60:p.score}
 }
 function battle(m){
  const box=$('resultStats');
  if(!m?.over||m.course||roomPractice||['practice','training','athletic'].includes(mode)||['practice','training','athletic'].includes(m.s.mode))return;
  const me=mode==='online'?onlineSeat:mode==='party'?m.seat:0;
  const scored=m.players.map(p=>{const data=counters(m,p);return {...battleScore(data),data}});
  const mine=scored[me];
  let caption='',music,mastery='';
  if(mine&&!m.players[me].bot){
   // A ring may resend its final snapshot after reconnecting. The durable
   // match ID is independent of the local object identity.
   let duplicate=false;
   if(mode==='online'&&onlineMatchId){
    try{
     const key=GUEST_KEY+'.pointMatches.'+(profileKey?.slice(0,16)||'guest');
     const ids=JSON.parse(localStorage.getItem(key)||'[]');
     duplicate=ids.includes(onlineMatchId);
     if(!duplicate)localStorage.setItem(key,JSON.stringify([...ids.slice(-63),onlineMatchId]))
    }catch{}
   }
   if(!duplicate&&!seen.has(m)){
    const balance=typeof atelier!=='undefined'?atelier.credit(mine.points,shared):'';
    caption=award(m,'battle',mine.points,mine.data)+balance;
    seen.add(m);
    mastery=fighterMastery(m.players[me].type,mine.data.win?2:1);
    music=musicOdds.collection?.battle(m,m.players[me],mine.points,mine.data.win);
   }
  }
  const node=document.createElement('details');node.className='pointBoard';
  const active=mine?me:0;
  // All strings below are fixed labels or numeric statistics. Player names
  // stay in the main result table, where they are rendered as text.
  node.innerHTML='<summary><span>獲得ポイント</span><b>P'+(active+1)+'　+'+fmt(scored[active].points)+' pt</b><em>内訳</em></summary>'+
   (caption?'<div class="pointProgress">'+caption+'</div>':'')+
   '<div class="pointGrid">'+scored.map(({rows,points},i)=>
    '<section><strong>P'+(i+1)+'　'+fmt(points)+' pt</strong>'+rows.map(([label,v])=>
     '<div><span>'+label+'</span><b>+'+fmt(v)+'</b></div>').join('')+'</section>').join('')+'</div>';
  const text=document.createElement('div');text.className='pointSummary';
  const perks=scored[active].rows.filter(([key])=>!key.startsWith('与ダメージ')&&key!=='完走').slice(-3);
  text.textContent=perks.map(([key,v])=>key+' +'+fmt(v)).join('　');
  if(!perks.length)text.textContent='完走 +2,000';
  const header=node.querySelector?.('summary');
  if(header?.appendChild){
   header.appendChild(text);
   if(caption)header.appendChild(node.querySelector('.pointProgress'));
   if(mastery){
    const mark=document.createElement('div');mark.className='heroMastery';mark.textContent=mastery;
    header.appendChild(mark)
   }
  }
  box.hidden=false;box.appendChild(node);musicOdds.collection?.present?.(box,music)
 }
 function story(s,points,stage){
  if(s.kind!=='story'||s.status!=='won')return;
  if(seen.has(s))return;
  const caption=award(s,'story',points,{stage});
  const songs=musicOdds.collection?.story(stage,s.players[0].fighter);
  if(!caption)return;
  const n=document.createElement('div');n.className='journeyStory';n.textContent=caption;
  $('expScore').querySelector('footer')?.after?.(n);musicOdds.collection?.present?.(n,songs)
 }
 return {sync,battle,story,practice}
}

export function journey(html,edition){
 const shared=edition!=='arena';
 function patch(before,after){
  if(!html.includes(before))throw Error('Journey marker '+before);
  html=html.replace(before,()=>after)
 }
 const client=[battleScore,addPoints,collectTrials,journeyCondition,fighterMastery,resultRewards].join('\n');
 patch('function readyChallenges(){',client+'\nconst rewards=resultRewards('+shared+');\nfunction readyChallenges(){');
 if(edition!=='offline'){
  patch('<div id="fighterDetail"', '<div class="heroMastery" id="heroRank"></div><div id="fighterDetail"');
  patch("fighterLabel($('arenaFighterTitle'),brawlDisplayName(f));","fighterLabel($('arenaFighterTitle'),brawlDisplayName(f));$('heroRank').textContent=fighterMastery(i);")
 }
 if(shared){
  const load=edition==='ness'?'ko:num(g.ko),':'ko:Math.max(0,g.ko),';
  patch(html.match(/function challengeConditionText.*\n/)[0],'function challengeConditionText(a){return journeyCondition(a)}\n');
  patch("done?'プレイ可能':challengeConditionText(a)","done?'解放条件　'+a.condition+' ＋ 挑戦者に勝利':challengeConditionText(a)");
  patch('function trackLocalProgress(){','function trackLocalProgress(){rewards.practice(match);');
  const guide='<p class="profile-intro">前後どちらかのファイターを解放するとヒントが現れます。条件は1回のプレイで達成し、挑戦者に勝つと解放されます。</p>';
  if(edition==='ness'||edition==='offline'){
   patch('コメント・いいね送信の進行もログイン後に記録されます。','');
   for(const id of ['profileChallenges','guestChallenges'])patch('<div id="'+id+'"',guide+'<div id="'+id+'"')
  }else patch('<h3>挑戦・隠しファイター</h3>','<h3>挑戦・隠しファイター</h3>'+guide);
  patch(load,load+"trials:{...g.trials},battlePoints:Math.max(0,Math.floor(g.battlePoints)||0),storyPoints:Math.max(0,Math.floor(g.storyPoints)||0),bestBattle:Math.max(0,Math.floor(g.bestBattle)||0),");
  if(edition!=='ness')patch('stats:{totalKo:guestProgress.ko,athletic:', 'stats:{...guestProgress,totalKo:guestProgress.ko,athletic:');
  patch('profileData=data;','profileData=data;rewards.sync();');
  patch('function renderProfile(){', 'function renderProfile(){rewards.sync();');
  patch("n('expResult').dataset.route='yes';","rewards.story(s,r.points,chapter+1);n('expResult').dataset.route='yes';");
 }
 if(edition==='offline'){
  patch("$('pause').textContent=result?", "if(result)rewards.battle(match);$('pause').textContent=result?")
 }else{
  const marker=edition==='ness'?'else duelScore(match)}':"if(result)drawMode.finalBoard();";
  patch(marker,marker+'if(result)rewards.battle(match);');
  patch("stopBattleMusic(true);playResultMusic();\n   $('overlayTitle').textContent=m.reason;", `stopBattleMusic(true);playResultMusic();
   $('overlay').dataset.result='true';$('resultStats').textContent='';rewards.battle(m);
   $('overlayTitle').textContent=m.reason;`);
 }
 patch('</head>',`<style>
 .heroMastery{flex:0 0 100%;font:600 12px/1.5 system-ui;color:#f2cf83;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
 .heroMastery:empty{display:none}
 #heroRank{padding:5px 8px;border-left:2px solid #ba944d;background:#c9953212}
 #game #resultStats:has(.pointBoard){display:block;width:min(100%,580px);max-width:100%;min-height:0;overflow:auto;touch-action:pan-y;overscroll-behavior:contain}
 .pointBoard{margin:8px auto 0;font:500 clamp(11px,3.4cqi,14px)/1.45 system-ui;text-align:left;font-variant-numeric:tabular-nums;background:#0a121fee;color:#e0e9f5;border:1px solid #8e744c;border-radius:7px;white-space:normal}
 .pointBoard summary{display:flex;align-items:center;flex-wrap:wrap;gap:3px 9px;padding:7px 10px;cursor:pointer;touch-action:manipulation}
 .pointBoard summary::-webkit-details-marker{display:none}
 .pointBoard summary>b{font-size:1.16em;color:#ffe0a2;margin-right:auto}
 .pointBoard em{font-style:normal;color:#ecd4a1}.pointBoard em:after{content:' ＋'}.pointBoard[open] em:after{content:' −'}
 .pointSummary,.pointProgress{flex:0 0 100%;font-size:.94em}.pointProgress,.journeyStory{color:#f1d088}.journeyStory{padding:6px;text-align:center;font-size:14px}
 .pointGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:12px;padding:9px 10px;border-top:1px solid #625035}
 .pointGrid section>div{display:flex;justify-content:space-between;gap:5px}
 .pointGrid strong,.pointGrid b{color:#f7d599}
 #game #overlay:has(.pointBoard){min-height:0;overflow-y:auto;touch-action:pan-y}
 @media(max-height:500px){.pointBoard summary{padding:4px 7px}.pointBoard{margin-top:3px}#game #overlay:has(.pointBoard){gap:4px;padding-block:6px}}
 </style></head>`);
 return edition==='offline'?html:atelier(html,edition)
}
