/* Kunang — Toples Fokus: timer belajar tanpa gangguan.
   - Tiap menit fokus, satu kunang-kunang masuk ke toples.
   - Keluar dari aplikasi lebih dari 10 detik → kunang lepas, sesi gagal.
   - Selesai: kunang ditambahkan ke toples koleksi, XP, dan ikut menyalakan streak.
   - Data: D().focus = { total, sessions: [{ at, min, ok }] }.
   Dimuat sebelum app.js; fungsi app (KUI) diambil saat dipakai. */
(function () {
  const K = () => window.KUI;
  const h = s => K().h(s), ICO = (...a) => K().ICO(...a), D = () => K().D();
  const DURS = [15, 25, 45], GRACE = 10000;
  const F = () => { const d = D(); d.focus = d.focus || { total: 0, sessions: [] }; return d.focus; };
  let S = null, tick = 0, wake = null, hiddenAt = 0;

  /* Toples kaca dengan kunang di dalamnya (titik berpendar, posisi acak tapi tetap) */
  function flyPos(i) { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12345.678; return [38 + (a - Math.floor(a)) * 104, 92 + (b - Math.floor(b)) * 118]; }
  function jar(n, opts = {}) {
    const flies = Array.from({ length: Math.min(n, 60) }, (_, i) => { const [x, y] = flyPos(i); return `<circle class="fk-fly" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" style="animation-delay:${(i * 0.37 % 3).toFixed(2)}s"/>`; }).join('');
    return `<svg class="fk-jar ${opts.cls || ''}" viewBox="0 0 180 240" aria-hidden="true">
      <defs><radialGradient id="fkGlow" cx="50%" cy="60%" r="55%"><stop offset="0" stop-color="#d8f56a" stop-opacity="${Math.min(0.55, 0.08 + n * 0.012).toFixed(2)}"/><stop offset="1" stop-color="#d8f56a" stop-opacity="0"/></radialGradient></defs>
      <rect x="58" y="22" width="64" height="20" rx="5" fill="#8a5a32"/><rect x="54" y="38" width="72" height="10" rx="4" fill="#6b4426"/>
      <path d="M62 48 C30 60 24 80 24 110 V200 C24 220 40 230 60 230 H120 C140 230 156 220 156 200 V110 C156 80 150 60 118 48 Z" fill="url(#fkGlow)" stroke="#cfe6ee" stroke-opacity=".55" stroke-width="3"/>
      <path d="M40 100 C40 84 46 74 58 68" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round" fill="none"/>
      <g class="fk-flies">${flies}</g></svg>`;
  }
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  function homeCard() {
    const f = F(), today = Engine.dayKey(Date.now()), mins = f.sessions.filter(x => x.ok && Engine.dayKey(x.at) === today).reduce((s, x) => s + x.min, 0);
    return `<div class="card fk-home clickable" data-act="go" data-to="fokus"><span class="fk-ic">${jar(Math.min(8, Math.round(f.total / 10)))}</span>
      <div class="grow"><b>Toples Fokus</b><div class="muted small">${mins ? `Hari ini ${mins} menit fokus · ${f.total} kunang di toples` : f.total ? `${f.total} kunang di toples. Tambah lagi hari ini?` : 'Fokus 25 menit tanpa buka aplikasi lain, kumpulkan kunang-kunang.'}</div></div>${ICO('chevR', 18, 'muted')}</div>`;
  }

  function view() {
    const f = F();
    if (S && S.state === 'run') {
      const left = S.end - Date.now(), caught = Math.floor((Date.now() - S.start) / 60000);
      return { title: 'Toples Fokus', html: `<div class="fk-run">
          <div class="fk-stage">${jar(caught, { cls: 'big' })}</div>
          <div class="fk-time" id="fkTime">${fmt(left)}</div>
          <div class="fk-bar"><i id="fkBar" style="width:${Math.round((Date.now() - S.start) / (S.end - S.start) * 100)}%"></i></div>
          <p class="muted small" id="fkCaught">${caught} dari ${S.min} kunang sudah tertangkap</p>
          ${S.topic ? `<span class="chip">${h(S.topic)}</span>` : ''}
          <div class="notice fk-warn">${ICO('warn', 15)} Jangan tinggalkan aplikasi lebih dari 10 detik, nanti kunangnya lepas.</div>
          <button class="btn ghost block" data-act="fk-quit">Menyerah</button></div>`,
        after() { startTick(); } };
    }
    if (S && (S.state === 'done' || S.state === 'fail')) {
      const ok = S.state === 'done';
      return { title: 'Toples Fokus', html: `<div class="fk-end ${ok ? 'ok' : 'fail'}">
          <div class="fk-stage">${ok ? jar(S.min, { cls: 'big' }) : Art.mascot(130, 'sad')}</div>
          <div class="rb-kicker" style="color:var(--accent-text)">${ok ? 'Fokus selesai' : 'Sesi terputus'}</div>
          <h1>${ok ? `${S.min} kunang masuk toples!` : 'Kunangnya lepas…'}</h1>
          <p class="muted">${ok ? `Kamu fokus ${S.min} menit penuh. Toplesmu sekarang berisi ${f.total} kunang.` : S.why || 'Kamu keluar dari aplikasi terlalu lama. Tidak apa-apa, coba lagi dengan waktu yang lebih pendek.'}</p>
          ${ok ? `<div class="qz-stats"><span>${Art.orb(16)} <b>+${S.xp}</b> XP</span><span>${ICO('flame', 16)} streak menyala</span></div>` : ''}
          <button class="btn block" data-act="fk-again" style="margin-top:16px">${ok ? 'Fokus lagi' : 'Coba lagi'}</button>
          ${ok ? `<button class="btn secondary block" style="margin-top:8px" data-act="share-card" data-kind="fokus" data-min="${S.min}">${ICO('send', 18)} Bagikan</button>` : ''}
          <button class="btn ghost block" style="margin-top:8px" data-act="fk-close">Kembali</button></div>` };
    }
    const sel = (D().settings.focusMin) || 25;
    const topics = D().courses.flatMap(c => (c.topics || []).map(t => t.title)).slice(0, 40);
    const done = f.sessions.filter(x => x.ok), mins = done.reduce((s, x) => s + x.min, 0);
    return { title: 'Toples Fokus', html: `<div class="fk-intro">
        <div class="fk-stage">${jar(Math.min(60, f.total), { cls: 'big' })}</div>
        <h1>Toples Fokus</h1>
        <p class="muted">Pilih waktu, taruh HP, dan belajar. Tiap menit satu kunang masuk toples. Kalau kamu membuka aplikasi lain, kunangnya lepas.</p>
        <div class="fk-durs">${DURS.map(m => `<button class="fk-dur ${m === sel ? 'on' : ''}" data-act="fk-dur" data-m="${m}"><b>${m}</b><small>menit</small></button>`).join('')}</div>
        ${topics.length ? `<select id="fkTopic" class="fk-topic"><option value="">Belajar apa? (opsional)</option>${topics.map(t => `<option>${h(t)}</option>`).join('')}</select>` : ''}
        <button class="btn block" data-act="fk-start">${ICO('play', 18)} Mulai fokus ${sel} menit</button>
        <div class="km-stats" style="margin-top:16px"><div><b>${f.total}</b><span>kunang di toples</span></div><div><b>${done.length}</b><span>sesi selesai</span></div><div><b>${Math.round(mins / 60 * 10) / 10}</b><span>jam fokus</span></div></div>
      </div>` };
  }

  /* ---------- Jalannya sesi ---------- */
  async function lockScreen() { try { if (navigator.wakeLock) wake = await navigator.wakeLock.request('screen'); } catch (e) { wake = null; } }
  function unlockScreen() { try { wake && wake.release(); } catch (e) {} wake = null; }
  function start(min, topic) {
    S = { state: 'run', min, topic, start: Date.now(), end: Date.now() + min * 60000, shown: -1 };
    D().settings.focusMin = min; Store.save();
    lockScreen(); rerender();
  }
  function startTick() {
    clearInterval(tick);
    tick = setInterval(() => {
      if (!S || S.state !== 'run') { clearInterval(tick); return; }
      const now = Date.now();
      if (now >= S.end) return finish(true);
      const t = document.getElementById('fkTime'); if (t) t.textContent = fmt(S.end - now);
      const b = document.getElementById('fkBar'); if (b) b.style.width = Math.round((now - S.start) / (S.end - S.start) * 100) + '%';
      const caught = Math.floor((now - S.start) / 60000);
      if (caught !== S.shown) {
        S.shown = caught;
        const st = document.querySelector('.fk-run .fk-stage'); if (st) st.innerHTML = jar(caught, { cls: 'big' });
        const c = document.getElementById('fkCaught'); if (c) c.textContent = `${caught} dari ${S.min} kunang sudah tertangkap`;
        if (caught > 0 && window.FX && FX.sfx) FX.sfx('tap');
      }
    }, 1000);
  }
  function finish(ok, why) {
    clearInterval(tick); unlockScreen();
    const f = F();
    f.sessions.push({ at: Store.now(), min: S.min, ok, topic: S.topic || '' });
    if (f.sessions.length > 400) f.sessions = f.sessions.slice(-400);
    if (ok) {
      f.total += S.min; S.xp = Math.round(S.min * 0.6);
      Store.log('focus', { min: S.min });
      Engine.award(S.xp, Math.round(S.min / 10), 'Toples Fokus ' + S.min + ' menit');
      if (window.FX && FX.sfx) FX.sfx('win');
    }
    S.state = ok ? 'done' : 'fail'; S.why = why;
    Store.save();
    if (K().route.name !== 'fokus') K().go('fokus'); else rerender();
  }
  function rerender() { if (K().route.name === 'fokus') { K().pendingAnim = null; K().render(); } }

  document.addEventListener('visibilitychange', () => {
    if (!S || S.state !== 'run') return;
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt > GRACE && Date.now() < S.end) finish(false);
    else if (Date.now() >= S.end) finish(true);
    else lockScreen();
    hiddenAt = 0;
  });
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act^="fk-"]'); if (!el) return;
    const a = el.dataset.act;
    if (a === 'fk-dur') { D().settings.focusMin = Number(el.dataset.m); Store.save(); rerender(); }
    else if (a === 'fk-start') { const sel = document.getElementById('fkTopic'); start(D().settings.focusMin || 25, sel ? sel.value : ''); }
    else if (a === 'fk-quit') { if (confirm('Menyerah? Kunang yang sudah tertangkap akan lepas.')) finish(false, 'Kamu berhenti sebelum waktunya. Tidak apa-apa, sesi berikutnya bisa lebih pendek.'); }
    else if (a === 'fk-again') { S = null; rerender(); }
    else if (a === 'fk-close') { S = null; K().go('home'); }
  });

  window.Fokus = { view, homeCard, jar, get session() { return S; } };
})();
