/* Pip — the TIES QLUB flying squirrel.
   She only ever sits on perches: tabs, icons, the globe and other [data-perch] spots (see SPOTS).
   She hops to the perch nearest your pointer, potters between nearby perches when you're idle,
   loves being tapped, naps when you're away and celebrates "qlub:done" events. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COARSE = matchMedia('(pointer: coarse)').matches;
  const base = (document.currentScript && document.currentScript.src.replace(/js\/squirrel\.js.*$/, '')) || '';
  const DIR = 'img';
  // f = which way the drawing faces (1 right, -1 left, 0 front); h = height relative to the base size;
  const POSE = {
    sit: { f: 1, h: 1 }, sleep: { f: -1, h: .78 },
    happy: { f: 0, h: 1.12 }, glide: { f: 0, h: 1.02 }, glideSide: { f: -1, h: .92 }
  };
  // places she likes to sit, besides anything marked [data-perch]: [selector, "fx,fy" on the element]
  const SPOTS = [
    ['.nv', '.86,0'], ['.tb', '.5,0'], ['.chip', '.5,0'],                       // tabs
    ['.tile .ic', '.5,0'], ['.steps i', '.5,0'], ['.row .ico-t', '.5,0'],      // icons
    ['.th .glyph', '.5,0'], ['.streak', '.5,0'], ['.date', '.5,0']
  ];
  const SPOT_SEL = SPOTS.map(s => s[0]).join(',');
  const LINES = {
    tap: ['Hehe, that tickles!', 'I like you too!', 'Again! Again!', 'You found me!', 'Best human ever.'],
    done: ['Yay! Well done!', 'You did it!', 'Look at you go!', 'One more step up!', 'So proud of you!'],
    hello: ['Hi, I’m Pip!', 'Psst… try a course!', 'Take me with you!'],
    wake: ['Oh! You’re back!', 'Was I asleep?']
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const now = () => performance.now();
  const src = n => base + DIR + '/' + n + '.webp';

  // ---------- DOM
  const root = document.createElement('div');
  root.id = 'sq';
  root.innerHTML = '<div class="shadow"></div><div class="body" role="button" tabindex="0" aria-label="Pip the flying squirrel. Tap to give her some love."></div><div class="bubble" aria-live="polite"></div>';
  const body = root.querySelector('.body'), bubble = root.querySelector('.bubble'), shadow = root.querySelector('.shadow');
  const imgs = {};
  for (const k in POSE) {
    const im = new Image(); im.src = src('squirrel/' + k); im.alt = ''; im.draggable = false;
    body.appendChild(im); imgs[k] = im;
  }
  document.body.appendChild(root);

  let S = 68;                                     // base size in px: small enough to sit on a tab without hiding the page
  const size = () => { S = clamp(innerWidth * .05, 54, 74); for (const k in POSE) imgs[k].style.height = (S * POSE[k].h) + 'px'; };
  size(); addEventListener('resize', size);

  // ---------- state
  let pose = 'sit', dir = 1, face = 1;            // dir: 1 = facing right; face eases toward the target so turns look like turns
  let x = innerWidth - 90, y = innerHeight - 24;  // feet position (viewport)
  let perch = { type: 'floor', fx: .9 };          // where she is resting
  let flight = null, busyUntil = 0, mood = null, moodUntil = 0;
  let px = -1, py = -1, lastMove = now(), lastActive = now(), asleep = false, lastZ = 0, lastWander = now(), lastScroll = 0, lastFollow = null;
  let rot = 0, sx = 1, sy = 1, vsx = 0, vsy = 0, hop = 0;

  function setPose(p) {
    if (pose === p) return;
    imgs[pose].classList.remove('on'); pose = p; imgs[p].classList.add('on');
  }
  imgs.sit.classList.add('on');

  function say(text, ms = 2200) {
    bubble.textContent = text; bubble.classList.add('show');
    clearTimeout(say.t); say.t = setTimeout(() => bubble.classList.remove('show'), ms);
  }

  // ---------- perches
  const visible = r => r.bottom > 70 && r.top < innerHeight - 10 && r.right > 10 && r.left < innerWidth - 10 && r.width + r.height > 0;
  function spotOf(el) { if (el.dataset.perch) return el.dataset.perch; const s = SPOTS.find(s => el.matches(s[0])); return s ? s[1] : '0.5,0'; }
  // keep her below a sticky header, with room for her head
  function topLimit() { const h = document.querySelector('.nav'); return Math.max(64, (h ? h.getBoundingClientRect().bottom : 0) + S * .55); }
  function perchPoint(el) {
    const r = el.getBoundingClientRect();
    const [fx, fy] = spotOf(el).split(',').map(Number);
    return { x: r.left + r.width * (isNaN(fx) ? .5 : fx), y: r.top + r.height * (isNaN(fy) ? 0 : fy), r };
  }
  function anchor(p) {
    if (!p) return null;
    if (p.type === 'el') { if (!p.el.isConnected) return null; const q = perchPoint(p.el); return { x: q.x, y: q.y, ok: visible(q.r) && q.y > 60 && q.y < innerHeight - 4 }; }
    if (p.type === 'page') { const ax = p.x - scrollX, ay = p.y - scrollY; return { x: ax, y: ay, ok: ay > 60 && ay < innerHeight - 4 }; }
    return { x: innerWidth * p.fx, y: innerHeight - 6, ok: true };      // floor: the bottom edge of the window
  }
  function perches(filter) {
    const top = topLimit();
    return [...document.querySelectorAll('[data-perch],' + SPOT_SEL)].filter(el => {
      if (el.closest('[hidden],#sq,.modal-bg') || (filter && !filter(el))) return false;
      if (el.closest('.side') && getComputedStyle(el.closest('.side')).transform !== 'none') return false;   // closed phone drawer
      const q = perchPoint(el); return visible(q.r) && q.y > top && q.y < innerHeight - 8;
    });
  }
  function nearestPerch(tx, ty, maxD, filter) {
    let best = null, bd = maxD;
    for (const el of perches(filter)) { const q = perchPoint(el); const d = Math.hypot(q.x - tx, q.y - ty); if (d < bd) { bd = d; best = el; } }
    return best;
  }

  // ---------- movement: crouch, then a ballistic hop (short) or a leap that opens into a glide (long)
  function ctrl(f) {
    const dx = f.x1 - f.x0, top = Math.min(f.y0, f.y1);
    if (f.kind === 'hop') return [[f.x0 + dx / 3, top - f.lift * 1.33], [f.x0 + dx * 2 / 3, top - f.lift * 1.33]];
    const up = f.y0 - f.y1 > 160;                                 // big leap upward: higher second control point
    return [[f.x0 + dx * .12, top - f.lift * 1.5], [f.x0 + dx * (up ? .72 : .62), f.y1 - f.lift * (up ? .7 : .38)]];
  }
  function bez(f, s) {
    const [[ax, ay], [bx, by]] = ctrl(f), u = 1 - s;
    return {
      x: u * u * u * f.x0 + 3 * u * u * s * ax + 3 * u * s * s * bx + s * s * s * f.x1,
      y: u * u * u * f.y0 + 3 * u * u * s * ay + 3 * u * s * s * by + s * s * s * f.y1,
      vx: 3 * u * u * (ax - f.x0) + 6 * u * s * (bx - ax) + 3 * s * s * (f.x1 - bx),
      vy: 3 * u * u * (ay - f.y0) + 6 * u * s * (by - ay) + 3 * s * s * (f.y1 - by)
    };
  }
  function flyTo(target, onLand, opt = {}) {
    const a = anchor(target); if (!a) return;
    const dist = Math.hypot(a.x - x, a.y - y);
    perch = target;
    if (dist < 14 && !opt.air) { onLand && onLand(); return; }
    wake();
    if (RM) { x = a.x; y = a.y; onLand && onLand(); return; }
    const kind = opt.kind || (dist < 190 ? 'hop' : 'glide');
    const rise = Math.max(0, y - a.y);
    const lift = kind === 'hop' ? clamp(dist * .32 + 22, 28, 110) + rise * .25 : clamp(dist * .14 + 30, 40, 150) + rise * .35;
    const antic = opt.antic != null ? opt.antic : kind === 'hop' ? 120 : 190;
    const dur = opt.dur || (kind === 'hop' ? clamp(320 + dist * 1.1, 360, 640) : clamp(520 + dist * .72, 760, 1850));
    const t = now();
    flight = { x0: x, y0: y, x1: a.x, y1: a.y, lift, kind, tS: t, t0: t + antic, dur, onLand, air: !!opt.air, side: Math.abs(a.x - x) > 80, launched: false };
    dir = a.x >= x ? 1 : -1;
  }
  function land() {
    const f = flight; flight = null;
    if (f.air) { f.onLand && f.onLand(); return; }          // mid-air waypoint (a catch): keep moving
    shadow.style.opacity = 1;
    setPose('sit');
    const hard = f.kind === 'glide' ? 1 : .6;
    sx = 1 + .2 * hard; sy = 1 - .22 * hard; vsx = 0; vsy = 0; rot = 0;
    dust(x, y, f.kind === 'glide' ? 5 : 3);
    if (perch.type === 'el') bump(perch.el);
    f.onLand && f.onLand();
  }

  // ---------- little effects
  function dust(cx, cy, n) {
    if (RM) return;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'); d.className = 'sq-dust';
      const s = (i % 2 ? 1 : -1);
      d.style.cssText = `left:${cx + s * (6 + i * 4)}px;top:${cy - 4}px;--dx:${s * (16 + Math.random() * 22)}px;--sz:${8 + Math.random() * 8}px;animation-delay:${i * 18}ms`;
      document.body.appendChild(d); setTimeout(() => d.remove(), 800);
    }
  }
  function bump(el) {
    if (!el || RM || !el.matches('.card,.panel,.cc,.sc,.note,.cert,.room,.frame,.stage')) return;
    el.classList.remove('pip-bump'); void el.offsetWidth; el.classList.add('pip-bump');
    setTimeout(() => el.classList.remove('pip-bump'), 500);
  }
  function burstHearts(cx, cy, n) {
    for (let i = 0; i < n; i++) {
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      h.setAttribute('viewBox', '0 0 24 24'); h.setAttribute('class', 'sq-heart');
      h.innerHTML = '<path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.2 0 3.6 1.2 5.3 3 1.7-1.8 3.1-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill="' + pick(['#ff5a6e', '#ff7a59', '#f26a1b', '#ff8fa3']) + '"/>';
      const ang = -Math.PI / 2 + (Math.random() - .5) * 2.2, d = 50 + Math.random() * 60;
      h.style.cssText = `left:${cx}px;top:${cy}px;--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d - 30}px;--r:${(Math.random() - .5) * 60}deg;animation-delay:${i * 40}ms`;
      document.body.appendChild(h); setTimeout(() => h.remove(), 1600);
    }
  }
  function confetti(cx, cy) {
    const parts = ['leaf1', 'leaf3', 'leaf4', 'sprig1', 'leaf7'];
    for (let i = 0; i < 14; i++) {
      const im = new Image(); im.src = src('sprites/' + pick(parts)); im.className = 'sq-bit'; im.alt = '';
      const ang = -Math.PI / 2 + (Math.random() - .5) * 2.8, d = 70 + Math.random() * 110;
      im.style.cssText = `width:${18 + Math.random() * 16}px;left:${cx}px;top:${cy}px;--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d + 40}px;--r:${(Math.random() - .5) * 540}deg;animation-delay:${i * 25}ms`;
      document.body.appendChild(im); setTimeout(() => im.remove(), 1900);
    }
    burstHearts(cx, cy, 4);
  }
  // ---------- behaviours
  function love(e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    lastActive = now(); wake();
    let n = 1; try { n = +(localStorage.getItem('pip-love') || 0) + 1; localStorage.setItem('pip-love', n); } catch (e) {}
    mood = 'happy'; moodUntil = now() + 1500;
    busyUntil = now() + 1700; hop = 1;
    burstHearts(x, y - S * .7, 7);
    say(n % 10 === 0 ? n + ' pats! I’m keeping count.' : pick(LINES.tap));
  }
  body.addEventListener('click', love);
  body.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') love(e); });

  function celebrate(el) {
    const go = () => { mood = 'happy'; moodUntil = now() + 2200; busyUntil = now() + 2400; hop = 1; confetti(x, y - S * .6); say(pick(LINES.done), 2400); };
    lastActive = now();
    if (el && el.isConnected) {
      const target = el.closest('[data-perch]') || el;
      const r = target.getBoundingClientRect();
      if (visible(r)) {
        const p = target.dataset.perch ? { type: 'el', el: target } : { type: 'page', x: r.left + r.width * .5 + scrollX, y: r.top + scrollY };
        busyUntil = now() + 4000; flyTo(p, go); return;
      }
    }
    go();
  }
  addEventListener('qlub:done', e => celebrate(e.detail && e.detail.el));

  // hop over to an element (a button, say) and be happy there
  function visit(el) {
    if (!el || !el.isConnected) return love();
    lastActive = now(); busyUntil = now() + 4000;
    flyTo({ type: 'el', el }, () => love());
  }

  function wake() {
    if (!asleep) return; asleep = false;
    if (mood === 'sleep') { mood = null; say(pick(LINES.wake), 1600); }
  }

  // pointer following
  function onPoint(cx, cy) {
    px = cx; py = cy; lastMove = now(); lastActive = now();
    if (asleep && Math.hypot(cx - x, cy - y) < 260) wake();
  }
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') onPoint(e.clientX, e.clientY); }, { passive: true });
  addEventListener('pointerdown', e => {
    if (e.target.closest && e.target.closest('#sq')) return;
    onPoint(e.clientX, e.clientY);
    if (e.pointerType !== 'mouse') touchGoal = { x: e.clientX, y: e.clientY, t: now() };
  }, { passive: true });
  let touchGoal = null;
  addEventListener('scroll', () => { lastActive = lastScroll = now(); if (asleep) wake(); }, { passive: true });

  // only ever go to a perch near the pointer; if nothing is close, stay put
  const onPerch = el => perch.type === 'el' && perch.el === el;
  function followPointer(cx, cy) {
    const el = nearestPerch(cx, cy + S * .3, 170);
    if (el && !onPerch(el)) { flyTo({ type: 'el', el }); return true; }
    return false;
  }

  function relocate() {
    const el = nearestPerch(x, clamp(y, 100, innerHeight - 40), 9999);
    if (el) flyTo({ type: 'el', el });
    else flyTo({ type: 'floor', fx: clamp(x / innerWidth, .08, .92) });
  }
  // when idle, potter to one of the closest perches (favourites first), never across the page
  function potter() {
    const list = perches(el => !onPerch(el)).map(el => { const q = perchPoint(el); return { el, d: Math.hypot(q.x - x, q.y - y) }; })
      .filter(o => o.d > 40).sort((a, b) => a.d - b.d);
    if (!list.length) return;
    const fav = list.find(o => o.el.dataset.perchName === 'earth' && o.d < 700);
    flyTo({ type: 'el', el: (fav && Math.random() < .5 ? fav : pick(list.slice(0, 3))).el });
  }

  // ---------- main loop
  let offSince = 0;
  function tick() {
    const t = now();
    if (flight) {
      const f = flight;
      const a = anchor(perch); if (a) { f.x1 = a.x; f.y1 = a.y; }   // follow a moving target (scroll)
      if (t < f.t0) {
        // anticipation: crouch and lean into the jump
        const c = clamp((t - f.tS) / (f.t0 - f.tS), 0, 1), e = c * c;
        setPose(pose === 'glide' || pose === 'glideSide' ? pose : 'sit');
        sx = 1 + .14 * e; sy = 1 - .2 * e; rot = dir * 7 * e; vsx = vsy = 0;
      } else {
        if (!f.launched) { f.launched = true; shadow.style.opacity = 0; if (f.kind === 'glide' && !f.air) dust(x, y, 2); }
        const k = Math.min(1, (t - f.t0) / f.dur);
        const s = f.kind === 'hop' ? k : .6 * (1 - Math.pow(1 - k, 1.8)) + .4 * k;   // gliders launch fast and flare slow
        const p = bez(f, s); x = p.x; y = p.y;
        const pitch = Math.atan2(p.vy, Math.abs(p.vx) + 1e-3) * 57.3;           // + = nose down
        if (f.kind === 'hop') {
          setPose('sit');
          const upish = k < .45;
          sx = upish ? .9 : 1.02; sy = upish ? 1.13 : .96;                        // stretch going up, tuck coming down
          rot = clamp(pitch * .35, -24, 24) * dir;
        } else if (k < .14 && !f.air) {
          setPose('sit'); sx = .88; sy = 1.16; rot = clamp(pitch * .4, -30, 10) * dir; // springing off
        } else if (k < .88 || f.air) {
          setPose(f.side ? 'glideSide' : 'glide');
          const billow = Math.sin(t / 85) * .025;
          if (f.side) { rot = (clamp(pitch * .55, -22, 28) + Math.sin(t / 260) * 3) * dir; sx = 1 + billow; sy = 1 - billow; }
          else { rot = clamp(p.vx * .012, -14, 14) + Math.sin(t / 300) * 4; sx = 1 + billow * 1.4; sy = 1 - billow; }
        } else {
          setPose('sit'); const fl = (k - .88) / .12;                              // flare: nose up, legs out
          rot = -14 * dir * (1 - fl); sx = .95; sy = 1.06;
        }
        if (k >= 1) land();
      }
    } else {
      const a = anchor(perch);
      if (!a || !a.ok) {
        if (!offSince) offSince = t;
        if (a) { x = a.x; y = clamp(a.y, 20, innerHeight + 200); }
        if (t - offSince > 160 && t - lastScroll > 280) { offSince = 0; relocate(); }   // wait for scrolling to settle
      } else { offSince = 0; x = a.x; y = a.y; }

      // mood / pose
      if (mood && t > moodUntil && mood !== 'sleep') mood = null;
      const p = mood === 'happy' ? 'happy' : mood === 'sleep' ? 'sleep' : 'sit';
      setPose(p);
      // springy settle (a damped spring gives the little jelly wobble after landing)
      vsx = (vsx + (1 - sx) * .2) * .74; vsy = (vsy + (1 - sy) * .2) * .74; sx += vsx; sy += vsy;
      rot *= .82;
      if (p === 'sit') { const b = Math.sin(t / 520) * .012; sy *= 1 + b; }                    // breathing
      if (p === 'sleep') { sy = 1 + Math.sin(t / 900) * .025; if (t - lastZ > 1300) { lastZ = t; zee(); } }
      if (px >= 0 && (p === 'sit') && t > busyUntil - 500) dir = px >= x ? 1 : -1;               // look at the pointer

      // decisions
      if (t > busyUntil && !flight) {
        const idle = t - lastActive;
        const rest = t - lastMove, moved = !lastFollow || Math.hypot(px - lastFollow.x, py - lastFollow.y) > 60;
        if (touchGoal && t - touchGoal.t > 180) { followPointer(touchGoal.x, touchGoal.y); touchGoal = null; busyUntil = t + 1200; }
        else if (!COARSE && px >= 0 && rest > 550 && rest < 6000 && moved && Math.hypot(px - x, py - (y - S * .5)) > 120) {
          lastFollow = { x: px, y: py }; if (followPointer(px, py)) busyUntil = t + 1400;
        }
        else if (idle > 32000 && !asleep) { asleep = true; mood = 'sleep'; }
        else if (idle > 6000 && idle < 30000 && t - lastWander > 14000) { lastWander = t; potter(); busyUntil = t + 2500; }
      }
    }
    // hop arc for happy moments
    let hy = 0;
    if (hop > 0) { hop = Math.max(0, hop - .028); hy = -Math.sin((1 - hop) * Math.PI * 2) * 16 * (hop > .5 ? 1 : hop * 2); if (hy > 0) hy = 0; }

    const P = POSE[pose], want = P.f === 0 ? 1 : dir * P.f;
    face += (want - face) * (RM ? 1 : .3); if (Math.abs(want - face) < .02) face = want;
    const fs = Math.abs(face) < .25 ? .25 * Math.sign(face || 1) : face;              // turning: squeeze through, never vanish
    root.style.transform = `translate3d(${x}px,${y}px,0)`;
    body.style.transform = `translateY(${hy}px) rotate(${rot}deg) scale(${sx * fs},${sy})`;
    shadow.style.transform = `translateY(-2px) scale(${pose === 'sleep' ? 1.2 : .9})`;
    if (bubble.classList.contains('show')) {   // keep the speech bubble above her head and inside the window
      const half = bubble.offsetWidth / 2, over = y - S * 1.05 - bubble.offsetHeight < 70;
      let bx = 0; if (x - half < 10) bx = 10 - (x - half); else if (x + half > innerWidth - 10) bx = innerWidth - 10 - (x + half);
      bubble.style.setProperty('--bx', bx + 'px');
      bubble.style.setProperty('--by', (over ? bubble.offsetHeight + 14 : -S * 1.05) + 'px');
    }
    requestAnimationFrame(tick);
  }
  function zee() {
    const z = document.createElement('span'); z.className = 'sq-z'; z.textContent = 'z';
    z.style.cssText = `left:${x + S * .25 * dir}px;top:${y - S * .75}px;font-size:${14 + Math.random() * 8}px`;
    document.body.appendChild(z); setTimeout(() => z.remove(), 2500);
  }

  // first appearance: glide in from the top corner
  function intro() {
    x = innerWidth + 60; y = 90;
    const earth = document.querySelector('[data-perch-name="earth"]');
    const el = earth && perches(e => e === earth).length ? earth : nearestPerch(innerWidth * .7, innerHeight * .6, 9999);
    const target = el && visible(el.getBoundingClientRect()) ? { type: 'el', el } : { type: 'floor', fx: .85 };
    flight = null; busyUntil = now() + 3500;
    setTimeout(() => flyTo(target, () => { mood = 'happy'; moodUntil = now() + 1200; hop = 1; say(pick(LINES.hello), 2600); }, { kind: 'glide', antic: 0 }), 900);
  }
  if (document.readyState === 'complete') intro(); else addEventListener('load', intro);
  requestAnimationFrame(tick);

  window.Pip = { celebrate, love, say, flyTo, visit };
})();
