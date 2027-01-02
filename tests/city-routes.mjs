import assert from 'node:assert/strict';
import {citySites} from '../src/city.mjs';
import {cityClient} from '../scripts/city.mjs';

// Exercise the same nested geometry functions serialized into the client.
// Oversample between turns to catch off-road steps at arbitrary RAF timings.
const code=cityClient.toString();
const geometry=code.slice(code.indexOf(' const distance='),code.indexOf(" const key='brawl.asteria."));
const {street,route,lerp}=new Function(geometry+';return {street,route,lerp}')();
function check(from,to){
 const turns=route(from,to);
 assert.deepEqual(turns.at(-1),to);
 for(const point of turns){
  for(let k=1;k<=2000;k++)assert(street(lerp(from,point,k/2000)),'Route crossed the railing between '+from+' and '+point);
  from=point
 }
}
for(const a of citySites)for(const b of citySites)if(a!==b)check(a,b);
let count=0;
for(let i=1180;i<1400;i++){
 const foot=[i/2000,citySites[0][1]];
 if(street(foot)){check(foot,citySites[4]);count++}
}
assert(count>=200);
console.log('PASS all 30 district routes and',count,'approaches to the forge')
