(()=>{
 const panel=document.getElementById('project-detail');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const initialised=new WeakSet();
 const q=(root,id)=>root.querySelector(`[data-node-id="${id}"]`);
 let active=null,resize=null,visibility=null;
 function setup(){
  const article=panel.querySelector('.neo-body');
  if(active!==article){resize?.disconnect();visibility?.disconnect();active=article;}
  if(!article||panel.hidden)return;
  const stage=article.querySelector('.neo-stage');
  const fit=()=>{article.style.setProperty('--neo-scale',String(article.clientWidth/1920));};
  fit();resize?.disconnect();resize=new ResizeObserver(fit);resize.observe(article);
  article.dispatchEvent(new Event('neo-reset'));
  const glyphs=q(article,'835:2781');
  if('IntersectionObserver' in window){visibility?.disconnect();visibility=new IntersectionObserver(entries=>{for(const entry of entries)article.classList.toggle('neo-paused',!entry.isIntersecting);},{root:panel});visibility.observe(glyphs);}
  if(initialised.has(article))return;
  initialised.add(article);
  function interactive(element,label,onChange){
   if(!element)return;
   element.classList.add('neo-interactive');element.tabIndex=0;element.setAttribute('role','button');element.setAttribute('aria-label',label);element.setAttribute('aria-pressed','false');
   let pinned=false,hover=false;
   function paint(){const on=pinned||hover;element.classList.toggle('neo-active',on);element.setAttribute('aria-pressed',String(on));onChange?.(on);}
   element.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover=true;paint();}});
   element.addEventListener('pointerleave',()=>{hover=false;paint();});
   element.addEventListener('focus',()=>{hover=true;paint();});
   element.addEventListener('blur',()=>{hover=false;pinned=false;paint();});
   element.addEventListener('click',()=>{pinned=!pinned;paint();});
   element.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pinned=!pinned;paint();}if(e.key==='Escape'){pinned=false;hover=false;paint();e.stopPropagation();}});
   article.addEventListener('neo-reset',()=>{pinned=false;hover=false;paint();});
  }
  glyphs.setAttribute('aria-label','한글 자음과 모음. 얇은 굵기에서 두꺼운 굵기로 반복해서 변화합니다.');
  const slots=[['862:2282',0,'ㅇ의 속공간'],['862:2283',1,'ㅁ의 속공간'],['862:2284',2,'ㅂ의 속공간'],['862:2291',3,'ㅊ의 필기감'],['862:2289',4,'위의 필기감']];
  for(const [id,index,label] of slots){
   const el=q(article,id);if(!el)continue;
   el.classList.add('neo-letter');
   const overlay=document.createElement('img');overlay.src=`assets/neo-letter-${index}-active.svg`;overlay.alt='';overlay.className='neo-letter-alternate';overlay.width=251;overlay.height=251.371;overlay.loading='lazy';el.append(overlay);
   interactive(el,label+' 비교');
  }
  interactive(q(article,'862:2201'),'자간 간격 비교');
  const lineHeight=q(article,'862:2213');
  const percentage=[...lineHeight.querySelectorAll('p')].find(p=>p.textContent.trim()==='120%');
  interactive(lineHeight,'행간 120%와 100% 비교',on=>{if(percentage)percentage.textContent=on?'100%':'120%';});
  const scale=q(article,'835:3414');scale.classList.add('neo-scale-demo');
  const heading=q(article,'837:1668');heading.innerHTML='압도적인 <span class="neo-scale-word">스케일</span>';
  for(let i=1672;i<=1680;i++){if(i===1673)continue;q(article,'837:'+i)?.classList.add('neo-detail-guide');}
  let guideTimer;
  interactive(scale,'스케일 강조와 미세한 디테일 살펴보기',on=>{clearTimeout(guideTimer);scale.classList.remove('neo-guides');if(on)guideTimer=setTimeout(()=>scale.classList.add('neo-guides'),reduce.matches?0:650);});
  // The source uses an OSOI placeholder paragraph. Present copy for this project.
  q(article,'874:3039').textContent='나눔스퀘어 네오의 글자 형태와 여백, 크기를 탐구한 타이포그래피 에세이. 자간과 행간의 미세한 차이가 가독성과 시각적 인상에 미치는 영향을 비교하고, 서체의 구조적 특징을 그래픽과 인터랙션으로 표현했다.';
  const heroMenu=q(article,'834:2347');
  if(heroMenu){heroMenu.setAttribute('aria-hidden','true');heroMenu.style.pointerEvents='none';}
 }
 addEventListener('hashchange',setup);
 addEventListener('resize',()=>{if(active)active.style.setProperty('--neo-scale',String(active.clientWidth/1920));});
 document.addEventListener('visibilitychange',()=>active?.classList.toggle('neo-paused',document.hidden));
 setup();
})();
