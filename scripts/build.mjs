import {dragon} from './dragon.mjs';
import {exitGuard} from './exit-guard.mjs';
import {guildClient} from './guild-client.mjs';
import {journey} from './journey.mjs';
import {netplay} from "./netplay.mjs";
import {withSearch} from './search.mjs';
import {playTools} from "./play-tools.mjs";
import {padLayout} from "./pad-layout.mjs";
import {ringTools} from "./ring-tools.mjs";
import {shareFighters} from "./room-roster.mjs";
import {duelLayout} from './duel-layout.mjs';
import {fighterLayout} from './fighter-layout.mjs';
import {royalClient} from './royal-roster.mjs';
import {combatAudio} from './combat-audio.mjs';
import {menuAudio} from "./menu-audio.mjs";
import {duelEntrance} from './duel-entrance.mjs';
import {selectionCues} from './selection-cues.mjs';
import {choiceUI} from "./choice-ui.mjs";
import {modeGallery} from "./mode-gallery.mjs";
import {communityLogo} from './community-logos.mjs';
import {arenaEdition} from './arena-edition.mjs';
import {goroColors} from './goro-colors.mjs';
import {tournament} from './goro-cup.mjs';
import {drawModes} from './goro-draft.mjs';
import {practiceTools} from './goro-practice.mjs';
import {namedMoves} from './goro-moves.mjs';
import {createHash} from 'node:crypto';
import {goroSettings} from './goro-settings.mjs';
import {modeHtml} from './mode-client.mjs';
import {addEclipse} from './eclipse.mjs';
import {nessTech} from './ness-tech.mjs';
import {goroSource,goroRoster} from './goro.mjs';
import {expandedArenaEngine} from './arena-roster.mjs';
import fs from 'node:fs';
import {makeArena,independentTwinEngine} from './arena.mjs';
import {headSubject,releaseFor,stamp} from './release.mjs';
const html=fs.readFileSync(new URL('../game.html',import.meta.url),'utf8');
const {version}=JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url),'utf8'));
if(!html.includes('>PLAYTEST '+version+'</div>'))throw new Error('game.html version must match package.json');
const start=html.indexOf('const W=960,H=540,dt=1/60;'),end=html.indexOf('const keymaps=',start);
if(start<0||end<0)throw new Error('engine markers missing');
const goro=goroSource(html);
const moduleSource=goroRoster(expandedArenaEngine(independentTwinEngine(goro.slice(start,goro.indexOf('const keymaps=',start)))))+'\nexport {FIGHTERS, STAGES, HIDDEN_FIGHTERS, challengeReady, newMatch, step, blank, cpu, applyHit, NORMALS, LAUNCHES, NOVA_BEAST, NOVA_BEAST_NORMALS, NOVA_BEAST_FLIGHT};\nexport const GAME_VERSION='+JSON.stringify(version)+';\n';
fs.mkdirSync('src',{recursive:true});// Shared hooks for the room engine and solo battles.
let server=nessTech(moduleSource);
const hooks=[
 ['def.stats.parries++;','parryFeat(m,def);'],
 ['m.lastHitInfo={attacker:att.i','hitFeat(m,att,def,a);'],
 ['if(p.twin){p.twin.dead=9999','outFeat(m,p);'],
 ['if(m.rule){m.left--;partyScore(m)}','observeFeats(m);']
];
for(const [marker,hook] of hooks){
 if(server.split(marker).length!==2)throw Error('Missing or ambiguous title hook: '+marker);
 server=server.replace(marker,hook+marker);
}
fs.writeFileSync('src/engine.mjs',"import {parryFeat,hitFeat,outFeat,observeFeats} from './feats.mjs';\n"+server);
fs.mkdirSync('public',{recursive:true});
const endpoint=process.env.ROOM_ENDPOINT||'same-origin';
if(endpoint!=='same-origin'&&!/^wss:\/\/[a-z0-9.-]+\/room$/.test(endpoint))throw new Error('ROOM_ENDPOINT must be wss://<hostname>/room');
const mainHtml=makeArena(goro,{goro:true}).replace("ROOM_ENDPOINT='same-origin'","ROOM_ENDPOINT="+JSON.stringify(endpoint));
fs.mkdirSync('public/arena',{recursive:true});
const enhance=(base,arena)=>goroColors(tournament(drawModes(practiceTools(namedMoves(goroSettings(addEclipse(modeHtml(base,hooks,arena),arena),arena))))));
fs.writeFileSync('public/arena/index.html',arenaEdition(makeArena(html),enhance));

