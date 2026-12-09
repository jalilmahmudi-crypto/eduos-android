/* Kunang — Ilustrasi & aset gamifikasi SVG beranimasi bergaya karakter gamifikasi modern.
   Maskot "Nala": kunang-kunang ekspresif dengan lentera perut bercahaya.
   Pose: idle, wave, happy, think, sleep, cheer, talk, sad, read, proud.
   Aset: logo, lambang rank (6 tingkat), toples kunang (streak), bola cahaya (XP),
   peti quest, medali achievement, pemandangan sawah malam, sprite 7 wilayah. */
(function () {
  let n = 0;
  const id = p => p + (++n);

  /* ================= Maskot Nala (10 pose ekspresif) ================= */
  function mascot(size, pose, opts) {
    pose = pose || 'idle';
    opts = opts || {};
    const glow = opts.glow == null
      ? (pose === 'sad' ? 0.38 : pose === 'sleep' ? 0.55 : 1)
      : Math.max(0, Math.min(1, opts.glow));

    const G = {
      aura: id('na'), lamp: id('nl'), lampSh: id('nls'),
      head: id('nh'), crest: id('nc'), wing: id('nw'),
      collar: id('nco'), boot: id('nb'), book: id('nbk')
    };

    const isSleep = pose === 'sleep';
    const isHappy = pose === 'happy' || pose === 'cheer' || pose === 'proud';
    const isThink = pose === 'think';
    const isRead = pose === 'read';
    const isSad = pose === 'sad';
    const isTalk = pose === 'talk';

    const px = isThink ? 1.8 : isRead ? 0 : 0.7;
    const py = isThink ? -2.8 : isRead ? 3.2 : 0.5;

    const eyes = isSleep
      ? `<g class="n-eye-sleep">
          <path d="M39 54q7 6 14 0M67 54q7 6 14 0" stroke="#fff7d6" stroke-width="3.6" fill="none" stroke-linecap="round"/>
          <path d="M38 55l-2 2.5M46 57l-0.5 3M66 57l0.5 3M82 55l2 2.5" stroke="#cfc6ff" stroke-width="1.6" stroke-linecap="round"/>
        </g>`
      : isHappy
        ? `<g class="n-eye-happy">
            <path d="M38 56q8-10 16 0" stroke="#ffffff" stroke-width="4.4" fill="none" stroke-linecap="round"/>
            <path d="M66 56q8-10 16 0" stroke="#ffffff" stroke-width="4.4" fill="none" stroke-linecap="round"/>
            <path d="M39 56.5q7-7 14 0" stroke="#ffd873" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".6"/>
            <path d="M67 56.5q7-7 14 0" stroke="#ffd873" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".6"/>
          </g>`
        : `<g class="n-eye">
            <ellipse cx="46" cy="53" rx="9.2" ry="10.4" fill="#ffffff" stroke="#1b1446" stroke-width="1.8"/>
            <ellipse cx="${(46 + px).toFixed(1)}" cy="${(53.5 + py).toFixed(1)}" rx="5.5" ry="6.4" fill="#1c154a"/>
            <path d="M${(42.5 + px).toFixed(1)} ${(56 + py).toFixed(1)}a4 3 0 0 0 7 0" fill="#5243b8" opacity=".65"/>
            <circle cx="${(48.2 + px).toFixed(1)}" cy="${(50.2 + py).toFixed(1)}" r="2.4" fill="#ffffff"/>
            <circle cx="${(43.8 + px).toFixed(1)}" cy="${(56 + py).toFixed(1)}" r="1.1" fill="#ffffff" opacity=".85"/>
          </g>
          <g class="n-eye">
            <ellipse cx="74" cy="53" rx="9.2" ry="10.4" fill="#ffffff" stroke="#1b1446" stroke-width="1.8"/>
            <ellipse cx="${(74 + px).toFixed(1)}" cy="${(53.5 + py).toFixed(1)}" rx="5.5" ry="6.4" fill="#1c154a"/>
            <path d="M${(70.5 + px).toFixed(1)} ${(56 + py).toFixed(1)}a4 3 0 0 0 7 0" fill="#5243b8" opacity=".65"/>
            <circle cx="${(76.2 + px).toFixed(1)}" cy="${(50.2 + py).toFixed(1)}" r="2.4" fill="#ffffff"/>
            <circle cx="${(71.8 + px).toFixed(1)}" cy="${(56 + py).toFixed(1)}" r="1.1" fill="#ffffff" opacity=".85"/>
          </g>`;

    const brows = isSad
      ? `<path d="M36 41l12 4.5M84 41l-12 4.5" stroke="#ffc67a" stroke-width="3.2" stroke-linecap="round"/>`
      : isThink
        ? `<path d="M37 40q8-2 15 0" stroke="#ffc67a" stroke-width="2.8" fill="none" stroke-linecap="round"/>
           <path d="M67 36.5q7-5 15-1" stroke="#ffc67a" stroke-width="3" fill="none" stroke-linecap="round"/>`
        : pose === 'proud'
          ? `<path d="M37 42q8-4 15 0M68 42q8-4 15 0" stroke="#ffc67a" stroke-width="3" fill="none" stroke-linecap="round"/>`
          : '';

    const mouth = isSleep
      ? `<ellipse cx="60" cy="67.5" rx="3.2" ry="2.2" fill="#ff9f8e" opacity=".85"/>`
      : isTalk
        ? `<g class="n-talk">
            <path d="M52 64h16c0 7-3.5 10.5-8 10.5S52 71 52 64z" fill="#8c233a" stroke="#1b1446" stroke-width="1.4" stroke-linejoin="round"/>
            <ellipse cx="60" cy="71.5" rx="4.6" ry="2.4" fill="#ff7d8d"/>
          </g>`
        : isSad
          ? `<path d="M53 70q7-6 14 0" stroke="#ffb3a0" stroke-width="3" fill="none" stroke-linecap="round"/>`
          : isThink
            ? `<path d="M54 68q4-1.5 9.5 0.5" stroke="#ffb3a0" stroke-width="3" fill="none" stroke-linecap="round"/>`
            : isHappy
              ? `<path d="M51 64q9 11 18 0z" fill="#ff7d8d" stroke="#1b1446" stroke-width="1.4" stroke-linejoin="round"/>
                 <path d="M55 68q5 3.5 10 0" fill="#ffb8c0"/>`
              : `<path d="M52 65.5q8 6.5 16 0" stroke="#ffb89e" stroke-width="3.1" fill="none" stroke-linecap="round"/>`;

    const arm = (side, kind) => {
      const s = side;
      const sx = side < 0 ? 39 : 81;
      if (kind === 'wave') {
        return `<g class="n-wave">
          <path d="M${sx} 84q${13 * s} -8 ${18 * s} -26" stroke="#2c2468" stroke-width="8.5" fill="none" stroke-linecap="round"/>
          <path d="M${sx} 84q${13 * s} -8 ${18 * s} -26" stroke="#4f43a8" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>
          <circle cx="${sx + 18 * s}" cy="57" r="6" fill="#ff9652" stroke="#1b1446" stroke-width="1.6"/>
          <circle cx="${sx + 19 * s}" cy="55.5" r="2" fill="#ffd29d" opacity=".7"/>
        </g>`;
      }
      if (kind === 'up') {
        return `<g class="n-cheer-${side < 0 ? 'l' : 'r'}">
          <path d="M${sx} 84q${11 * s} -12 ${15 * s} -29" stroke="#2c2468" stroke-width="8.5" fill="none" stroke-linecap="round"/>
          <path d="M${sx} 84q${11 * s} -12 ${15 * s} -29" stroke="#4f43a8" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>
          <circle cx="${sx + 15 * s}" cy="54" r="6" fill="#ff9652" stroke="#1b1446" stroke-width="1.6"/>
        </g>`;
      }
      if (kind === 'chin') {
        return `<g>
          <path d="M${sx} 85q${-4 * s} -5 ${-9 * s} -14" stroke="#2c2468" stroke-width="8" fill="none" stroke-linecap="round"/>
          <circle cx="${sx - 9 * s}" cy="70" r="5.4" fill="#ff9652" stroke="#1b1446" stroke-width="1.5"/>
        </g>`;
      }
      if (kind === 'hip') {
        return `<g>
          <path d="M${sx} 84q${12 * s} 3 ${8 * s} 15" stroke="#2c2468" stroke-width="8" fill="none" stroke-linecap="round"/>
          <circle cx="${sx + 7 * s}" cy="99" r="5" fill="#ff9652" stroke="#1b1446" stroke-width="1.5"/>
        </g>`;
      }
      if (kind === 'hold') {
        return `<g>
          <path d="M${sx} 84q${-4 * s} 7 ${-11 * s} 11" stroke="#2c2468" stroke-width="8" fill="none" stroke-linecap="round"/>
          <circle cx="${sx - 11 * s}" cy="95" r="5" fill="#ff9652" stroke="#1b1446" stroke-width="1.5"/>
        </g>`;
      }
      return `<g>
        <path d="M${sx} 85q${9 * s} 7 ${10 * s} 16" stroke="#2c2468" stroke-width="8" fill="none" stroke-linecap="round"/>
        <circle cx="${sx + 10 * s}" cy="102" r="5" fill="#ff9652" stroke="#1b1446" stroke-width="1.5"/>
      </g>`;
    };

    const arms = pose === 'wave' ? arm(-1, 'down') + arm(1, 'wave')
      : pose === 'cheer' ? arm(-1, 'up') + arm(1, 'up')
        : isThink ? arm(-1, 'down') + arm(1, 'chin')
          : pose === 'proud' ? arm(-1, 'hip') + arm(1, 'hip')
            : isRead ? arm(-1, 'hold') + arm(1, 'hold')
              : arm(-1, 'down') + arm(1, 'down');

    const book = isRead
      ? `<g class="n-book">
          <path d="M60 95c-9-5-18-6-26-3v19c8-3 17-2 26 3z" fill="#fff7e2" stroke="#8a5a24" stroke-width="1.4" stroke-linejoin="round"/>
          <path d="M60 95c9-5 18-6 26-3v19c-8-3-17-2-26 3z" fill="#ffe6b3" stroke="#8a5a24" stroke-width="1.4" stroke-linejoin="round"/>
          <path d="M60 95v19" stroke="#b97b32" stroke-width="1.8"/>
          <path d="M40 99c5-1.5 10-1 14 1.2M40 104c5-1.5 10-1 14 1.2M66 100.2c4-2.2 9-2.7 14-1.2M66 105.2c4-2.2 9-2.7 14-1.2" stroke="#d1984a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        </g>`
      : '';

    const extra = isSleep
      ? `<g class="n-zzz" fill="#d7ceff" font-weight="900" font-family="'Plus Jakarta Sans',sans-serif">
          <text x="93" y="26" font-size="16">z</text>
          <text x="104" y="14" font-size="11">z</text>
        </g>`
      : isThink
        ? `<g class="n-zzz">
            <circle cx="91" cy="39" r="3.2" fill="#ffffff" opacity=".88"/>
            <circle cx="98" cy="24" r="12" fill="#ffffff" stroke="#7b5cff" stroke-width="1.8"/>
            <text x="98" y="29" text-anchor="middle" font-size="15" font-weight="900" fill="#5a3df0" font-family="'Plus Jakarta Sans',sans-serif">?</text>
          </g>`
        : (pose === 'cheer' || pose === 'proud')
          ? `<g class="n-spark" fill="#ffd34d">
              <path d="M13 24l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z"/>
              <path d="M105 12l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2z"/>
              <circle cx="107" cy="48" r="2.6" fill="#d8ff7a"/>
              <circle cx="16" cy="54" r="2.2" fill="#38e1ff"/>
            </g>`
          : isSad
            ? `<path class="n-tear" d="M82 61q-3.8 6.5 0 9.5q3.8-3 0-9.5z" fill="#9fe2ff" stroke="#47a9e6" stroke-width="1"/>`
            : '';

    const w = Math.round(size);
    const h = Math.round(size * 1.15);

    return `<svg class="nala nala-${pose}" width="${w}" height="${h}" viewBox="0 0 120 138" aria-hidden="true" style="--glow:${glow}">
      <defs>
        <radialGradient id="${G.aura}">
          <stop offset="0" stop-color="#f6ffa8" stop-opacity=".95"/>
          <stop offset=".45" stop-color="#c8f560" stop-opacity=".38"/>
          <stop offset="1" stop-color="#c8f560" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${G.lamp}" cx="42%" cy="32%">
          <stop offset="0" stop-color="#fffef0"/>
          <stop offset=".42" stop-color="#eeff78"/>
          <stop offset=".8" stop-color="#a8e838"/>
          <stop offset="1" stop-color="#69ba2c"/>
        </radialGradient>
        <radialGradient id="${G.head}" cx="36%" cy="28%">
          <stop offset="0" stop-color="#6e60e0"/>
          <stop offset=".6" stop-color="#3c3196"/>
          <stop offset="1" stop-color="#221b5c"/>
        </radialGradient>
        <linearGradient id="${G.crest}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffca7a"/>
          <stop offset=".55" stop-color="#ff8a3d"/>
          <stop offset="1" stop-color="#e85826"/>
        </linearGradient>
        <linearGradient id="${G.wing}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity=".88"/>
          <stop offset=".6" stop-color="#b8e8ff" stop-opacity=".55"/>
          <stop offset="1" stop-color="#67b8ff" stop-opacity=".28"/>
        </linearGradient>
        <linearGradient id="${G.collar}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#2c2468"/>
          <stop offset=".5" stop-color="#4e41ab"/>
          <stop offset="1" stop-color="#2c2468"/>
        </linearGradient>
      </defs>

      <ellipse class="n-shadow" cx="60" cy="133" rx="22" ry="4" fill="#d8ff7a" opacity="${(0.14 + 0.22 * glow).toFixed(2)}"/>

      <g class="n-body">
        <circle class="n-aura" cx="60" cy="105" r="42" fill="url(#${G.aura})" opacity="${glow.toFixed(2)}"/>

        <!-- Sayap kiri & kanan dengan urat sayap lembut -->
        <g class="n-wing-l">
          <path d="M44 77C28 52 8 54 11 76c2 15 16 25 32 18z" fill="url(#${G.wing})" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M40 79C30 68 20 68 17 75M38 84c-8-4-15-2-17 3" stroke="#ffffff" stroke-opacity=".45" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        </g>
        <g class="n-wing-r">
          <path d="M76 77c16-25 36-23 33-1-2 15-16 25-32 18z" fill="url(#${G.wing})" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M80 79c10-11 20-11 23-4M82 84c8-4 15-2 17 3" stroke="#ffffff" stroke-opacity=".45" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        </g>

        <!-- Kaki mungil -->
        <ellipse cx="48" cy="127" rx="6.5" ry="4" fill="#ff8a3d" stroke="#1b1446" stroke-width="1.5"/>
        <ellipse cx="72" cy="127" rx="6.5" ry="4" fill="#ff8a3d" stroke="#1b1446" stroke-width="1.5"/>

        <!-- Perut lentera bercahaya -->
        <path class="n-lamp" d="M60 85c15 0 24 10 24 22 0 13-10 22-24 22s-24-9-24-22c0-12 9-22 24-22z" fill="url(#${G.lamp})" stroke="#3f6e18" stroke-opacity=".55" stroke-width="1.6" style="filter:saturate(${(0.35 + 0.65 * glow).toFixed(2)}) brightness(${(0.55 + 0.45 * glow).toFixed(2)})"/>
        <path d="M39 102q21 7 42 0M40 113q20 6 40 0" stroke="#75b626" stroke-opacity=".45" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <ellipse cx="50" cy="96" rx="6" ry="3.2" transform="rotate(-18 50 96)" fill="#ffffff" opacity=".68"/>

        <!-- Kerah pengikat lentera -->
        <ellipse cx="60" cy="84" rx="18" ry="7.5" fill="url(#${G.collar})" stroke="#1b1446" stroke-width="1.5"/>
        <circle cx="60" cy="87" r="2.6" fill="#ffd34d"/>

        ${arms}${book}

        <!-- Kepala ekspresif -->
        <g class="n-head">
          <!-- Antena bercahaya -->
          <path d="M48 25q-5-11-12-16" stroke="#221b5c" stroke-width="3.6" fill="none" stroke-linecap="round"/>
          <circle cx="35" cy="8.5" r="6" fill="#f4ff9a" opacity=".35"/>
          <circle class="n-ant" cx="35" cy="8.5" r="4.2" fill="#f1ff86" stroke="#8bc428" stroke-width="1"/>
          <path d="M72 25q5-11 12-16" stroke="#221b5c" stroke-width="3.6" fill="none" stroke-linecap="round"/>
          <circle cx="85" cy="8.5" r="6" fill="#f4ff9a" opacity=".35"/>
          <circle class="n-ant n-ant2" cx="85" cy="8.5" r="4.2" fill="#f1ff86" stroke="#8bc428" stroke-width="1"/>

          <!-- Lingkar kepala -->
          <circle cx="60" cy="52" r="31.5" fill="url(#${G.head})" stroke="#191345" stroke-width="2"/>

          <!-- Jambul jingga berbulu -->
          <path d="M32 38a29 29 0 0 1 56 0q-14-7-28-2q-14-5-28 2z" fill="url(#${G.crest})" stroke="#191345" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M53 20l4-6 3 5 4-4 2 6" fill="#ffb86c" stroke="#191345" stroke-width="1.3" stroke-linejoin="round"/>
          <path d="M40 29q10-6 20-5.5" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>

          ${brows}${eyes}${mouth}

          <!-- Pipi merona -->
          <ellipse cx="37" cy="64.5" rx="5.8" ry="3.4" fill="#ff87ad" opacity="${isHappy ? .75 : .5}"/>
          <ellipse cx="83" cy="64.5" rx="5.8" ry="3.4" fill="#ff87ad" opacity="${isHappy ? .75 : .5}"/>
        </g>
      </g>${extra}
    </svg>`;
  }

  /* ================= Logo Kunang ================= */
  function logo(size) {
    const a = id('la'), l = id('ll'), h = id('lh'), w = id('lw'), hd = id('lhd');
    return `<svg class="logo-svg" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="${a}"><stop offset="0" stop-color="#f6ffa8" stop-opacity=".95"/><stop offset=".55" stop-color="#c8f560" stop-opacity=".35"/><stop offset="1" stop-color="#c8f560" stop-opacity="0"/></radialGradient>
        <radialGradient id="${l}" cx="42%" cy="32%"><stop offset="0" stop-color="#fffef0"/><stop offset=".45" stop-color="#eeff78"/><stop offset=".85" stop-color="#9fe02e"/><stop offset="1" stop-color="#5da824"/></radialGradient>
        <radialGradient id="${hd}" cx="36%" cy="28%"><stop offset="0" stop-color="#6b5ee0"/><stop offset="1" stop-color="#221b5c"/></radialGradient>
        <linearGradient id="${h}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffca7a"/><stop offset="1" stop-color="#f06024"/></linearGradient>
        <linearGradient id="${w}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".92"/><stop offset="1" stop-color="#8cd3ff" stop-opacity=".35"/></linearGradient>
      </defs>
      <circle class="logo-aura" cx="60" cy="74" r="46" fill="url(#${a})"/>
      <g class="logo-wings">
        <path d="M48 56C30 30 10 34 15 56c3 15 19 22 33 14z" fill="url(#${w})" stroke="#fff" stroke-opacity=".75" stroke-width="1.6"/>
        <path d="M72 56c18-26 38-22 33 0-3 15-19 22-33 14z" fill="url(#${w})" stroke="#fff" stroke-opacity=".75" stroke-width="1.6"/>
      </g>
      <path d="M60 52c15 0 24 10 24 23 0 15-10 26-24 26S36 90 36 75c0-13 9-23 24-23z" fill="url(#${l})" stroke="#4c841a" stroke-opacity=".5" stroke-width="1.6"/>
      <ellipse cx="52" cy="64" rx="5.5" ry="3" transform="rotate(-18 52 64)" fill="#fff" opacity=".65"/>
      <circle cx="60" cy="39" r="18" fill="url(#${hd})" stroke="#191345" stroke-width="1.8"/>
      <path d="M44 33a17 17 0 0 1 32 0q-16-6-32 0z" fill="url(#${h})"/>
      <ellipse cx="53.5" cy="42" rx="4.2" ry="4.8" fill="#fff"/><ellipse cx="66.5" cy="42" rx="4.2" ry="4.8" fill="#fff"/>
      <circle cx="54.2" cy="42.5" r="2.5" fill="#1b1446"/><circle cx="67.2" cy="42.5" r="2.5" fill="#1b1446"/>
      <circle cx="55" cy="41.2" r="1" fill="#fff"/><circle cx="68" cy="41.2" r="1" fill="#fff"/>
      <path d="M55.5 49.5q4.5 4 9 0" stroke="#ffb3a0" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="48.5" cy="48.5" rx="2.8" ry="1.8" fill="#ff8fb1" opacity=".65"/><ellipse cx="71.5" cy="48.5" rx="2.8" ry="1.8" fill="#ff8fb1" opacity=".65"/>
      <path d="M52 24q-3-8-9-12M68 24q3-8 9-12" stroke="#221b5c" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <circle class="logo-tip" cx="42" cy="11" r="3.8" fill="#f1ff86"/><circle class="logo-tip" cx="78" cy="11" r="3.8" fill="#f1ff86"/>
      <path class="logo-spark" d="M97 21l2.4 5.4 5.4 2.4-5.4 2.4-2.4 5.4-2.4-5.4-5.4-2.4 5.4-2.4z" fill="#ffd34d"/>
    </svg>`;
  }

  /* ================= Lambang rank (6 tingkat gaya liga Duolingo) ================= */
  // Percik → Kerlip → Pijar → Nyala → Suar → Purnama
  const TIERS = [
    ['#d6f7c4', '#46ad58'],
    ['#bff0ff', '#2489d8'],
    ['#ffe39e', '#e58618'],
    ['#ffcaa6', '#eb4d28'],
    ['#e5d4ff', '#7844f2'],
    ['#fff6ba', '#f0aa00'],
  ];
  function badge(size, tier) {
    tier = Math.max(0, Math.min(5, tier || 0));
    const [a, b] = TIERS[tier];
    const g = id('bg'), r = id('br'), lamp = id('bl'), sh = id('bh'), au = id('ba');
    const rays = tier >= 3 ? `<g class="badge-rays" opacity=".85">${Array.from({ length: 12 }, (_, i) => `<path d="M60 60L${(60 + 58 * Math.cos(i * Math.PI / 6 - 0.13)).toFixed(1)} ${(60 + 58 * Math.sin(i * Math.PI / 6 - 0.13)).toFixed(1)}L${(60 + 58 * Math.cos(i * Math.PI / 6 + 0.13)).toFixed(1)} ${(60 + 58 * Math.sin(i * Math.PI / 6 + 0.13)).toFixed(1)}z" fill="${b}" opacity=".35"/>`).join('')}</g>` : '';
    const dots = Array.from({ length: tier + 1 }, (_, i) => `<circle cx="${60 - tier * 6 + i * 12}" cy="101" r="3.6" fill="#fff8d0" stroke="${b}" stroke-width="1.6"/>`).join('');
    return `<svg class="badge-svg" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
        <linearGradient id="${r}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#453ba4"/><stop offset="1" stop-color="#191348"/></linearGradient>
        <radialGradient id="${lamp}" cx="42%" cy="32%"><stop offset="0" stop-color="#fffef0"/><stop offset=".5" stop-color="#eeff78"/><stop offset="1" stop-color="#96dc2a"/></radialGradient>
        <radialGradient id="${au}"><stop offset="0" stop-color="#f4ff9a" stop-opacity=".95"/><stop offset="1" stop-color="#c8f560" stop-opacity="0"/></radialGradient>
        <linearGradient id="${sh}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <clipPath id="${sh}c"><path d="M60 15l37 21v43L60 103 23 79V36z"/></clipPath>
      </defs>
      ${rays}
      ${tier >= 2 ? `<g class="badge-wings"><path d="M23 45c-17-7-23 9-16 24 7-5 13-7 19-7zM97 45c17-7 23 9 16 24-7-5-13-7-19-7z" fill="url(#${g})" stroke="#191345" stroke-opacity=".35" stroke-width="1.5"/></g>` : ''}
      <path d="M60 8l45 25v52L60 111 15 85V33z" fill="url(#${g})" stroke="#191345" stroke-opacity=".45" stroke-width="2"/>
      <path d="M60 15l37 21v43L60 103 23 79V36z" fill="url(#${r})" stroke="#fff" stroke-opacity=".2" stroke-width="1.4"/>
      <circle cx="60" cy="58" r="27" fill="url(#${au})" class="badge-glow"/>
      <g transform="translate(60 58)">
        <ellipse cx="-12" cy="-7" rx="7.5" ry="13.5" transform="rotate(-35 -12 -7)" fill="#e9f6ff" opacity=".78"/>
        <ellipse cx="12" cy="-7" rx="7.5" ry="13.5" transform="rotate(35 12 -7)" fill="#e9f6ff" opacity=".78"/>
        <path d="M0 -4c8.5 0 13.5 6 13.5 13.5 0 8.5-6 14.5-13.5 14.5s-13.5-6-13.5-14.5c0-7.5 5-13.5 13.5-13.5z" fill="url(#${lamp})"/>
        <circle cx="0" cy="-12" r="9" fill="#2c2468"/>
        <path d="M-9 -13a9 9 0 0 1 18 0q-9-4-18 0z" fill="#ff8a3d"/>
        <circle cx="-3" cy="-11" r="1.6" fill="#fff"/><circle cx="3" cy="-11" r="1.6" fill="#fff"/>
      </g>
      <g clip-path="url(#${sh}c)"><rect class="badge-shine" x="-40" y="0" width="30" height="120" fill="url(#${sh})" transform="skewX(-20)"/></g>
      ${dots}
      ${tier >= 5 ? `<path d="M43 10l6.5 7.5 10.5-12 10.5 12 6.5-7.5 2 13H41z" fill="#ffd34d" stroke="#8a5500" stroke-width="1.3" stroke-linejoin="round"/>` : tier >= 4 ? `<path d="M51 4l9 10 9-10 1.5 10H50z" fill="#ffd34d" stroke="#8a5500" stroke-width="1.2"/>` : ''}
    </svg>`;
  }
  const RANK_NAMES = ['Percik', 'Kerlip', 'Pijar', 'Nyala', 'Suar', 'Purnama'];

  /* ================= Toples kunang (streak) ================= */
  function jar(size, state, count) {
    state = state || 'on'; count = Math.max(0, count | 0);
    const g = id('jg'), gl = id('jl'), lid = id('jd');
    const lit = state === 'dim' ? 0 : Math.min(7, Math.max(1, count || (state === 'on' ? 1 : 0)));
    const spots = [[48, 70], [66, 62], [56, 84], [40, 88], [70, 82], [58, 58], [46, 56]];
    const flies = spots.map(([x, y], i) => i < lit
      ? `<g class="jar-fly" style="animation-delay:${(i * 0.37).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="10.5" fill="url(#${gl})"/><circle cx="${x}" cy="${y}" r="3.8" fill="#fffef0"/></g>`
      : i < 3 && state === 'dim' ? `<circle cx="${x}" cy="${y}" r="2.4" fill="#6c6890" opacity=".7"/>` : '').join('');
    return `<svg class="jar-svg jar-${state}" width="${size}" height="${size}" viewBox="0 0 110 110" aria-hidden="true">
      <defs>
        <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bfe8ff" stop-opacity=".42"/><stop offset=".32" stop-color="#ffffff" stop-opacity=".16"/><stop offset="1" stop-color="#9fd8ff" stop-opacity=".34"/></linearGradient>
        <radialGradient id="${gl}"><stop offset="0" stop-color="${state === 'frozen' ? '#dcf8ff' : '#f8ffb8'}"/><stop offset=".5" stop-color="${state === 'frozen' ? '#7fdcff' : '#d8ff5a'}" stop-opacity=".6"/><stop offset="1" stop-color="#c8f560" stop-opacity="0"/></radialGradient>
        <linearGradient id="${lid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc37a"/><stop offset="1" stop-color="#d45e28"/></linearGradient>
      </defs>
      ${state !== 'dim' ? `<circle class="jar-aura" cx="55" cy="72" r="${30 + lit * 3}" fill="url(#${gl})" opacity=".6"/>` : ''}
      <path d="M34 34h42v8c8 6 12 14 12 24v24c0 9-6 14-15 14H37c-9 0-15-5-15-14V66c0-10 4-18 12-24z" fill="url(#${g})" stroke="#d6efff" stroke-opacity=".8" stroke-width="2.2"/>
      <rect x="30" y="21" width="50" height="14" rx="5.5" fill="url(#${lid})" stroke="#7a3210" stroke-width="1.4"/>
      <path d="M36 27h38" stroke="#ffe0bd" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      <path d="M29 60c0-8 3-13 7-16" stroke="#fff" stroke-opacity=".6" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M29 68v16" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      ${flies}
      ${state === 'frozen' ? `<path d="M55 8v12M49 12l12 4M61 12l-12 4" stroke="#bfefff" stroke-width="2.6" stroke-linecap="round"/>` : ''}
    </svg>`;
  }

  /* ================= Bola cahaya (XP) ================= */
  function orb(size) {
    const g = id('og'), a = id('oa');
    return `<svg class="orb-svg" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <radialGradient id="${a}"><stop offset="0" stop-color="#f6ffb0" stop-opacity=".95"/><stop offset="1" stop-color="#c8f560" stop-opacity="0"/></radialGradient>
        <radialGradient id="${g}" cx="35%" cy="30%"><stop offset="0" stop-color="#fffef0"/><stop offset=".5" stop-color="#ffd34d"/><stop offset="1" stop-color="#ef8218"/></radialGradient>
      </defs>
      <circle class="orb-aura" cx="20" cy="20" r="19" fill="url(#${a})"/>
      <circle cx="20" cy="20" r="11.5" fill="url(#${g})" stroke="#9e5306" stroke-opacity=".45" stroke-width="1.2"/>
      <ellipse cx="16.5" cy="15.5" rx="3" ry="1.8" transform="rotate(-25 16.5 15.5)" fill="#fff" opacity=".75"/>
      <path d="M20 12.5l1.6 4.4L26 18.5l-4.4 1.6L20 24.5l-1.6-4.4L14 18.5l4.4-1.6z" fill="#fff" opacity=".95"/>
    </svg>`;
  }

  /* ================= Peti quest ================= */
  function chest(size, open) {
    const g = id('cg'), m = id('cm'), a = id('ca');
    return `<svg class="chest-svg${open ? ' open' : ''}" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf7338"/><stop offset="1" stop-color="#7c3a18"/></linearGradient>
        <linearGradient id="${m}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe78a"/><stop offset="1" stop-color="#df9a18"/></linearGradient>
        <radialGradient id="${a}"><stop offset="0" stop-color="#f8ffb8"/><stop offset="1" stop-color="#c8f560" stop-opacity="0"/></radialGradient>
      </defs>
      ${open ? `<circle class="chest-glow" cx="50" cy="44" r="36" fill="url(#${a})"/><g class="chest-flies"><circle cx="38" cy="28" r="3.4" fill="#f1ff86"/><circle cx="60" cy="20" r="2.8" fill="#f1ff86"/><circle cx="52" cy="34" r="2.2" fill="#fffbe0"/></g>` : ''}
      <rect x="15" y="50" width="70" height="37" rx="7" fill="url(#${g})" stroke="#4a1e08" stroke-width="1.8"/>
      <rect x="15" y="62" width="70" height="6.5" fill="url(#${m})"/>
      <g class="chest-lid">${open
        ? `<path d="M17 48l6-22h54l6 22z" fill="url(#${g})" stroke="#4a1e08" stroke-width="1.6" transform="rotate(-14 17 48)"/>`
        : `<path d="M15 52c0-14 10-23 35-23s35 9 35 23z" fill="url(#${g})" stroke="#4a1e08" stroke-width="1.8"/><path d="M15 50h70" stroke="url(#${m})" stroke-width="5.5"/>`}</g>
      <rect x="43" y="56" width="14" height="17" rx="3.5" fill="url(#${m})" stroke="#7c4f04" stroke-width="1.2"/>
      <circle cx="50" cy="63" r="2.6" fill="#5e2a0c"/>
      <path d="M22 53v30M78 53v30" stroke="url(#${m})" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`;
  }

  /* ================= Medali achievement ================= */
  function medal(size, icon, tone, locked) {
    const g = id('mg'), r = id('mr');
    const C = {
      violet: ['#cbb8ff', '#6a44e8'],
      cyan: ['#c4f2ff', '#1c96d6'],
      orange: ['#ffd4a8', '#e85f26'],
      pink: ['#ffc6da', '#d63a72'],
      green: ['#d4f7c2', '#39ab56'],
      blue: ['#c4daff', '#356af0'],
      gold: ['#fff2ad', '#df9600'],
    }[tone] || ['#fff2ad', '#df9600'];
    const inner = window.Icons ? Icons.I(icon || 'medal', 30) : '';
    return `<svg class="medal-svg${locked ? ' locked' : ''}" width="${size}" height="${size}" viewBox="0 0 80 80" aria-hidden="true">
      <defs>
        <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C[0]}"/><stop offset="1" stop-color="${C[1]}"/></linearGradient>
        <linearGradient id="${r}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4c4"/><stop offset="1" stop-color="#df9a18"/></linearGradient>
      </defs>
      <path d="M24 52l-8 23 10-4 6 8 6-18zM56 52l8 23-10-4-6 8-6-18z" fill="${C[1]}" opacity=".88"/>
      <circle cx="40" cy="36" r="30.5" fill="url(#${r})" stroke="#7a4c00" stroke-opacity=".35" stroke-width="1.5"/>
      <circle cx="40" cy="36" r="25" fill="url(#${g})"/>
      <circle cx="40" cy="36" r="25" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-dasharray="3 4"/>
      <path d="M22 24a22 22 0 0 1 20-10" stroke="#fff" stroke-opacity=".62" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <g transform="translate(25 21)" color="#ffffff">${inner.replace('<svg ', '<svg x="0" y="0" ')}</g>
    </svg>`;
  }

  /* ================= Pemandangan sawah malam ================= */
  function scene(h) {
    const k = id('sk'), m = id('sm'), f = id('sf');
    const flies = Array.from({ length: 11 }, (_, i) => `<circle class="scene-fly" cx="${24 + (i * 39) % 315}" cy="${56 + (i * 23) % 64}" r="${1.8 + (i % 3) * 0.7}" fill="#f1ff86" style="animation-delay:${(i * 0.55).toFixed(1)}s"/>`).join('');
    return `<svg class="scene-svg" width="100%" height="${h || 150}" viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2678"/><stop offset="1" stop-color="#141042"/></linearGradient>
        <linearGradient id="${m}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#40369e"/><stop offset="1" stop-color="#1e1856"/></linearGradient>
        <radialGradient id="${f}"><stop offset="0" stop-color="#fff8cc"/><stop offset="1" stop-color="#ffe07a" stop-opacity="0"/></radialGradient>
      </defs>
      <circle cx="290" cy="30" r="26" fill="url(#${f})" opacity=".6"/><circle cx="290" cy="30" r="12" fill="#fff7d8"/>
      <path d="M0 96l46-38 30 22 40-44 44 40 30-18 52 38H0z" fill="url(#${m})" opacity=".85"/>
      <path d="M200 98l50-42 36 26 30-18 44 34z" fill="url(#${m})" opacity=".65"/>
      <path d="M0 100q90-16 180-4t180-6v60H0z" fill="url(#${k})"/>
      <path d="M0 112q90-12 180-2t180-4M0 126q90-10 180 0t180-4M0 140q90-8 180 0t180-2" stroke="#4fae5e" stroke-opacity=".55" stroke-width="2" fill="none"/>
      <g stroke="#64d880" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round">${Array.from({ length: 28 }, (_, i) => { const x = 6 + i * 13, y = 106 + (i % 4) * 9; return `<path d="M${x} ${y}v-7M${x} ${y}l-3-6M${x} ${y}l3-6"/>`; }).join('')}</g>
      <g transform="translate(40 92)">
        <path d="M-2 0l16-13 16 13z" fill="#463384"/>
        <rect x="3" y="0" width="22" height="12" fill="#2c2160"/>
        <rect x="11" y="4" width="6" height="8" rx="1" fill="#ffd34d" opacity=".92"/>
      </g>
      ${flies}
    </svg>`;
  }

  /* ================= Langit: bintang + kunang-kunang melayang ================= */
  function sky() {
    const stars = Array.from({ length: 34 }, (_, i) => { const x = (i * 53) % 100, y = (i * 37) % 100, s = 1 + (i % 3) * 0.65, d = (i % 7) * 0.6; return `<i style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:${d}s"></i>`; }).join('');
    const flies = Array.from({ length: 12 }, (_, i) => `<em style="left:${(i * 37 + 7) % 100}%;top:${(i * 61 + 20) % 90}%;animation-delay:${(i * 1.3).toFixed(1)}s;animation-duration:${(9 + (i % 4) * 3)}s"></em>`).join('');
    return `<div class="sky-layer" aria-hidden="true">${stars}${flies}<b class="shooting"></b></div>`;
  }

  /* ================= Sinar perayaan ================= */
  function rays(size) {
    return `<svg class="rays-svg" width="${size}" height="${size}" viewBox="0 0 200 200" aria-hidden="true"><g fill="#ffe07a" opacity=".24">${Array.from({ length: 16 }, (_, i) => { const a1 = i * Math.PI / 8 - 0.09, a2 = i * Math.PI / 8 + 0.09; return `<path d="M100 100L${(100 + 100 * Math.cos(a1)).toFixed(1)} ${(100 + 100 * Math.sin(a1)).toFixed(1)}L${(100 + 100 * Math.cos(a2)).toFixed(1)} ${(100 + 100 * Math.sin(a2)).toFixed(1)}z"/>`; }).join('')}</g></svg>`;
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
      () => `<g stroke="#7fd67a" stroke-width="2.4" stroke-linecap="round" fill="none">${[10, 22, 34, 46, 58, 70].map((x, i) => `<path d="M${x} 74v-${18 + (i % 3) * 6}M${x} 70q-6-10-8-18M${x} 70q6-10 8-18"/>`).join('')}</g><path d="M0 76q40-8 80 0v4H0z" fill="#2c5a3a"/><circle cx="62" cy="40" r="2.6" fill="#f1ff86" class="spr-fly"/>`,
      () => `<path d="M14 50l26-20 26 20z" fill="#7a5a3a"/><path d="M10 52l30-24 30 24" stroke="#a37a4a" stroke-width="3" fill="none"/><rect x="20" y="50" width="40" height="22" fill="#4a3424"/><rect x="34" y="56" width="12" height="16" fill="#ffd34d" opacity=".88"/><path d="M0 74q40-6 80 0v6H0z" fill="#2c5a3a"/>`,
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
  function sprite(biome, k) {
    const list = SPR[biome] || SPR.sawah;
    return `<svg class="spr" viewBox="0 0 80 80" aria-hidden="true">${list[k % list.length]()}</svg>`;
  }

  window.Art = { BIOMES, sprite, mascot, logo, badge, jar, orb, chest, medal, scene, islands: () => scene(150), sky, rays, TIERS, RANK_NAMES };
})();
