import fs from 'node:fs/promises';
import sharp from 'sharp';
const dir='assets/yeobaek/optimized',manifest=JSON.parse(await fs.readFile(dir+'/manifest.json','utf8'));
const replacements={"31fc13cc751578c6":"ad3e715d8e385c05","fd00f358453d9c66":"1d76fd2382e62874","4640d4d8652dfe91":"0dd178bc8d99242d"};
for(const [oldName,stem]of Object.entries(replacements)){
 const input='assets/yeobaek/media/'+stem+'.png',raw=await fs.stat(input),meta=await sharp(input).metadata(),lossless=!!meta.hasAlpha&&!(await sharp(input).stats()).isOpaque;
 const file=stem+'.webp';await sharp(input).webp({quality:94,lossless,effort:6}).toFile(dir+'/'+file);
 const derived=await sharp(dir+'/'+file).metadata();if(derived.width!==meta.width||derived.height!==meta.height)throw Error('Upscale dimensions changed');
 delete manifest.assets[oldName+'.png'];
 manifest.assets[stem+'.png']={originalBytes:raw.size,file,width:meta.width,height:meta.height,lossless,bytes:(await fs.stat(dir+'/'+file)).size};
 console.log('UPSCALED_ASSET '+JSON.stringify({name:stem+'.png',...manifest.assets[stem+'.png']}));
}
manifest.originalBytes=Object.values(manifest.assets).reduce((n,x)=>n+x.originalBytes,0);manifest.optimizedBytes=Object.values(manifest.assets).reduce((n,x)=>n+x.bytes,0);
await fs.writeFile(dir+'/manifest.json',JSON.stringify(manifest,null,2));
