// More of the shapes City Campus is known by: Sheldon's travertine shell, the glass skin and stone sign wall of Kiewit Hall,
// the brick piers and stack of the Utility Plant, the tall brick front of Cook Pavilion,
// and the white concrete slots of Hamilton Hall. Metres, x east, y south.
(function (SC) {
  'use strict';
  const PI = Math.PI, SHELDON = 'Sheldon Museum of Art', KIEWIT = 'Kiewit Hall', COOK = 'Cook Pavilion', HAMILTON = 'Hamilton Hall', TRAV = '#c9bca5';

  function looks() {
    const F = SC.FACADES, W = SC.WALL, L = SC.LOOKS_MORE, S = 256;
    // Travertine: courses 75 cm high, each slab its own shade, with the stone's own beds and pits running level through it.
    const travertine = (c) => {
      W.stone(TRAV, 1000)(c); const r = SC.rng(63);
      for (let y = 0, k = 0; y < S; y += 64, k++) for (let x = (k % 2) * 48 - 96; x < S; x += 96) { const v = r() - 0.5; if (x < 0 || x + 96 > S) continue; W.rect(c, v > 0 ? `rgba(255,240,212,${v * 0.2})` : `rgba(112,84,50,${-v * 0.13})`, x, y, 96, 64); }
      for (let i = 0; i < 420; i++) { const x = r() * S, y = r() * S, w = 14 + r() * 80, d = r(); W.rect(c, d < 0.62 ? `rgba(108,82,52,${0.04 + r() * 0.1})` : `rgba(255,246,224,${0.06 + r() * 0.14})`, x, y, Math.min(w, S - x), 0.7 + r() * 1.7); }
      for (let i = 0; i < 260; i++) W.rect(c, `rgba(74,54,34,${0.22 + r() * 0.3})`, r() * S, r() * S, 1.5 + r() * 5, 1 + r());
      for (let y = 0, k = 0; y < S; y += 64, k++) { W.rect(c, 'rgba(86,66,42,.26)', 0, y, S, 1.2); for (let x = (k % 2) * 48; x < S; x += 96) W.rect(c, 'rgba(86,66,42,.17)', x, y, 1.2, 64); }
    };
    F.icon2_trav = { map: TRAV, bay: 4, floor: 3, wall: travertine, draw() {} };
    // Behind the three glass arches: gold discs on the ceiling, the floating stair, and the arches of the far side with daylight in them.
    F.icon2_hall = { map: TRAV, bay: 5.5, fit: true, wall: W.stone(TRAV, 1000), draw(c) {
      const X = S / 5.5, Y = S / 14, at = (x, y, w, h, col) => W.rect(c, col, x * X, S - (y + h) * Y, w * X, h * Y);
      W.win(c, 0, 14, S, 242, { c: 1, r: 1, frame: '#17191a', edge: 0, glass: ['#3c505a', '#26343c', '#131b20'] }); if (c.rel) c.mute = true;
      c.fillStyle = '#8b6d33'; for (const [x, y, w] of [[1.7, 9.9, 0.6], [3.8, 9.9, 0.6], [2.75, 9.1, 0.42]]) { c.beginPath(); c.ellipse(x * X, S - y * Y, w * X, 0.13 * Y, 0, 0, 2 * PI); c.fill(); }
      c.fillStyle = '#8fa09a'; for (const x of [1.75, 3.75]) { const w = 0.62 * X, y0 = S - 3.7 * Y, y1 = S - 5.7 * Y; c.beginPath(); c.moveTo(x * X - w, y0); c.lineTo(x * X - w, y1 + 14); c.quadraticCurveTo(x * X - w, y1, x * X, y1); c.quadraticCurveTo(x * X + w, y1, x * X + w, y1 + 14); c.lineTo(x * X + w, y0); c.fill(); }
      at(0, 3.25, 5.5, 0.45, '#1b1612'); at(0, 4.55, 5.5, 0.05, '#1b1612');
      for (const y of [2.75, 8.2]) at(0, y, 5.5, 0.09, '#0f1011'); for (const x of [2.05, 3.4]) at(x, 0, 0.09, 13, '#0f1011'); if (c.rel) c.mute = false;
    } };
    const plain = ['icon2_trav', 0, 1], hall = ['icon2_hall', 0.333, 0.667]; L[SHELDON] = { ...L[SHELDON], k: 'icon2_trav', trim: TRAV, sides: { n: plain, s: plain, e: hall, w: hall } };

    // Kiewit Hall: panes 1.6 m wide in dark frames, soft upright stripes baked into the glass, and a paler band at every floor.
    F.icon2_kiewit = SC.sheet(6.4, 4.6, W.smooth('#8a9ea6', 0), '#8a9ea6', ({ c, R, G }) => {
      G(0, 0, 6.4, 4.6, 4, 1, { frame: '#5f7480', bar: 0.05, glass: ['#a3c4d2', '#7ea3b4', '#5f8799'], flush: true });
      R('#8b9da2', 0, 3.55, 6.4, 1); R('#99a9ac', 0, 4.05, 6.4, 0.46); R('#7b8d93', 0, 0, 6.4, 0.42);
      for (let i = 0; i < 4; i++) { R('#4c5b63', i * 1.6, 0, 0.06, 4.6); R('#a4b2b4', i * 1.6 + 0.06, 0, 0.03, 4.6); } R('#4c5b63', 0, 3.5, 6.4, 0.06); R('#45535b', 0, 4.54, 6.4, 0.06); R('#4c5b63', 0, 0.4, 6.4, 0.05);
    }, false);
    // Dark stone in long blocks behind the sign, and the shaded storey set back between the two halves, with its slanting steel.
    F.icon2_slate = { map: '#4b4d50', bay: 4, floor: 2, wall(c) { W.smooth('#4b4d50', 0)(c); const r = SC.rng(9); for (let y = 0, k = 0; y < S; y += 64, k++) for (let x = (k % 2) * 60 - 120; x < S; x += 120) { const v = r(); W.rect(c, v > 0.5 ? 'rgba(130,134,138,.05)' : 'rgba(20,21,23,.09)', x, y, 120, 64); W.rect(c, 'rgba(18,19,20,.4)', x, y, 1.6, 64); W.rect(c, 'rgba(18,19,20,.4)', x, y, 120, 1.6); } }, draw() {} };
    F.icon2_truss = SC.sheet(9, 1.5, W.smooth('#2c3336', 0), '#2c3336', ({ c, R }) => { R('#3b474c', 0, 0.12, 9, 1.2); c.strokeStyle = '#a9b3b3'; c.lineWidth = 7; for (const [a, b] of [[0.3, 2.2], [4.3, 2.4], [4.9, 6.8], [8.8, 7]]) { c.beginPath(); c.moveTo((a * 256) / 9, 256); c.lineTo((b * 256) / 9, 0); c.stroke(); } R('#22282a', 0, 1.34, 9, 0.16); }, false);
    const q = L[KIEWIT], keep = (a) => !(a[0] === 'words' || (a[0] === 'plate' && a[7] === '#4a4c4f') || (a[0] === 'patch' && a[2] === 'stairglass' && a[3] < 0.3)); q.k = 'icon2_kiewit'; q.trim = '#a7adad'; q.add = [...q.add.filter(keep), ['patch', 's', 'icon2_slate', 0.2, 0.42, 0, 4.4, 0.12, '#4b4d50'], ['patch', 's', 'stairglass', 0.31, 0.41, 0.9, 3, 0.16]];
    for (const z of q.zones) if (z.k === 'kiewit_skin') { z.k = 'icon2_kiewit'; z.trim = '#a7adad'; z.add = [...(z.add || []), ...['s', 'n', 'w', 'e'].map((s) => ['patch', s, 'icon2_truss', 0, 1, 13.45, 14.95, 0.06])]; }
  }

  // Cook Pavilion: red ribbed metal behind a taller brick front, over white painted concrete with louvres and glass block between square piers.
  function cookLooks() {
    const F = SC.FACADES, W = SC.WALL, L = SC.LOOKS_MORE, RED = '#8f4438', WHITE = '#dcd9d0';
    F.icon2_cookbrick = { map: '#9c5446', bay: 6, floor: 3, wall: W.brick('#9c5446', '#b39a8a'), draw() {} };
    F.icon2_cookrib = SC.sheet(9, 11, W.ribbed(RED, 7), RED, ({ R }) => { for (const x of [0, 4.5]) R('rgba(48,20,16,.35)', x, 0, 0.06, 11); R('rgba(48,20,16,.3)', 0, 5.4, 9, 0.06); });
    F.icon2_cookbase = SC.sheet(9, 4, W.smooth(WHITE, 0), WHITE, ({ R, G }) => {
      const slats = (x, w) => { R('#7f7c74', x, 0.35, w, 3.05); for (let y = 0.4; y < 3.35; y += 0.15) R('#d4d1c7', x + 0.04, y, w - 0.08, 0.1); }, cubes = (x, w) => { G(x, 0.35, w, 3.05, Math.round(w / 0.25), 12, { frame: '#a9ada0', bar: 0.035, glass: ['#7d9190', '#8b9a92', '#a8ae99'], flush: true }); };
      R('#c5c1b6', 0, 3.62, 9, 0.38); cubes(0.75, 1); slats(2.05, 3.9); cubes(6.25, 1); R('#c9c6bc', 7.9, 0, 0.04, 3.6); for (const x of [0, 8.4]) R('#e9e6de', x, 0, 0.6, 3.62); R('rgba(74,62,46,.2)', 0, 0, 9, 0.25);
    });
    const was = L[COOK]; L[COOK] = { ...was, k: 'icon2_cookrib', g: 'icon2_cookbase', h: 15, trim: '#8a4338', roof: 'gable', wide: true, end: RED, rc: '#d5d1c6', sides: {}, add: [] };
  }
  // Hamilton Hall: white concrete, tall slots of glass in pairs with rounded ends, and pebbled panels round the foot. One cell is 5.8 m and holds two slots.
  const HAM = { cell: 5.8, foot: 9.2, floor: 4.12, top: 4.5, slot: 1.9, h: 34.3, white: '#d3cfc5' };
  function hamiltonLooks() {
    const F = SC.FACADES, W = SC.WALL, L = SC.LOOKS_MORE, { cell, white, slot } = HAM, wall = W.smooth(white, 0), S = 256;
    // A shape with rounded corners, in metres from the foot of a picture `high` tall.
    const round = (c, high, x, y, w, h, q, col) => { const X = S / cell, Y = S / high, x0 = x * X, x1 = (x + w) * X, y0 = S - (y + h) * Y, y1 = S - y * Y, a = q * X, b = q * Y; c.fillStyle = col; c.beginPath(); c.moveTo(x0 + a, y0); c.lineTo(x1 - a, y0); c.quadraticCurveTo(x1, y0, x1, y0 + b); c.lineTo(x1, y1 - b); c.quadraticCurveTo(x1, y1, x1 - a, y1); c.lineTo(x0 + a, y1); c.quadraticCurveTo(x0, y1, x0, y1 - b); c.lineTo(x0, y0 + b); c.quadraticCurveTo(x0, y0, x0 + a, y0); c.fill(); };
    // Glass from y0 to y1 in every slot: one tall pane to a storey and a blind half drawn behind the next, with corners of concrete put back at a closed end.
    const slots = (c, R, G, high, y0, y1, end) => { for (const m of [cell / 4, (cell * 3) / 4]) { const x = m - slot / 2; for (let y = end === 'top' ? y0 : y1 - HAM.floor * Math.ceil((y1 - y0) / HAM.floor); y < y1 - 0.05; y += HAM.floor / 2) { const lo = Math.max(y, y0), hi = Math.min(y + HAM.floor / 2, y1), pale = Math.round((y1 - y) / (HAM.floor / 2)) % 2; if (hi > lo) G(x, lo, slot, hi - lo, 2, 1, { frame: '#23272a', bar: 0.06, glass: pale ? ['#8b9294', '#747c7e', '#5e6668'] : ['#4f5f68', '#2b373e', '#182025'] }); }
      if (end) { const X = S / cell, Y = S / high, q = 0.42, yy = S - (end === 'top' ? y1 : y0) * Y, v = end === 'top' ? 1 : -1; c.fillStyle = white; for (const [e, d] of [[x, 1], [x + slot, -1]]) { c.beginPath(); c.moveTo(e * X - d, yy - v); c.lineTo((e + d * q) * X, yy - v); c.quadraticCurveTo(e * X, yy, e * X, yy + v * q * Y); c.lineTo(e * X - d, yy + v * q * Y); c.fill(); } } } };
    const joint = (R, high) => { for (const x of [0, cell / 2]) R('rgba(92,86,74,.35)', x, high - 0.05, 0.9, 0.05); };
    F.icon2_hamslot = SC.sheet(cell, HAM.floor, wall, white, ({ c, R, G }) => { slots(c, R, G, HAM.floor, 0, HAM.floor); joint(R, HAM.floor); });
    F.icon2_hamtop = SC.sheet(cell, HAM.top, wall, white, ({ c, R, G }) => { slots(c, R, G, HAM.top, 0, 3.5, 'top'); R('rgba(92,86,74,.4)', 0, 3.95, cell, 0.05); });
    // Small river stones set in the panels, thin upright joints, and dark runs where rain comes off the ledge.
    const pebbles = (c, high, x, y, w, h, n) => { const r = SC.rng(41), X = S / cell, Y = S / high; round(c, high, x, y, w, h, 0.5, '#a49d90'); for (let i = 0; i < n; i++) { const a = x + 0.12 + r() * (w - 0.24), b = y + 0.12 + r() * (h - 0.24); W.rect(c, ['rgba(74,68,58,.38)', 'rgba(222,214,198,.42)', 'rgba(128,104,82,.34)'][i % 3], a * X, S - b * Y, 1 + r() * 1.6, 1 + r() * 1.3); } for (const q of [1, 2]) W.rect(c, 'rgba(214,208,196,.75)', (x + (w * q) / 3) * X, S - (y + h) * Y, 1.4, h * Y); };
    const stains = (c, high, y, h) => { const r = SC.rng(43); for (let i = 0; i < 46; i++) W.rect(c, `rgba(78,70,58,${0.05 + r() * 0.13})`, r() * S, S - y * (S / high), 1 + r() * 4, h * (0.3 + r() * 0.7) * (S / high)); };
    const ledge = (c, R) => { R('#bdb8ac', 0, 4.75, cell, 0.75); stains(c, HAM.foot, 5.5, 0.75); R('#e2dfd6', 0, 5.5, cell, 0.07); R('#dcd8ce', 0, 0, cell, 0.85); R('#a8a296', 0, 0.85, cell, 0.05); };
    F.icon2_hamfoot = SC.sheet(cell, HAM.foot, wall, white, ({ c, R, G }) => { ledge(c, R); pebbles(c, HAM.foot, 0.42, 1, cell - 0.84, 3.65, 1500); slots(c, R, G, HAM.foot, 5.9, HAM.foot, 'low'); }, false);
    // Under the tower the outer cells are dark glass behind the openings.
    F.icon2_hamopen = SC.sheet(cell, 5.2, W.smooth('#b9b4a8', 0), '#b9b4a8', ({ c, R, G }) => { R(white, 0, 0, cell, 5.2); round(c, 5.2, 0.35, 0.1, cell - 0.7, 4.5, 0.5, '#23272a'); G(0.6, 0.2, cell - 1.2, 4.1, 4, 2, { frame: '#23272a', bar: 0.07, glass: ['#586a73', '#2f3c43', '#1b2429'] }); R('#8f9698', 0.35, 1.05, cell - 0.7, 0.06); }, false);
    const was = L[HAMILTON], skin = { k: 'icon2_hamslot', g: 'icon2_hamfoot', t: 'icon2_hamtop', h: HAM.h, trim: null, tint: 1 }; L[HAMILTON] = { ...was, ...skin, zones: (was.zones || []).map((z) => ({ ...z, ...skin })) };
  }
  // The concrete that stands out from those walls: a pier between every two slots, a thin fin down the middle of each, and buttresses that lean out to the ground.
  function hamilton(k) {
    const { G, at, box, scene } = k, b = k.map.buildings.find((q) => q.n === HAMILTON), base = SC.baseOf(k)(b), { cell, white, h } = HAM, open = new SC.Soup(), skins = ['icon2_hamfoot', 'icon2_hamslot', 'icon2_hamtop'].map((n) => [n, new SC.Soup()]), parts = [], M = [350, 800], up = base - k.land.height(...M), T = [1, 1, 1];
    // Whole walls: the map splits some of them where nothing changes.
    const o = b.o.filter((p, i) => { const a = b.o[(i + b.o.length - 1) % b.o.length], c = b.o[(i + 1) % b.o.length], u = [p[0] - a[0], p[1] - a[1]], v = [c[0] - p[0], c[1] - p[1]]; return Math.abs(u[0] * v[1] - u[1] * v[0]) > 0.06 * Math.hypot(...u) * Math.hypot(...v); });
    o.forEach((a, i) => {
      const c = o[(i + 1) % o.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]), u = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], n = [u[1], -u[0]], dir = Math.atan2(n[1], n[0]), east = n[0] > 0.9 && a[0] > 374, end = n[1] < -0.9 && a[1] < 762; if (L < 4.4 || east || end) return;
      const cells = Math.max(1, Math.round(L / cell)), w = L / cells, tower = a[0] > 356 && c[0] > 356 && Math.abs(n[1]) > 0.9;
      const bar = (s, y0, y1, wide, out, col, lean = 0) => { const d = out / 2 + lean, H = y1 - y0; parts.push([box(out, Math.hypot(H, lean * 2), wide), col, at(a[0] + u[0] * s + n[0] * d - M[0], (y0 + y1) / 2, a[1] + u[1] * s + n[1] * d - M[1], 0, -dir, lean ? Math.atan2(lean * 2, H) : 0)]); };
      for (let j = 0; j <= cells * 2; j++) { const s = Math.min(L - 0.3, Math.max(0.3, (j * w) / 2)); bar(s, 5.55, h - 0.35, 0.62, 0.3, white); if (j % 2 === 0) bar(s, -0.6, 5.6, 0.66, 0.34, '#d8d4ca', tower ? 0 : 0.26); if (j < cells * 2) bar(((j + 0.5) * w) / 2, 5.95, h - 1.05, 0.13, 0.36, '#dedbd2'); }
      bar(L / 2, h - 0.5, h + 0.12, L + 0.1, 0.42, '#dedad0'); bar(L / 2, 5.3, 5.62, L, 0.4, '#c9c5ba');
      // The tower's two broad faces are cut by the way through, so their slots are laid over the whole width here.
      if (tower) { const q = (s, y) => [a[0] + u[0] * s + n[0] * 0.05, y, a[1] + u[1] * s + n[1] * 0.05], Y = [5.5, HAM.foot, h - HAM.top, h], V = [[5.5 / HAM.foot, 1], [0, Math.round((h - HAM.top - HAM.foot) / HAM.floor)], [0, 1]]; skins.forEach(([, s], j) => s.quad(q(0, Y[j]), q(L, Y[j]), q(L, Y[j + 1]), q(0, Y[j + 1]), [n[0], 0, n[1]], [[0, V[j][0]], [cells, V[j][0]], [cells, V[j][1]], [0, V[j][1]]], T)); }
      if (tower) for (const j of [0, cells - 1]) { const q = (s, y) => [a[0] + u[0] * s + n[0] * 0.08, y, a[1] + u[1] * s + n[1] * 0.08], x0 = j * w, x1 = x0 + w; open.quad(q(x0, 0), q(x1, 0), q(x1, 5.2), q(x0, 5.2), [n[0], 0, n[1]], [[0, 0], [1, 0], [1, 1], [0, 1]], T); }
    });
    k.add(parts, ...M, 0, up); for (const [n, s] of [['icon2_hamopen', open], ...skins]) { const m = s.mesh(SC.wallLight(new G.MeshLambertMaterial({ map: SC.facadeTexture(n), vertexColors: true, side: G.DoubleSide }), true)); m.position.y = base; m.receiveShadow = true; scene.add(m); }
  }
  // Brick laid on real shapes: every face takes its courses from the height, so piers and walls line up.
  function bricks(name, bay, floor) {
    const s = new SC.Soup(), T = [1, 1, 1], uv = (a, y) => [a / bay, y / floor];
    // A pier against a wall that faces along `dir`: middle, width, how far out, bottom and top.
    const pier = (x, z, dir, w, out, y0, y1) => { const c = Math.cos(dir), v = Math.sin(dir), P = (o, a, y) => [x + c * o - v * a, y, z + v * o + c * a], e = w / 2;
      s.quad(P(out, -e, y0), P(out, e, y0), P(out, e, y1), P(out, -e, y1), [c, 0, v], [uv(-e, y0), uv(e, y0), uv(e, y1), uv(-e, y1)], T);
      for (const q of [-1, 1]) s.quad(P(0, q * e, y0), P(out, q * e, y0), P(out, q * e, y1), P(0, q * e, y1), [-v * q, 0, c * q], [uv(0, y0), uv(out, y0), uv(out, y1), uv(0, y1)], T);
      s.quad(P(0, -e, y1), P(out, -e, y1), P(out, e, y1), P(0, e, y1), [0, 1, 0], [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]], T); };
    const lay = (scene, G, base) => { const m = s.mesh(SC.wallLight(new G.MeshLambertMaterial({ map: SC.facadeTexture(name), vertexColors: true }), false)); m.position.y = base; m.castShadow = m.receiveShadow = true; scene.add(m); };
    return { s, uv, T, pier, lay };
  }

  function cook(k) {
    const { G, at, box, scene } = k, h = k.land.height, b = SC.baseOf(k)(k.map.buildings.find((q) => q.n === COOK)), w = bricks('icon2_cookbrick', 6, 3), { s, uv, T } = w, X = 609.1, B = 599, y0 = 371, y1 = 435, LOW = 4, SH = 18, TOP = 23;
    // The front: level at both shoulders, rising to a point in the middle, and nine metres deep down each side.
    const line = [[y0, SH], [381, SH], [403, TOP], [425, SH], [y1, SH]];
    for (let i = 1; i < line.length; i++) { const [a, p] = line[i - 1], [c, q] = line[i];
      for (const [x, n] of [[X, 1], [B, -1]]) { const lo = n > 0 ? LOW : 14.6; s.quad([x, lo, a], [x, lo, c], [x, q, c], [x, p, a], [n, 0, 0], [uv(a, lo), uv(c, lo), uv(c, q), uv(a, p)], T); }
      s.quad([B, p, a], [X, p, a], [X, q, c], [B, q, c], [0, 1, 0], [uv(0, 0), uv(1, 0), uv(1, 1), uv(0, 1)], [0.8, 0.8, 0.8]); }
    for (const [y, n] of [[y0, -1], [y1, 1]]) s.quad([B, LOW, y], [X, LOW, y], [X, SH, y], [B, SH, y], [0, 0, n], [uv(B, LOW), uv(X, LOW), uv(X, SH), uv(B, SH)], T);
    s.quad([607.9, LOW, y0], [X, LOW, y0], [X, LOW, y1], [607.9, LOW, y1], [0, -1, 0], [uv(0, 0), uv(0.5, 0), uv(0.5, 1), uv(0, 1)], [0.6, 0.6, 0.6]); w.lay(scene, G, b);
    const up = (y) => b - h(X, y), edge = '#6f3d33';
    for (let i = 1; i < line.length; i++) { const [a, p] = line[i - 1], [c, q] = line[i], L = Math.hypot(c - a, q - p), m = (a + c) / 2; k.add([[box(0.3, 0.1, L), edge, at(-0.1, (p + q) / 2 + 0.04, 0, -Math.atan2(q - p, c - a))]], X, m, 0, up(m)); }
    // Round-headed green louvre high in the middle, over the name in white.
    const f = new G.Shape(); f.absarc(0, 0, 2.3, 0, PI); f.lineTo(-2.3, 0); const fan = new G.ShapeGeometry(f, 18), vent = [[fan, '#5d776c', at(0.03, 19, 0, PI / 2)]]; for (let i = 1; i < 6; i++) { const y = i * 0.38, e = Math.sqrt(2.3 * 2.3 - y * y); vent.push([box(0.08, 0.05, e * 2), '#41574e', at(0.05, 19 + y, 0)]); } vent.push([box(0.14, 0.14, 4.9), '#6f3d33', at(0.04, 18.93, 0)]); k.add(vent, X, 403, 0, up(403));
    k.panel((c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#eceae4'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '700 150px Georgia, "Times New Roman", serif'; c.fillText('COOK', W / 2, 118, W - 20); c.font = '700 74px Georgia, "Times New Roman", serif'; c.fillText('PAVILION', W / 2, 200, W - 20); }, 512, 224, 5.6, 2.45, X + 0.05, 403, up(403) + 15.2, 0, { clear: true });
    // White doors for vans, and the piers that carry the brick.
    for (const y of [384.6, 412.6]) k.add([[box(0.1, 3.3, 5.6), '#e3e1da', at(0.05, 1.65, 0)], [box(0.12, 3.2, 0.03), '#a9a79f', at(0.06, 1.6, -1.8)], [box(0.12, 3.2, 0.03), '#a9a79f', at(0.06, 1.6, 1.8)], [box(0.16, 0.06, 0.16), '#4a4c4d', at(0.1, 1.05, -1.6)], [box(0.16, 0.06, 0.16), '#4a4c4d', at(0.1, 1.05, 1.6)]], 608.35, y, 0, up(y));
  }

  // The Utility Plant's front on 14th Street: brick piers with stone shoulders, thin ribs beside the big window, and a steel stair on the south side.
  function plant(k) {
    const { G, at, box, scene } = k, h = k.land.height, b = SC.baseOf(k)(k.map.buildings.find((q) => q.n === 'Utility Plant')), w = bricks('plant_plain', 8, 4), E = 605.52, STONE = '#cbbfa8', caps = [];
    const cap = (x, y, wide, out, top, tall) => caps.push([[box(out + 0.12, tall, wide + 0.14), STONE, at(out / 2, top + tall / 2, 0)]], x, y);
    for (const y of [332.35, 341.5]) { w.pier(E, y, 0, 1.5, 0.5, -1, 10.1); cap(E, y, 1.5, 0.5, 10.1, 0.5); w.pier(E, y, 0, 1, 0.26, 10.6, 14.3); }
    for (const y of [333.75, 340.1]) w.pier(E, y, 0, 0.42, 0.2, -1, 14.3);
    for (const y of [343.4, 352.4]) w.pier(E, y, 0, 0.9, 0.34, -1, 10.1); for (const y of [346.6, 350.3]) w.pier(E, y, 0, 0.36, 0.2, 4.2, 9.6);
    for (const y of [354.3, 364.5]) { w.pier(612.26, y, 0, 1.9, 0.36, -1, 4.7); cap(612.26, y, 1.9, 0.36, 4.7, 0.62); }
    w.pier(611.4, 365.45, PI / 2, 1.5, 0.3, -1, 4.7); w.lay(scene, G, b); for (let i = 0; i < caps.length; i += 3) k.add(caps[i], caps[i + 1], caps[i + 2], 0, b - h(caps[i + 1], caps[i + 2]));
    // A landing at the upper door with a flight down to the walk, all grey steel.
    { const p = [[box(4.2, 0.12, 1.3), '#8d9294', at(-2, 3.1, 0.65)]], bar = '#7c8285'; for (const y of [3.65, 4.15]) p.push([box(4.2, 0.05, 0.05), bar, at(-2, y, 1.28)]); for (let x = -4; x <= 0; x += 1) p.push([box(0.05, 1.1, 0.05), bar, at(x, 3.65, 1.28)]); for (const x of [-4, 0]) p.push([box(0.1, 4.4, 0.1), bar, at(x, 0.9, 1.2)]);
      for (let i = 0; i < 14; i++) p.push([box(0.3, 0.05, 1.05), '#9aa0a2', at(0.2 + i * 0.27, 3 - i * 0.215, 0.7)]); for (const z of [0.15, 1.25]) p.push([box(4.75, 0.2, 0.05), bar, at(2, 1.55, z, 0, 0, -0.672)], [box(4.75, 0.05, 0.05), bar, at(2, 2.6, z, 0, 0, -0.672)]);
      k.add(p, 606.4, 365.55, 0, b - h(606.4, 366)); }
  }

  // Sheldon: nine bays long and six wide. Every pier swells out as it rises and runs into its neighbour over the arch, under one plain band.
  function sheldon(k) {
    const { G, scene } = k, base = SC.baseOf(k)(k.map.buildings.find((b) => b.n === SHELDON)), P = [], U = [], C = [], I = [], D = 0.92, TOP = 12.5, H = 14.12;
    // Lays a grid of points as one smooth sheet. Each point is [out, height, along]; `to` puts it on the map.
    const grid = (rows, to, tone, face) => {
      const s = P.length / 3, n = rows[0].length, V = (i) => new G.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
      for (const row of rows) for (const [o, y, a] of row) { P.push(...to(o, y, a)); U.push((a + o) / 4, y / 3); C.push(tone, tone, tone); }
      const mid = s + Math.floor(rows.length / 2) * n - (rows.length === 2 ? n : 0) + Math.floor((n - 1) / 2), e = V(mid + 1).sub(V(mid)), f = V(mid + n).sub(V(mid)), flip = e.cross(f).dot(new G.Vector3(...face)) < 0;
      for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = s + j * n + i, b = a + 1, c = a + n, d = c + 1; I.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); }
    };
    const side = (x, z, dir, n, len, open) => {
      const c = Math.cos(dir), v = Math.sin(dir), to = (o, y, a) => [x + c * o - v * a, y, z + v * o + c * a], s = len / n, wi = 1.98, r = 1.45, top = 11.1, y0 = top - r, face = [c, 0.02, v];
      const half = (y) => s / 2 - (y < 5 ? 0.36 + 0.16 * (1 - Math.max(0, y) / 5) ** 2 : y < 8.5 ? 0.36 : 0.36 - 0.17 * Math.min(1, (y - 8.5) / 3) ** 1.5), LOW = [-1, 0.6, 2.2, 4, 5.8, 7.6, y0];
      for (let i = 0; i < n; i++) {
        const m = -len / 2 + (i + 0.5) * s, lit = open(i), tone = 0.97 + ((i * 37) % 7) * 0.009, start = lit ? 0.5 : 0.13, inner = [], outer = [];
        for (const y of LOW) { inner.push([-wi, y]); outer.push([-half(y), y]); }
        for (let j = 1; j < 14; j++) { const q = PI - (j / 14) * PI, co = Math.cos(q), si = Math.sin(q), g = (t) => Math.sign(t) * Math.abs(t) ** 0.42, edge = half(y0 + (TOP - y0) * g(si)); inner.push([Math.sign(co) * (wi - r) * Math.min(1, Math.abs(co) * 4) + co * r, y0 + si * r]); outer.push([edge * g(co), y0 + (TOP - y0) * g(si)]); }
        for (const y of [...LOW].reverse()) { inner.push([wi, y]); outer.push([half(y), y]); }
        const ring = (t, o) => inner.map(([a, y], j) => [o, y + (outer[j][1] - y) * t, m + a + (outer[j][0] - a) * t]);
        grid([ring(0, 0), ring(0, start)], to, tone * (lit ? 0.9 : 0.62), face);
        grid([0, 0.22, 0.44, 0.64, 0.82, 1].map((t) => ring(t, start + (D - start) * (1 - Math.cos((t * PI) / 2)))), to, tone, face);
      }
      // The narrow front of each pier, then the band, which stands a little proud and shades the wall below it.
      const Y = [-1, 0.6, 2.2, 4, 5.8, 7.6, 9, 10, 11, 12, TOP]; for (let i = 0; i <= n; i++) { const a = -len / 2 + i * s; grid(Y.map((y) => [[D, y, i ? a - (s / 2 - half(y)) : a], [D, y, i < n ? a + (s / 2 - half(y)) : a]]), to, 1, face); }
      const e = len / 2, B = D + 0.1; grid([[[B, TOP, -e], [B, TOP, e]], [[B, H, -e], [B, H, e]]], to, 1.02, face); grid([[[0, TOP, -e], [0, TOP, e]], [[B, TOP, -e], [B, TOP, e]]], to, 0.7, [0, -1, 0]); grid([[[0, H, -e], [0, H, e]], [[B, H, -e], [B, H, e]]], to, 1.05, [0, 1, 0]);
      grid([[[D + 0.07, -1, -e], [D + 0.07, -1, e]], [[D + 0.07, 0.3, -e], [D + 0.07, 0.3, e]], [[D, 0.32, -e], [D, 0.32, e]]], to, 0.9, face);
    };
    const never = () => false, three = (i) => i > 2 && i < 6, x0 = 340.4, x1 = 373.3, z0 = 904.7, z1 = 952.6, X = (x0 + x1) / 2, Z = (z0 + z1) / 2;
    side(X, z1, PI / 2, 6, x1 - x0, never); side(X, z0, -PI / 2, 6, x1 - x0, never); side(x1, Z, 0, 9, z1 - z0, three); side(x0, Z, PI, 9, z1 - z0, three);
    // The four corners are rounded from the ground to the roof.
    for (const [x, z, d] of [[x1, z1, 0], [x0, z1, PI / 2], [x0, z0, PI], [x1, z0, -PI / 2]]) {
      const to = (o, y, a) => [x + Math.cos(d + a / D) * o, y, z + Math.sin(d + a / D) * o], A = [0, 1, 2, 3, 4, 5, 6].map((i) => (i / 6) * (PI / 2) * D), out = [Math.cos(d + PI / 4), 0, Math.sin(d + PI / 4)], arc = (o, y) => A.map((a) => [o, y, a]);
      grid([-1, 3, 7, 10, TOP].map((y) => arc(D, y)), to, 1, out); grid([arc(D + 0.1, TOP), arc(D + 0.1, H)], to, 1.02, out); grid([arc(0, TOP), arc(D + 0.1, TOP)], to, 0.7, [0, -1, 0]); grid([arc(0, H), arc(D + 0.1, H)], to, 1.05, [0, 1, 0]);
    }
    const g = new G.BufferGeometry(), f = (a, n) => new G.Float32BufferAttribute(a, n); g.setAttribute('position', f(P, 3)); g.setAttribute('uv', f(U, 2)); g.setAttribute('color', f(C, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new G.Mesh(g, SC.wallLight(new G.MeshLambertMaterial({ map: SC.facadeTexture('icon2_trav'), vertexColors: true, side: G.DoubleSide }), false)); m.position.y = base; m.castShadow = m.receiveShadow = true; scene.add(m);
  }

  function kiewit(k) {
    const { at, box, rod } = k, h = k.land.height, b = SC.baseOf(k)(k.map.buildings.find((q) => q.n === KIEWIT)), up = (x, y) => b - h(x, y);
    // The name in plain white capitals on the dark stone, with the college under it.
    k.panel((c, w, q) => { c.fillStyle = '#48494c'; c.fillRect(0, 0, w, q); c.fillStyle = '#f1f3f3'; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.font = '700 118px Montserrat, "Helvetica Neue", Arial, sans-serif'; c.fillText('KIEWIT HALL', 14, 118, w - 28); c.font = '600 52px Montserrat, "Helvetica Neue", Arial, sans-serif'; c.fillText('COLLEGE OF ENGINEERING', 16, 184, w - 30); }, 800, 210, 3.5, 0.92, 1027.4, 544.6, up(1027.4, 544.6) + 3.1, PI / 2);
    // The roof's pale edge, over a dark ceiling.
    k.add([[box(84.8, 0.5, 43.8), '#c3c8c8', at(0, 25.62, 0)], [box(84.3, 0.08, 43.3), '#54595b', at(0, 25.1, 0)]], 1030.8, 520.6, 0, up(1030.8, 520.6));
    for (const x of [1029.6, 1030.8]) k.add([[rod(0.27, 0.24, 0.95, 10), '#3a3335', at(0, 0.5, 0)], [rod(0.29, 0.29, 0.06, 10), '#232224', at(0, 0.99, 0)]], x, 545);
  }

  function rest(k) {
    const { G, at, box, rod, land, scene } = k, base = SC.baseOf(k), h = land.height;
    // Utility Plant: the tall brick stack behind the front, a little narrower at the top, with a stone ring and iron bands.
    { const b = base(k.map.buildings.find((q) => q.n === 'Utility Plant')); k.add([[rod(1.5, 1.85, 9.4, 20), '#7d5347', at(0, 18.2, 0)], [rod(1.62, 1.62, 0.35, 20), '#a99c88', at(0, 22.9, 0)], [rod(1.25, 1.25, 0.1, 16), '#1d1a18', at(0, 23.08, 0)], ...[16.5, 19, 21.3].map((y) => [rod(1.88 - (y - 13.5) * 0.037, 1.89 - (y - 13.5) * 0.037, 0.1, 20), '#5d3a30', at(0, y, 0)])], 594.6, 346, 0, b - h(594.6, 346)); }
  }

  SC.area({ map: 'city', change(map, t) { for (const x of [1029.6, 1030.8]) t.solid(x, 545, 0.3); }, looks() { looks(); cookLooks(); hamiltonLooks(); }, build(k) { sheldon(k); kiewit(k); rest(k); plant(k); cook(k); hamilton(k); } });
})((globalThis.SC = globalThis.SC || {}));
