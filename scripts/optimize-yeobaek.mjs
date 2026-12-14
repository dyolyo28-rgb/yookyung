import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {execFileSync} from 'node:child_process';
import {optimizeMarkup,restoreOriginalMarkup} from './yeobaek-optimize-markup.mjs';
const root='assets/yeobaek',dir=root+'/optimized';await fs.mkdir(dir,{recursive:true});
const html=restoreOriginalMarkup(await fs.readFile(root+'/detail.html','utf8'));
await fs.writeFile(root+'/qa-before.html',html);
const names=[...new Set([...html.matchAll(/src="\.\/media\/([^"]+)"/g)].map(m=>m[1]))].filter(x=>/\.(png|mp4)$/.test(x));
const manifest={version:1,assets:{}};
let previous={assets:{}};try{previous=JSON.parse(await fs.readFile(dir+'/manifest.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
for(const name of names){
 const input=root+'/media/'+name,stem=name.replace(/\.[^.]+$/,'');let stat;
 try{stat=await fs.stat(input);}catch(e){
  const cached=previous.assets[name];if(e.code!=='ENOENT'||!cached)throw e;
  await fs.access(dir+'/'+cached.file);manifest.assets[name]=cached;console.log('REUSE_UPSCALED '+name);continue;
 }
 const entry={originalBytes:stat.size};
 if(name.endsWith('.png')){
  const meta=await sharp(input).metadata(),file=stem+'.webp',lossless=!!meta.hasAlpha&&!(await sharp(input).stats()).isOpaque;
  await sharp(input).webp({quality:92,lossless,effort:6}).toFile(dir+'/'+file);
  Object.assign(entry,{file,width:meta.width,height:meta.height,lossless});
 }else{
  const file=stem+'.mp4',poster=stem+'.poster.webp';
  const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',input],{encoding:'utf8'}));
  const v=meta.streams.find(s=>s.codec_type==='video');
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',input,'-an','-map_metadata','-1','-c:v','libx264','-preset','medium','-crf','22','-pix_fmt','yuv420p','-vf','scale=trunc(min(1920\\,iw)/2)*2:-2','-movflags','+faststart',dir+'/'+file],{stdio:'inherit'});
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',dir+'/'+file,'-frames:v','1','-vf','scale=960:-2','-c:v','libwebp','-quality','85',dir+'/'+poster],{stdio:'inherit'});
  Object.assign(entry,{file,poster,width:v.width,height:v.height,duration:Number(meta.format.duration)});
 }
 entry.bytes=(await fs.stat(dir+'/'+entry.file)).size;
 manifest.assets[name]=entry;console.log('OPTIMIZED '+JSON.stringify({name,...entry}));
}
manifest.originalBytes=Object.values(manifest.assets).reduce((n,x)=>n+x.originalBytes,0);
manifest.optimizedBytes=Object.values(manifest.assets).reduce((n,x)=>n+x.bytes,0);
await fs.writeFile(dir+'/manifest.json',JSON.stringify(manifest,null,2));
const page=await optimizeMarkup(html);
await fs.writeFile(root+'/detail.html',page);
await fs.mkdir('yeobaek',{recursive:true});
await fs.writeFile('yeobaek/index.html',page.replaceAll('./media/','../assets/yeobaek/media/').replaceAll('./optimized/','../assets/yeobaek/optimized/').replaceAll('./showing.','../assets/yeobaek/showing.'));
console.log('MEDIA_REDUCTION '+JSON.stringify({before:manifest.originalBytes,after:manifest.optimizedBytes,saved:1-manifest.optimizedBytes/manifest.originalBytes}));
