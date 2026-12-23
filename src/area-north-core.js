// Carolyn Pope Edwards Hall on 14th Street: brick bays hung over a tan base, a glass court, dark fins and the raised terrace.
(function (SC) {
  'use strict';
  const NAME = 'Carolyn Pope Edwards Hall', BRICK = '#594a56', TAN = '#9c8c82', PLUM = '#463640', FIN = '#4b4a42', TOP = 18.6, SILL = 7.45, WALK = '#c9c5ba';
  // The hung bays: north end, south end, how far out they stand, the wall behind, and where the tall glass slot starts.
  const BAYS = [[410.2, 417, 1.3, 652.1, 414.2], [420, 426.3, 1.3, 652.1, 424.1], [429.4, 434.8, 1.3, 652.1, 433], [440.3, 444.8, 1.3, 652.1, 442.8], [484.4, 491.2, 1.9, 652.6, 488.8], [496.2, 502.5, 2.1, 652.6, 500.6]];
  // Cars left along the east kerb, clear of the crosswalk at 463.
  const CARS = [[398.6, 0.1, 0.62], [404.4, 0.55, 0.1], [410.3, 0.3, 0.45], [416, 0.8, 0.02], [427.6, 0.2, 0.3], [433.4, 0.6, 0.75], [439.2, 0.42, 0.12], [445, 0.9, 0.55], [471, 0.15, 0.2], [476.8, 0.7, 0.05], [488.4, 0.35, 0.4], [494.2, 0.05, 0.02], [500, 0.6, 0.9], [511.8, 0.25, 0.14], [517.6, 0.5, 0.33]];
  const RACKS = [[641.3, 410.6, 19], [642.3, 488, 18]], NOOK = [643.4, 486.6, 511];

  // A wall drawn in metres from its left foot: R paints, G sets glass with its bars. `flush` marks thin sheets of glass that sit level with the wall.
  SC.sheet = (bay, high, wall, map, draw, fit = true) => ({ map, bay, floor: high, fit, wall, draw(c) {
    const S = 256, X = S / bay, Y = S / high, W = SC.WALL, R = (col, x, y, w, h) => W.rect(c, col, x * X, S - (y + h) * Y, w * X, h * Y);
    const G = (x, y, w, h, cols = 1, rows = 1, { frame = '#2e3032', bar = 0.07, glass = ['#5d7480', '#2c3d47', '#151f26'], flush } = {}) => {
      const x0 = x * X, y0 = S - (y + h) * Y, rel = c.rel; R(frame, x, y, w, h); c.mute = !!rel;
      if (rel) for (let i = 0; i < cols; i++) { const g = rel.createLinearGradient(0, y0, 0, y0 + h * Y), b = ((Math.round(x * 31 + y * 17) + i * 37) % 118) + (flush ? 134 : 4); g.addColorStop(0, `rgb(255,0,${b})`); g.addColorStop(1, `rgb(77,0,${b})`); rel.fillStyle = g; rel.fillRect(x0 + (w * X * i) / cols, y0, (w * X) / cols + 0.02, h * Y); }
      const g = c.createLinearGradient(x0, y0, x0 + w * X * 0.7, y0 + h * Y); g.addColorStop(0, glass[0]); g.addColorStop(0.45, glass[1]); g.addColorStop(1, glass[2]); c.fillStyle = g;
      const cw = (w - bar * (cols + 1)) / cols, ch = (h - bar * (rows + 1)) / rows; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) c.fillRect((x + bar + i * (cw + bar)) * X, S - (y + bar + j * (ch + bar) + ch) * Y, cw * X, ch * Y);
      c.mute = false;
    };
    draw({ c, R, G });
  } });

  SC.area({
    map: 'city',
    change(map, t) {
      const rect = (k, x0, y0, x1, y1) => t.ground(k, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), b = map.buildings.find((q) => q.n === NAME);
      // The ground floor stands back under the bays, so people can walk beneath them.
      b.o = [[658, 509.2], [652.6, 509.2], [652.6, 467.4], [658, 467.4], [658, 454.4], [652.1, 454.4], [652.1, 409.2], [660.1, 409.2], ...b.o.filter((p) => p[0] > 660 && p[1] < 509 && p[1] !== 409.2)].concat([[683.7, 509]]);
      t.noTrees(639.6, 396, 652, 512); t.noThings(640.4, 400, 658, 512);
      // Concrete across the sunken court and along both rows of racks, planting against the walls.
      t.ground('paved', [[641, 446.8], [652, 446.8], [652.1, 454.4], [658, 454.4], [658, 467.4], [641, 467.4]]); rect('paved', 639.6, 409.4, 643, 434); rect('paved', 639.4, 486.6, 643.4, 511); rect('mulch', 648.6, 411.6, 652.1, 446);
      t.ground('mulch', [[643.8, 451.8], [645, 451.8], [646.6, 458.6], [643.6, 459.6]]); rect('mulch', NOOK[0], NOOK[1], 648.4, NOOK[2]);
      for (const y of [414, 422, 431, 439]) t.tree(649.6, y, 'crab', 0.9, 3.2); t.row([[650.8, 412.6], [650.8, 445]], 'yew', 0.42, 0.5, 1.7); t.row([[649.5, 416], [649.5, 444]], 'prairie', 0.4, 0.55, 2.3);
      for (const [x, y, n] of RACKS) for (let i = 0; i < n; i++) t.solid(x, y + i * 1.22, 0.32);
      for (const [y, kind, c] of CARS) { (map.moreCars = map.moreCars || []).push({ x: 630.95, y, dir: -Math.PI / 2, k: kind, t: c }); for (const o of [-1.3, 0, 1.3]) t.solid(630.95, y + o, 0.95); }
      t.solidLine([NOOK[0], NOOK[1]], [NOOK[0], NOOK[2]], 0.3); t.solidLine([648.6, NOOK[1]], [648.6, NOOK[2]], 0.3); t.solidLine([643.6, NOOK[1]], [648.4, NOOK[1]], 0.3); t.solidLine([643.6, NOOK[2]], [648.4, NOOK[2]], 0.3);
      t.solidLine([643.5, 452], [643.4, 459.4], 0.2); t.solidLine([645.3, 452], [646.7, 458.4], 0.2); t.solidLine([648.7, 470], [648.7, 484.6], 0.3);
    },

    looks() {
      const F = SC.FACADES, W = SC.WALL, L = SC.LOOKS_MORE, brick = W.brick(BRICK, '#7c7078'), sheet = SC.sheet, BLUE = ['#8fb6d4', '#4f7fa6', '#2b4d6c'], DUSK = ['#51646e', '#26343c', '#141c22'], bar = { frame: '#393c3d', bar: 0.09, glass: BLUE, flush: true };
      const base = (R, w, h = SILL) => { R(TAN, 0, 0, w, h); R('#8f7a68', 0, 3.95, w, 0.04); R('#8f7a68', 0, 0.55, w, 0.03); R('#3d2d2e', 0, h - 0.06, w, 0.12); }, dim = { glass: DUSK, frame: '#3a3432' };
      Object.assign(F, {
        // North wing on 14th Street, measured along the wall from the court.
        edw_west: sheet(45.2, TOP, brick, BRICK, ({ R, G }) => {
          base(R, 45.2); const at = (y) => 454.4 - y;
          for (const y of [412.5, 415.6, 419.4, 422, 425, 428.6, 431.9, 434.3, 438, 440.5, 443.3, 447.3, 450]) G(at(y) - 0.6, 4.6, 1.2, 2.75, 1, 1, dim); for (const y of [415.1, 418.8, 421.4, 424.6, 428.5, 440.6, 443.3, 447.3, 449.9]) G(at(y) - 0.6, 1.2, 1.2, 2.2, 1, 1, dim);
          G(at(438.2), 1.2, 7.3, 2.2, 6, 1, dim); G(at(413.4), 0.1, 2.8, 3.3, 4, 1, dim); G(at(454), 0.05, 2.8, 2.7, 3, 1, { frame: '#c9ccca', bar: 0.12, glass: DUSK });
          for (const y of [437.3, 447.3]) for (const h of [9.7, 13.9]) G(at(y) - 0.55, h, 1.1, 2.8); G(0.1, SILL + 0.1, 4.1, 10.1, 6, 3, { ...bar, frame: '#b9bfbe' });
        }),
        edw_bay: sheet(6.8, TOP - SILL, brick, BRICK, ({ R, G }) => { R(PLUM, 0, 0, 6.8, 0.12); G(0.75, 2.25, 1.15, 2.85); G(2, 6.45, 1.15, 2.85); for (const [x, y] of [[0.75, 2.17], [2, 6.37]]) R('#8b7a76', x - 0.05, y, 1.25, 0.08); }),
        edw_mid: sheet(5, TOP - SILL, brick, BRICK, ({ R, G }) => { R(PLUM, 0, 0, 5, 0.12); G(0.6, 6.45, 1.05, 2.85); G(1.8, 2.25, 1.05, 2.85); G(2.95, 6.45, 1.05, 2.85); G(3.8, 2.25, 0.95, 2.85); }),
        edw_slot: sheet(2.5, 7.1, W.smooth('#33454f', 0), '#33454f', ({ G }) => G(0, 0, 2.5, 7.1, 2, 4, { ...bar, frame: '#8d9492', bar: 0.08 })),
        edw_glass: sheet(5.4, TOP, W.smooth('#33454f', 0), '#33454f', ({ R, G }) => { G(0, 0, 5.4, SILL, 4, 2, { ...dim, flush: true }); R(PLUM, 0, SILL - 0.3, 5.4, 0.4); G(0, SILL + 0.1, 5.4, 11, 4, 5, bar); }),
        // The back of the court: dark glass, a black beam, blue glass and a pale metal wall over it.
        edw_court: sheet(13, 21.8, W.smooth('#b9c0c3', 0), '#b9c0c3', ({ R, G }) => { G(0, 0, 13, 7.1, 9, 2, { ...dim, flush: true }); R('#26282a', 0, 7.1, 13, 0.55); G(0, 7.65, 13, 10.4, 9, 6, bar); for (let x = 0; x < 13; x += 0.5) R('#a2aaad', x, 18.05, 0.05, 3.75); }),
        edw_metal: { map: '#b4bbbe', bay: 6, floor: 4, wall: W.ribbed('#b4bbbe', 21), draw() {} },
        // South wing, measured from the join with Teachers College: base, entry glass and the wall behind the fins.
        edw_south: sheet(41.8, TOP, brick, BRICK, ({ R, G }) => {
          const at = (y) => 509.2 - y; base(R, 41.8); R('#2f3b40', at(484.4), 4.5, 17, 14.1); G(at(484.4), 4.6, 17, 13.9, 12, 5, { ...bar, glass: DUSK }); G(at(473.2), 0.05, 5.8, 7.1, 4, 2, { ...dim, frame: '#7b2f2c' });
          for (const y of [486.8, 492.3, 495]) G(at(y) - 0.6, 4.2, 1.2, 2.75, 1, 1, dim); G(at(502.4), 0.8, 3.6, 6.1, 4, 2, { ...dim, flush: true });
        }),
        // The tall room that joins the two halls: one height of glass between brown fins.
        edw_link: sheet(6.7, 13.8, W.smooth('#5a5348', 0), '#5a5348', ({ R, G }) => { G(0, 0.6, 6.7, 12.4, 6, 3, { ...bar, glass: ['#86a7bb', '#466577', '#263a46'] }); R('#8d8578', 0, 13, 6.7, 0.8); }),
        edw_end: sheet(6.9, TOP, brick, BRICK, ({ G }) => { G(1.2, 0.4, 1, 17.4, 1, 7, bar); G(4.6, 9.7, 1.1, 2.8); }),
        // The sides nobody comes to: the same base and brick, with windows in twos.
        edw_side: sheet(11.4, TOP, brick, BRICK, ({ R, G }) => { base(R, 11.4); for (const x of [0.9, 3.6, 6.4, 9.2]) { G(x, 4.6, 1.2, 2.75, 1, 1, dim); G(x, 1.2, 1.2, 2.2, 1, 1, dim); } for (const [x, y] of [[0.9, 9.7], [2.6, 13.9], [9.4, 9.7], [8.2, 13.9]]) G(x, y, 1.15, 2.85); G(4.7, 9.6, 2.3, 7.1, 2, 4, bar); R(PLUM, 4.5, SILL + 0.1, 0.2, 11); R(PLUM, 7, SILL + 0.1, 0.2, 11); }),
      });
      const hang = BAYS.flatMap(([y0, y1, out, x, s]) => [['tower', x - out / 2, (y0 + y1) / 2, { w: out, d: y1 - y0, y0: SILL, h: TOP, k: 'edw_bay', col: PLUM, band: null }], ['tower', x - out / 2 - 0.03, (s + y1) / 2 + 0.03, { w: out, d: y1 - s, y0: 9.6, h: 16.7, k: 'edw_slot', col: '#8d9492', band: null }], ['lump', x - out / 2, (y0 + y1) / 2, out, y1 - y0, SILL - 0.04, SILL, PLUM]]);
      const zone = (at, o) => ({ at, k: 'edw_side', h: TOP, trim: null, rf: '#7c838a', ...o });
      L[NAME] = { ...zone(null, {}), zones: [
        zone([646, 400, 657.9, 454.5], { sides: { w: ['edw_west', 0, 1], s: ['edw_glass', 0, 1] }, add: [...hang, ['tower', 652, 493.7, { w: 1.2, d: 5, y0: SILL, h: TOP - 0.25, k: 'edw_mid', col: PLUM, band: null }], ['lump', 652, 493.7, 1.2, 5, SILL - 0.04, SILL, PLUM]] }),
        zone([646, 467.3, 657.9, 502.5], { sides: { w: ['edw_south', 0, 1], n: ['edw_glass', 0, 1] } }), zone([646, 502.5, 657.9, 512], { k: 'edw_link', h: 13.8 }),
        zone([660, 400, 667, 415], { k: 'edw_end', h: 19.8 }), zone([657.9, 436, 673, 505], { k: 'edw_metal', h: 21.8, sides: { w: ['edw_court', 0, 1] }, add: [['words', 'w', 'CAROLYN POPE EDWARDS HALL', { mid: [658, 460.9], y: 8.5, size: 0.52, col: '#eef1f2', out: 0.12 }]] })] };
    },

    build(k) {
      const at = SC.at, { box, rod } = k, h = k.land.height, base = SC.baseOf(k)(k.map.buildings.find((b) => b.n === NAME)), black = '#1f2224', steel = '#a3a7a5', cement = '#b5b1a7', fins = [];
      // Fins stand off the glass: down to the entry at the corner, nearly to the ground beyond it.
      for (let y = 467.6, i = 0; y < 484.2; y += 0.55, i++) { const y0 = y < 473.4 ? SILL : 4.5, d = i % 3 ? 0.34 : 0.5; fins.push([box(d, 18 - y0, 0.09), i % 2 ? FIN : '#5d5a50', at(-0.12 - d / 2, (18 + y0) / 2, y - 467.4)]); }
      fins.push([box(0.7, 0.3, 17), '#3a3a35', at(-0.3, 18.1, 8.5)], [box(0.7, 0.22, 6), '#3a3a35', at(-0.3, SILL, 3)], [box(0.6, 0.2, 11), '#3a3a35', at(-0.25, 4.5, 11.5)]);
      for (let y = 503; y < 509; y += 0.95) fins.push([box(0.45, 12.6, 0.12), '#6b6254', at(-0.2, 7, y - 467.4)]); fins.push([box(1, 0.35, 6.9), '#8d8578', at(-0.3, 13.6, 38.5)]);
      k.add(fins, 652.6, 467.4, 0, base - h(652.6, 467.4));
      // Coping along the brick, a black beam over the court door, and the short stone sills of the base.
      k.add([[box(0.3, 0.14, 45.2), '#4a4342', at(0.05, TOP + 0.05, 22.6)], [box(5.6, 0.14, 0.3), '#4a4342', at(2.8, TOP + 0.05, 45.1)]], 652.1, 409.2, 0, base - h(652.1, 409.2));
      // Racks: a black post on a foot with a leaning loop.
      for (const [x, y, n] of RACKS) for (let i = 0; i < n; i++) k.add([[box(0.62, 0.05, 0.16), black, at(0, 0.03, 0)], [box(0.07, 0.8, 0.07), black, at(-0.12, 0.42, 0, 0, 0, 0.22)], [box(0.3, 0.06, 0.06), black, at(-0.06, 0.84, 0)], [box(0.06, 0.34, 0.06), black, at(0.1, 0.68, 0)], [box(0.26, 0.05, 0.05), black, at(-0.02, 0.52, 0)]], x, y + i * 1.22, i % 2 ? 0.05 : -0.04);
      // The nook: a concrete wall behind the racks, a planted bank above it, and the edge of the terrace.
      const line = (x0, y0, x1, y1, top, w, col = cement) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4), p = Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]); k.wall(p, top, w, col); };
      line(NOOK[0], NOOK[1], NOOK[0], NOOK[2], 0.75, 0.3); line(648.6, NOOK[1], 648.6, NOOK[2], 1.75, 0.35); for (const y of [NOOK[1], NOOK[2]]) for (let i = 0; i < 4; i++) line(643.5 + i * 1.3, y, 644.8 + i * 1.3, y, 0.85 + i * 0.28, 0.3);
      const soil = ['#5d4a3c', '#66513f', '#584537'], r = SC.rng(77);
      for (let y = NOOK[1] + 1; y < NOOK[2]; y += 2) { k.add([[box(5.25, 0.5, 2.1), soil[Math.round(y) % 3], at(0, 0.88, 0, 0, 0, 0.19)]], 646, y); for (let i = 0; i < 3; i++) { const x = r() * 3.6 - 1.8; k.add([[k.ball(0.26 + r() * 0.16, 6), ['#6f7a4e', '#7f7a52', '#5f6d48'][i], at(x, 1.22 + x * 0.19, r() * 2 - 1, 0, 0, 0, 1, 0.75, 1)]], 646, y); } }
      const rail = (p, tall = 0.95, gap = 1.5) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / gap)), d = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let j = 0; j < n; j++) { const q = (e) => [a[0] + ((b[0] - a[0]) * e) / n, a[1] + ((b[1] - a[1]) * e) / n], m = q(j + 0.5), s = q(j), dz = h(...q(j + 1)) - h(...s), run = L / n; k.add([[box(Math.hypot(run, dz) + 0.05, 0.045, 0.045), steel, at(0, tall, 0, 0, 0, Math.atan2(dz, run))], [box(Math.hypot(run, dz), 0.035, 0.035), steel, at(0, tall * 0.55, 0, 0, 0, Math.atan2(dz, run))]], ...m, d); k.add([[box(0.05, tall, 0.05), steel, at(0, tall / 2, 0)]], ...s, d); } k.add([[box(0.05, tall, 0.05), steel, at(0, tall / 2, 0)]], ...b, d); } };
      rail([[643.5, 451.8], [643.4, 459.6]]); rail([[645.1, 451.8], [646.8, 458.6]]); rail([[648.9, 470.4], [648.9, 484]]);
      // Concrete blocks step down beside the stairs to the court.
      for (let i = 0; i < 5; i++) k.add([[box(0.9, 1.5, 3), cement, at(0, 0.15 + i * 0.12, 0)]], 648.3, 471.4 + i * 3);
      // This side of the street still has its old brick kerb.
      for (let y = 392; y < 547; y += 3) if (Math.abs(y + 1.5 - 462.6) > 3.4) k.add([[box(0.24, 0.32, 3.02), Math.round(y) % 2 ? '#7e6963' : '#75605a', at(0, 0.01, 0)]], 632.1, y + 1.5);
      // Two bins beside the walk.
      for (const [x, y] of [[640.8, 469], [640.8, 436.4]]) k.add([[box(0.62, 0.95, 0.62), '#35322e', at(0, 0.5, 0)], [box(0.7, 0.08, 0.7), black, at(0, 1, 0)]], x, y);
    },
  });
})((globalThis.SC = globalThis.SC || {}));
