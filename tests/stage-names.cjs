const {context,vm,assert}=require('./arena-harness.cjs');
const run=s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',context));
const names=['王都の屋根道','灰の中庭','月映しの森','鉄砂の荒野','凍河の渡し','紫紺の天球庫','灰の断崖','鐘楼の門','星渡りの城塞','霜の大峡谷','紫紺の大聖堂','日蝕の闘技場','月影の桜','湾岸の高楼','電光環状線'];
assert.deepEqual(run('STAGES.map(s=>s.name)'),names);
const pools=run('STAGES.map((s,i)=>musicOdds.pool(i))');
for(const [i,key] of [[0,'kestrel'],[1,'lavaflow'],[2,'wildwood'],[3,'ratchet'],[4,'underice'],[5,'bitstorm'],[13,'slipstream'],[14,'switchback']])assert(pools[i].includes(key),names[i]);
assert(pools[0].includes('skylance')&&pools[13].includes('sunstreak')&&pools[14].includes('overclock'));
console.log('PASS 15 Japanese stage names, stable IDs and named music pools:',process.argv[2]);
assert.equal(context.window.RooftopRumble.newAthleticMatch({p1:0,course:0,contract:'sky'}).s.contract,'none','athletic course ignores contracts');
