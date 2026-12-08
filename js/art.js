/* Kunang — ilustrasi & aset gamifikasi SVG beranimasi (tanpa file gambar).
   Maskot "Nala": kunang-kunang kecil yang perutnya menyala.
   Pose: idle, wave, happy, think, sleep, cheer, talk, sad, read, proud.
   Aset: logo, lambang rank, toples kunang (streak), bola cahaya (XP), peti quest, medali achievement,
   pemandangan sawah malam, langit + kunang-kunang melayang, sinar perayaan. */
(function () {
  let n = 0;
  const id = p => p + (++n);

  /* ================= Maskot Nala ================= */
  function mascot(size, pose, opts) {
    pose = pose || 'idle'; opts = opts || {};
    const glow = opts.glow == null ? (pose === 'sad' ? 0.35 : pose === 'sleep' ? 0.55 : 1) : Math.max(0, Math.min(1, opts.glow));
    const G = { head: id('nh'), crest: id('nc'), lamp: id('nl'), aura: id('na'), wing: id('nw'), eye: id('ne') };
    const closed = pose === 'sleep', smile = pose === 'happy' || pose === 'cheer' || pose === 'proud';
    const eyes = closed
      ? `<path d="M38 52q6 5 12 0M60 52q6 5 12 0" stroke="#fff7d6" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
      : smile
        ? `<path d="M38 54q6-8 12 0M60 54q6-8 12 0" stroke="#fff" stroke-width="4.2" fill="none" stroke-linecap="round"/>`
        : `<g class="n-eye"><ellipse cx="44" cy="51" rx="7.5" ry="9" fill="#fff"/><circle cx="${pose === 'think' ? 46.5 : pose === 'read' ? 44 : 45}" cy="${pose === 'think' ? 47.5 : pose === 'read' ? 55 : 52}" r="4.6" fill="#1b1446"/><circle cx="${pose === 'think' ? 48 : 46.5}" cy="${pose === 'read' ? 53 : 49.5}" r="1.8" fill="#fff"/></g>
           <g class="n-eye"><ellipse cx="66" cy="51" rx="7.5" ry="9" fill="#fff"/><circle cx="${pose === 'think' ? 68.5 : pose === 'read' ? 66 : 67}" cy="${pose === 'think' ? 47.5 : pose === 'read' ? 55 : 52}" r="4.6" fill="#1b1446"/><circle cx="${pose === 'think' ? 70 : 68.5}" cy="${pose === 'read' ? 53 : 49.5}" r="1.8" fill="#fff"/></g>`;
    const brows = pose === 'sad' ? `<path d="M37 40l11 3M73 40l-11 3" stroke="#ffd08a" stroke-width="2.6" stroke-linecap="round"/>`
      : pose === 'think' ? `<path d="M60 39q6-3 12 0" stroke="#ffd08a" stroke-width="2.6" fill="none" stroke-linecap="round"/>` : '';
    const mouth = closed ? `<ellipse cx="55" cy="64" rx="2.6" ry="2" fill="#ffb3a0" opacity=".8"/>`
      : pose === 'talk' ? `<ellipse class="n-talk" cx="55" cy="64" rx="5" ry="3.6" fill="#ff8f7a"/>`
        : pose === 'sad' ? `<path d="M49 67q6-5 12 0" stroke="#ffb3a0" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
          : pose === 'think' ? `<path d="M50 65h9" stroke="#ffb3a0" stroke-width="2.8" stroke-linecap="round"/>`
            : `<path d="M48 62q7 ${smile ? 8 : 5} 14 0${smile ? 'z' : ''}" stroke="#ffb3a0" stroke-width="2.8" fill="${smile ? '#ff8f7a' : 'none'}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const arm = (side, kind) => {
      const x = side < 0 ? 38 : 72, s = side;
      if (kind === 'wave') return `<g class="n-wave"><path d="M${x} 78q${12 * s} -8 ${16 * s} -24" stroke="#2c2566" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="${x + 16 * s}" cy="53" r="5.2" fill="#ff9a5c"/></g>`;
      if (kind === 'up') return `<g class="n-cheer-${side < 0 ? 'l' : 'r'}"><path d="M${x} 78q${10 * s} -10 ${14 * s} -26" stroke="#2c2566" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="${x + 14 * s}" cy="51" r="5.2" fill="#ff9a5c"/></g>`;
      if (kind === 'chin') return `<path d="M${x} 80q${-4 * s} -4 ${-8 * s} -12" stroke="#2c2566" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="${x - 8 * s}" cy="67" r="4.6" fill="#ff9a5c"/>`;
      if (kind === 'hip') return `<path d="M${x} 79q${10 * s} 2 ${8 * s} 12" stroke="#2c2566" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      if (kind === 'hold') return `<path d="M${x} 79q${-3 * s} 6 ${-10 * s} 8" stroke="#2c2566" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      return `<path d="M${x} 79q${8 * s} 6 ${9 * s} 14" stroke="#2c2566" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="${x + 9 * s}" cy="94" r="4.4" fill="#ff9a5c"/>`;
    };
    const arms = pose === 'wave' ? arm(-1, 'down') + arm(1, 'wave')
      : pose === 'cheer' ? arm(-1, 'up') + arm(1, 'up')
        : pose === 'think' ? arm(-1, 'down') + arm(1, 'chin')
          : pose === 'proud' ? arm(-1, 'hip') + arm(1, 'hip')
            : pose === 'read' ? arm(-1, 'hold') + arm(1, 'hold') : arm(-1, 'down') + arm(1, 'down');
    const book = pose === 'read' ? `<g class="n-book"><path d="M55 92c-7-4-14-5-21-3v15c7-2 14-1 21 3z" fill="#fff4dc"/><path d="M55 92c7-4 14-5 21-3v15c-7-2-14-1-21 3z" fill="#ffe7b8"/><path d="M55 92v15" stroke="#e0b56a" stroke-width="1.5"/><path d="M39 95c4-1 8-1 12 1M39 99c4-1 8-1 12 1M59 96c4-2 8-2 12-1M59 100c4-2 8-2 12-1" stroke="#d9a85a" stroke-width="1.2" fill="none"/></g>` : '';
    const extra = pose === 'sleep' ? `<g class="n-zzz" fill="#d7ceff" font-weight="800" font-family="sans-serif"><text x="88" y="24" font-size="14">z</text><text x="98" y="13" font-size="10">z</text></g>`
      : pose === 'think' ? `<g class="n-zzz"><circle cx="95" cy="24" r="10" fill="#fff" opacity=".92"/><circle cx="85" cy="36" r="3" fill="#fff" opacity=".8"/><text x="91" y="29" font-size="13" font-weight="800" fill="#5a3df0" font-family="sans-serif">?</text></g>`
        : pose === 'cheer' || pose === 'proud' ? `<g class="n-spark" fill="#ffd34d"><path d="M12 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M98 10l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/><circle cx="100" cy="44" r="2" fill="#d8ff7a"/></g>`
          : pose === 'sad' ? `<path class="n-tear" d="M72 60q-3 5 0 7q3-2 0-7z" fill="#9fe2ff"/>` : '';
    return `<svg class="nala nala-${pose}" width="${size}" height="${Math.round(size * 1.18)}" viewBox="0 0 110 130" aria-hidden="true" style="--glow:${glow}">
      <defs>
        <radialGradient id="${G.aura}"><stop offset="0" stop-color="#f4ff9a" stop-opacity=".9"/><stop offset=".45" stop-color="#c8f560" stop-opacity=".35"/><stop offset="1" stop-color="#c8f560" stop-opacity="0"/></radialGradient>
        <radialGradient id="${G.lamp}" cx="45%" cy="35%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#f1ff86"/><stop offset="1" stop-color="#a9e33f"/></radialGradient>
        <radialGradient id="${G.head}" cx="38%" cy="30%"><stop offset="0" stop-color="#5b4fc4"/><stop offset="1" stop-color="#2a2466"/></radialGradient>
        <linearGradient id="${G.crest}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb066"/><stop offset="1" stop-color="#ff6f3c"/></linearGradient>
        <linearGradient id="${G.wing}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f6ff" stop-opacity=".75"/><stop offset="1" stop-color="#9fd8ff" stop-opacity=".25"/></linearGradient>
      </defs>
      <ellipse class="n-shadow" cx="55" cy="126" rx="20" ry="3.5" fill="#d8ff7a" opacity="${(0.12 + 0.2 * glow).toFixed(2)}"/>
      <g class="n-body">
        <circle class="n-aura" cx="55" cy="100" r="38" fill="url(#${G.aura})" opacity="${glow.toFixed(2)}"/>
        <g class="n-wing-l"><ellipse cx="30" cy="70" rx="15" ry="25" transform="rotate(-32 30 70)" fill="url(#${G.wing})" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.4"/><path d="M33 56q-6 12-8 26" stroke="#fff" stroke-opacity=".4" stroke-width="1.2" fill="none"/></g>
        <g class="n-wing-r"><ellipse cx="80" cy="70" rx="15" ry="25" transform="rotate(32 80 70)" fill="url(#${G.wing})" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.4"/><path d="M77 56q6 12 8 26" stroke="#fff" stroke-opacity=".4" stroke-width="1.2" fill="none"/></g>
        <path class="n-lamp" d="M55 82c13 0 21 9 21 20 0 12-9 21-21 21s-21-9-21-21c0-11 8-20 21-20z" fill="url(#${G.lamp})" style="filter:saturate(${(0.35 + 0.65 * glow).toFixed(2)}) brightness(${(0.55 + 0.45 * glow).toFixed(2)})"/>
        <path d="M37 98q18 6 36 0M38 108q17 5 34 0" stroke="#86c22f" stroke-opacity=".45" stroke-width="1.6" fill="none"/>
        <ellipse cx="48" cy="92" rx="5" ry="3" fill="#fff" opacity=".55"/>
        <ellipse cx="55" cy="79" rx="16" ry="7" fill="#2c2566"/>
        ${arms}${book}
        <g class="n-head">
          <path d="M45 23q-5-10-11-15" stroke="#2c2566" stroke-width="3" fill="none" stroke-linecap="round"/><circle class="n-ant" cx="33" cy="7" r="3.6" fill="#f1ff86"/>
          <path d="M65 23q5-10 11-15" stroke="#2c2566" stroke-width="3" fill="none" stroke-linecap="round"/><circle class="n-ant n-ant2" cx="77" cy="7" r="3.6" fill="#f1ff86"/>
          <circle cx="55" cy="48" r="29" fill="url(#${G.head})"/>
          <path d="M30 35a27 27 0 0 1 50 0q-25-9-50 0z" fill="url(#${G.crest})"/>
          <path d="M37 27q8-6 18-6" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>
          ${brows}${eyes}${mouth}
          <ellipse cx="35" cy="61" rx="5.2" ry="3.2" fill="#ff8fb1" opacity="${smile ? .7 : .45}"/><ellipse cx="75" cy="61" rx="5.2" ry="3.2" fill="#ff8fb1" opacity="${smile ? .7 : .45}"/>
        </g>
      </g>${extra}
    </svg>`;
  }

  /* ================= Logo ================= */
  function logo(size) {
    const a = id('la'), l = id('ll'), h = id('lh'), w = id('lw');
    return `<svg class="logo-svg" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="${a}"><stop offset="0" stop-color="#f4ff9a" stop-opacity=".95"/><stop offset=".5" stop-color="#c8f560" stop-opacity=".3"/><stop offset="1" stop-color="#c8f560" stop-opacity="0"/></radialGradient>
        <radialGradient id="${l}" cx="45%" cy="35%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#f1ff86"/><stop offset="1" stop-color="#a9e33f"/></radialGradient>
        <linearGradient id="${h}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb066"/><stop offset="1" stop-color="#ff6f3c"/></linearGradient>
        <linearGradient id="${w}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#9fd8ff" stop-opacity=".35"/></linearGradient>
      </defs>
      <circle class="logo-aura" cx="60" cy="74" r="44" fill="url(#${a})"/>
      <g class="logo-wings"><ellipse cx="38" cy="52" rx="14" ry="24" transform="rotate(-40 38 52)" fill="url(#${w})"/><ellipse cx="82" cy="52" rx="14" ry="24" transform="rotate(40 82 52)" fill="url(#${w})"/></g>
      <path d="M60 50c14 0 22 10 22 22 0 15-10 26-22 26S38 87 38 72c0-12 8-22 22-22z" fill="url(#${l})"/>
      <circle cx="60" cy="38" r="16" fill="#2c2566"/>
      <path d="M45 33a15.5 15.5 0 0 1 30 0q-15-6-30 0z" fill="url(#${h})"/>
      <ellipse cx="54" cy="41" rx="3.6" ry="4.3" fill="#fff"/><ellipse cx="66" cy="41" rx="3.6" ry="4.3" fill="#fff"/>
      <circle cx="54.6" cy="41.6" r="2.2" fill="#1b1446"/><circle cx="66.6" cy="41.6" r="2.2" fill="#1b1446"/>
      <circle cx="55.3" cy="40.6" r=".8" fill="#fff"/><circle cx="67.3" cy="40.6" r=".8" fill="#fff"/>
      <path d="M56.5 48q3.5 3 7 0" stroke="#ffb3a0" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="50" cy="47" rx="2.4" ry="1.5" fill="#ff8fb1" opacity=".6"/><ellipse cx="70" cy="47" rx="2.4" ry="1.5" fill="#ff8fb1" opacity=".6"/>
      <path d="M53 24q-3-7-8-11M67 24q3-7 8-11" stroke="#2c2566" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle class="logo-tip" cx="44" cy="12" r="3.4" fill="#f1ff86"/><circle class="logo-tip" cx="76" cy="12" r="3.4" fill="#f1ff86"/>
      <path class="logo-spark" d="M96 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffd34d"/>
    </svg>`;
  }

  /* ================= Lambang rank (6 tingkat) ================= */
  // Percik → Kerlip → Pijar → Nyala → Suar → Purnama
  const TIERS = [['#d6f7c4', '#4fae5e'], ['#c9f2ff', '#2a8fd6'], ['#ffe2a8', '#e08a1e'], ['#ffd0b0', '#e8562a'], ['#e7d8ff', '#7b4cf0'], ['#fff6c4', '#f0b000']];
  function badge(size, tier) {
    tier = Math.max(0, Math.min(5, tier || 0));
    const [a, b] = TIERS[tier];
    const g = id('bg'), r = id('br'), lamp = id('bl'), sh = id('bh'), au = id('ba');
    const rays = tier >= 3 ? `<g class="badge-rays" opacity=".85">${Array.from({ length: 12 }, (_, i) => `<path d="M60 60L${(60 + 58 * Math.cos(i * Math.PI / 6 - 0.13)).toFixed(1)} ${(60 + 58 * Math.sin(i * Math.PI / 6 - 0.13)).toFixed(1)}L${(60 + 58 * Math.cos(i * Math.PI / 6 + 0.13)).toFixed(1)} ${(60 + 58 * Math.sin(i * Math.PI / 6 + 0.13)).toFixed(1)}z" fill="${b}" opacity=".35"/>`).join('')}</g>` : '';
    const dots = Array.from({ length: tier + 1 }, (_, i) => `<circle cx="${60 - tier * 6 + i * 12}" cy="101" r="3.4" fill="#fff8d0" stroke="${b}" stroke-width="1.4"/>`).join('');
    return `<svg class="badge-svg" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
        <linearGradient id="${r}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d3590"/><stop offset="1" stop-color="#1c1650"/></linearGradient>
        <radialGradient id="${lamp}" cx="45%" cy="35%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#f1ff86"/><stop offset="1" stop-color="#a9e33f"/></radialGradient>
        <radialGradient id="${au}"><stop offset="0" stop-color="#f4ff9a" stop-opacity=".9"/><stop offset="1" stop-color="#c8f560" stop-opacity="0"/></radialGradient>
        <linearGradient id="${sh}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <clipPath id="${sh}c"><path d="M60 14l38 22v44L60 104 22 80V36z"/></clipPath>
      </defs>
      ${rays}
      ${tier >= 2 ? `<g class="badge-wings"><path d="M24 46c-16-6-22 8-16 22 6-4 12-6 18-6zM96 46c16-6 22 8 16 22-6-4-12-6-18-6z" fill="url(#${g})" opacity=".9"/></g>` : ''}
      <path d="M60 8l44 25v52L60 110 16 85V33z" fill="url(#${g})"/>
      <path d="M60 14l38 22v44L60 104 22 80V36z" fill="url(#${r})"/>
      <circle cx="60" cy="58" r="26" fill="url(#${au})" class="badge-glow"/>
      <g transform="translate(60 58)">
        <ellipse cx="-11" cy="-6" rx="7" ry="13" transform="rotate(-35 -11 -6)" fill="#e9f6ff" opacity=".7"/><ellipse cx="11" cy="-6" rx="7" ry="13" transform="rotate(35 11 -6)" fill="#e9f6ff" opacity=".7"/>
        <path d="M0 -4c8 0 13 6 13 13 0 8-6 14-13 14s-13-6-13-14c0-7 5-13 13-13z" fill="url(#${lamp})"/>
        <circle cx="0" cy="-12" r="8.5" fill="#2c2566"/><path d="M-8.5 -13a8.5 8.5 0 0 1 17 0q-8.5-4-17 0z" fill="#ff8a3d"/>
      </g>
      <g clip-path="url(#${sh}c)"><rect class="badge-shine" x="-40" y="0" width="30" height="120" fill="url(#${sh})" transform="skewX(-20)"/></g>
      ${dots}
      ${tier >= 5 ? `<path d="M44 10l6 7 10-11 10 11 6-7 2 12H42z" fill="#ffd34d" stroke="#fff3" stroke-width="1"/>` : tier >= 4 ? `<path d="M52 4l8 9 8-9 1 9H51z" fill="#ffd34d"/>` : ''}
    </svg>`;
  }
  const RANK_NAMES = ['Percik', 'Kerlip', 'Pijar', 'Nyala', 'Suar', 'Purnama'];

  /* ================= Toples kunang (streak) ================= */
  // state: on | pending | dim | frozen. count: jumlah hari streak (kunang di dalam toples, maks 7 terlihat).
  function jar(size, state, count) {
    state = state || 'on'; count = Math.max(0, count | 0);
    const g = id('jg'), gl = id('jl'), lid = id('jd');
    const lit = state === 'dim' ? 0 : Math.min(7, Math.max(state === 'frozen' ? 1 : 1, count || (state === 'on' ? 1 : 0)));
    const spots = [[48, 70], [66, 62], [56, 84], [40, 88], [70, 82], [58, 58], [46, 56]];
    const flies = spots.map(([x, y], i) => i < lit
      ? `<g class="jar-fly" style="animation-delay:${(i * 0.37).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="9" fill="url(#${gl})"/><circle cx="${x}" cy="${y}" r="3.4" fill="#fffbe0"/></g>`
      : i < 3 && state === 'dim' ? `<circle cx="${x}" cy="${y}" r="2.2" fill="#6c6890" opacity=".7"/>` : '').join('');
    return `<svg class="jar-svg jar-${state}" width="${size}" height="${size}" viewBox="0 0 110 110" aria-hidden="true">
      <defs>
        <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bfe8ff" stop-opacity=".35"/><stop offset=".3" stop-color="#ffffff" stop-opacity=".12"/><stop offset="1" stop-color="#9fd8ff" stop-opacity=".28"/></linearGradient>
        <radialGradient id="${gl}"><stop offset="0" stop-color="${state === 'frozen' ? '#d6f6ff' : '#f6ffb0'}"/><stop offset=".5" stop-color="${state === 'frozen' ? '#7fdcff' : '#d8ff5a'}" stop-opacity=".55"/><stop offset="1" stop-color="#c8f560" stop-opacity="0"/></radialGradient>
        <linearGradient id="${lid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb066"/><stop offset="1" stop-color="#d9622f"/></linearGradient>
      </defs>
      ${state !== 'dim' ? `<circle class="jar-aura" cx="55" cy="72" r="${30 + lit * 3}" fill="url(#${gl})" opacity=".55"/>` : ''}
      <path d="M34 34h42v8c8 6 12 14 12 24v24c0 9-6 14-15 14H37c-9 0-15-5-15-14V66c0-10 4-18 12-24z" fill="url(#${g})" stroke="#d6efff" stroke-opacity=".7" stroke-width="2"/>
      <rect x="31" y="22" width="48" height="13" rx="5" fill="url(#${lid})"/>
      <path d="M36 28h38" stroke="#ffd2a8" stroke-width="2" stroke-linecap="round" opacity=".7"/>
      <path d="M30 60c0-8 3-13 7-16" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${flies}
      ${state === 'frozen' ? `<path d="M55 10v12M49 14l12 4M61 14l-12 4" stroke="#bfefff" stroke-width="2.4" stroke-linecap="round"/>` : ''}
    </svg>`;
  }

  /* ================= Bola cahaya (XP) ================= */
  function orb(size) {
    const g = id('og'), a = id('oa');
    return `<svg class="orb-svg" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">
      <defs><radialGradient id="${a}"><stop offset="0" stop-color="#f4ff9a" stop-opacity=".9"/><stop offset="1" stop-color="#c8f560" stop-opacity="0"/></radialGradient>
      <radialGradient id="${g}" cx="38%" cy="32%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".55" stop-color="#ffd34d"/><stop offset="1" stop-color="#f08a1e"/></radialGradient></defs>
      <circle class="orb-aura" cx="20" cy="20" r="19" fill="url(#${a})"/>
      <circle cx="20" cy="20" r="11" fill="url(#${g})"/>
      <path d="M20 12l1.6 4.4L26 18l-4.4 1.6L20 24l-1.6-4.4L14 18l4.4-1.6z" fill="#fff" opacity=".9"/>
    </svg>`;
  }

  /* ================= Peti quest ================= */
  function chest(size, open) {
    const g = id('cg'), m = id('cm'), a = id('ca');
    return `<svg class="chest-svg${open ? ' open' : ''}" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c46a32"/><stop offset="1" stop-color="#7a3a1a"/></linearGradient>
      <linearGradient id="${m}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe07a"/><stop offset="1" stop-color="#e0a020"/></linearGradient>
      <radialGradient id="${a}"><stop offset="0" stop-color="#f6ffb0"/><stop offset="1" stop-color="#c8f560" stop-opacity="0"/></radialGradient></defs>
      ${open ? `<circle class="chest-glow" cx="50" cy="46" r="34" fill="url(#${a})"/><g class="chest-flies"><circle cx="38" cy="30" r="3" fill="#f1ff86"/><circle cx="60" cy="22" r="2.4" fill="#f1ff86"/><circle cx="52" cy="36" r="2" fill="#fffbe0"/></g>` : ''}
      <rect x="16" y="50" width="68" height="36" rx="6" fill="url(#${g})"/>
      <rect x="16" y="62" width="68" height="6" fill="url(#${m})"/>
      <g class="chest-lid">${open
        ? `<path d="M18 48l6-22h52l6 22z" fill="url(#${g})" transform="rotate(-14 18 48)"/>`
        : `<path d="M16 52c0-14 10-22 34-22s34 8 34 22z" fill="url(#${g})"/><path d="M16 50h68" stroke="url(#${m})" stroke-width="5"/>`}</g>
      <rect x="44" y="56" width="12" height="16" rx="3" fill="url(#${m})"/><circle cx="50" cy="63" r="2.4" fill="#7a3a1a"/>
      <path d="M22 54v28M78 54v28" stroke="url(#${m})" stroke-width="4"/>
    </svg>`;
  }

  /* ================= Medali achievement ================= */
  function medal(size, icon, tone, locked) {
    const g = id('mg'), r = id('mr');
    const C = { violet: ['#c9b6ff', '#6b46e8'], cyan: ['#c9f2ff', '#1f9ad6'], orange: ['#ffd2a8', '#e8622a'], pink: ['#ffc8d8', '#d63d73'], green: ['#d6f7c4', '#3fae5a'], blue: ['#c8dcff', '#3b6ff0'], gold: ['#fff1b0', '#e09a00'] }[tone] || ['#fff1b0', '#e09a00'];
    const inner = window.Icons ? Icons.I(icon || 'medal', 30) : '';
    return `<svg class="medal-svg${locked ? ' locked' : ''}" width="${size}" height="${size}" viewBox="0 0 80 80" aria-hidden="true">
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C[0]}"/><stop offset="1" stop-color="${C[1]}"/></linearGradient>
      <linearGradient id="${r}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#e0a020"/></linearGradient></defs>
      <path d="M24 52l-8 22 10-4 6 8 6-18zM56 52l8 22-10-4-6 8-6-18z" fill="${C[1]}" opacity=".85"/>
      <circle cx="40" cy="36" r="30" fill="url(#${r})"/>
      <circle cx="40" cy="36" r="25" fill="url(#${g})"/>
      <circle cx="40" cy="36" r="25" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 4"/>
      <path d="M22 24a22 22 0 0 1 20-10" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g transform="translate(25 21)" color="#ffffff">${inner.replace('<svg ', '<svg x="0" y="0" ')}</g>
    </svg>`;
  }

  /* ================= Pemandangan sawah malam ================= */
  function scene(h) {
    const k = id('sk'), m = id('sm'), f = id('sf');
    const flies = Array.from({ length: 9 }, (_, i) => `<circle class="scene-fly" cx="${30 + (i * 41) % 300}" cy="${60 + (i * 23) % 60}" r="${1.6 + (i % 3) * 0.7}" fill="#f1ff86" style="animation-delay:${(i * 0.6).toFixed(1)}s"/>`).join('');
    return `<svg class="scene-svg" width="100%" height="${h || 150}" viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs><linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2470"/><stop offset="1" stop-color="#171248"/></linearGradient>
      <linearGradient id="${m}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3290"/><stop offset="1" stop-color="#211a5c"/></linearGradient>
      <radialGradient id="${f}"><stop offset="0" stop-color="#fff6c4"/><stop offset="1" stop-color="#ffe07a" stop-opacity="0"/></radialGradient></defs>
      <circle cx="290" cy="30" r="22" fill="url(#${f})" opacity=".55"/><circle cx="290" cy="30" r="11" fill="#fff6d6"/>
      <path d="M0 96l46-38 30 22 40-44 44 40 30-18 52 38H0z" fill="url(#${m})" opacity=".8"/>
      <path d="M200 98l50-42 36 26 30-18 44 34z" fill="url(#${m})" opacity=".6"/>
      <path d="M0 100q90-16 180-4t180-6v60H0z" fill="url(#${k})"/>
      <path d="M0 112q90-12 180-2t180-4M0 126q90-10 180 0t180-4M0 140q90-8 180 0t180-2" stroke="#4fae5e" stroke-opacity=".55" stroke-width="2" fill="none"/>
      <g stroke="#5fd17a" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round">${Array.from({ length: 28 }, (_, i) => { const x = 6 + i * 13, y = 106 + (i % 4) * 9; return `<path d="M${x} ${y}v-7M${x} ${y}l-3-6M${x} ${y}l3-6"/>`; }).join('')}</g>
      <g transform="translate(40 92)"><path d="M0 0l14-12 14 12z" fill="#3b2a6e"/><rect x="3" y="0" width="22" height="12" fill="#2c2160"/><rect x="11" y="4" width="6" height="8" fill="#ffd34d" opacity=".85"/></g>
      ${flies}
    </svg>`;
  }

  /* ================= Langit: bintang + kunang-kunang melayang ================= */
  function sky() {
    const stars = Array.from({ length: 30 }, (_, i) => { const x = (i * 53) % 100, y = (i * 37) % 100, s = 1 + (i % 3) * 0.6, d = (i % 7) * 0.6; return `<i style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:${d}s"></i>`; }).join('');
    const flies = Array.from({ length: 10 }, (_, i) => `<em style="left:${(i * 37 + 7) % 100}%;top:${(i * 61 + 20) % 90}%;animation-delay:${(i * 1.3).toFixed(1)}s;animation-duration:${(9 + (i % 4) * 3)}s"></em>`).join('');
    return `<div class="sky-layer" aria-hidden="true">${stars}${flies}<b class="shooting"></b></div>`;
  }

  /* ================= Sinar perayaan ================= */
  function rays(size) {
    return `<svg class="rays-svg" width="${size}" height="${size}" viewBox="0 0 200 200" aria-hidden="true"><g fill="#ffe07a" opacity=".22">${Array.from({ length: 16 }, (_, i) => { const a1 = i * Math.PI / 8 - 0.09, a2 = i * Math.PI / 8 + 0.09; return `<path d="M100 100L${(100 + 100 * Math.cos(a1)).toFixed(1)} ${(100 + 100 * Math.sin(a1)).toFixed(1)}L${(100 + 100 * Math.cos(a2)).toFixed(1)} ${(100 + 100 * Math.sin(a2)).toFixed(1)}z"/>`; }).join('')}</g></svg>`;
  }


  /* ================= Peta level: wilayah bertema ================= */
  const BIOMES = [
    { id: 'sawah', name: 'Sawah Senja', sub: 'Langkah pertama di pematang', top: '#1d3a52', bot: '#123c34', accent: '#9be07a', ic: 'sprout' },
    { id: 'hutan', name: 'Hutan Bambu', sub: 'Rimbun dan penuh rahasia', top: '#14341f', bot: '#0f2a2a', accent: '#5fd17a', ic: 'layers' },
    { id: 'danau', name: 'Danau Kabut', sub: 'Tenang, dalam, dan jernih', top: '#12305a', bot: '#0d2244', accent: '#7cc4ff', ic: 'compass' },
    { id: 'gunung', name: 'Gunung Api', sub: 'Tantangan makin menanjak', top: '#2c1a44', bot: '#3d1c2a', accent: '#ff9a52', ic: 'zap' },
    { id: 'candi', name: 'Candi Bulan', sub: 'Jejak para cendekia', top: '#2b2552', bot: '#3a2c1c', accent: '#ffc83d', ic: 'landmark' },
    { id: 'pantai', name: 'Pantai Karang', sub: 'Ombak ilmu yang luas', top: '#0f3d4c', bot: '#0b2f3f', accent: '#2ed3a0', ic: 'globe' },
    { id: 'langit', name: 'Langit Purnama', sub: 'Puncak cahaya kunang', top: '#1d1754', bot: '#0b0e2c', accent: '#c9b6ff', ic: 'moon' },
  ];
  const SPR = {
    sawah: [
      () => `<g stroke="#7fd67a" stroke-width="2.4" stroke-linecap="round" fill="none">${[10, 22, 34, 46, 58, 70].map((x, i) => `<path d="M${x} 74v-${18 + (i % 3) * 6}M${x} 70q-6-10-8-18M${x} 70q6-10 8-18"/>`).join('')}</g><path d="M0 76q40-8 80 0v4H0z" fill="#2c5a3a"/><circle cx="62" cy="40" r="2.4" fill="#f1ff86" class="spr-fly"/>`,
      () => `<path d="M14 50l26-20 26 20z" fill="#7a5a3a"/><path d="M10 52l30-24 30 24" stroke="#a37a4a" stroke-width="3" fill="none"/><rect x="20" y="50" width="40" height="22" fill="#4a3424"/><rect x="34" y="56" width="12" height="16" fill="#ffd34d" opacity=".85"/><path d="M0 74q40-6 80 0v6H0z" fill="#2c5a3a"/>`,
      () => `<path d="M40 18v54M24 34h32" stroke="#8a6a4a" stroke-width="3.5" stroke-linecap="round"/><circle cx="40" cy="16" r="8" fill="#e5c07b"/><path d="M28 14l12-10 12 10z" fill="#c99a4a"/><path d="M26 34l-4 14M54 34l4 14" stroke="#e5c07b" stroke-width="3" stroke-linecap="round"/><path d="M0 74q40-6 80 0v6H0z" fill="#2c5a3a"/>`,
    ],
    hutan: [
      () => `<g>${[16, 30, 46, 60].map((x, i) => `<rect x="${x}" y="${8 + i * 4}" width="7" height="${70 - i * 4}" rx="3" fill="${i % 2 ? '#3f8f4f' : '#4fae5e'}"/><path d="M${x} ${24 + i * 6}h7M${x} ${44 + i * 3}h7" stroke="#2c6a3a" stroke-width="2"/><path d="M${x + 7} ${20 + i * 5}q10-4 14 2" stroke="#5fd17a" stroke-width="2.4" fill="none"/>`).join('')}</g>`,
      () => `<rect x="36" y="46" width="8" height="28" fill="#5a3d26"/><circle cx="40" cy="34" r="22" fill="#2f7a44"/><circle cx="28" cy="40" r="13" fill="#3b8f52"/><circle cx="54" cy="38" r="14" fill="#358549"/><circle cx="34" cy="26" r="3" fill="#f1ff86" class="spr-fly"/>`,
      () => `<path d="M40 74c0-14-4-24-14-30M40 74c0-16 6-26 16-30M40 74c-2-10-10-16-20-16M40 74c2-12 12-18 22-16" stroke="#5fd17a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="22" cy="66" rx="8" ry="5" fill="#ff8f7a"/><rect x="20" y="66" width="4" height="8" fill="#f2e3d0"/>`,
    ],
    danau: [
      () => `<ellipse cx="40" cy="62" rx="38" ry="12" fill="#2a6ab0" opacity=".7"/><path d="M14 60q8-3 16 0t16 0" stroke="#9fd8ff" stroke-width="1.8" fill="none" opacity=".7"/><path d="M26 52h28l-5 7H31z" fill="#8a5a3a"/><path d="M40 52V34l12 14z" fill="#e8eef8"/>`,
      () => `<ellipse cx="40" cy="64" rx="34" ry="9" fill="#2a6ab0" opacity=".65"/><g fill="#ff8fb1"><path d="M40 56c-6-4-6-12 0-16 6 4 6 12 0 16z"/><path d="M40 58c-9-1-14-8-12-14 7 1 11 8 12 14zM40 58c9-1 14-8 12-14-7 1-11 8-12 14z" opacity=".85"/></g><ellipse cx="22" cy="64" rx="9" ry="3.5" fill="#3f8f4f"/>`,
      () => `<g stroke="#5fa86a" stroke-width="2.4" stroke-linecap="round">${[18, 26, 34, 50, 58].map((x, i) => `<path d="M${x} 74v-${22 + (i % 2) * 10}"/>`).join('')}</g><g fill="#8a5a3a">${[18, 34, 58].map((x, i) => `<rect x="${x - 2}" y="${46 - (i % 2) * 10}" width="4" height="10" rx="2"/>`).join('')}</g><ellipse cx="40" cy="74" rx="36" ry="5" fill="#2a6ab0" opacity=".6"/>`,
    ],
    gunung: [
      () => `<path d="M4 76l28-44h16l28 44z" fill="#4a2c5a"/><path d="M32 32h16l-4 8-4-4-4 4z" fill="#ff7a3d"/><path d="M38 30c-4-8 2-14 0-22M44 28c4-6 0-12 4-18" stroke="#c9c2d8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55" class="spr-smoke"/><path d="M36 40l-6 16M44 40l4 12" stroke="#ff9a52" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`,
      () => `<path d="M10 74l10-14 12 4 10-10 14 8 14 12z" fill="#5a3a6a"/><path d="M20 60l6 2M42 54l4 4" stroke="#7a5a8a" stroke-width="2"/><circle cx="58" cy="40" r="2.4" fill="#f1ff86" class="spr-fly"/>`,
      () => `<g>${[22, 40, 58].map((x, i) => `<path d="M${x} ${14 + (i % 2) * 8}l-12 22h7l-10 18h30l-10-18h7z" fill="${i % 2 ? '#2f6a4a' : '#3b7a55'}"/><rect x="${x - 2}" y="${62}" width="4" height="10" fill="#4a3424"/>`).join('')}</g>`,
    ],
    candi: [
      () => `<path d="M40 12l4 8h-8z" fill="#ffc83d"/><path d="M30 34c0-8 4-14 10-14s10 6 10 14z" fill="#8a7a9a"/><rect x="24" y="34" width="32" height="8" fill="#6f6280"/><rect x="18" y="42" width="44" height="10" fill="#5f5470"/><rect x="12" y="52" width="56" height="22" fill="#4f4560"/><path d="M18 60h44M18 66h44" stroke="#3f3650" stroke-width="2"/><rect x="34" y="58" width="12" height="16" fill="#2a2440"/>`,
      () => `<path d="M10 74V36l6-6 4 4 4-8 6 6v42zM70 74V36l-6-6-4 4-4-8-6 6v42z" fill="#6f6280"/><path d="M14 46h12M54 46h12M14 58h12M54 58h12" stroke="#4f4560" stroke-width="2"/><circle cx="40" cy="36" r="9" fill="#fff6d6" opacity=".9"/>`,
      () => `<rect x="38" y="30" width="4" height="44" fill="#8a6a4a"/><path d="M30 22h20l-4 10H34z" fill="#c99a4a"/><rect x="32" y="16" width="16" height="6" rx="2" fill="#a37a4a"/><circle cx="40" cy="27" r="4" fill="#ffd34d" class="spr-glow"/>`,
    ],
    pantai: [
      () => `<path d="M40 74c2-18 0-34-6-46" stroke="#8a6a4a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M34 28c-12-6-22-2-26 6 10-4 18-2 26-6zM34 28c4-12 14-16 24-14-10 2-16 8-24 14zM34 28c12-4 22 2 26 10-10-6-18-6-26-10zM34 28c-6-10-16-12-22-8 8 0 16 4 22 8z" fill="#3fae6a"/><path d="M0 74q40-8 80 0v6H0z" fill="#e5c07b"/>`,
      () => `<path d="M30 74V30h20v44z" fill="#e8eef8"/><path d="M30 40h20M30 54h20M30 68h20" stroke="#d62f2f" stroke-width="6"/><path d="M26 30h28l-4-10H30z" fill="#4a3a5a"/><circle cx="40" cy="16" r="5" fill="#ffd34d" class="spr-glow"/><path d="M44 16l30-8v16z" fill="#ffd34d" opacity=".25"/>`,
      () => `<path d="M0 66q10-6 20 0t20 0 20 0 20 0v14H0z" fill="#2a8fb0" opacity=".7"/><path d="M22 62c-4-10 2-18 8-14-2 4 0 8 4 10M50 60l4-12 4 12M46 56l8-2 8 2" stroke="#ff8fb1" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M60 74c-4-6 4-10 8-4" stroke="#ffd2a8" stroke-width="3" fill="none"/>`,
    ],
    langit: [
      () => `<circle cx="40" cy="38" r="22" fill="#fff6d6"/><circle cx="32" cy="32" r="5" fill="#e8dfbf"/><circle cx="48" cy="44" r="4" fill="#e8dfbf"/><circle cx="44" cy="28" r="2.5" fill="#e8dfbf"/>`,
      () => `<g fill="#fff">${[[16, 20, 2], [60, 14, 2.6], [40, 40, 1.8], [24, 60, 2.2], [64, 54, 1.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="spr-twinkle"/>`).join('')}</g><path d="M16 20l24 20 24-26M40 40l-16 20M40 40l24 14" stroke="#c9b6ff" stroke-width="1" opacity=".5"/>`,
      () => `<path d="M14 54c-8 0-10-12 0-14 2-10 16-12 20-4 6-6 18-2 16 8 8 0 10 10 2 10z" fill="#c9c2f0" opacity=".85"/><circle cx="58" cy="26" r="3" fill="#f1ff86" class="spr-fly"/>`,
    ],
  };
  function sprite(biome, k) { const list = SPR[biome] || SPR.sawah; return `<svg class="spr" viewBox="0 0 80 80" aria-hidden="true">${list[k % list.length]()}</svg>`; }

  window.Art = { BIOMES, sprite, mascot, logo, badge, jar, orb, chest, medal, scene, islands: () => scene(150), sky, rays, TIERS, RANK_NAMES };
})();
