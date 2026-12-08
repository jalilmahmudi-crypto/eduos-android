/* Kunang — Hak akses AI (agen Nala).
   Nala boleh mengelola kalender, alarm, pengingat, notifikasi, course/topik, jadwal, dan mode istirahat
   sesuai izin yang diatur pengguna. Setiap tindakan dicatat dan bisa dibatalkan. Menghapus selalu minta konfirmasi. */
(function () {
  const D = () => Store.data;
  const PERMS = {
    calendar: { label: 'Kalender', desc: 'Membuat & mengubah jadwal belajar di kalender', def: 'auto', ic: 'calendar', tone: 'cyan' },
    alarm: { label: 'Alarm & pengingat', desc: 'Memasang alarm belajar dan pengingat', def: 'auto', ic: 'alarm', tone: 'orange' },
    notify: { label: 'Notifikasi', desc: 'Mengirim notifikasi motivasi & info', def: 'auto', ic: 'bell', tone: 'gold' },
    courses: { label: 'Course & topik', desc: 'Membuat course baru dan menambah topik', def: 'ask', ic: 'book', tone: 'blue' },
    plan: { label: 'Target & jadwal course', desc: 'Mengubah target harian dan jadwal course', def: 'ask', ic: 'target', tone: 'pink' },
    rest: { label: 'Mode istirahat', desc: 'Menyalakan/mematikan mode istirahat', def: 'ask', ic: 'bed', tone: 'violet' },
    navigate: { label: 'Membuka layar', desc: 'Membuka layar aplikasi yang relevan', def: 'auto', ic: 'compass', tone: 'green' },
  };
  const MODE_LABEL = { auto: 'Langsung', ask: 'Tanya dulu', off: 'Dilarang' };
  function perms() { const s = D().settings = D().settings || {}; s.aiPerms = Object.assign(Object.fromEntries(Object.keys(PERMS).map(k => [k, PERMS[k].def])), s.aiPerms || {}); return s.aiPerms; }

  let ui = { confirm: async () => true, nav: () => {}, after: () => {} };
  function bind(u) { ui = Object.assign(ui, u); }

  const S = (props, required) => ({ type: 'object', properties: props, required: required || [] });
  const str = d => ({ type: 'string', description: d });
  const num = d => ({ type: 'integer', description: d });
  const days = { type: 'array', items: { type: 'string', enum: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] }, description: 'Hari berulang. Kosong = setiap hari.' };

  const TOOLS = [
    { name: 'get_app_state', perm: null, description: 'Lihat kondisi terkini: tanggal & jam sekarang, profil, course & topik beserta mastery, streak, target harian, jadwal 7 hari ke depan, alarm, dan pengingat. Panggil ini sebelum menjadwalkan sesuatu.', parameters: S({}) },
    { name: 'create_calendar_event', perm: 'calendar', description: 'Buat jadwal/sesi belajar di kalender Kunang.', parameters: S({ title: str('Judul sesi'), date: str('Tanggal YYYY-MM-DD'), time: str('Jam mulai HH:MM (24 jam)'), duration_min: num('Durasi menit'), remind_before_min: num('Pengingat berapa menit sebelum mulai'), course_title: str('Nama course terkait (opsional)'), note: str('Catatan (opsional)') }, ['title', 'date', 'time']) },
    { name: 'delete_calendar_event', perm: 'calendar', destructive: true, description: 'Hapus jadwal kalender berdasarkan id (dari get_app_state).', parameters: S({ id: str('id jadwal') }, ['id']) },
    { name: 'set_study_alarm', perm: 'alarm', description: 'Pasang alarm belajar berulang (berbunyi & notifikasi saat aplikasi terbuka; bisa diekspor ke kalender HP).', parameters: S({ time: str('Jam HH:MM'), days, label: str('Label alarm') }, ['time']) },
    { name: 'delete_study_alarm', perm: 'alarm', destructive: true, description: 'Hapus alarm belajar berdasarkan id.', parameters: S({ id: str('id alarm') }, ['id']) },
    { name: 'create_reminder', perm: 'alarm', description: 'Buat pengingat sekali pada waktu tertentu.', parameters: S({ message: str('Isi pengingat'), datetime: str('Waktu lokal YYYY-MM-DD HH:MM') }, ['message', 'datetime']) },
    { name: 'send_notification', perm: 'notify', description: 'Kirim notifikasi sekarang ke pengguna (motivasi, ringkasan, info penting). Singkat.', parameters: S({ title: str('Judul singkat'), body: str('Isi 1-2 kalimat') }, ['title', 'body']) },
    { name: 'create_course', perm: 'courses', description: 'Buat course baru.', parameters: S({ title: str('Judul course'), description: str('Deskripsi/tujuan'), icon: { type: 'string', enum: ['book', 'calc', 'flask', 'atom', 'sprout', 'code', 'globe', 'landmark', 'language', 'palette', 'music', 'trend', 'cog', 'brain'], description: 'Ikon course: book=umum, calc=matematika, flask=sains, atom=fisika, sprout=biologi, code=pemrograman, globe=geografi, landmark=sejarah, language=bahasa, palette=seni, music=musik, trend=ekonomi, cog=teknik, brain=psikologi' } }, ['title']) },
    { name: 'add_topic', perm: 'courses', description: 'Tambah topik/kompetensi ke course.', parameters: S({ course_title: str('Nama course'), title: str('Judul topik'), prerequisites: { type: 'array', items: { type: 'string' }, description: 'Judul topik prasyarat yang sudah ada' } }, ['course_title', 'title']) },
    { name: 'update_course_schedule', perm: 'plan', description: 'Atur jadwal belajar mingguan & target sebuah course.', parameters: S({ course_title: str('Nama course'), days, time: str('Jam belajar HH:MM'), minutes: num('Durasi per sesi'), target: str('Target'), deadline: str('Tenggat YYYY-MM-DD') }, ['course_title']) },
    { name: 'set_daily_goal', perm: 'plan', description: 'Ubah target aktivitas belajar harian (1-10).', parameters: S({ count: num('Jumlah aktivitas per hari') }, ['count']) },
    { name: 'set_rest_mode', perm: 'rest', description: 'Nyalakan/matikan mode istirahat (quest dijeda, streak dibekukan). Pakai bila pengguna sakit/butuh istirahat.', parameters: S({ on: { type: 'boolean', description: 'true = istirahat' }, reason: str('Alasan') }, ['on']) },
    { name: 'open_screen', perm: 'navigate', description: 'Buka layar aplikasi untuk pengguna.', parameters: S({ screen: { type: 'string', enum: ['home', 'learn', 'progress', 'profile', 'calendar', 'notifications', 'recovery', 'quests'] }, course_title: str('Course (opsional, untuk learn)') }, ['screen']) },
  ];

  const findCourse = name => { const n = String(name || '').toLowerCase().trim(); return D().courses.find(c => c.title.toLowerCase() === n) || D().courses.find(c => c.title.toLowerCase().includes(n) || n.includes(c.title.toLowerCase())); };
  const validTime = t => /^([01]?\d|2[0-3]):[0-5]\d$/.test(String(t || ''));
  const normTime = t => { const [h, m] = String(t).split(':'); return String(h).padStart(2, '0') + ':' + m; };
  const validDate = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')) && !isNaN(new Date(d + 'T00:00'));

  function state() {
    Notify.ensure();
    const now = new Date(), s = Engine.streakInfo(), g = Engine.dailyGoal();
    const week = []; for (let i = 0; i < 7; i++) { const d = new Date(now); d.setDate(d.getDate() + i); const k = Notify.dayKey(d); const ev = Notify.eventsOn(k); if (ev.length) week.push({ date: k, hari: Notify.DAYS[d.getDay()], jadwal: ev.map(e => ({ id: e.id, jenis: e.kind, judul: e.title, jam: e.time, oleh: e.by })) }); }
    return {
      sekarang: Notify.dayKey(now) + ' ' + Notify.hm(now) + ' (' + Notify.DAYS[now.getDay()] + ')',
      profil: { nama: D().profile.name, target: D().profile.goal, menit_per_hari: D().profile.studyTime, target_harian: g.target, sudah_hari_ini: g.raw },
      streak: { hari: s.count, status: s.state, rekor: s.best }, mode_istirahat: D().game.restMode,
      course: D().courses.map(c => ({ judul: c.title, jadwal: c.schedule, topik: c.topics.map(t => ({ judul: t.title, status: Engine.topicStatus(t).label, mastery: t.mastery })) })),
      jadwal_7_hari: week,
      alarm: D().alarms.map(a => ({ id: a.id, jam: a.time, hari: a.days.length ? a.days : 'setiap hari', label: a.label, aktif: a.enabled })),
      pengingat: D().reminders.filter(r => !r.fired).map(r => ({ id: r.id, waktu: r.at, pesan: r.message })),
      izin_ai: perms(),
    };
  }

  function log(tool, summary, undo) {
    D().aiActions = D().aiActions || [];
    const a = { id: Store.uid(), at: Store.now(), tool, summary, undo: undo || null, undone: false };
    D().aiActions.unshift(a); D().aiActions = D().aiActions.slice(0, 100); Store.save();
    return a;
  }

  const EXEC = {
    get_app_state: () => state(),
    create_calendar_event(i) {
      if (!validDate(i.date) || !validTime(i.time)) throw new Error('Tanggal/jam tidak valid. Pakai YYYY-MM-DD dan HH:MM.');
      const c = i.course_title ? findCourse(i.course_title) : null;
      const ev = Notify.addEvent({ title: i.title, date: i.date, time: normTime(i.time), duration: i.duration_min || 30, remindBefore: i.remind_before_min ?? 10, note: i.note || '', courseId: c ? c.id : '', by: 'ai' });
      return { ok: true, id: ev.id, summary: 'Jadwal "' + ev.title + '" · ' + ev.date + ' ' + ev.time, undo: { type: 'event', id: ev.id } };
    },
    delete_calendar_event(i) { const ev = D().events.find(e => e.id === i.id); if (!ev) throw new Error('Jadwal tidak ditemukan.'); Notify.removeEvent(ev.id); return { ok: true, summary: 'Jadwal "' + ev.title + '" dihapus' }; },
    set_study_alarm(i) {
      if (!validTime(i.time)) throw new Error('Jam tidak valid (HH:MM).');
      const a = Notify.addAlarm({ time: normTime(i.time), days: i.days || [], label: i.label || 'Waktunya belajar!', by: 'ai' });
      return { ok: true, id: a.id, summary: 'Alarm ' + a.time + ' · ' + (a.days.length ? a.days.join(', ') : 'setiap hari'), undo: { type: 'alarm', id: a.id } };
    },
    delete_study_alarm(i) { const a = D().alarms.find(x => x.id === i.id); if (!a) throw new Error('Alarm tidak ditemukan.'); Notify.removeAlarm(a.id); return { ok: true, summary: 'Alarm ' + a.time + ' dihapus' }; },
    create_reminder(i) {
      const dt = new Date(String(i.datetime).replace(' ', 'T'));
      if (isNaN(dt)) throw new Error('Waktu tidak valid (YYYY-MM-DD HH:MM).');
      if (dt < new Date(Date.now() - 6e4)) throw new Error('Waktu sudah lewat.');
      const r = Notify.addReminder({ at: dt.toISOString(), message: i.message, by: 'ai' });
      return { ok: true, id: r.id, summary: 'Pengingat ' + Notify.dayKey(dt) + ' ' + Notify.hm(dt) + ': ' + i.message, undo: { type: 'reminder', id: r.id } };
    },
    send_notification(i) { Notify.push({ title: i.title, body: i.body, kind: 'ai' }); return { ok: true, summary: 'Notifikasi: ' + i.title }; },
    create_course(i) { const c = Store.addCourse({ title: i.title, desc: i.description || '', icon: i.icon }); Engine.checkAchievements(); return { ok: true, summary: 'Course "' + c.title + '" dibuat', undo: { type: 'course', id: c.id } }; },
    add_topic(i) {
      const c = findCourse(i.course_title); if (!c) throw new Error('Course "' + i.course_title + '" tidak ditemukan.');
      const pre = (i.prerequisites || []).map(n => c.topics.find(t => t.title.toLowerCase() === String(n).toLowerCase())).filter(Boolean).map(t => t.id);
      const t = Store.addTopic(c, i.title, pre);
      return { ok: true, summary: 'Topik "' + t.title + '" di ' + c.title, undo: { type: 'topic', id: t.id, courseId: c.id } };
    },
    update_course_schedule(i) {
      const c = findCourse(i.course_title); if (!c) throw new Error('Course tidak ditemukan.');
      const before = JSON.parse(JSON.stringify(c.schedule || {}));
      c.schedule = Object.assign({ days: [], minutes: 30, target: '' }, c.schedule, Object.fromEntries(Object.entries({ days: i.days, time: i.time && validTime(i.time) ? normTime(i.time) : undefined, minutes: i.minutes, target: i.target, deadline: i.deadline && validDate(i.deadline) ? i.deadline : undefined }).filter(([, v]) => v != null)));
      Store.save();
      return { ok: true, summary: 'Jadwal ' + c.title + ': ' + (c.schedule.days.join(', ') || '-') + (c.schedule.time ? ' ' + c.schedule.time : ''), undo: { type: 'schedule', courseId: c.id, before } };
    },
    set_daily_goal(i) { const before = D().profile.dailyGoal; D().profile.dailyGoal = String(Math.max(1, Math.min(10, i.count | 0))); Store.save(); return { ok: true, summary: 'Target harian: ' + D().profile.dailyGoal + ' aktivitas', undo: { type: 'goal', before } }; },
    set_rest_mode(i) { D().game.restMode = !!i.on; D().game.restReason = i.reason || ''; Store.save(); return { ok: true, summary: i.on ? 'Mode istirahat dinyalakan' : 'Mode istirahat dimatikan', undo: { type: 'rest', before: !i.on } }; },
    open_screen(i) { const c = i.course_title ? findCourse(i.course_title) : null; ui.nav(i.screen, c ? { course: c.id } : {}); return { ok: true, summary: 'Membuka ' + i.screen, silent: true }; },
  };

  /** Dipanggil oleh AI.agent. Menegakkan izin, minta konfirmasi bila perlu, mencatat tindakan. */
  async function call(name, input, sink) {
    const tool = TOOLS.find(t => t.name === name); if (!tool) throw new Error('Tool tidak dikenal: ' + name);
    if (tool.perm) {
      const mode = perms()[tool.perm];
      if (mode === 'off') return { ok: false, denied: true, message: 'Pengguna tidak memberi izin "' + PERMS[tool.perm].label + '". Jelaskan apa yang bisa pengguna lakukan sendiri.' };
      if (mode === 'ask' || tool.destructive) {
        const yes = await ui.confirm(name, input);
        if (!yes) return { ok: false, denied: true, message: 'Pengguna menolak tindakan ini.' };
      }
    }
    const out = EXEC[name](input || {});
    if (out.summary && !out.silent) { const a = log(name, out.summary, out.undo); sink && sink.push(a); ui.after(a); }
    delete out.undo;
    return out;
  }

  function undo(actionId) {
    const a = (D().aiActions || []).find(x => x.id === actionId); if (!a || !a.undo || a.undone) return false;
    const u = a.undo;
    if (u.type === 'event') Notify.removeEvent(u.id);
    else if (u.type === 'alarm') Notify.removeAlarm(u.id);
    else if (u.type === 'reminder') Notify.removeReminder(u.id);
    else if (u.type === 'course') Store.deleteCourse(u.id);
    else if (u.type === 'topic') { const c = Store.course(u.courseId); if (c) c.topics = c.topics.filter(t => t.id !== u.id); }
    else if (u.type === 'schedule') { const c = Store.course(u.courseId); if (c) c.schedule = u.before; }
    else if (u.type === 'goal') D().profile.dailyGoal = u.before;
    else if (u.type === 'rest') D().game.restMode = u.before;
    a.undone = true; Store.save(); return true;
  }

  const describe = (name, i) => ({
    create_calendar_event: 'membuat jadwal "' + i.title + '" pada ' + i.date + ' ' + i.time,
    delete_calendar_event: 'menghapus sebuah jadwal kalender',
    set_study_alarm: 'memasang alarm belajar ' + i.time + ' (' + ((i.days || []).join(', ') || 'setiap hari') + ')',
    delete_study_alarm: 'menghapus sebuah alarm belajar',
    create_reminder: 'membuat pengingat "' + i.message + '" pada ' + i.datetime,
    send_notification: 'mengirim notifikasi "' + i.title + '"',
    create_course: 'membuat course baru "' + i.title + '"',
    add_topic: 'menambah topik "' + i.title + '" ke ' + i.course_title,
    update_course_schedule: 'mengubah jadwal course ' + i.course_title,
    set_daily_goal: 'mengubah target harian menjadi ' + i.count + ' aktivitas',
    set_rest_mode: i.on ? 'menyalakan mode istirahat' : 'mematikan mode istirahat',
    open_screen: 'membuka layar ' + i.screen,
  }[name] || name);

  const SYSTEM = `Kamu punya hak akses ke aplikasi Kunang melalui tools (kalender, alarm, pengingat, notifikasi, course, jadwal, mode istirahat).
- Gunakan tools bila pengguna meminta, atau bila jelas membantu (mis. "ingatkan aku besok" → create_reminder). Panggil get_app_state dulu untuk tahu tanggal/jam sekarang dan jadwal yang ada.
- Setelah bertindak, sebutkan singkat apa yang kamu lakukan. Jangan mengaku melakukan sesuatu bila tool gagal atau ditolak.
- Jangan menghapus apa pun kecuali diminta jelas. Hormati waktu istirahat: jangan menjadwalkan belajar larut malam (setelah 22:00) kecuali diminta.
- Waktu memakai zona waktu perangkat pengguna.`;

  window.EduTools = { TOOLS, PERMS, MODE_LABEL, perms, bind, call, undo, describe, SYSTEM, state };
})();
