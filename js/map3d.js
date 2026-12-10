/* Kunang — Peta level 3D (pulau melayang ala game).
   - three.js r170 dimuat hanya saat peta dibuka (js/vendor/three.module.min.js, MIT).
   - Semua aset 3D dibuat dari kode (low-poly), tidak ada file model dari luar.
   - Lapisan WebGL ada DI BELAKANG peta HTML: tombol level, label, banner wilayah,
     peti, dan garis akhir tetap elemen HTML (bisa diketuk & terbaca pembaca layar).
     Pulau digambar tepat di posisi elemen itu, kamera ikut gulir halaman.
   - Gagal memuat / WebGL tidak ada → peta 2D lama tetap tampil. */
(function () {
  'use strict';
  const SRC = new URL('js/vendor/three.module.min.js', document.baseURI).href;
  const PITCH = 38 * Math.PI / 180, SIN = Math.sin(PITCH), COS = Math.cos(PITCH);
  const SEA_Y = -2.4;
  let T = null, loadP = null, R = null, cur = null, broken = false;

  /* Palet tiap wilayah: rumput atas, sisi, tanah, batu, laut malam/siang */
  const PAL = {
    sawah: { top: '#8fcf5c', side: '#5f9a3a', dirt: '#7a5636', rock: '#4d4648', seaN: '#123a40', seaD: '#58b2bc' },
    hutan: { top: '#4fae5c', side: '#2f7a40', dirt: '#5e4430', rock: '#3f403f', seaN: '#0f3331', seaD: '#4aa197' },
    danau: { top: '#74c28c', side: '#438a5c', dirt: '#6a5540', rock: '#4a5058', seaN: '#10324f', seaD: '#4f9fd0' },
    gunung: { top: '#93a04c', side: '#5e6a32', dirt: '#6e4632', rock: '#3e3230', seaN: '#231d2a', seaD: '#6f8fa6' },
    candi: { top: '#7fb070', side: '#4f7a48', dirt: '#6e5a44', rock: '#5a554e', seaN: '#1a1d38', seaD: '#6a88c0' },
    pantai: { top: '#e6cf8f', side: '#c9a96a', dirt: '#9a7a4a', rock: '#5a5248', seaN: '#0d3a45', seaD: '#3fb3c4' },
    langit: { top: '#b3a6ee', side: '#7a6cc0', dirt: '#5a4e8a', rock: '#3c3660', seaN: '#16133a', seaD: '#7d86d6' },
    bulan: { top: '#cfc8b6', side: '#958e80', dirt: '#6e6658', rock: '#4a4640', seaN: '#16133a', seaD: '#7d86d6' },
  };
  /* Warna alas level per status: [terang, gelap] */
  const ST = {
    open: ['#c5e63f', '#7f9a1f'], learning: ['#3cc9a0', '#1f7a60'], weak: ['#ff8f6b', '#a8452f'],
    mastered: ['#ffc83d', '#b87d0c'], locked: ['#76817c', '#3c4441'],
  };

  function load() {
    if (!loadP) loadP = import(SRC).then(m => (T = m)).catch(e => { loadP = null; throw e; });
    return loadP;
  }

  /* ---------- Utilitas ---------- */
  function rng(a) { a = (a >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function h3(x, y, z, s) { x = Math.round(x * 1000); y = Math.round(y * 1000); z = Math.round(z * 1000); const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + s * 4.581) * 43758.5453; return v - Math.floor(v); }
  const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
    new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));

  /* Penggabung geometri: banyak bagian kecil → satu mesh (sedikit draw call, ringan di HP).
     Warna per segitiga (flat, khas low-poly). */
  class GB {
    constructor() { this.p = []; this.c = []; }
    add(geo, col, o = {}) {
      const g = geo.index ? geo.toNonIndexed() : geo;
      if (g !== geo) geo.dispose();
      if (o.m) g.applyMatrix4(o.m);
      const a = g.attributes.position.array, s = o.seed || 1;
      if (o.jit || o.jy) for (let i = 0; i < a.length; i += 3) {
        const x = a[i], y = a[i + 1], z = a[i + 2];
        if (o.jit) { const k = 1 + (h3(x, y, z, s) - 0.5) * 2 * o.jit; a[i] = x * k; a[i + 2] = z * k; }
        if (o.jy && y < o.jyBelow) a[i + 1] = y + (h3(z, x, y, s + 3) - 0.5) * o.jy;
      }
      for (let i = 0; i < a.length; i += 9) {
        const c = typeof col === 'function' ? col((a[i] + a[i + 3] + a[i + 6]) / 3, (a[i + 1] + a[i + 4] + a[i + 7]) / 3, (a[i + 2] + a[i + 5] + a[i + 8]) / 3) : col;
        for (let k = 0; k < 9; k++) this.p.push(a[i + k]);
        for (let k = 0; k < 3; k++) this.c.push(c.r, c.g, c.b);
      }
      g.dispose();
      return this;
    }
    build() {
      if (!this.p.length) return null;
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
      g.computeVertexNormals();
      return g;
    }
  }

  let DOT = null;
  function dotTex() {
    if (DOT) return DOT;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    DOT = new T.CanvasTexture(c);
    return DOT;
  }
  function halo(color, scale, opacity) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: dotTex(), color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false }));
    s.scale.set(scale, scale, 1);
    s.userData.baseOpacity = opacity;
    return s;
  }

  /* ---------- Aset: pulau ---------- */
  function island(biome, r, seed, o = {}) {
    const P = PAL[biome] || PAL.sawah, rnd = rng(seed);
    const land = new GB(), glow = new GB();
    const GREY = new T.Color('#5d6762');
    const C = hex => { const c = new T.Color(hex); if (o.locked) c.lerp(GREY, 0.62).multiplyScalar(0.8); return c; };
    const top = C(P.top), side = C(P.side), dirt = C(P.dirt), rock = C(P.rock), rockD = rock.clone().multiplyScalar(0.68);

    // Tutup rumput + badan batu yang meruncing ke bawah
    land.add(new T.CylinderGeometry(r, r * 0.95, 0.24, 10, 1), (x, y) => (y > -0.02 ? top : side), { m: M(0, -0.12, 0), jit: 0.07, seed });
    const bh = r * 1.05;
    land.add(new T.ConeGeometry(r * 0.95, bh, 10, 3), (x, y) => (y > -0.24 - bh * 0.3 ? dirt : y > -0.24 - bh * 0.7 ? rock : rockD),
      { m: M(0, -0.24 - bh / 2, 0, 0, 0, Math.PI), jit: 0.07, seed, jy: 0.14, jyBelow: -0.3 });

    // Rumput kecil & batu di tepi
    const tuft = C(P.top).offsetHSL(0, 0.05, 0.07);
    for (let i = 0, n = 4 + Math.floor(rnd() * 4); i < n; i++) {
      const a = rnd() * 6.283, d = r * (0.6 + rnd() * 0.3), h = 0.12 + rnd() * 0.1;
      land.add(new T.ConeGeometry(0.045, h, 4), tuft, { m: M(Math.sin(a) * d, h / 2, Math.cos(a) * d, 0, rnd() * 3) });
    }
    for (let i = 0, n = 2 + Math.floor(rnd() * 2); i < n; i++) {
      const a = rnd() * 6.283, d = r * (0.78 + rnd() * 0.12), s = 0.07 + rnd() * 0.06;
      land.add(new T.DodecahedronGeometry(s, 0), C('#8d8a86').lerp(rock, 0.4), { m: M(Math.sin(a) * d, s * 0.4, Math.cos(a) * d, rnd(), rnd(), rnd()) });
    }
    return { land, glow, rnd, C, top };
  }

  /* Hiasan khas tiap wilayah, diletakkan di sisi pulau (tengah dibiarkan kosong untuk alas level) */
  function decor(biome, I, r, a0) {
    const { land, glow, rnd, C } = I;
    const at = (a, d) => [Math.sin(a) * d, Math.cos(a) * d];
    if (biome === 'sawah') {
      for (let k = 0; k < 4; k++) { const a = a0 + (k - 1.5) * 0.36, [x, z] = at(a, r * 0.72); land.add(new T.BoxGeometry(0.24, 0.05, 0.1), C(k % 2 ? '#c8d85c' : '#a7c84a'), { m: M(x, 0.025, z, 0, a) }); }
      const ah = a0 + Math.PI, [hx, hz] = at(ah, r * 0.66);
      land.add(new T.BoxGeometry(0.2, 0.16, 0.18), C('#9a6a42'), { m: M(hx, 0.08, hz, 0, ah) });
      land.add(new T.ConeGeometry(0.19, 0.16, 4), C('#c0533a'), { m: M(hx, 0.24, hz, 0, ah + Math.PI / 4) });
      glow.add(new T.BoxGeometry(0.06, 0.06, 0.02), C('#ffd36a'), { m: M(hx + Math.sin(ah) * 0.1, 0.08, hz + Math.cos(ah) * 0.1, 0, ah) });
    } else if (biome === 'hutan') {
      for (let k = 0; k < 5; k++) {
        const a = a0 + (rnd() - 0.5) * 0.9, [x, z] = at(a, r * (0.62 + rnd() * 0.18)), h = 0.42 + rnd() * 0.36;
        land.add(new T.CylinderGeometry(0.022, 0.027, h, 5), C('#86c24f'), { m: M(x, h / 2, z) });
        land.add(new T.ConeGeometry(0.07, 0.16, 4), C('#5aa640'), { m: M(x + 0.04, h, z, 0, rnd() * 3, -1.1) });
      }
      const [px, pz] = at(a0 + Math.PI, r * 0.64);
      land.add(new T.CylinderGeometry(0.03, 0.04, 0.14, 5), C('#6b4a2e'), { m: M(px, 0.07, pz) });
      [[0.21, 0.24, 0.18], [0.16, 0.2, 0.31], [0.1, 0.17, 0.42]].forEach(([rr, h, y]) => land.add(new T.ConeGeometry(rr, h, 6), C('#2f7d4a'), { m: M(px, y, pz, 0, rnd()) }));
    } else if (biome === 'danau') {
      const [px, pz] = at(a0, r * 0.7);
      glow.add(new T.CylinderGeometry(0.22, 0.22, 0.025, 12), C('#5cbcea'), { m: M(px, 0.014, pz) });
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, s = 0.04 + rnd() * 0.03; land.add(new T.DodecahedronGeometry(s, 0), C('#9aa4a8'), { m: M(px + Math.sin(a) * 0.25, 0.02, pz + Math.cos(a) * 0.25) }); }
      for (let k = 0; k < 4; k++) { const a = a0 + Math.PI + (k - 1.5) * 0.3, [x, z] = at(a, r * 0.72), h = 0.2 + rnd() * 0.14; land.add(new T.ConeGeometry(0.025, h, 4), C('#6fae5a'), { m: M(x, h / 2, z) }); }
    } else if (biome === 'gunung') {
      const [vx, vz] = at(a0, r * 0.64);
      land.add(new T.CylinderGeometry(0.08, 0.3, 0.44, 7), (x, y) => (y > 0.3 ? C('#6b4632') : C('#5a3b2c')), { m: M(vx, 0.22, vz) });
      glow.add(new T.CylinderGeometry(0.075, 0.075, 0.03, 7), C('#ff7a2a'), { m: M(vx, 0.445, vz) });
      glow.add(new T.BoxGeometry(0.03, 0.22, 0.02), C('#ff9a3d'), { m: M(vx + 0.09, 0.28, vz + 0.07, 0.25, 0, -0.5) });
      for (let k = 0; k < 3; k++) { const a = a0 + Math.PI + (k - 1) * 0.6, [x, z] = at(a, r * 0.7), s = 0.08 + rnd() * 0.05; land.add(new T.DodecahedronGeometry(s, 0), C('#4a3a34'), { m: M(x, s * 0.5, z, rnd(), rnd()) }); }
    } else if (biome === 'candi') {
      const [sx, sz] = at(a0, r * 0.66), stone = C('#a39c8e'), stoneD = C('#7f786c');
      land.add(new T.BoxGeometry(0.34, 0.08, 0.34), stoneD, { m: M(sx, 0.04, sz, 0, a0) });
      land.add(new T.BoxGeometry(0.26, 0.07, 0.26), stone, { m: M(sx, 0.115, sz, 0, a0) });
      land.add(new T.SphereGeometry(0.12, 8, 6), stone, { m: M(sx, 0.24, sz, 0, 0, 0, 1, 0.9, 1) });
      glow.add(new T.ConeGeometry(0.03, 0.18, 6), C('#ffd36a'), { m: M(sx, 0.42, sz) });
      const [lx, lz] = at(a0 + Math.PI, r * 0.68);
      land.add(new T.CylinderGeometry(0.035, 0.05, 0.16, 6), stoneD, { m: M(lx, 0.08, lz) });
      glow.add(new T.BoxGeometry(0.07, 0.06, 0.07), C('#ffcf7a'), { m: M(lx, 0.19, lz) });
      land.add(new T.ConeGeometry(0.07, 0.06, 4), stone, { m: M(lx, 0.25, lz, 0, Math.PI / 4) });
    } else if (biome === 'pantai') {
      const [px, pz] = at(a0, r * 0.66);
      let x = px, y = 0, z = pz;
      for (let k = 0; k < 4; k++) { const tilt = 0.12 + k * 0.1; land.add(new T.CylinderGeometry(0.028, 0.034, 0.13, 5), C('#9a7448'), { m: M(x, y + 0.065, z, 0, 0, tilt) }); x -= Math.sin(tilt) * 0.13; y += Math.cos(tilt) * 0.12; }
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; land.add(new T.BoxGeometry(0.26, 0.015, 0.07), C(k % 2 ? '#3f9e4f' : '#56b45c'), { m: M(x + Math.sin(a) * 0.1, y + 0.02, z + Math.cos(a) * 0.1, 0, a + Math.PI / 2, -0.45) }); }
      for (let k = 0; k < 3; k++) { const a = a0 + Math.PI + (k - 1) * 0.5, [sx, sz] = at(a, r * 0.7); land.add(new T.SphereGeometry(0.035, 5, 4), C('#f2a7a0'), { m: M(sx, 0.02, sz, 0, 0, 0, 1, 0.6, 1) }); }
    } else if (biome === 'langit') {
      for (let k = 0; k < 3; k++) { const a = a0 + (k - 1) * 0.42, [x, z] = at(a, r * (0.66 + k * 0.05)), s = 0.07 + rnd() * 0.05; glow.add(new T.OctahedronGeometry(s, 0), C(k % 2 ? '#9fe8ff' : '#d2c4ff'), { m: M(x, s * 1.4, z, 0, rnd(), 0, 1, 2.4, 1) }); }
      const [cx, cz] = at(a0 + Math.PI, r * 0.7);
      [[0, 0.1], [0.1, 0.08], [-0.09, 0.07]].forEach(([dx, s]) => land.add(new T.SphereGeometry(s, 7, 5), C('#e8ecff'), { m: M(cx + dx, 0.42, cz) }));
    }
  }

  function chestObj(I, open, ready) {
    const { land, glow, C } = I, wood = C('#8a5228'), woodD = C('#5e3518'), gold = C('#e6a92a');
    land.add(new T.BoxGeometry(0.42, 0.24, 0.3), (x, y) => (y > 0.2 ? wood : woodD), { m: M(0, 0.14, 0) });
    [-0.13, 0.13].forEach(bx => land.add(new T.BoxGeometry(0.05, 0.25, 0.31), gold, { m: M(bx, 0.14, 0) }));
    land.add(new T.BoxGeometry(0.07, 0.08, 0.02), gold, { m: M(0, 0.21, 0.16) });
    if (open) {
      land.add(new T.CylinderGeometry(0.15, 0.15, 0.42, 8, 1, false, 0, Math.PI), wood, { m: M(0, 0.33, -0.2, -1.15, 0, Math.PI / 2) });
      glow.add(new T.BoxGeometry(0.36, 0.02, 0.24), C('#ffe27a'), { m: M(0, 0.255, 0) });
    } else {
      land.add(new T.CylinderGeometry(0.15, 0.15, 0.42, 8, 1, false, 0, Math.PI), (x, y) => (y > 0.33 ? wood : woodD), { m: M(0, 0.26, 0, 0, 0, Math.PI / 2) });
      [-0.13, 0.13].forEach(bx => land.add(new T.CylinderGeometry(0.155, 0.155, 0.05, 8, 1, false, 0, Math.PI), gold, { m: M(bx, 0.26, 0, 0, 0, Math.PI / 2) }));
      if (ready) glow.add(new T.BoxGeometry(0.07, 0.08, 0.02), C('#fff0a0'), { m: M(0, 0.21, 0.165) });
    }
  }

  function towerObj(I, lit) {
    const { land, glow, C } = I, stone = C('#a8a197'), stoneD = C('#7a746a');
    land.add(new T.BoxGeometry(0.52, 0.12, 0.52), stoneD, { m: M(0, 0.06, 0, 0, Math.PI / 4) });
    land.add(new T.CylinderGeometry(0.11, 0.15, 0.56, 6), stone, { m: M(0, 0.4, 0) });
    const lamp = new T.BoxGeometry(0.26, 0.22, 0.26);
    if (lit) glow.add(lamp, C('#ffd98a'), { m: M(0, 0.79, 0, 0, Math.PI / 4) });
    else land.add(lamp, C('#4f5560'), { m: M(0, 0.79, 0, 0, Math.PI / 4) });
    land.add(new T.ConeGeometry(0.27, 0.2, 4), C('#6b5a8e'), { m: M(0, 1.0, 0) });
  }

  /* ================= Koleksi: barang dekorasi 3D (hadiah peti) =================
     Tiap barang dibangun di titik asal, alas di y=0, jejak kira-kira radius 0.45. */
  function palm(I, x0, z0) {
    const { land, C } = I;
    let x = x0, y = 0, z = z0;
    for (let k = 0; k < 4; k++) { const tilt = 0.12 + k * 0.1; land.add(new T.CylinderGeometry(0.028, 0.034, 0.13, 5), C('#9a7448'), { m: M(x, y + 0.065, z, 0, 0, tilt) }); x -= Math.sin(tilt) * 0.13; y += Math.cos(tilt) * 0.12; }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; land.add(new T.BoxGeometry(0.26, 0.015, 0.07), C(k % 2 ? '#3f9e4f' : '#56b45c'), { m: M(x + Math.sin(a) * 0.1, y + 0.02, z + Math.cos(a) * 0.1, 0, a + Math.PI / 2, -0.45) }); }
    land.add(new T.SphereGeometry(0.035, 5, 4), C('#7a5a2e'), { m: M(x + 0.03, y - 0.03, z) });
  }
  const ITEM3D = {
    rumah(I) {
      const { land, glow, C } = I, wood = C('#a8744a'), woodD = C('#6e4a2c');
      [[-0.16, -0.12], [0.16, -0.12], [-0.16, 0.12], [0.16, 0.12]].forEach(([x, z]) => land.add(new T.CylinderGeometry(0.025, 0.025, 0.16, 5), woodD, { m: M(x, 0.08, z) }));
      land.add(new T.BoxGeometry(0.46, 0.04, 0.36), woodD, { m: M(0, 0.18, 0) });
      land.add(new T.BoxGeometry(0.38, 0.2, 0.28), wood, { m: M(0, 0.3, 0) });
      land.add(new T.ConeGeometry(0.34, 0.26, 4), C('#b5502f'), { m: M(0, 0.53, 0, 0, Math.PI / 4, 0, 1, 1, 0.8) });
      [-0.09, 0.09].forEach(x => glow.add(new T.BoxGeometry(0.07, 0.07, 0.012), C('#ffd36a'), { m: M(x, 0.31, 0.145) }));
      land.add(new T.BoxGeometry(0.1, 0.03, 0.16), woodD, { m: M(0, 0.09, 0.24, -0.9) });
    },
    lampion(I) {
      const { land, glow, C } = I;
      land.add(new T.CylinderGeometry(0.02, 0.028, 0.56, 5), C('#3d3a36'), { m: M(-0.08, 0.28, 0) });
      land.add(new T.BoxGeometry(0.2, 0.02, 0.02), C('#3d3a36'), { m: M(0.01, 0.54, 0) });
      glow.add(new T.SphereGeometry(0.08, 8, 6), C('#ff5a3c'), { m: M(0.09, 0.44, 0, 0, 0, 0, 1, 1.25, 1) });
      land.add(new T.CylinderGeometry(0.045, 0.045, 0.02, 8), C('#e2b13c'), { m: M(0.09, 0.545, 0) });
      land.add(new T.CylinderGeometry(0.045, 0.045, 0.02, 8), C('#e2b13c'), { m: M(0.09, 0.335, 0) });
      land.add(new T.ConeGeometry(0.02, 0.07, 5), C('#e2b13c'), { m: M(0.09, 0.29, 0, Math.PI) });
    },
    perahu(I) {
      const { land, C } = I, hull = C('#8a5228');
      land.add(new T.CylinderGeometry(0.12, 0.12, 0.6, 9, 1, false, 0, Math.PI), hull, { m: M(0, 0.12, 0, 0, 0, -Math.PI / 2, 1, 1, 0.75) });
      land.add(new T.BoxGeometry(0.56, 0.02, 0.16), C('#c09060'), { m: M(0, 0.115, 0) });
      land.add(new T.CylinderGeometry(0.012, 0.014, 0.5, 4), C('#5e3518'), { m: M(0, 0.36, 0) });
      land.add(new T.ConeGeometry(0.17, 0.38, 3), C('#f2efe6'), { m: M(0.09, 0.4, 0, 0, Math.PI / 2, 0, 1, 1, 0.12) });
      land.add(new T.BoxGeometry(0.06, 0.04, 0.012), C('#d9433a'), { m: M(0.03, 0.62, 0) });
    },
    beringin(I) {
      const { land, C } = I, leaf = C('#2f7d4a'), leaf2 = C('#3c9455');
      land.add(new T.CylinderGeometry(0.05, 0.08, 0.34, 6), C('#6b4a2e'), { m: M(0, 0.17, 0) });
      [[0, 0.46, 0, 0.22], [0.16, 0.4, 0.05, 0.16], [-0.15, 0.42, -0.04, 0.17], [0.02, 0.4, -0.16, 0.15], [-0.04, 0.38, 0.17, 0.15]].forEach(([x, y, z, r], k) => land.add(new T.DodecahedronGeometry(r, 0), k % 2 ? leaf2 : leaf, { m: M(x, y, z, k, k * 2) }));
      [[-0.1, 0.08], [0.1, -0.06], [0.06, 0.1]].forEach(([x, z]) => land.add(new T.CylinderGeometry(0.008, 0.008, 0.26, 3), C('#5a3e26'), { m: M(x, 0.18, z) }));
    },
    kucing(I) {
      const { land, C } = I, fur = C('#f29a3a'), furD = C('#c9702a'), cream = C('#fbe3c4');
      land.add(new T.SphereGeometry(0.11, 8, 6), fur, { m: M(0, 0.11, 0, 0, 0, 0, 1.35, 0.9, 1) });
      land.add(new T.SphereGeometry(0.06, 8, 6), cream, { m: M(0.09, 0.09, 0, 0, 0, 0, 1, 0.9, 1.2) });
      land.add(new T.SphereGeometry(0.085, 8, 6), fur, { m: M(0.15, 0.22, 0) });
      [-0.045, 0.045].forEach(z => land.add(new T.ConeGeometry(0.028, 0.06, 4), furD, { m: M(0.15, 0.31, z) }));
      [-0.03, 0.03].forEach(z => land.add(new T.SphereGeometry(0.012, 5, 4), C('#1d2420'), { m: M(0.225, 0.235, z) }));
      land.add(new T.CylinderGeometry(0.018, 0.014, 0.22, 5), furD, { m: M(-0.17, 0.2, 0, 0, 0, 0.55) });
      [[0.07, 0.04], [0.07, -0.04], [-0.07, 0.05], [-0.07, -0.05]].forEach(([x, z]) => land.add(new T.SphereGeometry(0.026, 5, 4), cream, { m: M(x, 0.02, z) }));
    },
    kelapa(I) { palm(I, 0.04, 0); },
    teratai(I) {
      const { land, glow, C } = I;
      glow.add(new T.CylinderGeometry(0.32, 0.32, 0.02, 14), C('#4fb6e6'), { m: M(0, 0.012, 0) });
      for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; land.add(new T.DodecahedronGeometry(0.045, 0), C('#9aa4a8'), { m: M(Math.sin(a) * 0.34, 0.02, Math.cos(a) * 0.34) }); }
      [[0.1, 0.06], [-0.12, -0.04], [0.02, -0.14]].forEach(([x, z]) => {
        land.add(new T.CylinderGeometry(0.07, 0.07, 0.01, 9), C('#4f9a4a'), { m: M(x, 0.03, z) });
        for (let p = 0; p < 5; p++) { const a = p / 5 * 6.283; land.add(new T.ConeGeometry(0.022, 0.07, 4), C('#f59ab8'), { m: M(x + Math.sin(a) * 0.02, 0.06, z + Math.cos(a) * 0.02, Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5) }); }
      });
    },
    gapura(I) {
      const { land, C } = I, brick = C('#a8603f'), brickD = C('#7c4430');
      [-0.15, 0.15].forEach(x => [[0.18, 0.12], [0.15, 0.12], [0.12, 0.11], [0.08, 0.1], [0.04, 0.09]].reduce((y, [w, h], k) => { land.add(new T.BoxGeometry(w, h, w * 0.85), k % 2 ? brickD : brick, { m: M(x * (1 - k * 0.04), y + h / 2, 0) }); return y + h; }, 0));
      land.add(new T.BoxGeometry(0.12, 0.015, 0.4), C('#b9b2a4'), { m: M(0, 0.008, 0.1) });
    },
    layangan(I) {
      const { land, C } = I;
      land.add(new T.CylinderGeometry(0.012, 0.016, 0.2, 4), C('#6b4a2e'), { m: M(-0.12, 0.1, 0) });
      land.add(new T.CylinderGeometry(0.004, 0.004, 0.66, 3), C('#e8e4d8'), { m: M(0.02, 0.48, 0, 0, 0, -0.42) });
      land.add(new T.OctahedronGeometry(0.13, 0), (x, y, z) => (x > 0.15 ? C('#e8403a') : C('#ffd036')), { m: M(0.16, 0.8, 0, 0, 0, 0.3, 1, 1.35, 0.08) });
      [[0.1, 0.64], [0.07, 0.58], [0.05, 0.52]].forEach(([x, y], k) => land.add(new T.BoxGeometry(0.04, 0.02, 0.01), C(k % 2 ? '#ffd036' : '#e8403a'), { m: M(x, y, 0, 0, 0, 0.5) }));
    },
    api(I) {
      const { land, glow, C } = I;
      for (let k = 0; k < 3; k++) land.add(new T.CylinderGeometry(0.028, 0.028, 0.3, 5), C('#6b4a2e'), { m: M(0, 0.04, 0, 0, k * 1.05, Math.PI / 2 - 0.25) });
      for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; land.add(new T.DodecahedronGeometry(0.045, 0), C('#8d8a86'), { m: M(Math.sin(a) * 0.2, 0.02, Math.cos(a) * 0.2) }); }
      glow.add(new T.ConeGeometry(0.09, 0.26, 6), C('#ff7a2a'), { m: M(0, 0.17, 0) });
      glow.add(new T.ConeGeometry(0.05, 0.16, 6), C('#ffd36a'), { m: M(0.02, 0.15, 0.02) });
      [[0.08, 0.36, 0], [-0.05, 0.44, 0.03]].forEach(([x, y, z]) => glow.add(new T.OctahedronGeometry(0.015, 0), C('#ffb84d'), { m: M(x, y, z) }));
    },
    sumur(I) {
      const { land, glow, C } = I, stone = C('#a39c8e');
      land.add(new T.CylinderGeometry(0.17, 0.18, 0.16, 10), stone, { m: M(0, 0.08, 0) });
      glow.add(new T.CylinderGeometry(0.13, 0.13, 0.01, 10), C('#2c6f9a'), { m: M(0, 0.165, 0) });
      [-0.16, 0.16].forEach(x => land.add(new T.CylinderGeometry(0.015, 0.015, 0.3, 4), C('#6b4a2e'), { m: M(x, 0.3, 0) }));
      land.add(new T.CylinderGeometry(0.012, 0.012, 0.34, 4), C('#6b4a2e'), { m: M(0, 0.4, 0, 0, 0, Math.PI / 2) });
      land.add(new T.ConeGeometry(0.28, 0.16, 4), C('#b5502f'), { m: M(0, 0.53, 0, 0, Math.PI / 4, 0, 1, 1, 0.7) });
      land.add(new T.CylinderGeometry(0.035, 0.03, 0.06, 6), C('#8a6a42'), { m: M(0, 0.3, 0) });
    },
    teleskop(I) {
      const { land, glow, C } = I, dark = C('#3a3f4a'), brass = C('#c79a3a');
      for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283; land.add(new T.CylinderGeometry(0.01, 0.012, 0.3, 4), dark, { m: M(Math.sin(a) * 0.07, 0.14, Math.cos(a) * 0.07, Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25) }); }
      land.add(new T.CylinderGeometry(0.035, 0.05, 0.36, 8), brass, { m: M(0.04, 0.36, 0, 0, 0, -0.9) });
      glow.add(new T.CylinderGeometry(0.05, 0.05, 0.01, 8), C('#bfe4ff'), { m: M(0.18, 0.47, 0, 0, 0, -0.9) });
      land.add(new T.SphereGeometry(0.025, 6, 5), dark, { m: M(0, 0.3, 0) });
    },
    rakbuku(I) {
      const { land, C } = I, wood = C('#7a5230');
      land.add(new T.BoxGeometry(0.38, 0.42, 0.04), wood, { m: M(0, 0.21, -0.06) });
      [0.01, 0.2, 0.4].forEach(y => land.add(new T.BoxGeometry(0.38, 0.02, 0.14), wood, { m: M(0, y + 0.01, 0) }));
      [-0.18, 0.18].forEach(x => land.add(new T.BoxGeometry(0.02, 0.42, 0.14), wood, { m: M(x, 0.21, 0) }));
      const cols = ['#d9433a', '#3a7bd5', '#f2b53a', '#3fae6a', '#8f5bd6', '#e8e4d8'];
      [0.03, 0.22].forEach((y, row) => { let x = -0.15; for (let k = 0; k < 6; k++) { const w = 0.035 + (k % 3) * 0.008, h = 0.13 + ((k + row) % 3) * 0.02; land.add(new T.BoxGeometry(w, h, 0.1), C(cols[(k + row * 2) % 6]), { m: M(x + w / 2, y + h / 2, 0, 0, 0, k === 5 ? 0.25 : 0) }); x += w + 0.008; } });
    },
    gong(I) {
      const { land, C } = I, red = C('#8a2f22'), gold = C('#e2b13c');
      [-0.17, 0.17].forEach(x => land.add(new T.BoxGeometry(0.04, 0.48, 0.06), red, { m: M(x, 0.24, 0) }));
      land.add(new T.BoxGeometry(0.46, 0.05, 0.08), red, { m: M(0, 0.5, 0) });
      land.add(new T.BoxGeometry(0.42, 0.04, 0.16), red, { m: M(0, 0.02, 0) });
      land.add(new T.CylinderGeometry(0.13, 0.13, 0.025, 18), gold, { m: M(0, 0.28, 0, Math.PI / 2) });
      land.add(new T.SphereGeometry(0.035, 8, 6), C('#c9952a'), { m: M(0, 0.28, 0.02) });
      land.add(new T.CylinderGeometry(0.005, 0.005, 0.08, 3), C('#3d3a36'), { m: M(0, 0.44, 0) });
    },
    mercusuar(I) {
      const { land, glow, C } = I, red = C('#d9433a'), white = C('#f2efe6');
      land.add(new T.CylinderGeometry(0.15, 0.17, 0.08, 10), C('#8d8a86'), { m: M(0, 0.04, 0) });
      [[0.12, 0.14, 0.15, red], [0.1, 0.12, 0.29, white], [0.085, 0.1, 0.43, red]].forEach(([rt, rb, y, c]) => land.add(new T.CylinderGeometry(rt, rb, 0.14, 10), c, { m: M(0, y, 0) }));
      glow.add(new T.CylinderGeometry(0.065, 0.065, 0.09, 8), C('#ffe27a'), { m: M(0, 0.545, 0) });
      land.add(new T.ConeGeometry(0.1, 0.1, 8), red, { m: M(0, 0.64, 0) });
    },
    toples(I) {
      const { land, glow, trans, C } = I;
      trans.add(new T.CylinderGeometry(0.15, 0.15, 0.32, 14), C('#cfeaf2'), { m: M(0, 0.16, 0) });
      land.add(new T.CylinderGeometry(0.155, 0.155, 0.05, 14), C('#8a5a32'), { m: M(0, 0.345, 0) });
      [[0.05, 0.1, 0.03], [-0.06, 0.18, -0.02], [0.02, 0.25, -0.06], [-0.03, 0.08, 0.06], [0.07, 0.2, 0.05]].forEach(([x, y, z]) => glow.add(new T.SphereGeometry(0.022, 6, 5), C('#e3ff70'), { m: M(x, y, z) }));
    },
    patung(I) {
      const { land, glow, C } = I, stone = C('#b9b2a4'), gold = C('#e2b13c');
      land.add(new T.BoxGeometry(0.3, 0.12, 0.3), stone, { m: M(0, 0.06, 0) });
      land.add(new T.BoxGeometry(0.24, 0.06, 0.24), C('#9a9386'), { m: M(0, 0.15, 0) });
      land.add(new T.SphereGeometry(0.1, 10, 8), gold, { m: M(0, 0.32, 0, 0, 0, 0, 0.95, 1.1, 0.95) });
      glow.add(new T.SphereGeometry(0.075, 10, 8), C('#e3ff70'), { m: M(0, 0.22, 0) });
      [-1, 1].forEach(s => land.add(new T.SphereGeometry(0.09, 8, 6), C('#dfeef5'), { m: M(s * 0.11, 0.36, -0.03, 0, 0, s * 0.6, 1, 0.35, 0.7) }));
      [-1, 1].forEach(s => land.add(new T.CylinderGeometry(0.006, 0.006, 0.12, 3), gold, { m: M(s * 0.03, 0.46, 0.02, 0, 0, -s * 0.35) }));
    },
  };

  function itemGroup(id, scale, own) {
    const fn = ITEM3D[id]; if (!fn) return null;
    const I = { land: new GB(), glow: new GB(), trans: new GB(), C: hex => new T.Color(hex) };
    fn(I);
    const g = new T.Group();
    const lg = I.land.build(), gg = I.glow.build(), tg = I.trans.build();
    if (lg) g.add(new T.Mesh(own(lg), own.land));
    if (gg) g.add(new T.Mesh(own(gg), own.glow));
    if (tg) g.add(new T.Mesh(own(tg), own.trans));
    g.scale.setScalar(scale || 1);
    return g;
  }
  function materials(list) {
    const own = o => { list.push(o); return o; };
    own.land = own(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    own.glow = own(new T.MeshBasicMaterial({ vertexColors: true }));
    own.trans = own(new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false }));
    return own;
  }
  function lights(scene, night) {
    scene.add(new T.HemisphereLight(night ? 0xa9bcff : 0xffffff, night ? 0x1c2c24 : 0x8a9a80, night ? 2.4 : 2.6));
    const sun = new T.DirectionalLight(night ? 0xe3e9ff : 0xfff2dc, night ? 2.2 : 2.6);
    sun.position.set(-3, 6, 4); scene.add(sun);
  }

  /* ---------- Gambar mini (ikon 3D) tiap barang, di-cache ---------- */
  let TR = null; const thumbCache = {};
  async function thumb(id) {
    if (thumbCache[id]) return thumbCache[id];
    await load();
    if (!TR) {
      const c = document.createElement('canvas');
      TR = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true });
      TR.setPixelRatio(1); TR.setSize(220, 220, false);
    }
    const list = [], own = materials(list), scene = new T.Scene();
    lights(scene, true);
    const I = island('sawah', 0.5, 7, {}); const base = new T.Group();
    const lg = I.land.build(); if (lg) base.add(new T.Mesh(own(lg), own.land));
    const it = itemGroup(id, 1.25, own); if (it) base.add(it);
    base.rotation.y = -0.6; scene.add(base);
    const box = new T.Box3().setFromObject(base), ctr = box.getCenter(new T.Vector3()), sz = box.getSize(new T.Vector3());
    const rad = Math.max(sz.x, sz.y, sz.z) * 0.62, cam = new T.PerspectiveCamera(30, 1, 0.1, 50);
    const dist = rad / Math.sin(15 * Math.PI / 180);
    cam.position.set(ctr.x, ctr.y + dist * 0.42, ctr.z + dist * 0.9); cam.lookAt(ctr);
    TR.render(scene, cam);
    const url = TR.domElement.toDataURL('image/png');
    list.forEach(o => o.dispose && o.dispose());
    return (thumbCache[id] = url);
  }

  /* ---------- Pulau Rumah: pulau besar yang bisa diputar, berisi koleksi ---------- */
  const SLOTS = [...Array.from({ length: 6 }, (_, k) => [0.98, k / 6 * 6.283 + 0.52]), ...Array.from({ length: 11 }, (_, k) => [1.86, k / 11 * 6.283 + 0.2])];
  async function home(el, ids) {
    if (!el || broken) return false;
    try { await load(); } catch (e) { return false; }
    if (!el.isConnected) return false;
    if (cur) cur.stop();
    let rr; try { rr = renderer(); } catch (e) { broken = true; return false; }
    const { r, canvas } = rr, night = document.documentElement.dataset.theme !== 'light';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.appendChild(canvas); canvas.className = 'home3d-canvas'; canvas.style.opacity = '1';
    const list = [], own = materials(list), scene = new T.Scene();
    lights(scene, night);
    const root = new T.Group(); scene.add(root);
    const I = island('sawah', 2.4, 31, {});
    I.land.add(new T.CylinderGeometry(0.06, 0.08, 0.5, 6), new T.Color('#3d3a36'), { m: M(0, 0.25, 0) });
    I.glow.add(new T.SphereGeometry(0.1, 10, 8), new T.Color('#e3ff70'), { m: M(0, 0.58, 0) });
    const lg = I.land.build(), gg = I.glow.build();
    root.add(new T.Mesh(own(lg), own.land)); if (gg) root.add(new T.Mesh(own(gg), own.glow));
    const lampHalo = halo(0xd8f56a, 1.4, 0.45); lampHalo.position.set(0, 0.58, 0); root.add(lampHalo);
    ids.slice(0, SLOTS.length).forEach((id, k) => {
      const [rad, a] = SLOTS[k], g = itemGroup(id, 1.55, own); if (!g) return;
      g.position.set(Math.sin(a) * rad, 0, Math.cos(a) * rad); g.rotation.y = a + Math.PI; root.add(g);
    });
    const sea = new T.Mesh(own(new T.CircleGeometry(9, 40)), own(new T.MeshLambertMaterial({ color: night ? 0x123a40 : 0x58b2bc, emissive: night ? 0x04100f : 0x0b2a30 })));
    sea.rotation.x = -Math.PI / 2; sea.position.y = -2.6; scene.add(sea);
    const fp = new Float32Array(40 * 3), fr = rng(9), fs = [];
    for (let i = 0; i < 40; i++) { const a = fr() * 6.283, d = 1 + fr() * 2.6, y = 0.3 + fr() * 1.6; fs.push([Math.sin(a) * d, y, Math.cos(a) * d, fr() * 6.28]); }
    const fGeo = own(new T.BufferGeometry()); fGeo.setAttribute('position', new T.BufferAttribute(fp, 3));
    const flies = new T.Points(fGeo, own(new T.PointsMaterial({ size: 6, sizeAttenuation: false, map: dotTex(), color: 0xd8f56a, transparent: true, opacity: night ? 0.95 : 0.5, blending: T.AdditiveBlending, depthWrite: false })));
    root.add(flies);
    const cam = new T.PerspectiveCamera(32, 1, 0.1, 80);
    let rotY = -0.4, vel = 0, drag = null, raf = 0, alive = true, last = performance.now();
    const size = () => { const w = el.clientWidth || 300, h = el.clientHeight || 300; r.setSize(w, h, false); cam.aspect = w / h; const d = w < h ? 13 : 11; cam.position.set(0, d * 0.62, d * 0.8); cam.lookAt(0, -0.1, 0); cam.updateProjectionMatrix(); };
    size();
    const down = e => { drag = { x: e.clientX, r: rotY }; vel = 0; el.setPointerCapture && el.setPointerCapture(e.pointerId); };
    const move = e => { if (!drag) return; const nr = drag.r + (e.clientX - drag.x) * 0.012; vel = nr - rotY; rotY = nr; };
    const up = () => { drag = null; };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    const ro = new ResizeObserver(size); ro.observe(el);
    const loop = now => {
      if (!alive) return;
      if (!el.isConnected) { api.stop(); return; }
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000; last = now;
      if (!drag) { rotY += vel; vel *= 0.92; if (!reduce && Math.abs(vel) < 0.001) rotY += dt * 0.18; }
      root.rotation.y = rotY;
      if (!reduce) {
        root.position.y = Math.sin(t * 1.1) * 0.06;
        fs.forEach(([x, y, z, ph], i) => fGeo.attributes.position.setXYZ(i, x + Math.sin(t * 0.5 + ph) * 0.3, y + Math.sin(t * 0.8 + ph * 2) * 0.2, z + Math.cos(t * 0.4 + ph) * 0.3));
        fGeo.attributes.position.needsUpdate = true;
        lampHalo.material.opacity = 0.35 + 0.15 * Math.sin(t * 2);
      }
      r.render(scene, cam);
    };
    const api = {
      stop() {
        if (!alive) return; alive = false; cancelAnimationFrame(raf); ro.disconnect();
        el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
        list.forEach(o => o.dispose && o.dispose()); scene.traverse(o => { if (o.isSprite) o.material.dispose(); });
        r.renderLists.dispose(); if (canvas.parentNode === el) canvas.remove(); canvas.className = 'lm3d-canvas';
        if (cur === api) cur = null;
      },
      fail() { api.stop(); },
    };
    cur = api;
    raf = requestAnimationFrame(loop);
    return true;
  }

  /* ---------- Pemasangan ke peta HTML ---------- */
  function relPos(el, root) { let x = 0, y = 0, e = el; while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return e === root ? { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight } : null; }

  function readMap(lmap) {
    const nodes = [];
    lmap.querySelectorAll('.region').forEach((sec, r) => {
      const biome = sec.dataset.biome || 'sawah';
      sec.querySelectorAll('.lvl').forEach(b => {
        const p = relPos(b, lmap); if (!p) return;
        const st = (b.className.match(/lvl-(open|learning|weak|mastered|locked)/) || [])[1] || 'open';
        nodes.push({ kind: 'lvl', biome, state: st, current: b.classList.contains('current'), i: Number(b.dataset.i) || nodes.length, x: p.x, y: p.y, region: r });
      });
      const ch = sec.nextElementSibling;
      if (ch && ch.classList.contains('lm-chest')) {
        const btn = ch.querySelector('.lm-chest-btn'), p = btn && relPos(btn, lmap);
        if (p) nodes.push({ kind: 'chest', biome, ready: ch.classList.contains('ready'), claimed: ch.classList.contains('claimed'), guarded: ch.classList.contains('guarded'), x: p.x, y: p.y + 6, region: r });
      }
    });
    const goal = lmap.querySelector('.lm-goal'), art = goal && goal.querySelector('.lm-goal-art'), gp = art && relPos(art, lmap);
    if (gp) nodes.push({ kind: 'goal', done: goal.classList.contains('done'), x: gp.x, y: gp.y + gp.h * 0.5 - 70, top: gp.y - gp.h / 2, biome: 'langit' });
    const regions = [...lmap.querySelectorAll('.region')].map(sec => { const p = relPos(sec, lmap); return { biome: sec.dataset.biome || 'sawah', y0: p ? p.y - p.h / 2 : 0, y1: p ? p.y + p.h / 2 : 0 }; });
    return { nodes, regions };
  }

  function reached(n, curIdx) {
    if (n.kind === 'lvl') return n.state !== 'locked' && (curIdx < 0 || n.i <= curIdx);
    if (n.kind === 'chest') return n.ready || n.claimed;
    return n.done;
  }

  function build(ctx) {
    const { lmap, night } = ctx;
    const W = lmap.clientWidth, H = lmap.scrollHeight;
    const S = Math.min(W / 6.4, 66);
    ctx.S = S; ctx.W = W;
    lmap.style.setProperty('--lm-s', S.toFixed(1) + 'px');
    const toW = (px, py) => new T.Vector3((px - W / 2) / S, 0, py / (S * SIN));
    const { nodes, regions } = readMap(lmap);
    const scene = new T.Scene();
    const disposables = [];
    const own = o => { disposables.push(o); return o; };
    const matLand = own(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    const matGlow = own(new T.MeshBasicMaterial({ vertexColors: true }));

    scene.add(new T.HemisphereLight(night ? 0xa9bcff : 0xffffff, night ? 0x1c2c24 : 0x8a9a80, night ? 2.4 : 2.6));
    const sun = new T.DirectionalLight(night ? 0xe3e9ff : 0xfff2dc, night ? 2.2 : 2.6);
    sun.position.set(-3, 6, 4); scene.add(sun);

    /* Laut: grid low-poly dengan warna mengikuti wilayah */
    const z0 = -400 / (S * SIN), z1 = (H + 600) / (S * SIN), seaW = W / S + 8;
    const seaGeo = own(new T.PlaneGeometry(seaW, z1 - z0, Math.max(8, Math.round(seaW / 0.8)), Math.max(8, Math.round((z1 - z0) / 0.8))));
    seaGeo.rotateX(-Math.PI / 2); seaGeo.translate(0, SEA_Y, (z0 + z1) / 2);
    const sp = seaGeo.attributes.position, seaCol = new Float32Array(sp.count * 3), tmp = new T.Color(), mix = new T.Color();
    const regColors = regions.map(g => new T.Color(night ? PAL[g.biome].seaN : PAL[g.biome].seaD));
    for (let i = 0; i < sp.count; i++) {
      const py = sp.getZ(i) * S * SIN - (SEA_Y * COS * S); // posisi di layar ≈ posisi wilayah di atasnya
      let k = regions.findIndex(g => py < g.y1 + 60); if (k < 0) k = regions.length - 1;
      tmp.copy(regColors[Math.max(0, k)] || new T.Color(night ? '#10303a' : '#5ab0bb'));
      const g = regions[k];
      if (g && regions[k + 1] && py > g.y1 - 80) { mix.copy(regColors[k + 1]); tmp.lerp(mix, Math.min(1, (py - (g.y1 - 80)) / 220)); }
      const v = (h3(sp.getX(i), 0, sp.getZ(i), 5) - 0.5) * 0.06;
      seaCol[i * 3] = Math.max(0, tmp.r + v); seaCol[i * 3 + 1] = Math.max(0, tmp.g + v); seaCol[i * 3 + 2] = Math.max(0, tmp.b + v);
    }
    seaGeo.setAttribute('color', new T.BufferAttribute(seaCol, 3));
    const sea = new T.Mesh(seaGeo, own(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: night ? 0x04100f : 0x0b2a30 })));
    scene.add(sea);
    const seaBase = Float32Array.from(sp.array);

    /* Pulau-pulau */
    const bobs = [], pulses = [], halos = [], faces = [];
    const curIdx = (nodes.find(n => n.kind === 'lvl' && n.current) || {}).i ?? -1;
    nodes.forEach((n, k) => {
      const p = toW(n.x, n.y), g = new T.Group();
      g.position.copy(p);
      const seed = 101 + k * 37 + (n.i || 0) * 13;
      let I;
      if (n.kind === 'lvl') {
        const lockd = n.state === 'locked';
        I = island(n.biome, 1, seed, { locked: lockd });
        decor(n.biome, I, 1, (seed % 628) / 100);
        const [hi, lo] = ST[n.state].map(c => new T.Color(c));
        I.land.add(new T.CylinderGeometry(0.4, 0.47, 0.14, 16), (x, y) => (y > 0.12 ? hi : lo), { m: M(0, 0.07, 0) });
        if (n.state === 'mastered') {
          const a = (seed % 628) / 100 + 2.3;
          I.land.add(new T.CylinderGeometry(0.014, 0.014, 0.46, 4), new T.Color('#c9c2b0'), { m: M(Math.sin(a) * 0.62, 0.23, Math.cos(a) * 0.62) });
          I.glow.add(new T.BoxGeometry(0.18, 0.11, 0.012), new T.Color('#ffc83d'), { m: M(Math.sin(a) * 0.62 + 0.09, 0.4, Math.cos(a) * 0.62) });
          const hl = halo(0xffc83d, 2.2, 0.28); hl.position.set(0, 0.3, 0); g.add(hl); halos.push(hl);
        }
        if (n.current) {
          const ring = new T.Mesh(own(new T.TorusGeometry(0.58, 0.028, 6, 48)), own(new T.MeshBasicMaterial({ color: 0xd4ef5e, transparent: true, opacity: 0.85 })));
          ring.rotation.x = Math.PI / 2; ring.position.y = 0.03; g.add(ring); pulses.push(ring);
          const hl = halo(0xcdeb4f, 2.6, 0.3); hl.position.set(0, 0.25, 0); g.add(hl); halos.push(hl);
        }
      } else if (n.kind === 'chest') {
        I = island(n.biome, 0.62, seed, { locked: !n.ready && !n.claimed && !n.guarded });
        chestObj(I, n.claimed, n.ready);
        if (n.ready && !n.claimed) { const hl = halo(0xffc83d, 1.8, 0.4); hl.position.set(0, 0.3, 0); g.add(hl); halos.push(hl); }
        g.rotation.y = -0.35;
      } else {
        I = island('bulan', 1.2, seed, { locked: false });
        towerObj(I, n.done);
        const moonH = Math.max(1.4, ((n.y - n.top) - 30) / (COS * S));
        const moon = new T.Group(), mc = n.done ? 0xfff1c2 : night ? 0x8b93ad : 0xe6e9f0;
        moon.add(new T.Mesh(own(new T.SphereGeometry(0.5, 24, 16)), own(new T.MeshBasicMaterial({ color: mc }))));
        const crater = own(new T.MeshBasicMaterial({ color: new T.Color(mc).multiplyScalar(n.done ? 0.86 : 0.78) }));
        [[-0.16, 0.12, 0.13], [0.15, -0.1, 0.09], [0.05, 0.22, 0.06], [-0.05, -0.22, 0.07]].forEach(([cx, cy, cr]) => { const m = new T.Mesh(own(new T.CircleGeometry(cr, 14)), crater); m.position.set(cx, cy, 0.49); moon.add(m); });
        moon.position.set(0.55, moonH, 0.2); moon.userData.faceCam = true; g.add(moon);
        const hl = halo(n.done ? 0xfff1c2 : 0xb8c4e8, n.done ? 3.4 : 2.4, n.done ? 0.45 : 0.22); hl.position.copy(moon.position); g.add(hl); halos.push(hl);
        faces.push(moon);
        if (n.done) { const lh = halo(0xffd98a, 1.4, 0.5); lh.position.set(0, 0.8, 0); g.add(lh); halos.push(lh); }
      }
      const lg = I.land.build(), gg = I.glow.build();
      if (lg) g.add(new T.Mesh(own(lg), matLand));
      if (gg) g.add(new T.Mesh(own(gg), matGlow));
      scene.add(g);
      bobs.push({ g, base: g.position.y, ph: k * 1.7, amp: n.kind === 'goal' ? 0.05 : 0.07 });
      n.w = p; n.r = n.kind === 'lvl' ? 1 : n.kind === 'chest' ? 0.62 : 1.2;
    });

    /* Batu loncatan antarpulau: menyala sampai level yang sudah dicapai */
    const lit = [], dim = [];
    for (let k = 0; k + 1 < nodes.length; k++) {
      const a = nodes[k], b = nodes[k + 1], on = reached(a, curIdx) && reached(b, curIdx);
      const A = a.w, B = b.w, mz = (A.z + B.z) / 2;
      const pt = t => { const u = 1 - t; return new T.Vector3(u * u * u * A.x + 3 * u * u * t * A.x + 3 * u * t * t * B.x + t * t * t * B.x, 0, u * u * u * A.z + 3 * u * u * t * mz + 3 * u * t * t * mz + t * t * t * B.z); };
      let len = 0, prev = pt(0); const samples = [prev];
      for (let s = 1; s <= 40; s++) { const q = pt(s / 40); len += q.distanceTo(prev); prev = q; samples.push(q); }
      const step = 0.36, count = Math.floor(len / step);
      for (let s = 1; s < count; s++) {
        const q = samples[Math.round(s / count * 40)];
        if (q.distanceTo(A) < a.r + 0.12 || q.distanceTo(B) < b.r + 0.12) continue;
        (on ? lit : dim).push(q);
      }
    }
    const stoneGeo = own(new T.CylinderGeometry(0.075, 0.09, 0.05, 6));
    const mkStones = (list, mat) => { if (!list.length) return; const im = new T.InstancedMesh(stoneGeo, mat, list.length), m4 = new T.Matrix4(); list.forEach((q, i) => { m4.makeTranslation(q.x, -0.02 + Math.sin(i * 1.3) * 0.02, q.z); im.setMatrixAt(i, m4); }); scene.add(im); };
    mkStones(lit, own(new T.MeshBasicMaterial({ color: 0xd4ef5e })));
    mkStones(dim, own(new T.MeshLambertMaterial({ color: night ? 0x5f6b70 : 0xa7a294, flatShading: true })));

    /* Kunang-kunang */
    const NF = Math.min(140, Math.round(H / 14)), fp = new Float32Array(NF * 3), fseed = [];
    const fr = rng(77);
    for (let i = 0; i < NF; i++) { const x = (fr() - 0.5) * (W / S), z = fr() * (H / (S * SIN)), y = 0.3 + fr() * 1.8; fp.set([x, y, z], i * 3); fseed.push([x, y, z, fr() * 6.28, 0.5 + fr()]); }
    const fGeo = own(new T.BufferGeometry()); fGeo.setAttribute('position', new T.BufferAttribute(fp, 3));
    const flies = new T.Points(fGeo, own(new T.PointsMaterial({ size: 7, sizeAttenuation: false, map: dotTex(), color: 0xd8f56a, transparent: true, opacity: night ? 0.95 : 0.4, blending: T.AdditiveBlending, depthWrite: false })));
    scene.add(flies);

    const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.5, 120);
    return { scene, cam, sea, seaBase, bobs, pulses, halos, faces, flies, fseed, disposables };
  }

  /* ---------- Siklus hidup ---------- */
  function renderer() {
    if (R) return R;
    const canvas = document.createElement('canvas');
    canvas.className = 'lm3d-canvas'; canvas.setAttribute('aria-hidden', 'true');
    const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); broken = true; if (cur) cur.fail(); });
    R = { r, canvas };
    return R;
  }

  function disposeScene(st) {
    if (!st) return;
    st.disposables.forEach(o => o.dispose && o.dispose());
    st.scene.traverse(o => { if (o.isSprite) o.material.dispose(); });
  }

  async function mount(lmap, opts = {}) {
    if (!lmap || broken) return false;
    try { await load(); } catch (e) { return false; }
    if (!lmap.isConnected) return false;
    if (cur) cur.stop();
    let rr;
    try { rr = renderer(); } catch (e) { broken = true; return false; }
    const { r, canvas } = rr;
    const ctx = { lmap, night: document.documentElement.dataset.theme !== 'light', alive: true };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    canvas.className = 'lm3d-canvas';
    lmap.prepend(canvas);
    lmap.classList.add('lmap-3d');
    canvas.style.opacity = '0';

    let st = null, visible = true, lastTop = NaN, lastT = 0, raf = 0, rebuildT = 0, lastW = 0, lastH = 0;
    const rebuild = () => {
      disposeScene(st);
      st = build(ctx); lastTop = NaN; lastW = lmap.clientWidth; lastH = lmap.scrollHeight;
      size();
      draw(performance.now(), true);
      requestAnimationFrame(() => { canvas.style.opacity = '1'; });
    };
    const size = () => {
      const h = Math.max(120, Math.min(window.innerHeight, lmap.scrollHeight));
      lmap.style.setProperty('--lm3d-h', h + 'px');
      r.setSize(lmap.clientWidth, h, false);
    };
    const draw = (now, force) => {
      const cr = canvas.getBoundingClientRect(), lr = lmap.getBoundingClientRect();
      const top = cr.top - lr.top, Hc = cr.height || 1, Wc = cr.width || 1;
      const moved = top !== lastTop;
      if (!force && !moved && (reduce || now - lastT < 33)) return;
      lastTop = top; lastT = now;
      const S = ctx.S, t = now / 1000, cam = st.cam;
      cam.left = -Wc / 2 / S; cam.right = Wc / 2 / S; cam.top = Hc / 2 / S; cam.bottom = -Hc / 2 / S; cam.updateProjectionMatrix();
      const zc = (top + Hc / 2) / (S * SIN);
      cam.position.set(0, 40 * SIN, zc + 40 * COS); cam.lookAt(0, 0, zc);
      st.faces.forEach(f => f.quaternion.copy(cam.quaternion)); // kawah bulan selalu menghadap kamera
      if (!reduce) {
        st.bobs.forEach(b => { b.g.position.y = b.base + Math.sin(t * 1.1 + b.ph) * b.amp; });
        st.pulses.forEach(m => { const k = (t * 0.8) % 1; m.scale.setScalar(1 + k * 0.35); m.material.opacity = 0.85 * (1 - k); });
        st.halos.forEach((h, i) => { h.material.opacity = h.userData.baseOpacity * (0.75 + 0.25 * Math.sin(t * 2 + i)); });
        const fp = st.flies.geometry.attributes.position;
        st.fseed.forEach(([x, y, z, ph, sp], i) => { fp.setXYZ(i, x + Math.sin(t * 0.4 * sp + ph) * 0.35, y + Math.sin(t * 0.7 * sp + ph * 2) * 0.25, z + Math.cos(t * 0.3 * sp + ph) * 0.3); });
        fp.needsUpdate = true;
        st.flies.material.opacity = (ctx.night ? 0.95 : 0.4) * (0.7 + 0.3 * Math.sin(t * 3));
        // Ombak: hanya baris laut yang terlihat yang digerakkan
        const sp2 = st.sea.geometry.attributes.position, a = sp2.array, b = st.seaBase;
        const zMin = (top - 200) / (S * SIN), zMax = (top + Hc + 400) / (S * SIN);
        for (let i = 0; i < a.length; i += 3) { const z = b[i + 2]; if (z < zMin || z > zMax) continue; a[i + 1] = b[i + 1] + Math.sin(b[i] * 1.6 + t * 1.2) * 0.05 + Math.cos(z * 1.1 + t * 0.9) * 0.05; }
        sp2.needsUpdate = true;
      }
      r.render(st.scene, cam);
    };
    const loop = now => {
      if (!ctx.alive) return;
      if (!lmap.isConnected || !canvas.isConnected) { api.stop(); return; }
      raf = requestAnimationFrame(loop);
      if (visible && !document.hidden) draw(now, false);
    };
    const io = new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); }, { rootMargin: '100px' });
    io.observe(lmap);
    const ro = new ResizeObserver(() => {
      clearTimeout(rebuildT);
      rebuildT = setTimeout(() => { if (!ctx.alive) return; if (Math.abs(lmap.clientWidth - lastW) > 1 || Math.abs(lmap.scrollHeight - lastH) > 1 || !st) rebuild(); }, 160);
    });
    ro.observe(lmap);
    const onResize = () => { size(); draw(performance.now(), true); };
    window.addEventListener('resize', onResize);

    const api = {
      stop() {
        if (!ctx.alive) return;
        ctx.alive = false; cancelAnimationFrame(raf); clearTimeout(rebuildT);
        io.disconnect(); ro.disconnect(); window.removeEventListener('resize', onResize);
        disposeScene(st); st = null;
        r.renderLists.dispose();
        if (canvas.parentNode === lmap) canvas.remove();
        if (cur === api) cur = null;
      },
      fail() { lmap.classList.remove('lmap-3d'); api.stop(); },
    };
    cur = api;
    try { rebuild(); } catch (e) { console.warn('[Map3D]', e); api.fail(); return false; }
    raf = requestAnimationFrame(loop);
    if (opts.onReady) opts.onReady();
    return true;
  }

  window.Map3D = { mount, home, thumb, preload: () => load().catch(() => {}), stop: () => cur && cur.stop() };
})();
