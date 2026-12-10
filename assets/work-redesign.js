(()=>{
 const isWork=hash=>/^#work(?:-\d{2}(?:-detail)?)?$/.test(hash);
 const hero=document.querySelector('.hero-logo'),brand=document.querySelector('.work-brand');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let previous=location.hash,pending=null,animation=null,clone=null;
 const snapshot=element=>{if(!element||!element.getClientRects().length)return null;const b=element.getBoundingClientRect(),c=getComputedStyle(element);return {box:{x:b.x,y:b.y,width:b.width,height:b.height},font:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,letterSpacing:c.letterSpacing};};
 const clean=()=>{animation?.cancel();animation=null;clone?.remove();clone=null;document.body.classList.remove('logo-transitioning');};
 document.addEventListener('click',event=>{const control=event.target.closest('a,button');if(!control)return;const destination=control.getAttribute('href')||(control.matches('.main-header .nav.work')?'#work':control.matches('.main-header .nav.main')?'#main':null);if(destination&&isWork(destination)!==isWork(location.hash))pending=snapshot(isWork(location.hash)?brand:hero);},true);
 addEventListener('hashchange',()=>{
  const next=location.hash,wasWork=isWork(previous),willWork=isWork(next),canAnimate=wasWork!==willWork&&(willWork||next==='#main'||!next);previous=next;
  const from=pending;pending=null;clean();if(!canAnimate||reduced.matches||!from)return;
  const target=snapshot(willWork?brand:hero);if(!target||target.box.width<1)return;
  clone=document.createElement('span');clone.className='logo-transition-clone';clone.textContent='YOOK.';clone.setAttribute('aria-hidden','true');Object.assign(clone.style,{left:from.box.x+'px',top:from.box.y+'px',fontFamily:from.font,fontSize:from.fontSize,fontWeight:from.fontWeight,lineHeight:'1',letterSpacing:from.letterSpacing});document.body.append(clone);document.body.classList.add('logo-transitioning');
  const scale=target.box.width/from.box.width;animation=clone.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${target.box.x-from.box.x}px,${target.box.y-from.box.y}px) scale(${scale})`}],{duration:1100,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});animation.onfinish=clean;
 });
 addEventListener('resize',clean);addEventListener('pagehide',clean);
})();

(()=>{
 const footer=document.querySelector('body>.site-footer'),sidebar=document.querySelector('.work-contents');
 if(!footer||!sidebar)return;
 let queued=false;
 const update=()=>{
  queued=false;
  const work=document.body.classList.contains('viewing-work'),detail=document.body.classList.contains('detail-open');
  const overlap=work&&!detail?Math.max(0,innerHeight-footer.getBoundingClientRect().top):0;
  sidebar.style.transform=innerWidth>760&&overlap?'translateY(-'+overlap+'px)':'';
  if(document.body.classList.contains('work-footer-visible')!==(overlap>0))document.body.classList.toggle('work-footer-visible',overlap>0);
 };
 const request=()=>{if(!queued){queued=true;requestAnimationFrame(update);}};
 addEventListener('scroll',request,{passive:true});addEventListener('resize',request);addEventListener('hashchange',request);
 new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['class']});
 update();
})();
