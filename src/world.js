// The physical campus: what you are riding on, what you bump into, how to get there.
(function (SC) {
  'use strict';
  const GRASS = 0, PATH = 1, ROAD = 2, STEPS = 3, WATER = 4, WALL = 5, TURF = 6;
  // Top cruising speed in metres per second on each surface.
  const PACE = { [GRASS]: 8.5, [PATH]: 14, [ROAD]: 18, [STEPS]: 6, [WATER]: 3, [WALL]: 3, [TURF]: 9.5 };
  const CELL = 2, SEG = 16, REACH = 0.85;

  SC.SURF = { GRASS, PATH, ROAD, STEPS, WATER, WALL, TURF };
  SC.PACE = PACE;
  SC.FOOT = 4.6; // walking a scooter, in a hurry
  SC.angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  SC.makeWorld = function (map) {
    if (SC.easeCorners) SC.easeCorners(map);
    const land = SC.standOn(SC.makeLand(map), map), [X0, Y0, X1, Y1] = map.box, W = X1 - X0, H = Y1 - Y0, grid = new Uint8Array(W * H), ground = grid, mine = new Uint8Array(W * H), EDGE = map.edge;

    function fill(rings, code, grid = ground) {
      const b = SC.bounds(rings[0]);
      for (let y = Math.max(0, Math.floor(b[1] - Y0)); y < Math.min(H, b[3] - Y0); y++) {
        const cy = y + Y0 + 0.5, xs = [];
        for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
          const [ax, ay] = r[i], [bx, by] = r[j];
          if (ay > cy !== by > cy) xs.push(((bx - ax) * (cy - ay)) / (by - ay) + ax - X0);
        }
        xs.sort((p, q) => p - q);
        for (let k = 0; k + 1 < xs.length; k += 2)
          for (let x = Math.max(0, Math.round(xs[k])); x < Math.min(W, Math.round(xs[k + 1])); x++) grid[y * W + x] = code;
      }
    }
    function stroke(p, w, code) {
      const r = Math.max(0.8, w / 2);
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0] - X0, ay = p[i - 1][1] - Y0, bx = p[i][0] - X0, by = p[i][1] - Y0, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
        const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r)), x1 = Math.min(W - 1, Math.max(ax, bx) + r);
        const y0 = Math.max(0, Math.floor(Math.min(ay, by) - r)), y1 = Math.min(H - 1, Math.max(ay, by) + r);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const t = SC.clamp(((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L, 0, 1);
          const ex = ax + dx * t - x - 0.5, ey = ay + dy * t - y - 0.5;
          if (ex * ex + ey * ey <= r * r) grid[y * W + x] = code;
        }
      }
    }
    const lay = { field: TURF, pitch: TURF, parking: ROAD, plaza: PATH, court: PATH, paved: PATH, bricks: PATH, bluestone: PATH, pebble: PATH };
    for (const a of map.areas) if (lay[a.k]) fill([a.p], lay[a.k]);
    for (const k of ['path', 'steps', 'service', 'road', 'cross'])
      for (const w of map.ways) if (w.k === k) stroke(w.p, w.w, k === 'steps' ? STEPS : k === 'path' || k === 'cross' || w.dirt ? PATH : ROAD);
    for (const a of map.areas) if (a.k === 'water') fill([a.p], WATER);
    for (const b of map.buildings) fill([b.o, ...b.i], WALL);
    for (const p of SC.passRings(map, 0.5)) fill([p], PATH); // up to the walls, whatever the grid rounds to

    const at = (x, y) => Math.floor(y - Y0) * W + Math.floor(x - X0), surface = (x, y) => (x < X0 || y < Y0 || x >= X1 || y >= Y1 ? WALL : grid[at(x, y)]);
    // The border runs along the far kerbs of the streets round campus. The player stops there; everyone else goes on past it.
    fill([EDGE], 1, mine);
    const inside = (x, y) => x >= X0 && y >= Y0 && x < X1 && y < Y1 && mine[at(x, y)] === 1;
    function edgeNear(x, y) {
      let best = null, bd = 1e9;
      EDGE.forEach(([ax, ay], i) => { const [bx, by] = EDGE[(i + 1) % EDGE.length], dx = bx - ax, dy = by - ay, t = SC.clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1), qx = ax + dx * t, qy = ay + dy * t, d = Math.hypot(qx - x, qy - y); if (d < bd) { bd = d; best = [qx, qy, d]; } });
      return best;
    }

    // Wall segments and round obstacles, bucketed so each step only checks what is near.
    const bw = 4096, buckets = new Map();
    const put = (x0, y0, x1, y1, it) => {
      for (let j = Math.floor(y0 / SEG); j <= Math.floor(y1 / SEG); j++)
        for (let i = Math.floor(x0 / SEG); i <= Math.floor(x1 / SEG); i++) {
          const k = j * bw + i;
          if (!buckets.has(k)) buckets.set(k, []);
          buckets.get(k).push(it);
        }
    };
    const line = (a, c) => put(Math.min(a[0], c[0]) - 2, Math.min(a[1], c[1]) - 2, Math.max(a[0], c[0]) + 2, Math.max(a[1], c[1]) + 2, { a, c });
    const wall = (ps) => ps.forEach((p, i) => { for (const s of SC.cutWall(map, p, ps[(i + 1) % ps.length])) if (!s.open) line(s.a, s.c); });
    const post = (x, y, r) => put(x - r - 2, y - r - 2, x + r + 2, y + r + 2, { x, y, r });
    for (const b of map.buildings) { [b.o, ...b.i].forEach(wall); for (const s of SC.tunnels(map, b).sides) line(s.a, s.c); }
    for (const a of map.areas) if (a.k === 'water') wall(a.p);
    const SIZE = { tower: 3, mammoth: 2, notebook: 2, sculpture: 1.2, flag: 0.4, tractor: 2.2, dish: 1 };
    for (const m of map.marks) if (m.posts) for (const [x, y, r] of m.posts) post(m.x + x, m.y + y, r); else if (SIZE[m.k]) post(m.x, m.y, SIZE[m.k]);

    // Parked cars are solid, a round bumper at each end.
    const parked = SC.parkCars(map, surface);
    for (const c of parked.cars) for (const o of [-1.3, 0, 1.3]) post(c.x + Math.cos(c.dir) * o, c.y + Math.sin(c.dir) * o, 0.95);

    // The real trees, from trees-data.js.
    const rand = SC.rng(1869), trees = [];
    const plant = (x, y, r, kind, h) => { const v = map.vista; if (v && x > v[0] && y > v[1] && x < v[2] && y < v[3]) return; trees.push({ x, y, r, kind, h, t: rand() }); post(x, y, 0.4); };
    const spots = [...map.dests, ...map.homes, ...map.marks];
    // A tree gives way only to a car parked right against its trunk.
    const carAt = new Map(), square = (x, y) => Math.floor(x / 2) * 8192 + Math.floor(y / 2);
    for (const c of parked.cars) for (const o of [-1.4, 0, 1.4]) { const p = [c.x + Math.cos(c.dir) * o, c.y + Math.sin(c.dir) * o], k = square(...p); if (!carAt.has(k)) carAt.set(k, []); carAt.get(k).push(p); }
    const byCar = (x, y) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of carAt.get(square(x + i * 2, y + j * 2)) || []) if (Math.hypot(p[0] - x, p[1] - y) < 1.7) return true; return false; };
    const list = SC.TREES[map.id];
    for (let i = 0; i < list.length; i += 5) {
      let x = list[i], y = list[i + 1];
      // A trunk mapped a step onto a path or into a wall moves to the nearest grass.
      if (surface(x, y) !== GRASS) { let hit = 0; for (let d = 1; d <= 3 && !hit; d++) for (let a = 0; a < 8 && !hit; a++) if (surface(x + Math.cos(a * 0.785) * d, y + Math.sin(a * 0.785) * d) === GRASS) { x += Math.cos(a * 0.785) * d; y += Math.sin(a * 0.785) * d; hit = 1; } if (!hit) continue; }
      if (SC.inBoxes(map.noTrees, x, y) || byCar(x, y) || spots.some((s) => Math.hypot(s.x - x, s.y - y) < 4)) continue;
      plant(x, y, list[i + 3], SC.TREE_NAMES[list[i + 2]], list[i + 4]);
    }
    // A tree placed by hand gives way to one the survey already has there.
    const found = trees.slice(); for (const [x, y, kind, r, h] of map.moreTrees || []) if (surface(x, y) !== WALL && !found.some((t) => Math.abs(t.x - x) < 3.5 && Math.abs(t.y - y) < 3.5)) plant(x, y, r, kind, h);
    for (const [x, y, r] of map.solids || []) post(x, y, r);
    // Nothing low grows up through a walk or a street. The map keeps the answer, so this is worked out once.
    if (map.plants && !map.weeded) {
      const cells = new Map(), at = (x, y) => Math.floor(x / 8) * 4096 + Math.floor(y / 8);
      for (const w of map.ways) if (w.k === 'path' || w.k === 'road') for (let i = 1; i < w.p.length; i++) { const [a, b] = [w.p[i - 1], w.p[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8) || 1; for (let k = 0; k <= n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, y = a[1] + ((b[1] - a[1]) * k) / n, c = at(x, y); if (!cells.has(c)) cells.set(c, []); cells.get(c).push(x, y, w.w / 2 - 0.2); } }
      const onWay = (x, y) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const c = cells.get(at(x + i * 8, y + j * 8)) || []; for (let k = 0; k < c.length; k += 3) if (Math.abs(c[k] - x) < c[k + 2] && Math.hypot(c[k] - x, c[k + 1] - y) < c[k + 2]) return true; } return false; };
      map.plants = map.plants.filter(([x, y]) => !onWay(x, y)); map.weeded = true;
    }

    // Where trees stand in a group on a campus lawn, their mulch joins into one bed with shrubs, grasses or low flowers in it.
    const beds = [], under = [], joined = new Map(), cellOf = (t) => ((t.x / 12) | 0) * 4096 + ((t.y / 12) | 0);
    for (const t of trees) if (surface(t.x, t.y) === GRASS && inside(t.x, t.y)) { const k = cellOf(t); if (!joined.has(k)) joined.set(k, []); joined.get(k).push(t); }
    const turf = (x, y, d) => surface(x, y) === GRASS && [0, 1.571, 3.142, 4.712].every((a) => surface(x + Math.cos(a) * d, y + Math.sin(a) * d) === GRASS), clear = (x, y) => turf(x, y, 1.6) && !SC.inBoxes(map.noTrees, x, y) && !spots.some((s) => Math.hypot(s.x - x, s.y - y) < 5);
    for (const group of joined.values()) for (let i = 0; i < group.length; i++) for (let j = i + 1; j < group.length; j++) {
      const a = group[i], b = group[j], L = Math.hypot(a.x - b.x, a.y - b.y); if (L > 10 || L < 2 || (a.t * 31) % 1 > 0.7) continue;
      const n = Math.ceil(L / 1.4), way = Array.from({ length: n + 1 }, (_, q) => [a.x + ((b.x - a.x) * q) / n, a.y + ((b.y - a.y) * q) / n]); if (!way.every(([x, y]) => clear(x, y))) continue;
      beds.push([[a.x, a.y], [b.x, b.y]]); const kind = ['shrub', 'shrub', 'prairie', 'juniper', 'flowers'][((a.t * 613) | 0) % 5], ux = (b.x - a.x) / L, uy = (b.y - a.y) / L;
      for (let d = 1; d < L - 0.7; d += 0.95) for (const s of [-0.75, 0.75]) if (rand() < 0.8) { const q = 0.8 + rand() * 0.4, x = a.x + ux * d - uy * s * q, y = a.y + uy * d + ux * s * q, [r, h] = { shrub: [0.85, 1.1], prairie: [0.6, 0.95], juniper: [1.05, 0.6], flowers: [0.55, 0.5] }[kind]; under.push({ x, y, kind, r: r * q, h: h * q, t: a.t }); }
    }

    // The Pedestrian Priority Zone at a point, if any. Riders must get off and walk there.
    const zoneAt = (x, y) => map.zones.find(({ b }) => x > b[0] && y > b[1] && x < b[2] && y < b[3]) || null;

    const near = (x, y) => buckets.get(Math.floor(y / SEG) * bw + Math.floor(x / SEG)) || [];
    // Push a circle out of anything solid. Returns the summed push direction, or null. `post` is true if all it met was small and round.
    // way: the way a rider faces. A ride is long and narrow, so a pole at your elbow is further off than one at your front wheel.
    function collide(o, r, free, way) {
      let hx = 0, hy = 0, hit = false, post = true; const wx = way === undefined ? 0 : Math.cos(way), wy = way === undefined ? 0 : Math.sin(way);
      // Loose things first and walls last, so a car can never shove you through a wall.
      const all = near(o.x, o.y);
      for (const walls of [false, true]) for (const s of all) {
        if (!!s.a !== walls) continue;
        let qx = s.x, qy = s.y, rr = r + (s.r || 0);
        if (s.a) {
          const dx = s.c[0] - s.a[0], dy = s.c[1] - s.a[1];
          const t = SC.clamp(((o.x - s.a[0]) * dx + (o.y - s.a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          qx = s.a[0] + dx * t; qy = s.a[1] + dy * t;
        }
        const ex = o.x - qx, ey = o.y - qy; if (ex * ex + ey * ey > rr * rr * 1.001) continue; const d = Math.hypot(ex, ey);
        if (d >= rr || d < 1e-6) continue;
        if (way !== undefined && !s.a && s.r < 1.2) { rr = s.r + r * (0.62 + 0.38 * Math.abs(ex * wx + ey * wy) / d); if (d >= rr) continue; } else post = false;
        const nx = ex / d, ny = ey / d;
        o.x = qx + nx * rr; o.y = qy + ny * rr; hx += nx; hy += ny; hit = true;
      }
      if (!free && !inside(o.x, o.y)) { const [qx, qy, d] = edgeNear(o.x, o.y); if (d > 0.01) { hx += (qx - o.x) / d; hy += (qy - o.y) / d; } o.x = qx; o.y = qy; hit = true; post = false; }
      if (!hit) return null;
      const m = Math.hypot(hx, hy) || 1;
      return { x: hx / m, y: hy / m, post };
    }

    // Could somebody walk or ride straight from one point to another, past every wall, trunk and parked car?
    const bare = { x: 0, y: 0 };
    function free(x0, y0, x1, y1, r = 0.42) {
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.5);
      for (let i = 1; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n; if (surface(x, y) === WALL) return false; if (Math.hypot(x - x0, y - y0) < 0.5) continue; bare.x = x; bare.y = y; collide(bare, r, true); if (Math.hypot(bare.x - x, bare.y - y) > 0.12) return false; }
      return true;
    }
    // Is this a marked crossing? It is laid like a path, but it belongs to the street.
    const stripes = map.ways.filter((w) => w.k === 'cross').flatMap((w) => w.p.slice(1).map((q, i) => [...w.p[i], ...q, w.w / 2 + 0.7]));
    const crossing = (x, y) => stripes.some(([x0, y0, x1, y1, r]) => { if (x < Math.min(x0, x1) - r || x > Math.max(x0, x1) + r || y < Math.min(y0, y1) - r || y > Math.max(y0, y1) + r) return false; const dx = x1 - x0, dy = y1 - y0, t = SC.clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x0 + dx * t - x, y0 + dy * t - y) < r; });
    // Is anything small and round, such as a trunk, a pole or a parked car, within r of here?
    const postBy = (x, y, r) => near(x, y).some((s) => !s.a && s.r < 1.2 && Math.hypot(s.x - x, s.y - y) < s.r + r);
    // Did a short move cross a wall? In a tight corner one wall can push you through another.
    function crossed(x0, y0, x1, y1) {
      for (const s of near(x1, y1)) if (s.a) { const [px, py] = s.a, [qx, qy] = s.c, side = (x, y) => (qx - px) * (y - py) - (qy - py) * (x - px), from = (x, y) => (x1 - x0) * (y - y0) - (y1 - y0) * (x - x0); if (side(x0, y0) * side(x1, y1) < 0 && from(px, py) * from(qx, qy) < 0) return true; }
      return false;
    }

    // Walking and driving networks, joined where mapped lines share a point.
    function network(kinds, minW, least) {
      const nodes = new Map();
      const at = ([x, y]) => { const k = x + ',' + y; if (!nodes.has(k)) nodes.set(k, { x, y, to: [] }); return nodes.get(k); };
      for (const w of map.ways) {
        if (!kinds.includes(w.k) || w.w < minW) continue;
        for (let i = 1; i < w.p.length; i++) {
          const a = at(w.p[i - 1]), b = at(w.p[i]), n = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 2);
          let ok = a !== b;
          for (let s = 0; s <= n && ok; s++) ok = surface(a.x + ((b.x - a.x) * s) / n, a.y + ((b.y - a.y) * s) / n) !== WALL;
          if (!ok) continue;
          a.to.push({ n: b, w: w.w, d: w.d, k: w.k }); if (!w.d || !kinds.includes('road')) b.to.push({ n: a, w: w.w, d: w.d, k: w.k });
        }
      }
      // Leave out scraps of path that join nothing: whoever starts there can only pace up and down.
      const list = [...nodes.values()].filter((n) => n.to.length), seen = new Set(), keep = [];
      for (const n of list) {
        if (seen.has(n)) continue; const group = [n]; let long = 0; seen.add(n);
        for (const q of group) for (const e of q.to) { long += Math.hypot(e.n.x - q.x, e.n.y - q.y) / 2; if (!seen.has(e.n)) { seen.add(e.n); group.push(e.n); } }
        if (long >= least) keep.push(...group);
      }
      return keep.filter((n) => n.to.length); // the far end of a one-way street leads nowhere
    }
    const world = { map, land, surface, inside, edgeNear, zoneAt, collide, crossed, crossing, postBy, free, trees, beds, under, parked, post, walks: network(['path', 'cross', 'steps'], 0, 120), roads: network(['road'], 8, 0) };
    world.things = SC.furnish(world);

    // Route solver on a 2 m grid. Costs are in units of UNIT seconds.
    const nw = Math.ceil(W / CELL), nh = Math.ceil(H / CELL), cost = new Uint8Array(nw * nh), rides = cost;
    // Where cars park, taken or not: the way there goes round, unless there is no other.
    const bays = new Uint8Array(nw * nh); for (const c of [...parked.cars, ...parked.stalls]) { const ux = Math.cos(c.dir), uy = Math.sin(c.dir); for (let j = Math.max(0, Math.floor((c.y - 5 - Y0) / CELL)); j <= Math.min(nh - 1, (c.y + 5 - Y0) / CELL); j++) for (let i = Math.max(0, Math.floor((c.x - 5 - X0) / CELL)); i <= Math.min(nw - 1, (c.x + 5 - X0) / CELL); i++) { const dx = X0 + (i + 0.5) * CELL - c.x, dy = Y0 + (j + 0.5) * CELL - c.y; if (Math.abs(dx * ux + dy * uy) < 3 && Math.abs(-dx * uy + dy * ux) < 1.9) bays[j * nw + i] = 1; } }
    // Is anything solid within reach of here?
    const tight = (x, y) => { for (const s of near(x, y)) { let qx = s.x, qy = s.y; const rr = REACH + (s.r || 0); if (s.a) { const dx = s.c[0] - s.a[0], dy = s.c[1] - s.a[1], t = SC.clamp(((x - s.a[0]) * dx + (y - s.a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); qx = s.a[0] + dx * t; qy = s.a[1] + dy * t; } const ex = x - qx, ey = y - qy; if (ex * ex + ey * ey > rr * rr * 1.001) continue; const d = Math.hypot(ex, ey); if (d < rr && d >= 1e-6) return true; } return false; };
    const UNIT = CELL / PACE[PATH] / 10, mx = (i) => X0 + (i + 0.5) * CELL, my = (j) => Y0 + (j + 0.5) * CELL;
    for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) {
      const p = { x: mx(i), y: my(j) }, s = surface(p.x, p.y);
      if (s === WALL || s === WATER || !inside(p.x, p.y)) continue;
      if (tight(p.x, p.y)) continue;
      cost[j * nw + i] = Math.min(255, Math.round((10 * PACE[PATH]) / Math.min(PACE[s], zoneAt(p.x, p.y) ? SC.FOOT : 99)) * (bays[j * nw + i] ? 3 : 1));
    }
    // People on foot keep to the paths and cut across grass, but stay out of the streets.
    const LEGS = { [GRASS]: 12, [PATH]: 10, [ROAD]: 24, [STEPS]: 11, [TURF]: 13 }; let legs = null;
    const onFoot = () => (legs = legs || cost.map((c, k) => (c ? (LEGS[surface(mx(k % nw), my((k / nw) | 0))] || 30) * (bays[k] ? 3 : 1) : 0)));
    const STEP = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    function cellAt(x, y, f, plain) {
      const ci = Math.floor((x - X0) / CELL), cj = Math.floor((y - Y0) / CELL);
      let best = -1, bd = 1e9;
      for (let j = cj - 4; j <= cj + 4; j++) for (let i = ci - 4; i <= ci + 4; i++) {
        if (i < 0 || j < 0 || i >= nw || j >= nh || !cost[j * nw + i] || (f && f[j * nw + i] < 0)) continue;
        const d = Math.hypot(mx(i) - x, my(j) - y);
        if (d < bd && (!plain || free(x, y, mx(i), my(j)))) { bd = d; best = j * nw + i; }
      }
      return best;
    }
    // Riding time from every cell to (x, y).
    function field(x, y, walking) {
      const cost = walking ? onFoot() : rides;
      const dist = new Int32Array(nw * nh).fill(-1), best = new Int32Array(nw * nh).fill(1e9);
      const start = cellAt(x, y), N = 64, q = Array.from({ length: N }, () => []);
      if (start < 0) return dist;
      best[start] = 0; q[0].push(start);
      for (let d = 0, left = 1; left > 0; d++) {
        const list = q[d % N]; q[d % N] = []; left -= list.length;
        for (const c of list) {
          if (dist[c] >= 0 || best[c] !== d) continue;
          dist[c] = d;
          const i = c % nw, j = (c / nw) | 0;
          for (let k = 0; k < 8; k++) {
            const [sx, sy] = STEP[k], n = (j + sy) * nw + i + sx;
            if (!cost[n] || dist[n] >= 0 || (k > 3 && (!cost[c + sx] || !cost[c + sy * nw]))) continue;
            const v = d + Math.round(((cost[c] + cost[n]) / 2) * (k > 3 ? 1.414 : 1));
            if (v < best[n]) { best[n] = v; q[v % N].push(n); left++; }
          }
        }
      }
      return dist;
    }
    const seconds = (f, x, y) => { const c = cellAt(x, y, f); return c < 0 || f[c] < 0 ? Infinity : f[c] * UNIT; };
    // Points along the best route from (x, y), one per grid cell.
    function route(f, x, y, max = 1e9) {
      let c = cellAt(x, y, f, true); if (c < 0) c = cellAt(x, y, f); const out = []; // begin where you can get to in a straight line, not behind a wall or a parked car
      if (c >= 0 && f[c] > 0) out.push([mx(c % nw), my((c / nw) | 0)]);
      while (c >= 0 && f[c] > 0 && out.length < max) {
        let b = -1, bv = f[c]; const i = c % nw, j = (c / nw) | 0;
        for (let k = 0; k < 8; k++) {
          const [sx, sy] = STEP[k], n = (j + sy) * nw + i + sx;
          if (!cost[n] || f[n] < 0 || (k > 3 && (!cost[c + sx] || !cost[c + sy * nw]))) continue;
          if (f[n] < bv) { bv = f[n]; b = n; }
        }
        if (b < 0) break;
        c = b; out.push([mx(c % nw), my((c / nw) | 0)]);
      }
      return out;
    }

    return Object.assign(world, { field, seconds, route });
  };
})((globalThis.SC = globalThis.SC || {}));
