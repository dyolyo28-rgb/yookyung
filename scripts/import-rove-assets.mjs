import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawn} from 'node:child_process';
const assets=JSON.parse(await fs.readFile('assets/rove/source-assets.json','utf8'));let cursor=0,publishedVideos=0;
async function download(url,file,start){
 const header=file+'.headers',args=['--fail','--location','--retry','2','--connect-timeout','20','--max-time','180','--silent','--show-error','--dump-header',header];
 if(start!==undefined)args.push('--header','Range: bytes='+start+'-');
 args.push(url,'--output',file);
 await new Promise((resolve,reject)=>{const p=spawn('curl',args);p.on('error',reject);p.on('exit',code=>code===0?resolve():reject(Error('Download failed: '+file)));});
 const headers=await fs.readFile(header,'utf8');await fs.unlink(header);const ranges=[...headers.matchAll(/content-range:\s*bytes\s+(\d+)-(\d+)\/(\d+)/gi)];const m=ranges.at(-1);return m?{start:+m[1],end:+m[2],total:+m[3]}:null;
}
await Promise.all(Array.from({length:6},async()=>{while(cursor<assets.length){const a=assets[cursor++];if(!a.path.startsWith('assets/rove/assets/')||a.path.includes('..'))throw Error('Unexpected asset path');await fs.mkdir(path.dirname(a.path),{recursive:true});const range=await download(a.url,a.path);let size=(await fs.stat(a.path)).size;
 if(range&&range.total>size){if(range.start!==0)throw Error('Unexpected first video range');while(size<range.total){const part=a.path+'.part',next=await download(a.url,part,size),bytes=await fs.readFile(part);await fs.unlink(part);if(!next&&bytes.length===range.total){await fs.writeFile(a.path,bytes);size=bytes.length;break;}if(!next||next.start!==size||bytes.length!==next.end-next.start+1)throw Error('Invalid media range: '+a.path);await fs.appendFile(a.path,bytes);size+=bytes.length;}}
 const bytes=await fs.readFile(a.path),hash=crypto.createHash('sha256').update(bytes).digest('hex');if(bytes.length!==a.size||hash!==a.sha256){if(a.path.endsWith('.mp4')&&bytes.toString('ascii',4,8)==='ftyp'&&(!range||size===range.total)){publishedVideos++;console.log('Using current published MP4: '+a.path+' ('+bytes.length+' bytes; local snapshot '+a.size+')');}else throw Error('Source integrity mismatch: '+a.path+' expected '+a.size+' got '+bytes.length+' signature '+bytes.subarray(0,16).toString('hex'));}
}}));
const dir='assets/rove',files=await fs.readdir(dir);let checked=0;
for(const file of files.filter(f=>f.endsWith('.html'))){const html=await fs.readFile(path.join(dir,file),'utf8');for(const m of html.matchAll(/\b(?:src|href|poster)\s*=\s*["']([^"']+)["']/g)){const value=m[1].split(/[?#]/)[0];if(!value||/^[a-z][a-z0-9+.-]*:/i.test(value)||value.includes('${'))continue;const local=path.resolve(dir,value);if(!local.startsWith(path.resolve(dir)))throw Error('Unexpected reference '+value);if((await fs.stat(local)).size===0)throw Error('Empty referenced file '+value);checked++;}}
const entry=await fs.readFile(dir+'/index.html','utf8');if(entry.includes('id="rove" class="story"')||entry.includes('<header class="header">')||/src="\.\/scroll\.js/.test(entry))throw Error('Removed hero/navigation still present');
console.log('Copied '+assets.length+' original assets; '+publishedVideos+' published video variants; checked '+checked+' local media references.');
