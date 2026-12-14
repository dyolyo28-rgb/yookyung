import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch(),out='/tmp/yeobaek-images-qa';await fs.mkdir(out,{recursive:true});
async function measure(route){
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),requests=[];page.on('requestfinished',r=>requests.push(r));
 await page.goto('http://127.0.0.1:8765'+route,{waitUntil:'load'});await page.waitForTimeout(2000);
 const entries=await page.evaluate(()=>performance.getEntriesByType('resource').map(e=>({url:e.name,bytes:e.encodedBodySize,type:e.initiatorType})));
 const info=await page.evaluate(()=>({loadedImages:[...document.querySelectorAll('img[data-asset-original]')].filter(e=>e.getAttribute('src')).length,pending:[...document.querySelectorAll('[data-media-src]')].filter(e=>!e.getAttribute('src')).length,videoSources:[...document.querySelectorAll('video')].map(v=>v.getAttribute('src'))}));
 const media=entries.filter(e=>/\/(media|optimized)\//.test(e.url)),bytes=media.reduce((n,e)=>n+e.bytes,0);await page.close();return{bytes,requests:media.length,info};
}
const before=await measure('/assets/yeobaek/qa-before.html'),after=await measure('/yeobaek/');
assert(after.bytes<before.bytes*.35,'initial media bytes shrink by at least65%');assert(after.info.pending>30);assert(after.info.videoSources.filter(Boolean).length<=2,'only nearby videos download initially');assert(!after.info.videoSources.filter(Boolean).some(s=>/demo|perfume_[123]_/.test(s)),'deep videos stay deferred initially');
for(const route of ['/yeobaek/','/#work-03-detail']){
 const page=await browser.newPage({viewport:{width:1440,height:1000}});await page.goto('http://127.0.0.1:8765'+route);await page.waitForTimeout(2000);
 const host=route.includes('#')?page.frameLocator('.yeobaek-frame'):page;
 if(route.includes('#'))await host.locator('.digital-showing').waitFor({state:'attached'});
 const initial=await host.locator('[data-media-src]').evaluateAll(es=>es.filter(e=>!e.getAttribute('src')).length);assert(initial>30,'below-fold media deferred in '+route);
 await host.locator('.digital-showing').scrollIntoViewIfNeeded();await page.waitForTimeout(2000);
 const videos=await host.locator('.digital-device video').evaluateAll(es=>es.map(e=>({src:e.getAttribute('src'),time:e.currentTime,w:e.videoWidth})));assert(videos.every(v=>v.src&&v.time>0&&v.w>0),'demos hydrate and play on scroll '+route);
 console.log('LAZY_MEDIA_PASS '+JSON.stringify({route,initial,videos}));await page.close();
}
const report={before,after,initialSaving:1-after.bytes/before.bytes};await fs.writeFile(out+'/performance.json',JSON.stringify(report,null,2));console.log('PERFORMANCE_PASS '+JSON.stringify(report));await browser.close();
