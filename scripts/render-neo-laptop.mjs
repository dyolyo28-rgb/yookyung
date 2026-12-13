import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const W=1920,H=1080,FPS=60,D=3.244187545776367,frames=Math.round(D*FPS);
function homography(w,h,quad){
 const src=[[0,0],[w,0],[w,h],[0,h]],rows=[];
 for(let i=0;i<4;i++){const [x,y]=src[i],[u,v]=quad[i];rows.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]);}
 for(let i=0;i<8;i++){let k=i;for(let j=i+1;j<8;j++)if(Math.abs(rows[j][i])>Math.abs(rows[k][i]))k=j;[rows[i],rows[k]]=[rows[k],rows[i]];const v=rows[i][i];for(let j=i;j<9;j++)rows[i][j]/=v;for(let k=0;k<8;k++)if(k!==i){const v=rows[k][i];for(let j=i;j<9;j++)rows[k][j]-=v*rows[i][j];}}
 const [a,b,c,d,e,f,g,h2]=rows.map(r=>r[8]);
 return [a,d,0,g,b,e,0,h2,0,0,1,0,c,f,0,1];
}
// White screen corners measured on the original 2048x1153 photograph.
const corners=[[490,226],[1195,129],[1292,574],[579,691]].map(([x,y])=>[x*1920/2048,y*1920/2048]);
const matrix=homography(W,H,corners);
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});
await page.goto('http://127.0.0.1:8765/');
await page.setContent(`<!doctype html><html><head><style>
@font-face{font-family:Neo;src:url(http://127.0.0.1:8765/assets/neo-otf-300.woff2);font-weight:300}
@font-face{font-family:Neo;src:url(http://127.0.0.1:8765/assets/neo-otf-900.woff2);font-weight:900}
*{box-sizing:border-box}html,body{margin:0;width:1920px;height:1080px;overflow:hidden}
.scene{position:absolute;left:0;top:0;width:1920px;height:1081px}
.screen{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;transform:matrix3d(${matrix.join(',')});background:white;overflow:hidden;clip-path:polygon(1.4% 0,44% 0,44% 2%,45% 3%,54% 3%,55% 2%,55% 0,98.6% 0,100% 2%,100% 98%,98.6% 100%,1.4% 100%,0 98%,0 2%);}
.type{position:absolute;margin:0;white-space:pre;font-family:Neo,sans-serif;line-height:1.14;letter-spacing:-.04em;font-synthesis:none}
.glass{position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,rgba(255,255,255,.035),transparent 65%);mix-blend-mode:screen}
</style></head><body><img class="scene" src="http://127.0.0.1:8765/assets/neo-laptop-scene.png"><div class="screen">${[171,480,822].map((y,i)=>`<p class="type light" style="font-weight:300;color:${i===1?'#2a2a2a':'#b7fe04'}" data-row="${y}">크기 무게 질감</p><p class="type heavy" style="font-weight:900;color:${i===1?'#2a2a2a':'#b7fe04'}" data-row="${y}">크기 무게 질감</p>`).join('')}<div class="glass"></div></div></body></html>`);
await page.evaluate(async()=>{await Promise.all([document.fonts.load('300 128px Neo'),document.fonts.load('900 350px Neo')]);await document.fonts.ready;await document.querySelector('.scene').decode()});
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate',String(FPS),'-i','-','-an','-c:v','libx264','-preset','slow','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','assets/neo-laptop-prototype.mp4'],{stdio:['pipe','inherit','inherit']});
const exit=once(ff,'exit');
for(let i=0;i<frames;i++){
 await page.evaluate(({time})=>{
  const leg=1.0220937728881836,hold=.6;
  function spring(p){const t=p*leg,w=Math.sqrt(196-4.5**2);const s=t=>1-Math.exp(-4.5*t)*(Math.cos(w*t)+4.5/w*Math.sin(w*t));return s(t)/s(leg)}
  const grow=time<hold?0:time<hold+leg?spring((time-hold)/leg):time<hold+leg+hold?1:1-spring((time-hold-leg-hold)/leg);
  const scale=1+.45*grow;
  for(const el of document.querySelectorAll('.type')){
   el.style.left='111.1326293945312px';
   el.style.top=(Number(el.dataset.row)-103.37002563476562)+'px';
   el.style.fontSize='287.334228515625px';
   el.style.opacity=el.classList.contains('heavy')?'1':'0';
  }
  const screen=document.querySelector('.screen');
  let typeGroup=document.querySelector('.type-group');
  if(!typeGroup){typeGroup=document.createElement('div');typeGroup.className='type-group';typeGroup.style.cssText='position:absolute;inset:0;transform-origin:50% 50%';screen.prepend(typeGroup);for(const el of [...screen.querySelectorAll('.type')])typeGroup.append(el);}
  typeGroup.style.transform='scale('+scale+')';
 },{time:i/FPS});
 if([0,Math.round(FPS*(.6+1.0220937728881836))].includes(i))await page.screenshot({path:'outputs/neo-laptop-'+i+'.png'});
 const jpg=await page.screenshot({type:'jpeg',quality:97});
 if(!ff.stdin.write(jpg))await once(ff.stdin,'drain');
}
ff.stdin.end();const [code]=await exit;assert.equal(code,0);
await browser.close();console.log('RENDER_PASS '+JSON.stringify({frames,fps:FPS,sourceNode:'872:2845',motion:'45 percent expansion with underdamped spring overshoot on both directions',audio:false,corners}));
