import {journey} from './journey.mjs';
import {royalClient} from './royal-roster.mjs';
import fs from 'node:fs';
import {makeArena} from './arena.mjs';
import {goroSource} from './goro.mjs';
import {menuAudio} from './menu-audio.mjs';
const root=new URL('../',import.meta.url);
const embed=path=>'data:'+(path.endsWith('.mp3')?'audio/mpeg':'image/webp')+';base64,'+fs.readFileSync(new URL(path,root),'base64');
let html=royalClient(menuAudio(makeArena(goroSource(fs.readFileSync(new URL('game.html',root),'utf8')),{online:false,goro:true}),true));
html=journey(html,'offline');
for(const name of ['omen','glory'])html=html.replaceAll('/audio/'+name+'.mp3',()=>embed('public/audio/'+name+'.mp3'));
// Store each recording once, shared by the result, the music library and the match.
const files=fs.readdirSync(new URL('assets/victory/',root)).filter(f=>f.endsWith('.mp3'));
const audio=Object.fromEntries(files.map(f=>[f.slice(0,-4),embed('assets/victory/'+f)]));
for(let id=0;id<42;id++)if(!audio[String(id).padStart(2,'0')])throw Error('Missing victory theme '+id);
html=html.replace("'/arena/victory/'+String(id).padStart(2,'0')+'.mp3'","OFFLINE_AUDIO[String(id).padStart(2,'0')]")
 .replace("const url=name=>base+name+'.mp3';","const url=name=>OFFLINE_AUDIO[name];")
 .replaceAll('"/arena/victory/"','""')
 .replaceAll(/'\/arena\/victory\/([a-z]+)\.mp3'/g,(_,key)=>'OFFLINE_AUDIO.'+key)
 .replaceAll('/arena/victory/journey.webp',embed('assets/victory/journey.webp'))
 .replaceAll("'/arena/victory/epilogue/'+id+'.webp'","OFFLINE_ENDINGS[id]")
 .replaceAll(/'\/arena\/victory\/epilogue\/(world|loom)\.webp'/g,(_,key)=>'OFFLINE_ENDINGS.'+key);
html=html.replaceAll('/eldias/roster-36-v1.webp',embed('assets/eldias/roster-36-v1.webp'));
html=html.replaceAll('/eldias/banner-eight.webp',embed('assets/eldias/banner-eight.webp'));
html=html.replaceAll('/eldias/coast-pair.webp',embed('assets/eldias/coast-pair.webp'));
html=html.replaceAll('/eldias/royal-six.webp',embed('assets/eldias/royal-six.webp'));
html=html.replaceAll('/eldias/barrage.webp',embed('assets/eldias/barrage.webp'));
html=html.replaceAll('/eldias/homura.webp',embed('assets/eldias/homura.webp'));
html=html.replaceAll('/eldias/arcana.webp',embed('assets/eldias/arcana.webp'));
for(const file of fs.readdirSync(new URL('assets/eldias/world/',root))){
 const path='/eldias/world/'+file;
 html=html.replaceAll(path,embed('assets'+path))
}
const travellers=Array.from({length:10},(_,i)=>embed('assets/eldias/travellers/'+(i+1)+'.webp'));
html=html.replace("root+'travellers/'+id+'.webp'",()=>JSON.stringify(travellers)+'[id-1]');
const rivals=Array.from({length:50},(_,i)=>embed('assets/eldias/rivals/'+i+'.webp'));
html=html.replace("'/eldias/rivals/'+(id===50?44:id===51?47:id)+'.webp'",()=>JSON.stringify([...rivals,rivals[44],rivals[47]])+'[id]');
const endings=Object.fromEntries(fs.readdirSync(new URL('assets/victory/epilogue/',root)).filter(f=>f.endsWith('.webp')).map(f=>[f.slice(0,-5),embed('assets/victory/epilogue/'+f)]));
for(const file of ['eternal-night','gathering-hall']){
 const path='/arena/'+file+'.webp';
 html=html.replaceAll(path,embed('public'+path));
}
if(html.includes('/arena/victory/'))throw Error('Missing offline victory track');
const stages=['citadel','ashen','moon','iron','frost','violet'];
const bank=stages.map(stage=>[1,2,3].map(i=>fs.readFileSync(new URL('public/music/'+stage+'-'+i+'.mp3',root)).toString('base64')));
const marker='const STAGE_MUSIC_INLINE=null;';
if(!html.includes(marker))throw Error('Stage music bank marker not found');
const assets='const OFFLINE_AUDIO='+JSON.stringify(audio)+',OFFLINE_ENDINGS='+JSON.stringify(endings)+',STAGE_MUSIC_INLINE='+JSON.stringify(bank)+';';
fs.writeFileSync(new URL('GOROBRAWL-offline.html',root),html.replace(marker,()=>assets));
