/* Kunang — Jembatan aplikasi Android (Capacitor).
   Di browser biasa file ini tidak melakukan apa-apa (Native.isNative = false).
   Di APK:
   - Alarm, pengingat, dan jadwal dipasang sebagai notifikasi sistem Android, jadi tetap berbunyi saat aplikasi ditutup.
   - Notifikasi dari Nala muncul di bilah notifikasi saat aplikasi di latar.
   - Tombol kembali Android menutup sheet / kembali ke layar sebelumnya.
   - Ekspor file (.json, .ics) lewat menu Bagikan Android.
   - Impor website tanpa batasan CORS (permintaan HTTP native). */
(function () {
  const Cap = window.Capacitor;
  const isNative = !!(Cap && typeof Cap.isNativePlatform === 'function' && Cap.isNativePlatform());
  // registerPlugin berasal dari inti JS Capacitor (js/capacitor.js, disalin saat build APK).
  const reg = (window.capacitorExports && window.capacitorExports.registerPlugin) || (Cap && Cap.registerPlugin);
  const cache = {};
  const plugin = name => {
    if (cache[name]) return cache[name];
    let p = Cap && Cap.Plugins && Cap.Plugins[name];
    if (!p && reg) { try { p = reg(name); } catch (e) { p = null; } }
    return (cache[name] = p || null);
  };

  const Native = { isNative, ready: false, problem: '', saveFile: null, fetchText: null, sync: () => {}, test: null, status: () => ({}) };
  window.Native = Native;
  if (!isNative) return;
  if (!reg && !(Cap.Plugins && Cap.Plugins.LocalNotifications)) {
    Native.problem = 'Modul native Capacitor tidak termuat (js/capacitor.js). Notifikasi di luar aplikasi tidak aktif.';
    console.error(Native.problem);
  }

  document.documentElement.classList.add('native');
  const LN = plugin('LocalNotifications'), AppP = plugin('App'), FS = plugin('Filesystem'), Share = plugin('Share'), Http = plugin('CapacitorHttp');
  const D = () => Store.data;
  const IDS_KEY = 'eduos.native.ids';
  const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const idOf = s => { let x = 7; for (const ch of String(s)) x = (x * 31 + ch.charCodeAt(0)) | 0; return (Math.abs(x) % 2000000000) + 1; };

  /* ---------- Izin ---------- */
  let perm = 'default';
  async function checkPerm() {
    if (!LN) { perm = 'unsupported'; return perm; }
    try { const r = await LN.checkPermissions(); perm = r.display === 'granted' ? 'granted' : r.display === 'denied' ? 'denied' : 'default'; } catch (e) { /* abaikan */ }
    return perm;
  }
  async function requestPerm() {
    if (!LN) return 'unsupported';
    try {
      const r = await LN.requestPermissions(); perm = r.display === 'granted' ? 'granted' : 'denied';
      if (perm === 'granted') {
        // Android 12+: alarm tepat waktu butuh izin khusus.
        try { const ex = await LN.checkExactNotificationSetting(); if (ex && ex.exact_alarm && ex.exact_alarm !== 'granted') await LN.changeExactNotificationSetting(); } catch (e) { /* versi plugin lama */ }
        await sync();
      }
    } catch (e) { perm = 'denied'; }
    return perm;
  }

  /* ---------- Kanal ---------- */
  async function channels() {
    try {
      await LN.createChannel({ id: 'alarm', name: 'Alarm belajar', description: 'Alarm sesi belajar', importance: 5, visibility: 1, vibration: true, lights: true, lightColor: '#D8FF6A' });
      await LN.createChannel({ id: 'info', name: 'Pengingat & Nala', description: 'Pengingat, jadwal, dan pesan dari Nala', importance: 4, visibility: 1, vibration: true });
    } catch (e) { /* abaikan */ }
  }

  /* ---------- Sinkron jadwal ke notifikasi sistem ---------- */
  function plan() {
    const d = D(), now = Date.now(), out = [];
    const base = { smallIcon: 'ic_stat_eduos', iconColor: '#FFC83D' };
    (d.alarms || []).forEach(a => {
      if (!a.enabled) return;
      const [hh, mm] = String(a.time || '19:00').split(':').map(Number);
      const body = 'Alarm belajar ' + a.time + '. Yuk mulai sesi singkat!';
      const extra = { link: 'learn' };
      if (!a.days || !a.days.length) out.push(Object.assign({ id: idOf('al-' + a.id), title: a.label || 'Alarm belajar', body, channelId: 'alarm', schedule: { on: { hour: hh, minute: mm }, allowWhileIdle: true }, extra }, base));
      else a.days.forEach(day => { const w = DAYS.indexOf(day); if (w >= 0) out.push(Object.assign({ id: idOf('al-' + a.id + '-' + w), title: a.label || 'Alarm belajar', body, channelId: 'alarm', schedule: { on: { weekday: w + 1, hour: hh, minute: mm }, allowWhileIdle: true }, extra }, base)); });
    });
    (d.reminders || []).forEach(r => {
      const at = new Date(r.at); if (r.fired || +at <= now) return;
      out.push(Object.assign({ id: idOf('rm-' + r.id), title: 'Pengingat', body: r.message, channelId: 'info', schedule: { at, allowWhileIdle: true }, extra: { link: r.link || 'notifications' } }, base));
    });
    (d.events || []).forEach(ev => {
      if (ev.notified || !window.Notify) return;
      const s = Notify.evStart(ev), at = new Date(+s - (ev.remindBefore || 0) * 6e4); if (+at <= now) return;
      out.push(Object.assign({ id: idOf('ev-' + ev.id), title: ev.title, body: 'Mulai pukul ' + ev.time + (ev.note ? ' · ' + ev.note : ''), channelId: 'info', schedule: { at, allowWhileIdle: true }, extra: { link: 'calendar' } }, base));
    });
    // Streak: ingatkan malam ini bila belum belajar.
    try {
      const st = d.settings && d.settings.notif, s = window.Engine && Engine.streakInfo();
      const at = new Date(); at.setHours(19, 30, 0, 0);
      if (st && st.streak && s && !s.studiedToday && s.count > 0 && +at > now) out.push(Object.assign({ id: idOf('streak-' + Engine.dayKey(now)), title: 'Streak ' + s.count + ' hari menunggumu', body: 'Belajar 5 menit saja supaya cahaya Nala tidak redup.', channelId: 'info', schedule: { at, allowWhileIdle: true }, extra: { link: 'home' } }, base));
    } catch (e) { /* abaikan */ }
    return out.slice(0, 60);
  }
  let syncing = null;
  async function sync() {
    if (!LN || perm !== 'granted') return;
    if (syncing) return syncing;
    syncing = (async () => {
      try {
        const old = JSON.parse(localStorage.getItem(IDS_KEY) || '[]');
        if (old.length) await LN.cancel({ notifications: old.map(id => ({ id })) });
        const list = plan();
        if (list.length) await LN.schedule({ notifications: list });
        localStorage.setItem(IDS_KEY, JSON.stringify(list.map(n => n.id)));
      } catch (e) { console.warn('Native sync', e); }
      finally { syncing = null; }
    })();
    return syncing;
  }
  let syncTimer = null;
  const syncSoon = () => { clearTimeout(syncTimer); syncTimer = setTimeout(sync, 1200); };
  Native.sync = sync;
  /** Notifikasi uji 5 detik lagi — tutup aplikasi untuk mengecek notifikasi di luar aplikasi. */
  Native.test = async () => {
    if (!LN) throw new Error(Native.problem || 'Plugin notifikasi tidak tersedia.');
    if (perm !== 'granted' && (await requestPerm()) !== 'granted') throw new Error('Izin notifikasi belum diberikan.');
    await LN.schedule({ notifications: [{ id: idOf('test-' + Date.now()), title: 'Tes notifikasi Kunang', body: 'Berhasil! Alarm dan pengingat akan muncul seperti ini walau aplikasi ditutup.', channelId: 'alarm', smallIcon: 'ic_stat_eduos', iconColor: '#FFC83D', schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true }, extra: { link: 'notifications' } }] });
  };
  Native.status = () => ({ perm, plugin: !!LN, scheduled: JSON.parse(localStorage.getItem(IDS_KEY) || '[]').length });

  /* ---------- File & HTTP ---------- */
  Native.saveFile = async (name, text, mime) => {
    const r = await FS.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
    try { await Share.share({ title: name, text: name, files: [r.uri], dialogTitle: 'Simpan atau bagikan ' + name }); }
    catch (e) {
      if (/cancel/i.test(String(e && e.message))) return 'cancel';
      await FS.writeFile({ path: name, data: text, directory: 'DOCUMENTS', encoding: 'utf8' });
      return 'documents';
    }
    return 'shared';
  };
  /** Gambar PNG (base64) → menu share Android; cadangan: simpan ke Dokumen. */
  Native.shareImage = async (name, b64, text, saveOnly) => {
    if (saveOnly) { await FS.writeFile({ path: name, data: b64, directory: 'DOCUMENTS' }); return 'documents'; }
    const r = await FS.writeFile({ path: name, data: b64, directory: 'CACHE' });
    try { await Share.share({ title: 'Kunang', text, files: [r.uri], dialogTitle: 'Bagikan pencapaian' }); }
    catch (e) {
      if (/cancel/i.test(String(e && e.message))) return 'cancel';
      await FS.writeFile({ path: name, data: b64, directory: 'DOCUMENTS' });
      return 'documents';
    }
    return 'shared';
  };
  Native.fetchText = async url => {
    const r = await Http.get({ url, responseType: 'text', headers: { Accept: 'text/html,application/xhtml+xml,*/*;q=0.8' } });
    if (r.status < 200 || r.status >= 300) throw new Error('HTTP ' + r.status);
    return typeof r.data === 'string' ? r.data : JSON.stringify(r.data);
  };

  /* ---------- Pasang kait setelah semua skrip dimuat ---------- */
  function hook() {
    if (!LN || !AppP) return;
    if (window.Notify) {
      Notify.permission = () => perm;
      Notify.requestPermission = requestPerm;
      const push = Notify.push;
      Notify.push = function (n) {
        const res = push.apply(this, arguments);
        if (document.hidden && res && !(n && n.silent) && perm === 'granted') LN.schedule({ notifications: [{ id: idOf('n-' + res.id), title: res.title, body: res.body, channelId: 'info', smallIcon: 'ic_stat_eduos', iconColor: '#FFC83D', extra: { link: res.link || 'notifications' } }] }).catch(() => {});
        return res;
      };
    }
    const save = Store.save;
    Store.save = function () { const r = save.apply(this, arguments); syncSoon(); return r; };

    LN.addListener('localNotificationActionPerformed', e => {
      const link = e && e.notification && e.notification.extra && e.notification.extra.link;
      if (window.EduApp) EduApp.open(link || 'notifications');
    });
    AppP.addListener('backButton', () => {
      const A = window.EduApp; if (!A) return;
      if (A.handleBack()) return;
      AppP.minimizeApp();
    });
    AppP.addListener('appStateChange', s => { if (s.isActive && window.Notify) { Notify.tick(); syncSoon(); } });
  }

  window.addEventListener('DOMContentLoaded', async () => {
    hook();
    if (!LN) { if (window.EduApp) EduApp.refresh(); return; }
    Native.ready = true;
    await channels();
    await checkPerm();
    if (perm === 'default') await requestPerm(); else await sync();
    if (window.EduApp) EduApp.refresh();
  });
})();
