(() => {
  "use strict";
  const loops = new Set(), visible = new Set(), bound = new WeakSet();
  const panel = document.getElementById("project-detail");
  const covered = v => document.body.classList.contains("detail-open") && !!v.closest(".work-thumb");
  const active = v => !document.hidden && !covered(v) && v.isConnected;
  function update(v) {
    if (!active(v) || !visible.has(v)) {
      if (!v.paused) v.pause();
      return;
    }
    if (!v.hasAttribute("src") && v.dataset.src) v.src = v.dataset.src;
    if (v.paused && v.hasAttribute("src")) {
      v.play().catch(err => { if (err.name !== "AbortError") v.dataset.playback = "blocked"; });
    }
  }
  const nearby = new IntersectionObserver(entries => {
    for (const {target:v,isIntersecting} of entries) {
      if (!isIntersecting || !active(v)) continue;
      if (v.dataset.poster) v.poster = v.dataset.poster;
      if (v.matches("[data-loop-video]") && !v.hasAttribute("src") && v.dataset.src) v.src = v.dataset.src;
      nearby.unobserve(v);
    }
  }, {rootMargin:"500px 0px"});
  const viewport = new IntersectionObserver(entries => {
    for (const {target:v,isIntersecting,intersectionRect:r} of entries) {
      if (isIntersecting && r.width && r.height && loops.has(v)) visible.add(v);
      else visible.delete(v);
      update(v);
    }
  });
  function register() {
    for (const v of loops) {
      if (v.isConnected) continue;
      viewport.unobserve(v);
      nearby.unobserve(v);
      visible.delete(v);
      loops.delete(v);
      if (!v.paused) v.pause();
    }
    for (const v of document.querySelectorAll("video[data-loop-video]")) {
      if (loops.has(v)) continue;
      loops.add(v);
      nearby.observe(v);
      viewport.observe(v);
      if (bound.has(v)) continue;
      bound.add(v);
      v.autoplay = false;
      v.muted = v.defaultMuted = v.playsInline = v.loop = true;
      const rate = Number(v.dataset.playbackRate);
      v.playbackRate = v.defaultPlaybackRate = rate > 0 ? Math.min(2,Math.max(.5,rate)) : 1;
      v.addEventListener("playing", () => v.dataset.playback = "playing");
      v.addEventListener("pause", () => v.dataset.playback = "paused");
      v.addEventListener("loadeddata", () => update(v));
    }
  }
  const refresh = () => {
    for (const v of loops) {
      if (active(v) && !v.hasAttribute("src")) {
        nearby.unobserve(v);
        nearby.observe(v);
      }
      update(v);
    }
  };
  document.querySelectorAll("video[data-poster]:not([data-loop-video])").forEach(v => nearby.observe(v));
  if (panel) new MutationObserver(register).observe(panel,{childList:true});
  let wasCovered = document.body.classList.contains("detail-open");
  new MutationObserver(() => {
    const now = document.body.classList.contains("detail-open");
    if (wasCovered !== now) {
      wasCovered = now;
      refresh();
    }
  }).observe(document.body,{attributes:true,attributeFilter:["class"]});
  document.addEventListener("visibilitychange",refresh);
  document.addEventListener("pointerdown",() => visible.forEach(update),{passive:true});
  addEventListener("pageshow",refresh);
  register();
})();
