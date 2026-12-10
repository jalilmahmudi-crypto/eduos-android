/* Kunang — Kartu Bagikan: gambar pencapaian 1080×1350 untuk WhatsApp / Story.
   Digambar di <canvas> (tanpa server), lalu dibagikan lewat menu share Android (Capacitor)
   atau Web Share API; bila tidak didukung, gambar diunduh. */
(function () {
  const K = () => window.KUI;
  const ICO = (...a) => K().ICO(...a), D = () => K().D(), h = s => K().h(s);
  const W = 1080, H = 1350, APP_URL = 'jalilmahmudi-crypto.github.io/eduos-android';

  function svgImage(svg) {
    return new Promise(res => {
      if (!svg) return res(null);
      let s = svg.outerHTML || String(svg);
      if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      const img = new Image(); img.onload = () => res(img); img.onerror = () => res(null);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }
  function urlImage(src) { return new Promise(res => { const img = new Image(); img.onload = () => res(img); img.onerror = () => res(null); img.src = src; }); }
  async function avatarImage(p) {
    const box = document.createElement('div'); box.innerHTML = Icons.avatar(p, 'xl');
    const img = box.querySelector('img'); if (img) return urlImage(img.src);
    return svgImage(box.querySelector('svg'));
  }
  function rr(x, c, X, Y, w, hh, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + hh, r); x.arcTo(X + w, Y + hh, X, Y + hh, r); x.arcTo(X, Y + hh, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); if (c) { x.fillStyle = c; x.fill(); } }

  /** Data untuk kartu: 'profil' (ringkasan) atau 'fokus' (sesi fokus barusan). */
  function facts(kind, opt) {
    const d = D(), g = d.game, lp = Engine.levelProgress(g.xp), rk = Engine.rank(g.rp), s = Engine.streakInfo();
    const mastered = d.courses.reduce((n, c) => n + c.topics.filter(t => Engine.topicStatus(t).key === 'kuasai').length, 0);
    const kol = window.Koleksi ? Koleksi.owned().length : 0, fk = (d.focus && d.focus.total) || 0;
    const stats = [[String(s.count), 'hari streak'], [String(mastered), 'topik dikuasai'], [String(fk), 'kunang di toples'], [String(kol) + '/' + (window.Koleksi ? Koleksi.total : 17), 'koleksi pulau']];
    if (kind === 'fokus') return { kicker: 'TOPLES FOKUS', big: (opt.min || 25) + ' menit', line: 'fokus tanpa gangguan, ' + (opt.min || 25) + ' kunang masuk toples', stats, rank: rk.rank.name, level: lp.level };
    return { kicker: 'PERJALANAN BELAJARKU', big: 'Level ' + lp.level, line: 'Rank ' + rk.rank.name + ' · ' + g.xp.toLocaleString('id-ID') + ' XP terkumpul', stats, rank: rk.rank.name, level: lp.level };
  }

  async function draw(kind, opt = {}) {
    try { await Promise.all(['800 120px "Bricolage Grotesque"', '700 40px "Figtree"', '600 32px "Figtree"'].map(f => document.fonts.load(f))); } catch (e) {}
    const F = facts(kind, opt), p = D().profile;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const disp = '"Bricolage Grotesque", "Figtree", sans-serif', body = '"Figtree", system-ui, sans-serif';
    // Latar: hutan malam + cahaya kunang
    const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0f1d19'); bg.addColorStop(1, '#0a110f'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    const glow = x.createRadialGradient(880, 260, 0, 880, 260, 620); glow.addColorStop(0, 'rgba(205,235,79,.22)'); glow.addColorStop(1, 'rgba(205,235,79,0)'); x.fillStyle = glow; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 9631.17; const fx = (a - Math.floor(a)) * W, fy = (b - Math.floor(b)) * H, r = 2 + (i % 4); const gg = x.createRadialGradient(fx, fy, 0, fx, fy, r * 5); gg.addColorStop(0, 'rgba(225,250,120,.55)'); gg.addColorStop(1, 'rgba(225,250,120,0)'); x.fillStyle = gg; x.beginPath(); x.arc(fx, fy, r * 5, 0, 7); x.fill(); }
    // Merek
    x.fillStyle = '#cdeb4f'; x.beginPath(); x.arc(96, 104, 14, 0, 7); x.fill();
    x.fillStyle = '#edf2e7'; x.font = `800 46px ${disp}`; x.textBaseline = 'middle'; x.fillText('Kunang', 124, 106);
    x.fillStyle = '#94a39a'; x.font = `600 28px ${body}`; x.textAlign = 'right'; x.fillText('belajar sampai menyala', W - 80, 108); x.textAlign = 'left';
    // Profil
    const av = await avatarImage(p);
    x.save(); x.beginPath(); x.arc(170, 290, 90, 0, 7); x.fillStyle = '#1b2622'; x.fill(); x.clip();
    if (av) x.drawImage(av, 80, 200, 180, 180); x.restore();
    x.lineWidth = 6; x.strokeStyle = '#cdeb4f'; x.beginPath(); x.arc(170, 290, 93, 0, 7); x.stroke();
    x.fillStyle = '#edf2e7'; x.font = `800 64px ${disp}`; x.fillText(String(p.name || 'Pelajar Kunang').slice(0, 18), 296, 262);
    x.fillStyle = '#d4ef5e'; x.font = `700 32px ${body}`; x.fillText('Level ' + F.level + ' · ' + F.rank, 300, 330);
    // Judul besar
    x.fillStyle = '#d4ef5e'; x.font = `800 30px ${body}`; x.fillText(F.kicker.split('').join(String.fromCharCode(8202)), 80, 500);
    x.fillStyle = '#ffffff'; x.font = `800 150px ${disp}`; x.fillText(F.big, 72, 620);
    x.fillStyle = '#b9c7bd'; x.font = `600 36px ${body}`; x.fillText(F.line, 80, 720);
    // Statistik 2×2
    F.stats.forEach(([v, l], i) => {
      const cx = 80 + (i % 2) * 470, cy = 800 + Math.floor(i / 2) * 190;
      rr(x, 'rgba(255,255,255,.06)', cx, cy, 450, 168, 34);
      x.strokeStyle = 'rgba(255,255,255,.1)'; x.lineWidth = 2; x.stroke();
      x.fillStyle = i === 0 ? '#ffc266' : '#edf2e7'; x.font = `800 78px ${disp}`; x.fillText(v, cx + 36, cy + 70);
      x.fillStyle = '#94a39a'; x.font = `600 30px ${body}`; x.fillText(l, cx + 38, cy + 132);
    });
    // Maskot
    const nala = await svgImage(Art.mascot(260, 'cheer'));
    if (nala) x.drawImage(nala, W - 330, 330, 250, 290);
    // Ajakan
    rr(x, '#cdeb4f', 80, H - 170, W - 160, 96, 30);
    x.fillStyle = '#172006'; x.font = `800 36px ${disp}`; x.textAlign = 'center'; x.fillText('Ayo belajar bareng di Kunang', W / 2, H - 132);
    x.font = `600 26px ${body}`; x.fillText(APP_URL, W / 2, H - 96); x.textAlign = 'left';
    return c;
  }

  async function share(kind, opt) {
    const t = K().toast; t('Menyiapkan gambar…');
    const c = await draw(kind, opt), name = 'kunang-' + kind + '-' + Date.now() + '.png';
    const text = 'Aku belajar di Kunang! ' + 'https://' + APP_URL;
    const url = c.toDataURL('image/png');
    preview(url, name, text);
  }
  function preview(url, name, text) {
    K().modal(`<div class="sh-prev"><img src="${url}" alt="Kartu pencapaian"></div>
      <button class="btn block" data-act="share-send">${ICO('send', 18)} Bagikan</button>
      <button class="btn ghost block" style="margin-top:8px" data-act="share-save">${ICO('download', 18)} Simpan gambar</button>`);
    S = { url, name, text };
  }
  let S = null;
  async function send(saveOnly) {
    if (!S) return;
    const b64 = S.url.split(',')[1];
    try {
      if (window.Native && Native.isNative && Native.shareImage) { const r = await Native.shareImage(S.name, b64, S.text, saveOnly); if (r !== 'cancel') K().toast(r === 'documents' ? 'Gambar disimpan ke Dokumen' : 'Siap dibagikan'); return; }
      const blob = await (await fetch(S.url)).blob(), file = new File([blob], S.name, { type: 'image/png' });
      if (!saveOnly && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: S.text, title: 'Kunang' }); return; }
      const a = document.createElement('a'); a.href = S.url; a.download = S.name; document.body.appendChild(a); a.click(); a.remove();
      K().toast(saveOnly ? 'Gambar diunduh' : 'Berbagi langsung tidak didukung di sini, gambar diunduh');
    } catch (e) { if (!/abort|cancel/i.test(String(e && (e.name + e.message)))) K().toast('Gagal membagikan: ' + (e.message || e)); }
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act="share-card"], [data-act="share-send"], [data-act="share-save"]'); if (!el) return;
    const a = el.dataset.act;
    if (a === 'share-card') share(el.dataset.kind || 'profil', { min: Number(el.dataset.min) || 0 });
    else if (a === 'share-send') send(false);
    else send(true);
  });

  window.Bagikan = { draw, share };
})();
