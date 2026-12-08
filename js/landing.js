/* Landing page: nav, reveals, growth steps, starter tasks. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // nav
  const nav = document.getElementById('nav'), menu = document.getElementById('menuBtn');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  menu && menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', open);
  });
  nav.querySelectorAll('.links a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  // reveal on scroll, staggered inside a group
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const sibs = [...e.target.parentElement.children].filter(n => n.classList.contains('rv'));
    e.target.style.transitionDelay = Math.max(0, sibs.indexOf(e.target)) * 90 + 'ms';
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(n => io.observe(n));

  // growth steps: an accordion that walks itself until the visitor takes over
  const list = document.getElementById('steps');
  if (list) {
    const items = [...list.children], btns = items.map(li => li.querySelector('button'));
    let cur = 0, auto = null, userTook = false;
    const setStep = i => {
      cur = i;
      items.forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); });
      btns.forEach((b, k) => b.setAttribute('aria-expanded', k === i));
    };
    btns.forEach((b, k) => b.addEventListener('click', () => {
      userTook = true; clearInterval(auto); setStep(k);
      if (k === btns.length - 1) window.dispatchEvent(new CustomEvent('qlub:done', { detail: { el: b } }));
    }));
    setStep(0);
    new IntersectionObserver(([e]) => {
      clearInterval(auto);
      if (e.isIntersecting && !userTook && !RM) auto = setInterval(() => setStep((cur + 1) % btns.length), 4200);
    }, { threshold: .35 }).observe(list);
  }

  // starter tasks: ring + Pip celebrates
  const tasks = [...document.querySelectorAll('#try .task input')];
  const ring = document.querySelector('#ring .p'), ringTxt = document.getElementById('ringTxt');
  if (tasks.length && ring) {
    const KEY = 'qlub-starter';
    let saved = []; try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
    tasks.forEach((t, i) => { t.checked = !!saved[i]; });
    const paint = () => {
      const n = tasks.filter(t => t.checked).length;
      ring.style.strokeDashoffset = 113.1 * (1 - n / tasks.length);
      ringTxt.textContent = `${n}/${tasks.length}`;
      return n;
    };
    paint();
    tasks.forEach(t => t.addEventListener('change', () => {
      const n = paint();
      try { localStorage.setItem(KEY, JSON.stringify(tasks.map(x => x.checked))); } catch (e) {}
      if (t.checked) window.dispatchEvent(new CustomEvent('qlub:done', { detail: { el: t.closest('.task'), big: n === tasks.length } }));
    }));
  }
})();
