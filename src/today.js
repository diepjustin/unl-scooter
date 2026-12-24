// Today's list in Free Roam: three things to do. The date picks them, so everyone who rides that day has the same three, and each campus has its own.
// They are done within one ride, and once done they stay done until midnight.
(function (SC) {
  'use strict';
  const PAYS = 500, ALL = 1000, AT = 7, RODE = 30, HALF_MILE = 805; // points for each, and for all three  AT: metres from a hall that count as being there  RODE: metres to ride after a teleport before it counts
  const seed = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
  const on = (k) => (k === 'skates' ? 'on rollerblades' : `on a ${SC.RIDES[k].name.toLowerCase()}`);
  // The day where you are, such as 2026-08-24. back: that many days before.
  SC.dayOf = (d = new Date(), back = 0) => { const q = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back); return [q.getFullYear(), q.getMonth() + 1, q.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
  // How many days in a row the list has been finished, once it is finished on `day`. was: { run, last }, last being the day it was finished before.
  SC.dayRun = (was, day) => { if (was?.last === day) return was; const [y, m, d] = day.split('-').map(Number); return { run: was?.last === SC.dayOf(new Date(y, m - 1, d), 1) ? (was.run || 0) + 1 : 1, last: day }; };

  // text: as it stands in the list  need: how much of it there is to do
  SC.todaysList = function (map, day) {
    const r = SC.rng(seed(`${day} ${map.id}`)), pick = (a) => a[(r() * a.length) | 0]; r(); r();
    const halls = [...map.dests], go = [0, 1].map(() => halls.splice((r() * halls.length) | 0, 1)[0]), kind = pick(Object.keys(SC.RIDES)), many = kind === 'unicycle' ? 5 : 8;
    return [
      { k: 'halls', halls: go, text: `Ride to ${go[0].label} and ${go[1].label}`, need: 2 },
      pick([{ k: 'close', kind, text: `${many} close calls ${on(kind)}`, need: many }, { k: 'streak', text: '4 close calls in a row', need: 4 }, { k: 'razor', text: '4 razor-thin close calls', need: 4 }]),
      pick([{ k: 'errands', text: '3 errands', need: 3 }, { k: 'stars', text: 'A three-star errand with nobody hurt', need: 1 }, { k: 'clean', text: 'Half a mile without hitting anyone', need: HALF_MILE }]),
    ];
  };

  SC.makeToday = function (g, { map, me, emit }) {
    let rode = 0, was = null; const of = (k) => g.today.list.find((t) => t.k === k && !t.done);
    function reach(t, have) {
      if (!t) return; if (have > t.have && t.k !== 'clean') g.today.latest = t; t.have = Math.min(t.need, have); if (t.have < t.need) return;
      t.done = true; const left = g.today.list.filter((q) => !q.done).length, points = PAYS + (left ? 0 : ALL); g.roam.score += points; emit('today', { text: t.text, left, points });
    }
    g.today = { day: '', list: [], latest: null };
    return {
      // saved: { day, done }, what was finished earlier that day
      reset(day = SC.dayOf(), saved) { rode = 0; was = null; const list = SC.todaysList(map, day); list.forEach((t, i) => { t.done = saved?.day === day && !!saved.done?.[i]; t.have = t.done ? t.need : 0; t.been = new Set(); }); g.today = { day, list, latest: null }; },
      warped() { rode = 0; was = null; },
      passed(razor) { const c = of('close'); if (c && c.kind === g.kind) reach(c, c.have + 1); reach(of('streak'), g.roam.chain); const z = of('razor'); if (z && razor) reach(z, z.have + 1); },
      bumped() { for (const k of ['streak', 'clean']) { const t = of(k); if (t) t.have = 0; } },
      ran(stars, careful) { const e = of('errands'); if (e) reach(e, e.have + 1); if (stars === 3 && careful) reach(of('stars'), 1); },
      step() {
        const went = was ? Math.min(2, Math.hypot(was.x - me.x, was.y - me.y)) : 0; was = { x: me.x, y: me.y }; rode += went;
        const c = of('clean'); if (c) reach(c, c.have + went); const s = of('streak'); if (s && !g.roam.chain) s.have = 0;
        const h = of('halls'); if (h && rode > RODE && me.down <= 0) { const at = h.halls.find((q) => !h.been.has(q.n) && Math.hypot(q.x - me.x, q.y - me.y) < AT); if (at) { h.been.add(at.n); if (h.been.size < h.need) emit('halfway', { name: at.label, next: h.halls.find((q) => !h.been.has(q.n)).label }); reach(h, h.been.size); } }
      },
    };
  };
  // Today's halls you have still to ride to.
  SC.goals = (g) => { const t = g.today?.list.find((q) => q.k === 'halls' && !q.done); return t ? t.halls.filter((h) => !t.been.has(h.n)) : []; };
  // How far along a thing is, in a few words. Empty if there is nothing to count.
  SC.wayAlong = (t) => (t.need === 1 ? '' : t.k === 'clean' ? `${Math.floor((100 * t.have) / t.need)}%` : `${t.have}\u00a0of\u00a0${t.need}`);
  // The one to show while you ride: the last you got somewhere with, or else the first that is left. Of today's halls it names the nearer.
  SC.nextToday = (g) => { const { list, latest } = g.today, t = latest && !latest.done ? latest : list.find((q) => !q.done); if (!t) return ''; const off = (h) => Math.hypot(h.x - g.me.x, h.y - g.me.y), to = SC.goals(g).sort((a, b) => off(a) - off(b)), n = t.k === 'halls' ? '' : SC.wayAlong(t); return `Today: ${t.k === 'halls' ? `Ride to ${to[0].label}` : t.text}${t.have && n ? `, ${n}` : ''}`; };
})((globalThis.SC = globalThis.SC || {}));
