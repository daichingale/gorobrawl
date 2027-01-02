// The menu's eight travellers share the live joint, recoil and outfit system.
// Coordinates are in the same foot-anchored space as avatar().
export function drawTraveller(c,f,a,frame,rig,aim,active,grab,S,E,D,G,gem,legs,hand,limb){
 const n=f.coast?8+f.coast:f.banner,blue=n===1,red=n===2,mask=n===3,crow=n===4,flag=n===5,shield=n===6,bow=n===7,mage=n===8;
 const rim='#10131f',ivory='#fff0cb',brass='#e2b965',coal='#24202c',trim=f.color,cloth=f.dark;
 const steel=G(-79,-17,'#fcfbdf',red?'#713948':'#7288a4',rim,'#acafb3','#37425a');
 const plume=G(-94,-50,'#f9fbff','#a9b4ce','#3c4962');
 const coat=G(-54,-5,trim,cloth,rim),armor=red||crow?G(-76,-20,'#935346',rim,'#523341',rim):steel;
 const poly=(fill,...points)=>S(points.map(([x,y],i)=>[i?'L':'M',x,y]).concat([['Z']]),fill,rim,1.4);
 const flow=Math.sin(frame*.12)*2+(rig?.trail||0)*.55;
 const width=red||shield?19:15,flare=rig?.run||0;
 const feathers=(x,y,count,len,color,spread)=>{
  for(let k=count-1;k>=0;k--){
   const z=k/(count-1),tx=x-len+z*11,ty=y+z*spread+flow;
   S([['M',x,y+6],['Q',tx+12,ty-10,tx,ty],['Q',tx+10,ty-1,x-4,y+13],['Z']],color,rim,1.1);
   D(x-6,y+7,tx+6,ty,color===coal?'#625064':ivory,.85)
  }
 };
 // Cape, wing or quiver behind the articulated legs.
 const train=-(shield?27:38)-7*flare;
 if(crow)feathers(-5,-49,6,43,coal,42-16*flare);
 else if(bow){
  for(let j=0;j<3;j++){const x=-30+j*5;D(-10,-29,x,-67,brass,2);poly(trim,[x,-64],[x-5,-71],[x,-69],[x+2,-63])}
  poly('#714533',[-24,-54],[-11,-57],[-3,-27],[-14,-24])
 }else{
  S([['M',-3,-53],['Q',-20,-51,train,-10+flow-19*flare],['L',train+10,-14+flow-12*flare],['L',train+8,-6-10*flare],['Q',-12,-4,9,-24],['Z']],coat);
  D(-13,-41,train+7,-16+flow-15*flare,trim,1.6)
 }
 legs(red||crow?'#454155':armor,shield||red?10:8);
 if(mage)poly(coat,[-11,-29],[10,-28],[20,-5],[1,-2],[-24,-7]);
 poly(armor,[-width,-49],[1,-58],[width,-50],[10,-25],[16,-16],[-1,-21],[-16,-16],[-11,-29]);
 for(let j=0;j<3;j++)poly(j?cloth:steel,[-14,-47+j*7],[0,-42+j*7],[14,-47+j*7],[0,-34+j*7]);
 D(-11,-26,11,-26,brass,2.3);
 limb(-12,-43,-16+(rig?.offX||0),-25+(rig?.offY||0),armor,8);
 if(shield){
  poly('#273752',[-30,-41],[-15,-48],[-1,-41],[-5,-22],[-16,-12],[-27,-22]);
  D(-16,-44,-16,-17,brass,2);D(-26,-35,-6,-35,brass,2);gem(-16,-35,5,ivory)
 }
 for(const sign of [-1,1]){
  const x=width*sign;
  poly(armor,[x-9,-43],[x-6,-52],[x+2,-55],[x+10,-46],[x+9,-41],[x,-44]);
  D(x-7,-45,x+6,-44,red?trim:brass,1.5)
 }
 if(blue||red)feathers(-5,-86,4,41,blue?plume:'#be202d',22);
 if(flag||bow||n===9){
  S([['M',-9,-76],['Q',-34,-95,-33+flow,-48],['L',-27,-56],['L',-27,-47],['Q',-24,-71,-8,-67],['Z']],coal);
  E(-14,-76,4,4,brass)
 }
 if(mage||n===10)S([['M',-9,-78],['Q',-22,-76,-28+flow,-32],['L',-15,-42],['L',-10,-36],['L',0,-71],['Z']],plume);
 if(crow){
  feathers(1,-75,4,33,coal,22);
  poly(coal,[-17,-53],[-25,-63],[-14,-62],[-19,-78],[-7,-75],[-14,-93],[10,-83],[20,-72],[12,-54]);
  poly(brass,[-15,-68],[13,-78],[28,-66],[30,-55],[21,-64],[6,-65]);
  D(-6,-64,14,-70,rim,5);D(6,-66,13,-69,'#ffca59',2);
  feathers(8,-52,4,34,coal,15)
 }else if(blue||red){
  poly(armor,[-17,-60],[-17,-75],[-6,-86],[9,-84],[18,-73],[16,-59],[8,-49],[-8,-54]);
  poly(rim,[-13,-72],[19,-68],[9,-53],[4,-62]);
  poly(steel,[-18,-73],[-3,-84],[8,-86],[21,-67],[2,-72]);
  poly(armor,[4,-62],[20,-67],[13,-51],[7,-48]);
  for(let i=0;i<3;i++)D(10+i*3,-60-i,9+i*3,-56-i,coal,1);
  D(-3,-68,15,-65,blue?'#adfcff':'#ff4027',2.3);
  if(blue)for(let j=0;j<3;j++)poly(brass,[-7,-67],[-25+j*3,-77-j*8],[-9,-75],[-3,-71]);
  else for(const x of [-10,9])poly('#592538',[x-5,-74],[x+2,-84],[x+8,-95],[x+6,-76],[x,-69]);
  gem(-8,-69,5,trim)
 }else{
  const hair=mask||mage||n===10?plume:shield?'#a08a77':coal;
  poly('#e8c9a4',[-14,-69],[-5,-81],[12,-76],[17,-62],[11,-51],[3,-50],[-12,-58]);
  poly(hair,[-16,-55],[-21,-70],[-16,-77],[-20,-82],[-8,-81],[-3,-88],[3,-83],[17,-82],[21,-71],[11,-75],[5,-68],[3,-74],[-8,-64],[-9,-55]);
  if(mask){
   poly(steel,[-13,-70],[16,-69],[18,-62],[10,-59],[5,-62],[-9,-61]);
   D(-9,-67,11,-64,ivory,1.6);gem(10,-65,4,brass)
  }else{
   D(2,-67,12,-65,rim,2);E(8,-63,2.6,2.9,trim,rim,1.3);
   if(mage){D(-12,-73,13,-70,brass,2);gem(10,-70,4,trim)}
   if(shield)poly(hair,[-8,-61],[4,-55],[15,-58],[11,-50],[0,-49])
  }
  D(8,-56,13,-56,rim,1)
 }
 if(flag||blue||mask||red||n===9){
  S([['M',-4,-51],['Q',-26,-66,-48,-43+flow],['L',-38,-45+flow],['L',-43,-37+flow],['Q',-23,-53,-6,-44],['Z']],cloth,rim,1.5)
 }
 if(n===9)poly(trim,[-14,-60],[18,-61],[14,-50],[-12,-50]);
 poly(cloth,[-17,-56],[-2,-50],[17,-54],[14,-46],[4,-42],[-13,-47]);gem(6,-47,4,brass);
 const [hx,hy]=hand(bow||mage?19:13,-41,armor,8);
 if(grab)return;
 const idle=[0,-.59,-1.22,-.78,-.49,-1.38,-.88,-.45,-1.24,-.97,-1.07][n];
 const power=rig?rig.weight:active?1:0;
 let angle=idle+(aim-idle)*power;
 if(a?.spin)angle+=Math.PI*2*Math.min(1,Math.max(0,(a.t-a.start)/a.active));
 c.save();c.translate(hx,hy);c.rotate(angle);
 if(blue||flag||mage){
  D(-29,0,43,0,rim,6);D(-28,0,43,0,brass,3);D(5,0,29,0,cloth,2);
  if(mage){
   E(43,0,12,12,rim,brass,2.4);E(43,0,7+Math.sin(frame*.15),7,trim,ivory,1.2);gem(57,0,5,trim);
   D(43,-16,43,-8,brass,2);D(43,8,43,16,brass,2)
  }else{
   poly(blue?'#b9eaff':ivory,[31,-7],[42,-5],[58,0],[42,6],[31,7],[37,0]);
   D(37,0,54,0,brass,2);gem(36,0,4,trim);
   if(flag)poly(cloth,[31,0],[25,-6],[15,-14+flow],[33,-8])
  }
 }else if(crow){
  for(let i=-1;i<2;i++)poly(brass,[2,4*i-2],[18,6*i-2],[27,6*i+4],[15,6*i+2],[2,4*i+2])
 }else if(bow){
  const pull=a?.projectile&&a.t<a.start?Math.min(1,a.t/a.start):0;
  const path=[['M',-7,-30],['Q',11,-20,3,0],['Q',11,20,-7,30]];
  S(path,null,rim,6);S(path,null,brass,3);
  S([['M',-7,-30],['L',-9-17*pull,0],['L',-7,30]],null,ivory,1);
  if(!a||a.t<a.start){D(-9-17*pull,0,26-17*pull,0,ivory,2);gem(26-17*pull,0,5,trim)}
 }else{
  const w=red||n===10?9:n===9?3:mask?2.8:6,len=red||n===10?57:n===9||mask?52:39;
  D(-11,0,11,0,brass,4);
  poly(red?'#422336':'#d8e5f1',[7,-w],[len-9,-w],[len,0],[len-12,w],[7,w]);
  D(9,-w+1,len-9,-w+1,red?'#ff6d40':ivory,2);D(9,0,len-5,0,red?trim:'#576080',1.6);
  D(8,-12,8,12,rim,6);D(8,-12,8,12,brass,3);gem(8,0,4,trim)
 }
 E(0,0,5,5,armor,rim,1.8);c.restore()
}
