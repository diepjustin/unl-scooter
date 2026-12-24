// Today's list in Free Roam, and streaks that a delivery keeps alive.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const list = readFileSync(new URL('./play.test.mjs', import.meta.url), 'utf8').match(/for \(const f of \[(.*?)\]\)/)[1].match(/[\w-]+/g);
for (const f of list) await import(`../src/${f}.js`);
const { SC, CAMPUSES } = globalThis, CITY = CAMPUSES.city, BOTH = Object.values(CAMPUSES), DT = 1 / 60;
const empty = (g) => { Object.assign(g.traffic, { wantPeds: 0, wantCars: 0, wantRiders: 0 }); for (const k of ['peds', 'cars', 'riders']) g.traffic[k].length = 0; return g; };
const days = Array.from({ length: 120 }, (_, i) => SC.dayOf(new Date(2026, 7, 1 + i)));
// The first day whose list holds a thing of this kind.
const dayWith = (map, k) => days.find((d) => SC.todaysList(map, d).some((t) => t.k === k));
const roam = (k, kind = 'scooter') => { const day = dayWith(CITY, k), g = SC.makeGame(CITY, 4); g.freeRoam(CITY.homes[0].n, kind, 'clear', [], day); return empty(g); };
const events = (g, type) => g.events.splice(0).filter((e) => e.type === type);

test('the list is the same all day, changes from day to day, and only asks for real things', () => {
  for (const map of BOTH) {
    const seen = new Set(), kinds = new Set();
    for (const d of days) {
      const a = SC.todaysList(map, d); assert.deepEqual(a, SC.todaysList(map, d)); assert.equal(a.length, 3); seen.add(a.map((t) => t.text).join('|'));
      const [x, y] = a[0].halls; assert.notEqual(x.n, y.n); assert.ok(map.dests.includes(x) && map.dests.includes(y)); for (const t of a) { kinds.add(t.k); assert.ok(t.need > 0 && !/undefined/.test(t.text), t.text); }
    }
    assert.ok(seen.size > 110, `${seen.size} different lists in 120 days`); assert.equal(kinds.size, 7);
  }
  assert.notDeepEqual(SC.todaysList(CITY, days[3])[0].text, SC.todaysList(CAMPUSES.east, days[3])[0].text);
});

test('close calls, streaks and errands count towards the list, and hitting someone starts the ones that ask for care again', () => {
  let g = roam('close'), t = g.today.list.find((q) => q.k === 'close'); g.kind = t.kind; for (let i = 1; i < t.need; i++) g.pass('ped', 1.2, g.me); assert.equal(t.have, t.need - 1); assert.equal(t.done, false);
  g.kind = Object.keys(SC.RIDES).find((k) => k !== t.kind); g.pass('ped', 1.2, g.me); assert.equal(t.done, false, 'on another ride'); g.kind = t.kind; const s = g.roam.score; g.events.length = 0; g.pass('ped', 1.2, g.me); assert.equal(t.done, true); assert.equal(events(g, 'today').length, 1); assert.ok(g.roam.score >= s + 500);
  g = roam('streak'); t = g.today.list.find((q) => q.k === 'streak'); g.pass('ped', 1.2, g.me); g.pass('ped', 1.2, g.me); assert.equal(t.have, 2); g.bump('ped'); assert.equal(t.have, 0); for (let i = 0; i < 4; i++) g.pass('ped', 1.2, g.me); assert.equal(t.done, true);
  g = roam('razor'); t = g.today.list.find((q) => q.k === 'razor'); g.pass('ped', 1.3, g.me); assert.equal(t.have, 0); g.pass('ped', 1, g.me); assert.equal(t.have, 1);
  g = roam('clean'); t = g.today.list.find((q) => q.k === 'clean'); t.have = 700; g.bump('rider'); assert.equal(t.have, 0);
});

test('a hall on the list has to be ridden to, and teleporting there is not enough', () => {
  const g = roam('halls'), t = g.today.list[0], [a, b] = t.halls, door = (h) => ({ x: h.x, y: h.y, dir: 0, name: h.label }), idle = (n) => { for (let i = 0; i < n; i++) g.step(DT, { steer: 0, gas: 0 }); };
  g.warp(door(a)); idle(30); assert.equal(t.have, 0); assert.equal(SC.goals(g).length, 2);
  for (const h of [a, b]) {
    // Start a short ride away, and follow the route in.
    const f = g.world.field(h.x, h.y), n = g.world.walks.filter((q) => { const d = Math.hypot(q.x - h.x, q.y - h.y); return d > 60 && d < 140 && g.world.inside(q.x, q.y) && Number.isFinite(g.world.seconds(f, q.x, q.y)); })[0];
    g.warp({ x: n.x, y: n.y, dir: 0, name: '' }); const had = t.have;
    for (let i = 0; i < 60 * 90 && t.have === had; i++) { g.errand = null; g.offers = []; if (i % 15 === 0) g.path = g.world.route(f, g.me.x, g.me.y); g.step(DT, g.pilot()); }
    assert.equal(t.have, had + 1, `rode to ${h.label}`);
  }
  assert.equal(t.done, true); assert.equal(SC.goals(g).length, 0); assert.equal(events(g, 'halfway').length, 1);
});

test('what was done today stays done, and is forgotten tomorrow', () => {
  const g = SC.makeGame(CITY, 4), day = days[5]; g.freeRoam(CITY.homes[0].n, 'scooter', 'clear', [], day, { day, done: [true, false, true] }); assert.deepEqual(g.today.list.map((t) => t.done), [true, false, true]); assert.ok(SC.nextToday(g).includes(g.today.list[1].text));
  g.freeRoam(CITY.homes[0].n, 'scooter', 'clear', [], days[6], { day, done: [true, true, true] }); assert.ok(g.today.list.every((t) => !t.done));
  assert.deepEqual(SC.dayRun({}, '2026-08-31'), { run: 1, last: '2026-08-31' }); assert.deepEqual(SC.dayRun({ run: 4, last: '2026-08-31' }, '2026-09-01'), { run: 5, last: '2026-09-01' });
  assert.equal(SC.dayRun({ run: 4, last: '2026-08-30' }, '2026-09-01').run, 1); assert.equal(SC.dayRun({ run: 4, last: '2026-09-01' }, '2026-09-01').run, 4);
});

test('a streak lasts eight seconds, a stamp keeps it alive, and passes tell which side they were on', () => {
  const g = roam('halls'); g.me.dir = 0; g.events.length = 0; g.pass('ped', 1.2, { x: g.me.x, y: g.me.y + 1 }); g.pass('ped', 1.2, { x: g.me.x, y: g.me.y - 1 }); assert.deepEqual(events(g, 'pass').map((e) => e.side), [1, -1]);
  const wait = (secs) => { for (let i = 0; i < secs * 60; i++) g.step(DT, { steer: 0, gas: 0 }); }; assert.equal(g.lasts(), 1); wait(4); assert.ok(Math.abs(g.lasts() - 0.5) < 0.02); wait(3.8); assert.equal(g.roam.chain, 2); wait(0.4); assert.equal(g.roam.chain, 0); assert.equal(g.lasts(), 0);
});
