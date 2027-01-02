import {book} from './goro-moves.mjs';

// Damage, initial speed, scaling, angle in degrees, flight, recovery, release offset X/Y.
// Ground throws share the regular knockback, directional influence and hit-stun pipeline.
const styles={
 send:   [9,5.7,.068,-33,'arc',14,34,9],
 sweep:  [8,6.8,.056,-15,'sweep',12,39,6],
 pitch:  [11,5.3,.083,-26,'drive',17,42,13],
 cannon: [13,4.4,.083,-21,'drive',20,44,16],
 loft:   [8,6.4,.063,-54,'arc',11,27,19],
 toss:   [10,5,.083,-38,'arc',16,32,13],
 wheel:  [11,5.5,.081,-40,'arc',16,34,16],
 reverse:[12,4.2,.104,-32,'arc',19,37,19],
 echo:   [10,1.5,.154,-36,'arc',20,43,24],
 orbit:  [10,3.1,.132,-43,'arc',18,37,31],
 suplex: [14,5.4,.084,-27,'drive',18,41,7],
 high:   [9,7.5,.072,-84,'lift',14,10,34],
 column: [11,6.6,.102,-87,'lift',19,5,39],
 star:   [12,5.1,.12,-89,'lift',21,2,42],
 chase:  [7,5.4,.035,-81,'scoop',7,11,25],
 fan:    [8,6.6,.051,-68,'scoop',10,21,29],
 spring: [6,3.6,.026,-85,'scoop',6,16,3],
 sweepUp:[7,3.2,.03,-80,'pop',7,17,3],
 palm:   [8,3.4,.027,-88,'scoop',8,13,4],
 bounce: [10,7.6,.044,78,'bounce',12,22,4],
 crush:  [14,10,.074,72,'bounce',19,26,5],
 bury:   [12,4.7,.043,-61,'pop',13,24,3],
 trip:   [8,6.3,.055,-12,'sweep',10,33,4],
 float:  [7,6.8,.035,-66,'scoop',9,20,5]
};
// Independent sets for each form, ordered forward / back / up / down.
const sets={
 HAM:'sweep send fan spring',TEM:'pitch loft high trip',TKH:'cannon wheel column crush',
 KEV:'send loft chase bounce',TNK:'cannon suplex column palm',AOB:'loft orbit star float',
 YOD:'send toss chase sweepUp',beast:'cannon reverse column crush',AMA:'pitch send column bounce',
 MNM:'loft wheel star float',KZ:'sweep toss chase spring',OKD:'send wheel fan float',
 IKS:'loft send high float',rust:'pitch wheel column bounce',wheel:'sweep pitch fan trip',
 INM:'sweep loft chase spring',GNI:'loft echo fan sweepUp',KRS:'pitch wheel high palm',
 MMN:'loft toss chase float',YOM:'send reverse fan trip',CHA:'pitch toss column bury',
 MKG:'send loft chase palm',BHI:'pitch wheel column sweepUp',OSG:'toss reverse high bounce',
 KKK:'pitch reverse fan bury',NKY:'cannon toss high crush',OMY:'send wheel star bury',
 ASI:'pitch send column crush',NTW:'sweep loft fan spring',TST:'loft toss star float',
 MWK:'cannon suplex high palm',DUH:'cannon wheel star crush',HNZ:'send toss fan bounce',
 KTN:'loft reverse high bury',IKG:'sweep send chase sweepUp',YKB:'send loft chase spring',
 TSR:'pitch wheel high trip',AYY:'sweep toss fan trip',IPK:'toss orbit column bury',
 'エルディアス':'pitch reverse star bounce','エルディアス・獣':'cannon suplex high crush',
 'エルディアス・異形':'cannon wheel star bury','アウレリア':'loft orbit chase sweepUp',
 'アウレリア・白鶴':'sweep wheel star spring','アウレリア・六翼':'pitch orbit column float',
 蒼嵐:'sweep reverse column spring',ヴァルガ:'cannon suplex column bury',
 リュシアン:'send wheel chase trip',鴉葬:'loft orbit fan bounce',
 レオナ:'pitch wheel chase spring',グレン:'cannon reverse high bury',
 シルヴァ:'sweep reverse fan trip',緋雨:'chase suplex high spring',白澪:'cannon wheel column trip',ミレイア:'toss orbit star float'
};
// Numeric fighter IDs stay the same when an edition renames a character.
const order='HAM TEM TKH KEV TNK AOB YOD AMA MNM KZ OKD IKS INM GNI KRS MMN YOM CHA MKG BHI OSG KKK NKY OMY ASI NTW TST MWK DUH HNZ KTN IKG YKB TSR AYY IPK エルディアス エルディアス・獣 エルディアス・異形 アウレリア アウレリア・白鶴 アウレリア・六翼 蒼嵐 ヴァルガ リュシアン 鴉葬 レオナ グレン シルヴァ ミレイア 緋雨 白澪 beast rust wheel'.split(' ');
const data=order.map(key=>{
 const moves=sets[key].split(' '),names=book[key].split('|')[4].split(' ').slice(2);
 if(moves.length!==4||names.length!==4||moves.some(k=>!styles[k]))throw Error('Invalid throws '+key);
 return moves.map((k,j)=>[k,names[j].replaceAll('_',' ')])
});
function groundThrow(p,dir){
 const alt=THROW_BOOK.length-3;
 const type=p.form==='beast'?alt:p.f.role==='relay'&&p.relay?alt+p.relay:p.type;
 const index=['forward','back','up','down'].indexOf(dir);
 const [art,artName]=THROW_BOOK[type][index];
 const [dmg,k,growth,degrees,flight,lag,dx,dy]=THROW_STYLES[art];
 const link=['spring','sweepUp','palm'].includes(art);
 const finisher=['echo','orbit','suplex','reverse','star','column','cannon'].includes(art);
 return {kind:'throw',dir,face:dir==='back'?-p.face:p.face,art,artName,link,finisherThrow:finisher,
  note:p.f.role==='resonance'&&dir==='up',drain:p.f.role==='blood'&&dir==='back',
  mine:p.f.role==='harvest'&&dir==='down',windUp:p.f.role==='automaton'&&dir==='back',
  start:9,dmg,k,growth,angle:degrees*Math.PI/180,flight,lag,dx,dy,label:['前投げ','後投げ','上投げ','下投げ'][index]}
}
function groundThrowStep(m,p,v,h){
 const a=groundThrow(p,h.throwDir),u=++h.throwT/a.start;
 const back=a.dir==='back',down=a.dir==='down';
 const arc=Math.sin(Math.PI*u);
 v.x=p.x+p.face*(back?(36+a.dx)*.5*Math.cos(Math.PI*u)+(36-a.dx)*.5:36+(a.dx-36)*u);
 v.y=p.y-4-(a.dy-4)*u-arc*(back?(a.art==='echo'||a.art==='orbit'?64:36):down?(a.flight==='bounce'?56:23):a.dir==='up'?5:13);
 if(u<1)return;
 releaseGrab(m,p);
 p.throwAnim={dir:a.dir,t:Math.min(12,a.lag),link:a.link,target:v.i};
 p.landing=a.lag;v.inv=0;
 if(!applyHit(m,p,v,a,{x:v.x,y:v.y-28}))return;
 if(a.mine)p.ore=Math.min(8,p.ore+1);
 if(a.windUp)p.wind=Math.min(3,(p.wind||0)+1);
 notify(m,a.artName);
 if(a.finisherThrow&&v.launch?.power>=15){
  burst(m,v.x,v.y-30,p.f.color,16);m.freeze=Math.max(m.freeze,7)
 }else if(a.link)burst(m,v.x,p.y-3,p.f.color,8)
}
function throwTrail(c,p,m){
 const h=p.hold;
 if(h?.phase!=='throw'||p.legacyArena||!h.throwT)return;
 const v=m.players[h.target];if(!v)return;
 const a=groundThrow(p,h.throwDir),x=v.x,y=v.y-28;
 c.save();c.lineCap='round';
 if(a.art==='echo'||a.art==='orbit'){
  c.save();c.translate(p.x,p.y);c.scale(p.face,1);
  for(let j=0;j<3;j++){
   c.beginPath();c.ellipse(0,-37,34+j*9,52+j*7,0,-Math.PI*h.throwT/9-.7,-Math.PI*h.throwT/9+.7);
   c.strokeStyle=j===1?'#fff2be':p.f.color;c.lineWidth=3-j*.6;c.stroke()
  }
  c.restore()
 }else if(a.link||a.flight==='bounce'){
  c.beginPath();c.ellipse(x,p.y,6+h.throwT*3,4,0,0,Math.PI*2);
  c.strokeStyle=p.f.color;c.lineWidth=2;c.stroke()
 }else{
  line(c,p.x+p.face*10,p.y-32,x,y,p.f.color,3)
 }
 circle(c,x,y,10+h.throwT,null,p.f.color,2);c.restore()
}
export function installThrows(hook,client){
 const marker='function throwGrab(m,p,h){';
 hook(marker,'const THROW_BOOK='+JSON.stringify(data)+',THROW_STYLES='+JSON.stringify(styles)+';\n'+[groundThrow,groundThrowStep].join('\n')+'\n'+marker);
 const phase="if(h.phase==='throw'){if(++h.throwT";
 hook(phase,"if(h.phase==='throw'&&!p.legacyArena){groundThrowStep(m,p,v,h);continue}\n  "+phase);
 const power='power=clamp(power,0,49);';
 hook(power,`if(a.kind==='throw'&&a.art){
  // Soften weight extremes without overriding directional influence.
  if(a.link)power+=Math.max(0,percent-52)*.145/def.f.weight;
  power*=Math.sqrt(def.f.weight);
 }
 `+power);
 const launch='if(a.escape)L.stun=';
 hook(launch,`if(a.kind==='throw'&&a.link){
  const window=clamp((74-def.damage)/24,0,1);
  L.stun=Math.round(lerp(Math.min(13,L.stun),a.lag+15,window))
 }
 `+launch);
 if(client)hook('function arenaFX(c,p,m){',throwTrail+'\nfunction arenaFX(c,p,m){throwTrail(c,p,m);')
}
