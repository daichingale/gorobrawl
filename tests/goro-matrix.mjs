import assert from 'node:assert/strict';
import {newMatch,step,cpu,FIGHTERS,STAGES} from '../src/engine.mjs';
const n=FIGHTERS.length;
for(let stage=0;stage<STAGES.length;stage++){
 if(process.argv[2]!==undefined&&stage!==+process.argv[2])continue;
 const wins=Array(n).fill(0);let games=0,draws=0;
 for(let i=0;i<n;i++)for(let j=i;j<n;j++){
  const seed=12345+stage*n*n+i*n+j;
  for(const [p1,p2] of i===j?[[i,j]]:[[i,j],[j,i]]){
   const m=newMatch({arena:true,mode:'cpu',stage,p1,p2,level:4,stocks:1,seconds:60,seed,gimmicks:true});
   m.count=0;
   for(let t=0;t<4000&&!m.over;t++){
    const [a,b]=m.players;
    step(m,[cpu(m,a,b,4),cpu(m,b,a,4)]);
    if(!Number.isFinite(a.x+a.y+b.x+b.y+a.damage+b.damage))throw Error([stage,p1,p2,t].join('/'));
   }
   assert(m.over,[stage,p1,p2,m.left].join('/'));
   games++;if(m.winner<0)draws++;else wins[m.players[m.winner].type]++;
  }
 }
 assert.equal(games,n*n);console.log({stage,games,draws,wins});
}
