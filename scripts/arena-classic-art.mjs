// Original Arena character designs. Drawing only: combat stats and network IDs stay intact.
export const classicEquipment=Object.freeze({
 rush:'双短剣',ranged:'火種の杖',power:'大斧',trap:'晶律の三叉杖',grappler:'鎖の籠手',phase:'月箒',
 morph:'獣牙の槍／獣爪',charge:'光砲',command:'鎖刃のムチ',wing:'蒼翼ブーメラン',duet:'灯籠杖',
 relay:'霧灯杖・錆筒・疾輪',chain:'細身の刺剣',resonance:'共鳴球',martial:'武術の拳',glider:'風帆と舵刃',
 trickdog:'影の牙と輪',blood:'灰血の鎌',dual:'姉の竹刀・妹の短杖',flameform:'焔の拳',relic:'聖遺物の鎖球',
 limitblade:'月鋼の大剣',threshold:'異界の触腕',oath:'契約球',harvest:'鉱晶のつるはし'
});
export function applyClassicArt(html){
 const marker=' switch(f.role){';
 if(!html.includes(marker))throw Error('Classic art marker missing');
 // Static portrait fit differs from battle camera: keep helmets, tails and weapon tips inside cards.
 const scaleMarker='scale*=p.f?.size||p.size||1;';
 if(!html.includes(scaleMarker))throw Error('Avatar scale marker missing');
 html=html.replace(scaleMarker,scaleMarker+"if(!p.f?.arenaNew&&p.type==null&&c.canvas?.width<=350)scale=Math.min(scale,(y-4)/105,(x-3)/65,(c.canvas.width-x-3)/65);");
 html=html.replace('function avatar(c,p,x,y,scale=1,face=p.face,frame=0,pose=true){', 'const ARENA_EQUIPMENT='+JSON.stringify(classicEquipment)+';\n'+arenaPortrait.toString()+'\nfunction avatar(c,p,x,y,scale=1,face=p.face,frame=0,pose=true){');
 const oldGroups="if(f.role==='morph'){avatar(c,{f,face:1},43,104,1.02,1);avatar(c,{f:NOVA_BEAST,face:1},137,104,.91,1)}else if(f.role==='relay'){for(let j=0;j<3;j++)avatar(c,{f:RELAY_FORMS[j],relay:j,face:1},32+j*58,103,.76,1)}else avatar(c,{f,face:1},91,104,1.10,1)";
 if(!html.includes(oldGroups))throw Error('Roster art marker missing');
 html=html.replace(oldGroups,"if(['morph','relay','dual'].includes(f.role))arenaPortrait(c,i,180,110);else avatar(c,{f,face:1},91,104,1.10,1)");
 return html.replace(marker,`
 // Arena-specific silhouettes. Keep the original fallback for unknown roles.
 {
  const role=f.role,cloth=(...colors)=>G(-92,0,...colors),skin='#e8c9a4',steel='#cbd6dc',brass='#c5a26b';
  const poly=(points,color,outline=edge,w=2)=>S(points.map((p,i)=>[i?'L':'M',...p]).concat([['Z']]),color,outline,w);
  const stroke=(x1,y1,x2,y2,col,w=5)=>{D(x1,y1,x2,y2,edge,w+3);D(x1,y1,x2,y2,col,w)};
  const boot=(xx,yy,col,w=7)=>{foot(xx,yy,col,w);D(xx-w/2,yy-4,xx+w/2,yy-4,'#b6a58e',1)};
  const stance=(col,w=7,span=12)=>{if(rig)return planted(col,w,span);limb(-7,-25,-span+walk,-4,col,w);limb(8,-25,span-walk,-4,col,w);boot(-span+walk,-3,col,w);boot(span-walk,-3,col,w)};
  const faceAt=(x,y,w,h,col=skin,hair='#463b42')=>{E(x,y,w,h,col);E(x-5,y-2,2.2,3.2,edge,null,0);E(x+6,y-2,2.2,3.2,edge,null,0);D(x+1,y+6,x+5,y+6,'#9c6762',1.3);};
  const belt=(y=-23,x=0,w=16)=>{stroke(x-w,y,x+w,y,'#695649',4);E(x,y,4,3,brass)};
  const support=(sx,sy,x,y,col,w)=>{
   const tx=x+(rig?.offX||0),ty=y+(rig?.offY||0);
   limb(sx+22*(rig?.crossPunch||0),sy,tx,ty,col,w);return [tx,ty]
  };
  const wrist=(sx,sy,ix,iy,color,w=6)=>{let hx=active?ax:ix,hy=active?ay:iy;if(rig)[hx,hy,sx]=grip(sx,sy,ix,iy);limb(sx,sy,hx,hy,color,w);E(hx,hy,w*.67,w*.6,color);return [hx,hy]};
  const jewel=(x,y,col=f.color,s=4)=>gem(x,y,s,col);
  const scarf=(col,xx=-12,yy=-44)=>{poly([[xx-4,yy-5],[xx+17,yy-3],[xx+15,yy+5],[xx-3,yy+5]],col);poly([[xx,yy],[xx-15-walk,yy+14],[xx-28-walk,yy+13],[xx-15-walk,yy+4]],col)};
  const withWeapon=(h,rest,fn,angle=aim)=>{if(grab)return;c.save();c.translate(h[0],h[1]);c.rotate(rig?rest+(angle-rest)*rig.weight:active?aim:rest);fn();c.restore()};
  const swordShape=(length,width,col=steel)=>{stroke(-12,0,5,0,'#76584a',5);poly([[3,-width-2],[8,-width],[8,width],[3,width+2]],brass);poly([[8,-width],[length-7,-width*.65],[length,0],[length-7,width*.65],[8,width]],col);D(10,0,length-5,0,'#687883',1.5)};
  const pole=(lo,hi,col='#9d8161')=>stroke(lo,0,hi,0,col,4.5);
  const blade=(len=30,col=steel)=>{swordShape(len,4.5,col)};
  const fork=()=>{pole(-36,24,'#6e8796');stroke(20,-9,20,9,brass,3);for(const yy of [-9,0,9]){stroke(20,yy,35,yy,'#9ce2e6',3.5);poly([[35,yy-3],[41,yy],[35,yy+3]],'#d6f3f1')}};
  const orb=(x,y,r,col=f.color)=>{E(x,y,r,r,G(y-r,y+r,'#fff2bc',col,'#414d63'),edge,2);E(x-3,y-4,Math.max(2,r*.28),Math.max(2,r*.2),'#fdf6dd',null,0)};
  const lantern=()=>{pole(-37,27);poly([[26,-10],[35,-14],[44,-9],[44,9],[35,14],[26,10]],brass);E(35,0,7,9,'#ffe2a0','#594c45',1);D(35,-9,35,9,'#916e47',1.6)};
  const rapier=()=>{stroke(-11,0,8,0,'#94715d',4);E(6,0,8,10,brass);E(10,0,5,6,'#212a35');poly([[11,-2],[49,-1],[55,0],[49,1],[11,2]],steel);D(12,-1,49,-.5,'#fff4d9',1)};
  const bumerang=()=>{poly([[-12,-3],[-5,-17],[11,-24],[30,-15],[18,-11],[5,-13],[8,5],[1,20],[-5,10]],'#a4d9e7');D(-4,-11,17,-17,'#edf5ec',2);D(0,4,3,11,'#587b8a',2)};
  const bamboo=()=>{stroke(-12,0,43,0,'#e6c78b',5);stroke(-12,0,6,0,'#6a687d',6);E(6,0,3,8,brass);for(let i=13;i<40;i+=9)D(i,-2,i,2,'#9b7953',1.6);D(42,-2,43,2,'#b19360',2)};
  const crown=(y=-85,col=brass)=>poly([[-20,y+6],[-23,y-8],[-11,y-2],[-3,y-14],[5,y-2],[18,y-8],[20,y+6]],col);
  const glove=(x,y,w,col)=>{E(x,y,w,w*.87,col);D(x-w*.6,y-3,x+w*.6,y-3,'#d8c5a8',1.7);D(x+w*.15,y-6,x+w*.15,y+5,edge,1.2)};
  const robe=(col,hem=22)=>poly([[-13,-49],[13,-49],[20,-22],[hem,-5],[-hem,-5],[-20,-22]],col);
  let found=true;
  switch(role){
   case 'rush':{ // Wind runner, long scarf and paired daggers.
    const green=cloth('#6fa990','#2d655e','#223b42');stance('#3f5660',6,15);
    poly([[-14,-50],[9,-48],[13,-25],[-3,-16],[-18,-28]],green);belt(-25,0,13);
    poly([[-24,-67],[-22,-79],[-9,-89],[8,-84],[17,-72],[14,-55],[-2,-47],[-20,-53]],'#344f58');
    poly([[-20,-72],[-8,-85],[3,-79],[15,-87],[17,-69],[7,-60],[-8,-60]],'#95c2b1');
    poly([[-13,-66],[13,-68],[10,-59],[-10,-58]],skin);
    eyes(-6,-64,7,-64,'#253f44',3.8);
    poly([[-18,-59],[14,-58],[11,-48],[-3,-43],[-18,-49]],'#274e52');
    scarf('#73bda6',-12,-47);const rear=support(-12,-38,-25,-25,'#50796f',5);withWeapon(rear,2.7,()=>blade(27),Math.PI-aim);
    withWeapon(wrist(9,-37,20,-29,'#5e9381'),.45,()=>blade(31,'#e9e5ce'));break}
   case 'ranged':{ // Flame keeper with round hat, apron and glowing staff.
    stance('#796047',6,11);robe(cloth('#bc8254','#896348','#4a3840'),21);
    poly([[-13,-43],[10,-43],[15,-11],[-15,-11]],'#c8ab83');belt(-28,0,15);E(-12,-21,4,6,'#9e6547');
    E(0,-65,17,20,skin);E(-5,-64,2.5,3,edge,null,0);E(6,-64,2.5,3,edge,null,0);E(1,-55,6,3,'#985a46');poly([[-17,-72],[-19,-61],[-12,-58],[-12,-72]],'#a67854');poly([[12,-72],[19,-71],[18,-59],[13,-58]],'#a67854');
    E(0,-77,32,7,'#543b39');poly([[-20,-77],[-16,-91],[13,-93],[21,-77]],'#93623f');D(-19,-80,20,-80,'#dfb777',4);jewel(8,-81,'#ffd28c',4);
    support(-13,-42,-18,-25,'#b77c52',7);withWeapon(wrist(12,-40,24,-31,'#a87855'),-1.27,()=>{pole(-38,29);E(28,0,11,9,brass);orb(32,0,9,'#ffb458');poly([[39,-6],[53,0],[39,6]],'#ffd897')});break}
   case 'power':{ // Mountain executioner, horned angular helm and enormous axe.
    const slate=cloth('#9ba7b0','#5c6982','#283449');stance('#596474',10,19);
    poly([[-24,-52],[25,-52],[35,-34],[25,-11],[-25,-11],[-35,-35]],slate);
    poly([[-34,-49],[-17,-56],[-10,-33],[-33,-27],[-41,-38]],steel);
    poly([[13,-55],[33,-51],[42,-37],[28,-28],[15,-36]],'#a7b3bf');
    poly([[-25,-60],[-20,-82],[0,-89],[21,-82],[26,-60],[12,-47],[-12,-47]],slate);
    poly([[-17,-78],[-31,-96],[-30,-75],[-21,-61]],'#e0d1a9');poly([[17,-78],[31,-96],[30,-75],[21,-61]],'#e0d1a9');
    poly([[-21,-66],[22,-66],[17,-55],[-16,-56]],'#1d2a34');D(-14,-62,13,-62,'#b9e3ee',3);D(0,-85,0,-68,steel,2);
    belt(-21,0,21);jewel(0,-34,'#d1e4e9',5);
    glove(...support(-17,-38,-26,-26,slate,9),11,slate);withWeapon(wrist(18,-35,26,-23,slate,10),-1.10,()=>{pole(-22,34);S([['M',11,-5],['L',18,-13],['Q',35,-36,48,-26],['Q',43,-13,41,-1],['Q',46,11,48,26],['Q',33,35,18,13],['L',11,5],['Z']],steel);S([['M',18,-6],['Q',32,-22,42,-23],['Q',35,0,42,23],['Q',29,18,18,6],['Z']],'#75869b');trace([['M',43,-24],['Q',36,0,43,24]],'#f4e9d0',2)});break}
   case 'trap':{ // Crystal engineer, spectacles, tool harness, three-prong tuning fork.
    const blue=cloth('#688aab','#3d5778','#263243');stance('#415269',6,13);robe(blue,18);
    poly([[-21,-51],[10,-51],[20,-31],[6,-18],[-21,-28]],'#71899f');D(-10,-47,10,-23,'#bfad8b',4);belt(-23,0,18);
    E(0,-65,17,18,skin);poly([[-19,-66],[-20,-79],[-8,-88],[9,-87],[19,-78],[18,-66],[6,-72],[-12,-70]],'#929cad');
    E(-8,-65,8,7,'#5c7488',brass,2);E(8,-65,8,7,'#5c7488',brass,2);D(-1,-65,1,-65,brass,2);E(-10,-67,3,2,'#b7f0f1',null,0);E(6,-67,3,2,'#b7f0f1',null,0);
    E(-20,-27,6,9,'#667d8f');jewel(-20,-28,'#9de3f1',5);withWeapon(wrist(11,-36,21,-30,'#7592ad'),-1.12,fork);break}
   case 'grappler':{ // Bare-armed jailbreaker with a chain belt and articulated fists.
    const red=cloth('#bc7868','#854652','#432e3c');stance('#76635a',9,20);
    E(0,-33,23,23,red);poly([[-22,-49],[-10,-54],[-4,-21],[-17,-16]],'#c2a18c');poly([[10,-54],[22,-49],[17,-16],[4,-21]],'#c2a18c');
    E(0,-65,22,21,'#b98b68');poly([[-22,-70],[-20,-82],[-11,-88],[7,-86],[19,-79],[21,-69],[10,-73],[-9,-73]],'#62463c');D(-19,-70,19,-70,'#8e414c',6);
    eyes(-7,-63,8,-63,edge,4);D(-6,-53,7,-53,'#613c3a',2);E(-21,-66,4,5,brass);
    belt(-18,0,20);for(let i=-15;i<=15;i+=10)E(i,-18,6,3,'#71575d',steel,1.3);
    glove(...support(-19,-38,-31,-27,skin,12),14,'#7b7787');const h=wrist(18,-38,31,-27,'#b98b68',12);glove(...h,15,'#9c8b83');break}
   case 'phase':{ // Moon dancer on a brush, with long silver hair and a floating hem.
    const violet=p.phase==='anchor'?cloth('#e1a88c','#885a6e','#583953'):cloth('#d8cde9','#8d83c2','#4f4f83');
    const float=pose&&!p.ground?Math.sin(frame*.18)*2:0;
    poly([[-18,-66],[-23,-84],[-9,-96],[9,-96],[22,-83],[24,-47],[32,-24],[16,-31],[6,-52],[-9,-38],[-29,-27]],'#c7cfec');
    poly([[-11,-49],[10,-49],[16,-32],[33,-11],[15,-15],[4,-4],[-5,-16],[-28,-8],[-18,-27]],violet);
    D(-9,-39,10,-39,'#e5cfe6',3);faceAt(0,-66,15,17,'#f0d4cb');poly([[-19,-71],[-15,-88],[5,-91],[19,-79],[12,-64],[7,-76],[-6,-68],[-11,-64]],'#e6e0f5');
    poly([[-13,-82],[-20,-92],[-12,-89],[2,-84],[14,-91],[12,-83],[3,-78]],brass);jewel(1,-84,'#eef3ff',3);
    c.save();c.translate(0,float);withWeapon(wrist(10,-41,14,-32,'#c1b1db',5),.15,()=>{pole(-42,27,'#927b77');poly([[18,-5],[29,-11],[50,-13],[52,12],[29,10],[18,5]],'#c7a56f');for(let j=-8;j<=8;j+=4)D(31,j*.6,48,j,'#8d7659',1.5)});c.restore();break}
   case 'morph':{ // Spear-bearing forest warden; distinct horned beast when transformed.
    if(beast){
     const ember=cloth('#d08f65','#95534d','#472d43');stance('#76524d',10,20);
     for(const side of [-1,1]){c.save();c.scale(side,1);poly([[-12,-43],[-48,-83],[-57,-52],[-45,-57],[-43,-32],[-29,-43],[-20,-20]],ember);D(-16,-43,-48,-78,'#e0aa78',2);c.restore()}
     E(0,-38,25,31,ember);poly([[-26,-63],[-31,-94],[-15,-78],[0,-85],[16,-77],[30,-96],[26,-61],[16,-48],[-17,-48]],'#bd8b73');
     poly([[-20,-68],[20,-69],[13,-48],[-11,-48]],'#392a38');eyes(-8,-62,9,-62,'#ffc17e',5);
     const h=wrist(18,-37,25,-25,'#aa795d',11);for(let j=-1;j<=1;j++)stroke(h[0]+3,h[1]+j*5,h[0]+15,h[1]+j*7,'#e9c7aa',3);break;
    }
    const forest=cloth('#83a995','#436d64','#273f4b');stance('#4b6562',7,14);
    poly([[-16,-51],[15,-49],[20,-32],[8,-12],[-14,-14],[-22,-32]],forest);poly([[-23,-48],[-34,-38],[-23,-22],[-9,-40]],'#b4c7a5');
    E(0,-65,19,19,'#b7cbb6');poly([[-18,-70],[-32,-89],[-12,-83],[-7,-73],[7,-78],[24,-86],[19,-65],[10,-49],[-7,-50]],'#79978d');
    poly([[-10,-69],[16,-70],[22,-60],[8,-51],[-10,-55]],'#e6dac1');eyes(-6,-62,8,-62,'#34544c',3.5);jewel(0,-46,'#c8ebca',4);
    withWeapon(wrist(12,-37,23,-31,'#83ad94',7),-.95,()=>{pole(-32,29);poly([[23,-6],[38,-7],[56,0],[38,7],[23,6]],'#c1e9d3');D(29,0,49,0,'#6e9e91',1.7)});break}
   case 'charge':{ // Lantern artillery, a round diving helmet and a luminous cannon.
    const warm=cloth('#dfb27a','#9c634f','#5b3548');stance('#7a5a5e',8,13);robe(warm,21);E(-16,-37,8,13,'#d5ac65');
    E(0,-65,23,24,brass);E(0,-64,17,17,'#35414c');E(-6,-69,9,5,'#7696a0',null,0);eyes(-7,-62,8,-62,'#ffe3ad',5);E(-24,-65,6,9,'#c3a06f');jewel(0,-87,'#ffda84',5);
    belt(-24,0,16);withWeapon(wrist(11,-38,23,-31,'#b3866c',9),-.18,()=>{poly([[-8,-12],[21,-14],[37,-9],[37,9],[21,14],[-8,12]],brass);E(37,0,6,10,'#273742');E(34,0,3,6,(p.energy||0)>40?'#fff0b0':'#a97c51');D(3,-9,29,-8,'#f3d6a0',2)});break}
   case 'command':{ // Broad witch hat and ornate chain-whip; actual long-tip action stays legible.
    const purple=cloth('#b69bc8','#66507c','#332d50');stance('#554969',6,11);robe(purple,27);
    poly([[-15,-51],[-30,-40],[-16,-17],[1,-31],[18,-14],[29,-41],[14,-51]],'#8566a3');jewel(0,-31,'#ddbcff',5);faceAt(0,-64,16,16,'#d7bbc6');
    poly([[-19,-73],[-15,-47],[-23,-43],[-25,-64]],'#735e8a');E(0,-77,37,6,'#564369');
    poly([[-23,-78],[-12,-102],[5,-91],[18,-93],[12,-84],[21,-78]],'#987bb3');D(-18,-81,16,-81,'#dbb2da',3);jewel(-6,-82,'#e6c7f5',4);
    const h=wrist(10,-36,21,-25,'#ad8fb9',6);
    if(!grab){const length=a?.tip?Math.min(151,Math.max(50,35*f.reach+(a.reachOffset||0))):40;const t=rig?(.58+(aim-.58)*rig.weight):active?aim:.58,ex=h[0]+Math.cos(t)*length,ey=h[1]+Math.sin(t)*length;
     stroke(h[0]-4,h[1]+2,h[0]+5,h[1]-1,brass,5);trace([['M',h[0],h[1]],['Q',h[0]+(ex-h[0])*.38,h[1]+(ey-h[1])*.3+16,ex,ey]],edge,5.5);trace([['M',h[0],h[1]],['Q',h[0]+(ex-h[0])*.38,h[1]+(ey-h[1])*.3+16,ex,ey]],'#d7b6e7',3);
     for(let i=1;i<6;i++){let u=i/6;E(h[0]+(ex-h[0])*u, h[1]+(ey-h[1])*u+Math.sin(Math.PI*u)*7,2.5,2,'#af8dba',edge,1)}
     jewel(ex,ey,'#eacdf7',4)}break}
   case 'wing':{ // Feathered sky courier with swept crest and boomerang.
    const sky=cloth('#afdae8','#5c8aaf','#2e4869');const flutter=pose&&!p.ground?Math.sin(frame*.4)*5:0;
    for(const d of [-1,1]){c.save();c.scale(d,1);poly([[-8,-49],[-32,-77-flutter],[-55,-73-flutter],[-44,-55],[-57,-47],[-35,-39],[-48,-30],[-22,-27]],sky);D(-13,-48,-46,-69-flutter,'#d9ebea',2);D(-17,-40,-43,-46,'#bfdbe5',2);c.restore()}
    stance('#668ba3',5,10);poly([[-12,-48],[13,-48],[16,-20],[0,-11],[-16,-21]],sky);
    poly([[-17,-67],[-20,-81],[-4,-78],[10,-95],[13,-79],[21,-65],[11,-50],[-10,-51]],'#edf1e2');
    poly([[-15,-68],[17,-70],[13,-56],[-11,-55]],'#35536a');eyes(-6,-64,7,-64,'#d1f7ee',4);scarf('#8ac6d5',-8,-46);
    withWeapon(wrist(9,-35,23,-25,'#82a8b7',5),.25,bumerang);break}
   case 'duet':{ // Lamp pilgrim wearing a pointed tall hood and carrying a lantern; spirit stays nearby.
    const tan=cloth('#cdb78e','#8b6d58','#4b4149');stance('#75634d',5,11);robe(tan,25);
    poly([[-20,-54],[-25,-66],[-6,-103],[6,-89],[23,-66],[19,-54],[0,-46]],tan);
    E(0,-65,12,15,'#3e3540');E(0,-65,6,9,'#f8cc91',null,0);E(0,-68,3,4,'#fff2c5',null,0);D(-12,-82,-3,-96,'#e2c49a',2);D(-12,-40,-20,-12,'#d8b58d',2);
    withWeapon(wrist(12,-36,22,-31,'#b69b7a',6),-1.25,lantern);if(!p.companion?.split&&!p.companion?.cool){orb(-31,-57,8,'#ffc17a');poly([[-39,-53],[-32,-44],[-25,-54]],'#f3c692')}break}
   case 'relay':{ // Three sibling incarnations with different bodies and equipment.
    const form=p.relay??(f.style==='swift'&&f.color==='#93e3e0'?2:f.color==='#c8b288'?1:0);
    if(form===1){stance('#82796f',10,15);poly([[-27,-50],[27,-50],[30,-18],[-30,-18]],'#808c93');E(0,-65,22,21,'#c2ab82');poly([[-23,-70],[-16,-88],[16,-88],[23,-70],[19,-59],[-20,-59]],'#777a7a');E(0,-68,15,6,'#273a42');D(-11,-67,11,-67,'#eac897',2);withWeapon(wrist(18,-36,25,-29,'#aa9980',10),0,()=>{poly([[-6,-9],[32,-9],[35,0],[32,9],[-6,9]],'#a7a09a');E(35,0,6,8,'#35434a')});}
    else if(form===2){stance('#447783',5,14);poly([[-13,-47],[12,-47],[20,-25],[0,-14],[-20,-25]],'#47979b');poly([[-27,-66],[-2,-91],[27,-66],[1,-45]],'#a5dad8');E(1,-65,14,8,'#2f5d68');eyes(-6,-65,8,-65,'#e5fcdf',4);const h=wrist(9,-36,22,-29,'#6ca9a7',6);E(h[0]+9,h[1],16,16,'#3e6477','#9bdddc',3);E(h[0]+9,h[1],8,8,'#b3e0d6','#2f6470',2);}
    else {stance('#8e6b84',5,9);robe(cloth('#c5a3bc','#785b80','#3d374e'),24);poly([[-27,-70],[-20,-82],[-2,-93],[21,-82],[27,-70],[11,-66],[-10,-66]],'#b788b0');E(0,-65,15,13,'#dfc8cf');eyes(-6,-64,7,-64,'#64465c',3);withWeapon(wrist(10,-38,22,-30,'#b891aa',5),-1.1,()=>{pole(-35,26);orb(29,0,10,'#eab3d1')})}break}
   case 'chain':{ // Flying fencer, plumed hat, striped trousers and needle rapier.
    const rose=cloth('#c885a6','#925270','#47334e');stance('#ddd1b9',6,16);poly([[-15,-49],[13,-49],[17,-27],[8,-12],[-10,-17],[-20,-31]],rose);belt(-27,0,15);
    E(0,-65,17,19,skin);poly([[-17,-68],[-18,-48],[-8,-50],[-3,-63]],'#664659');E(0,-78,28,6,'#643c58');poly([[-15,-78],[-9,-90],[13,-89],[18,-78]],'#a75f7d');trace([['M',-9,-87],['Q',-25,-100,-44,-90],['Q',-30,-77,-12,-83]],'#e9c7d4',4);
    eyes(-6,-64,8,-64,'#51384c',3.8);scarf('#e3c3bd',-9,-45);support(-12,-39,-22,-38,'#b47890',6);
    withWeapon(wrist(12,-39,23,-31,'#c38aa2',6),.13,rapier);break}
   case 'resonance':{ // Crystalline monk with a levitating resonance ball.
    const ice=cloth('#a4d7ea','#5a91bd','#304a76');stance('#577ba3',6,12);robe(ice,18);
    poly([[-22,-52],[-28,-35],[-17,-26],[-5,-43],[8,-43],[18,-26],[28,-37],[20,-52]],'#6da7c8');
    poly([[-21,-61],[-17,-81],[0,-94],[16,-82],[24,-60],[9,-45],[-8,-46]],'#a7def0');
    poly([[-16,-65],[0,-84],[15,-65],[0,-50]],'#3b739a');jewel(0,-66,'#edfbfa',7);D(-16,-53,-9,-49,'#f0f9f2',1.5);
    const h=wrist(11,-35,21,-27,'#7fc4dc',5);orb(h[0]+8,h[1]-4,13,'#79d4ed');for(let i=0;i<3;i++){const t=i*2.1+frame*.035;jewel(h[0]+8+Math.cos(t)*19,h[1]-4+Math.sin(t)*16,'#c8f6ff',2.5)}break}
   case 'martial':{ // Disciplined martial artist, bare head, tied sash, wrapped fists.
    stance('#d1b798',8,17);poly([[-19,-48],[17,-48],[21,-17],[-21,-17]],'#b3a087');poly([[-16,-47],[1,-27],[17,-48],[15,-21],[-12,-22]],'#ece0bc');D(-14,-25,15,-25,'#543c49',6);poly([[-2,-25],[11,-10],[16,-15],[5,-25]],'#674d4e');
    faceAt(0,-65,19,21,'#c5946b');poly([[-19,-70],[-18,-84],[-8,-87],[-4,-96],[4,-89],[15,-86],[20,-71],[10,-74],[-10,-74]],'#52443d');D(-18,-72,18,-72,'#d6b781',5);poly([[-18,-71],[-35,-62],[-32,-56],[-15,-65]],'#cdb384');
    glove(...support(-13,-39,-24,-34,skin,10),10,'#e2cba6');const h=wrist(12,-39,26,-28,skin,10);glove(...h,11,'#e2cba6');break}
   case 'glider':{ // Sailor with triangular sail, little tricorn and rudder knife.
    const navy=cloth('#829bb9','#475f84','#30354f');const span=p.glide?52:38;
    poly([[0,-56],[-span,-67],[-span-10,-27],[-15,-34],[0,-21],[15,-34],[span+10,-27],[span,-67]],'#789bbb');D(-span,-60,0,-28,'#cfdbdc',2);D(span,-60,0,-28,'#cfdbdc',2);D(0,-59,0,-24,'#b9a98a',3);
    stance('#3d5473',6,13);poly([[-13,-49],[12,-49],[18,-20],[-17,-20]],navy);belt(-24,0,14);
    faceAt(0,-65,17,17,'#c9a892');poly([[-29,-79],[-16,-77],[-8,-88],[7,-87],[17,-78],[28,-81],[21,-69],[-21,-69]],'#344b71');D(-17,-72,19,-72,'#d4c1a0',2);jewel(1,-77,'#a8dce8',3);
    if(rig&&a?.boltStyle==='arrow'&&rig.weight>.1){
     const [x,y]=wrist(11,-37,23,-29,'#8093b4',6);
     c.save();c.translate(x,y);c.rotate(aim);
     const draw=-12-23*rig.load;
     trace([['M',-12,-29],['Q',13,0,-12,29]],brass,4);
     trace([['M',-12,-29],['L',draw,0],['L',-12,29]],'#f3e7d0',1.4);
     if(a.t<a.start){stroke(draw,0,draw+51,0,steel,2);poly([[draw+50,-4],[draw+58,0],[draw+50,4]],brass)}
     c.restore();limb(-10,-39,x+draw*Math.cos(aim),y+draw*Math.sin(aim),'#8093b4',6);break
    }
    withWeapon(wrist(11,-37,23,-29,'#8093b4',6),.25,()=>{pole(-13,12);poly([[10,-5],[28,-11],[36,0],[28,11],[10,5]],'#a9c8db')});break}
   case 'trickdog':{ // Shadow hound with recognizable snout, tail, collar and four moving paws.
    const black=cloth('#7a555e','#433544','#282630');const t=rig?rig.run*9*Math.sin(rig.phase)+rig.weight*7:moving?walk:0;
    trace([['M',-29,-28],['Q',-51,-32,-48,-51],['Q',-52,-59,-57,-57]],f.color,5);
    E(-6,-29,29,15,black,f.color,2.1);for(let j=0;j<4;j++){let xx=-25+j*15;const py=-3-(rig?rig.drop+rig.tuck*9+rig.run*7*Math.max(0,Math.cos(rig.phase+j*Math.PI)):0);
    const px=xx+(j%2?1:-1)*t;limb(xx,-26,px,py-2,'#493845',6,1);boot(px,py,'#70515c',5)}
    poly([[10,-37],[12,-60],[23,-51],[25,-39],[42,-37],[46,-27],[27,-19],[13,-23]],black,f.color,2.1);poly([[12,-57],[15,-68],[26,-54]],'#ae7975',f.color,1.6);E(28,-39,3,4,'#ffe3b8',null,0);E(43,-30,5,4,'#28222c');D(10,-38,12,-20,'#cda15e',5);jewel(12,-23,'#eac18c',4);break}
   case 'blood':{ // Asymmetric bandaged exile, red scarf and curved blood sickle.
    const red=cloth('#b65f66','#863846','#452936');stance('#634052',6,15);poly([[-18,-49],[14,-47],[24,-13],[2,-17],[-22,-6],[-15,-34]],red);belt(-23,0,14);
    E(0,-65,19,20,'#cdaea3');poly([[-18,-63],[-22,-78],[-8,-88],[12,-83],[20,-70],[11,-57],[2,-49],[-5,-64]],'#553542');
    poly([[-21,-74],[15,-68],[15,-61],[-20,-66]],'#e4d5bb');D(-2,-76,6,-58,'#b2465a',2.5);E(9,-64,2.5,3.5,'#f9beae',null,0);scarf('#be4f59',-12,-45);
    withWeapon(wrist(12,-36,22,-27,'#b96069',7),-.65,()=>{pole(-27,27,'#6c4b4c');S([['M',18,-6],['Q',45,-27,54,-8],['Q',41,-15,28,6],['L',18,4],['Z']],'#d6aaa8');D(28,-4,43,-12,'#f5d4c9',2)});break}
   case 'dual':{ // Paired dolls: distinct hairstyles, cloth colours and weapons.
    const second=!!p.secondary||f.color==='#f3b4c2',doll=second?'#bf789c':'#777aa8',trim=second?'#ffe0d1':'#d3d9f1';
    stance(doll,4,10);poly([[-11,-50],[11,-50],[14,-29],[25,-12],[11,-7],[-9,-7],[-24,-12],[-15,-29]],doll);D(-16,-15,17,-15,trim,2.5);D(-13,-29,13,-29,trim,3);
    faceAt(0,-65,16,18,'#e9dbbf');E(-4,-64,2.5,3,second?'#7c4a6b':'#52608a',null,0);E(5,-64,2.5,3,second?'#7c4a6b':'#52608a',null,0);
    if(second){E(-18,-79,9,11,'#9c587f');E(17,-79,9,11,'#9c587f');poly([[-17,-70],[-15,-85],[3,-89],[17,-80],[18,-69],[9,-76],[-7,-70]],'#b56e91');poly([[12,-85],[25,-92],[24,-76]],trim)}
    else{poly([[-20,-63],[-19,-82],[-3,-92],[16,-84],[21,-65],[13,-55],[8,-70],[-7,-74],[-13,-60]],'#5d628e');poly([[-15,-72],[-30,-67],[-25,-48],[-17,-54]],'#5d628e');poly([[-9,-87],[-25,-90],[-22,-78]],trim)}
    jewel(0,-43,trim,4);const h=wrist(10,-37,20,-30,doll,5);
    withWeapon(h,second?-1.05:.23,second?()=>{pole(-18,20,trim);orb(24,0,6,'#ecafc9')}:bamboo);break}
   case 'flameform':{ // Flame brawler: topknot, orange sleeveless coat, glowing handwraps.
    stance('#65484b',8,18);poly([[-16,-48],[14,-48],[21,-18],[-21,-18]],'#ad6a49');poly([[-16,-48],[-5,-45],[3,-18],[-16,-17]],'#e0a36f');D(-16,-23,15,-23,'#5f3741',5);
    faceAt(0,-65,18,20,'#b98b72');E(0,-89,9,7,'#5e3833');poly([[-19,-71],[-17,-84],[2,-88],[18,-79],[20,-70],[11,-74],[-10,-73]],'#6d4235');D(-18,-74,18,-74,'#e29a56',4);poly([[-17,-74],[-36,-77],[-30,-67],[-15,-69]],'#e89d59');
    glove(...support(-13,-40,-22,-26,skin,10),10,'#a87955');const h=wrist(12,-39,25,-29,skin,10);glove(...h,11,'#df925b');E(h[0]+2,h[1],7,7,'#ffb172',null,0);break}
   case 'relic':{ // Relic collector, big backpack, mantle and chain-ball artifact.
    const moss=cloth('#8fb9a0','#4a8076','#304750');stance('#59756a',6,13);E(-21,-34,17,25,'#7c8a72');robe(moss,19);
    poly([[-22,-51],[-28,-36],[-9,-29],[0,-43],[12,-29],[25,-37],[20,-51]],'#b9c8a6');faceAt(0,-64,16,17,'#c0b9a0');
    poly([[-22,-70],[-14,-87],[1,-92],[18,-82],[23,-69],[13,-62],[-13,-62]],'#66857e');E(0,-69,11,12,'#243e42');jewel(0,-69,'#b9f4d1',7);
    for(let j=0;j<Math.min(p.relic??6,6);j++)jewel(-22+(j%2)*9,-33+Math.floor(j/2)*9,'#b3e9cd',3.3);
    const h=wrist(12,-37,21,-28,'#729e8a',6);const wx=h[0]+(active?Math.cos(aim)*26:24),wy=h[1]+(active?Math.sin(aim)*26:10);trace([['M',h[0],h[1]],['Q',(wx+h[0])/2,wy+5,wx,wy]],'#d3d1b5',3);orb(wx,wy,10,'#a5e6c2');break}
   case 'limitblade':{ // Moonsteel knight: tall crest, plate skirt, massive two-handed blade.
    const slate=cloth('#a8bed1','#607a96','#344761');stance('#62778b',7,15);poly([[-18,-51],[18,-51],[23,-28],[13,-12],[-14,-12],[-22,-28]],slate);
    poly([[-25,-50],[-10,-50],[-9,-38],[-32,-34]],steel);poly([[12,-53],[30,-50],[33,-36],[16,-38]],steel);
    poly([[-20,-66],[-15,-87],[-4,-92],[16,-86],[22,-68],[17,-53],[0,-46],[-17,-51]],'#9daebc');poly([[-17,-69],[21,-69],[15,-58],[-12,-58]],'#25384d');D(-10,-64,12,-64,'#d9f5fa',3);
    poly([[-8,-88],[-2,-104],[7,-94],[8,-86]],'#cddded');D(-1,-87,0,-72,'#e2d8bf',2);belt(-20,0,17);
    const h=wrist(12,-36,23,-25,'#91a4bc',7);limb(-13,-39,h[0]-5,h[1]+5,'#8699b2',6);withWeapon(h,-.92,()=>swordShape(53,10,(p.limit||0)>=100?'#fffad1':'#d7e7f4'));break}
   case 'threshold':{ // Otherworldly creature: three eyes, shell and four tentacle limbs.
    const olive=cloth('#9bb76e','#466a53','#284340');stance('#708f5c',10,18);E(0,-40,29,32,olive);
    poly([[-30,-58],[-42,-84],[-16,-72],[-6,-96],[4,-78],[21,-91],[28,-70],[41,-83],[33,-53],[12,-37],[-14,-38]],'#63815b');
    for(let j=-1;j<=1;j++){E(j*14,-65,7,10,p.damage>=100?'#ff9864':'#e3ed8d');E(j*14+1,-65,2,5,edge,null,0)}
    for(let i=0;i<4;i++){const s=i<2?-1:1,y=-38+(i%2)*11,x=active&&i===2?ax:s*(31+(i%2)*4),tip=active&&i===2?ay:y+13+(rig?Math.sin(frame*.16+i)*3:0);trace([['M',s*17,y],['Q',s*38,y-5,x,tip]],edge,13);trace([['M',s*17,y],['Q',s*38,y-5,x,tip]],'#91ae65',9);E(x,tip,5,5,'#bacb87')}
    D(-13,-44,13,-44,'#b3c68a',2);break}
   case 'oath':{ // Little sun pilgrim: round body, oversized contract ball.
    const ochre=cloth('#efd294','#b97f51','#67404b');E(0,-33,32,30,ochre);if(rig)planted('#9c754e',8,16);else{boot(-16,-3,'#9c754e',8);boot(16,-3,'#9c754e',8)}
    E(0,-40,24,19,'#392c41');E(-8,-42,4,4,'#f7dda2',null,0);E(8,-42,4,4,'#f7dda2',null,0);D(-3,-33,3,-33,'#b18b72',1.4);
    poly([[-27,-50],[-14,-72],[0,-63],[15,-72],[27,-50],[16,-53],[-17,-53]],'#dfac66');jewel(0,-58,'#fff2ba',4);
    const h=wrist(18,-28,28,-21,'#be8c61',7);orb(h[0]+9,h[1]-6,p.oathReady===false?7:14,'#eec775');D(h[0]+3,h[1]-6,h[0]+15,h[1]-6,'#9a744e',2);break}
   case 'harvest':{ // Miner with helmet lamp, padded overalls and crystal pick.
    const work=cloth('#94b4be','#5d7a89','#3a4a56');stance('#78818a',7,14);poly([[-20,-50],[20,-50],[20,-15],[-20,-15]],work);poly([[-13,-49],[-7,-48],[-5,-30],[7,-30],[9,-48],[15,-49],[16,-15],[-16,-15]],'#7596a6');
    E(0,-64,18,19,'#c5ab93');E(0,-76,25,10,'#abc9d3');poly([[-20,-76],[-16,-91],[13,-91],[21,-76]],'#7f9fac');D(-22,-76,23,-76,'#b8d2d7',3);orb(0,-81,6,'#a6eaf3');eyes(-7,-65,8,-65,'#365864',4);E(-19,-29,5,8,'#b69f81');belt(-18,0,18);
    const h=wrist(12,-36,23,-31,'#99bac9',7);withWeapon(h,-.9,()=>{if(p.forge){swordShape(40,6,'#b6e8f3')}else{pole(-25,23);poly([[17,-2],[16,-18],[25,-23],[37,-14],[45,-4],[30,-8],[24,1],[28,19],[19,16]],'#a4d8e6');D(22,-17,31,-13,'#eefaff',2)}});break}
   default:found=false;
  }
  if(found){c.restore();return}
 }
 switch(f.role){`);
}

