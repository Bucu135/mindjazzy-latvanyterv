(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // masthead letters
  const mast = $('.mast');
  if (mast) {
    mast.innerHTML = [...mast.textContent].map((c, i) => `<span style="transition-delay:${i * 45}ms">${c}</span>`).join('');
    requestAnimationFrame(() => setTimeout(() => document.documentElement.classList.add('loaded'), 80));
  }

  // two-way reveal
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('shown', e.isIntersecting)), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach((el, i) => {
    const sib = el.parentElement ? $$(':scope > .rv', el.parentElement).indexOf(el) : 0;
    el.style.transitionDelay = (Math.max(sib, 0) * 90) + 'ms';
    io.observe(el);
  });

  // header: scrolled state + hide on scroll down
  const hdr = $('.hdr');
  let lastY = scrollY, ticking = false;
  const coverPhoto = $('.cover-photo img'), spreadImg = $('.spread-img img');
  function onScroll() {
    const y = scrollY;
    hdr.classList.toggle('scrolled', y > 40);
    hdr.classList.toggle('hide', y > 500 && y > lastY && !document.body.classList.contains('menu'));
    lastY = y;
    if (!reduce) {
      if (coverPhoto && y < innerHeight * 1.2) coverPhoto.style.setProperty('--py', (y * .12) + 'px');
      if (spreadImg) {
        const r = spreadImg.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) spreadImg.style.setProperty('--py', ((r.top + r.height / 2 - innerHeight / 2) * -.06) + 'px');
      }
    }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  // nav: one sliding underline that follows the hovered link
  const nav = $('.nav'), line = $('.nav-line');
  if (nav && line) {
    const move = a => { line.style.width = a.offsetWidth + 'px'; line.style.transform = `translateX(${a.offsetLeft}px)`; line.style.opacity = 1; };
    $$('a', nav).forEach(a => a.addEventListener('mouseenter', () => move(a)));
    nav.addEventListener('mouseleave', () => { line.style.opacity = 0; });
  }

  // mobile menu
  const burger = $('.burger'), mnav = $('.mnav');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open); mnav.classList.toggle('open', open);
    mnav.setAttribute('aria-hidden', !open); document.body.classList.toggle('menu', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', mnav).forEach(a => a.addEventListener('click', () => setMenu(false)));

  // work: rows switch the sticky image
  const rows = $$('.row'), wvs = $$('.wv'), page = $('.wv-page b');
  const activate = i => {
    rows.forEach(r => r.classList.toggle('on', r.dataset.i == i));
    wvs.forEach(w => w.classList.toggle('on', w.dataset.i == i));
    if (page) page.textContent = String(+i + 1).padStart(2, '0');
  };
  rows.forEach(r => r.addEventListener('mouseenter', () => activate(r.dataset.i)));
  const rowIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) activate(e.target.dataset.i); }), { rootMargin: '-45% 0px -45% 0px' });
  rows.forEach(r => rowIO.observe(r));

  // counters
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || reduce) return;
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1100;
    const step = t => { const p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  // video modal (YouTube loads only on click, no-cookie domain)
  const modal = $('.vmodal'), frame = $('.vframe');
  const close = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); setTimeout(() => frame.innerHTML = '', 350); };
  $$('[data-video]').forEach(b => b.addEventListener('click', () => {
    frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.video}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Mindjazzy video"></iframe>`;
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
  }));
  $('.vclose').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();

// preview-only colour switch (?arany / ?piros, remembered)
(() => {
  const root = document.documentElement, sw = document.querySelector('.theme-sw');
  if (!sw) return;
  const q = location.search;
  let t = /arany|gold/.test(q) ? 'gold' : /piros|red/.test(q) ? 'red' : (localStorage.getItem('mj-theme') || 'red');
  const set = v => {
    t = v; root.classList.toggle('theme-gold', v === 'gold');
    sw.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.theme === v));
    try { localStorage.setItem('mj-theme', v); } catch (e) {}
  };
  sw.querySelectorAll('button').forEach(b => b.addEventListener('click', () => set(b.dataset.theme)));
  set(t);
})();
