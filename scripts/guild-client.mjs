// Only the entry button exists until the player opens the knight hall.
const css=`
#guildHall{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(94vw,560px);max-height:90dvh;overflow:auto;padding:18px;background:linear-gradient(150deg,#252d37,#111722 70%);color:#f4e8d4;border:1px solid #a78b55;border-radius:8px;box-shadow:0 24px 90px #000b;font-size:14px;overscroll-behavior:contain}
#guildHall::backdrop{background:#080d16e6}
#guildHall header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
#guildHall h2,#guildHall h3{font-family:"Yu Mincho",Georgia,serif;margin:0;color:#f2dfb5}
#guildHall h2{font-size:24px;overflow-wrap:anywhere}
#guildHall h3{font-size:18px;margin:0 0 10px}
#guildHall article{padding:16px;background:#151d29;border:1px solid #65573f;border-radius:5px;margin:12px 0}
#guildHall button,#guildHall input,#guildHall select{box-sizing:border-box;min-height:44px;border:1px solid #81775f;background:#26313e;color:#f0e5cf;border-radius:4px;padding:8px 12px;font:inherit;max-width:100%}
#guildHall button{cursor:pointer}#guildHall button:disabled{opacity:.5}
#guildHall button.guild-primary{background:linear-gradient(110deg,#c5a970,#ebd5a6);color:#211b11;font-weight:bold}
#guildHall input,#guildHall select{width:100%;font-size:16px;margin:5px 0 10px}
#guildHall .guild-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#guildHall .guild-row input{flex:1;min-width:130px;margin:0}
#guildHall .guild-row button{flex:none}
#guildHall label{display:block;color:#d6c9b4;margin:4px 0}
#guildHall p{margin:8px 0;line-height:1.6;color:#ded0bb;overflow-wrap:anywhere}
#guildHall .guild-banner{display:flex;align-items:center;gap:14px;margin-bottom:16px}
#guildHall .guild-crest{flex:none;height:74px;width:58px;display:grid;place-items:center;clip-path:polygon(0 0,100% 0,100% 70%,50% 100%,0 70%);background:linear-gradient(130deg,#ffefb9,var(--crest) 24%,#0d1620 26%,var(--crest) 78%);color:#fff1cf;font-size:34px;text-shadow:0 2px 6px #000}
#guildHall progress{width:100%;height:13px;accent-color:#d4b76a}
#guildHall ul{padding:0;list-style:none;margin:0}
#guildHall li{padding:10px 0;border-top:1px solid #ffffff18;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#guildHall li b{flex:1;min-width:100px;overflow-wrap:anywhere}
#guildHall li button{font-size:12px;padding:6px;min-height:40px}
#guildHall #guildStatus{color:#ffce88;min-height:1.5em}
#guildHall #guildConfirm{border-color:#bd845b}
#guildHall [hidden]{display:none!important}
#guildHall .guild-colors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0 14px}
#guildHall .guild-colors button{border-left:6px solid var(--crest)}
#guildHall .guild-colors button[aria-pressed=true]{background:#ddc392;color:#171b22;outline:1px solid #fff0bb}
#guildHall #warOpen{display:block;width:100%;text-align:left;padding:15px 14px;color:#ffe6ac;background:linear-gradient(90deg,#101729fa,#10172933),url(/eldias/thumb-eclipse.webp) center 46%/cover;border-color:#d4b373;font:bold 19px serif}
#guildHall #warOpen small{display:block;font:12px sans-serif;margin-top:7px;color:#ffefce}
#guildHall .war-map{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0}
#guildHall .war-map button{position:relative;display:grid;grid-template-columns:minmax(0,1fr);align-content:end;gap:3px;min-height:96px;padding:9px 6px;border-color:var(--flag);background:linear-gradient(0deg,#08101b 2%,#09101bb0 62%,#09101b22),var(--land) center/cover;color:#fff3d6;text-shadow:0 1px 4px #000}
#guildHall .war-map button:nth-child(3){grid-column:1/-1;min-height:92px}
#guildHall .war-map button[aria-pressed=true]{outline:2px solid #ffe4a3;outline-offset:-4px;box-shadow:inset 0 0 20px #ffc55d77}
#guildHall .war-map b{font:bold 17px serif}
#guildHall .war-map span{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;min-width:0}
#guildHall .war-map i{font:11px sans-serif;color:#ffe4ad;letter-spacing:.06em}
#guildHall .war-map button::before{content:'';position:absolute;top:0;left:10px;width:14px;height:21px;clip-path:polygon(0 0,100% 0,100% 100%,50% 74%,0 100%);background:var(--flag)}
#guildHall #guildClose{flex:none;white-space:nowrap}
#guildHall #guildTitle{font-size:clamp(16px,5.2vw,22px);text-wrap:balance}
#guildHall #guildStatus:empty{display:none}
#guildHall.campaign header{margin:0 0 8px}
@media(min-width:640px) and (max-height:500px){
 #guildHall.campaign{width:min(96vw,820px)}
 #guildHall .war-map{grid-template-columns:repeat(5,minmax(0,1fr));margin:8px 0}
 #guildHall .war-map button:nth-child(3){grid-column:auto}
 #guildHall.campaign .guild-row{float:left;margin-right:16px}
 #guildHall.campaign .war-tally{min-height:44px;margin:0;flex-wrap:wrap}
 #guildHall.campaign #warPanel{display:grid;grid-template-columns:minmax(0,1fr) minmax(210px,40%);gap:6px 10px;align-items:center}
 #guildHall.campaign #warPanel button{grid-column:2;grid-row:1/3}
 #guildHall.campaign #warPanel h3,#guildHall.campaign #warPanel p{margin:0}
}
#guildHall #warPanel{padding:12px;margin:0;background:linear-gradient(130deg,#152534,#111722)}
#guildHall #warMarch,#guildHall #warEnlist{width:100%}
#guildHall .war-intel{font-size:13px;color:#e8c98e}
#guildHall .war-tally{display:flex;justify-content:space-between;align-items:center;gap:8px;color:#ffe6aa}
@media(max-height:450px){#guildHall{max-height:96dvh;padding:12px}}
`;
function openGuild(css,entry){
 if(document.getElementById('guildHall'))return;
 const palette={gold:['金獅子','#ba873d'],blue:['蒼天','#397bb8'],red:['紅蓮','#c25b4a'],purple:['月影','#9074c7'],green:['深緑','#3d987b'],silver:['白銀','#b8c7d3']};
  const dialog=document.createElement('dialog');dialog.id='guildHall';dialog.setAttribute('data-ephemeral-dialog','');dialog.setAttribute('aria-labelledby','guildTitle');
  dialog.innerHTML='<header><h2 id="guildTitle">騎士団の広間</h2><button id="guildClose" type="button">閉じる</button></header><p id="guildStatus" role="status"></p><div id="guildContent"></div>';
  const style=document.createElement('style');style.textContent=css;dialog.append(style);
  document.body.append(dialog);
  const get=id=>dialog.querySelector('#'+id),content=get('guildContent'),status=get('guildStatus');
  const key=profileKey;
  let data=null,busy=false;
  function node(tag,text,parent){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(parent)parent.append(n);return n}
  function button(parent,label,fn,id,primary=false){
   const n=node('button',label,parent);n.type='button';if(id)n.id=id;if(primary)n.className='guild-primary';n.onclick=fn;return n
  }
  function field(parent,label,id,value='',max=40){
   const l=node('label',label,parent);l.htmlFor=id;
   const n=node('input',null,parent);n.id=id;n.value=value;n.maxLength=max;n.autocomplete='off';return n
  }
  function colorField(parent,value='gold'){
   node('p','紋章の色',parent);
   const row=node('div',null,parent);row.className='guild-colors';row.id='guildColor';row.setAttribute('role','group');row.setAttribute('aria-label','紋章の色');
   const state={value};
   for(const [id,[label,shade]] of Object.entries(palette)){
    const n=button(row,label,()=>{
     state.value=id;
     for(const b of row.children)b.setAttribute('aria-pressed',String(b===n))
    });
    n.dataset.guildColor=id;n.setAttribute('aria-pressed',String(id===value));n.style.setProperty('--crest',shade)
   }
   return state
  }
  function card(title,parent=content){const section=node('article',null,parent);node('h3',title,section);return section}
  function setBusy(value){
   busy=value;
   for(const el of content.querySelectorAll('button,input,select'))el.disabled=value
  }
  function ask(label,op,values={}){
   if(busy)return;
   get('guildConfirm')?.remove();
   const c=card(label);c.id='guildConfirm';
   const row=node('div',null,c);row.className='guild-row';
   button(row,'実行する',()=>request(op,values),'guildConfirmYes',true);
   button(row,'取り消す',()=>c.remove(),'guildConfirmNo');
   c.scrollIntoView({block:'nearest'})
  }
  async function request(op,values={}){
   if(busy||!dialog.isConnected)return;
   if(key!==profileKey){dialog.close();return}
   setBusy(true);status.textContent='通信中…';
   try{
    const next=await profileApi('guild',{op,guild:data?.guild?.id,...values},key);
    if(!dialog.isConnected||key!==profileKey)return;
    data=next;
    dialog.classList.toggle('campaign',!!next.war);
    get('guildTitle').textContent=next.war?'騎士団戦争　五領争奪':'騎士団の広間';
    status.textContent=next.war?.result||(op==='enlist'?'参戦しました。':op==='report'?'任務の記録を更新しました。':'');
    render();dialog.scrollTop=0
   }catch(e){if(dialog.isConnected){status.textContent=e.message;dialog.scrollTop=0}}
   finally{if(dialog.isConnected)setBusy(false)}
  }
  let chosen=2;
  function warMap(g,w){
   const row=node('div',null,content);row.className='guild-row';
   button(row,'‹ 広間へ',()=>request('get'),'warBack');
   button(row,'戦況を更新',()=>request('map'),'warRefresh');
   const date=new Date(w.until+9*3600000);
   const top=node('p',null,content);top.className='war-tally';
   node('b','軍令 '+w.orders+'　出撃 '+w.used,top);
   node('small',(date.getUTCMonth()+1)+'月'+date.getUTCDate()+'日 0時 決着（日本時間）',top);
   const map=node('div',null,content);map.className='war-map';
   const panel=card('',content);panel.id='warPanel';
   const outer=w.sites.some((s,i)=>i!==2&&s.owner===g.id);
   function select(i){
    chosen=i;
    const site=w.sites[i],ours=site.owner===g.id,locked=!ours&&i===2&&!outer;
    for(const [j,b] of Array.from(map.children).entries())b.setAttribute('aria-pressed',String(i===j));
    panel.replaceChildren();
    node('h3',site.title+'　'+site.points+'点',panel);
    const verb=ours?'守備を強化':site.hp>1?'城壁を攻撃':site.owner?'奪取':'占領';
    const limit=locked?'外周を１か所以上確保すると攻め込めます。':ours&&site.hp>=3?'守備は最大です。':'';
    node('p',(site.owner?(ours?'自領 ・ ':'敵領 ・ ')+site.name+'　守備 '+site.hp+'/3':'中立地')+'　'+limit,panel);
    if(!w.enlisted){
     node('p','参戦後、オンラインの対人戦で１勝ごとに軍令１。勝ったらここで戦況を更新。',panel);
     button(panel,'今週の戦争に参戦する',()=>request('enlist',{season:w.season}),'warEnlist',true)
    }else if(!w.orders){
     node('p','オンライン対人戦で勝利して戦況を更新しよう。CPUを含む試合は対象外。',panel)
    }else if(!limit){
     button(panel,site.title+(verb.includes('を')?'の':'を')+verb+'　軍令 −1',()=>request('march',{season:w.season,site:i,rev:site.rev}),'warMarch',true)
    }
   }
   w.sites.forEach((s,i)=>{
    const b=button(map,null,()=>select(i),'warSite'+i);
    b.style.setProperty('--land','url(/eldias/thumb-'+['ice','bay','stars','lava','sakura'][i]+'.webp)');
    b.style.setProperty('--flag',palette[s.color]?.[1]||'#999988');
    node('b',s.title,b);
    node('span',s.owner?(s.owner===g.id?'自領　':'敵　')+s.name:'中立',b);
    node('i',s.points+'点　'+'◆'.repeat(s.hp)+'◇'.repeat(3-s.hp),b)
   });
   select(chosen);
   const rank=card('五領の覇権');
   if(!w.ranking.length)node('p','五領はまだ誰の手にも渡っていない。',rank);
   for(const r of w.ranking)node('p',(r.points===w.ranking[0].points?'♛　':'')+r.name+(r.id===g.id?'（自団）':'')+'　'+r.points+'点',rank);
   if(w.previous.length)node('p','先週の覇者　'+w.previous.map(r=>r.name).join(' ・ '),rank);
   node('p','毎週月曜０時の領地合計で決着。同点は共同優勝。週替わりで領地と軍令をリセット。',rank).className='war-intel';
   node('p','軍令１で占領、守備＋１、または敵の守備−１。守備１の敵地は一撃で奪取。通常対戦への能力補正なし。',rank);
   if(w.history.length){
    const news=card('戦報');
    for(const line of w.history)node('p',line,news)
   }
  }
  function render(){
   content.replaceChildren();
   if(!key){
    node('p','騎士団戦争　／　五領を巡り、仲間と王都の覇権を競おう。',content);
    node('p','騎士団を結成・加入するにはプロフィールの登録またはログインが必要です。',content);
    button(content,'プロフィールを開く',()=>{dialog.close();openProfile()},'guildLogin',true);return
   }
   if(!data){button(content,'再読み込み',()=>request('get'),'guildRefresh');return}
   const guild=data.guild;
   if(!guild){
    const create=card('騎士団を結成');
    const name=field(create,'騎士団名','guildName','',20),color=colorField(create);
    node('p','最大16人。対人戦に参加して、仲間と戦歴を刻もう。',create);
    button(create,'結成する',()=>request('create',{name:name.value,color:color.value}),'guildCreate',true);
    const join=card('招待を受ける'),code=field(join,'12桁の招待コード','guildJoinCode','',12);
    code.autocapitalize='characters';code.spellcheck=false;
    button(join,'加入する',()=>request('join',{code:code.value}),'guildJoin',true);return
   }
   if(data.war)return warMap(guild,data.war);
   const leader=guild.members.some(m=>m.id===data.me&&m.leader);
   const banner=node('div',null,content);banner.className='guild-banner';
   const crest=node('span','⚜',banner);crest.className='guild-crest';crest.style.setProperty('--crest',palette[guild.color]?.[1]||palette.gold[1]);crest.setAttribute('aria-hidden','true');
   const info=node('div',null,banner);node('h2',guild.name,info);node('p',guild.members.length+' / '+guild.capacity+' 人　｜　勲章 '+Math.floor(guild.total/guild.goal),info);
   const war=button(content,'騎士団戦争　›',()=>request('map'),'warOpen');
   node('small','五領争奪　／　戦況を見る',war);
   const quest=card('共同任務　戦歴の誓い');
   const progress=guild.total%guild.goal;
   node('p','オンライン対戦ルームで対人戦に30回参加するごとに勲章を獲得。',quest);
   const bar=node('progress',null,quest);bar.max=guild.goal;bar.value=progress;bar.setAttribute('aria-label','共同任務進捗');
   node('p',progress+' / '+guild.goal+' 戦　｜　未報告 '+data.unreported+' 戦',quest);
   button(quest,'戦歴を報告・更新',()=>request('report'),'guildReport',true);
   const invitations=card('団員を招待');
   const row=node('div',null,invitations);row.className='guild-row';
   const input=node('input',null,row);input.id='guildInvite';input.readOnly=true;input.value=guild.code;input.setAttribute('aria-label','招待コード');
   button(row,'コピー',async()=>{try{await navigator.clipboard.writeText(guild.code);status.textContent='招待コードをコピーしました。'}catch{input.focus();input.select();status.textContent='コードを長押ししてコピーしてください。'}},'guildCopy');
   if(leader)button(invitations,'招待コードを更新',()=>ask('古い招待コードを無効にしますか？','rotate'),'guildRotate');
   const roster=card('団員'),list=node('ul',null,roster);list.id='guildRoster';
   for(const m of guild.members){
    const item=node('li',null,list);node('b',(m.leader?'団長　':'')+m.name+(m.id===data.me?'（自分）':''),item);node('span',m.contribution+' 戦',item);
    if(leader&&m.id!==data.me){
     button(item,'団長に任命',()=>ask(m.name+' に団長を引き継ぎますか？','transfer',{member:m.id}));
     button(item,'除名',()=>ask(m.name+' を除名し、招待コードを更新しますか？','kick',{member:m.id}))
    }
   }
   if(leader){
    const manage=card('騎士団の設定');
    const name=field(manage,'騎士団名','guildName',guild.name,20),color=colorField(manage,guild.color);
    button(manage,'変更を保存',()=>request('edit',{name:name.value,color:color.value}),'guildEdit')
   }
   const actions=node('div',null,content);actions.className='guild-row';
   button(actions,'最新情報',()=>request('get'),'guildRefresh');
   button(actions,'脱退',()=>ask(guild.members.length===1?'最後の団員です。脱退すると騎士団は解散します。':'騎士団から脱退しますか？','leave'),'guildLeave')
  }
  get('guildClose').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{dialog.remove();if(document.getElementById('profileDialog').hidden)entry.focus()},{once:true});
  dialog.showModal();
  render();if(key)request('get')
}
export function guildClient(html,ness=false){
 const media=source=>ness?source.replaceAll('url(/eldias/','url(https://gorobrawl.trombonedaidai.workers.dev/eldias/'):source;
 const marker='<button type="button" id="atelierOpen">';
 if(html.split(marker).length!==2)throw Error('Guild entry marker');
 return html.replace(marker,'<button id="guildOpen" type="button" aria-haspopup="dialog">騎士団</button>'+marker)
  .replace('</script>',"\ndocument.getElementById('guildOpen').addEventListener('click',function(){("+media(openGuild.toString())+')('+JSON.stringify(media(css))+",this)});\n</script>")
}
