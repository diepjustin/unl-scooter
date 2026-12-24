// The east edge of City Campus: Antelope Valley Parkway and the flood channel beside it, Beadle Center and its greenhouses,
// the Health Center, Eastside Suites, the 19th and Vine garage, The Courtyards, and the south side of P Street.
(function (SC) {
  'use strict';
  const STEEL = '#2b2a28', CONC = '#c3b8a6', TAN = '#b5a898', RUST = '#7d382e', BRICK = '#80594b', DARKG = ['#5d7480', '#2c3d47', '#151f26'], PALEROOF = '#d6d4cc';
  const lerp = (p, v, a, b) => { if (v <= p[0][a]) return p[0][b]; for (let i = 1; i < p.length; i++) if (v <= p[i][a]) return p[i - 1][b] + ((p[i][b] - p[i - 1][b]) * (v - p[i - 1][a])) / (p[i][a] - p[i - 1][a]); return p[p.length - 1][b]; };

  // The flood channel. East of the northbound lanes the ground stops at a concrete wall and a grass valley lies below it.
  // The player's border runs along the street, so only people on the trails go down there.
  const TOP = 551, END = 888, WALL = [[1399, TOP], [1402.6, 600], [1404, 640], [1404.6, 700], [1404.3, 764], [1406, 797], [1412, 830], [1421, 860], [1428, END]];
  const wallX = (y) => lerp(WALL, y, 1, 0), deep = (y) => lerp([[TOP, 4.2], [785, 4.2], [830, 2.6], [870, 0.6], [END, 0]], y, 0, 1);
  const CREEK = [[1106, 238], [1133, 274], [1159, 306], [1187, 342], [1219, 379], [1252, 402], [1290, 428], [1330, 458], [1360, 486]];
  const STREAM = [[1407, 552], [1409, 600], [1411, 650], [1411.5, 700], [1411, 764], [1414, 800], [1425, 850], [1440, 884]];
  const away = (p, x, y) => { let d = 1e9; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], dx = p[i][0] - ax, dy = p[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))), ex = ax + dx * t - x, ey = ay + dy * t - y; if (ex * ex + ey * ey <= d * d * 1.001) d = Math.min(d, Math.hypot(ex, ey)); } return d; };
  const makeLand = SC.makeLand; let landMesh = null;
  SC.makeLand = function (map) {
    if (map.id !== 'city') return makeLand(map);
    // The file that draws the hills loads after this one, so its part is wrapped here, once.
    if (SC.landMesh && !landMesh) { landMesh = SC.landMesh; SC.landMesh = levels; }
    const L = map.land, up = L.v.slice(), kerb = map.ways.filter((w) => w.k === 'road' || w.k === 'service').map((w) => w.p);
    for (let j = 0; j < L.ny; j++) for (let i = 0; i < L.nx; i++) {
      const x = L.x + i * L.step, y = L.y + j * L.step; if (x < 1080 || y < 220 || y > 500) continue;
      const d = away(CREEK, x, y); if (d >= 24) continue; const r = Math.min(...kerb.map((p) => away(p, x, y))); if (r > 17) up[j * L.nx + i] -= Math.round(250 * Math.max(0, Math.min(1, (24 - d) / 14)));
    }
    const low = up.slice();
    for (let j = 0; j < L.ny; j++) for (let i = 0; i < L.nx; i++) {
      const x = L.x + i * L.step, y = L.y + j * L.step, w = wallX(y); let d = 0;
      if (y === 550) d = x >= 1400 && x <= 1420 ? 4.2 : 0; else if (y > TOP && y < END && x >= w - 10) d = deep(y) * (x <= w + 17 ? 1 : x <= w + 27 ? 0.55 : x <= w + 36 ? 0.12 : 0);
      low[j * L.nx + i] -= Math.round(d * 100);
    }
    const top = makeLand({ land: { ...L, v: up } }), bed = makeLand({ land: { ...L, v: low } }), inside = (x, y) => y > TOP && y < END && x > wallX(y);
    return { ...top, bed, height: (x, y) => (inside(x, y) ? bed.height(x, y) : top.height(x, y)) };
  };
  // The valley floor is part of the hills; the street side of the wall gets its own level lawn above it.
  function levels(land, mat) {
    const hills = landMesh(land.bed || land, mat); if (!land.bed) return hills;
    const s = new SC.Soup(), up = [0, 1, 0], v = (x, y) => [x, land.height(x, y), y], strip = (y0, y1, a0, b0, a1, b1) => { for (let i = 0; i < 6; i++) { const at = (a, b, t) => a + (b - a) * t, q = [[at(a0, b0, i / 6), y0], [at(a0, b0, (i + 1) / 6), y0], [at(a1, b1, (i + 1) / 6), y1], [at(a1, b1, i / 6), y1]]; s.quad(...q.map((p) => v(...p)), up, q.map((p) => [p[0] / 9, p[1] / 9]), [0.98, 1, 0.92]); } };
    for (let y = 540; y < TOP; y += 5.5) strip(y, y + 5.5, 1388, 1432, 1388, 1432);
    for (let y = TOP; y < END - 3; y += 6) { const y1 = Math.min(END, y + 6); strip(y, y1, wallX(y) - 22, wallX(y) - 0.02, wallX(y1) - 22, wallX(y1) - 0.02); }
    const m = s.mesh(mat); m.renderOrder = -29.95; m.receiveShadow = true; m.frustumCulled = false; hills.add(m); return hills;
  }

  // Middle of the grass strip between the two carriageways, and its half width.
  const SB = [[1355, 570], [1366, 596], [1373, 620], [1379, 652], [1381, 691], [1382, 724], [1381, 769], [1377, 799], [1369, 827], [1359, 851], [1343, 879], [1312, 916]], NB = [[1371, 567], [1383, 598], [1393, 635], [1397, 669], [1398, 717], [1397, 765], [1394, 791], [1389, 815], [1375, 856], [1364, 876], [1340, 908]];
  const mid = (y) => { const a = lerp(SB, y, 1, 0), b = lerp(NB, y, 1, 0); return [(a + b) / 2, (b - a) / 2 - 5.9]; };
  const LIGHTS = [
    // x, y of the pole, the way its arm points, arm length, street name on the blade
    [1262, 1239, Math.PI, 15, 'P Street'], [1242.5, 1257.5, 0, 15, 'P Street'], [1262, 1257, -1.571, 13, 'Antelope Valley Pkwy'], [1242.5, 1239, 1.571, 13, 'Antelope Valley Pkwy'],
    [1262, 1114, Math.PI, 15, 'Q Street'], [1242.5, 1132, 0, 15, 'Q Street'], [1262, 1131, -1.571, 13, 'Antelope Valley Pkwy'], [1241.5, 1114, 1.571, 13, 'Antelope Valley Pkwy'],
    [1380, 549, Math.PI + 0.1, 15, 'Vine Street'], [1322, 531.5, -0.1, 13, 'Vine Street'], [1373, 535.5, Math.PI + 0.1, 14, 'Antelope Valley Pkwy'], [1339, 559, -0.6, 12, 'Antelope Valley Pkwy'],
    [1268, 981, 2.9, 11, 'R Street']];
  const PKWAY = [[1370, 634, 0], [1375.4, 682, 0], [1376.2, 728, 0], [1375, 775, 0], [1366, 818, 0], [1351, 852, 0.5], [1330, 885, 0.7], [1290, 931, 0.8], [1264, 994, 0.3], [1245, 1050, 0.2], [1241.5, 1090, 0], [1241.5, 1160, 0], [1241.5, 1205, 0], [1385, 640, Math.PI], [1389.8, 704, Math.PI], [1389.8, 748, Math.PI]];
  const MASTS = [[1036.5, 579], [1138, 582], [1236, 583], [1038, 713.5], [1138, 678], [1236, 678]], ROOTS = [1149, 1157.6, 1166.2, 1174.8, 1183.4, 1192, 1200.6, 1209.2];
  const FENCE = [[[1062, 579.6], [1134, 579.6]], [[1142, 579.6], [1236.5, 579.6]], [[1238.6, 582], [1238.6, 632]], [[1238.6, 640], [1238.6, 678]]];
  const FLOOR = []; for (let y = TOP + 1; y <= END - 8; y += 12) FLOOR.push([wallX(y) + 0.3, y]); for (let y = END - 8; y > TOP; y -= 16) FLOOR.push([Math.min(1459, wallX(y) + 34), y]);
  const bank = (o) => CREEK.map(([x, y], i) => { const [a, b] = [CREEK[Math.max(0, i - 1)], CREEK[Math.min(CREEK.length - 1, i + 1)]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - ((b[1] - a[1]) / L) * o, y + ((b[0] - a[0]) / L) * o]; });
  const BANKS = [...bank(9), ...bank(-9).reverse()];
  const SEATS = [8.5, 11.5].flatMap((r) => Array.from({ length: 8 }, (_, i) => { const a = -1.9 + i * 0.27; return [1277 + Math.cos(a) * r, 863 + Math.sin(a) * r, a, r]; }));

  SC.area({ map: 'city',
    change(map, t) {
      const near = (p, x, y) => Math.hypot(p[0] - x, p[1] - y) < 2.5;
      // The creek trail passes under Vine Street, so its two halves no longer meet on top of the bridge.
      const trail = map.ways.find((w) => w.k === 'path' && w.p.some((p) => near(p, 1405, 553)) && w.p.some((p) => near(p, 1426, 601)));
      if (trail) { const n = trail.p.findIndex((p) => near(p, 1405, 553)), i = trail.p.findIndex((p) => near(p, 1384, 516)), s = i > n; t.noWays((w) => w === trail); t.way('path', 3.4, [...trail.p.slice(0, n), [1415.5, 562], [1415, 551.6]]); t.way('path', 3.4, trail.p.slice(s ? i : n + 1)); }
      // The Courtyards: a wide walk from 17th Street into the open court, up to the arched porch.
      t.way('path', 4.4, [[1013.6, 653.8], [976.6, 653.8]]); t.ground('paved', [[974.4, 647.6], [980, 647.6], [980, 660], [974.4, 660]]); t.noTrees(974, 650, 1012, 657.5); t.noThings(974, 650, 1012, 657.5);
      t.solidLine([974.3, 650.6], [974.3, 657], 0.35); t.solid(1000.5, 658, 0.6); t.row([[983, 644.4], [995, 644.4]], 'shrub', 0.7, 0.9, 1.6); t.row([[983, 664.4], [995, 664.4]], 'shrub', 0.7, 0.9, 1.6); t.tree(989, 660.6, 'crab', 1.8, 4.8);
      t.ground('field', FLOOR);
      t.ground('field', BANKS);
      t.noTrees(1396, 552, 1444, 900);
      const wall = []; for (let y = TOP; y <= 800; y += 12) wall.push([wallX(y) - 0.3, y]); for (let i = 1; i < wall.length; i++) t.solidLine(wall[i - 1], wall[i], 0.4);
      for (let y = 612; y < 800; y += 5) t.plant(wallX(y) + 1.1, y + 0.4, y % 3 ? 'shrub' : 'prairie', 0.9, 0.8);

      // Mulched median: low shrubs and grasses in loose rows, and narrow young trees.
      for (const [a, b] of [[640, 700], [708, 780], [806, 880]]) {
        const l = [], r = []; for (let y = a; y <= b; y += 6) { const [x, w] = mid(y); l.push([x - w, y]); r.unshift([x + w, y]); } t.ground('mulch', [...l, ...r]);
        for (let y = a + 2, i = 0; y < b - 1; y += 2.3, i++) { const [x, w] = mid(y); for (const o of [-0.55, 0.5]) if ((i * 7 + (o > 0 ? 3 : 0)) % 5) t.plant(x + w * o + ((i * 37) % 10) / 14 - 0.35, y, i % 9 < 5 ? 'shrub' : 'prairie', 0.6 + (i % 3) * 0.12, 0.7 + (i % 4) * 0.12); }
        for (let y = a + 6; y < b - 3; y += 12) t.tree(mid(y)[0], y, 'ginkgo', 1.2, 5 + (y % 3) * 0.4);
      }
      t.noThings(1228, 925, 1312, 1262); t.noThings(1300, 540, 1406, 925); for (const [x, y] of [[1182.7, 399], [1074.4, 290.7], [807, 570.1], [873.8, 1008]]) t.noThings(x - 1, y - 1, x + 1, y + 1); // Its street lights are drawn below.
      for (const [x, y] of PKWAY) t.solid(x, y, 0.25); for (const [x, y] of LIGHTS) t.solid(x, y, 0.3);
      // Light street trees at R Street, where the old survey has heavy ones, so Eastside Suites shows.
      t.noTrees(1206, 976, 1262, 1052); t.noTrees(1262, 925, 1300, 975); for (const [x, y] of [[1231, 1002.5], [1228, 1011], [1225.5, 1020], [1223.4, 1029], [1221.6, 1038]]) t.tree(x, y, 'maple', 1.7, 5.6);

      // Beadle: shrubs under the 19th Street trees, spruces by the drive, and the red sumac round the greenhouses.
      t.row([[1264.4, 606], [1264.4, 640], [1264.3, 700]], 'shrub', 1.1, 1.7, 2); t.row([[1266, 612], [1266, 668]], 'yew', 1, 1.4, 2.4);
      for (const [x, y, h] of [[1306, 584, 8], [1330, 584, 9], [1337, 581, 7], [1352, 712, 7], [1357, 706, 9], [1345, 600, 8]]) t.tree(x, y, 'spruce', 2.1, h);
      t.row([[1244.2, 700], [1244.2, 730]], 'juniper', 1, 0.6, 1.8); t.row([[1244.2, 738], [1244.2, 786]], 'juniper', 1, 0.6, 1.8); t.row([[1244.2, 806], [1244.2, 838]], 'juniper', 1, 0.6, 1.8);
      for (const y of [745, 749.5, 754]) t.solid(1258.6, y, 0.2); t.solid(1259, 737, 0.6); t.solid(1259, 739, 0.6); for (const x of [-1.9, -1.3, 1.3, 1.9]) t.solid(1265 - Math.sin(0.85) * x, 943.5 + Math.cos(0.85) * x, 0.4);
      // Garage and halls: ivy and hedges at the foot of the walls.
      t.ground('mulch', [[1171.6, 540.5], [1238.6, 534.3], [1238.8, 536.6], [1171.8, 542.8]]); t.ground('mulch', [[1239, 466], [1244.7, 526], [1247, 525.8], [1241.3, 465.8]]);
      t.ground('mulch', [[1009.9, 596.6], [1012, 596.6], [1011.2, 645.6], [1009.1, 645.6]]); t.ground('mulch', [[1009, 662.2], [1011.1, 662.2], [1010.3, 713.3], [1008.2, 713.3]]); for (let y = 599; y < 713; y += 2.4) if (y < 643 || y > 665) t.plant(1010.9 - (y - 599) * 0.012 + (y % 3) * 0.12, y, y % 5 < 2.4 ? 'prairie' : 'shrub', 0.55, 0.65);
      t.row([[1231.6, 916], [1231.6, 956]], 'shrub', 0.8, 1, 1.7); t.row([[1172, 978.6], [1210, 978.6]], 'shrub', 0.8, 1, 1.8);
      for (const z of [-6.8, -3.4, 0, 3.4, 6.8]) t.solid(1230.6, 896.6 + z, 0.45);
      // Knoll at 17th and R: a mulched corner of tall grasses and low shrubs.
      t.ground('mulch', [[1023.2, 974], [1026.8, 974], [1026.8, 977.4], [1044, 977.6], [1044, 981.4], [1027, 984.8], [1023.2, 983.8]]); for (let i = 0; i < 34; i++) { const x = 1024 + (i * 7.3) % 19, y = 978.6 + (i * 2.9) % 4.6; if (y < 984.2 - Math.max(0, x - 1027) * 0.2) t.plant(x, y, i % 3 ? 'prairie' : 'shrub', 0.45 + (i % 4) * 0.08, 0.6 + (i % 5) * 0.1); }
      for (const [x, y] of SEATS) t.solid(x, y, 0.75); t.fillBed(1268, 851.6, 1277, 853.4, 'prairie', 0.5, 0.8);
      // Fence and floodlights round the recreation fields, with gaps to ride through.
      for (const [a, b] of FENCE) t.solidLine(a, b, 0.2); for (const [x, y] of MASTS) t.solid(x, y, 0.35);
      for (const x of [1299.5, 1302, 1304.5]) t.solid(x, 569.9, 0.25);
      // P Street: paving from wall to kerb, trees in it by 14th and 15th, young ones at the row houses.
      for (const [a, b] of [[646, 780], [900, 972], [1020, 1046]]) t.ground('paved', [[a, 1254.8], [b, 1254.8], [b, 1260], [a, 1260]]);
      for (let x = 655, i = 0; x < 744; x += 9.4, i++) t.tree(x, 1256.4, ['elm', 'locust', 'oak'][i % 3], 3.2 + (i % 2) * 0.6, 10 + (i % 3) * 0.8);
      for (const x of ROOTS) t.tree(x + 1, 1257, 'maple', 1.5, 4.6);
      for (let i = 0; i < 5; i++) t.tree(1269, 1192 + i * 8.6, i % 2 ? 'locust' : 'elm', 2.6, 7.4 + (i % 3) * 0.4);
    },
    looks() {
      const W = SC.WALL, P = SC.punched, S = 256, F = SC.FACADES, L = SC.LOOKS_MORE, at = SC.LOOKS_AT.city, solid = (c, col, x, y, w, h) => W.rect(c, col, x, y, w, h);
      const patchy = (c) => W.brick('#96594b', '#b8a090')(c), pairs = (c, at) => { for (const x of at) { for (const u of [0, 29]) W.win(c, x + u, 66, 17, 122, { c: 2, r: 4, frame: '#f1efe8', edge: 2, bar: 2 }); solid(c, '#e3e0d8', x + 17, 66, 12, 122); solid(c, '#d9d2c2', x - 2, 188, 50, 7); } };
      Object.assign(F, {
        eastedge_bay: P(BRICK, 5.7, 3.9, { m: '#97806f', w: 1.35, h: 1.6, y: 1.1, at: [0.27, 0.73], c: 2, r: 2, trim: '#b7a894' }),
        eastedge_brick: P(BRICK, 5.7, 3.9, { m: '#97806f', blank: true }),
        eastedge_north: P('#bdb39f', 5.7, 6, { of: 'stone', course: 42, w: 2.6, h: 4, y: 0.9, c: 4, r: 5, frame: '#6f8494', glass: ['#7fa0b8', '#3f627c', '#22394a'] }),
        eastedge_stone: P('#a39684', 9, 6.5, { of: 'stone', course: 42, blank: true }),
        eastedge_yard: P(BRICK, 6.4, 5, { m: '#97806f', w: 1.7, h: 1.7, y: 1.3, c: 2, r: 2, frame: '#f1efe8' }),
        eastedge_pane: { map: '#cdd5d2', bay: 1.25, fit: true, wall: W.smooth('#c6cfcc', 0), draw(c) { solid(c, '#d5dcd8', 0, 0, S, 172); solid(c, '#7f8a96', 0, 172, S, 84); solid(c, '#eef1ee', 0, 0, 22, S); solid(c, '#eef1ee', 0, 0, S, 16); solid(c, '#eef1ee', 0, 84, S, 10); solid(c, '#a9b4b2', 22, 0, 6, 172); } },
        eastedge_pane2: { map: '#dfe3e0', bay: 1.25, floor: 1.7, wall: W.smooth('#d3dad7', 0), draw(c) { solid(c, '#f1f3f0', 0, 0, 26, S); solid(c, '#eef1ee', 0, 0, S, 14); solid(c, '#b4bfbd', 26, 0, 5, S); } },
        eastedge_seam: { map: '#adaea9', bay: 1.8, floor: 3, wall: W.ribbed('#adaea9', 64), draw() {} },
        // Eastside Suites: dark red-brown brick, with every third stack of windows on a cream panel that runs the full height.
        eastedge_suite: { map: '#6f4a3f', bay: 15, floor: 3.3, wall: W.brick('#6f4a3f', '#8d7466'), draw(c) { solid(c, '#cbbd9f', 176, 0, 74, S); solid(c, '#a99c80', 174, 0, 2, S); for (const x of [16, 100, 186]) { for (const u of [0, 28]) W.win(c, x + u, 84, 24, 112, { c: 1, r: 2, frame: '#3f4144', glass: DARKG }); if (x < 180) { solid(c, '#cbbd9f', x - 4, 68, 60, 15); solid(c, '#cbbd9f', x - 4, 196, 60, 9); } } } },
        eastedge_cream: { map: '#d6c9ac', bay: 5, floor: 3.1, wall: W.smooth('#d6c9ac', 0), draw(c) { for (const x of [66, 134]) W.win(c, x, 74, 54, 118, { c: 1, r: 2, frame: '#3f4144', glass: DARKG }); solid(c, '#c1b394', 0, 238, S, 18); } },
        eastedge_base: P('#a89d85', 5, 3.7, { of: 'stone', course: 32, w: 1.1, h: 1.6, y: 1, at: [0.36, 0.64], c: 1, r: 2, frame: '#3f4144' }),
        eastedge_slot: { map: '#6f8b92', bay: 5, floor: 3.3, wall: W.smooth('#3d5257', 0), draw(c) { W.win(c, 0, 0, S, 214, { c: 4, r: 2, frame: '#dfe3e0', edge: 4, bar: 5, glass: ['#a9c6cc', '#5b8290', '#2f4f5b'] }); solid(c, '#56707a', 0, 214, S, 42); } },
        eastedge_deck: { map: '#7d4a3e', bay: 8, floor: 3.2, wall: W.brick('#7d4a3e', '#9b8274'), draw(c) { solid(c, '#5e5b56', 0, 26, S, 112); solid(c, '#303135', 0, 40, S, 84); c.fillStyle = '#7f7c76'; c.beginPath(); c.moveTo(0, 26); c.lineTo(S, 26); c.lineTo(S, 62); c.lineTo(0, 38); c.fill(); solid(c, '#c9c4b8', 104, 26, 24, 112); solid(c, '#a19d93', 124, 26, 5, 112); solid(c, '#d2cabb', 0, 14, S, 12); solid(c, '#d2cabb', 0, 138, S, 9); } },
        // The foot of that garage: the same deck behind ivy, thick in places and bare in others.
        eastedge_ivy: { map: '#5b5a3c', bay: 24, floor: 3.2, wall: W.brick('#7d4a3e', '#9b8274'), draw(c) { solid(c, '#5e5b56', 0, 26, S, 112); solid(c, '#303135', 0, 40, S, 84); for (const x of [34, 119, 204]) solid(c, '#c9c4b8', x, 26, 8, 112); solid(c, '#d2cabb', 0, 14, S, 12); solid(c, '#d2cabb', 0, 138, S, 9); const q = SC.rng(77), col = ['#3f4b28', '#4d5a30', '#5b6638', '#37421f', '#6a6a3c', '#74603a']; for (let i = 0; i < 3400; i++) { const x = q() * S, top = 150 - 100 * Math.sin(x * 0.0491 + 0.6) - 45 * Math.sin(x * 0.1227); if (top > 235) continue; const y = Math.max(2, S - Math.pow(q(), 1.25) * (S - top)); solid(c, col[(q() * 6) | 0], x, y, 0.8 + q() * 1.8, 9 + q() * 16); } } },
        // The 17th and R garage: long brick rails with a pale lip above and below, a brick pier every other bay, and dark open decks between.
        eastedge_rail: { map: '#74473c', bay: 14, floor: 3.05, wall: W.brick('#74473c', '#97806f'), draw(c) { solid(c, '#2b2d30', 15, 28, 241, 92); solid(c, '#54534f', 15, 28, 241, 10); solid(c, '#3d3f42', 15, 98, 241, 22); solid(c, '#b9b3a5', 134, 28, 11, 92); solid(c, '#d6cdb9', 15, 18, 241, 10); solid(c, '#d6cdb9', 15, 120, 241, 11); solid(c, '#c9c0ac', 138, 131, 3, 125); solid(c, '#c9c0ac', 138, 0, 3, 18); solid(c, '#4b3029', 14, 0, 2, S); } },
        // Its R Street foot: cream stone, a row of square openings, and wide low arches near the ground.
        eastedge_foot: { map: '#cdc3ae', bay: 14, floor: 5.4, wall: W.smooth('#cfc5b0', 0), draw(c) { solid(c, '#bfb49d', 0, 0, S, 16); solid(c, '#a79b83', 0, 16, S, 3); solid(c, '#bba98a', 0, 40, 26, S); solid(c, '#9d9078', 25, 40, 2, S); for (let i = 0; i < 6; i++) solid(c, '#26282b', 37 + i * 37, 52, 23, 62); for (const x of [36, 148]) { c.fillStyle = '#222427'; c.beginPath(); c.moveTo(x, 240); c.lineTo(x, 190); c.quadraticCurveTo(x + 48, 158, x + 96, 190); c.lineTo(x + 96, 240); c.fill(); solid(c, '#6f6a5f', x + 31, 176, 3, 64); solid(c, '#6f6a5f', x + 63, 176, 3, 64); } solid(c, '#a89c85', 139, 19, 2, 140); solid(c, '#b3a68e', 0, 242, S, 14); } },
        // Its 17th Street foot: office windows from floor to ceiling between cream piers.
        eastedge_shop: { map: '#8d897d', bay: 14, floor: 4.3, wall: W.smooth('#cfc5b0', 0), draw(c) { solid(c, '#bba98a', 0, 0, 26, S); solid(c, '#9d9078', 0, 90, 26, 3); solid(c, '#9d9078', 0, 170, 26, 3); for (const x of [40, 152]) W.win(c, x, 26, 90, 206, { c: 2, r: 3, frame: '#c9c8c2', edge: 3, bar: 3, glass: ['#3c4246', '#23272a', '#17191b'] }); } },
        // The Courtyards: mixed red brick, pairs of white windows joined by a white panel, and now and then a white stack with small balconies. The street storey carries a pale band.
        eastedge_court: { map: '#8d5547', bay: 18, floor: 3.4, wall: patchy, draw(c) { pairs(c, [12, 74, 136]); solid(c, '#e3e0d8', 198, 0, 50, S); W.win(c, 206, 50, 34, 156, { c: 2, r: 2, frame: '#fff' }); for (let x = 204; x < 244; x += 3) solid(c, '#2a2b2d', x, 152, 1, 58); solid(c, '#2a2b2d', 202, 150, 42, 4); } },
        eastedge_courtend: { map: '#8d5547', bay: 12, fit: true, wall: patchy, draw(c) { for (const y of [22, 86, 146]) W.win(c, 118, y, 18, 32, { c: 2, r: 4, frame: '#f1efe8', edge: 2, bar: 2 }); for (const x of [30, 100, 170]) { solid(c, '#d9d4c8', x, 200, 56, 50); solid(c, '#b9b3a5', x, 200, 56, 2); } solid(c, '#d9cfb9', 0, 190, S, 5); } },
        eastedge_courtlow: { map: '#8d5547', bay: 18, floor: 3.6, wall: patchy, draw(c) { pairs(c, [12, 74, 136, 198]); solid(c, '#d9cfb9', 0, 4, S, 11); solid(c, '#a99e88', 0, 15, S, 2); } },
        eastedge_siding: { map: '#e6e3da', bay: 12, floor: 3.2, wall(c) { solid(c, '#e9e6dd', 0, 0, S, S); for (let y = 0; y < S; y += 13) solid(c, '#d2cec3', 0, y, S, 2); }, draw(c) { for (const x of [26, 88, 170]) { W.win(c, x, 64, 15, 116, { c: 1, r: 2, frame: '#fff' }); W.win(c, x + 22, 64, 15, 116, { c: 1, r: 2, frame: '#fff' }); } } },
        eastedge_render: P('#e4dfd2', 4.3, 3.3, { of: 'smooth', course: 128, w: 1.5, h: 1.7, y: 0.9, c: 2, r: 2, frame: '#f8f7f3' }),
        eastedge_white: P('#eceee9', 5, 9, { of: 'smooth', course: 64, w: 1.4, h: 3.2, y: 2.4, at: [0.3], c: 1, r: 2, frame: '#4a5054' }), eastedge_plain: P('#eceee9', 5, 4.5, { of: 'smooth', course: 128, blank: true }),
        eastedge_char: { map: '#4a4d54', bay: 3.6, fit: true, wall: W.smooth('#4a4d54', 26), draw(c) { W.win(c, 104, 118, 44, 128, { c: 1, r: 1, frame: '#2b2d31', glass: ['#b9c6cc', '#8fa0a8', '#5d6e77'] }); } }, eastedge_night: { map: '#38474f', bay: 4.5, floor: 4.4, wall: W.smooth('#33424a', 0), draw(c) { W.win(c, 0, 0, S, S, { c: 3, r: 1, frame: '#1f262a', edge: 2, bar: 5, glass: ['#5c7a8c', '#2f4a5a', '#182a35'] }); } },
        // P Street.
        eastedge_olive: P('#6f6a5e', 4.4, 3.6, { m: '#817b6e', w: 1.3, h: 1.9, y: 0.9, c: 2, r: 2, frame: '#1d1e20' }), eastedge_dark: P('#663e34', 2.8, 3.7, { m: '#856a5e', w: 1.2, h: 2, y: 0.8, c: 1, r: 2, frame: '#e8e2d2', trim: '#cfc3a8' }),
        eastedge_denney: { map: '#c6b8a0', bay: 5.2, floor: 4, wall: W.smooth('#c9bca5', 128), draw(c) { solid(c, '#6b6459', 22, 34, 212, 176); W.win(c, 30, 74, 196, 128, { c: 3, r: 1, frame: '#3a3a38', glass: DARKG }); solid(c, '#a2957f', 22, 34, 212, 34); solid(c, '#ddd2be', 0, 210, S, 14); } },
        eastedge_garagebay: { map: '#8d8577', bay: 5.2, floor: 4.4, wall: W.smooth('#8d8577', 0), draw(c) { solid(c, '#47443f', 20, 30, 216, 226); solid(c, '#a8a6a0', 40, 66, 176, 190); for (let y = 90; y < S; y += 24) solid(c, '#8c8a85', 40, y, 176, 3); solid(c, '#c6b8a0', 0, 0, 20, S); } },
        eastedge_arch: { map: '#cbb99f', bay: 4.3, fit: true, wall: W.smooth('#cdbca3', 0), draw(c) { W.win(c, 58, 74, 140, 172, { arch: true, c: 1, r: 1, frame: '#a98d62', trim: '#a98d62', glass: ['#eceae2', '#d8d8d2', '#c9c9c4'] }); for (let x = 70; x < 190; x += 9) solid(c, 'rgba(120,120,116,.35)', x, 140, 2, 104); c.fillStyle = '#b8923f'; for (const x of [16, 240]) { c.beginPath(); c.arc(x, 70, 13, 0, 7); c.fill(); } solid(c, '#54493f', 0, 0, S, 44); } },
        eastedge_ribs: { map: '#2f3033', bay: 5, floor: 3.6, wall: W.ribbed('#2f3033', 14), draw(c) { W.win(c, 84, 74, 88, 104, { c: 2, r: 1, frame: '#1a1b1d', glass: ['#9fb0ba', '#667985', '#3a4954'] }); } }, eastedge_black: { map: '#74503f', bay: 5, floor: 4, wall: W.brick('#74503f'), draw(c) { W.win(c, 22, 60, 212, 180, { c: 3, r: 1, frame: '#17181a', glass: DARKG }); } }, eastedge_red: { map: '#8c2f2a', bay: 7.8, fit: true, wall: W.brick('#5d3a30'), draw(c) { solid(c, '#9a332c', 0, 92, S, 164); W.win(c, 46, 104, 164, 78, { c: 4, r: 1, frame: '#1d1e20', glass: DARKG }); } }, eastedge_cafe: P('#9a4f3f', 4.4, 3.6, { w: 2.4, h: 1.5, y: 0.9, c: 2, r: 1, frame: '#33302c' }),
        eastedge_row: { map: '#80604e', bay: 8.6, fit: true, wall: W.brick('#80604e', '#9b8676'), draw(c) { solid(c, '#4b4f55', 170, 0, 60, S); solid(c, '#6f7356', 24, 24, 118, 98); W.win(c, 34, 30, 44, 84, { c: 1, r: 2, frame: '#f1efe8' }); W.win(c, 88, 30, 44, 84, { c: 1, r: 2, frame: '#f1efe8' }); solid(c, '#2f3236', 16, 128, 134, 12); W.win(c, 30, 148, 106, 78, { c: 3, r: 1, frame: '#f1efe8' }); solid(c, '#1f2124', 184, 150, 32, 106); W.win(c, 182, 34, 36, 70, { c: 1, r: 1, frame: '#f1efe8' }); } },
        eastedge_screen: { map: '#8497a3', bay: 6, fit: true, wall: W.smooth('#8c9ca6', 0), draw(c) { c.fillStyle = 'rgba(60,72,82,.55)'; for (let y = 6; y < S; y += 9) for (let x = 6; x < S; x += 9) c.fillRect(x, y, 4, 4); for (let y = 0; y < S; y += 42) solid(c, '#6d7f8b', 0, y, S, 4); solid(c, '#5f6d77', 0, 0, 6, S); } },
        eastedge_tan: { map: '#c6b9a2', bay: 12, floor: 3, wall: W.smooth('#c8bba4', 0), draw(c) { solid(c, '#33343a', 16, 30, 224, 92); solid(c, '#d8ccb6', 0, 122, S, 10); } }, eastedge_mixred: { map: '#9c4438', bay: 5, floor: 3.4, wall(c) { for (let i = 0; i < 24; i++) solid(c, ['#8e4038', '#b0483c', '#9c463b', '#7d3a34'][(i * 7) % 4], (i % 4) * 64, (i >> 2) * 43, 64, 43); }, draw: (c) => W.win(c, 84, 74, 88, 126, { c: 1, r: 1, frame: '#f7f7f5' }) },
        eastedge_ribdeck: { map: '#a99f92', bay: 9, floor: 3.5, wall: W.ribbed('#a99f92', 12), draw(c) { for (const [x, w] of [[24, 40], [86, 40], [176, 48]]) { solid(c, '#2b2c2f', x, 44, w, 150); solid(c, '#c2b8a8', x, 194, w, 8); } solid(c, '#4a4b4d', 176, 44, 48, 150); for (let y = 50; y < 194; y += 12) solid(c, '#1c1d1f', 176, y, 48, 5); } },
        eastedge_slits: P('#e4e6e4', 3.4, 4.2, { of: 'smooth', course: 128, w: 0.55, h: 2.6, y: 0.8, c: 1, r: 1, frame: '#6d777d', glass: ['#7f97a5', '#4b6474', '#2c3f4b'] }),
      });
      L['Beadle Center'] = { k: 'eastedge_bay', h: 11.7, trim: null, rf: '#8f8c85', zones: [
        { at: [1266, 590, 1303, 604], k: 'eastedge_north', h: 11.7 }, { at: [1352.7, 672, 1364, 705], k: 'eastedge_bay', h: 16, rf: '#a7a59d' },
        { at: [1263, 704.5, 1341, 727.1], k: 'eastedge_stone', h: 6.8, rf: '#a7a59d' }, { at: [1288, 727.1, 1342, 743.5], k: 'eastedge_yard', h: 4.8, rf: '#a7a59d' }] };
      L['Eastside Suites'] = { k: 'eastedge_suite', g: 'eastedge_base', t: 'eastedge_cream', h: 17.6, trim: '#d9cdb0', eave: 1.7, rf: '#8a8578', sides: { s: ['wickbay', 0, 0.12] } };
      L['19th & Vine Street Parking Garage'] = { k: 'eastedge_deck', g: 'eastedge_ivy', h: 13, trim: '#d2cabb', rf: '#a9a69e' };
      L['17th and R Parking Garage'] = { ...L['17th and R Parking Garage'], k: 'eastedge_rail', g: 'eastedge_foot', sides: null };
      const roof = { k: 'eastedge_court', g: 'eastedge_courtlow', t: 'eastedge_siding', h: 13.4, trim: null, roof: 'gable', rc: '#7d6656', loose: true, end: '#64483f' };
      L['The Courtyards'] = { k: 'eastedge_court', g: 'eastedge_courtlow', t: 'eastedge_siding', h: 13.4, trim: null, rf: '#7d6656', zones: [{ at: [955, 580, 970.7, 725], ...roof }, { at: [996.4, 596.4, 1012, 645.8], ...roof }, { at: [996.3, 661.7, 1012, 713.4], ...roof }, { at: [970.7, 580, 996.4, 612], ...roof }, { at: [970.7, 700, 996.3, 722], ...roof }] };
      const PALE = '#eceae4', put = (...a) => at.push(a);
      put(1313, 758, { k: 'eastedge_pane', h: 3, trim: null, rf: '#dfe3e0', add: [] });
      put(1302, 1050, { k: 'eastedge_ribdeck', g: 'rubblebase', h: 15, trim: '#c0b6a4', rf: '#a9a69e' });
      put(664, 1262, { k: 'eastedge_olive', h: 11, trim: '#5b564c', rf: PALE, add: [['plate', 'n', 0.78, 0.94, 0, 3.6, 0.3, '#d8cdb4'], ['plate', 'n', 0.81, 0.91, 0, 2.9, 0.36, '#1d1e20']] });
      put(688, 1268, { k: 'eastedge_dark', h: 11.6, trim: '#cfc3a8', rf: '#6b6a66', add: [['plate', 'n', 0, 1, 7.7, 8, 0.12, '#cfc3a8']] });
      put(905, 1264, { k: 'eastedge_cafe', h: 3.7, trim: '#3f6f66', eave: 0.5, rf: '#4d6b64', add: [['canopy', 'n', { w: 8, out: 1.4, y: 2.7, th: 0.5, col: '#c0282a' }], ['canopy', 'w', { w: 7, out: 1.4, y: 2.7, th: 0.5, col: '#c0282a' }], ['tower', 905, 1264, { w: 1.4, y0: 3.6, h: 5, col: '#e6e2d6', cap: 'point', ch: 1, cc: '#4d6b64', band: null }]] });
      put(945, 1281, { k: 'eastedge_red', h: 5, trim: '#5d3a30', rf: '#6b6a66' }); put(962, 1270, { k: 'eastedge_ribs', g: 'eastedge_black', h: 7.8, trim: '#26272a', rf: '#4d4a46' });
      put(1033, 1282, { k: 'eastedge_arch', h: 5, trim: '#54493f', eave: 0.6, rf: '#8d8a84', add: [['words', 'n', 'LEAGUE OF HUMAN DIGNITY', { y: 4.55, size: 0.42, out: 0.66, col: '#efe8d8' }]] });
      put(1180, 1264, { k: 'eastedge_row', h: 7.5, trim: '#efeee8', eave: 0.35, rf: PALE }); put(1179, 1285, { k: 'eastedge_tan', h: 17, trim: '#c6b9a2', rf: '#a9a69e' });
      put(1181, 1208, { k: 'academy', g: 'academybase', h: 17, trim: '#f0f0ee', eave: 0.9, rf: PALE, zones: [{ at: [1143, 1212, 1156, 1230], k: 'eastedge_mixred', h: 18.2, trim: '#7d3a34', rf: PALE }, { at: [1206, 1186, 1219, 1200], k: 'eastedge_mixred', h: 18.2, trim: '#7d3a34', rf: PALE }] });
    },
    build,
  });

  function build(k) {
    const G = k.G, { land } = k, F = SC.FACADES, soups = {}, soup = (n) => (soups[n] = soups[n] || new SC.Soup()), at = k.at, box = k.box, rod = k.rod;
    // The height a building stands at, worked out as buildings.js does it.
    const stand = (n, x, y) => { const b = k.map.buildings.find((q) => (n ? q.n === n : (([a, c, d, e]) => x > a && y > c && x < d && y < e)(SC.bounds(q.o)))), hs = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [land.height(...a), land.height((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; }); return Math.min(...hs) * 0.6 + (hs.reduce((p, q) => p + q) / hs.length) * 0.4; };
    // A wall pattern laid just outside a wall that runs a to c, going round the building as its footprint does.
    const skin = (name, a, c, y0, y1, h, out = 0.14, one) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = [(c[1] - a[1]) / L, 0, -(c[0] - a[0]) / L], f = F[name], u = Math.max(1, Math.round(L / f.bay)), v = one || f.fit ? 1 : Math.max(1, Math.round((y1 - y0) / f.floor)), p = (q, y) => [q[0] + n[0] * out, h + y, q[1] + n[2] * out]; soup(name).quad(p(a, y0), p(c, y0), p(c, y1), p(a, y1), n, [[0, 0], [u, 0], [u, v], [0, v]]); };
    const slope = (name, q, col) => { const [a, b, , d] = q, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]].map((w, i, m) => (w / Math.hypot(...m)) * (m[1] < 0 ? -1 : 1)), f = F[name], L = Math.hypot(...u) / f.bay, H = Math.hypot(...v) / (f.floor || 3); soup(name).quad(...q, n, [[0, 0], [L, 0], [L, H], [0, H]], col); };
    // A gable roof over x0..x1, y0..y1 from height e up to r, with brick ends. ew: the ridge runs east and west.
    const gable = (x0, y0, x1, y1, e, r, h, ew, skinName = 'eastedge_seam', ends = 'eastedge_brick') => {
      const o = 0.35, P = (u, w, y) => (ew ? [u, h + y, w] : [w, h + y, u]), [u0, u1, w0, w1] = ew ? [x0, x1, y0, y1] : [y0, y1, x0, x1], m = (w0 + w1) / 2, d = ((r - e) * o) / (m - w0);
      for (const [w, s] of [[w0, -1], [w1, 1]]) slope(skinName, [P(u0 - o, w + s * o, e - d), P(u1 + o, w + s * o, e - d), P(u1 + o, m, r), P(u0 - o, m, r)]);
      if (ends) for (const [u, s] of [[u0 - 0.03, -1], [u1 + 0.03, 1]]) { const f = F[ends], L = (w1 - w0) / f.bay, H = (r - e) / (f.floor || 3); soup(ends).tri(P(u, w0, e - 0.4), P(u, w1, e - 0.4), P(u, m, r - 0.05), ew ? [s, 0, 0] : [0, 0, s], [0, 0], [L, 0], [L / 2, H]); }
    };
    const flat = (p, w, col, order) => { const s = new SC.Soup(); s.ribbon(p, w, 1); const m = SC.drape(s, land).mesh(new G.MeshLambertMaterial({ color: k.tint(col), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6 })); m.renderOrder = order; m.frustumCulled = false; m.receiveShadow = true; k.scene.add(m); };

    channel(k, flat); parkway(k);

    // Beadle Center: seven brick gables side by side along 19th Street, four more facing Vine, and pairs of tall chimneys in the gaps.
    const bh = stand('Beadle Center'), rows = [[591.6, 602.8], [604.4, 616], [618.7, 629.4], [631.6, 643.1], [645.2, 656.6], [659, 669.6], [673.8, 685.7]], stacks = [];
    rows.forEach(([a, b], i) => { gable(1268.1, a, i > 5 ? 1302 : 1299.3, b, 11.7, 15.6, bh, true); if (i) for (const x of [1272, 1275.2, 1291.6, 1294.8]) stacks.push([x, (rows[i - 1][1] + a) / 2]); });
    [[1302, 1313], [1315.7, 1326.6], [1328.3, 1340.2], [1341.8, 1352.6]].forEach(([a, b], i) => { gable(a, 673.6, b, 693, 11.7, 15.6, bh, false); if (i) for (const y of [679, 682.2]) stacks.push([a - 1.3, y]); for (const x of [a + 3.6, a + 6.8]) stacks.push([x, 702.4]); });
    gable(1266, 689, 1353, 702, 11.7, 14.6, bh, true); slope('eastedge_seam', [[1275, bh + 6.7, 719.6], [1311, bh + 6.7, 719.6], [1311, bh + 10.6, 704.6], [1275, bh + 10.6, 704.6]]);
    for (const [x, n] of [[1275, -1], [1311, 1]]) soup('eastedge_stone').tri([x, bh + 6.6, 719.6], [x, bh + 6.6, 704.6], [x, bh + 10.6, 704.6], [n, 0, 0], [0, 0], [1.6, 0], [1.6, 0.6]);
    k.add(stacks.flatMap(([x, y]) => [[box(1.55, 9.4, 1.55), '#7d5a4d', at(x, 15.2, y)], [box(1.8, 0.35, 1.8), '#cfc7b4', at(x, 19.9, y)], [box(0.9, 1.1, 0.9), '#b9bbb6', at(x, 20.6, y)]]).map(([g, c, m]) => [g, c, m.premultiply(at(0, bh - land.height(0, 0), 0))]), 0, 0);
    // The service lodge at the south-east corner, with its round louvre.
    gable(1326, 727.2, 1340.4, 742.8, 4.8, 8.2, bh, true); k.add([[rod(0.95, 0.95, 0.2, 18), '#8f9ea6', at(0.2, 6.1, 0, 0, 0, 1.571)], [rod(1.15, 1.15, 0.12, 18), '#b7a894', at(0.12, 6.1, 0, 0, 0, 1.571)]], 1340.4, 735, 0, bh - land.height(1340.4, 735));

    // Bioscience Greenhouses: four houses side by side, ridges north and south, whitewashed glass and pale bars.
    const gh = stand('', 1313, 758); for (let i = 0; i < 4; i++) { const x = 1286 + i * 13.55; gable(x, 743.2, x + 13.55, 772.6, 3, 6.1, gh, false, 'eastedge_pane2', 'eastedge_pane'); }
    k.add([0, 1, 2, 3].flatMap((i) => [[box(1.3, 1.3, 0.3), '#4a5257', at(1289.4 + i * 13.55, gh + 1.7, 773)], [box(1.5, 0.2, 0.7), '#eef1ee', at(1289.4 + i * 13.55, gh + 2.5, 773.1)]]).map(([g, c, m]) => [g, c, m.premultiply(at(0, -land.height(0, 0), 0))]), 0, 0);
    // Sumac turns red before anything else.
    const r = SC.rng(41), leaf = ['#5f6b33', '#6f6a30', '#8a5a2c', '#a3492b', '#b04a2a', '#94402a'], bush = (x, y) => { const p = [], red = r(); for (let i = 0; i < 6; i++) { const a = i * 2.4 + r(), h = 0.45 + i * 0.27; p.push([new G.IcosahedronGeometry(0.42 + r() * 0.2, 0), leaf[Math.min(5, (red * 3 + r() * 3) | 0)], at(Math.cos(a) * 0.5, h, Math.sin(a) * 0.5, r() * 3, r() * 3, 0, 1.2, 0.7, 1.2)]); } k.add(p, x, y); };
    for (let y = 744; y < 773; y += 1.15) { bush(1283.6 + r() * 0.8, y); if (r() < 0.6) bush(1282 + r() * 0.6, y + 0.5); } for (let x = 1286; x < 1338; x += 1.6) bush(x, 774.6 + r() * 0.5);
    k.add([[box(0.16, 1.5, 2.2), '#6d7479', at(0, 0.85, 0)], [box(0.18, 0.28, 2.2), '#c8202a', at(0, 1.6, 0)]], 1259, 738); k.panel((c, w, h) => { c.fillStyle = '#5f666b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 26px Overpass, Arial'; c.fillText('Bioscience', 14, 44); c.fillText('Greenhouses', 14, 78); }, 200, 110, 2, 1.1, 1258.91, 738, 0.85, Math.PI);
    for (const y of [745, 749.5, 754]) k.add([[rod(0.1, 0.1, 1), STEEL, at(0, 0.5, 0)], [rod(0.11, 0.11, 0.16), '#f3efe0', at(0, 0.82, 0)]], 1258.6, y);

    // Health Center: blank white walls under a charcoal top floor away from the garden, and a dark glass corner to the north-east.
    const hh = stand('University Health Center'), top = 13.35, white = (a, c, n = 'eastedge_white') => { skin(n, a, c, 0, 9, hh); skin('eastedge_char', a, c, 9, top, hh); };
    white([1307.3, 900.4], [1284.8, 885.9], 'eastedge_plain'); skin('eastedge_white', [1346.6, 839.6], [1307.3, 900.4], 0, 9.4, hh); skin('eastedge_night', [1346.6, 839.6], [1307.3, 900.4], 9.4, top, hh); white([1290, 811], [1331.6, 810.5]);
    const corner = [[1331.6, 812], [1340.4, 811.9], [1347.4, 815.4], [1349.6, 818.4], [1351.2, 826.1], [1350.3, 830], [1344.9, 838.4]]; for (let i = 1; i < corner.length; i++) skin('eastedge_night', corner[i - 1], corner[i], 0, top, hh, 0.16);
    { const [a, c] = [[1307.3, 900.4], [1284.8, 885.9]], L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = [(c[1] - a[1]) / L, -(c[0] - a[0]) / L], dir = Math.atan2(n[1], n[0]), q = 0.7; k.panel((x, w, h) => { x.fillStyle = '#eceee9'; x.fillRect(0, 0, w, h); SC.blockN(x, 8, 10, 74, '#c8202a', '#fefdfa', '#c8202a'); x.fillStyle = '#33363a'; x.font = '700 34px Overpass, Arial'; x.fillText('UNIVERSITY HEALTH CENTER', 104, 44, 400); x.fillText('UNMC COLLEGE OF NURSING', 104, 86, 400); }, 512, 96, 9.6, 1.8, a[0] + (c[0] - a[0]) * q + n[0] * 0.22, a[1] + (c[1] - a[1]) * q + n[1] * 0.22, 7.6 + hh - land.height(1291, 890), dir); }
    for (const [x, y, a, R] of SEATS) k.add([[box(0.7, 0.55, R * 0.25), '#e6e4dc', at(0, 0.27, 0)]], x, y, a);

    // The Courtyards: pale render inside the open court, a tall window group over the arched brick porch, and a black sign by the walk.
    const ch = stand('The Courtyards'); skin('eastedge_render', [970.7, 642.9], [970.7, 665.9], 0, 13, ch); skin('eastedge_render', [996.4, 642.8], [970.7, 642.9], 0, 13, ch); skin('eastedge_render', [970.7, 665.9], [996.4, 665.9], 0, 13, ch);
    { const q = [[box(3.4, 0.8, 6.2), BRICK, at(1.7, 4, 0)], [box(3.7, 0.25, 6.5), '#efece2', at(1.75, 4.5, 0)], [box(0.12, 3.4, 3.2), '#22292d', at(0.3, 1.7, 0)], [box(0.16, 3.4, 0.12), '#efece2', at(0.36, 1.7, 0)], [box(0.1, 6.4, 3.4), '#efece2', at(0.2, 8.4, 0)]]; for (const o of [-2.35, 2.35]) q.push([box(3.4, 3.8, 1.5), BRICK, at(1.7, 1.7, o)]); for (let i = 0; i < 3; i++) for (const o of [-0.8, 0.8]) q.push([box(0.12, 1.7, 1.35), '#4d626d', at(0.24, 6.4 + i * 2, o)]);
      // The round head of the porch arch, as blocks stepping in on both sides.
      for (const e of [-1, 1]) for (const [w, h] of [[0.18, 0.75], [0.42, 0.5], [0.8, 0.25]]) q.push([box(0.3, h, w), '#d9cdb8', at(3.3, 3.6 - h / 2, e * (1.6 - w / 2))]); k.add(q, 970.7, 653.8, 0, ch - land.height(970.7, 653.8)); }
    k.add([[box(0.12, 1.1, 1.6), '#1d1f21', at(0, 0.95, 0)], [rod(0.05, 0.05, 0.9, 5), '#1d1f21', at(0, 0.4, -0.6)], [rod(0.05, 0.05, 0.9, 5), '#1d1f21', at(0, 0.4, 0.6)]], 1000.5, 658);

    // Its four street gables are brick from top to bottom, with three pale panels at the foot.
    skin('eastedge_courtend', [996.3, 661.8], [1009, 662], 0, 13.4, ch); skin('eastedge_courtend', [1009.1, 645.7], [996.4, 645.5], 0, 13.4, ch); skin('eastedge_courtend', [1000.5, 596.4], [1009.9, 596.5], 0, 13.4, ch); skin('eastedge_courtend', [1008.2, 713.4], [998.6, 713.3], 0, 13.4, ch);
    // The Courtyards on 17th Street: a tall round arch, trimmed in white, through the north wing.
    { const q = [[box(0.12, 5.2, 2.7), '#2c2624', at(0.1, 2.6, 0)]], R = 1.35; for (let i = 0; i < 12; i++) { const a = Math.PI * (i + 0.5) / 12; q.push([box(0.24, 0.44, 0.42), '#ded9cc', at(0.14, 5.2 + Math.sin(a) * 1.5, Math.cos(a) * 1.5, Math.PI / 2 - a)], [box(0.12, R * Math.sin(a) + 0.1, 0.27), '#2c2624', at(0.1, 5.2 + R * Math.sin(a) / 2, (i - 5.5) * 0.225)]); } for (const o of [-1.5, 1.5]) q.push([box(0.24, 5.2, 0.3), '#ded9cc', at(0.14, 2.6, o)]); k.add(q, 1009.5, 614.3); }
    // 17th and R garage: office windows along 17th Street.
    { const gh = stand('17th and R Parking Garage'); skin('eastedge_shop', [1022.2, 1100.6], [1022.7, 1023], 0, 4.3, gh);
      k.panel((x, w, h) => { x.fillStyle = '#3c4a45'; x.fillRect(0, 0, w, h); SC.blockN(x, 6, 6, 52, '#c8202a', '#fefdfa', '#c8202a'); x.fillStyle = '#eef0ec'; x.font = '700 44px Overpass, Arial'; x.textBaseline = 'middle'; x.fillText('POLICE', 78, 34); }, 256, 64, 2.6, 0.65, 1019.6, 1026.5, 4.5, Math.PI); }

    // Eastside Suites: a tall glass bay on 19th Street, glass on the two top floors of the R Street corner, and a glazed room at the north-east.
    const eh = stand('Eastside Suites'); skin('eastedge_slot', [1230.1, 903], [1230.1, 908.4], 0.4, 17, eh); skin('eastedge_slot', [1228.7, 962.1], [1228.7, 969.4], 10.6, 17, eh); skin('eastedge_slot', [1228.7, 969.4], [1224.3, 969.4], 10.6, 17, eh); skin('eastedge_slot', [1224.3, 969.4], [1224.3, 977.1], 10.6, 17, eh); skin('eastedge_slot', [1158.4, 918.9], [1158.4, 911], 0.4, 17, eh);
    k.add([[box(1.6, 0.35, 15), '#efeee8', at(0.5, eh + 3.9, 0)], ...[-6.8, -3.4, 0, 3.4, 6.8].map((z) => [box(0.8, 3.7, 0.8), '#8a6354', at(0.3, eh + 1.85, z)])].map(([g, c, m]) => [g, c, m.premultiply(at(0, -land.height(1230.3, 896.6), 0))]), 1230.3, 896.6);

    // 19th and Vine garage: steel frames for the ivy, standing clear of the walls.
    const yh = stand('19th & Vine Street Parking Garage'), frame = (x, y, d) => { const p = []; for (const z of [-1.5, -0.5, 1.5]) p.push([box(0.1, 14.8, 0.1), '#27322d', at(0, 7.4, z)]); for (let h = 2.4; h < 15; h += 3.1) p.push([box(0.08, 0.08, 3), '#27322d', at(0, h, 0)]); for (let i = 0; i < 11; i++) p.push([new G.IcosahedronGeometry(0.42 + r() * 0.4, 0), ['#4b5231', '#5c5d38', '#42492c'][i % 3], at(-0.1, 0.4 + (i * i) / 30, (r() - 0.5) * 2.8, r() * 3, r() * 3, 0, 1)]); k.add(p, x, y, d, yh - land.height(x, y)); };
    for (let i = 0; i < 6; i++) frame(1177 + i * 11.3, 541 - i * 1.07, 1.477); for (let i = 0; i < 5; i++) frame(1240.4 + i * 1.13, 471 + i * 12, -0.095);

    pstreet(k, skin, stand); fields(k); bridge(k);

    for (const n in soups) { const m = soups[n].mesh(SC.wallLight(new G.MeshLambertMaterial({ map: SC.facadeTexture(n), vertexColors: true, side: G.DoubleSide }))); m.castShadow = m.receiveShadow = true; k.scene.add(m); }
  }

  // The concrete wall and its parapet, the stream at its foot, and what stands across the valley.
  function channel(k, flat) {
    const { at, box, rod } = k, line = []; for (let y = TOP; y <= 878; y += 8) line.push([wallX(y) - 0.24, y]);
    for (let i = 1; i < line.length; i++) { const y = line[i][1], d = deep(y); k.wall([line[i - 1], line[i]], y < 802 ? 0.82 : 0.12, 0.4, i % 2 ? TAN : '#b1a494', { y0: -d - 0.7 }); }
    // Dry straw-coloured grass, paler than the lawns.
    const dry = new SC.Soup(); for (const p of [FLOOR, BANKS]) dry.flat([p], 0, 9, [1.45, 1.1, 1.75]); const m = SC.drape(dry, k.land).mesh(SC.groundMaterial(SC.groundTextures().grass, '#ffffff', true)); m.renderOrder = -28.4; m.receiveShadow = true; m.frustumCulled = false; k.scene.add(m);
    flat(STREAM, 5, '#8d8676', -27.58); flat(STREAM, 2.5, '#3f4a48', -27.55); flat(CREEK, 5, '#7d8060', -27.58); flat(CREEK, 2.3, '#3f4a48', -27.55);
    const r = SC.rng(8); for (const S of [STREAM, CREEK]) for (let i = 1; i < S.length; i++) for (let j = 0; j < 9; j++) { const t = r(), s = r() < 0.5 ? -1.6 : 1.6; k.add([[new k.G.IcosahedronGeometry(0.3 + r() * 0.35, 0), ['#a39b8c', '#8d8577', '#b5ad9d'][j % 3], at(0, 0.1, 0, r() * 3, r() * 3, 0)]], S[i - 1][0] + (S[i][0] - S[i - 1][0]) * t + s, S[i - 1][1] + (S[i][1] - S[i - 1][1]) * t + r()); }
    // Malone Center: a white block with narrow windows and a dark wing. Then the green roofs in Trago Park, and the basketball court.
    const slits = (x0, y0, x1, y1, h, col, dark) => { const p = [[box(x1 - x0, h + 1, y1 - y0), col, at(0, h / 2 - 0.5, 0)]], n = Math.floor((y1 - y0) / 3.4); for (let i = 0; i < n; i++) for (let f = 0; f < Math.floor(h / 4.2); f++) if ((i * 5 + f * 3) % 4) p.push([box(0.1, 2.5, 0.7), dark, at(-(x1 - x0) / 2 - 0.03, 2.2 + f * 4.2, -(y1 - y0) / 2 + 2 + i * 3.4)]); for (let i = 0; i < Math.floor((x1 - x0) / 3.6); i++) for (let f = 0; f < Math.floor(h / 4.2); f++) if ((i * 3 + f) % 3) for (const s of [-1, 1]) p.push([box(0.7, 2.5, 0.1), dark, at(-(x1 - x0) / 2 + 2 + i * 3.6, 2.2 + f * 4.2, (s * (y1 - y0)) / 2 + s * 0.03)]); k.add(p, (x0 + x1) / 2, (y0 + y1) / 2); };
    slits(1466, 606, 1496, 650, 13, '#e4e6e4', '#4f6675'); slits(1466, 650, 1490, 676, 9, '#4a4d52', '#2f3338'); slits(1496, 612, 1512, 646, 9, '#b9c4ca', '#4f6675');
    for (const [x, y] of [[1500, 706], [1526, 716]]) { const p = [-4, 4].flatMap((a) => [-2.6, 2.6].map((b) => [rod(0.16, 0.16, 2.8), '#c2ab84', at(a, 1.4, b)])); for (const s of [-1, 1]) p.push([box(10, 0.14, 4), '#3f6b4f', at(0, 3.5, s * 1.8, s * 0.42, 0, 0)]); k.add(p, x, y); }
    for (const y of [731, 759]) k.add([[rod(0.08, 0.1, 3.4), STEEL, at(0, 1.7, 0)], [box(1.8, 1.05, 0.06), '#f1f1ee', at(0, 3.2, y < 740 ? 0.5 : -0.5)]], 1458, y);
  }

  // Vine Street where it crosses the channel: rust red rails between stone piers, and the leaning pylons with twin lamps.
  function bridge(k) {
    const { at, box, rod, G } = k, D = '#35322f';
    k.wall([[1398, TOP + 0.1], [1433, TOP + 0.1]], 0.12, 0.6, '#c6baa9', { y0: -4.6 }); k.add([[box(17, 3.1, 0.3), '#2b2a29', at(0, -2.7, 0.3)], [box(18.4, 0.5, 0.5), '#d2c7b6', at(0, -1, 0.3)]], 1411.4, TOP + 0.2, 0, k.land.height(1411.4, TOP - 0.4) - k.land.height(1411.4, TOP + 0.2));
    for (const [y, x0, x1] of [[TOP - 1, 1400, 1433], [518.4, 1406, 1436]]) for (let x = x0, i = 0; x < x1 - 1; x += 7, i++) {
      const p = [[box(0.8, 1.35, 0.8), '#c9b89f', at(0, 0.67, 0)], [box(0.95, 0.14, 0.95), '#ddd0ba', at(0, 1.4, 0)]]; for (const h of [0.2, 0.36, 0.52, 0.68, 0.84, 1.0]) p.push([box(6.2, 0.035, 0.035), RUST, at(3.5, h, 0)]); p.push([box(6.2, 0.09, 0.1), RUST, at(3.5, 1.17, 0)]);
      for (let j = 0; j < 4; j++) p.push([box(0.1, 1.25, 0.12), RUST, at(1.1 + j * 1.6, 0.62, 0)]); if (i % 2) p.push([new G.CylinderGeometry(1.5, 1.5, 0.75, 8, 1, true, -0.4, 0.8), RUST, at(3.5, 0.6, -1.3)]); k.add(p, x, y);
    }
    for (const [x, y, s] of [[1394.5, 554.5, 1], [1404, 517.6, 1]]) {
      const st = new G.CylinderGeometry(0.62, 1.15, 3.4, 4, 1); st.rotateY(0.7854); k.add([[st, '#c9b592', at(0, 1.7, 0, 0, 0, 0.09 * s)], [box(1.1, 0.16, 1.1), '#ddcfb2', at(-0.16, 3.45, 0)], [rod(0.09, 0.12, 5.8), D, at(1, 2.9, 0)], [box(2.6, 0.08, 0.08), D, at(1, 5.5, 0)], ...[-1.2, 1.2].flatMap((o) => [[rod(0.5, 0.55, 0.12, 16), D, at(1 + o, 5.65, 0)], [rod(0.3, 0.3, 0.06, 14), '#f6f0dc', at(1 + o, 5.56, 0)]]), [box(0.05, 1.7, 0.6), '#a3242c', at(1, 4.3, 0.42)]], x, y);
    }
    k.wall([[1402, 545.2], [1433, 545.2]], 0.8, 0.3, CONC);
  }

  // Street furniture of the Parkway: dark curved lamps, signals on long black arms, the steel gateway sign, a garden wall.
  function parkway(k) {
    const { at, box, rod, G } = k;
    for (const [x, y, d] of PKWAY) k.add([[rod(0.1, 0.17, 8.4, 8), STEEL, at(0, 4.2, 0)], [new G.TorusGeometry(1.9, 0.06, 5, 8, 1.571), STEEL, at(1.9, 8.4, 0, 0, 0, 1.571)], [box(1.2, 0.13, 0.32), STEEL, at(2.4, 10.28, 0)], [rod(0.24, 0.28, 0.4, 8), '#a9a296', at(0, 0.1, 0)]], x, y, d);
    const blades = {};
    for (const [x, y, d, L, name] of LIGHTS) {
      const p = [[rod(0.13, 0.19, 7.2, 10), STEEL, at(0, 3.6, 0)], [rod(0.07, 0.13, L, 8), STEEL, at(L / 2, 6.1, 0, 0, 0, 1.52)], [rod(0.3, 0.3, 0.3, 10), '#a9a296', at(0, 0.1, 0)]];
      // Heads face the traffic they stop, which is on the pole's own right or left.
      for (const q of [0.96, 0.72, 0.48]) p.push([box(0.4, 1.15, 0.34), '#17181a', at(L * q, 6.0, 0)], ...[-1, 1].flatMap((s) => [['#b3201f', 0.36], ['#5a4a1c', 0], ['#1d4a35', -0.36]].map(([c, h]) => [rod(0.12, 0.12, 0.05, 10), c, at(L * q, 6.0 + h, s * 0.18, 1.571)])));
      p.push([box(0.3, 0.9, 0.3), '#17181a', at(0.3, 2.9, 0)]); k.add(p, x, y, d); (blades[name] = blades[name] || []).push([x + Math.cos(d) * L * 0.24, y + Math.sin(d) * L * 0.24, d]);
    }
    for (const name in blades) { const m = new G.MeshLambertMaterial({ map: SC.canvasTexture(384, 72, (c, w, h) => { c.fillStyle = '#16683f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8efe9'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#fff'; c.font = '700 40px Overpass, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, w / 2, h / 2 + 3, w - 24); }, false) }), w = Math.min(2.8, 1 + name.length * 0.11); for (const [x, y, d] of blades[name]) for (const s of [0, Math.PI]) { const q = new G.Mesh(new G.PlaneGeometry(w, 0.5), m); q.position.set(x + Math.sin(d) * (s ? 0.12 : -0.12), k.land.height(x, y) + 6.55, y - Math.cos(d) * (s ? 0.12 : -0.12)); q.rotation.y = -d + (s ? 0 : Math.PI); k.scene.add(q); } }
    const p = []; for (const x of [-1.9, -1.3, 1.3, 1.9]) p.push([box(0.34, 5, 0.34), '#b9bdbe', at(0, 2.5, x)], [rod(0.45, 0.5, 0.4, 12), CONC, at(0, 0.15, x)]); for (const h of [1.7, 2.9, 4.1]) p.push([box(0.12, 1.05, 4.4), h > 4 ? '#b5202c' : '#a7acae', at(0, h, 0)]); k.add(p, 1265, 943.5, 0.85);
    k.wall([[1305.5, 974], [1310.5, 967], [1315, 960]], 1.7, 0.5, '#c0ab84', { cap: '#d8c8a6' });
    // A bus shelter on Vine Street.
    const s = [[box(5, 0.1, 0.1), STEEL, at(0, 2.4, 0.9)], [box(5, 1.8, 0.05), '#8fa0a6', at(0, 1.3, 0.9)], [box(3.4, 0.08, 0.4), STEEL, at(0, 0.5, 0.5)]], hip = new G.CylinderGeometry(0.5, 2.6, 0.9, 4); hip.rotateY(0.7854); s.push([hip, STEEL, at(0, 2.95, 0, 0, 0, 0, 1.45, 1, 0.7)]); for (const x of [-2.5, 2.5]) for (const z of [-0.9, 0.9]) s.push([box(0.1, 2.5, 0.1), STEEL, at(x, 1.25, z)]); k.add(s, 1302, 569);
  }

  // The recreation fields west of 19th Street: a wire fence and tall floodlights.
  function fields(k) {
    const { at, box, rod, G } = k, s = new SC.Soup(), h = 1.8;
    for (const [a, b] of FENCE) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 3), ya = k.land.height(...a), yb = k.land.height(...b); s.quad([a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb + h, b[1]], [a[0], ya + h, a[1]], [(b[1] - a[1]) / L, 0, -(b[0] - a[0]) / L], [[0, 0], [L, 0], [L, h], [0, h]]); for (let i = 0; i <= n; i++) k.add([[rod(0.035, 0.035, h + 0.1, 5), '#8f9599', at(0, h / 2, 0)], ...(i < n ? [[box(L / n, 0.05, 0.05), '#8f9599', at(L / n / 2, h, 0)]] : [])], a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, Math.atan2(b[1] - a[1], b[0] - a[0])); }
    const wire = SC.canvasTexture(128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.strokeStyle = 'rgba(150,156,160,.55)'; c.lineWidth = 2; for (let i = -128; i < 256; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 128, 128); c.moveTo(i + 128, 0); c.lineTo(i, 128); c.stroke(); } });
    const m = s.mesh(new G.MeshLambertMaterial({ map: wire, transparent: true, depthWrite: false, side: G.DoubleSide })); k.scene.add(m);
    for (const [x, y] of MASTS) k.add([[rod(0.14, 0.3, 25, 8), '#a4a9ab', at(0, 12.5, 0)], ...[23, 24.6].map((z) => [box(4.6, 0.14, 0.14), '#8f9599', at(0, z, 0)]), ...[23.3, 24.9].flatMap((z) => [-2, -1, 0, 1, 2].map((q) => [box(0.6, 0.6, 0.35), '#d6d9d8', at(q, z, y < 650 ? 0.3 : -0.3)]))], x, y);
  }

  // P Street, south side.
  function pstreet(k, skin, stand) {
    const { at, box, rod } = k, big = k.map.far.find((f) => f[0] && f[2][0] === 863 && f[2][1] === 1347);
    // The federal building: deep concrete frames over a recessed ground floor.
    if (big) {
      const x0 = 783, x1 = 864, y0 = 1261, y1 = 1346, h = Math.min(k.land.height(x0, y0), k.land.height(x1, y1)), H = 19.6; for (const [a, c] of [[[x1 + 1.5, y0], [x0 - 1.5, y0]], [[x0, y0 - 1.5], [x0, y1]], [[x1, y1], [x1, y0 - 1.5]]].map(([p, q]) => [q, p])) { skin('eastedge_garagebay', a, c, -1, 4.4, h, 0.1, true); skin('eastedge_denney', a, c, 4.4, H, h, 1.5); }
      const p = [[box(84, 0.5, 88), '#a59a86', at(0, 4.4, 0)], [box(84.4, 1.2, 88), '#cdc1ab', at(0, H, 0)]]; for (let x = -40.5; x <= 41; x += 5.06) p.push([box(0.9, H - 4.4, 0.9), '#cdc1ab', at(x, (H + 4.4) / 2, -43.9)], [box(0.8, 4.4, 0.8), '#b3a68f', at(x, 2.2, -42.8)]); for (let y = -41; y < 42; y += 5.2) for (const s of [-1, 1]) p.push([box(0.9, H - 4.4, 0.9), '#cdc1ab', at(s * 42, (H + 4.4) / 2, y)]); for (const y of [8.4, 12.2, 16]) p.push([box(84.6, 0.7, 88.2), '#cdc1ab', at(0, y, 0)]); k.add(p, 823.5, 1303.6, 0, h - k.land.height(823.5, 1303.6));
    }
    // Aspen garage above the row houses: tall blue-grey screens, and a red box on the corner.
    const g = stand('Aspen Parking Garage'); for (let i = 0; i < 8; i++) { const x = 1152 + i * 7.5; skin('eastedge_screen', [x + 6.2, 1266.6].map((v, j) => (j ? v : x)), [x + 6.2, 1266.6], 7.4, 16.6 + (i % 2) * 0.8, g, 0.9); }
    k.add([[box(7.6, 8.4, 6.4), '#9c3f36', at(0, 4.2, 0)], [box(5.4, 2.2, 0.1), '#2c3d47', at(0, 5.8, -3.24)], [box(5.4, 2.4, 0.1), '#2c3d47', at(0, 1.7, -3.24)], [box(0.1, 2.2, 4), '#2c3d47', at(-3.84, 5.8, 0)]], 1147.4, 1263.8);
    for (const x of ROOTS) k.add([[box(3.4, 0.14, 1), '#2f3236', at(0, 2.9, 0)], [box(1.6, 0.6, 0.7), '#bdb6a8', at(-1.8, 0.3, -1.4)]], x, 1260.4);
    // Pole signs, parking meters and hoops.
    const pole = (x, y, h, w, hh, col, frame) => k.add([[box(0.3, h, 0.3), frame, at(-w / 2 + 0.2, h / 2, 0)], [box(0.3, h, 0.3), frame, at(w / 2 - 0.2, h / 2, 0)], [box(w, hh, 0.35), col, at(0, h - hh / 2, 0)]], x, y);
    pole(900.5, 1257.4, 5.6, 1.7, 1.6, '#c0282a', '#e6e2d8'); pole(1023, 1258, 6.4, 1.6, 2.8, '#dfe6ee', '#3f6f9e'); { const p = []; for (const [a, b] of [[-1.1, -0.4], [1.1, -0.4], [-1.1, 0.4], [1.1, 0.4]]) p.push([box(0.16, 9.4, 0.16), '#eceae4', at(a, 4.7, b)]); for (let h = 1; h < 9.5; h += 1.4) p.push([box(2.3, 0.1, 0.9), '#eceae4', at(0, h, 0)]); p.push([box(3.6, 0.2, 0.9), '#eceae4', at(0, 9.4, 0)], [box(3.6, 0.2, 0.9), '#eceae4', at(0, 7.4, 0)], [box(0.2, 2, 0.9), '#eceae4', at(-1.7, 8.4, 0)], [box(0.2, 2, 0.9), '#eceae4', at(1.7, 8.4, 0)]); k.add(p, 991.6, 1264); }
    k.panel((c, w, h) => { c.fillStyle = '#26272a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4fb0b8'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(30, 50); for (let i = 0; i < 9; i++) c.quadraticCurveTo(44 + i * 28, i % 2 ? 74 : 6, 58 + i * 28, 42); c.stroke(); c.fillStyle = '#b03a2c'; c.fillRect(70, 72, 230, 18); }, 320, 96, 4, 1.2, 959, 1259.95, 4.6, -1.571);
    for (let x = 650; x < 1046; x += 7) if (!(x > 746 && x < 900) && !(x > 976 && x < 1020)) k.add([[rod(0.035, 0.035, 1.15, 5), '#6d7276', at(0, 0.57, 0)], [box(0.17, 0.34, 0.14), '#4d5256', at(0, 1.28, 0)]], x, 1255.3);
  }
})((globalThis.SC = globalThis.SC || {}));
