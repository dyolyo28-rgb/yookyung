(()=>{
 const stage=document.querySelector('.mobile-stage');const query=new URLSearchParams(location.search);const autoDemo=query.get('demo')==='mobile';
 const views=[...document.querySelectorAll('[data-mobile-view]')];
 views.forEach(view=>view.querySelectorAll('[data-name="Rectangle"]').forEach(n=>{if(n.style.width==='134px'&&n.style.height==='4px')n.classList.add('home-indicator');}));
 const alerts=views.find(view=>view.dataset.mobileView==='alerts');
 const departure=views.find(view=>view.dataset.mobileView==='departure');
 ['.mobile-nav','.ios-status','.home-indicator'].forEach(selector=>{const source=departure.querySelector(selector);if(source)alerts.append(source.cloneNode(true));});
 views.forEach(view=>view.querySelectorAll('.mobile-nav [data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view.dataset.mobileView))));
 function fit(){stage.style.setProperty('--mobile-scale',Math.min(innerWidth/402,innerHeight/874));}
 addEventListener('resize',fit);fit();
 function show(name){views.forEach(v=>v.hidden=v.dataset.mobileView!==name);query.set('view',name);history.replaceState(null,'','?'+query);}
 document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.view)));
 show(['departure','places','alerts'].includes(query.get('view'))?query.get('view'):'departure');
 const checks=[...document.querySelectorAll('[data-check]')];let saved;
 try{saved=JSON.parse(sessionStorage.getItem('rove-mobile-checks'));}catch{}
 if(!autoDemo&&Array.isArray(saved)&&saved.length===6)checks.forEach((b,i)=>b.setAttribute('aria-checked',String(Boolean(saved[i]))));
 function paintChecks(persist=true){const states=checks.map(b=>b.getAttribute('aria-checked')==='true');const count=states.filter(Boolean).length;document.querySelector('[data-count]').textContent=count+'/6';document.querySelectorAll('.progress-dot').forEach((dot,i)=>dot.classList.toggle('is-complete',i<count));if(persist&&!autoDemo)sessionStorage.setItem('rove-mobile-checks',JSON.stringify(states));}
 addEventListener('storage',event=>{if(autoDemo||event.storageArea!==sessionStorage||event.key!=='rove-mobile-checks')return;try{const values=JSON.parse(event.newValue);if(Array.isArray(values)&&values.length===6){checks.forEach((b,i)=>b.setAttribute('aria-checked',String(Boolean(values[i]))));paintChecks(false);}}catch{}});
 checks.forEach(b=>b.addEventListener('click',()=>{b.setAttribute('aria-checked',String(b.getAttribute('aria-checked')!=='true'));paintChecks();}));paintChecks();
 const toast=document.querySelector('.mobile-toast');let timer;
 function tell(message){clearTimeout(timer);toast.textContent=message;toast.classList.add('visible');timer=setTimeout(()=>toast.classList.remove('visible'),2200);}
 const lock=document.querySelector('.lock-range');let unlocked=false;
 lock.addEventListener('change',()=>{if(Number(lock.value)>85){unlocked=!unlocked;lock.setAttribute('aria-label',unlocked?'밀어서 차량 잠금':'밀어서 차량 잠금 해제');tell(unlocked?'차량 잠금이 해제되었어요':'차량을 잠갔어요');}lock.value=0;});
 const places=[...document.querySelectorAll('[data-place]')],search=document.querySelector('.place-search');let filter='전체';
 const empty=document.createElement('p');empty.className='empty-places';empty.textContent='검색 결과가 없어요';empty.hidden=true;places[0].parentElement.append(empty);
 function filterPlaces(){let visible=0;const term=search.value.trim();places.forEach(card=>{const matches=(filter==='전체'||card.dataset.services.includes(filter))&&card.textContent.includes(term);card.hidden=!matches;if(matches)visible++;});empty.hidden=visible>0;}
 document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));filterPlaces();}));search.addEventListener('input',filterPlaces);
 const dialog=document.querySelector('.place-detail'),detail=document.querySelector('.detail-body');
 document.querySelectorAll('[data-place-open]').forEach(b=>b.addEventListener('click',()=>{const card=b.closest('[data-place]'),texts=[...card.querySelectorAll('p')].map(p=>p.textContent.trim());detail.replaceChildren();const title=document.createElement('h2');title.textContent=texts[0];detail.append(title);const address=document.createElement('p');address.textContent=texts[1];detail.append(address);const photos=document.createElement('div');photos.className='detail-photos';card.querySelectorAll('img[src$=".png"]').forEach(img=>{const copy=img.cloneNode();copy.removeAttribute('style');photos.append(copy);});detail.append(photos);const services=document.createElement('p');services.className='detail-services';services.textContent='이용 가능한 시설 · '+card.dataset.services;detail.append(services);const hint=document.createElement('p');hint.textContent='보충 장소를 비교하고 다음 이동을 준비해 보세요.';detail.append(hint);dialog.showModal();}));
 document.querySelector('.detail-close').addEventListener('click',()=>dialog.close());

 if(autoDemo){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const homeScroll=departure.querySelector('.mobile-scroll'),placesScroll=document.querySelector('.places-scroll');
  const filters=[...document.querySelectorAll('[data-filter]')];
  let requested=window.parent===window,controller;
  function wait(ms,signal){return new Promise(resolve=>{
    const done=()=>{clearTimeout(id);signal.removeEventListener('abort',done);resolve();};
    const id=setTimeout(done,ms);signal.addEventListener('abort',done,{once:true});if(signal.aborted)done();
  });}
  function animate(duration,draw,signal,ease=p=>p*p*(3-2*p)){return new Promise(resolve=>{
    const start=performance.now();let frame;
    const done=()=>{cancelAnimationFrame(frame);signal.removeEventListener('abort',done);resolve();};
    signal.addEventListener('abort',done,{once:true});
    function tick(now){if(signal.aborted){done();return;}const p=Math.min(1,(now-start)/duration);draw(ease(p));if(p<1)frame=requestAnimationFrame(tick);else done();}
    if(signal.aborted)done();else frame=requestAnimationFrame(tick);
  });}
  // Short, decelerating swipes with reading pauses instead of full-length pans.
  function swipe(node,distance,signal,duration=360){
    const from=node.scrollTop,to=Math.min(Math.max(0,node.scrollHeight-node.clientHeight),from+distance);
    return animate(duration,p=>{node.scrollTop=from+(to-from)*p;},signal,p=>1-Math.pow(1-p,3));
  }
  async function tapCheck(index,delay,signal){
    if(signal.aborted)return;
    checks[index].click();await wait(delay,signal);
  }
  async function cycle(signal){
    if(dialog.open)dialog.close();
    // Reset the hidden checklist before returning to its tab; never scroll it back up on screen.
    homeScroll.scrollTop=0;placesScroll.scrollTop=0;search.value='';filters[0].click();
    checks.forEach(b=>b.setAttribute('aria-checked','false'));paintChecks(false);
    unlocked=true;lock.value=0;lock.setAttribute('aria-label','밀어서 차량 잠금');
    show('departure');stage.dataset.demoStep='lock';
    await wait(1100,signal);if(signal.aborted)return;
    await animate(640,p=>{lock.value=Math.round(p*100);},signal);if(signal.aborted)return;
    lock.dispatchEvent(new Event('change'));await wait(1250,signal);if(signal.aborted)return;
    stage.dataset.demoStep='checklist';
    await tapCheck(0,780,signal);if(signal.aborted)return;
    await tapCheck(1,1120,signal);if(signal.aborted)return;
    await tapCheck(2,650,signal);if(signal.aborted)return;
    await swipe(homeScroll,106,signal);await wait(900,signal);if(signal.aborted)return;
    await tapCheck(3,1100,signal);if(signal.aborted)return;
    await swipe(homeScroll,114,signal,330);await wait(760,signal);if(signal.aborted)return;
    await tapCheck(4,850,signal);if(signal.aborted)return;
    await tapCheck(5,1250,signal);if(signal.aborted)return;
    // A brief correction reads as a person reconsidering one item.
    await tapCheck(4,700,signal);if(signal.aborted)return;
    await tapCheck(4,1450,signal);if(signal.aborted)return;
    show('places');stage.dataset.demoStep='places';
    await wait(1300,signal);if(signal.aborted)return;
    filters[1]?.click();await wait(1750,signal);if(signal.aborted)return;
    filters[0].click();await wait(1100,signal);if(signal.aborted)return;
    await swipe(placesScroll,126,signal,330);await wait(1850,signal);if(signal.aborted)return;
    await swipe(placesScroll,172,signal,390);await wait(2100,signal);if(signal.aborted)return;
    await swipe(placesScroll,92,signal,310);await wait(2500,signal);if(signal.aborted)return;
    stage.dataset.demoStep='reset';
    // Next cycle returns directly through the departure tab, without reversing the list.
  }
  function sync(){
    controller?.abort();controller=null;
    if(!requested||document.hidden||reduced.matches){if(dialog.open)dialog.close();return;}
    controller=new AbortController();const signal=controller.signal;
    (async()=>{while(!signal.aborted)await cycle(signal);})();
  }
  addEventListener('message',event=>{if(event.origin!==location.origin||event.source!==parent||event.data?.type!=='rove-demo')return;requested=event.data.action==='restart';sync();});
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  if(parent!==window)parent.postMessage({type:'rove-ready',demo:'mobile'},location.origin);else sync();
 }
 if(query.has('hand')){const island=document.createElement('div');island.className='dynamic-island';island.setAttribute('aria-hidden','true');stage.append(island);}
})();
