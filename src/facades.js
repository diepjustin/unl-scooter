// Wall textures. Each one is a single bay, one floor high, drawn once and repeated.
(function (SC) {
  'use strict';
  const S = 256, shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join()})`; };
  const rect = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  // Bare walls.
  // Fired clay photographs browner than it is remembered: strong reds are pulled towards grey.
  const clay = (hex) => { const n = parseInt(hex.slice(1), 16), q = [n >> 16, (n >> 8) & 255, n & 255], l = q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11, k = Math.min(0.32, Math.max(0, (q[0] - q[1]) / q[0] - 0.3)); return '#' + q.map((v, i) => Math.min(255, Math.round((v + (l - v) * Math.min(0.58, k * 1.85)) * (k ? [1.14, 1.3, 1.39][i] : 1))).toString(16).padStart(2, '0')).join(''); };
  const brick = (raw, mortar = '#a58f80') => (c) => { const col = clay(raw); if (c.rel) { rect(c, col, 0, 0, S, S); c.rel.fillStyle = '#00ff00'; c.rel.fillRect(0, 0, S, S); c.mortar = mortar; return; } rect(c, mortar, 0, 0, S, S); const r = SC.rng(3); for (let y = 0, k = 0; y < S; y += 8, k++) for (let x = -16; x < S; x += 24) rect(c, shade(col, 0.9 + r() * 0.2), x + (k % 2) * 12, y, 22.6, 6.9); };
  // With a relief picture beside it (`c.rel`), bricks are left to the shader, which lays them at their real size. See wall-light.js.
  const speck = (c, col, n = 1100) => { const r = SC.rng(n); for (let i = 0; i < n; i++) rect(c, shade(col, 0.92 + r() * 0.15), r() * S, r() * S, 2, 2); };
  const stone = (col, course = 42) => (c) => { rect(c, col, 0, 0, S, S); speck(c, col); for (let y = 0, k = 0; y < S; y += course, k++) {
    const r = SC.rng(k * 7 + course), row = (k % 2) * 42 - 85, h = Math.min(course, S - y);
    // Blocks from the same quarry never match exactly.
    for (let x = row; x < S; x += 85) { const v = 0.93 + r() * 0.13; if (x < 0 || x + 85 > S) continue; c.fillStyle = v > 1 ? `rgba(255,250,236,${((v - 1) * 3).toFixed(3)})` : `rgba(70,58,40,${((1 - v) * 1.7).toFixed(3)})`; c.fillRect(x, y, 85, h); }
    rect(c, shade(col, 0.74), 0, y, S, 1.6); c.fillStyle = 'rgba(255,252,240,.28)'; c.fillRect(0, y + 1.6, S, 1.2);
    for (let x = (k % 2) * 42; x < S; x += 85) { rect(c, shade(col, 0.76), x, y, 1.6, h); c.fillStyle = 'rgba(255,252,240,.2)'; c.fillRect(x + 1.6, y, 1, h); }
  } if (c.rel) { c.rel.fillStyle = '#008000'; c.rel.fillRect(0, 0, S, S); } };
  const smooth = (col, joint = 128) => (c) => { rect(c, col, 0, 0, S, S); speck(c, col, 1500); if (joint) for (let y = 0; y < S; y += joint) { rect(c, shade(col, 0.7), 0, y, S, 2); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(0, y + 2, S, 1.5); } };
  const ribbed = (col, w = 12) => (c) => { rect(c, col, 0, 0, S, S); for (let x = 0; x < S; x += w) { rect(c, shade(col, 0.82), x, 0, 2, S); rect(c, shade(col, 1.08), x + 2, 0, 2, S); } };

  // Windows. `o.arch` rounds the top, `o.c` and `o.r` split the panes.
  function hole(c, x, y, w, h, arch) { c.beginPath(); if (arch) { c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); } else c.rect(x, y, w, h); c.closePath(); }
  const hex6 = (q) => (q.length === 4 ? '#' + [1, 2, 3].map((i) => q[i] + q[i]).join('') : q);
  // A sill, lit along its top edge, with the shade it throws and the streaks that rain leaves under its ends.
  function sill(c, col, x, y, w, h) {
    if (col) { rect(c, col, x, y, w, h); rect(c, shade(hex6(col), 1.12), x, y, w, 1.6); }
    if (!c.rel) return; c.fillStyle = 'rgba(24,18,12,.34)'; c.fillRect(x, y + h, w, 2.6);
    for (const [e, k, a] of [[0, 9, 0.17], [w - 9, 9, 0.17], [w * 0.3, w * 0.4, 0.07]]) { const g = c.createLinearGradient(0, y + h, 0, y + h + 46); g.addColorStop(0, `rgba(34,28,20,${a})`); g.addColorStop(1, 'rgba(34,28,20,0)'); c.fillStyle = g; c.fillRect(x + e, y + h, k, 46); }
  }
  // Marks an opening in the relief picture. Wide strips are told apart pane by pane, and sit nearly flush.
  function opening(r, x, y, w, h, cols) {
    const wide = w > S * 0.8, n = wide ? cols : 1, id = Math.abs(Math.round(x * 7 + y * 13 + w));
    for (let i = 0; i < n; i++) { const g = r.createLinearGradient(0, y, 0, y + h), b = ((id + i * 37) % 118) + (wide ? 134 : 4); g.addColorStop(0, `rgb(255,0,${b})`); g.addColorStop(1, `rgb(77,0,${b})`); r.fillStyle = g; r.fillRect(x + (w * i) / n, y, w / n + 0.02, h); }
  }
  function win(c, x, y, w, h, o = {}) {
    const f = o.frame || '#f2ece0', t = o.trim, e = o.edge ?? 5;
    if (t) { c.fillStyle = t; if (o.arch) { hole(c, x - 13, y - 13, w + 26, h + 13, true); c.fill(); } else { rect(c, t, x - 9, y - 17, w + 18, 17); rect(c, shade(hex6(t), 1.1), x - 9, y - 17, w + 18, 1.5); } sill(c, t, x - 11, y + h, w + 22, 10); } else if (c.rel && w < S * 0.8) sill(c, null, x - 3, y + h, w + 6, 6);
    c.save(); hole(c, x, y, w, h, o.arch); c.clip(); const rel = c.rel; if (rel) { opening(rel, x, y, w, h, o.c || 1); c.mute = true; } rect(c, f, x, y, w, h);
    const g = c.createLinearGradient(x, y, x + w * 0.7, y + h), q = o.glass || ['#a5c3d0', '#4d6f80', '#263b48']; g.addColorStop(0, q[0]); g.addColorStop(0.45, q[1]); g.addColorStop(1, q[2]); c.fillStyle = g;
    const cols = o.c || 1, rows = o.r || 1, m = o.bar ?? 4, cw = (w - e * 2 - m * (cols - 1)) / cols, ch = (h - e * 2 - m * (rows - 1)) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) c.fillRect(x + e + i * (cw + m), y + e + j * (ch + m), cw, ch);
    if (rel) c.mute = false; else { c.fillStyle = 'rgba(10,14,20,.34)'; c.fillRect(x, y, w, 7); c.fillRect(x, y, 5, h); } c.restore();
  }
  const DARK = ['#5d7480', '#2c3d47', '#151f26'], BLUE = ['#b9d8e8', '#6c9fbc', '#3d6d8c'], LIME = '#ddd0b4';

  // bay and floor are metres. fit: one tall floor, the full height of the wall.
  const F = SC.FACADES = {
    georgian: { map: '#9c4a3a', bay: 3.3, floor: 3.9, wall: brick('#9c4a3a'), draw: (c) => win(c, 78, 62, 100, 142, { c: 3, r: 4, trim: '#e6dcc6' }) },
    classical: { map: '#8c3f33', bay: 4.3, floor: 3.9, wall: brick('#8c3f33'), draw(c) { win(c, 84, 40, 88, 156, { c: 2, r: 3, frame: '#3a3431', glass: DARK }); rect(c, '#cbbb9b', 80, 206, 96, 32); for (const x of [0, 224]) { rect(c, LIME, x, 0, 32, S); rect(c, shade(LIME, 0.82), x ? x : 29, 0, 3, S); } } },
    casement: { map: '#a5533c', bay: 4, floor: 3.8, wall: brick('#a5533c'), draw: (c) => win(c, 50, 74, 156, 118, { c: 4, r: 3, frame: '#d9dcd8', trim: '#c98f6c' }) },
    darkbrick: { map: '#5f3129', bay: 4, floor: 4.2, wall: brick('#64342b', '#8a7266'), draw: (c) => win(c, 74, 52, 108, 152, { c: 1, r: 2, frame: '#2b2623', trim: '#d8c9a8' }) },
    romanesque: { map: '#b04a2c', bay: 3.6, floor: 4.1, wall: brick('#b34d2e', '#a8644a'), draw(c) { rect(c, '#8f3b25', 0, 232, S, 24); win(c, 76, 48, 104, 168, { arch: true, c: 2, r: 3, frame: '#31493f', trim: '#c46d48' }); } },
    iron: { map: '#7d3425', bay: 5.2, floor: 4.6, wall: brick('#7f3526', '#8d5d4c'), draw(c) { win(c, 38, 48, 180, 164, { c: 6, r: 5, frame: '#efe9dc', trim: '#a9573b' }); for (let x = 4; x < S; x += 21) rect(c, '#a9573b', x, 0, 11, 14); } },
    tan: { map: '#bfa57f', bay: 4.2, floor: 4, wall: brick('#bda27c', '#d6c6a9'), draw(c) { for (const x of [48, 136]) win(c, x, 58, 72, 144, { c: 1, r: 2, frame: '#3d3f38' }); rect(c, '#e2d6bb', 36, 206, 184, 12); rect(c, '#d9ccae', 36, 40, 184, 14); } },
    buff: { map: '#c7a670', bay: 3.8, floor: 3.8, wall: brick('#c6a46d', '#dccba6'), draw: (c) => win(c, 64, 66, 128, 128, { c: 2, r: 2, frame: '#5b4a3a', trim: '#efe4c8' }) },
    piers: { map: '#d8c6a0', bay: 2.7, floor: 5, wall: stone('#dac8a3'), draw(c) { rect(c, shade('#dac8a3', 0.72), 82, 0, 92, S); win(c, 92, 0, 72, 214, { c: 2, r: 4, frame: '#5d584e', glass: DARK }); rect(c, '#8d8066', 92, 214, 72, 42); } },
    ribs: { map: '#eceae2', bay: 3, floor: 3.5, wall: smooth('#efede5', 0), draw(c) { win(c, 92, 0, 72, 172, { edge: 3, frame: '#33383c', glass: DARK }); rect(c, '#8c8f8e', 92, 172, 72, 84); rect(c, '#c9c7bf', 80, 0, 12, S); rect(c, '#fbfaf5', 164, 0, 12, S); } },
    tower: { map: '#a0604a', bay: 2.6, floor: 3.5, wall: brick('#a2614a'), draw(c) { win(c, 82, 40, 92, 136, { c: 1, r: 2, frame: '#4b413b', glass: DARK }); for (const x of [0, 226]) rect(c, '#e2d8c3', x, 0, 30, S); rect(c, '#c9bda6', 30, 236, 196, 20); } },
    manter: { map: '#ad7452', bay: 6, floor: 4, wall: brick('#98553c'), draw(c) { rect(c, '#c3b192', 0, 0, S, 74); rect(c, '#a8977a', 0, 70, S, 5); win(c, 0, 92, S, 84, { c: 5, r: 1, frame: '#4b3527', glass: DARK }); rect(c, '#c3b192', 0, 0, 20, S); } },
    brut: { map: '#a39c8e', bay: 4.4, floor: 3.9, wall: smooth('#a8a193'), draw(c) { rect(c, '#6f6a60', 56, 48, 144, 160); win(c, 82, 66, 92, 142, { frame: '#3b3a36', glass: DARK, r: 2 }); for (const x of [18, 238]) for (const y of [30, 160]) rect(c, '#827c70', x, y, 5, 5); } },
    ribbon: { map: '#d9d3c4', bay: 5, floor: 4, wall: smooth('#ddd7c9', 0), draw(c) { win(c, 0, 64, S, 128, { c: 4, r: 1, frame: '#5e6467', edge: 0 }); rect(c, '#b7b0a1', 0, 192, S, 8); } },
    brickband: { map: '#8f4b3b', bay: 5, floor: 4, wall: brick('#92503f'), draw(c) { win(c, 0, 70, S, 108, { c: 4, r: 1, frame: '#d7d4cb', edge: 0 }); rect(c, '#dccfb4', 0, 56, S, 14); rect(c, '#dccfb4', 0, 178, S, 14); } },
    factory: { map: '#94553f', bay: 5.4, floor: 4.6, wall: brick('#96573f'), draw(c) { win(c, 26, 30, 204, 178, { c: 5, r: 4, frame: '#6e7b76', trim: '#cfc0a2' }); } },
    glass: { map: '#6f9cb8', bay: 4.8, floor: 4.2, wall: smooth('#4b6d83', 0), draw(c) { win(c, 0, 0, S, 200, { c: 4, r: 1, frame: '#2c3c48', edge: 0, bar: 3, glass: BLUE }); win(c, 0, 200, S, 56, { c: 4, r: 1, frame: '#2c3c48', edge: 2, bar: 3, glass: ['#5a7f96', '#456a82', '#33566c'] }); } },
    curtain: { map: '#8d9698', bay: 3.6, floor: 4, wall: smooth('#7d8789', 0), draw(c) { win(c, 0, 0, S, 176, { c: 3, r: 1, frame: '#e8e8e4', edge: 0, bar: 10, glass: DARK }); rect(c, '#66747a', 0, 176, S, 74); for (const x of [82, 168]) rect(c, '#e8e8e4', x, 176, 10, 80); rect(c, '#e8e8e4', 0, 250, S, 6); } },
    arches: { map: '#efe8d8', bay: 6, fit: true, wall: stone('#f1eada', 64), draw(c) { rect(c, '#e0d5be', 0, 0, S, 6); hole(c, 34, 26, 188, 230, true); c.fillStyle = '#cbbd9f'; c.fill(); hole(c, 44, 38, 168, 218, true); c.fillStyle = '#e4dac4'; c.fill(); rect(c, '#fbf6ea', 0, 0, 10, S); rect(c, '#d3c6ab', 246, 0, 10, S); } },
    panel: { map: '#cdbca0', bay: 7, floor: 6, wall: smooth('#d0bfa3', 64), draw(c) { rect(c, '#b7a588', 0, 0, 3, S); rect(c, '#b7a588', 128, 0, 2, S); } },
    metal: { map: '#a9a493', bay: 6, fit: true, wall: ribbed('#b3ad9b'), draw(c) { win(c, 0, 24, S, 38, { c: 6, frame: '#e8e6dd', glass: BLUE }); rect(c, '#8c3a30', 0, 196, S, 60); } },
    dark: { map: '#4b4a4c', bay: 5, floor: 4.6, wall: ribbed('#4d4c4f', 16), draw: (c) => win(c, 40, 40, 176, 176, { c: 3, r: 2, frame: '#1d1d1f', glass: BLUE }) },
    slab: { map: '#d7d2c5', bay: 3.2, floor: 3, wall: smooth('#dcd7ca', 0), draw(c) { rect(c, '#b7a990', 30, 170, 196, 74); win(c, 30, 44, 196, 126, { c: 2, r: 1, frame: '#efede6', glass: DARK }); rect(c, '#bdb8ab', 0, 0, S, 7); } },
    dorm: { map: '#b98a6b', bay: 4, floor: 3.3, wall: brick('#b98668'), draw(c) { rect(c, '#e0d0ae', 150, 0, 106, S); win(c, 34, 60, 88, 130, { c: 1, r: 2 }); win(c, 168, 78, 66, 100, { c: 1, r: 1 }); } },
    stadium: { map: '#b98f73', bay: 8, fit: true, wall: brick('#98503d'), draw(c) { rect(c, '#dcd0b6', 0, 0, S, 62); for (let x = 12; x < S; x += 62) win(c, x, 18, 44, 30, { frame: '#6f6a5f', glass: DARK }); rect(c, '#c7b998', 0, 60, S, 6); win(c, 50, 92, 156, 164, { arch: true, c: 4, r: 4, frame: '#3a3d40', trim: '#dcd0b6' }); } },
    garage: { map: '#b4ada0', bay: 9, floor: 3.2, wall: smooth('#bcb5a7', 0), draw(c) { rect(c, '#24262a', 0, 40, S, 118); rect(c, '#3b3f45', 40, 118, 70, 40); rect(c, '#5a2a2a', 150, 122, 66, 36); rect(c, '#a39c8e', 0, 0, 14, S); rect(c, '#8f897c', 0, 158, S, 5); } },
    white: { map: '#e9e6dc', bay: 3, floor: 3.4, wall(c) { rect(c, '#ece9df', 0, 0, S, S); for (let y = 0; y < S; y += 14) rect(c, '#cfcbbf', 0, y, S, 2); }, draw(c) { win(c, 82, 62, 92, 140, { c: 2, r: 3, frame: '#fff' }); rect(c, '#2e4a3e', 52, 62, 26, 140); rect(c, '#2e4a3e', 178, 62, 26, 140); } },
    tudor: { map: '#c9b48c', bay: 3.4, floor: 3.4, wall: smooth('#e6d9ba', 0), draw(c) { for (const [x, y, w, h] of [[0, 0, S, 14], [0, 214, S, 14], [0, 0, 12, S], [44, 0, 12, S], [200, 0, 12, S]]) rect(c, '#4a3223', x, y, w, h); win(c, 70, 52, 116, 140, { c: 3, r: 4, frame: '#4a3223' }); } },
    rubble: { map: '#a99a84', bay: 4.4, fit: true, wall: stone('#b3a48c', 22), draw: (c) => win(c, 98, 76, 60, 140, { arch: true, c: 2, r: 5, frame: '#4d4438', trim: '#d9ceb6', glass: ['#c8a4b8', '#5b5f95', '#2d2b58'] }) },
    shop: { map: '#7c6a5a', bay: 5, floor: 4, wall: smooth('#4a4038', 0), draw(c) { rect(c, '#cfc4ae', 0, 0, S, 26); win(c, 14, 72, 228, 156, { c: 3, r: 1, frame: '#27221e' }); rect(c, '#8e2f2a', 8, 46, 240, 30); for (let x = 8; x < 240; x += 34) rect(c, '#eee6d6', x, 46, 17, 30); } },
    loft: { map: '#8a5a45', bay: 3, floor: 4, wall: brick('#875643'), draw: (c) => win(c, 74, 48, 108, 162, { arch: false, c: 1, r: 2, frame: '#e4dac6', trim: '#b9a184' }) },
    cream: { map: '#d6c49c', bay: 3.4, floor: 4, wall: brick('#d3c097', '#e4d8bb'), draw: (c) => win(c, 70, 50, 116, 158, { c: 2, r: 2, frame: '#47594f', trim: '#a4694c' }) },
    office: { map: '#8ba0a8', bay: 3, floor: 3.6, wall: smooth('#c9c4ba', 0), draw(c) { win(c, 24, 26, 208, 176, { c: 2, r: 1, frame: '#50585c', glass: BLUE }); } },
    // East Campus: grey pressed brick, arched ground floors, and Hardin's pale bands.
    pressed: { map: '#c2b4a4', bay: 3.6, floor: 4.2, wall: brick('#c4b5a4', '#d8ccbd'), draw(c) { win(c, 80, 54, 96, 156, { c: 1, r: 2, frame: '#4a4641', glass: DARK, trim: '#e4dac2' }); for (const x of [0, 236]) { rect(c, '#d3c6b5', x, 0, 20, S); rect(c, '#a99b8b', x ? x : 18, 0, 2, S); } } },
    arcade: { map: '#cdc0ae', bay: 3.6, floor: 4.6, wall: stone('#d2c6b4', 32), draw: (c) => win(c, 74, 56, 108, 160, { arch: true, c: 2, r: 3, frame: '#4a4641', glass: DARK, trim: '#e8dfcb' }) },
    banded: { map: '#cdb58c', bay: 6, floor: 3.7, wall: brick('#c9ae83', '#dccaa8'), draw(c) { rect(c, '#e2d5b8', 0, 0, S, 58); rect(c, '#b49c74', 0, 56, S, 3); win(c, 24, 84, 208, 92, { c: 4, r: 1, frame: '#3d3a35', glass: DARK }); } },
    // Checked against Street View. Harper, Schramm, Smith, Abel and Sandoz: pale concrete with a hood over every window.
    hooded: { map: '#d3cab6', bay: 3.4, floor: 2.95, wall: smooth('#d6cdba', 0), draw(c) { rect(c, '#bdb4a0', 0, 0, S, 5); rect(c, '#c6bda9', 0, 0, 4, S); rect(c, '#a79e8b', 48, 60, 160, 128); win(c, 62, 78, 132, 100, { c: 2, r: 1, frame: '#8f938f', glass: DARK }); c.fillStyle = '#f0ead9'; c.beginPath(); c.moveTo(40, 84); c.lineTo(62, 44); c.lineTo(194, 44); c.lineTo(216, 84); c.closePath(); c.fill(); rect(c, 'rgba(40,34,26,.4)', 52, 84, 152, 9); rect(c, '#ebe4d3', 46, 184, 164, 12); } },
    posts: { map: '#8d4a3a', bay: 5, floor: 4, wall: brick('#94452f'), draw(c) { rect(c, '#2a333a', 70, 40, 130, 200); rect(c, '#cfc6b3', 0, 0, 44, S); rect(c, '#b3aa98', 40, 0, 5, S); rect(c, '#ddd5c4', 0, 0, S, 34); rect(c, 'rgba(20,16,12,.35)', 44, 34, S, 12); } },
    // Knoll, University Suites and Eastside Suites: brown brick between a stone base and a cream top floor.
    suites: { map: '#7f4c3e', bay: 4.8, floor: 3.2, wall: brick('#80493b', '#a08a7c'), draw(c) { for (const x of [58, 134]) win(c, x, 66, 64, 132, { c: 1, r: 2, frame: '#4d4a44', glass: DARK }); rect(c, '#d8cba8', 48, 44, 160, 20); rect(c, '#d8cba8', 48, 200, 160, 10); } },
    ashlar: { map: '#cfc3a3', bay: 4.8, floor: 3.7, wall: stone('#d2c7a9', 26), draw(c) { for (const x of [58, 134]) win(c, x, 70, 64, 120, { c: 1, r: 2, frame: '#4d4a44', glass: DARK }); rect(c, '#e6dcc0', 0, 0, S, 18); } },
    stucco: { map: '#dccfad', bay: 4.8, floor: 3.1, wall: smooth('#dccfad', 0), draw(c) { for (const x of [62, 134]) win(c, x, 84, 60, 104, { c: 1, r: 1, frame: '#4d4a44', glass: DARK }); rect(c, '#c9bb98', 0, 214, S, 10); } },
    village: { map: '#97503f', bay: 7, floor: 3.4, wall: brick('#98503e'), draw(c) { win(c, 24, 66, 72, 116, { c: 2, r: 1, trim: '#ddd2b6' }); rect(c, '#d8ceb2', 128, 0, 128, S); win(c, 158, 52, 68, 170, { c: 2, r: 1, frame: '#f2ece0' }); rect(c, '#33373a', 140, 168, 104, 5); for (let x = 140; x < 246; x += 9) rect(c, '#33373a', x, 168, 2.5, 56); rect(c, '#e9e3d2', 136, 222, 112, 12); } },
    siding: { map: '#a99c86', bay: 5, floor: 3.2, wall(c) { rect(c, '#b3a68f', 0, 0, S, S); for (let y = 0; y < S; y += 12) rect(c, '#978b75', 0, y, S, 2); c.save(); c.beginPath(); c.rect(0, 0, 70, S); c.clip(); brick('#93503f')(c); c.restore(); }, draw(c) { for (const x of [100, 172]) win(c, x, 64, 60, 128, { c: 1, r: 2, trim: '#e9e3d2' }); } },
    limestone: { map: '#cdbb9a', bay: 4.2, floor: 4.1, wall: stone('#cfbd9c', 64), draw(c) { win(c, 84, 50, 88, 158, { c: 1, r: 2, frame: '#4b4f52', glass: BLUE }); rect(c, '#b9a784', 0, 244, S, 4); } },
    // East Campus: tan brick with narrow dark slits, windowless lab walls, and the glass pavilion of the learning commons.
    slots: { map: '#c3a888', bay: 7, fit: true, wall: brick('#c4aa8b', '#d9c9b0'), draw(c) { for (const x of [78, 144]) { rect(c, '#a48b6d', x - 4, 16, 38, 226); win(c, x, 20, 30, 218, { c: 1, r: 3, frame: '#26282a', glass: DARK }); } rect(c, '#e0d6c0', 0, 0, S, 8); } },
    blank: { map: '#a07a57', bay: 8, floor: 4, wall: brick('#a37c59', '#b99c7f'), draw(c) { rect(c, 'rgba(60,40,24,.2)', 0, 0, 3, S); } },
    buffdorm: { map: '#c39c6f', bay: 4.4, floor: 3.4, wall: brick('#c49d70', '#dac6a4'), draw(c) { win(c, 60, 56, 64, 150, { c: 1, r: 1, frame: '#3e4144', glass: DARK }); win(c, 130, 56, 38, 150, { c: 1, r: 1, frame: '#3e4144', glass: DARK }); } },
    labs: { map: '#bd9a72', bay: 6, floor: 4.2, wall: brick('#bf9c74', '#d8c5a6'), draw(c) { rect(c, '#7d8d86', 26, 40, 204, 60); win(c, 26, 100, 204, 114, { c: 4, r: 1, frame: '#e2ddd0', glass: DARK }); } },
    pavilion: { map: '#dfddd4', bay: 5, fit: true, wall: smooth('#35424a', 0), draw(c) { win(c, 0, 34, S, 222, { c: 4, r: 2, frame: '#2c3438', edge: 0, glass: DARK }); rect(c, '#f1efe8', 0, 0, S, 34); rect(c, '#f1efe8', 0, 0, 26, S); rect(c, '#cfccc2', 24, 34, 4, S); } },
    works: { map: '#8d5b48', bay: 6, fit: true, wall: brick('#8b5845'), draw: (c) => win(c, 62, 40, 132, 186, { arch: true, c: 5, r: 8, frame: '#3f4a47', trim: '#b28a6c' }) },
  };
  SC.WALL = { rect, brick, stone, smooth, ribbed, win, shade };
  // Everything drawn on a wall picture is also drawn on its relief: solid paint counts as plain wall face, and clear washes leave no mark.
  const pair = (c, r) => {
    const own = Object.getPrototypeOf(c), solid = () => !c.mute && typeof c.fillStyle === 'string' && !/^rgba/.test(c.fillStyle); c.rel = r;
    for (const k of ['save', 'restore', 'translate', 'scale', 'rotate', 'clip', 'beginPath', 'closePath', 'rect', 'moveTo', 'lineTo', 'arc', 'quadraticCurveTo', 'bezierCurveTo']) c[k] = (...a) => { own[k].apply(c, a); r[k](...a); };
    for (const k of ['fillRect', 'fill']) c[k] = (...a) => { own[k].apply(c, a); if (solid()) { r.fillStyle = '#000'; r[k](...a); } };
    c.stroke = (...a) => { own.stroke.apply(c, a); if (!c.mute) { r.lineWidth = c.lineWidth; r.strokeStyle = '#000'; r.stroke(...a); } };
  };
  // Tall single bays get a bigger canvas, so their patterns stay the right size.
  // Gives the picture, its relief, the colour of its mortar if it is brick, and whether the strip between bays is bare wall, so a pipe can run down it.
  SC.paintWall = (k) => {
    const f = F[k], n = f.fit ? 4 : 1, m = f.fit ? 2 : 1, sheet = (w) => { const q = document.createElement('canvas'); q.width = q.height = w; return q; }, side = sheet(S * m), r = side.getContext('2d', { willReadFrequently: true }), face = sheet(S * n), c = face.getContext('2d', { willReadFrequently: true }); r.fillStyle = '#000'; r.fillRect(0, 0, S * m, S * m); r.scale(m / n, m / n);
    {
      pair(c, r);
      // The bare wall is painted once, then copied across the bigger pictures.
      c.save(); c.beginPath(); c.rect(0, 0, S, S); c.clip(); f.wall(c); c.restore(); const q = S * m / n, copy = (x, z) => { const own = Object.getPrototypeOf(x); for (let k = 1; k < n; k *= 2) { own.drawImage.call(x, x.canvas, 0, 0, z * k, z, z * k, 0, z * k, z); } for (let k = 1; k < n; k *= 2) own.drawImage.call(x, x.canvas, 0, 0, z * n, z * k, 0, z * k, z * n, z * k); };
      if (n > 1) { copy(c, S); r.save(); r.setTransform(1, 0, 0, 1, 0, 0); copy(r, q); r.restore(); }
      c.scale(n, n); f.draw(c);
    }
    const px = r.getImageData(0, 0, S * m, S * m).data; let gap = true; for (let y = 0; y < S * m && gap; y += 2) for (const x of [0, 10, 21, S - 1, S - 11, S - 22].map((v) => v * m)) if (px[(y * S * m + x) * 4] > 20) gap = false;
    return { face, side, mortar: c.mortar, gap };
  };
  SC.mortarOf = (hex) => SC.tint(hex || '#a58f80').lerp(SC.tint('#aba191'), 0.6);
  // The same as pictures for the graphics chip, painted here and now.
  SC.wallHere = (k) => { const G = globalThis.THREE, q = SC.paintWall(k), t = new G.CanvasTexture(SC.half(q.face, true)); t.relief = new G.CanvasTexture(SC.half(q.side, true)); return Object.assign(t, { mortar: SC.mortarOf(q.mortar), brick: !!q.mortar, gap: q.gap }); };
  // The painters (src/painter.js) may still be at work on a wall when it is asked for. Its pictures are then empty until they are done.
  SC.facadeTexture = (k) => {
    const G = globalThis.THREE, t = new G.Texture(), e = t.relief = new G.Texture(), facts = SC.WALL_FACTS ? SC.WALL_FACTS[k] : 4; t.body = SC.tint(clay(hex6(F[k].map))); t.mortar = SC.mortarOf();
    for (const q of [t, e]) { q.wrapS = q.wrapT = G.RepeatWrapping; } t.encoding = G.sRGBEncoding; t.anisotropy = 8; e.anisotropy = 2; if (SC.lite) { e.format = G.RGBFormat; e.type = G.UnsignedShort565Type; } // half the memory, and as good for this
    SC.letGo(t, () => { const q = SC.wallHere(k); if (e.give) e.give(q.relief.image); return q.image; }); SC.letGo(e, () => { const q = SC.wallHere(k); if (t.give) t.give(q.image); return q.relief.image; }); if (SC.lite) t.needsUpdate = e.needsUpdate = true;
    if (facts < 4 && SC.painter.wall(k, t)) { t.gap = !!(facts & 1); t.brick = !!(facts & 2); return t; }
    const q = SC.wallHere(k); Object.assign(t, { mortar: q.mortar, brick: q.brick, gap: q.gap }); for (const [to, from] of [[t, q], [e, q.relief]]) { if (to.give) { to.give(from.image); to.send(); } else { to.image = from.image; to.needsUpdate = true; } } return t;
  };
})((globalThis.SC = globalThis.SC || {}));
