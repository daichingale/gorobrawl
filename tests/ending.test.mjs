import assert from 'node:assert/strict';
import fs from 'node:fs';
import {lore} from '../scripts/arena-lore.mjs';
import {memories,storyReel} from '../scripts/ending.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
const {foes,lastEnemy}=createExpeditionKernel({});
assert.equal(foes.length,42);
assert.equal(memories.length,foes.length);
for(let field=0;field<3;field++)assert.equal(new Set(memories.map(m=>m[field])).size,42);
for(const [i,[name,rival]] of foes.entries()){
 const roll=storyReel(name,rival,lore[name],memories[i],lastEnemy(i).vow,i-36);
 if(i>=36&&i<=38){
  assert.deepEqual(roll.filter(cue=>cue[6]!=null).map(cue=>cue[6]),[0,3+i-36,1,2,6+i-36]);
  assert(roll[7][3].includes('アウレリア'));
  assert(!JSON.stringify(roll).includes('永夜王・エルディアス'));
 }else assert(!roll.some(cue=>cue[6]!=null));
 assert.equal(roll[0][0],0);
 assert.equal(roll.length,20);
 assert.deepEqual(new Set(roll.map(r=>r[1])),new Set([-1,-2,-3,-4,1,2,3,4,5,6,7,8,9]));
 for(const [j,[time,,chapter,title,line]] of roll.entries()){
  assert.ok(time<(roll[j+1]?.[0]??168));
  assert.ok(chapter&&title&&typeof line==='string');
 }
 assert.ok(roll.some(r=>r[3]===rival));
 assert.ok(roll.some(r=>r[4]===lore[name][5]));
 assert.ok(roll.some(r=>r[3].includes('ChatGPT')));
}
for(const i of [...foes.keys(),'world','loom']){
 const data=fs.readFileSync(new URL('../assets/victory/epilogue/'+i+'.webp',import.meta.url));
 assert.equal(data.toString('ascii',8,12),'WEBP');
 assert.ok(data.length<400000);
}
console.log('PASS 42 ending reels, 20 cues each, private art, rivals, epilogues, credits and shared frames');
