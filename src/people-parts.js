// The shapes people and their rides are made of. Everyone shares one mesh that holds every haircut, garment and bag;
// a row of numbers per person says which parts to show, in what colours, and where each bone is.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, { sin, cos, abs, min, max, PI, hypot, exp } = Math;
  const step = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, bell = (v, w) => exp(-(v * v) / (w * w)), pow = (v, k) => Math.sign(v) * abs(v) ** k;
  // Joints of a person 1.75 m tall standing straight, facing x: height, and distance from the middle.
  const J = SC.JOINTS = { pelvis: 0.95, chest: 1.06, head: 1.5, shoulder: 1.41, elbow: 1.13, wrist: 0.87, hip: 0.9, knee: 0.48, ankle: 0.08, wide: 0.19, legs: 0.09 };
  const PARTS = ['armbare', 'tee', 'shell', 'hood', 'pocket', 'shortSleeve', 'longSleeve', 'skirt', 'jeans', 'slim', 'wide', 'shorts', 'legbare', 'sock', 'shoe', 'boot', 'sleek', 'fall', 'crop', 'messy', 'bob', 'long', 'pony', 'bun', 'curly', 'afro', 'braid', 'wrap', 'cap', 'capBack', 'beanie', 'helmet', 'phones', 'glasses', 'shades', 'pack', 'tote', 'sling', 'flaskPack', 'openR', 'openL', 'gripR', 'gripL', 'phone', 'cup', 'flask', 'umbrella', 'hoodUp', 'coat', 'collar', 'scarf', 'bobble'];
  const RIDES = ['scooter', 'bike', 'unicycle', 'board', 'skates', 'violin', 'cane', 'box', 'stick', 'chair'];
  const index = (list) => Object.fromEntries(list.map((k, i) => [k, i])); SC.PERSON = index(PARTS); SC.RIDE = index(RIDES);
  // Colours: 0 to 11 belong to the person, 12 and up are the same for all.
  const INK = { skin: 0, top: 1, inner: 2, pants: 3, shoe: 4, sole: 5, hair: 6, bag: 7, hat: 8, hand: 9, sock: 10, eye: 11, black: 12, metal: 13, white: 14, screen: 15, rubber: 16, tail: 17, tan: 18, dark: 19, lamp: 20, cream: 21 };
  const FIXED = ['#1b1c1f', '#a9aeb2', '#eeece5', '#1b2836', '#202123', '#c01c1c', '#a9855c', '#3a3d41', '#fff3cf', '#e9dfc0'], GLOSS = [0.09, 0.01, 0.01, 0.015, 0.1, 0.08, 0.1, 0.04, 0.2, 0.1, 0.02, 1, 0.3, 1, 0.3, 1, 0.1, 0.8, 0.1, 0.3, 1, 0.2];

  // Too small to see from more than about 20 m.
  const TINY = new Set(['hood', 'pocket', 'sock', 'phones', 'phone', 'cup', 'flask', 'flaskPack', 'sling', 'glasses', 'shades', 'openR', 'openL', 'gripR', 'gripL', 'boot', 'collar', 'bobble']);

  function Kit(names, skip = new Set()) {
    const G = T(), P = [], N = [], B = [], K = [], O = [], W = [], I = [], zero = [0, 0, 0, 0, 0, 0];
    const vert = (p, n, o, i, j) => {
      const s = o.skin ? o.skin(p) : zero, k = o.bit === undefined ? -1 : names[o.bit]; if (k === undefined) throw new Error('part ' + o.bit);
      P.push(...p); N.push(...n); B.push(s[0], s[1], s[2]); K.push(o.ink || 0, o.ao === undefined ? 1 : typeof o.ao === 'function' ? o.ao(p, i, j) : o.ao, typeof o.fold === 'function' ? o.fold(p) : o.fold || 0); O.push(k < 0 ? -1 : (k / 24) | 0, k < 0 ? 0 : 2 ** -(k % 24)); W.push(s[3], s[4], s[5], o.bust ? o.bust(p) : 0);
    };
    const marks = []; const k = {
      // Everything made before the first mark is always drawn; the rest only when it is asked for: up to the second mark in rain, all of it in snow.
      mark() { marks.push(I.length); },
      // A skin of m rows of n points, each row closed into a ring unless o.open. Which way is out is worked out from the middle of each row.
      sheet(m, n, f, o) {
        if (skip.has(o.bit)) return; const base = P.length / 3, pts = [], nor = [], tri = [], open = o.open; let turn = 0;
        for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { pts.push(f(i, j)); nor.push([0, 0, 0]); }
        const mid = Array.from({ length: m }, (_, i) => [0, 1, 2].map((c) => { let s = 0; for (let j = 0; j < n; j++) s += pts[i * n + j][c]; return s / n; })), ends = [];
        if (o.caps !== false && !open) for (const i of [0, m - 1]) { ends.push([pts.length, i]); pts.push(mid[i]); nor.push([0, 0, 0]); }
        for (let i = 1; i < m; i++) for (let j = 0; j < (open ? n - 1 : n); j++) { const a = (i - 1) * n + j, b = (i - 1) * n + ((j + 1) % n), c = i * n + j, d = i * n + ((j + 1) % n); tri.push([a, b, c, i], [b, d, c, i]); }
        for (const [c, i] of ends) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + ((j + 1) % n); tri.push(i ? [c, a, b, i, 1] : [c, b, a, i, 1]); }
        for (const [a, b, c, i, end] of tri) {
          const p = pts[a], q = pts[b], r = pts[c], u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          for (const x of [a, b, c]) for (let e = 0; e < 3; e++) nor[x][e] += w[e]; if (!end) { const h = o.from || mid[i]; turn += w[0] * (p[0] - h[0]) + w[1] * (p[1] - h[1]) + w[2] * (p[2] - h[2]); }
        }
        const s = turn < 0 ? -1 : 1; pts.forEach((p, x) => { const q = nor[x], l = (hypot(...q) || 1) * s; vert(p, [q[0] / l, q[1] / l, q[2] / l], o, (x / n) | 0, x % n); });
        for (const [a, b, c] of tri) s > 0 ? I.push(base + a, base + b, base + c) : I.push(base + a, base + c, base + b);
      },
      // An upright tube through rings of [height, front, back, half width, x, z], smoothed to m rows of n.
      tube(rings, m, n, o) {
        const R = rings.map((r) => [r[0], r[1], r[2] ?? r[1], r[3] ?? r[1], r[4] || 0, r[5] || 0]), sq = o.square || 1;
        const at = (t) => { const x = t * (R.length - 1), i = min(R.length - 2, x | 0), f = x - i, a = R[max(0, i - 1)], b = R[i], c = R[i + 1], d = R[min(R.length - 1, i + 2)]; return b.map((v, e) => { const s = 0.5 * (2 * v + (c[e] - a[e]) * f + (2 * a[e] - 5 * v + 4 * c[e] - d[e]) * f * f + (3 * v - a[e] - 3 * c[e] + d[e]) * f * f * f); return e > 0 && e < 4 ? max(0.001, s) : s; }); };
        k.sheet(m, n, (i, j) => { const r = at(i / (m - 1)), q = (j / n) * 2 * PI, c = pow(cos(q), sq), s = pow(sin(q), sq), p = [r[4] + c * (c > 0 ? r[1] : r[2]), r[0], r[5] + s * r[3]]; return o.bump ? o.bump(p, q) : p; }, o);
      },
      // A round or flat rod along a line of points. flat: [half width, half thickness], with up(p) pointing away from the flat side.
      pipe(pts, r, n, o) {
        const rad = (i) => (Array.isArray(r) ? r[min(i, r.length - 1)] : r); let side = null;
        const F = pts.map((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], V = G.Vector3, t = new V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); let u = o.up ? new V(...o.up(p)) : side ? side.clone() : new V(abs(t.y) > 0.9 ? 1 : 0, abs(t.y) > 0.9 ? 0 : 1, 0); u.addScaledVector(t, -u.dot(t)).normalize(); side = u; return [u, new V().crossVectors(t, u)]; });
        k.sheet(pts.length, n, (i, j) => { const q = (j / n) * 2 * PI + PI / n, [u, v] = F[i], fl = o.flat, a = fl ? pow(cos(q), 0.6) * fl[1] : cos(q) * rad(i), b = fl ? pow(sin(q), 0.6) * fl[0] : sin(q) * rad(i); return [0, 1, 2].map((e) => pts[i][e] + u.getComponent(e) * a + v.getComponent(e) * b); }, o);
      },
      // A rounded lump. square: 1 is a ball, towards 0 is a box.
      blob([x, y, z], [a, b, c], square, m, n, o) {
        const M = o.turn && new G.Matrix4().makeRotationFromEuler(new G.Euler(...o.turn)), v = new G.Vector3();
        k.sheet(m, n, (i, j) => { const u = (0.04 + (i / (m - 1)) * 0.92) * PI, q = (j / n) * 2 * PI + PI / n, s = pow(sin(u), square); v.set(s * pow(cos(q), square) * a, pow(cos(u), square) * b, s * pow(sin(q), square) * c); if (M) v.applyMatrix4(M); return [x + v.x, y + v.y, z + v.z]; }, o);
      },
      // Any ready made shape, keeping its own hard edges.
      solid(geo, m, o) {
        const g = geo.clone(); if (m) g.applyMatrix4(m); const p = g.attributes.position, q = g.attributes.normal, base = P.length / 3; for (let i = 0; i < p.count; i++) vert([p.getX(i), p.getY(i), p.getZ(i)], [q.getX(i), q.getY(i), q.getZ(i)], o, 0, i); for (const i of g.index.array) I.push(base + i);
      },
      done(rows) {
        const g = new G.InstancedBufferGeometry(), set = (n, a, s) => g.setAttribute(n, new G.Float32BufferAttribute(a, s)); set('position', P, 3); set('normal', N, 3); set('aBone', B, 3); set('aPaint', K, 3); set('aOpt', O, 2); set('aGrow', W, 4);
        g.setIndex(I); g.setAttribute('who', new G.InstancedBufferAttribute(new Float32Array(rows), 1).setUsage(G.DynamicDrawUsage)); g.instanceCount = 0; g.core = marks[0] || 0; g.rain = marks[1] || I.length; return g;
      },
    };
    return k;
  }

  // Which bones move a point, how much of the second, and how it spreads with build. Bones: 0 pelvis, 1 chest, 2 head, 3 and 4 upper arms,
  // 5 and 6 forearms, 7 and 8 hands, 9 and 10 thighs, 11 and 12 shins, 13 and 14 feet. Zones of build: 1 limb, 2 chest, 3 waist, 4 hip, 5 thigh.
  const zoneOf = (y) => (y < 0.95 ? 4 : y < 1.08 ? 4 - (y - 0.95) / 0.13 : y < 1.28 ? 3 - (y - 1.08) / 0.2 : 2), side = (s) => (s > 0 ? 0 : 1);
  const trunk = (p) => [0, 1, step(0.98, 1.16, p[1]), p[0], p[2], zoneOf(p[1])], onHead = (p) => [2, 2, 0, 0, 0, 0], onChest = (p) => [1, 1, 0, p[0], p[2], zoneOf(p[1])], swell = (p) => (p[0] > 0 ? bell(p[1] - 1.265, 0.07) * bell(abs(p[2]) - 0.075, 0.06) * 0.034 : 0), onBack = (p) => [1, 1, 0, 0, p[2] * 0.6, 2];
  const neck = (p) => [1, 2, step(1.45, 1.54, p[1]), p[0] * 0.6, p[2] * 0.6, 1], locks = (p) => [2, 1, step(1.54, 1.4, p[1]) * 0.85, 0, 0, 0];
  const arm = (s) => (p) => { const i = side(s), y = p[1], g = [p[0], p[2] - s * J.wide, 1]; return y > 1.3 ? [1, 3 + i, step(1.475, 1.4, y), ...g] : y > 0.98 ? [3 + i, 5 + i, step(1.2, 1.07, y), ...g] : [5 + i, 7 + i, step(0.91, 0.85, y), ...g]; };
  const hand = (s) => () => [7 + side(s), 0, 0, 0, 0, 0], foot = (s) => () => [13 + side(s), 0, 0, 0, 0, 0];
  const leg = (s) => (p) => { const i = side(s), y = p[1], ox = p[0], oz = p[2] - s * J.legs, z = y > 0.8 ? 5 : y > 0.45 ? 5 - ((0.8 - y) / 0.35) * 4 : 1, g = [ox, oz, z > 4.99 ? 5 : 1]; return y > 0.72 ? [0, 9 + i, step(0.97, 0.8, y), ...g] : y > 0.25 ? [9 + i, 11 + i, step(0.56, 0.4, y), ...g] : [11 + i, 13 + i, step(0.12, 0.06, y), ...g]; };
  const cloth = (p) => { const y = p[1], g = [p[0], p[2], 4]; return y > 0.84 ? [0, p[2] > 0 ? 9 : 10, step(1, 0.8, y) * min(1, abs(p[2]) / 0.07) * 0.9, ...g] : [10, 9, step(-0.07, 0.07, p[2]), ...g]; };

  // The skull, by angle from the nose and from crown (0) to jaw (1). Middle of the head is at MID.
  const MID = [0.018, 1.632, 0], wob = (a, b, c) => sin(a * 3.1 + b * 1.7 + c) * sin(b * 4.3 - a * 1.3 + c * 2.1);
  function skull(a, u, face) {
    const h = cos(u * PI), y = h * (h > 0 ? 0.12 : 0.114), low = step(-0.01, -0.105, y), r = sin(u * PI) ** (1 - 0.5 * low * (cos(a) > 0 ? 1 : 0.4)), c = cos(a), z = sin(a) * r * 0.076 * (1 - 0.3 * low); let x = c * r * (c > 0 ? 0.088 - 0.006 * low : 0.1 * (1 - 0.42 * low));
    if (face && c > 0) {
      const nose = y > -0.028 ? step(0.02, -0.026, y) : step(-0.043, -0.03, y); x += 0.0185 * nose * bell(z, 0.009 + 0.005 * step(0, -0.03, y)) + 0.0035 * bell(y - 0.02, 0.008) * bell(z, 0.045) - 0.007 * bell(abs(z) - 0.031, 0.014) * bell(y - 0.001, 0.011);
      x += 0.0045 * bell(y + 0.056, 0.009) * bell(z, 0.02) - 0.003 * bell(y + 0.073, 0.006) * bell(z, 0.02) + 0.006 * bell(y + 0.094, 0.013) * bell(z, 0.017);
    }
    return [x, y, z];
  }
  const line = (list) => (a) => { const v = abs(Math.atan2(sin(a), cos(a))); for (let i = 1; i < list.length; i++) if (v <= list[i][0]) { const [x0, y0] = list[i - 1], [x1, y1] = list[i]; return y0 + ((v - x0) / (x1 - x0)) * (y1 - y0); } return list[list.length - 1][1]; };
  // Where hair starts: forehead, temple, in front of the ear, over it, and the nape.
  const HAIRLINE = line([[0, 0.071], [0.5, 0.068], [0.95, 0.05], [1.18, 0.018], [1.38, -0.022], [1.5, -0.02], [1.62, 0.016], [1.95, 0.004], [2.2, -0.045], [3.15, -0.066]]);
  // A layer over the skull, down to a line, with its edge tucked in.
  function shell(k, m, n, edge, thick, o, spread = 0) {
    k.sheet(m, n, (i, j) => { const t = (j / n) * 2 * PI, a = t - 0.25 * sin(t), v = min(1, i / (m - 2)), e = edge(a), u = 0.02 + (Math.acos(max(-1, min(1, e / (e > 0 ? 0.12 : 0.114)))) / PI - 0.02) * v, p = skull(a, u), d = i === m - 1 ? -0.012 : thick(a, v, p), l = hypot(p[0], p[1], p[2]); return [MID[0] + p[0] * (1 + d / l) * (1 + spread), MID[1] + p[1] * (1 + d / l), p[2] * (1 + d / l)]; }, { skin: onHead, caps: false, ...o });
  }

  // The upper and the sole of a shoe, from heel to toe: [x, half width, height].
  const LAST = [[-0.072, 0.012, 0.05], [-0.066, 0.026, 0.078], [-0.04, 0.034, 0.1], [0, 0.036, 0.104], [0.035, 0.038, 0.092], [0.075, 0.043, 0.071], [0.115, 0.046, 0.055], [0.15, 0.042, 0.046], [0.175, 0.03, 0.038], [0.188, 0.012, 0.028]];
  function shoeShapes(k, q, s, skin) {
    const z = s * J.legs, pick = [LAST.map((_, i) => i), [0, 1, 3, 5, 7, 9], [0, 2, 4, 7, 9]][q], nn = [12, 7, 5][q], ns = [8, 5, 4][q];
    return {
      upper: (o, tall) => k.sheet(pick.length, nn, (i, j) => { const [x, w, h] = LAST[pick[i]], a = (j / nn) * 2 * PI, hh = (h * tall - 0.014) / 2; return [x, 0.014 + hh + hh * pow(sin(a), 0.8), z + s * x * 0.09 + pow(cos(a), 0.75) * w * (sin(a) > 0 ? 1 - 0.28 * sin(a) : 1)]; }, { skin, ...o }),
      sole: (o) => k.sheet(pick.length, ns, (i, j) => { const [x, w] = LAST[pick[i]], a = (j / ns) * 2 * PI + PI / 4; return [x * 1.035, 0.0135 + 0.0135 * pow(sin(a), 0.4) + (x > 0.14 ? (x - 0.14) * 0.16 : 0), z + s * x * 0.09 + pow(cos(a), 0.4) * (w + 0.005)]; }, { skin, ink: INK.sole, ...o }),
    };
  }

  SC.makeFigure = function (q, rows) {
    const G = T(), k = Kit(SC.PERSON, q > 1 ? TINY : undefined), Q = (a, b, c) => [a, b, c][q], both = (f) => [1, -1].forEach(f), n = Q(20, 11, 7), nl = Q(12, 7, 5), box = (w, h, d) => new G.BoxGeometry(w, h, d);
    // Head, ears and neck.
    { const m = Q(28, 14, 8), w = Q(28, 14, 8); k.sheet(m, w, (i, j) => { const t = (j / w) * 2 * PI, p = skull(t - 0.5 * sin(t), 0.02 + (i / (m - 1)) * 0.95, q < 2); return [MID[0] + p[0], MID[1] + p[1], p[2]]; }, { skin: onHead, ink: INK.skin, ao: (p) => 1 - 0.45 * step(1.56, 1.52, p[1]) }); }
    if (q < 2) both((s) => k.blob([MID[0] - 0.004, MID[1] - 0.004, s * 0.077], [0.016, 0.03, 0.009], 1, Q(7, 4), Q(9, 5), { skin: onHead, ink: 0, ao: (p) => (p[0] > MID[0] - 0.004 ? 0.8 : 1), turn: [0, s * 0.35, 0.15] }));
    k.tube([[1.42, 0.066, 0.075, 0.075, -0.012], [1.47, 0.054, 0.062, 0.06, -0.008], [1.52, 0.05, 0.056, 0.053, 0], [1.58, 0.05, 0.056, 0.05, 0.004]], Q(6, 4, 2), Q(14, 8, 6), { skin: neck, ink: 0, caps: false, ao: (p) => 0.62 + 0.38 * step(1.54, 1.46, p[1]) });

    // Tops: a loose tee, and a thicker layer for hoodies, sweatshirts and jackets.
    const body = (d, hem) => [[hem, 0.118 + d, 0.128 + d, 0.168 + d], [0.96, 0.114 + d, 0.124 + d, 0.164 + d], [1.05, 0.108 + d, 0.106 + d, 0.152 + d], [1.16, 0.114 + d, 0.108 + d, 0.156 + d], [1.27, 0.122 + d, 0.118 + d, 0.168 + d], [1.35, 0.112 + d, 0.12 + d, 0.176 + d], [1.4, 0.09 + d, 0.104 + d, 0.183 + d * 0.8, -0.004], [1.434, 0.07 + d, 0.084 + d, 0.146 + d * 0.8, -0.008], [1.468, 0.058 + d * 0.5, 0.068 + d * 0.5, 0.09 + d * 0.5, -0.01], [1.488, 0.051, 0.058, 0.059, -0.01]];
    // The surface of a jacket at a height and distance from the middle, for straps to lie on.
    const LAYER = body(0.015, 0.87), onBody = (y, z, off = 0.006) => { let i = 1; while (i < LAYER.length - 1 && LAYER[i][0] < y) i++; const a = LAYER[i - 1], b = LAYER[i], f = min(1, max(0, (y - a[0]) / (b[0] - a[0]))), v = [1, 2, 3].map((c) => a[c] + (b[c] - a[c]) * f), g = max(0, 1 - min(1, abs(z) / v[2]) ** 2.33) ** 0.43; return [v[0] * g + off, -v[1] * g - off]; };
    const shade = (p) => 1 - 0.25 * bell(p[1] - 1.31, 0.07) * step(0.14, 0.18, abs(p[2])) - 0.18 * step(0.93, 0.87, p[1]), bust = swell, wrinkle = (p) => 0.5 + 0.8 * bell(p[1] - 1.04, 0.09) + 0.5 * step(0.1, 0.17, abs(p[2]));
    for (const [bit, d, hem] of [['tee', 0.004, 0.885], ['shell', 0.015, 0.87]]) {
      k.tube([[hem + 0.012, 0.09, 0.1, 0.14], ...body(d, hem)], Q(20, 10, 6), n, { bit, skin: trunk, ink: INK.top, square: 0.86, ao: shade, bust, fold: wrinkle, caps: false });
      if (q < 1) k.pipe(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * 2 * PI; return [-0.01 + cos(a) * (cos(a) > 0 ? 0.062 : 0.064), 1.474 - 0.014 * cos(a), sin(a) * 0.068]; }), bit === 'tee' ? 0.0065 : 0.009, 6, { bit, skin: onChest, ink: INK.top, ao: 0.85, caps: false });
    }
    if (q < 2) k.pipe(Array.from({ length: Q(13, 8) }, (_, i, c = Q(12, 7)) => { const a = 0.35 + (i / c) * (2 * PI - 0.7); return [-0.022 + cos(a) * 0.092, 1.455 + 0.02 * cos(a) - 0.012, sin(a) * 0.1]; }), Array.from({ length: Q(13, 8) }, (_, i) => 0.013 + 0.036 * sin((i / Q(12, 7)) * PI) ** 1.5), Q(9, 6), { bit: 'hood', skin: onChest, ink: INK.top, ao: (p) => 0.75 + 0.25 * step(1.43, 1.48, p[1]), fold: 0.8 });
    else k.blob([-0.09, 1.45, 0], [0.05, 0.05, 0.1], 0.9, 4, 6, { bit: 'hood', skin: onChest, ink: INK.top });
    if (q < 2) k.blob([-0.1, 1.41, 0], [0.045, 0.075, 0.095], 0.85, Q(8, 5), Q(10, 6), { bit: 'hood', skin: onChest, ink: INK.top, ao: 0.9, fold: 0.9 });
    if (!q) both((s) => k.pipe([[0.066, 1.452, s * 0.03], [0.105, 1.42, s * 0.036], [0.138, 1.35, s * 0.04], [0.143, 1.27, s * 0.038]], 0.0032, 4, { bit: 'hood', skin: trunk, ink: INK.inner, bust: swell }));
    if (q < 2) k.sheet(Q(6, 3), Q(9, 5), (i, j) => { const y = 0.93 + (i / Q(5, 2)) * 0.15, w = 0.12 - 0.045 * step(0.96, 1.08, y), z = (j / Q(8, 4) * 2 - 1) * w; return [0.139 - z * z * 1.5 - (i === 0 || i === Q(5, 2) ? 0.008 : 0), y, z]; }, { bit: 'pocket', open: true, from: [0, 1, 0], skin: trunk, ink: INK.top, ao: (p) => 0.86 + 0.14 * step(0.115, 0.07, abs(p[2])), fold: 0.6 });
    // Sleeves, bare arms and hands.
    both((s) => {
      const z = s * J.wide, z1 = s * 0.176, o = { skin: arm(s), ink: INK.top, caps: false }, under = (p) => 1 - 0.4 * step(0.0, -0.05, (p[2] - z) * s) * step(1.05, 1.25, p[1]) * step(1.42, 1.36, p[1]), top = [[1.424, 0.018, 0.02, 0.018, -0.006, z1 - s * 0.024], [1.415, 0.033, 0.04, 0.032, -0.006, z1 - s * 0.012], [1.385, 0.043, 0.05, 0.04, -0.004, z - s * 0.008], [1.33, 0.049, 0.054, 0.045, 0, z]], elbow = (p) => 0.6 + 1.2 * bell(p[1] - J.elbow, 0.09) + 0.8 * bell(p[1] - 0.93, 0.06) + 0.5 * bell(p[1] - 1.37, 0.06);
      k.tube([...top, [1.27, 0.057, 0.059, 0.055, 0, z], [1.205, 0.058, 0.06, 0.057, 0, z], [1.21, 0.046, 0.046, 0.046, 0, z]], Q(10, 6, 4), nl, { ...o, bit: 'shortSleeve', ao: under, fold: 0.7 });
      k.tube([...top, [1.26, 0.055, 0.057, 0.053, 0, z], [1.18, 0.051, 0.055, 0.05, 0, z], [1.12, 0.05, 0.055, 0.05, 0, z], [1.04, 0.052, 0.052, 0.049, 0, z], [0.95, 0.047, 0.046, 0.043, 0, z], [0.905, 0.046, 0.046, 0.043, 0, z], [0.89, 0.036, 0.036, 0.032, 0, z], [0.858, 0.034, 0.034, 0.031, 0, z], [0.862, 0.024, 0.024, 0.022, 0, z]], Q(21, 10, 5), nl, { ...o, bit: 'longSleeve', ao: under, fold: elbow, bump: (p) => { const w = q ? 0 : 0.004 * sin(p[1] * 95 + p[0] * 30) * (bell(p[1] - 1.12, 0.09) + bell(p[1] - 0.94, 0.05)); return [p[0], p[1], p[2] + s * w]; } });
      k.tube([[1.27, 0.044, 0.046, 0.042, 0, z], [1.2, 0.042, 0.044, 0.04, 0, z], [1.13, 0.037, 0.04, 0.038, 0, z], [1.07, 0.041, 0.04, 0.038, 0, z], [1, 0.038, 0.036, 0.034, 0, z], [0.92, 0.029, 0.029, 0.025, 0, z], [0.86, 0.027, 0.026, 0.021, 0, z]], Q(12, 7, 4), nl, { ...o, bit: 'armbare', ink: INK.skin });
      const w = z - s * 0.002, H = { skin: hand(s), ink: INK.hand };
      if (q === 2) k.blob([0, 0.81, w], [0.032, 0.075, 0.018], 0.8, 4, 5, H);
      else {
        k.tube([[0.885, 0.026, 0.025, 0.02, 0, z], [0.86, 0.028, 0.027, 0.017, 0, w], [0.825, 0.038, 0.035, 0.0155, 0.002, w], [0.79, 0.041, 0.039, 0.0135, 0, w], [0.774, 0.036, 0.035, 0.01, 0, w]], Q(7, 4), Q(10, 6), H);
        for (const [bit, c] of [[s > 0 ? 'openR' : 'openL', 0], [s > 0 ? 'gripR' : 'gripL', 1]]) {
          const finger = (x, len, r) => { let y = 0.785, d = 0; const g = [[x, 0.79, w]], bend = c ? [0.55, 1.35, 1.3] : [0.12, 0.3, 0.24]; for (let i = 0; i < 3; i++) { d += bend[i]; const l = len * [0.42, 0.32, 0.26][i]; y -= cos(d) * l; g.push([x * (1 - 0.04 * i), y, g[i][2] - s * sin(d) * l]); } k.pipe(g, [r, r * 1.02, r * 0.95, r * 0.7], Q(6, 4), { ...H, bit, ao: (p) => 0.86 + 0.14 * step(0.74, 0.8, p[1]) }); };
          if (!q) [[0.029, 0.07, 0.0088], [0.01, 0.079, 0.009], [-0.0095, 0.074, 0.0088], [-0.028, 0.058, 0.0078]].forEach((f) => finger(...f)); else finger(0.0, 0.078, 0.022);
          k.pipe(c ? [[0.02, 0.856, w], [0.046, 0.825, w - s * 0.016], [0.04, 0.79, w - s * 0.042], [0.016, 0.775, w - s * 0.05]] : [[0.02, 0.856, w], [0.046, 0.826, w - s * 0.012], [0.05, 0.795, w - s * 0.018], [0.045, 0.772, w - s * 0.02]], [0.013, 0.0115, 0.0095, 0.007], Q(6, 4), { ...H, bit });
        }
      }
    });

    // Trousers, shorts, a skirt, bare legs, socks and shoes.
    const CUT = {
      jeans: [[0.74, 0.082, 0.086, 0.078], [0.6, 0.068, 0.071, 0.068], [0.48, 0.062, 0.062, 0.062], [0.35, 0.058, 0.064, 0.058], [0.2, 0.055, 0.059, 0.054], [0.09, 0.059, 0.063, 0.056], [0.062, 0.057, 0.062, 0.055], [0.075, 0.045, 0.048, 0.043]],
      slim: [[0.74, 0.074, 0.08, 0.072], [0.6, 0.06, 0.063, 0.059], [0.48, 0.052, 0.049, 0.05], [0.42, 0.047, 0.052, 0.047], [0.33, 0.045, 0.06, 0.047], [0.2, 0.036, 0.043, 0.036], [0.11, 0.033, 0.037, 0.032], [0.06, 0.034, 0.038, 0.032]],
      wide: [[0.74, 0.092, 0.096, 0.088], [0.6, 0.084, 0.088, 0.083], [0.45, 0.08, 0.084, 0.08], [0.3, 0.082, 0.088, 0.081], [0.14, 0.086, 0.094, 0.084], [0.045, 0.09, 0.1, 0.086], [0.06, 0.07, 0.08, 0.07]],
      shorts: [[0.78, 0.094, 0.1, 0.09], [0.68, 0.092, 0.097, 0.092], [0.6, 0.094, 0.098, 0.094], [0.55, 0.095, 0.099, 0.095], [0.56, 0.08, 0.084, 0.08]],
    };
    const seat = [[1.045, 0.085, 0.085, 0.13], [1.04, 0.104, 0.1, 0.149], [0.98, 0.108, 0.116, 0.16], [0.92, 0.109, 0.129, 0.17], [0.86, 0.1, 0.125, 0.17], [0.82, 0.07, 0.09, 0.12], [0.8, 0.02, 0.03, 0.04]], hips = (p) => [...trunk(p).slice(0, 3), p[0], p[2], 4];
    for (const [bit, cut] of Object.entries(CUT)) {
      const o = { bit, ink: INK.pants, caps: false }, tight = bit === 'slim'; k.tube(seat, Q(9, 6, 4), n, { ...o, skin: hips, square: 0.9, fold: tight ? 0.15 : 0.7, ao: (p) => 1 - 0.35 * step(0.92, 0.83, p[1]) - 0.2 * step(0.99, 1.03, p[1]) });
      both((s) => { const z = s * J.legs; k.tube([[0.94, 0.07, 0.095, 0.066], [0.9, 0.086, 0.104, 0.08], [0.83, 0.088, 0.1, 0.085], ...cut].map((r) => [r[0], r[1], r[2], r[3], 0, z]), Q(bit === 'shorts' ? 12 : 21, bit === 'shorts' ? 5 : 9, bit === 'shorts' ? 4 : 5), Q(14, 8, 5), { ...o, skin: leg(s), ao: (p) => 1 - 0.4 * step(0.03, -0.07, (p[2] - z) * s) * step(0.55, 0.85, p[1]), fold: tight ? 0.12 : (p) => 0.5 + bell(p[1] - 0.48, 0.09) + 1.4 * bell(p[1] - 0.12, 0.09) + 0.9 * bell(p[1] - 0.86, 0.08), bump: tight || q ? undefined : (p) => { const w = 0.0035 * sin(p[1] * 80 + p[0] * 25) * (bell(p[1] - 0.12, 0.09) * 1.5 + bell(p[1] - 0.47, 0.06)); return [p[0] + w, p[1], p[2] + w * s]; } }); });
    }
    k.tube([[1.05, 0.085, 0.085, 0.125], [1.045, 0.1, 0.096, 0.146], [0.96, 0.106, 0.116, 0.157], [0.9, 0.115, 0.126, 0.168], [0.86, 0.132, 0.144, 0.188], [0.72, 0.152, 0.16, 0.207], [0.58, 0.172, 0.176, 0.225], [0.585, 0.15, 0.16, 0.2]], Q(11, 7, 5), Q(28, 14, 8), { bit: 'skirt', skin: cloth, ink: INK.pants, caps: false, fold: 0.7, ao: (p) => 0.75 + 0.25 * step(0.55, 0.95, p[1]), bump: (p, a) => { const w = q > 1 ? 0 : step(1, 0.6, p[1]) * 0.012 * sin(a * 9 + 1); return [p[0] * (1 + w * 5), p[1], p[2] * (1 + w * 5)]; } });
    both((s) => {
      const z = s * J.legs, L = (r) => r.map((v) => [v[0], v[1], v[2], v[3], 0, z]);
      k.tube(L([[0.72, 0.066, 0.07, 0.064], [0.6, 0.058, 0.061, 0.056], [0.52, 0.054, 0.05, 0.05], [0.47, 0.052, 0.045, 0.048], [0.41, 0.044, 0.049, 0.044], [0.33, 0.042, 0.059, 0.045], [0.22, 0.034, 0.043, 0.034], [0.13, 0.03, 0.034, 0.028], [0.06, 0.032, 0.036, 0.03]]), Q(18, 9, 6), Q(12, 7, 5), { bit: 'legbare', skin: leg(s), ink: 0, caps: false });
      k.tube(L([[0.235, 0.034, 0.042, 0.034], [0.23, 0.038, 0.047, 0.038], [0.17, 0.035, 0.041, 0.034], [0.07, 0.035, 0.039, 0.033]]), Q(6, 4, 2), Q(12, 7, 5), { bit: 'sock', skin: leg(s), ink: INK.sock, caps: false, fold: 0.5 });
      const { upper, sole } = shoeShapes(k, q, s, foot(s)); upper({ bit: 'shoe', ink: INK.shoe, ao: (p) => 0.72 + 0.28 * step(0.02, 0.06, p[1]), fold: 0.1 }, 1); sole({ bit: 'shoe' });
      if (!q) for (const x of [0.035, 0.06, 0.085]) k.pipe([-1, 0, 1].map((e) => [x, 0.099 - (x - 0.03) * 0.52 - abs(e) * 0.008, z + s * x * 0.09 + e * 0.019]), 0.0034, 4, { bit: 'shoe', skin: foot(s), ink: INK.sole });
      k.tube(L([[0.2, 0.036, 0.04, 0.036], [0.198, 0.046, 0.05, 0.043], [0.14, 0.044, 0.046, 0.041], [0.07, 0.046, 0.05, 0.04]]), Q(6, 3, 2), nl, { bit: 'boot', skin: leg(s), ink: INK.shoe, caps: false, fold: 0.6 });
    });

    // Hair. Every style is a layer over the skull, some with lengths that hang from it.
    const H = { ink: INK.hair, fold: 0.3, ao: (p) => 0.72 + 0.28 * step(1.58, 1.68, p[1]) }, hm = Q(12, 7, 5), hn = Q(24, 12, 8), grain = (p, f, g) => (q > 1 ? 0 : wob(p[0] * f, p[1] * f, p[2] * f + g)), rise = (v) => 1 - 0.55 * step(0.6, 1, v);
    shell(k, hm, hn, HAIRLINE, (a, v, p) => (0.0125 + 0.008 * bell(abs(p[2]) - 0.046, 0.022) * rise(1 - v) + 0.003 * cos(a)) * rise(v) + 0.0025 * grain(p, 60, 1), { ...H, bit: 'crop' });
    shell(k, hm, hn, line([[0, 0.046], [0.4, 0.05], [0.9, 0.034], [1.2, 0.01], [1.42, -0.024], [1.6, 0], [2, -0.03], [2.3, -0.06], [3.15, -0.08]]), (a, v, p) => (0.032 + 0.009 * grain(p, 34, 2) + 0.005 * grain(p, 80, 3)) * (1 - 0.4 * step(0.75, 1, v)), { ...H, bit: 'messy' });
    // One smooth layer under a pony tail, a bun or braids, and one under a bob or long hair.
    const sleek = (bit, t = 0.012) => shell(k, hm, hn, HAIRLINE, (a, v, p) => t * (1 - 0.35 * step(0.7, 1, v)) * (1 - 0.35 * bell(p[2], 0.006) * step(0.02, 0.05, p[1])), { ...H, bit }); sleek('sleek');
    // Lengths that hang: an arc open at the face, from ear height down to `end`.
    const drape = (bit, end, from, rings, w = 1) => k.sheet(Q(14, 7, 4), Q(26, 14, 8), (i, j) => { const t = i / (Q(14, 7, 4) - 1), y = 1.69 + (end - 1.69) * t, a = from + (j / (Q(26, 14, 8) - 1)) * (2 * PI - 2 * from), x = t * (rings.length - 1), e = min(rings.length - 2, x | 0), f = x - e, r = rings[e].map((v, c) => v + (rings[e + 1][c] - v) * f), g = q > 1 ? 0 : 0.006 * w * sin(a * 11 + t * 5) + 0.004 * w * sin(a * 23 - t * 7), edge = (j === 0 || j === Q(26, 14, 8) - 1 ? -0.014 : 0) + (t > 0.95 ? -0.012 : 0); return [MID[0] + r[2] + cos(a) * (r[0] + g + edge), y + (q > 1 ? 0 : 0.012 * sin(a * 7) * t), sin(a) * (r[1] + g + edge)]; }, { ...H, bit, skin: locks, open: true, from: [0, 1.55, 0], ao: (p) => 0.72 + 0.28 * step(1.5, 1.66, p[1]) });
    shell(k, hm, hn, line([[0, 0.075], [0.4, 0.07], [0.8, 0.05], [1.05, 0.0], [1.2, -0.03], [3.15, -0.05]]), (a, v, p) => (0.0155 + 0.0025 * grain(p, 50, 1)) * (1 - 0.4 * bell(p[2] - 0.012, 0.007) * step(0.03, 0.07, p[1])), { ...H, bit: 'fall' });
    drape('bob', 1.51, 1.02, [[0.098, 0.08, 0], [0.114, 0.098, 0], [0.106, 0.101, 0], [0.095, 0.09, 0]]); drape('long', 1.3, 1.08, [[0.098, 0.08, 0], [0.111, 0.098, 0], [0.1, 0.1, -0.008], [0.092, 0.112, -0.028], [0.09, 0.125, -0.05], [0.075, 0.118, -0.062]]);
    k.tube([[1.72, 0.02, 0.03, 0.022, -0.1], [1.71, 0.03, 0.034, 0.03, -0.128], [1.66, 0.034, 0.034, 0.036, -0.146], [1.56, 0.034, 0.034, 0.04, -0.15], [1.45, 0.026, 0.028, 0.032, -0.15], [1.37, 0.01, 0.012, 0.012, -0.146]], Q(14, 7, 4), Q(10, 6, 4), { ...H, bit: 'pony', skin: (p) => [2, 1, step(1.6, 1.4, p[1]) * 0.5, 0, 0, 0], bump: (p, a) => [p[0] + 0.003 * sin(a * 5), p[1], p[2] + 0.004 * sin(a * 4 + p[1] * 30)] });
    k.blob([-0.052, 1.782, 0], [0.046, 0.042, 0.05], 1, Q(9, 5, 4), Q(12, 7, 5), { ...H, bit: 'bun', skin: onHead }); if (q < 2) for (const bit of ['pony', 'bun']) both((s) => k.pipe([[0.078, 1.722, s * 0.05], [0.074, 1.685, s * 0.074], [0.058, 1.635, s * 0.085], [0.05, 1.585, s * 0.083], [0.06, 1.55, s * 0.074]], Q(0.0085, 0.01), Q(6, 4), { ...H, bit, skin: onHead })); // strands left loose round the face if (q < 2) for (const b of ['pony']) k.blob([-0.098, 1.715, 0], [0.014, 0.022, 0.022], 1, 5, 8, { bit: b, skin: onHead, ink: INK.hat });
    both((s) => { const m = Q(24, 8, 4); k.sheet(m, Q(7, 5, 4), (i, j) => { const t = i / (m - 1), a = (j / Q(7, 5, 4)) * 2 * PI, r = (0.021 - 0.009 * t) * (1 + (q ? 0 : 0.28 * abs(sin(t * 26)) - 0.14)), y = 1.6 - t * 0.28; return [MID[0] - 0.07 + 0.1 * step(0.2, 0.75, t) + cos(a) * r, y, s * (0.07 + 0.045 * step(0, 0.6, t)) + sin(a) * r]; }, { ...H, bit: 'braid', skin: locks }); });
    const curls = (p, g) => 0.5 * grain(p, 55, g) + 0.35 * grain(p, 95, g + 1);
    shell(k, Q(14, 8, 5), Q(28, 12, 8), line([[0, 0.055], [0.7, 0.05], [1.1, 0.012], [1.35, -0.04], [2, -0.07], [3.15, -0.085]]), (a, v, p) => (0.03 + 0.016 * step(0.6, 1.6, abs(a > PI ? 2 * PI - a : a)) + 0.014 * curls(p, 5)) * (1 - 0.45 * step(0.8, 1, v)), { ...H, fold: 1, bit: 'curly' });
    shell(k, Q(13, 8, 5), Q(26, 12, 8), line([[0, 0.066], [0.8, 0.05], [1.2, 0.012], [1.5, -0.02], [2.2, -0.045], [3.15, -0.06]]), (a, v, p) => (0.066 + 0.006 * curls(p, 7)) * (1 - 0.6 * step(0.7, 1, v)), { ...H, fold: 1, bit: 'afro' });
    // A headscarf: snug over the hair, round under the chin, and down over the collar.
    shell(k, hm, hn, line([[0, 0.066], [0.45, 0.06], [0.75, 0.035], [0.92, -0.02], [1, -0.085], [3.15, -0.1]]), (a, v, p) => 0.021 + 0.003 * grain(p, 26, 4) - 0.004 * step(0.8, 1, v), { bit: 'wrap', ink: INK.hat, fold: 0.4 }); k.tube([[1.565, 0.074, 0.105, 0.075, 0.012], [1.535, 0.09, 0.104, 0.082, 0.006], [1.49, 0.088, 0.1, 0.086, 0], [1.445, 0.118, 0.12, 0.128, -0.004], [1.39, 0.142, 0.138, 0.168, 0], [1.33, 0.152, 0.142, 0.17, 0], [1.335, 0.12, 0.12, 0.14, 0]], Q(12, 7, 4), n, { bit: 'wrap', ink: INK.hat, caps: false, fold: 0.6, skin: (p) => [1, 2, step(1.44, 1.56, p[1]), 0, p[2], 2], bump: (p, a) => [p[0], p[1] + (p[1] < 1.42 ? 0.025 * cos(a) * -1 : 0), p[2]] });

    // Things worn on the head.
    for (const [bit, f] of [['cap', 1], ['capBack', -1]]) {
      const o = { bit, ink: INK.hat, skin: onHead }; shell(k, Q(10, 6, 4), Q(24, 12, 8), (a) => 0.04 + 0.006 * cos(a) * f, (a, v, p) => 0.0255 + 0.004 * step(0.02, 0.09, p[0] * f) * step(0.03, 0.08, p[1]), o);
      const rows2 = Q(5, 3, 2), c = Q(13, 7, 5); for (const d of q ? [0] : [0, -0.004]) k.sheet(rows2, c, (i, j) => { const a = (j / (c - 1) * 2 - 1) * 1.12, r = i / (rows2 - 1), out = 0.09 * r * cos(a * 0.98) ** 0.6; return [MID[0] + f * ((0.106 + out) * cos(a * 0.92)), MID[1] + 0.046 - 0.012 * r - 0.016 * (sin(a) ** 2) + d, sin(a) * (0.094 + 0.004 * r)]; }, { ...o, open: true, from: [0, 1.5, 0], ao: d ? 0.6 : 0.95 }); if (!q) k.blob([MID[0], 1.779, 0], [0.007, 0.004, 0.007], 1, 4, 6, o);
    }
    shell(k, Q(12, 7, 5), Q(24, 12, 8), line([[0, 0.05], [1, 0.03], [1.5, 0.004], [3.15, -0.03]]), (a, v, p) => 0.027 + 0.004 * step(0.58, 0.8, v) + 0.014 * step(0.45, 0, v) + (q ? 0 : 0.0016 * sin(a * 36)), { bit: 'beanie', ink: INK.hat, fold: 0.4 });
    // The helmet: a hard shell with long vents, a chin strap and a light at the back.
    shell(k, Q(14, 7, 5), Q(36, 14, 8), line([[0, 0.05], [0.8, 0.046], [1.4, 0.03], [2.1, 0.01], [3.15, -0.022]]), (a, v, p) => 0.036 + 0.004 * v - (q > 1 ? 0 : 0.016 * step(0.45, 0.85, sin(p[2] * 105 + PI / 2)) * bell(p[0], 0.075) * step(0.05, 0.075, p[1])), { bit: 'helmet', ink: INK.hat }, 0.03);
    if (q < 2) { both((s) => { for (const x of [0.035, -0.05]) k.pipe([[MID[0] + x, 1.665, s * 0.092], [MID[0] + 0.008, 1.585, s * 0.08], [MID[0] + 0.03, 1.532, s * 0.04], [MID[0] + 0.034, 1.518, 0]], 0, 4, { bit: 'helmet', skin: onHead, ink: INK.black, flat: [0.007, 0.0015], up: (p) => [0, -0.3, p[2] + s * 0.01] }); }); k.blob([MID[0] - 0.137, 1.655, 0], [0.008, 0.012, 0.022], 0.6, 4, 8, { bit: 'helmet', skin: onHead, ink: INK.tail }); }
    k.pipe(Array.from({ length: Q(13, 8, 5) }, (_, i, c = Q(12, 7, 4)) => { const a = (i / c) * PI; return [MID[0] - 0.005, MID[1] + 0.005 + sin(a) * 0.142, cos(a) * 0.098]; }), 0, Q(8, 6, 4), { bit: 'phones', skin: onHead, ink: INK.dark, flat: [0.013, 0.005], up: (p) => [0, p[1] - MID[1], p[2]] }); both((s) => k.blob([MID[0] - 0.004, MID[1] - 0.004, s * 0.094], [0.036, 0.042, 0.02], 0.7, Q(6, 4, 3), Q(10, 6, 4), { bit: 'phones', skin: onHead, ink: INK.dark }));
    if (q < 2) for (const bit of ['glasses', 'shades']) both((s) => { const c = Q(14, 8), rim = Array.from({ length: c + 1 }, (_, i) => { const a = (i / c) * 2 * PI; return [MID[0] + 0.0905 - abs(cos(a) * 0.004), MID[1] + 0.0005 + pow(sin(a), 0.8) * (bit === 'shades' ? 0.0185 : 0.0165), s * 0.033 + pow(cos(a), bit === 'shades' ? 0.6 : 0.8) * (bit === 'shades' ? 0.0265 : 0.0205)]; }), o = { bit, skin: onHead, ink: INK.black }; if (!q) k.pipe(rim, 0.0018, 4, { ...o, caps: false }); if (bit === 'shades') k.sheet(2, c, (i, j) => rim[j].map((v, e) => (i ? v : [MID[0] + 0.092, MID[1], s * 0.032][e])), { ...o, ink: INK.screen, caps: false }); if (!q) { k.pipe([[MID[0] + 0.088, MID[1] + 0.006, s * 0.053], [MID[0] + 0.05, MID[1] + 0.008, s * 0.078], [MID[0] - 0.005, MID[1] + 0.006, s * 0.083]], 0.0018, 4, o); if (s > 0) k.pipe([[MID[0] + 0.09, MID[1] + 0.003, 0.012], [MID[0] + 0.102, MID[1] + 0.006, 0], [MID[0] + 0.09, MID[1] + 0.003, -0.012]], 0.0016, 4, o); } });

    // Bags.
    const bag = { ink: INK.bag, skin: onBack }, seams = (p) => 0.78 + 0.22 * step(0.98, 1.12, p[1]);
    k.blob([-0.212, 1.225, 0], [0.09, 0.225, 0.148], 0.55, Q(12, 7, 5), Q(18, 10, 6), { ...bag, bit: 'pack', ao: seams, fold: 0.45 }); k.blob([-0.297, 1.135, 0], [0.04, 0.112, 0.114], 0.5, Q(10, 6, 4), Q(14, 8, 5), { ...bag, bit: 'pack', ao: 0.93, fold: 0.4 });
    if (q < 2) {
      both((s) => { k.pipe([[-0.15, 1.42, s * 0.085], [-0.07, 1.476, s * 0.09], [0.0, 1.484, s * 0.094], [0.055, 1.462, s * 0.098], ...[[1.41, 0.102], [1.35, 0.106], [1.28, 0.112], [1.21, 0.122], [1.15, 0.137], [1.11, 0.155]].map(([y, z]) => [onBody(y, z)[0], y, s * z]), [0.0, 1.08, s * 0.176], [-0.07, 1.06, s * 0.168], [-0.15, 1.05, s * 0.12]], 0, Q(8, 5), { ...bag, bit: 'pack', flat: [0.025, 0.006], up: (p) => [p[0] * 1.6, max(0, p[1] - 1.36) * 1.6, p[2] * 0.7], ao: (p) => (p[1] < 1.16 ? 0.7 : 0.95), skin: onChest, bust: swell }); if (!q) k.blob([-0.19, 1.1, s * 0.15], [0.055, 0.075, 0.016], 0.6, 6, 8, { ...bag, bit: 'pack', ao: 0.8 }); });
      if (!q) { k.pipe([[-0.15, 1.44, -0.03], [-0.16, 1.475, -0.022], [-0.16, 1.475, 0.022], [-0.15, 1.44, 0.03]], 0.006, 5, { ...bag, bit: 'pack' }); k.blob([-0.334, 1.21, 0.03], [0.004, 0.018, 0.004], 0.7, 4, 5, { bit: 'pack', skin: onBack, ink: INK.metal }); }
    }
    k.tube([[1.0, 0.03, 0.03, 0.03, -0.2, 0.172], [0.99, 0.034, 0.034, 0.034, -0.2, 0.172], [1.0, 0.036, 0.036, 0.036, -0.2, 0.172], [1.17, 0.036, 0.036, 0.036, -0.2, 0.172], [1.195, 0.024, 0.024, 0.024, -0.2, 0.172], [1.225, 0.022, 0.022, 0.022, -0.2, 0.172]], Q(9, 6, 4), Q(10, 6, 5), { bit: 'flaskPack', skin: onBack, ink: INK.metal });
    { const o = { bit: 'tote', ink: INK.bag, skin: (p) => [1, 0, step(1.2, 0.8, p[1]) * 0.6, 0, p[2], 2] }; k.blob([0.0, 0.94, -0.262], [0.18, 0.18, 0.04], 0.45, Q(10, 6, 4), Q(16, 9, 6), { ...o, fold: 1, ao: seams }); if (q < 2) for (const x of [0.075, -0.075]) k.pipe([[x, 1.08, -0.27], [x * 0.8, 1.25, -0.268], [x * 0.35, 1.43, -0.222], [0, 1.474, -0.17], [-0.01 + x * 0.1, 1.44, -0.13]], 0, 5, { ...o, flat: [0.013, 0.004], up: (p) => [0, 0.3, -1] }); }
    { const o = { bit: 'sling', ink: INK.bag, skin: trunk }, c = Q(33, 17, 8); k.pipe(Array.from({ length: c }, (_, i) => { const a = (i / (c - 1)) * 2 * PI, z = -0.04 + 0.137 * cos(a), y = 1.235 + 0.243 * cos(a), v = onBody(y, z); return [abs(sin(a)) < 0.02 ? 0 : v[sin(a) > 0 ? 0 : 1], y, z]; }), 0, 5, { ...o, flat: [0.015, 0.004], up: (p) => [p[0], (p[1] - 1.25) * 0.4, p[2]], caps: false, bust: swell }); k.blob([0.045, 1.0, -0.21], [0.1, 0.075, 0.035], 0.5, Q(8, 5, 4), Q(12, 8, 5), { ...o, ao: seams, fold: 0.4 }); }

    // Things in the hand: a phone in the right, a cup or a bottle in the left.
    const PR = J.wide - 0.04; k.blob([0.004, 0.755, PR], [0.037, 0.077, 0.0045], 0.25, Q(6, 4, 3), Q(12, 8, 4), { bit: 'phone', skin: hand(1), ink: INK.black }); if (q < 2) k.solid(new G.PlaneGeometry(0.066, 0.142), new G.Matrix4().makeRotationY(PI).setPosition(0.004, 0.755, PR - 0.0048), { bit: 'phone', skin: hand(1), ink: INK.screen });
    const held = (bit, list, m) => list.forEach(([x0, x1, r0, r1, ink]) => k.pipe([[x0, 0.785, -PR + 0.012], [x1, 0.785, -PR + 0.012]], [r0, r1], m, { bit, skin: hand(-1), ink })), cr = Q(14, 8, 5);
    held('cup', q > 1 ? [[-0.06, 0.07, 0.03, 0.04, INK.white]] : [[-0.06, 0.066, 0.029, 0.04, INK.white], [-0.025, 0.035, 0.0335, 0.0385, INK.tan], [0.066, 0.074, 0.043, 0.043, INK.black], [0.074, 0.084, 0.038, 0.035, INK.black]], cr); held('flask', [[-0.09, 0.085, 0.035, 0.035, INK.hat], [0.085, 0.1, 0.034, 0.022, INK.hat], [0.1, 0.128, 0.022, 0.021, INK.black]], cr);
    // From here on it is only for rain and snow, and left out of the drawing on a dry day.
    k.mark();
    // A hood pulled up, round the face and down into the collar.
    shell(k, hm, hn, line([[0, 0.082], [0.5, 0.072], [0.85, 0.035], [1, -0.03], [1.1, -0.095], [3.15, -0.11]]), (a, v, p) => 0.03 + 0.012 * step(0.7, 1, v) + 0.004 * grain(p, 24, 4) + 0.016 * step(0.03, 0.1, -p[0]), { bit: 'hoodUp', ink: INK.top, fold: 0.7, ao: (p) => 0.8 + 0.2 * step(1.55, 1.7, p[1]) }); k.tube([[1.57, 0.07, 0.125, 0.085, 0.012], [1.52, 0.082, 0.118, 0.09, 0.006], [1.47, 0.08, 0.105, 0.096, -0.004], [1.435, 0.085, 0.1, 0.125, -0.01], [1.44, 0.06, 0.07, 0.09, -0.01]], Q(8, 5, 3), n, { bit: 'hoodUp', ink: INK.top, caps: false, fold: 0.9, skin: (p) => [1, 2, step(1.44, 1.56, p[1]), 0, 0, 0] });
    // An umbrella in the left hand: eight panels on ribs, pulled in a little between them.
    { const o = { bit: 'umbrella', skin: hand(-1) }, y = 0.785, z = -PR + 0.012, m = Q(7, 4, 2), c = Q(32, 16, 8); for (const d of [0, 1]) k.sheet(m, c, (i, j) => { const t = i / (m - 1), a = (j / c) * 2 * PI, w = q > 1 ? 0 : abs(sin(a * 4)), e = 0.54 * sin(t * 1.25) / sin(1.25) * (1 - 0.055 * w * t); return [0.8 - 0.2 * (1 - cos(t * 1.25)) / (1 - cos(1.25)) + 0.018 * w * t * t - d * 0.004, y + cos(a) * e, z + sin(a) * e]; }, { ...o, ink: INK.bag, ao: d ? 0.45 : (p) => 0.86 + 0.14 * step(0.6, 0.75, p[0]), caps: false, from: [d ? 9 : -9, y, z] }); k.pipe([[-0.1, y, z], [0.05, y, z]], 0.014, Q(8, 5, 3), { ...o, ink: INK.black }); k.pipe([[0.05, y, z], [0.84, y, z]], 0.005, Q(6, 4, 3), { ...o, ink: INK.metal }); }
    // And from here on it is only for snow: the skirts of a long coat, a collar that stands up, a scarf with one end hanging, a bobble on a hat.
    k.mark();
    k.tube([[0.98, 0.112, 0.122, 0.16], [0.93, 0.136, 0.147, 0.186], [0.84, 0.15, 0.162, 0.202], [0.74, 0.158, 0.17, 0.21], [0.63, 0.166, 0.178, 0.218], [0.635, 0.145, 0.155, 0.195]], Q(9, 6, 4), Q(22, 12, 7), { bit: 'coat', skin: cloth, ink: INK.top, caps: false, fold: 0.7, ao: (p) => 0.8 + 0.2 * step(0.6, 0.9, p[1]) });
    k.tube([[1.43, 0.088, 0.1, 0.12, -0.01], [1.47, 0.082, 0.09, 0.094, -0.008], [1.515, 0.082, 0.088, 0.086, -0.004], [1.52, 0.072, 0.078, 0.077, -0.004], [1.47, 0.062, 0.068, 0.068, -0.006]], Q(8, 5), Q(16, 9), { bit: 'collar', skin: onChest, ink: INK.top, caps: false, fold: 0.5 });
    k.tube([[1.415, 0.1, 0.1, 0.12, 0], [1.425, 0.124, 0.12, 0.138, 0], [1.462, 0.128, 0.118, 0.128, 0], [1.5, 0.108, 0.104, 0.106, 0], [1.518, 0.088, 0.09, 0.088, 0], [1.5, 0.064, 0.07, 0.066, 0]], Q(10, 6, 4), Q(20, 11, 7), { bit: 'scarf', skin: onChest, ink: INK.hand, caps: false, fold: 1, ao: (p) => 0.7 + 0.3 * step(1.41, 1.46, p[1]), bump: (p, a) => { const w = q > 1 ? 0 : 0.012 * sin(a * 2 + 0.6) + 0.004 * sin(a * 7); return [p[0], p[1] + w, p[2]]; } });
    k.pipe([[1.44, 0.03], [1.38, 0.042], [1.28, 0.05], [1.17, 0.052], [1.1, 0.05]].map(([y, z]) => [onBody(y, z, y > 1.4 ? 0.03 : 0.028)[0], y, z]), 0, Q(8, 6, 4), { bit: 'scarf', skin: trunk, ink: INK.hand, flat: [0.042, 0.011], up: () => [1, 0.1, 0], fold: 0.8, bust: swell });
    k.blob([MID[0] - 0.012, 1.795, 0], [0.032, 0.03, 0.032], 1, Q(8, 5), Q(10, 7), { bit: 'bobble', skin: onHead, ink: INK.hat, fold: 1, ao: 1 });
    return k.done(rows);
  };

  // Rides, facing x with the wheels on the ground. Bones: 0 frame, 1 front wheel, 2 rear wheel, 3 steering, 4 cranks, 5 and 6 pedals.
  const HUB = SC.HUBS = { scooter: { front: [0.5, 0.115], rear: [-0.45, 0.115], fork: [0.476, 0.32] }, bike: { front: [0.54, 0.335], rear: [-0.5, 0.335], fork: [0.36, 0.72], crank: [-0.06, 0.29] }, unicycle: { front: [0, 0.335], rear: [0, 0.335], fork: [0, 0.7], crank: [0, 0.335] } };
  SC.makeRides = function (q, rows) {
    const G = T(), k = Kit(SC.RIDE), Q = (a, b, c) => [a, b, c][q], both = (f) => [1, -1].forEach(f), on = (b) => () => [b, 0, 0, 0, 0, 0], M = SC.at, box = (w, h, d) => new G.BoxGeometry(w, h, d), n = Q(10, 6, 4), PAINT = INK.top;
    const arc = (x, y, r, a, b, m, z = 0) => Array.from({ length: m }, (_, i) => { const t = a + ((b - a) * i) / (m - 1); return [x + cos(t) * r, y + sin(t) * r, z]; }), ring = (x, y, r, w, m, c, o, z = 0) => k.pipe(arc(x, y, r, 0, 2 * PI, m + 1, z), w, c, { caps: false, ...o }), bar = (x, y, z0, z1, r, o, m = n) => k.pipe([[x, y, z0], [x, y, z1]], r, m, o);
    { // Electric scooter
      const bit = 'scooter', H = HUB.scooter, F = { bit, skin: on(0) }, S = { bit, skin: on(3) };
      for (const [b, [x, y]] of [[1, H.front], [2, H.rear]]) {
        const o = { bit, skin: on(b) }; ring(x, y, 0.09, 0.0255, Q(24, 12, 7), Q(8, 5, 3), { ...o, ink: INK.rubber }); k.solid(new G.CylinderGeometry(0.068, 0.068, 0.034, Q(18, 10, 6)).rotateX(PI / 2), M(x, y, 0), { ...o, ink: INK.dark }); if (q < 2) { k.solid(new G.CylinderGeometry(0.03, 0.03, 0.062, 10).rotateX(PI / 2), M(x, y, 0), { ...o, ink: INK.metal }); for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI; k.solid(box(0.036, 0.013, 0.04), M(x + cos(a) * 0.047, y + sin(a) * 0.047, 0, 0, 0, a), { ...o, ink: PAINT }); } }
      }
      // The deck: battery box, rubber mat, painted edge.
      k.pipe([[-0.4, 0.168, 0], [-0.36, 0.158, 0], [0.2, 0.155, 0], [0.275, 0.175, 0], [0.345, 0.225, 0], [0.42, 0.29, 0], [0.455, 0.318, 0]], 0, Q(12, 8, 5), { ...F, ink: INK.dark, flat: [0.082, 0.029], up: () => [0.25, 1, 0] });
      k.solid(box(0.6, 0.008, 0.142), M(-0.085, 0.188, 0), { ...F, ink: INK.rubber }); if (q < 2) { for (let i = 0; i < Q(9, 0); i++) k.solid(box(0.55, 0.003, 0.004), M(-0.085, 0.193, (i - 4) * 0.0145), { ...F, ink: INK.dark }); both((s) => { k.solid(box(0.56, 0.013, 0.006), M(-0.08, 0.164, s * 0.0815), { ...F, ink: PAINT }); k.solid(box(0.05, 0.012, 0.004), M(0.17, 0.148, s * 0.083), { ...F, ink: INK.lamp }); }); }
      both((s) => { k.solid(box(0.16, 0.024, 0.008), M(-0.42, 0.13, s * 0.038, 0, 0, -0.12), { ...F, ink: INK.dark }); k.pipe([[0.5, 0.115, s * 0.04], [0.494, 0.2, s * 0.042], [0.476, 0.3, s * 0.024]], 0.0115, Q(8, 5, 3), { ...S, ink: PAINT }); });
      k.pipe(arc(-0.45, 0.115, 0.13, 0.62, 2.75, Q(12, 7, 4)), 0, Q(8, 5, 4), { ...F, ink: INK.black, flat: [0.034, 0.004], up: (p) => [p[0] + 0.45, p[1] - 0.115, 0] }); k.pipe(arc(0.5, 0.115, 0.128, 0.35, 2.3, Q(11, 6, 4)), 0, Q(8, 5, 4), { ...S, ink: INK.black, flat: [0.032, 0.004], up: (p) => [p[0] - 0.5, p[1] - 0.115, 0] });
      k.solid(box(0.016, 0.03, 0.05), M(-0.575, 0.178, 0, 0, 0, 0.45), { ...F, ink: INK.tail });
      // Steering tube, folding joint, stem and bars.
      k.pipe([[0.482, 0.28, 0], [0.466, 0.37, 0]], 0.031, n, { ...F, ink: INK.dark }); k.pipe([[0.47, 0.35, 0], [0.378, 1.105, 0]], 0.022, n, { ...S, ink: PAINT });
      if (q < 2) { k.blob([0.463, 0.405, 0], [0.034, 0.045, 0.031], 0.6, 6, 8, { ...S, ink: INK.black }); k.pipe([[0.44, 0.43, 0.02], [0.425, 0.4, 0.024], [0.424, 0.355, 0.024]], 0.006, 5, { ...S, ink: INK.metal }); }
      k.pipe([[0.352, 1.142, -0.245], [0.374, 1.132, -0.08], [0.376, 1.13, 0], [0.374, 1.132, 0.08], [0.352, 1.142, 0.245]], 0.0145, n, { ...S, ink: INK.dark }); both((s) => { k.pipe([[0.369, 1.134, s * 0.125], [0.351, 1.142, s * 0.25]], 0.0195, n, { ...S, ink: INK.rubber }); if (q < 2) k.solid(new G.CylinderGeometry(0.022, 0.022, 0.006, 10).rotateX(PI / 2), M(0.351, 1.142, s * 0.252), { ...S, ink: INK.dark }); });
      k.blob([0.376, 1.142, 0], [0.036, 0.016, 0.04], 0.5, Q(6, 4, 3), Q(10, 6, 4), { ...S, ink: INK.black }); k.blob([0.424, 1.03, 0], [0.022, 0.024, 0.024], 0.7, Q(6, 4, 3), Q(10, 6, 4), { ...S, ink: INK.black }); k.blob([0.44, 1.03, 0], [0.01, 0.018, 0.018], 0.9, Q(6, 4, 3), Q(10, 6, 4), { ...S, ink: INK.lamp });
      if (!q) {
        k.solid(new G.PlaneGeometry(0.05, 0.046).rotateX(-PI / 2).rotateZ(0.12), M(0.372, 1.1595, 0), { ...S, ink: INK.screen });
        k.pipe([[0.385, 1.128, -0.1], [0.415, 1.115, -0.125], [0.42, 1.112, -0.215]], 0.0045, 5, { ...S, ink: INK.metal }); k.pipe([[0.352, 1.126, 0.118], [0.33, 1.112, 0.122], [0.328, 1.104, 0.145]], 0.006, 5, { ...S, ink: INK.dark }); k.blob([0.366, 1.162, -0.105], [0.016, 0.012, 0.016], 1, 6, 9, { ...S, ink: INK.metal });
        for (const [z, d] of [[-0.09, 0.012], [0.085, -0.01]]) k.pipe([[0.392, 1.13, z], [0.45, 1.1, z * 0.75], [0.47, 0.98, z * 0.35], [0.448, 0.8, d], [0.472, 0.58, d * 1.6], [0.497, 0.4, d * 2]], 0.0036, 5, { ...S, ink: INK.black });
        k.pipe([[-0.12, 0.13, 0.055], [-0.2, 0.075, 0.075], [-0.225, 0.068, 0.082]], 0.007, 5, { ...F, ink: INK.metal }); both((s) => k.solid(box(0.006, 0.02, 0.022), M(0.44, 0.52, s * 0.022), { ...S, ink: INK.tan }));
      }
    }
    // Spoked wheels, for the bike and the unicycle.
    const wheel = (bit, b, [x, y]) => {
      const o = { bit, skin: on(b) }; ring(x, y, 0.315, 0.019, Q(36, 18, 10), Q(8, 5, 3), { ...o, ink: INK.rubber }); if (q < 2) ring(x, y, 0.292, 0.0085, Q(36, 18), Q(5, 4), { ...o, ink: INK.metal }); bar(x, y, -0.045, 0.045, 0.016, { ...o, ink: INK.metal }, Q(8, 5, 3));
      const c = Q(24, 12, 6); for (let i = 0; i < c; i++) { const a = (i / c) * 2 * PI, t = a + (i % 2 ? 0.42 : -0.42) * (q > 1 ? 0 : 1), z = (i % 4 < 2 ? 1 : -1) * 0.03; k.pipe([[x + cos(t) * 0.018, y + sin(t) * 0.018, z], [x + cos(a) * 0.292, y + sin(a) * 0.292, 0]], Q(0.0013, 0.0018, 0.003), 3, { ...o, ink: INK.metal, caps: false }); }
      if (q < 2) for (const e of [1, -1]) k.solid(box(0.05, 0.022, 0.008), M(x + e * 0.2, y, 0), { ...o, ink: INK.lamp });
    };
    const cranks = (bit, [x, y], long) => both((s) => { const o = { bit, skin: on(4) }; k.pipe([[x, y, s * 0.06], [x + s * long * 0.5, y, s * 0.068], [x + s * long, y, s * 0.074]], 0, Q(6, 5, 4), { ...o, ink: INK.dark, flat: [0.0065, 0.012], up: () => [0, 1, 0] }); k.blob([x + s * long, y, s * 0.13], [0.046, 0.0125, 0.045], 0.4, Q(6, 4, 3), Q(10, 6, 4), { bit, skin: on(s > 0 ? 5 : 6), ink: INK.black }); if (q < 2) both((e) => k.solid(box(0.005, 0.014, 0.05), M(x + s * long + e * 0.047, y, s * 0.13), { bit, skin: on(s > 0 ? 5 : 6), ink: INK.tan })); });
    { // Bicycle
      const bit = 'bike', H = HUB.bike, F = { bit, skin: on(0) }, S = { bit, skin: on(3) }, C = H.crank, R = H.rear, tube = (pts, r, o = F, ink = PAINT) => k.pipe(pts, r, n, { ...o, ink }), sx = -0.205, sy = 0.8;
      wheel(bit, 1, H.front); wheel(bit, 2, R); cranks(bit, C, 0.165);
      tube([[C[0], C[1], 0], [sx + 0.012, sy - 0.03, 0]], 0.0165); tube([[C[0], C[1], 0], [0.375, 0.7, 0]], [0.021, 0.019]); tube([[sx + 0.025, 0.74, 0], [0.345, 0.83, 0]], 0.0165); tube([[0.382, 0.68, 0], [0.338, 0.87, 0]], 0.0205); both((s) => { tube([[C[0] - 0.02, C[1], s * 0.03], [-0.2, 0.3, s * 0.045], [R[0], R[1], s * 0.052]], 0.0095); tube([[sx + 0.02, 0.76, s * 0.012], [-0.3, 0.64, s * 0.04], [R[0], R[1], s * 0.052]], 0.008); });
      both((s) => tube([[0.383, 0.69, s * 0.012], [0.4, 0.655, s * 0.048], [0.462, 0.48, s * 0.05], [H.front[0], H.front[1], s * 0.05]], [0.013, 0.013, 0.011, 0.008], S)); tube([[0.39, 0.665, -0.05], [0.39, 0.665, 0.05]], 0.014, S);
      bar(C[0], C[1], -0.05, 0.05, 0.022, { ...F, ink: INK.metal }); tube([[sx + 0.01, sy - 0.02, 0], [sx - 0.028, 0.905, 0]], 0.013, F, INK.metal);
      // The saddle: wide at the back, long nose.
      k.sheet(Q(9, 6, 4), Q(10, 7, 5), (i, j) => { const t = i / Q(8, 5, 3), a = (j / Q(10, 7, 5)) * 2 * PI, w = 0.075 * (1 - step(0.25, 0.75, t)) + 0.019, e = sin(t * PI) ** 0.35; return [sx - 0.15 + t * 0.27, 0.925 + 0.016 * (1 - t) ** 3 + (sin(a) > 0 ? 0.017 : 0.028) * sin(a) * e, pow(cos(a), 0.8) * w * (0.35 + 0.65 * e)]; }, { ...F, ink: INK.black });
      tube([[0.337, 0.87, 0], [0.33, 0.93, 0], [0.372, 0.985, 0]], 0.0145, S, INK.dark); tube([[0.33, 1.0, -0.29], [0.352, 0.995, -0.16], [0.375, 0.985, -0.05], [0.375, 0.985, 0.05], [0.352, 0.995, 0.16], [0.33, 1.0, 0.29]], 0.0125, S, INK.dark); both((s) => k.pipe([[0.347, 0.996, s * 0.17], [0.329, 1.0, s * 0.295]], 0.017, n, { ...S, ink: INK.rubber }));
      for (const [x, y, a, b, o] of [[...R, 0.35, 3.3, F], [...H.front, 0.5, 2.7, S]]) k.pipe(arc(x, y, 0.352, a, b, Q(18, 10, 6)), 0, Q(6, 4, 4), { ...o, ink: INK.black, flat: [0.024, 0.0025], up: (p) => [p[0] - x, p[1] - y, 0] });
      if (q < 2) {
        const chain = Q(30, 14), cz = 0.052, ringR = 0.088; k.solid(new G.CylinderGeometry(ringR, ringR, 0.004, Q(30, 16)).rotateX(PI / 2), M(C[0], C[1], cz), { bit, skin: on(4), ink: INK.dark }); k.solid(new G.CylinderGeometry(0.04, 0.04, 0.02, 14).rotateX(PI / 2), M(R[0], R[1], cz), { bit, skin: on(2), ink: INK.metal }); if (!q) for (let i = 0; i < 30; i++) { const a = (i / 30) * 2 * PI; k.solid(box(0.007, 0.006, 0.004), M(C[0] + cos(a) * 0.09, C[1] + sin(a) * 0.09, cz, 0, 0, a), { bit, skin: on(4), ink: INK.metal }); }
        k.pipe([...arc(C[0], C[1], 0.092, -PI / 2, PI / 2, chain >> 1, cz), ...arc(R[0], R[1], 0.044, PI / 2, 1.5 * PI, chain >> 2, cz), [C[0], C[1] - 0.092, cz]], 0, 4, { ...F, ink: INK.dark, flat: [0.0035, 0.0045], up: (p) => [0, 1, 0.01], caps: false });
        k.blob([-0.585, 0.71, 0], [0.012, 0.022, 0.02], 0.7, 5, 7, { ...F, ink: INK.tail }); k.blob([0.405, 0.94, 0], [0.022, 0.02, 0.02], 0.7, 5, 8, { ...S, ink: INK.black }); k.blob([0.424, 0.94, 0], [0.008, 0.016, 0.016], 0.9, 5, 8, { ...S, ink: INK.lamp });
      }
      if (!q) {
        both((s) => { k.pipe([[0.372, 0.992, s * 0.13], [0.402, 0.978, s * 0.15], [0.4, 0.975, s * 0.235]], 0.0045, 5, { ...S, ink: INK.metal }); k.pipe([[0.378, 0.988, s * 0.125], [0.45, 0.99, s * 0.09], [0.47, 0.9, s * 0.03], [0.42, 0.78, s * 0.015], [0.405, 0.72, s * 0.012]], 0.0028, 4, { ...S, ink: INK.black }); });
        k.pipe([[0.33, 0.84, 0.02], [0.1, 0.795, 0.02], [-0.15, 0.755, 0.02], [-0.3, 0.63, 0.05]], 0.0025, 4, { ...F, ink: INK.black }); k.blob([-0.49, 0.262, 0.062], [0.012, 0.045, 0.008], 0.6, 5, 7, { ...F, ink: INK.dark }); k.tube([[0.4, 0.036], [0.41, 0.037], [0.56, 0.037], [0.58, 0.026], [0.61, 0.024]].map((r) => [r[0], r[1], r[1], r[1], 0.055 + (r[0] - 0.4) * 0.05]), 8, 12, { ...F, ink: INK.white }); k.pipe([[-0.14, 0.29, -0.05], [-0.24, 0.09, -0.12], [-0.25, 0.075, -0.13]], 0.006, 5, { ...F, ink: INK.metal });
        k.blob([0.338, 0.79, 0], [0.004, 0.02, 0.013], 0.8, 4, 6, { ...F, ink: INK.metal }); k.blob([0.36, 1.012, -0.12], [0.017, 0.013, 0.017], 1, 6, 9, { ...S, ink: INK.metal });
      }
    }
    { // Unicycle
      const bit = 'unicycle', F = { bit, skin: on(0) }, [x, y] = HUB.unicycle.front; wheel(bit, 1, [x, y]); cranks(bit, [x, y], 0.125); both((s) => k.pipe([[0, y, s * 0.054], [0, 0.62, s * 0.052], [0, 0.69, s * 0.044], [0, 0.71, 0]], 0.0125, n, { ...F, ink: PAINT }));
      k.pipe([[0, 0.7, 0], [0, 0.8, 0]], 0.0165, n, { ...F, ink: PAINT }); k.pipe([[0, 0.78, 0], [0, 0.97, 0]], 0.0125, n, { ...F, ink: INK.metal }); if (q < 2) k.solid(new G.CylinderGeometry(0.022, 0.022, 0.024, 10), M(0, 0.795, 0), { ...F, ink: INK.dark });
      k.sheet(Q(11, 7, 4), Q(10, 7, 5), (i, j) => { const t = i / Q(10, 6, 3), v = t * 2 - 1, a = (j / Q(10, 7, 5)) * 2 * PI, w = 0.052 + 0.016 * bell(v + 0.7, 0.35), e = max(0.05, 1 - v ** 6); return [v * 0.155, 0.985 + v * v * 0.045 + sin(a) * 0.026 * e, pow(cos(a), 0.8) * w * e]; }, { ...F, ink: INK.black });
    }
    { // Skateboard
      const bit = 'board', o = { bit, skin: on(0) }, m = Q(15, 9, 6), prof = (t) => { const x = (t * 2 - 1) * 0.405, a = max(0, abs(x) - 0.255); return [x, 0.112 + a * a * 2.6 + a * 0.16, 0.103 * (1 - max(0, (abs(x) - 0.3) / 0.107) ** 2.4 * 0.75)]; };
      for (const [d, ink] of [[0, INK.rubber], [-0.0045, INK.tan], [-0.011, PAINT]]) k.sheet(m, Q(7, 5, 3), (i, j) => { const c = Q(7, 5, 3) - 1, [x, y, w] = prof(i / (m - 1)), e = (j / c) * 2 - 1; return [x, y + d + e * e * 0.006, e * (w + (ink === INK.tan ? 0.0015 : 0))]; }, { ...o, ink, open: true, from: [0, d ? 9 : -9, 0] });
      for (const e of [1, -1]) { const x = e * 0.215; k.solid(box(0.075, 0.012, 0.055), M(x, 0.097, 0), { ...o, ink: INK.metal }); if (q < 2) k.blob([x - e * 0.006, 0.076, 0], [0.024, 0.02, 0.024], 0.8, 5, 8, { ...o, ink: INK.metal }); bar(x, 0.06, -0.095, 0.095, 0.009, { ...o, ink: INK.metal }); both((s) => { k.solid(new G.CylinderGeometry(0.0285, 0.0285, 0.036, Q(16, 9, 6)).rotateX(PI / 2), M(x, 0.0285 + 0.024, s * 0.088), { ...o, ink: INK.cream }); if (!q) k.solid(new G.CylinderGeometry(0.011, 0.011, 0.038, 10).rotateX(PI / 2), M(x, 0.0525, s * 0.088), { ...o, ink: INK.dark }); }); if (!q) for (const a of [-0.02, 0.02]) for (const b of [-0.02, 0.02]) k.solid(box(0.006, 0.002, 0.006), M(x + a, 0.1135, b), { ...o, ink: INK.metal }); }
    }
    // Inline skates: a hard boot, a frame and four wheels under it. Bones 0 and 1 are the feet, 2 and 3 the shins.
    both((s) => {
      const bit = 'skates', i = side(s), z = s * J.legs, sh = on(i), cuff = (p) => [i, 2 + i, step(0.08, 0.13, p[1]), 0, 0, 0], o = { bit, skin: cuff, ink: INK.dark }; shoeShapes(k, q, s, sh).upper({ bit, ink: INK.dark }, 1.08);
      k.tube([[0.235, 0.044, 0.046, 0.042], [0.23, 0.054, 0.056, 0.05], [0.15, 0.05, 0.05, 0.047], [0.07, 0.05, 0.054, 0.044]].map((r) => [...r, 0, z]), Q(7, 4, 2), Q(12, 8, 5), { ...o, caps: false });
      if (q < 2) for (const y of [0.2, 0.13]) k.pipe(Array.from({ length: 9 }, (_, c) => { const a = -2 + (c / 8) * 4; return [cos(a) * 0.056, y, z + sin(a) * 0.052]; }), 0, 4, { ...o, ink: INK.metal, flat: [0.011, 0.004], up: (p) => [p[0], 0, p[2] - z] });
      k.blob([0.055, -0.004, z], [0.12, 0.024, 0.014], 0.4, Q(6, 4, 3), Q(8, 6, 4), { bit, skin: sh, ink: INK.metal }); for (const x of q > 1 ? [-0.04, 0.15] : [-0.055, 0.018, 0.092, 0.165]) k.blob([x, -0.04, z], [0.036, 0.036, 0.012], 0.75, Q(8, 6, 4), Q(12, 7, 4), { bit, skin: sh, ink: INK.cream });
    });
    // What people drop in the story: a violin case, a white cane, a cardboard box.
    { const o = { bit: 'violin', skin: on(0), ink: INK.black }; k.sheet(Q(16, 10, 6), Q(12, 8, 6), (i, j) => { const t = i / Q(15, 9, 5), a = (j / Q(12, 8, 6)) * 2 * PI, w = (0.055 + 0.07 * step(0.75, 0.2, t)) * (1 - 0.18 * bell(t - 0.36, 0.08)) * sin(min(1, t * 8 + 0.1) * PI / 2) * sin(min(1, (1 - t) * 8 + 0.1) * PI / 2); return [(t - 0.5) * 0.78, 0.07 + pow(sin(a), 0.5) * 0.062, pow(cos(a), 0.7) * w]; }, o); k.pipe([[-0.06, 0.1, 0.11], [-0.05, 0.1, 0.15], [0.05, 0.1, 0.15], [0.06, 0.1, 0.1]], 0.009, 6, o); }
    k.pipe([[-0.62, 0.016, 0], [0.42, 0.016, 0]], 0.0075, n, { bit: 'cane', skin: on(0), ink: INK.white }); k.pipe([[0.42, 0.016, 0], [0.56, 0.016, 0]], 0.0078, n, { bit: 'cane', skin: on(0), ink: INK.tail }); k.pipe([[-0.62, 0.016, 0], [-0.85, 0.018, 0]], 0.014, n, { bit: 'cane', skin: on(0), ink: INK.black });
    k.solid(box(0.44, 0.32, 0.36), M(0, 0.16, 0), { bit: 'box', skin: on(0), ink: INK.tan }); k.solid(box(0.442, 0.004, 0.05), M(0, 0.32, 0), { bit: 'box', skin: on(0), ink: INK.cream }); both((s) => k.solid(box(0.44, 0.005, 0.15), M(0, 0.35, s * 0.24, s * 0.5, 0, 0), { bit: 'box', skin: on(0), ink: INK.tan }));
    // A walking stick, from the handle down, and last of all a wheelchair to be sat in: seat, back, rims to push, small front wheels and foot plates.
    { const o = { bit: 'stick', skin: on(0) }; k.pipe([[0, 0, 0], [0.86, 0, 0]], 0.0105, n, { ...o, ink: INK.tan }); k.pipe([[0.86, 0, 0], [0.885, 0, 0]], 0.014, n, { ...o, ink: INK.black }); k.pipe([[0.012, -0.055, 0], [0, 0, 0], [0, 0.05, 0], [0.02, 0.085, 0]], 0.0135, n, { ...o, ink: INK.tan }); }
    k.mark(); { const o = { bit: 'chair', skin: on(0) }, tube = (pts, r = 0.011) => k.pipe(pts, r, Q(8, 5, 3), { ...o, ink: PAINT }); k.solid(box(0.42, 0.045, 0.4), M(0.0, 0.485, 0), { ...o, ink: INK.black }); k.solid(box(0.03, 0.4, 0.4), M(-0.235, 0.72, 0, 0, 0, 0.1), { ...o, ink: INK.black }); k.solid(box(0.16, 0.014, 0.32), M(0.42, 0.1, 0, 0, 0, 0.12), { ...o, ink: INK.dark });
      both((s) => { const z = s * 0.215, w = s * 0.275; tube([[-0.33, 0.93, z], [-0.25, 0.92, z], [-0.21, 0.5, z], [0.2, 0.47, z], [0.31, 0.4, z * 0.85], [0.37, 0.11, z * 0.75]]); tube([[-0.2, 0.32, z], [0.24, 0.22, z], [0.27, 0.43, z]]); ring(-0.1, 0.3, 0.282, 0.0165, Q(32, 16, 9), Q(7, 4, 3), { ...o, ink: INK.rubber }, w); if (q < 2) ring(-0.1, 0.3, 0.235, 0.008, Q(28, 14, 9), 4, { ...o, ink: INK.metal }, w + s * 0.03); bar(-0.1, 0.3, w - 0.03, w + 0.03, 0.025, { ...o, ink: INK.metal }); const c = Q(16, 10, 5); for (let i = 0; i < c; i++) { const a = (i / c) * 2 * PI; k.pipe([[-0.1 + cos(a) * 0.02, 0.3 + sin(a) * 0.02, w + (i % 2 ? 0.02 : -0.02)], [-0.1 + cos(a) * 0.27, 0.3 + sin(a) * 0.27, w]], Q(0.0016, 0.002, 0.003), 3, { ...o, ink: INK.metal, caps: false }); } ring(0.27, 0.068, 0.05, 0.016, Q(14, 8, 6), 5, { ...o, ink: INK.dark }, z); tube([[0.27, 0.07, z], [0.265, 0.24, z]], 0.012); k.pipe([[-0.33, 0.93, z], [-0.42, 0.932, z]], 0.017, Q(8, 5, 3), { ...o, ink: INK.rubber }); k.solid(box(0.3, 0.17, 0.012), M(-0.04, 0.585, s * 0.225), { ...o, ink: INK.dark }); }); }
    return k.done(rows);
  };

  // Faces, drawn as masks so each person can have their own colours. Left half: red is lines and pupils, green is brows and beard, blue is lips.
  // Right half: red is the white of the eye, green the iris, blue is soft shade. Eyes and mouths are picked apart from each other, eight of each.
  function faces() {
    return SC.canvasTexture(2048, 512, (c) => {
      const px = (z) => 128 + (z / 0.17) * 256, py = (y) => ((0.065 - y) / 0.17) * 256; c.fillStyle = '#000'; c.fillRect(0, 0, 2048, 512); c.lineCap = c.lineJoin = 'round'; c.globalCompositeOperation = 'lighter';
      const go = (i, half) => c.setTransform(1, 0, 0, 1, (i % 4) * 256 + half * 1024, (i >> 2) * 256), path = (p, close) => { c.beginPath(); c.moveTo(px(p[0]), py(p[1])); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(px(p[i]), py(p[i + 1]), px(p[i + 2]), py(p[i + 3])); if (close) c.closePath(); };
      const soft = (z, y, w, h, col, a) => { const X = px(z), Y = py(y); c.save(); c.translate(X, Y); c.scale(1, h / w); const g = c.createRadialGradient(0, 0, 0, 0, 0, (w / 0.17) * 256); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-60, -60, 120, 120); c.restore(); };
      // brow: thickness, arch, height. eye: width, height, tilt.
      // Lashes and thin brows on 0, 2 and 5, for women; heavier brows on the rest, for men.
      const EYES = [[3.4, 0.0052, 0.021, 0.0145, 0.0058, 0.0008], [6.5, 0.002, 0.018, 0.014, 0.0052, 0], [3.2, 0.006, 0.0225, 0.015, 0.0066, 0.0012], [5.5, 0.003, 0.02, 0.0138, 0.0044, 0.0014], [7.5, 0.0035, 0.018, 0.0145, 0.0054, -0.0006], [3.2, 0.0048, 0.0215, 0.0145, 0.0064, 0.0008], [5, 0.0015, 0.019, 0.015, 0.0049, -0.001]];
      for (let i = 0; i < 8; i++) for (const s of [1, -1]) {
        const [bw, arch, by, w0, h0, tilt] = EYES[i] || EYES[0], w = w0 * 1.1, h = h0 * 1.18, x = 0.0315, z = (v) => s * (x + v), up = [z(-w), -tilt, z(-w * 0.2), h * 1.95, z(w), tilt], low = [z(w * 0.25), -h * 1.5, z(-w), -tilt], shut = i === 7;
        go(i, 1); soft(z(-0.006), 0.011, 0.02, 0.009, '0,0,255', 0.55); soft(z(0), -0.012, 0.018, 0.006, '0,0,255', 0.3); if (!shut) { c.save(); path([...up, ...low], true); c.fillStyle = 'rgb(225,0,0)'; c.fill(); c.clip(); c.beginPath(); c.arc(px(z(0.0002)), py(0.0012), 8.8, 0, 7); c.fillStyle = 'rgb(0,255,0)'; c.fill(); c.restore(); c.strokeStyle = 'rgba(0,0,255,.75)'; c.lineWidth = 1.6; path(up.map((v, e) => (e % 2 ? v + 0.0034 : v))); c.stroke(); }
        go(i, 0); if (!shut) { c.save(); path([...up, ...low], true); c.clip(); c.fillStyle = 'rgb(255,0,0)'; c.beginPath(); c.arc(px(z(0.0002)), py(0.0012), 4, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,0,0,.55)'; c.lineWidth = 1.5; c.beginPath(); c.arc(px(z(0.0002)), py(0.0012), 8.4, 0, 7); c.stroke(); c.restore(); }
        c.strokeStyle = 'rgb(255,0,0)'; const lash = i === 0 || i % 3 === 2; c.lineWidth = lash ? 4.2 : 2.6; path(shut ? [z(-w), -0.001, z(0), -h * 1.3, z(w), 0] : up); c.stroke(); if (!shut) { c.strokeStyle = 'rgba(255,0,0,.4)'; c.lineWidth = 1.2; path([z(w), tilt, ...low]); c.stroke(); if (lash) { c.strokeStyle = 'rgb(255,0,0)'; c.lineWidth = 2.4; path([z(w * 0.8), tilt + 0.001, z(w), tilt + 0.002, z(w * 1.25), tilt + 0.0045]); c.stroke(); } }
        for (let e = 0; e < 3; e++) { c.strokeStyle = `rgba(0,255,0,${0.35 + 0.1 * e})`; c.lineWidth = bw * (1.5 - 0.35 * e); path([z(-0.0165 + e * 0.001), by - 0.002, z(0.002), by + arch * 1.5, z(0.0185 - e * 0.002), by - 0.0025]); c.stroke(); }
      }
      // mouth: half width, upper lip, lower lip, corner lift, beard kind.
      const LIPS = [[0.021, 0.0048, 0.0062, 0.002, 0], [0.0235, 0.004, 0.005, 0.0042, 0], [0.02, 0.0068, 0.0088, 0.0014, 0], [0.0235, 0.0056, 0.0074, 0.005, 0], [0.022, 0.0036, 0.005, 0.0006, 1], [0.0225, 0.0044, 0.006, 0.0022, 2], [0.021, 0.004, 0.0056, 0.001, 3], [0.0195, 0.0062, 0.008, 0.0028, 0]];
      LIPS.forEach(([w, u, l, lift, beard], i) => {
        const m = -0.056; go(i, 0);
        if (beard) { const a = [0, 0.3, 0.62, 0.62][beard], full = beard < 3, r = SC.rng(9 + i); c.fillStyle = `rgba(0,255,0,${a * 0.42})`; for (let e = 0; e < 26000; e++) { const z = (r() - 0.5) * 0.17, y = -0.02 - r() * 0.086, az = abs(z), edge = -0.026 - max(0, 0.072 - az) * 0.6, lip = bell(y + 0.0455, 0.0045) * step(0.032, 0.022, az), clear = 1 - bell(y - m + 0.001, 0.009) * step(0.03, 0.02, az), chin = step(-0.066, -0.078, y) * step(0.026, 0.014, az); if (r() < max(lip, full ? step(edge + 0.005, edge - 0.009, y) * clear : chin)) c.fillRect(px(z), py(y), 2, 3); } }
        c.fillStyle = 'rgba(0,0,255,.9)'; path([-w, m + lift, -w * 0.45, m + u * 1.5, -0.003, m + u, 0, m + u * 0.55, 0.003, m + u, w * 0.45, m + u * 1.5, w, m + lift, w * 0.5, m - l * 1.5, 0, m - l * 1.25, -w * 0.5, m - l * 1.5, -w, m + lift], true); c.fill();
        c.strokeStyle = 'rgba(255,0,0,.62)'; c.lineWidth = 2; path([-w * 1.04, m + lift, -w * 0.4, m - 0.001 - lift * 0.4, 0, m - lift * 0.3, w * 0.4, m - 0.001 - lift * 0.4, w * 1.04, m + lift]); c.stroke(); for (const s of [1, -1]) soft(s * 0.0075, -0.0365, 0.006, 0.0035, '255,0,0', 0.75);
        go(i, 1); soft(0, -0.0415, 0.02, 0.006, '0,0,255', 0.7); soft(0, m - 0.0145, 0.018, 0.006, '0,0,255', 0.45); for (const s of [1, -1]) { soft(s * 0.0155, -0.03, 0.007, 0.01, '0,0,255', 0.4); c.strokeStyle = `rgba(0,0,255,${lift > 0.003 ? 0.45 : 0.22})`; c.lineWidth = 3; path([s * 0.018, -0.032, s * 0.03, -0.042, s * 0.031, -0.054]); c.stroke(); }
      });
    }, false);
  }

  // The material all of them share. It bends the mesh to each person's bones and paints clothes, skin and hair.
  SC.figurePaint = function (WIDE, TALL) {
    const G = T(), data = new Float32Array(WIDE * TALL * 4), rows = new G.DataTexture(data, WIDE, TALL, G.RGBAFormat, G.FloatType); rows.magFilter = rows.minFilter = G.NearestFilter; rows.generateMipmaps = false;
    const letter = SC.canvasTexture(512, 256, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 512, 256); SC.blockN(c, 6, 134, 116, '#fff'); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 50px Overpass, Arial, sans-serif'; ['LINCOLN', 'GAME DAY', 'NEBRASKA', 'CLASS OF 28'].forEach((t, i) => c.fillText(t, 320, 50 + i * 64, 366)); }, false), ink = FIXED.map((h, i) => { const c = SC.tint(h), p = GLOSS[12 + i]; return new G.Vector4(c.r, c.g, c.b, p); }), soft = GLOSS.slice(0, 12), U = { rows: { value: rows }, faces: { value: faces() }, letter: { value: letter }, fixedInk: { value: ink }, soft: { value: soft } };
    const BEND = `attribute vec3 aBone,aPaint;attribute vec2 aOpt;attribute vec4 aGrow;attribute float who;uniform sampler2D rows;
      vec4 cell(float i){return texture2D(rows,vec2((i+.5)/${WIDE}.,(floor(who)+.5)/${TALL}.));}
      float build(float k,vec4 g){return k<.5?0.:k<1.5?g.x:k<2.5?g.y:k<3.5?g.z:k<4.5?g.w:(g.x+g.w)*.5;}
      bool shown(){if(aOpt.x<0.)return true;vec4 b=cell(57.);return mod(floor((aOpt.x<.5?b.x:aOpt.x<1.5?b.y:cell(59.).w)*aOpt.y),2.)>.5;}
      void bend(out vec3 p,inout vec3 n){vec3 r=position;vec4 g=cell(58.);float z=floor(aGrow.z);r.xz+=aGrow.xy*mix(build(z,g),build(z+1.,g),aGrow.z-z);r.x+=aGrow.w*cell(59.).z;
        float a=aBone.x*3.,b=aBone.y*3.;vec4 x=mix(cell(a),cell(b),aBone.z),y=mix(cell(a+1.),cell(b+1.),aBone.z),w=mix(cell(a+2.),cell(b+2.),aBone.z);vec4 q=vec4(r,1.);p=vec3(dot(x,q),dot(y,q),dot(w,q));n=normalize(vec3(dot(x.xyz,n),dot(y.xyz,n),dot(w.xyz,n)));}\n`;
    const make = (fine) => {
      const m = new G.MeshPhongMaterial({ side: G.DoubleSide, shininess: 28, specular: 0x565656 }); m.extensions = { derivatives: true };
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, U);
        s.vertexShader = BEND + `uniform vec4 fixedInk[10];uniform float soft[12];varying vec3 vRest,vHair,vInner,vTint;varying vec4 vInk,vLook;\n` + s.vertexShader
          .replace('#include <beginnormal_vertex>', `vec3 objectNormal=normal,bent=vec3(0.,-9999.,0.);if(abs(fract(who)-.25)>.1&&shown()){bend(bent,objectNormal);}
            vRest=position;float slot=aPaint.x;vec4 col=slot<11.5?vec4(cell(45.+slot).rgb,soft[int(slot+.5)]):fixedInk[int(slot-11.5)];vTint=col.rgb;vInk=vec4(slot,aPaint.y,aPaint.z,col.a);vHair=cell(51.).rgb;vInner=cell(47.).rgb;vLook=vec4(cell(57.).zw,cell(59.).xy);`)
          .replace('#include <begin_vertex>', 'vec3 transformed=bent;');
        s.fragmentShader = `${fine ? '#define FINE\n' : ''}uniform sampler2D faces,letter;varying vec3 vRest,vHair,vInner,vTint;varying vec4 vInk,vLook;
          float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
          float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(hh(i),hh(i+e.yxx),f.x),mix(hh(i+e.xyx),hh(i+e.yyx),f.x),f.y),mix(mix(hh(i+e.xxy),hh(i+e.yxy),f.x),mix(hh(i+e.xyy),hh(i+e.yyy),f.x),f.y),f.z);}
          float line(float v,float w){return 1.-smoothstep(w*.5,w,abs(v));}
          float folds(vec3 p){vec3 q=p*vec3(9.,21.,9.)+vec3(0.,p.z*16.-p.x*9.,vLook.y)+n3(p*13.)*.9;float r=1.-abs(2.*n3(q)-1.);return (r*r*.0085+n3(q*2.6)*.0016)*(.25+.75*smoothstep(.3,.65,n3(p*7.+vLook.y+4.)));}\n` + s.fragmentShader
          .replace('#include <map_fragment>', `vec3 p=vRest,c=vTint;float slot=floor(vInk.x+.5),glow=0.,drape=0.,lum=dot(c,vec3(.33));float sort=mod(vLook.x,16.),pants=floor(vLook.x/16.);
            #ifdef FINE
            if(vInk.z>.01&&(slot<5.5||slot>6.5)){drape=folds(p);c*=mix(1.,.82+drape*42.,min(1.,vInk.z)*.6);}
            #endif
            if(slot<.5||(slot>8.5&&slot<9.5)){c*=mix(1.,.6,smoothstep(.12,.65,lum))*(1.+.7*(1.-smoothstep(.02,.15,lum)));
              if(p.y>1.53){vec2 f=vec2(p.z/.17+.5,(p.y-1.632+.105)/.17);
                if(p.x>.035&&f.x>.01&&f.x<.99&&f.y>.01&&f.y<.99){float e=f.y>.488?floor(vLook.z+.5):floor(vLook.w+.5);vec2 at=vec2((mod(e,4.)+f.x)/8.,(1.-floor(e/4.)+f.y)*.5);vec3 a=texture2D(faces,at).rgb,b=texture2D(faces,at+vec2(.5,0.)).rgb;float on=smoothstep(.035,.05,p.x);
                  c*=1.-.42*b.b*on;c=mix(c,vec3(.36,.34,.32)*(.55+.45*smoothstep(.0,.35,lum)),b.r*on);c=mix(c,vec3(.05,.028,.016),b.g*on*.92);c=mix(c,vec3(c.r*.78+.07,c.g*.5+.018,c.b*.5+.02),a.b*on*.75);c=mix(c,vHair*.75,a.g*on);c=mix(c,vec3(.012,.008,.007),a.r*on);}
                #ifdef FINE
                float blush=exp(-pow((abs(p.z)-.042)/.02,2.)-pow((p.y-1.603)/.02,2.))*step(.02,p.x)+exp(-pow(p.z/.014,2.)-pow((p.y-1.605)/.016,2.))*step(.09,p.x)*.4;c*=mix(vec3(1.),vec3(1.12,.86,.84),blush*.7);
                #endif
                if(vLook.w>3.5&&vLook.w<5.5)c=mix(c,vHair*.75,(vLook.w<4.5?.4:.8)*(1.-smoothstep(.035,.05,p.x))*smoothstep(-.016,.01,p.x)*(1.-smoothstep(1.6,1.635,p.y))*smoothstep(1.52,1.545,p.y));
                float cap=smoothstep(1.668,1.7,p.y+(p.x<0.?.03:-.012)+(abs(p.z)>.06?.02:0.));c=mix(c,vHair,cap*step(0.,20.-vLook.w)*.85);
              }
              #ifdef FINE
              c*=.93+.14*n3(p*70.);
              #endif
            }else if(slot<1.5||(slot<3.5&&slot>2.5&&pants>3.5)){
              // Patterns on tops: 1 stripes, 2 checks, 3 a line of lettering, 4 open over a tee, 5 full zip, 6 buttons, 7 the N, 8 other coloured sleeves, 9 a band across the chest, 10 a bright work vest, 11 a badge on a cord, 15 two halves of different colours.
              // Winter coats: 12 a quilted puffer, 13 a wool coat with lapels and buttons, 14 a ski jacket with shoulders of another colour.
              float arm=smoothstep(.1735,.1745,abs(p.z));
              if(sort>.5&&sort<1.5)c=mix(c,vInner,smoothstep(.44,.5,abs(fract(p.y*17.)-.5)+.16));
              else if(sort>1.5&&sort<2.5){vec2 q=abs(fract(vec2(p.z*(arm>.5?17.:11.),p.y*11.))-.5);float a=step(.27,q.x),b=step(.27,q.y);c=mix(c,vInner,(a+b)*.42);c*=1.-.5*max(line(q.x-.1,.03),line(q.y-.1,.03));}
              else if(p.x>.03&&arm<.5){
                if(sort>2.5&&sort<3.5){vec2 q=vec2(.5-p.z/.2,(p.y-1.27)/.065);float t=texture2D(letter,vec2(.25+q.x*.75,(floor(mod(vLook.y,4.))+q.y)*.25)).r;if(q.x>.05&&q.x<.98&&q.y>.12&&q.y<.88)c=mix(c,vInner,t*.92);}
                if(sort>3.5&&sort<4.5){float o=.03+.03*smoothstep(1.46,1.0,p.y);c=mix(c,vInner,1.-smoothstep(o,o+.002,abs(p.z)));c*=1.-.55*line(abs(p.z)-o-.002,.005);}
                if(sort>4.5&&sort<5.5){c*=1.-.45*line(abs(p.z)-.008,.003);c=mix(c,vec3(.32),line(p.z,.0035)*.8);}
                if(sort>5.5&&sort<6.5){c*=1.-.3*line(p.z-.017,.003);c=mix(c,vec3(.7),1.-smoothstep(.004,.0055,length(vec2(p.z,(fract(p.y*12.)-.5)/12.))));}
                if(sort>6.5&&sort<7.5){vec2 q=vec2(.062-p.z,p.y-1.235)/.124;float t=texture2D(letter,q*vec2(.25,.5)).r;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)c=mix(c,vInner,t);}
              }
              if(sort>9.5&&sort<10.5&&arm<.5){float band=max(max(step(abs(p.y-1.0),.022),step(abs(p.y-1.12),.022)),step(abs(abs(p.z)-.095),.02)*step(1.12,p.y));c=mix(vec3(.46,.56,.05),vec3(.5,.51,.5),band);if(p.x>.03)c*=1.-.5*line(p.z,.004);}
              if(sort>14.5)c=mix(c,vInner,step(1.2,p.y));
               if(sort>10.5&&sort<11.5&&p.x>.03&&arm<.5){float o=.008+max(0.,p.y-1.13)*.24;c=mix(c,vec3(.03,.045,.09),line(abs(p.z)-o,.007)*step(1.13,p.y));vec2 q=abs(vec2(p.z,p.y-1.09));if(q.x<.027&&q.y<.04)c=mix(vec3(.62),vec3(.16,.13,.12),step(length(vec2(p.z,p.y-1.1)),.013));}
              if(sort>11.5&&sort<14.5){
                if(sort<12.5){float b=abs(fract(p.y*14.5)-.5)*2.;c*=1.-.45*smoothstep(.72,1.,b);
                  #ifdef FINE
                  drape=drape*.4+.02*sqrt(max(0.,1.-b*b));
                  #endif
                }else if(sort>13.5)c=mix(c,vInner,step(1.315,p.y)*step(p.y,1.45));
                if(p.x>.03&&arm<.5){if(sort>12.5&&sort<13.5){float v=max(0.,p.y-1.2),z=abs(p.z);c*=1.-.5*line(p.z-.012,.004)*step(p.y,1.2);c*=1.-.5*line(z-.012-v*.3,.005)*step(1.2,p.y);c=mix(c,vec3(.02),(1.-smoothstep(.008,.0095,length(vec2(z-.045,(fract(p.y*8.)-.5)/8.))))*step(p.y,1.2));}
                  else{c*=1.-.45*line(abs(p.z)-.01,.004);c=mix(c,vec3(.3),line(p.z,.004)*.8);}}
              }
              if(sort>7.5&&sort<8.5&&arm>.5)c=vInner;
              if(sort>8.5&&sort<9.5)c=mix(c,vInner,step(abs(p.y-1.3),.045));
              #ifdef FINE
              if(arm>.5&&p.y<.895)c*=.86+.2*step(.5,fract(atan(p.x,abs(p.z)-.19)*9.));else if(p.y<.915&&slot<1.5)c*=.88+.12*smoothstep(.0,.003,abs(p.y-.908));
              #endif
            }else if(slot>2.5&&slot<3.5){
              float z=abs(p.z),out_=line(p.x,.004)*step(.12,z);
              if(pants>.5&&pants<1.5){
                float worn=exp(-pow((z-.09)/.04,2.))*step(0.,p.x)*(exp(-pow((p.y-.66)/.16,2.))+.5*exp(-pow((p.y-.45)/.07,2.)))+.6*exp(-pow((p.y-.88)/.07,2.))*step(p.x,0.)*exp(-pow((z-.09)/.05,2.));c=mix(c,c*1.5+.035,worn*.55);
                #ifdef FINE
                c*=.9+.2*n3(vec3(p.x*420.,p.y*90.,p.z*420.));c*=1.-.35*out_;c*=1.-.3*line(p.y-1.0,.003)*step(1.,2.);if(p.x>0.)c*=1.-.35*line(length(vec2(z-.15,p.y-1.02))-.055,.003);else c*=1.-.35*max(line(max(abs(z-.085)-.05,abs(p.y-.9)-.055),.003),0.);
                #endif
              }else if(pants>1.5&&pants<2.5)c=mix(c,vInner,step(abs(p.x),.011)*step(.1,z));
              else if(pants>2.5&&pants<3.5){c*=1.-.25*out_;c*=1.-.22*line(p.x-.078,.004);}
            }else if(slot>5.5&&slot<6.5){
              #ifdef FINE
              float a=atan(p.z,p.x-.018);
              if(vInk.z>.6){vec3 q=p*85.+n3(p*40.)*2.5;float k=n3(q);k=k*k*(3.-2.*k);drape=k*.011+n3(q*2.1)*.004;c*=.3+1.05*k;}
              else{float k=n3(vec3(a*30.+p.y*6.,p.y*8.,1.+vLook.y)),k2=n3(vec3(a*75.,p.y*13.,9.));drape=k*.006+k2*.0025;c*=.74+.28*k+.18*k2;c+=(vHair*.3+.004)*smoothstep(.45,.9,k)*exp(-pow((p.y-1.705+.03*n3(vec3(a*9.,2.,3.)))/.028,2.));}
              #else
              c*=.92;
              #endif
            }else if(slot>6.5&&slot<7.5){
              float lid=line(abs(p.z)-.118-.02*smoothstep(1.3,1.42,p.y),.004)*step(p.x,-.13)*step(1.12,p.y);c*=1.-.5*lid;c*=1.-.45*line(p.y-1.205,.004)*step(p.x,-.27);c=mix(c,vec3(.32),line(p.y-1.232,.0035)*step(p.x,-.292)*step(abs(p.z),.085)*.6);
            }else if(slot>3.5&&slot<4.5){c=mix(c,vInner,step(abs(p.x-.05-p.y*.35),.008)*step(.03,p.y)*step(p.y,.075)*step(6.,mod(vLook.y,10.))*.8);}
            else if(slot>14.5&&slot<15.5)glow=.35;else if(slot>19.5&&slot<20.5)glow=.55;else if(slot>16.5&&slot<17.5)glow=.5;
            diffuseColor.rgb=c*mix(.5,1.,vInk.y);`)
          .replace('#include <specularmap_fragment>', 'float specularStrength=vInk.w;')
          .replace('#include <normal_fragment_maps>', `
            #ifdef FINE
            if(vInk.z>.01){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;float d1=dFdx(drape),d2=dFdy(drape),far=1.-smoothstep(5.,13.,vViewPosition.z);vec3 grad=sign(det)*(d1*r1+d2*r2)*vInk.z*far*1.1;normal=normalize(abs(det)*normal-grad);}
            #endif`)
          .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*glow;');
      };
      m.customProgramCacheKey = () => 'figure' + fine; return m;
    };
    const depth = new G.MeshDepthMaterial({ depthPacking: G.RGBADepthPacking }); depth.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = BEND + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=vec3(0.,-9999.,0.),nn=normal;if(fract(who)<.4&&shown())bend(transformed,nn);'); }; depth.customProgramCacheKey = () => 'figureshade';
    return { data, rows, make, depth };
  };
})((globalThis.SC = globalThis.SC || {}));
