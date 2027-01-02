// Use an existing Chromium or install a pinned, test-only Linux headless build.
// The browser lives outside the application; it is not shipped to Cloudflare.
// node scripts/test-browser.mjs [tests/roster-latency.cjs ...args]
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {mkdirSync,copyFileSync,chmodSync,constants} from 'node:fs';
import {homedir,platform,arch} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const cache=join(homedir(),'.cache','brawl-browser'),cached=join(cache,'chromium');
const version=path=>{
 if(!path)return false;
 const result=spawnSync(path,['--version'],{encoding:'utf8',timeout:10000});
 return result.status===0&&/Chrom(?:e|ium)/i.test(result.stdout)
};
const require=createRequire(import.meta.url);
let conventional;
try{conventional=require('playwright').chromium.executablePath()}catch{}
let executable=[process.env.CHROMIUM,cached,conventional,'/usr/bin/chromium'].find(version);
if(!executable){
 if(platform()!=='linux'||arch()!=='x64')throw Error('Install Playwright Chromium or set CHROMIUM to a working browser executable.');
 mkdirSync(cache,{recursive:true});
 const args=['install','--prefix',cache,'--no-audit','--no-fund','@sparticuz/chromium@158.0.1'];
 let install=spawnSync('npm',[...args,'--offline'],{stdio:['ignore',2,2]});
 if(install.status!==0)install=spawnSync('npm',args,{stdio:['ignore',2,2]});
 if(install.status!==0)throw Error('Could not install the pinned test Chromium.');
 const {default:browser}=await import(pathToFileURL(join(cache,'node_modules','@sparticuz','chromium','build','index.js')));
 const unpacked=await browser.executablePath();
 if(!version(unpacked))throw Error('Installed test Chromium does not start.');
 try{copyFileSync(unpacked,cached,constants.COPYFILE_EXCL);chmodSync(cached,0o700)}catch(e){if(e.code!=='EEXIST'||!version(cached))throw e}
 executable=cached
}
const args=process.argv.slice(2);
if(!args.length)console.log(executable);
else{
 const result=spawnSync(process.execPath,args,{stdio:'inherit',env:{...process.env,CHROMIUM:executable}});
 if(result.error)throw result.error;
 process.exitCode=result.status??1
}
