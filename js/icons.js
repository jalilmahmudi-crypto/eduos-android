/* Kunang — Set ikon SVG.
   Satu gaya untuk seluruh aplikasi: grid 24, garis 1.9 membulat, aksen dua-nada (.d) dan isi padat (.f).
   Pakai: Icons.I('bell'), Icons.I('flame', 28, 'flame-ic'), Icons.tile('target', 'cyan'). */
(function () {
  const P = {
    home: '<path class="d" d="M8 20v-5.5h8V20"/><path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4v-5.5h-6V20H5a1 1 0 0 1-1-1z"/>',
    book: '<path class="d" d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5v-15A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5 1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M9 7.5h6"/>',
    sparkle: '<path class="d" d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z"/><path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z"/><path d="M19 15.5c.2 1.4.9 2.1 2.3 2.3-1.4.2-2.1.9-2.3 2.3-.2-1.4-.9-2.1-2.3-2.3 1.4-.2 2.1-.9 2.3-2.3z"/>',
    flame: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-2.6 1.4-4.4 2.9-5.9.3 1.5 1 2.6 2.1 3.1.7-3.4 2.1-6.6 5-9-.2 2.7.8 4.6 2.2 6.3 1.1 1.4 1.8 3.1 1.8 5.3 0 3.8-2.6 6.4-7.5 6.4z"/><path class="f core" d="M12 21c-1.7 0-2.9-1.2-2.9-2.9 0-1.6 1.1-2.6 2.1-3.6.2.9.7 1.5 1.4 1.7.2-1.3.8-2.4 1.7-3.1.4 1.6 1.6 2.6 1.6 4.6 0 1.9-1.6 3.3-3.9 3.3z"/>',
    bell: '<path class="d" d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path class="clap" d="M10 20.5a2 2 0 0 0 4 0"/>',
    calendar: '<rect class="d" x="3.5" y="5" width="17" height="5" rx="2"/><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path class="dots" d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/>',
    alarm: '<circle class="d" cx="12" cy="13" r="7.5"/><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2"/><path d="M3.5 6 6.5 3M20.5 6l-3-3"/>',
    clock: '<circle class="d" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path class="hand" d="M12 7.5V12l3 2"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle class="d" cx="15" cy="7" r="2.2"/><circle cx="15" cy="7" r="2.2"/><circle class="d" cx="9" cy="17" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle class="d" cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="5"/><circle class="f" cx="12" cy="12" r="1.7"/>',
    check: '<path d="M5 12.5 10 17.5 19 7"/>',
    checkCircle: '<circle class="d" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.3 2.6 2.6 5-5.4"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    xCircle: '<circle class="d" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6"/>',
    half: '<circle cx="12" cy="12" r="8.5"/><path class="f" d="M12 3.5a8.5 8.5 0 0 1 0 17z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pencil: '<path class="d" d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M9.5 7V4.5h5V7"/><path class="d" d="M6.5 7l1 13h9l1-13"/><path d="M6.5 7l1 13h9l1-13"/><path d="M10 11v5.5M14 11v5.5"/>',
    pin: '<path class="d" d="M9 3.5h6l-1 5 3.5 3.5v1.5h-11V12L10 8.5z"/><path d="M9 3.5h6l-1 5 3.5 3.5v1.5h-11V12L10 8.5z"/><path d="M12 13.5V21"/>',
    pinOff: '<path d="M9 3.5h6l-1 5 3.5 3.5v1.5h-11V12L10 8.5z"/><path d="M12 13.5V21M3.5 3.5l17 17"/>',
    search: '<circle class="d" cx="11" cy="11" r="6.5"/><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    send: '<path class="d" d="M4.5 12 3 4.5 21 12 3 19.5z"/><path d="M4.5 12 3 4.5 21 12 3 19.5z"/><path d="M4.5 12H11"/>',
    stop: '<rect class="f" x="6.5" y="6.5" width="11" height="11" rx="2.5"/>',
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    chevR: '<path d="m9.5 6 6 6-6 6"/>',
    chevL: '<path d="m14.5 6-6 6 6 6"/>',
    chevD: '<path d="m6 9.5 6 6 6-6"/>',
    copy: '<rect class="d" x="8" y="8" width="12" height="12" rx="2.5"/><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 20v-4h-4"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    play: '<path class="f" d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10-6.4a1 1 0 0 0 0-1.72l-10-6.4A1 1 0 0 0 8 5.6z"/>',
    lock: '<rect class="d" x="5" y="10.5" width="14" height="10" rx="2.5"/><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3M12 14.5v2"/>',
    star: '<path class="d" d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>',
    starFill: '<path class="f" d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>',
    trophy: '<path class="d" d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v3.5M8.5 20.5h7M10 20.5l.4-4h3.2l.4 4"/>',
    shield: '<path class="d" d="M12 3 19 6v5.5c0 4.5-3 7.8-7 9.5-4-1.7-7-5-7-9.5V6z"/><path d="M12 3 19 6v5.5c0 4.5-3 7.8-7 9.5-4-1.7-7-5-7-9.5V6z"/><path d="m9 12 2 2 4-4"/>',
    medal: '<path d="M8 3h3l1.4 5.2M16 3h-3l-1 3"/><circle class="d" cx="12" cy="15" r="5.5"/><circle cx="12" cy="15" r="5.5"/><path d="m12 12.3.9 1.8 2 .3-1.45 1.4.35 2L12 16.9l-1.8.9.35-2-1.45-1.4 2-.3z"/>',
    brain: '<path class="d" d="M12 5.5A3 3 0 0 0 6.5 6a3 3 0 0 0-2 4.5A3.2 3.2 0 0 0 6 16a3 3 0 0 0 6 1.5zM12 5.5A3 3 0 0 1 17.5 6a3 3 0 0 1 2 4.5A3.2 3.2 0 0 1 18 16a3 3 0 0 1-6 1.5z"/><path d="M12 5.5A3 3 0 0 0 6.5 6a3 3 0 0 0-2 4.5A3.2 3.2 0 0 0 6 16a3 3 0 0 0 6 1.5zM12 5.5A3 3 0 0 1 17.5 6a3 3 0 0 1 2 4.5A3.2 3.2 0 0 1 18 16a3 3 0 0 1-6 1.5zM12 5.5v12M8.5 10.5c1 0 2 .6 2 1.8M15.5 10.5c-1 0-2 .6-2 1.8"/>',
    chat: '<path class="d" d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path class="dots" d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
    file: '<path class="d" d="M14 3v5h5"/><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    fileText: '<path class="d" d="M14 3v5h5"/><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 16.5h4"/>',
    filePdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><rect class="f" x="7.5" y="12" width="9" height="5" rx="1.2"/>',
    slides: '<rect class="d" x="3.5" y="4" width="17" height="12" rx="2"/><rect x="3.5" y="4" width="17" height="12" rx="2"/><path d="M12 16v4M8.5 20.5h7M8 12.5l2.5-3 2 2 3-3.5"/>',
    sheet: '<rect class="d" x="4" y="4" width="16" height="5" rx="1"/><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 9h16M4 14.5h16M10 9v11"/>',
    image: '<rect class="d" x="3.5" y="4.5" width="17" height="15" rx="3"/><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>',
    video: '<rect class="d" x="2.5" y="5.5" width="19" height="13" rx="4"/><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path class="f" d="M10 9.3v5.4l4.6-2.7z"/>',
    globe: '<circle class="d" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5s1.2-6.2 3.6-8.5z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    camera: '<path class="d" d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.7-2.5h5L16.2 7h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.7-2.5h5L16.2 7h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.3"/>',
    clip: '<path d="M20 11.5l-7.7 7.7a5 5 0 0 1-7.1-7.1L13 4.3a3.3 3.3 0 0 1 4.7 4.7l-7.8 7.8a1.7 1.7 0 0 1-2.4-2.4l7-7"/>',
    bulb: '<path class="d" d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v1.7h5.2v-1.7c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v1.7h5.2v-1.7c0-.8.4-1.5 1-2A6 6 0 0 0 12 3zM9.5 17.5h5M10.5 21h3"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path class="d" d="m15.5 8.5-2 5-5 2 2-5z"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    layers: '<path class="d" d="M12 3.5 21 8l-9 4.5L3 8z"/><path d="M12 3.5 21 8l-9 4.5L3 8z"/><path d="m3 12 9 4.5 9-4.5M3 16l9 4.5 9-4.5"/>',
    steps: '<path class="d" d="M3.5 20.5H9v-5h5v-5h5.5v10z"/><path d="M3.5 20.5H9v-5h5v-5h5.5V4.5"/>',
    flow: '<rect class="d" x="3.5" y="3.5" width="7" height="5" rx="1.5"/><rect x="3.5" y="3.5" width="7" height="5" rx="1.5"/><rect x="13.5" y="15.5" width="7" height="5" rx="1.5"/><path d="M7 8.5v3a2 2 0 0 0 2 2h6a2 2 0 0 1 2 2"/>',
    bars: '<path d="M4 20h16"/><rect class="d" x="5.5" y="11" width="3" height="6.5" rx="1"/><rect x="5.5" y="11" width="3" height="6.5" rx="1"/><rect class="d" x="10.5" y="6" width="3" height="11.5" rx="1"/><rect x="10.5" y="6" width="3" height="11.5" rx="1"/><rect x="15.5" y="13.5" width="3" height="4" rx="1"/>',
    trend: '<path d="M3.5 17.5 9 12l3.5 3.5L20 8"/><path d="M15 8h5v5"/>',
    gift: '<rect class="d" x="3.5" y="8" width="17" height="4" rx="1"/><rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v7.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V12M12 8v13M12 8C10.5 4.5 7 4 7 6.2 7 8 12 8 12 8zm0 0c1.5-3.5 5-4 5-1.8C17 8 12 8 12 8z"/>',
    moon: '<path class="d" d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/><path d="M17 3.5v3M15.5 5h3"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5l2.5 2 2.5-2M9.5 19.5l2.5-2 2.5 2"/>',
    bed: '<path d="M3 18.5V6M3 14h18v4.5M21 14v-2.5a3 3 0 0 0-3-3h-7V14"/><circle class="d" cx="7" cy="11" r="1.8"/><circle cx="7" cy="11" r="1.8"/>',
    key: '<circle class="d" cx="8" cy="15" r="4"/><circle cx="8" cy="15" r="4"/><path d="m11 12 8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>',
    phone: '<rect class="d" x="6.5" y="2.5" width="11" height="19" rx="2.5"/><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    warn: '<path class="d" d="M10.3 4.3 2.9 17.5a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z"/><path d="M10.3 4.3 2.9 17.5a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0zM12 9.5v4M12 17h.01"/>',
    bot: '<rect class="d" x="4.5" y="8" width="15" height="11" rx="3.5"/><rect x="4.5" y="8" width="15" height="11" rx="3.5"/><path d="M12 5v3M9.5 13h.01M14.5 13h.01M2.5 12.5v3M21.5 12.5v3"/><circle cx="12" cy="4" r="1"/>',
    rocket: '<path class="d" d="M12.5 15.5l-4-4C10 6.5 14 3.5 20.5 3.5c0 6.5-3 10.5-8 12z"/><path d="M12.5 15.5l-4-4C10 6.5 14 3.5 20.5 3.5c0 6.5-3 10.5-8 12zM8.5 11.5H5l2.5-3.5h4M12.5 15.5V19l3.5-2.5v-4M6.5 16c-1.5 1-2 3.5-2 3.5s2.5-.5 3.5-2"/><circle cx="15.5" cy="8.5" r="1.4"/>',
    swords: '<path d="M14.5 17.5 3.5 6.5v-3h3l11 11M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.5l3-3h3v3l-3 3M5 14l4 4M7 17l-3 3M3 19l2 2"/>',
    pulse: '<path class="d" d="M19.5 12.5 12 20l-7.5-7.5A4.6 4.6 0 0 1 12 6.3a4.6 4.6 0 0 1 7.5 6.2z"/><path d="M19.5 12.5 12 20l-7.5-7.5A4.6 4.6 0 0 1 12 6.3a4.6 4.6 0 0 1 7.5 6.2z"/><path d="M3.5 12.5h4.5l1.5-2.5 2.5 4.5 1.5-2h7"/>',
    gem: '<path class="d" d="M6.5 4h11L21 9l-9 11L3 9z"/><path d="M6.5 4h11L21 9l-9 11L3 9zM3 9h18M9.5 4 8 9l4 11 4-11-1.5-5"/>',
    crown: '<path class="d" d="M4 8l4 4 4-7 4 7 4-4-1.5 11h-13z"/><path d="M4 8l4 4 4-7 4 7 4-4-1.5 11h-13z"/>',
    sprout: '<path d="M12 20.5V12"/><path class="d" d="M12 12C12 8 9.5 5.5 5 5.5 5 10 7.5 12 12 12zm0 2c0-3.5 2.2-6 6.5-6 0 4-2.5 6-6.5 6z"/><path d="M12 12C12 8 9.5 5.5 5 5.5 5 10 7.5 12 12 12zm0 2c0-3.5 2.2-6 6.5-6 0 4-2.5 6-6.5 6z"/>',
    zap: '<path class="d" d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/><path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
    user: '<circle class="d" cx="12" cy="8.5" r="4"/><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    chevU: '<path d="m6 14.5 6-6 6 6"/>',
    users: '<circle class="d" cx="9" cy="8.5" r="3.3"/><circle cx="9" cy="8.5" r="3.3"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0M15.5 5.5a3.2 3.2 0 0 1 0 6.2M17.5 14.5a5.2 5.2 0 0 1 3 5"/>',
    palette: '<path class="d" d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.2-1-1.5-1-2.6 0-1 .8-1.7 1.8-1.7H17a3.5 3.5 0 0 0 3.5-3.5c0-4.2-3.8-7.5-8.5-7.5z"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.2-1-1.5-1-2.6 0-1 .8-1.7 1.8-1.7H17a3.5 3.5 0 0 0 3.5-3.5c0-4.2-3.8-7.5-8.5-7.5z"/><circle class="f" cx="8" cy="11" r="1.15"/><circle class="f" cx="10.5" cy="7.5" r="1.15"/><circle class="f" cx="15" cy="7.8" r="1.15"/>',
    calc: '<rect class="d" x="8" y="6" width="8" height="3.5" rx="1"/><rect x="5" y="3" width="14" height="18" rx="2.5"/><rect x="8" y="6" width="8" height="3.5" rx="1"/><path class="dots" d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 17h.01M12 17h.01M15.5 17h.01"/>',
    flask: '<path class="d" d="M7 14.5h10l2.2 3.5a1.8 1.8 0 0 1-1.6 2.5H6.4a1.8 1.8 0 0 1-1.6-2.5z"/><path d="M9.5 3.5h5M10 3.5V9l-5.2 9a1.8 1.8 0 0 0 1.6 2.5h11.2a1.8 1.8 0 0 0 1.6-2.5L14 9V3.5M7 14.5h10"/>',
    code: '<path d="m8.5 7.5-5 4.5 5 4.5M15.5 7.5l5 4.5-5 4.5M13.5 5l-3 14"/>',
    language: '<path d="M4 5h8M8 3.5V5M10.5 5c-.8 3.5-3 6-6 7.5M6 8.5c1.2 1.8 2.8 3 4.5 3.5M12 20.5l4-9 4 9M13.4 17.5h5.2"/>',
    music: '<path d="M9 18V5.5l11-2V16"/><circle class="d" cx="6.5" cy="18" r="2.5"/><circle cx="6.5" cy="18" r="2.5"/><circle class="d" cx="17.5" cy="16" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    atom: '<circle class="f" cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/>',
    landmark: '<path class="d" d="M3.5 9 12 4l8.5 5z"/><path d="M3.5 9 12 4l8.5 5zM4.5 20h15M6.5 9.5v8M10 9.5v8M14 9.5v8M17.5 9.5v8"/>',
    cog: '<circle class="d" cx="12" cy="12" r="6"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2.4"/>',
    download: '<path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5"/><path d="M4 15v3.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V15"/>',
    note: '<path d="M12 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V12"/><path class="d" d="M17.5 3.5a2.1 2.1 0 0 1 3 3L13 14l-4 1 1-4z"/><path d="M17.5 3.5a2.1 2.1 0 0 1 3 3L13 14l-4 1 1-4z"/>',
    eraser: '<path class="d" d="m7 20-3.5-3.5a1.8 1.8 0 0 1 0-2.5L8.5 9l6.5 6.5-4.5 4.5z"/><path d="m7 20-3.5-3.5a1.8 1.8 0 0 1 0-2.5L13.5 4a1.8 1.8 0 0 1 2.5 0l4.5 4.5a1.8 1.8 0 0 1 0 2.5L11.5 20zM8.5 9l6.5 6.5M7 20h13"/>',
    quiz: '<rect class="d" x="5" y="4.5" width="14" height="16.5" rx="2.5"/><rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/><path d="M9 4.5v-1h6v1M9 13l2 2 4-4"/>',
    ruler: '<path class="d" d="M4 20V4l16 16z"/><path d="M4 20V4l16 16zM8 16v-3.5l3.5 3.5zM4 8h2M4 12h2"/>',
    puzzle: '<path class="d" d="M9 4h3.5v1.5a1.75 1.75 0 0 0 3.5 0V4H20v5h-1.5a1.75 1.75 0 0 0 0 3.5H20V20h-5v-1.5a1.75 1.75 0 0 0-3.5 0V20H4v-5.5h1.5a1.75 1.75 0 0 0 0-3.5H4V4z"/><path d="M9 4h3.5v1.5a1.75 1.75 0 0 0 3.5 0V4H20v5h-1.5a1.75 1.75 0 0 0 0 3.5H20V20h-5v-1.5a1.75 1.75 0 0 0-3.5 0V20H4v-5.5h1.5a1.75 1.75 0 0 0 0-3.5H4V4z"/>',
    repeat: '<path d="M17 3.5l3 3-3 3M20 6.5H8a4 4 0 0 0-4 4v1M7 20.5l-3-3 3-3M4 17.5h12a4 4 0 0 0 4-4v-1"/>',
    flag: '<path class="d" d="M5 4.5h11l-2 4 2 4H5z"/><path d="M5 21V4M5 4.5h11l-2 4 2 4H5"/>',
    inbox: '<path class="d" d="M4 13h4.5l1.5 2.5h4l1.5-2.5H20v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 13l2.5-7.5A2 2 0 0 1 8.4 4h7.2a2 2 0 0 1 1.9 1.5L20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 13h4.5l1.5 2.5h4l1.5-2.5H20"/>',
    square: '<rect x="4.5" y="4.5" width="15" height="15" rx="3.5"/>',
    squareCheck: '<rect class="d" x="4.5" y="4.5" width="15" height="15" rx="3.5"/><rect x="4.5" y="4.5" width="15" height="15" rx="3.5"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    info: '<circle class="d" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
    heart: '<path class="d" d="M12 20s-7.5-4.3-7.5-10A4.2 4.2 0 0 1 12 7.3 4.2 4.2 0 0 1 19.5 10c0 5.7-7.5 10-7.5 10z"/><path d="M12 20s-7.5-4.3-7.5-10A4.2 4.2 0 0 1 12 7.3 4.2 4.2 0 0 1 19.5 10c0 5.7-7.5 10-7.5 10z"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle class="d" cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="3"/>',
    dot: '<circle class="f" cx="12" cy="12" r="4"/>',
    ring: '<circle cx="12" cy="12" r="4"/>',
    more: '<path class="dots" d="M6 12h.01M12 12h.01M18 12h.01"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  };
  // Alias agar kode lama tetap terbaca.
  Object.assign(P, { cal: P.calendar, gear: P.sliders, arrow: P.arrowR, settings: P.sliders });

  function I(name, size, cls) {
    const body = P[name] || P.sparkle, s = size || 20;
    return `<svg class="i i-${name}${cls ? ' ' + cls : ''}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
  }
  /** Ikon di dalam ubin berwarna (kartu statistik, menu, notifikasi). */
  function tile(name, tone, size, cls) {
    return `<span class="ico-tile tone-${tone || 'violet'}${cls ? ' ' + cls : ''}">${I(name, size || 20)}</span>`;
  }

  /* ---------- Course: ikon + warna ---------- */
  const COURSE_ICONS = [
    ['book', 'Umum'], ['calc', 'Matematika'], ['flask', 'Sains'], ['atom', 'Fisika'], ['sprout', 'Biologi'],
    ['code', 'Pemrograman'], ['globe', 'Geografi'], ['landmark', 'Sejarah'], ['language', 'Bahasa'],
    ['palette', 'Seni'], ['music', 'Musik'], ['trend', 'Ekonomi'], ['cog', 'Teknik'], ['brain', 'Psikologi'],
  ];
  const TONES = ['violet', 'cyan', 'orange', 'pink', 'green', 'blue', 'gold'];
  const LEGACY = {
    '\u{1F4D8}': 'book', '\u{1F9EE}': 'calc', '\u{1F9EA}': 'flask', '\u{1F4BB}': 'code', '\u{1F30D}': 'globe',
    '\u{1F3A8}': 'palette', '\u{1F5E3}️': 'language', '\u{1F5E3}': 'language', '\u{1F4C8}': 'trend', '\u{1F3B5}': 'music', '⚙️': 'cog', '⚙': 'cog',
  };
  function hash(s) { let x = 0; for (const ch of String(s || '')) x = (x * 31 + ch.codePointAt(0)) >>> 0; return x; }
  /** Lengkapi course lama (yang masih memakai emoji) dengan kunci ikon + warna. */
  function fixCourse(c) {
    let changed = false;
    if (!c.icon || !P[c.icon]) { c.icon = LEGACY[c.emoji] || 'book'; changed = true; }
    if (!c.tone || !TONES.includes(c.tone)) { c.tone = TONES[hash(c.id || c.title) % TONES.length]; changed = true; }
    if ('emoji' in c) { delete c.emoji; changed = true; }
    return changed;
  }
  function course(c, size, cls) {
    if (!c) return tile('book', 'violet', size);
    if (!c.icon || !c.tone) fixCourse(c);
    return `<span class="ico-tile cico tone-${c.tone}${cls ? ' ' + cls : ''}">${I(c.icon, size || 20)}</span>`;
  }

  /* ---------- Avatar: inisial di atas gradien ---------- */
  const AVATARS = ['aurora', 'sunset', 'ocean', 'mint', 'berry', 'ember', 'galaxy', 'lime'];
  function initials(name) {
    const w = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!w.length) return '';
    return ((w[0][0] || '') + (w.length > 1 ? w[w.length - 1][0] : (w[0][1] || ''))).toUpperCase();
  }
  function avatarKey(p) { return AVATARS.includes(p && p.avatar) ? p.avatar : AVATARS[0]; }
  /** Urutan: foto unggahan → karakter (jenjang/profesi) → inisial di atas gradien. */
  const safePhoto = u => typeof u === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u) ? u : '';
  function avatar(p, cls, sizeIc) {
    p = p || {};
    const base = `avatar av-${avatarKey(p)}${p.avatarPat && p.avatarPat !== 'none' ? ' pat-' + String(p.avatarPat).replace(/[^a-z]/g, '') : ''}${p.avatarStyle ? ' st-' + String(p.avatarStyle).replace(/[^a-z]/g, '') : ''}${cls ? ' ' + cls : ''}`;
    const photo = safePhoto(p.photo);
    if (photo && p.avatarMode !== 'char' && p.avatarMode !== 'initials') return `<span class="${base} has-photo" aria-hidden="true"><img src="${photo}" alt="" draggable="false"></span>`;
    if (p.avatarChar && p.avatarChar.role && p.avatarMode !== 'initials' && window.Avatars) return `<span class="${base} has-char" aria-hidden="true">${window.AvaStyles ? AvaStyles.render(p.avatarChar, p.avatarStyle) : Avatars.svg(p.avatarChar)}</span>`;
    const ini = initials(p.name);
    return `<span class="${base}" aria-hidden="true">${ini ? `<b>${ini.replace(/[<>&"]/g, '')}</b>` : I('users', sizeIc || 22)}</span>`;
  }

  /* ---------- Membersihkan emoji dari teks (data lama / keluaran AI) ---------- */
  const EMOJI = /(?:[\u{1F1E6}-\u{1F1FF}]{2}|\p{Extended_Pictographic}(?:️|\u{1F3FB}|\u{1F3FC}|\u{1F3FD}|\u{1F3FE}|\u{1F3FF})?(?:‍\p{Extended_Pictographic}️?)*|[⃣️])/gu;
  const KEEP = /[©®™↔-↙↩↪⌨⏏]/u; // simbol teks biasa
  const EMOJI_SP = new RegExp('(^|[ \\t])?(?:' + EMOJI.source + ')+([ \\t])?', 'gu');
  /** Hapus emoji + satu spasi di sekitarnya. Indentasi dan blok kode (```) tidak disentuh. */
  function strip(s) {
    if (s == null) return s;
    const one = t => t.replace(EMOJI_SP, (m, a, b) => KEEP.test(m) ? m : (a && b ? ' ' : ''));
    const parts = String(s).split(/(```[\s\S]*?(?:```|$))/);
    return parts.map((p, i) => i % 2 ? p : one(p)).join('');
  }

  /** Ganti placeholder <i data-ico="nama" data-size="20"> di HTML statis. */
  function hydrate(root) { (root || document).querySelectorAll('i[data-ico]').forEach(el => { el.outerHTML = I(el.dataset.ico, Number(el.dataset.size) || 20, el.dataset.cls || ''); }); }

  window.Icons = { hydrate, I, tile, P, has: n => !!P[n], course, fixCourse, COURSE_ICONS, TONES, avatar, AVATARS, initials, strip };
})();
