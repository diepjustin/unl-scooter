// Things to do in Free Roam: errands between buildings, and a stamp for every class building you ride up to.
(function (SC) {
  'use strict';
  const NEAR = 3.4, STAMP_AT = 7, STAMP_PAYS = 250, CAREFUL = 300, SLACK = 1.75; // a star is worth 300 to 600 points, more for a longer ride
  // What you carry. It finishes the line "<load> to Love Library".
  const LOADS = ['Two coffees', 'A forgotten laptop', 'Overdue library books', 'A lab coat', 'A phone charger', 'A box of flyers', 'A signed add-drop form', 'A dry umbrella', 'A trombone', 'A tray of seedlings', 'A poster tube', 'Three sandwiches'];

  SC.makeErrands = function (g, { map, world, me, rand, emit }) {
    const halls = map.dests, far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); let last = '', lately = [], wait = 0, rode = 0, was = null, began = [];
    // Three halls within a short ride that have something to carry.
    function offer() {
      const by = halls.filter((h) => h.n !== last && far(h, me) > 25).sort((a, b) => far(a, me) - far(b, me)).slice(0, 7), out = [];
      while (out.length < 3 && by.length) out.push(by.splice((rand() * by.length) | 0, 1)[0]);
      g.offers = out; began = out.map((o) => far(o, me));
    }
    function begin(from) {
      const f = world.field(from.x, from.y), all = halls.filter((h) => h.n !== from.n && !lately.includes(h.n)).map((h) => ({ h, s: world.seconds(f, h.x, h.y) })).filter((o) => Number.isFinite(o.s));
      let ok = all.filter((o) => o.s > 18 && o.s < 48); if (ok.length < 3) ok = all.sort((a, b) => Math.abs(a.s - 30) - Math.abs(b.s - 30)).slice(0, 4);
      const { h, s } = ok[(rand() * ok.length) | 0], fresh = LOADS.filter((l) => !lately.includes(l)), load = fresh[(rand() * fresh.length) | 0], limit = Math.round((s * SLACK) / Math.min(1, SC.RIDES[g.kind].top) + 6);
      g.errand = { to: h, from, load, limit, left: limit, pays: Math.round(SC.clamp(16 + s * 0.8, 30, 60)) * 10, hits: g.roam.hits };
      lately = [h.n, load, ...lately].slice(0, 8); // nothing comes round again within four errands
      g.field = world.field(h.x, h.y); g.path = world.route(g.field, me.x, me.y); g.repath = 0.25; g.offers = [];
      emit('errand', { load: g.errand.load, name: h.label, secs: limit });
    }
    function end(e, how) { last = e.to.n; g.errand = null; g.field = null; g.path = []; wait = 2.5; if (how) emit(how, { name: e.to.label }); }
    function done(e) {
      const part = e.left / e.limit, stars = part > 0.36 ? 3 : part > 0.16 ? 2 : 1, careful = g.roam.hits === e.hits, points = stars * e.pays + (careful ? CAREFUL : 0), R = g.roam;
      R.score += points; R.errands++; R.stars += stars; end(e); emit('delivered', { name: e.to.label, stars, careful, points });
    }
    function stamp(h) { g.stamps.add(h.n); g.roam.stamps++; g.roam.score += STAMP_PAYS; emit('stamp', { name: h.label, have: g.stamps.size, of: halls.length, points: STAMP_PAYS }); }

    return {
      // stamps: the halls visited before, by name.
      reset(stamps) { const real = new Set(halls.map((h) => h.n)); g.stamps = new Set([...(stamps || [])].filter((n) => real.has(n))); g.errand = null; g.offers = []; last = ''; lately = []; wait = 1; rode = 0; was = null; },
      // Teleporting drops what you were carrying, and does not count as riding up to a hall.
      warped() { if (g.errand) end(g.errand, 'dropped'); g.offers = []; wait = 1; rode = 0; was = null; },
      // While you are talking to somebody you hit, whoever is waiting for you goes on waiting.
      wait(dt) { const e = g.errand; if (e && (e.left -= dt) <= 0) end(e, 'expired'); },
      step(dt) {
        if (was) rode += Math.min(2, far(was, me)); was = { x: me.x, y: me.y };
        if (rode > 30 && me.down <= 0) { const h = halls.find((q) => !g.stamps.has(q.n) && far(q, me) < STAMP_AT); if (h) stamp(h); }
        const e = g.errand;
        if (e) {
          e.left -= dt; if ((g.repath -= dt) <= 0) { g.path = world.route(g.field, me.x, me.y); g.repath = 0.25; }
          if (far(e.to, me) < NEAR && me.down <= 0) done(e); else if (e.left <= 0) end(e, 'expired');
          return;
        }
        if (wait > 0) { if ((wait -= dt) <= 0) offer(); return; }
        const at = g.offers.find((o) => far(o, me) < NEAR); if (at && me.down <= 0 && rode > 5) { begin(at); return; }
        // Ride away from all three, and closer halls take over.
        if (g.offers.length && g.offers.every((o, i) => far(o, me) > Math.max(200, began[i] + 80))) offer();
      },
    };
  };
})((globalThis.SC = globalThis.SC || {}));
