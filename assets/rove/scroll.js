const story=document.querySelector('.story');
const stage=story.querySelector('.stage');
const photo=stage.querySelector('.photo');
const headline=stage.querySelector('.headline');
const words=[...headline.querySelectorAll('span')];
const cards=[...stage.querySelectorAll('.card')];
const header=stage.querySelector('.header');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=value=>Math.max(0,Math.min(1,value));
const portion=(value,start,end)=>clamp((value-start)/(end-start));
const easeOut=value=>1-Math.pow(1-value,4);
const easeInOut=value=>value*value*(3-2*value);
const introEnd=.68,heroEnd=2.3;
let width=stage.clientWidth,height=stage.clientHeight,gap=0,wordWidths=[];
let introAnimation=0,introStarted=0,introUsed=false,renderFrame=0,lastProgress=-1;
// Navigation lives outside the sticky hero so it stays visible throughout the site.
document.body.append(header);header.classList.add('site-header');
stage.querySelector('.journey').style.display='none';
function position(){return Math.max(0,-story.getBoundingClientRect().top/height);}
function measure(){lastProgress=-1;width=stage.clientWidth;height=stage.clientHeight;gap=parseFloat(getComputedStyle(headline).fontSize)*.27;wordWidths=words.map(word=>word.offsetWidth);draw();}
function draw(){
 const progress=Math.min(heroEnd,position());
 // Once the hero is fully open, scrolling the rest of the page needs no hero writes.
 if(progress===lastProgress)return;
 lastProgress=progress;
 const split=reducedMotion.matches?Number(progress>=.15):easeOut(portion(progress,0,introEnd));
 const second=portion(progress,introEnd,heroEnd);
 const collapse=reducedMotion.matches?Number(second>.05):easeOut(portion(second,0,.55));
 const fade=reducedMotion.matches?collapse:easeOut(portion(second,0,.3));
 const start=(width-wordWidths[0]-wordWidths[1]-gap)/2;
 words.forEach((word,index)=>{const from=start+(index?wordWidths[0]+gap:0),to=index?width-width/30-wordWidths[1]:width/30;word.style.left=(from+(to-from)*split)+'px';word.style.transform='translateY(-50%)';});
 headline.style.opacity=1-fade;
 const edges=['top','right','bottom','left'].map(edge=>'calc(var(--final-'+edge+') * '+collapse+')').join(' ');
 photo.style.clipPath=collapse===0?'none':'inset('+edges+' round calc(var(--radius) * '+collapse+'))';
 cards.forEach((card,index)=>{const begin=.16+index*.14,reveal=reducedMotion.matches?Number(second>=begin):easeInOut(portion(second,begin,begin+.32));card.style.opacity=reveal;card.style.transform='translateX('+(index<2?-1:1)*(1-reveal)*Math.max(90,width*.15)+'px) scale('+(.96+reveal*.04)+')';});
 header.classList.toggle('is-solid',collapse>.16||progress>heroEnd);
 if(progress<.015&&!introAnimation)introUsed=false;
}
function scheduleDraw(){if(!renderFrame)renderFrame=requestAnimationFrame(()=>{renderFrame=0;draw();});}
function stopIntro(){cancelAnimationFrame(introAnimation);introAnimation=0;}
function openTypography(){
 introUsed=true;const from=scrollY,origin=story.getBoundingClientRect().top+scrollY,to=origin+height*introEnd;introStarted=performance.now();
 function tick(now){const amount=clamp((now-introStarted)/440);window.scrollTo(0,from+(to-from)*easeOut(amount));draw();introAnimation=amount<1?requestAnimationFrame(tick):0;}
 introAnimation=requestAnimationFrame(tick);
}
addEventListener('wheel',event=>{
 if(event.ctrlKey||event.metaKey||Math.abs(event.deltaX)>Math.abs(event.deltaY)||document.body.classList.contains('preview-open'))return;
 if(introAnimation){if(event.deltaY>0&&performance.now()-introStarted<160){event.preventDefault();return;}stopIntro();return;}
 if(event.deltaY>3&&position()<.08&&!introUsed&&!reducedMotion.matches){event.preventDefault();openTypography();}
},{passive:false});
addEventListener('keydown',event=>{
 if(event.altKey||event.ctrlKey||event.metaKey||/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(event.target.tagName))return;
 if(['ArrowDown','PageDown',' '].includes(event.key)&&!event.shiftKey&&position()<.08&&!introUsed&&!reducedMotion.matches){event.preventDefault();openTypography();}else if(introAnimation)stopIntro();
});
addEventListener('touchstart',stopIntro,{passive:true});addEventListener('scroll',scheduleDraw,{passive:true});addEventListener('resize',measure);
reducedMotion.addEventListener('change',()=>{stopIntro();lastProgress=-1;draw();});
const destinations={'#rove':story,'#service-overview':document.querySelector('.new-showcase .overview'),'#design-solution':document.querySelector('.new-showcase .solution'),'#interactive-experience':document.querySelector('#interactive-experience')};
destinations['#service-overview'].id='service-overview';destinations['#design-solution'].id='design-solution';
const navItems=[['서비스 소개','#service-overview'],['디자인','#design-solution'],['체험하기','#interactive-experience']];
[...header.querySelectorAll('nav a')].forEach((link,index)=>{link.textContent=navItems[index][0];link.setAttribute('aria-label',navItems[index][0]);link.href=navItems[index][1];});
header.querySelectorAll('a').forEach(link=>link.addEventListener('click',event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const target=destinations[link.hash];if(!target)return;event.preventDefault();stopIntro();history.replaceState(null,'',link.hash);target.scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth',block:'start'});}));
function initialAnchor(){const aliases={'#overview':'#service-overview','#screens':'#design-solution','#experience':'#interactive-experience'};const target=destinations[aliases[location.hash]||location.hash];if(target)target.scrollIntoView({block:'start'});draw();}
measure();requestAnimationFrame(initialAnchor);document.fonts.ready.then(measure);addEventListener('pageshow',event=>{if(event.persisted)measure();});
