(() => {
  "use strict";
  const loops = new Set();
  const bound = new WeakSet();
  let frame = 0;
  const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
  function sync() {
    frame = 0;
    const covered = document.body.classList.contains("detail-open");
    const running = !document.hidden;
    const states = [];
    for (const v of loops) {
      if (!v.isConnected) {
        observer.unobserve(v);
        loops.delete(v);
        if (!v.paused) v.pause();
        continue;
      }
      const r = v.getBoundingClientRect();
      const active = running && r.width > 0 && r.height > 0 && !(covered && v.closest(".work-thumb"));
      states.push([v, active && r.bottom > -500 && r.top < innerHeight + 500,
        active && r.bottom > 0 && r.top < innerHeight]);
    }
    for (const [v, near, visible] of states) {
      if (near && !v.hasAttribute("src") && v.dataset.src) v.src = v.dataset.src;
      if (visible && v.paused && v.hasAttribute("src")) {
        v.play().catch(err => { if (err.name !== "AbortError") v.dataset.playback = "blocked"; });
      } else if (!visible && !v.paused) v.pause();
    }
  }
  const observer = new IntersectionObserver(schedule, {rootMargin:"500px 0px"});
  function register() {
    for (const v of document.querySelectorAll("video[data-loop-video]")) {
      if (loops.has(v)) continue;
      loops.add(v);
      observer.observe(v);
      if (bound.has(v)) continue;
      bound.add(v);
      v.autoplay = false;
      v.muted = v.defaultMuted = v.playsInline = v.loop = true;
      const rate = Number(v.dataset.playbackRate);
      v.playbackRate = v.defaultPlaybackRate = rate > 0 ? Math.min(2,Math.max(.5,rate)) : 1;
      v.addEventListener("playing", () => v.dataset.playback = "playing");
      v.addEventListener("pause", () => v.dataset.playback = "paused");
      v.addEventListener("loadeddata", schedule);
    }
    schedule();
  }
  const posters = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) if (isIntersecting) {
      target.poster = target.dataset.poster;
      posters.unobserve(target);
    }
  }, {rootMargin:"500px 0px"});
  document.querySelectorAll("video[data-poster]").forEach(v => posters.observe(v));
  const panel = document.getElementById("project-detail");
  if (panel) new MutationObserver(register).observe(panel,{childList:true});
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:["class"]});
  document.addEventListener("scroll",schedule,{passive:true,capture:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden) {
    for (const v of loops) if (!v.paused) v.pause();
  } else schedule();});
  document.addEventListener("pointerdown",schedule,{passive:true});
  addEventListener("resize",schedule);
  addEventListener("hashchange",register);
  addEventListener("pageshow",schedule);
  register();
})();
