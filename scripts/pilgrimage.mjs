// Serialized into all editions. Only Part I creates a run. No extra fields
// in fight snapshots, room packets, replays or the combat engine.
export function createPilgrimage(){
 let frames=0,taken=0,startFrame=0,active=null,card=null,details;
 function clear(){
  if(!card)return;
  delete card.parentElement.dataset.honors;
  card.remove();card=null
 }
 function reset(){
  clear();frames=taken=startFrame=0;active=details=null
 }
 function watch(s){
  // Royal retries restore the elapsed clock of completed forms.
  // Charge just this attempt and keep the time spent in failed attempts.
  active=s;startFrame=s.frame;
  const player=s.players[0];
  let percent=player.damage;
  // Sum increases as they happen, including burn, throws and hits on
  // the frame of a KO. Healing and respawns never deduct previous hits.
  Object.defineProperty(player,'damage',{configurable:true,enumerable:true,
   get(){return percent},
   set(value){if(active===s&&value>percent)taken+=value-percent;percent=value}
  })
 }
 function settle(s){
  if(active!==s)return;
  frames+=Math.max(0,s.frame-startFrame);active=null
 }
 function finish(key,total,storage){
  const read=k=>{
   try{const raw=storage().getItem(k);if(raw!=null&&raw!==''&&Number.isFinite(+raw)&&+raw>=0)return +raw}catch{}
   return null
  };
  const clock=v=>{
   const cs=Math.round(v*100/60),two=n=>String(n).padStart(2,'0');
   return two(Math.floor(cs/6000))+':'+two(Math.floor(cs/100)%60)+'.'+two(cs%100)
  };
  const metrics=[
   ['クリアタイム','.frames',frames,clock],
   ['被ダメージ','.tenths',Math.round(taken*10),v=>(v/10).toFixed(1)+'%'],
   ['総得点','',total,v=>v.toLocaleString('ja-JP')]
  ];
  details=metrics.map(([label,suffix,value,format])=>{
   const before=read(key+suffix),first=before===null,better=first||(suffix?value<before:value>before);
   let status=first?'初記録':better?'新記録':before===value?'タイ記録':'更新なし';
   if(better)try{storage().setItem(key+suffix,String(value))}catch{status='保存不可'}
   return {label,value:format(value),before,best:before===null?'':format(before),status}
  });
  return details
 }
 function present(panel,id,name,difficulty,retries,caption){
  clear();
  const el=(tag,parent,text)=>{
   const node=document.createElement(tag);
   if(text!=null)node.textContent=text;
   parent.appendChild(node);return node
  };
  card=document.createElement('section');panel.insertBefore(card,panel.querySelector('#expReturn'));card.id='expHonors';card.setAttribute('aria-label','永夜の巡礼　クリア記録');
  const art=el('figure',card),img=el('img',art);
  img.alt=name+'の凱旋';img.decoding='async';
  img.onerror=()=>{
   img.onerror=null;img.hidden=true;
   const backup=el('div',art);
   backup.className='honorBackup';
   if(id<42){
    backup.style.backgroundImage="url('./victory/epilogue/"+id+".webp')";
    backup.style.backgroundSize='400% 100%';backup.style.backgroundPosition='100% 50%'
   }else{
    const coast=id>=50,index=coast?id-50:id-42;
    backup.style.backgroundImage="url('/eldias/"+(coast?'coast-pair':'banner-eight')+".webp')";
    backup.style.backgroundSize=coast?'200% 150%':'400% 300%';
    backup.style.backgroundPosition=coast?index*100+'% 45%':index%4*100/3+'% '+(index<4?10:90)+'%'
   }
  };
  img.src='/eldias/honors/'+id+'.webp';
  const info=el('div',card);info.className='honorInfo';
  el('header',info,'✦　永夜の巡礼　／　'+difficulty.toUpperCase()+'　✦');
  el('h2',info,'Congratulations!');
  el('h3',info,name);
  el('p',info,caption);
  const list=el('dl',info);
  for(const {label,value,best,status} of details){
   const row=el('div',list);row.dataset.record=status;
   el('dt',row,label);
   const dd=el('dd',row,value);
   if(best)el('small',dd,'前回までのベスト　'+best);
   el('em',row,status)
  }
  el('footer',info,'全8戦　·　再挑戦 '+retries+' 回を含む　·　戦闘時間のみ');
  panel.dataset.honors='yes';panel.scrollTop=0;
 }
 return {reset,watch,settle,finish,present,clear}
}

