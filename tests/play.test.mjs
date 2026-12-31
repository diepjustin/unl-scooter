// Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
for (const f of ['campus-data', 'east-data', 'land', 'landmarks', 'changes', 'areas', 'area-core-north', 'area-north', 'area-north-halls', 'area-north-core', 'area-north-hawks', 'area-north-vine', 'area-north-plant', 'area-ec-west', 'area-arts-west', 'area-greek', 'area-greek2', 'area-city-gaps', 'area-stadium', 'area-stadium-ground', 'area-stadium-site', 'area-stadium-more', 'area-haymarket', 'area-details-city', 'area-details-east', 'area-east-edge', 'area-core-south', 'area-core-south2', 'area-core-more', 'area-icons', 'area-icons2', 'area-doors', 'area-life', 'area-stadium-way', 'area-link', 'area-ec-east', 'area-ec-more', 'area-ec-edge', 'area-ec-icons', 'area-ec-icons2', 'passages', 'car-shapes', 'vehicles', 'furniture', 'trees-data', 'trees-data-east', 'world', 'traffic', 'story', 'story-foot', 'folk', 'cast', 'foot', 'errands', 'today', 'roam', 'game']) await import(`../src/${f}.js`);
const { SC, CAMPUSES } = globalThis, CAMPUS = CAMPUSES.city, BOTH = Object.values(CAMPUSES);
const DT = 1 / 60;

for (const map of BOTH) test(`${map.name}: every classroom can be reached from every dorm and classroom`, () => {
  const w = SC.makeWorld(map), all = [...map.dests, ...map.homes];
  for (const a of all) {
    const f = w.field(a.x, a.y);
    for (const b of all) assert.ok(Number.isFinite(w.seconds(f, b.x, b.y)), `${b.label} to ${a.label}`);
  }
});

for (const map of BOTH) test(`${map.name}: nothing solid can be ridden through`, () => {
  const g = SC.makeGame(map, 5); g.newWeek(); g.go(); g.traffic.wantPeds = g.traffic.wantCars = 0;
  const r = SC.rng(9); let inp = { x: 1, y: 0 };
  for (let i = 0; i < 60 * 240; i++) {
    if (i % 90 === 0) { const a = r() * 6.28; inp = { x: Math.cos(a), y: Math.sin(a), boost: r() < 0.5 }; }
    g.battery = 100; g.left = 30; g.mode = 'ride'; g.step(DT, inp);
    assert.notEqual(g.world.surface(g.me.x, g.me.y), SC.SURF.WALL, `inside a wall at ${g.me.x},${g.me.y}`);
  }
});

for (const map of BOTH) test(`${map.name}: a steady rider who never swerves can still make it to class`, () => {
  const tally = SC.DAYS.map(() => [0, 0, 0, 0]);
  for (let seed = 1; seed <= 6; seed++) {
    const g = SC.makeGame(map, seed);
    for (g.day = 0; g.day < 5; g.day++) {
      g.startDay();
      for (g.leg = 0; g.leg < g.PER_DAY; g.leg++) {
        g.setLeg(); g.mode = 'brief'; g.go(); g.hits = [];
        for (let i = 0; g.mode === 'ride' && i < 60 * 200; i++) { if (g.scene) g.choose('leave'); g.step(DT, g.pilot()); }
        assert.equal(g.mode, 'arrived');
        const r = g.results.at(-1), t = tally[r.day];
        t[0]++; if (r.late) t[1]++; t[2] += r.spare; t[3] += g.hits.length;
      }
    }
  }
  tally.forEach(([n, late, spare, hits], i) => console.log(`${SC.DAYS[i].name}: ${late}/${n} late, ${(spare / n).toFixed(1)}s to spare, ${(hits / n).toFixed(1)} people hit per ride`));
  assert.ok(tally[0][1] <= 2, 'Monday should be gentle');
  assert.ok(tally.every(([n, late]) => late <= n / 2), 'no day should be mostly unwinnable');
});

