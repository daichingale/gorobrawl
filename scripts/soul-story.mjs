// Runs only in the solo chronicle. The selected fighter stays in control for
// the whole second part. Enemy souls become temporary resonance marks instead
// of taking the fighter's body away.
export function soulStory(step,cpu,FIGHTERS,brawlDisplayName,tone){
 function route(hero,available){
  const pool=available.filter(i=>i!==hero&&FIGHTERS[i]&&!FIGHTERS[i].regalia).slice(0,15);
  const foe=i=>pool[(hero*7+i)%pool.length];
  return [
   {id:foe(0),stage:0,name:'借りた声',
    line:'夜明けの王都。第七鐘がひとりでに鳴った。「こちらを向け」そう叫んだのは、鐘の向こうであなたの技をなぞる影だった。',
    rule:'自分の身体のまま戦う。６ヒットで魂印が発動し、落下すると鐘の蓄積を失う。'},
   {id:foe(1),stage:4,name:'傷の記憶',
    line:'「その手で、私の娘を助けてくれ」。見知らぬ声に導かれた先で、少女は両手で耳を塞いでいた。鐘は傷の音を拾っている。',
    rule:'開戦前に魂印を選ぶ。４ヒットごとに印の力が発動する。'},
   {id:foe(2),stage:5,name:'鐘守の娘',
    line:'「父さんの声が消える前に決めて」。少女の掌には赤い糸。断てば鐘は砕ける。結べば誰かが次の鐘守になる。',
    rule:'６ヒットのたび、糸を断てば敵に20％追加。結べば自分を24％回復。'},
   {id:foe(0),stage:6,name:'最後の一音',
    line:'最初に出会った影が、もう一度あなたの前に立つ。「この声を覚えているか」。娘の名を呼び続けた鐘守が、剣を抜いた。',
    rule:'選んだ糸の力は６ヒットで発動。撃墜されると鐘の蓄積を失う。'}
  ].map(node=>({...node,type:'duel',level:2}))
 }
 function bind(s,index,node,path,aspect=0){
  // Bind once, before the countdown. Neither a KO nor a bell can change owners.
  const m=s.duel,seat=0,p=m.players[seat],q=m.players[1-seat];
  const lives=m.players[0].lives;
  q.lives=s.boss.maxLives=s.easy?1:index===3||s.hard?3:2;
  p.lives=lives;p.fighter=p.type;
  s.link={seat,index,path,aspect:[1,2,3].includes(aspect)?aspect:0,flash:0,meter:0,hits:p.stats.hits,lives,goal:index===1?4:6};
  if(s.link.aspect===3)s.link.trace={marks:[],wave:null,stocks:q.lives};
  if(s.easy)q.f={...q.f,power:q.f.power*.8};
  s.players[0]=p;
  sync(s);
  return s
 }
 function sync(s){
  const m=s.duel,l=s.link,q=m.players[1-l.seat];
  s.frame=m.frame;s.remaining=m.left;
  s.boss.damage=q.damage;s.boss.lives=q.lives;
  s.boss.name=brawlDisplayName(q.f);
  if(m.over)s.status=m.winner===l.seat?'won':'lost';
  const name=l.path==='tie'?'結び守り':l.path==='cut'?'断糸':['守護の魂印','追撃の魂印','転位の魂印','残影の魂印'][l.aspect];
  const wave=l.trace?.wave;
  s.event=m.count?'':wave?'残影 '+wave.hits+' / '+wave.marks.length+'　追撃 ＋'+wave.hits*8+'％':name+'　'+(l.flash?l.effect:'鐘 '+l.meter+'/'+l.goal)
 }
 // Store only hit coordinates. Echo damage never counts towards another bell.
 const beat=24,radius=86;
 function advanceEcho(t,m,p,q,l){
  if(p.lives!==l.lives||q.lives!==t.stocks||p.dead||q.dead||m.over){
   t.marks.length=0;t.wave=null;t.stocks=q.lives;l.flash=0;return
  }
  const w=t.wave;
  if(!w)return;
  const age=m.frame-w.start;
  if(age>=beat*w.marks.length+10){t.wave=null;return}
  if(w.next>=w.marks.length||age<beat*(w.next+1))return;
  const mark=w.marks[w.next++];
  mark.hit=!(q.inv||q.dodge||q.guard||q.ledge)&&Math.hypot(q.x-mark.x,q.y-32-mark.y)<=radius;
  if(mark.hit){q.damage+=8;w.hits++;tone(740+w.hits*110,.08)}
 }
 function advance(s,i){
  if(s.status!=='running')return;
  const m=s.duel,l=s.link,p=s.players[0],q=m.players[1-l.seat];
  const bot=cpu(m,q,p,s.level);
  step(m,l.seat?[bot,i]:[i,bot]);
  if(l.trace)advanceEcho(l.trace,m,p,q,l);
  if(!m.over&&!m.count){
   if(l.flash)l.flash--;
   if(p.lives<l.lives){l.meter=0;l.flash=0}
   else if(!p.dead&&!q.dead&&p.stats.hits>l.hits){
    if(l.trace){
     const marks=l.trace.marks;
     if(marks.length===3)marks.shift();
     marks.push({x:q.x,y:q.y-32,face:p.face})
    }
    l.meter+=p.stats.hits-l.hits;
    if(l.meter>=l.goal){
     l.meter%=l.goal;l.flash=48;
     const heal=l.path==='tie'?24:l.path==='cut'?0:10;
     const harm=l.path==='tie'?0:l.path==='cut'?20:10;
     const restored=Math.min(p.damage,heal);
     p.damage-=restored;q.damage+=harm;
     if(l.aspect===0){p.damage=Math.max(0,p.damage-6);p.inv=Math.max(p.inv,24);l.effect='守護の魂印　無敵＋回復 6%'}
     else if(l.aspect===1){q.damage+=14;l.effect='追撃の魂印　敵 ＋'+(harm+14)+'%'}
     else if(l.aspect===2){p.inv=Math.max(p.inv,10);p.vx+=(p.x<q.x?-1:1)*7;p.jumps=Math.min(p.f.airJumps,p.jumps+1);l.effect='転位の魂印　離脱＋空中回数'}
     else{
      l.trace.wave={marks:l.trace.marks,start:m.frame,next:0,hits:0};
      l.trace.marks=[];l.effect='残影の魂印'
     }
     tone(660,.18)
    }
   }
   l.hits=p.stats.hits;l.lives=p.lives
  }
  sync(s)
 }
 function paintEcho(c,w,frame,quiet,scale,ghost){
  const age=frame-w.start;
  c.save();c.scale(scale,scale);
  for(let i=w.marks.length-1;i>=0;i--){
   const mark=w.marks[i],{x,y,face}=mark,left=(i+1)*beat-age;
   if(left<=-10)continue;
   const strike=left<=0,active=left<=beat;
   const ink=strike?(mark.hit?'#ffe89d':'#a9a6bf'):'#90faff';
   c.globalAlpha=active ? .92 : .32;c.strokeStyle=ink;c.lineWidth=active?3:1.5;
   c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.stroke();
   // The small diamond moves with the timing arc. Keep the target readable
   // even when motion is reduced and the stand-in is hidden.
   if(!strike){
    const angle=active?Math.PI*(1.5-2*left/beat):-Math.PI/2;
    c.save();c.translate(x+radius*Math.cos(angle),y+radius*Math.sin(angle));
    c.rotate(Math.PI/4);c.fillStyle='#122744';c.fillRect(-11,-11,22,22);
    c.strokeRect(-11,-11,22,22);c.rotate(-Math.PI/4);
    c.font='bold 16px sans-serif';c.textAlign='center';c.fillStyle=ink;c.fillText(String(i+1),0,6);c.restore()
   }
   if(!active)continue;
   if(!strike){
    c.beginPath();c.arc(x,y,radius-7,-Math.PI/2,Math.PI*(1.5-2*left/beat));c.stroke()
   }else{
    c.fillStyle=ink;c.beginPath();c.moveTo(x-face*80,y+50);
    c.quadraticCurveTo(x,y+18,x+face*80,y-50);
    c.quadraticCurveTo(x,y-9,x-face*80,y+50);c.fill()
   }
   if(!quiet&&ghost&&i===Math.min(w.next,w.marks.length-1)){
    c.save();c.globalAlpha=.52;c.globalCompositeOperation='lighter';
    ghost(x-face*(strike?36:76+left),y+32,face,Math.max(0,beat-left));c.restore()
   }
  }
  c.restore()
 }
 function paint(s,c,quiet,ghost){
  const m=s.duel,l=s.link,p=s.players[0],q=m.players[1-l.seat];
  if(m.count||m.over||p.dead)return;
  const scale=960/(m.stage.width||960),x=p.x*scale,y=(p.y-38)*scale;
  const warning=l.meter===l.goal-1;
  const color=warning?'#ffdb83':'#8bfff0';
  c.save();
  if(l.trace?.wave)paintEcho(c,l.trace.wave,m.frame,quiet,scale,ghost);
  if(!quiet&&!q.dead&&(warning||l.flash)){
   const pulse=l.flash?l.flash/48:l.meter/l.goal;
   c.beginPath();c.moveTo(x,y);
   c.quadraticCurveTo((x+q.x*scale)/2,Math.min(y,q.y*scale)-120,q.x*scale,(q.y-38)*scale);
   c.strokeStyle=warning?'#ff777a':'#94fafa';
   c.globalAlpha=.38+.5*pulse;c.lineWidth=2+pulse*2;c.stroke();
   c.globalAlpha=1;
  }
  const tx=Math.max(48,Math.min(912,x)),ty=Math.max(60,Math.min(474,y-80*scale));
  c.fillStyle='#041426eb';c.fillRect(tx-43,ty-16,86,31);
  c.fillStyle=color;c.font='bold 20px sans-serif';c.textAlign='center';
  c.fillText('自分 P'+(l.seat+1),tx,ty+7);
  c.fillRect(tx-43,ty+15,86*l.meter/l.goal,4);
  c.restore()
 }
 return {route,bind,advance,paint}
}
