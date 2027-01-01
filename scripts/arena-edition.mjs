import {arenaCount} from './arena-roster.mjs';
import {goroNames} from '../src/arena-names.mjs';
export function arenaEdition(page,enhance){
 const base=page.replaceAll('./eternal-night.webp','/arena/eternal-night.webp')
  .replace('function connect(create,code){','async function connect(create,code){')
  .replace("const query=(create?'create=1'", "let grant='';if(profileData&&profileKey){try{grant='&pass='+(await profileApi('pass')).pass}catch(e){set('expStatus',e.message);return}if(kind!=='raid'||scene!=='expedition-menu')return}const query=(create?'create=1'")
  .replace("'/arena/raid?'+query","'/arena/raid?'+query+grant");
 return enhance(base,true)
  .replace("for(let opt of sel.options){let i=+opt.value;", "for(let opt of sel.options){if(opt.value==='auto')continue;let i=+opt.value;")
  .replace("if(!canUse(+sel.value))", "if(sel.value!=='auto'&&!canUse(+sel.value))")
  .replace("if(!unlockedFighter(selected))choose(0);","syncArenaOnlinePicker();if(!unlockedFighter(selected))choose(0);")
  .replaceAll('gorobrawl.','brawlarena.')
  .replace(/<title>.*<\/title>/,()=>branding)
  .replace('<span>BRAWL</span><span>ARENA</span>', '<img width="850" height="461" src="/arena/wing.webp" alt="BRAWL ARENA">')
  .replaceAll('特おま対戦','ドラフト対戦').replaceAll('特おま','ドラフト')
  .replace('...recruitTitles(FIGHTERS,formerRecruits(guestProgress.unlocked)),...recruits.filter(a=>unlockedFighter(a.fighter)),','')
  .replace("let chosen='dawn'","let chosen='eclipse'")
  .replaceAll('var(--sky,url("/skies/dawn.webp"))','var(--sky,url("/arena/eternal-night.webp"))')
  .replace('>挑戦者</button>', '>定型文</button>')
  .replace('<h3>挑戦・隠しファイター</h3>',presetPanel)
  .replace('function initDictionarySync(){chatPresets()}',presetSetup.toString()+'\nfunction initDictionarySync(){presetSetup();chatPresets()}')
  .replace('function filterGuide(', 'for(const [jp,id] of Object.entries('+JSON.stringify(goroNames)+'))goroArts[jp]=goroArts[id];\nfunction filterGuide(');
}

const root='https://gorobrawl.trombonedaidai.workers.dev/arena/';
const title='BRAWL ARENA — 永夜の巡礼';
const description=arenaCount+'体のファイターから、最初の一戦は誰を選ぶ？ 友だちと最大4人で大乱闘。ひとりで永夜の王に挑む物語も、仲間と巨大ボスを倒すレイドも、ブラウザですぐに遊べます。';
const alt='青い月に浮かぶ古城と、剣と斧を構えて対峙する二人の戦士';
const branding=`<title>${title}</title>
<link rel="canonical" href="${root}">
<link rel="icon" type="image/png" sizes="192x192" href="/arena/moon.png">
<link rel="apple-touch-icon" href="/arena/moon.png">
<link rel="preload" as="image" href="/arena/wing.webp">
<meta name="theme-color" content="#07151e">
<meta name="description" content="${description}">
<meta property="og:site_name" content="BRAWL ARENA">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:url" content="${root}">
<meta property="og:locale" content="ja_JP">
<meta property="og:image" content="${root}moon.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${root}moon.jpg">
<meta name="twitter:image:alt" content="${alt}">
<style>
#arenaTitle .title-seal{display:none}
#arenaTitle #arenaTitleLogo{width: min(100%,460px,57vh);font-size:0;margin:0}
#arenaTitleLogo img{display:block;width:100%;height:auto;filter:drop-shadow(0 2px 3px #000)}
#arenaTitle .title-chapter{display:flex;align-items:center;justify-content:center;gap:1.3em;width:min(100%,460px,57vh);margin:9px 0 0;color:#e4d5ad;letter-spacing:.5em;text-shadow:0 2px 5px #000}
#arenaTitle .title-chapter:before,#arenaTitle .title-chapter:after{content:"";height:1px;flex:1;background:linear-gradient(90deg,transparent,#c1a56f)}
#arenaTitle .title-chapter:after{transform:rotate(180deg)}
#arenaTitle .title-heading{margin-bottom:clamp(15px,3.5vh,38px)}
#arenaTitle .title-route:is(:hover,:focus-visible){background:linear-gradient(90deg,#43978938,transparent)}
#arenaTitle .title-route i{border-color:#88d8cc}
#arenaMessages{display:block;width:100%;font-size:16px;line-height:1.6;background:#09141c;color:#f6f0df;padding:10px;border:1px solid #a2895c;border-radius:6px;margin:10px 0}
#arenaMessageStatus{font-size:13px;color:#a8ebdd}
@media(orientation:portrait){
 #arenaTitle #arenaTitleLogo,#arenaTitle .title-chapter{width:min(89%,43vh)}
}
@media(orientation:landscape) and (max-height:550px){
 #arenaTitle .title-heading{margin:0}
 #arenaTitle #arenaTitleLogo,#arenaTitle .title-chapter{width:93%}
}
</style>`;

const presetPanel=`<h3><label for="arenaMessages">自分の定型メッセージ</label></h3>
<p class="pref-note">1行に1件、各100文字まで。保存するとルームと対戦中の候補に追加されます。</p>
<textarea id="arenaMessages" rows="6" placeholder="次もよろしく！"></textarea>
<button type="button" id="arenaMessageSave">この端末に保存</button><p role="status" id="arenaMessageStatus"></p>`;
function presetSetup(){
 const key='brawlarena.messages',field=$('arenaMessages'),base=dictionaryPresets;
 function update(raw){
  const values=[...new Set(raw.split('\n').map(cleanChat).filter(Boolean))];
  dictionaryPresets=[...new Set([...values,...base])];
  field.value=values.join('\n');
  for(const v of Object.values(quoteView)){v.random=null;v.page=0}
  return values.length
 }
 try{update(localStorage.getItem(key)||'')}catch{}
 $('arenaMessageSave').onclick=()=>{
  const count=update(field.value);
  renderQuotes();
  try{
   localStorage.setItem(key,field.value);
   $('arenaMessageStatus').textContent=count+'件を保存しました。'
  }catch{$('arenaMessageStatus').textContent='この端末に保存できませんでした。今回はそのまま使えます。'}
 }
}
