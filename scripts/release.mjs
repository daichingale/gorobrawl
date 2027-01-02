import {execFileSync} from 'node:child_process';

// 4.5 adds aerial defense. Read only HEAD so shallow Cloudflare checkouts
// and full local clones agree, even if public/ contains an old generated page.
const series='4.5', firstPR=182;
export function headSubject(){
 try {
  return execFileSync('git',['log','-1','--format=%s'],{
   cwd:new URL('../',import.meta.url),encoding:'utf8',stdio:['ignore','pipe','ignore']
  }).trim();
 }catch{return ''}
}
export function releaseFor(subject,fingerprint){
 const pr=subject.match(/\(#(\d+)\)$/)?.[1]??subject.match(/^Merge pull request #(\d+)\b/)?.[1];
 if(pr&&Number(pr)>=firstPR)return series+'.'+(Number(pr)-firstPR);
 if(pr&&Number(pr)>=181)return '4.4.'+(Number(pr)-181);
 if(pr&&Number(pr)>=180)return '4.3.'+(Number(pr)-180);
 if(pr&&Number(pr)>=179)return '4.2.'+(Number(pr)-179);
 if(pr&&Number(pr)>=174)return '4.1.'+(Number(pr)-174);
 if(pr&&Number(pr)>=162)return '4.0.'+(Number(pr)-162);
 if(pr&&Number(pr)>=161)return '3.9.'+(Number(pr)-161);
 if(pr&&Number(pr)>=160)return '3.8.'+(Number(pr)-160);
 if(pr&&Number(pr)>=159)return '3.7.'+(Number(pr)-159);
 if(pr&&Number(pr)>=158)return '3.6.'+(Number(pr)-158);
 if(pr&&Number(pr)>=157)return '3.5.'+(Number(pr)-157);
 if(pr&&Number(pr)>=156)return '3.4.'+(Number(pr)-156);
 if(pr&&Number(pr)>=155)return '3.3.'+(Number(pr)-155);
 if(pr&&Number(pr)>=147)return '3.2.'+(Number(pr)-147);
 if(pr&&Number(pr)>=52)return '3.1.'+(Number(pr)-52);
 // Direct commits and source archives still get a visible, reproducible build ID.
 return series+'.0+'+fingerprint.slice(0,7)
}
export function stamp(page,version,fingerprint){
 const updated=page.replace(/(Version |class="version">)\d+\.\d+(?:\.\d+)?(?:\+[a-f0-9]+)?/g,(_,label)=>label+version)
  .replace('<head>','<head>\n<meta name="build" content="'+version+'-'+fingerprint+'">');
 for(const label of ['Version ','class="version">','name="build" content="']){
  if(!updated.includes(label+version))throw Error('Missing version: '+label)
 }
 return updated
}
