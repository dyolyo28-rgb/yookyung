(()=>{"use strict";
const videos=[...document.querySelectorAll("video[data-loop-video]")];if(!videos.length)return;
let view={top:0,bottom:innerHeight,active:true},external=false,frame=0;const known=new Set(videos);
const visible=v=>{if(document.hidden||!view.active)return false;if(v.closest(".work-thumb")&&document.body.classList.contains("detail-open"))return false;const r=v.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>view.top&&r.top<view.bottom};
function sync(){frame=0;for(const v of videos){v.muted=true;v.defaultMuted=true;v.playsInline=true;v.loop=true;const r=v.getBoundingClientRect(),near=r.width>0&&r.height>0&&r.bottom>view.top-700&&r.top<view.bottom+700;if(near&&!v.getAttribute("src")){v.src=v.dataset.src;v.load()}if(visible(v)){if(v.paused&&v.getAttribute("src"))v.play().catch(()=>{v.dataset.playback="blocked"})}else v.pause()}}
function request(){for(const v of document.querySelectorAll("video[data-loop-video]"))if(!known.has(v)){known.add(v);videos.push(v);bind(v);observer.observe(v)}if(!frame)frame=requestAnimationFrame(sync)}
function bind(v){v.muted=true;v.defaultMuted=true;const rate=Number(v.dataset.playbackRate);v.defaultPlaybackRate=Number.isFinite(rate)&&rate>0?Math.min(2,Math.max(.5,rate)):1;v.playbackRate=v.defaultPlaybackRate;["loadeddata","canplay"].forEach(e=>v.addEventListener(e,request));v.addEventListener("playing",()=>v.dataset.playback="playing");v.addEventListener("pause",()=>v.dataset.playback="paused")}videos.forEach(bind);
const observer=new IntersectionObserver(request,{rootMargin:"700px 0px"});videos.forEach(v=>observer.observe(v));
document.addEventListener("scroll",request,{passive:true,capture:true});addEventListener("resize",()=>{if(!external)view.bottom=innerHeight;request()});
addEventListener("hashchange",request);document.addEventListener("visibilitychange",request);document.addEventListener("pointerdown",request,{passive:true});
new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:["class"],subtree:false});
addEventListener("message",e=>{if(e.source!==parent||e.origin!==location.origin||!["chak-viewport","fica-viewport"].includes(e.data?.type))return;external=true;view=e.data;request()});
addEventListener("pageshow",request);request();
})();