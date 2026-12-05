/* EduOS — ilustrasi SVG beranimasi (ringan, tanpa file gambar).
   Maskot "Edu": robot kecil melayang dengan pose: idle, wave, happy, think, sleep, cheer, talk. */
(function () {
  let n = 0;
  const id = p => p + (++n);

  function mascot(size, pose) {
    pose = pose || 'idle';
    const g1 = id('mg'), g2 = id('mv'), g3 = id('me'), g4 = id('mb'), g5 = id('mj');
    const closed = pose === 'sleep', smile = pose === 'happy' || pose === 'cheer';
    const eyes = closed
      ? `<path d="M37 50q5 4 10 0M63 50q5 4 10 0" stroke="#7fdfff" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
      : smile
        ? `<path d="M37 52q5-7 10 0M63 52q5-7 10 0" stroke="url(#${g3})" stroke-width="5" fill="none" stroke-linecap="round"/>`
        : `<g class="edu-eye"><ellipse cx="42" cy="50" rx="6" ry="8" fill="url(#${g3})"/><circle cx="44" cy="47" r="2.2" fill="#fff"/></g>
           <g class="edu-eye"><ellipse cx="68" cy="50" rx="6" ry="8" fill="url(#${g3})"/><circle cx="70" cy="47" r="2.2" fill="#fff"/></g>`;
    const mouth = closed ? '' : pose === 'talk'
      ? `<ellipse class="edu-talk" cx="55" cy="63" rx="5" ry="3" fill="#38e1ff"/>`
      : pose === 'think' ? `<path d="M49 64h12" stroke="#38e1ff" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M48 61q7 ${smile ? 7 : 5} 14 0" stroke="#38e1ff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const armL = pose === 'cheer' ? `<g class="edu-arm-l2"><rect x="10" y="70" width="12" height="26" rx="6" fill="url(#${g1})" transform="rotate(-150 16 82)"/></g>`
      : `<rect x="12" y="84" width="11" height="24" rx="5.5" fill="url(#${g1})" transform="rotate(18 17 86)"/>`;
    const armR = pose === 'wave' ? `<g class="edu-wave"><rect x="88" y="62" width="11" height="26" rx="5.5" fill="url(#${g1})"/><circle cx="93.5" cy="62" r="7" fill="url(#${g1})"/></g>`
      : pose === 'cheer' ? `<g class="edu-arm-r2"><rect x="88" y="70" width="12" height="26" rx="6" fill="url(#${g1})" transform="rotate(150 94 82)"/></g>`
        : pose === 'think' ? `<rect x="70" y="66" width="11" height="22" rx="5.5" fill="url(#${g1})" transform="rotate(-40 75 80)"/>`
          : `<rect x="87" y="84" width="11" height="24" rx="5.5" fill="url(#${g1})" transform="rotate(-18 92 86)"/>`;
    const extra = pose === 'sleep' ? `<g class="edu-zzz" fill="#c9bcff" font-weight="800" font-family="sans-serif"><text x="92" y="22" font-size="14">z</text><text x="102" y="12" font-size="10">z</text></g>`
      : pose === 'think' ? `<g class="edu-zzz"><circle cx="98" cy="26" r="9" fill="#fff" opacity=".9"/><text x="94" y="31" font-size="13" font-weight="800" fill="#5a3df0" font-family="sans-serif">?</text></g>`
        : pose === 'cheer' ? `<g class="edu-spark" fill="#ffd34d"><path d="M14 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M100 8l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/></g>` : '';
    return `<svg class="edu edu-${pose}" width="${size}" height="${Math.round(size * 1.18)}" viewBox="0 0 110 130" aria-hidden="true">
      <defs>
        <radialGradient id="${g1}" cx="35%" cy="30%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c3bcf0"/></radialGradient>
        <linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2470"/><stop offset="1" stop-color="#120e3a"/></linearGradient>
        <radialGradient id="${g3}"><stop offset="0" stop-color="#d8fbff"/><stop offset="1" stop-color="#38e1ff"/></radialGradient>
        <linearGradient id="${g4}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c86ff"/><stop offset="1" stop-color="#5a3df0"/></linearGradient>
        <radialGradient id="${g5}"><stop offset="0" stop-color="#bff6ff"/><stop offset=".5" stop-color="#38e1ff" stop-opacity=".7"/><stop offset="1" stop-color="#38e1ff" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse class="edu-shadow" cx="55" cy="126" rx="22" ry="4" fill="#38e1ff" opacity=".25"/>
      <g class="edu-body">
        <ellipse class="edu-jet" cx="55" cy="116" rx="9" ry="12" fill="url(#${g5})"/>
        ${armL}${armR}
        <rect x="30" y="76" width="50" height="38" rx="18" fill="url(#${g4})"/>
        <path d="M55 86l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill="#ffd34d"/>
        <g class="edu-head">
          <line x1="55" y1="14" x2="55" y2="5" stroke="#c3bcf0" stroke-width="3"/><circle class="edu-ant" cx="55" cy="5" r="4.5" fill="#38e1ff"/>
          <ellipse cx="13" cy="46" rx="7" ry="12" fill="#7b5cff"/><ellipse cx="97" cy="46" rx="7" ry="12" fill="#7b5cff"/>
          <rect x="14" y="13" width="82" height="66" rx="31" fill="url(#${g1})"/>
          <rect x="23" y="27" width="64" height="44" rx="21" fill="url(#${g2})"/>
          ${eyes}${mouth}
          ${smile ? `<ellipse cx="32" cy="60" rx="5" ry="3" fill="#ff8fb1" opacity=".55"/><ellipse cx="78" cy="60" rx="5" ry="3" fill="#ff8fb1" opacity=".55"/>` : ''}
        </g>
      </g>${extra}
    </svg>`;
  }

  function logo(size) {
    const g = id('lg'), s = id('ls');
    return `<svg class="logo-svg" width="${size}" height="${size}" viewBox="0 0 120 110" aria-hidden="true">
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9fd8ff"/></linearGradient>
      <linearGradient id="${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe98a"/><stop offset="1" stop-color="#ffb21f"/></linearGradient></defs>
      <path class="logo-star" d="M60 10l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="url(#${s})"/>
      <path d="M58 56C46 46 28 44 12 48v44c16-4 34-2 46 8z" fill="url(#${g})"/>
      <path d="M62 56c12-10 30-12 46-8v44c-16-4-34-2-46 8z" fill="url(#${g})"/>
      <path d="M20 58c10-2 22-1 30 4M20 68c10-2 22-1 30 4M70 62c8-5 20-6 30-4M70 72c8-5 20-6 30-4" stroke="#7b9cff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
    </svg>`;
  }

  const TIERS = [['#b8f0a6', '#3fae5a'], ['#9fe6ff', '#2a8fd6'], ['#c9b6ff', '#6b46e8'], ['#ffb3c8', '#d63d73'], ['#ffe27a', '#e09200'], ['#fff1b0', '#ff8a1f']];
  function badge(size, tier) {
    const [a, b] = TIERS[Math.max(0, Math.min(5, tier || 0))];
    const g = id('bg'), r = id('br'), s = id('bs'), sh = id('bh');
    return `<svg class="badge-svg" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
        <linearGradient id="${r}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#e0a020"/></linearGradient>
        <linearGradient id="${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c9"/><stop offset="1" stop-color="#ffb21f"/></linearGradient>
        <linearGradient id="${sh}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <clipPath id="${sh}c"><path d="M60 19l30 11v24c0 21-13 36-30 46-17-10-30-25-30-46V30z"/></clipPath>
      </defs>
      ${tier >= 2 ? `<g class="badge-wings"><path d="M22 50c-14-2-18 12-10 24 6-4 12-6 20-6zM98 50c14-2 18 12 10 24-6-4-12-6-20-6z" fill="url(#${r})" opacity=".9"/></g>` : ''}
      <path d="M60 10l38 14v30c0 26-17 44-38 56C39 98 22 80 22 54V24z" fill="url(#${r})"/>
      <path d="M60 19l30 11v24c0 21-13 36-30 46-17-10-30-25-30-46V30z" fill="url(#${g})"/>
      <g clip-path="url(#${sh}c)"><rect class="badge-shine" x="-40" y="0" width="30" height="120" fill="url(#${sh})" transform="skewX(-20)"/></g>
      <path d="M60 36l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="url(#${s})" stroke="#fff8" stroke-width="1.5"/>
      ${tier >= 4 ? `<path d="M46 8l6 8 8-10 8 10 6-8 2 12H44z" fill="url(#${s})"/>` : ''}
    </svg>`;
  }

  function islands() {
    return `<svg width="100%" height="150" viewBox="0 0 360 150" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g class="isl isl-a"><path d="M20 70h70l-12 22-22 10-22-10z" fill="#3a2d8a"/><path d="M20 70h70" stroke="#5be38f" stroke-width="7" stroke-linecap="round"/>
        <rect x="45" y="40" width="20" height="30" fill="#8f7cf7"/><path d="M42 42l13-16 13 16z" fill="#5a3df0"/><circle cx="55" cy="52" r="3" fill="#ffd34d"/></g>
      <g class="isl isl-b"><path d="M270 60h76l-14 24-24 10-24-10z" fill="#3a2d8a"/><path d="M270 60h76" stroke="#5be38f" stroke-width="7" stroke-linecap="round"/>
        <rect x="296" y="22" width="16" height="38" fill="#a693ff"/><rect x="314" y="34" width="14" height="26" fill="#8f7cf7"/>
        <path d="M293 24l11-16 11 16zM311 36l10-12 10 12z" fill="#5a3df0"/><circle cx="304" cy="36" r="3" fill="#ffd34d"/></g>
      <g class="isl isl-c"><path d="M140 118h80l-14 18-26 8-26-8z" fill="#2d2370"/><path d="M140 118h80" stroke="#5be38f" stroke-width="6" stroke-linecap="round"/></g>
    </svg>`;
  }

  /** Lapisan langit: bintang berkelip + bintang jatuh sesekali. */
  function sky() {
    const stars = Array.from({ length: 36 }, (_, i) => { const x = (i * 53) % 100, y = (i * 37) % 100, s = 1 + (i % 3) * 0.6, d = (i % 7) * 0.6; return `<i style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:${d}s"></i>`; }).join('');
    return `<div class="sky-layer" aria-hidden="true">${stars}<b class="shooting"></b><b class="shooting s2"></b></div>`;
  }

  window.Art = { mascot, logo, badge, islands, sky, TIERS };
})();