for (const map of BOTH) test(`On Foot, ${map.name}: someone who never dodges gets hit sometimes, and can still make it`, () => {
  const tally = SC.DAYS.map(() => [0, 0, 0, 0, 0]);
  for (let seed = 1; seed <= 5; seed++) {
    const g = SC.makeGame(map, seed); g.newWeek(map.homes[seed % map.homes.length].n, 'foot');
    for (let k = 0; k < 10; k++) {
      assert.ok(g.walk && g.limit > 15 && g.limit < 130, `${g.limit} s`); const was = g.rules.hit; g.go(); g.hits = [];
      for (let i = 0; g.mode === 'ride' && i < 60 * 220; i++) { if (g.scene?.phase === 'choose') g.choose('wave'); g.step(DT, g.pilot()); assert.equal(g.me.off, false); }
      assert.equal(g.mode, 'arrived'); const r = g.results.at(-1), t = tally[r.day]; t[0]++; t[1] += r.late; t[2] += r.spare; t[3] += g.rules.hit - was; t[4] += g.limit; g.next();
    }
  }
  tally.forEach(([n, late, spare, hit, lim], i) => console.log(`On foot, ${SC.DAYS[i].name}: ${late}/${n} late, ${(spare / n).toFixed(1)} of ${(lim / n).toFixed(0)}s to spare, hit ${(hit / n).toFixed(1)} times`));
  const hits = tally.reduce((s, t) => s + t[3], 0) / 50; assert.ok(hits > 0.3 && hits < 3, `${hits} hits a class`);
  assert.ok(tally.every(([n, late]) => late <= n / 2), 'no day should be mostly unwinnable');
});

test('On Foot: every rider can hit you once, and what you say is remembered', () => {
  for (const how of ['talk', 'report', 'wave']) for (const kind of ['scooter', 'bike', 'skates']) {
    const g = SC.makeGame(CAMPUS, 5); g.newWeek(undefined, 'foot'); g.go(); g.me.safe = 0; g.traffic.wantRiders = 0; g.traffic.riders.length = 0;
    const { x, y } = g.me, r = g.traffic.addRider([[x - 0.5, y], [x + 30, y]], 0, kind); g.step(DT, { x: 0, y: 0 });
    assert.equal(g.scene?.type, 'struck'); assert.equal(g.scene.cast.kind, kind); assert.ok(r.stop); const { id } = g.scene.cast, before = g.left;
    for (let i = 0; i < 60; i++) g.step(DT, { x: 0, y: 0 }); assert.ok(before - g.left > 0.9);
    g.choose(how); for (let i = 0; g.scene && i < 600; i++) g.step(DT, { x: 0, y: 0 });
    assert.equal(g.scene, null); assert.deepEqual([g.hits[0].id, g.hits[0].how], [id, how]); assert.ok(SC.footEpilogue(g.hits[0]) && SC.RIDERS[id][how]);
    g.day = 1; g.leg = 0; assert.ok(SC.footMessages(g).some(([, t]) => t === SC.RIDERS[id].next[how])); assert.equal(g.watched(), how === 'report');
    const h = SC.makeGame(CAMPUS, 6); g.mode = 'brief'; h.load(JSON.parse(JSON.stringify(g.save()))); assert.equal(h.style, 'foot'); assert.equal(h.walk, true); assert.ok(SC.footEnding(h).title);
  }
});

test('On Foot: a sidestep gets you out of the way', () => {
  const run = (dodge) => {
    const g = SC.makeGame(CAMPUS, 5); g.newWeek(undefined, 'foot'); g.go(); g.traffic.wantRiders = g.traffic.wantPeds = g.traffic.wantCars = 0; g.traffic.reset(g.me);
    Object.assign(g.me, { x: 690, y: 560, dir: 0, safe: 0 }); const r = g.traffic.addRider([[675, 560], [720, 560]], 0, 'scooter'); r.sees = false;
    for (let i = 0; i < 240; i++) { if (dodge && Math.abs(r.x - g.me.x) < 5) { g.dodge(1); dodge = false; } g.step(DT, { x: 0, y: 0 }); if (g.scene) return 'hit'; }
    return g.rules.dodged ? 'dodged' : 'missed';
  };
  assert.equal(run(false), 'hit'); assert.equal(run(true), 'dodged');
});

