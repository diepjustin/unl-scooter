// The brick halls along Vine Street: Henzlik Hall with its deep porch, the entry garden of Teachers College Hall, and the ground in front of them.
(function (SC) {
  'use strict';
  const HENZ = '#7b4a3e', COPING = '#c3c5c1', SLAB = '#bcbeb8', CEMENT = '#b3a897';
  // The porch: west and east ends, the back wall, the front of the slab, and three round columns.
  const PORCH = { x0: 744.9, x1: 763.4, back: 537.6, front: 542.6 }, COLUMNS = [752.9, 757, 761], HOOPS = [543.4, 545, 546.6, 548.2, 549.8];

  // Low cream seat walls round the planting in front of Teachers College Hall.
  const SEATS = [[[658.9, 529.7], [659.2, 531.2], [659.9, 533.4]], [[660.8, 533.2], [662, 532.4], [663.2, 531]]];

  // A pale coping along the top of a wall, and brick carried down over the footing where the ground falls away. Heights are from the ground floor.
  SC.coping = (k, base, line, top, col, foot, tall = 0.42) => { for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; k.add([[k.box(L + 0.5, tall, 0.5), col, SC.at(0, top - tall / 2 + 0.06, 0)], ...(foot ? [[k.box(L + 0.12, 2, 0.12), foot, SC.at(0, -0.98, 0)]] : [])], x, y, Math.atan2(b[1] - a[1], b[0] - a[0]), base - k.land.height(x, y)); } };

  SC.area({
    map: 'city',
    change(map, t) {
      const rect = (k, x0, y0, x1, y1) => t.ground(k, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), b = map.buildings.find((q) => q.n === 'Henzlik Hall'), P = PORCH, door = map.dests.find((d) => d.n === b.n);
      // The back wall of the porch stands well inside the line of the building, so the porch is truly deep.
      const i = b.o.findIndex((p) => p[0] === 763.4 && p[1] === 540.2); b.o.splice(i, 6, [P.x1, 540.2], [P.x1, P.back], [P.x0, P.back], [P.x0, 540.2]);
      { const T = map.buildings.find((q) => q.n === 'Teachers College Hall'), j = T.o.findIndex((p) => p[0] === 677.2 && p[1] === 538.5); T.o.splice(j, 1); }
      door.y = 540; rect('paved', P.x0, P.back, P.x1, 542.4); t.ground('paved', [[744.9, 542], [752.6, 542], [752.6, 551], [742, 551], [744.2, 547]]);
      t.solidLine([P.x0 + 0.5, P.back], [P.x0 + 0.5, P.front - 0.4], 0.5); t.solidLine([P.x1 - 0.5, P.back], [P.x1 - 0.5, P.front - 0.4], 0.5); for (const x of COLUMNS) t.solid(x, 542, 0.3);
      // Wood chip beds each side of the walk, bare shrubs on the right, a green transformer on the left, and hoops by the side walk.
      t.noTrees(752, 543, 758, 551); t.noThings(730, 540.6, 744.4, 550.6); t.ground('mulch', [[728, 541], [744.4, 540.6], [744.4, 547], [742, 550.2], [733, 550.2]]); t.ground('mulch', [[752.6, 544.6], [757, 544.6], [757, 548.6], [755.4, 550], [752.8, 548.6]]);
      t.fillBed(752.9, 545, 756.8, 548.4, 'prairie', 0.55, 1.1, 1.5); t.solid(738, 542.6, 0.9); for (const y of HOOPS) t.solid(764.6, y, 0.3); t.row([[692, 542.4], [727, 542.4]], 'shrub', 0.85, 1.15, 2.7);
      // Teachers College Hall: a chip bed with crabapples between the walks, seat walls, a wide apron to the bus stop and two utility boxes.
      t.ground('mulch', [[668.8, 541.4], [670, 535.6], [672.8, 531.6], [674, 537], [674.8, 545.6], [671.6, 543.6]]); t.fillBed(669.8, 537.4, 672, 541, 'shrub', 0.5, 0.8, 1.5); t.ground('mulch', [[658.6, 529.4], [663.4, 530.8], [660.1, 533.8]]); t.plant(660.8, 531.6, 'shrub', 0.7, 0.8); for (const w of SEATS) for (let j = 1; j < w.length; j++) t.solidLine(w[j - 1], w[j], 0.3);
      t.ground('paved', [[678.6, 541], [681, 545.8], [692.6, 546.6], [692.6, 551.4], [668.6, 551.4], [673.6, 546]]); t.noThings(679, 539.4, 692, 546.2); t.noTrees(680, 539.6, 688.2, 551); t.solidLine([683, 543.6], [687.6, 543.6], 0.6);
      rect('paved', 763.4, 542.6, 765.8, 550.6); t.noThings(763, 541, 767, 551); t.noTrees(763, 541, 766.4, 551);
    },

    looks() {
      const F = SC.FACADES, W = SC.WALL, L = SC.LOOKS_MORE, sheet = SC.sheet, brick = W.brick(HENZ, '#a08c80'), DARK = ['#59666a', '#333c40', '#1c2225'], LIME = '#c8bca4', SASH = { frame: '#d9d8d0', bar: 0.07, glass: ['#8398a0', '#465860', '#232d32'] };
      const poly = (c, col, p, w, tall) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo']((x * 256) / w, 256 - (y * 256) / tall)); c.fill(); };
      let bay = 1, floor = 1; const inside = (b, f, fn) => (d) => { bay = b; floor = f; fn(d); };
      const butt = ({ c }, x, w, h) => poly(c, LIME, [[x, 0], [x + w, 0], [x + w * 0.72, h], [x + w * 0.28, h]], bay, floor), tall = ({ c, R, G }, x, y, w, h) => { G(x, y, w, h, 2, 5, SASH); R(LIME, x - 0.15, y - 0.22, w + 0.3, 0.22); poly(c, LIME, [[x - 0.02, y + h + 0.05], [x + w + 0.02, y + h + 0.05], [x + w + 0.3, y + h + 0.62], [x - 0.3, y + h + 0.62]], bay, floor); };
      Object.assign(F, {
        // Two long ribbons of dark sliding windows, one near the ground and one under the roof.
        henz_wing: sheet(4.9, 8.4, brick, HENZ, ({ R, G }) => { for (const y of [0.95, 4.9]) { G(0, y, 4.9, 1.2, 4, 1, { frame: '#35302b', bar: 0.09, glass: DARK }); R('#c9beaa', 1.3, y + 0.12, 0.95, 0.55); R('#a59c8b', 3.75, y + 0.12, 0.95, 0.3); R('#4f3a33', 0, y - 0.1, 4.9, 0.1); } }, false),
        // Teachers College Hall: tall windows under flared stone lintels, and buttresses of pale stone that taper up the brick.
        teach_arc: sheet(4.4, 10, brick, HENZ, inside(4.4, 10, (d) => { butt(d, 0, 0.62, 5.3); butt(d, 3.78, 0.62, 5.3); d.R(LIME, 0.62, 0.3, 3.16, 0.5); d.R('#bdb29c', 0.62, 0.8, 0.3, 3); d.R('#bdb29c', 3.48, 0.8, 0.3, 3); d.G(0.92, 0.8, 2.56, 3, 3, 4, SASH); tall(d, 1.62, 5.4, 1.15, 2.3); })),
        teach_tall: sheet(3.6, 11.2, brick, HENZ, inside(3.6, 11.2, (d) => { tall(d, 1.3, 5.5, 0.9, 2.5); })), teach_pier: sheet(3.4, 10.6, brick, HENZ, inside(3.4, 10.6, (d) => { d.R('#2a201d', 0.85, 0, 1.75, 4); d.R(LIME, 0, 0, 0.85, 3.9); butt(d, 2.5, 0.9, 5.9); tall(d, 1.4, 5.9, 0.8, 2.4); })),
        teach_door: sheet(3, 11.2, brick, HENZ, ({ R, G }) => { R(LIME, 0, 0, 3, 9.3); R('#b8ad97', 0, 9.05, 3, 0.1); R('#b8ad97', 0.45, 5.2, 2.1, 0.12); G(0.6, 5.4, 1.8, 3.2, 3, 5, SASH); R('#2b2420', 0.35, 0, 2.3, 3.6); }),
        teach_side: sheet(5, 5, brick, HENZ, inside(5, 5, (d) => tall(d, 1.9, 1.3, 1.2, 2.3)), false),
        henz_bare: sheet(8, 4, brick, HENZ, () => {}, false),
        henz_panel: sheet(7.6, 9.9, W.smooth('#3b3029', 0), '#3b3029', ({ R, G }) => { for (const x of [0.1, 1.95, 3.8]) { G(x, 4.6, 1.75, 2.9, 1, 1, { frame: '#2d2723', glass: DARK }); R('#c4bfae', x + 0.1, 7.6, 1.55, 0.7); } for (const x of [5.7, 6.65]) R('#c4bfae', x, 7.6, 0.85, 1.9); R('#c4bfae', 0, 9.6, 7.6, 0.3); }),
        henz_porch: sheet(18.5, 4.1, W.smooth('#3a322c', 0), '#3a322c', ({ R, G }) => { const g = { frame: '#2f2924', bar: 0.09, glass: ['#6d7f86', '#37444a', '#1a2023'], flush: true }; G(2.4, 0.05, 3.2, 2.9, 3, 1, g); R('#b9a26a', 3.45, 1, 0.06, 0.5); R('#b9a26a', 4.5, 1, 0.06, 0.5); for (let x = 6; x < 15; x += 2.3) { G(x, 1.15, 2.1, 1.8, 2, 1, g); R('#b7b2a2', x + 0.05, 0.1, 2, 0.95); } R('#2b2623', 15.6, 0.05, 1.5, 2.6); R('#8f8a7f', 0, 3.1, 18.5, 1); }),
      });
      const z = (at, k, h, o) => ({ at, k, h, trim: null, rf: '#d7d7d2', ...o });
      const metal = { k: 'edw_metal', col: '#b1aa9b', band: null };
      L['Teachers College Hall'] = { k: 'teach_side', h: 10, trim: null, rf: '#b9b6ad', add: [['tower', 676, 510.6, { ...metal, w: 13, d: 5, y0: 10, h: 14.6 }], ['tower', 666.6, 510.6, { ...metal, w: 6, d: 4, y0: 10, h: 13.6 }], ['lump', 663.5, 513.8, 8, 4, 10, 12, HENZ], ['lump', 704, 503, 12, 5, 10, 13, '#8d9296'], ['lump', 722, 500, 14, 6, 10, 13.4, '#8d9296']], zones: [
        z([668.9, 518, 671.2, 527], 'teach_door', 11.2), z([665.9, 516, 672.5, 529], 'teach_tall', 11.2), z([672.3, 520, 679.1, 540], 'teach_arc', 10.6, { sides: { s: ['teach_pier', 0, 1] } }), z([653, 512, 666.2, 523], 'teach_arc', 10), z([679, 520, 690.8, 533], 'henz_bare', 8.6)] };
      L['Henzlik Hall'] = { k: 'henz_wing', h: 8.4, trim: null, rf: '#d7d7d2', add: [['lump', 738.7, 529.2, 16, 9.8, 8.4, 12.1, HENZ], ['lump', 738.7, 529.2, 16.2, 10, 12.1, 12.35, COPING], ['lump', 705, 531, 11, 5, 8.4, 9.5, '#9ea4a5']], zones: [
        z([744.8, 530, 763.45, 543], 'henz_porch', 4.05, { trim: null }), z([746, 520, 753.4, 530], 'henz_panel', 9.9), z([753.4, 520, 763.4, 530], 'henz_bare', 5.9), z([763.4, 520, 792, 543], 'henz_bare', 6.8), z([742, 490, 790, 520], 'henz_bare', 8.8, { rf: '#4a5058' })] };
    },

    build(k) {
      const at = SC.at, { box, rod } = k, h = k.land.height, b = k.map.buildings.find((q) => q.n === 'Henzlik Hall'), base = SC.baseOf(k)(b), P = PORCH, edge = (line, top) => SC.coping(k, base, line, top, COPING, '#7c574a'), w = P.x1 - P.x0, deep = P.front - P.back, cx = (P.x0 + P.x1) / 2, up = (x, y) => base - h(x, y);
      edge([[685.6, 532.6], [685.6, 540], [744.9, 540.2], [744.9, 530]], 8.4); edge([[763.4, 531], [763.4, 540.2], [781.1, 540.2], [788.6, 540.8], [789.9, 523.8], [779.1, 523]], 6.8); edge([[779.1, 523], [786.1, 506.2], [758.3, 494.7], [752, 493.8], [743.7, 513.6]], 8.8); edge([[753.4, 530], [763.4, 530]], 5.9);
      { const T = SC.baseOf(k)(k.map.buildings.find((q) => q.n === 'Teachers College Hall')), line = (p, top) => SC.coping(k, T, p, top, '#cfc4ad', null, 0.3);
        line([[657.8, 515.8], [653.3, 516], [653.6, 519.1], [658.6, 519.4], [661.8, 520.3], [666.1, 522.7]], 10); line([[666.1, 522.7], [669, 524.8], [671.1, 526.9], [672.4, 528.7]], 11.2); line([[672.4, 528.7], [674.8, 532.8], [675.5, 538.5], [678.9, 538.5], [679, 532.5]], 10.6); line([[679, 532.5], [685.6, 532.6]], 8.6);
        // A stone lintel with a shallow curve underneath spans the two columns over the doors.
        { const s = new k.G.Shape(), n = 10; s.moveTo(-1.3, 4.75); s.lineTo(1.3, 4.75); for (let i = 0; i <= n; i++) { const a = 1 - (2 * i) / n; s.lineTo(a * 1.3, 3.3 + 0.42 * Math.sqrt(1 - a * a * 0.98)); } s.lineTo(-1.3, 4.75); const g = new k.G.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: false }); k.add([[g, '#c4b89f', at(0, 0, 0, 0, Math.PI / 2)], [box(0.5, 0.14, 2.9), '#d0c5ae', at(0.17, 4.8, 0)]], 669.55, 526.4, Math.PI * 0.75, T - h(669.55, 526.4)); }
        for (const [x, y] of [[668.3, 525.7], [670.5, 527.9]]) k.add([[rod(0.3, 0.32, 9, 16), '#c8bca4', at(0, 4.4, 0)], [rod(0.36, 0.36, 0.25, 16), '#b9ae98', at(0, 8.9, 0)]], x, y, 0, T - h(x, y)); }
      // The flat slab with its raised edge, walls at both ends, round columns, and a bin by the door.
      k.add([[box(w + 0.5, 0.42, deep + 0.3), SLAB, at(0, 3.45, 0)], [box(w + 0.7, 0.2, deep + 0.5), '#aeb1ac', at(0, 3.75, 0)], ...[-1, 1].map((s) => [box(1.5, 3.9, deep - 0.5), CEMENT, at(s * (w / 2 - 0.6), 1.3, -0.1)]), ...COLUMNS.map((x) => [rod(0.2, 0.2, 3.9, 14), '#b6b9b6', at(x - cx, 1.3, 542 - (P.back + P.front) / 2)])], cx, (P.back + P.front) / 2, 0, up(cx, 540));
      k.add([[rod(0.28, 0.26, 0.95, 10), '#4a3a30', at(0, 0.5, 0)], [rod(0.3, 0.3, 0.1, 10), '#2d2926', at(0, 1, 0)]], 759.4, 539.4);
      // The side door in the blank east wall, a green transformer on its pad, and black hoops.
      k.add([[box(2.6, 2.6, 0.2), '#3a3f43', at(0, 1.3, 0)], [box(2.8, 0.12, 0.3), '#4b5054', at(0, 2.7, 0.05)]], 773.4, 540.9);
      k.add([[box(2, 0.16, 1.7), '#aaa597', at(0, 0.06, 0)], [box(1.5, 1.3, 1.15), '#5f7465', at(0, 0.78, 0)], [box(1.56, 0.08, 1.25), '#6f8474', at(0, 1.45, 0)], [box(0.02, 1.1, 0.03), '#3d4a40', at(0, 0.8, 0.59)], [box(0.22, 0.16, 0.02), '#d8c14a', at(-0.4, 1.1, 0.59)]], 738, 542.6);
      for (const p of SEATS) k.wall(p, 0.55, 0.5, '#cbbfa8', { cap: '#d8cdb8' });
      k.add([[box(5.4, 0.16, 1.6), '#aaa597', at(0, 0.05, 0)], [box(2, 1.55, 0.95), '#a39a72', at(-1.4, 0.9, 0)], [box(0.03, 1.4, 0.03), '#6f6848', at(-1.4, 0.9, 0.48)], [box(2.3, 1.1, 1), '#66745f', at(1.2, 0.68, 0)], [box(2.36, 0.07, 1.06), '#77856f', at(1.2, 1.26, 0)]], 685.3, 543.6);
      for (const y of HOOPS) k.add([[box(0.06, 0.62, 0.06), '#26282a', at(-0.38, 0.3, 0)], [box(0.06, 0.62, 0.06), '#26282a', at(0.38, 0.3, 0)], [new k.G.TorusGeometry(0.38, 0.03, 5, 9, Math.PI), '#26282a', at(0, 0.6, 0)]], 764.6, y);
    },
  });
  // Nebraska Hall, Kiewit Hall, Sandoz Hall, the 14th Street garage and the dining hall by Harper: wall patterns matched to the street, and the things at their feet.
  const NEB = '#7f594d', PORCH2 = { e: [918.7, 927.4, 4.2], door: [915.8, 918.7, 5.3], w: [909.8, 915.8, 4.8], y0: 294.9 }, DOCKS = [92, 98.4, 104.8];
  // The Harper court from above: racks beside Smith Hall, and young trees in square pits along the edge of the red brick.
  const RACKS = [679.2, 682.9, 686.2], PITS = [[739.6, 81.8], [745.6, 81.8], [751.6, 81.8], [757.6, 81.8]];
  SC.area({
    map: 'city',
    change(map, t) {
      const rect = (k, x0, y0, x1, y1) => t.ground(k, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), P = PORCH2;
      t.noTrees(903, 291.4, 929, 297); t.noThings(903, 292.6, 929, 299); t.solidLine([P.w[0], P.y0], [P.e[1], P.y0], 0.3); t.solidLine([P.w[0], P.y0], [P.w[0], 299], 0.3); t.solidLine([P.e[1], P.y0], [P.e[1], 297], 0.3);
      rect('mulch', 903.2, 294, 909, 299.6); t.solid(906.2, 296.8, 1.2);
      // Kiewit Hall: long benches by the glass, and a chip bed of small shrubs between the walk and the Sandoz lot.
      for (const x of [1040, 1048.5, 1057, 1065.5]) t.solidLine([x - 1.8, 545], [x + 1.8, 545], 0.28);
      rect('mulch', 1077, 542.6, 1118, 545.2); t.noTrees(1077, 542, 1118, 545.2); t.row([[1078, 544], [1117, 544]], 'shrub', 0.3, 0.35, 1.9);
      rect('paved', 675, 125.8, 688.2, 142.8); t.noTrees(675, 125, 688.4, 143); t.noThings(675, 125, 688, 143); for (const x of RACKS) for (let y = 127.4; y < 141.6; y += 1.5) t.solid(x, y, 0.3);
      rect('paved', 675, 97, 680.4, 120); rect('paved', 718.2, 92, 721, 121); rect('paved', 727.8, 87.9, 731, 121); rect('paved', 720, 92, 730, 99); rect('paved', 720, 116.6, 730, 121); t.ground('paved', [[720.6, 99], [723, 99], [720.6, 102.6]]); t.ground('paved', [[728, 99], [725.4, 99], [728, 102.6]]);
      t.noTrees(718, 91, 731, 120); t.noThings(718.4, 87, 729, 120); rect('mulch', 723.9, 78, 729.2, 87.2); t.noThings(723, 77, 729.4, 87.2); t.noTrees(723.8, 77.6, 729.4, 88); t.tree(726.4, 81, 'crab', 1.5, 4); t.fillBed(724.6, 83.4, 728.8, 86.8, 'shrub', 0.4, 0.5, 1.5); t.solidLine([724, 87.6], [729.2, 87.6], 0.3);
      for (const [x, y] of PITS) { t.tree(x, y, 'crab', 1.25, 4.2); t.solid(x, y, 0.25); }
      t.ground('mulch', [[752.4, 126.6], [758, 128], [760.4, 134], [757, 139.6], [752.4, 139.6]]); t.fillBed(753, 128.6, 757.6, 138.6, 'yew', 0.5, 0.7, 2.6);
      // Two pines at the corner of the dining hall, a tall street lamp and a hydrant on 14th Street.
      t.noTrees(664, 76.6, 679, 85); t.tree(668.6, 80.6, 'pine', 2.8, 9.6); t.tree(675.2, 81.6, 'pine', 2.5, 7.6); t.solid(632.5, 113, 0.25); t.solid(632.7, 124.6, 0.25);
    },

    looks() {
      const F = SC.FACADES, W = SC.WALL, L = SC.LOOKS_MORE, sheet = SC.sheet, brick = W.brick(NEB, '#9a8579'), PANE = { frame: '#23262a', bar: 0.09, glass: ['#8b9ca4', '#4a5a63', '#222c32'] };
      const cut = (c, col, p, w, high) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo']((x * 256) / w, 256 - (y * 256) / high)); c.fill(); };
      Object.assign(F, {
        // Close groups of three narrow windows; the two top storeys are newer, lighter brick with shorter windows.
        neb_wall: sheet(7.2, 23, brick, NEB, ({ R, G }) => {
          R('rgba(206,150,134,0.2)', 0, 13.4, 7.2, 9.6); for (const [x, w] of [[0, 0.5], [2.35, 0.28], [4.05, 0.28], [6.1, 0.5]]) R('rgba(60,30,24,0.22)', x + w, 4.6, 0.12, 8.4);
          for (const [y, h] of [[5.4, 2.7], [9.6, 2.7], [14.1, 2.2], [18.6, 1.55]]) for (const x of [1.15, 2.85, 4.55]) { G(x, y, 1.12, h, 1, 2, PANE); R('#a58a7c', x - 0.08, y - 0.14, 1.28, 0.14); }
          G(1.6, 1, 1.7, 2.3, 2, 2, PANE); G(4.2, 1, 1.7, 2.3, 2, 2, PANE); R('#b3a898', 0, 0, 7.2, 0.35); R('#d6d4cd', 0, 22.66, 7.2, 0.34);
        }, false),
        // Frosted stripes over pale blue glass, with a slim white line at every floor.
        kiewit_skin: sheet(3.2, 4.6, W.smooth('#8fb0b6', 0), '#8fb0b6', ({ R, G }) => { G(0, 0, 3.2, 4.6, 2, 1, { frame: '#8ea9ae', bar: 0.05, glass: ['#a9d6e0', '#74adbb', '#4b8391'], flush: true }); for (let i = 0; i < 9; i++) R(i % 3 ? '#93adb2' : '#9db6ba', 0.12 + i * 0.35, 0.1, i % 4 === 2 ? 0.1 : 0.15, 3.5); R('#8fb3b8', 0, 3.6, 3.2, 0.95); for (const x of [0, 0.8, 1.6, 2.4]) R('#7b9a9f', x, 3.6, 0.03, 0.95); R('#c3cfd0', 0, 4.52, 3.2, 0.08); }, false),
        // End wall of Sandoz: three wide bays, each window tucked under a folded hood.
        sandoz_end: sheet(6.7, 3.05, W.smooth('#e3dfd3', 0), '#dedace', ({ c, R, G }) => { const q = (col, ...p) => cut(c, col, p, 6.7, 3.05); q('#cfcabc', [0, 0.35], [2.2, 0.7], [2.2, 0.98], [0, 0.72]); q('#cfcabc', [6.7, 0.35], [4.5, 0.7], [4.5, 0.98], [6.7, 0.72]); q('#f0ede3', [0, 2.7], [2.2, 2.35], [2.2, 2.62], [0, 3.02]); q('#f0ede3', [6.7, 2.7], [4.5, 2.35], [4.5, 2.62], [6.7, 3.02]); q('#a9a597', [2.05, 0.6], [4.65, 0.6], [4.65, 2.3], [4.1, 2.62], [2.6, 2.62], [2.05, 2.3]); G(2.3, 0.75, 2.1, 1.5, 3, 1, { frame: '#eceae2', bar: 0.12, glass: ['#a7c3cc', '#5c7f8c', '#2d434d'] }); R('#c5c1b3', 0, 0, 6.7, 0.05); }, false),
        // Parking decks: brick bands with pale concrete lips and columns, and deep shade between.
        deck_open: sheet(9, 3.2, brick, NEB, ({ R }) => { R('#17191b', 0, 1.25, 9, 1.75); R('#2b2d2f', 0, 1.25, 9, 0.5); R('#c9c3b6', 0, 1.2, 9, 0.13); R('#c9c3b6', 0, 2.95, 9, 0.12); R('#b9b3a6', 4.2, 1.33, 0.5, 1.62); R(NEB, 0, 0, 0.6, 3.2); }, false),
        // Dining hall towards 14th Street: a pale upper floor with tall dark windows over a brick service level.
        dine_dock: sheet(6.4, 9.4, W.smooth('#d8d1c1', 0), '#d8d1c1', ({ R, G }) => { R(NEB, 0, 0, 6.4, 4); R('#2f2925', 0, 3.5, 6.4, 0.5); R('#e4decf', 0, 4, 6.4, 0.55); R('#c1b9a7', 0, 4.55, 6.4, 0.07); G(2.5, 5.3, 1.3, 2.9, 1, 2, { frame: '#3d4042', glass: ['#4c5c64', '#28343a', '#151c20'] }); R('#c4bcaa', 0, 4.6, 0.06, 4.8); R('#c4bcaa', 5.2, 4.6, 0.06, 4.8); R('#e6e2d6', 0.1, 0, 0.16, 4); R('#e6e2d6', 3.3, 0, 0.16, 4); }, false),
      });
      const neb = L['Nebraska Hall']; Object.assign(neb, { k: 'neb_wall', g: undefined, trim: null, add: neb.add.map((a) => (a[0] === 'plate' ? [...a.slice(0, 7), NEB] : a)) });
      const q = L['Kiewit Hall']; q.k = 'kiewit_skin'; q.add.push(['plate', 's', 0.2, 0.42, 0, 4.4, 0.12, '#4a4c4f'], ['patch', 's', 'stairglass', 0.23, 0.35, 0.9, 3, 0.16]); for (const z of q.zones) if (/kiewit/.test(z.k)) { z.k = 'kiewit_skin'; z.g = 'porchglass'; }
      L['Sandoz Residence Hall'].sides = { s: ['sandoz_end', 0, 1] }; L['14th & Avery Garage'].k = 'deck_open'; L['Harper Dining Center'].sides = { w: ['dine_dock', 0, 1] }; for (const n of ['Sandoz Residence Hall', 'Harper Dining Center']) if (L[n].zones) for (const z of L[n].zones) z.sides = z.sides || {};
    },

    build(k) {
      const at = SC.at, { box, rod } = k, h = k.land.height, floor = (n) => SC.baseOf(k)(k.map.buildings.find((b) => b.n === n)), P = PORCH2;
      // Nebraska Hall's entry: a stone doorway between two glass rooms, and a ribbed green transformer in the chip bed.
      { const b = floor('Nebraska Hall'), up = (x, y) => b - h(x, y), room = ([a, c, H], back) => { const w = c - a, d = back - P.y0, n = Math.round(w / 1.4), p = [[box(w, 0.6, d), '#c9c6bd', at(0, 0.1, 0)], [box(w - 0.1, H - 0.8, d - 0.1), '#33434b', at(0, H / 2, 0)], [box(w + 0.2, 0.4, d + 0.2), '#1d2022', at(0, H - 0.2, 0)]]; for (let i = 0; i <= n; i++) p.push([box(0.09, H - 0.5, 0.09), '#17191b', at((i / n - 0.5) * w, H / 2 + 0.1, -d / 2)]); p.push([box(w, 0.08, 0.08), '#17191b', at(0, H * 0.62, -d / 2)]); k.add(p, (a + c) / 2, (P.y0 + back) / 2, 0, up((a + c) / 2, 297)); };
        room(P.e, 297.2); room(P.w, 299.8); const [a, c, H] = P.door, w = c - a; k.add([[box(w, H + 0.5, 3), '#cbbfa6', at(0, H / 2 - 0.25, 0)], [box(1.7, 3.3, 0.2), '#20282d', at(0, 1.65, -1.46)], [box(0.06, 3.3, 0.24), '#3b4043', at(0, 1.65, -1.48)], [box(1.7, 0.08, 0.24), '#3b4043', at(0, 2.4, -1.48)]], (a + c) / 2, 296.1, 0, up(917, 296));
        k.add([[box(2.6, 0.16, 2.2), '#a9a498', at(0, 0.05, 0)], [box(2, 1.75, 1.2), '#4f7058', at(0, 1, 0.2)], ...Array.from({ length: 8 }, (_, i) => [box(0.07, 1.4, 0.5), '#456450', at(-0.9 + i * 0.257, 0.95, -0.6)]), [box(2.1, 0.08, 1.3), '#5f8067', at(0, 1.9, 0.2)]], 906.2, 296.8); }
      // Kiewit Hall: a white soffit band over the clear ground floor, and brown benches.
      { const b = floor('Kiewit Hall'), band = (x0, y0, x1, y1) => { const x = (x0 + x1) / 2, y = (y0 + y1) / 2; k.add([[box(Math.max(1.3, x1 - x0), 0.75, Math.max(1.3, y1 - y0)), '#e2e2dc', at(0, 4.75, 0)], [box(Math.max(1.2, x1 - x0 - 0.1), 0.05, Math.max(1.2, y1 - y0 - 0.1)), '#c9c6bc', at(0, 4.36, 0)]], x, y, 0, b - h(x, y)); };
        band(1012.8, 544.6, 1073.4, 544.6); band(1072.9, 538.4, 1072.9, 545.2); band(1074.2, 501.4, 1074.2, 538.8); for (const x of [1040, 1048.5, 1057, 1065.5]) k.add([[box(3.7, 0.12, 0.5), '#7a4a38', at(0, 0.45, 0)], [box(3.4, 0.36, 0.34), '#5f3a2d', at(0, 0.22, 0)]], x, 545); }
      // The covered way under Kiewit Hall: dark glass along the walls in pale frames.
      { const b = k.map.buildings.find((q) => q.n === 'Kiewit Hall'), base = floor('Kiewit Hall'), way = SC.tunnels(k.map, b); for (const { a, c, n } of way.sides) { const L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 3) continue; const x = (a[0] + c[0]) / 2 + n[0] * 0.04, y = (a[1] + c[1]) / 2 + n[1] * 0.04, m = Math.max(2, Math.round((L - 1) / 2.2)), w = (L - 1) / m;
          k.add([[box(L - 1, 3.1, 0.06), '#343b3c', at(0, 1.75, 0)], [box(L - 0.9, 0.09, 0.12), '#b9bdbd', at(0, 3.3, 0)], [box(L - 0.9, 0.22, 0.12), '#8e9292', at(0, 0.2, 0)], [box(L - 1, 0.05, 0.1), '#b9bdbd', at(0, 2.4, 0)], ...Array.from({ length: m + 1 }, (_, i) => [box(0.07, 3.1, 0.12), '#b9bdbd', at((i - m / 2) * w, 1.75, 0)])], x, y, Math.atan2(c[1] - a[1], c[0] - a[0]), base - h(x, y)); } }
      // The dining hall's docks: grey shutters, a raised concrete lip with black bumpers, and yellow posts.
      { const b = floor('Harper Dining Center'); for (const y of DOCKS) { const x = 680.5; k.add([[box(0.14, 2.7, 2.9), '#a7a9a6', at(-0.05, 2.35, 0)], ...[1.4, 1.85, 2.3, 2.75, 3.2].map((z) => [box(0.16, 0.03, 2.9), '#83867f', at(-0.06, z, 0)]), [box(0.5, 1.5, 3.6), '#b7b1a4', at(-0.2, 0.3, 0)], ...[-1.2, 1.2].map((z) => [box(0.12, 0.5, 0.3), '#232323', at(-0.5, 0.7, z)])], x, y, 0, b - h(x, y)); } }
      // Harper court: black hoops in rows, a low wall by the dining hall door, and brick-edged pits for the trees.
      for (const x of RACKS) for (let y = 127.4; y < 141.6; y += 1.5) k.add([[box(0.06, 0.62, 0.06), '#26282a', at(-0.38, 0.3, 0)], [box(0.06, 0.62, 0.06), '#26282a', at(0.38, 0.3, 0)], [new k.G.TorusGeometry(0.38, 0.03, 5, 9, Math.PI), '#26282a', at(0, 0.6, 0)]], x, y);
      k.wall([[724, 87.6], [729.2, 87.6]], 0.55, 0.45, '#dcd7ca'); for (const [x, y] of PITS) k.add([[box(1.7, 0.05, 1.7), '#4a382c', at(0, 0.02, 0)], ...[-0.9, 0.9].flatMap((v) => [[box(1.9, 0.07, 0.12), '#a79f92', at(0, 0.03, v)], [box(0.12, 0.07, 1.9), '#a79f92', at(v, 0.03, 0)]])], x, y);
      // A tall grey street lamp and a red hydrant on 14th Street.
      k.add([[box(0.5, 0.4, 0.5), '#b5b1a6', at(0, 0.15, 0)], [rod(0.06, 0.11, 7.6, 8), '#8f9496', at(0, 4, 0)], [rod(0.045, 0.05, 1.7, 6), '#8f9496', at(-0.45, 8.5, 0, 0, 0, 0.55)], [box(0.75, 0.12, 0.26), '#5d6163', at(-1.15, 9.2, 0, 0, 0, -0.35)]], 632.5, 113);
      k.add([[rod(0.12, 0.14, 0.62, 10), '#a8372e', at(0, 0.32, 0)], [rod(0.05, 0.14, 0.14, 10), '#a8372e', at(0, 0.7, 0)], [rod(0.06, 0.06, 0.4, 8), '#93302a', at(0, 0.46, 0, Math.PI / 2, 0, 0)]], 632.7, 124.6);
    },
  });
})((globalThis.SC = globalThis.SC || {}));
