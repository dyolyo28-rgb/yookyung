import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch(process.env.PLAYWRIGHT_USE_SYSTEM_CHROME==='1'?{channel:'chrome'}:{});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
await page.goto('http://127.0.0.1:8765/#work-07-detail');
await page.locator('.neo-body').waitFor();
await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.neo-body img')].map(img=>{img.loading='eager';return img.decode();}));});
assert.equal(await page.getByText('02 서체 자형분석',{exact:true}).count(),0);
for(const id of ['862:2277','862:2285']){
 const row=page.locator(`[data-node-id="${id}"]`);await row.scrollIntoViewIfNeeded();await page.mouse.move(1430,100);
 await page.waitForTimeout(3200);assert.equal(await row.getAttribute('data-neo-state'),'0','No automatic graphics');
 assert.equal(await row.locator('.neo-letter.neo-active').count(),0);
 await row.hover();await page.waitForTimeout(500);assert.equal(await row.getAttribute('data-neo-state'),'1');
 assert.equal(await row.locator('.neo-letter.neo-active').count(),id==='862:2277'?3:2);
 if(id==='862:2277')console.log('HOVER_IMAGE_START'+(await row.screenshot({type:'jpeg',quality:85})).toString('base64')+'HOVER_IMAGE_END');
 await page.mouse.move(1430,100);await page.waitForTimeout(500);assert.equal(await row.getAttribute('data-neo-state'),'0');
 if(id==='862:2277')console.log('DEFAULT_IMAGE_START'+(await row.screenshot({type:'jpeg',quality:85})).toString('base64')+'DEFAULT_IMAGE_END');
}
const spacing=page.locator('[data-node-id="862:2201"]');await spacing.scrollIntoViewIfNeeded();await page.emulateMedia({reducedMotion:'reduce'});await page.mouse.move(1430,100);
for(let state=0;state<2;state++){
 const metric=await spacing.evaluate(el=>{const b=el.getBoundingClientRect(),s=b.width/675.138;return [...el.querySelectorAll(':scope>p')].map(p=>{const r=p.getBoundingClientRect(),c=getComputedStyle(p);const range=document.createRange();range.selectNodeContents(p);const t=range.getBoundingClientRect();return {text:p.textContent.trim(),tracking:c.letterSpacing,width:r.width/s,textWidth:t.width/s,left:(r.left-b.left)/s};});});
 assert.deepEqual(metric.map(x=>x.text),['자','간']);for(const m of metric){assert.equal(m.tracking,'normal'===m.tracking?'normal':'0px');assert(m.textWidth<m.width+1,'Single glyph fits its interval');}
 console.log('SPACING_'+state+'_IMAGE_START'+(await spacing.screenshot({type:'jpeg',quality:90})).toString('base64')+'SPACING_'+state+'_IMAGE_END');
 console.log('SPACING_METRICS '+JSON.stringify(metric));await spacing.focus();await spacing.press('Space');
}
console.log('NEO_HOVER_PASS headingRemoved=true defaultGraphics=false hoverGraphics=true leaveResets=true spacingUnclipped=true');
await browser.close();
