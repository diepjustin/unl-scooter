// Many campus buildings are really several joined together. A look can list `zones`, each a rectangle on the map
// with its own walls, height and roof; whatever is left keeps the building's main look.
(function (SC) {
  'use strict';
  // Keeps the part of an outline that lies in a rectangle.
  function clip(ring, [x0, y0, x1, y1]) {
    let out = ring;
    for (const [k, v, s] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) {
      const src = out; out = [];
      src.forEach((p, i) => {
        const q = src[(i + 1) % src.length], a = (p[k] - v) * s >= 0, b = (q[k] - v) * s >= 0;
        if (a) out.push(p);
        if (a !== b) { const t = (v - p[k]) / (q[k] - p[k]); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
      });
    }
    return out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.01; });
  }
  const size = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);

  // Returns the parts of one building: { l: look, edges: outer walls, steps: walls above a lower neighbour, flats: roof outlines }.
  SC.pieces = function (l) {
    const { b } = l, rings = [b.o, ...b.i], whole = rings.flatMap((r) => r.map((a, i) => ({ a, c: r[(i + 1) % r.length] })));
    if (!l.zones) return [{ l, edges: whole, steps: [], flats: [rings] }];
    const q = SC.bounds(b.o), looks = [l, ...l.zones.map((z) => ({ tint: l.tint, trim: l.trim, rc: l.rc, h: l.h, k: l.k, roof: 'flat', add: [], ...z, b: { n: b.n, o: clip(b.o, z.at), i: b.i.map((r) => clip(r, z.at)).filter((r) => r.length > 2 && size(r) > 1) } }))];
    const lines = (k) => [...new Set([q[k], q[k + 2], ...l.zones.flatMap((z) => [z.at[k], z.at[k + 2]])])].filter((v) => v >= q[k] && v <= q[k + 2]).sort((x, y) => x - y), xs = lines(0), ys = lines(1);
    const owner = (x, y) => l.zones.findIndex(({ at: z }) => x > z[0] && y > z[1] && x < z[2] && y < z[3]) + 1, out = looks.map((k) => ({ l: k, edges: [], steps: [], flats: [] }));
    for (const { a, c } of whole) {
      const dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy) || 1, cuts = [0, 1], at = (t) => [a[0] + dx * t, a[1] + dy * t]; let last = null;
      for (const x of xs) cuts.push((x - a[0]) / (dx || 1e-12)); for (const y of ys) cuts.push((y - a[1]) / (dy || 1e-12));
      const ts = cuts.filter((t) => t >= 0 && t <= 1).sort((x, y) => x - y);
      for (let i = 1; i < ts.length; i++) {
        if (ts[i] - ts[i - 1] < 1e-5) continue; const m = at((ts[i] + ts[i - 1]) / 2), k = owner(m[0] - (dy / L) * 0.05, m[1] + (dx / L) * 0.05);
        if (last && last.k === k) last.e.c = at(ts[i]); else { last = { k, e: { a: at(ts[i - 1]), c: at(ts[i]) } }; out[k].edges.push(last.e); }
      }
    }
    // Where two parts of different heights meet, the taller one shows a wall above the lower roof.
    const seams = (along, across, turn) => {
      for (const v of across.slice(1, -1)) { let last = null; for (let i = 1; i < along.length; i++) {
        const m = (along[i] + along[i - 1]) / 2, [p, r] = turn ? [owner(m, v - 0.05), owner(m, v + 0.05)] : [owner(v - 0.05, m), owner(v + 0.05, m)], P = (t) => (turn ? [t, v] : [v, t]), hp = looks[p].h, hr = looks[r].h;
        if (p === r || Math.abs(hp - hr) < 0.05) { last = null; continue; }
        for (const [a, c] of SC.indoors(b, P(along[i - 1]), P(along[i]))) {
          if (last && last.p === p && last.r === r && Math.hypot(last.s.c[0] - a[0], last.s.c[1] - a[1]) < 0.01) { last.s.c = c; continue; }
          const d = hp > hr ? 1 : -1, s = { a, c, y0: Math.min(hp, hr), n: turn ? [0, 0, d] : [d, 0, 0] }; out[hp > hr ? p : r].steps.push(s); last = { p, r, s };
        }
      } }
    };
    seams(ys, xs, false); seams(xs, ys, true);
    for (let i = 1; i < xs.length; i++) for (let j = 1; j < ys.length; j++) {
      const cell = [xs[i - 1], ys[j - 1], xs[i], ys[j]], o = clip(b.o, cell); if (o.length < 3 || size(o) < 0.5) continue;
      out[owner((cell[0] + cell[2]) / 2, (cell[1] + cell[3]) / 2)].flats.push([o, ...b.i.map((r) => clip(r, cell)).filter((r) => r.length > 2 && size(r) > 0.5)]);
    }
    return out.filter((p) => p.edges.length || p.flats.length);
  };
})((globalThis.SC = globalThis.SC || {}));
