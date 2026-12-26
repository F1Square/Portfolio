// ---------------------------------------------------------------
// Your Calendly link. To change it, edit the text between the quotes, for example
// 'https://calendly.com/your-name/30min'. If it is empty, the
// "Schedule call" buttons open an email to you instead.
const CALENDLY = 'https://calendly.com/abhib2706/30min';
// ---------------------------------------------------------------

(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) root.classList.replace('js', 'calm');   // everything is laid out plainly, nothing scroll-driven
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = t => t * t * (3 - 2 * t);
  const page = $('.page'), pill = $('.pill');

  // Schedule call: Calendly in a window on the page
  const dialog = $('.call');
  if (/^https:\/\/calendly\.com\/./.test(CALENDLY)) {
    $$('[data-call]').forEach(a => {
      a.href = CALENDLY; a.target = '_blank'; a.rel = 'noopener';
      a.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        if (!$('iframe', dialog)) {
          const f = document.createElement('iframe'), u = new URL(CALENDLY);
          u.searchParams.set('embed_type', 'Inline'); u.searchParams.set('embed_domain', location.hostname || 'localhost');
          f.src = u; f.title = 'Pick a time for a call'; $('.call-body').append(f); $('.call-out').href = CALENDLY;
        }
        dialog.showModal();
      });
    });
    $('.call-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  }

  // Side menu: the page slides away and the black menu is behind it
  const side = $('.side'), burger = $('.burger'), shut = $('.close');
  function setMenu(open) {
    const y = scrollY, h = innerHeight, w = innerWidth;
    root.classList.toggle('open', open);
    side.inert = !open; page.inert = open; shut.hidden = !open;
    burger.setAttribute('aria-expanded', open);
    if (open) {
      const sw = Math.max(w * .25, 290);
      page.style.transformOrigin = `100% ${y + h / 2}px`;
      page.style.clipPath = `inset(${y}px 0 ${Math.max(0, page.offsetHeight - y - h)}px 0)`;
      page.style.transform = `translateX(${-sw}px) scale(.9)`;
      $('a', side).focus({preventScroll: true});
    } else {
      page.style.transform = '';
      const done = () => { if (!root.classList.contains('open')) page.style.clipPath = page.style.transformOrigin = ''; };
      calm ? done() : setTimeout(done, 720);
    }
  }
  burger.addEventListener('click', () => setMenu(true));
  shut.addEventListener('click', () => { setMenu(false); burger.focus({preventScroll: true}); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('open') && !dialog.open) { setMenu(false); burger.focus({preventScroll: true}); } });
  addEventListener('resize', () => { if (root.classList.contains('open')) setMenu(false); });
  $$('nav a[href^="#"]', side).forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); setMenu(false);
    const id = a.getAttribute('href');
    setTimeout(() => { $(id).scrollIntoView(); history.replaceState(null, '', id); }, calm ? 0 : 720);
  }));

  addEventListener('pageshow', e => { if (e.persisted && root.classList.contains('open')) setMenu(false); });

  // Contact form: writes the email for the visitor to send
  const form = $('.form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form), v = k => String(d.get(k) || '').trim();
    const body = `${v('message')}\n\n${v('name')}\n${v('email')}`;
    location.href = `mailto:abhib2706@gmail.com?subject=${encodeURIComponent(v('subject') || v('category'))}&body=${encodeURIComponent(body)}`;
  });

  // Copy email
  const copy = $('.copy');
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(copy.dataset.copy); copy.textContent = 'Copied'; }
      catch { copy.textContent = 'Could not copy'; }
      setTimeout(() => { copy.textContent = 'Copy email'; }, 2000);
    });
  }

  // Bottom menu: shown when scrolling up, once past the intro
  const hero = $('.hero-track');
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY; if (Math.abs(y - last) < 6) return;
    const show = y > (hero ? hero.offsetHeight - 80 : 300) && y < last;
    pill.classList.toggle('show', show); pill.inert = !show; last = y;
  }, {passive: true});

  if (calm) return;

  // Play once when seen
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), {threshold: .4});
  $$('.race, .agent ol').forEach(el => seen.observe(el));

  // Split text into letters, keeping a readable copy for screen readers
  function split(el, make) {
    const text = el.textContent; el.textContent = '';
    const sr = document.createElement('b'); sr.textContent = text; sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
    const box = document.createElement('div'); box.setAttribute('aria-hidden', 'true');
    const letters = [...text].map((ch, n) => { const s = document.createElement('span'); s.textContent = ch; make && make(s, n); box.append(s); return s; });
    el.append(sr, box); return letters;
  }
  let n = 0;
  $$('h1>span').forEach(w => split(w, s => { s.className = 'l'; s.style.setProperty('--n', n++); }));
  const lines = $$('.lines li').map(li => ({li, letters: split(li)}));

  // Moving background and the gallery: project drawings and paintings
  const panel = $('.hero-panel'), vision = $('.vision-track'), reveal = $('.reveal'), zoom = $('.zoom-track'), rows = $$('.skills li');
  const grid = $('.zoom-grid'), mid = grid && $('img', grid), big = $('.case-hero .shot');
  if (hero) {
    const shots = [...$$('.card .shot'), ...$$('.shot', $('#tiles').content)];   // 0-2 main views, then 3 more per project
    const pic = name => { const i = new Image(); i.src = `images/${name}.webp`; i.alt = ''; return i; };
    const tile = t => typeof t === 'number' ? shots[t].cloneNode(true) : pic(t);
    const collage = $('.collage');
    const cols = [[[0, 'athens', 6, 10, 'tiepolo', 4], 100], [['wave', 2, 3, 'adam', 7, 9], 67]].map(([list, speed]) => {
      const c = document.createElement('div'); c.className = 'col'; c.dataset.speed = speed;
      for (let k = 0; k < 2; k++) { const set = document.createElement('div'); set.className = 'set'; set.append(...list.map(tile)); c.append(set); }
      collage.append(c); return c;
    });
    // Same pixels per second on every screen; phones move a little slower
    const pace = () => cols.forEach(c => c.style.setProperty('--t', `${c.offsetHeight / 2 / (c.dataset.speed * (innerWidth <= 800 ? .6 : 1))}s`));
    pace(); addEventListener('resize', pace);
    new IntersectionObserver(([e]) => collage.classList.toggle('run', e.isIntersecting)).observe(hero);

    mid.className = 'mid';
    grid.append(...[1, 'wave', 2, 0, 5, 'tiepolo', 8, 'athens'].map(t => { const e = tile(t); e.setAttribute('aria-hidden', 'true'); return e; }));
  }

  // Crosshair that trails the mouse
  const [hx, vx] = $$('.cursor i'), dot = $('.cursor b');
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; wake(); } }, {passive: true});

  let s = scrollY, running = false, before = 0;
  const wake = () => { if (!running) { running = true; before = performance.now(); requestAnimationFrame(tick); } };
  function tick(now) {
    // Follow the scroll and the mouse with a little weight, at the same speed on every screen
    const k = 1 - Math.exp(-Math.min(60, now - before) / 90); before = now;
    s += (scrollY - s) * k; cx += (mx - cx) * k; cy += (my - cy) * k;
    if (Math.abs(scrollY - s) < .4) s = scrollY;
    if (Math.hypot(mx - cx, my - cy) < .2) { cx = mx; cy = my; }
    draw();
    if (s !== scrollY || cx !== mx || cy !== my) requestAnimationFrame(tick); else running = false;
  }
  const at = el => clamp((s - el.offsetTop) / (el.offsetHeight - innerHeight));
  function draw() {
    const small = innerWidth <= 800, vh = innerHeight;
    hx.style.transform = `translateY(${cy}px)`; vx.style.transform = `translateX(${cx}px)`; dot.style.transform = `translate(${cx}px,${cy}px)`;

    if (big) big.style.transform = `translateY(${(big.parentNode.offsetTop - s) * -.06}px)`;
    if (!hero) return;
    if (s < hero.offsetHeight) panel.style.transform = `scale(${1 - clamp(at(hero) * 1.25) * (small ? .34 : .4)})`;

    const vp = at(vision), part = vp / .72 * lines.length;
    lines.forEach(({li, letters}, i) => {
      const t = part - i, show = (i === 0 ? t > -1 : t > 0) && t < 1;
      li.style.visibility = show ? 'visible' : 'hidden';
      if (!show) return;
      letters.forEach((l, j) => {
        const d = j / letters.length * .16;
        const inn = i === 0 ? 1 : ease(clamp((t - d) / .16)), out = ease(clamp((t - .68 - d) / .16));
        l.style.transform = `translateY(${(1 - inn) * .7 - out * .7}em)`; l.style.opacity = inn * (1 - out);
      });
    });
    reveal.style.clipPath = `inset(${(1 - ease(clamp((vp - .7) / .2))) * 50}%)`;

    // From the painting filling the screen, out to the whole gallery
    const full = Math.max(innerWidth / mid.offsetWidth, vh / mid.offsetHeight) * 1.02;
    grid.style.transform = `scale(${full + (1 - full) * ease(clamp(at(zoom) * 1.1))})`;

    let best = 0, gap = 1e9;
    rows.forEach((li, i) => { const b = li.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - vh / 2); if (d < gap) { gap = d; best = i; } });
    rows.forEach((li, i) => li.classList.toggle('on', i === best));
  }
  addEventListener('scroll', wake, {passive: true}); addEventListener('resize', () => { draw(); wake(); }); draw();
})();
