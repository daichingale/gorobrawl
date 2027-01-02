import assert from 'node:assert/strict';
import {cityAction} from '../src/city.mjs';
const a={id:'a',seat:-1},b={id:'b',seat:-1};
const messages=[];
const room={members:new Map([['a',a],['b',b]]),meta:{arena:true},persist(){},send(c,m){
 if(c===b)messages.push(typeof m==='string'?JSON.parse(m):m)
}};
cityAction(room,a,{action:'enter'},1000);
cityAction(room,b,{action:'enter'},1000);
let t=1000;
for(const [z,expected] of [[35,35],[900,134],[-1,0],['bad',0],[undefined,0],[26,26],[0,0]]){
 cityAction(room,a,{action:'move',x:.39,y:.79,z},t+=225);
 const row=messages.at(-1).peer;
 assert.deepEqual(row.slice(0,5),['a',.39,.79,0,0]);
 assert.equal(row[5]??0,expected)
}
assert.equal(a.seat,-1);
cityAction(room,a,{action:'leave'},t+500);
assert.equal(messages.at(-1).left,'a');
console.log('PASS city height relay, bounds, legacy movement and exit');
