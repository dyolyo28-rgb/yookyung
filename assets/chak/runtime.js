(()=>{
const stages=[...document.querySelectorAll('.cap-stage')],videos=[...document.querySelectorAll('video')],reduced=matchMedia('(prefers-reduced-motion: reduce)'),chatLoops=[],tabs=[];
document.querySelectorAll('.cap-chat').forEach(root=>{
 if(reduced.matches)return;
 const animations=[],duration=7990,omega=Math.sqrt(300-14.5**2);
 const spring=t=>1-Math.exp(-14.5*t)*(Math.cos(omega*t)+14.5/omega*Math.sin(omega*t));
 const track=(el,states,style)=>{
  const frames=[];
  for(let i=0;i<states.length;i++){
   const [time,value]=states[i];
   if(i&&value!==states[i-1][1]){const [start,from]=states[i-1];for(let n=1;n<=40;n++){const p=n/40,v=from+(value-from)*(n===40?1:spring((time-start)*p/1000));frames.push({offset:(start+(time-start)*p)/duration,...style(v)});}}
   else frames.push({offset:time/duration,...style(value)});
  }
  const animation=el.animate(frames,{duration,iterations:Infinity,easing:'linear'});animation.pause();animation.currentTime=0;animations.push(animation);
 };
 track(root.querySelector('.cap-chat-list'),[[0,382.58],[450,382.58],[1030,229.93],[2080,229.93],[2660,132.65],[4010,132.65],[4590,0],[7990,0]],v=>({transform:`translateY(${v}px)`}));
 for(const selector of ['.cap-chat-profile','.cap-chat-header','.cap-chat-first'])track(root.querySelector(selector),[[0,0],[450,0],[1030,1],[7990,1]],v=>({opacity:Math.max(0,Math.min(1,v)),transform:`translateY(${24*(1-v)}px) scale(${.96+.04*v})`}));
 track(root.querySelector('.cap-chat-second'),[[0,0],[2080,0],[2660,1],[7990,1]],v=>({opacity:Math.max(0,Math.min(1,v)),transform:`translateY(${79.37*(1-v)}px) scale(${.96+.04*v})`}));
 track(root.querySelector('.cap-chat-reply'),[[0,0],[4010,0],[4590,1],[7990,1]],v=>({opacity:Math.max(0,Math.min(1,v)),transform:`translateY(${44*(1-v)}px) scale(${.96+.04*v})`}));
 chatLoops.push({root,animations});
});
document.querySelectorAll('[data-name="Infinite card track"]').forEach(track=>{const gap=parseFloat(getComputedStyle(track).rowGap)||0;track.style.setProperty('--cap-loop-distance',-(track.offsetHeight+gap)+'px');[...track.children].forEach(card=>{const copy=card.cloneNode(true);copy.setAttribute('aria-hidden','true');track.append(copy);});});
document.querySelectorAll('[data-node-id="1143:8437"]').forEach(bar=>{
 const items=[...bar.querySelectorAll(':scope>a')];if(items.length!==5)return;
 bar.classList.add('cap-auto-tabs');bar.setAttribute('role','img');bar.setAttribute('aria-label','다섯 개의 메뉴를 왼쪽부터 순서대로 보여주는 그래픽');
 const indicator=document.createElement('span');indicator.className='cap-tab-indicator';indicator.setAttribute('aria-hidden','true');bar.prepend(indicator);
 items.forEach(a=>{a.removeAttribute('href');a.removeAttribute('role');a.setAttribute('tabindex','-1');a.style.background='transparent';a.style.pointerEvents='none';});
 let index=0,timer=null;
 const place=()=>{const first=items[0];Object.assign(indicator.style,{left:first.offsetLeft+'px',top:first.offsetTop+'px',width:first.offsetWidth+'px',height:first.offsetHeight+'px',transform:`translateX(${items[index].offsetLeft-first.offsetLeft}px)`});};
 const select=i=>{index=i;items.forEach((a,j)=>a.classList.toggle('is-selected',j===i));bar.dataset.activeIndex=String(i);place();};
 const setActive=active=>{if(active&&!timer&&!reduced.matches){select(0);timer=setInterval(()=>select((index+1)%5),1500);}else if(!active&&timer){clearInterval(timer);timer=null;}};
 select(0);tabs.push({bar,place,setActive});
});
const resize=()=>{stages.forEach(s=>s.style.setProperty('--cap-scale',s.clientWidth/1848));tabs.forEach(t=>t.place());parent.postMessage({type:'chak-height',height:Math.ceil(document.querySelector('.cap-content').getBoundingClientRect().height)},location.origin);};
new ResizeObserver(resize).observe(document.body);document.fonts.ready.then(resize);addEventListener('load',resize);
let lastLogoViewport={top:0,bottom:0,active:false};
const update=({top,bottom,active})=>{
 lastLogoViewport={top,bottom,active};
 document.querySelectorAll('.cap-logo-motion').forEach(frame=>{const b=frame.getBoundingClientRect();frame.contentWindow?.postMessage({type:'chak-logo-visibility',visible:!!active&&b.bottom>top&&b.top<bottom},location.origin);});
 stages.forEach(s=>{const b=s.getBoundingClientRect();s.classList.toggle('is-playing',!!active&&b.bottom>top&&b.top<bottom);});
 for(const gif of document.querySelectorAll('[data-gif-src]')){const b=gif.getBoundingClientRect();if(active&&b.bottom>top-400&&b.top<bottom+400&&gif.dataset.gifSrc){gif.src=gif.dataset.gifSrc;delete gif.dataset.gifSrc;}}
 chatLoops.forEach(({root,animations})=>{const b=root.getBoundingClientRect(),visible=active&&b.bottom>top&&b.top<bottom;animations.forEach(a=>{if(visible&&a.playState==='paused')a.play();else if(!visible)a.pause();});});
 tabs.forEach(t=>t.setActive(t.bar.closest('.cap-stage').classList.contains('is-playing')));
 for(const video of videos){const b=video.getBoundingClientRect(),near=active&&b.bottom>top-400&&b.top<bottom+400,visible=active&&b.bottom>top&&b.top<bottom;if(near&&!video.getAttribute('src')){video.src=video.dataset.src;video.load();}if(visible&&!reduced.matches)video.play().catch(()=>{video.controls=true;});else video.pause();}
};
addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='chak-viewport')return;update(e.data);});
if(parent===window){const standalone=()=>update({top:0,bottom:innerHeight,active:true});addEventListener('scroll',standalone,{passive:true});standalone();}
addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.type==='chak-logo-ready'&&[...document.querySelectorAll('.cap-logo-motion')].some(f=>f.contentWindow===e.source))update(lastLogoViewport);});
resize();
})();
