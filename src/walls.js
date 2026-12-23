// More wall patterns, described in metres: what the wall is made of, and the windows one bay and one floor repeat.
(function (SC) {
  'use strict';
  const S = 256, W = SC.WALL, F = SC.FACADES, DARK = ['#5d7480', '#2c3d47', '#151f26'], BLUE = ['#8fb4cc', '#4f7896', '#2c4c66'];
  // col: wall colour  of: brick, stone, smooth or ribbed  w, h: window size  y: sill height  at: window centres along the bay, 0 to 1
  function punched(col, bay, floor, o = {}) {
    const { of = 'brick', course = 42, w = 1.3, h = 1.9, y = 0.95, at = [0.5], c: cols = 2, r: rows = 2, frame = '#e8e6df', glass = DARK, trim, arch, shut, timber, base, band, panel, fit, blank } = o, sx = S / bay, sy = S / floor;
    return { map: col, bay, floor, fit, wall: of === 'brick' ? W.brick(col, o.m || W.shade(col, 1.28)) : W[of](col, course), draw(c) {
      if (timber) { W.rect(c, timber, 0, 0, S, 12); W.rect(c, timber, 0, S - 14, S, 14); for (const x of [0, 0.25, 0.75]) W.rect(c, timber, x * S, 0, 11, S); }
      if (panel) W.rect(c, panel[0], panel[1] * S, 0, panel[2] * S, S);
      if (!blank) for (const a of at) {
        const x = a * S - (w * sx) / 2, top = S - (y + h) * sy;
        if (shut) for (const e of [-1, 1]) W.rect(c, shut, a * S + e * (w * sx * 0.79) - w * sx * 0.23, top, w * sx * 0.46, h * sy);
        W.win(c, x, top, w * sx, h * sy, { c: cols, r: rows, frame, glass, trim, arch, edge: 4, bar: 3 });
      }
      if (band) W.rect(c, band, 0, 0, S, Math.max(6, 0.35 * sy)); if (base) W.rect(c, base, 0, S - 0.5 * sy, S, 0.5 * sy);
    } };
  }
  SC.punched = punched;
  const strip = (col, frame, glass, bay, floor, cut) => ({ map: col, bay, floor, wall: W.smooth(col, 0), draw(c) { W.win(c, 0, 0, S, S * (cut || 1), { c: 3, r: cut ? 1 : 2, frame, edge: 0, bar: 6, glass }); } });
  // A pointed window with tracery.
  const lancet = (c, x, y, w, h, trim) => { const path = (g) => { c.beginPath(); c.moveTo(x - g, y + h); c.lineTo(x - g, y + w * 0.8); c.quadraticCurveTo(x - g, y + w * 0.2, x + w / 2, y - g * 1.4); c.quadraticCurveTo(x + w + g, y + w * 0.2, x + w + g, y + w * 0.8); c.lineTo(x + w + g, y + h); c.closePath(); }; c.fillStyle = trim; path(9); c.fill(); c.fillStyle = '#34405c'; path(0); c.fill(); c.fillStyle = trim; c.fillRect(x + w / 2 - 2, y + 6, 4, h - 6); for (let i = 1; i < 5; i++) c.fillRect(x, y + (h * i) / 5, w, 3); };

  Object.assign(F, {
    // Union, plaza and the halls round them.
    ubrick: punched('#9a4e3e', 3.2, 4.6, { w: 1.4, h: 2.3, y: 1.1, c: 3, r: 4, trim: '#d9d0bc' }),
    ublank: punched('#84473a', 9, 4.6, { w: 0.8, h: 2, y: 1.6, c: 1, r: 2, at: [0.2, 0.3], band: '#c9c0ac' }),
    uwing: { map: '#8a4a3c', bay: 5, fit: true, wall: W.brick('#8a4a3c', '#b0897a'), draw(c) { W.rect(c, '#d9d0bc', 0, 214, 40, 42); W.rect(c, '#d9d0bc', 216, 214, 40, 42); W.win(c, 38, 140, 180, 116, { arch: true, c: 1, r: 1, frame: '#5c3127', glass: ['#3c2a26', '#2a2324', '#1b1a1d'] }); W.rect(c, '#b5121f', 108, 150, 40, 62); W.rect(c, '#d9d0bc', 0, 118, S, 10); W.win(c, 76, 26, 104, 78, { c: 3, r: 4, trim: '#d9d0bc' }); } },
    ustone: { map: '#d9d0bc', bay: 3.6, floor: 3.6, wall: W.stone('#d9d0bc', 64), draw(c) { W.win(c, 78, 0, 100, 200, { c: 2, r: 3, frame: '#e8e6df', edge: 3 }); W.rect(c, '#a89f8b', 78, 200, 100, 56); W.rect(c, '#e6dfcd', 0, 0, 26, S); W.rect(c, '#bdb39c', 26, 0, 3, S); } },
    archdoor: { map: '#d9d0bc', bay: 5.6, floor: 5.4, wall: W.stone('#d9d0bc', 42), draw: (c) => W.win(c, 78, 60, 100, 196, { arch: true, c: 2, r: 3, frame: '#e8e6df', trim: '#c9bfa8' }) },
    plainstone: punched('#d8cfba', 9, 5, { of: 'stone', course: 64, w: 1, h: 0.9, y: 3.4, c: 1, r: 1, frame: '#4a4740' }),
    barestone: punched('#d8cfba', 9, 5, { of: 'stone', course: 64, blank: true }), barebrick: punched('#97503f', 8, 4, { blank: true }),
    hawkstone: punched('#dcd1b8', 5, 4.6, { of: 'stone', course: 85, w: 2.2, h: 2.2, y: 1.1, c: 2, r: 2, frame: '#5f666b', glass: BLUE }),
    blueglass: strip('#3c5876', '#c3c6c6', ['#7ba0bf', '#456a8c', '#2a4663'], 4.5, 4.4), glassbase: strip('#3c5876', '#c3c6c6', ['#6f94b3', '#3a5c7c', '#203a54'], 4.5, 8),
    wave: { map: '#b3bcc2', bay: 5.2, floor: 4.3, wall: W.smooth('#c9ccce', 64), draw(c) { W.win(c, 0, 0, S, 134, { c: 5, r: 2, frame: '#8d979d', edge: 0, bar: 3, glass: BLUE }); for (let x = 0; x < S; x += 51) W.rect(c, '#a7adb1', x, 134, 2, 122); } },
    wick: punched('#6e5a58', 4.4, 3.8, { m: '#8b7a77', w: 3, h: 1.8, y: 1, c: 3, r: 1, frame: '#2b2726' }), wickbay: { map: '#6e5a58', bay: 3.6, fit: true, wall: W.brick('#6e5a58', '#8b7a77'), draw: (c) => W.win(c, 44, 30, 168, 226, { c: 2, r: 5, frame: '#2b2726', glass: DARK }) },
    selleck: punched('#9b5041', 4, 3.4, { w: 2.4, h: 1.6, y: 1, c: 2, r: 1, trim: '#c9bda4' }), stairbuff: punched('#cfc2a4', 3, 3.4, { of: 'smooth', w: 1, h: 1, y: 1.4, c: 1, r: 1 }),
    kauf: punched('#94493a', 3, 3.8, { w: 1.2, h: 1.8, y: 1, c: 2, r: 4, trim: '#d8ccb2' }), archtall: { map: '#d8ccb2', bay: 4, fit: true, wall: W.brick('#94493a'), draw(c) { W.rect(c, '#dcd1b8', 0, 0, S, 26); W.rect(c, '#dcd1b8', 0, 96, 34, 124); W.rect(c, '#dcd1b8', 222, 96, 34, 124); W.win(c, 44, 92, 168, 164, { arch: true, c: 4, r: 6, frame: '#efe8d4', trim: '#dcd1b8' }); W.win(c, 98, 42, 60, 40, { c: 2, r: 2, trim: '#d8ccb2' }); } },
    // Greek row, house by house.
    tanhouse: punched('#b59a6c', 2.9, 3.3, { m: '#cdb98f', w: 1.2, h: 1.6, frame: '#3a322a', trim: '#cdb98f' }), palazzo: punched('#b79c6f', 3.4, 4, { m: '#cfba90', w: 1.7, h: 2.7, y: 0.6, arch: true, c: 2, r: 3, frame: '#5a4a38', trim: '#e2d6bb' }),
    gothicbrick: punched('#86533f', 3.6, 3.7, { w: 1.7, h: 1.9, c: 3, r: 3, frame: '#3d342d', trim: '#c2b193' }), timbered: punched('#e5d9b0', 3.6, 3.4, { of: 'smooth', course: 0, w: 1.6, h: 1.7, c: 3, r: 3, frame: '#3a2c22', timber: '#3a2c22' }),
    tudorstone: punched('#c2ad84', 3.6, 3.7, { of: 'stone', course: 30, w: 1.8, h: 1.8, c: 3, r: 2, frame: '#4a3223' }), lutheran: punched('#d8cfbb', 3.1, 4.3, { of: 'stone', w: 1.2, h: 1.8, y: 1.2, c: 1, r: 2, frame: '#1f2123', trim: '#c6bca5' }), lutheranshop: punched('#d8cfbb', 3.1, 4.3, { of: 'stone', w: 2.2, h: 2.7, y: 0.4, c: 2, r: 1, frame: '#1f2123' }),
    whitewindow: { map: '#8e4b38', bay: 6, floor: 4.5, wall: W.brick('#8e4b38'), draw: (c) => W.win(c, 8, 40, 240, 172, { c: 8, r: 3, frame: '#f1efe8', glass: ['#e6e3da', '#cfd0cc', '#aeb4b6'] }) },
    whitebrick: punched('#ecebe6', 2.9, 3.4, { m: '#d8d6cf', w: 1.3, h: 1.8, c: 2, r: 3, frame: '#2c2f31' }), georgeshut: punched('#8b4634', 3, 3.8, { w: 1.1, h: 1.9, c: 3, r: 4, shut: '#1f2326', trim: '#eeeae0' }), blueshut: punched('#9a6a52', 3, 3.6, { w: 1.1, h: 1.8, c: 3, r: 4, shut: '#5f7f9e', trim: '#d9cdb8' }),
    claybuff: punched('#c9b48c', 3.2, 3.6, { of: 'stone', course: 24, w: 1.3, h: 1.8, c: 2, r: 3, frame: '#4d4236', trim: '#e0d3b4' }), arched: punched('#c9b48c', 3.2, 4, { of: 'stone', course: 24, w: 1.7, h: 2.7, y: 0.5, arch: true, c: 2, r: 3, frame: '#4d4236', trim: '#e0d3b4' }),
    greystone: punched('#b5a98f', 3.2, 3.8, { of: 'stone', course: 26, w: 1.5, h: 2, c: 2, r: 3, frame: '#3d3c38', trim: '#cbc1aa' }), duskbrick: punched('#784a3b', 3, 3.7, { w: 1.2, h: 1.9, c: 3, r: 4, trim: '#cfc3a9' }), beta: punched('#8a4b3a', 3.4, 4, { w: 1.7, h: 2.6, y: 0.5, arch: true, c: 2, r: 3, trim: '#e2dccc' }),
    // Halls east of 16th.
    nei: punched('#a0513c', 3.4, 3.7, { w: 1.1, h: 1.8, c: 3, r: 4, trim: '#e9e4d6' }), neiarch: punched('#a0513c', 3.4, 4.2, { w: 1.6, h: 2.6, y: 0.7, arch: true, c: 3, r: 4, trim: '#efeade' }),
    court: punched('#a4604c', 4, 3.2, { w: 2, h: 1.8, y: 0.8, c: 2, r: 1, trim: '#d8cdb6' }), courtwhite: punched('#e6e2d8', 4, 3.2, { of: 'smooth', course: 0, w: 2, h: 1.8, y: 0.8, c: 2, r: 1 }),
    knoll: punched('#a35a4a', 9, 3.4, { panel: ['#d8cdb4', 0.5, 0.5], w: 1.5, h: 1.9, y: 0.8, at: [0.12, 0.34, 0.66, 0.84], c: 2, r: 1, frame: '#7f8a80' }), eastside: punched('#8a4438', 9, 3.4, { panel: ['#c9bca4', 0.55, 0.45], w: 1.4, h: 1.9, y: 0.8, at: [0.13, 0.38, 0.67, 0.87], c: 2, r: 1, frame: '#3f4144' }),
    fifty: punched('#6e3a32', 4.4, 3.2, { w: 2, h: 1.9, y: 0.8, c: 3, r: 1, trim: '#8a5248' }), fiftytop: punched('#5f6266', 4.4, 3.2, { of: 'ribbed', course: 14, w: 2, h: 1.9, y: 0.8, c: 3, r: 1, panel: ['#a7a9a8', 0, 0.16] }), blockbase: punched('#b5a282', 4.4, 4.2, { of: 'stone', course: 30, w: 2.8, h: 2.6, y: 0.5, c: 3, r: 1, frame: '#2f3133' }),
    garagetop: { map: '#8d5a4c', bay: 9, floor: 3.2, wall: W.brick('#8d5a4c'), draw(c) { W.rect(c, '#1f2124', 0, 30, S, 120); W.rect(c, '#8d5a4c', 0, 0, 16, S); W.rect(c, '#cfc8b8', 0, 150, S, 8); } }, garagebase: { map: '#cfc8b8', bay: 7, floor: 6.4, wall: W.stone('#cfc8b8', 64), draw(c) { W.rect(c, '#26282b', 26, 14, 88, 66); W.rect(c, '#26282b', 142, 14, 88, 66); W.win(c, 26, 128, 204, 128, { arch: true, c: 1, r: 1, frame: '#b8b09d', glass: ['#33363a', '#26282b', '#1b1c1f'] }); } },
    health: { map: '#a4b0b6', bay: 5, floor: 4.3, wall: W.smooth('#c9ced0', 0), draw(c) { W.win(c, 0, 58, S, 134, { c: 4, r: 1, frame: '#aab2b6', edge: 0, bar: 4, glass: BLUE }); W.rect(c, '#8f999e', 0, 192, S, 4); W.rect(c, '#eef0f0', 0, 46, S, 12); } }, charcoal: punched('#45474c', 6, 4.3, { of: 'smooth', course: 64, w: 0.6, h: 2.6, y: 0.8, c: 1, r: 1, frame: '#2b2d31' }),
    beadle: { map: '#c6beac', bay: 6, floor: 4.4, wall: W.smooth('#c6beac', 128), draw(c) { W.win(c, 0, 70, S, 110, { c: 4, r: 1, frame: '#7a7d7c', edge: 0, glass: DARK }); W.rect(c, '#ddd6c6', 0, 0, S, 16); } }, beadlewest: punched('#96503f', 4.4, 4.4, { w: 1.7, h: 1.7, y: 1.3, c: 2, r: 2 }),
    cather: punched('#5a4a44', 3.6, 3.9, { w: 1.7, h: 2.1, c: 2, r: 2, m: '#776761' }), paleglass: strip('#a9bdb4', '#eef0ec', ['#c9dbd3', '#8fa9a0', '#5f7a74'], 4.2, 4.2),
    gothic: { map: '#b5654a', bay: 5.4, fit: true, wall: W.brick('#b5654a', '#d3a48f'), draw(c) { lancet(c, 78, 66, 100, 150, '#e2d3ae'); W.rect(c, '#e2d3ae', 0, 232, S, 6); W.rect(c, '#e2d3ae', 0, 10, S, 6); } }, belfry: { map: '#b5654a', bay: 2.3, fit: true, wall: W.brick('#b5654a', '#d3a48f'), draw(c) { W.rect(c, '#e2d3ae', 0, 0, S, 8); lancet(c, 78, 26, 100, 66, '#e2d3ae'); for (const y of [104, 168]) W.rect(c, '#e2d3ae', 0, y, S, 4); W.win(c, 108, 188, 40, 26, { arch: true, c: 1, r: 1 }); } },
    chapel: { map: '#9a4f3c', bay: 5, fit: true, wall: W.brick('#9a4f3c'), draw(c) { W.rect(c, '#d9cfba', 60, 30, 136, 226); for (let x = 68; x < 190; x += 22) W.rect(c, '#3f4a78', x, 38, 9, 210); } },
  });
})((globalThis.SC = globalThis.SC || {}));
