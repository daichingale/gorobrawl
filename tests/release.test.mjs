import assert from 'node:assert/strict';
import {releaseFor,stamp} from '../scripts/release.mjs';

const page='<head></head><div class="version">3.0.11 · 永夜の巡礼</div><span>Version 2.20</span>';
for(const [title,expected] of [['Update (#52)','3.1.0'],['Another change (#53)','3.1.1'],['Merge pull request #54 from team/update','3.1.2']]){
 const v=releaseFor(title,'f'.repeat(64));
 assert.equal(v,expected);
 const rendered=stamp(page,v,'f'.repeat(64));
 assert.ok(rendered.includes('Version '+v+'</span>'));
 assert.ok(rendered.includes('class="version">'+v+' ·'));
 assert.ok(rendered.includes('content="'+v+'-'));
 assert.equal(v,releaseFor(title,'f'.repeat(64)))
}
assert.notEqual(releaseFor('','1234567'),releaseFor('','7654321'));
assert.throws(()=>stamp('<head>Version 2.20','3.1.0','bad'));
console.log('PASS release numbers across fresh builds, reruns, and missing Git metadata');
