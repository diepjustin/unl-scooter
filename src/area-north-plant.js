// 14th Street beside the tennis courts: the white cooling tower on the walk, its fenced yard, and the brick Utility Plant with its tall arched window.
(function (SC) {
  'use strict';
  const PLANT = 'Utility Plant', BRICK = '#92493a', DEEP = '#6f4a40', STONE = '#cbbfa8', WHITE = '#e6e7e4', SEAM = '#9ea2a4', BASE = '#565a5d', GREY = '#aeb2b3';
  // The cooling tower: west, north, east and south faces, its height, and the four fans on its roof.
  const T = { x0: 609, y0: 297.7, x1: 616.8, y1: 327.4, h: 11.8 }, FANS = [301.4, 308.8, 316.2, 323.6];
  // White service sheds behind the fence: middle, size, height, roof pitch.
  const SHEDS = [[604.4, 281.6, 9, 5.6, 3.1, 0.35], [585.6, 283.4, 22, 6.4, 4.5, 0], [553, 283.6, 9, 4.4, 3, 0.3]];
  const LIGHTS = [[638.7, 193.2], [638.7, 231], [689.6, 231], [689.6, 156.8]];

  SC.area({
    map: 'city',
    change(map, t) {
      for (const [x, y, w, d] of SHEDS) { const a = [x - w / 2, y - d / 2], b = [x + w / 2, y + d / 2]; t.solidLine(a, [b[0], a[1]], 0.4); t.solidLine([b[0], a[1]], b, 0.4); t.solidLine(b, [a[0], b[1]], 0.4); t.solidLine([a[0], b[1]], a, 0.4); }
      for (const [x, y] of LIGHTS) t.solid(x, y, 0.25);
      for (const x of [697.4, 711.1]) for (const v of [-4.6, 4.6]) t.solid(x + v, 215, 0.12);
      // The plant's front walk and steps, clipped evergreens under the big window, and the marked drive beside the tower.
      t.ground('paved', [[605.5, 344.2], [616.8, 344.2], [616.8, 347.4], [605.5, 347.4]]); t.ground('paved', [[606, 328], [616.8, 328], [616.8, 333.4], [605.6, 333.4]]);
      t.noTrees(605, 328, 617, 353); for (const y of [342.6, 340.9]) t.tree(607, y, 'spruce', 0.55, 3.4); t.solidLine([606.4, 344], [606.4, 347.6], 0.5); t.row([[606.6, 336], [606.6, 339.6]], 'shrub', 0.4, 0.5, 1.2); t.row([[613.4, 354.4], [613.4, 364.4]], 'shrub', 0.45, 0.5, 1.5);
    },

    looks() {
      const F = SC.FACADES, W = SC.WALL, sheet = SC.sheet, brick = W.brick(BRICK, '#9b8474'), LIT = ['#8fa3ab', '#465760', '#222c31'];
      // An arched window in metres, with a brick arch over it.
      const arch = (c, X, Y, x, y, w, h, o) => { W.rect(c, DEEP, (x - 0.35) * X, 256 - (y + h - w / 2) * Y, 0.2 * X, (h - w / 2) * Y); W.win(c, x * X, 256 - (y + h) * Y, w * X, h * Y, { arch: true, edge: 2, glass: LIT, ...o }); };
      Object.assign(F, {
        plant_tower: sheet(5.94, T.h, W.smooth(WHITE, 0), WHITE, ({ R }) => { for (let y = 1.2; y < T.h; y += 0.36) R('#d5d8d6', 0, y, 5.94, 0.05); R(BASE, 0, 0, 5.94, 1.12); R('#46494c', 0, 1.08, 5.94, 0.05); R(SEAM, 0, 1.12, 0.12, T.h); R(SEAM, 5.82, 1.12, 0.12, T.h); }),
        // The boiler house front: one huge arched window with red bars, three slots over it and small basement windows.
        plant_tall: sheet(11, 14.6, brick, BRICK, ({ c, R, G }) => { const X = 256 / 11, Y = 256 / 14.6; for (const x of [1.2, 9.7]) R(DEEP, x, 0, 0.14, 14); arch(c, X, Y, 3, 2.5, 4.3, 7.6, { c: 3, r: 4, frame: '#b4857f' }); R('#b4857f', 3, 5, 4.3, 0.18); R('#b4857f', 3, 7.4, 4.3, 0.18); for (const x of [4, 4.95, 5.9]) { G(x, 11, 0.42, 1.7, 1, 2, { frame: '#cfcabf' }); G(x - 0.35, 0.5, 0.75, 0.9, 1, 1); } }),
        plant_low: sheet(10.8, 10.4, brick, BRICK, ({ c, R, G }) => { const X = 256 / 10.8, Y = 256 / 10.4; for (const x of [2, 6, 6.35]) R(DEEP, x, 0, 0.14, 10); R(STONE, 2.9, 4.5, 2.4, 0.3); arch(c, X, Y, 3.7, 5, 0.8, 3.2, { c: 1, r: 3, frame: '#54504a' }); arch(c, X, Y, 3.2, 1, 1.8, 3, { c: 2, r: 2, frame: '#2b2d2f' }); G(7.1, 3, 1.9, 1.1, 2, 1); G(7.1, 0.6, 0.8, 0.9); G(8.2, 0.6, 0.8, 0.9); }),
        // The low wing on the walk: pale blocks at its shoulders, an arched window over a white panel, and three small stone squares.
        plant_wing: sheet(12.3, 6.9, brick, BRICK, ({ c, R }) => { const X = 256 / 12.3, Y = 256 / 6.9; for (const x of [0, 9.9]) R('#d9d5cb', x, 4.7, 2.4, 0.6); R('#e2dfd6', 4.2, 0.2, 3.9, 1.6); arch(c, X, Y, 4.2, 1.8, 3.9, 3.7, { c: 4, r: 4, frame: '#e4e3dd' }); R('#e2dfd6', 4.2, 3.1, 3.9, 0.45); for (const x of [5.2, 6, 6.8]) R(STONE, x, 5.95, 0.36, 0.36); }),
        plant_side: sheet(6.8, 6.9, brick, BRICK, ({ R, G }) => { R('#d9d5cb', 0, 4.7, 6.8, 0.5); G(1.1, 1.2, 1.6, 3.4, 2, 3, { frame: '#d6d3ca' }); G(3.9, 2.9, 1.8, 1.8, 2, 1); R('#8b97a3', 3.9, 0, 1.8, 2.6); }),
        plant_south: sheet(7, 6.9, brick, BRICK, ({ R, G }) => { R('#d9d5cb', 0, 4.7, 7, 0.5); G(0.7, 5.25, 3, 1, 4, 1, { frame: '#d6d3ca' }); R('#8b8f90', 1, 3.2, 1.05, 1.45); G(2.4, 3.3, 1.3, 1.3, 2, 1, { frame: '#d6d3ca' }); R('#7f8587', 1.2, 0, 1.1, 2.15); G(3, 0.9, 1.4, 1.2, 2, 1, { frame: '#d6d3ca' }); }),
        plant_plain: sheet(8, 4, brick, BRICK, () => {}, false),
        // The yard side: pairs of tall arched windows between flat brick piers.
        plant_bay: sheet(9, 13.4, brick, BRICK, ({ c, R, G }) => { const X = 256 / 9, Y = 256 / 13.4; for (const x of [0, 8.6]) R(DEEP, x, 0, 0.4, 13); for (const x of [1.7, 5.4]) { arch(c, X, Y, x, 4.4, 1.9, 4.6, { c: 2, r: 5, frame: '#c4c0b4' }); G(x + 0.6, 10.4, 0.7, 1.3, 1, 1); } }),
      });
      const zone = (at, k, h, o) => ({ at, k, h, trim: null, rf: '#7f7c74', ...o }), P = SC.LOOKS_MORE[PLANT];
      SC.LOOKS_MORE[PLANT] = { ...P, k: 'plant_plain', h: 10.6, tint: 1, trim: '#8c7c69', sides: { n: ['plant_bay', 0, 1] }, zones: [...P.zones,
        zone([543, 353.2, 605.5, 367], 'north_red', 8.7, { trim: '#8f4236', rf: '#8d8a82' }), zone([605.5, 353.2, 613, 367], 'plant_wing', 6.9, { sides: { n: ['plant_side', 0, 1], e: ['plant_wing', 0, 1], s: ['plant_south', 0, 1] } }),
        zone([594, 342.4, 606, 353.2], 'plant_plain', 10.4, { sides: { e: ['plant_low', 0, 1] } }), zone([590, 320, 606, 342.4], 'plant_plain', 14.6, { sides: { e: ['plant_tall', 0, 1] } })] };
      // The utility vault north of Avery Avenue is plain tan concrete.
      F.plant_vault = sheet(6, 3, W.smooth('#b0a18a', 0), '#b0a18a', ({ R }) => { R('#978970', 0, 0, 0.06, 3); R('#7d8078', 2, 0, 1.2, 2.2); R('#6d706a', 4, 1.5, 0.9, 0.7); });
      SC.LOOKS_AT.city.push([572, 241, { k: 'plant_vault', h: 2.9, trim: '#a3957d', rf: '#a9a497' }], [613, 312, { k: 'plant_tower', h: T.h, trim: null, rf: '#b9bcbb' }]);
    },

    build(k) {
      const at = SC.at, { box, rod } = k, h = k.land.height, floor = SC.baseOf(k), find = (x, y) => k.map.buildings.find((b) => { const q = SC.bounds(b.o); return x > q[0] && x < q[2] && y > q[1] && y < q[3]; }), tb = floor(find(613, 312)), pb = floor(k.map.buildings.find((b) => b.n === PLANT));
      // Tower: a grey cap, four flared fan stacks, lightning rods, corner flashing, and pipes with a ladder up the north face.
      const cx = (T.x0 + T.x1) / 2, cy = (T.y0 + T.y1) / 2, up = tb - h(cx, cy), p = [], w = T.x1 - T.x0, d = T.y1 - T.y0;
      for (const s of [-1, 1]) { p.push([box(w + 0.2, 0.16, 0.14), SEAM, at(0, T.h + 0.02, (s * d) / 2)], [box(0.14, 0.16, d + 0.2), SEAM, at((s * w) / 2, T.h + 0.02, 0)]); for (const q of [-1, 1]) p.push([box(0.2, T.h - 1, 0.2), SEAM, at((s * w) / 2, T.h / 2 + 0.55, (q * d) / 2)]); }
      for (const y of FANS) p.push([rod(2.75, 2.25, 2.1, 20), '#c3c6c3', at(0, T.h + 1, y - cy)], [rod(2.8, 2.8, 0.14, 20), '#a7abaa', at(0, T.h + 2.05, y - cy)], [rod(2.45, 2.45, 0.04, 16), '#34383a', at(0, T.h + 2.1, y - cy)], [rod(0.02, 0.03, 2.6, 4), GREY, at(w / 2 - 0.2, T.h + 1.3, y - cy + 3.6)]);
      for (const x of [-1.5, -1.1]) p.push([rod(0.15, 0.15, 9.6, 8), GREY, at(x, 5.6, -d / 2 - 0.45)]); for (const y of [2.6, 4.9, 7.2, 9.5]) p.push([box(2, 0.12, 0.12), '#6b7073', at(-1.2, y, -d / 2 - 0.22)]);
      for (const x of [1.4, 1.9]) p.push([box(0.05, T.h + 0.8, 0.05), '#7b8083', at(x, T.h / 2 + 0.6, -d / 2 - 0.2)]); for (let y = 0.6; y < T.h; y += 0.4) p.push([box(0.5, 0.035, 0.035), '#7b8083', at(1.65, y, -d / 2 - 0.2)]);
      k.add(p, cx, cy, 0, up);
      // Sheds: seamed white metal, a shallow roof, plain doors, vents and white posts to guard them.
      for (const [x, y, w, d, H, rise] of SHEDS) {
        const q = [[box(w, H, d), WHITE, at(0, H / 2 + 0.25, 0)], [box(w - 0.3, 0.5, d - 0.3), '#6f7374', at(0, 0.1, 0)], [box(w + 0.2, 0.12, d + 0.2), '#cfd2d0', at(0, H + 0.3, 0)]];
        if (rise) q.push([rod(1, 1, w + 0.2, 3), '#dcdedb', at(0, H + 0.3 + rise / 3, 0, 0, 0, Math.PI / 2, rise / 1.5, 1, d / 1.732)]);
        for (let i = 1; i < w / 1.2; i++) for (const s of [-1, 1]) q.push([box(0.04, H - 0.1, 0.03), '#c9ccca', at(i * 1.2 - w / 2, H / 2 + 0.25, (s * d) / 2)]);
        q.push([box(1.1, 2.1, 0.06), '#c2c6c6', at(-w * 0.28, 1.35, -d / 2 - 0.02)], [box(0.9, 0.7, 0.08), '#8d9294', at(w * 0.2, H - 0.7, -d / 2 - 0.02)], [box(0.06, 2.1, 1.1), '#c2c6c6', at(w / 2 + 0.02, 1.35, d * 0.15)], [box(0.3, 0.6, 0.9), '#9a9fa1', at(w / 2 + 0.12, 1.9, -d * 0.24)]);
        for (let i = 0; i < 3; i++) q.push([rod(0.11, 0.11, 1.1, 8), '#d9dad6', at((i - 1) * w * 0.36, 0.55, -d / 2 - 1.3)]); k.add(q, x, y);
      }
      // Plant: stone caps along each roof line, the entry steps with black rails, a white flue and the round brick stack behind it.
      const cap = (line, top, tall = 0.36) => SC.coping(k, pb, line, top, STONE, null, tall); cap([[601.7, 327.9], [605.6, 331.4], [605.55, 342.4]], 14.6); cap([[605.55, 342.6], [605.5, 353.2]], 10.4); cap([[605.6, 353.2], [612.3, 353.2], [612.2, 365.5]], 6.9, 0.3);
      { const u = pb - h(606.4, 345.8), s = [], n = 5, top = u + 1; for (let i = 0; i < n; i++) s.push([box(2.3 - i * 0.4, top / n + 0.05, 2.6), i % 2 ? '#c3bdb0' : '#b7b1a4', at((2.3 - i * 0.4) / 2, (top / n) * (i + 0.5), 0)]); for (const z of [-1.2, 1.2]) s.push([box(2.4, 0.05, 0.05), '#1d1f21', at(1.2, top / 2 + 0.95, z, 0, 0, -Math.atan2(top, 2.3))], [box(0.05, 0.95, 0.05), '#1d1f21', at(2.2, 0.5, z)], [box(0.05, 0.95, 0.05), '#1d1f21', at(0.3, top + 0.4, z)]); k.add(s, 605.55, 345.3); }
      k.add([[rod(0.75, 0.75, 4.6, 14), '#d5d3cb', at(0, 16.6, 0)], [rod(0.92, 0.86, 0.5, 14), '#c4b7a4', at(0, 18.8, 0)], [rod(1.4, 1.4, 1.6, 14), '#7d5144', at(-3.4, 15.2, 5)], [rod(1.5, 1.5, 0.2, 14), STONE, at(-3.4, 16, 5)]], 600, 336, 0, pb - h(600, 336));
      // Nets on the two sand courts.
      for (const x of [697.4, 711.1]) k.add([[box(9, 0.07, 0.03), '#e9e7df', at(0, 2.38, 0)], ...[1.52, 1.74, 1.95, 2.16].map((y) => [box(9, 0.025, 0.02), '#4f5452', at(0, y, 0)]), ...[-4.6, 4.6].map((v) => [rod(0.06, 0.06, 2.55, 8), '#8b9092', at(v, 1.25, 0)])], x, 215);
      // Court floodlights: a tall grey pole with lamps on two short arms.
      const pole = [[rod(0.09, 0.15, 12.4, 8), '#8b9092', at(0, 6.2, 0)], [box(0.1, 0.1, 2), '#8b9092', at(0, 12, 0)], [box(0.1, 0.1, 1.4), '#8b9092', at(0, 11.2, 0)]]; for (const [y, z] of [[12, -0.95], [12, 0], [12, 0.95], [11.2, -0.65], [11.2, 0.65]]) pole.push([rod(0.3, 0.13, 0.42, 9), '#6d7274', at(0.22, y - 0.16, z, 0, 0, 0.5)], [rod(0.27, 0.27, 0.03, 9), '#e7e6da', at(0.12, y - 0.36, z, 0, 0, 0.5)]);
      for (const [x, y] of LIGHTS) k.add(pole, x, y, x > 660 ? Math.PI : 0);
    },
  });
})((globalThis.SC = globalThis.SC || {}));
