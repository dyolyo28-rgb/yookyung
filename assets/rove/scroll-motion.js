(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 const demos=[...document.querySelectorAll('.prototype-fullscreen')].map(section=>{
  const frame=section.querySelector('.scene-block'),sticky=document.createElement('div');
  sticky.className='prototype-sticky';section.append(sticky);sticky.append(frame);
  return {section,frame,native:frame.firstElementChild};
 });
 const service=document.querySelector('.service-film-scroll');
 const film=service?.querySelector('.service-film-frame');
 const filmVideo=film?.querySelector('video');
 const photoCards=[...document.querySelectorAll('[data-node-id="1101:9485"] > div')];
 photoCards.forEach(card=>card.classList.add('motion-photo'));
 const frameStates=new WeakMap();
 function sizeFrame(frame,native,full,w,h){
  const previous=frameStates.get(frame);
  if(previous&&previous.full===full&&previous.w===w&&previous.h===h)return;
  frameStates.set(frame,{full,w,h});
  const gutter=w*(w<=700?.03:1/30),boxW=w-2*gutter,boxH=Math.min(h*.86,boxW*9/16);
  const width=boxW+(w-boxW)*full,height=boxH+(h-boxH)*full;
  const left=(w-width)/2,top=(h-height)/2,radius=Math.min(20,w*.01042)*(1-full);
  frame.style.setProperty('--frame-width',width+'px');frame.style.setProperty('--frame-height',height+'px');
  frame.style.setProperty('--frame-left',left+'px');frame.style.setProperty('--frame-top',top+'px');
  frame.style.borderRadius=radius+'px';
  if(native){
   const nw=Number(frame.dataset.width),nh=Number(frame.dataset.height);
   const scale=w/h<1.2?Math.min(width/nw,height/nh):Math.max(width/nw,height/nh);
   native.style.transform='translate(-50%,-50%) scale('+scale+')';
  }
 }
 let scheduled=0;
 function paint(){
  scheduled=0;
  const w=document.documentElement.clientWidth,h=innerHeight,still=reduced.matches;
  const demoRects=demos.map(({section})=>section.getBoundingClientRect());
  const filmRect=service&&film?service.getBoundingClientRect():null;
  const filmDistance=filmRect?Math.max(1,service.offsetHeight-h):1;
  const photoRects=photoCards.map(card=>card.getBoundingClientRect());
  demos.forEach(({frame,native},index)=>{
   const rect=demoRects[index];
   const enter=smooth(1-rect.top/(h*.6));
   const exit=smooth((rect.bottom-h)/(h*.55));
   sizeFrame(frame,native,still?0:Math.min(enter,exit),w,h);
  });
  if(filmRect){
   const shrink=smooth(-filmRect.top/filmDistance);
   sizeFrame(film,null,still?0:1-shrink,w,h);
   const transform=still?'none':'scale('+(1.035+(1-shrink)*.025)+')';
   if(filmVideo&&filmVideo.style.transform!==transform)filmVideo.style.transform=transform;
  }
  photoCards.forEach((card,index)=>{
   const rect=photoRects[index];
   if(rect.bottom<0||rect.top>h)return;
   const amount=clamp((h/2-(rect.top+rect.height/2))/h);
   card.style.setProperty('--photo-drift',(still?0:(amount-.25)*20)+'px');
  });
 }
 function requestPaint(){if(!scheduled)scheduled=requestAnimationFrame(paint);}
 addEventListener('scroll',requestPaint,{passive:true});addEventListener('resize',requestPaint);
 reduced.addEventListener('change',requestPaint);paint();
 document.querySelectorAll('.lower-intro,.lower-detail-row').forEach(n=>n.classList.add('scroll-reveal'));
 const reveals=[...document.querySelectorAll('.scroll-reveal')];
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('is-revealed');observer.unobserve(entry.target);}
 }),{threshold:.12});
 reveals.forEach(n=>reduced.matches?n.classList.add('is-revealed'):observer.observe(n));
 // Overlapping entrances preserve the original layout and native transforms.
 const groups=[];
 function group(trigger,items,step=110){
  items=items.filter(Boolean);if(!items.length)return;
  items.forEach((item,index)=>{item.classList.add('motion-enter');item.style.setProperty('--motion-delay',index*step+'ms');});
  groups.push({trigger,items});
 }
 document.querySelectorAll('.showcase-block').forEach(section=>{
  const header=section.firstElementChild?.firstElementChild;
  if(header)group(header,[...header.children],90);
 });
 const photos=document.querySelector('.service-photos-shell');
 if(photos){
  photos.classList.remove('scroll-reveal');photos.classList.add('is-revealed');
  const captions=['1087:7345','1087:7351','1087:7348'];
  photoCards.forEach((card,index)=>{
   const caption=document.querySelector('[data-node-id="'+captions[index]+'"]');
   const pair=[card,caption].filter(Boolean);
   pair.forEach(item=>{item.classList.add('motion-enter');item.style.setProperty('--motion-delay',index*120+'ms');});
   groups.push({trigger:photos,items:pair});
  });
 }
 document.querySelectorAll('.lower-detail-row').forEach(row=>{
  row.classList.remove('scroll-reveal');row.classList.add('is-revealed');
  group(row,[...row.firstElementChild.children],140);
 });
 const wordmark=document.querySelector('.footer-brand');
 if(wordmark){wordmark.classList.add('motion-wordmark');groups.push({trigger:wordmark,items:[wordmark]});}
 const entranceItems=new Map();
 groups.forEach(({trigger,items})=>entranceItems.set(trigger,[...(entranceItems.get(trigger)||[]),...items]));
 const entrance=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  entranceItems.get(entry.target)?.forEach(item=>item.classList.add('is-revealed'));
  entrance.unobserve(entry.target);
 }),{threshold:.15,rootMargin:'0px 0px -3% 0px'});
 const triggers=[...new Set(groups.map(group=>group.trigger))];
 if(reduced.matches)groups.forEach(group=>group.items.forEach(item=>item.classList.add('is-revealed')));
 else triggers.forEach(trigger=>entrance.observe(trigger));
 reduced.addEventListener('change',()=>{if(reduced.matches)groups.forEach(group=>group.items.forEach(item=>item.classList.add('is-revealed')));});
})();
