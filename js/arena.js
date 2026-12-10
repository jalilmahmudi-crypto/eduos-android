/* Kunang — Arena: adu cepat & tepat antar pemain (ala olimpiade).
   - Lawan bot (sahabat satwa) dengan tingkat kemampuan berbeda.
   - Main bareng di satu HP (bergantian / "oper HP"), 2–8 pemain, boleh dicampur bot.
   - Materi bebas (mata pelajaran, mata kuliah, topik course), jenjang, tingkat (sampai gaya OSN),
     bentuk soal (pilihan ganda, benar/salah, isian), jumlah soal, dan waktu per soal.
   - Papan peringkat disimpan di perangkat. PvP online antar-HP butuh server (belum tersedia). */
(function () {
  const K = window.KUI; if (!K) return;
  const { h, ICO } = K;
  const D = () => K.D();
  const rnd = (a, b) => a + Math.random() * (b - a);
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  const mdx = x => window.ChatKit ? ChatKit.inline(String(x == null ? '' : x)) : h(x);
  const LEVELS = [['sd', 'SD'], ['smp', 'SMP'], ['sma', 'SMA/SMK'], ['kuliah', 'Kuliah'], ['umum', 'Umum']];
  const DIFFS = [['mudah', 'Mudah'], ['sedang', 'Sedang'], ['sulit', 'Sulit'], ['osn', 'Olimpiade (OSN)']];
  const TYPES = [['mc', 'Pilihan ganda'], ['tf', 'Benar/Salah'], ['isian', 'Isian singkat']];
  const BOTS = [['pemula', 'Pemula', 0.45], ['jago', 'Jago', 0.68], ['juara', 'Juara', 0.86]];
  const SUBJECTS = ['Matematika', 'Fisika', 'Kimia', 'Biologi', 'Bahasa Indonesia', 'Bahasa Inggris', 'Sejarah', 'Geografi', 'Ekonomi', 'Informatika', 'Pengetahuan Umum'];

  /* Paket contoh (tanpa AI) — fakta umum yang mapan. */
  const DEMO = [
    { type: 'mc', prompt: 'Hasil dari $12 \\times 11$ adalah …', options: ['121', '132', '144', '122'], answer: 1, explanation: '$12 \\times 11 = 120 + 12 = 132$.' },
    { type: 'tf', prompt: 'Air murni pada tekanan 1 atm mendidih pada suhu 100 °C.', answer: 'benar', explanation: 'Titik didih air murni pada 1 atm adalah 100 °C.' },
    { type: 'mc', prompt: 'Organel sel tumbuhan tempat berlangsungnya fotosintesis adalah …', options: ['Mitokondria', 'Kloroplas', 'Ribosom', 'Vakuola'], answer: 1, explanation: 'Fotosintesis terjadi di kloroplas yang mengandung klorofil.' },
    { type: 'isian', prompt: 'Berapakah nilai $x$ jika $2x + 6 = 20$?', answer: '7', accept: ['x=7'], explanation: '$2x = 14$, jadi $x = 7$.' },
    { type: 'mc', prompt: 'Planet terbesar di tata surya adalah …', options: ['Saturnus', 'Bumi', 'Jupiter', 'Neptunus'], answer: 2, explanation: 'Jupiter adalah planet terbesar di tata surya.' },
    { type: 'tf', prompt: 'Bilangan 51 adalah bilangan prima.', answer: 'salah', explanation: '$51 = 3 \\times 17$, jadi bukan prima.' },
    { type: 'mc', prompt: 'Rumus kimia air adalah …', options: ['$CO_2$', '$H_2O$', '$O_2$', '$NaCl$'], answer: 1, explanation: 'Air tersusun dari 2 atom hidrogen dan 1 atom oksigen.' },
    { type: 'isian', prompt: 'Sisi miring segitiga siku-siku dengan sisi tegak 6 dan 8 adalah …', answer: '10', explanation: '$\\sqrt{6^2 + 8^2} = \\sqrt{100} = 10$.' },
    { type: 'mc', prompt: 'Satuan SI untuk gaya adalah …', options: ['Joule', 'Watt', 'Newton', 'Pascal'], answer: 2, explanation: 'Gaya diukur dalam newton (N).' },
    { type: 'tf', prompt: 'Proklamasi kemerdekaan Indonesia dibacakan pada 17 Agustus 1945.', answer: 'benar', explanation: 'Proklamasi dibacakan pada 17 Agustus 1945 di Jakarta.' },
    { type: 'mc', prompt: 'Sinonim kata "cerdas" adalah …', options: ['Pandai', 'Lambat', 'Malas', 'Ragu'], answer: 0, explanation: '"Pandai" bermakna sama dengan "cerdas".' },
    { type: 'isian', prompt: 'Berapakah $15\\%$ dari 200?', answer: '30', explanation: '$0{,}15 \\times 200 = 30$.' },
    { type: 'mc', prompt: 'Lapisan atmosfer tempat sebagian besar cuaca terjadi adalah …', options: ['Stratosfer', 'Troposfer', 'Mesosfer', 'Termosfer'], answer: 1, explanation: 'Cuaca terjadi di troposfer, lapisan terbawah atmosfer.' },
    { type: 'tf', prompt: 'Jumlah sudut dalam segitiga adalah 360°.', answer: 'salah', explanation: 'Jumlah sudut dalam segitiga adalah 180°.' },
    { type: 'mc', prompt: 'Kunang-kunang menghasilkan cahaya melalui proses …', options: ['Fotosintesis', 'Bioluminesensi', 'Fluoresensi listrik', 'Pembakaran'], answer: 1, explanation: 'Cahaya kunang-kunang berasal dari reaksi kimia luciferin–luciferase (bioluminesensi).' },
  ];

  let ar = null, tickInt = null, botTimers = [];
  const cfgDefault = () => Object.assign({ mode: 'bot', subject: 'Matematika', topicText: '', courseId: '', level: 'sma', diff: 'sedang', types: ['mc', 'tf', 'isian'], n: 10, secs: 20, bots: 3, botSkill: 'jago', humans: [], src: 'ai' }, (D().settings || {}).arenaCfg || {});
  const arenaData = () => { const d = D(); d.arena = d.arena || { board: [], matches: 0 }; return d.arena; };

  /* ---------------- Tampilan ---------------- */
  function setupView() {
    const c = cfgDefault(), me = D().profile, courses = D().courses;
    const humans = c.humans.length ? c.humans : [];
    return `<div class="ar-hero"><div class="ar-hero-art">${Art.mascot(70, 'proud')}${Avatars.svg({ role: 'komodo' }, 54)}${Avatars.svg({ role: 'harimau' }, 54)}</div>
        <div><div class="rb-kicker" style="color:var(--nyala)">Arena Kunang</div><h1>Adu cepat & tepat</h1><p class="muted small" style="margin:0">Tantang bot sahabat satwa atau teman di satu HP. Soal bisa sampai level olimpiade.</p></div></div>
      <div class="ar-layout">
      <form class="card ar-form" data-form="arena-setup">
        <div class="ar-modes">${[['bot', 'swords', 'Lawan bot', 'Kamu vs sahabat satwa'], ['local', 'users', 'Main bareng', '2–8 pemain, oper HP'], ['online', 'globe', 'Online', 'Segera hadir']].map(([k, ic, l, sub]) => `<label class="ar-mode ${k === 'online' ? 'off' : ''}"><input type="radio" name="mode" value="${k}" ${c.mode === k ? 'checked' : ''} ${k === 'online' ? 'disabled' : ''}><span>${ICO(ic, 22)}<b>${l}</b><small>${sub}</small></span></label>`).join('')}</div>
        <label>Materi</label>
        <select name="subject">${courses.map(x => `<option value="course:${x.id}" ${c.subject === 'course:' + x.id ? 'selected' : ''}>Course: ${h(x.title)}</option>`).join('')}${SUBJECTS.map(x => `<option ${c.subject === x ? 'selected' : ''}>${x}</option>`).join('')}<option value="custom" ${c.subject === 'custom' ? 'selected' : ''}>Topik lain (tulis sendiri)…</option></select>
        <input name="topicText" placeholder="Topik spesifik (opsional), mis. Kinematika, Teks eksposisi, Basis data" value="${h(c.topicText)}" maxlength="120" style="margin-top:6px">
        <div class="grid2"><div><label>Jenjang</label><select name="level">${LEVELS.map(([k, l]) => `<option value="${k}" ${c.level === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
          <div><label>Tingkat</label><select name="diff">${DIFFS.map(([k, l]) => `<option value="${k}" ${c.diff === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
        <label>Bentuk soal</label><div class="row wrap">${TYPES.map(([k, l]) => `<label class="chip check"><input type="checkbox" name="types" value="${k}" ${c.types.includes(k) ? 'checked' : ''}> ${l}</label>`).join('')}</div>
        <div class="grid2"><div><label>Jumlah soal</label><select name="n">${[5, 10, 15, 20].map(x => `<option ${c.n === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
          <div><label>Waktu per soal</label><select name="secs">${[10, 15, 20, 30, 45, 60].map(x => `<option value="${x}" ${c.secs === x ? 'selected' : ''}>${x} detik</option>`).join('')}</select></div></div>
        <div class="ar-sub" data-show="bot local"><div class="grid2"><div><label>Jumlah bot</label><select name="bots">${[0, 1, 2, 3, 4, 5, 6, 7].map(x => `<option ${c.bots === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
          <div><label>Kemampuan bot</label><select name="botSkill">${BOTS.map(([k, l]) => `<option value="${k}" ${c.botSkill === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div></div>
        <div class="ar-sub" data-show="local"><label>Pemain manusia (selain kamu)</label>
          <div id="arHumans">${(humans.length ? humans : ['Teman 1']).map((n, i) => humanRow(n, i)).join('')}</div>
          <button type="button" class="btn small ghost" data-act="ar-add-human">${ICO('plus', 16)} Tambah pemain</button></div>
        <label class="chip check" style="margin-top:12px"><input type="checkbox" name="demo" ${c.src === 'demo' ? 'checked' : ''}> Pakai paket soal contoh (tanpa AI)</label>
        <button class="btn block pill" style="margin-top:14px">${ICO('swords', 18)} Mulai adu</button>
        <p class="tiny muted" style="margin:8px 0 0">PvP online antar-HP membutuhkan server dan belum tersedia. Main bareng memakai satu HP secara bergantian.</p>
      </form>
      <div class="ar-board-col">${boardHTML()}</div>
      </div>`;
  }
  const humanRow = (n, i) => `<div class="row ar-human"><span class="avatar sm av-${['sunset', 'mint', 'berry', 'ember', 'galaxy', 'lime', 'ocean'][i % 7]} has-char">${Avatars.svg({ role: Avatars.ROLES.filter(r => r.group === 'adat')[i % 8].id, hair: ['short', 'long', 'hijab'][i % 3], skin: i % 4 })}</span><input name="human" value="${h(n)}" maxlength="20" placeholder="Nama pemain"><button type="button" class="icon-btn" data-act="ar-del-human" aria-label="Hapus pemain">${ICO('x', 16)}</button></div>`;

  function boardHTML() {
    const A = arenaData(), wk = Date.now() - 7 * 864e5;
    const tab = (K.route.p && K.route.p.board) || 'all';
    const rows = A.board.filter(r => tab !== 'week' || new Date(r.at).getTime() >= wk).slice().sort((a, b) => b.score - a.score).slice(0, 10);
    const me = A.board.filter(r => r.me);
    return `<div class="section-head"><h2>${ICO('trophy', 18)} Papan peringkat</h2><div class="seg-mini"><button class="${tab === 'all' ? 'on' : ''}" data-act="ar-board" data-b="all">Semua</button><button class="${tab === 'week' ? 'on' : ''}" data-act="ar-board" data-b="week">Minggu ini</button></div></div>
      ${me.length ? `<div class="ar-mystats"><span>${ICO('swords', 15)} <b>${me.length}</b> laga</span><span>${ICO('crown', 15)} <b>${me.filter(r => r.place === 1).length}</b> juara</span><span>${ICO('star', 15)} rekor <b>${Math.max(...me.map(r => r.score)).toLocaleString('id-ID')}</b></span></div>` : ''}
      <div class="card ar-board">${rows.length ? rows.map((r, i) => `<div class="ar-row ${r.me ? 'me' : ''}"><b class="ar-rank r${i + 1}">${i + 1}</b>${avaHTML(r.ava, 'sm')}<div class="grow"><b>${h(r.name)}</b><div class="tiny muted">${h(r.subject)} · ${h(r.diffLabel)} · ${r.correct}/${r.total} benar</div></div><b class="ar-pts">${r.score.toLocaleString('id-ID')}</b></div>`).join('') : `<div class="empty small">Belum ada laga. Main sekali untuk masuk papan peringkat.</div>`}</div>`;
  }
  function avaHTML(ava, cls) {
    if (!ava) return Icons.avatar(D().profile, cls);
    if (ava.me) return Icons.avatar(D().profile, cls);
    return `<span class="avatar ${cls || ''} av-${ava.bg || 'ocean'} has-char">${Avatars.svg(ava)}</span>`;
  }

  /* ---------------- Mulai laga ---------------- */
  async function start(cfg) {
    const me = D().profile;
    const players = [{ id: 'me', name: me.name || 'Kamu', kind: 'human', ava: { me: true } }];
    if (cfg.mode === 'local') cfg.humans.filter(Boolean).slice(0, 7).forEach((n, i) => players.push({ id: 'h' + i, name: n, kind: 'human', ava: { role: Avatars.ROLES.filter(r => r.group === 'adat')[i % 8].id, hair: ['short', 'long', 'hijab'][i % 3], skin: i % 4, bg: ['sunset', 'mint', 'berry', 'ember', 'galaxy', 'lime', 'ocean'][i % 7] } }));
    const animals = shuffle(Avatars.animals());
    const skill = (BOTS.find(b => b[0] === cfg.botSkill) || BOTS[1])[2];
    if (cfg.duel) players.push({ id: 'b0', name: cfg.duel.name + ' · Penjaga', kind: 'bot', ava: { role: cfg.duel.role, bg: 'mint' }, acc: cfg.duel.acc });
    else for (let i = 0; i < Math.min(cfg.bots, 8 - players.length); i++) { const a = animals[i % animals.length]; players.push({ id: 'b' + i, name: a.name + ' (' + (BOTS.find(b => b[0] === cfg.botSkill) || BOTS[1])[1] + ')', kind: 'bot', ava: { role: a.id, bg: ['aurora', 'ocean', 'mint', 'sunset', 'berry', 'ember', 'galaxy', 'lime'][i % 8] }, acc: Math.max(0.15, Math.min(0.95, skill - (cfg.diff === 'osn' ? 0.15 : cfg.diff === 'sulit' ? 0.08 : cfg.diff === 'mudah' ? -0.06 : 0) + rnd(-0.06, 0.06))) }); }
    if (players.length < 2) { K.toast('Tambahkan minimal 1 lawan (bot atau pemain).'); return; }
    players.forEach(p => Object.assign(p, { score: 0, correct: 0, streak: 0, best: 0 }));
    ar = { phase: 'loading', cfg, players, questions: [], qi: 0, answers: [], humanOrder: players.filter(p => p.kind === 'human').map(p => p.id), turn: 0 };
    K.go('arena');
    try {
      let qs;
      if (cfg.src === 'demo' || !AI.ready()) {
        if (cfg.src !== 'demo') K.toast('AI belum aktif — memakai paket soal contoh.');
        qs = shuffle(DEMO).filter(q => cfg.types.includes(q.type)).slice(0, cfg.n);
        if (!qs.length) qs = shuffle(DEMO).slice(0, cfg.n);
      } else qs = await genQuestions(cfg);
      ar.questions = qs; ar.answers = qs.map(() => ({}));
      ar.phase = ar.humanOrder.length > 1 ? 'pass' : 'question';
      if (ar.phase === 'question') beginQuestion();
    } catch (e) { ar.phase = 'error'; ar.error = e; }
    rerender();
  }
  async function genQuestions(cfg) {
    let subj = cfg.subject, ctx = '';
    if (subj.startsWith('course:')) { const c = Store.course(subj.slice(7)); if (c) { subj = c.title; ctx = '\n\nKonteks course (pakai sebagai sumber utama bila relevan):\n' + K.courseContext(c).slice(0, 20000); } }
    if (subj === 'custom') subj = cfg.topicText || 'Pengetahuan umum';
    const lvl = (LEVELS.find(l => l[0] === cfg.level) || LEVELS[2])[1], diff = (DIFFS.find(d => d[0] === cfg.diff) || DIFFS[1])[1];
    const res = await AI.json({
      maxTokens: 9000,
      system: `Kamu pembuat soal lomba di aplikasi Kunang. Soal harus akurat, jelas, satu jawaban benar, dan bisa dijawab dalam ${cfg.secs} detik. ${cfg.diff === 'osn' ? 'Gaya Olimpiade Sains Nasional: menuntut penalaran dan pemahaman konsep, bukan hafalan, tetapi tetap bisa diselesaikan cepat.' : ''} Bahasa Indonesia, tanpa emoji. Rumus pakai LaTeX $...$. Jawaban isian harus pendek (angka atau 1-3 kata) dan sertakan variasi penulisan yang benar di "accept".${ctx}`,
      messages: [{ role: 'user', content: `Buat ${cfg.n} soal ${subj}${cfg.topicText && cfg.subject !== 'custom' ? ' (fokus: ' + cfg.topicText + ')' : ''} untuk jenjang ${lvl}, tingkat ${diff}. Bentuk soal hanya: ${cfg.types.join(', ')} (campur). Skema JSON: {"questions":[{"type":"mc|tf|isian","prompt":"...","options":["4 opsi"] (mc),"answer": indeks 0-3 (mc) | "benar"/"salah" (tf) | "jawaban" (isian),"accept":["variasi benar"] (isian),"explanation":"1-2 kalimat"}]}` }],
    });
    const qs = (res.questions || []).filter(q => q && q.prompt && ['mc', 'tf', 'isian'].includes(q.type) && cfg.types.includes(q.type)).map(q => {
      if (q.type === 'mc') { q.answer = Number(q.answer); if (!Array.isArray(q.options) || q.options.length < 2 || !(q.answer >= 0 && q.answer < q.options.length)) return null; }
      if (q.type === 'tf') q.answer = /^b/i.test(String(q.answer)) || q.answer === true ? 'benar' : 'salah';
      if (q.type === 'isian') { q.answer = String(q.answer || '').trim(); if (!q.answer) return null; }
      q.prompt = Icons.strip(q.prompt); return q;
    }).filter(Boolean);
    if (!qs.length) throw new AI.AIError('AI tidak menghasilkan soal yang valid. Coba lagi atau pakai paket contoh.');
    return qs.slice(0, cfg.n);
  }

  /* ---------------- Alur soal ---------------- */
  const curHuman = () => ar.players.find(p => p.id === ar.humanOrder[ar.turn]);
  function beginQuestion() {
    ar.phase = 'question'; ar.qStart = Date.now(); ar.myAns = null;
    clearInterval(tickInt);
    if (ar.turn === 0) { botTimers.forEach(clearTimeout); botTimers = []; }
    // Bot menjawab di sepanjang waktu (hanya sekali per soal, saat giliran manusia pertama).
    if (ar.turn === 0) ar.players.filter(p => p.kind === 'bot').forEach(b => {
      const ms = rnd(0.18, 0.85) * ar.cfg.secs * 1000;
      b.planMs = ms;
      botTimers.push(setTimeout(() => botAnswer(b, ms), ms));
    });
    tickInt = setInterval(tick, 100);
  }
  function botAnswer(b, ms) {
    if (!ar || ar.phase === 'reveal' || ar.phase === 'result') return;
    const q = ar.questions[ar.qi], A = ar.answers[ar.qi]; if (A[b.id]) return;
    const ok = Math.random() < b.acc;
    A[b.id] = { ms, correct: ok, ans: ok ? q.answer : null };
    const bar = document.querySelector(`.race-row[data-p="${b.id}"]`); if (bar) bar.classList.add('answered');
  }
  function tick() {
    if (!ar || ar.phase !== 'question') return;
    const left = Math.max(0, ar.cfg.secs * 1000 - (Date.now() - ar.qStart)), f = left / (ar.cfg.secs * 1000);
    const ring = document.getElementById('arRing'), txt = document.getElementById('arSec');
    if (ring) ring.style.strokeDashoffset = String(176 * (1 - f));
    if (txt) { const s = Math.ceil(left / 1000); if (txt.textContent !== String(s)) { txt.textContent = s; if (s <= 5 && s > 0) FX.sfx('tick'); } }
    if (ring) ring.classList.toggle('low', f < 0.25);
    if (left <= 0) submitHuman(null);
  }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\$/g, '').replace(/\s+/g, '').replace(/,/g, '.').replace(/^x=/, ''); }
  function isCorrect(q, ans) {
    if (ans == null || ans === '') return false;
    if (q.type === 'mc') return Number(ans) === Number(q.answer);
    if (q.type === 'tf') return ans === q.answer;
    const a = norm(ans), keys = [q.answer].concat(q.accept || []).map(norm);
    if (keys.includes(a)) return true;
    const na = parseFloat(a); return !isNaN(na) && keys.some(k => !isNaN(parseFloat(k)) && Math.abs(parseFloat(k) - na) < 1e-6);
  }
  function submitHuman(ans) {
    if (!ar || ar.phase !== 'question') return;
    const p = curHuman(), q = ar.questions[ar.qi], ms = Math.min(ar.cfg.secs * 1000, Date.now() - ar.qStart);
    ar.answers[ar.qi][p.id] = { ms, correct: isCorrect(q, ans), ans };
    clearInterval(tickInt);
    FX.sfx(ans == null ? 'wrong' : 'tap');
    if (ar.turn < ar.humanOrder.length - 1) { ar.turn++; ar.phase = 'pass'; rerender(); return; }
    reveal();
  }
  function reveal() {
    clearTimers();
    const q = ar.questions[ar.qi], A = ar.answers[ar.qi], T = ar.cfg.secs * 1000;
    // Bot yang belum sempat menjawab: hasilnya ditentukan dari waktu jawab yang sudah direncanakan (adil walau kamu menjawab lebih cepat).
    ar.players.filter(p => p.kind === 'bot' && !A[p.id] && p.planMs != null).forEach(b => botAnswer(b, b.planMs));
    ar.players.forEach(p => {
      const a = A[p.id] || (A[p.id] = { ms: T, correct: false, ans: null });
      p.streak = a.correct ? p.streak + 1 : 0; p.best = Math.max(p.best, p.streak);
      a.pts = a.correct ? 100 + Math.round(100 * Math.max(0, 1 - a.ms / T)) + (p.streak >= 2 ? 20 * (p.streak - 1) : 0) : 0;
      p.score += a.pts; if (a.correct) p.correct++;
    });
    ar.phase = 'reveal';
    const mine = A.me; FX.sfx(mine && mine.correct ? 'correct' : 'wrong');
    rerender();
  }
  function next() {
    if (ar.qi >= ar.questions.length - 1) return finish();
    ar.qi++; ar.turn = 0;
    ar.phase = ar.humanOrder.length > 1 ? 'pass' : 'question';
    if (ar.phase === 'question') beginQuestion();
    FX.sfx('whoosh'); rerender();
  }
  function finish() {
    clearTimers();
    const rank = ar.players.slice().sort((a, b) => b.score - a.score);
    rank.forEach((p, i) => { p.place = i + 1; });
    const A = arenaData(), subj = subjectLabel(ar.cfg), dl = (DIFFS.find(d => d[0] === ar.cfg.diff) || DIFFS[1])[1];
    rank.filter(p => p.kind === 'human').forEach(p => A.board.push({ name: p.name, ava: p.ava, me: p.id === 'me', score: p.score, correct: p.correct, total: ar.questions.length, place: p.place, of: rank.length, subject: subj, diffLabel: dl, at: Store.now() }));
    A.board = A.board.sort((a, b) => b.score - a.score).slice(0, 300); A.matches++;
    const me = ar.players.find(p => p.id === 'me');
    const xp = me.place === 1 ? 40 : me.place <= 3 ? 25 : 15;
    Store.log('arena', { score: me.score, place: me.place });
    Engine.award(xp, me.place === 1 ? 10 : me.place <= 3 ? 4 : 0, 'Arena: ' + subj);
    if (ar.cfg.duel) {
      const g = ar.players.find(p => p.kind === 'bot'), need = Math.ceil(ar.questions.length / 2);
      ar.duelWon = me.score >= g.score && me.correct >= need;
      ar.duelNeed = need;
      const cc = Store.course(ar.cfg.duel.courseId);
      if (ar.duelWon && cc) { cc.guards = cc.guards || {}; cc.guards[ar.cfg.duel.r] = true; }
    }
    ar.phase = 'result'; ar.xp = xp; Store.save();
    FX.sfx(me.place === 1 ? 'win' : 'correct');
    rerender();
  }
  const subjectLabel = cfg => cfg.subject.startsWith('course:') ? ((Store.course(cfg.subject.slice(7)) || {}).title || 'Course') : cfg.subject === 'custom' ? (cfg.topicText || 'Topik bebas') : cfg.subject + (cfg.topicText ? ' · ' + cfg.topicText : '');
  function clearTimers() { clearInterval(tickInt); botTimers.forEach(clearTimeout); botTimers = []; }
  function quit() { clearTimers(); const d = ar && ar.cfg.duel; ar = null; if (d) K.go('learn', { course: d.courseId }); else rerender(); }
  function rerender() { if (K.route.name === 'arena') { K.pendingAnim = null; K.render(); } }

  /* ---------------- Tampilan laga ---------------- */
  function raceBars(showPts) {
    const max = Math.max(200, ...ar.players.map(p => p.score));
    const A = ar.answers[ar.qi] || {};
    return `<div class="race">${ar.players.slice().sort((a, b) => b.score - a.score).map(p => `<div class="race-row ${A[p.id] && ar.phase === 'question' ? 'answered' : ''} ${p.id === 'me' ? 'me' : ''}" data-p="${p.id}">
        <div class="race-track"><i style="width:${Math.max(4, Math.round(p.score / max * 100))}%"></i><span class="race-ava" style="left:${Math.max(4, Math.round(p.score / max * 100))}%">${avaHTML(p.ava, 'sm')}</span></div>
        <div class="race-info"><b>${h(p.name)}</b><span>${p.score.toLocaleString('id-ID')}${showPts && A[p.id] ? ` <em class="${A[p.id].correct ? 'ok' : 'no'}">${A[p.id].correct ? '+' + A[p.id].pts : '+0'}</em>` : ''}</span></div>
        <span class="race-done">${ICO('check', 12)}</span></div>`).join('')}</div>`;
  }
  function questionHTML(q, reveal) {
    const A = ar.answers[ar.qi], mine = reveal && A[ar.humanOrder.length > 1 ? null : 'me'];
    const myAns = A.me && A.me.ans;
    let body = '';
    if (q.type === 'mc') body = `<div class="ar-opts">${q.options.map((o, j) => `<button class="ar-opt ${reveal ? (j === q.answer ? 'ok' : String(myAns) === String(j) ? 'no' : '') : ''}" ${reveal ? 'disabled' : `data-act="ar-ans" data-v="${j}"`}><em>${'ABCD'[j] || j + 1}</em><span>${mdx(o)}</span></button>`).join('')}</div>`;
    else if (q.type === 'tf') body = `<div class="ar-tf">${[['benar', 'Benar', 'check'], ['salah', 'Salah', 'x']].map(([v, l, ic]) => `<button class="ar-opt tf-${v} ${reveal ? (q.answer === v ? 'ok' : myAns === v ? 'no' : '') : ''}" ${reveal ? 'disabled' : `data-act="ar-ans" data-v="${v}"`}>${ICO(ic, 22)}<span>${l}</span></button>`).join('')}</div>`;
    else body = reveal ? `<div class="ar-key">${ICO('key', 16)} Jawaban: <b>${mdx(q.answer)}</b></div>` : `<form class="ar-isian" data-form="arena-ans"><input name="ans" autocomplete="off" inputmode="text" placeholder="Ketik jawaban" autofocus><button class="btn">${ICO('send', 18)}</button></form>`;
    return `<div class="ar-qcard"><div class="tiny muted">${{ mc: 'Pilihan ganda', tf: 'Benar / Salah', isian: 'Isian singkat' }[q.type]}</div><div class="ar-prompt">${mdx(q.prompt)}</div></div>${body}`;
  }
  function gameView() {
    const p = ar.phase, cfg = ar.cfg;
    if (p === 'loading') return `<div class="card empty" style="margin-top:30px"><div class="ar-loading">${Art.mascot(80, 'think')}${ar.players.slice(1, 4).map(x => avaHTML(x.ava, 'md')).join('')}</div><p>Menyiapkan ${cfg.n} soal ${h(subjectLabel(cfg))}<span class="dots"></span></p></div>`;
    if (p === 'error') return K.aiErr(ar.error) + `<div class="row" style="margin-top:10px"><button class="btn grow" data-act="ar-demo">Pakai paket contoh</button><button class="btn secondary" data-act="ar-quit">Kembali</button></div>`;
    const q = ar.questions[ar.qi], head = `<div class="ar-head"><span class="step-pill">Soal ${ar.qi + 1}/${ar.questions.length}</span><span class="tiny muted">${h(subjectLabel(cfg))}</span><button class="icon-btn" data-act="ar-quit" aria-label="Keluar laga">${ICO('x', 18)}</button></div>`;
    if (p === 'pass') { const hp = curHuman(); return head + raceBars(false) + `<div class="card ar-pass"><div class="ar-pass-ava">${avaHTML(hp.ava, 'xl')}</div><div class="rb-kicker" style="color:var(--nyala)">Giliran</div><h1>${h(hp.name)}</h1><p class="muted small">Oper HP ke ${h(hp.name)}. Pemain lain jangan mengintip!</p><button class="btn block pill" data-act="ar-ready">Saya siap ${K.ICO('arrowR', 18)}</button></div>`; }
    if (p === 'question') { const hp = curHuman(); return head + raceBars(false) + `<div class="ar-timer"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" class="tr-bg"/><circle cx="32" cy="32" r="28" class="tr-fg" id="arRing"/></svg><b id="arSec">${cfg.secs}</b></div>${ar.humanOrder.length > 1 ? `<div class="center tiny muted" style="margin-top:-4px">Menjawab: <b>${h(hp.name)}</b></div>` : ''}` + questionHTML(q, false); }
    if (p === 'reveal') {
      const me = ar.answers[ar.qi].me, ok = me && me.correct;
      return head + `<div class="ar-reveal ${ok ? 'ok' : 'no'}"><div class="ar-rv-art">${Art.mascot(60, ok ? 'cheer' : 'sad')}</div><div><b>${ok ? 'Benar! +' + me.pts : me && me.ans == null ? 'Waktu habis' : 'Belum tepat'}</b>${q.explanation ? `<div class="small">${mdx(q.explanation)}</div>` : ''}</div></div>` + questionHTML(q, true) + raceBars(true) + `<button class="btn block pill" style="margin-top:12px" data-act="ar-next">${ar.qi >= ar.questions.length - 1 ? 'Lihat hasil akhir' : 'Soal berikutnya'} ${ICO('arrowR', 18)}</button>`;
    }
    if (p === 'result' && cfg.duel) {
      const me = ar.players.find(x => x.id === 'me'), g = ar.players.find(x => x.kind === 'bot'), won = ar.duelWon;
      return `<div class="ar-result duel-result ${won ? 'won' : 'lost'}"><div class="rb-kicker" style="color:var(--nyala)">Duel penjaga</div>
        <div class="duel-vs">${avaHTML(me.ava, 'lg')}<b>${me.score.toLocaleString('id-ID')}</b><span>vs</span><b>${g.score.toLocaleString('id-ID')}</b>${avaHTML(g.ava, 'lg')}</div>
        <h1>${won ? h(cfg.duel.name) + ' mengaku kalah!' : 'Belum berhasil'}</h1>
        <p class="muted">${won ? 'Peti wilayah ini sekarang bisa kamu buka.' : `Butuh skor lebih tinggi dari ${h(cfg.duel.name)} dan minimal ${ar.duelNeed} jawaban benar. Kamu benar ${me.correct}/${ar.questions.length}.`}</p>
        <div class="qz-stats"><span>${ICO('checkCircle', 16)} <b>${me.correct}/${ar.questions.length}</b> benar</span><span>${Art.orb(16)} <b>+${ar.xp}</b> XP</span></div></div>
        <div class="row" style="margin-top:14px">${won ? `<button class="btn grow" data-act="ar-quit">${ICO('gift', 18)} Buka peti</button>`
          : `<button class="btn grow" data-act="ar-again">${ICO('refresh', 18)} Duel lagi</button><button class="btn secondary grow" data-act="ar-quit">Ke peta</button>`}</div>`;
    }
    if (p === 'result') {
      const rank = ar.players.slice().sort((a, b) => b.score - a.score), me = ar.players.find(x => x.id === 'me');
      const pod = [rank[1], rank[0], rank[2]].map((x, i) => x ? `<div class="pod pod-${[2, 1, 3][i]}"><div class="pod-ava">${avaHTML(x.ava, [2, 1, 3][i] === 1 ? 'lg' : 'md')}${[2, 1, 3][i] === 1 ? `<span class="pod-crown">${ICO('crown', 22)}</span>` : ''}</div><b>${h(x.name)}</b><small>${x.score.toLocaleString('id-ID')}</small><div class="pod-block">${[2, 1, 3][i]}</div></div>` : '<div class="pod"></div>').join('');
      const flies = Array.from({ length: 16 }, (_, k) => `<i style="left:${(k * 37) % 100}%;background:${['#ffc83d', '#d8ff6a', '#2ed3a0', '#ff8fb1'][k % 4]};animation-delay:${(k % 7) * 0.12}s"></i>`).join('');
      return `<div class="ar-result"><div class="confetti">${me.place === 1 ? flies : ''}</div><div class="rb-kicker" style="color:var(--nyala)">Hasil laga</div><h1>${me.place === 1 ? 'Kamu juara!' : 'Peringkat ' + me.place + ' dari ' + rank.length}</h1>
        <div class="podium">${pod}</div>
        <div class="qz-stats"><span>${ICO('checkCircle', 16)} <b>${me.correct}/${ar.questions.length}</b> benar</span><span>${ICO('flame', 16)} beruntun <b>${me.best}</b></span><span>${Art.orb(16)} <b>+${ar.xp}</b> XP</span></div></div>
        <div class="card ar-board" style="margin-top:12px">${rank.map((x, i) => `<div class="ar-row ${x.id === 'me' ? 'me' : ''}"><b class="ar-rank r${i + 1}">${i + 1}</b>${avaHTML(x.ava, 'sm')}<div class="grow"><b>${h(x.name)}</b><div class="tiny muted">${x.correct}/${ar.questions.length} benar · beruntun ${x.best}</div></div><b class="ar-pts">${x.score.toLocaleString('id-ID')}</b></div>`).join('')}</div>
        <div class="row" style="margin-top:12px"><button class="btn grow" data-act="ar-again">${ICO('refresh', 18)} Main lagi</button><button class="btn secondary grow" data-act="ar-quit">Ke Arena</button></div>`;
    }
    return '';
  }

  K.VIEWS.arena = rp => ({
    title: 'Arena', html: ar ? gameView() : setupView(),
    after() {
      const f = document.querySelector('form[data-form="arena-setup"]');
      if (f) { const upd = () => { const m = (f.querySelector('[name=mode]:checked') || {}).value || 'bot'; f.querySelectorAll('.ar-sub').forEach(x => { x.hidden = !x.dataset.show.split(' ').includes(m); }); }; f.addEventListener('change', upd); upd(); }
      const inp = document.querySelector('.ar-isian input'); if (inp) setTimeout(() => inp.focus(), 150);
      if (ar && ar.phase === 'result' && !ar._cel) { ar._cel = 1; const r = document.querySelector('.pod-1'); if (r) { const b = r.getBoundingClientRect(); FX.burst(b.left + b.width / 2, b.top + 30, 'Juara!'); } }
      if (window.katex === undefined && document.querySelector('.ar-prompt, .ar-opt') && /\$/.test((ar && JSON.stringify(ar.questions[ar.qi] || {})) || '')) ChatKit.loadKatex().then(rerender).catch(() => {});
    },
  });

  /* ---------------- Event ---------------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act^="ar-"]'); if (!el) return;
    const a = el.dataset.act;
    if (a === 'ar-ans') submitHuman(el.dataset.v);
    else if (a === 'ar-ready') { beginQuestion(); rerender(); }
    else if (a === 'ar-next') next();
    else if (a === 'ar-quit') { if (!ar || ar.phase === 'result' || ar.phase === 'error' || confirm('Keluar dari laga? Skor laga ini tidak disimpan.')) quit(); }
    else if (a === 'ar-again') { const cfg = ar.cfg; ar = null; start(cfg); }
    else if (a === 'ar-demo') { const cfg = Object.assign({}, ar.cfg, { src: 'demo' }); ar = null; start(cfg); }
    else if (a === 'ar-board') K.go('arena', { board: el.dataset.b }, { replace: true, dir: 'soft' });
    else if (a === 'ar-add-human') { const box = document.getElementById('arHumans'); const n = box.querySelectorAll('.ar-human').length; if (n >= 7) { K.toast('Maksimal 8 pemain'); return; } box.insertAdjacentHTML('beforeend', humanRow('Teman ' + (n + 1), n)); }
    else if (a === 'ar-del-human') { const row = el.closest('.ar-human'); if (document.querySelectorAll('.ar-human').length > 1) row.remove(); else row.querySelector('input').value = ''; }
  });
  document.addEventListener('submit', e => {
    const f = e.target;
    if (f.dataset.form === 'arena-ans') { e.preventDefault(); submitHuman(f.ans.value.trim() || null); }
    if (f.dataset.form === 'arena-setup') {
      e.preventDefault();
      const fd = new FormData(f);
      const types = fd.getAll('types');
      if (!types.length) { K.toast('Pilih minimal satu bentuk soal'); return; }
      const cfg = { mode: fd.get('mode') || 'bot', subject: fd.get('subject') || 'Matematika', topicText: (fd.get('topicText') || '').toString().trim(), level: fd.get('level'), diff: fd.get('diff'), types, n: Number(fd.get('n')) || 10, secs: Number(fd.get('secs')) || 20, bots: Number(fd.get('bots')) || 0, botSkill: fd.get('botSkill') || 'jago', humans: fd.get('mode') === 'local' ? fd.getAll('human').map(x => x.toString().trim()).filter(Boolean) : [], src: fd.get('demo') ? 'demo' : 'ai' };
      if (cfg.subject === 'custom' && !cfg.topicText) { K.toast('Tulis topiknya dulu'); return; }
      D().settings.arenaCfg = cfg; Store.save();
      start(cfg);
    }
  });
  /** Duel melawan penjaga wilayah: 6 soal dari topik wilayah itu, lawan satu satwa. */
  function duel(c, r, guard, topics) {
    const base = D().settings.arenaCfg || {};
    start({ mode: 'bot', subject: 'course:' + c.id, topicText: topics.join(', ').slice(0, 120), level: base.level || 'sma', diff: 'sedang',
      types: ['mc', 'tf', 'isian'], n: 6, secs: 25, bots: 1, botSkill: 'jago', humans: [],
      duel: { courseId: c.id, r, role: guard.id, name: guard.name, acc: Math.min(0.82, 0.55 + r * 0.05) } });
  }
  window.Arena = { get state() { return ar; }, duel };
})();
