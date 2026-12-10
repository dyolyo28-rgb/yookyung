import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';

const manifest = JSON.parse(await fs.readFile('assets/fica/asset-manifest.json', 'utf8'));
let next = 0;
await Promise.all(Array.from({length: 6}, async () => {
  while (next < manifest.length) {
    const asset = manifest[next++];
    if (!/^assets\/fica\/(?:[a-f0-9]+|poster-[0-9-]+)\.(svg|png)$/.test(asset.path)) throw Error('Unexpected asset path');
    let failure;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch(asset.url, {signal: AbortSignal.timeout(60000)});
        if (!response.ok) throw Error('HTTP ' + response.status);
        const bytes = Buffer.from(await response.arrayBuffer());
        if (asset.path.endsWith('.png')) { const head=bytes.subarray(0,16); const valid=head.subarray(0,8).toString('hex')==='89504e470d0a1a0a'||head.subarray(0,3).toString('hex')==='ffd8ff'||(head.toString('ascii',0,4)==='RIFF'&&head.toString('ascii',8,12)==='WEBP')||head.toString('ascii',0,3)==='GIF'; if(!valid) throw Error('Unsupported image signature '+head.toString('hex')); }
        if (asset.path.endsWith('.svg') && !bytes.toString('utf8').includes('<svg')) throw Error('Invalid SVG');
        await fs.mkdir(path.dirname(asset.path), {recursive:true});
        await fs.writeFile(asset.path, bytes);
        failure = null;
        break;
      } catch (error) { failure = error; }
    }
    if (failure) throw Error(asset.path + ': ' + failure.message);
  }
}));

for (const file of ['index.html', 'assets/fica/detail.html']) {
  const html = await fs.readFile(file, 'utf8');
  for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    if (match[1].trim()) new vm.Script(match[1], {filename: file});
  }
  if (file.includes('/fica/')) {
    for (const match of html.matchAll(/\bsrc="([^"]+)"/g)) {
      if (/^(https?:|data:)/.test(match[1])) continue;
      await fs.access(path.resolve(path.dirname(file), match[1].split('?')[0]));
    }
    const gifs = [...html.matchAll(/src="video-[\d-]+\.gif"/g)];
    if (gifs.length !== 8) throw Error('Expected eight GIFs');
  }
}
new vm.Script(await fs.readFile('assets/fica/runtime.js', 'utf8'), {filename:'runtime.js'});
const html = await fs.readFile('assets/fica/detail.html', 'utf8');
for (const id of ['1225:34022','1221:20648','1224:32819','1221:27269','1221:27270','1224:32792','1224:32801','1221:27267','1224:32799','1224:32830','1224:33003']) {
  if (!html.includes('data-node-id="' + id + '"')) throw Error('Missing interactive target ' + id);
}
console.log('Validated ' + manifest.length + ' design assets, eight GIFs, routes and JavaScript syntax.');
