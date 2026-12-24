// Is it fair: near misses, hits, crossings, crowds, and never being left stuck. Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// Everything the page loads, in the same order, but for the screens and the camera.
globalThis.THREE ??= {};
for (const [, f] of readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/src="src\/([^"]+)\.js"/g)) if (!/^(ui|main|view)$/.test(f)) await import(`../src/${f}.js`);
const { SC, CAMPUSES } = globalThis, CITY = CAMPUSES.city, BOTH = Object.values(CAMPUSES), DT = 1 / 60, cos = Math.cos, sin = Math.sin;
const empty = (g) => { Object.assign(g.traffic, { wantPeds: 0, wantCars: 0, wantRiders: 0 }); for (const k of ['peds', 'cars', 'riders']) g.traffic[k].length = 0; };
const roam = (kind = 'scooter') => { const g = SC.makeGame(CITY, 4); g.freeRoam(CITY.homes[0].n, kind); empty(g); return g; };
const person = (x, y, dir = 0) => ({ x, y, a: { x, y }, b: { x: x + 40, y, to: [] }, w: 1, side: 0, dir, pace: 0, step: 0, vx: 0, vy: 0, hop: 0, hopX: 0, hopY: 0, down: 0, calm: 0, wait: 0, phone: true });
// Ride east along the walk at y 846, passing somebody `gap` metres to the side at `v` metres a second.
const pass = (g, p, v, gap = 1.2) => { const { me } = g; Object.assign(me, { x: p.x - 3, y: p.y - gap, dir: 0, v, vx: v, vy: 0, down: 0, safe: 0, wobble: 0 }); const was = g.roam.close; for (let i = 0; i < 80; i++) { me.v = me.vx = v; me.vy = me.dir = 0; g.step(DT, { steer: 0, gas: 0.5 }); } return g.roam.close - was; };

test('Free Roam: a near miss must be near, fast and in the open, and the same person pays only once', () => {
  let g = roam(), p = person(690, 846.6); g.traffic.peds.push(p); assert.equal(pass(g, p, 9), 1);
  for (let k = 0; k < 4; k++) { for (let i = 0; i < 60 * 7; i++) { Object.assign(g.me, { x: 720, y: 846, v: 0, vx: 0, vy: 0 }); g.step(DT, { steer: 0, gas: 0 }); } Object.assign(p, { x: 690, y: 846.6, hop: 0 }); assert.equal(pass(g, p, 9), 0, 'riding round and round somebody is not worth anything'); }
  g = roam(); p = person(690, 846.6); g.traffic.peds.push(p); assert.equal(pass(g, p, 5), 0, 'crawling past'); g = roam(); p = person(690, 847); g.traffic.peds.push(p); assert.equal(pass(g, p, 9, 2.4), 0, 'miles away');
  // Side by side with a rider or a car going the same way is not a near miss either.
  g = roam(); assert.equal(g.near({ x: g.me.x, y: g.me.y }, 0, 0), false); Object.assign(g.me, { vx: 9, vy: 0 }); assert.equal(g.near({ x: g.me.x, y: g.me.y }, 8, 0), false); assert.equal(g.near({ x: g.me.x, y: g.me.y }, 0, 0), true);
  // The other side of a wall.
  let walls = 0; for (const b of CITY.buildings.slice(0, 60)) { const [a, c] = b.o, L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 8) continue; const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2, nx = -(c[1] - a[1]) / L, ny = (c[0] - a[0]) / L; if (!g.world.crossed(mx + nx * 0.6, my + ny * 0.6, mx - nx * 0.6, my - ny * 0.6)) continue; walls++; Object.assign(g.me, { x: mx + nx * 0.6, y: my + ny * 0.6 }); assert.equal(g.near({ x: mx - nx * 0.6, y: my - ny * 0.6 }, 0, 0), false); }
  assert.ok(walls > 20, `${walls}`);
});

