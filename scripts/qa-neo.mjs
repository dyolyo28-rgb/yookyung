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
for(const [id,y,w,h] of [['870:2724',5028,1920,1080],['872:2844',9487,1920,1033]]){
 const dimensions=await page.locator(`.neo-body [data-node-id="${id}"]`).evaluate(el=>{const base=el.closest('.neo-canvas'),s=base.getBoundingClientRect().width/1920,b=el.getBoundingClientRect(),r=base.getBoundingClientRect();return {y:(b.y-r.y)/s,w:b.width/s,h:b.height/s,naturalWidth:el.querySelector('img').naturalWidth,naturalHeight:el.querySelector('img').naturalHeight};});
 assert(Math.abs(dimensions.y-y)<.1);assert(Math.abs(dimensions.w-w)<.1);assert(Math.abs(dimensions.h-h)<.1);assert(dimensions.naturalWidth>0);assert(dimensions.naturalHeight>0);
}

const cover=page.locator('.neo-cover-live');await cover.scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('.neo-cover-live')?.dataset.coverPlaying==='true');assert.equal(await cover.locator('rect').count(),7);
const coverStyle=await cover.evaluate(el=>({left:parseFloat(getComputedStyle(el).left),top:parseFloat(getComputedStyle(el).top)}));assert.equal(coverStyle.left,555);assert.equal(coverStyle.top,310);
const coverPoses=await cover.evaluate(root=>{const a=[...root.querySelectorAll('rect')].map(e=>e.getAnimations()[0]);const widths=t=>{a.forEach(x=>{x.pause();x.currentTime=t});return [...root.querySelectorAll('rect')].map(e=>parseFloat(getComputedStyle(e).width));};const initial=widths(0),filled=widths(3000),returned=widths(3807),iterations=a[0].effect.getTiming().iterations;a.forEach(x=>x.play());return {initial,filled,returned,infinite:iterations===Infinity}});assert(coverPoses.infinite);assert(coverPoses.filled.every((w,i)=>w>coverPoses.initial[i]+100));assert(coverPoses.returned.every((w,i)=>Math.abs(w-coverPoses.initial[i])<.1));
const grid=await page.locator('.neo-overview').evaluate(el=>{const canvas=el.closest('.neo-canvas'),b=canvas.getBoundingClientRect(),s=b.width/1920,copy=el.querySelector('p').getBoundingClientRect(),table=el.querySelector('dl').getBoundingClientRect();return {copyLeft:(copy.left-b.left)/s,tableLeft:(table.left-b.left)/s,tableRight:(table.right-b.left)/s}});assert(Math.abs(grid.copyLeft-120)<.2);assert(Math.abs(grid.tableLeft-960)<.2);assert(Math.abs(grid.tableRight-1800)<.2);console.log('NEO_COVER_GRID_PASS '+JSON.stringify({highlights:7,loop:true,grid}));
const kiosk=page.locator('.neo-refresh-kiosk');
assert.equal(await kiosk.count(),1);assert.equal(await kiosk.locator('img').count(),3);
const woven=kiosk.locator('img[src$="neo-woven-chom.jpg"]');
for(const size of [{width:1440,height:1000},{width:390,height:844}]){
 await page.setViewportSize(size);
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 const outer=await kiosk.boundingBox(),right=await woven.boundingBox();
 assert(outer.width>0 && Math.abs(outer.height-outer.width*1033/1920)<1);
 assert(Math.abs(right.x-outer.x-outer.width/2)<1 && Math.abs(right.width-outer.width/2)<1);
 assert(Math.abs(right.y-outer.y)<1 && Math.abs(right.height-outer.height)<1);
 console.log('Neo split mockup passed',size.width,outer.width,right.width);
}
await page.setViewportSize({width:1440,height:1000});
await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
assert((await kiosk.locator('.neo-refresh-kiosk-art').getAttribute('src')).endsWith('neo-refresh-kiosk-poster.png'));
const nativePositions=[['834:2635',2758],['neo-refresh-banner',1559],['862:2274',4255],['870:2724',5028],['862:2159',6108.0039],['862:2119',7188],['835:3148',8190],['872:2844',9487],['835:3414',10648],['862:2103',12125],['872:2908',13710],['neo-refresh-collage',14926]];
for(const [id,y] of nativePositions){const actual=await page.locator('.neo-body [data-node-id="'+id+'"]').evaluate(el=>{const c=el.closest('.neo-canvas'),s=c.getBoundingClientRect().width/1920;return (el.getBoundingClientRect().top-c.getBoundingClientRect().top)/s});assert(Math.abs(actual-y)<.2,id+' expected '+y+' got '+actual);}
const leadingGaps=await page.locator('.neo-body [data-node-id="835:3148"]').evaluate(el=>{const canvas=el.closest('.neo-canvas'),s=canvas.getBoundingClientRect().width/1920,above=canvas.querySelector('[data-node-id="862:2119"]').getBoundingClientRect(),text=el.querySelector('[data-node-id="1376:4283"]').getBoundingClientRect(),box=el.querySelector('.neo-refresh-panel').getBoundingClientRect();return {top:(el.getBoundingClientRect().top-above.bottom)/s,bottom:(box.top-text.bottom)/s}});assert(Math.abs(leadingGaps.top-80)<.2);assert(Math.abs(leadingGaps.top-leadingGaps.bottom)<2);
const overview=page.locator('.neo-overview');assert((await overview.innerText()).includes('Typography, Graphic Design'));assert((await overview.innerText()).includes('2026.03 – 2026.06'));
const kern=page.locator('.neo-refresh-kerning');assert.equal(await kern.locator('.neo-kerning-rule').count(),6);assert.equal(await kern.locator('.neo-kerning-highlight').count(),2);
const highlights=await kern.locator('.neo-kerning-highlight').evaluateAll(els=>els.map(el=>{const c=getComputedStyle(el);return {color:c.backgroundColor,w:parseFloat(c.width),h:parseFloat(c.height)}}));for(const g of highlights){assert.equal(g.color,'rgb(183, 254, 4)');assert(Math.abs(g.w-69)<.1,JSON.stringify(g));assert(Math.abs(g.h-21)<.1,JSON.stringify(g));}
console.log('NEO_REFRESH_LAYOUT_PASS '+JSON.stringify({sections:nativePositions.length,nativeHeight:16009,kiosk:'Figma artwork'}));
const banner=page.locator('.neo-banner-live');await banner.scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('.neo-banner-live')?.dataset.bannerPlaying==='true');
assert.equal(await banner.locator('.neo-banner-letter').count(),8);assert.equal(await banner.locator('line').count(),68);
const bannerBefore=await banner.locator('.neo-banner-letter').nth(1).evaluate(e=>getComputedStyle(e).transform);await page.waitForTimeout(1200);const bannerAfter=await banner.locator('.neo-banner-letter').nth(1).evaluate(e=>getComputedStyle(e).transform);assert.notEqual(bannerBefore,bannerAfter,'Banner letters must move');
const visited=new Set;for(let i=0;i<17;i++){visited.add(await banner.getAttribute('data-banner-state'));await page.waitForTimeout(600);}assert.equal(visited.size,6,'Prototype must visit every Figma variant');
await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('.neo-banner-live')?.dataset.bannerPlaying==='false');assert.equal(await banner.getAttribute('data-banner-playing'),'false');await page.emulateMedia({reducedMotion:'no-preference'});
console.log('NEO_BANNER_PASS '+JSON.stringify({letters:8,guideLines:68,variants:visited.size,cycleSeconds:9.1327,spring:true,reducedMotion:true}));
const motion=page.locator('.neo-motion-mockup');
await motion.scrollIntoViewIfNeeded();
await page.waitForFunction(()=>document.querySelector('.neo-motion-mockup').classList.contains('is-motion-visible'));
assert.equal(await motion.locator('.neo-poster-line').count(),13);
const imageGeometry=await motion.evaluate(el=>{const img=el.querySelector('.neo-mockup-scene'),a=el.getBoundingClientRect(),b=img.getBoundingClientRect();return {x:b.x-a.x,y:b.y-a.y,w:b.width/a.width,h:b.height/a.height,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight}});
assert(Math.abs(imageGeometry.x)<.1&&Math.abs(imageGeometry.y)<.1);
assert(Math.abs(imageGeometry.w-1)<.001&&Math.abs(imageGeometry.h-1)<.001);
assert.equal(imageGeometry.naturalWidth,1920);assert.equal(imageGeometry.naturalHeight,1080);
const poses=await motion.evaluate(el=>{
 const lines=[...el.querySelectorAll('.neo-poster-line')],a=lines.map(x=>x.getAnimations()[0]);
 if(a.filter(Boolean).length!==9)throw Error('Expected 9 moving and 4 fixed poster lines');
 const pose=t=>{a.filter(Boolean).forEach(x=>{x.pause();x.currentTime=t});return lines.map(x=>({transform:getComputedStyle(x).transform,x:new DOMMatrix(getComputedStyle(x).transform).m41,spacing:getComputedStyle(x).letterSpacing,leading:getComputedStyle(x).lineHeight}))};
 const rest=pose(0),spread=pose(3200),returned=pose(6000);
 a.filter(Boolean).forEach(x=>x.play());
 return {rest,spread,returned};
});
assert.deepEqual(poses.rest,poses.returned);
assert.deepEqual(poses.rest[5],poses.spread[5]);
assert.deepEqual(poses.rest[10],poses.spread[10]);
poses.rest.forEach((p,i)=>{assert.equal(p.x,poses.spread[i].x);assert.equal(p.spacing,poses.spread[i].spacing)});
assert.deepEqual(poses.rest[6],poses.spread[6]);assert.deepEqual(poses.rest[7],poses.spread[7]);
const seam=await motion.evaluate(el=>el.closest('.neo-canvas').querySelector('[data-node-id="862:2159"]').getBoundingClientRect().top-el.getBoundingClientRect().bottom);assert(Math.abs(seam)<.1);
assert.notEqual(poses.rest[0].transform,poses.spread[0].transform);
assert.notEqual(poses.rest[11].leading,poses.spread[11].leading);
assert.notEqual(poses.rest[11].transform,poses.spread[11].transform);
await page.emulateMedia({reducedMotion:'reduce'});
assert.equal(await motion.locator('.neo-poster-line').first().evaluate(el=>getComputedStyle(el).animationName),'none');
await page.emulateMedia({reducedMotion:'no-preference'});
console.log('NEO_MOTION_POSTER_PASS '+JSON.stringify({lines:13,bodyAndHeadlineMotion:true,restoredLayout:true,reducedMotion:true}));
const glyph=page.locator('.neo-body [data-node-id="835:2781"]');
await glyph.scrollIntoViewIfNeeded();
assert.equal(await glyph.locator('.neo-jamo-row').count(),7);
assert.equal(await glyph.locator('.neo-jamo-row>span').count(),33);
const boxes1=await glyph.locator('.neo-jamo-row>span').evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().toJSON()));
const specimenBefore=await glyph.screenshot();await page.waitForTimeout(1300);const specimenAfter=await glyph.screenshot();assert(specimenBefore.equals(specimenAfter),'Jamo stays static');
assert.equal(await glyph.locator('.neo-jamo-row>span').first().evaluate(el=>getComputedStyle(el).animationName),'none');
await page.emulateMedia({reducedMotion:'reduce'});
for(const id of ['862:2277','862:2285']){
 const element=page.locator(`.neo-body [data-node-id="${id}"]`);await element.scrollIntoViewIfNeeded();await element.focus();
 const before=await element.screenshot();const state=await element.getAttribute('data-neo-state');await element.press('Space');
 assert.notEqual(await element.getAttribute('data-neo-state'),state,id+' state');
 const after=await element.screenshot();assert(!before.equals(after),id+' must visibly change');
}
const bodySample=page.locator('[data-node-id="1390:4345"]');await bodySample.scrollIntoViewIfNeeded();
const sample=await bodySample.evaluate(el=>{const s=getComputedStyle(el);return {family:s.fontFamily,weight:s.fontWeight,size:parseFloat(s.fontSize),spacing:parseFloat(s.letterSpacing)}});
assert(sample.family.includes('NeoEssay'));assert.equal(sample.weight,'400');assert(Math.abs(sample.size-31.216)<.02);
for(const width of [1920,1440,1280,1024,390]){
 await page.setViewportSize({width,height:1000});
 const rows=await bodySample.evaluate(el=>{
  const node=el.firstChild,rows=[];if(!node||node.nodeType!==Node.TEXT_NODE)throw Error('Paragraph text node missing');
  for(let i=0;i<node.textContent.length;i++){const r=document.createRange();r.setStart(node,i);r.setEnd(node,i+1);const b=r.getBoundingClientRect();let row=rows.find(x=>Math.abs(x.y-b.y)<.5);if(!row){row={y:b.y,text:''};rows.push(row);}row.text+=node.textContent[i];}
  return rows.map(x=>x.text.trim());
 });
 assert.deepEqual(rows,["정방형 구조를 가진 서체일수록 본문에서의 여백 설계는","더욱 세밀하고 정교해야 합니다. 자간의 미세한 조율은 문단의","질감을 결정하며 사용자에게 전달되는 정보의 명확성을 좌우","하는 결정적인 장치가 됩니다. 글자와 글자 사이에 형성되는 공","간은 단순히 비어 있는 영역이 아니라, 각각의 글자가 독립적인","형태를 유지하면서도 하나의 유기적인 흐름을 만들어내도록","돕는 시각적 요소입니다. 일정한 크기와 비례를 가진 글자들이","반복적으로 배열될 때, 자간의 작은 변화는 문장 전체의 밀도와","균형에 영향을 미치며 읽는 과정에서 자연스러운 리듬을 형성","합니다. . 지나치게 좁은 자간은 글자 사이의 경계를 모호하게","만들어 시각적 피로를 유발하고, 반대로 지나치게 넓은 자간은","문장의 연결성을 약화시켜 정보의 흐름을 방해할 수 있습니다."],'Figma paragraph line breaks at '+width+'px');
}
await page.setViewportSize({width:1440,height:1000});
console.log('NEO_PARAGRAPH_WRAP_PASS '+JSON.stringify({lines:12,widths:[1920,1440,1280,1024,390]}));
const cdp=await page.context().newCDPSession(page);await cdp.send('DOM.enable');await cdp.send('CSS.enable');const doc=await cdp.send('DOM.getDocument');const sampleNode=await cdp.send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'[data-node-id="1390:4345"]'});const usedFonts=await cdp.send('CSS.getPlatformFontsForNode',{nodeId:sampleNode.nodeId});assert(usedFonts.fonts.some(f=>f.isCustomFont&&/Nanum/i.test(f.familyName)&&f.glyphCount>0));
console.log('ACTUAL_SAMPLE_FONTS '+JSON.stringify(usedFonts));
const first=page.locator('.neo-body [data-node-id="862:2201"]');const leadingDemo=page.locator('.neo-body [data-node-id="862:2213"]');await first.scrollIntoViewIfNeeded();await page.mouse.move(1430,600);await page.waitForTimeout(100);
const baseline=await Promise.all([first,leadingDemo].map(el=>el.getAttribute('data-neo-state')));
async function nextDemoStates(initial){return Promise.all([first,leadingDemo].map(async(el,i)=>{const id=i?'862:2213':'862:2201';await page.waitForFunction(({id,state})=>document.querySelector('[data-node-id="'+id+'"]').dataset.neoState!==state,{id,state:initial[i]},{timeout:4500});return el.getAttribute('data-neo-state')}));}
const cycle1=await nextDemoStates(baseline);for(let i=0;i<2;i++)assert.notEqual(cycle1[i],baseline[i],'Both demos continue with the pointer over spacing');
await leadingDemo.hover();
const cycle2=await nextDemoStates(cycle1);for(let i=0;i<2;i++)assert.notEqual(cycle2[i],cycle1[i],'Both demos continue with the pointer over leading');
const scrollTrace=[];const startScroll=await page.locator('#project-detail').evaluate(el=>el.scrollTop);
for(let i=0;i<70;i++){await page.locator('#project-detail').evaluate((el,{start,i})=>el.scrollTop=start+(i%2?75:-75),{start:startScroll,i});await page.waitForTimeout(100);scrollTrace.push({scroll:await page.locator('#project-detail').evaluate(el=>el.scrollTop),spacing:await first.getAttribute('data-neo-state'),leading:await leadingDemo.getAttribute('data-neo-state')});}
assert(new Set(scrollTrace.map(x=>x.scroll)).size>1,'Test must actually scroll');for(const key of ['spacing','leading'])assert(scrollTrace.filter((x,i)=>i&&x[key]!==scrollTrace[i-1][key]).length>=2,'Must keep cycling during scrolling: '+key);
console.log('SCROLL_PLAYBACK_PASS '+JSON.stringify({samples:scrollTrace.length,spacingChanges:scrollTrace.filter((x,i)=>i&&x.spacing!==scrollTrace[i-1].spacing).length,leadingChanges:scrollTrace.filter((x,i)=>i&&x.leading!==scrollTrace[i-1].leading).length}));
console.log('CONTINUOUS_DEMOS_PASS '+JSON.stringify({baseline,cycle1,cycle2}));

