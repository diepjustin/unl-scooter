// What has changed on campus since the map was drawn, checked against photos from 2025 and 2026,
// and the things the map leaves out: gates, shelters, low walls, sculptures and the building signs.
// posts: what you can bump into, as [across, down, radius] in metres from the mark.
(function (SC) {
  'use strict';
  const dot = (r) => [[0, 0, r]], line = (n, len, dir, r) => Array.from({ length: n }, (_, i) => { const t = (i / (n - 1) - 0.5) * len; return [Math.cos(dir) * t, Math.sin(dir) * t, r]; });
  const wall = (x, y, len, dir, text, o = {}) => ({ k: 'wall', x, y, dir, len, text, h: 1.1, brick: '#8d4a3a', ...o, posts: line(Math.ceil(len / 0.8) + 1, len - 0.5, dir, 0.35) });
  const middle = (b) => [0, 1].map((k) => { const v = b.o.map((p) => p[k]); return (Math.min(...v) + Math.max(...v)) / 2; });
  SC.changeCampus = function () {
    const { city, east } = globalThis.CAMPUSES || {};
    if (city && !city.changed) {
      city.changed = true;
      // The old north wing of Westbrook came down in summer 2025. The new building's doors are at 10th and Q.
      const music = city.buildings.find((b) => b.n === 'Westbrook Music Building'), door = city.dests.find((d) => d.n === music.n), at = music.o.findIndex((p) => p[0] === 204.1 && p[1] === 1024.6), back = music.o.findIndex((p) => p[0] === 255.4);
      if (at >= 0 && back > at) music.o.splice(at + 1, back - at - 1);
      Object.assign(door, { x: 174, y: 1093.2, nx: 0, ny: 1 }); city.ways.push({ k: 'path', w: 4, p: [[174, 1093.2], [173, 1099], [157, 1106.5]] });
      city.dests.find((d) => /^Military/.test(d.n)).label = 'Pershing Military Science';
      // An empty lawn on 16th Street, and two bridges over the street that the map draws as buildings.
      const gone = [[930, 670], [143, 1178], [269, 1173.5]]; city.buildings = city.buildings.filter((b) => b.n || !gone.some(([x, y]) => { const m = middle(b); return Math.hypot(m[0] - x, m[1] - y) < 5; }));
      // Centennial Mall keeps its middle open, so the Capitol shows at the end of it.
      city.vista = [745, 1000, 770, 1915];
      // What the map shows as a square beside 10th Street is a footbridge high over the road and the railway.
      const over = (p) => p[0] > 154 && p[0] < 163 && p[1] > 90 && p[1] < 396; city.areas = city.areas.filter((a) => !(a.k === 'plaza' && a.p.every(over))); city.ways = city.ways.filter((w) => !(w.k === 'path' && w.p.every(over)));
      for (const w of city.ways) if (w.k === 'path' && w.p.length === 2 && w.p[1][1] === 473.2) w.p[0] = [157.3, 457];
      Object.assign(city.dests.find((d) => d.n === 'Othmer Hall'), { x: 950 }); city.ways.push({ k: 'path', w: 4, p: [[950, 541.7], [950, 545], [958, 546.5]] });
      const R = Math.PI / 2;
      city.marks = city.marks.filter((m) => m.k !== 'ngate' && m.k !== 'boulder');
      for (const m of city.marks) if (m.label === 'Greenpoint') Object.assign(m, { k: 'greenplates' });
      city.marks.push(
        { k: 'gate', x: 645, y: 981, side: 1, posts: [[0, 0, 0.7], [3.6, 0, 0.5], [1.8, 0, 0.35]] }, { k: 'gate', x: 632, y: 981, side: -1, posts: [[0, 0, 0.7], [-3.6, 0, 0.5], [-1.8, 0, 0.35]] },
        { k: 'flag', x: 581, y: 632, posts: dot(0.7) }, { k: 'blades', x: 652.6, y: 463.6, posts: dot(1.5) }, { k: 'mapboard', x: 612.6, y: 631, posts: dot(0.6) },
        wall(494.2, 1100.8, 8, -0.785, 'UNIVERSITY OF NEBRASKA–LINCOLN', { face: 1 }), wall(1112, 985, 12, 0, 'UNIVERSITY SUITES', { face: 1, light: true }), wall(1021, 914, 13, R, 'ROBERT E. KNOLL RESIDENTIAL CENTER', { face: 1, light: true }),
        wall(369, 978, 13, 0, 'SHELDON MUSEUM OF ART', { face: 1, brick: '#d8d2c6', h: 1.3 }), wall(375.8, 972.6, 9.6, R, '', { brick: '#d8d2c6', h: 1.3 }),
        { k: 'shelter', x: 441, y: 1108, len: 9, posts: line(5, 7, 0, 0.5) }, { k: 'docks', x: 425, y: 1109, n: 12, posts: line(8, 10, 0, 0.5) }, { k: 'docks', x: 663, y: 976.4, n: 8, posts: line(6, 7, 0, 0.5) },
        { k: 'footbridge', x: 157.3, y: 400, posts: [[0, -34, 1], [0, -14, 1], [0, 6, 1], ...line(17, 32, R, 1.9).map(([x, y, r]) => [x, y + 38, r])] }, { k: 'mosaic', x: 532, y: 1218, posts: dot(1.5) }, { k: 'cone', x: 757, y: 1075, posts: dot(1) }, { k: 'dome', x: 765, y: 1067, posts: dot(1.3) }, { k: 'cross', x: 831.2, y: 1105.2, posts: dot(0.3) },
        { k: 'fuel', x: 1036, y: 1161, posts: [[-4, -8, 0.5], [4, -8, 0.5], [-4, 0, 0.5], [4, 0, 0.5], [-4, 8, 0.5], [4, 8, 0.5]] },
        { k: 'skywalk', x: 143, y: 1178, len: 32 }, { k: 'skywalk', x: 269, y: 1173.5, len: 32 }, { k: 'umbrella', x: 646, y: 902, posts: dot(0.6) }, { k: 'umbrella', x: 649.5, y: 907, posts: dot(0.6) }, { k: 'umbrella', x: 645.5, y: 910, posts: dot(0.6) },
      );
    }
    if (east && !east.changed) {
      east.changed = true;
      const seats = []; for (let ring = 0; ring < 3; ring++) for (let a = 0.5; a < 2.65; a += 0.8 / (7 + ring * 2.4)) seats.push([Math.cos(a) * (7 + ring * 2.4), -Math.sin(a) * (7 + ring * 2.4), 0.35]);
      east.marks.push(
        { k: 'boulder', x: 368, y: 450, posts: dot(1.3) }, { k: 'npillar', x: 430, y: 735, posts: dot(0.8) }, { k: 'npillar', x: 452, y: 735, posts: dot(0.8) }, { k: 'quilt', x: 88, y: 730, posts: line(3, 1.6, 0.785, 0.5) },
        { k: 'theatre', x: 594, y: 566, posts: seats }, { k: 'shelter', x: 1124, y: 734, len: 3.6, posts: line(3, 2.6, 0, 0.5) }, { k: 'shelter', x: 130.4, y: 732.4, len: 3.6, posts: line(3, 2.6, 0, 0.5) },
        ...[[521, 545.5], [525, 548], [529, 545.5]].map(([x, y]) => ({ k: 'umbrella', x, y, posts: dot(0.6) })),
      );
    }
  };
  SC.changeCampus();

  // Where the building signs really stand, which way they face, and the line under the name. Signs not in this list
  // stand beside the front door. `none` buildings carry their name on a wall instead.
  const ARTS = 'College of Arts and Sciences', TEACH = 'College of Education and Human Sciences', AG = 'Institute of Agriculture and Natural Resources', W = Math.PI, N = -Math.PI / 2, S = Math.PI / 2;
  SC.SIGNS = {
    'Teachers College Hall': { at: [641.6, 549], dir: W, unit: TEACH }, 'Bessey Hall': { at: [478, 632], dir: N, unit: ARTS }, 'Oldfather Hall': { unit: ARTS }, 'Henzlik Hall': { unit: TEACH }, 'Carolyn Pope Edwards Hall': { unit: TEACH },
    'Military and Naval Science Building': { text: 'Pershing Military and Naval Science' }, 'University Suites': { none: true }, 'Knoll Residence Hall': { none: true },
    'Splinter Laboratories': { at: [381, 157], dir: N, unit: AG }, 'Entomology Hall': { at: [459, 512], dir: W, unit: AG }, 'Keim Hall': { unit: AG }, 'Agricultural Communications Building': { text: 'Agricultural Communications Building' },
    'Loeffel Meat Laboratory': { at: [731, 326], dir: 2.36, text: 'Animal Science Complex' }, 'Morrison Center': { at: [1207, 325], dir: 2.36 },
  };
  // Signs for buildings where nobody has a class.
  SC.MORE_SIGNS = { city: [{ text: 'Wick Alumni Center', at: [794, 977], dir: 0.9 }, { lot: 'A', at: [596, 563], dir: 0.785 }], east: [{ text: 'Recreation and Wellness Center', at: [377, 444], dir: W, unit: 'Campus Recreation' }, { text: 'Family Resource Center', at: [343, 628], dir: W, unit: TEACH }, { lot: 'A', at: [447, 328], dir: S }] };
})((globalThis.SC = globalThis.SC || {}));
