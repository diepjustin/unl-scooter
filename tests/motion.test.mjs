// How it moves: what riders bump into, and how everybody else walks, rides and drives. Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// Everything the page loads, in the same order, but for the screens and the camera.
globalThis.THREE ??= {};
for (const [, f] of readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/src="src\/([^"]+)\.js"/g)) if (!/^(ui|main|view)$/.test(f)) await import(`../src/${f}.js`);
const { SC, CAMPUSES } = globalThis, CITY = CAMPUSES.city, BOTH = Object.values(CAMPUSES), DT = 1 / 60, WALL = SC.SURF.WALL;
const alone = (g) => { Object.assign(g.traffic, { wantPeds: 0, wantCars: 0, wantRiders: 0 }); for (const k of ['peds', 'cars', 'riders']) g.traffic[k].length = 0; };
const roam = (map, seed, crowd) => { const g = SC.makeGame(map, seed); g.freeRoam(map.homes[0].n, 'scooter'); if (!crowd) alone(g); return g; };
const clear = (w, x0, y0, x1, y1) => { for (let i = 1, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); i < n; i++) if (w.surface(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n) === WALL) return false; return true; };

test('riding straight along the edge of a walk never ends against a litter bin', () => {
  const g = roam(CITY, 4), { me } = g;
  for (let y = 843; y < 849; y += 0.25) {
    Object.assign(me, { x: 560, y, dir: 0, v: 0, vx: 0, vy: 0, down: 0, safe: 0 }); let t = 0;
    while (me.x < 640 && t++ < 60 * 14) g.step(DT, { steer: 0, gas: 1 });
    assert.ok(me.x >= 640, `from ${y.toFixed(1)}: stopped at ${me.x.toFixed(1)},${me.y.toFixed(1)}`);
  }
});

for (const map of BOTH) test(`${map.name}: benches, bins, lamps, racks and trunks turn you aside, they do not hold you`, () => {
  const g = roam(map, 4), { me, world: w } = g, all = [...Object.values(w.things).flat(), ...w.trees].filter((q) => Number.isFinite(q.x) && w.inside(q.x, q.y)); let tried = 0;
  for (let i = 0; i < all.length; i += 23) for (const a of [0, 1.7, 3.3]) {
    const q = all[i], x = q.x - Math.cos(a) * 7, y = q.y - Math.sin(a) * 7; if (!w.inside(x, y) || [0, 1, 2, 3, 4, 5].some((k) => !w.inside(q.x + Math.cos(k) * 9, q.y + Math.sin(k) * 9)) || !clear(w, x, y, q.x + Math.cos(a) * 6, q.y + Math.sin(a) * 6) || !w.inside(q.x + Math.cos(a) * 6, q.y + Math.sin(a) * 6) || [w.surface(x, y), w.surface(q.x, q.y)].includes(SC.SURF.WATER)) continue;
    const o = { x, y }; if (w.collide(o, 0.7)) continue;
    Object.assign(me, { x, y, dir: a, v: 0, vx: 0, vy: 0, down: 0, safe: 9 }); let still = 0; tried++;
    for (let t = 0; t < 60 * 5; t++) { const bx = me.x, by = me.y; g.step(DT, { steer: 0, gas: 1 }); if (Math.hypot(me.x - q.x, me.y - q.y) > 3) { still = 0; continue; } still = Math.hypot(me.x - bx, me.y - by) < 0.004 && me.down <= 0 ? still + 1 : 0; assert.ok(still < 60, `held at ${me.x.toFixed(1)},${me.y.toFixed(1)}`); }
  }
  assert.ok(tried > 60, `${tried} tried`);
});

