// A fast ownership test for the shipped recorder. The browser tests separately
// measure heap size and exercise real IndexedDB. Run with node --expose-gc.
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {setImmediate as nextTurn} from 'node:timers/promises';
import {withFilm} from '../scripts/film.mjs';

const elements=new Map();
function $(id){
 if(!elements.has(id))elements.set(id,{getContext:()=>({}),addEventListener(){}});
 return elements.get(id)
}
const writes=[],frames=[];
const db={transaction(name,mode){
 const tx={objectStore:()=>({count:()=>({}),put(){}})};
 if(mode==='readwrite')writes.push(tx);
 return tx
}};
const request={result:db};
const app={window:{},$,document:{querySelector(){}},location:{pathname:'/'},
 indexedDB:{open:()=>request},mode:'cpu',onlineSeat:-1,
 structuredClone(data){
  const frame=structuredClone(data);
  frames.push(new WeakRef(frame));
  return frame
 }
};
const html=withFilm('<script>function endToMenu(){}</script>');
runInNewContext(html.slice('<script>'.length,-'</script>'.length),app);
request.onsuccess();
await nextTurn();
function record(over){
 const m={s:{mode:'cpu'},players:[{},{}],frame:4,over};
 app.window.duelFilm.sample(m,m)
}
async function check(expected,reason){
 // WeakRef targets survive until the end of the current JS job.
 await nextTurn();
 global.gc();
 assert.deepEqual(frames.map(ref=>!!ref.deref()),expected,reason)
}
function settle(event){
 assert.equal(writes.length,1);
 writes.shift()[event]()
}
record(true);
await check([true],'keep the only copy before commit');
settle('oncomplete');
await check([false],'release the saved recording after commit');
record(false);
await check([false,true],'keep the current recording');
app.endToMenu();
await check([false,false],'release the abandoned recording on exit');
record(true);
await nextTurn();
settle('onabort');
await check([false,false,true],'retain the fallback after failed persistence');
record(true);
await nextTurn();
settle('oncomplete');
await check([false,false,false,false],'release the old fallback and the saved replacement');
console.log('PASS replay lifetime on commit, exit, storage failure and replacement');
