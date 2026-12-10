(()=>{
const stages=[...document.querySelectorAll('.cap-stage')],videos=[...document.querySelectorAll('video')],reduced=matchMedia('(prefers-reduced-motion: reduce)'),handLoops=[],tabs=[];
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
const update=({top,bottom,active})=>{
 stages.forEach(s=>{const b=s.getBoundingClientRect();s.classList.toggle('is-playing',!!active&&b.bottom>top&&b.top<bottom);});
 for(const gif of document.querySelectorAll('[data-gif-src]')){const b=gif.getBoundingClientRect();if(active&&b.bottom>top-400&&b.top<bottom+400&&gif.dataset.gifSrc){gif.src=gif.dataset.gifSrc;delete gif.dataset.gifSrc;}}
 tabs.forEach(t=>t.setActive(t.bar.closest('.cap-stage').classList.contains('is-playing')));
 for(const video of videos){const b=video.getBoundingClientRect(),near=active&&b.bottom>top-400&&b.top<bottom+400,visible=active&&b.bottom>top&&b.top<bottom;if(near&&!video.getAttribute('src')){video.src=video.dataset.src;video.load();}if(visible&&!reduced.matches)video.play().catch(()=>{video.controls=true;});else video.pause();}
};
addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='chak-viewport')return;update(e.data);});
if(parent===window){const standalone=()=>update({top:0,bottom:innerHeight,active:true});addEventListener('scroll',standalone,{passive:true});standalone();}
resize();
})();
