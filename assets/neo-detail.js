(()=>{
 const panel=document.getElementById('project-detail');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const q=(root,id)=>root.querySelector(`[data-node-id="${id}"]`);
 const articles=new WeakMap();let current=null;
 function mount(article){
  const demos=[];let running=false;
  const fit=()=>article.style.setProperty('--neo-scale',String(article.clientWidth/1920));
  const resize=new ResizeObserver(fit);
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){
   if(entry.target===glyphs)continue;
   const demo=demos.find(d=>d.element===entry.target);if(demo){demo.visible=entry.isIntersecting;demo.schedule();}
  }},{root:panel,threshold:.12});
  function demo(element,label,{states=2,initial=0,duration=2400,automatic=true,hoverOnly=false,autoplayOnly=false,onChange=()=>{}}={}){
   if(!element)return;
   const state={element,visible:false,timer:0,index:initial,manual:false};demos.push(state);
   element.classList.add(autoplayOnly?'neo-autoplay':'neo-interactive');if(!autoplayOnly)element.tabIndex=0;element.setAttribute('role',autoplayOnly?'img':'button');element.setAttribute('aria-label',label);
   function paint(value){state.index=value;element.dataset.neoState=String(value);element.classList.toggle('neo-active',value>0);element.classList.toggle('neo-guides',value===2);if(!autoplayOnly)element.setAttribute('aria-pressed',String(value>0));onChange(value);}
   state.schedule=()=>{clearTimeout(state.timer);if(!automatic||!running||(!state.visible&&!autoplayOnly)||state.manual||(reduce.matches&&!autoplayOnly)||document.hidden)return;state.timer=setTimeout(()=>{paint((state.index+1)%states);state.schedule();},duration);};
   if(!autoplayOnly){
   element.addEventListener('pointerenter',event=>{if(event.pointerType==='touch')return;state.manual=true;clearTimeout(state.timer);paint(hoverOnly?1:(state.index+1)%states);});
   element.addEventListener('pointerleave',()=>{state.manual=false;if(hoverOnly)paint(initial);state.schedule();});
   element.addEventListener('focus',()=>{state.manual=true;clearTimeout(state.timer);});
   element.addEventListener('blur',()=>{state.manual=false;if(hoverOnly)paint(initial);state.schedule();});
   const next=()=>{state.manual=true;clearTimeout(state.timer);paint((state.index+1)%states);};
   element.addEventListener('click',next);
   element.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();next();}else if(event.key==='Escape'){event.stopPropagation();state.manual=false;paint(initial);state.schedule();}});
   }
   state.reset=()=>{state.manual=false;paint(initial);};state.paint=paint;paint(initial);
   return state;
  }
  // Fixed rows keep every jamo in its Figma position throughout the weight animation.
  const glyphs=q(article,'835:2781');
  const rows=['ㄱㄴㄷㄹㅁ','ㅂㅅㅇㅈㅊ','ㅋㅌㅍㅎㄲ','ㄸㅃㅆㅉ','ㅏㅑㅓㅕㅗ','ㅛㅜㅠㅡㅣ','ㅐㅒㅔㅖ'];
  glyphs.replaceChildren(...rows.map(text=>{const row=document.createElement('span');row.className='neo-jamo-row';for(const char of text){const span=document.createElement('span');span.textContent=char;row.append(span);}return row;}));
  glyphs.setAttribute('aria-label',rows.join(' ')+' — 얇은 굵기에서 두꺼운 굵기로 반복해서 변화합니다.');
  const slots=[['862:2282',0,'ㅇ의 속공간'],['862:2283',1,'ㅁ의 속공간'],['862:2284',2,'ㅂ의 속공간'],['862:2291',3,'ㅊ의 필기감'],['862:2289',4,'위의 필기감']];
  for(const [id,index,label] of slots){
   const el=q(article,id);if(!el)continue;el.classList.add('neo-letter');
   const base=el.querySelector('img');base.src=`assets/neo-letter-${index}-default.svg`;base.alt='';
   const overlay=document.createElement('img');overlay.src=`assets/neo-letter-${index}-active.svg`;overlay.alt='';overlay.className='neo-letter-alternate';overlay.width=251;overlay.height=251.371;overlay.loading='lazy';el.append(overlay);
  }
  for(const [id,label] of [['862:2277','읽기에 편한 균형감 — 자형 분석 그래픽 보기'],['862:2285','필기감이 주는 친근감 — 자형 분석 그래픽 보기']]){
   const row=q(article,id);
   demo(row,label,{automatic:false,hoverOnly:true,onChange:value=>row.querySelectorAll('.neo-letter').forEach(el=>el.classList.toggle('neo-active',value>0))});
  }
  demo(q(article,'862:2201'),'자간 넓게·좁게 비교',{duration:2600,autoplayOnly:true});
  const leading=q(article,'862:2213'),percentage=q(article,'I862:2213;263:263');
  demo(leading,'행간 120%·100% 비교',{duration:2800,autoplayOnly:true,onChange:index=>percentage.textContent=index?'100%':'120%'});
  const scale=q(article,'835:3414');scale.classList.add('neo-scale-demo');
  q(article,'835:3550').classList.add('neo-scale-highlight');
  for(let i=1672;i<=1680;i++)if(i!==1673)q(article,'837:'+i)?.classList.add('neo-detail-guide');
  demo(scale,'스케일과 디테일 그래픽 보기',{states:3,initial:0,automatic:false,hoverOnly:true,onChange:value=>scale.classList.toggle('neo-guides',value>0)});
  q(article,'874:3039').textContent='나눔스퀘어 네오의 글자 형태와 여백, 크기를 탐구한 타이포그래피 에세이. 자간과 행간의 미세한 차이가 가독성과 시각적 인상에 미치는 영향을 비교하고, 서체의 구조적 특징을 그래픽과 인터랙션으로 표현했다.';
  const menu=q(article,'834:2347');if(menu){menu.setAttribute('aria-hidden','true');menu.style.pointerEvents='none';}
  return {
   start(){running=true;fit();resize.observe(article);observer.observe(glyphs);for(const d of demos){d.reset();observer.observe(d.element);d.schedule();}glyphs.classList.remove('neo-motion-paused');},
   stop(){running=false;resize.disconnect();observer.disconnect();for(const d of demos)clearTimeout(d.timer);glyphs.classList.add('neo-motion-paused');},
   refresh(){for(const d of demos){if(reduce.matches&&!d.element.classList.contains('neo-autoplay'))d.reset();d.schedule();}},
  };
 }
 function route(){const article=panel.hidden?null:panel.querySelector('.neo-body');if(current?.article===article)return;current?.controller.stop();current=null;if(!article)return;let controller=articles.get(article);if(!controller){controller=mount(article);articles.set(article,controller);}current={article,controller};controller.start();}
 addEventListener('hashchange',route);document.addEventListener('visibilitychange',()=>current?.controller.refresh());reduce.addEventListener('change',()=>current?.controller.refresh());route();
})();
