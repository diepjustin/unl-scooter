// Nobody turns into another person when they are hit, and the people of the story walk about as themselves. Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
globalThis.THREE ??= {};
for (const [, f] of readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/src="src\/([^"]+)\.js"/g)) if (!/^(ui|main|view)$/.test(f)) await import(`../src/${f}.js`);
const { SC, CAMPUSES } = globalThis, BOTH = Object.values(CAMPUSES), DT = 1 / 60;
// Everything people.js reads to decide what somebody looks like and what they hold.
const looks = (p) => JSON.stringify([p.like, p.shirt, p.hair, p.skin, p.bag, p.traits, p.carry, p.phone, p.kind, p.paint, p.pace, p.v, p.sway]);
const ride = (map, seed) => { const g = SC.makeGame(map, seed); g.newWeek(); g.go(); g.me.safe = 0; return g; };
// Put somebody right in front of a fast scooter.
const hit = (g, p) => { const { me } = g; g.traffic.peds = [p]; g.traffic.wantPeds = 1; for (let i = 0; !g.scene && i < 3600; i++) { Object.assign(p, { x: me.x + Math.cos(me.dir) * (me.v < 6 ? 40 : 0.8), y: me.y + Math.sin(me.dir) * (me.v < 6 ? 40 : 0.8), down: 0 }); g.step(DT, g.pilot()); if (p.down > 1) break; } return g.scene; };

for (const map of BOTH) test(`${map.name}: whoever you hit looks the same before, on the ground and afterwards`, () => {
  let own = 0, other = 0; const g = SC.makeGame(map, 9);
  for (let seed = 1; seed <= 8; seed++) {
    g.newWeek(); g.go(); g.me.safe = 0; g.traffic.wantPeds = 60; g.traffic.peds = []; g.traffic.reset(g.me); const all = g.traffic.peds, p = (seed % 2 && all.find((q) => q.like)) || all.find((q) => !q.like), was = looks(p), out = hit(g, p); assert.ok(out, 'a hit');
    assert.equal(looks(p), was); if (p.like) { own++; assert.equal(out.cast.id, p.like, 'they are who they looked like'); } else other++;
    g.choose('help'); for (let i = 0; g.scene && i < 900; i++) g.step(DT, { x: 0, y: 0 }); assert.equal(looks(p), was);
    // Hit them again, and they are still the same person.
    p.calm = 0; g.me.safe = 0; const { id } = p; hit(g, p); assert.ok(p.down > 1 && !g.scene); assert.equal(p.id, id); assert.equal(looks(p), was);
  }
  assert.ok(own > 2 && other > 2, `${own} story people, ${other} others`);
});

test('Free Roam: the people of the story are out too, and are who they look like when you hit them', () => {
  for (const map of BOTH) {
    let own = 0; for (let seed = 1; seed <= 4; seed++) {
      const g = SC.makeGame(map, seed), { me } = g; g.freeRoam(map.homes[0].n, 'bike'); assert.ok(g.traffic.riders.every((r) => !r.like)); const p = g.traffic.peds.find((q) => q.like); if (!p) continue; own++; const was = looks(p);
      Object.assign(p, { x: me.x + Math.cos(me.dir) * 0.8, y: me.y + Math.sin(me.dir) * 0.8, down: 0, calm: 0 }); g.traffic.peds = [p]; Object.assign(me, { v: 9, vx: Math.cos(me.dir) * 9, vy: Math.sin(me.dir) * 9, safe: 0 });
      g.step(DT, { steer: 0, gas: 1 }); assert.equal(g.scene?.cast.id, p.like); g.choose('help'); for (let i = 0; g.scene && i < 900; i++) g.step(DT, { steer: 0, gas: 0 }); assert.equal(looks(p), was);
    } assert.ok(own > 2, `${map.name}: ${own}`);
  }
});

test('On Foot: whoever rides into you looks the same before and after', () => {
  for (const map of BOTH) { const g = SC.makeGame(map, 2); for (const kind of ['scooter', 'bike', 'skates']) for (let k = 0; k < 6; k++) {
    g.newWeek(undefined, 'foot'); g.go(); g.me.safe = 0; g.traffic.wantRiders = 0; g.traffic.riders.length = 0;
    const { x, y } = g.me, r = g.traffic.addRider([[x - 0.5, y], [x + 30, y]], 0, kind), was = looks(r); g.step(DT, { x: 0, y: 0 });
    assert.equal(g.scene?.type, 'struck'); assert.equal(looks(r), was); assert.equal(g.scene.cast.kind, kind); if (r.like) assert.equal(g.scene.cast.id, r.like);
  } }
});

test('nobody is out twice, people keep to their own campus, and somebody you have met does not come back as a stranger', () => {
  for (const map of BOTH) {
    const g = ride(map, 3), seen = new Set(); g.hits.push({ id: 'walt', name: 'Walt', how: 'help', day: 0 }); g.traffic.reset(g.me);
    for (let i = 0; i < 60 * 40; i++) {
      g.me.safe = 9; g.step(DT, g.pilot()); if (g.mode !== 'ride') break; const out = g.traffic.peds.filter((p) => p.like).map((p) => p.like); assert.equal(new Set(out).size, out.length);
      for (const id of out) { seen.add(id); assert.ok(!SC.CAST[id].on || SC.CAST[id].on === map.id, id); }
    }
    assert.ok(!seen.has('walt')); assert.ok(seen.size > 4, `${map.name}: ${seen.size}`);
  }
});

test('somebody who only fits a description is close to it', () => {
  const g = ride(BOTH[0], 5), like = (form, old) => ({ like: undefined, hair: '#1a1614', traits: { form, old } }), props = [];
  for (let i = 0; i < 200; i++) { const form = i % 2 ? 0.9 : 0.1, c = SC.nextPerson([], Math.random, g, like(form, false)); assert.ok((c.look.traits.form > 0.45) === (form > 0.45), c.id); props.push(!!c.prop); }
  assert.ok(!props.includes(true), 'nobody drops something they were not carrying');
});
