/* Looping art: each video.loop plays only while it is on screen.
   Reduced motion keeps the poster (first frame). Videos added later (the app) are picked up too. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new WeakSet();
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !RM.matches && !document.hidden) {
      if (v.preload === 'none') v.preload = 'auto';
      const p = v.play(); if (p && p.catch) p.catch(() => {});
    } else v.pause();
  }), { rootMargin: '120px 0px', threshold: 0.01 });

  function watch(root) {
    (root.matches && root.matches('video.loop') ? [root] : [...(root.querySelectorAll ? root.querySelectorAll('video.loop') : [])])
      .forEach(v => {
        if (seen.has(v)) return;
        seen.add(v); v.muted = true; v.playsInline = true;
        io.observe(v);
      });
  }

  watch(document);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && watch(n))))
    .observe(document.documentElement, { childList: true, subtree: true });

  // pause everything when the tab is hidden; resume visible ones when it comes back
  document.addEventListener('visibilitychange', () => {
    document.querySelectorAll('video.loop').forEach(v => {
      if (document.hidden) v.pause();
      else { io.unobserve(v); io.observe(v); }
    });
  });
  RM.addEventListener && RM.addEventListener('change', () => document.querySelectorAll('video.loop').forEach(v => {
    if (RM.matches) { v.pause(); v.currentTime = 0; } else { io.unobserve(v); io.observe(v); }
  }));

  window.QLUB_LOOPS = { watch };
})();
