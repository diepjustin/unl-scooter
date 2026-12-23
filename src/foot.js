// On Foot: everyone else has wheels. Sends riders at you, and works out who you dodged, who came too close and who hit you.
(function (SC) {
  'use strict';
  const THREE_FEET = 0.914 + 0.5, DASH = 0.26;
  // v: speed range  turn: how sharply they steer  rings: how often they warn you  weave: how far they swing side to side
  SC.WHEELS = {
    scooter: { name: 'scooter', v: [8, 10.5], turn: 4, rings: 0.15, weave: 0, long: 0.75 },
    bike: { name: 'bike', v: [7, 9.5], turn: 2.8, rings: 0.6, weave: 0, long: 1.05 },
    skates: { name: 'rollerblader', v: [5.5, 7.5], turn: 3.4, rings: 0.35, weave: 0.85, long: 0.5 },
    // Only in Free Roam.
    unicycle: { name: 'unicyclist', v: [4.5, 6], turn: 4, rings: 0.3, weave: 0.5, long: 0.5 },
    board: { name: 'skateboarder', v: [6, 8.5], turn: 2.8, rings: 0.1, weave: 0.35, long: 0.6 },
  };
  SC.wheelsFor = (r, sky, every) => { const v = r(); if (every) return Object.keys(SC.WHEELS)[(v * 5) | 0]; return v < 0.45 ? 'scooter' : v < (sky === 'snow' ? 1 : 0.76) ? 'bike' : 'skates'; };
  // Every how many seconds a rider is sent your way, Monday to Friday.
  const EVERY = [5.2, 4.6, 4.4, 3.9, 3.9];

  SC.makeFoot = function (g, { world, traffic, me, rand, emit, trail, tumble, struck }) {
    let next = 0;
    const F = { reset() { next = 4; g.threat = null; g.dodgeAt = -9; me.dash = 0; } };
    const add = (pts, side) => {
      const r = traffic.addRider(pts, side, SC.wheelsFor(rand, g.conditions().sky)); if (!r) return;
      r.sees = rand() < 0.8; r.rings = rand() < SC.WHEELS[r.kind].rings; r.polite = g.patrol || rand() < 0.6; r.near = 99;
    };
    // A chain of path points leading away from a junction, at least `len` metres long.
    function chain(at, e, len) {
      const out = [[at.x, at.y]]; let from = at, n = e.n, d = 0, dir = Math.atan2(n.y - at.y, n.x - at.x);
      for (let i = 0; i < 40; i++) { d += Math.hypot(n.x - from.x, n.y - from.y); out.push([n.x, n.y]); if (d > len) break; const o = traffic.onward(n, from, dir, 1.2); if (!o || o.n === from) break; dir = Math.atan2(o.n.y - n.y, o.n.x - n.x); from = n; n = o.n; }
      return { p: out, d };
    }
    function crossing() {
      const p = g.path; if (p.length < 24) return false;
      const [x, y] = p[(10 + rand() * 12) | 0], j = world.walks.find((n) => n.to.length > 2 && Math.hypot(n.x - x, n.y - y) < 5); if (!j) return false;
      const dirs = j.to.map((e) => [e, Math.abs(Math.sin(Math.atan2(e.n.y - j.y, e.n.x - j.x) - me.dir))]).sort((a, b) => b[1] - a[1]), t = Math.hypot(j.x - me.x, j.y - me.y) / Math.max(3.5, me.v);
      const a = chain(j, dirs[0][0], 9 * t), b = chain(j, dirs[1][0], 40); if (a.d < 14 || traffic.seen(...a.p.at(-1))) return false;
      add([...a.p.reverse(), ...b.p.slice(1)], (rand() - 0.5) * 1.2); return true;
    }
    F.send = function () {
      const back = trail.slice(-22), k = rand(); let n = 22; while (n < 62 && n < g.path.length && traffic.seen(...g.path[n - 1])) n++;
      const ahead = g.path.slice(0, n), hidden = n < 62 && n < g.path.length; // they come round a corner, or from too far off to make out
      if (k < 0.3 && crossing()) return;
      if (k < 0.65 && back.length > 12) add([...back, ...ahead], (rand() < 0.5 ? -1 : 1) * (0.1 + rand() * 0.9));
      else if (ahead.length > 20 && (hidden || n >= 60)) add([...ahead].reverse().concat(back.slice().reverse()), (rand() < 0.5 ? -1 : 1) * (0.1 + rand() * 0.9));
      else if (back.length > 12) add([...back, ...ahead], (rand() < 0.5 ? -1 : 1) * (0.1 + rand() * 0.9));
    };
    // A quick sidestep, the way you are leaning or else away from whoever is coming.
    g.dodge = function (way = 0) {
      if (g.mode !== 'ride' || !g.walk || g.scene || me.down > 0 || me.dash > 0 || g.time - g.dodgeAt < 0.55) return;
      const s = Math.abs(way) > 0.25 ? Math.sign(way) : g.threat ? -Math.sign(g.threat.at || 1) : 1;
      me.dash = DASH; me.dashX = -Math.sin(me.dir) * s * 7.5; me.dashY = Math.cos(me.dir) * s * 7.5; g.dodgeAt = g.time; emit('dodge');
    };
    F.step = function (dt) {
      if (me.dash > 0) { me.dash -= dt; me.x += me.dashX * dt; me.y += me.dashY * dt; world.collide(me, 0.45); }
      if (!trail.length || Math.hypot(trail.at(-1)[0] - me.x, trail.at(-1)[1] - me.y) > 1.5) { trail.push([me.x, me.y]); if (trail.length > 60) trail.shift(); }
      if ((next -= dt) <= 0) { next = EVERY[g.day] * (0.75 + rand() * 0.5); F.send(); }
      g.threat = null; const cx = Math.cos(me.dir), cy = Math.sin(me.dir);
      for (const r of traffic.riders) {
        if (r.done || r.down > 0) continue;
        const dx = me.x - r.x, dy = me.y - r.y, d = Math.hypot(dx, dy), ux = Math.cos(r.dir), uy = Math.sin(r.dir), f = dx * ux + dy * uy, s = -dx * uy + dy * ux, W = SC.WHEELS[r.kind];
        r.near = Math.min(r.near ?? 99, d);
        r.sees ??= rand() < 0.8; r.polite ??= rand() < 0.6; r.walking = !!(r.polite && world.zoneAt(r.x, r.y));
        // Whoever is paying attention drifts wide of you, but not by much.
        if (r.sees && f > 0 && f < 12 && Math.abs(s) < 1.7) r.side += (s > 0 ? 1 : -1) * -1.5 * dt * (r.back ? -1 : 1);
        const t = f / Math.max(1, r.v);
        if (r.rings && !r.rang && t > 0 && t < 2.3 && Math.abs(s) < 3) { r.rang = true; emit('theirs', { kind: r.kind, at: SC.clamp((-(r.x - me.x) * cy + (r.y - me.y) * cx) / 6, -1, 1) }); }
        if (f > 0 && t < 2.6 && Math.abs(s) < 2.4 && !r.walking && (!g.threat || t < g.threat.t)) g.threat = { t, kind: r.kind, at: -(r.x - me.x) * cy + (r.y - me.y) * cx, behind: (r.x - me.x) * cx + (r.y - me.y) * cy < 0 };
        if (!r.walking && Math.abs(f) < W.long + 0.2 && Math.abs(s) < 0.62 && me.down <= 0 && me.safe <= 0) { r.done = true; struck(r); return; }
        if (f < -0.6 && r.near < 3 && !r.walking) {
          r.done = true;
          if (g.time - g.dodgeAt < 1.2) { g.rules.dodged = (g.rules.dodged || 0) + 1; g.battery = Math.min(100, g.battery + 18); emit('dodged', { kind: r.kind }); } else if (r.near < THREE_FEET) { g.rules.close++; g.calls++; emit('whoosh', { kind: r.kind }); }
        }
      }
    };
    F.tumble = tumble;
    return F;
  };
})((globalThis.SC = globalThis.SC || {}));
