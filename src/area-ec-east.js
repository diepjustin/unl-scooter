// The east half of East Campus: woods along the creek, crop fields, turf plots by 38th Street, the gravel trail and Morrison Center.
(function (SC) {
  'use strict';
  const CREEK = [[724, -66], [760, -67], [800, -63], [860, -63], [900, -63], [940, -67], [980, -67], [1020, -63], [1060, -63], [1090, -62], [1160, -42], [1220, -21], [1270, 11], [1320, 57], [1370, 95], [1420, 123], [1470, 136], [1520, 147], [1570, 152], [1620, 160], [1670, 167], [1711, 168]];
  // The arboretum's little channel, in two reaches either side of the footbridge, and the bridge rails.
  const SWALE = [[[769, 545], [775, 556], [781, 567], [787, 580], [792, 588], [797, 603], [799.4, 615]], [[800.4, 620.6], [800, 632], [798, 648], [796.6, 660], [796, 673]]];
  const SPAN = [[792, 806, 616.1], [792, 806, 619.5]];
  // The tall grass meadow south of East Campus Loop, with the paths mown through it.
  const MEADOW = [[771, 483], [826, 483], [831, 490], [828, 505], [820, 516], [800, 519], [786, 527], [768, 527], [767, 500]];
  const MOWN = [[[769, 482], [772, 500], [780, 517], [786, 530]], [[768, 529], [780, 517], [789, 511], [800, 508], [813, 499], [821, 490], [827, 482]], [[789, 481], [798, 489], [802.5, 496], [802, 503], [797, 509]]];
  // Raised beds of the teaching garden, on straw paths, and its green shed.
  const RAISED = [0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => [778.2 + i * 3.4, 416 + j * 4.3])), SHED = [771.8, 437.4];
  const WOODS = [
    [[985, -88], [1060, -84], [1140, -78], [1170, -62], [1215, -50], [1215, 0], [1150, -22], [1100, -45], [985, -55]],
    [[1200, -78], [1240, -92], [1288, -88], [1290, -150], [1330, -118], [1372, -82], [1380, -55], [1370, -48], [1240, -48], [1200, -62]],
    [[1205, -52], [1240, -38], [1300, 5], [1375, 68], [1400, 78], [1470, 112], [1520, 118], [1600, 130], [1690, 138], [1710, 150], [1708, 172], [1640, 172], [1560, 168], [1515, 172], [1470, 165], [1400, 145], [1350, 110], [1290, 70], [1240, 20], [1205, -5]],
    [[1392, 140], [1480, 150], [1515, 172], [1512, 215], [1520, 240], [1490, 228], [1480, 185], [1440, 185], [1395, 175]],
    [[1480, 215], [1515, 222], [1550, 250], [1558, 300], [1585, 330], [1630, 318], [1652, 335], [1658, 390], [1600, 405], [1560, 370], [1520, 325], [1522, 275], [1490, 240]],
    [[1282, 95], [1320, 95], [1322, 175], [1300, 205], [1280, 200]],
    [[1523, 418], [1580, 408], [1650, 410], [1665, 385], [1711, 385], [1709, 690], [1640, 700], [1650, 640], [1600, 615], [1560, 612], [1512, 570], [1555, 520], [1525, 470]],
    [[1518, 625], [1570, 630], [1588, 665], [1590, 715], [1530, 725], [1515, 690]],
    [[1325, 333], [1505, 333], [1505, 343], [1325, 343]],
  ];
  const GLADE = [1600, 430, 1650, 480];
  // Crops as they stand in early autumn: outline, what grows, which way the rows run, the colour of the ground, the size of a plot if it is a trial.
  const TAN = '#a38b6c', RIPE = '#a0805f', FIELDS = [
    { p: [[984, -177], [1144, -177], [1144, -90], [984, -90]], k: 'corn', ew: 1, col: ['#97806c'] },
    { p: [[967, -255], [1115, -255], [1115, -192], [967, -192]], k: 'soy', ew: 1, col: ['#978e6f', '#a09a4e', '#7d8650'], plot: [12, 7] },
    { p: [[1115, -252], [1163, -225], [1160, -192], [1115, -192]], k: 'soy', ew: 1, col: ['#6f7d4a'] },
    { p: [[1238, -47], [1377, -47], [1377, -32], [1308, -32], [1306, -2]], k: 'corn', ew: 1, col: [TAN] },
    { p: [[1310, -31], [1502, -31], [1502, 0], [1310, 0]], k: 'corn', col: ['#8d8472', TAN], plot: [12, 10.3] },
    { p: [[1515, -32], [1658, -32], [1658, 0], [1515, 0]], k: 'corn', col: [TAN], plot: [12, 16] },
    { p: [[1316, 6], [1401, 6], [1401, 67], [1375, 67]], k: 'soy', ew: 1, col: ['#7b8267'] },
    { p: [[1408, 7], [1504, 7], [1504, 63], [1408, 63]], k: 'soy', col: ['#5f7a3e', '#a09a3e', '#6f7d4a'], plot: [6, 6] },
    { p: [[1515, 6], [1660, 6], [1668, 24], [1704, 26], [1704, 66], [1515, 66]], k: 'corn', ew: 1, col: [TAN] },
    { p: [[1394, 73], [1513, 73], [1513, 112], [1470, 107]], k: 'soy', ew: 1, col: [RIPE] },
    { p: [[1515, 73], [1609, 73], [1609, 115], [1515, 115]], k: 'soy', col: ['#a09a3e', RIPE, '#8a8c52'], plot: [6, 10.5] },
    { p: [[1610, 73], [1704, 73], [1704, 133], [1625, 126]], k: 'soy', ew: 1, col: ['#7a8648'] },
    { p: [[1515, 175], [1575, 177], [1648, 200], [1648, 300], [1590, 330], [1562, 312], [1555, 260], [1522, 215]], k: 'soy', ew: 1, col: [RIPE] },
    { p: [[1671, 205], [1710, 205], [1710, 383], [1671, 383]], k: 'corn', col: ['#9a8572'] },
    { p: [[1416, 349], [1508, 349], [1508, 468], [1462, 468], [1450, 440], [1416, 440]], k: 'corn', col: ['#a08a6a'] },
    { p: [[1337, 451], [1374, 451], [1374, 520], [1337, 520]], k: 'beds', col: ['#a29684', '#7c8a50'], plot: [3, 70] },
    { p: [[1343, 622], [1413, 622], [1413, 699], [1343, 699]], k: 'beds', ew: 1, col: ['#a5917a', '#8f8a5c', '#a5917a'], plot: [35, 7] },
    { p: [[1348, 225], [1505, 225], [1478, 333], [1348, 333]], k: 'hay', ew: 1, col: ['#7d866e'] },
    // Trial plots on the open ground south of the long greenhouse: beans in small squares, and a block of corn.
    { p: [[778, 126.5], [868, 126.5], [868, 137.5], [778, 137.5]], k: 'soy', col: ['#6f7d4a', '#a09a3e', '#5f7a3e', '#8a8c52', '#77824a'], plot: [6, 5.5] },
    { p: [[886, 125.5], [928, 125.5], [928, 131], [886, 131]], k: 'corn', ew: 1, col: ['#a08a6a'] },
  ];
  // Bare trodden ground: the pens and barn lane behind Animal Science, the strip along the glasshouse gables, and the storage yards.
  const DIRT = [[[899, 217], [936, 217], [942, 222], [972, 206], [991, 212], [991, 300], [972, 304], [944, 303], [941, 262], [900, 259]], [[776, 120.6], [931, 120.6], [931, 125], [776, 125]], [[746, 50.5], [931, 47], [931, 53], [746, 56]], [[584, 24], [597, 24], [597, 44], [584, 44]], [[449, 62.6], [493, 65.5], [493, 69.6], [449, 69.6]]];
  const LANES = [[1505, -31, 1514, 67], [1310, 0, 1660, 5.5], [1390, 67, 1704, 73]];
  const DRIVE = [[720, -157], [738, -166], [752, -181], [762, -183.5], [1128, -183], [1141, -181], [1147, -174], [1147, -92], [1152, -80], [1165, -70]];
  const YARD = [[1500, 605], [1536, 612], [1541, 636], [1528, 643], [1504, 641]];
  const TRAIL = (w) => w.p.length > 60 && Math.hypot(w.p[0][0] - 1318.7, w.p[0][1] - 339.3) < 2;
  const RAILS = [[[720.8, -100], [720.8, -147.5], [724, -152], [736, -160.5]], [[720.8, -168], [720.8, -192]]];
  const POLES = [[724.5, -188.5], [771, -188.5], [805, -188.5], [844, -188.5], [882, -188.5], [917, -188.5], [990, -188.5], [1028, -188.5], [1062, -188.5], [1100, -188.5], [1136, -188.5]];
  // Fronts of buildings: Keim's door, Animal Science's porch as from, to and middle, Dentistry's corner column, and Barkley's canopy with its posts.
  const KEIM = [678.5, 461.4], PORCH = [873, 907, 324.2], DENT = [954.6, 624.2], BARK = [1125, 691.8], BARKPOSTS = [[-4, -1.6], [4, -1.6], [-4, 4], [4, 4]];
  const STREET = [209, 223, 236, 250, 263, 298, 325, 340, 354, 378], SOLD = ['#668440', '#547338', '#6f8944', '#5d7b3b', '#66843e', '#57773a', '#c9b687', '#b9a878', '#b09a80', '#3f6632'];

  // This file is read before the shared helpers, so the map changes use small ones of their own.
  const bounds = (p) => [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))];
  const dice = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const within = (p, x, y) => { let q = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) q = !q; return q; };
  // The part of an outline inside a rectangle.
  const cut = (p, x0, y0, x1, y1) => { for (const [k, v, s] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) { const o = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], A = (a[k] - v) * s >= 0, B = (b[k] - v) * s >= 0; if (A) o.push(a); if (A !== B) { const t = (v - a[k]) / (b[k] - a[k]); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); p = o; } return p; };
  // Points along a line at an even gap, each with the direction across it.
  const near = (lines, x, y) => Math.min(...lines.flatMap((p) => p.slice(1).map((b, i) => { const a = p[i], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(a[0] + dx * q - x, a[1] + dy * q - y); })));
  const walk = (p, gap) => { const o = []; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / gap)); for (let k = i > 1 ? 1 : 0; k <= n; k++) o.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, -(b[1] - a[1]) / L, (b[0] - a[0]) / L]); } return o; };
  const side = (p, r) => { const q = walk(p, 9); return [...q.map((a) => [a[0] + a[2] * r, a[1] + a[3] * r]), ...q.reverse().map((a) => [a[0] - a[2] * r, a[1] - a[3] * r])]; };

  // Big outlines are laid tile by tile on the same 10 m grid as the land, which keeps the number of triangles low.
  const tiles = (p, fn) => { const b = SC.bounds(p); for (let x = Math.floor(b[0] / 10) * 10; x < b[2]; x += 10) for (let y = Math.floor(b[1] / 10) * 10; y < b[3]; y += 10) { const q = cut(p, x, y, x + 10, y + 10); if (q.length > 2) fn(q, x, y); } };

  SC.area({ map: 'east',
    change(map, t) {
      // The old field shapes ran over the woods, so every field out here is drawn again from its real outline.
      map.areas = map.areas.filter((a) => { const b = bounds(a.p); return a.k !== 'field' || b[0] < 710 || b[2] > 1714; });
      for (const f of FIELDS) t.ground('field', f.p);
      // Fair Street and the Loop have no painted centre line.
      for (const w of map.ways) if (w.k === 'road' && w.w === 9 && /^(Fair Street|East Campus Loop)/.test(w.n || '')) w.w = 8.9;
      // The trail is loose pale gravel, not a concrete drive with kerbs.
      for (const w of map.ways) if (TRAIL(w)) { w.k = 'path'; w.w = 3.8; for (let i = 1; i < w.p.length; i++) { const b = bounds([w.p[i - 1], w.p[i]]); t.noThings(b[0] - 7, b[1] - 7, b[2] + 7, b[3] + 7); } }
      t.ground('pebble', side(DRIVE, 2.5)); t.ground('pebble', YARD); t.way('path', 2.8, [[1318.7, 339.3], [1316.9, 322.1]]); t.way('path', 2.8, [[1308.1, 322.3], [1301.7, 323.3]]); t.ground('paved', [[715.5, -160], [721, -160], [721, -153], [715.5, -153]]);
      for (const b of [[713, -266, 727, -52], [1200, -235, 1300, -140], [1290, -150, 1420, -40], [1412, -52, 1712, -36], [1240, 700, 1712, 722], [1705, 200, 1718, 390]]) t.noThings(...b);

      const box = [700, -300, 1735, 760], ways = map.ways.filter((w) => { const b = bounds(w.p); return b[2] > box[0] && b[3] > box[1] && b[1] < box[3]; }).map((w) => ({ w, b: bounds(w.p) }));
      const hard = [...map.areas.filter((a) => !/field|garden|lawn|pitch/.test(a.k)).map((a) => a.p), ...map.buildings.map((b) => b.o)].map((p) => ({ p, b: bounds(p) })).filter(({ b }) => b[2] > box[0]), doors = [...map.dests, ...map.homes];
      const free = (x, y, m) => !doors.some((d) => Math.hypot(d.x - x, d.y - y) < 4 + m) && !hard.some(({ p, b }) => x > b[0] - m && x < b[2] + m && y > b[1] - m && y < b[3] + m && (within(p, x, y) || [0, 1.57, 3.14, 4.71].some((a) => within(p, x + Math.cos(a) * m, y + Math.sin(a) * m))))
        && !ways.some(({ w, b }) => { const r = w.w / 2 + m; if (x < b[0] - r || x > b[2] + r || y < b[1] - r || y > b[3] + r) return false; return w.p.some((c, i) => { if (!i) return false; const a = w.p[i - 1], dx = c[0] - a[0], dy = c[1] - a[1], q = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + dx * q - x, a[1] + dy * q - y) < r; }); });
      const rand = dice(417), put = (x, y, kind, r, h) => { if (free(x, y, r * 0.8)) t.plant(x, y, kind, r, h); };

      // Wood edges closed by two loose rows of tall shrubs, thinner where one wood runs into the next.
      WOODS.forEach((p, i) => { for (const [x, y, nx, ny] of walk([...p, p[0]], 3.6)) for (const o of i === 8 ? [0] : [0, 2.4]) {
        const s = within(p, x + nx, y + ny) ? 1 : -1, X = x + nx * s * (o + rand() * 1.4) + (rand() - 0.5) * 1.6, Y = y + ny * s * (o + rand() * 1.4) + (rand() - 0.5) * 1.6;
        if (WOODS.some((q, j) => j !== i && within(q, X, Y)) || CREEK.some((c) => Math.hypot(c[0] - X, c[1] - Y) < 5)) continue;
        const k = rand(); put(X, Y, k < 0.12 ? 'sumac' : 'shrub', 1.75 + rand() * 0.8, k < 0.12 ? 2 + rand() : 2 + rand() * 1.9);
      } });
      // Tall grass down both banks of the creek hides that the bed is not dug.
      for (const [x, y, nx, ny] of walk(CREEK, 1.9)) for (const o of [-8.6, -5.6, -3.2, 3.2, 5.6, 8.6]) if (rand() < 0.86) { const q = o + (rand() - 0.5) * 1.8, h = Math.abs(o) < 4 ? 1.5 : 1; put(x + nx * q, y + ny * q, 'prairie', 0.8 + rand() * 0.5, h * (0.7 + rand() * 0.6)); }
      // The meadow stands waist high and stays clear of its mown paths. Sedge and grass fill the arboretum channel.
      for (let x = 768; x < 831; x += 2.5) for (let y = 484; y < 527; y += 2.5) { const X = x + rand(), Y = y + rand(); if (within(MEADOW, X, Y) && near(MOWN, X, Y) > 1.9) put(X, Y, 'prairie', 1.05 + rand() * 0.4, 0.8 + rand() * 0.6); }
      for (const p of SWALE) for (const [x, y, nx, ny] of walk(p, 2.2)) { const o = (rand() - 0.5) * 3.4; if (rand() < 0.75) put(x + nx * o, y + ny * o, 'prairie', 0.7 + rand() * 0.3, 0.5 + rand() * 0.4); }
      for (const p of SWALE) for (const [x, y] of walk(p, 4)) t.noTrees(x - 3, y - 3, x + 3, y + 3);
      for (const [a, b, y] of SPAN) t.solidLine([a, y], [b, y], 0.25);
      t.noTrees(767, 409, 792, 443); for (const [x, y] of RAISED) { for (const o of [-0.8, 0.8]) { t.solid(x, y + o, 0.9); t.plant(x, y + o, rand() < 0.5 ? 'flowers' : 'shrub', 0.75, 0.95); } }
      for (const o of [-2.6, 0, 2.6]) t.solid(SHED[0], SHED[1] + o, 1.8);
      // The native garden of tall grass by the Loop.
      for (let x = 953; x < 1028; x += 1.9) for (let y = 42; y < 106; y += 1.9) if (rand() < 0.8) put(x + rand(), y + rand(), rand() < 0.1 ? 'sumac' : 'prairie', 0.9 + rand() * 0.4, 1 + rand() * 0.7);
      // 48th Street: corn, then a chain-link fence, then a row of small dense trees at the kerb.
      t.noTrees(1711, 200, 1718.4, 385); STREET.forEach((y, i) => t.tree(1716.2, y, i % 4 === 2 ? 'elm' : 'linden', 2.6 + (i % 3) * 0.35, 6.4 + ((i * 7) % 5) * 0.55));
      t.solidLine([1712.6, 206], [1712.6, 383], 0.3);
      for (const p of RAILS) for (let i = 1; i < p.length; i++) t.solidLine(p[i - 1], p[i], 0.3);
      for (const [x, y] of POLES) t.solid(x, y, 0.3);
      for (const x of [706.6, 720.4]) t.solidLine([x, -80], [x, -52], 0.35);
      // Barkley: brown shrubs and grasses in mulch on both sides of the walk to the door.
      for (const [a, b, c, d] of [[1092.5, 692.6, 1104.2, 698.4], [1132, 693, 1145, 698.6]]) { t.ground('mulch', [[a, b], [c, b], [c, d], [a, d]]); t.fillBed(a + 0.5, b + 0.5, c - 0.5, d - 0.5, 'shrub', 0.6, 0.8, 2.3); t.fillBed(a + 1.5, b + 1.5, c - 0.8, d - 0.8, 'prairie', 0.5, 0.8, 2.6); t.noTrees(a, b, c, d); t.noThings(a, b, c, d); }
      for (const s of [-1, 1]) { const x = KEIM[0] + s * 6.7; t.solidLine([x - 2.3, KEIM[1] + 0.95], [x + 2.3, KEIM[1] + 0.95], 0.4); } t.solidLine([PORCH[0], PORCH[2]], [PORCH[1], PORCH[2]], 1.4); t.solid(...DENT, 0.7); for (const [a, b] of BARKPOSTS) t.solid(BARK[0] + a, BARK[1] + b, 0.45);
      for (const b of [[665, 455.5, 692, 463], [872, 321, 909, 326], [950, 622, 957, 626], [1119, 687, 1131, 697]]) { t.noThings(...b); t.noTrees(...b); }
    },

    looks() {
      const W = SC.WALL, F = SC.FACADES, P = SC.punched, SKY = ['#9cc2dc', '#4d7f9f', '#2b5270'], L = SC.LOOKS_EAST.names;
      // Tan brick with tall narrow glass, blue-grey metal panels, and glass corners.
      // Morrison Center: long bricks in mixed pinks and tans, tall three-part windows with blinds, and pale silver panels on the top floor.
      F.eceast_brick = SC.wallSheet(3.4, 8.6, '#ae9681', W.brick('#b09681', '#c3b19d'), (R, V) => { const r = SC.rng(61); for (let i = 0; i < 90; i++) R(['rgba(134,102,82,.30)', 'rgba(214,196,174,.32)', 'rgba(160,124,100,.26)'][i % 3], r() * 3, r() * 8.5, 0.25 + r() * 0.5, 0.1); V(1.1, 1.1, 1.2, 6.6, { c: 1, r: 3, frame: '#c6cac9', glass: SKY }); R('rgba(214,222,212,.62)', 1.18, 5.75, 1.04, 1.85); R('rgba(176,196,190,.45)', 1.18, 3.35, 1.04, 0.9); R('#cfc6b6', 1.04, 0.96, 1.32, 0.14); R('rgba(60,44,34,.30)', 1.04, 7.7, 1.32, 0.07); });
      F.eceast_top = { floor: 4.4, ...SC.wallSheet(3.4, 4.4, '#a3a7ae', W.smooth('#a6aab1', 0), (R, V) => { for (const x of [0, 0.95, 2.4]) R('#8b9097', x, 0, 0.04, 4.4); R('#8b9097', 0, 0, 3.4, 0.08); R('#90959c', 0, 3.3, 3.4, 0.04); V(1.05, 1.3, 1.25, 1.75, { c: 1, r: 2, frame: '#dfe2e2', glass: SKY }); R('rgba(206,222,212,.6)', 1.12, 2.2, 1.1, 0.78); }) };
      F.eceast_metal = { map: '#838a95', bay: 6, fit: true, wall: W.smooth('#838a95', 128), draw(c) { W.rect(c, '#6c737e', 0, 0, 3, 256); W.rect(c, '#9298a2', 3, 0, 2, 256); } };
      F.eceast_glass = { map: '#47687c', bay: 3, floor: 4.3, wall: W.smooth('#47687c', 0), draw(c) { W.win(c, 0, 0, 256, 256, { c: 2, r: 2, frame: '#c9cecf', edge: 5, bar: 7, glass: SKY }); W.rect(c, '#8a949c', 0, 232, 256, 24); } };
      F.eceast_shed = { map: '#7b6450', bay: 4, fit: true, wall: W.ribbed('#7b6450', 16), draw() {} };
      const PALE = '#e9e8e4', SILVER = '#d5d8da', box = { k: 'eceast_metal', h: 17.8, trim: '#8d95a3', rf: PALE };
      L['Morrison Center'] = { k: 'eceast_brick', t: 'eceast_top', h: 13, trim: SILVER, eave: 1, rf: PALE, zones: [
        { at: [1212, 311, 1217.4, 320], k: 'eceast_glass', h: 13.05, trim: SILVER, eave: 1, rf: PALE }, { at: [1248, 318.45, 1273, 324], k: 'eceast_glass', h: 4.3, trim: SILVER, eave: 1.3, rf: '#b3a58f' }, { at: [1262, 312.95, 1273, 324], k: 'eceast_glass', h: 4.3, trim: SILVER, eave: 1.3, rf: '#b3a58f' },
        { at: [1256, 312, 1262, 319], k: 'eceast_glass', h: 13.05, trim: SILVER, eave: 1, rf: PALE }, { at: [1284.6, 306.5, 1293, 314], k: 'eceast_glass', h: 13.6, trim: SILVER, rf: PALE },
        { at: [1262, 306.5, 1284.6, 313], k: 'eceast_brick', h: 13, trim: '#b9a38d', rf: PALE }, { at: [1216.5, 290, 1292, 310.5], ...box }, { at: [1255, 258, 1267.4, 290], ...box }, { at: [1246, 248, 1280, 290], k: 'eceast_brick', h: 13, trim: SILVER, rf: PALE },
      ] };
      const sheet = SC.wallSheet, DARK = ['#46606c', '#203440', '#0f1a22'], more = (n, o) => { L[n] = { ...L[n], ...o }; };
      // Plant Science: tall plain buff brick, a joint every few metres and a few vents.
      F.eceast_plain = sheet(12, 16, '#b99e7a', W.brick('#bda282', '#d2c0a3'), (R) => { R('rgba(70,52,34,.25)', 0, 0, 0.06, 16); R('rgba(70,52,34,.12)', 0, 5.3, 12, 0.07); R('rgba(70,52,34,.12)', 0, 10.6, 12, 0.07); R('#7d7466', 4.6, 0.6, 1.1, 0.6); });
      more('Plant Science Hall', { k: 'eceast_plain' });
      // Keim: windows from pier to pier over grey-green panels, a half basement below and a plain brick band on top.
      F.eceast_keim = sheet(12.6, 11, '#b39272', W.brick('#b7967a', '#cdb79b'), (R, V) => { for (let i = 0; i < 3; i++) { const x = 0.45 + i * 4.2, o = { c: 3, r: 2, frame: '#8d958f', glass: DARK }; R('#73837a', x, 0.9, 3.3, 8.5); V(x, 6.7, 3.3, 2.5, o); V(x, 2.6, 3.3, 2.5, o); V(x, 0.15, 3.3, 0.85, { c: 3, r: 1, frame: '#8d958f', glass: DARK }); R('#cbbb9e', x - 0.05, 1.05, 3.4, 0.14); R('#cbbb9e', x - 0.05, 9.25, 3.4, 0.12); } });
      F.eceast_lobby = sheet(3.4, 3.9, '#3d4a4e', W.smooth('#5b534c', 0), (R, V) => V(0.1, 0.1, 3.2, 3.6, { c: 2, r: 2, frame: '#55504a', glass: DARK }));
      more('Keim Hall', { k: 'eceast_keim', zones: [{ at: [673, 456.4, 684, 462], k: 'eceast_lobby', h: 3.9, rf: '#cfcac0' }] });
      // Barkley: tan brick, one long dark ribbon window upstairs and a few narrow ones below. The east end is a single floor.
      const TANBARK = '#bda184', bark = (h) => sheet(12, h, TANBARK, W.brick('#bfa388', '#d6c4aa'), (R, V) => { V(1.4, h * 0.58, 9.2, h * 0.22, { c: 6, r: 1, frame: '#3a3733', glass: DARK }); R('#d3c4aa', 1.3, h * 0.58 - 0.14, 9.4, 0.14); for (const x of [1.6, 3.4, 7.6, 9.4]) { V(x, 0.9, 0.95, 1.9, { c: 1, r: 1, frame: '#3a3733', glass: DARK }); R('#d3c4aa', x - 0.08, 0.76, 1.11, 0.14); } });
      F.eceast_bark = bark(10.4); F.eceast_barkw = bark(7.6); F.eceast_barkl = sheet(8, 4.8, TANBARK, W.brick('#bfa388', '#d6c4aa'), (R, V) => { for (const x of [1.2, 5.2]) { V(x, 1, 1.5, 1.9, { c: 2, r: 1, frame: '#3a3733', glass: DARK }); R('#d3c4aa', x - 0.08, 0.86, 1.66, 0.14); } });
      const coping = { trim: '#d9cdb6', rf: '#b9ad9a', tint: 1 }; more('Barkley Memorial Center', { k: 'eceast_barkw', h: 7.6, ...coping, zones: [{ at: [1119.8, 620, 1143.6, 692], k: 'eceast_bark', h: 10.4, ...coping }, { at: [1143.6, 625, 1169, 692], k: 'eceast_barkl', h: 4.8, ...coping }], add: [] });
      // Law: long plain walls of brown brick with a band of dark windows, and two low curved bays under a charcoal roof on the west side.
      const law = W.brick('#a58c70', '#bfab90'), LAW = '#a1886d'; F.eceast_law = sheet(11, 8.4, LAW, law, (R, V) => { V(2, 5, 7, 1.7, { c: 5, r: 1, frame: '#2b2824', glass: DARK }); R('#8a745b', 1.9, 4.86, 7.2, 0.14); for (const x of [2, 7.6]) V(x, 1, 1.4, 2.1, { c: 1, r: 1, frame: '#2b2824', glass: DARK }); R('rgba(60,44,30,.2)', 0, 4.1, 11, 0.07); });
      F.eceast_lawbay = sheet(3.4, 4.8, LAW, law, (R, V) => { V(0.5, 1.7, 2.4, 1.7, { c: 2, r: 1, frame: '#2b2824', glass: DARK }); R('#8a745b', 0.4, 1.56, 2.6, 0.14); });
      const bay = { k: 'eceast_lawbay', h: 4.8, trim: '#6d5d4c', rf: '#3f4248' }; more('McCollum Hall', { k: 'eceast_law', trim: '#8a765e', zones: [{ at: [1108, 408, 1125.6, 436], ...bay }, { at: [1108, 436, 1124.6, 463], ...bay }, ...L['McCollum Hall'].zones.map((z) => (z.k === 'lawtan' ? { ...z, k: 'eceast_law', rc: '#3f4248' } : z))] });
      // Dentistry: buff brick in upright flutes between dark strips, under a deep bronze metal band. The entrance corner is all glass.
      F.eceast_dent = sheet(8.4, 8.2, '#b39c7e', W.brick('#b79f82', '#cebb9f'), (R, V) => { for (const x of [0, 4.2]) { V(x, 0.3, 0.62, 7, { c: 1, r: 3, frame: '#2a2622', glass: DARK }); for (let i = 0; i < 7; i++) { R('rgba(52,38,26,.30)', x + 0.7 + i * 0.5, 0, 0.09, 8.2); R('rgba(255,240,214,.16)', x + 0.79 + i * 0.5, 0, 0.14, 8.2); } } });
      F.eceast_dentglass = sheet(6, 8.2, '#20282b', W.smooth('#241f1b', 0), (R, V) => V(0, 0, 6, 7.4, { c: 5, r: 4, frame: '#241f1b', glass: DARK }));
      more('College of Dentistry', { k: 'eceast_dent', h: 8.2, trim: '#4a3f34', eave: 0.9, zones: [{ at: [927.6, 612, 957, 624], k: 'eceast_dentglass', h: 8.2, trim: '#4a3f34', eave: 0.9, rf: PALE }] });
      // The small turf sheds: brown board walls under a green roof.
      for (const l of SC.LOOKS_AT.east) if ((l[0] === 760 && l[1] === -172) || (l[0] === 772 && l[1] === -173)) l[2] = { k: 'eceast_shed', h: 3, roof: 'gable', rc: '#4a7a56' };
    },

    build(k) { const { box, rod, at } = k; if (box) fronts(k, box, rod, at); ground(k); crops(k); morrison(k); glasshouses(k); if (box) { fences(k, box, rod, at); arboretum(k, box, at); } },
  });

  // Things that stand against the big buildings: Keim's entrance, Animal Science's porch, Dentistry's metal band and corner, Barkley's arched canopy.
  function fronts(k, box, rod, at) {
    const h = k.land.height, G = k.G, find = (n) => k.map.buildings.find((b) => b.n === n), up = (n, x, y) => SC.standsAt(k, find(n)) - h(x, y);
    // Keim: a rose granite front with its old name, a wide thin canopy, and two walls of pale stone blocks.
    { const [x, y] = KEIM, l = up('Keim Hall', x, y - 4.2), ROSE = '#78625f';
      k.add([[box(3, 8.6, 1.2), ROSE, at(-3.4, 8, 0)], [box(3, 8.6, 1.2), ROSE, at(3.4, 8, 0)], [box(3.9, 2.3, 1.2), '#7f6966', at(0, 11.15, 0)], [box(3.9, 2.9, 1), '#6d5856', at(0, 5.4, 0)], [box(3.8, 3.1, 0.5), '#2b4350', at(0, 8.4, 0.1)], ...[-0.65, 0.65].map((a) => [box(0.09, 3.1, 0.6), '#9aa29c', at(a, 8.4, 0.12)]), [box(3.8, 0.09, 0.6), '#9aa29c', at(0, 8.1, 0.12)], [box(15, 0.42, 7), '#6b5d50', at(0, 4.5, 2.8)], [box(14.4, 0.06, 6.4), '#ebe7dc', at(0, 4.27, 2.8)], ...[-6.6, 6.6].map((a) => [rod(0.09, 0.09, 4.4, 8), '#4d443c', at(a, 2.1, 4.4)])], x, y - 4.2, 0, l);
      k.panel((c, w, t) => { c.clearRect(0, 0, w, t); c.fillStyle = '#4a3a38'; c.font = '700 46px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('A G R O N O M Y', w / 2, t / 2 + 2, w - 20); }, 512, 64, 6, 0.75, x, y - 3.58, 11.3 + l, Math.PI / 2, { clear: true });
      const r = SC.rng(1909); for (const s of [-1, 1]) { const parts = [[box(5, 3.2, 0.5), '#a08e86', at(0, 1.5, 0)], [box(5.2, 0.12, 0.7), '#b3a29a', at(0, 3.14, 0)]]; for (let i = 0; i < 7; i++) for (let j = 0, q = -2.5; q < 2.4; j++) { const w = Math.min(2.5 - q, 0.5 + r() * 0.5); parts.push([box(w - 0.03, 0.4, 0.06), ['#a99790', '#988680', '#b0a098', '#a08d84'][(r() * 4) | 0], at(q + w / 2, 0.3 + i * 0.43, 0.25)]); q += w; } k.add(parts, x + s * 6.7, y + 0.95); }
      k.panel((c, w, t) => { c.clearRect(0, 0, w, t); c.fillStyle = '#39342f'; c.font = '700 52px Overpass, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('K E I M   H A L L', w / 2, t / 2 + 2, w - 10); }, 512, 64, 3.6, 0.45, x - 6.7, y + 1.27, 2.55, Math.PI / 2, { clear: true }); }
    // Animal Science: a long porch with cream columns on a concrete terrace.
    { const [a, b, y] = PORCH, L = b - a, x = (a + b) / 2, l = up('Animal Science Complex', x, y), n = Math.round(L / 4.4), CREAM = '#d8cdb6', deep = 1.35, roof = new G.BufferGeometry(), e = 1.9, t = 5.1, m = L / 2 + 0.5;
      roof.setAttribute('position', new G.Float32BufferAttribute([-m, 4, e, m, 4, e, m, t, -e, -m, 4, e, m, t, -e, -m, t, -e, m, 4, e, m, 4, -e, m, t, -e, -m, 4, -e, -m, 4, e, -m, t, -e], 3)); roof.computeVertexNormals();
      k.add([[box(L, 3, deep * 2), '#b9ad98', at(0, -1.45, 0)], [roof, '#4a4f55'], [box(L + 0.8, 0.5, 0.3), CREAM, at(0, 3.72, deep)], [box(L + 0.8, 0.08, deep * 2 + 0.6), '#cfc5b0', at(0, 3.95, 0)], ...Array.from({ length: n + 1 }, (_, i) => [rod(0.2, 0.23, 3.6, 10), CREAM, at(-L / 2 + 0.3 + (i * (L - 0.6)) / n, 1.8, deep - 0.05)]), ...[0.55, 1.05].map((q) => [box(L - 0.5, 0.05, 0.05), '#5a564e', at(0, q, deep - 0.05)])], x, y, 0, l); }
    // Dentistry: the bronze band, ribbed like standing seams, all the way round the roof, and the brick column and canopy at the glass corner.
    SC.alongWalls(k, 'College of Dentistry', (L) => { const n = Math.max(1, Math.round(L / 0.9)), o = [[box(L + 1.6, 1.3, 0.9), '#39322b', at(0, 7.95, -0.5)]]; for (let i = 0; i <= n; i++) o.push([box(0.06, 1.3, 0.06), '#51483f', at((i / n - 0.5) * L, 7.95, -0.97)]); return o; });
    { const [x, y] = DENT, l = up('College of Dentistry', x, y); k.add([[box(0.9, 8, 0.9), '#b59d80', at(0, 3.4, 0)], [box(5, 1.1, 2.4), '#39322b', at(-4.4, 3.5, -0.4)], [box(8.6, 1.3, 3), '#39322b', at(-3.4, 7.95, -1)]], x, y, 0, l); }
    // Barkley: a bowed metal roof on tan columns over the drop-off side.
    { const [x, y] = BARK, l = up('Barkley Memorial Center', x, y), bow = new G.CylinderGeometry(11, 11, 8.4, 14, 1, true, -0.62, 1.24); k.add([[bow, '#5d5a55', at(0, -6.2, 0, Math.PI / 2, Math.PI, 0)], ...[-4, 4].flatMap((z) => Array.from({ length: 9 }, (_, i) => { const q = -0.6 + i * 0.15; return [box(1.7, 0.3, 0.2), '#4b4844', at(Math.sin(q) * 11, Math.cos(q) * 11 - 6.3, z, 0, 0, -q)]; })), ...BARKPOSTS.map(([a, b]) => [rod(0.3, 0.3, 3.4, 12), '#cfc3ae', at(a, 1.5, b)]), ...[-1, 1].map((s) => [box(0.4, 0.4, 8.2), '#4b4844', at(s * 4, 3.1, 0)])], x, y, 0, l); }
  }

  function ground(k) {
    const { G, land } = k, hex = (c, v = 1) => { const q = SC.tint(c); return [q.r * v, q.g * v, q.b * v]; }, r = SC.rng(77);
    const dots = (n, w, h, lo) => SC.canvasTexture(256, 256, (c, X, Y) => { c.fillStyle = '#ebebeb'; c.fillRect(0, 0, X, Y); const q = SC.rng(n); for (let i = 0; i < n; i++) { const v = lo + q() * (255 - lo); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(q() * X, q() * Y, w, h); } });
    // Four planted rows to a tile, darker between them.
    const drill = (ew) => SC.canvasTexture(256, 256, (c, X, Y) => { c.fillStyle = '#c4c4c4'; c.fillRect(0, 0, X, Y); const q = SC.rng(31); for (let i = 0; i < 4; i++) for (let j = 0; j < 260; j++) { const v = 215 + q() * 40, a = i * 64 + 14 + (q() + q()) * 18, b = q() * 256; c.fillStyle = `rgb(${v},${v},${v})`; if (ew) c.fillRect(b, a, 9, 4); else c.fillRect(a, b, 4, 9); } });
    // Soil and stubble lie under snow like the lawns do, with a little of the ground showing through. Walked gravel keeps the lighter dusting.
    const white = (m) => { const own = m.onBeforeCompile; m.onBeforeCompile = (s) => { own(s); s.fragmentShader = s.fragmentShader.replace('snowed * (1. + 1.6 * a.r * (1. - k.a))', 'min(1., snowed * (3.1 + 1.2 * a.r))'); }; m.customProgramCacheKey = () => 'ground soil'; return m; };
    const lay = (order, map, fill) => { const s = new SC.Soup(); fill(s); const g = SC.groundMaterial(map, '#ffffff', true), m = SC.drape(s, land).mesh(order < -25 ? white(g) : g); m.renderOrder = order; m.receiveShadow = true; m.frustumCulled = false; m.name = 'eceast'; k.scene.add(m); };
    const soil = dots(2600, 4, 3, 212);

    lay(-28.3, soil, (s) => { WOODS.forEach((p, i) => { if (i < 8) tiles(p, (q, x, y) => { if (!SC.inBoxes([GLADE], x + 5, y + 5)) s.flat([q], 0, 5, hex('#66603f')); }); }); for (const [a, b, c, d] of LANES) s.flat([[[a, b], [c, b], [c, d], [a, d]]], 0, 5, hex('#a5917a')); s.ribbon(DRIVE, 9, 5, hex('#928464'));
      tiles(MEADOW, (q) => s.flat([q], 0, 5, hex('#837d4e'))); s.flat([[[775, 412.5], [791.5, 412.5], [791.5, 432.5], [775, 432.5]]], 0, 5, hex('#c0a878')); });
    lay(-28.25, soil, (s) => { DIRT.forEach((p, i) => { const c = [p.reduce((q, a) => q + a[0], 0) / p.length, p.reduce((q, a) => q + a[1], 0) / p.length], big = p.map(([x, y]) => [x + Math.sign(x - c[0]) * 1.2, y + Math.sign(y - c[1]) * 0.9]); tiles(big, (q) => s.flat([q], 0, 5, hex('#8d8a5c'))); tiles(p, (q) => s.flat([q], 0, 3.1, hex(i ? '#a89a80' : '#9a876b', 0.94 + r() * 0.12))); }); });
    // Wheel ruts, damp patches and strewn straw on the barn yard.
    lay(-28.2, soil, (s) => {
      const blot = (x, y, a, b, c) => { const p = []; for (let i = 0; i < 11; i++) { const t = i * 0.5712, q = 0.7 + r() * 0.45; p.push([x + Math.cos(t) * a * q, y + Math.sin(t) * b * q]); } s.flat([p], 0, 2.2, hex(c, 0.94 + r() * 0.1)); };
      for (const y of [214.5, 216.3]) s.ribbon([[989, y - 6], [972, y - 4], [958, y + 4], [943, y + 9], [941.5, 258], [941.6, 300]].map(([a, b]) => [a + (y - 214.5) * 0.9, b]), 0.5, 2.4, hex('#7d6b53'));
      for (const x of [961, 962.8]) s.ribbon([[x, 214], [x + 0.6, 240], [x - 0.5, 262], [x + 2, 300]], 0.5, 2.4, hex('#7f6d55'));
      for (const [x, y] of [[911, 230], [925, 229], [911, 243], [924, 244], [938, 232], [959, 279], [943.5, 284]]) blot(x, y, 2 + r() * 2.4, 1.4 + r() * 1.6, '#75634c');
      for (const [x, y] of [[909, 247], [926, 240], [907, 257], [920, 257], [964, 264], [966, 250], [964, 288], [914, 226]]) blot(x, y, 1.6 + r() * 2, 1 + r() * 1.3, '#bda66e');
    });
    lay(-28.15, soil, (s) => { for (const p of MOWN) s.ribbon(p, 2.6, 5, hex('#7f9150')); });
    // Fields are painted pass by pass, or plot by plot with bare alleys between.
    for (const ew of [0, 1]) lay(-28.2, drill(ew), (s) => { for (const f of FIELDS) if (!!f.ew === !!ew) {
      if (!f.plot) { const tone = Array.from({ length: 200 }, () => 0.93 + r() * 0.14); tiles(f.p, (q, x, y) => s.flat([q], 0, 3.04, hex(f.col[0], (f.k === 'corn' ? 0.8 : 1) * tone[Math.abs((ew ? y : x) / 10) % 200]))); continue; }
      const b = SC.bounds(f.p), [w, h] = f.plot, gap = f.plot && f.k !== 'beds' ? 0.55 : 0; let n = 0; if (gap) s.flat([f.p], 0, 3.04, hex('#a5917a'));
      for (let x = b[0]; x < b[2]; x += w) for (let y = b[1]; y < b[3]; y += h) { const p = cut(f.p, x + gap, y + gap, x + w - gap, y + h - gap); n++; if (p.length > 2) s.flat([p], 0, 3.04, hex(f.col[f.k === 'beds' ? n % f.col.length : (r() * f.col.length) | 0], (f.k === 'corn' ? 0.8 : 1) * (0.93 + r() * 0.14))); }
    } });
    // Research turf beside 38th Street: mown plots of different grasses, some seeded and still bare or under straw.
    lay(-28.1, soil, (s) => {
      for (let x = 727; x < 980;) { const w = 15 + r() * 5; for (let y = -264; y < -94;) { const h = 18 + r() * 17, x1 = Math.min(x + w, 981), y1 = Math.min(y + h, -92), top = y < -190 ? Math.min(y1, -191.5) : y1, hit = y > -190 && y < -178; y += h + 1.5;
        if (hit) { y = -177.5; continue; } if ((x1 > 962 && y1 < -186) || (x < 781 && x1 > 749 && top > -181 && y1 - h < -164 && y1 > -181) || x1 - x < 6 || top - (y1 - h) < 6) continue;
        const kind = (r() * SOLD.length) | 0, q = [[x, y1 - h], [x1, y1 - h], [x1, top], [x, top]]; s.flat([q], 0, 4, hex(SOLD[kind], 0.92 + r() * 0.14));
        if (kind === 9) for (const [dx, dy] of [[1, 0], [0, 1]]) for (let v = 5; v < (dx ? x1 - x : top - y1 + h) - 1; v += 5) s.flat([dx ? [[x + v, q[0][1]], [x + v + 0.35, q[0][1]], [x + v + 0.35, top], [x + v, top]] : [[x, q[0][1] + v], [x1, q[0][1] + v], [x1, q[0][1] + v + 0.35], [x, q[0][1] + v + 0.35]]], 0, 4, hex('#b9ab7e'));
      } x += w + 1.5; }
    });
    // The creek, drawn as a cut: dry grass at the lip, shade down the south bank, brown water. The land itself stays level.
    const stream = walk(CREEK, 12), band = (s, a, b, col, sway, line = stream) => { const e = (i, o, t) => { const q = line[i]; const d = o + Math.sin(i * 2.7 + t) * sway + Math.sin(i * 0.6 + t * 2) * sway; return [q[0] + q[2] * d, q[1] + q[3] * d]; }; for (let i = 1; i < line.length; i++) s.flat([[e(i - 1, a, 0), e(i, a, 0), e(i, b, 4), e(i - 1, b, 4)]], 0, 4, hex(col)); };
    lay(-26.5, dots(2200, 2, 6, 165), (s) => { band(s, -11, 11, '#7f7d4c', 0.7); band(s, -7.5, 8, '#6b6a48', 0.5); band(s, -3.4, 6, '#4b4932', 0.4); });
    // The channel in the arboretum: grass going brown, two stone lined edges, a shaded bed and a thread of water.
    lay(-26.45, dots(2200, 5, 4, 190), (s) => { for (const p of SWALE) { const l = walk(p, 4); band(s, -5.6, 5.6, '#7d8450', 0.3, l); band(s, -4, -2.3, '#bdb5a4', 0.12, l); band(s, 2.3, 4, '#c6bfae', 0.12, l); band(s, -2.3, 2.3, '#5f5c3e', 0.12, l); band(s, -0.5, 0.6, '#454a3c', 0.2, l); } });
    lay(-26.4, dots(900, 26, 5, 225), (s) => { band(s, -2, 2, '#515c4c', 0.25); s.ribbon([[1679, 163], [1691, 163]], 12, 4, hex('#515c4c')); });
    // Pale gravel on the trail and the plot drive, with a worn verge.
    const trail = k.map.ways.filter(TRAIL); lay(-25.5, soil, (s) => { for (const w of trail) s.ribbon(w.p, 5.2, 5, hex('#8d875c')); });
    lay(-24.55, dots(5200, 2, 2, 190), (s) => { for (const w of trail) s.ribbon(w.p, 3.8, 2.2, hex('#dcdad2')); s.ribbon(DRIVE, 5, 2.2, hex('#d7cdbf')); s.flat([YARD], 0, 2.2, hex('#cfcabd')); });
  }

  // Standing crops: rows of cut-out plants. Each block of a field shows every row up close and a third of them from far off.
  function crops(k) {
    const { G, land, world } = k, S = SC.SURF, rand = SC.rng(90210);
    const corn = SC.canvasTexture(1024, 512, (c, w, h) => {
      const r = SC.rng(5), pick = (a) => a[(r() * a.length) | 0]; c.clearRect(0, 0, w, h); c.lineCap = 'round';
      for (let x = 0; x < w; x += 6) { const t = 210 + r() * 70; c.fillStyle = pick(['#5d5138', '#665940', '#54492f', '#6d6040']); c.fillRect(x, t, 7, h - t); }
      for (let i = 0; i < 34; i++) {
        const x = (i + 0.2 + r() * 0.6) * (w / 34), top = 26 + r() * 60, lean = (r() - 0.5) * 24;
        for (const o of [-w, 0, w]) {
          if (x + o < -130 || x + o > w + 130) continue; const q = SC.rng(100 + i), X = x + o; c.strokeStyle = '#a58a5c'; c.lineWidth = 6; c.beginPath(); c.moveTo(X, h); c.quadraticCurveTo(X, h * 0.5, X + lean, top); c.stroke();
          c.strokeStyle = '#8f7a55'; c.lineWidth = 3; for (let j = -2; j < 3; j++) { c.beginPath(); c.moveTo(X + lean, top + 14); c.lineTo(X + lean + j * 7, top - 20 + Math.abs(j) * 5); c.stroke(); }
          for (let j = 0; j < 10; j++) { const v = 0.08 + j * 0.085, y = top + (h - top) * v, dx = (j % 2 ? 1 : -1) * (38 + q() * 52), up = 26 + q() * 26; c.fillStyle = v > 0.6 ? ['#7f8450', '#8c8752', '#99885a'][(q() * 3) | 0] : ['#b99d6c', '#a88d5e', '#c7ad7c', '#9c8656'][(q() * 4) | 0]; c.beginPath(); c.moveTo(X, y); c.quadraticCurveTo(X + dx * 0.5, y - up, X + dx, y + 18 + q() * 34); c.quadraticCurveTo(X + dx * 0.5, y - up + 17, X, y + 15); c.fill(); }
        }
      }
    });
    const bean = SC.canvasTexture(512, 128, (c, w, h) => { const r = SC.rng(6); c.clearRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const x = r() * w, d = Math.pow(r(), 0.8), y = h - d * (h - 14) * (0.93 + 0.07 * Math.sin(x * 0.0736)), v = 120 + (1 - y / h) * 115 + r() * 20; c.fillStyle = `rgb(${v},${v},${v})`; for (const o of [-w, 0, w]) { c.beginPath(); c.ellipse(x + o, y, 7 + r() * 4, 5 + r() * 3, r() * 3, 0, 6.3); c.fill(); } } });
    // Both faces of a plant take the same light, and plants right at the lens melt away, as the trees do.
    const mat = (map) => { const m = new G.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.4, side: G.DoubleSide }); m.onBeforeCompile = (s) => { s.uniforms.snowed = SC.snowed; s.fragmentShader = 'uniform float snowed;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .82, .87), min(.88, snowed * 4.) * smoothstep(.1, .8, vUv.y));').replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif (1. / gl_FragCoord.w < 2.4 && fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) > (1. / gl_FragCoord.w - .8) / 1.6) discard;').replace(/\( ?gl_FrontFacing ?\) \? (\w+) : \w+/g, '$1'); }; return m; };
    const mats = { corn: mat(corn), soy: mat(bean) }, SIZE = 48, ok = (x, y) => { const q = world.surface(x, y); return q === S.GRASS || q === S.TURF; };
    for (const f of FIELDS) {
      if (!mats[f.k]) continue; const b = SC.bounds(f.p), tall = f.k === 'corn', H = tall ? 2.35 : 0.72, gap = tall ? 1.52 : 1.9, long = tall ? 4.7 : 3;
      for (let X = b[0]; X < b[2]; X += SIZE) for (let Y = b[1]; Y < b[3]; Y += SIZE) {
        const p = cut(f.p, X, Y, X + SIZE, Y + SIZE); if (p.length < 3) continue; const q = SC.bounds(p), cx = (q[0] + q[2]) / 2, cy = (q[1] + q[3]) / 2, base = land.height(cx, cy), near = { p: [], u: [], c: [] }, far = { p: [], u: [], c: [] };
        const card = (o, a, c, col) => { const [ha, hc] = [land.height(...a) - base - 0.06, land.height(...c) - base - 0.06], L = Math.hypot(c[0] - a[0], c[1] - a[1]), u = rand() * 4, top = H * (0.94 + rand() * 0.12), v = [[a[0] - cx, ha, a[1] - cy, u, 0], [c[0] - cx, hc, c[1] - cy, u + L / long, 0], [c[0] - cx, hc + top, c[1] - cy, u + L / long, 1], [a[0] - cx, ha + top, a[1] - cy, u, 1]]; for (const i of [0, 1, 2, 0, 2, 3]) { o.p.push(v[i][0], v[i][1], v[i][2]); o.u.push(v[i][3], v[i][4]); o.c.push(...col); } };
        // Straight rows across the block, plus a few cross rows, so a field also looks full from its row ends.
        const run = (ew, step, piece, rank) => { const [lo, hi] = ew ? [q[1], q[3]] : [q[0], q[2]]; let n = 0; for (let v = lo + 0.3; v < hi; v += step, n++) {
          const xs = []; p.forEach((a, i) => { const c = p[(i + 1) % p.length], [e, g] = ew ? [a, c] : [[a[1], a[0]], [c[1], c[0]]]; if (e[1] > v !== g[1] > v) xs.push(((g[0] - e[0]) * (v - e[1])) / (g[1] - e[1]) + e[0]); }); xs.sort((e, g) => e - g); if (xs.length < 2) continue;
          const m = Math.max(1, Math.round((xs[1] - xs[0]) / piece)), d = (xs[1] - xs[0]) / m, pt = (w, j = 0) => (ew ? [w, v + j] : [v + j, w]);
          for (let i = 0; i < m; i++) { const a = xs[0] + i * d, j = (rand() - 0.5) * 0.3; if (f.plot && Math.hypot(d) < 1) continue; if (![0, 0.5, 1].every((e) => ok(...pt(a + d * e)) && ok(...pt(a + d * e, 1)) && ok(...pt(a + d * e, -1)))) continue;
            const tone = SC.tint(tall ? '#ffffff' : f.col[f.col.length > 1 ? (Math.abs(Math.floor(pt(a)[0] / 6) * 7 + Math.floor(pt(a)[1] / 6) * 13) % f.col.length) : 0]), g = (tall ? 0.86 : 1.15) + rand() * 0.22, col = [tone.r * g, tone.g * g, tone.b * g]; card(near, pt(a, j), pt(a + d, j), col); if (rank && n % 3 === 0) card(far, pt(a, j), pt(a + d, j), col); }
        } };
        run(!!f.ew, gap, 8, 1); if (tall) run(!f.ew, 7.7, 8, 1);
        const mesh = (o) => { const g = new G.BufferGeometry(), n = o.p.length; g.setAttribute('position', new G.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new G.Float32BufferAttribute(Array.from({ length: n }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new G.Float32BufferAttribute(o.u, 2)); g.setAttribute('color', new G.Float32BufferAttribute(o.c, 3)); const m = new G.Mesh(g, mats[f.k]); m.receiveShadow = true; m.name = 'eceast_' + f.k; return m; };
        if (!near.p.length) continue; const l = new G.LOD(); l.position.set(cx, base, cy); l.addLevel(mesh(near), 0); if (tall) l.addLevel(mesh(far), 150); l.addLevel(new G.Object3D(), tall ? 700 : 170); k.scene.add(l);
      }
    }
  }

  // The glass wings: a gable roof of barred panes on each, ridge vents standing open, gutters, and fans and a door in the south end.
  function glasshouses(k) {
    const { G, land, box, rod, at } = k, r = SC.rng(1312), s = new SC.Soup(), WHITE = '#dfe2de', H = 3.15, white = [1, 1, 1];
    const panes = SC.canvasTexture(256, 256, (c, w, h) => {
      const q = SC.rng(11); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { c.fillStyle = SC.WALL.shade('#64808f', 0.84 + q() * 0.3); c.fillRect(i * 64, j * 128, 64, 128); }
      // Shade paint brushed on in summer and washing off by now.
      for (let i = 0; i < 150; i++) { c.fillStyle = `rgba(222,228,224,${0.04 + q() * 0.12})`; c.fillRect(q() * w, q() * h, 4 + q() * 16, 20 + q() * 80); }
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(48,66,48,${0.04 + q() * 0.1})`; c.fillRect(q() * w, q() * h, 20 + q() * 40, 10 + q() * 30); }
      for (let i = 0; i < 4; i++) { c.fillStyle = '#e4e7e3'; c.fillRect(i * 64, 0, 6, h); c.fillStyle = '#87918e'; c.fillRect(i * 64 + 6, 0, 2.5, h); } c.fillStyle = '#c3cac6'; c.fillRect(0, 0, w, 4); c.fillRect(0, 128, w, 4);
    });
    for (const b of k.map.buildings) {
      if (!/Greenhouse/.test(b.n) || SC.LOOKS_EAST.other(b, SC.bounds(b.o), 0).k === 'tank') continue; const q = SC.bounds(b.o), hs = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [land.height(...a), land.height((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; }), base = Math.min(...hs) * 0.6 + (hs.reduce((u, v) => u + v) / hs.length) * 0.4;
      const long = /Teaching/.test(b.n), ends = long ? [[q[0], q[2], q[3]]] : b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return Math.min(a[1], c[1]) > 40 && Math.abs(a[1] - c[1]) < 0.7 && Math.abs(a[0] - c[0]) > 5 ? [[Math.min(a[0], c[0]), Math.max(a[0], c[0]), (a[1] + c[1]) / 2]] : []; }), y0 = long ? q[1] : q[1] > 80 ? 99 : 20.4;
      for (const [u, v, y1] of ends) { const n = Math.max(1, Math.round((v - u) / 13)), w = (v - u) / n; for (let i = 0; i < n; i++) {
        const a = u + i * w, m = a + w / 2, up = w * 0.22, L = y1 - y0, top = base + H + up, e = base + H - 0.02, run = Math.hypot(w / 2, up), tone = 0.9 + r() * 0.16, col = white.map((t) => t * tone), U = L / 3.2, V = run / 2.6, N = [up / run, (w / 2) / run], o = 0.12;
        for (const d of [-1, 1]) { const x = m + d * (w / 2 + 0.03); s.quad([x, e, y0], [x, e, y1 + o], [m, top, y1 + o], [m, top, y0], [d * N[0], N[1], 0], [[0, 0], [U, 0], [U, V], [0, V]], col); }
        for (const [y, d] of [[y1 + 0.02, 1], [y0 + 0.04, -1]]) s.tri([a, e, y], [a + w, e, y], [m, top, y], [0, 0, d], [0, 0], [w / 3.2, 0], [w / 6.4, up / 2.6], col);
        const lift = (x, y) => base - land.height(x, y), my = (y0 + y1) / 2, p = [[box(0.22, 0.12, L + 0.3), WHITE, at(0, H + up + 0.03, 0)], [box(0.26, 0.18, L + 0.4), '#c6cac5', at(-w / 2, H - 0.02, 0)], ...(i === n - 1 ? [[box(0.26, 0.18, L + 0.4), '#c6cac5', at(w / 2, H - 0.02, 0)]] : [])];
        // Ridge vents along the lee side, some propped wider than others.
        for (let j = 0, t = Math.max(2, Math.round(L / 4)), g = r() < 0.75; j < t; j++) if (g || r() < 0.3) p.push([box(1, 0.05, L / t - 0.25), '#c9d2d0', at(0.52, H + up + 0.1 + (g ? 0.1 : 0), (j + 0.5) * (L / t) - L / 2, 0, 0, -0.12 + r() * 0.05)]);
        k.add(p, m, my, 0, lift(m, my));
        // South end, seen from the lawn: raking bars, louvred fans in white housings, a door on every other bay.
        const g = [[box(run, 0.1, 0.1), WHITE, at(-w / 4, H + up / 2, 0.05, 0, 0, Math.atan2(up, w / 2))], [box(run, 0.1, 0.1), WHITE, at(w / 4, H + up / 2, 0.05, 0, 0, -Math.atan2(up, w / 2))], [box(w, 0.1, 0.1), WHITE, at(0, H, 0.05)], [box(0.1, up, 0.08), WHITE, at(0, H + up / 2, 0.04)], [rod(0.05, 0.05, H, 5), '#b9beb9', at(-w / 2 + 0.1, H / 2, 0.12)]];
        if (!(long && w > 14)) for (const x of [-w * 0.27, w * 0.27]) { g.push([box(1.32, 1.32, 0.34), WHITE, at(x, 1.85, 0.18)], [box(1.1, 1.1, 0.02), '#2c3130', at(x, 1.85, 0.36)]); for (let j = 0; j < 5; j++) g.push([box(1.1, 0.13, 0.03), '#a6ada9', at(x, 1.42 + j * 0.215, 0.38, 0.7)]); }
        if (i % 2 === 0) g.push([box(1.1, 2.15, 0.08), WHITE, at(0, 1.07, 0.05)], [box(0.86, 1.1, 0.04), '#6d8288', at(0, 1.45, 0.1)], [box(0.06, 0.1, 0.1), '#33383a', at(0.42, 1, 0.13)], [box(1.4, 0.12, 0.9), '#b9b3a6', at(0, 0.02, 0.5)]);
        else g.push([box(2.6, 1.3, 0.1), '#8d7452', at(0, 1.4, 0.06)], [box(2.75, 0.12, 0.2), '#cfd3ce', at(0, 2.1, 0.1)], [box(2.75, 0.16, 0.3), '#cfd3ce', at(0, 0.7, 0.14)]);
        k.add(g, m, y1, 0, lift(m, y1));
      } }
    }
    const mesh = s.mesh(SC.wallLight(new G.MeshLambertMaterial({ map: panes, vertexColors: true, side: G.DoubleSide }))); mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'eastglass'; k.scene.add(mesh);
  }

  // Vents and chillers on the roof of Morrison Center.
  function morrison(k) {
    const { box, rod, at } = k, steel = '#aeb6bd';
    const top = (parts, x, y, h) => k.add(parts, x, y, 0, h);
    for (const [x, y] of [[1262, 268], [1262, 271.5], [1262, 275]]) top([[rod(0.55, 0.55, 3.4, 8), steel, at(0, 1.7, 0)], [rod(0.7, 0.7, 0.2, 8), '#8d959c', at(0, 3.4, 0)]], x, y, 17.8);
    top([[box(4, 2, 3), steel, at(0, 1, 0)], [box(3, 0.4, 2), '#8d959c', at(0, 2.2, 0)]], 1230, 300, 17.8); top([[box(3, 1.6, 2.4), steel, at(0, 0.8, 0)]], 1246, 296, 17.8);
    top([[box(6, 1.8, 3), steel, at(0, 0.9, 0)], [box(9, 0.1, 4.4), '#b06a48', at(0, 0.08, 0)]], 1267.5, 309.5, 13);
  }

  // The footbridge rails, the stone rims of the channel, and the garden's beds and shed.
  function arboretum(k, box, at) {
    for (const [a, b, y] of SPAN) { const n = 7, w = (b - a) / n, dark = '#3b3a37'; k.add([[box(b - a, 0.07, 0.09), dark, at(0, 1.08, 0)], [box(b - a, 0.05, 0.05), dark, at(0, 0.72, 0)], [box(b - a, 0.05, 0.05), dark, at(0, 0.4, 0)], [box(b - a, 0.3, 0.3), '#bdb5a6', at(0, 0, 0)], ...Array.from({ length: n + 1 }, (_, i) => [box(0.08, 1.1, 0.08), dark, at(i * w - (b - a) / 2, 0.52, 0)])], (a + b) / 2, y); }
    const r = SC.rng(61); for (const p of SWALE) for (const [x, y, nx, ny] of walk(p, 1.7)) for (const s of [-2.4, 2.4]) k.add([[box(1.5 + r() * 0.3, 0.4, 0.5 + r() * 0.25), ['#aaa394', '#b8b09f', '#9d978a'][(r() * 3) | 0], at(0, -0.04 + r() * 0.08, 0)]], x + nx * s, y + ny * s, Math.atan2(-nx, ny) + (r() - 0.5) * 0.2);
    for (const [x, y] of RAISED) k.add([[box(2.1, 0.5, 3.2), '#8b7355', at(0, 0.15, 0)], [box(1.9, 0.02, 3), '#4c3c2d', at(0, 0.41, 0)]], x, y);
    k.add([[box(3.6, 2.9, 8.4), '#2f6e58', at(0, 1.25, 0)], [box(4.1, 0.16, 8.9), '#3f8a70', at(0, 2.76, 0)], [box(0.06, 2.1, 1.8), '#dfe3df', at(1.82, 1.05, 0)]], ...SHED);
  }

  function fences(k, box, rod, at) {
    const h = k.land.height, white = '#eeeeea';
    // White rail fence round the corner of the turf plots.
    for (const p of RAILS) walk(p, 2.4).forEach((a, i, q) => { k.add([[box(0.14, 1.25, 0.14), white, at(0, 0.55, 0)]], a[0], a[1]); if (!i) return; const b = q[i - 1], L = Math.hypot(a[0] - b[0], a[1] - b[1]), d = Math.atan2(a[1] - b[1], a[0] - b[0]), tilt = Math.atan2(h(a[0], a[1]) - h(b[0], b[1]), L); k.add([0.55, 1].map((z) => [box(L, 0.13, 0.05), white, at(0, z, 0, 0, 0, tilt)]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d); });
    // Wooden power poles along the plot drive, with three wires.
    POLES.forEach(([x, y], i) => { const w = '#6f5b4a', H = 12.6; k.add([[rod(0.12, 0.17, H, 6), w, at(0, H / 2, 0)], [box(0.12, 0.14, 2.4), w, at(0, H - 0.7, 0)], ...[-1.05, 0, 1.05].map((z) => [box(0.09, 0.2, 0.09), '#8d9a9a', at(0, H - 0.5, z)])], x, y); if (!i) return;
      const [X] = POLES[i - 1], n = 3, D = x - X; for (const z of [-1.05, 0, 1.05]) for (let j = 0; j < n; j++) { const e = (t) => [X + D * t, h(X, y) + (h(x, y) - h(X, y)) * t + H - 0.4 - 0.9 * 4 * t * (1 - t)], [a, b] = [e(j / n), e((j + 1) / n)], mx = (a[0] + b[0]) / 2; k.add([[box(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.04, 0.04), '#2c2d2e', at(0, (a[1] + b[1]) / 2 - h(mx, y), z, 0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]))]], mx, y); } });
    // Chain-link beside 48th Street: thin posts, a top rail and a faint grey mesh.
    const posts = walk([[1712.6, 206], [1712.6, 383]], 3), p = [], { G } = k; for (const [x, y] of posts) k.add([[rod(0.035, 0.035, 1.5, 4), '#a9adad', at(0, 0.7, 0)]], x, y);
    for (let i = 1; i < posts.length; i++) { const [a, b] = [posts[i - 1], posts[i]], [u, v] = [h(a[0], a[1]), h(b[0], b[1])]; k.add([[box(3, 0.05, 0.05), '#a9adad', at(0, 1.42, 0, 0, 0, Math.atan2(v - u, 3))]], a[0], (a[1] + b[1]) / 2, Math.PI / 2); const q = [[a[0], u, a[1]], [b[0], v, b[1]], [b[0], v + 1.42, b[1]], [a[0], u + 1.42, a[1]]]; for (const j of [0, 1, 2, 0, 2, 3]) p.push(...q[j]); }
    const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); k.scene.add(new G.Mesh(g, new G.MeshBasicMaterial({ color: SC.tint('#9da19f'), transparent: true, opacity: 0.2, side: G.DoubleSide, depthWrite: false })));
    // Concrete rails where 38th Street crosses the creek.
    for (const x of [706.6, 720.4]) k.wall([[x, -80], [x, -71], [x, -61], [x, -52]], 0.95, 0.3, '#c4bcab', { cap: '#d3ccbc' });
  }
})((globalThis.SC = globalThis.SC || {}));
