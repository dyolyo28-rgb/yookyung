import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const manifest=JSON.parse(await fs.readFile('neo-assets.json','utf8'));
assert(manifest.length>0);
let downloaded=0;
async function download(asset){
 assert(/^assets\/neo-[a-z0-9-]+\.(png|svg|woff2)$/.test(asset.path));
 const response=await fetch(asset.url,{signal:AbortSignal.timeout(90000)});
 assert(response.ok,`Download ${asset.path}: HTTP ${response.status}`);
 const data=Buffer.from(await response.arrayBuffer());
 assert(data.length>0,`Empty asset: ${asset.path}`);
 if(asset.path.endsWith('.png'))assert(data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),`Not a PNG: ${asset.path}`);
 if(asset.path.endsWith('.svg'))assert(data.toString('utf8').includes('<svg'),`Not an SVG: ${asset.path}`);
 if(asset.path.endsWith('.woff2'))assert.equal(data.toString('ascii',0,4),'wOF2');
 await fs.mkdir(path.dirname(asset.path),{recursive:true});
 await fs.writeFile(asset.path,data);
 console.log(`${++downloaded}/${manifest.length} ${asset.path} (${data.length} bytes)`);
}
for(let i=0;i<manifest.length;i+=4)await Promise.all(manifest.slice(i,i+4).map(download));
console.log('All original design assets saved locally.');
