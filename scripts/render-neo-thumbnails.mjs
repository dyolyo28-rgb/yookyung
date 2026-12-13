import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const source=readFileSync('index.html','utf8'),at=source.indexOf('data-node-id="834:2340"'),start=source.lastIndexOf('<div',at),re=/<\/?div\b[^>]*>/g;re.lastIndex=start;let depth=0,end=-1;
for(let m;(m=re.exec(source));){depth+=m[0].startsWith('</')?-1:1;if(!depth){end=m.index+m[0].length;break;}}
assert(end>start);const cover=source.slice(start,end),browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
await page.goto('http://127.0.0.1:8765/');
await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="http://127.0.0.1:8765/assets/neo-detail.css"><link rel="stylesheet" href="http://127.0.0.1:8765/assets/neo-refresh.css"><style>html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:white}#project-detail{position:relative;width:1920px;height:1080px;overflow:hidden}.neo-body{width:1920px;max-width:none!important;padding:0!important}.neo-body .neo-canvas{width:1920px!important;height:1080px!important;zoom:1!important}</style></head><body><div id="project-detail"><div class="neo-body"><div class="neo-canvas">${cover}</div></div></div><script src="http://127.0.0.1:8765/assets/neo-cover-motion.js"></script></body></html>`);
await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
await page.waitForFunction(()=>document.querySelector('.neo-cover-live')?.dataset.coverPlaying==='true');
const seek=async time=>page.evaluate(time=>{const root=document.querySelector('.neo-cover-live');root.querySelectorAll('rect').forEach(e=>{const a=e.getAnimations()[0];a.pause();a.currentTime=time});},time);
await seek(3000);
const filled=await page.locator('.neo-cover-live rect').evaluateAll(es=>es.map(e=>parseFloat(getComputedStyle(e).width)));assert(filled.every(w=>w>150));
await page.screenshot({path:'assets/work-thumbnails/07-filled.png'});
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate','60','-i','-','-an','-c:v','libx264','-preset','slow','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','assets/work-thumbnails/07-motion.mp4'],{stdio:['pipe','inherit','inherit']});const exit=once(ff,'exit');
for(let i=0;i<228;i++){await seek(i/60*1000);const frame=await page.screenshot({type:'jpeg',quality:97});if(!ff.stdin.write(frame))await once(ff.stdin,'drain');}
ff.stdin.end();assert.equal((await exit)[0],0);await browser.close();console.log('NEO_THUMB_RENDER_PASS '+JSON.stringify({filledHighlights:7,videoFrames:228,fps:60,audio:false}));
