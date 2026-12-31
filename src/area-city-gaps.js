// Plain stretches of City finished off: the brick walls of the practice hall and its glass bridge, the pavilion's blank ends, the deck by Bessey,
// the sand court and the parking at the head of 17th, and Vine Street from Kiewit to 19th.
(function (SC) {
  'use strict';
  // The bridge from the practice hall to the stadium offices, and the two columns that carry it.
  const BRIDGE = [[295.4, 411.6], [288, 443.6]], COLUMNS = [[293.8, 418.4], [288.5, 441.4]];
  // Two sand courts side by side. Each net: middle, and half its width.
  const SAND = [1049.5, 327.3, 1080.4, 351.2], NETS = [[1057.2, 339.4], [1072.6, 339.4]], HALF = 5.2;
  // Stalls on the east side of 17th, nose to the walk: stall number, kind, tint.
  const STALL = 2.75, HEAD = [[1, 0.2, 0.7], [2, 0.6, 0.1], [4, 0.4, 0.45], [5, 0.85, 0.02], [6, 0.1, 0.9], [8, 0.5, 0.3], [9, 0.3, 0.62], [11, 0.9, 0.15], [12, 0.05, 0.5], [13, 0.7, 0.8], [16, 0.35, 0.05], [17, 0.6, 0.55]];
  // The older pair of sand courts beside 14th Street.
  const OLD = [[694.3, 209.5, 703, 226.5], [708.2, 209.5, 716.9, 226.5]];
  const LIGHTS = [[1040.2, 341.6, 0], [1083.9, 339.6, Math.PI]];
  const car = (map, t, x, y, dir, k, v) => { (map.moreCars = map.moreCars || []).push({ x, y, dir, k, t: v }); for (const o of [-1.3, 0, 1.3]) t.solid(x + Math.cos(dir) * o, y + Math.sin(dir) * o, 0.95); };

  SC.area({
    map: 'city',
    change(map, t) {
      const rect = (k, x0, y0, x1, y1) => t.ground(k, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
      // Grey stone along the foot of the practice hall, with grasses in it here and there.
      rect('pebble', 279.9, 300, 282.6, 412); rect('pebble', 279.9, 411.6, 319, 414.4);
      for (const [x, y, n] of [[281, 330, 6], [281, 352, 4], [281, 392, 5]]) for (let i = 0; i < n; i++) t.plant(x + (i % 2) * 0.3, y + i * 1.25, 'prairie', 0.5 + (i % 3) * 0.08, 0.75 + (i % 2) * 0.2);
      for (let i = 0; i < 11; i++) if (i < 4 || i > 6) t.plant(301 + i * 1.5, 413.2 + (i % 2) * 0.25, i % 3 ? 'prairie' : 'juniper', 0.55, i % 3 ? 0.85 : 0.5);
      for (const c of COLUMNS) t.solid(...c, 0.65);
      // 17th Street's parking is the same concrete as the street.
      const lot = map.areas.find((a) => a.k === 'parking' && Math.abs(a.p[0][0] - 1036.3) < 0.2 && a.p[0][1] < 306); if (lot) lot.k = 'paved';
      t.noThings(1029, 303, 1037, 358); for (const [i, k, v] of HEAD) car(map, t, 1033.3, 306.2 + i * STALL, i % 6 === 5 ? Math.PI : 0, k, v);
      const pit = map.areas.find((a) => a.k === 'pitch' && Math.abs(a.p[0][0] - 1049.5) < 0.2 && a.p[0][1] > 320); if (pit) pit.p = [[SAND[0], SAND[1]], [SAND[2], SAND[1]], [SAND[2], SAND[3]], [SAND[0], SAND[3]]];
      t.noTrees(1042, 326, 1082, 352); t.noThings(1042, 326, 1082, 352);
      for (const [x, y] of NETS) for (const e of [-HALF, HALF]) t.solid(x + e, y, 0.2); for (const [x, y] of LIGHTS) t.solid(x, y, 0.3); t.solid(1044.6, 330.2, 1.3);
    },

    looks() {
      const F = SC.FACADES, L = SC.LOOKS_MORE, W = SC.WALL, S = 256, sheet = SC.sheet, GLASS = ['#4d5d66', '#26333b', '#12191e'];
      // Rain marks: long soft streaks that fade as they run down. x, top, width, length, strength, all in metres.
      const runs = (c, bay, high, list, ink = '30,22,18') => { for (const [x, y, w, h, a] of list) { const X = S / bay, Y = S / high, g = c.createLinearGradient(0, S - y * Y, 0, S - (y - h) * Y); g.addColorStop(0, `rgba(${ink},${a})`); g.addColorStop(0.35, `rgba(${ink},${a * 0.55})`); g.addColorStop(1, `rgba(${ink},0)`); c.fillStyle = g; c.fillRect(x * X, S - y * Y, w * X, h * Y); } };
      const BRICK = '#643b32', LINE = '#cfc3aa';
      const brickwork = (c, R, bay) => { R('#8d8577', 0, 0, bay, 0.32); R('rgba(30,20,16,.25)', 0, 0.32, bay, 0.5); R(LINE, 0, 8.05, bay, 0.34); R('rgba(30,20,16,.4)', 0, 7.97, bay, 0.08); };
      // Practice hall: dark brick, one pale line under the top, joints, and nothing else for a long way.
      F.gaps_hawk = sheet(16, 9.7, W.brick(BRICK, '#94837a'), BRICK, ({ c, R }) => { brickwork(c, R, 16); for (const x of [0.02, 8]) R('rgba(26,18,15,.5)', x, 0.3, 0.06, 7.7); runs(c, 16, 9.7, [[0.3, 7.9, 0.5, 4.4, 0.2], [2.6, 7.9, 0.9, 2.6, 0.13], [5.1, 7.9, 0.35, 5.6, 0.2], [7.4, 7.9, 0.5, 3.4, 0.16], [10.2, 7.9, 1.3, 2, 0.1], [12.7, 7.9, 0.4, 5, 0.18], [14.6, 7.9, 0.8, 3.1, 0.12]]); for (const x of [3.4, 11.6]) { R('#3a332f', x, 0.62, 0.42, 0.26); R('#a59b8b', x - 0.04, 0.58, 0.5, 0.05); } runs(c, 16, 9.7, [[2, 1.3, 1.6, 1, 0.05], [9.6, 1.5, 2.4, 1.2, 0.05]], '214,206,190'); });
      // Its south end: round topped windows in threes over a cream panel, and dark glass at the ground.
      F.gaps_hawkarch = sheet(9.1, 9.7, W.brick(BRICK, '#94837a'), BRICK, ({ c, R, G }) => {
        brickwork(c, R, 9.1); const X = S / 9.1, Y = S / 9.7, w = 5.2, x = 1.95; R(LINE, x - 0.28, 0.32, w + 0.56, 3.2);
        W.win(c, x * X, S - 7.55 * Y, w * X, 4.1 * Y, { arch: true, c: 3, r: 3, frame: '#d9d2c2', trim: LINE, edge: 5, bar: 5, glass: GLASS }); R(LINE, x, 2.95, w, 0.62); R('rgba(30,20,16,.3)', x, 2.9, w, 0.06);
        G(x + 0.1, 0.35, w - 0.2, 2.5, 3, 1, { frame: '#2b2c2d', bar: 0.09, glass: GLASS }); runs(c, 9.1, 9.7, [[1.2, 7.9, 0.4, 5, 0.16], [7.6, 7.9, 0.5, 4, 0.16], [8.6, 7.9, 0.3, 6, 0.14]]);
      });
      Object.assign(L['Hawks Championship Center'], { k: 'gaps_hawk', sides: { s: ['gaps_hawkarch', 0, 1], w: ['gaps_hawkarch', 0.82, 1] } });

      // Cook Pavilion: ribbed clay coloured metal in long sheets, over a base of cast concrete.
      F.north_cook = sheet(9, 9, W.ribbed('#9d6b5b', 7), '#9d6b5b', ({ c, R }) => { for (const x of [0, 4.5]) R('rgba(48,26,20,.45)', x, 0, 0.07, 9); R('rgba(48,26,20,.4)', 0, 4.4, 9, 0.07); R('rgba(255,236,220,.16)', 0, 4.47, 9, 0.06); runs(c, 9, 9, [[0.4, 9, 0.6, 5, 0.16], [2.5, 9, 0.35, 7, 0.14], [5.2, 9, 1.1, 3.6, 0.1], [7.7, 9, 0.4, 6.4, 0.17]]); });
      F.gaps_cookbase = sheet(9, 4, W.smooth('#cfc6b2', 0), '#cdc4b0', ({ c, R }) => {
        R('#8c5748', 0, 3.62, 9, 0.38); R('rgba(40,28,22,.4)', 0, 3.55, 9, 0.07); for (const x of [0, 3, 6]) R('rgba(70,60,48,.5)', x, 0, 0.05, 3.55); R('rgba(70,60,48,.32)', 0, 1.8, 9, 0.04);
        for (const x of [0.75, 2.2, 3.75, 5.2, 6.75, 8.2]) for (const y of [0.7, 2.75]) R('rgba(84,72,58,.55)', x, y, 0.09, 0.09);
        R('#5f5a51', 6.9, 2.35, 1.2, 0.8); for (let y = 2.4; y < 3.1; y += 0.13) R('#a49c8c', 6.95, y, 1.1, 0.06); runs(c, 9, 4, [[6.9, 2.35, 1.2, 1.7, 0.2], [0.05, 3.5, 0.4, 2.8, 0.2], [2.9, 3.5, 0.35, 3, 0.2], [1.5, 3.5, 0.7, 1.4, 0.09], [4.4, 3.5, 0.9, 1.9, 0.08], [5.95, 3.5, 0.3, 2.4, 0.18]], '58,48,36'); R('rgba(74,62,46,.26)', 0, 0, 9, 0.22); R('rgba(74,62,46,.12)', 0, 0.22, 9, 0.35);
      });
      F.north_rib = sheet(8, 13, W.ribbed('#8f6354', 7), '#8f6354', ({ c, R }) => {
        for (const x of [0, 4]) R('rgba(48,26,20,.4)', x, 4.7, 0.07, 8.3); R('rgba(48,26,20,.34)', 0, 8.9, 8, 0.07); R('#74493d', 0, 3.55, 8, 1.15); R('#cbc2ad', 0, 0, 8, 3.55); R('rgba(40,28,22,.4)', 0, 3.48, 8, 0.08);
        for (const x of [0, 4]) R('rgba(70,60,48,.5)', x, 0, 0.05, 3.48); R('rgba(70,60,48,.32)', 0, 1.75, 8, 0.04); for (const x of [0.7, 3.3, 4.7, 7.3]) for (const y of [0.7, 2.7]) R('rgba(84,72,58,.5)', x, y, 0.09, 0.09);
        runs(c, 8, 13, [[0.3, 13, 0.5, 6, 0.16], [2.4, 13, 0.3, 8, 0.13], [5.3, 13, 1, 4, 0.1], [6.9, 13, 0.4, 7, 0.16], [0.05, 3.45, 0.4, 2.8, 0.22], [3.8, 3.45, 0.5, 3, 0.2], [1.6, 3.45, 0.9, 1.5, 0.1], [6, 3.45, 0.6, 2.2, 0.14]], '52,38,28'); R('rgba(74,62,46,.26)', 0, 0, 8, 0.25); R('rgba(74,62,46,.12)', 0, 0.25, 8, 0.4);
      });
      L['Cook Pavilion'].g = 'gaps_cookbase';
    },

    build(k) {
      const { G, land, scene, box, rod, at, map } = k, h = land.height, floor = SC.baseOf(k), base = (n) => floor(map.buildings.find((b) => b.n === n)), rgb = (c, v = 1) => { const q = SC.tint(c); return [q.r * v, q.g * v, q.b * v]; };
      const beam = (list, a, b, w, d, col) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), M = new G.Matrix4().lookAt(new G.Vector3(...a), new G.Vector3(...b), new G.Vector3(0, 1, 0)); M.setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); list.push([box(w, d, L), col, M]); };
      const lay = (tex, order, fill, kind) => { const s = new SC.Soup(); fill(s); const g = SC.groundMaterial(tex, '#ffffff', true, kind); for (const part of SC.drape(s, land).tiles()) { const m = part.mesh(g); m.renderOrder = order; m.receiveShadow = true; m.name = 'gaps'; scene.add(m); } };
      const white = SC.canvasTexture(64, 64, (c, w, H) => { c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, w, H); const r = SC.rng(8); for (let i = 0; i < 260; i++) { const v = 205 + r() * 50; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(r() * w, r() * H, 2, 2); } });

      // The glass bridge: a flat concrete floor, white trim, tall single panes with the ceiling lights showing, on square columns with wide heads.
      { const [a, b] = BRIDGE, L = Math.hypot(b[0] - a[0], b[1] - a[1]), dir = Math.atan2(b[1] - a[1], b[0] - a[0]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, p = [], y0 = 4.5, n = 11, b0 = base('Hawks Championship Center');
        p.push([box(L, 0.5, 3), '#a49e92', at(0, y0, 0)], [box(L, 0.4, 3.3), '#dcdad2', at(0, y0 + 3.5, 0)], [box(L, 0.06, 3), '#6d6f70', at(0, y0 + 3.72, 0)]);
        for (let i = 1; i < 8; i++) p.push([box(0.06, 0.02, 2.9), '#6f6a60', at(-L / 2 + (L * i) / 8, y0 - 0.255, 0)]);
        for (const e of [-1, 1]) { p.push([box(L, 0.34, 0.14), '#dcdad2', at(0, y0 + 0.34, e * 1.46)], [box(L, 2.85, 0.05), '#5a6a72', at(0, y0 + 1.9, e * 1.41)], [box(L, 0.04, 0.16), '#8c8a84', at(0, y0 + 0.16, e * 1.46)]); for (let i = 0; i <= n; i++) p.push([box(0.1, 2.9, 0.14), '#dcdad2', at(-L / 2 + (L * i) / n, y0 + 1.9, e * 1.46)]); for (let i = 0; i < n; i++) p.push([box(1.1, 0.16, 0.02), '#d9cfa8', at(-L / 2 + (L * (i + 0.5)) / n, y0 + 2.85, e * 1.445)]); }
        k.add(p, x, y, dir, b0 - h(x, y)); for (const [u, v] of COLUMNS) { const top = b0 + y0 - 0.25 - h(u, v); k.add([[box(0.8, top + 0.4, 0.95), '#a9a396', at(0, top / 2 - 0.2, 0)], [box(0.95, 0.75, 3), '#b1ab9e', at(0, top - 0.37, 0)], [box(0.98, 0.05, 3.04), '#8e887c', at(0, top - 0.77, 0)]], u, v, dir); } }
      // On the practice hall's west wall: one white pair of doors with a stoop and a lamp, downpipes, a meter and a hose tap.
      { const b = base('Hawks Championship Center'), X = 282.3, put = (y, parts) => k.add(parts.map(([g, c, x, u, z]) => [g, c, at(x, u, z)]), X, y, 0, b - h(X, y));
        put(349, [[box(0.1, 2.35, 2), '#d9d5ca', -0.04, 1.2, 0], [box(0.12, 2.2, 0.86), '#e9e7e0', -0.06, 1.14, -0.45], [box(0.12, 2.2, 0.86), '#e9e7e0', -0.06, 1.14, 0.45], [box(0.08, 0.05, 0.16), '#3a3c3e', -0.14, 1.05, -0.12], [box(0.08, 0.05, 0.16), '#3a3c3e', -0.14, 1.05, 0.12], [box(1.9, 0.24, 2.7), '#bdb6a7', -0.9, -0.08, 0], [box(0.24, 0.2, 0.4), '#2d2f30', -0.12, 2.75, 0]]);
        for (const y of [292.6, 312, 331, 369, 383.4]) put(y, [[box(0.13, 8.1, 0.16), '#6f473d', -0.08, 4.1, 0], [box(0.26, 0.34, 0.36), '#6f473d', -0.12, 8.2, 0], ...[1.5, 4, 6.5].map((u) => [box(0.17, 0.05, 0.24), '#54352d', -0.08, u, 0]), [box(0.34, 0.13, 0.16), '#6f473d', -0.2, 0.12, 0]]);
        put(362, [[box(0.24, 0.9, 0.6), '#a9aca8', -0.13, 1.3, 0], [box(0.06, 1, 0.06), '#8d918e', -0.06, 0.4, 0.1], [rod(0.13, 0.13, 0.1, 10), '#c9ccca', -0.28, 1.45, 0]]); put(376, [[box(0.1, 0.12, 0.12), '#a08246', -0.08, 0.7, 0]]); }

      // Cook Pavilion's south west corner: a steel door, downpipes and a meter on the plain base.
      { const b = base('Cook Pavilion'), pipe = (x, y, d) => k.add([[box(0.14, 12.6, 0.17), '#8a5b4c', at(0.09, 6.3, 0)], [box(0.3, 0.36, 0.4), '#8a5b4c', at(0.14, 12.6, 0)], ...[2, 5, 8, 11].map((u) => [box(0.17, 0.05, 0.26), '#6a4438', at(0.09, u, 0)])], x, y, d, b - h(x, y)), S = Math.PI / 2;
        pipe(485.75, 386, Math.PI); pipe(485.75, 404, Math.PI); pipe(485.75, 422, Math.PI); pipe(490.2, 433.3, S);
        k.add([[box(0.08, 2.3, 1.2), '#b8ae9a', at(0.03, 1.15, 0)], [box(0.1, 2.12, 0.98), '#8d8272', at(0.05, 1.08, 0)], [box(0.1, 0.05, 0.16), '#2e2f30', at(0.12, 1.02, 0.34)], [box(1.3, 0.12, 1.9), '#bab3a4', at(0.65, 0.02, 0)], [box(0.22, 0.18, 0.36), '#2e2f30', at(0.12, 2.6, 0)]], 497.2, 433.3, S, b - h(497.2, 434.4));
        k.add([[box(0.26, 1.1, 0.7), '#9da19d', at(0.13, 1.35, 0)], [box(0.3, 0.7, 0.5), '#8b8f8c', at(0.15, 1.2, 0.8)], [box(0.07, 1.1, 0.07), '#7d817e', at(0.06, 0.5, 0.05)], [box(0.07, 1, 0.07), '#7d817e', at(0.06, 0.4, 0.8)]], 485.75, 429, Math.PI, b - h(485, 429)); }

      // The sand: raked and trodden, darker and packed by the nets, piled a little at the boards.
      const sand = SC.canvasTexture(1024, 1024, function* (c, w) {
        c.fillStyle = '#dccfb4'; c.fillRect(0, 0, w, w); const r = SC.rng(31), wrap = (x, y, f) => { for (const i of [-w, 0, w]) for (const j of [-w, 0, w]) if (x + i > -90 && x + i < w + 90 && y + j > -90 && y + j < w + 90) { c.save(); c.translate(x + i, y + j); f(); c.restore(); } };
        for (let i = 0; i < 70; i++) { if (i % 20 === 19) yield; const R = 40 + r() * 50, dark = r() < 0.5; wrap(r() * w, r() * w, () => { const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, dark ? 'rgba(168,146,112,.16)' : 'rgba(246,238,220,.2)'); g.addColorStop(1, 'rgba(200,180,150,0)'); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); }); }
        for (let i = 0; i < 15000; i++) { if (i % 3000 === 2999) yield; c.fillStyle = ['rgba(120,98,70,.3)', 'rgba(250,244,230,.4)', 'rgba(158,134,100,.3)'][i % 3]; c.fillRect(r() * w, r() * w, 1.6, 1.6); }
        // A bare foot is a soft hollow: shade on one lip, light on the other. People walk in lines, left and right.
        const foot = (x, y, a, v) => wrap(x, y, () => { c.rotate(a); for (const [ox, oy, col] of [[-2.4, -2.4, `rgba(96,74,48,${0.34 * v})`], [2.4, 2.4, `rgba(255,250,238,${0.5 * v})`], [0, 0, `rgba(176,152,116,${0.55 * v})`]]) { c.fillStyle = col; c.beginPath(); c.ellipse(ox + 7, oy, 11, 7.4, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(ox - 10, oy, 7, 6, 0, 0, 7); c.fill(); } });
        for (let k = 0; k < 26; k++) { if (k % 9 === 8) yield; let x = r() * w, y = r() * w, a = r() * 6.28; const n = 6 + r() * 12; for (let i = 0; i < n; i++) { const e = i % 2 ? 1 : -1; foot(x - Math.sin(a) * 13 * e, y + Math.cos(a) * 13 * e, a + e * 0.14, 0.5 + r() * 0.5); x += Math.cos(a) * 66; y += Math.sin(a) * 66; a += (r() - 0.5) * 0.35; } }
        for (let i = 0; i < 150; i++) foot(r() * w, r() * w, r() * 6.28, 0.35 + r() * 0.5);
      });
      const [X0, Y0, X1, Y1] = SAND, blob = (x, y, u, v, n = 20) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283, q = 1 + Math.sin(a * 3 + x) * 0.09 + Math.sin(a * 5 + y) * 0.06; return [x + Math.cos(a) * u * q, y + Math.sin(a) * v * q]; });
      lay(sand, -18.7, (s) => { for (const [a, b, c, d] of [SAND, ...OLD]) s.flat([[[a, b], [c, b], [c, d], [a, d]]], 0, 8, rgb('#e6dcc6')); });
      const stain = SC.canvasTexture(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(122,98,68,.34)'); g.addColorStop(0.6, 'rgba(122,98,68,.2)'); g.addColorStop(1, 'rgba(122,98,68,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }, false);
      { const s = new SC.Soup(), spot = (x, y, u, v) => { const q = (a, b) => [x + a * u, h(x + a * u, y + b * v) + 0.03, y + b * v]; s.quad(q(-1, 1), q(1, 1), q(1, -1), q(-1, -1), [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], [1, 1, 1]); }; for (const [a, b, c, d] of OLD) { spot((a + c) / 2, (b + d) / 2, 4.2, 1.5); spot((a + c) / 2 - 1, b + 4, 2.4, 2); spot((a + c) / 2 + 1, d - 4.4, 2.2, 2.2); } for (const [x, y] of NETS) { spot(x, y, 5.6, 1.7); for (const e of [-1, 1]) { spot(x - 1.6, y + e * 4.6, 2.6, 2.1); spot(x + 2.4, y + e * 6.2, 2.1, 1.7); } } const m = s.mesh(new G.MeshLambertMaterial({ map: stain, transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -20 })); m.renderOrder = -18.4; m.receiveShadow = true; scene.add(m); }
      // Grey boards round it, broken where the walk comes in, sand washed over them in places. Blue tape marks the courts.
      for (const p of [[[X0, Y0], [1062.4, Y0]], [[1066.6, Y0], [X1, Y0]], [[X1, Y0], [X1, Y1]], [[X1, Y1], [X0, Y1]], [[X0, Y1], [X0, Y0]], ...OLD.flatMap(([a, b, c, d]) => [[[a, b], [c, b]], [[c, b], [c, d]], [[c, d], [a, d]], [[a, d], [a, b]]])]) { const [a, b] = p, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 3); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; k.add([[box(L / n - 0.02, 0.36, 0.12), ['#8d8069', '#978a73', '#857862'][i % 3], at(0, 0.02 + ((i * 7) % 3) * 0.012, 0)]], x, y, Math.atan2(b[1] - a[1], b[0] - a[0])); } }
      lay(white, -18.45, (s) => { for (const [x, y] of NETS) for (const p of [[[x - 4, y - 8], [x + 4, y - 8]], [[x + 4, y - 8], [x + 4, y + 8]], [[x + 4, y + 8], [x - 4, y + 8]], [[x - 4, y + 8], [x - 4, y - 8]]]) s.ribbon(p, 0.06, 2, rgb('#4a6c93')); }, 'paint');
      // Nets with a slack top cord, on padded steel posts.
      const mesh = SC.canvasTexture(64, 64, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = '#2c2d2c'; c.lineWidth = 3; for (let i = 0; i <= w; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, w); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }), netMat = new G.MeshLambertMaterial({ map: mesh, transparent: true, alphaTest: 0.15, side: G.DoubleSide, vertexColors: true }), nets = new SC.Soup(), tape = [];
      for (const [x, y] of NETS) { const n = 10, g = h(x, y), sag = (u) => -0.09 * Math.sin(u * Math.PI); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, xa = x - HALF + 0.3 + a * (HALF * 2 - 0.6), xb = x - HALF + 0.3 + b * (HALF * 2 - 0.6), ta = g + 2.4 + sag(a), tb = g + 2.4 + sag(b); nets.quad([xa, ta - 0.95, y], [xb, tb - 0.95, y], [xb, tb, y], [xa, ta, y], [0, 0, 1], [[a * 24, 0], [b * 24, 0], [b * 24, 2.4], [a * 24, 2.4]], [1, 1, 1]); beam(tape, [xa, ta, y], [xb, tb, y], 0.05, 0.08, '#e6e3d8'); beam(tape, [xa, ta - 0.95, y], [xb, tb - 0.95, y], 0.04, 0.05, '#d8d4c6'); }
        for (const e of [-HALF, HALF]) k.add([[rod(0.055, 0.055, 2.6, 8), '#7f8486', at(0, 1.3, 0)], [rod(0.13, 0.13, 1.7, 10), '#3f4a55', at(0, 0.95, 0)]], x + e, y); }
      scene.add(nets.mesh(netMat)); { const g = SC.fuse(tape), m = new G.Mesh(g, new G.MeshLambertMaterial({ vertexColors: true })); scene.add(m); }

      // A small grey shed with a white framed window, by the walk between the courts.
      k.add([[box(2.4, 2.2, 2), '#8d9396', at(0, 1.1, 0)], ...[-0.8, -0.4, 0, 0.4, 0.8].map((z) => [box(2.44, 2.2, 0.02), '#7c8285', at(0, 1.1, z)]), [box(2.9, 0.09, 1.34), '#5c5f61', at(0, 2.5, 0.58, 0.5)], [box(2.9, 0.09, 1.34), '#5c5f61', at(0, 2.5, -0.58, -0.5)], [box(2.38, 0.5, 0.7), '#8d9396', at(0, 2.35, 0)], [box(0.06, 0.8, 0.8), '#e9e7e0', at(1.22, 1.35, -0.4)], [box(0.08, 0.64, 0.64), '#34444d', at(1.22, 1.35, -0.4)], [box(0.06, 1.8, 0.8), '#6f7578', at(1.22, 0.95, 0.5)]], 1044.6, 330.2);
      // Two tall poles, four floodlights each, turned to the courts.
      for (const [x, y, d] of LIGHTS) k.add([[rod(0.1, 0.19, 12, 10), '#9a9fa1', at(0, 6, 0)], [rod(0.32, 0.32, 0.7, 12), '#b9b4a8', at(0, 0.3, 0)], [box(0.12, 0.12, 3), '#8b9092', at(0, 11.8, 0)], ...[-1.3, -0.45, 0.45, 1.3].flatMap((z) => [[box(0.42, 0.34, 0.56), '#6f7476', at(0.28, 11.7, z, 0, 0, -0.6)], [box(0.05, 0.28, 0.48), '#dfe3e2', at(0.47, 11.57, z, 0, 0, -0.6)]])], x, y, d);
      // Yellow lines and wheel stops for the cars.
      lay(white, -18.5, (s) => { for (let i = 0; i <= 18; i++) { const y = 306.2 + (i - 0.5) * STALL; if (y < 356.8) s.ribbon([[1031, y], [1036, y]], 0.1, 2, rgb('#c9a24a')); } for (const i of [14, 15]) for (let j = 0; j < 5; j++) { const y = 306.2 + (i - 0.5) * STALL; if (i === 14) s.ribbon([[1031.2 + j, y], [1031.9 + j, y + STALL]], 0.1, 2, rgb('#c9a24a')); } }, 'paint');
      for (let i = 0; i < 18; i++) if (i !== 14) k.add([[box(0.16, 0.14, 1.8), i % 5 ? '#bdb7a9' : '#aaa496', at(0, 0.07, ((i * 5) % 3) * 0.05)]], 1035.9, 306.2 + i * STALL);
    },
  });

  // Vine Street and the plain walls beside the walks. The Courtyards' row of cars faces the walk over a shrub bed.
  const ROW = [[957.4, 0.2, 0.6], [960.1, 0.7, 0.1], [962.9, 0.45, 0.9], [968.3, 0.1, 0.35], [971, 0.85, 0.02], [973.8, 0.3, 0.5], [976.5, 0.6, 0.75], [982, 0.05, 0.15], [984.7, 0.5, 0.45], [987.4, 0.9, 0.85], [992.9, 0.25, 0.05], [995.6, 0.75, 0.55]];
  // Walkers' signs on Vine: x, y, facing. Street lights on the south side: x. Yellow posts on the ends of the median.
  const WALKERS = [[1036.6, 556.3, 0], [1011.8, 575.3, Math.PI], [1143.9, 551.8, 0], [1137.2, 573.4, Math.PI]], COBRA = [948, 1049.5, 1086, 1176], POSTS = [[1037.4, 564.9], [1011.6, 564.4], [1096, 564.8]], PLANT = [751.5, 591, 761.5, 613];
  SC.area({
    map: 'city',
    change(map, t) {
      t.ground('parking', [[955.6, 577.4], [1000.4, 577.4], [1000.4, 587.9], [955.6, 587.9]]); t.noThings(954, 574, 1002, 589); t.noTrees(955, 576, 1001, 589); for (const [x, q, v] of ROW) car(map, t, x, 580.3, q > 0.8 ? Math.PI / 2 : -Math.PI / 2, q, v);
      t.ground('mulch', [[955.6, 575.3], [1000.4, 575.3], [1000.4, 577.4], [955.6, 577.4]]); for (let i = 0; i < 30; i++) if (i % 8 !== 5) t.plant(956.6 + i * 1.47, 576.3 + (i % 3) * 0.12, i % 5 ? 'shrub' : 'juniper', 0.62 + (i % 4) * 0.05, 0.62 + (i % 3) * 0.1);
      // The thin evergreens on the island in the lot north of W Street, grown to a fuller shape.
      t.noTrees(723, 303, 726.4, 319); for (const [y, q, v] of [[305, 1.5, 5.2], [311.6, 1.7, 6.6], [318, 1.9, 7.8]]) t.tree(724.4, y, 'spruce', q, v);
      // Teachers College Hall's porch on Vine: a bark bed with dry grasses beside the walk, and a hoop rack against the plain wall.
      t.ground('mulch', [[680.2, 534.6], [685.2, 534.6], [685.2, 541], [681, 543.4], [680.2, 542]]); for (const [x, y, q] of [[681.4, 536.6, 0.5], [683.6, 537.4, 0.6], [682, 539.4, 0.45], [684.2, 540.2, 0.55], [681.6, 541.8, 0.4]]) t.plant(x, y, 'prairie', q, q * 1.1);
      for (const [x, y] of WALKERS) t.solid(x, y, 0.15); for (const x of COBRA) t.solid(x, 575.2, 0.25);
      // Low green cover along the foot of the walled yard and of the deck by Bessey, clear of their doors.
      const [x0, y0, x1, y1] = PLANT; t.ground('mulch', [[x0 - 1.4, y0 - 1.4], [x1 + 1.4, y0 - 1.4], [x1 + 1.4, y1 + 1.4], [x0 - 1.4, y1 + 1.4]]);
      for (let y = y0; y < y1; y += 1.15) for (const x of [x0 - 0.75, x1 + 0.75]) if (x > x0 || y < 600.6 || y > 604.4) t.plant(x + Math.sin(y * 3) * 0.12, y, Math.sin(y * 2.3) > 0.4 ? 'prairie' : 'juniper', 0.6, 0.55 + Math.sin(y * 5) * 0.12); for (let x = x0; x < x1; x += 1.2) for (const y of [y0 - 0.7, y1 + 0.7]) t.plant(x + 0.4, y, 'juniper', 0.6, 0.5);
    },
    build(k) {
      const { G, land, scene, box, rod, at } = k, h = land.height;
      // Rain marks laid over plain walls: faded streaks from the top edge down, green grime at the foot. The picture repeats every eight metres.
      const tex = SC.canvasTexture(512, 256, (c, w, H) => { c.clearRect(0, 0, w, H); const r = SC.rng(77); for (let i = 0; i < 46; i++) { const x = r() * w, q = 3 + r() * r() * 34, L = H * (0.25 + r() * 0.75), a = 0.05 + r() * 0.17; for (const o of [0, -w]) { const g = c.createLinearGradient(0, 0, 0, L); g.addColorStop(0, `rgba(46,38,28,${a})`); g.addColorStop(0.3, `rgba(46,38,28,${a * 0.6})`); g.addColorStop(1, 'rgba(46,38,28,0)'); c.fillStyle = g; c.fillRect(x + o, 0, q, L); c.fillRect(x + o + q * 0.3, 0, q * 0.4, L * 0.8); } } const g = c.createLinearGradient(0, H * 0.8, 0, H); g.addColorStop(0, 'rgba(66,64,42,0)'); g.addColorStop(1, 'rgba(66,64,42,.3)'); c.fillStyle = g; c.fillRect(0, H * 0.8, w, H); }), s = new SC.Soup();
      const wear = (a, b, y0, y1, shift = 0) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L, 0, (b[0] - a[0]) / L], u = shift, v = shift + L / 8, o = 0.025; s.quad([a[0] + n[0] * o, y0, a[1] + n[2] * o], [b[0] + n[0] * o, y0, b[1] + n[2] * o], [b[0] + n[0] * o, y1, b[1] + n[2] * o], [a[0] + n[0] * o, y1, a[1] + n[2] * o], n, [[u, 0], [v, 0], [v, 1], [u, 1]], [1, 1, 1]); };
      { const [x0, y0, x1, y1] = PLANT, b = h((x0 + x1) / 2, (y0 + y1) / 2), P = [[x0, y1], [x1, y1], [x1, y0], [x0, y0]]; P.forEach((p, i) => { const q = P[(i + 1) % 4]; wear(p, q, b - 1, b + 4.22, i * 0.37);
          // Joints between the poured panels, with the round marks of the form ties.
          const L = Math.hypot(q[0] - p[0], q[1] - p[1]), d = Math.atan2(q[1] - p[1], q[0] - p[0]), n = Math.round(L / 2.75), parts = [[box(L, 0.035, 0.03), '#7f786c', at(0, 1.6, 0)]]; for (let j = 1; j < n; j++) parts.push([box(0.04, 5.2, 0.03), '#7f786c', at(-L / 2 + (L * j) / n, 1.65, 0)]); for (let j = 0; j < n; j++) for (const e of [-0.8, 0.8]) for (const z of [0.7, 2.5, 3.6]) parts.push([box(0.08, 0.08, 0.03), '#8a8376', at(-L / 2 + (L * (j + 0.5)) / n + e, z, 0)]); k.add(parts, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, d, b - h((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)); });
        // Two louvred vents and a pair of steel doors toward the walk.
        const vent = (y, z, w, tall) => { const p = [[box(0.08, tall + 0.16, w + 0.16), '#6d685e', at(-0.03, z, 0)]]; for (let i = 0; i * 0.16 < tall; i++) p.push([box(0.12, 0.05, w), '#9d978a', at(-0.07, z - tall / 2 + 0.08 + i * 0.16, 0, 0, 0, 0.5)]); k.add(p, x0, y, 0, b - h(x0, y)); }; vent(595.4, 2.7, 1.9, 1.3); vent(609, 2.7, 1.9, 1.3);
        k.add([[box(0.08, 2.5, 2.3), '#6b665c', at(-0.03, 1.2, 0)], [box(0.1, 2.35, 1.03), '#7f7a6e', at(-0.06, 1.18, -0.54)], [box(0.1, 2.35, 1.03), '#7f7a6e', at(-0.06, 1.18, 0.54)], [box(0.1, 0.05, 0.18), '#2f3133', at(-0.13, 1.05, -0.16)], [box(0.1, 0.05, 0.18), '#2f3133', at(-0.13, 1.05, 0.16)], [box(0.2, 0.18, 0.4), '#2f3133', at(-0.1, 2.75, 0)], [box(1.5, 0.12, 2.9), '#bdb6a8', at(-0.75, 0.02, 0)]], x0, 602.5, 0, b - h(x0, 602.5)); }
      // The deck by Bessey: drip marks under its ledge and slats on its two doors.
      { const [x0, y0, x1, y1] = [443, 630, 469.5, 646.4], b = h((x0 + x1) / 2, (y0 + y1) / 2), P = [[x1, y0], [x0, y0], [x0, y1]]; wear([x1, y0 - 0.03], [x0, y0 - 0.03], b - 0.6, b + 2.75, 0.2); wear(P[1], P[2], b - 0.6, b + 2.75, 0.6); wear([x1, y1], [x1, y0], b - 0.6, b + 2.75, 0.9);
        for (const e of [-1, 1]) { const p = []; for (let i = 0; i < 13; i++) for (const q of [-0.47, 0.47]) p.push([box(0.8, 0.05, 0.05), i % 2 ? '#6d5849' : '#66513f', at(q, 0.3 + i * 0.145, -0.07, 0.5)]); p.push([box(0.05, 0.16, 0.06), '#1f1a16', at(0.1, 1.1, -0.1)]); const x = (x0 + x1) / 2 + e * 6.6; k.add(p, x, y0, 0, b - h(x, y0)); }
        // Board marks from the timber forms.
        const p = []; for (let i = 1; i < 13; i++) p.push([box(x1 - x0, 0.012, 0.02), i % 3 ? '#aca699' : '#9d968a', at(0, i * 0.215, 0)]); k.add(p, (x0 + x1) / 2, y0, 0, b - h((x0 + x1) / 2, y0)); }
      const m = s.mesh(new G.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })); m.receiveShadow = true; m.name = 'gaps'; scene.add(m);

      // Yellow signs with a walking figure, over a small arrow plate.
      const sign = SC.canvasTexture(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.save(); c.translate(128, 96); c.rotate(Math.PI / 4); c.fillStyle = '#1d1e1a'; c.fillRect(-66, -66, 132, 132); c.fillStyle = '#c9d42c'; c.fillRect(-62, -62, 124, 124); c.restore(); c.fillStyle = '#1d1e1a'; c.beginPath(); c.arc(130, 46, 9, 0, 7); c.fill(); c.strokeStyle = '#1d1e1a'; c.lineCap = 'round'; for (const [w, ...p] of [[15, 130, 66, 128, 98], [9, 128, 100, 112, 138], [9, 128, 100, 140, 118, 146, 140], [7, 130, 66, 110, 84, 104, 98], [7, 130, 66, 148, 82, 156, 92]]) { c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); } c.fillStyle = '#c9d42c'; c.fillRect(84, 200, 88, 46); c.lineWidth = 8; c.beginPath(); c.moveTo(154, 212); c.lineTo(112, 236); c.moveTo(112, 220); c.lineTo(110, 237); c.lineTo(128, 236); c.stroke(); }, false);
      const board = new SC.Soup(); for (const [x, y, d] of WALKERS) { const g = h(x, y), c = Math.cos(d), q = Math.sin(d), w = 0.62, X = x + c * 0.05, Y = y + q * 0.05; board.quad([X + q * w, g + 2, Y - c * w], [X - q * w, g + 2, Y + c * w], [X - q * w, g + 3.24, Y + c * w], [X + q * w, g + 3.24, Y - c * w], [c, 0, q], [[1, 0], [0, 0], [0, 1], [1, 1]], [1, 1, 1]); k.add([[box(0.05, 3.2, 0.05), '#8f9493', at(0, 1.6, 0)], [box(0.02, 0.88, 0.88), '#a3a7a5', at(0.03, 2.78, 0, Math.PI / 4)], [box(0.02, 0.24, 0.44), '#a3a7a5', at(0.03, 2.16, 0)]], x, y, d); }
      { const g = board.mesh(new G.MeshLambertMaterial({ map: sign, alphaTest: 0.5, vertexColors: true, side: G.FrontSide })); scene.add(g); }
      // Teachers College Hall: a shallow brick arch over a pair of glass doors, set in the dark porch between the stone piers.
      { const b = SC.baseOf(k)(k.map.buildings.find((q) => q.n === 'Teachers College Hall')), p = [[box(2.3, 2.75, 0.05), '#4a4640', at(0, 1.38, 0)]], X = 677.2, Y = 538.58; for (const e of [-0.56, 0.56]) p.push([box(0.98, 2.2, 0.08), '#8d877a', at(e, 1.12, 0.02)], [box(0.76, 1.86, 0.1), '#2d3a40', at(e, 1.2, 0.03)], [box(0.04, 0.5, 0.08), '#c6c8c4', at(e * 0.24, 1.05, 0.1)]); p.push([box(2.1, 0.36, 0.1), '#5b6d73', at(0, 2.48, 0.02)], [box(0.05, 0.36, 0.12), '#8d877a', at(0, 2.48, 0.03)]);
        p.push([box(2.7, 1.5, 0.06), '#8f6757', at(0, 3.5, -0.01)]); for (let i = -5; i <= 5; i++) p.push([box(0.27, 0.42, 0.14), i % 2 ? '#74503f' : '#7f5747', at(i * 0.245, 3.12 - i * i * 0.013, 0.02, 0, 0, -i * 0.05)]); k.add(p, X, Y, 0, b - h(X, Y)); }
      // Street lights: a tapered steel pole, a long bowed arm on a brace, and a flat lamp head over the road.
      for (const x of COBRA) { const p = [[rod(0.075, 0.13, 9, 10), '#8c9294', at(0, 4.5, 0)], [rod(0.24, 0.24, 0.25, 10), '#a9a598', at(0, 0.08, 0)], [box(0.62, 0.13, 0.26), '#5d6264', at(0, 9.45, -3.1)], [box(0.42, 0.03, 0.2), '#d8d6c6', at(0, 9.37, -3.15)]]; let z = 0, y = 8.7; for (const [u, v] of [[-0.8, 9.05], [-1.7, 9.33], [-2.9, 9.48]]) { const L = Math.hypot(u - z, v - y); p.push([box(0.07, 0.07, L + 0.05), '#8c9294', at(0, (y + v) / 2, (z + u) / 2, Math.atan2(v - y, -(u - z)))]); z = u; y = v; } p.push([box(0.04, 0.04, 1.75), '#8c9294', at(0, 8.75, -0.85, 0.42)]); k.add(p, x, 575.2); }
      for (const [x, y] of POSTS) k.add([[rod(0.05, 0.06, 1, 8), '#d2a52c', at(0, 0.62, 0)], [rod(0.056, 0.056, 0.12, 8), '#e8e6dc', at(0, 0.9, 0)], [rod(0.056, 0.056, 0.12, 8), '#e8e6dc', at(0, 0.7, 0)]], x, y);
      // Yellow lines between the cars, and the grey meter cabinet by the field.
      k.add([[box(1.6, 1.3, 0.7), '#8d938f', at(0, 0.65, 0)], [box(1.7, 0.06, 0.8), '#787e7a', at(0, 1.32, 0)], [box(0.03, 1.1, 0.72), '#747a76', at(0, 0.65, 0)]], 1118, 575.2);
    },
  });
})((globalThis.SC = globalThis.SC || {}));
