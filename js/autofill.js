/* Kunang — Isi course otomatis.
   Saat course dibuat, AI menyusun daftar topik berurutan (learning path) lalu menulis materi
   untuk setiap topik satu per satu di latar. Materi disimpan sebagai sumber "Materi AI" sehingga
   Buku Materi, kuis, Arena, dan AI Tutor langsung punya bahan tanpa pengguna mengunggah apa pun.
   Proses bisa dihentikan dan dilanjutkan; tiap materi disimpan begitu selesai. */
(function () {
  const K = window.KUI; if (!K) return;
  const { h, ICO } = K;
  const D = () => K.D();
  const LEVELS = { sd: 'SD', smp: 'SMP', sma: 'SMA/SMK', kuliah: 'perguruan tinggi', umum: 'umum (pemula dewasa)' };
  const jobs = {}; // courseId -> { phase, total, done, current, stop, error }

  const hasAiMat = (c, t) => c.materials.some(m => m.topicId === t.id && m.type === 'ai');
  const missing = c => c.topics.filter(t => !hasAiMat(c, t));

  function refresh(c) {
    const r = K.route;
    if (!r || !['course', 'learn', 'topic'].includes(r.name)) return;
    if (r.p && r.p.course && r.p.course !== c.id) return;
    if (r.name === 'learn' && r.p && !r.p.course && D().game.lastCourse !== c.id) return;
    const y = window.scrollY; K.pendingAnim = null; K.render(); window.scrollTo(0, y);
  }

  async function outline(c, opts) {
    const n = opts.count || 8;
    const res = await AI.json({
      maxTokens: 4000,
      system: `Kamu perancang kurikulum untuk aplikasi belajar Kunang. Susun learning path yang runtut dari dasar ke lanjut, setiap topik berupa satu kompetensi yang bisa dipelajari 20-40 menit. Gunakan istilah yang lazim di kurikulum Indonesia bila relevan. Tanpa emoji.\n${K.learnerProfile()}`,
      messages: [{ role: 'user', content: `Course: ${c.title}${c.desc ? '\nTujuan/deskripsi: ' + c.desc : ''}\nJenjang: ${LEVELS[opts.level] || 'umum'}\nBuat ${n} topik berurutan. Skema JSON: {"topics":[{"title":"judul topik singkat","prereq":["judul topik sebelumnya yang jadi prasyarat"]}]}` }],
    });
    const list = (res.topics || []).filter(x => x && x.title).slice(0, 15);
    if (!list.length) throw new AI.AIError('AI tidak menghasilkan daftar topik. Coba lagi.');
    list.forEach(x => { if (!c.topics.some(t => t.title.toLowerCase() === String(x.title).toLowerCase())) Store.addTopic(c, Icons.strip(String(x.title)).slice(0, 100), []); });
    list.forEach(x => { const t = c.topics.find(t => t.title.toLowerCase() === String(x.title).toLowerCase().slice(0, 100)); if (t && !t.prereq.length) t.prereq = (x.prereq || []).map(p => c.topics.find(y => y.title.toLowerCase() === String(p).toLowerCase())).filter(y => y && y.id !== t.id).map(y => y.id); });
    Store.save();
  }

  async function writeMaterial(c, t, opts) {
    const others = c.topics.map(x => x.title).join('; ');
    const text = await AI.chat({
      maxTokens: 5000,
      system: `Kamu Nala, penulis materi belajar di aplikasi Kunang. Tulis materi yang akurat, jelas, dan enak dibaca di layar ponsel. Jangan mengarang data, kutipan, atau nama sumber; bila ragu, tulis secara umum. Bahasa Indonesia baku tapi ramah, tanpa emoji. Rumus pakai LaTeX $...$ (di dalam tabel tulis nilai mutlak sebagai \\lvert x \\rvert). Gunakan Markdown dengan judul ##.\n${K.learnerProfile()}`,
      messages: [{ role: 'user', content: `Course: ${c.title}${c.desc ? ' — ' + c.desc : ''}\nJenjang: ${LEVELS[opts.level || D().settings.autoLevel] || 'umum'}\nTopik yang ditulis: "${t.title}"\nTopik lain di course (untuk konteks urutan, jangan dibahas ulang): ${others}\n\nTulis materi 600-900 kata dengan susunan:\n## Tujuan belajar (3 poin)\n## Konsep inti (2-4 subbagian, beri analogi sehari-hari)\n## Contoh dan pembahasan (2 contoh, langkah demi langkah)\n## Kesalahan yang sering terjadi\n## Rangkuman (4-6 poin)` }],
    });
    const content = Icons.strip(String(text || '')).trim();
    if (content.length < 200) throw new AI.AIError('Materi dari AI terlalu pendek. Coba lagi.');
    Store.addMaterial(c, { type: 'ai', title: 'Materi: ' + t.title, topicId: t.id, content, meta: { ai: true, level: opts.level || '' } });
  }

  /** Isi course: susun topik (bila kosong) lalu tulis materi untuk tiap topik yang belum punya materi AI. */
  async function fill(c, opts) {
    opts = Object.assign({ level: D().settings.autoLevel || 'sma', count: 8 }, opts || {});
    if (!AI.ready()) { K.toast('Aktifkan AI dulu untuk mengisi materi otomatis'); return; }
    if (jobs[c.id] && !jobs[c.id].finished) return;
    const job = jobs[c.id] = { phase: 'outline', total: 0, done: 0, current: '', stop: false };
    refresh(c);
    try {
      if (!c.topics.length || opts.outline) { job.current = 'Menyusun daftar topik'; refresh(c); await outline(c, opts); }
      const todo = (opts.onlyTopicIds ? c.topics.filter(t => opts.onlyTopicIds.includes(t.id)) : missing(c)).filter(t => !hasAiMat(c, t));
      job.phase = 'materi'; job.total = todo.length; refresh(c);
      for (const t of todo) {
        if (job.stop) break;
        job.current = t.title; refresh(c);
        try { await writeMaterial(c, t, opts); job.done++; }
        catch (e) { if (e && e.kind === 'aborted') break; job.error = e; if (['nokey', 'auth', 'model', 'quota'].includes(e && e.kind)) break; }
        refresh(c);
      }
      job.finished = true; job.phase = 'done';
      if (job.done) { K.toast(`${job.done} materi siap dipelajari`); Notify.push({ title: 'Materi course siap', body: `${job.done} topik di "${c.title}" sudah berisi materi dari Nala.`, kind: 'ai', link: 'learn' }); }
      else if (job.error) K.toast('Gagal menulis materi: ' + (job.error.message || job.error), 5000);
    } catch (e) { job.finished = true; job.phase = 'error'; job.error = e; K.toast('Gagal menyusun topik: ' + (e.message || e), 5000); }
    setTimeout(() => { if (jobs[c.id] === job) delete jobs[c.id]; refresh(c); }, job.error && !job.done ? 8000 : 2500);
    refresh(c);
  }

  /** Banner status / tombol isi otomatis untuk ditaruh di halaman course & learning path. */
  function banner(c) {
    const job = jobs[c.id];
    if (job && !job.finished) {
      const pct = job.total ? Math.round(job.done / job.total * 100) : 5;
      return `<div class="card af-banner running"><div class="row">${Art.mascot(46, 'read')}<div class="grow"><b>${job.phase === 'outline' ? 'Nala menyusun learning path…' : `Nala menulis materi ${Math.min(job.done + 1, job.total)}/${job.total}`}</b><div class="tiny muted af-cur">${h(job.current || '')}</div>
        <div class="bar" style="margin-top:6px"><i style="width:${pct}%"></i></div></div><button class="btn small secondary" data-act="af-stop" data-course="${c.id}">${job.stop ? 'Berhenti…' : 'Hentikan'}</button></div>
        <div class="tiny muted" style="margin-top:6px">Kamu bisa tetap memakai aplikasi; materi yang selesai langsung bisa dibuka.</div></div>`;
    }
    if (job && job.finished && job.done) return `<div class="card af-banner done"><div class="row">${Icons.tile('checkCircle', 'green', 22)}<div class="grow"><b>${job.done} materi siap</b><div class="tiny muted">Buka topik untuk membaca materi, Buku Materi, dan kuis.</div></div></div></div>`;
    if (!AI.ready()) return '';
    const miss = missing(c).length;
    if (!c.topics.length) return `<div class="card af-banner"><div class="row">${Art.mascot(46, 'wave')}<div class="grow"><b>Biar Nala yang isi course ini</b><div class="tiny muted">Topik berurutan + materi tiap topik dibuat otomatis.</div></div><button class="btn small" data-act="af-fill" data-course="${c.id}">${ICO('sparkle', 16)} Isi otomatis</button></div></div>`;
    if (miss) return `<div class="card af-banner"><div class="row">${Icons.tile('sparkle', 'gold', 22)}<div class="grow"><b>${miss} topik belum punya materi</b><div class="tiny muted">Nala bisa menuliskannya untukmu.</div></div><button class="btn small" data-act="af-fill" data-course="${c.id}">Isi materi</button></div></div>`;
    return '';
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act^="af-"]'); if (!el) return;
    const c = Store.course(el.dataset.course); if (!c) return;
    if (el.dataset.act === 'af-fill') fill(c, {});
    if (el.dataset.act === 'af-topic' && el.dataset.topic) { el.disabled = true; el.textContent = 'Nala sedang menulis…'; fill(c, { onlyTopicIds: [el.dataset.topic] }); }
    if (el.dataset.act === 'af-stop' && jobs[c.id]) { jobs[c.id].stop = true; el.textContent = 'Berhenti…'; K.toast('Berhenti setelah materi yang sedang ditulis selesai'); }
  });

  window.AutoFill = { fill, banner, jobs, missing, LEVELS };
})();
