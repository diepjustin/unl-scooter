// The rules: riding, hitting people, being on time, and getting through the week.
(function (SC) {
  'use strict';
  // Time allowed for each of the ten classes, as a multiple of a clean run with no stops. The week starts gently and ends tight:
  // somebody who hits people and clips walls is late to about one in twenty of the first classes and one in four of the last.
  const SLACK = {
    city: { wheels: [2.0, 1.88, 1.82, 1.8, 1.68, 1.56, 1.2, 1.52, 1.48, 1.42], foot: [1.22, 1.26, 1.2, 1.2, 1.19, 1.19, 1.21, 1.19, 1.165, 1.165] },
    east: { wheels: [2.15, 2.4, 2.1, 2.1, 1.98, 1.85, 1.1, 1.8, 1.6, 1.55], foot: [1.18, 1.17, 1.16, 1.15, 1.15, 1.14, 1.16, 1.13, 1.13, 1.14] },
  };
  const R = 0.6, PER_DAY = 2, CUTOFF = 25, FOOT = SC.FOOT, THREE_FEET = 0.914 + 0.5; // plus half of each body

  // grip: how quickly the scooter follows its front wheel.
  SC.DAYS = [
    { name: 'Monday', sky: 'clear', peds: 90, cars: 7, pace: 1, grip: 12 },
    { name: 'Tuesday', sky: 'clear', peds: 170, cars: 9, pace: 1.1, grip: 12 },
    { name: 'Wednesday', sky: 'rain', peds: 120, cars: 11, pace: 1.35, grip: 4.5 },
    { name: 'Thursday', sky: 'dusk', peds: 150, cars: 10, pace: 1.15, grip: 12 },
    { name: 'Friday', sky: 'snow', peds: 120, cars: 9, pace: 1, grip: 3 },
  ];
  const START = [['9:30', '11:00'], ['9:30', '2:00'], ['8:30', '12:30'], ['9:30', '3:30'], ['8:30', '11:30']];
  const GRADES = [[0.3, 'A+', 4], [0.16, 'A', 4], [0.07, 'B', 3], [0, 'C', 2]];

  const STEADY = { top: 1, turn: 1, push: 1, grip: 1, grass: 1, sway: 0, step: 1 };

  const clean = () => ({ zone: 0, close: 0, side: 0, street: 0, dodged: 0, hit: 0 });
  SC.makeGame = function (map, seed) {
    const rand = SC.rng(seed ?? (Math.random() * 1e9) | 0), world = SC.makeWorld(map), traffic = SC.makeTraffic(world, rand);
    const me = { x: 0, y: 0, dir: 0, v: 0, vx: 0, vy: 0, lean: 0, down: 0, wobble: 0, safe: 0, boost: false, step: 0, off: false };
    const g = { mode: 'title', world, traffic, me, day: 0, leg: 0, results: [], hits: [], battery: 100, left: 0, limit: 1, view: 70, shake: 0, time: 0, plan: [], events: [], field: null, path: [], calls: 0, scene: null, walk: false, home: null, style: 'wheels', pal: false, threat: null, meet: '', zone: null, patrol: false, rules: clean() };
    const emit = (type, data) => g.events.push({ type, ...data }), trail = [];
    g.PER_DAY = PER_DAY; traffic.cast = SC.makeCasting(g, ((seed ?? Math.random() * 1e9) | 0) + 7);
    g.conditions = () => (g.style === 'roam' ? g.open || SC.OPEN.clear : SC.DAYS[g.day]);
    g.dest = () => (g.style === 'roam' ? g.errand?.to : g.plan[g.leg]);
    g.tardies = () => g.results.filter((r) => r.late).length;
    g.gpa = () => (g.results.length ? g.results.reduce((s, r) => s + r.points, 0) / g.results.length : 0);
    // Leave two people on the ground, or keep riding the zones, and staff are posted there from the next day.
    g.watched = () => g.style === 'foot' ? g.hits.some((h) => h.how === 'report' && h.day < g.day) : SC.fled(g.hits.filter((h) => h.day < g.day)) >= 2 || g.rules.zone >= 3;
    let inZone = 0, warned = false;

    const named = map.buildings.filter((b) => b.n).map((b) => { const q = SC.bounds(b.o); return { n: ([...map.dests, ...map.homes].find((d) => d.n === b.n) || {}).label || b.called || b.n, q }; });
    const place = (x, y) => {
      let best = 'the union', bd = 1e9;
      for (const { n, q } of named) { const d = Math.hypot(Math.max(q[0] - x, 0, x - q[2]), Math.max(q[1] - y, 0, y - q[3])); if (d < bd) { bd = d; best = n; } }
      return best;
    };

    function planDay(from) {
      const used = new Set([from.n]), out = []; let at = from;
      for (let i = 0; i < PER_DAY; i++) {
        const all2 = g.style === 'foot', f = world.field(at.x, at.y, all2), foot = !all2 && g.day === 3 && i === 0, lo = all2 ? 12 : foot ? 6.5 : 26, hi = all2 ? 23 : foot ? 13.5 : 50;
        const all = map.dests.filter((d) => !used.has(d.n)).map((d) => ({ d, s: world.seconds(f, d.x, d.y) }));
        let ok = all.filter((o) => o.s > lo && o.s < hi);
        // Some halls are far from everything, so take the nearest few instead.
        if (ok.length < 3) ok = all.sort((a, b) => Math.abs(a.s - lo) - Math.abs(b.s - lo)).slice(0, foot ? 2 : all2 ? 4 : 6);
        const fresh = ok.filter((o) => !g.results.some((r) => r.label === o.d.label)); if (fresh.length) ok = fresh;
        const { d } = ok[(rand() * ok.length) | 0];
        used.add(d.n); at = d;
        out.push({ ...d, course: d.courses[(rand() * d.courses.length) | 0], at: START[g.day][i] });
      }
      return out;
    }
    const put = (s) => { Object.assign(me, { x: s.x, y: s.y, v: 0, vx: 0, vy: 0, down: 0, wobble: 0, safe: 0, lean: 0, off: false }); world.collide(me, R); };

    g.setLeg = function () {
      const d = g.dest();
      g.pal = g.day === 3 && g.leg === 0; g.walk = g.style === 'foot' || g.pal;
      g.field = world.field(d.x, d.y, g.walk);
      g.path = world.route(g.field, me.x, me.y);
      g.par = g.walk ? g.path.reduce((s, p, i, a) => s + (i ? Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0), 0) / FOOT : world.seconds(g.field, me.x, me.y);
      g.limit = Math.round(g.par * SLACK[map.id][g.style === 'foot' ? 'foot' : 'wheels'][g.day * PER_DAY + g.leg] + 5); g.left = g.limit; g.calls = 0; g.repath = 0; g.scene = null; me.off = false; inZone = 0; warned = false;
      const p = g.path[Math.min(4, g.path.length - 1)]; if (p) me.dir = Math.atan2(p[1] - me.y, p[0] - me.x);
      trail.length = 0; traffic.riders.length = 0; traffic.hunt = g.walk; walker.reset(); // on foot, riders do not go round you
    };
    g.startDay = function () {
      const c = g.conditions(), home = map.homes.find((h) => h.n === g.home) || map.homes[(rand() * map.homes.length) | 0];
      Object.assign(traffic, { wantPeds: g.style === 'foot' ? Math.round(c.peds * 0.5) : c.peds, wantCars: c.cars, pedPace: c.pace, sky: c.sky, every: false, wantRiders: g.style === 'foot' ? 7 + g.day : 4 });
      g.leg = 0; g.battery = 100; g.patrol = g.watched(); g.meet = ''; put(home); g.plan = planDay(home);
      if (g.style === 'foot' || g.day === 3) {
        // From a far hall, the campus bus (or the walk with Eli) covers the first part of the way.
        const all = g.style === 'foot', f = world.field(g.plan[0].x, g.plan[0].y, all), [stop, far] = all ? [21, 25] : [14, 18], p = world.route(f, me.x, me.y).find(([x, y]) => world.seconds(f, x, y) < stop);
        if (p && world.seconds(f, me.x, me.y) > far) { put({ x: p[0], y: p[1] }); g.meet = place(me.x, me.y); }
      }
      traffic.reset(me); g.setLeg(); g.mode = 'brief';
    };
    g.newWeek = function (home = g.home, style = g.style) { g.home = home; g.style = style; g.kind = 'scooter'; g.day = 0; g.results = []; g.hits = []; g.rules = clean(); g.startDay(); };
    g.go = function () { if (g.mode === 'brief') { g.mode = 'ride'; me.safe = 1; emit('go'); } };
    g.over = () => g.results.length >= SC.DAYS.length * PER_DAY;
    g.next = function () {
      if (g.mode !== 'arrived') return;
      if (g.over()) { g.mode = 'report'; return; }
      if (g.leg + 1 < PER_DAY) { g.leg++; g.battery = Math.min(100, g.battery + 50); g.setLeg(); g.mode = 'brief'; } else { g.day++; g.startDay(); }
    };

    // Enough to pick the week back up at the start of the current class.
    g.save = () => (g.mode === 'title' || g.style === 'roam' ? null : { v: 2, campus: map.id, style: g.style, home: g.home, meet: g.meet, day: g.day, leg: g.leg, results: g.results, hits: g.hits, rules: g.rules, plan: g.plan.map((p) => [p.n, p.course, p.at]), x: me.x, y: me.y, mode: g.mode === 'ride' ? 'brief' : g.mode });
    g.load = function (s) {
      g.day = s.day; g.kind = 'scooter'; g.results = s.results; g.hits = s.hits; g.rules = { ...clean(), ...s.rules }; g.style = s.style === 'foot' ? 'foot' : 'wheels'; g.home = s.home ?? null; g.startDay(); g.leg = s.leg; g.meet = s.meet || '';
      g.plan = s.plan.map(([n, course, at]) => ({ ...map.dests.find((d) => d.n === n), course, at }));
      // The City map has since grown 200 m to the north, which moved every point in older saves.
      put(!s.v && map.id === 'city' ? { ...s, y: s.y + 200 } : s); traffic.reset(me); g.setLeg(); g.mode = s.mode;
    };

    function arrive(missed) {
      const f = g.left / g.limit, late = g.left < 0, row = GRADES.find(([m]) => f >= m);
      const helped = late && g.hits.some((h) => (h.how === 'help' || h.how === 'talk') && h.day === g.day && h.leg === g.leg);
      const grade = helped ? 'C' : missed ? 'F' : late ? 'D' : row[1], points = helped ? 2 : missed ? 0 : late ? 1 : row[2];
      g.results.push({ day: g.day, label: g.dest().label, course: g.dest().course, late, helped, missed, spare: Math.round(g.left), grade, points, calls: g.calls });
      g.mode = 'arrived'; me.v = me.vx = me.vy = 0; me.boost = false;
      emit('arrive', { late });
    }
    function tumble(t, why, kind) {
      if (me.safe > 0) return;
      me.down = t; me.safe = t + 1.4; me.v *= 0.2; me.vx *= 0.35; me.vy *= 0.35; g.shake = 1; emit('crash', { why, kind });
    }
    // Get off and walk the scooter, or get back on.
    g.dismount = function (off = !me.off) {
      if (g.mode !== 'ride' || g.style === 'roam' || g.walk || g.scene || me.down > 0 || off === me.off) return;
      me.off = off; me.v = Math.min(me.v, FOOT); me.lean = 0; emit(off ? 'off' : 'on');
    };
    // Riding in a priority zone. North-south riders may cross the corridor if they slow down.
    function policy(dt, surf, foot, speed) {
      const z = g.zone = world.zoneAt(me.x, me.y);
      if (!foot && surf === SC.SURF.ROAD) g.rules.street += speed * dt;
      // Scooters are not allowed on campus sidewalks. A marked crossing is part of the street, and counts as such.
      if (!foot && (surf === SC.SURF.PATH || surf === SC.SURF.STEPS)) g.rules[surf === SC.SURF.PATH && world.crossing(me.x, me.y) ? 'street' : 'side'] += speed * dt;
      const crossing = z?.k === 'corridor' && Math.abs(Math.sin(me.dir)) > 0.8 && speed < 5.5;
      if (!z) { inZone = 0; warned = false; return; }
      if (foot || crossing || speed < 1) return;
      inZone += dt;
      if (inZone < 1.5 || warned) return;
      warned = true; g.rules.zone++;
      if (g.patrol) { me.off = true; me.v = me.vx = me.vy = 0; me.down = 5; me.held = true; emit('stopped'); } else emit('zone');
    }

    // The way to go, for the arrow: the furthest point of the route, up to 25 m on, with nothing solid between. It never points through a building or a parked car.
    g.ahead = function (most = 12) {
      const p = g.path; for (let i = Math.min(most, p.length - 1); i > 0; i--) { if (world.free(me.x, me.y, p[i][0], p[i][1], 0.75)) return p[i]; }
      for (let i = Math.min(3, most, p.length - 1); i > 0; i--) if (world.free(me.x, me.y, p[i][0], p[i][1])) return p[i]; // a tight spot
      return p[0] || (g.dest() && [g.dest().x, g.dest().y]) || [me.x, me.y];
    };

    g.bell = function () {
      if (g.mode !== 'ride' || g.walk || me.off || g.scene || me.down > 0 || g.time - (g.rang || -9) < 0.5) return;
      g.rang = g.time; traffic.bell(me); emit('bell');
    };

    // You hit someone. On the way to class the clock does not stop while you decide what to do. In Free Roam it does.
    function strike(p, speed, dx, dy, d) {
      p.down = 30; p.calm = 30; p.hopX = (dx / d) * speed * 0.55; p.hopY = (dy / d) * speed * 0.55;
      me.v = me.vx = me.vy = 0; g.shake = 0.8;
      // You have already met anyone with a name. In Free Roam a stranger is who they look like; in the story modes they stand in for somebody who comes back later in the week.
      const free = g.style === 'roam', c = p.id ? null : free && !p.like ? SC.stranger(p, g.hits, rand) : SC.nextPerson(free ? g.hits.slice(-6) : g.hits, rand, g, p);
      emit('hit'); const cost = free ? g.bump('ped') : 0;
      if (!c) { p.down = 2; me.wobble = 1; return; }
      p.id = c.id; // a name for them, and nothing about how they look
      g.scene = { type: 'hit', cast: c, ped: p, place: place(me.x, me.y), phase: 'choose', t: 0, cost };
    }
    // Someone on wheels hit you.
    function struck(r) {
      const c = r.id ? null : SC.nextRider(g.hits, r.kind, rand, g, r); g.rules.hit++; g.shake = 1; emit('hit');
      if (!c || g.pal) { r.down = 1.2; tumble(1.7, 'rider', r.kind); return; }
      me.v = me.vx = me.vy = me.dash = 0; me.boost = false; Object.assign(r, { stop: true, id: c.id });
      r.dir = Math.atan2(me.y - r.y, me.x - r.x); r.x = me.x - Math.cos(r.dir) * 1.7; r.y = me.y - Math.sin(r.dir) * 1.7; world.collide(r, 0.5);
      g.scene = { type: 'struck', cast: c, ped: r, place: place(me.x, me.y), phase: 'choose', t: 0 };
    }
    const roam = SC.makeRoam(g, { map, world, traffic, me, rand, emit, put, place });
    const walker = SC.makeFoot(g, { world, traffic, me, rand, emit, trail, tumble, struck });
    g.choices = () => (g.style === 'foot' ? SC.FOOT_CHOICES : g.style === 'roam' ? roam.choices(g.scene?.cost) : SC.CHOICES);
    g.choose = function (how) {
      const s = g.scene, c = g.choices().find((q) => q.how === how);
      if (!s || s.phase !== 'choose' || !c) return;
      g.hits.push({ id: s.cast.id, name: s.cast.name, day: g.day, leg: g.leg, how, place: s.place });
      s.phase = how; s.t = c.secs; if (s.type === 'hit') s.ped.down = how === 'help' ? c.secs - 2 : 6;
      emit('choice', { how }); if (c.back) roam.amends(how, c.back); if (!c.secs) endScene();
    };
    // Two people who are talking turn to face each other, within about half a second of getting up. Before you go on, you turn back the way you were heading.
    const face = (o, to, dt) => { const a = SC.angle(to - o.dir); o.dir = SC.angle(o.dir + SC.clamp(a * Math.min(1, dt * 9), -7 * dt, 7 * dt)); };
    function talk(s, dt) {
      const p = s.ped, to = Math.atan2(p.y - me.y, p.x - me.x); s.way ??= me.dir;
      if (s.type === 'struck') { if (s.phase !== 'choose') { face(me, s.t > 0.45 ? to : s.way, dt); face(p, to + Math.PI, dt); } return; }
      if (p.down < 0.8) face(p, to + Math.PI, dt); if (p.down <= 0) { p.wait = 0.3; p.kerb = null; } // back on their feet, they stay for as long as you do
    }
    function talking(dt) {
      const s = g.scene; if (s.phase === 'choose') { s.t += dt; if (s.type === 'hit') s.ped.down = Math.max(s.ped.down, 3); } // they stay down until you say something
      else if ((s.t -= dt) <= 0) endScene();
      if (g.scene) talk(s, dt);
    }
    function endScene() { me.safe = 1.6; if (g.scene?.way !== undefined) me.dir = g.scene.way; if (g.scene?.type === 'struck') { g.scene.ped.stop = false; g.scene.ped.near = 99; } g.scene = null; emit('sceneEnd'); }

    // In a tight corner two walls can push you into each other. Never leave anyone inside one.
    function ride(dt, inp) {
      const { x, y } = me; move(dt, inp);
      if (world.surface(me.x, me.y) === SC.SURF.WALL && world.surface(x, y) !== SC.SURF.WALL) Object.assign(me, { x, y, v: 0, vx: 0, vy: 0 });
      // Held between two things: the wheels are not really turning, so start again from nothing.
      const v = Math.hypot(me.vx, me.vy); me.pin = v > 1 && Math.hypot(me.x - x, me.y - y) < v * dt * 0.25 ? (me.pin || 0) + dt : Math.max(0, (me.pin || 0) - dt * 2); if (me.pin > 0.3) me.v = me.vx = me.vy = 0;
      // Trying and getting nowhere in a pocket, as between a trunk and a wall or two parked cars: breathe in, turn to the nearest open side and slide out.
      // A bare wall met square on still stops you.
      me.thin = Math.max(0, (me.thin || 0) - dt); const w = me.wedge ??= { x, y, t: 0 }, tries = inp.gas > 0.3 || Math.hypot(inp.x || 0, inp.y || 0) > 0.3;
      if (!tries || me.down > 0) { me.out = null; Object.assign(w, { x: me.x, y: me.y, t: 0 }); return; }
      if (me.out) {
        const o = me.out; me.dir = SC.angle(me.dir + SC.clamp(SC.angle(o.a - me.dir), -7 * dt, 7 * dt)); const px = me.x, py = me.y; me.x += Math.cos(o.a) * 2.4 * dt; me.y += Math.sin(o.a) * 2.4 * dt; world.collide(me, 0.3);
        if (world.surface(me.x, me.y) === SC.SURF.WALL) Object.assign(me, { x: px, y: py }); if ((o.t -= dt) <= 0) me.out = null; Object.assign(w, { x: me.x, y: me.y, t: 0 }); return;
      }
      if (Math.hypot(me.x - w.x, me.y - w.y) > 0.4) Object.assign(w, { x: me.x, y: me.y, t: 0 });
      else if ((w.t += dt) > 0.6 && world.postBy(me.x, me.y, 3)) { w.t = 0; me.thin = 1; const a = wayOut(); if (a !== null) me.out = { a, t: 0.9 }; }
    }
    // The open side nearest to the way you face, with room to ride on if there is any, or null.
    function wayOut() {
      for (const far of [6, 2.2, 1.2]) for (let k = 0; k < 13; k++) for (const s of k && k < 12 ? [1, -1] : [1]) { const a = me.dir + (s * k * Math.PI) / 12; if (world.free(me.x, me.y, me.x + Math.cos(a) * far, me.y + Math.sin(a) * far) && world.inside(me.x + Math.cos(a) * far, me.y + Math.sin(a) * far)) return SC.angle(a); }
      return null;
    }
    // Scrape along a wall and round a pole, bin or trunk, where a dead stop would feel like glue. Only a wall met square on holds you.
    function slip(n, dt, swing) {
      let tx = -n.y, ty = n.x, along = me.vx * tx + me.vy * ty;
      if (n.post && Math.abs(along) < 0.6) {
        // Met head on: go round whichever side has the better ground, or the side you are steering to.
        const ground = (s) => { const f = world.surface(me.x + (tx * s - n.x) * 1.3, me.y + (ty * s - n.y) * 1.3); return f === SC.SURF.WALL || f === SC.SURF.WATER ? 0 : SC.PACE[f]; }, gap = ground(1) - ground(-1), lean = tx * -Math.sin(me.dir) + ty * Math.cos(me.dir);
        // Then keep going round the same way, or a rack of posts would pass you back and forth between them.
        along = Math.abs(swing) > 0.012 ? swing * lean : g.time - (me.roundAt ?? -9) < 1 ? me.round : gap || along || lean; me.round = Math.sign(along) || 1; me.roundAt = g.time;
      }
      if (along < 0) { tx = -tx; ty = -ty; along = -along; }
      const off = SC.angle(Math.atan2(ty, tx) - me.dir);
      if (!n.post && Math.abs(off) > 1.05) return;
      if (swing * off > -1e-4) me.dir = SC.angle(me.dir + SC.clamp(off, -(n.post ? 5 : 2.6) * dt, (n.post ? 5 : 2.6) * dt)); // never against the way you steer
      const keep = Math.max(me.vx * tx + me.vy * ty, n.post && !(me.pin > 0.3) ? 2.2 : 0); me.vx = tx * keep; me.vy = ty * keep; me.v = Math.max(me.v, keep * (1 - 0.5 * dt));
    }
    function move(dt, inp) {
      const c = g.conditions(), surf = world.surface(me.x, me.y), foot = g.walk || me.off, V = g.style === 'roam' ? SC.RIDES[g.kind] : STEADY, free = g.style === 'roam';
      const byStick = inp.steer === undefined;
      let mag = byStick ? Math.min(1, Math.hypot(inp.x, inp.y)) : SC.clamp(inp.gas, -1, 1); if (me.down > 0) { me.down -= dt; mag = 0; } else me.held = false;
      me.safe -= dt; me.wobble = Math.max(0, me.wobble - dt);
      me.boost = !!inp.boost && mag > 0.2 && g.battery > 0 && me.down <= 0 && !me.off;
      g.battery = SC.clamp(g.battery + (me.boost ? (foot ? -20 : -26) : foot ? 7 : 3) * dt, 0, 100);
      let top = (foot ? Math.min(FOOT, SC.PACE[surf]) : SC.PACE[surf]) * mag * (me.boost ? (foot ? 1.5 : 1.4) : 1) * (me.wobble > 0 ? 0.6 : 1) * V.top * (surf === SC.SURF.GRASS || surf === SC.SURF.TURF ? V.grass : 1), swing = 0;
      if (mag < 0) top = me.v > 0.3 ? 0 : -1.8;
      // Hills: the motor slows on the way up and runs on a little coming down.
      if (mag > 0) top *= 1 - SC.clamp(world.land.slope(me.x, me.y, me.dir) * (foot ? 0.8 : 2.2), -0.18, 0.3);
      const rate = (foot ? 5 : 7.5) - Math.min(foot ? 1 : 3.6, me.v * 0.28);
      if (byStick) {
        if (mag > 0.1) {
          const want = SC.angle(Math.atan2(inp.y, inp.x) - me.dir);
          swing = SC.clamp(want, -rate * dt, rate * dt);
          if (Math.abs(want) > 1.2) top = Math.min(top, 4);
        }
      } else if (me.down <= 0) swing = inp.steer * (foot ? 3.1 : me.v > 2 ? 2.7 - Math.min(0.9, me.v * 0.06) : 2.3) * dt * (me.v < -0.2 ? -1 : 1);
      swing *= V.turn; if (V.sway && me.v > 1) swing += Math.sin(g.time * 3.1) * V.sway * dt;
      me.dir = SC.angle(me.dir + swing);
      const push = mag < 0 ? 22 : me.v < top ? (foot ? 10 : me.boost ? 24 : 17) : mag < 0.1 ? 5 : 13;
      me.v += SC.clamp(top - me.v, -push * dt, push * dt * V.push);
      me.lean += ((swing / dt) * me.v * 0.016 - me.lean) * Math.min(1, dt * 9);
      const k = 1 - Math.exp(-(foot ? (c.sky === 'snow' ? 6 : 12) : c.grip * V.grip) * dt * (me.down > 0 ? 0.4 : 1));
      me.vx += (Math.cos(me.dir) * me.v - me.vx) * k; me.vy += (Math.sin(me.dir) * me.v - me.vy) * k;
      me.x += me.vx * dt; me.y += me.vy * dt; me.step += me.v * dt * 1.9 * V.step;
      const n = world.collide(me, me.thin > 0 ? 0.3 : R, false, me.dir);
      if (n) {
        const into = me.vx * n.x + me.vy * n.y;
        if (into < 0) {
          me.vx -= n.x * into; me.vy -= n.y * into;
          if (into < -11) tumble(0.9, 'wall');
          else if (into < -5) { g.shake = Math.max(g.shake, 0.4); emit('thud'); }
          const crew = into < -1.5 && Math.abs(g.time - (g.told ?? -9)) > 5 && map.crews && map.crews.find((c) => c.near(me.x, me.y)); if (crew) { g.told = g.time; g.words = (g.words ?? -1) + 1; emit('crew', { say: crew.lines[g.words % crew.lines.length] }); }
          const fwd = me.vx * Math.cos(me.dir) + me.vy * Math.sin(me.dir); me.v = me.v < 0 ? Math.min(0, fwd) : Math.max(0, fwd);
          if (mag > 0 && me.down <= 0) slip(n, dt, swing);
        }
      }
      const speed = Math.hypot(me.vx, me.vy);
      if (!foot && surf === SC.SURF.STEPS && speed > 2) g.shake = Math.max(g.shake, 0.18);
      for (const p of traffic.peds) {
        const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 0.01;
        if (d < 0.85 && p.down <= 0 && me.down <= 0) {
          if (!foot && speed > 4.5 && me.safe <= 0) { strike(p, speed, dx, dy, d); return; }
          p.hopX = (dx / d) * 2.5; p.hopY = (dy / d) * 2.5; p.hop = 0.25; if (p.calm <= 0) { p.calm = 4; emit('brush'); }
        } else if (!foot && d < 2.6 && speed > 4.5 && p.calm <= 0 && p.down <= 0 && dx * me.vx + dy * me.vy < 0) {
          // Level with someone: the policy wants three feet of room. A bell and a wide berth earn some charge.
          if (free) { if (d < roam.CLOSE && g.near(p, p.vx, p.vy)) { p.calm = 6; g.pass('ped', d, p); } } else if (d < THREE_FEET) { p.calm = 6; g.calls++; g.rules.close++; emit('close'); } else if (p.heard > 0) { p.calm = 6; g.battery = Math.min(100, g.battery + 10); emit('room'); }
        }
      }
      if (!g.walk) for (const r of traffic.riders) if (!r.walking && !(r.down > 0) && me.safe <= 0 && Math.hypot(r.x - me.x, r.y - me.y) < 0.95) { r.down = 2; if (free) g.bump('rider'); tumble(1.2, 'riders', r.kind); }
        else if (free && speed > 4.5 && !(r.down > 0) && me.down <= 0) { const dx = r.x - me.x, dy = r.y - me.y, d = Math.hypot(dx, dy); if (d < 1.7 && dx * me.vx + dy * me.vy < 0 && g.near(r, Math.cos(r.dir) * (r.now || 0), Math.sin(r.dir) * (r.now || 0))) g.pass('rider', d - 0.25, r); }
      if (free) g.zone = world.zoneAt(me.x, me.y); else policy(dt, surf, foot, speed);
      for (const car of traffic.cars) {
        if (!traffic.touches(car, me.x, me.y, R)) {
          // Close enough to feel it go by.
          if (free && car.v > 2 && speed > 4.5 && me.down <= 0 && traffic.touches(car, me.x, me.y, R + 0.8) && g.near(car, Math.cos(car.dir) * car.v, Math.sin(car.dir) * car.v)) g.pass('car', 2, car);
          continue;
        }
        const a = Math.atan2(me.y - car.y, me.x - car.x);
        if (me.safe <= 0 && (car.v > 2 || speed > 5)) { if (free) g.bump('car'); tumble(1.5, 'car'); me.vx += Math.cos(a) * 7; me.vy += Math.sin(a) * 7; car.v = 0; }
        me.x += Math.cos(a) * 6 * dt; me.y += Math.sin(a) * 6 * dt; world.collide(me, R);
      }
    }

    // Steers along the route. Drives the title screen and the tests.
    g.pilot = function () {
      const p = g.path; if (!p.length) return { x: 0, y: 0 };
      let bi = 0, bd = 1e9; p.forEach(([x, y], i) => { const d = Math.hypot(x - me.x, y - me.y); if (d < bd) { bd = d; bi = i; } });
      const t = g.ahead(bi + 3), dx = t[0] - me.x, dy = t[1] - me.y, d = Math.hypot(dx, dy) || 1;
      return { x: dx / d, y: dy / d, boost: false, off: !!world.zoneAt(me.x, me.y) };
    };

    g.step = function (dt, inp) {
      g.time += dt; g.shake = Math.max(0, g.shake - dt * 2.2); traffic.scene = g.scene;
      traffic.step(dt, me, g.view, g.mode === 'ride');
      if (g.mode !== 'ride') return;
      if (g.style === 'roam') { if (g.scene) talking(dt); else ride(dt, inp); roam.step(dt); for (const r of traffic.riders) r.walking = false; return; }
      const was = g.left; g.left -= dt;
      if (was > 10 && g.left <= 10) emit('hurry');
      if (was > 0 && g.left <= 0) emit('late');
      if (g.scene) {
        talking(dt);
        // Saying nothing until the class is missed counts as leaving, or as waving it off, so the day can go on.
        if (g.scene?.phase === 'choose' && g.left < -CUTOFF) { g.choose(g.style === 'foot' ? 'wave' : 'leave'); if (g.scene) endScene(); arrive(true); }
        return;
      }
      if (inp.off !== undefined) g.dismount(inp.off);
      ride(dt, inp); if (g.walk && !g.scene) walker.step(dt); else for (const r of traffic.riders) r.walking = !!(r.polite && world.zoneAt(r.x, r.y));
      if ((g.repath -= dt) <= 0) { g.path = world.route(g.field, me.x, me.y); g.repath = 0.25; }
      const d = g.dest();
      if (!g.scene && Math.hypot(d.x - me.x, d.y - me.y) < 3.2 && me.down <= 0) arrive(false);
      else if (!g.scene && g.left < -CUTOFF) arrive(true);
    };
    return g;
  };
})((globalThis.SC = globalThis.SC || {}));
