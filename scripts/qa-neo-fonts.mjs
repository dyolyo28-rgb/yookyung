import {chromium} from 'playwright';
import sharp from 'sharp';
import assert from 'node:assert/strict';
const browser=await chromium.launch(process.env.PLAYWRIGHT_USE_SYSTEM_CHROME==='1'?{channel:'chrome'}:{});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const failures=[];page.on('pageerror',e=>failures.push(e.message));
await page.goto('http://127.0.0.1:8765/#work-07-detail');await page.locator('.neo-body').waitFor();
const loaded=await page.evaluate(async()=>{
 const weights=[300,400,700,800,900],faces=[];
 for(const weight of weights){const result=await document.fonts.load(`${weight} 24px NeoEssay`,'나눔스퀘어 네오');faces.push({weight,count:result.length,status:result.map(x=>x.status)});}
 await document.fonts.ready;
 await Promise.all([...document.querySelectorAll('.neo-body img')].map(img=>{img.loading='eager';return img.decode();}));
 return faces;
});
for(const f of loaded){assert.equal(f.count,1);assert.deepEqual(f.status,['loaded']);}
await page.emulateMedia({reducedMotion:'reduce'});
const metrics=await page.evaluate(()=>{
 const q=id=>document.querySelector(`[data-node-id="${id}"]`),base=q('846:1889').getBoundingClientRect(),scale=base.width/1920;
 return ['837:1668','837:1673','862:2107','862:2117','862:2118','862:2202','862:2203'].map(id=>{const el=q(id),s=getComputedStyle(el),r=el.getBoundingClientRect();return {id,family:s.fontFamily,weight:s.fontWeight,fontSize:s.fontSize,letterSpacing:s.letterSpacing,lineHeight:s.lineHeight,x:(r.x-base.x)/scale,y:(r.y-base.y)/scale,width:r.width/scale,height:r.height/scale,text:el.textContent.trim()};});
});
assert(metrics.every(x=>x.family.includes('NeoEssay')));
assert.equal(metrics[0].weight,'800');assert.equal(metrics[1].weight,'300');
assert(Math.abs(metrics[0].height-307.5924)<2,'Large headline unexpectedly wrapped');
const glyphFamily=await page.locator('[data-node-id="835:2781"]').evaluate(el=>getComputedStyle(el).fontFamily);assert(glyphFamily.includes('NeoEssayMotion'));
console.log('TYPE_FONT_PASS '+JSON.stringify({loaded,metrics,glyphFamily,failures}));
await page.evaluate(()=>{const panel=document.querySelector('#project-detail');panel.scrollTop=0;panel.style.height=panel.scrollHeight+'px';panel.style.maxHeight='none';panel.style.overflow='visible';});
const bbox=await page.locator('.neo-canvas').boundingBox();const full=await page.locator('.neo-canvas').screenshot({type:'png',timeout:60000});
for(const [name,y,height] of [['SCALE',10444,966],['SIZES',11501,1627],['SPACING',5253,1080],['HERO',0,1080]]){
 const scale=bbox.width/1920;const image=await sharp(full).extract({left:0,top:Math.round(y*scale),width:Math.round(bbox.width),height:Math.round(height*scale)}).resize({width:1024}).jpeg({quality:88}).toBuffer();
 console.log('TYPE_IMAGE_'+name+'_START');console.log(image.toString('base64'));console.log('TYPE_IMAGE_'+name+'_END');
}
await page.setViewportSize({width:390,height:844});
const mobile=await page.locator('.neo-canvas').boundingBox();assert(mobile.width<=390);assert.equal(failures.length,0,failures.join('\n'));
await browser.close();