fs.cpSync(new URL('../assets/eldias/',import.meta.url),'public/eldias',{recursive:true});
const victoryDir=new URL('../assets/victory/',import.meta.url);
if(fs.existsSync(victoryDir))fs.cpSync(victoryDir,'public/arena/victory',{recursive:true});

// Build all three editions together. The Ness site serves this file via its binding.
const {nessClient}=await import('./ness.mjs');
const {FIGHTERS}=await import('../src/engine.mjs');
fs.mkdirSync('public/ness',{recursive:true});
// The Ness media proxy admits only numbered fighter themes.
const clearTheme='data:audio/mpeg;base64,'+fs.readFileSync(new URL('clear.mp3',victoryDir),'base64');
const challengerTheme='data:audio/mpeg;base64,'+fs.readFileSync(new URL('challenger.mp3',victoryDir),'base64');
// Serve the long soundtrack on demand. The Ness proxy only carries numbered victory files.
const nessPage=addEclipse(communityLogo(nessTech(nessClient(mainHtml,FIGHTERS),true),'ness')
 .replaceAll('url("/brawl/media/arena/eternal-night.webp")','url("/arena/eternal-night.webp")'),true)
 .replaceAll("'/arena/eternal-night.webp'","'/brawl/media/arena/eternal-night.webp'")
 .replaceAll('"/skies/dawn.webp"','"https://gorobrawl.trombonedaidai.workers.dev/skies/dawn.webp"')
 .replaceAll("'/audio/","'https://gorobrawl.trombonedaidai.workers.dev/audio/")
 .replaceAll("'/skies/","'https://gorobrawl.trombonedaidai.workers.dev/skies/")
 .replaceAll("/brawl/media/arena/victory/epilogue/","https://gorobrawl.trombonedaidai.workers.dev/arena/victory/epilogue/")
 .replaceAll(/\/brawl\/media\/arena\/victory\/(fang|throne|haven|dawn|companions|journey|march|anthem|versus|flamenco|taiko|nocturne)\./g,'https://gorobrawl.trombonedaidai.workers.dev/arena/victory/$1.');
fs.writeFileSync('public/ness/index.html',nessPage.replaceAll("'/brawl/media/arena/victory/clear.mp3'",'storyClearTheme')
 .replaceAll("'/brawl/media/arena/victory/challenger.mp3'",'storyChallengerTheme')
 .replace('function victoryTheme(', 'const storyChallengerTheme="'+challengerTheme+'";const storyClearTheme="'+clearTheme+'";\nfunction victoryTheme('));
const icons=['favicon.ico','favicon-32.png','favicon-192.png','apple-touch-icon.png'];
const shareDescription='ブラウザですぐ遊べる、総勢'+FIGHTERS.length+'体の対戦アクション。最大4人で乱闘する？ それとも仲間とレイドボスに挑む？ ひとりで遊べるストーリーモードも収録。';
const shareTitle='GORO BRAWL — 暁の継承者';
const shareRoot='https://gorobrawl.trombonedaidai.workers.dev/';
const shareArt='goro-brawl-dawn.jpg';
const shareAlt='暁の空と廃城を背景に輝く聖剣と、GORO BRAWL 暁の継承者のロゴ';
// Keep the community return link in the Ness edition only.
function publicTitle(html){
 const sync=html.match(/<div class="quote-sync"><span id="dictionaryQuoteStatus".*?<\/div>/)?.[0];
 if(!sync)throw Error('Missing dictionary link');
 return html.replace(/<a class="goroku-return"[^>]+>身内語録へ戻る<\/a>/,'<span></span>')
  .replace(sync,'')
  .replace('<div id="profileStatus"', '<details class="dictionary-link"><summary>外部サービス連携</summary>'+sync+'</details>$&')
  .replace('<div class="quote-sync"><span id="gameQuoteStatus"','<div hidden><span id="gameQuoteStatus"')
  .replaceAll('<details class="quote-picker"','<details class="quote-picker" hidden')
  .replace('function quoteConnectionUI(){',"$&\n $('lobbyQuotePicker').hidden=$('gameQuotePicker').hidden=!dictionaryPresets.length;")
}
const goroPage=communityLogo(enhance(publicTitle(mainHtml),false),'goro');
fs.writeFileSync('public/index.html',goroPage.replace('</title>',`</title>
<meta name="description" content="${shareDescription}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="GORO BRAWL">
<meta property="og:locale" content="ja_JP">
<meta property="og:url" content="${shareRoot}">
<meta property="og:title" content="${shareTitle}">
<meta property="og:description" content="${shareDescription}">
<meta property="og:image" content="${shareRoot}${shareArt}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${shareAlt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${shareTitle}">
<meta name="twitter:description" content="${shareDescription}">
<meta name="twitter:image" content="${shareRoot}${shareArt}">
<meta name="twitter:image:alt" content="${shareAlt}">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48 64x64">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">`));

