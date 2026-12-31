// 16th Street, Greek row, Neihardt, Knoll and Saint Thomas Aquinas: street trees, house fronts, raised lawns, wood poles and meters.
(function (SC) {
  'use strict';
  const NORTH = -Math.PI / 2, SOUTH = Math.PI / 2, WEST = Math.PI, EAST = 0, WHITE = '#efeee8', STONE = '#cdbf9f', SLATE = '#5a5d63';
  // Middle of 16th Street at a given y: it leans slightly west as it runs south.
  const LINE = [[572, 888.9], [662, 888.4], [734, 888.3], [773, 887.9], [875, 887], [986, 886.5], [1060, 886.1]];
  const mid = (y) => { for (let i = 1; i < LINE.length; i++) if (y <= LINE[i][0] || i === LINE.length - 1) { const [a, b] = [LINE[i - 1], LINE[i]]; return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]); } };

  // Utility poles: y along 16th, and the side of the street.
  const POLES = [[590, -1], [628, -1], [677, -1], [713, -1], [750, -1], [788, -1], [824, -1], [858, -1], [900, -1], [929, -1], [962, -1]].map(([y, s]) => [mid(y) + s * 8.1, y]), ACROSS = [[668, 1, 2], [757, 1, 4], [926, 1, 9]].map(([y, s, to]) => [mid(y) + s * 8.1, y, to]);
  // Raised lawns: outer edge of the bank at the foot, the flat top, height, and stairs [x, y, direction, width] at the foot of the steps.
  const LAWNS = [
    { foot: [834, 851, 871.6, 863.9], top: [836, 850, 869.8, 862.1], h: 0.9, stairs: [852.2, 863.9, SOUTH, 3] },
    { foot: [904.9, 908.6, 913, 936.2], top: [906.6, 909.8, 913, 935], h: 0.9, stairs: [904.9, 924.6, WEST, 2.2] },
    { foot: [984.2, 978, 1002.6, 984.6], top: [985.4, 978, 1001.4, 982.8], h: 0.9, stairs: [993, 984.6, SOUTH, 2.4] },
  ];
  const METERS = [];
  // Openings of the arcade along the south front of Othmer Hall: middle and width. The widest is the main entrance.
  const ARCHES = [[931.2, 3.4], [935.5, 3.4], [939.8, 3.4], [949.6, 7.4], [959.4, 3.4], [963.7, 3.4], [968, 3.4], [972.3, 3.4], [976.6, 3.4]], ARCADE = 544.9;
  // Kiewit Hall: the round planter on Vine Street, the round bed behind the hall, and seat walls stepping up to the mall.
  const POT = [991.4, 547.4, 3.3], RING = [1051.8, 493, 6.1], TIERS = [477.8, 480.6, 483.4], BOLLARDS = [986, 989.5, 1000, 1003.5, 1007, 1019, 1022.5, 1026];
  // Cather Dining: tables under red umbrellas, and square tree pits beside them.
  const TABLES = [[1047.6, 817], [1050.6, 819.8], [1047.4, 822.6], [1050.4, 825.4], [1047.2, 828.2], [1050.2, 831]], PITS = [815.5, 820.5, 825.5, 830.5], LOBBY = [1094.6, 1101.4, 1108.2, 1123];

  function plazas(map, t) {
    // The upper floors of Othmer Hall stand over the walk beside Vine Street, so the hall reaches out to the arches
    // and the walk becomes a passage, open to the south through every arch.
    const oth = map.buildings.find((b) => b.n === 'Othmer Hall'), i = oth.o.findIndex((p) => p[0] === 982.5);
    oth.o.splice(i + 1, 1, [981.5, 539.5], [981.5, ARCADE], [927.4, ARCADE]);
    Object.assign(map.passes.find((p) => p.a[0] === 928.8), { a: [927.2, 542], b: [981.7, 542], w: 4.6 });
    for (const [x, w] of ARCHES) map.passes.push({ a: [x, 542], b: [x, ARCADE], w });
    t.noTrees(925, 538, 984, 548.5);
    for (const [a, b] of [[928, 944.5], [961.5, 980]]) { t.ground('mulch', [[a, 546.4], [b, 546.4], [b, 549.8], [a, 549.8]]); t.fillBed(a + 0.6, 547, b - 0.6, 549.4, 'shrub', 0.6, 0.8, 1.5); }

    // Kiewit Hall: concrete from the glass to the kerb in front, and a wide paved court behind.
    t.noWays((w) => w.k === 'path' && w.p.length === 3 && w.p[0][0] === 988.4 && w.p[2][0] === 988.1);
    t.ground('paved', [[984, 540.4], [997.3, 540.4], [997.3, 544.4], [1034.6, 544.4], [1034.6, 557], [984, 557]]); t.noTrees(983, 540, 1035, 558); t.noThings(983, 540, 1035, 558);
    for (const e of [-1.5, 0, 1.5]) t.solid(POT[0] + e, POT[1], 2.7); for (const [x, y, r] of [[-1.9, 0.2, 1.7], [1.8, -0.2, 1.5]]) t.tree(POT[0] + x, POT[1] + y, 'crab', r, 4.6); for (const [x, y] of [[-3, -0.8], [-0.4, 1.3], [0.5, -1.4], [3.1, 0.7], [0.1, 0.1]]) t.plant(POT[0] + x, POT[1] + y, 'prairie', 0.4, 0.5);
    for (const x of BOLLARDS) t.solid(x, 556.2, 0.15);
    t.ground('paved', [[1034.6, 466], [1064, 466], [1068, 480], [1074.8, 502], [998, 501.2], [999, 489], [1003, 485.4], [1034.6, 485.4]]); t.noTrees(1000, 475.4, 1075, 501); t.noThings(1000, 475.4, 1075, 501);
    t.ground('mulch', Array.from({ length: 24 }, (_, i) => [RING[0] + Math.cos(i * 0.2618) * RING[2], RING[1] + Math.sin(i * 0.2618) * RING[2]])); for (let i = 0; i < 40; i++) t.solid(RING[0] + Math.cos(i * 0.157) * RING[2], RING[1] + Math.sin(i * 0.157) * RING[2], 0.4);
    for (let i = 0; i < 13; i++) t.plant(RING[0] + Math.cos(i * 0.483) * 4.6, RING[1] + Math.sin(i * 0.483) * 4.6, 'prairie', 0.5, 0.6);
    t.ground('mulch', [[1015.5, 477], [1033.6, 477], [1033.6, 484], [1015.5, 484]]); for (const y of TIERS) { t.solidLine([1015.5, y], [1033.6, y], 0.3); if (y < 483) t.row([[1016.4, y + 1.4], [1032.8, y + 1.4]], 'prairie', 0.5, 0.6, 1.6); }

    // Cather Dining Center: a paved court with one long planting bed, tree pits and tables.
    t.noWays((w) => w.k === 'path' && w.p.some(([x, y]) => (x === 1054.3 && y === 813.5) || (x === 1050.4 && y === 810.4)) && w.p.every(([x, y]) => x > 1030 && x < 1068 && y > 802 && y < 845));
    t.noWays((w) => w.k === 'path' && w.p.length === 2 && w.p[0][0] === 1056.9 && w.p[0][1] === 836.4);
    t.ground('paved', [[1024, 807], [1035.6, 805.6], [1063.4, 803.8], [1067.9, 836.4], [1085.6, 834.2], [1095, 831], [1095, 844], [1024, 844]]); t.noThings(1024, 804, 1068, 844); t.noTrees(1030, 804, 1066, 843);
    t.ground('mulch', [[1035.6, 813], [1043.6, 812], [1045, 834.6], [1037.4, 835.6]]); t.fillBed(1037.8, 814, 1042.8, 834, 'prairie', 0.7, 0.9, 1.5); for (const y of [817, 824, 831]) t.tree(1040.2, y, 'crab', 1.8, 4.6);
    for (const [a, b] of [[[1035.6, 813], [1043.6, 812]], [[1043.6, 812], [1045, 834.6]], [[1045, 834.6], [1037.4, 835.6]], [[1037.4, 835.6], [1035.6, 813]]]) t.solidLine(a, b, 0.3);
    for (const y of PITS) { t.ground('mulch', [[1056.4, y - 0.9], [1058.2, y - 0.9], [1058.2, y + 0.9], [1056.4, y + 0.9]]); t.tree(1057.3, y, 'locust', 1.9, 6); }
    for (const [x, y] of TABLES) t.solid(x, y, 0.8);

    // University Suites: round columns hold up the big canopy over the lobby. Neihardt: the double stair and the fire stair on 17th Street's side.
    for (const x of LOBBY) t.solid(x, 941.4, 0.35); t.ground('paved', [[1088, 938], [1124, 938], [1124, 943.6], [1088, 943.6]]); for (const [x, y] of [[1089.6, 936], [1090, 932.4]]) t.solid(x, y, 0.8);
    t.solidLine([966.2, 797.6], [966.2, 808.8], 0.5); t.solidLine([963.4, 797.6], [966.2, 797.6], 0.5); t.solidLine([963.4, 808.8], [966.2, 808.8], 0.5); t.solidLine([964.6, 779], [964.6, 787.4], 0.5);
  }

  // Tools for shaping a house by hand: its floor level, a kit of pieces, and a painted front. marks-today.js uses them too.
  SC.houseKit = (k) => {
    const queue = [];
    const { map, land } = k, G = k.G, W = SC.WALL;
    // Floor level of a building, worked out the way its walls are.
    const floor = (n) => { const b = map.buildings.find((q) => q.n === n), hs = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [land.height(...a), land.height((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; }); return Math.min(...hs) * 0.6 + (hs.reduce((p, q) => p + q) / hs.length) * 0.4; };
    const poly = (pts) => { const g = new G.BufferGeometry(), v = []; for (let i = 2; i < pts.length; i++) v.push(...pts[0], ...pts[i - 1], ...pts[i]); g.setAttribute('position', new G.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
    // Collects pieces given in map metres, with heights above one floor level.
    const site = (ax, ay, base) => { const parts = [], s = {
      base, box: (x0, x1, y0, y1, h0, h1, col) => parts.push([k.box(x1 - x0, h1 - h0, y1 - y0), col, k.at((x0 + x1) / 2 - ax, (h0 + h1) / 2, (y0 + y1) / 2 - ay)]),
      face: (col, ...pts) => parts.push([poly(pts.map(([x, y, h]) => [x - ax, h, y - ay])), col, null]), pin: (x, y, h0, h1, r, col) => parts.push([new G.CylinderGeometry(r, r, h1 - h0, 3, 1, true), col, k.at(x - ax, (h0 + h1) / 2, y - ay)]), // a thin bar: three sides, no ends
      rod: (x, y, h0, h1, r0, r1, col, n = 6) => parts.push([k.rod(r1, r0, h1 - h0, n), col, k.at(x - ax, (h0 + h1) / 2, y - ay)]),
      // A pitched roof over a rectangle; along: 'x' or 'y' is the way the ridge runs. ends are the colours of the two gables.
      roof(x0, y0, x1, y1, along, h, up, col, ends, o = 0.45) {
        const Y = along === 'y', [a0, a1, b0, b1] = Y ? [y0, y1, x0, x1] : [x0, x1, y0, y1], m = (b0 + b1) / 2, d = (o * up) / (m - b0), p = (a, b, z) => (Y ? [b, a, z] : [a, b, z]);
        for (const [b, e] of [[b0, -1], [b1, 1]]) { s.face(col, p(a0 - o, b + e * o, h - d), p(a1 + o, b + e * o, h - d), p(a1 + o, m, h + up), p(a0 - o, m, h + up)); s.face('#d9d3c4', p(a0 - o, b + e * o, h - d - 0.22), p(a1 + o, b + e * o, h - d - 0.22), p(a1 + o, b + e * o, h - d), p(a0 - o, b + e * o, h - d)); }
        if (ends) for (const a of [a0, a1]) s.face(ends, p(a, b0, h), p(a, b1, h), p(a, m, h + up));
      },
      // A barn shaped roof with its ridge north and south: steep slates to a break, then a gentle slope. bend: how far in and how high the break is.
      gambrel(x0, y0, x1, y1, h, up, col, [a, z] = [1.3, 3], o = 0.3) { const m = (x0 + x1) / 2, q = (x, y, e) => [x, y, e]; for (const [x, e] of [[x0, 1], [x1, -1]]) { s.face(col, q(x - e * 0.35, y0 - o, h - 0.25), q(x - e * 0.35, y1 + o, h - 0.25), q(x + e * a, y1 + o, h + z), q(x + e * a, y0 - o, h + z)); s.face(col, q(x + e * a, y0 - o, h + z), q(x + e * a, y1 + o, h + z), q(m, y1 + o, h + up), q(m, y0 - o, h + up)); } },
      // A steep slated top storey with a flat roof behind it.
      mansard(x0, y0, x1, y1, h, up, a, col, top = '#5b5a57') { const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], d = [[x0 + a, y0 + a], [x1 - a, y0 + a], [x1 - a, y1 - a], [x0 + a, y1 - a]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; s.face(col, [...c[i], h], [...c[j], h], [...d[j], h + up], [...d[i], h + up]); } s.face(top, ...d.map((v) => [...v, h + up])); s.box(x0 - 0.25, x1 + 0.25, y0 - 0.25, y1 + 0.25, h - 0.3, h + 0.02, '#efeee8'); s.box(x0 + a - 0.12, x1 - a + 0.12, y0 + a - 0.12, y1 - a + 0.12, h + up - 0.06, h + up + 0.1, '#d9d6cc'); },
      // A roof that runs back from a gable front to the main ridge. dir -1 looks west, 1 east.
      cross(x, y0, y1, dir, back, h, up, col) { const m = (y0 + y1) / 2, o = 0.35, d = (o * up) / (m - y0); for (const [y, e] of [[y0, -1], [y1, 1]]) s.face(col, [x + dir * o, y + e * o, h - d], [x + dir * o, m, h + up], [back, m, h + up], [back, y + e * o, h - d]); },
      dormer(x, y, h, dir, col, rc) { const c = Math.round(Math.cos(dir)), n = Math.round(Math.sin(dir)), q = (a, b, z) => [x + c * a - n * b, y + n * a + c * b, z], b2 = (a0, a1, b0, b1, z0, z1, cc) => { const [p, r] = [q(a0, b0), q(a1, b1)]; s.box(Math.min(p[0], r[0]), Math.max(p[0], r[0]), Math.min(p[1], r[1]), Math.max(p[1], r[1]), z0, z1, cc); }; b2(-2, 0, -0.7, 0.7, h, h + 1.5, col); b2(0, 0.05, -0.42, 0.42, h + 0.25, h + 1.35, '#2b3a43'); s.face(col, q(0.02, -0.7, h + 1.5), q(0.02, 0.7, h + 1.5), q(0.02, 0, h + 2.05)); for (const e of [-1, 1]) s.face(rc, q(0.25, e * 0.95, h + 1.32), q(0.25, 0, h + 2.12), q(-2.6, 0, h + 2.12), q(-2.6, e * 0.95, h + 1.32)); },
      // A hipped roof over a rectangle, with a deep eave if o is large.
      hip(x0, y0, x1, y1, h, up, col, o = 0.5, edge = '#d9d3c4') { const X0 = x0 - o, X1 = x1 + o, Y0 = y0 - o, Y1 = y1 + o, r = Math.min(X1 - X0, Y1 - Y0) / 2, wide = X1 - X0 > Y1 - Y0, my = (Y0 + Y1) / 2, mx = (X0 + X1) / 2, A = wide ? [X0 + r, my] : [mx, Y0 + r], B = wide ? [X1 - r, my] : [mx, Y1 - r], T = h + up;
        const c = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], tops = wide ? [[A, B], [B], [B, A], [A]] : [[A], [A, B], [B], [B, A]]; for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4], t = tops[i]; s.face(col, [...p, h], [...q, h], ...t.slice().reverse().map((v) => [...v, T])); s.face(edge, [...p, h - 0.24], [...q, h - 0.24], [...q, h], [...p, h]); } s.face(edge, ...c.map((v) => [...v, h - 0.24])); },
      done: () => k.add(parts, ax, ay, 0, base - land.height(ax, ay)) }; return s; };
    // A brick front with a gable, drawn in metres: u from the left as you face it, z up from the floor.
    const front = (base, x, y, dir, w, eave, up, [brick, mortar], draw, { flat = false, shape = null, px = 80 } = {}) => {
      const H = eave + up, R = Math.min(px, 1000 / Math.max(w, H)), pw = Math.round(w * R), ph = Math.round(H * R);
      queue.push({ pw, ph, w, H, x, y, z: base + H / 2, dir, paint: (c) => {
        const Z = (z) => ph - z * R; c.save(); c.beginPath(); if (shape) shape.forEach(([u, z], i) => c[i ? 'lineTo' : 'moveTo'](u * R, Z(z))); else { c.moveTo(0, ph); c.lineTo(0, Z(eave)); c.lineTo(flat ? 0 : pw / 2, 0); c.lineTo(pw, flat ? 0 : Z(eave)); c.lineTo(pw, ph); } c.closePath(); c.clip();
        if (brick) { const s = (3.4 * R) / 256, tile = typeof brick === 'function' ? brick : W.brick(brick, mortar); c.save(); c.scale(s, s); for (let i = 0; i * 256 * s < pw; i++) for (let j = 0; j * 256 * s < ph; j++) { c.save(); c.translate(i * 256, j * 256); c.beginPath(); c.rect(0, 0, 256, 256); c.clip(); tile(c); c.restore(); } c.restore(); }
        const d = { R, rect: (u, z, a, b, col) => W.rect(c, col, u * R, Z(z + b), a * R, b * R), win: (u, z, a, b, o = {}) => { const e = o.ring; if (e) { c.fillStyle = o.ringCol || '#e2d3ae'; c.beginPath(); if (o.arch) { c.moveTo((u - e) * R, Z(z)); c.lineTo((u - e) * R, Z(z + b - a / 2)); c.quadraticCurveTo((u - e) * R, Z(z + b + e * 0.6), (u + a / 2) * R, Z(z + b + e)); c.quadraticCurveTo((u + a + e) * R, Z(z + b + e * 0.6), (u + a + e) * R, Z(z + b - a / 2)); c.lineTo((u + a + e) * R, Z(z)); } else c.rect((u - e) * R, Z(z + b + e), (a + 2 * e) * R, (b + 2 * e) * R); c.fill(); }
            c.save(); c.beginPath(); if (o.arch) { c.moveTo(u * R, Z(z)); c.lineTo(u * R, Z(z + b - a / 2)); c.quadraticCurveTo(u * R, Z(z + b - 0.1), (u + a / 2) * R, Z(z + b)); c.quadraticCurveTo((u + a) * R, Z(z + b - 0.1), (u + a) * R, Z(z + b - a / 2)); c.lineTo((u + a) * R, Z(z)); c.closePath(); } else c.rect(u * R, Z(z + b), a * R, b * R); c.clip(); W.win(c, u * R, Z(z + b), a * R, b * R, { c: o.c || 2, r: o.r || 3, frame: o.frame || '#3b352f', glass: o.glass || ['#5d7480', '#2c3d47', '#151f26'], edge: 0.06 * R, bar: Math.max(1.5, 0.05 * R) }); c.restore(); },
          disc: (u, z, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(u * R, Z(z), r * R, 0, 7); c.fill(); }, 
          // Corner stones up an edge, a see-through opening, and a half timbered gable with a post in the middle and two leaning struts.
          quoin: (u, z0, z1, side, col, w = 0.55) => { for (let z = z0, i = 0; z < z1 - 0.2; z += 0.36, i++) { const l = i % 2 ? w : w * 0.6; W.rect(c, col, (side > 0 ? u : u - l) * R, Z(z + 0.34), l * R, 0.34 * R); } },
          hole: (u, z, a, b) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(u * R, Z(z)); c.lineTo(u * R, Z(z + b - a / 2)); c.arc((u + a / 2) * R, Z(z + b - a / 2), (a / 2) * R, Math.PI, 0); c.lineTo((u + a) * R, Z(z)); c.fill(); c.restore(); },
          timber: (z0, col, wood, posts, t = 0.2) => { W.rect(c, col, 0, 0, pw, Z(z0)); W.rect(c, wood, 0, Z(z0 + t / 2), pw, t * R); for (const u of posts) W.rect(c, wood, (u - t / 2) * R, 0, t * R, Z(z0)); },
          strut: (u0, z0, u1, z1, wood, t = 0.18) => { c.strokeStyle = wood; c.lineWidth = t * R; c.beginPath(); c.moveTo(u0 * R, Z(z0)); c.lineTo(u1 * R, Z(z1)); c.stroke(); },
          text: (s, u, z, size, col) => { c.fillStyle = col; c.font = `700 ${size * R * 1.35}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, u * R, Z(z)); }, cope: (col, t = 0.3) => { c.strokeStyle = col; c.lineWidth = t * R * 2; c.beginPath(); c.moveTo(0, Z(eave)); c.lineTo(pw / 2, 0); c.lineTo(pw, Z(eave)); c.stroke(); } };
        draw(d); c.restore();
      } });
    };
    // Fronts are painted side by side on a few large sheets, so a whole street of them costs only a few draws.
    const flush = () => {
      const S = 2048, GAP = 8, sheets = [], rows = [];
      // Tallest first, each into the first row with room left at its end, so the sheets stay small.
      for (const f of queue.sort((a, b) => b.ph - a.ph)) {
        let row = rows.find((r) => r.x + f.pw <= S);
        if (!row) { let on = sheets.find((q) => q.h + GAP + f.ph <= S); if (!on) sheets.push(on = { h: -GAP, list: [] }); rows.push(row = { x: 0, y: on.h + GAP, on }); on.h = row.y + f.ph; }
        row.on.list.push([f, row.x, row.y]); row.x += f.pw + GAP;
      }
      for (const { list, h } of sheets) {
        const sheet = function* (c) { for (const [f, x, y] of list) { c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, f.pw, f.ph); c.clip(); f.paint(c); c.restore(); yield; } };
        sheet.spots = list.map(([f, x, y]) => ({ x, y, w: f.pw, h: f.ph, draw: f.paint, at: [f.x, f.y, f.x, f.y, Math.min(f.w, 12)] })); // so each front has a colour of its own until the sheet is painted (src/later.js)
        const t = SC.canvasTexture(S, h, sheet, false), pos = [], nor = [], uv = [], idx = [];
        for (const [f, x, y] of list) { const n = pos.length / 3, c = Math.cos(f.dir), q = Math.sin(f.dir); for (const [e, u] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(f.x + e * q * f.w / 2, f.z + (u - 0.5) * f.H, f.y - e * c * f.w / 2); nor.push(c, 0, q); uv.push((x + (e > 0 ? f.pw : 0)) / S, 1 - (y + (u ? 0 : f.ph)) / h); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); }
        const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new G.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new G.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
        const m = new G.Mesh(g, SC.wallLight(new G.MeshLambertMaterial({ map: t, alphaTest: 0.4 }), false)); m.receiveShadow = true; k.scene.add(m);
      }
      queue.length = 0;
    };
    return { floor, site, front, flush };
  };

  SC.area({ map: 'city',
    change(map, t) {
      // Lane lines stop at S Street, so 16th becomes two ways that meet there. S Street and 17th north of R have no centre line.
      const big = map.ways.find((w) => w.n === 'North 16th Street' && w.p.some((p) => p[1] === 874.8) && w.p.length > 5);
      if (big) { const i = big.p.findIndex((p) => p[1] === 874.8), q = { ...big, p: big.p.slice(i) }; big.p = big.p.slice(0, i + 1); map.ways.push(q); }
      for (const w of map.ways) if (w.k === 'road' && w.w === 9 && (w.n === 'S Street' ? w.p[0][0] > 780 : w.n === 'North 17th Street' && w.p[0][1] === 1000.4)) w.w = 8.9;

      const off = (x, y, but) => { let best = 1e9; for (const w of map.ways) { if (w === but || (but === true && w.k === 'road')) continue; for (let i = 1; i < w.p.length; i++) { const [a, b] = [w.p[i - 1], w.p[i]], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); best = Math.min(best, Math.hypot(a[0] + dx * u - x, a[1] + dy * u - y) - w.w / 2); } } return best; };

      // Surveyed trees that the parked cars had pushed out: they stand on the grass, clear of the kerb.
      for (const q of [[930.6, 989, 'redoak', 4.8, 15.2], [922.6, 989.1, 'redoak', 7.2, 14.6], [912.7, 989.2, 'redoak', 6.8, 15.1], [896.1, 975.9, 'locust', 4.9, 12.4], [896.1, 952.5, 'coffeetree', 4.4, 13], [1061.2, 990.3, 'maple', 5.3, 14.8], [1076.5, 990.1, 'maple', 4.5, 14.4], [1067.2, 1009, 'maple', 5.7, 12.4], [1009.8, 622, 'coffeetree', 5.8, 13.5]]) t.tree(...q);
      // The great spreading oak by Neihardt is wider than the survey says.
      t.noTrees(901, 756.5, 903.4, 758.6); t.tree(902.6, 757.6, 'elm', 7.8, 18.5);
      for (const q of [
        [877, 944.5, 'redoak', 5.8, 17.5], [877, 955, 'elm', 6, 18], [903.4, 911, 'elm', 5.6, 14.5], [903.4, 933, 'elm', 5.8, 15], 
        [870, 677, 'elm', 6.2, 14.5], [870, 697, 'redoak', 6, 14], [904.6, 660, 'elm', 7.8, 20], [905, 634, 'elm', 6.4, 15.5], [908.6, 704.2, 'locust', 2.2, 9.5],
        [929, 1009.3, 'maple', 3.9, 8.6], [951, 1009.4, 'maple', 4, 9], [972, 1009.5, 'maple', 3.8, 8.4], [985, 1009.5, 'maple', 3.9, 8.8], [902.8, 1032, 'crab', 1.9, 4.6], [902.8, 1041, 'crab', 2, 4.8], [902.8, 1050, 'crab', 1.9, 4.5], [974.6, 950, 'locust', 5.4, 13], [975, 972, 'spruce', 3.1, 10.2],
      ]) t.tree(...q);
      for (const y of [896.5, 902, 908, 914, 920]) t.tree(870.7, y, 'linden', 2.7, 10);

      // Clipped planting by the houses.
      t.row([[1001.2, 951], [1001.2, 975]], 'yew', 0.8, 1.7, 1.1); t.row([[951.6, 981], [954.6, 981]], 'yew', 0.7, 0.9, 1.4); t.row([[959.4, 981], [962.6, 981]], 'yew', 0.7, 0.9, 1.4); t.fillBed(1028.6, 984, 1036, 985.6, 'prairie', 0.6, 1);

      // The strip between kerb and walk: brick by Neihardt and Chi Omega, broken concrete on the west side.
      const strip = (kind, y0, y1, s, x) => t.ground(kind, [[mid(y0) + s * 7.4, y0], [mid(y1) + s * 7.4, y1], [x, y1], [x, y0]]);
      strip('bricks', 740.5, 800, 1, 898.2); strip('bricks', 870, 880.5, 1, 897.7); strip('bricks', 885, 901, 1, 897.6); strip('paved', 678, 733, -1, 876.2);

      // Round box bushes in a row, set a little out of line.
      const balls = (x, y0, y1) => { for (let y = y0, i = 0; y <= y1; y += 1.12, i++) t.plant(x + (i % 2 ? 0.14 : -0.14), y, 'yew', 0.5, 0.78); };
      // What stands in front of the houses: fences, walls, walks and beds. marks-today.js draws them.
      for (const [y0, y1] of [[733.6, 746.3], [749.5, 763.4]]) t.solidLine([871.4, y0], [871.4, y1], 0.3); t.ground('paved', [[866, 746.8], [873.4, 746.8], [873.4, 749], [866, 749]]); t.ground('mulch', [[865.4, 735.5], [871, 735.5], [871, 746], [865.4, 746]]); t.ground('mulch', [[865.4, 750], [871, 750], [871, 761], [865.4, 761]]); t.fillBed(866.4, 736, 870.4, 745.4, 'shrub', 0.7, 0.9, 2.1); t.fillBed(866.4, 750.8, 870.4, 760, 'shrub', 0.7, 0.9, 2.1); t.noTrees(864, 733, 873, 764);
      for (const [x, y] of [[869.6, 764.2], [869, 648.6]]) t.solid(x, y, 0.3); t.solid(879.5, 632, 0.45); t.solidLine([868, 694.6], [869.8, 694.6], 0.5); t.noTrees(866, 640, 872, 652);
      balls(870.6, 790.8, 804.6); t.ground('paved', [[866.8, 791.4], [869.6, 791.4], [869.6, 805.4], [866.8, 805.4]]); t.ground('paved', [[867.6, 779.4], [870.6, 779.4], [870.6, 789], [867.6, 789]]); t.noTrees(866.8, 778, 873, 806); for (const y of [783, 795]) t.tree(872, y, 'maple', 1.7, 5.2);
      for (const [a, b] of [[[871.2, 812], [871.2, 822]], [[871.2, 825], [871.2, 836.6]], [[871.2, 812], [866.5, 812]], [[870.6, 942.5], [870.6, 949.4]], [[870.6, 952.3], [870.6, 960]], [[870.55, 779.4], [870.55, 785.4]]]) t.solidLine(a, b, 0.25); t.fillBed(866.4, 943, 869.8, 948.6, 'prairie', 0.5, 0.7, 1.1); t.fillBed(866.4, 953.2, 869.8, 959.6, 'prairie', 0.5, 0.7, 1.1); t.ground('mulch', [[863.4, 942], [870.4, 942], [870.4, 949], [863.4, 949]]); t.ground('mulch', [[863.4, 952.8], [870.4, 952.8], [870.4, 960], [863.4, 960]]); t.ground('paved', [[865.6, 949.6], [872.4, 949.6], [872.4, 952.1], [865.6, 952.1]]);
      t.ground('garden', [[869, 923.4], [870.6, 923.4], [870.6, 931.8], [869, 931.8]]); t.ground('mulch', [[868.9, 897], [872, 897], [872, 921], [868.9, 921]]);
      // Phi Mu: a curving walk between two crabs, and box along the wall. Alpha Chi Omega: pines at the corner, a wide bed and clipped mounds.
      t.way('path', 1.8, [[899.5, 691.2], [906, 690.8], [910, 689], [913.4, 686.6]]); t.noTrees(903.5, 682, 914, 703); t.noTrees(902, 713, 913.6, 731); for (const y of [687.4, 694.6]) { t.ground('mulch', [[903.6, y - 1.9], [908.6, y - 1.9], [908.6, y + 1.9], [903.6, y + 1.9]]); t.tree(906, y, 'crab', 2.3, 4.6); } t.row([[914.8, 698], [914.8, 702.4]], 'yew', 0.6, 0.8, 1.2); t.tree(910.4, 678.6, 'pine', 4, 14.5);
      t.noTrees(903.6, 584, 913, 626); for (const q of [[908.4, 588.4, 'pine', 3.8, 14], [910.6, 592.4, 'pine', 3.6, 13], [906.6, 600.4, 'maple', 5.4, 14.5], [907, 617.6, 'maple', 5.2, 14]]) t.tree(...q); t.ground('mulch', [[903.6, 587], [912.6, 587], [912.6, 608.6], [903.6, 608.6]]); for (const [x, y] of [[905.6, 604.4], [907.2, 606.6], [905.4, 595.6], [908.8, 596.8], [905.8, 613.4], [908.4, 614.2]]) t.plant(x, y, 'yew', 1.05, 1.3); t.fillBed(908.6, 598.6, 911.6, 604, 'prairie', 0.6, 1.1, 1.4); t.way('path', 2, [[899.6, 610.3], [911.6, 610.3]]);
      // Chi Omega's stone wall with a row of box balls on top.
      for (const [y0, y1] of [[872.5, 879.2], [881.6, 899.6]]) { t.solidLine([903.1, y0], [903.1, y1], 0.4); balls(904.4, y0 + 0.5, y1 - 0.4); } t.solid(908.6, 858.4, 1); t.noTrees(903.6, 871, 911, 888.6); t.tree(907.4, 884.6, 'maple', 4.6, 13.5); t.tree(907, 895.4, 'maple', 5, 14);

      // Wood poles take the place of the steel ones along 16th.
      for (let y = 574; y < 990; y += 26) for (const s of [-1, 1]) { const c = mid(y + 13) + s * 8.1; t.noThings(c - 0.95, y, c + 0.95, y + 26); }
      for (const [x, y] of [...POLES, ...ACROSS]) t.solid(x, y, 0.2);
      // Twin meters stand at every second parking bay.
      const meter = (x, y, dir) => { if (off(x, y, true) > 0.9 && ![...POLES, ...ACROSS].some((p) => Math.hypot(p[0] - x, p[1] - y) < 2) && !map.moreTrees.some((p) => Math.hypot(p[0] - x, p[1] - y) < 1.4)) { METERS.push([x, y, dir]); t.solid(x, y, 0.12); } };
      for (let y = 582; y < 984; y += 12.8) if (Math.abs(y - 875) > 14 && Math.abs(y - 661) > 11) for (const s of [-1, 1]) meter(mid(y) + s * 7.95, y, s > 0 ? EAST : WEST);
      for (let x = 906; x < 1000; x += 12.8) for (const s of [-1, 1]) meter(x, 1000.1 + s * 7.95, s > 0 ? SOUTH : NORTH);

      for (const { foot: [x0, y0, x1, y1], stairs } of LAWNS) for (const [a, b] of [[[x0, y1], [x1, y1]], ...(x1 > 990 || x1 < 880 ? [[[x1, y0], [x1, y1]]] : []), ...(x0 > 880 ? [[[x0, y0], [x0, y1]]] : []), ...(stairs[2] === WEST ? [[[x0, y0], [x1, y0]]] : [])]) t.solidLine(a, b);
      t.solidLine([950.9, 983.9], [962.4, 983.9]);
      plazas(map, t);
    },

    looks() {
      const P = SC.punched, W = SC.WALL, F = SC.FACADES, L = SC.LOOKS_MORE;
      const psi = { m: '#dcdad3', w: 1.15, h: 1.9, c: 2, r: 3, frame: '#f6f5f0', shut: '#1d1f21' };
      Object.assign(F, {
        greek_psi: P('#ecebe6', 3.1, 3.4, psi), greek_psilow: P('#ecebe6', 3.1, 4.3, { ...psi, y: 1.75 }),
        greek_shut: P('#8a594a', 3, 3.8, { m: '#ad9486', w: 1.1, h: 1.9, c: 3, r: 4, shut: '#1f2326', trim: '#e6e1d4' }),
        greek_blue: P('#a07a68', 3, 3.6, { m: '#b9a294', w: 1.1, h: 1.8, c: 3, r: 4, shut: '#5f7f9e', trim: '#d9cdb8' }), greek_bluelow: P('#a07a68', 3, 4.4, { m: '#b9a294', w: 1.1, h: 1.8, y: 1.8, c: 3, r: 4, shut: '#5f7f9e', trim: '#d9cdb8' }),
        greek_nei: P('#7f5042', 3.4, 3.8, { m: '#a08a7c', w: 1.1, h: 1.8, c: 3, r: 4, trim: '#e9e4d6' }), greek_neiarch: P('#7f5042', 3.4, 4.2, { m: '#a08a7c', w: 1.6, h: 2.6, y: 0.7, arch: true, c: 3, r: 4, trim: '#efeade' }),
        greek_kd: P('#836452', 3, 3.2, { m: '#a8937f', w: 0.95, h: 1.5, c: 2, r: 2, frame: '#3b352f' }), greek_kdside: P('#7b6656', 2.5, 3, { of: 'smooth', course: 14, w: 0.9, h: 1.3, c: 1, r: 2, frame: '#3b352f' }), greek_chimney: P('#836452', 2.4, 2.4, { m: '#a8937f', blank: true }),
        greek_ach: P('#7a4a3c', 3.2, 3.5, { m: '#98796a', w: 1.5, h: 1.8, c: 3, r: 3, frame: '#4a372c' }),
        greek_tri: P('#8a6152', 3.8, 3.4, { m: '#ad9486', w: 2, h: 1.7, c: 3, r: 2, frame: '#4a443c', trim: '#cbbd9f' }), greek_triblock: P('#805848', 4.4, 3.3, { m: '#a08878', w: 3.1, h: 2.3, y: 0.55, c: 3, r: 1, frame: '#25272a' }),
        greek_church: P('#98594a', 3.4, 3.4, { m: '#bda08f', blank: true }), greek_churchwin: P('#98594a', 5.4, 9, { m: '#bda08f', fit: true, w: 1.5, h: 5, y: 2.4, arch: true, c: 2, r: 5, frame: '#e2d3ae', trim: '#e2d3ae' }),
        greek_knoll: P('#7d5347', 4.6, 3.25, { m: '#ad9486', w: 1.25, h: 1.8, y: 0.85, at: [0.32, 0.68], c: 1, r: 2, frame: '#5a5a52', trim: '#d8cba8' }),
        // Delta Gamma's long side: dark glazing under a black canopy, slates and small windows above.
        greek_dgside: { map: '#6b6d70', bay: 4, fit: true, wall: W.brick('#86584a', '#ad9486'), draw(c) { W.rect(c, '#62666b', 0, 0, 256, 118); for (let y = 0; y < 118; y += 8) { W.rect(c, '#4f5358', 0, y, 256, 1.5); for (let x = (y / 8) % 2 * 9; x < 256; x += 18) W.rect(c, '#54585d', x, y, 1.5, 8); } W.win(c, 72, 24, 112, 72, { c: 3, r: 2, frame: '#e8e6df' }); W.rect(c, '#1c1d1f', 0, 116, 256, 12); W.win(c, 26, 134, 204, 104, { c: 4, r: 2, frame: '#25272a', glass: ['#4d5f69', '#283840', '#151f26'] }); } },
      });
      const re = (l, map) => ({ ...l, ...(map[l.k] && { k: map[l.k] }), ...(map[l.g] && { g: map[l.g] }) });
      // Phi Kappa Psi: white, broadside to S Street, with a two storey portico in the middle.
      L['Phi Kappa Psi'] = { k: 'greek_psi', g: 'greek_psilow', h: 7.8, trim: WHITE, rf: '#77716a', zones: [{ at: [848.3, 852.31, 856.2, 856], k: 'greek_psi', g: 'greek_psilow', h: 7.8, trim: WHITE, rf: '#77716a', add: [['portico', 's', { n: 4, w: 7.2, r: 0.3, y0: 0.95, y1: 6.7, out: 2.5, beam: 1.1, col: WHITE, steps: 0, top: 'gable', rc: '#77716a' }], ['words', 's', '\u03a6\u039a\u03a8', { y: 7.25, size: 0.75, col: '#1c1d1f', out: 2.72 }]] }], add: [['words', 'e', '\u03a6\u039a\u03a8', { at: 0.5, y: 10.75, size: 0.7, col: '#1c1d1f', out: 0.5 }]] };
      const tri = L.Triangle; L.Triangle = { ...tri, zones: tri.zones.map((z) => ({ ...z, k: 'greek_triblock' })) };
      L['Kappa Delta'] = { k: 'greek_kd', h: 6.6, rf: '#55524c', zones: [{ at: [948, 974.9, 950.9, 978.2], k: 'greek_kdside', h: 6, rf: '#55524c' }], add: [['tower', 956.9, 979.95, { w: 1.8, d: 0.9, h: 13.4, k: 'greek_chimney', col: '#7d6353', band: null }]] };
      L['Alpha Chi Omega'] = { k: 'greek_ach', h: 7.2, rf: '#4a4644' };
      L['Delta Delta Delta'] = { k: 'greek_tri', h: 6.9, rf: SLATE, add: [['tower', 913.4, 1026.5, { w: 1.7, d: 0.9, h: 13.6, k: 'greek_chimney', col: '#86604f', band: null }]] };
      L['Delta Gamma'] = { k: 'greek_tri', h: 7, rf: SLATE, sides: { e: ['greek_dgside', 0, 1] } };
      L['Kappa Alpha Theta'] = re(L['Kappa Alpha Theta'], { georgeshut: 'greek_shut' }); L['Gamma Phi Beta'] = re(L['Gamma Phi Beta'], { georgeshut: 'greek_shut' }); L['Alpha Omicron Pi'] = re(L['Alpha Omicron Pi'], { georgeshut: 'greek_shut' });
      L['Pi Beta Phi'] = { ...L['Pi Beta Phi'], k: 'greek_blue', g: 'greek_bluelow', h: 8.6, add: [['dormers'], ['chimneys', 13.6, '#9a7a68', [923, 913]], ['plate', 'w', 0.54, 0.6, 0.9, 3.4, 0.2, '#3c5f86'], ['canopy', 'w', { at: 0.57, w: 2.4, out: 1.1, y: 3.6, th: 0.2, col: WHITE }]] };
      // Neihardt: browner brick, and plain square windows on the north wing towards 16th.
      const nei = { nei: 'greek_nei', neiarch: 'greek_neiarch' }, N = L['Neihardt Residence Center'];
      L['Neihardt Residence Center'] = { ...re(N, nei), zones: N.zones.map((z) => (z.at[0] === 910 && z.at[1] === 740 ? { ...re(z, nei), g: null, h: 11.4, trim: '#d9d4c6' } : re(z, nei))) };
      // Knoll and the Suites: rough stone base, brown brick, cream top floor under a wide eave.
      for (const n of ['Knoll Residence Hall', 'University Suites']) L[n] = { ...L[n], k: 'greek_knoll', g: 'ashlar', t: 'stucco', eave: 1.4 };
      // Neihardt's far side: a pale stone storey with round headed windows, and a grand porch up a flight of steps.
      F.greek_neistone = P('#d3cab5', 3.4, 4.2, { of: 'stone', course: 42, w: 1.6, h: 2.7, y: 0.7, arch: true, c: 3, r: 4, trim: '#efeade' });
      for (const z of L['Neihardt Residence Center'].zones) if (z.at[0] === 947) { z.g = 'greek_neistone'; if (z.at[1] === 786) z.add = [['portico', 'e', { n: 4, w: 8.6, r: 0.42, y0: 1.5, y1: 9.8, out: 2.4, beam: 1.1, col: WHITE, top: 'gable', rc: '#6e7078' }]]; }
      // The Suites join Knoll and Eastside through low glazed links, and the lobby on R Street is one storey under a thin white canopy.
      F.greek_lobby = { map: '#8a5a44', bay: 4, fit: true, wall: W.smooth('#7d4d39', 0), draw(c) { W.win(c, 12, 26, 232, 222, { c: 3, r: 2, frame: '#d8d6ce', edge: 3, bar: 4, glass: ['#6f8894', '#33474f', '#1a262c'] }); W.rect(c, '#8d5941', 0, 0, 256, 24); } };
      const link = { k: 'greek_lobby', g: null, t: null, h: 4.2, trim: '#dcd8cc', eave: 0.4, rf: '#5d5d5b' }; L['University Suites'].zones = [{ at: [1077, 914, 1093.5, 924], ...link }, { at: [1093.4, 923, 1124, 941], ...link, h: 5.4, eave: 0.2 }, { at: [1153.6, 904, 1160, 912], ...link }];
      // Othmer Hall: the arcade storey is cream stone with brick floors over it; the taller block stands behind.
      const oth = L['Othmer Hall'], low = oth.zones.find((z) => z.at[0] === 961.2); low.add = []; low.at = [961.2, 478, 990, 546];
      oth.zones.push({ at: [926, 539.6, 961.2, 546], k: 'north_oth', g: 'creambase', h: 10.6, trim: '#d9d0bc', rf: '#dcdcd8', add: [] }); oth.add = oth.add.filter((a) => a[0] !== 'words' && !(a[1] === 's' && /plate|patch/.test(a[0])));
      // Saint Thomas from north to south: twin tower porch, low link, great tower, nave.
      const c = { k: 'greek_church', trim: null, rf: '#5a5450' };
      L['Saint Thomas Aquinas Catholic Church'] = { ...c, k: 'greek_churchwin', h: 9, zones: [{ at: [898, 1064, 915, 1080], ...c, h: 7 }, { at: [898, 1080, 915, 1085.5], ...c, h: 5.4 }, { at: [898, 1085.5, 908, 1092], ...c, h: 6 }, { at: [898, 1092, 908, 1112], ...c, h: 8.6 }, { at: [908, 1092, 958, 1112], ...c, k: 'greek_churchwin', h: 8.6 }],
        add: [['tower', 903, 1067.8, { w: 4.1, h: 11, k: 'greek_church', band: null, col: '#7d4c3f' }], ['tower', 903, 1078, { w: 4.1, h: 11, k: 'greek_church', band: null, col: '#7d4c3f' }], ['tower', 904.2, 1088.8, { w: 6.6, h: 29, k: 'greek_church', band: null, col: '#7d4c3f' }]] };
    },

    build(k) {
      const { map, land } = k, G = k.G, W = SC.WALL;
      const { floor, site, front, flush } = SC.houseKit(k);
      // Phi Kappa Psi: long roof with dormers to the south, attic windows in the gable towards 16th.
      { const b = floor('Phi Kappa Psi'), s = site(851, 847, b), rc = '#77716a'; s.roof(836.3, 840.6, 865.5, 852.6, 'x', 7.9, 4.2, rc, '#e3e1da', 0.5);
        for (const x of [839.5, 844.4, 860, 863.4]) s.dormer(x, 851.4, 8.4, SOUTH, WHITE, rc); for (const y of [844.6, 848.2]) { s.box(865.4, 865.62, y - 0.55, y + 0.55, 8.6, 10, '#f6f5f0'); s.box(865.6, 865.66, y - 0.42, y + 0.42, 8.72, 9.9, '#2b3a43'); }
        s.box(849.2, 850.8, 842.6, 843.6, 9, 13.4, '#8e6252'); s.box(851.3, 853.1, 852.5, 854.96, 0.9, 3.3, '#2a2c2e'); s.done(); }
      // Kappa Delta: a brown gable to R Street, with the chimney up the middle carrying the letters.
      { const b = floor('Kappa Delta'), s = site(957, 960, b), rc = '#55524c', kd = ['#836452', '#a8937f']; s.roof(951, 933, 963.3, 979.4, 'y', 6.6, 5.6, rc, '#7d6353', 0.35);
        front(b, 956.95, 979.52, SOUTH, 12.3, 6.6, 5.6, kd, (d) => { for (const u of [2.5, 9]) { d.win(u, 4.3, 0.9, 1.5, { ring: 0.1, ringCol: '#a8937f' }); d.win(u + (u < 5 ? 0.9 : -0.9), 7.5, 0.8, 1.2, { ring: 0.1, ringCol: '#a8937f' }); } for (const u of [3.1, 8.1]) d.rect(u, 0.2, 1.1, 2.3, '#33302c'); d.win(0.8, 1, 0.9, 1.5, { ring: 0.1, ringCol: '#a8937f' }); d.win(10.6, 1, 0.9, 1.5, { ring: 0.1, ringCol: '#a8937f' }); d.cope('#5f5247', 0.16); });
        for (const x of [954.5, 959.4]) { s.box(x - 0.85, x + 0.85, 979.5, 980.6, 2.75, 2.9, '#7d8a80'); s.face('#7d8a80', [x - 0.85, 980.6, 2.9], [x + 0.85, 980.6, 2.9], [x, 979.5, 3.5]); s.box(x - 1, x + 1, 979.5, 980.8, -0.6, 0.18, '#bdb3a0'); }
        s.box(955.85, 957.95, 979.35, 980.55, 13.4, 13.75, '#a8937f'); for (const x of [956.5, 957.3]) s.rod(x, 979.95, 13.8, 14.6, 0.2, 0.16, '#a5694f'); s.done();
        front(b, 956.9, 980.44, SOUTH, 1.7, 9.6, 0.4, [null], (d) => { d.text('\u039a', 0.5, 9.15, 0.85, '#d8a93c'); d.text('\u0394', 1.15, 8.2, 0.85, '#d8a93c'); for (const z of [3.8, 6.2]) d.win(0.62, z, 0.46, 1.2, { c: 1, r: 2 }); }, { flat: true });
        k.wall([[950.9, 984.2], [962.4, 984.2]], 0.7, 0.45, '#a59a86', { cap: '#c3b9a4' }); for (const x of [950.9, 962.4]) k.add([[k.box(0.6, 1.5, 0.6), '#836452', k.at(0, 0.75, 0)], [k.box(0.75, 0.14, 0.75), '#c9bfa9', k.at(0, 1.55, 0)]], x, 984.2);
        const rail = []; for (let x = -5.4; x <= 5.45; x += 0.27) rail.push([k.box(0.03, 0.75, 0.03), '#1d1f21', k.at(x, 1.15, 0)]); for (const h of [0.9, 1.48]) rail.push([k.box(11, 0.04, 0.04), '#1d1f21', k.at(0, h, 0)]); k.add(rail, 956.65, 984.2); }
      // Saint Thomas Aquinas.
      { const b = floor('Saint Thomas Aquinas Catholic Church'), s = site(925, 1088, b), brick = ['#98594a', '#bda08f'], cream = '#e2d3ae', glass = ['#3f4d55', '#26333a', '#141c21'], X = (y) => 901.6 - (0.6 * (y - 1065.5)) / 42.3 - 0.14;
        s.roof(901.6, 1066.4, 915, 1080, 'x', 7, 3, '#4c4a4a', null, 0.05); s.roof(915, 1066.4, 953.4, 1080, 'x', 9, 4.2, '#4c4a4a', '#9a6655', 0.3); s.roof(901.3, 1092, 953.6, 1108.2, 'x', 8.6, 6.2, '#4c4a4a', '#9a6655', 0.3);
        front(b, X(1072.9) - 0.05, 1072.9, WEST, 6.3, 6.8, 3.2, brick, (d) => { d.win(0.25, 0.1, 2.75, 4.9, { arch: true, ring: 0.18, c: 3, r: 4, glass }); d.win(3.3, 0.1, 2.75, 4.9, { arch: true, ring: 0.18, c: 3, r: 4, glass }); d.rect(0.25, 2.5, 2.75, 0.3, cream); d.rect(3.3, 2.5, 2.75, 0.3, cream); d.cope(cream, 0.14); });
        for (const [y, open] of [[1067.8, 0], [1078, 1]]) { front(b, 900.86, y, WEST, 4.1, 11, 0.02, brick, (d) => { d.win(0.9, 0.1, 2.3, 4.4, { arch: true, ring: 0.16, c: open ? 2 : 1, r: open ? 3 : 1, frame: open ? '#3b352f' : '#b9958a', glass: open ? glass : ['#8a5243', '#84503f', '#7d4a3b'] }); for (const z of [5.6, 8.5]) d.win(1.8, z, 0.5, 1.7, { ring: 0.14, c: 1, r: 1, glass }); d.rect(0, 0, 4.1, 0.9, '#d6c8a6'); }, { flat: true }); for (const e of [-1, 1]) front(b, 903, y + e * 2.12, e < 0 ? NORTH : SOUTH, 4.1, 11, 0.02, brick, () => {}, { flat: true }); }
        front(b, X(1082.75), 1082.75, WEST, 5.4, 5.2, 0.2, [null], (d) => { for (const u of [0.3, 2.9]) d.win(u, 0.1, 2.2, 3.5, { arch: true, ring: 0.12, c: 2, r: 3, glass }); for (const u of [1.1, 2.55, 4]) d.rect(u, 4.2, 0.3, 0.7, '#2b3338'); }, { flat: true });
        for (const y of [1081.35, 1083.95]) { s.face(cream, [X(y) - 0.1, y - 1.15, 3.7], [X(y) - 1.1, y - 0.8, 2.7], [X(y) - 1.1, y + 0.8, 2.7], [X(y) - 0.1, y + 1.15, 3.7]); for (const e of [-1, 1]) s.face(cream, [X(y) - 0.1, y + e * 1.15, 3.7], [X(y) - 1.1, y + e * 0.8, 2.7], [X(y) - 0.1, y + e * 1.15, 2.6]); } s.box(901, 901.3, 1080.1, 1085.4, 5.2, 5.6, '#3c3836');
        // The great tower: three tall belfry openings on each face, a blind arch and slits below.
        for (const [x, y, dir] of [[900.84, 1088.8, WEST], [904.2, 1085.44, NORTH], [904.2, 1092.16, SOUTH], [907.56, 1088.8, EAST]]) front(b, x, y, dir, 6.6, 28.9, 0.02, brick, (d) => { for (const u of [0.95, 2.75, 4.55]) { d.win(u, 22, 1.15, 5, { arch: true, ring: 0.2, c: 1, r: 1, glass: ['#39434a', '#1f272c', '#12171a'] }); d.rect(u, 22, 1.15, 0.5, '#8f8a7c'); } d.rect(0, 20.6, 6.6, 0.22, cream); d.rect(0, 28.2, 6.6, 0.3, cream); d.win(2.6, 12.4, 1.4, 4, { arch: true, ring: 0.1, c: 1, r: 1, frame: cream, glass: [cream, '#d9caa6', '#cfbf9a'] }); if (dir === WEST) { d.rect(4.6, 9.4, 0.7, 1.8, cream); d.rect(3.1, 6, 0.5, 1.7, '#2b3338'); d.win(2.3, 0.1, 2, 3.9, { arch: true, ring: 0.25, c: 2, r: 3, frame: '#4a372c', glass }); } }, { flat: true });
        front(b, X(1100) - 0.05, 1100.1, WEST, 16.2, 8.6, 6.2, brick, (d) => { d.disc(8.1, 9.6, 1.85, cream); d.disc(8.1, 9.6, 1.5, '#2e3c48'); for (let i = 0; i < 4; i++) { const a = i * 0.785; for (let q = -1.45; q < 1.45; q += 0.05) d.rect(8.1 + Math.cos(a) * q - 0.05, 9.6 + Math.sin(a) * q - 0.05, 0.1, 0.1, cream); } d.disc(8.1, 9.6, 0.4, cream); for (const u of [4, 9.6]) d.win(u, 0.4, 2.6, 6.4, { arch: true, ring: 0.2, c: 3, r: 6, glass }); d.cope(cream, 0.2); });
        for (const [x, y, w, h, col] of [[903, 1067.8, 2.3, 11, '#3c3836'], [903, 1078, 2.3, 11, '#3c3836'], [904.2, 1088.8, 3.5, 29, '#d9caa6']]) s.box(x - w, x + w, y - w, y + w, h - 0.05, h + 0.4, col); s.box(900.9, 901.1, 1100, 1100.2, 14.8, 17, '#a8854a'); s.box(900.9, 901.1, 1099.4, 1100.8, 16, 16.2, '#a8854a'); s.done(); }
      // Delta Delta Delta: two gables towards 16th, one to R Street.
      { const b = floor('Delta Delta Delta'), s = site(911, 1042, b), d3 = ['#8a6152', '#ad9486']; s.roof(905.7, 1026.7, 917.4, 1057.3, 'y', 6.9, 5.4, SLATE, '#83604f', 0.1);
        const bay = (d) => { for (const z of [1, 4.4]) for (const u of [0.7, 3.4]) d.win(u, z, 1.9, 1.7, { ring: 0.16, ringCol: STONE, c: 3, r: 2 }); d.win(2.3, 7.7, 1.4, 1.5, { ring: 0.16, ringCol: STONE }); d.cope(STONE, 0.16); };
        for (const y of [1029.8, 1042]) { s.cross(905.6, y - 3, y + 3, -1, 911.5, 6.9, 4.6, SLATE); front(b, 905.48, y, WEST, 6, 6.9, 4.6, d3, bay); } for (const y of [1035.8, 1048.4, 1053.2]) s.dormer(906.4, y, 7.5, WEST, '#83868a', SLATE);
        s.box(912.35, 914.45, 1025.9, 1027.1, 13.6, 13.9, STONE); front(b, 911.55, 1026.52, NORTH, 11.7, 6.9, 5.4, d3, (d) => { for (const z of [1, 4.4]) for (const u of [1, 6.6, 9]) d.win(u, z, 1.7, 1.7, { ring: 0.16, ringCol: STONE, c: 3, r: 2 }); d.win(6.6, 7.8, 1.3, 1.5, { ring: 0.16, ringCol: STONE }); d.cope(STONE, 0.16); }); s.done(); }
      // Delta Gamma: three round headed windows to R Street, gables at both ends of the 17th Street side.
      { const b = floor('Delta Gamma'), s = site(993, 963, b), dg = ['#8a5c4e', '#ad9486']; s.gambrel(987, 946, 999.1, 979.8, 6.9, 5.5, SLATE);
        for (const y of [950.6, 975.1]) { s.cross(999.2, y - 4.3, y + 4.3, 1, 993, 7, 5.3, SLATE); front(b, 999.4, y, EAST, 8.6, 7, 5.3, dg, (d) => { for (const u of [0.9, 3.4, 5.9]) { d.win(u, 1.6, 1.8, 1.7, { ring: 0.14, ringCol: STONE, c: 3, r: 2 }); d.win(u, 4.7, 1.8, 1.6, { ring: 0.14, ringCol: STONE, c: 3, r: 2 }); } d.win(3.6, 8, 1.4, 1.5, { ring: 0.14, ringCol: STONE }); d.cope(STONE, 0.18); }); }
        front(b, 993, 979.92, SOUTH, 12, 6.7, 5.6, dg, (d) => { for (const u of [1.1, 4.9, 8.7]) { d.win(u, 0.9, 2.2, 2.7, { arch: true, ring: 0.3, ringCol: '#d9d0bb', c: 2, r: 3, frame: '#efece2' }); d.win(u + 0.3, 4.5, 1.6, 1.6, { ring: 0.14, ringCol: STONE, c: 3, r: 3, frame: '#efece2' }); }
          d.rect(0, 6.7, 12, 5.6, '#676b70'); for (let z = 6.7, n = 0; z < 12.3; z += 0.24, n++) { d.rect(0, z, 12, 0.035, '#4b4f55'); for (let u = (n % 2) * 0.16; u < 12; u += 0.33) d.rect(u, z, 0.025, 0.24, (n * 7 + Math.round(u * 3)) % 5 ? '#585c62' : '#777a7d'); } for (const u of [2.2, 5.2, 8.2]) d.win(u, 7.4, 1.6, 1.7, { ring: 0.12, ringCol: '#efece2', c: 3, r: 3, frame: '#efece2' }); d.rect(0, 6.5, 12, 0.24, '#e9e4d6'); }, { shape: [[0, 0], [0, 6.7], [0.3, 6.95], [1.35, 9.85], [6, 12.3], [10.65, 9.85], [11.7, 6.95], [12, 6.7], [12, 0]] }); s.box(996.9, 998.3, 978.2, 979.8, 8, 13, '#523a32'); s.box(996.8, 998.4, 978.1, 979.9, 13, 13.2, STONE); 
        for (const y of [958, 962.9, 967.8]) s.dormer(998, y, 7.6, EAST, '#7b7e82', SLATE); s.box(990, 991.6, 962, 963, 9, 14, '#86604f'); for (const x of [991.3, 994.7]) { s.box(x - 0.3, x + 0.3, 982.3, 982.9, -0.4, 2, '#86604f'); s.box(x - 0.38, x + 0.38, 982.2, 983, 2, 2.12, STONE); } s.done(); }

      // Othmer Hall: round heads in the arches, piers on Vine Street, and a tall stone frame with curved glass over the entrance.
      { const d = map.dests.find((q) => q.n === 'Othmer Hall'), b = land.height(d.x, d.y), s = site(954, 545, b), cream = '#d9d0bc', H = 4 + Math.max(0, ...map.passes.flatMap((p) => [p.a, p.b]).filter(([x, y]) => x > 927 && x < 982 && y > 541 && y < 546).map((p) => land.height(...p) - b)), y = ARCADE + 0.12;
        for (const [x, w] of ARCHES) { const r = w / 2; if (w < 5) for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const p = (j) => { const a = (j / 5) * 1.5708; return [x + e * r * Math.cos(a), y, H - 1.5 + 1.5 * Math.sin(a)]; }; s.face(cream, [x + e * r, y, H], p(i), p(i + 1)); }
          for (const e of [-1, 1]) s.box(x + e * (r + 0.24) - 0.24, x + e * (r + 0.24) + 0.24, ARCADE, y + 0.16, -0.6, H + 0.3, '#e3dbc9'); }
        for (const [x, w] of [[945, 1.4], [954.2, 1.4]]) s.box(x - w / 2, x + w / 2, ARCADE, ARCADE + 0.9, -0.6, 12, cream); s.box(945.7, 953.5, ARCADE, ARCADE + 0.7, H - 0.05, H + 1.6, cream); s.box(945.7, 953.5, ARCADE, ARCADE + 0.7, 10.4, 11.6, cream);
        for (let i = 0; i < 6; i++) { const u = (j) => [945.7 + j * 1.3, ARCADE + 0.2 + Math.sin((j / 6) * Math.PI) * 1.1], [p, q] = [u(i), u(i + 1)]; s.face(i % 2 ? '#5d7788' : '#68838f', [...p, H + 1.6], [...q, H + 1.6], [...q, 10.4], [...p, 10.4]); s.face('#d9d6cc', [...p, 8], [...q, 8], [q[0], q[1] + 0.05, 8.3], [p[0], p[1] + 0.05, 8.3]); }
        // Windows and doors on the inner side of the walk.
        for (const [x, w] of ARCHES) s.box(x - w / 2 + 0.3, x + w / 2 - 0.3, 539.6, 539.86, w > 5 ? 0 : 0.7, 3, '#31424a'), s.box(x - 0.05, x + 0.05, 539.6, 539.9, 0, 3, '#c9c6bb');
        s.done(); k.panel((c, w, h) => { c.fillStyle = cream; c.fillRect(0, 0, w, h); c.fillStyle = '#4a4336'; c.font = '700 50px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DONALD F. OTHMER HALL', w / 2, h / 2, w - 20); }, 840, 90, 7.4, 0.8, 949.6, ARCADE + 0.72, H + 0.8 + b - land.height(949.6, ARCADE + 0.72), SOUTH); }
      // Kiewit Hall: planter, bollards, the wall round the bed behind, and the seat walls.
      { const [x, y, r] = POT; // A long oval of pale concrete, its rim worn darker, filled with dry bark that sits a little lower.
        const oval = (a, b, n = 40) => { const s = new k.G.Shape(); for (let i = 0; i < n; i++) { const q = (i / n) * 6.2832; i ? s.lineTo(Math.cos(q) * a, Math.sin(q) * b) : s.moveTo(a, 0); } s.closePath(); return s; }, lip = oval(r + 0.9, r - 0.5); lip.holes.push(oval(r + 0.62, r - 0.78));
        const wallG = new k.G.ExtrudeGeometry(lip, { depth: 0.62, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1, curveSegments: 1 }).toNonIndexed(); k.add([[wallG, '#c9c4b7', k.at(0, 0, 0, -Math.PI / 2)]], x, y);
        const bark = SC.canvasTexture(256, 256, (c) => { c.fillStyle = '#8a7860'; c.fillRect(0, 0, 256, 256); const q = SC.rng(12); for (let i = 0; i < 2600; i++) { c.save(); c.translate(q() * 256, q() * 256); c.rotate(q() * 6.28); c.fillStyle = ['#a08d70', '#6b5b47', '#b7a585', '#7d6b54', '#57493a'][i % 5]; c.fillRect(-5, -1.3, 10, 2.6); c.restore(); } });
        const bed = new k.G.Mesh(new k.G.ShapeGeometry(oval(r + 0.65, r - 0.75)), new k.G.MeshLambertMaterial({ map: bark })); { const p = bed.geometry.attributes.position, u = bed.geometry.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 1.6, p.getY(i) / 1.6); } bed.rotation.x = -Math.PI / 2; bed.position.set(x, k.land.height(x, y) + 0.5, y); bed.receiveShadow = true; k.scene.add(bed); for (const q of BOLLARDS) k.add([[k.rod(0.09, 0.09, 1, 8), '#b9bdbe', k.at(0, 0.5, 0)]], q, 556.2);
        const rim = Array.from({ length: 29 }, (_, i) => [RING[0] + Math.cos(i * 0.2244) * RING[2], RING[1] + Math.sin(i * 0.2244) * RING[2]]); k.wall(rim, 0.5, 0.4, '#d3d0c7'); for (const q of TIERS) k.wall([[1015.5, q], [1024.5, q], [1033.6, q]], 0.5, 0.5, '#d8d5cc'); }
      // Cather Dining: red umbrellas over round tables, and the kerb round the bed.
      const shade = (x, y) => { const p = [[k.rod(0.03, 0.03, 2.5, 5), '#8d9092', k.at(0, 1.25, 0)], [k.rod(0.06, 1.35, 0.55, 8), '#b3202a', k.at(0, 2.45, 0)], [k.rod(0.55, 0.55, 0.05, 10), '#3a3c3e', k.at(0, 0.74, 0)]]; for (let i = 0; i < 4; i++) p.push([k.box(0.42, 0.06, 0.42), '#3a3c3e', k.at(Math.cos(i * 1.571) * 0.95, 0.45, Math.sin(i * 1.571) * 0.95)], [k.box(0.05, 0.45, 0.05), '#3a3c3e', k.at(Math.cos(i * 1.571) * 0.95, 0.22, Math.sin(i * 1.571) * 0.95)]); k.add(p, x, y); };
      for (const p of [...TABLES, [1089.6, 936], [1090, 932.4]]) shade(...p); 
      // Soil in the beds that lie inside paving, since paving is drawn over mulch.
      const SOIL = '#6b523f'; k.wall([[1039.6, 812.8], [1040.2, 820], [1040.7, 828], [1041.2, 834.8]], 0.2, 7.4, SOIL); for (const y of PITS) k.add([[k.box(1.8, 0.14, 1.8), SOIL, k.at(0, 0, 0)]], 1057.3, y); k.add([[k.rod(RING[2] - 0.1, RING[2] - 0.1, 0.5, 28), SOIL, k.at(0, -0.05, 0)]], RING[0], RING[1]);
      k.wall([[1035.6, 813], [1043.6, 812], [1045, 834.6], [1037.4, 835.6], [1035.6, 813]], 0.35, 0.3, '#d3d0c7');
      // University Suites: the canopy over the lobby.
      { const d = map.homes.concat(map.dests).find((q) => q.n === 'University Suites'), b = d ? land.height(d.x, d.y) : floor('University Suites'), s = site(1108, 940, b); s.box(1092.4, 1124.6, 927.6, 942.6, 6, 6.45, '#efeee9'); s.box(1094, 1123, 930, 939, 5.4, 6, '#7d4d39'); for (const x of LOBBY) s.rod(x, 941.4, -0.5, 6, 0.34, 0.34, '#cbc7bc', 14);
        // Where the tall blocks meet the low links, the cream top floor and the eave carry on across the gap.
        const top = 16.6, trim = '#e8e0cc'; s.box(1092.2, 1118.6, 922.4, 924.4, top - 0.15, top + 0.32, trim); s.box(1093.5, 1117.2, 922.9, 923.12, top - 3.1, top - 0.1, '#dccfad'); for (let x = 1096; x < 1114; x += 3.4) s.box(x, x + 1.2, 923.1, 923.16, top - 2.2, top - 0.9, '#2b3338');
        s.box(1092.1, 1094.4, 913.8, 924.4, top - 0.15, top + 0.32, trim); s.box(1093.3, 1093.6, 915.4, 923, top - 3.1, top - 0.1, '#dccfad'); s.box(1153, 1155, 904.4, 913.2, top - 0.15, top + 0.32, trim); s.done(); }
      // Neihardt: two flights rise along the front of the porch to a landing, and a steel fire stair zigzags up beside Heppner.
      { const d = map.homes.concat(map.dests).find((q) => q.n === 'Neihardt Residence Center'), b = d ? land.height(d.x, d.y) : floor('Neihardt Residence Center'), s = site(964, 800, b), stone = '#d3cab5', steel = '#7f8588', m = 803.2;
        s.box(965.3, 966.6, m - 1.6, m + 1.6, -1, 1.5, stone); for (const e of [-1, 1]) for (let i = 0; i < 8; i++) { const y = m + e * (1.6 + (i + 0.5) * 0.5); s.box(965.3, 966.6, y - 0.25, y + 0.25, -1, 1.5 - (i + 1) * 0.17, i % 2 ? '#c9c0ac' : '#bfb6a2'); }
        s.box(966.6, 966.9, m - 1.6, m + 1.6, -1, 2.4, stone); for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const y = m + e * (2.1 + i); s.box(966.6, 966.9, y - 0.5, y + 0.5, -1, 2.2 - i * 0.34, stone); }
        for (let f = 0; f < 3; f++) { const h = f * 3.6, up = f % 2 ? -1 : 1, y0 = up > 0 ? 780.3 : 786; for (let i = 0; i < 12; i++) s.box(963.2, 964.3, y0 + up * i * 0.475 - 0.16, y0 + up * i * 0.475 + 0.16, h + (i + 0.5) * 0.3 - 0.05, h + (i + 0.5) * 0.3, steel); const e = y0 + up * 5.7; s.box(963, 965.3, e - 0.7, e + 0.7, h + 3.5, h + 3.6, steel); for (const z of [0.5, 1]) s.box(965.24, 965.3, e - 0.7, e + 0.7, h + 3.6 + z - 0.04, h + 3.6 + z, steel);
          s.face(steel, [964.32, y0, h + 0.9], [964.32, y0, h + 1], [964.32, e, h + 4.6], [964.32, e, h + 4.5]); s.face(steel, [964.32, y0, h - 0.1], [964.32, y0, h + 0.1], [964.32, e, h + 3.7], [964.32, e, h + 3.5]); }
        for (const [x, y] of [[963.1, 779.7], [965.2, 779.7], [963.1, 786.6], [965.2, 786.6]]) s.rod(x, y, -0.6, 11.8, 0.05, 0.05, steel, 5); s.done(); }

      // Raised lawns: a flat top, sloping banks, and steps up from the walk.
      { const tex = SC.canvasTexture(256, 256, (c) => { c.fillStyle = '#74853f'; c.fillRect(0, 0, 256, 256); const r = SC.rng(77), cols = ['#6b7c39', '#7e8d47', '#728240', '#667636', '#84934c', '#8f8a4a']; for (let i = 0; i < 5200; i++) { c.fillStyle = cols[(r() * 6) | 0]; c.fillRect(r() * 256, r() * 256, 1.4, 4); } }), pos = [], uv = [];
        const quad = (...q) => { for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...q[i]); uv.push((q[i][0] + q[i][1] * 0.3) / 4, (q[i][2] + q[i][1]) / 4); } };
        for (const { foot: [x0, y0, x1, y1], top: [a0, b0, a1, b1], h, stairs: [sx, sy, dir, w] } of LAWNS) {
          const N = 6, f = (x, y) => [x, land.height(x, y) - 0.12, y], g = (x, y) => [x, land.height(x, y) + h, y], X = (a, b, i) => a + ((b - a) * i) / N;
          for (let i = 0; i < N; i++) { for (let j = 0; j < N; j++) quad(g(X(a0, a1, i), X(b0, b1, j)), g(X(a0, a1, i), X(b0, b1, j + 1)), g(X(a0, a1, i + 1), X(b0, b1, j + 1)), g(X(a0, a1, i + 1), X(b0, b1, j)));
            quad(g(X(a0, a1, i), b1), f(X(x0, x1, i), y1), f(X(x0, x1, i + 1), y1), g(X(a0, a1, i + 1), b1)); quad(g(X(a0, a1, i + 1), b0), f(X(x0, x1, i + 1), y0), f(X(x0, x1, i), y0), g(X(a0, a1, i), b0)); quad(g(a1, X(b0, b1, i)), g(a1, X(b0, b1, i + 1)), f(x1, X(y0, y1, i + 1)), f(x1, X(y0, y1, i))); quad(g(a0, X(b0, b1, i + 1)), g(a0, X(b0, b1, i)), f(x0, X(y0, y1, i)), f(x0, X(y0, y1, i + 1))); }
          const steps = [], n = 6, run = 0.34, walk = dir === WEST ? 911.1 - sx : sy - (sx < 900 ? 857.6 : 979.8); for (let i = 0; i < n; i++) steps.push([k.box(run * (n - i) + 0.1, (h + 0.06) / n, w), i % 2 ? '#c9c0ae' : '#bdb4a2', k.at(-run * n + (run * (n - i)) / 2 - run * i * 0 - 0 + 0, ((h + 0.06) * (i + 0.5)) / n, 0)]);
          for (const e of [-1, 1]) steps.push([k.box(run * n + 0.5, h + 0.45, 0.28), '#c7bda9', k.at((-run * n) / 2, (h + 0.45) / 2 - 0.3, e * (w / 2 + 0.14))]); steps.push([k.box(walk - run * n + 0.3, 0.1, w), '#c9c0ae', k.at(-(walk + run * n) / 2, h + 0.03, 0)]); k.add(steps, sx, sy, dir); }
        const lawn = new G.MeshLambertMaterial({ map: tex, color: SC.tint('#dfe2cf'), side: G.DoubleSide }); SC.lawns.push(lawn); const geo = new G.BufferGeometry(); geo.setAttribute('position', new G.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new G.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals(); const m = new G.Mesh(geo, lawn); m.receiveShadow = true; k.scene.add(m); }

      // Wood poles with a crossarm, sagging wires and a street lamp over the road.
      const top = ([x, y]) => land.height(x, y) + 10.3, wire = (a, b, off, h, x0) => { const parts = [], o = a, n = 4, P = (q) => { const u = q / n; return [a[0] + (b[0] - a[0]) * u + off, top(a) + (top(b) - top(a)) * u + h - Math.sin(u * Math.PI) * 0.55, a[1] + (b[1] - a[1]) * u + x0]; }, base = land.height(...o); for (let i = 0; i < n; i++) { const [p, q] = [P(i), P(i + 1)], d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...d); parts.push([k.box(L, 0.035, 0.035), '#26272a', new G.Matrix4().compose(new G.Vector3((p[0] + q[0]) / 2 - o[0], (p[1] + q[1]) / 2 - base, (p[2] + q[2]) / 2 - o[1]), new G.Quaternion().setFromUnitVectors(new G.Vector3(1, 0, 0), new G.Vector3(...d.map((v) => v / L))), new G.Vector3(1, 1, 1))]); } k.add(parts, ...o); };
      const pole = (x, y, dir) => { const c = '#6f5a47', parts = [[k.rod(0.12, 0.17, 11.4, 7), c, k.at(0, 5.3, 0)], [k.box(2.4, 0.12, 0.12), '#5f4d3d', k.at(0, 10.25, 0)], [k.rod(0.04, 0.04, 2.6, 5), '#9ea2a3', k.at(1.3, 8.6, 0, 0, 0, -1.4)], [k.box(0.75, 0.16, 0.32), '#a9adae', k.at(2.75, 8.8, 0)]]; for (const a of [-1.05, -0.45, 0.45, 1.05]) parts.push([k.rod(0.04, 0.05, 0.2, 5), '#8f9a94', k.at(a, 10.4, 0)]); k.add(parts, x, y, dir); };
      POLES.forEach((p, i) => { pole(...p, EAST); if (i) for (const o of [-1.05, -0.45, 0.45, 1.05]) wire(POLES[i - 1], p, o, 0.15, 0); if (i) wire(POLES[i - 1], p, 0.15, -2.6, 0); if (i % 3 === 1) k.add([[k.rod(0.28, 0.28, 1, 8), '#8d9293', k.at(-0.1, 9.2, 0.42)]], ...p); });
      for (const [x, y, to] of ACROSS) { pole(x, y, WEST); for (const o of [-0.5, 0.5]) wire([x, y], POLES[to], 0, 0.1, o); }
      for (const [x, y, dir] of METERS) k.add([[k.rod(0.035, 0.035, 1.15, 5), '#777c7e', k.at(0, 0.57, 0)], ...[-0.13, 0.13].map((o) => [k.box(0.12, 0.3, 0.19), '#5d6366', k.at(0, 1.3, o)])], x, y, dir);
      flush();
    } });
})((globalThis.SC = globalThis.SC || {}));
