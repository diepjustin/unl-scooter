// The story, read without playing: every line fits its box, both campuses have enough people, and every kind of week reads through.
import test from 'node:test';
import assert from 'node:assert/strict';
for (const f of ['story', 'story-foot']) await import(`../src/${f}.js`);
const { SC } = globalThis, WHEELS = Object.values(SC.CAST), FOOT = Object.values(SC.RIDERS);

test('every line fits its box and keeps to the house style', () => {
  // The longest each field was when the boxes were drawn.
  const SAID = { name: 13, 'echo.help': 97, 'echo.sorry': 97, 'echo.leave': 129, 'echo.talk': 109, 'echo.report': 94, 'echo.wave': 109 };
  const MAX = { wheels: { ...SAID, who: 40, say: 75, help: 114, later: 97, sorry: 97, board: 129, kept: 76, meh: 76, lost: 59 }, foot: { ...SAID, who: 44, say: 87, talk: 109, report: 71, wave: 52, 'next.talk': 109, 'next.report': 94, 'next.wave': 98, 'end.talk': 98, 'end.report': 75, 'end.wave': 69 } };
  const long = [];
  const walk = (c, o, at = '') => { for (const [k, v] of Object.entries(o)) { if (k === 'look') continue; if (typeof v === 'object') { walk(c, v, `${at}${k}.`); continue; } const m = MAX[c.kind ? 'foot' : 'wheels'][at + k]; if (m && v.length > m) long.push(`${c.id} ${at}${k} is ${v.length} of ${m}`); assert.ok(!/[—–"]| '|!!!/.test(v), `${c.id} ${at}${k}: ${v}`); } };
  for (const c of [...WHEELS, ...FOOT]) walk(c, c); assert.deepEqual(long, []);
  for (const c of WHEELS) for (const k of ['who', 'say', 'help', 'later', 'sorry', 'board', 'kept', 'meh', 'lost']) assert.ok(c[k], `${c.id} ${k}`);
  for (const c of FOOT) for (const k of ['talk', 'report', 'wave']) assert.ok(c[k] && c.next[k] && c.end[k], `${c.id} ${k}`);
  assert.equal(new Set([...WHEELS, ...FOOT].map((c) => c.id)).size, WHEELS.length + FOOT.length);
});

test('nobody’s caption gives away what they are about to say', () => {
  const words = (t) => new Set(t.toLowerCase().match(/[a-z]{5,}/g) || []);
  for (const c of [...WHEELS, ...FOOT]) { const said = words(c.say); assert.deepEqual([...words(c.who)].filter((w) => said.has(w)), [], `${c.id}: ${c.who} / ${c.say}`); }
});

const makeWeek = (id, foot, seed, hits, calls, late = 0) => {
  const g = { style: foot ? 'foot' : 'wheels', day: 0, leg: 0, results: [], hits: [], rules: { close: 0, zone: 0, dodged: 0 }, home: `H${seed}`, meet: foot ? 'Manter Hall' : '', plan: [{ label: `P${seed}`, course: 'X' }], world: { map: { id } }, conditions: () => ({ sky: 'clear' }) };
  g.watched = () => (foot ? g.hits.some((h) => h.how === 'report' && h.day < g.day) : SC.fled(g.hits.filter((h) => h.day < g.day)) >= 2);
  let r = seed; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647, briefs = [];
  for (let i = 0; i < 10; i++) {
    g.day = i >> 1; g.leg = i % 2; const msgs = (foot ? SC.footMessages : SC.messages)(g); briefs.push(msgs);
    assert.deepEqual((foot ? SC.footMessages : SC.messages)(g), msgs, 'the same brief twice');
    for (const how of (i === 6 ? [] : hits[i]) || []) { const c = foot ? SC.nextRider(g.hits, ['scooter', 'bike', 'skates'][i % 3], rand, g) : SC.nextPerson(g.hits, rand, g); if (c) { assert.ok(!c.on || c.on === id); g.hits.push({ id: c.id, name: c.name, day: g.day, leg: g.leg, how, place: 'Love Library' }); } }
    g.results.push({ day: g.day, label: `P${seed + i}`, course: 'X', late: i < late, calls: calls[i] || 0 }); g.rules.close += calls[i] || 0;
  }
  return { g, briefs, end: (foot ? SC.footEnding : SC.ending)(g), people: g.hits.map((h) => [h.name, (foot ? SC.footEpilogue : SC.epilogue)(h)]) };
};
test('clean, careless and mixed weeks read through on both campuses, and nobody goes unheard', () => {
  for (const id of ['city', 'east']) for (const foot of [false, true]) for (let seed = 1; seed < 60; seed++) {
    const [a, b, c] = foot ? ['talk', 'report', 'wave'] : ['help', 'sorry', 'leave'];
    for (const [hits, calls, late] of [[{}, [], 0], [{}, [2, 0, 3, 0, 4, 0, 0, 0, 0], 6], [{ 0: [c], 2: [c, c], 3: [c], 4: [c], 5: [c], 8: [c] }, [5, 5, 5], 0], [{ 0: [a], 3: [b, c], 5: [c, a, b, a], 7: [b] }, [2, 0, 0], 2], [{ 4: [a] }, [], 0], [{ 4: [b] }, [], 0], [{ 4: [c] }, [], 0]]) {
      const w = makeWeek(id, foot, seed, hits, calls, late); assert.ok(w.end.title && w.end.text.length <= 148, w.end.text);
      for (const m of w.briefs) { assert.ok(m.length >= 1 && m.length <= 7, `${m.length} messages`); for (const [from, text] of m) { assert.ok(from && text && text.length <= 200 && !/undefined|NaN|[—"]/.test(from + text), `${from}: ${text}`); } }
      const all = w.briefs.flat().map((m) => m[1]); assert.equal(new Set(all.filter((t) => !/staff are at|This stop/.test(t))).size, all.filter((t) => !/staff are at|This stop/.test(t)).length, 'no line twice in a week');
      for (const h of w.g.hits) if (h.day < 3) { const p = foot ? SC.RIDERS[h.id].next[h.how] : SC.CAST[h.id][{ help: 'later', sorry: 'sorry', leave: 'board' }[h.how]]; assert.ok(all.includes(p), `${h.name} was never heard from`); }
    }
  }
});
