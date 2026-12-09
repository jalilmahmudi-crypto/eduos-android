/* Kunang — Avatar karakter bergaya gamifikasi ekspresif: jenjang sekolah, profesi, pakaian adat Nusantara, & sahabat satwa Indonesia.
   Tiap karakter manusia mendukung gaya rambut (pendek / panjang / hijab) dan 4 warna kulit.
   Pemakaian: Avatars.svg({ role: 'sma', hair: 'hijab', skin: 1 }) */
(function () {
  let uid = 0;
  const gid = p => p + (++uid);

  const SKIN = ['#f8d9c0', '#eab993', '#c88c63', '#8d5939'];
  const SKIN_SH = ['#e7ba98', '#d39b73', '#aa704b', '#6d4126'];
  const HAIR = '#241812';
  const HAIR_HI = '#4d3629';
  const OUTLINE = '#1b1446';

  const HIJAB = {
    jawa: '#5a3a22', sunda: '#232334', bali: '#f5f5fa', minang: '#8e1b24',
    batak: '#8e1b24', dayak: '#232334', bugis: '#1f3d85', papua: '#c43b2c',
    sd: '#f8f9fc', smp: '#f8f9fc', sma: '#f8f9fc', kuliah: '#2f52b0',
    wisuda: '#1c1c32', guru: '#8c4b28', dokter: '#578ad8', perawat: '#f8f9fc',
    insinyur: '#2b2d42', programmer: '#1f6e6e', ilmuwan: '#516c91', petani: '#6d8d3b',
    koki: '#f8f9fc', pilot: '#1f2b56', astronot: '#f8f9fc', atlet: '#c43b2c',
    seniman: '#7b4cf0', pengusaha: '#1f2b56', musisi: '#3f2c66',
  };

  const ROLES = [
    { id: 'sd', label: 'SD', group: 'jenjang' },
    { id: 'smp', label: 'SMP', group: 'jenjang' },
    { id: 'sma', label: 'SMA/SMK', group: 'jenjang' },
    { id: 'kuliah', label: 'Mahasiswa', group: 'jenjang' },
    { id: 'wisuda', label: 'Wisuda', group: 'jenjang' },
    { id: 'guru', label: 'Guru', group: 'profesi' },
    { id: 'dokter', label: 'Dokter', group: 'profesi' },
    { id: 'perawat', label: 'Perawat', group: 'profesi' },
    { id: 'insinyur', label: 'Insinyur', group: 'profesi' },
    { id: 'programmer', label: 'Programmer', group: 'profesi' },
    { id: 'ilmuwan', label: 'Ilmuwan', group: 'profesi' },
    { id: 'petani', label: 'Petani', group: 'profesi' },
    { id: 'koki', label: 'Koki', group: 'profesi' },
    { id: 'pilot', label: 'Pilot', group: 'profesi' },
    { id: 'astronot', label: 'Astronot', group: 'profesi' },
    { id: 'atlet', label: 'Atlet', group: 'profesi' },
    { id: 'seniman', label: 'Seniman', group: 'profesi' },
    { id: 'pengusaha', label: 'Pengusaha', group: 'profesi' },
    { id: 'musisi', label: 'Musisi', group: 'profesi' },
    { id: 'jawa', label: 'Jawa', group: 'adat' },
    { id: 'sunda', label: 'Sunda', group: 'adat' },
    { id: 'bali', label: 'Bali', group: 'adat' },
    { id: 'minang', label: 'Minang', group: 'adat' },
    { id: 'batak', label: 'Batak', group: 'adat' },
    { id: 'dayak', label: 'Dayak', group: 'adat' },
    { id: 'bugis', label: 'Bugis', group: 'adat' },
    { id: 'papua', label: 'Papua', group: 'adat' },
    { id: 'komodo', label: 'Komodo', group: 'hewan', name: 'Komo' },
    { id: 'orangutan', label: 'Orangutan', group: 'hewan', name: 'Utan' },
    { id: 'harimau', label: 'Harimau', group: 'hewan', name: 'Rimau' },
    { id: 'gajah', label: 'Gajah', group: 'hewan', name: 'Gaja' },
    { id: 'cendrawasih', label: 'Cendrawasih', group: 'hewan', name: 'Cenda' },
    { id: 'tarsius', label: 'Tarsius', group: 'hewan', name: 'Tarsi' },
    { id: 'jalak', label: 'Jalak Bali', group: 'hewan', name: 'Jali' },
    { id: 'badak', label: 'Badak', group: 'hewan', name: 'Bado' },
  ];
  const ADAT_HEAD = { jawa: 1, sunda: 1, bali: 1, minang: 1, batak: 1, dayak: 1, bugis: 1 };
  const HAIRS = [{ id: 'short', label: 'Pendek' }, { id: 'long', label: 'Panjang' }, { id: 'hijab', label: 'Hijab' }];

  /* ---------- Bagian tubuh & pakaian manusia ---------- */
  const body = (c, sh) => `<path d="M9 104c1-22 18-34 41-34s40 12 41 34z" fill="${c}" stroke="${OUTLINE}" stroke-opacity=".22" stroke-width="1.4"/>`
    + (sh ? `<path d="M12 104c2-11 9-20 19-26-4 9-5 18-4 26z" fill="${sh}" opacity=".28"/>` : '');
  const collar = (c = '#fff') => `<path d="M39 71l11 11 11-11-4-3.5-7 7-7-7z" fill="${c}" stroke="${OUTLINE}" stroke-opacity=".18" stroke-width="1"/>`;
  const tie = c => `<path d="M50 79l-3.5 3.5 3.5 17 3.5-17z" fill="${c}"/><path d="M47 77h6l-1.2 3.5h-3.6z" fill="${c}"/>`;
  const vInner = (c = '#fff') => `<path d="M40.5 71l9.5 25 9.5-25z" fill="${c}"/>`;
  const lapels = c => `<path d="M40.5 71l9.5 25-13-6.5zM59.5 71l-9.5 25 13-6.5z" fill="${c}"/>`;
  const buttons = (x, c = '#d9d9e6') => `<circle cx="${x}" cy="86" r="1.7" fill="${c}"/><circle cx="${x}" cy="94" r="1.7" fill="${c}"/>`;

  const OUTFIT = {
    sd: () => body('#ffffff', '#dce2f0') + collar('#f2f4fa') + tie('#d92f2f') + `<rect x="59" y="83" width="10" height="4.5" rx="1.2" fill="#d92f2f"/>`,
    smp: () => body('#ffffff', '#dce2f0') + collar('#f2f4fa') + tie('#1f3d85') + `<rect x="59" y="83" width="11" height="4.5" rx="1.2" fill="#1f3d85"/>`,
    sma: () => body('#ffffff', '#dce2f0') + collar('#f2f4fa') + tie('#647084') + `<rect x="59" y="83" width="11" height="4.5" rx="1.2" fill="#647084"/>`,
    kuliah: () => body('#2f52b0', '#1d367a') + vInner('#ffffff') + lapels('#24418f') + `<path d="M22 85l10-10" stroke="#f5b82e" stroke-width="3.2" stroke-linecap="round"/><rect x="61" y="82" width="9" height="9" rx="2.2" fill="#ffd34d"/>`,
    wisuda: () => body('#1c1c32', '#0f0f1f') + vInner('#ffffff') + `<path d="M39 72q11 15 22 0l4.5 6.5q-15.5 19-31 0z" fill="#f0b024"/>`,
    guru: () => body('#a4562e', '#6e3619') + collar('#7a3d1e') + Array.from({ length: 9 }, (_, i) => `<circle cx="${20 + (i % 5) * 15}" cy="${86 + Math.floor(i / 5) * 9}" r="2.5" fill="#f5c66c" opacity=".88"/><circle cx="${27 + (i % 4) * 15}" cy="${91 + Math.floor(i / 4) * 6}" r="1.5" fill="#ffe7b8" opacity=".75"/>`).join(''),
    dokter: () => body('#ffffff', '#dbe3f2') + vInner('#6fa8e8') + lapels('#eef1f7') + `<path d="M39 74c-4.5 10-2 18 5 20M61 74c4.5 10 2 18-5 20" stroke="#525c6e" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="44" cy="95" r="3.4" fill="#9aa3b2" stroke="#525c6e" stroke-width="1"/>` + buttons(57),
    perawat: () => body('#7ac4da', '#4c99b0') + `<path d="M41 72l9 10 9-10" stroke="#4f9db5" stroke-width="2.6" fill="none"/><rect x="60" y="84" width="9" height="7" rx="1.5" fill="#fff"/><path d="M64.5 85.5v4M62.5 87.5h4" stroke="#e84f5b" stroke-width="1.6" stroke-linecap="round"/>`,
    insinyur: () => body('#3b5b8a', '#243c61') + `<path d="M26 79l12 25M74 79l-12 25" stroke="#ff9f1c" stroke-width="9"/><path d="M27 86h11M73 86h-11" stroke="#eef4fc" stroke-width="2.6"/>` + collar('#2c4670'),
    programmer: () => body('#1f6e6e', '#134a4a') + `<path d="M37 72q13 11 26 0v6.5q-13 9-26 0z" fill="#175454"/><path d="M45 81v12M55 81v12" stroke="#e8eef8" stroke-width="2" stroke-linecap="round"/><circle cx="45" cy="94" r="1.5" fill="#2ed3a0"/><circle cx="55" cy="94" r="1.5" fill="#2ed3a0"/>`,
    ilmuwan: () => body('#ffffff', '#dbe3f2') + vInner('#7b5cff') + lapels('#eef1f7') + `<rect x="59" y="81" width="8" height="12" rx="2" fill="#bfe8ff" stroke="#4a6fa5" stroke-width="1"/><path d="M61 81v-3M65 81v-2" stroke="#4a6fa5" stroke-width="1.4" stroke-linecap="round"/>`,
    petani: () => body('#6d8d3b', '#4d6626') + collar('#55702c') + `<path d="M26 86q24 8 48 0" stroke="#f5e6b8" stroke-width="5.5" fill="none" stroke-linecap="round"/>`,
    koki: () => body('#ffffff', '#dde2ee') + `<path d="M41 72l9 8.5 9-8.5" stroke="#d8dde8" stroke-width="2.6" fill="none"/>` + buttons(45, '#b8bfd0') + buttons(55, '#b8bfd0') + `<path d="M37 74q13 6.5 26 0" stroke="#e84f5b" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
    pilot: () => body('#1f2b56', '#131a38') + vInner('#ffffff') + tie('#1f2b56') + lapels('#172042') + `<path d="M19 80h11M70 80h11" stroke="#f0b024" stroke-width="2.6" stroke-linecap="round"/><path d="M59 86h9" stroke="#f0b024" stroke-width="2.2" stroke-linecap="round"/>`,
    astronot: () => body('#eaf0fa', '#c6d1e6') + `<rect x="58" y="83" width="11" height="8" rx="1.5" fill="#d92f2f"/><rect x="58" y="87" width="11" height="4" fill="#fff"/><circle cx="39" cy="88" r="4.4" fill="#4f88dc" stroke="#fff" stroke-width="1"/>`,
    atlet: () => body('#d92f2f', '#9c1b1b') + `<path d="M37 72q13 10 26 0" stroke="#fff" stroke-width="3.2" fill="none"/><text x="50" y="98" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" font-family="'Plus Jakarta Sans',sans-serif">7</text>`,
    seniman: () => body('#2c2c40', '#181826') + `<path d="M35 72q15 13 30 0l3 8q-18 13-36 0z" fill="#e8505b"/><path d="M60 80l6.5 21" stroke="#e8505b" stroke-width="5.5" stroke-linecap="round"/>`,
    pengusaha: () => body('#1f2b56', '#131a38') + vInner('#ffffff') + tie('#c4352b') + lapels('#172042') + `<path d="M63 82h7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
    musisi: () => body('#3f2c66', '#261942') + collar('#2c1f4a') + `<path d="M23 78l54 26" stroke="#a65a30" stroke-width="4.4" stroke-linecap="round"/><circle cx="68" cy="86" r="2.6" fill="#ffd34d"/>`,
  };

  const HAT = {
    sd: () => `<path d="M30 35c1-10.5 9.5-16.5 20-16.5s19 6 20 16.5z" fill="#d92f2f" stroke="${OUTLINE}" stroke-opacity=".28" stroke-width="1.2"/><path d="M50 33h22c3 0 3 4.2 0 4.2H50z" fill="#b31d1d"/><circle cx="50" cy="27" r="3.2" fill="#fff"/><circle cx="50" cy="27" r="1.5" fill="#f0b024"/>`,
    wisuda: () => `<path d="M21 27l29-11.5 29 11.5-29 11.5z" fill="#1c1c32" stroke="#3c3c66" stroke-width="1.2"/><path d="M36 31.5v8.5c0 2.2 6.2 4.2 14 4.2s14-2 14-4.2v-8.5l-14 6z" fill="#262644"/><path d="M50 27l21 6.5v13" stroke="#f0b024" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="71" cy="47.5" r="2.8" fill="#f0b024"/>`,
    insinyur: () => `<path d="M29 39c0-12.5 9.5-21.5 21-21.5s21 9 21 21.5z" fill="#ffc629" stroke="${OUTLINE}" stroke-opacity=".28" stroke-width="1.2"/><path d="M47 18.5h6v17h-6z" fill="#eea000"/><rect x="25" y="37" width="50" height="5.5" rx="2.7" fill="#eea000"/>`,
    programmer: () => `<path d="M28 50c0-16.5 9.5-28 22-28s22 11.5 22 28" stroke="#242438" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="23" y="44" width="9" height="14" rx="4.5" fill="#2ed3a0" stroke="${OUTLINE}" stroke-width="1.2"/><rect x="68" y="44" width="9" height="14" rx="4.5" fill="#2ed3a0" stroke="${OUTLINE}" stroke-width="1.2"/>`,
    ilmuwan: () => `<rect x="32" y="30" width="36" height="10" rx="5" fill="#bfe8ff" fill-opacity=".82" stroke="#4a6fa5" stroke-width="2"/><path d="M50 30v10" stroke="#4a6fa5" stroke-width="1.8"/><path d="M36 33h10" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`,
    petani: () => `<path d="M11 39L50 14l39 25c-11.5 4.2-25.5 6.4-39 6.4s-27.5-2.2-39-6.4z" fill="#e8c37c" stroke="#966c2a" stroke-width="1.2"/><path d="M23 37L50 19l27 18M35 41L50 21l15 20" stroke="#c59444" stroke-width="1.5" fill="none"/>`,
    koki: () => `<path d="M34 35c-7.5 0-9.5-11.5 0-13.5 0-9.5 13.5-11.5 16-4.2 5.2-7.3 17.5-2.1 15.5 4.2 9.5 2 7.5 13.5 0 13.5z" fill="#ffffff" stroke="#d0d6e6" stroke-width="1.4"/><rect x="34" y="31" width="32" height="7.5" rx="2" fill="#f0f2f8"/>`,
    pilot: () => `<path d="M29 36c0-9.5 9.5-15.5 21-15.5s21 6 21 15.5z" fill="#1f2b56"/><rect x="27" y="34" width="46" height="5.5" rx="2.5" fill="#121936"/><path d="M43 28h14M45.5 26l4.5 2.2 4.5-2.2" stroke="#f0b024" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    astronot: () => `<circle cx="50" cy="47" r="28" fill="#9fe2ff" fill-opacity=".22" stroke="#eaf0fa" stroke-width="5"/><path d="M32 32q9-8.5 20-9.5" stroke="#fff" stroke-opacity=".75" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
    atlet: () => `<rect x="30" y="33" width="40" height="6.5" rx="3.2" fill="#ffffff"/><rect x="30" y="33" width="40" height="2.4" rx="1.2" fill="#d92f2f"/>`,
    seniman: () => `<ellipse cx="46" cy="28" rx="21" ry="8" fill="#c4352b" stroke="${OUTLINE}" stroke-opacity=".25" stroke-width="1.2"/><circle cx="46" cy="20" r="2.6" fill="#9c261d"/>`,
    musisi: () => `<path d="M30 37c0-11.5 8.5-18.5 20-18.5s20 7 20 18.5z" fill="#7b4cf0"/><rect x="29" y="34" width="42" height="6.5" rx="3.2" fill="#6438d4"/><circle cx="50" cy="18" r="3.4" fill="#ffd34d"/>`,
  };

  Object.assign(OUTFIT, {
    jawa: () => body('#5a3a22', '#3a2414') + Array.from({ length: 7 }, (_, i) => `<path d="M${18 + i * 10} 80v24" stroke="#3a2414" stroke-width="2.4"/>`).join('') + collar('#3a2414') + buttons(50, '#f0b024'),
    sunda: () => body('#232334', '#141422') + `<path d="M39 71l11 11 11-11" stroke="#f2f4fa" stroke-width="3.2" fill="none"/><path d="M13 92h74" stroke="#c4352b" stroke-width="5.5"/>`,
    bali: () => body('#ffffff', '#dce2f0') + `<path d="M18 104l40-31 11 6.5-39 28.5z" fill="#f2c230"/>` + collar('#f2f4fa'),
    minang: () => body('#1c1c32', '#101020') + `<path d="M39 71l11 10 11-10" stroke="#f0b024" stroke-width="3.2" fill="none"/><path d="M22 90q28 8 56 0" stroke="#f0b024" stroke-width="2.6" fill="none"/><path d="M26 98q24 6 48 0" stroke="#c4352b" stroke-width="3.2" fill="none"/>`,
    batak: () => body('#2b2b40', '#181826') + `<path d="M28 74l44 30-10 4-42-28z" fill="#8e1b24"/><path d="M30 78l38 26M34 75l36 26" stroke="#f2f4fa" stroke-width="1.5" stroke-dasharray="3 3"/>` + collar('#1f1f2f'),
    dayak: () => body('#232334', '#141422') + `<path d="M24 86l10-8 10 8-10 8zM56 86l10-8 10 8-10 8z" fill="none" stroke="#f2f4fa" stroke-width="2.2"/><path d="M40 98l10-8 10 8" stroke="#d92f2f" stroke-width="2.6" fill="none"/><circle cx="50" cy="80" r="2.6" fill="#f0b024"/>`,
    bugis: () => body('#1f3d85', '#132659') + buttons(50, '#f0b024') + collar('#17306e') + `<path d="M13 96h74" stroke="#f0b024" stroke-width="2.2"/>`,
    papua: () => body('#c43b2c', '#8a2318') + `<path d="M20 86l8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6" stroke="#1c1c32" stroke-width="2.4" fill="none"/><path d="M30 74q6 20 26 30" stroke="#a0754a" stroke-width="4.2" fill="none"/><rect x="54" y="92" width="18" height="14" rx="4" fill="#b88a5a"/><path d="M56 96h14M56 100h14" stroke="#8a6440" stroke-width="1.3"/>`,
  });

  Object.assign(HAT, {
    jawa: () => `<path d="M29 40c0-12.5 9.5-20.5 21-20.5s21 8 21 20.5z" fill="#5a3a22"/><circle cx="69" cy="39" r="5.5" fill="#4a2e1a"/><g fill="#f0b024" opacity=".78"><circle cx="40" cy="29" r="1.5"/><circle cx="50" cy="25" r="1.5"/><circle cx="60" cy="29" r="1.5"/><circle cx="45" cy="34" r="1.3"/><circle cx="55" cy="34" r="1.3"/></g><path d="M29 39h42" stroke="#3a2414" stroke-width="2.2"/>`,
    sunda: () => `<path d="M29 39c0-12 9.5-19.5 21-19.5s21 7.5 21 19.5z" fill="#3a2a1a"/><path d="M44 21l6-10 6 10z" fill="#3a2a1a"/><path d="M33 31h34" stroke="#f0b024" stroke-width="1.6" stroke-dasharray="2 2"/>`,
    bali: () => `<path d="M29 39c1-11.5 9.5-18.5 21-18.5s20 7 21 18.5z" fill="#f5f5fa"/><path d="M44 25l6-12 6 12z" fill="#f5f5fa"/><path d="M31 35h38" stroke="#d4d8e8" stroke-width="2.2"/>`,
    minang: () => `<path d="M27 39c0-12.5 10.5-20.5 23-20.5s23 8 23 20.5z" fill="#8e1b24"/><path d="M27 39l-6-8.5 10.5 2.2M73 39l6-8.5-10.5 2.2" fill="#8e1b24" stroke="#8e1b24" stroke-width="3.2" stroke-linejoin="round"/><path d="M31 33h38" stroke="#f0b024" stroke-width="2.2"/>`,
    batak: () => `<rect x="29" y="30" width="42" height="8.5" rx="4.2" fill="#8e1b24"/><path d="M31 34.2h38" stroke="#f0b024" stroke-width="1.8" stroke-dasharray="3 2"/>`,
    dayak: () => `<rect x="29" y="31" width="42" height="7.5" rx="3.8" fill="#232334"/><path d="M33 34.8h34" stroke="#f0b024" stroke-width="1.8" stroke-dasharray="2 2"/><path d="M60 31c4-12 10-20 18-24-3 9-8 17-14 25z" fill="#f5f5fa"/><path d="M74 9l4-2-2 5z" fill="#1c1c32"/><path d="M64 31c6-8 12-12 20-14-5 6-10 11-16 15z" fill="#f5f5fa"/>`,
    bugis: () => `<path d="M29 39c0-11.5 9.5-18.5 21-18.5s21 7 21 18.5z" fill="#1f3d85"/><path d="M50 21l13 6" stroke="#f0b024" stroke-width="2.2"/><path d="M29 37h42" stroke="#f0b024" stroke-width="2.2"/>`,
  });

  const GLASSES = { guru: 1 };

  /* ---------- Sahabat satwa Indonesia (8 karakter ekspresif ala Duolingo) ---------- */
  const aEyes = (y, x1, x2, r) => {
    const rad = r || 4.8;
    return `<circle cx="${x1}" cy="${y}" r="${rad}" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.4"/>
      <circle cx="${x2}" cy="${y}" r="${rad}" fill="#ffffff" stroke="${OUTLINE}" stroke-width="1.4"/>
      <circle cx="${x1 + 0.4}" cy="${y + 0.3}" r="${(rad * 0.62).toFixed(1)}" fill="${OUTLINE}"/>
      <circle cx="${x2 + 0.4}" cy="${y + 0.3}" r="${(rad * 0.62).toFixed(1)}" fill="${OUTLINE}"/>
      <circle cx="${x1 + 1.5}" cy="${y - 1.3}" r="${(rad * 0.28).toFixed(1)}" fill="#ffffff"/>
      <circle cx="${x2 + 1.5}" cy="${y - 1.3}" r="${(rad * 0.28).toFixed(1)}" fill="#ffffff"/>`;
  };
  const aBlush = y => `<ellipse cx="32" cy="${y}" rx="4.5" ry="2.6" fill="#ff84a0" opacity=".58"/><ellipse cx="68" cy="${y}" rx="4.5" ry="2.6" fill="#ff84a0" opacity=".58"/>`;

  const ANIMAL = {
    komodo: () => `<path d="M11 104c2-21 19-31 39-31s37 10 39 31z" fill="#63823f" stroke="${OUTLINE}" stroke-opacity=".3" stroke-width="1.5"/>
      <path d="M38 74l12 9 12-9" fill="#9bc264" opacity=".6"/>
      <path d="M21 52c0-19 12.5-31 29-31s29 12 29 31c0 15-12.5 25-29 25S21 67 21 52z" fill="#7ba14e" stroke="${OUTLINE}" stroke-opacity=".35" stroke-width="1.6"/>
      <ellipse cx="50" cy="60" rx="18" ry="12" fill="#94ba62"/>
      <path d="M35 61q15 8 30 0" stroke="#425c28" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M48 64l2 7 2-7" fill="#ff5a6e" stroke="#8f1e2c" stroke-width="1" stroke-linejoin="round"/>
      ${aEyes(42, 37, 63, 5.2)}
      <path d="M32 34q5-3 10 0M58 34q5-3 10 0" stroke="#425c28" stroke-width="2" fill="none" stroke-linecap="round"/>
      <g fill="#577535">${[[31, 28], [44, 24], [58, 25], [69, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2"/>`).join('')}</g>`,

    orangutan: () => `<path d="M11 104c2-21 19-31 39-31s37 10 39 31z" fill="#bf5b24" stroke="${OUTLINE}" stroke-opacity=".3" stroke-width="1.5"/>
      <circle cx="50" cy="48" r="29" fill="#d1692d" stroke="${OUTLINE}" stroke-opacity=".35" stroke-width="1.6"/>
      <path d="M26 28q-7-9 2-13M74 28q7-9-2-13" stroke="#d1692d" stroke-width="6.5" stroke-linecap="round"/>
      <ellipse cx="50" cy="54" rx="20" ry="18" fill="#f4cea8"/>
      <path d="M35 42q15-4 30 0" stroke="#8a421b" stroke-width="2" fill="none" opacity=".4"/>
      ${aEyes(47, 41, 59, 4.8)}
      <path d="M41 62q9 7 18 0" stroke="#6d3113" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <circle cx="46.5" cy="55.5" r="1.4" fill="#6d3113"/><circle cx="53.5" cy="55.5" r="1.4" fill="#6d3113"/>
      ${aBlush(56)}`,

    harimau: () => `<path d="M11 104c2-21 19-31 39-31s37 10 39 31z" fill="#eb8226" stroke="${OUTLINE}" stroke-opacity=".3" stroke-width="1.5"/>
      <circle cx="26" cy="27" r="9.5" fill="#eb8226" stroke="${OUTLINE}" stroke-opacity=".3" stroke-width="1.4"/>
      <circle cx="74" cy="27" r="9.5" fill="#eb8226" stroke="${OUTLINE}" stroke-opacity=".3" stroke-width="1.4"/>
      <circle cx="26" cy="27" r="4.8" fill="#ffe1c4"/><circle cx="74" cy="27" r="4.8" fill="#ffe1c4"/>
      <circle cx="50" cy="50" r="28" fill="#f58f2e" stroke="${OUTLINE}" stroke-opacity=".35" stroke-width="1.6"/>
      <path d="M50 22v11M39 24l3.5 9M61 24l-3.5 9M22 46h9M22 54h8M78 46h-9M78 54h-8" stroke="#241812" stroke-width="3.2" stroke-linecap="round"/>
      <ellipse cx="50" cy="61" rx="16.5" ry="12" fill="#fff8ee"/>
      ${aEyes(45, 39, 61, 5)}
      <path d="M45.5 55.5l4.5 3.8 4.5-3.8z" fill="#241812"/>
      <path d="M50 59v4.5M43 64q7 5 14 0" stroke="#241812" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,

    gajah: () => `<path d="M11 104c2-21 19-31 39-31s37 10 39 31z" fill="#8992a6" stroke="${OUTLINE}" stroke-opacity=".3" stroke-width="1.5"/>
      <ellipse cx="20" cy="48" rx="17" ry="21" fill="#98a1b5" stroke="${OUTLINE}" stroke-opacity=".28" stroke-width="1.4"/>
      <ellipse cx="80" cy="48" rx="17" ry="21" fill="#98a1b5" stroke="${OUTLINE}" stroke-opacity=".28" stroke-width="1.4"/>
      <ellipse cx="20" cy="48" rx="9.5" ry="13.5" fill="#f5bcc8" opacity=".72"/>
      <ellipse cx="80" cy="48" rx="9.5" ry="13.5" fill="#f5bcc8" opacity=".72"/>
      <circle cx="50" cy="46" r="24" fill="#a8b1c4" stroke="${OUTLINE}" stroke-opacity=".32" stroke-width="1.5"/>
      <path d="M50 56c0 13-2.5 21-9 27" stroke="#a8b1c4" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M50 56c0 13-2.5 21-9 27" stroke="#858fa3" stroke-width="2" fill="none" stroke-linecap="round" opacity=".5"/>
      ${aEyes(43, 40, 60, 4.8)}${aBlush(52)}`,

    cendrawasih: () => `<path d="M13 104c4-15 15-25 37-25s33 10 37 25z" fill="#5e3a20" stroke="${OUTLINE}" stroke-opacity=".3" stroke-width="1.5"/>
      <path d="M18 100c-9-21-6-42 5-58 0 21 4 38 13 52zM82 100c9-21 6-42-5-58 0 21-4 38-13 52z" fill="#ffd34d" stroke="#d4930c" stroke-width="1"/>
      <circle cx="50" cy="46" r="23" fill="#704426" stroke="${OUTLINE}" stroke-opacity=".35" stroke-width="1.5"/>
      <path d="M29 38c7-13 35-13 42 0-13-4.5-29-4.5-42 0z" fill="#ffd34d"/>
      <ellipse cx="50" cy="68" rx="16" ry="7.5" fill="#2ed3a0"/>
      ${aEyes(44, 41, 59, 4.6)}
      <path d="M45 50l5 8.5 5-8.5z" fill="#e2e8f0" stroke="#7f8ea3" stroke-width="1" stroke-linejoin="round"/>`,

    tarsius: () => `<path d="M11 104c2-21 19-31 39-31s37 10 39 31z" fill="#9c7552" stroke="${OUTLINE}" stroke-opacity=".3" stroke-width="1.5"/>
      <ellipse cx="23" cy="29" rx="10.5" ry="13.5" fill="#b38c68" stroke="${OUTLINE}" stroke-opacity=".28" stroke-width="1.4"/>
      <ellipse cx="77" cy="29" rx="10.5" ry="13.5" fill="#b38c68" stroke="${OUTLINE}" stroke-opacity=".28" stroke-width="1.4"/>
      <ellipse cx="23" cy="29" rx="5.5" ry="8.5" fill="#f4bfa6"/><ellipse cx="77" cy="29" rx="5.5" ry="8.5" fill="#f4bfa6"/>
      <circle cx="50" cy="50" r="26" fill="#bd956f" stroke="${OUTLINE}" stroke-opacity=".35" stroke-width="1.5"/>
      <circle cx="38" cy="47" r="11.5" fill="#f8e8b0" stroke="${OUTLINE}" stroke-width="1.5"/>
      <circle cx="62" cy="47" r="11.5" fill="#f8e8b0" stroke="${OUTLINE}" stroke-width="1.5"/>
      <circle cx="38" cy="47" r="7.8" fill="#1b1446"/><circle cx="62" cy="47" r="7.8" fill="#1b1446"/>
      <circle cx="41" cy="43.5" r="2.8" fill="#fff"/><circle cx="65" cy="43.5" r="2.8" fill="#fff"/>
      <circle cx="36" cy="50" r="1.2" fill="#fff" opacity=".8"/><circle cx="60" cy="50" r="1.2" fill="#fff" opacity=".8"/>
      <path d="M46 61q4 4 8 0" stroke="#5a3a22" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,

    jalak: () => `<path d="M13 104c4-17 17-27 37-27s33 10 37 27z" fill="#f7f9ff" stroke="${OUTLINE}" stroke-opacity=".28" stroke-width="1.5"/>
      <path d="M15 96c2-10 8-16 14-18M85 96c-2-10-8-16-14-18" stroke="#1c1c32" stroke-width="5.5" stroke-linecap="round"/>
      <circle cx="50" cy="48" r="24.5" fill="#ffffff" stroke="${OUTLINE}" stroke-opacity=".28" stroke-width="1.5"/>
      <path d="M43 26c0-11 6.5-17 9-19 0 8.5 2 13 6.5 19z" fill="#ffffff" stroke="#d0d8ea" stroke-width="1.5"/>
      <ellipse cx="39" cy="46.5" rx="8.5" ry="6.5" fill="#2a6fe0"/><ellipse cx="61" cy="46.5" rx="8.5" ry="6.5" fill="#2a6fe0"/>
      ${aEyes(46.5, 39, 61, 4.3)}
      <path d="M43.5 55.5l6.5 10 6.5-10z" fill="#dfd5b8" stroke="#8a7f60" stroke-width="1.1" stroke-linejoin="round"/>`,

    badak: () => `<path d="M11 104c2-21 19-31 39-31s37 10 39 31z" fill="#7c7e90" stroke="${OUTLINE}" stroke-opacity=".3" stroke-width="1.5"/>
      <circle cx="29" cy="26" r="6.5" fill="#8c8ea0"/><circle cx="71" cy="26" r="6.5" fill="#8c8ea0"/>
      <ellipse cx="50" cy="50" rx="26.5" ry="24.5" fill="#9294a6" stroke="${OUTLINE}" stroke-opacity=".35" stroke-width="1.5"/>
      <path d="M50 53c-4.5-11-2-22 4.5-28 2.2 10.5 2 19-4.5 28z" fill="#efe9d6" stroke="#8f8872" stroke-width="1.2"/>
      <ellipse cx="50" cy="65" rx="16" ry="9.5" fill="#a8aab9"/>
      ${aEyes(43, 35, 65, 4.4)}
      <path d="M43 66q7 5 14 0" stroke="#454758" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  };

  function svg(cfg, size) {
    cfg = cfg || {};
    if (ANIMAL[cfg.role]) {
      const s0 = size ? `width="${size}" height="${size}"` : 'width="100%" height="100%"';
      return `<svg class="ava-char ava-animal" ${s0} viewBox="0 0 100 100" aria-hidden="true">${ANIMAL[cfg.role]()}</svg>`;
    }
    const role = OUTFIT[cfg.role] ? cfg.role : 'sma';
    const hair = ['short', 'long', 'hijab'].includes(cfg.hair) ? cfg.hair : 'short';
    const si = Math.max(0, Math.min(3, cfg.skin | 0));
    const skin = SKIN[si], sh = SKIN_SH[si];
    const hij = HIJAB[role] || '#2f52b0';
    const hijabDark = '#00000028';
    const fId = gid('af');

    const back = hair === 'long'
      ? `<path d="M27 46c0-18 10-28 23-28s23 10 23 28v25c-7 4-13 5.5-23 5.5s-16-1.5-23-5.5z" fill="${HAIR}"/>`
      : hair === 'hijab'
        ? `<path d="M25 48c0-19 11.5-30 25-30s25 11 25 30v17c0 6-10.5 12-25 12s-25-6-25-12z" fill="${hij}" stroke="${OUTLINE}" stroke-opacity=".22" stroke-width="1.3"/>`
        : '';

    const hijabDrape = hair === 'hijab'
      ? `<path d="M23 70c6.5 8.5 16 13.5 27 13.5s20.5-5 27-13.5l2 10.5c-6.5 8-16.5 12.5-29 12.5s-22.5-4.5-29-12.5z" fill="${hij}"/><path d="M23 70c6.5 8.5 16 13.5 27 13.5s20.5-5 27-13.5" stroke="${hijabDark}" stroke-width="1.8" fill="none"/><circle cx="50" cy="76" r="2.2" fill="#ffd34d"/>`
      : '';

    const ears = hair === 'hijab'
      ? ''
      : `<ellipse cx="31.5" cy="49" rx="3.8" ry="5.4" fill="${sh}"/><ellipse cx="68.5" cy="49" rx="3.8" ry="5.4" fill="${sh}"/>`;

    const front = hair === 'hijab'
      ? `<path d="M30 44c1-13.5 9.5-20.5 20-20.5s19 7 20 20.5c-4.5-6.5-11.5-9.5-20-9.5s-15.5 3-20 9.5z" fill="${hij}"/><path d="M30 44c0 9.5 2 16.5 6.5 21.5M70 44c0 9.5-2 16.5-6.5 21.5" stroke="${hij}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`
      : hair === 'long'
        ? `<path d="M31 46c-1-16 8.5-25 19-25 12.5 0 20 8.5 19 24-4.5-7.5-11.5-10.5-19-10.5-8.5 0-14.5 4-19 11.5z" fill="${HAIR}"/><path d="M37 29q8-5 17-3.5" stroke="${HAIR_HI}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
        : `<path d="M31 45c-2-16 8.5-25 19-25 13.5 0 21 9.5 19 24-3-5.5-7.5-8.5-11.5-9.5 1 2 1 4 0 5.5-6.5-5.5-14.5-6.5-21-2-2 2-4 4.5-5.5 7z" fill="${HAIR}"/><path d="M37 28q8-5 16-3" stroke="${HAIR_HI}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

    const glasses = GLASSES[role]
      ? `<g fill="none" stroke="#3a2a1a" stroke-width="1.8"><circle cx="42.5" cy="49" r="5.6"/><circle cx="57.5" cy="49" r="5.6"/><path d="M48.1 49h3.8"/></g>`
      : '';

    const face = `
      <path d="M37.5 42.5q5-2.6 10 0M52.5 42.5q5-2.6 10 0" stroke="${HAIR}" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".82"/>
      <ellipse cx="42.5" cy="49" rx="3.8" ry="4.2" fill="#ffffff"/>
      <ellipse cx="57.5" cy="49" rx="3.8" ry="4.2" fill="#ffffff"/>
      <circle cx="42.7" cy="49.3" r="2.5" fill="#1b1446"/>
      <circle cx="57.7" cy="49.3" r="2.5" fill="#1b1446"/>
      <circle cx="43.6" cy="48.1" r="1" fill="#ffffff"/>
      <circle cx="58.6" cy="48.1" r="1" fill="#ffffff"/>
      <path d="M49 52.5q1 1.6 2 0" stroke="${sh}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="M44.5 57.5q5.5 4.8 11 0" stroke="#8a3828" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="37.5" cy="55.5" rx="3.6" ry="2.2" fill="#ff849c" opacity=".5"/>
      <ellipse cx="62.5" cy="55.5" rx="3.6" ry="2.2" fill="#ff849c" opacity=".5"/>`;

    const s = size ? `width="${size}" height="${size}"` : 'width="100%" height="100%"';
    return `<svg class="ava-char" ${s} viewBox="0 0 100 100" aria-hidden="true">
      <defs><radialGradient id="${fId}" cx="40%" cy="32%"><stop offset="0" stop-color="${skin}"/><stop offset="1" stop-color="${sh}" stop-opacity=".35"/></radialGradient></defs>
      ${back}
      <rect x="43" y="60" width="14" height="16" rx="6" fill="${sh}"/>
      ${OUTFIT[role]()}
      ${hijabDrape}
      ${ears}
      <ellipse cx="50" cy="47.5" rx="18" ry="20" fill="${skin}" stroke="${sh}" stroke-opacity=".45" stroke-width="1.2"/>
      <ellipse cx="50" cy="47.5" rx="18" ry="20" fill="url(#${fId})" opacity=".35"/>
      ${front}${face}${glasses}
      ${HAT[role] && !(hair === 'hijab' && ADAT_HEAD[role]) ? HAT[role]() : ''}
    </svg>`;
  }

  const isAnimal = r => !!ANIMAL[r];
  const animals = () => ROLES.filter(r => r.group === 'hewan');
  window.Avatars = { svg, ROLES, HAIRS, SKIN, isAnimal, animals };
})();
