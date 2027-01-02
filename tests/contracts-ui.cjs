const assert=require('node:assert/strict'),fs=require('node:fs');
for(const file of ['public/index.html','public/arena/index.html','public/ness/index.html']){
 const html=fs.readFileSync(file,'utf8');
 assert.match(html,/id="localContract"/i,file);
 assert.match(html,/value="berserker"/i,file);
 assert.match(html,/value="sky"/i,file);
 assert.match(html,/contract:contractId\(\$\('localContract'\)\?\.value\)/,file);
 assert.match(html,/hostBadge[^\n]*contractName\(r\.contract\)/,file);
}
console.log('PASS contract selector and local settings wiring in all three editions');
