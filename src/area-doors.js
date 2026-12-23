// Main entrances put on their real walls, checked against map entrance records, street views and air photos.
// The door point, its walk, and the doors themselves where the wall had none. Metres, x east, y south.
(function (SC) {
  'use strict';
  const PI = Math.PI, HAMT = [[357.1, 802.15], [374.7, 802.15], 13.4], HUT = [393.6, 417.4, 237.9]; // Hamilton's open foot. Splinter's covered way.
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  // Name, door point, way it faces, and own where the doors are drawn below or by the building's own look.
  const CITY = [
    ['Hamilton Hall', 358.7, 802.15, 1, 0, 1], ['Manter Hall', 321.4, 770.6, 1, 0], ['Richards Hall', 196.45, 821.4, 0, 1, 1], ['Don Love Memorial Library', 515.4, 785.6, 0, -1, 1],
    ['Morrill Hall', 576.9, 635, 0, -1, 1], ['Howard L. Hawks Hall', 727.1, 644.4, 1, 0], ['Military and Naval Science Building', 597, 535.5, 0, 1, 1], ['Temple Building', 430.1, 1013.6, 0, -1, 1],
  ], EAST = [['Dinsdale Family Learning Commons', 651.6, 603.9, -1, 0, 1], ['Animal Science Complex', 731.4, 270.2, -1, 0, 1], ['Hardin Hall - School of Natural Resources', 223.7, 671, 1, 0], ['Splinter Laboratories', 419.8, 239.9, 0, 1]];

  function put(map, t, list) {
    for (const [n, x, y, nx, ny, own] of list) { const d = map.dests.find((q) => q.n === n); if (!d) continue; Object.assign(d, { x, y, nx, ny, own: !!own }); clear(map, t, x + nx * 2 - 3, y + ny * 2 - 3, x + nx * 2 + 3, y + ny * 2 + 3); }
  }
  // Nothing grows or stands in this box, whoever put it there.
  function clear(map, t, ...b) { t.noTrees(...b); t.noThings(...b); const out = ([x, y]) => !SC.inBoxes([b], x, y); map.moreTrees = map.moreTrees.filter(out); map.plants = map.plants.filter(out); }
  // Floors that stay level where they were, though the ground at the new door is higher or lower.
  const floors = (map, list) => { for (const [n, h, y] of list) for (const b of map.buildings) if (b.n === n && (y === undefined || Math.abs(b.o[0][1] - y) < 8)) b.sill = h; };

  SC.area({ map: 'city', change(map, t) {
    put(map, t, CITY); floors(map, [['Temple Building', 8.03], ['Morrill Hall', 9.13], ['Military and Naval Science Building', 6.98], ['Don Love Memorial Library', 10.25, 794]]);
    // Hamilton: the tower stands on columns, so you ride in under it from the 12th Street walk to the glass wall at the back.
    map.passes.push({ a: HAMT[0], b: HAMT[1], w: HAMT[2] }); delete map.boxes; t.way('path', 5, [[394.6, 802.15], [373, 802.15]]); t.ground('paved', rect(374.5, 795.6, 380.5, 808.7)); clear(map, t, 374, 794.5, 394, 809.6);
    for (const y of [791, 799, 805.3, 813.3]) t.solid(374.7, y, 0.45);
    t.way('path', 3.6, [[196.45, 819.4], [196.45, 826]]); clear(map, t, 192.4, 818.5, 200.5, 827);
    t.ground('paved', rect(724.6, 640.6, 732.6, 649)); clear(map, t, 724.6, 640, 733.5, 650);
    t.ground('paved', rect(319.3, 767.4, 325.4, 773.8)); clear(map, t, 319, 767, 326, 774.2);
    t.way('path', 5, [[430.1, 1016.2], [430.1, 1011.5]]); clear(map, t, 426, 1009, 434.2, 1016.4);
    // The Courtyards: the walk goes in through the arch on 17th Street. Teachers College: a wider apron in front of the curved wall.
    Object.assign(map.homes.find((d) => d.n === 'The Courtyards'), { x: 1011.8, y: 614.3 }); t.way('path', 4, [[1009.7, 614.3], [1013, 614.3]]); clear(map, t, 1009, 611.3, 1016, 617.3);
    t.way('path', 4.4, [[670.4, 526.2], [665, 531.6]]); clear(map, t, 664.5, 526.6, 669.6, 531.5);
    t.ground('paved', rect(1128.1, 485.4, 1132, 492)); t.noThings(1128, 485, 1137, 492.4);
  },
  build(k) {
    const { at, box, land, map } = k, H = land.height, floorOf = (n) => { const b = map.buildings.find((q) => q.n === n), d = map.dests.find((q) => q.n === n); return b.sill ?? H(d.x, d.y); };
    // Hamilton, under the tower: glass from wall to wall with the doors in the middle, and the columns at its edge.
    { const f = H(358.7, 802.15), up = f - H(356.56, 802.15); glass(k, 356.56, 802.15, 0, 12.6, 3.7, 7, up); leaves(k, 356.62, 802.15, 0, { up }); for (const y of [791, 799, 805.3, 813.3]) k.add([[box(0.7, 6.4, 0.7), '#c9c3b6', at(0, 2.6, 0)]], 374.75, y); }
    { const [x, y] = [196.45, 819.85]; leaves(k, x, y, PI / 2, { up: H(x, 821.4) - H(x, y), col: '#5a2420' }); }
    // Love Library North: the way in through the glass porch.
    { const [x, y] = [515.4, 787.8]; leaves(k, x, y, -PI / 2, { up: H(x, 785.6) - H(x, y), n: 4 }); }
    // Morrill: the middle doorway at the head of the steps, behind the columns.
    { const [x, y] = [576.9, 645.02]; leaves(k, x, y, -PI / 2, { up: floorOf('Morrill Hall') + 2.4 - H(x, y), col: '#4a3426', stone: '#d8cdb8' }); }
    // Temple: a round arch of pale stone in the R Street front, with a fan light over dark doors, up three low steps.
    { const [x, y] = [430.1, 1016.1], f = floorOf('Temple Building'), g = H(x, 1013.6); arch(k, x, y, -PI / 2, 1.5, 2.7, g - H(x, y), '#d8cdb4'); if (f < g) k.add([[box(0.5, 0.12, 4), '#c9bda4', at(0.3, 0.06, 0)]], x, y, -PI / 2, g - H(x, y)); }
    // Hawks: a slatted canopy on two slim posts over the corner door.
    { const [x, y] = [725, 644.4], p = [[box(3.4, 0.18, 0.18), '#a9b2bb', at(1.7, 3.8, -2.6)], [box(3.4, 0.18, 0.18), '#a9b2bb', at(1.7, 3.8, 2.6)]]; for (let i = 0; i < 9; i++) p.push([box(0.1, 0.22, 5.3), '#c3c7c8', at(0.2 + i * 0.39, 3.98, 0)]); for (const z of [-2.6, 2.6]) p.push([box(0.14, 3.8, 0.14), '#a9b2bb', at(3.3, 1.9, z)]); k.add(p, x, y); }
  } });

  // A pair (or n) of glazed doors in a metal or wooden frame. Everything faces dir, with the wall at x, y.
  function leaves(k, x, y, dir, { up = 0, n = 2, col = '#8f9496', stone } = {}) {
    const { at, box } = k, w = n * 0.95, p = [[box(0.1, 3.05, w + 0.3), col, at(0.05, 1.52, 0)], [box(0.06, 0.42, w), '#22323c', at(0.1, 2.74, 0)]];
    for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * 0.95; p.push([box(0.06, 2, 0.74), '#22323c', at(0.1, 1.32, z)], [box(0.12, 0.5, 0.04), '#c9ccca', at(0.16, 1.15, z + (i % 2 ? -0.3 : 0.3))]); }
    if (stone) p.push([box(0.4, 0.45, w + 1.5), stone, at(0.1, 3.3, 0)], ...[-1, 1].map((s) => [box(0.32, 3.1, 0.4), stone, at(0.1, 1.55, s * (w / 2 + 0.4))]));
    k.add(p, x, y, dir, up);
  }
  function glass(k, x, y, dir, w, h, n, up = 0) { const { at, box } = k, p = [[box(0.04, h, w), '#34434b', at(0.02, h / 2, 0)], [box(0.12, 0.14, w), '#3b3d3f', at(0.05, 3.1, 0)]]; for (let i = 0; i <= n; i++) p.push([box(0.12, h, 0.09), '#3b3d3f', at(0.05, h / 2, (i / n - 0.5) * w)]); k.add(p, x, y, dir, up); }
  function arch(k, x, y, dir, r, h, up, col) {
    const { at, box } = k, p = [[box(0.1, h, r * 2), '#2c2624', at(0.05, h / 2, 0)]];
    for (let i = 0; i < 12; i++) { const a = (PI * (i + 0.5)) / 12; p.push([box(0.34, r * 0.32, 0.4), col, at(0.17, h + Math.sin(a) * (r + 0.15), Math.cos(a) * (r + 0.15), PI / 2 - a)], [box(0.1, r * Math.sin(a), r / 6 + 0.01), '#33454e', at(0.05, h + (r * Math.sin(a)) / 2, r * ((i - 5.5) / 6))]); }
    for (const s of [-1, 1]) p.push([box(0.34, h, 0.36), col, at(0.17, h / 2, s * (r + 0.17))]);
    k.add(p, x, y, dir, up); leaves(k, x + Math.cos(dir) * 0.08, y + Math.sin(dir) * 0.08, dir, { up, col: '#3a2a20' });
  }

  SC.area({ map: 'east', change(map, t) {
    put(map, t, EAST); floors(map, [['Animal Science Complex', 9.34], ['Splinter Laboratories', 4.26]]);
    t.ground('paved', rect(717, 266, 733, 274.4)); clear(map, t, 717, 265, 741, 275.4); for (const y of [266.6, 273.8]) t.solidLine([733, y], [740, y], 0.35);
    t.way('path', 3.6, [[221.6, 671], [226, 672.4], [231.1, 675.9]]); clear(map, t, 221.4, 667.4, 232, 676);
    t.ground('paved', rect(417.6, 237.8, 423.4, 243)); clear(map, t, 392, 237, 424, 243.5); t.solidLine([HUT[0], 239.9], [HUT[1] - 0.4, 239.9], 0.4);
    // Doors that stood on grass get the short walk that is really there.
    for (const n of ['Kiesselbach Crops Research Laboratory', 'Loeffel Meat Laboratory']) { const d = map.dests.find((q) => q.n === n); if (d) { t.ground('paved', rect(d.x - 2.2, d.y - 2, d.x + 2.2, d.y + 3)); clear(map, t, d.x - 3, d.y - 2, d.x + 3, d.y + 4); clear(map, t, d.x - 2, d.y, d.x + 2, d.y + 9); } }
  },
  build(k) {
    const { at, box, G, land } = k, H = land.height;
    // Animal Science: broad concrete steps between low walls, up to the glass front and a gabled porch.
    { const [x, y] = [740.1, 270.2], f = 9.34, g = H(733, y), n = 14, p = [], up = f - H(x, y); for (let i = 0; i < n; i++) { const top = ((g - f) * (i + 1)) / n; p.push([box(0.38, 2.4, 6.6), i % 2 ? '#c0b7a3' : '#cbc2ae', at(1.6 + i * 0.36, top - 1.2, 0)]); } p.push([box(1.6, 2.4, 6.6), '#cbc2ae', at(0.7, -1.2, 0)]);
      for (const s of [-3.5, 3.5]) p.push([box(6.8, 3.6, 0.4), '#b9ad98', at(3.4, -1.1, s)]); for (const z of [-2.2, 2.2]) p.push([box(0.24, 3.4, 0.24), '#cfc5b0', at(1.7, 1.7, z)]);
      for (const s of [-1, 1]) p.push([box(2.4, 0.16, 2.9), '#4a4f55', at(1, 4, s * 1.3, 0, 0, 0)]); p.push([box(2.2, 0.3, 5), '#cfc5b0', at(1, 3.6, 0)]); k.add(p, x, y, PI, up); leaves(k, x - 0.05, y, PI, { up }); }
    // Dinsdale: glass doors set back between two of the white fins, under the glass canopy.
    leaves(k, 655.68, 603.9, PI, { up: H(651.6, 603.9) - H(655.68, 603.9), col: '#c3c9cb' });
    // Hardin: the dark red awning over the corner door.
    k.add([[box(2.6, 0.5, 5), '#6e2f38', at(1.3, 3.8, 0)], ...[-2.2, 2.2].map((z) => [box(0.16, 3.6, 0.16), '#6e2f38', at(2.4, 1.8, z)])], 221.5, 671);
    // Splinter: a rounded metal shell over the walk along the wall, open at the end by the door.
    { const [a, b, y] = HUT, L = b - a, shell = new G.CylinderGeometry(2.2, 2.2, L, 10, 1, true, 0, PI / 2); k.add([[shell, '#5f6f69', at(0, 0.6, 0, 0, 0, PI / 2)], [box(L, 0.7, 0.08), '#5f6f69', at(0, 0.3, 2.18)]], (a + b) / 2, y); }
  } });
})((globalThis.SC = globalThis.SC || {}));
