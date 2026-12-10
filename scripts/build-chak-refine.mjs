import fs from 'node:fs/promises';
import path from 'node:path';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {load} from 'cheerio';
import {execFileSync} from 'node:child_process';
import sharp from 'sharp';
const root='assets/chak';await fs.mkdir(root,{recursive:true});
const design=JSON.parse(await fs.readFile('capstone-design.json','utf8')),assets=new Map(),rendered=new Map();
for(const source of design.sources){
 let code=source.code.replace(/import \{ motion \} from "motion\/react";?/g,'').replace(/<motion\./g,'<').replace(/<\/motion\./g,'</');
 const prefix=code.match(/const assetPathPrefix = "([^"]+)";/)?.[1];
 if(prefix)code=code.replace(/\$\{assetPathPrefix\}\/([a-z0-9]+)\.(png|svg)/g,(_,hash,ext)=>{const filename=hash+(ext==='png'?'.webp':'.svg');assets.set(filename,{url:prefix+'/'+hash+'.'+ext,filename,ext});return './'+filename;});
 code=code.replace(/font-\['Pretendard:([^']+)'\]/g,(_,style)=>'font-[Pretendard] '+(/Bold/.test(style)?style==='Bold'?'font-bold':'font-semibold':style==='Medium'?'font-medium':'font-normal'));
 code=code.replace(/font-\['SF_Pro:([^']+)'\]/g,'font-[Arial] font-semibold');
 const output=await build({stdin:{contents:code,loader:'tsx',resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'node',jsx:'automatic',external:['react','react/jsx-runtime']});
 const file=path.resolve('.cap-'+source.id.replace(':','-')+'.mjs');await fs.writeFile(file,output.outputFiles[0].text);const mod=await import('file://'+file);rendered.set(source.id,renderToStaticMarkup(React.createElement(mod.default)));
}
const list=[...assets.values()];
for(const s of design.supplements||[]){const filename='print-'+s.id.replace(':','-')+'.'+s.format;const r=await fetch(s.url);if(!r.ok)throw Error('Print asset '+r.status);await fs.writeFile(root+'/'+filename,Buffer.from(await r.arrayBuffer()));s.filename=filename;}
for(let start=0;start<list.length;start+=5)await Promise.all(list.slice(start,start+5).map(async a=>{const response=await fetch(a.url);if(!response.ok)throw Error(a.filename+': '+response.status);let data=Buffer.from(await response.arrayBuffer());if(a.ext==='png')data=await sharp(data).resize({width:2200,height:2200,fit:'inside',withoutEnlargement:true}).webp({quality:92}).toBuffer();if(!data.length)throw Error('Empty asset');await fs.writeFile(path.join(root,a.filename),data);}));
const groups=[['1108:6247',['1139:8131','1180:14319','1143:8399','1139:8129','1107:6205']],['1108:6343',['1108:6346','1139:8134','1108:6389','1139:8133','1108:6406']],['1108:6372',['1139:8136','1108:6378','1180:11139']],['1108:6381',['1108:6384','1139:8141','1149:8810']]];
let html='';for(const [intro,rows] of groups){const $intro=load(rendered.get(intro));html+='<section class="cap-description">'+$intro('p').map((i,e)=>i===0?'<h3>'+ $intro(e).html()+'</h3>':'<p>'+$intro(e).html()+'</p>').get().join('')+'</section><div class="cap-group">';for(const id of rows){const h=id==='1180:14319'?1040:1020;const $=load(rendered.get(id));for(const s of design.supplements||[]){const target=$('[data-node-id="'+s.id+'"]');if(target.length)target.empty().append('<img src="./'+s.filename+'" alt="착! 디자인 이미지" style="display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain">');}for(const n of design.motion.nodes){const target=$('[data-motion-for="'+n.nodeId+'"]').first();(target.length?target:$('[data-node-id="'+n.nodeId+'"]').first()).attr('data-motion-target',n.nodeId);}for(const s of design.supplements||[]){if(!s.phone)continue;const t=$('[data-node-id="'+s.id+'"]');if(t.length)t.addClass('cap-static-phone').css('overflow','hidden').css('pointer-events','none').attr('role','img').attr('aria-label','착! 모바일 화면');}
for(const id of ['1143:8390','1143:8349']){const t=$('[data-motion-for="'+id+'"]').first();(t.length?t:$('[data-node-id="'+id+'"]').first()).attr('data-hand-motion',id);}
$('[data-name*="iPhone"]').each((i,e)=>{const t=$(e);if(!(t.attr('class')||'').includes('shadow-'))return;t.css('box-shadow','none');t.children('img').css('filter','drop-shadow(8px 12px 9.2px rgba(0,0,0,.24))');t.addClass('cap-shaped-shadow');});
for(const v of design.video){let slot=$('[data-node-id="'+v.id+'"]');if(!slot.length)continue;slot.css('overflow','hidden');slot.append('<video muted loop playsinline preload="none" data-hash="'+v.fills[0].videoHash+'" data-src="./'+v.fills[0].videoHash+'.mp4" poster="./'+v.fills[0].videoHash+'.jpg" aria-label="착 서비스 시연 영상" style="display:block;width:100%;height:100%;object-fit:cover"></video>');}html+='<section class="cap-stage" data-design-section="'+id+'" style="aspect-ratio:1848/'+h+'"><div class="cap-art" style="width:1848px;height:'+h+'px">'+$('body').html()+'</div></section>';}html+='</div>';}
await fs.writeFile(root+'/content.html','<main class="cap-content" aria-label="착! 캡스톤 디자인 프로젝트">'+html+'</main>');
await fs.writeFile('cap-tailwind-input.css','@import "tailwindcss";\n@source "./assets/chak/content.html";');
execFileSync('node',['node_modules/@tailwindcss/cli/dist/index.mjs','-i','cap-tailwind-input.css','-o',root+'/showcase.css','--minify'],{stdio:'inherit'});
let motionCss='';for(const n of design.motion.nodes){const s=n.codeSnippets?.css;if(!s)continue;const props=(s.match(/@property[^}]+\}/g)||[]).join('');let rest=s.replace(/@property[^}]+\}/g,'');const ix=rest.indexOf('@keyframes');motionCss+=props+'[data-motion-target="'+n.nodeId+'"]{'+rest.slice(0,ix)+'}'+rest.slice(ix);}
const extra=await fs.readFile('capstone-runtime.css','utf8');await fs.appendFile(root+'/showcase.css',extra+motionCss);
const runtime=await fs.readFile('capstone-runtime.js','utf8');await fs.writeFile(root+'/runtime.js',runtime);
await fs.writeFile(root+'/detail.html','<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>착! — 캡스톤 디자인</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css"><link rel="stylesheet" href="./showcase.css?v=chak-3"></head><body>'+await fs.readFile(root+'/content.html','utf8')+'<script src="./runtime.js?v=chak-3"></script></body></html>');
console.log('Built '+list.length+' original design assets, 16 visual sections, and 4 text sections.');

