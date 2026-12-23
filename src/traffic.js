// Everyone else on campus: students on the paths and cars on the streets.
(function (SC) {
  'use strict';
  const SHIRTS = ['#c8202f', '#c8202f', '#f3ead8', '#2f4a6d', '#5a6b3b', '#d9902f', '#6b4a7a', '#33383d', '#8fb3bf'];
  const HAIR = ['#2b1d16', '#4a2f1d', '#8a5a2b', '#c99a4b', '#1a1614', '#7a3320'];
  const SKIN = ['#f0c9a4', '#d9a273', '#a86f45', '#7a4a2c', '#5a3521'];
  const PAINT = ['#d8d5cc', '#3b4a57', '#8d2430', '#2c2f33', '#6f8896', '#b9a26a', '#f2efe6'];
  const pick = (r, a) => a[(r() * a.length) | 0];

  SC.makeTraffic = function (world, rand) {
    const T = { peds: [], cars: [], riders: [], wantPeds: 60, wantCars: 8, wantRiders: 0, pedPace: 1 };
    SC.roadCars = T.cars; // vehicles.js draws these

    // No building stands between two points.
    const open = (x0, y0, x1, y1) => { for (let i = 1, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2); i < n; i++) if (world.surface(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n) === SC.SURF.WALL) return false; return true; };
    // Could the player be looking at this spot? Nobody appears or disappears there. Behind the title screen the camera turns, so every side counts.
    let eye = null, beat = 0;
    function seen(x, y, far) {
      if (!eye) return false; const dx = x - eye.x, dy = y - eye.y, d = Math.hypot(dx, dy); if (d > far) return false;
      if (d > 30 && T.riding && dx * Math.cos(eye.dir) + dy * Math.sin(eye.dir) < 0.5 * d) return false;
      return open(eye.x, eye.y, x, y);
    }
    const SIGHT = { ped: 114, rider: 129, car: 205 }; // how far off each is still drawn, or clear enough to notice
    function spot(nodes, me, near, far, sight) {
      for (let i = 0; i < 40; i++) {
        const n = nodes[(rand() * nodes.length) | 0], d = Math.hypot(n.x - me.x, n.y - me.y);
        if (d > near && d < far && !seen(n.x, n.y, sight)) return n;
      }
      return null;
    }
    // A stretch of path in the ring round the player, each metre as likely as any other, and a point along it.
    const ring = { x: 1e9, y: 0, list: [], long: 0 };
    function stretch(me, near, far) {
      const N = ring;
      if (Math.hypot(me.x - N.x, me.y - N.y) > 15 || far > N.far) {
        Object.assign(N, { x: me.x, y: me.y, far, list: [], long: 0 });
        for (const a of world.walks) { if (Math.abs(a.x - me.x) > far + 90 || Math.abs(a.y - me.y) > far + 90) continue; for (const e of a.to) { const L = Math.hypot(e.n.x - a.x, e.n.y - a.y), m = Math.hypot((a.x + e.n.x) / 2 - me.x, (a.y + e.n.y) / 2 - me.y); if (m - L / 2 < far + 15) N.list.push([a, e, L, N.long += L]); } }
      }
      if (T.peds.length > N.long * 0.045) return null; // as many as these paths can hold
      for (let i = 0; i < 12 && N.list.length; i++) {
        const v = rand() * N.long; let lo = 0, hi = N.list.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (N.list[m][3] < v) lo = m + 1; else hi = m; }
        const [a, e, L] = N.list[lo], t = rand(), x = a.x + (e.n.x - a.x) * t, y = a.y + (e.n.y - a.y) * t, d = Math.hypot(x - me.x, y - me.y);
        if (d > near && d < far && !seen(x, y, SIGHT.ped)) return { a, e, x, y };
      }
      return null;
    }
    // Ways into a street that stops short inside campus: drivers keep out, since nobody could turn round at the end.
    const shut = new Set();
    for (let more = true; more;) { more = false; for (const n of world.roads) for (const e of n.to) if (!shut.has(e) && world.inside(e.n.x, e.n.y) && e.n.to.every((f) => f.n === n || shut.has(f))) { shut.add(e); more = true; } }
    const streets = world.roads.filter((n) => n.to.some((e) => !shut.has(e)));
    // Where a one-way street is about to run into a two-way one, everybody belongs on the right.
    const joins = (n, deep = 3) => n.to.some((e) => !e.d || (deep > 0 && Math.hypot(e.n.x - n.x, e.n.y - n.y) < 30 && joins(e.n, deep - 1)));
    T.seen = (x, y) => seen(x, y, SIGHT.rider);
    // Carry on from node `at`, preferring not to double back.
    function onward(at, from, dir, straight) {
      let best = null, bs = -1e9;
      for (const e of at.to) {
        if ((e.n === from && at.to.length > 1) || shut.has(e)) continue;
        const a = Math.atan2(e.n.y - at.y, e.n.x - at.x), s = -Math.abs(SC.angle(a - dir)) * straight + rand();
        if (s > bs) { bs = s; best = e; }
      }
      return best;
    }

    const leaves = (n) => n.to.length < 2 && !world.inside(n.x, n.y);

    // Most people keep to the right of a path. As a share of its width, from the middle.
    const keepRight = () => (rand() < 0.78 ? 0.06 + rand() * 0.32 : (rand() - 0.5) * 0.7);
    T.onward = onward;
    function addPed(me, near, far) {
      const q = stretch(me, near, far); if (!q) return; const { a, e } = q;
      if (T.peds.reduce((n, p) => n + (Math.abs(p.x - q.x) < 7 && Math.abs(p.y - q.y) < 7), 0) > 3) return; // room for no more here
      T.peds.push({
        x: q.x, y: q.y, a, b: e.n, w: e.w, dir: Math.atan2(e.n.y - a.y, e.n.x - a.x), side: keepRight(), aware: rand() < 0.75,
        pace: 1.3 + rand() * 1.1, step: rand() * 6, vx: 0, vy: 0, hopX: 0, hopY: 0, hop: 0, down: 0, calm: 0, wait: 0,
        phone: rand() < 0.3, shirt: pick(rand, SHIRTS), hair: pick(rand, HAIR), skin: pick(rand, SKIN), bag: rand() < 0.7 ? pick(rand, SHIRTS) : '',
      });
      // About half of everyone walks with somebody: mostly pairs, a few rows of three or four.
      const lead = T.peds[T.peds.length - 1]; T.cast?.(lead, T.peds); const g = rand(), n = g < 0.24 ? 1 : g < 0.29 ? 2 + ((rand() * 2) | 0) : 0; lead.pace = n ? 1.3 + rand() * 0.4 : lead.pace;
      for (let i = 0; i < n && T.peds.length < T.wantPeds; i++) { const k = (i % 2 ? -1 : 1) * ((i >> 1) + 1), s = -Math.sin(lead.dir) * k * 0.85, c = Math.cos(lead.dir) * k * 0.85, m = { ...lead, lead, slot: k, x: lead.x + s, y: lead.y + c, step: rand() * 6, side: (rand() - 0.5) * 0.75, pace: lead.pace + rand() * 0.01, phone: rand() < 0.12, shirt: pick(rand, SHIRTS), hair: pick(rand, HAIR), skin: pick(rand, SKIN), bag: rand() < 0.7 ? pick(rand, SHIRTS) : '' }; if (world.surface(m.x, m.y) !== SC.SURF.WALL) { T.cast?.(m, T.peds); T.peds.push(m); } }
    }
    // How far to the right of the middle of a street its lane runs.
    const laneOff = (e, lane) => (e.d ? lane * e.w * 0.22 : e.w * 0.24);
    function addCar(me, near, far) {
      const a = spot(streets, me, near, far, SIGHT.car); if (!a) return;
      if (T.cars.some((c) => Math.hypot(c.x - a.x, c.y - a.y) < 14)) return;
      const e = pick(rand, a.to.filter((q) => !shut.has(q))); if (!e) return;
      const dir = Math.atan2(e.n.y - a.y, e.n.x - a.x), lane = rand() < 0.5 ? 1 : -1, off = laneOff(e, lane);
      T.cars.push({ x: a.x - Math.sin(dir) * off, y: a.y + Math.cos(dir) * off, a, b: e.n, e, dir, v: 6, top: 6.5 + rand() * 3, lane, paint: pick(rand, PAINT), truck: rand() < 0.35, honk: 0, stuck: 0 });
    }

    T.reset = function (me) {
      eye = null;
      T.peds.length = T.cars.length = T.riders.length = 0;
      for (let i = 0; i < 400 && T.peds.length < T.wantPeds; i++) addPed(me, 14, 110);
      for (let i = 0; i < 100 && T.cars.length < T.wantCars; i++) addCar(me, 25, 160);
    };

    T.addRider = (pts, side, kind = 'scooter') => {
      const [x, y] = pts[0], n = pts[1], W = SC.WHEELS[kind], r = { kind, near: 99, sway: rand() * 6, x, y, dir: Math.atan2(n[1] - y, n[0] - x), pts, i: 0, side, v: W.v[0] + rand() * (W.v[1] - W.v[0]), lean: 0, age: 0, step: 0, down: 0, shirt: pick(rand, SHIRTS), hair: pick(rand, HAIR), skin: pick(rand, SKIN), bag: kind === 'skates' ? '' : pick(rand, SHIRTS), paint: pick(rand, PAINT) };
      T.cast?.(r, T.riders); T.riders.push(r); return r;
    };
    // Someone riding wherever the paths take them.
    function addRoamer(me, near, far) {
      const a = spot(world.walks, me, near, far, SIGHT.rider); if (!a) return; const e = pick(rand, a.to), r = T.addRider([[a.x, a.y], [e.n.x, e.n.y]], rand() < 0.8 ? 0.15 + rand() * 0.6 : (rand() - 0.5) * 0.9, SC.wheelsFor(rand, T.sky, T.every));
      r.at = e.n; r.from = a; r.polite = rand() < 0.6; r.sees = rand() < 0.85;
    }

    // Students ahead who hear the bell step off the line you are riding.
    T.bell = function (me) {
      const cx = Math.cos(me.dir), cy = Math.sin(me.dir); let heard = 0;
      for (const p of T.peds) {
        const dx = p.x - me.x, dy = p.y - me.y, f = dx * cx + dy * cy, s = -dx * cy + dy * cx;
        if (f < 0 || f > (p.phone ? 9 : 18) || Math.abs(s) > 2.5 || p.down > 0) continue;
        const k = s >= 0 ? 1 : -1;
        p.hopX = -cy * k * 3.4; p.hopY = cx * k * 3.4; p.hop = 0.5 + rand() * 0.12; p.late = 0.05 + rand() * 0.15; p.heard = 2.5; p.wait = 0; heard++;
      }
      return heard;
    };

    // Everyone near a point, from squares 3 m across that are filled afresh each step.
    const cells = new Map(), cell = (x, y) => Math.floor(x / 3) * 4096 + Math.floor(y / 3);
    const crowd = (x, y, fn) => { const k = cell(x, y); for (let i = -4096; i < 4097; i += 4096) for (let j = -1; j < 2; j++) { const c = cells.get(k + i + j); if (c) for (const p of c) fn(p); } };
    // Whatever on wheels is about to come through this point, or null. me counts too, when riding.
    function coming(x, y, me) {
      const near = (o, vx, vy, reach) => { const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy), v = Math.hypot(vx, vy); return v > 2 && d < reach && d / v < 2.8 && dx * vx + dy * vy > 0.8 * d * v; };
      for (const c of T.cars) {
        if (near(c, Math.cos(c.dir) * c.v, Math.sin(c.dir) * c.v, 26)) return c;
        // A driver who has let people cross for a while gets a turn: whoever comes next waits for them to pull away.
        if (c.held > 3.5) { const dx = x - c.x, dy = y - c.y, f = dx * Math.cos(c.dir) + dy * Math.sin(c.dir), s = -dx * Math.sin(c.dir) + dy * Math.cos(c.dir); if (f > -3 && f < 15 && Math.abs(s) < 7) return c; }
      }
      for (const r of T.riders) if (!(r.down > 0) && !r.stop && near(r, Math.cos(r.dir) * r.v, Math.sin(r.dir) * r.v, 14)) return r;
      return T.riding && !T.hunt && near(me, me.vx || 0, me.vy || 0, 20) ? me : null;
    }
    // How far along a path or crossing the kerb of a street is: a crossing often starts back on the pavement. -1 where it meets no street, 0 where it begins in one.
    const lanes = world.map.ways.filter((w) => w.k === 'road').flatMap((w) => w.p.slice(1).map((q, i) => [w.p[i][0], w.p[i][1], q[0], q[1], w.w / 2])), kerbs = new Map();
    function kerbAt(a, e) {
      if (kerbs.has(e)) return kerbs.get(e); const L = Math.hypot(e.n.x - a.x, e.n.y - a.y) || 1, ux = (e.n.x - a.x) / L, uy = (e.n.y - a.y) / L, by = lanes.filter(([x0, y0, x1, y1, r]) => Math.min(x0, x1) - r - L < a.x && Math.max(x0, x1) + r + L > a.x && Math.min(y0, y1) - r - L < a.y && Math.max(y0, y1) + r + L > a.y); let at = -1;
      for (let d = 0; d <= L && at < 0; d += 0.4) { const x = a.x + ux * d, y = a.y + uy * d; for (const [x0, y0, x1, y1, r] of by) { const dx = x1 - x0, dy = y1 - y0, t = SC.clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (Math.hypot(x0 + dx * t - x, y0 + dy * t - y) < r) { at = d; break; } } }
      kerbs.set(e, at); return at;
    }
    // On to the next stretch. If it crosses a street, they will halt at the kerb.
    function next(p, e) {
      p.a = p.b; p.b = e.n; p.w = e.w; const was = p.onRoad, k = kerbAt(p.a, e); p.onRoad = k >= 0; p.kerb = p.watch = null; p.halt = -1;
      if (k > 0.5 && !was) p.halt = Math.max(0, k - 1.3);
    }
    // At the kerb whoever is not on the phone stops to look, and waits for a gap. Even with a phone in hand, nobody walks out in front of a car.
    function halt(p, ux, uy, L, me) {
      const t = Math.min(L, p.halt + 3.5), k = { x: p.a.x + ux * t, y: p.a.y + uy * t }; p.halt = -1; if (p.phone && !coming(k.x, k.y, me)) return;
      p.kerb = k; p.wait = p.phone ? 0.3 : 0.5 + rand() * 0.6; p.kept = 0;
    }
    // Someone riding straight at a person who is looking up: they step aside, or stop short if they were about to walk across.
    function notice(p, me) {
      const rx = p.x - me.x, ry = p.y - me.y, d = Math.hypot(rx, ry); if (d > 15 || d < 1.2) return;
      const wx = (p.vx || 0) - me.vx, wy = (p.vy || 0) - me.vy, w = wx * wx + wy * wy, t = -(rx * wx + ry * wy) / (w || 1); if (t < 0.25 || t > 1.5) return;
      const cx = rx + wx * t, cy = ry + wy * t, off = Math.hypot(cx, cy); if (off > 1.35) return;
      p.saw = 3.5; p.heed = 1; const v = Math.hypot(me.vx, me.vy) || 1, ux = me.vx / v, uy = me.vy / v, along = Math.cos(p.dir) * ux + Math.sin(p.dir) * uy, s = -rx * uy + ry * ux;
      if (Math.abs(along) < 0.6 && s * (-Math.cos(p.dir) * uy + Math.sin(p.dir) * ux) < 0) { p.wait = 0.5 + rand() * 0.5; p.kerb = null; return; }
      const k = s >= 0 ? 1 : -1; p.hopX = -uy * k * 1.7; p.hopY = ux * k * 1.7; p.hop = 0.55; p.late = 0.1 + rand() * 0.25;
    }
    // Two people are sorting out a crash: everyone else goes round them, and round whoever is watching (s.eye, where the picture is taken from). One or two stop to look.
    function giveRoom(p, s, me, v) {
      const o = s.ped, cx = (me.x + o.x) / 2, cy = (me.y + o.y) / 2; let nx = p.x - cx, ny = p.y - cy, d = Math.hypot(nx, ny) || 0.01, out = d - 1.7 - Math.hypot(me.x - o.x, me.y - o.y) / 2; if (out > 9) return; nx /= d; ny /= d;
      if (s.eye) { const ex = s.eye.x - cx, ey = s.eye.y - cy, t = SC.clamp(((p.x - cx) * ex + (p.y - cy) * ey) / (ex * ex + ey * ey || 1), 0, 1), qx = p.x - cx - ex * t, qy = p.y - cy - ey * t, q = Math.hypot(qx, qy) || 0.01; if (q - 1.3 < out) { out = q - 1.3; nx = qx / q; ny = qy / q; } }
      s.crowd ??= []; if (out > 0.4 && out < 3 && s.crowd.length < 2 && !s.crowd.includes(p) && !p.phone && !p.lead && !p.onRoad && !(p.wait > 0) && !T.peds.some((q) => q.lead === p)) { s.crowd.push(p); p.wait = 2.5 + rand() * 2.5; p.kerb = null; p.gawk = o; }
      if (out > 2) { p.pass = 0; return; }
      // Turn what would carry them in into a way round, always the same way round, and move off if already too near.
      const inward = -(v.x * nx + v.y * ny), side = -v.x * ny + v.y * nx, k = SC.clamp(1 - out / 2, 0, 1); p.pass ||= Math.sign(side) || 1;
      if (inward > 0) { v.x += nx * inward * k; v.y += ny * inward * k; v.x += -ny * p.pass * inward * k; v.y += nx * p.pass * inward * k; } if (out < 0) { const m = Math.min(1.6, 0.6 - out); v.x += nx * m; v.y += ny * m; }
    }
    const way = { x: 0, y: 0 };
    function walk(p, dt, me, close) {
      let vx = 0, vy = 0, push = 5, mx = 0, my = 0; const f = p.lead, pace = p.pace * T.pedPace;
      if (p.wait > 0 && !f) {
        // Waiting at a kerb ends when the way is clear, or when whoever is coming has stopped for them. Nobody waits for ever.
        if ((p.wait -= dt) <= 0 && p.kerb) { const o = (p.kept += 0.4) < 7 && coming(p.kerb.x, p.kerb.y, me); if (o) { p.wait = 0.4; p.watch = o; } else p.kerb = p.watch = null; }
        if (p.gawk) { p.saw = 0.3; p.watch = p.gawk; const a = Math.atan2(p.gawk.y - p.y, p.gawk.x - p.x); p.dir = SC.angle(p.dir + SC.clamp(SC.angle(a - p.dir), -3 * dt, 3 * dt)); if (p.wait <= 0 || !T.scene) { p.gawk = p.watch = null; p.wait = 0; } }
        // They turn to face the street, and look one way, then the other, or at whatever is keeping them.
        if (p.kerb && close) { const a = Math.atan2(p.kerb.y - p.y, p.kerb.x - p.x); p.dir = SC.angle(p.dir + SC.clamp(SC.angle(a - p.dir), -3.5 * dt, 3.5 * dt)); if (!p.phone || p.kept) { p.saw = 0.3; if (!p.kept) { const s = p.wait > 0.45 ? -1.1 : 1.1; p.watch = { x: p.x + Math.cos(a + s) * 12, y: p.y + Math.sin(a + s) * 12 }; } } }
      } else if (f) {
        // Keep beside whoever you are walking with, or fall in behind where there is no room.
        p.a = f.a; p.b = f.b; p.w = f.w; const cx = Math.cos(f.dir), cy = Math.sin(f.dir), k = p.slot * 0.85; let tx = f.x - cy * k, ty = f.y + cx * k;
        if (close && world.surface(tx, ty) === SC.SURF.WALL) { tx = f.x - cx * Math.abs(p.slot) * 0.9; ty = f.y - cy * Math.abs(p.slot) * 0.9; }
        const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy); if (d > 9) p.lead = null;
        if (f.kerb && f.wait > 0) { p.saw = 0.3; p.watch = f.watch; } else if (p.watch) p.watch = null;
        const fv = Math.hypot(f.vx, f.vy); vx = f.vx + dx * 1.6; vy = f.vy + dy * 1.6; const v = Math.hypot(vx, vy), most = Math.max(fv * 1.45, 0.9); if (v > most) { vx *= most / v; vy *= most / v; } if (fv < 0.1 && d < 0.3) vx = vy = 0;
      } else {
        // Follow a line along the path, a little to one side of its middle.
        const ex = p.b.x - p.a.x, ey = p.b.y - p.a.y, L = Math.hypot(ex, ey) || 1, ux = ex / L, uy = ey / L, at = (p.x - p.a.x) * ux + (p.y - p.a.y) * uy;
        if (at > L - 0.8) {
          const e = onward(p.b, p.a, p.dir, 0.6);
          if (leaves(p.b) && !seen(p.x, p.y, SIGHT.ped)) return false; // the path runs off the map here, so they have left campus
          if (e) next(p, e);
        } else if (p.halt >= 0 && at > p.halt) halt(p, ux, uy, L, me);
        const o = p.side * p.w, g = Math.min(L, Math.max(0, at) + 3.5), dx = p.a.x + ux * g - uy * o - p.x, dy = p.a.y + uy * g + ux * o - p.y, d = Math.hypot(dx, dy) || 1;
        vx = (dx / d) * pace; vy = (dy / d) * pace;
      }
      if (p.skirt > 0) { p.skirt -= dt; const v = Math.max(1.2, Math.hypot(vx, vy)); vx = vx * 0.25 + p.skX * v; vy = vy * 0.25 + p.skY * v; }
      if (T.scene && close && p !== T.scene.ped) { way.x = vx; way.y = vy; giveRoom(p, T.scene, me, way); vx = way.x; vy = way.y; }
      const go = Math.hypot(vx, vy);
      if (close) {
        // Give each other room: bear off a little for someone ahead, and never stand inside one another.
        const cx = go > 0.1 ? vx / go : Math.cos(p.dir), cy = go > 0.1 ? vy / go : Math.sin(p.dir); let bear = 0, slow = 1, sx = 0, sy = 0; mx = my = 0;
        const mind = (q) => {
          if (q === p) return; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d > 3) return; if (q.down > 0) p.saw = 0.6;
          if (d < 0.75) { const k = (0.75 - d) * 3.4, n = d || 1; if (d < 0.01) { sx += p.t || (p.t = rand() - 0.5); sy += 0.3; } else { sx -= (dx / n) * k; sy -= (dy / n) * k; } }
          // Shoulders touch at half a metre: from there on they really are pushed apart, half of it each.
          if (d < 0.52 && d > 0.01) { mx -= (dx / d) * (0.52 - d) * 0.5; my -= (dy / d) * (0.52 - d) * 0.5; }
          const ours = q === f || q.lead === p || (f && q.lead === f), ahead = dx * cx + dy * cy, s = -dx * cy + dy * cx; if (ours || go < 0.1 || ahead < 0.2 || Math.abs(s) > 0.8) return;
          const same = (q.vx || 0) * cx + (q.vy || 0) * cy; if (same > go) return;
          bear += (Math.abs(s) < 0.12 ? -1 : s > 0 ? -1 : 1) * (1 - ahead / 3.2) * (same > 0.4 ? 0.7 : 1.25); if (same > 0.3 && ahead < 1.3) slow = Math.min(slow, 0.75);
        };
        crowd(p.x, p.y, mind); if (T.riding && (T.hunt || me.off || Math.hypot(me.vx, me.vy) < 1.5)) mind(me);
        const m = SC.clamp(bear, -1.1, 1.1); vx = vx * slow - cy * m + sx; vy = vy * slow + cx * m + sy;
        if (p.saw > 0 || p.heed > 0) { p.saw -= dt; p.heed -= dt; } else if (T.riding && !T.hunt && p.aware && !p.phone && !(p.hop > 0) && Math.hypot(me.vx, me.vy) > 4.5) notice(p, me);
      }
      if (p.hop > 0) { if (p.late > 0) p.late -= dt; else { p.hop -= dt; vx = vx * 0.35 + p.hopX; vy = vy * 0.35 + p.hopY; push = 14; } }
      const k = Math.min(1, dt * push); p.vx = (p.vx || 0) + (vx - (p.vx || 0)) * k; p.vy = (p.vy || 0) + (vy - (p.vy || 0)) * k;
      const ox = p.x, oy = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
      if (close) {
        const m = Math.hypot(mx, my), k2 = m > 2.4 * dt ? (2.4 * dt) / m : 1; p.x += mx * k2; p.y += my * k2;
        // A stopped car is in the way too: step across its bumper, or carry on along its side.
        const round = (x, y) => { if (!(p.skirt > 0) || Math.abs(p.skX * x + p.skY * y) < 0.5) { p.skX = x; p.skY = y; } p.skirt = 0.5; }; // whichever way they set off, they keep to it
        for (const c of T.cars) { const dx = p.x - c.x, dy = p.y - c.y; if (Math.abs(dx) > 4 || Math.abs(dy) > 4) continue; const cx = Math.cos(c.dir), cy = Math.sin(c.dir), f2 = dx * cx + dy * cy, s = -dx * cy + dy * cx, fo = 2.8 - Math.abs(f2), so = 1.32 - Math.abs(s); if (fo <= 0 || so <= 0) continue; const e = f2 >= 0 ? 1 : -1, i = s >= 0 ? 1 : -1; if (so < fo) { const m = Math.min(so, 4 * dt) * i; p.x -= cy * m; p.y += cx * m; const al = vx * cx + vy * cy; round(cx * (Math.abs(al) > 0.4 ? Math.sign(al) : e), cy * (Math.abs(al) > 0.4 ? Math.sign(al) : e)); } else { const m = Math.min(fo, 4 * dt) * e; p.x += cx * m; p.y += cy * m; round(-cy * i, cx * i); } }
        const n = world.collide(p, 0.32, true);
        // Something solid stands on their line: go round it, on the side that is nearer.
        if (n) { const s = Math.sign(-n.y * vx + n.x * vy) || 1; p.vx = p.vx * 0.6 - n.y * s * 0.45; p.vy = p.vy * 0.6 + n.x * s * 0.45; }
        if (go > 0.3 && !(p.wait > 0) && !f) { if (Math.hypot(p.x - ox, p.y - oy) < go * dt * 0.25) { if ((p.jam = (p.jam || 0) + dt) > 2) { p.jam = 0; const a = p.a; p.a = p.b; p.b = a; p.side = -p.side; p.halt = -1; } } else p.jam = Math.max(0, (p.jam || 0) - dt * 2); }
      }
      if (close && world.surface(p.x, p.y) === SC.SURF.WALL && world.crossed(ox, oy, p.x, p.y)) { p.x = ox; p.y = oy; }
      const v = Math.hypot(p.x - ox, p.y - oy) / dt; p.step += Math.min(v, 4) * dt * 3.2;
      // They face the way they are walking. A quick step to the side only half turns them.
      if (v > 0.25 && !(p.hop > 0)) p.dir = SC.angle(p.dir + SC.clamp(SC.angle(Math.atan2(p.vy, p.vx) - p.dir), -6 * dt, 6 * dt));
      return true;
    }

    // Steering for riders: how far to bear off for whoever is close ahead, and how much to slow.
    const veer = { side: 0, slow: 1 };
    function avoid(r, me) {
      veer.side = 0; veer.slow = 1; const cx = Math.cos(r.dir), cy = Math.sin(r.dir), reach = 2 + r.v * 0.75;
      const see = (o, ox, oy, wide) => {
        const dx = o.x - r.x, dy = o.y - r.y, f = dx * cx + dy * cy, s = -dx * cy + dy * cx; if (f < 0.1 || f > reach || Math.abs(s) > wide) return;
        const same = ox * cx + oy * cy; if (same > r.now - 0.3) return; const k = 1 - f / reach;
        veer.side += (Math.abs(s) < 0.15 ? -1 : s > 0 ? -1 : 1) * k * 5; if (f < 1.2 + (r.now - same) * 0.45 && Math.abs(s) < wide * 0.65) veer.slow = Math.min(veer.slow, Math.max(0.25, SC.clamp(same / r.v, 0, 1)));
      };
      for (let i = 0; i < 3; i++) { const c = cells.get(cell(r.x + cx * i * 3, r.y + cy * i * 3)); if (c) for (const p of c) if (!(p.down > 0)) see(p, p.vx || 0, p.vy || 0, 1); }
      for (const o of T.riders) if (o !== r && !(o.down > 0)) {
        const dx = o.x - r.x, dy = o.y - r.y; if (Math.abs(dx) < 1.5 && Math.abs(dy) < 1.5) { const s = -dx * cy + dy * cx, f = dx * cx + dy * cy; veer.side += s > 0 || (s === 0 && r.v > o.v) ? -4 : 4; if (f > 0 && Math.abs(f) > 0.05) veer.slow = 0.7; }
        see(o, Math.cos(o.dir) * (o.now || 0), Math.sin(o.dir) * (o.now || 0), 1.2);
      }
      // Brake for a car that is about to cross, and steer round one that has stopped.
      for (const c of T.cars) {
        const dx = c.x - r.x, dy = c.y - r.y; if (Math.abs(dx) > 18 || Math.abs(dy) > 18) continue; const ax = Math.cos(c.dir), ay = Math.sin(c.dir);
        if (c.v < 1) { for (const k of [-1.7, 0, 1.7]) see({ x: c.x + ax * k, y: c.y + ay * k }, 0, 0, 1.9); continue; }
        for (const t of [0.4, 0.8, 1.2]) if (T.near(c, r.x + (cx * r.now - ax * c.v) * t, r.y + (cy * r.now - ay * c.v) * t, 1.1)) { if (!T.near(c, r.x, r.y, 0.6)) veer.slow = 0; break; }
      }
      if (T.scene && T.scene.ped !== r) { const o = T.scene.ped; see({ x: (me.x + o.x) / 2, y: (me.y + o.y) / 2 }, 0, 0, 2.6); }
      if (T.riding && !T.hunt && r.sees !== false) see(me, me.vx, me.vy, 1.4);
    }
    // At the end of a route somebody carries on along whatever path is there.
    function wander(r) {
      let n = null, bd = 45;
      for (const q of world.walks) { const dx = q.x - r.x, dy = q.y - r.y; if (Math.abs(dx) > bd || Math.abs(dy) > bd) continue; const d = Math.hypot(dx, dy) + (dx * Math.cos(r.dir) + dy * Math.sin(r.dir) < 0 ? 12 : 0); if (d < bd && d > 2 && !r.shun?.includes(q.x + ',' + q.y) && open(r.x, r.y, q.x, q.y)) { bd = d; n = q; } }
      if (!n) return false;
      r.pts = [[r.x, r.y], [n.x, n.y]]; r.i = 0; r.from = null; r.at = n; r.age = 0; r.held = -9; r.side = SC.clamp(r.side, -0.8, 0.8); return true;
    }
    function ride(r, dt, me) {
      const W = SC.WHEELS[r.kind];
      if (r.down > 0) { r.down -= dt; r.now = 0; return true; } if (r.stop) return true;
      if (r.at && r.i > r.pts.length - 3) { const e = leaves(r.at) ? null : onward(r.at, r.from, r.dir, 1.5); if (e) { r.from = r.at; r.at = e.n; r.pts.push([e.n.x, e.n.y]); if (r.pts.length > 40) { r.pts.splice(0, 20); r.i -= 20; } } }
      const q = r.pts[r.i], w = r.pts[Math.min(r.pts.length - 1, r.i + 1)], L = Math.hypot(w[0] - q[0], w[1] - q[1]) || 1, ux = (w[0] - q[0]) / L, uy = (w[1] - q[1]) / L;
      const side = SC.clamp(r.side, -1.6, 1.6) + Math.sin(r.age * 2.3 + r.sway) * W.weave, at = (r.x - q[0]) * ux + (r.y - q[1]) * uy, g = Math.min(L, Math.max(0, at) + 5), dx = q[0] + ux * g - uy * side - r.x, dy = q[1] + uy * g + ux * side - r.y;
      if (at > L - 1.2 && ++r.i >= r.pts.length - 1) { r.i = Math.max(0, r.pts.length - 2); if (!seen(r.x, r.y, SIGHT.rider) || !wander(r)) return false; return true; }
      avoid(r, me); const turn = SC.angle(Math.atan2(dy, dx) - r.dir), swing = SC.clamp(turn + SC.clamp(veer.side, -2.2, 2.2) * 0.22, -W.turn * dt, W.turn * dt);
      r.dir = SC.angle(r.dir + swing); r.lean += ((swing / dt) * 0.12 - r.lean) * Math.min(1, dt * 8);
      // Whoever follows the rules gets off in a Pedestrian Priority Zone.
      const v = r.walking ? 2 : r.v * veer.slow * (1 - 0.55 * Math.min(1, Math.abs(turn) * 1.1)); r.now = (r.now ?? v) + SC.clamp(v - (r.now ?? v), -9 * dt, 5 * dt); r.step += r.now * dt * (r.walking ? 3.2 : 0.8);
      const ox = r.x, oy = r.y; r.x += Math.cos(r.dir) * r.now * dt; r.y += Math.sin(r.dir) * r.now * dt;
      // Never through a car: slide along its side, or stop at its bumper.
      for (const c of T.cars) if (T.touches(c, r.x, r.y, 0.4)) { const ax = Math.cos(c.dir), ay = Math.sin(c.dir), f = (r.x - c.x) * ax + (r.y - c.y) * ay, s = -(r.x - c.x) * ay + (r.y - c.y) * ax, fo = 2.8 - Math.abs(f), so = 1.4 - Math.abs(s), e = f < 0 ? -1 : 1, i = s < 0 ? -1 : 1; if (fo < so) { r.x += ax * e * Math.min(fo, 6 * dt); r.y += ay * e * Math.min(fo, 6 * dt); } else { r.x -= ay * i * Math.min(so, 6 * dt); r.y += ax * i * Math.min(so, 6 * dt); const go = Math.cos(r.dir - c.dir) < 0 ? -1 : 1; r.dir = SC.angle(r.dir + SC.clamp(SC.angle(Math.atan2(ay * go, ax * go) - r.dir), -4 * dt, 4 * dt)); } if (c.v < 1) r.now = Math.min(r.now, 3); }
      const n = world.collide(r, 0.42, true, r.dir);
      if (n && Math.abs(turn) < 1.2) { const s = Math.sign(-n.y * Math.cos(r.dir) + n.x * Math.sin(r.dir)) || 1; r.dir = SC.angle(r.dir + SC.clamp(SC.angle(Math.atan2(n.x * s, -n.y * s) - r.dir), -5 * dt, 5 * dt)); r.side *= 1 - Math.min(1, dt * 3); }
      if (world.surface(r.x, r.y) === SC.SURF.WALL && world.crossed(ox, oy, r.x, r.y)) { r.x = ox; r.y = oy; }
      // Held up against something: make for the next point along instead, and if that is no better, find another way.
      if (r.now > 0.5 && Math.hypot(r.x - ox, r.y - oy) < r.now * dt * 0.35) { if ((r.jam = (r.jam || 0) + dt) > 0.7) { r.jam = 0; r.side = 0; if (r.age - (r.held ?? -9) < 4) { if (!seen(r.x, r.y, SIGHT.rider)) return false; (r.shun = r.shun || []).push(w[0] + ',' + w[1]); if (r.shun.length > 5) r.shun = []; wander(r); } else if (r.i < r.pts.length - 2) r.i++; r.held = r.age; } } else r.jam = Math.max(0, (r.jam || 0) - dt * 0.5);
      // A close pass still makes people flinch out of the way.
      const cx = Math.cos(r.dir), cy = Math.sin(r.dir);
      if (!r.walking) crowd(r.x, r.y, (p) => { if (p.hop > 0 || p.down > 0) return; const px = p.x - r.x, py = p.y - r.y, f = px * cx + py * cy, s = -px * cy + py * cx; if (f > 0 && f < 1 + r.now * 0.42 && Math.abs(s) < 0.85) { const k = s >= 0 ? 1 : -1; p.hopX = -cy * k * 2.4; p.hopY = cx * k * 2.4; p.hop = 0.4; p.late = 0; } });
      r.age += dt; const d = Math.hypot(r.x - me.x, r.y - me.y); if (r.age > 14 && !r.at) { if (!seen(r.x, r.y, SIGHT.rider)) return false; if (r.done) wander(r); }
      return !(r.at && (d > 142 || (r.age > 90 && !seen(r.x, r.y, SIGHT.rider))));
    }

    // The gap between two cars, if the first were facing `dir` and had moved by mx, my.
    function apart(c, dir, mx, my, o) {
      let best = 99; const ax = Math.cos(dir), ay = Math.sin(dir), bx = Math.cos(o.dir), by = Math.sin(o.dir);
      for (const i of [-1.4, 0, 1.4]) for (const j of [-1.4, 0, 1.4]) best = Math.min(best, Math.hypot(c.x + mx + ax * i - o.x - bx * j, c.y + my + ay * i - o.y - by * j)); return best - 2.1;
    }
    function drive(c, dt, me, on) {
      const L = Math.hypot(c.b.x - c.a.x, c.b.y - c.a.y) || 1, ux = (c.b.x - c.a.x) / L, uy = (c.b.y - c.a.y) / L, d = Math.hypot(c.x - me.x, c.y - me.y);
      if (c.back > 0) {
        c.back -= dt; const bx = Math.cos(c.dir) * -1.6 * dt, by = Math.sin(c.dir) * -1.6 * dt, clear = (o) => T.touches({ x: c.x + bx * 40, y: c.y + by * 40, dir: c.dir }, o.x, o.y, 0.5) && !T.touches(c, o.x, o.y, 0.3);
        if (T.cars.some((o) => o !== c && Math.hypot(o.x - c.x, o.y - c.y) < 10 && apart(c, c.dir, bx * 20, by * 20, o) < Math.min(0.3, apart(c, c.dir, 0, 0, o))) || T.peds.some(clear) || T.riders.some(clear) || (on && clear(me))) c.back = 0; else { c.x += bx; c.y += by; c.roll = (c.roll || 0) - 1.6 * dt; }
        c.v = 0; c.slow = true; return true;
      }
      if (d > 230 || (c.stuck > 12 && !seen(c.x, c.y, SIGHT.car))) return false;
      const off = laneOff(c.e, c.lane), gx = c.b.x - uy * off, gy = c.b.y + ux * off;
      if ((gx - c.x) * ux + (gy - c.y) * uy < 2.5) {
        const e = c.next || onward(c.b, c.a, c.dir, 2);
        // Turning left: wait short of the crossing until whoever is coming the other way has gone by.
        if (e && c.stuck < 7 && SC.angle(Math.atan2(e.n.y - c.b.y, e.n.x - c.b.x) - c.dir) < -0.6 && T.cars.some((o) => { const x = o.x - c.x, y = o.y - c.y; return o !== c && (o.v > 0.5 || o.stuck < 0.8) && Math.cos(o.dir - c.dir) < -0.7 && x * ux + y * uy > 0 && x * ux + y * uy < 26 && Math.abs(y * ux - x * uy) < 9; })) { c.next = e; c.v = Math.max(0, c.v - 9 * dt); c.stuck += dt; c.slow = true; c.blink = -1; c.blinkFor = 1.4; c.roll = (c.roll || 0) + c.v * dt; c.x += ux * c.v * dt; c.y += uy * c.v * dt; return true; }
        c.next = null; if (e && e.d && joins(e.n)) c.lane = 1; if (!e || (e.n === c.a && !seen(c.x, c.y, SIGHT.car))) return false; c.a = c.b; c.b = e.n; c.e = e; return true; }
      // Steer for a spot in the lane a little way on, not for the far end of the street, so they settle on their own side.
      const on2 = Math.min(L, Math.max(0, (c.x - c.a.x) * ux + (c.y - c.a.y) * uy) + 9), turn = SC.angle(Math.atan2(c.a.y + uy * on2 + ux * off - c.y, c.a.x + ux * on2 - uy * off - c.x) - c.dir); c.dir += SC.clamp(turn, -2.4 * dt, 2.4 * dt);
      const cx = Math.cos(c.dir), cy = Math.sin(c.dir), front = (dx, dy, half) => { const f = dx * cx + dy * cy, s = -dx * cy + dy * cx; return f > 0 && Math.abs(s) < half ? f : 1e9; }, to = (o, half) => front(o.x - c.x, o.y - c.y, half);
      // Whoever will be in front of the bumper within a second and a half counts as there already.
      const soon = (o, vx, vy, half) => { let g = to(o, half); for (const t of [0.5, 1, 1.5]) g = Math.min(g, front(o.x + vx * t - c.x - cx * c.v * t, o.y + vy * t - c.y - cy * c.v * t, half) + c.v * t * 0.6); return g; };
      let gap = 1e9, legs = 1e9;
      for (const o of T.cars) if (o !== c) {
        const dx = o.x - c.x, dy = o.y - c.y; if (Math.abs(dx) > 22 || Math.abs(dy) > 22) continue;
        if (c.stuck > 3 && o.stuck > 3 && c.top > o.top && (Math.cos(o.dir - c.dir) < 0.9 || Math.hypot(dx, dy) < 4.4)) continue; // two that have stopped nose to nose: one of them goes
        for (const k of [-1.9, 0, 1.9]) gap = Math.min(gap, front(dx + Math.cos(o.dir) * k, dy + Math.sin(o.dir) * k, 1.75) - (k ? 1.1 : 3));
        // Turning or merging: never swing into the side of a car that is already there.
        if (Math.hypot(dx, dy) < 9 && Math.abs(turn) > 0.12 && c.stuck < 6) { const a2 = c.dir + SC.clamp(turn, -0.7, 0.7), mx = Math.cos(a2) * 2.2, my = Math.sin(a2) * 2.2, now = apart(c, c.dir, 0, 0, o); if (now > 0.05 && apart(c, a2, mx, my, o) < Math.min(now, 0.35) && dx * mx + dy * my > 0) { gap = 0; continue; } }
        // Crossing traffic: give way to the right, and to oncoming cars when turning across them.
        const ox = Math.cos(o.dir), oy = Math.sin(o.dir), across = Math.abs(cx * oy - cy * ox) > 0.35, f = dx * cx + dy * cy, s = -dx * cy + dy * cx;
        if (!across || o.v < 0.5 || f < -2 || c.stuck > 5 || !(s > 0)) continue;
        for (const t of [0.4, 0.8, 1.2, 1.7]) if (Math.hypot(dx + (ox * o.v - cx * Math.max(c.v, 3)) * t, dy + (oy * o.v - cy * Math.max(c.v, 3)) * t) < 4.4) { gap = Math.min(gap, 3); break; }
      }
      if (d < 150) for (const p of T.peds) {
        const dx = p.x - c.x, dy = p.y - c.y; if (Math.abs(dx) > 24 || Math.abs(dy) > 24) continue; legs = Math.min(legs, p.onRoad || p.down > 0 ? soon(p, p.vx || 0, p.vy || 0, 1.7) : front(dx, dy, 1.6));
        // Someone waiting at the kerb. Most drivers stop for them.
        if (p.kerb && p.wait > 0 && c.top < 9) { const f = front(p.kerb.x - c.x, p.kerb.y - c.y, 4.5); if (f > 6 && f < 22 && !(c.held > 0)) legs = Math.min(legs, f - 1.5); }
      }
      gap = Math.min(gap, legs);
      for (const r of T.riders) if (!(r.down > 0)) { const dx = r.x - c.x, dy = r.y - c.y; if (Math.abs(dx) < 24 && Math.abs(dy) < 24) gap = Math.min(gap, soon(r, r.stop ? 0 : Math.cos(r.dir) * (r.now || 0), r.stop ? 0 : Math.sin(r.dir) * (r.now || 0), 1.7)); }
      if (on) gap = Math.min(gap, soon(me, me.vx || 0, me.vy || 0, 1.9));
      const want = gap < 5 ? 0 : Math.min(c.top * (Math.abs(turn) > 0.5 ? 0.5 : 1), (gap - 4) * 1.1);
      c.v += SC.clamp(want - c.v, -9 * dt, 4 * dt); c.v = Math.max(0, c.v); c.stuck = c.v < 0.3 ? c.stuck + dt : 0;
      // What the drawing needs: how far the wheels have rolled, how they are turned, brake lamps and turn lamps.
      c.roll = (c.roll || 0) + c.v * dt; c.steer = (c.steer || 0) + (SC.clamp(turn * 0.8, -0.5, 0.5) - (c.steer || 0)) * Math.min(1, dt * 6); c.slow = want < c.v - 0.4 || c.v < 0.3; if (Math.abs(turn) > 0.35) { c.blink = Math.sign(turn); c.blinkFor = 1.4; } else if ((c.blinkFor = (c.blinkFor || 0) - dt) < 0) c.blink = 0;
      // held: how long people on foot have kept them waiting. It runs on for a moment as they pull away.
      c.held = c.v < 0.5 && legs < 5 ? (c.held || 0) + dt : Math.max(0, Math.min(c.held || 0, 6) - dt * 2.5);
      const mx = cx * c.v * dt, my = cy * c.v * dt;
      // The last word: one car never drives into another. If that leaves both of them waiting, one backs off a little.
      if (c.v > 0) for (const o of T.cars) if (o !== c && Math.abs(o.x - c.x) < 8 && Math.abs(o.y - c.y) < 8) { const to2 = apart(c, c.dir, mx * 4, my * 4, o); if (to2 < 0.15 && to2 < apart(c, c.dir, 0, 0, o)) { c.v = 0; c.stuck = Math.max(c.stuck, dt); c.jam = (c.jam || 0) + dt; if (c.jam > (c.top <= o.top ? 2.5 : 5)) { c.jam = 0; c.back = 1.4; } return true; } }
      c.jam = Math.max(0, (c.jam || 0) - dt); c.x += mx; c.y += my; return true;
    }

    T.step = function (dt, me, view, on) {
      const far = view + 52; eye = me; T.riding = on; beat++;
      cells.clear(); for (const p of T.peds) { const k = cell(p.x, p.y), c = cells.get(k); if (c) c.push(p); else cells.set(k, [p]); }
      for (let i = T.peds.length - 1; i >= 0; i--) {
        const p = T.peds[i], d = Math.hypot(p.x - me.x, p.y - me.y); if (d > far + 12) { p.gone = true; T.peds.splice(i, 1); continue; }
        p.calm -= dt; p.heard = (p.heard || 0) - dt; if (p.lead && (p.lead.gone || p.lead.down > 0)) p.lead = null; // carry on alone
        if (p.down > 0) { p.down -= dt; p.x += p.hopX * dt; p.y += p.hopY * dt; p.hopX *= 0.9; p.hopY *= 0.9; p.vx = p.vy = p.hop = 0; world.collide(p, 0.5, true); continue; }
        if (!walk(p, dt, me, d < 36 || (d < 80 && (i + beat) % 3 === 0))) { p.gone = true; T.peds.splice(i, 1); }
      }
      for (let i = 0; i < 2 && T.peds.length < T.wantPeds; i++) addPed(me, 26, far);
      for (let i = T.riders.length - 1; i >= 0; i--) if (!ride(T.riders[i], dt, me)) T.riders.splice(i, 1);
      if (T.riders.length < T.wantRiders) addRoamer(me, 30, far);
      for (let i = T.cars.length - 1; i >= 0; i--) if (!drive(T.cars[i], dt, me, on)) T.cars.splice(i, 1);
      for (let i = 0; i < 3 && T.cars.length < T.wantCars; i++) addCar(me, 40, 215);
    };

    // Is a circle at (x, y) touching this car?
    T.near = T.touches = function (c, x, y, r) {
      const cx = Math.cos(c.dir), cy = Math.sin(c.dir), f = (x - c.x) * cx + (y - c.y) * cy, s = -(x - c.x) * cy + (y - c.y) * cx;
      return Math.hypot(Math.max(0, Math.abs(f) - 2.4), Math.max(0, Math.abs(s) - 1)) < r;
    };
    return T;
  };
})((globalThis.SC = globalThis.SC || {}));
