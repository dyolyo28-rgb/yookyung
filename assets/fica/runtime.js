(()=>{'use strict';
const canvas=document.querySelector('.fica-canvas'),stage=document.querySelector('.fica-stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let scale=1,view={top:0,bottom:innerHeight,active:parent===window},raf=0,lastTime=0,carouselTime=0;
const get=id=>canvas.querySelector('[data-node-id="'+id+'"]');
const block=id=>canvas.querySelector('[data-section="'+id+'"]')||get(id);
const flow=['1227:35074','1227:35066','1226:34872','1226:35036','1221:23938','1221:25566','1225:34023','1221:23941','1221:20630','1221:20637','1221:20647','1221:20634','1221:20902','1221:20906','1222:27347','1221:25602','1221:21050','1221:25581','1221:25594','1221:25588','1221:25591','1224:33004','1221:25596','1221:25608','1221:25612'];
function layoutSections(){let y=0,previous=null;for(const id of flow){const el=block(id);if(!el)throw Error('Missing FICA section '+id);const copy=el.classList.contains('fica-copy'),previousCopy=previous?.classList.contains('fica-copy');y+=!previous?0:previous===block('1227:35074')?64:previous===block('1227:35066')||copy||previousCopy?48:24;if(id==='1227:35074')el.style.height='1082px';el.style.top=y+'px';y+=el.offsetHeight;previous=el;}canvas.style.height=y+'px';return y;}
function resize(){const height=layoutSections();scale=innerWidth/1920;canvas.style.transform='scale('+scale+')';stage.style.height=height*scale+'px';parent.postMessage({type:'fica-height',height:Math.ceil(height*scale)},location.origin);request();}
let lastTypedCount = -1;
const type=get('1225:34022'),lines=[...type.querySelectorAll('p')],original=lines.map(p=>p.textContent),typing={elapsed:0,done:false};
type.setAttribute('aria-label',original.join(' '));lines.forEach(p=>p.setAttribute('aria-hidden','true'));
function resetTyping(){if(reduced.matches){lines.forEach((p,i)=>p.textContent=original[i]);type.classList.add('typed');typing.done=true;return;}lines.forEach(p=>p.innerHTML='<span class="fica-typing-placeholder">'+p.textContent+'</span>');}
resetTyping();
const circle=get('1221:20648'),half=get('1224:32819');
const circleCounter=get('1221:27267')?.querySelector('span'),halfCounter=get('1224:32799');
const meters=[{el:circle,y:8144,duration:1900,counter:circleCounter,max:24,suffix:''},{el:half,y:16088,duration:2000,counter:halfCounter,max:76,suffix:'%'}].filter(m=>m.el&&m.counter);meters.forEach(m=>{m.start=null;m.done=false;m.el.style.setProperty('--progress',reduced.matches?1:0);if(!reduced.matches)m.counter.textContent='0'+m.suffix});
const carousel=get('1224:32830'),track=get('1224:33003');track.classList.add('fica-carousel-track');const cards=[...track.children];track.style.left='-1136.588px';cards.forEach((card,i)=>card.dataset.card=i);for(let i=0;i<3;i++)for(const card of cards){const clone=card.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.querySelectorAll('[data-node-id]').forEach(n=>n.removeAttribute('data-node-id'));clone.removeAttribute('data-node-id');track.append(clone);}const allCards=[...track.children];allCards.forEach((c,i)=>{c.dataset.card=i;c.classList.toggle('is-center',i===3)});
function visible(y,h){return view.active&&y*scale<view.bottom&&((y+h)*scale)>view.top;}
function visibleSection(el){const s=el.closest(".fica-section");return !!s&&visible(s.offsetTop,s.offsetHeight);}
const totalCharacters=original.join('').length;
const ease=t=>1-Math.pow(1-t,3);
function draw(now){raf=0;if(document.hidden){lastTime=0;return;}const delta=lastTime?Math.min(now-lastTime,70):0;lastTime=now;let running=false;
 if(visibleSection(type)&&!reduced.matches){typing.elapsed+=delta;const total=totalCharacters,period=total*65+2200,count=Math.min(total,Math.floor((typing.elapsed%period)/65));if(count!==lastTypedCount){lastTypedCount=count;let rest=count;lines.forEach((p,i)=>{const shown=original[i].slice(0,Math.max(0,rest));p.textContent=shown;p.append(Object.assign(document.createElement('span'),{className:'fica-typing-placeholder',textContent:original[i].slice(shown.length)}));rest-=original[i].length});type.classList.toggle('typed',count>=total);}running=true;}
 for(const m of meters)if(visibleSection(m.el)&&!m.done){m.start??=now;const t=reduced.matches?1:Math.min(1,(now-m.start)/m.duration),p=ease(t);m.el.style.setProperty('--progress',p);const value=Math.round(p*m.max)+m.suffix;if(m.counter.textContent!==value)m.counter.textContent=value;if(t===1)m.done=true;else running=true;}
 if(visibleSection(carousel)&&!reduced.matches){carouselTime+=delta;const period=2800,step=460.196,total=period*3,cycle=(carouselTime%total)/period,index=Math.floor(cycle),fraction=cycle-index,e=ease(Math.min(1,fraction/.68));track.style.transform='translateX('+(-(index+e)*step)+'px)';const center=3+index+(fraction>.35?1:0);allCards.forEach((c,i)=>{c.classList.toggle('is-center',i===center);c.style.scale=i===center?String(1+.024*Math.sin(Math.PI*Math.min(1,fraction/.68))):'1'});running=true;}
 if(running&&view.active)raf=requestAnimationFrame(draw);else lastTime=0;
}
const videos=[...document.querySelectorAll('.fica-video')];let videoFrame=0;
for(const v of videos)v.defaultMuted=v.muted=true;
function syncVideos(){
 videoFrame=0;
 const active=view.active&&!document.hidden;
 for(const v of videos){
  const r=v.getBoundingClientRect();
  if(active&&r.bottom>view.top-700&&r.top<view.bottom+700&&!v.hasAttribute('src')&&v.dataset.src)v.src=v.dataset.src;
  if(active&&r.bottom>view.top&&r.top<view.bottom){if(v.paused)v.play().catch(()=>{})}
  else if(!v.paused)v.pause();
 }
}
function request(){if(!videoFrame)videoFrame=requestAnimationFrame(syncVideos);if(!raf)raf=requestAnimationFrame(draw)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)videos.forEach(v=>v.pause());else request()});
if(parent===window)addEventListener('scroll',request,{passive:true});
addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='fica-viewport')return;view=e.data;request()});addEventListener('resize',resize);reduced.addEventListener('change',()=>{if(reduced.matches){lines.forEach((p,i)=>p.textContent=original[i]);typing.done=true;type.classList.add('typed');meters.forEach(m=>{m.el.style.setProperty('--progress',1);m.counter.textContent=m.max+m.suffix;m.done=true})}request()});document.fonts.ready.then(resize);resize();
})();
