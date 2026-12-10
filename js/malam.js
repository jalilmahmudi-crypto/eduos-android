/* Kunang — Kartu Malam: ulasan berjarak (spaced repetition) 5 menit sehari.
   - Sumber kartu: Buku Materi tiap topik (kartu + istilah) dan kartu yang ditulis sendiri.
   - Jadwal model Leitner: kotak 0–7, jarak ulang 0/1/2/4/7/15/30/60 hari.
     "Lupa" → kembali ke kotak 0 dan diulang lagi di sesi yang sama; "Ingat" naik 1 kotak; "Mudah" naik 2.
   - Maks 8 kartu baru per hari, maks 20 kartu per sesi.
   - Data: D().review = { cards: { [id]: { box, due, seen, lapses } }, custom: [...], newDay, newCount, doneDay }.
   Dimuat sebelum app.js; fungsi app (KUI) diambil saat dipakai. */
(function () {
  const K = () => window.KUI;
  const h = s => K().h(s), ICO = (...a) => K().ICO(...a), D = () => K().D();
  const IV = [0, 1, 2, 4, 7, 15, 30, 60], NEW_PER_DAY = 8, MAX_SESSION = 20;
  const md = x => (window.ChatKit ? ChatKit.inline(String(x == null ? '' : x)) : h(x));
  const dn = () => Math.round(new Date(Engine.dayKey(Date.now()) + 'T00:00:00').getTime() / 864e5);
  const R = () => { const d = D(); d.review = d.review || { cards: {}, custom: [] }; d.review.cards = d.review.cards || {}; d.review.custom = d.review.custom || []; return d.review; };
  function hid(s) { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return 'k' + (x >>> 0).toString(36); }

  function allCards() {
    const out = [];
    D().courses.forEach(c => (c.topics || []).forEach(t => {
      const nb = t.notebook; if (!nb) return;
      (nb.kartu || []).forEach(k => k.f && out.push({ id: hid(c.id + '|' + t.id + '|k|' + k.f), c, t, f: k.f, b: k.b, kind: 'kartu' }));
      (nb.istilah || []).forEach(x => x.k && out.push({ id: hid(c.id + '|' + t.id + '|i|' + x.k), c, t, f: x.k, b: x.v, kind: 'istilah' }));
    }));
    R().custom.forEach(x => { const c = Store.course(x.courseId), t = c && Store.topic(c, x.topicId); out.push({ id: x.id, c, t, f: x.f, b: x.b, kind: 'sendiri' }); });
    return out;
  }
  function plan() {
    const today = dn(), st = R().cards, cards = allCards();
    const due = cards.filter(k => st[k.id] && st[k.id].due <= today).sort((a, b) => st[a.id].due - st[b.id].due);
    const usedNew = R().newDay === today ? R().newCount || 0 : 0;
    const fresh = cards.filter(k => !st[k.id]).slice(0, Math.max(0, NEW_PER_DAY - usedNew));
    const tomorrow = cards.filter(k => st[k.id] && st[k.id].due === today + 1).length;
    return { due, fresh, total: cards.length, tomorrow, today };
  }
  const minutes = n => Math.max(1, Math.round(n * 15 / 60));
  const hint = days => (days <= 0 ? 'lagi nanti' : days === 1 ? 'besok' : days + ' hari');

  /* ---------- Sesi ---------- */
  let S = null; // { queue:[card], i, flip, ok, lupa, again:Set, startedAt }
  function start() {
    const p = plan(), queue = p.due.concat(p.fresh).slice(0, MAX_SESSION);
    if (!queue.length) return;
    S = { queue, i: 0, flip: false, ok: 0, lupa: 0, again: new Set(), n: queue.length };
    rerender();
  }
  function rate(g) {
    if (!S) return;
    const card = S.queue[S.i], today = dn(), r = R(), st = r.cards;
    const s = st[card.id] || { box: 0, seen: 0, lapses: 0 };
    if (!st[card.id]) { if (r.newDay !== today) { r.newDay = today; r.newCount = 0; } r.newCount = (r.newCount || 0) + 1; }
    s.seen++;
    if (g === 'lupa') {
      s.box = 0; s.lapses++; s.due = today; S.lupa++;
      if (!S.again.has(card.id)) { S.again.add(card.id); S.queue.push(card); }
    } else {
      s.box = Math.min(7, s.box + (g === 'mudah' ? 2 : 1)); s.due = today + IV[s.box];
      if (!S.again.has(card.id)) S.ok++;
    }
    st[card.id] = s;
    S.i++; S.flip = false;
    if (S.i >= S.queue.length) finish();
    Store.save(); rerender();
    if (window.FX && FX.sfx) FX.sfx(g === 'lupa' ? 'whoosh' : 'correct');
  }
  function finish() {
    const r = R(), today = dn();
    Store.log('review', { n: S.n, ok: S.ok });
    S.done = true; S.xp = 0;
    if (r.doneDay !== today) { r.doneDay = today; S.xp = 10; Engine.award(10, 2, 'Kartu Malam'); }
    Store.save();
  }
  function rerender() { if (K().route.name === 'malam') { K().pendingAnim = null; K().render(); } }

  /* ---------- Tampilan ---------- */
  const MOON = s => `<svg class="km-moon-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="currentColor" opacity=".12"/><path d="M40 10a22 22 0 1 0 14 34A18 18 0 0 1 40 10z" fill="currentColor"/><circle cx="18" cy="20" r="1.6" fill="currentColor" opacity=".7"/><circle cx="50" cy="16" r="1.2" fill="currentColor" opacity=".6"/><circle cx="12" cy="44" r="1" fill="currentColor" opacity=".5"/></svg>`;

  function homeCard() {
    const p = plan(), n = Math.min(MAX_SESSION, p.due.length + p.fresh.length), doneToday = R().doneDay === p.today;
    const sub = !p.total ? 'Ulas kartu hafalan 5 menit sehari. Kartu datang dari Buku Materi atau tulis sendiri.'
      : n ? `${n} kartu siap diulas · ±${minutes(n)} menit` : `Ulasan hari ini beres${p.tomorrow ? ' · besok ' + p.tomorrow + ' kartu' : ''}`;
    return `<div class="card km-home clickable ${n ? 'has' : ''} ${doneToday && !n ? 'done' : ''}" data-act="go" data-to="malam">
      <span class="km-ic">${MOON(34)}</span><div class="grow"><b>Kartu Malam</b><div class="muted small">${sub}</div></div>
      ${n ? `<span class="km-count">${n}</span>` : doneToday ? `<span class="km-check">${ICO('check', 16)}</span>` : ICO('chevR', 18, 'muted')}</div>`;
  }

  function cardFace(card) {
    const src = card.kind === 'istilah' ? 'Istilah · apa artinya?' : card.kind === 'sendiri' ? 'Kartu buatanmu' : 'Kartu hafalan';
    return `<div class="fc-wrap km-fc"><button class="fc ${S.flip ? 'flip' : ''}" data-act="km-flip" aria-label="${S.flip ? 'Jawaban' : 'Balik kartu'}"><div class="fc-in">
        <div class="fc-face fc-front"><small>${src}</small><div class="km-q">${md(card.f)}</div><span class="km-tap">${ICO('refresh', 14)} Ketuk untuk membalik</span></div>
        <div class="fc-face fc-back"><small>Jawaban</small><div class="km-a">${md(card.b || '-')}</div></div>
      </div></button></div>`;
  }

  // Rumus ($...$) dirender KaTeX; muat sekali saat dibutuhkan lalu gambar ulang.
  const withMath = v => Object.assign(v, { after() { if (!window.katex && window.ChatKit && /\$/.test(document.getElementById('view').textContent)) ChatKit.loadKatex().then(rerender).catch(() => {}); } });
  function view() { return withMath(view0()); }
  function view0() {
    const p = plan();
    if (S && S.done) {
      const pct = S.n ? Math.round(S.ok / S.n * 100) : 0;
      return { title: 'Kartu Malam', html: `<div class="km-done">
          <div class="km-art">${MOON(120)}</div>
          <div class="rb-kicker" style="color:var(--accent-text)">Ulasan selesai</div><h1>${pct >= 80 ? 'Ingatanmu terang!' : pct >= 50 ? 'Lumayan, besok lebih kuat' : 'Kartu yang lupa akan muncul lagi'}</h1>
          <div class="qz-stats"><span>${ICO('checkCircle', 16)} <b>${S.ok}/${S.n}</b> langsung ingat</span><span>${ICO('refresh', 16)} <b>${S.lupa}</b> diulang</span>${S.xp ? `<span>${Art.orb(16)} <b>+${S.xp}</b> XP</span>` : ''}</div>
          <p class="muted small" style="margin-top:12px">${p.tomorrow ? `Besok ada ${p.tomorrow} kartu yang perlu diulas.` : 'Jadwal berikutnya sudah diatur otomatis.'} Ulasan hari ini ikut menyalakan streak.</p>
          <button class="btn block" data-act="km-close">Selesai</button></div>` };
    }
    if (S) {
      const card = S.queue[S.i], st = R().cards[card.id] || { box: 0 };
      const nb1 = Math.min(7, st.box + 1), nb2 = Math.min(7, st.box + 2);
      return { title: 'Kartu Malam', html: `<div class="km">
          <div class="km-top"><button class="icon-btn" data-act="km-quit" aria-label="Berhenti">${ICO('x', 20)}</button><div class="qz-bar grow"><i style="width:${Math.round(S.i / S.queue.length * 100)}%"></i></div><b class="tiny">${S.i + 1}/${S.queue.length}</b></div>
          ${card.t ? `<div class="km-topic"><span class="chip">${h(card.c ? card.c.title : '')}${card.t ? ' · ' + h(card.t.title) : ''}</span></div>` : ''}
          ${cardFace(card)}
          ${S.flip ? `<div class="km-rate">
              <button class="km-r lupa" data-act="km-rate" data-g="lupa"><b>Lupa</b><small>${hint(0)}</small></button>
              <button class="km-r ingat" data-act="km-rate" data-g="ingat"><b>Ingat</b><small>${hint(IV[nb1])}</small></button>
              <button class="km-r mudah" data-act="km-rate" data-g="mudah"><b>Mudah</b><small>${hint(IV[nb2])}</small></button></div>
            <p class="tiny muted center km-keys">Jujur saja: jadwal ulang menyesuaikan jawabanmu.</p>`
          : `<button class="btn block km-show" data-act="km-flip">Lihat jawaban</button>`}
        </div>` };
    }
    const n = Math.min(MAX_SESSION, p.due.length + p.fresh.length);
    return { title: 'Kartu Malam', html: `<div class="km-intro">
        <div class="km-art">${MOON(120)}</div>
        <h1>Kartu Malam</h1>
        <p class="muted">Lima menit sebelum tidur. Kartu yang sering kamu lupa muncul lebih sering, yang sudah hafal muncul makin jarang.</p>
        <div class="km-stats"><div><b>${p.due.length}</b><span>perlu diulas</span></div><div><b>${p.fresh.length}</b><span>kartu baru</span></div><div><b>${p.total}</b><span>total kartu</span></div></div>
        ${n ? `<button class="btn block" data-act="km-start">${ICO('play', 18)} Mulai ulasan · ${n} kartu</button>`
          : p.total ? `<div class="card km-empty"><b>Semua beres untuk hari ini</b><div class="muted small">${p.tomorrow ? `Besok ${p.tomorrow} kartu akan muncul lagi.` : 'Kartu berikutnya muncul sesuai jadwal.'}</div></div>`
          : `<div class="card km-empty"><b>Belum ada kartu</b><div class="muted small">Buka sebuah topik lalu susun Buku Materi (perlu AI), atau tulis kartu sendiri di bawah.</div></div>`}
        <button class="btn secondary block" style="margin-top:10px" data-act="km-add">${ICO('plus', 18)} Tulis kartu sendiri</button>
        ${R().custom.length ? `<div class="section-head"><h2>Kartu buatanmu</h2><span class="tiny muted">${R().custom.length} kartu</span></div>
          <div class="card km-list">${R().custom.slice().reverse().map(x => `<div class="km-li"><div class="grow"><b>${md(x.f)}</b><div class="tiny muted">${md(x.b)}</div></div><button class="mbtn" data-act="km-del" data-id="${x.id}" aria-label="Hapus kartu">${ICO('trash', 16)}</button></div>`).join('')}</div>` : ''}
      </div>` };
  }

  function addForm() {
    const opts = D().courses.flatMap(c => (c.topics || []).map(t => `<option value="${c.id}|${t.id}">${h(c.title)} · ${h(t.title)}</option>`)).join('');
    K().modal(`<h3>Tulis kartu sendiri</h3><form data-form="km-card">
        <label>Topik</label><select name="where">${opts || '<option value="">Tanpa topik</option>'}</select>
        <label>Depan (pertanyaan / istilah)</label><textarea name="f" required maxlength="300" placeholder="Contoh: Rumus luas lingkaran"></textarea>
        <label>Belakang (jawaban)</label><textarea name="b" required maxlength="500" placeholder="Contoh: $L = \\pi r^2$"></textarea>
        <div class="row" style="margin-top:16px"><button class="btn grow">Simpan kartu</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>`);
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act^="km-"]'); if (!el) return;
    const a = el.dataset.act;
    if (a === 'km-start') start();
    else if (a === 'km-flip') { if (S && !S.done) { S.flip = !S.flip; rerender(); } }
    else if (a === 'km-rate') rate(el.dataset.g);
    else if (a === 'km-quit') { if (!S || S.i === 0 || confirm('Berhenti dulu? Kartu yang sudah dinilai tetap tersimpan.')) { S = null; rerender(); } }
    else if (a === 'km-close') { S = null; K().go('home'); }
    else if (a === 'km-add') addForm();
    else if (a === 'km-del') { const r = R(); r.custom = r.custom.filter(x => x.id !== el.dataset.id); delete r.cards[el.dataset.id]; Store.save(); rerender(); }
  });
  document.addEventListener('submit', e => {
    const f = e.target; if (f.dataset.form !== 'km-card') return;
    e.preventDefault();
    const [courseId, topicId] = String(f.where.value || '|').split('|'), fr = f.f.value.trim(), bk = f.b.value.trim();
    if (!fr || !bk) return;
    R().custom.push({ id: 'u' + Store.uid(), courseId, topicId, f: fr, b: bk, at: Store.now() });
    Store.save(); K().closeModal(); K().toast('Kartu disimpan. Muncul di ulasan berikutnya.'); rerender();
  });
  document.addEventListener('keydown', e => {
    if (!S || S.done || K().route.name !== 'malam' || /input|textarea|select/i.test((e.target.tagName || ''))) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); S.flip = !S.flip; rerender(); }
    else if (S.flip && ['1', '2', '3'].includes(e.key)) rate(['lupa', 'ingat', 'mudah'][Number(e.key) - 1]);
  });

  window.Malam = { view, homeCard, plan, get session() { return S; } };
})();
