// The Link of Love Library: one floor of brick and glass on concrete columns, joining Love North and Love South.
// Underneath it is not a tunnel but a wide open hall, with the doors of both libraries facing each other across it.
// Sizes come from street views taken inside it, checked against the survey footprint. Points are map metres: x east, y south.
(function (SC) {
  'use strict';
  const X0 = 495.4, X1 = 534.7, Y0 = 839.6, Y1 = 866.6, MX = (X0 + X1) / 2, MY = (Y0 + Y1) / 2, W = X1 - X0, D = Y1 - Y0; // the raised floor
  const NX0 = 501.6, NX1 = 528.6, NY = 835.75, SY = 871.5, GLASS = 869.9; // the narrower necks to each library, and the glass front of Love South
  const PORCH = [510, 520.6, 837.5], CEIL = 3.85, SILL = 4.95, HEAD = 8.75, TOP = 9.85; // heights above the main walk
  const COLX = [495.75, 499.6, 509.8, 520.4, 530.6, 534.35], COLY = [839.95, 851.2, 854.9, 866.25];
  const PALE = '#cfbea3', DARK = '#3b3a38', BRONZE = '#4a4036', STEEL = '#8d9497', LAMPX = [502.9, 511.1, 519.3, 528], LAMPY = [842.6, 849.3, 857.2, 864.4];
  // Racks: x, from y, to y, how many bikes.
  const RACKS = [[495.9, 840.7, 843.9, 2], [534.2, 840.7, 843.4, 1], [509.8, 855.9, 865.2, 5], [520.4, 855.9, 865.2, 5], [495.9, 855.7, 865.4, 4], [534.2, 855.7, 865.4, 3]];
  const BINS = [[509.8, 852.6], [509.8, 853.5], [520.4, 852.6], [520.4, 853.5]], BENCH = [503.4, 506.3, 524, 526.9], PLANTERS = [[488.2, 494.2], [536, 542]], PY = [851, 852.9];
  const HALL = [[X0, Y0], [NX0, Y0], [NX0, NY], [NX1, NY], [NX1, Y0], [X1, Y0], [X1, Y1], [NX1, Y1], [NX1, SY], [NX0, SY], [NX0, Y1], [X0, Y1]];

  SC.area({ map: 'city',
    change(map, t) {
      // The survey draws both libraries and the Link as one outline. Split it, so the ground under the Link is free to walk on.
      const love = map.buildings.find((b) => b.n === 'Don Love Memorial Library'), all = love.o;
      love.o = all.filter((p) => p[1] > 871); map.buildings.push({ ...love, o: all.filter((p) => p[1] < 836), i: [] });
      map.passes = map.passes.filter((p) => !(p.w > 10 && p.a[0] > 495 && p.a[0] < 496)); delete map.boxes;

      // The main walk is 5 m wide and runs straight through; a narrow one passes south of each planter.
      const near = (x, y) => (p) => Math.abs(p[0] - x) < 0.3 && Math.abs(p[1] - y) < 0.3, has = (w, x, y) => w.p.some(near(x, y));
      t.noWays((w) => w.k === 'path' && (has(w, 486.8, 852.7) || has(w, 544.3, 853.1) || (has(w, 495.5, 847.6) && has(w, 534.7, 847.8))));
      for (const p of [[[495.5, 847.6], [506, 847.65], [MX, 847.7]], [[MX, 847.7], [524, 847.75], [534.7, 847.8]]]) t.way('path', 5.4, p);
      t.way('path', 2.4, [[MX, 847.7], [MX, 838.6]]); t.way('path', 2.4, [[MX, 847.7], [MX, 853], [MX, 868.8]]);
      t.way('path', 2.6, [[473.5, 867.6], [479.7, 860], [483.4, 856.2], [486.2, 854.6]]); t.way('path', 2.4, [[486.2, 854.6], [486.2, 850], [486.8, 847.4]]);
      t.way('path', 2.4, [[486.2, 854.6], [490, 854.3], [497.2, 853.2], [504.7, 851.2], [506, 847.65]]);
      t.way('path', 2.6, [[558.5, 868.8], [556.5, 864.8], [555.5, 862.7], [551.9, 859], [547, 855.4], [543.9, 854.5]]); t.way('path', 2.4, [[543.9, 854.5], [543.9, 850.5], [544.5, 847.9]]);
      t.way('path', 2.4, [[543.9, 854.5], [540, 854.3], [532.9, 853.2], [525.4, 851.2], [524, 847.75]]);
      // One sheet of paving from the walks into the hall, so no scrap of lawn shows between them.
      t.ground('paved', HALL); t.ground('paved', [[485, 844.7], [X0, 844.7], [X0, 855.4], [485, 855.6]]); t.ground('paved', [[X1, 844.7], [545.2, 844.9], [545.2, 855.6], [X1, 855.4]]);
      for (const p of [[[487, 856.2], [X0, 856.2], [X0, Y1], [488.5, Y1], [485, 861]], [[X1, 856.2], [543, 856.4], [545, 861], [541.5, Y1], [X1, Y1]]]) t.ground('mulch', p);
      t.fillBed(487.5, 857, 494.6, 865.8, 'juniper', 1.15, 0.6, 2.3); t.fillBed(535.6, 857, 542.6, 865.8, 'juniper', 1.15, 0.6, 2.3);
      t.noTrees(482, 838, 495.3, 858.5); t.noTrees(X0, 835, X1, 872); t.noThings(484, 838, 546, 872);

      // The zone's edge crosses the hall, but nobody paints a line on this floor.
      map.noLines = [[476, 838, 562, 872]];

      for (const [a, b] of PLANTERS) t.fillBed(a + 0.2, PY[0] + 0.2, b - 0.2, PY[1] - 0.2, 'shrub', 0.46, 0.98, 0.7);
      for (const x of COLX) for (const y of COLY) t.solid(x, y, 0.36);
      for (const [x, a, b] of RACKS) t.solidLine([x, a], [x, b], 0.45); for (const [x, y] of BINS) t.solid(x, y, 0.36);
      for (const x of BENCH) t.solidLine([x - 1, 836.7], [x + 1, 836.7], 0.3);
      for (const [a, b] of PLANTERS) for (const y of [PY[0] + 0.35, PY[1] - 0.35]) t.solidLine([a + 0.35, y], [b - 0.35, y], 0.35);
      const [px, qx, py] = PORCH; t.solidLine([px, py + 0.2], [qx, py + 0.2], 0.25); t.solidLine([px, NY], [px, py], 0.25); t.solidLine([qx, NY], [qx, py], 0.25);
      t.solidLine([NX0, GLASS + 0.2], [NX1, GLASS + 0.2], 0.25); t.solid(532.2, 837.6, 1); t.solid(500.6, 864.6, 0.4); t.solid(530.4, 860.5, 1); t.solid(538.6, 843.1, 0.3); t.solid(538.6, 844.1, 0.3);
    },
    build(k) {
      const { G, land, scene, at, box, rod, ball } = k, base = land.height(MX, 847.7), UV = [[0, 0], [1, 0], [1, 1], [0, 1]], glow = [];
      const add = (parts) => k.add(parts, MX, MY, 0, base - land.height(MX, MY)), P = (x, h, y) => at(x - MX, h, y - MY); // x, height, y in map metres
      const bar = (x0, x1, h0, h1, y0, y1, col) => add([[box(x1 - x0, h1 - h0, y1 - y0), col, P((x0 + x1) / 2, (h0 + h1) / 2, (y0 + y1) / 2)]]);
      // Pictures on flat faces: draw once, use on many. Each face: from, to, bottom, top, which way it looks, and the part of the picture used.
      const wall = (px, py, draw, faces, { lit = 0, glassy = true } = {}) => {
        const s = new SC.Soup(); for (const [a, b, h0, h1, n, [u0, u1] = [0, 1]] of faces) s.quad([a[0], h0, a[1]], [b[0], h0, b[1]], [b[0], h1, b[1]], [a[0], h1, a[1]], [n[0], 0, n[1]], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]);
        const map = SC.canvasTexture(px, py, draw, false), mat = new G.MeshLambertMaterial({ map, vertexColors: true, ...(lit && { emissive: new G.Color(lit, lit, lit), emissiveMap: map }) }), m = s.mesh(lit ? mat : SC.wallLight(mat, glassy)); m.position.y = base; m.castShadow = m.receiveShadow = true; scene.add(m); return m;
      };
      const r = SC.WALL.rect;

      // The two long faces: brick panels, tall bronze windows at the corners and either side of the middle pair of columns.
      const M = 2048 / D, win = (c, a, w, n, h) => { r(c, BRONZE, a * M, 0, w * M, h); for (let i = 0; i < n; i++) { const x = a * M + 5 + (i * (w * M - 5)) / n, q = (w * M - 5) / n - 5; r(c, '#1f2c33', x, 5, q, h * 0.19); r(c, '#1c2326', x, h * 0.82, q, h * 0.17); const g = c.createLinearGradient(0, h * 0.2, 0, h * 0.8); g.addColorStop(0, '#54788c'); g.addColorStop(1, '#3a5868'); c.fillStyle = g; c.fillRect(x, h * 0.215, q, h * 0.59); } };
      const brick = (c, w, h) => { r(c, '#8a7a6c', 0, 0, w, h); const q = SC.rng(41); for (let y = 0, j = 0; y < h; y += 5.8, j++) for (let x = -15; x < w; x += 15) { const v = q(), d = v > 0.93 ? 0.68 : 0.88 + q() * 0.22; r(c, `rgb(${[128 * d, 77 * d, 65 * d].map(Math.round).join()})`, x + (j % 2) * 7.5, y, 14, 4.8); } };
      const front = (c, w, h) => { brick(c, w, h); for (const [a, n, q] of [[0.55, 1.2, 1], [D - 1.75, 1.2, 1], [10.15, 1.2, 1], [11.85, 3.3, 2], [D - 11.35, 1.2, 1]]) win(c, a, n, q, h); };
      const some = [0.075, 0.3]; // a stretch of plain brick in that picture
      wall(2048, 288, front, [[[X0, Y0], [X0, Y1], SILL, HEAD, [-1, 0]], [[X1, Y0], [X1, Y1], SILL, HEAD, [1, 0]],
        ...[Y0, Y1].flatMap((y, i) => [[[X0, y], [NX0, y], SILL, HEAD, [0, i ? 1 : -1], some], [[NX1, y], [X1, y], SILL, HEAD, [0, i ? 1 : -1], some]]),
        // Love North's brick at the back of the hall, with a return beside the glass porch.
        [[502, NY + 0.15], [507.9, NY + 0.15], -0.6, CEIL, [0, 1], some], [[522.4, NY + 0.15], [528.3, NY + 0.15], -0.6, CEIL, [0, 1], some]]);
      // Dark glazed sides of the two necks.
      wall(256, 256, (c, w, h) => { r(c, '#2b2622', 0, 0, w, h); for (let i = 0; i < 3; i++) for (const [y, q] of [[6, 48], [60, 136], [202, 48]]) r(c, q > 99 ? '#35505e' : '#1d2529', 7 + i * 83, y, 76, q); }, [NX0, NX1].flatMap((x, i) => [[[x, NY], [x, Y0], CEIL, 9.3, [i ? 1 : -1, 0]], [[x, Y1], [x, SY], CEIL, 9.3, [i ? 1 : -1, 0]]]));
      bar(NX0 + 0.05, NX1 - 0.05, CEIL + 0.02, 9.35, NY - 0.2, Y0 + 0.2, '#4b443c'); bar(NX0 + 0.05, NX1 - 0.05, CEIL + 0.02, 9.35, Y1 - 0.2, SY + 0.1, '#4b443c');
      // Concrete bands under and over the brick, the dark roof edge, and the gravel roof with its seams.
      bar(X0 + 0.1, X1 - 0.1, CEIL + 0.02, 9.6, Y0 + 0.1, Y1 - 0.1, '#6d5a4c'); bar(X0 - 0.12, X1 + 0.12, CEIL + 0.02, SILL, Y0 - 0.12, Y1 + 0.12, PALE); bar(X0 - 0.12, X1 + 0.12, HEAD, 9.6, Y0 - 0.12, Y1 + 0.12, PALE); bar(X0 - 0.18, X1 + 0.18, 9.6, TOP, Y0 - 0.18, Y1 + 0.18, DARK); bar(X0 + 0.15, X1 - 0.15, 9.6, TOP + 0.03, Y0 + 0.15, Y1 - 0.15, '#a3917a');
      for (let i = 1; i < 5; i++) bar(X0 + 0.3, X1 - 0.3, TOP, TOP + 0.05, Y0 + i * 5.4 - 0.12, Y0 + i * 5.4 + 0.12, '#55555a');
      for (let i = 1; i < 10; i++) for (const x of [X0 - 0.125, X1 + 0.125]) for (const [a, b] of [[CEIL + 0.02, SILL], [HEAD, 9.6]]) bar(x - 0.006, x + 0.006, a, b, Y0 + i * 2.7 - 0.012, Y0 + i * 2.7 + 0.012, '#8f8370');

      // Columns stand on the floor and, on the two faces, carry on up between the windows.
      for (const x of COLX) for (const y of COLY) bar(x - 0.27, x + 0.27, -1, CEIL + 0.02, y - 0.27, y + 0.27, '#f0d3a8');
      for (const x of [X0, X1]) for (const y of COLY) bar(x - 0.2, x + 0.2, CEIL, 9.6, y - 0.28, y + 0.28, PALE);

      // Ceiling: smooth plaster in panels, a pair of joints along every line of columns, small round lamps, and light spread round each big one.
      const px = (x) => ((x - X0) / W) * 2048, Q = 2048 / W, span = SY - NY, py = (y) => (y - NY) * Q, H = Math.round(span * Q);
      const line = (c, x0, y0, x1, y1, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(px(x0), py(y0)); c.lineTo(px(x1), py(y1)); c.stroke(); };
      const joints = (c, col, pair) => { for (let i = 1; i < COLX.length - 1; i++) { if (pair) for (const o of [-0.3, 0.3]) line(c, COLX[i] + o, NY, COLX[i] + o, SY, 2, col); if (i < 4) for (let j = 1; j < 4; j++) { const x = COLX[i] + ((COLX[i + 1] - COLX[i]) * j) / 4; line(c, x, NY, x, SY, 1.3, col); } } for (const y of COLY) if (pair) for (const o of [-0.3, 0.3]) line(c, X0, y + o, X1, y + o, 2, col); for (const y of [842.7, 845.5, 848.3, 853.05, 857.7, 860.5, 863.3]) line(c, X0, y, X1, y, 1.3, col); };
      const pools = (c, R, col) => { for (const x of LAMPX) for (const y of LAMPY) { const g = c.createRadialGradient(px(x), py(y), 4, px(x), py(y), R * Q); g.addColorStop(0, `rgba(${col},.75)`); g.addColorStop(0.25, `rgba(${col},.3)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(px(x) - R * Q, py(y) - R * Q, 2 * R * Q, 2 * R * Q); } };
      const flat = (draw, h, up, lit) => {
        const s = new SC.Soup(), tris = G.ShapeUtils.triangulateShape(HALL.map((p) => new G.Vector2(...p)), []), uv = (p) => [(p[0] - X0) / W, 1 - (p[1] - NY) / span];
        for (const f of tris) { const [a, b, c] = f.map((i) => HALL[i]); s.tri([a[0], h, a[1]], [b[0], h, b[1]], [c[0], h, c[1]], [0, up, 0], uv(a), uv(b), uv(c)); }
        const map = SC.canvasTexture(2048, H, draw, false), over = up > 0 && { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6 };
        const m = (over ? SC.drape(s, land) : s).mesh(new G.MeshLambertMaterial({ map, vertexColors: true, emissive: new G.Color(lit, lit, lit), emissiveMap: map, ...over })); m.receiveShadow = true; if (over) m.renderOrder = -24.5; else m.position.y = base; scene.add(m);
      };
      flat(function* (c, w, h) { r(c, '#c0aa8c', 0, 0, w, h); const q = SC.rng(7); for (let i = 0; i < 500; i++) r(c, `rgba(${q() < 0.5 ? '150,128,100' : '222,204,176'},.05)`, q() * w, q() * h, 60 + q() * 160, 20 + q() * 60); yield; pools(c, 3.4, '255,244,222'); yield; joints(c, 'rgba(82,68,52,.6)', true);
        for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) { c.fillStyle = (i + j) % 3 ? '#a89578' : '#fff6e2'; c.beginPath(); c.arc(px(497.6 + i * 3.18), py(841 + j * 3.1), 5, 0, 6.3); c.fill(); } }, CEIL, -1, 0.36);
      // Floor: pebbles set in tan concrete, sawn joints, and strips of red and blue-grey brick from column to column.
      flat(function* (c, w, h) {
        r(c, '#ab9478', 0, 0, w, h); const q = SC.rng(19); for (let i = 0; i < 90000; i++) { r(c, ['#c4ae90', '#8f795f', '#b9a184', '#7c6852', '#d0bd9f'][(q() * 5) | 0], q() * w, q() * h, 1.8, 1.8); if (i % 5000 === 4999) yield; } joints(c, 'rgba(70,56,42,.55)', false);
        const course = (x0, y0, x1, y1) => { const across = x1 - x0 > y1 - y0, n = Math.round((across ? x1 - x0 : y1 - y0) / 0.12); r(c, '#6e5648', px(x0), py(y0), (x1 - x0) * Q, (y1 - y0) * Q); for (let i = 0; i < n; i++) for (const o of [0, 0.21]) { const col = ['#a45a42', '#8e4c3a', '#b0684e', '#7a5a52', '#73737a'][(q() * 5) | 0]; if (across) r(c, col, px(x0 + i * 0.12), py(y0 + o), 0.105 * Q, 0.195 * Q); else r(c, col, px(x0 + o), py(y0 + i * 0.12), 0.195 * Q, 0.105 * Q); } };
        for (const y of [COLY[0], COLY[1], COLY[2]]) course(X0, y - 0.21, X1, y + 0.21); for (const x of COLX.slice(1, 5)) course(x - 0.21, Y0, x + 0.21, GLASS); r(c, '#a9a298', px(PORCH[0] - 0.6), py(NY), (PORCH[1] - PORCH[0] + 1.2) * Q, (839.5 - NY) * Q);
        for (const [x, y] of [[526, 845.2], [527.9, 844.6]]) { c.fillStyle = '#6b655c'; c.beginPath(); c.arc(px(x), py(y), 0.38 * Q, 0, 6.3); c.fill(); c.strokeStyle = '#8f887c'; c.lineWidth = 3; c.stroke(); } pools(c, 4, '255,240,212');
      }, 0, 1, 0.24);
      // The square lamps themselves.
      for (const x of LAMPX) for (const y of LAMPY) { bar(x - 0.28, x + 0.28, CEIL - 0.1, CEIL, y - 0.28, y + 0.28, '#3a3836'); glow.push([box(0.46, 0.05, 0.46), '#fff6e0', at(x, base + CEIL - 0.12, y)]); }

      // Glass porch of the learning commons, and the long glass front of Love South, both lit from inside.
      const [ax, bx, ay] = PORCH, FRAME = '#dedbd2', room = (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d9c7a2'); g.addColorStop(0.28, '#97886f'); g.addColorStop(0.62, '#6b6457'); g.addColorStop(1, '#8b7a60'); c.fillStyle = g; c.fillRect(0, 0, w, h); };
      const lamps = (c, w, y, n) => { for (let i = 0; i < n; i++) r(c, '#fff3d2', (w * (i + 0.5)) / n - 14, y + (i % 3) * 7, 28, 6); };
      wall(1024, 372, (c, w, h) => { room(c, w, h); lamps(c, w, 92, 9); const q = SC.rng(3); for (let i = 0; i < 26; i++) r(c, ['#8d4436', '#4b5a63', '#b59b72', '#3c3a37'][i % 4], q() * w, 170 + q() * 60, 20 + q() * 50, 60 + q() * 50); r(c, '#b8442f', 20, 296, 170, 24); r(c, '#b8442f', 850, 296, 150, 24); r(c, 'rgba(214,228,226,.5)', 420, 250, 185, 122); }, [[[ax, ay], [bx, ay], -0.5, CEIL - 0.6, [0, 1]]], { lit: 0.5 });
      wall(256, 372, (c, w, h) => { room(c, w, h); lamps(c, w, 92, 2); r(c, '#b8442f', 40, 296, 150, 24); }, [[[ax, NY], [ax, ay], -0.5, CEIL - 0.6, [-1, 0]], [[bx, NY], [bx, ay], -0.5, CEIL - 0.6, [1, 0]]], { lit: 0.4 });
      bar(ax - 0.06, bx + 0.06, CEIL - 0.62, CEIL, NY, ay + 0.06, '#d8d0c0'); for (const x of [508.95, 521.5]) bar(x - 1.05, x + 1.05, -0.5, CEIL, NY - 0.05, NY + 0.1, '#262b2d');
      const post = (x, y, h1, w = 0.05) => bar(x - w, x + w, -0.6, h1, y - 0.05, y + 0.07, FRAME), beam = (x0, x1, h, y, w = 0.045) => bar(x0, x1, h - w, h + w, y - 0.05, y + 0.07, FRAME), low = land.height(MX, ay) - base, lowS = land.height(MX, GLASS) - base;
      // A pair of glass doors with their rails and pull bars. s: which way they open out.
      const doors = (x, y, f, s, h = 2.35) => { for (const o of [-0.95, 0, 0.95]) bar(x + o - 0.06, x + o + 0.06, f - 0.1, f + h, y - 0.05, y + 0.1 * s + 0.01 * (s < 0) + 0.05, FRAME); for (const [z, w] of [[0.14, 0.13], [1, 0.035], [h, 0.07]]) bar(x - 0.95, x + 0.95, f + z - w, f + z + w, y - 0.06, y + 0.07, FRAME); for (const o of [-0.14, 0.14]) bar(x + o - 0.02, x + o + 0.02, f + 0.85, f + 1.3, y + (s > 0 ? 0.1 : -0.16), y + (s > 0 ? 0.16 : -0.1), '#8a8a86'); };
      const PX = [510.05, 512.1, 514.1, 516.45, 518.5, 520.55]; for (const x of PX) post(x, ay, CEIL - 0.6); beam(ax, bx, low + 2.4, ay); beam(ax, bx, low + 0.05, ay, 0.06); doors(513.1, ay, low, 1); doors(517.5, ay, low, 1); for (const x of [ax, bx]) bar(x - 0.05, x + 0.05, low + 2.35, low + 2.45, NY, ay, FRAME);
      wall(2048, 340, (c, w, h) => { room(c, w, h); r(c, '#b98d72', 0, 60, w, 60); lamps(c, w, 66, 11); const q = SC.rng(9); for (let i = 0; i < 44; i++) r(c, ['#9a6a55', '#5b5f5e', '#c4a87c', '#7d4b3d'][i % 4], q() * w, 130 + q() * 60, 26 + q() * 60, 70 + q() * 70); for (let i = 0; i < 14; i++) if (![1, 4, 6, 8, 11].includes(i)) r(c, 'rgba(206,220,216,.62)', (i * w) / 14 + 6, 138, w / 14 - 12, 190); r(c, '#b3202c', (21.05 / 27) * w, 22, 150, 90); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 50px Arial'; c.fillText('102', (21.05 / 27) * w + 75, 96); c.font = '700 17px Arial'; c.fillText('LOVE LIBRARY', (21.05 / 27) * w + 75, 46); }, [[[NX1, GLASS], [NX0, GLASS], -0.7, CEIL, [0, -1]]], { lit: 0.5 });
      wall(64, 128, (c, w, h) => room(c, w, h), [[[NX0, GLASS], [NX0, SY], -0.7, CEIL, [-1, 0]], [[NX1, GLASS], [NX1, SY], -0.7, CEIL, [1, 0]]], { lit: 0.3 });
      for (let i = 0; i <= 14; i++) post(NX0 + (i * (NX1 - NX0)) / 14, GLASS - 0.02, CEIL); for (const h of [lowS + 0.06, lowS + 2.4, CEIL - 0.08]) beam(NX0, NX1, h, GLASS - 0.02, 0.06); for (const x of [506, 511.2, 515.1, 519.1, 524.3]) doors(x, GLASS - 0.04, lowS, -1);

      // Signs: the learning commons over its door, the year's library banner on the west face, and the map board by the east walk.
      const N = 1.5708, plate = (t, font, w) => (c, a, b) => { r(c, '#a7a49c', 0, 0, a, b); c.fillStyle = '#efe6cf'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font; c.fillText(t, a / 2, b / 2 + 2, w); };
      const lift = (x, y) => base - land.height(x, y); k.panel(plate('Adele Coryell Hall', '600 40px Georgia, serif', 380), 400, 76, 2.7, 0.5, 513.5, ay + 0.13, 3.58 + lift(513.5, ay + 0.13), N); k.panel(plate('LEARNING COMMONS', '600 40px Georgia, serif', 430), 450, 62, 3.4, 0.42, 514.7, ay + 0.17, 3.17 + lift(514.7, ay + 0.17), N);
      k.panel((c, w, h) => { r(c, '#f1efe8', 0, 0, w, h); c.fillStyle = '#8d2f2a'; c.textAlign = 'center'; c.font = '500 74px Georgia, serif'; c.fillText('Pages', w * 0.46, h * 0.5); c.fillText('to Paths', w * 0.52, h * 0.73); c.fillStyle = '#6d6a64'; c.font = '600 30px Arial'; c.fillText('2025-2026', w * 0.34, h * 0.24); for (const [i, col] of ['#c8202c', '#d98a2b', '#5d7f4a', '#3f6d8a'].entries()) { c.strokeStyle = col; c.lineWidth = 7; c.beginPath(); c.moveTo(w * 0.72, h * 0.8); c.quadraticCurveTo(w * 0.7, h * 0.4, w * (0.78 + i * 0.045), h * (0.16 + i * 0.07)); c.stroke(); } SC.blockN(c, 26, h - 84, 58, '#c8202c'); }, 640, 270, 7.1, 3, X0 - 0.06, 845.5, 6.9 + lift(X0 - 0.06, 845.5), Math.PI);
      k.add([[box(0.12, 1.75, 1.3), '#4d5355', at(0, 1.05, 0)], [box(0.13, 0.3, 1.3), '#b3202c', at(0, 1.8, 0)], [rod(0.05, 0.05, 2, 6), '#2b2e30', at(0, 1, -0.72)], [rod(0.05, 0.05, 2, 6), '#2b2e30', at(0, 1, 0.72)]], 538.6, 843.6);
      for (const d of [0, Math.PI]) k.panel((c, w, h) => { r(c, '#4d5355', 0, 0, w, h); r(c, '#b3202c', 0, 0, w, 44); SC.blockN(c, 10, 8, 28, '#fff'); c.fillStyle = '#f4f2ec'; c.font = '700 25px Arial'; c.fillText('Love Library', 14, 86); c.font = '400 16px Arial'; c.fillText('Learning Commons', 14, 114); r(c, '#cfd3c8', 14, 132, w - 28, 104); r(c, '#8a5a4a', 60, 150, 70, 30); r(c, '#8a5a4a', 66, 196, 62, 28); }, 200, 250, 1.24, 1.55, 538.6 + Math.cos(d) * 0.075, 843.6, 1.12, d);

      things(k);
      const lit = new G.Mesh(SC.fuse(glow), new G.MeshBasicMaterial({ vertexColors: true })); scene.add(lit);
    } });

  // What stands about in the hall: planters, stone seats, racks with bikes, bins, a table, the green power box.
  function things(k) {
    const { G, at, box, rod, ball, land, scene } = k, all = [], rand = SC.rng(77), STONE = '#c3b69f';
    // Everything here is one mesh. It throws no sun shadow: nearly all of it stands in the shade of the roof.
    const add = (parts, x, y, dir = 0) => { const M = SC.at(x, land.height(x, y), y, 0, -dir, 0); for (const [g, c, m] of parts) all.push([g, c, m ? M.clone().multiply(m) : M]); };
    for (const [a, b] of PLANTERS) {
      const x = (a + b) / 2, y = (PY[0] + PY[1]) / 2, L = b - a, w = PY[1] - PY[0], tan = '#c2a888', parts = [[box(L - 0.4, 0.45, w - 0.4), '#54402f', at(0, 0.22, 0)]];
      for (const s of [-1, 1]) parts.push([box(L, 0.75, 0.22), tan, at(0, 0.18, s * (w / 2 - 0.11))], [box(0.22, 0.75, w), tan, at(s * (L / 2 - 0.11), 0.18, 0)]);
      add(parts, x, y);
    }
    for (const x of BENCH) add([[box(2.5, 0.14, 0.5), STONE, at(0, 0.45, 0)], ...[-0.75, 0.75].map((o) => [box(0.4, 0.5, 0.42), '#b3a68f', at(o, 0.17, 0)])], x, 836.7);
    for (const [x, y] of BINS) add([[rod(0.32, 0.27, 0.92, 8), '#54473c', at(0, 0.5, 0)], ...Array.from({ length: 8 }, (_, i) => [box(0.03, 0.8, 0.07), '#7a6a5b', at(Math.cos(i * 0.7854) * 0.31, 0.52, Math.sin(i * 0.7854) * 0.31, 0, -i * 0.7854, 0)]), [rod(0.3, 0.39, 0.14, 8), '#8b7b6b', at(0, 1.03, 0)], [rod(0.1, 0.1, 0.02, 8), '#1d1c1b', at(0, 1.11, 0)]], x, y);
    const BC = ['#2f6f9e', '#b5121f', '#d8dada', '#26282a', '#4d7a5a', '#6a4a86'];
    for (const [x, a, b, n] of RACKS) {
      const m = Math.max(1, Math.round((b - a) / 3.1)), L = (b - a) / m;
      for (let i = 0; i < m; i++) { const q = [0.12, 0.84].map((h) => [box(0.045, 0.045, L - 0.12), STEEL, at(0, h, 0)]); for (let j = 0; j <= 9; j++) q.push([box(0.022, 0.72, 0.022), STEEL, at(0, 0.48, (j / 9 - 0.5) * (L - 0.16))]); for (const s of [-1, 1]) q.push([box(0.5, 0.04, 0.05), STEEL, at(0, 0.03, s * (L / 2 - 0.2))]); add(q, x, a + (i + 0.5) * L); }
      // Bikes with a front wheel between the bars, on whichever side has room.
      for (let i = 0; i < n; i++) { const side = x < 497 ? 1 : x > 533 ? -1 : i % 2 ? 1 : -1, col = BC[(rand() * 6) | 0], y = a + ((i + 0.3 + rand() * 0.4) * (b - a)) / n, wheel = (o) => [new G.TorusGeometry(0.33, 0.024, 3, 10), '#232527', at(o, 0.34, 0)];
        add([wheel(0.5), wheel(-0.5), [rod(0.02, 0.02, 0.72, 3), col, at(0.12, 0.56, 0, 0, 0, -0.75)], [rod(0.02, 0.02, 0.6, 3), col, at(-0.13, 0.58, 0, 0, 0, 0.24)], [rod(0.02, 0.02, 0.56, 3), col, at(0.09, 0.82, 0, 0, 0, 1.45)], [rod(0.017, 0.017, 0.5, 3), col, at(-0.29, 0.33, 0, 0, 0, 1.571)], [rod(0.02, 0.02, 0.72, 3), col, at(0.42, 0.66, 0, 0, 0, 0.25)], [box(0.24, 0.05, 0.12), '#1d1e20', at(-0.2, 0.93, 0)], [box(0.04, 0.03, 0.5), '#2a2d30', at(0.34, 1.01, 0)]], x + side * 0.42, y, (side > 0 ? Math.PI : 0) + (rand() - 0.5) * 0.3); }
    }
    add([[box(2, 1.55, 1.5), '#4b5b45', at(0, 0.8, 0)], [box(2.1, 0.08, 1.6), '#55664e', at(0, 1.6, 0)], [box(2.3, 0.16, 1.8), '#a9a298', at(0, 0.04, 0)], [box(0.02, 1.3, 0.02), '#2f3a2c', at(0, 0.8, 0.76)]], 532.2, 837.6);
    add([[box(0.5, 1, 0.5), STONE, at(0, 0.45, 0)], [box(0.75, 0.1, 0.75), '#a99b84', at(0, 1.03, 0, 0, 0, 0.35)]], 500.6, 864.6);
    add([[box(0.75, 0.06, 1.8), '#5c6266', at(0, 0.75, 0)], ...[-0.68, 0.68].map((x) => [box(0.28, 0.05, 1.8), '#5c6266', at(x, 0.45, 0)]), ...[-0.6, 0.6].flatMap((z) => [[box(1.4, 0.05, 0.05), '#3b4043', at(0, 0.42, z)], [box(0.06, 0.75, 0.06), '#3b4043', at(-0.25, 0.37, z)], [box(0.06, 0.75, 0.06), '#3b4043', at(0.25, 0.37, z)]])], 530.4, 860.5);
    const m = new G.Mesh(SC.fuse(all), new G.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; scene.add(m);
  }
})((globalThis.SC = globalThis.SC || {}));