// Composite portraits for multi-form / twin fighters. Single in-world avatars are unchanged.
function arenaPortrait(c,id,w=130,h=120,face=1){
 const f=FIGHTERS[id];if(!f)return;
 if((f.banner||f.coast)&&!c.canvas?.outfit){
  const paint=()=>travellerPortrait(c,f,w,h,face);
  if(travellerPortrait(c,f,w,h,face,paint))return
 }
 const fit=Math.min(w/132,h/109),base=h-6;
 const draw=(data,x,y,z,extra={})=>avatar(c,{f:data,face,type:id,...extra},x*w,y,z*fit/Math.max(.83,data.size||1),face,0,false);
 if(f.role==='morph'){draw(f,.27,base,.71);draw(NOVA_BEAST,.72,base,.70);}
 else if(f.role==='relay'){draw(RELAY_FORMS[0],.22,base-4,.62,{relay:0});draw(RELAY_FORMS[2],.78,base-4,.62,{relay:2});draw(RELAY_FORMS[1],.50,base,.74,{relay:1});}
 else if(f.role==='dual'){draw({...f,color:'#f3b4c2',dark:'#734b62'},.70,base,.85,{secondary:true});draw(f,.30,base,.85,{secondary:false});}
 else avatar(c,{f,face},w/2,h-10,Math.min(w/116,h/107),face,0,false);
}