test('Free Roam: whoever you hit talks to you, whatever you ride, and then you ride on', () => {
  for (const map of BOTH) for (const kind of Object.keys(SC.RIDES)) for (const how of ['help', 'sorry', 'leave']) {
    const g = SC.makeGame(map, 4), { me } = g, met = []; g.freeRoam(map.homes[0].n, kind); empty(g);
    const run = (n, inp = { steer: 0, gas: 0 }) => { for (let i = 0; i < n; i++) g.step(DT, inp); }, bump = () => { empty(g); const p = person(me.x + cos(me.dir) * 0.8, me.y + sin(me.dir) * 0.8); g.traffic.peds.push(p); Object.assign(me, { v: 9, vx: cos(me.dir) * 9, vy: sin(me.dir) * 9, safe: 0, down: 0 }); run(1); return p; };
    const was = g.roam.score, p = bump(), s = g.scene; assert.equal(s?.phase, 'choose', kind); assert.ok(s.cast.say && s.place); assert.equal(g.roam.hits, 1); assert.ok(g.roam.score < was); met.push(s.cast.id);
    // Nothing else goes on while you decide, and no clock runs.
    const at = [me.x, me.y], cost = g.roam.score; g.errand = { to: map.dests[0], limit: 60, left: 60, pays: 300, hits: 0 }; g.swap(); assert.equal(g.kind, kind); assert.equal(g.warp({ x: me.x, y: me.y, dir: 0 }), false); run(120, { steer: 1, gas: 1 });
    assert.deepEqual([me.x, me.y], at); assert.ok(p.down > 0); assert.equal(g.roam.score, cost); assert.equal(g.errand.left, 60); assert.ok(g.scene);
    g.choose(how); run(4); assert.equal(g.errand.left > 59.9, true); if (how === 'help') { run(60 * 4); assert.equal(g.errand.left, 60, 'nor while you help'); } g.errand = null; run(60 * 9); assert.equal(g.scene, null); assert.equal(g.mode, 'ride'); assert.equal(g.hits[0].how, how); run(40, { steer: 0, gas: 1 }); assert.ok(me.v > 1, `${kind}: riding again`);
    // It never runs out of people, and the same one does not come straight back.
    if (kind === 'scooter' && how === 'leave') { for (let i = 0; i < 60; i++) { Object.assign(me, { x: at[0], y: at[1] }); bump(); assert.ok(g.scene, `hit ${i + 2}`); assert.ok(!met.slice(-6).includes(g.scene.cast.id)); met.push(g.scene.cast.id); g.choose('leave'); } assert.ok(new Set(met).size > 12); }
    bump(); g.finish(); assert.equal(g.scene, null); assert.equal(g.mode, 'report');
  }
});

test('Free Roam: saying sorry wins back some of the points a hit cost, helping wins back more, and riding off nothing', () => {
  for (const best of [0, 4]) {
    const back = {}; for (const how of ['help', 'sorry', 'leave']) {
      const g = roam(), { me } = g; for (let i = 0; i < best; i++) g.pass('rider', 0.5); const was = g.roam.score, p = person(me.x + cos(me.dir) * 0.8, me.y + sin(me.dir) * 0.8); g.traffic.peds.push(p); Object.assign(me, { v: 9, vx: cos(me.dir) * 9, vy: sin(me.dir) * 9, safe: 0, down: 0 }); g.step(DT, { steer: 0, gas: 0 });
      const cost = was - g.roam.score, c = g.choices().find((q) => q.how === how); assert.ok(cost >= 300); assert.ok(!/second|time/i.test(c.cost), c.cost); if (how !== 'leave') assert.ok(c.cost.includes(c.back.toLocaleString()), c.cost);
      g.events.length = 0; g.choose(how); back[how] = g.roam.score - (was - cost); assert.equal(back[how], c.back); assert.deepEqual(g.events.filter((e) => e.type === 'amends').map((e) => e.points), c.back ? [c.back] : []);
      g.choose(how); for (let i = 0; g.scene && i < 900; i++) g.step(DT, { steer: 0, gas: 0 }); assert.equal(g.roam.score, was - cost + c.back, 'only once'); assert.ok(g.roam.score < was, 'a hit never pays');
    }
    assert.ok(back.help > back.sorry && back.sorry > 0 && back.leave === 0, JSON.stringify(back));
  }
  const week = SC.makeGame(CITY, 4); week.newWeek(undefined, 'wheels'); assert.equal(week.choices()[0].cost, 'About 7 seconds', 'on the way to class it is still time');
});

