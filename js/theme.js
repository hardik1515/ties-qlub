/* Day / night switch. Remembers the visitor's choice; without one it follows the host's
   data-theme (if any) and then the system setting. Load it in <head> so the page never flashes. */
(() => {
  const root = document.documentElement, KEY = 'qlub-theme';
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  const sys = matchMedia('(prefers-color-scheme: dark)');
  const night = () => saved ? saved === 'night' : root.dataset.theme ? root.dataset.theme === 'dark' : sys.matches;
  function apply() {
    const n = night();
    root.toggleAttribute('data-night', n);
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = n ? '#0e0f13' : '#fcfcfb';
    document.querySelectorAll('[data-theme-toggle]').forEach(b => {
      b.setAttribute('aria-pressed', n); b.setAttribute('aria-label', n ? 'Switch to day mode' : 'Switch to night mode'); b.title = n ? 'Day mode' : 'Night mode';
    });
  }
  apply();
  sys.addEventListener('change', apply);
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('DOMContentLoaded', apply);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-theme-toggle]'); if (!b) return;
    saved = root.hasAttribute('data-night') ? 'day' : 'night';
    try { localStorage.setItem(KEY, saved); } catch (err) {}
    root.classList.add('theme-anim'); apply();
    clearTimeout(apply.t); apply.t = setTimeout(() => root.classList.remove('theme-anim'), 600);
    if (window.Pip) window.Pip.say(saved === 'night' ? 'Lights down. Cosy!' : 'Morning! Lights on.', 1800);
  });
})();
