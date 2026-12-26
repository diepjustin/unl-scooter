// The shape of the ground, from real survey heights on a 10 m grid. Everything that stands on campus asks this for its height.
(function (SC) {
  'use strict';
  // Chance that comes out the same every time, for the same seed.
  SC.rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  SC.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // The box round some points: west, north, east, south.
  SC.bounds = (ps) => {
    const b = [1e9, 1e9, -1e9, -1e9];
    for (const [x, y] of ps) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
    return b;
  };
  SC.makeLand = function (map) {
    const { nx, ny, step, v, x: x0, y: y0, far } = map.land, clamp = SC.clamp, x1 = x0 + (nx - 1) * step, y1 = y0 + (ny - 1) * step;
    const at = (i, j) => v[clamp(j, 0, ny - 1) * nx + clamp(i, 0, nx - 1)] / 100;
    // Each cell is two triangles, split the same way as the drawn ground, so feet and wheels sit exactly on it.
    function near(x, y) {
      const X = clamp((x - x0) / step, 0, nx - 1.0001), Y = clamp((y - y0) / step, 0, ny - 1.0001), i = X | 0, j = Y | 0, fx = X - i, fy = Y - j, b = at(i + 1, j), c = at(i, j + 1);
      if (fx + fy <= 1) { const a = at(i, j); return a + (b - a) * fx + (c - a) * fy; }
      const d = at(i + 1, j + 1); return d + (c - d) * (1 - fx) + (b - d) * (1 - fy);
    }
    function away(x, y) {
      const X = clamp((x - far.x) / far.step, 0, far.nx - 1.0001), mid = far.y + ((far.ny - 1) * far.step) / 2, Y = clamp((mid + (y - mid) / 1.3214 - far.y) / far.step, 0, far.ny - 1.0001), i = X | 0, j = Y | 0, fx = X - i, fy = Y - j, h = (a, b) => far.v[b * far.nx + a] / 100;
      return (h(i, j) * (1 - fx) + h(i + 1, j) * fx) * (1 - fy) + (h(i, j + 1) * (1 - fx) + h(i + 1, j + 1) * fx) * fy;
    }
    // Past the close survey a coarser one takes over, eased in so there is no step where they meet.
    function height(x, y) {
      const cx = clamp(x, x0, x1), cy = clamp(y, y0, y1), d = Math.hypot(x - cx, y - cy); if (!d) return near(x, y);
      return away(x, y) + (near(cx, cy) - away(cx, cy)) * Math.max(0, 1 - d / 160);
    }
    const tilt = (x, y) => [(height(x + 6, y) - height(x - 6, y)) / 12, (height(x, y + 6) - height(x, y - 6)) / 12];
    const normal = (x, y) => { const [a, b] = tilt(x, y), m = Math.hypot(a, 1, b); return [-a / m, 1 / m, -b / m]; };
    // Rise per metre when heading one way: 0.05 is a 5% climb.
    const grade = (x, y, dir) => { const [a, b] = tilt(x, y); return a * Math.cos(dir) + b * Math.sin(dir); };
    return { nx, ny, step, x0, y0, x1, y1, far, height, normal, grade };
  };
  // What people and wheels stand on. That is the land, except on a building site, where dirt is piled on it. slope is its grade there.
  SC.standOn = function (land, map) {
    const { height, grade } = land, site = map.raise ? map.raise(land) : null; if (!site) return Object.assign(land, { stand: height, slope: grade, site });
    const B = site.box, up = (x, y) => (x > B[0] && y > B[1] && x < B[2] && y < B[3] ? site.stand(x, y) : null), stand = (x, y) => up(x, y) ?? height(x, y);
    const slope = (x, y, dir) => { const h = up(x, y); if (h === null) return grade(x, y, dir); const c = Math.cos(dir), s = Math.sin(dir); return ((up(x + c, y + s) ?? h) - (up(x - c, y - s) ?? h)) / 2; };
    return Object.assign(land, { stand, slope, site });
  };
})((globalThis.SC = globalThis.SC || {}));
