/* Kunang — Gaya gambar avatar, bingkai, motif latar, dan sampul profil.
   Gaya: kartun (bawaan js/avatars.js), piksel 8-bit, datar geometris, sketsa pensil, lilin 3D.
   Bingkai dibuka lewat pencapaian (level, streak, achievement, Arena, mastery, rank).
   Semua SVG digambar di perangkat; hasil di-cache. */
(function () {
  const cache = new Map();
  let uid = 0; const gid = p => 'as' + p + (++uid);

  // Warna per peran: [pakaian, aksen, topi (null = tanpa topi)]
  const PAL = {
    sd: ['#f8f9fc', '#d92f2f', '#d92f2f'], smp: ['#f8f9fc', '#1f3d85', null], sma: ['#f8f9fc', '#647084', null],
    kuliah: ['#2f52b0', '#ffd34d', null], wisuda: ['#1c1c32', '#f0b024', '#1c1c32'], guru: ['#a4562e', '#f5c66c', null],
    dokter: ['#f8f9fc', '#6fa8e8', null], perawat: ['#7ac4da', '#ffffff', null], insinyur: ['#3b5b8a', '#ff9f1c', '#ffc629'],
    programmer: ['#1f6e6e', '#2ed3a0', null], ilmuwan: ['#f8f9fc', '#7b5cff', null], petani: ['#6d8d3b', '#f5e6b8', '#e5c07b'],
    koki: ['#f8f9fc', '#e84f5b', '#ffffff'], pilot: ['#1f2b56', '#f0b024', '#1f2b56'], astronot: ['#eaf0fa', '#d92f2f', null],
    atlet: ['#d92f2f', '#ffffff', null], seniman: ['#2c2c40', '#e8505b', '#c0392b'], pengusaha: ['#1f2b56', '#c4352b', null],
    musisi: ['#3f2c66', '#ffd34d', '#7b4cf0'], jawa: ['#5a3a22', '#f0b024', '#5a3a22'], sunda: ['#232334', '#c0392b', '#3a2a1a'],
    bali: ['#f8f9fc', '#f2c230', '#f4f4f4'], minang: ['#1c1c32', '#e0a020', '#8a1c1c'], batak: ['#2b2b3d', '#8a1c1c', '#8a1c1c'],
    dayak: ['#1f1f2a', '#e0a020', '#1f1f2a'], bugis: ['#1f3a7a', '#e0a020', '#1f3a7a'], papua: ['#c0392b', '#1b1b2e', null],
  };
  // Hewan: [kepala, moncong, telinga/aksen, ciri khusus]
  const ANI = {
    komodo: ['#7e9a55', '#9cb86e', null, 'scales'], orangutan: ['#c9652c', '#f0c8a0', '#c9652c', 'tuft'], harimau: ['#f08c2e', '#fff6ea', '#f08c2e', 'stripes'],
    gajah: ['#a8b0c2', '#a8b0c2', '#9aa3b5', 'trunk'], cendrawasih: ['#6b4226', '#2ed3a0', '#ffd34d', 'crest'], tarsius: ['#b8916c', '#d8b48c', '#b08a66', 'bigeyes'],
    jalak: ['#ffffff', '#ffffff', '#ffffff', 'bluemask'], badak: ['#8f91a2', '#a3a5b5', '#8a8c9c', 'horn'],
  };
  const SKIN = ['#f8d9c0', '#eab993', '#c88c63', '#8d5939'], SKIN_SH = ['#e7ba98', '#d39b73', '#aa704b', '#6d4126'];
  const HAIR = '#2a1b14';
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(Math.max(0, Math.min(255, r * f))); g = Math.round(Math.max(0, Math.min(255, g * f))); b = Math.round(Math.max(0, Math.min(255, b * f))); return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); };
  const wrap = (inner, cls, defs) => `<svg class="ava-char ${cls || ''}" width="100%" height="100%" viewBox="0 0 100 100" aria-hidden="true">${defs ? `<defs>${defs}</defs>` : ''}${inner}</svg>`;

  /* ================= Piksel 8-bit (16×16) ================= */
  const HUMAN_PX = [
    '................',
    '.....HHHHHH.....',
    '....HHHHHHHH....',
    '...HHHHHHHHHH...',
    '...HSSSSSSSSH...',
    '...HSSSSSSSSH...',
    '....SESSSSES....',
    '....SPSSSSPS....',
    '....SSSMMSSS....',
    '.....SSSSSS.....',
    '......ssss......',
    '...OOOOAAOOOO...',
    '..OOOOOAAOOOOO..',
    '..OOOOOAAOOOOO..',
    '.OOOOOOAAOOOOOO.',
    '.OOOOOOAAOOOOOO.',
  ];
  function pixelHuman(cfg) {
    const pal = PAL[cfg.role] || PAL.sma, si = Math.max(0, Math.min(3, cfg.skin | 0));
    const g = HUMAN_PX.map(r => r.split(''));
    const hair = cfg.hair || 'short', hij = shade(pal[0] === '#f8f9fc' ? '#e9edf7' : pal[0], 1.05);
    if (hair === 'long') for (let y = 4; y <= 11; y++) { g[y][3] = 'H'; g[y][12] = 'H'; if (y >= 6) { g[y][2] = y < 11 ? 'H' : g[y][2]; g[y][13] = y < 11 ? 'H' : g[y][13]; } }
    if (hair === 'hijab') {
      for (let y = 1; y <= 3; y++) for (let x = 0; x < 16; x++) if (g[y][x] === 'H') g[y][x] = 'J';
      for (let y = 4; y <= 9; y++) { g[y][3] = 'J'; g[y][12] = 'J'; if (y >= 5) { g[y][2] = 'J'; g[y][13] = 'J'; } }
      for (let x = 3; x <= 12; x++) g[10][x] = 'J';
      for (let x = 2; x <= 13; x++) g[11][x] = 'J';
    }
    if (pal[2] && hair !== 'hijab') {
      for (let x = 5; x <= 10; x++) g[0][x] = 'C';
      for (let x = 4; x <= 11; x++) g[1][x] = 'C';
      for (let x = (cfg.role === 'petani' ? 0 : 3); x <= (cfg.role === 'petani' ? 15 : 12); x++) g[2][x] = 'C';
      if (cfg.role === 'wisuda') g[3][13] = 'A';
    }
    const col = { H: HAIR, S: SKIN[si], s: SKIN_SH[si], E: '#1b1446', P: '#ff9aae', M: '#8a3828', O: pal[0], A: pal[1], J: hair === 'hijab' ? (PAL[cfg.role] && cfg.role !== 'sd' && cfg.role !== 'smp' && cfg.role !== 'sma' ? shade(pal[0], 1) : '#f4f6fb') : hij, C: pal[2] || HAIR };
    return pxSvg(g, col);
  }
  function pixelAnimal(id) {
    const [head, muz, ear, sp] = ANI[id] || ANI.komodo;
    const g = Array.from({ length: 16 }, () => Array(16).fill('.'));
    const fill = (x0, x1, y0, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c; };
    fill(3, 12, 3, 10, 'B'); g[3][3] = g[3][12] = g[10][3] = g[10][12] = '.';
    fill(1, 14, 11, 15, 'D'); g[11][1] = g[11][14] = '.';
    if (ear && sp !== 'crest' && sp !== 'bluemask') { fill(3, 4, 1, 2, 'R'); fill(11, 12, 1, 2, 'R'); }
    fill(6, 9, 7, 9, 'M');
    const eye = sp === 'bigeyes' ? [[4, 5], [5, 5], [4, 6], [5, 6], [10, 5], [11, 5], [10, 6], [11, 6]] : [[5, 6], [10, 6]];
    eye.forEach(([x, y]) => { g[y][x] = 'K'; });
    g[7][7] = g[7][8] = 'N';
    if (sp === 'stripes') { [[6, 3], [9, 3], [3, 6], [12, 6], [3, 8], [12, 8]].forEach(([x, y]) => { g[y][x] = 'K'; }); }
    if (sp === 'horn') { g[4][7] = g[5][7] = g[5][8] = g[6][8] = 'W'; }
    if (sp === 'trunk') { fill(7, 8, 9, 13, 'B'); fill(0, 2, 4, 9, 'R'); fill(13, 15, 4, 9, 'R'); }
    if (sp === 'crest') { fill(6, 9, 1, 2, 'Y'); g[0][7] = g[0][8] = 'Y'; fill(1, 2, 11, 15, 'Y'); fill(13, 14, 11, 15, 'Y'); }
    if (sp === 'bluemask') { [[4, 6], [6, 6], [9, 6], [11, 6], [5, 5], [10, 5]].forEach(([x, y]) => { g[y][x] = 'U'; }); fill(7, 8, 1, 2, 'B'); }
    if (sp === 'tuft') { g[2][7] = g[2][8] = g[1][8] = 'B'; }
    if (sp === 'scales') { [[5, 4], [8, 4], [11, 5], [4, 9]].forEach(([x, y]) => { g[y][x] = 'R'; }); }
    return pxSvg(g, { B: head, D: shade(head, 0.82), M: muz, R: ear || shade(head, 0.8), K: '#1b1446', N: shade(head, 0.55), W: '#efe8d4', Y: '#ffd34d', U: '#2a6fe0' });
  }
  function pxSvg(g, col) {
    let r = '';
    g.forEach((row, y) => { let x = 0; while (x < 16) { const c = row[x]; if (c === '.') { x++; continue; } let w = 1; while (x + w < 16 && row[x + w] === c) w++; r += `<rect x="${x * 6.25 - 0.05}" y="${y * 6.25 - 0.05}" width="${w * 6.25 + 0.1}" height="6.35" fill="${col[c] || '#f0f'}"/>`; x += w; } });
    return wrap(`<g shape-rendering="crispEdges">${r}</g>`, 'ava-pixel');
  }

  /* ================= Datar geometris ================= */
  function flatHuman(cfg) {
    const pal = PAL[cfg.role] || PAL.sma, si = Math.max(0, Math.min(3, cfg.skin | 0)), skin = SKIN[si], hair = cfg.hair || 'short';
    const hij = shade(pal[0] === '#f8f9fc' ? '#dfe5f3' : pal[0], 1.15);
    let s = '';
    if (hair === 'long') s += `<rect x="28" y="26" width="44" height="52" rx="22" fill="${HAIR}"/>`;
    if (hair === 'hijab') s += `<circle cx="50" cy="45" r="27" fill="${hij}"/><rect x="23" y="58" width="54" height="24" rx="10" fill="${hij}"/>`;
    s += `<path d="M14 104V90c0-12 10-20 22-20h28c12 0 22 8 22 20v14z" fill="${pal[0]}"/><path d="M44 70h12l-6 16z" fill="${pal[1]}"/><circle cx="73" cy="88" r="4" fill="${pal[1]}"/>`;
    s += `<rect x="44" y="58" width="12" height="14" fill="${SKIN_SH[si]}"/><circle cx="50" cy="46" r="18" fill="${skin}"/>`;
    if (hair === 'short') s += `<path d="M32 46a18 18 0 0 1 36 0h-8l-4-7-6 5-6-5-4 7z" fill="${HAIR}"/>`;
    if (hair === 'long') s += `<path d="M32 46a18 18 0 0 1 36 0q-10-4-18-12-8 8-18 12z" fill="${HAIR}"/>`;
    if (hair === 'hijab') s += `<path d="M31 44a19 19 0 0 1 38 0q-19-8-38 0z" fill="${hij}"/>`;
    s += `<circle cx="43" cy="48" r="2.6" fill="#1b1446"/><circle cx="57" cy="48" r="2.6" fill="#1b1446"/><path d="M45 55q5 4 10 0" stroke="#1b1446" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="37" cy="53" r="3" fill="${pal[1]}" opacity=".35"/><circle cx="63" cy="53" r="3" fill="${pal[1]}" opacity=".35"/>`;
    if (pal[2] && hair !== 'hijab') s += cfg.role === 'petani' ? `<path d="M18 36L50 18l32 18z" fill="${pal[2]}"/>` : cfg.role === 'wisuda' ? `<path d="M24 28l26-10 26 10-26 10z" fill="${pal[2]}"/><path d="M68 31v12" stroke="${pal[1]}" stroke-width="2.4"/>` : `<path d="M31 36a19 19 0 0 1 38 0z" fill="${pal[2]}"/><rect x="29" y="34" width="${cfg.role === 'sd' || cfg.role === 'pilot' ? 46 : 42}" height="5" rx="2" fill="${shade(pal[2], 0.8)}"/>`;
    return wrap(s, 'ava-flat');
  }
  function flatAnimal(id) {
    const [head, muz, ear, sp] = ANI[id] || ANI.komodo;
    let s = `<path d="M14 104V90c0-12 10-20 22-20h28c12 0 22 8 22 20v14z" fill="${shade(head, 0.85)}"/>`;
    if (sp === 'trunk') s += `<circle cx="24" cy="46" r="16" fill="${ear}"/><circle cx="76" cy="46" r="16" fill="${ear}"/>`;
    else if (ear && sp !== 'crest' && sp !== 'bluemask') s += `<circle cx="30" cy="26" r="9" fill="${ear}"/><circle cx="70" cy="26" r="9" fill="${ear}"/>`;
    if (sp === 'crest') s += `<path d="M38 26l12-16 12 16z" fill="#ffd34d"/><path d="M20 96q-8-30 8-50 2 22 10 40z" fill="#ffd34d"/><path d="M80 96q8-30-8-50-2 22-10 40z" fill="#ffd34d"/>`;
    s += `<circle cx="50" cy="48" r="24" fill="${head}"/><ellipse cx="50" cy="58" rx="13" ry="9" fill="${muz}"/>`;
    if (sp === 'stripes') s += `<path d="M50 24v9M36 30l4 7M64 30l-4 7" stroke="#1b1446" stroke-width="3.5" stroke-linecap="round"/>`;
    if (sp === 'horn') s += `<path d="M46 52l4-16 4 16z" fill="#efe8d4"/>`;
    if (sp === 'trunk') s += `<rect x="46" y="56" width="8" height="26" rx="4" fill="${head}"/>`;
    if (sp === 'bluemask') s += `<circle cx="41" cy="46" r="7" fill="#2a6fe0"/><circle cx="59" cy="46" r="7" fill="#2a6fe0"/><path d="M44 26l6-12 6 12z" fill="#ffffff"/>`;
    if (sp === 'bigeyes') s += `<circle cx="40" cy="45" r="9" fill="#f4e2a8"/><circle cx="60" cy="45" r="9" fill="#f4e2a8"/>`;
    s += `<circle cx="41" cy="45" r="${sp === 'bigeyes' ? 6 : 3}" fill="#1b1446"/><circle cx="59" cy="45" r="${sp === 'bigeyes' ? 6 : 3}" fill="#1b1446"/><path d="M46 60q4 3 8 0" stroke="#1b1446" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    if (sp === 'crest') s += `<path d="M47 52l3 6 3-6z" fill="#cfd8e0"/>`;
    return wrap(s, 'ava-flat');
  }

  /* ================= Sketsa & Lilin (membungkus gaya kartun) ================= */
  function sketch(base) {
    const f = gid('sk'), p = gid('hp');
    return wrap(`<rect width="100" height="100" fill="#fbf6e8"/><rect width="100" height="100" fill="url(#${p})"/>
      <g filter="url(#${f})" style="filter:url(#${f}) grayscale(.15) contrast(1.05)">${base}</g>`, 'ava-sketch',
      `<filter id="${f}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/><feMorphology in="d" operator="dilate" radius="0.25" result="m"/><feComposite in="m" in2="d" operator="over"/></filter>
       <pattern id="${p}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v5" stroke="#d9cfb4" stroke-width="1"/></pattern>`);
  }
  function clay(base) {
    const f = gid('cl');
    return wrap(`<g filter="url(#${f})">${base}</g>`, 'ava-clay',
      `<filter id="${f}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="b"/><feSpecularLighting in="b" surfaceScale="3" specularConstant=".55" specularExponent="22" lighting-color="#ffffff" result="s"><fePointLight x="-30" y="-50" z="110"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".32" k4="0" result="lit"/><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="#000" flood-opacity=".35"/></filter>`);
  }

  const STYLES = [
    { id: 'kartun', label: 'Kartun' }, { id: 'piksel', label: 'Piksel 8-bit' }, { id: 'datar', label: 'Datar' },
    { id: 'sketsa', label: 'Sketsa' }, { id: 'lilin', label: 'Lilin 3D' },
  ];
  function render(cfg, style) {
    cfg = cfg || {}; style = style || 'kartun';
    const key = style + '|' + cfg.role + '|' + cfg.hair + '|' + (cfg.skin | 0);
    if (style !== 'sketsa' && style !== 'lilin' && cache.has(key)) return cache.get(key);
    const animal = !!ANI[cfg.role];
    let out;
    if (style === 'piksel') out = animal ? pixelAnimal(cfg.role) : pixelHuman(cfg);
    else if (style === 'datar') out = animal ? flatAnimal(cfg.role) : flatHuman(cfg);
    else if (style === 'sketsa') out = sketch(window.Avatars ? Avatars.svg(cfg) : '');
    else if (style === 'lilin') out = clay(window.Avatars ? Avatars.svg(cfg) : '');
    else out = window.Avatars ? Avatars.svg(cfg) : '';
    if (style !== 'sketsa' && style !== 'lilin') cache.set(key, out);
    return out;
  }

  /* ================= Bingkai (dibuka lewat pencapaian) ================= */
  const D = () => Store.data;
  const best = () => { try { return Engine.streakInfo().best || 0; } catch (e) { return 0; } };
  const mastered = () => D().courses.reduce((n, c) => n + c.topics.filter(t => Engine.topicStatus(t).key === 'kuasai').length, 0);
  const wins = () => ((D().arena && D().arena.board) || []).filter(r => r.me && r.place === 1).length;
  const rankIdx = () => { try { const r = Engine.rank(D().game.rp).rank.name; return Engine.RANKS.findIndex(x => x.name === r); } catch (e) { return 0; } };
  const FRAMES = [
    { id: 'none', label: 'Tanpa bingkai', need: () => true, how: '' },
    { id: 'kunang', label: 'Kunang', need: () => true, how: 'Bawaan' },
    { id: 'pelangi', label: 'Pelangi', need: () => true, how: 'Bawaan' },
    { id: 'emas', label: 'Cincin Emas', need: () => Engine.levelProgress(D().game.xp).level >= 3, how: 'Capai level 3' },
    { id: 'api', label: 'Api Semangat', need: () => best() >= 7, how: 'Streak 7 hari' },
    { id: 'daun', label: 'Daun Juara', need: () => D().achievements.length >= 3, how: 'Buka 3 achievement' },
    { id: 'piksel', label: 'Piksel Arena', need: () => wins() >= 1, how: 'Juara 1 di Arena' },
    { id: 'batik', label: 'Batik Kawung', need: () => mastered() >= 5, how: 'Kuasai 5 topik' },
    { id: 'mahkota', label: 'Mahkota Suar', need: () => rankIdx() >= 4, how: 'Capai rank Suar' },
  ];
  const unlocked = id => { const f = FRAMES.find(x => x.id === id); try { return !!(f && f.need()); } catch (e) { return false; } };
  function frameSVG(id) {
    const G = gid('fr');
    const ring = (stroke, w, extra) => `<circle cx="60" cy="60" r="53" fill="none" stroke="${stroke}" stroke-width="${w}" ${extra || ''}/>`;
    const around = (n, r, fn) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return fn(60 + r * Math.cos(a), 60 + r * Math.sin(a), a * 180 / Math.PI + 90, i); }).join('');
    let s = '';
    if (id === 'kunang') s = ring('#f1ff86', 1.6, 'stroke-dasharray="2 6" opacity=".7"') + `<g class="fr-spin">${around(6, 54, (x, y, a, i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 2.6 : 3.6}" fill="#f6ffb0" style="filter:drop-shadow(0 0 3px #d8ff6a)"/>`)}</g>`;
    else if (id === 'pelangi') s = `<defs><linearGradient id="${G}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6f91"/><stop offset=".25" stop-color="#ffc83d"/><stop offset=".5" stop-color="#2ed3a0"/><stop offset=".75" stop-color="#38b6ff"/><stop offset="1" stop-color="#a48bff"/></linearGradient></defs>` + ring(`url(#${G})`, 6);
    else if (id === 'emas') s = `<defs><linearGradient id="${G}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ffc83d"/><stop offset="1" stop-color="#c98a10"/></linearGradient></defs>` + ring(`url(#${G})`, 7) + ring('#fff', 1, 'opacity=".5"') + around(4, 53, (x, y) => `<path d="M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fffbe0" stroke="#c98a10" stroke-width=".8"/>`);
    else if (id === 'api') s = `<g class="fr-flick">${around(14, 55, (x, y, a, i) => `<path d="M0 6c-4-3-4-9 0-14 1 4 3 5 4 3 2 4 0 9-4 11z" fill="${i % 2 ? '#ff8a3d' : '#ffc83d'}" transform="translate(${x} ${y}) rotate(${a}) scale(${i % 3 ? 1 : 1.3})"/>`)}</g>` + ring('#ff8a3d', 2.4);
    else if (id === 'daun') s = [-1, 1].map(sd => Array.from({ length: 7 }, (_, i) => { const a = (100 + i * 20) * Math.PI / 180, x = 60 + sd * 53 * Math.cos(a - Math.PI / 2 + (sd < 0 ? Math.PI : 0)) * 0 + 60 * 0, ang = sd < 0 ? 200 - i * 22 : -20 + i * 22; const rad = ang * Math.PI / 180; const px = 60 + 54 * Math.cos(rad), py = 60 + 54 * Math.sin(rad); return `<ellipse cx="${px}" cy="${py}" rx="4" ry="8.5" fill="${i % 2 ? '#3fae5a' : '#5fd17a'}" transform="rotate(${ang + (sd < 0 ? -60 : 60)} ${px} ${py})"/>`; }).join('')).join('') + `<path d="M50 112l10-6 10 6-4-10h-12z" fill="#e8505b"/>`;
    else if (id === 'piksel') s = `<g shape-rendering="crispEdges">${around(28, 54, (x, y, a, i) => `<rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="${['#ffd34d', '#2ed3a0', '#7b5cff', '#ff6f91'][i % 4]}"/>`)}</g>`;
    else if (id === 'batik') s = ring('#8a5a2a', 9) + around(12, 53, (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="0" cy="-2.6" rx="1.9" ry="2.8" fill="#f2c46d"/><ellipse cx="0" cy="2.6" rx="1.9" ry="2.8" fill="#f2c46d"/><ellipse cx="-2.6" cy="0" rx="2.8" ry="1.9" fill="#f2c46d"/><ellipse cx="2.6" cy="0" rx="2.8" ry="1.9" fill="#f2c46d"/><circle r="1" fill="#5a3a1a"/></g>`);
    else if (id === 'mahkota') s = `<defs><linearGradient id="${G}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#e0a020"/></linearGradient></defs>` + ring(`url(#${G})`, 5) + `<path d="M38 14l7 9 7-13 8 13 8-13 7 13 7-9-3 16H41z" fill="url(#${G})" stroke="#b07a10" stroke-width="1"/><circle cx="60" cy="13" r="2.6" fill="#ff6f91"/>`;
    return s ? `<svg class="ava-frame fr-${id}" viewBox="-6 -6 132 132" aria-hidden="true">${s}</svg>` : '';
  }

  /* ================= Motif latar & sampul ================= */
  const PATTERNS = [{ id: 'none', label: 'Polos' }, { id: 'titik', label: 'Titik' }, { id: 'garis', label: 'Garis' }, { id: 'kawung', label: 'Kawung' }, { id: 'bintang', label: 'Bintang' }, { id: 'ombak', label: 'Ombak' }];
  const COVERS = ['sawah', 'hutan', 'danau', 'gunung', 'candi', 'pantai', 'langit', 'batik', 'galaksi'];
  function coverHTML(id) {
    const B = (window.Art && Art.BIOMES || []).find(b => b.id === id);
    if (B) return { style: `--cv1:${B.top};--cv2:${B.bot};--cva:${B.accent}`, deco: [0, 1, 2].map(k => `<div class="pf-spr s${k}">${Art.sprite(B.id, k)}</div>`).join(''), name: B.name };
    if (id === 'batik') return { style: '--cv1:#5a3a22;--cv2:#2a1a10;--cva:#f2c46d', deco: '<div class="pf-batik"></div>', name: 'Batik Kawung' };
    return { style: '--cv1:#1d1754;--cv2:#3a1a5a;--cva:#c9b6ff', deco: '<div class="pf-galaxy"></div>', name: 'Galaksi' };
  }

  /** Avatar profil lengkap: bingkai + motif (untuk tampilan besar). */
  function framed(p, cls) {
    const fr = p && p.avatarFrame && p.avatarFrame !== 'none' && unlocked(p.avatarFrame) ? p.avatarFrame : '';
    return `<span class="ava-framed ${cls || ''}">${Icons.avatar(p, cls)}${fr ? frameSVG(fr) : ''}</span>`;
  }

  window.AvaStyles = { STYLES, FRAMES, PATTERNS, COVERS, render, frameSVG, unlocked, framed, coverHTML };
})();
