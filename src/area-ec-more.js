// East Campus, the smaller real things: the courts south of the Recreation Center, the gravel yard and chilled water tank by North 38th,
// the arched porch of the Food Industry Complex, East Union's brick point, the garden plots by the College of Law, and paint on the mall drives.
(function (SC) {
  'use strict';
  const PI = Math.PI, S = PI / 2;
  // Courts: two tennis courts inside a tall wire fence, two basketball courts, a sand pit for two volleyball nets, and a square of artificial grass.
  const TENNIS = [225.6, 481.4, 264.2, 517.8], HOOPS = [265.2, 488, 306.6, 518.2], SAND = [316.5, 494.6, 350.4, 524.6], TURF = [315, 472, 332.6, 484], PAD = [284, 470.5, 306.5, 488];
  const NETS = [[325.2, 509.6], [341.8, 509.6]], RINGS = [275.1, 293.3].flatMap((x) => [[x, 488.7, S], [x, 517, -S]]), LAMPS = [[224.9, 480.6], [264.8, 480.6], [264.8, 518.6], [308.2, 503], [353.2, 503], [334, 471.6]];
  // The wire fence round the tennis courts has a gate by the basketball courts.
  const WIRE = [[[225.6, 481.4], [264.2, 481.4]], [[264.2, 485], [264.2, 517.8]], [[264.2, 517.8], [225.6, 517.8]], [[225.6, 517.8], [225.6, 481.4]]];
  // The chilled water tank, its cooling tower, and the beds between the yard and the Loop as x, y, half width, half depth.
  const TANK = [653.65, 116.25, 15.45], TOWER = [657.6, 83.5], BEDS = [[575, 148.5, 10, 3], [607, 147.5, 7, 4], [632, 147.5, 9, 4.4], [656, 147.5, 11, 5], [684, 149, 10, 5]];
  // Food Industry Complex: a stone porch in the corner where the wings meet, with a tall round arch on each open side.
  const PORCH = [579.4, 616.5, 586.7, 624.9], ARCH = [620.7, 582.5];
  // Allotment garden: three columns of timber edged beds.
  const PLOTS = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) PLOTS.push([1219 + i * 7.2, 515.5 + j * 5.5, 6.2, 4.1, i * 9 + j]);
  const oval = ([x, y, a, b], n = 18) => Array.from({ length: n }, (_, i) => { const q = (i / n) * PI * 2, w = 1 + Math.sin(i * 2.3 + x) * 0.09; return [x + Math.cos(q) * a * w, y + Math.sin(q) * b * w]; }), rect = ([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]];
  const PLANTW = [[642.7, 371, 1.0, 6], [642.8, 383, 1.0, 5], [642.7, 398, 1.0, 7]];

  // Evergreens whose lowest boughs hung over a walk, drawn narrower so a rider passes beside them: x, y, spruce or cedar, crown radius, height.
  const SLIM = '666.3,554.3,s,3.4,17;644.7,629.1,s,3.5,21.9;619.4,446.8,s,3.2,20.8;775.6,731,s,3.6,19.5;480.2,358.4,s,2.8,18.2;514.5,351.9,s,2.5,16.2;521.1,705.1,s,4.2,19.0;601.9,400.3,s,4.3,18.5;391.3,595.6,s,1.5,9.8;402.2,665.8,s,1.5,9.8;501.7,686.1,s,4.4,16.8;794.9,459.4,s,4.0,16.7;806.7,460,s,3.4,16.7;478.4,393.9,s,1.5,9.8;1038.9,726.9,s,2.3,14.9;734.1,478.4,s,1.6,10.4;979.8,326.8,s,1.5,9.8;823.1,479.3,s,2.2,14.3;1051.5,726.6,s,2.7,15.6;419,481.5,s,1.5,9.8;570.7,398.4,s,2.4,14.2;496.2,595.2,c,2.4,13.9;372.6,389,s,1.9,12.3;371.7,373.7,s,2.7,13.5;514.7,717.1,c,2.8,13.4;372.5,383.7,s,2.0,13.0;562.3,393.8,c,2.1,13.0;966,562.9,s,3.1,13.0;964.4,573.4,s,3.0,12.9;489.2,593.2,s,2.8,12.4;830.4,728.5,s,3.6,12.4;496.8,693.2,c,1.9,12.3;594.9,391.8,s,2.4,11.6;819.8,537,c,2.1,11.2;768.4,727,s,1.5,9.8;900.2,730.8,s,1.5,9.8;314,136.3,c,2.2,10.0;659.3,664.2,c,2.0,9.4;237.2,632.2,c,1.5,9.4;655.4,661.3,s,1.5,7.2;652.9,646.1,s,2.2,6.9;1165.1,695.9,s,1.5,5.0';

  SC.area({ map: 'east',
    change(map, t) {
      let seed = 88; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      map.areas = map.areas.filter((a) => a.k !== 'pitch' || !(a.p[0][0] > 225 && a.p[0][0] < 351 && a.p[0][1] > 480 && a.p[0][1] < 500));
      for (const b of [TENNIS, HOOPS, SAND, TURF, PAD]) { t.ground('paved', rect(b)); t.noTrees(b[0] - 1.5, b[1] - 1.5, b[2] + 1.5, b[3] + 1.5); t.noThings(b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1); }
      t.ground('paved', rect([225.6, 478, 284, 481.4]));
      for (const [a, b] of WIRE) t.solidLine(a, b, 0.3); for (const [x, y] of RINGS) t.solid(x, y, 0.3); for (const [x, y] of LAMPS) t.solid(x, y, 0.3);
      for (const [x, y] of NETS) t.solidLine([x - 5.4, y], [x + 5.4, y], 0.25); for (const x of [235.4, 253.7]) t.solidLine([x - 6.4, 500], [x + 6.4, 500], 0.25);
      for (const x of [288, 302]) for (const y of [481.4, 487.4]) t.solid(x, y, 0.3);
      // The yard between the sheds is all gravel.
      t.ground('pebble', [[546.7, 71.8], [692.5, 71.8], [692.5, 137], [660, 138.5], [633, 139.6], [580, 140], [553, 140], [546.7, 141]]); t.noTrees(546, 71, 693, 139);
      for (const q of BEDS) { t.ground('mulch', oval(q)); const [x, y, a, b] = q; for (let i = 0; i < a * b * 0.27; i++) { const g = i * 2.4, m = 0.84 * Math.sqrt((i + 0.5) / (a * b * 0.27)), k = rand(); t.plant(x + Math.cos(g) * a * m, y + Math.sin(g) * b * m, k < 0.5 ? 'shrub' : k < 0.75 ? 'prairie' : k < 0.88 ? 'yew' : 'juniper', 0.7 + rand() * 0.6, 0.8 + rand() * 1.2); } }
      for (const [x, y, kind, r, h] of [[570, 148, 'crab', 2.2, 5], [581, 149, 'cedar', 1.6, 7], [604, 146, 'locust', 3, 8.5], [612, 149, 'crab', 2.3, 5.2], [627, 147, 'elm', 3.2, 10], [636, 149, 'crab', 2.1, 4.8], [648, 147, 'cedar', 1.8, 8], [653, 150, 'crab', 2.4, 5.5], [661, 146, 'maple', 3, 9], [677, 150, 'crab', 2.2, 5], [682, 146.5, 'cedar', 1.7, 7.6], [690, 150, 'linden', 3, 9]]) t.tree(x, y, kind, r, h);
      // The porch: solid piers either side of each opening.
      const [a, b, c, d] = PORCH, w = 1.5; t.ground('paved', rect([a - 2.6, b + 1.2, c - 0.4, d])); for (const [p, q] of [[[a + 0.4, b + 0.4], [a + 0.4, ARCH[0] - w - 0.4]], [[a + 0.4, ARCH[0] + w + 0.4], [a + 0.4, d - 0.4]], ...[b + 0.4, d - 0.4].flatMap((y) => [[[a + 0.4, y], [ARCH[1] - w - 0.4, y]], [[ARCH[1] + w + 0.4, y], [c - 0.4, y]]])]) t.solidLine(p, q, 0.42);
      t.noTrees(a - 4, b - 4, c, d + 3); t.noThings(a - 3, b - 3, c, d + 3); t.solidLine([576.6, 626.6], [578.6, 627.6], 0.4);
      for (const [x, y] of [[581.5, 627.4], [583, 628.6], [581.8, 630.4], [583, 632.4], [581.9, 634.4]]) t.plant(x, y, y < 629 ? 'prairie' : 'shrub', 0.8, 0.9);
      // The allotments.
      t.noTrees(1213.5, 510, 1240, 565); t.ground('mulch', rect([1214.6, 512, 1238, 561.6]));
      for (const [x, y, u, v, i] of PLOTS) { t.solid(x - 1.6, y, 1.1); t.solid(x + 1.6, y, 1.1); if (i % 4 === 1 || i % 5 === 2) for (const o of [-2, 0, 2]) t.plant(x + o, y, i % 3 ? 'shrub' : 'prairie', 0.6, 0.6); }
      for (const q of SLIM.split(';')) { const [x, y, kind, r, h] = q.split(','), X = +x, Y = +y; t.noTrees(X - 0.2, Y - 0.2, X + 0.2, Y + 0.2); t.tree(X, Y, kind === 'c' ? 'cedar' : 'spruce', +r, +h); }
      // Low planting along the blank west wall of Plant Science, clear of the walk.
      for (const [x, y, u, v] of PLANTW) { t.ground('mulch', rect([x - u * 0.55, y - v / 2, 644.2, y + v / 2])); for (let q = -v / 2 + 0.5; q < v / 2; q += 1.05) t.plant(x + 0.55, y + q, rand() < 0.6 ? 'prairie' : 'shrub', 0.5, 0.6 + rand() * 0.9); }
    },

    looks() {
      const W = SC.WALL, F = SC.FACADES, L = SC.LOOKS_EAST.names, sheet = SC.wallSheet, at = SC.LOOKS_AT.east;
      // Welded steel plates, painted cream, the joints of each course set between those of the one below.
      F.ecmore_tank = sheet(6, 6.1, '#d9d3c2', W.smooth('#ddd7c7', 0), (R) => { for (const y of [0, 3.05]) R('rgba(96,88,70,.42)', 0, y, 6, 0.05); R('rgba(96,88,70,.3)', 1.4, 0, 0.045, 3.05); R('rgba(96,88,70,.3)', 4.4, 3.05, 0.045, 3.05); for (const [x, w] of [[0.5, 0.3], [2.6, 0.5], [5, 0.25]]) R('rgba(120,104,78,.07)', x, 0, w, 6.1); });
      F.ecmore_louvre = sheet(3, 4.6, '#a9aeac', W.smooth('#b3b8b6', 0), (R) => { R('#6d7472', 0.12, 0.5, 2.76, 2.6); for (let y = 0.55; y < 3; y += 0.24) R('#a3a9a7', 0.12, y, 2.76, 0.1); R('#8c9290', 0, 3.3, 3, 0.06); R('#c3c7c5', 0, 0, 0.12, 4.6); });
      at.push([653.6, 116.2, { k: 'ecmore_tank', h: 12.2, trim: '#d6cfbd', rf: '#ece3cc', loose: true }], [657.6, 83.5, { k: 'ecmore_louvre', h: 4.6, trim: '#c4c8c6', rf: '#8d9391' }]);
      // Plant Science: buff brick with a black band a third of the way up and a thin one near the top. Long low skylights along the north edge of a tan roof.
      F.eceast_plain = sheet(12, 16, '#b99e7a', W.brick('#bda282', '#d2c0a3'), (R, V) => { R('#2e2a26', 0, 4.9, 12, 0.34); R('#d2bf9f', 0, 5.24, 12, 0.12); R('rgba(70,52,34,.28)', 0, 11.6, 12, 0.1); R('rgba(70,52,34,.22)', 5.9, 5.3, 0.07, 10.7); R('rgba(60,42,26,.14)', 0, 0, 12, 0.5); V(8.6, 0.9, 1.5, 2.3, { c: 1, r: 1, frame: '#2c2a28', glass: ['#3c4b52', '#1c272d', '#0f171c'] }); });
      L['Plant Science Hall'] = { ...L['Plant Science Hall'], rf: '#a99f92', add: [[652, 12], [668.5, 13], [684, 13], [701, 11]].flatMap(([x, w]) => [['lump', x, 376.4, w, 3, 16, 17.3, '#7c8a92'], ['lump', x, 378.1, w + 0.3, 0.5, 16, 17.8, '#c9c2b4']]) };
      L['Nebraska East Union'].rf = '#8f959a'; for (const z of L['Nebraska East Union'].zones || []) z.rf = '#8f959a';
    },

    build(k) {
      const { G, land, scene, box, rod, at, map } = k, hex = (c, v = 1) => { const q = SC.tint(c); return [q.r * v, q.g * v, q.b * v]; };
      const plain = SC.canvasTexture(128, 128, (c, w, h) => { c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, w, h); const r = SC.rng(5); for (let i = 0; i < 700; i++) { const v = 214 + r() * 41; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(r() * w, r() * h, 2, 2); } });
      const lay = (order, fill, kind) => { const s = new SC.Soup(); fill(s); const g = SC.groundMaterial(plain, '#ffffff', true, kind); for (const part of SC.drape(s, land).tiles()) { const m = part.mesh(g); m.renderOrder = order; m.receiveShadow = true; m.name = 'ecmore'; scene.add(m); } };
      const loop = (s, p, w, col) => s.ribbon([...p, p[0]], w, 2, hex(col)), arc = (x, y, r, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(a + ((b - a) * i) / n) * r, y + Math.sin(a + ((b - a) * i) / n) * r]);
      lay(-18.7, (s) => {
        s.flat([rect(TENNIS)], 0, 3, hex('#5d8a6c')); for (const x of [235.4, 253.7]) s.flat([rect([x - 5.6, 488.1, x + 5.6, 511.9])], 0, 3, hex('#55749d'));
        s.flat([rect(HOOPS)], 0, 3, hex('#95564b')); s.flat([rect(TURF)], 0, 3, hex('#4d7a4a')); s.flat([rect(SAND)], 0, 3, hex('#cdb896')); for (const b of PLOTS) { const [x, y, u, v, i] = b; s.flat([rect([x - u / 2, y - v / 2, x + u / 2, y + v / 2])], 0, 3, hex(['#5f4c3a', '#6b5743', '#6f7046', '#574636', '#7a6a4e'][(i * 7) % 5])); }
        // Dark old drip lines and scuffed sand where the players stand.
        for (const [x, y] of NETS) for (const o of [-4.6, 4.6]) s.flat([arc(x, y + o, 2.6, 0, PI * 2)], 0, 3, hex('#c2ab88'));
      });
      lay(-18.5, (s) => {
        const W = '#e9e7de';
        for (const x of [235.4, 253.7]) { loop(s, rect([x - 5.48, 488.2, x + 5.48, 511.8]), 0.09, W); for (const o of [-4.1, 4.1]) s.ribbon([[x + o, 488.2], [x + o, 511.8]], 0.08, 2, hex(W)); for (const o of [-6.4, 6.4]) s.ribbon([[x - 4.1, 500 + o], [x + 4.1, 500 + o]], 0.08, 2, hex(W)); s.ribbon([[x, 493.6], [x, 506.4]], 0.08, 2, hex(W)); }
        for (const x of [275.1, 293.3]) { loop(s, rect([x - 7.6, 489.8, x + 7.6, 516]), 0.08, W); s.ribbon([[x - 7.6, 502.9], [x + 7.6, 502.9]], 0.08, 2, hex(W)); s.ribbon(arc(x, 502.9, 1.8, 0, PI * 2, 20), 0.08, 2, hex(W)); for (const [y, d] of [[489.8, 1], [516, -1]]) { loop(s, rect([x - 2.45, Math.min(y, y + d * 5.8), x + 2.45, Math.max(y, y + d * 5.8)]), 0.08, W); s.ribbon(arc(x, y + d * 5.8, 1.8, d > 0 ? 0 : -PI, d > 0 ? PI : 0), 0.08, 2, hex(W)); s.ribbon([[x - 6.7, y], [x - 6.7, y + d * 1.6], ...arc(x, y + d * 1.6, 6.7, PI, d > 0 ? 0 : PI * 2, 18), [x + 6.7, y]], 0.08, 2, hex(W)); } }
        for (const [x, y] of NETS) loop(s, rect([x - 4.5, y - 9, x + 4.5, y + 9]), 0.07, '#3f6fa8');
        // One way arrows: south on the west drive of the mall, north on the east one.
        for (const [x, d, ys] of [[433, 1, [482, 518, 555, 588, 622, 644]], [457.7, -1, [492, 530, 574, 640]]]) for (const y of ys) { s.ribbon([[x, y - d * 1.3], [x, y + d * 0.4]], 0.16, 2, hex('#d9d7ce')); s.flat([[[x - 0.42, y + d * 0.3], [x + 0.42, y + d * 0.3], [x, y + d * 1.4]]], 0, 2, hex('#d9d7ce')); }
        // Yellow no parking hatching at the ends of the parking lanes, next to the crossings.
        for (const [x, y] of [[429.9, 482], [429.9, 637.5], [461, 482], [461, 637.5]]) { const a = x - 1.1, b = x + 1.1; loop(s, rect([a, y - 2, b, y + 2]), 0.11, '#c3a545'); for (let i = 0; i < 4; i++) s.ribbon([[a, y - 1.9 + i], [b, y - 1 + i]], 0.11, 2, hex('#c3a545')); }
      }, 'paint');

      // Everything standing on the courts.
      const POST = '#4d5254', ZINC = '#a6abad';
      for (const [x, y, d] of RINGS) k.add([[rod(0.07, 0.08, 3.2, 8), POST, at(0, 1.6, 0)], [box(1.2, 0.09, 0.09), POST, at(0.6, 3.1, 0)], [box(0.05, 1.07, 1.8), '#e4e5e2', at(1.2, 3.45, 0)], [box(0.06, 0.45, 0.6), '#a3352d', at(1.21, 3.3, 0)], [box(0.065, 0.36, 0.5), '#e4e5e2', at(1.215, 3.3, 0)], [new G.TorusGeometry(0.23, 0.02, 5, 14), '#c0562c', at(1.5, 3.05, 0, S, 0, 0)], [new G.CylinderGeometry(0.22, 0.14, 0.4, 8, 1, true), '#d9d7d0', at(1.5, 2.84, 0)]], x, y, d);
      for (const [x, y] of LAMPS) k.add([[rod(0.09, 0.16, 10, 8), ZINC, at(0, 5, 0)], [box(2.2, 0.1, 0.1), ZINC, at(0, 9.9, 0)], ...[-0.9, 0.9].map((o) => [box(0.55, 0.22, 0.5), '#3b4042', at(o, 10, 0.1)]), [rod(0.25, 0.27, 0.6, 9), '#b9b4a8', at(0, 0.2, 0)]], x, y);
      k.add([[box(17, 0.16, 9), '#ecebe5', at(0, 3.3, 0)], [box(17.1, 0.3, 0.12), '#c9ccca', at(0, 3.2, 4.5)], [box(17.1, 0.3, 0.12), '#c9ccca', at(0, 3.2, -4.5)], ...[-7, 7].flatMap((a) => [-3, 3].map((b) => [box(0.16, 3.3, 0.16), ZINC, at(a, 1.65, b)]))], 295, 484.4);
      // Wire and nets are flat see-through sheets in two meshes.
      const sheet = (cell, col, line) => SC.canvasTexture(128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.strokeStyle = col; c.lineWidth = line; for (let i = -128; i < 256; i += cell) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 128, 128); c.moveTo(i + 128, 0); c.lineTo(i, 128); c.stroke(); } }), wire = new SC.Soup(), hang = (s, a, b, y0, y1) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 10)); for (let i = 0; i < n; i++) { const p = [0, 1].map((j) => [0, 1].map((e) => a[e] + ((b[e] - a[e]) * (i + j)) / n)), [ha, hb] = p.map((q) => land.height(...q)), l = L / n; s.quad([p[0][0], ha + y0, p[0][1]], [p[1][0], hb + y0, p[1][1]], [p[1][0], hb + y1, p[1][1]], [p[0][0], ha + y1, p[0][1]], [(b[1] - a[1]) / L, 0, -(b[0] - a[0]) / L], [[0, y0], [l, y0], [l, y1], [0, y1]]); } };
      for (const [a, b] of WIRE) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 3.2), d = Math.atan2(b[1] - a[1], b[0] - a[0]); hang(wire, a, b, 0, 3); for (let i = 0; i <= n; i++) k.add([[rod(0.035, 0.04, 3.05, 5), '#2f3335', at(0, 1.52, 0)], ...(i < n ? [[box(L / n, 0.05, 0.05), '#2f3335', at(L / n / 2, 3, 0)]] : [])], a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, d); }
      for (const [x, y] of NETS) { hang(wire, [x - 4.9, y], [x + 4.9, y], 1.4, 2.35); k.add([...[-5.1, 5.1].map((o) => [rod(0.06, 0.07, 2.5, 7), '#5c6163', at(o, 1.25, 0)]), [box(9.8, 0.07, 0.03), '#e9e7de', at(0, 2.35, 0)], [box(9.8, 0.05, 0.03), '#e9e7de', at(0, 1.42, 0)]], x, y); }
      for (const x of [235.4, 253.7]) { hang(wire, [x - 6.3, 500], [x + 6.3, 500], 0.05, 0.95); k.add([...[-6.4, 6.4].map((o) => [rod(0.05, 0.05, 1.08, 7), '#2f4538', at(o, 0.54, 0)]), [box(12.8, 0.09, 0.03), '#ecebe5', at(0, 0.97, 0)], [box(0.06, 0.92, 0.04), '#ecebe5', at(0, 0.48, 0)]], x, 500); }
      const m = wire.mesh(new G.MeshLambertMaterial({ map: sheet(16, 'rgba(58,63,66,.6)', 2), transparent: true, depthWrite: false, side: G.DoubleSide })); m.name = 'ecmore'; scene.add(m);

      // The tank: hoops, a caged ladder on the south side, and two wrapped pipes at its foot. Beside it the tower with two big fans.
      const stand = (x, y) => { const b = map.buildings.find((q) => { const c = SC.bounds(q.o); return !q.n && x > c[0] && x < c[2] && y > c[1] && y < c[3]; }); return b ? SC.standsAt(k, b) : land.height(x, y); }, put = (parts, x, y, d, h) => k.add(parts, x, y, d, h - land.height(x, y));
      { const [x, y, r] = TANK, h = stand(x, y), a = 1.35, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r, o = [];
        for (const v of [0.25, 12.1]) put([[new G.TorusGeometry(r + 0.03, 0.09, 5, 44), '#c2bba8', at(0, v, 0, S, 0, 0)]], x, y, 0, h);
        for (const z of [-0.24, 0.24]) o.push([box(0.06, 13, 0.06), '#8d9392', at(0.22, 6.2, z)]); for (let v = 0.3; v < 12.5; v += 0.42) o.push([box(0.04, 0.04, 0.46), '#8d9392', at(0.22, v, 0)]); for (let v = 2.6; v < 13; v += 1.25) o.push([new G.TorusGeometry(0.42, 0.025, 4, 10), '#8d9392', at(0.5, v, 0, S, 0, 0)]); for (const q of [-0.9, 0, 0.9]) o.push([box(0.03, 10.2, 0.03), '#8d9392', at(0.5 + Math.cos(q) * 0.42, 7.6, Math.sin(q) * 0.42)]);
        put(o, X, Y, a, h);
        for (let i = 0; i < 24; i++) { const q = (i / 24) * PI * 2; put([[box(0.05, 1, 0.05), '#b3aea0', at(r - 0.25, 12.7, 0)], [box(0.04, 0.04, (r * PI * 2) / 24), '#b3aea0', at(r - 0.27, 13.2, 0)]], x, y, q, h); }
        k.add([[rod(0.32, 0.32, 13, 10), '#c5c9c8', at(0, 0.75, 0, 0, 0, S)], [rod(0.32, 0.32, 13, 10), '#b7bcbb', at(0, 0.75, 0.9, 0, 0, S)], ...[-5, 0, 5].map((q) => [box(0.25, 0.7, 1.7), '#8d9392', at(q, 0.3, 0.45)]), ...[-6.4, 6.4].map((q) => [rod(0.32, 0.32, 1.1, 10), '#c5c9c8', at(q, 0.3, 0)])], 659.5, 133.4); }
      { const [x, y] = TOWER, h = stand(x, y) + 4.6; for (const o of [-4.3, 4.3]) put([[new G.CylinderGeometry(3, 3.2, 1.5, 22, 1, true), '#d5d8d6', at(o, 0.75, 0)], [rod(2.98, 2.98, 0.06, 22), '#24292b', at(o, 0.35, 0)], [rod(0.5, 0.5, 0.3, 10), '#9ba1a0', at(o, 1.1, 0)], ...[0, 1, 2, 3].map((i) => [box(5.7, 0.05, 0.42), '#aeb3b2', at(o, 1.05, 0, 0.12, i * 0.785, 0)])], x, y, 0, h); }

      // Massengale stands on brick, not on concrete.
      SC.alongWalls(k, 'Massengale Residential Center', (L) => [[box(L + 0.26, 3.4, 0.14), '#a5764f', at(0, -0.79, -0.1)], [box(L + 0.3, 0.07, 0.18), '#8f6747', at(0, 0.92, -0.11)]]);

      // The porch. Each side is a stone wall with a round-headed opening, a plain band above, and a raised corner on the parapet.
      { const [a, b, c, d] = PORCH, h = Math.max(land.height(584.2, 620.7), land.height(a, 620.7)) , TAN = '#c4b498', EDGE = '#d6c9b0';
        const arch = (L, o, H) => { const p = new G.Shape(); p.moveTo(-L / 2, -1.6); p.lineTo(L / 2, -1.6); p.lineTo(L / 2, H); p.lineTo(-L / 2, H); p.lineTo(-L / 2, -1.6); const q = new G.Path(); q.moveTo(o - 1.5, -1.59); q.lineTo(o - 1.5, 3); q.absarc(o, 3, 1.5, PI, 0, true); q.lineTo(o + 1.5, -1.59); q.lineTo(o - 1.5, -1.59); p.holes.push(q); return new G.ExtrudeGeometry(p, { depth: 0.8, bevelEnabled: false, curveSegments: 14 }); };
        const side = (L, o) => [[arch(L, o, 6.3), TAN, at(0, 0, 0)], [box(L + 0.24, 0.26, 1.04), EDGE, at(0, 6.4, 0.4)], [box(L + 0.1, 0.12, 0.9), '#ab9b80', at(0, 5.55, 0.4)], ...[-1, 1].map((e) => [box(1.3, 0.5, 0.96), TAN, at(e * (L / 2 - 0.62), 6.72, 0.4)]), ...[-1, 1].map((e) => [box(1.44, 0.12, 1.06), EDGE, at(e * (L / 2 - 0.62), 7.02, 0.4)]), [new G.TorusGeometry(1.62, 0.1, 4, 16, PI), EDGE, at(o, 3, 0)], [new G.TorusGeometry(1.62, 0.1, 4, 16, PI), EDGE, at(o, 3, 0.8)]];
        const my = (b + d) / 2, mx = (a + c) / 2; put(side(d - b, ARCH[0] - my), a + 0.0, my, S, h); put(side(c - a, ARCH[1] - mx), mx, b, 0, h); put(side(c - a, -(ARCH[1] - mx)), mx, d, PI, h);
        put([[box(c - a - 0.8, 0.2, d - b - 0.8), '#b9ab92', at(0, 6.1, 0)]], mx, my, 0, h); k.add([[box(2.6, 0.75, 0.8), '#c9c5bb', at(0, 0.3, 0)]], 577.6, 627.1, 0.45); }

      // The allotments: timber edges, bean poles tied in threes, and single stakes.
      for (const [x, y, u, v, i] of PLOTS) { const o = [[box(u, 0.26, 0.09), '#9a8263', at(0, 0.1, v / 2)], [box(u, 0.26, 0.09), '#9a8263', at(0, 0.1, -v / 2)], [box(0.09, 0.26, v), '#8d7658', at(u / 2, 0.1, 0)], [box(0.09, 0.26, v), '#8d7658', at(-u / 2, 0.1, 0)]]; if (i % 5 === 2) for (const q of [-2, -0.6, 0.8, 2.2]) for (const e of [0, 2.1, 4.2]) o.push([box(0.035, 1.5, 0.035), '#8d8269', at(q + Math.cos(e) * 0.16, 0.75, Math.sin(e) * 0.16, -Math.sin(e) * 0.2, 0, Math.cos(e) * 0.2)]); if (i % 5 === 4) for (const q of [-2.2, -1, 0.2, 1.4]) o.push([box(0.05, 1.5, 0.05), '#a98f68', at(q, 0.75, 0.6)]); k.add(o, x, y); }
      // The round stage of the garden theatre is worn concrete.
      const st = map.marks.find((q) => q.k === 'theatre'); if (st) k.add([[rod(5.46, 5.46, 0.2, 40), '#b3a795', at(0, 0.055, 0)], [new G.TorusGeometry(5.36, 0.06, 4, 40), '#8f8576', at(0, 0.15, 0, S, 0, 0)], [new G.TorusGeometry(2.7, 0.03, 4, 32), '#8f8576', at(0, 0.155, 0, S, 0, 0)]], st.x, st.y);
    } });
})((globalThis.SC = globalThis.SC || {}));