test('hitting someone keeps the clock running until you choose, and they are remembered', () => {
  for (const how of ['help', 'sorry', 'leave']) {
    const g = SC.makeGame(CAMPUS, 11); g.newWeek(); g.day = 1; g.startDay(); g.go(); g.me.safe = 0;
    for (let i = 0; !g.scene && i < 60 * 60; i++) {
      const p = g.traffic.peds[0]; g.traffic.peds.length = 1;
      Object.assign(p, { x: g.me.x + Math.cos(g.me.dir) * 0.8, y: g.me.y + Math.sin(g.me.dir) * 0.8, down: 0 });
      if (g.me.v < 6) p.x += 40;
      g.step(DT, g.pilot());
    }
    assert.ok(g.scene, 'a fast collision should open a scene');
    const { name, id } = g.scene.cast, before = g.left;
    for (let i = 0; i < 60; i++) g.step(DT, { x: 0, y: 0 });
    assert.ok(before - g.left > 0.9, 'the clock should run during the scene');
    g.choose(how); for (let i = 0; g.scene && i < 600; i++) g.step(DT, { x: 0, y: 0 });
    assert.equal(g.scene, null); assert.deepEqual([g.hits[0].id, g.hits[0].how], [id, how]);
    g.day = 2; g.leg = 0; const from = SC.messages(g).map((m) => m[0]);
    assert.ok(from.includes(how === 'leave' ? 'Campus board' : name), `${how}: ${from}`);
  }
});

test('priority zones: walking is fine, riding is counted, and repeat trouble brings staff', () => {
  const g = SC.makeGame(CAMPUS, 2); g.newWeek(); g.go(); g.traffic.wantPeds = g.traffic.wantCars = 0; g.traffic.reset(g.me);
  const cross = (off) => { Object.assign(g.me, { x: 690, y: 832, dir: Math.PI, v: 0, vx: 0, vy: 0, down: 0 }); g.me.off = off; for (let i = 0; i < 180; i++) { g.left = 50; g.step(DT, { x: -1, y: 0 }); } const top = Math.hypot(g.me.vx, g.me.vy); g.me.x = 690; g.me.y = 560; g.step(DT, { x: 0, y: 0 }); return top; };
  assert.ok(cross(true) <= SC.FOOT + 0.1); assert.equal(g.rules.zone, 0);
  cross(false); assert.equal(g.rules.zone, 1); cross(false); cross(false); assert.equal(g.rules.zone, 3); assert.equal(g.watched(), true);
  g.patrol = true; cross(false); assert.equal(g.me.off, true, 'staff make you walk');
  const hit = (day) => ({ id: 'walt', name: 'Walt', day, leg: 0, how: 'leave', place: 'x' });
  g.rules.zone = 0; g.hits = [hit(0), hit(0)]; assert.equal(g.watched(), false); g.day = 1; assert.equal(g.watched(), true);
});

test('Free Roam: the game knows when you ride into a walk-only zone, and it costs nothing', () => {
  for (const map of Object.values(CAMPUSES)) for (const { b } of map.zones) {
    const g = SC.makeGame(map, 2); g.freeRoam(map.homes[0].n, 'scooter'); Object.assign(g.traffic, { wantPeds: 0, wantCars: 0, wantRiders: 0 }); g.traffic.reset(g.me);
    const at = (x, y) => { Object.assign(g.me, { x, y, v: 0, vx: 0, vy: 0 }); g.step(DT, { x: 0, y: 0 }); return g.zone; };
    assert.ok(at((b[0] + b[2]) / 2, (b[1] + b[3]) / 2), map.id); assert.equal(at((b[0] + b[2]) / 2, b[1] - 60), null); assert.equal(g.rules.zone, 0); assert.equal(g.roam.score, 0);
  }
});

