import assert from 'node:assert/strict';
import {newMatch,step,blank,cpu,FIGHTERS} from '../src/engine.mjs';

function trial(id,dir,damage=20,{side=1,edge=270,target=1,di={},legacy=false,bot=false,form=0}={}){
 const m=newMatch({arena:!legacy,mode:'online',stage:3,stocks:3,p1:id,p2:target,seed:15});
 const [p,o]=m.players,pl=m.stage.platforms[0];m.count=0;
 const face=dir==='back'?-side:side,x=side>0?pl.x+pl.w-edge:pl.x+edge;
 for(const q of [p,o])Object.assign(q,{x:x+q.i*38*face,y:pl.y,inv:0,ground:true,groundOn:pl,face:q.i?-face:face});
 if(id===6&&form)p.form='beast';
 if(id===11)p.relay=form;
 p.damage=28;o.damage=damage;
 const aim={back:{x:-face},forward:{x:face},up:{y:-1},down:{y:1}}[dir];
 const tick=(input={})=>step(m,[{...blank(),...input},{...blank(),...di}]);
 tick({grab:true});
 for(let i=0;i<65&&!m.lastHitInfo;i++)tick(bot?cpu(m,p,o,4):p.hold&&p.hold.age>=7?aim:{});
 const hit=m.lastHitInfo;
 assert.equal(hit?.move,'throw',[id,dir,damage,side,form]);
 assert.equal(hit.dir,dir);assert.equal(p.hold,null);assert.equal(o.heldBy,null);
 assert(Number.isFinite(hit.vx+hit.vy+hit.damage+hit.stun+p.landing));
 assert(hit.vx*side>0&&hit.damage>0);
 return {m,p,o,tick,hit}
}
const types=FIGHTERS.map((_,id)=>[id,0]).concat([[6,1],[11,1],[11,2]]);
const sets=new Set();
for(const [id,form] of types){
 const row=[];
 for(const dir of ['forward','back','up','down']){
  const a=trial(id,dir,20,{form}),b=trial(id,dir,20,{form,side:-1});
  assert(Math.abs(a.hit.vx+b.hit.vx)<1e-6&&Math.abs(a.hit.vy-b.hit.vy)<1e-6);
  row.push([a.hit.flight,a.hit.damage,a.hit.angle,a.p.landing])
 }
 sets.add(JSON.stringify(row))
}
assert.equal(sets.size,types.length);
console.log('PASS unique four-throw sets for 42 fighters and three alternate forms, mirrored');

const starters=[0,4,6,9,12,13,14,18,19,25,27,31,32,39,40];
for(const id of starters)for(const side of [-1,1])for(const percent of [0,20,40]){
 const {p,o,tick}=trial(id,'down',percent,{side});
 while(p.landing>1)tick();
 tick({attack:true,y:-1});
 for(let i=0;i<18&&p.stats.hits===1;i++)tick();
 assert(p.combo>=2&&o.damage>percent+6,[id,side,percent])
}
for(const id of [0,12,13,14]){
 const {m,p,o,tick}=trial(id,'down',20,{bot:true});
 for(let i=0;i<30&&p.stats.hits===1;i++)tick(cpu(m,p,o,4));
 assert(p.combo>=2,'CPU '+id)
}
assert(trial(13,'down',120).hit.vy<trial(13,'down',20).hit.vy);
assert.equal(trial(13,'down',20,{legacy:true}).p.landing,15);
console.log('PASS 90 down throw to up tilt combos, CPU follow-ups, scaling and legacy recovery');

// Stop when hitstun ends. Falling off later without using recovery is not a kill throw.
function ko(id,dir,percent,options){
 const {o,tick}=trial(id,dir,percent,options);
 for(let i=0;i<90&&o.lives===3&&o.stun;i++)tick();
 return o.lives===2
}
for(const side of [-1,1]){
 for(const [edge,percent] of [[60,80],[270,123]]){
  assert(!ko(13,'back',percent-1,{side,edge}));
  assert(ko(13,'back',percent,{side,edge}));
  assert(!ko(13,'back',percent,{side,edge,target:28}));
  assert(!ko(13,'back',percent,{side,edge,di:{x:-side,y:-1}}))
 }
 assert(!ko(0,'back',100,{side,edge:60}));
 assert(ko(4,'back',80,{side,edge:60}));
 assert(ko(2,'forward',90,{side,edge:60}));
 assert(ko(28,'up',110,{side}))
}
assert(trial(13,'back',20).hit.knockback<trial(4,'back',20).hit.knockback);
assert(trial(13,'back',140).hit.knockback>trial(4,'back',140).hit.knockback);
assert(ko(13,'back',100,{edge:60,bot:true}));
console.log('PASS KO throws before hitstun ends, both edges, center, DI and target weight');

assert.equal(trial(17,'back').p.damage,21);
assert.equal(trial(13,'up').p.notes,1);
assert.equal(trial(33,'back').p.wind,1);
assert.equal(trial(24,'down').p.ore,3);
const slam=trial(28,'down');
assert(slam.o.launch.bounced&&slam.o.vy<0);
console.log('PASS throw resource bonuses and ground bounce');
