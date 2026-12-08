/* Kunang — Video pendek belajar (geser vertikal ala media sosial).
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

  const S = () => { const d = D(); d.shorts = d.shorts || { items: [], liked: {}, saved: {}, seen: {}, yt: [], genDay: '', genCount: 0 }; return d.shorts; };
  let feed = null, active = -1, sceneTimer = null, sceneIdx = 0, paused = false, watched = 0, genBusy = false, sound = false, io = null, quizState = {};

  function buildFeed(tab) {
    const st = S();
    const yts = st.yt.map(y => Object.assign({ kind: 'yt' }, y));
    D().courses.forEach(c => c.materials.filter(m => m.type === 'youtube' && m.meta && m.meta.videoId || (m.type === 'youtube' && m.url)).forEach(m => { const id = (m.meta && m.meta.videoId) || ((String(m.url).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1]); if (id && !yts.some(y => y.ytId === id)) yts.push({ kind: 'yt', id: 'yt-' + id, ytId: id, title: m.title, subject: c.title }); }));
    let list = st.items.concat(STARTER).map(x => Object.assign({ kind: 'ks' }, x));
    // Selang-seling: belum ditonton dulu, video YouTube disisipkan tiap 4 item.
    list.sort((a, b) => (st.seen[a.id] ? 1 : 0) - (st.seen[b.id] ? 1 : 0));
    yts.forEach((y, i) => list.splice(Math.min(list.length, 2 + i * 4), 0, y));
    if (tab === 'saved') list = list.filter(x => st.saved[x.id]);
    return list;
  }

  /* ---------------- Render ---------------- */
  function itemHTML(it, i) {
    if (it.kind === 'brk') return `<section class="sv-item sv-break" data-i="${i}"><div class="sv-brk">${Art.mascot(120, 'sleep')}<h2>Sudah ${it.n} video, keren!</h2><p>Istirahatkan mata sebentar, atau kunci ilmunya dengan kuis singkat.</p><div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn" data-act="go" data-to="learn">${ICO('quiz', 18)} Ke kuis</button><button class="btn secondary" data-act="sv-continue">Lanjut nonton</button></div></div></section>`;
    if (it.kind === 'end') return `<section class="sv-item sv-break" data-i="${i}"><div class="sv-brk">${Art.mascot(110, genBusy ? 'read' : 'think')}<h2>${genBusy ? 'Nala sedang membuat video baru…' : AI.ready() ? 'Mau video lagi?' : 'Aktifkan AI untuk video tanpa batas'}</h2><p>${AI.ready() ? 'Video baru dibuat dari course dan topik yang sedang kamu pelajari.' : 'Tanpa AI, kamu tetap bisa menambah video YouTube sendiri.'}</p>${genBusy ? '<div class="dots" style="margin:auto"></div>' : AI.ready() ? `<button class="btn" data-act="sv-gen">${ICO('sparkle', 18)} Buat 5 video</button>` : `<button class="btn" data-act="go" data-to="aiSettings">${ICO('key', 18)} Pengaturan AI</button>`}</div></section>`;
    const st = S();
    const rail = `<div class="sv-rail">
        <button class="sv-act ${st.liked[it.id] ? 'on' : ''}" data-act="sv-like" data-id="${it.id}" aria-label="Suka">${ICO('heart', 28)}<small>${st.liked[it.id] ? 'Disukai' : 'Suka'}</small></button>
        <button class="sv-act ${st.saved[it.id] ? 'on' : ''}" data-act="sv-save" data-id="${it.id}" aria-label="Simpan">${ICO('pin', 26)}<small>${st.saved[it.id] ? 'Tersimpan' : 'Simpan'}</small></button>
        <button class="sv-act" data-act="sv-share" data-id="${it.id}" aria-label="Bagikan">${ICO('send', 26)}<small>Bagikan</small></button>
        <button class="sv-act" data-act="sv-ask" data-id="${it.id}" aria-label="Tanya Nala">${ICO('chat', 26)}<small>Tanya</small></button>
        ${it.kind === 'ks' ? `<button class="sv-act" data-act="sv-sound" aria-label="Suara narasi">${ICO(sound ? 'bell' : 'x', 24)}<small>${sound ? 'Suara' : 'Bisu'}</small></button>` : ''}
      </div>`;
    if (it.kind === 'yt') return `<section class="sv-item sv-yt" data-i="${i}" data-id="${it.id}"><div class="sv-frame" data-yt="${h(it.ytId)}"><div class="sv-yt-ph">${ICO('video', 48)}<small>Memuat video…</small></div></div>${rail}
      <div class="sv-meta"><b>@youtube</b><div class="sv-title">${h(it.title || 'Video YouTube')}</div>${it.subject ? `<div class="sv-tags">#${h(String(it.subject).toLowerCase().replace(/\s+/g, ''))}</div>` : ''}</div></section>`;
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
      <div class="sv-meta"><div class="sv-host">${hostArt}<b>@${h(hostName)}</b></div><div class="sv-title">${h(it.title)}</div><div class="sv-tags">${(it.tags || [it.subject]).filter(Boolean).slice(0, 3).map(t => '#' + h(String(t).toLowerCase().replace(/\s+/g, ''))).join(' ')}</div></div>
    </section>`;
  }

  function view(rp) {
    const tab = (rp && rp.tab) || 'fyp';
    stopAll(); active = -1;
    feed = buildFeed(tab);
    if (tab === 'fyp') { const out = []; feed.forEach((x, i) => { out.push(x); if ((i + 1) % BREAK_EVERY === 0) out.push({ kind: 'brk', n: i + 1 }); }); out.push({ kind: 'end' }); feed = out; }
    return {
      title: 'Video', noTop: true,
      html: `<div class="sv-shell">
        <div class="sv-top"><div class="sv-tabs"><button class="${tab === 'fyp' ? 'on' : ''}" data-act="sv-tab" data-t="fyp">Untukmu</button><button class="${tab === 'saved' ? 'on' : ''}" data-act="sv-tab" data-t="saved">Tersimpan</button></div>
          <button class="sv-add" data-act="sv-add" aria-label="Tambah video YouTube">${ICO('plus', 20)}</button></div>
        <div class="sv-feed" id="svFeed">${feed.length ? feed.map(itemHTML).join('') : `<section class="sv-item sv-break"><div class="sv-brk">${Art.mascot(100, 'think')}<h2>Belum ada video tersimpan</h2><p>Ketuk ikon simpan saat menonton.</p></div></section>`}</div></div>`,
      after: setupFeed,
    };
  }

  /* ---------------- Pemutaran ---------------- */
  function setupFeed() {
    const root = document.getElementById('svFeed'); if (!root) return;
    if (io) io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > 0.6) activate(Number(e.target.dataset.i)); }), { root, threshold: [0.6] });
    root.querySelectorAll('.sv-item').forEach(x => io.observe(x));
    if (window.ChatKit && !window.katex && /\$/.test(root.textContent)) ChatKit.loadKatex().then(() => { if (K.route.name === 'shorts') { const keep = active; K.pendingAnim = null; K.render(); setTimeout(() => { const el = document.querySelector(`.sv-item[data-i="${keep}"]`); if (el) el.scrollIntoView({ block: 'start' }); }, 30); } }).catch(() => {});
  }
  function stopAll() {
    clearTimeout(sceneTimer); sceneTimer = null;
    if (window.speechSynthesis) speechSynthesis.cancel();
    document.querySelectorAll('.sv-frame iframe').forEach(f => { f.parentNode.innerHTML = `<div class="sv-yt-ph">${ICO('video', 48)}</div>`; });
  }
  function activate(i) {
    if (i === active) return;
    stopAll(); active = i; paused = false;
    const it = feed[i], el = document.querySelector(`.sv-item[data-i="${i}"]`); if (!it || !el) return;
    document.querySelectorAll('.sv-item.playing').forEach(x => x.classList.remove('playing', 'paused'));
    el.classList.add('playing');
    if (it.kind === 'ks' || it.kind === 'yt') { const st = S(); if (!st.seen[it.id]) { st.seen[it.id] = Date.now(); Store.save(); } watched++; }
    if (it.kind === 'ks') { sceneIdx = 0; showScene(el, it); }
    if (it.kind === 'yt') { const fr = el.querySelector('.sv-frame'); fr.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(it.ytId)}?autoplay=1&mute=1&playsinline=1&loop=1&playlist=${encodeURIComponent(it.ytId)}&rel=0&modestbranding=1" title="${h(it.title || 'Video')}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`; }
    if (it.kind === 'end' && AI.ready() && !genBusy) generate();
    // Siapkan video berikutnya bila hampir habis.
    if (AI.ready() && !genBusy && feed.length - i <= 3 && feed.some(x => x.kind === 'end')) generate();
  }
  function showScene(el, it) {
    clearTimeout(sceneTimer);
    const k = sceneIdx, last = it.scenes.length;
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
    if (st.genCount >= GEN_PER_DAY) { K.toast('Batas video baru hari ini tercapai. Saatnya latihan kuis!'); return; }
    genBusy = true; refreshEnd();
    const cs = D().courses, weak = Engine.gaps().slice(0, 4).map(g => g.course.title + ': ' + g.topic.title);
    const topics = cs.flatMap(c => c.topics.slice(0, 12).map(t => c.title + ': ' + t.title)).slice(0, 30);
    const seenTitles = st.items.slice(-30).map(x => x.title);
    try {
      const r = await AI.json({
        maxTokens: 6000,
        system: `Kamu kreator video belajar super singkat di aplikasi Kunang (gaya video vertikal media sosial). Tiap video 3-5 adegan, tiap adegan maksimal 130 karakter, adegan pertama berupa hook yang memancing rasa ingin tahu. Isi harus akurat secara ilmiah; jangan mengarang fakta. Bahasa Indonesia santai tapi sopan, tanpa emoji. Rumus pakai LaTeX $...$. Akhiri dengan 1 soal tebak 3 opsi.`,
        messages: [{ role: 'user', content: `${K.learnerProfile()}\nTopik yang sedang dipelajari:\n${topics.join('\n') || '(belum ada course — pilih topik pengetahuan umum SMA yang menarik)'}\n${weak.length ? 'Topik yang perlu diperkuat (prioritaskan):\n' + weak.join('\n') : ''}\nHindari judul yang sudah ada: ${seenTitles.join('; ') || '-'}\nBuat 5 video. Skema JSON: {"shorts":[{"title":"...","subject":"Matematika/Fisika/...","tags":["..."],"scenes":[{"text":"...","big":"kata kunci/rumus singkat (opsional)"}],"quiz":{"q":"...","options":["a","b","c"],"answer":0}}]}` }],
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
      if (K.route.name === 'shorts' && add.length) appendItems(add);
      else refreshEnd();
    } catch (e) { genBusy = false; refreshEnd(); K.toast('Gagal membuat video: ' + (e.message || e), 4000); }
  }
  function appendItems(add) {
    const root = document.getElementById('svFeed'); if (!root) return;
    const endIdx = feed.findIndex(x => x.kind === 'end'), endEl = root.querySelector(`.sv-item[data-i="${endIdx}"]`);
    feed.splice(endIdx, 0, ...add.map(x => Object.assign({ kind: 'ks' }, x)));
    // Nomor ulang: render ulang bagian akhir feed tanpa mengganggu yang sedang diputar.
    const tmp = document.createElement('div'); tmp.innerHTML = feed.slice(endIdx).map((x, j) => itemHTML(x, endIdx + j)).join('');
    if (endEl) endEl.remove();
    [...tmp.children].forEach(n => { root.appendChild(n); io.observe(n); });
    if (window.ChatKit && !window.katex && /\$/.test(tmp.textContent)) ChatKit.loadKatex().catch(() => {});
  }
  function refreshEnd() {
    const i = feed ? feed.findIndex(x => x.kind === 'end') : -1, el = document.querySelector(`.sv-item[data-i="${i}"]`);
    if (el) { const tmp = document.createElement('div'); tmp.innerHTML = itemHTML(feed[i], i); el.replaceWith(tmp.firstElementChild); io && io.observe(document.querySelector(`.sv-item[data-i="${i}"]`)); }
  }

  /* ---------------- Interaksi ---------------- */
  const itemById = id => feed && feed.find(x => x.id === id);
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act^="sv-"]'); if (!el) return;
    const a = el.dataset.act, st = S(), sec = el.closest('.sv-item');
    if (a === 'sv-tab') return K.go('shorts', { tab: el.dataset.t }, { replace: true, dir: 'soft' });
    if (a === 'sv-like') { st.liked[el.dataset.id] = !st.liked[el.dataset.id]; Store.save(); el.classList.toggle('on', !!st.liked[el.dataset.id]); el.querySelector('small').textContent = st.liked[el.dataset.id] ? 'Disukai' : 'Suka'; if (st.liked[el.dataset.id]) { const r = el.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top, ''); FX.sfx('tap'); } return; }
    if (a === 'sv-save') { st.saved[el.dataset.id] = !st.saved[el.dataset.id]; Store.save(); el.classList.toggle('on', !!st.saved[el.dataset.id]); el.querySelector('small').textContent = st.saved[el.dataset.id] ? 'Tersimpan' : 'Simpan'; K.toast(st.saved[el.dataset.id] ? 'Disimpan ke tab Tersimpan' : 'Dihapus dari simpanan'); return; }
    if (a === 'sv-share') {
      const it = itemById(el.dataset.id); if (!it) return;
      const text = it.kind === 'yt' ? `${it.title || 'Video'}: https://youtu.be/${it.ytId}` : `${it.title}\n\n${it.scenes.map(s => '- ' + ChatKit.plain(s.text)).join('\n')}\n\nBelajar di Kunang`;
      if (navigator.share) navigator.share({ title: it.title || 'Video belajar', text }).catch(() => {}); else navigator.clipboard.writeText(text).then(() => K.toast('Disalin, tinggal tempel')).catch(() => K.toast('Tidak bisa membagikan'));
      return;
    }
    if (a === 'sv-ask') {
      const it = itemById(el.dataset.id); if (!it) return;
      const c = D().courses.find(x => x.title === it.subject) || Store.course(D().game.lastCourse) || D().courses[0];
      if (!c) { K.toast('Buat course dulu untuk bertanya ke Nala'); return; }
      stopAll(); K.go('tutor', { course: c.id, ask: `Jelaskan lebih dalam: "${it.title}"` });
      setTimeout(() => { const ta = document.getElementById('chatInput'); if (ta) { ta.value = `Jelaskan lebih dalam tentang "${it.title}"${it.kind === 'ks' ? ', mulai dari: ' + ChatKit.plain(it.scenes[0].text) : ''}`; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); } }, 400);
      return;
    }
    if (a === 'sv-sound') { sound = !sound; el.innerHTML = `${ICO(sound ? 'bell' : 'x', 24)}<small>${sound ? 'Suara' : 'Bisu'}</small>`; document.querySelectorAll('[data-act="sv-sound"]').forEach(b => { b.innerHTML = el.innerHTML; }); if (!sound && window.speechSynthesis) speechSynthesis.cancel(); else { const it = feed[active]; if (it && it.kind === 'ks') narrate(sceneIdx < it.scenes.length ? it.scenes[sceneIdx].text : (it.quiz || {}).q || ''); } return; }
    if (a === 'sv-next' || a === 'sv-prev') {
      const it = feed[active]; if (!it || it.kind !== 'ks' || !sec || Number(sec.dataset.i) !== active) return;
      if (a === 'sv-next' && sceneIdx >= it.scenes.length) { // tap kanan di akhir: buka/tutup jeda
        return;
      }
      sceneIdx = Math.max(0, Math.min(it.scenes.length, sceneIdx + (a === 'sv-next' ? 1 : -1))); paused = false; sec.classList.remove('paused'); showScene(sec, it); return;
    }
    if (a === 'sv-quiz') {
      const it = itemById(el.dataset.id); if (!it || !it.quiz || quizState[it.id]) return;
      const j = Number(el.dataset.j), ok = j === it.quiz.answer; quizState[it.id] = true;
      sec.querySelectorAll('.sv-qo').forEach((b, k) => { b.disabled = true; b.classList.toggle('ok', k === it.quiz.answer); b.classList.toggle('no', k === j && !ok); });
      FX.sfx(ok ? 'correct' : 'wrong');
      if (ok) {
        const r = el.getBoundingClientRect(), dd = D(), today = new Date().toDateString();
        if (dd.settings.svXpDay !== today) { dd.settings.svXpDay = today; dd.settings.svXp = 0; }
        if (dd.settings.svXp < 20) { dd.settings.svXp += 2; Engine.award(2, 0, 'Tebak video'); FX.burst(r.left + r.width / 2, r.top, '+2 XP'); } else FX.burst(r.left + r.width / 2, r.top, 'Benar!');
      }
      return;
    }
    if (a === 'sv-continue') { const n = sec && sec.nextElementSibling; if (n) n.scrollIntoView({ behavior: 'smooth' }); return; }
    if (a === 'sv-gen') { generate(); return; }
    if (a === 'sv-add') {
      K.modal(`<h3 class="h-ic">${ICO('video', 20)} Tambah video YouTube</h3><p class="muted small">Tempel tautan YouTube Shorts atau video biasa. Video diputar di feed (tanpa suara di awal).</p>
        <form data-form="sv-add"><input name="url" placeholder="https://youtube.com/shorts/..." required><input name="title" placeholder="Judul (opsional)" maxlength="90" style="margin-top:6px"><input name="subject" placeholder="Mata pelajaran (opsional)" maxlength="40" style="margin-top:6px">
        <div class="row" style="margin-top:12px"><button class="btn grow">Tambahkan</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>
        <a class="btn small ghost block" style="margin-top:8px" href="https://www.youtube.com/results?search_query=${encodeURIComponent('shorts belajar ' + ((D().courses[0] || {}).title || 'matematika'))}" target="_blank" rel="noopener">${ICO('search', 16)} Cari Shorts edukasi di YouTube</a>`);
      return;
    }
  });
  // Ketuk area tengah video = jeda / lanjut.
  document.addEventListener('click', e => {
    const p = e.target.closest('.sv-ks .sv-stage'); if (!p || e.target.closest('button')) return;
    const sec = p.closest('.sv-item'), it = feed && feed[Number(sec.dataset.i)]; if (!it || Number(sec.dataset.i) !== active || sceneIdx >= it.scenes.length) return;
    paused = !paused; sec.classList.toggle('paused', paused);
    if (paused) { clearTimeout(sceneTimer); if (window.speechSynthesis) speechSynthesis.pause(); } else { if (window.speechSynthesis) speechSynthesis.resume(); showScene(sec, it); }
  });
  document.addEventListener('submit', e => {
    const f = e.target; if (f.dataset.form !== 'sv-add') return;
    e.preventDefault();
    const url = f.url.value.trim(), id = (url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1];
    if (!id) { K.toast('Tautan YouTube tidak dikenali'); return; }
    const st = S(); if (st.yt.some(y => y.ytId === id)) { K.toast('Video sudah ada di feed'); return; }
    st.yt.unshift({ id: 'yt-' + id, ytId: id, title: f.title.value.trim() || 'Video YouTube', subject: f.subject.value.trim(), at: Store.now() }); Store.save();
    K.closeModal(); K.go('shorts', { tab: 'fyp' }, { replace: true, dir: 'soft' }); K.toast('Video ditambahkan');
  });
  // Keluar dari halaman video: hentikan pemutaran.
  window.addEventListener('kunang:route', e => { if (e.detail !== 'shorts' && active !== -1) { stopAll(); active = -1; if (io) io.disconnect(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(sceneTimer); if (window.speechSynthesis) speechSynthesis.cancel(); } });

  K.VIEWS.shorts = view;
  window.Shorts = { get feed() { return feed; }, generate };
})();
