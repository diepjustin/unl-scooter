// The campus map: held open while you ride, and used to pick a hall.
(function (SC) {
  'use strict';
  const line = (q, p) => p.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y)));
  // Campus from above, drawn in metres. s: pixels to the metre, which keeps thin lines visible.
  function sheet(q, map, to, s) {
    const poly = (p) => { line(q, p); q.closePath(); };
    for (const a of map.areas) { q.fillStyle = { water: '#7fb4c4', pitch: '#c9cf9f', parking: '#dcd4c2', field: '#e0d3a4', court: '#e3c3b2', plaza: '#efe9dc' }[a.k] || '#d7d9b2'; q.beginPath(); poly(a.p); q.fill(); }
    for (const [k, col] of [['path', '#fff'], ['steps', '#fff'], ['service', '#cfc6b3'], ['road', '#bdb3a0'], ['bridge', '#a59a86']]) for (const r of map.ways) if (r.k === k) { q.strokeStyle = col; q.lineWidth = Math.max(r.w, 1.2 / s); q.beginPath(); line(q, r.p); q.stroke(); }
    for (const { b: r, k, skip } of SC.dress(map)) {
      if (skip) continue; const cls = map.dests.some((t) => t.n === r.n);
      q.fillStyle = to && r.n && r.n === to.n ? '#b5121f' : SC.FACADES[k].map; q.strokeStyle = cls ? '#3a2f28' : 'rgba(58,47,40,.35)'; q.lineWidth = (cls ? 1.8 : 1) / s; q.beginPath(); [r.o, ...r.i].forEach(poly); q.fill('evenodd'); q.stroke();
    }
    q.fillStyle = '#fff'; for (const p of SC.passRings(map)) { q.beginPath(); poly(p); q.fill(); }
    for (const { b: z } of map.zones) { q.fillStyle = 'rgba(181,18,31,.22)'; q.strokeStyle = '#b5121f'; q.lineWidth = 1.6 / s; q.fillRect(z[0], z[1], z[2] - z[0], z[3] - z[1]); q.strokeRect(z[0], z[1], z[2] - z[0], z[3] - z[1]); }
  }

  // o.to: where you are going  o.me: where you are  o.homes: halls to pick from  o.home: the one picked  o.aim: where a teleport would land  o.stamps: names of halls visited  o.offers: halls with an errand  o.goals: halls on today's list
  // o.route: the way there, as points  o.fit: show only the ground round these points
  // Returns a function that turns a point on the canvas back into map metres.
  SC.drawMap = function (c, map, o) {
    const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight, to = o.to; if (!w || !h) return null;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); c.base = null; }
    const [x0, y0, x1, y1] = o.fit?.length ? around(o.fit, w / h) : SC.bounds(map.edge), s = Math.min(w / (x1 - x0), h / (y1 - y0)) * 0.98, key = [x0, y0, x1, y1].map(Math.round).join(), ox = (w - (x0 + x1) * s) / 2, oy = (h - (y0 + y1) * s) / 2, X = (x) => ox + x * s, Y = (y) => oy + y * s;
    if (!c.base || c.base.leg !== to || c.base.map !== map || c.base.key !== key) {
      const b = document.createElement('canvas'), q = b.getContext('2d'), poly = (p) => { line(q, p); q.closePath(); };
      b.width = c.width; b.height = c.height; b.leg = to; b.map = map; b.key = key; q.setTransform(d * s, 0, 0, d * s, d * ox, d * oy); q.lineCap = q.lineJoin = 'round';
      sheet(q, map, to, s);
      // Past the border the map is washed out, with the border itself drawn as a dashed line.
      q.fillStyle = 'rgba(244,238,224,.8)'; q.beginPath(); q.rect(x0 - 6000, y0 - 6000, x1 - x0 + 12000, y1 - y0 + 12000); poly(map.edge); q.fill('evenodd');
      q.strokeStyle = '#8a7d6b'; q.lineWidth = 2 / s; q.setLineDash([9 / s, 6 / s]); q.beginPath(); poly(map.edge); q.stroke(); q.setLineDash([]);
      c.base = b;
    }
    const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.drawImage(c.base, 0, 0); q.setTransform(d, 0, 0, d, 0, 0);
    const led = o.route?.length > 1; if (led) way(q, o.route.map(([x, y]) => [X(x), Y(y)]));
    if ((to || o.names) && !o.stamps) { const spot = led && to && goal(q, to, map, X, Y, w, h, o); names(q, map, to || {}, X, Y, spot, o.me); if (spot) spot.write(); }
    const dot = (p, r, col) => { q.fillStyle = col; q.strokeStyle = '#fff'; q.lineWidth = 3; q.beginPath(); q.arc(X(p.x), Y(p.y), r, 0, 7); q.fill(); q.stroke(); };
    for (const p of o.homes || []) if (p.n !== o.home) dot(p, 7, '#1d1a19');
    if (o.stamps) for (const p of map.dests) { const yes = o.stamps.has(p.n), x = X(p.x), y = Y(p.y); q.beginPath(); q.arc(x, y, yes ? 7 : 4, 0, 7); q.fillStyle = yes ? '#b5121f' : '#fff'; q.strokeStyle = yes ? '#fff' : '#b5121f'; q.lineWidth = 2; q.fill(); q.stroke(); if (yes) { q.beginPath(); q.moveTo(x - 3, y); q.lineTo(x - 0.8, y + 2.6); q.lineTo(x + 3.2, y - 2.6); q.stroke(); } }
    for (const p of o.offers || []) dot(p, 8, '#e0a100'); for (const p of o.goals || []) dot(p, 8, '#23875a');
    if (o.stamps && o.names) names(q, map, to || {}, X, Y);
    const mine = o.aim ? { ...o.aim, label: o.aim.name[0].toUpperCase() + o.aim.name.slice(1) } : (o.homes || []).find((p) => p.n === o.home);
    if (mine) {
      dot(mine, 11, '#b5121f'); q.font = '900 16px Overpass, Arial, sans-serif'; q.textAlign = 'center'; q.lineJoin = 'round'; q.lineWidth = 5; q.strokeStyle = '#fff'; q.fillStyle = '#b5121f';
      const half = q.measureText(mine.label).width / 2 + 6, x = SC.clamp(X(mine.x), half, w - half), y = Y(mine.y) + (Y(mine.y) < 40 ? 30 : -18); q.strokeText(mine.label, x, y); q.fillText(mine.label, x, y);
    }
    if (to) dot(to, 7, '#b5121f');
    if (o.me) { q.strokeStyle = '#fff'; q.translate(X(o.me.x), Y(o.me.y)); q.rotate(o.me.dir); q.beginPath(); q.moveTo(15, 0); q.lineTo(-9, 10); q.lineTo(-4, 0); q.lineTo(-9, -10); q.closePath(); q.fillStyle = '#1d1a19'; q.lineWidth = 3; q.stroke(); q.fill(); }
    return (px, py) => [(px - ox) / s, (py - oy) / s];
  };

  // The name of the hall you are heading for, once more on top of the line that leads there, and clear of the arrow that is you. Finds its place first, so the other names can keep off it.
  function goal(q, to, map, X, Y, w, h, { names: open, me }) {
    const r = map.buildings.find((b) => b.n === to.n); if (!r) return; const e = SC.bounds(r.o); let y = Y((e[1] + e[3]) / 2) + 5; if (Math.abs(Y(to.y) - y) < 20) y = Y(to.y) - 14;
    q.font = '900 18px Overpass, Arial, sans-serif'; q.textAlign = 'center'; q.lineJoin = 'round'; q.lineWidth = 5; const half = q.measureText(to.label).width / 2 + 6; y = Math.max(y, 22); const edge = open && y < 78 ? 66 : 0, x = SC.clamp(X((e[0] + e[2]) / 2), half, Math.max(half, w - half - edge)); // clear of the button that closes the map
    // The arrow reaches 17 px from its middle and the lettering stands about 14 px tall.
    { const mx = me ? X(me.x) : -999, my = me ? Y(me.y) : -999, off = (v) => Math.abs(mx - x) > half + 16 || Math.abs(v - 6 - my) > 26, door = (v) => Math.abs(X(to.x) - x) > half + 9 || Math.abs(v - 6 - Y(to.y)) > 17; if (!off(y) || !door(y)) y = [my - 22, my + 34, Y(to.y) - 14, Y(to.y) + 26].filter((v) => v > 18 && v < h - 6 && off(v)).sort((a, b) => door(b) - door(a) || Math.abs(a - y) - Math.abs(b - y))[0] ?? y; }
    return { x, y, half, write() { q.font = '900 18px Overpass, Arial, sans-serif'; q.lineWidth = 5; q.strokeStyle = '#fff'; q.strokeText(to.label, x, y); q.fillStyle = '#b5121f'; q.fillText(to.label, x, y); } };
  }
  // The way to go: a red line with a white edge, so it shows on brick and on grass.
  function way(q, p) { q.lineCap = q.lineJoin = 'round'; for (const [col, wide] of [['#fff', 7], ['#b5121f', 3.5]]) { q.strokeStyle = col; q.lineWidth = wide; q.beginPath(); line(q, p); q.stroke(); } }
  // A box round some points, with room to spare, stretched to the shape of the canvas.
  function around(p, shape) {
    const [x0, y0, x1, y1] = SC.bounds(p.map((q) => (Array.isArray(q) ? q : [q.x, q.y]))), high = Math.max(y1 - y0 + 110, (x1 - x0 + 110) / shape, 150), wide = high * shape, x = (x0 + x1) / 2, y = (y0 + y1) / 2;
    return [x - wide / 2, y - high / 2, x + wide / 2, y + high / 2];
  }

  // The corner map: the ground round you, turned so that the way you face is up. The class you are heading for sits on the rim until it is in view.
  const SHARP = 1.6, ACROSS = 200, LOW = 0.62; let small = null;
  SC.drawMini = function (c, map, me, to, offers = [], route = [], goals = []) {
    const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth; if (!w) return;
    if (c.width !== Math.round(w * d)) c.width = c.height = Math.round(w * d);
    if (!small || small.map !== map) {
      const [x0, y0, x1, y1] = SC.bounds(map.edge), M = 160, b = document.createElement('canvas'), q = b.getContext('2d'); b.width = (x1 - x0 + M * 2) * SHARP; b.height = (y1 - y0 + M * 2) * SHARP;
      q.setTransform(SHARP, 0, 0, SHARP, (M - x0) * SHARP, (M - y0) * SHARP); q.lineCap = q.lineJoin = 'round'; q.fillStyle = '#ece5d4'; q.fillRect(x0 - M, y0 - M, x1 - x0 + M * 2, y1 - y0 + M * 2); sheet(q, map, null, SHARP);
      q.fillStyle = 'rgba(244,238,224,.75)'; q.beginPath(); q.rect(x0 - M, y0 - M, x1 - x0 + M * 2, y1 - y0 + M * 2); line(q, map.edge); q.closePath(); q.fill('evenodd'); small = { map, b, x: x0 - M, y: y0 - M };
    }
    const q = c.getContext('2d'), s = w / ACROSS, cx = w / 2, cy = w * LOW, turn = -Math.PI / 2 - me.dir, cs = Math.cos(turn), sn = Math.sin(turn);
    const at = (x, y) => { const dx = (x - me.x) * s, dy = (y - me.y) * s; return [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs]; };
    q.setTransform(d, 0, 0, d, 0, 0); q.fillStyle = '#f2ecde'; q.fillRect(0, 0, w, w);
    q.translate(cx, cy); q.rotate(turn); q.scale(s, s); q.translate(small.x - me.x, small.y - me.y); q.drawImage(small.b, 0, 0, small.b.width / SHARP, small.b.height / SHARP);
    q.setTransform(d, 0, 0, d, 0, 0); q.strokeStyle = '#fff'; q.lineWidth = 3; q.lineJoin = 'round';
    if (route.length > 1) { let n = route.findIndex(([x, y]) => Math.hypot(x - me.x, y - me.y) > ACROSS); if (n < 0) n = route.length - 1; way(q, [[cx, cy], ...route.slice(1, n + 1).map(([x, y]) => at(x, y))]); q.strokeStyle = '#fff'; q.lineWidth = 3; }
    // Slides a point that is out of view in to the rim, along the line from the rider.
    const rim = ([x, y], m) => { const dx = x - cx, dy = y - cy, k = Math.min(1, (dx > 0 ? w - m - cx : cx - m) / (Math.abs(dx) || 1e-6), (dy > 0 ? w - m - cy : cy - m) / (Math.abs(dy) || 1e-6)); return [cx + dx * k, cy + dy * k]; };
    const [nx, ny] = rim([cx + sn * w * 2, cy - cs * w * 2], 11); q.font = '900 14px Overpass, Arial, sans-serif'; q.textAlign = 'center'; q.fillStyle = '#5b5350'; q.strokeText('N', nx, ny + 5); q.fillText('N', nx, ny + 5);
    for (const p of to ? [to] : [...goals, ...offers]) { const [x, y] = rim(at(p.x, p.y), 10); q.fillStyle = to ? '#b5121f' : goals.includes(p) ? '#23875a' : '#e0a100'; q.beginPath(); q.arc(x, y, to ? 7 : 6, 0, 7); q.fill(); q.stroke(); }
    q.translate(cx, cy); q.beginPath(); q.moveTo(0, -11); q.lineTo(8, 8); q.lineTo(0, 4); q.lineTo(-8, 8); q.closePath(); q.fillStyle = '#1d1a19'; q.stroke(); q.fill();
  };

  // spare: the place of the hall you are heading for, which is written later.  me: the arrow, which a name moves clear of.
  function names(q, map, to, X, Y, spare, me) {
    const placed = spare ? [[spare.x, spare.y, spare.half]] : []; q.textAlign = 'center'; q.lineWidth = 4; q.lineJoin = 'round';
    for (const t of [to, ...map.dests, ...map.labels.map(([n, label]) => ({ n, label }))]) {
      const r = map.buildings.find((b) => b.n === t.n); if (!r) continue;
      const e = SC.bounds(r.o), x = X((e[0] + e[2]) / 2), goal = t.n === to.n; if (goal && spare) continue; let y = Y((e[1] + e[3]) / 2) + 5; if (goal && t !== to) continue;
      if (goal && Math.abs(Y(to.y) - y) < 20) y = Y(to.y) - 14; // clear of the dot at the door
      q.font = `${goal ? 900 : 700} ${goal ? 18 : 13}px Overpass, Arial, sans-serif`; const half = q.measureText(t.label).width / 2 + 4;
      if (me && Math.abs(X(me.x) - x) < half + 14 && Math.abs(Y(me.y) - y + 5) < 24) { const my = Y(me.y); y = my - 20 > 18 && y < my ? my - 20 : my + 30; }
      if (placed.some((p) => Math.abs(p[1] - y) < 17 && Math.abs(p[0] - x) < p[2] + half)) continue; placed.push([x, y, half]);
      q.strokeStyle = '#fff'; q.strokeText(t.label, x, y); q.fillStyle = goal ? '#b5121f' : '#1d1a19'; q.fillText(t.label, x, y);
    }
  }
})((globalThis.SC = globalThis.SC || {}));
