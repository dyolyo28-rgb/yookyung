import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
await fs.mkdir('/tmp/yeobaek-images-qa',{recursive:true});
const expected=['443b3573a31d285d.png','ad3e715d8e385c05.png','f4891c6109a9f7d0.png','9e846571ab695a0f.png','a7412b3d56c2ec78.png','0c3bf27e46408bf2.png','b1d9e7f42c3441a6.svg','1d76fd2382e62874.png','0dd178bc8d99242d.png'];
for(const[name,engine,width,touch]of [['desktop',chromium,1920,false],['tablet',chromium,1440,false],['iphone',webkit,390,true]]){
 const browser=await engine.launch(),page=await browser.newPage({viewport:{width,height:1080},isMobile:touch,hasTouch:touch}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 let layouts=[];
 for(const route of ['/assets/yeobaek/detail.html','/yeobaek/']){
  await page.goto('http://127.0.0.1:8765'+route);await page.locator('.yeobaek-canvas img[data-media-src]').evaluateAll(es=>{for(const e of es){e.loading='eager';e.src=e.dataset.mediaSrc;e.dataset.mediaLoaded='1';}});
await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});
  const imgs=await page.locator('.yeobaek-canvas img').evaluateAll(es=>es.map(i=>({src:i.dataset.assetOriginal||i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0})));
  assert(imgs.every(i=>i.loaded));for(const file of expected)assert(imgs.some(i=>i.src.endsWith(file)),'Missing updated asset '+file);
  const cards=await page.locator('[data-node-id="377:4351"]>div').evaluateAll(es=>es.map(e=>({w:e.offsetWidth,h:e.offsetHeight,x:e.offsetLeft})));
  console.log('IMAGE_GRID '+JSON.stringify({name,route,cards}));await page.locator('[data-node-id="377:4345"]').screenshot({path:'/tmp/yeobaek-images-qa/grid-check-'+name+'.png'});
  assert.equal(cards.length,3);assert(cards.every(c=>c.w===600&&c.h===556));assert.equal(cards[1].x-cards[0].x,624);assert.equal(cards[2].x-cards[1].x,624);
  const geom=await page.locator('[data-node-id="405:5323"],[data-node-id="476:6062"],[data-node-id="377:4788"]').evaluateAll(es=>es.map(e=>({id:e.dataset.nodeId,x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight})));
  assert.equal(await page.locator('[data-node-id="484:6108"]').count(),1);assert.equal(await page.locator('[data-node-id="377:4772"]').count(),0);assert.equal(await page.locator('video').count(),7);assert.equal(await page.locator('[data-logo-motion]').count(),2);
  const final=await page.locator('[data-node-id="433:5961"]').evaluate(e=>({parent:e.parentElement.dataset.nodeId,gap:e.offsetTop-(e.previousElementSibling.offsetTop+e.previousElementSibling.offsetHeight)}));assert.deepEqual(final,{parent:'377:4836',gap:24});
  assert.equal(await page.locator('[data-node-id="433:5873"]').evaluate(e=>getComputedStyle(e).boxShadow),'none');
  assert((await page.locator('[data-node-id="433:5873"]>img').evaluate(e=>getComputedStyle(e).filter)).includes('drop-shadow'));
  const crop=await page.locator('.revised-final-image').evaluate(e=>({x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.getBoundingClientRect().height/(document.querySelector('.yeobaek-canvas').getBoundingClientRect().width/1920)}));assert.equal(crop.x,0);assert.equal(crop.w,1848);assert(Math.abs(crop.h-1035.692)<.1);
  const row=await page.locator('.digital-showing').evaluate(e=>({w:e.offsetWidth,gap:parseFloat(getComputedStyle(e).gap)}));assert.deepEqual(row,{w:1850,gap:24});
  const devices=await page.locator('.digital-device').evaluateAll(es=>es.map(e=>({w:e.offsetWidth,h:e.offsetHeight,r:getComputedStyle(e).borderRadius,overflow:getComputedStyle(e).overflow})));assert.deepEqual(devices,[{w:1050,h:591,r:'9px',overflow:'hidden'},{w:280,h:616,r:'40px',overflow:'hidden'}]);
  for(const id of ['489:6133','494:6142']){
   const device=page.locator('[data-node-id="'+id+'"]');await device.scrollIntoViewIfNeeded();await page.waitForTimeout(1500);
   const video=device.locator('video');await video.evaluate(e=>e.readyState>=2?Promise.resolve():new Promise((r,j)=>{e.addEventListener('loadeddata',r,{once:true});setTimeout(()=>j(Error('demo load timeout')),20000)}));
   const media=await video.evaluate(e=>({w:e.videoWidth,h:e.videoHeight,time:e.currentTime,muted:e.muted,loop:e.loop,inline:e.playsInline}));assert(media.w>0&&media.h>0&&media.time>0&&media.muted&&media.loop&&media.inline);console.log('DEVICE_DEMO '+JSON.stringify({name,route,id,media}));
  }
  const poster=await page.locator('[data-node-id="476:6087"]').evaluate(e=>({x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight}));assert.deepEqual(poster,{x:-51,y:-57,w:1950,h:1320});
  assert.equal(await page.locator('[data-node-id="377:4355"]').evaluate(e=>getComputedStyle(e).fontSize),'20px');
  if(route==='/yeobaek/'&&name==='desktop')for(const id of ['433:5873','377:4836','494:6146'])await page.locator('[data-node-id="'+id+'"]').screenshot({path:'/tmp/yeobaek-images-qa/'+id.replace(':','-')+'.png'});
  if(route==='/yeobaek/'&&name==='iphone'){await page.locator('[data-node-id="494:6146"]').scrollIntoViewIfNeeded();await page.screenshot({path:'/tmp/yeobaek-images-qa/iphone-devices.png'});await page.locator('[data-node-id="476:6062"]').scrollIntoViewIfNeeded();await page.screenshot({path:'/tmp/yeobaek-images-qa/iphone-poster.png'});}
  layouts.push(geom);
 }
 assert.deepEqual(layouts[0],layouts[1],'Both versions share layout');assert.deepEqual(errors,[]);console.log('IMAGE_SYNC_PASS '+JSON.stringify({name,width,layouts:layouts[0]}));await browser.close();
}
