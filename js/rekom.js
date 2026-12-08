/* Kunang — Algoritma rekomendasi video belajar (berjalan di perangkat, tanpa server).
   Sinyal: lama menonton & rasio selesai, lewati cepat, tonton ulang, suka, simpan, bagikan, tanya Nala,
   hasil tebak-tebakan, dan "tidak tertarik". Profil minat = skor per tag (mata pelajaran/tag) yang meluruh.
   Skor video = minat + relevansi belajar (course & topik lemah) + kesegaran + jadwal ulang (salah tebak)
   - penalti baru ditonton + sedikit eksplorasi acak. Urutan dipilih satu per satu dengan penalti
   keberagaman (tidak menumpuk satu topik/pembawa acara). Setiap pilihan membawa alasan yang bisa dilihat. */
(function () {
  const norm = t => String(t || '').toLowerCase().replace(/^#/, '').replace(/[^a-z0-9à-ÿ]+/gi, '').slice(0, 30);
  const tagsOf = it => [...new Set([it.subject, ...(it.tags || [])].map(norm).filter(Boolean))];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function state() {
    const d = Store.data; d.shorts = d.shorts || {};
    const s = d.shorts; s.aff = s.aff || {}; s.stats = s.stats || {}; s.hidden = s.hidden || {};
    // Peluruhan minat sekali per hari agar selera lama tidak mengunci feed.
    const today = new Date().toDateString();
    if (s.affDay !== today) { Object.keys(s.aff).forEach(k => { s.aff[k] *= 0.93; if (Math.abs(s.aff[k]) < 0.05) delete s.aff[k]; }); s.affDay = today; }
    return s;
  }
  const bump = (s, it, w) => tagsOf(it).forEach((t, i) => { s.aff[t] = clamp((s.aff[t] || 0) + w * (i === 0 ? 1 : 0.6), -6, 12); });
  const st = (s, id) => (s.stats[id] = s.stats[id] || { v: 0, dw: 0, cmp: 0, sk: 0, last: 0, qOk: null, qAt: 0 });

  /** Catat interaksi. type: watch {ratio, ms} | like | unlike | save | unsave | share | ask | quiz {ok} | hide */
  function record(it, type, val) {
    if (!it || !it.id) return;
    const s = state(), x = st(s, it.id);
    if (type === 'watch') {
      const ratio = val.ratio || 0, ms = val.ms || 0;
      x.v++; x.dw += ms; x.last = Date.now();
      if (ms < 1800 && ratio < 0.25) { x.sk++; bump(s, it, -0.6); }
      else { bump(s, it, 0.35 * Math.min(ratio, 2)); if (ratio >= 0.9) { x.cmp++; bump(s, it, 0.5); } if (ratio > 1.4) bump(s, it, 0.4); }
    }
    else if (type === 'like') bump(s, it, 1.5); else if (type === 'unlike') bump(s, it, -1.5);
    else if (type === 'save') bump(s, it, 1.2); else if (type === 'unsave') bump(s, it, -0.8);
    else if (type === 'share') bump(s, it, 1); else if (type === 'ask') bump(s, it, 1);
    else if (type === 'quiz') { x.qOk = !!val.ok; x.qAt = Date.now(); bump(s, it, val.ok ? 0.5 : 0.8); }
    else if (type === 'hide') { s.hidden[it.id] = true; bump(s, it, -3); }
    else if (type === 'unhide') { delete s.hidden[it.id]; }
    Store.save();
  }

  /** Konteks belajar: kata dari judul course & topik, dan topik yang perlu diperkuat. */
  function learnCtx() {
    const words = new Set(), weak = new Set();
    (Store.data.courses || []).forEach(c => { [c.title, ...c.topics.map(t => t.title)].forEach(x => String(x).toLowerCase().split(/[^a-z0-9à-ÿ]+/i).filter(w => w.length > 3).forEach(w => words.add(w))); });
    try { Engine.gaps().slice(0, 6).forEach(g => String(g.topic.title + ' ' + g.course.title).toLowerCase().split(/[^a-z0-9à-ÿ]+/i).filter(w => w.length > 3).forEach(w => weak.add(w))); } catch (e) { /* abaikan */ }
    return { words, weak };
  }
  const textOf = it => (String(it.title || '') + ' ' + String(it.subject || '') + ' ' + (it.tags || []).join(' ')).toLowerCase();

  /** Skor + alasan utama untuk satu video. */
  function score(it, ctx) {
    const s = state(); if (s.hidden[it.id]) return { score: -Infinity, reasons: [] };
    const x = s.stats[it.id], tags = tagsOf(it), txt = textOf(it), R = [];
    let sc = 1;
    // Minat
    const interest = tags.reduce((a, t, i) => a + (s.aff[t] || 0) * (i === 0 ? 1 : 0.6), 0);
    sc += clamp(interest * 0.55, -4, 6);
    const topTag = tags.slice().sort((a, b) => (s.aff[b] || 0) - (s.aff[a] || 0))[0];
    if (topTag && (s.aff[topTag] || 0) > 1.2) R.push({ w: (s.aff[topTag] || 0) * 0.55, t: 'Karena kamu sering menonton #' + topTag });
    // Relevansi belajar
    const hitWeak = [...ctx.weak].some(w => txt.includes(w)), hitCourse = [...ctx.words].some(w => txt.includes(w));
    if (hitWeak) { sc += 2.5; R.push({ w: 2.5, t: 'Topik yang perlu kamu perkuat' }); }
    else if (hitCourse) { sc += 1.4; R.push({ w: 1.4, t: 'Sesuai course yang kamu pelajari' }); }
    // Kesegaran & riwayat
    if (!x || !x.v) { sc += 2; R.push({ w: 1.9, t: 'Baru untukmu' }); }
    else {
      const hrs = (Date.now() - x.last) / 36e5;
      sc -= 4.5 * Math.exp(-hrs / 36);            // baru ditonton → turun
      sc -= Math.min(2, x.cmp * 0.5) + x.sk * 0.8;  // sudah tamat berkali-kali / sering dilewati
      if (x.qOk === false && Date.now() - x.qAt > 20 * 36e5) { sc += 2.8; R.push({ w: 2.8, t: 'Ulangan: kamu sempat keliru di tebakannya' }); }
      else if (x.qOk === true && Date.now() - x.qAt > 5 * 864e5) { sc += 0.8; R.push({ w: 0.8, t: 'Penyegar ingatan' }); }
    }
    if (it.kind === 'up') { sc += 1; R.push({ w: 1, t: 'Video yang kamu unggah' }); }
    if (s.saved && s.saved[it.id]) sc += 0.4;
    sc += Math.random() * 0.9; // eksplorasi
    R.sort((a, b) => b.w - a.w);
    return { score: sc, reasons: R.map(r => r.t) };
  }

  /** Pilih n video berikutnya dari pool, dengan keberagaman terhadap video yang baru tampil. */
  function pick(pool, recent, n) {
    const ctx = learnCtx(), out = [], last = recent.slice(-3);
    let cand = pool.map(it => Object.assign({ it }, score(it, ctx))).filter(c => c.score > -Infinity);
    for (let k = 0; k < n && cand.length; k++) {
      const hist = last.concat(out.map(o => o.it)).slice(-3);
      cand.forEach(c => {
        const t0 = tagsOf(c.it)[0];
        c.adj = c.score - hist.reduce((p, h, i) => p + (tagsOf(h)[0] === t0 ? (i === hist.length - 1 ? 2.2 : 1) : 0), 0)
          - (hist.length && hist[hist.length - 1].host && hist[hist.length - 1].host === c.it.host ? 0.8 : 0)
          - (hist.length && hist[hist.length - 1].kind === c.it.kind && c.it.kind !== 'ks' ? 1 : 0);
      });
      cand.sort((a, b) => b.adj - a.adj);
      // Sesekali (12%) jelajahi pilihan dari luar posisi teratas agar feed tidak monoton.
      const idx = Math.random() < 0.12 && cand.length > 3 ? 1 + Math.floor(Math.random() * Math.min(5, cand.length - 1)) : 0;
      const c = cand.splice(idx, 1)[0];
      out.push({ it: c.it, why: idx ? 'Coba hal baru' : (c.reasons[0] || 'Pilihan untukmu') });
    }
    return out;
  }

  /** Ringkasan profil minat untuk ditampilkan. */
  function topInterests(n) { const s = state(); return Object.entries(s.aff).filter(([, v]) => v > 0.3).sort((a, b) => b[1] - a[1]).slice(0, n || 5); }
  function reset() { const s = state(); s.aff = {}; s.stats = {}; s.hidden = {}; Store.save(); }

  window.Rekom = { record, pick, score, tagsOf, topInterests, reset };
})();
