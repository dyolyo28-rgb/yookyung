import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch(),page=await browser.newPage();
await page.emulateMedia({reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const rect=sel=>page.locator(sel).first().evaluate(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};});
const intersects=(a,b)=>a.x<b.right-.5&&a.right>b.x+.5&&a.y<b.bottom-.5&&a.bottom>b.y+.5;
for(const width of [320,375,390,600,650,651,700,760,768,820,900,1024,1280,1440,1600,1920]){
 await page.setViewportSize({width,height:900});
 for(const view of ['main','work','about']){
  await page.goto('http://127.0.0.1:8765/#'+view);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(150);
  if(view==='main')assert(!intersects(await rect('.hero-role'),await rect('.trail-hero>.intro')),'main text collision '+width);
  await page.locator('body>.site-footer').scrollIntoViewIfNeeded();
  assert(!intersects(await rect('.connect-title'),await rect('.footer-copyright')),'footer collision '+width);
  if(view==='about'){
   const overflow=await page.locator('.about-content dt,.about-content dd,.expertise-copy-line').evaluateAll(es=>es.filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>({text:e.textContent,width:e.clientWidth,content:e.scrollWidth})));
   console.log('ABOUT_OVERFLOW '+width+' '+JSON.stringify(overflow));
  }
 }
 console.log('RESPONSIVE_PASS '+width);
}
for(const width of [1024,1440,1919]) for(const height of [320,360,450,540,560,600]){
 await page.setViewportSize({width,height});await page.goto('http://127.0.0.1:8765/#work');
 assert(!intersects(await rect('.work-designer-copy'),await rect('.work-contents nav')),'short window collision '+height);
 console.log('SHORT_WINDOW_PASS '+height);
}
await page.setViewportSize({width:1920,height:1080});
for(const view of ['main','work','about']){
 await page.goto('http://127.0.0.1:8765/#'+view);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300);
 // Disable unrelated media so both images capture the same instant.
 await page.evaluate(()=>document.querySelectorAll('video').forEach(v=>{v.pause();v.currentTime=0;}));
 for(const bottom of [false,true]){
  if(bottom)await page.locator('body>.site-footer').scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  const options={animations:'disabled',mask:[page.locator('video,iframe,canvas')]};
  const before=await page.screenshot(options);
  await page.locator('link[href*="responsive-fixes.css"]').evaluate(e=>e.disabled=true);
  const baseline=await page.screenshot(options);
  assert(before.equals(baseline),'1920 original changed '+view+' footer='+bottom);
  await page.locator('link[href*="responsive-fixes.css"]').evaluate(e=>e.disabled=false);
 }
 console.log('DESKTOP_IDENTICAL '+view);
}
assert.deepEqual(errors,[]);await browser.close();
