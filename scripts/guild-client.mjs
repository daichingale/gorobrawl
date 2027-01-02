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
    data=next;status.textContent=op==='report'?'任務の記録を更新しました。':'';
    render()
   }catch(e){if(dialog.isConnected)status.textContent=e.message}
   finally{if(dialog.isConnected)setBusy(false)}
  }
  function render(){
   content.replaceChildren();
   if(!key){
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
   const leader=guild.members.some(m=>m.id===data.me&&m.leader);
   const banner=node('div',null,content);banner.className='guild-banner';
   const crest=node('span','⚜',banner);crest.className='guild-crest';crest.style.setProperty('--crest',palette[guild.color]?.[1]||palette.gold[1]);crest.setAttribute('aria-hidden','true');
   const info=node('div',null,banner);node('h2',guild.name,info);node('p',guild.members.length+' / '+guild.capacity+' 人　｜　勲章 '+Math.floor(guild.total/guild.goal),info);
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
export function guildClient(html){
 const marker='<button id="arenaTitleProfile"';
 if(html.split(marker).length!==2)throw Error('Guild entry marker');
 return html.replace(marker,'<button id="guildOpen" type="button" aria-haspopup="dialog">騎士団</button>'+marker)
  .replace('</script>',"\ndocument.getElementById('guildOpen').addEventListener('click',function(){("+openGuild.toString()+')('+JSON.stringify(css)+",this)});\n</script>")
}
