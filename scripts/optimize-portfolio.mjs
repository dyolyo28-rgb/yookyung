import fs from 'node:fs/promises';import path from 'node:path';import sharp from 'sharp';import {transform} from 'esbuild';
if(await fs.stat('performance-report.json').catch(()=>null)){console.log('Reusing optimized checkpoint for verification');process.exit(0);}
const walk=async dir=>(await Promise.all((await fs.readdir(dir,{withFileTypes:true})).map(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]))).flat();
const files=await walk('assets'),images=[],fonts=JSON.parse(await fs.readFile('font-optimization.json','utf8'));
const visiblePixels=async file=>{const b=await sharp(file).ensureAlpha().raw().toBuffer();for(let i=0;i<b.length;i+=4)if(b[i+3]===0)b[i]=b[i+1]=b[i+2]=0;return b};
for(const file of files.filter(f=>f.endsWith('.png'))){
 const stat=await fs.stat(file);if(stat.size<8192)continue;const metadata=await sharp(file).metadata();if(metadata.depth!=='uchar')continue;
 const out=file.replace(/\.png$/,'.lossless.webp');
 await sharp(file,{limitInputPixels:false}).keepMetadata().webp({lossless:true,effort:6}).toFile(out);
 const size=(await fs.stat(out)).size;
 if(size>=stat.size){await fs.unlink(out);continue;}
 const original=await visiblePixels(file),optimized=await visiblePixels(out);
 if(!original.equals(optimized)){await fs.unlink(out);continue;}
 images.push({from:file,to:out,before:stat.size,after:size});
}
const replacements=[...images,...fonts];
for(const file of ['index.html',...files.filter(f=>/\.(html|css|js)$/.test(f))]){
 let s=await fs.readFile(file,'utf8');
 for(const item of replacements){const name=path.basename(item.from),next=path.basename(item.to);s=s.replaceAll(name,next);}
 s=s.replace(/(url\([^)]*\.woff2['"]?\))\s*format\(['"](?:opentype|truetype|woff)['"]\)/g,'$1 format(\'woff2\')');
 if(file.endsWith('.html'))s=s.replace(/<img\b[^>]*>/g,tag=>{if(!/\bloading=/.test(tag))tag=tag.replace('<img','<img loading="lazy"');if(!/\bdecoding=/.test(tag))tag=tag.replace('<img','<img decoding="async"');return tag;});
 await fs.writeFile(file,s);
}
// Stop scheduling frames once the original trail has completely settled. Keep its pixels in place.
let trail=await fs.readFile('assets/image-trail.js','utf8');
trail=trail.replace('destroyed=false,rafId=0;','destroyed=false,rafId=0,inView=true,lastInput=performance.now();');
trail=trail.replace('function clear(){','function wake(){if(destroyed||document.hidden||!inView||rafId)return;lastStep=performance.now()-16.67;rafId=requestAnimationFrame(tick)}\n function input(){lastInput=performance.now();wake()}\n function clear(){');
trail=trail.replace('pointer=localPoint(e)});','pointer=localPoint(e);input()});').replace('if(!ignored(e))pointer=localPoint(e)','if(!ignored(e)){pointer=localPoint(e);input()}');
trail=trail.replace("listen(document,'visibilitychange',()=>{if(document.hidden)pointer=null});","listen(document,'visibilitychange',()=>{if(document.hidden){pointer=null;cancelAnimationFrame(rafId);rafId=0}else wake()});\n const visibility=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(inView)wake();else{pointer=null;cancelAnimationFrame(rafId);rafId=0}});visibility.observe(host);");
trail=trail.replace('sprites.forEach(s=>paint(s,now))}','sprites.forEach(s=>paint(s,now));input()}');
trail=trail.replace("function tick(now){if(destroyed)return;liveStep(now);rafId=requestAnimationFrame(tick)}","function tick(now){rafId=0;if(destroyed||document.hidden||!inView)return;liveStep(now);if(now-lastInput<2200)rafId=requestAnimationFrame(tick)}");
trail=trail.replace('resize();rafId=requestAnimationFrame(tick);','resize();wake();').replace('observer?.disconnect();cards.remove();','observer?.disconnect();visibility.disconnect();cards.remove();');
if(!trail.includes('now-lastInput<2200')||!trail.includes('pointer=localPoint(e);input()'))throw Error('Trail patch failed');await fs.writeFile('assets/image-trail.js',trail);
// Avoid building the hero's 36-image trail on a direct visit to a work/detail route.
let main=await fs.readFile('assets/main-trail.js','utf8');main=main.replace('const trail=createImageTrail(host,{captureTouch:false,zIndex:3});','let trail=null;');main=main.replace("document.body.classList.toggle('hero-at-top',atTop);","if(atTop&&!trail)trail=createImageTrail(host,{captureTouch:false,zIndex:3});document.body.classList.toggle('hero-at-top',atTop);");main=main.replace('trail.destroy()','trail?.destroy()');await fs.writeFile('assets/main-trail.js',main);
// Inside the tall detail iframe, load only assets close to the parent's actual viewport.
for(const file of ['assets/chak/detail.html','assets/chak/content.html']){
 let s=await fs.readFile(file,'utf8');s=s.replace(/<img\b[^>]*>/g,tag=>tag.replace(/\bsrc="([^\"]+)"/,(_,src)=>`data-cap-src="${src}" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="`));await fs.writeFile(file,s);
}
let runtime=await fs.readFile('assets/chak/runtime.js','utf8');
runtime=runtime.replace('chatLoops=[],tabs=[];','chatLoops=[],tabs=[],pendingImages=new Set(document.querySelectorAll(\'[data-cap-src]\'));');
runtime=runtime.replace(' lastLogoViewport={top,bottom,active};',` lastLogoViewport={top,bottom,active};active=!!active&&!document.hidden;
 const incoming=[];for(const img of pendingImages){const b=img.getBoundingClientRect();if(active&&b.bottom>top-900&&b.top<bottom+900)incoming.push(img);}
 for(const img of incoming){img.src=img.dataset.capSrc;delete img.dataset.capSrc;pendingImages.delete(img);}`);
