// The building site at Memorial Stadium as ground: its fence and gates, the way through it, and how high the dirt, the field and the
// tunnel stand above the surveyed land. The drawing, the collisions and the wheels all read it from here, so they agree.
(function (SC) {
  'use strict';
  const FY = 7.65; // the field, metres on the map's height scale
  const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
  const toLine = (p, x, y) => { let d = 1e9; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], u = p[i][0] - a, v = p[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(a + u * t - x, b + v * t - y)); } return d; };
  const within = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };

  // The fence, from the west wall of the stadium round the closed end of Stadium Drive and the old south lot to Avery Hall and the south-east tower.
  const FENCE = [[163, 632.6], [141.4, 632.6], [141.4, 734.6], [306.4, 734.6], [306.4, 719], [336.6, 719], [336.6, 683], [351, 668.6]], STUB = [[306.4, 734.6], [309.8, 734.6]];
  // Two gates stand open: one on T Street, one where the drive behind Avery Hall ends. Both lie on the fence, in the order it runs.
  const GATES = [[[171.4, 734.6], [183.4, 734.6]], [[340.71, 678.89], [346.89, 672.71]]];
  const DIRT = [[141.4, 632.6], [161.2, 632.6], [166, 648], [173, 662], [180, 667], [190, 662], [201, 659], [192, 640], [184, 615], [181, 587], [184, 558], [191, 530], [198, 515], [207, 519], [224, 528], [224, 639], [296, 639], [298, 652], [326, 655], [352, 664], [351, 669.6], [336.6, 683], [336.6, 719], [306.4, 719], [306.4, 734.6], [141.4, 734.6]];
  const FIELD = [[224, 527], [296, 527], [297, 651], [224, 651]];
  // Heaps of dirt and broken concrete: x, y, half length, half width, height, turn, kind.
  const HEAPS = [[226, 710, 9, 3.4, 1.7, -0.3, 'd'], [196, 690, 14, 4.5, 1.8, -0.25, 'd'], [272, 701, 7, 3.6, 2.2, 0.1, 'g'], [276, 657, 15, 3, 1.1, 0.05, 'g'], [228, 655, 8, 3, 1.2, -0.3, 'g'], [318, 664, 8, 2.4, 1.2, 0.35, 'g'], [327, 701, 5, 8, 2.3, 0, 'd'], [322, 688, 5, 3, 1.4, 0.3, 'd'], [262, 694, 8, 3, 0.7, 0.4, 'd'], [303, 692, 6, 3, 0.8, -0.3, 'd'], [166, 672, 5, 8, 1.3, 0.2, 'd']];
  // Where the south stand was there is a hole now: how far down it goes, 0 to 1. Its west end is a long ramp, the other sides are steep.
  const DEEP = 4.7, pit = (x, y) => smooth(230, 262, x) * (1 - smooth(306, 316, x)) * smooth(680, 688, y) * (1 - smooth(706, 713.5, y));
  // The way through: the haul road from T Street down to the field, a second road from the east gate that joins it, and the line across the covered field.
  const ROADS = [[[176, 737], [184, 722], [198, 710], [215, 697], [229, 681], [240, 663], [248, 646], [250, 636]], [[351.8, 675], [343.8, 675.8], [336, 677], [326, 676.5], [314, 674.5], [300, 672], [284, 670], [268, 669], [254, 668.6], [246, 666.4], [240, 663]]];
  const ACROSS = [[250, 636], [250.5, 612], [254.5, 585], [255, 562], [263, 547], [276, 535.5], [286, 528.9]];
  // Out under the north-east corner: a straight covered way from the field to the walk by Osborne. t runs along it from the edge of the field.
  const FROM = [287.7, 527], U = [0.66369, -0.74801], N = [0.74801, 0.66369], HALF = 2.4, HIGH = 3.3;
  const spot = (t, s = 0) => [FROM[0] + U[0] * t + N[0] * s, FROM[1] + U[1] * t + N[1] * s];
  const PASS = { a: spot(-2.5), b: spot(49.5), w: HALF * 2, drawn: true };

  // For one land: ground(x, y) gives [height, kind] of the bare site, corner(i, j) the drawn height on its close grid, and
  // stand(x, y) what wheels and feet rest on, or null where that is the land itself.
  const S = 1.75, NX = 120, NY = 130, GX = 141.4, GY = 511, WIDE = NX + 3;
  SC.stadiumGround = function (land, was = land.height) { // was: the height of the land before the hole was dug
    const cells = Array.from({ length: 4096 }, SC.rng(77)), n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), q = (a, b) => cells[((b & 63) << 6) + (a & 63)], fx = x - i, fy = y - j; return lerp(lerp(q(i, j), q(i + 1, j), fx), lerp(q(i, j + 1), q(i + 1, j + 1), fx), fy); };
    const inX = (y) => 181 + 0.0034 * (y - 587) ** 2; // the line of the box fronts on the west side
    const ground = (x, y) => {
      const l = was(x, y), down = pit(x, y), road = Math.min(...ROADS.map((p) => toLine(p, x, y))), open = smooth(2.6, 6, road), edge = smooth(0.3, 4, toLine(FENCE, x, y)); let h = 0.12, kind = down > 0.94 ? 'd' : down > 0.06 ? 'y' : 'c', most = 0.35;
      if (y < 662 && x < 226 && x > inX(y) - 5) { const f = Math.max(0, Math.min(1, 1 - (x - inX(y)) / (225 - inX(y)))); return [Math.max(l, 7.4) + 0.15 + (5.2 * f ** 1.25 + n2(x / 3, y / 3) * 1.9 * Math.min(1, f * 4)) * smooth(664, 652, y), 'g']; }
      for (const [a, b, u, v, m, r, q] of HEAPS) { const X = x - a, Y = y - b, e = ((X * Math.cos(r) + Y * Math.sin(r)) / u) ** 2 + ((Y * Math.cos(r) - X * Math.sin(r)) / v) ** 2, z = m * 1.45 * Math.exp(-e * 0.9); h += z * (0.62 + 0.5 * n2(x / 4, y / 4) + 0.5 * (1 - Math.abs(2 * n2(x / 2.6 + 7, y / 3.4) - 1))); if (z > most) { most = z; kind = q; } }
      const shelf = smooth(713.5, 717.5, y) * smooth(203, 210, x); h += shelf * 0.8 + n2(x / 5, y / 5) * 0.7 * (1 - shelf * 0.8);
      if (y < 654 && x > 222) kind = 'g'; if (open < 0.5) kind = 'r';
      // Level with the field where the two meet, and with the pavement at the gates.
      const brink = x > 222 ? smooth(638.5, 646, y) : 1, sill = 0.02 + 0.08 * smooth(1, 5, Math.min(...GATES.map((g) => toLine(g, x, y))));
      return [lerp(Math.max(l, y < 650 ? FY - 0.1 : 0), DEEP, down) + sill + h * (x < 163 ? 0.15 : 0.12 + 0.88 * open) * edge * brink, kind];
    };
    const tall = new Float32Array(WIDE * (NY + 3)).fill(NaN), sort = new Uint8Array(tall.length), drawn = new Uint8Array(NX * NY), KINDS = 'dygrc';
    const corner = (i, j) => { const q = (j + 1) * WIDE + i + 1; if (tall[q] !== tall[q]) { const x = GX + i * S, y = GY + j * S, [h, k] = ground(x, y); tall[q] = h + (k === 'r' ? 0 : (n2(x / 1.3, y / 1.3) - 0.5) * 0.24); sort[q] = KINDS.indexOf(k); } return tall[q]; };
    const kindAt = (i, j) => { corner(i, j); return KINDS[sort[(j + 1) * WIDE + i + 1]]; };
    // Whether a square of the grid is drawn: only where all of it lies on the dirt.
    const covered = (i, j) => { if (i < 0 || j < 0 || i >= NX || j >= NY) return false; const q = j * NX + i; if (!drawn[q]) drawn[q] = [[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => within(DIRT, GX + (i + a) * S, GY + (j + b) * S)) ? 2 : 1; return drawn[q] === 2; };
    // The floor of the covered way: level with the field at first, then down to the walk outside.
    const out = land.height(...spot(49)), floor = (t, x, y) => Math.max(lerp(FY, out, SC.clamp((t - 4) / 44, 0, 1)), land.height(x, y) + 0.04 + 0.1 * SC.clamp((49 - t) / 3, 0, 1));
    const stand = (x, y) => {
      if (y < 527) { const X = x - FROM[0], Y = y - FROM[1], t = X * U[0] + Y * U[1], s = X * N[0] + Y * N[1]; return Math.abs(s) < HALF + 0.5 && t < 48.6 ? floor(t, x, y) : null; }
      const X = (x - GX) / S, Y = (y - GY) / S, i = Math.floor(X), j = Math.floor(Y); let h = null;
      if (covered(i, j)) { const fx = X - i, fy = Y - j, b = corner(i + 1, j), c = corner(i, j + 1); if (fx + fy <= 1) { const a = corner(i, j); h = a + (b - a) * fx + (c - a) * fy; } else { const d = corner(i + 1, j + 1); h = d + (c - d) * (1 - fx) + (b - d) * (1 - fy); } }
      return x > 223 && x < 301 && y < 640.6 ? Math.max(h ?? FY, FY) : h;
    };
    return { box: [GX, 488, 352, 735], ground, corner, kindAt, covered, n2, inX, floor, stand };
  };
  // Lowers the survey points under the hole, so that the hills drawn beneath the dirt do not stand up through it. Points near the edge of the site stay.
  SC.stadiumDig = function (map) {
    const L = map.land, was = SC.makeLand({ land: L }).height, { ground } = SC.stadiumGround({ height: was }), v = L.v.slice(), q = L.step;
    for (let j = 0; j < L.ny; j++) for (let i = 0; i < L.nx; i++) {
      const x = L.x + i * q, y = L.y + j * q; if (x < 200 || x > 345 || y < 655 || y > 735 || ![-1, 0, 1].every((a) => [-1, 0, 1].every((b) => within(DIRT, x + a * q, y + b * q)))) continue;
      let low = was(x, y); for (let a = -q; a <= q; a += 2) for (let b = -q; b <= q; b += 2) if (pit(x + a, y + b) > 0) low = Math.min(low, ground(x + a, y + b)[0] - 0.4); v[j * L.nx + i] = Math.round(low * 100);
    }
    map.land = { ...L, v }; map.raise = (land) => SC.stadiumGround(land, was);
  };
  SC.STADIUM = { FY, FENCE, STUB, GATES, DIRT, FIELD, HEAPS, ROADS, ACROSS, PASS, HALF, HIGH, U, N, S, NX, NY, GX, GY, spot, within, toLine };

  // The fence in pieces, with the gates left out: calls fn(a, c) for each.
  SC.STADIUM.fence = (fn) => { for (const p of [FENCE, STUB]) for (let i = 1; i < p.length; i++) { const [a, c] = [p[i - 1], p[i]], g = GATES.find(([m]) => toLine([a, c], ...m) < 0.05); if (g) { fn(a, g[0]); fn(g[1], c); } else fn(a, c); } };
  // Whether a point is on the site, inside the fence.
  SC.STADIUM.inside = (x, y) => within(DIRT, x, y) || within(FIELD, x, y) || (y < 527 && toLine([PASS.a, PASS.b], x, y) < HALF + 0.5);
})((globalThis.SC = globalThis.SC || {}));
