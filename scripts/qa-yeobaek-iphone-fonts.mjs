import {webkit,chromium,devices} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
await fs.mkdir('/tmp/iphone-font-qa',{recursive:true});
for(const [name,engine,options]of [['iphone',webkit,devices['iPhone 13']],['iphone-landscape',webkit,devices['iPhone 13 landscape']],['android',chromium,devices['Pixel 7']],['desktop',chromium,{viewport:{width:1920,height:1080}}]]){
 const browser=await engine.launch(),page=await browser.newPage(options),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/assets/yeobaek/detail.html');await page.evaluate(()=>document.fonts.ready);
 const fonts=await page.evaluate(()=>[...document.fonts].map(f=>({family:f.family,weight:f.weight,status:f.status})));assert(fonts.filter(f=>/Pretendard|Arita/.test(f.family)).every(f=>f.status==='loaded'),name+' webfonts loaded '+JSON.stringify(fonts));
 const samples=await page.locator('[data-node-id="377:1902"],[data-node-id="405:5328"],[data-node-id="393:5260"]').evaluateAll(es=>es.map(el=>{const r=document.createRange(),text=[...el.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());r.setStart(text,0);r.setEnd(text,Math.min(10,text.textContent.length));const b=r.getBoundingClientRect(),font=parseFloat(getComputedStyle(el).fontSize),scale=document.documentElement.clientWidth/1920;return {id:el.dataset.nodeId,height:b.height,font,scale,ratio:b.height/(font*scale)};}));
 for(const s of samples)assert(s.ratio>.65&&s.ratio<1.7,name+' text scales with artwork '+JSON.stringify(s));
 const mode=await page.locator('.yeobaek-canvas').evaluate(e=>({zoom:e.style.zoom,transform:getComputedStyle(e).transform,bodyHeight:document.body.style.height,adjust:getComputedStyle(document.documentElement).getPropertyValue('-webkit-text-size-adjust')||getComputedStyle(document.documentElement).getPropertyValue('text-size-adjust')}));
 if(name==='desktop'){assert.equal(mode.transform,'none');assert.equal(mode.bodyHeight,'');}else{assert.equal(mode.zoom,'1');assert.notEqual(mode.transform,'none');}
 await page.screenshot({path:'/tmp/iphone-font-qa/'+name+'-hero.png'});
 await page.locator('[data-node-id="377:1899"]').scrollIntoViewIfNeeded();await page.screenshot({path:'/tmp/iphone-font-qa/'+name+'-copy.png'});
 assert.deepEqual(errors,[]);console.log('FONT_SCALE_PASS '+JSON.stringify({name,samples,mode,fonts}));await browser.close();
}
