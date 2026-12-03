import {chromium} from 'playwright';import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});const page=await browser.newPage({viewport:{width:1440,height:1000}});
await page.goto('http://127.0.0.1:8765/#work-07-detail');const poster=page.locator('.neo-body [data-node-id="872:2844"]');await poster.waitFor();await poster.scrollIntoViewIfNeeded();
await poster.evaluate(async el=>{await Promise.all([...el.querySelectorAll('img')].map(img=>img.decode()));});
const info=await poster.evaluate(el=>{const canvas=el.closest('.neo-canvas'),s=canvas.getBoundingClientRect().width/1920,b=el.getBoundingClientRect(),base=canvas.getBoundingClientRect();return {width:b.width/s,height:b.height/s,y:(b.top-base.top)/s,images:[...el.querySelectorAll('img')].map(i=>({src:i.getAttribute('src'),width:i.naturalWidth,height:i.naturalHeight})),multiply:getComputedStyle(el.children[1]).mixBlendMode};});
assert(Math.abs(info.width-1920)<.1);assert(Math.abs(info.height-1081)<.1);assert(Math.abs(info.y-9229)<.1);assert.equal(info.images.length,6);for(const i of info.images)assert(i.width>0&&i.height>0);assert.equal(info.multiply,'multiply');
console.log('POSTER_IMAGE_START'+(await poster.screenshot({type:'jpeg',quality:90})).toString('base64')+'POSTER_IMAGE_END');console.log('POSTER_PASS '+JSON.stringify(info));
await page.setViewportSize({width:390,height:844});await poster.scrollIntoViewIfNeeded();const m=await poster.boundingBox();assert(m.width>=380&&m.width<400);assert(Math.abs(m.width/m.height-1920/1081)<.01);console.log('POSTER_MOBILE_PASS');
await browser.close();