test('a glancing blow on a long wall slides you along it at a riding pace', () => {
  const g = roam(CITY, 4), { me, world: w } = g; let tried = 0;
  for (const b of CITY.buildings) for (let i = 0; i < b.o.length && tried < 40; i++) {
    const p = b.o[i], q = b.o[(i + 1) % b.o.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 45) continue;
    const ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, s = [1, -1].find((k) => w.surface(p[0] + ux * 5 - uy * k * 4, p[1] + uy * 5 + ux * k * 4) !== WALL); if (!s) continue;
    const at = (f, d) => [p[0] + ux * f - uy * s * d, p[1] + uy * f + ux * s * d]; let ok = true; for (let f = 3; f < 42; f += 1) for (const d of [1.2, 2.2, 3.2]) { const [x, y] = at(f, d), o = { x, y }; if (w.surface(x, y) !== SC.SURF.PATH && w.surface(x, y) !== SC.SURF.GRASS || w.collide(o, 0.8)) ok = false; } if (!ok) continue;
    const [x, y] = at(4, 2.4), a = Math.atan2(uy - ux * s * 0.36, ux + uy * s * 0.36); Object.assign(me, { x, y, dir: a, v: 8, vx: Math.cos(a) * 8, vy: Math.sin(a) * 8, down: 0, safe: 9 }); tried++;
    for (let t = 0; t < 120; t++) g.step(DT, { steer: 0, gas: 1 }); const far = (me.x - x) * ux + (me.y - y) * uy; assert.ok(far > 15, `only ${far.toFixed(1)} m in two seconds along the wall at ${x | 0},${y | 0}`);
  }
  assert.ok(tried > 3, `${tried} walls`);
});

test('the way to class is known wherever you stand, and the arrow never points through a building', () => {
  for (const map of BOTH) {
    const g = SC.makeGame(map, 3), { me, world: w } = g, r = SC.rng(8), [x0, y0, x1, y1] = SC.bounds(map.edge); g.newWeek(); g.go(); alone(g); let n = 0;
    for (let i = 0; i < 400; i++) {
      const o = { x: x0 + r() * (x1 - x0), y: y0 + r() * (y1 - y0) }; if (!w.inside(o.x, o.y) || [WALL, SC.SURF.WATER].includes(w.surface(o.x, o.y)) || w.collide(o, 0.6)) continue;
      if (!w.route(g.field, o.x, o.y).length && Math.hypot(o.x - g.dest().x, o.y - g.dest().y) > 9) continue; // a closed courtyard
      Object.assign(me, o); g.path = w.route(g.field, me.x, me.y); assert.ok(Number.isFinite(w.seconds(g.field, me.x, me.y)), `${me.x | 0},${me.y | 0}`); if (g.path.length < 14) continue;
      const [x, y] = g.ahead(); n++; if (Math.hypot(x - me.x, y - me.y) > 5) assert.ok(clear(w, me.x, me.y, x, y), `from ${me.x | 0},${me.y | 0} to ${x | 0},${y | 0}`);
    }
    assert.ok(n > 60);
  }
});

for (const map of BOTH) test(`${map.name}: nobody walks through a car, a wall or anybody else, and nobody appears or vanishes in plain sight`, () => {
  const g = roam(map, 6, true), { me, world: w, traffic: T } = g, r = SC.rng(2), far = { peds: 100, riders: 100, cars: 150 }; let seen = new Map(), people = 0, touch = 0, incar = 0, pops = [], field = null;
  const visible = (o, d) => { const dx = o.x - me.x, dy = o.y - me.y, L = Math.hypot(dx, dy); return L < d && dx * Math.cos(me.dir) + dy * Math.sin(me.dir) > 0.8 * L && clear(w, me.x, me.y, o.x, o.y); };
  for (let i = 0; i < 60 * 150; i++) {
    if (i % 1500 === 0) { const d = map.dests[(r() * map.dests.length) | 0]; field = w.field(d.x, d.y); } if (i % 15 === 0) g.path = w.route(field, me.x, me.y);
    g.step(DT, g.pilot()); g.events.length = 0; const now = new Map(); for (const k of Object.keys(far)) for (const o of T[k]) now.set(o, { k, x: o.x, y: o.y });
    if (i > 60) { for (const [o, q] of now) if (!seen.has(o) && visible(o, far[q.k])) pops.push(`${q.k} came`); for (const [o, q] of seen) if (!now.has(o) && visible(q, far[q.k])) pops.push(`${q.k} went`); } seen = now;
    if (i % 20) continue; const near = T.peds.filter((p) => !(p.down > 0) && Math.hypot(p.x - me.x, p.y - me.y) < 34);
    near.forEach((p, a) => { people++; for (let b = a + 1; b < near.length; b++) if (Math.hypot(near[b].x - p.x, near[b].y - p.y) < 0.4) touch++; for (const c of T.cars) if (c.v < 0.3 && T.touches(c, p.x, p.y, 0.05)) incar++; const o = { x: p.x, y: p.y }; w.collide(o, 0.2, true); assert.ok(Math.hypot(o.x - p.x, o.y - p.y) < 0.2, `inside something at ${p.x | 0},${p.y | 0}`); });
  }
  assert.ok(people > 2000, `${people}`); assert.ok(touch < people * 0.004, `${touch} overlaps in ${people}`); assert.ok(incar < people * 0.002, `${incar} inside stopped cars`); assert.ok(pops.length <= 3, pops.join(', '));
});

