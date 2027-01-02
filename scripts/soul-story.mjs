// Runs only in the solo chronicle. Body indices stay stable for projectiles,
// grabs, twins and input histories. Stocks and human control travel together.
export function soulStory(step,cpu,FIGHTERS,brawlDisplayName,tone){
 function route(hero,available){
  const pool=available.filter(i=>i!==hero).slice(0,15);
  const foe=i=>pool[(hero*7+i)%pool.length];
  return [
   {id:foe(0),stage:0,name:'借りた声',seconds:10,
    line:'夜明けの王都。第七鐘がひとりでに鳴った。「こちらを向け」そう叫んだのは向こうの身体に宿った、あなた自身だった。',
    rule:'相手の身体から始まる。鐘で操作が交代。％は身体、残機は魂に残る。'},
   {id:foe(1),stage:4,name:'傷の記憶',seconds:12,
    line:'「その手で、私の娘を助けてくれ」。見知らぬ声に導かれた先で、少女は両手で耳を塞いでいた。鐘は傷の音を拾っている。',
    rule:'どちらが攻撃を当てても、鐘が１秒早まる。'},
   {id:foe(2),stage:5,name:'鐘守の娘',seconds:8,
    line:'「父さんの声が消える前に決めて」。少女の掌には赤い糸。断てば鐘は砕ける。結べば誰かが次の鐘守になる。',
    rule:'糸を断つと交換直後に両者の％が半減。結ぶと一戦に一度、ガードで交換を防げる。'},
   {id:foe(0),stage:6,name:'最後の一音',seconds:6,
    line:'最初の身体が、もう一度あなたの前に立つ。「この声を覚えているか」。娘の名を呼び続けた鐘守が、剣を抜いた。',
    rule:'最後の鐘は６秒ごと。'}
  ].map(node=>({...node,type:'duel',level:2}))
 }
 function bind(s,index,node,path){
  const [a,b]=s.duel.players;
  b.fighter=b.type; // The victory fanfare also needs a fighter ID when P2 wins.
  const enemyStocks=s.easy?1:index===3||s.hard?3:2;
  b.lives=enemyStocks;
  s.boss.maxLives=enemyStocks;
  const period=node.seconds*60;
  const link=s.link={seat:0,index,path,period,left:period,flash:0,blocked:false,
   anchor:path==='tie',hits:0};
  // Easy mode's power modifier belongs to the CPU, never to a borrowed body.
  if(s.easy){
   link.full=[a.f,FIGHTERS[b.type]];
   link.soft=[{...a.f,power:a.f.power*.8},b.f];
  }
  if(!index)exchange(s);
  sync(s);
  return s
 }
 function exchange(s){
  const l=s.link,[a,b]=s.duel.players;
  [a.lives,b.lives]=[b.lives,a.lives];
  l.seat=1-l.seat;

  if(l.path==='cut')for(const p of [a,b])p.damage=Math.floor(p.damage/2);
  l.flash=48
 }
 function sync(s){
  const m=s.duel,l=s.link,p=m.players[l.seat],q=m.players[1-l.seat];
  if(l.full){
   // Preserve transformed forms. A respawn restores the base fighter.
   if(p.f===l.soft[p.i])p.f=l.full[p.i];
   if(q.f===l.full[q.i])q.f=l.soft[q.i]
  }
  s.players[0]=p;
  s.frame=m.frame;s.remaining=m.left;
  s.boss.damage=q.damage;s.boss.lives=q.lives;
  s.boss.name=brawlDisplayName(q.f);
  if(m.over)s.status=m.winner===l.seat?'won':'lost';
  s.event=m.count?'':l.flash?(l.blocked?'結び守り':'魂交換')+'　自分は P'+(l.seat+1):
   '次の鐘　'+Math.ceil(l.left/60)+'秒'+(l.anchor?'　守り ◆':'')
 }
 function advance(s,i){
  if(s.status!=='running')return;
  const m=s.duel,l=s.link,p=m.players[l.seat],q=m.players[1-l.seat];
  const bot=cpu(m,q,p,s.level),frame=m.frame;
  step(m,l.seat?[bot,i]:[i,bot]);
  if(!m.over&&!m.count&&frame!==m.frame){
   if(l.flash)l.flash--;
   const hits=p.stats.hits+q.stats.hits;
   if(l.index===1&&hits>l.hits&&l.left>120)l.left=Math.max(120,l.left-60*(hits-l.hits));
   l.hits=hits;
   if(l.left>0)l.left--;
   if(!l.left&&!p.dead&&!q.dead&&!p.hold&&!q.hold&&!m.freeze){
    l.blocked=l.anchor&&!!p.guard;
    if(l.blocked){l.anchor=false;l.flash=48}
    else exchange(s);
    l.left=l.period;
    tone(660,.18)
   }
  }
  sync(s)
 }
 function paint(s,c,quiet){
  const m=s.duel,l=s.link,p=s.players[0],q=m.players[1-l.seat];
  if(m.count||m.over||p.dead)return;
  const scale=960/(m.stage.width||960),x=p.x*scale,y=(p.y-38)*scale;
  const warning=l.left<=120;
  const color=warning?'#ffdb83':'#8bfff0';
  c.save();
  if(!quiet&&!q.dead&&(warning||l.flash&&!l.blocked)){
   const pulse=l.flash?l.flash/48:1-l.left/120;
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
  c.fillRect(tx-43,ty+15,86*l.left/l.period,4);
  c.restore()
 }
 return {route,bind,advance,paint}
}
