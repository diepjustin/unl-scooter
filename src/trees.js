// Trees and shrubs: their shapes at three grades of detail by distance, how they stand on campus, and how they move and take the light.
// The kinds, leaf sheet and bark are in tree-kinds.js.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, TAU = 6.2832, mix = (a, b, t) => a + (b - a) * t, unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };

  // Corners and triangles. bits: how shaded, how sunny, which clump (whole part) and how far clumps wander (rest), how much it flutters.
  class Shape {
    constructor() { this.a = []; this.p = []; this.n = []; this.u = []; this.b = []; this.i = []; }
    dot(p, n, u, b) { this.p.push(...p); this.n.push(...n); this.u.push(...u); this.b.push(...b); this.a.push(0, 0, 0); return this.p.length / 3 - 1; }
    // Makes the last n corners one piece that can shrink to the point c. arm: where each corner is from there.
    piece(c, n) { for (let i = this.p.length - n * 3; i < this.p.length; i++) this.a[i] = this.p[i] - c[i % 3]; }
    quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
    // A flat cluster: middle, two half sides, a normal for each corner, and which tile it wears. The corners fold a little, so it never vanishes edge on.
    card(c, X, Y, tile, norm, bits, fold = 0) {
      const f = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]].map((v) => v * fold / (Math.hypot(...X) || 1));
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j], k) => { const s = k % 2 ? 1 : -1, p = [0, 1, 2].map((d) => c[d] + X[d] * i + Y[d] * j + f[d] * s); return this.dot(p, norm(p), [((tile % 4) + 0.5 + i * 0.49) / 4, ((tile >> 2) + 0.5 - j * 0.49) / 2], bits(p)); });
      this.piece(c, 4); this.quad(...q);
    }
    // A bent, tapering tube through points [x, y, z, radius]. flare swells it into roots at the foot. bits.x darkens the foot and the crown inside.
    // tip: carry on past the last point and thin out to nothing, as a real limb does, so no end looks sawn off.
    tube(path, sides, flare, dark, tip) {
      if (tip) { const a = path[path.length - 1], b = path[path.length - 2], l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) || 1, on = Math.min(tip, a[3] * 16), at = (k, r) => [a[0] + (a[0] - b[0]) / l * on * k, a[1] + (a[1] - b[1]) / l * on * k + on * 0.12 * k * k, a[2] + (a[2] - b[2]) / l * on * k, r]; path = [...path, at(0.5, a[3] * 0.55), at(1, 0.002)]; }
      const rings = [], turns = Math.max(1, Math.round(path[0][3] * TAU / 0.95)); let gone = 0;
      path.forEach((a, k) => {
        const b = path[Math.min(k + 1, path.length - 1)], z = path[Math.max(k - 1, 0)], d = unit([b[0] - z[0], b[1] - z[1], b[2] - z[2]]), e = Math.abs(d[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], s = unit([d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]]), t = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]];
        if (k) gone += Math.hypot(a[0] - z[0], a[1] - z[1], a[2] - z[2]); const ring = [];
        for (let j = 0; j <= sides; j++) { const w = (j / sides) * TAU, n = [0, 1, 2].map((q) => s[q] * Math.cos(w) + t[q] * Math.sin(w)), R = a[3] * (flare ? flare(a[1], w) : 1); ring.push(this.dot([a[0] + n[0] * R, a[1] + n[1] * R, a[2] + n[2] * R], n, [(j / sides) * turns, gone / 1.8], [dark(a[1]), 0, 0, 0])); this.piece([a[0], a[1], a[2]], 1); }
        rings.push(ring);
      });
      for (let k = 1; k < rings.length; k++) for (let j = 0; j < sides; j++) this.quad(rings[k - 1][j], rings[k - 1][j + 1], rings[k][j + 1], rings[k][j]);
    }
    done() { const G = T(), g = new G.BufferGeometry(), f = (a, n) => new G.Float32BufferAttribute(a, n); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('bits', f(this.b, 4)); if (this.a.some((v) => v)) g.setAttribute('arm', f(this.a, 3)); g.setIndex(this.i); return g; }
  }

  // One tree of a kind at its full size. grade 0 is the closest.
  function build(k, grade) {
    const G = T(), r = SC.rng(19 + (k.n || 7) + k.tex), L = new Shape(), W = new Shape(), H = k.h, R = k.r, share = [1, 0.36, 0.13][grade], grow = [1, 1.5, 2.15][grade];
    if (k.way === 'hedge') return { leaf: hedge(k, grade), wood: null };
    if (k.way === 'grass') {
      // Arching blades from one foot, with seed plumes standing above them.
      const m = [6, 4, 2][grade], pl = [4, 2, 1][grade], put = (a, w, h, tile, tip, off) => { const x = Math.cos(a), z = Math.sin(a), s = L.p.length / 3, o = [-z * off, x * off]; [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(([i, j]) => L.dot([x * w * i + o[0] * (1 + j * tip), h * j - 0.03, z * w * i + o[1] * (1 + j * tip)], [o[0] * 0.8, 1, o[1] * 0.8], [((tile % 4) + 0.5 + i * 0.49) / 4, (2 - 0.01 - j * 0.98) / 2], [mix(0.5, 1.08, j), 0, 0, j * 0.8])); L.piece([o[0], 0, o[1]], 4); L.quad(s, s + 1, s + 2, s + 3); };
      for (let i = 0; i < m; i++) put((i / m) * 3.1416 + r() * 0.4, R * (0.9 + r() * 0.35), H * (0.66 + r() * 0.16), 6, 1.6, (r() - 0.5) * R * 0.7); for (let i = 0; i < pl; i++) put((i / pl) * 3.1416 + r() * 0.5, R * 0.95, H * (0.98 + r() * 0.16), 7, 1.2, (r() - 0.5) * R * 0.5);
      return { leaf: L.done(), wood: null };
    }
    const y0 = H * k.low, ch = H - y0, prof = (u) => { const f = SC.clamp(u, 0, 1) * (k.form.length - 1), i = Math.min(k.form.length - 2, f | 0); return mix(k.form[i], k.form[i + 1], f - i); }, mid = y0 + ch * 0.45;
    // Light follows the roundness of the crown, and the clump a leaf is in. Leaves deep inside or underneath sit in soft shade.
    const crown = (p) => unit([p[0] / R, (p[1] - mid) / ch * 1.7 + 0.25, p[2] / R]), wander = Math.min(0.95, R * 0.12), tk = (k.trunk || 0) * 0.72;
    const shade = (p, under) => SC.clamp(0.46 + 0.42 * Math.hypot(p[0], p[2]) / (R * prof((p[1] - y0) / ch) + 0.3) + 0.2 * (p[1] - y0) / ch, 0.42, 1.02) * under, sunny = (p) => SC.clamp((p[1] - y0) / ch * 0.95 + 0.25 * Math.hypot(p[0], p[2]) / R - 0.2, 0, 1);
    const bend = (y) => [Math.sin(y * 0.42 + 1) * tk * 0.55 - Math.sin(1) * tk * 0.55, y, Math.cos(y * 0.36) * tk * 0.55 - tk * 0.55], seat = (y) => y < 1 ? 0.62 + 0.38 * SC.clamp(y / 0.8, 0, 1) : mix(1, 0.72, SC.clamp((y - y0) / ch * 2, 0, 1)), roots = 5 + (r() * 2 | 0), swing = r() * 6;
    const foot = (y, a) => 1 + (0.5 + 0.42 * Math.pow(0.5 + 0.5 * Math.cos(a * roots + swing), 1.5)) * Math.exp(-Math.max(0, y + 0.06) * 5.5) + 0.05 * Math.cos(a * 3 + y);

    if (k.way !== 'tiers') {
      // Rounded clumps of leaves, set out round the crown with sky between them.
      const lobes = []; for (let i = 0; i < k.lobes; i++) { const top = i >= k.lobes - 2, u = top ? 0.86 + 0.08 * (i % 2) : Math.pow((i + 0.5) / (k.lobes - 2), 0.85) * 0.86, a = i * 2.39996 + (r() - 0.5) * 0.7, rad = R * prof(u) * (top ? 0.22 : 0.6 + r() * 0.16), s = R * (0.31 + r() * 0.15) * (0.72 + 0.3 * prof(u)) * (k.lobes < 9 ? 1.3 : 1); lobes.push({ id: i + 1, c: [Math.cos(a) * rad, y0 + ch * (0.1 + u * 0.8), Math.sin(a) * rad], s, a, u, dim: 0.92 + r() * 0.16 }); }
      const per = Math.max(1, Math.round((k.n / k.lobes) * share)), flat = k.flat || (k.way === 'low' ? 0.85 : 0.74);
      for (const o of lobes) for (let j = 0; j < per; j++) {
        // Set evenly over the clump, more of them outside and on top, tipped at random like sprays on twigs.
        const h = 1 - 2 * ((j + 0.5) / per), w = j * 2.39996 + o.a, d0 = Math.sqrt(1 - h * h), d = unit([Math.cos(w) * d0 + Math.cos(o.a) * 0.55 * (1 - o.u * 0.5), h + 0.24, Math.sin(w) * d0 + Math.sin(o.a) * 0.55 * (1 - o.u * 0.5)]), far = o.s * (0.62 + 0.42 * Math.sqrt(r())), c = [o.c[0] + d[0] * far, Math.max(k.way === 'low' ? 0.12 : 0, o.c[1] + d[1] * far * flat), o.c[2] + d[2] * far], size = R * k.size * grow * (0.78 + r() * 0.44) / 2;
        const face = unit([d[0] + (r() - 0.5) * 1.1, d[1] * 0.8 + 0.25 + (r() - 0.5) * 0.9, d[2] + (r() - 0.5) * 1.1]), e = new G.Vector3(...face), q = new G.Quaternion().setFromUnitVectors(new G.Vector3(0, 0, 1), e).multiply(new G.Quaternion().setFromAxisAngle(new G.Vector3(0, 0, 1), r() * TAU)), X = new G.Vector3(size, 0, 0).applyQuaternion(q).toArray(), Y = new G.Vector3(0, size, 0).applyQuaternion(q).toArray(), under = mix(0.72, 1.04, SC.clamp(d[1] * 0.6 + 0.5, 0, 1)) * o.dim, tag = o.id + (k.way === 'low' ? 0.02 : wander);
        L.card(c, X, Y, k.tex, (p) => { const m = crown(p); return unit([m[0] * 0.55 + d[0] * 0.6, m[1] * 0.55 + d[1] * 0.6 + 0.12, m[2] * 0.55 + d[2] * 0.6]); }, (p) => [shade(p, under), sunny(p), tag, 1], grade ? 0.16 : 0.3);
      }
      // A dim leafy heart, so dense crowns are not see-through.
      if (k.core) { const A = grade ? 5 : 7, S = grade === 2 ? 2 : 3, at = (i, j) => { const u = i / S, a = (j / A) * TAU, rad = R * k.core * prof(0.1 + u * 0.7) * (i === 0 || i === S ? 0.4 : 1); return [Math.cos(a) * rad, y0 + ch * (k.way === 'low' ? 0.02 + u * 0.8 : 0.26 + u * 0.52), Math.sin(a) * rad]; }; for (let i = 0; i < S; i++) for (let j = 0; j < A; j++) { const q = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)].map((p, m) => L.dot(p, crown(p), [((k.tex % 4) + [0.2, 0.8, 0.8, 0.2][m]) / 4, ((k.tex >> 2) + [0.8, 0.8, 0.2, 0.2][m]) / 2], [mix(0.5, 0.66, i / S), sunny(p) * 0.4, -1, 0])); L.piece([0, y0 + ch * 0.5, 0], 4); L.quad(...q); } }
      if (k.trunk) {
        // Trunk, limbs and the branch that carries each clump.
        const fork = H * k.fork, top = Math.max(fork * 1.05, H * (k.rise > 0.7 ? 0.5 : k.fork > 0.45 ? 0.86 : 0.62)), stems = k.fork < 0.15 ? 4 : 0, sides = [11, 6, 4][grade], lim = [6, 4, 3][grade], big = [];
        const girth = (y) => tk * (y < fork ? mix(1.04, 0.84, y / fork) : mix(0.8, 0.22, (y - fork) / (top - fork)));
        if (!stems) { const ys = [-0.35, 0.02, 0.14, 0.34, 0.7, ...(grade ? [] : [fork * 0.55]), fork, mix(fork, top, 0.5), top].filter((y, i, l) => (!i || y > l[i - 1]) && (!grade || (y !== 0.14 && y !== 0.7 && (grade < 2 || y !== 0.34)))); W.tube(ys.map((y) => [...bend(y), girth(y)]), sides, foot, seat, grade < 2 && R * 0.3); }
        // A few roots that show above the soil and dive back in.
        if (!grade && !stems) for (let i = 0; i < 4; i++) { const a = (swing - (i * roots / 4 | 0) * TAU) / roots - 1.571, w = (r() - 0.5) * 0.7, far = tk * (3.2 + r() * 2.4), at = (d, h, g, b = 0) => [Math.cos(a + b) * d, h, Math.sin(a + b) * d, tk * g]; W.tube([at(tk * 0.5, 0.2, 0.3), at(tk * 1.45, 0.05, 0.27), at(far * 0.6, 0.02, 0.17, w * 0.5), at(far, -0.09, 0.08, w)], 5, null, () => 0.72); }
        const order = lobes.slice().sort((a, b) => a.c[1] - b.c[1]), step = Math.max(1, Math.floor(order.length / k.limbs)), main = new Set(order.filter((o, i) => i % step === 0).slice(0, k.limbs));
        const arm = (from, to, r0, r1, n, sag) => { const l = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]), c = [mix(from[0], to[0], 0.42) + (r() - 0.5) * l * 0.16, mix(from[1], to[1], 0.55) + l * sag, mix(from[2], to[2], 0.42) + (r() - 0.5) * l * 0.16], path = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; path.push([...[0, 1, 2].map((d) => from[d] * s * s + 2 * c[d] * s * t + to[d] * t * t), mix(r0, r1, Math.sqrt(t))]); } return path; };
        if (grade < 2 || stems) for (const o of [...main, ...(grade < 2 ? order.filter((x) => !main.has(x)) : [])]) {
          const chief = main.has(o), out = Math.hypot(o.c[0], o.c[2]); let limb;
          if (stems && chief) { const a = o.a + 0.3; o.path = arm([Math.cos(a) * 0.13, -0.25, Math.sin(a) * 0.13], o.c, k.trunk * 0.85, k.trunk * 0.3, grade ? 3 : 6, 0.05); W.tube(o.path, sides - 3 > 3 ? sides - 3 : 3, (y) => 1 + 0.6 * Math.exp(-Math.max(0, y) * 7), seat, o.s * 0.8); big.push(o); continue; }
          if (chief || !big.length) { const y = SC.clamp(o.c[1] - out * k.rise - 0.2, fork * 0.92, top * 0.96), b = bend(y); limb = o.path = arm(b, o.c, girth(y) * 0.62, tk * 0.12, grade ? 2 : 5, 0.04); W.tube(limb, lim, null, seat, grade < 2 && o.s * 0.8); big.push(o); }
          else { let best = null, d = 1e9; for (const b of big) for (const q of b.path) { const e = Math.hypot(q[0] - o.c[0], q[1] - o.c[1], q[2] - o.c[2]) + (q[1] > o.c[1] ? 3 : 0); if (e < d) { d = e; best = q; } } limb = arm(best, o.c, Math.min(best[3] * 0.75, tk * 0.3) || 0.03, tk * 0.08, grade ? 1 : 3, 0.05); W.tube(limb, grade ? 3 : 5, null, seat, !grade && o.s * 0.6); }
          // Twigs that leave the limb and carry on through the clump.
          if (!grade) for (const e of [0.8, -0.7, 2.6]) W.tube([[...limb[Math.round((limb.length - 1) * 0.72)].slice(0, 3), Math.min(tk * 0.13, limb[Math.round((limb.length - 1) * 0.72)][3] * 0.9)], [o.c[0] + Math.cos(o.a + e) * o.s * 0.8, o.c[1] + o.s * (e > 1 ? 0.75 : 0.3), o.c[2] + Math.sin(o.a + e) * o.s * 0.8, tk * 0.03]], 3, null, seat, o.s * 0.3);
        }
      }
    } else {
      // Boughs in loose rings off a straight trunk. Each is a flat spray that thins towards the tip, dim near the trunk.
      const n = Math.round(k.n * share * 1.1);
      for (let i = 0; i < n; i++) {
        const u = Math.pow((i + 0.5) / n, 1.25), a = i * 2.39996 + (r() - 0.5) * 0.6, rad = R * prof(u) * (0.8 + r() * 0.34) * (1 + 0.1 * Math.sin(a * 3 + u * 9)), y = y0 + ch * (0.02 + u * 0.95), wide = (R * k.size * (0.3 + 0.7 * prof(u)) * grow) / 2, x = Math.cos(a), z = Math.sin(a), roll = (r() - 0.5) * 1.5 + (i % 3 ? 0 : 0.9), up = rad * (k.lift + (r() - 0.5) * 0.2), dim = 0.88 + r() * 0.24;
        const half = k.spray || 0.5, mid = 1.04 - half, c = [x * rad * mid, y + up * mid, z * rad * mid], X = [x * rad * half, up * half, z * rad * half], Y = [-z * wide * Math.cos(roll), wide * Math.sin(roll), x * wide * Math.cos(roll)], q = [];
        // Bent down past the middle, as weight does.
        [[-1, -1], [-1, 1], [0.25, -1], [0.25, 1], [1, -1], [1, 1]].forEach(([s, t]) => { const p = [c[0] + X[0] * s + Y[0] * t, c[1] + X[1] * s + Y[1] * t + (s === 0.25 ? 0.1 * rad : k.lift < 0 && s === 1 ? 0.04 * rad : 0), c[2] + X[2] * s + Y[2] * t], m = unit([x * 0.75, 0.55 + 0.3 * Math.sin(roll) * t, z * 0.75]); q.push(L.dot(p, m, [((k.tex % 4) + 0.5 + s * 0.49) / 4, ((k.tex >> 2) + 0.5 + t * 0.49) / 2], [mix(k.spray ? 0.64 : 0.5, 1.04, (s + 1) / 2) * dim * mix(0.86, 1.05, u), sunny(p), 0, 0.6 * (s + 1)])); });
        L.piece(c, 6); L.quad(q[0], q[2], q[3], q[1]); L.quad(q[2], q[4], q[5], q[3]);
      }
      const A = grade ? 5 : 7, S = grade === 2 ? 2 : 4, at = (i, j) => { const u = i / S, a = (j / A) * TAU, rad = R * k.core * prof(Math.min(0.97, u)) * (0.85 + 0.15 * Math.sin(j * 2.4 + i)); return [Math.cos(a) * rad, y0 + ch * (0.03 + u * 0.9), Math.sin(a) * rad]; };
      for (let i = 0; i < S; i++) for (let j = 0; j < A; j++) L.quad(...[at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)].map((p, m) => L.dot(p, crown(p), [(3 + [0.22, 0.22, 0.6, 0.6][m]) / 4, [0.7, 0.3, 0.3, 0.7][m] / 2], [0.52, 0, -1, 0])), L.piece([0, y0 + ch * 0.45, 0], 4));
      W.tube([-0.35, 0.02, 0.16, 0.4, 0.9, H * 0.5, H * 0.95].map((y) => [0, y, 0, tk * mix(1, 0.12, Math.max(0, y) / H)]), [10, 5, 3][grade], foot, seat);
    }
    return { leaf: L.done(), wood: W.p.length ? W.done() : null };
  }

  // One metre of clipped hedge: flat top, soft shoulders, sprigs that stand a little proud. The ends meet the next metre.
  function hedge(k, grade) {
    const r = SC.rng(63), L = new Shape(), side = [[-0.44, 0], [-0.5, 0.2], [-0.5, 0.84], [-0.4, 0.97], [0, 1], [0.4, 0.97], [0.5, 0.84], [0.5, 0.2], [0.44, 0]], xs = grade ? [-0.5, 0.5] : [-0.5, -0.17, 0.17, 0.5], uv = (a, b) => [(1.5 + a * 0.62) / 4, (1.5 + b * 0.6) / 2], tone = (y) => mix(0.55, 1, Math.min(1, y * 1.15));
    const rows = side.map(([z, y], j) => xs.map((x) => { const q = Math.abs(x) < 0.4 ? 1 + (r() - 0.5) * 0.06 : 1, a = side[Math.max(0, j - 1)], b = side[Math.min(8, j + 1)], n = unit([0, z ? (b[0] - a[0]) * 0.8 + 0.25 : 1, z * 1.6]); return L.dot([x, y * q, z * q], n, uv(x, y > 0.9 ? z : y - 0.5), [tone(y), y * 0.6, 0, 0]); }));
    for (let j = 1; j < 9; j++) for (let i = 1; i < xs.length; i++) L.quad(rows[j - 1][i - 1], rows[j - 1][i], rows[j][i], rows[j][i - 1]);
    for (const e of [-0.5, 0.5]) { const q = [[-0.46, 0], [0.46, 0], [0.44, 0.95], [-0.44, 0.95]].map(([z, y]) => L.dot([e, y, z], unit([e, 0.3, 0]), uv(z, y - 0.5), [tone(y), y * 0.6, 0, 0])); L.quad(...q); }
    for (let i = 0, m = [34, 10, 0][grade]; i < m; i++) {
      const top = i % 5 < 2, s = i % 2 ? 1 : -1, x = (r() - 0.5) * 0.98, h = 0.12 + r() * 0.8, c = top ? [x, 1.0, (r() - 0.5) * 0.86] : [x, h, s * 0.5], n = top ? [0, 1, 0] : [0, 0.4, s], z = [0.17, 0.32][grade] * (0.8 + r() * 0.5), t = r() * TAU, tip = (r() - 0.5) * 0.7, X = top ? [Math.cos(t) * z, tip * z * 0.35, Math.sin(t) * z] : [Math.cos(t) * z, Math.sin(t) * z, tip * z * 0.35], Y = top ? [-Math.sin(t) * z, -tip * z * 0.35, Math.cos(t) * z] : [-Math.sin(t) * z, Math.cos(t) * z, -tip * z * 0.35];
      L.card(c, X, Y, k.tex, () => unit(n), () => [tone(c[1]) * (0.95 + r() * 0.16), c[1] * 0.6, 0, 0.12], 0.1);
    }
    return L.done();
  }

  // Low planting against the walls of campus buildings, kept off paths and doorways.
  function hedges(world) {
    const { map } = world, r = SC.rng(1871), out = [], doors = [...map.dests, ...map.homes];
    for (const b of map.buildings) {
      if (!b.n || /Garage|Stadium|Greenhouse/.test(b.n)) continue;
      b.o.forEach((a, i) => {
        const c = b.o[(i + 1) % b.o.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 9) return; const one = r(); const ux = (c[0] - a[0]) / L, uy = (c[1] - a[1]) / L;
        for (let d = 2; d < L - 2; d += 1.05) { if (Math.sin(d * 0.21 + i * 2 + a[0]) < -0.25) continue; const x = a[0] + ux * d + uy * 1.15, y = a[1] + uy * d - ux * 1.15; if (world.surface(x + uy * 0.8, y - ux * 0.8) !== SC.SURF.GRASS || world.surface(x, y) !== SC.SURF.GRASS || doors.some((q) => Math.hypot(q.x - x, q.y - y) < 5)) continue; const s = 0.6 + r() * 0.45; out.push({ x, y, r: 0.85 * s, h: 1.15 * s, t: one, kind: 'shrub' }); }
      });
    }
    return out;
  }

  // Shrubs and yews planted in a line are kept as one clipped hedge: same height, turned along the row. Loose groups stay bushes.
  function clip(all) {
    const grid = new Map(), key = (x, y) => Math.floor(x / 2.4) * 8192 + Math.floor(y / 2.4), rows = [], can = all.filter((t) => t.kind === 'shrub' || t.kind === 'yew');
    for (const t of can) { const k = key(t.x, t.y); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(t); }
    const near = (t) => { const o = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of grid.get(key(t.x + i * 2.4, t.y + j * 2.4)) || []) if (s !== t && s.kind === t.kind && Math.hypot(s.x - t.x, s.y - t.y) < 2.3) o.push(s); return o; };
    const line = new Map(); for (const t of can) { const n = near(t); if (!n.length) continue; const q = n.reduce((a, b) => Math.hypot(b.x - t.x, b.y - t.y) < Math.hypot(a.x - t.x, a.y - t.y) ? b : a), l = Math.hypot(q.x - t.x, q.y - t.y); if (l < 0.3) continue; const ux = (q.x - t.x) / l, uy = (q.y - t.y) / l; if (n.every((s) => Math.abs((s.x - t.x) * uy - (s.y - t.y) * ux) < 0.22)) line.set(t, { n, ux, uy, l }); }
    const seen = new Set(); for (const t of line.keys()) { if (seen.has(t)) continue; const row = [], todo = [t]; seen.add(t); while (todo.length) { const a = todo.pop(); row.push(a); for (const s of line.get(a).n) if (line.has(s) && !seen.has(s)) { seen.add(s); todo.push(s); } } if (row.length > 3) rows.push(row); }
    for (const row of rows) { const h = row.reduce((s, t) => s + t.h, 0) / row.length, r = row.reduce((s, t) => s + t.r, 0) / row.length; for (const t of row) { const { ux, uy, n } = line.get(t); t.row = { ux, uy, long: Math.min(2.3, n.reduce((m, s) => Math.min(m, Math.hypot(s.x - t.x, s.y - t.y)), 9) * 1.12 + 0.05), wide: r * 1.5, h }; t.shape = t.kind === 'yew' ? 'yewhedge' : 'hedge'; t.t = row[0].t; } }
  }

  // Every tree leans, swells and loses a clump or two in its own way, worked out from where it stands. Then the wind.
  const BEND = `attribute vec4 bits; attribute vec3 arm; attribute vec2 edge; uniform float time; uniform vec3 stand; vec3 held; // held: this corner's place in its piece, or nothing for a clump this tree has lost
    float own(vec2 w){vec3 q=fract(vec3(w.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec3 grow(vec3 p){held=arm;
      #ifdef USE_INSTANCING
      vec2 w=instanceMatrix[3].xz;float s=own(w),a=s*6.2832,rr=length(p.xz),g=atan(p.z,p.x+.0001),id=floor(bits.z);
      p.xz+=vec2(cos(a),sin(a))*p.y*p.y*.0022;
      if(p.y>1.5)p.xz*=1.+(.17*sin(g*2.+a*3.+p.y*.25)+.09*sin(g*3.-a*5.+p.y*.45))*smoothstep(.7,2.4,rr);
      if(id>.5){vec3 h=fract(sin(vec3(id*12.99+s*78.2,id*39.35+s*11.1,id*73.16+s*83.1))*4375.85);p+=(h-.5)*fract(bits.z)*vec3(2.,1.5,2.);if(p.y-arm.y>3.&&h.x*h.y<.035){p=vec3(0.,2.,0.);held=vec3(0.);}}
      float ph=w.x*.35+w.y*.21;p.xz+=vec2(sin(time*1.3+ph+p.y*.6),cos(time*1.1+ph+p.x*.6))*.0055*p.y+vec2(sin(time*3.1+p.x*2.7+ph),cos(time*2.7+p.z*2.9+ph))*.018*bits.w;
      #endif
      return p;}
    // How much of a tree is there at this distance. Near a change of detail both versions stand in one place, and one draws in its sprays while the other lets them out.
    float part(){
      #ifdef USE_INSTANCING
      if(edge.y>0.){float d=distance(stand.xy,instanceMatrix[3].xz)/stand.z;return clamp((edge.y*1.1-d)/(edge.y*.1),0.,1.)*(edge.x>0.?clamp((d-edge.x*.9)/(edge.x*.1),0.,1.):1.);}
      #endif
      return 1.;}
    `, SWAY = '#include <begin_vertex>\ntransformed=grow(transformed);',
    // Close to the eye, and between the eye and the rider, each spray draws in to its own middle until it is gone, so no leaf is ever half there.
    SHRINK = `
      vPiece=step(1e-6,dot(arm,arm));transformed-=held*(1.-part());
      #ifdef USE_INSTANCING
      if(vPiece>.5){mat4 seen=modelViewMatrix*instanceMatrix;vec3 at=(seen*vec4(transformed-held,1.)).xyz;float gap=length(at);if(gap<14.){float wide=length((seen*vec4(held,0.)).xyz),mid=abs(projectionMatrix[0][0]*at.x/max(.3,-at.z))*.5;
        if(bits.z<-.5)gap=min(gap,length((seen*vec4(0.,transformed.y,0.,1.)).xyz))-3.; // The dim heart of a tree goes before the sprays that hide it.
        transformed-=held*(1.-smoothstep(1.1,3.4,gap-wide*.65)*max(smoothstep(3.8,5.4,-at.z),smoothstep(.09,.24,mid)));}}
      #endif`,
    // A trunk or limb right by the eye, or between the eye and the rider, thins away to nothing. Its shadow stays.
    THIN = `
      transformed-=held*(1.-part());
      #ifdef USE_INSTANCING
      {mat4 seen=modelViewMatrix*instanceMatrix;vec3 mid=(seen*vec4(transformed-held,1.)).xyz;float deep=-mid.z,thick=length((seen*vec4(held,0.)).xyz);if(deep<6.&&deep>-2.){float aside=abs(mid.x)-thick;
        transformed-=held*(1.-smoothstep(.35,1.1,length(vec2(max(aside,0.),max(deep,0.))))*max(smoothstep(4.2,5.6,deep),smoothstep(.25,.6,aside)));}}
      #endif`;

  // Where each grade of detail stops, in metres.
  const REACH = [34, 118, 900], LOW = [18, 64, 240];

  SC.buildTrees = async function (world, scene) {
    const G = T(), { land } = world, KINDS = SC.TREE_KINDS, phone = Math.min(globalThis.innerWidth || 1e4, globalThis.innerHeight || 1e4) < 600, time = { value: 0 }, stand = { value: new G.Vector3(0, 0, 1) }, white = { value: 0 }, glow = SC.leafGlow = { value: 0.12 }; SC.leafWide = SC.leafWide || { value: 1e4 }; // Leaves between the camera and the rider thin out, in the middle of a picture this wide.
    const all = [...world.trees, ...(scene.userData.far || []), ...hedges(world), ...world.under, ...(world.map.plants || []).map(([x, y, kind, r, h], i) => ({ x, y, kind, r, h, t: (i * 0.618034) % 1 }))]; clip(all);
    // Evergreens beside a walk are kept pruned back to its edge, as the grounds crew does.
    const S = SC.SURF, walk = new Set([S.PATH, S.ROAD, S.STEPS]);
    all.forEach((t, i) => { const K = KINDS[t.kind]; if (!K || K.way !== 'tiers' || !(t.r > 1) || !world.surface) return; for (let d = 0.4; d < t.r * 1.2; d += 0.35) for (let a = 0; a < 16; a++) if (walk.has(world.surface(t.x + Math.cos(a * 0.3927) * d, t.y + Math.sin(a * 0.3927) * d))) { if (d * 0.84 >= t.r) return; all[i] = { ...t, r: Math.max(t.r * 0.5, d * 0.84) }; return; } });
    const tex = SC.leafSheet(phone ? 256 : 512), lm = new G.MeshLambertMaterial({ map: tex, side: G.DoubleSide, alphaToCoverage: true }), dm = new G.MeshDepthMaterial({ depthPacking: G.RGBADepthPacking, map: tex, alphaTest: 0.42, side: G.DoubleSide }), wdm = new G.MeshDepthMaterial({ depthPacking: G.RGBADepthPacking });
    lm.extensions = { derivatives: true };
    dm.onBeforeCompile = wdm.onBeforeCompile = (s) => { s.uniforms.time = time; s.uniforms.stand = stand; s.vertexShader = BEND + s.vertexShader.replace('#include <begin_vertex>', SWAY); };
    lm.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { time, stand, leafGlow: glow, leafWide: SC.leafWide, white });
      // Tops turn first. Sun shines through leaves seen against it, and wraps a little way round every clump, so shade stays soft and green.
      s.vertexShader = 'attribute vec4 turn; varying float vPiece; varying vec3 vThru; varying float vUp; varying vec4 vFlat;\n' + BEND + s.vertexShader.replace('#include <begin_vertex>', SWAY + SHRINK).replace('#include <color_vertex>', `#include <color_vertex>
        #ifdef USE_INSTANCING_COLOR
          float patchy=own(instanceMatrix[3].xz+floor(bits.z)*7.3)-.5;
          vColor=mix(vColor,turn.rgb,clamp(turn.a*(.35+1.15*bits.y)+patchy*min(1.,turn.a*2.),0.,1.))*bits.x*(1.5+patchy*.22);
        #endif`).replace('#include <fog_vertex>', `#include <fog_vertex>
        vUp=normal.y;vThru=vec3(0.);vFlat=vec4(mvPosition.xyz,step(.5,bits.z)*(1.-smoothstep(10.,24.,-mvPosition.z)));
        #if NUM_DIR_LIGHTS > 0
          float facing=dot(normalize(transformedNormal),directionalLights[0].direction),against=max(0.,dot(normalize(mvPosition.xyz),directionalLights[0].direction));
          vThru=directionalLights[0].color*(.05+.1*max(0.,1.-abs(facing))+.34*against*against*against)*bits.x;
        #endif`);
      // Both faces of a leaf take the light of the crown. Edges are softened to a pixel, then dithered by the screen's own samples.
      s.fragmentShader = 'uniform float leafGlow, leafWide, white; varying vec3 vThru; varying float vUp; varying vec4 vFlat; varying float vPiece;\n' + s.fragmentShader.replace('#include <alphatest_fragment>', `diffuseColor.a=clamp((diffuseColor.a-.42)/max(fwidth(diffuseColor.a),.03)+.5,0.,1.);if(diffuseColor.a<.06)discard;
        float gap = 1. / gl_FragCoord.w; if (gap < 5. && vPiece < .5) { float keep = min(clamp((gap - .7) / 1.5, 0., 1.), max((gap - 3.6) / 1.4, smoothstep(.1, .2, abs(gl_FragCoord.x / leafWide - .5))) + .08);
          // Close to the eye a solid hedge melts away: each dot keeps a share of its samples, and a fine even pattern hides the steps between shares.
          diffuseColor.a *= clamp(keep + (fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) - .5) * .25 * step(keep, .999), 0., 1.); if (diffuseColor.a < .06) discard; }
        // Seen from under the tree, a spray that is nearly edge on would show as a flat card, so it thins out. Each half of a spray is lighter or darker by how it is tipped to the sun, so one stands out from the next.
        if (vFlat.w > .01) { vec3 face = cross(dFdx(vFlat.xyz), dFdy(vFlat.xyz)); face /= max(1e-9, length(face)); diffuseColor.a *= mix(1., smoothstep(.1, .36, abs(dot(face, normalize(vFlat.xyz)))), vFlat.w); if (diffuseColor.a < .06) discard;
          #if NUM_DIR_LIGHTS > 0
            diffuseColor.rgb *= mix(1., .66 + .62 * abs(dot(face, directionalLights[0].direction)), vFlat.w);
          #endif
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.83,.88),white*smoothstep(.25,.75,vUp+diffuseColor.g*.6));`)
        .replace(/\( ?gl_FrontFacing ?\) \? (\w+) : \w+/g, '$1').replace('getShadowMask()', '( lit = mix(.22,1.,getShadowMask()) )').replace('void main() {', 'void main() { float lit = 1.;')
        .replace('#include <envmap_fragment>', 'outgoingLight+=diffuseColor.rgb*(vec3(1.,1.06,.72)*leafGlow*1.1+vec3(1.02,1.1,.55)*vThru*lit);\n#include <envmap_fragment>');
    };
    // Bark: a painted skin with real relief close to. Wet weather darkens it, and snow lies on the upper side of limbs.
    const barks = {}, rough = {}, skin = (k) => barks[k.bark + !!k.warm] || (barks[k.bark + !!k.warm] = (() => {
      const { map, deep } = rough[k.bark] = rough[k.bark] || SC.barkSkin(k.bark), color = SC.tint(k.warm ? '#ffe2cc' : '#ffffff'), far = new G.MeshLambertMaterial({ map, color }), near = phone ? far : new G.MeshPhongMaterial({ map, color, bumpMap: map, bumpScale: deep, shininess: 4, specular: 0x0a0a0a });
      for (const m of new Set([near, far])) m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { time, stand, white, wetted: SC.wetted || { value: 0 } }); s.vertexShader = 'varying vec3 vWood;\n' + BEND + s.vertexShader.replace('#include <begin_vertex>', SWAY + THIN + '\nvWood=vec3(bits.x,normal.y,1.);\n#ifdef USE_INSTANCING\nvWood.z=1.14+.38*own(instanceMatrix[3].xz+3.7);\n#endif'); s.fragmentShader = 'uniform float white,wetted; varying vec3 vWood;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb*vWood.x*vWood.z*(1.-wetted*.9),vec3(.78,.83,.88),white*smoothstep(.45,.8,vWood.y));'); };
      return { near, far };
    })());
    await SC.turn();
    const bins = {}, M = new G.Matrix4(), q = new G.Quaternion(), up = new G.Vector3(0, 1, 0), P = new G.Vector3(), Z = new G.Vector3(), slope = (x, y, dx, dy) => (land.height(x + dx, y + dy) - land.height(x - dx, y - dy)) / 2;
    for (const t of all) {
      const name = t.shape || SC.treeKind(t), k = KINDS[name], y = land.height(t.x, t.y) - 0.05;
      if (t.row) { const { ux, uy, long, wide, h } = t.row, e = slope(t.x, t.y, ux, uy); t.mat = [ux * long, e * long, uy * long, 0, 0, h, 0, 0, -uy * wide, 0, ux * wide, 0, t.x, y, t.y, 1]; }
      else { const h = t.h || (name === 'crab' ? 5.2 : 7 + t.r * 1.5) * (0.88 + t.t * 0.24); t.tall = h; t.mat = M.clone().compose(P.set(t.x, y, t.y), q.setFromAxisAngle(up, t.t * 6283 % 6.28), Z.set(t.r / k.r, h / k.h, t.r / k.r)).elements; }
      (bins[name] = bins[name] || { list: [] }).list.push(t); const c = t.shape === 'yewhedge' ? SC.tint(k.cols[0]) : SC.leaf(t).col, d = 0.9 + ((t.t * 53) % 1) * 0.2, a = SC.autumn(t); t.look = [c.r * d * 0.88, c.g * d, c.b * d * 1.15]; t.fall = [a.col.r * d, a.col.g * d, a.col.b * d, a.much];
    }
    const mesh = (geo, mat, n, cast) => { const m = new G.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(G.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; m.castShadow = m.receiveShadow = cast; scene.add(m); return m; }, paint = (m, n) => { m.instanceColor = new G.InstancedBufferAttribute(new Float32Array(n * 3), 3); m.instanceColor.setUsage(G.DynamicDrawUsage); };
    for (const name in bins) {
      const b = bins[name], k = KINDS[name], n = b.list.length; b.reach = ['masses', 'tiers'].includes(k.way) ? REACH : LOW; b.soft = k.way !== 'hedge';
      b.grades = [0, 1, 2].map((g) => {
        const { leaf, wood } = build(k, g); for (const q of [leaf, wood]) if (q) { const n = q.attributes.position.count, e = new Uint16Array(n * 2); if (b.soft) for (let i = 0; i < n; i++) { e[i * 2] = g ? b.reach[g - 1] : 0; e[i * 2 + 1] = b.reach[g]; } q.setAttribute('edge', new G.BufferAttribute(e, 2)); }
        const turn = new G.InstancedBufferAttribute(new Float32Array(n * 4), 4); turn.setUsage(G.DynamicDrawUsage); leaf.setAttribute('turn', turn);
        const L = mesh(leaf, lm, n, g < 2); paint(L, n); L.customDepthMaterial = dm; const W = wood && mesh(wood, g ? skin(k).far : skin(k).near, n, g < 2); if (W) W.customDepthMaterial = wdm; return { L, W, turn, held: new Array(n), fresh: false };
      });
      await SC.turn();
    }
    const extras = SC.treeExtras ? SC.treeExtras(world, mesh, paint, slope) : null;
    // Only the part of each list in use is sent to the graphics card.
    const send = (a, n) => { a.updateRange.offset = 0; a.updateRange.count = Math.max(1, n) * a.itemSize; a.needsUpdate = true; };
    let ex = 1e9, ez = 1e9, dirx = 0, dirz = 0; const look = new G.Vector3();
    // Plots of ground with every tree in them, so those behind a building can be left out together.
    const plots = new Map(); for (const name in bins) for (const t of bins[name].list) { const k = Math.floor(t.x / 26) * 4096 + Math.floor(t.y / 26), r = t.row ? 1.5 : t.r * 1.45 + 0.5, top = t.mat[13] + (t.row ? t.row.h * 1.3 : t.tall * 1.12) + 0.3; let p = plots.get(k); if (!p) plots.set(k, p = { a: 1e9, b: -1e9, c: 1e9, d: -1e9, top: -1e9, off: false }); p.a = Math.min(p.a, t.x - r); p.b = Math.max(p.b, t.x + r); p.c = Math.min(p.c, t.y - r); p.d = Math.max(p.d, t.y + r); p.top = Math.max(p.top, top); t.plot = p; }
    return {
      // Sorts the trees into grades by distance. Trees behind the rider only need a shadow, so they are the simpler ones.
      // Small screens swap to the simpler trees sooner, and so does a slow machine: less is the share of the usual distance.
      near(cam, t = 0, cover, less = 1) {
        time.value = t; const thrift = (phone ? 0.42 : 1) * less; if (thrift !== stand.value.z) ex = 1e9; cam.getWorldDirection(look); const e = cam.position; stand.value.set(e.x, e.z, thrift); // Where the eye is, and the share of the usual distances.
        const l = Math.hypot(look.x, look.z) || 1, dx = look.x / l, dz = look.z / l;
        let shown = false; for (const p of plots.values()) { p.now = !!cover && cover.hides(p.a, p.b, p.c, p.d, p.top); if (!p.off || p.now || shown) continue; const x = (p.a + p.b) / 2 - e.x, z = (p.c + p.d) / 2 - e.z, d = Math.hypot(x, z); shown = d < 60 || (d > 85 && x * dx + z * dz > d * 0.5); } // Come into sight, and drawn otherwise while hidden.
        if (!shown && Math.hypot(e.x - ex, e.z - ez) < 3 && dx * dirx + dz * dirz > 0.985) return; for (const p of plots.values()) p.off = p.now; ex = e.x; ez = e.z; dirx = dx; dirz = dz;
        // Those that could shade the ground close by go first in each list: the close shadow map draws only them.
        const sun = SC.skyLight.sunDir.value, flat = Math.hypot(sun.x, sun.z) || 1e-6, sx = sun.x / flat, sz = sun.z / flat, long = Math.min(140, (34 * flat) / Math.max(0.1, sun.y)), qx = ex + dx * 17, qz = ez + dz * 17;
        const shades = (t, r) => { const x = t.x - qx, z = t.y - qz, a = SC.clamp(x * sx + z * sz, 0, long); return Math.hypot(x - sx * a, z - sz * a) < 36 + r; };
        for (const name in bins) {
          const b = bins[name], c = [0, 0, 0]; b.first = [0, 0]; for (const first of [true, false]) { if (!first) { b.first[0] = c[0]; b.first[1] = c[1]; }
          for (const t2 of b.list) {
            const x = t2.x - ex, z = t2.y - ez, d = Math.sqrt(x * x + z * z); if ((d < 200 && shades(t2, t2.row ? 2 : t2.r)) !== first) continue; const ahead = x * dx + z * dz; if (d > b.reach[2] * thrift || (d > 58 && ahead < d * 0.25) || (t2.plot.off && d > 105)) continue; // Hidden ones nearer than this may still throw a shadow that shows.
            const clear = (ahead > d * 0.2 || d < 9) && !t2.plot.off, r0 = b.reach[0] * thrift, r1 = b.reach[1] * thrift, m = b.soft ? 0.1 : 0, s = b.soft ? 3 : 0;
            // Around each change of detail a tree is in both lists. s allows for the distance ridden before the next sorting.
            for (let g = 0; g < 3; g++) { if (g === 0 ? !clear || d >= r0 * (1 + m) + s : g === 1 ? d >= r1 * (1 + m) + s || (clear && d < r0 * (1 - m) - s) : d < r1 * (1 - m) - s) continue;
            const G2 = b.grades[g], { L, W, turn } = G2, i = c[g]++; if (G2.held[i] === t2) continue; G2.held[i] = t2; G2.fresh = true; // Already in this place in the list.
            L.instanceMatrix.array.set(t2.mat, i * 16); if (W) W.instanceMatrix.array.set(t2.mat, i * 16); L.instanceColor.array.set(t2.look, i * 3); turn.array.set(t2.fall, i * 4); }
          } }
          b.grades.forEach((q, g) => { const { L, W, turn } = q; const n = L.count = c[g]; L.visible = n > 0; if (W) { W.count = n; W.visible = n > 0; } if (!n || !q.fresh) return; q.fresh = false; send(L.instanceMatrix, n); send(L.instanceColor, n); send(turn, n); if (W) send(W.instanceMatrix, n); });
        }
        if (extras) extras.near(ex, ez, thrift, send);
      },
      few(on) { for (const name in bins) { const b = bins[name]; for (const g of [0, 1]) { const { L, W } = b.grades[g]; if (on) b.first[g + 2] = L.count; const n = b.first ? b.first[on ? g : g + 2] : 0; L.count = n; if (W) W.count = n; } } },
      snow(on) { white.value = on ? 0.8 : 0; lm.emissive = SC.tint(on ? '#2a2e30' : '#000000'); if (extras) extras.snow(on); },
    };
  };
})((globalThis.SC = globalThis.SC || {}));
