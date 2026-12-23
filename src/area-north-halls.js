// The residence halls' court, the terrace of Hawks Hall, and the measured roofs and small things round the north of campus.
(function (SC) {
  'use strict';
  // Tables on the red court between the halls, and on the terrace in front of Hawks Hall.
  const PICNIC = [[736.6, 83.4], [742.6, 83], [748.6, 83.2], [754.6, 83], [760.4, 83.2], [739.6, 85.6], [746.4, 87], [752.4, 88.6], [757.6, 87.2]];
  const CAFE = [[676, 651.6], [680, 651.8], [683, 651.4], [686.4, 651.7], [694, 651.5], [697.6, 651.7], [703, 651.5]];
  const SEATS = [[701, 658], [705, 658], [709, 658], [702.5, 660.6], [706.5, 660.6], [710.5, 660.6]];
  const RACKS = [748.6, 750.3, 752, 753.7, 755.4, 757.1], BLOCKS = [131.7, 134, 136.3], PLANT = [751.5, 591, 761.5, 613];
  const NAMES = [['HARPER HALL', 772, 75.75, 1.571], ['SCHRAMM HALL', 783.05, 125, 3.142], ['SMITH HALL', 733.6, 123.75, -1.571]];

  SC.area({
    map: 'city',
    change(map, t) {
      const rect = (k, x0, y0, x1, y1) => t.ground(k, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), clear = (...b) => { t.noTrees(...b); t.noThings(...b); };
      for (const [x, y] of PICNIC) { t.noTrees(x - 1.6, y - 1.6, x + 1.6, y + 1.6); t.solid(x, y, 0.9); } t.noThings(733, 80, 766, 93);
      // Hawks Hall's south terrace: broad concrete along the glass, with seats out on the open side.
      t.ground('paved', [[667, 648], [737, 648], [737, 656.6], [716, 663.6], [699, 663.6], [691, 657.4], [667, 657.4]]); clear(666, 648, 737, 657.4); clear(698, 656, 716, 664);
      for (const [x, y] of CAFE) t.solid(x, y, 0.7); for (const [x, y] of SEATS) t.solidLine([x - 1.2, y], [x + 1.2, y], 0.3); t.solidLine([662.4, 651.8], [670.6, 651.8], 0.25);
      // 15th Street side of Hawks Hall: racks on a pad, and a plain utility building in the grass.
      rect('paved', 747.4, 575.6, 758.4, 581.4); clear(747, 575, 759, 582); for (const x of RACKS) for (const y of [577, 580]) t.solid(x, y, 0.3);
      const [x0, y0, x1, y1] = PLANT; clear(x0 - 1.5, y0 - 1.5, x1 + 1.5, y1 + 1.5); t.solidLine([x0, y0], [x1, y0], 0.4); t.solidLine([x1, y0], [x1, y1], 0.4); t.solidLine([x1, y1], [x0, y1], 0.4); t.solidLine([x0, y1], [x0, y0], 0.4);
      for (const x of [752, 754.6, 757.2, 759.8]) t.plant(x, 589.6, 'yew', 0.6, 1.3);
      // The drive off 16th Street is closed with concrete blocks beside a big pine.
      for (const y of BLOCKS) t.solid(877.4, y, 0.5); t.ground('mulch', [[864.6, 137.6], [876, 137.8], [876.4, 143], [871, 145.4], [864.6, 144]]); clear(864, 137.4, 877, 146); t.tree(868.4, 141, 'pine', 3.6, 10); t.solid(873.6, 139.8, 0.9);
      // Mulch and low junipers down the middle of Salt Creek Roadway.
      const bed = (p) => { t.ground('mulch', [...p.map(([x, y]) => [x, y - 1.4]), ...p.slice().reverse().map(([x, y]) => [x, y + 1.4])]); t.row(p, 'juniper', 0.8, 0.5, 5); };
      bed([[256, 276.6], [300, 245.6], [346, 213.6]]); bed([[440, 149.3], [457.9, 137], [528.2, 89.8]]);
    },

    looks() {
      const S = 256, W = SC.WALL, r = W.rect, F = SC.FACADES, L = SC.LOOKS_MORE;
      const front = (m, bay, floor, wall, draw, fit) => ({ map: m, bay, floor, fit, wall, draw });
      Object.assign(F, {
        // The lounge end of each hall: tall glass between cream piers under a dark band.
        halls_glass: front('#48525a', 4.5, 4.4, W.smooth('#2b2d2f', 0), (c) => { r(c, '#26282a', 0, 0, S, 52); W.win(c, 22, 52, 212, 196, { c: 4, r: 2, frame: '#c9c8c0', edge: 5, bar: 4, glass: ['#93a8b4', '#4d616d', '#27343c'] }); r(c, '#d6cdb9', 0, 0, 16, S); r(c, '#d6cdb9', 240, 0, 16, S); }, true),
      });
      for (const [n, side, a, b] of [['Harper Residence Hall', 's', 0.16, 0.6], ['Schramm Residence Hall', 'w', 0.15, 0.56], ['Smith Residence Hall', 'n', 0.16, 0.63]]) { const l = L[n]; l.h = 29.8; l.add = l.add.map((q) => (q[0] === 'penthouse' ? ['penthouse', 4.9, q[2]] : q[0] === 'patch' && q[6] > 29.8 ? [...q.slice(0, 6), 29.8, ...q.slice(7)] : q)); l.add.push(['patch', side, 'halls_glass', a, b, 0, 4.3, 0.13]); }
      Object.assign(L['Harper Dining Center'].zones[0], { trim: '#ecebe6', add: [['plate', 'e', 0, 1, 3.4, 4.3, 0.35, '#ecebe6'], ['words', 'e', 'HARPER DINING CENTER', { y: 3.85, size: 0.42, out: 0.42, col: '#3a3a38' }]] });
      // The practice hall's own ridged roof is too tall for the shared roof code, so build() lays it over a flat one.
      const shed = L['Hawks Championship Center']; shed.h = 9.7; Object.assign(shed.zones[0], { h: 13.2, roof: 'flat', rf: '#c9cbca' });
      // Open corner balconies on the Champions Club.
      F.halls_deck = front('#7a5a48', 8.6, 3.5, W.smooth('#7a5a48', 0), (c) => { for (let y = 0; y < S; y += 9) r(c, 'rgba(40,24,16,0.25)', 0, y, S, 1.5); r(c, 'rgba(18,14,12,0.72)', 0, 0, S, 46); r(c, 'rgba(18,14,12,0.35)', 0, 46, S, 34); W.win(c, 150, 74, 76, 182, { c: 3, r: 2, frame: '#c9cac6', edge: 5, bar: 4, glass: ['#6f8798', '#34444f', '#18222a'] }); }, true);
      L['Nebraska Champions Club'].zones = [[111.4, 507, 117, 515.8], [111.4, 545, 117, 554]].map((at) => ({ at, k: 'north_arch', h: 3.85, trim: null, rf: '#a8a39a' })).concat(L['Nebraska Champions Club'].zones || []);
    },

    build(k) {
      const at = SC.at, { box, rod } = k, h = k.land.height, lift = (n, x, y) => SC.baseOf(k)(k.map.buildings.find((b) => b.n === n)) - h(x, y);
      const slat = '#4a443f', brown = '#6b4a42', black = '#24272a', cement = '#bdb8ac';
      for (const [x, y] of PICNIC) k.add([[box(1.1, 0.07, 1.1), slat, at(0, 0.75, 0)], [box(0.14, 0.74, 0.14), black, at(0, 0.37, 0)], [box(2, 0.07, 0.1), black, at(0, 0.36, 0)], [box(0.1, 0.07, 2), black, at(0, 0.36, 0)], ...[0, 1, 2, 3].map((i) => [i % 2 ? box(1, 0.06, 0.3) : box(0.3, 0.06, 1), slat, at([1, 0, -1, 0][i], 0.45, [0, 1, 0, -1][i])])], x, y, (x * 7) % 1);
      for (const [x, y] of CAFE) k.add([[rod(0.48, 0.48, 0.04, 10), brown, at(0, 0.74, 0)], [rod(0.05, 0.05, 0.72, 5), brown, at(0, 0.36, 0)], ...[0.4, 2.5, 4.6].flatMap((a) => [[box(0.4, 0.05, 0.4), brown, at(Math.cos(a) * 0.85, 0.45, Math.sin(a) * 0.85, 0, -a, 0)], [box(0.05, 0.45, 0.4), brown, at(Math.cos(a) * 1.05, 0.68, Math.sin(a) * 1.05, 0, -a, 0)]])], x, y);
      for (const [x, y] of SEATS) k.add([[box(2.4, 0.1, 0.45), '#6d655a', at(0, 0.46, 0)], [box(0.08, 0.44, 0.45), black, at(-1, 0.22, 0)], [box(0.08, 0.44, 0.45), black, at(1, 0.22, 0)]], x, y);
      k.wall([[662.4, 651.8], [670.6, 651.8]], 0.85, 0.35, '#ddd2bb');
      for (const x of RACKS) for (const y of [577, 580]) k.add([[box(0.07, 0.85, 0.07), black, at(0, 0.42, -0.3)], [box(0.07, 0.85, 0.07), black, at(0, 0.42, 0.3)], [box(0.07, 0.07, 0.67), black, at(0, 0.86, 0)]], x, y);
      const [x0, y0, x1, y1] = PLANT, px = (x0 + x1) / 2, py = (y0 + y1) / 2; k.add([[box(x1 - x0, 5.3, y1 - y0), '#b9b1a3', at(0, 1.65, 0)], [box(x1 - x0 + 0.3, 0.25, y1 - y0 + 0.3), '#8f897e', at(0, 4.35, 0)]], px, py);
      for (const y of BLOCKS) k.add([[box(0.7, 0.75, 1.1), cement, at(0, 0.36, 0)]], 877.4, y); k.add([[box(0.07, 2.4, 0.07), black, at(0, 1.5, 0)]], 877.4, BLOCKS[2]);
      k.add([[box(1.4, 1.6, 1.7), '#5b7a66', at(0, 0.8, 0)], [box(1.6, 0.2, 1.9), cement, at(0, 0.05, 0)]], 873.6, 139.8);
      for (const [name, x, y, dir] of NAMES) k.panel((c, w, H) => { c.fillStyle = '#26282a'; c.fillRect(0, 0, w, H); c.fillStyle = '#eeece4'; c.font = '700 34px Overpass, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, w / 2, H / 2 + 2); }, 320, 48, 4.4, 0.62, x, y, 3.3 + lift(`${name[0]}${name.slice(1, -5).toLowerCase()} Residence Hall`, x, y), dir);
      // The practice hall roof: two long slopes over a pale gable at each end.
      { const x = 331.6, y = 332, up = 10, half = 32.2, run = Math.hypot(up, half), tilt = Math.atan2(up, half); k.add([[rod(1, 1, 1, 3), '#e1e2e0', at(0, 13.2 + up / 3, 0, -Math.PI / 2, 0, 0, half / 0.866, 125, up / 1.5)], ...[-1, 1].map((s) => [box(run + 0.4, 0.25, 126.4), '#c9cbca', at((s * half) / 2, 13.3 + up / 2, 0, 0, 0, -s * tilt)])], x, y, 0, lift('Hawks Championship Center', x, y)); }
      // Champions Club balconies: one red post with a spreading foot at each corner, and grey pipe rails between it and the walls.
      for (const [y, s] of [[507.2, 1], [553.5, -1]]) { const rail = '#8d9293', p = [[box(0.28, 3.5, 0.28), '#613a35', at(0, 5.55, 0)], [box(0.62, 0.8, 0.62), '#57352f', at(0, 4.15, 0)], [box(0.42, 0.5, 0.42), '#613a35', at(0, 4.75, 0)]]; for (const z of [4.1, 4.4, 4.7, 4.92]) p.push([box(0.05, 0.05, 8.6), rail, at(0, z, 4.4 * s)], [box(4.8, 0.05, 0.05), rail, at(-2.5, z, 0)]); for (const o of [1.7, 3.4, 5.1, 6.8, 8.6]) p.push([box(0.06, 1.1, 0.06), rail, at(0, 4.4, o * s)]); for (const o of [1.7, 3.3, 4.9]) p.push([box(0.06, 1.1, 0.06), rail, at(-o, 4.4, 0)]); k.add(p, 116.85, y - s * 0.15, 0, lift('Nebraska Champions Club', 116.85, y)); }
      // Whittier's brick block and chimney, far off beyond the park.
      k.add([[box(62, 18, 60), '#a8634b', at(0, 9, 0)], [box(63, 0.8, 61), '#d8ccb2', at(0, 17.6, 0)], ...[4, 9, 14].map((y) => [box(0.3, 2.2, 54), '#3d4a52', at(-31.1, y, 0)]), [rod(1.3, 1.7, 30, 8), '#c79a74', at(-18, 15, -26)]], 1619, 448);
    },
  });
})((globalThis.SC = globalThis.SC || {}));
