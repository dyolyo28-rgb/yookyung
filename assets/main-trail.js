(()=>{
 const host=document.getElementById('portfolio-hero');if(!host||host.dataset.trailMounted)return;
 host.dataset.trailMounted='true';
 const trail=createImageTrail(host,{captureTouch:false,zIndex:3});
 const home=document.querySelector('.main-header .nav.main');
 const update=()=>{const atTop=!document.body.classList.contains('viewing-work')&&scrollY<Math.max(80,innerHeight*.65);document.body.classList.toggle('hero-at-top',atTop);home.tabIndex=atTop?-1:0;};
 addEventListener('scroll',update,{passive:true});addEventListener('hashchange',update);addEventListener('resize',update);update();
 // A cached page restores its live trail; normal navigation releases its resources.
 addEventListener('pagehide',event=>{if(!event.persisted)trail.destroy();});
})();
