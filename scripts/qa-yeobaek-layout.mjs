import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch(),page=await browser.newPage();
await fs.mkdir('/tmp/yeobaek-layout-qa',{recursive:true});
for(const width of [1920,1440,390]){
 await page.setViewportSize({width,height:1080});await page.goto('http://127.0.0.1:8765/assets/yeobaek/detail.html');await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode().catch(()=>{})));});
 const grid=await page.locator('[data-node-id="377:4351"]').evaluate(el=>{const b=el.getBoundingClientRect();return {x:b.x,right:b.right,top:b.top,width:b.width,cards:[...el.children].map(c=>{const r=c.getBoundingClientRect();return {x:r.x,right:r.right,top:r.top,width:r.width,height:r.height};})};});
 const scale=width/1920;assert.equal(grid.cards.length,3);
 for(const card of grid.cards){assert(Math.abs(card.width-600*scale)<.5);assert(Math.abs(card.height-556*scale)<.5);assert(Math.abs(card.top-grid.top)<.5);}
 assert(Math.abs(grid.cards[0].x-grid.x)<.5);assert(Math.abs(grid.cards[2].right-grid.right)<.5);
 for(let i=1;i<3;i++)assert(Math.abs(grid.cards[i].x-grid.cards[i-1].right-24*scale)<.5);
 const image=await page.locator('[data-node-id="398:5298"]>div').evaluate(el=>{const p=el.parentElement.getBoundingClientRect(),r=el.getBoundingClientRect(),s=getComputedStyle(el);return {x:r.x,y:r.y,width:r.width,height:r.height,parent:p.toJSON(),transform:s.transform,tx:s.getPropertyValue('--tx'),ty:s.getPropertyValue('--ty')};});
 assert.equal(image.tx.trim(),'0px');assert.equal(image.ty.trim(),'0px');assert(Math.abs(image.x-image.parent.x)<.5);assert(Math.abs(image.y-image.parent.y)<.5);
 await page.locator('[data-node-id="377:4345"]').scrollIntoViewIfNeeded();await page.locator('[data-node-id="377:4351"]').screenshot({path:'/tmp/yeobaek-layout-qa/grid-'+width+'.png'});
 await page.locator('[data-node-id="377:4729"]').scrollIntoViewIfNeeded();await page.locator('[data-node-id="377:4729"]').screenshot({path:'/tmp/yeobaek-layout-qa/slogan-'+width+'.png'});
 console.log('YEOBАEK_LAYOUT_PASS '+JSON.stringify({width,grid,image}));
}
await browser.close();
