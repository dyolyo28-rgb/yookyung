import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
const assets=JSON.parse(fs.readFileSync('scripts/work-thumbnails.json','utf8'));
for(const a of assets){fs.mkdirSync(path.dirname(a.path),{recursive:true});execFileSync('curl',['--fail','--location','--retry','3','--silent','--show-error','--output',a.path,a.url]);const b=fs.readFileSync(a.path);if(b.length<1000||b[0]!==0x89&&b[0]!==0xff)throw Error('Invalid thumbnail '+a.path);}
console.log('Verified '+assets.length+' thumbnail image files');
