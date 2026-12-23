// The west side of City Campus, by Haymarket Park: the interstate on its piers, North 10th Street climbing over the railway
// on red steel, the two roundabouts under it with their brick aprons, and the fence along the stadium lot.
(function (SC) {
  'use strict';
  // Middle lines from the map: x, y and the height of the road above sea of the game's survey, in metres.
  const WEST = [[-219, 274, 8.6], [-198, 317, 8.9], [-153, 405, 9.7], [-129, 494, 11.4], [-86, 577, 12], [-41, 668, 12.1], [-26, 700, 12.2], [-11, 735, 12.2], [0, 769, 11.6], [7, 802, 10.9], [11, 830, 10.3], [13, 857, 9.7], [13.5, 880, 9.2], [14, 905, 8.8]];
  const EAST = [[-207, 290, 8.7], [-171, 356, 9.3], [-129, 452, 10.6], [-100, 508, 11.8], [-60, 586, 12], [-20, 667, 12.1], [6, 721, 12.3], [26, 757, 12.3], [46, 797, 12], [64, 833, 11.4], [83, 871, 10.7], [93, 891, 10.3], [104, 918, 9.9]];
  const TENTH = [[20, 618, 5.25], [18.8, 596, 5.8], [19.2, 575, 6.6], [21, 557, 7.3], [24.6, 537, 7.9], [30, 518, 8.4], [38, 497, 8.9], [49, 474, 9.4], [70, 436, 10.1], [83, 412, 10.5], [97, 387, 10.8], [113, 358, 11], [125, 335, 11], [132, 320, 10.9], [137, 304, 10.7], [141, 289, 10.4], [144, 273, 9.9], [146, 257, 9.2], [147, 240, 8.3], [147.4, 224, 7.4], [147.2, 180, 4.4], [147, 141, 2.2]];
  const DECKS = [WEST, EAST];
  // Points every few metres along a line, each with its height and the direction across it.
  const run = (list, gap = 5) => {
    const out = []; for (let i = 1; i < list.length; i++) { const [a, b] = [list[i - 1], list[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap)); for (let j = i > 1 ? 1 : 0; j <= n; j++) out.push([0, 1, 2].map((d) => a[d] + ((b[d] - a[d]) * j) / n)); }
    return out.map((p, i) => { const a = out[Math.max(0, i - 2)], b = out[Math.min(out.length - 1, i + 2)], u = b[0] - a[0], v = b[1] - a[1], L = Math.hypot(u, v); return { x: p[0], y: p[1], h: p[2], nx: -v / L, ny: u / L, dir: Math.atan2(v, u) }; });
  };
  const RINGS = [{ x: 2, y: 467.3, r: 11.6, in: 8.6 }, { x: 94.4, y: 404.8, r: 15.4, in: 11.6 }];
  const FENCE = [[41, 634], [41, 604], [41, 575], [45.5, 552], [52, 531], [58, 515], [69.5, 492], [84, 465], [95, 446], [100, 440.5], [122, 440.5]];
  // Plain buildings from the map that would stand in the way of a deck.
  SC.underDeck = (x, y) => DECKS.some((l) => l.some((p, i) => { if (!i) return false; const [a, b] = l[i - 1], u = p[0] - a, v = p[1] - b, t = SC.clamp(((x - a) * u + (y - b) * v) / (u * u + v * v), 0, 1); return Math.hypot(a + u * t - x, b + v * t - y) < 17; }));

  SC.area({
    map: 'city',
    change(map, t) {
      // 10th Street is over your head from the split to the far side of the railway. People and bikes take the side road below.
      const up = (p) => p[1] <= 640 && p[1] >= 140 && p[0] < 150; t.noWays((w) => w.n === 'North 10th Street' && w.p.every(up)); t.way('service', 11, [[20, 639], [20, 617]]);
      for (const l of [WEST, EAST, TENTH]) t.way('bridge', l === TENTH ? 13 : 10, l.map((p) => [p[0], p[1]]));
      for (const p of run(TENTH, 9)) { t.noTrees(p.x - 11, p.y - 9, p.x + 11, p.y + 9); if (p.y > 425) t.noThings(p.x - 8, p.y - 6, p.x + 8, p.y + 6); }
      for (const p of run(EAST, 9)) { t.noTrees(p.x - 10, p.y - 9, p.x + 10, p.y + 9); t.noThings(p.x - 6, p.y - 5, p.x + 6, p.y + 5); }
      // The ramps are solid walls; under the spans only the piers are.
      for (const p of run(TENTH, 2.5)) if (p.y < 612 && p.y > 438) t.solid(p.x, p.y, 6.6);
      for (const p of run(EAST, 2.5)) if (p.y > 797) t.solid(p.x, p.y, 5.6);
      for (const [x, y] of [[80.5, 416.5], [87.5, 404]]) t.solid(x, y, 1.3);
      // Brick round the middle of each roundabout, then grass with a bed of low juniper.
      for (const o of RINGS) {
        for (let i = 0; i < 28; i++) { const at = (j, r) => [o.x + Math.cos((j * Math.PI) / 14) * r, o.y + Math.sin((j * Math.PI) / 14) * r]; t.ground('bricks', [at(i, o.r), at(i + 1, o.r), at(i + 1, o.in), at(i, o.in)]); }
        t.ground('mulch', Array.from({ length: 18 }, (_, i) => [o.x + Math.cos((i * Math.PI) / 9) * o.in * 0.62, o.y + Math.sin((i * Math.PI) / 9) * o.in * 0.5])); t.noTrees(o.x - 13, o.y - 13, o.x + 13, o.y + 13);
        for (let i = 0; i < 16; i++) { const a = i * 2.4, r = o.in * 0.52 * Math.sqrt((i + 0.5) / 16); t.plant(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r * 0.8, 'juniper', 0.7, 0.45); }
      }
      // The brick strip between the two halves of Salt Creek Roadway, and the one where 9th and 10th part.
      t.ground('bricks', [[27.5, 451], [36, 437], [46, 425], [53.5, 418.5], [47, 422], [37.5, 433.5], [30, 442.5], [25.5, 446.5]]);
      t.ground('bricks', [[24, 735], [32, 733], [35.5, 745], [38.5, 757], [30, 757], [27, 745]]); t.ground('mulch', [[28.5, 759], [39, 759], [48, 783], [37, 783]]);
      for (let i = 1; i < FENCE.length; i++) t.solidLine(FENCE[i - 1], FENCE[i], 0.3);
      for (const [x, y] of [[44, 545], [53.5, 521], [65, 496], [79, 470], [38.6, 590], [38.6, 620], [90, 451]]) for (let i = 0; i < 4; i++) t.plant(x + (i - 1.5) * 0.5 - 1, y - (i - 1.5) * 1.5, 'juniper', 1.1, 0.7);
      for (const [x, y] of [[38.8, 606], [38.6, 580], [49, 533], [74, 480]]) t.tree(x - 0.4, y, 'oak', 2.6, 8);
    },
    looks() {
      // The steel yard across the tracks: yellow ribbed metal, a few high windows, hardly any slope to the roof.
      const W = SC.WALL; SC.FACADES.haymarket_yard = { map: '#cdb67c', bay: 12, floor: 8.2, wall: W.ribbed('#cdb67c', 40), draw(c) { W.rect(c, '#a8925c', 0, 0, 256, 6); W.win(c, 40, 96, 34, 26, { c: 2, r: 1, frame: '#7d6f4c', glass: ['#8fa0a8', '#5a6a72', '#38444b'] }); W.win(c, 150, 96, 34, 26, { c: 2, r: 1, frame: '#7d6f4c', glass: ['#8fa0a8', '#5a6a72', '#38444b'] }); } };
      SC.LOOKS_MORE['Capital Contractors Inc'] = { k: 'haymarket_yard', h: 8.2, rf: '#c9c3b2', trim: '#b39d66' };
    },
    build(k) {
      const G = k.G, A = SC.at, h = k.land.height, { box, rod } = k, parts = [], CONC = '#c6c1b5', PALE = '#cfcabf', DARK = '#b3ada1', ROADTOP = '#8d8a84', RED = '#b8685f';
      const at = (p, off, y) => [p.x + p.nx * off, y, p.y + p.ny * off];
      // Cast concrete: its own shades, joints every 3 m, and the dark runs that rain leaves below the edge.
      const skin = new SC.Soup(), vec = (a, b) => a.map((v, i) => b[i] - v);
      // One long face between two edges that follow the road: each edge is [distance to the side, height above the road], or a height of 'ground'.
      const face = (r, e, f, col, onto = skin, long = 12, tall = 6) => { let u = 0; const c = SC.tint(col), C = [c.r, c.g, c.b]; r.slice(1).forEach((b, i) => {
        const a = r[i], L = Math.hypot(b.x - a.x, b.y - a.y), high = (p, [o, y]) => (y === 'ground' ? h(p.x + p.nx * o, p.y + p.ny * o) - 0.6 - p.h : y), z = (p, q) => at(p, q[0], p.h + high(p, q)), Q = [z(a, e), z(b, e), z(b, f), z(a, f)], [m, n] = [vec(Q[0], Q[1]), vec(Q[0], Q[2])], N = [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]], len = Math.hypot(...N) || 1;
        const flat = Math.abs(N[1]) / len > 0.7, out = flat ? (e[1] < 0 ? -N[1] : N[1]) : (N[0] * a.nx + N[2] * a.ny) * Math.sign(e[0] || 1), t = (out < 0 ? -1 : 1) / len, v = (p, q) => (flat ? q[0] : high(p, q) + (onto === skin ? 0 : p.h)) / tall; onto.quad(...Q, N.map((q) => q * t), [[u / long, v(a, e)], [(u + L) / long, v(b, e)], [(u + L) / long, v(b, f)], [u / long, v(a, f)]], C); u += L; }); };
      // Two more walls: interlocking cast panels, each a step up from its neighbour, and upright flutes at the ends of the spans.
      const panels = new SC.Soup(), flutes = new SC.Soup();
      const road = (list, half, spans, { steel, lamps }) => {
        const all = run(list, steel ? 6 : 13); face(all, [-half, 0], [half, 0], ROADTOP); face(all, [-0.08, 0.03], [0.08, 0.03], steel ? '#c79a35' : '#dcdad3');
        for (const s of [-1, 1]) { face(all, [s * half, -0.55], [s * half, 0.95], CONC); face(all, [s * half, 0.95], [s * (half - 0.35), 0.95], PALE); face(all, [s * (half - 0.35), 0.95], [s * (half - 0.45), 0], PALE); for (const y of [0.42, 0.02]) face(all, [s * (half + 0.012), y], [s * (half + 0.012), y + 0.05], '#7d776b'); }
        const open = all.filter((p) => p.y <= spans[0] && p.y >= spans[1]), deep = steel ? 1.75 : 1.5, g = half - 0.9;
        // Under the spans: a flat soffit and a row of girders. The outer one is what shows.
        face(open, [-half, -0.55], [half, -0.55], DARK); for (const o of [-g, -g / 3, g / 3, g]) { const c = steel ? RED : CONC; face(open, [o - 0.12, -0.55], [o - 0.12, -deep], c); face(open, [o + 0.12, -0.55], [o + 0.12, -deep], c); face(open, [o - 0.35, -deep], [o + 0.35, -deep], steel ? '#9c564e' : DARK); }
        // Everywhere else the road stands on earth held in by block walls, with upright ribs that catch the light.
        for (const part of [all.filter((p) => p.y >= spans[0] - 2.5), all.filter((p) => p.y <= spans[1] + 2.5)]) {
          if (part.length < 2) continue; for (const s of [-1, 1]) {
            const near = part.filter((p) => Math.min(Math.abs(p.y - spans[0]), Math.abs(p.y - spans[1])) < 24), far = part.filter((p) => !near.includes(p)), o = s * (half - 0.25); if (near.length && far.length) near[near[0] === part[0] ? 'push' : 'unshift'](near[0] === part[0] ? far[0] : far[far.length - 1]);
            if (far.length > 1) face(far, [o, -0.55], [o, 'ground'], '#c3beb2', panels, 6, 6);
            if (near.length > 1) { face(near, [o, -0.55], [o, 'ground'], '#aca79b', flutes, 3, 3); face(near, [s * (half - 0.17), -0.55], [s * (half - 0.17), -1.7], '#b9b4a8'); for (const p of [near[0], near[near.length - 1]]) { const x = p.x + p.nx * s * (half - 0.22), y = p.y + p.ny * s * (half - 0.22), b = h(x, y), t = p.h - 0.6 - b; if (t > 0.5) parts.push([box(0.9, t, 0.3), '#bdb8ac', A(x, b + t / 2, y, 0, -p.dir, 0)]); } }
          }
          const end = part[0].y > spans[0] - 6 && part[part.length - 1].y < spans[0] + 6 ? part[part.length - 1] : part[0], b = h(end.x, end.y); parts.push([box(1.4, end.h - 0.5 - b, half * 2 + 0.3), CONC, A(end.x, (end.h - 0.5 + b) / 2, end.y, 0, -end.dir, 0)]);
        }
        let gone = 0; all.forEach((p, i) => { if (i) gone += Math.hypot(p.x - all[i - 1].x, p.y - all[i - 1].y); if (gone > lamps) { gone = 0; const s = half - 0.2, x = p.x + p.nx * s, y = p.y + p.ny * s; parts.push([rod(0.07, 0.12, 9, 6), '#8f9596', A(x, p.h + 5, y)], [box(0.1, 0.1, 2.6), '#8f9596', A(x - p.nx * 1.3, p.h + 9.5, y - p.ny * 1.3, 0, -p.dir, 0)], [box(0.35, 0.14, 0.8), '#6d7273', A(x - p.nx * 2.6, p.h + 9.45, y - p.ny * 2.6, 0, -p.dir, 0)]); } });
        return { all, deep };
      };
      // A pier: a stem under a long cap that carries the girders.
      const pier = (r, y, stem, half) => { const p = r.all.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a)), b = h(p.x, p.y) - 0.5, top = p.h - r.deep; parts.push([box(1.5, top - 1.2 - b, stem), CONC, A(p.x, (top - 1.2 + b) / 2, p.y, 0, -p.dir, 0)], [box(1.7, 0.75, half * 2 - 1.2), PALE, A(p.x, top - 0.38, p.y, 0, -p.dir, 0)], [box(1.6, 0.6, half * 1.3), CONC, A(p.x, top - 1, p.y, 0, -p.dir, 0)]); };
      const west = road(WEST, 5.6, [735, 461], { lamps: 62 }), east = road(EAST, 5.6, [797, 452], { lamps: 62 }), tenth = road(TENTH, 7.2, [436, 224], { steel: true, lamps: 44 });
      for (let y = 484; y < 735; y += 27) pier(west, y, 5, 5.6); for (let y = 476; y < 790; y += 27) pier(east, y, 5, 5.6); for (const y of [408, 366, 326, 286, 250]) pier(tenth, y, 3, 7.2);

      // The raised red kerb and black arrow boards of the roundabouts.
      for (const o of RINGS) {
        const y = h(o.x, o.y); for (let i = 0; i < 36; i++) { const a = (i * Math.PI) / 18, x = o.x + Math.cos(a) * o.in, z = o.y + Math.sin(a) * o.in; parts.push([box(0.45, 0.4, o.in * 0.18), '#8f4a43', A(x, h(x, z) + 0.02, z, 0, -a, 0)]); }
        for (const a of [-2.4, -0.8, 0.8, 2.4]) { const x = o.x + Math.cos(a) * (o.in - 1.2), z = o.y + Math.sin(a) * (o.in - 1.2); k.add([[box(0.1, 1.9, 0.1), '#5e6163', A(-0.06, 0.95, -0.6)], [box(0.1, 1.9, 0.1), '#5e6163', A(-0.06, 0.95, 0.6)]], x, z, a); k.panel((c, w, q) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, w, q); c.fillStyle = '#17181a'; for (let i = 0; i < 4; i++) { const l = 14 + i * 60; c.beginPath(); c.moveTo(l, 8); c.lineTo(l + 26, 8); c.lineTo(l + 52, q / 2); c.lineTo(l + 26, q - 8); c.lineTo(l, q - 8); c.lineTo(l + 26, q / 2); c.fill(); } }, 256, 80, 2, 0.62, x, z, 1.5, a, { both: true }); }
      }
      // The lot: a low concrete wall with a black iron fence standing on it.
      k.wall(FENCE, 0.38, 0.3, '#bdb8ac');
      for (let i = 1; i < FENCE.length; i++) {
        const [a, b] = [FENCE[i - 1], FENCE[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dir = Math.atan2(b[1] - a[1], b[0] - a[0]), n = Math.max(1, Math.round(L / 2.6));
        for (let j = 0; j < n; j++) { const q = (j + 0.5) / n, w = L / n, x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q, bars = []; for (let u = 0; u < 9; u++) bars.push([box(0.035, 1.35, 0.035), '#1b1c1e', A(-w / 2 + ((u + 0.5) * w) / 9, 1.05, 0)]); k.add([...bars, [box(w, 0.05, 0.05), '#1b1c1e', A(0, 1.55, 0)], [box(w, 0.05, 0.05), '#1b1c1e', A(0, 0.6, 0)], [box(0.1, 1.6, 0.1), '#1b1c1e', A(-w / 2, 1.1, 0)], [k.ball(0.09, 6), '#1b1c1e', A(-w / 2, 1.95, 0)]], x, y, dir); }
      }
      const sign = (lines, bg, ink, w, q, x, y, z, dir) => { k.add([[box(0.09, z + q / 2, 0.09), '#7d8284', A(-0.06, (z + q / 2) / 2, -w * 0.3)], [box(0.09, z + q / 2, 0.09), '#7d8284', A(-0.06, (z + q / 2) / 2, w * 0.3)]], x, y, dir); k.panel((c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = ink; c.lineWidth = 5; c.strokeRect(7, 7, W - 14, H - 14); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${Math.round((H / lines.length) * 0.56)}px Overpass, Arial`; lines.forEach((s, i) => c.fillText(s, W / 2, (H * (i + 0.56)) / lines.length, W - 34)); }, Math.round(140 * w), Math.round(140 * q), w, q, x, y, z, dir); };
      // The ramp is for cars, and says so at its foot.
      sign(['PEDESTRIANS', 'AND BICYCLES', 'PROHIBITED'], '#f5f5f1', '#17181a', 1.5, 1.2, 27.6, 616, 2, Math.PI / 2);
      sign(['Salt Creek Rdwy'], '#1f6b45', '#ffffff', 3, 0.7, 30.5, 446.5, 1.7, Math.PI * 0.72);
      const mesh = new G.Mesh(SC.fuse(parts), new G.MeshLambertMaterial({ vertexColors: true, side: G.DoubleSide })); mesh.castShadow = mesh.receiveShadow = true; k.scene.add(mesh);
      const cast = SC.canvasTexture(512, 256, (c, w, H) => { const r = SC.rng(41), R = SC.WALL.rect; R(c, '#f2f0ea', 0, 0, w, H); for (let i = 0; i < 4; i++) R(c, `rgba(90,84,72,${r() * 0.06})`, i * 128, 0, 128, H);
        for (let i = 0; i < 240; i++) { const x = r() * w, y = r() * H, q = 8 + r() * 46, g = c.createRadialGradient(x, y, 1, x, y, q); g.addColorStop(0, `rgba(${r() < 0.6 ? '92,84,70' : '255,252,244'},${0.03 + r() * 0.06})`); g.addColorStop(1, 'rgba(120,110,96,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
        // Height 0 on the wall is the bottom edge of this picture: rain runs down from there, which is the top edge of the next one.
        for (let i = 0; i < 90; i++) { const x = r() * w, L = 20 + r() * r() * 170, a = 0.03 + r() * 0.1, q = 1.5 + r() * 9, g = c.createLinearGradient(0, 0, 0, L); g.addColorStop(0, `rgba(58,52,42,${a})`); g.addColorStop(1, 'rgba(58,52,42,0)'); c.fillStyle = g; c.fillRect(x, 0, q, L); }
        for (let i = 0; i < 4; i++) { R(c, 'rgba(70,64,54,.32)', i * 128, 0, 2, H); R(c, 'rgba(255,255,250,.4)', i * 128 + 2, 0, 1.5, H); } R(c, 'rgba(70,64,54,.22)', 0, 128, w, 1.5); });
      // Panels a metre and a half square with stepped edges: dark open joints, a lit lip, and a shade of their own.
      const cut = SC.canvasTexture(512, 512, (c, w) => { const r = SC.rng(17), q = w / 4; c.fillStyle = '#eceae3'; c.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const y = j * q - (i % 2 ? q / 2 : 0), v = r(); c.fillStyle = v > 0.5 ? `rgba(255,254,248,${(v - 0.5) * 0.5})` : `rgba(96,90,78,${(0.5 - v) * 0.34})`; c.fillRect(i * q, y, q, q); }
        for (let i = 0; i < 1400; i++) { c.fillStyle = r() < 0.6 ? 'rgba(80,74,62,.13)' : 'rgba(255,255,250,.2)'; c.fillRect(r() * w, r() * w, 1 + r() * 2, 1 + r() * 2); }
        for (const [dx, dy, col, wide] of [[2.4, 2.4, 'rgba(255,255,250,.5)', 2], [0, 0, '#3f3a31', 4.2]]) { c.strokeStyle = col; c.lineWidth = wide; c.beginPath(); for (let i = 0; i <= 4; i++) { const x = i * q, n = 13; for (let j = -1; j < 9; j++) { const y = (j * q) / 2 + q / 8, e = j % 2 ? n : 0; c[j < 0 ? 'moveTo' : 'lineTo'](x + e - n / 2 + dx, y + dy); c.lineTo(x + e - n / 2 + dx, y + q / 2 + dy); } } for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const y = j * q - (i % 2 ? q / 2 : 0); const x0 = i * q + (i % 2 ? -6.5 : 6.5) + dx; c.moveTo(x0, y + dy); c.lineTo(x0 + q, y + dy); } c.stroke(); } });
      const fluted = SC.canvasTexture(256, 256, (c, w) => { const r = SC.rng(23), q = w / 16; for (let i = 0; i < 16; i++) { const v = r() * 0.08, g = c.createLinearGradient(i * q, 0, (i + 1) * q, 0); g.addColorStop(0, '#99948a'); g.addColorStop(0.22, '#d9d5ca'); g.addColorStop(0.62, '#e9e6dc'); g.addColorStop(0.8, '#bdb8ac'); g.addColorStop(1, '#99948a'); c.fillStyle = g; c.fillRect(i * q, 0, q, w); c.fillStyle = `rgba(70,64,52,${v})`; c.fillRect(i * q, 0, q, w); } for (let i = 0; i < 900; i++) { c.fillStyle = 'rgba(70,64,52,.13)'; c.fillRect(r() * w, r() * w, 1.5, 2 + r() * 5); } });
      for (const [soup, map] of [[panels, cut], [flutes, fluted]]) { const m = soup.mesh(new G.MeshLambertMaterial({ map, vertexColors: true, side: G.DoubleSide })); m.castShadow = m.receiveShadow = true; k.scene.add(m); }
      // Grass gives up along the foot of the walls: bare earth, dead leaves and grit in ragged patches.
      const earth = SC.canvasTexture(512, 512, (c, w) => { c.clearRect(0, 0, w, w); const r = SC.rng(59), wrap = (x, y, q, f) => { for (const i of [-w, 0, w]) for (const j of [-w, 0, w]) if (x + i > -q && x + i < w + q && y + j > -q && y + j < w + q) f(x + i, y + j); };
        for (let i = 0; i < 95; i++) { const q = 22 + r() * 62, a = 0.14 + r() * 0.3, col = r() < 0.6 ? '122,99,70' : '150,132,94'; wrap(r() * w, r() * w, q, (x, y) => { const g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.55, `rgba(${col},${a * 0.7})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }); }
        for (let i = 0; i < 1700; i++) { c.fillStyle = ['rgba(92,68,42,.6)', 'rgba(176,150,104,.55)', 'rgba(70,56,40,.5)', 'rgba(196,184,160,.45)'][i % 4]; c.save(); c.translate(r() * w, r() * w); c.rotate(r() * 6.3); c.fillRect(0, 0, 2 + r() * 4, 1 + r() * 1.6); c.restore(); } });
      { const s = new SC.Soup(), foot = (list, half, from, to, wide) => { const p = run(list, 7).filter((q) => q.y >= from && q.y <= to); for (const d of [-1, 1]) if (p.length > 1) s.ribbon(p.map((q) => [q.x + q.nx * d * half, q.y + q.ny * d * half]), wide, 9, [1, 1, 1]); }; foot(EAST, 6.2, 795, 890, 1.9); foot(WEST, 6.2, 735, 880, 1.9); foot(TENTH, 7.9, 436, 606, 1.9);
        const g = SC.groundMaterial(earth, '#ffffff', true, 'decal'); for (const part of SC.drape(s, k.land).tiles()) { const m = part.mesh(g); m.renderOrder = -18.6; m.receiveShadow = true; k.scene.add(m); } }
      const deck = skin.mesh(new G.MeshLambertMaterial({ map: cast, vertexColors: true, side: G.DoubleSide })); deck.castShadow = deck.receiveShadow = true; k.scene.add(deck);
    },
  });

  // The south-west corner of campus: Q Street from 10th to 13th, and the long brick office beside Stadium Drive.
  SC.area({
    map: 'city',
    change(map, t) {
      // The hotel's forecourt on 10th Street: walks, a strip of planting and a small lot.
      t.ground('paved', [[104, 1058], [127, 1058], [127, 1117], [104, 1117]]); t.ground('mulch', [[119, 1064], [122.5, 1064], [122.5, 1110], [119, 1110]]); t.fillBed(119.4, 1066, 122.2, 1108, 'prairie', 0.55, 0.8, 1.5);
      for (const y of [1070, 1082, 1094, 1105]) t.tree(120.8, y, 'locust', 1.9, 5.4); map.areas.push({ k: 'parking', p: [[106, 1012], [126, 1012], [126, 1054], [106, 1054]] });
    },
    looks() {
      const F = SC.FACADES, W = SC.WALL, S = 256, DARK = ['#5d7480', '#2c3d47', '#151f26'], GREEN = ['#7da39c', '#3f665f', '#1f3a37'], BLUE = ['#86a9c4', '#46718f', '#22405a'], CAST = '#c3b9a7', BRICK = '#a8745a', L = SC.LOOKS_AT.city;
      const arch = (c, x, w, top, glass) => { c.beginPath(); c.moveTo(x, S); c.lineTo(x, top + w / 2); c.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, S); c.closePath(); c.save(); c.clip(); W.win(c, x, top, w, S - top, { c: 4, r: 3, frame: '#2b2c2c', edge: 0, bar: 4, glass }); c.restore(); };
      Object.assign(F, {
        // Parking decks: pale precast beams, a dark slot with a cable rail, and a post at every bay.
        hay_deck: { map: CAST, bay: 9, floor: 3.35, wall: W.smooth(CAST, 0), draw(c) { W.rect(c, '#212326', 0, 26, S, 112); W.rect(c, '#33363a', 0, 26, S, 18); for (const y of [104, 116, 128]) W.rect(c, '#5a5d5f', 0, y, S, 2); W.rect(c, '#b4aa98', 0, 26, 18, 112); W.rect(c, '#a99f8d', 0, 138, S, 4); W.rect(c, '#d3cab9', 0, 142, S, 5); W.rect(c, '#b1a794', 0, 200, S, 3); W.rect(c, '#a99f8d', 126, 142, 2, 114); } },
        hay_arches: { map: BRICK, bay: 6, floor: 5, fit: true, wall: W.brick(BRICK, '#c2a48e'), draw(c) { W.rect(c, '#cbb79c', 0, 0, S, 16); c.fillStyle = '#c9b294'; c.beginPath(); c.arc(128, 142, 98, Math.PI, 0); c.fill(); arch(c, 44, 168, 58, DARK); } },
        hay_stair: { map: BRICK, bay: 8, floor: 4.6, fit: true, wall: W.brick(BRICK, '#c2a48e'), draw(c) { W.win(c, 58, 0, 140, S, { c: 3, r: 3, frame: '#2f4a45', edge: 4, bar: 5, glass: GREEN }); W.rect(c, '#cbb79c', 50, 0, 8, S); W.rect(c, '#cbb79c', 198, 0, 8, S); } },
        // The corner at 12th and Q: sand stone and pinkish brick in tall bays, with blue glass at the very corner.
        hay_corner: { map: '#b48d74', bay: 5.2, floor: 4.1, wall: W.brick('#b48d74', '#cdb29d'), draw(c) { W.rect(c, '#d3c4a8', 0, 0, 34, S); W.rect(c, '#d3c4a8', 222, 0, 34, S); W.win(c, 58, 44, 140, 158, { c: 3, r: 2, frame: '#33383b', glass: DARK }); W.rect(c, '#d3c4a8', 52, 202, 152, 11); } },
        hay_base: { map: '#cfc0a4', bay: 5.2, floor: 5, wall: W.stone('#cfc0a4', 42), draw(c) { W.win(c, 40, 44, 176, 212, { c: 3, r: 2, frame: '#2b2f31', glass: DARK }); } },
        hay_blue: { map: '#5d7f98', bay: 3, floor: 4.1, wall: W.smooth('#5d7f98', 0), draw(c) { W.win(c, 0, 0, S, 214, { c: 2, r: 2, frame: '#c3cacd', edge: 0, bar: 7, glass: BLUE }); W.rect(c, '#4c6b80', 0, 214, S, 42); } },
        // Red-brown piers with grey-green panels between them, over tall round-headed windows.
        hay_nrc: { map: '#82503f', bay: 6, floor: 4.1, wall: W.brick('#82503f', '#a08070'), draw(c) { W.rect(c, '#9aa092', 52, 0, 204, S); W.rect(c, '#868c7f', 52, 40, 204, 4); W.win(c, 52, 58, 204, 148, { c: 3, r: 2, frame: '#e4e2d9', edge: 0, bar: 8, glass: DARK }); } },
        hay_nrcbase: { map: '#cbbda2', bay: 6, floor: 5.4, wall: W.stone('#cbbda2', 40), draw(c) { W.rect(c, '#b3a487', 0, 0, S, 12); arch(c, 40, 176, 44, DARK); } },
        // A long low office in dark red brick: windows in pairs with pale frames, and a white edge to the roof.
        hay_501: { map: '#8a4636', bay: 6.4, floor: 4, fit: true, wall: W.brick('#8a4636', '#ab8a7b'), draw(c) { W.rect(c, '#ece9e0', 38, 78, 180, 112); W.win(c, 44, 84, 168, 100, { c: 4, r: 2, frame: '#ece9e0', edge: 3, glass: DARK }); W.rect(c, '#d5cdbd', 34, 190, 188, 8); } },
        hay_suites: { map: '#cbbfa8', bay: 3.3, floor: 3.25, wall: W.smooth('#cbbfa8', 0), draw(c) { W.win(c, 76, 66, 104, 122, { c: 2, r: 2, frame: '#2b3432', glass: DARK }); W.rect(c, '#b5a78d', 70, 188, 116, 9); W.rect(c, '#b9ac94', 0, 250, S, 6); W.rect(c, 'rgba(90,78,58,.10)', 0, 0, 26, S); } },
      });
      const at = (x, y, look) => L.push([x, y, look]);
      const PALE = '#eceae4', stair = (x, y, o = {}) => ['tower', x, y, { w: 8.4, d: 8.4, y0: 0, h: 22.4, k: 'hay_stair', col: BRICK, band: '#d6c8b0', ...o }];
      // Tall flats behind the garage. The point must fall inside them and not in the garage.
      L.push([45, 1200, { k: 'balcony', g: 'greyfront', tint: 0.95, h: 44, trim: PALE, rf: PALE }]);
      SC.LOOKS_MORE['Market Place Garage'] = { k: 'hay_deck', g: 'hay_arches', h: 18.8, trim: '#cfc5b2', rf: '#a39e94', add: [stair(124.6, 1136.6), stair(124.6, 1176.4), ['plate', 'e', 0, 1, 4.9, 5.4, 0.35, '#d6c8b0'], ['plate', 'n', 0, 1, 4.9, 5.4, 0.35, '#d6c8b0']] };
      at(205, 1200, { k: 'hay_suites', g: 'hay_suites', h: 30, trim: '#2f4742', eave: 0.9, rf: '#33504a', zones: [{ at: [150, 1125, 262, 1165], k: 'embassybase', h: 6.4, trim: '#2f4742', rf: '#a39e94' }], add: [['tower', 163, 1171, { w: 11, d: 11, y0: 0, h: 34, k: 'hay_suites', col: '#cbbfa8', band: '#2f4742', cap: 'point', ch: 3.4, cc: '#33504a' }], ['tower', 249.6, 1171, { w: 9, d: 9, y0: 0, h: 32.6, k: 'hay_suites', col: '#cbbfa8', band: '#2f4742', cap: 'point', ch: 2.8, cc: '#33504a' }], ['words', 's', 'EMBASSY SUITES', { at: 0.75, y: 27, size: 1.1, col: '#33302c' }]] });
      at(360, 1172, { k: 'hay_deck', g: 'hay_base', h: 24, trim: '#cfc5b2', rf: '#a39e94', zones: [{ at: [346, 1128, 381, 1180], k: 'hay_corner', g: 'hay_base', h: 26, trim: '#d8ccb2', eave: 0.5, rf: '#b7b2a6', add: [['tower', 374, 1137.4, { w: 9.6, d: 9.6, y0: 5, h: 27.4, k: 'hay_blue', col: '#5d7f98', band: '#8f999f' }], ...[-4, -2, 0, 2, 4].flatMap((d) => [['lump', 374 + d, 1132.7, 0.25, 0.5, 27.4, 30, '#9aa4a9'], ['lump', 378.7, 1137.4 + d, 0.5, 0.25, 27.4, 30, '#9aa4a9']])] }] });
      at(476, 1156, { k: 'hay_nrc', g: 'hay_nrcbase', h: 25, trim: '#d8cdb4', eave: 0.5, rf: PALE, add: [['penthouse', 3, '#8d9296'], ['plate', 'n', 0, 1, 20.4, 20.9, 0.3, '#cbbda2'], ['plate', 'w', 0, 1, 20.4, 20.9, 0.3, '#cbbda2']] });
      SC.LOOKS_MORE['501 Building'] = { k: 'hay_501', h: 4.4, trim: PALE, eave: 0.7, rf: '#8f8b84', add: [['canopy', 's', { at: 0.5, w: 7, out: 3, y: 3.1, th: 0.5, col: PALE, posts: 2, pc: PALE }], ['plate', 'e', 0, 1, 3.6, 4.4, 0.4, PALE], ['plate', 's', 0, 1, 3.6, 4.4, 0.4, PALE]] };
    },
  });
})((globalThis.SC = globalThis.SC || {}));
