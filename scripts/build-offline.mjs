import fs from 'node:fs';
const root=new URL('../',import.meta.url);
const html=fs.readFileSync(new URL('game.html',root),'utf8');
const stages=['citadel','ashen','moon','iron','frost','violet'];
const bank=stages.map(stage=>[1,2,3].map(i=>fs.readFileSync(new URL('public/music/'+stage+'-'+i+'.mp3',root)).toString('base64')));
const marker='const STAGE_MUSIC_INLINE=null;';
if(!html.includes(marker))throw Error('Stage music bank marker not found');
fs.writeFileSync(new URL('GOROBRAWL-offline.html',root),html.replace(marker,'const STAGE_MUSIC_INLINE='+JSON.stringify(bank)+';'));
