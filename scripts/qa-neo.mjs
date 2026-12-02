import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch(process.env.PLAYWRIGHT_USE_SYSTEM_CHROME==='1'?{channel:'chrome'}:{});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:8765/#work-07-detail');
await page.locator('.neo-body').waitFor();
await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.neo-body img')].map(img=>{img.loading='eager';return img.decode();}));});
const geometry=await page.evaluate(()=>{const canvas=document.querySelector('.neo-canvas'),stage=document.querySelector('.neo-stage'),panel=document.querySelector('#project-detail'),contents=document.querySelector('.work-contents');return {canvas:canvas.getBoundingClientRect().toJSON(),stage:stage.getBoundingClientRect().toJSON(),panel:panel.getBoundingClientRect().toJSON(),contents:contents.getBoundingClientRect().toJSON()};});
assert(Math.abs(geometry.canvas.height-geometry.stage.height)<2);
assert(geometry.contents.left>=geometry.panel.right);
for(const [id,y,w,h] of [['870:2724',4118,1920,1134.506],['872:2844',9229,1920,1081]]){
 const dimensions=await page.locator(`.neo-body [data-node-id="${id}"]`).evaluate(el=>{const base=el.closest('.neo-canvas'),s=base.getBoundingClientRect().width/1920,b=el.getBoundingClientRect(),r=base.getBoundingClientRect();return {y:(b.y-r.y)/s,w:b.width/s,h:b.height/s,naturalWidth:el.querySelector('img').naturalWidth,naturalHeight:el.querySelector('img').naturalHeight};});
 assert(Math.abs(dimensions.y-y)<.1);assert(Math.abs(dimensions.w-w)<.1);assert(Math.abs(dimensions.h-h)<.1);assert(dimensions.naturalWidth>0);assert(dimensions.naturalHeight>0);
}
const glyph=page.locator('.neo-body [data-node-id="835:2781"]');
await glyph.scrollIntoViewIfNeeded();
assert.equal(await glyph.locator('.neo-jamo-row').count(),7);
assert.equal(await glyph.locator('.neo-jamo-row>span').count(),33);
const boxes1=await glyph.locator('.neo-jamo-row>span').evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().toJSON()));
const weight1=await glyph.evaluate(el=>getComputedStyle(el).fontVariationSettings);
await page.waitForTimeout(1300);
const weight2=await glyph.evaluate(el=>getComputedStyle(el).fontVariationSettings);
const boxes2=await glyph.locator('.neo-jamo-row>span').evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().toJSON()));
assert.notEqual(weight1,weight2);
for(let i=0;i<boxes1.length;i++){assert(Math.abs(boxes1[i].x-boxes2[i].x)<.1);assert(Math.abs(boxes1[i].y-boxes2[i].y)<.1);}
await page.emulateMedia({reducedMotion:'reduce'});
for(const id of ['862:2282','862:2283','862:2284','862:2291','862:2289','862:2201','862:2213']){
 const element=page.locator(`.neo-body [data-node-id="${id}"]`);await element.scrollIntoViewIfNeeded();await element.focus();
 const before=await element.screenshot();const state=await element.getAttribute('data-neo-state');await element.press('Space');
 assert.notEqual(await element.getAttribute('data-neo-state'),state,id+' state');
 const after=await element.screenshot();assert(!before.equals(after),id+' must visibly change');
}
const scale=page.locator('.neo-body [data-node-id="835:3414"]');await scale.scrollIntoViewIfNeeded();await scale.focus();
const seen=new Set();for(let i=0;i<3;i++){seen.add(await scale.getAttribute('data-neo-state'));await scale.press('Space');}assert.equal(seen.size,3);
await page.emulateMedia({reducedMotion:'no-preference'});
await page.evaluate(()=>document.activeElement.blur());await page.mouse.move(1430,600);
const first=page.locator('.neo-body [data-node-id="862:2282"]');await first.scrollIntoViewIfNeeded();
await page.waitForTimeout(100);const autoBefore=await first.getAttribute('data-neo-state');await page.waitForTimeout(2350);assert.notEqual(await first.getAttribute('data-neo-state'),autoBefore,'Visible shape should cycle without hover');
await page.locator('.project-close').click();await page.waitForURL('**/#work');await page.locator('#project-detail').waitFor({state:'hidden'});
for(const id of ['01','02','07']){await page.locator(`.contents-link[data-project="${id}"]`).click();await page.waitForURL(`**/#work-${id}-detail`);await page.locator('#project-detail').waitFor({state:'visible'});await page.locator('.project-close').click();await page.waitForURL('**/#work');await page.locator('#project-detail').waitFor({state:'hidden'});}
await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:8765/#work-07-detail');await page.locator('.neo-body').waitFor();assert.equal(Math.round((await page.locator('#project-detail').boundingBox()).width),390);
await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.neo-body [data-node-id="835:2781"]').evaluate(el=>getComputedStyle(el).animationName),'none');
assert.equal(errors.length,0,errors.join('\n'));
console.log('NEO_QA_PASS '+JSON.stringify({glyphs:33,rows:7,stableGlyphPositions:true,visibleStateChanges:7,scaleStates:3,automaticPlayback:true,originalMockupGeometry:true,details:'01/02/07',desktop:1440,mobile:390,errors}));
await browser.close();