test('passing closer than three feet is counted, and never rewarded', () => {
  const pass = (gap) => {
    const g = SC.makeGame(CAMPUS, 2); g.newWeek(); g.go(); g.traffic.wantPeds = 1; g.traffic.wantCars = 0; g.traffic.reset(g.me);
    Object.assign(g.me, { v: 9, vx: Math.cos(g.me.dir) * 9, vy: Math.sin(g.me.dir) * 9, safe: 0 }); g.battery = 50;
    Object.assign(g.traffic.peds[0], { x: g.me.x - Math.cos(g.me.dir) * 0.4 - Math.sin(g.me.dir) * gap, y: g.me.y - Math.sin(g.me.dir) * 0.4 + Math.cos(g.me.dir) * gap, calm: 0, hop: 0, down: 0 });
    g.step(DT, { x: Math.cos(g.me.dir), y: Math.sin(g.me.dir) }); return g;
  };
  assert.equal(pass(1.1).rules.close, 1); assert.ok(pass(1.1).battery < 51); assert.equal(pass(2).rules.close, 0);
});

test('the week always ends with an epilogue, and can be saved and resumed', () => {
  const g = SC.makeGame(CAMPUS, 3); g.newWeek();
  for (let i = 0; i < 10; i++) {
    assert.equal(g.walk, i === 6, 'only Thursday morning is on foot');
    for (const [from, text] of SC.messages(g)) assert.ok(from && text && !/undefined/.test(text));
    if (i === 4) { const h = SC.makeGame(CAMPUS, 4); h.load(JSON.parse(JSON.stringify(g.save()))); assert.equal(h.dest().n, g.dest().n); assert.equal(h.results.length, 4); }
    g.go(); g.left = -24.99; for (let k = 0; k < 30 && g.mode === 'ride'; k++) g.step(DT, { x: 0, y: 0 });
    assert.equal(g.results.at(-1).grade, 'F'); g.next();
  }
  assert.equal(g.mode, 'report'); assert.ok(SC.ending(g).title);
  g.newWeek(); assert.equal(g.results.length, 0);
});

for (const map of BOTH) test(`${map.name}: every morning starts from the hall you picked`, () => {
  for (const home of map.homes) {
    const g = SC.makeGame(map, 7), seen = new Set(); g.newWeek(home.n);
    for (let i = 0; i < 10; i++) {
      if (g.leg === 0 && !g.meet) assert.ok(Math.hypot(g.me.x - home.x, g.me.y - home.y) < 3, `${home.label}, ${SC.DAYS[g.day].name}`);
      if (g.meet && g.leg === 0) { assert.equal(g.day, 3); assert.ok(SC.messages(g).some(([, t]) => t.includes(g.meet))); }
      if (g.walk) assert.ok(g.limit < 90, `${home.label}: ${g.limit}s is too long a walk`);
      seen.add(g.dest().n);
      const s = JSON.parse(JSON.stringify(g.save())), h = SC.makeGame(map, 8); h.load(s);
      assert.deepEqual([s.campus, h.home, h.dest().n, h.meet], [map.id, home.n, g.dest().n, g.meet]);
      g.go(); g.left = -24.99; for (let k = 0; k < 30 && g.mode === 'ride'; k++) g.step(DT, { x: 0, y: 0 });
      g.next();
    }
    assert.ok(seen.size >= 6, `${home.label}: only ${seen.size} different classes`);
  }
});

test('East Campus: riding Center Street through the zone is counted, walking it is not', () => {
  const g = SC.makeGame(CAMPUSES.east, 2); g.newWeek(); g.go(); g.traffic.wantPeds = g.traffic.wantCars = 0; g.traffic.reset(g.me);
  const cross = (off) => { Object.assign(g.me, { x: 610, y: 468, dir: Math.PI, v: 0, vx: 0, vy: 0, down: 0, off }); for (let i = 0; i < 180; i++) { g.left = 50; g.step(DT, { x: -1, y: 0 }); } };
  cross(true); assert.equal(g.rules.zone, 0); cross(false); assert.equal(g.rules.zone, 1);
});

