
export function createExpeditionKernel(){
 const foes=[
 ['疾風','黒翅の検問官','封書の行方を知る黒翅の検問官だけが、伝令の帰還を禁じた。','rush'],
 ['火乃','熔炉卿ヴァルド','熔炉卿ヴァルドは、最後の燠に刻まれた名を奪いに来るという。','fire'],
 ['玄武','東門の石胴騎士','東門の石胴騎士は、門衛の鎧を内側から叩いていたという。','slam'],
 ['晶','硝晶の墓母','硝晶の墓母は、名のない墓にだけ花を供えない。','rain'],
 ['金剛','空鎖の獄王','空鎖の獄王の独房には、七人分の影が繋がれている。','rush'],
 ['浮月','逆月の司祭','逆月の司祭は、棺がすべて軽くなる日を待ち続けている。','rain'],
 ['獣牙','王狩りの二面狼','王狩りの二面狼の二つの顔には、同じ傷跡がある。','rush'],
 ['光莉','無光灯主エルハ','無光灯主エルハは、盗まれた朝を一つずつ数えていた。','fire'],
 ['紫苑','頁喰いの書記','頁喰いの書記は、白紙に残る最後の名前を読むことができる。','rain'],
 ['蒼羽','凍河の棺守','凍河の棺守は、空の棺を一つだけ開けることを拒んだ。','rush'],
 ['灯狐','宵市の灯喰い','宵市の灯喰いは、狐の失われた灯を腹の中に隠したという。','fire'],
 ['三雲','三面の偽使節','三面の偽使節は、三人分の謁見許可証を持っている。','rain'],
 ['飛燕','七鈴の墜塔侯','七鈴の墜塔侯の首には、六つの鈴が吊られている。','rush'],
 ['響','喉なき聖歌長','喉なき聖歌長は、傷口から漏れる歌の最後の一節を知る。','rain'],
 ['烈拳','九十九手の師骸','九十九手の師骸は、百番目の型だけを弟子に打たせようとする。','slam'],
 ['風凪','星なき船長','星なき船長は、雲海の下で帰らぬ船員の名を呼び続ける。','rush'],
 ['影丸','煤冠の処刑人','煤冠の処刑人は、犬の足音を聞くたび自らの影を斬る。','rush'],
 ['紅蓮','灰血の徴税卿','灰血の徴税卿は、誓約の署名欄に王の血を要求した。','fire'],
 ['双葉','片葬の人形師','片葬の人形師は、二体のうち一体にだけ墓を用意している。','rain'],
 ['焔','獄印の看守長','獄印の看守長は、最後の印を結ぶたび獄の扉を閉じる。','fire'],
 ['遺月','月片の収奪者','月片の収奪者は、最後の破片に記された名を削ろうとした。','rain'],
 ['月刃','六手の鍛造公','六手の鍛造公の鎚は、空席の七人目を呼ぶように脈打つ。','slam'],
 ['轟','死境の角獣','死境の角獣は、轟が三度死んだことを覚えている。','rush'],
 ['誓','無誓の執行騎士','無誓の執行騎士は、請願の内容を誰にも明かさない。','slam'],
 ['鉱太','暦層の晶巨人','暦層の晶巨人の胸には、世界が始まる前の日付がある。','slam'],
 ['夜鈴','白面の猫狩り','白面の猫狩りとの決着をつけ、朝を取り戻す。','rush'],
 ['羽音','無音の鳥籠侯','無音の鳥籠侯との決着をつけ、朝を取り戻す。','rain'],
 ['虎珀','鉄鎖の虎将ラガ','鉄鎖の虎将ラガとの決着をつけ、朝を取り戻す。','rush'],
 ['熊守','氷牙の徴収官','氷牙の徴収官との決着をつけ、朝を取り戻す。','slam'],
 ['長鼻','蟻塚の疫病王','蟻塚の疫病王との決着をつけ、朝を取り戻す。','rain'],
 ['眠樹','枯枝の伐採公','枯枝の伐採公との決着をつけ、朝を取り戻す。','slam'],
 ['疾鼬','風狩りの鎌騎士','風狩りの鎌騎士との決着をつけ、朝を取り戻す。','rush'],
 ['小麦','穀倉の鼠喰い','穀倉の鼠喰いとの決着をつけ、朝を取り戻す。','rush'],
 ['歯車','無心の歯車卿','無心の歯車卿との決着をつけ、朝を取り戻す。','slam'],
 ['翠助','翠角の略奪王','翠角の略奪王との決着をつけ、朝を取り戻す。','fire'],
 ['燐','獄炎の序列侯','獄炎の序列侯との決着をつけ、朝を取り戻す。','fire']];
 const king='永夜王・エルディアス',raid='第七鐘の王骸';
 const forms=[['人型・空席の王','knight',650,54],['獣型・飢えた王','beast',900,73],['異形・永夜の化身','abyss',1350,110]];
 const names=foes.map(f=>f[0]),validFighter=n=>Number.isInteger(n)&&n>=0&&n<names.length;
 const actions=['jump','attack','heavy','special','guard','grab'],blank=()=>({x:0,y:0,jump:false,attack:false,heavy:false,special:false,guard:false,grab:false});
 const bound=n=>typeof n==='number'&&Number.isFinite(n)?Math.max(-1,Math.min(1,n)):0;
 function cleanInput(v){const b=blank();b.x=bound(v?.x);b.y=bound(v?.y);for(const k of actions)b[k]=v?.[k]===true;return b}
 function boss(kind,chapter,form,hard,n,fighter){const personal=foes[fighter]||foes[0],data=kind==='raid'?[raid,'abyss',1400*(1+.65*(n-1)),112]:chapter===0?[personal[1],personal[3],420,55]:forms[form];const hp=Math.round(data[2]*(hard?4.5:1));return {name:kind==='story'&&chapter===1?king+' / '+data[0]:data[0],style:data[1],hp,maxHp:hp,r:data[3],x:720,y:430,phase:1,cd:60,attack:null,serial:0,flash:0}}
 function make(fighters,kind='story',chapter=0,hard=false,stats=[]){const list=fighters.slice(0,4).map((v,i)=>{let f=stats[v.fighter]||{},hp=hard?130:180;return {id:v.id,fighter:validFighter(v.fighter)?v.fighter:0,label:v.label||names[v.fighter]||'PLAYER',x:140+i*95,y:430,vy:0,face:1,hp,maxHp:hp,guard:100,cd:0,inv:0,jumps:0,airJumps:f.airJumps||2,speed:Math.min(9,(f.speed||5)*1.35),power:f.power||1,reach:f.reach||1,prev:blank(),swing:0,down:false}});return {kind,chapter,hard,form:0,players:list,boss:boss(kind,chapter,0,hard,list.length,list[0].fighter),frame:0,remaining:30*(hard?420:260),intro:75,status:'running',event:'戦闘開始',shots:[],hazards:[]}}
 function nextForm(s){s.form++;s.boss=boss(s.kind,s.chapter,s.form,s.hard,s.players.length,s.players[0].fighter);s.intro=90;s.event= ['','第二戦：獣型','第三戦：永夜の化身'][s.form];s.shots=[];s.hazards=[];for(const p of s.players){if(!p.down){p.x=170;p.y=430;p.vy=0;p.inv=90;p.hp=Math.min(p.maxHp,p.hp+Math.round(p.maxHp*.25));p.guard=100;p.cd=0}}}
 function hit(p,d){if(p.inv||p.down)return;const blocked=p.block&&p.guard>=14;p.guard=Math.max(0,p.guard-(blocked?24:0));p.hp=Math.max(0,p.hp-Math.round(d*(blocked?.22:1)));p.inv=blocked?9:22;p.down=p.hp<=0}
 function warning(s,b){const p=s.players.filter(p=>!p.down).sort((p,q)=>Math.abs(p.x-b.x)-Math.abs(q.x-b.x))[0];if(!p)return;const styles={rush:['rush','floor'],fire:['column','column','floor'],slam:['floor','rush'],rain:['column','floor'],knight:['rush','column','rush'],beast:['rush','floor','rush'],abyss:['column','floor','rush','column']};let type=styles[b.style][b.serial++%styles[b.style].length],x=type==='rush'?p.x:Math.max(70,Math.min(890,p.x));b.attack={type,x,from:b.x,t:s.hard?13:26,total:s.hard?13:26};s.event=type==='floor'?'地面衝撃 — ジャンプ！':type==='column'?'呪柱 — 横へ回避！':'突進 — 離れろ！'}
 function step(s,inputs={}){if(s.status!=='running')return s;s.frame++;const b=s.boss;if(s.intro>0){s.intro--;return s}if(--s.remaining<=0){s.status='lost';s.event='時間切れ';return s}b.flash=Math.max(0,b.flash-1);b.phase=b.hp/b.maxHp<.35?3:b.hp/b.maxHp<.7?2:1;const damage=(n)=>{b.hp=Math.max(0,b.hp-Math.round(n));b.flash=5};
 for(const p of s.players){if(p.down)continue;const i=cleanInput(inputs[p.id]);p.inv=Math.max(0,p.inv-1);p.cd=Math.max(0,p.cd-1);p.swing=Math.max(0,p.swing-1);p.block=i.guard&&p.guard>=6;p.guard=Math.min(100,p.guard+(p.block?-.35:1.2));p.x=Math.max(40,Math.min(920,p.x+i.x*p.speed*(p.block?.45:1)));if(i.x)p.face=Math.sign(i.x);if(i.jump&&!p.prev.jump&&p.jumps<=p.airJumps){p.vy=-14;p.jumps++}p.vy+=.82;p.y=Math.min(430,p.y+p.vy);if(p.y===430){p.vy=0;p.jumps=0}const range=Math.abs(p.x-b.x),height=Math.abs(p.y-b.y);if(!p.cd&&!p.block){if(i.special){p.cd=23;p.swing=9;s.shots.push({x:p.x,y:p.y-30,v:p.face*15,owner:p.id,d:Math.round(17*p.power),ttl:60})}else if(i.heavy||i.attack||i.grab){let heavy=i.heavy,grab=i.grab;p.cd=heavy?19:grab?15:8;p.swing=7;if(range<b.r+(heavy?100:grab?50:72)*p.reach&&height<b.r+50)damage((heavy?37:grab?18:13)*p.power)}}p.prev=i}
 for(const p of s.shots){p.x+=p.v;p.ttl--;if(Math.abs(p.x-b.x)<b.r+14&&Math.abs(p.y-(b.y-b.r))<b.r+30){damage(p.d);p.ttl=0}}s.shots=s.shots.filter(p=>p.ttl>0&&p.x>0&&p.x<960);
 if(b.hp<=0){if(s.kind==='story'&&s.chapter===1&&s.form<2){nextForm(s);return s}s.status='won';s.event='討伐成功';return s}
 if(b.attack){if(--b.attack.t<=0){const a=b.attack,d=(s.hard?30:17)+(b.phase-1)*5+(s.form||0)*4;for(const p of s.players){if(a.type==='floor'&&p.y>376||a.type==='column'&&Math.abs(p.x-a.x)<(b.style==='abyss'?95:65)||a.type==='rush'&&p.y>335&&p.x>=Math.min(a.from,a.x)-b.r&&p.x<=Math.max(a.from,a.x)+b.r)hit(p,d)}if(a.type==='rush')b.x=Math.max(b.r+20,Math.min(940-b.r,a.x));if(s.hard&&b.phase>=2&&a.type!=='floor')s.hazards.push({x:Math.max(70,Math.min(890,960-a.x)),t:12});b.attack=null;b.cd=Math.max(7,(s.hard?22:58)-b.phase*3-s.form*3);s.event=''}}else{const p=s.players.find(p=>!p.down);if(p&&Math.abs(p.x-b.x)>b.r+55)b.x=Math.max(b.r+10,Math.min(950-b.r,b.x+Math.sign(p.x-b.x)*(s.hard?2.3:1.4)*(b.style==='beast'?1.6:1)));if(--b.cd<=0)warning(s,b)}
 for(const h of s.hazards){if(--h.t===0)for(const p of s.players)if(Math.abs(p.x-h.x)<68)hit(p,25)}s.hazards=s.hazards.filter(h=>h.t>0);if(s.players.every(p=>p.down)){s.status='lost';s.event='全滅'}return s}
 return {foes,names,king,raid,forms,validFighter,blank,cleanInput,make,step}
}

