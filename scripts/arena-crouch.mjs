function crouchKind(f){
 if(['chain','limitblade','sloth','anteater','trickdog'].includes(f.role))return 'crawl';
 if(['rush','martial','flameform','wing','glider','tiger','morph','blood'].includes(f.role))return 'walk';
 return (f.size||1)<=.88?'flat':'low'
}
function crouchLevel(p){
 return p.ground&&!p.attack&&!p.dead&&!p.ledge&&!p.hold&&p.heldBy==null&&!p.guard&&!p.stun&&!p.dodge&&!p.throwAnim&&!p.hpBoss&&!p.legacyArena?(p.crouch||0)/4:0
}
function crouchStep(p,x,y){
 const down=p.ground&&y>.48&&!p.attack&&!p.dead&&!p.ledge&&!p.hold&&p.heldBy==null&&!p.guard&&!p.stun&&!p.dodge&&!p.throwAnim&&!p.hpBoss&&!p.landing;
 p.crouch=down?Math.min(4,(p.crouch||0)+1):0;
 if(!down)return;
 const crawl=['crawl','walk'].includes(crouchKind(p.f));
 p.vx=crawl?x*1.75:0;
 if(crawl&&x)p.face=Math.sign(x)
}
export function installCrouch(hook,client){
 hook('function hurtbox(p){',[crouchKind,crouchLevel,crouchStep].join('\n')+'\nfunction hurtbox(p){');
 hook('const pose=attackPose(p);',`const level=crouchLevel(p);
 if(level){
  const mode=crouchKind(p.f),ratio=mode==='flat'?.27:mode==='crawl'?.33:.62;
  const height=h*(1-level*(1-ratio)),radius=Math.min(r,height/2);
  const half=level*(mode==='crawl'?h*.51:mode==='flat'?r*.58:0)+r-radius;
  return {x:p.x,top:p.y-height+radius,bottom:p.y-radius,r:radius,half}
 }
 const pose=attackPose(p);`);
 // Extend the normal planar capsule; art depth and facing never narrow it.
 hook('function touches(h,p){',`function touches(h,p){
 if(p.royalBody){
  const x=Math.abs(h.x-p.x),y=p.y-h.y;
  const body=(half,low,high,r)=>Math.hypot(Math.max(0,x-half),y-clamp(y,low,high))<=h.r+r;
  if(p.royalBody==='beast'&&body(56,24,62,24))return true;
  if(p.royalBody==='knight'&&body(9,22,108,22))return true;
  if(p.royalBody==='abyss'&&(body(42,38,150,38)||body(12,154,222,41)))return true
 }`);
 hook('Math.hypot(h.x-b.x,h.y-py)<=h.r+b.r','Math.hypot(Math.max(0,Math.abs(h.x-b.x)-(b.half||0)),h.y-py)<=h.r+b.r');
 hook('airBrake(m,p)}','airBrake(m,p);crouchStep(p,x,y)}');
 hook('function respawn(m,p){','function respawn(m,p){p.crouch=0;');
 hook('p.hold={target:o.i,','p.crouch=o.crouch=0;p.hold={target:o.i,');
 hook('def.stun=a.roundKick?', 'def.crouch=0;def.stun=a.roundKick?');
 if(!client)return;
 hook('round(c,b.x-b.r,b.top-b.r,b.r*2,b.bottom-b.top+b.r*2,b.r,', 'round(c,b.x-b.r-(b.half||0),b.top-b.r,b.r*2+2*(b.half||0),b.bottom-b.top+b.r*2,b.r,');
 hook("$('moveTable').innerHTML='<table>",`const posture=crouchKind(FIGHTERS[i]);
 $('moveTable').innerHTML='<p>↓ '+(posture==='crawl'?'伏せる ／ 斜め下で匍匐前進':posture==='walk'?'しゃがみ歩き ／ 斜め下で移動':posture==='flat'?'ぺたんこしゃがみ':'しゃがみ')+'　・　↓＋弱で下弱</p><table>`);
}
