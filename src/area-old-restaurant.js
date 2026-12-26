// The empty restaurant on Q Street, next to the sandwich place: shut for years, boarded up, and fenced in with its lot.
(function (SC) {
  'use strict';
  const PI = Math.PI, S = PI / 2, N = -PI / 2, W = PI, E = 0, A = (...q) => SC.at(...q);
  // The fence round the lot, and the middle of the building.
  const FENCE = [[673.2, 1135.2], [695.6, 1135.2], [695.6, 1169.4], [697.9, 1170.8], [697.9, 1179.1], [673.2, 1179.1], [673.2, 1135.2]], MID = [685.7, 1149.15], HIGH = 2.1, H = 3.4, SLOPE = 0.6, HALF = 7.6;
  const STUCCO = '#b7a183', PLY = ['#ab8a5d', '#9c7d54', '#8f8168', '#a58f6a'], RUST = '#7a4a30', DARK = '#1b1c1d';

  SC.oldRestaurant = {
    fence: FENCE,
    change(map, t) {
      // The lane round the building is shut, so nobody is sent down it. Its entrance is still there, going nowhere.
      t.noWays((w) => w.k === 'service' && w.p.length > 6 && Math.hypot(w.p[0][0] - 670.5, w.p[0][1] - 1159.5) < 3 && Math.hypot(w.p.at(-1)[0] - 690.5, w.p.at(-1)[1] - 1122.8) < 3);
      t.ground('paved', [[688, 1128], [693, 1128], [694.4, 1132], [686.6, 1132]]); t.noThings(672, 1134.6, 698.4, 1180); t.noTrees(672, 1134.6, 698.4, 1180);
      for (let i = 1; i < FENCE.length; i++) t.solidLine(FENCE[i - 1], FENCE[i], 0.28);
      // Weeds along the wire and in the cracks, and beds that nobody has cut back.
      const r = SC.rng(1436), weed = (x, y, q = 1) => t.plant(x, y, 'prairie', (0.28 + r() * 0.3) * q, (0.35 + r() * 0.6) * q);
      for (let i = 1; i < FENCE.length; i++) { const [a, b] = [FENCE[i - 1], FENCE[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0.6; d < L - 0.4; d += 1.1 + r() * 2.6) { const u = d / L, in1 = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], o = 0.25 + r() * 0.35; weed(a[0] + (b[0] - a[0]) * u + in1[0] * o, a[1] + (b[1] - a[1]) * u + in1[1] * o); } }
      for (const [x, y] of [[676.4, 1147.8], [679.6, 1139.2], [677.2, 1164.4], [684.2, 1166.8], [688.8, 1172.4], [681, 1174.6], [694.2, 1158.6], [694, 1144.8], [691.4, 1166], [686.4, 1176.4]]) for (let i = 0; i < 3; i++) weed(x + (r() - 0.5) * 1.3, y + (r() - 0.5) * 1.3, 0.85);
      for (const [x, y, q, h] of [[680.2, 1143.9, 0.95, 1.5], [679.7, 1157.2, 1.1, 1.8], [680.9, 1159.6, 0.8, 1.2], [693.9, 1163.2, 0.9, 1.5], [682.4, 1163, 0.8, 1.1]]) t.plant(x, y, 'shrub', q, h);
    },
    looks(at) {
      const F = SC.FACADES, P = SC.WALL;
      F.q_derelict = { ...F.plainwall, map: STUCCO, bay: 9, floor: H, wall: P.smooth(STUCCO, 0), draw(c) {
        const r = SC.rng(77); c.fillStyle = 'rgba(84,62,42,.85)'; c.fillRect(0, 214, 256, 42);
        for (let i = 0; i < 26; i++) { const x = r() * 256, L = 30 + r() * 150, g = c.createLinearGradient(0, 0, 0, L); g.addColorStop(0, `rgba(52,42,32,${0.2 + r() * 0.28})`); g.addColorStop(1, 'rgba(52,42,32,0)'); c.fillStyle = g; c.fillRect(x, 0, 2 + r() * 9, L); }
        for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(70,64,48,${0.05 + r() * 0.12})`; c.fillRect(r() * 256, 176 + r() * 60, 8 + r() * 30, 4 + r() * 18); }
        c.strokeStyle = 'rgba(48,38,30,.55)'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { let x = r() * 256, y = r() * 40; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 9; j++) c.lineTo(x += (r() - 0.5) * 16, y += 8 + r() * 12); c.stroke(); }
      } };
      const l = at(686, 1150); delete l.sides; Object.assign(l, { k: 'q_derelict', h: H, roof: 'hip', rc: '#84604c', trim: '#8c7a62', loose: true });
    },
    build(k, sheet, foot) { cells(sheet); lot(k); fence(k, sheet); house(k, sheet, foot); yard(k, sheet); },
  };

  // Pictures on the shared sheet of signs: notices, spray paint, a broken window, and the clean patch where the sign used to be.
  function cells(sheet) {
    const F = '800 ', T = 'Overpass, Arial, sans-serif', text = (c, s, x, y, px, col, w) => { c.fillStyle = col; c.font = F + px + 'px ' + T; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y, w); };
    const wood = (c, w, h, col, seed) => { const r = SC.rng(seed); c.fillStyle = col; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = r() < 0.5 ? 'rgba(60,42,24,.13)' : 'rgba(240,220,180,.09)'; c.fillRect(0, r() * h, w, 1 + r() * 3); } const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(40,34,28,.35)'); g.addColorStop(0.5, 'rgba(40,34,28,0)'); g.addColorStop(1, 'rgba(40,34,28,.3)'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const x of [0, w / 2]) { c.fillStyle = 'rgba(30,22,14,.7)'; c.fillRect(x, 0, 1.6, h); } };
    const spray = (c, p, col, wide) => { c.strokeStyle = col; c.lineWidth = wide; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); };
    sheet.cell('old no', 92, 60, (c, w, h) => { c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#a8232c'; c.fillRect(0, 0, w, 22); text(c, 'NO', w / 2, 12, 17, '#fff'); text(c, 'TRESPASSING', w / 2, 33, 11, '#222', w - 8); text(c, 'not even you', w / 2, 48, 9, '#444', w - 10); });
    sheet.cell('old keep', 92, 60, (c, w, h) => { c.fillStyle = '#d8a82c'; c.fillRect(0, 0, w, h); text(c, 'KEEP OUT', w / 2, 24, 17, '#1d1d1d', w - 8); text(c, 'unsafe floor', w / 2, 44, 10, '#1d1d1d'); c.fillStyle = 'rgba(110,60,24,.35)'; c.fillRect(8, 40, 14, 20); });
    sheet.cell('old for sale', 130, 90, (c, w, h) => { c.fillStyle = '#a5333a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,240,230,.16)'; c.fillRect(0, 0, w, h * 0.5); text(c, 'AVAILABLE', w / 2, 30, 21, '#f0e6dc', w - 10); text(c, 'still', w / 2, 54, 17, '#f0e6dc'); c.fillStyle = 'rgba(240,230,220,.55)'; c.fillRect(20, 70, w - 40, 7); });
    sheet.cell('old ghost', 200, 50, (c, w, h) => { c.fillStyle = '#c9b799'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,52,38,.7)'; c.lineWidth = 3; c.strokeRect(1, 1, w - 2, h - 2); const r = SC.rng(9); for (let i = 0; i < 12; i++) { const x = 12 + i * 16, y = i % 2 ? 12 : 38; c.fillStyle = '#4a3324'; c.fillRect(x, y, 3, 3); c.fillStyle = 'rgba(122,74,48,.5)'; c.fillRect(x, y + 3, 3, 6 + r() * 20); } });
    sheet.cell('old tag a', 170, 84, (c, w, h) => { wood(c, w, h, PLY[1], 5); spray(c, [[18, 62], [20, 24], [38, 60], [42, 22]], '#2f6fae', 7); spray(c, [[58, 30], [52, 46], [62, 60], [74, 48], [70, 30], [58, 30]], '#2f6fae', 7); spray(c, [[88, 64], [90, 26], [106, 28], [104, 44], [90, 46]], '#2f6fae', 7); spray(c, [[140, 26], [122, 26], [122, 60], [142, 60]], '#2f6fae', 7); spray(c, [[122, 43], [136, 43]], '#2f6fae', 7); spray(c, [[12, 74], [150, 70]], '#d8d4c8', 3); });
    sheet.cell('old tag b', 170, 84, (c, w, h) => { wood(c, w, h, PLY[2], 8); c.strokeStyle = '#b8325a'; c.lineWidth = 6; c.beginPath(); c.arc(54, 42, 27, 0, 7); c.stroke(); spray(c, [[45, 34], [45, 38]], '#b8325a', 6); spray(c, [[63, 34], [63, 38]], '#b8325a', 6); spray(c, [[42, 56], [54, 50], [66, 56]], '#b8325a', 5); spray(c, [[96, 60], [104, 26], [118, 58], [130, 24], [146, 60]], '#26272a', 7); });
    sheet.cell('old glass', 110, 84, (c, w, h) => { c.fillStyle = '#5a5043'; c.fillRect(0, 0, w, h); c.fillStyle = '#121416'; c.fillRect(5, 5, w - 10, h - 10); const at = [62, 38]; c.fillStyle = 'rgba(120,140,148,.55)'; for (const [a, b] of [[[5, 5], [60, 5]], [[5, 5], [5, 50]], [[105, 79], [105, 30]], [[105, 79], [40, 79]], [[105, 5], [80, 5]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo((a[0] + b[0]) / 2 * 0.6 + at[0] * 0.4, (a[1] + b[1]) / 2 * 0.6 + at[1] * 0.4); c.fill(); } });
  }

  // Asphalt that has been left to split, with grass in it.
  function lot({ land, scene, G }) {
    const t = SC.canvasTexture(256, 256, (c, w) => {
      const r = SC.rng(12); c.fillStyle = '#77746d'; c.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { c.fillStyle = r() < 0.5 ? 'rgba(40,38,34,.24)' : 'rgba(220,214,200,.2)'; c.fillRect(r() * w, r() * w, 1.4, 1.4); }
      for (let i = 0; i < 7; i++) { const x = 30 + r() * 196, y = 30 + r() * 196, q = 14 + r() * 26, g = c.createRadialGradient(x, y, 1, x, y, q); g.addColorStop(0, 'rgba(38,34,30,.4)'); g.addColorStop(1, 'rgba(38,34,30,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
      for (let i = 0; i < 9; i++) { let x = r() * w, y = r() * w, a = r() * 6.28; const p = [[x, y]]; for (let j = 0; j < 16; j++) { a += (r() - 0.5) * 1.1; p.push([x += Math.cos(a) * 13, y += Math.sin(a) * 13]); } for (const [col, wide] of [['rgba(34,31,27,.75)', 3], ['rgba(96,112,58,.75)', 1.4]]) for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) { c.strokeStyle = col; c.lineWidth = wide; c.beginPath(); p.forEach(([u, v], n) => c[n ? 'lineTo' : 'moveTo'](u + dx, v + dy)); c.stroke(); } }
    }), s = new SC.Soup(); s.flat([FENCE.slice(0, -1)], 0, 9, [1, 1, 1]); const m = SC.drape(s, land).mesh(SC.groundMaterial(t, '#ffffff', true)); m.renderOrder = -18.7; m.receiveShadow = true; m.name = 'old lot'; scene.add(m);
  }

  // One picture of chain link for every fence that needs it.
  let link; SC.chainLink = () => (link = link || SC.canvasTexture(128, 128, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = 'rgba(122,129,132,.8)'; c.lineWidth = 1.3; for (let i = -w; i < w * 2; i += w / 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + w, w); c.moveTo(i + w, 0); c.lineTo(i, w); c.stroke(); } }));

  // Chain link with a rail on top. Some of it leans; one corner has been pulled up from the ground.
  function fence(k, sheet) {
    const { G, rod, box, land, scene } = k, s = new SC.Soup(), GREY = '#878d90', r = SC.rng(31);
    for (let i = 1; i < FENCE.length; i++) {
      const [a, b] = [FENCE[i - 1], FENCE[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3)), dir = Math.atan2(b[1] - a[1], b[0] - a[0]), [ox, oy] = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], pt = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], lean = Array.from({ length: n + 1 }, (_, j) => (j && j < n && r() < 0.3 ? (r() - 0.35) * 0.4 : 0));
      for (let j = 0; j <= n; j++) {
        const p = pt(j / n), tilt = Math.asin(lean[j] / HIGH); if (j || i === 1) k.add([[rod(0.035, 0.035, HIGH + 0.15, 6), GREY, A(0, HIGH / 2, -lean[j] / 2, -tilt)]], ...p, dir); if (j === n) break;
        const q = pt((j + 1) / n), d = L / n, y0 = land.height(...p), y1 = land.height(...q), up = [p[0] + ox * lean[j], y0 + HIGH, p[1] + oy * lean[j]], uq = [q[0] + ox * lean[j + 1], y1 + HIGH, q[1] + oy * lean[j + 1]], torn = (i === 1 && j === 2) || (i === 5 && j === 4) ? 0.75 : 0.04;
        s.quad([p[0], y0 + 0.04, p[1]], [q[0] + ox * (torn - 0.04) * 0.5, y1 + torn, q[1] + oy * (torn - 0.04) * 0.5], uq, up, [ox, 0, oy], [[0, 0], [d, torn], [d, HIGH], [0, HIGH]], [1, 1, 1]);
        const c = [(up[0] + uq[0]) / 2, (up[2] + uq[2]) / 2], g = land.height(...c); k.add([[box(d, 0.045, 0.045), GREY, A(0, (y0 + y1) / 2 + HIGH - g, 0, 0, 0, Math.atan2(y1 - y0, d))]], ...c, Math.atan2(uq[2] - up[2], uq[0] - up[0]));
      }
    }
    const wire = SC.chainLink(), m = s.mesh(new G.MeshLambertMaterial({ map: wire, transparent: true, alphaTest: 0.02, side: G.DoubleSide, vertexColors: true })); m.name = 'old fence'; scene.add(m);
    // Notices, tied on by hand and none of them straight. A chain on the gate.
    for (const [x, y, dir, name, up] of [[678.4, 1135.2, N, 'old no', 1.45], [690.8, 1135.2, N, 'old keep', 1.4], [673.2, 1143, W, 'old keep', 1.5], [673.2, 1168, W, 'old no', 1.4], [695.6, 1150, E, 'old no', 1.45], [685, 1179.1, S, 'old keep', 1.4]]) { sheet.print(name, x, y, dir, land.height(x, y), 0.09, 0, up, 1.05, 0.68); k.add([[box(0.02, 0.72, 1.09), '#6f7375', A(0.07, up, 0)]], x, y, dir); }
    { const x = 673.2, y = 1156.5; k.add([[box(0.09, 0.09, 0.5), '#3a3c3e', A(0.03, 1.1, 0)], [box(0.1, 0.16, 0.12), '#c09a3a', A(0.07, 0.98, 0.06)], ...[-2, 2].map((z) => [rod(0.06, 0.06, 2.4, 8), GREY, A(0, 1.2, z)]), ...[-1, 1].flatMap((z) => [0.2, 1.1].map((h) => [box(0.05, 0.05, 1.96), GREY, A(0, h, z)]))], x, y, W); }
    // Two concrete barriers behind the shut entrance.
    for (const x of [688.6, 691.4]) k.add([[box(2.5, 0.28, 0.56), '#a9a499', A(0, 0.14, 0)], [box(2.5, 0.34, 0.36), '#b2ada1', A(0, 0.42, 0)], [box(2.5, 0.34, 0.2), '#b9b4a8', A(0, 0.72, 0)]], x, 1135.85, (x - 690) * 0.02);
  }

  function house(k, sheet, foot) {
    const { G, box, rod, land } = k, base = foot(MID[0], 1137, N), r = SC.rng(63), on = (parts, x, y, dir) => k.add(parts, x, y, dir, base - land.height(x, y));
    const blot = (w, h) => { const s = new G.Shape(), n = 11; for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, q = 0.62 + (i % n ? r() * 0.38 : 0.2), x = Math.cos(a) * w * 0.5 * q, y = Math.sin(a) * h * 0.5 * q; s[i ? 'lineTo' : 'moveTo'](x, y); } return new G.ShapeGeometry(s).rotateY(S); };
    // Stucco that has come away down to the coat below, and in places to the block.
    const peel = (x, y, dir, list) => on(list.flatMap(([z, up, w, h]) => [[blot(w, h), '#8d7c66', A(0.02, up, z)], [blot(w * 0.55, h * 0.6), '#77604e', A(0.03, up - h * 0.06, z + w * 0.06)]]), x, y, dir);
    peel(681.9, 1141, W, [[2.9, 2.5, 1.5, 1.2], [-3.2, 0.9, 1.6, 1.1]]); peel(678.7, 1150.5, W, [[-3.6, 1.7, 1.7, 1.9], [4, 0.9, 1.4, 1.2]]); peel(681.6, 1158.6, W, [[0.5, 1.9, 2, 1.7]]); peel(691.9, 1141.6, E, [[-3.8, 2.3, 1.5, 1.4], [3.9, 1, 1.6, 1.3]]); peel(692.7, 1151.3, E, [[3.1, 2.1, 1.5, 1.6]]); peel(692.1, 1158.6, E, [[-0.6, 1.4, 2.2, 1.6]]); peel(687, 1161.5, S, [[-3.6, 2, 1.8, 1.5], [3.4, 1.2, 2, 1.3]]);
    // Sheets of plywood over the windows and doors, put up at different times.
    const ply = (x, y, dir, list) => on(list.flatMap(([z, up, w, h, turn = 0]) => { const n = Math.max(1, Math.round(w / 1.22)), out = [[box(0.05, h + 0.12, w + 0.12), '#5b4a3a', A(0.02, up, z)]]; for (let i = 0; i < n; i++) out.push([box(0.04, h + (i % 2) * 0.14, w / n - 0.02), PLY[(r() * 4) | 0], A(0.07 + (i % 2) * 0.03, up + (i % 2) * 0.05, z - w / 2 + (w * (i + 0.5)) / n, turn * (i % 2 ? 1 : -0.4))]); return out; }), x, y, dir);
    ply(681.9, 1141, W, [[-0.4, 1.75, 2.44, 1.5, 0.04]]); ply(678.7, 1150.5, W, [[1.6, 1.25, 1.22, 2.3, 0.03]]); ply(691.9, 1141.6, E, [[0.4, 1.75, 3.6, 1.5, 0.05]]); ply(692.7, 1151.3, E, [[-2.6, 1.2, 1.1, 2.3]]); ply(687, 1161.5, S, [[0, 1.2, 1.9, 2.3, 0.03]]);
    for (const [name, x, y, dir, z, up, w, h, out] of [['old ghost', 678.7, 1150.5, W, -0.6, 2.85, 4.4, 0.86, 0.035], ['old ghost', 691.9, 1141.6, E, 0.2, 2.98, 4, 0.7, 0.035], ['old tag a', 678.7, 1150.5, W, -1.6, 1.4, 2.44, 1.3, 0.09], ['old tag b', 692.7, 1151.3, E, 0.8, 1.5, 2.44, 1.3, 0.09], ['old glass', 681.6, 1158.6, W, -1.9, 1.8, 1.3, 1.1, 0.04], ['old glass', 687, 1161.5, S, -3.1, 1.9, 1.3, 1, 0.045]]) sheet.print(name, x, y, dir, base, out, z, up, w, h);
    // The glass porch on Q Street: a low wall, five leaning panes, most of them boarded, and one gone.
    { const p = [[box(0.16, 0.95, 10.1), '#5b4636', A(1, 0.12, 0)], [box(0.95, 0.12, 10.1), '#6b543f', A(0.5, 2.82, 0)]], tilt = 0.336, pane = (z, w, col, o = 0) => [box(0.05, 2.28, w), col, A(0.625 + o, 1.675, z, 0, 0, tilt)];
      for (let i = 0; i <= 5; i++) p.push(pane(-5 + i * 2, 0.12, '#4a3a2e', 0.03)); for (const [i, col] of [[0, '#27343a'], [1, PLY[0]], [2, PLY[2]], [4, '#2b383e']]) p.push(pane(-4 + i * 2, 1.86, col)); p.push([box(0.05, 1.5, 0.9), PLY[3], A(0.86, 1.2, 1.5, 0.12, 0, tilt)], [box(0.04, 1.9, 0.12), PLY[1], A(0.75, 1.7, -1, 0.6, 0, tilt)], [box(0.3, 2.2, 1.9), DARK, A(0.12, 1.65, 2)]);
      for (const z of [-5, 5]) { const s = new G.Shape(); s.moveTo(0, 0); s.lineTo(1, 0); s.lineTo(1, 0.6); s.lineTo(0.25, 2.8); s.lineTo(0, 2.8); p.push([new G.ShapeGeometry(s), '#57493c', A(0, 0, z)]); } on(p, 686.9, 1136.8, N); }

    // The roof: rows of clay tile with gaps in them, bare felt, a blue sheet held down with blocks, and the plant screen gone to rust.
    const high = (x, z) => H + 0.15 + SLOPE * Math.min(HALF - Math.abs(x), 12.95 - Math.abs(z)), pitch = Math.atan(SLOPE), HOLES = [[-1, -3.4, 2, 1.3], [-1, 3.4, 1.5, 1], [1, -1.6, 1.8, 1.6], [1, 5.2, 1.4, 1.1]], roof = [], gap = (s, x, z) => HOLES.some(([q, cz, a, b]) => q === s && Math.hypot((z - cz) / a, (Math.abs(x) - 4.2) / b) < 1);
    const step = SC.lite ? 0.9 : 0.46, TILE = ['#a8694a', '#9a5d42', '#b27553', '#8e5640'];
    for (const s of [-1, 1]) for (let z = -12.2; z <= 12.2; z += step) { const top = Math.max(0.1, HALF - (12.95 - Math.abs(z))), bits = 6; for (let i = 0; i < bits; i++) { const x0 = HALF - ((HALF - top) * i) / bits, x1 = HALF - ((HALF - top) * (i + 1)) / bits, m = (x0 + x1) / 2; if (x0 - x1 < 0.15 || gap(s, m, z) || r() < 0.035) continue; roof.push([box((x0 - x1) / Math.cos(pitch) - 0.03, 0.09, step * 0.5), TILE[(r() * 4) | 0], A(s * m, high(m, 0) + 0.05, z, 0, 0, -s * pitch)]); } }
    for (const [s, z, a, b] of HOLES) roof.push([blot(b * 2.3, a * 2.2).rotateZ(S), '#3b3733', A(s * 4.2, high(4.2, 0) + 0.03, z, 0, 0, -s * pitch)]);
    roof.push([box(3.1, 0.03, 4.4), '#2f62a0', A(-3.5, high(3.5, 0) + 0.13, 0.4, 0, 0, pitch).multiply(A(0, 0, 0, 0, 0.09, 0))], ...[[-2.3, -1.4], [-4.8, -1.2], [-2.4, 2.2], [-4.7, 2]].map(([x, z]) => [box(0.4, 0.2, 0.2), '#8d8a84', A(x, high(x, z) + 0.24, z, 0, 0.3, pitch)]));
    roof.push([box(3.6, 1.7, 4), '#a08d72', A(1.4, 8, 1), null], [box(3.7, 0.1, 4.1), '#6f6250', A(1.4, 8.88, 1)], [box(0.04, 0.9, 1.3), RUST, A(-0.42, 8.35, 0.6)], [box(0.04, 0.4, 0.8), '#5b3a28', A(-0.42, 8.3, 2.2)], [rod(0.22, 0.22, 1, 10), '#7f8385', A(1.4, 9.3, 1.6)], [rod(0.36, 0.3, 0.2, 10), RUST, A(1.4, 9.85, 1.6)]);
    // A length of gutter that has let go at one end.
    roof.push([box(0.14, 0.13, 5.4), '#6b665d', A(-HALF - 0.1, 2.35, 0.2, 0.42)], [box(0.1, 0.6, 0.1), '#6b665d', A(-7.1, 3.1, -5.9, 0, 0, 0.4)]); on(roof.map((q) => q.slice(0, 3)), ...MID, 0);
  }

  // What has been left behind.
  function yard(k, sheet) {
    const { G, box, rod, ball, land } = k, r = SC.rng(88), tyre = () => new G.TorusGeometry(0.27, 0.11, 7, 14).rotateX(S);
    // The sign by the street: two posts, a frame, and what is left of one panel.
    { const x = 694.1, y = 1137.3, p = [[rod(0.13, 0.15, 7, 9), RUST, A(-0.62, 3.5, 0)], [rod(0.13, 0.15, 7, 9), '#8a5638', A(0.62, 3.5, 0)]]; for (const up of [5.1, 7]) p.push([box(3, 0.14, 0.3), '#6d5241', A(0, up, 0)]); for (const q of [-1.46, 0, 1.46]) p.push([box(0.12, 1.9, 0.3), '#6d5241', A(q, 6.05, 0)]); const s = new G.Shape(); [[-1.4, 5.2], [-0.1, 5.2], [-0.1, 5.9], [-0.55, 6.1], [-0.4, 6.5], [-1, 6.4], [-1.1, 6.9], [-1.4, 6.9]].forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](...q)); p.push([new G.ShapeGeometry(s), '#d9d2c0', A(0, 0, 0.05)], [rod(0.025, 0.025, 1, 5), '#e6e4dc', A(0.7, 6.2, 0, 0, 0, 0.5)], [box(1, 0.7, 1), '#9b968b', A(0, 0.2, 0)]); k.add(p, x, y); }
    { const x = 677, y = 1136.3, g = land.height(x, y); k.add([[box(0.1, 3.5, 0.1), '#b9b2a2', A(-0.95, 1.7, 0)], [box(0.1, 3.5, 0.1), '#b9b2a2', A(0.95, 1.7, 0)], [box(2.1, 1.45, 0.06), '#8a2a30', A(0, 2.85, 0)]], x, y); for (const d of [N, S]) sheet.print('old for sale', x, y, d, g, 0.04, 0, 2.85, 2.04, 1.4); }
    // A bin with its lid back and more beside it than in it.
    k.add([[box(1.9, 1.15, 1.35), '#3f5a48', A(0, 0.68, 0)], [box(2, 0.08, 1.45), '#35493c', A(0, 1.24, 0)], [box(0.95, 0.04, 1.3), '#26282a', A(-0.45, 1.75, -0.72, 1.35)], [box(0.95, 0.04, 1.3), '#26282a', A(0.5, 1.36, 0.05, 0.12)], [box(1.91, 0.3, 0.02), RUST, A(0, 0.32, 0.68)], ...[[-0.5, 1.3, 0.1, 0.36, '#34373a'], [-1.35, 0.24, 0.42, 0.33, '#34373a'], [-1.5, 0.2, -0.3, 0.28, '#d9d6cc'], [-1.95, 0.17, 0.15, 0.25, '#3f4346']].flatMap(([x, y, z, q, c]) => [[ball(q, 7), c, A(x, y, z, 0.12, r() * 3, 0.1, 1.12, 0.78, 0.95)], [new G.ConeGeometry(q * 0.42, q * 0.7, 6), c, A(x, y + q * 0.85, z)], [new G.ConeGeometry(q * 0.24, q * 0.3, 6), c, A(x, y + q * 1.2, z, PI)]]), [box(0.55, 0.4, 0.45), '#a98355', A(1.45, 0.2, -0.3, 0, 0.4, 0)], [box(0.9, 0.03, 0.6), '#a98355', A(0.2, 0.03, 1.2, 0, 0.3, 0)]], 675.6, 1141.6, S);
    // Somebody lives here after all: a raccoon on the bin.
    { const F = '#6f6a64', D = '#2a2826', p = [[ball(0.17, 9), F, A(0, 0.17, 0, 0, 0, 0.35, 1.25, 1, 0.95)], [ball(0.115, 9), '#8b857d', A(0.2, 0.36, 0)], [box(0.05, 0.05, 0.19), D, A(0.28, 0.38, 0)], [ball(0.045, 7), '#d9d4ca', A(0.3, 0.32, 0)], [ball(0.018, 5), D, A(0.345, 0.33, 0)], ...[-1, 1].flatMap((s) => [[ball(0.04, 6), F, A(0.17, 0.47, s * 0.075)], [ball(0.013, 5), '#fff', A(0.308, 0.39, s * 0.045)], [rod(0.03, 0.03, 0.16, 6), D, A(0.15, 0.08, s * 0.09)]])]; for (let i = 0; i < 6; i++) p.push([rod(0.055 - i * 0.005, 0.06 - i * 0.004, 0.075, 7), i % 2 ? D : F, A(-0.22 - i * 0.06, 0.12 + i * 0.02, i * 0.012, 0, 0, S)]); k.add(p, 675.7, 1142.1, W, 1.38); }
    // A sofa, a cart on its side, tyres, a pallet, roof tiles where they fell, and litter against the wire.
    k.add([[box(1.9, 0.4, 0.85), '#6a5a4a', A(0, 0.3, 0)], [box(1.9, 0.6, 0.24), '#5f5041', A(0, 0.66, -0.36, -0.12)], [box(0.24, 0.35, 0.85), '#5f5041', A(-0.84, 0.62, 0)], [box(0.24, 0.35, 0.85), '#5f5041', A(0.84, 0.62, 0)], [box(0.78, 0.16, 0.6), '#7a6856', A(-0.36, 0.56, 0.06)], [box(0.78, 0.16, 0.6), '#7a6856', A(0.6, 0.28, 0.72, 0.5, 0.3, 0)]], 675.7, 1161.4, 0.25);
    { const p = [], bar = (w, h, d, x, y, z) => p.push([box(w, h, d), '#a3a8aa', A(x, y, z)]); for (const x of [-0.42, 0.42]) for (const z of [-0.26, 0.26]) bar(0.025, 0.5, 0.025, x, 0.72, z); for (const y of [0.48, 0.6, 0.72, 0.84, 0.97]) { for (const z of [-0.26, 0.26]) bar(0.86, 0.015, 0.015, 0, y, z); for (const x of [-0.42, 0.42]) bar(0.015, 0.015, 0.52, x, y, 0); } for (let i = 0; i < 7; i++) bar(0.012, 0.012, 0.52, -0.39 + i * 0.13, 0.48, 0); p.push([rod(0.022, 0.022, 0.56, 6), '#a3232c', A(-0.56, 1, 0, S)]); bar(0.8, 0.02, 0.02, 0, 0.16, -0.2); bar(0.8, 0.02, 0.02, 0, 0.16, 0.2); for (const x of [-0.36, 0.36]) for (const z of [-0.2, 0.2]) p.push([rod(0.06, 0.06, 0.03, 8), DARK, A(x, 0.07, z, S)]); const M = A(0, 0.28, 0, S * 0.98); k.add(p.map(([g, c, m]) => [g, c, M.clone().multiply(m)]), 677.6, 1144.2, 0.7); }
    k.add([[tyre(), '#232425', A(0, 0.11, 0)], [tyre(), '#2a2b2c', A(0.04, 0.33, 0.03)], [tyre(), '#232425', A(0.62, 0.11, 0.2)]], 694.6, 1167.2); k.add([...[-0.42, -0.14, 0.14, 0.42].map((z) => [box(1.15, 0.025, 0.16), '#8f7a58', A(0, 0.13, z)]), ...[-0.5, 0.5].map((x) => [box(0.09, 0.1, 0.98), '#7d6a4c', A(x, 0.06, 0)])], 689.5, 1174.4, 0.4);
    for (let i = 0; i < 26; i++) k.add([[box(0.3 + r() * 0.1, 0.05, 0.2), ['#a8694a', '#8e5640', '#b27553'][i % 3], A(0, 0.04, 0, r() * 0.4, r() * 6, r() * 0.4)]], (i % 2 ? 677.4 : 693.9) + (r() - 0.5) * 1.6, 1145 + r() * 13);
    for (let i = 0; i < 40; i++) { const side = i % 4, x = side < 2 ? 674 + r() * 21 : side === 2 ? 673.6 + r() : 676 + r() * 18, y = side < 2 ? (side ? 1135.6 + r() * 0.6 : 1178.6 - r()) : side === 2 ? 1137 + r() * 41 : 1164 + r() * 13; k.add([i % 3 ? [box(0.16 + r() * 0.16, 0.012, 0.14 + r() * 0.1), ['#e6e2d6', '#cfc8b6', '#c4562e', '#8fa9bc'][i % 4], A(0, 0.03, 0, r() * 0.3, r() * 6, r() * 0.3)] : [rod(0.045, 0.035, 0.13, 7), i % 2 ? '#e9e4d8' : '#b5322c', A(0, 0.05, 0, S, 0, r() * 6)]], x, y, r() * 6); }
  }
})((globalThis.SC = globalThis.SC || {}));
