// Mirror the shared and exact document rules from the static asset build.
// Keep API and audio requests on their original test routes.
const fs=require('node:fs'),assert=require('node:assert/strict');
module.exports=function gamePage(edition){
 const root=process.env.BRAWL_PUBLIC||'public',path=root+'/'+edition+'index.html';
 const headers={};
 let apply=false;
 for(const line of fs.readFileSync(root+'/_headers','utf8').split('\n')){
  if(line.startsWith('/'))apply=line==='/*'||line==='/'+edition;
  else if(apply&&line.trim()){
   const at=line.indexOf(':');
   headers[line.slice(0,at).trim().toLowerCase()]=line.slice(at+1).trim()
  }
 }
 if(edition!=='ness/')assert.match(headers['content-security-policy'],/script-src 'sha256-/);
 assert.equal(headers['referrer-policy'],'strict-origin');
 assert.equal(headers['x-content-type-options'],'nosniff');
 return {path,headers,contentType:'text/html; charset=utf-8'}
};
