import {chromium} from 'playwright';
import sharp from 'sharp';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:1000}});
await page.goto('http://127.0.0.1:8765/#work-07-detail');
await page.locator('.neo-body').waitFor();
await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.neo-body img')].map(img=>{img.loading='eager';return img.decode();}));});
await page.emulateMedia({reducedMotion:'reduce'});
await page.evaluate(()=>{
 const panel=document.querySelector('#project-detail');panel.scrollTop=0;
 panel.style.height=panel.scrollHeight+'px';panel.style.maxHeight='none';panel.style.overflow='visible';
 document.querySelector('.project-close').style.visibility='hidden';
});
const dims=await page.locator('.neo-canvas').boundingBox();
console.log('NEO_CAPTURE_GEOMETRY '+JSON.stringify(await page.evaluate(()=>[...document.querySelector('.neo-canvas').children].map(el=>({id:el.dataset.nodeId,box:el.getBoundingClientRect().toJSON()})))));
const full=await page.locator('.neo-canvas').screenshot({type:'png',timeout:60000});
async function emit(name,bytes){console.log('IMAGE_'+name+'_START');console.log(bytes.toString('base64'));console.log('IMAGE_'+name+'_END');}
await emit('FULL',await sharp(full).resize({width:480}).jpeg({quality:80}).toBuffer());
const ranges=[['GLYPHS',1997,1080],['ANATOMY',3077,849],['MOCKUP',4118,1135],['SPACING',5253,1080],['ANALYSIS',6469,913],['LEADING',7519,1420],['POSTER',9229,1124],['SCALE',10444,966],['SIZES',11501,1627],['MOCKUPS',13262,1080],['STICKERS',14612,2022]];
for(const [name,y,height] of ranges){const scale=dims.width/1920;await emit(name,await sharp(full).extract({left:0,top:Math.round(y*scale),width:Math.round(dims.width),height:Math.min(Math.round(height*scale),Math.floor(dims.height-y*scale))}).resize({width:960}).jpeg({quality:82}).toBuffer());}
await browser.close();
