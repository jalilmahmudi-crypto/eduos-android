/* Kunang — Store: database lokal (localStorage) sebagai sumber kebenaran prototipe.
   Catatan: Database engine final masih TBD (PRD Dok. 12). */
(function () {
  const KEY = 'eduos.data.v1';
  const AI_KEY = 'eduos.ai.v1';

  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const now = () => new Date().toISOString();

  function defaults() {
    return {
      profile: {
        name: '', avatar: 'aurora', goal: '', fields: '', studyTime: '30', dailyGoal: '2',
        presentation: 'contoh', aiStyle: 'socratic', theme: 'dark',
      },
      courses: [],
      assessments: [],
      activity: [],
      game: { xp: 0, rp: 0, restMode: false, restReason: '', questsDone: {} },
      achievements: [],
      portfolio: [],
      recovery: [],
      insights: [],
      notifications: [], events: [], alarms: [], reminders: [], aiActions: [],
      settings: {},
      createdAt: now(),
    };
  }

  let data;
  try { data = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { data = defaults(); }

  // Migrasi: emoji lama -> kunci ikon/warna (lihat js/icons.js).
  if (window.Icons) {
    let mig = false;
    if (!Icons.AVATARS.includes(data.profile.avatar)) { data.profile.avatar = Icons.AVATARS[0]; mig = true; }
    (data.courses || []).forEach(c => { if (Icons.fixCourse(c)) mig = true; });
    (data.achievements || []).forEach(a => { if (!Icons.has(a.ic)) { const def = { 'first-course': 'rocket', 'first-quiz': 'quiz', 'first-mastery': 'brain', 'five-mastery': 'gem', comeback: 'zap', 'streak-7': 'flame', curious: 'chat' }; a.ic = def[a.id] || 'medal'; mig = true; } });
    (data.notifications || []).forEach(n => { const t = Icons.strip(n.title), b = Icons.strip(n.body); if (t !== n.title || b !== n.body) { n.title = t; n.body = b; mig = true; } });
    (data.aiActions || []).forEach(a => { const t = Icons.strip(a.summary); if (t !== a.summary) { a.summary = t; mig = true; } });
    if (mig) try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* abaikan */ }
  }

  let quotaWarned = 0;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (e) {
      // Penyimpanan browser penuh (biasanya karena materi besar).
      if (Date.now() - quotaWarned > 10000) { quotaWarned = Date.now(); alert('Penyimpanan perangkat penuh. Hapus beberapa materi besar atau ekspor data dulu, lalu coba lagi.'); }
      throw e;
    }
  }

  /* ---- Konfigurasi AI (API key) ----
     Disimpan terpisah dari data belajar. Pengguna bisa memilih "hanya sesi ini"
     (sessionStorage, hilang saat tab ditutup) atau "ingat di perangkat ini". */
  function loadAI() {
    const raw = sessionStorage.getItem(AI_KEY) || localStorage.getItem(AI_KEY);
    try { return Object.assign({ provider: 'anthropic', model: '', apiKey: '', baseUrl: '', remember: false }, JSON.parse(raw || '{}')); }
    catch (e) { return { provider: 'anthropic', model: '', apiKey: '', baseUrl: '', remember: false }; }
  }
  function saveAI(cfg) {
    sessionStorage.removeItem(AI_KEY);
    localStorage.removeItem(AI_KEY);
    const target = cfg.remember ? localStorage : sessionStorage;
    target.setItem(AI_KEY, JSON.stringify(cfg));
  }
  function clearAI() { sessionStorage.removeItem(AI_KEY); localStorage.removeItem(AI_KEY); }

  const Store = {
    uid, now,
    get data() { return data; },
    save,
    loadAI, saveAI, clearAI,

    course(id) { return data.courses.find(c => c.id === id); },
    topic(course, tid) { return course && course.topics.find(t => t.id === tid); },

    addCourse({ title, desc, icon, tone }) {
      const TONES = ['violet', 'cyan', 'orange', 'pink', 'green', 'blue', 'gold'];
      const c = { id: uid(), title, desc: desc || '', icon: icon || 'book', tone: tone || TONES[data.courses.length % TONES.length], createdAt: now(), topics: [], materials: [], convos: [], schedule: { days: [], minutes: 30, target: '' } };
      data.courses.push(c); save(); return c;
    },
    deleteCourse(id) {
      const gone = data.courses.find(c => c.id === id);
      if (gone && window.Convos) (gone.convos || []).forEach(v => v.messages.forEach(m => (m.attachments || []).forEach(a => Convos.delBlob(a.id))));
      data.courses = data.courses.filter(c => c.id !== id);
      data.assessments = data.assessments.filter(a => a.courseId !== id);
      data.recovery = data.recovery.filter(r => r.courseId !== id);
      save();
    },
    addTopic(course, title, prereq) {
      const t = { id: uid(), title, prereq: prereq || [], mastery: null, evidence: 0, history: [], studied: false, createdAt: now() };
      course.topics.push(t); save(); return t;
    },
    addMaterial(course, m) {
      const mat = Object.assign({ id: uid(), createdAt: now() }, m);
      course.materials.push(mat); save(); return mat;
    },
    log(type, extra) {
      data.activity.push(Object.assign({ id: uid(), at: now(), type }, extra || {}));
      if (data.activity.length > 3000) data.activity = data.activity.slice(-3000);
      save();
    },
    exportJSON() { return JSON.stringify(data, null, 2); },
    importJSON(text) { const d = JSON.parse(text); data = Object.assign(defaults(), d); save(); },
    reset() { data = defaults(); save(); },
  };

  window.Store = Store;
})();
