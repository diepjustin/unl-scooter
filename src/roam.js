// Free Roam: no class and no clock. Pass close to people for points, and lose points for hitting them. Whoever you hit has something to say about it.
// Say sorry and you get some of those points back. Stay and help and you get more.
(function (SC) {
  'use strict';
  const CLOSE = 0.914 + 0.5, RAZOR = 1.08, HOLD = 8, MOST = 5, FAST = 7, AGAIN = 45; // FAST: how quickly you must be passing them, in metres a second. AGAIN: seconds before the same one counts again  HOLD: seconds a streak lives after its last near miss
  // top, turn, push, grip: compared with the scooter  grass: speed kept on grass  sway: how much it wanders  pays: points multiplier  step: how fast the legs go
  SC.RIDES = {
    scooter: { name: 'Scooter', top: 1, turn: 1, push: 1, grip: 1, grass: 1, sway: 0, pays: 1, step: 1, about: 'Quick and steady.' },
    bike: { name: 'Bike', top: 1.14, turn: 0.8, push: 0.75, grip: 1.1, grass: 1.25, sway: 0, pays: 1, step: 0.45, about: 'The fastest. Turns wide.' },
    unicycle: { name: 'Unicycle', top: 0.74, turn: 1.4, push: 0.8, grip: 1.3, grass: 0.9, sway: 0.4, pays: 2, step: 0.8, about: 'Slow and wobbly. Double points.' },
    skates: { name: 'Rollerblades', top: 0.9, turn: 1.15, push: 0.8, grip: 0.55, grass: 0.55, sway: 0, pays: 1.2, step: 0.45, about: 'You glide through turns. Hates grass.' },
    board: { name: 'Skateboard', top: 0.98, turn: 0.88, push: 0.65, grip: 0.5, grass: 0.45, sway: 0, pays: 1.4, step: 1, about: 'You drift. Hates grass even more.' },
  };
  // Free Roam in each kind of weather. grip: as for the days of the week.
  SC.OPEN = { clear: { name: 'Clear', grip: 12 }, dusk: { name: 'Dusk', grip: 12 }, rain: { name: 'Rain', grip: 4.5 }, snow: { name: 'Snow', grip: 3 } };
  for (const k of Object.keys(SC.OPEN)) SC.OPEN[k].sky = k;
  // What each near miss is worth, and the least each hit costs. A hit always costs more than your best near miss of the ride has paid.
  const PASS = { ped: [50, 100], rider: [75, 125], car: [100, 100] }, COST = { ped: 300, rider: 200, car: 150 };
  // How much of what a hit cost you comes back. Never all of it, or hitting people would be free.
  const BACK = { sorry: 1 / 3, help: 2 / 3 };

  SC.makeRoam = function (g, { map, world, traffic, me, rand, emit, put, place }) {
    const today = SC.makeToday(g, { map, me, emit }), errands = SC.makeErrands(g, { map, world, me, rand, emit, ran: (stars, careful) => { again(); today.ran(stars, careful); }, stamped: () => again() }); g.offers = []; g.errand = null; g.stamps = new Set();
    const fresh = () => ({ errands: 0, stars: 0, stamps: 0, score: 0, chain: 0, hold: 0, best: 0, close: 0, hits: 0, far: 0, secs: 0, top: 0 });
    g.roam = fresh(); g.kind = 'scooter';
    // A delivery or a stamp keeps a streak alive.
    function again() { if (g.roam.chain) g.roam.hold = HOLD; }
    // sky: clear, rain, dusk or snow  stamps: halls visited on earlier rides  day, saved: which day's list to do, and what is done of it
    g.freeRoam = function (home, kind, sky, stamps, day, saved) {
      const from = map.homes.find((h) => h.n === home) || map.homes[0], [vx, vy] = map.view;
      Object.assign(g, { style: 'roam', open: SC.OPEN[sky] || SC.OPEN.clear, home: from.n, kind: SC.RIDES[kind] ? kind : 'scooter', roam: fresh(), day: 0, leg: 0, plan: [], path: [], field: null, results: [], hits: [], scene: null, zone: null, threat: null, walk: false, pal: false, patrol: false, battery: 100, meet: '' });
      Object.assign(traffic, { wantPeds: 170, wantCars: 9, wantRiders: 8, pedPace: 1.05, sky: g.open.sky, every: true, hunt: false });
      errands.reset(stamps); today.reset(day, saved); put(from); me.dir = Math.atan2(vy - me.y, vx - me.x); traffic.reset(me); me.safe = 1; g.mode = 'ride'; emit('go');
    };
    g.swap = function () {
      if (g.mode !== 'ride' || g.style !== 'roam' || g.scene || me.down > 0) return;
      const all = Object.keys(SC.RIDES); g.kind = all[(all.indexOf(g.kind) + 1) % all.length]; emit('swap', { kind: g.kind });
    };
    g.finish = function () { if (g.style === 'roam' && g.mode === 'ride') { g.mode = 'report'; g.scene = null; me.v = me.vx = me.vy = 0; me.boost = false; } };
    // Where you would land for a point on the map: at the door of a building, on open ground that can be ridden away from, or on the nearest path.
    const { WALL, WATER } = SC.SURF, doors = [...map.dests, ...map.homes]; let reach = null;
    const holds = (b, x, y) => { let on = false; const r = b.o; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on; };
    // Open ground that joins up with the rest of campus. A spot that needs more than a small nudge is too tight to stand in.
    function open(x, y) {
      const s = world.surface(x, y); if (s === WALL || s === WATER || !world.inside(x, y)) return null;
      const o = { x, y }; for (let i = 0; i < 4 && world.collide(o, 0.6); i++); if (Math.hypot(o.x - x, o.y - y) > 1.5 || world.surface(o.x, o.y) === WALL) return null;
      reach = reach || world.field(map.homes[0].x, map.homes[0].y); return Number.isFinite(world.seconds(reach, o.x, o.y)) ? o : null;
    }
    // The nearest point on any path, and the way the path runs there.
    function onPath(x, y) {
      let best = null, bd = 1e9;
      for (const n of world.walks) for (const { n: m } of n.to) {
        const dx = m.x - n.x, dy = m.y - n.y, t = SC.clamp(((x - n.x) * dx + (y - n.y) * dy) / (dx * dx + dy * dy || 1), 0, 1), px = n.x + dx * t, py = n.y + dy * t, d = Math.hypot(px - x, py - y);
        if (d >= bd) continue; const o = open(px, py); if (o) { bd = d; best = { ...o, dir: Math.atan2(dy, dx) }; }
      }
      return best;
    }
    g.landing = function (x, y) {
      const at = map.buildings.find((b) => b.n && holds(b, x, y)), door = at && doors.find((d) => d.n === at.n);
      if (door && world.surface(x, y) === WALL) return { x: door.x, y: door.y, dir: Math.atan2(door.ny ?? 1, door.nx ?? 0), name: door.label };
      const free = open(x, y), path = onPath(x, y); if (!free && !path) return null;
      const p = free ? { ...free, dir: path ? path.dir : 0 } : path; return { ...p, name: at && !free ? at.called || at.n : `near ${place(p.x, p.y)}` };
    };
    // Teleport. It ends a streak, so it cannot be used to carry one across campus.
    g.warp = function (to) {
      if (g.style !== 'roam' || g.mode !== 'ride' || g.scene || !to) return false;
      put(to); me.dir = to.dir; me.safe = 1.5; me.boost = false; g.roam.chain = g.roam.hold = 0; g.shake = 0; traffic.reset(me); emit('warp', { name: to.name }); errands.warped(); today.warped(); return true;
    };
    // Was that a near miss worth paying for? vx, vy: how fast they were moving themselves.
    g.near = function (o, vx = 0, vy = 0) {
      if (Math.hypot(me.vx - vx, me.vy - vy) < FAST || Math.hypot(me.vx, me.vy) < 4.5 || g.time - (o.met ?? -99) < AGAIN || world.crossed(me.x, me.y, o.x, o.y)) return false;
      o.met = g.time; return true;
    };
    // `o` went by at `d` metres. Each near miss within eight seconds of the last is worth more. side: 1 if they were on your right, -1 on your left
    g.pass = function (who, d, o) {
      const R = g.roam, razor = d < RAZOR; R.chain++; R.hold = HOLD; R.close++; R.best = Math.max(R.best, R.chain);
      const times = Math.min(MOST, R.chain), points = Math.round((PASS[who][razor ? 1 : 0] * times * SC.RIDES[g.kind].pays) / 5) * 5;
      R.score += points; R.top = Math.max(R.top, points); g.battery = Math.min(100, g.battery + 15); emit('pass', { who, razor, points, times, side: o && (o.y - me.y) * Math.cos(me.dir) < (o.x - me.x) * Math.sin(me.dir) ? -1 : 1 }); today.passed(razor);
    };
    g.bump = function (who) { const R = g.roam, cost = Math.max(COST[who], Math.ceil((R.top * 1.2) / 10) * 10); R.score -= cost; R.hits++; R.chain = 0; R.hold = 0; today.bumped(); emit('bump', { who, points: -cost }); return cost; };
    // How much of a streak's time is left, from 0 to 1.
    g.lasts = () => (g.roam.chain ? Math.max(0, g.roam.hold / HOLD) : 0);
    return {
      CLOSE,
      // What you can do about it, and what each is worth. cost: what the hit took from you.
      choices: (cost = 0) => SC.CHOICES.map((c) => { const back = Math.round((cost * (BACK[c.how] || 0)) / 10) * 10; return { ...c, back, cost: back ? `Get ${back.toLocaleString()} points back` : 'Get nothing back' }; }),
      amends(how, points) { g.roam.score += points; emit('amends', { how, points }); },
      step(dt) { const R = g.roam; if (g.scene) return; R.secs += dt; R.far += Math.abs(me.v) * dt; if (R.hold > 0 && (R.hold -= dt) <= 0) R.chain = 0; errands.step(dt); today.step(); },
    };
  };
})((globalThis.SC = globalThis.SC || {}));