export const honorsCSS=`
 #expGame #expResult[data-honors=yes]:not([hidden]){background:radial-gradient(ellipse at 50% 20%,#513242 0,transparent 64%),linear-gradient(165deg,#202038,#100f1d 70%,#070811);gap:12px}
 #expGame #expResult[data-honors=yes]>:not(#expHonors,#expReturn){display:none}
 #expGame #expResult[data-honors=yes] #expReturn{position:static;min-height:44px;width:min(76vw,320px);background:linear-gradient(110deg,#8c6233,#ffde9b 46%,#bd8945);color:#221419;font-size:15px;font-weight:bold;border:1px solid #ffe6ae;letter-spacing:.15em}
 #expHonors{width:min(100%,760px,78dvh);color:#ffeece;text-align:center;font:14px Georgia,"Yu Mincho",serif}
 #expHonors figure{position:relative;isolation:isolate;aspect-ratio:3/2;margin:0;background:#160d18;border:2px solid #f6d38e;box-shadow:0 0 0 3px #362235,0 0 0 4px #b08a55,0 8px 40px #d28b4126;overflow:hidden}
 #expHonors figure:after{content:'';position:absolute;inset:5px;border:1px solid #ffe7ab99;box-shadow:0 0 25px 5px #24102866}
 #expHonors figure img,#expHonors .honorBackup{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
 #expHonors .honorInfo{position:relative;min-width:0;margin-top:18px}
 #expHonors header{letter-spacing:.14em;font-size:12px;color:#f6cf92}
 #expGame #expHonors h2{margin:4px 0;font:italic bold clamp(27px,min(9.3vw,5.8dvh),64px)/1.12 Georgia,serif;letter-spacing:-.045em;color:#ffe0a4;background:linear-gradient(#fff7e0 28%,#ffdf83 53%,#e69b4b 88%);background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 6px #cf763247);padding-right:.12em}
 #expHonors h3{margin:6px 0 3px;font-size:clamp(17px,3dvh,26px);letter-spacing:.1em}
 #expGame #expHonors p{color:#eed9bb;font-size:13px;line-height:1.55;text-wrap:balance}
 #expHonors dl{margin:14px auto 8px;width:min(100%,490px);border-block:1px solid #d4a86b;background:linear-gradient(90deg,transparent,#46344088,transparent);font-variant-numeric:tabular-nums}
 #expHonors dl div{display:grid;grid-template-columns:1fr auto 1fr;gap:4px;align-items:center;min-height:44px;padding:5px 3%;border-bottom:1px solid #bd976333}
 #expHonors dt{text-align:left;font-size:clamp(11px,3.4vw,14px);white-space:nowrap}
 #expHonors dd{margin:0;color:#fff1ce;font-size:clamp(20px,5.8vw,28px);line-height:1.15}
 #expHonors small{display:block;font:10px/1.5 system-ui;color:#c6b6ab}
 #expHonors em{justify-self:end;padding:4px 6px;font:600 11px system-ui;white-space:nowrap;color:#cbbfbe}
 #expHonors [data-record="新記録"] em,#expHonors [data-record="初記録"] em{color:#231020;background:linear-gradient(114deg,#dc9459,#ffe89f);transform:skew(-7deg)}
 #expHonors footer{font-size:11px;color:#ccbfae}
 @media(min-aspect-ratio:6/5) and (min-width:600px){
  #expHonors{width:min(100%,1240px);display:grid;grid-template-columns:minmax(0,1.45fr) minmax(300px,1fr);align-items:center;gap:3%}
  #expHonors .honorInfo{margin:0}
  #expHonors figure{width:min(100%,115dvh);justify-self:center}
  #expGame #expHonors h2{font-size:clamp(27px,4.3vw,49px)}
  #expHonors dl{margin:8px auto 4px}
  #expHonors dl div{padding:3px;min-height:37px}
  #expHonors dd{font-size:20px}
 }
 @media(max-width:359px){#expHonors dl div{padding-inline:0}#expHonors small{max-width:108px;line-height:1.3}}
 @media(max-width:599px) and (max-height:680px){
  #expGame #expResult[data-honors=yes]:not([hidden]){padding-block:max(9px,env(safe-area-inset-top)) max(9px,env(safe-area-inset-bottom));gap:6px}
  #expHonors .honorInfo{margin-top:10px}
  #expHonors dl{margin:6px auto}
  #expHonors dl div{padding-block:2px;min-height:36px}
  #expHonors dd{font-size:18px}
  #expHonors h3{margin:3px auto}
 }
 @media(prefers-reduced-motion:no-preference){
  #expHonors[data-celebrate] figure{animation:honorIn .6s ease-out}
  #expHonors[data-celebrate] dl div{animation:honorIn .38s backwards}
  #expHonors dl div:nth-child(2){animation-delay:.12s}
  #expHonors dl div:nth-child(3){animation-delay:.24s}
 }
 @keyframes honorIn{from{opacity:.1;transform:translateY(8px)}}
`
