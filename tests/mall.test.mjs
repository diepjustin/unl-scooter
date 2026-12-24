// The paving crew on Centennial Mall: wherever they are today, there is room to get past, and nothing of theirs stands in a tree. Run with: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
// Where they work is settled when the page loads, so each place gets a run of its own.
const look = `import { readFileSync } from 'node:fs'; globalThis.THREE = {}; globalThis.SC = { crewSpot: +process.argv.at(-1) };
for (const [, f] of readFileSync('index.html', 'utf8').matchAll(/src="src\\/([^"]+)\\.js"/g)) if (!/^(ui|main|view)$/.test(f)) await import(process.cwd() + '/src/' + f + '.js');
const map = CAMPUSES.city, w = SC.makeWorld(map), { at, ring, spin, half } = SC.crewSite, clear = (a, b, r) => { const [x, y] = spin(a, b); return !w.collide({ x, y }, r); }, out = { spots: SC.crewSpots, at, narrow: 9, blocked: 0, trees: 0, among: 0, said: [] };
for (let a = -16; a <= 16; a += 0.25) { let best = 0, run = 0; for (let b = -half; b <= half; b += 0.1) { run = clear(a, b, 0.05) ? run + 0.1 : 0; best = Math.max(best, run); } out.narrow = Math.min(out.narrow, best); if (Math.abs(a) < 5 && !clear(a, 1, 0.42)) out.blocked++; }
const a0 = Math.min(...ring.map((q) => q[0])), a1 = Math.max(...ring.map((q) => q[0])); for (const t of w.trees) { const dx = t.x - at.x, dy = t.y - at.y, a = dx * Math.cos(at.dir) + dy * Math.sin(at.dir), b = -dx * Math.sin(at.dir) + dy * Math.cos(at.dir); if (a > a0 - 3 && a < a1 + 3 && b > 0.5 && b < 8.5) out.trees++; }
const g = SC.makeGame(map, 4); g.freeRoam(map.homes[0].n, 'scooter'); Object.assign(g.traffic, { wantPeds: 0, wantCars: 0, wantRiders: 0 }); for (const k of ['peds', 'cars', 'riders']) g.traffic[k].length = 0;
const ride = (b) => { const [x, y] = spin(-15, b); let furthest = -99; Object.assign(g.me, { x, y, dir: at.dir, v: 0, vx: 0, vy: 0, down: 0, safe: 0 }); for (let i = 0; i < 60 * 9; i++) { g.step(1 / 60, { steer: 0, gas: 1 }); for (const k of ['peds', 'cars', 'riders']) g.traffic[k].length = 0; const dx = g.me.x - at.x, dy = g.me.y - at.y, a = dx * Math.cos(at.dir) + dy * Math.sin(at.dir), o = -dx * Math.sin(at.dir) + dy * Math.cos(at.dir); furthest = Math.max(furthest, a); if (Math.abs(a) < 5 && o > 0.6 && o < 3.6) out.among++; for (const e of g.events.splice(0)) if (e.type === 'crew') out.said.push(e.say); } return Math.round(furthest); };
out.past = ride(-0.8); out.quiet = out.said.length; ride(1.4); Object.assign(g.me, { v: 0, vx: 0, vy: 0 });  console.log(JSON.stringify(out));`;
const run = (spot) => promisify(execFile)(process.execPath, ['--input-type=module', '-e', look, String(spot)], { cwd: fileURLToPath(new URL('..', import.meta.url)) }).then((r) => JSON.parse(r.stdout));

test('The paving crew leaves two metres of the walk open, wherever they are that day', async () => {
  const first = await run(0), all = [first, ...(await Promise.all(Array.from({ length: first.spots - 1 }, (_, i) => run(i + 1))))];
  assert.equal(new Set(all.map((q) => q.at.x + ',' + q.at.y)).size, all.length);
  for (const [i, q] of all.entries()) { assert.ok(q.narrow >= 2, `spot ${i}: ${q.narrow.toFixed(1)} m left`); assert.ok(q.blocked > 30, `spot ${i}: the lawn side is taken`); assert.equal(q.trees, 0, `spot ${i}`); assert.ok(q.past > 16, `spot ${i}: got as far as ${q.past}`); assert.equal(q.quiet, 0); assert.equal(q.among, 0, `spot ${i}: rode in among them`); assert.ok(q.said.length > 0, `spot ${i}: they have a word when you clip the cones`); }
});
