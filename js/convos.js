/* Kunang — Percakapan AI Tutor.
   Setiap course punya daftar percakapan sendiri (course.convos). Teks pesan disimpan bersama data
   Kunang; isi lampiran (gambar/dokumen) disimpan di IndexedDB agar tidak memenuhi localStorage. */
(function () {
  const D = () => Store.data;

  /* ---------------- IndexedDB untuk lampiran ---------------- */
  let dbP = null;
  function db() {
    if (!dbP) dbP = new Promise((res, rej) => {
      const r = indexedDB.open('eduos', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('blobs');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbP;
  }
  async function idb(mode, fn) { const d = await db(); return new Promise((res, rej) => { const tx = d.transaction('blobs', mode), st = tx.objectStore('blobs'); const rq = fn(st); tx.oncomplete = () => res(rq && rq.result); tx.onerror = () => rej(tx.error); }); }
  const putBlob = (id, v) => idb('readwrite', st => st.put(v, id));
  const getBlob = id => idb('readonly', st => st.get(id));
  const delBlob = id => idb('readwrite', st => st.delete(id)).catch(() => {});

  /* ---------------- Model ---------------- */
  function ensure(c) {
    if (!c.convos) {
      c.convos = [];
      if (c.chat && c.chat.length) {
        c.convos.push({ id: Store.uid(), title: 'Percakapan sebelumnya', pinned: false, createdAt: c.chat[0].at || Store.now(), updatedAt: c.chat[c.chat.length - 1].at || Store.now(),
          messages: c.chat.map(m => ({ id: Store.uid(), role: m.role, content: m.content, at: m.at || Store.now(), actions: m.actions || [], status: m.error ? 'error' : 'done' })) });
      }
      delete c.chat; Store.save();
    }
    return c.convos;
  }
  const sorted = c => ensure(c).slice().sort((a, b) => (b.pinned - a.pinned) || String(b.updatedAt).localeCompare(String(a.updatedAt)));
  const get = (c, id) => ensure(c).find(x => x.id === id);
  function create(c, extra) {
    const v = Object.assign({ id: Store.uid(), title: 'Percakapan baru', pinned: false, createdAt: Store.now(), updatedAt: Store.now(), messages: [], topicId: '', mode: 'bebas' }, extra);
    ensure(c).push(v); setCurrent(c, v.id); Store.save(); return v;
  }
  function current(c) {
    const g = D().game; g.lastConvo = g.lastConvo || {};
    let v = get(c, g.lastConvo[c.id]);
    if (!v) v = sorted(c)[0];
    if (!v) v = create(c);
    return v;
  }
  function setCurrent(c, id) { const g = D().game; g.lastConvo = g.lastConvo || {}; g.lastConvo[c.id] = id; }
  function touch(v) { v.updatedAt = Store.now(); }
  function autoTitle(v) {
    if (v.title !== 'Percakapan baru') return;
    const first = v.messages.find(m => m.role === 'user' && m.content.trim());
    if (first) v.title = first.content.replace(/\s+/g, ' ').trim().slice(0, 42) + (first.content.length > 42 ? '…' : '');
  }
  function remove(c, id) {
    const v = get(c, id); if (!v) return;
    v.messages.forEach(m => (m.attachments || []).forEach(a => delBlob(a.id)));
    c.convos = c.convos.filter(x => x.id !== id); Store.save();
  }
  function clear(v) { v.messages.forEach(m => (m.attachments || []).forEach(a => delBlob(a.id))); v.messages = []; touch(v); Store.save(); }
  /** Hapus pesan setelah index tertentu (untuk edit / regenerate). */
  function truncate(v, idx) { v.messages.slice(idx).forEach(m => (m.attachments || []).forEach(a => delBlob(a.id))); v.messages = v.messages.slice(0, idx); }

  function search(q) {
    const s = q.toLowerCase().trim(); if (!s) return [];
    const out = [];
    for (const c of D().courses) for (const v of ensure(c)) {
      let hit = v.title.toLowerCase().includes(s) ? v.title : null;
      if (!hit) { const m = v.messages.find(m => (m.content || '').toLowerCase().includes(s)); if (m) { const i = m.content.toLowerCase().indexOf(s); hit = (i > 30 ? '…' : '') + m.content.slice(Math.max(0, i - 30), i + 60).replace(/```[\s\S]*/, '').replace(/\s+/g, ' '); } }
      if (hit) out.push({ course: c, convo: v, snippet: hit });
    }
    return out.slice(0, 40);
  }
  const userMsgCount = () => D().courses.reduce((n, c) => n + ensure(c).reduce((k, v) => k + v.messages.filter(m => m.role === 'user').length, 0), 0);

  /** Pesan yang sedang dialirkan ketika aplikasi ditutup → tandai terputus. */
  function recover() {
    let changed = false;
    for (const c of D().courses) for (const v of ensure(c)) for (const m of v.messages) if (m.status === 'streaming') { m.status = 'error'; m.error = 'Jawaban terputus (aplikasi ditutup atau koneksi hilang).'; changed = true; }
    if (changed) Store.save();
  }

  /* ---------------- Lampiran ---------------- */
  const IMG_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp'];
  async function prepare(file) {
    if (file.size > 25e6) throw new Error(file.name + ': terlalu besar (maks 25 MB).');
    const id = Store.uid();
    if (IMG_TYPES.includes(file.type) || /\.(jpe?g|png|webp|gif|bmp|heic)$/i.test(file.name)) {
      // Gambar digambar ulang lewat canvas → JPEG bersih (metadata/skrip ikut terbuang).
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas');
      cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k); cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
      const data = cv.toDataURL('image/jpeg', 0.82).split(',')[1];
      const t = document.createElement('canvas'), tk = 220 / Math.max(cv.width, cv.height); t.width = Math.round(cv.width * tk); t.height = Math.round(cv.height * tk); t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height);
      await putBlob(id, { kind: 'image', mediaType: 'image/jpeg', data });
      return { id, kind: 'image', name: file.name, thumb: t.toDataURL('image/jpeg', 0.6) };
    }
    if (/\.svg$/i.test(file.name)) throw new Error('File SVG tidak didukung demi keamanan. Gunakan PNG/JPG.');
    const r = await Materials.fromFile(file); // ekstraksi teks di perangkat (PDF, PPTX, DOCX, XLSX, teks)
    await putBlob(id, { kind: 'doc', text: r.content, title: r.title, type: r.type });
    return { id, kind: 'doc', name: file.name, docType: r.type, chars: r.content.length, truncated: r.truncated || 0 };
  }
  const load = id => getBlob(id);

  window.Convos = { ensure, sorted, get, create, current, setCurrent, touch, autoTitle, remove, clear, truncate, search, userMsgCount, recover, prepare, load, delBlob };
})();
