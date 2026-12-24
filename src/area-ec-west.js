// The west half of East Campus: the Holdrege gate, the mall drives, North 35th, Legacy Plaza, the Dinsdale plaza and the tree belts to the north.
(function (SC) {
  'use strict';
  const PI = Math.PI, S = PI / 2, N = -PI / 2;
  const JOINT = '#ddd3c2', BLOCKS = ['#c9b49c', '#c0a992', '#d1bca6', '#c5af96', '#ccb59f'], SMOOTH = '#d6cab4', IRON = '#1f2022';
  // The Holdrege gate: tall pillars, lantern pillars, and the fences between them.
  const TALL = [[437.5, 725], [453.5, 725]], SHORT = [[423.5, 725], [431.5, 725], [460.5, 725], [470, 725]], FENCES = [[423.5, 431.5], [460.5, 470]];
  // Dinsdale's west side is one level paved plaza: tables and benches stand on it and the walks run straight across.
  const SLIM = [[638.5, 573], [641.5, 588], [645.5, 573.2], [649.1, 575]], TABLES = [[651, 594], [648.5, 588], [646, 580], [651, 581], [645, 597], [651, 570]], SEATS = [[628.4, 573, 1.3], [631.8, 585, S], [642, 566, 0], [638.8, 604, S], [612, 561.5, -0.9]];
  // Planted islands as x, y, half width, half depth: two by the tables, one long one down the middle, one before East Union.
  const ISLANDS = [[638, 574, 2.6, 3], [641.5, 588.5, 2.6, 4], [626.5, 595.5, 4, 5], [626.5, 509.5, 3.2, 11.5]];
  const oval = ([x, y, a, b]) => Array.from({ length: 16 }, (_, i) => { const q = (i / 16) * PI * 2, e = (v) => Math.sign(v) * Math.abs(v) ** 0.7; return [x + e(Math.cos(q)) * a, y + e(Math.sin(q)) * b]; });
  // The curved walks of Legacy Plaza, joined at their shared points.
  const HUB = [579, 595], WALKS = [
    [3.2, [[461.2, 555.5], [472, 555.6], [500.3, 555.6], [509, 555.6], [528.9, 555.6], [540, 556.5], [546, 562], [549, 569], [556, 577], [565, 583], [573, 589], HUB]],
    [3, [[540, 556.5], [553, 559], [567, 559], [578, 556], [588, 549], [597, 543], [603, 539.5], [612, 535], [623, 533], [633, 532]]],
    [3, [[603, 539.5], [612, 547], [621, 554]]], [2.6, [[588, 549], [591, 540]]], [2.6, [[624, 552], [623, 533]]], [2.6, [[540, 556.5], [543, 546]]],
    [3.4, [HUB, [587, 587], [597, 575], [604, 565], [614, 557], [624, 552], [634, 549], [639.8, 540.7]]],
    [3.2, [HUB, [573, 599], [563, 606], [551, 613], [540, 615.5], [528, 613], [518, 608], [510, 601], [503, 594], [495, 590.9], [487.3, 588.4], [477.6, 587.3], [472, 586.9], [460.3, 587]]],
    [2.6, [[551, 613], [557.9, 619.8]]], [2.6, [HUB, [580, 612], [583, 620]]], [2.4, [HUB, [594, 601], [606, 609.5]]], [2.6, [[509, 555.6], [510, 578], [510, 601], [510, 630], [510, 646.9]]], [2.4, [[497.8, 646.9], [510, 646.9], [545, 647], [552, 653]]], [2.2, [[698, 511], [706, 518], [711.5, 530], [716, 540.2]]],
    [2.6, [[634, 612], [634, 622], [638, 630], [643.5, 633.6], [648.9, 634]]], [2.4, [[525, 657], [535, 662], [545, 667.5], [557.4, 675]]], [2.2, [[557.6, 647.1], [552, 653], [545, 667.5]]], [2.4, [[473, 673], [514, 673], [518.6, 673.8]]]];
  const TRACTORS = [373, 380.5, 388, 395.5, 403, 410.5].map((x) => [x, 312]), MAST = [124.6, 736.2], BOX = [124.8, 728.6];
  const COURT_FENCE = [[373.6, 480], [373.6, 526]];

  // Trees of the wild belts, as x, y, height.
  const BELTS =
    '132,-175,17;139,-177,20;149,-176,13;155,-177,15;161,-177,15;166,-178,15;173,-177,17;179,-177,15;186,-178,17;192,-176,16;199,-178,15;204,-175,15;213,-177,14;224,-175,14;231,-175,21;236,-175,21;241,-175,21;250,-177,20;253,-177,20;262,-176,17;267,-177,16;275,-178,17;281,-177,18;288,-178,15;294,-177,16;297,-176,18;305,-176,19;323,-175,18;328,-175,18;334,-176,18;341,-176,19;349,-176,16;353,-178,16;135,-172,16;151,-172,13;155,-171,14;161,-170,15;168,-169,17;175,-169,17;198,-171,15;204,-172,15;218,-171,13;225,-169,17;230,-171,21;236,-172,21;257,-172,19;331,-171,17;336,-171,18;340,-170,18;349,-169,15;355,-171,14;360,-172,16;721,-169,13;173,-164,15;229,-165,19;330,-165,14;169,-157,18;173,-159,18;180,-159,20;232,-158,17;722,-159,13;180,-153,20;186,-153,20;231,-151,16;179,-144,19;188,-147,15;231,-144,13;173,-141,16;181,-139,18;187,-139,17;192,-138,16;219,-140,18;224,-138,19;167,-135,20;175,-133,20;182,-132,18;222,-132,18;232,-132,19;174,-125,19;182,-128,19;222,-129,18;230,-127,19;194,-122,16;199,-122,17;207,-119,14;212,-119,13;207,-115,13;198,-110,11;205,-110,13;198,-103,13;207,-102,13;201,-96,14;' +
    '206,-95,14;197,-88,14;204,-90,15;200,-83,14;205,-84,16;199,-79,14;207,-78,16;210,-77,14;217,-77,12;223,-79,14;230,-79,15;235,-77,16;241,-78,15;255,-78,13;263,-76,10;268,-78,12;280,-77,11;285,-78,11;291,-77,12;247,-73,11;253,-73,20;274,-73,10;230,-65,14;260,-64,18;267,-64,18;274,-65,15;280,-64,16;297,-64,15;319,-63,13;324,-64,14;337,-65,15;340,-63,16;362,-64,13;365,-64,13;137,-59,15;148,-57,16;163,-58,16;231,-60,17;244,-59,17;250,-59,17;256,-57,14;261,-57,18;268,-60,18;275,-60,16;279,-58,15;286,-60,16;292,-60,17;299,-58,13;317,-58,13;322,-58,13;330,-60,12;337,-60,15;343,-57,13;347,-58,13;354,-59,14;359,-58,14;398,-57,18;405,-58,18;138,-51,15;144,-53,17;150,-53,16;157,-51,14;161,-51,17;167,-51,17;173,-51,17;181,-51,17;244,-52,11;266,-53,14;275,-52,15;280,-53,15;286,-52,13;293,-53,11;300,-53,15;304,-53,15;322,-53,12;362,-53,11;396,-53,11;405,-53,19;143,-48,16;148,-44,16;156,-45,17;162,-45,15;167,-45,16;173,-47,17;181,-46,17;293,-46,12;300,-45,14;303,-48,15;312,-48,14;317,-46,14;322,-46,11;353,-44,14;367,-47,19;375,-45,21;399,-46,15;404,-47,16;151,-41,21;157,-40,17;161,-40,17;316,-39,14;371,-38,21;' +
    '385,-38,16;397,-40,16;148,-32,18;155,-34,17;162,-35,17;317,-34,15;380,-35,16;384,-35,16;163,-29,15;316,-28,14;386,-28,12;390,-28,9;157,-20,19;162,-21,17;558,-20,17;149,-15,15;154,-17,19;161,-17,18;399,-15,15;551,-16,18;558,-14,17;151,-10,16;157,-8,15;391,-10,14;399,-9,18;405,-8,11;397,-1,11;404,-1,12;137,4,19;150,3,17;157,5,15;161,5,14;319,4,12;136,11,18;144,10,20;157,11,15;161,8,14;315,9,11;138,16,15;142,16,17;149,16,11;142,20,11;151,20,12;396,23,12;379,28,18;384,28,15;399,30,18;405,27,16;304,35,21;372,36,17;380,33,19;385,34,17;398,33,17;403,34,16;297,41,21;303,39,21;311,42,21;380,41,17;384,41,17;399,41,14;101,48,17;293,48,21;298,46,21;304,45,21;311,49,21;393,48,10;397,46,12;403,47,14;305,52,21;309,52,21;318,53,21;324,52,21;396,52,11;405,52,11;286,58,13;291,59,19;299,60,21;303,61,21;309,59,21;316,59,21;322,58,21;349,60,13;354,59,16;373,60,19;274,66,13;287,65,16;292,65,17;300,67,20;306,67,19;310,66,19;316,65,20;324,65,16;348,64,14;355,64,16;361,65,19;367,64,18;371,64,20;378,67,21;386,66,21;391,65,15;273,70,13;279,70,13;286,73,15;293,70,17;297,70,16;306,72,16;310,72,16;316,72,16;323,71,15;' +
    '344,73,12;349,72,14;355,71,15;359,73,18;366,72,17;372,73,19;380,70,21;384,70,21;391,72,14;292,76,13;317,76,21;324,78,21;343,76,12;353,76,12;366,78,14;373,77,18;379,78,21;387,77,21;392,77,18;298,85,16;315,82,21;323,83,21;362,83,15;367,82,15;374,85,20;380,85,21;386,82,21;390,83,21;311,92,15;317,89,21;323,89,21;329,90,19;375,91,19;381,90,20;384,91,21;392,90,18;312,96,15;318,96,17;325,95,18;384,96,20;390,96,19;384,103,9;583,144,11;589,148,9;602,144,14;132,152,17;596,153,13;603,151,16;224,184,19;229,183,19;226,188,19;262,326,20;324,355,16;329,358,16;322,363,14;330,363,15;99,401,19;100,406,19;101,414,18;366,488,15;373,485,16;337,491,14;343,493,15;348,492,12;354,492,12;359,495,11;352,501,12;359,499,13;355,505,12;361,507,13;353,512,12;361,511,11;353,519,12;359,517,11;353,524,12;362,523,14;322,529,12;331,529,16;355,529,11;350,535,11;354,535,11;360,535,15;789,624,21;794,624,21;789,628,21;796,631,20;796,641,19;788,648,18;796,650,17;793,654,16;795,660,12;794,666,15;';
  // Street trees on the narrow verges: x, y, kind, crown radius, height.
  const VERGE = [[374, 733.5, 'oak', 5, 13], [406, 734, 'oak', 5, 13], [413, 735, 'oak', 4.4, 12], [549, 734, 'oak', 5, 13], [738.6, 732, 'oak', 5, 13], [742.5, 730, 'oak', 5, 14], [311.5, 735, 'elm', 5, 14], [679, 730, 'oak', 5.4, 15], [687, 729.4, 'oak', 5.4, 15], [704.5, 729.8, 'maple', 4.6, 12], [716, 729, 'maple', 4.6, 12], [764.6, 731, 'spruce', 3.6, 19], [773.6, 730.5, 'spruce', 3.6, 19], [779, 729.4, 'elm', 7, 20], [413.8, 344.6, 'spruce', 3.2, 16], [410, 343, 'spruce', 3, 14],
    ...[-180, -169, -157, -146, -124, -111, 14, 27, 39.5, 50, 113, 124, 145, 154].map((y, i) => [704, y, ['locust', 'oak', 'elm'][i % 3], 4.4, 11 + (i % 3)])];

  // Cars at the kerbs, worked out from the map so that none stands on a walk or a crossing.
  const cars = [];
  const near = (x, y, w) => { let d = 1e9; for (let i = 1; i < w.p.length; i++) { const [ax, ay] = w.p[i - 1], [bx, by] = w.p[i], q = (bx - ax) ** 2 + (by - ay) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / q)); const ex = ax + (bx - ax) * t - x, ey = ay + (by - ay) * t - y; if (ex * ex + ey * ey <= d * d * 1.001) d = Math.min(d, Math.hypot(ex, ey)); } return d - w.w / 2; };
  const beside = (p, off) => p.map(([x, y], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - ((b[1] - a[1]) / L) * off, y + ((b[0] - a[0]) / L) * off]; });
  const along = (p, step, fn) => { let left = step / 2; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; for (; left <= L; left += step) fn(a[0] + u[0] * left, a[1] + u[1] * left, Math.atan2(u[1], u[0])); left -= L; } };

  // A farm tractor facing along x. New ones have a glass cab; an old one has a bare seat, a steering wheel and a narrow front.
  SC.farmTractor = (k, { col, hub, old, rust = '#3a3632' }) => {
    const { box, rod, at } = k, TYRE = '#232323', p = [], wheel = (q, w, x, z) => { p.push([rod(q, q, w, 16), TYRE, at(x, q, z, S, 0, 0)], [rod(q * 0.56, q * 0.56, w + 0.03, 12), hub, at(x, q, z, S, 0, 0)], [rod(q * 0.17, q * 0.17, w + 0.14, 6), rust, at(x, q, z, S, 0, 0)]); if (q > 0.7) for (let i = 0; i < 10; i++) { const a = i * PI / 5; p.push([box(0.1, 0.07, w * 1.03), '#2f2e2c', at(x + Math.cos(a) * q, q + Math.sin(a) * q, z, 0, 0, a + S)]); } };
    if (old) {
      p.push([box(1.55, 0.62, 0.52), col, at(0.75, 1.32, 0)], [rod(0.26, 0.26, 1.55, 8), col, at(0.75, 1.62, 0, 0, 0, S)], [box(0.1, 0.86, 0.56), '#2b2a27', at(1.56, 1.36, 0)], [box(0.05, 0.86, 0.08), col, at(1.62, 1.36, 0)], [box(1.3, 0.42, 0.4), rust, at(0.7, 0.85, 0)], [box(1.2, 0.5, 0.5), col, at(-0.45, 0.95, 0)], [rod(0.04, 0.04, 0.9, 6), rust, at(0.9, 2.2, 0.1)], [rod(0.07, 0.07, 0.3, 6), rust, at(0.9, 2.1, 0.1)], [rod(0.02, 0.02, 0.8, 4), rust, at(-0.35, 1.75, 0, 0, 0, 0.9)], [new k.G.TorusGeometry(0.21, 0.02, 4, 12), '#1f2020', at(-0.68, 2, 0, 0, S, 0.6)], [box(0.42, 0.06, 0.44), col, at(-1.15, 1.5, 0)], [box(0.06, 0.24, 0.42), col, at(-1.36, 1.62, 0)], [box(0.5, 0.05, 0.05), rust, at(-1, 1.25, 0)]);
      for (const z of [-0.78, 0.78]) { wheel(0.68, 0.3, -0.7, z); p.push([box(0.7, 0.05, 0.3), col, at(-0.75, 1.44, z)], [box(0.36, 0.05, 0.3), col, at(-1.2, 1.29, z, 0, 0, 0.75)]); } for (const z of [-0.14, 0.14]) wheel(0.32, 0.14, 1.3, z); return p;
    }
    p.push([box(1.75, 0.66, 0.86), col, at(1.15, 1.52, 0)], [box(1.5, 0.16, 0.7), col, at(1.05, 1.9, 0, 0, 0, -0.05)], [box(0.1, 0.72, 0.78), '#1f2121', at(2.05, 1.48, 0)], ...[-0.24, 0.24].map((z) => [box(0.05, 0.16, 0.22), '#e8e6da', at(2.11, 1.66, z)]), [box(1.9, 0.5, 0.56), rust, at(0.95, 0.98, 0)], [box(0.4, 0.55, 0.9), '#2c2d2d', at(2.35, 0.9, 0)], [rod(0.06, 0.06, 1.3, 6), '#2a2b2b', at(0.55, 2.35, 0.5)], [rod(0.1, 0.1, 0.5, 6), '#2a2b2b', at(0.55, 2.2, 0.5)]);
    // Cab: dark glass between posts, a roof with lamps, steps on the left.
    p.push([box(1.28, 1.24, 1.3), '#3d5058', at(-0.55, 2.28, 0)], [box(1.7, 0.18, 1.62), col, at(-0.52, 3.02, 0)], [box(1.4, 0.7, 1.24), rust, at(-0.6, 1.35, 0)]); for (const x of [0.12, -1.2]) for (const z of [-0.66, 0.66]) { p.push([box(0.09, 1.32, 0.09), '#26282a', at(x, 2.28, z)]); p.push([box(0.06, 0.1, 0.2), '#eae7d6', at(x + (x > 0 ? 0.24 : -0.16), 2.99, z * 0.8)]); }
    p.push([box(0.5, 0.06, 0.34), '#2a2b2b', at(0.1, 0.55, 0.86)], [box(0.5, 0.06, 0.34), '#2a2b2b', at(0.1, 0.95, 0.82)], [box(0.8, 0.1, 0.1), rust, at(-1.55, 0.7, 0)], [box(0.1, 0.3, 0.06), '#e2622a', at(-1.32, 2.6, 0)]);
    for (const z of [-1.02, 1.02]) { wheel(0.95, 0.5, -0.65, z); wheel(0.66, 0.38, 1.5, z * 0.88); p.push([box(1.05, 0.07, 0.56), col, at(-0.6, 1.98, z)], [box(0.55, 0.07, 0.56), col, at(-1.28, 1.76, z, 0, 0, 0.7)]); } return p;
  };

  // One wall drawn whole, in metres: x from its left end as you look at it, y up from the ground.
  SC.wallSheet = (w, h, map, wall, fn) => ({ map, bay: w, fit: true, wall, draw(c) { const X = 256 / w, Y = 256 / h, A = SC.WALL; fn((col, x, y, a, b) => A.rect(c, col, (w - x - a) * X, 256 - (y + b) * Y, a * X, b * Y), (x, y, a, b, o) => A.win(c, (w - x - a) * X, 256 - (y + b) * Y, a * X, b * Y, { edge: 1.3, bar: 0.9, ...o }), c); } });
  // The height a building stands at, and boxes laid along every wall of it: [from the wall, how far out, bottom, top].
  SC.standsAt = (k, b) => { const h = k.land.height, d = [...k.map.dests, ...k.map.homes].find((q) => q.n === b.n && Math.min(...b.o.map((p) => Math.hypot(p[0] - q.x, p[1] - q.y))) < 40), hs = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [h(...a), h((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; }); return b.sill ? b.sill : d ? h(d.x, d.y) : Math.min(...hs) * 0.6 + (hs.reduce((p, q) => p + q) / hs.length) * 0.4; };
  SC.alongWalls = (k, name, fn) => { for (const b of k.map.buildings) if (b.n === name) { const base = SC.standsAt(k, b); b.o.forEach((a, i) => { const c = b.o[(i + 1) % b.o.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]), x = (a[0] + c[0]) / 2, y = (a[1] + c[1]) / 2; if (L > 0.6) k.add(fn(L), x, y, Math.atan2(c[1] - a[1], c[0] - a[0]), base - k.land.height(x, y)); }); } };

  SC.area({ map: 'east',
    change(map, t) {
      // Dairy Store: paving up to the porch steps and into the loading bay. The campus map board stands by the walk in front.
      t.ground('paved', [[611.2, 667.6], [617.2, 667.6], [617.2, 672.4], [611.2, 672.4]]); t.ground('paved', [[629.2, 667.6], [637.6, 667.6], [637.6, 672.4], [629.2, 672.4]]); t.noTrees(610, 667, 639, 672.6); map.marks.push({ k: 'mapboard', x: 622.4, y: 678, posts: [[0, 0, 0.6]] }); t.noThings(620, 676, 625, 680);
      // Pines and low juniper against the Union's blank south side.
      for (const [x, y, r, h] of [[572, 536, 2.6, 11], [580.5, 533, 2.3, 9.5], [588.5, 526, 2.5, 10.5], [563, 541, 2, 7.5]]) t.tree(x, y, 'pine', r, h); t.row([[559, 539.5], [568, 532.5], [577, 531]], 'juniper', 0.9, 0.6, 1.5); t.row([[586, 521.6], [592, 521.6]], 'shrub', 0.7, 0.9, 1.2);
      let seed = 35; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const boxes = new Map(), walks = map.ways.filter((w) => /path|cross|steps/.test(w.k)), dry = (x, y, r) => map.ways.every((w) => { let b = boxes.get(w); if (!b) boxes.set(w, b = SC.bounds(w.p)); const m = r + w.w / 2 + 0.01; return x < b[0] - m || x > b[2] + m || y < b[1] - m || y > b[3] + m || near(x, y, w) > r; });
      const lone = (x, y) => t.noTrees(x - 1.2, y - 1.2, x + 1.2, y + 1.2);

      // Gate.
      map.marks = map.marks.filter((m) => m.k !== 'npillar'); t.noThings(421, 721, 473, 729);
      for (const [x, y] of TALL) t.solid(x, y, 0.85); for (const [x, y] of SHORT) t.solid(x, y, 0.6);
      for (const [a, b] of FENCES) { t.solidLine([a, 725], [b, 725]); t.ground('mulch', [[a + 0.4, 725.3], [b - 0.4, 725.3], [b - 0.4, 727], [a + 0.4, 727]]); t.row([[a + 1, 725.8], [b - 1, 725.8]], 'prairie', 0.5, 0.95, 0.85); t.row([[a + 1.2, 726.6], [b - 1.2, 726.6]], 'yew', 0.42, 0.55, 1.1); }
      t.ground('mulch', [[439, 724], [452, 724], [452, 726.2], [439, 726.2]]); t.row([[439.8, 724.7], [451.2, 724.7]], 'prairie', 0.55, 0.95, 0.85); t.row([[439.8, 725.6], [451.2, 725.6]], 'shrub', 0.6, 0.95, 1.15);

      map.moreCars = cars;
      // Kerb parking. Each strip widens the street by one row of cars.
      const strip = (p, wide, step, full, turn = 0) => {
        const y = p.map((q) => q[1]), x = p.map((q) => q[0]); t.noThings(Math.min(...x) - wide / 2 - 0.6, Math.min(...y) - 1, Math.max(...x) + wide / 2 + 0.6, Math.max(...y) + 1);
        const crossing = walks.concat(map.ways.filter((w) => w.k === 'service' && w.p.length < 4 && Math.abs(w.p[0][1] - w.p[w.p.length - 1][1]) < 2)); t.way('service', wide, p);
        along(p, step, (cx, cy, d) => { const c = [-2.6, 0, 2.6].map((a) => [cx + Math.cos(d + turn) * a, cy + Math.sin(d + turn) * a]); if (rand() > full || c.some(([a, b]) => crossing.some((w) => near(a, b, w) < 0.6))) return; cars.push({ x: cx, y: cy, dir: d + turn + (rand() < 0.3 && !turn ? PI : 0), k: rand(), t: rand() }); for (const a of [-1.3, 0, 1.3]) t.solid(cx + Math.cos(d + turn) * a, cy + Math.sin(d + turn) * a, 0.95); });
      };
      strip([[383.2, 479], [383.2, 548], [383, 602]], 2.9, 6, 0.92); strip([[429.9, 480], [429.9, 640]], 3.2, 6.2, 0.62); strip([[461, 480], [461, 640]], 3.2, 6.2, 0.6);
      strip(beside([[562, 682.3], [567.2, 683.9], [581.3, 685.7], [589, 686.3]], 6.9), 5.2, 3.1, 0.9, 1.05);
      strip(beside([[704.4, 689.6], [719.1, 692.8], [750.7, 701.8], [767.5, 706.2], [777.6, 707.6], [788, 708.2]], 5.5), 2.4, 6.4, 0.6);

      // The brick drive round the flagpole, with a pale band on each edge.
      const U = [[432.9, 468.4], [432.5, 439], [432.5, 422.5], [433, 419.8], [434.4, 416.3], [437.4, 412.8], [441.3, 410.8], [445.1, 410.3], [450, 411.8], [454, 414.6], [456.8, 418.2], [457.7, 423], [457.5, 438.4], [457.4, 468.4]], band = (w) => [...beside(U, w), ...beside(U, -w).reverse()];
      for (const w of map.ways) if (w.k === 'service') { const [a, b] = [w.p[0], w.p[w.p.length - 1]]; if (Math.hypot(a[0] - 432.5, a[1] - 439) < 1 && w.p.length > 3) w.p = w.p.slice(1); else if (Math.hypot(a[0] - 457.4, a[1] - 468.6) < 1 && Math.hypot(b[0] - 457.5, b[1] - 438.4) < 1) w.k = 'path'; }
      t.way('path', 5, [[432.5, 439], [433, 468.7]]); t.ground('paved', band(2.95)); t.ground('bricks', band(2.5));
      for (const [x, y] of [[437.5, 419], [452.5, 419.5]]) for (let a = 0; a < 6; a++) { const p = [x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.2]; if (dry(p[0], p[1], 0.5)) t.plant(p[0], p[1], a % 2 ? 'flowers' : 'juniper', 0.7, 0.5); }

      // Legacy Plaza. The older traced walks cut across the lawns, so they make way for the ones laid since.
      const from = (x, y, n) => (w) => w.p.length === n && Math.hypot(w.p[0][0] - x, w.p[0][1] - y) < 0.3;
      for (const q of [[460.3, 587, 16], [461.2, 555.5, 12], [601.5, 566.8, 6], [582.9, 601.8, 2], [582.9, 601.8, 6], [633.9, 487.7, 8], [615.7, 501.8, 2]]) t.noWays(from(...q));
      // The curved seats belong on the bank below East Union, clear of the walks.
      for (const m of map.marks) if (m.k === 'theatre') { m.x = 577; m.y = 547; }
      for (const [w, p] of WALKS) t.way('path', w, p);
      // The bus bay on the south side of the loop.
      t.way('service', 6.6, [[474, 667], [506, 667.4], [514, 669.6]]);
      // East Union's drop-off court, then the paver plaza and the pale terrace in front of Dinsdale.
      t.ground('paved', [[616, 471], [637, 471], [637, 531], [601, 531], [593.6, 519], [593.6, 505], [617, 481.8]]);
      t.ground('bricks', [[514, 526.2], [538.5, 526.8], [524.6, 541.4], [514, 543]]); t.ground('paved', [[520, 541.4], [547, 540], [546, 548.5], [520, 548.5]]);
      t.ground('plaza', [[620, 553], [638, 549], [640.5, 570], [640.5, 600], [637, 613], [635.4, 624], [630.4, 624], [630.4, 612], [631, 601], [631, 588], [629, 578], [624, 566]]);
      t.ground('paved', [[640.4, 562], [656.6, 561], [655.6, 614], [637, 613], [640.4, 600]]);
      for (const b of [[619, 547, 657, 625], [594, 470, 638, 531]]) { t.noThings(...b); t.noTrees(...b); }
      for (const q of ISLANDS) { t.ground('mulch', oval(q)); const [x, y, a, b] = q; for (let i = 0; i < b * 4; i++) { const g = i * 2.4, m = 0.78 * Math.sqrt((i + 0.5) / (b * 4)); t.plant(x + Math.cos(g) * a * m, y + Math.sin(g) * b * m, ['prairie', 'flowers', 'shrub', 'prairie'][i % 4], 0.6, 0.8); } }
      for (const [x, y] of SLIM) t.tree(x, y, 'maple', 1.1, 5.6); for (const y of [502, 510, 518]) t.tree(626.5, y, 'locust', 2.2, 7); t.tree(626.5, 595.5, 'locust', 2.4, 7.5);
      for (const [x, y] of TABLES) t.solid(x, y, 0.75); for (const [x, y, d] of SEATS) t.solidLine([x - Math.cos(d) * 0.9, y - Math.sin(d) * 0.9], [x + Math.cos(d) * 0.9, y + Math.sin(d) * 0.9], 0.3);
      t.solidLine([643.5, 563.6], [653.5, 563.6], 0.3);
      // The lot behind the library.
      t.ground('parking', [[710.5, 546], [731.6, 546], [731.6, 624], [709.5, 624]]); t.noTrees(708, 545, 732, 625);

      // Trees.
      for (const q of BELTS.split(';')) { if (!q) continue; const [x, y, h] = q.split(',').map(Number), v = rand(); t.tree(x, y, v < 0.45 ? 'elm' : v < 0.85 ? 'locust' : 'cedar', v < 0.85 ? h * (0.27 + rand() * 0.08) : 1.8, v < 0.85 ? h : Math.min(9, h)); if (rand() < 0.3 && dry(x + 2, y + 2, 1.5)) t.plant(x + 2, y + 2, 'shrub', 1.3, 1.8); }
      for (const [x, y, kind, r, h] of VERGE) { lone(x, y); t.tree(x, y, kind, r, h); }

      // Beds: goldenrod north of the Hardin loop drive, shrubs round the oval lawn behind the Dairy Store.
      t.fillBed(231, 666.6, 256, 671.4, 'prairie', 0.65, 1, 1.15);
      for (const [p, kind, r, h] of [[[[660, 641.6], [676, 641.5]], 'shrub', 0.9, 1.2], [[[690, 643], [700, 645.5], [705, 650]], 'shrub', 0.9, 1.2], [[[668, 664.5], [690, 664.5]], 'juniper', 1, 0.6], [[[670, 654], [677, 656.5], [686, 656.5]], 'flowers', 0.6, 0.55]]) for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (r * 1.5)); for (let j = 0; j < n; j++) { const x = a[0] + ((b[0] - a[0]) * j) / n, y = a[1] + ((b[1] - a[1]) * j) / n; if (dry(x, y, 0.8)) t.plant(x, y, kind, r, h); } }

      t.solidLine(...COURT_FENCE, 0.25); for (const [x, y] of TRACTORS) { t.solid(x, y - 0.9, 1.1); t.solid(x, y + 0.9, 1.1); } t.solid(...MAST, 0.3); t.solid(...BOX, 0.8);
    },

    looks() {
      const W = SC.WALL, P = SC.punched, E = SC.LOOKS_EAST.names, F = SC.FACADES, BLACK = ['#233038', '#141e26', '#0b1218'], redo = (name, more) => { E[name] = { ...E[name], ...more(E[name] || {}) }; };
      const GLASS = ['#6f8c9a', '#33505f', '#182a35'], CREAM = '#b7a391', sheet = SC.wallSheet;
      // Long buff brick walls cut by narrow black slots, set in uneven pairs.
      F.ecwest_newkirk = sheet(10.6, 10, '#bda385', W.brick('#c2a88a', '#d3c2a8'), (R, V) => {
        const r = SC.rng(7); for (let i = 0; i < 260; i++) R(r() < 0.5 ? 'rgba(150,100,62,.12)' : 'rgba(240,226,200,.12)', r() * 10.6, r() * 10, 0.3 + r() * 0.9, 0.07 + r() * 0.07);
        for (const x of [1.1, 2.75, 6.5, 7.9]) { R('rgba(60,44,28,.3)', x - 0.14, 1, 0.82, 7.8); V(x, 1.1, 0.54, 7.6, { c: 1, r: 4, frame: '#15191c', glass: BLACK }); R('rgba(60,44,28,.16)', x, 0, 0.54, 1.1); }
      });
      // Massengale: brick with small windows one by one, white grooved panels where two rooms meet, and a white band along the ground floor.
      F.ecwest_massen = sheet(18, 14.5, '#b98459', W.brick('#c08c62', '#c9a98a'), (R, V) => {
        const pane = { c: 2, r: 1, frame: '#eceae2', glass: GLASS }, groove = (x, y, w, h) => { R('#e2e0d8', x, y, w, h); for (let q = x + 0.2; q < x + w - 0.05; q += 0.24) R('#bcbab2', q, y, 0.05, h); R('#a7a59d', x, y - 0.06, w, 0.07); };
        for (const x of [1.1, 3.7, 7.25, 10.9, 14.6]) V(x, 1.3, 1.45, 1.75, pane); R('#e2e0d8', 17.2, 0, 0.14, 14.5);
        for (const y of [4.75, 8.35, 11.85]) { for (const x of [1.1, 3.7, 14.6]) V(x, y, 1.45, 1.75, pane); groove(7, y - 0.1, 5.6, 1.95); V(7.25, y, 1.45, 1.75, pane); V(10.9, y, 1.45, 1.75, pane); R('rgba(70,46,28,.18)', 0, y - 0.6, 18, 0.07); }
      });
      // The Dairy Store's street front. Cream wall, square patches of pink brick under the eaves, a tall red panel in a cream and green grid,
      // an open porch on the left and an open loading bay on the right.
      const patch = (R, x, y) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) R((i + j) % 2 ? '#c08c78' : '#d5c4ab', x + i * 0.24, y + j * 0.24, 0.23, 0.23); R('#a86a58', x + 0.24, y + 0.24, 0.47, 0.47); }, small = { c: 1, r: 2, frame: '#2f3436', glass: GLASS };
      const blind = (R, V, x, y) => { V(x, y, 1.3, 1.75, small); R('#4b8478', x + 0.1, y + 1.12, 1.1, 0.5); R('#a89880', x - 0.08, y - 0.12, 1.46, 0.12); }, lines = (R) => { for (const y of [5.75, 8.7, 9.3, 10.3, 12.75]) R('#a99a82', 0, y, 14.45, 0.05); R('#b7a78e', 0, 0, 14.45, 0.7); };
      const grid = (R, V, x0, from, to) => { R('#a65c4b', from, 0, to - from, 9.9); for (let i = 0; i < 12; i++) R('rgba(226,170,150,.22)', from, i * 0.82 + 0.2, to - from, 0.36); for (let q = 0; q < 9; q++) { const x = x0 + q * 1.04; if (x > from - 0.2 && x < to) { R('#d9cbb0', x, 0, 0.16, 9.9); for (let y = 0.6; y < 9.8; y += 1.02) { R('#d9cbb0', from, y + 0.04, to - from, 0.08); } } } for (let q = 0; q < 9; q++) { const x = x0 + q * 1.04; if (x > from - 0.2 && x < to) for (let y = 0.6; y < 9.8; y += 1.02) R('#2f6f66', x - 0.04, y - 0.04, 0.24, 0.24); } };
      F.ecwest_dairyw = sheet(14.45, 14, CREAM, W.brick('#b9a593', '#c9baaa'), (R, V, c) => {
        lines(R); for (const x of [1.7, 3.9, 6.1]) { blind(R, V, x, 10.7); blind(R, V, x, 6.4); } patch(R, 0.45, 11.1); patch(R, 8.6, 11.1); R('#8e7f6a', 10.05, 0, 0.16, 10.05); R('#8e7f6a', 10.05, 9.9, 4.4, 0.16); grid(R, V, 10.2, 10.2, 14.45); blind(R, V, 11.3, 6.6); blind(R, V, 13.6, 6.6); blind(R, V, 12.3, 10.7);
        for (const x of [11.3, 13.45]) V(x, 0.95, 1.25, 3.1, { c: 1, r: 1, frame: '#22282a', glass: BLACK });
        // The porch: dark inside, with a lit wall of three round arches at the back.
        R('#5d5347', 0.9, 0.95, 8.4, 3.25); R('#8d7d68', 0.9, 0.95, 8.4, 2.6); for (const x of [1.5, 4.2, 6.9]) V(x, 1, 1.75, 2.3, { arch: true, c: 2, r: 2, frame: '#4a4238', glass: GLASS }); R('#3f382f', 0.9, 3.9, 8.4, 0.3); R('#b7a78e', 3.55, 0.95, 0.4, 3.25); R('#b7a78e', 6.3, 0.95, 0.4, 3.25);
      });
      F.ecwest_dairye = sheet(14.45, 14, CREAM, W.brick('#b9a593', '#c9baaa'), (R, V) => {
        lines(R); grid(R, V, -0.2, 0, 4.2); R('#8e7f6a', 4.2, 0, 0.16, 10.05); R('#8e7f6a', 0, 9.9, 4.36, 0.16); blind(R, V, 1.45, 6.6); V(1.3, 0.95, 1.25, 3.1, { c: 1, r: 1, frame: '#22282a', glass: BLACK }); blind(R, V, 0, 10.7); blind(R, V, 2.2, 10.7);
        patch(R, 4.9, 11.1); for (const x of [7.1, 9.3, 11.5]) { blind(R, V, x, 10.7); blind(R, V, x, 6.4); }
        R('#4a443c', 5.4, 0, 8, 4.6); R('#2f2c28', 5.4, 3.5, 8, 1.1); R('#6b6256', 5.4, 0, 8, 1); R('#57504a', 6.2, 0, 2.6, 2.9); for (let q = 0; q < 9; q++) R('#48423c', 6.2, 0.2 + q * 0.3, 2.6, 0.05); R('#6f746f', 10.4, 0, 1.1, 2.2);
      });
      // East Union from the south: plain brown brick, with two dark ribbon windows one above the other near the stair tower.
      F.ecwest_brown = sheet(12, 13, '#ad927c', W.brick('#b0947f', '#c0ab97'), (R) => { R('rgba(70,50,32,.22)', 0, 0, 0.05, 13); R('rgba(70,50,32,.14)', 0, 6.4, 12, 0.06); });
      F.ecwest_unionrib = sheet(12, 13, '#ad927c', W.brick('#b0947f', '#c0ab97'), (R, V) => { for (const y of [2.1, 6.7]) { R('#a18773', 2.6, y - 0.2, 8, 2.5); V(2.8, y, 7.6, 2, { c: 6, r: 1, frame: '#2c2a28', glass: BLACK }); } V(0.6, 0, 1.1, 10.4, { c: 1, r: 5, frame: '#22211f', glass: BLACK }); });
      F.ecwest_lobby = { map: '#2f454f', bay: 3, floor: 3.7, wall: W.smooth('#d9d5ca', 0), draw(c) { W.win(c, 4, 4, 248, 234, { c: 2, r: 2, frame: '#dedbd2', edge: 3, bar: 4, glass: ['#5c7a86', '#2b414b', '#1a282f'] }); } };
      F.ecwest_dins = { map: '#28363d', bay: 3, fit: true, wall: W.smooth('#20292e', 0), draw(c) { W.win(c, 0, 0, 256, 250, { c: 2, r: 3, frame: '#1a1f22', edge: 0, bar: 4, glass: ['#48606b', '#243740', '#141e23'] }); } };
      F.ecwest_rib = { map: '#dedacd', bay: 2, floor: 2, wall: W.smooth('#e2ded2', 0), draw(c) { for (let x = 0; x < 256; x += 32) { W.rect(c, '#bdb8ab', x, 0, 9, 256); W.rect(c, '#f1eee5', x + 9, 0, 5, 256); } } };
      F.ecwest_shed = P('#8e5240', 4.4, 5.4, { w: 1.7, h: 1.7, y: 1.7, c: 2, r: 2, frame: '#1b1c1d', glass: BLACK });
      redo('Gwendolyn A. Newkirk Human Sciences Building', () => ({ k: 'ecwest_newkirk' }));
      redo('UNL Dairy Store', (l) => ({ sides: { s: ['ecwest_plain', 0, 1] }, add: [...l.add, ['patch', 's', 'ecwest_dairyw', 0, 0.5, 0, 14, 0.03], ['patch', 's', 'ecwest_dairye', 0.5, 1, 0, 14, 0.03], ['words', 's', 'EAST CAMPUS', { at: 0.175, y: 5.35, size: 0.32, col: '#51463a', out: 0.07 }], ['words', 's', 'VISITORS CENTER \u00b7 DAIRY STORE', { at: 0.175, y: 4.85, size: 0.34, col: '#51463a', out: 0.07 }], ['stairs', 's', { at: 0.17, w: 5, n: 5, y: 0.8 }]] }));
      F.ecwest_plain = { map: CREAM, bay: 14.45, fit: true, wall: W.brick('#b9a593', '#c9baaa'), draw() {} };
      redo('Massengale Residential Center', (l) => ({ k: 'ecwest_massen', sides: undefined, eave: 0, add: l.add || [] }));
      redo('Dinsdale Family Learning Commons', (l) => ({ k: 'ecwest_dins', add: [...l.add.filter((a) => a[0] !== 'canopy' && a[0] !== 'plate'), ...['n', 's', 'e', 'w'].map((d) => ['patch', d, 'ecwest_rib', -0.05, 1.05, 8.2, 10, 3, '#e2ded2']), ['canopy', 'w', { at: 0.803, w: 9, out: 6, y: 3.8, th: 0.15, col: '#b9cdd2', posts: 2, pc: '#5d6468' }]] }));
      // The eastern roof plant sat half off the narrow wing, so it moves onto the middle of the roof.
      redo('Nebraska East Union', (l) => ({ add: l.add.map((a) => (a[0] === 'mass' && a[1] === 0.75 ? ['mass', 0.62, ...a.slice(2)] : a)).concat([['lump', 585.4, 518.6, 7.4, 10, 0, 15.6, '#a38a6e'], ['lump', 585.4, 518.6, 7.7, 10.3, 15.6, 15.9, '#cbb48e']]), sides: { ...l.sides, s: ['ecwest_unionrib', 0, 1], w: ['ecwest_unionrib', 0, 1], e: ['ecwest_brown', 0, 1] }, zones: [{ at: [563, 503, 582, 540], k: 'ecwest_unionrib', h: 13, trim: '#c0aa88', rf: '#b1aca0' }, { at: [582, 470, 620, 540], k: 'ecwest_brown', h: 13, trim: '#c0aa88', rf: '#b1aca0' }] }));
      redo('Service Building', () => ({ k: 'ecwest_shed', rf: '#8f8a82', add: [['patch', 's', 'eastbits_roll', 0.38, 0.62, 0.05, 3.5, 0.1], ['patch', 'e', 'eastbits_roll', 0.2, 0.44, 0.05, 3.7, 0.1]] }));
    },

    build(k) {
      const { box, rod, at } = k;
      // Union: a steel double door, a louvre and a gas meter on the blank wall by the loading yard.
      k.add([[box(0.12, 2.3, 1.9), '#6d6a62', at(0, 1.15, 0)], [box(0.16, 2.3, 0.05), '#4c4a44', at(0, 1.15, 0)], [box(0.14, 1.3, 2.4), '#8a8374', at(0, 3.6, 3.4)], ...Array.from({ length: 7 }, (_, i) => [box(0.2, 0.05, 2.3), '#5d584d', at(0.02, 3.05 + i * 0.18, 3.4)]), [box(0.4, 0.7, 0.5), '#8f9490', at(0.25, 0.8, -3.6)], [rod(0.04, 0.04, 2.6), '#8f9490', at(0.2, 1.3, -3.2)]], 593.05, 511.5);
      const { land } = k, G = k.G, r = SC.rng(1869);
      // White brackets close together under the deep eaves of the three cream buildings.
      for (const [name, h, out] of [['UNL Dairy Store', 14, 1.35], ['Filley Hall', 14, 1.35], ['Food Industry Complex', 12.6, 1.05]]) SC.alongWalls(k, name, (L) => { const n = Math.max(1, Math.round(L / 1.05)), o = [[box(L, 0.34, 0.12), '#e4e0d4', at(0, h - 0.95, -0.06)]]; for (let i = 0; i < n; i++) o.push([box(0.2, 0.5, out), '#e9e6dc', at((i + 0.5) * (L / n) - L / 2, h - 0.42, -out / 2)]); return o; });
      // Coursed stone: every layer is two blocks, split one way and then the other, over a darker core that shows as joints.
      const stone = (w, h, n) => { const out = [[box(w - 0.05, h, w - 0.05), JOINT, at(0, h / 2, 0)]], c = h / n; for (let i = 0; i < n; i++) { const cut = w * (0.35 + r() * 0.3), g = 0.03; for (const [a, b] of [[0, cut], [cut, w]]) { const L = b - a - g / 2, m = (a + b) / 2 - w / 2, col = BLOCKS[(r() * 5) | 0]; out.push([i % 2 ? box(L, c - g, w) : box(w, c - g, L), col, i % 2 ? at(m, c * (i + 0.5), 0) : at(0, c * (i + 0.5), m)]); } } return out; };
      const cone = (a, h) => new G.ConeGeometry(a, h, 4).rotateY(PI / 4), cone4 = (a, b, h) => new G.CylinderGeometry(a, b, h, 4).rotateY(PI / 4);
      for (const [x, y] of TALL) {
        k.add([...stone(1.2, 4.6, 20), [box(1.5, 0.75, 1.5), SMOOTH, at(0, 0.3, 0)], [cone4(0.88, 1.06, 0.3), SMOOTH, at(0, 0.82, 0)], [box(1.45, 0.16, 1.45), SMOOTH, at(0, 4.68, 0)], [cone(1.02, 0.45), SMOOTH, at(0, 4.98, 0)], [box(0.96, 0.96, 0.06), SMOOTH, at(0, 3.75, 0.62)], [box(0.7, 0.34, 0.06), SMOOTH, at(0, 1.35, 0.62)]], x, y);
        k.panel((c, w, h) => { c.fillStyle = '#d8ccb4'; c.fillRect(0, 0, w, h); SC.blockN(c, 10, 10, w - 20, '#c8102e'); }, 128, 128, 0.92, 0.92, x, y + 0.66, 3.75, S);
        k.panel((c, w, h) => { c.fillStyle = '#d8ccb4'; c.fillRect(0, 0, w, h); c.fillStyle = '#5b4d3c'; c.font = '700 50px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1869', w / 2, h / 2 + 3); }, 128, 64, 0.66, 0.32, x, y + 0.66, 1.35, S);
      }
      for (const [x, y] of SHORT) k.add([...stone(0.8, 2.4, 10), [box(1.02, 0.6, 1.02), SMOOTH, at(0, 0.25, 0)], [box(1, 0.14, 1), SMOOTH, at(0, 2.47, 0)], [rod(0.06, 0.09, 0.16, 6), IRON, at(0, 2.62, 0)], [rod(0.46, 0.16, 0.26, 12), '#fbf8ee', at(0, 2.83, 0)]], x, y);
      const fence = (a, b, h, gap, post) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), out = [0.14, h - 0.12].map((y) => [box(L, 0.045, 0.035), IRON, at(0, y, 0)]); for (let q = -L / 2 + gap / 2; q < L / 2; q += gap) out.push([box(0.022, h, 0.022), IRON, at(q, h / 2, 0)]); if (post) for (let q = -L / 2; q <= L / 2 + 0.1; q += post) out.push([box(0.08, h + 0.1, 0.08), IRON, at(q, h / 2, 0)]); k.add(out, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])); };
      for (const [a, b] of FENCES) fence([a + 0.4, 725], [b - 0.4, 725], 1.3, 0.13);
      for (let y = COURT_FENCE[0][1]; y < COURT_FENCE[1][1] - 1; y += 11.5) fence([373.6, y], [373.6, y + 11.5], 1.5, 0.25, 2.3);


      // Dinsdale plaza furniture: timber topped benches, and dark tables with three chairs each.
      for (const [x, y, d] of SEATS) k.add([[box(2.4, 0.42, 0.6), '#ddd7ca', at(0, 0.19, 0)], [box(2.3, 0.06, 0.56), '#9a7450', at(0, 0.43, 0)]], x, y, d);
      for (const [x, y] of TABLES) k.add([[rod(0.55, 0.55, 0.05, 10), '#2b2e31', at(0, 0.74, 0)], [rod(0.05, 0.05, 0.72, 5), '#2b2e31', at(0, 0.36, 0)], ...[0, 2.1, 4.2].flatMap((a) => [[box(0.42, 0.05, 0.42), '#33373b', at(Math.cos(a), 0.45, Math.sin(a), 0, -a, 0)], [box(0.05, 0.42, 0.42), '#33373b', at(Math.cos(a) * 1.2, 0.68, Math.sin(a) * 1.2, 0, -a, 0)], [box(0.3, 0.45, 0.3), '#33373b', at(Math.cos(a), 0.22, Math.sin(a), 0, -a, 0)]])], x, y);
      for (const q of ISLANDS) { const p = oval(q); k.wall([...p, p[0]], 0.16, 0.18, '#cfcac0'); }
      k.wall([[643.5, 563.6], [653.5, 563.6]], 1.1, 0.4, '#b9bcbb', { cap: '#d8d4c9' });
      k.panel((c, w, h) => { c.fillStyle = '#b9bcbb'; c.fillRect(0, 0, w, h); c.fillStyle = '#2c3236'; c.font = '700 40px Overpass, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DINSDALE FAMILY LEARNING COMMONS', w / 2, h / 2 + 2, w - 24); }, 1024, 72, 9.4, 0.66, 648.5, 563.38, 0.62, N);

      // A low hipped roof with a flat underside, over a rectangle on the map, its eaves at an absolute height.
      const hip = (x0, y0, x1, y1, top, rise, col) => {
        const w = (x1 - x0) / 2, d = (y1 - y0) / 2, m = Math.min(w, d), a = w - m, b = d - m, A = [-w, 0, -d], B = [w, 0, -d], C = [w, 0, d], D = [-w, 0, d], P = [-a, rise, -b], Q = [a, rise, b], long = w > d, tri = [];
        const quad = (p, q, s, t) => tri.push(...p, ...q, ...s, ...p, ...s, ...t), g = new G.BufferGeometry();
        if (long) { quad(B, A, P, Q); quad(D, C, Q, P); tri.push(...A, ...D, ...P, ...C, ...B, ...Q); } else { quad(A, D, Q, P); quad(C, B, P, Q); tri.push(...B, ...A, ...P, ...D, ...C, ...Q); }
        g.setAttribute('position', new G.Float32BufferAttribute(tri, 3)); g.computeVertexNormals(); const x = (x0 + x1) / 2, y = (y0 + y1) / 2;
        k.add([[g, col], [box(w * 2, 0.3, d * 2), '#d9d3c4', at(0, -0.15, 0)]], x, y, 0, top - land.height(x, y));
      };
      const M = land.height(675.1, 540.1) + 14.75, BROWN = '#7a675c';
      hip(644.8, 479.9, 719.5, 501.7, M, 2.6, BROWN); hip(644.7, 479.9, 669.4, 538.9, M, 2.6, BROWN); hip(681.3, 519.6, 704.1, 538.9, M, 2.2, BROWN);
      hip(417, 366.4, 474.4, 388.6, land.height(476.2, 375) + 11.9, 3.2, '#75716c');
      hip(585.9, 610.6, 630.6, 638, land.height(584.2, 620.7) + 13.1, 4.4, '#6f6d69');
      const food = land.height(584.2, 620.7) + 18; k.add([[box(17, 1.1, 1.6), '#d9d3c2', at(0, 0, 0)], [box(17.4, 0.12, 2), '#6f6d69', at(0, 0.6, 0)]], 607.3, 624.5, 0, food - land.height(607.3, 624.5));

      // The row of tractors at the test track.
      TRACTORS.forEach(([x, y], i) => k.add(SC.farmTractor(k, i === 2 || i === 5 ? { col: '#b8461f', hub: '#d8d4c4' } : i === 3 ? { col: '#c9a227', hub: '#3a3c3d' } : { col: '#3c6b35', hub: '#d9b92f' }), x, y, S + [0.02, -0.05, 0.03, 0, -0.03, 0.04][i]));
      // Signals and the steel cabinet at 33rd and Holdrege.
      const head = (x, y) => [[box(0.3, 1.05, 0.34), '#d2a92a', at(x, y, 0)], ...[['#c22a20', 0.33], ['#6b5a1e', 0], ['#1f5a34', -0.33]].map(([c, u]) => [rod(0.11, 0.11, 0.06, 8), c, at(x, y + u, 0.18, S, 0, 0)])];
      k.add([[rod(0.11, 0.17, 6.4, 8), '#aeb3b6', at(0, 3.2, 0)], [rod(0.06, 0.1, 10, 6), '#aeb3b6', at(5, 6.1, 0, 0, 0, S)], ...head(5, 5.8), ...head(9, 5.8), [box(1.9, 0.42, 0.04), '#1f6b43', at(2.4, 5.75, 0)]], ...MAST, S);
      k.add([[box(1.5, 1.5, 0.75), '#b4b9bb', at(0, 0.8, 0)], [box(1.6, 0.08, 0.85), '#c6cacc', at(0, 1.58, 0)]], ...BOX);
    } });
})((globalThis.SC = globalThis.SC || {}));
