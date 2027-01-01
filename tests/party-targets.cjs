// Standalone experiment only. Run against a trusted older checkout with
// the same rules. The public game never loads this code or enables Wasm.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const previous=process.argv[2];
assert(previous,'Usage: node tests/party-targets.cjs <baseline-worktree>');
function selector(root){
 const code=fs.readFileSync(root+'/src/engine.mjs','utf8');
 const start=code.indexOf('function rivals('),end=code.indexOf('function exchangeTarget(');
 assert(start>=0&&end>start);
 return code.slice(start,end)
}
function trial(){
 // Minimize squared distance for four (x,y) pairs. Double precision,
 // same operations and tie ordering as the engine. No memory copies.
 // Assemble one small, fixed Wasm module without a build dependency.
 // Type (f64 x, f64 y, four f64 coordinate pairs) -> i32 seat, -1 on no hit.
 // Locals 10..13 hold seat, distance, coordinate delta and best distance.
 const leb=n=>n>127?[n%128+128,...leb(n>>>7)]:[n];
 const sec=(id,body)=>[id,...leb(body.length),...body];
 const get=i=>[32,i],set=i=>[33,i],f64=x=>[68,...new Uint8Array(new Float64Array([x]).buffer)];
 const local=10,dist=11,tmp=12,best=13;
 const body=[2,1,127,3,124,65,127,...set(local),...f64(Infinity),...set(best)];
 const mul=162,sub=161,add=160,lt=99;
 for(let j=0;j<4;j++){
  body.push(...get(2+2*j),...get(0),sub,...set(tmp),...get(tmp),...get(tmp),mul,
    ...get(3+2*j),...f64(25),sub,...get(1),sub,...set(tmp),...get(tmp),...get(tmp),mul,
    add,...set(dist),...get(dist),...get(best),lt,4,64,65,j,...set(local),...get(dist),...set(best),11)
 }
 body.push(...get(local),11);
 const bytes=Uint8Array.from([0,97,115,109,1,0,0,0,
  ...sec(1,[1,96,10,...Array(10).fill(124),1,127]),...sec(3,[1,0]),
  ...sec(7,[1,1,102,0,0]),...sec(10,[1,...leb(body.length),...body])]);
 const f=new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports.f;
 function wasm(m,p,point=p){
  const allies=point!==p&&m.friendly,owner=m.players[p.i];
  const a=m.players[0],b=m.players[1],c=m.players[2],d=m.players[3];
  const j=f(point.x,point.y,
    a!==owner&&a.lives>0&&!a.dead&&(a.team!==owner.team||allies)?a.x:Infinity,a.y,
    b!==owner&&b.lives>0&&!b.dead&&(b.team!==owner.team||allies)?b.x:Infinity,b.y,
    c!==owner&&c.lives>0&&!c.dead&&(c.team!==owner.team||allies)?c.x:Infinity,c.y,
    d!==owner&&d.lives>0&&!d.dead&&(d.team!==owner.team||allies)?d.x:Infinity,d.y);
  return m.players[j]||m.players.find(o=>o.team!==owner.team)
 }
 let seed=138;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const rows=Array.from({length:512},(_,i)=>{
  const players=Array.from({length:4},(_,j)=>({i:j,x:rand()*960,y:rand()*540,lives:rand()<.05?0:2,dead:rand()<.07?10:0,team:i%3?j:j%2}));
  const p=players[i%4];
  return [{players,rule:'stock',friendly:i%5===1},p,i%7?p:{x:rand()*960,y:rand()*540}]
 });
 // Include identical distances, an excluded teammate and an empty candidate set.
 const tied={players:[0,1,2,3].map(i=>({i,x:10,y:50,team:i%2,lives:1,dead:0})),rule:'team',friendly:false};
 const origin=tied.players[0];
 if(wasm(tied,origin)!==tied.players[1]||single(tied,origin)!==tied.players[1])throw Error('tie');
 for(const p of tied.players)p.lives=0;
 if(wasm(tied,origin)!==tied.players[1]||single(tied,origin)!==tied.players[1])throw Error('fallback');
 for(const r of rows)if(baseline(...r)!==single(...r)||single(...r)!==wasm(...r))throw Error('mismatch');
 const names=['original','single','wasm'],fns=[baseline,single,wasm],results=[[],[],[]];
 const loops=512;
 function batch(fn){
  let sum=0;const start=performance.now();
  for(let i=0;i<loops;i++)for(let j=0;j<512;j++){
   const a=rows[j];sum+=fn(a[0],a[1],a[2]).i
  }
  const ns=(performance.now()-start)*1e6/(loops*512);
  return {ns,sum}
 }
 let check;
 for(let i=0;i<18;i++)for(let j=0;j<3;j++){
  const k=(j+i)%3,{sum,ns}=batch(fns[k]);if((check??=sum)!==sum)throw Error('bad result');
  if(i>=3)results[k].push(ns)
 }
 return names.map((name,i)=>({name,median:results[i].sort((a,b)=>a-b)[7],ns:results[i]}))
}
(async()=>{
 for(const [name,engine] of Object.entries({chromium,webkit})){
  const path=name==='chromium'?process.env.CHROMIUM:process.env.WEBKIT;
  const b=await engine.launch({executablePath:path||engine.executablePath()});
  try{
   const p=await b.newPage();
   await p.addScriptTag({content:'const baseline=(()=>{'+selector(previous)+';return closest})(),single=(()=>{'+selector('.')+';return closest})();'});
   for(const r of await p.evaluate(trial))console.log(name,JSON.stringify(r))
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
