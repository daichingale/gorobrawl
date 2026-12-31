const {vm,assert,context,IDs,el}=require('./arena-harness.cjs');
const run=src=>vm.runInContext(src,context);
assert.equal(run(`FIGHTERS.filter((f,i)=>{
 const rows=guideRows(i,goroArts).join('');
 const key=Object.keys(LIFT_TIPS).find(k=>k.startsWith(f.role+'_'));
 if(!key)return false;
 return rows.includes(LIFT_TIPS[key])&&f.desc.includes(LIFT_TIPS[key])&&rows.includes(LIFT_BOOK[key][0])
}).length`),15);
const cards=[];let count=0;
context.document.createElement=tag=>({...el(),tag,children:[],appendChild(node){this.children.push(node)},toDataURL(){return 'data:image/png;base64,'+(++count)}});
IDs.arenaOnlinePickerGrid.appendChild=card=>cards.push(card);
run("scene='expedition-menu';$('expHero').disabled=false;$('expHero').options=FIGHTERS.map((f,i)=>({disabled:!unlockedFighter(i)}));openArenaOnlinePicker('expHero')");
assert.equal(cards.length,36);
for(const card of cards){
 const art=card.children[0];
 assert.equal(art.tag,'img');
 assert.equal(Boolean(art.src),!card.disabled);
}
const draws=count;
assert.ok(draws>0);
run("closeArenaOnlinePicker();openArenaOnlinePicker('expHero')");
assert.equal(count,draws);
console.log('PASS 15 move descriptions and cached picker images for '+draws+' available fighters');
run(`(()=>{
 for(const role of ['dual','relay','morph','duet']){
  const type=FIGHTERS.findIndex(f=>f.role===role),f=FIGHTERS[type];
  for(let base=0;base<8;base++){
   const m={players:Array.from({length:4},()=>({type})),s:{outfits:Array(4).fill({[type]:base})}};
   wardrobe.assign(m);
   const paints=[];
   for(const {outfit} of m.players){
    const palette=p=>wardrobe.palette(outfit,p,f);
    paints.push(palette({}));
    if(role==='dual')paints.push(palette({secondary:true}));
    if(role==='morph')paints.push(palette({form:'beast'}));
    if(role==='relay')paints.push(palette({relay:1}),palette({relay:2}));
    if(role==='duet')paints.push(wardrobe.member(outfit,role,1));
   }
   if(new Set(paints.map(i=>wardrobe.dye(i,'#8599b1'))).size!==paints.length)throw Error(role+' duplicate member shade '+base);
  }
 }
})()`);
console.log('PASS independent group palettes in 4-player mirrors for every outfit');
