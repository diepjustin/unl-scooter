// The way through the building site at Memorial Stadium: in at either gate, over the field and out under the corner, and back. Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
globalThis.THREE = {}; globalThis.SC = {};
for (const [, f] of readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/src="src\/([^"]+)\.js"/g)) if (!/^(ui|main|view)$/.test(f)) await import(`../src/${f}.js`);
const { SC, CAMPUSES } = globalThis, map = CAMPUSES.city, S = SC.STADIUM, OUT = S.spot(54, 0), g = SC.makeGame(map, 4); g.freeRoam(map.homes[0].n, 'scooter');
const INNER = [[240, 663], [248, 646], ...S.ACROSS, S.spot(6, 0), S.spot(46, 0), OUT], PAST = [-7, 0, 7].map((a) => S.job(a, 1.8)); // PAST: beside the pipe job, on its open side
const SOUTH = [[178, 746], ...S.ROADS[0].slice(1, 3), ...PAST, ...INNER], EAST = [[356, 675.5], ...S.ROADS[1].slice(1, -1), [235, 680], [235, 671], ...INNER];
const alone = () => { for (const k of ['peds', 'cars', 'riders']) g.traffic[k].length = 0; }; Object.assign(g.traffic, { wantPeds: 0, wantCars: 0, wantRiders: 0 });

// Steers for one place after the other. Tells how far it got, how it was slowed, and the biggest step up or down on the way.
function ride(way) {
  const { me, world: { land } } = g, [a, b] = way, out = { left: way.length - 1, knocks: 0, said: [], jump: 0, falls: 0 }; let k = 1, h = land.stand(...a);
  Object.assign(me, { x: a[0], y: a[1], dir: Math.atan2(b[1] - a[1], b[0] - a[0]), v: 0, vx: 0, vy: 0, down: 0, safe: 0 }); g.events.length = 0;
  for (let i = 0; i < 60 * 90 && k < way.length; i++) {
    const [x, y] = way[k], turn = Math.atan2(y - me.y, x - me.x) - me.dir, d = Math.atan2(Math.sin(turn), Math.cos(turn)); g.battery = 100;
    g.step(1 / 60, { steer: Math.max(-1, Math.min(1, d * 3)), gas: Math.abs(d) > 0.6 ? 0.3 : 0.7 }); alone(); if (Math.hypot(x - me.x, y - me.y) < 2.2) k++;
    const z = land.stand(me.x, me.y); out.jump = Math.max(out.jump, Math.abs(z - h)); h = z; if (me.down) out.falls++;
    for (const e of g.events.splice(0)) if (e.type === 'crew') out.said.push(e.say);
  }
  out.left = way.length - k; out.at = [me.x, me.y].map(Math.round); return out;
}

for (const [name, way] of [['the T Street gate', SOUTH], ['the east gate', EAST]]) for (const [dir, p] of [['in', way], ['back out', [...way].reverse()]]) test(`Memorial Stadium: ${dir} by ${name} without a scratch`, () => {
  const r = ride(p); assert.equal(r.left, 0, `stopped at ${r.at}`); assert.equal(r.falls, 0); assert.ok(r.jump < 0.3, `a step of ${r.jump.toFixed(2)} m`); assert.deepEqual(r.said, [], 'nothing was clipped');
});

test('Memorial Stadium: the lanes are wide enough for two and nobody stands in them', () => {
  const free = (x, y) => !g.world.collide({ x, y }, 0.45);
  for (const way of [SOUTH, EAST]) for (let i = 1; i < way.length; i++) {
    const [a, b] = [way[i - 1], way[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    for (let d = 0; d < L; d += 0.5) { let run = 0, best = 0; for (let s = -4; s <= 4; s += 0.1) { run = free(a[0] + u[0] * d - u[1] * s, a[1] + u[1] * d + u[0] * s) ? run + 0.1 : 0; best = Math.max(best, run); } assert.ok(best + 0.9 > 2.6, `${best.toFixed(1)} m at ${(a[0] + u[0] * d).toFixed(0)},${(a[1] + u[1] * d).toFixed(0)}`); }
  }
});

test('Memorial Stadium: the crew has a word when you clip a barrel, and the fence still holds', () => {
  const [x, y] = S.BARRELS[4], r = ride([[x - 6, y - 1], [x + 6, y + 1]]); assert.ok(r.said.length > 0);
  const { world: w } = g; let gaps = 0; S.fence((a, b) => { for (let t = 0; t <= 1; t += 0.02) if (!w.collide({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t }, 0.3)) gaps++; }); assert.equal(gaps, 0);
  // Under the stand there is only the one way through.
  for (const t of [15, 25, 35]) for (const s of [-3.2, 3.2]) assert.equal(w.surface(...S.spot(t, s)), SC.SURF.WALL);
});
