// The north of City Campus: Vine Street up to Salt Creek Roadway and Antelope Valley Parkway.
(function (SC) {
  'use strict';
  // A line moved sideways by d metres (to the right of the way it runs), and points spaced along a line.
  const off = (p, d) => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - ((b[1] - a[1]) / L) * d, q[1] + ((b[0] - a[0]) / L) * d]; });
  const baseOf = (k) => (b) => { const d = k.map.dests.concat(k.map.homes).find((q) => q.n === b.n && SC.bounds(b.o).every((v, i) => (i < 2 ? v - 4 < [q.x, q.y][i] : v + 4 > [q.x, q.y][i - 2]))); if (b.sill) return b.sill; if (d) return k.land.height(d.x, d.y); const s = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [k.land.height(...a), k.land.height((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; }); return Math.min(...s) * 0.6 + (s.reduce((q, v) => q + v) / s.length) * 0.4; };
  SC.baseOf = baseOf;
  const along = (p, gap) => { const out = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap)); for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); } return out; };

  // The Parkway stands on a precast wall that runs out as the land comes up to it: x, y, height.
  const RETAIN = [[857.5, -28, 2.5], [862, -19, 2.5], [868, -6, 2.5], [877, 12, 2.4], [886.8, 30, 2.3], [897.8, 50, 2.1], [914.6, 80, 1.7], [933.6, 107, 1.1], [945.6, 125, 0.5]];
  const SOUTH = off([[645, 21.5], [671, 5], [715, -23], [764, -57], [814, -88]], 7.7), NORTH = off([[612, 25.5], [631, 13], [671, -16], [714, -45], [755, -72], [812, -107]], -8);
  // The creek in its grass channel, between the Parkway and the trail.
  const CREEK = [[905, -50], [913, -10], [928, 22], [950, 52], [975, 85], [1000, 117], [1024, 150], [1046, 182], [1062, 205]];
  // Wooden poles, each list carrying one run of wires.
  const POLES = [[296, 334, 372, 410, 448, 486, 524].map((y) => [y < 350 ? 879.5 : 876.6, y]), [62, 97, 131, 168, 206, 242, 268].map((y) => [897.6, y]), [246, 284, 322, 360, 398, 432].map((y) => [620.4, y]), [720, 756, 792, 828, 864].map((x) => [x, 360.6])];
  const STEEL = [[676, 21], [741.2, -20.8], [806, -58.2]], BOXES = [[874.4, 472], [874.4, 475.4], [630.8, 66], [1092.6, 550.8]];
  const W16 = [[890, 552], [889.5, 504], [890, 364], [890, 281]], V14 = [[627, 552], [627, 464], [626, 453], [626, 439], [627, 353], [627, 205], [626, 112]];
  const VN = [[889, 560], [902, 561], [1024, 562], [1065, 563], [1094, 565]], VS = [[889, 567], [1024, 567], [1071, 569], [1094, 566]];
  const MEDIAN = [[[900, 564.1], [1014, 564.5]], [[1034, 564.7], [1068, 566], [1082, 566]]], SCOTT = { x: 911, y0: 432.8, y1: 475.2 };

  SC.area({
    map: 'city',
    change(map, t) {
      // Young trees and open lawn where the survey has big ones: the Village front, the way to Kiewit Hall, the Coliseum steps, the creek.
      t.noTrees(876, 172, 881, 214); for (const [y, k, h] of [[170, 'linden', 4.6], [184, 'elm', 6], [205, 'linden', 5.4]]) t.tree(877.5, y, k, h * 0.3, h);
      t.noTrees(960, 553, 1006, 557); t.noTrees(990, 546, 998, 550); t.noTrees(495, 533, 536, 541); t.noTrees(902, 430, 911, 474); t.noTrees(930, 291, 935, 295); t.tree(938, 293.4, 'linden', 1.9, 6.5);
      t.noTrees(1121, 517, 1124, 523); t.tree(1122.4, 520, 'linden', 3.4, 9); t.noTrees(1046, 404, 1053, 420); t.tree(1050, 407, 'linden', 3, 7.4); t.tree(1050, 416, 'linden', 3, 7); t.noTrees(884, -14, 930, 72); t.noTrees(945, 100, 962, 120);
      for (const x of [1046, 1064, 1082, 1108]) t.tree(x, 553.5, 'locust', 0.8, 3.4);
      for (const [x, y] of [[874, 6], [871.5, 1.5], [877, 11]]) t.tree(x, y, 'spruce', 1.5, 4.4);
      // Nobody parks at the kerb on these streets.
      t.noThings(882.6, 275, 884.6, 556); t.noThings(895.4, 275, 897.4, 556); t.noThings(619.4, 100, 621.4, 560); t.noThings(632.6, 100, 634.6, 560); t.noThings(640, 555.8, 1130, 558.4); t.noThings(640, 568.2, 1130, 571.4);
      t.noThings(1074, 545, 1112, 559); t.noThings(900, 430, 911, 480); t.noThings(1006, 372, 1040, 474);
      for (const w of map.ways) if (w.k === 'service' && w.w === 5 && w.p[0][0] === 890 && w.p[0][1] === 281) w.w = 8.8;
      // The mulched mall north of Kiewit Hall, beds along the walls, and the paver strip by the 14th Street kerb.
      map.areas = map.areas.filter((a) => !(a.k === 'lawn' && a.p[0][0] > 1005 && a.p[0][0] < 1038 && a.p[0][1] > 375 && a.p[0][1] < 480));
      t.ground('mulch', [[1025.5, 379], [1033, 379], [1034, 472], [1014, 472], [1014, 462], [1021, 412]]); t.ground('bricks', [[619.7, 446], [621.4, 446], [621.4, 556], [619.7, 556]]);
      t.ground('paved', [[574.8, 442.6], [585, 442.6], [585, 452], [574.8, 452]]); t.ground('mulch', [[493, 530.6], [503, 530.6], [503, 534], [493, 534]]); t.ground('mulch', [[533, 530.6], [543, 530.6], [543, 534], [533, 534]]); t.ground('paved', [[503.5, 529], [532.5, 529], [532.5, 543], [503.5, 543]]);
      t.fillBed(494, 531.4, 502, 533.4, 'yew', 0.55, 0.8); t.fillBed(534, 531.4, 542, 533.4, 'yew', 0.55, 0.8);
      t.ground('mulch', [[1036, 549.2], [1057, 549.2], [1057, 551.6], [1036, 551.6]]); t.fillBed(1037, 549.8, 1056, 551, 'prairie', 0.5, 0.6, 1.5);
      t.row([[877.4, 302], [877.4, 330]], 'juniper', 1, 0.6, 1.8); t.row([[1052, 283.5], [1060, 285]], 'juniper', 1.2, 0.6);
      for (const s of [-1, 1]) for (const [x, y] of along(off(CREEK, s * 3.4), 4.5)) t.plant(x, y, 'prairie', 1, 0.9);
      // Things to bump into.
      for (let i = 1; i < RETAIN.length; i++) t.solidLine(RETAIN[i - 1], RETAIN[i]); for (let i = 1; i < SOUTH.length; i++) t.solidLine(SOUTH[i - 1], SOUTH[i]);
      for (const run of POLES) for (const [x, y] of run) t.solid(x, y, 0.2); for (const [x, y] of STEEL) t.solid(x, y, 0.5); for (const [x, y] of BOXES) t.solid(x, y, 1);
      t.solidLine([903.2, 435], [903.2, 473]); t.solidLine([903.2, 435], [909, 435]); t.solidLine([903.2, 473], [909, 473]);

      for (const [x, y] of [[1031, 263.4], [1070, 224.4], [1091.6, 260.4], [1032, 287]]) t.solid(x, y, 0.25);
    },

    looks() {
      const S = 256, W = SC.WALL, r = W.rect, F = SC.FACADES, L = SC.LOOKS_MORE, DARK = ['#5d6d74', '#29343a', '#12181c'], SKY = ['#86a9c4', '#426687', '#223f58'], PALE = '#dcdcd8', BROWN = '#8a6558', CREAM = '#d9d0bc';
      const poly = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); c.fill(); };
      // Flat clay colour with quiet joints, the way brick reads from across a street.
      const quiet = (col) => W.brick(col, W.shade(col, 1.12).replace(/rgb\((.*)\)/, (_, v) => '#' + v.split(',').map((q) => (+q).toString(16).padStart(2, '0')).join('')));
      const front = (m, bay, floor, wall, draw, fit) => ({ map: m, bay, floor, fit, wall, draw });
      Object.assign(F, {
        north_neb: front(BROWN, 5, 4.6, quiet(BROWN), (c) => { for (const x of [52, 142]) { W.win(c, x, 66, 54, 118, { c: 1, r: 2, frame: '#1f2224', edge: 4, glass: DARK }); r(c, W.shade(BROWN, 0.82), x - 3, 184, 60, 5); } r(c, W.shade(BROWN, 0.9), 0, 0, 3, S); }),
        north_nebbase: front(BROWN, 5, 4.6, quiet(BROWN), (c) => { W.win(c, 30, 60, 196, 126, { c: 6, r: 4, frame: '#1f2224', edge: 4, bar: 3, glass: DARK }); r(c, '#a99d8b', 0, 236, S, 20); }),
        north_scott: front('#775347', 2.36, 17, quiet('#84594b'), (c) => { r(c, CREAM, 0, 0, S, 26); r(c, '#aaa18e', 0, 24, S, 3); r(c, '#d2c9b5', 66, 27, 124, 24); W.win(c, 72, 51, 112, 180, { c: 1, r: 7, frame: '#24272a', edge: 4, bar: 2, glass: ['#7d939f', '#33444d', '#141b20'] }); }, true),
        north_abel: front('#cfccc0', 3.6, 3, W.smooth('#d3d0c5', 0), (c) => { poly(c, '#c1beb2', 0, 0, 54, 86, 54, 214, 0, 256); poly(c, '#dedbd1', 256, 0, 202, 86, 202, 214, 256, 256); r(c, '#aeaba0', 0, 0, 3, S); r(c, '#b7b4a8', 0, 253, S, 3); W.win(c, 60, 92, 136, 118, { c: 2, r: 1, frame: '#eceae2', edge: 8, bar: 7, glass: DARK }); }),
        north_sandoz: front('#dedace', 3.6, 3, W.smooth('#e3dfd3', 0), (c) => { poly(c, '#d2cec1', 0, 0, 54, 86, 54, 214, 0, 256); poly(c, '#ece9de', 256, 0, 202, 86, 202, 214, 256, 256); r(c, '#bebaad', 0, 0, 3, S); r(c, '#c8c4b7', 0, 253, S, 3); W.win(c, 60, 92, 136, 118, { c: 2, r: 1, frame: '#f3f1ea', edge: 8, bar: 7, glass: DARK }); }),
        north_kiewit: front('#5f7d96', 6, 4.6, W.smooth('#5f7d96', 0), (c) => { W.win(c, 0, 0, S, S, { c: 1, r: 1, frame: '#33424d', edge: 0, glass: SKY }); let x = 0; for (const w of [9, 17, 9, 26, 13, 13, 30, 9, 21, 13, 26, 9, 17, 22, 22]) { r(c, '#93abc0', x, 0, 1.6, S); x += w; } r(c, '#2d3e4c', 0, 236, S, 9); r(c, '#6f8ba3', 0, 128, S, 1.5); }),
        north_oth: front(BROWN, 5.4, 5.8, quiet('#8c6251'), (c) => { for (const x of [66, 136]) W.win(c, x, 128, 56, 98, { c: 1, r: 2, frame: '#3a3c3e', edge: 4, glass: DARK }); r(c, CREAM, 122, 124, 14, 106); r(c, CREAM, 58, 226, 142, 30); }),
        north_navy: front('#987062', 5, 5.6, quiet('#987062'), (c) => { r(c, W.shade('#987062', 1.06), 0, 0, 30, S); r(c, W.shade('#987062', 0.75), 30, 60, 4, 160); W.win(c, 44, 66, 184, 138, { c: 6, r: 4, frame: '#23282a', edge: 4, bar: 3, glass: DARK }); r(c, '#b9a48f', 38, 204, 196, 7); }),
        north_cook: front('#b08474', 9, 9, quiet('#b08474'), () => {}), north_bare: front('#987062', 8, 4, quiet('#987062'), () => {}), north_colis: front('#987062', 3.4, 14, quiet('#987062'), (c) => { W.win(c, 88, 58, 80, 34, { c: 2, r: 1, frame: '#24272a', edge: 4, glass: DARK }); r(c, CREAM, 76, 122, 104, 92); W.win(c, 92, 134, 72, 80, { c: 2, r: 3, frame: '#24272a', edge: 4, glass: DARK }); r(c, CREAM, 0, 240, S, 16); }, true),
        north_sapp: front('#926856', 5.4, 9, quiet('#926856'), (c) => { r(c, CREAM, 0, 62, S, 8); W.win(c, 104, 71, 48, 56, { c: 1, r: 1, frame: '#24272a', edge: 4, glass: DARK }); r(c, CREAM, 0, 127, S, 7); }, true),
        north_rib: front('#936c5d', 8, 13, W.ribbed('#936c5d', 8), (c) => { r(c, '#7d4d3f', 0, 162, S, 24); r(c, '#d5cdba', 0, 186, S, 70); r(c, '#b9b09b', 0, 186, S, 3); }, true),
        north_crec: front('#d8d0be', 5, 3.4, W.smooth('#d8d0be', 0), (c) => { W.win(c, 22, 44, 212, 172, { c: 4, r: 2, frame: '#7b7a72', edge: 4, glass: DARK }); }),
        north_vill: front('#8f6d60', 5.6, 2.7, quiet('#8f6d60'), (c) => { for (const x of [58, 134]) W.win(c, x, 74, 64, 112, { c: 1, r: 2, frame: '#eceae2', edge: 6, glass: DARK }); r(c, '#cfc3a8', 50, 60, 156, 14); r(c, '#cfc3a8', 50, 186, 156, 7); }),
        north_villtop: front('#7f878e', 5.6, 2.7, (c) => { r(c, '#828a91', 0, 0, S, S); for (let y = 0; y < S; y += 11) r(c, '#727a81', 0, y, S, 2); }, (c) => { for (const x of [58, 134]) W.win(c, x, 70, 64, 112, { c: 1, r: 2, frame: '#f1efe9', edge: 6, glass: DARK }); r(c, '#d9ceb4', 0, 242, S, 14); }),
        north_villbase: front('#c4b797', 5.6, 2.9, W.stone('#c4b797', 20), (c) => { for (const x of [58, 134]) W.win(c, x, 74, 64, 118, { c: 1, r: 2, frame: '#eceae2', edge: 6, glass: DARK }); r(c, '#d9ceb4', 0, 0, S, 9); }),
        north_office: front('#2f3b43', 4, 4.4, W.smooth('#2f3b43', 0), (c) => { W.win(c, 0, 0, S, S, { c: 2, r: 1, frame: '#1d2124', edge: 4, bar: 6, glass: ['#6f8fa5', '#35506a', '#1c2f40'] }); r(c, '#1d2124', 0, 196, S, 6); }, true),
      });
      const dorm = (name, o) => { L[name] = { ...L[name], ...o }; };
      dorm('Nebraska Hall', { k: 'north_neb', g: 'north_nebbase', add: L['Nebraska Hall'].add.map((a) => (a[0] === 'plate' ? [...a.slice(0, 7), BROWN] : a[0] === 'canopy' ? ['canopy', 'w', { at: 0.68, w: 9, out: 3, y: 3.6, col: '#33363a' }] : a)) });
      dorm('Scott Engineering Center', { k: 'north_scott', trim: CREAM });
      dorm('Abel Residence Hall', { k: 'north_abel', tint: 1.08, trim: '#dcd9cd' }); dorm('Sandoz Residence Hall', { k: 'north_sandoz', tint: 1.1, trim: '#ebe8dd' }); dorm('Abel-Sandoz Welcome Center', { h: 5, trim: '#e8e4d8' });
      dorm('Kiewit Hall', { k: 'north_kiewit', trim: '#8f9396', zones: L['Kiewit Hall'].zones.map((z) => ({ ...z, k: z.k === 'kiewit' ? 'north_kiewit' : z.k, trim: '#85898c', eave: 0 })) });
      dorm('Othmer Hall', { k: 'north_oth', zones: [{ at: [961.2, 478, 990, 541], k: 'north_oth', g: 'creambase', h: 10.6, trim: CREAM, rf: PALE, add: [['patch', 's', 'arcadewide', 0.02, 0.98, 0, 5, 0.25]] }], add: L['Othmer Hall'].add.filter((a) => !(a[0] === 'drum' && a[1] > 980) && a[2] !== 'arcadewide' && !(a[0] === 'patch' && a[2] === 'arcadewide')) });
      L['Military and Naval Science Building'] = { k: 'north_navy', h: 12.4, trim: '#ddd6c6', rf: PALE, sides: { s: ['north_bare', 0, 1] }, zones: [{ at: [588, 516, 606, 534], k: 'north_bare', h: 14.6, trim: '#ddd6c6', rf: PALE, add: [['patch', 's', 'tallbay', 0.24, 0.76, 5.4, 11.2, 0.3], ['plate', 's', 0.22, 0.78, 11.2, 12.9, 0.45, '#d3c3a0'], ['words', 's', 'MILITARY AND NAVAL SCIENCE', { y: 12, size: 0.42, out: 0.5, col: '#8f7f62' }], ['plate', 's', 0.21, 0.79, 4.9, 5.4, 0.9, '#6d4438'], ['stairs', 's', { w: 11, n: 6, y: 1 }]] }] };
      L['Lee & Helene Sapp Recreation Facility'] = { k: 'north_sapp', h: 9.2, trim: '#d8ccb2', rf: '#4a4f57', add: [['words', 's', 'LEE & HELENE SAPP', { at: 0.3, y: 8.3, size: 0.5, out: 0.2, col: '#d9d0bc' }]] };
      L['Cook Pavilion'] = { ...L['Cook Pavilion'], k: 'north_cook', roof: 'flat', rf: '#ebe4d2', trim: '#ece8dc', sides: { s: ['north_rib', 0, 1] } };
      L['Campus Recreation Building'] = { k: 'north_crec', h: 14, trim: CREAM, rf: '#a9a69e' };
      const col = L['NU Coliseum']; col.k = 'north_colis'; col.add = col.add.filter((a) => a[2] !== 'tallbay' && a[2] !== 'barebrick').map((a) => (a[0] === 'words' ? ['words', 's', 'C O L I S E U M', { y: 12.6, size: 1.05, out: 3.36, col: '#8f8268' }] : a)); col.rc = '#5a5d62';
      // The Village is wings round two courts, each with its own steep roof.
      const wing = (roof, ...at) => ({ at, k: 'north_vill', g: 'north_villbase', t: 'north_villtop', h: 11, trim: '#e6e1d4', roof, rc: '#5b5751', loose: true, end: '#7f878e' }), village = (...zones) => ({ k: 'north_vill', h: 11, trim: '#e6e1d4', rf: '#5b5751', zones });
      SC.LOOKS_AT.city.push([860, 168, village(wing('gable', 766, 160, 791.2, 196), wing('gable', 791.2, 160, 815.9, 186), wing('gable', 815.9, 160, 834.2, 201), wing('gable', 834.2, 160, 852.1, 179), wing('flat', 852.1, 160, 873, 214))]);
      SC.LOOKS_AT.city.push([745, 235, village(wing('gable', 734, 191, 754.3, 243), wing('gable', 754.3, 222, 772.8, 243), wing('gable', 772.8, 203, 790.7, 243), wing('gable', 790.7, 222, 817, 243), wing('gable', 817, 210, 836, 243))]);
    },

    build(k) {
      const G = k.G, at = SC.at, { box, rod } = k, h = k.land.height, rgb = (c) => { const q = SC.tint(c); return [q.r, q.g, q.b]; };
      // Any flat faces, given corner by corner.
      const faces = (list) => { const p = [], n = []; for (const f of list) { const u = new G.Vector3(...f[1]).sub(new G.Vector3(...f[0])), v = new G.Vector3(...f[2]).sub(new G.Vector3(...f[0])), m = u.cross(v).normalize(); for (let i = 2; i < f.length; i++) for (const q of [f[0], f[i - 1], f[i]]) { p.push(...q); n.push(m.x, m.y, m.z); } } const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new G.Float32BufferAttribute(n, 3)); return g; };
      // The height a building stands at, worked out as the walls do it.
      const base = baseOf(k);
      const named = (n, x) => k.map.buildings.find((b) => b.n === n && (!x || SC.bounds(b.o)[2] > x)), on = (b, parts, x, y, dir) => k.add(parts, x, y, dir, base(b) - h(x, y));

      paint(k, rgb); edge(k, at, rgb); streets(k, at, faces);

      // Abel and Sandoz: a folded hood over every window and a smaller fold under it.
      const w0 = 1.45, hood = faces([[[-0.8, 2.86, 0.02], [0.8, 2.86, 0.02], [w0, 1.95, 0.62], [-w0, 1.95, 0.62]], [[-0.8, 2.86, 0.02], [-w0, 1.95, 0.62], [-w0, 1.95, 0.02]], [[0.8, 2.86, 0.02], [w0, 1.95, 0.02], [w0, 1.95, 0.62]], [[-w0, 1.95, 0.02], [-w0, 1.95, 0.62], [w0, 1.95, 0.62], [w0, 1.95, 0.02]]]), apron = faces([[[-1.2, 0.52, 0.14], [1.2, 0.52, 0.14], [0.7, 0.04, 0.02], [-0.7, 0.04, 0.02]]]);
      for (const [n, H, low, c, d] of [['Abel Residence Hall', 41, 4.6, '#d9d6cb', '#c9c6ba'], ['Sandoz Residence Hall', 31, 4.4, '#efece2', '#dedacd']]) {
        const b = named(n), rows = Math.round((H - low) / 3), step = (H - low) / rows;
        b.o.forEach((a, i) => { const e = b.o[(i + 1) % b.o.length], L = Math.hypot(e[0] - a[0], e[1] - a[1]), bays = Math.round(L / 3.6); if (L < 1.7) return; const ux = (e[0] - a[0]) / L, uy = (e[1] - a[1]) / L, dir = Math.atan2(-ux, uy) - Math.PI / 2, parts = [], wide = L / Math.max(1, bays);
          for (let j = 0; j < Math.max(1, bays); j++) for (let f = 0; f < rows; f++) { const x = (j + 0.5) * wide - L / 2, m = at(x, low + f * step, 0, 0, 0, 0, Math.min(1.1, wide / 3.6), step / 3, 1); parts.push([hood, c, m], [apron, d, m]); }
          on(b, parts, (a[0] + e[0]) / 2, (a[1] + e[1]) / 2, dir); });
      }

      // Scott: brick fins between the tall slots, on a planted bank that the street side cannot reach.
      { const b = named('Scott Engineering Center'), n = 18, L = SCOTT.y1 - SCOTT.y0, gap = L / n, parts = [], fin = faces([[[-0.66, 0.6, 0], [-0.3, 0.6, 0.85], [-0.3, 15.4, 0.85], [-0.66, 15.4, 0]], [[-0.3, 0.6, 0.85], [0.42, 0.6, 0.85], [0.42, 15.4, 0.85], [-0.3, 15.4, 0.85]], [[0.42, 0.6, 0.85], [0.42, 0.6, 0], [0.42, 15.4, 0], [0.42, 15.4, 0.85]]]);
        for (let i = 0; i <= n; i++) parts.push([fin, i % 2 ? '#7f5c50' : '#775548', at(i * gap - L / 2, 0, 0)]); parts.push([box(L + 1, 1.5, 1.1), '#d9d0bc', at(0, 16.2, 0.55)], [box(L + 1.2, 0.35, 1.4), '#e3dbc9', at(0, 17.05, 0.6)], [box(L + 1, 0.9, 0.9), '#775347', at(0, 0.3, 0.45)]);
        on(b, parts, SCOTT.x, (SCOTT.y0 + SCOTT.y1) / 2, -Math.PI - Math.PI / 2);
        const y0 = 435, y1 = 473, m = (y0 + y1) / 2, D = (y1 - y0) / 2, slope = faces([[[-D, 0, 7.4], [D, 0, 7.4], [D - 2, 1.15, 1], [-D + 2, 1.15, 1]], [[-D, 0, 7.4], [-D + 2, 1.15, 1], [-D, 0, 0]], [[D, 0, 7.4], [D, 0, 0], [D - 2, 1.15, 1]], [[-D + 2, 1.15, 1], [D - 2, 1.15, 1], [D - 2, 1.15, 0], [-D + 2, 1.15, 0]]]), bed = [[slope, '#6b5644', at(0, -0.05, 0)]], rand = SC.rng(77);
        for (let i = 0; i < 46; i++) { const z = 1.6 + rand() * 5.2, q = 0.45 + rand() * 0.5; bed.push([k.ball(1, 6), ['#4f6142', '#5b6a48', '#6d6a48', '#76604a'][i % 4], at((rand() - 0.5) * (y1 - y0 - 5), 1.15 * (1 - (z - 1) / 6.4), z, 0, rand() * 3, 0, q * 1.4, q * 0.45, q)]); }
        k.add(bed, SCOTT.x, m, -Math.PI * 1.5); }

      // The porch of the recreation center, under the round window of the hall behind it.
      { const b = named('Campus Recreation Building'), C = '#dad2c0', y = 446.8, open = [], parts = [[box(9.2, 1.5, 0.7), C, at(0, 4.05, 0.3)]];
        for (const s of [-1, 1]) parts.push([box(1.7, 5.4, 1.5), C, at(s * 3.75, 2.1, -0.1)], [box(0.7, 1.1, 15.6), C, at(s * 4.1, 4.3, -7.6)], ...[-4.4, -8, -11.6].map((z) => [rod(0.36, 0.36, 4.6, 10), C, at(s * 4.05, 1.6, z)]));
        parts.push([box(8.4, 0.16, 15.6), '#a39684', at(0, 4.4, -7.7)], [box(6.4, 3.1, 0.3), '#d8d0be', at(0, 1.5, -15.9)], [box(5.8, 2.7, 0.4), '#26313a', at(0, 1.45, -15.8)], ...[-1.45, 0, 1.45].map((x) => [box(0.1, 2.7, 0.46), '#8d8f8c', at(x, 1.45, -15.8)]));
        for (let i = 0; i < 7; i++) for (const e of [-0.3, 0.3]) parts.push([box(0.05, 0.85, 0.05), '#7f8583', at(3.2 + e, 0.4, -2.6 - i * 1.7)]); for (let i = 0; i < 7; i++) parts.push([box(0.65, 0.05, 0.05), '#7f8583', at(3.2, 0.84, -2.6 - i * 1.7)]);
        parts.push([faces([[[-4.6, 4.8, 0.65], [4.6, 4.8, 0.65], [0, 6.9, 0.65]], [[-4.6, 4.8, 0.65], [0, 6.9, 0.65], [0, 6.9, -16], [-4.6, 4.8, -16]], [[4.6, 4.8, 0.65], [4.6, 4.8, -16], [0, 6.9, -16], [0, 6.9, 0.65]]]), '#d3cab7']);
        for (const x of [-1.5, 0, 1.5]) parts.push([box(0.7, 0.8, 0.06), '#3a3833', at(x, 5.35, 0.66)]); on(b, parts, 574.4, y, -Math.PI / 2);
        k.panel((c, w, H) => { c.fillStyle = C; c.fillRect(0, 0, w, H); c.fillStyle = '#3d382f'; c.font = '700 40px Overpass, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LEE & HELENE SAPP RECREATION FACILITY', w / 2, H / 2, w - 20); }, 1024, 64, 7.6, 0.48, 575.08, y, 4.15, 0);
        const arc = (R) => Array.from({ length: 13 }, (_, i) => [Math.cos((i / 12) * Math.PI) * R, Math.sin((i / 12) * Math.PI) * R]), ring = arc(3.6), glass = arc(3), z = 0.5; open.push([faces([ring.map(([x, q]) => [x, 13.9 + q, z])]), C], [faces([glass.map(([x, q]) => [x, 13.95 + q, z + 0.05])]), '#4d6170']);
        for (let i = 1; i < 7; i++) open.push([faces([[[ring[i - 1][0], 13.9 + ring[i - 1][1], z], [ring[i][0], 13.9 + ring[i][1], z], [ring[i][0], 13.9 + ring[i][1], -9], [ring[i - 1][0], 13.9 + ring[i - 1][1], -9]]]), '#cfc6b3']);
        for (const x of [-1.5, 0, 1.5]) open.push([box(0.12, x ? 2.6 : 3, 0.08), C, at(x, 13.95 + (x ? 1.3 : 1.5), z + 0.08)]); open.push([box(6, 0.12, 0.08), C, at(0, 15.2, z + 0.08)]); on(b, open, 558.3, y, -Math.PI / 2); }

      // Coliseum: the brick wall, doors and windows behind the columns.
      { const b = named('NU Coliseum'), m = 518.3; k.panel((c, w, H) => { const u = w / 27; c.fillStyle = '#987062'; c.fillRect(0, 0, w, H); for (let y = 0; y < H; y += 6) { c.fillStyle = 'rgba(200,170,150,.13)'; c.fillRect(0, y, w, 1); } for (let i = 0; i < 9; i++) { const x = (i + 0.5) * 3 * u; c.fillStyle = '#d6c9ab'; c.fillRect(x - 1.15 * u, H - 3.5 * u, 2.3 * u, 3.5 * u); c.fillRect(x - 1.3 * u, H - 3.8 * u, 2.6 * u, 0.35 * u); c.fillStyle = '#4c3528'; c.fillRect(x - 0.85 * u, H - 3 * u, 1.7 * u, 3 * u); c.fillStyle = '#2a2522'; for (const q of [-0.68, 0.12]) c.fillRect(x + q * u, H - 2.7 * u, 0.56 * u, 1.5 * u); c.fillStyle = '#d6c9ab'; c.fillRect(x - 0.8 * u, H - 9 * u, 1.6 * u, 4.2 * u); c.fillStyle = '#272e33'; c.fillRect(x - 0.62 * u, H - 8.8 * u, 1.24 * u, 3.8 * u); c.fillStyle = '#5a4a3e'; c.fillRect(x - 0.03 * u, H - 8.8 * u, 0.06 * u, 3.8 * u); for (const q of [7.6, 6.3]) c.fillRect(x - 0.62 * u, H - q * u, 1.24 * u, 0.06 * u); } }, 1620, 630, 27, 10.5, m, 529.35, 6.15 + base(b) - h(m, 529.35), Math.PI / 2); }

      // The Village front on 16th Street: two stacks of balconies and two glass stairs.
      { const b = k.map.buildings.find((q) => q.n === 'The Village' && SC.bounds(q.o)[2] > 860), y0 = 163.7, L = 48.5, mid = y0 + L / 2, H = 11, bs = base(b);
        k.panel((c, w, T) => { const u = w / L, e = T / 13.2, Y = (v) => T - v * e, R = (col, x, v, a, q) => { c.fillStyle = col; c.fillRect(x * u, Y(v + q), a * u, q * e); }, win = (x, v, a, q) => { R('#eeece5', x, v, a, q); R('#36434a', x + 0.1, v + 0.1, a - 0.2, q - 0.2); R('#eeece5', x, v + q * 0.5, a, 0.07); R('#8194a0', x + 0.12, v + q * 0.56, a * 0.5, q * 0.32); };
          R('#c4b797', 0, 0, L, 3.4); for (let v = 0.28; v < 3.3; v += 0.28) R('#b5a888', 0, v, L, 0.025); R('#8f6d60', 0, 3.4, L, 6.6); for (let v = 3.5; v < 10; v += 0.15) R('rgba(190,160,140,.13)', 0, v, L, 0.03); R('#7f878e', 0, 10, L, 3.3); for (let v = 10.15; v < 13.2; v += 0.16) R('#727a81', 0, v, L, 0.03); R('#d9ceb4', 0, 9.9, L, 0.2); R('#d9ceb4', 0, 3.35, L, 0.18);
          for (const f of [0.45, 3.9, 7.2, 10.5]) { for (const s of [0.2, 0.37, 0.49, 0.685]) for (const d of [0, 1.35]) { if (f < 10) R('#d9ceb4', s * L - 0.1, f + 1.85, 2.6, 0.22); win(s * L + d, f + 0.35, 1.05, 1.5); } for (const s of [0.305, 0.615]) { const x = s * L - 1.9; R(f > 10 ? '#eceae2' : '#d3c8ad', x, f - 0.3, 3.8, 3); R('#eeece5', x + 0.9, f - 0.2, 2.1, 2.5); R('#36434a', x + 1, f - 0.1, 0.9, 2.3); R('#465761', x + 2, f - 0.1, 0.9, 2.3); } }
          for (const s of [0.145, 0.775]) { R('#737b82', s * L - 0.4, 0, 3, 13.2); for (let v = 0.2; v < 12.6; v += 1.65) { R('#34434c', s * L, v, 2, 1.55); R(v % 3.3 > 1.7 ? '#8fb0bb' : '#4b606b', s * L + 0.08, v + 0.08, 0.9, 1.35); } } for (const [x, v] of [[0.06, 4.6], [0.06, 8], [0.9, 4.6], [0.9, 8]]) win(x * L, v, 1.1, 0.5);
        }, 2048, 465, L, H, 870.72, mid, H / 2 + bs - h(870.72, mid), 0);
        const e = 11.1, T = 20.6, A = L / 2 + 0.9; on(b, [[faces([[[-A, e, 1], [A, e, 1], [A - 9, T, -9.3], [-A + 9, T, -9.3]], [[A, e, -19.6], [-A, e, -19.6], [-A + 9, T, -9.3], [A - 9, T, -9.3]], [[-A, e, -19.6], [-A, e, 1], [-A + 9, T, -9.3]], [[A, e, 1], [A, e, -19.6], [A - 9, T, -9.3]]]), '#5f5b55'], [box(A * 2, 0.3, 20.6), '#4c4f52', at(0, e - 0.1, -9.3)]], 870.7, mid, -Math.PI / 2);
        const parts = []; for (const s of [0.305, 0.615]) for (const f of [3, 5.75]) { const x = (s - 0.5) * L; parts.push([box(3.9, 0.22, 1.5), '#3b3e41', at(x, f, 0.75)], [box(3.9, 0.08, 0.06), '#26292b', at(x, f + 1.15, 1.46)]); for (const e of [-1, 1]) parts.push([box(0.06, 0.08, 1.5), '#26292b', at(x + e * 1.92, f + 1.15, 0.75)]); for (let i = 0; i <= 13; i++) parts.push([box(0.035, 1.05, 0.035), '#26292b', at(x - 1.92 + i * 0.295, f + 0.6, 1.46)]); } on(b, parts, 870.7, mid, -Math.PI / 2); }

      // Kiewit Hall's thin roof, reaching past the glass on every side.
      { const b = named('Kiewit Hall'); on(b, [[box(84.6, 0.7, 43.6), '#8f9396', at(0, 25.5, 0)], [box(84, 0.06, 43), '#7f7974', at(0, 25.12, 0)]], 1030.8, 520.6, 0); }

      // Garage: glass offices under a white band along 14th Street.
      { const b = named('14th & Avery Garage'), s = [[612.2, 201.4, 221.4, 0.4], [610, 222.2, 233.2, 0.6]]; for (const [x, y0, y1, d] of s) { const L = y1 - y0; on(b, [[box(L, 0.95, d + 0.3), '#eceae4', at(0, 4.75, d / 2 + 0.15)], [box(L, 4.4, d), '#26313a', at(0, 2.1, d / 2)], [box(L, 0.35, 0.1), '#8d6455', at(0, 0.17, d + 0.05)], ...Array.from({ length: Math.round(L / 2.2) + 1 }, (_, i) => [box(0.1, 4.3, 0.12), '#15181a', at(i * (L / Math.round(L / 2.2)) - L / 2, 2.1, d + 0.03)]), [box(L, 0.1, 0.1), '#15181a', at(0, 1.2, d + 0.03)]], x, (y0 + y1) / 2, -Math.PI / 2);
          k.panel((c, w, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7f9db3'); g.addColorStop(0.5, '#46627a'); g.addColorStop(1, '#24323c'); c.fillStyle = g; c.fillRect(0, 0, w, H); }, 16, 64, L, 3.9, x + d + 0.02, (y0 + y1) / 2, 2.3 + base(b) - h(x + d, (y0 + y1) / 2), 0); } }

      { const b = named('14th & Avery Garage'), C = '#8f6d60'; on(b, [[box(3.4, 12.6, 0.3), C, at(0.4, 10.6, 0.1)], ...[-4.4, 4.4].map((x) => [box(0.35, 13.6, 0.4), '#e6e4de', at(x, 11.6, 0.12)]), ...[8, 11.4, 14.8].map((z) => [box(9, 0.14, 0.2), '#2b3338', at(0, z, 0.06)])], 611.5, 228, -Math.PI / 2); on(b, [[box(3, 12.6, 0.3), C, at(0.8, 10.6, 0.1)]], 607, 223.5, Math.PI); }
    },
  });

  // Painted lines, the brick of W Street and the concrete median, laid flush like the rest of the ground.
  function paint(k, rgb) {
    const lay = (order, tex, fill, extra) => { const s = new SC.Soup(); fill(s); const m = SC.drape(s, k.land).mesh(Object.assign(SC.groundMaterial(tex, '#ffffff', true), extra)); m.renderOrder = order; m.receiveShadow = true; m.frustumCulled = false; k.scene.add(m); };
    const white = SC.canvasTexture(4, 4, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 4); });
    const brick = SC.canvasTexture(256, 256, (c, w, h) => { c.fillStyle = '#94887c'; c.fillRect(0, 0, w, h); const r = SC.rng(12); for (let x = 0, i = 0; x < w; x += 16, i++) for (let y = -32; y < h; y += 32) { const v = r() * 34 - 17; c.fillStyle = `rgb(${168 + v * 0.7},${137 + v * 0.7},${123 + v * 0.7})`; c.fillRect(x, y + (i % 2) * 16, 14.6, 30.6); } });
    lay(-20.95, brick, (s) => { s.ribbon([[716, 353], [807, 354], [882, 354.3]], 8.8, 1.7); });
    lay(-20.9, white, (s) => { const kerb = rgb('#b9b2a4'); for (const p of [[[716, 353], [807, 354], [882, 354.3]]]) for (const e of [-4.2, 4.2]) s.ribbon(off(p, e), 0.55, 1, kerb); });
    lay(-20.5, white, (s) => {
      const line = (p, o, w, col, skip = []) => { const q = along(off(p, o), 2); for (let i = 1; i < q.length; i++) { const m = [(q[i][0] + q[i - 1][0]) / 2, (q[i][1] + q[i - 1][1]) / 2]; if (!skip.some(([a, b, c, d]) => m[0] > a && m[1] > b && m[0] < c && m[1] < d)) { const L = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) || 1, nx = (-(q[i][1] - q[i - 1][1]) / L) * w / 2, ny = ((q[i][0] - q[i - 1][0]) / L) * w / 2, [a, b] = [q[i - 1], q[i]]; s.quad([a[0] + nx, 0, a[1] + ny], [b[0] + nx, 0, b[1] + ny], [b[0] - nx, 0, b[1] - ny], [a[0] - nx, 0, a[1] - ny], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], col); } } };
      const pale = [0.72, 0.71, 0.67], gold = [0.66, 0.4, 0.07], cross14 = [[600, 346, 660, 361], [600, 432, 660, 446], [600, 268, 660, 277], [600, 550, 660, 580]], cross16 = [[870, 346, 910, 364], [870, 274, 910, 289], [870, 548, 910, 580], [870, 503, 910, 512]];
      for (const e of [-3.3, 3.3]) { line(V14, e, 0.12, pale, cross14); line(W16, e, 0.12, pale, cross16); }
      for (const e of [-0.12, 0.12]) { line([[890, 272], [890, 92]], e, 0.1, gold, [[870, 150, 910, 160], [870, 100, 910, 109], [870, 130, 910, 139]]); line([[826, 564], [880, 563.6]], e, 0.1, gold); }
      // Vine Street: an edge line on the north, a bike lane on the south, dashes between the lanes going east.
      const cross = [[1014, 555, 1034, 575], [700, 555, 706, 575]]; line(VN, -3.6, 0.12, pale, cross); line(VS, 2.6, 0.12, pale, cross); line([[640, 562.2], [748, 564], [826, 564], [884, 565.2]], -4.9, 0.12, pale, cross); line([[640, 562.2], [748, 564], [826, 564], [884, 565.2]], 4.7, 0.12, pale, cross);
    });
  }

  // The north edge: the wall under the Parkway, parapets, the creek, and a freight line and low sheds beyond.
  function edge(k, at, rgb) {
    const tan = '#a08f78', cap = '#b5a68f';
    for (let i = 1; i < RETAIN.length; i++) { const [a, b] = [RETAIN[i - 1], RETAIN[i]], q = along([a, b], 5); for (let j = 1; j < q.length; j++) { const t = (j - 0.5) / (q.length - 1), H = a[2] + (b[2] - a[2]) * t; k.wall([q[j - 1], q[j]], H, 0.4, (i + j) % 3 ? tan : '#998972', { cap }); } }
    for (const p of [SOUTH, NORTH]) k.wall(along(p, 7), 0.85, 0.35, '#b7ae9f', { cap: '#c2baac' });
    k.wall(along(off([[883, -39], [897, -9], [919, 38], [936, 68], [963, 109], [1014, 178], [1040, 210]], -9), 7), 0.7, 0.35, '#b7ae9f');
    const s = new SC.Soup(); s.ribbon(CREEK, 24, 6, rgb('#a59f70')); s.ribbon(CREEK, 9, 6, rgb('#7d8055')); s.ribbon(CREEK, 2.4, 6, rgb('#47524c'));
    const m = SC.drape(s, k.land).mesh(SC.groundMaterial(SC.canvasTexture(128, 128, (c, w, h) => { c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, w, h); const r = SC.rng(8); for (let i = 0; i < 1600; i++) { const v = 200 + r() * 55; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(r() * w, r() * h, 1.5, 4); } }), '#ffffff', true)); m.renderOrder = -26.5; m.receiveShadow = true; m.frustumCulled = false; k.scene.add(m);
  }

  // Poles and wires, cabinets, signals and bollards.
  function streets(k, at, faces) {
    const { box, rod } = k, h = k.land.height, wood = '#6f5b4a', H = 10.6;
    const wire = (a, b, za, zb, sag) => { const f = [], n = 5, p = (t) => [a[0] + (b[0] - a[0]) * t, za + (zb - za) * t - sag * 4 * t * (1 - t), a[1] + (b[1] - a[1]) * t]; for (let i = 0; i < n; i++) { const [q, r] = [p(i / n), p((i + 1) / n)]; f.push([q, r, [r[0], r[1] + 0.035, r[2]], [q[0], q[1] + 0.035, q[2]]]); } return f; };
    const strung = (run, tops, sag, col) => { for (let i = 1; i < run.length; i++) { const [a, b] = [run[i - 1], run[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, f = []; for (const [o, z] of tops) f.push(...wire([a[0] + nx * o - a[0], a[1] + ny * o - a[1]], [b[0] + nx * o - a[0], b[1] + ny * o - a[1]], z, z + h(...b) - h(...a), sag)); k.add([[faces(f), col]], a[0], a[1]); } };
    for (const run of POLES) { const [a, b] = run, dir = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const [x, y] of run) k.add([[rod(0.12, 0.17, H, 7), wood, at(0, H / 2, 0)], [box(0.12, 0.14, 2.4), wood, at(0, H - 0.7, 0)], ...[-1.05, 0, 1.05].map((z) => [box(0.09, 0.2, 0.09), '#8d9a9a', at(0, H - 0.52 + (z ? 0 : 0.5), z)])], x, y, dir); strung(run, [[-1.05, H - 0.45], [1.05, H - 0.45], [0, H + 0.05], [0.15, 7.4]], 0.8, '#2c2d2e'); }
    for (const [x, y] of STEEL) k.add([[rod(0.24, 0.55, 29, 9), '#ccd0cd', at(0, 14.5, 0)], ...[20, 23, 26].flatMap((z) => [-1, 1].map((e) => [box(0.12, 0.14, 1.9), '#b9bebb', at(0, z, e * 1)]))], x, y, -0.6);
    strung([[610, 62], ...STEEL, [872, -98]], [20, 23, 26].flatMap((z) => [[-1.9, z], [1.9, z]]), 2.2, '#3b3e40');
    for (const [x, y] of BOXES) k.add([[box(1.9, 1.5, 1.5), '#41594a', at(0, 0.8, 0)], [box(2.2, 0.16, 1.8), '#b8b1a3', at(0, 0.05, 0)], [box(1.96, 0.08, 1.56), '#4c6655', at(0, 1.56, 0)]], x, y, 0);
    // Signals where 17th Street meets the Parkway: bronze poles, long arms, three heads.
    const bronze = '#4a4239'; for (const [x, y, dir, reach] of [[1031, 263.4, -0.75, 13], [1070, 224.4, 2.3, 13], [1091.6, 260.4, -2.4, 12], [1032, 287, 0.1, 9]]) {
      const p = [[rod(0.12, 0.17, 7, 8), bronze, at(0, 3.5, 0)], [rod(0.06, 0.11, reach, 6), bronze, at(reach / 2, 6.6, 0, 0, 0, Math.PI / 2)], [rod(0.07, 0.1, 3, 6), bronze, at(0, 8.3, 0)], [box(2, 0.1, 0.3), bronze, at(1, 9.8, 0)]];
      for (const r of [0.45, 0.7, 0.96]) { p.push([box(0.42, 1.2, 0.34), '#1d1f20', at(reach * r, 6.4, 0)]); for (const [z, c] of [[0.36, '#7a1f1c'], [0, '#7d6420'], [-0.36, '#2f8f63']]) p.push([box(0.24, 0.24, 0.38), c, at(reach * r, 6.4 + z, 0)]); } p.push([box(2.2, 0.45, 0.06), '#1f6b4a', at(2.4, 6.2, 0)]); k.add(p, x, y, dir);
    }
    for (let i = 0; i < 7; i++) k.add([[rod(0.1, 0.1, 1, 8), '#55585a', at(0, 0.5, 0)]], 1060 + i * 2, 549.8);
    // The raised concrete median of Vine Street, low enough to roll over.
    // Drawn as one long strip that follows the street, so it never breaks into steps on the slope.
    const strip = new SC.Soup(), bar = (p, w, up, col) => { const L = along(p, 2.5), a = off(L, -w), b = off(L, w), y = (q, e) => k.land.height(...q) + e; for (let i = 1; i < L.length; i++) { const v = (q, e) => [q[0], y(q, e), q[1]]; strip.quad(v(b[i - 1], up), v(b[i], up), v(a[i], up), v(a[i - 1], up), [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], col); for (const [e, n] of [[b, 1], [a, -1]]) { const f = n > 0 ? [e[i - 1], e[i]] : [e[i], e[i - 1]]; strip.quad(v(f[0], -0.1), v(f[1], -0.1), v(f[1], up), v(f[0], up), [0, 0, n], [[0, 0], [1, 0], [1, 1], [0, 1]], col); } } for (const [i, n] of [[0, -1], [L.length - 1, 1]]) { const f = n < 0 ? [a[i], b[i]] : [b[i], a[i]]; strip.quad([f[0][0], y(f[0], -0.1), f[0][1]], [f[1][0], y(f[1], -0.1), f[1][1]], [f[1][0], y(f[1], up), f[1][1]], [f[0][0], y(f[0], up), f[0][1]], [n, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], col); } }, tone = (c) => { const q = SC.tint(c); return [q.r, q.g, q.b]; };
    for (const p of MEDIAN) { bar(p, 0.76, 0.1, tone('#b3a999')); for (const e of [-0.85, 0.85]) bar(off(p, e), 0.12, 0.13, tone('#958c7e')); }
    { const m = strip.mesh(SC.snowy(SC.wallLight(new k.G.MeshLambertMaterial({ vertexColors: true, map: SC.canvasTexture(64, 64, (c) => { c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, 64, 64); const r = SC.rng(3); for (let i = 0; i < 300; i++) { const v = 200 + r() * 55; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(r() * 64, r() * 64, 2, 1.5); } c.fillStyle = 'rgba(60,52,44,.5)'; c.fillRect(0, 0, 1.5, 64); }) }), false))); m.receiveShadow = true; k.scene.add(m); }
  }

  // On foot between the buildings: the veterans' plaza, the Recreation Center drive, the alley and yards off Avery Avenue, the turf fields and the head of 17th Street.
  const FENCES = [ // points, height, kind (1 black iron, 2 chain link, 3 windscreen, 4 black chain link)
    [[[136.6, 503], [136.6, 603]], 1.7, 1],
    [[[501.5, 271], [501.5, 291], [484.5, 326], [477.8, 331.5], [477.8, 365.4], [527, 365.4]], 2.2, 2], [[[501.5, 271], [506, 271]], 2.4, 4], [[[516, 271], [616.2, 271], [616.2, 296.4]], 2.4, 4],
    [[[576.2, 526.6], [580.2, 526.6]], 3.4, 2], [[[576.2, 476], [580.2, 476]], 3.4, 2],
    [[[703, 367.4], [795.5, 367.4], [795.5, 473]], 1.9, 1], [[[795.5, 477.6], [692.8, 477.6], [692.8, 466]], 1.9, 1], [[[692.8, 462], [692.8, 367.4], [699, 367.4]], 1.9, 1],
    [[[1042.4, 318], [1042.4, 293.4], [1062, 293.4], [1062, 305.6], [1081.6, 305.6], [1081.6, 322.6]], 3.2, 4], [[[1042.8, 327.4], [1042.8, 351.3], [1080.6, 351.3], [1080.6, 327.4]], 3.2, 4],
    [[[686, 157.6], [639.4, 157.6], [639.4, 193]], 3, 2], [[[639.4, 193], [639.4, 230.4], [663, 230.4]], 3, 3], [[[667.4, 230.4], [688.8, 230.4], [688.8, 190.6], [709, 190.6]], 3, 3], [[[713.4, 190.6], [727.2, 190.6], [727.2, 157.6], [690.4, 157.6]], 3, 3]];
  const ARCADE = [456.4, 460.7, 465, 469.3, 473.6];
  const FLAGS = [[575.2, 535.4, 0], [577, 535.8, 1], [578.8, 536.2, 2]], PLAZA_BEDS = [543.6, 551, 558.4, 565.8, 573], GLASS = [546.6, 553, 559.4, 565.8], MASTS = [[694.6, 386], [694.6, 462], [793.8, 386], [793.8, 462]], TOWERS = [[543.3, 299.4, 3.8], [553.4, 299.4, 3.8], [543.3, 307.8, 3.8], [553.4, 307.8, 3.8], [567.2, 305, 3.1], [574.4, 305, 3.1], [581.6, 305, 3.1], [588.8, 305, 3.1]];
  const BOLLARDS = [1037, 1039.7, 1042.4, 1045.1].map((x) => [x, 373]).concat([[1018, 374.4], [1021.4, 375.2], [1025, 375.6], [1028.6, 375.6], [1032.2, 375.6]]), HOOPS = [[1052, 294.6, 1], [1052, 322.4, -1], [1072, 306.8, 1], [1072, 322.4, -1]];
  // The two ends of the raised seat wall on the plaza, and the low walls that lead in to the steps.
  const SEAT = [[582.4, 541], [609.6, 541], [600.4, 538], [591.6, 538]], WEDGES = [[[581.4, 539.2], [586.6, 537.05]], [[610.6, 539.2], [605.4, 537.05]]];

  SC.area({
    map: 'city',
    change(map, t) {
      const rect = (k, x0, y0, x1, y1) => t.ground(k, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), first = (w, x, y) => w.p[0][0] === x && w.p[0][1] === y;
      const car = (x, y, dir, k, c) => { (map.moreCars = map.moreCars || []).push({ x, y, dir, k, t: c }); for (const o of [-1.3, 0, 1.3]) t.solid(x + Math.cos(dir) * o, y + Math.sin(dir) * o, 0.95); };
      // These drives are wide aprons of concrete, not lanes across a lawn.
      t.noWays((w) => w.k === 'service' && (first(w, 488.2, 266.4) || first(w, 626.4, 439.4) || first(w, 1026.5, 366.4)));
      for (const w of map.ways) if (w.k === 'steps' && first(w, 488.6, 510.7)) w.k = 'path'; // level ground, no steps here

      // Recreation Center: paved from Cook Pavilion to Pershing, round a long lawn island.
      t.ground('paved', [[577.5, 437.2], [621, 437.2], [621, 440.6], [592, 440.6], [588.4, 443], [587.4, 446], [588.4, 449], [592, 451.4], [621, 451.4], [621, 462.3], [598.5, 462.3], [598.5, 460.8], [586.8, 460.8], [586.8, 473.4], [576.5, 473.4], [576.5, 452.2], [575.2, 452.2], [575.2, 442.4], [577.5, 442.4]]);
      t.ground('mulch', [[586.8, 460.8], [598.5, 460.8], [598.5, 473.6], [586.8, 473.6]]); t.ground('mulch', [[598.5, 462.6], [616.5, 462.6], [616.5, 470], [598.5, 473.6]]); t.fillBed(599, 463.4, 612, 469.4, 'juniper', 1.8, 1.4);
      rect('mulch', 559.5, 434.6, 577, 437); t.row([[560.5, 435.5], [576, 435.5]], 'shrub', 1, 1.7); t.noTrees(586.5, 452, 621, 461);
      [[602, 458.6, 1.15, 0.8, 0.02], [605.6, 458.6, 1.15, 0.3, 0.5], [609.2, 458.6, 1.15, 0.82, 0.05], [612.8, 458.6, 1.15, 0.79, 0.1], [580, 470.4, 1.571, 0.4, 0.05], [583.4, 470.4, 1.571, 0.5, 0.12]].forEach((c) => car(...c));

      // The veterans' plaza in front of Pershing and the Sapp building, and the wide walk along it.
      rect('paved', 540, 529, 619, 541); rect('paved', 480, 541, 619, 546); rect('paved', 480.2, 534, 494.7, 541); rect('paved', 494.7, 534, 540, 537.2); rect('paved', 510.7, 537, 523.6, 541); rect('mulch', 494.7, 537.2, 510.7, 541); rect('mulch', 523.6, 537.2, 540, 541); rect('bricks', 500.4, 537.6, 505, 541);
      // The covered way in to the Recreation Center is open under its roof, and the Sapp building stands on an arcade along its east side.
      const rec = map.buildings.find((b) => b.n === 'Campus Recreation Building'); rec.o = rec.o.filter(([x, y]) => !(x > 573 && y > 442 && y < 452) && !(x > 558 && x < 559 && y > 450 && y < 452)); map.passes.push({ a: [574.3, 455.7], b: [574.3, 481], w: 4.4 });
      rect('paved', 558.8, 442.4, 576.5, 456); rect('mulch', 559, 437, 575, 442.2); t.row([[560.5, 440.6], [573.5, 440.6]], 'shrub', 1, 1.6); for (const y of [443.3, 450.4]) { t.solid(574.4, y, 0.8); for (const x of [570, 566.4, 562.8]) t.solid(x, y, 0.36); } t.solidLine([571.8, 443.7], [560.4, 443.7], 0.4); for (const y of ARCADE) t.solid(575.7, y, 0.4);
      t.noTrees(493, 529, 621, 541.4); t.noThings(480, 528.5, 621, 546.5); t.row([[525, 539.2], [539, 539.2]], 'yew', 0.9, 1.4); t.row([[496, 539.2], [499.4, 539.2]], 'yew', 0.7, 0.8); t.row([[506.4, 539.2], [510, 539.2]], 'yew', 0.7, 0.8);
      for (let x = 547.4, i = 0; x < 569; x += 3, i++) t.plant(x, 530.2 + (i % 2) * 1.6, 'yew', 0.72, 1.9); for (const x of [550, 558, 565.6]) t.tree(x, 532.6, 'crab', 1.5, 4.6);
      for (const x of PLAZA_BEDS) t.row([[x - 1.1, 540], [x + 1.1, 540]], 'juniper', 0.6, 0.5); t.row([[577, 531.8], [580.4, 531.8]], 'juniper', 0.8, 0.9);
      t.solidLine([546, 533.4], [569.4, 533.4]); for (const x of PLAZA_BEDS) t.solidLine([x - 1.8, 539.9], [x + 1.8, 539.9], 0.5); t.solidLine(SEAT[0], SEAT[1]); t.solidLine(SEAT[0], SEAT[3]); t.solidLine(SEAT[2], SEAT[1]); t.solidLine(SEAT[3], SEAT[2]); for (const [a, b] of WEDGES) t.solidLine(a, b);
      t.solidLine([576.2, 533.2], [591, 533.2]); t.solidLine([591, 532.8], [603.4, 532.8]); t.solidLine([603.4, 533.2], [612.6, 533.2]); t.solidLine([569.8, 530.4], [575.2, 530.4]); for (const [x, y] of FLAGS) t.solid(x, y, 0.2);

      // The way beside the Coliseum, the alley behind Cook Pavilion, and the utility yard off Avery Avenue.
      t.ground('paved', [[471.5, 268.5], [501, 268.5], [501, 291], [484, 326], [477.5, 331], [477.5, 366.2], [617.4, 366.6], [617.4, 371.4], [486, 371.4], [486, 434], [499.6, 434.4], [499.6, 440], [499.4, 455.4], [492.9, 456], [492.9, 541], [480.2, 541], [480.2, 430], [452, 430], [452, 413], [463, 413], [463, 391], [471.5, 389]]);
      t.ground('paved', [[501, 268.5], [616.4, 268.5], [616.4, 329], [607, 329], [612, 366.2], [477.5, 366.2], [477.5, 331], [484, 326], [501, 291]]); t.noThings(471, 268, 617, 372);
      [[466, 394], [466, 409, 1], [455, 416, 1]].forEach(([x, y, f], i) => car(x, y, f ? 3.142 : 0, (i * 0.37) % 1, (i * 0.29) % 1));
      [505].forEach((x, i) => car(x, i < 1 ? 298 : 277, 1.571, i % 3 ? 0.82 : 0.4, (i * 0.17) % 0.4)); 

      // The garage: two gates on 14th Street, open drives inside, and a way out by the stairs in the northwest corner to the trail.
      map.passes.push({ a: [601.4, 123], b: [514, 131.2], w: 7 }, { a: [601.4, 181.2], b: [583, 181.2], w: 7 }, { a: [587, 122], b: [587, 184], w: 7 });
      for (const y of [123, 181.2]) { rect('paved', 601.6, y - 3.6, 621, y + 3.6); t.noTrees(600, y - 4, 634, y + 4); t.solid(606.4, y - 4.3, 0.4); t.solid(606.4, y + 4.3, 0.4); } t.noThings(601, 95, 621, 200); t.way('path', 2.8, [[515.4, 131], [509, 128.4], [503.4, 122.6]]);
      // Two turf fields behind Edwards Hall, with a paved strip of sheds and a brick patio on the west.
      map.areas.push({ k: 'pitch', court: '#4b7d50', p: [[692.8, 367.4], [795.5, 367.4], [795.5, 477.6], [692.8, 477.6]] }); rect('paved', 685, 368, 692.6, 448.6); t.ground('bricks', [[685, 448.6], [692.6, 448.6], [692.6, 476.4], [688, 476.4], [685, 470]]); t.noTrees(685, 368, 798, 478); t.noThings(685, 368, 797, 478);
      t.solidLine([689.4, 370.5], [689.4, 382], 1.1); t.solidLine([689.8, 418], [689.8, 432], 1.2); for (const [x, y] of MASTS) t.solid(x, y, 0.35); for (const y of [453, 458, 470]) t.solid(689.4, y, 0.9);
      // One blue slab under all the tennis courts.
      map.areas.unshift({ k: 'pitch', court: '#6b86a3', p: [[639.4, 157.6], [727.2, 157.6], [727.2, 190.6], [688.8, 190.6], [688.8, 230.4], [639.4, 230.4]] });

      // The head of 17th Street, the drive behind Scott, the walks round the mulched mall and the terrace of Kiewit Hall.
      t.ground('paved', [[1016.5, 346], [1045.6, 346], [1045.6, 379], [1033, 379], [1025.5, 379], [1021.4, 379], [1014, 412], [1008.8, 418], [1002, 440], [998, 446], [984.5, 446], [992, 432], [996.5, 420], [999, 395], [1000.5, 381], [998.6, 371.4], [989.6, 371.4], [989.6, 360], [1016.5, 360]]);
      rect('paved', 1034, 379, 1045.2, 472); t.ground('paved', [[1005, 472], [1062, 472], [1070, 497], [1073, 500.8], [989.6, 500.8], [996, 487]]); rect('paved', 989.6, 544.6, 1036, 557.2); t.noThings(1033, 345, 1046, 500); t.noThings(989, 345, 1022, 382);
      for (const y of [478.6, 481.8]) t.solidLine([1011, y], [1031, y]); for (const [x, y] of BOLLARDS) t.solid(x, y, 0.15); for (const [x, y] of HOOPS) t.solid(x, y, 0.2);
      for (const [p] of FENCES) for (let i = 1; i < p.length; i++) t.solidLine(p[i - 1], p[i], 0.3);
    },

    looks() {
      const F = SC.FACADES, W = SC.WALL;
      F.north_cool = { map: '#b9bab6', bay: 6, floor: 9, wall: W.ribbed('#bdbeba', 10), draw: (c) => { W.rect(c, '#8f918e', 0, 96, 256, 3); W.rect(c, '#5d6061', 0, 214, 256, 42); W.rect(c, '#9c9e9a', 0, 0, 4, 256); } };
      const tower = { k: 'north_cool', h: 9, trim: '#a9aaa6', rf: '#8d8f8c' }; SC.LOOKS_AT.city.push([548, 303, tower], [578, 305, tower]);
      // The plant is plain brown brick, with a red painted end toward the alley and only short stacks.
      SC.LOOKS_MORE['Utility Plant'] = { k: 'barebrick', tint: 0.94, h: 13, trim: '#6a4a3e', rf: '#8d8a82', zones: [{ at: [526, 318, 543, 370], k: 'north_red', h: 9.4, trim: '#8f4236', rf: '#4f545c' }] };
      // Engineering Research Center, end wall on the mall: brown panels under a deep grey metal band, with a few tall slots.
      F.north_erc = { map: '#8a5f52', bay: 27, floor: 14.6, fit: true, wall: W.ribbed('#8a5f52', 24), draw: (c) => { W.rect(c, '#6b7074', 0, 0, 256, 74); for (let x = 0; x < 256; x += 32) W.rect(c, '#5f6468', x, 0, 1, 74); for (const [x, y, q] of [[70, 118, 78], [92, 108, 88], [120, 118, 78], [160, 92, 130]]) { W.rect(c, '#2a343a', x, y, q > 100 ? 15 : 7, q); W.rect(c, '#7f96a3', x + 1, y + 8, q > 100 ? 12 : 5, q * 0.35); } W.rect(c, '#33454f', 226, 74, 30, 182); for (let y = 90; y < 256; y += 24) W.rect(c, '#55646c', 226, y, 30, 2); } };
      SC.LOOKS_MORE['Engineering Research Center'] = { ...SC.LOOKS_MORE['Engineering Research Center'], add: [...SC.LOOKS_MORE['Engineering Research Center'].add, ['patch', 'e', 'north_erc', 0, 1, 0, 14.6, 0.25]] };
      F.north_red = { map: '#a5463a', bay: 6, floor: 9, wall: W.ribbed('#a5463a', 5), draw() {} };
    },

    build(k) {
      const G = k.G, at = SC.at, { box, rod } = k, h = k.land.height, rgb = (c) => { const q = SC.tint(c); return [q.r, q.g, q.b]; }, tex = SC.canvasTexture;
      const lay = (order, t, fill) => { const s = new SC.Soup(); fill(s); const m = SC.drape(s, k.land).mesh(SC.groundMaterial(t, '#ffffff', true)); m.renderOrder = order; m.receiveShadow = true; m.frustumCulled = false; k.scene.add(m); };
      const base = (n) => { const b = k.map.buildings.find((q) => q.n === n), d = k.map.dests.concat(k.map.homes).find((q) => q.n === n); if (b.sill) return b.sill; if (d) return h(d.x, d.y); const s = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [h(...a), h((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; }); return Math.min(...s) * 0.6 + (s.reduce((q, v) => q + v) / s.length) * 0.4; };
      const cream = '#dccfb2', grey = '#b9b5aa', steel = '#a9adae', iron = '#1b1d1f';

      // Dark pavers laid in wide chevrons.
      lay(-24.5, tex(512, 512, (c, w) => { c.fillStyle = '#6c6a70'; c.fillRect(0, 0, w, w); const r = SC.rng(41); for (let i = -4; i < 8; i++) { c.fillStyle = i % 2 ? '#857274' : '#5f6066'; c.beginPath(); const y = i * 128; c.moveTo(0, y); c.lineTo(256, y + 170); c.lineTo(512, y); c.lineTo(512, y + 74); c.lineTo(256, y + 244); c.lineTo(0, y + 74); c.fill(); } for (let y = 0; y < w; y += 16) for (let x = 0; x < w; x += 32) { const v = r(); c.fillStyle = v > 0.5 ? `rgba(255,250,245,${(v - 0.5) * 0.16})` : `rgba(0,0,10,${v * 0.22})`; c.fillRect(x + (y % 32 ? 16 : 0), y, 31, 15); } }), (s) => {
        s.flat([[[540, 533.6], [569.6, 533.6], [569.6, 530.6], [576, 530.6], [576, 533.4], [619, 533.4], [619, 541], [540, 541]]], 0, 9); });
      // Lines on the turf, the courts and the drive.
      lay(-20.4, tex(4, 4, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 4); }), (s) => {
        const white = [0.78, 0.8, 0.76], gold = [0.62, 0.55, 0.12], red = rgb('#b3463c'), l = (a, b, col = white, w = 0.12) => s.ribbon([a, b], w, 1, col), ring = (x0, y0, x1, y1, col) => { l([x0, y0], [x1, y0], col); l([x1, y0], [x1, y1], col); l([x1, y1], [x0, y1], col); l([x0, y1], [x0, y0], col); }, circle = (x, y, r, col) => s.ribbon(Array.from({ length: 21 }, (_, i) => [x + Math.cos(i * 0.31416) * r, y + Math.sin(i * 0.31416) * r]), 0.12, 1, col);
        for (const [x0, x1] of [[702.5, 739.6], [752.3, 789]]) { const m = (x0 + x1) / 2; ring(x0, 376.5, x1, 468.6); for (const y of [385.7, 404.1, 422.5, 441, 459.4]) l([x0, y], [x1, y]); circle(m, 422.5, 7.4, gold); for (const [a, b] of [[385.7, 398], [447, 459.4]]) ring(x0 + 3, a, x1 - 3, b, gold); for (let y = 387; y < 458; y += 2.6) for (const x of [m - 4.5, m + 4.5]) l([x, y], [x, y + 1.2], white, 0.1); }
        for (const y0 of [274, 334]) for (let i = 0; i <= 5; i++) for (const x of [365.5, 418.5]) l([x, y0 + i * 10.6], [x + 48, y0 + i * 10.6], [0.6, 0.64, 0.58], 0.1);
        for (const [x, y0, y1] of [[1052, 294.6, 322.4], [1072, 306.8, 322.4]]) { ring(x - 8.6, y0, x + 8.6, y1); for (const [y, e] of [[y0, 1], [y1, -1]]) { ring(x - 2.4, Math.min(y, y + 5.8 * e), x + 2.4, Math.max(y, y + 5.8 * e)); s.ribbon(Array.from({ length: 13 }, (_, i) => [x + Math.cos(i * 0.2618) * 6.7, y + 1.5 * e + Math.sin(i * 0.2618) * 6.7 * e]), 0.1, 1, white); } }
        s.ribbon([[611, 437.5], [585, 437.5], [578.4, 442.6]], 0.3, 1, red); for (let x = 600; x < 616; x += 3.6) l([x, 461], [x + 2.2, 455.8], gold);
        for (const y of [392.5, 395.5, 398.5, 401.5, 404.5, 407.5, 410.5]) { l([463.4, y], [468.6, y], gold); l([480.6, y], [485.4, y], gold); } for (const y of [414.5, 417.5, 420.5, 423.5, 426.5, 429.5]) l([452.4, y], [457.6, y], gold); for (const y of [275.5, 278.5, 281.5, 284.5, 287.5]) l([472, y], [477, y], gold);
      });

      // Fences: see-through pictures on long strips, with posts.
      const see = (px, draw) => new G.MeshLambertMaterial({ map: tex(px, 128, draw), alphaTest: 0.35, side: G.DoubleSide, vertexColors: true });
      // Chain link is a fine picture with a middle rail; a windscreen is the same with dark cloth laced to it, short of the top.
      const mesh = (wire, rail, cloth) => new G.MeshLambertMaterial({ map: tex(512, 512, (c) => { if (cloth) { c.fillStyle = cloth; c.fillRect(0, 60, 512, 440); } c.strokeStyle = `rgba(${wire},0.8)`; c.lineWidth = 2; for (let i = -512; i < 1024; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 512, 512); c.moveTo(i, 512); c.lineTo(i + 512, 0); c.stroke(); } c.fillStyle = rail; c.fillRect(0, 0, 512, 10); c.fillRect(0, 250, 512, 8); }), transparent: true, depthWrite: false, side: G.DoubleSide, vertexColors: true });
      const mats = { 1: see(128, (c) => { c.fillStyle = iron; for (let x = 4; x < 128; x += 16) c.fillRect(x, 0, 5, 128); c.fillRect(0, 12, 128, 7); c.fillRect(0, 110, 128, 7); }), 2: mesh('150,156,158', '#7d8385'), 3: mesh('58,70,68', '#7d8385', 'rgba(52,64,62,0.86)'), 4: mesh('38,40,42', '#232527') };
      for (const kind of [1, 2, 3, 4]) { const s = new SC.Soup(); for (const [p, H, q] of FENCES) if (q === kind) { const run = along(p, 3); let u = 0; run.forEach((b, i) => { if (i % 3 === 0 || i === run.length - 1) k.add([[box(kind > 1 ? 0.07 : 0.09, H + 0.08, kind > 1 ? 0.07 : 0.09), kind === 4 ? '#232527' : kind > 1 ? '#7d8385' : iron, at(0, H / 2, 0)]], b[0], b[1]); if (!i) return; const a = run[i - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), v = u + L / 2; s.quad([a[0], h(...a), a[1]], [b[0], h(...b), b[1]], [b[0], h(...b) + H, b[1]], [a[0], h(...a) + H, a[1]], [-(b[1] - a[1]) / L, 0, (b[0] - a[0]) / L], [[u, 0], [v, 0], [v, 1], [u, 1]]); u = v; }); } const m = s.mesh(mats[kind]); m.receiveShadow = true; k.scene.add(m); }

      // Plaza furniture: flags, etched glass, benches, the seat wall, ramps and rails.
      for (const [x, y, i] of FLAGS) { const p = [[rod(0.05, 0.1, 9, 6), '#c9ccce', at(0, 4.5, 0)], [box(0.2, 0.2, 0.2), '#d9dcdd', at(0, 9.1, 0)], [rod(0.4, 0.45, 0.12, 7), '#c9ccce', at(0, 0.06, 0)]]; if (i === 1) { for (let j = 0; j < 5; j++) p.push([box(0.05, 0.28, 1.9), j % 2 ? '#eeeae2' : '#b0302f', at(0.05, 8.46 - j * 0.28, 1)]); p.push([box(0.07, 0.8, 0.8), '#2b3a63', at(0.05, 8.2, 0.45)]); } else p.push([box(0.05, 1.4, 1.9), i ? '#24365f' : '#c23434', at(0.05, 7.9, 1)]); k.add(p, x, y, 0.5); }
      { const g = new SC.Soup(); for (const x of GLASS) for (const o of [-1.2, 1.2]) { const a = x + o - 1.12, b = x + o + 1.12, z = h(x, 533.7); g.quad([a, z + 0.1, 533.75], [b, z + 0.1, 533.75], [b, z + 2.3, 533.75], [a, z + 2.3, 533.75], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]); }
        const m = g.mesh(new G.MeshLambertMaterial({ map: tex(128, 128, (c) => { c.fillStyle = '#a9bdbb'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#e6eeec'; c.fillRect(0, 0, 128, 4); c.fillRect(0, 0, 3, 128); c.fillRect(125, 0, 3, 128); c.fillStyle = 'rgba(245,250,248,.75)'; c.fillRect(12, 16, 60, 9); for (let y = 36; y < 104; y += 8) c.fillRect(12, y, 60 + ((y * 7) % 44), 3); }), transparent: true, opacity: 0.62, side: G.DoubleSide, depthWrite: false })); k.scene.add(m); }
      k.wall([[545.4, 533.5], [569.8, 533.5]], 0.22, 0.3, '#74757a');
      for (const x of PLAZA_BEDS) k.add([[box(3.8, 0.42, 0.5), cream, at(0, 0.5, 0.75)], [box(0.5, 0.3, 0.4), '#b5aa94', at(-1.2, 0.15, 0.75)], [box(0.5, 0.3, 0.4), '#b5aa94', at(1.2, 0.15, 0.75)], [box(3.2, 0.08, 0.34), '#6b4a39', at(0, 0.76, 0.6)], [box(3.2, 0.1, 0.06), '#6b4a39', at(0, 0.98, 0.98)], [box(3.2, 0.1, 0.06), '#6b4a39', at(0, 1.14, 1)], [box(3.8, 0.1, 1.4), '#6b5644', at(0, 0.03, -0.3)]], x, 539.8, Math.PI);
      { const y = 0.62, z = h(596, 540), f = (list) => { const p = [], n = []; for (const q of list) for (let i = 2; i < q.length; i++) { const v = [q[0], q[i - 1], q[i]].map((a) => new G.Vector3(...a)), m = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize(); if (m.y < 0) m.negate(); for (const a of v) { p.push(a.x, a.y, a.z); n.push(m.x, m.y, m.z); } } const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new G.Float32BufferAttribute(n, 3)); return g; }, P = SEAT.map(([a, b]) => [a - 596, y, b - 540]);
        k.add([[f([P]), '#e6dbc4', at(0, 0, 0)], [f([[[-6, y + 0.03, 0.3], [6, y + 0.03, 0.3], [3.4, y + 0.03, -1.8], [-3.4, y + 0.03, -1.8]]]), '#7a5f49', at(0, 0, 0)]], 596, 540, 0, z - h(596, 540));
        SEAT.forEach((a, i) => k.wall([a, SEAT[(i + 1) % 4]], y, 0.22, i ? '#d3c6a9' : cream)); for (const x of [-3, -1.6, 1.6, 3]) k.add([[k.ball(1, 7), '#6d7440', at(0, y + 0.3, 0, 0, x, 0, 0.85, 0.55, 0.75)]], 596 + x, 539.3); }
      for (const w of WEDGES) { k.wall(w, 0.5, 0.45, cream); const [x, y] = w[1]; k.add([[rod(0.025, 0.025, 1.3, 6), steel, at(-0.5, 0.65, 0)], [rod(0.025, 0.025, 1.3, 6), steel, at(0.5, 0.65, 0)], [box(1, 0.05, 0.05), steel, at(0, 1.3, 0)]], (x + w[0][0]) / 2, (y + w[0][1]) / 2, x > 596 ? -0.4 : 0.4); }
      // Ramps either side of Pershing's steps.
      { const z = base('Military and Naval Science Building'), rail = (x0, x1, y, a, b, H) => { const L = Math.hypot(x1 - x0, b - a), m = Math.atan2(b - a, x1 - x0), p = []; for (const q of [0.55, 0.95]) p.push([box(L, 0.05, 0.05), steel, at(0, (a + b) / 2 + q, 0, 0, 0, m)]); for (let i = 0; i <= 5; i++) p.push([box(0.05, 1, 0.05), steel, at(-(x1 - x0) / 2 + ((x1 - x0) * i) / 5, a + ((b - a) * i) / 5 + 0.45, 0)]); k.add(p, (x0 + x1) / 2, y, 0, H - h((x0 + x1) / 2, y)); };
        for (const [x0, x1, y, H] of [[580.4, 590.6, 532.2, 1], [576.4, 588.4, 533.3, 0.62], [603.6, 612.4, 532.2, 1]]) { k.wall([[x0, y], [x1, y]], H + z - h((x0 + x1) / 2, y), 0.3, grey); rail(x0, x1, y, H * (x1 > 600 ? 1 : 0.6), H * (x1 > 600 ? 0.5 : 1), z); }
        const dark = '#2c353b', south = (x, w, y0, y1, frame, d = 0) => [...(frame ? [[box(w + 0.5, y1 - y0 + 0.5, 0.12), cream, at(x - 596, (y0 + y1) / 2, 0.02 + d)]] : [[box(w + 0.2, 0.16, 0.16), cream, at(x - 596, y0 - 0.1, 0.05 + d)]]), [box(w, y1 - y0, 0.16), dark, at(x - 596, (y0 + y1) / 2, 0.03 + d)], [box(0.07, y1 - y0, 0.2), '#50585d', at(x - 596, (y0 + y1) / 2, 0.03 + d)], ...[0.33, 0.66].map((q) => [box(w, 0.07, 0.2), '#50585d', at(x - 596, y0 + (y1 - y0) * q, 0.03 + d)])];
        k.add([...south(584, 1.5, 7.2, 9.4), ...south(584, 1.5, 2, 4.9, 1), ...south(610, 1.5, 7.2, 9.4), ...south(610, 1.5, 2, 4.9, 1), ...south(590.2, 1, 4, 11), ...south(603.8, 1, 4, 11), ...[593.6, 597, 600.4].flatMap((x) => [[box(1.9, 3.5, 0.3), '#231f1e', at(x - 596.4, 2.9, 0.12)], [box(0.9, 3.6, 0.5), cream, at(x - 594.7, 2.95, 0.15)]])], 596, 530.1, 0, z - h(596, 530.1));
        for (const [text, x, y, up, w] of [['SACRIFICE              HONOR', 596, 541.13, 0.34, 11], ['COURAGE', 584.6, 533.48, 0.36 + z - h(584.6, 533.48), 2.4]]) k.panel((c, W, H) => { c.fillStyle = '#4b4438'; c.font = `500 ${H * 0.74}px Futura, "Century Gothic", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2, W - 6); }, w > 5 ? 1024 : 256, 48, w, w > 5 ? 0.46 : 0.45, x, y, up, Math.PI / 2, { clear: true }); }
      for (const y of ARCADE) k.add([[box(0.7, 4.6, 0.7), cream, at(0, 1.9, 0)]], 575.7, y); k.wall([[576.14, 456], [576.06, 481]], 4.7, 0.12, cream, { y0: 3.9 });
      // The south door of the Sapp building.
      { const z = base('Lee & Helene Sapp Recreation Facility'), p = [[box(3, 4.4, 0.3), cream, at(0, 3, 0.05)], [box(2, 2.7, 0.34), '#77786f', at(0, 2.3, 0.08)], [box(2, 0.8, 0.34), '#2c353b', at(0, 4.25, 0.08)], [box(0.05, 2.7, 0.38), '#4b4c47', at(0, 2.3, 0.08)]]; for (let i = 0; i < 6; i++) p.push([box(4.6, 0.17 * (i + 1) + 1, 0.4), i % 2 ? '#c6bca6' : '#bbb19b', at(0, (0.17 * (i + 1) - 1) / 2, 2.4 - i * 0.36)]); k.add(p, 572.3, 528, 0, z - h(572.3, 528)); }

      // The utility yard: ribbed fan stacks and pipes on the cooling towers, the red switch house, short white stacks.
      for (const [x, y, r] of TOWERS) { const p = [[rod(r * 0.93, r, 3.2, 10), '#c9cbc8', at(0, 10.6, 0)], [rod(r * 0.8, r * 0.8, 0.1, 8), '#3a3d3e', at(0, 12.2, 0)]]; for (const v of [10.6]) p.push([rod(r + 0.07, r + 0.09, 0.14, 10), '#a3a6a4', at(0, v, 0)]); k.add(p, x, y); }
      for (const x of [540, 544.5, 549, 553.5, 566, 571, 576, 581, 586]) k.add([[rod(0.28, 0.28, 1.5, 8), '#a4a9ab', at(0, 5.6, 0)], [rod(0.28, 0.28, 1.4, 8), '#a4a9ab', at(0, 6.3, 0.6, Math.PI / 2, 0, 0)]], x, x < 560 ? 293.6 : 296.6);
      k.add([[box(23, 4, 4.6), '#b04a3a', at(0, 2, 0)], [box(23.4, 0.25, 5), '#8d8f8c', at(0, 4.1, 0)], ...[-7.5, 4.5].flatMap((x) => [[rod(0.5, 0.5, 11, 8), '#d6d8d5', at(x, 5.5, -4)], [box(0.7, 0.7, 4), '#d6d8d5', at(x, 10.7, -2.4)], [box(1.6, 1.4, 1.6), '#a9aeac', at(x, 4.6, -0.6)]])], 491.6, 361);
      for (const x of [556, 562]) k.add([[rod(0.7, 0.8, 4, 10), '#d8d9d5', at(0, 14.6, 0)]], x, 345);
      for (const y of [285, 322, 352]) k.add([[rod(0.13, 0.18, 12, 7), '#75604e', at(0, 6, 0)], [box(2.6, 0.14, 0.12), '#6b5747', at(0, 11.2, 0)]], 470.6, y);

      // Garage gates: a pale slab on square frames over each drive, with a raised yellow arm.
      for (const y of [123, 181.2]) k.add([[box(3.4, 0.5, 13), '#c9c6bb', at(0, 4.3, 0)], ...[-4.3, 4.3].flatMap((z) => [[box(0.7, 5.6, 0.7), '#cbc6b8', at(0, 2.8, z)], [box(0.7, 0.6, 3), '#cbc6b8', at(0, 5.7, z + Math.sign(z) * 0.9)]]), [box(0.1, 0.55, 2.4), '#33383b', at(1.75, 4.3, -2)], [box(0.12, 0.3, 1.1), '#c23b34', at(1.78, 4.3, 2)], [box(0.5, 1.2, 0.4), '#8f9694', at(0.2, 0.6, 3.4)], [box(0.1, 3.4, 0.1), '#d9b23a', at(0.2, 2.6, 3.4)]], 606.4, y);
      // The turf fields: light masts, goals, two storage boxes, a long shed with a roof over its front, patio tables.
      for (const [x, y] of MASTS) { const e = x < 740 ? 1 : -1; k.add([[rod(0.13, 0.26, 21, 8), '#8b9390', at(0, 10.5, 0)], ...[19.4, 20.8].flatMap((v) => [[box(0.16, 0.16, 3.4), '#6f7775', at(0.1 * e, v, 0)], [box(0.45, 0.55, 3.2), '#c9cecc', at(0.35 * e, v, 0)]])], x, y); }
      for (const [x, y, e] of [[721, 375, 1], [721, 470, -1], [770.6, 375, 1], [770.6, 470, -1]]) k.add([[box(0.12, 2.2, 0.12), '#f0f0ec', at(-2.8, 1.1, 0)], [box(0.12, 2.2, 0.12), '#f0f0ec', at(2.8, 1.1, 0)], [box(5.7, 0.12, 0.12), '#f0f0ec', at(0, 2.2, 0)], ...[-2.8, 2.8].map((q) => [box(0.07, 0.07, 1.8), '#f0f0ec', at(q, 0.06, -0.9 * e)]), [box(5.6, 0.07, 0.07), '#f0f0ec', at(0, 0.06, -1.8 * e)]], x, y);
      for (const [x, y] of [[688.5, 376], [691.1, 376]]) k.add([[box(2.3, 2.6, 12), '#ddcfa8', at(0, 1.35, 0)], ...Array.from({ length: 9 }, (_, i) => [box(2.36, 2.3, 0.12), '#cbbd95', at(0, 1.35, -5.2 + i * 1.3)])], x, y);
      k.add([[box(2.6, 2.7, 13), '#e4dcc8', at(0, 1.35, 0)], [box(4.4, 0.22, 14), '#f0ece0', at(-0.4, 2.85, 0)], ...[-4, 0, 4].map((z) => [box(0.08, 2.1, 1.6), '#53585a', at(-1.32, 1.1, z)])], 690, 425);
      for (const y of [453, 458, 470]) k.add([[rod(0.6, 0.6, 0.07, 8), '#39454f', at(0, 0.76, 0)], [rod(0.06, 0.06, 0.76, 6), '#39454f', at(0, 0.38, 0)], ...[0, 1.571, 3.142, 4.712].map((a) => [box(0.36, 0.06, 0.36), '#39454f', at(Math.cos(a) * 0.95, 0.46, Math.sin(a) * 0.95)])], 689.4, y);

      // Hoops, bollards, and the long seat steps at the foot of the mall.
      for (const [x, y, e] of HOOPS) k.add([[rod(0.09, 0.11, 3.6, 7), '#4a4e50', at(0, 1.8, 0)], [box(0.1, 0.1, 1.2), '#4a4e50', at(0, 3.5, 0.6 * e)], [box(1.8, 1.1, 0.06), '#f0f0ec', at(0, 3.5, 1.2 * e)], [box(0.5, 0.05, 0.5), '#c6532f', at(0, 3.05, 1.5 * e)]], x, y);
      for (const [x, y] of BOLLARDS) k.add([[rod(0.11, 0.12, 1.05, 8), '#232628', at(0, 0.52, 0)]], x, y);
      for (const y of [478.6, 481.8]) k.wall([[1011, y], [1031, y]], 0.45, 0.6, '#cfc7b6');
    },
  });

  // The residence halls' court, Jorgensen Hall, the indoor practice hall, the Champions Club and Behlen.
  // Doors: building, place, way it faces (0 east, turning south), width.
  const DOORS = [['Harper Residence Hall', 773, 54.7, -1.571, 4], ['Harper Residence Hall', 772, 75.2, 1.571, 4], ['Schramm Residence Hall', 783.6, 125, 3.142, 4], ['Schramm Residence Hall', 802.7, 125.2, 0, 3.4], ['Smith Residence Hall', 733.6, 124.3, -1.571, 5], ['Smith Residence Hall', 731.1, 142.9, 1.571, 3.4], ['Smith Residence Hall', 744.9, 142.9, 1.571, 3.4], ['Jorgensen Hall', 872, 397, 0, 5]];
  const LOW = [[[732.8, 86.6], [738.6, 87.4], [744.6, 89], [749.4, 90.8], [753, 92.6]], [[760.8, 97], [763.2, 98.6], [765.2, 100.4]]];

  SC.area({
    map: 'city',
    change(map, t) {
      const rect = (k, x0, y0, x1, y1) => t.ground(k, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
      // The court between the halls is broad concrete round a red brick grove, not thin walks over a lawn.
      rect('paved', 766.4, 77.4, 773.8, 154.5); rect('paved', 730, 77.4, 766.4, 80.8); rect('paved', 729.9, 75, 733.2, 121); rect('paved', 675.4, 119.8, 766.4, 124.6); t.ground('paved', [[752, 124], [766.4, 124], [766.4, 142], [762, 131.4], [757, 126.6]]);
      t.ground('paved', [[723.4, 86.6], [733, 86.8], [744.6, 89], [753.4, 92.8], [765.4, 100.6], [766.6, 106], [752.6, 98.6], [742, 95.2], [733, 94.4], [723.4, 98]]);
      t.ground('bricks', [[733.2, 80.8], [766.4, 80.8], [757.2, 92], [753, 92.2], [744.6, 88.6], [733.2, 86.2]]);
      t.ground('mulch', [[734.2, 97], [741.6, 97.4], [750, 100], [742.4, 109], [734.2, 109]]); rect('paved', 773.8, 126, 781.4, 141);
      t.noTrees(766.2, 77, 774.2, 155); t.noThings(766.2, 77, 774.2, 155); t.noTrees(774, 126, 782, 142); t.noThings(774, 126, 782, 142); t.row([[736, 98.6], [741, 99]], 'shrub', 0.8, 1); t.row([[736, 105.6], [741, 105.6]], 'shrub', 0.8, 1);
      for (const p of LOW) for (let i = 1; i < p.length; i++) t.solidLine(p[i - 1], p[i], 0.3); for (const x of [775.6, 779.6]) for (let y = 128; y < 140; y += 2.4) t.solid(x, y, 0.3);
      rect('mulch', 135.4, 502, 137.8, 604); t.noThings(135, 501, 138, 605);
      t.way('path', 2.4, [[773.4, 540.8], [773.2, 545], [768, 552]]); t.noTrees(770, 539, 777, 548);
      // Jorgensen: entry steps and a long low wall on 16th Street, a south court for bikes, and a stepped lawn on the west.
      rect('paved', 870, 390, 885, 402.6); rect('mulch', 876.8, 368.4, 880.4, 390); t.noTrees(871, 367, 881, 403); t.noThings(871, 367, 881, 403); t.solidLine([876.4, 368.4], [876.4, 390.4], 0.3); for (let y = 370; y < 390; y += 2.6) t.plant(878.6, y, 'yew', 0.55, 2.8);
      rect('paved', 855, 488, 883, 499.6); t.noTrees(855, 487, 883, 500); t.noThings(855, 487, 883, 500); t.solid(860, 498.4, 0.5); for (let x = 868; x < 880; x += 2.4) t.solid(x, 495, 0.3);
      rect('paved', 807.5, 391, 843.4, 402.8); rect('paved', 837.2, 402.8, 843.4, 457.6); rect('paved', 807.5, 451.6, 843.2, 457.6); rect('paved', 804.6, 366, 807.6, 457.6); t.noTrees(808, 390, 843.4, 403); t.noThings(808, 390, 843.4, 458); t.noTrees(837, 402, 843.4, 458);
      for (const w of map.ways) if (w.k === 'steps' && w.p.every(([x, y]) => x > 803 && x < 844 && y > 438 && y < 458)) w.k = 'path';
      for (const y of [443.8, 446.4, 449]) t.solidLine([809.4, y], [834.6, y], 0.3); for (const x of [813, 820, 827, 834]) t.solid(x, 396.8, 1.1);
    },

    looks() {
      const S = 256, W = SC.WALL, r = W.rect, F = SC.FACADES, L = SC.LOOKS_MORE, PALE = '#dcdcd8', STONE = '#d5c8ae', CREAM = '#d3c8b0', SHADE = ['#a3b3ad', '#6f837d', '#465650'], DARK = ['#6f8798', '#34444f', '#18222a'], BLUE = ['#5f93c6', '#2a5a92', '#153559'], BRICK = '#8b5647';
      const front = (m, bay, floor, wall, draw, fit) => ({ map: m, bay, floor, fit, wall, draw });
      Object.assign(F, {
        north_jorg: front(BRICK, 9.4, 5.4, W.brick(BRICK), (c) => { for (const [x, w] of [[14, 48], [88, 16], [128, 34], [196, 16], [226, 24]]) { W.win(c, x, 56, w, 132, { c: w > 40 ? 2 : 1, r: 1, frame: '#5d6a68', edge: 4, bar: 3, glass: SHADE }); r(c, CREAM, x - 2, 188, w + 4, 8); } }),
        north_jorgn: front(BRICK, 5, 10.4, W.brick(BRICK), (c) => { W.win(c, 0, 24, S, 82, { c: 3, r: 1, frame: '#7f8c89', edge: 0, bar: 4, glass: SHADE }); r(c, '#7f8c89', 0, 84, S, 3); r(c, CREAM, 0, 0, S, 26); r(c, CREAM, 0, 106, S, 24); W.win(c, 0, 178, S, 40, { c: 2, r: 1, frame: '#7f8c89', edge: 0, bar: 4, glass: SHADE }); r(c, CREAM, 0, 218, S, 8); }, true),
        north_jglass: front('#7d918c', 4, 4.2, W.smooth('#7d918c', 0), (c) => W.win(c, 0, 0, S, S, { c: 3, r: 2, frame: '#55625f', edge: 0, bar: 4, glass: SHADE })),
        north_hcc: front('#e1e2e0', 6, 12.4, W.ribbed('#e1e2e0', 12), (c) => { r(c, '#7d4a3c', 0, 150, S, 106); r(c, CREAM, 0, 146, S, 8); }, true),
        north_champ: front('#a5714b', 7.6, 3.8, W.ribbed('#a5714b', 10), (c) => { W.win(c, 20, 26, 216, 206, { c: 4, r: 2, frame: '#5a4034', edge: 7, bar: 4, glass: DARK }); }),
        north_arch: front('#d2c09c', 7.6, 3.6, W.stone('#d2c09c', 42), (c) => { c.fillStyle = '#b9a47e'; c.beginPath(); c.moveTo(16, S); c.lineTo(16, 104); c.quadraticCurveTo(128, 34, 240, 104); c.lineTo(240, S); c.fill(); c.fillStyle = '#59544c'; c.beginPath(); c.moveTo(30, S); c.lineTo(30, 114); c.quadraticCurveTo(128, 52, 226, 114); c.lineTo(226, S); c.fill(); W.win(c, 58, 124, 140, 132, { c: 4, r: 2, frame: '#7d766a', edge: 4, glass: DARK }); }),
        north_behlen: front('#5f646a', 6.95, 13.6, W.smooth('#5f646a', 0), (c) => { for (let y = 0; y < S; y += 11) r(c, '#6e7378', 0, y, S, 1.5); for (const [y, q] of [[4, 22], [70, 26], [146, 26]]) W.win(c, 18, y, 220, q, { c: 3, r: 1, frame: '#4a4f53', edge: 4, bar: 3, glass: ['#b9cad4', '#7b93a2', '#4a606e'] }); r(c, '#3c4043', 30, 226, 60, 12); r(c, '#3c4043', 166, 226, 60, 12); r(c, '#a99f8c', 0, 238, S, 18); }, true),
      });
      L['Jorgensen Hall'] = { k: 'north_jorg', h: 16.2, trim: '#8f9694', rf: PALE, zones: [
        { at: [815, 360, 875, 393.9], k: 'north_jorgn', h: 11, trim: CREAM, eave: 1.3, rf: PALE, add: [['words', 'e', 'VOELTE-KEEGAN NANOSCIENCE RESEARCH CENTER', { at: 0.5, y: 5.6, size: 0.5, out: 0.2, col: '#a3987f' }], ['lump', 842, 376.5, 40, 14, 11, 15.9, '#a9afad']] },
        { at: [815, 455, 843.3, 490], k: 'north_bare', h: 7, trim: CREAM, rf: PALE }],
        add: [['patch', 'e', 'north_jglass', 0.012, 0.085, 4.6, 20.4, 1.5, CREAM], ['patch', 'e', 'north_jglass', 0.17, 0.235, 5, 15.8, 0.14], ['patch', 'e', 'north_jglass', 0.09, 0.62, 1.1, 4.5, 0.14], ['plate', 'e', 0.09, 0.625, 4.5, 5, 0.4, CREAM], ['plate', 'e', 0.085, 0.1, 4.2, 21.2, 2.4, CREAM], ['plate', 'e', 0, 0.012, 4.2, 21.2, 2.4, CREAM], ['plate', 'e', 0, 0.1, 4, 4.7, 2.4, CREAM], ['plate', 'e', 0.985, 1, 0, 21.2, 0.9, CREAM],
          ['lump', 862, 436, 16, 68, 16.2, 21.1, '#4a5055'], ['lump', 871.4, 478, 1, 1.2, 16.2, 21.1, CREAM], ['lump', 871.4, 471.5, 1, 1.2, 16.2, 21.1, CREAM], ...[446, 450, 454].map((y) => ['drum', 864, y, 1.1, 0.9, 21.8, 23.8, '#b7bcbd'])] };
      const hall = L['Hawks Championship Center'];
      L['Hawks Championship Center'] = { k: 'barebrick', h: 8, trim: '#e0d6c0', rf: '#3d444d', zones: [{ at: [300.1, 269.7, 363.2, 394.3], k: 'north_hcc', h: 12.4, trim: '#e6e7e5', roof: 'gable', wide: true, loose: true, end: '#e1e2e0', rc: '#c9cbca', add: hall.add.filter((a) => a[1] === 'n' && a[0] !== 'pilasters').map((a) => (a[0] === 'plate' ? ['plate', 'n', 0.36, 0.64, 6.4, 13.4, 0.6, '#f3f4f2'] : a)) }] };
      Object.assign(L['Nebraska Champions Club'], { k: 'north_champ', g: 'north_arch' });
      L['Nebraska Champions Club'].add.push(['lump', 104.2, 530.6, 4, 35, 9, 12.9, '#e3e0d6'], ['plate', 'e', 0.42, 0.58, 4.6, 6.6, 0.4, '#33373b'], ['words', 'e', 'CHAMPIONS CLUB', { y: 5.6, size: 0.5, out: 0.45, col: '#eceeed' }]);
      L['Behlen Laboratory of Physics'] = { k: 'north_behlen', h: 13.6, trim: '#8f8472', eave: 2.6, rf: '#5a6470', add: [['pilasters', 'w', { n: 7, w: 0.6, out: 0.6, col: '#8f8472' }], ['lump', 172.5, 867, 8.6, 25, 13.6, 18.4, '#8d969d'], ['lump', 180.6, 875.6, 8, 7, 13.6, 18.4, '#8d969d'], ...[849.4, 856.3, 863.2, 870.1, 877, 883.6].flatMap((y) => [y - 1.3, y + 1.3].map((v) => ['lump', 163, v, 4.6, 0.25, 13.6, 15.2, '#a1957f'])), ...[850.5, 852.3, 854.1].map((y) => ['drum', 168.4, y, 0.7, 0.5, 13.6, 17.8, '#8fa0a0'])] };
    },

    build(k) {
      const at = SC.at, { box, rod } = k, h = k.land.height, base = baseOf(k), named = (n) => k.map.buildings.find((b) => b.n === n), white = '#dfe0dc', cream = '#d3c8b0', steel = '#8d9391';
      for (const [n, x, y, dir, w] of DOORS) k.add([[box(0.3, 3, w + 0.4), white, at(0.1, 1.5, 0)], [box(0.36, 2.7, w), '#27323a', at(0.12, 1.4, 0)], ...[-0.25, 0, 0.25].map((s) => [box(0.42, 2.8, 0.1), white, at(0.12, 1.4, s * w)]), [box(0.42, 0.1, w), white, at(0.12, 2.25, 0)]], x, y, dir, base(named(n)) - h(x, y));
      for (const p of LOW) k.wall(p, 0.5, 0.45, '#e2ddd0'); const hoop = (x, y, dir) => k.add([[box(0.06, 0.85, 0.06), steel, at(-0.4, 0.42, 0)], [box(0.06, 0.85, 0.06), steel, at(0.4, 0.42, 0)], [box(0.86, 0.06, 0.06), steel, at(0, 0.86, 0)]], x, y, dir);
      for (const x of [775.6, 779.6]) for (let y = 128; y < 140; y += 2.4) hoop(x, y, 0); for (let x = 868; x < 880; x += 2.4) hoop(x, 495, 1.571);
      // Jorgensen's south canopy, street wall, planters and seat steps.
      // Jorgensen's roof slab is seen from below, so it needs an underside.
      k.add([[box(21.8, 0.7, 95), cream, at(0, 21.45, 0)]], 862.9, 441.5, 0, base(named('Jorgensen Hall')) - h(862.9, 441.5));
      k.add([[box(12, 0.6, 9), cream, at(0, 4.5, 0)], [rod(0.4, 0.4, 4.3, 10), '#cfc9bb', at(-2.6, 2.1, 3.4)], [box(7, 3.4, 0.2), '#2c373d', at(1, 1.7, -3.4)]], 862.6, 495); k.wall([[876.4, 368.4], [876.4, 379], [876.4, 390.4]], 0.9, 0.3, '#b9b5ab');
      for (const y of [443.8, 446.4, 449]) k.wall([[809.4, y], [834.6, y]], 0.45, 0.5, '#cfcabd'); for (const x of [813, 820, 827, 834]) k.add([[box(2, 0.5, 2), '#c3bdaf', at(0, 0.25, 0)]], x, 396.8);
    },
  });
})((globalThis.SC = globalThis.SC || {}));
