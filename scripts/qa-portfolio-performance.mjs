import {chromium} from 'playwright';import sharp from 'sharp';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome'}),measurements={};
const appPages=[];
async function open(base,hash,reduced=true){
 console.log('OPEN_START '+base+hash);
 const context=await browser.newContext({viewport:{width:1920,height:1080},reducedMotion:reduced?'reduce':'no-preference'});const page=await context.newPage(),errors=[],requests=[];
 await page.addInitScript(()=>{let n=42;Math.random=()=>((n=(1664525*n+1013904223)>>>0)/4294967296);const original=requestAnimationFrame;window.__rafCount=0;window.requestAnimationFrame=fn=>original.call(window,t=>{window.__rafCount++;fn(t)});});
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base))requests.push(r)});
 await page.goto(base+'/'+hash,{waitUntil:'domcontentloaded'});console.log('DOM_READY '+base+hash);await Promise.race([page.evaluate(()=>document.fonts.ready),new Promise((_,reject)=>setTimeout(()=>reject(Error('Font wait timed out '+base+hash)),20000))]);console.log('FONTS_READY '+base+hash);await page.waitForTimeout(3000);await page.locator('img').evaluateAll(async imgs=>Promise.all(imgs.filter(i=>{const b=i.getBoundingClientRect();return b.width>0&&b.height>0&&b.bottom>0&&b.top<innerHeight&&i.currentSrc&&getComputedStyle(i).visibility!=='hidden'}).map(i=>Promise.race([i.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,5000))]))));console.log('IMAGES_READY '+base+hash);
 let bytes=0;for(const response of requests){const size=Number(response.headers()['content-length']);if(size)bytes+=size;}const a=await page.evaluate(()=>window.__rafCount);await page.waitForTimeout(1000);const b=await page.evaluate(()=>window.__rafCount);
 appPages.push({context,page,errors});return {page,errors,bytes,requests:requests.length,idleFrames:b-a};
}
const before=await open('http://127.0.0.1:8766','#main',false),after=await open('http://127.0.0.1:8765','#main',false);
measurements.main={before:{bytes:before.bytes,requests:before.requests,idleFrames:before.idleFrames},after:{bytes:after.bytes,requests:after.requests,idleFrames:after.idleFrames}};
assert(after.bytes<before.bytes,'Main page must load fewer bytes');assert(after.idleFrames<before.idleFrames/3,'Idle trail must stop unnecessary animation frames');
// Moving and stopping still leaves the same 36-card trail, with a large final image.
await after.page.mouse.move(250,400);for(let i=0;i<22;i++)await after.page.mouse.move(250+i*38,400+Math.sin(i/4)*80,{steps:2});await after.page.waitForTimeout(2500);
const trail=await after.page.locator('.image-trail-card').evaluateAll(es=>es.filter(e=>getComputedStyle(e).visibility==='visible').map(e=>({transform:e.style.transform,opacity:e.style.opacity})));assert(trail.length>10);await after.page.waitForTimeout(600);assert.deepEqual(await after.page.locator('.image-trail-card').evaluateAll(es=>es.filter(e=>getComputedStyle(e).visibility==='visible').map(e=>({transform:e.style.transform,opacity:e.style.opacity}))),trail,'Stopped trail remains visible and still');
await before.page.context().close();await after.page.context().close();const diffs=[];
for(const hash of ['#main','#work','#work-01-detail','#work-02-detail','#work-07-detail','#work-05-detail']){
 console.log('COMPARE_START '+hash);
 const b=await open('http://127.0.0.1:8766',hash),a=await open('http://127.0.0.1:8765',hash);
 if(hash==='#work-05-detail'){
  for(const x of [b,a]){const f=x.page.frameLocator('.chak-frame');await f.locator('.cap-stage').first().waitFor();await x.page.waitForTimeout(500);console.log('CHAK_FIRST_IMAGES '+JSON.stringify(await f.locator('.cap-stage').first().locator('img').evaluateAll(es=>es.map(e=>({src:e.getAttribute('src'),pending:e.dataset.capSrc,loaded:e.complete,width:e.naturalWidth})))));await f.locator('.cap-stage').first().locator('img').evaluateAll(async es=>Promise.all(es.map(e=>Promise.race([e.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Chak image decoding stalled: '+e.getAttribute('src'))),10000))]))));}
  const f=a.page.frameLocator('.chak-frame');const initial=await f.locator('[data-cap-src]').count();assert(initial>10,'Chak below-fold images remain deferred');
  let stageIndex=0;for(const stage of await f.locator('.cap-stage').all()){console.log('CHAK_STAGE '+stageIndex++);await stage.evaluate(e=>e.scrollIntoView({block:'center'}));await a.page.waitForTimeout(200);await stage.locator('img').evaluateAll(async es=>Promise.all(es.filter(e=>!e.dataset.capSrc).map(e=>Promise.race([e.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Stage decode timeout: '+e.getAttribute('src'))),10000))]))));assert.equal(await stage.locator('img[data-cap-src]').count(),0,'Visible card images must be loaded, including loop copies');}
  assert.equal(await f.locator('.cap-logo-motion').count(),1);await a.page.locator('.project-close').click();await a.page.waitForURL('**/#work');await a.page.locator('.contents-link[data-project="05"]').click();await a.page.waitForTimeout(500);
 }
 const selector=hash.includes('detail')?'.project-panel':hash==='#work'?'#work-page':'.viewport';
 const first=await b.page.locator(selector).screenshot({type:'png'}),second=await a.page.locator(selector).screenshot({type:'png'});
 const bi=await sharp(first).ensureAlpha().raw().toBuffer({resolveWithObject:true}),ai=await sharp(second).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.deepEqual(ai.info,bi.info,'Screen dimensions preserved '+hash);
 let count=0;for(let i=0;i<bi.data.length;i+=4){if(Math.abs(bi.data[i]-ai.data[i])+Math.abs(bi.data[i+1]-ai.data[i+1])+Math.abs(bi.data[i+2]-ai.data[i+2])>24)count++;}const ratio=count/(bi.info.width*bi.info.height);diffs.push({hash,ratio});assert(ratio<.015,'Visual appearance changed '+hash+' '+ratio);
 if(hash==='#work')assert.equal(await a.page.locator('#work-page-title').textContent(),'Work');
 if(hash==='#work-07-detail'){await a.page.locator('[data-node-id="862:2277"]').dispatchEvent('pointerenter',{pointerType:'mouse'});assert.equal(await a.page.locator('[data-node-id="862:2277"]').getAttribute('data-neo-state'),'1');}
 assert.equal(a.errors.length,0,a.errors.join('\n'));await b.page.context().close();await a.page.context().close();console.log('COMPARE_PASS '+hash+' '+ratio);
}
const mobile=await open('http://127.0.0.1:8765','#work');await mobile.page.setViewportSize({width:390,height:844});await mobile.page.waitForTimeout(150);assert.equal(await mobile.page.evaluate(()=>document.documentElement.scrollWidth),390);
const report=JSON.parse(await fs.readFile('performance-report.json','utf8'));report.measurements=measurements;report.visualComparisons=diffs;await fs.writeFile('performance-report.json',JSON.stringify(report,null,2));console.log('PERFORMANCE_QA_PASS '+JSON.stringify({measurements,diffs,losslessImageSavings:report.imageBytesBefore-report.imageBytesAfter,fontSavings:report.fontBytesBefore-report.fontBytesAfter,images:report.images.length,fonts:report.fonts.length}));await browser.close();