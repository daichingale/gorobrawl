import {expandedArenaEngine} from './arena-roster.mjs';
import fs from 'node:fs';
import {makeArena,independentTwinEngine} from './arena.mjs';
const html=fs.readFileSync(new URL('../game.html',import.meta.url),'utf8');
const {version}=JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url),'utf8'));
if(!html.includes('>PLAYTEST '+version+'</div>'))throw new Error('game.html version must match package.json');
const start=html.indexOf('const W=960,H=540,dt=1/60;'),end=html.indexOf('const keymaps=',start);
if(start<0||end<0)throw new Error('engine markers missing');
const moduleSource=expandedArenaEngine(independentTwinEngine(html.slice(start,end)))+'\nexport {FIGHTERS, STAGES, HIDDEN_FIGHTERS, challengeReady, newMatch, step, blank, cpu, applyHit, NORMALS, LAUNCHES, NOVA_BEAST, NOVA_BEAST_NORMALS, NOVA_BEAST_FLIGHT};\nexport const GAME_VERSION='+JSON.stringify(version)+';\n';
fs.mkdirSync('src',{recursive:true});fs.writeFileSync('src/engine.mjs',moduleSource);
fs.mkdirSync('public',{recursive:true});
const endpoint=process.env.ROOM_ENDPOINT||'same-origin';
if(endpoint!=='same-origin'&&!/^wss:\/\/[a-z0-9.-]+\/room$/.test(endpoint))throw new Error('ROOM_ENDPOINT must be wss://<hostname>/room');
fs.writeFileSync('public/index.html',html.replace('<script>\n\'use strict\';','<script>\n\'use strict\';\nwindow.GOROBRAWL_ROOM_ENDPOINT='+JSON.stringify(endpoint)+';\nwindow.GOROBRAWL_STAGE_MUSIC_BASE="/music/";'));

fs.mkdirSync('public/arena',{recursive:true});
fs.writeFileSync('public/arena/index.html',makeArena(html));

const victoryDir=new URL('../assets/victory/',import.meta.url);
if(fs.existsSync(victoryDir))fs.cpSync(victoryDir,'public/arena/victory',{recursive:true});
