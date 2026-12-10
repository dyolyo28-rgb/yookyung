import fs from 'node:fs/promises';import {load} from 'cheerio';
const dir='assets/chak';
const faceUrl='https://www.figma.com/api/mcp/asset/6eda935b-6f56-469d-87db-eb7af1eb10de/166b82512f092097.svg';
const face=await fetch(faceUrl);if(!face.ok)throw Error('Profile asset download failed');await fs.writeFile(dir+'/166b82512f092097.svg',Buffer.from(await face.arrayBuffer()));
for(const name of ['detail.html','content.html']){
 const $=load(await fs.readFile(dir+'/'+name,'utf8'));
 const root=$('[data-node-id="1135:4305"]');
 const text=id=>root.find('[data-node-id="I1135:4305;1135:'+id+'"]').text();
 root.addClass('cap-chat').html(`<div class="cap-chat-list"><div class="cap-chat-profile"><img class="cap-chat-avatar" src="./c7afaf28768fc4da.svg" alt=""><img class="cap-chat-face" src="./166b82512f092097.svg" alt=""></div><div class="cap-chat-header"><span>${text(4182)}</span><time>${text(4183)}</time></div><div class="cap-chat-bubble cap-chat-first">${text(4186)}</div><div class="cap-chat-bubble cap-chat-second">${text(4189)}</div><div class="cap-chat-reply"><div class="cap-chat-bubble cap-chat-sent">${text(4192)}</div><time>${text(4193)}</time></div></div>`);
 await fs.writeFile(dir+'/'+name,$.html().replaceAll('chak-4','chak-5'));
}
let css=await fs.readFile(dir+'/showcase.css','utf8');
css=css.replace(/\[data-node-id="1135:4305"\] \[data-name="\uB300\uD654 \uBAA9\uB85D"\][\s\S]*?@media\(max-width:760px\)/,'@media(max-width:760px)');
css+='\n'+await fs.readFile('chat-fix.css','utf8');await fs.writeFile(dir+'/showcase.css',css);
let runtime=await fs.readFile(dir+'/runtime.js','utf8');runtime=runtime.replace('handLoops=[],tabs=[]','chatLoops=[],tabs=[]');
const init=await fs.readFile('chat-fix.js','utf8');runtime=runtime.replace("document.querySelectorAll('[data-name=\"Infinite card track\"]')",init+"\ndocument.querySelectorAll('[data-name=\"Infinite card track\"]')");
runtime=runtime.replace(" tabs.forEach(t=>t.setActive",` chatLoops.forEach(({root,animations})=>{const b=root.getBoundingClientRect(),visible=active&&b.bottom>top&&b.top<bottom;animations.forEach(a=>{if(visible&&a.playState==='paused')a.play();else if(!visible)a.pause();});});\n tabs.forEach(t=>t.setActive`);
await fs.writeFile(dir+'/runtime.js',runtime);
const index=await fs.readFile('index.html','utf8');await fs.writeFile('index.html',index.replaceAll('detail.html?v=chak-4','detail.html?v=chak-5'));
console.log('CHAT_FIXED');