runtime=runtime.replace('if(visible&&!reduced.matches)video.play().catch(()=>{video.controls=true;});else video.pause();','if(visible&&!reduced.matches){if(video.paused)video.play().catch(()=>{video.controls=true;});}else if(!video.paused)video.pause();');
runtime=runtime.replace('resize();\n})();',"addEventListener('visibilitychange',()=>update(lastLogoViewport));\nresize();\n})();");
await fs.writeFile('assets/chak/runtime.js',runtime);
let index=await fs.readFile('index.html','utf8');
index=index.replace("active=open&&currentProject==='05';","active=open&&currentProject==='05'&&!document.hidden;");
index=index.replace("panel.addEventListener('scroll',scheduleFrame,{passive:true});","document.addEventListener('visibilitychange',scheduleFrame);panel.addEventListener('scroll',scheduleFrame,{passive:true});");
index=index.replace('title=article.querySelector(\'h2\');',"const firstImage=article.querySelector('img');if(firstImage){firstImage.loading='eager';firstImage.fetchPriority='high';}title=article.querySelector('h2');");
index=index.replace('<link rel="preconnect" href="https://fonts.googleapis.com">','<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin><link rel="preconnect" href="https://fonts.googleapis.com">');
index=index.replace(/href="(assets\/[^\"]+\.css)(?:\?[^\"]*)?"/g,'href="$1?v=perf-1"');
index=index.replace(/(<script src="[^"]+)(\?v=[^"]+)("><\/script>)/g,'$1?v=perf-1$3').replaceAll('chak-7','perf-1');
index=await replaceAsync(index,/<style>([\s\S]*?)<\/style>/g,async(_,css)=>'<style>'+(await transform(css,{loader:'css',minify:true})).code+'</style>');
index=await replaceAsync(index,/<script>([\s\S]*?)<\/script>/g,async(_,js)=>'<script>'+(await transform(js,{loader:'js',minify:true,target:'es2020'})).code+'</script>');await fs.writeFile('index.html',index);
for(const file of (await walk('assets')).filter(f=>/\.(css|js)$/.test(f))){const s=await fs.readFile(file,'utf8');await fs.writeFile(file,(await transform(s,{loader:file.endsWith('.css')?'css':'js',minify:true,target:'es2020'})).code);}
for(const file of ['assets/chak/detail.html','assets/chak/content.html']){let s=await fs.readFile(file,'utf8');await fs.writeFile(file,s.replaceAll('chak-7','perf-1'));}
const report={images,fonts,imageBytesBefore:images.reduce((s,x)=>s+x.before,0),imageBytesAfter:images.reduce((s,x)=>s+x.after,0),fontBytesBefore:fonts.reduce((s,x)=>s+x.before,0),fontBytesAfter:fonts.reduce((s,x)=>s+x.after,0)};await fs.writeFile('performance-report.json',JSON.stringify(report,null,2));console.log('LOSSLESS_OPTIMIZATION '+JSON.stringify({...report,images:images.length,fonts:fonts.length}));
async function replaceAsync(source,re,fn){const matches=[...source.matchAll(re)],values=await Promise.all(matches.map(m=>fn(...m)));let i=0;return source.replace(re,()=>values[i++]);}