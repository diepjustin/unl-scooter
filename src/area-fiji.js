// The Fiji house on R Street, all the way round: slate roofs over each wing, the buff brick back with its two iron
// fire escapes, and the concrete yard behind it, held up by a low wall above the asphalt lot.
(function (SC) {
  'use strict';
  const NAME = 'Phi Gamma Delta', NORTH = -Math.PI / 2, SOUTH = Math.PI / 2, IRON = '#232527', LEAD = '#38332d', SLATE = '#51565f', FRAME = '#3a332b', PANE = '#2b3a43', STONE = '#c9b48c', COPE = '#d6c8a6', DOOR = '#4b4d4e', S90 = Math.PI / 2;
  // Wall heights: the main range, and the lower east wing under its steep roof.
  const MAIN = 8.2, WING = 7, UP = 6.4, O = 0.25, PITCH = 0.95, WEST = 1.25;
  // Middles of the dormers that cut through the eaves: along the back and along the front.
  const BACK = [680.5, 688.3, 697.2], FRONT = [688.6, 697.4];
  // The low wall and wire between the yard and the lot below.
  const FENCE = [[672.2, 1044.2], [695.3, 1044.2], [695.3, 1057.4]];
  const POSTS = [[681.8, 1035.5], [683.7, 1035.6], [685.6, 1035.6], [687, 1035.5], [696.5, 1036.8], [698.2, 1037], [699.8, 1037]], BINS = [[693.8, 1048.4, '#33506b'], [693.8, 1051.7, '#5a4436'], [693.8, 1055, '#4a3a31']];
  const CARS = [[680.6, 1041.8, 0.95, 0.15, 0.3], [688.4, 1041.8, 0.95, 0.62, 0.05], [710.4, 1047.4, Math.PI, 0.4, 0.8], [710.4, 1053.6, Math.PI, 0.85, 0.45]];

  SC.area({ map: 'city',
    change(map, t) {
      // The lot was drawn right up to the house. The top half is the house's own concrete yard.
      const lot = map.areas.find((a) => a.k === 'parking' && a.p[0][0] === 654.8 && a.p[0][1] === 1044.8); if (lot) lot.p = [[654.8, 1044.8], [671.4, 1044.8], [671.4, 1044.2], [695.3, 1044.2], [695.3, 1057.6], [655.1, 1057.8]];
      t.ground('paved', [[671.4, 1033.6], [700.4, 1033.6], [700.4, 1042], [713.8, 1042], [714.2, 1057.5], [695.4, 1057.6], [695.4, 1044.3], [671.4, 1044.3]]); t.noThings(671.4, 1033, 714.2, 1044.6); t.noThings(691.6, 1046, 714.2, 1057.6); t.noTrees(672, 1033.4, 714, 1057);
      // The drive runs down the west side, along the back a little way off the wall, and round the wing.
      t.noWays((w) => w.k === 'service' && w.p.length === 5 && w.p[0][0] === 674.6 && w.p[4][0] === 703.6); t.way('service', 4.2, [[674.6, 1030.4], [674.7, 1037.2], [693.6, 1037.2], [697.6, 1041.4], [699.6, 1047], [703.6, 1049.5], [703.6, 1052.3]]);
      for (let i = 1; i < FENCE.length; i++) t.solidLine(FENCE[i - 1], FENCE[i], 0.3);
      for (const [x, y] of POSTS) t.solid(x, y, 0.14); for (const [x, y] of BINS) t.solidLine([x, y - 0.6], [x, y + 0.6], 0.75);
      // The foot of each fire escape, the duct and the cooling unit.
      t.solidLine([678.6, 1034.4], [681.2, 1034.4], 0.4); t.solidLine([704.8, 1043.4], [707.2, 1043.4], 0.4); for (const x of [701, 706, 710.1]) t.solid(x, 1043.7, 0.14); t.solidLine([683.2, 1034.5], [685.8, 1034.5], 0.6); t.solidLine([697.6, 1035.3], [699.2, 1035.3], 1);
      for (const [x, y, dir, k, v] of CARS) { (map.moreCars = map.moreCars || []).push({ x, y, dir, k, t: v }); for (const o of [-1.3, 0, 1.3]) t.solid(x + Math.cos(dir) * o, y + Math.sin(dir) * o, 0.95); }
    },
    looks() { SC.LOOKS_MORE[NAME] = { k: 'claybuff', h: MAIN, roof: 'own', add: [['fijiRoof']], zones: [{ at: [700.35, 1025.7, 711.5, 1042.2], h: WING, roof: 'own' }] }; },
  });

  // Three roofs that run into each other. The back slope is one plane from end to end, cut only by the wing.
  SC.fijiRoof = ({ roof }) => {
    const c = SC.tint(SLATE), col = [c.r, c.g, c.b], z = [0, 0], face = (...p) => {
      const q = p.map(([x, y, h]) => [x, h, y]), [a, b, d] = q, u = b.map((v, i) => v - a[i]), w = d.map((v, i) => v - a[i]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const L = Math.hypot(...n) * (n[1] < 0 ? -1 : 1); n = n.map((v) => v / L);
      for (let i = 2; i < q.length; i++) roof.tri(q[0], q[i - 1], q[i], n, z, z, z, col);
    };
    const e = MAIN, S = 1033.8 + O;
    // West wing: hipped at the front, steeper than the rest.
    const x0 = 676.9 - O, x1 = 684.7 + O, xm = (x0 + x1) / 2, rise = (xm - x0) * WEST, yn = 1020.3 - O, y0 = yn + (xm - x0), y1 = S - rise / PITCH, t = e + rise;
    face([x0, yn, e], [x1, yn, e], [xm, y0, t]); face([x0, yn, e], [x0, S, e], [xm, y1, t], [xm, y0, t]); face([x1, yn, e], [x1, S, e], [xm, y1, t], [xm, y0, t]); face([x0, S, e], [x1, S, e], [xm, y1, t]);
    // Middle: a high ridge with a strip of flat along the top, hipped at its east end.
    const up = 4.7, run = up / PITCH, xe = 694.1 + O, yf = 1023.4 - O, a = x1 - up / WEST, b = xe - run, T = e + up;
    face([x1, S, e], [xe, S, e], [b, S - run, T], [a, S - run, T]); face([xm, yf, e], [xe, yf, e], [b, yf + run, T], [a, yf + run, T]); face([xe, yf, e], [xe, S, e], [b, S - run, T], [b, yf + run, T]); face([a, yf + run, T], [b, yf + run, T], [b, S - run, T], [a, S - run, T]);
    // East of that the range is narrower, so its ridge is lower. It runs into the wing.
    const yc = 1025.9 - O, half = (S - yc) / 2, m = (S + yc) / 2, r = e + half * PITCH, w = xe - half;
    face([xe, S, e], [705.3, S, e], [705.3, m, r], [w, m, r]); face([w, yc, e], [705.3, yc, e], [705.3, m, r], [w, m, r]);
    // The wing: a steep roof between two stone gables.
    const k = UP / 5.5, d = O * k; for (const [x, s] of [[700.4, -1], [711.4, 1]]) face([x + s * O, 1026, WING - d], [x + s * O, 1041.9, WING - d], [705.9, 1041.9, WING + UP], [705.9, 1026, WING + UP]);
  };

  // Called while the Greek houses are built, so the painted walls share their sheets. kit: SC.houseKit(k).
  SC.fijiHouse = function (k, { floor, site, front }) {
    const { G } = k, fine = 40, b = floor(NAME), s = site(694, 1031, b), A = k.at, stone = [SC.WALL.stone(STONE, 24)], brick = ['#b19b78', '#c4b392'], sash = { c: 1, r: 2, frame: FRAME }, loose = [], { land } = k;
    const spin = (g, x, y, h, col, rx, rz) => loose.push([g, col, A(x - 694, h, y - 1031, rx, 0, rz)]);
    // Thin iron: three sides and no ends are enough for a bar an inch or two thick.
    const thin = (L, r = 0.028) => new G.CylinderGeometry(r, r, L, 3, 1, true), post = (x, y, h0, h1, r) => spin(thin(h1 - h0, r), x, y, (h0 + h1) / 2, IRON, 0, 0);

    // The back, window by window. Two small ones light the stairs.
    front(b, 688.6, 1033.83, SOUTH, 23.4, MAIN, 0.02, brick, (d) => {
      const win = (u, z, w, h, o) => { d.rect(u - 0.08, z - 0.16, w + 0.16, 0.16, COPE); d.win(u, z, w, h, { ...sash, ...o }); };
      for (const u of [0.45, 1.65, 6.6, 8.8, 10.9]) win(u, 1, 1.05, 1.9); for (const u of [1.05, 2.4, 9.2, 10.65]) win(u, 4.4, 1.05, 1.7); win(19.2, 4.4, 0.9, 1.7); win(19.1, 1, 0.9, 1.7);
      win(16.4, 3.9, 0.65, 1.2); win(16.9, 6.5, 0.65, 1.1); d.rect(14.6, 0, 1.2, 2.35, FRAME); d.rect(14.7, 0, 1, 2.25, DOOR); d.rect(15.52, 1, 0.08, 0.16, '#b9b4a6');
      // Vents from the bathrooms, and soot under the kitchen fan.
      for (const u of [5.6, 6.7, 13.2]) for (const z of [3.6, 6.7]) d.rect(u, z, 0.2, 0.16, '#8f8a80'); d.rect(5.7, 3.1, 1.6, 0.9, 'rgba(70,60,48,.18)');
    }, { flat: true, px: fine });
    // The gable at the end of the wing, behind the fire escape. A door opens on each landing.
    front(b, 705.9, 1042.13, SOUTH, 11, WING, UP, stone, (d) => {
      d.rect(0.8, 0.95, 2.2, 2, COPE); d.win(0.9, 1.05, 2, 1.8, { ...sash, c: 2 }); d.win(4.8, 1, 1.1, 1.8, sash); d.win(8.7, 1, 1.1, 1.8, sash);
      d.rect(1.1, 3.6, 1, 2.1, DOOR); d.win(4.9, 4.4, 1.1, 1.6, sash); d.win(8.6, 4.4, 1, 1.6, sash); d.rect(2.6, 7.1, 1, 2, DOOR); d.win(5.8, 7.9, 1, 1.4, sash); d.win(7.8, 7.5, 0.8, 1.2, sash); d.rect(4, 9.8, 0.8, 1.7, DOOR);
    }, { px: fine });
    // The gable to R Street.
    front(b, 705.9, 1025.77, NORTH, 11, WING, UP, stone, (d) => {
      for (const u of [1.5, 4.9, 8.3]) { d.win(u, 0.9, 1.2, 2.1, { ...sash, c: 2, r: 3 }); for (const q of [-0.55, 1.3]) d.rect(u + q, 0.85, 0.45, 2.2, '#24282b'); d.win(u + 0.1, 4.3, 1, 1.6, sash); }
      for (const u of [3.5, 6.5]) d.win(u, 7.6, 1, 1.5, sash); d.win(5.1, 10.3, 0.8, 1.2, sash);
    }, { px: fine });

    // Stone copings up both gables, kneelers at their feet, and the chimney on the back one.
    const L = Math.hypot(5.7, UP + 0.15), tilt = Math.atan2(UP + 0.15, 5.7);
    for (const y of [1026, 1041.95]) for (const e of [-1, 1]) { spin(k.box(L, 0.2, 0.5), 705.9 + e * 2.85, y, WING + UP / 2 + 0.12, COPE, 0, -e * tilt); s.box(...(e < 0 ? [700.1, 700.75] : [711.05, 711.7]), y - 0.28, y + 0.28, WING - 0.55, WING + 0.1, COPE); }
    s.box(705.2, 706.6, 1041.1, 1042.2, 11.6, 15, '#bda880'); s.box(705.1, 706.7, 1041, 1042.3, 15, 15.2, COPE); for (const x of [705.6, 706.2]) s.rod(x, 1041.65, 15.2, 15.6, 0.16, 0.14, '#8a5a44', 8);

    // Gutters along each eave, broken where a dormer cuts through.
    const gutter = (x0, x1, y0, y1, h, gaps = []) => { let from = x0; for (const g of gaps) { s.box(from, g - 1.2, y0, y1, h - 0.24, h + 0.02, LEAD); from = g + 1.2; } s.box(from, x1, y0, y1, h - 0.24, h + 0.02, LEAD); };
    gutter(676.6, 700.2, 1033.8, 1034.12, MAIN, BACK); gutter(676.6, 685, 1019.98, 1020.3, MAIN, [680.8]); gutter(684.7, 694.4, 1023.08, 1023.4, MAIN, [FRONT[0]]); gutter(694.1, 700.4, 1025.58, 1025.9, MAIN, [FRONT[1]]);
    s.box(676.58, 676.9, 1020, 1022.7, MAIN - 0.24, MAIN + 0.02, LEAD); s.box(676.58, 676.9, 1024.1, 1034.1, MAIN - 0.24, MAIN + 0.02, LEAD); s.box(684.7, 685.02, 1020, 1023.4, MAIN - 0.24, MAIN + 0.02, LEAD); s.box(694.1, 694.42, 1023.1, 1025.9, MAIN - 0.24, MAIN + 0.02, LEAD); s.box(700.08, 700.4, 1034, 1041.7, WING - 0.42, WING - 0.2, LEAD); s.box(711.4, 711.72, 1026.2, 1041.7, WING - 0.42, WING - 0.2, LEAD);
    for (const [x, y, h] of [[678.9, 1033.92, MAIN], [682.4, 1033.92, MAIN], [699.7, 1033.92, MAIN], [684.6, 1020.18, MAIN], [677.1, 1020.18, MAIN], [700.28, 1041.5, WING]]) s.rod(x, y, 0.05, h - 0.2, 0.06, 0.06, LEAD, 5);

    // Dormers standing on the wall: a pair of sashes under a flat lead roof. e: 1 at the back, -1 at the front.
    const wall = (x, y, e) => { const q = (a, c) => (e > 0 ? [y + a, y + c] : [y - c, y - a]); s.box(x - 1.15, x + 1.15, ...q(-1.4, 0.3), 7.2, 9.1, FRAME); s.box(x - 1.4, x + 1.4, ...q(-2, 0.55), 9.1, 9.24, SLATE); s.box(x - 1.25, x + 1.25, ...q(0, 0.4), 7.08, 7.2, COPE); for (const a of [-0.98, 0.08]) { s.box(x + a, x + a + 0.9, ...q(0.3, 0.32), 7.35, 8.12, PANE); s.box(x + a, x + a + 0.9, ...q(0.3, 0.32), 8.18, 8.95, '#3d4f59'); } };
    for (const x of BACK) wall(x, 1033.8, 1); wall(680.8, 1020.3, -1); wall(FRONT[0], 1023.4, -1); wall(FRONT[1], 1025.9, -1);
    // Dormers up on the slopes of the wing, their roofs running back into the slates.
    const shed = (y, e, at, w, h) => { const X = (v) => 705.9 + e * (5.5 - v), z = WING + (at * UP) / 5.5, bx = (p, q) => [Math.min(X(p), X(q)), Math.max(X(p), X(q))]; s.box(...bx(at, at + 1.3), y - w, y + w, z - 0.1, z + h, FRAME); for (const [p, q] of w > 0.7 ? [[-w + 0.14, -0.05], [0.05, w - 0.14]] : [[-w + 0.12, w - 0.12]]) s.box(...bx(at - 0.02, at), y + p, y + q, z + 0.2, z + h - 0.14, PANE); const back = Math.min(5.4, at + ((h + 0.5) * 5.5) / UP), tz = WING + (back * UP) / 5.5 + 0.03; s.face(SLATE, [X(at - 0.25), y - w - 0.2, z + h], [X(at - 0.25), y + w + 0.2, z + h], [X(back), y + w + 0.2, tz], [X(back), y - w - 0.2, tz]); };
    shed(1035.7, -1, 0.9, 1.05, 1.4); shed(1039.7, -1, 0.9, 1.05, 1.4); shed(1037.7, -1, 3.1, 0.45, 1.1); for (const y of [1029.4, 1034, 1038.6]) shed(y, 1, 0.9, 1.05, 1.4);

    // The way in from R Street: a stone surround in the corner by the gable. At the back, a slab over the kitchen door.
    s.box(697.2, 700.1, 1025.2, 1025.95, -0.4, 3, COPE); s.box(697.9, 699.4, 1025.14, 1025.22, 0, 2.4, '#2f2622'); s.box(696.6, 700.3, 1023.9, 1025.9, -0.6, 0.04, '#b8ae99'); s.box(690.7, 694.7, 1033.8, 1035, 2.62, 2.8, '#cbbd9d');

    // Iron stairs. A flight runs from one point to another; lane is the middle of its width, along: 'x' or 'y'.
    const flight = (along, lane, a, h0, c, h1) => {
      const run = c - a, drop = h1 - h0, len = Math.hypot(run, drop), n = Math.max(2, Math.round(Math.abs(drop) / 0.23)), X = along === 'x', p = (u, v) => (X ? [u, v] : [v, u]), turn = Math.atan2(drop, run), rx = X ? 0 : -turn, rz = X ? turn : 0;
      for (const e of [-0.4, 0.4]) { const q = p((a + c) / 2, lane + e), h = (h0 + h1) / 2; spin(X ? k.box(len, 0.24, 0.05) : k.box(0.05, 0.24, len), ...q, h - 0.06, IRON, rx, rz); for (const up of [0.5, 0.92]) spin(thin(len), ...q, h + up, IRON, X ? 0 : rx + S90, X ? rz + S90 : 0); }
      for (let i = 0; i < n; i++) { const u = a + (run * (i + 0.5)) / n, h = h0 + (drop * (i + 0.5)) / n, q = p(u, lane), [dx, dy] = X ? [0.13, 0.38] : [0.38, 0.13]; s.face(IRON, [q[0] - dx, q[1] - dy, h], [q[0] - dx, q[1] + dy, h], [q[0] + dx, q[1] + dy, h], [q[0] + dx, q[1] - dy, h]); }
      for (const e of [-0.4, 0.4]) for (const v of [0.08, 0.5, 0.92]) { const q = p(a + run * v, lane + e), h = h0 + drop * v; post(...q, h, h + 0.92); }
    };
    const deck = (x0, x1, y0, y1, h) => { s.box(x0, x1, y0, y1, h - 0.05, h, '#33363a'); s.box(x0, x1, y1 - 0.06, y1, h - 0.24, h, IRON); s.box(x0, x0 + 0.06, y0, y1, h - 0.24, h, IRON); s.box(x1 - 0.06, x1, y0, y1, h - 0.24, h, IRON); };
    const rail = (x0, y0, x1, y1, h) => { const D = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(D / 1.2)); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n; post(x, y, h, h + 1); } const X = Math.abs(x1 - x0) > Math.abs(y1 - y0); for (const z of [0.35, 0.68, 1]) spin(thin(D), (x0 + x1) / 2, (y0 + y1) / 2, h + z, IRON, X ? 0 : S90, X ? S90 : 0); };
    // On the wing: three landings, each flight coming down to the east.
    const near = 1042.15, mid = 1043, far = 1043.85, lane = 1043.42;
    deck(700.9, 710.2, near, mid, 3.5); deck(700.9, 703.2, mid, far, 3.5); deck(707.8, 710.2, mid, far, 3.5); deck(702.2, 710.2, near, mid, 7); deck(702.2, 703.6, mid, far, 7); deck(707.4, 710.2, mid, far, 7); deck(702.9, 704.9, near, far, 9.7);
    flight('x', lane, 703.2, 3.5, 707.4, 0); flight('x', lane, 703.6, 7, 707.8, 3.5); flight('x', lane, 704.9, 9.7, 707.4, 7);
    for (const [x0, x1, h] of [[700.9, 703.2, 3.5], [707.8, 710.2, 3.5], [702.2, 703.6, 7], [707.4, 710.2, 7], [702.9, 704.9, 9.7]]) rail(x0, far, x1, far, h); for (const [x, h] of [[700.92, 3.5], [710.18, 3.5], [702.22, 7], [710.18, 7], [702.92, 9.7]]) rail(x, near, x, far, h); rail(703.2, mid, 707.8, mid, 3.5); rail(703.6, mid, 707.4, mid, 7);
    for (const [x, h] of [[701, 3.5], [706, 6.8], [710.1, 7]]) s.box(x - 0.06, x + 0.06, far - 0.12, far, -0.3, h, IRON); s.box(702.24, 702.36, far - 0.12, far, 3.5, 7, IRON); for (const x of [702.94, 704.8]) s.box(x - 0.05, x + 0.05, far - 0.1, far, 7, 9.7, IRON);
    // On the west wall: down from a door in the roof to the second floor, round the corner, and down along the back.
    s.box(676.6, 678.4, 1022.85, 1023.95, 7.2, 9.35, '#5a5349'); s.box(676.35, 678.8, 1022.7, 1024.1, 9.35, 9.47, SLATE); s.box(676.56, 676.6, 1022.98, 1023.82, 7.22, 9.2, DOOR);
    deck(675.55, 676.88, 1022.6, 1024.4, 7.2); rail(675.57, 1022.6, 675.57, 1024.4, 7.2); rail(675.57, 1022.62, 676.88, 1022.62, 7.2); flight('y', 676.1, 1024.4, 7.2, 1028.8, 3.6);
    deck(675.55, 676.88, 1028.8, 1034.9, 3.6); deck(676.88, 677.4, 1033.95, 1034.9, 3.6); rail(675.57, 1028.8, 675.57, 1034.88, 3.6); rail(675.57, 1034.88, 677.4, 1034.88, 3.6); flight('x', 1034.42, 677.4, 3.6, 681.6, 0);
    for (const y of [1023, 1024.2, 1029.2, 1032, 1034.6]) { const h = y < 1026 ? 7.1 : 3.5; spin(k.box(1.55, 0.07, 0.07), 676.25, y, h - 0.55, IRON, 0, -0.75); }

    // The kitchen fan's duct going up the wall, its unit, and a pipe through the roof.
    s.box(683, 683.9, 1033.85, 1034.6, 0.9, 3.4, '#8d9497'); s.box(683.05, 683.85, 1033.85, 1034.3, 3.4, 3.7, '#7d8487'); s.box(683, 686, 1033.95, 1035.1, 0, 0.95, '#858c8f'); s.box(684.4, 685.4, 1034.1, 1034.95, 0.95, 1.6, '#70777a'); s.rod(698.9, 1032.3, 9, 14, 0.2, 0.2, '#a98a68', 8); s.rod(698.9, 1032.3, 14, 14.25, 0.34, 0.3, LEAD, 8);
    s.done(); k.add(loose, 694, 1031, 0, b - land.height(694, 1031)); yard(k);
  };

  function yard(k) {
    const { G, land, box, rod, at: A } = k, h = land.height;
    // The big cooling unit in the corner, yellow posts, hoops for bikes, and the bins down in the lot.
    k.add([[box(2.8, 2.1, 2.1), '#8f9a94', A(0, 1.15, 0)], [box(2.9, 0.12, 2.2), '#6c7672', A(0, 0.08, 0)], ...[-0.7, 0.7].map((x) => [rod(0.5, 0.5, 0.22, 12), '#5b6460', A(x, 2.3, 0)]), ...Array.from({ length: SC.lite ? 5 : 9 }, (_, i) => [box(0.04, 1.7, 2.14), '#76817c', A(-1.2 + i * (SC.lite ? 0.6 : 0.3), 1.15, 0)])], 698.4, 1035.2);
    for (const [x, y] of POSTS) k.add([[rod(0.07, 0.07, 1.15, 8), '#d9c890', A(0, 0.55, 0)]], x, y);
    k.add([0, 0.8, 1.6].map((z) => [new G.TorusGeometry(0.36, 0.025, 3, 8, Math.PI), '#8d9294', A(0, 0.42, z)]), 699.6, 1038.9);
    for (const [x, y, col] of BINS) k.add([[box(1.35, 1.1, 1.9), col, A(0, 0.68, 0)], [box(1.45, 0.08, 2), IRON, A(0, 1.26, 0)], [box(0.08, 0.16, 2.1), IRON, A(-0.7, 0.9, 0)]], x, y);
    // The wall, and wire on posts along the top of it.
    k.wall(FENCE, 0.6, 0.26, '#a9a294'); const s = new SC.Soup(), TOP = 1.75;
    for (let i = 1; i < FENCE.length; i++) {
      const [a, b] = [FENCE[i - 1], FENCE[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 2.6), dir = Math.atan2(b[1] - a[1], b[0] - a[0]), p = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      for (let j = 0; j <= n; j++) {
        const q = p(j / n); if (j || i === 1) k.add([[rod(0.035, 0.035, 1.3, 6), '#8d9396', A(0, 1.15, 0)]], ...q); if (j === n) break;
        const r = p((j + 1) / n), y0 = h(...q), y1 = h(...r), d = L / n, c = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]; s.quad([q[0], y0 + 0.62, q[1]], [r[0], y1 + 0.62, r[1]], [r[0], y1 + TOP, r[1]], [q[0], y0 + TOP, q[1]], [Math.sin(dir), 0, -Math.cos(dir)], [[0, 0], [d, 0], [d, TOP - 0.62], [0, TOP - 0.62]], [1, 1, 1]);
        k.add([[box(d, 0.045, 0.045), '#8d9396', A(0, (y0 + y1) / 2 + TOP - h(...c), 0, 0, 0, Math.atan2(y1 - y0, d))]], ...c, dir);
      }
    }
    const m = s.mesh(new G.MeshLambertMaterial({ map: SC.chainLink(), transparent: true, alphaTest: 0.02, side: G.DoubleSide, vertexColors: true })); m.name = 'fiji fence'; k.scene.add(m);
  }
})((globalThis.SC = globalThis.SC || {}));
