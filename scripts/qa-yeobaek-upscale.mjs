import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import sharp from 'sharp';
const out='/tmp/yeobaek-upscale-review';await fs.mkdir(out,{recursive:true});
const expected=["377:1899","377:1914","377:4360","377:4345","377:1921","505:6201","377:4368","377:4338","377:4383","377:4728","377:4724","405:5334","405:5319","405:5323","377:4723","476:6062","377:4788","377:4799","494:6146","377:4826","377:4836","377:4850"];
const names=["ad3e715d8e385c05.png","1d76fd2382e62874.png","0dd178bc8d99242d.png"];
const manifest=JSON.parse(await fs.readFile('assets/yeobaek/optimized/manifest.json','utf8'));
for(const name of names){const a=manifest.assets[name],m=await sharp('assets/yeobaek/optimized/'+a.file).metadata();assert(a.bytes>0);assert.equal(m.width,a.width);assert.equal(m.height,a.height);}
for(const [engine,width,touch]of [[chromium,1920,false],[chromium,1440,false],[webkit,390,true]]){
 const browser=await engine.launch(),page=await browser.newPage({viewport:{width,height:1080},isMobile:touch,hasTouch:touch}),errors=[];page.on('pageerror',e=>errors.push(e.message));const layouts=[];
 for(const route of ['/assets/yeobaek/detail.html','/yeobaek/']){
  await page.goto('http://127.0.0.1:8765'+route);await page.evaluate(()=>document.fonts.ready);
  const pending=await page.locator('[data-media-src]').evaluateAll(es=>es.filter(e=>!e.getAttribute('src')).length);assert(pending>10,'media still deferred before scroll');
  assert.deepEqual(await page.locator('[data-node-id="377:1898"]').evaluate(e=>[...e.children].map(c=>c.dataset.nodeId)),expected);
  await page.locator('img[data-media-src]').evaluateAll(es=>{for(const e of es){e.loading='eager';e.src=e.dataset.mediaSrc;e.dataset.mediaLoaded='1';}});
  await page.locator('.yeobaek-canvas img').evaluateAll(async es=>Promise.all(es.map(e=>e.decode())));
  for(const name of names){const es=page.locator('img[data-asset-original="'+name+'"]');assert.equal(await es.count(),1);assert(await es.evaluate(e=>e.naturalWidth>0&&e.src.endsWith(e.dataset.assetOriginal.replace('.png','.webp'))));}
  const geom=await page.locator('[data-node-id="480:6094"],[data-node-id="449:6026"],[data-node-id="410:5403"]').evaluateAll(es=>es.map(e=>({id:e.dataset.nodeId,x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight})));
  assert.deepEqual(geom.find(e=>e.id==='449:6026'),{id:'449:6026',x:0,y:0,w:1848,h:1020});
  assert.deepEqual(geom.find(e=>e.id==='410:5403'),{id:'410:5403',x:0,y:0,w:912,h:1020});
  assert.equal(await page.locator('[data-node-id="480:6094"] img').first().evaluate(e=>getComputedStyle(e).opacity),'0.91');
  assert.equal(await page.locator('[data-logo-motion]').count(),2);assert.equal(await page.locator('video').count(),7);
  if(route==='/yeobaek/'&&width===1920){
   for(const id of ['377:4345','377:4338','410:5403']){const png=await page.locator('[data-node-id="'+id+'"]').screenshot();await sharp(png).resize({width:1000,withoutEnlargement:true}).jpeg({quality:92}).toFile(out+'/'+id.replace(':','-')+'.jpg');}
   await page.locator('[data-node-id="377:1898"]').evaluate(e=>e.offsetHeight);
  }
  layouts.push(geom);console.log('UPSCALE_ORDER_PASS '+JSON.stringify({width,route,pending,geom}));
 }
 assert.deepEqual(layouts[0],layouts[1]);assert.deepEqual(errors,[]);await browser.close();
}
