/* Kunang — Penjaga wilayah & koleksi peti.
   - Tiap wilayah peta dijaga satu sahabat satwa. Setelah semua topik wilayah dikuasai,
     kalahkan penjaganya dalam duel kuis singkat (mesin Arena) untuk membuka peti.
   - Peti berisi satu barang koleksi 3D (dekorasi) yang dipajang di Pulau Rumah.
   - Data: D().koleksi.items = [{ id, at, from }], course.guards = { [wilayah]: true }. */
(function () {
  // Dimuat sebelum app.js; fungsi app (KUI) diambil saat dipakai.
  const K = () => window.KUI;
  const h = s => K().h(s), ICO = (...a) => K().ICO(...a), D = () => K().D();

  /* Penjaga per wilayah (id wilayah dari Art.BIOMES → peran satwa dari Avatars) */
  const GUARDS = {
    sawah: { role: 'jalak', line: 'Pematang ini kujaga sejak fajar. Tunjukkan kamu benar-benar paham!' },
    hutan: { role: 'orangutan', line: 'Hutan bambu penuh jebakan soal. Siap memanjat?' },
    danau: { role: 'badak', line: 'Airnya tenang, soalnya tidak. Ayo adu!' },
    gunung: { role: 'komodo', line: 'Lereng ini panas. Hanya yang teliti yang lewat.' },
    candi: { role: 'gajah', line: 'Para cendekia meninggalkan teka-teki di sini.' },
    pantai: { role: 'harimau', line: 'Ombak ilmu datang bergulung. Jangan tergulung!' },
    langit: { role: 'cendrawasih', line: 'Puncak cahaya menunggu. Buktikan sinarmu!' },
  };
  function guardOf(biomeId) {
    const g = GUARDS[biomeId] || GUARDS.sawah, r = (Avatars.ROLES.find(x => x.id === g.role) || {});
    return { id: g.role, name: r.name || g.role, label: r.label || g.role, line: g.line };
  }

  /* Katalog barang (17 = jumlah tempat di Pulau Rumah) */
  const RARITY = { umum: ['Umum', 6], langka: ['Langka', 3], epik: ['Epik', 1] };
  const CATALOG = [
    { id: 'rumah', name: 'Rumah Panggung', r: 'umum', desc: 'Rumah kayu bertiang, jendelanya selalu menyala.' },
    { id: 'lampion', name: 'Lampion Merah', r: 'umum', desc: 'Penerang jalan setapak di malam hari.' },
    { id: 'beringin', name: 'Pohon Beringin', r: 'umum', desc: 'Rindang, tempat berteduh sambil membaca.' },
    { id: 'kelapa', name: 'Pohon Kelapa', r: 'umum', desc: 'Tinggi, condong, dan selalu berbuah.' },
    { id: 'teratai', name: 'Kolam Teratai', r: 'umum', desc: 'Kolam kecil dengan bunga teratai merah muda.' },
    { id: 'layangan', name: 'Layang-layang', r: 'umum', desc: 'Terbang tinggi kalau angin sedang baik.' },
    { id: 'api', name: 'Api Unggun', r: 'umum', desc: 'Hangat untuk belajar bersama di malam hari.' },
    { id: 'sumur', name: 'Sumur Tua', r: 'umum', desc: 'Airnya jernih dan dingin.' },
    { id: 'perahu', name: 'Perahu Layar', r: 'langka', desc: 'Siap berlayar ke pulau berikutnya.' },
    { id: 'kucing', name: 'Kucing Oren', r: 'langka', desc: 'Suka tidur di atas buku yang sedang kamu baca.' },
    { id: 'gapura', name: 'Gapura Bata', r: 'langka', desc: 'Gerbang bata merah ala candi bentar.' },
    { id: 'teleskop', name: 'Teleskop', r: 'langka', desc: 'Untuk mengintip bulan dan bintang.' },
    { id: 'rakbuku', name: 'Rak Buku', r: 'langka', desc: 'Perpustakaan kecil di tengah pulau.' },
    { id: 'gong', name: 'Gong Gamelan', r: 'langka', desc: 'Dipukul setiap kali kamu naik level.' },
    { id: 'mercusuar', name: 'Mercusuar', r: 'epik', desc: 'Cahayanya menuntun kunang yang tersesat.' },
    { id: 'toples', name: 'Toples Kunang Raksasa', r: 'epik', desc: 'Berisi kunang-kunang dari semua streak-mu.' },
    { id: 'patung', name: 'Patung Nala Emas', r: 'epik', desc: 'Hanya untuk pelajar yang paling tekun.' },
  ];
  const byId = id => CATALOG.find(x => x.id === id);
  const data = () => { const d = D(); d.koleksi = d.koleksi || { items: [] }; return d.koleksi; };
  const owned = () => data().items.filter(x => byId(x.id));

  function grant(from) {
    const have = new Set(owned().map(x => x.id)), pool = CATALOG.filter(x => !have.has(x.id));
    if (!pool.length) return null;
    let roll = Math.random() * pool.reduce((s, x) => s + RARITY[x.r][1], 0);
    const it = pool.find(x => (roll -= RARITY[x.r][1]) < 0) || pool[0];
    data().items.push({ id: it.id, at: Store.now(), from: from || '' });
    Store.save();
    return it;
  }

  /* Gambar mini 3D diisi bertahap (dirender sekali, lalu di-cache) */
  async function fillThumbs(root) {
    if (!window.Map3D) return;
    for (const img of root.querySelectorAll('img[data-kx]:not([src])')) {
      try { img.src = await Map3D.thumb(img.dataset.kx); } catch (e) { img.closest('.kx-art, .kx-cell') && img.closest('.kx-art, .kx-cell').classList.add('no3d'); return; }
    }
  }

  function reveal(it, extraXp) {
    if (!it) return;
    K().modal(`<div class="kx-reveal r-${it.r}">
        <div class="kx-art"><span class="kx-rays"></span><img data-kx="${it.id}" alt=""></div>
        <span class="kx-rar">${RARITY[it.r][0]}</span>
        <h3>${h(it.name)}</h3><p class="muted small">${h(it.desc)}</p>
        <div class="tiny muted" style="margin-bottom:14px">Koleksi ${owned().length}/${CATALOG.length}${extraXp ? ' · +' + extraXp + ' XP' : ''}</div>
        <button class="btn block" data-act="go" data-to="pulau">${ICO('home', 18)} Lihat di Pulau Rumah</button>
        <button class="btn ghost block" style="margin-top:8px" data-act="close-modal">Nanti</button>
      </div>`);
    fillThumbs(document.getElementById('modalBody'));
  }

  /* ---------- Halaman Pulau Rumah ---------- */
  function view() {
    const mine = owned(), have = new Set(mine.map(x => x.id));
    const ordered = CATALOG.slice().sort((a, b) => (have.has(b.id) - have.has(a.id)));
    return {
      title: 'Pulau Rumah',
      html: `<div class="home3d">
          <div class="home3d-stage" id="home3d" aria-label="Pulau Rumah 3D, geser untuk memutar"></div>
          <div class="home3d-cap"><div><div class="rb-kicker">Pulau ${h(D().profile.name || 'Kamu')}</div><b>${mine.length}/${CATALOG.length} koleksi</b></div><span class="tiny">${ICO('refresh', 14)} Geser untuk memutar</span></div>
        </div>
        ${mine.length ? '' : `<div class="card kx-empty"><div class="row">${Art.chest(56, true)}<div class="grow"><b>Pulaumu masih kosong</b><div class="muted small">Kuasai semua topik satu wilayah, kalahkan penjaganya, lalu buka peti untuk mendapat barang pertama.</div></div></div><button class="btn block" style="margin-top:12px" data-act="go" data-to="learn">Ke peta belajar</button></div>`}
        <div class="section-head"><h2>Koleksi</h2><span class="tiny muted">${['umum', 'langka', 'epik'].map(r => `${RARITY[r][0]} ${CATALOG.filter(x => x.r === r && have.has(x.id)).length}/${CATALOG.filter(x => x.r === r).length}`).join(' · ')}</span></div>
        <div class="kx-grid">${ordered.map(it => have.has(it.id)
          ? `<div class="kx-cell r-${it.r}" title="${h(it.desc)}"><img data-kx="${it.id}" alt=""><b>${h(it.name)}</b><small>${RARITY[it.r][0]}</small></div>`
          : `<div class="kx-cell locked r-${it.r}"><img data-kx="${it.id}" alt=""><b>Belum ditemukan</b><small>${RARITY[it.r][0]}</small></div>`).join('')}</div>`,
      after() {
        const st = document.getElementById('home3d');
        if (window.Map3D && !D().settings.map2d) Map3D.home(st, mine.map(x => x.id)).then(ok => { if (!ok) st.classList.add('no3d'); });
        else st.classList.add('no3d');
        fillThumbs(document.getElementById('view'));
      },
    };
  }

  window.Koleksi = { view, CATALOG, RARITY, GUARDS, guardOf, owned, grant, reveal, fillThumbs, total: CATALOG.length };
})();
