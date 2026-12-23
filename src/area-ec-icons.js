// East Campus, the views everyone knows: the Union's prow, north door and clock tower, the seated bronze on Legacy Plaza, Dinsdale's deep eaves,
// the doorcases of Agricultural and Filley Halls, Massengale's glass corner, Hardin's canopy, Perin Porch, the tractor museum,
// the College of Law, the new entrance of the Barkley Center and the covered parking at Leighton District.
(function (SC) {
  'use strict';
  const PI = Math.PI, S = PI / 2, box4 = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], ring = (x, y, r, n = 18) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * PI * 2) * r, y + Math.sin((i / n) * PI * 2) * r]);
  const CLOCK = [573.4, 474.6], BRONZE = [597.4, 536.2, 0.75], PERIN = [492.5, 689.2], BOARD = [566.4, 475.4], SPRUCE = [467.4, 326.4];
  // Barkley's canopy as west, north, east and south edges, and its posts. The Law porch is an arc: centre and radius.
  const HOOD = [1167.6, 655.6, 1179.4, 662.4], HOODPOSTS = [[1170.4, 656.4], [1170.4, 661.6], [1178.6, 656.4], [1178.6, 661.6]], LAW = [1166, 385.7, 8.9], LAWPOSTS = [-0.8, -0.27, 0.27, 0.8].map((a) => [LAW[0] + Math.sin(a) * 8.4, LAW[1] - Math.cos(a) * 8.4, a]);
  // The roof over the cars, and the rows of posts under it.
  const DECK = [[1525.8, -224.4], [1576.9, -224.4], [1576.9, -191.2], [1569.1, -191.2], [1569.1, -185], [1544.7, -185]], DECKPOSTS = [];
  const edge = (y) => 1525.8 + (18.9 * (y + 224.4)) / 39.4; for (const y of [-223.6, -211.3, -200.2, -186]) for (let x = 1575.8; x > edge(y) + 0.6; x -= 8.2) if (y < -191 || x < 1569) DECKPOSTS.push([x, y]); for (const y of [-223.6, -211.3, -200.2, -186]) DECKPOSTS.push([edge(y) + 0.6, y]);
  const HARDPOSTS = [669.5, 676.5, 683.5, 690.5].map((y) => [200.6, y]);

  SC.area({ map: 'east',
    change(map, t) {
      // Union, north door: dark paving, tables under red umbrellas, the clock tower in its bed.
      t.ground('paved', [[556.4, 471.4], [580.6, 471.4], [580.6, 486.4], [556.4, 486.4]]); t.noTrees(555.4, 470.8, 583, 486.6); t.noThings(555.4, 471, 583, 486.6);
      t.ground('mulch', ring(CLOCK[0] + 1.4, CLOCK[1] + 0.6, 2.7)); for (let i = 0; i < 11; i++) { const a = i * 0.57 + 0.2; t.plant(CLOCK[0] + 1.4 + Math.cos(a) * 2.1, CLOCK[1] + 0.6 + Math.sin(a) * 2.1, i % 3 ? 'shrub' : 'flowers', 0.5, 0.6); } t.solid(...CLOCK, 1.05);
      for (const [x, y] of [[560.4, 479], [565, 479.6], [569.6, 479]]) map.marks.push({ k: 'umbrella', x, y, posts: [[0, 0, 0.6]] }); t.solidLine([BOARD[0] - 0.7, BOARD[1]], [BOARD[0] + 0.7, BOARD[1]], 0.25);
      // Legacy Plaza: the bronze in a planted bed, and rounds of purple-grey paving let into the walk.
      t.solid(BRONZE[0], BRONZE[1], 1); t.noTrees(BRONZE[0] - 3, BRONZE[1] - 3, BRONZE[0] + 3, BRONZE[1] + 3); t.ground('mulch', ring(BRONZE[0] - 0.8, BRONZE[1] - 1, 3)); for (let i = 0; i < 12; i++) { const a = i * 0.53 + 1.6; t.plant(BRONZE[0] - 0.8 + Math.cos(a) * 2.4, BRONZE[1] - 1 + Math.sin(a) * 2.4, ['prairie', 'shrub', 'juniper'][i % 3], 0.55, 0.75); }
      // Roses along the south side of Dinsdale, clear of the door.
      for (const [a, b] of [[656.5, 664], [674, 705]]) { t.ground('mulch', box4(a - 0.6, 618.8, b + 0.6, 621.6)); t.row([[a, 619.6], [b, 619.6]], 'shrub', 0.95, 1.45, 1.35); t.row([[a + 0.7, 620.8], [b - 0.7, 620.8]], 'flowers', 0.7, 0.9, 1.5); }
      // Perin Porch stands among spruces on a carpet of wood chips, its steps down to the walk.
      const p = map.marks.find((m) => m.k === 'porch'), [px, py] = PERIN; if (p) { p.x = px; p.y = py; p.posts = [[-4.2, -2.2], [-1.4, -2.2], [1.4, -2.2], [4.2, -2.2], [-4.2, 0], [4.2, 0], [-4.2, 2.2], [-1.4, 2.2], [1.4, 2.2], [4.2, 2.2], [-2.8, 2.2], [2.8, 2.2], [-2.8, -2.2], [0, -2.2], [2.8, -2.2]].map(([x, y]) => [x, y, 0.55]); }
      t.noTrees(px - 6.6, py - 4.6, px + 6.8, py + 8); t.noThings(px - 6, py - 4, px + 6, py + 6); t.ground('mulch', [[485, 685], [490, 683.6], [498, 684], [500, 687], [499.4, 691.6], [495.2, 694.6], [489, 697.4], [485.4, 694]]);
      for (const [x, y, r, h] of [[485, 683, 3.2, 15], [494.6, 681, 3.4, 17]]) t.tree(x, y, 'spruce', r, h); for (const [x, y, r] of [[486.4, 693.6, 1], [487, 695, 0.8], [497.6, 692.2, 0.7], [486.2, 688.4, 0.9], [486.4, 691.2, 0.95], [498.6, 688.6, 0.8]]) t.plant(x, y, 'shrub', r, r * 1.35);
      // The tractor museum: a spruce on a wood-chip island at the mouth of the lot.
      t.noThings(463.6, 321.6, 473, 331); t.noTrees(463, 321, 473, 331); t.ground('mulch', ring(...SPRUCE, 2.5)); t.tree(...SPRUCE, 'spruce', 3.6, 11.5);
      // College of Law: the porch, and low hedges under the library windows.
      for (const [x, y] of LAWPOSTS) t.solid(x, y, 0.5); t.noTrees(1149, 364.5, 1177, 381); t.ground('paved', [[1159, 372], [1173, 372], [1173, 382], [1159, 382]]); t.row([[1233.4, 426], [1233.8, 448]], 'shrub', 0.85, 1.1, 1.4); t.noTrees(1228, 420, 1254, 452);
      // Barkley: a pale concrete court in front of the new entrance.
      t.ground('paved', [[1168.2, 641.4], [1195, 641.2], [1197.4, 650], [1200.6, 649.3], [1212, 658.8], [1204, 676], [1190, 688], [1176, 692], [1165.8, 689.8]]); t.noTrees(1167, 644, 1190, 676); t.noThings(1167, 644, 1190, 676);
      for (const [x, y] of HOODPOSTS) t.solid(x, y, 0.3); for (const [x, y] of [[1170.4, 646], [1171, 649.4], [1170, 668.6]]) t.tree(x, y, 'cedar', 0.7, 3.2); t.row([[1169.6, 666.6], [1169, 673.6]], 'prairie', 0.5, 0.8, 1);
      // The old timber tables and hoops stood where the canopy is now.
      if (SC.eastDetails) for (const q of SC.eastDetails) if (q[1] >= 1174 && q[1] <= 1180 && q[2] >= 654 && q[2] <= 662) q[2] += 16;
      // Covered parking, open at the sides.
      for (const [x, y] of DECKPOSTS) t.solid(x, y, 0.3); t.ground('paved', DECK); for (const [x, y] of HARDPOSTS) t.solid(x, y, 0.25);
    },

    looks() {
      const W = SC.WALL, F = SC.FACADES, L = SC.LOOKS_EAST.names, sheet = SC.wallSheet, DARK = ['#4a5a62', '#233038', '#12191d'], CLEAR = ['#8fa9b2', '#4d6a76', '#263a43'], TEAL = ['#7fa39c', '#3a5f5b', '#1c3331'];
      const redo = (name, more) => { L[name] = { ...L[name], ...more(L[name] || {}) }; }, was = SC.marksToday; SC.marksToday = (o) => ({ ...was(o), porch() {} });
      // Union: pinkish tan brick. The prow has glass between brick piers below and a row of deep openings above.
      const tan = W.brick('#b0947f', '#c0ab97'), TAN = '#ad927c', loggia = (R, x, y, w, h) => { R('#3a302a', x, y, w, h); R('#7d6858', x, y, w, h * 0.42); R('#b99d78', x + 0.15, y + h - 0.22, w - 0.3, 0.1); R('#c9b8a4', x - 0.06, y - 0.1, w + 0.12, 0.1); };
      const glass = (c) => ({ c, r: 2, frame: '#22211f', glass: DARK });
      F.ic_prows = sheet(30.8, 15.4, TAN, tan, (R, V) => { for (let i = 0; i < 4; i++) { const x = 1.6 + i * 7.3; V(x, 0.2, 5.6, 4.5, glass(6)); loggia(R, x, 7.2, 5.6, 2.3); } R('rgba(70,50,36,.16)', 0, 5.9, 30.8, 0.07); });
      F.ic_proww = sheet(21.6, 15.4, TAN, tan, (R, V) => { V(1.4, 0.2, 7.6, 3.5, glass(7)); V(12.4, 0.2, 6.6, 4.5, glass(6)); loggia(R, 13.6, 7.2, 5.6, 3.1); });
      F.ic_unionn = sheet(25, 10.8, TAN, tan, (R, V) => { V(6.6, 0, 13, 3.3, glass(9)); R('#8d7663', 6.4, 3.3, 13.4, 0.2); V(2.2, 0.4, 1.5, 6.4, { c: 1, r: 4, frame: '#22211f', glass: DARK }); R('rgba(70,50,36,.16)', 0, 7.4, 25, 0.06); });
      F.ic_metal = sheet(9, 6, '#a9aba8', W.ribbed('#b0b2af', 8), (R) => { R('rgba(60,60,58,.25)', 0, 0, 9, 0.3); });
      F.ic_vent = sheet(9, 16.4, '#a9aba8', W.ribbed('#b0b2af', 8), (R) => { R('#5b5e5d', 1.4, 13.4, 5.6, 1.5); for (let i = 0; i < 6; i++) R('#7d807e', 1.4, 13.5 + i * 0.25, 5.6, 0.06); });
      redo('Nebraska East Union', (l) => ({ k: 'ecwest_brown', h: 10.8, trim: '#c3af9a', shaped: true, sides: { ...l.sides, n: ['ic_unionrow', 0, 1] }, add: l.add.filter((a) => a[0] !== 'mass').map((a) => (a[0] === 'lump' ? [...a.slice(0, 7), a[6] > 15.7 ? '#c9b7a3' : TAN] : a)), zones: [{ at: [560, 507, 579, 527.4], k: 'ic_vent', h: 16.4, trim: '#b9bbb8', rf: '#a9aba8' }, { at: [582, 470, 620, 540], k: 'ecwest_brown', h: 12.4, trim: '#c3af9a', rf: '#b1aca0' }] }));
      F.ic_unionhigh = sheet(13.4, 10.8, TAN, tan, (R, V) => { V(1, 7.4, 11.4, 1.7, { c: 9, r: 1, frame: '#22211f', glass: DARK }); });
      F.ic_unionrow = sheet(12, 10.8, TAN, tan, (R, V) => { V(1.2, 5.6, 9.4, 1.6, { c: 8, r: 1, frame: '#22211f', glass: DARK }); V(1.2, 0.8, 9.4, 2.2, { c: 8, r: 1, frame: '#22211f', glass: DARK }); });
      // Dinsdale: clear glass on two floors, brick and lit ceilings behind it, under a deep off-white fascia with four sunk panels to a bay.
      F.ic_dins = sheet(7.1, 8.2, '#4d6a76', W.smooth('#33434a', 0), (R, V) => { V(0, 0, 7.1, 8.2, { c: 5, r: 4, frame: '#5e6a6c', edge: 0, bar: 0.7, glass: CLEAR }); R('rgba(150,96,66,.30)', 0.6, 0.3, 2.6, 3.2); R('rgba(255,236,200,.16)', 0, 7.2, 7.1, 0.5); R('rgba(255,236,200,.13)', 0, 3.3, 7.1, 0.35); R('#c9c8c0', 0, 3.75, 7.1, 0.3); R('#8b9695', 0, 4.75, 7.1, 0.06); });
      F.ic_fascia = sheet(7.1, 1.95, '#dcd8cb', W.smooth('#e0dcd0', 0), (R) => { for (let i = 0; i < 4; i++) { const x = 0.42 + i * 1.6; R('#aaa595', x, 0.3, 1.5, 1.2); R('#d3cebf', x + 0.07, 0.3, 1.43, 1.12); } R('#f0ede2', 0, 1.62, 7.1, 0.12); R('#b5b0a1', 0, 1.55, 7.1, 0.07); R('#a5a091', 0, 0, 7.1, 0.08); });
      redo('Dinsdale Family Learning Commons', (l) => ({ k: 'ic_dins', add: [...l.add.filter((a) => a[0] !== 'pilasters' && a[2] !== 'ecwest_rib').map((a) => (a[0] === 'lump' ? ['lump', 681.5, 590, 9, 10.5, 10, 12, '#c9cbc6'] : a)), ...['n', 's', 'e', 'w'].flatMap((d) => [['patch', d, 'ic_fascia', -0.05, 1.05, 8.05, 10, 3, '#dedacd'], ['pilasters', d, { n: 8, w: 0.5, out: 1.6, y1: 8.1, col: '#dfdbce' }], ['pilasters', d, { n: 9, from: -0.05, to: 1.05, w: 0.34, out: 3.16, y0: 7.95, y1: 10.05, col: '#e4e0d4' }]])] }));
      // Agricultural Hall: grey-brown brick.
      F.ic_ag = { ...F.buffhall, map: '#9d8872', wall: W.brick('#a28c75', '#b7a48e') };
      redo('Agricultural Hall', (l) => ({ k: 'ic_ag', tint: 1, trim: '#6d5c4c', rc: '#7c6c60', add: l.add.filter((a) => a[0] !== 'plate') }));
      // Filley's stone doorcase needs no steel canopy: a threshold stands for it.
      redo('Filley Hall', (l) => ({ add: [...l.add.filter((a) => a[2] !== 'archdoor'), ['plate', 'w', 0.48, 0.52, 0, 0.12, 0.5, '#cfc6b4']] }));
      // Hardin: cream walls, nine rows of wide teal windows, slim pipes running up between them.
      F.ic_hardin = { ...sheet(7.6, 3.11, '#ded4bf', W.brick('#e2d8c3', '#d3c8b2'), (R, V) => { R('#cbbfa8', 1.7, 0.72, 4.2, 0.16); V(1.75, 0.88, 4.1, 1.5, { c: 3, r: 1, frame: '#e6e3da', glass: TEAL }); R('#a99f8c', 0.06, 0, 0.11, 3.11); R('#f1eadb', 0.17, 0, 0.05, 3.11); }), fit: false, floor: 3.11 };
      redo('Hardin Hall tower', (l) => ({ k: 'ic_hardin', trim: '#e6dcc6', sides: { s: ['ic_hardend', 0, 1], n: ['ic_hardend', 0, 1] }, add: l.add.filter((a) => a[0] !== 'lump') })); redo('Hardin Hall - School of Natural Resources', (l) => ({ add: l.add.filter((a) => a[0] !== 'canopy') }));
      F.ic_hardend = { map: '#c4b191', bay: 6, floor: 3.11, wall: W.brick('#c8b596', '#b8a689'), draw(c) { W.rect(c, 'rgba(96,78,50,.22)', 0, 0, 256, 3); } };
      // Massengale: warm orange brick. At the glass corner two bands of windows sit over a two-storey lobby with white piers.
      const warm = W.brick('#c08c62', '#c9a98a'), WHITE = '#e6e4dc', strip = { frame: '#e4e2da', glass: CLEAR, r: 1 };
      F.ic_corner = sheet(9.6, 14.4, '#b98459', warm, (R, V) => { R(WHITE, 0.3, 0, 9.3, 7.1); for (let i = 0; i < 4; i++) V(0.7 + i * 2.25, 0.2, 1.85, 6.5, { c: 2, r: 4, frame: '#8d9798', glass: CLEAR }); for (const y of [8.2, 11.6]) { R(WHITE, 0, y - 0.1, 8.6, 2.2); V(0.1, y, 5.2, 2, { ...strip, c: 4 }); V(6.6, y, 1.9, 2, { ...strip, c: 2 }); } });
      F.ic_cornerw = { ...F.ic_corner, draw(c) { c.save(); c.translate(256, 0); c.scale(-1, 1); F.ic_corner.draw(c); c.restore(); } };
      F.ic_wing = sheet(19.7, 14.4, '#b98459', warm, (R, V) => { R('#efece4', 9.4, 0, 0.14, 14.4); for (const y of [0.9, 4.6, 8.2, 11.7]) { R(WHITE, 10.4, y - 0.1, 9.3, 2.2); V(10.6, y, 2.4, 2, { ...strip, c: 2 }); V(14, y, 2.6, 2, { ...strip, c: 2 }); V(17.4, y, 2.3, 2, { ...strip, c: 2 }); } });
      // The museum is whitewashed block; the Law library a tall window between dark red piers.
      F.ic_white = sheet(11, 4.9, '#e6e5df', W.brick('#eceae4', '#dedcd4'), (R, V) => { for (const x of [1.4, 6.8]) { V(x, 1.3, 2.3, 1.7, { c: 3, r: 2, frame: '#4a4d4c', glass: DARK }); R('#c9c8c0', x - 0.1, 1.15, 2.5, 0.15); } R('rgba(90,84,70,.16)', 0, 0, 11, 0.5); for (const x of [0.4, 4.6, 5.2, 10.2]) R('rgba(110,100,84,.10)', x, 1, 0.3, 3.9); });
      redo('Larsen Tractor Museum', () => ({ k: 'ic_white', h: 4.9, roof: 'flat', rc: null, loose: false, trim: '#e4e3dd', rf: '#4b4c4c', shaped: true, sides: undefined, add: [] }));
      const law = W.brick('#94806d', '#a89684'), LAWC = '#907c69', wide = { c: 2, r: 1, frame: '#2b2824', glass: DARK };
      F.eceast_law = sheet(9.4, 9.4, LAWC, law, (R, V) => { for (const x of [0.8, 5.3]) { V(x, 0.8, 3.3, 2.7, wide); V(x, 5.3, 3.3, 2.7, wide); } R('#cfc4b1', 0, 3.9, 9.4, 1); R('#cfc4b1', 0, 8.5, 9.4, 0.9); });
      F.ic_lawlow = sheet(11, 5.2, LAWC, law, (R, V) => { for (const x of [1, 4.4, 7.8]) V(x, 1, 2.1, 2.5, wide); R('#cfc4b1', 0, 4.6, 11, 0.6); });
      F.ic_lawglass = sheet(11.7, 12.4, '#cfc4b1', W.smooth('#d3c8b5', 128), (R, V) => { R('#5a3a33', 0, 0, 11.7, 8.6); V(1.5, 5, 8.7, 7, { c: 6, r: 4, frame: '#c8cbc9', glass: CLEAR }); R('#cfc4b1', 0, 3.8, 11.7, 1.2); V(1.5, 0.4, 8.7, 3.2, { c: 6, r: 1, frame: '#2b2824', glass: DARK }); });
      redo('McCollum Hall', (l) => ({ k: 'ic_lawlow', h: 5.2, trim: '#6d5d4c', rf: '#c4c4be', shaped: true, zones: [{ at: [1206.8, 429.9, 1232, 443.6], k: 'ic_lawglass', h: 12.4, trim: '#d8cebc', rf: PALE }, { at: [1168, 410, 1232, 464], k: 'eceast_law', h: 9.4, trim: '#8a765e', rf: PALE }, ...l.zones.map((z) => (z.k === 'clinic' ? { ...z, h: 6.9 } : z.roof === 'hip' ? { ...z, k: 'ic_lawlow', h: 6 } : z))] }));
      // Barkley's new front: tall dark-framed glass beside a plain brick box.
      F.ic_bark = sheet(24, 5, '#bda184', W.brick('#bfa388', '#d6c4aa'), (R, V) => { V(2.6, 0.1, 12.4, 4.4, { c: 10, r: 2, frame: '#26282a', glass: CLEAR }); V(18, 1.1, 4.4, 1.9, { c: 3, r: 1, frame: '#3a3733', glass: DARK }); });
      // The long store by Leighton Avenue: painted block broken by piers, stains, pipes and meters, no two bays alike.
      F.ic_store = sheet(36, 5.2, '#b9a995', W.brick('#beae9a', '#aa9a86'), (R) => {
        const r = SC.rng(48); for (let i = 0; i < 9; i++) R(['rgba(120,96,64,.16)', 'rgba(240,230,205,.20)', 'rgba(96,82,60,.12)'][i % 3], i * 4 + r(), 0, 2 + r() * 2.4, 5.2); R('#8f7c68', 0, 4.86, 36, 0.34); R('#8a5f4c', 0, 0, 13.5, 1.1); R('rgba(70,58,40,.26)', 0, 0, 36, 0.35);
        for (const x of [4.1, 11.8, 19.2, 27.4, 33]) { R('#a39480', x, 0, 0.7, 5.2); R('rgba(60,48,30,.3)', x + 0.7, 0, 0.09, 5.2); } for (const x of [8, 22.6, 30.5]) { R('#7d7f7c', x, 0.2, 0.12, 4.6); R('rgba(80,60,40,.25)', x - 0.2, 0, 0.5, 1.9); }
        R('#6f6a5f', 14.6, 0.05, 1.25, 2.3); R('#8b8778', 14.7, 0.05, 1.05, 2.2); R('#5e6462', 24.2, 0.05, 3, 3); for (let i = 1; i < 8; i++) R('#737977', 24.2, i * 0.37, 3, 0.05); for (let i = 0; i < 6; i++) R('#8f9490', 16.8 + i * 0.44, 1.2 + (i % 2) * 0.1, 0.32, 0.6); R('#83877f', 16.8, 0.95, 2.7, 0.08);
      });
      const at = SC.LOOKS_AT.east.find((q) => q[0] === 1486); if (at) at[2] = { ...at[2], k: 'ic_store' };
    },

    build(k) {
      const { map, land, box, rod, ball, at, G, scene } = k, find = (n) => map.buildings.find((b) => b.n === n), base = (n) => SC.standsAt(k, find(n)), put = (parts, x, y, dir, h) => k.add(parts, x, y, dir, h - land.height(x, y));
      // Wall pictures laid over a wall: from its left end to its right end as you face it, between two heights. The top edge may slope.
      const soups = {}, skin = (key, p, q, h, y0, y1, { u0 = 0, u1 = 1, top, off = 0.06, ends } = {}) => {
        const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L], s = (soups[key] = soups[key] || new SC.Soup()), H = top || y1, [ya, yb] = ends || [y1, y1], P = (c) => [c[0] + n[0] * off, c[1] + n[1] * off], a = P(p), b = P(q);
        s.quad([a[0], h + y0, a[1]], [b[0], h + y0, b[1]], [b[0], h + yb, b[1]], [a[0], h + ya, a[1]], [n[0], 0, n[1]], [[1 - u0, y0 / H], [1 - u1, y0 / H], [1 - u1, yb / H], [1 - u0, ya / H]]);
      };
      const sign = (c, w, h, text, col, font) => { c.fillStyle = col; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 2, w - 12); };

      union(); plaza(); halls(); perin(); law(); barkley(); deck();
      for (const [key, s] of Object.entries(soups)) { const m = s.mesh(SC.wallLight(new G.MeshLambertMaterial({ map: SC.facadeTexture(key), vertexColors: true, side: G.DoubleSide }))); m.castShadow = m.receiveShadow = true; m.name = 'ecicons'; scene.add(m); }

      function union() {
        const h = base('Nebraska East Union'), A = [539.7, 526.1], T = [524.4, 541.2], M = [538.1, 540.9], N = [538.8, 539.1], B = [554.9, 539.4], out = 0.7, low = 11.3, peak = 15.4;
        // The prow: both sides climb to the south-west corner.
        const line = [A, T, M, N, B], dir = line.slice(1).map((q, i) => { const p = line[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / L, (q[0] - p[0]) / L]; }), rim = line.map((p, i) => { const a = dir[Math.max(0, i - 1)], b = dir[Math.min(3, i)], q = out / Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * q, p[1] + (a[1] + b[1]) * q]; }), run = [0, 13.9, 15.8, 31.9].map((v) => v / 31.9), climb = (f) => peak + (low - peak) * f;
        skin('ic_proww', rim[0], rim[1], h, -1.2, peak, { top: 15.4, off: 0, ends: [low, peak] });
        for (let i = 1; i < 4; i++) skin('ic_prows', rim[i], rim[i + 1], h, -1.2, peak, { top: 15.4, off: 0, u0: run[i - 1], u1: run[i], ends: [climb(run[i - 1]), climb(run[i])] });
        const Y = [low, peak, climb(run[1]), climb(run[2]), low], pt = (i) => [rim[i][0], h + Y[i], rim[i][1]], zero = h - land.height(...T), lp = (i) => [rim[i][0] - T[0], zero + Y[i], rim[i][1] - T[1]], roof = new G.BufferGeometry(); roof.setAttribute('position', new G.Float32BufferAttribute([[1, 2, 3], [1, 3, 4], [1, 4, 0]].flatMap((t) => t.flatMap(lp)), 3)); roof.computeVertexNormals();
        k.add([[roof, '#8f959a', null], ...[0, 1, 2, 3].map((i) => { const v = lp(i), w = lp(i + 1), m = new G.Object3D(); m.position.set(...v.map((e, j) => (e + w[j]) / 2)); m.lookAt(...w); m.updateMatrix(); return [box(0.36, 0.3, Math.hypot(...v.map((e, j) => e - w[j]))), '#c3af9a', m.matrix.clone()]; })], ...T); void pt;
        // The north door, its name over it, and the white board by the walk.
        const f = land.height(568, 480), n = [581, 486.55], w = [555.8, 486.25]; skin('ic_unionn', n, w, f - 0.05, 0, 10.6, { off: 0.12 });
        k.panel((c, a, b) => { c.clearRect(0, 0, a, b); SC.blockN(c, 6, 6, a - 12, '#d00000', '#fefdfa', '#d00000'); }, 128, 128, 1.7, 1.7, 567.4, 486.1, 5.75, -S, { clear: true });
        k.panel((c, a, b) => { c.clearRect(0, 0, a, b); sign(c, a, b, 'NEBRASKA EAST UNION', '#1d1b19', '700 54px Overpass, Arial, sans-serif'); }, 768, 72, 7.4, 0.68, 567.4, 486.1, 4.35, -S, { clear: true });
        const [bx, by] = BOARD; k.add([[box(1.7, 2, 0.3), '#e4e4e0', at(0, 1.05, 0)], [box(1.9, 0.2, 0.5), '#b9b6ad', at(0, 0.06, 0)]], bx, by); for (const s of [-1, 1]) k.panel((c, a, b) => { c.fillStyle = '#e4e4e0'; c.fillRect(0, 0, a, b); c.fillStyle = '#c8102e'; c.fillRect(0, b * 0.72, a, b * 0.2); c.fillStyle = '#46525a'; c.fillRect(a * 0.08, b * 0.08, a * 0.84, b * 0.56); c.save(); c.translate(0, b * 0.72); sign(c, a, b * 0.2, 'NEBRASKA EAST UNION', '#ffffff', '700 17px Overpass, Arial, sans-serif'); c.restore(); }, 256, 288, 1.62, 1.84, bx, by + s * 0.16, 1.08, s * S);
        for (const [p, q] of [[[593, 518.4], [593, 505]], [[593.6, 503.9], [604.6, 492.9]]]) skin('ic_unionhigh', p, q, h, 6.6, 10.4, { top: 10.8, off: 0.08 });
        // Clock tower: four dark steel posts tied by rails and thin crossed rods, four round faces under crossed gables.
        const IRON = '#3c2f29', q = 0.92, o = []; for (const x of [-q, q]) for (const z of [-q, q]) o.push([box(0.17, 7.4, 0.17), IRON, at(x, 3.7, z)]);
        for (const y of [0.5, 2.6, 4.9, 7.4]) for (const s of [-q, q]) o.push([box(q * 2, 0.13, 0.13), IRON, at(0, y, s)], [box(0.13, 0.13, q * 2), IRON, at(s, y, 0)]);
        for (const y of [1.55, 3.75]) for (const s of [-q, q]) for (const e of [-1, 1]) { const a = Math.atan2(2.1, q * 2) * e; o.push([box(2.75, 0.025, 0.025), '#6f6a64', at(0, y, s, 0, 0, a)], [box(0.025, 0.025, 2.75), '#6f6a64', at(s, y, 0, a, 0, 0)]); }
        for (const s of [-q, q]) for (const e of [-1, 1]) o.push([box(1.62, 0.15, 0.15), IRON, at(e * 0.46, 8.05, s, 0, 0, -e * 0.96)], [box(0.15, 0.15, 1.62), IRON, at(s, 8.05, e * 0.46, e * 0.96, 0, 0)]);
        for (const y of [0, PI]) o.push([box(0.12, 0.12, q * 2), IRON, at(0, 8.7, 0)], [box(q * 2, 0.12, 0.12), IRON, at(0, 8.7, 0)]);
        for (let i = 0; i < 4; i++) { const a = i * S, face = (g, col, x, y, z, r = 0) => { const m = new G.Matrix4().makeRotationY(a).multiply(at(x, y, z, 0, 0, r)); o.push([g, col, m]); }; const disc = (r, t) => rod(r, r, t, 24).rotateX(S); face(disc(0.74, 0.22), '#2a2422', 0, 6.35, q + 0.02); face(disc(0.66, 0.24), '#f2f0e8', 0, 6.35, q + 0.03); for (let j = 0; j < 12; j++) { const b = (j * PI) / 6; face(box(0.045, j % 3 ? 0.09 : 0.16, 0.02), '#26231f', Math.sin(b) * 0.55, 6.35 + Math.cos(b) * 0.55, q + 0.155, -b); } face(box(0.05, 0.34, 0.02), '#1c1a18', 0.13, 6.45, q + 0.165, -0.9); face(box(0.035, 0.5, 0.02), '#1c1a18', -0.05, 6.58, q + 0.165, 0.2); }
        k.add(o, ...CLOCK);
      }

      // A seated bronze figure, hands together, on a pedestal of brick between pale stone courses.
      function plaza() {
        const [x, y, d] = BRONZE, B = '#4a443c', D = '#3a352f', o = [[box(1.75, 0.5, 1.75), '#cfc2ab', at(0, 0.1, 0)], [box(1.6, 0.72, 1.6), '#7a5c4e', at(0, 0.68, 0)], [box(1.8, 0.2, 1.8), '#d6c9b2', at(0, 1.13, 0)]], Y = 1.23, part = (g, c, ...a) => o.push([g, c, at(a[0], a[1] + Y, ...a.slice(2))]);
        for (const e of [-0.3, 0.3]) { part(box(0.07, 0.5, 0.07), D, 0.26, 0.25, e); part(box(0.07, 1.25, 0.07), D, -0.3, 0.62, e); part(box(0.62, 0.06, 0.07), D, -0.02, 0.74, e); } part(box(0.64, 0.07, 0.66), D, 0, 0.5, 0); part(box(0.05, 0.62, 0.6), D, -0.3, 0.92, 0);
        part(rod(0.17, 0.23, 0.62, 10), B, -0.08, 0.86, 0, 0, 0, -0.12); part(ball(0.2, 10), B, -0.03, 1.12, 0, 0, 0, 0); part(rod(0.07, 0.08, 0.14, 8), B, 0, 1.27, 0); part(ball(0.145, 12), '#554e44', 0.03, 1.43, 0); part(ball(0.15, 10), D, -0.02, 1.48, 0);
        for (const e of [-1, 1]) { part(rod(0.09, 0.1, 0.52, 8), B, 0.2, 0.61, e * 0.13, 0, 0, S - 0.1); part(rod(0.065, 0.08, 0.56, 8), B, 0.47, 0.32, e * 0.13, 0, 0, 0.1); part(box(0.27, 0.09, 0.12), D, 0.56, 0.05, e * 0.13); part(rod(0.055, 0.07, 0.4, 8), B, 0.03, 0.96, e * 0.24, 0, 0, 0.42); part(rod(0.045, 0.055, 0.36, 8), B, 0.24, 0.84, e * 0.15, e * 0.5, 0, S - 0.35); } part(ball(0.075, 8), '#554e44', 0.39, 0.92, 0); part(box(0.3, 0.3, 0.5), B, 0.02, 0.6, 0);
        k.add(o, x, y, d);
        // Purple-grey rounds in the plaza, flush with the walk.
        for (const [cx, cy, r] of [[592, 546.4, 2], [560, 559, 1.9]]) k.add([[rod(r, r, 0.05, 28), '#7d737b', at(0, 0.055, 0)], [new G.TorusGeometry(r, 0.07, 4, 32), '#a69aa0', at(0, 0.07, 0, S, 0, 0)]], cx, cy);
      }

      function halls() {
        // Agricultural Hall, east door: a pale stone frame under a cornice, two blue-grey columns, a deep porch and a warm timber door.
        { const h = base('Agricultural Hall'), STONE = '#c3b49a', PALE = '#d2c4ab', o = [[box(4.5, 6, 0.24), '#33291f', at(0, 3, 0.05)], [box(2.6, 1.3, 1.2), '#c9bca4', at(0, 0.65, 0.6)], [box(3.6, 1.08, 1.7), '#bdb09a', at(0, 0.54, 0.85)], [box(3.9, 0.86, 2.1), '#c9bca4', at(0, 0.43, 1.05)], [box(4.2, 0.64, 2.5), '#bdb09a', at(0, 0.32, 1.25)], [box(1.9, 2.9, 0.08), '#a06b35', at(0, 2.75, 0.2)], [box(0.07, 2.9, 0.1), '#5f3d1f', at(0, 2.75, 0.22)], [box(1.9, 0.62, 0.1), '#e0b878', at(0, 4.55, 0.2)]];
          for (const s of [-1, 1]) o.push([box(1, 5.6, 0.95), STONE, at(s * 1.95, 3.4, 0.45)], [box(1.2, 1.4, 1.15), PALE, at(s * 1.95, 0.9, 0.5)], [rod(0.17, 0.2, 2.9, 12), '#8a9aa3', at(s * 1.15, 2.95, 0.62)], [box(0.5, 0.18, 0.5), PALE, at(s * 1.15, 4.45, 0.62)], [box(0.5, 0.22, 0.5), PALE, at(s * 1.15, 1.42, 0.62)], [box(0.62, 1.95, 0.1), '#a06b35', at(s * 0.45, 2.3, 0.24)]);
          o.push([box(4.9, 1.1, 1), STONE, at(0, 5.15, 0.48)], [box(3.2, 0.3, 0.06), '#a99a80', at(0, 5.1, 1)], [box(5.5, 0.26, 1.6), PALE, at(0, 5.85, 0.72)], [box(5.9, 0.2, 1.9), PALE, at(0, 6.08, 0.86)], [box(5.2, 0.5, 1.1), STONE, at(0, 6.42, 0.5)], ...Array.from({ length: 9 }, (_, i) => [box(0.24, 0.16, 0.3), STONE, at(-2.4 + i * 0.6, 5.66, 1.3)])); put(o, 417.45, 618.1, -S, h); }
        // Filley Hall, west door: banded columns carry a broken pediment with a crest; the tablet above stays blank here.
        { const h = base('Filley Hall'), ST = '#cfc6b4', o = [[box(3.7, 4.7, 0.3), ST, at(0, 2.35, 0.1)], [rod(1, 1, 0.4, 18).rotateX(S), '#b9b09d', at(0, 2.75, 0.12)], [box(2, 2.75, 0.4), '#b9b09d', at(0, 1.37, 0.12)], [rod(0.76, 0.76, 0.46, 18).rotateX(S), '#2c2019', at(0, 2.75, 0.12)], [box(1.52, 2.75, 0.46), '#4c2f20', at(0, 1.37, 0.12)], [box(0.04, 2.7, 0.48), '#26180f', at(0, 1.35, 0.12)], ...[-0.38, 0.38].flatMap((a) => [0.6, 1.6].map((b) => [box(0.46, 0.78, 0.48), '#5d3b28', at(a, b, 0.12)])), [ball(0.13, 8), '#f3ecd6', at(0, 3.35, 0.5)], [box(4.9, 0.3, 0.8), ST, at(0, 4.75, 0.3)], [box(4.3, 0.4, 0.5), '#bfb6a3', at(0, 4.45, 0.2)], [box(3.8, 0.75, 0.1), '#d9d1c0', at(0, 7.5, 0.05)], [ball(0.42, 10), '#d9d1c0', at(0, 5.7, 0.3)], [box(0.62, 0.95, 0.3), '#d9d1c0', at(0, 5.6, 0.2)]];
          for (const s of [-1, 1]) { o.push([box(2.2, 0.24, 0.8), ST, at(s * 1.45, 5.2, 0.3, 0, 0, -s * 0.4)], [box(0.95, 4.4, 0.24), '#c6bda9', at(s * 1.75, 2.2, 0.2)]); for (let i = 0; i < 8; i++) o.push([i % 2 ? rod(0.3, 0.3, 0.55, 12) : rod(0.35, 0.35, 0.5, 12), i % 2 ? '#c6bda9' : ST, at(s * 1.75, 0.3 + i * 0.54, 0.42)]); } put(o, 562.35, 647.2, S, h); }
        // Dairy Store: rows of clay pots on both chimneys.
        { const h = base('UNL Dairy Store'); for (const x of [616, 632]) put([[box(3.4, 3.2, 2.2), '#c4b196', at(0, 16.4, 0)], [box(3.7, 0.25, 2.5), '#d8cdb9', at(0, 18, 0)], ...[-1.2, -0.4, 0.4, 1.2].map((a) => [rod(0.17, 0.23, 0.95, 9), '#a5563f', at(a, 18.55, 0)])], x, 645, 0, h); const g = land.height(614, 672) + 0.5, r = []; for (const a of [-2.4, 0, 2.4]) r.push([box(0.07, 0.07, 2.3), '#2c5870', at(a, 1.35, 0, 0.36, 0, 0)], [box(0.07, 0.07, 2.3), '#2c5870', at(a, 0.95, 0, 0.36, 0, 0)], [box(0.09, 1.25, 0.09), '#2c5870', at(a, 0.45, 1.05)], [box(0.09, 1.25, 0.09), '#2c5870', at(a, 1.15, -1)]); put(r, 614.5, 669.2, 0, g - 0.2); }
        // Massengale: the glass north-west corner and the end of the east wing.
        { const h = base('Massengale Residential Center'); skin('ic_corner', [655.3, 480.85], [645.7, 480.8], h, 0.1, 14.3, { off: 0.14 }); skin('ic_cornerw', [645.75, 480.8], [645.7, 490.4], h, 0.1, 14.3, { off: 0.14 }); skin('ic_wing', [716.5, 526.2], [734.6, 518.5], h, 0.1, 14.3, { off: 0.12 });
          put([[box(3.4, 0.16, 2), '#d9d8d1', at(0, 3, 0.9)], [box(3.5, 0.24, 0.08), '#9da2a1', at(0, 3, 1.9)]], 654, 480.8, PI, h); for (const [x, y, d] of [[664, 480.9, PI], [684, 480.9, PI], [704, 481, PI], [645.7, 505, S], [645.7, 524, S], [722, 489, -0.405], [730, 507.8, -0.405]]) put([[box(0.14, 14.2, 0.13), '#ebe8df', at(0, 7.2, 0.1)]], x, y, d === -0.405 ? -0.405 : d, h); }
        // Hardin: the long wine-red canopy on the west side, and the aerials on the roof.
        { const h = land.height(200.6, 680), o = [[box(26, 0.62, 5.6), '#6a2a3b', at(0, 4.1, 2.8)], [box(25.6, 0.06, 5.2), '#e4dfd2', at(0, 3.78, 2.8)], ...[-9, -3, 3, 9].map((x) => [box(0.5, 0.05, 0.5), '#fff2d2', at(x, 3.74, 2.8)])]; for (const [, y] of HARDPOSTS) o.push([box(0.2, 3.8, 0.2), '#5c2432', at(y - 680, 1.9, 5.3)]); put(o, 205.9, 680, S, h);
          const r = SC.rng(33), m = []; for (let i = 0; i < 9; i++) { const a = (i % 5) * 1.3 - 2.6, b = i > 4 ? 1 : -1; m.push([rod(0.05, 0.05, 3.4 + r() * 1.6, 5), '#c9ccce', at(a, 1.9, b)], [box(0.26, 1.5, 0.14), '#dfe1df', at(a, 2.6 + r() * 0.8, b * 1.15)]); } for (const y of [0.7, 1.9]) m.push([box(6, 0.07, 0.07), '#a9adae', at(0, y, 1)], [box(6, 0.07, 0.07), '#a9adae', at(0, y, -1)]); const top = base('Hardin Hall tower') + 40; put(m, 214, 672, S, top); put([[rod(0.9, 0.1, 0.5, 12), '#e6e6e1', at(0, 0.7, 0, 1.1, 0, 0)], [rod(0.05, 0.05, 0.8, 5), '#9aa0a0', at(0, 0.3, 0)]], 212, 688, 0, top - 3); }
        // The museum: a white parapet that steps up over the street front, a dark roller door and a coping.
        { const h = base('Larsen Tractor Museum'), WH = '#e9e8e2'; put([[box(22.7, 0.7, 0.35), WH, at(0, 5.15, -0.1)], [box(11.5, 0.6, 0.35), WH, at(0, 5.75, -0.1)], [box(4.6, 0.45, 0.35), WH, at(0, 6.25, -0.1)], [box(11.7, 0.1, 0.5), '#b9b8b0', at(0, 6.07, -0.1)], [box(4.8, 0.1, 0.5), '#b9b8b0', at(0, 6.5, -0.1)], [box(4.4, 3.5, 0.1), '#d3d2ca', at(0.4, 1.75, 0.06)], ...Array.from({ length: 9 }, (_, i) => [box(4.4, 0.04, 0.04), '#9d9d95', at(0.4, 0.35 + i * 0.38, 0.12)]), [box(1, 2.2, 0.1), '#3a4a44', at(-4.4, 1.1, 0.06)]], 471.95, 298.5, 0, h); }
      }

      // An open white porch with a hipped roof of weathered shakes, railings, benches and four broad steps.
      function perin() {
        const [x, y] = PERIN, WH = '#eceae3', SH = '#83796c', o = [[box(9, 0.5, 5), '#b3aa9a', at(0, 0.25, 0)], [box(9.2, 0.1, 5.2), '#8d8272', at(0, 0.53, 0)], [box(9.3, 0.34, 0.16), WH, at(0, 0.3, 2.56)], [box(9.3, 0.34, 0.16), WH, at(0, 0.3, -2.56)]], F = 0.58, tri = [], w = 5.2, d = 3.2, e = 3.35, t = 5.1, r = 2.4;
        const q = (...p) => tri.push(...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]), A = [-w, e, -d], B = [w, e, -d], C = [w, e, d], D = [-w, e, d], P = [-r, t, 0], Q = [r, t, 0]; q(B, A, P, Q); q(D, C, Q, P); tri.push(...A, ...D, ...P, ...C, ...B, ...Q); const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(tri, 3)); g.computeVertexNormals(); const roof = [[g, SH, null], [box(r * 2, 0.12, 0.3), '#6f665a', at(0, t, 0)]]; o.push([box(w * 2, 0.06, d * 2), '#dedbd2', at(0, e - 0.03, 0)], [box(w * 2, 0.16, 0.08), WH, at(0, e - 0.02, d)], [box(w * 2, 0.16, 0.08), WH, at(0, e - 0.02, -d)], [box(0.08, 0.16, d * 2), WH, at(w, e - 0.02, 0)], [box(0.08, 0.16, d * 2), WH, at(-w, e - 0.02, 0)]);
        // Courses of split shakes: thin uneven battens up both long slopes.
        const v = SC.rng(77), a = Math.atan2(t - e, d), LS = Math.hypot(d, t - e); for (let i = 1; i < 7; i++) { const f = i / 7, half = w + (r - w) * f; for (const s of [-1, 1]) for (let c = -half; c < half - 0.3; ) { const b = Math.min(half - c, 0.9 + v() * 1.5); roof.push([box(b - 0.03, 0.035, LS / 7 + 0.05), ['#8d8375', '#776d61', '#968c7d', '#6d6459'][(v() * 4) | 0], at(c + b / 2, e + (t - e) * (f - 0.05) + 0.03, s * d * (1 - f + 0.05), s * a, 0, 0)]); c += b; } }
        for (const z of [-2.3, 2.3]) { for (const p of [-4.3, -1.45, 1.45, 4.3]) o.push([box(0.17, 2.7, 0.17), WH, at(p, F + 1.35, z)], [box(0.28, 0.5, 0.28), WH, at(p, F + 0.25, z)], ...[-1, 1].map((s) => [box(0.75, 0.09, 0.09), WH, at(p + s * 0.28, 2.95, z, 0, 0, s * 0.62)])); o.push([box(8.8, 0.3, 0.12), WH, at(0, 3.13, z)]); }
        for (const s of [-4.3, 4.3]) o.push([box(0.12, 0.3, 4.6), WH, at(s, 3.13, 0)]);
        const rail = (cx, cz, L, along) => { for (const h of [0.28, 0.95]) o.push([along ? box(L, 0.07, 0.07) : box(0.07, 0.07, L), WH, at(cx, F + h, cz)]); for (let i = 0; i <= L / 0.24; i++) { const b = i * 0.24 - L / 2; o.push([box(0.035, 0.66, 0.035), WH, at(cx + (along ? b : 0), F + 0.6, cz + (along ? 0 : b))]); } };
        rail(-2.88, 2.3, 2.6, true); rail(2.88, 2.3, 2.6, true); for (const p of [-2.88, 0, 2.88]) rail(p, -2.3, 2.6, true); for (const s of [-4.3, 4.3]) rail(s, 0, 4.4, false);
        for (const [bx, bz] of [[-2.8, -1.8], [2.8, -1.8], [0, -1.8]]) o.push([box(1.9, 0.07, 0.5), WH, at(bx, F + 0.44, bz)], [box(1.9, 0.5, 0.06), WH, at(bx, F + 0.75, bz - 0.24)], [box(1.7, 0.4, 0.08), '#cfccc3', at(bx, F + 0.2, bz)]);
        for (let i = 0; i < 4; i++) o.push([box(2.5, 0.15, 0.36), i % 2 ? '#aca18f' : '#b8ad9b', at(0, 0.48 - i * 0.14, 2.8 + i * 0.32)]); for (const s of [-1.32, 1.32]) o.push([box(0.07, 0.07, 1.5), WH, at(s, 1.15, 3.2, 0.42, 0, 0)], [box(0.12, 1.1, 0.12), WH, at(s, 0.5, 3.9)], ...[0, 1, 2, 3, 4].map((i) => [box(0.035, 0.75, 0.035), WH, at(s, 0.95 - i * 0.11, 2.75 + i * 0.25)]));
        k.add(o, x, y);
        // The roof is a mesh of its own, so that snow can lie on it.
        const M = at(x, land.height(x, y), y), m = SC.fuse(roof.map(([a, c, q]) => [a, c, q ? M.clone().multiply(q) : M])); m.setAttribute('uv', new G.Float32BufferAttribute(new Float32Array(m.attributes.position.count * 2), 2)); const top = new G.Mesh(m, SC.snowy(new G.MeshLambertMaterial({ vertexColors: true, side: G.DoubleSide }))); top.castShadow = top.receiveShadow = true; scene.add(top);
      }

      function law() {
        // The curved porch, its name cut into the pale band, on tall dark red-brown piers with pale feet.
        const [x, y, R] = LAW, h = land.height(1166, 377), a = 0.93, t = SC.canvasTexture(1024, 128, (c, w, b) => { c.fillStyle = '#d3c9b6'; c.fillRect(0, 0, w, b); for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(120,104,80,.07)' : 'rgba(255,250,236,.12)'; c.fillRect((i * 397) % w, (i * 89) % b, 10 + (i % 7) * 6, 2); } for (const v of [0.25, 0.5, 0.75]) { c.fillStyle = 'rgba(110,96,74,.35)'; c.fillRect(w * v, 0, 1.5, b); } c.font = '400 62px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [col, o] of [['#f1eadb', 1.6], ['#7a6c58', 0]]) { c.fillStyle = col; c.fillText('C O L L E G E   O F   L A W', w / 2 + o, b / 2 + 4 + o, w * 0.68); } }, false);
        const band = new G.Mesh(new G.CylinderGeometry(R, R, 2.1, 30, 1, true, PI - a, a * 2), new G.MeshLambertMaterial({ map: t, side: G.DoubleSide })); band.position.set(x, h + 4.75, y); band.castShadow = true; scene.add(band);
        const cap = (r, col, v) => [new G.CylinderGeometry(r, r, 0.12, 30, 1, false, PI - a, a * 2), col, at(0, v, 0)]; put([cap(R + 0.12, '#cabfab', 5.84), cap(R - 0.02, '#b7ac98', 3.74), [box(8.6, 3.8, 0.12), '#20282b', at(0, 1.8, -7.3)], ...[-4, -2.4, -0.8, 0.8, 2.4, 4].map((v) => [box(0.08, 3.6, 0.1), '#5b4f45', at(v, 1.8, -7.38)]), [box(8.6, 0.1, 0.1), '#5b4f45', at(0, 2.5, -7.38)]], x, y, 0, h);
        for (const [px, py, q] of LAWPOSTS) put([[box(0.95, 2.7, 0.95), '#5d3f38', at(0, 2.4, 0)], [box(1.02, 1.15, 1.02), '#cfc4b1', at(0, 0.55, 0)]], px, py, q, h);
        // The library's tall east window under a flat roof that tips up towards the lawn.
        const L = base('McCollum Hall'); put([[box(10, 0.32, 15.6), '#d9d3c6', at(-1.4, 13.35, 0, 0, 0, 0.13)], [box(9.8, 0.08, 15.4), '#8a7d6d', at(-1.4, 13.12, 0, 0, 0, 0.13)], [box(7, 1.2, 11.4), '#d3c8b5', at(-4.4, 12.6, 0)], ...[-7, 7].flatMap((z) => [[box(1.2, 9.4, 2.2), '#5d3f38', at(-2, 4.6, z)], [box(1.4, 1.1, 2.4), '#cfc4b1', at(-2, 9.7, z)], [box(1.4, 1, 2.4), '#cfc4b1', at(-2, 4.4, z)]])], 1230.5, 437, 0, L);
      }

      // Barkley: a long dark canopy with a pale underside on four posts, a wall of rust-red panels, and tall glass.
      function barkley() {
        const h = land.height(1172, 659), [x0, y0, x1, y1] = HOOD, w = x1 - x0, d = y1 - y0; skin('ic_bark', [1166.9, 672], [1168, 648], h, -0.4, 5, { off: 0.12 });
        put([[box(w, 0.95, d), '#36302e', at(0, 4, 0)], [box(w - 0.5, 0.06, d - 0.5), '#eee7d8', at(0, 3.5, 0)], ...[-3, 0, 3].flatMap((a) => [-1.6, 1.6].map((b) => [box(0.24, 0.04, 0.24), '#fff3d4', at(a, 3.46, b)])), [box(0.03, 0.95, 0.03), '#1f1b1a', at(w / 2 + 0.01, 4, 0)]], (x0 + x1) / 2, (y0 + y1) / 2, 0, h); for (const [x, y] of HOODPOSTS) put([[box(0.24, 3.6, 0.24), '#2f2a28', at(0, 1.75, 0)], [box(0.7, 0.16, 0.7), '#c9c4b8', at(0, 0.06, 0)]], x, y, 0, h);
        const rust = [[box(3, 3.9, 0.3), '#8d4227', at(0, 1.8, 0)]]; for (let i = 1; i < 8; i++) rust.push([box(0.03, 3.9, 0.32), '#6d301c', at(-1.5 + i * 0.375, 1.8, 0)]); put(rust, 1169.1, 663, 0, h); put(rust.map(([g, c, m]) => [g.clone(), c, m]), 1169.1, 655, 0, h);
        put([[box(3.2, 2.6, 0.08), '#5d6f74', at(0, 1.3, 0)], [box(3, 0.7, 0.09), '#7f9196', at(0, 2, 0)], [box(3.3, 0.12, 0.13), '#1f2223', at(0, 2.62, 0.03)], [box(3.2, 0.24, 0.12), '#1f2223', at(0, 0.12, 0.03)], ...[-1.6, -0.8, 0, 0.8, 1.6].map((v) => [box(v % 1.6 ? 0.07 : 0.11, 2.6, 0.12), '#1f2223', at(v, 1.3, 0.03)]), ...[-0.14, 0.14].map((v) => [box(0.035, 0.6, 0.06), '#c4c8c8', at(v, 1.15, 0.13)])], 1168, 659, -S - 0.045, h);
      }

      // Covered parking: a low ribbed metal roof on steel posts over rows of cars.
      function deck() {
        const h = Math.max(...DECK.map((p) => land.height(...p))) + 3.35, c = [1551, -205], shape = new G.Shape(); DECK.forEach(([x, y], i) => shape[i ? 'lineTo' : 'moveTo'](x - c[0], y - c[1])); const slab = new G.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: false }).rotateX(S), o = [[slab, '#a9bac6', at(0, 0.42, 0)]];
        for (let x = 1527.5; x < 1576.8; x += 1.7) { const far = x < 1544.7 ? -224.4 + ((x - 1525.8) * 39.4) / 18.9 : x > 1569 ? -191.2 : -185; o.push([box(0.09, 0.09, far + 224.4), '#93a5b2', at(x - c[0], 0.46, (far - 224.4) / 2 - c[1])]); }
        DECK.forEach((p, i) => { const q = DECK[(i + 1) % DECK.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); o.push([box(L + 0.2, 0.56, 0.12), '#d5d9da', at((p[0] + q[0]) / 2 - c[0], 0.2, (p[1] + q[1]) / 2 - c[1], 0, -Math.atan2(q[1] - p[1], q[0] - p[0]), 0)]); });
        put(o, ...c, 0, h); for (const [x, y] of DECKPOSTS) { const g = land.height(x, y); put([[box(0.24, h - g, 0.24), '#8f979b', at(0, (h - g) / 2, 0)], [rod(0.32, 0.32, 0.8, 10), '#c9c5ba', at(0, 0.36, 0)]], x, y, 0, g); }
        for (const y of [-223.6, -211.3, -200.2]) { const a = edge(y) + 0.4, L = 1576.4 - a; put([[box(L, 0.34, 0.2), '#7f888d', at(0, -0.2, 0)]], a + L / 2, y, 0, h); }
      }
    } });
  const PALE = '#eceae4';
})((globalThis.SC = globalThis.SC || {}));
