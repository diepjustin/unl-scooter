// Smaller landmarks the map data does not have, placed from a Street View study.
// posts: what you can bump into, as [across, down, radius] in metres from the mark.
(function (SC) {
  'use strict';
  const city = globalThis.CAMPUSES?.city, T = () => globalThis.THREE;
  if (city && !city.studied) {
    city.studied = true;
    // Red brick between concrete bands, east of Memorial Stadium.
    city.areas.push({ k: 'court', p: [[382.8, 588], [380, 541.5], [411.5, 541.5], [411.5, 626.5], [379.4, 626.5]] });
    // The bridge between Burnett and Oldfather halls is overhead, so you can ride under it.
    city.buildings = city.buildings.filter((b) => b.n || !b.o.every(([x, y]) => x > 426 && x < 437 && y > 698 && y < 710));
    // Painted courts and sand among the playing fields.
    for (const a of city.areas) if (a.k === 'pitch') { const [x, y] = a.p[0]; if (x > 640 && x < 730 && y > 155 && y < 240) a.court = x > 690 && y > 200 ? '#d9c48f' : '#5b7fa8'; if (x > 1038 && x < 1085 && y > 290 && y < 356) a.court = y > 325 ? '#d9c48f' : '#b0504a'; }
    const table = (x, y) => ({ k: 'umbrella', x, y, posts: [[0, 0, 0.6]] }), pillars = [452, 439, 426].flatMap((x) => [-2.7, 2.7].map((d) => ({ k: 'pillar', x, y: 542.4 + d, posts: [[0, 0, 0.45]] })));
    city.marks.push(
      { k: 'pale', x: 190, y: 715, posts: [[0, 0, 0.7]] }, { k: 'pale', x: 200, y: 715, posts: [[0, 0, 0.7]] },
      { k: 'archway', x: 466, y: 542.4, posts: [[0, -2.9, 0.7], [0, 2.9, 0.7]] }, ...pillars, { k: 'ngate', x: 650, y: 985, posts: [[-2.4, 0, 0.6], [2.4, 0, 0.6]] },
      { k: 'stonegate', x: 130, y: 520, posts: [[0, 0, 0.6]] }, { k: 'pylon', x: 144, y: 523, posts: [[0, 0, 0.35]] }, { k: 'pylon', x: 144, y: 560, posts: [[0, 0, 0.35]] }, { k: 'pylon', x: 144, y: 600, posts: [[0, 0, 0.35]] },
      table(663, 863), table(667.5, 866), table(662, 868.5), table(719, 853), table(723, 857), table(718.5, 860),
      { k: 'swoop', x: 643.5, y: 461, posts: [[0, 0, 0.9]] }, { k: 'boulder', x: 368, y: 450, posts: [[0, 0, 1.3]] }, { k: 'link', x: 431, y: 704.1 },
    );
  }

  // Builders for the marks above, and for the ones the study corrected.
  SC.moreMarks = function ({ add, box, rod, ball, scene, land, jets }) {
    const G = T(), A = SC.at, BRICK = '#8d4a3a', STONE = '#cfc6b0', IRON = '#1d1f21', RED = '#c8102e';
    const pier = (x, z, h, w = 0.8) => [[box(w, h, w), BRICK, A(x, h / 2, z)], [box(w + 0.16, 0.5, w + 0.16), '#d8cdb4', A(x, 0.25, z)], [box(w + 0.24, 0.22, w + 0.24), '#d8cdb4', A(x, h + 0.11, z)]];
    const fence = (x0, x1, z = 0) => { const p = [[box(x1 - x0, 0.05, 0.05), IRON, A((x0 + x1) / 2, 1.5, z)], [box(x1 - x0, 0.05, 0.05), IRON, A((x0 + x1) / 2, 0.3, z)]]; for (let x = x0; x <= x1; x += 0.22) p.push([box(0.03, 1.7, 0.03), IRON, A(x, 0.9, z)]); return p; };
    return {
      // Mueller Tower: a square limestone shaft, open slots at the top, a flat cap.
      tower(m) {
        const p = [[box(6.4, 0.6, 6.4), '#b9b09a', A(0, 0.1, 0)], [box(4.6, 1.6, 4.6), STONE, A(0, 1.1, 0)], [box(3.5, 16, 3.5), STONE, A(0, 9.6, 0)], [box(2.2, 6.4, 2.2), '#3b3a36', A(0, 20.6, 0)], [box(4, 0.7, 4), '#d8cfba', A(0, 24.1, 0)], [box(3.2, 0.5, 3.2), STONE, A(0, 24.7, 0)], [box(3.8, 0.4, 3.8), '#d8cfba', A(0, 17.5, 0)]];
        for (const a of [-1.5, -0.55, 0.55, 1.5]) for (const s of [-1.5, 1.5]) { const w = Math.abs(a) > 1 ? 0.55 : 0.34; p.push([box(w, 6.4, 0.5), STONE, A(a, 20.6, s)], [box(0.5, 6.4, w), STONE, A(s, 20.6, a)]); }
        for (const [x, z] of [[1.76, 0], [-1.76, 0], [0, 1.76], [0, -1.76]]) p.push([box(x ? 0.06 : 0.4, 10, z ? 0.06 : 0.4), '#b3a88f', A(x, 9.5, z)]);
        p.push([box(1.4, 2.4, 0.1), '#4a3b2c', A(0, 1.5, 2.32)]); add(m, p);
      },
      // Broyhill Fountain: water falling over a stack of split granite, with small jets round it.
      fountain(m) {
        const p = []; for (const [x, z, w, d, h, r, tip] of [[0.6, 0, 1.5, 0.9, 3.1, 0.2, 0.12], [-0.9, 0.5, 1.7, 1.1, 2.1, -0.5, -0.2], [2, 0.7, 1.2, 0.9, 1.6, 0.9, 0.25], [0.2, -1, 1.6, 0.8, 1.5, 0.1, -0.15], [-6, 0.6, 2.2, 1.8, 1.5, 0.4, 0.3], [5.6, 1, 1.6, 0.8, 0.9, 1.1, -0.4], [9, -1.6, 1.3, 1, 0.8, 0.5, 0.2], [-9.6, -1.8, 1.4, 0.9, 0.9, -0.3, 0.3]]) p.push([box(w, h, d), ['#8b8078', '#7d736c', '#978b82'][p.length % 3], A(x, h / 2 - 0.15, z, 0, r, tip)]);
        add(m, p); const y = land.height(m.x, m.y), water = (geo, x, h, z, o) => { const j = new G.Mesh(geo, new G.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o, depthWrite: false, side: G.DoubleSide })); j.position.set(m.x + x, y + h, m.y + z); scene.add(j); jets.push(j); };
        water(new G.CylinderGeometry(0.55, 0.9, 2.9, 10, 1, true, 0, 3.4), 1.1, 1.5, 0, 0.6); water(new G.CylinderGeometry(1.1, 1.5, 0.3, 12, 1, true), 1.5, 0.2, 0.1, 0.5);
        for (let i = 0; i < 10; i++) { const a = i * 0.6283; water(new G.ConeGeometry(0.18, 1.2, 6, 1, true), Math.cos(a) * 11, 0.6, Math.sin(a) * 3.6, 0.45); }
      },
      greenpoint(m) {
        const p = [0, 1].map((o) => [new G.CylinderGeometry(9, 9, 5, 20, 1, true, o ? 3 : 0, 0.75), '#6e4534', A(o ? 1.2 : -4.4, 2.5, o ? 8.4 : -8.2)]), r = SC.rng(41);
        for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = 2.6 + r() * 4.4, h = 0.8 + r() * 0.7; for (let k = 0; k < 6; k++) { const q = k * 1.047 + r(), lean = 0.35 + r() * 0.2; p.push([new G.ConeGeometry(0.07, h * 1.2, 3), ['#c2a668', '#b59a5e', '#cdb47c', '#8b9468'][i % 4], A(Math.cos(a) * d + Math.cos(q) * h * 0.2, h * 0.55, Math.sin(a) * d + Math.sin(q) * h * 0.2, Math.sin(q) * lean, 0, -Math.cos(q) * lean)]); } }
        add(m, p);
      },
      pale(m) { add(m, [[rod(0.55, 0.65, 9, 14), '#ddd3bd', A(0, 5, 0)], [box(1.7, 0.6, 1.7), '#cfc4ab', A(0, 0.3, 0)], [box(1.6, 0.5, 1.6), '#ddd3bd', A(0, 9.7, 0)], [box(1.9, 0.3, 1.9), '#cfc4ab', A(0, 10.1, 0)]]); },
      // The brick arch over the walk toward the stadium.
      archway(m) {
        const p = [...pier(0, -2.9, 4, 1.1), ...pier(0, 2.9, 4, 1.1)]; for (let i = 0; i < 11; i++) { const a = (i / 10) * 3.1416; p.push([box(0.9, 0.75, 1), i % 5 ? BRICK : '#d8cdb4', A(0, 4.1 + Math.sin(a) * 1.7, Math.cos(a) * 2.75, -a + 1.571, 0, 0)]); }
        add(m, p);
      },
      pillar(m) { add(m, pier(0, 0, 2.1, 0.7)); },
      ngate(m) { add(m, [...pier(-2.4, 0, 3, 0.95), ...pier(2.4, 0, 3, 0.95), ...pier(-7, 0, 1.8, 0.7), ...pier(7, 0, 1.8, 0.7), ...[-7, 7].map((x) => [ball(0.26), '#f4f0e4', A(x, 2.3, 0)]), ...[-2.4, 2.4].map((x) => [box(0.6, 0.6, 0.06), RED, A(x, 2.1, 0.5)])]); },
      stonegate(m) { add(m, [[box(0.95, 2.5, 0.95), '#c7b793', A(0, 1.25, 0)], [box(1.2, 0.22, 1.2), '#d8cdb4', A(0, 2.6, 0)], ...fence(0.5, 6)]); },
      pylon(m) { add(m, [[new G.CylinderGeometry(0.16, 0.42, 5.4, 4), RED, A(0, 2.7, 0, 0, 0.785, 0)], [box(0.3, 0.5, 0.3), '#f4f0e4', A(0, 5.5, 0)]]); },
      // A café table: eight-sided canopy with a hanging edge, and seats on bent legs.
      umbrella(m) {
        const p = [[rod(0.02, 0.02, 2.62, 8), '#55585a', A(0, 1.31, 0)], [rod(0.24, 0.27, 0.07, 14), IRON, A(0, 0.035, 0)], [rod(0.54, 0.54, 0.03, 20), '#34373a', A(0, 0.75, 0)], [new G.TorusGeometry(0.54, 0.014, 5, 20), IRON, A(0, 0.75, 0, 1.571)], [new G.ConeGeometry(1.35, 0.42, 8, 1, true), '#b9252b', A(0, 2.43, 0)], [new G.CylinderGeometry(1.35, 1.37, 0.15, 8, 1, true), '#a81f26', A(0, 2.145, 0)], [ball(0.035), '#55585a', A(0, 2.66, 0)]];
        for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4, on = (o, y, w, h, d, t = 0) => [box(w, h, d), '#34373a', A(Math.cos(a) * o, y, Math.sin(a) * o, 0, -a, t)]; p.push(on(0.95, 0.45, 0.4, 0.03, 0.4), on(1.17, 0.68, 0.03, 0.4, 0.38, -0.14), on(0.6, 0.24, 0.8, 0.03, 0.04, 0.3), on(0.3, 0.04, 0.6, 0.03, 0.05), on(1.1, 0.22, 0.03, 0.44, 0.04)); }
        add(m, p);
      },
      swoop(m) { const p = []; for (let i = 0; i < 16; i++) { const t = i / 15, a = t * 4.4; p.push([box(0.5 - t * 0.2, 0.75, 0.22), '#f1f1ee', A(Math.cos(a) * (0.9 - t * 0.5), 0.4 + t * 5.4, Math.sin(a) * (0.9 - t * 0.5), 0, -a, 0.35)]); } add(m, p); },
      boulder(m) { add(m, [[new G.IcosahedronGeometry(1.5, 1), '#9a8a80', A(0, 0.7, 0, 0.3, 0.5, 0, 1.1, 0.8, 0.9)]]); },
      // The glass bridge between Burnett and Oldfather halls: three floors, open underneath.
      link(m) { const p = [[box(5.4, 11, 8.4), '#5e7683', A(0, 9.6, 0)]]; for (let i = 0; i < 4; i++) p.push([box(5.7, 0.45, 8.4), '#c9c2b2', A(0, 4.2 + i * 3.65, 0)]); for (const s of [-2.75, 2.75]) for (let z = -4; z <= 4; z += 1.6) p.push([box(0.08, 11, 0.1), '#c9d0d2', A(s, 9.6, z)]); add(m, p); },
    };
  };
})((globalThis.SC = globalThis.SC || {}));
