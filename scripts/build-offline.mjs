import fs from 'node:fs';
const root=new URL('../',import.meta.url);
import {makeArena} from './arena.mjs';
import {goroSource} from './goro.mjs';
let html=makeArena(goroSource(fs.readFileSync(new URL('game.html',root),'utf8')),{online:false,goro:true});
const victory=Array.from({length:36},(_,i)=>'data:audio/mpeg;base64,'+fs.readFileSync(new URL('assets/victory/'+String(i).padStart(2,'0')+'.mp3',root)).toString('base64'));
html=html.replace("const STAGE_MUSIC_INLINE=null;","const VICTORY_INLINE="+JSON.stringify(victory)+";\nconst STAGE_MUSIC_INLINE=null;")
 .replaceAll(/'\/arena\/victory\/'\+String\((id|i)\)\.padStart\(2,'0'\)\+'\.mp3'/g,'VICTORY_INLINE[$1]');
for(const file of ['eternal-night','gathering-hall']){
 const path='/arena/'+file+'.webp';
 html=html.replaceAll(path,'data:image/webp;base64,'+fs.readFileSync(new URL('public'+path,root)).toString('base64'));
}
if(html.includes('/arena/victory/'))throw Error('Missing offline victory track');
const stages=['citadel','ashen','moon','iron','frost','violet'];
const bank=stages.map(stage=>[1,2,3].map(i=>fs.readFileSync(new URL('public/music/'+stage+'-'+i+'.mp3',root)).toString('base64')));
const marker='const STAGE_MUSIC_INLINE=null;';
if(!html.includes(marker))throw Error('Stage music bank marker not found');
fs.writeFileSync(new URL('GOROBRAWL-offline.html',root),html.replace(marker,'const STAGE_MUSIC_INLINE='+JSON.stringify(bank)+';'));
