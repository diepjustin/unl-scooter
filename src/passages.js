// Covered walkways that run through buildings, such as the one under the link of Love Library.
// Collisions and the drawn walls both use these openings, so what looks open is open.
(function (SC) {
  'use strict';
  const OVER = 0.6; // how far an opening reaches past the wall at each end

  // Each walkway as a straight box: start, direction, length and half width.
  const boxes = (map) => (map.boxes = map.boxes || (map.passes || []).map(({ a, b, w, drawn }) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, L, drawn, ux: (b[0] - a[0]) / L, uy: (b[1] - a[1]) / L, r: w / 2 }; }));
  const along = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];

  // The part of a line from a to c that lies in a box, as [from, to] shares of the line, or null.
  function within(o, a, c) {
    let t0 = 0, t1 = 1; const loc = (p) => { const x = p[0] - o.a[0], y = p[1] - o.a[1]; return [x * o.ux + y * o.uy, y * o.ux - x * o.uy]; }, p = loc(a), q = loc(c);
    for (const [s, e, lo, hi] of [[p[0], q[0], -OVER, o.L + OVER], [p[1], q[1], -o.r + 0.01, o.r - 0.01]]) {
      if (Math.abs(e - s) < 1e-9) { if (s <= lo || s >= hi) return null; continue; }
      const u = (lo - s) / (e - s), v = (hi - s) / (e - s); t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
    }
    return t1 - t0 > 1e-6 ? [t0, t1] : null;
  }
  // Cuts a wall where walkways pass through it: pieces of { a, c, open }.
  SC.cutWall = function (map, a, c, but) {
    const holes = boxes(map).filter((o) => o !== but).map((o) => within(o, a, c)).filter(Boolean).sort((p, q) => p[0] - q[0]), out = []; let t = 0;
    for (const [s, e] of holes) { if (e <= t) continue; const from = Math.max(s, t); if (from - t > 1e-4) out.push({ a: along(a, c, t), c: along(a, c, from), open: false }); out.push({ a: along(a, c, from), c: along(a, c, e), open: true }); t = e; }
    if (!holes.length) return [{ a, c, open: false }];
    if (1 - t > 1e-4) out.push({ a: along(a, c, t), c, open: false });
    return out;
  };
  // The parts of a line that lie inside a building.
  function indoors(b, a, c) {
    const rings = [b.o, ...b.i], dx = c[0] - a[0], dy = c[1] - a[1], cuts = [0, 1], out = [];
    for (const ring of rings) ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], ex = q[0] - p[0], ey = q[1] - p[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-9) return; const t = ((p[0] - a[0]) * ey - (p[1] - a[1]) * ex) / d, u = ((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / d; if (u >= 0 && u <= 1 && t > 0 && t < 1) cuts.push(t); });
    const inside = ([x, y]) => { let on = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on; };
    cuts.sort((x, y) => x - y);
    for (let i = 1; i < cuts.length; i++) if (cuts[i] - cuts[i - 1] > 1e-4 && inside(along(a, c, (cuts[i] + cuts[i - 1]) / 2))) { const last = out.at(-1); if (last && last[1] === cuts[i - 1]) last[1] = cuts[i]; else out.push([cuts[i - 1], cuts[i]]); }
    return out.map(([s, e]) => [along(a, c, s), along(a, c, e)]);
  }
  SC.indoors = indoors;
  // The inside of every walkway through one building: walls, with n facing the walker, and the ceiling.
  // Any edge of an opening that lies inside the building is a wall. A walkway marked drawn has its walls and ceiling drawn by its own part of campus.
  SC.tunnels = function (map, b) {
    const sides = [], roofs = [], at = [], rings = SC.passRings(map);
    boxes(map).forEach((o, k) => {
      const [p, q, r, s] = rings[k], edge = (a, c, n) => { const run = indoors(b, a, c); for (const [x, y] of run) for (const w of SC.cutWall(map, x, y, o)) if (!w.open) sides.push({ a: w.a, c: w.c, n, drawn: o.drawn }); return run; };
      const left = edge(p, q, [-o.uy, o.ux]), right = edge(s, r, [o.uy, -o.ux]); edge(p, s, [o.ux, o.uy]); edge(q, r, [-o.ux, -o.uy]);
      if (!o.drawn && left.length && left.length === right.length) left.forEach((l, i) => roofs.push([l[0], l[1], right[i][1], right[i][0]]));
      if (left.length || right.length) at.push(o.a, o.b, along(o.a, o.b, 0.5));
    });
    return { sides, roofs, at };
  };
  // Each walkway's outline on the ground, made wider by pad.
  SC.passRings = (map, pad = 0) => boxes(map).map((o) => { const p = (u, v) => [o.a[0] + o.ux * u - o.uy * v, o.a[1] + o.uy * u + o.ux * v]; return [p(-OVER, -o.r - pad), p(o.L + OVER, -o.r - pad), p(o.L + OVER, o.r + pad), p(-OVER, o.r + pad)]; });

  // Last repairs to the ground, once every part of campus has had its say.
  const { city } = globalThis.CAMPUSES || {};
  // The mall's street trees stand in the planted strips beside its lanes, not in them. from: [x, y] now, to: where the strip is.
  if (city && city.moreTrees) for (const t of city.moreTrees) if (t[1] > 1008 && t[1] < 1178) { if (t[0] > 738 && t[0] < 739.5) t[0] += 5.9; for (const at of [1012, 1046.5]) if (Math.abs(t[1] - at) < 0.1 && (t[0] === 777.5 || Math.abs(t[0] - 744.4) < 0.1)) t[1] += 3.2; }
})((globalThis.SC = globalThis.SC || {}));
