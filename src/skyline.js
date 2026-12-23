// Buildings past the borders that people know by sight, with their real places, heights and colours.
(function (SC) {
  'use strict';
  const rgb = (hex) => { const c = SC.tint(hex); return [c.r, c.g, c.b]; };
  // [across, down, width, depth, height, wall colour, extra blocks on it: [width share, depth share, from, to, colour], kind of wall from beyond.js]
  const TOWERS = {
    city: [
      [470, 1577, 53, 44, 67, '#3c4248', [[1.02, 0.12, 0, 67, '#d9dbda'], [0.12, 1.02, 0, 67, '#d9dbda'], [0.5, 0.5, 67, 71, '#4a5056']], 1], [483, 1302, 31, 92, 53, '#b9ab95', [[1.08, 1.03, 14, 15, '#a99b86'], [0.5, 0.3, 53, 57, '#a99b86']], 5],
      [-22, 1267, 40, 36, 52, '#d9d2c2', [[1.5, 1.5, 0, 8, '#6a5446'], [0.4, 0.4, 52, 56, '#c9c2b2']], 5], [542, 1529, 30, 43, 60, '#c4bfb2', [[0.6, 0.6, 60, 64, '#b5b0a4']], 2],
      [165, 1407, 30, 40, 46, '#a89c8a', [[1.06, 1.06, 44, 45.4, '#c4b8a4']], 0], [539, 1465, 25, 40, 42, '#a85a40', [[1.02, 1.02, 34, 42.4, '#cdb690'], [1.03, 1.03, 0, 6, '#4a3a34']], 0], [414, 1326, 32, 36, 34, '#b9b1a2', [], 4],
      [480, 1408, 36, 44, 38, '#ddd5c3', [[1.08, 1.08, 37, 38.6, '#e8e2d2']], 4], [229, 1408, 45, 60, 24, '#d5cdbd', [], 3], [469, 1678, 55, 89, 32, '#b7a58e', [[0.4, 0.5, 32, 36, '#a39482']], 2], [709, 1579, 36, 46, 40, '#cfc6b0', [[1.02, 1.02, 40, 42.5, '#3f8f8b']], 4], [694, 1680, 86, 87, 24, '#c2b8a6', [], 2],
      [823, 1306, 81, 91, 23, '#b3aa9b', [[1.05, 1.05, 12, 14, '#a59c8d']], 3], [331, 1302, 98, 97, 15, '#6b4a40', [[1.01, 0.3, 3, 15.6, '#a5623c'], [1.05, 0.12, 4, 6, '#2b2f78']], 3], [599, 1303, 43, 92, 14, '#e2e0d9', [], 1],
      [75, 1088, 68, 50, 32, '#dcdad4', [[1.03, 1.03, 4.3, 4.9, '#8a8078'], [0.05, 1.012, 4.6, 33, '#777b7f'], [1.03, 1.03, 31.4, 33, '#8b8f92'], [0.3, 0.4, 33, 36, '#a9aaa8']], 5], [-20, 985, 60, 45, 20, '#b9a48c', [], 0], [-19, 1056, 39, 88, 16, '#b7ad9c', [], 6],
      [878, -520, 203, 163, 22, '#cfcfcb', [[1.012, 1.012, 19, 23, '#c8202f'], [0.7, 0.7, 23, 26, '#c4c4c0']], 1], [870, -405, 57, 60, 10, '#4a4e53', [], 1], [1349, -637, 91, 146, 12, '#a35a45', [[0.9, 0.95, 12, 16, '#4d5256']], 0], [1423, -839, 76, 85, 22, '#7b7f83', [[0.5, 1.02, 0, 22.4, '#d9d8d2']], 2], [1493, -778, 77, 72, 8, '#b9d0d2', [], 1],
      [-323, 892, 121, 158, 9, '#8a4c3e', [], 6],
    ],
    east: [],
  };
  const swaps = (map) => TOWERS[map.id];
  // Whether the plain map version of a building should be left out.
  SC.known = (map, x, y) => swaps(map).some(([tx, ty, w, d]) => Math.abs(x - tx) < w / 2 + 3 && Math.abs(y - ty) < d / 2 + 3) || (map.id === 'city' && SC.underDeck(x, y));

  SC.buildSkyline = function (map, scene, land, at, wall) {
    const G = globalThis.THREE, A = SC.at, box = (w, h, d) => new G.BoxGeometry(w, h, d), parts = [];
    for (const [x, y, w, d, h, col, more, kind = 4] of swaps(map)) {
      const s = at(x, y), b = land.height(x, y), o = [[x - w / 2, y - d / 2], [x + w / 2, y - d / 2], [x + w / 2, y + d / 2], [x - w / 2, y + d / 2]], c = rgb(col);
      o.forEach((a, i) => { const e = o[(i + 1) % 4]; wall(s.glass, a, e, b, b + h, c, kind, x); wall(s.plain, a, e, b - 5, b, rgb('#8d867a')); });
      s.plain.flat([o], b + h, 9, rgb('#a7a298')); for (const [fw, fd, y0, y1, k] of more) SC.block(s.plain, x, b + y0, y, w * fw, y1 - y0, d * fd, rgb(k));
    }
    // Grain elevators: rows of tall silos with a headhouse over them.
    const silos = (x, y, n, r, h, top, turn) => { const s = at(x, y).plain, b = land.height(x, y) - 3, c = rgb('#dcd9d0'); for (let i = 0; i < n; i++) for (const k of [-1, 1]) { const u = (i - (n - 1) / 2) * r * 2, v = k * r; SC.prism(s, x + u * Math.cos(turn) - v * Math.sin(turn), b, y + u * Math.sin(turn) + v * Math.cos(turn), r, r, h + 3, 10, c); } SC.block(s, x, b + h, y, r * 4, top - h + 3, r * 3.4, rgb('#e4e1d9')); };
    if (map.id === 'east') { silos(-1001, 243, 12, 6, 42, 62, -0.7); silos(-515, -131, 7, 6.5, 36, 60, 0); return; }
    silos(1905, -737, 12, 6, 42, 62, -0.7); silos(2391, -1111, 7, 6.5, 36, 60, 0);
    // Pinnacle Bank Arena: an oval of metal and glass over the brick corners.
    const base = land.height(-323, 892), oval = (r0, r1, h, col, y) => { const g = new G.CylinderGeometry(r1, r0, h, 36); g.scale(1, 1, 1.28); return [g, col, A(-323, base + y + h / 2, 892)]; };
    parts.push(oval(58, 60, 12, '#3f5561', 8), oval(63, 61, 9, '#b9bec0', 19), oval(60, 22, 6, '#c9cdce', 28));
    // Haymarket Park: a low grandstand and its light poles.
    const park = land.height(-449, 309); parts.push([box(90, 9, 22), '#8a6b52', A(-449, park + 4.5, 360)], [box(94, 1, 30), '#b9a992', A(-449, park + 13, 362)], [box(24, 98, 22).scale(1, 0.09, 1), '#8a6b52', A(-405, park + 4.5, 330)]);
    for (const [x, y] of [[-498, 372], [-400, 372], [-385, 300], [-400, 236], [-500, 236], [-515, 300]]) parts.push([box(0.8, 30, 0.8), '#a9aeb1', A(x, park + 15, y)], [box(9, 4, 1), '#c9ced1', A(x, park + 30, y)]);
    parts.push([box(1.6, 110, 1.6), '#b5463c', A(433, land.height(433, -683) + 55, -683)]);
    parts.push([new G.CylinderGeometry(17.5, 17.5, 14, 30), '#eceeec', A(1090, land.height(1090, -170) + 7, -170)]);
    // The telephone company's tower beside the Capitol: white posts leaning out, with teal decks between them.
    const tb = land.height(703, 1561) + 42; for (const i of [-1, 1]) for (const j of [-1, 1]) parts.push([box(1.6, 31, 1.6), '#e6e6e0', A(703 + i * 6.6, tb + 15, 1561 + j * 6.6, j * 0.035, 0, -i * 0.035)]);
    for (let i = 0; i < 5; i++) parts.push([box(12.6 + i * 0.5, 2.6, 12.6 + i * 0.5), '#2f8f8c', A(703, tb + 4 + i * 5.8, 1561)]); parts.push([box(16, 1.2, 16), '#e6e6e0', A(703, tb + 30, 1561)], [box(0.5, 14, 0.5), '#c9ccca', A(703, tb + 37, 1561)]);
    const m = new G.Mesh(SC.fuse(parts), new G.MeshLambertMaterial({ vertexColors: true })); scene.add(m);
  };
})((globalThis.SC = globalThis.SC || {}));
