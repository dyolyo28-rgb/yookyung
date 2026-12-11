(() => {
  const root=document.querySelector('.lower-showcase');if(!root)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const blocks=[...root.querySelectorAll('.lower-block')];
  function resize(){
    blocks.forEach(block=>{
      const w=Number(block.dataset.width),h=Number(block.dataset.height),native=block.firstElementChild;
      if(block.classList.contains('scene-block')&&!block.closest('.prototype-inline')){
        const fit=block.closest('.prototype-fullscreen')&&innerWidth/innerHeight<1.2?Math.min:Math.max;
        const scale=fit(block.clientWidth/w,block.clientHeight/h);
        native.style.transform='translate(-50%,-50%) scale('+scale+')';
      }else{
        const scale=block.clientWidth/w;native.style.transform='scale('+scale+')';if(block.classList.contains('lower-intro'))native.style.height='auto';block.style.height=(block.classList.contains('lower-intro')?native.offsetHeight:h)*scale+'px';
      }
    });
  }
  const layoutObserver=new ResizeObserver(resize);layoutObserver.observe(root);blocks.filter(block=>block.classList.contains('lower-intro')).forEach(block=>layoutObserver.observe(block.firstElementChild));document.fonts.ready.then(resize);addEventListener('resize',resize);resize();
  // Keep embedded navigation inside each physical display and share the same controls.
  const frames=[...root.querySelectorAll('.live-prototype')];
  // Change the photographed room only; keep the physical display legible.
  const room=root.querySelector('#rest-prototype');
  const roomFrame=room?.querySelector('.live-prototype');
  const requestLighting=()=>roomFrame?.contentWindow?.postMessage({type:'rove-lighting-request'},location.origin);
  addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==roomFrame?.contentWindow||event.data?.type!=='rove-lighting-state')return;
    const data=event.data;
    if(!Number.isFinite(data.central)||!Number.isFinite(data.bedroom))return;
    const clamp=value=>Math.max(0,Math.min(100,value))/100;
    const central=data.centralOn===false?0:clamp(data.central),bedroom=data.bedroomOn===false?0:clamp(data.bedroom);
    const level=central*.65+bedroom*.35;
    const brightness=Math.min(1.16,.18+.82*Math.pow(level/.8035,.8));
    room.style.setProperty('--ambient-brightness',brightness.toFixed(4));
    room.dataset.lightLevel=String(Math.round(level*100));
  });
  roomFrame?.addEventListener('load',requestLighting);requestLighting();
  const timers=new Map();
  function message(frame,action){frame.contentWindow?.postMessage({type:'rove-demo',action},location.origin);}
  function stop(frame){clearInterval(timers.get(frame));timers.delete(frame);message(frame,'pause');}
  function start(frame){
    stop(frame);message(frame,'restart');
    if(reduced.matches||frame.dataset.demo==='mobile')return;
    timers.set(frame,setInterval(()=>message(frame,'restart'),frame.dataset.demo==='climate'?10500:4600));
  }
  const demoObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    const frame=entry.target;frame.dataset.inView=String(entry.isIntersecting);
    if(entry.isIntersecting&&!document.hidden&&!reduced.matches)start(frame);else stop(frame);
  }),{threshold:.3});
  frames.filter(frame=>frame.dataset.demo).forEach(frame=>{demoObserver.observe(frame);frame.addEventListener('load',()=>{if(frame.dataset.inView==='true'&&!document.hidden)start(frame);});});
  addEventListener('message',event=>{
    if(event.origin!==location.origin||event.data?.type!=='rove-ready')return;
    const frame=frames.find(item=>item.contentWindow===event.source);
    if(frame?.dataset.demo&&frame.dataset.inView==='true'&&!document.hidden)start(frame);
  });
  document.addEventListener('visibilitychange',()=>frames.filter(frame=>frame.dataset.demo).forEach(frame=>{if(!document.hidden&&frame.dataset.inView==='true')start(frame);else stop(frame);}));
  // One playback, a two-second final-frame hold, then replay while visible.
  const videoControllers=[];
  root.querySelectorAll('.video-surface').forEach(surface=>{
    const video=surface.querySelector('video');
    let inView=false,pending=false,hold=0,remaining=2000,holdStarted=0,retry=0,attempts=0;
    video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=false;
    surface.removeAttribute('aria-disabled');
    surface.setAttribute('aria-label',video.getAttribute('aria-label')+' · 다시 재생');
    const active=()=>inView&&!document.hidden;
    function play(){
      if(!active()||pending||video.ended||!video.paused)return;
      pending=true;video.muted=true;
      video.play().then(()=>{
        pending=false;attempts=0;
        if(!active()){video.pause();return;}
        surface.dataset.playback='playing';delete surface.dataset.playbackError;
      }).catch(error=>{
        pending=false;surface.dataset.playbackError=error.name;
        if(active()&&attempts++<6)retry=setTimeout(play,400);
      });
    }
    function holdFinal(){
      if(hold||!active())return;
      holdStarted=performance.now();
      hold=setTimeout(()=>{
        hold=0;remaining=2000;video.currentTime=0;play();
      },remaining);
    }
    function sync(){
      if(!active()){
        clearTimeout(retry);video.pause();
        if(hold){clearTimeout(hold);hold=0;remaining=Math.max(0,remaining-(performance.now()-holdStarted));}
      }else{if(video.ended)holdFinal();else play();}
    }
    video.addEventListener('ended',()=>{surface.dataset.playback='holding';remaining=2000;holdFinal();});
    ['loadeddata','canplay'].forEach(event=>video.addEventListener(event,sync));
    function replay(){clearTimeout(hold);clearTimeout(retry);hold=0;remaining=2000;video.currentTime=0;play();}
    surface.addEventListener('click',replay);
    surface.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();replay();}});
    const observer=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync();},{threshold:.08});
    observer.observe(surface);videoControllers.push(sync);
  });
  document.addEventListener('visibilitychange',()=>videoControllers.forEach(sync=>sync()));
  reduced.addEventListener('change',()=>videoControllers.forEach(sync=>sync()));

  // Link the existing top navigation directly to the new experience.
  document.querySelectorAll('a[href="#experience"]').forEach(link=>link.href='#interactive-experience');
  if(location.hash==='#interactive-experience')requestAnimationFrame(()=>root.scrollIntoView({block:'start'}));
  addEventListener('pageshow',()=>{if(location.hash==='#interactive-experience')requestAnimationFrame(()=>root.scrollIntoView({block:'start'}));});
})();
