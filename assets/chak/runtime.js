(()=>{
const stages=[...document.querySelectorAll('.cap-stage')],videos=[...document.querySelectorAll('video')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-name="Infinite card track"]').forEach(track=>{const gap=parseFloat(getComputedStyle(track).rowGap)||0;track.style.setProperty('--cap-loop-distance',-(track.offsetHeight+gap)+'px');[...track.children].forEach(card=>{const copy=card.cloneNode(true);copy.setAttribute('aria-hidden','true');track.append(copy);});});
const resize=()=>{stages.forEach(s=>s.style.setProperty('--cap-scale',s.clientWidth/1848));parent.postMessage({type:'chak-height',height:Math.ceil(document.querySelector('.cap-content').getBoundingClientRect().height)},location.origin);};
new ResizeObserver(resize).observe(document.body);document.fonts.ready.then(resize);addEventListener('load',resize);
const update=({top,bottom,active})=>{
 stages.forEach(s=>{const b=s.getBoundingClientRect();s.classList.toggle('is-playing',!!active&&b.bottom>top&&b.top<bottom);});
 for(const video of videos){const b=video.getBoundingClientRect(),near=active&&b.bottom>top-400&&b.top<bottom+400,visible=active&&b.bottom>top&&b.top<bottom;if(near&&!video.getAttribute('src')){video.src=video.dataset.src;video.load();}if(visible&&!reduced.matches)video.play().catch(()=>{video.controls=true;});else video.pause();}
};
addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='chak-viewport')return;update(e.data);});
if(parent===window){const standalone=()=>update({top:0,bottom:innerHeight,active:true});addEventListener('scroll',standalone,{passive:true});standalone();}
// Keep the presentation's tab-bar feedback without leaving the portfolio.
document.querySelectorAll('[data-name="Tab Bar"] a').forEach(a=>{a.setAttribute('role','button');a.setAttribute('tabindex','0');a.addEventListener('click',()=>{a.parentElement.querySelectorAll('a').forEach(x=>x.style.background='transparent');a.style.background='#fff';});});
resize();
})();