test('the ground under the Link at Love Library is open: you can ride through both ways', () => {
  const g = SC.makeGame(CAMPUS, 4), { me, world } = g; g.newWeek(); g.go();
  for (const [from, to] of [[470, 562], [562, 470]]) {
    const way = Math.sign(to - from); Object.assign(me, { x: from, y: 848, vx: 0, vy: 0, v: 0, dir: way > 0 ? 0 : Math.PI });
    for (let i = 0; i < 60 * 25 && (to - me.x) * way > 0; i++) { g.battery = 100; g.left = 30; g.mode = 'ride'; g.scene = null; g.traffic.peds.length = 0; g.step(DT, { x: way, y: 0 }); assert.notEqual(world.surface(me.x, me.y), SC.SURF.WALL); }
    assert.ok((to - me.x) * way <= 0, `stopped at ${me.x},${me.y} on the way to ${to}`); assert.ok(Math.abs(me.y - 848) < 3, `pushed off the walk to ${me.y}`);
  }
});

test('the 10th Street overpass: you ride under the bridge, and its ramp is a wall', () => {
  const g = SC.makeGame(CAMPUS, 4), { me } = g; g.newWeek(); g.go();
  const ride = (from, to) => { const L = Math.hypot(to[0] - from[0], to[1] - from[1]), u = (to[0] - from[0]) / L, v = (to[1] - from[1]) / L; Object.assign(me, { x: from[0], y: from[1], vx: 0, vy: 0, v: 0, dir: Math.atan2(v, u) }); for (let i = 0; i < 60 * 12 && (to[0] - me.x) * u + (to[1] - me.y) * v > 0; i++) { g.battery = 100; g.left = 30; g.mode = 'ride'; g.scene = null; g.traffic.peds.length = 0; g.traffic.cars.length = 0; g.step(DT, { x: u, y: v }); } return (to[0] - me.x) * u + (to[1] - me.y) * v <= 0; };
  assert.ok(ride([84, 442], [66, 418]), `stopped under the bridge at ${me.x},${me.y}`);
  assert.ok(!ride([24, 636], [21, 560]), 'rode up the ramp'); assert.ok(!ride([48, 512], [24, 500]), 'rode through the wall');
});

test('walkways through buildings can be ridden from end to end, and their walls hold', () => {
  const g = SC.makeGame(CAMPUS, 4), { me, world } = g, walls = SC.SURF.WALL; g.newWeek(); g.go();
  for (const { a, b } of CAMPUS.passes) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    for (const side of [0, 0.15, -0.15, 0.7, -0.7]) {
      Object.assign(me, { x: a[0], y: a[1], vx: 0, vy: 0, v: 0, dir: Math.atan2(uy, ux) }); let far = 0;
      for (let i = 0; i < 60 * 20 && far < L; i++) {
        g.battery = 100; g.left = 30; g.mode = 'ride'; g.scene = null; g.traffic.peds.length = 0; g.step(DT, { x: ux - uy * side, y: uy + ux * side });
        far = (me.x - a[0]) * ux + (me.y - a[1]) * uy;
        if (far < L - 0.5) assert.notEqual(world.surface(me.x, me.y), walls, `inside a wall at ${me.x},${me.y}`);
      }
      if (Math.abs(side) > 0.5) continue; // pressed this hard you scrape along, or turn off down a side aisle
      // Leaning into the side of an open arcade can stop you at a pillar, but steering back to the middle must free you.
      for (let i = 0; i < 60 * 15 && far < L; i++) {
        assert.notEqual(side, 0, `stuck ${far.toFixed(1)} of ${L.toFixed(1)} m along the middle of the walkway at ${a}`); const off = SC.clamp(((me.x - a[0]) * uy - (me.y - a[1]) * ux) / 2, -1, 1);
        g.battery = 100; g.left = 30; g.mode = 'ride'; g.scene = null; g.traffic.peds.length = 0; g.step(DT, { x: ux - uy * off, y: uy + ux * off }); far = (me.x - a[0]) * ux + (me.y - a[1]) * uy;
      }
      assert.ok(far >= L, `trapped ${far.toFixed(1)} of ${L.toFixed(1)} m along the walkway at ${a}, after leaning ${side}`);
    }
  }
});

