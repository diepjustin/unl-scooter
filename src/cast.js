// Who everybody on the path is. People from the story walk about as themselves from the start, and everyone else keeps the look
// they came with, so nobody turns into another person when you hit them, or when they hit you. Strangers are made in folk.js.
(function () {
  const SC = (globalThis.SC = globalThis.SC || {});
  // The people of the story who have grey or white hair.
  const grey = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return Math.min(...v) > 145 && Math.max(...v) - Math.min(...v) < 24; };
  const free = (g, o, list) => { const pool = Object.values(o.kind ? SC.RIDERS : SC.CAST), here = g.world.map.id; return pool.filter((c) => (!c.on || c.on === here) && (!o.kind || c.kind === o.kind) && !g.hits.some((h) => h.id === c.id) && !list.some((q) => q !== o && q.like === c.id)); };

  // Gives everyone who appears a build and an age, and lets some of them be a person from the story who is not out yet.
  SC.makeCasting = function (g, seed) {
    const rand = SC.rng(seed), next = new Map();
    return (o, list) => {
      if (!o.kind && list.every((q) => q === o)) next.clear(); // a fresh crowd
      const traits = SC.makeFolk(rand, { east: g.world.map.id === 'east', friend: o.lead?.traits?.type }); Object.assign(o, { id: undefined, like: undefined, self: undefined, traits, carry: o.kind ? '' : SC.carries(traits) }); if (o.carry) o.phone = false; if ((g.style === 'roam' && o.kind) || rand() > (o.kind ? 0.75 : 0.45)) return;
      const out = free(g, o, list).filter((c) => (next.get(c.id) || 0) <= g.time); if (!out.length) return; const c = out[(rand() * out.length) | 0]; next.set(c.id, g.time + 20);
      Object.assign(o, c.look, { like: c.id, carry: c.prop || '', traits: { ...c.look.traits, ...(c.prop === 'cane' && { aid: 'white' }) } }); if (o.carry) o.phone = false;
    };
  };

  // Of the people you can still meet, those the person in front of you could be: themselves, or somebody of the same build and age with nothing in their hands.
  SC.couldBe = function (o, left, all, about) {
    const self = all.filter((c) => c.id === o.like); if (self.length) return self;
    // Nobody is given the name of somebody who is out here as themselves.
    const spare = all.filter((c) => !about.some((q) => q !== o && q.like === c.id)); if (spare.length) all = spare; left = left.filter((c) => all.includes(c));
    const form = o.traits?.form ?? 0.5, old = !!o.traits?.old || (!!o.like && grey(o.hair)), odd = (c) => { const f = c.look.traits?.form ?? 0.5; return (f > 0.45 !== form > 0.45 && f !== 0.5 ? 8 : 0) + (grey(c.look.hair) !== old ? 3 : 0) + (c.prop ? 2 : 0); };
    // Anyone who fits will do, even from last week, before somebody who does not.
    const best = Math.min(...all.map(odd)), fit = left.filter((c) => odd(c) === best); return fit.length ? fit : all.filter((c) => odd(c) === best);
  };
})();
