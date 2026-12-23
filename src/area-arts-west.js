// The arts side of City Campus, 10th to 13th Street between the Architecture walk and Q Street: Lied Center, Sheldon and
// its sculpture garden, Westbrook, Temple, the Visitors Center, 12th Street with its planted middle, and Love Library's hedges.
(function (SC) {
  'use strict';
  const PI = Math.PI, TAN = '#c9b08d', PALE = '#dccbae', WHITE = '#f0e9dd', TRAV = '#ece4d6', STEEL = '#8d969c', IRON = '#1f2022', MULCH = '#6d5644';
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  // Trees down the middle of 12th Street.
  const MIDDLE = [1016, 1025, 1034, 1043, 1053, 1064, 1077, 1090];
  // Short pieces of Sheldon's terrace wall between the three walks on its west side.
  const WEST = [[953.2, 956.4], [961, 962.8], [967, 968]];
  // Granite blocks round the brick patio, and the long planters in front of Sheldon.
  const GRANITE = [[254.4, 866.8, 0.6], [258.8, 864.8, 0.25], [263.6, 864.4, -0.05], [268.2, 865.8, -0.4], [271.8, 868.8, -0.9]], BOWLS = [914.6, 939.6];
  const PLAZA = [[349, 989.6, 0], [355.4, 989.6, 0], [361.8, 989.6, 0], [368.2, 994, 1], [368.2, 1000.4, 1], [370.4, 1008.6, 1]], SLATS = [[365.8, 989.8], [368.4, 1004.4]], BINS = [[373.2, 1109.2], [374.8, 1109.2], [492, 1085], [492, 1083.8], [498, 1012.6]];
  // The raised bed west of Sheldon: straight sides and a round south end.
  const BED = [[308.9, 940], [308.9, 963.4], ...[1, 2, 3, 4, 5, 6, 7].map((i) => [313.15 - Math.cos((i / 8) * PI) * 4.25, 963.4 + Math.sin((i / 8) * PI) * 4.25]), [317.4, 963.4], [317.4, 940]];

  SC.area({
    map: 'city',
    change(map, t) {
      // 12th Street between Q and R: two one-way roads with a wide planted strip between them, and parking against Temple.
      const west = map.ways.find((w) => w.n === 'North 12th Street' && w.d && w.p[0][1] < 1000), east = map.ways.find((w) => w.n === 'North 12th Street' && w.d && w.p[0][1] > 1080), stem = map.ways.find((w) => w.n === 'North 12th Street' && w.p.length === 4 && w.p[0][1] === 1118.2);
      if (west && east && stem) {
        map.ways = map.ways.filter((w) => w !== stem);
        Object.assign(west, { w: 8, p: [[396.5, 997.7], [393.3, 997.7], [386.4, 998.4], [386.3, 1008.6], [386.4, 1040.8], [386.6, 1074.9], [386.9, 1104], [392.3, 1118.2]] });
        Object.assign(east, { w: 4.4, p: [[392.3, 1118.2], [396.9, 1104], [397.1, 1074.6], [397.2, 1050.2], [397.2, 1008.2], [396.5, 997.7]] });
      }
      t.ground('paved', rect(399, 1010, 405.9, 1082)); map.areas.push({ k: 'parking', p: [[405.2, 1012.5], [405.2, 1080.3], [400, 1080.3], [400, 1012.5]] });
      MIDDLE.forEach((y, i) => { const a = i ? (MIDDLE[i - 1] + y) / 2 : 1010.5, b = i < 7 ? (MIDDLE[i + 1] + y) / 2 : 1100; t.ground('bricks', rect(390.5, a, 394.6, y - 2.3)); t.ground('bricks', rect(390.5, y + 2.3, 394.6, b)); t.ground('mulch', rect(390.5, y - 2.3, 394.6, y + 2.3)); t.tree(392.6, y, i % 3 === 1 ? 'maple' : 'crab', 2.5 + (i % 3) * 0.2, 5.8 + (i % 2) * 0.7); });
      t.noTrees(388, 1005, 405.5, 1104); t.noThings(381, 1003, 399.5, 1108); t.noThings(376, 986, 412, 1008);
      // 13th Street has parking along both kerbs.
      for (const w of map.ways) if (w.n === 'North 13th Street' && w.p[0][1] === 1120.1 && w.p[w.p.length - 1][1] === 998.5) Object.assign(w, { w: 14.2, bays: true });
      t.noThings(505, 1096, 523, 1122); t.noThings(505, 988, 523, 1012); t.noThings(495, 1056, 509, 1082); t.noThings(130, 1100, 156, 1130); t.noThings(376, 1104, 404, 1132); t.noThings(255, 1100, 281, 1114);

      // Corners are concrete out to the kerb, with ramps; planting starts behind them.
      for (const r of [[371, 985.5, 412, 1000], [376, 1099, 388, 1112], [399.8, 1083, 409, 1112], [496, 1100.5, 508, 1113], [521, 1100, 530, 1115], [496, 984, 509, 992], [521, 984, 535, 992], [496, 1005, 508, 1013], [521, 1005, 530, 1013], [258, 1080, 278, 1112], [389.5, 1000, 396, 1010.6], [385, 1100.5, 400, 1113], [150, 1100, 160, 1113], [129, 1100, 136, 1113], [406, 1005, 412, 1013], [371, 1003.5, 382.6, 1011]]) t.ground('paved', rect(...r));
      t.ground('paved', rect(304, 945, 308.6, 971)); t.ground('paved', rect(488.5, 1064, 508, 1077)); t.ground('paved', rect(485, 1046, 501, 1056)); t.ground('paved', [[371, 1030], [382.4, 1030], [382.4, 1100], [370.2, 1100], [370.6, 1050]]);
      // Brick plaza north of the Lied Center, crossed by the pale diagonal walk.
      t.ground('bricks', [[339, 988], [369.6, 988], [371.8, 1003], [371.8, 1022], [357, 1008], [339, 991]]);
      // Brick edges and a brick band every 6 m along the 12th Street walk.
      for (const s of [-1, 1]) t.ground('bricks', [[393.6 + s * 3, 870], [393.2 + s * 3, 925], [393.1 + s * 3, 985], [393.1 + s * 2.6, 985], [393.2 + s * 2.6, 925], [393.6 + s * 2.6, 870]]);
      for (let y = 874; y < 984; y += 6) t.ground('bricks', rect(390.4, y, 396.1, y + 0.38));

      // Beds: mulch first, then what grows in it.
      const bed = (p, fill) => { t.ground('mulch', p); for (const f of fill) t.fillBed(...f); };
      bed([[377.4, 968.5], [389.6, 968.5], [389.8, 983.2], [377.4, 983.2]], [[381, 974.5, 389.4, 982.6, 'juniper', 1.5, 0.6], [378.2, 980.6, 381, 982.4, 'juniper', 0.9, 0.4]]);
      bed(rect(337.5, 979.5, 377.4, 983.2), [[340, 980, 376, 982, 'shrub', 0.55, 0.35, 1.7]]);
      bed([[397.2, 960], [402, 960], [402.4, 976], [408.6, 983.2], [397.2, 983.2]], [[399, 966, 402, 976, 'juniper', 1.1, 0.5], [400, 977, 407, 982.4, 'shrub', 0.8, 0.8, 1.9]]);
      bed(rect(476, 1108.7, 495.5, 1111.6), [[476.5, 1108.9, 495, 1111.4, 'flowers', 0.55, 0.45], [478, 1109.2, 494, 1111, 'prairie', 0.6, 0.7, 2.4]]);
      bed(rect(503, 1083, 507.2, 1099.5), [[503.3, 1083.4, 506.8, 1099, 'flowers', 0.55, 0.45], [503.6, 1084, 506.5, 1098.4, 'juniper', 0.9, 0.5, 2.6]]);
      bed([[485, 1096.5], [491, 1098], [497.6, 1103.6], [495.8, 1105.4], [483, 1105.2]], [[488, 1101.6, 495, 1104.6, 'juniper', 0.9, 0.5]]);
      bed(rect(372, 1107.9, 376, 1111.6), []); bed(rect(281, 1100.8, 331, 1104.8), [[288, 1101.4, 326, 1104.2, 'juniper', 1.1, 0.6, 3], [292, 1102, 330, 1104, 'shrub', 0.8, 1, 4.6]]);
      bed([[272.8, 1078], [284.6, 1078], [284.4, 1100], [276.6, 1100], [276.3, 1090]], [[279, 1080, 283.6, 1099, 'shrub', 0.9, 1.1, 2.5], [277.5, 1090, 282, 1099, 'juniper', 1.1, 0.5, 2.8]]);
      bed(rect(250.6, 1080.2, 259.6, 1103.4), [[256.6, 1082, 259, 1102, 'shrub', 0.6, 0.6, 3]]);
      bed([[150, 912], [158.6, 914], [159, 934], [150, 934]], [[151, 914, 158, 933, 'prairie', 0.55, 0.6, 1.7]]);
      bed(BED, [[309.8, 941, 317, 955, 'juniper', 0.95, 1.5, 1.7], [311, 963, 316.4, 966, 'juniper', 0.9, 1.45, 1.7], [309.8, 942, 317, 954, 'prairie', 0.6, 1.7, 3]]); bed([[296.5, 976], [301.6, 976], [305, 980.5], [317, 980.5], [317, 976], [305, 974.4], [301.4, 973], [298.6, 970]], [[298, 974, 301, 977, 'juniper', 0.9, 0.5], [305, 977, 316, 980, 'juniper', 1, 0.5]]);
      // Clipped yew: at Sheldon's foot, and the two long hedges that frame the lawn of Love Library.
      t.row([[341.5, 954], [362, 954]], 'yew', 0.55, 0.8); t.row([[367, 954], [372.8, 954]], 'yew', 0.55, 0.8);
      for (const x of [502, 529.6]) { t.row([[x, 931], [x, 980]], 'yew', 0.8, 1.15); t.solidLine([x, 931], [x, 980], 0.6); }
      t.noTrees(500, 926, 532, 991); t.noThings(503, 927, 529, 984);
      for (const x of [489.5, 541]) t.solidLine([x - 6, 983.2], [x + 5.6, 983.2], 0.3); t.solidLine([501.4, 983.2], [508.5, 983.2], 0.3); t.solidLine([522.6, 983.2], [529.8, 983.2], 0.3);
      // Low round shrubs in front of the Visitors Center.
      t.row([[490.2, 1079], [490.2, 1086]], 'yew', 0.6, 0.85, 1.7); t.row([[489.6, 1057.4], [489.6, 1062.4]], 'yew', 0.6, 0.85, 1.7);

      // Sheldon's terrace wall runs the whole way round, open where the paths cross it.
      map.marks = map.marks.filter((m) => !(m.k === 'wall' && ((m.x === 369 && m.y === 978) || (m.x === 375.8 && m.y === 972.6))));
      t.solidLine([337.4, 978.8], [376.2, 978.8]); t.solidLine([376.2, 967.6], [376.2, 978.8]); t.solidLine([379.6, 946.5], [379.6, 962.4]); t.solidLine([337.4, 972.2], [337.4, 978.8]); for (const [a, b] of WEST) t.solidLine([337.4, a], [337.4, b]);
      for (let i = 1; i < BED.length; i++) t.solidLine(BED[i - 1], BED[i]); t.solidLine(BED[BED.length - 1], BED[0]);
      // Things to bump into.
      for (const [x, y, r] of [[386.6, 989], [389.9, 989], [393.2, 989], [396.5, 989], [399.8, 989]].map((q) => [...q, 0.15])) t.solid(x, y, r);
      for (const [x, y] of [[382.4, 1111], [403, 1126.6], [506.2, 1111.8], [523.2, 1128.6], [152.2, 1111.8], [132.6, 1127.6], [276.4, 1110.6], [131.2, 1071], [153, 1071], [491.6, 1065], [491.6, 1074.6], [489.2, 1047.4], [489.2, 1056]]) t.solid(x, y, 0.4);
      for (const x of [259.8, 270, 275]) for (const y of [1034, 1038]) t.solid(x, y, 0.3);
      for (const y of [1065, 1067.5, 1070, 1072.5, 1075]) t.solid(375.4, y, 0.2);
      for (const y of [1058.8, 1063, 1077.4, 1080.8, 1084.2, 1087.6]) t.solid(487.6, y, 0.2);
      for (const [x, y] of BINS) t.solid(x, y, 0.35);
      for (const [x, y] of [[283, 936], [286.4, 938.6], [282.4, 940.4]]) t.solid(x, y, 0.6);

      // The walk between Manter and Hamilton is open: only a high footbridge crosses it, so it is drawn below and not kept as a building.
      map.buildings = map.buildings.filter((b) => !(b.o.length === 8 && b.o.every(([x, y]) => x > 319 && x < 329 && y > 788 && y < 791)));
      for (const w of map.ways) if (w.p.every(([x, y]) => x > 322 && x < 324 && y > 758 && y < 791)) w.w = w.k === 'steps' ? 5 : 3.6;
      for (const x of [320, 326.2]) t.solidLine([x, 760.4], [x, 765.4], 0.35);
      t.ground('paved', rect(320.4, 757.6, 325.8, 765.4)); t.ground('pebble', rect(325.3, 766.4, 328.6, 800)); t.ground('pebble', rect(319.4, 773, 320.9, 800));
      // Richards: a straight walk along the south side, from Stadium Drive to the door.
      t.way('path', 2.8, [[156.7, 826], [215.6, 826]]); t.noTrees(160, 823, 214, 829.8);
      // Stadium Drive: a narrow dark lane with cars nosed in on both sides. The service line is what lays out the stalls.
      const drive = map.ways.find((w) => w.n === 'Stadium Drive' && w.p[0][0] === 139.3);
      if (drive) {
        Object.assign(drive, { w: 6, tar: true }); t.way('service', 4, drive.p.filter(([, y]) => y > 765 && y < 878));
        for (const w of map.ways) if (w.k !== 'road') for (const p of w.p) if (p[0] > 136 && p[0] < 137.2 && p[1] > 807 && p[1] < 862) p[0] -= 2.6;
        for (const a of map.areas) if (a.k === 'parking' && a.p[0][0] === 138.5 && a.p[0][1] === 770.2) a.p = [[137.3, 770], [141.8, 765], [149.6, 765], [153.6, 770], [153.1, 877.5], [136.4, 877.5]];
      }
      // The small lot behind Manter, and the brick patio with granite blocks beside Brace.
      map.areas.push({ k: 'parking', p: [[275, 805], [297.4, 805], [297.4, 829.4], [287.4, 819.4], [278, 809.4]] }); for (const y of [808, 815, 822]) t.tree(300.6, y, 'crab', 1.8, 4.2);
      t.noTrees(248, 860, 275, 881); t.noThings(248, 860, 275, 881); t.ground('bricks', [[248.6, 871.6], [252, 867], [257, 864], [263, 863], [269, 864.4], [273.6, 868.4], [274.4, 873], [270, 878.4], [264, 879.8], [253, 875]]);
      bed([[250, 866], [256, 861.6], [263, 860], [270, 861.6], [275, 866], [273.6, 868.4], [269, 864.4], [263, 863], [257, 864], [252, 867]], [[256, 860.8, 270, 862.8, 'shrub', 0.6, 0.7, 2.2]]);
      for (const [x, y] of GRANITE) t.solid(x, y, 0.6);
      // The old line of 11th Street is a broad concrete walk that opens into the Lied Center's drive.
      t.ground('paved', [[263, 984], [272, 984], [272, 1050], [273, 1074.6], [278, 1080], [258, 1080], [258, 1058], [263, 1046]]);
      for (const [a, b] of [[1052.2, 1056], [1067.4, 1072.4]]) t.solidLine([272, a], [272, b], 0.6); t.solidLine([271.6, 1074], [271.6, 1076.6], 1);
      // Sheldon: one wide plaza and flight of steps on the east, a broad walk on the west, and gravel between the garden walks.
      t.noWays((w) => w.k === 'steps' && w.p.every(([x, y]) => y > 922 && y < 935 && ((x > 373 && x < 383) || (x > 337 && x < 341))));
      for (const y of [923.4, 928.2, 933.8]) t.way('path', 2.8, [[373.3, y], [382.2, y]]); for (const y of [922.4, 927.5, 933]) t.way('path', 2.8, [[337.5, y], [340.4, y]]);
      t.ground('paved', rect(373.3, 912, 390.4, 937)); t.ground('paved', rect(333.8, 910, 340.4, 946));
      t.ground('pebble', rect(325.5, 923.3, 333.7, 933.9)); t.fillBed(326.6, 924.4, 332.8, 933, 'shrub', 0.4, 0.45, 2.4);
      // The brick plaza: slatted benches in pairs, two bins, and gravel round the small trees. East of the front steps stands a dark open steel figure.
      for (const [x, y, d] of PLAZA) for (const e of [-0.6, 0.6]) t.solid(x + (d % 2 ? 0 : e), y + (d % 2 ? e : 0), 0.35); for (const [x, y] of SLATS) t.solid(x, y, 0.4); t.solid(384.6, 904.5, 0.8);
      for (const y of BOWLS) for (const d of [-1.2, 0, 1.2]) t.solid(381.5, y + d, 0.6);
    },

    looks() {
      const F = SC.FACADES, W = SC.WALL, S = 256, P = SC.punched, DARK = ['#5d7480', '#2c3d47', '#151f26'], TEAL = ['#6f949c', '#3c6470', '#203c48'], M = SC.LOOKS_MORE;
      const bands = (c) => { W.rect(c, PALE, 0, 0, S, 58); W.rect(c, '#b79d79', 0, 57, S, 2); W.rect(c, '#bda37f', 0, S - 2, S, 2); };
      Object.assign(F, {
        // Lied Center: smooth tan blocks with a paler band at every level, blank, in ribbons of glass, or with one window a floor.
        artswest_lied: { map: TAN, bay: 9, floor: 3.4, wall: W.smooth(TAN, 0), draw: bands },
        artswest_liedglass: { map: TAN, bay: 5.4, floor: 3.4, wall: W.smooth(TAN, 0), draw(c) { bands(c); W.win(c, 0, 84, S, 128, { c: 4, r: 1, frame: '#26343a', edge: 0, bar: 5, glass: TEAL }); } },
        artswest_liedbase: { map: '#a8906f', bay: 6, floor: 3.4, wall: W.smooth('#a8906f', 0), draw(c) { W.win(c, 0, 40, S, 216, { c: 4, r: 1, frame: '#2a2522', edge: 0, glass: DARK }); } },
        // Sheldon: white travertine set back behind a row of arches, with tall dark glass in the middle three.
        artswest_vault: { map: '#c9bfae', bay: 5.5, fit: true, wall: W.stone('#c9bfae', 32), draw() {} },
        artswest_vaultglass: { map: '#c9bfae', bay: 5.5, fit: true, wall: W.stone('#c9bfae', 32), draw(c) { W.win(c, 0, 20, S, 236, { c: 4, r: 4, frame: '#2b2622', edge: 2, glass: DARK }); } },
        // Westbrook: dark metal in narrow upright panels, and the long blank tan wall of the old building.
        artswest_metal: { map: '#4c4f55', bay: 4.8, floor: 5.4, wall(c) { W.smooth('#4c4f55', 0)(c); for (let x = 0; x < S; x += 32) { W.rect(c, '#3a3c42', x, 0, 2, S); W.rect(c, '#595c63', x + 2, 0, 1.5, S); } }, draw(c) { W.rect(c, '#454346', 0, 0, S, 3); } },
        artswest_slot: { map: '#3a3f44', bay: 3.4, floor: 4.6, wall: W.smooth('#2c2f32', 0), draw(c) { W.win(c, 0, 0, S, S, { c: 2, r: 2, frame: '#26292c', edge: 0, bar: 6, glass: ['#7d97a5', '#3d5563', '#1c2a33'] }); W.rect(c, '#2a2d30', 0, 236, S, 20); } },
        // Hamilton's end: concrete fins the full height with a dark slot between them, and plain pebbled concrete round the corner.
        artswest_fins: { map: '#cbc4b5', bay: 2.6, floor: 11, wall: W.smooth('#cbc4b5', 0), draw(c) { W.rect(c, '#2c2f31', 112, 0, 70, S); W.rect(c, '#4a5055', 118, 90, 58, 60); W.rect(c, '#9d978a', 98, 0, 14, S); W.rect(c, '#ded8ca', 182, 0, 8, S); } },
        artswest_pebble: { map: '#bdb4a3', bay: 7, floor: 5.5, wall: W.smooth('#bdb4a3', 0), draw(c) { const r = SC.rng(8); for (let i = 0; i < 900; i++) W.rect(c, i % 2 ? 'rgba(96,86,70,.25)' : 'rgba(240,232,214,.25)', r() * S, r() * S, 3, 3); W.rect(c, '#988f7e', 0, 0, 3, S); W.rect(c, '#988f7e', 0, 0, S, 3); } },
        artswest_tanwall: { map: '#c6aa84', bay: 8, floor: 4, wall: W.brick('#c6aa84', '#d8c5a4'), draw() {} },
        // Temple: brown mottled brick, wide single windows with a stone sill, and a grooved white basement.
        artswest_temple: { map: '#7a5a4d', bay: 4.3, floor: 4.4, wall: W.brick('#7a5a4d', '#9f8676'), draw(c) { W.win(c, 52, 62, 152, 136, { c: 1, r: 2, frame: '#3a322c', glass: DARK }); W.rect(c, '#d6cab2', 40, 198, 176, 10); W.rect(c, '#9a6a56', 46, 48, 164, 14); W.rect(c, '#d6cab2', 116, 44, 24, 19); } },
        artswest_groove: { map: '#ded5c2', bay: 4.3, floor: 2.6, wall(c) { W.rect(c, '#ded5c2', 0, 0, S, S); for (let y = 0; y < S; y += 51) W.rect(c, '#a99d86', 0, y, S, 6); }, draw(c) { W.win(c, 60, 66, 136, 112, { c: 3, r: 1, frame: '#3a322c', glass: DARK }); } },
        artswest_cube: { map: '#957060', bay: 8, floor: 4, wall: W.brick('#957060', '#a88a78'), draw() {} },
        // Visitors Center: orange-pink brick, tall narrow windows, and the glazed ground floor under the pergola.
        artswest_blush: P('#b3775e', 6, 4, { blank: true }), artswest_visitor: P('#b3775e', 3.6, 3.9, { w: 1.5, h: 2.4, y: 0.7, c: 2, r: 3, frame: '#dfe6e0', glass: TEAL }),
        artswest_link: { map: '#b3775e', bay: 4.4, floor: 4.4, wall: W.brick('#b3775e'), draw(c) { W.win(c, 34, 84, 188, 150, { c: 5, r: 3, frame: '#dfe6e0', glass: TEAL }); W.rect(c, '#d8cdb8', 0, 0, S, 12); } },
        artswest_yard: P('#8a5a48', 5, 2.2, { blank: true }),
      });
      const L = M['Lied Center for Performing Arts'], lied = (at, h, o = {}) => ({ at, k: 'artswest_lied', h, trim: null, rf: '#e4e1d8', ...o });
      M['Lied Center for Performing Arts'] = { ...L, k: 'artswest_lied', h: 14, trim: null, rf: '#e4e1d8', sides: null, add: [], zones: [
        lied([296, 1055, 326, 1088], 25), lied([319, 1050, 342, 1107], 21.5), lied([342, 1046, 372, 1107], 14, { g: 'artswest_liedbase', sides: { e: ['artswest_liedglass', 0, 0.36] } }),
        lied([342, 1038, 372, 1046], 11, { k: 'artswest_liedglass' }), lied([319, 1030, 372, 1038], 7.4, { k: 'artswest_liedglass' }), lied([319, 1004, 354, 1030], 4.6, { k: 'pavilion', trim: '#8a8c8c', rf: '#7a7c7e' }), lied([270, 1048, 286, 1077], 10.5)] };
      const fin = { n: ['artswest_vault', 0, 1], s: ['artswest_vault', 0, 1] };
      M['Sheldon Museum of Art'] = { ...M['Sheldon Museum of Art'], k: 'artswest_vault', h: 14, trim: '#cdc3b1', rf: '#eceae4', sides: { ...fin, e: ['artswest_vaultglass', 0.333, 0.667], w: ['artswest_vaultglass', 0.333, 0.667] } };
      const N = M['Westbrook Music Building']; M['Westbrook Music Building'] = { ...N, k: 'artswest_metal', h: 7, trim: '#3a3b3f', add: [['patch', 'n', 'artswest_slot', 0.71, 0.76, 0.6, 5.4, 0.1], ['patch', 'n', 'artswest_slot', 0.8, 0.85, 0.6, 5.4, 0.1]], zones: N.zones.map((z, i) => ({ ...z, k: 'artswest_metal', g: 'artswest_metal', trim: '#3a3b3f',
        // A tall slot of glass lights the stair between the two halves, and the ground floor is cut back behind columns at each end.
        add: [[['patch', 'w', 'porchglass', 0.1, 0.92, 0, 4.2, 0.13], ['portico', 'w', { n: 4, w: 19, at: 0.5, r: 0.28, y0: 0, y1: 4.2, out: 0.9, beam: 0.4, col: '#6d7076' }]], [['patch', 'w', 'artswest_slot', 0.115, 0.19, 0, 14.6, 0.14]], [['patch', 'w', 'porchglass', 0.08, 1, 0, 4.2, 0.13], ['patch', 's', 'porchglass', 0, 0.7, 0, 4.2, 0.13], ['portico', 'w', { n: 4, w: 18, at: 0.55, r: 0.28, y0: 0, y1: 4.2, out: 0.9, beam: 0.4, col: '#6d7076' }]]][i] })) };
      // Kimball after its rebuilding: tan brick, a tall bay of glass on the north, and dark folded metal over it.
      const HH = M['Hamilton Hall']; M['Hamilton Hall'] = { ...HH, zones: HH.zones.map((z) => ({ ...z, k: 'artswest_fins', sides: { n: ['artswest_pebble', 0, 1] } })) };
      const V = M['Temple Building'], old = V.zones[0], brick = { trim: null, rf: '#8f8b84' };
      M['Temple Building'] = { ...V, k: 'artswest_temple', g: 'artswest_groove', h: 15, trim: '#d8cdb8', zones: [
        { ...old, at: [410, 1010, 424.5, 1064], k: 'artswest_temple', g: 'artswest_groove', trim: '#d8cdb8', add: [['portico', 'w', { n: 6, w: 17, at: 0.62, r: 0.6, y0: 2, y1: 11.4, out: 2.6, beam: 1.5, col: '#e2d8c4', steps: 8, sw: 8 }], ['plate', 'w', 0, 1, 12.6, 13.2, 0.5, '#d8cdb8'], ['plate', 'n', 0, 1, 12.6, 13.2, 0.5, '#d8cdb8'], ['plate', 'w', 0.4, 0.84, 15.6, 17.2, 0.5, '#d8cdb8']] },
        { at: [424.5, 1036, 464.3, 1068], k: 'artswest_cube', h: 16.5, trim: null, rf: '#8f8b84', add: [['plate', 's', 0.42, 0.45, 9.4, 10.5, 0.06, '#2b3338'], ['plate', 's', 0.62, 0.65, 9.4, 10.5, 0.06, '#2b3338'], ['plate', 's', 0.62, 0.65, 5.4, 6.5, 0.06, '#2b3338']] },
        { at: [464.3, 1010, 497, 1046], k: 'artswest_visitor', h: 8, ...brick }, { at: [464.3, 1046, 497, 1062], k: 'artswest_visitor', h: 7.6, trim: '#c9bfae', rf: '#8f8b84' },
        { at: [459, 1062, 497, 1079], k: 'artswest_blush', h: 9, ...brick }, { at: [459, 1079, 497, 1088], k: 'artswest_link', h: 4.6, trim: '#c9bfae', rf: '#8f8b84' }, { at: [459, 1088, 497, 1104], k: 'artswest_blush', h: 7.2, ...brick }] };
      M['Kimball Recital Hall'] = { ...M['Kimball Recital Hall'], k: 'artswest_tanwall', g: 'artswest_tanwall', h: 11, trim: '#e2d8c4', rf: '#8b8780', add: [['patch', 'n', 'artswest_slot', 0.08, 0.92, 0, 7.6, 0.4, '#3a3b3f'], ['patch', 'n', 'artswest_metal', 0.02, 0.98, 7.6, 12.2, 0.9, '#4a4c52'], ['canopy', 'n', { at: 0.5, w: 12, out: 2.2, y: 3.5, th: 0.25, col: '#3a3b3f' }]] };
      // The brick service yard beside Richards Hall.
      for (const y of [776, 801]) SC.LOOKS_AT.city.push([162.5, y, { k: 'artswest_yard', h: 2.3, trim: null, rf: '#77706a' }]);
    },

    build(k) {
      const { G, land } = k, A = k.at, { box, rod } = k, H = land.height, D = (x, y, dir, parts, lift) => k.add(parts, x, y, dir, lift);
      const base = (n) => { const b = k.map.buildings.find((q) => q.n === n), d = k.map.dests.find((q) => q.n === n); if (b.sill) return b.sill; if (d) return H(d.x, d.y); const hs = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [H(...a), H((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; }); return Math.min(...hs) * 0.6 + (hs.reduce((q, p) => q + p) / hs.length) * 0.4; };
      // Triangles given in map places and heights above a building's floor.
      const mesh = (tris) => { const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(tris.flat(2), 3)); g.computeVertexNormals(); return g; };
      const quad = (a, b, c, d) => [[a, b, c], [a, c, d]];
      const place = (parts, x, y, floor) => k.add(parts, x, y, 0, floor - H(x, y));
      // An upright solid on any outline. p is measured from x, y.
      const solid = (p, y0, y1) => { const t = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; t.push(...quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]])); }); for (const f of G.ShapeUtils.triangulateShape(p.map((q) => new G.Vector2(...q)), [])) for (const y of [y0, y1]) t.push(f.map((i) => [p[i][0], y, p[i][1]])); return mesh(t); };
      // A shallow curved roof running east to west from x0 to x1, over y0 to y1, with a wall filling the curve at the given places.
      const vault = (x0, x1, y0, y1, low, top, floor, ends = [], n = 12, [skin, side] = ['#d9dcda', '#a56f59']) => {
        const m = (y0 + y1) / 2, r = (y1 - y0) / 2, up = (y) => low + (top - low) * (1 - ((y - m) / r) ** 2), t = [], e = [], f = [], rim = [];
        for (let i = 0; i < n; i++) { const a = y0 + ((y1 - y0) * i) / n, b = y0 + ((y1 - y0) * (i + 1)) / n, [p, q] = [up(a), up(b)], [u, v] = [a - m, b - m]; t.push(...quad([0, p, u], [0, q, v], [x1 - x0, q, v], [x1 - x0, p, u])); e.push(...quad([0, p - 0.55, u], [0, q - 0.55, v], [x1 - x0, q - 0.55, v], [x1 - x0, p - 0.55, u])); for (const x of [0, x1 - x0]) rim.push(...quad([x, p, u], [x, q, v], [x, q - 0.55, v], [x, p - 0.55, u])); }
        for (const s of [0, n]) { const y = s ? y1 : y0, p = up(y); e.push(...quad([0, p, y - m], [x1 - x0, p, y - m], [x1 - x0, p - 0.55, y - m], [0, p - 0.55, y - m])); }
        for (const [x, a, b, h0] of ends) for (let i = 0; i < n; i++) { const u = a + ((b - a) * i) / n, v = a + ((b - a) * (i + 1)) / n; f.push(...quad([x - x0, h0, u - m], [x - x0, h0, v - m], [x - x0, Math.max(h0, up(v) - 0.5), v - m], [x - x0, Math.max(h0, up(u) - 0.5), u - m])); }
        place([[mesh(t), skin], [mesh(e), '#7d8683'], [mesh(rim), '#b4bbb7'], ...(f.length ? [[mesh(f), side]] : [])], x0, m, floor);
      };

      // Lied Center: the upper floors lean out over the entrance and the cut corner, banded like the rest.
      const lb = base('Lied Center for Performing Arts'), front = [[370.9, 1066], [370.9, 1083.6], [362.6, 1092.6], [356.2, 1093.2], [348.6, 1101.4], [333.8, 1100.9], [343, 1086], [360, 1066]].map(([x, y]) => [x - 362, y - 1090]);
      const grow = (p, d) => p.map(([x, y], i) => (i < 6 ? [x + d * (i < 3 ? 1 : 0.6), y + d] : [x, y]));
      place([[solid(front, 3.7, 14.1), TAN], ...[4.4, 7.8, 11.2].map((y) => [solid(grow(front, 0.03), y, y + 0.75), PALE]), [solid(grow(front, 0.05), 3.6, 3.7), '#6f5f4b'], [solid(grow(front, 0.12), 14.1, 14.25), '#e4e1d8'],
        ...[5.6, 9, 12.2].map((y) => [box(0.1, 1.6, 2.2), '#37535c', A(8.95, y, -21.4)]), ...[5.6, 9, 12.2].map((y) => [box(0.12, 1.6, 2.2), '#37535c', A(-12.05, y, 9.7, 0, -0.833, 0)])], 362, 1090, lb);
      place([[box(1.6, 1.5, 15), '#191817', A(0.8, 0, 0)], [box(1.4, 0.8, 15), '#e4e0d6', A(0.6, -1.2, 0)], ...Array.from({ length: 12 }, (_, i) => [new G.ConeGeometry(0.42, 0.8, 3), i % 2 ? '#c23b30' : '#55595b', A(1.32, -1.2, -6.9 + i * 1.25, 0, 0, i % 2 ? PI : 0)]), ...[-5, -2.5, 0, 2.5, 5].map((z) => [rod(0.16, 0.16, 1, 8), '#2a2826', A(5, -4.6, z)])], 370.4, 1070, lb + 5.2);
      const sign = (c, w, h, big, small) => { c.textAlign = 'center'; c.fillStyle = '#4a4038'; c.font = '700 92px Arial'; c.fillText(big, w / 2, h * 0.5, w - 20); c.font = '700 50px Arial'; c.fillText(small, w / 2, h * 0.86, w - 20); };
      k.panel((c, w, h) => { c.fillStyle = TAN; c.fillRect(0, 0, w, h); sign(c, w, h, 'LIED CENTER', 'FOR PERFORMING ARTS'); }, 1024, 180, 9.2, 1.62, 366.95, 1088.3, lb + 6.45 - H(366.95, 1088.3), 0.745);
      k.panel((c, w, h) => { c.fillStyle = '#191817'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff4a38'; c.font = '700 60px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LIED CENTER', w / 2, h / 2 + 4); }, 1024, 96, 14.6, 1.36, 372.04, 1070, lb + 5.2 - H(372.04, 1070), 0, { glow: true });
      // Two banners on the high south wall.
      for (const [y, a, b] of [[14.6, '#1d3f7c', '#eef1f4'], [9.6, '#2f6fc4', '#d8e6f4']]) k.panel((c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; c.fillRect(0, h - 26, w, 8); }, 512, 256, 6.6, 4.2, 331.6, 1102.6, lb + y + 1.5 - H(331.6, 1102.6), 0.686);
      // The loading bay on the west side: a deep lintel on two thick walls, a steel door in the shade, and a metal screen for the bins.
      place([[box(1.7, 5.8, 20.4), TAN, A(-0.4, 7.4, 0)], [box(1.74, 0.75, 20.44), PALE, A(-0.4, 8.4, 0)], [box(1.7, 5, 3.9), TAN, A(-0.4, 2, -8.2)], [box(1.7, 5, 5), TAN, A(-0.4, 2, 7.7)], [box(0.12, 4.4, 11.4), '#5b4f41', A(0.02, 2.2, -0.6)], [box(0.1, 3.3, 4), '#a9adab', A(-0.1, 1.75, -2.6)], ...[0.9, 1.7, 2.5].map((y) => [box(0.12, 0.05, 4), '#7f8483', A(-0.12, y, -2.6)]), [box(0.1, 2.2, 1.1), '#6d665c', A(-0.1, 1.1, 2.6)]], 272.95, 1062.2, lb);
      D(271.6, 1075.3, 0, [[box(2.2, 2, 3.6), '#8b9092', A(0, 1, 0)], [box(2.3, 0.08, 3.7), '#6f7476', A(0, 2.02, 0)]]);

      // The footbridge from Manter to Hamilton: a concrete span with cut corners underneath and a band of brown glass, high above the walk.
      D(324, 789.5, 0, [[solid([[-4.9, 8.2], [-4.9, 13.8], [4.9, 13.8], [4.9, 8.2], [3.4, 9.7], [-3.4, 9.7]], -1.05, 1.05), '#d6cfc0', A(0, 0, 0, -PI / 2, 0, 0)], ...[-1, 1].flatMap((q) => [[box(9.4, 2.1, 0.06), '#4d3b30', A(0, 12, q * 1.07)], ...[-3.6, -1.8, 0, 1.8, 3.6].map((x) => [box(0.14, 2.1, 0.1), '#2a221d', A(x, 12, q * 1.09)])])]);
      for (const x of [320, 326.2]) { k.wall([[x, 760.4], [x, 765.4]], 1.7, 0.6, '#cfc7b7'); k.wall([[x, 760.4], [x, 765.4]], 2.55, 0.05, IRON, { y0: 2.48 }); D(x, 762.9, 0, [-2.4, -0.8, 0.8, 2.4].map((y) => [box(0.05, 0.9, 0.05), IRON, A(0, 2.1, y)])); }
      // Manter's north end: the bottom storey is blank concrete panels. The way in is round the corner, on the walk.
      const mb = base('Manter Hall'); place([...[[-9.1, -2.1], [-2.1, 2.1], [2.1, 9]].flatMap(([a, b]) => [[box(b - a, 5.4, 0.2), '#bcb3a2', A((a + b) / 2, 2.2, 0)], ...[1, 2].map((i) => [box(0.05, 5.3, 0.22), '#8f8675', A(a + ((b - a) * i) / 3, 2.2, -0.01)])]), [box(18.6, 0.5, 0.9), '#cfc6b4', A(0, 5.1, -0.3)]], 310.2, 760.02, mb);
      // Granite blocks on the brick patio by Brace.
      for (const [x, y, a] of GRANITE) D(x, y, a, [[box(1.9, 0.75, 0.9), '#b9b1a8', A(0, 0.3, 0)]]);

      // Sheldon's own walls are in area-icons2.js. Here are the planters, terrace walls and signs round it.
      for (const y of BOWLS) D(381.5, y, 0, [[box(0.9, 0.35, 2.6), '#cfc6b6', A(0, 0.17, 0)], [box(1.4, 0.35, 3.6), '#ddd5c6', A(0, 0.52, 0)], [box(1.2, 0.06, 3.4), MULCH, A(0, 0.7, 0)]]);
      k.wall([[337.4, 972.2], [337.4, 978.8], [376.2, 978.8], [376.2, 967.6]], 1.32, 0.42, TRAV); k.wall([[379.6, 962.4], [379.6, 946.5]], 1.32, 0.42, TRAV);
      for (const [a, b] of WEST) k.wall([[337.4, a], [337.4, b]], 1.32, 0.42, TRAV);
      for (const y of [0.42, 0.86]) k.wall([[337.4, 978.8], [376.2, 978.8], [376.2, 967.6]], y + 0.018, 0.44, '#c9bfad', { y0: y });
      k.panel((c, w, h) => { c.fillStyle = '#5d605f'; c.fillRect(0, 0, w, h); c.fillStyle = '#f1efe8'; c.font = '600 44px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SHELDON MUSEUM OF ART', w / 2, h / 2 + 2, w - 40); }, 768, 96, 3.6, 0.44, 371.4, 979.04, 0.98, PI / 2);
      k.panel((c, w, h) => { c.fillStyle = '#1b1b1c'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9c9a4'; c.fillRect(16, 16, w - 32, h - 32); c.fillStyle = '#8c2f2a'; c.fillRect(16, 16, w - 32, h * 0.4); }, 128, 96, 1.1, 0.8, 376.44, 973.4, 0.86, 0);

      // The raised bed and the big blue ceramic head in it.
      k.wall([...BED, BED[0]], 1.1, 0.36, '#a89c8b'); const gb = H(313, 955);
      place([[solid(BED.map(([x, y]) => [x - 313, y - 955]), 0.7, 0.92), MULCH]], 313, 955, gb);
      const BLUE = '#1f35a4', NAVY = '#16246e', SKY = '#3450c0';
      k.add([[box(1.5, 0.14, 1.5), '#9aa0a4', A(0, 1.9, 0)], ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [box(0.13, 1, 0.13), '#9aa0a4', A(a * 0.62, 1.4, b * 0.62)]), [k.ball(0.95, 18), BLUE, A(0, 3.02, 0, 0, 0, 0, 0.96, 1.14, 0.84)], [box(0.3, 0.62, 0.24), SKY, A(0.93, 3.02, 0, 0, 0, 0.16)], [k.ball(0.18, 8), BLUE, A(0.97, 2.82, 0, 0, 0, 0, 0.8, 0.7, 1.1)], [box(0.12, 0.09, 0.5), NAVY, A(0.84, 2.5, 0)], ...[-1, 1].flatMap((s) => [[k.ball(0.15, 8), NAVY, A(0.82, 3.24, s * 0.32, 0, 0, 0, 0.5, 0.5, 1.2)], [box(0.12, 0.08, 0.44), SKY, A(0.8, 3.44, s * 0.32)], [k.ball(0.24, 8), NAVY, A(0.02, 3.04, s * 0.8, 0, 0, 0, 0.7, 1.2, 0.35)]])], 313, 959, 2.0, gb - H(313, 959));
      for (const [x, y, a] of [[283, 936, 0.3], [286.4, 938.6, 1.4], [282.4, 940.4, 0.8]]) D(x, y, a, [[box(0.7, 0.5, 1.5), '#d9d6cf', A(0, 0.22, 0)]]);

      // Westbrook: each window sits in the crease of a wall that folds out to one side of it, then the other.
      const wb = base('Westbrook Music Building'), fold = (x, y, dir, rows) => { const lit = [], dim = [], glass = [], edge = []; for (const [y0, h, list, w] of rows) for (const [a, s] of list) {
        const L = a - s * w * 0.5, C = a + s * w * 0.12, E = a + s * w * 0.42, y1 = y0 + h, d = 0.3; const P = (o, yy, z) => [o, yy, z];
        lit.push([P(0.02, y0 + h * 0.08, L), P(d, y0, C), P(d * 0.45, y1, C)], [P(0.02, y0 + h * 0.08, L), P(d * 0.45, y1, C), P(0.02, y1 - h * 0.05, L + s * w * 0.18)]);
        dim.push([P(d, y0, C), P(0.02, y0, C), P(d * 0.45, y1, C)], [P(0.02, y0, C), P(0.02, y1, C), P(d * 0.45, y1, C)], [P(0.02, y0 + h * 0.08, L), P(d, y0, C), P(0.02, y0, C)]);
        glass.push(...quad(P(0.05, y0 + 0.12, C), P(0.05, y0 + 0.12, E), P(0.05, y1 - 0.1, E), P(0.05, y1 - 0.1, C))); edge.push(...quad(P(0.03, y0, E), P(0.03, y0, E + s * 0.14), P(0.34, y1, E + s * 0.14), P(0.34, y1, E)), ...quad(P(0.03, y1, C), P(0.03, y1, E + s * 0.14), P(0.34, y1, E + s * 0.14), P(0.24, y1, C))); }
        k.add([[mesh(lit), '#54575e'], [mesh(dim), '#33353a'], [mesh(glass), '#1d2a35'], [mesh(edge), '#595c63']], x, y, dir, wb - H(x, y)); };
      const row = (n, gap, off = 0, flip = 0) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * gap + off, (i + flip) % 2 ? 1 : -1]);
      // Three storeys, each shifted along from the one below; none where the glass stair or the open ground floor is.
      const three = (n, gap, low, skip = () => false) => [[11, 3.7, row(n, gap).filter((q) => !skip(q[0])), 2.3], [6.4, 3.7, row(n - 1, gap, 0, 1).filter((q) => !skip(q[0])), 2.3], [1.5, 3.9, row(n, gap, gap * 0.3).filter((q) => !skip(q[0]) && low(q[0])), 2.3]];
      fold(174, 1091.75, PI / 2, three(6, 3.7, (a) => a < -20)); fold(185.6, 1073, 0, three(9, 4, (a) => Math.abs(a) < 15));
      fold(162.45, 1041.5, PI + 0.004, three(25, 3.9, (a) => a > -27 && a < 24, (a) => Math.abs(a - 16.6) < 3.4 || Math.abs(a) > 48));
      // Kimball's hall rises behind the front as a faceted silver shell; a grey box of plant stands on the west lawn.
      const kb = base('Kimball Recital Hall'); vault(290.4, 313, 1013, 1046, 11.2, 17.2, kb, [[290.8, 1013.4, 1045.6, 10.8], [312.6, 1013.4, 1045.6, 10.8]], 6, ['#b3b9bd', '#8d9498']);
      for (const [x, w, c] of [[297.6, 3.4, '#72757b'], [301.4, 2.6, '#63666c'], [304.4, 2, '#7d8086'], [306.8, 3.8, '#6a6d73']]) place([[mesh([[[0, 7.9, 0], [w, 8.3, 0], [w * 0.4, 11.9, -0.22]], [[0, 7.9, 0], [w * 0.4, 11.9, -0.22], [0.02, 11.9, 0]]]), c]], x, 1007.3, kb);
      k.panel((c, w, h) => { c.fillStyle = '#eeeae0'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3b3f'; c.font = '600 62px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GLENN KORFF SCHOOL OF MUSIC', w / 2, h / 2 + 3, w - 40); }, 1024, 80, 9.6, 0.56, 267.4, 1033.72, 4.02, -PI / 2);
      // The white open frame over the walk between old Westbrook and Kimball.
      D(267.4, 1036, 0, [[box(17, 0.6, 0.5), '#eeeae0', A(0, 4, -2)], [box(17, 0.6, 0.5), '#eeeae0', A(0, 4, 2)], ...[-7.6, 2.6, 7.6].flatMap((x) => [-2, 2].map((z) => [box(0.45, 4, 0.45), '#e6e1d6', A(x, 2, z)])), ...[-8, -5, -2, 1, 4, 7.6].map((x) => [box(0.35, 0.35, 4.4), '#eeeae0', A(x, 4.1, 0)])]);

      // Visitors Center: three curved silver roofs over orange-pink brick, a smaller curve on columns at each door.
      const vb = base('Temple Building');
      vault(462, 490.4, 1060.6, 1080.4, 8.7, 13.8, vb, [[488.25, 1064.1, 1075.6, 8.9], [484.7, 1061.5, 1079.5, 8.4], [463.2, 1062, 1079.4, 8.9]]); vault(474, 491.4, 1085.8, 1103, 7, 9.8, vb, [[487.6, 1090.4, 1099, 7.2], [475.6, 1088.2, 1096, 7.2]]); vault(466, 494, 1011.6, 1046.6, 8, 10.6, vb, [[485.6, 1014, 1045, 7.6], [466.5, 1014, 1045, 7.6]]);
      vault(487.5, 492.6, 1063.6, 1076, 7.6, 9.6, vb); vault(484.6, 490.4, 1045.2, 1058.4, 4.3, 6, vb);
      const col = (x, y, h, rr = 0.5) => place([[rod(rr, rr, h, 14), '#c4bdb0', A(0, h / 2, 0)]], x, y, vb); col(491.6, 1065, 7.8); col(491.6, 1074.6, 7.8); col(489.2, 1047.4, 4.5, 0.36); col(489.2, 1056, 4.5, 0.36);
      k.panel((c, w, h) => { c.fillStyle = '#7f9c94'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.2); c.quadraticCurveTo(w / 2, -h * 0.16, w, h * 0.2); c.lineTo(w, h); c.fill(); c.save(); c.clip(); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#9dbcb6'); g.addColorStop(0.5, '#527a78'); g.addColorStop(1, '#34524f'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#eef0ec'; for (let i = 0; i <= 5; i++) c.fillRect((i * w) / 5 - 4, 0, 8, h); for (let j = 1; j < 7; j++) c.fillRect(0, (j * h) / 7 - 3, w, 6); c.fillStyle = '#b3775e'; c.fillRect(0, h * 0.42, w, 12); c.fillRect(0, h * 0.62, w, 12); c.fillStyle = '#ffffff'; c.font = '700 40px Arial'; c.textAlign = 'center'; c.fillText('VAN BRUNT', w / 2, h * 0.52); c.font = '700 54px Arial'; c.fillText('VISITORS CENTER', w / 2, h * 0.605, w - 16); c.restore(); }, 512, 560, 8.2, 8.9, 488.4, 1069.8, vb + 4.45 - H(488.4, 1069.8), 0, { clear: true });
      k.panel((c, w, h) => { c.fillStyle = '#3f6462'; c.fillRect(0, 0, w, h); c.fillStyle = '#eef0ec'; for (let i = 0; i <= 5; i++) c.fillRect((i * w) / 5 - 3, 0, 6, h); for (const y of [0, 0.3, 0.98]) c.fillRect(0, y * h, w, 6); }, 384, 256, 6.6, 4.2, 485.3, 1051.6, vb + 2.1 - H(485.3, 1051.6), 0);
      const perg = (y0, y1) => { const L = y1 - y0, p = [[box(0.18, 0.3, L), '#7d8683', A(-1.2, 3.3, 0)], [box(0.18, 0.3, L), '#7d8683', A(1, 3.3, 0)]]; for (let z = -L / 2 + 0.3; z < L / 2; z += 0.75) p.push([box(3, 0.16, 0.12), '#8f9895', A(-0.1, 3.52, z)]); for (let z = -L / 2 + 0.4; z <= L / 2; z += (L - 0.8) / Math.max(1, Math.round(L / 4))) p.push([rod(0.16, 0.16, 3.2, 8), '#c4bdb0', A(1, 1.6, z)]); place(p, 486.6, (y0 + y1) / 2, vb); };
      perg(1077, 1088); perg(1058.4, 1063.4);

      // 12th Street: kerbs round the planted middle, and a meter at every second stall.
      for (const x of [390.4, 394.6]) k.wall(Array.from({ length: 19 }, (_, i) => [x, 1010.5 + (i * 89.5) / 18]), 0.14, 0.2, '#cfc7b7'); // Short lengths, so the kerb follows the slope. for (const y of [1010.5, 1100]) k.wall([[390.4, y], [394.6, y]], 0.14, 0.2, '#cfc7b7');
      const meter = (x, y) => D(x, y, 0, [[rod(0.03, 0.03, 1.2, 6), '#7d8488', A(0, 0.6, 0)], [box(0.13, 0.3, 0.17), '#2f5f9e', A(0, 1.32, 0)]]); for (let y = 1016; y < 1080; y += 5.5) meter(405.95, y); for (let y = 1016; y < 1094; y += 11) { meter(507.1, y); meter(522, y); }
      for (const x of [386.6, 389.9, 393.2, 396.5, 399.8]) D(x, 989, 0, [[rod(0.13, 0.15, 1, 10), '#2e2a27', A(0, 0.5, 0)], [k.ball(0.13, 8), '#2e2a27', A(0, 1, 0)]]);
      // Iron fences and gate posts at the foot of Love Library's lawn.
      const fence = (x0, x1, y) => { const p = [0.25, 1.05].map((h) => [box(x1 - x0, 0.05, 0.05), IRON, A((x1 - x0) / 2, h, 0)]); for (let x = 0; x <= x1 - x0; x += 0.26) p.push([box(0.028, 1.15, 0.028), IRON, A(x, 0.6, 0)]); for (const x of [0, x1 - x0]) p.push([box(0.14, 1.5, 0.14), IRON, A(x, 0.75, 0)], [k.ball(0.11, 6), IRON, A(x, 1.56, 0)]); D(x0, y, 0, p); };
      fence(483.5, 495.1, 983.2); fence(501.4, 508.5, 983.2); fence(522.6, 529.8, 983.2); fence(535.6, 546.6, 983.2);

      // Signals: a grey pole with a curved lamp arm, and a long arm of black heads over the street.
      const lamp = (z, y, x = 0) => [[box(0.05, 1.3, 0.62), '#15171a', A(x, y, z)], [box(0.26, 1.08, 0.36), '#1b1d1f', A(x + 0.12, y, z)], ...[['#7a1f1a', 0.34], ['#6d5518', 0], ['#2fd07a', -0.34]].map(([c, h]) => [rod(0.125, 0.125, 0.05, 8), c, A(x + 0.27, y + h, z, 0, 0, PI / 2)])];
      const signal = (x, y, dir, len, heads, light, facing) => { const p = [[rod(0.11, 0.19, 9.2, 10), STEEL, A(0, 4.6, 0)], [rod(0.3, 0.32, 0.4, 10), '#a7a196', A(0, 0.15, 0)], [rod(0.07, 0.12, len, 8), STEEL, A(len / 2, 6.1, 0, 0, 0, PI / 2 + 0.03)], ...Array.from({ length: 6 }, (_, i) => [box(0.75, 0.09, 0.09), STEEL, A(light * (0.3 + i * 0.56), 9.1 + Math.sin((i / 5) * 1.4) * 1.05, 0, 0, 0, light * (0.62 - i * 0.12))]), [box(1, 0.14, 0.34), '#c9cdce', A(light * 3.7, 10.2, 0)], [box(0.3, 0.44, 0.3), '#1b1d1f', A(0.3, 2.7, 0)]];
        for (let i = 0; i < heads; i++) { const a = len - 0.5 - i * 3.1; for (const [g, c, m] of lamp(0, 0)) p.push([g, c, A(a, 6.1, facing * 0.12, 0, -facing * PI / 2, 0).multiply(m)]); } D(x, y, dir, p); };
      const S = PI / 2, blade = (text, x, y, z, dir, w = 2.4) => k.panel((c, W, h) => { c.fillStyle = '#1f7a4d'; c.fillRect(0, 0, W, h); c.strokeStyle = '#eef2ee'; c.lineWidth = 4; c.strokeRect(4, 4, W - 8, h - 8); c.fillStyle = '#fff'; c.font = '600 50px Overpass, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, h / 2 + 3); }, 320, 72, w, 0.5, x, y, z, dir, { both: false });
      signal(382.4, 1111, S, 10.5, 3, -1, -1); signal(403, 1126.6, PI, 9, 2, 1, -1); blade('N 12th St', 382.62, 1112.9, 5.45, 0); blade('N 12th St', 401, 1126.85, 5.5, S);
      signal(506.2, 1111.8, S, 10.5, 3, -1, -1); signal(523.2, 1128.6, PI, 10, 2, 1, -1); blade('N 13th St', 506.42, 1113.7, 5.45, 0); blade('N 13th St', 521, 1128.85, 5.5, S);
      signal(152.2, 1111.8, PI, 14.5, 4, 1, -1); signal(132.6, 1127.6, -S, 11, 3, -1, 1); blade('Q St', 149.8, 1112.05, 5.5, S, 1.6);
      signal(276.4, 1110.6, S, 3, 1, 1, -1);
      // The green highway signs over 10th Street, on a lattice beam.
      const gx = 131.2, gl = 21.8, gb2 = Math.max(H(131.2, 1071), H(153, 1071)), g = [[0], [gl]].flatMap(([x]) => [-0.6, 0.6].map((z) => [rod(0.13, 0.15, 8.6, 8), STEEL, A(x, 3.9, z)])); for (const y of [6.7, 8]) for (const z of [-0.6, 0.6]) g.push([box(gl, 0.13, 0.13), STEEL, A(gl / 2, y, z)]); for (let i = 0; i < 15; i++) for (const z of [-0.6, 0.6]) g.push([box(1.95, 0.07, 0.07), STEEL, A(0.73 + i * 1.454, 7.35, z, 0, 0, i % 2 ? 0.73 : -0.73)]); place(g, gx, 1071, gb2);
      const big = (x, w, draw) => k.panel((c, W, h) => { c.fillStyle = '#17683f'; c.fillRect(0, 0, W, h); c.strokeStyle = '#eef2ee'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, h - 16); c.fillStyle = '#fff'; c.textAlign = 'center'; draw(c, W, h); }, 512, 224, w, w * 0.4375, x, 1071.8, gb2 + 7.3 - H(x, 1071.8), S);
      big(137.6, 5.4, (c, W) => { c.font = '600 66px Overpass, Arial'; c.fillText('Lincoln', W / 2, 92); c.fillText('Airport', W / 2, 172); }); big(146, 6.4, (c, W) => { c.font = '600 58px Overpass, Arial'; c.fillText('10th Street', W / 2, 74); c.fillText('UNL-Stadium', W / 2, 140); for (const x of [0.2, 0.5, 0.8]) { c.beginPath(); c.moveTo(W * x, 206); c.lineTo(W * x - 20, 176); c.lineTo(W * x + 20, 176); c.fill(); } });

      // Plaza furniture: oak slats on pale concrete feet, and square slatted bins. d: 0 along the street, 1 along the walk.
      for (const [x, y, d] of PLAZA) D(x, y, d ? PI / 2 : 0, [...[-0.7, 0.7].map((z) => [box(0.18, 0.4, 0.5), '#b7b0a3', A(z, 0.2, 0)]), ...[0, 1, 2, 3, 4].map((i) => [box(1.9, 0.05, 0.085), i % 2 ? '#8a6a48' : '#7d5f40', A(0, 0.43, -0.22 + i * 0.11)]), ...[0, 1, 2].map((i) => [box(1.9, 0.085, 0.045), '#84643f', A(0, 0.58 + i * 0.12, d ? 0.29 + i * 0.03 : -0.29 - i * 0.03)])]);
      for (const [x, y] of SLATS) D(x, y, 0, [[box(0.56, 0.86, 0.56), '#2d2a27', A(0, 0.45, 0)], ...[-1, 1].flatMap((s) => [-0.22, -0.11, 0, 0.11, 0.22].flatMap((z) => [[box(0.04, 0.8, 0.08), '#7d5f40', A(s * 0.3, 0.46, z)], [box(0.08, 0.8, 0.04), '#7d5f40', A(z, 0.46, s * 0.3)]])), [box(0.66, 0.05, 0.66), '#2d2a27', A(0, 0.92, 0)]]);
      // An open upright shape in black steel on a small pad: our own form, only suggesting the piece that stands there.
      { const p = [[box(1.5, 0.12, 1.5), '#bdb6a8', A(0, 0.05, 0)]]; for (const [y, z, w, h, r] of [[0.8, -0.3, 0.16, 1.5, 0.16], [0.8, 0.3, 0.16, 1.5, -0.14], [1.62, 0, 0.95, 0.14, 0.1], [2.1, -0.42, 0.13, 1, 0.3], [2.1, 0.4, 0.13, 1.05, -0.24], [2.2, 0, 0.12, 0.9, 0.5], [2.64, 0, 0.8, 0.13, -0.14], [3.05, -0.12, 0.12, 0.75, -0.3], [3.05, 0.2, 0.12, 0.7, 0.26], [3.42, 0.02, 0.5, 0.12, 0.2], [2.5, 0.72, 0.6, 0.12, 0.7], [2.5, -0.74, 0.6, 0.12, -0.5]]) p.push([box(0.07, h, w), '#1c1d1f', A(0, y, z, r, 0, 0)]); D(384.6, 904.5, 0, p); }
      // The service yard at Richards: brick piers with pale caps and a dark red rail between them.
      const yd = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 4)), d = Math.atan2(y1 - y0, x1 - x0), p = [[box(L, 0.08, 0.08), '#6b2a26', A(L / 2, 3.1, 0)]]; for (let i = 0; i <= n; i++) p.push([box(0.7, 3.5, 0.7), '#80594a', A((i / n) * L, 1.75, 0)], [box(0.9, 0.18, 0.9), '#cdb494', A((i / n) * L, 3.55, 0)]); D(x0, y0, d, p); }; yd(158, 795.2, 158, 807.2); yd(158, 807.2, 166, 807.2); yd(158.3, 769.4, 158.3, 784.2); yd(158.3, 784.2, 166, 784.2);
      // Low red tile roofs over both halves of the yard.
      for (const [y, l] of [[776.8, 15.6], [801.2, 12.8]]) { const X = 4.7, Z = l / 2 + 0.5, R = Z - X, e = 4.7, c = 7.5, p = [[-X, e, -Z], [X, e, -Z], [X, e, Z], [-X, e, Z], [0, c, -R], [0, c, R]], q = (...i) => i.map((j) => p[j]); D(162.4, y, 0, [[mesh([...quad(...q(3, 0, 4, 5)), ...quad(...q(1, 2, 5, 4)), q(0, 1, 4), q(2, 3, 5)]), '#a5573d'], [box(X * 2, 0.22, Z * 2), '#6b4a3c', A(0, e - 0.1, 0)], ...[-1, 1].flatMap((a) => [-1, 0, 1].map((b) => [box(0.45, 2.8, 0.45), '#80594a', A(a * 4, 3.3, b * (l / 2 - 0.3))]))]); }
      for (const [x, y] of BINS) D(x, y, 0, [[rod(0.32, 0.28, 0.95, 10), '#3a2f28', A(0, 0.48, 0)], [rod(0.35, 0.35, 0.07, 10), '#241e1a', A(0, 0.98, 0)]]);
    },
  });

  // The court east of Westbrook, remade with the building: a tall white screen over the glass, a broad new walk in from 11th Street,
  // young trees in mulch, and a low seat along the lawn. North of the Lied Center, long stone kerbs hold up the garden bed.
  const SEAT = [[214, 1012.2], [221, 1010.6], [228, 1009.6], [235, 1009.2], [242, 1009.4], [249, 1010.2]], WEDGE = [[296.5, 976], [301.6, 976], [305, 980.5], [317, 980.5], [317, 976], [305, 974.4], [301.4, 973], [298.6, 970], [296.5, 976]];
  SC.area({
    map: 'city',
    change(map, t) {
      t.ground('paved', [[204.4, 1015], [212, 1013.6], [226, 1010.6], [240, 1010.2], [252, 1011], [264, 1006], [264, 1013.6], [254, 1017.6], [240, 1018.4], [214, 1019.4], [214, 1024.4], [204.4, 1024.4]]); t.ground('paved', [[238, 985], [241.4, 985], [246, 1011], [242, 1011]]);
      for (const p of [[[258.4, 987], [262.8, 987], [262.8, 1004.6], [256.6, 1006.6]], [[258.6, 1018], [262.8, 1016.4], [262.8, 1024], [258.6, 1024]], [[216, 1021.4], [241, 1020.6], [241, 1024.4], [216, 1024.4]], [[209, 988], [216, 988], [214, 1004], [209.4, 1008]]]) t.ground('mulch', p);
      t.fillBed(258.8, 988, 262, 1003, 'prairie', 0.6, 0.8, 1.5); t.fillBed(217, 1021.6, 240, 1023.6, 'juniper', 0.8, 0.5, 2.1); t.fillBed(210, 989, 214.6, 1002, 'shrub', 0.7, 0.8, 1.9); t.fillBed(259, 1018.6, 262, 1023, 'prairie', 0.55, 0.7, 1.4);
      for (const [x, y, kind, r, h] of [[212.4, 995, 'crab', 1.8, 4.6], [222, 993.5, 'maple', 2.1, 6.4], [231.5, 999, 'locust', 2, 6], [248.5, 995, 'maple', 2.3, 6.8], [253, 1002.5, 'locust', 1.9, 5.8], [260.4, 991, 'crab', 1.7, 4.4], [229, 1022.4, 'crab', 1.6, 4.2]]) { t.ground('mulch', Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.628) * (1.05 + (i % 3) * 0.08), y + Math.sin(i * 0.628) * 1.1])); t.tree(x, y, kind, r, h); }
      for (let i = 1; i < SEAT.length; i++) if (i !== 5) t.solidLine(SEAT[i - 1], SEAT[i], 0.3); for (let i = 1; i < WEDGE.length; i++) t.solidLine(WEDGE[i - 1], WEDGE[i], 0.25);
    },
    build(k) {
      const { G, land, box, at: A } = k, H = land.height, wb = H(207, 1005), mesh = (tris) => { const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(tris.flat(2), 3)); g.computeVertexNormals(); return g; }, quad = (a, b, c, d) => [[a, b, c], [a, c, d]];
      // The screen: white perforated panels leaning a little, higher at the south end than the north. Its seams are drawn as thin lines.
      const N = [206.75, 992], S = [208.3, 1017.2], P = (f, y, o = 0) => [N[0] + (S[0] - N[0]) * f + o + (y - 3.4) * 0.03 - 207, y, N[1] + (S[1] - N[1]) * f - 1005], top = (f) => 15.65 + 1.5 * f, lines = [], thin = 0.05;
      for (let i = 1; i < 11; i++) lines.push(...quad(P(i / 11, 3.4, 0.02), P(i / 11 + 0.0016, 3.4, 0.02), P(i / 11 + 0.0016, top(i / 11), 0.02), P(i / 11, top(i / 11), 0.02))); for (let y = 5.4; y < 14.4; y += 2) lines.push(...quad(P(0, y, 0.02), P(1, y, 0.02), P(1, y + thin, 0.02), P(0, y + thin, 0.02)));
      const edge = [[0, 3.4], [1, 3.4], [1, top(1)], [0, top(0)]], back = (f, y) => P(f, y, -0.6);
      k.add([[mesh(quad(...edge.map((q) => P(...q)))), '#dfe1df'], [mesh(quad(...edge.map((q) => back(...q)))), '#a9acac'], [mesh(edge.flatMap((q, i) => { const e = edge[(i + 1) % 4]; return quad(P(...q), P(...e), back(...e), back(...q)); })), '#c4c7c6'], [mesh(lines), '#b9bdbc'],
        ...[0.06, 0.36, 0.64, 0.94].map((f) => [box(0.24, 4, 0.24), '#6d7076', A(P(f, 3.4, -0.3)[0], 1.5, P(f, 3.4)[2])])], 207, 1005, 0, wb - H(207, 1005));
      // The low hall's dark metal rises to a point at its north-east corner.
      const lb = H(258, 1026), rise = [[-32, 6.9, -1.35], [0.35, 8.6, -1.35], [0.45, 6.9, 10.6]]; k.add([[mesh([...quad([-32, 6.4, -1.35], [0.35, 6.4, -1.35], rise[1], rise[0]), ...quad([0.35, 6.4, -1.35], [0.45, 6.4, 10.6], rise[2], rise[1]), [rise[0], rise[1], rise[2]]]), '#484b51']], 258.7, 1026, 0, lb - H(258.7, 1026));
      for (let i = 1; i < SEAT.length - 1; i++) { k.wall([SEAT[i - 1], SEAT[i]], 0.5, 0.5, '#cfc8ba'); k.wall([SEAT[i - 1], SEAT[i]], 0.56, 0.56, '#8a6a48', { y0: 0.5 }); }
      for (let i = 1; i < WEDGE.length; i++) { const [a, b] = [WEDGE[i - 1], WEDGE[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3), p = Array.from({ length: n + 1 }, (_, j) => [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]); k.wall(p, 0.5, 0.36, '#ddd3c2'); k.wall(p, 0.56, 0.42, '#e8e0d2', { y0: 0.48 }); }
    },
  });
})((globalThis.SC = globalThis.SC || {}));
