// Memorial Stadium as a building site: no south stand, no lower west seats, bare dirt, machines and a fence round it all. Its ground and gates
// are in area-stadium-ground.js, and what one meets on the way through it in area-stadium-way.js.
// Also the way people walk between the stadium and the Osborne Legacy Complex, under the edge of the north stand.
(function (SC) {
  'use strict';
  const { FY, DIRT, FIELD, ROADS, ACROSS, PASS, HEAPS, S, NX, NY, GX, GY, within } = SC.STADIUM;
  const COLS = [[304.2, 471.3], [311.2, 478.2], [318.3, 485.1], [325.3, 492]], INNER = [[303.4, 457.5], [302.8, 473], [323.2, 494], [322.1, 515.3]];

  SC.area({
    map: 'city',
    change(map, t) {
      const bowl = map.buildings.find((b) => b.n === 'Memorial Stadium'), o = bowl.o, at = (x, y) => o.findIndex((p) => p[0] === x && p[1] === y);
      // Only what still stands is solid. The wall under the north-east seats steps back, so there is a way past it.
      const west = o.slice(at(175.6, 670.8)), north = o.slice(at(183.1, 481), at(303.4, 457.5)), east = o.slice(at(322.1, 515.3), at(356.5, 667.1) + 1).filter((p) => p[0] !== 357);
      bowl.o = [...north, ...INNER.slice(0, 3), ...east, [350.5, 669.7], [325.5, 658.6], [297, 651], [296, 527], [224, 527], [206, 519], [198, 514], [184, 556], [181, 587], [184, 617], [192, 641], [201, 662], [186.1, 665.8], ...west];
      map.buildings = map.buildings.filter((b) => b.n !== 'Schorr Center');
      // The lot, the drive and the walks that are shut. The walk beside the garage and those on T Street stay open.
      map.areas = map.areas.filter((a) => !(a.k === 'parking' && a.p[0][0] === 193.9) && !(a.k === 'pitch' && a.p[0][0] === 231.6));
      const shut = (x, y) => x > 141 && x < 309 && y > 633 && y < 735.5, has = (w, x, y) => w.p.some((p) => p[0] === x && p[1] === y);
      t.noWays((w) => (w.k !== 'road' && w.p.length < 5 && w.p.some((p) => shut(...p)) && !has(w, 157.3, 736.5) && !has(w, 139.3, 635.2) && !has(w, 145.9, 731.8)) || (has(w, 303.2, 727.7) && w.p.length < 5) || has(w, 335.1, 710.3));
      for (const w of [...map.ways]) {
        if (w.n === 'Stadium Drive' && has(w, 147, 635.5)) w.p = w.p.slice(w.p.findIndex((p) => p[1] === 623.6)); // stops short of the fence
        else if (has(w, 153.3, 635.6) && has(w, 154.4, 494.7)) { const i = w.p.findIndex((p) => p[1] === 635.6), j = w.p.findIndex((p) => p[1] === 736.5); map.ways.push({ ...w, p: w.p.slice(j) }); w.p = [...w.p.slice(0, i), [153.3, 629.4]]; }
        else if (has(w, 139.3, 635.2) && w.k === 'cross') w.p = [[153.3, 629.4], [147, 629.4], [139.3, 629.4]];
        else if (has(w, 139.3, 635.2)) w.p = [[139.3, 629.4], [136.4, 632], [135.6, 635.1]];
        else if (has(w, 145.9, 731.8) && w.k === 'path') w.p = [...w.p.slice(0, w.p.findIndex((p) => p[0] === 138.2) + 1), [138.8, 738], [145.8, 738.6], [157.3, 736.5]];
        else if (has(w, 306.6, 715.8) && has(w, 303.2, 727.7)) w.p = w.p.slice(0, w.p.findIndex((p) => p[0] === 344.8)); // the yard behind Avery Hall now ends at the fence
        else if (has(w, 196.6, 716.7)) w.p = w.p.slice(2); // only the T Street sidewalk is left of this loop
        else if (has(w, 304.8, 468.4)) { // The walk from the north side past the stadium to the plaza.
          const i = w.p.findIndex((p) => p[0] === 304.8), j = w.p.findIndex((p) => p[0] === 376.4), late = w.p.slice(j); w.p = w.p.slice(0, i);
          map.ways.push({ k: 'path', w: 4, p: [w.p[i - 1], [306.4, 459], [312, 470.4], [327.2, 483.8], [345.8, 499.6], [357.2, 505.9], [363.5, 510.6], [368.6, 519], [372, 529], late[0]] }); if (late.length > 1) map.ways.push({ ...w, p: late });
        }
      }
      t.ground('paved', [[303, 445], [309.4, 445], [312, 455], [309, 462], [357.8, 503.4], [378, 506.8], [379, 540], [370, 540], [366, 530], [358.6, 512.9], [350, 506], [324, 519], [321.8, 515.3], [323, 494], [302.6, 473]]);
      map.areas.unshift({ k: 'paved', p: [[134, 733], [161, 735], [309, 735], [309, 746], [134, 746]] }); t.ground('mulch', DIRT);
      // The way through: two gates, the roads across the dirt, the covered field, and out under the north-east corner.
      SC.stadiumDig(map); t.ground('paved', FIELD); for (const p of [[[178, 733.2], ...ROADS[0].slice(1)], ROADS[1], ACROSS]) map.ways.push({ k: 'service', w: 5, dirt: true, p }); (map.passes = map.passes || []).push(PASS); delete map.boxes;
      for (const b of [[140.9, 632, 172, 736.4], [160, 655, 309.6, 736.2], [186, 636, 346, 676], [300, 660, 338.4, 720.4], [336, 662, 350, 684], [300, 444, 372, 520]]) { t.noTrees(...b); t.noThings(...b); }
      map.plants = map.plants.filter(([x, y]) => !within(DIRT, x, y)); map.moreTrees = map.moreTrees.filter(([x, y]) => !within(DIRT, x, y));
      SC.STADIUM.fence((a, c) => t.solidLine(a, c, 0.45));
      for (const [x, y] of COLS) t.solid(x, y, 0.75); for (const [a, b] of [[[330.6, 510.6], [343.2, 504.6]], [[329, 507.6], [341.8, 501.6]]]) t.solidLine(a, b, 0.8);
      t.solidLine([148.6, 735.4], [142.6, 735.4], 0.3);
    },
  });

  // Called from the stadium's own drawing with its tools and wall pictures.
  SC.stadiumSite = function (K) {
    const { k, G, land, skin, soup, R, pane, concrete, hex, U4, ONE, face, slab, beam, put, post, split, off, each, frame, mix, lerp, GE, GN, PALE, mats } = K;
    const at = SC.at, rnd = SC.rng(2028), P = () => soup('plain'), YEL = '#e0a51c', DK = '#2b2d2f', GREY = '#a39c8d';
    const strip = (name, p, y0, y1, side, col = ONE, uv = [0, 1]) => { const d = [0]; each(p, (a, c, i) => d.push(d[i] + frame(a, c).L)); const L = d[d.length - 1], u = (i) => lerp(uv[0], uv[1], d[i] / L); each(p, (a, c, i) => { const { n } = frame(a, c); soup(name).quad([a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]], [n[0] * side, 0, n[1] * side], [[u(i), 0], [u(i + 1), 0], [u(i + 1), 1], [u(i), 1]], name === 'plain' ? hex(col) : ONE); }); };
    const lay = (a, b, ya, yb, col, up = 1) => each(a, (p, q, i) => P().quad([p[0], ya, p[1]], [q[0], ya, q[1]], [b[i + 1][0], yb, b[i + 1][1]], [b[i][0], yb, b[i][1]], [0, up, 0], U4, hex(col)));

    const { ground, corner, kindAt, covered, n2, inX, stand } = land.site;
    const lift = (x, y) => (stand(x, y) ?? land.height(x, y)) - land.height(x, y);
    skin('dirt', 8, 8, 64, function* (c, W, H) { // clods, stones, and the ladder marks of tracks
      R(c, '#ddd8d0', 0, 0, W, H); const r = SC.rng(5); for (let i = 0; i < 9000; i++) { if (i % 1000 === 999) yield; const e = 0.015 + r() ** 5 * 0.2, x = r() * W, y = r() * H, a = (0.08 + r() * 0.2) * (e > 0.08 ? 0.5 : 1); c.fillStyle = `rgba(66,54,42,${a})`; c.beginPath(); c.ellipse(x + e * 0.3, y + e * 0.3, e, e * 0.7, i, 0, 6.3); c.fill(); if (i % 2) { c.fillStyle = `rgba(255,250,240,${a})`; c.beginPath(); c.ellipse(x, y, e * 0.8, e * 0.55, i, 0, 6.3); c.fill(); } }
      for (const [x, y, a] of [[1, 0.5, 0.2], [4.4, 1, -0.5], [2.4, 4.6, 1.1]]) { c.save(); c.translate(x, y); c.rotate(a); for (const o of [0, 1.9]) for (let v = 0; v < 6; v += 0.2) { R(c, 'rgba(50,36,22,.26)', o, v, 0.5, 0.09); R(c, 'rgba(255,248,235,.2)', o, v + 0.09, 0.5, 0.05); } c.restore(); } }, { dull: true, tile: true });
    // Dug earth, the ochre clay of the banks, broken concrete, the haul roads, and ground packed hard by the machines.
    const TONE = { d: ['#54442f', '#8a704c'], y: ['#6f573a', '#a08358'], g: ['#a59e92', '#cbc5ba'], r: ['#ab9e87', '#c5b9a2'], c: ['#8f8068', '#b8a98e'] }, gx = (i) => GX + i * S, gy = (j) => GY + j * S, spot = new Map();
    // Heights on a close grid, with the slope at each corner taken from its neighbours so that heaps are round, not faceted.
    const raw = (i, j) => { const q = i * 400 + j; let v = spot.get(q); if (!v) spot.set(q, v = [gx(i), corner(i, j), gy(j), kindAt(i, j)]); return v; };
    const V = (i, j) => { const v = raw(i, j); if (!v[4]) { const nx = raw(i - 1, j)[1] - raw(i + 1, j)[1], nz = raw(i, j - 1)[1] - raw(i, j + 1)[1], L = Math.hypot(nx, 2 * S, nz), [p, q] = TONE[v[3]], wet = n2(v[0] / 9 + 40, v[2] / 9), t = SC.clamp(n2(v[0] / 6 + 20, v[2] / 6) * 0.7 + n2(v[0] / 1.9, v[2] / 1.9 + 9) * 0.45 - 0.08, 0, 1), Q = hex(q); v[4] = [nx / L, (2 * S) / L, nz / L]; v[5] = hex(p).map((h, e) => lerp(h, Q[e], t) * (0.78 + 0.34 * wet)); } return v; };
    const tri = (...e) => { const s = soup('dirt'); for (const v of e) { s.p.push(v[0], v[1], v[2]); s.n.push(...v[4]); s.u.push(v[0] / 8, v[2] / 8); s.c.push(...v[5]); } };
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { if (!covered(i, j)) continue; const a = V(i, j), b = V(i + 1, j), c = V(i, j + 1), d = V(i + 1, j + 1); tri(a, c, b); tri(d, b, c); }
    { const s = new SC.Soup(); s.flat([DIRT], 0, 8, hex('#a08f74')); const m = SC.drape(s, land).mesh(SC.groundMaterial(SC.canvasTexture(64, 64, (c) => { R(c, '#e9e4dc', 0, 0, 64, 64); const r = SC.rng(9); for (let i = 0; i < 260; i++) R(c, r() < 0.5 ? 'rgba(60,40,20,.2)' : 'rgba(255,250,240,.3)', r() * 64, r() * 64, 3, 2); }), '#ffffff', true)); m.renderOrder = -20.5; m.receiveShadow = true; m.frustumCulled = false; k.scene.add(m); }

    // The field under its covers. No goal posts.
    // North is at the top. Blue-grey panels, a great floor of plywood over the south half, and bare black where a corner is torn open.
    skin('cover', 72, 113, 10, (c, W, H) => { const r = SC.rng(4); R(c, '#8d979f', 0, 0, W, H); for (let x = 0; x < W; x += 2.4) for (let y = 0; y < H; y += 2.4) R(c, `rgba(${r() < 0.5 ? '84,96,108' : '206,214,222'},${r() * 0.12})`, x, y, 2.4, 2.4); for (let x = 0; x < W; x += 2.4) R(c, 'rgba(86,96,106,.28)', x, 0, 0.1, H); for (let y = 0; y < H; y += 2.4) R(c, 'rgba(86,96,106,.28)', 0, y, W, 0.1); for (let i = 0; i < 260; i++) R(c, r() < 0.7 ? 'rgba(120,104,82,.12)' : 'rgba(240,244,248,.18)', r() * W, r() * H, 0.5 + r() * 4, 0.2 + r() * 1.5);
      for (let y = 57; y < 95; y += 1.24) for (let x = 12 - r() * 2; x < 70; x += 2.46) { const v = r(); R(c, v < 0.3 ? '#a98d5a' : v < 0.6 ? '#b89c68' : v < 0.85 ? '#9c8253' : '#c4aa7a', Math.max(12, x), y, Math.min(2.42, 70.4 - x), 1.2); if (v > 0.7) R(c, 'rgba(96,74,44,.18)', x + r(), y + 0.3, 1, 0.5); } R(c, 'rgba(70,56,36,.35)', 12, 95, 58.4, 0.3);
      c.fillStyle = '#e4e6e4'; c.beginPath(); c.moveTo(56, 13); for (let i = 0; i <= 18; i++) c.lineTo(55.6 + r() * 1.5, 13 + i * 2.1); for (let i = 0; i <= 8; i++) c.lineTo(56 + i * 2, 51.4 + r() * 1.7); c.lineTo(72, 13); c.fill(); R(c, '#2b3130', 57.6, 14, 14.4, 36.6); for (let i = 0; i < 7; i++) R(c, 'rgba(210,216,212,.16)', 57.6, 18 + i * 4.6, 14.4, 0.12);
      R(c, 'rgba(196,184,160,.75)', 0, 104, W, 9); for (let i = 0; i < 160; i++) R(c, 'rgba(150,134,106,.22)', r() * W, 98 + r() * 15, 1 + r() * 4, 0.3 + r()); const g = c.createLinearGradient(0, 0, 5, 0); g.addColorStop(0, 'rgba(214,206,190,.9)'); g.addColorStop(1, 'rgba(214,206,190,0)'); c.fillStyle = g; c.fillRect(0, 0, 5, H); }, { dull: true });
    soup('cover').quad([223, FY, 527], [295, FY, 527], [295, FY, 640.6], [223, FY, 640.6], [0, 1, 0], [[0, 1], [1, 1], [1, 0], [0, 0]], ONE); P().quad([294.9, FY - 0.03, 524], [301, FY - 0.03, 524], [301, FY - 0.03, 653], [294.9, FY - 0.03, 653], [0, 1, 0], U4, hex('#b3a78f'));
    const heap = (parts, x, z, dir = 0, y = FY) => k.add(parts, x, z, dir, y - land.height(x, z));
    for (const [x, z, n] of SC.STADIUM.MATS) heap(Array.from({ length: n }, (_, i) => [k.box(4.2, 0.34, 2.4), i % 2 ? '#c4a873' : '#d2bb8b', at(0, 0.2 + i * 0.4, 0, 0, (i % 3) * 0.04, 0)]), x, z, n * 0.08);
    // Pallets, crates and tarpaulins along the north end, small dark posts down the west side, white barriers and a toilet along the south.
    SC.STADIUM.BOXES.forEach(([x, z, d], i) => heap(i % 3 ? [[k.box(1.3, 0.14, 1.1), '#a58a5e', at(0, 0.07, 0)], [k.box(1.15, 0.3 + rnd() * 0.7, 0.95), ['#8f8468', '#5d6a5c', '#c9c5ba', '#6f5b45', '#d08a35'][i % 5], at(0, 0.5, 0)]] : [0, 1, 2].map((q) => [k.box(1.3, 0.13, 1.1), q % 2 ? '#a58a5e' : '#8f744c', at(0, 0.08 + q * 0.17, 0, 0, q * 0.1, 0)]), x, z, d));
    for (let i = 0; i < 16; i++) heap([[k.box(0.34, 0.05, 0.34), '#26282c', at(0, 0.03, 0)], [new G.CylinderGeometry(0.05, 0.1, 0.95, 6), i % 5 ? '#4b4a5a' : '#c9602c', at(0, 0.5, 0)]], 227 + Math.sin(i) * 0.8, 533 + i * 3.4);
    for (const [[x0, z0], [x1, z1]] of SC.STADIUM.WHITES) heap([[k.box(Math.hypot(x1 - x0, z1 - z0), 0.8, 0.22), '#e6e7e4', at(0, 0.5, 0)], [k.box(Math.hypot(x1 - x0, z1 - z0), 0.2, 0.6), '#d5d6d2', at(0, 0.1, 0)]], (x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(z1 - z0, x1 - x0));
    { const [x, z] = SC.STADIUM.HUT; heap([[k.box(1.2, 2.2, 1.2), '#8b97a0', at(0, 1.1, 0)], [k.box(1.3, 0.16, 1.3), '#e8eaea', at(0, 2.26, 0)], [k.box(0.04, 1.8, 0.8), '#76828b', at(-0.62, 1, 0)]], x, z); }

    const steps = (a, b, n, h0, h1, foot, deep, wins) => { for (let i = 0; i < n; i++) { const p = mix(a, b, i / n), q = mix(a, b, (i + 1) / n), top = lerp(h0, h1, i / (n - 1)); slab(p, q, -deep * (0.75 + rnd() * 0.4), 0, foot, top, i % 2 ? GREY : '#aaa394'); slab(p, q, -0.35, 0.08, top, top + 0.9, '#bab3a3'); if (wins && i % 2 && top - foot > 7) { const m = mix(p, q, 0.5), f = frame(p, q); slab([m[0] - f.u[0] * 0.5, m[1] - f.u[1] * 0.5], [m[0] + f.u[0] * 0.5, m[1] + f.u[1] * 0.5], 0, 0.06, foot + 5.4, foot + 7, '#2f3335'); } } };
    // slab puts "out" to the left of a to b seen from above, so south faces run from east to west.
    for (let i = 0; i < 26; i++) { const x = 201 + rnd() * 15, z = 645 + rnd() * 9; put([[k.box(1 + rnd() * 2.6, 0.3 + rnd() * 0.5, 0.8 + rnd() * 1.6), rnd() < 0.5 ? '#b5b0a5' : '#8f8a80', at(x, 9 + rnd() * 7 * (1 - (x - 201) / 20), z, rnd() * 3, rnd() * 3, rnd() * 3)]]); if (i % 2) beam([x, 10, z], [x + rnd() * 3 - 1, 8 + rnd() * 3, z - 2 - rnd() * 3], 0.07, 0.07, '#6b4a38'); }

    // Rubble: broken slabs all over the west slope, tangles of steel, and the grey heaps to the south.
    for (let i = 0; i < 900; i++) { const w = i < 660; let x, z; if (w) { z = 519 + rnd() * 134; x = inX(z) + 1 + rnd() ** 0.8 * (222 - inX(z)); } else { const h = HEAPS.filter((q) => q[6] === 'g')[i % 4]; x = h[0] + (rnd() - 0.5) * h[2] * 2; z = h[1] + (rnd() - 0.5) * h[3] * 2.4; } const big = rnd() ** 5 * (w ? 3.4 : 1.8); put([[k.box(0.35 + rnd() * 0.4 + big, 0.18 + rnd() * 0.35, 0.3 + rnd() * 0.3 + big * 0.7), ['#b9b4a9', '#a29d92', '#8b877e', '#c9c5bb'][i & 3], at(x, ground(x, z)[0] + 0.15 + big * 0.12, z, (rnd() - 0.5) * 1.1, rnd() * 3, (rnd() - 0.5) * 1.1)]]); }
    for (const [x, z, n] of [[214, 577, 34], [218, 590, 26], [220, 560, 26], [216, 606, 20], [212, 625, 18], [267, 662, 24]]) for (let i = 0; i < n; i++) { const h = ground(x, z)[0], a = rnd() * 6.3, r = 1.2 + rnd() * 2; beam([x - Math.cos(a) * r, h + rnd() * 1.1, z - Math.sin(a) * r], [x + Math.cos(a + 0.5) * r, h + rnd() * 1.6, z + Math.sin(a + 0.5) * r], 0.07, 0.07, i % 3 ? '#575c63' : '#7a4c37'); }
    for (const [x, z, a] of [[214, 536, 0.6], [222, 541, 2.2]]) beam([x, 9, z], [x + Math.cos(a) * 6, 8.2, z + Math.sin(a) * 6], 0.5, 0.5, '#ccc7ba');

    // Long curved pieces of the old seating lie where they fell, and a wall of broken blocks is piled by the south-east tower.
    for (let i = 0; i < 16; i++) { const z = 530 + i * 7.4 + rnd() * 3, x = inX(z) + 6 + rnd() * 20, h = ground(x, z)[0], a = rnd() * 3, t = (rnd() - 0.5) * 0.9; for (let j = 0; j < 4; j++) put([[k.box(1.5, 0.2, 1.7), j % 2 ? '#aaa498' : '#b8b2a5', at(x + Math.cos(a) * j * 1.3, h + 0.5 + Math.sin(j * 0.9) * 0.5, z - Math.sin(a) * j * 1.3, t, a, 0.5 - j * 0.35)]]); }
    for (let i = 0; i < 34; i++) { const t = (i % 17) / 16, x = lerp(312, 328, t) + rnd(), z = lerp(664, 671.5, t) + rnd(); put([[k.box(1.3 + rnd(), 0.8, 0.9), ['#a8a398', '#8f8a80', '#bbb6aa'][i % 3], at(x, ground(x, z)[0] + (i < 17 ? 0.4 : 1.15), z, rnd() * 0.3, -0.5 + rnd() * 0.5, rnd() * 0.3)]]); }

    // Small screens on the corners, dark while the site is shut.
    const screen = (x, z, y, w, h, dir) => { heap([[k.box(1, h + 0.8, w + 0.8), '#e2e2dc', at(0, y - FY, 0)], [k.box(0.1, h - 0.4, w - 0.4), '#23282c', at(0.52, y - FY, 0)], [k.box(1.4, 9, 2.6), GREY, at(-0.8, y - FY - h / 2 - 3, 0)], ...[1.7, 1.1, 0.5].map((o, i) => [k.box(1.6 + o, 0.5, w + o), PALE, at(-0.3, y - FY + h / 2 + 0.6 + i * 0.5, 0)])], x, z, dir); };

    // Machines, drawn in the next file.
    const { digger, loader, dozer } = SC.siteMachines({ k, G, lift });
    // Four in a row on the shelf along the south side, three by the south-west tower, two tall ones pulling the west stand down.
    for (const [x, z, d, o] of SC.STADIUM.DIGGERS) digger(x, z, d, o);
    digger(209, 541, -2.9, { s: 1.35, reach: 1.35, fold: 0.95 }); digger(217, 551, -2.6, { s: 1.3, reach: 2.1, fold: 0.86 });
    const wheel = (x, z, r = 0.52) => [k.rod(r, r, 0.42, 10), DK, at(x, r, z, Math.PI / 2, 0, 0)], thing = (parts, x, z, dir) => k.add(parts, x, z, dir, lift(x, z));
    // Plain white semi trailer, a red dump trailer full of steel, a loader, containers, a dozer and a fork truck.
    thing([[k.box(14.6, 2.9, 2.6), '#eef0ef', at(0, 2.65, 0)], [k.box(14.7, 0.16, 2.66), '#9da3a5', at(0, 1.25, 0)], [k.box(0.08, 2.6, 2.4), '#d5d9d9', at(7.32, 2.65, 0)], [k.box(3.4, 0.5, 1.4), '#3c3f41', at(4.6, 0.85, 0)], ...[3.6, 4.8, 6].flatMap((x) => [wheel(x, -1), wheel(x, 1)]), ...[-0.8, 0.8].map((z) => [k.box(0.16, 1.2, 0.16), '#5b5f61', at(-4.6, 0.6, z)]), ...[0, 1, 2, 3].map((i) => [k.box(0.9, 0.12, 2.2), YEL, at(7.9 + i * 0.7, 1.2 - i * 0.32, 0)])], 213, 723.4, 0.32);
    thing([[k.box(8.4, 0.3, 2.4), '#4e2522', at(0, 0.95, 0)], ...[-1.15, 1.15].map((z) => [k.box(8.4, 1.5, 0.14), '#6b3b36', at(0, 1.8, z)]), ...[-4.15, 4.15].map((x) => [k.box(0.14, 1.5, 2.4), '#6b3b36', at(x, 1.8, 0)]), ...Array.from({ length: 16 }, () => [k.box(1.6, 0.12, 0.3), '#5d5a56', at(rnd() * 6 - 3, 2.3 + rnd() * 0.7, rnd() * 1.8 - 0.9, rnd() * 2, rnd() * 3, rnd())]), ...[2, 3.2].flatMap((x) => [wheel(x, -1), wheel(x, 1)])], 201.6, 727.6, 0.36);
    for (const q of SC.STADIUM.LOADERS) loader(...q); dozer(...SC.STADIUM.DOZER);
    for (const [x, z, d, c, L] of SC.STADIUM.CONTAINERS) thing([[k.box(L, 2.5, 2.4), c, at(0, 1.3, 0)], ...Array.from({ length: 12 }, (_, i) => [k.box(0.09, 2.3, 2.5), '#8b8f8f', at(-L / 2 + 0.3 + i * 0.49, 1.3, 0)]), [k.box(L + 0.08, 0.12, 2.46), '#7e8383', at(0, 2.52, 0)]], x, z, d);
    heap([...[-1.5, 1.5].flatMap((x) => [wheel(x, -0.95, 0.6), wheel(x, 0.95, 0.6)]), [k.box(4.2, 0.8, 1.6), '#c9552a', at(0, 1.1, 0)], [k.box(1.4, 1.2, 0.8), '#2a3a43', at(-0.3, 1.9, 0.4)], [k.box(6.4, 0.45, 0.45), YEL, at(1.2, 2.7, -0.4, 0, 0, 0.42)]], ...SC.STADIUM.FORK);
    SC.STADIUM.PILES.forEach(([x, z, d], i) => thing([i % 3 ? [k.box(2.4 + rnd() * 2, 0.4, 0.9), ['#c4a873', '#6e6a61', '#7d8487'][i % 3], at(0, 0.3, 0)] : [k.rod(1, 1, 0.8, 12), '#9fb1b3', at(0, 0.45, 0)]], x, z, d));
    // Lamp masts on small trailers.
    for (const [x, z, d] of SC.STADIUM.MASTS) thing([[k.box(2, 0.9, 1.2), '#e4e2da', at(0, 0.9, 0)], wheel(-0.2, -0.8, 0.32), wheel(-0.2, 0.8, 0.32), [k.rod(0.06, 0.09, 6.6, 6), '#8d9294', at(0.5, 4.4, 0)], [k.box(0.12, 0.12, 2.2), '#8d9294', at(0.5, 7.6, 0)], ...[-0.8, 0.8].flatMap((q) => [7.4, 7.9].map((y) => [k.box(0.24, 0.4, 0.55), '#f4f2e6', at(0.66, y, q)]))], x, z, d);

    // The fence: white barriers, dark posts, red screen on the lower part and open mesh above, so one can look over and through.
    // Fine wire, drawn see-through: up close each diamond shows, far off it thins to a grey veil.
    mats.mesh = SC.wallLight(new G.MeshLambertMaterial({ map: SC.canvasTexture(128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.strokeStyle = '#a4aaab'; c.lineWidth = 1.3; for (let i = -10; i <= 20; i++) { const x = i * 12.8; c.beginPath(); c.moveTo(x, -1); c.lineTo(x + 130, 129); c.moveTo(x + 130, -1); c.lineTo(x, 129); c.stroke(); } }), vertexColors: true, transparent: true, depthWrite: false, side: G.DoubleSide }), false);
    skin('screen', 6, 0.9, 40, (c, w, H) => { R(c, '#93303a', 0, 0, w, H); const r = SC.rng(12); for (let i = 0; i < 30; i++) R(c, r() < 0.5 ? 'rgba(40,0,5,.06)' : 'rgba(255,200,200,.05)', r() * w, 0, 0.1 + r() * 0.5, H); for (let i = 0; i < 700; i++) R(c, r() < 0.5 ? 'rgba(40,0,5,.12)' : 'rgba(255,210,200,.1)', r() * w, r() * H, 0.06, 0.02); R(c, '#7f1c26', 0, 0, w, 0.06); }, { both: true, dull: true, tile: true });
    const panels = (a, c) => { const f = frame(a, c), n = Math.max(1, Math.round(f.L / 3)); for (let i = 0; i < n; i++) { const p = mix(a, c, i / n), q = mix(a, c, (i + 1) / n), m = mix(p, q, 0.5), g0 = land.height(...p), g1 = land.height(...q), quad = (name, y0, y1, u, v) => soup(name).quad([p[0], g0 + y0, p[1]], [q[0], g1 + y0, q[1]], [q[0], g1 + y1, q[1]], [p[0], g0 + y1, p[1]], [f.n[0], 0, f.n[1]], [[0, 0], [u, 0], [u, v], [0, v]], ONE); quad('mesh', 0.7, 2, 5, 2.17); quad('screen', 0.7, 1.5, 0.5, 1); k.add([[k.box(f.L / n - 0.12, 0.45, 0.42), i % 7 === 3 ? '#e07a2c' : '#e3e2dc', at(0, 0.55, 0)], [k.box(f.L / n - 0.12, 0.34, 0.66), '#cfcdc5', at(0, 0.14, 0)]], m[0], m[1], Math.atan2(f.u[1], f.u[0])); put([[k.rod(0.04, 0.04, 2.1, 5), '#6f7577', at(p[0], g0 + 1, p[1])]]); beam([p[0], g0 + 2, p[1]], [q[0], g1 + 2, q[1]], 0.05, 0.05, '#6f7577'); } };
    SC.STADIUM.fence(panels);
    const board = (lines, x, z, y, w, h, dir, bg = '#f4f4ef', ink = '#1a1a1a') => k.panel((c, W0, H0) => { R(c, bg, 0, 0, W0, H0); c.strokeStyle = ink; c.lineWidth = 5; c.strokeRect(8, 8, W0 - 16, H0 - 16); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${Math.round(H0 / (lines.length + 0.7) * 0.8)}px Overpass, Arial`; lines.forEach((s, i) => c.fillText(s, W0 / 2, (H0 * (i + 0.5 + 0.12)) / (lines.length + 0.24), W0 - 36)); }, 256, Math.round((256 * h) / w), w, h, x, z, y, dir);
    const saw = (x, z, dir, lines) => { k.add([...[0.55, 0.95, 1.35].flatMap((y) => Array.from({ length: 6 }, (_, i) => [k.box(0.05, 0.22, 0.42), i % 2 ? '#d9571f' : '#f4f2ea', at(0, y, -1.05 + i * 0.42)])), ...[-0.95, 0.95].map((q) => [k.box(0.7, 0.08, 0.08), '#e4e2da', at(0, 0.05, q)]), ...[-0.95, 0.95].map((q) => [k.box(0.06, 1.5, 0.06), '#e4e2da', at(-0.04, 0.75, q)])], x, z, dir); board(lines, x + Math.cos(dir) * 0.05, z + Math.sin(dir) * 0.05, 1.86, 1.5, 0.75, dir); };
    const N = -Math.PI / 2, D = Math.PI / 2; saw(147, 631.9, N, ['ROAD', 'CLOSED']); saw(154.6, 631.9, N, ['SIDEWALK', 'CLOSED']); saw(145.8, 735.4, D, ['ROAD', 'CLOSED']); board(['ROAD WORK', 'AHEAD'], 141.05, 700, 1.4, 1.3, 1, Math.PI, '#e8762a'); board(['DANGER', 'KEEP OUT'], 232, 734.9, 1.5, 1.2, 0.8, D, '#f4f4ef', '#b5121f'); board(['DANGER', 'KEEP OUT'], 284, 734.9, 1.5, 1.2, 0.8, D, '#f4f4ef', '#b5121f');

    // The way past the north-east corner: a tan wall with a band of windows over dark glass, columns with white tube braces, and the gate stairs.
    skin('under', 8, 15, 30, (c, w, H) => { concrete(c, '#b3a692', w, H, 4, 3.2); pane(c, 0.5, 5.4, 7, 3.4, 6, 3, { frame: '#dcdedb', bar: 0.1, trim: '#c6bba8' }); R(c, '#4f5557', 0.5, 4.55, 7, 0.75); for (let y = 4.6; y < 5.25; y += 0.13) R(c, '#a9aca8', 0.5, y, 7, 0.06); R(c, '#8d8371', 0, H - 4.2, w, 0.5);
      // At the ground it is open: a dark hall under the seats with a few lamps far inside.
      const g = c.createLinearGradient(0, H - 3.7, 0, H); g.addColorStop(0, '#14130f'); g.addColorStop(0.6, '#2b2821'); g.addColorStop(1, '#4a443a'); c.fillStyle = g; c.fillRect(0, H - 3.7, w, 3.7); for (const x of [1.4, 4.9, 7]) R(c, '#3f3a31', x, H - 3.4, 0.5, 3); for (const [x, y] of [[2.6, 3], [5.9, 2.8]]) { const q = c.createRadialGradient(x, H - y, 0, x, H - y, 1.1); q.addColorStop(0, 'rgba(255,214,140,.75)'); q.addColorStop(0.15, 'rgba(255,190,110,.3)'); q.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = q; c.fillRect(x - 1.1, H - y - 0.7, 2.2, 1.8); } });
    for (const [i, n] of [[1, 1], [2, 3], [3, 2]]) each(split([INNER[i - 1], INNER[i]], n), (a, c) => { const { n: v, L } = frame(a, c), y = Math.min(land.height(...a), land.height(...c)) - 0.2, far = (p) => Math.hypot(p[0] - a[0], p[1] - a[1]) / L; for (const { a: p, c: q, open } of SC.cutWall(k.map, a, c)) { const o = open ? 3.6 : 0, u0 = far(p), u1 = far(q); soup('under').quad([p[0], y + o, p[1]], [q[0], y + o, q[1]], [q[0], y + 15, q[1]], [p[0], y + 15, p[1]], [v[0], 0, v[1]], [[u0, o / 15], [u1, o / 15], [u1, 1], [u0, 1]], ONE); } });
    each(COLS, (a, c) => { const y = GN + 1, p = (q, h) => [q[0], y + h, q[1]]; for (const h of [7, 12.4]) beam(p(a, h), p(c, h), 0.32, 0.32, '#d3cdc0'); beam(p(a, 7), p(c, 12.4), 0.28, 0.28, '#d3cdc0'); beam(p(a, 12.4), p(c, 18), 0.28, 0.28, '#d3cdc0'); });
    strip('plain', [[322.1, 515.3], [324, 519.2], [334, 512.4], [343.4, 508.2], [350.7, 506]], 5, GE + 24, 1, '#a99c88');
    { const a = [343.2, 508.4], b = [331.4, 513.8], { n, u } = frame(b, a); for (let i = 0; i < 9; i++) slab(b, a, -1, 6.8 - i * 0.75, 4, GN + 3 + i * 0.36, i % 2 ? '#aaa597' : '#bcb6a8'); for (const t of [0, 0.5, 1]) { const p = mix(b, a, t), y = (o) => GN + 6 - (o - 0.8) * 0.48; beam([p[0] + n[0] * 0.8, y(0.8) + 1, p[1] + n[1] * 0.8], [p[0] + n[0] * 6.8, y(6.8) + 1, p[1] + n[1] * 6.8], 0.06, 0.06, '#a9adae'); for (const o of [0.8, 3.8, 6.8]) post(p[0] + n[0] * o, p[1] + n[1] * o, y(o) - 0.1, y(o) + 1, 0.035, '#a9adae', 5); } const d = mix(b, a, 0.5); face('plain', [d[0] - u[0] * 4.5 + n[0] * 0.3, d[1] - u[1] * 4.5 + n[1] * 0.3], [d[0] + u[0] * 4.5 + n[0] * 0.3, d[1] + u[1] * 4.5 + n[1] * 0.3], GN + 5.9, GN + 9.4, 0, U4, '#26343b'); }
    const more = { ...K, strip, lay, steps, screen, heap, rnd }; SC.stadiumStands(more); SC.stadiumWest(more);
    SC.stadiumWay({ ...K, at, thing, heap, board, lift, stand, strip });
  };
})((globalThis.SC = globalThis.SC || {}));