test('Free Roam: every ride can be ridden, close calls pay and hits cost', () => {
  for (const map of BOTH) for (const kind of Object.keys(SC.RIDES)) {
    const g = SC.makeGame(map, 4); g.freeRoam(map.homes[0].n, kind); assert.equal(g.mode, 'ride'); assert.equal(g.save(), null);
    const r = SC.rng(3); let inp = { steer: 0, gas: 1 }, fastest = 0;
    for (let i = 0; i < 60 * 40; i++) { if (i % 50 === 0) inp = { steer: r() - 0.5, gas: 1, boost: r() < 0.3 }; if (g.scene?.phase === 'choose') g.choose('leave'); g.step(DT, inp); fastest = Math.max(fastest, g.me.v); assert.notEqual(g.world.surface(g.me.x, g.me.y), SC.SURF.WALL); }
    assert.equal(g.mode, 'ride', 'the ride never ends by itself'); assert.ok(fastest > 5, `${kind} reached ${fastest}`); assert.equal(g.scene, null);
  }
});

for (const map of BOTH) test(`${map.name}: nobody bunches up at the border, and nobody rides past it`, () => {
  const g = SC.makeGame(map, 3), { me, world, traffic: t } = g, E = map.edge; let worst = 0;
  Object.assign(t, { wantPeds: 170, wantCars: 0, wantRiders: 0 });
  for (let k = 0; k < 8; k++) {
    const i = Math.floor((k * E.length) / 8), a = E[i], b = E[(i + 1) % E.length], f = (k % 3) / 3, o = { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f };
    world.collide(o, 0.5); Object.assign(me, o); t.reset(me);
    for (let s = 0; s < 20 * 90; s++) { t.step(1 / 20, me, 70, false); if (s > 900 && s % 60 === 0) for (const p of t.peds) worst = Math.max(worst, t.peds.filter((q) => Math.hypot(q.x - p.x, q.y - p.y) < 3).length); }
  }
  assert.ok(worst <= 12, `${worst} people within 3 m of each other`);
  for (const [x, y] of E) { const o = { x: x + (x > 700 ? 30 : -30), y: y + (y > 300 ? 30 : -30) }; world.collide(o, 0.5); assert.ok(world.edgeNear(o.x, o.y)[2] < 0.5 || world.inside(o.x, o.y), `got out at ${o.x},${o.y}`); }
});

test('Free Roam: points for near misses build up, and hitting someone takes them away', () => {
  const setup = (gap) => {
    const g = SC.makeGame(CAMPUS, 4); g.freeRoam(CAMPUS.homes[0].n, 'scooter'); Object.assign(g.traffic, { wantPeds: 0, wantCars: 0, wantRiders: 0 }); for (const k of ['peds', 'cars', 'riders']) g.traffic[k].length = 0;
    const n = g.world.walks.find((q) => g.world.inside(q.x, q.y) && q.to.some((e) => Math.hypot(e.n.x - q.x, e.n.y - q.y) > 16)), e = n.to.find((o) => Math.hypot(o.n.x - n.x, o.n.y - n.y) > 16), a = Math.atan2(e.n.y - n.y, e.n.x - n.x), c = Math.cos(a), s = Math.sin(a);
    Object.assign(g.me, { x: n.x, y: n.y, dir: a, v: 9, vx: c * 9, vy: s * 9, safe: 0 });
    for (const f of [4, 8]) { const at = { x: n.x + c * f - s * gap, y: n.y + s * f + c * gap }; g.traffic.peds.push({ ...at, a: at, b: { x: at.x + c * 40, y: at.y + s * 40, to: [] }, w: 1, side: 0, dir: a, pace: 0, step: 0, hop: 0, hopX: 0, hopY: 0, down: 0, calm: 0 }); }
    for (let i = 0; i < 80; i++) g.step(DT, { steer: 0, gas: 1 }); return g;
  };
  const near = setup(1.25).roam; assert.equal(near.close, 2); assert.equal(near.score, 50 + 100); assert.equal(near.hits, 0);
  const hit = setup(0).roam; assert.ok(hit.hits >= 1 && hit.score < 0, JSON.stringify(hit));
  assert.equal(setup(3).roam.score, 0);
});

