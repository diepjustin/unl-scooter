// Raises every building from its footprint: walls, roof, and the parts that make it itself.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, UV = [[0, 0], [1, 0], [1, 1], [0, 1]], O = [0, 0];
  const rgb = (hex, k = 1) => { const c = SC.tint(hex); return [c.r * k, c.g * k, c.b * k]; };
  const SIDES = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };

  // The longest wall facing one way ('*' for any way), with its middle, direction and outward normal.
  function face(b, side) {
    let best = null;
    b.o.forEach((a, i) => {
      const c = b.o[(i + 1) % b.o.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 1) return;
      const ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L, d = SIDES[side];
      if (d && uz * d[0] - ux * d[1] < 0.9) return;
      if (!best || L > best.L) best = { x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, ux, uz, nx: uz, nz: -ux, L };
    });
    return best;
  }
  // A box in a wall's own frame: along the wall, out from it, and up.
  function slab(s, f, a0, a1, o0, o1, y0, y1, col) {
    const p = (a, o, y) => [f.x + f.ux * a + f.nx * o, y, f.z + f.uz * a + f.nz * o], n = [f.nx, 0, f.nz], t = [f.ux, 0, f.uz], neg = (v) => v.map((q) => -q);
    s.quad(p(a0, o1, y0), p(a1, o1, y0), p(a1, o1, y1), p(a0, o1, y1), n, UV, col); s.quad(p(a0, o0, y0), p(a1, o0, y0), p(a1, o0, y1), p(a0, o0, y1), neg(n), UV, col);
    s.quad(p(a1, o0, y0), p(a1, o1, y0), p(a1, o1, y1), p(a1, o0, y1), t, UV, col); s.quad(p(a0, o0, y0), p(a0, o1, y0), p(a0, o1, y1), p(a0, o0, y1), neg(t), UV, col);
    s.quad(p(a0, o0, y1), p(a1, o0, y1), p(a1, o1, y1), p(a0, o1, y1), [0, 1, 0], UV, col); if (y0 > 0.5) s.quad(p(a0, o0, y0), p(a1, o0, y0), p(a1, o1, y0), p(a0, o1, y0), [0, -1, 0], UV, col);
  }
  // The same without the faces nobody can see: the back, and the underside when it hangs low.
  function bar(s, f, a0, a1, o0, o1, y0, y1, col) {
    const p = (a, o, y) => [f.x + f.ux * a + f.nx * o, y, f.z + f.uz * a + f.nz * o], t = [f.ux, 0, f.uz];
    s.quad(p(a0, o1, y0), p(a1, o1, y0), p(a1, o1, y1), p(a0, o1, y1), [f.nx, 0, f.nz], UV, col); s.quad(p(a1, o0, y0), p(a1, o1, y0), p(a1, o1, y1), p(a1, o0, y1), t, UV, col); s.quad(p(a0, o0, y0), p(a0, o1, y0), p(a0, o1, y1), p(a0, o0, y1), t.map((v) => -v), UV, col);
    s.quad(...(y0 > 1.8 ? [p(a0, o0, y0), p(a1, o0, y0), p(a1, o1, y0), p(a0, o1, y0), [0, -1, 0]] : [p(a0, o0, y1), p(a1, o0, y1), p(a1, o1, y1), p(a0, o1, y1), [0, 1, 0]]), UV, col);
  }
  // The roomiest spot inside a footprint, for anything that stands on the roof.
  function middle(b) {
    const q = SC.bounds(b.o), rings = [b.o, ...b.i]; let best = [0, 0, -1];
    for (let i = 1; i < 14; i++) for (let j = 1; j < 14; j++) {
      const x = q[0] + ((q[2] - q[0]) * i) / 14, z = q[1] + ((q[3] - q[1]) * j) / 14; let odd = false, d = 1e9;
      for (const r of rings) r.forEach(([ax, az], k) => { const [bx, bz] = r[(k + 1) % r.length], L = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L)); d = Math.min(d, Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z)); if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd; });
      if (odd && d > best[2] + 0.2) best = [x, z, d];
    }
    return best;
  }

  // Sloped roofs, for footprints that are close to a rectangle.
  function slope(l, roof, ends) {
    const { b, h } = l; if (b.i.length || l.roof === 'flat' || l.roof === 'own') return null; // 'own': one of its parts draws the roof
    const f = face(b, '*'); let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9, area = 0;
    b.o.forEach((p, i) => { const u = (p[0] - f.x) * f.ux + (p[1] - f.z) * f.uz, w = (p[0] - f.x) * f.nx + (p[1] - f.z) * f.nz, q = b.o[(i + 1) % b.o.length]; u0 = Math.min(u0, u); u1 = Math.max(u1, u); w0 = Math.min(w0, w); w1 = Math.max(w1, w); area += (p[0] * q[1] - q[0] * p[1]) / 2; });
    if (Math.abs(area) / ((u1 - u0) * (w1 - w0)) < (l.loose ? 0.5 : 0.76)) return null;
    let { ux, uz, nx, nz } = f; if (u1 - u0 < w1 - w0) { [u0, u1, w0, w1] = [w0, w1, u0, u1]; [ux, uz, nx, nz] = [nx, nz, ux, uz]; }
    if (l.roof !== 'barrel' && !l.wide && w1 - w0 > 34) return null;
    const o = 0.6; u0 -= o; u1 += o; w0 -= o; w1 += o;
    const half = (w1 - w0) / 2, mid = (w0 + w1) / 2, y = h + 0.15, col = rgb(l.rc || '#4c5158'), P = (u, yy, w) => [f.x + u * ux + w * nx, yy, f.z + u * uz + w * nz];
    const N = (a, up, c) => { const v = [a * ux + c * nx, up, a * uz + c * nz], m = Math.hypot(...v); return v.map((q) => q / m); }, z4 = [O, O, O, O];
    // Boards along the edge of the roof, a gutter where the water runs to, and the underside of the overhang.
    const board = rgb(l.trim || '#d8d0be'), lead = rgb('#5d5b56'), shut = (a, c, n, out, gutter) => {
      const dn = (q, k) => [q[0], q[1] - k, q[2]], off = (q, k) => [q[0] + n[0] * k, q[1], q[2] + n[2] * k]; ends.quad(dn(a, 0.27), dn(c, 0.27), c, a, n, UV, board);
      ends.quad(dn(a, 0.26), dn(c, 0.26), off(dn(c, 0.26), -out), off(dn(a, 0.26), -out), [0, -1, 0], UV, board);
      if (gutter) { const p = off(a, 0.13), q = off(c, 0.13); ends.quad(dn(p, 0.15), dn(q, 0.15), dn(q, 0.01), dn(p, 0.01), n, UV, lead); ends.quad(dn(a, 0.17), dn(c, 0.17), dn(q, 0.15), dn(p, 0.15), [0, -1, 0], UV, lead); ends.quad(dn(a, 0.05), dn(c, 0.05), dn(q, 0.01), dn(p, 0.01), [0, 1, 0], UV, rgb('#33322f')); }
    };
    if (l.roof === 'barrel') {
      const rise = Math.min(9, half * 0.42), n = 12, at = (i) => { const t = (i / n) * Math.PI; return [mid - Math.cos(t) * half, y + Math.sin(t) * rise]; };
      for (let i = 0; i < n; i++) { const [a, ya] = at(i), [c, yc] = at(i + 1); roof.quad(P(u0, ya, a), P(u1, ya, a), P(u1, yc, c), P(u0, yc, c), N(0, half / rise, ((a + c) / 2 - mid) / half * 1.6), z4, col); for (const [u, d] of [[u0 + o, -1], [u1 - o, 1]]) ends.tri(P(u, y, mid), P(u, ya, a), P(u, yc, c), N(d, 0, 0), O, O, O, rgb(SC.FACADES[l.k].map, 0.9)); }
      return { P, N, u0, u1, w0, w1, mid, half, rise, y };
    }
    const gable = l.roof === 'gable', rise = Math.min(gable ? 7 : 5.5, half * (l.slope || (gable ? 0.85 : 0.6))), in0 = gable ? 0 : Math.min(half, (u1 - u0) / 2 - 0.1), top = y + rise, r0 = P(u0 + in0, top, mid), r1 = P(u1 - in0, top, mid);
    roof.quad(P(u0, y, w0), P(u1, y, w0), r1, r0, N(0, half / rise, -1), z4, col); roof.quad(P(u0, y, w1), P(u1, y, w1), r1, r0, N(0, half / rise, 1), z4, col);
    shut(P(u0, y, w0), P(u1, y, w0), N(0, 0, -1), o, true); shut(P(u0, y, w1), P(u1, y, w1), N(0, 0, 1), o, true);
    if (gable) for (const [u, s] of [[u0, -1], [u1, 1]]) for (const w of [w0, w1]) shut(P(u, y, w), P(u, top, mid), N(s, 0, 0), o, false); else for (const [u, s] of [[u0, -1], [u1, 1]]) shut(P(u, y, w0), P(u, y, w1), N(s, 0, 0), o, true);
    if (gable) { const c = l.end ? rgb(l.end) : rgb(SC.FACADES[l.k].map, l.tint * 0.95); ends.tri(P(u0 + o, y, w0), P(u0 + o, y, w1), P(u0 + o, top, mid), N(-1, 0, 0), O, O, O, c); ends.tri(P(u1 - o, y, w0), P(u1 - o, y, w1), P(u1 - o, top, mid), N(1, 0, 0), O, O, O, c); }
    else { roof.tri(P(u0, y, w0), P(u0, y, w1), r0, N(-1, half / rise, 0), O, O, O, col); roof.tri(P(u1, y, w0), P(u1, y, w1), r1, N(1, half / rise, 0), O, O, O, col); }
    return { P, N, u0, u1, w0, w1, mid, half, rise, y, ux, uz, nx, nz, in0 };
  }

  const PARTS = {
    // Columns along a wall, under a stone beam, leaving classroom doors clear.
    columns({ l, trim, map }, side, n, size = 1) {
      const f = face(l.b, side), gap = Math.min(4.3, (f.L - 2) / Math.max(1, n - 1)), r = 0.46 * size, top = l.h - 1.7, col = rgb('#e6dcc4'), half = (gap * (n - 1)) / 2;
      const door = map.dests.concat(map.homes).filter((d) => d.n === l.b.n);
      for (let i = 0; i < n; i++) {
        const a = i * gap - half, x = f.x + f.ux * a + f.nx * 0.55, z = f.z + f.uz * a + f.nz * 0.55; if (door.some((d) => Math.hypot(d.x - x, d.y - z) < 4.6)) continue;
        SC.prism(trim, x, 0.9, z, r, r * 0.84, top - 1.5, 12, col); slab(trim, f, a - r * 1.3, a + r * 1.3, 0, 0.6 + r * 1.3, -3, 0.9, col); slab(trim, f, a - r * 1.3, a + r * 1.3, 0, 0.6 + r * 1.3, top - 0.6, top, col);
      }
      slab(trim, f, -half - 1.2, half + 1.2, 0, 1.3, top, l.h + 0.35, col);
    },
    gable({ l, trim, roof }, side, wide) {
      const f = face(l.b, side), w = Math.min(wide, f.L) / 2, up = w * 0.75, y = l.h, p = (a, o, yy) => [f.x + f.ux * a + f.nx * o, yy, f.z + f.uz * a + f.nz * o], n = [f.nx, 0, f.nz], c = rgb(l.rc || '#4c5158');
      slab(trim, f, -w, w, 0, 0.35, y - 0.6, y + 0.1, rgb(l.trim || '#ddd0b4'));
      trim.tri(p(-w, 0.3, y), p(w, 0.3, y), p(0, 0.3, y + up), n, O, O, O, rgb(SC.FACADES[l.k].map, l.tint)); SC.prism(trim, f.x + f.nx * 0.2, y + up * 0.3, f.z + f.nz * 0.2, 0.75, 0.75, 0.9, 10, rgb('#e6dcc4'));
      for (const s of [-1, 1]) { const m = Math.hypot(up, w); roof.quad(p(s * (w + 0.4), 0.7, y - 0.3), p(0, 0.7, y + up + 0.15), p(0, -w * 1.6, y + up + 0.15), p(s * (w + 0.4), -w * 1.6, y - 0.3), [(f.ux * s * up) / m, w / m, (f.uz * s * up) / m], [O, O, O, O], c); }
    },
    crest({ l, trim }, side) { const f = face(l.b, side), c = rgb(l.trim || '#ddd0b4'); slab(trim, f, -5, 5, -0.4, 0.35, l.h, l.h + 1.3, c); slab(trim, f, -2.6, 2.6, -0.4, 0.4, l.h + 1.3, l.h + 2.3, c); },
    dormers({ trim, roof, r }) {
      if (!r) return; const n = Math.max(2, Math.round((r.u1 - r.u0) / 7)), white = rgb('#efeade'), dark = rgb('#26323a'), cap = rgb('#4c5158');
      for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
        const u = r.u0 + r.half * 0.7 + ((r.u1 - r.u0 - r.half * 1.4) * (i + 0.5)) / n, w = r.mid + s * r.half * 0.72, q = r.P(u, 0, w), f = { x: q[0], z: q[2], ux: r.ux, uz: r.uz, nx: r.nx * s, nz: r.nz * s }, y = r.y + r.rise * 0.22;
        slab(trim, f, -0.8, 0.8, -2.2, 0, y, y + 1.7, white); slab(trim, f, -0.5, 0.5, 0, 0.05, y + 0.4, y + 1.45, dark); slab(roof, f, -1, 1, -2.4, 0.25, y + 1.7, y + 1.95, cap);
      }
    },
    penthouse({ l, trim, at }, h, col) { const d = Math.min(9, at[2] * 0.95); SC.block(trim, at[0], l.h, at[1], d * 1.5, h, d * 1.2, rgb(col)); },
    box({ l, trim }, part, h, col) { const at = middle(l.b), q = SC.bounds(l.b.o); SC.block(trim, at[0], l.h, at[1], (q[2] - q[0]) * part, h, (q[3] - q[1]) * part, rgb(col)); },
    // A plain block standing at a share of the footprint, from y0 to y1 above the ground floor or the roof.
    mass({ l, trim }, fx, fz, w, d, y0, y1, col) { const q = SC.bounds(l.b.o), up = y0 < 0 ? 0 : l.h; SC.block(trim, q[0] + (q[2] - q[0]) * fx, up + y0, q[1] + (q[3] - q[1]) * fz, w, y1 - y0, d, rgb(col)); },
    // Glazed bays that step out from a wall.
    bays({ l, trim }, side, n) { const f = face(l.b, side), pale = rgb('#ddd5c2'), dark = rgb('#4a6474'); for (let i = 0; i < n; i++) { const a = f.L * ((i + 1) / (n + 1) - 0.5); slab(trim, f, a - 3, a + 3, 0, 1.2, 4.6, l.h - 0.8, pale); for (let y = 5.2; y < l.h - 2.4; y += 3.6) slab(trim, f, a - 2.7, a + 2.7, 1.2, 1.26, y, y + 2.3, dark); } },
    // Love Library: a white cupola under a red dome and a tall spire.
    cupola({ l, trim, roof }) {
      const q = SC.bounds(l.b.o), x = (q[0] + q[2]) / 2, z = q[1] + (q[3] - q[1]) * 0.42, h = l.h, w = rgb('#f3f0e7'), d = rgb('#96372b'), dark = rgb('#3a4850');
      SC.block(trim, x, h, z, 9, 4, 9, w); SC.prism(trim, x, h + 4, z, 3.6, 3.4, 6, 8, w); SC.prism(trim, x, h + 10, z, 4.2, 4.2, 0.6, 8, w);
      for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.3927; slab(trim, { x: x + Math.cos(a) * 3.25, z: z + Math.sin(a) * 3.25, ux: -Math.sin(a), uz: Math.cos(a), nx: Math.cos(a), nz: Math.sin(a) }, -0.6, 0.6, 0, 0.12, h + 5, h + 9, dark); }
      for (let i = 0; i < 5; i++) { const a = (i / 5) * 1.57, c = ((i + 1) / 5) * 1.57; SC.prism(roof, x, h + 10.6 + Math.sin(a) * 3.4, z, Math.cos(a) * 3.8, Math.max(0.3, Math.cos(c) * 3.8), (Math.sin(c) - Math.sin(a)) * 3.4, 12, d); }
      SC.prism(trim, x, h + 13.8, z, 0.6, 0.5, 1.4, 8, w); SC.prism(trim, x, h + 15.2, z, 0.22, 0.04, 6.5, 6, w);
    },
    lantern({ l, trim, roof }) { const f = face(l.b, 'w'), x = f.x - f.nx * 7, z = f.z - f.nz * 7, w = rgb('#f3f0e7'); SC.block(trim, x, l.h, z, 4, 3, 4, w); SC.prism(trim, x, l.h + 3, z, 1.5, 1.4, 3, 8, w); SC.prism(roof, x, l.h + 6, z, 1.9, 0.1, 2.8, 8, rgb('#5f7f6e')); },
    turret({ l, trim, roof }) { const f = face(l.b, 'e'), a = Math.min(8, f.L * 0.36), x = f.x - f.ux * a - f.nx * 1.2, z = f.z - f.uz * a - f.nz * 1.2, c = rgb('#ab4a2d'); SC.prism(trim, x, -3, z, 2.3, 2.2, l.h + 11, 10, c); SC.prism(trim, x, l.h + 4.4, z, 2.5, 2.5, 0.5, 10, rgb('#5f7f6e')); SC.prism(trim, x, l.h + 5, z, 2.28, 2.28, 2, 10, rgb('#2a2624')); SC.prism(roof, x, l.h + 8, z, 2.8, 0.05, 6, 10, rgb('#6d7377')); },
    stack({ at, trim }, h) { SC.prism(trim, at[0], -3, at[1], 2.4, 1.6, h + 3, 14, rgb('#9c6a50')); SC.prism(trim, at[0], h, at[1], 1.8, 1.8, 0.8, 14, rgb('#5a4a42')); },
    // Two tall concrete piers either side of the door.
    pylons({ l, trim, map }, side) { const f = face(l.b, side), d = map.dests.find((q) => q.n === l.b.n), a = d ? (d.x - f.x) * f.ux + (d.y - f.z) * f.uz : 0, c = rgb('#c9c3b5'); for (const s of [-1, 1]) slab(trim, f, a + s * 6.5 - 2, a + s * 6.5 + 2, -2, 1, -3, l.h + 2, c); slab(trim, f, a - 4.5, a + 4.5, -1, 0.5, l.h - 3, l.h, c); },
    belltowers({ l, trim, roof }, side) { const f = face(l.b, side), c = rgb('#c9b898'); for (const s of [-1, 1]) { const a = s * Math.max(0, f.L / 2 - 2.6), x = f.x + f.ux * a - f.nx * 2.4, z = f.z + f.uz * a - f.nz * 2.4; SC.block(trim, x, -3, z, 5, l.h + 10, 5, c); SC.block(trim, x, l.h + 3, z, 5.15, 2.8, 5.15, rgb('#4a4038')); SC.prism(roof, x, l.h + 7, z, 2.9, 2.4, 1.6, 8, rgb('#4f6a61')); SC.prism(roof, x, l.h + 8.6, z, 2.4, 0.1, 3.4, 8, rgb('#4f6a61')); SC.prism(trim, x, l.h + 12, z, 0.1, 0.1, 2.2, 4, rgb('#2a2624')); slab(trim, { ...f, x, z }, -0.7, 0.7, -0.08, 0.08, l.h + 13, l.h + 13.2, rgb('#2a2624')); } },
    spire({ l, trim, roof, at, r }) { const y = l.h + (r ? r.rise * 0.8 : 0); SC.block(trim, at[0], y, at[1], 2.6, 2.6, 2.6, rgb('#d9ceb6')); SC.prism(roof, at[0], y + 2.6, at[1], 1.9, 0.05, 8, 4, rgb('#4c5158'), 0.7854); },
    dome({ l, trim, at }) { for (let i = 0; i < 5; i++) { const a = (i / 5) * 1.57, c = ((i + 1) / 5) * 1.57; SC.prism(trim, at[0], l.h + Math.sin(a) * 2.6, at[1], Math.cos(a) * 2.6, Math.max(0.05, Math.cos(c) * 2.6), (Math.sin(c) - Math.sin(a)) * 2.6, 14, rgb('#e6e8e6')); } },
  };

  SC.buildBuildings = async function (map, scene, mats, plain, land) {
    const G = T(), walls = {}, trim = new SC.Soup(), roof = new SC.Soup(), small = new SC.Soup(), rand = SC.rng(42), hides = SC.hides = [], skins = {}, skin = (k) => (skins[k] = skins[k] || SC.facadeTexture(k));
    for (const main of SC.dress(map)) {
      if (main.skip) continue;
      const { b } = main, vary = 0.96 + rand() * 0.08, grey = 0.34 + rand() * 0.2, worn = [0.94 + rand() * 0.05, 0.86 + rand() * 0.12];
      // Ground floors sit at the door, or a little below the average ground, with a stone footing down to the lowest corner.
      const door = map.dests.concat(map.homes).find((d) => d.n === b.n && SC.bounds(b.o).every((v, i) => (i < 2 ? v - 4 < [d.x, d.y][i] : v + 4 > [d.x, d.y][i - 2]))), hs = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [land.height(...a), land.height((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; });
      const low0 = Math.min(...hs), base = b.sill ? b.sill : door ? land.height(door.x, door.y) : low0 * 0.6 + (hs.reduce((q, p) => q + p) / hs.length) * 0.4, from = [trim, roof, small, ...Object.values(walls)].map((s) => [s, s.p.length]);
      const way = SC.tunnels(map, b), foot = low0 - base - 0.4, under = Math.max(0, ...way.at.map((p) => land.height(...p) - base)) + 4;
      // True outside corners of the footprint, so worn edges are not drawn where one flat wall is merely cut in two.
      const key = (p) => p[0].toFixed(1) + ',' + p[1].toFixed(1), corners = new Set(b.o.filter((p, i, r) => { const a = r[(i + r.length - 1) % r.length], c = r[(i + 1) % r.length], ax = p[0] - a[0], ay = p[1] - a[1], cx = c[0] - p[0], cy = c[1] - p[1]; return (ax * cy - ay * cx) / (Math.hypot(ax, ay) * Math.hypot(cx, cy) || 1) > 0.35; }).map(key));
      const luck = SC.rng(Math.round(Math.abs(b.o[0][0] * 7 + b.o[0][1] * 13))), doorsHere = map.dests.concat(map.homes).filter((d) => d.n === b.n), metal = ['#4a4541', '#5c5a55', '#cfc8b8', '#6b5b4c'][Math.floor(luck() * 4)]; let meter = luck() < 0.6, eye = luck() < 0.35;
      for (const { l, edges, steps, flats } of SC.pieces(main)) {
      const { h } = l, v = l.tint * vary, col = [v, v, v], low = l.g && SC.FACADES[l.g], lowH = low ? (low.fit ? 5 : low.floor) : 0, band = l.trim && rgb(l.trim), q0 = SC.bounds(l.b.o), mid = (q0[0] + q0[2]) / 2, wide = q0[2] - q0[0];
      const wall = (k, a, c, L, n, y0, y1, one) => { const F = SC.FACADES[k], bays = L > F.bay * 0.45 ? Math.max(1, Math.round(L / F.bay)) : 0.05, rows = F.fit || one ? 1 : Math.max(1, Math.round((y1 - y0) / F.floor)); (walls[k] = walls[k] || new SC.Soup()).quad([a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]], n, [[0, 0], [bays, 0], [bays, rows], [0, rows]], col);
        // Where each corner of the wall stands: above the ground, below the cornice, and from the building's corners.
        const s = walls[k], e = (s.e = s.e || []), ga = land.height(...a) - base, gc = land.height(...c) - base, ca = corners.has(key(a)), cc = corners.has(key(c)), lip = h - (band ? (l.eave ? 0.15 : 0.6) : 0.2);
        for (let i = s.p.length - 18; i < s.p.length; i += 3) { const at = L < 0.05 ? 0 : Math.hypot(s.p[i] - a[0], s.p[i + 2] - a[1]); e.push(1 + s.p[i + 1] - (ga + ((gc - ga) * at) / (L || 1)), 1 + lip - s.p[i + 1], ca ? at : 50, cc ? L - at : 50); } };
      // Pipes, lamps, vents and a meter, placed between the windows and away from doors.
      const fit = (l, k, a, c, L, n, ux, uz, two, own) => {
        const F = SC.FACADES[k]; if (own || L < 5 || way.at.length || !skin(k).gap || (two && !skin(l.g).gap) || l.far) return;
        const f = { x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, ux, uz, nx: n[0], nz: n[2], L }, kit = { trim: small, slab: bar }, X = SC.FITTINGS, bays = Math.max(1, Math.round(L / F.bay)), free = (t) => doorsHere.every((d) => Math.hypot(f.x + ux * t - d.x, f.z + uz * t - d.y) > 5.5), gr = (t) => land.height(f.x + ux * t, f.z + uz * t) - base;
        if (skin(k).brick && h < 24) for (const [p, s] of [[a, -1], [c, 1]]) { const t = s * (L / 2 - 0.3); if (corners.has(key(p)) && luck() < 0.4 && free(t)) X.pipe(kit, f, t, gr(t) + 0.05, h - (band && !l.eave ? 0.62 : 0.24), metal); }
        if (eye && L > 9 && corners.has(key(a))) { const t = 0.55 - L / 2; if (free(t)) { X.camera(kit, f, t, 3.6); eye = false; } }
        const step = Math.max(1, Math.round(13 / F.bay)); if (two || F.fit) return;
        for (let i = step; i < bays; i += step) { const t = (i / bays - 0.5) * L; if (!free(t)) continue; const q = luck(); if (q < 0.4) X.lamp(kit, f, t, 3); else if (q < 0.65) X.louvre(kit, f, t, gr(t) + 0.55, Math.min(0.5, F.bay * 0.12)); else if (q < 0.8 && skin(k).brick && h < 24) X.pipe(kit, f, t, gr(t) + 0.05, h - (band && !l.eave ? 0.62 : 0.24), metal); else if (meter && F.bay > 4) { X.meter(kit, f, t); meter = false; } }
      };
      // Where a walkway runs through, the wall starts above head height.
      const clear = way.at.length ? Math.min(h - 1, under) : 0;
      for (const edge of edges) SC.cutWall(map, edge.a, edge.c).forEach(({ a, c, open }) => {
        const L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.05 || (open && h < 3)) return; // nothing this low hangs over a walkway
        const ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L, n = [uz, 0, -ux], k = l.far && Math.abs(ux) > 0.9 && Math.abs((a[0] + c[0]) / 2 - mid) < wide * 0.3 ? l.far : l.k;
        const side = Math.abs(n[0]) > 0.9 ? (n[0] > 0 ? 'e' : 'w') : Math.abs(n[2]) > 0.9 ? (n[2] > 0 ? 's' : 'n') : '', own = l.sides && l.sides[side];
        const topH = l.t ? h - SC.FACADES[l.t].floor : h;
        if (!open && L > 1.5) hides.push(...a, ...c, base + h, n[0], n[2]); // For working out what a building hides.
        // A long wall can change part way along.
        if (open) wall(k, a, c, L, n, clear, h);
        else if (own) {
          const at2 = (e) => (/[ew]/.test(side) ? (e[1] - q0[1]) / (q0[3] - q0[1]) : (e[0] - q0[0]) / wide), ua = at2(a), uc = at2(c), cut = [0, ...own.slice(1).map((v) => (v - ua) / (uc - ua || 1)).filter((v) => v > 0.02 && v < 0.98).sort((p, q) => p - q), 1];
          for (let j = 1; j < cut.length; j++) { const p = (t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], m = ua + (uc - ua) * (cut[j - 1] + cut[j]) / 2; wall(m >= own[1] && m <= own[2] ? own[0] : k, p(cut[j - 1]), p(cut[j]), L * (cut[j] - cut[j - 1]), n, 0, h); }
        } else { const y0 = low && h > lowH + 2 ? lowH : 0; if (y0) wall(l.g, a, c, L, n, 0, lowH, true); wall(k, a, c, L, n, y0, topH); if (l.t) wall(l.t, a, c, L, n, topH, h, true); }
        if (!open && base - low0 > 0.05) trim.quad([a[0], low0 - base - 0.4, a[1]], [c[0], low0 - base - 0.4, c[1]], [c[0], 0, c[1]], [a[0], 0, a[1]], n, UV, rgb('#b5ab98'));
        const strip = (y0, y1, o, q) => {
          const p = (e, s, y) => [e[0] + n[0] * o + ux * o * s, y, e[1] + n[2] * o + uz * o * s];
          trim.quad(p(a, -1, y0), p(c, 1, y0), p(c, 1, y1), p(a, -1, y1), n, UV, q); trim.quad(p(a, -1, y1), p(c, 1, y1), [c[0], y1, c[1]], [a[0], y1, a[1]], [0, 1, 0], UV, q);
          if (y0 > 1) trim.quad(p(a, -1, y0), p(c, 1, y0), [c[0], y0, c[1]], [a[0], y0, a[1]], [0, -1, 0], UV, q);
        };
        if (open) { strip(h - 0.6, h + 0.3, 0.3, band || rgb(SC.FACADES[k].map, 0.7)); strip(clear - 0.35, clear + 0.35, 0.16, rgb('#ddd5c2')); }
        else if (band) { if (!low) strip(0, 0.8, 0.1, band); if (l.eave) strip(h - 0.15, h + 0.3, l.eave, band); else { strip(h - 0.6, h - 0.08, 0.2, band); strip(h - 0.08, h + 0.3, 0.38, band); } if (low && h > lowH + 2) strip(lowH - 0.2, lowH + 0.3, 0.12, band); } else { strip(h - 0.2, h + 0.06, 0.07, rgb(SC.FACADES[k].map, 0.7)); strip(h + 0.02, h + 0.14, 0.13, rgb(SC.FACADES[k].map, 0.82)); } fit(l, k, a, c, L, n, ux, uz, low && h > lowH + 2, own);
      });
      for (const { a, c, y0, n } of steps) { const L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L > 0.05) wall(l.k, a, c, L, n, y0, h); }
      const r = slope(l, roof, trim), at = middle(l.b);
      if (!r && l.roof !== 'own') { for (const f of flats) roof.flat(f, h, 1, l.rf ? rgb(l.rf) : [grey, grey * worn[0], grey * worn[1]]); if (at[2] > 7 && !main.zones && !l.add.some((q) => /pent|box|cupola|lump/.test(q[0]))) SC.block(trim, at[0], h, at[1], 5, 2.2, 3.5, [0.5, 0.5, 0.5]); for (const f of flats) SC.FITTINGS.roofTop({ trim: small }, f, h, Math.round(Math.abs(f[0][0][0] * 11 + f[0][0][1] * 3)) + 1); }
      for (const [part, ...args] of l.add) (PARTS[part] || SC.PARTS2[part] || SC.PARTS_NOW[part])({ l, r, at, trim, roof, map, scene, base, slab, face, patch: wall }, ...args);
      }
      for (const d of doorsHere) if (d.courses && !d.own && d.n !== 'Othmer Hall') SC.FITTINGS.door({ trim: small, slab: bar, ring: b.o }, d, !main.add.some((q) => /portico|canopy|columns|pylons|lump|plate/.test(q[0])) && !main.zones);
      for (const { a, c, n, drawn } of way.sides) { if (drawn) continue; const N = [n[0], 0, n[1]]; trim.quad([a[0], foot, a[1]], [c[0], foot, c[1]], [c[0], 1.1, c[1]], [a[0], 1.1, a[1]], N, UV, rgb('#a89c88')); trim.quad([a[0], 1.1, a[1]], [c[0], 1.1, c[1]], [c[0], under, c[1]], [a[0], under, a[1]], N, UV, rgb('#e2d9c6')); }
      for (const q of way.roofs) trim.quad(...q.map((p) => [p[0], under, p[1]]), [0, -1, 0], UV, rgb('#f1ebdd'));
      for (const s of new Set([trim, roof, small, ...Object.values(walls)])) for (let i = (from.find((q) => q[0] === s) || [0, 0])[1] + 1; i < s.p.length; i += 3) s.p[i] += base;
      await SC.turn();
    }
    const put = (soup, m) => { const mesh = soup.mesh(m); if (soup.e) mesh.geometry.setAttribute('edge', new G.Float32BufferAttribute(soup.e, 4)); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); return m; };
    for (const k in walls) { const o = { map: skin(k), vertexColors: true }; put(walls[k], SC.wallLight(new G.MeshLambertMaterial(o))); await SC.turn(); }
    const made = put(trim, SC.wallLight(new G.MeshLambertMaterial({ map: plain, vertexColors: true }), false, true)), bits = small.mesh(SC.wallLight(new G.MeshLambertMaterial({ map: plain, vertexColors: true }), false, true)); bits.material.userData.far = 330; bits.receiveShadow = true; scene.add(bits); mats.roof = put(roof, SC.roofLight(new G.MeshLambertMaterial({ map: plain, vertexColors: true, side: G.DoubleSide })));
  };
})((globalThis.SC = globalThis.SC || {}));
