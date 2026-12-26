const {Miniflare}=require('miniflare');
const assert=require('node:assert/strict');
(async()=>{const mf=new Miniflare({modules:true,scriptPath:require('node:path').resolve(__dirname,'../src/worker.mjs'),compatibilityDate:'2026-05-01',durableObjects:{ROOMS:{className:'GameRoom',useSQLite:true},GATE:{className:'DailyGate',useSQLite:true}},bindings:{PAGES_ORIGIN:'https://daichingale.github.io'},cf:false});let clients=[];
try{
 const request=async q=>mf.dispatchFetch('https://test.workers.dev/room'+q,{headers:{Upgrade:'websocket',Origin:'https://daichingale.github.io'}});
 async function open(q){let res=await request(q);assert.equal(res.status,101,await (res.status!==101?res.text():Promise.resolve('')));let ws=res.webSocket,c={ws,arr:[]};clients.push(c);ws.addEventListener('message',e=>c.arr.push(JSON.parse(e.data)));ws.accept();return c}
 const wait=async(fn,ms=7000)=>{let start=Date.now();while(Date.now()-start<ms){let v=fn();if(v)return v;await new Promise(r=>setTimeout(r,20))}throw Error('timeout')};
 const last=(c,t)=>c.arr.filter(m=>m.type===t).at(-1),send=(c,m)=>c.ws.send(JSON.stringify(m));
 let a=await open('?create=1'),code=await wait(()=>last(a,'room')?.room.code);let b=await open('?code='+code),o=await open('?code='+code);await wait(()=>last(a,'room')?.room.count===3);
 send(o,{type:'profile',avatar:8,name:'観戦テスト'});send(o,{type:'lobbyMove',x:.8,y:.65});const member=await wait(()=>last(a,'room')?.room.members.find(v=>v.avatar===8&&v.x===.8&&v.y===.65));assert.equal(member.seat,-1);assert.equal(member.label,'観戦テスト');send(a,{type:'profile',name:'対戦テスト'});
 send(a,{type:'seat',seat:0,fighter:7});send(b,{type:'seat',seat:1,fighter:9});await wait(()=>last(a,'room')?.room.seats.every(Boolean));assert.equal(last(a,'room').room.seats[0].label,'対戦テスト');
 send(o,{type:'start'});await wait(()=>last(o,'error'));send(a,{type:'start'});await wait(()=>last(o,'snapshot')?.match.frame>0,12000);assert.deepEqual(last(o,'snapshot').match.players.map(p=>p.f.name),['AMA','KZ']);let late=await open('?code='+code);await wait(()=>last(late,'snapshot')?.match.frame>0);assert.equal(last(late,'snapshot').matchId,last(o,'snapshot').matchId);send(b,{type:'watch'});await wait(()=>last(a,'snapshot')?.match.over);assert.equal(last(a,'snapshot').match.winner,0);console.log('PASS local workerd runtime: room creation, player names, avatar selection and movement, seats, real game snapshots, spectator late join, forfeit');
}finally{for(let c of clients)try{c.ws.close()}catch{}await mf.dispose()}
})().catch(e=>{console.error(e);process.exitCode=1});