test('somebody looking up waits at the kerb for a car, and crosses once it has gone', () => {
  const g = roam(CITY, 5), { world: w, traffic: T, me } = g; let from = null, e = null;
  for (const n of w.walks) for (const q of n.to) if (!e && q.k === 'cross' && w.inside(n.x, n.y) && Math.hypot(q.n.x - n.x, q.n.y - n.y) > 7) { const b = n.to.find((o) => o.k === 'path' && Math.hypot(o.n.x - n.x, o.n.y - n.y) > 3); if (b) { from = b.n; e = { a: n, b: q.n }; } } assert.ok(e);
  const run = (car) => {
    Object.assign(me, { x: e.a.x + 25, y: e.a.y + 25, v: 0, vx: 0, vy: 0, safe: 9 }); T.peds.length = T.cars.length = 0; const L = Math.hypot(e.b.x - e.a.x, e.b.y - e.a.y), ux = (e.b.x - e.a.x) / L, uy = (e.b.y - e.a.y) / L, d = Math.hypot(e.a.x - from.x, e.a.y - from.y);
    const only = { to: [{ n: e.b, w: 2.8, k: 'cross' }], x: e.a.x, y: e.a.y }, p = { x: e.a.x - ((e.a.x - from.x) / d) * 1.2, y: e.a.y - ((e.a.y - from.y) / d) * 1.2, a: from, b: only, w: 2.8, side: 0, dir: Math.atan2(uy, ux), pace: 1.5, step: 0, vx: 0, vy: 0, hop: 0, down: 0, calm: 0, wait: 0, phone: false }; T.peds.push(p);
    for (let i = 0; i < 60 * 5; i++) {
      if (car) { const t = ((i % 75) / 60) * 9 - 15, mx = e.a.x + (ux * L) / 2, my = e.a.y + (uy * L) / 2; T.cars[0] = { x: mx - uy * t, y: my + ux * t, dir: Math.atan2(ux, -uy), v: 9, top: 9.4, a: only, b: { x: mx - uy * 400, y: my + ux * 400, to: [] }, e: { w: 9 }, lane: 1, stuck: 0 }; }
      T.step(DT, me, 70, false); T.riders.length = 0;
    }
    // How far they are from the edge of the nearest street: less than nothing is out in it.
    return Math.min(...CITY.ways.filter((q) => q.k === 'road').flatMap((q) => q.p.slice(1).map((c, i) => { const [ax, ay] = q.p[i], dx = c[0] - ax, dy = c[1] - ay, t = SC.clamp(((p.x - ax) * dx + (p.y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(ax + dx * t - p.x, ay + dy * t - p.y) - q.w / 2; })));
  };
  const quiet = run(false), busy = run(true); assert.ok(quiet < -1, `an empty street is crossed: ${quiet.toFixed(1)}`); assert.ok(busy > 0 && busy < 2.5, `at a busy one they stand at the kerb: ${busy.toFixed(1)}`);
});

test('a rider at the end of a route carries on instead of vanishing', () => {
  const g = roam(CITY, 5), { world: w, traffic: T, me } = g; Object.assign(me, { x: 690, y: 560, dir: 0 }); const r = T.addRider([[700, 560], [712, 560]], 0, 'scooter'); r.v = 8;
  for (let i = 0; i < 60 * 4; i++) { T.step(DT, me, 70, true); if (!T.riders.includes(r)) assert.ok(Math.hypot(r.x - me.x, r.y - me.y) > 100 || !clear(w, me.x, me.y, r.x, r.y) || (r.x - me.x) < 0.5 * Math.hypot(r.x - me.x, r.y - me.y), `gone at ${r.x | 0},${r.y | 0}`); }
});

test('a bell moves people out of the way on their own two feet', () => {
  const g = roam(CITY, 5), { traffic: T, me } = g; Object.assign(me, { x: 690, y: 846, dir: 0, v: 8, vx: 8, vy: 0 });
  const p = { x: 704, y: 846.2, a: { x: 690, y: 846, to: [] }, b: { x: 760, y: 846, to: [] }, w: 6, side: 0, dir: 0, pace: 1.4, step: 0, vx: 1.4, vy: 0, hop: 0, down: 0, calm: 0, wait: 0, phone: false }; T.peds.push(p); g.bell(); const s = p.step;
  for (let i = 0; i < 45; i++) T.step(DT, { ...me, vx: 0, vy: 0 }, 70, true); assert.ok(p.y > 847.2, `${p.y}`); assert.ok(p.step - s > 3, 'feet move'); assert.ok(p.heard > 0);
});

test('Free Roam: a longer errand pays more, and nothing comes round twice in a row', () => {
  const g = roam(CITY, 9), { me } = g, had = [];
  for (let n = 0; n < 60 * 400; n++) {
    if (g.errand) { const e = g.errand; if (had.at(-1) !== e) { assert.ok(!had.slice(-3).some((o) => o.to.n === e.to.n || o.load === e.load), e.load); assert.ok(e.pays >= 300 && e.pays <= 600); had.push(e); } Object.assign(me, { x: e.to.x, y: e.to.y }); } else if (g.offers.length) { const o = g.offers[0]; Object.assign(me, { x: o.x + (n % 40 < 20 ? (n % 2) * 6 : 0), y: o.y }); }
    g.step(DT, { steer: 0, gas: 0 });
  }
  assert.ok(had.length > 40, `${had.length}`); const by = had.slice().sort((a, b) => a.limit - b.limit); assert.ok(by.at(-1).pays > by[0].pays + 100);
});

for (const map of BOTH) test(`${map.name}: no pocket between a wall and a trunk or a post can hold you, for any of them`, () => {
  const g = roam(map, 4), { me, world: w } = g, walls = map.buildings.flatMap((b) => b.o.map((a, i) => [a, b.o[(i + 1) % b.o.length]])), { cos, sin } = Math;
  const gap = (q) => Math.min(...walls.map(([a, c]) => { const dx = c[0] - a[0], dy = c[1] - a[1], t = SC.clamp(((q.x - a[0]) * dx + (q.y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(a[0] + dx * t - q.x, a[1] + dy * t - q.y); }));
  // Everything that stands within reach of a wall, ridden at from eight sides with the way forward held down.
  const all = [...Object.values(w.things).flat(), ...w.trees].filter((q) => Number.isFinite(q.x) && w.inside(q.x, q.y) && gap(q) < 2.8); let tried = 0;
  const go = (x, y, a, v) => { alone(g); Object.assign(me, { x, y, dir: a, v, vx: cos(a) * v, vy: sin(a) * v, down: 0, safe: 9, pin: 0, thin: 0, out: null, wedge: null }); let still = 0; for (let t = 0; t < 240 && Math.hypot(me.x - x, me.y - y) < 7; t++) { const bx = me.x, by = me.y; g.step(DT, { steer: 0, gas: 1 }); still = Math.hypot(me.x - bx, me.y - by) < 0.004 && me.down <= 0 && w.postBy(me.x, me.y, 1.6) ? still + 1 : 0; assert.ok(still < 100, `held at ${me.x.toFixed(1)},${me.y.toFixed(1)}`); } };
  for (const q of all) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2, x = q.x - cos(a) * 3.2, y = q.y - sin(a) * 3.2; if (!w.inside(x, y) || [WALL, SC.SURF.WATER].includes(w.surface(x, y)) || w.collide({ x, y }, 0.62) || !w.free(x, y, q.x - cos(a) * 1.4, q.y - sin(a) * 1.4)) continue; tried++; go(x, y, a, 5); }
  assert.ok(tried > 500, `${tried} tried`);
  // The one that was found by hand, between a crab apple and a wall: from there every way you face leads out.
  if (map === CITY) for (let k = 0; k < 24; k++) { go(286.7, 797.1, k * 0.262, 0); assert.ok(Math.hypot(me.x - 286.7, me.y - 797.1) > 3, `facing ${k * 15} degrees`); }
});
