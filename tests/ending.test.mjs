import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {lore} from '../scripts/arena-lore.mjs';
import {seals} from '../scripts/arena-crests.mjs';
import {memories,storyReel,cinemaCSS} from '../scripts/ending.mjs';
import {createExpeditionKernel} from '../src/expedition.mjs';
const {foes,lastEnemy}=createExpeditionKernel({});
import {places,paths} from '../scripts/chronicle.mjs';
import {STAGES} from '../src/engine.mjs';
assert.equal(foes.length,52);
assert.deepEqual(Object.keys(places),STAGES.map(s=>s.name));
assert.deepEqual(Object.keys(paths),foes.map(f=>f[0]));
assert.equal(new Set(Object.values(places).map(p=>p[1])).size,STAGES.length);
for(const [name,[stage,place,memory]] of Object.entries(paths)){
 assert.ok(places[stage]&&place&&memory);
 if(name==='緋雨'||name==='白澪')assert.equal(stage,name==='緋雨'?'電光環状線':'湾岸の高楼');
 else assert.ok(!['湾岸の高楼','電光環状線'].includes(stage),'Future visions must not replace a personal memory');
}
assert.equal(new Set(Object.values(paths).map(p=>p[2])).size,foes.length);
assert.equal(memories.length,foes.length);
assert.equal(foes[22][0],'轟');
assert.match(foes[22][2],/三眼の異界の住人/);
assert.match(lore['轟'][1],/三つの眼と苔色の硬い外殻/);
assert.equal(seals[22][0],'三眼の誓い');
assert.equal(foes[23][0],'誓');
assert.match(lore['誓'][1],/一頭身の精霊/);
assert.match(memories[23][1],/小さな精霊/);
assert.equal(memories[22][0],'三つの眼、ひとつの朝');
assert.match(paths['轟'][2],/三つの眼/);
assert.doesNotMatch(JSON.stringify([lore['轟'],memories[22],paths['轟']]),/角笛|奏者/);
assert.match(cinemaCSS,/orientation:portrait/);
assert.match(cinemaCSS,/aspect-ratio:4\/3/);
assert.match(cinemaCSS,/height:min\(92dvh,760px\)/);
for(let field=0;field<3;field++)assert.equal(new Set(memories.map(m=>m[field])).size,52);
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
 const data=fs.readFileSync(new URL(i>=50?'../assets/eldias/coast-pair.webp':i>=42?'../assets/eldias/banner-eight.webp':'../assets/victory/epilogue/'+i+'.webp',import.meta.url));
 assert.equal(data.toString('ascii',8,12),'WEBP');
 assert.ok(data.length<400000);
}
const digests=new Set();
for(const i of foes.keys()){
 const data=fs.readFileSync(new URL('../assets/eldias/honors/'+i+'.webp',import.meta.url));
 assert.equal(data.toString('ascii',8,12),'WEBP');
 const digest=createHash('sha256').update(data).digest('hex');
 assert.ok(!digests.has(digest),'Repeated honor artwork at fighter '+i);
 digests.add(digest)
}
console.log('PASS 52 ending reels, 20 cues each, private art, rivals, epilogues, credits and shared frames');
