import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawn} from 'node:child_process';
const assets=JSON.parse(await fs.readFile('assets/rove/source-assets.json','utf8'));let cursor=0;
await Promise.all(Array.from({length:6},async()=>{while(cursor<assets.length){const a=assets[cursor++];if(!a.path.startsWith('assets/rove/assets/')||a.path.includes('..'))throw Error('Unexpected asset path');await fs.mkdir(path.dirname(a.path),{recursive:true});await new Promise((resolve,reject)=>{const p=spawn('curl',['--fail','--location','--retry','2','--connect-timeout','20','--max-time','180','--silent','--show-error',a.url,'--output',a.path]);p.on('error',reject);p.on('exit',code=>code===0?resolve():reject(Error('Download failed: '+a.path)));});const bytes=await fs.readFile(a.path);if(bytes.length!==a.size||crypto.createHash('sha256').update(bytes).digest('hex')!==a.sha256)throw Error('Source integrity mismatch: '+a.path);}}));
const dir='assets/rove',files=await fs.readdir(dir);let checked=0;
for(const file of files.filter(f=>f.endsWith('.html'))){const html=await fs.readFile(path.join(dir,file),'utf8');for(const m of html.matchAll(/\b(?:src|href|poster)\s*=\s*["']([^"']+)["']/g)){const value=m[1].split(/[?#]/)[0];if(!value||/^(https?:|data:|mailto:|tel:|javascript:|blob:)/.test(value)||value.includes('${'))continue;const local=path.resolve(dir,value);if(!local.startsWith(path.resolve(dir)))throw Error('Unexpected reference '+value);if((await fs.stat(local)).size===0)throw Error('Empty referenced file '+value);checked++;}}
const entry=await fs.readFile(dir+'/index.html','utf8');if(entry.includes('id="rove" class="story"')||entry.includes('<header class="header">')||/src="\.\/scroll\.js/.test(entry))throw Error('Removed hero/navigation still present');
console.log('Copied '+assets.length+' original assets with SHA-256 verification; checked '+checked+' local media references.');