for (const map of BOTH) test(`Free Roam, ${map.name}: teleporting always lands somewhere you can ride away from`, () => {
  const g = SC.makeGame(map, 6), { me, world } = g, [x0, y0, x1, y1] = SC.bounds(map.edge), home = map.homes[0]; g.freeRoam(home.n, 'scooter'); const back = world.field(home.x, home.y);
  assert.equal(SC.makeGame(map, 6).warp(g.landing(home.x, home.y)), false, 'only in Free Roam');
  for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) {
    const to = g.landing(x0 + ((x1 - x0) * i) / 12, y0 + ((y1 - y0) * j) / 12); assert.ok(to && to.name, `${i},${j}`); g.roam.score = 40; g.roam.chain = 3; assert.ok(g.warp(to));
    assert.ok(world.inside(me.x, me.y) && ![SC.SURF.WALL, SC.SURF.WATER].includes(world.surface(me.x, me.y)), `${to.name} ${me.x},${me.y}`); assert.ok(Number.isFinite(world.seconds(back, me.x, me.y)), to.name);
    assert.equal(g.roam.score, 40); assert.equal(g.roam.chain, 0); assert.ok(Math.hypot(me.x - to.x, me.y - to.y) < 2);
  }
  for (const d of map.dests) { const b = map.buildings.find((q) => q.n === d.n), q = SC.bounds(b.o); for (const [x, y] of [[(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]]) if (world.surface(x, y) === SC.SURF.WALL && g.landing(x, y).name === d.label) { g.warp(g.landing(x, y)); assert.ok(Math.hypot(me.x - d.x, me.y - d.y) < 2, d.label); } }
});

for (const map of BOTH) test(`Free Roam, ${map.name}: errands can be run in time, halls are stamped once, and teleporting earns nothing`, () => {
  const g = SC.makeGame(map, 9); g.freeRoam(map.homes[0].n, 'scooter', 'rain', [map.dests[0].n, 'Nowhere Hall']);
  Object.assign(g.traffic, { wantPeds: 0, wantCars: 0, wantRiders: 0 }); for (const k of ['peds', 'cars', 'riders']) g.traffic[k].length = 0;
  assert.equal(g.conditions().sky, 'rain'); assert.deepEqual([...g.stamps], [map.dests[0].n]);
  const door = (d) => ({ x: d.x, y: d.y, dir: 0, name: d.label }), run = (secs, inp = { steer: 0, gas: 0 }) => { for (let i = 0; i < secs * 60; i++) g.step(DT, inp); };
  for (const d of map.dests) { g.warp(door(d)); run(0.5); } assert.equal(g.stamps.size, 1); assert.equal(g.roam.score, 0);
  run(1.5); assert.equal(g.offers.length, 3);
  // Ride to an offer by the route, then on to where it is wanted.
  for (let n = 0; n < 3; n++) {
    run(3.5); const o = g.offers[0], f = g.world.field(o.x, o.y); let t = 0;
    while (!g.errand && t++ < 60 * 150) { if (t % 15 === 1) g.path = g.world.route(f, g.me.x, g.me.y); g.step(DT, g.pilot()); }
    assert.ok(g.errand, `picked up at ${o.n}`); const e = g.errand; assert.equal(g.dest(), e.to); while (g.errand === e) g.step(DT, g.pilot());
    assert.equal(g.roam.errands, n + 1, `${e.from.n} to ${e.to.n} in ${e.limit} s`);
  }
  assert.ok(g.roam.stars >= 3 && g.stamps.size > 1, `${g.roam.stars} stars, ${g.stamps.size} stamps`); assert.equal(g.stamps.size, new Set(g.stamps).size);
  run(3.5); const o = g.offers[0], s = g.roam.score; g.warp(door(o)); run(2); assert.equal(g.errand, null); assert.equal(g.roam.score, s);
});
