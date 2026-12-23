// Howard L. Hawks Hall at 14th and Vine: smooth stone wings, a tall glass prism, a blue glass box over a stone screen, and the paving round them.
(function (SC) {
  'use strict';
  const NAME = 'Howard L. Hawks Hall', STONE = '#cbbfa6', METAL = '#a9b2bb', STEEL = '#c3c7c8', BLACK = '#24272a';
  // The brick square on 14th Street: brick panels between pale bands, and black backless benches in two rows.
  const PLAZA = { x: [634.6, 637.8, 641, 644.2, 647.5], y: [574.8, 578.1, 581.3, 584.6, 587.8, 591.1, 594.3, 597.6, 600.9] }, SEATS = [[645.8, 581.6], [645.8, 584.6], [645.8, 587.6], [645.8, 590.6], [648.4, 580.4], [648.4, 583.4], [648.4, 586.4], [648.4, 589.4], [648.4, 592.4]];
  // The garden court cut into the lawn behind the box.
  const COURT = [668.6, 609.8, 683.6, 622.6], RAMP = [[700.4, 575], [718.6, 574.6]], STEPS = [718.6, 723, 574.4, 580.6];

  SC.area({
    map: 'city',
    change(map, t) {
      const rect = (k, x0, y0, x1, y1) => t.ground(k, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), box = ([x0, y0, x1, y1], r = 0.3) => { t.solidLine([x0, y0], [x1, y0], r); t.solidLine([x1, y0], [x1, y1], r); t.solidLine([x1, y1], [x0, y1], r); t.solidLine([x0, y1], [x0, y0], r); };
      rect('bricks', 632.6, 572, 651.4, 603.6); rect('paved', 632.6, 569.4, 684, 572); t.ground('paved', [[630.9, 566.4], [646, 566.6], [646, 572], [632.7, 572], [632.7, 604], [630.8, 604]]); rect('paved', 651, 572, 684, 577.4); t.noTrees(631, 568, 652, 605); t.noThings(631, 571, 652, 605);
      for (const [x, y] of SEATS) for (const o of [-0.7, 0, 0.7]) t.solid(x, y + o, 0.32);
      // Plain concrete round the Vine Street steps and over to the 15th Street walk.
      t.ground('paved', [[680, 570.4], [745, 571.6], [745.4, 586], [733.6, 586], [733.4, 583], [717, 584.6], [716.2, 578.6], [701.2, 579.8], [700, 577.2], [680, 577.4]]); t.noTrees(683, 568, 746, 588); t.noThings(684, 570.8, 743, 588);
      t.solidLine(...RAMP, 0.3); t.solidLine([STEPS[1], STEPS[2]], [STEPS[1], STEPS[3]], 0.35); t.solidLine([STEPS[0], STEPS[2]], [STEPS[1], STEPS[2]], 0.35); t.solidLine([STEPS[0], STEPS[3]], [STEPS[1], STEPS[3]], 0.35); t.solidLine([718, 580.6], [718, 583], 0.3);
      // West steps, and the court with a paved edge along the box and beds inside its wall.
      t.solidLine([648, 596.4], [648, 603.4], 0.35); t.solidLine([648, 596.2], [652, 596.2], 0.3); t.solidLine([648, 603.6], [652, 603.6], 0.3); t.solidLine([651.2, 576.2], [651.2, 596], 0.3);
      rect('paved', 661, 604.2, 687, 609.6); rect('paved', 661, 609.6, 668.4, 624); box(COURT); rect('mulch', ...COURT); t.noTrees(658, 604, 688, 627); t.noThings(660, 604, 688, 626);
      t.fillBed(COURT[0] + 1, COURT[1] + 1, COURT[2] - 1, COURT[3] - 1, 'shrub', 0.55, 0.8, 2.1); t.tree(673, 615.4, 'crab', 1.7, 4.4); t.tree(679.6, 617.4, 'crab', 1.5, 4);
      for (const x of [671, 675, 679]) t.solidLine([x - 0.8, 608.6], [x + 0.8, 608.6], 0.3);
      t.row([[741.5, 590], [741.5, 612]], 'yew', 0.5, 0.7, 2.2); rect('mulch', 740.4, 588.8, 742.6, 613);
    },

    looks() {
      const F = SC.FACADES, W = SC.WALL, L = SC.LOOKS_MORE, sheet = SC.sheet, CLEAR = ['#b4d6e4', '#6595aa', '#3a606f'], BLUE = ['#7fb2e0', '#3f77b4', '#234f80'], NIGHT = ['#52707c', '#2a3b45', '#141d23'];
      // Limestone cut in big smooth panels: each a shade off its neighbours, with hairline joints.
      const ashlar = (c) => { const r = SC.rng(19); W.rect(c, STONE, 0, 0, 256, 256); for (let y = 0, k = 0; y < 256; y += 32, k++) for (let x = (k % 3) * -21; x < 256; x += 64) { W.rect(c, W.shade(STONE, 0.955 + r() * 0.08), x, y, 64, 32); W.rect(c, W.shade(STONE, 0.89), x, y, 0.8, 32); W.rect(c, W.shade(STONE, 0.89), x, y + 31.2, 64, 0.8); } if (c.rel) { c.rel.fillStyle = '#008000'; c.rel.fillRect(0, 0, 256, 256); } };
      // One window in its shallow frame: a lighter lintel and sill, and a shadow down one side.
      const bay = (R, G, x, y, w, h, cols, rows, louvre) => { R('#d9cfb9', x - 0.35, y + h + 0.12, w + 1.5, 0.26); R('#d9cfb9', x - 0.35, y - 0.34, w + 1.5, 0.26); R('#b5a98f', x + w + 0.95, y - 0.1, 0.08, h + 0.2); if (louvre) { R('#33373b', x, y, w, h); for (let v = y + 0.12; v < y + h - 0.1; v += 0.24) R('#5b6166', x + 0.06, v, w - 0.12, 0.07); } else G(x, y, w, h, cols, rows, { glass: NIGHT, frame: '#c4c8c8', bar: 0.06 }); };
      Object.assign(F, {
        hawk_stone: sheet(16, 12, ashlar, STONE, () => {}, false), hawk_win: sheet(4.6, 4.7, ashlar, STONE, ({ R, G }) => bay(R, G, 0.7, 0.9, 2.6, 2.9, 3, 4), false), hawk_vent: sheet(4.6, 5.6, ashlar, STONE, ({ R, G }) => bay(R, G, 0.7, 0.4, 2.6, 4.4, 1, 1, true), false),
        hawk_box: sheet(3.4, 2.7, W.smooth('#2f5f95', 0), '#2f5f95', ({ G }) => G(0, 0, 3.4, 2.7, 1, 1, { frame: '#16283c', bar: 0.06, glass: BLUE, flush: true }), false),
        hawk_prism: sheet(4.6, 2.9, W.smooth('#55707c', 0), '#55707c', ({ R, G }) => { G(0, 0, 4.6, 2.9, 2, 2, { frame: '#3d4c54', bar: 0.07, glass: CLEAR, flush: true }); R('#c2ccd0', 0, 1.38, 4.6, 0.05); }, false),
        hawk_front: sheet(3.1, 4.3, W.smooth('#33454f', 0), '#33454f', ({ R, G }) => { G(0, 0, 3.1, 4.3, 2, 1, { frame: '#30363a', bar: 0.07, glass: ['#a9c3cc', '#5f7f8b', '#33474f'], flush: true }); R('#d3dadb', 0.07, 0.07, 1.45, 0.62); R('#d3dadb', 1.59, 0.07, 1.45, 0.62); }, false),
        hawk_low: sheet(3.1, 10.6, W.smooth('#33454f', 0), '#33454f', ({ R, G }) => { for (const [y, h] of [[0, 4.3], [4.5, 6]]) G(0, y, 3.1, h, 2, 1, { frame: '#30363a', bar: 0.07, glass: ['#a9c3cc', '#5f7f8b', '#33474f'], flush: true }); for (const x of [0.07, 1.59]) R('#cdd4d5', x, 0.07, 1.45, 0.62); R('#5a6064', 0, 4.3, 3.1, 0.2); }),
        // The stone face beside the prism, with one column of slots; and the east wing, with two columns of windows under louvres.
        hawk_slots: sheet(13.5, 25, ashlar, STONE, ({ R, G }) => { for (const y of [4.5, 9.2, 14.2, 19.1]) bay(R, G, 11.2, y, 1.4, 3.2, 1, 4); }),
        hawk_east: sheet(13.6, 26.7, ashlar, STONE, ({ R, G }) => { bay(R, G, 7.8, 1.2, 4.1, 3.3, 3, 4); for (const x of [4.1, 9.2]) { for (const y of [5.9, 10.3, 14.5]) bay(R, G, x, y, 2.6, 3, 2, 4); bay(R, G, x, 19.2, 2.6, 5.3, 1, 1, true); } }),
        hawk_west: sheet(13.6, 21.4, ashlar, STONE, ({ R, G }) => { for (const y of [1.4, 7, 12.4, 17]) bay(R, G, 1, y, 2.2, 3, 2, 4); bay(R, G, 9.6, 1.4, 2.8, 2.9, 3, 4); }),
      });
      const zone = (at, k, h, o) => ({ at, k, h, trim: null, rf: METAL, ...o }), glass = { trim: null };
      L[NAME] = { k: 'hawk_win', t: 'hawk_vent', h: 18.9, trim: null, rf: METAL, zones: [
        // The box, with the corner of its top floor left open to the sky.
        zone([650, 570, 660, 590.8], 'hawk_box', 11.4, { rf: '#b9b4a8' }), zone([650, 570, 679.1, 606], 'hawk_box', 16.4, { trim: '#2b4058', rf: '#dcdcd8', add: [['patch', 'w', 'hawk_front', 0.7, 0.98, 0, 3.6, 0.1]] }),
        zone([679.1, 570, 683.55, 606], 'hawk_box', 13.4), zone([683.5, 570, 687.7, 606], 'hawk_stone', 14.7), zone([687.7, 570, 701.25, 601], 'hawk_win', 25, { sides: { n: ['hawk_slots', 0, 1] } }),
        zone([701.25, 570, 716.75, 592], 'hawk_prism', 31.8, glass), zone([716.75, 570, 730.5, 600], 'hawk_win', 26.7, { sides: { n: ['hawk_east', 0, 1] } }), zone([721.6, 600, 730.5, 640], 'hawk_win', 26.7),
        zone([704, 592, 721.6, 655], 'hawk_prism', 31.8, glass), zone([687.6, 600, 704, 643.4], 'hawk_win', 25), zone([650, 643.4, 704, 655], 'hawk_low', 10.6, glass), zone([650, 620, 690.6, 643.4], 'hawk_win', 21.4, { sides: { w: ['hawk_west', 0, 1] } })] };
    },

    build(k) {
      const at = SC.at, { box, rod, G } = k, h = k.land.height, floor = SC.baseOf(k)(k.map.buildings.find((b) => b.n === NAME)), up = (x, y) => floor - h(x, y), pale = '#d3cbbb', blue = '#27425f';
      // Plaza bands and benches.
      { const x0 = 632.6, y0 = 571.9, x1 = 651.4, y1 = 603.7, r = SC.rng(77), lay = (order, tex, fill) => { const q = new SC.Soup(); fill(q); const m = SC.drape(q, k.land).mesh(SC.groundMaterial(tex, '#ffffff', true)); m.renderOrder = order; m.receiveShadow = true; k.scene.add(m); };
        // Muted plum and brown pavers in a running bond, 20 by 10 cm, a few dark, a few worn pale.
        lay(-24.52, SC.canvasTexture(512, 512, (c, w) => { c.fillStyle = '#94857d'; c.fillRect(0, 0, w, w); const q = SC.rng(12); for (let y = 0, i = 0; y < w; y += 21.33, i++) for (let x = i % 2 ? -21.33 : 0; x < w; x += 42.67) { const v = q(), d = q(); c.fillStyle = SC.WALL.shade(v < 0.3 ? '#97817a' : v < 0.62 ? '#a08a82' : v < 0.85 ? '#8c7b78' : '#ac998f', 0.9 + d * 0.2); c.fillRect(x + 1, y + 1, 40.8, 19.4); } }), (q) => q.flat([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], 0, 2.4));
        // Concrete bands between them, each pour a shade off the last, cut short where the steps and the screen stand.
        lay(-24.5, SC.canvasTexture(256, 256, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); const q = SC.rng(5); for (let i = 0; i < 2600; i++) { const v = 205 + q() * 50; c.fillStyle = `rgba(${v},${v - 3},${v - 8},0.5)`; c.fillRect(q() * w, q() * w, 2, 2); } c.fillStyle = 'rgba(90,84,76,0.55)'; c.fillRect(0, 0, w, 2); }), (q) => { const tone = () => { const v = 0.36 + r() * 0.1; return [v, v * 0.97, v * 0.9]; }, cut = (n, a, b) => [a, ...n.filter((v) => v > a && v < b), b];
          for (const x of PLAZA.x) cut(PLAZA.y, y0, y1).forEach((y, i, l) => { if (i) q.ribbon([[x, l[i - 1]], [x, y]], 0.6, 1.6, tone()); }); for (const y of PLAZA.y) cut(PLAZA.x, x0, x1).forEach((x, i, l) => { if (i) q.ribbon([[l[i - 1], y], [x, y]], 0.6, 1.6, tone()); }); }); }
      for (const [x, y] of SEATS) k.add([[box(0.5, 0.07, 2.1), '#2f3235', at(0, 0.45, 0)], ...[-0.8, 0.8].flatMap((z) => [[box(0.42, 0.06, 0.07), BLACK, at(0, 0.03, z)], [box(0.07, 0.42, 0.07), BLACK, at(0, 0.22, z)]])], x, y);
      // The stone screen round the corner under the box, and its name in small dark letters.
      const top = 13 - h(651.4, 586), parts = [[box(0.8, top + 1, 19.4), STONE, at(0, top / 2 - 0.5, 0)]]; for (let i = 1; i < 7; i++) parts.push([box(0.83, 0.02, 19.4), '#a99d86', at(0, i * 0.85, 0)]); for (let i = 0; i < 9; i++) parts.push([box(0.83, top, 0.02), '#b3a78f', at(0, top / 2, -8.6 + i * 2.15)]); k.add(parts, 651.4, 586.1);
      const sign = (w, z, x, y, dir) => k.panel((c, W, H) => { c.fillStyle = 'rgba(63,59,52,0.01)'; c.fillRect(0, 0, W, H); c.fillStyle = '#3f3b34'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 58px Overpass, Arial, sans-serif'; c.fillText('COLLEGE OF BUSINESS', 12, H * 0.2, W - 90); c.fillText('HOWARD L. HAWKS HALL', 12, H * 0.72, W - 24); }, 1024, 208, w, (w * 208) / 1024, x, y, z, dir, { clear: true }), soft = (m) => Object.assign(m.material, { transparent: true, alphaTest: 0, depthWrite: false });
      soft(sign(6.4, 3.72, 650.88, 581.4, Math.PI)); soft(sign(4.6, 4.2 + up(731, 582.9), 731.16, 582.9, -1.655));
      // The open corner: roof rim, corner post, parapet of glass, a pale beam across and the glass walls behind.
      const open = [[box(8.3, 1.1, 0.3), blue, at(4.1, 15.85, 0.2)], [box(0.3, 1.1, 13.5), blue, at(0.15, 15.85, 6.8)], [box(1.3, 4.6, 0.3), blue, at(0.65, 13.8, 0.2)], [box(0.3, 4.6, 1.6), blue, at(0.15, 13.8, 0.85)], [box(0.3, 4.4, 2.4), blue, at(0.15, 13.6, 12.3)], [box(1, 4.4, 0.3), blue, at(7.8, 13.6, 0.2)], [box(8.2, 0.2, 13.3), '#d9d5ca', at(4.1, 16.3, 6.8, 0, 0, 0, 0.28)], [box(0.5, 0.5, 13.2), pale, at(2.6, 15.6, 6.8)], [box(8, 0.12, 13.2), '#a29e94', at(4.1, 11.46, 6.8)]];
      k.add(open, 651.8, 577.3, 0, up(651.8, 577.3));
      // West entry: broad steps between low walls, with rails.
      { const n = 10, r = up(650, 600) / n; for (let i = 0; i < n; i++) k.add([[box(3.9 - i * 0.34, r + 0.25, 6.9), i % 2 ? '#c3bdb0' : '#b9b3a6', at(-(3.9 - i * 0.34) / 2, r * (i + 0.5) - 0.12, 0)]], 651.8, 600); for (const z of [-2.2, 0, 2.2]) k.add([[box(3.7, 0.05, 0.05), STEEL, at(-1.9, r * 5 + 0.95, z, 0, 0, Math.atan2(r, 0.34))], ...[-3.5, -1.9, -0.3].map((x) => [box(0.05, 0.95, 0.05), STEEL, at(x, r * 10 * (1 + x / 3.9) + 0.45, z)])], 651.8, 600); k.add([[box(4, r * 10 + 0.5, 0.35), STONE, at(-2, r * 5 - 0.1, 3.6)]], 651.8, 600); }
      // Vine Street: a ramp behind a rising wall, a landing, and seven steps down to the east.
      { const L = up(716, 577), n = 7; for (let i = 0; i < 6; i++) { const a = RAMP[0][0] + i * 3.04; k.wall([[a, 575 - i * 0.07], [a + 3.04, 574.93 - i * 0.07]], 0.75 + i * 0.24, 0.35, STONE); }
        k.add([[box(17, 0.3, 3.4), '#c3bdb0', at(0, L / 2, 0, 0, 0, Math.atan2(L, 17))]], 708.6, 577); k.add([[box(3.2, L + 0.3, 6), '#c3bdb0', at(0, L / 2 - 0.15, 0)]], 717.2, 577.6);
        for (let i = 0; i < n; i++) k.add([[box(4.3 - i * 0.6, L / n + 0.2, 5.6), i % 2 ? '#c3bdb0' : '#b9b3a6', at((4.3 - i * 0.6) / 2, (L / n) * (i + 0.5) - 0.1, 0)]], STEPS[0], 577.5);
        for (const z of [-2.7, 0, 2.7]) k.add([[box(4.5, 0.05, 0.05), STEEL, at(2.1, L / 2 + 0.95, z, 0, 0, -Math.atan2(L, 4.3))], ...[0, 2.1, 4.2].map((x) => [box(0.05, 0.95, 0.05), STEEL, at(x, L * (1 - x / 4.3) + 0.45, z)])], STEPS[0], 577.5); }
      // Canopies: silver blades on a frame, with brackets on the south one.
      const slats = (x0, x1, y, out, n, z) => { const w = x1 - x0, p = Array.from({ length: n }, (_, i) => [box(w, 0.05, 0.2), STEEL, at(0, 0.02, (out * (i + 0.6)) / n, 0.5, 0, 0)]); p.push([box(w, 0.2, 0.08), '#b7bcbe', at(0, 0, out)]); for (let x = -w / 2; x <= w / 2 + 0.01; x += w / Math.round(w / 3.1)) p.push([box(0.09, 0.2, Math.abs(out)), '#aeb3b5', at(x, -0.05, out / 2)]); k.add(p, (x0 + x1) / 2, y, 0, up((x0 + x1) / 2, y) + z); };
      slats(700.6, 719.6, 578.4, -4.2, 9, 4.3); slats(671.2, 725.4, 648.7, 2.5, 7, 4.25);
      { const p = []; for (let x = 671.2; x < 725.6; x += 3.19) p.push([box(0.07, 0.07, 2.6), '#aeb3b5', at(x - 698, 0.36, 1.2, 0.3, 0, 0)]); k.add(p, 698, 648.7, 0, up(698, 648.7) + 4.25); }
      // Plain grey doors at the foot of the stone.
      for (const [x, y, w] of [[699, 576.8, 2.5], [681.4, 579.7, 1.9]]) k.add([[box(w + 0.2, 2.75, 0.12), '#7b838e', at(0, 1.3, 0)], [box(w, 2.6, 0.16), '#9aa2ad', at(0, 1.3, 0)], [box(0.03, 2.6, 0.18), '#5f6670', at(0, 1.3, 0)]], x, y);
      // Court wall with its rail, and seats along it.
      const [x0, y0, x1, y1] = COURT; for (const [a, b] of [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]]) { k.wall([a, b], 0.5, 0.4, STONE); const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 1.6), d = Math.atan2(b[1] - a[1], b[0] - a[0]); k.add([...[0.75, 0.95, 1.15].map((y) => [box(L, 0.04, 0.04), '#8f9496', at(0, y, 0)]), ...Array.from({ length: n + 1 }, (_, i) => [box(0.05, 0.75, 0.05), '#8f9496', at((i / n - 0.5) * L, 0.8, 0)])], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d); }
      for (const x of [671, 675, 679]) k.add([[box(2, 0.07, 0.5), '#8a7a66', at(0, 0.45, 0)], [box(1.7, 0.4, 0.36), '#a9a498', at(0, 0.2, 0)]], x, 608.6);
      // The west wing's roof climbs to the south: a wedge of stone under a metal sheet.
      const wedge = (q, y, tops, side, roof) => { const v = [], f = (a, b, c, d) => v.push(...a, ...b, ...c, ...a, ...c, ...d), lo = q.map(([x, z]) => [x, y, z]), hi = q.map(([x, z], i) => [x, y + tops[i], z]), geo = () => { const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(v.splice(0), 3)); g.computeVertexNormals(); return g; }; f(hi[3], hi[2], hi[1], hi[0]); const lid = geo(); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f(lo[i], hi[i], hi[j], lo[j]); } return [[lid, roof], [geo(), side]]; };
      k.add(wedge([[-0.5, 0], [31.5, -6.2], [31.5, 10.6], [1.3, 13.5]], 21.4, [0.05, 0.05, 3.4, 3.4], STONE, METAL), 656.8, 632.8, 0, up(656.8, 632.8));
    },
  });
})((globalThis.SC = globalThis.SC || {}));
