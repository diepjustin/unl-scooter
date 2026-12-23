// The heart of City Campus: Broyhill Plaza and its fountain, the lawn and colonnade north of it, both fronts of the union, Selleck, Gaughan and Canfield.
// Shapes and sizes follow overhead photos, street views and campus photographs. Points are map metres: x east, y south.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, STONE = '#dccfb8', PALE = '#cfc6b6', BRICK = '#8b4838', IRON = '#1d1f21', RED = '#c8202c', CLAY = '#8a4c3c', FRAME = '#efece4';
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], within = (x0, y0, x1, y1) => (w) => w.p.every(([x, y]) => x > x0 && y > y0 && x < x1 && y < y1);
  // The pool is a quarter fan. OUT is its rim, IN the edge of deep water; the bands between go down like steps.
  const curve = (p) => { const o = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < 4; j++) { const t = j / 4, [a, b, c, d] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]]; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } return [...o, p[p.length - 1]]; };
  const OUT = curve([[672, 844], [676.2, 848.2], [680.5, 852.6], [683.5, 854.8], [687.5, 856.4], [692, 857], [696.5, 856.4], [700.8, 854.2], [704, 851]]), IN = curve([[675.4, 844], [678.6, 847.6], [682, 851.2], [684.3, 852.8], [688, 854.4], [692, 855], [696, 854.3], [699.2, 852.6], [701.6, 850.2]]), BACK = [[704.4, 850], [698, 843.9]], POOL = [...OUT, ...BACK];
  // Round tree beds west of the pool, long ones east of it.
  const ROUND = [[648.8, 853.5], [663.5, 853.5], [656, 861], [670.5, 861], [648.5, 868.5], [663, 868.5]], LONG = [[715.5, 851.2, 728.5, 854.6], [711, 859.5, 728.5, 863.1], [707.5, 868.2, 728, 871.2]], KERB = [[732.3, 836.7, 735, 846], [731.4, 859.7, 735, 863.5]];
  const BENCH = [[717.2, 850.7], [727, 850.7], [722.2, 854.9], [713.2, 859.2], [722, 859.2], [717.3, 863.3], [727, 863.3], [712.4, 868], [722.3, 868]];
  const TABLE = [[712.3, 853.5], [708.6, 860.6], [709.4, 866.9], [726.4, 858.1], [716.8, 858.1], [656, 856.7], [659.6, 861.0], [655.8, 865.3], [670.6, 865.4], [663.4, 857.8]];
  const LAMP = [[677.5, 866.8], [706.5, 868.6], [719.6, 866.9], [734.3, 868], [642.6, 857.6], [674.2, 849.6]], BLACK = [[682, 831.4], [691.2, 811.5], [714.5, 830.6]];
  const SLING = [664.4, 668.6, 672.8, 677, 681.2, 685.4], CRAB = [[666, 837.9], [674.5, 837.9], [683, 837.9], [712.5, 838], [718, 838.6], [723, 838.2], [726, 841], [715.4, 841]];
  // The screen wall at the corner of Meier Commons: piers with openings between them, and one wide gap for the walk.
  const SCREEN = [[660, 812.5], [664.4, 818.9], [673.4, 830.2]], screenAt = (s) => { const L = 22.3, t = s / L, a = mix(SCREEN[0], [664.6, 820.6], t), b = mix([664.6, 820.6], SCREEN[2], t), p = mix(a, b, t); return { x: p[0], y: p[1], d: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
  const PIERS = [[0, 1.4], [3.6, 5], [10.4, 11.8], [14, 15.4], [17.6, 19], [20.9, 22.3]], GAPS = [[1.4, 3.6], [11.8, 14], [15.4, 17.6], [19, 20.9]];
  const FLOOR = [[640.4, 846.5], [650, 846.2], [654.5, 842.6], [657.6, 833.4], [735.6, 832.9], [735.6, 877], [640.4, 877]], NICHE = [[686.4, 875], [695.4, 875], [695.4, 880], [686.4, 880]], PANEL = [[682, 853], [702, 853], [702, 874.5], [682, 874.5]], SOUTH = [[661.4, 971.8], [721.4, 971.8], [727.4, 976], [727.4, 991.6], [657, 991.6], [657, 976]];
  const DOORS = [['Burnett Hall', 454.9, 738.7], ['Andrews Hall', 576.8, 740]];
  const STRIPS = [[758.5, 851.6, 785.2, 854.3], [791.2, 851.6, 818, 854.3], [502.6, 917, 526.6, 919.7]]; // Beds kept free of the usual clipped hedge.
  const BOLLARD = [509.2, 513.6], POSTS = [[486.6, 547.6], [504.6, 547.4], [531.5, 547.4]], TABLE2 = [489.6, 532.4];
  const FLAGS = [629.4, 631.4, 633.4], NSPOT = [815.5, 983.45];
  const box4 = ([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], disc = (x, y, r, n = 18) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, y + Math.sin(i / n * 6.2832) * r]);

  // The union's north fronts: five brick arches and a wider stone one at the outer end, with a covered walk behind them.
  const FRONTS = [{ brick: [[655.4, 875.96], [679.7, 876.33]], stone: [[648.6, 875.46], [655.4, 875.56]] }, { brick: [[702.2, 876.22], [726.6, 876.22]], stone: [[726.6, 875.74], [733.5, 875.74]] }];
  const footings = () => FRONTS.flatMap(({ brick: [a, b], stone: [c, d] }) => [...[0, 1, 2, 3, 4, 5].map((i) => [...mix(a, b, i / 5), i % 5 ? 1.1 : 0.7]), [...mix(c, d, 0.08), 1.1], [...mix(c, d, 0.92), 1.1]]);
  const POLES = [[737.4, 895.6], [737.4, 901.2], [737.4, 906.8]];

  function change(map, t) {
    { const b = map.buildings.find((q) => q.n === 'Andrews Hall'); b.o = b.o.filter(([x, y]) => !(x > 576.5 && x < 577.3 && y > 739.5)); } // One straight wall, not two that meet at the door.
    // Ways through: both covered walks of the union, the gap under Gaughan's silver bridge, and the drive through the Q Street garage.
    map.passes.push({ a: [649.2, 877.1], b: [679, 877.1], w: 3.9 }, { a: [702.9, 877.1], b: [733.4, 877.1], w: 3.9 }, { a: [735.3, 893.9], b: [735.3, 909], w: 7.2 }, { a: [555.6, 1136.2], b: [555.6, 1177.8], w: 6.4 });
    for (const [x, y, w] of footings()) t.solid(x, y + 0.25, w * 0.5); for (const q of POLES) t.solid(...q, 0.25);
    t.ground('paved', [[731.4, 876], [736, 877], [739.5, 880], [743, 882.4], [748, 882.6], [748, 885.4], [742.6, 892.8], [739.4, 893.4], [731.4, 893.4]]); t.ground('paved', [[731.2, 909.2], [739.3, 909.2], [739.2, 914.6], [738.2, 916.4], [738.2, 930.4], [736.1, 930.4], [736.1, 912.4], [731.3, 912.4]]);
    t.noTrees(731, 878, 742, 930); t.noThings(730, 878, 742, 930); t.way('service', 5, [[555.4, 1135.7], [555.6, 1178], [557.3, 1181.2], [562, 1181.4]]);
    map.view = [689, 850.5, 15.5, 1.35]; // The title camera circles inside the ring of trees.
    // Paving from the union to the lawn, wall to street, with no grass in it.
    map.areas = map.areas.filter((a) => !(a.k === 'water' && Math.hypot(a.p[0][0] - 674.3, a.p[0][1] - 843.9) < 1));
    t.ground('paved', FLOOR); t.ground('paved', NICHE);
    t.ground('plaza', PANEL); t.ground('water', POOL);
    t.ground('lawn', [[660, 836.4], [699.4, 836.4], [699.4, 842], [660, 842]]);
    // The walks that ran over the old grass now go round the beds, the pool and the raised terrace.
    const old = map.ways, has = (w, x, y) => w.p.some((q) => Math.hypot(q[0] - x, q[1] - y) < 0.05);
    map.ways = old.filter((w) => !(within(640, 833, 739, 874)(w) && (has(w, 704.8, 842.8) || has(w, 707.8, 846.6) || has(w, 704.7, 838.2) || has(w, 704.7, 836.4) || has(w, 672.4, 854.4) && has(w, 656, 840.2))) && !(w.k === 'steps' && within(680, 965, 705, 981)(w)));
    for (const w of map.ways) for (const q of w.p) { if (Math.hypot(q[0] - 662.5, q[1] - 845.9) < 0.05) { q[0] = 662; q[1] = 847.4; } if (Math.hypot(q[0] - 674.8, q[1] - 829.3) < 0.05) { q[0] = 676.6; q[1] = 829; } if (Math.hypot(q[0] - 674, q[1] - 828.3) < 0.05) { q[0] = 675.6; q[1] = 827.6; } }
    const MOVE = [[684.5, 977.5, 680, 980.6], [686.2, 979.7, 686.2, 981.2], [691.2, 979.8, 691.2, 981.2], [696.6, 979.9, 696.6, 981.2], [699, 977.3, 703, 980.6], [667.3, 977.5, 667.3, 980], [715.9, 977.5, 715.9, 980]];
    for (const w of map.ways) for (const q of w.p) for (const m of MOVE) if (Math.hypot(q[0] - m[0], q[1] - m[1]) < 0.05) { q[0] = m[2]; q[1] = m[3]; }
    t.way('path', 2.8, [[656, 840.2], [657.4, 844], [662, 847.4], [670.5, 852.8], [672.4, 854.4], [677.5, 859.4], [684, 860.8], [690.7, 860.8], [697.7, 860.2], [704.9, 855.9]]);
    t.way('path', 2.8, [[737.9, 846.5], [730.2, 846.7], [713.5, 847.6], [704.9, 855.9], [704.9, 865], [730.2, 865.1], [737.9, 865.2]]);
    t.noTrees(640.5, 832.5, 737, 877); t.noTrees(656, 806, 727, 832.5); t.noThings(640.2, 826, 737, 877);
    map.marks = map.marks.filter((m) => !(m.k === 'umbrella' && m.x > 640 && m.x < 740 && m.y > 840 && m.y < 915));
    ROUND.forEach(([x, y], i) => t.tree(x, y, 'locust', 4.4 + (i % 3) * 0.3, 9.4 + (i % 2) * 0.9));
    for (const [x, y, h] of [[718, 853], [726, 853, 10.4], [713.6, 861.4], [722, 861.4, 10], [733.4, 861.6], [711, 869.7, 9], [717.6, 869.7, 10.2], [725, 869.7]]) t.tree(x, y, 'locust', 4.5, h || 9.6);
    for (const [x, y] of CRAB) t.tree(x, y, 'crab', 2.75, 4.7);
    // Low spreading juniper fills the round and long beds under the trees.
    ROUND.forEach(([x, y], j) => { for (let i = 0; i < 11; i++) { const far = i < 7, a = (far ? i * 0.898 : i * 1.571) + j, q = far ? 1.55 + ((i * 7 + j) % 3) * 0.12 : 0.62; t.plant(x + Math.cos(a) * q, y + Math.sin(a) * q, 'juniper', 1.05, 0.46 + ((i + j) % 3) * 0.12); } });
    for (const [x0, y0, x1, y1] of LONG) t.fillBed(x0 + 0.5, y0 + 0.6, x1 - 0.7, y1 - 0.6, 'juniper', 1.1, 0.58, 1.45);
    t.fillBed(690.4, 836.8, 699, 841.6, 'prairie', 0.75, 1.0, 1.05); t.fillBed(710, 836.6, 714, 841.6, 'juniper', 0.9, 0.6, 1.6);
    // The drive inside the 14th Street gate has cars nose-in on both sides; juniper and flags stand at its ends.
    for (const w of map.ways) if (w.k === 'road' && has(w, 638.2, 938.8)) w.w = 7;
    map.areas.push({ k: 'parking', p: [[629.2, 945], [629.2, 973.6], [647.6, 973.6], [647.6, 945]] }); t.noTrees(628, 940, 648.4, 977); t.noThings(626, 976, 649, 992); t.noThings(632, 940, 635.5, 944.5);
    t.fillBed(626.8, 988.2, 632.2, 991, 'juniper', 1.2, 0.6, 1.5); t.fillBed(642.6, 988.2, 647, 991, 'juniper', 1.2, 0.6, 1.5); for (const x of FLAGS) t.solid(x, 926.6, 0.3);
    // Wick: the big bronze N on its drum, and the tiled garden wall along R Street.
    t.ground('paved', [[808, 980.4], [825, 980.4], [825.6, 986], [806.6, 986]]); t.noTrees(806, 976, 827, 988); t.noThings(806, 978, 864, 987); t.solid(NSPOT[0], NSPOT[1], 1.8); t.solidLine([830.5, 983.6], [862, 983.6], 0.4); t.row([[831, 982.3], [861, 982.3]], 'shrub', 0.8, 1.5, 1.1);
    for (const x of [835, 844, 853, 860]) t.tree(x, 979.4, 'crab', 2.4, 4.8); t.solidLine([783.3, 815.8], [793.9, 815.8], 0.2);
    // Burnett and Andrews' south doors: a warm concrete apron, dark spreading yews on one side, bare mulch and thin shrubs on the other.
    for (const [, x, y] of DOORS) { t.ground('paved', [[x - 8.2, y], [x + 8.2, y], [x + 8.6, y + 5], [x + 12.5, y + 8.5], [x - 12.5, y + 8.5], [x - 8.6, y + 5]]); t.ground('mulch', [[x - 34, y], [x - 8.2, y], [x - 8.6, y + 4.4], [x - 34, y + 3]]); t.ground('mulch', [[x + 8.2, y], [x + 34, y], [x + 34, y + 3], [x + 8.6, y + 4.4]]); t.noTrees(x - 9, y, x + 9, y + 9); t.noThings(x - 9, y, x + 9, y + 9);
      t.fillBed(x - 32, y + 0.9, x - 9.6, y + 3, 'juniper', 1.2, 1.25, 1.5); t.fillBed(x + 10, y + 1, x + 32, y + 2.6, 'shrub', 0.75, 1.15, 2.6); for (const s of [-1, 1]) for (const q of [0.8, 2, 3.2]) t.solid(x + s * 7.1, y + q, 0.8); }
    // Spreading juniper fills Selleck's corner of 14th Street, and the last bed of the union plaza opposite.
    t.ground('mulch', [[743.6, 840], [749.6, 840], [749.6, 852.8], [757, 853.2], [757, 861.6], [743.6, 861.6]]); t.fillBed(744.4, 853.4, 756.4, 861, 'juniper', 1.4, 0.95, 1.7); t.fillBed(744.4, 840.6, 749, 852.6, 'juniper', 1.3, 0.9, 1.7); t.fillBed(KERB[1][0] + 0.4, KERB[1][1] + 0.5, KERB[1][2] - 0.4, KERB[1][3] - 0.4, 'juniper', 1, 0.5, 1.2);
    // Selleck's south front: small cone-shaped junipers either side of the passage, in a strip of mulch.
    for (const b of STRIPS) t.ground('paved', box4(b));
    for (const [x, h] of [[784, 2.1], [781.9, 1.6], [779.8, 2], [777.4, 1.9], [775.1, 1.7], [792.4, 2.3], [794.8, 2], [797, 1.8], [799.1, 2.2], [801.3, 2], [803.4, 1.6]]) t.tree(x, 853, 'cedar', h * 0.44, h);
    // Love Library's south foot: mulch and low shrubs between the two doors.
    t.fillBed(503.2, 918, 526, 919.2, 'juniper', 0.8, 0.45, 1.3);
    for (let i = 1; i < BOW.length; i++) t.solidLine(BOW[i - 1], BOW[i], 0.35); for (const q of PINS) t.solid(...q, 0.15);
    // In front of the Coliseum: small trees in the two beds, low hedge along the walk, lamps, bollards and a picnic table.
    for (const [x, y, w, h] of [[496.4, 539, 2, 4.4], [499.2, 538.6, 1.7, 3.8], [507.4, 539.2, 1.8, 4], [509.6, 538.4, 1.5, 3.3], [526.4, 539, 1.7, 3.6], [537.6, 538.8, 2, 4.3]]) t.tree(x, y, 'crab', w, h); for (const [x, y] of [...POSTS, ...BOLLARD.map((x) => [x, 551.5])]) t.solid(x, y, 0.25); t.solid(...TABLE2, 0.95);
    // Things to bump into.
    for (const x of SLING) t.solid(x, 840.9, 0.2);
    for (const [x, y] of ROUND) for (let i = 0; i < 6; i++) t.solid(x + Math.cos(i * 0.6 - 2.6) * 2.5, y + Math.sin(i * 0.6 - 2.6) * 2.5, 0.4);
    for (const [x, y] of BENCH) for (const o of [-0.8, 0, 0.8]) t.solid(x + o, y, 0.35); for (const [x, y] of TABLE) t.solid(x, y, 1.05); for (const [x, y] of [...LAMP, ...BLACK]) t.solid(x, y, 0.3);
    t.solidLine([660, 842.2], [699.5, 842.2], 0.5); t.solidLine([660, 843.4], [672, 843.4], 0.5); t.solidLine([660, 836.6], [660, 842], 0.4); t.solidLine([660, 836.4], [699.5, 836.4], 0.35);
    for (const [a, b] of [[[699.5, 836.2], [709.4, 836.2]], [[709.4, 836.2], [709.4, 842.6]], [[709.4, 842.6], [711.3, 843.4]], [[711.3, 843.4], [704.8, 850]]]) t.solidLine(a, b, 0.4);
    t.solidLine([709.6, 836.8], [728, 836.8], 0.35); t.solidLine([711.3, 842.8], [728, 842.8], 0.4); t.solidLine([728.4, 837], [728.4, 842.8], 0.35);
    for (const [x, y] of [[682, 853], [680.5, 855.3], [642.4, 860.6], [642.4, 862], [733.4, 869.4], [733.4, 871]]) t.solid(x, y, 0.8);
    for (const x of [686.6, 692.6]) t.solid(x, 858, 0.4); for (const [x, y] of [[742, 890.6], [745, 888.2], [747.4, 885.6]]) t.solid(x, y, 0.35);
    // Meier Commons: brick strip inside the screen, yew outside it.
    t.ground('bricks', [[661.4, 806], [664.2, 805.4], [667.6, 813], [673, 819.6], [679.6, 827], [681, 832.4], [673.8, 832.6], [672.6, 827.6], [665, 819.4], [661.2, 812.4]]);
    for (const [s0, s1] of PIERS) for (const s of [s0 + 0.3, s1 - 0.3]) { const p = screenAt(s); t.solid(p.x, p.y, 0.65); } for (const [s0, s1] of GAPS) for (let s = s0; s <= s1; s += 0.6) { const p = screenAt(s); t.solid(p.x, p.y, 0.5); }
    t.row([[651.4, 820.5], [654.6, 826.6]], 'yew', 1, 1.8); t.fillBed(665, 824.4, 669.4, 830, 'juniper', 1.1, 0.6, 1.5);
    // The union's south forecourt: bare concrete to the kerb, two beds, a few oaks.
    t.ground('paved', SOUTH); t.noTrees(661.2, 971, 728, 992); t.noThings(661, 971, 728, 988);
    for (const [x, y, h] of [[675, 988.6, 14.5], [707, 988.2, 15.4], [719.5, 988.4, 13.6]]) t.tree(x, y, 'redoak', 5.6, h);
    for (const x of [674.6, 678.2, 704.8, 708.6, 713.4]) t.tree(x, 974.7, 'crab', 1.8, 3.9); for (const [x, w] of [[665, 6], [710.6, 9]]) t.fillBed(x, 973, x + w, 974.6, 'shrub', 0.7, 0.9, 1.2); for (const x of [669.4, 703.4]) t.fillBed(x, 982.2, x + 10.4, 984, 'shrub', 0.45, 0.5, 0.8);
    for (const [a, b] of [[[683, 972.4], [681.6, 979]], [[700, 972.4], [701.4, 979]], [[681.6, 979.4], [701.4, 979.4]]]) t.solidLine(a, b, 0.4);
  }

  // Draws one stretch of front in metres, measured from its bottom left corner.
  SC.coreFront = front;
  function front(W, H, wall, paint, map = STONE, flip) {
    return { map, bay: W, floor: H, fit: true, wall, draw(c) {
      c.save(); if (flip) { c.translate(256, 0); c.scale(-1, 1); } c.scale(256 / W, 256 / H);
      const R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, H - y - h, w, h); };
      const arch = (col, x, y, w, h, rise) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, H - y); c.lineTo(x, H - y - h + rise); if (rise > w * 0.4) c.ellipse(x + w / 2, H - y - h + rise, w / 2, rise, 0, Math.PI, 0); else c.quadraticCurveTo(x + w / 2, H - y - h - rise, x + w, H - y - h + rise); c.lineTo(x + w, H - y); c.closePath(); c.fill(); };
      const win = (x, y, w, h, n, m, { frame = FRAME, rise = 0, bar = 0.06, glass = ['#5b7f97', '#2f4a5e', '#1e3344'] } = {}) => {
        c.save(); if (rise) { arch(frame, x, y, w, h, rise); c.clip(); } else R(frame, x, y, w, h); const g = c.createLinearGradient(x, H - y - h, x + w * 0.6, H - y); glass.forEach((q, i) => g.addColorStop(i / 2, q)); const e = 0.09, pw = (w - e * 2 - bar * (n - 1)) / n, ph = (h - e * 2 - bar * (m - 1)) / m;
        c.fillStyle = g; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) c.fillRect(x + e + i * (pw + bar), H - y - h + e + j * (ph + bar), pw, ph); c.fillStyle = 'rgba(12,14,18,.4)'; c.fillRect(x, H - y - h, w, 0.14); c.restore();
      };
      const say = (t, x, y, size, col, space = 1, font = 'Georgia, serif') => { c.save(); c.translate(x, H - y); c.scale(size / 40, size / 40); c.fillStyle = col; c.font = `700 40px ${font}`; c.textAlign = 'center'; const L = t.length; for (let i = 0; i < L; i++) c.fillText(t[i], (i - (L - 1) / 2) * 34 * space, 14); c.restore(); };
      paint({ c, R, arch, win, say }); c.restore();
    } };
  }

  function looks() {
    const W = SC.WALL, F = SC.FACADES, stone = W.stone(STONE, 42), brick = W.brick(BRICK, '#9f7e6f'), DIM = '#2c2421';
    Object.assign(F, {
      coresouth_plain: { map: STONE, bay: 6, floor: 6, wall: stone, draw() {} }, coresouth_brick: { map: BRICK, bay: 6, floor: 6, wall: brick, draw() {} },
      // North wings: a covered walk behind shallow brick arches, tall white windows above.
      coresouth_wing: front(4.9, 9.6, brick, ({ R, arch, win }) => {
        arch('#734639', 0.42, 0, 4.06, 4.3, 0.5); arch(DIM, 0.55, 0, 3.8, 4.05, 0.45); R('#4a3a33', 0.55, 0, 3.8, 0.25); win(0.95, 0.5, 1.3, 2.3, 3, 4, { glass: ['#3d5262', '#25343f', '#17222b'] }); win(2.65, 0.5, 1.3, 2.3, 3, 4, { glass: ['#3d5262', '#25343f', '#17222b'] });
        for (const x of [0, 4.35]) { R(STONE, x, 0, 0.55, 1.5); R('#b8ad99', x, 1.45, 0.55, 0.08); } R(STONE, 0, 4.75, 4.9, 0.34); R('#a99d89', 0, 4.7, 4.9, 0.06); R(STONE, 1.2, 5.45, 2.5, 0.16); win(1.35, 5.6, 2.2, 1.95, 4, 3); R('#f1eee6', 1.35, 7.55, 2.2, 0.8); R('#cfcac0', 1.35, 7.52, 2.2, 0.05);
      }, BRICK),
      // The same bay with its arch cut out, the stone arch at the end of each wing, and the glass behind them.
      coresouth_arcade: front(4.9, 9.6, brick, ({ c, R, arch, win }) => {
        arch('#734639', 0.42, 0, 4.06, 3.9, 0.5); c.globalCompositeOperation = 'destination-out'; arch('#000', 0.55, -0.2, 3.8, 3.85, 0.45); c.globalCompositeOperation = 'source-over';
        R(STONE, 0, 4.75, 4.9, 0.34); R('#a99d89', 0, 4.7, 4.9, 0.06); R(STONE, 1.2, 5.45, 2.5, 0.16); win(1.35, 5.6, 2.2, 1.95, 4, 3); R('#f1eee6', 1.35, 7.55, 2.2, 0.8); R('#cfcac0', 1.35, 7.52, 2.2, 0.05);
      }, BRICK),
      coresouth_corner: front(6.8, 9.6, brick, ({ c, R, arch, win }) => {
        R(STONE, 0, 0, 6.8, 5.1); for (let y = 0.7; y < 5; y += 0.7) R('#c4b9a6', 0, y, 6.8, 0.03); arch('#c3b8a4', 0.95, 0, 4.9, 3.95, 0.5); c.globalCompositeOperation = 'destination-out'; arch('#000', 1.15, -0.2, 4.5, 3.85, 0.45); c.globalCompositeOperation = 'source-over';
        R('#e6decf', 0, 4.85, 6.8, 0.25); R(STONE, 2.15, 5.45, 2.5, 0.16); win(2.3, 5.6, 2.2, 1.95, 4, 3); R('#f1eee6', 2.3, 7.55, 2.2, 0.8);
      }, BRICK),
      coresouth_glazing: front(4.9, 3.95, brick, ({ R, win }) => { R('#d8d2c6', 0, 0, 4.9, 0.35); for (const x of [0.5, 2.55]) win(x, 0.35, 1.85, 2.9, 3, 4, { glass: ['#4d6474', '#2f414d', '#1d2a33'] }); }, BRICK),
      // The two stone blocks either side of the door.
      coresouth_tower: front(6.8, 11.6, stone, ({ R, arch, win }) => { arch('#c3b8a4', 1.6, 0, 3.6, 4.5, 0.7); arch(DIM, 1.8, 0, 3.2, 4.3, 0.65); win(2.3, 0.4, 2.2, 2.5, 4, 3, { glass: ['#3d5262', '#25343f', '#17222b'] }); R('#c3b8a4', 0, 4.9, 6.8, 0.12); R('#c9bea9', 2.15, 5.5, 2.5, 0.2); win(2.3, 5.7, 2.2, 2.2, 4, 3); R('#f1eee6', 2.3, 7.9, 2.2, 0.85); R('#8a5646', 2.1, 9.7, 2.6, 0.6); R('#c3b8a4', 0, 10.9, 6.8, 0.08); }),
      // The hollow curve between them.
      coresouth_curve: front(9.4, 10.8, stone, ({ c, R, arch, win, say }) => {
        arch('#c3b8a4', 0.5, 0, 8.4, 4.4, 0.6); arch('#4a3029', 0.7, 0, 8, 4.2, 0.55); for (let y = 0.15; y < 3.4; y += 0.15) for (const x of [0.75, 7.95]) R('#5d3c33', x, y, 0.7, 0.1);
        R('#b9aa98', 1.5, 3.28, 6.4, 0.62); say('There is No Place Like Nebraska'.toUpperCase(), 4.7, 3.58, 0.22, '#b5121f', 0.84, 'Georgia'); for (const x of [1.62, 7.36]) { c.save(); c.translate(x, 10.8 - 3.8); c.scale(0.42 / 84, 0.42 / 84); SC.blockN(c, 0, 0, 84, '#b5121f'); c.restore(); }
        win(1.5, 0, 6.4, 3.24, 9, 4, { frame: '#e6e7e5', bar: 0.05 });
        // Two red panels, two steel revolving doors, and a pair of plain doors between them.
        for (const [x, a, b] of [[1.55, 'CAMPUS', 'STORE'], [6.95, 'NEBRASKA', 'UNION']]) { R('#b5121f', x, 0.1, 0.9, 2.5); c.save(); c.translate(x + 0.22, 10.8 - 2.4); c.scale(0.46 / 84, 0.46 / 84); SC.blockN(c, 0, 0, 84, '#fff'); SC.blockN(c, 10, 10, 64, '#b5121f'); c.restore(); say(a, x + 0.45, 1.62, 0.13, '#fff', 0.86, 'Arial'); say(b, x + 0.45, 1.42, 0.13, '#fff', 0.86, 'Arial'); }
        for (const x of [2.55, 5.25]) { const g = c.createLinearGradient(x, 0, x + 1.6, 0); [['0', '#6d7476'], ['.12', '#c9cecf'], ['.2', '#3c474e'], ['.5', '#22303a'], ['.8', '#3c474e'], ['.88', '#d5d9d9'], ['1', '#6d7476']].forEach(([o, q]) => g.addColorStop(+o, q)); c.fillStyle = g; c.fillRect(x, 10.8 - 2.35, 1.6, 2.35); R('#b9bfc1', x - 0.05, 2.35, 1.7, 0.28); R('#c9cecf', x + 0.77, 0, 0.06, 2.35); }
        R('#c4c8ca', 4.2, 0, 1, 2.35); for (const x of [4.27, 4.75]) R('#263640', x, 0.1, 0.39, 2.15);
        win(3.5, 5.3, 2.4, 2.3, 4, 2, { frame: '#dfe2e2' }); win(1.1, 5.5, 1.7, 1.8, 2, 2, { frame: '#dfe2e2' }); win(6.6, 5.5, 1.7, 1.8, 2, 2, { frame: '#dfe2e2' }); R('#c3b8a4', 0, 8.3, 9.4, 0.1); say('NEBRASKA UNION', 4.7, 9.2, 0.42, '#7d3a30', 1.25); R('#c3b8a4', 0, 10, 9.4, 0.08);
      }),
      // South middle: stone ground floor with three arched doors, five narrow stone bays between brick ends.
      coresouth_south: front(29, 16, brick, ({ c, R, arch, win, say }) => {
        const quoin = (x, y0, y1, s) => { for (let y = y0, i = 0; y < y1 - 0.2; y += 0.52, i++) { const w = i % 2 ? 0.62 : 0.95; R('#ddd2bf', s > 0 ? x : x - w, y, w, 0.49); } }, key = (x, y) => { R('#e6dcca', x - 0.13, y, 0.26, 0.34); };
        R(STONE, 0, 0, 29, 7.1); for (let y = 0.7; y < 7; y += 0.7) { R('#c4b9a6', 0, y, 29, 0.03); for (let x = (y * 10 % 2) * 0.7 + 0.4; x < 29; x += 1.5) R('#c9beab', x, y, 0.025, 0.7); }
        for (const i of [-1, 0, 1]) { const x = 14.5 + i * 2.9; arch('#c0b49f', x - 1.22, 1.6, 2.44, 4.72, 1.22); arch('#e6dcca', x - 1.12, 1.6, 2.24, 4.6, 1.12); arch('#a89c88', x - 0.98, 1.6, 1.96, 4.42, 0.98); arch('#2b2f33', x - 0.88, 1.6, 1.76, 4.28, 0.88);
          c.strokeStyle = '#8d8b84'; c.lineWidth = 0.05; for (let a = 1; a < 7; a++) { c.beginPath(); c.moveTo(x, 16 - 5); c.lineTo(x - Math.cos(a * 0.4488) * 0.88, 16 - 5 - Math.sin(a * 0.4488) * 0.88); c.stroke(); } c.beginPath(); c.arc(x, 11, 0.48, Math.PI, 0); c.stroke();
          R('#f1eee6', x - 0.88, 4.3, 1.76, 0.7); for (let q = 0; q < 6; q++) R('#c9c4b8', x - 0.78 + q * 0.27, 4.42, 0.2, 0.46); R('#f1eee6', x - 0.88, 1.6, 1.76, 2.7); for (const o of [-0.76, 0.06]) { R('#27333b', x + o, 2.15, 0.7, 1.95); R('#f1eee6', x + o + 0.05, 3.05, 0.6, 0.05); } R('#d9ceba', x - 0.17, 5.85, 0.34, 0.75); R('#b4a893', x - 0.17, 5.85, 0.05, 0.75); }
        for (const s of [-1, 1]) { R('#4d6a5c', 14.5 + s * 5 - 0.16, 4, 0.32, 0.8); R('#e9e4cf', 14.5 + s * 5 - 0.1, 4.12, 0.2, 0.5); R('#3f574b', 14.5 + s * 5 - 0.2, 4.78, 0.4, 0.12); for (const o of [7.6, 10.2, 12.7]) { R('#c0b49f', 14.5 + s * o - 0.92, 2.2, 1.84, 2.75); R('#e6dcca', 14.5 + s * o - 0.92, 2.1, 1.84, 0.15); win(14.5 + s * o - 0.76, 2.32, 1.52, 2.45, 4, 6); } }
        R('#cfc4b0', 0, 6.95, 29, 0.1); R('#ece4d5', 0, 7.05, 29, 0.32); R('#a3977f', 0, 6.88, 29, 0.07); say('NEBRASKA UNION', 14.5, 6.72, 0.24, '#6d6253', 1.9);
        // Five tall bays between stone piers, white panels between their two storeys; brick on either side with quoins at every edge.
        R('#e0d6c5', 7.65, 7.37, 13.7, 7.7); for (let i = 0; i < 5; i++) { const x = 14.5 + (i - 2) * 2.55; R('#b9ae9b', x - 0.82, 7.5, 1.64, 7.2); win(x - 0.74, 7.7, 1.48, 2.75, 4, 4); R('#f3f0e8', x - 0.74, 10.45, 1.48, 1.75); R('#dcd8cc', x - 0.56, 10.65, 1.12, 1.35); win(x - 0.74, 12.2, 1.48, 2.3, 4, 4); }
        for (let i = 0; i < 6; i++) { const x = 14.5 + (i - 3) * 2.55 + 0.82; R('#e9e1d2', x, 7.37, 0.91, 7.5); R('#c4b9a6', x + 0.1, 7.6, 0.04, 6.9); R('#c4b9a6', x + 0.77, 7.6, 0.04, 6.9); R('#f0e9db', x - 0.03, 14.5, 0.97, 0.3); }
        quoin(7.4, 7.37, 15, 1); quoin(21.6, 7.37, 15, -1); quoin(0, 7.37, 15.2, 1); quoin(29, 7.37, 15.2, -1); R('#e6decf', 0.9, 14.95, 27.2, 0.16);
        for (const x of [1.75, 4.35, 23.15, 25.75]) for (const [y, h] of [[7.95, 2.6], [12.1, 2.2]]) { R(STONE, x - 0.1, y - 0.18, 1.7, 0.18); win(x, y, 1.5, h, 4, 4); key(x + 0.75, y + h); }
      }, BRICK, true),
      coresouth_flank: SC.punched(BRICK, 3.2, 4.6, { m: '#9f7e6f', w: 1.45, h: 2.4, y: 1.1, c: 3, r: 4, frame: FRAME, trim: '#d9cfbd' }), coresouth_bare: SC.punched(BRICK, 8, 4.6, { m: '#9f7e6f', w: 0.9, h: 2, y: 1.5, c: 1, r: 2, at: [0.25, 0.5], band: '#c9c0ac' }),
      coresouth_selleck: SC.punched('#854839', 3.3, 3.5, { m: '#96705f', w: 1.95, h: 1.35, y: 1.05, c: 2, r: 1, frame: '#f1efe8', glass: ['#8fa79f', '#5f7d80', '#3c5a66'], trim: '#c9bda4' }),
      coresouth_framed: front(3.3, 3.5, W.brick('#98513e', '#a88372'), ({ R, win }) => { R('#a4957c', 0.4, 0.68, 2.54, 2.06); R('#d6c8ac', 0.42, 0.74, 2.48, 1.98); R('#b3a489', 0.6, 0.97, 2.11, 1.51); win(0.68, 1.05, 1.95, 1.35, 2, 1, { frame: '#f1efe8', glass: ['#8fa79f', '#5f7d80', '#3c5a66'] }); }, '#98513e'),
      // Gaughan: silver squares with long window strips on the curve, plum brick over stone piers east of it.
      coresouth_silver: front(2.4, 12.6, W.smooth('#c3c9cb', 0), ({ R, win }) => { for (let i = 0; i < 4; i++) R('#a3abaf', i * 0.6, 0, 0.025, 12.6); for (let y = 0; y < 12.6; y += 0.6) R('#a3abaf', 0, y, 2.4, 0.025); win(0, 0.2, 2.4, 3.5, 2, 2, { frame: '#eef0ef', bar: 0.09 }); for (const y of [5.4, 9.2]) win(0, y, 2.4, 1.9, 4, 1, { frame: '#eef0ef', bar: 0.07 }); }, '#c3c9cb'),
      coresouth_plum: front(5, 12.6, W.brick('#6f4f49', '#8f7a72'), ({ R, win }) => { R(STONE, 0, 0, 5, 3.9); R('#28282a', 0.6, 0, 3.8, 3.4); win(0.7, 0.2, 3.6, 3, 4, 2, { frame: '#d9dcdb' }); for (let y = 0.7; y < 3.9; y += 0.7) { R('#b3a894', 0, y, 0.6, 0.04); R('#b3a894', 4.4, y, 0.6, 0.04); } R('#e6decf', 0, 3.7, 5, 0.35); for (const y of [5, 7.8, 10.4]) for (const x of [0.65, 2.85]) win(x, y, 1.5, 1.5, 2, 2); R(STONE, 0, 7.1, 5, 0.16); }, '#6f4f49'),
      coresouth_canfield: front(3.6, 5, W.brick('#8d6150', '#ab8c7d'), ({ R, win }) => { R('#7d5445', 0, 0, 0.45, 5); R('#7d5445', 3.15, 0, 0.45, 5); R(STONE, 0.65, 0.95, 2.3, 0.18); win(0.75, 1.1, 2.1, 2.9, 3, 3, { frame: '#d9d4c8', glass: ['#4d565b', '#363d42', '#22292e'] }); }, '#8d6150'),
    });
    F.coresouth_canfield.fit = F.coresouth_framed.fit = false; const U = SC.LOOKS_MORE['Nebraska Union'], DARK = '#8c8d8d';
    SC.LOOKS_MORE['Nebraska Union'] = { ...U, k: 'coresouth_bare', rf: DARK, sides: { n: ['coresouth_wing', 0, 1] }, add: [['lump', 691, 907, 27, 15, 9.6, 14.2, '#d5d6d2']], zones: [
      { at: [677, 954.8, 706.05, 980], k: 'coresouth_brick', h: 16, trim: STONE, rf: '#7d8287', add: [['patch', 's', 'coresouth_south', -1.479, 1, 0, 16, 0.16]] },
      { at: [679.6, 870, 686.6, 884], k: 'coresouth_plain', h: 11.6, trim: STONE, rf: DARK, sides: { n: ['coresouth_tower', 0, 1] } }, { at: [695.2, 870, 702.3, 884], k: 'coresouth_plain', h: 11.6, trim: STONE, rf: DARK, sides: { n: ['coresouth_tower', 0, 1] } },
      { at: [686.6, 870, 695.2, 886], k: 'coresouth_plain', h: 10.8, trim: STONE, rf: DARK }, ...U.zones.filter((z) => z.k === 'ubrick' || z.k === 'barebrick').map((z) => ({ ...z, k: z.k === 'ubrick' ? 'coresouth_flank' : 'coresouth_brick', rf: DARK }))] };
    const S = SC.LOOKS_MORE['Selleck Hall']; SC.LOOKS_MORE['Selleck Hall'] = { ...S, k: 'coresouth_selleck', h: 10.8, zones: S.zones.map((z) => (z.k === 'selleck' ? { ...z, k: 'coresouth_selleck' } : z)), add: S.add.map((a) => a.map((v) => (v === 12 ? 10.8 : v))) };
    SC.LOOKS_MORE['Selleck Hall'].add.push(['patch', 's', 'coresouth_framed', 0.826, 1.154, 3.8, 10.8, 0.44, '#ddd3bf']);
    const J = SC.LOOKS_MORE['Jackie Gaughan Multicultural Center']; SC.LOOKS_MORE['Jackie Gaughan Multicultural Center'] = { ...J, k: 'coresouth_silver', h: 12.6, add: [], zones: [{ at: [754.6, 880, 776, 917], k: 'coresouth_plum', h: 12.6, trim: '#5d423d', rf: '#d9dada', sides: J.sides }] };
    const N = SC.LOOKS_MORE['Canfield Administration Building North'], Z = SC.LOOKS_MORE['Canfield Administration Building South'];
    SC.LOOKS_MORE['Canfield Administration Building North'] = { ...N, k: 'coresouth_canfield', g: undefined, h: 15.4, trim: '#4c3a30', eave: 0.8, add: [['plate', 'e', 0.36, 0.64, 0, 5.8, 0.5, STONE], ['plate', 'e', 0.43, 0.57, 1.3, 4.5, 0.56, '#2b2927'], ['plate', 'e', 0.42, 0.58, 5.8, 6.9, 0.6, '#e6decf'], ['plate', 'e', 0.4, 0.6, 7, 9.8, 0.16, STONE], ['plate', 'e', 0.435, 0.565, 7.3, 9.5, 0.2, '#2f3d47'], ...['e', 'n', 's'].map((q) => ['plate', q, 0, 1, 14, 14.6, 0.2, STONE]), ['stairs', 'e', { w: 5, n: 8, y: 1.3, from: 0.5 }]] };
    SC.LOOKS_MORE['Canfield Administration Building South'] = { ...Z, k: 'coresouth_canfield', sides: { e: ['precast', 0.2, 0.8], w: ['precast', 0.2, 0.8] } };
    // Burnett and Andrews: broad fluted stone piers with brick between, tall dark sashes with pale blinds in the upper pane. Morrill has the same piers and white windows.
    const HALL = '#8a4636', flute = (R, x, w, H) => { R('#cbbfa9', x, 0, w, H); for (let i = 0; i < 6; i++) { R('#a59a85', x + w * (i + 0.72) / 7, 0, 0.055, H); R('#ddd2bd', x + w * (i + 0.72) / 7 + 0.055, 0, 0.03, H); } };
    Object.assign(F, {
      coresouth_hall: front(3.7, 3.68, W.brick(HALL, '#a08272'), ({ c, R, win }) => { flute(R, 0, 0.62, 3.68); flute(R, 3.08, 0.62, 3.68); R('#4a4038', 1.02, 0.5, 1.66, 0.1); win(1.08, 0.6, 1.54, 2.45, 1, 1, { frame: '#3b332c' }); R('#8b8e8c', 1.16, 1.55, 1.38, 1.42); R('#767a79', 1.16, 1.55, 1.38, 0.08); R('#3b332c', 1.08, 1.46, 1.54, 0.09); R('#3b332c', 1.81, 0.6, 0.07, 0.95); for (let q = 0; q < 14; q++) R(q % 2 ? '#7d4336' : '#8d4c3b', 1.02 + q * 0.119, 3.05, 0.11, 0.34); c.fillStyle = '#cbbfa9'; c.beginPath(); c.moveTo(1.72, 3.68 - 3.05); c.lineTo(1.98, 3.68 - 3.05); c.lineTo(2.08, 3.68 - 3.46); c.lineTo(1.62, 3.68 - 3.46); c.fill(); }, HALL),
      coresouth_morrill: front(4.2, 4.9, W.brick(HALL, '#a08272'), ({ R, win }) => { R('#cbbfa9', 0, 0, 0.62, 4.9); R('#cbbfa9', 3.58, 0, 0.62, 4.9); R('#ab9f89', 0.6, 0, 0.05, 4.9); R('#ab9f89', 3.55, 0, 0.05, 4.9); R(STONE, 1.05, 0.78, 2.1, 0.18); win(1.2, 0.95, 1.8, 2.85, 3, 4); R('#d2c6b0', 1.95, 3.8, 0.3, 0.45); }, HALL),
    }); F.coresouth_hall.fit = F.coresouth_morrill.fit = false;
    for (const n of ['Burnett Hall', 'Andrews Hall']) { const h = SC.LOOKS_MORE[n]; SC.LOOKS_MORE[n] = { ...h, k: 'coresouth_hall', add: [...h.add.filter((a) => !(a[1] === 's' && (a[0] === 'stairs' || a[0] === 'words' || (a[0] === 'plate' && a[2] > 0.4)))), ['words', 's', n.toUpperCase().split('').join(' '), { y: 14.2, size: 0.78, out: 0.56, col: '#857a68' }]] }; }
    { const h = SC.LOOKS_MORE['Morrill Hall']; SC.LOOKS_MORE['Morrill Hall'] = { ...h, k: 'coresouth_morrill' }; }
    // The Coliseum: flat brick shoulders, and between them a tall rounded gable that stands clear of the roof.
    Object.assign(F, {
      coresouth_clay: { map: CLAY, bay: 6, floor: 6, wall: W.brick(CLAY, '#a5887a'), draw() {} },
      coresouth_colis: front(3.5, 13, W.brick(CLAY, '#a5887a'), ({ R, win }) => { R('#c9bda3', 0.85, 6.5, 1.8, 0.2); win(0.98, 6.7, 1.54, 2.5, 2, 2, { frame: '#3a3733', glass: ['#3d4c57', '#26313a', '#182028'] }); R('#d2c6ad', 0.72, 1.7, 2.06, 4.2); R('#c0b398', 0.9, 1.9, 1.7, 3.75); win(1, 2, 1.5, 3.5, 2, 3, { frame: '#3a3733', glass: ['#3d4c57', '#26313a', '#182028'] }); R('#cfc3a9', 0, 0, 3.5, 0.9); }, CLAY),
      coresouth_colbay: front(3, 10.3, W.brick(CLAY, '#a5887a'), ({ R, win }) => { R('#c9bda3', 0.88, 4.72, 1.24, 0.16); win(0.95, 4.88, 1.1, 4.1, 2, 4, { frame: '#3a3733', glass: ['#3d4c57', '#26313a', '#182028'] }); R('#d8ccb3', 0.38, 0, 2.24, 3.5); R('#bfb298', 0.38, 3.36, 2.24, 0.05); R('#e2d7c0', 0.28, 3.5, 2.44, 0.26); R('#b3a68c', 0.62, 0, 1.76, 3.12); R('#4a3a30', 0.68, 0, 1.64, 3.06); for (const x of [0.76, 1.54]) { R('#5d493c', x, 0.06, 0.7, 2.94); R('#1f2a32', x + 0.12, 1.05, 0.46, 1.75); R('#8d8a80', x + (x < 1 ? 0.58 : 0.06), 0.95, 0.05, 0.4); } }, CLAY),
    });
    const V = SC.LOOKS_MORE['NU Coliseum'], stone2 = '#cfc5b2'; SC.LOOKS_MORE['NU Coliseum'] = { ...V, k: 'coresouth_colis', h: 13, roof: 'flat', rf: '#8b8c89', trim: '#8a5a4b', add: [['portico', 's', { n: 10, w: 27, r: 0.6, y0: 0.9, y1: 11.2, out: 3, beam: 2.4, col: stone2, steps: 5, sw: 32 }]] };
    const was = SC.moreMarks; SC.moreMarks = (o) => ({ ...was(o), fountain: (m) => fountain(m, o) });
  }

  // A quarried boulder: long, wide, high. It rises in sawn courses about a hand high, its ends broken and rough, and its top is one cut
  // that slopes from a to b (shares of the height). Taper and lean shape the whole block.
  function rock(l, w, h, { a = 1, b = 1, taper = 0.8, lean = 0, round = 7, seed = 1 } = {}) {
    const G = T(), A = 38, tall = h * Math.max(a, b), rows = Math.max(3, Math.round(tall / 0.17)), P = [], I = [], hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5; return v - Math.floor(v) - 0.5; }, ease = (f) => f * f * (3 - 2 * f);
    const soft = (t, j, n) => { const u = t * n, i = Math.floor(u), k = ease(u - i); return hash(i % n, j) * (1 - k) + hash((i + 1) % n, j) * k; };
    // Broken stone: noise round the block and up it, with here and there a split that stands out from the one below. Nothing repeats at a set height.
    const both = (t, y, j, n) => { const f = Math.floor(y), k = ease(y - f); return soft(t, j + f, n) * (1 - k) + soft(t, j + f + 1, n) * k; }, clamp = (v) => Math.min(1, Math.max(0, v));
    const at = (i, y, inset) => {
      const t = i / A, v = y / tall, c = Math.cos(t * 6.2832), z = Math.sin(t * 6.2832), end = Math.abs(c) ** 3, r = 1 / Math.pow(Math.abs(c / (l / 2)) ** round + Math.abs(z / (w / 2)) ** round, 1 / round);
      const split = ease(clamp(both(t, y * 1.9 + soft(t, 3, 5), 200, 7) * 5 + 0.3)) * 0.07, rough = (soft(t, 1, 9) * 0.2 + both(t, y * 0.8, 20, 13) * 0.17) * (0.35 + end) + both(t, y * 2.7, 60, 19) * 0.08 + split * (0.4 + end), k = (1 + (taper - 1) * v) * inset;
      return [c * (r + rough) * k + lean * v, z * (r + rough * 0.6) * k];
    };
    // Each upright line of points ends exactly at the sloping cut, so the rim of the top is one clean edge.
    const spot = (i, v, inset, flat) => { const top = (x) => h * (a + (b - a) * clamp(x / l + 0.5)) + hash(i, 3) * 0.025; let y = tall; for (let n = 0; n < 4; n++) y = top(at(i, y, inset)[0]); const e = flat ? y : y * v, [px, pz] = at(i, e, inset); return [px, e + (flat && inset < 0.9 ? soft(i / A, 90, 7) * 0.05 : 0), pz]; };
    const ring = (v, inset, flat) => { const n = P.length / 3; for (let i = 0; i < A; i++) P.push(...spot(i, v, inset, flat)); return n; }, join = (m, n) => { for (let i = 0; i < A; i++) { const o = (i + 1) % A; I.push(m + i, n + i, m + o, m + o, n + i, n + o); } };
    let last = ring(0, 1); for (let r = 1; r <= rows; r++) { const n = ring((r - 0.04 * (r === rows)) / rows, 1); join(last, n); last = n; }
    const lip = ring(1, 0.985); join(last, lip); const c0 = ring(1, 0.985, true), c1 = ring(1, 0.55, true); join(c0, c1); const mid = P.length / 3; P.push(lean, h * (a + b) / 2, 0); for (let i = 0; i < A; i++) I.push(c1 + i, mid, c1 + (i + 1) % A);
    const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  // Soft noise read from one small picture of random greys: one look-up where it used to take four sums.
  const NOISE = 'float h21(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}uniform sampler2D grain;float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(grain,(i+f+.5)/256.).r;}\n';
  let greys; const grain = () => { if (!greys) { const G = T(), r = SC.rng(5), d = new Uint8Array(65536 * 4); for (let i = 0; i < d.length; i++) d[i] = r() * 256; greys = new G.DataTexture(d, 256, 256, G.RGBAFormat); greys.wrapS = greys.wrapT = G.RepeatWrapping; greys.magFilter = greys.minFilter = G.LinearFilter; greys.needsUpdate = true; } return { value: greys }; };
  // Pink-grey granite: crystals, saw grooves, drill flutes down the split faces, rust stains, and a dark wet band above the water.
  function granite(water) {
    const G = T(), m = new G.MeshPhongMaterial({ vertexColors: true, shininess: 16, specular: 0x1a1a1a, side: G.DoubleSide }); m.extensions = { derivatives: true };
    m.onBeforeCompile = (s) => {
      s.uniforms.grain = grain(); s.vertexShader = 'varying vec3 rP,rN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrP=(modelMatrix*vec4(position,1.)).xyz;rN=mat3(modelMatrix)*normal;');
      s.fragmentShader = 'varying vec3 rP,rN;float wetR=0.,grooveR=0.,bumpR=0.;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 n=normalize(rN);float up=smoothstep(.55,.85,n.y),far=length(vViewPosition),near=1.-smoothstep(14.,34.,far),a=rP.x*.85-rP.z*.62+rP.y*.12;vec2 q=mix(vec2(a,rP.y),rP.xz,up);
          float slow=vn(q*vec2(1.1,.7)+3.),mid=vn(q*6.5),fine=vn(q*34.),chip=vn(q*95.+9.),row=fract(rP.y/.31+.9*vn(vec2(a*.7,rP.y*1.7))+.1*mid),wob=vn(vec2(a*3.,rP.y*2.));
          grooveR=(1.-up)*(1.-smoothstep(.0,.13,min(row,1.-row)))*smoothstep(.25,.75,wob)*smoothstep(.42,.7,vn(vec2(a*.8,rP.y*1.3)+61.));
          float flute=(1.-up)*smoothstep(.62,.85,vn(vec2(a*.8,rP.y*.55)+5.))*abs(sin(a*27.+5.*vn(vec2(a*2.,rP.y*.4))+2.*mid));float ridge=up*smoothstep(.45,.6,vn(rP.xz*.5+8.))*abs(sin(dot(rP.xz,vec2(.8,.6))*17.));
          bumpR=(mid*.03+fine*.0035*near+chip*.0006*near-grooveR*.022+flute*.009+ridge*.014);
          vec3 c=diffuseColor.rgb*(.78+.3*slow+.2*mid);c*=mix(vec3(1.),mix(vec3(.7,.66,.65),vec3(1.22,1.16,1.1),smoothstep(.3,.7,chip*.6+fine*.4)),.12+.3*near);
          c=mix(c,c*vec3(1.12,.86,.68),smoothstep(.55,.8,vn(vec2(a*2.6,rP.y*.35)+40.))*(1.-up)*.7);c*=1.-.5*grooveR;c*=1.-.2*flute;
          wetR=1.-smoothstep(.1,.34,rP.y-(${water.toFixed(3)})+.2*vn(vec2(a*2.3,4.))-.05);c=mix(c,c*vec3(.4,.27,.22),wetR);diffuseColor.rgb=c; }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition),R1=cross(Y,normal),R2=cross(normal,X);float D=dot(X,R1);vec2 H=clamp(vec2(dFdx(bumpR),dFdy(bumpR)),-.05,.05);normal=normalize(abs(D)*normal-sign(D)*(H.x*R1+H.y*R2)*(1.-smoothstep(20.,60.,length(vViewPosition)))); }`)
        .replace('#include <specularmap_fragment>', 'float specularStrength=1.+3.*wetR;');
    };
    m.customProgramCacheKey = () => 'broyhill granite'; return m;
  }
  // One tall ragged column by the slab and six low plumes to its west: x, y, height.
  const PLUMES = [[691.5, 847.6, 2.8], [685.2, 846, 0.9], [686.6, 847.3, 0.66], [685.3, 848.8, 1.05], [687.8, 848.5, 0.72], [688.7, 849.5, 0.95], [683.9, 847.5, 0.62]];
  function fountain(m, { scene, land, jets }) {
    const G = T(), y0 = land.height(m.x, m.y), water = land.height(690, 855) - 0.29, put = (x, y, dx, dy, g, col, z = -0.75) => [g, col, SC.at(x - m.x, z, y - m.y, 0, -Math.atan2(dy, dx), 0)], C = ['#7a675b', '#6a5a51', '#836f61', '#71625a'];
    const stones = new G.Mesh(SC.fuse([
      put(692.9, 846.5, 1, -0.9, rock(1.8, 1.15, 4.25, { b: 0.95, taper: 0.74, lean: 0.12, seed: 2 }), C[0]), put(690, 846.5, 0.5, 1, rock(1.45, 0.6, 3.1, { b: 0.78, taper: 0.5, lean: -0.2, round: 3, seed: 3 }), C[1]),
      put(695.6, 847.6, 1, -1.05, rock(4, 1.5, 2.5, { a: 0.42, taper: 0.86, lean: 0.35, seed: 4 }), C[2]), put(690, 851.4, 0.62, -1, rock(5.2, 1.8, 2.6, { a: 0.24, taper: 0.78, lean: 0.3, seed: 5 }), C[0]),
      put(695, 851.6, 0.55, -1, rock(4.1, 1.05, 1.35, { a: 0.5, taper: 0.92, seed: 6 }), C[2]), put(686.8, 850.9, 0.7, -1, rock(3.6, 1.8, 1.5, { a: 0.5, taper: 0.72, seed: 7 }), C[3]),
      put(682.2, 846.8, 1, 0.75, rock(3.3, 2.4, 2.7, { b: 0.62, taper: 0.55, lean: -0.2, round: 4, seed: 8 }), C[1]), put(688.7, 846.6, 1, 1.3, rock(1.9, 1.2, 2, { b: 0.6, taper: 0.62, round: 4, seed: 9 }), C[3]),
      put(682.2, 851.3, 1, -0.95, rock(3.8, 1.6, 1.0, { a: 0.8, taper: 0.9, seed: 10 }), C[2], -0.5), put(680.6, 855.2, 1, -1.1, rock(3.4, 1.4, 0.62, { a: 0.8, taper: 0.92, seed: 11 }), C[3], -0.12),
      put(696.6, 839, 1, 0, rock(3.2, 2.1, 0.7, { taper: 0.85, round: 3, seed: 12 }), C[2], 0),
    ]), granite(water)); stones.position.set(m.x, y0, m.y); stones.castShadow = stones.receiveShadow = true; scene.add(stones);
    // Frothy white water. Every bit of froth is thrown up, slows, spreads and falls back; the last few are flat rings of foam where it lands.
    const r = SC.rng(41), P = [], S = [], K = [], I = [], bit = (x, y, s, h, life) => { const n = P.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x - m.x, 0, y - m.y); S.push(...s); K.push(h, life, u, v); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    for (const [x, y, h] of PLUMES) {
      bit(x, y, [r(), 0, 0, h > 2 ? 1.5 : 0.62], h, -1);
      const n = h > 2 ? 210 : 46, wide = h > 2 ? 0.26 : 0.17; for (let i = 0; i < n; i++) { const drop = i % 4 === 3, H = h * (drop ? 0.55 + r() * 0.55 : 0.6 + r() * 0.4) * (0.75 + 0.25 * r()); bit(x, y, [r(), r() * 6.28, (drop ? 1.6 : 0.75) * wide * (0.15 + r()), drop ? 0.018 + r() * 0.03 : (h > 2 ? 0.1 : 0.06) * (0.7 + r() * 0.8)], H, 2 * Math.sqrt(2 * H / 9.8)); }
    }
    const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(P, 3)); g.setAttribute('seed', new G.Float32BufferAttribute(S, 4)); g.setAttribute('kind', new G.Float32BufferAttribute(K, 4)); g.setIndex(I);
    const U = SC.skyLight, foam = new G.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: G.DoubleSide });
    foam.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { grain: grain(), clock: U.drift, skyLow: U.low, sunCol: U.sunCol });
      s.vertexShader = 'attribute vec4 seed,kind;uniform float clock;varying vec4 fF;varying float fT;\n' + s.vertexShader.replace('#include <begin_vertex>', `
        float T=clock*500.;vec3 transformed=position;fF=vec4(kind.zw,seed.x,kind.y<0.?-1.:1.);fT=T;
        if(kind.y<0.){transformed+=vec3(kind.z,.02,kind.w)*seed.w;}
        else{float t=fract(seed.x+T/kind.y)*kind.y,v=sqrt(19.6*kind.x),k=t/kind.y,vy=v-9.8*t;vec3 rt=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);rt=normalize(rt+vec3(1e-4,0.,0.));
          float big=seed.w*(.55+1.1*k);transformed+=vec3(cos(seed.y),0.,sin(seed.y))*seed.z*(.2*t+t*t)*1.3;transformed.y+=max(v*t-4.9*t*t,0.)+rt.y;
          transformed+=rt*kind.z*big+vec3(0.,1.,0.)*kind.w*big*(1.+min(abs(vy)*.32,1.6));fF.w=1.-.55*k;}`);
      s.fragmentShader = 'uniform vec3 skyLow,sunCol;varying vec4 fF;varying float fT;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `
        float d=length(fF.xy);vec3 low=pow(skyLow,vec3(2.2));
        if(fF.w<0.){float an=atan(fF.y,fF.x),w=vn(vec2(an*3.,d*7.-fT*2.6)),b=vn(fF.xy*9.+fT*.7);diffuseColor.a=(1.-smoothstep(.45,1.,d+.35*(b-.5)))*(.25+.75*smoothstep(.35,.7,w*.6+b*.5))*.85;diffuseColor.rgb=low*.75+sunCol*.22+.1;}
        else{float b=vn(fF.xy*2.6+fF.z*91.);diffuseColor.a=(1.-smoothstep(.35,1.,d+.5*(b-.5)))*.85*fF.w;diffuseColor.rgb=(low*.75+sunCol*.38+.12)*(.82+.16*fF.y+.2*b);}
        if(diffuseColor.a<.01)discard;`);
    };
    foam.customProgramCacheKey = () => 'broyhill foam'; const j = new G.Mesh(g, foam); j.position.set(m.x, water, m.y); j.renderOrder = 3; j.frustumCulled = false; scene.add(j); jets.push({ get visible() { return j.visible; }, set visible(v) { j.visible = v; }, scale: { y: 1 } });
  }
  // The pool's water: dark blue-grey, tiles showing when you look straight down, sky when you look across, and rings running out from the jets.
  function poolWater() {
    const G = T(), U = SC.skyLight, m = new G.MeshLambertMaterial({ color: 0xffffff }); m.extensions = { derivatives: true };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { grain: grain(), skyTop: U.top, skyLow: U.low, sunDir: U.sunDir, sunCol: U.sunCol, clock: U.drift });
      s.vertexShader = 'varying vec3 pW,pR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npW=(modelMatrix*vec4(position,1.)).xyz;vec3 vw=(viewMatrix*vec4(pW,1.)).xyz;pR=vec3(dot(viewMatrix[0].xyz,vw),dot(viewMatrix[1].xyz,vw),dot(viewMatrix[2].xyz,vw));');
      s.fragmentShader = 'varying vec3 pW,pR;uniform vec3 skyTop,skyLow,sunDir,sunCol;uniform float clock;vec3 pN=vec3(0.,1.,0.);vec3 pE;\n' + NOISE + `
        vec2 slope(vec2 p,float t){vec2 e=vec2(.05,0.),q=p*2.1+vec2(t*.55,t*.3),z=p*5.3-vec2(t*.7,-t*.9);float a=vn(q),b=vn(z);vec2 g=vec2(vn(q+e.xy*2.)-a,vn(q+e.yx*2.)-a)/.1*.11+vec2(vn(z+e.xy*2.)-b,vn(z+e.yx*2.)-b)/.1*.12;
          ${PLUMES.map(([x, y, h]) => `{vec2 o=p-vec2(${x.toFixed(1)},${y.toFixed(1)});float r=length(o)+.01;g+=o/r*sin(r*${h > 2 ? '9.' : '14.'}-t*7.)*${h > 2 ? '.2' : '.13'}*exp(-r*${h > 2 ? '.6' : '1.5'});}`).join('')}return g;}\n` + s.fragmentShader
        .replace('#include <color_fragment>', `{pE=normalize(-pR);vec2 g=slope(pW.xz,clock*500.)*(1.-smoothstep(25.,90.,length(pR)));pN=normalize(vec3(-g.x,1.,-g.y));
          vec2 b=(pW.xz-pE.xz/max(pE.y,.3)*.5+g*1.2)/.6,f=abs(fract(b)-.5);float grout=smoothstep(.44,.49,max(f.x,f.y));vec3 deep=vec3(.012,.036,.052)*(.8+.5*vn(pW.xz*.6));diffuseColor.rgb=mix(deep,vec3(.05,.1,.11)*(1.-.45*grout)*(.8+.4*h21(floor(b))),smoothstep(.25,.95,pE.y)*.75);}`)
        .replace('#include <envmap_fragment>', `{vec3 r=reflect(-pE,pN);r.y=abs(r.y);float f=.035+.965*pow(1.-max(dot(pE,pN),0.),4.2);vec3 low=pow(skyLow,vec3(2.2)),top=pow(skyTop,vec3(2.2));
          vec3 sky=mix(low,top,pow(clamp(r.y*1.2,0.,1.),.55));float puff=vn(r.xz/(r.y+.25)*1.6+clock+3.);sky=mix(sky,low*1.1,smoothstep(.5,.85,puff)*.6*smoothstep(.05,.3,r.y));sky=mix(vec3(.07,.095,.09)+low*.05,sky,smoothstep(.02,.17,r.y));
          outgoingLight=mix(outgoingLight,sky,clamp(f*1.1,0.,.92))+sunCol*pow(max(dot(r,sunDir),0.),260.)*3.*shadowLit;}`)
        .replace('vec3 outgoingLight =', 'float shadowLit=min(1.,dot(reflectedLight.directDiffuse,vec3(20.)));vec3 outgoingLight =');
    };
    m.customProgramCacheKey = () => 'broyhill pool'; return m;
  }

  function build(k) {
    const { G, scene, land, map, at, box, rod } = k, rgb = (h) => { const c = SC.tint(h); return [c.r, c.g, c.b]; }, UV = [[0, 0], [1, 0], [1, 1], [0, 1]], O = [0, 0], base = land.height(690, 855);
    const white = SC.canvasTexture(2, 2, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 2, 2); }), solid = SC.wallLight(new G.MeshLambertMaterial({ vertexColors: true, side: G.DoubleSide, map: white }), false);
    const place = (s, mat, y, shadow = true) => { const m = s.mesh(mat); m.position.y = y; m.castShadow = shadow; m.receiveShadow = true; scene.add(m); return m; };
    // Upright strip along points, facing away from `from`.
    const rise = (s, p, y0, y1, col, from) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [(b[1] - a[1]) / L, 0, -(b[0] - a[0]) / L]; if (n[0] * ((a[0] + b[0]) / 2 - from[0]) + n[2] * ((a[1] + b[1]) / 2 - from[1]) < 0) n = n.map((v) => -v); s.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], n, UV, col); } };
    // Flat colours and textures laid on the ground, in the same way as the paths.
    const lay = (order, tex, size, fill) => { const s = new SC.Soup(); fill(s, size); const m = SC.drape(s, land).mesh(SC.groundMaterial(tex, '#ffffff', true)); m.renderOrder = order; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); };

    // The pool. The engine's own flat water here is dropped; a hole is cut in the picture of the ground and the basin shows through it.
    for (const m of scene.children) if (m.material && m.material.shininess === 90) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getX(i) > 670 && p.getX(i) < 706 && p.getZ(i) > 842 && p.getZ(i) < 859) p.setY(i, -60); }
    // No painted border round the plaza: there is none on the real paving.
    for (const m of scene.children) if (m.renderOrder === -20) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getX(i) > 637 && p.getX(i) < 739 && p.getZ(i) > 825 && p.getZ(i) < 875) p.setY(i, -60); }
    const far = 130; lay(-18.6, white, 1, (s) => s.flat([POOL], 0, 1, rgb('#41616c')));
    const hole = new SC.Soup(); hole.flat([POOL], 0, 1); const cut = SC.drape(hole, land).mesh(new G.ShaderMaterial({ colorWrite: false, depthFunc: G.AlwaysDepth, side: G.DoubleSide, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);gl_Position.z=gl_Position.w*.999999;}', fragmentShader: `varying vec3 w;void main(){if(distance(w,cameraPosition)>${far}.)discard;gl_FragColor=vec4(0.);}` })); cut.renderOrder = -18; cut.frustumCulled = false; scene.add(cut);
    const st = new SC.Soup(), ring = (t) => OUT.map((p, i) => mix(p, IN[i], t)), MID = [690, 848], tan = ['#b5aa96', '#8f8673', '#6d695b'];
    for (let j = 0; j < 3; j++) { const a = ring(j / 3), b = ring((j + 1) / 3), y = -0.11 * (j + 1); for (let i = 1; i < a.length; i++) st.quad([a[i - 1][0], y, a[i - 1][1]], [a[i][0], y, a[i][1]], [b[i][0], y, b[i][1]], [b[i - 1][0], y, b[i - 1][1]], [0, 1, 0], UV, rgb(tan[j])); rise(st, a, y, y + 0.11, rgb('#6f685a'), [690, 900]); }
    st.flat([POOL], -0.36, 1, rgb('#8f8673')); rise(st, ring(1), -1, -0.33, rgb('#5a5a4a'), [690, 900]); 
    // The rim follows the paving, so no gap opens between the ground and the first step.
    { const rim = [...OUT, BACK[0]], top = (q) => land.height(...q) - base + 0.012; for (let i = 1; i < rim.length; i++) { const [a, b] = [rim[i - 1], rim[i]]; st.quad([a[0], -0.5, a[1]], [b[0], -0.5, b[1]], [b[0], top(b), b[1]], [a[0], top(a), a[1]], [0, 0, -1], UV, rgb('#8d8574')); } }
    // Terrace above the pool, with steps wrapping its south corner and a few up to it from the lawn walk.
    const vee = (t) => [[703 - 5 * t, 843.6 + 0.3 * t], [704.7, 846.4 + 3.6 * t], [709 + 2.3 * t, 842.8 + 0.6 * t]], TOP = 1.05, n = 7, tread = ['#d3cabb', '#ddd4c5'];
    st.flat([[[699.5, 837.6], [709, 837.6], ...vee(0).reverse(), [699.5, 843.6]]], TOP, 1, rgb('#ded5c6'));
    for (let i = 0; i < n; i++) { const a = vee(i / n), b = vee((i + 1) / n), y = TOP * (1 - i / n); if (i) for (let j = 1; j < 3; j++) st.quad([a[j - 1][0], y, a[j - 1][1]], [a[j][0], y, a[j][1]], [b[j][0], y, b[j][1]], [b[j - 1][0], y, b[j - 1][1]], [0, 1, 0], UV, rgb(tread[i % 2])); else for (let j = 1; j < 3; j++) st.quad([a[j - 1][0], y, a[j - 1][1]], [a[j][0], y, a[j][1]], [b[j][0], y, b[j][1]], [b[j - 1][0], y, b[j - 1][1]], [0, 1, 0], UV, rgb('#ded5c6')); rise(st, b, i === n - 1 ? -0.5 : TOP * (1 - (i + 1) / n), y, rgb('#a89d8b'), [704, 838]); }
    for (let i = 0; i < 5; i++) { const y = TOP * (1 - i / 5), z = 837.6 - i * 0.32; st.flat([box4([699.5, z - 0.32, 709, z])], y, 1, rgb(tread[i % 2])); rise(st, [[699.5, z - 0.32], [709, z - 0.32]], y - 0.21, y, rgb('#a89d8b'), [704, 850]); for (const x of [699.5, 709]) rise(st, [[x, z - 0.32], [x, z]], -0.3, y, rgb('#c7bda9'), [704, 836]); }
    rise(st, [[709, 837.6], [709, 842.8], [711.3, 843.4]], -0.3, TOP, rgb('#c7bda9'), [700, 840]); rise(st, [[699.5, 837.6], [699.5, 843.6]], -0.5, TOP, rgb('#c7bda9'), [704, 840]); place(st, solid, base);
    const water = new SC.Soup(); water.flat([[...ring(0.9), ...BACK]], -0.29, 6); place(water, poolWater(), base, false);
    // The wall behind the pool, a walk's width deep, and the low wall of the eastern bed.
    k.add([[box(39.5, 1.5, 1.7), '#cbbfa8', at(0, 0.25, 0)], [box(39.6, 0.14, 1.9), '#ddd4c4', at(0, 1.04, 0)]], 679.75, 843.1); k.add([[box(17, 0.9, 0.5), '#cbbfa8', at(0, 0.2, 0)], [box(17.1, 0.1, 0.7), '#ddd4c4', at(0, 0.68, 0)]], 719.8, 842.9);
    for (const s of [0, 1]) k.add([[rod(0.03, 0.03, 0.95, 6), '#a9aeb0', at(0, 0.48, 0)]], 699.9 + s * 2.6, 844.4 - s * 0.8, 0, TOP * (0.4 + s * 0.6)); k.add([[rod(0.025, 0.025, 2.85, 6), '#a9aeb0', at(0, 0, 0, 0, 0, -1.33)]], 701.2, 844, -0.3, 1.68);

    // Warm cast concrete. In the middle, long joints run from the pool to the union with few across; big slabs elsewhere. Rows are 2.7 m wide.
    const cast = (n, m, seed, long) => SC.canvasTexture(1024, 1024, (c) => { const r = SC.rng(seed), w = 1024 / n, h = 1024 / m; c.fillStyle = 'rgb(211,199,180)'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < n; i++) { let y = long ? -r() * h : 0; while (y < 1024) { const L = long ? h * (0.55 + r() * 0.8) : h, v = r() * 15 - 8 + (r() < 0.08 ? -12 : 0), e = y + L > 1000 ? 1024 - y : L; c.fillStyle = `rgb(${211 + v},${198 + v},${179 + v * 0.9})`; c.fillRect(i * w, y, w, e); c.fillStyle = 'rgba(92,80,64,.75)'; if (y > 0) c.fillRect(i * w, y, w, 2.6); y += e; } }
      for (let i = 0; i < 70; i++) { const x = r() * 1024, y = r() * 1024, R = 20 + r() * 90, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, i % 3 ? 'rgba(120,106,86,.13)' : 'rgba(246,238,222,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }
      for (let i = 0; i < 26000; i++) { c.fillStyle = ['rgba(130,116,96,.2)', 'rgba(244,236,218,.24)', 'rgba(104,92,76,.16)'][i % 3]; c.fillRect(r() * 1024, r() * 1024, 2, 2); } c.fillStyle = 'rgba(92,80,64,.8)'; for (let i = 0; i < n; i++) c.fillRect(i * w, 0, 3, 1024); });
    lay(-24.4, cast(4, 4, 5), 10.8, (s, z) => { for (const p of [FLOOR, NICHE, SOUTH]) s.flat([p], 0, z); }); lay(-24.3, cast(4, 2, 6, true), 10.8, (s, z) => s.flat([PANEL], 0, z));
    // A pale patch where slabs were replaced, its square cover, and the small drains.
    lay(-23.9, white, 1, (s) => { s.flat([box4([686.2, 861.2, 688.9, 866.8])], 0, 1, rgb('#ddd6ca')); for (const [x, y, w] of [[687.5, 864, 0.38], [679.4, 861.8, 0.16], [694.6, 860.6, 0.16], [701.2, 866, 0.16], [690.6, 869.6, 0.16], [668.6, 857.4, 0.16], [675.4, 871.4, 0.16], [710.4, 873.8, 0.16]]) s.flat([box4([x - w, y - w, x + w, y + w])], 0, 1, rgb(w > 0.2 ? '#b7ad9e' : '#4a4741')); });
    // Bark in the tree beds, joints and shallow steps on the paving.
    const bark = SC.canvasTexture(256, 256, (c) => { c.fillStyle = '#6b5644'; c.fillRect(0, 0, 256, 256); const r = SC.rng(4); for (let i = 0; i < 5200; i++) { c.fillStyle = ['#7d6650', '#57442f', '#8d755c', '#4a3929'][i % 4]; c.fillRect(r() * 256, r() * 256, 5, 2); } });
    lay(-22.5, bark, 1.6, (s, z) => { for (const [x, y] of ROUND) s.flat([disc(x, y, 2.4)], 0, z); for (const b of [...LONG, ...KERB, ...STRIPS, [660, 836.4, 699.5, 842.2], [709.2, 836.6, 728.2, 842.6]]) s.flat([box4(b)], 0, z); for (const x of [669, 703]) s.flat([box4([x, 982, x + 11, 984.4])], 0, z); for (const x of [675, 707, 719.5]) s.flat([disc(x, 988.4, 1.1, 10)], 0, z); });
    lay(-22.4, white, 1, (s) => { const dark = rgb('#8f8778'), pale = rgb('#cfc7b9'); for (let i = 0; i < 4; i++) { const p = []; for (let a = 0; a <= 16; a++) p.push([691 + Math.cos(a / 16 * 3.1416) * (10.4 - i * 0.7), 876.2 - Math.sin(a / 16 * 3.1416) * (5 - i * 0.62)]); s.ribbon(p, 0.1, 1, dark); if (!i) s.ribbon(p.map(([x, y]) => [x, y + 0.25]), 0.2, 1, pale); } });

    // Seats round the beds, block benches, tables under red umbrellas.
    const seat = '#a29e95'; for (const [x, y] of ROUND) for (let i = 0; i < 9; i++) { const a = -2.7 + i * 0.4; k.add([[box(0.5, 0.45, 1.08), seat, at(Math.cos(a) * 2.6, 0.22, Math.sin(a) * 2.6, 0, -a, 0)]], x, y); }
    for (const [x, y] of BENCH) k.add([[box(2.4, 0.4, 0.55), seat, at(0, 0.27, 0)], [box(2.1, 0.12, 0.4), '#8d8575', at(0, 0.05, 0)]], x, y);
    const top = new G.ConeGeometry(1.42, 0.55, 8, 1, true); for (const [x, y] of TABLE) k.add([[rod(0.03, 0.03, 2.6, 6), '#4b4f52', at(0, 1.3, 0)], [top, '#d3352b', at(0, 2.55, 0)], [rod(0.55, 0.55, 0.05, 12), '#2f3235', at(0, 0.74, 0)], ...[0.4, 1.97, 3.54, 5.11].flatMap((a) => [[box(0.42, 0.05, 0.42), '#2f3235', at(Math.cos(a) * 1, 0.45, Math.sin(a) * 1, 0, -a, 0)], [box(0.05, 0.5, 0.4), '#2f3235', at(Math.cos(a) * 1.2, 0.68, Math.sin(a) * 1.2, 0, -a, 0)], [rod(0.03, 0.03, 0.45, 4), '#2f3235', at(Math.cos(a), 0.22, Math.sin(a))]])], x, y, x * 0.7);
    // Lamps: tan posts with banners on the plaza, black ones on the lawn.
    for (const [x, y] of LAMP) { k.add([[rod(0.3, 0.34, 0.5, 12), seat, at(0, 0.25, 0)], [rod(0.07, 0.09, 4.8), '#a59a8a', at(0, 2.8, 0)], [rod(0.36, 0.36, 0.22, 14), '#a59a8a', at(0, 5.2, 0)], [rod(0.3, 0.3, 0.04, 14), '#fff8e2', at(0, 5.07, 0)], ...[4.3, 2.9].map((h) => [box(1.5, 0.03, 0.03), '#a59a8a', at(0, h, 0)])], x, y); }
    for (const [x, y] of BLACK) k.add([[rod(0.06, 0.08, 4.4), IRON, at(0, 2.2, 0)], [rod(0.34, 0.34, 0.2, 12), IRON, at(0, 4.5, 0)]], x, y);
    const picture = (px, py, draw, list) => { const s = new SC.Soup(); for (const [x, y, z, w, h, d] of list) { const g = land.height(x, y) + z, u = [-Math.sin(d), Math.cos(d)], N = [Math.cos(d), 0, Math.sin(d)], q = (a, b) => [x + u[0] * a, g + b, y + u[1] * a]; s.quad(q(w / 2, -h / 2), q(-w / 2, -h / 2), q(-w / 2, h / 2), q(w / 2, h / 2), N, UV); } const m = s.mesh(new G.MeshLambertMaterial({ map: SC.canvasTexture(px, py, draw, false), vertexColors: true })); m.receiveShadow = true; scene.add(m); };
    const E = 1.5708, red = (c, w, h) => { c.fillStyle = RED; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; };
    picture(96, 192, (c, w, h) => { red(c, w, h); SC.blockN(c, 12, 60, 72, '#fff'); }, LAMP.flatMap(([x, y]) => [[x - 0.42, y + 0.02, 3.6, 0.62, 1.3, E], [x + 0.42, y - 0.02, 3.6, 0.62, 1.3, -E]]));
    picture(96, 192, (c, w, h) => { red(c, w, h); c.font = '900 34px Arial'; ['GO', 'BIG', 'RED'].forEach((t, i) => c.fillText(t, 48, 66 + i * 42)); }, LAMP.flatMap(([x, y]) => [[x + 0.42, y + 0.02, 3.6, 0.62, 1.3, E], [x - 0.42, y - 0.02, 3.6, 0.62, 1.3, -E]]));
    // Red boards hung in the arches of the union.
    ['N', 'GO', 'BIG', 'RED'].forEach((t, i) => picture(160, 64, (c, w, h) => { red(c, w, h); if (t === 'N') SC.blockN(c, 56, 8, 48, '#fff'); else { c.font = '900 50px Arial'; c.fillText(t, 80, 50); } }, [0, 1, 2, 3].map((j) => (j < 2 ? 657.9 : 704.6) + (j % 2) * 9.72 + (i % 2) * 4.86 + 0).filter((x, j) => (i > 1) === (j % 2 === 1)).map((x) => [x, x < 690 ? 876.16 : 876.3, 3.15, 2.2, 0.8, -E])));

    // Poster boxes at the plaza's two outer corners, and the two small notices at the rim of the pool.
    for (const [x, y] of [[642.4, 861.3], [733.4, 870.2]]) { k.add([[box(0.5, 0.3, 2.2), seat, at(0, 0.15, 0)], [box(0.16, 1.9, 2.7), IRON, at(0, 1.25, 0)]], x, y); for (const d of [0, 3.1416]) picture(256, 160, (c, w, h) => { const r = SC.rng(Math.round(x + d)); c.fillStyle = '#e9e6dd'; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { c.fillStyle = ['#c8202c', '#2f5f86', '#e2b13c', '#ffffff', '#4f7a4a', '#33383d'][i * 5 % 6]; c.fillRect(6 + (i % 6) * 41, 8 + Math.floor(i / 6) * 75, 36, 60 + r() * 10); } }, [[x + Math.cos(d) * 0.09, y, 1.25, 2.55, 1.7, d]]); }
    for (const x of [686.6, 692.6]) { k.add([[box(0.62, 1.05, 0.05), '#2a2c2e', at(0, 0.62, 0)], [box(0.7, 0.08, 0.5), '#2a2c2e', at(0, 0.04, 0)]], x, 858); picture(96, 160, (c, w, h) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); SC.blockN(c, 33, 122, 30, '#c8202c'); c.fillStyle = '#26282a'; c.textAlign = 'center'; c.font = '700 13px Arial'; ['No swimming,', 'wading, or', 'climbing in', 'the fountain.'].forEach((t, i) => c.fillText(t, 48, 30 + i * 23)); }, [[x, 858.03, 0.64, 0.56, 0.94, E], [x, 857.97, 0.64, 0.56, 0.94, -E]]); }

    // Black posts in the bed behind the pool, with dark hammocks slung between them.
    const sling = (L, col) => { const q = [], n = 12, m = 4, pt = (i, j) => { const u = i / n, v = j / m * 2 - 1, belly = 1 - (2 * u - 1) ** 2; return [(u - 0.5) * L, 1.55 - 0.85 * belly ** 0.8 + v * v * 0.34 * belly, v * (0.06 + 0.5 * belly ** 0.6)]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const [a, b, c, d] = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)]; q.push(...a, ...b, ...c, ...a, ...c, ...d); } const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); return [g, col, null]; };
    SLING.forEach((x, i) => { k.add([[rod(0.055, 0.06, 2.1, 8), IRON, at(0, 1.05, 0)]], x, 840.9); if (i) k.add([sling(3.9, ['#2b3440', '#3a2c33', '#2f3a35', '#262b33', '#39343f'][i - 1])], (x + SLING[i - 1]) / 2, 840.9); });

    union(k, solid, rgb);
    coliseum(k, lay, white, rgb);
    for (const [n, x, y] of DOORS) hallDoor(k, n, x, y);
    selleck(k); mall(k);
    screen(k, picture);
    halls(k, picture);
  }

  function union({ G, scene, land, map, at, box, rod, add }, solid, rgb) {
    const b = map.buildings.find((q) => q.n === 'Nebraska Union'), hs = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [land.height(...a), land.height((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; }), base = Math.min(...hs) * 0.6 + (hs.reduce((q, p) => q + p) / hs.length) * 0.4;
    const put = (parts) => { const m = new G.Mesh(SC.fuse(parts), solid); const g = m.geometry; g.setAttribute('uv', new G.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); m.position.y = base; m.castShadow = m.receiveShadow = true; scene.add(m); };
    // The curved wall over the north door, its balcony and rail.
    const arc = (t, r = 0) => [690.9 + Math.sin((t - 0.5) * 1.5) * (6.45 - r), 873.2 + Math.cos((t - 0.5) * 1.5) * (5.75 - r)], s = new SC.Soup(), n = 10; for (let i = 0; i < n; i++) { const a = arc(i / n), c = arc((i + 1) / n), m = arc((i + 0.5) / n), N = [690.9 - m[0], 0, 873.2 - m[1]], L = Math.hypot(...N); s.quad([a[0], 0, a[1]], [c[0], 0, c[1]], [c[0], 10.8, c[1]], [a[0], 10.8, a[1]], N.map((v) => v / L), [[1 - i / n, 0], [1 - (i + 1) / n, 0], [1 - (i + 1) / n, 1], [1 - i / n, 1]]); }
    const curve = s.mesh(SC.wallLight(new G.MeshLambertMaterial({ map: SC.facadeTexture('coresouth_curve'), vertexColors: true }))); curve.position.y = base; curve.receiveShadow = true; scene.add(curve);
    const parts = []; for (let i = 0; i < n; i++) { const a = arc(i / n, 0.9), c = arc((i + 1) / n, 0.9), d = Math.atan2(c[1] - a[1], c[0] - a[0]), L = Math.hypot(c[0] - a[0], c[1] - a[1]), x = (a[0] + c[0]) / 2, y = (a[1] + c[1]) / 2; parts.push([box(L + 0.1, 0.35, 1.7), STONE, at(x, 4.85, y + 0.35, 0, -d, 0)], [box(L, 0.05, 0.05), '#7d8386', at(x, 6.05, y, 0, -d, 0)], [box(L, 0.03, 0.03), '#7d8386', at(x, 5.55, y, 0, -d, 0)], [box(0.04, 1.05, 0.04), '#7d8386', at(a[0], 5.53, a[1])]); const e = arc(i / n), f = arc((i + 1) / n); parts.push([box(L * 1.2, 0.3, 0.5), STONE, at((e[0] + f[0]) / 2, 10.9, (e[1] + f[1]) / 2, 0, -d, 0)]); }
    // Brick piers standing forward of the covered walk.
    for (const [x0, m] of [[655.4, 5], [702.2, 5]]) for (let i = 0; i <= m; i++) { const x = x0 + i * 4.87; parts.push([box(0.8, 4.5, 0.35), '#84584c', at(x, 2.25, 876.05)], [box(1, 1.5, 0.5), STONE, at(x, 0.75, 876.05)]); }
    // The arches themselves, with their thickness, the wall above them, and the glass at the back of the walk.
    const reveal = (a, b, n, edge, col) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), w = L / n, p = new G.Shape(); p.moveTo(0, -0.6); p.lineTo(0, 4.6); p.lineTo(L, 4.6); p.lineTo(L, -0.6);
      for (let i = n; i > 0; i--) { const r = i * w - edge, l = (i - 1) * w + edge; p.lineTo(r, -0.6); p.lineTo(r, 3.2); p.quadraticCurveTo((l + r) / 2, 4.1, l, 3.2); p.lineTo(l, -0.6); }
      parts.push([new G.ExtrudeGeometry(p, { depth: 0.5, bevelEnabled: false, curveSegments: 5 }), col, at(a[0], 0, a[1] + 0.02, 0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0)]);
    };
    const strip = (a, b, name, h) => SC.coreStrip({ G, land, scene }, a, b, name, h, base - land.height((a[0] + b[0]) / 2, (a[1] + b[1]) / 2));
    for (const { brick: [a, b], stone: [c, d] } of FRONTS) { strip(a, b, 'coresouth_arcade', 9.6); reveal(a, b, 5, 0.55, '#7f574c'); strip(c, d, 'coresouth_corner', 9.6); reveal(c, d, 1, 1.15, STONE); }
    for (const [x0, x1] of [[648.8, 679.4], [702.4, 733.3]]) strip([x0, 878.99], [x1, 878.99], 'coresouth_glazing', 3.95); strip([649.28, 875.8], [649.28, 879], 'coresouth_glazing', 3.95); strip([733.32, 879], [733.32, 875.9], 'coresouth_glazing', 3.95); const high = 3.98 + Math.max(0, ...[649.2, 679, 664, 702.9, 733.4, 718].map((x) => land.height(x, 877.1) - base)); for (const x of [664.1, 717.9]) parts.push([box(x < 690 ? 30.9 : 31.2, 0.12, 3.1), '#d9d2c4', at(x + 0.05, high, 877.5)]);
    // Quoins up the corners of the south wings, dormers on the slate roof, the wide south steps.
    for (const [x, y] of [[661.9, 972.2], [673.8, 972.4], [709.2, 972.4], [720.8, 972.5]]) for (let i = 0; i < 26; i++) parts.push([box(i % 2 ? 0.8 : 1.3, 0.5, 0.3), STONE, at(x + (x < 667 || x > 706 && x < 715 ? 1 : -1) * (i % 2 ? 0.2 : 0.42), 0.35 + i * 0.585, y)]);
    for (const h of [5, 9.9]) for (const x of [667.7, 715]) parts.push([box(12, 0.3, 0.22), STONE, at(x, h, 972.4)]);
    // The slate hip roof over the middle, its tan cornice with small blocks under it, and five round-topped dormers set into the slope.
    { const x0 = 676.4, x1 = 706.65, z0 = 954.2, z1 = 973, y = 16.25, H = 4.9, i = 6, s2 = new SC.Soup(), col = SC.tint('#686c6f'), v = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [x0 + i, y + H, z0 + i], [x1 - i, y + H, z0 + i], [x1 - i, y + H, z1 - i], [x0 + i, y + H, z1 - i]], c = [col.r, col.g, col.b], L = Math.hypot(H, i);
      for (const [a, b, d, e, n] of [[3, 2, 6, 7, [0, i / L, H / L]], [1, 0, 4, 5, [0, i / L, -H / L]], [2, 1, 5, 6, [H / L, i / L, 0]], [0, 3, 7, 4, [-H / L, i / L, 0]], [7, 6, 5, 4, [0, 1, 0]]]) s2.quad(v[a], v[b], v[d], v[e], n, [[0, 0], [1, 0], [1, 1], [0, 1]], c);
      const roof = s2.mesh(SC.roofLight(new G.MeshLambertMaterial({ vertexColors: true, side: G.DoubleSide, map: SC.canvasTexture(2, 2, (q) => { q.fillStyle = '#fff'; q.fillRect(0, 0, 2, 2); }) }))); roof.position.y = base; roof.castShadow = roof.receiveShadow = true; scene.add(roof);
      const T0 = '#cdb892', cx = (x0 + x1) / 2, w = x1 - x0; parts.push([box(w + 0.1, 0.22, 1), T0, at(cx, 16.12, 972.75)], [box(w - 0.4, 0.3, 0.7), '#c2ac86', at(cx, 15.86, 972.55)], [box(w - 0.9, 0.24, 0.4), T0, at(cx, 15.44, 972.45)]);
      for (const x of [x0 + 0.35, x1 - 0.35]) parts.push([box(0.9, 0.22, 18.6), T0, at(x, 16.12, 963.6)], [box(0.5, 0.3, 18.2), '#c2ac86', at(x + (x < cx ? 0.2 : -0.2), 15.86, 963.6)]); for (let k = 0; k < 70; k++) parts.push([box(0.2, 0.17, 0.25), '#d8c5a1', at(x0 + 0.6 + k * 0.42, 15.65, 972.72)]);
      for (let k = -2; k <= 2; k++) { const x = 691.5 + k * 2.75, z = 970.3, h = 18.1; parts.push([box(1.15, 0.95, 2.6), '#73797d', at(x, h + 0.45, z - 1.3)], [rod(0.575, 0.575, 2.6, 14), '#73797d', at(x, h + 0.92, z - 1.3, 1.5708)], [box(0.8, 0.85, 0.06), '#dfdccf', at(x, h + 0.45, z)], [rod(0.4, 0.4, 0.06, 14), '#dfdccf', at(x, h + 0.88, z, 1.5708)], [box(0.64, 0.78, 0.08), '#2a3a44', at(x, h + 0.46, z)], [rod(0.32, 0.32, 0.08, 14), '#2a3a44', at(x, h + 0.86, z, 1.5708)]); } }
    for (let i = 0; i < 12; i++) { const w = 9.4 + i * 0.8, y = 1.9 * (1 - i / 12); parts.push([box(w, y + 0.6, 1.9 - i * 0), i % 2 ? '#c4baa8' : '#b5aa97', at(691.5, y / 2 - 0.3, 972.1 + i * 0.6 - 0.35)]); }
    for (const sx of [-1, 1]) parts.push([box(0.5, 0.75, 3.6), STONE, at(691.5 + sx * 5.4, 1.75, 973.6, 0.2, -sx * 0.35, 0)], [box(1.4, 0.95, 1.1), STONE, at(691.5 + sx * 5.6, 2, 972.8)]);
    for (const sx of [-1, 0, 1]) { parts.push([box(0.06, 0.06, 7.4), IRON, at(691.5 + sx * 6.3, 1.95, 975.6, 0.255, -sx * 0.3, 0)]); for (let i = 0; i < 4; i++) parts.push([box(0.05, 1, 0.05), IRON, at(691.5 + sx * (5.3 + i * 0.7), 2.35 - i * 0.56, 972.6 + i * 2)]); } put(parts);
    for (const x of [667, 679.5, 703.6, 716]) add([[box(2.2, 0.07, 0.5), IRON, at(0, 0.45, 0)], [box(0.07, 0.45, 0.45), IRON, at(-0.9, 0.22, 0)], [box(0.07, 0.45, 0.45), IRON, at(0.9, 0.22, 0)]], x, 978.4);
    for (const [x, y] of [[672.5, 975.8], [673.4, 975.8], [709.4, 975.8], [710.3, 975.8], [683.4, 874.9], [684.3, 874.9], [697.6, 874.9], [698.5, 874.9], [657.2, 848.6], [711.8, 848.6 - 4]]) add([[rod(0.32, 0.3, 0.95, 12), '#6a4c38', at(0, 0.48, 0)], [rod(0.33, 0.33, 0.1, 12), '#2f2a26', at(0, 1, 0)]], x, y);
  }

  // The Coliseum's south end: gable, vents, cornice, name, lamps between the columns, and the brick walk that leads to it.
  function coliseum(k, lay, white, rgb) {
    const { G, scene, land, map, at, box, rod, ball, add, panel } = k, b = map.buildings.find((q) => q.n === 'NU Coliseum'), hs = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [land.height(...a), land.height((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; }), base = Math.min(...hs) * 0.6 + (hs.reduce((q, p) => q + p) / hs.length) * 0.4;
    const mid = 518.35, half = 20.9, y0 = 12.9, up = 7.5, rad = (half * half + up * up) / (2 * up), n = 30, arc = (i) => { const x = -half + 2 * half * i / n; return [mid + x, y0 + Math.sqrt(rad * rad - x * x) - rad + up]; };
    const face = new SC.Soup(), roof = new SC.Soup(), grey = rgb('#8f918e'), N = 456.6, S = 529.12;
    for (let i = 0; i < n; i++) { const [xa, ya] = arc(i), [xb, yb] = arc(i + 1), L = Math.hypot(xb - xa, yb - ya), nx = (ya - yb) / L, ny = (xb - xa) / L; for (const [z, d] of [[S, 1], [N, -1]]) face.quad([xa, y0 - 0.4, z], [xb, y0 - 0.4, z], [xb, yb, z], [xa, ya, z], [0, 0, d], [[xa / 6, 0], [xb / 6, 0], [xb / 6, (yb - y0 + 0.4) / 6], [xa / 6, (ya - y0 + 0.4) / 6]]);
      const e = 0.3; roof.quad([xa, ya - e, S - 0.4], [xb, yb - e, S - 0.4], [xb, yb - e, N + 0.4], [xa, ya - e, N + 0.4], [nx, ny, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], grey); }
    const show = (m) => { m.position.y = base; m.castShadow = m.receiveShadow = true; scene.add(m); }; show(face.mesh(SC.wallLight(new G.MeshLambertMaterial({ map: SC.facadeTexture('coresouth_clay'), vertexColors: true, side: G.DoubleSide }), false))); show(roof.mesh(SC.roofLight(new G.MeshLambertMaterial({ map: white, vertexColors: true, side: G.DoubleSide }))));
    const lift = base - land.height(mid, 529), p = [], T0 = '#cfc5b2'; for (let i = 0; i < n; i++) { const [xa, ya] = arc(i), [xb, yb] = arc(i + 1), L = Math.hypot(xb - xa, yb - ya); p.push([box(L + 0.06, 0.16, 0.5), '#cbbfa8', at((xa + xb) / 2 - mid, (ya + yb) / 2 + 0.04, 0.08, 0, 0, Math.atan2(yb - ya, xb - xa))]); }
    for (let i = 0; i < 9; i++) p.push([box(0.62, 0.72, 0.1), '#1d1e20', at((i - 4) * 3 , 15.85, 0.14)], [box(0.82, 0.12, 0.2), T0, at((i - 4) * 3, 15.42, 0.18)]);
    // Cornice: a row of small blocks, the overhanging stone, and the dark gutter behind it.
    p.push([box(29.5, 0.2, 3.7), T0, at(0, 13.45, 1.95)], [box(30.3, 0.34, 4.15), '#d8cfbd', at(0, 13.86, 2.05)], [box(29.6, 0.3, 3.6), '#6d675d', at(0, 14.15, 1.85)], [box(29.3, 0.09, 3.36), '#bdb3a0', at(0, 11.95, 1.67)]); for (let i = 0; i < 70; i++) p.push([box(0.21, 0.2, 0.2), '#e0d6c1', at((i - 34.5) * 0.42, 13.6, 3.82)]);
    for (let i = 0; i < 10; i++) { const x = (i - 4.5) * 3; p.push([box(0.1, 0.12, 0.3), IRON, at(x, 5.0, 0.6)], [rod(0.1, 0.13, 0.12, 8), IRON, at(x, 5.05, 0.75)], [ball(0.21, 12), '#f6f3e8', at(x, 5.28, 0.75)]); }
    add(p, mid, 529, 0, lift); SC.coreStrip({ G, land, scene }, [531.85, 529.42], [504.85, 529.42], 'coresouth_colbay', 10.3, base + 0.9 - land.height(mid, 529.42));
    panel((c, w, h) => { c.fillStyle = '#5d5548'; c.textAlign = 'center'; c.font = '700 62px Georgia, serif'; for (let i = 0; i < 8; i++) c.fillText('COLISEUM'[i], w * (i + 0.5) / 8, 62); }, 1024, 80, 13.4, 1.05, mid, 532.36, 12.72 + base - land.height(mid, 532.36), Math.PI / 2, { clear: true });
    // The brick walk: a band of concrete across it with two steel bollards.
    lay(-22.3, white, 1, (s) => { s.flat([box4([506, 550.9, 518, 552.1])], 0, 1, rgb('#c9c1b2')); }); for (const x of BOLLARD) add([[rod(0.085, 0.085, 1, 12), '#aab0b2', at(0, 0.5, 0)], [rod(0.088, 0.088, 0.03, 12), '#7f8688', at(0, 0.86, 0)]], x, 551.5);
    for (const [x, y] of POSTS) add([[rod(0.2, 0.24, 0.5, 10), '#17191a', at(0, 0.25, 0)], [rod(0.07, 0.1, 4.6, 10), '#17191a', at(0, 2.7, 0)], [rod(0.36, 0.1, 0.55, 12), '#24282a', at(0, 5.2, 0)], [rod(0.31, 0.16, 0.34, 12), '#e9e6d8', at(0, 5.24, 0)], [rod(0.46, 0.4, 0.09, 14), '#17191a', at(0, 5.52, 0)]], x, y);
    add([[box(1.8, 0.06, 0.75), '#3a3d3f', at(0, 0.74, 0)], ...[-0.68, 0.68].map((z) => [box(1.8, 0.05, 0.28), '#3a3d3f', at(0, 0.44, z)]), ...[-0.6, 0.6].map((x) => [box(0.06, 0.05, 1.5), '#26292b', at(x, 0.4, 0)]), ...[-0.6, 0.6].flatMap((x) => [-0.45, 0.45].map((z) => [box(0.06, 0.8, 0.06), '#26292b', at(x, 0.36, z, z * 1.1, 0, 0)]))], TABLE2[0], TABLE2[1], 0.1);
  }

  // The south doors of Burnett and Andrews: a stone doorway with a heavy cornice, a brick-inlaid landing, three wide steps, stone cheeks with iron lamps.
  function hallDoor({ G, land, map, at, box, rod, add }, n, x, y) {
    const b = map.buildings.find((q) => q.n === n), hs = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [land.height(...a), land.height((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; }), base = Math.min(...hs) * 0.6 + (hs.reduce((q, p) => q + p) / hs.length) * 0.4, S = '#cbbfa9', G2 = '#a39d92', D = '#2b231e', p = [];
    p.push([box(3.5, 6.4, 0.7), S, at(0, 3.9, 0.3)], [box(2.5, 4.7, 0.1), '#b3a792', at(0, 3.35, 0.64)], [box(2.1, 4.5, 0.12), D, at(0, 3.2, 0.68)], [box(3.9, 0.3, 1.15), S, at(0, 7.2, 0.5)], [box(3.7, 0.16, 0.95), '#8d826f', at(0, 6.98, 0.45)], [box(4.1, 0.14, 1.3), '#ddd2bd', at(0, 7.4, 0.55)]); for (const s of [-1, 1]) p.push([box(0.22, 1.5, 0.5), '#ddd2bd', at(s * 1.55, 6.2, 0.75)]);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 7; j++) for (const q of [-0.22, 0.22]) p.push([box(0.36, 0.5, 0.03), j > 3 ? '#4d5a5e' : '#1c242a', at((i ? 0.5 : -0.5) + q, 1.35 + j * 0.6 + (j > 3 ? 0.12 : 0), 0.75)]);
    p.push([box(13, 1.6, 2.5), G2, at(0, 0.02, 1.6)]); for (const [q, w] of [[-3.4, 2.6], [0, 3.2], [3.4, 2.6]]) p.push([box(w, 0.03, 1.4), '#8f5140', at(q, 0.83, 1.75)]); for (let i = 0; i < 3; i++) p.push([box(13 - 0, 1, 0.42), i % 2 ? '#aba599' : '#99938a', at(0, 0.1 - i * 0.21, 3.05 + i * 0.4)]);
    for (const s of [-1, 1]) { p.push([box(1.5, 1.7, 2.7), '#bdb5a6', at(s * 7.1, 0.2, 1.6)], [box(1.7, 0.16, 2.9), '#cbc3b4', at(s * 7.1, 1.1, 1.6)], [box(1.7, 1.1, 1.5), '#b3ab9d', at(s * 7.2, 0.1, 3.5)], [rod(0.3, 0.36, 0.25, 8), IRON, at(s * 7.1, 1.3, 1.9)], [rod(0.08, 0.13, 2.9, 8), IRON, at(s * 7.1, 2.8, 1.9)], [rod(0.24, 0.17, 0.6, 6), '#4a4c4a', at(s * 7.1, 4.55, 1.9)], [rod(0.17, 0.12, 0.44, 6), '#e6dfc4', at(s * 7.1, 4.55, 1.9)], [rod(0.04, 0.3, 0.24, 6), IRON, at(s * 7.1, 4.97, 1.9)]);
      p.push([rod(0.028, 0.028, 1.9, 6), '#8d9294', at(s * 6.1, 1.35, 3.4, 1.93, 0, 0)], [rod(0.028, 0.028, 1, 6), '#8d9294', at(s * 6.1, 1.25, 2.6)], [rod(0.028, 0.028, 1, 6), '#8d9294', at(s * 6.1, 0.55, 4.2)]); }
    add(p, x, y, 0, base - land.height(x, y));
  }
  // The north end of Centennial Mall: a long low concrete seat wall, bowed gently away from R Street, and seven short dark posts on the verge.
  const BOW = [...Array(10)].map((_, i) => { const u = i / 9 * 2 - 1; return [761 + u * 9.2, 1015.2 - u * u * 0.9]; }), PINS = [...Array(7)].map((_, i) => [754.5 + i * 2.17, 1009.3]);
  function mall({ at, box, add }) {
    const p = []; for (let i = 1; i < BOW.length; i++) { const [a, b] = [BOW[i - 1], BOW[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), r = -Math.atan2(b[1] - a[1], b[0] - a[0]), x = (a[0] + b[0]) / 2 - 761, z = (a[1] + b[1]) / 2 - 1015; p.push([box(L + 0.03, 1.1, 0.5), i % 3 ? '#b1a899' : '#a89c8b', at(x, 0.15, z, 0, r, 0)], [box(L + 0.05, 0.14, 0.62), i % 4 ? '#c2baab' : '#b8ae9e', at(x, 0.72, z, 0, r, 0)]); }
    add(p, 761, 1015); for (const [x, y] of PINS) add([[box(0.17, 1.1, 0.17), '#3a322c', at(0, 0.4, 0)], [box(0.19, 0.05, 0.19), '#57493e', at(0, 0.96, 0)]], x, y);
  }
  // Selleck's south passage: a stepped stone frame standing proud of the brick, and louvres beside it.
  function selleck({ at, box, add }) {
    const S = '#cfc2a6', p = [[box(0.55, 3.9, 0.5), S, at(-1.95, 1.9, 0.1)], [box(0.55, 3.9, 0.5), S, at(1.95, 1.9, 0.1)], [box(4.45, 0.7, 0.5), S, at(0, 3.95, 0.1)], [box(4.65, 0.16, 0.62), '#ddd2b9', at(0, 4.36, 0.2)], [box(3.5, 0.12, 0.42), '#a99c82', at(0, 3.58, 0.1)]]; for (let i = 0; i < 5; i++) p.push([box(0.8, 0.07, 0.06), '#7d4a3c', at(3.2, 0.5 + i * 0.14, 0.05)]);
    add(p, 788.15, 851.85);
  }

  // The white stone screen at the south-west corner of the lawn.
  function screen({ at, box, add }, picture) {
    const C = '#ddd4c5', seg = (s0, s1, fn) => { const p = screenAt((s0 + s1) / 2); add(fn(s1 - s0), p.x, p.y, p.d); };
    for (const [a, b] of PIERS) seg(a, b, (L) => [[box(L, 4.4, 1.15), C, at(0, 2.1, 0)], [box(L + 0.16, 0.7, 1.3), '#9a6451', at(0, 0.2, 0)], [box(L + 0.18, 0.12, 1.34), C, at(0, 0.6, 0)], ...[1.45, 2.3, 3.15].map((y) => [box(L + 0.03, 0.03, 1.18), '#b3a894', at(0, y, 0)])]);
    for (const [a, b] of GAPS) seg(a, b, (L) => [[box(L, 0.8, 0.8), '#9a6451', at(0, 0.3, 0)], [box(L, 0.14, 0.95), C, at(0, 0.77, 0)], [box(L, 0.95, 1.05), C, at(0, 3.85, 0)], [box(0.5, 1.1, 1.2), '#e6dfd2', at(0, 3.75, 0)], ...[-1, 1].map((s) => [box(0.45, 0.3, 1.05), C, at(s * (L / 2 - 0.2), 3.3, 0, 0, 0, s * 0.5)])]);
    seg(5, 10.4, (L) => [[box(L + 0.6, 1.15, 1.5), '#c2beb5', at(0, 3.75, 0)]]); for (let s = 0; s < 22; s += 1.5) seg(s, Math.min(22.3, s + 1.5), (L) => [[box(L + 0.12, 0.14, 1.5), '#6d6a64', at(0, 4.42, 0)]]);
    const p = screenAt(7.7); for (const f of [-1, 1]) { const d = p.d + f * 1.5708; picture(512, 104, (c, w, h) => { c.fillStyle = '#c2beb5'; c.fillRect(0, 0, w, h); c.fillStyle = '#5e6266'; c.textAlign = 'center'; c.font = '600 40px Georgia, serif'; c.fillText('Donald and Lorena Meier', w / 2, 44); c.fillText('Commons', w / 2, 90); }, [[p.x + Math.cos(d) * 0.77, p.y + Math.sin(d) * 0.77, 3.78, 5, 1, d]]); }
  }

  // Gaughan's entry, the flags, and the garden front of Wick.
  function halls({ G, at, box, rod, ball, add, wall, panel }, picture) {
    const C = [[742.6, 892.9], [745.4, 891.3], [746.7, 890], [748.2, 887.9], [750.8, 885.9]]; for (let i = 1; i < C.length; i++) { const [a, b] = [C[i - 1], C[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = Math.atan2(b[1] - a[1], b[0] - a[0]); add([[box(L + 0.7, 0.75, 2.2), '#d5d9da', at(0, 4.4, -1)], [box(L + 0.7, 0.1, 2.3), '#9ea6aa', at(0, 4.02, -1)]], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d); }
    for (const [x, y] of [[742, 890.6], [745, 888.2], [747.4, 885.6]]) add([[rod(0.24, 0.24, 4.1, 12), '#aeb5b8', at(0, 2.05, 0)]], x, y);
    // Columns and lights under the bridge that joins the union, and the brick posts and awning of the garage drive.
    for (const [x, y] of POLES) add([[rod(0.17, 0.17, 4.6, 10), '#8f979b', at(0, 2.1, 0)]], x, y); for (const y of [897, 904]) add([[box(0.5, 0.06, 1.6), '#fff4d8', at(0, 3.85, 0)]], 734.6, y);
    for (const s of [-1, 1]) add([[box(1.3, 6.6, 0.7), '#b7a688', at(0, 3.2, 0)], [box(1.5, 0.3, 0.9), '#ddd4c4', at(0, 6.6, 0)]], 555.6 + s * 3.9, 1135.5); add([[box(7, 0.22, 1.5), '#33383b', at(0, 4.55, -0.3)]], 555.6, 1135.3);
    panel((c, w, h) => { c.fillStyle = '#d5d9da'; c.fillRect(0, 0, w, h); c.fillStyle = '#33383d'; c.textAlign = 'center'; c.font = '700 30px Arial'; c.fillText('JACKIE GAUGHAN MULTICULTURAL CENTER', w / 2, 34, w - 16); }, 768, 48, 7.6, 0.55, 745.1, 887.7, 4.45, -2.43);
    const stripes = (c, w, h) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#fff' : '#b22234'; c.fillRect(0, (i * h) / 13, w, h / 13 + 1); } c.fillStyle = '#3c3b6e'; c.fillRect(0, 0, w * 0.4, (h * 7) / 13); c.fillStyle = '#fff'; for (let i = 0; i < 30; i++) c.fillRect(4 + (i % 6) * w * 0.063, 4 + Math.floor(i / 6) * h * 0.1, 2, 2); };
    FLAGS.forEach((x, i) => { const h = i === 1 ? 11 : 9.4; add([[rod(0.05, 0.09, h, 8), '#d9dcdc', at(0, h / 2, 0)], [ball(0.1, 8), '#c9962e', at(0, h + 0.05, 0)]], x, 926.6); panel(i === 1 ? stripes : (c, w, q) => { c.fillStyle = i ? '#c8202c' : '#2a4b8d'; c.fillRect(0, 0, w, q); if (i) SC.blockN(c, w / 2 - 22, q / 2 - 22, 44, '#fff'); }, 128, 80, 1.7, 1.05, x + 0.9, 926.6, h - 0.75, 1.5708, { both: true }); });
    // A block N 2.9 m tall: bronze outside, red within.
    const s = new G.Shape(); [[0, 0], [1.05, 0], [1.05, 0.55], [0.85, 0.55], [0.85, 1.55], [1.95, 0], [2.7, 0], [2.7, 2.35], [2.9, 2.35], [2.9, 2.9], [1.85, 2.9], [1.85, 2.35], [2.05, 2.35], [2.05, 1.35], [0.95, 2.9], [0, 2.9], [0, 2.35], [0.2, 2.35], [0.2, 0.55], [0, 0.55]].forEach(([x, y], i) => (i ? s.lineTo(x - 1.45, y) : s.moveTo(x - 1.45, y))); s.closePath();
    const N = new G.ExtrudeGeometry(s, { depth: 0.95, bevelEnabled: false }); add([[rod(1.7, 1.75, 0.75, 22), '#cfc4b0', at(0, 0.37, 0)], [rod(1.78, 1.78, 0.1, 22), '#ddd4c4', at(0, 0.78, 0)], [N, '#8a6238', at(0, 0.83, -0.47)]], ...NSPOT);
    for (const f of [1, -1]) panel((c, w) => { c.clearRect(0, 0, w, w); SC.blockN(c, 6, 6, w - 12, '#8a6238'); SC.blockN(c, 34, 30, w - 68, '#b3141f'); }, 256, 256, 2.95, 2.95, NSPOT[0], NSPOT[1] + f * 0.5, 2.28, f * 1.5708, { clear: true });
    wall([[830.5, 983.6], [862, 983.6]], 1.5, 0.4, '#7f8a80', { cap: '#a9aea4' }); for (let i = 0; i < 26; i++) add([[box(0.03, 1.45, 0.44), '#667068', at(0, 0.72, 0)]], 831 + i * 1.2, 983.6); add([[box(31.5, 0.03, 0.44), '#667068', at(0, 0.75, 0)]], 846.2, 983.6);
    // The sand court's net.
    panel((c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#3c3f41'; for (let x = 0; x < w; x += 16) c.fillRect(x, 0, 3, h); for (let y = 6; y < h; y += 16) c.fillRect(0, y, w, 3); c.fillStyle = '#e9e6dc'; c.fillRect(0, 0, w, 9); c.fillRect(0, h - 7, w, 7); }, 1024, 96, 10.4, 0.95, 788.6, 815.8, 1.92, 1.5708, { clear: true, both: true });
    add([...[-5.3, 5.3].map((x) => [rod(0.12, 0.12, 2.5, 8), IRON, at(x, 1.25, 0)])], 788.6, 815.8);
  }

  SC.area({ map: 'city', change, looks, build });
})((globalThis.SC = globalThis.SC || {}));
