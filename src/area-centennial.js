// Centennial Mall: the band of dark granite blocks along each walk, and the crew that is always replacing some of it.
// They work at a different place each day. Their cones take the lawn side of the walk and leave more than two metres open.
(function (SC) {
  'use strict';
  const PI = Math.PI, HALF = 1.9, BAND = 0.6; // half the width of a walk, and how much of its lawn side is granite
  // The two walks. lawn: which way the grass between them lies, 1 east or -1 west. first: where the line on the map starts.
  const WALKS = { west: { lawn: 1, first: [747.8, 1246.3] }, east: { lawn: -1, first: [774, 999.3] } }, RUNS = [[1013.5, 1107.6], [1136.2, 1243]];
  const SPOTS = [['west', 1097], ['east', 1034], ['west', 1164], ['west', 1034], ['east', 1164]];
  // Everything in the work area is placed from the middle of the walk: a along it, b towards the lawn.
  const RING = [[-8, 2.1], [-5.4, 0.5], [5.4, 0.5], [8, 2.1], [5.6, 3.9], [-5.6, 3.9], [-8, 2.1]], LOADER = [-0.8, 6.3], SIGNS = [[-10.2, 2.45], [10.2, 2.45]];
  // What they call out when somebody clips a cone.
  const SAY = ['“Other side of the cones, please.”', '“Two more blocks and we’re done. Then the next ten.”', '“We did this stretch last year, too.”', '“Mind the wet sand!”', '“Yes, it’s always us.”', '“By the time we reach the end, it’s time to start over.”'];
  const day = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  SC.crewSpots = SPOTS.length; SC.crewSpot ??= day() % SPOTS.length;
  let at = null; // where today's crew is: x, y, and the way a runs
  const spin = (a, b) => [at.x + a * Math.cos(at.dir) - b * Math.sin(at.dir), at.y + a * Math.sin(at.dir) + b * Math.cos(at.dir)];
  const xAt = (p, y) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], t = (y - a[1]) / (b[1] - a[1]); if (t >= 0 && t <= 1) return a[0] + (b[0] - a[0]) * t; } return p[0][0]; };

  SC.area({
    map: 'city',
    change(map, t) {
      for (const w of Object.values(WALKS)) { w.way = map.ways.find((q) => q.k === 'path' && q.p[0][0] === w.first[0] && q.p[0][1] === w.first[1]); w.way.w = HALF * 2; }
      const [side, y] = SPOTS[SC.crewSpot], w = WALKS[side]; at = { x: xAt(w.way.p, y), y, dir: (-w.lawn * PI) / 2 }; SC.crewSite = { at, ring: RING, spin, half: HALF }; (map.crews = map.crews || []).push({ near: (x, y) => Math.hypot(x - at.x, y - at.y) < 11, lines: SAY });
      for (let i = 1; i < RING.length; i++) t.solidLine(spin(...RING[i - 1]), spin(...RING[i]), 0.28);
      const [a, b] = LOADER; t.solid(...spin(a - 0.7, b), 1.05); t.solid(...spin(a + 0.6, b), 1.05); t.solid(...spin(a + 1.9, b), 0.7); for (const q of SIGNS) t.solid(...spin(...q), 0.3);
      // One of them works.
      const crew = (a, b, turn, pose, cap, more = {}) => { const { arms, form = 0.1, ...rest } = more; SC.still.city.push([...spin(a, b), at.dir + turn, pose, { phone: false, ...rest, traits: { type: 'crew', form, top: 'long', legs: 'jeans', hat: 'helmet', cap, hair: 'crop', print: 10, bag: '', arms } }]); };
      crew(-1.1, 0.95, PI / 2, 'aid', '#e3b22c'); crew(1.5, 2.75, -PI / 2, 'stand', '#e8e6de', { arms: 'clasp', form: 0.85 }); crew(-0.1, 3.1, -PI / 2 - 0.3, 'stand', '#e8e6de', { arms: 'cross' }); crew(3.3, 3.35, -PI / 2 - 0.9, 'stand', '#3f6f9c', { phone: true });
    },
    build(k) { band(k); if (at) site(k); },
  });

  // Granite in blocks about a metre long, flecked, some darker than the rest: those are the new ones.
  function granite(c, w, h) {
    const r = SC.rng(1867); let x = 0; const cuts = [92, 78, 96, 84, 74, 88];
    for (const [i, L] of cuts.entries()) { c.fillStyle = ['#77777a', '#717174', '#515154', '#7b7b7e', '#747477', '#68686b'][i]; c.fillRect(x, 0, L, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(20,20,26,.10)'); c.fillStyle = g; c.fillRect(x, 0, L, h); x += L; }
    for (let i = 0; i < 2600; i++) { c.fillStyle = r() < 0.5 ? 'rgba(36,36,38,.34)' : 'rgba(214,214,216,.26)'; c.fillRect(r() * w, r() * h, 1 + r() * 1.6, 1 + r() * 1.4); }
    x = 0; for (const L of cuts) { c.fillStyle = '#2f3034'; c.fillRect(x, 0, 2.2, h); c.fillStyle = 'rgba(235,235,238,.22)'; c.fillRect(x + 2.2, 0, 1.2, h); x += L; } c.fillStyle = '#3a3b3f'; c.fillRect(0, 0, w, 2); c.fillRect(0, h - 2, w, 2);
  }
  function band({ land, scene }) {
    const s = new SC.Soup();
    for (const { way, lawn } of Object.values(WALKS)) for (const [y0, y1] of RUNS) {
      const ys = [y0, ...way.p.map((p) => p[1]).filter((y) => y > y0 && y < y1), y1].sort((a, b) => a - b), at4 = (y, o) => [xAt(way.p, y) + lawn * o, 0, y];
      for (let i = 1; i < ys.length; i++) { const [a, b] = [ys[i - 1], ys[i]], q = [at4(a, HALF - BAND), at4(a, HALF), at4(b, HALF), at4(b, HALF - BAND)], u = [[a / 6.4, 0], [a / 6.4, 1], [b / 6.4, 1], [b / 6.4, 0]]; if (lawn > 0) { q.reverse(); u.reverse(); } s.quad(...q, [0, 1, 0], u, [1, 1, 1]); }
    }
    const m = SC.drape(s, land).mesh(SC.groundMaterial(SC.canvasTexture(512, 64, granite), '#ffffff', true)); m.renderOrder = -23.9; m.receiveShadow = true; m.name = 'granite'; scene.add(m);
  }

  // The stretch that is up today: a bed of sand between the concrete and the grass, raked level at one end.
  function bed(c, w, h) {
    const r = SC.rng(41), top = h * 0.14, foot = h * 0.86; c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(96,72,46,.55)'; for (let i = 0; i < 260; i++) c.fillRect(r() * w, (r() < 0.75 ? foot - 6 + r() * 22 : r() * 18), 3 + r() * 9, 2 + r() * 4);
    c.fillStyle = '#a98d64'; c.fillRect(4, top, w - 8, foot - top); const g = c.createLinearGradient(0, top, 0, foot); g.addColorStop(0, 'rgba(24,18,12,.75)'); g.addColorStop(0.16, 'rgba(40,30,20,.12)'); g.addColorStop(0.85, 'rgba(255,240,210,.10)'); g.addColorStop(1, 'rgba(40,30,20,.55)'); c.fillStyle = g; c.fillRect(4, top, w - 8, foot - top);
    for (let i = 0; i < 1500; i++) { c.fillStyle = ['rgba(92,72,46,.35)', 'rgba(222,200,160,.4)', 'rgba(120,118,112,.45)'][i % 3]; c.fillRect(4 + r() * (w - 10), top + r() * (foot - top), 1 + r() * 2, 1 + r() * 1.6); } c.strokeStyle = 'rgba(80,62,40,.4)'; c.lineWidth = 1.4; for (let y = top + 8; y < foot - 4; y += 7) { c.beginPath(); c.moveTo(w * 0.1, y); c.lineTo(w * 0.52, y + 1.5); c.stroke(); }
  }
  // An orange diamond with someone digging on it.
  function digging(c, w) {
    const q = (p) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo']((x * w) / 100, (y * w) / 100)); }; c.clearRect(0, 0, w, w); c.fillStyle = '#e8792a'; q([[50, 1], [99, 50], [50, 99], [1, 50]]); c.fill(); c.strokeStyle = c.fillStyle = '#191714'; c.lineWidth = w * 0.022; q([[50, 5.5], [94.5, 50], [50, 94.5], [5.5, 50]]); c.closePath(); c.stroke();
    c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.arc(w * 0.46, w * 0.27, w * 0.052, 0, 7); c.fill(); c.lineWidth = w * 0.085; q([[44, 38], [36, 54]]); c.stroke(); c.lineWidth = w * 0.06; q([[36, 55], [45, 64], [41, 78]]); c.stroke(); q([[36, 55], [31, 66], [24, 77]]); c.stroke(); c.lineWidth = w * 0.042; q([[45, 38], [55, 47], [62, 52]]); c.stroke(); c.lineWidth = w * 0.024; q([[48, 40], [74, 66]]); c.stroke(); q([[70, 68], [78, 60], [82, 72], [74, 76]]); c.fill(); q([[58, 79], [68, 69], [84, 79]]); c.fill();
  }

  function site(k) {
    const { G, box, rod, ball, land, scene } = k, A = SC.at, r = SC.rng(2021), Q = PI / 2, put = (parts, a, b, turn = 0) => k.add(parts, ...spin(a, b), at.dir + turn), bar = (p, q, w, col) => { const d = p.map((v, i) => q[i] - v), L = Math.hypot(...d); return [rod(w, w, L, 6), col, A((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, 0, -Math.atan2(d[2], d[0]), 0).multiply(A(0, 0, 0, 0, 0, Math.atan2(d[1], Math.hypot(d[0], d[2])) - Q))]; };
    { const s = new SC.Soup(), P = (a, b) => { const [x, y] = spin(a, b); return [x, 0, y]; }, n = 6; for (let i = 0; i < n; i++) { const a = -2.7 + (6 * i) / n, b = a + 6 / n; s.quad(P(a, 2.05), P(b, 2.05), P(b, 1.15), P(a, 1.15), [0, 1, 0], [[i / n, 0], [(i + 1) / n, 0], [(i + 1) / n, 1], [i / n, 1]], [1, 1, 1]); }
      const m = SC.drape(s, land).mesh(SC.groundMaterial(SC.canvasTexture(512, 80, bed, false), '#ffffff', true, 'decal')); m.renderOrder = -18.6; m.receiveShadow = true; scene.add(m); }

    // Cones: the taper at each end, and a line down the walk.
    const cone = [[box(0.4, 0.04, 0.4), '#26272a', A(0, 0.02, 0)], [rod(0.035, 0.15, 0.86, 10), '#d8622a', A(0, 0.46, 0)], [rod(0.092, 0.112, 0.15, 10), '#eceade', A(0, 0.5, 0)], [rod(0.066, 0.08, 0.1, 10), '#eceade', A(0, 0.68, 0)]], LINE = [[-8, 2.1], [-7.1, 1.56], [-6.2, 1], [-5.4, 0.5], [-3.8, 0.48], [-2.2, 0.55], [-0.6, 0.47], [1, 0.5], [2.6, 0.55], [4.1, 0.46], [5.4, 0.5], [6.2, 1], [7.1, 1.56], [8, 2.1], [5.6, 3.9], [-5.6, 3.9]]; LINE.forEach(([a, b], i) => put(i === 5 ? cone.map(([g, c, m]) => [g, c, A(0, 0, 0, 0, 0, 0.05).multiply(m)]) : cone, a, b, i * 1.3));
    // A folding barricade across the granite at each end.
    for (const s of [-1, 1]) { const p = [-0.68, 0.68].flatMap((z) => [bar([-0.3, 0, z], [0.02, 1.08, z], 0.024, '#dcdcd6'), bar([0.3, 0, z], [-0.02, 1.08, z], 0.024, '#dcdcd6')]); for (const y of [0.5, 0.92]) for (let i = 0; i < 7; i++) p.push([box(0.025, 0.21, 0.206), i % 2 ? '#d8622a' : '#eceade', A(s * (0.17 - (y - 0.5) * 0.28), y, -0.62 + i * 0.206, 0, 0, s * 0.28)]); p.push([box(0.12, 0.12, 0.06), '#2b2d2f', A(0, 1.15, 0.6)], [ball(0.075, 8), '#f0a22c', A(0, 1.27, 0.6)]); put(p, s * 5.25, 1.32); }

    // New blocks on a pallet, strapped; the old ones, heaped; and a row laid out ready.
    const BLOCK = ['#59595c', '#616164', '#535356'], GREY = ['#8a8a8c', '#7d7d80', '#969698'], deck = (h) => [...[-0.42, -0.21, 0, 0.21, 0.42].map((z) => [box(1.15, 0.025, 0.13), '#b0905f', A(0, h + 0.125, z)]), ...[-0.5, 0, 0.5].map((x) => [box(0.09, 0.1, 0.98), '#9a7b4e', A(x, h + 0.06, 0)])], stack = [...deck(0)];
    for (let y = 0; y < 4; y++) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) if (y < 3 || (i + j) % 2) stack.push([box(0.54, 0.17, 0.3), BLOCK[(i + j + y) % 3], A(-0.28 + i * 0.56, 0.23 + y * 0.178, -0.31 + j * 0.31)]); for (const x of [-0.28, 0.28]) stack.push([box(0.03, 0.73, 1), '#2f5f9a', A(x, 0.48, 0)]); put(stack, -4.4, 3.05, 0.12); put([...deck(0), ...deck(0.14)], -2.9, 3.25, 0.5);
    for (let i = 0; i < 13; i++) { const L = i % 3 ? 0.5 : 0.28; put([[box(L, 0.17, 0.3), GREY[i % 3], A(0, 0, 0, r() * 0.7 - 0.35, r() * 6, r() * 0.8 - 0.4)]].map(([g, c, m]) => [g, c, A(0, 0.1 + (i > 6 ? 0.18 : 0) + (i > 10 ? 0.15 : 0), 0).multiply(m)]), 4.55 + (r() - 0.5) * (i > 6 ? 0.6 : 1.3), 2.95 + (r() - 0.5) * (i > 6 ? 0.5 : 1)); }
    for (let i = 0; i < 3; i++) put([[box(0.58, 0.17, 0.3), BLOCK[i], A(0, 0.09, 0)]], 0.1 + i * 0.75, 2.45, 0.05 * (i - 1)); put([[box(0.95, 0.2, 0.56), BLOCK[1], A(0, 0.06, 0, 0, 0, 0.09)]], -1.35, 1.6);
    // The tight string they lay to, a level, a rubber mallet, a bucket, a broom, and a barrow of sand.
    put([bar([-3.3, 0.16, 1.27], [3.7, 0.16, 1.27], 0.006, '#e8427a'), ...[-3.3, 3.7].map((x) => [box(0.035, 0.42, 0.035), '#c49a5c', A(x, 0.16, 1.27)]), [box(1.2, 0.055, 0.03), '#e0b52a', A(0.4, 0.04, 1.02, 0, 0.06, 0)], bar([-0.42, 0.04, 0.8], [-0.7, 0.04, 0.93], 0.014, '#b58a52'), [rod(0.045, 0.045, 0.12, 9), '#222325', A(-0.74, 0.05, 0.95, Q, 0.4, 0)], [rod(0.16, 0.13, 0.34, 12), '#d8622a', A(2.1, 0.17, 0.95)], [rod(0.145, 0.145, 0.01, 12), '#9c825b', A(2.1, 0.31, 0.95)]], 0, 0);
    put([[new G.ConeGeometry(1, 0.62, 16), '#b99c70', A(0, 0.28, 0)], [new G.ConeGeometry(0.62, 0.5, 11), '#c4a87b', A(0.3, 0.32, 0.15, 0, 1, 0)], bar([0.05, 0.3, -0.1], [-0.5, 1.4, -0.35], 0.018, '#b58a52'), [box(0.05, 0.05, 0.13), '#b58a52', A(-0.5, 1.4, -0.35, 0, 0.5, 0)]], 6.1, 4.9);
    put([[box(0.75, 0.05, 0.56), '#3c6a4a', A(0.05, 0.42, 0)], [box(0.05, 0.28, 0.62), '#3c6a4a', A(0.45, 0.55, 0, 0, 0, -0.5)], [box(0.05, 0.26, 0.58), '#3c6a4a', A(-0.33, 0.54, 0, 0, 0, 0.3)], ...[-1, 1].flatMap((s) => [[box(0.82, 0.26, 0.04), '#437553', A(0.05, 0.54, s * 0.31, s * 0.25)], bar([0.55, 0.3, s * 0.12], [-1, 0.62, s * 0.3], 0.02, '#a98352'), bar([-0.2, 0.42, s * 0.22], [-0.32, 0.02, s * 0.24], 0.016, '#2b2d2f')]), [ball(0.34, 10), '#b99c70', A(0.05, 0.5, 0, 0, 0, 0, 1.05, 0.55, 0.8)], [rod(0.19, 0.19, 0.09, 14), '#222325', A(0.62, 0.19, 0, Q)], [rod(0.08, 0.08, 0.1, 10), '#c9ccca', A(0.62, 0.19, 0, Q)]], 2.7, 2.35, 2.7);
    // The shovel that is being leant on.
    put([bar([0, 0.18, 0], [0, 1.18, 0.06], 0.017, '#b58a52'), [box(0.22, 0.3, 0.02), '#8d9294', A(0, 0.14, 0, 0.05)]], 1.5, 2.36);

    // A small loader on tracks, forks down.
    const Y = '#d8a01f', D = '#2a2c2e', S = '#6e7375', p = [[box(1.75, 0.55, 0.95), Y, A(-0.1, 0.78, 0)], [box(0.7, 0.75, 1), D, A(-0.85, 0.95, 0)], [box(0.72, 0.06, 1.02), Y, A(-0.85, 1.35, 0)], [box(0.95, 0.07, 1.05), D, A(-0.05, 2.06, 0)], [box(0.5, 0.12, 0.5), '#1d1e20', A(-0.2, 1.08, 0)], [box(0.12, 0.55, 0.48), '#1d1e20', A(-0.42, 1.36, 0, 0, 0, 0.12)], [rod(0.05, 0.05, 0.14, 8), '#f0a22c', A(-0.3, 2.17, 0.3)]];
    for (const s of [-1, 1]) { p.push([box(1.45, 0.42, 0.32), D, A(-0.05, 0.36, s * 0.64)], [rod(0.27, 0.27, 0.32, 12), D, A(0.68, 0.33, s * 0.64, Q)], [rod(0.27, 0.27, 0.32, 12), D, A(-0.78, 0.33, s * 0.64, Q)], [box(0.07, 1.05, 0.07), D, A(0.38, 1.55, s * 0.48)], [box(0.07, 0.95, 0.07), D, A(-0.48, 1.55, s * 0.48)], [box(1.6, 0.2, 0.12), Y, A(-0.15, 1.5, s * 0.6, 0, 0, -0.06)], [box(0.16, 1.05, 0.12), Y, A(0.78, 1.02, s * 0.6, 0, 0, 0.32)], [box(0.2, 0.62, 0.12), Y, A(-0.95, 1.36, s * 0.6)], bar([-0.5, 0.95, s * 0.6], [0.45, 1.35, s * 0.6], 0.03, S), [box(1.05, 0.05, 0.11), S, A(1.62, 0.12, s * 0.28)], [box(0.05, 0.55, 0.1), S, A(1.1, 0.38, s * 0.28)]); for (let i = 0; i < 5; i++) p.push([rod(0.09, 0.09, 0.33, 8), S, A(-0.6 + i * 0.27, 0.28, s * 0.645, Q)]); for (let i = 0; i < 4; i++) p.push([box(0.02, 0.6, 0.02), D, A(-0.32 + i * 0.2, 1.62, s * 0.5)]); }
    p.push([box(0.06, 0.1, 1), S, A(1.08, 0.6, 0)], [box(0.06, 0.1, 1), S, A(1.08, 0.22, 0)]); put(p, ...LOADER, 0.06);
    // Paving slabs on their way back to the truck: a second pallet, on the forks.
    put(stack.filter((_, i) => i < 8 || i > 25), LOADER[0] + 1.75, LOADER[1] + 0.1, 0.06);

    SIGNS.forEach(([a, b], i) => { const [x, y] = spin(a, b), out = at.dir + (i ? 0 : PI); k.add([bar([-0.02, 0.05, 0], [-0.02, 1.75, 0], 0.018, '#8f9598'), bar([-0.45, 0, -0.3], [0, 0.55, 0], 0.016, '#8f9598'), bar([-0.45, 0, 0.3], [0, 0.55, 0], 0.016, '#8f9598'), bar([0.45, 0, -0.3], [0, 0.55, 0], 0.016, '#8f9598'), bar([0.45, 0, 0.3], [0, 0.55, 0], 0.016, '#8f9598')], x, y, out); k.panel(digging, 128, 128, 0.95, 0.95, x + Math.cos(out) * 0.03, y + Math.sin(out) * 0.03, 1.3, out, { clear: true, both: true }); });
  }
})((globalThis.SC = globalThis.SC || {}));