// Stable for identical builds. A client or room code change updates both visible labels.
const editions=['public/index.html','public/arena/index.html','public/ness/index.html'];
for(const file of editions){
 const ness=file.includes('/ness/');
 const menu=menuAudio(choiceUI(modeGallery(fs.readFileSync(file,'utf8'),ness)),file==='public/index.html');
 const built=royalClient(menu,file==='public/arena/index.html');
 // Late client transforms may inject additional battle artwork after nessClient.
 const page=fighterLayout(ness?built.replaceAll("'/eldias/","'https://gorobrawl.trombonedaidai.workers.dev/eldias/"):built);
 const shared=duelLayout(file==='public/arena/index.html'?page:shareFighters(page));
 const tools=playTools(combatAudio(shared,ness),file);
 const ready=duelEntrance(selectionCues(netplay(withSearch(padLayout(ringTools(tools)),file))));
 const edition=ness?'ness':file.includes('/arena/')?'arena':'goro';
 fs.writeFileSync(file,exitGuard(dragon(guildClient(journey(ready,edition),ness),edition)));
}
const digest=createHash('sha256');
for(const name of ["moon.jpg","moon.png","wing.webp"])digest.update(fs.readFileSync("public/arena/"+name));
for(const file of [...editions,...fs.readdirSync('src').filter(n=>n.endsWith('.mjs')).sort().map(n=>'src/'+n)])digest.update(fs.readFileSync(file));
for(const name of fs.readdirSync('public/skies').sort())digest.update(fs.readFileSync('public/skies/'+name));
for(const asset of [...icons,shareArt])digest.update(fs.readFileSync('public/'+asset));
const fingerprint=digest.digest('hex');
const release=releaseFor(headSubject(),fingerprint);
for(const file of editions)fs.writeFileSync(file,stamp(fs.readFileSync(file,'utf8'),release,fingerprint));
console.log('Release '+release+' ('+fingerprint.slice(0,7)+')');

// The private service edition is transformed by its host. Hash the two
// public inline scripts after all replacements, including version stamping.
const headers=[
 '/*',
 '  Referrer-Policy: strict-origin',
 '  X-Content-Type-Options: nosniff',
 '  Permissions-Policy: camera=(), microphone=(), geolocation=()'
];
for(const path of ['/skies/*','/eldias/*','/audio/*','/arena/victory/*'])headers.push(path,'  Access-Control-Allow-Origin: *');
for(const route of ['/','/arena/']){
 const page=fs.readFileSync('public'+route+'index.html','utf8');
 const scripts=Array.from(page.matchAll(/<script>([\s\S]*?)<\/script>/g));
 if(scripts.length!==1)throw Error('Expected one game script for '+route);
 const hash=createHash('sha256').update(scripts[0][1].replace(/\r\n?/g,'\n')).digest('base64');
 const policy="  Content-Security-Policy: script-src 'sha256-"+hash+"'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'";
 for(const url of [route,route+'index.html'])headers.push(url,policy)
}
fs.writeFileSync('public/_headers',headers.join('\n')+'\n');