const laptop=page.locator('.neo-laptop-mockup');
assert.equal(await laptop.count(),1);
assert.equal(await laptop.locator('video[data-loop-video]').count(),1);
await laptop.scrollIntoViewIfNeeded();
await page.waitForFunction(()=>{const v=document.querySelector('.neo-laptop-mockup video');return v?.readyState>=2&&!v.paused});
const media=await laptop.locator('video').evaluate(v=>({time:v.currentTime,muted:v.muted,loop:v.loop,inline:v.playsInline,width:v.videoWidth,height:v.videoHeight,duration:v.duration}));
assert(media.muted&&media.loop&&media.inline);assert.equal(media.width,1920);assert.equal(media.height,1080);assert(media.duration>3.2&&media.duration<3.3);
await page.waitForTimeout(700);
const after=await laptop.locator('video').evaluate(v=>v.currentTime);assert(Math.abs(after-media.time)>.1);
const fit=await laptop.evaluate(el=>{const a=el.getBoundingClientRect(),b=el.querySelector('video').getBoundingClientRect();return {width:Math.abs(a.width-b.width),height:Math.abs(a.height-b.height),left:Math.abs(a.x-b.x)}});assert(fit.width<.1&&fit.height<.1&&fit.left<.1);
console.log('NEO_LAPTOP_PASS '+JSON.stringify({...media,playing:true,fit}));
for(const [key,selector] of [['COVER','.neo-refresh-cover'],['OVERVIEW','[data-node-id="874:3031"]'],['KERNING','.neo-refresh-kerning'],['BANNER','.neo-refresh-banner'],['LEADING','[data-node-id="835:3148"]'],['SCALE','[data-node-id="835:3414"]'],['KIOSK','.neo-refresh-kiosk']]){const el=page.locator('.neo-body '+selector);await el.scrollIntoViewIfNeeded();console.log('REFRESH_'+key+'_START'+(await el.screenshot({type:'jpeg',quality:85})).toString('base64')+'REFRESH_'+key+'_END');}
const footer=page.locator('.neo-body>.project-footer');assert.equal(await footer.count(),1);assert.equal(await footer.locator('.project-footer-name').innerText(),'나눔스퀘어 네오');assert.equal(await page.locator('.neo-return,[data-node-id="878:3200"]').count(),0);await footer.scrollIntoViewIfNeeded();console.log('FOOTER_IMAGE_START'+(await footer.screenshot({type:'jpeg',quality:90})).toString('base64')+'FOOTER_IMAGE_END');await footer.locator('.project-back').click();await page.waitForURL('**/#work');await page.locator('#project-detail').waitFor({state:'hidden'});
for(const id of ['01','02','07']){await page.locator(`.contents-link[data-project="${id}"]`).click();await page.waitForURL(`**/#work-${id}-detail`);await page.locator('#project-detail').waitFor({state:'visible'});await page.locator('.project-close').click();await page.waitForURL('**/#work');await page.locator('#project-detail').waitFor({state:'hidden'});}
await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:8765/#work-07-detail');await page.locator('.neo-body').waitFor();assert.equal(Math.round((await page.locator('#project-detail').boundingBox()).width),390);
await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.neo-body [data-node-id="835:2781"] .neo-jamo-row>span').first().evaluate(el=>getComputedStyle(el).animationName),'none');
assert.equal(errors.length,0,errors.join('\n'));
console.log('NEO_QA_PASS '+JSON.stringify({glyphs:33,rows:7,stableGlyphPositions:true,visibleStateChanges:7,printedScaleMockups:2,automaticPlayback:true,originalMockupGeometry:true,details:'01/02/07',desktop:1440,mobile:390,errors}));
await browser.close();
