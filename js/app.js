/* Kunang — UI (mobile-first, gaya game). Render berbasis string + event delegation. */
(function () {
  const $ = s => document.querySelector(s);
  const view = $('#view');
  const D = () => Store.data;

  /* ================= Utilities ================= */
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function md(text) {
    let s = h(text);
    s = s.replace(/```([\s\S]*?)```/g, (_, c) => '<pre>' + c.replace(/^\w*\n/, '') + '</pre>');
    s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
    s = s.replace(/(^|\s)\*([^*\n]+)\*/g, '$1<i>$2</i>');
    s = s.replace(/^#{1,4}\s+(.+)$/gm, '<h4>$1</h4>');
    s = s.replace(/(?:^|\n)((?:[-•*] .+(?:\n|$))+)/g, (_, b) => '\n<ul>' + b.trim().split('\n').map(l => '<li>' + l.replace(/^[-•*] /, '') + '</li>').join('') + '</ul>');
    s = s.replace(/(?:^|\n)((?:\d+[.)] .+(?:\n|$))+)/g, (_, b) => '\n<ol>' + b.trim().split('\n').map(l => '<li>' + l.replace(/^\d+[.)] /, '') + '</li>').join('') + '</ol>');
    return s.replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>');
  }
  const fmtDate = iso => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const fmtTime = iso => new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const ytId = url => { const m = String(url).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : null; };
  const bar = (pct, cls) => `<div class="bar ${cls || ''}"><i style="width:${Math.max(0, Math.min(100, pct || 0))}%"></i></div>`;
  const ICO = (n, s, c) => Icons.I(n, s, c);
  const ICON = new Proxy({}, { get: (_, n) => Icons.I(String(n), n === 'lock' ? 22 : n === 'arrow' ? 18 : 20) });
  const KIND_IC = { ai: ['bot', 'violet'], reminder: ['bell', 'gold'], alarm: ['alarm', 'orange'], event: ['calendar', 'cyan'], deadline: ['target', 'pink'], streak: ['flame', 'orange'], schedule: ['book', 'blue'], achievement: ['medal', 'gold'], system: ['sparkle', 'violet'] };
  const kindTile = k => { const x = KIND_IC[k] || KIND_IC.system; return Icons.tile(x[0], x[1]); };
  const avatarOf = (p, cls) => Icons.avatar(p || D().profile, cls);
  const cIco = (c, s, cls) => Icons.course(c, s, cls);
  const noEmoji = s => Icons.strip(s);
  /** Editor avatar: karakter (jenjang/profesi + rambut + kulit), foto unggahan, atau inisial. Warna latar dipakai semua mode. */
  function avatarPicker(cur, name, p) {
    p = p || {};
    const ch = Object.assign({ role: 'sma', hair: 'short', skin: 0 }, p.avatarChar || {});
    const mode = p.avatarMode || (p.photo ? 'photo' : p.avatarChar ? 'char' : (p.name ? 'initials' : 'char'));
    const bg = Icons.AVATARS.includes(cur) ? cur : Icons.AVATARS[0];
    const roleBtn = r => `<label class="ava-role" title="${r.label}"><input type="radio" name="avaRole" value="${r.id}" ${r.id === ch.role ? 'checked' : ''}><span class="avatar md av-${bg} has-char">${AvaStyles.render({ role: r.id, hair: ch.hair, skin: ch.skin }, p.avatarStyle || 'kartun')}</span><small>${r.label}</small></label>`;
    const grp = g => Avatars.ROLES.filter(r => r.group === g).map(roleBtn).join('');
    return `<div class="ava-editor" data-name="${h(name || '')}">
      <div class="ava-top"><div class="ava-preview" id="avaPreview">${AvaStyles.framed(Object.assign({}, p, { name, avatar: bg, avatarMode: mode, avatarChar: ch }), 'xl')}</div>
        <div class="ava-mode">${[['char', 'Karakter'], ['photo', 'Foto'], ['initials', 'Inisial']].map(([k, l]) => `<label><input type="radio" name="avatarMode" value="${k}" ${k === mode ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></div>
      <div class="ava-pane" data-pane="char">
        <div class="ava-sec">Gaya gambar</div><div class="ava-styles">${AvaStyles.STYLES.map(st => `<label class="ava-style"><input type="radio" name="avaStyle" value="${st.id}" ${(p.avatarStyle || 'kartun') === st.id ? 'checked' : ''}><span class="avatar md av-${bg} has-char st-${st.id}">${AvaStyles.render(ch, st.id)}</span><small>${st.label}</small></label>`).join('')}</div>
        <div class="ava-sec">Jenjang sekolah</div><div class="ava-grid">${grp('jenjang')}</div>
        <div class="ava-sec">Profesi impian</div><div class="ava-grid">${grp('profesi')}</div>
        <div class="ava-sec">Pakaian adat Nusantara</div><div class="ava-grid">${grp('adat')}</div>
        <div class="ava-sec">Sahabat satwa Indonesia</div><div class="ava-grid">${grp('hewan')}</div>
        <div class="ava-sec">Rambut</div><div class="chips ava-chips">${Avatars.HAIRS.map(x => `<label class="ava-chip"><input type="radio" name="avaHair" value="${x.id}" ${x.id === ch.hair ? 'checked' : ''}><span>${x.label}</span></label>`).join('')}</div>
        <div class="ava-sec">Warna kulit</div><div class="ava-skins">${Avatars.SKIN.map((c, i) => `<label><input type="radio" name="avaSkin" value="${i}" ${i === (ch.skin | 0) ? 'checked' : ''}><span style="background:${c}"></span></label>`).join('')}</div>
      </div>
      <div class="ava-pane" data-pane="photo">
        <div class="row wrap"><label class="btn small secondary">${ICO('camera', 16)} Pilih / ambil foto<input type="file" accept="image/*" id="avaFile" hidden></label>
          <button type="button" class="btn small ghost" data-act="ava-photo-del" ${p.photo ? '' : 'hidden'}>${ICO('trash', 16)} Hapus foto</button></div>
        <div class="muted tiny" style="margin-top:6px">Foto dipotong persegi dan diperkecil, lalu disimpan di perangkat ini saja (tidak diunggah ke server).</div>
        <input type="hidden" name="photo" value="${h(p.photo || '')}">
      </div>
      <div class="ava-pane" data-pane="initials"><div class="muted tiny">Inisial nama di atas warna latar pilihanmu.</div></div>
      <div class="ava-sec">Warna latar</div>
      <div class="av-pick">${Icons.AVATARS.map(a => `<label title="${a}"><input type="radio" name="avatar" value="${a}" ${a === bg ? 'checked' : ''}><span class="avatar sm av-${a}"></span></label>`).join('')}</div>
      <div class="ava-sec">Motif latar</div>
      <div class="ava-pats">${AvaStyles.PATTERNS.map(x => `<label title="${x.label}"><input type="radio" name="avaPat" value="${x.id}" ${(p.avatarPat || 'none') === x.id ? 'checked' : ''}><span class="avatar sm av-${bg} ${x.id !== 'none' ? 'pat-' + x.id : ''}"></span><small>${x.label}</small></label>`).join('')}</div>
      <div class="ava-sec">Bingkai</div>
      <div class="ava-frames">${AvaStyles.FRAMES.map(fr => { const ok = AvaStyles.unlocked(fr.id); return `<label class="${ok ? '' : 'locked'}" title="${fr.label}${ok ? '' : ' — ' + fr.how}"><input type="radio" name="avaFrame" value="${fr.id}" ${(p.avatarFrame || 'none') === fr.id ? 'checked' : ''} ${ok ? '' : 'disabled'}><span class="ava-fr-prev"><span class="avatar sm av-${bg}"></span>${fr.id !== 'none' ? AvaStyles.frameSVG(fr.id) : ''}${ok ? '' : `<em>${ICO('lock', 12)}</em>`}</span><small>${ok ? fr.label : fr.how}</small></label>`; }).join('')}</div>
      <div class="ava-sec">Sampul profil</div>
      <div class="ava-covers">${AvaStyles.COVERS.map(cv => { const c0 = AvaStyles.coverHTML(cv); return `<label title="${h(c0.name)}"><input type="radio" name="cover" value="${cv}" ${(p.cover || 'langit') === cv ? 'checked' : ''}><span class="cv-prev" style="${c0.style}">${c0.deco}</span><small>${h(c0.name)}</small></label>`; }).join('')}</div>
    </div>`;
  }
  /** Ambil pilihan avatar dari form (dipakai editor & saat menyimpan). */
  function readAvatarForm(f) {
    const g = n => { const el = f.querySelector(`[name="${n}"]:checked`) || f.querySelector(`[name="${n}"]`); return el ? el.value : ''; };
    const mode = g('avatarMode') || 'char';
    return { avatar: g('avatar') || Icons.AVATARS[0], avatarMode: mode, avatarChar: { role: g('avaRole') || 'sma', hair: g('avaHair') || 'short', skin: Number(g('avaSkin')) || 0 }, photo: g('photo') || '', avatarStyle: g('avaStyle') || 'kartun', avatarPat: g('avaPat') || 'none', avatarFrame: g('avaFrame') || 'none', cover: g('cover') || 'langit' };
  }
  function bindAvatarPicker() {
    const ed = view.querySelector('.ava-editor'); if (!ed) return;
    const f = ed.closest('form'), nameEl = f.querySelector('input[name=name]');
    const panes = () => { const m = readAvatarForm(f).avatarMode; ed.querySelectorAll('.ava-pane').forEach(p => { p.hidden = p.dataset.pane !== m; }); };
    const preview = () => { const a = readAvatarForm(f); $('#avaPreview').innerHTML = AvaStyles.framed(Object.assign(a, { name: nameEl ? nameEl.value : '' }), 'xl'); };
    const thumbs = () => {
      const a = readAvatarForm(f);
      ed.querySelectorAll('.ava-role').forEach(l => { const r = l.querySelector('input').value, av = l.querySelector('.avatar'); av.className = `avatar md av-${a.avatar} has-char st-${a.avatarStyle}`; av.innerHTML = AvaStyles.render({ role: r, hair: a.avatarChar.hair, skin: a.avatarChar.skin }, a.avatarStyle); });
      ed.querySelectorAll('.ava-style').forEach(l => { const st = l.querySelector('input').value, av = l.querySelector('.avatar'); av.className = `avatar md av-${a.avatar} has-char st-${st}`; av.innerHTML = AvaStyles.render(a.avatarChar, st); });
      ed.querySelectorAll('.ava-pats .avatar, .ava-fr-prev .avatar').forEach(av => { av.className = av.className.replace(/av-[a-z]+/, 'av-' + a.avatar); });
    };
    ed.addEventListener('change', e => {
      const n = e.target.name;
      if (['avaHair', 'avaSkin', 'avatar', 'avaRole', 'avaStyle'].includes(n)) thumbs();
      if (n === 'avaRole' || n === 'avaHair' || n === 'avaSkin' || n === 'avaStyle') { const m = ed.querySelector('[name=avatarMode][value=char]'); if (m) m.checked = true; }
      if (e.target.id !== 'avaFile') { panes(); preview(); }
    });
    if (nameEl) nameEl.addEventListener('input', preview);
    const file = $('#avaFile');
    if (file) file.addEventListener('change', async () => {
      const fl = file.files[0]; file.value = ''; if (!fl) return;
      if (!/^image\/(jpeg|png|webp|gif|heic|heif)$/i.test(fl.type) && !/\.(jpe?g|png|webp|gif|heic)$/i.test(fl.name)) { toast('Pilih file gambar (JPG/PNG/WebP)'); return; }
      if (fl.size > 25e6) { toast('Foto terlalu besar (maks 25 MB)'); return; }
      try {
        const url = await squarePhoto(fl, 320);
        f.querySelector('input[name=photo]').value = url;
        ed.querySelector('[name=avatarMode][value=photo]').checked = true;
        const del = ed.querySelector('[data-act=ava-photo-del]'); if (del) del.hidden = false;
        panes(); preview(); toast('Foto dipasang. Jangan lupa simpan.');
      } catch (err) { toast('Foto tidak bisa dibaca: ' + err.message, 4000); }
    });
    panes();
  }
  /** Potong tengah jadi persegi, perkecil, simpan JPEG (aman untuk localStorage, metadata EXIF/lokasi ikut terbuang). */
  function squarePhoto(file, size) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        try {
          const s = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas');
          c.width = c.height = size; const x = c.getContext('2d');
          x.imageSmoothingQuality = 'high';
          x.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, size, size);
          URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.85));
        } catch (e) { URL.revokeObjectURL(url); rej(e); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('format tidak didukung')); };
      img.src = url;
    });
  }
  function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, ms || 2600); }
  function modal(html) {
    const card = $('#modal .modal-card'); card.style.transform = '';
    if (modal._resolve) { modal._resolve(false); modal._resolve = null; }
    $('#modalBody').innerHTML = '<div class="sheet-handle"></div>' + html; $('#modal').hidden = false;
    if (!card._drag) { card._drag = true; FX.sheetDrag(card, closeModal); }
  }
  function closeModal() {
    if ($('#modal').hidden) return;
    if (modal._resolve) { const r = modal._resolve; modal._resolve = null; r(false); }
    $('#modal').hidden = true; $('#modalBody').innerHTML = ''; $('#modal .modal-card').style.transform = '';
  }
  /** Konfirmasi berbentuk bottom sheet → Promise<boolean>. */
  function askConfirm(title, body, yes, no) {
    return new Promise(res => {
      modal(`<div class="row sheet-top" style="align-items:flex-start"><div>${Art.mascot(56, 'think')}</div><div class="grow"><h3>${h(title)}</h3><p class="muted small">${h(body)}</p></div></div>
        <div class="row" style="margin-top:14px"><button class="btn grow" data-act="confirm-yes">${h(yes || 'Izinkan')}</button><button class="btn secondary" data-act="confirm-no">${h(no || 'Tolak')}</button></div>`);
      modal._resolve = res;
    });
  }
  /** Banner notifikasi yang meluncur dari atas. Ketuk untuk membuka, geser ke atas untuk menutup. */
  function banner(n) {
    let b = $('#banner');
    if (!b) {
      b = document.createElement('div'); b.id = 'banner'; b.className = 'banner'; b.setAttribute('role', 'status'); document.body.appendChild(b);
      b.addEventListener('click', () => { b.classList.remove('show'); const l = b.dataset.link; go(l && VIEWS[l] ? l : 'notifications'); });
      let y0 = null;
      b.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
      b.addEventListener('touchmove', e => { if (y0 != null && e.touches[0].clientY - y0 < -20) { b.classList.remove('show'); y0 = null; } }, { passive: true });
    }
    b.dataset.link = n.link || '';
    b.innerHTML = `<div style="flex:none">${n.kind === 'ai' ? Art.mascot(34, 'talk') : '<div class="notif-ic">' + kindTile(n.kind) + '</div>'}</div><div class="grow"><div class="b-title">${h(noEmoji(n.title))}</div><div class="b-body">${h(noEmoji(n.body))}</div></div>`;
    b.classList.remove('show'); requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('show')));
    clearTimeout(banner._t); banner._t = setTimeout(() => b.classList.remove('show'), 5200);
    updateBell(true);
  }
  /* ================= Perayaan gamifikasi (level, rank, achievement, streak) ================= */
  const RANK_DESC = { Percik: 'Percikan cahaya pertamamu.', Kerlip: 'Cahayamu mulai berkerlip konsisten.', Pijar: 'Kamu berpijar — pemahamanmu makin kuat.', Nyala: 'Menyala terang! Kamu jadi panutan belajar.', Suar: 'Seperti suar, kamu menerangi jalan belajarmu sendiri.', Purnama: 'Puncak cahaya. Luar biasa!' };
  const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100, 200, 365];
  const celQueue = []; let celOpen = false;
  function celebrate(c) { celQueue.push(c); if (!celOpen) { celOpen = true; setTimeout(nextCelebration, 500); } }
  function nextCelebration() {
    const c = celQueue.shift(); if (!c) { celOpen = false; return; }
    if (['splash', 'onboarding'].includes(route.name)) { celQueue.unshift(c); celOpen = false; return; }
    celOpen = true;
    let el = $('#celebrate');
    if (!el) { el = document.createElement('div'); el.id = 'celebrate'; el.className = 'cel-overlay'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); el.addEventListener('click', e => { if (e.target.closest('[data-cel-close]')) closeCelebration(); }); }
    const tones = { levelup: 'cheer', rankup: 'proud', achievement: 'happy', streak: 'cheer' };
    const art = c.type === 'levelup' ? `<div class="cel-level">${Art.mascot(120, 'cheer')}<span class="cel-lvnum">${c.level}</span></div>`
      : c.type === 'rankup' ? Art.badge(160, rankTier(c.rank))
        : c.type === 'achievement' ? Art.medal(150, Icons.has(c.ic) ? c.ic : 'medal', ACH_TONE[c.id] || 'gold')
          : Art.jar(160, 'on', c.count);
    const kicker = { levelup: 'Naik level', rankup: 'Rank baru', achievement: 'Achievement terbuka', streak: 'Streak menyala' }[c.type];
    const title = c.type === 'levelup' ? 'Level ' + c.level : c.type === 'rankup' ? c.rank : c.type === 'achievement' ? c.title : c.count + ' hari menyala!';
    const body = c.type === 'levelup' ? 'Cahayamu makin terang. Terus kumpulkan XP dari belajar, kuis, dan quest.'
      : c.type === 'rankup' ? (RANK_DESC[c.rank] || '') : c.type === 'achievement' ? c.desc : `Toples kunangmu terisi ${c.count} hari berturut-turut. Jangan biarkan redup!`;
    const flies = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, r = 110 + (i % 3) * 30; return `<i style="left:50%;top:50%;--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r)}px;animation-delay:${(i % 5) * 0.25}s"></i>`; }).join('');
    el.innerHTML = `<div class="cel-card">
        <div class="cel-art">${Art.rays(220)}<div class="cel-flies">${flies}</div>${art}</div>
        <div class="cel-kicker">${h(kicker)}</div>
        <div class="cel-title">${h(title)}</div>
        <p class="cel-body">${h(body || '')}</p>
        ${c.type === 'levelup' ? `<div class="cel-stats"><span>${Art.orb(18)} ${Number(c.xp || 0).toLocaleString('id-ID')} XP</span></div>` : ''}
        <div class="row" style="justify-content:center;gap:8px"><button class="btn pill" data-cel-close style="min-width:180px">Lanjut ${ICON.arrow}</button></div>
        <div class="tiny muted" style="margin-top:10px">${Art.mascot(28, tones[c.type])} Nala ikut senang!</div>
      </div>`;
    el.hidden = false;
    try { Notify.beep(1); } catch (e) { /* abaikan */ }
    if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
    setTimeout(() => FX.burst(innerWidth / 2, innerHeight * 0.38, c.type === 'levelup' ? 'Level ' + c.level : ''), 250);
    el.querySelector('[data-cel-close]').focus({ preventScroll: true });
  }
  function closeCelebration() { const el = $('#celebrate'); if (el) { el.hidden = true; el.innerHTML = ''; } setTimeout(nextCelebration, 250); }
  addEventListener('kunang:levelup', e => celebrate({ type: 'levelup', level: e.detail.level, xp: e.detail.xp }));
  addEventListener('kunang:rankup', e => celebrate({ type: 'rankup', rank: e.detail.rank }));
  addEventListener('kunang:achievement', e => celebrate(Object.assign({ type: 'achievement' }, e.detail)));
  addEventListener('kunang:reward', () => {
    const s = Engine.streakInfo(), f = D().settings.flags = D().settings.flags || {};
    if (s.state === 'on' && STREAK_MILESTONES.includes(s.count) && f.streakCel !== s.count + '@' + Engine.dayKey(Date.now())) { f.streakCel = s.count + '@' + Engine.dayKey(Date.now()); Store.save(); celebrate({ type: 'streak', count: s.count }); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && celOpen) closeCelebration(); });

  function bellBtn() { const n = Notify.unread(); return `<button class="icon-btn bell" data-act="go" data-to="notifications" aria-label="Notifikasi">${ICON.bell}${n ? `<span class="count">${n > 9 ? '9+' : n}</span>` : ''}</button>`; }
  function updateBell(ring) {
    const n = Notify.unread();
    const sb = $('#sideNotifBadge');
    if (sb) { sb.hidden = !n; sb.textContent = n > 9 ? '9+' : String(n || ''); }
    document.querySelectorAll('.bell').forEach(el => {
      let c = el.querySelector('.count');
      if (!n) { if (c) c.remove(); } else { if (!c) { c = document.createElement('span'); c.className = 'count'; el.appendChild(c); } c.textContent = n > 9 ? '9+' : n; }
      if (ring) { el.classList.remove('ringing'); void el.offsetWidth; el.classList.add('ringing'); }
    });
  }
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

  function applyTheme() {
    const t = D().profile.theme;
    const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches) || !t;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name=theme-color]').content = dark ? '#0d1412' : '#f3f1e9';
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  function updateAIPill() {
    const c = AI.cfg();
    const on = AI.ready();
    ['#aiPill', '#sideAiBtn'].forEach(sel => {
      const p = $(sel); if (!p) return;
      if (on) { p.innerHTML = '<i class="live-dot"></i>' + h(AI.modelOf(c)); p.classList.add('on'); }
      else { p.textContent = 'AI: off'; p.classList.remove('on'); }
    });
  }
  $('#aiPill').addEventListener('click', () => go('aiSettings'));
  if ($('#sideAiBtn')) $('#sideAiBtn').addEventListener('click', () => go('aiSettings'));

  function aiGuard() {
    if (AI.ready()) return true;
    modal(`<div class="center"><div class="mascot float" style="display:inline-block">${Art.mascot(90, 'think')}</div><h3>AI belum aktif</h3><p class="muted">Masukkan API Key penyedia AI pilihanmu untuk menyalakan AI Tutor, pembuatan soal, diagnosis, dan rekomendasi.</p></div><div class="row" style="margin-top:14px"><button class="btn grow" data-act="modal-go-ai">Atur API Key</button><button class="btn secondary" data-act="close-modal">Nanti</button></div>`);
    return false;
  }
  function aiErr(e) { return '<div class="notice">' + ICO('warn', 16) + ' ' + h(e && e.message || e) + (e && ['nokey', 'auth', 'model'].includes(e.kind) ? ' <a href="#" data-act="go" data-to="aiSettings">Buka Pengaturan AI</a>' : '') + '</div>'; }
  const rankTier = name => Math.max(0, Engine.RANKS.findIndex(r => r.name === name));
  const ACH_TONE = { 'first-course': 'violet', 'first-quiz': 'cyan', 'first-mastery': 'pink', 'five-mastery': 'blue', comeback: 'green', 'streak-7': 'orange', curious: 'gold' };

  /* ================= Router (dengan transisi geser) ================= */
  let route = { name: 'home', p: {} };
  const stack = [];
  const TOP = ['home', 'learn', 'tutor', 'arena', 'shorts'];
  let pendingAnim = null;
  function go(name, p, opts) {
    opts = opts || {};
    const from = route.name;
    if (!opts.replace && from !== name) stack.push(route);
    if (TOP.includes(name)) stack.length = 0;
    let dir = opts.dir;
    if (!dir) {
      const a = TOP.indexOf(from), b = TOP.indexOf(name);
      dir = from === name ? 'soft' : (a >= 0 && b >= 0) ? (b > a ? 'left' : 'right') : 'left';
    }
    pendingAnim = dir;
    route = { name, p: p || {} };
    render(); window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function back() { route = stack.pop() || { name: 'home', p: {} }; pendingAnim = 'right'; render(); }
  $('#backBtn').addEventListener('click', back);
  /** Dipakai js/native.js (tombol kembali Android & ketuk notifikasi). */
  window.EduApp = {
    open(link) { closeModal(); go(VIEWS[link] ? link : 'notifications'); },
    refresh() { render(); },
    handleBack() {
      if (!$('#modal').hidden) { closeModal(); return true; }
      if (drawerOpen) { drawerOpen = false; const dr = $('#chatDrawer'), sc = document.querySelector('.drawer-scrim'); dr && dr.classList.remove('open'); sc && sc.classList.remove('show'); return true; }
      if (route.name !== 'home' && route.name !== 'splash' && route.name !== 'onboarding') { if (stack.length) back(); else go('home', {}, { dir: 'right' }); return true; }
      return false;
    },
  };
  document.querySelectorAll('[data-nav]').forEach(b => b.addEventListener('click', () => go(b.dataset.nav)));
  $('#meBtn').addEventListener('click', () => go('profile'));

  function render() {
    applyTheme(); updateAIPill();
    { const mb = $('#meBtn'); if (mb) { mb.innerHTML = avatarOf(D().profile, 'sm'); mb.hidden = route.name === 'profile'; } }
    {
      const sm = $('#sideMeBtn'), sl = $('#sideLogo');
      if (sl && !sl.innerHTML) sl.innerHTML = Art.logo(36);
      if (sm && D().profile.name) {
        const lp = Engine.levelProgress(D().game.xp), rk = Engine.rank(D().game.rp);
        sm.innerHTML = `${avatarOf(D().profile, 'sm')}<div class="sn-me-info"><b>${h(D().profile.name)}</b><small>Lv.${lp.level} · ${h(rk.rank.name)}</small></div>`;
        sm.classList.toggle('active', route.name === 'profile');
      }
      const snb = $('#sideNotifBadge'), un = Notify.unread();
      if (snb) { snb.hidden = !un; snb.textContent = un > 9 ? '9+' : String(un || ''); }
    }
    document.body.classList.toggle('in-shorts', route.name === 'shorts');
    window.dispatchEvent(new CustomEvent('kunang:route', { detail: route.name }));
    if (!D().profile.name && route.name !== 'onboarding' && route.name !== 'splash') route = { name: 'splash', p: {} };
    const out = (VIEWS[route.name] || VIEWS.home)(route.p) || {};
    const bare = route.name === 'splash' || route.name === 'onboarding' || out.bare;
    document.body.classList.toggle('is-bare', !!bare);
    $('#topbar').classList.toggle('hidden', !!out.noTop || route.name === 'splash');
    $('#topTitle').textContent = out.title || 'Kunang';
    $('#backBtn').hidden = TOP.includes(route.name) || route.name === 'splash';
    $('#bottomNav').style.display = bare ? 'none' : '';
    const navKey = { course: 'learn', topic: 'learn', quiz: 'learn', recovery: 'progress', quests: 'home', calendar: 'home', notifications: 'home', aiSettings: 'profile', aiAccess: 'profile', portfolio: 'profile', editProfile: 'profile' }[route.name] || route.name;
    document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === navKey));
    document.querySelectorAll('.side-nav [data-to]').forEach(b => b.classList.toggle('active', b.dataset.to === route.name));
    document.body.classList.toggle('wide-chat', route.name === 'tutor' && innerWidth >= 960);
    document.body.classList.toggle('in-chat', route.name === 'tutor');
    view.innerHTML = out.html || '';
    const anim = pendingAnim; pendingAnim = null;
    if (anim && anim !== 'soft') FX.enter(view, anim);
    FX.reveal(view, !!anim);
    FX.navIndicator($('#bottomNav'));
    if (out.after) out.after();
  }

  /* ================= Views ================= */
  const VIEWS = {};

  VIEWS.splash = () => ({
    html: `<div class="splash">
      <div class="splash-copy">
        <div class="splash-head"><div class="float" style="display:inline-block">${Art.logo(96)}</div>
          <div class="logo">Kunang</div><div class="tagline">Belajar sampai menyala</div>
          <p class="muted" style="margin-top:14px">Kenalan dengan Nala, kunang-kunang teman belajarmu.<br>AI Tutor adaptif untuk HP &amp; laptop dengan gamifikasi seru.</p></div>
        <div class="splash-feats">
          <span>${ICO('sparkle', 16)} AI Tutor Adaptif</span>
          <span>${ICO('compass', 16)} Peta Level Nusantara</span>
          <span>${ICO('swords', 16)} Arena &amp; Shorts</span>
        </div>
        <button class="btn block pill splash-cta" style="max-width:320px" data-act="go" data-to="onboarding">Mulai Belajar ${ICON.arrow}</button>
      </div>
      <div class="splash-scene"><div class="splash-nala float">${Art.mascot(150, 'wave')}</div>${Art.scene(180)}</div>
    </div>`,
  });

  VIEWS.onboarding = () => ({
    title: 'Kenalan dulu',
    html: `<div class="row" style="margin:6px 0 10px"><div>${Art.mascot(70, 'wave')}</div><div class="speech grow"><b>Hai! Aku Nala</b><p class="small muted" style="margin:0">Ceritakan sedikit tentang dirimu supaya aku bisa menyesuaikan cara belajar.</p></div></div>
      <form class="card" data-form="onboard">
        <label>Nama tampilan</label><input name="name" required maxlength="40" placeholder="Nama kamu">
        <label>Pilih avatar</label>${avatarPicker(Icons.AVATARS[0], '', {})}
        <label>Apa yang ingin kamu pelajari?</label><input name="fields" placeholder="cth. Matematika, Python, Bahasa Inggris">
        <label>Target belajar</label><input name="goal" placeholder="cth. Lulus UTBK, paham kalkulus dasar">
        <div class="grid2"><div><label>Menit per hari</label><input name="studyTime" type="number" min="5" max="600" value="30"></div><div><label>Target harian</label><select name="dailyGoal"><option value="1">1 aktivitas</option><option value="2" selected>2 aktivitas</option><option value="3">3 aktivitas</option><option value="5">5 aktivitas</option></select></div></div>
        <button class="btn block pill" style="margin-top:18px">Ayo mulai ${ICON.arrow}</button>
      </form>`,
    after() { bindAvatarPicker(); },
  });

  function streakCard(compact) {
    const s = Engine.streakInfo();
    const msg = {
      on: 'Kamu sudah belajar hari ini. Cahaya Nala tetap menyala!',
      pending: s.missed === 0 ? 'Belajar hari ini untuk menambah streak.' : 'Kemarin terlewat. Belajar hari ini supaya cahaya tidak redup!',
      dim: 'Toplesmu gelap karena 2 hari tidak belajar. Belajar sekarang untuk menyalakannya lagi.',
      frozen: 'Mode istirahat: streak dibekukan, tidak akan redup.',
      none: 'Mulai belajar untuk menyalakan streak pertamamu.',
    }[s.state];
    return `<div class="card ${s.state === 'on' ? 'glow' : ''} clickable" data-act="go" data-to="quests">
      <div class="streak-card"><div class="flame jar">${Art.jar(compact ? 48 : 60, s.state === 'none' ? 'dim' : s.state, s.count)}</div>
        <div class="grow"><div class="row" style="gap:6px;align-items:baseline"><span class="streak-num ${s.state === 'dim' ? 'dim' : ''}" data-count="${s.count}">${s.count}</span><b>hari streak</b>${s.state === 'dim' ? '<span class="chip">redup</span>' : s.state === 'frozen' ? '<span class="chip accent">dibekukan</span>' : ''}</div>
          <div class="muted small">${msg}</div></div></div>
      ${compact ? '' : `<div class="week">${s.week.map(d => `<div class="d">${d.full}<div class="dot ${d.done ? 'done' : ''} ${d.rest && !d.done ? 'rest' : ''} ${d.today ? 'today' : ''} ${d.future ? 'future' : ''}">${d.done ? '<i class="fly-dot"></i>' : d.rest ? ICO('snow', 14) : ''}</div></div>`).join('')}</div>
      <div class="muted tiny" style="margin-top:8px">Rekor terpanjang: ${s.best} hari</div>`}
    </div>`;
  }

  /** Pose maskot & kalimat Nala menyesuaikan kondisi pengguna. */
  let tipIdx = 0;
  function eduTips() {
    const s = Engine.streakInfo(), gs = Engine.gaps(), up = Notify.upcoming(1)[0], g = Engine.dailyGoal(), name = D().profile.name;
    const tips = [];
    if (!AI.ready()) tips.push({ pose: 'wave', text: `Hai ${name}! Ketuk tombol "AI: off" & masukkan API Key supaya aku bisa bantu penuh.` });
    if (D().game.restMode) tips.push({ pose: 'sleep', text: 'Istirahat dulu ya. Streak-mu aman, aku jaga.' });
    if (s.state === 'dim') tips.push({ pose: 'sad', text: 'Cahayaku redup nih… satu sesi singkat bisa menyalakannya lagi!' });
    if (s.state === 'pending') tips.push({ pose: 'wave', text: s.missed ? 'Kemarin kita bolos. Yuk belajar hari ini biar cahayaku tetap menyala.' : `Streak ${s.count} hari! Belajar sebentar hari ini?` });
    if (s.state === 'on') tips.push({ pose: 'cheer', text: g.done >= g.target ? 'Target hari ini tercapai! Kamu keren!' : 'Cahayaku menyala! Tinggal ' + (g.target - g.done) + ' aktivitas lagi untuk target harian.' });
    if (up) tips.push({ pose: 'talk', text: `Jadwal berikutnya: ${up.title} ${up.dayOffset ? up.dayOffset === 1 ? 'besok' : up.dayOffset + ' hari lagi' : 'hari ini'}${up.time ? ' jam ' + up.time : ''}.` });
    if (gs[0]) tips.push({ pose: 'think', text: `"${gs[0].topic.title}" masih ${gs[0].topic.mastery ?? 0}%. Mau latihan bareng aku?` });
    if (AI.ready()) tips.push({ pose: 'happy', text: 'Bilang saja "ingatkan aku belajar jam 7 malam" — aku bisa pasang alarm & jadwal untukmu.' });
    tips.push({ pose: 'happy', text: 'Sedikit tapi rutin lebih kuat daripada banyak tapi jarang.' });
    return tips;
  }
  function eduTip() {
    const tips = eduTips(), t = tips[tipIdx % tips.length];
    return `<div class="edu-tip"><div class="mascot-tap" data-act="edu-tip" title="Ketuk Nala">${Art.mascot(64, t.pose)}</div><div class="speech grow">${h(t.text)}</div></div>`;
  }

  function continueCard(course, topic) {
    return `<div class="card hero continue clickable tilt" data-act="go" data-to="topic" data-course="${course.id}" data-topic="${topic.id}">
      ${cIco(course, 30, 'thumb')}
      <div class="grow"><span class="chip accent">${h(course.title)}</span><div style="font-weight:800;font-size:16px;margin-top:4px">${h(topic.title)}</div>
        <div class="small" style="color:${topic.mastery == null ? 'var(--muted)' : 'var(--green)'}">${topic.mastery == null ? 'Belum diukur' : topic.mastery + '% mastery'}</div>
        <div style="margin-top:6px">${bar(topic.mastery || 0)}</div></div>
      <button class="play" aria-label="Buka">${ICON.play}</button></div>`;
  }

  VIEWS.home = () => {
    const d = D(), g = d.game, lp = Engine.levelProgress(g.xp), rk = Engine.rank(g.rp), goal = Engine.dailyGoal();
    const gs = Engine.gaps(), qs = Engine.quests(), up = Notify.upcoming(3);
    let target = gs[0] && { course: gs[0].course, topic: gs[0].topic };
    if (!target) target = d.courses.flatMap(c => c.topics.map(t => ({ course: c, topic: t }))).find(x => Engine.topicStatus(x.topic).key !== 'kuasai');
    const ns = target && Engine.nextStep(target.course, target.topic);
    const lt = g.lastTopic && Store.course(g.lastTopic.courseId), lastT = lt && Store.topic(lt, g.lastTopic.topicId);
    const conts = [];
    if (lastT) conts.push({ course: lt, topic: lastT });
    d.courses.forEach(c => { if (conts.some(x => x.course.id === c.id)) return; const t = c.topics.find(t => Engine.topicStatus(t).key !== 'kuasai') || c.topics[0]; if (t) conts.push({ course: c, topic: t }); });
    const xpNext = 50 * lp.level ** 2;
    return {
      title: 'Beranda', noTop: true,
      html: `
      <div class="greet" style="padding-top:calc(14px + env(safe-area-inset-top))">
        <button class="me-home" data-act="go" data-to="profile" aria-label="Profil">${avatarOf(d.profile)}</button>
        <div class="grow"><h1>Halo, ${h(d.profile.name)}!</h1><div class="muted small">${g.restMode ? 'Istirahat dulu, ya.' : 'Ayo lanjut belajar.'}</div></div>
        <button class="icon-btn" data-act="go" data-to="calendar" aria-label="Kalender">${ICON.cal}</button>
        ${bellBtn()}
      </div>

      <div class="home-grid">
        <div class="home-main">
          <div class="card hero level-card clickable tilt" data-act="go" data-to="quests">
            <div class="grow"><div class="lv-kicker">Level</div><div class="lv"><span data-count="${lp.level}">${lp.level}</span><small>${h(rk.rank.name)}</small></div>
              <div style="margin-top:12px">${bar(lp.pct, 'gold thick')}</div><div class="small xp-line" style="margin-top:6px">${Art.orb(18)}<span data-count="${g.xp}">${g.xp}</span> / ${xpNext.toLocaleString('id-ID')} XP</div></div>
            <div class="badge-wrap float">${Art.badge(92, rankTier(rk.rank.name))}</div>
          </div>

          ${eduTip()}

          <div class="home-duo">${Malam.homeCard()}${Fokus.homeCard()}</div>

          <div class="section-head"><h2>Lanjutkan Belajar</h2><button class="link" data-act="go" data-to="learn">Lihat semua ${ICO('chevR', 14)}</button></div>
          ${conts.length ? `<div class="carousel desk-grid" id="contCarousel">${conts.map(x => continueCard(x.course, x.topic)).join('')}</div>${conts.length > 1 ? `<div class="dots" id="contDots">${conts.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}`
            : `<div class="card empty"><div class="float" style="display:inline-block">${Art.mascot(80, 'wave')}</div><p>Belum ada course. Yuk buat yang pertama!</p><button class="btn pill" data-act="new-course">+ Buat course</button></div>`}

          ${ns ? `<div class="card" style="margin-top:10px"><div class="row">${Icons.tile('compass', 'cyan', 22)}<div class="grow"><b>${h(ns.label)}</b><div class="muted small">Alasan: ${h(ns.reason)}</div></div></div></div>` : ''}

          <div class="section-head"><h2>Daily Quest</h2><button class="link" data-act="go" data-to="quests">${qs.filter(q => q.done).length}/${qs.length} selesai ${ICO('chevR', 14)}</button></div>
          ${qs.length ? `<div class="carousel desk-grid">${qs.map(questCard).join('')}</div>` : `<div class="card empty small">${g.restMode ? 'Istirahat dulu. Tidak ada quest hari ini.' : 'Belum ada quest — quest muncul dari kebutuhan belajarmu.'}</div>`}
        </div>

        <div class="home-side">
          <div id="installSlot"></div>
          <div>${streakCard()}</div>

          <div class="card" style="margin-top:10px"><div class="row"><div class="goal-ic">${ICO('target', 28)}</div><div class="grow"><b>Target Hari Ini</b><div class="muted small">${goal.target} aktivitas (pelajari topik / kuis / pemulihan)</div>
            <div class="row" style="margin-top:6px"><div class="grow">${bar(goal.done / goal.target * 100)}</div><b class="small">${goal.done}/${goal.target}</b></div></div></div></div>

          <div class="section-head"><h2>Agenda</h2><button class="link" data-act="go" data-to="calendar">Kalender ${ICO('chevR', 14)}</button></div>
          <div class="card">${up.length ? up.map(e => `<div class="agenda-item" style="padding:6px 0"><div class="time">${e.time || '—'}</div><div class="grow"><b class="small">${h(e.title)}</b><div class="muted tiny">${e.dayOffset ? e.dayOffset === 1 ? 'Besok' : e.date : 'Hari ini'}${e.by === 'ai' ? ' · <span class="by-ai">oleh Nala</span>' : ''}</div></div></div>`).join('')
            : `<div class="row"><div class="grow muted small">Belum ada jadwal. Buat sendiri atau minta Nala: "buatkan jadwal belajar minggu ini".</div><button class="btn small" data-act="go" data-to="calendar">+ Jadwal</button></div>`}</div>
        </div>
      </div>
      `,
      after() {
        renderInstall();
        const car = $('#contCarousel'), dots = $('#contDots');
        if (car && dots) car.addEventListener('scroll', () => { const i = Math.round(car.scrollLeft / (car.firstElementChild.offsetWidth + 12)); [...dots.children].forEach((x, k) => x.classList.toggle('on', k === i)); }, { passive: true });
      },
    };
  };

  function questCard(q) {
    const ic = ICO({ 'Remedial Quest': 'pulse', 'Daily Quest': 'gift', 'Night Quest': 'moon', 'Learning Challenge': 'swords' }[q.kind] || 'target', 24);
    return `<div class="card"><div class="quest-row"><div class="quest-chest-wrap" title="${h(q.kind)}">${Art.chest(54, q.done)}<span class="quest-kind-ic">${ic}</span></div>
      <div class="grow"><div class="row between"><span class="chip accent">${h(q.kind)}</span><span class="xp-chip tiny">${Art.orb(16)}+${q.xp} XP${q.rp ? ' · +' + q.rp + ' RP' : ''}</span></div>
        <div style="font-weight:700;margin-top:4px">${h(q.title)}</div><div class="muted tiny">${h(q.why)}</div>
        <div class="row" style="margin-top:8px">${q.done ? '<span class="chip good">' + ICO('check', 13) + ' Selesai</span>' : `<button class="btn small" data-act="go" data-to="topic" data-course="${q.courseId}" data-topic="${q.topicId}">Kerjakan</button>${q.check === 'manual' ? `<button class="btn small secondary" data-act="quest-done" data-id="${q.id}">Tandai selesai</button>` : ''}`}</div></div></div></div>`;
  }

  /* ---------- Pulau Rumah (koleksi peti) — isi di js/koleksi.js ---------- */
  VIEWS.pulau = () => Koleksi.view();
  VIEWS.malam = () => Malam.view();
  VIEWS.fokus = () => Fokus.view();

  /* ---------- Learn: learning path ---------- */
  VIEWS.learn = p => {
    const cs = D().courses;
    if (!cs.length) return { title: 'Learning Path', html: `<div class="card empty" style="margin-top:20px"><div class="float" style="display:inline-block">${Art.mascot(100)}</div><h3>Belum ada course</h3><p>Setiap course punya topik, materi, dan AI Tutor sendiri.</p><button class="btn pill" data-act="new-course">+ Buat course</button></div>` };
    const c = Store.course(p.course) || Store.course(D().game.lastCourse) || cs[0];
    D().game.lastCourse = c.id;
    const ts = c.topics;
    const curIdx = ts.findIndex(t => Engine.topicStatus(t).key !== 'kuasai');
    const cm = Engine.courseMastery(c) || 0;
    const map = ts.length ? levelMap(c, ts, curIdx) : '';
    return {
      title: 'Learning Path',
      html: `<div class="tabs">${cs.map(x => `<button class="tab ${x.id === c.id ? 'active' : ''}" data-act="learn-course" data-course="${x.id}">${cIco(x, 14, 'mini')}${h(x.title)}</button>`).join('')}<button class="tab" data-act="new-course" aria-label="Course baru">${ICO('plus', 16)}</button></div>
        ${AutoFill.banner(c)}
        <div class="row between"><div><b>${h(c.title)}</b><div class="muted tiny">${ts.length} topik · ${ts.filter(t => Engine.topicStatus(t).key === 'kuasai').length} dikuasai · ${cm}%</div><div class="lp-prog">${bar(cm)}</div></div>
          <div class="row" style="gap:6px"><button class="btn small ghost" data-act="ai-topics" data-course="${c.id}">${ICO('sparkle', 16)} Saran AI</button><button class="btn small secondary" data-act="go" data-to="course" data-course="${c.id}">Kelola</button></div></div>
        ${ts.length ? map
          : `<div class="card empty" style="margin-top:14px">Belum ada topik di course ini.<br><br><button class="btn small" data-act="new-topic" data-course="${c.id}">+ Topik</button> <button class="btn small ghost" data-act="ai-topics" data-course="${c.id}">${ICO('sparkle', 16)} Saran AI</button></div>`}`,
      after() {
        const lm = view.querySelector('.lmap');
        if (lm && map3dOn()) Map3D.mount(lm).then(ok => { if (!ok) { const mb = lm.querySelector('.lm-modebar'); if (mb) mb.remove(); } });
        // Gulir ke level yang sedang dikerjakan (sekali per kunjungan).
        const cur = view.querySelector('.lvl.current');
        if (cur && scrollY < 40) setTimeout(() => { const r = cur.getBoundingClientRect(); if (r.top > innerHeight * 0.7) window.scrollTo({ top: scrollY + r.top - innerHeight * 0.42, behavior: FX.reduce ? 'auto' : 'smooth' }); }, 350);
      },
    };
  };

  /* ---------- Peta level: tiap 4 topik = satu wilayah bertema ---------- */
  const PER_REGION = 4, XS = [50, 76, 54, 25];
  let ROW_H = 128;
  const map3dOn = () => !D().settings.map2d && !!window.Map3D;
  function topicLocked(ts, t) { return t.prereq.some(pid => { const pt = ts.find(x => x.id === pid); return pt && Engine.topicStatus(pt).key !== 'kuasai'; }); }
  function starsOf(t) { const m = t.mastery; return m == null ? -1 : m >= 85 ? 3 : m >= 70 ? 2 : m >= 60 ? 1 : 0; }
  function levelMap(c, ts, curIdx) {
    c.chests = c.chests || {};
    ROW_H = map3dOn() ? 152 : 128; // pulau 3D butuh jarak lebih lega
    const regions = Math.ceil(ts.length / PER_REGION);
    let html = `<div class="lmap"><div class="lm-modebar"><button class="lm-mode" data-act="go" data-to="pulau">${ICO('home', 14)} Pulau Rumah · ${Koleksi.owned().length}/${Koleksi.total}</button><button class="lm-mode" data-act="map-mode">${ICO(map3dOn() ? 'layers' : 'sparkle', 14)} ${map3dOn() ? 'Peta 2D (lebih ringan)' : 'Tampilkan pulau 3D'}</button></div>`;
    for (let r = 0; r < regions; r++) {
      const B = Art.BIOMES[r % Art.BIOMES.length];
      const part = ts.slice(r * PER_REGION, (r + 1) * PER_REGION);
      const done = part.filter(t => Engine.topicStatus(t).key === 'kuasai').length;
      const H = 46 + part.length * ROW_H + 30;
      const pts = part.map((t, j) => [XS[j % 4], 46 + j * ROW_H + 44]);
      const reachedLocal = curIdx < 0 ? part.length : Math.max(-1, Math.min(part.length - 1, curIdx - r * PER_REGION));
      const curve = list => list.map((p, i) => i ? `C${list[i - 1][0]} ${(list[i - 1][1] + p[1]) / 2} ${p[0]} ${(list[i - 1][1] + p[1]) / 2} ${p[0]} ${p[1]}` : `M${p[0]} ${p[1]}`).join(' ');
      const full = [[50, 0], ...pts, [50, H]];
      const litTo = reachedLocal < 0 ? 1 : reachedLocal + 2; // titik masuk + node yang sudah dicapai
      const trail = `<svg class="lm-trail" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">
          <path d="${curve(full)}" class="lm-road" vector-effect="non-scaling-stroke"/>
          <path d="${curve(full)}" class="lm-dash" vector-effect="non-scaling-stroke"/>
          ${litTo > 1 ? `<path d="${curve(full.slice(0, litTo))}" class="lm-lit" vector-effect="non-scaling-stroke"/>` : ''}
        </svg>`;
      const sprites = part.map((t, j) => { const x = XS[j % 4]; const left = x > 50 ? 3 : x < 40 ? 66 : (j % 2 ? 4 : 66); return `<div class="lm-spr" style="left:${left}%;top:${46 + j * ROW_H + 6}px">${Art.sprite(B.id, j + r)}</div>`; }).join('');
      const nodes = part.map((t, j) => {
        const i = r * PER_REGION + j, st = Engine.topicStatus(t), locked = topicLocked(ts, t), [x, y] = pts[j];
        const state = st.key === 'kuasai' ? 'mastered' : st.key === 'perkuat' ? 'weak' : locked ? 'locked' : (t.studied || t.mastery != null) ? 'learning' : 'open';
        const cur = i === curIdx, s = starsOf(t);
        const face = state === 'mastered' ? ICO('crown', 26) : state === 'locked' ? ICO('lock', 22) : state === 'weak' ? ICO('pulse', 24) : `<b>${i + 1}</b>`;
        return `<button class="lvl lvl-${state}${cur ? ' current' : ''}" style="left:${x}%;top:${y}px" data-i="${i}" data-act="go" data-to="topic" data-course="${c.id}" data-topic="${t.id}" aria-label="Level ${i + 1}: ${h(t.title)}, ${st.label}">
            <span class="lvl-base"></span><span class="lvl-top">${face}</span>
            ${cur ? `<span class="lvl-nala">${Art.mascot(46, 'wave')}</span><span class="lvl-go">${t.studied || t.mastery != null ? 'Lanjut' : 'Mulai'}</span>` : ''}
          </button>
          <div class="lvl-label" style="left:${x}%;top:${y + 44}px">${s >= 0 ? `<span class="lvl-stars">${[0, 1, 2].map(k => ICO(k < s ? 'starFill' : 'star', 13, k < s ? 'on' : '')).join('')}</span>` : ''}<b>${h(t.title)}</b><small>${st.label}${t.mastery != null ? ' · ' + t.mastery + '%' : ''}</small></div>`;
      }).join('');
      const complete = done === part.length;
      const claimed = !!c.chests[r];
      const G = Koleksi.guardOf(B.id), beaten = claimed || !!(c.guards && c.guards[r]);
      const chestCls = claimed ? 'claimed' : complete && beaten ? 'ready' : complete ? 'guarded' : '';
      const gotItem = claimed && c.chestItems && Koleksi.CATALOG.find(x => x.id === c.chestItems[r]);
      html += `<section class="region" data-biome="${B.id}" style="--rt:${B.top};--rb:${B.bot};--ra:${B.accent}">
          <div class="region-banner"><span class="rb-ic">${ICO(B.ic, 18)}</span><div class="grow"><div class="rb-kicker">Wilayah ${r + 1}</div><b>${B.name}</b><div class="rb-sub">${B.sub}</div></div><div class="rb-prog"><b>${done}/${part.length}</b><div class="rb-bar"><i style="width:${Math.round(done / part.length * 100)}%"></i></div></div></div>
          <div class="region-body" style="height:${H}px">${trail}${sprites}${nodes}</div>
        </section>
        <div class="lm-chest ${chestCls}">
          <span class="lm-guard ${complete ? 'awake' : ''} ${beaten ? 'won' : ''}" title="${h(G.label)}, penjaga ${B.name}">${Avatars.svg({ role: G.id }, 54)}${beaten ? `<i>${ICO('check', 12)}</i>` : ''}</span>
          <button class="lm-chest-btn" ${chestCls === 'ready' ? `data-act="chest-claim" data-course="${c.id}" data-r="${r}"` : chestCls === 'guarded' ? `data-act="guard-duel" data-course="${c.id}" data-r="${r}"` : 'disabled'} aria-label="Peti wilayah ${r + 1}">${Art.chest(70, complete)}</button>
          <div class="tiny">${claimed ? `Peti sudah dibuka${gotItem ? ': <b>' + h(gotItem.name) + '</b>' : ''}`
            : chestCls === 'ready' ? `<b>${h(G.name)} kalah! Ketuk peti untuk hadiah koleksi</b>`
            : chestCls === 'guarded' ? `<b>${h(G.name)} si ${h(G.label)} menjaga peti ini</b><br><button class="btn small lm-duel" data-act="guard-duel" data-course="${c.id}" data-r="${r}">${ICO('swords', 15)} Duel</button>`
            : `Kuasai semua topik ${B.name}, lalu kalahkan ${h(G.name)} sang penjaga`}</div>
        </div>`;
    }
    const all = ts.every(t => Engine.topicStatus(t).key === 'kuasai');
    html += `<div class="lm-goal ${all ? 'done' : ''}"><span class="lm-goal-art">${Art.badge(84, all ? 5 : 0)}</span><b>${all ? 'Course tuntas!' : 'Garis akhir'}</b><div class="tiny muted">${all ? 'Semua topik dikuasai. Cahayamu purnama.' : 'Kuasai semua topik untuk mencapai purnama.'}</div></div></div>`;
    return html;
  }

  /* ---------- Course management ---------- */
  function courseForm(c) {
    return `<h3>${c ? 'Ubah course' : 'Course baru'}</h3><form data-form="course" data-id="${c ? c.id : ''}">
      <label>Judul</label><input name="title" required maxlength="80" value="${h(c && c.title)}">
      <label>Deskripsi / tujuan</label><textarea name="desc" maxlength="500">${h(c && c.desc)}</textarea>
      <label>Ikon</label><div class="ico-pick">${Icons.COURSE_ICONS.map(([k, l]) => `<label title="${l}"><input type="radio" name="icon" value="${k}" ${((c && c.icon) || 'book') === k ? 'checked' : ''}><span class="ico-tile tone-${(c && c.tone) || 'violet'}">${ICO(k, 20)}</span></label>`).join('')}</div>
      ${c ? '' : `<div class="af-opts"><label class="chip check af-check"><input type="checkbox" name="autofill" ${AI.ready() ? 'checked' : 'disabled'}> ${ICO('sparkle', 15)} Isi otomatis: topik + materi tiap topik ditulis Nala</label>
        <div class="grid2"><div><label>Jenjang</label><select name="level">${Object.entries(AutoFill.LEVELS).map(([k, l]) => `<option value="${k}" ${(D().settings.autoLevel || 'sma') === k ? 'selected' : ''}>${k === 'umum' ? 'Umum' : k === 'kuliah' ? 'Kuliah' : l}</option>`).join('')}</select></div>
          <div><label>Jumlah topik</label><select name="count">${[5, 8, 10, 12].map(n => `<option ${n === 8 ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
        <div class="tiny muted">${AI.ready() ? 'Materi ditulis di latar, satu per satu (memakai kuota API-mu). Kamu tetap bisa menambah PDF/YouTube/website nanti.' : 'Aktifkan AI di Pengaturan AI supaya course bisa diisi otomatis.'}</div></div>`}
      <div class="row" style="margin-top:16px"><button class="btn grow">Simpan</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>`;
  }

  VIEWS.course = p => {
    const c = Store.course(p.course); if (!c) return VIEWS.learn({});
    const tab = p.tab || 'topik';
    const tabs = [['topik', 'Topik'], ['materi', 'Materi'], ['kuis', 'Kuis'], ['jadwal', 'Jadwal'], ['riwayat', 'Riwayat']];
    let body = '';
    if (tab === 'topik') {
      body = `<div class="row between"><b>Topik & kompetensi</b><button class="btn small" data-act="new-topic" data-course="${c.id}">+ Topik</button></div>
        <div style="margin-top:10px">${c.topics.length ? c.topics.map(t => { const st = Engine.topicStatus(t); return `<div class="card clickable" data-act="go" data-to="topic" data-course="${c.id}" data-topic="${t.id}">
            <div class="row between"><b>${h(t.title)}</b><span class="chip ${st.cls}">${st.label}</span></div>
            <div class="row" style="margin-top:8px"><div class="grow">${bar(t.mastery || 0)}</div><span class="small">${t.mastery == null ? '–' : t.mastery + '%'}</span></div>
            ${t.prereq.length ? `<div class="muted tiny" style="margin-top:4px">Prasyarat: ${t.prereq.map(id => h((c.topics.find(x => x.id === id) || {}).title)).join(', ')}</div>` : ''}</div>`; }).join('') : '<div class="card empty small">Tambahkan topik, atau minta AI menyarankan struktur topik.</div>'}</div>
        <button class="btn danger small" style="margin-top:24px" data-act="del-course" data-course="${c.id}">Hapus course</button>`;
    } else if (tab === 'materi') {
      body = `<div class="row between"><b>Materi</b><button class="btn small" data-act="new-material" data-course="${c.id}">+ Materi</button></div>
        <p class="muted small" style="margin-top:6px">Materi dibaca Nala sebagai sumber: YouTube, website, PDF, PowerPoint, Word, Excel, foto catatan, dan teks.</p>
        ${c.materials.length ? c.materials.map(m => materialCard(c, m)).join('') : '<div class="card empty small">Belum ada materi.</div>'}`;
    } else if (tab === 'kuis') {
      const as = D().assessments.filter(a => a.courseId === c.id).slice().reverse();
      body = `<div class="card"><b>Mulai evaluasi</b><select id="quizTopic" style="margin-top:8px">${c.topics.map(t => `<option value="${t.id}">${h(t.title)}</option>`).join('')}</select>
        <button class="btn block" style="margin-top:10px" data-act="quiz-from-select" data-course="${c.id}" ${c.topics.length ? '' : 'disabled'}>Atur kuis</button></div>
        <h2>Riwayat evaluasi</h2>${as.length ? as.map(a => `<div class="card clickable" data-act="show-assessment" data-id="${a.id}"><div class="row between"><b>${h((Store.topic(c, a.topicId) || {}).title || 'Topik dihapus')}</b><b>${a.score}%</b></div><div class="muted small">${fmtTime(a.at)} · ${a.mode === 'mandiri' ? 'Evaluasi mandiri' : 'Latihan'} · ${a.difficulty}</div></div>`).join('') : '<div class="card empty small">Belum ada evaluasi.</div>'}`;
    } else if (tab === 'jadwal') {
      const s = c.schedule || { days: [], minutes: 30, target: '' };
      body = `<form class="card" data-form="schedule" data-course="${c.id}"><b>Jadwal & target pribadi</b>
        <label>Hari belajar</label><div class="row wrap">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(dn => `<label class="chip check"><input type="checkbox" name="days" value="${dn}" ${s.days.includes(dn) ? 'checked' : ''}> ${dn}</label>`).join('')}</div>
        <div class="grid2"><div><label>Jam belajar</label><input type="time" name="time" value="${h(s.time || '19:00')}"></div><div><label>Durasi (menit)</label><input type="number" name="minutes" min="5" max="600" value="${s.minutes}"></div></div>
        <label>Target course</label><input name="target" value="${h(s.target)}" placeholder="cth. Kuasai semua topik">
        <label>Tenggat target (opsional)</label><input type="date" name="deadline" value="${h(s.deadline || '')}">
        <button class="btn block" style="margin-top:14px">Simpan jadwal</button></form>`;
    } else {
      const acts = D().activity.filter(a => a.courseId === c.id).slice(-40).reverse();
      const label = { studied: 'Mempelajari topik', assessment: 'Evaluasi', chat: 'Bertanya ke AI Tutor', material: 'Menambah materi', recovery: 'Aktivitas pemulihan' };
      body = acts.length ? acts.map(a => `<div class="card small"><b>${h(label[a.type] || a.type)}</b>${a.topicTitle ? ' · ' + h(a.topicTitle) : ''}${a.score != null ? ' · ' + a.score + '%' : ''}<div class="muted tiny">${fmtTime(a.at)}</div></div>`).join('') : '<div class="card empty small">Belum ada aktivitas.</div>';
    }
    return {
      title: c.title,
      html: `<div class="card hero row">${cIco(c, 30, 'lg')}<div class="grow"><h1>${h(c.title)}</h1><p class="muted small" style="margin:0">${h(c.desc || 'Tanpa deskripsi')}</p></div>
          <button class="btn small secondary" data-act="edit-course" data-course="${c.id}">Ubah</button></div>
        ${AutoFill.banner(c)}
        <div class="tabs" style="margin-top:12px">${tabs.map(([k, l]) => `<button class="tab ${k === tab ? 'active' : ''}" data-act="course-tab" data-course="${c.id}" data-tab="${k}">${l}</button>`).join('')}</div>${body}`,
    };
  };

  function materialCard(c, m) {
    const K = Materials.KINDS[m.type] || Materials.KINDS.file, t = m.topicId && Store.topic(c, m.topicId);
    const thumbUrl = m.thumb || (m.type === 'youtube' && ytId(m.url) ? 'https://i.ytimg.com/vi/' + ytId(m.url) + '/hqdefault.jpg' : '');
    const thumb = thumbUrl ? `<div class="mat-thumb" style="background-image:url('${h(thumbUrl)}')"></div>` : `<div class="mat-thumb tone-${K.tone}">${ICO(K.ic, 24)}</div>`;
    const mt = m.meta || {};
    const meta = [K.label, mt.pages ? mt.pages + ' hal.' : '', mt.slides ? mt.slides + ' slide' : '', mt.author || mt.host || '', m.content ? Math.max(1, Math.round(m.content.length / 1000)) + 'rb karakter' : '', mt.via ? 'via ' + mt.via : ''].filter(Boolean).join(' · ');
    const preview = m.summary ? `<div class="small muted" style="margin-top:8px">${md(m.summary.slice(0, 260))}${m.summary.length > 260 ? '…' : ''}</div>`
      : m.content ? `<p class="muted small" style="margin-top:8px">${h(m.content.slice(0, 160))}${m.content.length > 160 ? '…' : ''}</p>`
        : m.type === 'youtube' ? '<p class="muted tiny" style="margin-top:6px">Belum ada isi video. Tambahkan transkrip atau ringkasan AI agar Nala bisa memakainya.</p>' : '';
    return `<div class="card"><div class="row" style="align-items:flex-start">${thumb}<div class="grow"><b>${h(m.title)}</b><div class="muted tiny">${h(meta)}</div>${t ? `<div class="muted tiny">Topik: ${h(t.title)}</div>` : ''}
        ${m.truncated ? `<div class="tiny" style="color:var(--gold)">Disimpan ${Materials.MAX_STORE.toLocaleString('id-ID')} dari ${m.truncated.toLocaleString('id-ID')} karakter (batas penyimpanan perangkat).</div>` : ''}</div></div>
      ${preview}${m.note ? `<p class="small muted">${h(m.note)}</p>` : ''}
      <div class="row wrap" style="margin-top:8px">${m.content || m.summary ? `<button class="btn small secondary" data-act="open-material" data-course="${c.id}" data-id="${m.id}">Buka</button>` : ''}${m.url ? `<a class="btn small ghost" href="${h(m.url)}" target="_blank" rel="noopener">Sumber ${ICO('external', 14)}</a>` : ''}${m.content && !m.summary ? `<button class="btn small ghost" data-act="mat-summary" data-course="${c.id}" data-id="${m.id}">${ICO('sparkle', 16)} Ringkas</button>` : ''}<button class="btn small ghost" data-act="del-material" data-course="${c.id}" data-id="${m.id}">Hapus</button></div></div>`;
  }

  VIEWS.topic = p => {
    const c = Store.course(p.course), t = c && Store.topic(c, p.topic); if (!t) return VIEWS.learn({});
    D().game.lastTopic = { courseId: c.id, topicId: t.id }; D().game.lastCourse = c.id; Store.save();
    const st = Engine.topicStatus(t), ns = Engine.nextStep(c, t);
    const mats = c.materials.filter(m => m.topicId === t.id), hist = t.history.slice(-8);
    const pct = t.mastery || 0, R = 46, C = 2 * Math.PI * R;
    if (VIEWS.topic._last !== t.id) { VIEWS.topic._last = t.id; nbTab = 'ringkasan'; nbCard = 0; nbFlip = false; if (nbSpeaking && window.speechSynthesis) { speechSynthesis.cancel(); nbSpeaking = false; } }
    return {
      after() {
        // Otomatis menyusun buku materi saat topik pertama kali dibuka (sekali; tidak diulang otomatis bila gagal).
        const writing = AutoFill.jobs[c.id] && !AutoFill.jobs[c.id].finished && !c.materials.some(m => m.topicId === t.id);
        if (AI.ready() && !t.notebook && !nbBusy[t.id] && !nbErr[t.id] && !writing) generateNotebook(c, t);
        nbMath(c, t);
      },
      title: t.title,
      html: `<p class="muted small">${cIco(c, 16, 'mini')}${h(c.title)}</p>
        <div class="card hero"><div class="ring-wrap">
          <div class="ring" style="width:110px;height:110px"><svg viewBox="0 0 110 110"><circle cx="55" cy="55" r="${R}" stroke="rgba(255,255,255,.15)" stroke-width="10" fill="none"/><circle cx="55" cy="55" r="${R}" stroke="url(#tg)" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}"/><defs><linearGradient id="tg"><stop offset="0" stop-color="#38e1ff"/><stop offset="1" stop-color="#3ee08f"/></linearGradient></defs></svg>
            <div class="val"><b style="font-size:24px">${t.mastery == null ? '–' : t.mastery + '%'}</b><span class="tiny muted">Mastery</span></div></div>
          <div class="grow"><h1 style="font-size:19px">${h(t.title)}</h1><span class="chip ${st.cls}">${st.label}</span>
            <div class="tiny muted" style="margin-top:8px">Target ${Engine.MASTERY.TARGET}% · min. ${Engine.MASTERY.MIN_EVIDENCE} evaluasi mandiri · bukti: ${t.evidence || 0}</div></div></div></div>
        <div class="card"><div class="row">${Icons.tile('compass', 'cyan', 22)}<div class="grow"><b>${h(ns.label)}</b><div class="muted small">Alasan: ${h(ns.reason)}</div></div></div></div>
        <div class="grid2" style="margin-top:10px">
          <button class="btn" data-act="quiz-setup" data-course="${c.id}" data-topic="${t.id}">${ICO('quiz', 18)} Kuis</button>
          <button class="btn secondary" data-act="go" data-to="tutor" data-course="${c.id}" data-topic="${t.id}">${ICO('chat', 18)} AI Tutor</button>
          <button class="btn secondary" data-act="ai-explain" data-course="${c.id}" data-topic="${t.id}">${ICO('sparkle', 18)} Jelaskan</button>
          <button class="btn secondary" data-act="mark-studied" data-course="${c.id}" data-topic="${t.id}" ${t.studied ? 'disabled' : ''}>${ICO('check', 16)} ${t.studied ? 'Dipelajari' : 'Sudah belajar'}</button>
        </div>
        <div id="explainOut"></div>
        ${notebookCard(c, t)}
        <div class="section-head"><h2>Sumber materi</h2><button class="link" data-act="new-material" data-course="${c.id}" data-topic="${t.id}">+ Materi</button></div>
        ${mats.length ? mats.map(m => materialCard(c, m)).join('') : `<div class="card empty small">Belum ada materi untuk topik ini.${AI.ready() ? `<br><br><button class="btn small" data-act="af-topic" data-course="${c.id}" data-topic="${t.id}">${ICO('sparkle', 16)} Tulis materi otomatis</button>` : ''}</div>`}
        <h2>Riwayat mastery</h2>${hist.length ? `<div class="card">${hist.map(x => `<div class="row between small" style="padding:3px 0"><span class="muted">${fmtTime(x.at)}</span><span>skor ${x.score}% → <b>${x.after}%</b></span></div>`).join('')}</div>` : '<div class="card empty small">Mastery hanya berubah dari evaluasi mandiri.</div>'}
        <div class="row wrap" style="margin-top:18px"><button class="btn small secondary" data-act="edit-topic" data-course="${c.id}" data-topic="${t.id}">Ubah / prasyarat</button><button class="btn small danger" data-act="del-topic" data-course="${c.id}" data-topic="${t.id}">Hapus topik</button></div>`,
    };
  };

  /* ================= Buku Materi otomatis (ala notebook berbasis sumber) ================= */
  const nbBusy = {}, nbErr = {};
  const nbmd = x => ChatKit.blocks(String(x || ''));
  let nbTab = 'ringkasan', nbCard = 0, nbFlip = false;
  const NB_TABS = [['ringkasan', 'Ringkasan', 'sparkle'], ['materi', 'Materi', 'book'], ['contoh', 'Contoh', 'puzzle'], ['kartu', 'Kartu', 'layers'], ['tanya', 'Tanya-Jawab', 'chat'], ['istilah', 'Istilah', 'key'], ['peta', 'Peta Konsep', 'flow']];
  function nbSources(c, t) {
    const mats = c.materials.filter(m => m.topicId === t.id).concat(c.materials.filter(m => !m.topicId));
    let used = 0;
    return mats.map((m, i) => {
      const body = (m.content || m.summary || m.note || '').toString();
      const take = body.slice(0, Math.max(0, Math.min(24000, 60000 - used))); used += take.length;
      return { n: i + 1, id: m.id, title: m.title || 'Sumber ' + (i + 1), type: m.type, url: m.url || '', text: take, cut: body.length > take.length, len: body.length };
    }).filter(s => s.text || s.title);
  }
  const nbKey = (c, t) => nbSources(c, t).map(s => s.id + ':' + s.len).join('|');
  async function generateNotebook(c, t) {
    if (nbBusy[t.id] || !AI.ready()) return;
    nbBusy[t.id] = true; delete nbErr[t.id]; refreshNotebook(c, t);
    const src = nbSources(c, t);
    const srcText = src.length ? src.map(s => `<sumber no="${s.n}" judul="${s.title.replace(/"/g, "'")}" jenis="${s.type}">\n${s.text || '(hanya judul)'}${s.cut ? '\n[… dipotong karena batas panjang]' : ''}\n</sumber>`).join('\n') : '(tidak ada sumber — susun dari pengetahuan umum yang akurat)';
    try {
      const r = await AI.json({
        maxTokens: 9000,
        system: `Kamu Nala, penyusun "Buku Materi" di aplikasi belajar Kunang. Tugasmu seperti notebook belajar berbasis sumber: baca SUMBER, lalu susun materi belajar lengkap untuk satu topik.
Aturan:
- Utamakan isi SUMBER. Beri sitasi [n] (nomor sumber) di kalimat yang berasal dari sumber.
- Jika sumber tidak membahas sesuatu yang penting, lengkapi dari pengetahuan umum yang akurat dan tandai kalimatnya dengan "(pengetahuan umum)". Jangan mengarang kutipan, angka, atau nama sumber.
- Bahasa Indonesia yang jelas untuk pelajar, sesuai profil pelajar. Tanpa emoji. Rumus memakai LaTeX $...$ ; di dalam tabel tulis nilai mutlak sebagai \\lvert x \\rvert.
Skema JSON:
{"ringkasan":"3-5 kalimat","poin_kunci":["4-7 poin singkat"],"bagian":[{"judul":"...","isi":"markdown 80-180 kata dengan sitasi [n]"}],"contoh":[{"soal":"...","pembahasan":"markdown langkah demi langkah"}],"istilah":[{"istilah":"...","arti":"..."}],"tanya_jawab":[{"t":"pertanyaan","j":"jawaban 1-3 kalimat"}],"kartu":[{"depan":"...","belakang":"..."}],"peta":{"pusat":"...","cabang":[{"label":"...","anak":["..."]}]},"berbasis_sumber":true}
Jumlah: bagian 3-5, contoh 1-3, istilah 4-10, tanya_jawab 4-6, kartu 6-10, cabang peta 3-6 (anak 2-4).`,
        messages: [{ role: 'user', content: `Topik: "${t.title}"\nCourse: ${c.title}${c.desc ? ' — ' + c.desc : ''}\nMastery pelajar: ${t.mastery == null ? 'belum diukur' : t.mastery + '%'}\n${learnerProfile()}\n\nSUMBER:\n${srcText}` }],
      });
      const arr = (x, n) => Array.isArray(x) ? x.slice(0, n) : [];
      const str = x => typeof x === 'string' ? x.trim() : '';
      const nb = {
        ringkasan: noEmoji(str(r.ringkasan)), poin: arr(r.poin_kunci, 8).map(str).filter(Boolean).map(noEmoji),
        bagian: arr(r.bagian, 6).map(b => ({ judul: noEmoji(str(b && b.judul)), isi: noEmoji(str(b && b.isi)) })).filter(b => b.isi),
        contoh: arr(r.contoh, 4).map(x => ({ soal: noEmoji(str(x && x.soal)), bahas: noEmoji(str(x && x.pembahasan)) })).filter(x => x.soal),
        istilah: arr(r.istilah, 12).map(x => ({ k: noEmoji(str(x && x.istilah)), v: noEmoji(str(x && x.arti)) })).filter(x => x.k),
        tanya: arr(r.tanya_jawab, 8).map(x => ({ q: noEmoji(str(x && x.t)), a: noEmoji(str(x && x.j)) })).filter(x => x.q),
        kartu: arr(r.kartu, 12).map(x => ({ f: noEmoji(str(x && x.depan)), b: noEmoji(str(x && x.belakang)) })).filter(x => x.f),
        peta: r.peta && typeof r.peta === 'object' ? { pusat: noEmoji(str(r.peta.pusat)) || t.title, cabang: arr(r.peta.cabang, 7).map(b => ({ label: noEmoji(str(b && b.label)), anak: arr(b && b.anak, 5).map(str).filter(Boolean).map(noEmoji) })).filter(b => b.label) } : null,
        grounded: !!r.berbasis_sumber && src.length > 0,
        sources: src.map(s => ({ n: s.n, title: s.title, type: s.type, url: s.url })),
        srcKey: nbKey(c, t), at: Store.now(),
      };
      if (!nb.ringkasan && !nb.bagian.length) throw new Error('Isi materi dari AI kosong. Coba buat ulang.');
      t.notebook = nb; nbTab = 'ringkasan'; nbCard = 0; nbFlip = false; Store.save();
    } catch (err) { nbErr[t.id] = err; }
    finally { nbBusy[t.id] = false; refreshNotebook(c, t); }
  }
  function refreshNotebook(c, t) {
    const box = $('#nbBox'); if (!box || box.dataset.topic !== t.id || route.name !== 'topic') return;
    box.outerHTML = notebookCard(c, t);
    nbMath(c, t);
  }
  /** Muat KaTeX bila buku materi berisi rumus, lalu render ulang. */
  function nbMath(c, t) { const nb = t.notebook; if (!nb || window.katex || nbMath._loading) return; if (!JSON.stringify(nb).includes('$')) return; nbMath._loading = true; ChatKit.loadKatex().then(() => { nbMath._loading = false; refreshNotebook(c, t); }).catch(() => { nbMath._loading = false; }); }
  const cite = (html, nb) => html.replace(/\[(\d{1,2})\](?!\()/g, (m, n) => { const s = nb.sources.find(x => x.n === Number(n)); return s ? `<sup class="nb-cite" title="${h(s.title)}">${n}</sup>` : m; });
  function notebookCard(c, t) {
    const nb = t.notebook, busy = nbBusy[t.id], err = nbErr[t.id];
    const head = `<div class="nb-head"><div class="nb-ic">${Art.mascot(40, busy ? 'read' : nb ? 'happy' : 'think')}</div><div class="grow"><b>Buku Materi</b><div class="tiny muted">${busy ? 'Nala sedang membaca sumber dan menyusun materi…' : nb ? (nb.grounded ? `Disusun dari ${nb.sources.length} sumber · ${fmtTime(nb.at)}` : `Dari pengetahuan umum AI (belum ada sumber) · ${fmtTime(nb.at)}`) : 'Ringkasan, materi, kartu, tanya-jawab, dan peta konsep otomatis'}</div></div>
      ${nb && !busy ? `<button class="icon-btn" data-act="nb-speak" data-course="${c.id}" data-topic="${t.id}" aria-label="Dengarkan">${ICO(nbSpeaking ? 'stop' : 'play', 18)}</button><button class="icon-btn" data-act="nb-gen" data-course="${c.id}" data-topic="${t.id}" aria-label="Buat ulang">${ICO('refresh', 18)}</button>` : ''}</div>`;
    let body;
    if (busy) body = `<div class="nb-skel"><i></i><i></i><i style="width:70%"></i><i></i><i style="width:55%"></i></div>`;
    else if (!nb && !AI.ready()) body = `<p class="small muted" style="margin:6px 0 10px">Aktifkan AI supaya Nala bisa menyusun isi materi otomatis dari sumber topik ini.</p><button class="btn small" data-act="go" data-to="aiSettings">${ICO('key', 16)} Pengaturan AI</button>`;
    else if (!nb) body = `${err ? aiErr(err) : ''}<p class="small muted" style="margin:6px 0 10px">${nbSources(c, t).length ? 'Nala akan membaca materi yang kamu tambahkan dan menyusun buku materi.' : 'Belum ada sumber. Nala akan menyusun dari pengetahuan umum; tambahkan PDF/YouTube/website supaya lebih akurat.'}</p><button class="btn small" data-act="nb-gen" data-course="${c.id}" data-topic="${t.id}">${ICO('sparkle', 16)} Susun buku materi</button>`;
    else {
      const stale = nb.srcKey !== nbKey(c, t);
      const tabs = `<div class="nb-tabs">${NB_TABS.filter(([k]) => k !== 'contoh' || nb.contoh.length).filter(([k]) => k !== 'peta' || nb.peta).map(([k, l, ic]) => `<button class="nb-tab ${nbTab === k ? 'on' : ''}" data-act="nb-tab" data-tab="${k}" data-course="${c.id}" data-topic="${t.id}">${ICO(ic, 14)} ${l}</button>`).join('')}</div>`;
      let pane = '';
      if (nbTab === 'ringkasan') pane = `<div class="nb-sum">${cite(nbmd(nb.ringkasan), nb)}</div><div class="nb-points">${nb.poin.map(p => `<div class="nb-point">${ICO('checkCircle', 16)}<span>${cite(ChatKit.inline(p), nb)}</span></div>`).join('')}</div>`;
      else if (nbTab === 'materi') pane = nb.bagian.map((b, i) => `<div class="nb-sec"><div class="nb-sec-h"><span>${i + 1}</span><b>${h(b.judul || 'Bagian ' + (i + 1))}</b></div><div class="nb-sec-b">${cite(nbmd(b.isi), nb)}</div></div>`).join('') + (nb.sources.length ? `<div class="nb-srcs"><div class="ava-sec">Sumber</div>${nb.sources.map(s => `<div class="nb-src"><sup class="nb-cite">${s.n}</sup>${ICO((Materials.KINDS[s.type] || Materials.KINDS.file).ic, 14)} ${s.url ? `<a href="${h(s.url)}" target="_blank" rel="noopener">${h(s.title)}</a>` : h(s.title)}</div>`).join('')}</div>` : '');
      else if (nbTab === 'contoh') pane = nb.contoh.map((x, i) => `<div class="nb-ex"><b>Contoh ${i + 1}</b><div>${nbmd(x.soal)}</div><details><summary>Lihat pembahasan</summary>${nbmd(x.bahas)}</details></div>`).join('');
      else if (nbTab === 'kartu') {
        const k = nb.kartu[nbCard % Math.max(1, nb.kartu.length)] || { f: '-', b: '-' };
        pane = `<div class="fc-wrap"><button class="fc ${nbFlip ? 'flip' : ''}" data-act="nb-flip" data-course="${c.id}" data-topic="${t.id}" aria-label="Balik kartu"><div class="fc-in"><div class="fc-face fc-front"><small>Pertanyaan</small><div>${nbmd(k.f)}</div><span class="tiny muted">Ketuk untuk membalik</span></div><div class="fc-face fc-back"><small>Jawaban</small><div>${nbmd(k.b)}</div></div></div></button>
          <div class="row" style="justify-content:center;gap:12px;margin-top:10px"><button class="icon-btn" data-act="nb-card" data-d="-1" data-course="${c.id}" data-topic="${t.id}" aria-label="Kartu sebelumnya">${ICO('chevL', 18)}</button><b class="small">${(nbCard % nb.kartu.length) + 1} / ${nb.kartu.length}</b><button class="icon-btn" data-act="nb-card" data-d="1" data-course="${c.id}" data-topic="${t.id}" aria-label="Kartu berikutnya">${ICO('chevR', 18)}</button></div></div>`;
      }
      else if (nbTab === 'tanya') pane = nb.tanya.map(x => `<details class="nb-faq"><summary>${ICO('chevD', 16)}<span>${ChatKit.inline(x.q)}</span></summary><div>${cite(nbmd(x.a), nb)}</div></details>`).join('');
      else if (nbTab === 'istilah') pane = `<dl class="nb-gloss">${nb.istilah.map(x => `<div><dt>${ChatKit.inline(x.k)}</dt><dd>${ChatKit.inline(x.v)}</dd></div>`).join('')}</dl>`;
      else if (nbTab === 'peta' && nb.peta) pane = `<div class="mm"><div class="mm-root">${ChatKit.inline(nb.peta.pusat)}</div><div class="mm-branches">${nb.peta.cabang.map((b, i) => `<div class="mm-b" style="--mc:${['#ffc83d', '#2ed3a0', '#7cc4ff', '#ff8fb1', '#c9b6ff', '#9be07a', '#ff9a52'][i % 7]}"><b>${ChatKit.inline(b.label)}</b>${b.anak.map(a => `<span class="mm-c">${ChatKit.inline(a)}</span>`).join('')}</div>`).join('')}</div></div>`;
      body = `${stale ? `<div class="nb-stale">${ICO('info', 16)} Sumber topik berubah sejak buku ini disusun. <button class="link" data-act="nb-gen" data-course="${c.id}" data-topic="${t.id}">Perbarui</button></div>` : ''}${err ? aiErr(err) : ''}${tabs}<div class="nb-pane">${pane}</div>`;
    }
    return `<div class="card nb" id="nbBox" data-topic="${t.id}">${head}${body}</div>`;
  }
  /* Dengarkan: bacakan ringkasan + materi dengan suara perangkat (Bahasa Indonesia bila tersedia). */
  let nbSpeaking = false;
  function nbSpeak(c, t) {
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) { toast('Perangkat ini belum mendukung fitur suara.'); return; }
    if (nbSpeaking) { synth.cancel(); nbSpeaking = false; refreshNotebook(c, t); return; }
    const nb = t.notebook; if (!nb) return;
    const plain = s => ChatKit.plain(String(s || '')).replace(/\$([^$]+)\$/g, '$1').replace(/\[(\d+)\]/g, '').replace(/\\[a-z]+/gi, ' ');
    const parts = [`Buku materi: ${t.title}.`, plain(nb.ringkasan), ...nb.bagian.map(b => b.judul + '. ' + plain(b.isi))].join('\n\n').match(/[^.!?\n]+[.!?\n]*/g) || [];
    const voice = synth.getVoices().find(v => /^id/i.test(v.lang));
    synth.cancel(); nbSpeaking = true; refreshNotebook(c, t);
    parts.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p.trim()); u.lang = 'id-ID'; if (voice) u.voice = voice; u.rate = 1; if (i === parts.length - 1) u.onend = () => { nbSpeaking = false; refreshNotebook(c, t); }; synth.speak(u); });
  }

  /* ================= AI context ================= */
  function learnerProfile() {
    const p = D().profile;
    return `Profil pelajar: nama ${p.name}; bidang minat: ${p.fields || '-'}; target: ${p.goal || '-'}; waktu belajar ${p.studyTime} menit/hari; preferensi penyajian: ${{ contoh: 'banyak contoh konkret', ringkas: 'ringkas & poin-poin', visual: 'analogi & gambaran visual (teks)', mendalam: 'penjelasan mendalam' }[p.presentation] || 'banyak contoh'}; gaya interaksi: ${{ socratic: 'bertanya balik untuk memancing berpikir', direct: 'langsung menjelaskan', coach: 'menyemangati seperti pelatih' }[p.aiStyle] || 'socratic'}.`;
  }
  const PER_MAT = 30000, TOTAL_MAT = 120000; // batas karakter materi per permintaan AI (ditandai jelas bila dipotong)
  function courseContext(c, focusTopicId) {
    const topics = c.topics.map(t => `- ${t.title}: ${Engine.topicStatus(t).label}${t.mastery != null ? ' (' + t.mastery + '%)' : ''}${t.prereq.length ? '; prasyarat: ' + t.prereq.map(id => (c.topics.find(x => x.id === id) || {}).title).join(', ') : ''}`).join('\n') || '(belum ada topik)';
    const errs = D().assessments.filter(a => a.courseId === c.id).slice(-5).flatMap(a => (a.diagnosis && a.diagnosis.errors || []).map(e => `${e.type}: ${e.reason}`)).slice(-8);
    const mats = c.materials.filter(m => !focusTopicId || !m.topicId || m.topicId === focusTopicId);
    let used = 0;
    const matText = mats.map(m => {
      const full = m.content || '';
      const body = m.summary && full.length > PER_MAT ? 'Ringkasan:\n' + m.summary + '\n\nCuplikan isi:\n' + full : (full || m.summary || m.note || '');
      const take = body.slice(0, Math.max(0, Math.min(PER_MAT, TOTAL_MAT - used))); used += take.length;
      const cut = body.length > take.length ? `\n[… ${(body.length - take.length).toLocaleString('id-ID')} karakter berikutnya tidak dikirim karena batas konteks]` : '';
      return `<sumber judul="${m.title}" jenis="${m.type}"${m.url ? ` url="${m.url}"` : ''}>\n${take || '(isi tidak tersedia, hanya judul)'}${cut}\n</sumber>`;
    }).join('\n');
    return `Course: ${c.title}\nDeskripsi: ${c.desc || '-'}\nTopik & status mastery:\n${topics}\n${errs.length ? 'Kesalahan yang sering terjadi:\n' + errs.map(e => '- ' + e).join('\n') + '\n' : ''}\nMateri course (sumber utama):\n${matText || '(belum ada materi — jelaskan dari pengetahuan umum dan sebutkan bahwa ini bukan dari materi course)'}`;
  }
  const TUTOR_RULES = `Kamu adalah Nala, AI Tutor Kunang — pendamping belajar pribadi berbahasa Indonesia yang ramah.
Aturan:
- Utamakan pemahaman, bukan memberi jawaban langsung. Pandu langkah demi langkah.
- Jelaskan alasan di balik rekomendasimu.
- Akui ketidakpastian. Jangan mengarang isi materi.
- Bedakan dengan jelas: [Sumber] (dari materi course), [Kesimpulan], dan [Asumsi].
- Sesuaikan penjelasan dengan mastery dan kesalahan pelajar.
- Bila mendeteksi kesulitan, sebut kemungkinan jenisnya: kesalahan konsep, perhitungan, prosedur, atau prasyarat.
- Jawaban ringkas, cocok dibaca di layar ponsel.
- Jangan memakai emoji atau emotikon sama sekali; aplikasi sudah punya ikon sendiri.`;
  const MODES = {
    bebas: { ic: 'chat', label: 'Tanya bebas', ins: 'Jawab pertanyaan pelajar secara adaptif.' },
    hint1: { ic: 'bulb', label: 'Hint', ins: 'MODE HINT LEVEL 1: beri satu petunjuk singkat saja. Jangan beri langkah atau jawaban.' },
    hint2: { ic: 'ruler', label: 'Konsep', ins: 'MODE HINT LEVEL 2: ingatkan konsep/rumus yang relevan. Jangan selesaikan soalnya.' },
    hint3: { ic: 'steps', label: 'Pembahasan', ins: 'MODE HINT LEVEL 3: beri kerangka langkah penyelesaian, biarkan pelajar mengisi hasil akhirnya.' },
    hint4: { ic: 'puzzle', label: 'Contoh', ins: 'MODE HINT LEVEL 4: beri contoh penyelesaian lengkap untuk soal SERUPA (angka/kasus berbeda), lalu minta pelajar mencoba soal aslinya.' },
    review: { ic: 'repeat', label: 'Review', ins: 'MODE REVIEW: identifikasi prasyarat yang kemungkinan belum dipahami dari status mastery, ulas prasyarat itu dulu dengan singkat dan beri 1 pertanyaan cek pemahaman.' },
  };

  /* ================= AI Tutor: chat ala ChatGPT ================= */
  const COMPONENT_PROTOCOL = `FORMAT JAWABAN (dirender sebagai Markdown di layar ponsel):
- Pakai Markdown: judul ##, daftar, tabel, **tebal**, blok kode \`\`\`bahasa. Rumus pakai LaTeX: $...$ (inline) dan $$...$$ (blok). Di dalam tabel, tulis nilai mutlak sebagai \\lvert x \\rvert (jangan memakai karakter |).
- Kamu BISA menyisipkan komponen interaktif sebagai blok kode berisi JSON valid. Gunakan hanya bila membantu pemahaman:
  \`\`\`edu-quiz
  {"title":"...","questions":[{"type":"mc","q":"...","options":["..","..",".."],"answer":0,"explanation":"..."},{"type":"tf","q":"...","answer":true,"explanation":"..."},{"type":"short","q":"...","answer":"jawaban model","accept":["variasi benar"],"explanation":"..."},{"type":"fill","q":"Ibu kota Indonesia adalah ___","answer":"Jakarta","accept":[],"explanation":"..."},{"type":"match","q":"Jodohkan","pairs":[["kiri","kanan"],["kiri2","kanan2"]],"explanation":"..."}]}
  \`\`\`
  \`\`\`edu-card
  {"title":"...","difficulty":"mudah|sedang|sulit","summary":"...","key_concepts":["..."],"examples":["..."],"related":["topik terkait"]}
  \`\`\`
  \`\`\`edu-steps
  {"title":"...","problem":"soal","steps":[{"title":"Langkah 1","detail":"markdown/LaTeX"}],"answer":"jawaban akhir"}
  \`\`\`
  \`\`\`edu-chart
  {"type":"bar|line|pie","title":"...","labels":["..."],"series":[{"name":"...","data":[1,2]}],"unit":"","caption":"..."}
  \`\`\`
  \`\`\`edu-flow
  {"title":"...","nodes":[{"id":"a","label":"Mulai","type":"start|process|decision|end"}],"edges":[{"from":"a","to":"b","label":"ya"}]}
  \`\`\`
  \`\`\`edu-actions
  {"actions":[{"label":"Beri contoh lain","prompt":"Beri contoh lain tentang ..."}]}
  \`\`\`
- Kuis: 3–5 soal, kunci jawaban di JSON (pengguna tidak melihatnya sebelum menjawab). Jangan tulis kunci jawaban di teks biasa.
- Akhiri jawaban mengajar dengan SATU blok edu-actions berisi 2–4 langkah lanjutan yang relevan (mis. jelaskan lebih lanjut, contoh lain, sederhanakan, kuis, lanjut ke topik berikutnya). Label singkat (≤ 30 karakter).
- Kode yang bisa dijalankan pengguna: hanya JavaScript dan HTML (sandbox). Bahasa lain hanya ditampilkan.
- Jangan membuat grafik/diagram kecuali benar-benar membantu.`;

  let gen = null;            // { mid, ctrl, cid, vid } — generasi yang sedang berjalan (cegah kirim ganda)
  let pendingAtt = [];       // lampiran yang sedang disiapkan di composer
  let stick = true;          // auto-scroll mengikuti jawaban selama pengguna di dekat bawah
  let drawerOpen = false, drawerQuery = '';
  const fmtClock2 = iso => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const findMsg = (v, id) => v && v.messages.find(m => m.id === id);
  function chatCtx() { const c = Store.course(route.p.course) || Store.course(D().game.lastCourse) || D().courses[0]; if (!c) return {}; const v = (route.p.convo && Convos.get(c, route.p.convo)) || Convos.current(c); return { c, v }; }

  function attChips(list, removable) {
    return (list || []).map((a, i) => a.kind === 'image'
      ? `<div class="att img">${a.thumb ? `<img src="${a.thumb}" alt="">` : '<span class="spin"></span>'}${removable ? `<button type="button" class="att-x" data-act="att-rm" data-i="${i}" aria-label="Hapus lampiran">×</button>` : ''}</div>`
      : `<div class="att doc ${a.status === 'error' ? 'err' : ''}"><span>${a.status === 'loading' ? '<span class="spin"></span>' : ICO((Materials.KINDS[a.docType] || Materials.KINDS.file).ic, 18)}</span><span class="att-name">${h(a.name)}${a.chars ? `<span class="tiny muted"> · ${Math.max(1, Math.round(a.chars / 1000))}rb karakter</span>` : a.status === 'error' ? `<span class="tiny"> · ${h(a.error)}</span>` : ''}</span>${removable ? `<button type="button" class="att-x" data-act="att-rm" data-i="${i}" aria-label="Hapus lampiran">×</button>` : ''}</div>`).join('');
  }

  function msgHTML(m, v) {
    const time = `<span class="tiny muted">${fmtClock2(m.at)}</span>`;
    if (m.role === 'user') {
      if (m.editing) return `<div class="cmsg user" id="m-${m.id}"><div class="edit-box"><textarea id="edit-${m.id}" rows="3">${h(m.content)}</textarea><div class="row" style="justify-content:flex-end;margin-top:6px"><button class="btn small secondary" data-act="chat-edit-cancel" data-mid="${m.id}">Batal</button><button class="btn small" data-act="chat-edit-save" data-mid="${m.id}">Kirim ulang</button></div></div></div>`;
      return `<div class="cmsg user" id="m-${m.id}"><div class="ubub">${m.attachments && m.attachments.length ? `<div class="att-row">${attChips(m.attachments)}</div>` : ''}${m.content ? `<div class="utext">${h(m.content).replace(/\n/g, '<br>')}</div>` : ''}</div>
        <div class="mfoot right">${time}<button class="mbtn" data-act="chat-copy" data-mid="${m.id}" title="Salin" aria-label="Salin">${ICO('copy', 15)}</button><button class="mbtn" data-act="chat-edit" data-mid="${m.id}" title="Edit & kirim ulang" aria-label="Edit & kirim ulang" ${gen ? 'disabled' : ''}>${ICO('pencil', 15)}</button></div></div>`;
    }
    const streaming = m.status === 'streaming';
    const body = ChatKit.render(m.content, m.id, m.ui, streaming);
    const vers = m.versions && m.versions.length > 1 ? `<span class="vers"><button class="mbtn" data-act="chat-ver" data-mid="${m.id}" data-d="-1" aria-label="Versi sebelumnya" ${m.vi <= 0 || gen ? 'disabled' : ''}>${ICO('chevL', 14)}</button>${m.vi + 1}/${m.versions.length}<button class="mbtn" data-act="chat-ver" data-mid="${m.id}" data-d="1" aria-label="Versi berikutnya" ${m.vi >= m.versions.length - 1 || gen ? 'disabled' : ''}>${ICO('chevR', 14)}</button></span>` : '';
    return `<div class="cmsg ai" id="m-${m.id}"><div class="ai-av">${Art.mascot(28, streaming ? 'talk' : 'idle')}</div><div class="ai-col">
      <div class="ai-body">${body || (streaming ? '' : '')}${streaming ? `<span class="caret"></span>${m.statusText ? `<div class="tool-status">${ICO('cog', 14, 'spin')} ${h(m.statusText)}…</div>` : ''}` : ''}</div>
      ${(m.actions || []).map(actionChip).join('')}
      ${m.status === 'error' ? `<div class="msg-err">${ICO('warn', 15)} ${h(m.error || 'Terjadi kesalahan.')} <button class="link" data-act="chat-retry" data-mid="${m.id}">Coba lagi</button>${['nokey', 'auth', 'model'].includes(m.errKind) ? ' · <a href="#" data-act="go" data-to="aiSettings">Pengaturan AI</a>' : ''}</div>` : ''}
      ${m.status === 'stopped' ? `<div class="tiny muted" style="margin-top:4px">${ICO('stop', 13)} Dihentikan</div>` : ''}
      ${streaming ? '' : `<div class="mfoot">${time}${vers}<button class="mbtn" data-act="chat-copy" data-mid="${m.id}" title="Salin">${ICO('copy', 15)} Salin</button><button class="mbtn" data-act="chat-regen" data-mid="${m.id}" title="Buat ulang" ${gen ? 'disabled' : ''}>${ICO('refresh', 15)} Ulangi</button></div>`}
    </div></div>`;
  }
  function actionChip(id) {
    const a = (D().aiActions || []).find(x => x.id === id); if (!a) return '';
    return `<div class="action-chip ${a.undone ? 'undone' : ''}"><span class="ac-ic">${ICO('checkCircle', 16)}</span><span class="grow">${h(noEmoji(a.summary))}</span>${a.undo && !a.undone ? `<button class="link" data-act="ai-undo" data-id="${a.id}">Batalkan</button>` : a.undone ? '<span class="tiny muted">dibatalkan</span>' : ''}</div>`;
  }

  function welcomeHTML(c, v) {
    const weak = Engine.gaps(c.id)[0], t0 = (weak && weak.topic) || c.topics.find(t => Engine.topicStatus(t).key !== 'kuasai') || c.topics[0];
    const tn = t0 ? t0.title : c.title;
    const sugg = [
      ['brain', 'Jelaskan langkah demi langkah', `Jelaskan "${tn}" langkah demi langkah dengan contoh, sesuaikan dengan kemampuanku.`],
      ['quiz', 'Kuis interaktif', `Buat kuis interaktif tentang "${tn}" untuk mengecek pemahamanku.`],
      ['layers', 'Kartu belajar', `Buat kartu belajar ringkas untuk "${tn}".`],
      ['calendar', 'Atur jadwal belajarku', 'Atur jadwal belajarku minggu ini berdasarkan topik yang paling perlu diperkuat, lalu pasang pengingat.'],
    ];
    return `<div class="chat-welcome"><div class="float" style="display:inline-block">${Art.mascot(84, 'wave')}</div>
      <h2 style="margin:8px 0 4px">Mau belajar apa hari ini?</h2><p class="muted small">Nala memakai materi & progres course <b>${h(c.title)}</b>. Bisa menjelaskan, membuat kuis, diagram, dan mengatur jadwalmu.</p>
      <div class="sugg-grid">${sugg.map(([ic, l, q]) => `<button class="sugg" data-act="chat-sugg" data-q="${h(q)}"><span class="sugg-ic">${ICO(ic, 20)}</span><b>${h(l)}</b><span class="tiny muted">${h(q.length > 60 ? q.slice(0, 58) + '…' : q)}</span></button>`).join('')}</div></div>`;
  }

  function drawerHTML(c, v) {
    const q = drawerQuery.trim();
    let list;
    if (q) {
      const res = Convos.search(q);
      list = res.length ? res.map(r => `<button class="dr-item ${r.convo.id === v.id ? 'on' : ''}" data-act="chat-open" data-course="${r.course.id}" data-id="${r.convo.id}"><b>${h(r.convo.title)}</b><span class="tiny muted">${h(r.course.title)} · ${h(r.snippet)}</span></button>`).join('') : '<div class="muted small" style="padding:10px">Tidak ditemukan.</div>';
    } else {
      const all = Convos.sorted(c), pinned = all.filter(x => x.pinned), rest = all.filter(x => !x.pinned);
      const item = x => `<div class="dr-item ${x.id === v.id ? 'on' : ''}"><button class="dr-open" data-act="chat-open" data-course="${c.id}" data-id="${x.id}"><b>${x.pinned ? ICO('pin', 13, 'pin-mark') : ''}${h(x.title)}</b><span class="tiny muted">${x.messages.length} pesan · ${fmtTime(x.updatedAt)}</span></button>
        <div class="dr-tools"><button class="mbtn" data-act="chat-pin" data-id="${x.id}" title="${x.pinned ? 'Lepas sematan' : 'Sematkan'}" aria-label="${x.pinned ? 'Lepas sematan' : 'Sematkan'}">${ICO(x.pinned ? 'pinOff' : 'pin', 15)}</button><button class="mbtn" data-act="chat-rename" data-id="${x.id}" title="Ganti nama" aria-label="Ganti nama">${ICO('pencil', 15)}</button><button class="mbtn" data-act="chat-del" data-id="${x.id}" title="Hapus" aria-label="Hapus">${ICO('trash', 15)}</button></div></div>`;
      list = (pinned.length ? `<div class="dr-sec">Disematkan</div>${pinned.map(item).join('')}` : '') + `<div class="dr-sec">Percakapan</div>${rest.map(item).join('') || '<div class="muted small" style="padding:10px">Belum ada.</div>'}`;
    }
    return `<div class="dr-head"><b>Percakapan</b><button class="mbtn" data-act="chat-drawer" aria-label="Tutup">${ICO('x', 18)}</button></div>
      <select class="dr-course" data-act-change="chat-course">${D().courses.map(x => `<option value="${x.id}" ${x.id === c.id ? 'selected' : ''}>${h(x.title)}</option>`).join('')}</select>
      <button class="btn small block" data-act="chat-new" style="margin:8px 0">${ICO('plus', 16)} Percakapan baru</button>
      <div class="search-wrap">${ICO('search', 16)}<input class="dr-search" id="drSearch" placeholder="Cari semua percakapan…" value="${h(drawerQuery)}"></div>
      <div class="dr-list" id="drList">${list}</div>
      <button class="link" style="margin-top:8px" data-act="go" data-to="home">${ICO('arrowL', 16)} Kembali ke Beranda</button>`;
  }

  VIEWS.tutor = p => {
    const cs = D().courses;
    if (!cs.length) return { title: 'AI Tutor', html: `<div class="card empty" style="margin-top:20px"><div class="float" style="display:inline-block">${Art.mascot(110, 'wave')}</div><h3>Halo, aku Nala!</h3><p>Buat course dulu supaya aku bisa memakai materi dan progresmu.</p><button class="btn pill" data-act="new-course">+ Buat course</button></div>` };
    const c = Store.course(p.course) || Store.course(D().game.lastCourse) || cs[0];
    const v = (p.convo && Convos.get(c, p.convo)) || Convos.current(c);
    D().game.lastCourse = c.id; Convos.setCurrent(c, v.id);
    route.p.course = c.id; route.p.convo = v.id;
    const topic = v.topicId && Store.topic(c, v.topicId);
    const modeX = MODES[v.mode || 'bebas'] || MODES.bebas, modeLbl = modeX.label;
    return {
      title: 'AI Tutor', noTop: true,
      html: `<div class="chat-shell">
        <aside class="chat-drawer ${drawerOpen ? 'open' : ''}" id="chatDrawer">${drawerHTML(c, v)}</aside>
        <div class="drawer-scrim ${drawerOpen ? 'show' : ''}" data-act="chat-drawer"></div>
        <div class="chat-main" id="chatMain">
          <header class="chat-top"><button class="icon-btn" data-act="chat-drawer" aria-label="Daftar percakapan">${ICO('menu', 20)}</button>
            <div class="grow chat-title"><b>${h(v.title)}</b><span class="tiny muted">${h(c.title)} · <span class="${AI.ready() ? 'online' : ''}">${AI.ready() ? '<i class="live-dot"></i>Nala online' : 'AI belum aktif'}</span></span></div>
            <button class="icon-btn" data-act="chat-new" aria-label="Percakapan baru" title="Percakapan baru">${ICO('note', 19)}</button></header>
          <div class="chat-msgs" id="chatMsgs">${v.messages.length ? v.messages.map(m => msgHTML(m, v)).join('') : welcomeHTML(c, v)}</div>
          <button class="jump" id="jumpBtn" data-act="chat-jump" hidden aria-label="Ke pesan terbaru">${ICO('arrowDown', 18)}</button>
          <form class="composer" data-form="chat" id="composer">
            <div class="comp-chips">${v.mode && v.mode !== 'bebas' ? `<span class="chip accent">${ICO(modeX.ic, 13)} ${h(modeLbl)} <button type="button" class="att-x inline" data-act="chat-mode" data-mode="bebas" aria-label="Hapus mode">${ICO('x', 12)}</button></span>` : ''}${topic ? `<span class="chip">${ICO('target', 13)} ${h(topic.title)} <button type="button" class="att-x inline" data-act="chat-topic" data-topic="" aria-label="Hapus fokus topik">${ICO('x', 12)}</button></span>` : ''}</div>
            <div class="att-row" id="compAtt">${attChips(pendingAtt, true)}</div>
            <div class="comp-box"><button type="button" class="comp-btn" data-act="chat-plus" aria-label="Lampiran & opsi">${ICO('plus', 20)}</button>
              <textarea name="q" id="chatInput" rows="1" enterkeyhint="send" placeholder="${AI.ready() ? 'Tanya Nala…' : 'Aktifkan AI dulu (ketuk + lalu Pengaturan AI)'}"></textarea>
              <span id="sendSlot">${gen ? `<button type="button" class="send stop" data-act="chat-stop" aria-label="Hentikan">${ICO('stop', 18)}</button>` : `<button type="submit" class="send" aria-label="Kirim">${ICON.send}</button>`}</span></div>
            <input type="file" id="chatFile" multiple hidden accept="image/*,.pdf,.pptx,.docx,.xlsx,.txt,.md,.csv,.json,.html,.htm,.srt,.vtt,.py,.js,.java,.c,.cpp">
            <div class="tiny muted comp-hint"><span class="kb-hint">Enter kirim · Shift+Enter baris baru · </span>Nala bisa keliru, cek info penting.</div>
          </form>
        </div></div>`,
      after() {
        stick = true; scrollBottom(false);
        const inp = $('#chatInput');
        inp.addEventListener('paste', e => { const files = [...(e.clipboardData && e.clipboardData.files || [])]; if (files.length) { e.preventDefault(); addFiles(files); } });
        const main = $('#chatMain');
        main.addEventListener('dragover', e => { e.preventDefault(); main.classList.add('dragging'); });
        main.addEventListener('dragleave', e => { if (e.target === main) main.classList.remove('dragging'); });
        main.addEventListener('drop', e => { e.preventDefault(); main.classList.remove('dragging'); addFiles([...e.dataTransfer.files]); });
        $('#chatFile').addEventListener('change', e => { addFiles([...e.target.files]); e.target.value = ''; });
        bindDrawer();
      },
    };
  };

  /* ---------- pembaruan parsial (tanpa render ulang seluruh layar) ---------- */
  function refreshChat() {
    if (route.name !== 'tutor') return;
    const { c, v } = chatCtx(); const box = $('#chatMsgs'); if (!box || !v) return;
    box.innerHTML = v.messages.length ? v.messages.map(m => msgHTML(m, v)).join('') : welcomeHTML(c, v);
    setSendState(); if (stick) scrollBottom(false);
  }
  function updateMsg(mid) {
    const { v } = chatCtx(); const m = findMsg(v, mid), el = document.getElementById('m-' + mid);
    if (!m || !el) return refreshChat();
    el.outerHTML = msgHTML(m, v);
    if (stick) scrollBottom(false);
  }
  let rafPending = false;
  function scheduleStreamUpdate(mid) {
    if (rafPending) return; rafPending = true;
    requestAnimationFrame(() => { rafPending = false; if (route.name !== 'tutor') return; const { v } = chatCtx(); const m = findMsg(v, mid), el = document.querySelector('#m-' + mid + ' .ai-body'); if (!m || !el || m.status !== 'streaming') return; el.innerHTML = ChatKit.render(m.content, m.id, m.ui, true) + '<span class="caret"></span>' + (m.statusText ? `<div class="tool-status">${ICO('cog', 14, 'spin')} ${h(m.statusText)}…</div>` : ''); if (stick) scrollBottom(false); });
  }
  function setSendState() {
    const slot = $('#sendSlot'); if (!slot) return;
    slot.innerHTML = gen ? `<button type="button" class="send stop" data-act="chat-stop" aria-label="Hentikan">${ICO('stop', 18)}</button>` : `<button type="submit" class="send" aria-label="Kirim" ${pendingAtt.some(a => a.status === 'loading') ? 'disabled' : ''}>${ICON.send}</button>`;
  }
  function scrollBottom(smooth) { window.scrollTo({ top: document.documentElement.scrollHeight, behavior: smooth ? 'smooth' : 'instant' }); }
  addEventListener('scroll', () => {
    if (route.name !== 'tutor') return;
    const gap = document.documentElement.scrollHeight - (scrollY + innerHeight);
    stick = gap < 140;
    const j = $('#jumpBtn'); if (j) j.hidden = stick;
  }, { passive: true });

  /* ---------- lampiran ---------- */
  async function addFiles(files) {
    if (!files.length) return;
    if (pendingAtt.length + files.length > 6) { toast('Maksimal 6 lampiran per pesan'); files = files.slice(0, Math.max(0, 6 - pendingAtt.length)); }
    for (const f of files) {
      const isImg = /^image\//.test(f.type);
      const slot = { kind: isImg ? 'image' : 'doc', name: f.name, status: 'loading' };
      pendingAtt.push(slot); renderAtt();
      try { Object.assign(slot, await Convos.prepare(f), { status: 'ready' }); }
      catch (e) { slot.status = 'error'; slot.error = e.message; toast(e.message, 4500); }
      renderAtt();
    }
  }
  function renderAtt() { const el = $('#compAtt'); if (el) el.innerHTML = attChips(pendingAtt, true); setSendState(); }

  /* ---------- membangun konteks untuk AI ---------- */
  async function apiMessages(v, uptoIdx) {
    const msgs = v.messages.slice(0, uptoIdx).filter(m => (m.content && m.content.trim()) || (m.attachments && m.attachments.length));
    const recent = msgs.slice(-24), out = [];
    const imgBudget = { n: 0 };
    for (let i = recent.length - 1; i >= 0; i--) {
      const m = recent[i], age = recent.length - 1 - i;
      let content = m.content || '';
      if (m.role === 'assistant') {
        const quizzes = Object.values(m.ui || {}).filter(u => u && u.results);
        quizzes.forEach(u => { const r = Object.values(u.results); content += `\n\n[Hasil kuis pengguna di chat: ${r.filter(x => x.ok).length}/${r.length} benar]`; });
        out.unshift({ role: 'assistant', content }); continue;
      }
      const parts = [];
      for (const a of m.attachments || []) {
        if (a.kind === 'image') {
          if (imgBudget.n >= 4 || age > 8) { content += `\n[Gambar terlampir sebelumnya: ${a.name}]`; continue; }
          const blob = await Convos.load(a.id).catch(() => null);
          if (blob) { parts.push({ type: 'image', mediaType: blob.mediaType, data: blob.data }); imgBudget.n++; }
        } else if (a.kind === 'doc') {
          const blob = age <= 10 ? await Convos.load(a.id).catch(() => null) : null;
          if (blob) { const t = blob.text || ''; content += `\n\n<lampiran nama="${a.name}">\n${t.slice(0, 30000)}${t.length > 30000 ? `\n[… ${t.length - 30000} karakter berikutnya tidak dikirim karena batas konteks]` : ''}\n</lampiran>`; }
          else content += `\n[Dokumen terlampir sebelumnya: ${a.name}]`;
        }
      }
      parts.push({ type: 'text', text: content || '(lihat lampiran)' });
      out.unshift({ role: 'user', content: parts.length === 1 ? parts[0].text : parts });
    }
    return out;
  }
  function systemPrompt(c, v) {
    const t = v.topicId && Store.topic(c, v.topicId);
    return `${TUTOR_RULES}
- Deteksi miskonsepsi dari jawaban/pertanyaan pelajar dan luruskan dengan lembut.
- Ajukan pertanyaan balik bila perlu untuk mengecek pemahaman.
- Rekomendasikan aktivitas belajar berikutnya (pakai edu-actions).

${COMPONENT_PROTOCOL}

${EduTools.SYSTEM}

${learnerProfile()}

${courseContext(c, t && t.id)}${t ? '\n\nTopik fokus percakapan ini: ' + t.title + ' (mastery ' + (t.mastery == null ? 'belum diukur' : t.mastery + '%') + ')' : ''}

${MODES[v.mode || 'bebas'].ins}`;
  }

  /* ---------- kirim & generasi ---------- */
  async function chatSend(text, opts) {
    opts = opts || {};
    if (gen) { toast('Tunggu Nala selesai menjawab atau tekan tombol stop'); return; }
    if (!aiGuard()) return;
    const { c, v } = opts.c ? opts : chatCtx(); if (!c) return;
    const atts = opts.atts || pendingAtt.filter(a => a.status === 'ready').map(a => { const x = Object.assign({}, a); delete x.status; return x; });
    if (!text.trim() && !atts.length) return;
    if (pendingAtt.some(a => a.status === 'loading')) { toast('Lampiran masih disiapkan…'); return; }
    if (!opts.atts) { pendingAtt = []; renderAtt(); }
    v.messages.push({ id: Store.uid(), role: 'user', content: text.trim(), at: Store.now(), attachments: atts });
    Convos.autoTitle(v); Convos.touch(v); Store.save();
    Store.log('chat', { courseId: c.id, topicId: v.topicId || undefined });
    stick = true;
    await generate(c, v, null);
  }

  async function generate(c, v, target) {
    let m = target;
    if (!m) { m = { id: Store.uid(), role: 'assistant', content: '', at: Store.now(), status: 'streaming', actions: [], ui: {} }; v.messages.push(m); }
    else Object.assign(m, { content: '', at: Store.now(), status: 'streaming', actions: [], ui: {}, error: null, errKind: null });
    const idx = v.messages.indexOf(m);
    gen = { mid: m.id, ctrl: new AbortController(), cid: c.id, vid: v.id };
    Store.save(); refreshChat();
    const sink = [];
    let lastSave = Date.now();
    try {
      const messages = await apiMessages(v, idx);
      if (!messages.length) throw new AI.AIError('Tidak ada pesan untuk dijawab.', 'empty');
      await AI.stream({
        system: systemPrompt(c, v), messages, signal: gen.ctrl.signal,
        tools: EduTools.TOOLS.map(x => ({ name: x.name, description: x.description, parameters: x.parameters })),
        onToolCall: async (name, input) => { const r = await EduTools.call(name, input, sink); m.actions = sink.map(a => a.id); m.statusText = ''; return r; },
        onStatus: name => { m.statusText = { get_app_state: 'Membaca kondisi aplikasi', create_calendar_event: 'Membuat jadwal', set_study_alarm: 'Memasang alarm', create_reminder: 'Membuat pengingat', send_notification: 'Mengirim notifikasi', add_topic: 'Menambah topik', create_course: 'Membuat course' }[name] || 'Menjalankan ' + name; scheduleStreamUpdate(m.id); },
        onText: (d, full) => { m.content = full; m.statusText = ''; scheduleStreamUpdate(m.id); if (Date.now() - lastSave > 1500) { lastSave = Date.now(); try { Store.save(); } catch (e) { /* kuota */ } } },
      });
      m.status = 'done';
      if (!m.content.trim()) m.content = sink.length ? 'Selesai.' : '_(Nala tidak memberi jawaban. Coba ulangi.)_';
    } catch (e) {
      m.content = e.partial != null && e.partial.length >= m.content.length ? e.partial : m.content;
      if (e.kind === 'aborted') m.status = 'stopped';
      else { m.status = 'error'; m.error = e.message; m.errKind = e.kind; }
    } finally {
      m.statusText = ''; m.actions = sink.map(a => a.id);
      if (m.versions) m.versions[m.vi] = { content: m.content, at: m.at, actions: m.actions, ui: m.ui, status: m.status };
      gen = null; Convos.touch(v);
      try { Store.save(); } catch (e) { /* kuota */ }
      if (route.name === 'tutor') refreshChat();
      Engine.checkAchievements();
      if (document.hidden && m.status === 'done') Notify.push({ title: 'Nala sudah menjawab', body: ChatKit.plain(m.content).slice(0, 110), kind: 'ai', link: 'tutor' });
    }
  }

  /* ---------- kuis di dalam chat ---------- */
  const normAns = s => String(s ?? '').toLowerCase().replace(/[^\p{L}\p{N}\s.,/-]/gu, '').replace(/\s+/g, ' ').trim();
  async function gradeQuiz(m, b, qi) {
    const d = ChatKit.block(m.content, b); if (!d) return;
    const q = d.questions[qi], st = (m.ui[b] = m.ui[b] || { answers: {}, results: {} }); st.answers = st.answers || {}; st.results = st.results || {};
    const type = q.type || (q.options ? 'mc' : 'short'), a = st.answers[qi];
    let r;
    if (type === 'mc' || type === 'tf') {
      const key = type === 'tf' ? (q.answer === true || /^(benar|true)$/i.test(String(q.answer)) ? 0 : 1) : Number(q.answer);
      r = { ok: a === key, key: type === 'tf' ? (key === 0 ? 'Benar' : 'Salah') : String((q.options || [])[key] ?? '') };
    } else if (type === 'match') {
      const pairs = q.pairs || [], detail = pairs.map((_, j) => a && Number(a[j]) === j && a[j] !== '');
      r = { ok: detail.every(Boolean), detail, key: pairs.map(p => p[0] + ' → ' + p[1]).join('; ') };
    } else {
      const ans = normAns(a), keys = [q.answer].concat(q.accept || []).map(normAns).filter(Boolean);
      if (!ans) { toast('Tulis jawabanmu dulu'); return; }
      if (keys.includes(ans)) r = { ok: true, key: q.answer };
      else if (AI.ready()) {
        st.results[qi] = { ok: false, pending: true }; updateMsg(m.id);
        try {
          const g = await AI.json({ system: 'Kamu menilai jawaban kuis singkat secara adil dan toleran terhadap variasi kata/sinonim/ejaan kecil. Jangan mengarang.', messages: [{ role: 'user', content: JSON.stringify({ soal: q.q || q.question, jawaban_model: q.answer, variasi_benar: q.accept || [], jawaban_pelajar: a }) + '\nJSON: {"correct":true|false,"feedback":"1 kalimat"}' }], maxTokens: 2000 });
          r = { ok: !!g.correct, feedback: g.feedback || '', key: q.answer };
        } catch (e) { r = { ok: false, feedback: 'Gagal dinilai AI (' + e.message + '). Dibandingkan dengan kunci.', key: q.answer }; }
      } else r = { ok: false, key: q.answer };
    }
    st.results[qi] = r;
    if (r.ok) Engine.award(2, 0, 'Kuis chat');
    Store.log('chat', { courseId: chatCtx().c.id });
    Store.save(); updateMsg(m.id);
  }

  /* ---------- aksi chat (dipanggil dari handler klik utama) ---------- */
  async function chatAction(a, el, ds) {
    const { c, v } = chatCtx(); const m = ds.mid ? findMsg(v, ds.mid) : null;
    switch (a) {
      case 'chat-drawer': drawerOpen = !drawerOpen; $('#chatDrawer') && $('#chatDrawer').classList.toggle('open', drawerOpen); document.querySelector('.drawer-scrim') && document.querySelector('.drawer-scrim').classList.toggle('show', drawerOpen); return true;
      case 'chat-new': { if (gen) { toast('Tunggu jawaban selesai'); return true; } const existing = v && !v.messages.length ? v : Convos.create(c, { topicId: v ? v.topicId : '' }); drawerOpen = false; go('tutor', { course: c.id, convo: existing.id }, { replace: true, dir: 'soft' }); setTimeout(() => $('#chatInput') && $('#chatInput').focus(), 100); return true; }
      case 'chat-open': { if (gen) { toast('Tunggu jawaban selesai'); return true; } const cc = Store.course(ds.course); Convos.setCurrent(cc, ds.id); drawerOpen = false; drawerQuery = ''; go('tutor', { course: cc.id, convo: ds.id }, { replace: true, dir: 'soft' }); return true; }
      case 'chat-pin': { const x = Convos.get(c, ds.id); x.pinned = !x.pinned; Store.save(); refreshDrawer(); return true; }
      case 'chat-rename': {
        const x = Convos.get(c, ds.id);
        modal(`<h3 class="sheet-top">Ganti nama percakapan</h3><form data-form="chat-rename" data-id="${x.id}"><input name="title" maxlength="80" required value="${h(x.title)}"><div class="row" style="margin-top:12px"><button class="btn grow">Simpan</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>`);
        setTimeout(() => { const i = document.querySelector('[data-form=chat-rename] input'); i && i.select(); }, 50); return true;
      }
      case 'chat-del': {
        const x = Convos.get(c, ds.id); if (gen && gen.vid === x.id) { toast('Hentikan jawaban dulu'); return true; }
        if (await askConfirm('Hapus percakapan ini?', `"${x.title}" beserta ${x.messages.length} pesan dan lampirannya akan dihapus permanen.`, 'Hapus', 'Batal')) { Convos.remove(c, x.id); if (route.p.convo === x.id) route.p.convo = null; render(); }
        return true;
      }
      case 'chat-clear': {
        closeModal(); if (gen) { toast('Hentikan jawaban dulu'); return true; }
        if (await askConfirm('Bersihkan percakapan ini?', 'Semua pesan di percakapan ini dihapus. Percakapan lain tidak terpengaruh.', 'Bersihkan', 'Batal')) { Convos.clear(v); refreshChat(); }
        return true;
      }
      case 'chat-sugg': chatSend(ds.q); return true;
      case 'chat-stop': if (gen) gen.ctrl.abort(); return true;
      case 'chat-jump': stick = true; scrollBottom(true); return true;
      case 'chat-plus': {
        const t = v.topicId;
        modal(`<h3 class="sheet-top">Lampiran & opsi</h3>
          <div class="import-grid" style="grid-template-columns:repeat(3,1fr)"><button class="import-tile" data-act="chat-pick" data-kind="image"><span class="ic">${ICO('image', 26)}</span>Gambar</button><button class="import-tile" data-act="chat-pick" data-kind="camera"><span class="ic">${ICO('camera', 26)}</span>Kamera</button><button class="import-tile" data-act="chat-pick" data-kind="doc"><span class="ic">${ICO('fileText', 26)}</span>Dokumen</button></div>
          <div class="muted tiny" style="margin-top:6px">PDF, PowerPoint, Word, Excel, teks & gambar. Teks dokumen dibaca di perangkat lalu dikirim ke AI bersama pesanmu.</div>
          <label>Mode bantuan</label><div class="chips" style="display:flex;flex-wrap:wrap;gap:6px">${Object.entries(MODES).map(([k, x]) => `<button class="help-chip ${k === (v.mode || 'bebas') ? 'active' : ''}" data-act="chat-mode" data-mode="${k}">${ICO(x.ic, 15)} ${x.label}</button>`).join('')}</div>
          <label>Fokus topik</label><select data-act-change="chat-topic-sel"><option value="">— seluruh course —</option>${c.topics.map(x => `<option value="${x.id}" ${x.id === t ? 'selected' : ''}>${h(x.title)}</option>`).join('')}</select>
          <div class="row wrap" style="margin-top:14px"><button class="btn small secondary" data-act="go" data-to="aiAccess">${ICO('shield', 16)} Hak akses AI</button><button class="btn small secondary" data-act="go" data-to="aiSettings">${ICO('key', 16)} Pengaturan AI</button><button class="btn small ghost" data-act="chat-clear">${ICO('eraser', 16)} Bersihkan percakapan</button></div>`);
        return true;
      }
      case 'chat-pick': { closeModal(); const f = $('#chatFile'); if (!f) return true; f.accept = ds.kind === 'doc' ? '.pdf,.pptx,.docx,.xlsx,.txt,.md,.csv,.json,.html,.htm,.srt,.vtt,.py,.js,.java,.c,.cpp' : 'image/*'; if (ds.kind === 'camera') f.setAttribute('capture', 'environment'); else f.removeAttribute('capture'); f.click(); return true; }
      case 'att-rm': pendingAtt.splice(Number(ds.i), 1); renderAtt(); return true;
      case 'chat-mode': v.mode = ds.mode; Store.save(); closeModal(); render(); return true;
      case 'chat-topic': v.topicId = ds.topic || ''; Store.save(); render(); return true;
      case 'chat-copy': { const text = m.role === 'user' ? m.content : ChatKit.plain(m.content); try { await navigator.clipboard.writeText(text); toast('Disalin'); } catch (e) { toast('Tidak bisa menyalin di browser ini'); } return true; }
      case 'chat-regen': case 'chat-retry': {
        if (gen) return true;
        const i = v.messages.indexOf(m);
        if (i < v.messages.length - 1 && !(await askConfirm('Buat ulang jawaban ini?', 'Pesan setelah jawaban ini akan dihapus dari percakapan.', 'Buat ulang', 'Batal'))) return true;
        Convos.truncate(v, i + 1);
        if (a === 'chat-regen' && m.status !== 'error') { if (!m.versions) { m.versions = [{ content: m.content, at: m.at, actions: m.actions, ui: m.ui, status: m.status }]; m.vi = 0; } m.versions.push({ content: '', at: Store.now() }); m.vi = m.versions.length - 1; }
        stick = true; generate(c, v, m); return true;
      }
      case 'chat-ver': {
        if (gen || !m.versions) return true;
        m.versions[m.vi] = { content: m.content, at: m.at, actions: m.actions, ui: m.ui, status: m.status };
        m.vi = Math.max(0, Math.min(m.versions.length - 1, m.vi + Number(ds.d)));
        Object.assign(m, { content: m.versions[m.vi].content, at: m.versions[m.vi].at, actions: m.versions[m.vi].actions || [], ui: m.versions[m.vi].ui || {}, status: m.versions[m.vi].status || 'done' });
        Store.save(); updateMsg(m.id); return true;
      }
      case 'chat-edit': if (gen) return true; v.messages.forEach(x => delete x.editing); m.editing = true; updateMsg(m.id); setTimeout(() => { const t = document.getElementById('edit-' + m.id); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, 30); return true;
      case 'chat-edit-cancel': delete m.editing; updateMsg(m.id); return true;
      case 'chat-edit-save': {
        const t = document.getElementById('edit-' + m.id), text = t ? t.value.trim() : '';
        if (!text && !(m.attachments || []).length) { toast('Pesan kosong'); return true; }
        if (gen || !aiGuard()) return true;
        delete m.editing; m.content = text; m.at = Store.now();
        Convos.truncate(v, v.messages.indexOf(m) + 1); Store.save(); stick = true; generate(c, v, null); return true;
      }
      /* komponen interaktif */
      case 'cx-action': { const d = ChatKit.block(m.content, Number(ds.b)), it = d && (d.actions || d.buttons || [])[Number(ds.k)]; if (!it) return true; m.ui[ds.b] = { used: Number(ds.k) }; Store.save(); chatSend(it.prompt || it.label); return true; }
      case 'cxq-pick': { const st = (m.ui[ds.b] = m.ui[ds.b] || { answers: {}, results: {} }); st.answers = st.answers || {}; st.results = st.results || {}; if (st.results[ds.q]) return true; st.answers[ds.q] = Number(ds.j); gradeQuiz(m, Number(ds.b), Number(ds.q)); return true; }
      case 'cxq-check': { const st = (m.ui[ds.b] = m.ui[ds.b] || { answers: {}, results: {} }); st.answers = st.answers || {}; st.results = st.results || {}; const inp = document.querySelector(`[data-cxq-text][data-mid="${m.id}"][data-b="${ds.b}"][data-q="${ds.q}"]`); if (inp) st.answers[ds.q] = inp.value; gradeQuiz(m, Number(ds.b), Number(ds.q)); return true; }
      case 'cxq-review': {
        const d = ChatKit.block(m.content, Number(ds.b)), st = m.ui[ds.b] || {}, wrong = (d.questions || []).map((q, i) => ({ q, i, r: (st.results || {})[i], a: (st.answers || {})[i] })).filter(x => x.r && !x.r.ok);
        chatSend(wrong.length ? 'Bahas soal kuis yang salah kujawab, jelaskan letak kesalahanku:\n' + wrong.map(x => `- Soal: ${x.q.q || x.q.question} | Jawabanku: ${typeof x.a === 'number' ? (x.q.options || ['Benar', 'Salah'])[x.a] : JSON.stringify(x.a)} | Kunci: ${x.r.key}`).join('\n') : 'Semua jawabanku benar. Apa langkah belajar berikutnya yang kamu sarankan?');
        return true;
      }
      case 'cxq-more': { const d = ChatKit.block(m.content, Number(ds.b)); chatSend(`Buat kuis interaktif lagi tentang "${d.title || 'topik ini'}" dengan soal berbeda dan sedikit lebih menantang.`); return true; }
      case 'cx-copy': { const s = ChatKit.block(m.content, Number(ds.b)); try { await navigator.clipboard.writeText(s.code); el.textContent = 'Tersalin'; setTimeout(() => { el.textContent = 'Salin'; }, 1500); } catch (e) { toast('Tidak bisa menyalin'); } return true; }
      case 'cx-explain': { const s = ChatKit.block(m.content, Number(ds.b)); chatSend('Jelaskan kode ini baris per baris dan apa hasilnya:\n```' + s.lang + '\n' + s.code + '\n```'); return true; }
      case 'cx-fold': { const st = (m.ui[ds.b] = m.ui[ds.b] || {}); st.expanded = !st.expanded; updateMsg(m.id); return true; }
      case 'cx-run': {
        const s = ChatKit.block(m.content, Number(ds.b)), out = document.getElementById(`out-${m.id}-${ds.b}`); if (!s || !out) return true;
        out.hidden = false; out.innerHTML = '<span class="tiny muted">Menjalankan di sandbox…</span>';
        ChatKit.runCode(s.code, s.lang === 'html' ? 'html' : 'js', (logs, note, frame) => {
          const st = (m.ui[ds.b] = m.ui[ds.b] || {});
          const html = (frame ? '' : '') + (logs.length ? logs.map(l => `<div class="log ${l.t}">${h(l.m)}</div>`).join('') : frame ? '' : '<span class="tiny muted">(tidak ada output)</span>') + (note ? `<div class="tiny muted">${h(note)}</div>` : '') + '<div class="tiny muted">Dijalankan di sandbox terisolasi (tanpa akses data/internet).</div>';
          st.output = html; out.innerHTML = html;
          if (frame) { out.prepend(frame); }
        });
        return true;
      }
      case 'cx-step-next': case 'cx-step-all': { const d = ChatKit.block(m.content, Number(ds.b)), st = (m.ui[ds.b] = m.ui[ds.b] || { shown: 1 }); st.shown = a === 'cx-step-all' ? d.steps.length : (st.shown || 1) + 1; Store.save(); updateMsg(m.id); return true; }
      case 'cx-related': { const d = ChatKit.block(m.content, Number(ds.b)), r = (d.related || d.related_topics || [])[Number(ds.k)]; if (r) chatSend(`Jelaskan tentang "${r}" dan hubungannya dengan "${d.title}".`); return true; }
      case 'cx-card-topic': { const d = ChatKit.block(m.content, Number(ds.b)); if (c.topics.some(t => t.title.toLowerCase() === String(d.title).toLowerCase())) { toast('Topik sudah ada di course'); return true; } Store.addTopic(c, String(d.title).slice(0, 100)); toast('Topik "' + d.title + '" ditambahkan ke ' + c.title); return true; }
      case 'cx-card-quiz': { const d = ChatKit.block(m.content, Number(ds.b)); chatSend(`Buat kuis interaktif tentang "${d.title}".`); return true; }
    }
    return false;
  }
  function refreshDrawer(focus) { const el = $('#chatDrawer'); if (!el) return; const { c, v } = chatCtx(); el.innerHTML = drawerHTML(c, v); bindDrawer(); if (focus) { const n = $('#drSearch'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }
  function bindDrawer() { const ds = $('#drSearch'); if (ds) ds.oninput = () => { drawerQuery = ds.value; refreshDrawer(true); }; }
  ChatKit.onMathReady = () => refreshChat();

  /** Mulai percakapan dari layar lain (mis. "Minta Nala"). */
  function askEdu(c, text) { const v = Convos.current(c); go('tutor', { course: c.id, convo: v.id }); setTimeout(() => chatSend(text), 50); }

  /* ================= Quiz ================= */
  let quiz = null, timerInt = null;
  const QTYPES = { single: 'Pilihan tunggal', multiple: 'Pilihan ganda kompleks', fill: 'Isian singkat', short: 'Jawaban singkat (rubrik)', ordering: 'Urutkan', matching: 'Menjodohkan' };

  function quizSetupModal(c, t) {
    const diff = Engine.difficultyFor(t);
    modal(`<h3 class="h-ic">${ICO('quiz', 20)} Kuis: ${h(t.title)}</h3><form data-form="quiz-setup" data-course="${c.id}" data-topic="${t.id}">
      <label>Mode</label><select name="mode"><option value="mandiri">Evaluasi mandiri — tanpa bantuan, memengaruhi mastery</option><option value="latihan">Latihan interaktif — boleh minta hint, tidak memengaruhi mastery</option></select>
      <div class="grid2"><div><label>Kesulitan (saran: ${diff})</label><select name="difficulty">${['mudah', 'sedang', 'sulit'].map(x => `<option ${x === diff ? 'selected' : ''}>${x}</option>`).join('')}</select></div><div><label>Jumlah soal</label><input type="number" name="n" min="3" max="15" value="5"></div></div>
      <label>Jenis soal</label><div class="row wrap">${Object.entries(QTYPES).map(([k, l]) => `<label class="chip check"><input type="checkbox" name="types" value="${k}" ${['single', 'multiple', 'fill', 'short', 'ordering'].includes(k) ? 'checked' : ''}> ${l}</label>`).join('')}</div>
      <p class="muted tiny" style="margin-top:8px">Drag & drop, diagram, coding, voice: TBD.</p>
      <div class="row" style="margin-top:14px"><button class="btn grow">Buat soal dengan AI</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>`);
  }

  async function generateQuiz(c, t, opts) {
    if (!aiGuard()) return;
    quiz = { courseId: c.id, topicId: t.id, mode: opts.mode, difficulty: opts.difficulty, loading: true, questions: [], answers: [], hints: {}, step: 0, startedAt: Date.now() };
    go('quiz');
    try {
      const schema = `{"questions":[{"type":"single|multiple|fill|short|ordering|matching","prompt":"teks soal","skill":"kompetensi yang diukur",
 "options":["..."] (single/multiple), "answer": indeks angka (single) | [indeks] (multiple) | "jawaban" (fill) | "jawaban model" (short),
 "accept":["variasi jawaban yang juga benar"] (fill), "rubric":"kriteria penilaian 0-1" (short),
 "items":["langkah dalam URUTAN BENAR"] (ordering), "left":["..."],"right":["pasangan yang benar untuk left[i]"] (matching),
 "explanation":"penjelasan mengapa jawaban benar"}]}`;
      const res = await AI.json({
        system: `Kamu adalah Assessment Engine Kunang. Buat soal evaluasi yang mengukur kompetensi, bukan hafalan semata. Gunakan materi course sebagai sumber utama; jangan mengarang fakta.\n\n${courseContext(c, t.id)}`,
        messages: [{ role: 'user', content: `Buat ${opts.n} soal untuk topik "${t.title}" dengan tingkat kesulitan ${opts.difficulty}. Gunakan hanya jenis: ${opts.types.join(', ')} (pilih jenis yang paling cocok per kompetensi). Bahasa Indonesia. Skema JSON:\n${schema}` }],
      });
      const qs = (res.questions || []).filter(q => q && q.prompt && QTYPES[q.type]).map(q => {
        if (q.type === 'single') q.answer = Number(q.answer);
        if (q.type === 'multiple') q.answer = [].concat(q.answer || []).map(Number);
        return q;
      }).filter(q => !(q.type === 'ordering' && !(q.items || []).length) && !(q.type === 'matching' && !(q.left || []).length));
      if (!qs.length) throw new AI.AIError('AI tidak menghasilkan soal yang valid. Coba lagi.');
      quiz.questions = qs;
      quiz.answers = qs.map(q => q.type === 'ordering' ? shuffle(q.items) : q.type === 'matching' ? q.left.map(() => '') : q.type === 'multiple' ? [] : '');
      quiz.rightShuffled = qs.map(q => q.type === 'matching' ? shuffle(q.right) : null);
      quiz.loading = false; quiz.startedAt = Date.now();
    } catch (e) { quiz.loading = false; quiz.error = e; }
    if (route.name === 'quiz') render();
  }

  const fmtClock = ms => { const s = Math.floor(ms / 1000); return String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function startTimer() {
    clearInterval(timerInt);
    timerInt = setInterval(() => { const el = $('#timer'); if (!el || !quiz || quiz.result) { clearInterval(timerInt); return; } el.textContent = fmtClock(Date.now() - quiz.startedAt); }, 1000);
  }

  VIEWS.quiz = () => {
    if (!quiz) return VIEWS.learn({});
    const c = Store.course(quiz.courseId), t = Store.topic(c, quiz.topicId);
    const title = quiz.mode === 'mandiri' ? 'Evaluasi Mandiri' : 'Latihan Interaktif';
    if (quiz.loading) return { title, html: `<div class="card empty" style="margin-top:30px"><div class="float" style="display:inline-block">${Art.mascot(110, 'think')}</div><p>Nala sedang menyusun soal untuk <b>${h(t.title)}</b><span class="dots"></span></p></div>` };
    if (quiz.error) return { title, html: aiErr(quiz.error) + `<button class="btn block" style="margin-top:10px" data-act="quiz-setup" data-course="${c.id}" data-topic="${t.id}">Coba lagi</button>` };
    if (quiz.result && quiz.view !== 'review') return celebrateView(c, t);
    if (quiz.result || quiz.grading || quiz.gradeError) return reviewView(c, t);
    const i = quiz.step, n = quiz.questions.length, q = quiz.questions[i];
    const prac = quiz.mode === 'latihan', chk = quiz.checked && quiz.checked[i];
    const answered = isAnswered(q, quiz.answers[i]), canCheck = prac && OBJECTIVE.includes(q.type);
    const doneCount = quiz.questions.filter((qq, j) => prac ? (quiz.checked && quiz.checked[j]) || (!OBJECTIVE.includes(qq.type) && j < i) : j < i).length;
    const hintTxt = { single: 'Pilih satu jawaban yang paling tepat.', multiple: 'Pilih semua jawaban yang benar.', fill: 'Ketik jawaban singkatmu.', short: 'Jelaskan dengan kalimatmu sendiri.', ordering: 'Susun ke urutan yang benar.', matching: 'Pasangkan setiap pernyataan.' }[q.type];
    const sheet = chk ? quizSheet(q, i, chk, n) : '';
    return {
      title,
      html: `<div class="qz-top"><div class="qz-bar"><i style="width:${Math.round(Math.max(doneCount, 0.06) / n * 100)}%"></i></div>
          ${prac ? `<span class="qz-combo ${quiz.combo >= 2 ? 'hot' : ''}" title="Combo">${ICO('flame', 16)}<b>${quiz.combo || 0}</b></span>` : ''}
          <span class="timer">${ICON.clock}<span id="timer">${fmtClock(Date.now() - quiz.startedAt)}</span></span></div>
        <div class="qz-meta"><span class="step-pill">Soal ${i + 1} / ${n}</span><span class="tiny muted">${prac ? ICO('bulb', 13) + ' Latihan · tidak mengubah mastery' : ICO('lock', 13) + ' Evaluasi mandiri · tanpa bantuan'}</span></div>
        <div class="qz-nala"><div class="qz-nala-art">${Art.mascot(58, chk ? (chk.score >= 0.99 ? 'cheer' : 'sad') : 'think')}</div><div class="speech qz-speech">${chk ? (chk.score >= 0.99 ? 'Mantap, benar!' : 'Hampir! Coba perhatikan pembahasannya.') : hintTxt}</div></div>
        <div class="qz-q ${chk ? (chk.score >= 0.99 ? 'is-ok' : 'is-bad') : ''}" id="qzQ">${renderQuestion(q, i, chk ? { items: Object.assign([], { [i]: { score: chk.score, feedback: '' } }) } : null, !!chk)}</div>
        ${prac && !chk ? `<div class="card help-row" style="margin-top:12px" data-act="quiz-hint" data-qi="${i}">${Icons.tile('bulb', 'gold', 22)}<div class="grow"><b>Butuh bantuan?</b><div class="muted small">Minta Hint ${Math.min((quiz.hints[i] || []).length + 1, 4)} dari AI Tutor</div></div>${ICO('chevR', 18, 'muted')}</div>
          ${(quiz.hints[i] || []).map((x, k) => `<div class="feedback small"><b>Hint ${k + 1}:</b> ${md(x)}</div>`).join('')}` : ''}
        <div class="qz-spacer"></div>
        ${sheet || `<div class="qz-foot">${i > 0 && !prac ? `<button class="btn secondary" data-act="quiz-step" data-d="-1" aria-label="Soal sebelumnya">${ICO('chevL', 18)}</button>` : ''}
          ${canCheck ? `<button class="btn grow qz-check" data-act="quiz-check" ${answered ? '' : 'disabled'}>Periksa</button>`
            : i < n - 1 ? `<button class="btn grow" data-act="quiz-step" data-d="1">${prac && !answered ? 'Lewati' : 'Lanjut'} ${ICON.arrow}</button>` : `<button class="btn grow" data-act="quiz-submit">Kumpulkan Jawaban</button>`}</div>`}`,
      after() { startTimer(); quizMath(); },
    };
  };
  const OBJECTIVE = ['single', 'multiple', 'fill', 'ordering', 'matching'];
  /** Markdown + rumus untuk soal; KaTeX dimuat saat pertama dibutuhkan lalu tampilan dirender ulang. */
  const qmd = x => ChatKit.blocks(String(x == null ? '' : x));
  function quizMath() { if (!window.katex && quiz && JSON.stringify(quiz.questions || []).includes('$')) ChatKit.loadKatex().then(() => { if (route.name === 'quiz') { pendingAnim = null; render(); } }).catch(() => {}); }
  function quizCheckState() { const b = document.querySelector('.qz-check'); if (b && quiz) b.disabled = !isAnswered(quiz.questions[quiz.step], quiz.answers[quiz.step]); }
  function isAnswered(q, a) { if (q.type === 'ordering') return true; if (Array.isArray(a)) return q.type === 'matching' ? a.every(x => x !== '') : a.length > 0; return a !== '' && a != null; }
  const PRAISE = ['Mantap!', 'Keren!', 'Tepat sekali!', 'Luar biasa!', 'Cerdas!', 'Hebat!'], NUDGE = ['Hampir!', 'Belum tepat', 'Tidak apa-apa, ayo coba lagi', 'Pelan-pelan ya'];
  function quizSheet(q, i, chk, n) {
    const ok = chk.score >= 0.99, last = i >= n - 1;
    const key = q.type === 'single' ? (q.options || [])[q.answer] : q.type === 'multiple' ? (q.answer || []).map(j => (q.options || [])[j]).join(', ') : q.type === 'fill' ? q.answer : q.type === 'ordering' ? (q.items || []).join(' → ') : q.type === 'matching' ? q.left.map((l, j) => l + ' = ' + q.right[j]).join('; ') : '';
    return `<div class="qz-sheet ${ok ? 'ok' : 'bad'}" role="status">
      <div class="qz-sheet-h">${ICO(ok ? 'checkCircle' : 'xCircle', 26)}<b>${ok ? PRAISE[(i * 7) % PRAISE.length] : NUDGE[(i * 3) % NUDGE.length]}</b>${ok && chk.combo >= 2 ? `<span class="qz-xp">${ICO('flame', 14)} Combo x${chk.combo}</span>` : ''}</div>
      ${!ok && key ? `<div class="qz-key"><span>Jawaban benar:</span> ${ChatKit.inline(String(key))}</div>` : ''}
      ${q.explanation ? `<div class="qz-exp">${qmd(q.explanation)}</div>` : ''}
      <button class="btn block qz-next ${ok ? '' : 'bad'}" data-act="${last ? 'quiz-submit' : 'quiz-next'}">${last ? 'Lihat hasil' : 'Lanjut'} ${ICON.arrow}</button>
    </div>`;
  }

  function celebrateView(c, t) {
    const r = quiz.result, great = r.score >= 85, ok = r.score >= 60;
    const head = great ? 'Hebat!' : ok ? 'Bagus!' : 'Terus Berlatih!';
    const sub = great ? 'Pemahamanmu sudah kuat.' : ok ? 'Sedikit lagi menuju penguasaan.' : 'Setiap kesalahan adalah petunjuk. Ayo perbaiki!';
    const dM = r.mastery ? (r.mastery.after - (r.mastery.before ?? 0)) : null;
    const colors = ['#ffc83d', '#d8ff6a', '#2ed3a0', '#7b5cff', '#ff8fb1'];
    const confetti = great || ok ? `<div class="confetti">${Array.from({ length: 26 }, (_, k) => `<i style="left:${(k * 37) % 100}%;background:${colors[k % 5]};animation-delay:${(k % 7) * 0.12}s"></i>`).join('')}</div>` : '';
    const first = (r.diagnosis && r.diagnosis.summary) || (quiz.questions.find(q => q.explanation) || {}).explanation || '';
    const ns = Engine.nextStep(c, t);
    return {
      title: 'Hasil', bare: false,
      after() { if (!quiz._burst) { quiz._burst = 1; FX.sfx(great ? 'win' : ok ? 'correct' : 'whoosh'); setTimeout(() => FX.burst(innerWidth / 2, 240, '+' + r.xp + ' XP'), 350); } },
      html: `<div class="celebrate">${confetti}
        <div class="row" style="justify-content:center;align-items:flex-end;gap:0"><div class="badge-wrap float">${Art.badge(140, great ? 4 : ok ? 2 : 0)}</div><div style="margin-left:-34px">${Art.mascot(80, ok ? 'cheer' : 'think')}</div></div>
        <h1>${head}</h1><p>${sub}</p><div class="qz-score">${r.score}%</div></div>
        <div class="qz-stats"><span>${ICO('checkCircle', 16)} <b>${r.items.filter(x => x.score >= 0.99).length}/${r.items.length}</b> benar</span>${quiz.bestCombo ? `<span>${ICO('flame', 16)} combo terbaik <b>${quiz.bestCombo}</b></span>` : ''}<span>${ICO('clock', 16)} <b>${fmtClock((quiz.endedAt || Date.now()) - quiz.startedAt).replace(/^00:/, '')}</b></span></div>
        ${first ? `<div class="card" style="margin-top:12px"><b>Penjelasan</b><div class="small muted" style="margin-top:4px">${md(first)}</div></div>` : ''}
        <div class="grid3" style="margin-top:10px">
          <div class="card reward"><div class="ic t-gold">${ICO('star', 28)}</div><b>+${r.xp} XP</b><span class="tiny muted">pengalaman</span></div>
          <div class="card reward"><div class="ic t-cyan">${ICO('shield', 28)}</div><b>${dM == null ? '—' : (dM >= 0 ? '+' : '') + dM + '%'}</b><span class="tiny muted">${r.mastery ? 'mastery' : 'latihan'}</span></div>
          <div class="card reward"><div class="ic t-violet">${ICO('trophy', 28)}</div><b>+${r.rp} RP</b><span class="tiny muted">rank point</span></div></div>
        <div class="card" style="margin-top:10px"><div class="row">${Icons.tile('compass', 'cyan', 22)}<div class="grow"><b>${h(ns.label)}</b><div class="muted small">${h(ns.reason)}</div>${r.diagnosis && r.diagnosis.recommendation ? `<div class="small" style="margin-top:4px">Nala: ${h(r.diagnosis.recommendation)}</div>` : ''}</div></div></div>
        <button class="btn block pill" style="margin-top:16px" data-act="quiz-review">Lihat Pembahasan ${ICON.arrow}</button>
        <div class="row" style="margin-top:8px"><button class="btn secondary grow" data-act="quiz-setup" data-course="${c.id}" data-topic="${t.id}">Ulangi</button><button class="btn ghost grow" data-act="go" data-to="learn" data-course="${c.id}">Ke Learning Path</button></div>
        ${ns.action === 'remedial' || ns.action === 'prasyarat' ? `<button class="btn ghost block" style="margin-top:8px" data-act="go" data-to="recovery">${ICO('pulse', 16)} Rencana pemulihan</button>` : ''}`,
    };
  }

  function reviewView(c, t) {
    const r = quiz.result;
    let tail = '';
    if (quiz.grading) tail = `<div class="card empty"><div class="float" style="display:inline-block">${Art.mascot(80)}</div><p>Menilai jawaban & mendiagnosis kesalahan<span class="dots"></span></p></div>`;
    if (quiz.gradeError) tail = aiErr(quiz.gradeError) + '<button class="btn block" style="margin-top:8px" data-act="quiz-submit">Nilai ulang</button>';
    return {
      title: 'Pembahasan',
      html: `<p class="muted small">${h(c.title)} · ${h(t.title)}</p>
        ${r ? `<div class="card hero row between"><div><b>Skor ${r.score}%</b><div class="small muted">${quiz.mode === 'mandiri' ? 'Evaluasi mandiri' : 'Latihan'} · ${h(quiz.difficulty)}</div></div>${r.score >= 85 ? Icons.tile('trophy', 'gold', 24) : r.score >= 60 ? Icons.tile('zap', 'cyan', 24) : Icons.tile('sprout', 'green', 24)}</div>` : ''}
        ${r && r.diagnosis ? `<div class="card"><b>Diagnosis</b><div class="small" style="margin-top:4px">${md(r.diagnosis.summary || '')}</div>${(r.diagnosis.errors || []).map(e => `<div class="small" style="margin-top:6px"><span class="chip bad">${h(e.type)}</span> Soal ${h(e.q)}: ${h(e.reason)}</div>`).join('')}</div>` : ''}
        ${quiz.questions.map((q, i) => renderQuestion(q, i, r)).join('<div style="height:10px"></div>')}
        ${tail}
        ${r ? `<button class="btn block" style="margin-top:14px" data-act="go" data-to="topic" data-course="${c.id}" data-topic="${t.id}">Kembali ke topik</button>` : ''}`,
    };
  }

  function renderQuestion(q, i, r, inline) {
    const a = quiz.answers[i], res = r && r.items[i], dis = r || quiz.grading ? 'disabled' : '';
    let body = '';
    if (q.type === 'single' || q.type === 'multiple') {
      body = (q.options || []).map((o, j) => {
        const checked = q.type === 'single' ? a !== '' && Number(a) === j : (a || []).includes(j);
        const isKey = q.type === 'single' ? q.answer === j : (q.answer || []).includes(j);
        return `<label class="opt ${r ? (isKey ? 'correct' : checked ? 'wrong' : '') : ''} ${checked ? 'picked' : ''}"><input type="${q.type === 'single' ? 'radio' : 'checkbox'}" name="q${i}" data-qi="${i}" data-opt="${j}" ${checked ? 'checked' : ''} ${dis}><em class="opt-key">${'ABCDEFGH'[j] || j + 1}</em><span>${ChatKit.inline(String(o))}</span></label>`;
      }).join('');
    } else if (q.type === 'fill') body = `<input style="margin-top:10px" data-qi="${i}" data-text value="${h(a)}" ${dis} placeholder="Jawaban">`;
    else if (q.type === 'short') body = `<textarea style="margin-top:10px" data-qi="${i}" data-text ${dis} placeholder="Tuliskan jawabanmu di sini…">${h(a)}</textarea>`;
    else if (q.type === 'ordering') body = (a || []).map((it, j) => `<div class="order-item"><b>${j + 1}.</b><span>${h(it)}</span>${dis ? '' : `<button type="button" class="btn small secondary" data-act="ord" data-qi="${i}" data-j="${j}" data-d="-1" aria-label="Naikkan">${ICO('chevU', 16)}</button><button type="button" class="btn small secondary" data-act="ord" data-qi="${i}" data-j="${j}" data-d="1" aria-label="Turunkan">${ICO('chevD', 16)}</button>`}</div>`).join('');
    else if (q.type === 'matching') body = q.left.map((l, j) => `<div class="order-item"><span>${h(l)}</span><select data-qi="${i}" data-match="${j}" ${dis} style="width:50%"><option value="">— pilih —</option>${quiz.rightShuffled[i].map(rv => `<option ${a[j] === rv ? 'selected' : ''}>${h(rv)}</option>`).join('')}</select></div>`).join('');
    let fb = '';
    if (res && !inline) {
      const ok = res.score >= 0.99, keyText = q.type === 'fill' || q.type === 'short' ? q.answer : q.type === 'ordering' ? q.items.join(' → ') : q.type === 'matching' ? q.left.map((l, j) => l + ' = ' + q.right[j]).join('; ') : '';
      fb = `<div class="feedback ${ok ? 'good' : 'bad'}"><b class="fb-h">${ok ? ICO('checkCircle', 16) + ' Benar' : res.score > 0 ? ICO('half', 16) + ' Sebagian benar (' + Math.round(res.score * 100) + '%)' : ICO('xCircle', 16) + ' Belum tepat'}</b>${res.feedback ? '<br>' + h(res.feedback) : ''}${!ok && keyText ? '<br><span class="muted">Kunci/contoh: ' + h(keyText) + '</span>' : ''}${q.explanation ? '<br><span class="muted">' + h(q.explanation) + '</span>' : ''}</div>`;
    }
    return `<div class="q-card"><div class="row between"><span class="tiny muted">${QTYPES[q.type]}</span>${q.skill ? `<span class="tiny muted">${h(q.skill)}</span>` : ''}</div><div style="margin-top:6px;font-weight:600">${qmd(q.prompt)}</div></div>${body}${fb}`;
  }

  async function submitQuiz() {
    const c = Store.course(quiz.courseId), t = Store.topic(c, quiz.topicId);
    const items = quiz.questions.map((q, i) => ({ score: Engine.gradeObjective(q, quiz.answers[i]), feedback: '' }));
    quiz.grading = true; quiz.gradeError = null; clearInterval(timerInt); render();
    let diagnosis = null;
    try {
      const payload = quiz.questions.map((q, i) => ({
        no: i + 1, type: q.type, prompt: q.prompt, skill: q.skill,
        kunci: q.type === 'single' ? (q.options || [])[q.answer] : q.type === 'multiple' ? (q.answer || []).map(j => q.options[j]) : q.type === 'ordering' ? q.items : q.type === 'matching' ? q.left.map((l, j) => l + ' = ' + q.right[j]) : q.answer,
        rubric: q.rubric || null,
        jawaban_pelajar: q.type === 'single' ? (q.options || [])[quiz.answers[i]] ?? '(kosong)' : q.type === 'multiple' ? (quiz.answers[i] || []).map(j => q.options[j]) : quiz.answers[i],
        skor_objektif: items[i].score,
      }));
      diagnosis = await AI.json({
        system: 'Kamu adalah penilai dan diagnostik pembelajaran Kunang. Nilai jawaban terbuka (type "short") dengan rubrik secara adil dan toleran terhadap variasi kata. Untuk soal objektif, skor sudah ditentukan kunci jawaban — jangan ubah. Diagnosis jenis kesalahan: "konsep", "perhitungan", "prosedur", "prasyarat", atau "teknis/ketelitian". Jangan mengarang; dasarkan pada jawaban pelajar.',
        messages: [{ role: 'user', content: `Topik: ${t.title}\nData:\n${JSON.stringify(payload)}\n\nBalas JSON: {"short":[{"no":n,"score":0..1,"feedback":"umpan balik singkat"}],"feedback":[{"no":n,"feedback":"umpan balik singkat untuk soal objektif yang salah"}],"summary":"ringkasan kondisi pemahaman (2 kalimat)","errors":[{"q":n,"type":"konsep|perhitungan|prosedur|prasyarat|teknis/ketelitian","reason":"alasan"}],"recommendation":"saran langkah belajar berikutnya beserta alasannya (1-2 kalimat)"}` }],
      });
      (diagnosis.short || []).forEach(s => { const i = Number(s.no) - 1; if (items[i] && quiz.questions[i].type === 'short') { items[i].score = Math.max(0, Math.min(1, Number(s.score) || 0)); items[i].feedback = s.feedback || ''; } });
      (diagnosis.feedback || []).forEach(s => { const i = Number(s.no) - 1; if (items[i] && !items[i].feedback) items[i].feedback = s.feedback || ''; });
    } catch (e) {
      if (items.some(x => x.score == null)) { quiz.grading = false; quiz.gradeError = e; render(); return; }
      diagnosis = null;
    }
    const score = Math.round(items.reduce((s, x) => s + (x.score || 0), 0) / items.length * 100);
    const a = { id: Store.uid(), courseId: c.id, topicId: t.id, at: Store.now(), mode: quiz.mode, difficulty: quiz.difficulty, score, questions: quiz.questions, answers: quiz.answers, items, diagnosis, durationMs: Date.now() - quiz.startedAt };
    D().assessments.push(a);
    let mastery = null, xp = 5, rp = 0;
    const wasMastered = Engine.topicStatus(t).key === 'kuasai';
    if (quiz.mode === 'mandiri') {
      mastery = Engine.applyAssessment(c, t, score, a.id);
      xp = 10 + Math.round(score / 10) * 2; rp = score >= 80 ? 20 : score >= 60 ? 5 : 0;
      if (!wasMastered && Engine.topicStatus(t).key === 'kuasai') rp += 50;
    }
    Store.save();
    Store.log('assessment', { courseId: c.id, topicId: t.id, topicTitle: t.title, score, mode: quiz.mode });
    Engine.award(xp, rp, 'Evaluasi ' + t.title);
    if (quiz.mode === 'mandiri') Engine.autoCompleteQuests({ type: 'assessment', topicId: t.id });
    quiz.grading = false; quiz.endedAt = Date.now(); quiz.view = 'celebrate'; quiz.result = { score, items, diagnosis, mastery, xp, rp };
    render(); window.scrollTo(0, 0);
    const got = Engine.checkAchievements(); got.forEach(g => Notify.push({ title: 'Achievement baru: ' + g.title, body: g.desc, kind: 'achievement', link: 'portfolio' }));
  }

  async function quizHint(i) {
    if (!aiGuard()) return;
    const q = quiz.questions[i], c = Store.course(quiz.courseId), lvl = Math.min((quiz.hints[i] || []).length + 1, 4);
    quiz.hints[i] = quiz.hints[i] || [];
    try {
      const ans = await AI.chat({
        system: TUTOR_RULES + '\n\n' + learnerProfile() + '\n\n' + MODES['hint' + lvl].ins + '\nJangan sebutkan kunci jawaban soal ini secara langsung.',
        messages: [{ role: 'user', content: `Soal (${QTYPES[q.type]}): ${q.prompt}${q.options ? '\nPilihan: ' + q.options.join(' | ') : ''}${q.items ? '\nItem: ' + q.items.join(' | ') : ''}\nJawaban sementara saya: ${JSON.stringify(quiz.answers[i])}\nCourse: ${c.title}` }],
        maxTokens: 4000,
      });
      quiz.hints[i].push(ans);
    } catch (e) { toast(e.message, 4000); }
    render();
  }

  /* ================= Quests & rank ================= */
  VIEWS.quests = () => {
    const g = D().game, lp = Engine.levelProgress(g.xp), rk = Engine.rank(g.rp), qs = Engine.quests();
    return {
      title: 'Quest & Rank',
      html: `<div class="card hero row"><div class="badge-wrap">${Art.badge(84, rankTier(rk.rank.name))}</div><div class="grow"><div class="muted small">Rank</div><h1>${rk.rank.name}</h1>${bar(rk.pct, 'gold')}<div class="tiny" style="margin-top:4px">${g.rp} RP${rk.next ? ' · ' + rk.next.name + ' di ' + rk.next.rp + ' RP' : ' · rank tertinggi!'}</div></div></div>
        <div class="card"><div class="row between"><b>Level ${lp.level}</b><span class="small muted">${g.xp} XP · ${lp.toNext} XP lagi</span></div><div style="margin-top:8px">${bar(lp.pct)}</div><div class="muted tiny" style="margin-top:6px">XP & rank = motivasi, bukan nilai. Mastery hanya berubah dari evaluasi mandiri.</div></div>
        <div style="margin-top:10px">${streakCard()}</div>
        <div class="card"><div class="row between"><div class="grow"><b class="h-ic">${ICO('bed', 16)} Mode istirahat / sakit</b><div class="muted small">Quest dijeda, streak dibekukan, tidak ada pengurangan XP/RP.</div></div><button class="btn small ${g.restMode ? '' : 'secondary'}" data-act="toggle-rest">${g.restMode ? 'Aktif' : 'Nonaktif'}</button></div></div>
        <h2>Quest hari ini</h2>${qs.length ? qs.map(questCard).join('') : `<div class="card empty small">${g.restMode ? 'Istirahatlah. Quest kembali saat kamu siap.' : 'Tidak ada quest: belum ada kebutuhan belajar yang terdeteksi.'}</div>`}
        <h2>Tangga rank</h2><div class="card">${Engine.RANKS.map((r, i) => `<div class="row between" style="padding:5px 0;${r.name === rk.rank.name ? 'font-weight:800;color:var(--gold)' : ''}"><span class="row" style="gap:8px">${Art.badge(28, i)} ${r.name}</span><span class="small">${r.rp} RP</span></div>`).join('')}</div>`,
    };
  };

  /* ================= Progress dashboard ================= */
  function overallMasteryAt(ts) {
    const topics = D().courses.flatMap(c => c.topics);
    if (!topics.length) return 0;
    return Math.round(topics.reduce((s, t) => { const hh = t.history.filter(x => new Date(x.at).getTime() <= ts); return s + (hh.length ? hh[hh.length - 1].after : 0); }, 0) / topics.length);
  }
  function lineChart(points, labels) {
    const W = 320, H = 140, pad = 10, n = points.length;
    const max = Math.max(100, ...points), min = 0;
    const xy = points.map((v, i) => [pad + (n === 1 ? 0 : i * (W - 2 * pad) / (n - 1)), H - pad - (v - min) / (max - min) * (H - 2 * pad)]);
    const line = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const area = line + ` L${xy[n - 1][0]} ${H} L${xy[0][0]} ${H} Z`;
    const step = Math.ceil(n / 8);
    return `<svg class="linechart" viewBox="0 0 ${W} ${H + 18}" preserveAspectRatio="none">
      <defs><linearGradient id="lcA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38e1ff" stop-opacity=".35"/><stop offset="1" stop-color="#7b5cff" stop-opacity="0"/></linearGradient>
      <linearGradient id="lcL"><stop offset="0" stop-color="#7b5cff"/><stop offset="1" stop-color="#38e1ff"/></linearGradient></defs>
      ${[25, 50, 75].map(v => `<line x1="0" x2="${W}" y1="${H - pad - v / 100 * (H - 2 * pad)}" y2="${H - pad - v / 100 * (H - 2 * pad)}" stroke="rgba(150,130,255,.15)"/>`).join('')}
      <path d="${area}" fill="url(#lcA)"/><path d="${line}" fill="none" stroke="url(#lcL)" stroke-width="3" stroke-linejoin="round"/>
      ${xy.map((p, i) => (i % step === 0 || i === n - 1) ? `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#38e1ff"/><text x="${p[0]}" y="${H + 14}" fill="currentColor" opacity=".6" font-size="9" text-anchor="middle">${labels[i]}</text>` : '').join('')}
    </svg>`;
  }

  VIEWS.progress = p => {
    const period = p.period || 'minggu', d = D();
    const now = Date.now(), DAY = 864e5;
    let pts = [], labels = [], start;
    if (period === 'tahun') {
      for (let i = 11; i >= 0; i--) { const dt = new Date(); dt.setMonth(dt.getMonth() - i + 1, 0); dt.setHours(23, 59, 59); pts.push(overallMasteryAt(Math.min(dt.getTime(), now))); labels.push(dt.toLocaleDateString('id-ID', { month: 'short' })); }
      start = now - 365 * DAY;
    } else {
      const n = period === 'bulan' ? 30 : 7;
      for (let i = n - 1; i >= 0; i--) { const dt = new Date(now - i * DAY); dt.setHours(23, 59, 59); pts.push(overallMasteryAt(Math.min(dt.getTime(), now))); labels.push(n === 7 ? ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][dt.getDay()] : String(dt.getDate())); }
      start = now - n * DAY;
    }
    const cur = overallMasteryAt(now), prev = overallMasteryAt(start), delta = cur - prev;
    const R = 54, C = 2 * Math.PI * R;
    const gs = Engine.gaps();
    const mand = d.assessments.filter(a => a.mode === 'mandiri'), inPeriod = mand.filter(a => new Date(a.at).getTime() >= start);
    const acts = d.activity.filter(a => a.type !== 'reward' && new Date(a.at).getTime() >= start).length;
    const barCls = ['', 'warm', 'gold', ''];
    const lastInsight = d.insights[d.insights.length - 1];
    return {
      title: 'Progress Belajar',
      html: `<div class="tabs">${[['minggu', 'Minggu'], ['bulan', 'Bulan'], ['tahun', 'Tahun']].map(([k, l]) => `<button class="tab ${k === period ? 'active' : ''}" data-act="period" data-p="${k}">${l}</button>`).join('')}</div>
        <div class="card glow"><div class="ring-wrap">
          <div class="ring"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="${R}" stroke="rgba(255,255,255,.1)" stroke-width="12" fill="none"/><circle cx="66" cy="66" r="${R}" stroke="url(#rg)" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - cur / 100)}" style="filter:drop-shadow(0 0 6px #3ee08f)"/><defs><linearGradient id="rg"><stop offset="0" stop-color="#3ee08f"/><stop offset="1" stop-color="#38e1ff"/></linearGradient></defs></svg>
            <div class="val"><b>${cur}%</b><span class="small muted">Mastery</span></div></div>
          <div><div class="delta ${delta < 0 ? 'neg' : ''}">${delta >= 0 ? '+' : ''}${delta}%</div><div class="small muted">dari ${period === 'minggu' ? 'minggu' : period === 'bulan' ? 'bulan' : 'tahun'} lalu ${delta >= 0 ? '↑' : '↓'}</div>
            <div class="tiny muted" style="margin-top:6px">${acts} aktivitas · ${inPeriod.length} evaluasi mandiri</div></div></div>
          ${lineChart(pts, labels)}
          <div class="muted tiny">Rata-rata mastery semua topik (topik belum diukur dihitung 0%). Dihitung dari riwayat evaluasi mandiri.</div></div>

        <div class="card"><b>Ringkasan</b>${d.courses.length ? d.courses.map((c, i) => { const m = Engine.courseMastery(c) || 0; return `<div class="legend-row"><span>${cIco(c, 16, 'mini')}${h(c.title)}</span>${bar(m, barCls[i % 4])}<b style="text-align:right">${m}%</b></div>`; }).join('') : '<p class="muted small">Belum ada course.</p>'}</div>

        <div class="grid3" style="margin-top:10px">
          <div class="card stat-tile"><div class="ic t-orange">${ICO('flame', 22)}</div><b>${Engine.streakInfo().count}</b><span>Streak</span></div>
          <div class="card stat-tile"><div class="ic t-cyan">${ICO('target', 22)}</div><b>${mand.length ? Math.round(mand.reduce((s, a) => s + a.score, 0) / mand.length) : '–'}${mand.length ? '%' : ''}</b><span>Rata² skor</span></div>
          <div class="card stat-tile"><div class="ic t-violet">${ICO('brain', 22)}</div><b>${d.courses.reduce((s, c) => s + c.topics.filter(t => Engine.topicStatus(t).key === 'kuasai').length, 0)}</b><span>Dikuasai</span></div></div>

        <div class="section-head"><h2>Learning Gap</h2>${gs.length ? '<button class="link" data-act="go" data-to="recovery">Pemulihan ' + ICO('chevR', 14) + '</button>' : ''}</div>
        ${gs.length ? gs.slice(0, 6).map(g => `<div class="card clickable" data-act="go" data-to="topic" data-course="${g.course.id}" data-topic="${g.topic.id}"><div class="row between"><b>${h(g.topic.title)}</b><span class="chip ${g.status.cls}">${g.topic.mastery ?? 0}% / ${Engine.MASTERY.TARGET}%</span></div><div class="muted small">${h(g.course.title)}${g.prereqWeak.length ? ' · prasyarat belum kuat: ' + g.prereqWeak.map(x => h(x.title)).join(', ') : ''}${g.recentErrors.length ? ' · kesalahan dominan: ' + h(modeOf(g.recentErrors)) : ''}</div></div>`).join('') : '<div class="card empty small">Tidak ada learning gap terdeteksi.</div>'}

        <h2>AI Insights</h2><div class="card"><div class="row"><div class="float">${Art.mascot(50)}</div><div class="grow"><p class="small muted" style="margin:0">Nala menganalisis datamu dan memisahkan fakta dari interpretasi.</p></div></div>
          <button class="btn small block" style="margin-top:10px" data-act="ai-insight">${ICO('sparkle', 16)} Buat insight</button>
          <div id="insightOut">${lastInsight ? `<div class="ai-out small" style="margin-top:10px">${md(lastInsight.text)}<div class="muted tiny">${fmtTime(lastInsight.at)}</div></div>` : ''}</div></div>`,
    };
  };
  function modeOf(arr) { const m = {}; arr.forEach(x => m[x] = (m[x] || 0) + 1); return Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; }

  function analyticsSnapshot() {
    const d = D();
    return JSON.stringify({
      profil: { target: d.profile.goal, waktu_per_hari: d.profile.studyTime },
      streak: Engine.streakInfo().count,
      course: d.courses.map(c => ({ judul: c.title, jadwal: c.schedule, topik: c.topics.map(t => ({ judul: t.title, status: Engine.topicStatus(t).label, mastery: t.mastery, bukti: t.evidence })) })),
      evaluasi_terakhir: d.assessments.slice(-10).map(a => ({ topik: (Store.topic(Store.course(a.courseId), a.topicId) || {}).title, skor: a.score, mode: a.mode, tanggal: a.at.slice(0, 10), kesalahan: (a.diagnosis && a.diagnosis.errors || []).map(e => e.type) })),
      aktivitas_7_hari: Engine.activityByDay(7).map(x => x.n),
      aktivitas_30_hari_total: Engine.activityByDay(30).reduce((s, x) => s + x.n, 0),
    });
  }

  /* ================= Learning recovery ================= */
  VIEWS.recovery = () => {
    const gs = Engine.gaps();
    const overdue = D().courses.filter(c => c.schedule && c.schedule.deadline && new Date(c.schedule.deadline) < new Date() && c.topics.some(t => Engine.topicStatus(t).key !== 'kuasai'));
    const unstudied = D().courses.flatMap(c => c.topics.filter(t => !t.studied && t.mastery == null).map(t => ({ c, t })));
    const plans = D().recovery.slice().reverse();
    return {
      title: 'Learning Recovery',
      html: `<div class="card hero row"><div class="float">${Art.mascot(64)}</div><div class="grow"><b>Kejar ketertinggalan, tanpa hukuman.</b><div class="small muted">Rencana disesuaikan dengan ${h(D().profile.studyTime)} menit/hari.</div></div></div>
        <div class="card"><b>Kebutuhan pemulihan</b>
          <div class="grid3" style="margin-top:8px"><div class="center"><b style="font-size:20px">${gs.length}</b><div class="tiny muted">learning gap</div></div><div class="center"><b style="font-size:20px">${unstudied.length}</b><div class="tiny muted">belum disentuh</div></div><div class="center"><b style="font-size:20px">${overdue.length}</b><div class="tiny muted">lewat tenggat</div></div></div>
          ${gs.slice(0, 5).map(g => `<div class="row between small" style="margin-top:8px"><span>${h(g.topic.title)} <span class="muted">(${h(g.course.title)})</span></span><button class="btn small secondary" data-act="remedial" data-course="${g.course.id}" data-topic="${g.topic.id}">Remedial</button></div>`).join('')}
          <button class="btn block" style="margin-top:12px" data-act="ai-catchup" ${gs.length || unstudied.length || overdue.length ? '' : 'disabled'}>${ICO('sparkle', 16)} Susun Catch-Up Plan</button><div id="catchOut"></div></div>
        <h2>Rencana pemulihan</h2>${plans.length ? plans.map(pl => `<div class="card"><div class="row between"><b>${h(pl.title)}</b><span class="muted tiny">${fmtDate(pl.at)}</span></div><p class="muted small">${h(pl.rationale || '')}</p>
          ${pl.steps.map((s, j) => `<label class="opt"><input type="checkbox" data-act="plan-step" data-plan="${pl.id}" data-j="${j}" ${s.done ? 'checked' : ''}><span><b>${h(s.day)}</b> · ${h(s.task)} <span class="muted tiny">(${h(s.minutes)} mnt${s.why ? ' — ' + h(s.why) : ''})</span></span></label>`).join('')}
          <div class="row" style="margin-top:8px"><span class="muted tiny grow">${pl.steps.filter(s => s.done).length}/${pl.steps.length} selesai · evaluasi pemulihan = kuis mandiri</span><button class="btn small ghost" data-act="del-plan" data-plan="${pl.id}">Hapus</button></div></div>`).join('') : '<div class="card empty small">Belum ada rencana.</div>'}`,
    };
  };

  /* ================= Profile ================= */
  VIEWS.profile = (rp) => {
    rp = rp || {};
    const ptabs = t => `<div class="tabs prof-tabs"><button class="tab ${t === 'profil' ? 'active' : ''}" data-act="prof-tab" data-tab="profil">${ICO('user', 15)} Profil</button><button class="tab ${t === 'progres' ? 'active' : ''}" data-act="prof-tab" data-tab="progres">${ICO('bars', 15)} Progres</button></div>`;
    if (rp.tab === 'progres') { const pv = VIEWS.progress(rp); return Object.assign({}, pv, { title: 'Profil', html: ptabs('progres') + pv.html }); }
    const p = D().profile, g = D().game, lp = Engine.levelProgress(g.xp), rk = Engine.rank(g.rp), s = Engine.streakInfo();
    const mand = D().assessments.filter(a => a.mode === 'mandiri');
    const studied = D().courses.reduce((n, c) => n + c.topics.filter(t => t.studied || t.mastery != null).length, 0);
    const got = new Set(D().achievements.map(a => a.id));
    const allAch = Engine.ACH.map(a => [a.id, a.ic, a.short || a.title]);
    const quotes = ['Terus belajar, karena ilmu adalah kunci masa depan!', 'Sedikit demi sedikit, lama-lama menjadi bukit.', 'Kesalahan hari ini adalah pelajaran untuk besok.', 'Yang penting bukan cepat, tapi konsisten.'];
    return {
      title: 'Profil',
      html: `${ptabs('profil')}
        ${(() => {
          const cv = AvaStyles.coverHTML(p.cover || 'langit');
          const TITLES = ['Pemula Penasaran', 'Penjelajah Ilmu', 'Pemburu Bintang', 'Cendekia Muda', 'Pelita Kelas', 'Sang Purnama'];
          const ttl = TITLES[Math.min(TITLES.length - 1, Math.floor((lp.level - 1) / 3))];
          const A = D().arena || { board: [] }, myGames = A.board.filter(r => r.me), wins = myGames.filter(r => r.place === 1).length;
          const framesOpen = AvaStyles.FRAMES.filter(f => f.id !== 'none' && AvaStyles.unlocked(f.id)).length, framesAll = AvaStyles.FRAMES.length - 1;
          const mastered = D().courses.reduce((n, c) => n + c.topics.filter(t => Engine.topicStatus(t).key === 'kuasai').length, 0);
          const avg = mand.length ? Math.round(mand.reduce((n, a) => n + a.score, 0) / mand.length) : null;
          return `<div class="pf-hero" style="${cv.style}">
            <div class="pf-cover">${cv.deco}<i class="pf-glow"></i></div>
            <button class="pf-edit" data-act="go" data-to="editProfile" aria-label="Ubah profil & avatar">${ICO('pencil', 17)}</button>
            <button class="pf-edit pf-share" data-act="share-card" data-kind="profil" aria-label="Bagikan pencapaian">${ICO('send', 17)}</button>
            <div class="pf-ava">${AvaStyles.framed(p, 'xl')}<span class="pf-lv">Lv.${lp.level}</span></div>
            <h1>${h(p.name)}</h1>
            <div class="pf-title">${ICO('sparkle', 13)} ${ttl}</div>
            <div class="pf-tags"><span>${Art.badge(20, rankTier(rk.rank.name))} ${h(rk.rank.name)}</span>${p.goal ? `<span>${ICO('target', 13)} ${h(p.goal)}</span>` : ''}</div>
            <div class="pf-xp"><div class="pf-xpbar"><i style="width:${lp.pct}%"></i></div><small>${Art.orb(14)} ${g.xp.toLocaleString('id-ID')} XP · ${lp.toNext.toLocaleString('id-ID')} lagi ke Lv.${lp.level + 1}</small></div>
          </div>
          <div class="pf-shelf">
            <div class="pf-card c-rank clickable" data-act="go" data-to="quests"><div class="pf-card-art">${Art.badge(62, rankTier(rk.rank.name))}</div><small>Rank</small><b>${h(rk.rank.name)}</b><div class="pf-mini"><i style="width:${rk.pct}%"></i></div></div>
            <div class="pf-card c-streak clickable" data-act="go" data-to="quests"><div class="pf-card-art">${Art.jar(62, s.state === 'none' ? 'dim' : s.state, s.count)}</div><small>Streak</small><b>${s.count} hari</b><span class="pf-sub">Rekor ${s.best}</span></div>
            <div class="pf-card c-arena clickable" data-act="go" data-to="arena"><div class="pf-card-art pf-ic">${ICO('swords', 34)}</div><small>Arena</small><b>${wins} juara</b><span class="pf-sub">${myGames.length} laga</span></div>
            <div class="pf-card c-pulau clickable" data-act="go" data-to="pulau"><div class="pf-card-art pf-ic">${ICO('home', 34)}</div><small>Pulau Rumah</small><b>${Koleksi.owned().length}/${Koleksi.total}</b><span class="pf-sub">Koleksi dari peti</span></div>
            <div class="pf-card c-koleksi clickable" data-act="go" data-to="editProfile"><div class="pf-card-art pf-ic">${ICO('gem', 34)}</div><small>Koleksi bingkai</small><b>${framesOpen}/${framesAll}</b><span class="pf-sub">Buka lewat prestasi</span></div>
          </div>
          <div class="section-head"><h2>Lemari Achievement</h2><button class="link" data-act="go" data-to="portfolio">Lihat semua ${ICO('chevR', 14)}</button></div>
          <div class="pf-cabinet"><div class="badges">${allAch.map(([id, ic, t]) => `<div class="badge-item ${got.has(id) ? '' : 'locked'}"><div class="b medal-wrap">${Art.medal(60, ic, ACH_TONE[id], !got.has(id))}${got.has(id) ? '' : `<span class="lock-mini">${ICO('lock', 12)}</span>`}</div>${h(t)}</div>`).join('')}</div><div class="pf-plank"></div></div>
          <h2>Statistik</h2>
          <div class="pf-bento">
            <div class="bt bt-big"><div class="bt-ring" style="--p:${Math.min(100, studied * 10)}">${ICO('book', 22)}</div><div><b>${studied}</b><small>Topik dipelajari</small></div></div>
            <div class="bt bt-teal"><b>${mastered}</b><small>Dikuasai</small>${ICO('crown', 20)}</div>
            <div class="bt bt-pink"><b>${avg == null ? '–' : avg + '%'}</b><small>Rata² skor</small>${ICO('target', 20)}</div>
            <div class="bt bt-violet"><b>${mand.length}</b><small>Evaluasi</small>${ICO('quiz', 20)}</div>
            <div class="bt bt-gold"><b>${g.xp >= 1000 ? (g.xp / 1000).toFixed(1) + 'K' : g.xp}</b><small>Total XP</small>${Art.orb(22)}</div>
          </div>
          <div class="pf-quote"><div class="grow">"${quotes[new Date().getDate() % quotes.length]}"</div><div class="float">${Art.mascot(60, 'happy')}</div></div>`;
        })()}
        <h2>Pengaturan</h2>
        <div class="card donate-bar clickable" data-act="go" data-to="donate">${Art.mascot(48, 'happy')}<div class="grow"><b>Dukung Kunang</b><div class="tiny">Traktir Nala kopi supaya aplikasi terus berkembang</div></div><span class="donate-heart">${ICO('heart', 22)}</span></div>
        ${[['aiSettings', 'key', 'Pengaturan AI & API Key', AI.ready() ? AI.PROVIDERS[AI.cfg().provider].label + ' · ' + AI.modelOf(AI.cfg()) : 'Belum aktif'],
          ['portfolio', 'medal', 'Portofolio & pencapaian', (D().achievements.length + D().portfolio.length) + ' item'],
          ['quests', 'swords', 'Quest, rank & mode istirahat', g.restMode ? 'Mode istirahat aktif' : 'Lihat quest'],
          ['editProfile', 'palette', 'Profil, preferensi & tema', 'Nama, avatar, gaya AI, tema'],
          ['recovery', 'pulse', 'Learning Recovery', 'Catch-Up Plan & remedial'],
          ['calendar', 'calendar', 'Kalender & alarm belajar', (D().alarms || []).length + ' alarm · ' + (D().events || []).length + ' jadwal'],
          ['notifications', 'bell', 'Notifikasi', Notify.unread() + ' belum dibaca'],
          ['aiAccess', 'shield', 'Hak akses AI', 'Kalender, alarm, notifikasi, course, jadwal']].map(([to, ic, t, sub], i) => `<div class="card menu-item clickable" data-act="go" data-to="${to}">${Icons.tile(ic, Icons.TONES[i % Icons.TONES.length], 20, 'mi')}<div class="grow"><b>${t}</b><div class="muted tiny">${h(sub)}</div></div>${ICO('chevR', 18, 'muted')}</div>`).join('')}
        <div class="card menu-item">${Icons.tile('users', 'pink', 20, 'mi')}<div class="grow"><b>Squad & Study Party</b><div class="muted tiny">Belajar bersama — mekanisme sosial masih TBD</div></div><span class="chip warn">TBD</span></div>
        <div id="installSlot"></div>`,
      after() { renderInstall(); },
    };
  };

  VIEWS.editProfile = () => {
    const p = D().profile;
    return {
      title: 'Profil & Preferensi',
      after() { bindAvatarPicker(); },
      html: `<form class="card" data-form="profile">
          <label>Nama tampilan</label><input name="name" required maxlength="40" value="${h(p.name)}">
          <label>Avatar</label>${avatarPicker(p.avatar, p.name, p)}
          <label>Bidang yang ingin dipelajari</label><input name="fields" value="${h(p.fields)}">
          <label>Target pembelajaran</label><input name="goal" value="${h(p.goal)}">
          <div class="grid2"><div><label>Menit per hari</label><input type="number" name="studyTime" min="5" max="600" value="${h(p.studyTime)}"></div>
            <div><label>Target harian</label><select name="dailyGoal">${[1, 2, 3, 5].map(n => `<option value="${n}" ${Number(p.dailyGoal || 2) === n ? 'selected' : ''}>${n} aktivitas</option>`).join('')}</select></div></div>
          <label>Penyajian materi</label><select name="presentation">${[['contoh', 'Banyak contoh'], ['ringkas', 'Ringkas'], ['visual', 'Analogi visual'], ['mendalam', 'Mendalam']].map(([v, l]) => `<option value="${v}" ${p.presentation === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <label>Interaksi dengan AI</label><select name="aiStyle">${[['socratic', 'Pancing aku berpikir (Socratic)'], ['direct', 'Langsung jelaskan'], ['coach', 'Gaya pelatih penyemangat']].map(([v, l]) => `<option value="${v}" ${p.aiStyle === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <label>Tema</label><select name="theme">${[['dark', 'Gelap (disarankan)'], ['light', 'Terang'], ['system', 'Ikuti sistem']].map(([v, l]) => `<option value="${v}" ${p.theme === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <button class="btn block" style="margin-top:16px">Simpan</button></form>
        <div class="card"><b>Data</b><p class="muted small">Data belajar tersimpan di perangkat ini. Sinkronisasi antarperangkat: TBD.</p>
          <div class="row wrap"><button class="btn small secondary" data-act="export">Ekspor JSON</button><label class="btn small secondary" style="margin:0">Impor JSON<input type="file" accept=".json,application/json" data-act-change="import" hidden></label><button class="btn small danger" data-act="reset">Hapus semua data</button></div></div>`,
    };
  };

  VIEWS.aiSettings = () => {
    const c = AI.cfg(), P = AI.PROVIDERS[c.provider] || AI.PROVIDERS.anthropic;
    const masked = c.apiKey ? c.apiKey.slice(0, 6) + '••••••••' + c.apiKey.slice(-4) : '';
    return {
      title: 'Pengaturan AI',
      html: `<div class="card hero row"><div class="float">${Art.mascot(70, AI.ready() ? 'happy' : '')}</div><div class="grow"><b>${AI.ready() ? 'AI aktif' : 'Nyalakan AI dengan API Key'}</b><div class="small muted">Key dikirim <b>langsung</b> dari HP-mu ke penyedia yang kamu pilih. Biaya mengikuti akun penyediamu.</div></div></div>
        <form class="card" data-form="ai" id="aiForm">
          <label>Penyedia AI</label><select name="provider" id="aiProvider">${Object.entries(AI.PROVIDERS).map(([k, v]) => `<option value="${k}" ${k === c.provider ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
          <label>API Key ${masked ? '<span class="chip good">tersimpan: ' + h(masked) + '</span>' : ''}</label>
          <input name="apiKey" type="password" autocomplete="off" spellcheck="false" placeholder="${masked ? 'Kosongkan untuk tetap memakai key tersimpan' : P.keyHint}">
          <div class="muted tiny" id="keyLink" style="margin-top:6px">Dapatkan key di: <a href="${P.keyUrl}" target="_blank" rel="noopener">${P.keyUrl}</a></div>
          <label>Model</label><input name="model" list="modelList" value="${h(c.model || P.defaultModel)}" placeholder="Ketik nama model dari penyedia">
          <datalist id="modelList">${P.models.map(m => `<option value="${m}">`).join('')}</datalist>
          <div id="baseWrap" ${c.provider === 'openrouter' ? '' : 'hidden'}><label>Base URL (kompatibel OpenAI)</label><input name="baseUrl" value="${h(c.baseUrl || 'https://openrouter.ai/api/v1')}"></div>
          <label class="check" style="margin-top:14px"><input type="checkbox" name="remember" ${c.remember ? 'checked' : ''}> Ingat key di perangkat ini</label>
          <div class="muted tiny">Tidak dicentang = key hilang saat aplikasi/tab ditutup.</div>
          <div class="row wrap" style="margin-top:16px"><button class="btn">Simpan</button><button type="button" class="btn secondary" data-act="ai-test">Uji koneksi</button>${c.apiKey ? '<button type="button" class="btn ghost" data-act="ai-clear">Hapus key</button>' : ''}</div>
          <div id="aiTestOut" style="margin-top:10px"></div></form>
        <div class="card menu-item clickable" data-act="go" data-to="aiAccess">${Icons.tile('shield', 'cyan', 20, 'mi')}<div class="grow"><b>Hak akses AI</b><div class="muted tiny">Atur apa yang boleh Nala lakukan: kalender, alarm, pengingat, notifikasi…</div></div>${ICO('chevR', 18, 'muted')}</div>
        <div class="notice" style="margin-top:10px">${ICO('lock', 15)} Prototipe menyimpan key di penyimpanan browser perangkatmu. Jangan pakai di perangkat bersama. Penyimpanan key produksi: TBD.</div>`,
      after() {
        $('#aiProvider').addEventListener('change', e => {
          const P2 = AI.PROVIDERS[e.target.value], f = $('#aiForm');
          f.model.value = P2.defaultModel; f.apiKey.placeholder = P2.keyHint;
          $('#modelList').innerHTML = P2.models.map(m => `<option value="${m}">`).join('');
          $('#keyLink').innerHTML = 'Dapatkan key di: <a href="' + P2.keyUrl + '" target="_blank" rel="noopener">' + P2.keyUrl + '</a>';
          $('#baseWrap').hidden = e.target.value !== 'openrouter';
        });
      },
    };
  };
  function readAIForm() {
    const f = $('#aiForm'), old = AI.cfg(), provider = f.provider.value;
    return { provider, apiKey: f.apiKey.value.trim() || (provider === old.provider ? old.apiKey : ''), model: f.model.value.trim(), baseUrl: f.baseUrl ? f.baseUrl.value.trim() : '', remember: f.remember.checked };
  }

  VIEWS.portfolio = () => {
    const ach = D().achievements, pf = D().portfolio.slice().reverse();
    return {
      title: 'Portofolio',
      html: `<div class="row between"><h1>Portofolio</h1><button class="btn small" data-act="new-portfolio">+ Pencapaian</button></div>
        <p class="muted small">Pencapaian non-akademik dicatat terpisah dan tidak memengaruhi mastery. Verifikasi bukti: TBD.</p>
        <h2>Akademik (otomatis)</h2>${ach.length ? ach.map(a => `<div class="card row">${Art.medal(56, Icons.has(a.ic) ? a.ic : 'medal', ACH_TONE[a.id])}<div class="grow"><b>${h(a.title)}</b><div class="muted small">${h(a.desc)} · ${fmtDate(a.at)}</div></div></div>`).join('') : '<div class="card empty small">Belum ada.</div>'}
        <h2>Non-akademik & karya</h2>${pf.length ? pf.map(x => `<div class="card"><div class="row between"><b>${h(x.title)}</b><span class="chip">${h(x.category)}</span></div><div class="muted small">${h(x.date || '')}${x.level ? ' · ' + h(x.level) : ''}</div><p class="small">${h(x.desc)}</p>${x.evidence ? `<a class="small" href="${h(x.evidence)}" target="_blank" rel="noopener">Bukti</a>` : ''}<div><button class="btn small ghost" data-act="del-portfolio" data-id="${x.id}" style="margin-top:6px">Hapus</button></div></div>`).join('') : '<div class="card empty small">Tambahkan kompetisi, olimpiade, ekstrakurikuler, proyek, atau karya.</div>'}`,
    };
  };

  /* ================= Kalender, alarm & pengingat ================= */
  const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  VIEWS.calendar = p => {
    Notify.ensure();
    const todayK = Notify.dayKey(Date.now()), sel = p.d || todayK;
    const ym = p.m || sel.slice(0, 7), y = Number(ym.slice(0, 4)), mo = Number(ym.slice(5, 7)) - 1;
    const first = new Date(y, mo, 1), start = (first.getDay() + 6) % 7;
    const studied = new Set(D().activity.filter(a => ['studied', 'assessment', 'chat', 'recovery'].includes(a.type)).map(a => Notify.dayKey(a.at)));
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(y, mo, 1 - start + i), k = Notify.dayKey(d), ev = Notify.eventsOn(k);
      const marks = (studied.has(k) ? '<i class="study"></i>' : '') + ev.slice(0, 2).map(e => `<i class="${e.by === 'ai' ? 'ai' : ''}"></i>`).join('');
      cells.push(`<button class="cal-cell ${d.getMonth() !== mo ? 'out' : ''} ${k === todayK ? 'today' : ''} ${k === sel ? 'sel' : ''}" data-act="cal-day" data-d="${k}"><span>${d.getDate()}</span><span class="marks">${marks}</span></button>`);
    }
    const agenda = Notify.eventsOn(sel);
    const selDate = new Date(sel + 'T12:00');
    const alarms = D().alarms;
    return {
      title: 'Kalender & Alarm',
      html: `<div class="card"><div class="cal-head"><button class="icon-btn" data-act="cal-nav" data-dir="-1" aria-label="Bulan sebelumnya">${ICO('chevL', 18)}</button><b>${MONTHS[mo]} ${y}</b><button class="icon-btn" data-act="cal-nav" data-dir="1" aria-label="Bulan berikutnya">${ICO('chevR', 18)}</button></div>
          <div class="cal-grid ${p.anim ? 'cal-anim-' + p.anim : ''}" id="calGrid">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(x => `<div class="cal-dow">${x}</div>`).join('')}${cells.join('')}</div>
          <div class="row wrap tiny muted" style="margin-top:8px;gap:4px 12px"><span><i style="display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--orange)"></i> belajar</span><span><i style="display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--gold)"></i> jadwal</span><span><i style="display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--cyan)"></i> dibuat Nala</span><span>· geser untuk ganti bulan</span></div></div>
        <div class="section-head"><h2>${selDate.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</h2><button class="link" data-act="cal-add" data-d="${sel}">+ Jadwal</button></div>
        ${agenda.length ? agenda.map(e => `<div class="card agenda-item"><div class="time">${e.time || '—'}</div><div class="grow"><b class="small">${h(e.title)}</b><div class="muted tiny">${{ event: 'Jadwal', alarm: 'Alarm berulang', schedule: 'Jadwal course', deadline: 'Tenggat', reminder: 'Pengingat' }[e.kind]}${e.duration ? ' · ' + e.duration + ' mnt' : ''}${e.by === 'ai' ? ' · <span class="by-ai">oleh Nala</span>' : ''}</div></div>
            ${e.kind === 'event' ? `<a class="btn small ghost" href="${h(Notify.googleCalUrl(e))}" target="_blank" rel="noopener" title="Tambah ke Google Calendar">G+</a><button class="btn small ghost" data-act="del-event" data-id="${e.id}" aria-label="Hapus">${ICO('x', 16)}</button>` : e.kind === 'reminder' ? `<button class="btn small ghost" data-act="del-reminder" data-id="${e.id}" aria-label="Hapus">${ICO('x', 16)}</button>` : ''}</div>`).join('')
          : `<div class="card empty small">Tidak ada jadwal. <a href="#" data-act="cal-add" data-d="${sel}">Tambah</a> atau minta Nala mengaturnya.</div>`}
        <div class="grid3" style="margin-top:10px"><button class="btn small" data-act="cal-add" data-d="${sel}">${ICO('calendar', 16)} Jadwal</button><button class="btn small secondary" data-act="alarm-add">${ICO('alarm', 16)} Alarm</button><button class="btn small secondary" data-act="rem-add">${ICO('bell', 16)} Ingatkan</button></div>
        <button class="btn ghost block" style="margin-top:8px" data-act="ask-edu" data-q="Tolong atur jadwal belajarku minggu ini berdasarkan topik yang paling perlu diperkuat, lalu pasang pengingatnya.">${ICO('sparkle', 16)} Minta Nala mengatur jadwal</button>

        <h2>Alarm belajar</h2>
        ${alarms.length ? alarms.map(a => `<div class="card row">${Icons.tile('alarm', 'orange', 22)}<div class="grow"><b style="font-size:20px">${a.time}</b> <span class="small">${h(a.label)}</span><div class="muted tiny">${a.days.length ? a.days.join(', ') : 'Setiap hari'}${a.by === 'ai' ? ' · <span class="by-ai">oleh Nala</span>' : ''}</div></div>
            <button class="toggle ${a.enabled ? 'on' : ''}" data-act="alarm-toggle" data-id="${a.id}" aria-label="Aktifkan alarm"></button><button class="btn small ghost" data-act="del-alarm" data-id="${a.id}" aria-label="Hapus">${ICO('x', 16)}</button></div>`).join('')
          : '<div class="card empty small">Belum ada alarm. Pasang alarm agar Nala mengingatkanmu belajar.</div>'}

        <div class="card" style="margin-top:12px"><div class="row" style="align-items:flex-start">${Icons.tile('phone', 'cyan', 22)}<div class="grow"><b>Alarm saat aplikasi ditutup</b>
          <p class="muted small" style="margin:4px 0 8px">Alarm & notifikasi Kunang berbunyi saat aplikasi terbuka atau berjalan di latar. Agar tetap berbunyi saat HP terkunci/aplikasi ditutup, masukkan jadwal ke kalender HP — kalender HP punya alarm sendiri.</p>
          <button class="btn small" data-act="export-ics">Ekspor ke kalender HP (.ics)</button></div></div></div>`,
      after() {
        const grid = $('#calGrid'); if (!grid) return;
        let x0 = null;
        grid.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
        grid.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) calNav(dx < 0 ? 1 : -1); });
      },
    };
  };
  function calNav(dir) {
    const p = route.p, sel = p.d || Notify.dayKey(Date.now()), ym = p.m || sel.slice(0, 7);
    const d = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)) - 1 + dir, 1);
    go('calendar', Object.assign({}, p, { m: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), anim: dir > 0 ? 'left' : 'right' }), { replace: true, dir: 'soft' });
  }
  function eventForm(date) {
    modal(`<h3 class="sheet-top h-ic">${ICO('calendar', 20)} Jadwal belajar</h3><form data-form="event">
      <label>Judul</label><input name="title" required maxlength="100" placeholder="cth. Latihan Persamaan Kuadrat">
      <div class="grid2"><div><label>Tanggal</label><input type="date" name="date" required value="${h(date || Notify.dayKey(Date.now()))}"></div><div><label>Jam</label><input type="time" name="time" required value="19:00"></div></div>
      <div class="grid2"><div><label>Durasi (menit)</label><input type="number" name="duration" min="5" max="480" value="30"></div><div><label>Ingatkan sebelum</label><select name="remindBefore"><option value="0">Saat mulai</option><option value="5">5 menit</option><option value="10" selected>10 menit</option><option value="30">30 menit</option><option value="60">1 jam</option></select></div></div>
      <label>Course (opsional)</label><select name="courseId"><option value="">—</option>${D().courses.map(c => `<option value="${c.id}">${h(c.title)}</option>`).join('')}</select>
      <label>Catatan</label><input name="note" maxlength="200">
      <div class="row" style="margin-top:14px"><button class="btn grow">Simpan</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>`);
  }
  function alarmForm() {
    modal(`<h3 class="sheet-top h-ic">${ICO('alarm', 20)} Alarm belajar</h3><form data-form="alarm">
      <label>Jam</label><input type="time" name="time" required value="19:00" style="font-size:28px;text-align:center">
      <label>Ulangi pada</label><div class="row wrap">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(dn => `<label class="chip check"><input type="checkbox" name="days" value="${dn}"> ${dn}</label>`).join('')}</div>
      <div class="muted tiny" style="margin-top:4px">Tidak dipilih = setiap hari.</div>
      <label>Label</label><input name="label" value="Waktunya belajar!" maxlength="60">
      <div class="row" style="margin-top:14px"><button class="btn grow">Pasang alarm</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>`);
  }
  function reminderForm() {
    const t = new Date(Date.now() + 36e5);
    modal(`<h3 class="sheet-top h-ic">${ICO('bell', 20)} Pengingat</h3><form data-form="reminder">
      <label>Pesan</label><input name="message" required maxlength="140" placeholder="cth. Kerjakan kuis Pecahan">
      <div class="grid2"><div><label>Tanggal</label><input type="date" name="date" required value="${Notify.dayKey(t)}"></div><div><label>Jam</label><input type="time" name="time" required value="${Notify.hm(t)}"></div></div>
      <div class="row" style="margin-top:14px"><button class="btn grow">Simpan</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>`);
  }
  function alarmRinging(a) {
    modal(`<div class="alarm-ring"><div class="float" style="display:inline-block">${Art.mascot(110, 'cheer')}</div><div class="clock">${a.time}</div><h3>${h(a.label || 'Waktunya belajar!')}</h3><p class="muted small">Sesi singkat 15–30 menit sudah cukup untuk menjaga streak.</p>
      <div class="row" style="margin-top:14px"><button class="btn grow" data-act="alarm-start">Mulai belajar</button><button class="btn secondary" data-act="alarm-snooze" data-label="${h(a.label || 'Alarm belajar')}">Tunda 10 mnt</button></div>
      <button class="link" style="margin-top:10px" data-act="alarm-stop">Matikan</button></div>`);
  }

  /* ================= Pusat notifikasi ================= */
  VIEWS.notifications = () => {
    Notify.ensure();
    const list = D().notifications, perm = Notify.permission(), todayK = Notify.dayKey(Date.now());
    const group = (title, items) => items.length ? `<h2>${title}</h2>` + items.map(n => `<div class="card notif-item swipe-del ${n.read ? '' : 'unread'} clickable" data-act="notif-open" data-id="${n.id}"><div class="notif-ic">${n.kind === 'ai' ? Art.mascot(30, 'talk') : kindTile(n.kind)}</div><div class="grow"><b class="small">${h(noEmoji(n.title))}</b><div class="small muted">${h(noEmoji(n.body))}</div><div class="tiny muted">${fmtTime(n.at)}</div></div></div>`).join('') : '';
    return {
      title: 'Notifikasi',
      html: `${perm !== 'granted' ? `<div class="card hero row"><div>${Art.mascot(60, 'wave')}</div><div class="grow"><b>Izinkan notifikasi</b><div class="small muted">${perm === 'denied' ? (Native.isNative ? 'Notifikasi diblokir. Buka Pengaturan HP → Aplikasi → Kunang → Notifikasi, lalu aktifkan. Aktifkan juga "Alarm & pengingat".' : 'Notifikasi diblokir. Buka pengaturan situs/aplikasi di Chrome untuk mengizinkannya.') : perm === 'unsupported' ? 'Browser ini tidak mendukung notifikasi sistem. Notifikasi tetap muncul di dalam aplikasi.' : 'Agar Nala bisa mengingatkanmu walau aplikasi di latar.'}</div>${perm === 'default' || (Native.isNative && perm === 'denied') ? '<button class="btn small" style="margin-top:8px" data-act="notif-perm">Izinkan</button>' : ''}${Native.problem ? `<div class="msg-err">${h(Native.problem)}</div>` : ''}</div></div>` : ''}
        <div class="row between" style="margin-top:10px"><span class="muted small">${list.length} notifikasi · geser kiri untuk menghapus</span><div class="row" style="gap:6px"><button class="btn small ghost" data-act="go" data-to="aiAccess">Atur</button>${list.length ? '<button class="btn small ghost" data-act="notif-clear">Hapus semua</button>' : ''}</div></div>
        ${list.length ? group('Hari ini', list.filter(n => Notify.dayKey(n.at) === todayK)) + group('Sebelumnya', list.filter(n => Notify.dayKey(n.at) !== todayK))
          : `<div class="card empty" style="margin-top:12px"><div class="float" style="display:inline-block">${Art.mascot(90, 'sleep')}</div><p>Belum ada notifikasi.</p></div>`}`,
      after() {
        setTimeout(() => { Notify.markAllRead(); updateBell(false); }, 1200);
        view.querySelectorAll('.swipe-del').forEach(el => {
          let x0 = null, dx = 0;
          el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; dx = 0; el.style.transition = 'none'; }, { passive: true });
          el.addEventListener('touchmove', e => { if (x0 == null) return; dx = Math.min(0, e.touches[0].clientX - x0); el.style.transform = `translateX(${dx}px)`; el.style.opacity = String(1 + dx / 300); }, { passive: true });
          el.addEventListener('touchend', () => {
            el.style.transition = '';
            if (dx < -110) { el.style.transform = 'translateX(-110%)'; el.style.opacity = '0'; el._swiped = true; setTimeout(() => { D().notifications = D().notifications.filter(n => n.id !== el.dataset.id); Store.save(); render(); }, 250); }
            else { el.style.transform = ''; el.style.opacity = ''; }
            x0 = null;
          });
        });
      },
    };
  };

  /* ================= Hak akses AI & pengaturan notifikasi ================= */
  /* ---------- Donasi ---------- */
  const DONATE_SITES = [['saweria', 'Saweria', 'heart', '#f5a524'], ['trakteer', 'Trakteer', 'gift', '#e8505b'], ['karyakarsa', 'KaryaKarsa', 'palette', '#7b5cff'], ['kofi', 'Ko-fi', 'zap', '#2ea8e0'], ['paypal', 'PayPal', 'globe', '#2f6fd0']];
  const safeHttps = u => { try { const x = new URL(String(u)); return x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; } };
  VIEWS.donate = () => {
    const cfg = (window.KUNANG_CONFIG && KUNANG_CONFIG.donate) || {};
    const sites = DONATE_SITES.filter(([k]) => safeHttps(cfg[k]));
    const qris = /^icons\/[\w.-]+\.(png|jpe?g|webp)$/i.test(cfg.qris || '') ? cfg.qris : '';
    return {
      title: 'Dukung Kunang',
      html: `<div class="donate-hero"><div class="donate-art">${Art.mascot(96, 'cheer')}<span class="dh-heart">${ICO('heart', 30)}</span></div>
          <h1>Terima kasih sudah belajar bareng Nala!</h1><p class="muted">${h(cfg.message || 'Dukunganmu membantu Kunang terus berkembang.')}</p></div>
        ${sites.length ? `<h2>Donasi lewat</h2><div class="donate-grid">${sites.map(([k, l, ic, col]) => `<button class="donate-site" style="--dc:${col}" data-act="donate-open" data-k="${k}">${ICO(ic, 22)}<b>${l}</b><small>Buka ${l}</small></button>`).join('')}</div>` : ''}
        ${qris ? `<h2>QRIS</h2><div class="card donate-qris"><img src="${qris}" alt="Kode QRIS donasi" loading="lazy"><div class="tiny muted">Pindai dengan aplikasi bank atau dompet digital apa pun.</div></div>` : ''}
        ${!sites.length && !qris ? `<div class="card empty"><div class="float" style="display:inline-block">${Art.mascot(80, 'think')}</div><p><b>Saluran donasi segera hadir.</b></p><p class="tiny muted">Untuk pengembang: isi tautan di <code>js/config.js</code> lalu build ulang aplikasi.</p></div>` : ''}
        <h2>Cara lain mendukung</h2>
        <div class="card menu-item clickable" data-act="donate-share">${Icons.tile('send', 'cyan', 20, 'mi')}<div class="grow"><b>Bagikan ke teman</b><div class="muted tiny">Ajak teman belajar dan adu di Arena</div></div>${ICO('chevR', 18, 'muted')}</div>
        <p class="tiny muted center" style="margin-top:14px">Donasi bersifat sukarela dan tidak membuka fitur tambahan. Pembayaran diproses oleh platform masing-masing.</p>`,
    };
  };

  VIEWS.aiAccess = () => {
    Notify.ensure();
    const P = EduTools.perms(), ns = D().settings.notif, acts = (D().aiActions || []).slice(0, 15);
    const toggles = [['system', 'Notifikasi sistem', 'Tampil di panel notifikasi HP saat aplikasi di latar'], ['streak', 'Pengingat streak', 'Malam hari bila belum belajar'], ['schedule', 'Pengingat jadwal course', 'Sore hari pada hari jadwal'], ['aiDaily', 'Pesan harian dari Nala', 'AI menulis 1 notifikasi personal per hari (memakai sedikit kuota API-mu)'], ['sound', 'Bunyi alarm', 'Nada & getar saat alarm berbunyi']];
    return {
      title: 'Hak Akses AI',
      html: `<div class="card hero row"><div>${Art.mascot(64, 'happy')}</div><div class="grow"><b>Apa yang boleh Nala lakukan?</b><div class="small muted">Atur per kategori. Menghapus selalu minta konfirmasi, dan setiap tindakan bisa dibatalkan.</div></div></div>
        <div class="card">${Object.entries(EduTools.PERMS).map(([k, v]) => `<div class="perm-row perm">${Icons.tile(v.ic, v.tone || 'violet', 20)}<div class="grow"><b class="small">${v.label}</b><div class="muted tiny">${v.desc}</div></div>
          <div class="seg">${['auto', 'ask', 'off'].map(m => `<button class="${P[k] === m ? 'on' : ''}" data-act="perm-set" data-k="${k}" data-m="${m}">${EduTools.MODE_LABEL[m]}</button>`).join('')}</div></div>`).join('')}</div>
        <h2>Notifikasi</h2>
        <div class="card">${toggles.map(([k, l, d]) => `<div class="perm-row"><div class="grow"><b class="small">${l}</b><div class="muted tiny">${d}</div></div><button class="toggle ${ns[k] ? 'on' : ''}" data-act="notif-toggle" data-k="${k}" aria-label="${l}"></button></div>`).join('')}
          <div class="row wrap" style="margin-top:10px"><span class="muted tiny grow">Izin sistem: <b>${{ granted: 'diizinkan', denied: 'diblokir', default: 'belum diminta', unsupported: 'tidak didukung' }[Notify.permission()]}</b></span>${Notify.permission() === 'default' ? '<button class="btn small" data-act="notif-perm">Izinkan</button>' : ''}<button class="btn small secondary" data-act="notif-test">Tes notifikasi</button></div></div>
        <h2>Riwayat tindakan Nala</h2>
        ${acts.length ? `<div class="card">${acts.map(a => `<div class="perm-row"><div class="grow"><div class="small ${a.undone ? 'muted' : ''}" style="${a.undone ? 'text-decoration:line-through' : ''}">${h(a.summary)}</div><div class="muted tiny">${fmtTime(a.at)}</div></div>${a.undo && !a.undone ? `<button class="btn small ghost" data-act="ai-undo" data-id="${a.id}">Batalkan</button>` : ''}</div>`).join('')}</div>` : '<div class="card empty small">Nala belum melakukan tindakan apa pun.</div>'}`,
    };
  };

  /* ================= Import materi ================= */
  function importSheet(c, topicId, pane) {
    pane = pane || 'file';
    const caps = AI.ready() ? AI.caps() : {};
    const tiles = [['file', 'clip', 'File'], ['youtube', 'video', 'YouTube'], ['web', 'globe', 'Website'], ['text', 'note', 'Catatan']];
    modal(`<h3 class="sheet-top">Tambah materi</h3>
      <div class="import-grid" style="grid-template-columns:repeat(4,1fr)">${tiles.map(([k, ic, l]) => `<button class="import-tile ${k === pane ? 'active' : ''}" data-act="imp-tab" data-pane="${k}" data-course="${c.id}" data-topic="${h(topicId || '')}"><span class="ic">${ICO(ic, 26)}</span>${l}</button>`).join('')}</div>
      <form data-form="import" data-course="${c.id}" data-pane="${pane}">
        <label>Topik</label><select name="topicId"><option value="">(seluruh course)</option>${c.topics.map(x => `<option value="${x.id}" ${topicId === x.id ? 'selected' : ''}>${h(x.title)}</option>`).join('')}</select>
        ${pane === 'file' ? `<label class="drop" id="drop" style="margin-top:12px;display:block"><input type="file" name="files" multiple hidden accept=".pdf,.pptx,.docx,.xlsx,.txt,.md,.csv,.json,.html,.htm,.srt,.vtt,.tex,image/*">
            ${Icons.tile('inbox', 'violet', 26)}<b>Ketuk untuk pilih file</b><div class="muted tiny">PDF · PowerPoint (.pptx) · Word (.docx) · Excel (.xlsx) · gambar/foto catatan · teks · subtitle (.srt)</div><div id="fileList" class="small" style="margin-top:6px"></div></label>
            <div class="muted tiny" style="margin-top:6px">${AI.ready() ? 'Gambar & PDF hasil scan dibaca oleh AI.' : 'Gambar & PDF hasil scan butuh AI aktif.'} File .ppt/.doc lama: simpan ulang sebagai .pptx/.docx/PDF.</div>`
        : pane === 'youtube' ? `<label>Link YouTube</label><input name="url" type="url" required placeholder="https://youtu.be/...">
            <label>Transkrip / catatan video (opsional)</label><textarea name="transcript" placeholder="Tempel transkrip (YouTube → ⋯ → Tampilkan transkrip) atau poin penting video"></textarea>
            ${AI.ready() ? `<label class="check" style="margin-top:10px"><input type="checkbox" name="useAI" ${caps.video ? 'checked' : ''}> ${caps.video ? 'Biar AI menonton & meringkas isi video (Gemini)' : caps.web ? 'Biar AI membaca judul & deskripsi video' : 'Ringkas dengan AI (butuh transkrip)'}</label>` : ''}`
        : pane === 'web' ? `<label>Link website / artikel</label><input name="url" type="url" required placeholder="https://...">
            <div class="muted tiny" style="margin-top:6px">Banyak situs memblokir pembacaan langsung dari browser. ${caps.web ? 'Bila terblokir, AI (Claude) akan membaca halamannya.' : 'Bila terblokir, salin-tempel isinya lewat tab Catatan.'} Google Drive/Docs: unduh sebagai PDF/DOCX lalu unggah sebagai file.</div>`
        : `<label>Judul</label><input name="title" maxlength="120" placeholder="Judul catatan"><label>Isi</label><textarea name="content" style="min-height:150px" required placeholder="Tempel ringkasan, catatan, atau teks materi"></textarea>`}
        ${AI.ready() && pane !== 'text' ? '<label class="check" style="margin-top:10px"><input type="checkbox" name="summarize" checked> Buat ringkasan & poin kunci dengan AI</label>' : ''}
        <div id="importStatus"></div>
        <div class="row" style="margin-top:14px"><button class="btn grow" id="importBtn">Impor</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>`);
    const drop = $('#drop');
    if (drop) {
      const inp = drop.querySelector('input'), list = $('#fileList');
      const show = () => { list.innerHTML = [...inp.files].map(f => '• ' + h(f.name) + ' <span class="muted">(' + Math.max(1, Math.round(f.size / 1024)) + ' KB)</span>').join('<br>'); };
      inp.addEventListener('change', show);
      ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
      ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
      drop.addEventListener('drop', e => { inp.files = e.dataTransfer.files; show(); });
    }
  }
  async function runImport(f) {
    const c = Store.course(f.dataset.course), pane = f.dataset.pane, fd = new FormData(f);
    const status = $('#importStatus'), btn = $('#importBtn');
    const say = msg => { if (status) status.innerHTML = `<div class="small" style="margin-top:10px">${h(msg)}</div><div class="progress-line"></div>`; };
    const topicId = (fd.get('topicId') || '').toString(), wantSum = !!fd.get('summarize') && AI.ready();
    const results = [], errors = [];
    btn.disabled = true;
    try {
      if (pane === 'file') {
        const files = fd.getAll('files').filter(x => x && x.size);
        if (!files.length) throw new Error('Pilih minimal satu file.');
        for (const file of files) {
          try { results.push(await Materials.fromFile(file, { onProgress: m => say(file.name + ': ' + m) })); }
          catch (e) { errors.push(file.name + ': ' + e.message); }
        }
      } else if (pane === 'youtube') {
        results.push(await Materials.fromYouTube(fd.get('url').toString().trim(), { transcript: fd.get('transcript'), useAI: !!fd.get('useAI'), onProgress: say }));
      } else if (pane === 'web') {
        const url = fd.get('url').toString().trim(); if (!/^https?:\/\//i.test(url)) throw new Error('URL harus diawali http:// atau https://');
        results.push(await Materials.fromWeb(url, { onProgress: say }));
      } else {
        const content = (fd.get('content') || '').toString().trim(); if (!content) throw new Error('Isi catatan kosong.');
        results.push({ type: 'text', title: (fd.get('title') || '').toString().trim() || 'Catatan', content });
      }
      for (const r of results) {
        const m = Store.addMaterial(c, Object.assign(r, { topicId }));
        if (wantSum && m.content && m.content.length > 400) {
          say('AI meringkas "' + m.title + '"…');
          try { m.summary = await Materials.summarize(m); Store.save(); } catch (e) { errors.push('Ringkasan "' + m.title + '" gagal: ' + e.message); }
        }
        Store.log('material', { courseId: c.id });
      }
      if (!results.length) throw new Error(errors.join('\n') || 'Tidak ada materi yang diimpor.');
      closeModal(); render();
      Notify.push({ title: 'Materi ditambahkan', body: results.map(r => r.title).join(', ') + (errors.length ? ' · ' + errors.length + ' masalah' : ''), kind: 'system', link: null });
      if (errors.length) toast(errors.join(' · '), 6000);
    } catch (e) {
      if (status) status.innerHTML = aiErr(e);
      btn.disabled = false;
    }
  }

  /** Pesan harian personal dari Nala (sekali per hari, bisa dimatikan). */
  async function aiDailyNudge() {
    Notify.ensure();
    const st = D().settings, today = Notify.dayKey(Date.now());
    if (!AI.ready() || !st.notif.aiDaily || st.flags.aiNudge === today || new Date().getHours() < 6 || !D().profile.name) return;
    st.flags.aiNudge = today; Store.save();
    try {
      const r = await AI.json({ system: 'Kamu Nala, maskot AI Tutor Kunang yang ramah. Tulis SATU notifikasi singkat berbahasa Indonesia yang personal berdasarkan data: bisa ajakan belajar, apresiasi progres, atau saran topik. Jujur, tanpa angka yang tidak ada di data, tanpa nada menekan. Bila pengguna dalam mode istirahat, beri semangat pulih saja.', messages: [{ role: 'user', content: JSON.stringify(EduTools.state()) + '\n\nJSON: {"title":"maks 40 karakter","body":"maks 120 karakter"}' }], maxTokens: 2000 });
      if (r && r.title) Notify.push({ title: r.title, body: r.body || '', kind: 'ai', link: 'tutor' });
    } catch (e) { /* diam: coba lagi besok */ }
  }
  /* ================= PWA install (Android) ================= */
  let deferredInstall = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; renderInstall(); });
  window.addEventListener('appinstalled', () => { deferredInstall = null; toast('Kunang terpasang di perangkatmu'); renderInstall(); });
  function renderInstall() {
    const slot = $('#installSlot'); if (!slot) return;
    const standalone = Native.isNative || matchMedia('(display-mode: standalone)').matches;
    if (standalone) { slot.innerHTML = ''; return; }
    slot.innerHTML = deferredInstall
      ? `<div class="card install-banner" style="margin-top:10px">${Icons.tile('phone', 'cyan', 22)}<div class="grow"><b>Pasang Kunang di HP</b><div class="muted tiny">Buka seperti aplikasi, tanpa Play Store.</div></div><button class="btn small" data-act="install">Pasang</button></div>`
      : route.name === 'profile' ? `<div class="card menu-item" style="margin-top:10px">${Icons.tile('phone', 'cyan', 20, 'mi')}<div class="grow"><b>Pasang di Android</b><div class="muted tiny">Buka di Chrome → menu ⋮ → "Instal aplikasi" / "Tambahkan ke layar utama".</div></div></div>` : '';
  }

  /* ================= Actions ================= */
  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act, ds = el.dataset;
    if (el.tagName === 'A' || el.tagName === 'BUTTON') e.preventDefault();
    if (/^(chat-|cx|att-rm)/.test(a) && route.name === 'tutor' || /^chat-(open|new)$/.test(a)) { if (await chatAction(a, el, ds)) return; }
    const c = ds.course && Store.course(ds.course), t = c && ds.topic && Store.topic(c, ds.topic);
    switch (a) {
      case 'go': closeModal(); go(ds.to, { course: ds.course, topic: ds.topic }); break;
      case 'close-modal': closeModal(); break;
      case 'modal-go-ai': closeModal(); go('aiSettings'); break;
      case 'install': if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; renderInstall(); } break;
      case 'learn-course': D().game.lastCourse = c.id; Store.save(); go('learn', { course: c.id }, { replace: true }); break;
      case 'tutor-course': D().game.lastCourse = c.id; Store.save(); go('tutor', { course: c.id }, { replace: true }); break;
      case 'course-tab': go('course', { course: c.id, tab: ds.tab }, { replace: true }); break;
      case 'new-course': modal(courseForm()); break;
      case 'edit-course': modal(courseForm(c)); break;
      case 'del-course':
        if (confirm('Hapus course "' + c.title + '" beserta topik, materi, percakapan AI, dan riwayat evaluasinya? Tindakan ini tidak bisa dibatalkan.')) { Store.deleteCourse(c.id); go('learn'); toast('Course dihapus'); }
        break;
      case 'new-topic': case 'edit-topic': {
        const tp = a === 'edit-topic' ? t : null;
        modal(`<h3>${tp ? 'Ubah topik' : 'Topik baru'}</h3><form data-form="topic" data-course="${c.id}" data-topic="${tp ? tp.id : ''}"><label>Judul topik / kompetensi</label><input name="title" required maxlength="100" value="${h(tp && tp.title)}">
          <label>Prasyarat (opsional)</label>${c.topics.filter(x => !tp || x.id !== tp.id).map(x => `<label class="opt"><input type="checkbox" name="prereq" value="${x.id}" ${tp && tp.prereq.includes(x.id) ? 'checked' : ''}><span>${h(x.title)}</span></label>`).join('') || '<p class="muted small">Belum ada topik lain.</p>'}
          ${tp ? '' : `<label class="chip check af-check" style="margin-top:10px"><input type="checkbox" name="autofill" ${AI.ready() ? 'checked' : 'disabled'}> ${ICO('sparkle', 15)} Tulis materi topik ini otomatis</label>`}
          <div class="row" style="margin-top:14px"><button class="btn grow">Simpan</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>`);
        break;
      }
      case 'del-topic':
        if (confirm('Hapus topik "' + t.title + '"? Riwayat mastery-nya ikut terhapus.')) {
          c.topics = c.topics.filter(x => x.id !== t.id); c.topics.forEach(x => x.prereq = x.prereq.filter(id => id !== t.id));
          c.materials.forEach(m => { if (m.topicId === t.id) m.topicId = ''; });
          if (D().game.lastTopic && D().game.lastTopic.topicId === t.id) D().game.lastTopic = null;
          Store.save(); go('course', { course: c.id }, { replace: true });
        }
        break;
      case 'mark-studied':
        t.studied = true; Store.save(); Store.log('studied', { courseId: c.id, topicId: t.id, topicTitle: t.title });
        Engine.award(5, 0, 'Mempelajari ' + t.title); Engine.autoCompleteQuests({ type: 'studied', topicId: t.id }); { const r0 = el.getBoundingClientRect(); FX.burst(r0.left + r0.width / 2, r0.top, '+5 XP'); } render();
        toast(Engine.streakInfo().state === 'on' ? '+5 XP · streak menyala! Lanjutkan dengan kuis.' : '+5 XP');
        break;
      case 'new-material': importSheet(c, ds.topic); break;
      case 'imp-tab': importSheet(c, ds.topic, ds.pane); break;
      case 'mat-summary': {
        if (!aiGuard()) break;
        const m = c.materials.find(x => x.id === ds.id); el.disabled = true; el.textContent = 'Meringkas…';
        try { m.summary = await Materials.summarize(m); Store.save(); render(); toast('Ringkasan dibuat'); } catch (err) { toast(err.message, 4500); el.disabled = false; el.innerHTML = ICO('sparkle', 16) + ' Ringkas'; }
        break;
      }
      case 'confirm-yes': { const r = modal._resolve; modal._resolve = null; closeModal(); r && r(true); break; }
      case 'confirm-no': closeModal(); break;
      case 'map-mode': D().settings.map2d = !D().settings.map2d; Store.save(); render(); break;
      case 'edu-tip': { tipIdx++; const box = el.closest('.edu-tip'); if (box) { const t = eduTips()[tipIdx % eduTips().length]; el.innerHTML = Art.mascot(64, t.pose); const sp = box.querySelector('.speech'); sp.textContent = t.text; sp.style.animation = 'none'; void sp.offsetWidth; sp.style.animation = ''; } break; }
      case 'tutor-suggest': chatSend(ds.q); break;
      case 'ask-edu': { const cc = Store.course(D().game.lastCourse) || D().courses[0]; if (!cc) { toast('Buat course dulu'); break; } if (!aiGuard()) break; askEdu(cc, ds.q); break; }
      case 'ai-undo': if (EduTools.undo(ds.id)) { toast('Tindakan Nala dibatalkan'); render(); } break;
      case 'cal-day': go('calendar', Object.assign({}, route.p, { d: ds.d, anim: null }), { replace: true, dir: 'soft' }); break;
      case 'cal-nav': calNav(Number(ds.dir)); break;
      case 'cal-add': eventForm(ds.d); break;
      case 'alarm-add': alarmForm(); break;
      case 'rem-add': reminderForm(); break;
      case 'del-event': if (await askConfirm('Hapus jadwal ini?', 'Jadwal akan dihapus dari kalender Kunang.', 'Hapus', 'Batal')) { Notify.removeEvent(ds.id); render(); } break;
      case 'del-reminder': Notify.removeReminder(ds.id); render(); break;
      case 'del-alarm': if (await askConfirm('Hapus alarm ini?', 'Alarm tidak akan berbunyi lagi.', 'Hapus', 'Batal')) { Notify.removeAlarm(ds.id); render(); } break;
      case 'alarm-toggle': { const al = D().alarms.find(x => x.id === ds.id); al.enabled = !al.enabled; Store.save(); Notify.syncSW(); el.classList.toggle('on', al.enabled); break; }
      case 'export-ics': {
        if (Native.isNative) { try { await Native.saveFile('eduos-jadwal.ics', Notify.ics(), 'text/calendar'); } catch (err) { toast('Gagal mengekspor: ' + err.message, 4000); } break; }
        const url = URL.createObjectURL(new Blob([Notify.ics()], { type: 'text/calendar' })), link = document.createElement('a');
        link.href = url; link.download = 'eduos-jadwal.ics'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
        toast('Buka file .ics untuk memasukkan jadwal & alarm ke kalender HP', 5000); break;
      }
      case 'alarm-start': Notify.stopRing(); closeModal(); go('learn'); break;
      case 'alarm-snooze': Notify.stopRing(); Notify.snooze(ds.label, 10); closeModal(); toast('Ditunda 10 menit'); break;
      case 'alarm-stop': Notify.stopRing(); closeModal(); break;
      case 'notif-open': { if (el._swiped) break; const n = D().notifications.find(x => x.id === ds.id); if (n) { n.read = true; Store.save(); if (n.link && VIEWS[n.link]) go(n.link); else modal(`<h3>${h(n.title)}</h3><p>${h(n.body)}</p><p class="muted tiny">${fmtTime(n.at)}</p><button class="btn block" data-act="close-modal">Tutup</button>`); } break; }
      case 'notif-clear': if (await askConfirm('Hapus semua notifikasi?', 'Riwayat notifikasi akan dikosongkan.', 'Hapus', 'Batal')) { D().notifications = []; Store.save(); render(); } break;
      case 'notif-perm': { const r = await Notify.requestPermission(); toast(r === 'granted' ? 'Notifikasi diizinkan' : r === 'denied' ? 'Notifikasi diblokir browser' : 'Notifikasi tidak didukung'); render(); break; }
      case 'guard-duel': {
        const cc = Store.course(ds.course), r = Number(ds.r); if (!cc) break;
        const B = Art.BIOMES[r % Art.BIOMES.length], G = Koleksi.guardOf(B.id);
        modal(`<div class="duel-intro"><div class="duel-guard">${Avatars.svg({ role: G.id }, 96)}</div>
          <div class="rb-kicker" style="color:var(--nyala)">Penjaga ${B.name}</div><h3>${h(G.name)} si ${h(G.label)}</h3>
          <p class="speech duel-line">${h(G.line)}</p>
          <ul class="duel-rules"><li>${ICO('book', 15)} 6 soal dari topik wilayah ini</li><li>${ICO('clock', 15)} 25 detik per soal</li><li>${ICO('trophy', 15)} Menang: skor lebih tinggi dan minimal 3 benar</li></ul>
          <button class="btn block" data-act="guard-go" data-course="${cc.id}" data-r="${r}">${ICO('swords', 18)} Mulai duel</button>
          <button class="btn ghost block" style="margin-top:8px" data-act="close-modal">Nanti</button></div>`);
        break;
      }
      case 'guard-go': {
        const cc = Store.course(ds.course), r = Number(ds.r); if (!cc) break;
        const B = Art.BIOMES[r % Art.BIOMES.length]; closeModal();
        Arena.duel(cc, r, Koleksi.guardOf(B.id), cc.topics.slice(r * PER_REGION, (r + 1) * PER_REGION).map(t => t.title));
        break;
      }
      case 'chest-claim': {
        const cc = Store.course(ds.course), r = Number(ds.r); if (!cc) break;
        cc.chests = cc.chests || {}; if (cc.chests[r]) break;
        cc.chests[r] = true; Store.save();
        const rect = el.getBoundingClientRect(); FX.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, '+25 XP');
        Engine.award(25, 5, 'Peti wilayah ' + (r + 1));
        const it = Koleksi.grant(cc.title + ' · wilayah ' + (r + 1));
        if (it) { cc.chestItems = cc.chestItems || {}; cc.chestItems[r] = it.id; Store.save(); }
        render();
        if (it) setTimeout(() => Koleksi.reveal(it, 25), 450); else toast('Peti terbuka: +25 XP, +5 RP. Semua koleksi sudah lengkap!');
        break;
      }
      case 'nb-gen': if (c && t) { if (!aiGuard()) break; delete nbErr[t.id]; generateNotebook(c, t); } break;
      case 'nb-tab': if (c && t) { nbTab = ds.tab; nbFlip = false; refreshNotebook(c, t); } break;
      case 'nb-card': if (c && t && t.notebook) { const n = t.notebook.kartu.length || 1; nbCard = (nbCard + Number(ds.d) + n) % n; nbFlip = false; refreshNotebook(c, t); } break;
      case 'nb-flip': if (c && t) { nbFlip = !nbFlip; const fc = el; fc.classList.toggle('flip', nbFlip); } break;
      case 'nb-speak': if (c && t) nbSpeak(c, t); break;
      case 'donate-open': {
        const cfg = (window.KUNANG_CONFIG && KUNANG_CONFIG.donate) || {}, url = safeHttps(cfg[ds.k]); if (!url) break;
        closeModal();
        if (Native.isNative) location.href = url; else window.open(url, '_blank', 'noopener');
        break;
      }
      case 'donate-share': {
        const text = 'Aku belajar pakai Kunang: AI Tutor, peta level, Arena, dan video belajar. Yuk coba!';
        if (navigator.share) navigator.share({ title: 'Kunang', text }).catch(() => {}); else navigator.clipboard.writeText(text).then(() => toast('Teks ajakan disalin')).catch(() => {});
        break;
      }
      case 'ava-photo-del': {
        const f = el.closest('form'); if (!f) break;
        f.querySelector('input[name=photo]').value = ''; const m = f.querySelector('[name=avatarMode][value=char]'); if (m) m.checked = true;
        el.hidden = true; f.querySelector('.ava-editor').dispatchEvent(new Event('change', { bubbles: true })); toast('Foto dihapus. Simpan untuk menerapkan.'); break;
      }
      case 'notif-test': if (Native.isNative) { try { await Native.test(); toast('Tutup aplikasi sekarang. Notifikasi uji muncul 5 detik lagi.', 5000); } catch (err) { toast(err.message, 5000); } break; }
        Notify.push({ title: 'Halo dari Nala!', body: 'Notifikasi berfungsi. Aku akan mengingatkanmu sesuai jadwal.', kind: 'ai' }); break;
      case 'perm-set': EduTools.perms()[ds.k] = ds.m; Store.save(); render(); break;
      case 'notif-toggle': { Notify.ensure(); const ns = D().settings.notif; ns[ds.k] = !ns[ds.k]; Store.save(); el.classList.toggle('on', ns[ds.k]); break; }
      case 'open-material': { const m = c.materials.find(x => x.id === ds.id); modal(`<h3 class="sheet-top">${h(m.title)}</h3>${m.summary ? `<div class="card small" style="margin-bottom:10px"><b>Ringkasan AI</b><div>${md(m.summary)}</div></div>` : ''}${m.type === 'ai' ? `<div class="mat-read">${ChatKit.blocks(m.content || '')}</div><div class="tiny muted" style="margin-top:6px">${ICO('sparkle', 13)} Ditulis oleh Nala (AI). Periksa kembali bila ada yang meragukan.</div>` : `<div class="small" style="white-space:pre-wrap;max-height:55vh;overflow:auto">${h(m.content || '')}</div>`}<button class="btn secondary block" style="margin-top:14px" data-act="close-modal">Tutup</button>`);
        if (m.type === 'ai' && !window.katex && (m.content || '').includes('$')) ChatKit.loadKatex().then(() => { const box = document.querySelector('.mat-read'); if (box) box.innerHTML = ChatKit.blocks(m.content); }).catch(() => {});
        break; }
      case 'del-material': if (confirm('Hapus materi ini?')) { c.materials = c.materials.filter(x => x.id !== ds.id); Store.save(); render(); } break;
      case 'ai-topics': {
        if (!aiGuard()) break;
        toast('Nala menyusun saran topik…', 8000);
        try {
          const res = await AI.json({ system: 'Kamu perancang kurikulum belajar mandiri. Susun topik/kompetensi berurutan dengan prasyarat.\n' + learnerProfile(), messages: [{ role: 'user', content: courseContext(c) + `\n\nSarankan 5-8 topik berikutnya yang belum ada. JSON: {"topics":[{"title":"...","prereq":["judul topik lain dalam daftar ini atau yang sudah ada"],"why":"alasan singkat"}]}` }] });
          const sug = (res.topics || []).filter(x => x.title);
          modal._sug = sug;
          modal(`<h3 class="h-ic">${ICO('sparkle', 20)} Saran topik dari Nala</h3><p class="muted small">Pilih yang ingin ditambahkan. Kamu tetap memegang kendali.</p><form data-form="ai-topics" data-course="${c.id}">${sug.map((x, i) => `<label class="opt"><input type="checkbox" name="pick" value="${i}" checked><span><b>${h(x.title)}</b><br><span class="muted tiny">${h(x.why || '')}${(x.prereq || []).length ? ' · prasyarat: ' + h(x.prereq.join(', ')) : ''}</span></span></label>`).join('')}
            <div class="row" style="margin-top:14px"><button class="btn grow">Tambahkan</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>`);
        } catch (err) { toast(err.message, 4500); }
        break;
      }
      case 'ai-explain': {
        if (!aiGuard()) break;
        const out = $('#explainOut'); out.innerHTML = `<div class="card typing" style="margin-top:10px">Nala menyiapkan penjelasan<span class="dots"></span></div>`;
        try {
          const ans = await AI.chat({ system: TUTOR_RULES + '\n\n' + learnerProfile() + '\n\n' + courseContext(c, t.id), messages: [{ role: 'user', content: `Jelaskan topik "${t.title}" untuk saya. Mastery saya saat ini: ${t.mastery == null ? 'belum diukur' : t.mastery + '%'}. Sesuaikan kedalaman dengan itu, beri 1 contoh, lalu akhiri dengan 1 pertanyaan cek pemahaman (tanpa jawabannya).` }] });
          { const cv = Convos.current(c); cv.messages.push({ id: Store.uid(), role: 'user', content: 'Jelaskan topik "' + t.title + '"', at: Store.now() }, { id: Store.uid(), role: 'assistant', content: ans, at: Store.now(), status: 'done', ui: {} }); Convos.autoTitle(cv); Convos.touch(cv); Store.save(); }
          Store.log('chat', { courseId: c.id, topicId: t.id, topicTitle: t.title });
          if (route.name === 'topic') $('#explainOut').innerHTML = `<div class="card ai-out" style="margin-top:10px"><div class="row" style="align-items:flex-start"><div>${Art.mascot(34)}</div><div class="grow">${md(ans)}</div></div><div class="muted tiny" style="margin-top:6px">Tersimpan di riwayat AI Tutor course ini.</div></div>`;
        } catch (err) { if (route.name === 'topic') $('#explainOut').innerHTML = aiErr(err); }
        break;
      }
      case 'quiz-setup': closeModal(); if (aiGuard()) quizSetupModal(c, t); break;
      case 'quiz-from-select': { const tt = Store.topic(c, $('#quizTopic').value); if (tt && aiGuard()) quizSetupModal(c, tt); break; }
      case 'remedial': if (aiGuard()) { Store.log('recovery', { courseId: c.id, topicId: t.id, topicTitle: t.title }); generateQuiz(c, t, { mode: 'latihan', difficulty: 'mudah', n: 5, types: ['single', 'fill', 'short', 'ordering'] }); } break;
      case 'quiz-check': {
        if (!quiz || quiz.result) break;
        const i = quiz.step, q = quiz.questions[i];
        if (!isAnswered(q, quiz.answers[i])) break;
        quiz.checked = quiz.checked || {};
        const sc = Engine.gradeObjective(q, quiz.answers[i]), ok = sc >= 0.99;
        quiz.combo = ok ? (quiz.combo || 0) + 1 : 0; quiz.bestCombo = Math.max(quiz.bestCombo || 0, quiz.combo);
        quiz.checked[i] = { score: sc, combo: quiz.combo };
        pendingAnim = null; render();
        FX.sfx(ok ? (quiz.combo >= 3 ? 'combo' : 'correct') : 'wrong');
        if (navigator.vibrate) navigator.vibrate(ok ? 20 : [40, 40, 60]);
        const box = $('#qzQ');
        if (ok) { const r0 = box.getBoundingClientRect(); FX.burst(r0.left + r0.width / 2, r0.top + 40, quiz.combo >= 2 ? 'Combo x' + quiz.combo : 'Benar!'); }
        else box.classList.add('shake');
        break;
      }
      case 'quiz-next': if (quiz) { quiz.step = Math.min(quiz.questions.length - 1, quiz.step + 1); pendingAnim = 'left'; FX.sfx('whoosh'); render(); window.scrollTo(0, 0); } break;
      case 'quiz-step': quiz.step = Math.max(0, Math.min(quiz.questions.length - 1, quiz.step + Number(ds.d))); pendingAnim = Number(ds.d) > 0 ? 'left' : 'right'; render(); window.scrollTo(0, 0); break;
      case 'quiz-submit': {
        const empty = quiz.answers.filter(x => x === '' || (Array.isArray(x) && !x.length) || (Array.isArray(x) && x.every(v => v === ''))).length;
        if (!quiz.gradeError && empty && !confirm(empty + ' soal belum dijawab. Kumpulkan sekarang?')) break;
        submitQuiz(); break;
      }
      case 'quiz-review': quiz.view = 'review'; render(); window.scrollTo(0, 0); break;
      case 'quiz-hint': { const sub = el.querySelector('.muted'); if (sub) sub.textContent = 'Memuat hint…'; quizHint(Number(ds.qi)); break; }
      case 'ord': { const arr = quiz.answers[ds.qi], j = Number(ds.j), k = j + Number(ds.d); if (k >= 0 && k < arr.length) { [arr[j], arr[k]] = [arr[k], arr[j]]; render(); } break; }
      case 'show-assessment': {
        const as = D().assessments.find(x => x.id === ds.id);
        quiz = { courseId: as.courseId, topicId: as.topicId, mode: as.mode, difficulty: as.difficulty, questions: as.questions, answers: as.answers, hints: {}, step: 0, view: 'review', startedAt: Date.now(), rightShuffled: as.questions.map(q => q.type === 'matching' ? q.right : null), result: { score: as.score, items: as.items, diagnosis: as.diagnosis, mastery: null, xp: 0, rp: 0 } };
        go('quiz'); break;
      }
      case 'quest-done': { const q = Engine.quests().find(x => x.id === ds.id); if (q && Engine.completeQuest(q)) toast('+' + q.xp + ' XP'); render(); break; }
      case 'toggle-rest': { const g = D().game; g.restMode = !g.restMode; Store.save(); render(); toast(g.restMode ? 'Mode istirahat aktif. Semoga cepat pulih.' : 'Selamat datang kembali!'); break; }
      case 'prof-tab': go('profile', { tab: ds.tab }, { replace: true, dir: ds.tab === 'progres' ? 'left' : 'right' }); break;
      case 'period': go(route.name === 'profile' ? 'profile' : 'progress', { tab: 'progres', period: ds.p }, { replace: true, dir: 'soft' }); break;
      case 'ai-insight': {
        if (!aiGuard()) break;
        const out = $('#insightOut'); out.innerHTML = '<div class="typing" style="margin-top:8px">Menganalisis data<span class="dots"></span></div>';
        try {
          const text = await AI.chat({ system: 'Kamu Nala, analis pembelajaran Kunang. Gunakan HANYA data yang diberikan; jangan membuat angka baru. Tulis 3 bagian berjudul: **Fakta** (dari data), **Interpretasi** (dugaanmu, sebutkan tingkat keyakinan), **Rekomendasi** (maks 3, masing-masing dengan alasan berbasis data). Ringkas untuk layar ponsel.', messages: [{ role: 'user', content: analyticsSnapshot() }] });
          D().insights.push({ at: Store.now(), text }); D().insights = D().insights.slice(-10); Store.save();
          if (route.name === 'progress') $('#insightOut').innerHTML = `<div class="ai-out small" style="margin-top:10px">${md(text)}</div>`;
        } catch (err) { if (route.name === 'progress') $('#insightOut').innerHTML = aiErr(err); }
        break;
      }
      case 'ai-catchup': {
        if (!aiGuard()) break;
        $('#catchOut').innerHTML = '<div class="typing" style="margin-top:8px">Menyusun rencana yang realistis<span class="dots"></span></div>';
        try {
          const gs = Engine.gaps().map(g => ({ course: g.course.title, topik: g.topic.title, mastery: g.topic.mastery, prasyarat_lemah: g.prereqWeak.map(x => x.title), kesalahan: g.recentErrors }));
          const plan = await AI.json({
            system: 'Kamu perencana Learning Recovery Kunang. Susun Catch-Up Plan realistis: jangan kerjakan semuanya sekaligus, prioritaskan prasyarat dan materi penting, hormati waktu belajar harian pelajar, sisipkan hari istirahat, tanpa nada menghukum. Setiap langkah punya alasan.',
            messages: [{ role: 'user', content: `Waktu belajar: ${D().profile.studyTime} menit/hari.\nLearning gap: ${JSON.stringify(gs)}\nData lengkap: ${analyticsSnapshot()}\n\nJSON: {"title":"judul rencana","rationale":"alasan prioritas (1-2 kalimat)","steps":[{"day":"Hari 1","task":"aktivitas konkret","minutes":20,"why":"alasan singkat"}]} (maks 10 langkah)` }],
          });
          D().recovery.push({ id: Store.uid(), at: Store.now(), title: plan.title || 'Catch-Up Plan', rationale: plan.rationale || '', steps: (plan.steps || []).map(s => ({ day: s.day, task: s.task, minutes: s.minutes, why: s.why, done: false })) });
          Store.save(); render(); toast('Rencana pemulihan dibuat');
        } catch (err) { if (route.name === 'recovery') $('#catchOut').innerHTML = aiErr(err); }
        break;
      }
      case 'plan-step': {
        const pl = D().recovery.find(x => x.id === ds.plan), s = pl.steps[ds.j];
        s.done = el.checked; Store.save();
        if (s.done && !s.rewarded) { s.rewarded = true; Store.log('recovery', {}); Engine.award(10, 0, 'Langkah pemulihan'); Store.save(); toast('+10 XP'); }
        return;
      }
      case 'del-plan': D().recovery = D().recovery.filter(x => x.id !== ds.plan); Store.save(); render(); break;
      case 'ai-test': {
        const cfg = readAIForm(), out = $('#aiTestOut');
        if (!cfg.apiKey) { out.innerHTML = '<div class="notice">Masukkan API Key dulu.</div>'; break; }
        const prev = AI.cfg(); Store.saveAI(cfg);
        out.innerHTML = '<div class="typing">Menguji koneksi<span class="dots"></span></div>';
        try { const r = await AI.test(); out.innerHTML = `<div class="feedback good">${ICO('checkCircle', 16)} Terhubung ke ${h(AI.PROVIDERS[cfg.provider].label)} · ${h(AI.modelOf(cfg))}. Balasan: "${h(r.slice(0, 40))}"</div>`; updateAIPill(); }
        catch (err) { Store.saveAI(prev.apiKey ? prev : cfg); out.innerHTML = aiErr(err); updateAIPill(); }
        break;
      }
      case 'ai-clear': if (confirm('Hapus API Key dari perangkat ini? Fitur AI akan nonaktif, data belajar tetap aman.')) { Store.clearAI(); render(); toast('API Key dihapus'); } break;
      case 'new-portfolio':
        modal(`<h3>Pencapaian baru</h3><form data-form="portfolio"><label>Judul</label><input name="title" required maxlength="120">
          <label>Kategori</label><select name="category">${['Kompetisi', 'Olimpiade', 'Ekstrakurikuler', 'Proyek pribadi', 'Karya', 'Sertifikat', 'Lainnya'].map(x => `<option>${x}</option>`).join('')}</select>
          <label>Tingkat / peringkat (opsional)</label><input name="level" placeholder="cth. Juara 2 tingkat provinsi"><label>Tanggal</label><input type="date" name="date">
          <label>Deskripsi</label><textarea name="desc"></textarea><label>Tautan bukti (opsional)</label><input type="url" name="evidence" placeholder="https://...">
          <div class="row" style="margin-top:14px"><button class="btn grow">Simpan</button><button type="button" class="btn secondary" data-act="close-modal">Batal</button></div></form>`);
        break;
      case 'del-portfolio': if (confirm('Hapus pencapaian ini?')) { D().portfolio = D().portfolio.filter(x => x.id !== ds.id); Store.save(); render(); } break;
      case 'export': {
        if (Native.isNative) { try { const r = await Native.saveFile('eduos-backup-' + Engine.dayKey(Date.now()) + '.json', Store.exportJSON(), 'application/json'); if (r === 'documents') toast('Tersimpan di folder Documents'); } catch (err) { toast('Gagal mengekspor: ' + err.message, 4000); } break; }
        const url = URL.createObjectURL(new Blob([Store.exportJSON()], { type: 'application/json' })), link = document.createElement('a');
        link.href = url; link.download = 'eduos-backup-' + Engine.dayKey(Date.now()) + '.json'; link.click(); URL.revokeObjectURL(url);
        break;
      }
      case 'reset': if (confirm('Hapus SEMUA data belajar di perangkat ini? Tidak bisa dibatalkan. (API Key tidak ikut terhapus.)')) { Store.reset(); go('splash'); } break;
    }
  });

  document.addEventListener('change', async e => {
    const el = e.target;
    const ac = el.dataset && el.dataset.actChange;
    if (ac === 'chat-course') { if (gen) { toast('Tunggu jawaban selesai'); el.value = chatCtx().c.id; return; } const cc = Store.course(el.value); drawerOpen = false; go('tutor', { course: cc.id, convo: Convos.current(cc).id }, { replace: true, dir: 'soft' }); return; }
    if (ac === 'chat-topic-sel') { const { v } = chatCtx(); v.topicId = el.value; Store.save(); closeModal(); render(); return; }
    if (ac === 'cxq-match') { const { v } = chatCtx(), m = findMsg(v, el.dataset.mid); if (!m) return; const st = (m.ui[el.dataset.b] = m.ui[el.dataset.b] || { answers: {}, results: {} }); st.answers = st.answers || {}; const arr = st.answers[el.dataset.q] = st.answers[el.dataset.q] || []; arr[Number(el.dataset.j)] = el.value; Store.save(); return; }
    if (el.dataset.qi != null && quiz && !quiz.result) {
      const i = Number(el.dataset.qi), q = quiz.questions[i];
      if (el.dataset.opt != null) {
        const j = Number(el.dataset.opt);
        if (q.type === 'single') quiz.answers[i] = j; else { const s = new Set(quiz.answers[i]); el.checked ? s.add(j) : s.delete(j); quiz.answers[i] = [...s]; }
        document.querySelectorAll(`input[name="q${i}"]`).forEach(x => x.closest('.opt').classList.toggle('picked', x.checked));
        FX.sfx('tap');
      } else if (el.dataset.match != null) quiz.answers[i][Number(el.dataset.match)] = el.value;
      quizCheckState();
    }
    if (el.dataset.actChange === 'import' && el.files[0]) {
      try { Store.importJSON(await el.files[0].text()); toast('Data diimpor'); go('home'); } catch (err) { toast('File tidak valid'); }
    }
  });
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.qi != null && el.dataset.text != null && quiz && !quiz.result) { quiz.answers[Number(el.dataset.qi)] = el.value; quizCheckState(); }
    if (el.matches('.chat-input textarea, #chatInput')) { el.style.height = 'auto'; el.style.height = Math.min(140, el.scrollHeight) + 'px'; }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.id === 'chatInput') { e.preventDefault(); if (!gen) e.target.form.requestSubmit(); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.id && e.target.id.startsWith('edit-')) { e.preventDefault(); const b = e.target.closest('.cmsg').querySelector('[data-act=chat-edit-save]'); b && b.click(); }
    if (e.key === 'Escape' && !$('#modal').hidden) closeModal();
  });

  /* ================= Forms ================= */
  document.addEventListener('submit', async e => {
    const f = e.target, kind = f.dataset.form; if (!kind) return;
    e.preventDefault();
    const fd = new FormData(f), v = k => (fd.get(k) || '').toString().trim();
    const c = f.dataset.course && Store.course(f.dataset.course);
    switch (kind) {
      case 'onboard':
        Object.assign(D().profile, readAvatarForm(f), { name: v('name'), fields: v('fields'), goal: v('goal'), studyTime: v('studyTime') || '30', dailyGoal: v('dailyGoal') || '2', theme: 'dark' }); Store.save();
        go('home'); if (!AI.ready()) setTimeout(() => toast('Tip: ketuk "AI: off" untuk memasukkan API Key', 4000), 500);
        break;
      case 'course':
        if (f.dataset.id) { Object.assign(Store.course(f.dataset.id), { title: v('title'), desc: v('desc'), icon: v('icon') || 'book' }); Store.save(); closeModal(); render(); }
        else {
          const nc = Store.addCourse({ title: v('title'), desc: v('desc'), icon: v('icon') || 'book' }); D().game.lastCourse = nc.id; Engine.checkAchievements(); closeModal();
          if (v('level')) { D().settings.autoLevel = v('level'); Store.save(); }
          go('learn', { course: nc.id });
          if (fd.get('autofill') && AI.ready()) AutoFill.fill(nc, { level: v('level') || 'sma', count: Number(v('count')) || 8 });
        }
        break;
      case 'topic': {
        const prereq = fd.getAll('prereq');
        if (f.dataset.topic) { const t = Store.topic(c, f.dataset.topic); t.title = v('title'); t.prereq = prereq; Store.save(); }
        else { const nt = Store.addTopic(c, v('title'), prereq); if (fd.get('autofill') && AI.ready()) setTimeout(() => AutoFill.fill(c, { onlyTopicIds: [nt.id] }), 50); }
        closeModal(); render(); break;
      }
      case 'ai-topics': {
        const sug = modal._sug || [], picks = fd.getAll('pick').map(Number);
        const added = picks.map(i => ({ s: sug[i], t: Store.addTopic(c, sug[i].title, []) }));
        added.forEach(({ s, t }) => { t.prereq = (s.prereq || []).map(name => c.topics.find(x => x.title.toLowerCase() === String(name).toLowerCase())).filter(x => x && x.id !== t.id).map(x => x.id); });
        Store.save(); closeModal(); render(); toast(added.length + ' topik ditambahkan');
        if (added.length && AI.ready()) AutoFill.fill(c, { onlyTopicIds: added.map(x => x.t.id) });
        break;
      }
      case 'import': runImport(f); break;
      case 'event': {
        const ev = Notify.addEvent({ title: v('title'), date: v('date'), time: v('time'), duration: Number(v('duration')) || 30, remindBefore: Number(v('remindBefore')) || 0, courseId: v('courseId'), note: v('note') });
        closeModal(); go('calendar', { d: ev.date }, { replace: route.name === 'calendar', dir: 'soft' }); toast('Jadwal disimpan'); break;
      }
      case 'alarm': { const al = Notify.addAlarm({ time: v('time'), days: fd.getAll('days'), label: v('label') || 'Waktunya belajar!' }); closeModal(); render(); toast('Alarm ' + al.time + ' dipasang'); break; }
      case 'reminder': {
        const dt = new Date(v('date') + 'T' + v('time')); if (isNaN(dt) || dt < new Date()) return toast('Pilih waktu yang akan datang');
        Notify.addReminder({ at: dt.toISOString(), message: v('message') }); closeModal(); render(); toast('Pengingat disimpan'); break;
      }
      case 'schedule': c.schedule = { days: fd.getAll('days'), time: v('time'), minutes: Number(v('minutes')) || 30, target: v('target'), deadline: v('deadline') }; Notify.syncSW(); Store.save(); toast('Jadwal disimpan'); break;
      case 'chat': { const q = (fd.get('q') || '').toString(); if (gen) break; const ta = f.querySelector('textarea'); chatSend(q); if (ta && !gen) { /* dikosongkan setelah terkirim */ } if (ta) { ta.value = ''; ta.style.height = ''; } break; }
      case 'chat-rename': { const cc = chatCtx().c, x = Convos.get(cc, f.dataset.id); if (x) { x.title = v('title') || x.title; Store.save(); } closeModal(); refreshDrawer(); const tt = document.querySelector('.chat-title b'); if (tt && x && x.id === chatCtx().v.id) tt.textContent = x.title; break; }
      case 'quiz-setup': {
        const types = fd.getAll('types'); if (!types.length) return toast('Pilih minimal satu jenis soal');
        const t = Store.topic(c, f.dataset.topic); closeModal();
        generateQuiz(c, t, { mode: v('mode'), difficulty: v('difficulty'), n: Math.max(3, Math.min(15, Number(v('n')) || 5)), types }); break;
      }
      case 'profile':
        Object.assign(D().profile, readAvatarForm(f), { name: v('name'), fields: v('fields'), goal: v('goal'), studyTime: v('studyTime'), dailyGoal: v('dailyGoal'), presentation: v('presentation'), aiStyle: v('aiStyle'), theme: v('theme') });
        Store.save(); render(); toast('Profil disimpan'); break;
      case 'ai': {
        const cfg = readAIForm();
        if (!cfg.apiKey) return toast('Masukkan API Key');
        if (!cfg.model) return toast('Isi nama model');
        Store.saveAI(cfg); render(); toast('Pengaturan AI disimpan. Tekan "Uji koneksi" untuk memastikan.'); break;
      }
      case 'portfolio':
        D().portfolio.push({ id: Store.uid(), at: Store.now(), title: v('title'), category: v('category'), level: v('level'), date: v('date'), desc: v('desc'), evidence: /^https?:\/\//i.test(v('evidence')) ? v('evidence') : '' });
        Store.save(); closeModal(); render(); break;
    }
  });

  // Saat app dibuka lagi (mis. dari layar utama HP), segarkan status streak & jadwal.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ['home', 'profile', 'quests', 'calendar'].includes(route.name)) render(); });

  /* ================= Init ================= */
  document.body.insertAdjacentHTML('afterbegin', Art.sky());
  FX.parallax(document.querySelector('.sky-layer'));
  EduTools.bind({
    confirm: (name, input) => askConfirm('Izinkan Nala ' + EduTools.describe(name, input) + '?', 'Nala meminta izin sesuai pengaturan Hak Akses AI. Kamu bisa membatalkannya nanti.', 'Izinkan', 'Tolak'),
    nav: (screen, p) => setTimeout(() => go(screen, p), 500),
    after: () => {},
  });
  FX.swipeTabs(view, () => TOP.indexOf(route.name), (i, dir) => { if (i >= 0 && i < TOP.length) go(TOP[i], {}, { dir }); });
  addEventListener('resize', () => {
    document.body.classList.toggle('wide-chat', route.name === 'tutor' && innerWidth >= 960);
    FX.navIndicator($('#bottomNav'));
  });
  /** Dipakai modul fitur terpisah (js/arena.js, js/shorts.js). */
  window.KUI = { VIEWS, go, render: () => render(), h, md, ICO, toast, modal, closeModal, aiGuard, aiErr, avatarOf, D, courseContext, learnerProfile, celebrate, get route() { return route; }, set pendingAnim(v) { pendingAnim = v; } };
  Icons.hydrate();
  // Tinggi bar bawah nyata → --nav-h (composer chat & ruang bawah halaman mengikuti).
  (() => {
    const nav = $('#bottomNav'), root = document.documentElement;
    const setH = () => { const hgt = nav && getComputedStyle(nav).display !== 'none' ? nav.offsetHeight : 0; root.style.setProperty('--nav-h', hgt + 'px'); };
    setH(); if (window.ResizeObserver && nav) new ResizeObserver(setH).observe(nav);
    addEventListener('resize', setH);
    // Keyboard layar: bila tinggi jendela/viewport menyusut jauh saat mengetik, sembunyikan bar bawah.
    let maxH = innerHeight;
    const kb = () => {
      const vv = window.visualViewport, typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
      if (!typing) maxH = Math.max(maxH, innerHeight);
      const open = typing && (maxH - innerHeight > 140 || (vv && innerHeight - vv.height > 140));
      document.body.classList.toggle('kb-open', !!open);
    };
    addEventListener('resize', kb); window.visualViewport && visualViewport.addEventListener('resize', kb);
    document.addEventListener('focusin', () => setTimeout(kb, 300)); document.addEventListener('focusout', () => setTimeout(kb, 100));
    addEventListener('orientationchange', () => { maxH = 0; setTimeout(() => { maxH = innerHeight; kb(); }, 400); });
  })();
  Convos.recover();
  pendingAnim = 'fade';
  render();
  Notify.start({ banner, alarm: a => alarmRinging(a) });
  // Ajakan donasi setiap kali aplikasi dibuka (bisa dimatikan pengembang lewat js/config.js: promptOnLaunch).
  (function donatePrompt(tries) {
    const cfg = (window.KUNANG_CONFIG && KUNANG_CONFIG.donate) || {};
    const sites = DONATE_SITES.filter(([k]) => safeHttps(cfg[k]));
    if (!cfg.promptOnLaunch || !sites.length) return;
    const busy = !D().profile.name || ['splash', 'onboarding', 'quiz', 'arena'].includes(route.name) || !$('#modal').hidden || (document.querySelector('.cel-overlay') && !document.querySelector('.cel-overlay').hidden);
    if (busy) { if (tries < 20) setTimeout(() => donatePrompt(tries + 1), 3000); return; }
    modal(`<div class="donate-pop"><div class="donate-art">${Art.mascot(84, 'happy')}<span class="dh-heart">${ICO('heart', 26)}</span></div>
      <h3>Dukung Kunang, yuk!</h3><p class="muted small">${h(cfg.message || 'Dukunganmu membantu Kunang terus berkembang.')}</p>
      <div class="donate-grid">${sites.map(([k, l, ic, col]) => `<button class="donate-site" style="--dc:${col}" data-act="donate-open" data-k="${k}">${ICO(ic, 22)}<b>Donasi lewat ${l}</b><small>Seikhlasnya, mulai dari berapa pun</small></button>`).join('')}</div>
      <button class="btn ghost block" style="margin-top:10px" data-act="close-modal">Nanti saja</button></div>`);
  })(0);
  setTimeout(aiDailyNudge, 4000);
})();

