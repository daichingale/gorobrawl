// Run against each built edition with the existing browser shim.
const {vm,assert,context,IDs,el,E}=require('./arena-harness.cjs');
const run=src=>vm.runInContext(src,context);
const arena=process.argv[2].includes('/arena/');
const element=tag=>({...el(),tag,children:[],appendChild(child){this.children.push(child)},focus(){}});
context.document.createElement=element;
const page=IDs.threadPage;
IDs.expStoryStart.focus=()=>{};
page.appendChild=element('div').appendChild;
page.replaceChildren=()=>{page.children=[]};
const text=node=>[node.textContent,...(node.children||[]).map(text)].join(' ');
IDs.expHero.options=E.FIGHTERS.map((_,i)=>({value:String(i),disabled:!run('unlockedFighter('+i+')')}));
IDs.arenaTitleStory.onclick();
IDs.threadOpen.onclick();
assert.ok(IDs.threadBook.open);
assert.match(text(page),/門を叩く音/);
assert.doesNotMatch(text(page),/底のへこんだ鍋|踏破済み/);
IDs.threadworld.onclick();
assert.match(text(page),/第七鐘の王骸/);
assert.match(text(page),/ネオン環状線/);
assert.match(text(page),/湾岸スカイライン/);
IDs.threadindex.onclick();
assert.equal(page.children[1].children.length,25);
assert.doesNotMatch(text(page),/はじめての日暮れ/);
if(!arena){
 const sealed=page.children[1].children[12];
 sealed.onclick();
 assert.match(text(page),/？？？/);
 assert.doesNotMatch(text(page),/焼けた屋根裏|首を傾げると/);
 IDs.threadindex.onclick();
 assert.doesNotMatch(text(page),/一秒の長さ/);
}else{
 run("royalRoster.clear(0,'easy')");
 IDs.threadOpen.onclick();
 assert.match(text(page),/黒翅の検問官/);
 assert.doesNotMatch(text(page),/底のへこんだ鍋/);
 run("royalRoster.clear(2,'hard')");
 IDs.threadOpen.onclick();
 assert.match(text(page),/底のへこんだ鍋/);
 const other=page.children[1].children[1].children[1].children.at(-1);
 other.onclick();
 assert.equal(IDs.expHero.value,'2');
 assert.equal(IDs.threadBook.open,false);
 run("FIGHTERS.forEach((_,i)=>royalRoster.clear(i,'normal'))");
 IDs.threadOpen.onclick();
 IDs.threadindex.onclick();
 assert.match(text(page),/はじめての日暮れ/);
 const items=page.children[1].children;
 const names=new Set();
 for(const item of items){
  item.onclick();
  for(const card of page.children[1].children){
   const name=card.children[0].children[1].children[1].textContent;
   names.add(name);
   const enemy=name.startsWith('エルディアス')?'天縫の女神・アウレリア':'永夜王・エルディアス';
   assert.ok(text(card).includes('決戦　／　'+enemy));
  }
  assert.ok(page.children[2].children[1].textContent.length>35)
 }
 assert.equal(names.size,50);
}
IDs.threadClose.onclick();
IDs.expStoryStart.onclick();
assert.equal(IDs.expGame.hidden,false);
console.log('PASS story threads, sealed identities, archive navigation and story entry',process.argv[2]);
