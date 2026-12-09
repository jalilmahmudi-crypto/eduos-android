/* Kunang — efek gerak: transisi halaman, reveal bertahap, swipe antar tab, indikator nav,
   ripple, tilt, hitung naik, partikel +XP, bottom sheet yang bisa ditarik. Menghormati prefers-reduced-motion. */
(function () {
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const REVEAL = '.card, .q-card, .node-row, .badge-item, .stat-tile, .msg-row, .opt, .order-item, .section-head, .tabs, .week .d, .cal-cell, .notif-item, .legend-row, .agenda-item, .import-tile';

  /** Animasi masuk halaman. dir: 'left' (maju), 'right' (mundur), 'up' (tab), 'fade'. */
  function enter(el, dir) {
    if (reduce()) return;
    el.classList.remove('pg-left', 'pg-right', 'pg-up', 'pg-fade');
    void el.offsetWidth;
    el.classList.add('pg-' + (dir || 'up'));
    setTimeout(() => el.classList.remove('pg-' + (dir || 'up')), 600);
  }

  let io = null;
  function reveal(root, animate) {
    const items = [...root.querySelectorAll(REVEAL)];
    if (!animate || reduce()) { items.forEach(x => x.classList.add('rv', 'in')); return; }
    io && io.disconnect();
    io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    let k = 0;
    items.forEach(x => {
      x.classList.add('rv');
      const r = x.getBoundingClientRect();
      if (r.top < innerHeight) x.style.setProperty('--d', Math.min(k++, 12) * 45 + 'ms'); else x.style.setProperty('--d', '0ms');
      io.observe(x);
    });
    countUp(root);
  }

  function countUp(root) {
    root.querySelectorAll('[data-count]').forEach(el => {
      const to = Number(el.dataset.count), suffix = el.dataset.suffix || '', t0 = performance.now(), dur = 900;
      if (!isFinite(to) || reduce()) { el.textContent = (isFinite(to) ? to.toLocaleString('id-ID') : el.dataset.count) + suffix; return; }
      const step = t => { const p = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e).toLocaleString('id-ID') + suffix; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /** Geser kiri/kanan pada area konten untuk pindah tab bawah. */
  function swipeTabs(el, getIndex, goIndex) {
    let x0 = 0, y0 = 0, dx = 0, active = false, locked = null;
    const skip = t => t.closest('input, textarea, select, .tabs, .badges, .carousel, .chips, .help-bar, .cal-grid, .no-swipe, .modal, .path, .chat-shell');
    el.addEventListener('touchstart', e => {
      if (e.touches.length !== 1 || skip(e.target) || getIndex() < 0) return;
      active = true; locked = null; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0;
    }, { passive: true });
    el.addEventListener('touchmove', e => {
      if (!active) return;
      dx = e.touches[0].clientX - x0; const dy = e.touches[0].clientY - y0;
      if (locked == null && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) locked = Math.abs(dx) > Math.abs(dy) * 1.4 ? 'x' : 'y';
      if (locked === 'x' && !reduce()) { el.style.transform = `translateX(${dx * 0.35}px)`; el.style.opacity = String(1 - Math.min(0.35, Math.abs(dx) / 600)); }
    }, { passive: true });
    el.addEventListener('touchend', () => {
      if (!active) return; active = false;
      el.style.transition = 'transform .25s ease, opacity .25s ease'; el.style.transform = ''; el.style.opacity = '';
      setTimeout(() => { el.style.transition = ''; }, 260);
      if (locked === 'x' && Math.abs(dx) > 70) goIndex(getIndex() + (dx < 0 ? 1 : -1), dx < 0 ? 'left' : 'right');
    });
  }

  /** Pil penanda yang meluncur di bawah navigasi. */
  function navIndicator(nav) {
    placePill(nav);
    requestAnimationFrame(() => placePill(nav));
    setTimeout(() => placePill(nav), 350);
    if (!nav._ro && window.ResizeObserver) { nav._ro = new ResizeObserver(() => placePill(nav)); nav._ro.observe(nav); }
  }
  function placePill(nav) {
    let pill = nav.querySelector('.nav-pill');
    if (!pill) { pill = document.createElement('span'); pill.className = 'nav-pill'; nav.prepend(pill); }
    const act = nav.querySelector('.nav-item.active:not(.orb)');
    if (!act) { pill.style.opacity = '0'; return; }
    const nr = nav.getBoundingClientRect(), r = act.getBoundingClientRect();
    pill.style.opacity = '1'; pill.style.width = r.width + 'px'; pill.style.height = r.height + 'px';
    pill.style.transform = `translate(${r.left - nr.left}px, ${r.top - nr.top}px)`;
  }

  /** Efek riak saat menekan tombol/kartu. */
  function ripple(e) {
    const t = e.target.closest('.btn, .card.clickable, .tab, .help-chip, .nav-item, .play, .send, .icon-btn, .import-tile');
    if (!t || reduce()) return;
    const r = t.getBoundingClientRect(), s = document.createElement('span'), size = Math.max(r.width, r.height) * 1.6;
    s.className = 'ripple'; s.style.width = s.style.height = size + 'px';
    s.style.left = (e.clientX - r.left - size / 2) + 'px'; s.style.top = (e.clientY - r.top - size / 2) + 'px';
    if (getComputedStyle(t).position === 'static') t.style.position = 'relative';
    t.style.overflow = t.classList.contains('nav-item') && t.classList.contains('orb') ? '' : 'hidden';
    t.appendChild(s); setTimeout(() => s.remove(), 650);
  }

  /** Kartu hero sedikit miring mengikuti jari/kursor. */
  function tilt(e) {
    const c = e.target.closest && e.target.closest('.tilt'); if (!c || reduce()) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    c.style.transform = `perspective(700px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
    c.style.setProperty('--mx', (x + 0.5) * 100 + '%'); c.style.setProperty('--my', (y + 0.5) * 100 + '%');
    clearTimeout(c._t); c._t = setTimeout(() => { c.style.transform = ''; }, 900);
  }

  /** Partikel melayang, mis. "+5 XP". */
  function burst(x, y, text, color) {
    if (reduce()) return;
    const s = document.createElement('div'); s.className = 'burst'; s.textContent = text; s.style.left = x + 'px'; s.style.top = y + 'px'; if (color) s.style.color = color;
    document.body.appendChild(s); setTimeout(() => s.remove(), 1300);
    for (let i = 0; i < 10; i++) { const p = document.createElement('i'); p.className = 'spark'; p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.setProperty('--a', (i * 36) + 'deg'); document.body.appendChild(p); setTimeout(() => p.remove(), 800); }
  }

  /** Bottom sheet bisa ditarik ke bawah untuk menutup. */
  function sheetDrag(card, close) {
    let y0 = null, dy = 0;
    card.addEventListener('touchstart', e => { if (card.scrollTop > 0 || !e.target.closest('.sheet-handle, h3, .sheet-top')) return; y0 = e.touches[0].clientY; dy = 0; card.style.transition = 'none'; }, { passive: true });
    card.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); card.style.transform = `translateY(${dy}px)`; }, { passive: true });
    card.addEventListener('touchend', () => { if (y0 == null) return; y0 = null; card.style.transition = ''; if (dy > 110) close(); else card.style.transform = ''; });
  }

  /** Parallax ringan untuk lapisan bintang. */
  function parallax(layer) {
    if (reduce()) return;
    let ticking = false;
    addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { layer.style.transform = `translateY(${-scrollY * 0.15}px)`; ticking = false; }); }, { passive: true });
  }

  document.addEventListener('pointerdown', ripple);
  document.addEventListener('pointermove', tilt);

  /* ---------- Efek suara game (Web Audio, tanpa file) ---------- */
  let ac = null;
  function sfx(kind) {
    try {
      const st = window.Store && Store.data.settings; if (st && st.sfx === false) return;
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t0 = ac.currentTime;
      const note = (f, at, dur, type, vol) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0 + at); g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur); o.connect(g).connect(ac.destination); o.start(t0 + at); o.stop(t0 + at + dur + 0.02); };
      const P = {
        tap: () => note(660, 0, 0.07, 'triangle', 0.08),
        correct: () => { note(784, 0, 0.12, 'sine'); note(988, 0.09, 0.12, 'sine'); note(1319, 0.18, 0.22, 'sine', 0.2); },
        wrong: () => { note(220, 0, 0.18, 'sawtooth', 0.09); note(165, 0.12, 0.26, 'sawtooth', 0.08); },
        combo: () => [660, 880, 1100, 1320].forEach((f, i) => note(f, i * 0.06, 0.12, 'triangle', 0.12)),
        win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.1, 0.25, 'sine', 0.16)),
        tick: () => note(1200, 0, 0.04, 'square', 0.04),
        whoosh: () => note(400, 0, 0.12, 'triangle', 0.05),
      };
      (P[kind] || P.tap)();
    } catch (e) { /* audio tidak tersedia */ }
  }
  window.FX = { enter, reveal, countUp, swipeTabs, navIndicator, burst, sheetDrag, parallax, reduce, sfx };
})();
