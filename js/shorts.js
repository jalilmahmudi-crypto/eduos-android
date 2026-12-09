/* Kunang — Video pendek belajar (geser vertikal ala media sosial), dengan unggah video & algoritma rekomendasi (js/rekom.js).
   Isi feed:
   - "Kunang Shorts": micro-lesson 20–30 detik bergaya video (adegan bergerak, teks, narasi suara perangkat,
     tebak-tebakan di akhir), dibawakan Nala & sahabat satwa. Dibuat AI dari course/topik pengguna,
     plus paket awal bawaan.
   - Video YouTube (Shorts/biasa) yang ditambahkan pengguna atau ada di materi course.
   Pengingat istirahat muncul setelah banyak video agar tidak kebablasan. */
(function () {
  const K = window.KUI; if (!K) return;
  const { h, ICO } = K;
  const D = () => K.D();
  const mdx = x => window.ChatKit ? ChatKit.inline(String(x == null ? '' : x)) : h(x);
  const SCENE_MS = 3800, BREAK_EVERY = 20, GEN_PER_DAY = 40;
  const HOSTS = ['nala', 'komodo', 'orangutan', 'harimau', 'tarsius', 'jalak', 'gajah', 'cendrawasih', 'badak'];
  const THEMES = { matematika: ['#2a1f6a', '#4a2fd0', 'calc'], fisika: ['#0f2f5a', '#1f6fd0', 'atom'], kimia: ['#3a1f5a', '#a03fd0', 'flask'], biologi: ['#0f3a2a', '#2fa060', 'sprout'], bahasa: ['#4a1f2a', '#d0506a', 'language'], sejarah: ['#3a2a14', '#c08a2a', 'landmark'], geografi: ['#0f3a4a', '#2a9fb0', 'globe'], informatika: ['#12303a', '#2ed3a0', 'code'], umum: ['#2b2552', '#7b5cff', 'bulb'] };
  const themeOf = s => { const k = String(s || '').toLowerCase(); for (const t of Object.keys(THEMES)) if (k.includes(t)) return THEMES[t]; if (/ipa|sains|alam/.test(k)) return THEMES.fisika; if (/inggris|indonesia|sastra/.test(k)) return THEMES.bahasa; if (/program|komputer|data/.test(k)) return THEMES.informatika; return THEMES.umum; };

  const STARTER = [
    { id: 's1', host: 'nala', subject: 'Fisika', title: 'Kenapa langit berwarna biru?', tags: ['fisika', 'cahaya'], scenes: [{ text: 'Cahaya Matahari terlihat putih, padahal isinya campuran banyak warna.', big: 'Cahaya putih = pelangi' }, { text: 'Saat masuk atmosfer, cahaya menabrak molekul udara dan terhambur ke segala arah.', big: 'Hamburan Rayleigh' }, { text: 'Gelombang pendek seperti biru dihamburkan jauh lebih kuat daripada merah.', big: 'Biru paling tersebar' }, { text: 'Karena biru tersebar ke seluruh langit, ke mana pun kita menengadah, langit tampak biru.' }], quiz: { q: 'Warna mana yang paling kuat dihamburkan udara?', options: ['Merah', 'Kuning', 'Biru'], answer: 2 } },
    { id: 's2', host: 'komodo', subject: 'Matematika', title: 'Trik kilat kali 11', tags: ['matematika', 'trik'], scenes: [{ text: 'Mau hitung 23 × 11 dalam 2 detik?', big: '$23 \\times 11$' }, { text: 'Tulis angka depan dan belakang, lalu sisipkan jumlah keduanya di tengah.', big: '2 _ 3 → 2 (2+3) 3' }, { text: 'Hasilnya 253. Kalau jumlahnya 10 atau lebih, tambahkan 1 ke angka depan.', big: '$57 \\times 11 = 627$' }], quiz: { q: 'Berapa $34 \\times 11$?', options: ['344', '374', '384'], answer: 1 } },
    { id: 's3', host: 'tarsius', subject: 'Biologi', title: 'Rahasia cahaya kunang-kunang', tags: ['biologi', 'kunang'], scenes: [{ text: 'Kunang-kunang menyala tanpa listrik dan tanpa panas berlebih.', big: 'Cahaya dingin' }, { text: 'Di perutnya, zat luciferin bereaksi dengan oksigen.', big: 'Luciferin + O₂' }, { text: 'Reaksi itu dipercepat enzim luciferase dan menghasilkan cahaya.', big: 'Bioluminesensi' }, { text: 'Kedipannya dipakai untuk saling memberi sinyal, misalnya menarik pasangan.' }], quiz: { q: 'Enzim yang membantu kunang-kunang bercahaya adalah …', options: ['Amilase', 'Luciferase', 'Pepsin'], answer: 1 } },
    { id: 's4', host: 'orangutan', subject: 'Matematika', title: 'Pythagoras dalam 30 detik', tags: ['matematika', 'geometri'], scenes: [{ text: 'Segitiga siku-siku punya dua sisi tegak dan satu sisi miring.', big: 'a, b, c' }, { text: 'Kuadrat sisi miring sama dengan jumlah kuadrat dua sisi tegaknya.', big: '$a^2 + b^2 = c^2$' }, { text: 'Contoh terkenal: 3, 4, 5. Karena 9 + 16 = 25.', big: '$3^2 + 4^2 = 5^2$' }], quiz: { q: 'Sisi tegak 5 dan 12, sisi miringnya?', options: ['13', '15', '17'], answer: 0 } },
    { id: 's5', host: 'gajah', subject: 'Biologi', title: 'Fotosintesis, dapur hijau tumbuhan', tags: ['biologi', 'tumbuhan'], scenes: [{ text: 'Tumbuhan membuat makanannya sendiri di daun, tepatnya di kloroplas.', big: 'Kloroplas' }, { text: 'Bahannya: karbon dioksida dari udara dan air dari tanah, ditambah cahaya Matahari.', big: '$CO_2 + H_2O$' }, { text: 'Hasilnya glukosa untuk energi dan oksigen yang kita hirup.', big: 'Glukosa + O₂' }], quiz: { q: 'Gas apa yang dilepaskan saat fotosintesis?', options: ['Oksigen', 'Nitrogen', 'Karbon dioksida'], answer: 0 } },
    { id: 's6', host: 'jalak', subject: 'Bahasa Indonesia', title: 'Majas personifikasi', tags: ['bahasa', 'majas'], scenes: [{ text: 'Personifikasi membuat benda mati seolah bisa berbuat seperti manusia.', big: 'Benda mati "hidup"' }, { text: '"Angin berbisik di telingaku." Angin tidak bisa berbisik, tapi kalimatnya jadi hidup.', big: 'Angin berbisik' }, { text: 'Cirinya: benda mati + kata kerja manusia.' }], quiz: { q: 'Mana yang personifikasi?', options: ['Rumahnya sangat besar', 'Matahari tersenyum pagi ini', 'Dia berlari cepat'], answer: 1 } },
    { id: 's7', host: 'harimau', subject: 'Fisika', title: 'Hukum Newton III: aksi = reaksi', tags: ['fisika', 'gaya'], scenes: [{ text: 'Setiap kali kamu mendorong sesuatu, benda itu mendorongmu balik.', big: 'Aksi ↔ Reaksi' }, { text: 'Besarnya sama, arahnya berlawanan, dan bekerja pada dua benda berbeda.', big: '$F_{aksi} = -F_{reaksi}$' }, { text: 'Roket meluncur karena menyemburkan gas ke bawah, dan gas mendorong roket ke atas.' }], quiz: { q: 'Gaya aksi dan reaksi bekerja pada …', options: ['Benda yang sama', 'Dua benda berbeda', 'Tidak ada benda'], answer: 1 } },
    { id: 's8', host: 'badak', subject: 'Matematika', title: 'Hitung persen tanpa kalkulator', tags: ['matematika', 'persen'], scenes: [{ text: '10% dari suatu angka? Geser koma satu langkah ke kiri.', big: '10% dari 80 = 8' }, { text: '5% adalah setengahnya 10%.', big: '5% dari 80 = 4' }, { text: 'Jadi 15% = 10% + 5%.', big: '15% dari 80 = 12' }], quiz: { q: '15% dari 60 adalah …', options: ['6', '9', '12'], answer: 1 } },
  ];

  const S = () => { const d = D(); d.shorts = d.shorts || {}; const s = d.shorts; s.items = s.items || []; s.liked = s.liked || {}; s.saved = s.saved || {}; s.seen = s.seen || {}; s.yt = s.yt || []; s.uploads = s.uploads || []; return s; };
  let tab = 'fyp', feed = [], pool = [], active = -1, sceneTimer = null, sceneIdx = 0, paused = false, contentCount = 0, genBusy = false, sound = false, vidSound = false, io = null, quizState = {}, watch = null, curUrl = null, pendingUpload = null;

  /* ---------------- Penyimpanan video unggahan (IndexedDB, hanya di perangkat ini) ---------------- */
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('kunang-media', 1); r.onupgradeneeded = () => r.result.createObjectStore('videos'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const idb = (mode, fn) => db().then(d => new Promise((res, rej) => { const tx = d.transaction('videos', mode), st = tx.objectStore('videos'), q = fn(st); tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error || new Error('Penyimpanan gagal')); tx.onabort = () => rej(tx.error || new Error('Penyimpanan penuh')); }));
  const vPut = (id, blob) => idb('readwrite', st => st.put(blob, id));
  const vGet = id => idb('readonly', st => st.get(id));
  const vDel = id => idb('readwrite', st => st.delete(id));

  /* ---------------- Kandidat feed ---------------- */
  function candidates() {
    const st = S();
    const yts = st.yt.map(y => Object.assign({ kind: 'yt' }, y));
    D().courses.forEach(c => c.materials.filter(m => m.type === 'youtube' && m.url).forEach(m => { const id = (m.meta && m.meta.videoId) || ((String(m.url).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1]); if (id && !yts.some(y => y.ytId === id)) yts.push({ kind: 'yt', id: 'yt-' + id, ytId: id, title: m.title, subject: c.title }); }));
    return st.items.concat(STARTER).map(x => Object.assign({ kind: 'ks' }, x)).concat(yts, st.uploads.map(u => Object.assign({ kind: 'up' }, u)));
  }
  const itemById = id => feed.find(x => x.id === id) || candidates().find(x => x.id === id);

  /* ---------------- Render item ---------------- */
  const tagLine = it => (it.tags && it.tags.length ? it.tags : [it.subject]).filter(Boolean).slice(0, 3).map(t => '#' + h(String(t).toLowerCase().replace(/^#/, '').replace(/\s+/g, ''))).join(' ');
  function itemHTML(it, i) {
    if (it.kind === 'brk') return `<section class="sv-item sv-break" data-i="${i}"><div class="sv-brk">${Art.mascot(120, 'sleep')}<h2>Sudah ${it.n} video, keren!</h2><p>Istirahatkan mata sebentar, atau kunci ilmunya dengan kuis singkat.</p><div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn" data-act="go" data-to="learn">${ICO('quiz', 18)} Ke kuis</button><button class="btn secondary" data-act="sv-continue">Lanjut nonton</button></div></div></section>`;
    if (it.kind === 'end') return `<section class="sv-item sv-break" data-i="${i}"><div class="sv-brk">${Art.mascot(110, genBusy ? 'read' : 'think')}<h2>${genBusy ? 'Nala sedang membuat video baru…' : AI.ready() ? 'Mau video lagi?' : 'Kamu sudah menonton semuanya'}</h2><p>${AI.ready() ? 'Video baru dibuat dari course dan topik yang sedang kamu pelajari.' : 'Aktifkan AI untuk video tanpa batas, atau unggah videomu sendiri.'}</p>${genBusy ? '<div class="dots" style="margin:auto"></div>' : `<div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap">${AI.ready() ? `<button class="btn" data-act="sv-gen">${ICO('sparkle', 18)} Buat 5 video</button>` : ''}<button class="btn secondary" data-act="sv-add">${ICO('plus', 18)} Unggah video</button></div>`}</div></section>`;
    if (it.kind === 'empty') return `<section class="sv-item sv-break" data-i="${i}"><div class="sv-brk">${Art.mascot(100, tab === 'mine' ? 'wave' : 'think')}<h2>${tab === 'mine' ? 'Belum ada video unggahanmu' : 'Belum ada video tersimpan'}</h2><p>${tab === 'mine' ? 'Rekam penjelasanmu sendiri atau unggah dari galeri. Mengajarkan ulang adalah cara belajar paling ampuh.' : 'Ketuk ikon simpan saat menonton.'}</p>${tab === 'mine' ? `<button class="btn" data-act="sv-add">${ICO('plus', 18)} Unggah video</button>` : ''}</div></section>`;
    const st = S();
    const why = it.why && tab === 'fyp' ? `<div class="sv-why">${ICO('sparkle', 12)} ${h(it.why)}</div>` : '';
    const rail = `<div class="sv-rail">
        <button class="sv-act ${st.liked[it.id] ? 'on' : ''}" data-act="sv-like" data-id="${it.id}" aria-label="Suka">${ICO('heart', 28)}<small>${st.liked[it.id] ? 'Disukai' : 'Suka'}</small></button>
        <button class="sv-act ${st.saved[it.id] ? 'on' : ''}" data-act="sv-save" data-id="${it.id}" aria-label="Simpan">${ICO('pin', 26)}<small>${st.saved[it.id] ? 'Tersimpan' : 'Simpan'}</small></button>
        <button class="sv-act" data-act="sv-share" data-id="${it.id}" aria-label="Bagikan">${ICO('send', 26)}<small>Bagikan</small></button>
        <button class="sv-act" data-act="sv-ask" data-id="${it.id}" aria-label="Tanya Nala">${ICO('chat', 26)}<small>Tanya</small></button>
        ${it.kind === 'ks' ? `<button class="sv-act" data-act="sv-sound" aria-label="Suara narasi">${ICO(sound ? 'bell' : 'x', 24)}<small>${sound ? 'Suara' : 'Bisu'}</small></button>` : ''}
        ${it.kind === 'up' ? `<button class="sv-act" data-act="sv-vsound" aria-label="Suara video">${ICO(vidSound ? 'bell' : 'x', 24)}<small>${vidSound ? 'Suara' : 'Bisu'}</small></button>` : ''}
        <button class="sv-act" data-act="sv-more" data-id="${it.id}" aria-label="Lainnya">${ICO('more', 26)}<small>Lainnya</small></button>
      </div>`;
    if (it.kind === 'yt') return `<section class="sv-item sv-yt" data-i="${i}" data-id="${it.id}"><div class="sv-frame"><div class="sv-yt-ph">${ICO('video', 48)}<small>Memuat video…</small></div></div>${rail}
      <div class="sv-meta">${why}<b>@youtube</b><div class="sv-title">${h(it.title || 'Video YouTube')}</div><div class="sv-tags">${tagLine(it)}</div></div></section>`;
    if (it.kind === 'up') {
      const me = D().profile;
      return `<section class="sv-item sv-up" data-i="${i}" data-id="${it.id}">
        <video class="sv-video" playsinline loop muted preload="none" ${it.thumb ? `poster="${it.thumb}"` : ''}></video>
        <div class="sv-vbar"><i></i></div><div class="sv-pause">${ICO('play', 54)}</div>${rail}
        <div class="sv-meta">${why}<div class="sv-host">${Icons.avatar(me, 'md')}<b>@${h((me.name || 'kamu').toLowerCase().replace(/\s+/g, '.'))}</b><span class="sv-mine">Videomu</span></div><div class="sv-title">${h(it.title)}</div>${it.desc ? `<div class="sv-desc">${h(it.desc)}</div>` : ''}<div class="sv-tags">${tagLine(it)}</div></div></section>`;
    }
    const [c1, c2, ic] = themeOf(it.subject), host = it.host || 'nala';
    const hostArt = host === 'nala' ? Art.mascot(64, 'talk') : `<span class="avatar md av-ocean has-char">${Avatars.svg({ role: host })}</span>`;
    const hostName = host === 'nala' ? 'nala.kunang' : ((Avatars.ROLES.find(r => r.id === host) || {}).name || host).toLowerCase() + '.kunang';
    return `<section class="sv-item sv-ks" data-i="${i}" data-id="${it.id}" style="--c1:${c1};--c2:${c2}">
      <div class="sv-bg">${ICO(ic, 220)}<i class="b1"></i><i class="b2"></i><i class="b3"></i></div>
      <div class="sv-segs">${it.scenes.map((_, k) => `<i data-k="${k}"><b></b></i>`).join('')}<i data-k="q"><b></b></i></div>
      <div class="sv-stage">
        ${it.scenes.map((s, k) => `<div class="sv-scene" data-k="${k}">${s.big ? `<div class="sv-big">${mdx(s.big)}</div>` : ''}<p>${mdx(s.text)}</p></div>`).join('')}
        <div class="sv-scene sv-quiz" data-k="q"><div class="sv-qk">${ICO('quiz', 18)} Tebak!</div><p>${mdx(it.quiz && it.quiz.q || 'Apa yang paling kamu ingat?')}</p>
          <div class="sv-qopts">${(it.quiz && it.quiz.options || []).map((o, j) => `<button class="sv-qo" data-act="sv-quiz" data-id="${it.id}" data-j="${j}">${mdx(o)}</button>`).join('')}</div></div>
      </div>
      <div class="sv-tapL" data-act="sv-prev" aria-label="Adegan sebelumnya"></div><div class="sv-tapR" data-act="sv-next" aria-label="Adegan berikutnya"></div>
      <div class="sv-pause">${ICO('play', 54)}</div>
      ${rail}
      <div class="sv-meta">${why}<div class="sv-host">${hostArt}<b>@${h(hostName)}</b></div><div class="sv-title">${h(it.title)}</div><div class="sv-tags">${tagLine(it)}</div></div>
    </section>`;
  }

  /* ---------------- Susun feed ---------------- */
  function takeNext(n) {
    const used = new Set(feed.map(x => x.id).filter(Boolean));
    const avail = pool.filter(x => !used.has(x.id));
    const recent = feed.filter(x => x.id).slice(-3);
    const picked = Rekom.pick(avail, recent, n).map(p => Object.assign({}, p.it, { why: p.why }));
    const out = [];
    picked.forEach(it => { out.push(it); contentCount++; if (contentCount % BREAK_EVERY === 0) out.push({ kind: 'brk', n: contentCount }); });
    return out;
  }
  function view(rp) {
    tab = (rp && rp.tab) || 'fyp';
    finishWatch(); stopAll(); active = -1; feed = []; contentCount = 0;
    if (tab === 'fyp') { pool = candidates(); feed = takeNext(5); if (feed.length < 5 && !genBusy) feed.push({ kind: 'end' }); }
    else if (tab === 'mine') { feed = S().uploads.map(u => Object.assign({ kind: 'up' }, u)); if (!feed.length) feed = [{ kind: 'empty' }]; }
    else { const st = S(); feed = candidates().filter(x => st.saved[x.id]); if (!feed.length) feed = [{ kind: 'empty' }]; }
    return {
      title: 'Video', noTop: true,
      html: `<div class="sv-shell">
        <div class="sv-top"><div class="sv-tabs">${[['fyp', 'Untukmu'], ['mine', 'Videoku'], ['saved', 'Tersimpan']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="sv-tab" data-t="${k}">${l}</button>`).join('')}</div>
          <button class="sv-add" data-act="sv-add" aria-label="Unggah atau tambah video">${ICO('plus', 20)}</button></div>
        <div class="sv-feed" id="svFeed">${feed.map(itemHTML).join('')}</div></div>`,
      after: setupFeed,
    };
  }
  function appendToFeed(items) {
    const root = document.getElementById('svFeed'); if (!root || !items.length) return;
    if (feed.length && feed[feed.length - 1].kind === 'end') { feed.pop(); const el = root.querySelector(`.sv-item[data-i="${feed.length}"]`); if (el) el.remove(); }
    const start = feed.length; feed.push(...items);
    const tmp = document.createElement('div'); tmp.innerHTML = items.map((x, j) => itemHTML(x, start + j)).join('');
    [...tmp.children].forEach(n => { root.appendChild(n); io && io.observe(n); });
    if (window.ChatKit && !window.katex && /\$/.test(tmp.textContent)) ChatKit.loadKatex().then(() => root.querySelectorAll('.sv-item').forEach(sec => { const it = feed[Number(sec.dataset.i)]; if (it && it.kind === 'ks' && Number(sec.dataset.i) !== active) { const t2 = document.createElement('div'); t2.innerHTML = itemHTML(it, Number(sec.dataset.i)); io.unobserve(sec); sec.replaceWith(t2.firstElementChild); io.observe(root.querySelector(`.sv-item[data-i="${sec.dataset.i}"]`)); } })).catch(() => {});
  }
  function ensureMore(i) {
    if (tab !== 'fyp' || feed.length - i > 2) return;
    const more = takeNext(3);
    if (more.length) appendToFeed(more);
    else {
      if (!feed.length || feed[feed.length - 1].kind !== 'end') appendToFeed([{ kind: 'end' }]);
      if (AI.ready() && !genBusy) generate();
    }
  }

  /* ---------------- Pemutaran & pelacakan tontonan ---------------- */
  function setupFeed() {
    const root = document.getElementById('svFeed'); if (!root) return;
    if (io) io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > 0.6) activate(Number(e.target.dataset.i)); }), { root, threshold: [0.6] });
    root.querySelectorAll('.sv-item').forEach(x => io.observe(x));
    if (window.ChatKit && !window.katex && /\$/.test(root.textContent)) ChatKit.loadKatex().then(() => { if (K.route.name === 'shorts' && active <= 0) { K.pendingAnim = null; K.render(); } }).catch(() => {});
  }
  function stopAll() {
    clearTimeout(sceneTimer); sceneTimer = null;
    if (window.speechSynthesis) speechSynthesis.cancel();
    document.querySelectorAll('.sv-frame iframe').forEach(f => { f.parentNode.innerHTML = `<div class="sv-yt-ph">${ICO('video', 48)}</div>`; });
    document.querySelectorAll('.sv-video').forEach(v => { try { v.pause(); } catch (e) { /* abaikan */ } v.removeAttribute('src'); v.load(); });
    if (curUrl) { URL.revokeObjectURL(curUrl); curUrl = null; }
  }
  function finishWatch() {
    if (!watch) return;
    const w = watch; watch = null;
    const ms = Date.now() - w.start; let ratio = 0;
    if (w.item.kind === 'ks') ratio = (w.reached + 1) / (w.item.scenes.length + 1);
    else if (w.item.kind === 'up') { const v = w.video, d = v && v.duration; ratio = d && isFinite(d) ? (w.loops * d + (v.currentTime || 0)) / d : ms / 30000; }
    else ratio = Math.min(ms / 40000, 1.2);
    Rekom.record(w.item, 'watch', { ratio, ms });
  }
  async function activate(i) {
    if (i === active) return;
    finishWatch(); stopAll(); active = i; paused = false;
    const it = feed[i], el = document.querySelector(`.sv-item[data-i="${i}"]`); if (!it || !el) return;
    document.querySelectorAll('.sv-item.playing').forEach(x => x.classList.remove('playing', 'paused'));
    el.classList.add('playing');
    if (['ks', 'yt', 'up'].includes(it.kind)) { const st = S(); if (!st.seen[it.id]) { st.seen[it.id] = Date.now(); Store.save(); } watch = { item: it, start: Date.now(), reached: 0, loops: 0, video: null }; }
    if (it.kind === 'ks') { sceneIdx = 0; showScene(el, it); }
    if (it.kind === 'yt') el.querySelector('.sv-frame').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(it.ytId)}?autoplay=1&mute=1&playsinline=1&loop=1&playlist=${encodeURIComponent(it.ytId)}&rel=0&modestbranding=1" title="${h(it.title || 'Video')}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    if (it.kind === 'up') playUpload(el, it);
    if (it.kind === 'end' && AI.ready() && !genBusy) generate();
    ensureMore(i);
  }
  async function playUpload(el, it) {
    const v = el.querySelector('.sv-video'); if (!v) return;
    try {
      const blob = await vGet(it.id);
      if (!blob) { el.querySelector('.sv-pause').innerHTML = `<div class="sv-missing">${ICO('warn', 28)}<small>File video tidak ditemukan di perangkat ini</small></div>`; el.classList.add('paused'); return; }
      if (feed[active] !== it) return;
      curUrl = URL.createObjectURL(blob); v.src = curUrl; v.muted = !vidSound;
      if (watch && watch.item === it) watch.video = v;
      let lastT = 0; v.ontimeupdate = () => { if (v.currentTime + 0.3 < lastT && watch && watch.item === it) watch.loops++; lastT = v.currentTime; const bar = el.querySelector('.sv-vbar i'); if (bar && v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; };
      await v.play().catch(() => { v.muted = true; return v.play(); });
    } catch (e) { K.toast('Video tidak bisa diputar: ' + (e.message || e)); }
  }
  function showScene(el, it) {
    clearTimeout(sceneTimer);
    const k = sceneIdx, last = it.scenes.length;
    if (watch && watch.item === it) watch.reached = Math.max(watch.reached, k);
    el.querySelectorAll('.sv-scene').forEach(s => s.classList.toggle('on', s.dataset.k === String(k === last ? 'q' : k)));
    el.querySelectorAll('.sv-segs i').forEach((s, j) => { s.classList.toggle('done', j < k); s.classList.toggle('run', j === k); s.style.setProperty('--dur', (j === last ? 9000 : SCENE_MS) + 'ms'); });
    if (k < last) {
      if (sound) narrate(it.scenes[k].text);
      if (!paused) sceneTimer = setTimeout(() => { sceneIdx++; showScene(el, it); }, SCENE_MS + (sound ? Math.min(4000, it.scenes[k].text.length * 25) : 0));
    } else if (sound && it.quiz) narrate(it.quiz.q);
  }
  function narrate(t) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(ChatKit.plain(String(t)).replace(/\$([^$]+)\$/g, '$1').replace(/\\[a-z]+/gi, ' ')); u.lang = 'id-ID'; u.rate = 1.05;
    const v = speechSynthesis.getVoices().find(x => /^id/i.test(x.lang)); if (v) u.voice = v;
    speechSynthesis.speak(u);
  }

  /* ---------------- Buat video baru dengan AI ---------------- */
  async function generate() {
    const st = S(), today = new Date().toDateString();
    if (st.genDay !== today) { st.genDay = today; st.genCount = 0; }
    if (st.genCount >= GEN_PER_DAY) { K.toast('Batas video baru hari ini tercapai. Saatnya latihan kuis!'); if (tab === 'fyp' && (!feed.length || feed[feed.length - 1].kind !== 'end')) appendToFeed([{ kind: 'end' }]); return; }
    genBusy = true; refreshEnd();
    const cs = D().courses, weak = Engine.gaps().slice(0, 4).map(g => g.course.title + ': ' + g.topic.title);
    const topics = cs.flatMap(c => c.topics.slice(0, 12).map(t => c.title + ': ' + t.title)).slice(0, 30);
    const likes = Rekom.topInterests(5).map(([t]) => t);
    const seenTitles = st.items.slice(-30).map(x => x.title);
    try {
      const r = await AI.json({
        maxTokens: 6000,
        system: `Kamu kreator video belajar super singkat di aplikasi Kunang (gaya video vertikal media sosial). Tiap video 3-5 adegan, tiap adegan maksimal 130 karakter, adegan pertama berupa hook yang memancing rasa ingin tahu. Isi harus akurat secara ilmiah; jangan mengarang fakta. Bahasa Indonesia santai tapi sopan, tanpa emoji. Rumus pakai LaTeX $...$. Akhiri dengan 1 soal tebak 3 opsi.`,
        messages: [{ role: 'user', content: `${K.learnerProfile()}\nTopik yang sedang dipelajari:\n${topics.join('\n') || '(belum ada course — pilih topik pengetahuan umum SMA yang menarik)'}\n${weak.length ? 'Topik yang perlu diperkuat (prioritaskan):\n' + weak.join('\n') : ''}\n${likes.length ? 'Minat terlihat dari tontonan: ' + likes.join(', ') + '\n' : ''}Hindari judul yang sudah ada: ${seenTitles.join('; ') || '-'}\nBuat 5 video. Skema JSON: {"shorts":[{"title":"...","subject":"Matematika/Fisika/...","tags":["..."],"scenes":[{"text":"...","big":"kata kunci/rumus singkat (opsional)"}],"quiz":{"q":"...","options":["a","b","c"],"answer":0}}]}` }],
      });
      const add = (r.shorts || []).filter(x => x && x.title && Array.isArray(x.scenes) && x.scenes.length).slice(0, 5).map((x, i) => ({
        id: 'g' + Date.now().toString(36) + i, host: HOSTS[(st.items.length + i) % HOSTS.length], subject: Icons.strip(String(x.subject || 'Umum')), title: Icons.strip(String(x.title)).slice(0, 90),
        tags: (Array.isArray(x.tags) ? x.tags : []).slice(0, 3).map(t => Icons.strip(String(t))),
        scenes: x.scenes.slice(0, 5).map(s => ({ text: Icons.strip(String(s.text || '')).slice(0, 180), big: s.big ? Icons.strip(String(s.big)).slice(0, 60) : '' })).filter(s => s.text),
        quiz: x.quiz && Array.isArray(x.quiz.options) && x.quiz.options.length >= 2 ? { q: Icons.strip(String(x.quiz.q || '')), options: x.quiz.options.slice(0, 4).map(o => Icons.strip(String(o))), answer: Math.max(0, Math.min(x.quiz.options.length - 1, Number(x.quiz.answer) || 0)) } : null,
        at: Store.now(), ai: true,
      })).filter(x => x.scenes.length);
      st.items = st.items.concat(add).slice(-200); st.genCount += add.length; Store.save();
      genBusy = false;
      pool = pool.concat(add.map(x => Object.assign({ kind: 'ks' }, x)));
      if (K.route.name === 'shorts' && tab === 'fyp') { const more = takeNext(3); if (more.length) appendToFeed(more); else refreshEnd(); }
    } catch (e) { genBusy = false; refreshEnd(); K.toast('Gagal membuat video: ' + (e.message || e), 4000); }
  }
  function refreshEnd() {
    const i = feed.length - 1; if (i < 0 || feed[i].kind !== 'end') return;
    const el = document.querySelector(`.sv-item[data-i="${i}"]`); if (!el) return;
    const tmp = document.createElement('div'); tmp.innerHTML = itemHTML(feed[i], i); io && io.unobserve(el); el.replaceWith(tmp.firstElementChild); io && io.observe(document.querySelector(`.sv-item[data-i="${i}"]`));
  }

  /* ---------------- Unggah video ---------------- */
  function addSheet() {
    K.modal(`<h3 class="h-ic">${ICO('video', 20)} Tambah video</h3>
      <div class="sv-up-grid">
        <label class="sv-up-opt">${Icons.tile('inbox', 'violet', 24)}<b>Unggah dari galeri</b><small>MP4/WebM, maks 3 menit</small><input type="file" accept="video/*" id="svFile" hidden></label>
        <label class="sv-up-opt">${Icons.tile('camera', 'pink', 24)}<b>Rekam sekarang</b><small>Jelaskan materi dengan gayamu</small><input type="file" accept="video/*" capture="user" id="svCam" hidden></label>
      </div>
      <div class="ava-sec">Atau tempel tautan YouTube</div>
      <form data-form="sv-add-yt"><input name="url" placeholder="https://youtube.com/shorts/..."><div class="row" style="margin-top:8px"><button class="btn grow secondary">Tambahkan tautan</button></div></form>
      <p class="tiny muted" style="margin-top:10px">${ICO('lock', 12)} Video unggahan disimpan di HP ini saja dan hanya muncul di feed-mu. Berbagi ke pengguna lain butuh server (belum tersedia).</p>`);
    ['svFile', 'svCam'].forEach(id => { const inp = document.getElementById(id); if (inp) inp.addEventListener('change', () => { const f = inp.files[0]; inp.value = ''; if (f) prepUpload(f); }); });
  }
  function prepUpload(file) {
    if (!/^video\//.test(file.type) && !/\.(mp4|webm|mov|m4v|3gp|mkv)$/i.test(file.name)) { K.toast('Pilih file video'); return; }
    if (file.size > 200 * 1024 * 1024) { K.toast('Video terlalu besar (maks 200 MB)'); return; }
    K.toast('Membaca video…', 1500);
    const url = URL.createObjectURL(file), v = document.createElement('video');
    v.preload = 'metadata'; v.muted = true; v.playsInline = true; v.src = url;
    let done = false;
    const fail = () => { if (done) return; done = true; URL.revokeObjectURL(url); K.toast('Format video tidak didukung perangkat ini'); };
    v.onerror = fail;
    v.onloadedmetadata = () => {
      const dur = v.duration;
      if (isFinite(dur) && dur > 185) { done = true; URL.revokeObjectURL(url); K.toast('Video maksimal 3 menit agar tetap ringkas'); return; }
      v.currentTime = Math.min(1, (dur || 2) * 0.1);
    };
    v.onseeked = () => {
      if (done) return; done = true;
      let thumb = '';
      try { const w = 270, hh = Math.round(w * (v.videoHeight || 480) / (v.videoWidth || 270)); const c = document.createElement('canvas'); c.width = w; c.height = Math.min(hh, 480); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); thumb = c.toDataURL('image/jpeg', 0.7); } catch (e) { /* tanpa thumbnail */ }
      pendingUpload = { file, dur: v.duration, w: v.videoWidth, h: v.videoHeight, thumb };
      URL.revokeObjectURL(url); uploadForm();
    };
    setTimeout(() => { if (!done && v.readyState >= 1) v.onseeked(); else if (!done) fail(); }, 6000);
  }
  function uploadForm() {
    const p = pendingUpload; if (!p) return;
    const subs = ['Matematika', 'Fisika', 'Kimia', 'Biologi', 'Bahasa Indonesia', 'Bahasa Inggris', 'Sejarah', 'Geografi', 'Ekonomi', 'Informatika', 'Umum'];
    K.modal(`<h3 class="h-ic">${ICO('video', 20)} Detail video</h3>
      <div class="sv-up-prev">${p.thumb ? `<img src="${p.thumb}" alt="">` : ICO('video', 40)}<span>${Math.round(p.dur || 0)} dtk · ${(p.file.size / 1048576).toFixed(1)} MB</span></div>
      <form data-form="sv-upload"><label>Judul</label><input name="title" required maxlength="90" placeholder="mis. Cara cepat faktorisasi">
        <label>Mata pelajaran / materi</label><select name="subject">${D().courses.map(c => `<option>${h(c.title)}</option>`).join('')}${subs.map(s => `<option>${s}</option>`).join('')}</select>
        <label>Tag (pisahkan dengan koma)</label><input name="tags" maxlength="80" placeholder="aljabar, trik, kelas 10">
        <label>Deskripsi (opsional)</label><textarea name="desc" maxlength="300" rows="2"></textarea>
        <div class="row" style="margin-top:12px"><button class="btn grow">${ICO('send', 16)} Unggah ke feed</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>`);
  }

  /* ---------------- Interaksi ---------------- */
  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-act^="sv-"]'); if (!el) return;
    const a = el.dataset.act, st = S(), sec = el.closest('.sv-item');
    if (a === 'sv-tab') return K.go('shorts', { tab: el.dataset.t }, { replace: true, dir: 'soft' });
    if (a === 'sv-add') return addSheet();
    if (a === 'sv-like') { const it = itemById(el.dataset.id); st.liked[el.dataset.id] = !st.liked[el.dataset.id]; Rekom.record(it, st.liked[el.dataset.id] ? 'like' : 'unlike'); el.classList.toggle('on', !!st.liked[el.dataset.id]); el.querySelector('small').textContent = st.liked[el.dataset.id] ? 'Disukai' : 'Suka'; if (st.liked[el.dataset.id]) { const r = el.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top, ''); FX.sfx('tap'); } return; }
    if (a === 'sv-save') { const it = itemById(el.dataset.id); st.saved[el.dataset.id] = !st.saved[el.dataset.id]; Rekom.record(it, st.saved[el.dataset.id] ? 'save' : 'unsave'); el.classList.toggle('on', !!st.saved[el.dataset.id]); el.querySelector('small').textContent = st.saved[el.dataset.id] ? 'Tersimpan' : 'Simpan'; K.toast(st.saved[el.dataset.id] ? 'Disimpan ke tab Tersimpan' : 'Dihapus dari simpanan'); return; }
    if (a === 'sv-share') {
      const it = itemById(el.dataset.id); if (!it) return; Rekom.record(it, 'share');
      if (it.kind === 'up') { try { const blob = await vGet(it.id); const f = blob && new File([blob], (it.title || 'video').replace(/[^\w-]+/g, '_') + '.' + ((blob.type.split('/')[1] || 'mp4').split(';')[0]), { type: blob.type || 'video/mp4' }); if (f && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: it.title, text: it.title + ' — dibuat di Kunang' }); return; } } catch (err) { if (/abort/i.test(String(err && err.name))) return; } K.toast('Perangkat ini belum bisa membagikan file video'); return; }
      const text = it.kind === 'yt' ? `${it.title || 'Video'}: https://youtu.be/${it.ytId}` : `${it.title}\n\n${it.scenes.map(s => '- ' + ChatKit.plain(s.text)).join('\n')}\n\nBelajar di Kunang`;
      if (navigator.share) navigator.share({ title: it.title || 'Video belajar', text }).catch(() => {}); else navigator.clipboard.writeText(text).then(() => K.toast('Disalin, tinggal tempel')).catch(() => K.toast('Tidak bisa membagikan'));
      return;
    }
    if (a === 'sv-ask') {
      const it = itemById(el.dataset.id); if (!it) return; Rekom.record(it, 'ask');
      const c = D().courses.find(x => x.title === it.subject) || Store.course(D().game.lastCourse) || D().courses[0];
      if (!c) { K.toast('Buat course dulu untuk bertanya ke Nala'); return; }
      finishWatch(); stopAll(); K.go('tutor', { course: c.id });
      setTimeout(() => { const ta = document.getElementById('chatInput'); if (ta) { ta.value = `Jelaskan lebih dalam tentang "${it.title}"${it.kind === 'ks' ? ', mulai dari: ' + ChatKit.plain(it.scenes[0].text) : it.desc ? ' (' + it.desc + ')' : ''}`; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); } }, 400);
      return;
    }
    if (a === 'sv-sound') { sound = !sound; document.querySelectorAll('[data-act="sv-sound"]').forEach(b => { b.innerHTML = `${ICO(sound ? 'bell' : 'x', 24)}<small>${sound ? 'Suara' : 'Bisu'}</small>`; }); if (!sound && window.speechSynthesis) speechSynthesis.cancel(); else { const it = feed[active]; if (it && it.kind === 'ks') narrate(sceneIdx < it.scenes.length ? it.scenes[sceneIdx].text : (it.quiz || {}).q || ''); } return; }
    if (a === 'sv-vsound') { vidSound = !vidSound; document.querySelectorAll('[data-act="sv-vsound"]').forEach(b => { b.innerHTML = `${ICO(vidSound ? 'bell' : 'x', 24)}<small>${vidSound ? 'Suara' : 'Bisu'}</small>`; }); const v = sec && sec.querySelector('.sv-video'); if (v) v.muted = !vidSound; return; }
    if (a === 'sv-next' || a === 'sv-prev') {
      const it = feed[active]; if (!it || it.kind !== 'ks' || !sec || Number(sec.dataset.i) !== active) return;
      if (a === 'sv-next' && sceneIdx >= it.scenes.length) return;
      sceneIdx = Math.max(0, Math.min(it.scenes.length, sceneIdx + (a === 'sv-next' ? 1 : -1))); paused = false; sec.classList.remove('paused'); showScene(sec, it); return;
    }
    if (a === 'sv-quiz') {
      const it = itemById(el.dataset.id); if (!it || !it.quiz || quizState[it.id]) return;
      const j = Number(el.dataset.j), ok = j === it.quiz.answer; quizState[it.id] = true; Rekom.record(it, 'quiz', { ok });
      sec.querySelectorAll('.sv-qo').forEach((b, k) => { b.disabled = true; b.classList.toggle('ok', k === it.quiz.answer); b.classList.toggle('no', k === j && !ok); });
      FX.sfx(ok ? 'correct' : 'wrong');
      if (ok) {
        const r = el.getBoundingClientRect(), dd = D(), today = new Date().toDateString();
        if (dd.settings.svXpDay !== today) { dd.settings.svXpDay = today; dd.settings.svXp = 0; }
        if (dd.settings.svXp < 20) { dd.settings.svXp += 2; Engine.award(2, 0, 'Tebak video'); FX.burst(r.left + r.width / 2, r.top, '+2 XP'); } else FX.burst(r.left + r.width / 2, r.top, 'Benar!');
      }
      return;
    }
    if (a === 'sv-more') {
      const it = itemById(el.dataset.id); if (!it) return;
      const sc = Rekom.score(it, { words: new Set(), weak: new Set() }), likes = Rekom.topInterests(6);
      K.modal(`<h3 class="h-ic">${ICO('sparkle', 20)} Kenapa video ini?</h3>
        <div class="card small">${h(it.why || sc.reasons[0] || 'Dipilih untuk variasi feed-mu.')}</div>
        <div class="ava-sec">Minatmu menurut tontonan</div><div class="sv-int">${likes.length ? likes.map(([t, v]) => `<span style="--w:${Math.min(100, Math.round(v * 10))}%">#${h(t)}</span>`).join('') : '<span class="muted tiny">Belum cukup data. Tonton, suka, dan simpan video supaya feed makin pas.</span>'}</div>
        <div class="grid2" style="margin-top:12px"><button class="btn secondary" data-act="sv-hide" data-id="${it.id}">${ICO('eye', 16)} Tidak tertarik</button>${it.kind === 'up' ? `<button class="btn danger" data-act="sv-del" data-id="${it.id}">${ICO('trash', 16)} Hapus video</button>` : `<button class="btn ghost" data-act="sv-reset">${ICO('refresh', 16)} Atur ulang</button>`}</div>
        <p class="tiny muted" style="margin-top:10px">Rekomendasi dihitung di HP ini dari lama menonton, video yang dilewati, suka, simpan, bagikan, hasil tebak, dan topik yang perlu kamu perkuat.</p>`);
      return;
    }
    if (a === 'sv-hide') {
      const it = itemById(el.dataset.id); Rekom.record(it, 'hide'); K.closeModal(); K.toast('Oke, video seperti ini akan lebih jarang muncul');
      const idx = feed.findIndex(x => x.id === el.dataset.id), s2 = document.querySelector(`.sv-item[data-i="${idx}"]`), nx = s2 && s2.nextElementSibling;
      if (nx) nx.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (a === 'sv-reset') { if (confirm('Atur ulang minat dan riwayat rekomendasi video?')) { Rekom.reset(); K.closeModal(); K.toast('Rekomendasi diatur ulang'); K.go('shorts', { tab: 'fyp' }, { replace: true, dir: 'soft' }); } return; }
    if (a === 'sv-del') {
      if (!confirm('Hapus video ini dari perangkat? Tindakan ini tidak bisa dibatalkan.')) return;
      const id = el.dataset.id; st.uploads = st.uploads.filter(u => u.id !== id); delete st.saved[id]; delete st.liked[id]; Store.save();
      try { await vDel(id); } catch (err) { /* abaikan */ }
      K.closeModal(); K.toast('Video dihapus'); K.go('shorts', { tab }, { replace: true, dir: 'soft' });
      return;
    }
    if (a === 'sv-continue') { const n = sec && sec.nextElementSibling; if (n) n.scrollIntoView({ behavior: 'smooth' }); return; }
    if (a === 'sv-gen') { generate(); return; }
  });
  // Ketuk tengah video = jeda / lanjut.
  document.addEventListener('click', e => {
    if (e.target.closest('button, a, input')) return;
    const up = e.target.closest('.sv-up'); if (up && Number(up.dataset.i) === active) { const v = up.querySelector('.sv-video'); if (!v || !v.src) return; if (v.paused) { v.play().catch(() => {}); up.classList.remove('paused'); } else { v.pause(); up.classList.add('paused'); } return; }
    const p = e.target.closest('.sv-ks .sv-stage'); if (!p) return;
    const sec = p.closest('.sv-item'), it = feed[Number(sec.dataset.i)]; if (!it || Number(sec.dataset.i) !== active || sceneIdx >= it.scenes.length) return;
    paused = !paused; sec.classList.toggle('paused', paused);
    if (paused) { clearTimeout(sceneTimer); if (window.speechSynthesis) speechSynthesis.pause(); } else { if (window.speechSynthesis) speechSynthesis.resume(); showScene(sec, it); }
  });
  document.addEventListener('submit', async e => {
    const f = e.target;
    if (f.dataset.form === 'sv-add-yt') {
      e.preventDefault();
      const url = f.url.value.trim(), id = (url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1];
      if (!id) { K.toast('Tautan YouTube tidak dikenali'); return; }
      const st = S(); if (st.yt.some(y => y.ytId === id)) { K.toast('Video sudah ada di feed'); return; }
      st.yt.unshift({ id: 'yt-' + id, ytId: id, title: 'Video YouTube', subject: '', at: Store.now() }); Store.save();
      K.closeModal(); K.go('shorts', { tab: 'fyp' }, { replace: true, dir: 'soft' }); K.toast('Video ditambahkan ke feed');
    }
    if (f.dataset.form === 'sv-upload') {
      e.preventDefault();
      const p = pendingUpload; if (!p) return;
      const btn = f.querySelector('button.btn'); btn.disabled = true; btn.textContent = 'Menyimpan…';
      const id = 'up' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      try {
        await vPut(id, p.file);
        const st = S();
        st.uploads.unshift({ id, title: Icons.strip(f.title.value.trim()).slice(0, 90) || 'Video tanpa judul', subject: f.subject.value, tags: f.tags.value.split(',').map(x => Icons.strip(x.trim()).replace(/^#/, '')).filter(Boolean).slice(0, 5), desc: Icons.strip(f.desc.value.trim()).slice(0, 300), dur: p.dur || 0, w: p.w || 0, h: p.h || 0, size: p.file.size, thumb: p.thumb, at: Store.now() });
        Store.save(); pendingUpload = null;
        K.closeModal(); K.toast('Video diunggah ke feed-mu'); FX.sfx('correct');
        K.go('shorts', { tab: 'mine' }, { replace: true, dir: 'soft' });
      } catch (err) { btn.disabled = false; btn.textContent = 'Unggah ke feed'; K.toast('Gagal menyimpan video: ' + (err.message || 'penyimpanan penuh'), 5000); }
    }
  });
  // Navigasi keyboard di laptop saat menonton video pendek.
  document.addEventListener('keydown', e => {
    if (K.route.name !== 'shorts') return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) return;
    const modal = document.getElementById('modal');
    if (modal && !modal.hidden) return;
    const sec = document.querySelector(`.sv-item[data-i="${active}"]`);
    if (e.key === 'ArrowDown' && sec && sec.nextElementSibling) { e.preventDefault(); sec.nextElementSibling.scrollIntoView({ behavior: 'smooth' }); }
    else if (e.key === 'ArrowUp' && sec && sec.previousElementSibling) { e.preventDefault(); sec.previousElementSibling.scrollIntoView({ behavior: 'smooth' }); }
    else if (e.key === 'ArrowRight' && sec) { const b = sec.querySelector('.sv-tapR'); b && b.click(); }
    else if (e.key === 'ArrowLeft' && sec) { const b = sec.querySelector('.sv-tapL'); b && b.click(); }
    else if (e.key === ' ' && sec) { e.preventDefault(); const st = sec.querySelector('.sv-stage') || sec; st.click(); }
  });

  // Keluar dari halaman video: hentikan pemutaran dan catat tontonan terakhir.
  window.addEventListener('kunang:route', e => { if (e.detail !== 'shorts' && active !== -1) { finishWatch(); stopAll(); active = -1; if (io) io.disconnect(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(sceneTimer); if (window.speechSynthesis) speechSynthesis.cancel(); document.querySelectorAll('.sv-video').forEach(v => v.pause()); } });

  K.VIEWS.shorts = view;
  window.Shorts = { get feed() { return feed; }, get pool() { return pool; }, generate, vGet };
})();
