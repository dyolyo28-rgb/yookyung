(()=>{'use strict';
const canvas=document.querySelector('.fica-canvas'),stage=document.querySelector('.fica-stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let scale=1,view={top:0,bottom:innerHeight,active:parent===window},raf=0,lastTime=0,carouselTime=0;
const get=id=>canvas.querySelector('[data-node-id="'+id+'"]');
function resize(){scale=innerWidth/1920;canvas.style.transform='scale('+scale+')';stage.style.height=21284*scale+'px';parent.postMessage({type:'fica-height',height:Math.ceil(21284*scale)},location.origin);request();}
const type=get('1225:34022'),lines=[...type.querySelectorAll('p')],original=lines.map(p=>p.textContent),typing={start:null,done:false};
type.setAttribute('aria-label',original.join(' '));lines.forEach(p=>p.setAttribute('aria-hidden','true'));
function resetTyping(){if(reduced.matches){lines.forEach((p,i)=>p.textContent=original[i]);type.classList.add('typed');typing.done=true;return;}lines.forEach(p=>p.innerHTML='<span class="fica-typing-placeholder">'+p.textContent+'</span>');}
resetTyping();
const circle=get('1221:20648'),half=get('1224:32819');
const circleCounter=get('1221:27267')?.querySelector('span'),halfCounter=get('1224:32799');
const meters=[{el:circle,y:8144,duration:1900,counter:circleCounter,max:24,suffix:''},{el:half,y:16088,duration:2000,counter:halfCounter,max:76,suffix:'%'}].filter(m=>m.el&&m.counter);meters.forEach(m=>{m.start=null;m.done=false;m.el.style.setProperty('--progress',reduced.matches?1:0);if(!reduced.matches)m.counter.textContent='0'+m.suffix});
const carousel=get('1224:32830'),track=get('1224:33003');track.classList.add('fica-carousel-track');const cards=[...track.children];track.style.left='-1136.588px';cards.forEach((card,i)=>card.dataset.card=i);for(let i=0;i<3;i++)for(const card of cards){const clone=card.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.querySelectorAll('[data-node-id]').forEach(n=>n.removeAttribute('data-node-id'));clone.removeAttribute('data-node-id');track.append(clone);}const allCards=[...track.children];allCards.forEach((c,i)=>{c.dataset.card=i;c.classList.toggle('is-center',i===3)});
function visible(y,h){return view.active&&y*scale<view.bottom&&((y+h)*scale)>view.top;}
const ease=t=>1-Math.pow(1-t,3);
function draw(now){raf=0;const delta=lastTime?Math.min(now-lastTime,70):0;lastTime=now;let running=false;
 if(visible(2726,1020)&&!typing.done){typing.start??=now;const count=Math.floor((now-typing.start)/65),total=original.join('').length;let rest=count;lines.forEach((p,i)=>{const shown=original[i].slice(0,Math.max(0,rest));p.textContent=shown;p.append(Object.assign(document.createElement('span'),{className:'fica-typing-placeholder',textContent:original[i].slice(shown.length)}));rest-=original[i].length});if(count>=total){typing.done=true;type.classList.add('typed')}else running=true;}
 for(const m of meters)if(visible(m.y,1020)&&!m.done){m.start??=now;const t=reduced.matches?1:Math.min(1,(now-m.start)/m.duration),p=ease(t);m.el.style.setProperty('--progress',p);m.counter.textContent=Math.round(p*m.max)+m.suffix;if(t===1)m.done=true;else running=true;}
 if(visible(16088,1020)&&!reduced.matches){carouselTime+=delta;const period=2800,step=460.196,total=period*3,cycle=(carouselTime%total)/period,index=Math.floor(cycle),fraction=cycle-index,e=ease(Math.min(1,fraction/.68));track.style.transform='translateX('+(-(index+e)*step)+'px)';const center=3+index+(fraction>.35?1:0);allCards.forEach((c,i)=>{c.classList.toggle('is-center',i===center);c.style.scale=i===center?String(1+.024*Math.sin(Math.PI*Math.min(1,fraction/.68))):'1'});running=true;}
 if(running&&view.active)raf=requestAnimationFrame(draw);else lastTime=0;
}
const videos=[...document.querySelectorAll('.fica-video')];function syncVideos(){for(const video of videos){video.muted=true;video.defaultMuted=true;const r=video.getBoundingClientRect();const active=view.active&&r.bottom>view.top&&r.top<view.bottom;if(active){video.play().catch(()=>{})}else video.pause()}}function request(){syncVideos();if(!raf)raf=requestAnimationFrame(draw)}
addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='fica-viewport')return;view=e.data;request()});addEventListener('resize',resize);reduced.addEventListener('change',()=>{if(reduced.matches){lines.forEach((p,i)=>p.textContent=original[i]);typing.done=true;type.classList.add('typed');meters.forEach(m=>{m.el.style.setProperty('--progress',1);m.counter.textContent=m.max+m.suffix;m.done=true})}request()});resize();
})();
