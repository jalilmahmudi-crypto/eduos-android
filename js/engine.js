/* Kunang — Learning Engine: mastery, learning gap, adaptive decision, gamifikasi.
   Logika ini deterministik dan berjalan tanpa AI. AI hanya menambah penjelasan,
   soal, penilaian jawaban terbuka, dan rencana; status mastery tetap disimpan di Store. */
(function () {
  /* ---------- Mastery (metode & ambang = TBD di PRD; ini nilai prototipe) ---------- */
  const MASTERY = {
    TARGET: 85,        // ambang "dikuasai"
    MIN_EVIDENCE: 2,   // minimal jumlah evaluasi mandiri untuk status "dikuasai"
    WEAK: 60,          // di bawah ini = "perlu diperkuat"
    ALPHA: 0.6,        // bobot evaluasi terbaru (rata-rata bergerak eksponensial)
  };

  function topicStatus(t) {
    if (t.mastery == null) return t.studied ? { key: 'sedang', label: 'Sedang dipelajari', cls: 'accent' } : { key: 'belum', label: 'Belum dipelajari', cls: '' };
    if (t.mastery < MASTERY.WEAK) return { key: 'perkuat', label: 'Perlu diperkuat', cls: 'bad' };
    if (t.mastery >= MASTERY.TARGET && t.evidence >= MASTERY.MIN_EVIDENCE) return { key: 'kuasai', label: 'Dikuasai', cls: 'good' };
    return { key: 'sedang', label: 'Sedang dipelajari', cls: 'warn' };
  }

  /** Perbarui mastery dari evaluasi mandiri. Hanya assessment independen yang dihitung. */
  function applyAssessment(course, topic, pct, assessmentId) {
    const before = topic.mastery;
    const after = before == null ? pct : Math.round(MASTERY.ALPHA * pct + (1 - MASTERY.ALPHA) * before);
    topic.mastery = after;
    topic.evidence = (topic.evidence || 0) + 1;
    topic.history.push({ at: Store.now(), before, after, score: pct, assessmentId, source: 'independent-assessment' });
    return { before, after };
  }

  function courseMastery(course) {
    const ts = course.topics.filter(t => t.mastery != null);
    if (!course.topics.length) return null;
    const sum = course.topics.reduce((s, t) => s + (t.mastery || 0), 0);
    return ts.length ? Math.round(sum / course.topics.length) : null;
  }

  /* ---------- Learning gap & adaptive decision ---------- */
  function gaps(courseFilter) {
    const out = [];
    for (const c of Store.data.courses) {
      if (courseFilter && c.id !== courseFilter) continue;
      for (const t of c.topics) {
        const st = topicStatus(t);
        const prereqWeak = (t.prereq || []).map(pid => c.topics.find(x => x.id === pid)).filter(p => p && topicStatus(p).key !== 'kuasai');
        if (st.key === 'perkuat' || (st.key === 'sedang' && t.mastery != null) || (prereqWeak.length && t.mastery != null && t.mastery < MASTERY.TARGET)) {
          const recentErrors = Store.data.assessments.filter(a => a.topicId === t.id).slice(-3)
            .flatMap(a => (a.diagnosis && a.diagnosis.errors) || []).map(e => e.type).filter(Boolean);
          out.push({ course: c, topic: t, status: st, gap: MASTERY.TARGET - (t.mastery || 0), prereqWeak, recentErrors });
        }
      }
    }
    // Prioritas: prasyarat lemah dulu, lalu gap terbesar.
    return out.sort((a, b) => (b.prereqWeak.length - a.prereqWeak.length) || (b.gap - a.gap));
  }

  /** Rekomendasi berbasis bukti untuk satu topik. Selalu mengembalikan alasan. */
  function nextStep(course, topic) {
    const st = topicStatus(topic);
    const weakPre = (topic.prereq || []).map(pid => course.topics.find(x => x.id === pid)).filter(p => p && topicStatus(p).key === 'perkuat');
    if (weakPre.length) return { action: 'prasyarat', label: 'Review prasyarat: ' + weakPre.map(p => p.title).join(', '), reason: 'Prasyarat masih di bawah ' + MASTERY.WEAK + '%, sehingga kesulitan di topik ini kemungkinan berasal dari sana.' };
    if (st.key === 'belum') return { action: 'pelajari', label: 'Pelajari materi lalu coba kuis', reason: 'Belum ada bukti evaluasi untuk topik ini.' };
    if (topic.mastery == null) return { action: 'kuis', label: 'Kerjakan kuis mandiri', reason: 'Kamu sudah belajar, tetapi mastery baru bisa diukur dari evaluasi mandiri.' };
    if (st.key === 'perkuat') return { action: 'remedial', label: 'Remedial + kuis ulang (tingkat mudah)', reason: 'Mastery ' + topic.mastery + '% masih di bawah ' + MASTERY.WEAK + '%.' };
    if (st.key === 'sedang' && topic.mastery >= MASTERY.TARGET) return { action: 'konfirmasi', label: 'Kuis konfirmasi', reason: 'Skor sudah ≥ ' + MASTERY.TARGET + '%, tetapi butuh ' + MASTERY.MIN_EVIDENCE + ' evaluasi untuk dinyatakan dikuasai.' };
    if (st.key === 'sedang') return { action: 'latihan', label: 'Latihan tambahan (tingkat sedang)', reason: 'Mastery ' + topic.mastery + '%, target ' + MASTERY.TARGET + '%.' };
    const next = course.topics.find(t => topicStatus(t).key !== 'kuasai');
    return next ? { action: 'lanjut', label: 'Lanjut ke: ' + next.title, reason: 'Topik ini sudah dikuasai.' } : { action: 'selesai', label: 'Semua topik course dikuasai', reason: 'Tidak ada learning gap, tidak perlu latihan tambahan.' };
  }

  function difficultyFor(topic) {
    if (topic.mastery == null) return 'sedang';
    if (topic.mastery < MASTERY.WEAK) return 'mudah';
    if (topic.mastery >= 80) return 'sulit';
    return 'sedang';
  }

  /* ---------- Gamifikasi: XP ≠ mastery, RP untuk rank ---------- */
  const RANKS = [
    { name: 'Percik', rp: 0, ic: 'sprout' },
    { name: 'Kerlip', rp: 100, ic: 'compass' },
    { name: 'Pijar', rp: 300, ic: 'swords' },
    { name: 'Nyala', rp: 700, ic: 'target' },
    { name: 'Suar', rp: 1500, ic: 'trophy' },
    { name: 'Purnama', rp: 3000, ic: 'crown' },
  ];
  function level(xp) { return Math.floor(Math.sqrt(xp / 50)) + 1; }
  function levelProgress(xp) { const l = level(xp); const a = 50 * (l - 1) ** 2, b = 50 * l ** 2; return { level: l, pct: Math.round((xp - a) / (b - a) * 100), toNext: b - xp }; }
  function rank(rp) { let r = RANKS[0], i = 0; RANKS.forEach((x, j) => { if (rp >= x.rp) { r = x; i = j; } }); const nx = RANKS[i + 1]; return { rank: r, next: nx, pct: nx ? Math.round((rp - r.rp) / (nx.rp - r.rp) * 100) : 100 }; }

  const emit = (type, detail) => { try { window.dispatchEvent(new CustomEvent('kunang:' + type, { detail })); } catch (e) { /* abaikan */ } };
  function award(xp, rp, reason) {
    const g = Store.data.game;
    const lv0 = level(g.xp), rk0 = rank(g.rp).rank.name;
    g.xp += xp || 0;
    g.rp = Math.max(0, g.rp + (rp || 0));
    Store.log('reward', { xp: xp || 0, rp: rp || 0, reason });
    checkAchievements();
    Store.save();
    const lv1 = level(g.xp), rk1 = rank(g.rp).rank.name;
    if (lv1 > lv0) emit('levelup', { level: lv1, xp: g.xp });
    if (rk1 !== rk0 && RANKS.findIndex(r => r.name === rk1) > RANKS.findIndex(r => r.name === rk0)) emit('rankup', { rank: rk1 });
    emit('reward', { xp: xp || 0, rp: rp || 0, reason });
  }

  /* ---------- Quest: berdasarkan kebutuhan belajar, bukan paksaan harian ---------- */
  function todayKey() { return dayKey(Date.now()); }
  function quests() {
    const g = Store.data.game;
    if (g.restMode) return [];
    const day = todayKey();
    const done = g.questsDone[day] || [];
    const list = [];
    const gs = gaps();
    if (gs.length) {
      const top = gs[0];
      list.push({ id: 'remedial-' + top.topic.id, kind: 'Remedial Quest', title: 'Perkuat "' + top.topic.title + '"', why: 'Mastery ' + (top.topic.mastery ?? 0) + '% di ' + top.course.title, xp: 40, courseId: top.course.id, topicId: top.topic.id, check: 'assessment-topic' });
    }
    const unstudied = Store.data.courses.flatMap(c => c.topics.filter(t => !t.studied && t.mastery == null).map(t => ({ c, t })))[0];
    if (unstudied) list.push({ id: 'learn-' + unstudied.t.id, kind: 'Daily Quest', title: 'Pelajari "' + unstudied.t.title + '"', why: 'Topik berikutnya yang belum disentuh', xp: 20, courseId: unstudied.c.id, topicId: unstudied.t.id, check: 'studied' });
    const hour = new Date().getHours();
    const mastered = Store.data.courses.flatMap(c => c.topics.filter(t => topicStatus(t).key === 'kuasai').map(t => ({ c, t })));
    if (hour >= 18 && hour < 22 && mastered.length) {
      const m = mastered[new Date().getDate() % mastered.length];
      list.push({ id: 'night-' + m.t.id, kind: 'Night Quest', title: 'Review ringan "' + m.t.title + '" (10 menit)', why: 'Pengulangan berjarak menjaga ingatan. Lewati saja kalau sudah lelah.', xp: 15, courseId: m.c.id, topicId: m.t.id, check: 'manual' });
    }
    const conf = Store.data.courses.flatMap(c => c.topics.filter(t => t.mastery >= MASTERY.TARGET && t.evidence < MASTERY.MIN_EVIDENCE).map(t => ({ c, t })))[0];
    if (conf) list.push({ id: 'challenge-' + conf.t.id, kind: 'Learning Challenge', title: 'Buktikan penguasaan "' + conf.t.title + '"', why: 'Satu kuis lagi ≥ ' + MASTERY.TARGET + '% untuk status Dikuasai', xp: 50, rp: 30, courseId: conf.c.id, topicId: conf.t.id, check: 'assessment-topic' });
    return list.map(q => Object.assign(q, { done: done.includes(q.id) }));
  }
  function completeQuest(q) {
    const g = Store.data.game, day = todayKey();
    g.questsDone[day] = g.questsDone[day] || [];
    if (g.questsDone[day].includes(q.id)) return false;
    g.questsDone[day].push(q.id);
    award(q.xp, q.rp || 0, 'Quest: ' + q.title);
    return true;
  }
  function autoCompleteQuests(event) {
    for (const q of quests()) {
      if (q.done) continue;
      if (q.check === 'studied' && event.type === 'studied' && event.topicId === q.topicId) completeQuest(q);
      if (q.check === 'assessment-topic' && event.type === 'assessment' && event.topicId === q.topicId) completeQuest(q);
    }
  }

  /* ---------- Achievements (akademik otomatis) ---------- */
  const ACH = [
    { id: 'first-course', title: 'Langkah Pertama', desc: 'Membuat course pertama', short: 'Langkah Pertama', ic: 'rocket', test: d => d.courses.length >= 1 },
    { id: 'first-quiz', title: 'Berani Diuji', desc: 'Menyelesaikan evaluasi mandiri pertama', short: 'Berani Diuji', ic: 'quiz', test: d => d.assessments.length >= 1 },
    { id: 'first-mastery', title: 'Benar-benar Paham', desc: 'Menguasai topik pertama', short: 'Benar-benar Paham', ic: 'brain', test: d => d.courses.some(c => c.topics.some(t => topicStatus(t).key === 'kuasai')) },
    { id: 'five-mastery', title: 'Kolektor Kompetensi', desc: 'Menguasai 5 topik', short: 'Kolektor', ic: 'gem', test: d => d.courses.reduce((s, c) => s + c.topics.filter(t => topicStatus(t).key === 'kuasai').length, 0) >= 5 },
    { id: 'comeback', title: 'Bangkit Lagi', desc: 'Menaikkan mastery topik dari < 60% menjadi ≥ 85%', short: 'Bangkit Lagi', ic: 'zap', test: d => d.courses.some(c => c.topics.some(t => t.history.some(h => h.after != null && h.after < 60) && t.mastery >= 85)) },
    { id: 'streak-7', title: 'Toples Penuh', desc: 'Streak belajar 7 hari', short: 'Toples Penuh', ic: 'flame', test: () => (Store.data.game.bestStreak || 0) >= 7 },
    { id: 'curious', title: 'Penanya Ulung', desc: 'Bertanya 20 kali ke AI Tutor', short: 'Penanya Ulung', ic: 'chat', test: () => window.Convos && Convos.userMsgCount() >= 20 },
  ];
  function checkAchievements() {
    const d = Store.data, got = [];
    for (const a of ACH) {
      if (!d.achievements.find(x => x.id === a.id) && a.test(d)) {
        d.achievements.push({ id: a.id, title: a.title, desc: a.desc, ic: a.ic, at: Store.now(), kind: 'akademik' });
        got.push(a);
      }
    }
    if (got.length) { Store.save(); got.forEach(a => emit('achievement', { id: a.id, title: a.title, desc: a.desc, ic: a.ic })); }
    return got;
  }

  /* ---------- Streak ----------
     Hari belajar = ada aktivitas belajar bermakna (pelajari topik, evaluasi, tanya AI, pemulihan).
     - Belajar hari ini            → menyala terang
     - Terakhir belajar 1–2 hari lalu → masih menyala (belajar hari ini agar aman)
     - 2 hari penuh tidak belajar  → REDUP; belajar lagi menyalakan streak baru
     Hari dalam mode istirahat/sakit tidak dihitung sebagai bolos (rank & streak protection). */
  const STREAK_TYPES = ['studied', 'assessment', 'chat', 'recovery', 'review', 'focus'];
  const dayKey = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const dayNum = key => Math.round(new Date(key + 'T00:00:00').getTime() / 864e5);
  function markRestDay() {
    const g = Store.data.game;
    if (!g.restMode) return;
    g.restDays = g.restDays || [];
    const k = dayKey(Date.now());
    if (!g.restDays.includes(k)) { g.restDays.push(k); Store.save(); }
  }
  function activeDays() {
    return [...new Set(Store.data.activity.filter(a => STREAK_TYPES.includes(a.type)).map(a => dayKey(a.at)))].sort();
  }
  function streakInfo() {
    markRestDay();
    const rest = new Set((Store.data.game.restDays || []).map(dayNum));
    const days = activeDays().map(dayNum);
    const today = dayNum(dayKey(Date.now()));
    // jumlah hari bolos antara dua hari (tidak termasuk hari istirahat)
    const missedBetween = (a, b) => { let n = 0; for (let d = a + 1; d < b; d++) if (!rest.has(d)) n++; return n; };
    let count = 0, best = 0, run = 0;
    for (let i = 0; i < days.length; i++) {
      run = i > 0 && missedBetween(days[i - 1], days[i]) < 2 ? run + 1 : 1;
      best = Math.max(best, run);
    }
    count = run;
    const last = days[days.length - 1];
    let state = 'none', missed = 0;
    if (last != null) {
      missed = last === today ? 0 : missedBetween(last, today); // hari penuh terlewat sebelum hari ini
      if (last === today) state = 'on';
      else if (missed >= 2) state = 'dim';
      else state = 'pending';
    }
    if (Store.data.game.restMode && state !== 'on' && last != null) state = 'frozen';
    // Kalender minggu ini (Sen–Min)
    const now = new Date(), dow = (now.getDay() + 6) % 7, week = [];
    const set = new Set(days);
    for (let i = 0; i < 7; i++) {
      const n = today - dow + i;
      week.push({ label: ['S', 'S', 'R', 'K', 'J', 'S', 'M'][i], full: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'][i], done: set.has(n), rest: rest.has(n), today: n === today, future: n > today });
    }
    const g = Store.data.game;
    g.bestStreak = Math.max(g.bestStreak || 0, best);
    return { count: state === 'none' ? 0 : count, best: g.bestStreak, state, missed, week, studiedToday: state === 'on' };
  }

  /** Target harian: jumlah aktivitas belajar hari ini dibanding target profil. */
  function dailyGoal() {
    const target = Math.max(1, Number(Store.data.profile.dailyGoal) || 2);
    const k = dayKey(Date.now());
    const done = Store.data.activity.filter(a => ['studied', 'assessment', 'recovery', 'review', 'focus'].includes(a.type) && dayKey(a.at) === k).length;
    return { target, done: Math.min(done, target), raw: done };
  }

  /* ---------- Statistik aktual ---------- */
  function activityByDay(days) {
    const out = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = dayKey(d);
      const n = Store.data.activity.filter(a => dayKey(a.at) === key && a.type !== 'reward').length;
      out.push({ key, label: days <= 7 ? ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][d.getDay()] : String(d.getDate()), n });
    }
    return out;
  }

  /* ---------- Penilaian soal objektif (lokal, berbasis kunci jawaban) ---------- */
  const norm = s => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').replace(/[.,;:!?]+$/g, '').trim();
  function gradeObjective(q, ans) {
    switch (q.type) {
      case 'single': return ans != null && Number(ans) === Number(q.answer) ? 1 : 0;
      case 'multiple': {
        const a = [...(ans || [])].map(Number).sort().join(','), k = [...(q.answer || [])].map(Number).sort().join(',');
        return a === k ? 1 : 0;
      }
      case 'fill': {
        const accepts = [q.answer].concat(q.accept || []).map(norm);
        return accepts.includes(norm(ans)) ? 1 : 0;
      }
      case 'ordering': return JSON.stringify(ans || []) === JSON.stringify(q.items || []) ? 1 : 0;
      case 'matching': {
        const n = (q.left || []).length; if (!n) return 0;
        let ok = 0; for (let i = 0; i < n; i++) if ((ans || [])[i] === q.right[i]) ok++;
        return ok / n;
      }
      default: return null; // short answer → dinilai rubrik (AI)
    }
  }

  window.Engine = {
    MASTERY, RANKS, ACH, topicStatus, applyAssessment, courseMastery, gaps, nextStep, difficultyFor,
    level, levelProgress, rank, award, quests, completeQuest, autoCompleteQuests,
    checkAchievements, activityByDay, gradeObjective, streakInfo, dailyGoal, dayKey,
  };
})();
