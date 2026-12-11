(() => {
  // Run in <head>, before a native-size canvas can be painted during navigation.
  const root=document.documentElement;
  const embedded=new URLSearchParams(location.search).has('embed');
  root.classList.toggle('is-embedded',embedded);
  let width=0,height=0,frame=0;
  function fit(){
    frame=0;
    if(width===innerWidth&&height===innerHeight)return;
    width=innerWidth;height=innerHeight;
    const padding=embedded?0:24;
    root.style.setProperty('--prototype-scale',Math.min((width-padding)/1600,(height-padding)/900));
    root.style.setProperty('--climate-scale',Math.min((width-padding)/1792,(height-padding)/1008));
  }
  fit();
  addEventListener('resize',()=>{if(!frame)frame=requestAnimationFrame(fit);});
})();
