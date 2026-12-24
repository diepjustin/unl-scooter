// Strangers: their name, their build and the words about them go together, no two are quite alike, and what they say fits its box.
import test from 'node:test';
import assert from 'node:assert/strict';
for (const f of ['land', 'story', 'story-foot', 'folk']) await import(`../src/${f}.js`);
const { SC } = globalThis, TYPES = Object.entries(SC.FOLK), r = SC.rng(4), WOMAN = /\b(she|her|hers)\b/i, MAN = /\b(he|him|his)\b/i;
const crowd = (n, east) => Array.from({ length: n }, () => { const traits = SC.makeFolk(r, { east }); return { traits, c: SC.stranger({ traits }, [], r) }; });

test('a stranger’s name, build and pronouns match', () => {
  const by = { m: new Set(), f: new Set() };
  for (const { traits: q, c } of crowd(4000, false)) {
    assert.equal(q.form > 0.45, q.sex === 'f'); assert.ok(!(q.sex === 'f' ? MAN : WOMAN).test(c.help), `${c.name}: ${c.help}`); assert.ok(!/[{}]/.test(c.say + c.help));
    if (q.sex === 'm') { assert.ok(!['long', 'pony', 'bun', 'bob', 'braid', 'wrap'].includes(q.hair), q.hair); assert.ok(!['skirt'].includes(q.legs) && q.top !== 'dress'); } else assert.ok(!(q.mouth > 3 && q.mouth < 7) && q.hair !== 'crop');
    if (!c.name.startsWith('Dr. ')) by[q.sex].add(c.name);
  }
  assert.deepEqual([...by.m].filter((n) => by.f.has(n)), []); assert.ok(by.m.size > 45 && by.f.size > 45, `${by.m.size} men's names, ${by.f.size} women's`);
});

test('the people of the story have names of their own, and nobody else gets one', () => {
  const story = [...Object.values(SC.CAST), ...Object.values(SC.RIDERS)], names = story.map((c) => c.name); assert.equal(new Set(names).size, names.length);
  for (const { c } of crowd(2000, true)) assert.ok(!names.includes(c.name), c.name);
  for (const c of story) { const f = c.look.traits.form > 0.45, text = JSON.stringify([c.who, c.help, c.talk]); assert.ok(f ? !/\bhe\b/i.test(c.who) : !/\bshe\b/i.test(c.who), text); }
});

test('strangers differ from each other', () => {
  for (const east of [false, true]) { const all = crowd(300, east), look = new Set(all.map(({ traits: q }) => [q.type, q.sex, q.hair, q.top, q.legs, q.shirt, q.hat].join())), types = new Set(all.map(({ traits: q }) => q.type)); assert.ok(look.size > 170, `${look.size} looks`); assert.ok(types.size > 12, `${types.size} kinds`); }
});

test('what strangers say fits its box and keeps to the house style', () => {
  const words = (t) => new Set(t.toLowerCase().match(/[a-z]{5,}/g) || []), long = [];
  for (const [id, t] of TYPES) {
    for (const w of t.who) if (w.length > 40) long.push(`${id}: ${w}`);
    for (const [say, help] of t.say) { if (say.length > 75) long.push(`${id} say ${say.length}: ${say}`); if (help.length > 114) long.push(`${id} help ${help.length}: ${help}`); for (const s of [say, help, ...t.who]) assert.ok(!/[—–"]| '|!!!/.test(s), s); for (const w of t.who) { const said = words(say); assert.deepEqual([...words(w)].filter((q) => said.has(q)), [], `${id}: ${w} / ${say}`); } }
  }
  assert.deepEqual(long, []);
});