test('Free Roam: any hit costs more than the best near miss of the ride has paid', () => {
  for (const kind of Object.keys(SC.RIDES)) for (const who of ['ped', 'rider', 'car']) {
    const g = roam(kind); for (let i = 0; i < 6; i++) g.pass('rider', 0.5); const best = g.roam.top; assert.ok(best >= 600); g.roam.chain = 0; const was = g.roam.score; g.bump(who); assert.ok(was - g.roam.score > best, `${kind} ${who}: ${was - g.roam.score} for a hit, ${best} for a near miss`);
  }
});

for (const [map, x, y] of [[CITY, 612, 548], [CAMPUSES.east, 712, 345]]) test(`${map.name}: at a busy crossing cars never overlap or wait for ages, and riders keep off them`, () => {
  const g = SC.makeGame(map, 3), { me, traffic: T } = g; g.newWeek(undefined, 'foot'); g.go(); Object.assign(me, { x, y }); Object.assign(T, { wantPeds: 90, wantCars: 11, wantRiders: 9 }); T.reset(me);
  const ends = (c) => [-1.9, 0, 1.9].map((k) => [c.x + cos(c.dir) * k, c.y + sin(c.dir) * k]); let cars = 0, over = 0, on = 0, longest = 0, waits = 0, far = 0, close = 0, people = 0; const lanes = map.ways.filter((q) => q.k === 'road').flatMap((q) => q.p.slice(1).map((b, i) => [q.p[i], b, q.w / 2])), seen = new Set();
  const kerb = (p) => Math.min(...lanes.map(([a, b, r]) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = SC.clamp(((p.x - a[0]) * dx + (p.y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(a[0] + dx * t - p.x, a[1] + dy * t - p.y) - r; }));
  for (let i = 0; i < 60 * 240; i++) {
    T.step(DT, me, 70, false); if (i % 10) continue;
    for (const c of T.cars) { cars++; longest = Math.max(longest, c.stuck); for (const o of T.cars) if (o !== c && ends(o).some(([a, b]) => T.touches(c, a, b, 0.3))) over++; for (const r of T.riders) if (T.touches(c, r.x, r.y, 0)) on++; }
    for (const p of T.peds) if (p.kerb && p.wait > 0 && !seen.has(p.kerb)) { seen.add(p.kerb); waits++; if (kerb(p) > 2.2) far++; }
    const near = T.peds.filter((p) => !(p.down > 0) && Math.hypot(p.x - me.x, p.y - me.y) < 34); people += near.length; near.forEach((p, a) => { for (let b = a + 1; b < near.length; b++) if (Math.hypot(near[b].x - p.x, near[b].y - p.y) < 0.36) close++; });
  }
  assert.ok(cars > 2000, `${cars}`); assert.ok(over <= cars * 0.002, `${over} overlaps in ${cars}`); assert.ok(on <= 3, `${on} riders on cars`); assert.ok(longest < 25, `a car waited ${longest.toFixed(0)} s`);
  assert.ok(waits > 5 && far <= waits * 0.1, `${far} of ${waits} stopped well short of the kerb`); assert.ok(close < people * 0.002, `${close} brushed through each other in ${people}`);
});

test('a scene nobody answers ends with the class, and the week goes on', () => {
  for (const style of ['wheels', 'foot']) {
    const g = SC.makeGame(CITY, 5); g.newWeek(undefined, style); g.go(); empty(g); g.me.safe = 0;
    if (style === 'foot') g.traffic.addRider([[g.me.x - 0.5, g.me.y], [g.me.x + 30, g.me.y]], 0, 'scooter'); else { Object.assign(g.me, { v: 9, vx: cos(g.me.dir) * 9, vy: sin(g.me.dir) * 9 }); g.traffic.peds.push(person(g.me.x + cos(g.me.dir) * 0.8, g.me.y + sin(g.me.dir) * 0.8)); }
    g.step(DT, { steer: 0, gas: 0 }); assert.equal(g.scene?.phase, 'choose', style); const p = g.scene.ped;
    for (let i = 0; g.mode === 'ride' && i < 60 * 200; i++) { g.step(DT, { steer: 0, gas: 0 }); if (style === 'wheels' && g.scene) assert.ok(p.down > 0, 'they do not wander off in the middle of it'); }
    assert.equal(g.mode, 'arrived', style); assert.equal(g.scene, null); assert.equal(g.hits.length, 1); assert.equal(g.results.at(-1).missed, true); g.next(); assert.equal(g.mode, 'brief'); g.go(); for (let i = 0; i < 120; i++) g.step(DT, g.pilot()); assert.ok(g.me.v > 2);
  }
});

test('when a rider hits you, the two of you face each other to talk, and you go on the way you were heading', () => {
  for (const from of [Math.PI, 0.4, -1.6]) {
    const g = SC.makeGame(CITY, 5), { me } = g; g.newWeek(undefined, 'foot'); g.go(); empty(g); Object.assign(me, { x: 690, y: 846, dir: 0, safe: 0 }); const r = g.traffic.addRider([[me.x + cos(from) * 0.6, me.y + sin(from) * 0.6], [me.x - cos(from) * 9, me.y - sin(from) * 9]], 0, 'scooter'); r.polite = false;
    for (let i = 0; !g.scene && i < 60; i++) g.step(DT, { steer: 0, gas: 0 }); assert.equal(g.scene?.type, 'struck', `from ${from}`); const way = me.dir; g.choose('talk'); const off = (o, q) => Math.abs(SC.angle(Math.atan2(q.y - o.y, q.x - o.x) - o.dir)); let was = me.dir;
    for (let i = 0; i < 40; i++) { g.step(DT, { steer: 0, gas: 0 }); assert.ok(Math.abs(SC.angle(me.dir - was)) < 0.13, 'they turn, they do not snap'); was = me.dir; } assert.ok(off(me, r) < 0.1 && off(r, me) < 0.1, `${off(me, r)} ${off(r, me)}`);
    while (g.scene) g.step(DT, { steer: 0, gas: 0 }); assert.ok(Math.abs(SC.angle(me.dir - way)) < 0.01);
  }
});

for (const map of BOTH) test(`${map.name}: whatever has happened to you, you can always get to class`, () => {
  const r = SC.rng(12), solid = map === CITY ? [[417, 700], [576, 565], [709.4, 740.5], [903.5, 299.3], [549.8, 610.3], [776, 317.1], [523, 593.6], [485.1, 575.3], [347, 760.1]] : [];
  for (const style of ['wheels', 'foot']) {
    const g = SC.makeGame(map, 6), { me, world: w } = g; g.newWeek(undefined, style); g.go(); empty(g); const cars = w.parked.cars.filter((c) => w.inside(c.x, c.y)); let n = 0;
    for (let k = 0; k < 45; k++) {
      const c = cars[(r() * cars.length) | 0], s = r() < 0.5 ? 1 : -1, o = k < solid.length ? { x: solid[k][0], y: solid[k][1] } : { x: c.x - sin(c.dir) * 1.6 * s, y: c.y + cos(c.dir) * 1.6 * s }; for (let i = 0; i < 6; i++) w.collide(o, 0.6); if (w.surface(o.x, o.y) === SC.SURF.WALL || !w.inside(o.x, o.y) || !Number.isFinite(w.seconds(g.field, o.x, o.y))) continue;
      Object.assign(me, { ...o, dir: r() * 6.28, v: 0, vx: 0, vy: 0, down: 0, safe: 9, pin: 0 }); const was = w.seconds(g.field, me.x, me.y); g.path = w.route(g.field, me.x, me.y); n++;
      for (let i = 0; i < 60 * 9 && g.mode === 'ride'; i++) { g.left = 50; g.step(DT, g.pilot()); } if (g.mode === 'arrived') { g.mode = 'ride'; continue; } assert.ok(w.seconds(g.field, me.x, me.y) < Math.max(3, was - (style === 'foot' ? 0.5 : 2)), `${style}: held at ${me.x.toFixed(1)},${me.y.toFixed(1)}, from ${o.x.toFixed(1)},${o.y.toFixed(1)}`);
    }
    assert.ok(n > 20, `${n}`);
  }
});

for (const map of BOTH) for (const style of ['wheels', 'foot', 'roam']) test(`${map.name}, ${style}: after two minutes of wild riding everything still works`, () => {
  const g = SC.makeGame(map, 21), { me } = g, r = SC.rng(5); if (style === 'roam') g.freeRoam(map.homes[0].n, 'board', 'snow'); else { g.newWeek(undefined, style); g.day = 4; g.startDay(); g.go(); } let inp = { steer: 0, gas: 1 }, down = 0;
  for (let i = 0; i < 60 * 120; i++) { if (i % 40 === 0) inp = { steer: r() * 2 - 1, gas: r() < 0.8 ? 1 : -1, boost: r() < 0.6 }; if (style !== 'roam') g.left = 50; if (g.mode === 'arrived') { g.next(); if (g.mode !== 'brief') break; g.go(); } if (g.scene?.phase === 'choose' && r() < 0.02) g.choose(g.choices()[(r() * 3) | 0].how); if (r() < 0.01) { g.dodge(r() - 0.5); g.bell(); } g.step(DT, inp); g.events.length = 0; down = me.down > 0 ? down + DT : 0; assert.ok(down < 6, 'on the ground too long'); assert.ok([me.x, me.y, me.dir, me.v, me.vx].every(Number.isFinite)); }
  if (style !== 'roam') { for (let i = 0; g.mode === 'ride' && i < 60 * 200; i++) { g.left = 50; if (g.scene?.phase === 'choose') g.choose(style === 'foot' ? 'wave' : 'leave'); g.step(DT, g.pilot()); } assert.notEqual(g.mode, 'ride', 'reached the class'); } else { const x = me.x, y = me.y, d = map.dests[2], f = g.world.field(d.x, d.y); for (let i = 0; i < 60 * 12; i++) { if (i % 15 === 0) g.path = g.world.route(f, me.x, me.y); g.step(DT, g.pilot()); } assert.ok(Math.hypot(me.x - x, me.y - y) > 15); }
});

for (const map of BOTH) test(`${map.name}: the way there keeps off parked cars and the stalls they stand in`, () => {
  const g = SC.makeGame(map, 3), w = g.world, bays = [...w.parked.cars, ...w.parked.stalls]; let all = 0, inside = 0;
  for (const d of map.dests) { const f = w.field(d.x, d.y); for (const h of map.homes) for (const [x, y] of w.route(f, h.x, h.y)) { all++; if (bays.some((c) => Math.abs(c.x - x) < 4 && Math.abs(c.y - y) < 4 && Math.abs((x - c.x) * cos(c.dir) + (y - c.y) * sin(c.dir)) < 2.5 && Math.abs(-(x - c.x) * sin(c.dir) + (y - c.y) * cos(c.dir)) < 1.35)) inside++; } }
  assert.ok(all > 1000 && inside < all * 0.001, `${inside} of ${all}`);
});

test('riding over a marked crossing is not riding on a sidewalk', () => {
  const g = SC.makeGame(CITY, 5), { me, world: w } = g, ride = (x, y, dir) => { empty(g); Object.assign(me, { x, y, dir, v: 6, vx: cos(dir) * 6, vy: sin(dir) * 6, off: false, safe: 9 }); const was = { ...g.rules }; g.left = 50; g.step(DT, { steer: 0, gas: 0.5 }); return [g.rules.side - was.side, g.rules.street - was.street]; };
  g.newWeek(); g.go(); let n = 0;
  for (const q of CITY.ways) if (q.k === 'cross') { const [a, b] = q.p, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; if (!w.inside(x, y) || w.zoneAt(x, y) || w.surface(x, y) !== SC.SURF.PATH) continue; const [side, street] = ride(x, y, Math.atan2(b[1] - a[1], b[0] - a[0])); assert.ok(side === 0 && street > 0, `${x},${y}`); if (++n > 30) break; }
  assert.ok(n > 10, `${n}`); assert.ok(ride(640, 872, 0)[0] >= 0); let walks = 0; for (const q of CITY.ways) if (q.k === 'path') { const [x, y] = q.p[0]; if (w.surface(x, y) === SC.SURF.PATH && w.inside(x, y) && !w.crossing(x, y) && ride(x, y, 0)[0] > 0) walks++; } assert.ok(walks > 50, `${walks}`);
});

test('after a crash passers-by go round the two of you, and one or two stop to look', () => {
  let close = 0, all = 0, look = 0; for (const [x, y] of [[714, 122], [690, 846], [738, 640]]) for (let k = 0; k < 3; k++) {
    const g = SC.makeGame(CITY, 10 + k), { me, traffic: T } = g; g.newWeek(undefined, 'wheels'); g.go(); Object.assign(me, { x, y, dir: k }); T.reset(me); T.wantPeds = 80; for (let i = 0; i < 300; i++) T.step(DT, me, 70, false);
    const p = person(x + cos(k) * 0.8, y + sin(k) * 0.8); T.peds.push(p); Object.assign(me, { x, y, dir: k, v: 8, vx: cos(k) * 8, vy: sin(k) * 8, safe: 0 }); g.step(DT, { steer: 0, gas: 0 }); if (!g.scene) continue; const s = g.scene, seen = new Set();
    for (let i = 0; i < 60 * 12 && g.scene; i++) { if (i === 150) g.choose('help'); g.step(DT, { steer: 0, gas: 0 }); for (const q of T.peds) if (q !== s.ped) { if (q.gawk) seen.add(q); if (i > 150) { all++; if (Math.min(Math.hypot(q.x - me.x, q.y - me.y), Math.hypot(q.x - s.ped.x, q.y - s.ped.y)) < 0.8) close++; } } } assert.ok(seen.size <= 2); look += seen.size;
    for (let i = 0; i < 90; i++) g.step(DT, { steer: 0, gas: 0 }); assert.ok(!T.peds.some((q) => q.gawk), 'and then they walk on');
  }
  assert.ok(all > 5000 && close < all * 0.002, `${close} of ${all}`); assert.ok(look > 0);
});

for (const map of BOTH) for (const style of ['wheels', 'foot']) test(`${map.name}, ${style}: the week starts gently, ends tight, and can always be made without hurrying`, () => {
  // The same walk or ride on every day of the week: how much time does each class allow for it?
  const give = [], g = SC.makeGame(map, 9); g.newWeek(undefined, style); for (let i = 0; i < 10; i++) { if (g.mode === 'arrived') g.next(); if (i !== 6 || style === 'foot') give.push((g.limit - 5) / g.par); g.go(); g.left = -30; g.step(DT, { steer: 0, gas: 0 }); }
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length; assert.ok(mean(give.slice(0, 2)) > mean(give.slice(-2)) + (style === 'foot' ? 0.01 : 0.3), give.map((v) => v.toFixed(2)).join(' '));
  // Somebody who keeps to the route, with nobody in the way, has time in hand for every class.
  let least = 9; for (let k = 0; k < 2; k++) { const h = SC.makeGame(map, 30 + k); h.newWeek(undefined, style); for (let i = 0; i < 10; i++) { h.go(); empty(h); h.traffic.riders.length = 0; for (let n = 0; h.mode === 'ride' && n < 60 * 200; n++) { h.traffic.riders.length = 0; h.step(DT, h.pilot()); } const r = h.results.at(-1); assert.ok(!r.late, `class ${i + 1}: ${r.spare} s`); least = Math.min(least, r.spare); h.next(); } } assert.ok(least >= 3, `${least} s in hand`);
});
