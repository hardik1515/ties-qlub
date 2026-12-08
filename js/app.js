/* TIES QLUB app: hash router, sample data, views. Progress is kept in localStorage. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const IMG = 'img';
  // looping art (rendered with HyperFrames) and the colour each page wears
  const ART = {
    banner: { k: 'hero',   c: 'var(--tang)',    t: 'var(--dark)',   e: 'var(--white)', y: '45%' },
    course: { k: 'course', c: 'var(--cobalt)',  t: 'var(--light)', e: 'var(--gold)',  y: '40%' },
    web:    { k: 'web',    c: 'var(--magenta)', t: 'var(--light)', e: 'var(--gold)',  y: '55%' },
    event:  { k: 'event',  c: 'var(--mustard)', t: 'var(--dark)',   e: 'var(--violet)', y: '42%' },
    fun:    { k: 'fun',    c: 'var(--emerald)', t: 'var(--dark)',   e: 'var(--white)', y: '55%' },
    growth: { k: 'grow',   c: 'var(--teal)',    t: 'var(--dark)',   e: 'var(--violet)', y: '55%' },
    cert:   { k: 'cert',   c: '#c42a29',        t: 'var(--light)', e: 'var(--gold)',  y: '42%' },
    door:   { k: 'notes',  c: 'var(--violet)',  t: 'var(--light)', e: 'var(--gold)',  y: '58%' }
  };
  const art = k => ART[k] || ART.banner;
  const NAV_ART = { courses: 'course', paths: 'growth', plans: 'door', wishlist: 'fun', assignments: 'course', tests: 'web', notes: 'door', certificates: 'cert', webinars: 'web', events: 'event', fun: 'fun' };
  const loop = (k, label, eager) => { const a = art(k); return `<video class="loop" muted loop playsinline preload="${eager ? 'auto' : 'none'}" poster="art/${a.k}.webp"${label ? ` aria-label="${label}"` : ' aria-hidden="true"'}><source src="art/${a.k}.mp4" type="video/mp4"></video>`; };
  let pageArt = ART.banner;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const done = el => window.dispatchEvent(new CustomEvent('qlub:done', { detail: { el } }));

  // ---------- icons (stroke, 24px)
  const I = {
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
    book: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',
    path: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
    plan: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M8 14h3"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    task: '<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5h6M9 11l2 2 4-4M9 17h6"/>',
    test: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 15h9"/>',
    note: '<path d="M6 3h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M8 13h8M8 17h5"/>',
    cert: '<circle cx="12" cy="9" r="5"/><path d="M9 13.5L8 21l4-2 4 2-1-7.5"/>',
    live: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3"/>',
    event: '<path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11z"/><circle cx="12" cy="10" r="2.3"/>',
    fun: '<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M7.5 11v4M5.5 13h4"/><circle cx="15.5" cy="12" r=".6"/><circle cx="17.5" cy="14" r=".6"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.2 6.5l2.2 1.6M17.6 15.9l2.2 1.6M4.2 17.5l2.2-1.6M17.6 8.1l2.2-1.6"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.5-.9-1.4-1.3-2.5-1.3-1.5 0-2.5.8-2.5 1.9 0 2.6 5 1.3 5 4 0 1.1-1 1.9-2.5 1.9-1.1 0-2.1-.5-2.6-1.4M12 6.5v1.7M12 15.8v1.7"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M9 9v11"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19a6 6 0 0 1 12 0M16 4.5a3 3 0 0 1 0 6M21 19a5 5 0 0 0-4-4.9"/>'
  };
  const ico = (n, c = '') => `<svg viewBox="0 0 24 24" class="${c}">${I[n] || ''}</svg>`;

  // ---------- sample data
  const COURSES = [
    { id: 'design', t: 'Design Basics', by: 'Meera Rao', cat: 'Design', lv: 'Beginner', c: '#f2602b', g: 'pen', hrs: '6h', les: ['Shapes and forms', 'Composition', 'Typography', 'Colour, light and depth', 'Layout in practice', 'Icons that read', 'Design critique', 'Polish and present', 'Final project'] },
    { id: 'data', t: 'Data with Spreadsheets', by: 'Arjun Mehta', cat: 'Data', lv: 'Beginner', c: '#2755bd', g: 'chart', hrs: '5h', les: ['Clean tables', 'Formulas you will use', 'Lookups', 'Pivot tables', 'Charts that explain', 'Mini case study'] },
    { id: 'python', t: 'Python from Zero', by: 'Kavya Iyer', cat: 'Tech', lv: 'Beginner', c: '#14a866', g: 'code', hrs: '9h', les: ['Setup and first program', 'Variables and types', 'Decisions', 'Loops', 'Functions', 'Lists and dicts', 'Files', 'A tiny game', 'Project'] },
    { id: 'pitch', t: 'Pitch Like a Founder', by: 'Rohan Das', cat: 'Business', lv: 'Intermediate', c: '#6c2db0', g: 'bulb', hrs: '4h', les: ['The problem slide', 'Your story', 'Numbers that matter', 'Handling questions', 'Live pitch'] },
    { id: 'web', t: 'Build Your First Website', by: 'Neha Kapoor', cat: 'Tech', lv: 'Beginner', c: '#c8155c', g: 'layout', hrs: '7h', les: ['How the web works', 'HTML structure', 'CSS basics', 'Layouts', 'Make it responsive', 'Publish it'] },
    { id: 'ux', t: 'UX Research Lite', by: 'Sana Qureshi', cat: 'Design', lv: 'Intermediate', c: '#e9b21a', g: 'users', hrs: '5h', les: ['Asking good questions', 'Interviews', 'Synthesis', 'Personas without clichés', 'Testing prototypes'] },
    { id: 'money', t: 'Money Basics for Students', by: 'Vikram Shah', cat: 'Business', lv: 'Beginner', c: '#1fbfa8', g: 'coin', hrs: '3h', les: ['Budgets that stick', 'Saving', 'Credit, simply', 'Your first goals'] },
    { id: 'speak', t: 'Public Speaking Warm-ups', by: 'Tara Menon', cat: 'Skills', lv: 'All levels', c: '#d63231', g: 'mic', hrs: '3h', les: ['Breath and voice', 'Openers', 'Stories', 'Slides that help', 'Q&A calm'] }
  ];
  const WEBINARS = [
    { id: 'w1', t: 'Build your first portfolio', host: 'Meera Rao', when: 'Thu', d: 11, mo: 'Dec', time: '7:00 PM', dur: '60 min', tag: 'Design', img: 'web', p: '72%', seats: 128, past: false,
      about: 'A friendly walk through what goes into a first portfolio: picking three projects, writing short case studies and laying it out so people read it.', agenda: [['7:00', 'Welcome and what makes a portfolio work'], ['7:15', 'Live teardown of two student portfolios'], ['7:40', 'Your turn: outline your first case study'], ['7:50', 'Questions']] },
    { id: 'w2', t: 'Spreadsheet tricks in 30 minutes', host: 'Arjun Mehta', when: 'Sat', d: 13, mo: 'Dec', time: '11:00 AM', dur: '30 min', tag: 'Data', img: 'course', p: '60%', seats: 86, past: false,
      about: 'Ten small tricks that save hours: filters, lookups, quick charts and tidy tables.', agenda: [['11:00', 'Clean data in two minutes'], ['11:10', 'Lookups without tears'], ['11:20', 'Charts that explain'], ['11:25', 'Questions']] },
    { id: 'w3', t: 'Ask me anything: first internships', host: 'Rohan Das', when: 'Tue', d: 16, mo: 'Dec', time: '6:30 PM', dur: '45 min', tag: 'Careers', img: 'event', p: '55%', seats: 204, past: false,
      about: 'Bring your questions about finding, applying for and surviving a first internship.', agenda: [['6:30', 'How people actually got their first internship'], ['6:45', 'Your CV in one page'], ['7:00', 'Open questions']] },
    { id: 'w4', t: 'Python for curious beginners', host: 'Kavya Iyer', when: 'Fri', d: 19, mo: 'Dec', time: '5:00 PM', dur: '60 min', tag: 'Tech', img: 'fun', p: '45%', seats: 150, past: false,
      about: 'Write your first few lines of Python together and build a tiny game by the end.', agenda: [['5:00', 'Setup in five minutes'], ['5:10', 'Variables, loops and choices'], ['5:40', 'A guessing game'], ['5:55', 'Questions']] },
    { id: 'w5', t: 'Colour for non-designers', host: 'Meera Rao', when: 'Mon', d: 1, mo: 'Dec', time: '7:00 PM', dur: '45 min', tag: 'Design', img: 'door', p: '40%', seats: 0, past: true, about: 'Recording available.', agenda: [] },
    { id: 'w6', t: 'Study habits that stick', host: 'Tara Menon', when: 'Thu', d: 27, mo: 'Nov', time: '6:00 PM', dur: '40 min', tag: 'Skills', img: 'growth', p: '60%', seats: 0, past: true, about: 'Recording available.', agenda: [] }
  ];
  const EVENTS = [
    { id: 'e1', t: 'Sunset meetup', place: 'Goa', when: 'Sat, 14 Dec · 6 PM', img: 'event', p: '50%', going: 42, tag: 'In person' },
    { id: 'e2', t: 'Quiz night online', place: 'Online', when: 'Wed, 18 Dec · 8 PM', img: 'fun', p: '45%', going: 310, tag: 'Online' },
    { id: 'e3', t: 'Portfolio review circle', place: 'Online', when: 'Sun, 22 Dec · 11 AM', img: 'web', p: '65%', going: 18, tag: 'Small group' },
    { id: 'e4', t: 'Hack afternoon by the sea', place: 'Mumbai', when: 'Sat, 28 Dec · 2 PM', img: 'banner', p: '60%', going: 64, tag: 'In person' }
  ];
  const PATHS = [
    { id: 'p1', t: 'Product Designer', c: '#f2602b', g: 'pen', weeks: 10, courses: ['design', 'ux', 'web'], about: 'From shapes to shipped screens.' },
    { id: 'p2', t: 'Data Analyst', c: '#2755bd', g: 'chart', weeks: 8, courses: ['data', 'python', 'speak'], about: 'Tables, code and telling the story.' },
    { id: 'p3', t: 'Young Founder', c: '#6c2db0', g: 'bulb', weeks: 6, courses: ['pitch', 'money', 'speak'], about: 'Ideas, money and a pitch people remember.' }
  ];
  const ASSIGN = [
    { id: 'a1', t: 'Make a three-colour poster', course: 'design', due: 'Due Fri, 13 Dec' },
    { id: 'a2', t: 'Clean the sales sheet', course: 'data', due: 'Due Mon, 16 Dec' },
    { id: 'a3', t: 'Write a number-guessing game', course: 'python', due: 'Due Thu, 19 Dec' },
    { id: 'a4', t: 'Record a 60-second pitch', course: 'pitch', due: 'Submitted 2 Dec', pre: 'graded', grade: 'A' }
  ];
  const QUIZ = {
    fun: { t: 'Daily quiz', qs: [
      ['Which colour do you get by mixing blue and yellow?', ['Green', 'Purple', 'Orange', 'Brown'], 0],
      ['How many minutes are in 2.5 hours?', ['120', '150', '180', '250'], 1],
      ['Which of these is a programming language?', ['Python', 'Pelican', 'Papaya', 'Parrot'], 0],
      ['What do flying squirrels actually do?', ['Fly like birds', 'Glide between trees', 'Swim', 'Hover'], 1],
      ['Which shape has three sides?', ['Square', 'Circle', 'Triangle', 'Hexagon'], 2]] },
    t1: { t: 'Design Basics · Check 1', qs: [
      ['Which colours sit opposite each other on the colour wheel?', ['Analogous', 'Complementary', 'Monochrome', 'Warm'], 1],
      ['What does “hierarchy” help a reader do?', ['Print faster', 'Know what to read first', 'Pick fonts', 'Save colour'], 1],
      ['A good line length for body text is about…', ['20 characters', '45–75 characters', '150 characters', 'As long as possible'], 1]] },
    t2: { t: 'Spreadsheets · Check 1', qs: [
      ['Which function adds a range of cells?', ['SUM', 'ADD', 'PLUS', 'TOTAL()'], 0],
      ['A pivot table is best for…', ['Drawing', 'Summarising data', 'Spell check', 'Email'], 1],
      ['What does a lookup do?', ['Finds a value in another table', 'Deletes rows', 'Adds colour', 'Locks a sheet'], 0]] },
    t3: { t: 'Python · Check 1', qs: [
      ['What does print("hi") do?', ['Saves a file', 'Shows hi on screen', 'Deletes hi', 'Nothing'], 1],
      ['Which keyword starts a loop?', ['for', 'loop', 'repeat', 'each'], 0],
      ['What is the type of 3.5?', ['int', 'str', 'float', 'bool'], 2]] }
  };
  const TESTS = [{ id: 't1', course: 'design', q: 3, min: 5 }, { id: 't2', course: 'data', q: 3, min: 5 }, { id: 't3', course: 'python', q: 3, min: 5 }];
  const NOTE_COLORS = ['#ffe07a', '#a9c4ff', '#9fe3bf', '#ffb59a', '#d4b8ff'];
  const course = id => COURSES.find(c => c.id === id);

  // ---------- state
  const KEY = 'qlub-app';
  const S = Object.assign({
    wish: ['ux'], reg: ['w2'], les: { design: [0, 1, 2], data: [0], python: [] }, plan: {}, assign: {}, tests: {}, funBest: 0,
    notes: [{ id: 1, t: 'Colour, light and depth', body: 'Warm light from the left, cool shadows on the right.\nKeep one accent colour.', c: '#ffe07a', course: 'design', at: Date.now() - 864e5 * 2 },
            { id: 2, t: 'Pivot table steps', body: 'Select data → Insert → Pivot\nRows: region, Values: sum of sales', c: '#a9c4ff', course: 'data', at: Date.now() - 864e5 * 5 }],
    profile: { name: 'Anaya Sharma', email: 'anaya@example.com', phone: '', city: 'Pune', college: '', bio: '', interests: ['Design', 'Tech'], notif: { webinars: true, streak: true, news: false } },
    streak: 11
  }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const prog = id => { const c = course(id); return c ? Math.round(((S.les[id] || []).length / c.les.length) * 100) : 0; };
  const initials = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'Q';

  // ---------- toast
  const toastEl = $('#appToast'); let tT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(tT); tT = setTimeout(() => toastEl.classList.remove('show'), 2600); }

  // ---------- nav
  const NAV = [
    ['home', 'Home', 'home'], ['courses', 'Courses', 'book'], ['paths', 'Learning Paths', 'path'], ['plans', 'Study Plans', 'plan'], ['wishlist', 'Wishlist', 'heart'],
    ['-', 'Practice'], ['assignments', 'Assignments', 'task'], ['tests', 'Practice Tests', 'test'], ['notes', 'Notes', 'note'], ['certificates', 'Certificates', 'cert'],
    ['-', 'Together'], ['webinars', 'Webinars', 'live'], ['events', 'Events', 'event'], ['fun', 'Fun', 'fun']
  ];
  function renderNav(cur) {
    const pend = ASSIGN.filter(a => !a.pre && !S.assign[a.id]).length;
    $('#nav').innerHTML = NAV.map(([id, label, ic]) => id === '-' ? `<div class="nv-h">${label}</div>` :
      `<a class="nv${cur === id ? ' on' : ''}" href="#${id}" ${cur === id ? 'aria-current="page"' : ''}>${ico(ic)}<span>${label}</span>${id === 'wishlist' && S.wish.length ? `<span class="badge">${S.wish.length}</span>` : ''}${id === 'assignments' && pend ? `<span class="badge">${pend}</span>` : ''}</a>`).join('');
    const tabs = [['home', 'Home', 'home'], ['courses', 'Courses', 'book'], ['webinars', 'Live', 'live'], ['notes', 'Notes', 'note']];
    $('#tabbar').innerHTML = tabs.map(([id, l, ic]) => `<a class="tb${cur === id ? ' on' : ''}" href="#${id}">${ico(ic)}<span>${l}</span></a>`).join('') + `<button class="tb" id="moreTab">${ico('more')}<span>More</span></button>`;
    $('#moreTab').onclick = () => $('#shell').classList.add('open');
    const p = S.profile; $('#meName').textContent = p.name; $('#meAv').textContent = $('#topAv').textContent = initials(p.name);
    $('#streakN').textContent = S.streak;
  }
  $('#menuBtn').onclick = () => $('#shell').classList.add('open');
  $('#scrim').onclick = () => $('#shell').classList.remove('open');

  // ---------- pieces
  const banner = (o) => { const a = pageArt = art(o.img); return `<section class="banner" style="--pc:${a.c};--pt:${a.t};--pe:${a.e}">
      <i class="bshape" aria-hidden="true"></i>
      <figure class="art bart" ${a.k === 'hero' ? 'data-perch="0.64,0.365" data-perch-name="earth"' : 'data-perch="0.5,0" data-perch-name="banner"'}>${loop(o.img, '', true)}</figure>
      <div class="btxt">${o.eyebrow ? `<small>${o.eyebrow}</small>` : ''}<h1>${o.title}</h1>${o.text ? `<p>${o.text}</p>` : ''}${o.acts ? `<div class="acts">${o.acts}</div>` : ''}</div></section>`; };
  const thumb = (c) => `<div class="th" style="--c:${c.c}"><span class="glyph">${ico(c.g)}</span><span class="lv">${c.lv} · ${c.hrs}</span></div>`;
  const heartBtn = (id) => `<button class="heart${S.wish.includes(id) ? ' on' : ''}" data-wish="${id}" aria-label="${S.wish.includes(id) ? 'Remove from' : 'Save to'} wishlist" aria-pressed="${S.wish.includes(id)}"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.4A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.7c0 5.8-7.5 10.4-7.5 10.4z"/></svg></button>`;
  const courseCard = (c) => { const p = prog(c.id); return `<a class="cc" href="#course/${c.id}" style="--c:${c.c}">${thumb(c)}${heartBtn(c.id)}
      <div class="b"><span class="cat">${c.cat}</span><h4>${c.t}</h4><span class="by">with ${c.by}</span>
      <div class="meta"><span>${c.les.length} lessons</span><span>${p ? p + '% done' : 'Not started'}</span></div>${p ? `<div class="bar"><i style="width:${p}%"></i></div>` : ''}</div></a>`; };
  const scImg = (k) => `art/${art(k).k}.webp`;
  const scSty = (k) => `--ac:${art(k).c};--p:${art(k).y}`;
  const webCard = (w) => `<a class="sc" href="#webinar/${w.id}"><div class="ph" style="${scSty(w.img)}"><img src="${scImg(w.img)}" alt="" loading="lazy"><span class="pillx ${w.past ? '' : 'o'}">${w.past ? 'Recording' : w.tag}</span></div>
      <div class="b"><small class="muted">${w.when}, ${w.d} ${w.mo} · ${w.time}</small><h4>${w.t}</h4>
      <div class="meta"><span class="who"><span class="av">${initials(w.host)}</span>${w.host}</span>${S.reg.includes(w.id) ? '<span class="pillx g">Registered</span>' : w.past ? '<span class="pillx">Watch</span>' : `<span class="pillx b">${w.seats} going</span>`}</div></div></a>`;
  const empty = (pose, title, text, act) => `<div class="panel empty"><img src="${IMG}/squirrel/${pose}.webp" alt="" width="300" height="300"><h3>${title}</h3><p>${text}</p>${act || ''}</div>`;
  const rowItem = (o) => `<${o.href ? `a href="${o.href}"` : 'div'} class="row hov">${o.date ? `<span class="date"><b>${o.date[0]}</b><small>${o.date[1]}</small></span>` : `<span class="ico-t" style="--c:${o.c}">${ico(o.g)}</span>`}
      <span class="tx"><b>${o.t}</b><small>${o.s}</small></span>${o.end ? `<span class="end">${o.end}</span>` : ''}</${o.href ? 'a' : 'div'}>`;

  // ---------- views
  const V = {};
  V.home = () => {
    const hr = new Date().getHours(), hi = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    const cur = COURSES.find(c => prog(c.id) > 0 && prog(c.id) < 100) || COURSES[0];
    const nextL = (S.les[cur.id] || []).length;
    const today = new Date().toDateString();
    const plan = S.plan[today] || (S.plan[today] = [false, false, false, false]);
    const items = [['Watch one lesson', `${cur.t} · lesson ${Math.min(nextL + 1, cur.les.length)}`], ['Practice test', '3 quick questions'], ['Write one note', 'What did you learn today?'], ['Say hi in a webinar', 'Saturday · Spreadsheet tricks']];
    const up = WEBINARS.filter(w => !w.past).slice(0, 3);
    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], dow = (new Date().getDay() + 6) % 7;
    return banner({ img: 'banner', eyebrow: 'Your club', title: `${hi}, <em>${esc(S.profile.name.split(' ')[0])}</em>.`, text: 'The tea is warm and your books are where you left them. Pick up where you stopped.', acts: `<a class="btn primary" href="#course/${cur.id}">Continue learning</a><a class="btn glass" href="#webinars">This week’s webinars</a>` }) +
      `<div class="sec split">
        <div class="grid">
          <div class="panel cont"><a href="#course/${cur.id}">${thumb(cur)}</a><div><small class="pillx o">Continue</small><h3 style="margin-top:8px">${cur.t}</h3><p class="sub">Lesson ${Math.min(nextL + 1, cur.les.length)} · ${cur.les[Math.min(nextL, cur.les.length - 1)]}</p>
            <div class="bar"><i style="width:${prog(cur.id)}%"></i></div><div class="kpis"><div class="kpi"><b>${prog(cur.id)}%</b><small>complete</small></div><div class="kpi"><b>${S.streak}</b><small>day streak</small></div><div class="kpi"><b>${Object.values(S.les).reduce((a, l) => a + l.length, 0)}</b><small>lessons done</small></div></div></div></div>
          <div><div class="sec-h"><h2>Picked for you</h2><a href="#courses">See all</a></div><div class="grid g3">${COURSES.filter(c => c.id !== cur.id).slice(0, 3).map(courseCard).join('')}</div></div>
        </div>
        <div class="grid">
          <div class="panel" id="today"><h3>Today’s plan</h3><p class="sub" id="todaySub"></p>
            ${items.map(([t, s], i) => `<label class="chk"><input type="checkbox" data-plan="${i}" ${plan[i] ? 'checked' : ''}><span class="box"></span><span><b>${t}</b><small>${s}</small></span></label>`).join('')}</div>
          <div class="panel"><h3>This week</h3><p class="sub">${S.streak} days in a row. Lovely.</p><div class="week">${days.map((d, i) => `<i class="${i < dow ? 'on' : ''}${i === dow ? ' today' + (plan.every(Boolean) ? ' on' : '') : ''}">${d}</i>`).join('')}</div></div>
          <div class="panel"><div class="sec-h" style="margin:0 0 6px"><h3 style="margin:0">Coming up</h3><a href="#webinars">All</a></div>
            ${up.map(w => rowItem({ href: `#webinar/${w.id}`, date: [w.d, w.mo], t: w.t, s: `${w.when} · ${w.time} · ${w.host}`, end: S.reg.includes(w.id) ? '<span class="pillx g">In</span>' : '' })).join('')}</div>
        </div></div>`;
  };
  V.home.after = (root) => {
    const today = new Date().toDateString(), plan = S.plan[today];
    const sub = () => { const n = plan.filter(Boolean).length; $('#todaySub').textContent = n === 4 ? 'All done. Pip is proud of you.' : `${n} of 4 done`; };
    sub();
    $$('[data-plan]', root).forEach(cb => cb.onchange = () => { plan[+cb.dataset.plan] = cb.checked; save(); sub(); if (cb.checked) done(cb.closest('.chk')); });
  };

  V.courses = (arg) => {
    const cats = ['All', ...new Set(COURSES.map(c => c.cat))], cur = arg || 'All', q = ($('#q').value || '').toLowerCase();
    const list = COURSES.filter(c => (cur === 'All' || c.cat === cur) && (!q || (c.t + c.by + c.cat).toLowerCase().includes(q)));
    return banner({ img: 'course', eyebrow: 'Courses', title: 'Learn something <em>small</em> this week.', text: 'Short, practical courses from people who do the work. Save the ones you like with the heart.' }) +
      `<div class="sec"><div class="chips">${cats.map(c => `<a class="chip${c === cur ? ' on' : ''}" href="#courses${c === 'All' ? '' : '/' + c}" style="display:inline-grid;place-items:center;text-decoration:none">${c}</a>`).join('')}</div>
      ${list.length ? `<div class="grid gauto">${list.map(courseCard).join('')}</div>` : empty('sit', 'Nothing matches yet', 'Try another word, or browse all courses.', '<a class="btn primary" href="#courses">All courses</a>')}</div>`;
  };

  V.course = (id) => {
    const c = course(id); if (!c) return V.courses();
    const dn = S.les[id] || [], next = c.les.findIndex((_, i) => !dn.includes(i));
    return `<div class="sec-h"><a class="link" href="#courses">← All courses</a></div>
      <div class="split"><div class="grid">
        <div class="panel" style="padding:0;overflow:hidden">${thumb(c).replace('class="th"', 'class="th" style="height:220px;--c:' + c.c + '"')}<div style="padding:22px">
          <span class="pillx o">${c.cat}</span><h1 class="serif" style="font-size:clamp(30px,3.4vw,44px);font-weight:500;margin:10px 0 6px;line-height:1.05">${c.t}</h1>
          <p class="muted" style="margin:0">with ${c.by} · ${c.les.length} lessons · ${c.hrs} · ${c.lv}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">${next >= 0 ? `<button class="btn primary" data-les="${next}">${ico('play')} ${dn.length ? 'Continue' : 'Start'} · lesson ${next + 1}</button>` : '<span class="pillx g" style="height:40px;padding:0 16px">Course complete</span>'}${heartBtn(id).replace('class="heart', 'style="position:static" class="heart')}</div></div></div>
        <div class="panel"><h3>Lessons</h3><p class="sub">${dn.length} of ${c.les.length} done</p>
          ${c.les.map((l, i) => `<div class="lesson${dn.includes(i) ? ' dn' : i === next ? ' cur' : ''}"><span class="n">${dn.includes(i) ? '✓' : i + 1}</span><span class="tx"><b>${l}</b><small>${8 + (i * 3) % 9} min</small></span>
            ${dn.includes(i) ? '<span class="pillx g">Done</span>' : `<button class="btn small ${i === next ? 'primary' : ''}" data-les="${i}">Mark done</button>`}</div>`).join('')}</div>
      </div><div class="grid">
        <div class="panel"><h3>Your progress</h3><p class="sub">Finish every lesson to earn a certificate.</p><div class="bar"><i style="width:${prog(id)}%"></i></div><p style="margin:10px 0 0;font-weight:700">${prog(id)}%</p></div>
        <div class="panel"><h3>Teacher</h3><div class="who" style="margin-top:8px"><span class="av">${initials(c.by)}</span><span><b>${c.by}</b><br><small class="muted">Teaches ${c.cat.toLowerCase()} on TIES QLUB</small></span></div></div>
        <div class="panel"><h3>Practice</h3>${rowItem({ href: '#tests', c: c.c, g: 'test', t: 'Practice test', s: '3 questions · 5 min' })}${rowItem({ href: '#notes', c: '#e9b21a', g: 'note', t: 'Your notes', s: `${S.notes.filter(n => n.course === id).length} saved` })}</div>
      </div></div>`;
  };
  V.course.after = (root, id) => {
    $$('[data-les]', root).forEach(b => b.onclick = () => {
      const i = +b.dataset.les, arr = S.les[id] || (S.les[id] = []);
      if (!arr.includes(i)) arr.push(i); save();
      const c = course(id);
      toast(arr.length === c.les.length ? `Course complete! Certificate unlocked.` : `Lesson ${i + 1} done`);
      const at = b.closest('.lesson') || b; route(); done($$('.lesson')[i] || at);
    });
  };

  V.paths = () => banner({ img: 'growth', eyebrow: 'Learning paths', title: 'A path, <em>one step</em> at a time.', text: 'Courses in a sensible order with a rough weekly pace. Start one, switch any time.' }) +
    `<div class="sec grid g3">${PATHS.map(p => { const cs = p.courses.map(course); const pct = Math.round(cs.reduce((a, c) => a + prog(c.id), 0) / cs.length); const cur = cs.findIndex(c => prog(c.id) < 100);
      return `<div class="panel"><div class="row" style="padding:0"><span class="ico-t" style="--c:${p.c}">${ico(p.g)}</span><span class="tx"><b style="font-size:19px">${p.t}</b><small>${p.weeks} weeks · ${p.about}</small></span></div>
        <div class="bar" style="margin-top:16px"><i style="width:${pct}%"></i></div><p class="sub" style="margin:8px 0 0">${pct}% complete</p>
        <div class="steps">${cs.map((c, i) => `<a class="step${prog(c.id) === 100 ? ' dn' : i === cur ? ' cur' : ''}" href="#course/${c.id}" style="text-decoration:none"><i>${prog(c.id) === 100 ? '✓' : i + 1}</i><span><b>${c.t}</b><small>${c.les.length} lessons · ${prog(c.id)}%</small></span></a>`).join('')}</div>
        <a class="btn ${pct ? '' : 'primary'} small" style="margin-top:6px" href="#course/${cs[Math.max(cur, 0)].id}">${pct ? 'Continue path' : 'Start this path'}</a></div>`; }).join('')}</div>`;

  V.plans = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], dow = (new Date().getDay() + 6) % 7;
    const B = [[['design', 'Lesson 4', '25 min'], ['data', 'Formulas', '20 min']], [['python', 'Setup', '30 min']], [['design', 'Lesson 5', '25 min'], ['speak', 'Openers', '15 min']], [['data', 'Lookups', '20 min']], [['python', 'Variables', '30 min']], [['design', 'Poster task', '40 min']], [['speak', 'Practice', '10 min']]];
    const st = S.planB || (S.planB = {});
    return banner({ img: 'door', eyebrow: 'Study plans', title: 'Twenty minutes a day <em>adds up</em>.', text: 'Your week at a glance. Tap a block when it’s done.' }) +
      `<div class="sec panel"><div class="sec-h" style="margin-bottom:10px"><h3 style="margin:0">This week</h3><span class="pillx o">${Object.values(st).filter(Boolean).length} of ${B.flat().length} done</span></div>
      <div class="days">${days.map((d, i) => `<div class="day${i === dow ? ' today' : ''}"><h5>${d}${i === dow ? '<span>Today</span>' : ''}</h5>${B[i].map(([cid, t, m], k) => { const c = course(cid), key = i + '-' + k;
        return `<div class="blk${st[key] ? ' dn' : ''}" style="--c:${c.c}" data-blk="${key}" role="button" tabindex="0"><b>${c.t}</b><small>${t} · ${m}</small></div>`; }).join('')}</div>`).join('')}</div></div>`;
  };
  V.plans.after = (root) => $$('[data-blk]', root).forEach(b => { const f = () => { const k = b.dataset.blk; S.planB[k] = !S.planB[k]; save(); b.classList.toggle('dn', S.planB[k]); if (S.planB[k]) done(b); $('.pillx.o', root).textContent = `${Object.values(S.planB).filter(Boolean).length} of ${$$('[data-blk]', root).length} done`; }; b.onclick = f; b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });

  V.wishlist = () => banner({ img: 'fun', eyebrow: 'Wishlist', title: 'Things you’d <em>love</em> to learn.', text: 'Courses you saved with the heart live here.' }) +
    `<div class="sec">${S.wish.length ? `<div class="grid gauto">${S.wish.map(course).filter(Boolean).map(courseCard).join('')}</div>` : empty('sleep', 'Your wishlist is empty', 'Tap the heart on any course to save it here. Pip will keep it warm.', '<a class="btn primary" href="#courses">Browse courses</a>')}</div>`;

  V.assignments = (tab = 'pending') => {
    const st = a => a.pre || S.assign[a.id] || 'pending';
    const tabs = [['pending', 'To do'], ['submitted', 'Submitted'], ['graded', 'Graded']];
    const list = ASSIGN.filter(a => st(a) === tab);
    return banner({ img: 'course', eyebrow: 'Assignments', title: 'Make something, <em>get feedback</em>.', text: 'Small tasks that turn lessons into skills.' }) +
      `<div class="sec"><div class="chips">${tabs.map(([k, l]) => `<a class="chip${k === tab ? ' on' : ''}" href="#assignments/${k}" style="display:inline-grid;place-items:center;text-decoration:none">${l} · ${ASSIGN.filter(a => st(a) === k).length}</a>`).join('')}</div>
      ${list.length ? `<div class="panel">${list.map(a => { const c = course(a.course); return rowItem({ c: c.c, g: c.g, t: a.t, s: `${c.t} · ${a.due}`,
        end: tab === 'pending' ? `<button class="btn small primary" data-sub="${a.id}">Submit</button>` : tab === 'submitted' ? '<span class="pillx b">Waiting for review</span>' : `<span class="pillx g">Grade ${a.grade || 'A−'}</span>` }); }).join('')}</div>`
        : empty('happy', tab === 'pending' ? 'All caught up!' : 'Nothing here yet', tab === 'pending' ? 'No assignments waiting. Enjoy the view.' : 'Submitted work will show up here.')}</div>`;
  };
  V.assignments.after = (root) => $$('[data-sub]', root).forEach(b => b.onclick = () => {
    S.assign[b.dataset.sub] = 'submitted'; save(); toast('Submitted. Your teacher will review it soon.');
    const row = b.closest('.row'); row.style.transition = 'opacity .4s, transform .4s'; row.style.opacity = 0; row.style.transform = 'translateX(30px)';
    done(row.parentElement); setTimeout(() => { renderNav('assignments'); route(); }, 450);
  });

  V.tests = () => banner({ img: 'web', eyebrow: 'Practice tests', title: 'Check what <em>stuck</em>.', text: 'Quick, low-stakes questions. Take them as often as you like.' }) +
    `<div class="sec grid g3">${TESTS.map(t => { const c = course(t.course), best = S.tests[t.id];
      return `<div class="panel"><div class="row" style="padding:0"><span class="ico-t" style="--c:${c.c}">${ico('test')}</span><span class="tx"><b>${QUIZ[t.id].t}</b><small>${t.q} questions · ${t.min} min</small></span></div>
        <p class="sub" style="margin:14px 0">${best != null ? `Best score: <b>${best}/${t.q}</b>` : 'Not taken yet'}</p><a class="btn small primary" href="#quiz/${t.id}">${best != null ? 'Try again' : 'Start'}</a></div>`; }).join('')}</div>`;

  // quiz engine (practice tests and the daily fun quiz)
  V.quiz = (id) => `<div class="sec-h"><a class="link" href="#${id === 'fun' ? 'fun' : 'tests'}">← Back</a></div><div class="panel quiz" id="quiz"></div>`;
  V.quiz.after = (root, id) => {
    const Q = QUIZ[id] || QUIZ.fun, box = $('#quiz'); let i = 0, score = 0; const res = [];
    function draw() {
      if (i >= Q.qs.length) {
        const best = id === 'fun' ? S.funBest : (S.tests[id] || 0);
        if (id === 'fun') S.funBest = Math.max(best, score); else S.tests[id] = Math.max(best, score); save();
        box.innerHTML = `<div class="score"><small class="pillx o">${Q.t}</small><p style="margin:16px 0 4px"><b>${score}/${Q.qs.length}</b></p><p class="muted">${score === Q.qs.length ? 'Perfect! Pip is doing a little dance.' : score >= Q.qs.length / 2 ? 'Nicely done. One more go?' : 'Good start. Try again and it’ll stick.'}</p>
          <div style="display:flex;gap:10px;justify-content:center;margin-top:16px"><button class="btn primary" id="again">Play again</button><a class="btn" href="#${id === 'fun' ? 'fun' : 'tests'}">Done</a></div></div>`;
        $('#again').onclick = () => { i = 0; score = 0; res.length = 0; draw(); };
        if (score >= Q.qs.length / 2) done(box);
        return;
      }
      const [q, opts, ok] = Q.qs[i];
      box.innerHTML = `<div class="q-top"><small class="pillx o">${Q.t}</small><span class="q-prog">${Q.qs.map((_, k) => `<i class="${res[k] === true ? 'dn' : res[k] === false ? 'bad' : k === i ? 'on' : ''}"></i>`).join('')}</span></div>
        <h3>${q}</h3><div class="opts">${opts.map((o, k) => `<button class="opt" data-o="${k}"><span>${'ABCD'[k]}</span>${o}</button>`).join('')}</div><div class="q-foot"><span class="muted">Question ${i + 1} of ${Q.qs.length}</span><span id="qnext"></span></div>`;
      $$('.opt', box).forEach(b => b.onclick = () => {
        const k = +b.dataset.o, right = k === ok; res[i] = right; if (right) score++;
        $$('.opt', box).forEach((x, j) => { x.disabled = true; if (j === ok) x.classList.add('ok'); else if (j === k) x.classList.add('no'); });
        $('#qnext').innerHTML = `<button class="btn primary">${i === Q.qs.length - 1 ? 'See score' : 'Next'}</button>`;
        $('#qnext button').onclick = () => { i++; draw(); }; $('#qnext button').focus();
        if (right && window.Pip) window.Pip.say(['Yes!', 'Correct!', 'Nice one!'][i % 3], 1200);
      });
    }
    draw();
  };

  V.notes = () => {
    const q = ($('#q').value || '').toLowerCase();
    const list = S.notes.filter(n => !q || (n.t + n.body).toLowerCase().includes(q)).sort((a, b) => b.at - a.at);
    return banner({ img: 'door', eyebrow: 'Notes', title: 'Keep what <em>matters</em>.', text: 'Quick notes from lessons and webinars, all in one place.', acts: '<button class="btn primary" id="newNote">' + ico('plus') + ' New note</button>' }) +
      `<div class="sec">${list.length ? `<div class="notes">${list.map(n => `<article class="note" style="--nc:${n.c}"><h4>${esc(n.t)}</h4><p>${esc(n.body)}</p>
        <div class="ft"><span>${n.course ? esc(course(n.course).t) + ' · ' : ''}${new Date(n.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span><button class="del" data-del="${n.id}">Delete</button></div></article>`).join('')}</div>`
        : empty('sit', q ? 'No notes match' : 'No notes yet', 'Write down one thing you learned today. Future you will thank you.', '<button class="btn primary" id="newNote2">New note</button>')}</div>`;
  };
  V.notes.after = (root) => {
    [$('#newNote'), $('#newNote2')].forEach(b => b && (b.onclick = noteModal));
    $$('[data-del]', root).forEach(b => b.onclick = () => { S.notes = S.notes.filter(n => n.id !== +b.dataset.del); save(); toast('Note deleted'); route(); });
  };
  function noteModal() {
    let col = NOTE_COLORS[0];
    openModal(`<h3>New note</h3><p class="muted" style="margin:0 0 16px">Saved on this device.</p>
      <form id="noteF" class="form"><div class="fld full"><label for="nt">Title</label><input id="nt" required maxlength="80" placeholder="e.g. Colour tips"></div>
      <div class="fld full"><label for="nc">Course (optional)</label><select id="nc"><option value="">None</option>${COURSES.map(c => `<option value="${c.id}">${c.t}</option>`).join('')}</select></div>
      <div class="fld full"><label for="nb">Note</label><textarea id="nb" placeholder="What did you learn?"></textarea></div>
      <div class="fld full"><label>Colour</label><div class="swatches">${NOTE_COLORS.map((c, i) => `<button type="button" style="--nc:${c}" data-c="${c}" class="${i ? '' : 'on'}" aria-label="Colour ${i + 1}"></button>`).join('')}</div></div></form>
      <div class="acts"><button class="btn" data-close>Cancel</button><button class="btn primary" form="noteF" type="submit">Save note</button></div>`);
    $$('.swatches button').forEach(b => b.onclick = () => { col = b.dataset.c; $$('.swatches button').forEach(x => x.classList.toggle('on', x === b)); });
    $('#noteF').onsubmit = e => { e.preventDefault(); S.notes.push({ id: Date.now(), t: $('#nt').value.trim(), body: $('#nb').value.trim(), c: col, course: $('#nc').value, at: Date.now() }); save(); closeModal(); location.hash = '#notes'; route(); toast('Note saved'); setTimeout(() => done($('.note')), 200); };
    setTimeout(() => $('#nt').focus(), 60);
  }

  V.certificates = () => {
    const got = COURSES.filter(c => prog(c.id) === 100);
    return banner({ img: 'cert', eyebrow: 'Certificates', title: 'Proof you <em>did the thing</em>.', text: 'Finish every lesson in a course and its certificate appears here.' }) +
      `<div class="sec">${got.length ? `<div class="grid g3">${got.map(c => `<div class="cert"><small>Certificate of completion</small><h4>${c.t}</h4><p class="muted" style="margin:0">${esc(S.profile.name)} · ${c.les.length} lessons · ${c.hrs}</p><p style="margin:18px 0 0;font-size:13px" class="muted">TIES QLUB · Tiesverse</p><span class="seal">QLUB</span></div>`).join('')}</div>`
        : empty('sit', 'No certificates yet', 'You’re closer than you think. Finish a course and your first certificate shows up here.', '<a class="btn primary" href="#courses">Keep learning</a>')}
      <div class="sec panel"><h3>Almost there</h3><p class="sub">Courses you’ve started</p>${COURSES.filter(c => prog(c.id) > 0 && prog(c.id) < 100).map(c => rowItem({ href: `#course/${c.id}`, c: c.c, g: c.g, t: c.t, s: `${prog(c.id)}% · ${c.les.length - (S.les[c.id] || []).length} lessons to go` })).join('') || '<p class="muted">Start a course to see it here.</p>'}</div></div>`;
  };

  V.webinars = (tab = 'upcoming') => {
    const list = WEBINARS.filter(w => tab === 'past' ? w.past : tab === 'mine' ? S.reg.includes(w.id) : !w.past);
    return banner({ img: 'web', eyebrow: 'Webinars', title: 'Show up live, <em>ask anything</em>.', text: 'Short live sessions with mentors. Recordings stay here for later.' }) +
      `<div class="sec"><div class="chips">${[['upcoming', 'Upcoming'], ['mine', 'Registered'], ['past', 'Recordings']].map(([k, l]) => `<a class="chip${k === tab ? ' on' : ''}" href="#webinars/${k}" style="display:inline-grid;place-items:center;text-decoration:none">${l}</a>`).join('')}</div>
      ${list.length ? `<div class="grid gauto">${list.map(webCard).join('')}</div>` : empty('sleep', 'No webinars here yet', 'Register for one and it will show up here.', '<a class="btn primary" href="#webinars">See upcoming</a>')}</div>`;
  };
  V.webinar = (id) => {
    const w = WEBINARS.find(x => x.id === id); if (!w) return V.webinars();
    const reg = S.reg.includes(id); pageArt = art(w.img);
    return `<div class="detail-hero" style="--pc:${art(w.img).c}"><figure class="art">${loop(w.img, '', true)}</figure><a class="btn glass small back" href="#webinars">${ico('back')} Webinars</a>${w.past ? '' : '<span class="pillx r live">● Live soon</span>'}</div>
      <div class="sec split"><div class="panel"><span class="pillx o">${w.tag}</span><h1 class="serif" style="font-size:clamp(30px,3.4vw,46px);font-weight:500;line-height:1.05;margin:10px 0 8px">${w.t}</h1>
        <p class="muted" style="margin:0 0 16px">${w.when}, ${w.d} ${w.mo} · ${w.time} · ${w.dur}</p><p style="margin:0 0 20px;color:var(--ink2)">${w.about}</p>
        ${w.agenda.length ? `<h3>Agenda</h3><ul class="agenda">${w.agenda.map(([t, a]) => `<li><time>${t}</time><span>${a}</span></li>`).join('')}</ul>` : ''}</div>
        <div class="grid"><div class="panel" id="regBox"><h3>${w.past ? 'Watch the recording' : reg ? 'You’re in!' : 'Save your seat'}</h3>
          <p class="sub">${w.past ? 'Available any time.' : reg ? 'We’ll remind you 10 minutes before it starts.' : `${w.seats} people are going. It’s free.`}</p>
          ${w.past ? `<button class="btn primary" id="watch">${ico('play')} Play recording</button>` : reg ? '<button class="btn" id="unreg">Cancel registration</button>' : '<button class="btn primary" id="reg">Register free</button>'}</div>
          <div class="panel"><h3>Host</h3><div class="who" style="margin-top:8px"><span class="av">${initials(w.host)}</span><span><b>${w.host}</b><br><small class="muted">Mentor on TIES QLUB</small></span></div></div></div></div>`;
  };
  V.webinar.after = (root, id) => {
    const r = $('#reg'), u = $('#unreg'), wt = $('#watch');
    if (r) r.onclick = () => { S.reg.push(id); save(); toast('Registered. See you there!'); route(); done($('#regBox')); };
    if (u) u.onclick = () => { S.reg = S.reg.filter(x => x !== id); save(); toast('Registration cancelled'); route(); };
    if (wt) wt.onclick = () => toast('Recordings play here in the full app.');
  };

  V.events = () => banner({ img: 'event', eyebrow: 'Events', title: 'Meet people who <em>get it</em>.', text: 'Meetups, quiz nights and small circles, online and in a city near you.' }) +
    `<div class="sec grid gauto">${EVENTS.map(e => { const going = (S.going || []).includes(e.id);
      return `<div class="sc"><div class="ph" style="${scSty(e.img)}"><img src="${scImg(e.img)}" alt="" loading="lazy"><span class="pillx">${e.tag}</span></div><div class="b"><small class="muted">${e.when}</small><h4>${e.t}</h4><span class="muted" style="font-size:14px">${e.place}</span>
        <div class="meta"><span class="faces">${['#f6b48a', '#9cc8e0', '#b8d9a6', '#e7b6d0'].map(c => `<i style="--c:${c}"></i>`).join('')}<small class="muted" style="margin-left:8px;align-self:center">${e.going + (going ? 1 : 0)} going</small></span>
        <button class="btn small ${going ? '' : 'primary'}" data-go="${e.id}">${going ? 'Going ✓' : 'Join'}</button></div></div></div>`; }).join('')}</div>`;
  V.events.after = (root) => $$('[data-go]', root).forEach(b => b.onclick = () => { const g = S.going || (S.going = []), id = b.dataset.go; const on = !g.includes(id); S.going = on ? [...g, id] : g.filter(x => x !== id); save(); route(); if (on) { toast('You’re going!'); done($(`[data-go="${id}"]`).closest('.sc')); } });

  V.fun = () => banner({ img: 'fun', eyebrow: 'Fun', title: 'Learning sneaks in <em>when you play</em>.', text: 'A daily quiz, a few challenges and Pip, who wants to play.' }) +
    `<div class="sec grid g3">
      <div class="panel"><div class="row" style="padding:0"><span class="ico-t" style="--c:#f26a1b">${ico('bulb')}</span><span class="tx"><b style="font-size:19px">Daily quiz</b><small>5 questions · 2 min</small></span></div><p class="sub" style="margin:14px 0">Best today: <b>${S.funBest}/5</b></p><a class="btn small primary" href="#quiz/fun">Play</a></div>
      <div class="panel"><div class="row" style="padding:0"><span class="ico-t" style="--c:#2f6b3f">${ico('fun')}</span><span class="tx"><b style="font-size:19px">Say hi to Pip</b><small>She loves a little attention</small></span></div><p class="sub" style="margin:14px 0">Call her over and she’ll hop onto the button.</p><button class="btn small primary" id="feed">Call Pip</button></div>
      <div class="panel"><div class="row" style="padding:0"><span class="ico-t" style="--c:#6a4fc4">${ico('users')}</span><span class="tx"><b style="font-size:19px">Weekly challenge</b><small>Draw your desk in 3 shapes</small></span></div><p class="sub" style="margin:14px 0">Share it in Thursday’s webinar.</p><button class="btn small" id="chal">${S.chal ? 'Joined ✓' : 'I’m in'}</button></div>
    </div>`;
  V.fun.after = () => {
    $('#feed').onclick = e => { if (window.Pip && window.Pip.visit) window.Pip.visit(e.currentTarget); else done(e.currentTarget); };
    $('#chal').onclick = e => { S.chal = true; save(); e.currentTarget.textContent = 'Joined ✓'; done(e.currentTarget.closest('.panel')); };
  };

  V.profile = () => {
    const p = S.profile, INT = ['Design', 'Data', 'Tech', 'Business', 'Careers', 'Skills'];
    return banner({ img: 'banner', eyebrow: 'Settings', title: 'Make it <em>yours</em>.', text: 'Your profile, interests and reminders.' }) +
      `<div class="sec split"><form class="panel" id="profF"><div class="row" style="padding:0 0 18px"><span class="av lg" id="pfAv">${initials(p.name)}</span><span class="tx"><b style="font-size:20px">${esc(p.name)}</b><small>Member since 2024 · ${S.streak}-day streak</small></span></div>
        <div class="form"><div class="fld"><label for="pn">Full name</label><input id="pn" value="${esc(p.name)}" required></div><div class="fld"><label for="pe">Email</label><input id="pe" type="email" value="${esc(p.email)}"></div>
        <div class="fld"><label for="pp">Phone</label><input id="pp" type="tel" value="${esc(p.phone)}" placeholder="Optional"></div><div class="fld"><label for="pc">City</label><input id="pc" value="${esc(p.city)}"></div>
        <div class="fld full"><label for="pu">School or college</label><input id="pu" value="${esc(p.college)}" placeholder="Optional"></div>
        <div class="fld full"><label for="pb">About you</label><textarea id="pb" placeholder="A line or two about what you’re learning">${esc(p.bio)}</textarea></div>
        <div class="fld full"><label>Interests</label><div class="chips" style="margin:0">${INT.map(i => `<button type="button" class="chip${p.interests.includes(i) ? ' on' : ''}" data-int="${i}" aria-pressed="${p.interests.includes(i)}">${i}</button>`).join('')}</div></div></div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:20px"><button class="btn primary" type="submit">Save changes</button></div></form>
        <div class="grid"><div class="panel"><h3>Reminders</h3><p class="sub">We keep it gentle.</p>
          ${[['webinars', 'Webinar reminders', '10 minutes before it starts'], ['streak', 'Streak nudges', 'One evening reminder'], ['news', 'Club news', 'A short note once a month']].map(([k, t, s]) => `<label class="sw"><span><b>${t}</b><small>${s}</small></span><input type="checkbox" data-nt="${k}" ${p.notif[k] ? 'checked' : ''}><i></i></label>`).join('')}</div>
          <div class="panel"><h3>Pip</h3><p class="sub">She’s been given ${(() => { try { return +localStorage.getItem('pip-love') || 0; } catch (e) { return 0; } })()} hugs so far.</p><button class="btn small" id="resetBtn">Reset demo data</button></div></div></div>`;
  };
  V.profile.after = (root) => {
    $$('[data-int]', root).forEach(b => b.onclick = () => { b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); });
    $('#pn').oninput = e => $('#pfAv').textContent = initials(e.target.value);
    $$('[data-nt]', root).forEach(c => c.onchange = () => { S.profile.notif[c.dataset.nt] = c.checked; save(); toast(c.checked ? 'Reminder on' : 'Reminder off'); });
    $('#profF').onsubmit = e => { e.preventDefault(); Object.assign(S.profile, { name: $('#pn').value.trim() || 'Friend', email: $('#pe').value.trim(), phone: $('#pp').value.trim(), city: $('#pc').value.trim(), college: $('#pu').value.trim(), bio: $('#pb').value.trim(), interests: $$('[data-int].on', root).map(b => b.dataset.int) }); save(); renderNav('profile'); toast('Profile saved'); done(e.target); };
    $('#resetBtn').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
  };

  // ---------- modal
  const mBg = $('#modalBg'), modal = $('#modal'); let lastFocus;
  function openModal(html) { lastFocus = document.activeElement; modal.innerHTML = html; mBg.hidden = false; $$('[data-close]', modal).forEach(b => b.onclick = closeModal); }
  function closeModal() { mBg.hidden = true; modal.innerHTML = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
  mBg.addEventListener('click', e => { if (e.target === mBg) closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !mBg.hidden) closeModal(); });

  // ---------- wishlist hearts (delegated)
  document.addEventListener('click', e => {
    const h = e.target.closest('[data-wish]'); if (!h) return;
    e.preventDefault(); e.stopPropagation();
    const id = h.dataset.wish, on = !S.wish.includes(id);
    S.wish = on ? [...S.wish, id] : S.wish.filter(x => x !== id); save();
    $$(`[data-wish="${id}"]`).forEach(x => { x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); x.classList.remove('pop'); void x.offsetWidth; x.classList.add('pop'); });
    renderNav(current); toast(on ? 'Saved to your wishlist' : 'Removed from wishlist');
    if (on) done(h.closest('.cc') || h);
    if (current === 'wishlist' && !on) setTimeout(route, 300);
  });

  // ---------- search: jump to courses or notes
  let qT; $('#q').addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(() => { if (current !== 'notes' && current !== 'courses') location.hash = '#courses'; else route(); }, 220); });

  // ---------- notifications
  $('#bellBtn').onclick = () => openModal(`<h3>What’s new</h3><p class="muted" style="margin:0 0 10px">Last few days</p>
    ${rowItem({ href: '#webinar/w1', c: '#2755bd', g: 'live', t: 'Build your first portfolio', s: 'Webinar on Thursday at 7 PM' })}${rowItem({ href: '#assignments', c: '#f2602b', g: 'task', t: 'Poster task due Friday', s: 'Design Basics' })}${rowItem({ href: '#notes', c: '#e9b21a', g: 'note', t: 'Isha liked your note', s: 'Colour, light and depth' })}
    <div class="acts"><button class="btn" data-close>Close</button></div>`);
  modal.addEventListener('click', e => { if (e.target.closest('a')) closeModal(); });

  // ---------- router
  let current = 'home';
  function route() {
    const [name, arg] = (location.hash.slice(1) || 'home').split('/');
    const v = V[name] || V.home; current = V[name] ? name : 'home';
    const navKey = { course: 'courses', webinar: 'webinars', quiz: arg === 'fun' ? 'fun' : 'tests' }[current] || current;
    renderNav(navKey);
    const view = $('#view');
    pageArt = art(NAV_ART[navKey]);
    view.innerHTML = v(arg && decodeURIComponent(arg));
    document.body.style.setProperty('--pc', pageArt.c); document.body.style.setProperty('--pt', pageArt.t);
    view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
    v.after && v.after(view, arg && decodeURIComponent(arg));
    $('#shell').classList.remove('open');
    document.title = `${(NAV.find(n => n[0] === navKey) || [, navKey === 'profile' ? 'Profile' : 'Home'])[1]} · TIES QLUB`;
  }
  let lastHash = location.hash;
  addEventListener('hashchange', () => { const [a] = location.hash.slice(1).split('/'), [b] = lastHash.slice(1).split('/'); lastHash = location.hash; route(); if (a !== b || !a) { scrollTo({ top: 0 }); $('#view').focus({ preventScroll: true }); } });
  route();
})();
