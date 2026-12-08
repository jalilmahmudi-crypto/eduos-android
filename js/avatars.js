/* Kunang — Avatar karakter: jenjang sekolah (SD → wisuda) dan profesi.
   Tiap karakter bisa diberi gaya rambut (pendek / panjang / hijab) dan warna kulit.
   Digambar transparan agar latar gradien avatar (Icons.AVATARS) tetap terlihat.
   Pemakaian: Avatars.svg({ role: 'sma', hair: 'hijab', skin: 1 }) */
(function () {
  const SKIN = ['#f7d7bd', '#e9b892', '#c98e66', '#8d5a3b'];
  const SKIN_SH = ['#e9bfa0', '#d49d76', '#ad7550', '#704429'];
  const HAIR = '#2b1d16';
  const HIJAB = { jawa: '#5a3a22', sunda: '#1f1f2a', bali: '#f4f4f4', minang: '#8a1c1c', batak: '#8a1c1c', dayak: '#1f1f2a', bugis: '#1f3a7a', papua: '#c0392b', sd: '#ffffff', smp: '#ffffff', sma: '#ffffff', kuliah: '#2f4fa8', wisuda: '#1b1b2e', guru: '#8a4b2a', dokter: '#5b8dd6', perawat: '#ffffff', insinyur: '#2b2b3d', programmer: '#2b2b3d', ilmuwan: '#4f6b8a', petani: '#6d8b3a', koki: '#ffffff', pilot: '#1f2a52', astronot: '#ffffff', atlet: '#c0392b', seniman: '#7b4cf0', pengusaha: '#1f2a52', musisi: '#3a2a5a' };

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

  /* ---------- Bagian tubuh ---------- */
  const body = c => `<path d="M10 104c0-21 17-33 40-33s40 12 40 33z" fill="${c}"/>`;
  const collar = (c = '#fff') => `<path d="M40 72l10 10 10-10-4-3-6 6-6-6z" fill="${c}"/>`;
  const tie = c => `<path d="M50 80l-3 3 3 16 3-16z" fill="${c}"/><path d="M47.5 78h5l-1 3h-3z" fill="${c}"/>`;
  const vInner = (c = '#fff') => `<path d="M41 72l9 24 9-24z" fill="${c}"/>`;
  const lapels = c => `<path d="M41 72l9 24-12-6zM59 72l-9 24 12-6z" fill="${c}"/>`;
  const buttons = (x, c = '#d9d9e6') => `<circle cx="${x}" cy="86" r="1.6" fill="${c}"/><circle cx="${x}" cy="94" r="1.6" fill="${c}"/>`;

  const OUTFIT = {
    sd: () => body('#ffffff') + collar('#f2f2f7') + tie('#d62f2f') + `<rect x="58" y="84" width="10" height="4" rx="1" fill="#d62f2f" opacity=".85"/>`,
    smp: () => body('#ffffff') + collar('#f2f2f7') + tie('#1f3a7a') + `<rect x="58" y="84" width="11" height="4" rx="1" fill="#1f3a7a" opacity=".8"/>`,
    sma: () => body('#ffffff') + collar('#f2f2f7') + tie('#6b7280') + `<rect x="58" y="84" width="11" height="4" rx="1" fill="#6b7280" opacity=".8"/>`,
    kuliah: () => body('#2f4fa8') + vInner('#ffffff') + lapels('#26408a') + `<path d="M22 84l10-10" stroke="#e0a020" stroke-width="3" stroke-linecap="round"/><rect x="62" y="82" width="8" height="8" rx="2" fill="#ffd34d"/>`,
    wisuda: () => body('#1b1b2e') + vInner('#ffffff') + `<path d="M40 73q10 14 20 0l4 6q-14 18-28 0z" fill="#e0a020"/>`,
    guru: () => body('#a0552e') + collar('#7a3d1e') + Array.from({ length: 9 }, (_, i) => `<circle cx="${20 + (i % 5) * 15}" cy="${86 + Math.floor(i / 5) * 9}" r="2.4" fill="#f2c46d" opacity=".8"/><circle cx="${27 + (i % 4) * 15}" cy="${91 + Math.floor(i / 4) * 6}" r="1.4" fill="#ffe7b8" opacity=".7"/>`).join(''),
    dokter: () => body('#ffffff') + vInner('#6fa8e8') + lapels('#eef1f7') + `<path d="M40 74c-4 10-2 18 4 20M60 74c4 10 2 18-4 20" stroke="#6b7280" stroke-width="2" fill="none"/><circle cx="44" cy="95" r="3" fill="#9aa3b2"/>` + buttons(57),
    perawat: () => body('#7ec4d9') + `<path d="M42 72l8 10 8-10" stroke="#5aa8bf" stroke-width="2.5" fill="none"/><rect x="60" y="84" width="8" height="6" rx="1" fill="#fff"/><path d="M64 85v4M62 87h4" stroke="#e8505b" stroke-width="1.4"/>`,
    insinyur: () => body('#3b5b8a') + `<path d="M26 80l12 24M74 80l-12 24" stroke="#ff9f1c" stroke-width="9"/><path d="M27 86l11 0M73 86l-11 0" stroke="#e8eef8" stroke-width="2.5"/>` + collar('#2c4670'),
    programmer: () => body('#1f6b6b') + `<path d="M38 72q12 10 24 0v6q-12 9-24 0z" fill="#185656"/><path d="M45 80v12M55 80v12" stroke="#e8eef8" stroke-width="1.8" stroke-linecap="round"/>`,
    ilmuwan: () => body('#ffffff') + vInner('#7b5cff') + lapels('#eef1f7') + `<rect x="59" y="82" width="7" height="10" rx="1.5" fill="#cfe9ff"/><path d="M61 82v-3M64 82v-2" stroke="#4a6fa5" stroke-width="1.4"/>`,
    petani: () => body('#6d8b3a') + collar('#58722c') + `<path d="M28 86q22 8 44 0" stroke="#f2e3b3" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    koki: () => body('#ffffff') + `<path d="M42 72l8 8 8-8" stroke="#e1e4ee" stroke-width="2.5" fill="none"/>` + buttons(45, '#c7cbd8') + buttons(55, '#c7cbd8') + `<path d="M38 74q12 6 24 0" stroke="#e8505b" stroke-width="3" fill="none"/>`,
    pilot: () => body('#1f2a52') + vInner('#ffffff') + tie('#1f2a52') + lapels('#18213f') + `<path d="M20 80h10M70 80h10" stroke="#e0a020" stroke-width="2.4"/><path d="M60 86h8" stroke="#e0a020" stroke-width="2"/>`,
    astronot: () => body('#e8eef8') + `<rect x="58" y="84" width="10" height="7" rx="1" fill="#d62f2f"/><rect x="58" y="87.5" width="10" height="3.5" fill="#fff"/><circle cx="40" cy="88" r="4" fill="#5b8dd6"/>`,
    atlet: () => body('#d62f2f') + `<path d="M38 72q12 9 24 0" stroke="#fff" stroke-width="3" fill="none"/><text x="50" y="98" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="sans-serif">7</text>`,
    seniman: () => body('#2b2b3d') + `<path d="M36 72q14 12 28 0l3 8q-17 12-34 0z" fill="#e8505b"/><path d="M60 80l6 20" stroke="#e8505b" stroke-width="5" stroke-linecap="round"/>`,
    pengusaha: () => body('#1f2a52') + vInner('#ffffff') + tie('#c0392b') + lapels('#18213f') + `<path d="M64 82l5 0" stroke="#fff" stroke-width="2"/>`,
    musisi: () => body('#3a2a5a') + collar('#2c1f47') + `<path d="M24 78l52 26" stroke="#a0552e" stroke-width="4"/><circle cx="68" cy="86" r="2.4" fill="#ffd34d"/>`,
  };

  /* Topi / aksesori kepala (digambar di atas rambut/hijab). */
  const HAT = {
    sd: () => `<path d="M31 36c1-10 9-16 19-16s18 6 19 16z" fill="#d62f2f"/><path d="M50 34h21c3 0 3 4 0 4H50z" fill="#b51f1f"/><circle cx="50" cy="28" r="3" fill="#fff"/><circle cx="50" cy="28" r="1.4" fill="#e0a020"/>`,
    wisuda: () => `<path d="M22 28l28-11 28 11-28 11z" fill="#1b1b2e"/><path d="M36 32v8c0 2 6 4 14 4s14-2 14-4v-8l-14 6z" fill="#262640"/><path d="M50 28l20 6v12" stroke="#e0a020" stroke-width="1.8" fill="none"/><circle cx="70" cy="47" r="2.4" fill="#e0a020"/>`,
    insinyur: () => `<path d="M30 40c0-12 9-21 20-21s20 9 20 21z" fill="#ffc21f"/><path d="M47 20h6v16h-6z" fill="#f0a500"/><rect x="26" y="38" width="48" height="5" rx="2.5" fill="#f0a500"/>`,
    programmer: () => `<path d="M29 50c0-16 9-27 21-27s21 11 21 27" stroke="#2b2b3d" stroke-width="4.5" fill="none" stroke-linecap="round"/><rect x="25" y="45" width="8" height="13" rx="4" fill="#2ed3a0"/><rect x="67" y="45" width="8" height="13" rx="4" fill="#2ed3a0"/>`,
    ilmuwan: () => `<rect x="33" y="31" width="34" height="9" rx="4.5" fill="#bfe8ff" stroke="#4a6fa5" stroke-width="1.8"/><path d="M50 31v9" stroke="#4a6fa5" stroke-width="1.5"/>`,
    petani: () => `<path d="M12 40L50 15l38 25c-11 4-25 6-38 6s-27-2-38-6z" fill="#e5c07b"/><path d="M24 38L50 20l26 18M36 42L50 22l14 20" stroke="#c99a4a" stroke-width="1.4" fill="none"/>`,
    koki: () => `<path d="M35 36c-7 0-9-11 0-13 0-9 13-11 15-4 5-7 17-2 15 4 9 2 7 13 0 13z" fill="#ffffff"/><rect x="35" y="32" width="30" height="7" rx="1.5" fill="#f2f2f7"/>`,
    pilot: () => `<path d="M30 37c0-9 9-15 20-15s20 6 20 15z" fill="#1f2a52"/><rect x="28" y="35" width="44" height="5" rx="2" fill="#141b36"/><path d="M44 29h12M46 27l4 2 4-2" stroke="#e0a020" stroke-width="1.8" fill="none"/>`,
    astronot: () => `<circle cx="50" cy="47" r="27" fill="#9fe2ff" fill-opacity=".18" stroke="#e8eef8" stroke-width="5"/><path d="M33 33q8-8 18-9" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    atlet: () => `<rect x="31" y="34" width="38" height="6" rx="3" fill="#ffffff"/><rect x="31" y="34" width="38" height="2" rx="1" fill="#d62f2f"/>`,
    seniman: () => `<ellipse cx="46" cy="29" rx="20" ry="7.5" fill="#c0392b"/><circle cx="46" cy="21.5" r="2.4" fill="#a02e22"/>`,
    musisi: () => `<path d="M31 38c0-11 8-18 19-18s19 7 19 18z" fill="#7b4cf0"/><rect x="30" y="35" width="40" height="6" rx="3" fill="#6a3ed6"/><circle cx="50" cy="19" r="3" fill="#ffd34d"/>`,
  };
  // Pakaian adat (sehari-hari/upacara, digambar sederhana & hormat).
  Object.assign(OUTFIT, {
    jawa: () => body('#5a3a22') + Array.from({ length: 7 }, (_, i) => `<path d="M${18 + i * 10} 80v24" stroke="#3a2414" stroke-width="2.2"/>`).join('') + collar('#3a2414') + buttons(50, '#e0a020'),
    sunda: () => body('#1f1f2a') + `<path d="M40 72l10 10 10-10" stroke="#f2f2f7" stroke-width="3" fill="none"/><path d="M14 92h72" stroke="#c0392b" stroke-width="5"/>`,
    bali: () => body('#ffffff') + `<path d="M18 104l40-30 10 6-38 28z" fill="#f2c230"/>` + collar('#f2f2f7'),
    minang: () => body('#1b1b2e') + `<path d="M40 72l10 9 10-9" stroke="#e0a020" stroke-width="3" fill="none"/><path d="M22 90q28 8 56 0" stroke="#e0a020" stroke-width="2.4" fill="none"/><path d="M26 98q24 6 48 0" stroke="#c0392b" stroke-width="3" fill="none"/>`,
    batak: () => body('#2b2b3d') + `<path d="M28 74l44 30-10 4-42-28z" fill="#8a1c1c"/><path d="M30 78l38 26M34 75l36 26" stroke="#f2f2f7" stroke-width="1.4" stroke-dasharray="3 3"/>` + collar('#1f1f2a'),
    dayak: () => body('#1f1f2a') + `<path d="M24 86l10-8 10 8-10 8zM56 86l10-8 10 8-10 8z" fill="none" stroke="#f2f2f7" stroke-width="2"/><path d="M40 98l10-8 10 8" stroke="#d62f2f" stroke-width="2.4" fill="none"/><circle cx="50" cy="80" r="2.4" fill="#e0a020"/>`,
    bugis: () => body('#1f3a7a') + buttons(50, '#e0a020') + collar('#18306a') + `<path d="M14 96h72" stroke="#e0a020" stroke-width="2"/>`,
    papua: () => body('#c0392b') + `<path d="M20 86l8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6" stroke="#1b1b2e" stroke-width="2.2" fill="none"/><path d="M30 74q6 20 26 30" stroke="#a0754a" stroke-width="4" fill="none"/><rect x="54" y="92" width="18" height="14" rx="4" fill="#b88a5a"/><path d="M56 96h14M56 100h14" stroke="#8a6440" stroke-width="1.2"/>`,
  });
  Object.assign(HAT, {
    jawa: () => `<path d="M30 41c0-12 9-20 20-20s20 8 20 20z" fill="#5a3a22"/><circle cx="68" cy="40" r="5" fill="#4a2e1a"/><g fill="#e0a020" opacity=".7"><circle cx="40" cy="30" r="1.4"/><circle cx="50" cy="26" r="1.4"/><circle cx="60" cy="30" r="1.4"/><circle cx="45" cy="35" r="1.2"/><circle cx="55" cy="35" r="1.2"/></g><path d="M30 40h40" stroke="#3a2414" stroke-width="2"/>`,
    sunda: () => `<path d="M30 40c0-12 9-19 20-19s20 7 20 19z" fill="#3a2a1a"/><path d="M44 22l6-10 6 10z" fill="#3a2a1a"/><path d="M34 32h32" stroke="#e0a020" stroke-width="1.4" stroke-dasharray="2 2"/>`,
    bali: () => `<path d="M30 40c1-11 9-18 20-18s19 7 20 18z" fill="#f4f4f4"/><path d="M44 26l6-12 6 12z" fill="#f4f4f4"/><path d="M32 36h36" stroke="#d9d9e6" stroke-width="2"/>`,
    minang: () => `<path d="M28 40c0-12 10-20 22-20s22 8 22 20z" fill="#8a1c1c"/><path d="M28 40l-6-8 10 2M72 40l6-8-10 2" fill="#8a1c1c" stroke="#8a1c1c" stroke-width="3" stroke-linejoin="round"/><path d="M32 34h36" stroke="#e0a020" stroke-width="2"/>`,
    batak: () => `<rect x="30" y="31" width="40" height="8" rx="4" fill="#8a1c1c"/><path d="M32 35h36" stroke="#e0a020" stroke-width="1.6" stroke-dasharray="3 2"/>`,
    dayak: () => `<rect x="30" y="32" width="40" height="7" rx="3.5" fill="#1f1f2a"/><path d="M34 35.5h32" stroke="#e0a020" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M60 32c4-12 10-20 18-24-3 9-8 17-14 25z" fill="#f2f2f2"/><path d="M74 10l4-2-2 5z" fill="#1b1b2e"/><path d="M64 32c6-8 12-12 20-14-5 6-10 11-16 15z" fill="#f2f2f2"/>`,
    bugis: () => `<path d="M30 40c0-11 9-18 20-18s20 7 20 18z" fill="#1f3a7a"/><path d="M50 22l12 6" stroke="#e0a020" stroke-width="2"/><path d="M30 38h40" stroke="#e0a020" stroke-width="2"/>`,
  });
  const GLASSES = { guru: 1, ilmuwan: 0, pengusaha: 0 };

  /* ---------- Hewan khas Indonesia (wajah penuh) ---------- */
  const eyes = (y, x1, x2, r) => `<circle cx="${x1}" cy="${y}" r="${r || 3.4}" fill="#1b1446"/><circle cx="${x2}" cy="${y}" r="${r || 3.4}" fill="#1b1446"/><circle cx="${x1 + 1.1}" cy="${y - 1.2}" r="1.1" fill="#fff"/><circle cx="${x2 + 1.1}" cy="${y - 1.2}" r="1.1" fill="#fff"/>`;
  const blush = y => `<ellipse cx="34" cy="${y}" rx="4" ry="2.4" fill="#ff8fa0" opacity=".5"/><ellipse cx="66" cy="${y}" rx="4" ry="2.4" fill="#ff8fa0" opacity=".5"/>`;
  const ANIMAL = {
    komodo: () => `<path d="M12 104c2-20 18-30 38-30s36 10 38 30z" fill="#6f8a4a"/><path d="M22 52c0-18 12-30 28-30s28 12 28 30c0 14-12 24-28 24S22 66 22 52z" fill="#7e9a55"/><path d="M26 58q24 10 48 0" stroke="#4f6a35" stroke-width="2.4" fill="none"/><path d="M48 66l2 6 2-6" stroke="#e8505b" stroke-width="2" fill="none"/>${eyes(42, 38, 62)}<g fill="#5f7a42">${[[32, 30], [44, 26], [58, 27], [68, 33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g>`,
    orangutan: () => `<path d="M12 104c2-20 18-30 38-30s36 10 38 30z" fill="#c4602a"/><circle cx="50" cy="48" r="28" fill="#c9652c"/><path d="M28 30q-6-8 2-12M72 30q6-8-2-12" stroke="#c9652c" stroke-width="6" stroke-linecap="round"/><ellipse cx="50" cy="54" rx="19" ry="17" fill="#f0c8a0"/>${eyes(48, 42, 58)}<path d="M42 62q8 6 16 0" stroke="#7a3a1a" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="47" cy="56" r="1.2" fill="#7a3a1a"/><circle cx="53" cy="56" r="1.2" fill="#7a3a1a"/>`,
    harimau: () => `<path d="M12 104c2-20 18-30 38-30s36 10 38 30z" fill="#e8832a"/><circle cx="28" cy="28" r="9" fill="#e8832a"/><circle cx="72" cy="28" r="9" fill="#e8832a"/><circle cx="28" cy="28" r="4.5" fill="#f7d7bd"/><circle cx="72" cy="28" r="4.5" fill="#f7d7bd"/><circle cx="50" cy="50" r="27" fill="#f08c2e"/><path d="M50 24v10M40 26l3 8M60 26l-3 8M24 46h8M24 54h7M76 46h-8M76 54h-7" stroke="#2b1d16" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="61" rx="15" ry="11" fill="#fff6ea"/>${eyes(46, 40, 60)}<path d="M46 56l4 3 4-3z" fill="#2b1d16"/><path d="M50 59v4M44 64q6 4 12 0" stroke="#2b1d16" stroke-width="1.8" fill="none"/>`,
    gajah: () => `<path d="M12 104c2-20 18-30 38-30s36 10 38 30z" fill="#8f97a8"/><ellipse cx="22" cy="48" rx="16" ry="20" fill="#9aa3b5"/><ellipse cx="78" cy="48" rx="16" ry="20" fill="#9aa3b5"/><ellipse cx="22" cy="48" rx="9" ry="13" fill="#f0b8c4" opacity=".6"/><ellipse cx="78" cy="48" rx="9" ry="13" fill="#f0b8c4" opacity=".6"/><circle cx="50" cy="46" r="23" fill="#a8b0c2"/><path d="M50 56c0 12-2 20-8 26" stroke="#a8b0c2" stroke-width="10" fill="none" stroke-linecap="round"/>${eyes(44, 41, 59)}${blush(52)}`,
    cendrawasih: () => `<path d="M14 104c4-14 14-24 36-24s32 10 36 24z" fill="#5a3a22"/><path d="M20 100c-8-20-6-40 4-56 0 20 4 36 12 50zM80 100c8-20 6-40-4-56 0 20-4 36-12 50z" fill="#ffd34d" opacity=".9"/><circle cx="50" cy="46" r="22" fill="#6b4226"/><path d="M30 38c6-12 34-12 40 0-12-4-28-4-40 0z" fill="#ffd34d"/><ellipse cx="50" cy="67" rx="15" ry="7" fill="#2ed3a0"/>${eyes(44, 42, 58, 3)}<path d="M46 50l4 7 4-7z" fill="#cfd8e0"/>`,
    tarsius: () => `<path d="M12 104c2-20 18-30 38-30s36 10 38 30z" fill="#a07a58"/><ellipse cx="24" cy="30" rx="10" ry="13" fill="#b08a66"/><ellipse cx="76" cy="30" rx="10" ry="13" fill="#b08a66"/><ellipse cx="24" cy="30" rx="5" ry="8" fill="#f0b8a0"/><ellipse cx="76" cy="30" rx="5" ry="8" fill="#f0b8a0"/><circle cx="50" cy="50" r="25" fill="#b8916c"/><circle cx="39" cy="47" r="11" fill="#f4e2a8"/><circle cx="61" cy="47" r="11" fill="#f4e2a8"/><circle cx="39" cy="47" r="7.5" fill="#1b1446"/><circle cx="61" cy="47" r="7.5" fill="#1b1446"/><circle cx="42" cy="44" r="2.4" fill="#fff"/><circle cx="64" cy="44" r="2.4" fill="#fff"/><path d="M47 60q3 3 6 0" stroke="#5a3a22" stroke-width="1.8" fill="none"/>`,
    jalak: () => `<path d="M14 104c4-16 16-26 36-26s32 10 36 26z" fill="#f4f6fb"/><path d="M16 96c2-10 8-16 14-18M84 96c-2-10-8-16-14-18" stroke="#1b1b2e" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="48" r="24" fill="#ffffff"/><path d="M44 26c0-10 6-16 8-18 0 8 2 12 6 18z" fill="#ffffff" stroke="#e1e6f0" stroke-width="1.5"/><ellipse cx="40" cy="47" rx="8" ry="6" fill="#2a6fe0"/><ellipse cx="60" cy="47" rx="8" ry="6" fill="#2a6fe0"/>${eyes(47, 40, 60, 2.8)}<path d="M44 56l6 9 6-9z" fill="#c9c2a8"/>`,
    badak: () => `<path d="M12 104c2-20 18-30 38-30s36 10 38 30z" fill="#7d7f8f"/><circle cx="30" cy="26" r="6" fill="#8a8c9c"/><circle cx="70" cy="26" r="6" fill="#8a8c9c"/><ellipse cx="50" cy="50" rx="26" ry="24" fill="#8f91a2"/><path d="M50 52c-4-10-2-20 4-26 2 10 2 18-4 26z" fill="#e8e2d0"/><ellipse cx="50" cy="64" rx="15" ry="9" fill="#a3a5b5"/>${eyes(44, 36, 64, 3)}<path d="M44 66q6 4 12 0" stroke="#4a4c5a" stroke-width="1.8" fill="none"/>`,
  };

  function svg(cfg, size) {
    cfg = cfg || {};
    if (ANIMAL[cfg.role]) { const s0 = size ? `width="${size}" height="${size}"` : 'width="100%" height="100%"'; return `<svg class="ava-char ava-animal" ${s0} viewBox="0 0 100 100" aria-hidden="true">${ANIMAL[cfg.role]()}</svg>`; }
    const role = OUTFIT[cfg.role] ? cfg.role : 'sma';
    const hair = ['short', 'long', 'hijab'].includes(cfg.hair) ? cfg.hair : 'short';
    const si = Math.max(0, Math.min(3, cfg.skin | 0)), skin = SKIN[si], sh = SKIN_SH[si];
    const hij = HIJAB[role] || '#2f4fa8';
    const hijabDark = '#00000022';
    const back = hair === 'long' ? `<path d="M29 46c0-17 9-27 21-27s21 10 21 27v24c-6 4-12 5-21 5s-15-1-21-5z" fill="${HAIR}"/>`
      : hair === 'hijab' ? `<path d="M26 48c0-18 11-29 24-29s24 11 24 29v16c0 6-10 12-24 12s-24-6-24-12z" fill="${hij}"/>` : '';
    const hijabDrape = hair === 'hijab' ? `<path d="M24 70c6 8 15 13 26 13s20-5 26-13l2 10c-6 8-16 12-28 12s-22-4-28-12z" fill="${hij}"/><path d="M24 70c6 8 15 13 26 13s20-5 26-13" stroke="${hijabDark}" stroke-width="1.5" fill="none"/>` : '';
    const ears = hair === 'hijab' ? '' : `<ellipse cx="32.5" cy="49" rx="3.5" ry="5" fill="${sh}"/><ellipse cx="67.5" cy="49" rx="3.5" ry="5" fill="${sh}"/>`;
    const front = hair === 'hijab'
      ? `<path d="M31 44c1-13 9-20 19-20s18 7 19 20c-4-6-11-9-19-9s-15 3-19 9z" fill="${hij}"/><path d="M31 44c0 9 2 16 6 21M69 44c0 9-2 16-6 21" stroke="${hij}" stroke-width="5" fill="none" stroke-linecap="round"/>`
      : hair === 'long'
        ? `<path d="M32 46c-1-15 8-24 18-24 12 0 19 8 18 23-4-7-11-10-18-10-8 0-14 4-18 11z" fill="${HAIR}"/>`
        : `<path d="M32 45c-2-15 8-24 18-24 13 0 20 9 18 23-3-5-7-8-11-9 1 2 1 4 0 5-6-5-14-6-20-2-2 2-4 4-5 7z" fill="${HAIR}"/>`;
    const glasses = GLASSES[role] ? `<g fill="none" stroke="#3a2a1a" stroke-width="1.6"><circle cx="43.5" cy="49" r="5"/><circle cx="56.5" cy="49" r="5"/><path d="M48.5 49h3"/></g>` : '';
    const face = `<circle cx="43.5" cy="49" r="2.4" fill="#2b1d16"/><circle cx="56.5" cy="49" r="2.4" fill="#2b1d16"/>
      <circle cx="44.3" cy="48.1" r=".8" fill="#fff"/><circle cx="57.3" cy="48.1" r=".8" fill="#fff"/>
      <path d="M45 57q5 4 10 0" stroke="#8a3b2a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="38.5" cy="55" rx="3.2" ry="2" fill="#ff8fa0" opacity=".45"/><ellipse cx="61.5" cy="55" rx="3.2" ry="2" fill="#ff8fa0" opacity=".45"/>`;
    const s = size ? `width="${size}" height="${size}"` : 'width="100%" height="100%"';
    return `<svg class="ava-char" ${s} viewBox="0 0 100 100" aria-hidden="true">
      ${back}
      <rect x="43" y="60" width="14" height="15" rx="6" fill="${sh}"/>
      ${OUTFIT[role]()}
      ${hijabDrape}
      ${ears}
      <ellipse cx="50" cy="47" rx="17.5" ry="19.5" fill="${skin}"/>
      ${front}${face}${glasses}
      ${HAT[role] && !(hair === 'hijab' && ADAT_HEAD[role]) ? HAT[role]() : ''}
    </svg>`;
  }

  const isAnimal = r => !!ANIMAL[r];
  const animals = () => ROLES.filter(r => r.group === 'hewan');
  window.Avatars = { svg, ROLES, HAIRS, SKIN, isAnimal, animals };
})();
