import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import {spawn} from 'node:child_process';
const assets=JSON.parse(await fs.readFile('assets/fica/refinement-manifest.json','utf8'));
let cursor=0;
await Promise.all(Array.from({length:4},async()=>{while(cursor<assets.length){const a=assets[cursor++];if(!/^assets\/fica\/[a-f0-9]+\.(png|svg)$/.test(a.path))throw Error('Unexpected asset path');await fs.mkdir(path.dirname(a.path),{recursive:true});await new Promise((resolve,reject)=>{const p=spawn('curl',['--fail','--location','--retry','2','--silent','--show-error',a.url,'--output',a.path]);p.on('error',reject);p.on('exit',code=>code===0?resolve():reject(Error(a.path+' download failed')));});if((await fs.stat(a.path)).size===0)throw Error('Empty asset '+a.path);}}));
const html=await fs.readFile('assets/fica/detail.html','utf8');
for(const m of html.matchAll(/\b(?:src|href)="([^"#]+)"/g)){if(/^(https?:|data:)/.test(m[1]))continue;const file=path.resolve('assets/fica',m[1].split('?')[0]);if((await fs.stat(file)).size===0)throw Error('Empty file '+file);}
const videos=[...html.matchAll(/<video\b([^>]+)>/g)];if(videos.length!==9||videos.some(m=>!m[1].includes(' muted')||!m[1].includes(' loop')||!m[1].includes(' playsinline')))throw Error('Video configuration mismatch');
new vm.Script(await fs.readFile('assets/fica/runtime.js','utf8'));
console.log('Imported 14 replacement assets. Verified static file references, nine muted looping videos, and JavaScript syntax.');
