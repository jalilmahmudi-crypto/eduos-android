/* Kunang — Notifikasi, kalender, alarm belajar, dan pengingat.
   - Pusat notifikasi di dalam aplikasi (selalu bekerja).
   - Notifikasi sistem Android lewat service worker saat izin diberikan.
   - Saat aplikasi ditutup, browser tidak bisa menjadwalkan alarm tepat waktu; karena itu setiap
     jadwal bisa diekspor ke kalender HP (.ics / Google Calendar) yang punya alarm sendiri. */
(function () {
  const D = () => Store.data;
  const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']; // index = Date.getDay()
  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => { const x = new Date(d); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
  const hm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
  let onBanner = null, onAlarm = null, timer = null;

  function ensure() {
    const d = D();
    d.notifications = d.notifications || []; d.events = d.events || []; d.alarms = d.alarms || []; d.reminders = d.reminders || [];
    d.settings = d.settings || {};
    d.settings.notif = Object.assign({ system: true, streak: true, schedule: true, aiDaily: true, sound: true }, d.settings.notif || {});
    d.settings.flags = d.settings.flags || {};
  }

  /* ---------------- Push ---------------- */
  function push({ title, body, kind, link, silent }) {
    ensure();
    const clean = t => window.Icons ? Icons.strip(t) : t;
    const n = { id: Store.uid(), at: Store.now(), title: clean(title), body: clean(body || ''), kind: kind || 'system', link: link || null, read: false };
    D().notifications.unshift(n);
    D().notifications = D().notifications.slice(0, 150);
    Store.save();
    if (!silent) {
      onBanner && onBanner(n);
      if (D().settings.notif.system && document.hidden) systemNotify(n);
    }
    return n;
  }
  async function systemNotify(n) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
      const opts = { body: n.body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: n.id, data: { link: n.link }, vibrate: [120, 60, 120] };
      if (reg) reg.showNotification(n.title, opts); else new Notification(n.title, opts);
    } catch (e) { /* abaikan */ }
  }
  async function requestPermission() {
    if (!('Notification' in window)) return 'unsupported';
    const r = await Notification.requestPermission();
    if (r === 'granted') registerPeriodic();
    return r;
  }
  const permission = () => ('Notification' in window) ? Notification.permission : 'unsupported';
  const unread = () => (D().notifications || []).filter(n => !n.read).length;
  function markAllRead() { (D().notifications || []).forEach(n => n.read = true); Store.save(); }

  /* ---------------- Sound ---------------- */
  let actx = null, ringing = null;
  function beep(times) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime;
      for (let i = 0; i < (times || 3); i++) [0, 0.18].forEach((o, k) => {
        const osc = actx.createOscillator(), g = actx.createGain();
        osc.type = 'sine'; osc.frequency.value = k ? 1046 : 784;
        g.gain.setValueAtTime(0.0001, t0 + i * 0.9 + o); g.gain.exponentialRampToValueAtTime(0.25, t0 + i * 0.9 + o + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.9 + o + 0.16);
        osc.connect(g).connect(actx.destination); osc.start(t0 + i * 0.9 + o); osc.stop(t0 + i * 0.9 + o + 0.2);
      });
    } catch (e) { /* audio tidak tersedia */ }
  }
  function startRing() { stopRing(); if (!D().settings.notif.sound) return; beep(3); ringing = setInterval(() => beep(3), 3000); setTimeout(stopRing, 60000); if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]); }
  function stopRing() { clearInterval(ringing); ringing = null; }

  /* ---------------- Calendar events ---------------- */
  function addEvent(e) {
    ensure();
    const ev = Object.assign({ id: Store.uid(), title: 'Sesi belajar', date: dayKey(Date.now()), time: '19:00', duration: 30, remindBefore: 10, note: '', courseId: '', topicId: '', by: 'user', notified: false, createdAt: Store.now() }, e);
    D().events.push(ev); Store.save(); syncSW(); return ev;
  }
  function removeEvent(id) { D().events = D().events.filter(e => e.id !== id); Store.save(); syncSW(); }
  const evStart = ev => new Date(ev.date + 'T' + (ev.time || '00:00'));
  function eventsOn(key) {
    ensure();
    const list = D().events.filter(e => e.date === key).map(e => Object.assign({ kind: 'event' }, e));
    // jadwal course & alarm berulang ikut tampil di kalender
    const dow = DAYS[new Date(key + 'T12:00').getDay()];
    D().alarms.filter(a => a.enabled && (!a.days.length || a.days.includes(dow))).forEach(a => list.push({ id: a.id, kind: 'alarm', title: (a.label || 'Alarm belajar'), time: a.time, date: key, by: a.by }));
    D().courses.forEach(c => { const s = c.schedule; if (s && s.days && s.days.includes(dow)) list.push({ id: 'sch-' + c.id, kind: 'schedule', title: 'Jadwal ' + c.title, time: s.time || '', duration: s.minutes, date: key, by: 'user' }); if (s && s.deadline === key) list.push({ id: 'dl-' + c.id, kind: 'deadline', title: 'Tenggat: ' + (s.target || c.title), date: key, time: '', by: 'user' }); });
    D().reminders.filter(r => dayKey(r.at) === key).forEach(r => list.push({ id: r.id, kind: 'reminder', title: r.message, time: hm(new Date(r.at)), date: key, by: r.by }));
    return list.sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
  }
  function upcoming(n) {
    ensure();
    const out = [], today = new Date();
    for (let i = 0; i < 14 && out.length < (n || 5); i++) {
      const d = new Date(today); d.setDate(d.getDate() + i);
      eventsOn(dayKey(d)).forEach(e => { if (out.length < (n || 5) && (i > 0 || !e.time || e.time >= hm(today))) out.push(Object.assign({ dayOffset: i }, e)); });
    }
    return out;
  }

  /* ---------------- Alarms & reminders ---------------- */
  function addAlarm(a) { ensure(); const al = Object.assign({ id: Store.uid(), time: '19:00', days: [], label: 'Waktunya belajar!', enabled: true, by: 'user', lastFired: '' }, a); D().alarms.push(al); Store.save(); syncSW(); return al; }
  function removeAlarm(id) { D().alarms = D().alarms.filter(a => a.id !== id); Store.save(); syncSW(); }
  function addReminder(r) { ensure(); const rm = Object.assign({ id: Store.uid(), at: new Date(Date.now() + 36e5).toISOString(), message: 'Waktunya belajar!', by: 'user', fired: false }, r); D().reminders.push(rm); Store.save(); syncSW(); return rm; }
  function removeReminder(id) { D().reminders = D().reminders.filter(r => r.id !== id); Store.save(); syncSW(); }
  function snooze(label, minutes) { return addReminder({ at: new Date(Date.now() + minutes * 6e4).toISOString(), message: label + ' (ditunda)' }); }

  /* ---------------- Scheduler ---------------- */
  function tick() {
    ensure();
    const now = new Date(), today = dayKey(now), dow = DAYS[now.getDay()], st = D().settings, flags = st.flags;
    let changed = false;
    for (const a of D().alarms) {
      if (!a.enabled || (a.days.length && !a.days.includes(dow))) continue;
      const at = new Date(today + 'T' + a.time);
      if (now >= at && now - at < 15 * 6e4 && a.lastFired !== today) {
        a.lastFired = today; changed = true;
        const n = push({ title: (a.label || 'Alarm belajar'), body: 'Alarm belajar ' + a.time + '. Yuk mulai sesi singkat!', kind: 'alarm', link: 'learn' });
        if (document.hidden) systemNotify(n);
        onAlarm && onAlarm(a); startRing();
      }
    }
    for (const ev of D().events) {
      if (ev.notified) continue;
      const s = evStart(ev), remindAt = new Date(s - (ev.remindBefore || 0) * 6e4), end = new Date(+s + (ev.duration || 30) * 6e4);
      if (now >= remindAt) {
        ev.notified = true; changed = true;
        if (now < end) push({ title: ev.title, body: (now < s ? 'Mulai pukul ' + ev.time : 'Sedang berlangsung') + (ev.note ? ' · ' + ev.note : ''), kind: 'event', link: 'calendar' });
        else if (now - end < 12 * 36e5) push({ title: 'Terlewat: ' + ev.title, body: 'Jadwal ' + ev.date + ' ' + ev.time + '. Mau dijadwalkan ulang?', kind: 'event', link: 'calendar' });
      }
    }
    for (const r of D().reminders) {
      if (r.fired || new Date(r.at) > now) continue;
      r.fired = true; changed = true;
      const late = now - new Date(r.at) > 30 * 6e4;
      push({ title: (late ? 'Pengingat terlewat' : 'Pengingat'), body: r.message, kind: 'reminder', link: r.link || null });
    }
    // Streak dalam bahaya (malam hari, belum belajar)
    if (st.notif.streak && now.getHours() >= 19 && flags.streakNotified !== today && window.Engine) {
      const s = Engine.streakInfo();
      if (s.state === 'pending' && s.count > 0) { flags.streakNotified = today; changed = true; push({ title: 'Streak ' + s.count + ' hari menunggumu', body: s.missed ? 'Kemarin terlewat. Belajar hari ini supaya cahaya Nala tidak redup!' : 'Belajar sebentar hari ini untuk menjaga cahaya Nala.', kind: 'streak', link: 'home' }); }
    }
    // Jadwal course hari ini
    if (st.notif.schedule && now.getHours() >= 16 && flags.scheduleNotified !== today && window.Engine && !Engine.streakInfo().studiedToday) {
      const cs = D().courses.filter(c => c.schedule && c.schedule.days && c.schedule.days.includes(dow));
      if (cs.length) { flags.scheduleNotified = today; changed = true; push({ title: 'Jadwal belajar hari ini', body: cs.map(c => c.title + ' (' + (c.schedule.minutes || 30) + ' mnt)').join(', '), kind: 'schedule', link: 'learn' }); }
    }
    if (changed) { Store.save(); syncSW(); }
  }
  function start(cb) {
    ensure(); onBanner = cb.banner; onAlarm = cb.alarm;
    tick(); clearInterval(timer); timer = setInterval(tick, 15000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
    syncSW(); if (permission() === 'granted') registerPeriodic();
  }

  /* ---------------- Background (best-effort) ----------------
     Service worker tidak bisa membaca localStorage, jadi ringkasan jadwal disimpan ke Cache Storage. */
  async function syncSW() {
    if (!('caches' in window)) return;
    try {
      const s = window.Engine ? Engine.streakInfo() : null;
      const state = { lastStudy: s && s.studiedToday ? dayKey(Date.now()) : '', streak: s ? s.count : 0, reminders: (D().reminders || []).filter(r => !r.fired).map(r => ({ id: r.id, at: r.at, message: r.message })), alarms: (D().alarms || []).filter(a => a.enabled).map(a => ({ id: a.id, time: a.time, days: a.days, label: a.label })) };
      const c = await caches.open('eduos-state'); await c.put('state.json', new Response(JSON.stringify(state), { headers: { 'content-type': 'application/json' } }));
    } catch (e) { /* abaikan */ }
  }
  async function registerPeriodic() {
    try {
      const reg = await navigator.serviceWorker.ready;
      if ('periodicSync' in reg) await reg.periodicSync.register('eduos-check', { minInterval: 6 * 36e5 });
    } catch (e) { /* tidak didukung / belum diinstal */ }
  }

  /* ---------------- Export ke kalender HP ---------------- */
  const icsDate = d => d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + '00Z';
  const icsEsc = s => String(s || '').replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const BYDAY = { Min: 'SU', Sen: 'MO', Sel: 'TU', Rab: 'WE', Kam: 'TH', Jum: 'FR', Sab: 'SA' };
  function ics() {
    ensure();
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kunang//ID', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Kunang'];
    const alarm = (min, text) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(text), 'TRIGGER:-PT' + Math.max(0, min) + 'M', 'END:VALARM'];
    for (const ev of D().events) {
      const s = evStart(ev), e = new Date(+s + (ev.duration || 30) * 6e4);
      L.push('BEGIN:VEVENT', 'UID:' + ev.id + '@eduos', 'DTSTAMP:' + icsDate(new Date()), 'DTSTART:' + icsDate(s), 'DTEND:' + icsDate(e), 'SUMMARY:' + icsEsc(ev.title), 'DESCRIPTION:' + icsEsc(ev.note || 'Sesi belajar Kunang'), ...alarm(ev.remindBefore || 0, ev.title), 'END:VEVENT');
    }
    for (const a of D().alarms.filter(x => x.enabled)) {
      const first = new Date(dayKey(Date.now()) + 'T' + a.time), e = new Date(+first + 30 * 6e4);
      const rule = 'RRULE:FREQ=' + (a.days.length ? 'WEEKLY;BYDAY=' + a.days.map(d => BYDAY[d]).join(',') : 'DAILY');
      L.push('BEGIN:VEVENT', 'UID:' + a.id + '@eduos', 'DTSTAMP:' + icsDate(new Date()), 'DTSTART:' + icsDate(first), 'DTEND:' + icsDate(e), rule, 'SUMMARY:' + icsEsc((a.label || 'Alarm belajar')), ...alarm(0, a.label || 'Waktunya belajar'), 'END:VEVENT');
    }
    for (const r of D().reminders.filter(x => !x.fired)) {
      const s = new Date(r.at);
      L.push('BEGIN:VEVENT', 'UID:' + r.id + '@eduos', 'DTSTAMP:' + icsDate(new Date()), 'DTSTART:' + icsDate(s), 'DTEND:' + icsDate(new Date(+s + 15 * 6e4)), 'SUMMARY:' + icsEsc(r.message), ...alarm(0, r.message), 'END:VEVENT');
    }
    L.push('END:VCALENDAR');
    return L.join('\r\n');
  }
  function googleCalUrl(ev) {
    const s = evStart(ev), e = new Date(+s + (ev.duration || 30) * 6e4);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(ev.title) + '&dates=' + icsDate(s) + '/' + icsDate(e) + '&details=' + encodeURIComponent((ev.note || '') + '\nDibuat di Kunang');
  }

  window.Notify = { DAYS, dayKey, hm, push, requestPermission, permission, unread, markAllRead, beep, startRing, stopRing, addEvent, removeEvent, eventsOn, upcoming, evStart, addAlarm, removeAlarm, addReminder, removeReminder, snooze, tick, start, ics, googleCalUrl, ensure, syncSW };
})();
