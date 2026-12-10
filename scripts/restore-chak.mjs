import fs from 'node:fs/promises';import {load} from 'cheerio';
const root='assets/chak';
for(const file of ['detail.html','content.html']){
 const $=load(await fs.readFile(root+'/'+file,'utf8'),{decodeEntities:false});
 const gif=$('[data-node-id="1180:14276"]');gif.removeClass('cap-static-phone').removeAttr('role aria-label').css('border-radius','58px').html('<img class="cap-phone-gif" data-gif-src="./more-phone.gif" src="./915501cfe62aad85b0bdfa56868ed1ee1adac850.jpg" alt="��! �� ȭ�� �ÿ�" style="display:block;width:100%;height:100%;object-fit:cover">');
 for(const [id,hash] of [['1166:10782','fb61d452983fdb1fb239cf16104be125cd9a5c56'],['1166:10781','ba0a671c9d56237eac693b4cf72797df62c57bdc']]){
 const el=$('[data-node-id="'+id+'"]');el.removeClass('cap-static-phone').addClass('cap-video-phone').removeAttr('role aria-label').html(`<video muted loop playsinline preload="none" data-src="./${hash}.mp4" poster="./${hash}.jpg" aria-label="��! ��� ȭ�� �ÿ�" style="display:block;width:100%;height:100%;object-fit:cover"></video>`);
 }
 $('[data-hand-motion]').each((i,el)=>{for(const name of ['--motion-design-transform','--motion-design-transform-inverse'])$(el).css(name,'');$(el).attr('data-motion-target','original-high-five');});
 let output=$.html().replaceAll('chak-3','chak-4');await fs.writeFile(root+'/'+file,output);
}
let runtime=await fs.readFile(root+'/runtime.js','utf8');runtime=runtime.replace(/const handFrames=[\s\S]*?document\.querySelectorAll\('\[data-node-id="1143:8437"\]'\)/,`document.querySelectorAll('[data-node-id="1143:8437"]')`);
runtime=runtime.replace(/ handLoops\.forEach\([\s\S]*?\n tabs\.forEach/,` for(const gif of document.querySelectorAll('[data-gif-src]')){const b=gif.getBoundingClientRect();if(active&&b.bottom>top-400&&b.top<bottom+400&&gif.dataset.gifSrc){gif.src=gif.dataset.gifSrc;delete gif.dataset.gifSrc;}}\n tabs.forEach`);
await fs.writeFile(root+'/runtime.js',runtime);
const css=await fs.readFile('hand-original.css','utf8');await fs.appendFile(root+'/showcase.css','\n/* Original Figma high-five tracks, two-second infinite timeline. */\n'+css+'\n');
const index=await fs.readFile('index.html','utf8');await fs.writeFile('index.html',index.replaceAll('detail.html?v=chak-3','detail.html?v=chak-4'));
console.log('RESTORED_ORIGINAL_MOTION_AND_MEDIA');