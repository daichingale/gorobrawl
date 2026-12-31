import {readFileSync} from 'node:fs';

// Embed only the active mark so the service-bound Ness client needs no extra asset route.
export function communityLogo(page,edition){
 const ness=edition==='ness',name=ness?'ネス窓':'GORO';
 const mark=readFileSync(new URL('../assets/titles/'+edition+'.webp',import.meta.url)).toString('base64');
 const old='<h1 id="arenaTitleLogo"><span>'+name+'</span><span>BRAWL</span></h1>';
 if(!page.includes(old))throw Error('Missing title for '+edition);
 return page.replace(old,`<h1 id="arenaTitleLogo"><img width="720" height="480" alt="${name} BRAWL" src="data:image/webp;base64,${mark}" fetchpriority="high"></h1>`)
 .replace('</head>',`<style>
 #arenaTitle .title-seal{display:none}
 #arenaTitle .title-heading{bottom:auto;max-width:100%;width:min(100%,414px,48svh);margin-bottom:clamp(16px,3.5svh,38px);--metal:${ness?'#c7eaff':'#ffdc92'}}
 #arenaTitle #arenaTitleLogo{font-size:20px;line-height:1.2;text-align:center}
 #arenaTitleLogo img{display:block;width:100%;height:auto;filter:drop-shadow(0 3px 4px #02040ab3)}
 #arenaTitle .title-chapter{display:flex;align-items:center;gap:12px;justify-content:center;margin:10px 0 0;padding-left:.42em;color:var(--metal);white-space:nowrap;letter-spacing:.42em;text-shadow:0 1px 4px #000}
 #arenaTitle .title-chapter:before,#arenaTitle .title-chapter:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,var(--metal));opacity:.75}
 #arenaTitle .title-chapter:after{transform:rotate(180deg)}
 @media(orientation:portrait) and (min-height:740px) and (max-width:500px){#arenaTitle[data-sky=dawn] .title-heading{bottom:4svh}}
 @media(max-width:700px) and (orientation:portrait){
  #arenaTitle .title-heading{width:min(90%,36svh);margin-inline:auto}
  #arenaTitle{padding-top:max(22px,env(safe-area-inset-top))}
 }
 @media(orientation:landscape) and (max-height:550px){
  #arenaTitle .title-heading{width:min(98%,80svh);margin:0 auto}
 }
 </style></head>`);
}
