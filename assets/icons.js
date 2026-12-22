// Line icons, 24×24, stroke 1.8. The base set comes from the Justice Atlas (Emblem.tsx); the rest are drawn to match.
(() => {
  const G = {
    key: 'M18.5 9a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z M12.6 11.4 4 20 M6.5 17.5l2 2 M9 15l2 2',
    scale: 'M12 3v17 M7 20h10 M4 7h16 M4 7l-2.5 6h5Z M20 7l-2.5 6h5Z',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    shield: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z M9 12l2 2 4-4',
    gavel: 'M13 3l7 7 M10 6l7 7 M11.5 4.5 7 9l7 7 4.5-4.5 M10.5 12.5 3 20 M14 21h7',
    book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Z M4 21a2 2 0 0 1 2-2h13 M9 7h6 M9 10.5h4',
    heart: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11Z',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z M21 21l-5-5',
    map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3Z M9 3v15 M15 6v15',
    bulb: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3Z',
    users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M2 21a7 7 0 0 1 14 0 M16 3.5a4 4 0 0 1 0 7.5 M22 21a7 7 0 0 0-4-6.3',
    doc: 'M6 3h9l4 4v14H6Z M14 3v5h5 M9 13h6 M9 17h4',
    clipboard: 'M9 4h6v3H9Z M7 5H5v16h14V5h-2 M9 13l2 2 4-4',
    compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M15.5 8.5l-2 5-5 2 2-5Z',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M3 12h18 M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z',
    chat: 'M4 5h16v11H9l-5 4Z M8 9h8 M8 12h5',
    megaphone: 'M3 10v4h4l8 5V5L7 10Z M18 9a4 4 0 0 1 0 6 M7 14l1 6h3l-1-5',
    chart: 'M4 20V4 M4 20h16 M8 17v-4 M12 17V8 M16 17v-6 M20 17V6',
    lock: 'M5 11h14v10H5Z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2',
    cpu: 'M7 7h10v10H7Z M10 10h4v4h-4Z M9 3v4 M15 3v4 M9 17v4 M15 17v4 M3 9h4 M3 15h4 M17 9h4 M17 15h4',
    spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8Z',
    target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M12 12h.01',
    film: 'M4 4h16v16H4Z M8 4v16 M16 4v16 M4 8h4 M4 12h4 M4 16h4 M16 8h4 M16 12h4 M16 16h4',
    mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Z M5 11a7 7 0 0 0 14 0 M12 18v3 M9 21h6',
    image: 'M3 5h18v14H3Z M3 16l5-5 4 4 3-3 6 6 M15.5 9.5h.01',
    layers: 'M12 3 2 8l10 5 10-5Z M2 12.5l10 5 10-5 M2 17l10 5 10-5',
    play: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M10 8.5v7l6-3.5Z',
    code: 'M8 7l-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16',
    laptop: 'M5 5h14v10H5Z M2 19h20 M9 19l1-4h4l1 4',
    music: 'M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    pen: 'M16 3l5 5L8 21H3v-5Z M14 5l5 5',
    bot: 'M12 3v3 M5 8h14v11H5Z M9 13h.01 M15 13h.01 M9 16h6 M2 12v3 M22 12v3',
    slides: 'M3 4h18v12H3Z M12 16v4 M8 20h8 M7 8h6 M7 11h10',
    scissors: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M8.5 7.5 20 19 M8.5 16.5 20 5',
    wave: 'M2 12h2 M6 8v8 M10 5v14 M14 9v6 M18 7v10 M22 12h-2',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 7v5l3 2',
    wand: 'M4 20 16 8 M14 6l4 4 M18 3v3 M21 6h-3 M10 3l1 2 M5 9l2 1',
    palette: 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z M7.5 11h.01 M9.5 7h.01 M14.5 7h.01',
    check: 'M5 12l4 4 10-10',
    x: 'M6 6l12 12 M18 6 6 18',
    question: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7v.5 M12 17h.01',
    link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    cloud: 'M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18Z',
    user: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M4 21a8 8 0 0 1 16 0',
    refresh: 'M20 11a8 8 0 0 0-14.5-4.5L3 9 M3 4v5h5 M4 13a8 8 0 0 0 14.5 4.5L21 15 M21 20v-5h-5',
    rocket: 'M12 15l-3-3c1-4 4-8 10-9-1 6-5 9-9 10Z M9 12l-4 1 2-4 3-1 M12 15l-1 4 4-2 1-3 M5 19c0-2 1-3 2-3',
    trophy: 'M8 4h8v5a4 4 0 0 1-8 0Z M8 6H4a3 3 0 0 0 4 4 M16 6h4a3 3 0 0 1-4 4 M12 13v4 M9 17h6v4H9Z',
    coffee: 'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z M17 11h2a2 2 0 0 1 0 4h-2 M8 3v3 M12 3v3',
    flag: 'M5 21V4 M5 4h12l-2 4 2 4H5'
  };
  const svg = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${G[n] || G.spark}"/></svg>`;
  window.glyph = svg;
  const fill = (root = document) => root.querySelectorAll('i[data-g]').forEach(i => { i.outerHTML = svg(i.dataset.g); });
  window.fillGlyphs = fill;
  fill();
})();
