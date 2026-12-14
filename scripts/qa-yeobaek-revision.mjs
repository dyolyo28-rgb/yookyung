import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
await fs.mkdir('/tmp/yeobaek-revision-qa',{recursive:true});
for(const [name,engine,width,mobile] of [['desktop',chromium,1920,false],['tablet',chromium,1440,false],['iphone',webkit,390,true]]){
 const browser=await engine.launch(),page=await browser.newPage({viewport:{width,height:1080},isMobile:mobile,hasTouch:mobile}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/yeobaek/');
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});
 assert.equal(await page.locator('#project-detail,.work-sidebar,nav').count(),0);
 assert.equal(await page.locator('[data-node-id="377:4799"],[data-node-id="377:4831"]').count(),0);
 const labels=await page.locator('.keyword-board>p').allTextContents();
 assert.deepEqual(labels,['여백','리추얼','자기발견','여운','절제','물성','고요함','한국적 조형']);
 const board=await page.locator('.keyword-board').evaluate(el=>({width:el.offsetWidth,height:el.offsetHeight,cols:getComputedStyle(el).gridTemplateColumns,children:[...el.children].map(c=>({left:c.offsetLeft,top:c.offsetTop,width:c.offsetWidth,height:c.offsetHeight}))}));
 assert.equal(board.width,1848);assert.equal(board.height,1020);assert.equal(board.children.length,8);assert(board.children.every(c=>c.height===510));
 for(const [id,file,w,h] of [['449:6029','ef7fc5720732fbde.png',2026,1013],['449:6026','fd00f358453d9c66.png',1928,1080],['393:5255','257c0ad85fafedd0.png',1848,1036],['390:5249','fa6f8c0257f9dd7d.png',960,1200],['433:5890','b1c952986471b756.png',1802,1010],['455:6032','160d5eb71a0a4653.png',1820,1020]]){
  const media=await page.locator('[data-node-id="'+id+'"]').evaluate(el=>{const img=el.querySelector('img');return {w:el.offsetWidth,h:el.offsetHeight,src:img.getAttribute('src'),decoded:img.complete&&img.naturalWidth>0};});
  assert(media.decoded);assert(media.src.endsWith(file));assert.equal(media.w,w);assert.equal(media.h,h);
 }
 assert.equal(await page.locator('video').count(),5);
 await page.waitForTimeout(4300);
 const hero=await page.locator('[data-node-id="455:6034"] video').evaluate(v=>({t:v.currentTime,w:v.videoWidth,muted:v.muted,src:v.getAttribute('src')}));
 assert(hero.t>0&&hero.w>0&&hero.muted&&hero.src.includes('Organza_perfume_no_logo'));
 await page.screenshot({path:'/tmp/yeobaek-revision-qa/'+name+'-hero.png'});
 await page.locator('[data-node-id="377:1914"]').scrollIntoViewIfNeeded();await page.waitForTimeout(700);
 const second=await page.locator('[data-node-id="377:4334"] video').evaluate(v=>({t:v.currentTime,w:v.videoWidth,muted:v.muted}));
 assert(second.t>0&&second.w>0&&second.muted);
 if(name==='desktop')for(const id of ['377:1914','377:4359','377:4728','377:4836','433:5961'])await page.locator('[data-node-id="'+id+'"]').screenshot({path:'/tmp/yeobaek-revision-qa/'+id.replace(':','-')+'.png'});
 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(100);
 const scroll=await page.evaluate(()=>({height:document.documentElement.scrollHeight,y:scrollY,innerHeight,embedded:document.documentElement.classList.contains('is-embedded')}));
 assert(!scroll.embedded);assert(scroll.y>0);assert(scroll.height>scroll.innerHeight);
 assert.deepEqual(errors,[]);
 console.log('REVISION_PASS '+JSON.stringify({name,width,board,hero,second,scroll}));
 await browser.close();
}
