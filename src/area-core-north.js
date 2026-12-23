// The old centre of City Campus: Mueller Tower, Greenpoint, the terrace north of Love Library, Burnett, Andrews, Oldfather,
// Kauffman, and the gardens on both sides of the library.
(function (SC) {
  'use strict';
  const PI = Math.PI, BRICK = '#80503f', KAUF = '#7f4b3c', STONE = '#cbbfa8', CONC = '#c6c1b8';
  const hash = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };
  const inside = (p, x, y) => { let odd = false; p.forEach(([ax, ay], i) => { const [bx, by] = p[(i + 1) % p.length]; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd; }); return odd; };
  const oval = (x, y, a, b, turn = 0, n = 18) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 2 * PI, w = 1 + 0.12 * Math.sin(t * 3 + x), u = Math.cos(t) * a * w, v = Math.sin(t) * b * w; return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)]; });

  // Mulched beds. They are drawn under the walks, so a bed may run across one: [outline, plants, plants per square metre].
  const PRAIRIE = [['prairie', 0.6, 1.05], ['prairie', 0.5, 0.75], ['flowers', 0.5, 0.6], ['prairie', 0.55, 1.2], ['shrub', 0.6, 0.7], ['flowers', 0.42, 0.75]], SHRUBS = [['shrub', 0.95, 1.15], ['shrub', 0.8, 0.9], ['juniper', 1.2, 0.7]], LOW = [['juniper', 1.1, 0.55], ['shrub', 0.7, 0.7]], MIX = [['shrub', 0.8, 1], ['prairie', 0.55, 0.95], ['flowers', 0.55, 0.6], ['juniper', 1.1, 0.6]];
  const BEDS = [
    // Cather Garden, west of Love North: open lawn along the north walk, a long mound of mulch under the evergreens, and prairie plants in loose drifts by the slanting walk.
    [[[428, 756], [436, 758], [446, 757], [458, 755.5], [470, 756.5], [474, 763], [470, 769], [458, 770], [447, 772.5], [438, 777], [431, 771]], [['juniper', 1.1, 0.5], ['shrub', 0.8, 0.9]], 0.05],
    [[[446, 779], [456, 775], [465, 778], [464, 786], [455, 794], [448, 796], [444, 788]], PRAIRIE, 0.38],
    [oval(460, 806, 9, 5, 0.3), PRAIRIE, 0.38], [oval(462, 824, 5, 9, -0.2), MIX, 0.2],
    // Old Glory stands on open lawn with a band of shrubs behind it, and a mulched bed west of that.
    [[[425.5, 791], [429, 792], [430.4, 799], [429.4, 808], [427, 816], [423.5, 815], [425.6, 806], [426, 798]], [['shrub', 1.2, 1.5], ['shrub', 1, 1.2], ['shrub', 0.9, 1]], 0.42], [[[406, 756], [415, 755], [423, 766], [424, 782], [420, 800], [418, 820], [411, 831], [404, 828], [406, 806], [404, 780]], SHRUBS, 0.12],
    [[[423, 832], [429, 826], [440, 824], [450, 828], [451, 835], [443, 831.5], [434, 832], [427, 840], [422, 846]], SHRUBS, 0.3],
    // The garden between Love North and 14th Street.
    [oval(576, 773, 13, 7.5, 0.35), MIX, 0.15], [oval(597, 768, 9, 6, 0.2), MIX, 0.15], [oval(610, 786, 9, 11, 0.2), MIX, 0.16], [oval(568, 786, 9, 7, 0.4), SHRUBS, 0.12], [oval(594, 812, 6, 9, 0.7), PRAIRIE, 0.3],
    [[[572, 834], [584, 836], [604, 836], [607, 842.5], [590, 844], [570, 844]], LOW, 0.16], [oval(616, 830, 6.5, 9.5, 0), LOW, 0.16], [oval(563, 827, 5, 13, 0), LOW, 0.16],
    // Rows of small trees along the two walks north of the library, each row in one long bed.
    [[[503.6, 661], [508, 661], [508, 695], [503.6, 695]], LOW, 0.14], [[[523.7, 664], [528.4, 664], [528.4, 695], [523.7, 695]], LOW, 0.14], [[[492, 672], [498.4, 672], [498.4, 703], [492, 703]], LOW, 0.12], [[[504, 709], [510, 709], [509, 722], [504, 723]], LOW, 0.14], [[[522, 708.5], [528, 711], [528, 722], [523, 722]], LOW, 0.14],
    // Evergreens at the north corners of the terrace.
    [oval(524.6, 734.5, 3.3, 5.2, -0.2), [['juniper', 1.2, 0.8], ['juniper', 1, 0.6]], 0.45], [oval(506.6, 734.8, 3.4, 5, 0.2), [['juniper', 1.4, 1.1], ['juniper', 1.2, 0.9]], 0.45],
    // Beside Mueller Tower.
    [[[511.2, 630.4], [511.2, 632.4], [509.2, 636], [509.2, 648], [510, 651], [503.2, 652], [503.2, 636]], [['juniper', 1.5, 1.5], ['juniper', 1.3, 1.9], ['juniper', 1.4, 1.2]], 0.5], [[[522.8, 630.4], [522.8, 632.4], [524.8, 636], [524.8, 648], [524, 651], [528.6, 652], [528.6, 636]], [['juniper', 1.5, 1.5], ['juniper', 1.3, 1.9], ['juniper', 1.4, 1.2]], 0.5],
    [[[493.5, 630], [499.6, 630], [499.2, 655], [493.5, 655]], [['juniper', 1.4, 1.2], ['shrub', 1.1, 1.5]], 0.26], [[[532.2, 630], [539, 630], [539, 655], [532.4, 655]], [['juniper', 1.4, 1.2], ['shrub', 1.1, 1.5]], 0.26],
  ];

  // Rough limestone slabs set low in the ground: along Cather Garden's slanting walk, and stacked in an arc behind the brick seats east of the library. [x, y, turn, courses].
  const SLABS = [[447.4, 779.4, 0.5, 1], [445.2, 783.2, 1.2, 1], [446.4, 789.6, 1.3, 1], [456.4, 799.8, 0.9, 1], [452.2, 804, 1.2, 1], [463.6, 800.2, 0.2, 1], [466.8, 801.4, 0.4, 1], [584.6, 780.6, 0.75, 1], [586.2, 779.4, 0.45, 2], [588.2, 778.6, 0.2, 2], [590.3, 778.3, 0, 2], [592.4, 778.6, -0.25, 2], [594.3, 779.4, -0.5, 2], [595.8, 780.6, -0.8, 1]];
  // Trees the survey counted twice or crowded together under one crown.
  const CROWD = [[463.6, 763], [470, 764], [475, 765], [469, 759], [465, 758], [437, 774], [439, 766], [435, 768], [405, 781], [406, 776], [414, 770], [412, 776], [399, 780], [399, 817], [576, 773], [577, 774], [579, 771], [584, 774], [596, 771], [599, 769]];

  // The terrace north of Love: the trees stand in square beds in a grid.
  const TERRACE = [474.6, 750.6, 554.7, 790.7], CYPRESS = [489.2, 497, 504.5, 527.3, 534.8, 542.4].flatMap((x, i) => [753.2, 763.6, 774.5, 785.2].map((y, j) => [x, y, 2.5 + hash(i * 4 + j) * 1, 11 + hash(i * 7 + j * 3) * 3.6])).filter(([x, y]) => !((x < 498 || x > 520) && y < 754));
  const OUTER = [[482, 759.5, 'coffeetree', 4, 12.8], [484.6, 768.6, 'coffeetree', 3.8, 14.2], [547.7, 754.6, 'redoak', 5.5, 16.9], [548.2, 764.8, 'redoak', 6.1, 17.5], [550, 785.1, 'cypress', 3.3, 11.1], [481.3, 784.8, 'cypress', 2.5, 10.9]];
  const ARCADES = [[670.65, 747.6], [695.05, 747.6]], PITCH = 2.7;
  // Mueller Tower stands on this raised floor, with steps on the north.
  const PLINTH = [[511.8, 632.2], [522.2, 632.2], [524.4, 636], [524.4, 648], [509.6, 648], [509.6, 636]], RISE = 1.12;

  // Covered walks along the foot of a building: the opening itself is a pass, these are the pier centres on its open side.
  const spread = ([ax, ay], [bx, by], n) => Array.from({ length: n + 1 }, (_, i) => [ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n]);
  const KW = spread([678.5, 733.42], [686.98, 711.29], 7), KE = spread([708, 712.6], [708, 740.6], 8), PE = spread([471.3, 881.4], [471.2, 914.3], 9);
  // Where each concrete rib of Oldfather meets the wall, and the direction of that wall: one every bay of the picture on it.
  const legs = (map) => { const o = map.buildings.find((b) => b.n === 'Oldfather Hall').o; return o.flatMap((a, i) => { const b = o[(i + 1) % o.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = L < 12 ? 0 : Math.round(L / 3), d = Math.atan2(b[1] - a[1], b[0] - a[0]); return Array.from({ length: n }, (_, j) => { const s = (j + 0.09) / n; return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, d]; }); }); };
  // The raised concrete deck in front of Bessey.
  const DECK = [443, 630, 469.5, 646.4], DECKUP = 2.9;
  // A flat picture strip on a wall from a to b, seen from the side with a on the right; parts drawn clear are holes.
  SC.coreStrip = (k, a, b, name, h, up = 0) => {
    const { G, land, scene } = k, F = SC.FACADES[name], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L, y0 = land.height((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + up, u = Math.max(1, Math.round(L / F.bay)), g = new G.BufferGeometry();
    g.setAttribute('position', new G.Float32BufferAttribute([a[0], y0, a[1], b[0], y0, b[1], b[0], y0 + h, b[1], a[0], y0 + h, a[1]], 3)); g.setAttribute('normal', new G.Float32BufferAttribute([0, 1, 2, 3].flatMap(() => [nx, 0, nz]), 3)); g.setAttribute('uv', new G.Float32BufferAttribute([0, 0, u, 0, u, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new G.Mesh(g, SC.wallLight(new G.MeshLambertMaterial({ map: SC.facadeTexture(name), alphaTest: 0.5, side: G.DoubleSide }), false)); m.receiveShadow = true; scene.add(m); return m;
  };

  // The ceiling of a walk that is open along one side, from a to b on its centre line. It hides behind the stone band over the piers.
  SC.coreCeiling = (k, a, b, wide, lift = 0) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.add([[k.box(L + 1.1, 0.12, wide - 0.1), '#d9d2c4', k.at(0, 3.98, 0)]], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]), lift); };

  SC.area({ map: 'city',
    change(map, t) {
      // Ways through: under the glass bridge between Bessey and Oldfather, both sides of Kauffman's court, and the foot of Louise Pound.
      map.passes.push({ a: [428.4, 675.3], b: [426.3, 675.3], w: 8.6 }, { a: [677.57, 732.64], b: [686.11, 710.38], w: 3.3 }, { a: [709.2, 712.6], b: [709.2, 740.5], w: 3.4 }, { a: [470.2, 881.3], b: [470.2, 914.4], w: 3.4 });
      for (const q of [...KW, ...KE, ...PE]) t.solid(...q, 0.42);
      for (const [x, y, d] of legs(map)) if (![...map.dests, ...map.homes].some((q) => Math.hypot(q.x - x, q.y - y) < 3.5)) t.solid(x + Math.sin(d) * 0.4, y - Math.cos(d) * 0.4, 0.3);
      // The walk under the bridge ran half inside Oldfather's wall. It is a broad strip of pebbled paving with a low wall on its north.
      t.noWays((w) => w.k === 'path' && w.p.length === 2 && w.p.every(([x, y]) => Math.abs(y - 678.95) < 0.1 && x < 461) && w.p.some(([x]) => Math.abs(x - 427.3) < 1.3)); t.way('path', 2.8, [[460, 678.9], [457, 678], [416, 678], [412, 678.6], [394.8, 679]]);
      t.ground('pebble', [[412.6, 676.4], [455.6, 676.4], [455.6, 679.9], [412.6, 679.9]]); t.noTrees(414, 671, 456, 680); t.noThings(412, 671, 458, 680); t.solidLine([431.5, 675.7], [452, 675.7], 0.3);
      // Bessey's deck is a wall as high as a person, so the walks that crossed the old lawn go round its front.
      const [d0, d1, d2, d3] = DECK; t.noWays((w) => w.k === 'path' && w.p.some(([x, y]) => Math.hypot(x - 456.4, y - 639.6) < 0.1)); t.way('path', 2.8, [[409.6, 627.2], [419.6, 634], [429.7, 638], [437.6, 639.2]]); t.way('path', 2.8, [[492.2, 627.9], [486.8, 634], [480.1, 638], [474.9, 639.2]]); t.way('path', 2.8, [[437.6, 639.2], [438.4, 628.2], [474.1, 628.2], [474.9, 639.2]]);
      t.noTrees(d0 - 9, d1 - 3.5, d2 + 7, d3); t.noThings(d0 - 4, d1 - 3.5, d2 + 4, d3); for (const q of [[[d0, d1], [d2, d1]], [[d0, d1], [d0, d3]], [[d2, d1], [d2, d3]]]) t.solidLine(...q, 0.35); for (const q of [[[d0 - 2.6, d1 + 10.2], [d0, d1 + 10.2]], [[d2, d1 + 10.2], [d2 + 2.6, d1 + 10.2]]]) t.solidLine(...q, 0.9);
      map.marks = map.marks.filter((m) => m.label !== 'Greenpoint' && m.label !== 'Mueller Tower');
      // The loop of path round the tower was where the raised floor is.
      const loop = (w) => (w.k === 'path' || w.k === 'steps') && w.p[0][0] > 508 && w.p[0][0] < 523 && w.p[0][1] > 627 && w.p[0][1] < 649 && w.p.some(([, y]) => y > 636) && w.p.every(([x, y]) => x > 499 && x < 532 && y > 627 && y < 660);
      // Two curved walks brushed the sculpture; they now pass wide of it.
      t.noWays((w) => w.k === 'path' && w.p.length === 8 && Math.abs(w.p[0][1] - 729) < 0.2 && Math.abs(w.p[7][1] - 748.2) < 0.3); t.way('path', 2.8, [[512.8, 729], [509.6, 734], [509, 741], [506.4, 748.1]]); t.way('path', 2.8, [[517.3, 729], [521, 734], [521.6, 741], [525.4, 748.3]]);
      t.noWays(loop); t.noTrees(508.5, 630.5, 525.5, 649); t.noThings(490, 616, 541, 660); PLINTH.forEach((a, i) => t.solidLine(a, PLINTH[(i + 1) % PLINTH.length], 0.4)); t.solidLine([511.6, 630], [522.4, 630], 0.4); t.solidLine([511.6, 630], [511.6, 632], 0.4); t.solidLine([522.4, 630], [522.4, 632], 0.4);
      for (const [x, y] of [[510.9, 631.2], [508.7, 633.8], [507.3, 640.9], [507.2, 645], [523.2, 631.2], [525.5, 634], [526.8, 640.9], [526.8, 645.1]]) t.tree(x + (x < 517 ? -0.8 : 0.8), y, 'crab', 2.6, 5.6);
      // Paving: the terrace, and the space round Greenpoint with its strip of brick.
      const [x0, y0, x1, y1] = TERRACE; t.ground('paved', [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); t.noTrees(x0, y0, x1, y1); t.noThings(x0, y0 - 2, x1, y1 + 1);
      for (const [x, y, r, h] of CYPRESS) t.tree(x, y, 'cypress', r, h); for (const q of OUTER) t.tree(...q);
      t.ground('paved', [[500.6, 747], [506, 741], [510.8, 735], [511.4, 727.6], [518.8, 727.6], [519.8, 735], [525, 741], [532, 747], [532, 751], [500.6, 751]]); t.noThings(505, 712, 527, 748);
      t.ground('bricks', [[501, 744.2], [507, 742.9], [513, 742.6], [519, 743.1], [525, 744.6], [530, 746.8], [530, 747.5], [525, 745.3], [519, 743.8], [513, 743.3], [507, 743.6], [501, 744.9]]);
      t.ground('paved', [[511.4, 629], [522.6, 629], [522.6, 630], [511.4, 630]]);
      t.ground('bricks', [[414, 701], [454, 701], [454, 703.4], [414, 703.4]]);
      t.solidLine([513.2, 736], [513.2, 739.4], 0.5); t.solidLine([517.4, 736], [517.4, 739.4], 0.5);
      // The raised bed of tall grass on the centre line.
      for (const s of [[[510, 751], [510, 777]], [[519.6, 751], [519.6, 777]], [[510, 751], [519.6, 751]], [[510, 777], [519.6, 777]]]) t.solidLine(...s, 0.4); t.fillBed(510.2, 751.4, 519.6, 777, 'prairie', 0.8, 1.15, 1.15);
      for (const x of [493.1, 538.6]) for (const y of [757.2, 779.8]) t.solidLine([x, y - 2.6], [x, y + 2.6], 0.35);
      // Posts of the two white arcades in front of Kauffman.
      for (const [x, y] of ARCADES) for (let i = 0; i < 7; i++) t.solid(x + i * PITCH, y, 0.3); t.noThings(668, 742, 714, 751); t.noTrees(668, 744, 714, 750.5);
      for (const x of [679.6, 700.6]) t.row([[x, 749.6], [x + 5.4, 749.6]], 'shrub', 0.55, 0.65, 0.9);
      t.solid(412, 857, 1);
      for (const [x, y] of CROWD) t.noTrees(x - 0.8, y - 0.8, x + 0.8, y + 0.8);
      // Plants in the beds, kept off the walks and out of buildings.
      const ways = map.ways.filter((w) => w.k !== 'road' && w.p.some(([x, y]) => x > 380 && x < 660 && y > 600 && y < 870)), clear = (x, y, r) => ways.every((w) => w.p.every((b, i) => { if (!i) return true; const a = w.p[i - 1], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + dx * q - x, a[1] + dy * q - y) > w.w / 2 + r; }));
      SC.coreSlabs = SLABS.filter(([x, y]) => clear(x, y, 1.1)); for (const [x, y, d] of SC.coreSlabs) for (const o of [-0.6, 0.6]) t.solid(x + Math.cos(d) * o, y - Math.sin(d) * o, 0.45);
      const doors = [...map.dests, ...map.homes], near = map.buildings.filter((b) => b.o.some(([x, y]) => x > 380 && x < 660 && y > 600 && y < 870));
      let seed = 1;
      for (const [p, kinds, rate] of BEDS) {
        const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), step = Math.sqrt(1 / (kinds === PRAIRIE ? rate : rate * 0.78));
        // Neighbours share a kind, so plants stand in drifts.
        for (let x = Math.min(...xs); x < Math.max(...xs); x += step) for (let y = Math.min(...ys); y < Math.max(...ys); y += step) {
          const u = x + hash(seed++) * step * 0.9, v = y + hash(seed++) * step * 0.9; if (!inside(p, u, v)) continue; const [kind, r, h] = kinds[Math.floor(hash(Math.floor(u / 5) * 31 + Math.floor(v / 5) * 17) * kinds.length)], z = 0.8 + hash(seed++) * 0.45;
          if (clear(u, v, r * z * 0.8) && !SC.coreSlabs.some((q) => Math.hypot(q[0] - u, q[1] - v) < 1.3) && !near.some((b) => inside(b.o, u, v)) && !doors.some((d) => Math.hypot(d.x - u, d.y - v) < 4)) t.plant(u, v, kind, r * z, h * z);
        }
      }
    },

    looks() {
      const W = SC.WALL, P = SC.punched, S = 256, DARK = ['#5d7480', '#2c3d47', '#151f26'], F = SC.FACADES, L = SC.LOOKS_MORE;
      F.corenorth_fluted = { map: BRICK, bay: 4, floor: 5, wall: W.brick(BRICK), draw(c) { W.win(c, 70, 58, 116, 142, { c: 3, r: 4, frame: '#2f2b29', glass: DARK }); W.rect(c, '#a99f8c', 74, 62, 108, 58); W.rect(c, '#b3a992', 70, 206, 116, 22); W.rect(c, STONE, 112, 32, 32, 28); for (const x of [0, 224]) { W.rect(c, STONE, x, 0, 32, S); for (const q of [6, 14, 22]) W.rect(c, '#a89d87', x + q, 0, 3, S); } } };
      F.corenorth_ends = P(BRICK, 4.2, 5, { w: 1.8, h: 2.7, y: 1, c: 3, r: 4, frame: '#dcd8cc', trim: STONE });
      F.corenorth_fins = { map: '#7d4637', bay: 3, floor: 3.7, wall: W.brick('#7d4637'), draw(c) { W.rect(c, '#cdc4b5', 0, 0, 46, S); W.rect(c, '#988f81', 46, 0, 7, S); W.win(c, 102, 66, 92, 126, { c: 1, r: 1, frame: '#33302d', glass: DARK }); } };
      F.corenorth_kauf = P(KAUF, 3, 3.8, { w: 1.3, h: 2, y: 0.9, c: 2, r: 3, frame: '#3a3f44', trim: '#c9bda6' });
      // Oldfather's foot is tall dark glass; the bridge beside it is three floors of glass strips; long windows look onto the covered walks.
      F.corenorth_foot = { map: '#cdc4b5', bay: 3, floor: 5.2, wall: W.smooth('#cdc4b5', 0), draw(c) { W.rect(c, '#2a2c2e', 0, 34, S, S - 34); W.win(c, 4, 40, 248, 206, { c: 2, r: 2, frame: '#3a3b3c', glass: DARK }); } };
      F.corenorth_link = { map: '#3a4348', bay: 1.6, floor: 3.4, wall: W.smooth('#7b8284', 0), draw(c) { W.rect(c, '#31424c', 0, 14, S, 150); W.rect(c, '#516570', 0, 14, S, 46); W.rect(c, '#dfe2e1', 0, 0, 12, S); for (const y of [0, 164]) W.rect(c, '#c9cecf', 0, y, S, 10); } };
      const glazed = (brick) => ({ map: brick, bay: 3.4, floor: 4, fit: true, wall: W.brick(brick), draw(c) { W.rect(c, STONE, 24, 32, 208, 206); W.win(c, 36, 44, 184, 184, { c: 3, r: 3, frame: '#33373a', glass: DARK }); } });
      F.corenorth_kwalk = glazed(KAUF); 
      // Behind the piers of Louise Pound's foot: a strip of shaded brick over dark glass in bronze frames, double doors in every third bay.
      F.corenorth_pwalk = SC.coreFront(11.02, 3.9, W.brick('#6a4538', '#77594c'), ({ R, win }) => {
        const pane = { frame: '#2a2522', bar: 0.07, glass: ['#465056', '#262d31', '#14181b'] }; R('rgba(12,8,6,.45)', 0, 0, 11.02, 3.9); R('#8f8574', 0, 0, 11.02, 0.12); R('#1b1816', 0, 3.02, 11.02, 0.1);
        for (const x of [0, 3.673, 7.347]) { R('#5d5549', x, 0, 0.3, 3.05); const mid = x > 3 && x < 4; if (mid) { win(x + 0.32, 0.12, 0.7, 2.9, 1, 2, pane); win(x + 2.95, 0.12, 0.7, 2.9, 1, 2, pane); win(x + 1.05, 2.32, 1.87, 0.7, 2, 1, pane); win(x + 1.05, 0.12, 1.87, 2.18, 2, 1, { ...pane, bar: 0.16 }); for (const o of [1.84, 2.08]) R('#a9a59b', x + o, 0.95, 0.035, 0.6); } else win(x + 0.32, 0.12, 3.33, 2.9, 3, 2, pane); }
      }, '#6a4538');
      SC.LOOKS_AT.city.push([427.3, 675, { k: 'corenorth_link', h: 14.2, trim: '#c9cecf', rf: '#6f7476' }]);
      // Burnett and Andrews: fluted stone piers on the long sides, brick corners, a stone band with the name, and brick above it.
      const long = (s) => [['patch', s, 'corenorth_ends', 0, 0.12, 2.4, 17, 0.06], ['patch', s, 'corenorth_ends', 0.88, 1, 2.4, 17, 0.06], ['plate', s, 0.12, 0.88, 13.4, 15, 0.5, STONE], ['plate', s, 0.115, 0.885, 15, 15.4, 0.75, '#5d554a'], ['plate', s, 0.12, 0.88, 15.4, 16.5, 0.35, BRICK]];
      const end = (s, a, b) => [['patch', s, 'corenorth_ends', 0, a, 2.4, 17, 0.06], ['patch', s, 'corenorth_ends', b, 1, 2.4, 17, 0.06], ['plate', s, a, b, 13.6, 15, 0.45, STONE], ['plate', s, a - 0.01, b + 0.01, 15, 15.35, 0.6, '#5d554a']];
      const hall = (name, rf, ends) => ({ k: 'corenorth_fluted', g: 'limebase', h: 17, trim: STONE, rf, add: [...long('s'), ...long('n'), ...ends, ['words', 's', name, { y: 14.2, size: 0.95, out: 0.56 }],
        ['plate', 's', 0.476, 0.524, 0, 4.4, 0.7, STONE], ['plate', 's', 0.486, 0.514, 0, 3.3, 0.78, '#2b2927'], ['plate', 's', 0.47, 0.53, 4.4, 4.75, 1.3, STONE], ['stairs', 's', { w: 13, n: 4, y: 0.6, rail: false }]] });
      L['Burnett Hall'] = hall('BURNETT HALL', '#d6d5d1', [...end('w', 0.24, 0.76), ...end('e', 0.24, 0.76)]);
      L['Andrews Hall'] = hall('ANDREWS HALL', '#d6d5d1', [...end('w', 0.2, 0.8), ...end('e', 0.24, 0.76), ['plate', 'w', 0.42, 0.58, 0, 4, 0.6, STONE], ['plate', 'w', 0.45, 0.55, 0, 3, 0.68, '#2b2927']]);
      const love = L['Don Love Memorial Library']; if (love && love.zones) L['Don Love Memorial Library'] = { ...love, zones: love.zones.map((z) => (z.k === 'lovenorth' ? { ...z, rf: '#8a7f70' } : z)) };
      const band = (s) => ['plate', s, 0, 1, 43.4, 45.9, 0.45, '#d3cabb'];
      L['Oldfather Hall'] = { k: 'corenorth_fins', g: 'corenorth_foot', h: 45.6, trim: '#d3cabb', rf: '#8b887f', add: [['penthouse', 5, '#7d4637'], ...['n', 's', 'e', 'w'].map(band)] };
      const kauf = { k: 'corenorth_kauf', h: 12, trim: '#c9bda6', rc: '#77706e', rf: '#77706e', roof: 'flat' };
      L['Kauffman Academic Residential Center'] = { ...kauf, zones: [{ at: [655, 670, 730, 707], ...kauf, roof: 'hip', loose: true }, { at: [655, 707, 690, 746], ...kauf }, { at: [698, 707, 730, 746], ...kauf }] };
    },

    build(k) {
      const { G, land, scene, map } = k, A = k.at, box = k.box, put = (g, m) => { const q = new G.Mesh(g, m); q.castShadow = q.receiveShadow = true; scene.add(q); return q; };
      // Any solid shape from a list of flat faces, each [[x, y, z], ...].
      const faces = (list) => { const p = []; for (const f of list) for (let i = 1; i + 1 < f.length; i++) p.push(...f[0], ...f[i], ...f[i + 1]); const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
      const floor = (order, polys, tex, size) => { const s = new SC.Soup(); for (const p of polys) s.flat([p], 0, size, [1, 1, 1]); const m = SC.drape(s, land).mesh(SC.groundMaterial(tex, '#ffffff', true)); m.renderOrder = order; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); };
      const dots = (c, w, h, n, cols, size) => { for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.fillRect(hash(i * 2) * w, hash(i * 2 + 1) * h, size, size * (0.5 + hash(i + 9))); } }, rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

      // Ground colours.
      const mulch = SC.canvasTexture(256, 256, (c, w, h) => { c.fillStyle = '#6b5443'; c.fillRect(0, 0, w, h); dots(c, w, h, 4200, ['#7f6650', '#58442f', '#927a60', '#4c3a2b', '#7a6a3f'], 4); });
      const blue = SC.canvasTexture(256, 256, (c, w, h) => { c.fillStyle = '#666b70'; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { const v = hash(x * 9 + y * 31) * 16 - 8; c.fillStyle = `rgb(${117 + v},${124 + v},${130 + v})`; c.fillRect(x * 32 - (y % 2) * 16 + 1, y * 32 + 1, 30, 30); } });
      const gravel = SC.canvasTexture(256, 256, (c, w, h) => { c.fillStyle = '#bb9f86'; c.fillRect(0, 0, w, h); dots(c, w, h, 6500, ['#cdb298', '#a3876f', '#c59f85', '#b3a08e', '#dac8b0'], 2.4); c.fillStyle = 'rgba(90,78,66,.5)'; c.fillRect(0, 0, w, 1.5); c.fillRect(0, 0, 1.5, h); });
      const pale = SC.canvasTexture(64, 64, (c, w, h) => { c.fillStyle = '#b9b5ae'; c.fillRect(0, 0, w, h); dots(c, w, h, 300, ['#c1bdb6', '#aeaaa2'], 2); });
      floor(-26, BEDS.map((b) => b[0]), mulch, 1.8);
      floor(-24.55, [[474.6, 481.9], [486.8, 499.2], [502.6, 505], [524.7, 527], [530.4, 542.8], [547.6, 554.7]].map(([a, b]) => rect(a, TERRACE[1], b, TERRACE[3])), blue, 2.4);
      const sq = 1.35, plots = [...CYPRESS, ...OUTER].map(([x, y]) => rect(x - sq, y - sq, x + sq, y + sq)); floor(-24.5, [...plots, rect(509.8, 750.8, 519.8, 777.3)], mulch, 1.8);
      floor(-24.58, [rect(556, 745.6, 634, 751.6), rect(634.6, 757, 640.6, 796.5)], gravel, 3);
      const bands = []; for (let x = 561; x < 634; x += 11) bands.push(rect(x, 745.6, x + 0.6, 751.6)); for (let y = 762; y < 796; y += 11) bands.push(rect(634.6, y, 640.6, y + 0.6)); floor(-24.57, bands, pale, 2);

      // The kerb of the raised bed, and the long pale benches between the trees.
      for (const x of [509.7, 519.9]) for (let y = 750.8; y < 777; y += 6.55) k.wall([[x, y], [x, y + 6.55]], 0.36, 0.34, CONC); for (const y of [750.8, 777]) k.wall([[509.7, y], [519.9, y]], 0.36, 0.34, CONC);
      for (const x of [493.1, 538.6]) for (const y of [757.2, 779.8]) k.add([[box(0.62, 0.14, 5.6), '#d8d4cb', A(0, 0.44, 0)], ...[-1.9, 0, 1.9].map((z) => [box(0.46, 0.4, 0.7), '#a9a59c', A(0, 0.2, z)])], x, y);

      // Limestone slabs, each a rough six-sided lump, the upper course set back a little.
      SC.coreSlabs.forEach(([x, y, d, n], i) => { for (let j = 0; j < n; j++) { const e = (q) => (hash(i * 11 + j * 5 + q) - 0.5) * 0.3, L = 1.25 - j * 0.2 + e(30), D = 0.55 - j * 0.08, P = [[-L, -D * 0.5], [-L * 0.55, -D], [L * 0.7, -D], [L, D * 0.3], [L * 0.5, D], [-L * 0.8, D]].map(([a, b], q) => [a + e(q), b + e(q + 7) * 0.6]), y0 = j * 0.23 - 0.15, y1 = j * 0.23 + 0.22 + e(20) * 0.2, col = ['#8f8571', '#7f7664', '#9b907b', '#887a63'][(i * 3 + j) % 4];
        k.add([[faces([P.map(([a, b]) => [a * 0.96, y1, b * 0.9]), ...P.map(([a, b], q) => { const [u, v] = P[(q + 1) % 6]; return [[a, y0, b], [u, y0, v], [u * 0.96, y1, v * 0.9], [a * 0.96, y1, b * 0.9]]; })]), col, A(j * (i % 2 ? 0.3 : -0.25), 0, -j * 0.12)]], x, y, -d); } });

      // Greenpoint: two tall rusted plates, bent like a pair of brackets, with a gap you can see the library through.
      const RUST = ['#85583f', '#91603f', '#7a5039', '#a06c46', '#80553d'], plates = [], lean = (h) => 0.82 + 0.18 * h;
      for (const s of [-1, 1]) for (const [grow, dark] of [[0, 0], [-0.13, 1]]) for (let i = 0; i < 14; i++) {
        const q = (j, h) => { const a = -PI / 2 + (j / 14) * PI, top = 5.1 - Math.cos(a) * 0.85; return [s * (0.68 + Math.cos(a) * (2.25 + grow) * lean(h)), top * h, Math.sin(a) * (1.75 + grow) * lean(h)]; };
        plates.push([faces([[q(i, 0), q(i + 1, 0), q(i + 1, 0.5), q(i, 0.5)], [q(i, 0.5), q(i + 1, 0.5), q(i + 1, 1), q(i, 1)]]), dark ? '#62402d' : RUST[(i * 3 + (s > 0 ? 1 : 0)) % 5]]);
        if (!dark) { const e = (j) => { const a = -PI / 2 + (j / 14) * PI; return [s * (0.68 + Math.cos(a) * 2.12), 5.1 - Math.cos(a) * 0.85, Math.sin(a) * 1.62]; }; plates.push([faces([[q(i, 1), q(i + 1, 1), e(i + 1), e(i)]]), '#a87c58']); }
      }
      k.add(plates, 515.3, 737.7);

      // Mueller Tower: mixed buff stone, eight sides, one narrow dark screen high on each side.
      const B = land.height(517, 641) + RISE, top = 24.2, y0 = 1.3, H = top - y0, r0 = 2.95, r1 = 2.4, TONES = ['#b9b0a0', '#aca494', '#c2b9a8', '#b4ab9a', '#bdb09a', '#a39c90'], OPEN = 5.2, SH = H - OPEN, rb = r1 + ((r0 - r1) * OPEN) / H;
      const stone = SC.canvasTexture(256, 2048, (c, w, h) => {
        const rows = 50, rh = h / rows; for (let j = 0; j < rows; j++) for (let i = -1; i < 3; i++) { c.fillStyle = TONES[Math.floor(hash(i * 13 + j * 7.3) * 6)]; c.fillRect(i * 102 + (j % 2) * 51, j * rh, 102, rh); c.fillStyle = 'rgba(86,68,48,.45)'; c.fillRect(i * 102 + (j % 2) * 51, j * rh, 1.6, rh); c.fillRect(0, j * rh, w, 1.6); }
        c.fillStyle = 'rgba(255,240,214,.28)'; for (const x of [0, 236]) c.fillRect(x, 0, 20, h); c.fillStyle = 'rgba(70,52,34,.4)'; for (const x of [20, 234]) c.fillRect(x, 0, 3, h);
        c.fillStyle = 'rgba(120,112,98,.25)'; for (let i = 0; i < 26; i++) c.fillRect(hash(i) * w, hash(i + 50) * h * 0.4, 7, h * 0.16); // Rain marks.
      });
      stone.repeat.set(8, 1);
      const shaft = new G.CylinderGeometry(rb, r0, SH, 8, 1, true, PI / 8).toNonIndexed(); shaft.computeVertexNormals(); const body = put(shaft, SC.wallLight(new G.MeshLambertMaterial({ map: stone }), false)); body.position.set(517, B + y0 + SH / 2, 641.8);
      const oct = (a, b, h, col, y) => { const g = new G.CylinderGeometry(b, a, h, 8, 1, false, PI / 8).toNonIndexed(); g.computeVertexNormals(); return [g, col, A(0, y + h / 2, 0)]; }, up = B - land.height(517, 641.8), tower = [oct(3.7, 3.6, 0.5, '#a19a8d', 0), oct(3.3, 3.05, 0.85, '#b3ab9b', 0.5), oct(2.42, 2.42, 0.28, '#c9c1b0', top), oct(2.36, 2.36, 0.62, '#b7ae9d', top + 0.28), oct(2.55, 2.5, 0.3, '#cbc3b3', top + 0.9), oct(2.66, 2.62, 0.3, '#c9c1b0', top - OPEN - 0.1), oct(2.44, 2.44, 0.6, '#b9b09f', top - 0.6)];
      for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, lt = Math.hypot(H, r0 - r1); { // The bell room is open to the sky between eight stout corners, each side a tall slot with a stone grille low down and a flat head.
          const e = a + PI / 8, R = 2.4 * Math.cos(PI / 8), y = top - OPEN / 2; for (const o of [-0.68, 0.68]) tower.push([box(0.42, OPEN, 0.5), TONES[i % 6], A(Math.cos(e) * (R - 0.2) - Math.sin(e) * o, y, Math.sin(e) * (R - 0.2) + Math.cos(e) * o, 0, -e, 0)]); tower.push([box(0.12, 0.7, 0.95), '#a39c8e', A(Math.cos(e) * (R - 0.15), top - OPEN + 0.5, Math.sin(e) * (R - 0.15), 0, -e, 0)], [box(0.05, 4, 0.05), '#6e675b', A(Math.cos(e) * (R - 0.2), y, Math.sin(e) * (R - 0.2), 0, -e, 0)]); }
        tower.push([box(0.3, lt, 0.3), '#c4bba9', A(0, 0, 0).makeRotationY(-a).multiply(A((r0 + r1) / 2 + 0.02, y0 + H / 2, 0, 0, 0, (r0 - r1) / H))]); for (let j = 0; j < 5; j++) { const b = a + 0.08 + ((j + 0.5) / 5) * 0.63, rr = 2.36 * Math.cos(PI / 8) / Math.cos(b - a - PI / 8); tower.push([box(0.07, 0.4, 0.2), j % 2 ? '#8b8374' : '#cdc5b4', A(Math.cos(b) * rr, top + 0.59, Math.sin(b) * rr, 0, -b, 0)]); } }
      tower.push([box(1.25, 2.3, 0.3), '#4a3626', A(0, 1.7, 3.0)], [box(1.7, 0.3, 0.5), '#cbc3b3', A(0, 3, 3)], [box(0.6, 0.6, 0.12), '#2a2724', A(0, 2.4, -2.72)]);
      k.add(tower, 517, 641.8, 0, up);
      // The raised floor, its walls, seven broad steps with sloping sides, and a bronze disc in the walk.
      const ring = PLINTH.map(([x, y]) => [x - 517, y - 641.8]), slab = [faces([ring.map(([x, z]) => [x, 0, z])]), '#b5ab99'], sides = ring.map(([x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; return [faces([[[x, -2.2, z], [u, -2.2, v], [u, 0, v], [x, 0, z]]]), '#a2977f']; });
      const kerbs = ring.map(([x, z], i) => { const [u, v] = ring[(i + 1) % ring.length], n = Math.hypot(u - x, v - z); return i ? [box(n + 0.3, 0.3, 0.5), '#c2b8a3', A((x + u) / 2, 0.15, (z + v) / 2, 0, -Math.atan2(v - z, u - x), 0)] : null; }).filter(Boolean);
      k.add([slab, ...sides, ...kerbs], 517, 641.8, 0, up);
      const steps = []; for (let i = 0; i < 7; i++) { const h = RISE - i * 0.16, d = 0.36 * (i + 1); steps.push([box(10.2, 0.16, d), i % 2 ? '#a89f8d' : '#b8af9c', A(0, h - 0.08 - RISE, -d / 2)]); }
      for (const s of [-1, 1]) { steps.push([faces([[[s * 5.1, 0.25, 0], [s * 5.7, 0.25, 0], [s * 5.7, -0.75, -2.9], [s * 5.1, -0.75, -2.9]], [[s * 5.1, 0.25, 0], [s * 5.1, -0.75, -2.9], [s * 5.1, -2, -2.9], [s * 5.1, -2, 0]], [[s * 5.7, 0.25, 0], [s * 5.7, -0.75, -2.9], [s * 5.7, -2, -2.9], [s * 5.7, -2, 0]], [[s * 5.1, -0.75, -2.9], [s * 5.7, -0.75, -2.9], [s * 5.7, -2, -2.9], [s * 5.1, -2, -2.9]]]), '#bdb39f']); steps.push([box(0.05, 0.05, 2.9), '#2a2b2c', A(s * 3.1, 0.38, -1.25, -0.37, 0, 0)], [box(0.05, 0.95, 0.05), '#2a2b2c', A(s * 3.1, 0.4, 0, 0, 0, 0)], [box(0.05, 0.95, 0.05), '#2a2b2c', A(s * 3.1, -0.65, -2.55)]); }
      k.add(steps, 517, 632.2, 0, B - land.height(517, 632.2));
      k.add([[k.rod(0.85, 0.85, 0.05, 24), '#7d6a4c', A(0, -0.005, 0)], [k.rod(0.7, 0.7, 0.06, 24), '#94805c', A(0, -0.005, 0)]], 517, 625.4);

      // Kauffman: brick gables with pale edges, grey roofs, and two low white arcades on the lawn side.
      const door = [...map.dests, ...map.homes].find((d) => d.n === 'Kauffman Academic Residential Center'), kb = land.height(door.x, door.y), over = (x, y) => kb - land.height(x, y), HK = 12, RK = 6.4;
      const front = (w, wide, low) => (c, W, H) => {
        const m = W / wide, y = (v) => H - v * m; c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.moveTo(0, H); c.lineTo(0, y(low)); c.lineTo(W / 2, 0); c.lineTo(W, y(low)); c.lineTo(W, H); c.closePath(); c.clip();
        c.fillStyle = '#9c8a7c'; c.fillRect(0, 0, W, H); for (let r = 0, k2 = 0; r < H; r += 6, k2++) for (let x = -16; x < W; x += 18) { const v = hash(x * 3 + k2 * 17) * 18 - 9; c.fillStyle = `rgb(${127 + v},${75 + v * 0.8},${60 + v * 0.7})`; c.fillRect(x + (k2 % 2) * 9, r, 17, 5); }
        if (w) { c.fillStyle = '#c9bda6'; c.fillRect(0, y(4.3), W, 0.45 * m); c.fillRect(0, y(0.7), W, 0.7 * m); c.fillRect(0, y(12.2), W, 0.3 * m);
          for (const f of [0.2, 0.5, 0.8]) for (const [b, h] of [[5.2, 5.8], [1.2, 2.4]]) { const x = f * W - 1.35 * m, ww = 2.7 * m; c.fillStyle = '#c9bda6'; c.fillRect(x - 5, y(b + h) - 8, ww + 10, 8); c.fillRect(x - 5, y(b), ww + 10, 7); c.fillStyle = '#31424d'; c.fillRect(x, y(b + h), ww, h * m); c.fillStyle = '#7f9aaa'; c.fillRect(x + 4, y(b + h) + 4, ww - 8, h * m * 0.3); c.fillStyle = '#4a4f52'; for (const q of [0, 0.25, 0.485, 0.75, 0.97]) c.fillRect(x + q * ww, y(b + h), q === 0.485 ? 9 : 4, h * m); for (let v = 1.2; v < h; v += 1.2) c.fillRect(x, y(b + v), ww, 4); } }
        c.fillStyle = '#4d4642'; c.fillRect(W / 2 - 0.7 * m, y(low + 3.9), 1.4 * m, 1.9 * m); c.fillStyle = '#7b726b'; for (let v = 2.1; v < 3.9; v += 0.24) c.fillRect(W / 2 - 0.7 * m, y(low + v), 1.4 * m, 3);
        c.strokeStyle = '#cfcac0'; c.lineWidth = 0.95 * m; c.beginPath(); c.moveTo(-9, y(low) + 6); c.lineTo(W / 2, 0); c.lineTo(W + 9, y(low) + 6); c.stroke(); c.restore();
      };
      // One gabled roof running north from y0, with a stone edge on its south end.
      const roof = (x, w, ys, yn, rise) => { const h = w / 2, e = 0.45, d = yn - ys; k.add([[faces([[[-h - e, -e * rise / h, 0], [0, rise, 0], [0, rise, d], [-h - e, -e * rise / h, d]]]), '#6d6765'], [faces([[[h + e, -e * rise / h, 0], [0, rise, 0], [0, rise, d], [h + e, -e * rise / h, d]]]), '#77706e'], ...[-1, 1].map((s) => [box(Math.hypot(h, rise) + 0.4, 0.28, 0.55), '#cfcac0', A((s * h) / 2, rise / 2 + 0.16, -0.05, 0, 0, -s * Math.atan2(rise, h))])], x, ys, 0, over(x, ys) + HK + 0.05); };
      const wide = 15.9; for (const x of [670.65, 715.55]) { const m = k.panel(front(1, wide, HK), 640, Math.round((640 * (HK + RK)) / wide), wide, HK + RK, x, 742.05, over(x, 742.05) + (HK + RK) / 2, PI / 2, { clear: true }); SC.wallLight(m.material, false); m.castShadow = true; roof(x, wide, 742, 694, RK); }
      { const x = 697.4, m = k.panel(front(0, 10, 0), 320, 135, 10, 4.2, x, 706.1, over(x, 706.1) + HK + 2.1, PI / 2, { clear: true }); SC.wallLight(m.material, false); roof(x, 10, 706, 692, 4.2); }
      for (const [x, y] of ARCADES) {
        const s = new G.Shape(), n = 6, p = 0.25, f = 0.36, hi = 4.5, spring = 2.9, peak = 3.7; s.moveTo(-f, 0); s.lineTo(-p, spring); s.lineTo(-p - 0.12, hi); s.lineTo(n * PITCH + p + 0.12, hi); s.lineTo(n * PITCH + p, spring); s.lineTo(n * PITCH + f, 0);
        for (let i = n; i > 0; i--) { const a = i * PITCH, b = a - PITCH; s.lineTo(a - f, 0); s.lineTo(a - p, spring); for (let q = 1; q < 6; q++) { const t = (q / 6) * PI, m = (a + b) / 2; s.lineTo(m + Math.cos(t) * (PITCH / 2 - p), spring + Math.sin(t) * (peak - spring)); } s.lineTo(b + p, spring); s.lineTo(b + f, 0); }
        k.add([[new G.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false }), '#d9d5cd', A(0, 0, -0.27)], [box(n * PITCH + 1, 0.2, 0.85), '#e2dfd7', A((n * PITCH) / 2, hi, 0)]], x, y);
      }

      // Square brick piers with stone bands, and what is behind them.
      const pier = (list, a, b, brick, w, base) => { const dir = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const [x, y] of list) k.add([[box(w, 4.2, 0.62), brick, A(0, 1.9, 0)], [box(w + 0.1, base + 0.3, 0.72), STONE, A(0, base / 2 - 0.15, 0)], [box(w + 0.1, 0.35, 0.72), STONE, A(0, 3.5, 0)]], x, y, dir); };
      pier(KW, KW[0], KW[7], KAUF, 0.7, 0.8); pier(KE, KE[0], KE[8], KAUF, 0.7, 0.8); 
      const back = (a, b, off) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; return [[a[0] + nx * off, a[1] + nz * off], [b[0] + nx * off, b[1] + nz * off]]; };
      SC.coreStrip(k, ...back([686.11, 710.38], [677.57, 732.64], -1.61), 'corenorth_kwalk', 3.9); SC.coreStrip(k, ...back([709.2, 740.5], [709.2, 712.6], -1.66), 'corenorth_kwalk', 3.9); SC.coreStrip(k, ...back([470.2, 881.3], [470.2, 914.4], -1.66), 'corenorth_pwalk', 3.9);

      SC.coreCeiling(k, [677.57, 732.64], [686.11, 710.38], 3.3); SC.coreCeiling(k, [709.2, 712.6], [709.2, 740.5], 3.4); SC.coreCeiling(k, [470.2, 881.3], [470.2, 914.4], 3.4);

      // The concrete ribs of Oldfather stand out from the wall and lean outward to the ground.
      const rib = faces([[[-0.28, 5.4, 0], [0.28, 5.4, 0], [0.28, -0.4, 0.7], [-0.28, -0.4, 0.7]], [[-0.28, 5.4, 0], [-0.28, -0.4, 0.7], [-0.28, -0.4, 0.2], [-0.28, 5.4, -0.2]], [[0.28, 5.4, 0], [0.28, 5.4, -0.2], [0.28, -0.4, 0.2], [0.28, -0.4, 0.7]]]);
      for (const [x, y, d] of legs(map)) k.add([[rib.clone(), '#cdc4b5', A(0, 0, 0, 0, PI, 0)]], x, y, d);
      k.wall([[431.5, 675.7], [452, 675.7]], 0.5, 0.45, '#c9c5bb');

      // Bessey's deck: board-marked concrete with two louvred doors in its front and globe lamps on top.
      { const [x0, y0, x1, y1] = DECK, w = x1 - x0, d = y1 - y0, p = [[box(w, 4.6, d), '#b9b3a6', A(0, DECKUP - 2.3, 0)], [box(w + 0.2, 0.3, d + 0.1), '#cfc9bc', A(0, DECKUP, -0.05)]];
        p.push([box(w + 0.1, 0.55, 0.12), '#918b80', A(0, DECKUP - 0.45, -d / 2)]); for (let i = 0; i < 9; i++) p.push([box(0.42, 2.6, 0.3), '#aaa498', A(-w / 2 + 0.3 + (i * (w - 0.6)) / 8, 1.1, -d / 2 - 0.05)]);
        for (const s of [-1, 1]) { const g = s < 0 ? -5 : 5; p.push([box(2.2, 2.35, 0.14), '#2a211b', A(g, 1.12, -d / 2)], ...[-0.53, 0.53].map((o) => [box(1, 2.2, 0.18), '#6a5444', A(g + o, 1.08, -d / 2)]), [k.rod(0.05, 0.06, 3, 6), '#2a2b2c', A(s * 9.6, DECKUP + 1.5, -d / 2 + 1.6)], [k.ball(0.24, 8), '#f3efe2', A(s * 9.6, DECKUP + 3.2, -d / 2 + 1.6)]); for (let i = 0; i < 7; i++) p.push([box(1.9, 0.415 * (i + 1), 0.38 * 4), i % 2 ? '#b2ac9f' : '#c0baad', A(s * (w / 2 + 2.9 - 0.4 * i), 0.2075 * (i + 1), 2, 0, PI / 2, 0)]); }
        k.add(p, (x0 + x1) / 2, (y0 + y1) / 2); }

      // The bronze of Louise Pound with her bicycle, by the hall named after her.
      const br = '#4a3a2c', hoop = (z) => [new G.TorusGeometry(0.34, 0.03, 5, 16), '#3b2f25', A(-0.35, 0.56, z, 0, PI / 2, 0)];
      k.add([[k.rod(1, 1, 0.2, 16), '#b0a898', A(0, 0.1, 0)], [k.rod(0.2, 0.38, 0.95, 10), br, A(0.12, 0.68, 0)], [k.rod(0.21, 0.17, 0.55, 8), br, A(0.12, 1.42, 0)], [k.ball(0.13, 8), br, A(0.12, 1.84, 0)], [k.rod(0.05, 0.05, 0.6, 6), br, A(-0.1, 1.4, 0.2, 0, 0, 0.9)], hoop(-0.5), hoop(0.5), [box(0.05, 0.05, 0.9), '#3b2f25', A(-0.35, 0.95, 0)], [box(0.05, 0.5, 0.05), '#3b2f25', A(-0.35, 0.95, 0.35)], [box(0.5, 0.04, 0.04), '#3b2f25', A(-0.35, 1.2, 0.4)]], 412, 857);
    },
  });
})((globalThis.SC = globalThis.SC || {}));
