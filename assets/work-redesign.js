(() => {
 const heroLogo = document.querySelector(".hero-logo");
 const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
 const pageFor = hash => /^#work(?:-\d{2}(?:-detail)?)?$/.test(hash) ? "work" : hash === "#about" ? "about" : "main";
 const logoFor = page => page === "main" ? heroLogo : document.querySelector("." + page + "-brand");
 let previousPage = pageFor(location.hash);
 let source = null;
 let animation = null;
 let clone = null;
 function measure(element) {
  if (!element || !element.getClientRects().length) return null;
  const box = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return { box, fontFamily: style.fontFamily, fontSize: style.fontSize, fontWeight: style.fontWeight, letterSpacing: style.letterSpacing };
 }
 function cleanup() {
  animation?.cancel();
  animation = null;
  clone?.remove();
  clone = null;
  document.body.classList.remove("logo-transitioning");
 }
 document.addEventListener("click", event => {
  const target = event.target.closest("a,button");
  if (!target) return;
  const href = target.getAttribute("href") || (target.matches(".nav.work") ? "#work" : target.matches(".nav.about") ? "#about" : target.matches(".nav.main") ? "#main" : null);
  if (href?.startsWith("#") && pageFor(href) !== pageFor(location.hash)) source = measure(logoFor(pageFor(location.hash)));
 }, true);
 addEventListener("hashchange", () => {
  const nextPage = pageFor(location.hash);
  const changed = nextPage !== previousPage;
  previousPage = nextPage;
  const from = source;
  source = null;
  cleanup();
  if (!changed || reducedMotion.matches || !from) return;
  const to = measure(logoFor(nextPage));
  if (!to || to.box.width < 1) return;
  clone = document.createElement("span");
  clone.className = "logo-transition-clone";
  clone.textContent = "YOOK.";
  clone.setAttribute("aria-hidden", "true");
  Object.assign(clone.style, {left: from.box.x + "px", top: from.box.y + "px", fontFamily: from.fontFamily, fontSize: from.fontSize, fontWeight: from.fontWeight, letterSpacing: from.letterSpacing, lineHeight: "1"});
  document.body.append(clone);
  document.body.classList.add("logo-transitioning");
  animation = clone.animate([{transform: "translate(0,0) scale(1)"}, {transform: `translate(${to.box.x - from.box.x}px,${to.box.y - from.box.y}px) scale(${to.box.width / from.box.width})`}], {duration: 1100, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards"});
  animation.onfinish = cleanup;
 });
 addEventListener("resize", cleanup);
 addEventListener("pagehide", cleanup);
})(),(()=>{const a=document.querySelector("body>.site-footer"),l=document.querySelector(".work-contents");if(!a||!l)return;let s=!1;const h=()=>{s=!1;const d=document.body.classList.contains("viewing-work")||document.body.classList.contains("viewing-about"),c=document.body.classList.contains("detail-open"),t=d&&!c?Math.max(0,innerHeight-a.getBoundingClientRect().top):0;l.style.transform=innerWidth>760&&t?"translateY(-"+t+"px)":"",document.body.classList.contains("work-footer-visible")!==t>0&&document.body.classList.toggle("work-footer-visible",t>0)},r=()=>{s||(s=!0,requestAnimationFrame(h))};addEventListener("scroll",r,{passive:!0}),addEventListener("resize",r),addEventListener("hashchange",r),new MutationObserver(r).observe(document.body,{attributes:!0,attributeFilter:["class"]}),h()})();

;(() => {
 const projects = document.querySelectorAll(".award-project");
 for (const project of projects) {
  const video = project.querySelector("video");
  if (!video) continue;
  video.muted = true;
  project.addEventListener("mouseenter", () => {
   if (!document.hidden) video.play().catch(() => {});
  });
  project.addEventListener("mouseleave", () => video.pause());
 }
 const pausePreviews = () => {
  for (const project of projects) project.querySelector("video")?.pause();
 };
 document.addEventListener("visibilitychange", () => { if (document.hidden) pausePreviews(); });
 addEventListener("hashchange", pausePreviews);
})();
