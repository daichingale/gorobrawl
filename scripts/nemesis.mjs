// Each rival has an authored silhouette, relic, palette and headpiece.
export function nemesisArt(painted){
 const designs=[
 ['779ac5','16203b','wing','beak','rapier'],['ff9133','67252a','furnace','forge','hammer'],
 ['c4bd9c','414851','tower','keep','mace'],['9df6ff','544889','shard','veil','crystal'],
 ['ffbd58','553252','chain','cage','hook'],['efddff','513669','lunar','mitre','moon'],
 ['ed7060','472d41','hound','wolf','claw'],['ffe697','564225','lamp','hood','lantern'],
 ['c4ba99','40354c','book','beak','quill'],['9de9ff','2c5180','coffin','helm','spear'],
 ['ff9c47','6c2834','flame','fox','fan'],['eeb49a','4f3f64','masks','mask','wand'],
 ['f0c76c','663a33','bells','spire','bell'],['c0a5ff','372c55','organ','veil','baton'],
 ['ffb773','763d2b','arms','oni','fist'],['6be2d5','1a465c','sail','hat','anchor'],
 ['ff925b','282834','smoke','hood','axe'],['e74762','4f132d','bats','collar','scale'],
 ['ffd6f0','5a4262','doll','mask','puppet'],['ff5529','502321','bars','forge','brand'],
 ['a2f6cf','215349','crescent','fox','moon'],['efb17d','563426','smith','helm','hammer'],
 ['c1eb6d','334531','bull','bull','claw'],['fdeebe','423e58','oath','helm','great'],
 ['89d8ff','1c426c','rock','shard','fist'],['ffb9ce','382f4d','pelt','cat','hook'],
 ['80e3bc','255458','cage','beak','flute'],['ff9849','683528','tiger','cat','great'],
 ['c1f5ff','345778','ice','bear','mace'],['c9ed61','4b5434','insect','bug','wand'],
 ['b9dd80','474431','tree','bark','axe'],['aee7d2','22475d','gust','hat','scythe'],
 ['ebd7a3','524432','serpent','snake','fork'],['ffe09a','57402e','gear','cage','key'],
 ['96df54','285343','sack','goblin','club'],['ff6348','571831','demon','oni','trident'],
 ['ddf4ff','283147','tower','helm','great'],['ffaa45','522518','chain','wolf','hook'],['e2d5ff','382957','lunar','veil','moon'],
 ['ffa799','53132e','masks','mask','scythe'],['8abecb','1d2544','wing','beak','spear'],['ffce83','453060','gear','hood','key'],
 ["91cfff","202e67","tower","helm","spear"],
 ["ff7447","631421","chain","oni","great"],
 ["faf6dd","244848","masks","mask","rapier"],
 ["ffd985","38274c","wing","beak","quill"],
 ["ff7561","4c294a","sail","helm","halberd"],
 ["cedced","394466","hound","wolf","mace"],
 ["c3ef86","204a3b","shard","hood","fork"],
 ["71eaff","26367c","lunar","veil","lantern"],
 ["ff447e","351437","masks","hood","rapier"],
 ["9decff","163354","sail","helm","mace"]
 ];
 function draw(c,b,t,gate,ghost=false){
  if(!gate&&painted?.draw(c,b,t,ghost,"#"+designs[b.variant][0]))return;
  const [tint,dye,body,head,arm]=gate?['f4cd80','293c5e','gate','keep','halberd']:designs[b.variant];
  const ink='#090b19',hi='#'+tint,lo='#'+dye,ivory='#fceccb';
  const {sin,cos,PI}=Math;
  const a=b.attack,u=a?.age?a.age/a.len:0,w=a?.t?1-a.t/a.total:0,swing=sin(u*PI);
  const breath=sin(t*.064),walk=sin(t*.17)*Math.min(1,Math.abs(b.stride||0)*.36);
  function at(x,y,r,fn,k=1){c.save();c.translate(x,y);c.rotate(r);c.scale(k,1);fn();c.restore()}
  function shape(d,fill=lo,line=ink,width=2){
   const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}
   if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
  }
  function oval(x,y,rx,ry,f=hi,l=ink){c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2);if(f){c.fillStyle=f;c.fill()}if(l){c.strokeStyle=l;c.lineWidth=1.6;c.stroke()}}
  const sym=fn=>{for(const k of [-1,1])at(0,0,0,()=>fn(k),k)};
  const stone='M0 -17L10 -3 5 10 0 15 -8 7 -10 -3Z';
  const chime=()=>{oval(0,5,3,4);shape('M-8 5L-5 0Q-5 -14 0 -12Q6 -13 6 0L9 5Z',hi);shape('M-2 -7L-3 2',null,ivory,1)};
  const moon=()=>shape('M12 -20A22 22 0 1 0 17 17Q-18 18 12 -20Z',hi);
  function cog(n,r){
   for(let i=0;i<n;i++)at(0,0,2*PI*i/n,()=>{c.fillStyle=hi;c.fillRect(-4,-r-5,8,11)});
   oval(0,0,r,r,lo,hi);oval(0,0,r*.66,r*.66,ink,hi);oval(0,0,r*.24,r*.24)
  }
  function mask(){
   shape('M-13 -11L0 -15 13 -11 10 5 0 14 -10 5Z',ivory);
   shape('M-10 -4L-1 0 -6 2ZM10 -4L2 0 7 2Z',ink,null)
  }
  c.save();c.translate(b.x,b.y);c.scale(b.face*b.r/51,b.r/51);c.lineJoin='round';
  if(b.inv%6>2)c.globalAlpha*=.52;
  if(b.flash){oval(0,-45,40,42,"#fff2c44a",null)}
  const heavy=['gate','rock','bull','ice','smith','tower','furnace','tiger'].includes(body);
  const float=['lunar','shard','flame','book','lamp','organ','masks','serpent','insect','crescent'].includes(body);
  if(!float)sym(k=>at(12,-29,walk*k*.42,()=>shape('M-8 -2H7L6 18 14 23 12 29H-8L-5 12Z',lo,hi,1.4)));
  c.translate(-w*6+swing*6,-55+2*breath+6*w-(float?7+breath*3:0));c.rotate(w*-.13+swing*.23+(b.stun?-.25:0));
  // The outer contour reads even at the smallest battlefield scale.
  switch(body){
   case 'gate':case 'tower':case 'bars':
    sym(()=>shape('M7 6V-42H14V-32H20V-46H27V-32H34V-43H40V32L25 42Z',lo,hi));break;
   case 'wing':case 'pelt':case 'gust':
    for(let j=0;j<7;j++)at(-10,-12,-1.04-j*.32+breath*.08,()=>shape(body==='gust'?'M0 0Q45 -61 78 -22Q38 -35 0 10Z':'M0 0L17 -13Q45 -14 62 -32Q56 -9 38 -4L43 -1L3 8Z',lo,hi,1.2));break;
   case 'furnace':case 'flame':case 'smoke':
    for(let j=-3;j<=3;j++)at(j*10,11,sin(j+t*.1)*.22,()=>shape('M0 14Q-20 -9 -6 -40L0 -25Q12 -40 7 -66Q30 -26 8 -4Z',j%2?lo:hi,ink));break;
   case 'lunar':case 'crescent':
    at(-14,-9,body==='lunar'?1.4:0,()=>{c.scale(2.25,2.25);moon()});break;
   case 'shard':case 'rock':case 'ice':
    for(let j=-3;j<=3;j++)at(j*9,8,j*.26,()=>shape('M0 17L-12 -21 -5 -36 0 -65 14 -19Z M0 -65L2 -15 -9 -18Z',j%2?lo:hi,ivory,1));break;
   case 'smith':case 'arms':
    sym(()=>{for(let j=0;j<3;j++)at(11,-8,.89*j-.81+.15*sin(j+t*.08),()=>{
     shape('M0 -10L34 -6 48 -18 50 -7 33 9 0 11Z',lo,hi);oval(48,-13,10,10);
     if(body==='smith')shape('M36 -24V-37H61V-25H52V-11H46V-24Z',ink,hi)
    })});break;
   case 'gear':at(-9,-4,t*.016,()=>cog(14,45));break;
   case 'chain':case 'tiger':
    sym(()=>{for(let j=0;j<9;j++)oval(17+3*j,21+sin(j*.41+t*.035)*10-5*j,j%2?4:6,6,ink,hi)});break;
   case 'book':case 'sail':case 'coffin':
    at(-25,-6,-.32+breath*.06,()=>{shape(body==='sail'?'M-26 39L-7 -60 30 21Z':body==='book'?'M0 36L-34 21V-32L0 -20 32 -33V20Z':'M-14 -45H12L23 -26 15 40H-13L-23 -26Z',lo,hi);shape('M0 -32V30M-15 -15H15',null,ivory)});break;
   case 'masks':case 'doll':
    sym(k=>at(36,-18+sin(t*.07+k)*9,.36,()=>{if(body==='doll')shape('M0 -36V30M-14 17L16 23M-11 37L0 28 12 37',null,hi);mask()}));break;
   case 'bells':case 'organ':case 'cage':
    for(let j=-3;j<=3;j++)at(j*13,0,j*.1,()=>{shape('M-3 26V-44H4V23Z',lo,hi,1);if(body==='bells'&&j)at(0,-37+5*sin(j+t*.08),.25*breath,chime)});
    if(body==='cage')oval(0,-11,47,49,null,hi);break;
   case 'tree':case 'bull':
    sym(()=>shape('M9 -9L25 -47 21 -72 32 -51 45 -64 38 -42 54 -49 31 -29 19 4Z',lo,hi));break;
   case 'serpent':shape('M12 21Q-8 58 -45 28Q-60 6 -40 -19Q-61 39 -9 11Z',lo,hi);break;
   case 'sack':oval(-29,0,29,39,lo,hi);shape('M-38 -34L-49 -54 -19 -49 -27 -31Z',hi);break;
   case 'hound':case 'insect':case 'bats':case 'demon':case 'oath':
    sym(()=>at(14,-12,breath*.11,()=>shape(body==='insect'?'M0 10Q44 -83 44 -40Q37 3 0 10Z':'M0 4L37 -48 34 -29 55 18Q31 0 28 26Q15 3 0 21Z',lo,hi)));break
  }
  const fabric=c.createLinearGradient(-25,-18,25,31);
  fabric.addColorStop(0,hi);fabric.addColorStop(.27,lo);fabric.addColorStop(1,ink);
  shape(heavy?'M-34 -20L-8 -28 32 -18 37 9 25 37H-25L-39 9Z':float?'M-13 -23Q-22 14 -38 35L-18 31 -5 48 5 30 26 41 15 -21Z':'M-24 -18L18 -23 13 4 27 34 4 25 -9 36 -33 27 -15 9Z',fabric,ink,3);
  if(heavy)sym(()=>{oval(29,-12,16,17,lo,hi);shape('M15 -9L29 -28 45 -13 28 -17Z',hi)});
  // Individual insignia keep shared armour families distinguishable in close-ups.
  switch(body){
   case 'wing':case 'gust':case 'oath':case 'pelt':case 'sail':
    shape('M-25 -13L19 -6 8 6 -22 22 -11 7 -29 11 -11 -4Z',lo,hi);
    oval(9,0,4,5,ivory);break;
   case 'smith':case 'ice':case 'furnace':case 'tower':case 'gate':
    for(let j=-1;j<=1;j++)at(j*13,5,0,()=>shape('M-5 19V-6L0 -11 5 -6V19Z',ink,hi,1));
    break;
   case 'lunar':case 'crescent':case 'rock':case 'shard':
    shape('M-12 -12L0 20 12 -12 0 5Z',hi,null);at(0,3,t*.01,()=>{c.scale(.46,.58);shape(stone,ivory,ink)});break;
   case 'book':case 'coffin':case 'bars':case 'chain':
    shape('M-9 -11L0 27 10 -11M0 9V33',null,hi);
    oval(0,13,5,6,hi);oval(0,12,2,2,ink);break;
   case 'arms':case 'bull':case 'smoke':case 'bats':case 'tiger':
    sym(()=>shape('M-2 22L-17 -2 -23 -8 -3 1 1 8Z',lo,hi));
    oval(0,11,4,5,hi);break;
   case 'gear':at(0,9,-t*.04,()=>cog(8,10));break;
   case 'tree':case 'insect':case 'sack':case 'doll':
    shape('M-12 19L9 -15H17L-4 21Z',ink,hi);oval(-3,8,6,6);break;
   case 'demon':case 'hound':case 'masks':
    sym(()=>shape('M-17 -14L-2 4 -10 3 -4 18 -21 2Z',ink,hi,1.5));break;
   default:for(let i=0;i<3;i++)at(0,3+i*7,0,()=>shape('M-16 -6L0 3 16 -6',null,hi,1.4))
  }
  if(body==='furnace'||body==='lamp')oval(0,6,13,15,hi,ink);
  if(body==='flame'||body==='serpent')shape('M-18 -5L-10 10 -5 3 2 15 9 4 17 9 21 -8Z',ivory);
  if(body==='organ')shape('M-11 -17L0 -3 11 -17 15 7 0 17 -15 7Z',ink,hi);
  if(body==='tiger')sym(()=>shape('M12 1L36 -6 21 4 39 9 12 10Z',ink,null));
  at(2,-31,-.06-w*.18,()=>{
   if(head==='mask'){c.scale(1.5,1.5);mask();return}
   if(head==='beak'){shape('M-22 -9L0 -22 14 -13 37 13 9 6 -4 18 -21 5Z',ivory);shape('M6 -6L36 13 8 4Z',hi);oval(1,-5,6,5,ink);return}
   if(head==='hood'||head==='veil'||head==='mitre'||head==='spire'){
    shape(head==='mitre'?'M-21 15V-23L0 -46 20 -23V15Z':head==='spire'?'M-26 7L0 -52 27 7Z':'M-27 17Q-20 -27 4 -27Q20 -22 25 17L0 25Z',fabric,hi);
    oval(2,3,14,13,ink,null)
   }else if(['keep','forge','cage','helm','bark','shard'].includes(head)){
    shape(head==='shard'?'M-21 4L-4 -35 22 -4 9 21 -11 21Z':head==='keep'?'M-20 8V-29H-13V-20H-5V-32H5V-20H13V-29H20V8L0 20Z':'M-21 -11L-9 -24H11L21 -11V9L0 20 -21 10Z',fabric,hi);
    shape('M-17 -6H17V3H-17Z',ink);
    if(head==='forge'||head==='cage')for(let j=-2;j<=2;j++)shape('M'+j*6+' -13v22',null,hi,2);
    if(head==='helm')shape('M-5 -19Q-27 -65 -47 -15Q-26 -31 -4 -10Z',hi)
   }else{
    sym(()=>{if(head==='bear')oval(17,-15,10,10,lo,hi);
     else shape(['bull','oni'].includes(head)?'M8 -10Q36 -17 35 -44Q45 -5 12 1Z':head==='goblin'?'M8 1L47 -23 17 10Z':'M6 -7L22 -30 19 2Z',hi)});
    shape(head==='snake'?'M-27 -18L28 -15 12 20 -14 16Z':'M-23 -8L0 -21 23 -8 16 10 0 20 -16 10Z',head==='cat'&&body==='pelt'?ivory:fabric,ink);
    if(head==='hat')shape('M-32 -26L-13 -17 0 -33 13 -17 33 -26 22 -5H-22Z',lo,hi);
    if(head==='wolf'||head==='bear'){oval(11,9,16,9,ivory);oval(23,6,6,4,ink)}
    if(head==='wolf')at(-25,3,-.3,mask);
    if(head==='bug'){sym(()=>oval(11,-1,9,13,hi));return}
    if(head==='oni'||head==='snake'||head==='goblin')sym(()=>shape('M5 10L12 3 10 15Z',ivory))
   }
   sym(()=>shape('M2 0L15 -5 10 2Z',b.flash?'white':hi,ink,1))
  });
  if(gate){
   at(-27,7,walk*.06,()=>{
    shape('M-32 -40L0 -53 32 -40V23L0 52 -32 23Z',ink,hi,4);
    shape('M-24 19V-20Q0 -59 24 -20V19L0 40Z',lo,ivory);
    for(let j=-2;j<=2;j++)shape('M'+j*8+' -18v40l-3 -5',null,hi,3);
    shape('M-23 -9H23M-23 10H23',null,hi,3)
   })
  }
  at(heavy?37:24,4, .29-w*.8+1.56*swing+.06*breath,()=>{
   if(!['fist','claw','fan'].includes(arm))shape('M-2 29V-54H2V29Z',hi);
   at(0,-51,0,()=>{
    const shapes={rapier:'M0 -52L4 24H17V27H-16V24H-4Z',axe:'M-6 -12Q14 -2 27 -21Q36 3 23 23Q11 6 -6 12Z',halberd:'M0 -42L9 -11 22 -19 16 5 5 11 0 1 -15 14 -21 -12 -6 -6Z',spear:'M0 -37L10 0 0 14 -10 0Z',great:'M0 -40L11 -21 8 20 19 28 -19 28 -8 20 -11 -21Z',hammer:'M-22 -14H22V14H-22Z',hook:'M0 19Q-28 -25 9 -20L20 -5 6 -9Q-12 -8 0 19Z',scythe:'M-8 0Q36 -27 53 35Q29 4 -8 9Z',quill:'M0 22Q-23 -21 16 -34L10 -8 18 -10Z',lantern:'M0 -24L15 -9 9 18H-9L-15 -9Z',anchor:'M-18 -8L0 7 18 -8 24 -14Q25 34 -24 16L-26 -12Z',trident:'M-15 -27L-8 -3H-3L0 -33 4 -3H9L16 -27 19 2 0 15 -17 2Z',fork:'M-8 -21V0H6V-25H11V5L0 14 -12 5V-21Z',club:'M-7 19L-14 -9 -7 -22 12 -17 13 5 5 19Z'};
    if(shapes[arm])shape(shapes[arm],hi);
    else if(arm==='moon')moon();
    else if(arm==='bell'){c.scale(2,2);chime()}
    else if(arm==='key'){cog(7,14);shape('M0 12H14V19H0Z',hi)}
    else if(arm==='puppet'){shape('M-22 0H22M17 0V31',null,hi);at(17,36,.26*breath,mask)}
    else if(arm==='scale')sym(()=>{shape('M0 0H20V20',null,hi);oval(20,21,10,4)});
    else if(arm==='mace')cog(9,15);
    else if(arm==='brand')oval(0,0,15,15,ink,hi);
    else if(arm==='flute'||arm==='baton')rodTip();
    else if(arm==='wand'||arm==='crystal')shape(stone,hi);
    function rodTip(){oval(0,0,4,6);if(arm==='flute')for(let i=1;i<6;i++)oval(0,i*7,2,2,ink)}
   });
   if(arm==='fan')shape('M0 0L-9 -38Q28 -46 41 -9Z',hi);
   if(arm==='claw')for(let j=0;j<3;j++)at(j*6,0,.34,()=>shape('M0 2Q-5 -26 23 -30Q4 -19 4 2Z',ivory));
   oval(0,0,arm==='fist'?20:8,arm==='fist'?19:8,lo,hi)
  });
  c.restore()
 }
 draw.strike=painted?.strike;
 draw.warm=painted?.warm;
 draw.release=painted?.release;
 draw.color=id=>'#'+designs[id][0];
 return draw
}
