// The two stands that are still up at Memorial Stadium, as they look from the field: the weathered north bowl under its video board, and the
// east side with its bare benches, two red club decks and the steep upper deck. The south end of the east side is cut off square.
(function (SC) {
  'use strict';
  // The old end blocks of 1923: a pale tan pier with a fluted band, an arched recess and a stepped cap. a to c as in slab, south side out.
  SC.stadiumOldBlock = function (K, a, c, deep, foot, top, name) {
    const { face, slab, PALE } = K; slab(c, a, 0, deep, foot, top, '#938873'); face(name, a, c, foot, top, 0.06);
    [[0.45, 0, 0.7], [0.2, 0.7, 1.3], [-0.5, 1.3, 1.9], [-1.1, 1.9, 2.5]].forEach(([o, y0, y1]) => slab(c, a, -o, deep + o, top + y0, top + y1, PALE, o)); slab(c, a, -0.35, 0, top - 4.2, top - 3.5, '#b9ae99', 0.2);
  };
  SC.stadiumOldSkin = function (K, name, w, H, door) {
    const { skin, concrete, R } = K;
    skin(name, w, H, SC.lite ? 24 : 36, (c) => {
      concrete(c, '#968b76', w, H, 99, 3.1); const r = SC.rng(H), m = w / 2, s = w * 0.31, y = H - 11.6; for (let i = 0; i < 60; i++) R(c, `rgba(62,54,42,${r() * 0.16})`, r() * w, r() ** 2 * H * 0.7, 0.08 + r() * 0.4, 1 + r() * 6);
      for (let x = 1.1; x < w - 1; x += 0.8) { R(c, 'rgba(70,60,46,.3)', x, 4.9, 0.28, 3.6); R(c, 'rgba(255,246,226,.25)', x + 0.28, 4.9, 0.12, 3.6); } R(c, 'rgba(60,52,40,.4)', 0, 4.2, w, 0.25);
      for (const x of [0, w - 0.8]) R(c, '#b7ab95', x, 4.4, 0.8, H); const path = (e) => { c.beginPath(); c.moveTo(m - s - e, H); c.lineTo(m - s - e, y + 1.6); c.quadraticCurveTo(m, y - 1.9 - e * 1.5, m + s + e, y + 1.6); c.lineTo(m + s + e, H); c.closePath(); };
      c.fillStyle = '#c0b49d'; path(0.55); c.fill(); c.fillStyle = 'rgba(60,50,38,.55)'; path(0.12); c.fill(); const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#6a604f'); g.addColorStop(0.35, '#877c69'); g.addColorStop(1, '#938873'); c.fillStyle = g; path(0); c.fill();
      door(c, m, s, H);
    });
  };

  SC.stadiumStands = function (K) {
    const { k, skin, soup, R, concrete, hex, U4, ONE, face, slab, box, beam, put, post, split, off, each, bigN, frame, mix, lerp, EAST, GE, GN, PALE, RED, strip, lay, steps, screen } = K, { FY } = SC.STADIUM, at = SC.at, P = () => soup('plain');
    // Rows of benches, 80 cm apart, with years of dirt on them.
    const rows = (c, w, H, bench, gap, seed, step = 0.8) => { R(c, gap, 0, 0, w, H); for (let y = 0; y < H; y += step) { R(c, bench, 0, y, w, step * 0.5); R(c, 'rgba(255,255,250,.14)', 0, y, w, step * 0.14); } const r = SC.rng(seed); for (let i = 0; i < w * H * 0.35; i++) R(c, r() < 0.6 ? 'rgba(70,56,40,.07)' : 'rgba(240,236,226,.07)', r() * w, r() * H, 1 + r() * 4, 0.3 + r() * 1.6); };
    const RAIL = '#a63a42', line = (c, w, pts) => { c.lineJoin = 'round'; for (const [col, q] of [['#a39b8c', w * 2.1], [RAIL, w]]) { c.strokeStyle = col; c.lineWidth = q; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } };

    // North: grey-tan benches. The aisles fan out as they climb, and the two in the middle meet in a V at the walk half way up.
    const H = 64, MID = [228, 297], C = 262.5, up = (t) => H * (1 - t), DOORS = [[-28, 0.48, 1], [-11.6, 0.48, 1], [11.6, 0.48, 1], [28, 0.48, 1], [-31, 0.33], [-16.5, 0.33], [0, 0.33], [16.5, 0.33], [31, 0.33], [-15, 0.1], [15, 0.1]];
    skin('nmid', MID[1] - MID[0], H, SC.lite ? 8 : 12, (c, w) => {
      rows(c, w, H, '#8f8779', '#645d52', 61); const X = (u) => u + C - MID[0]; for (const t of [0.8, 0.46]) { R(c, '#a69e8f', 0, up(t) - 0.5, w, 1); R(c, RAIL, 0, up(t) - 0.6, w, 0.24); }
      for (const s of [-1, 1]) { line(c, 0.6, [[X(s * 40), 0], [X(s * 26), H]]); line(c, 0.6, [[X(s * 30), 0], [X(s * 14), H]]); line(c, 0.6, [[X(s * 18.5), 0], [X(s * 1.6), H]]); line(c, 0.6, [[X(s * 7), 0], [X(s * 7), up(0.8)], [X(0), up(0.47)]]); }
      for (const [u, t] of DOORS) { c.fillStyle = '#b5aa96'; c.beginPath(); c.moveTo(X(u) - 2.6, up(t) + 2.4); c.lineTo(X(u) + 2.6, up(t) + 2.4); c.lineTo(X(u) + 1.7, up(t) - 1.8); c.lineTo(X(u) - 1.7, up(t) - 1.8); c.fill(); R(c, '#2a2622', X(u) - 1, up(t) - 0.6, 2, 2.4); }
    }, { dull: true });
    skin('nbend', 14, H, SC.lite ? 8 : 12, (c, w) => { rows(c, w, H, '#8f8779', '#645d52', 62); for (const t of [0.8, 0.46]) { R(c, '#a69e8f', 0, up(t) - 0.5, w, 1); R(c, RAIL, 0, up(t) - 0.6, w, 0.24); } line(c, 0.6, [[7, 0], [7, H]]); }, { dull: true, tile: true });
    const bowl = [[180, 500, 38], [186, 482, 38], [208, 463, 38], [228, 470, 38], [262, 470, 38], [297, 470, 38], [309, 464, 38], [332, 484, 38], [342, 506, 38]];
    each(bowl, (a, c) => {
      const q = (p) => [SC.clamp(p[0], 223, 294), 9.6, SC.clamp(p[1], 527, 647)], [A, B] = [q(a), q(c)], L = Math.hypot(c[0] - a[0], c[1] - a[1]), D = Math.hypot(A[0] - a[0], A[2] - a[1]), m = Math.atan2(c[1] + a[1] - 1174, c[0] + a[0] - 516), mid = a[0] >= 228 && c[0] <= 297, hi = (p, y = 0) => [p[0], p[2] - y, p[1]], n = Math.max(1, Math.round(L / 14)), u = (x) => (x - MID[0]) / (MID[1] - MID[0]);
      SC.stadiumCarve(soup(mid ? 'nmid' : 'nbend'), 0.4, A, B, hi(c), hi(a), [-Math.cos(m) * 0.45, 0.9, -Math.sin(m) * 0.45], mid ? [[u(A[0]), 0], [u(B[0]), 0], [u(c[0]), 1], [u(a[0]), 1]] : [[0, 0.002], [n, 0.002], [n, 0.998], [0, 0.998]], ONE);
      SC.stadiumCarve(soup('soffit'), 0.05, [A[0], 9, A[2]], [B[0], 9, B[2]], hi(c, 0.6), hi(a, 0.6), [Math.cos(m) * 0.45, -0.9, Math.sin(m) * 0.45], [[0, 0], [L / 13, 0], [L / 13, D / 26], [0, D / 26]], ONE);
    });
    // The mouths of the stairs: concrete cheeks round a dark opening. The upper ones are trimmed in red.
    for (const [u, t, red] of DOORS) { const x = C + u, y = 9.6 + 28.4 * t, z = 527 - 57 * t; if (t < 0.2 && u > 0) continue; put([[k.box(2, 1.7, 0.2), '#1f1d1b', at(x, y + 0.75, z - 0.6)], ...[-1.15, 1.15].map((d) => [k.box(0.3, 1.1, 3.2), red ? '#a93a43' : '#b5aa96', at(x + d, y + 0.75, z + 0.3)]), [k.box(2.6, 0.24, 2.4), '#b9ae9a', at(x, y + 1.7, z - 1.4)], ...(red ? [[k.box(2.6, 0.34, 0.12), '#b03a44', at(x, y + 1.7, z - 0.16)]] : [])]); }
    // The wall round the field is black with red pads.
    for (const [x0, x1] of [[223, 283.7], [291.7, 295]]) { box(x0, 526, x1, 526.5, FY - 1, FY + 2, '#232527'); box(x0, 525.9, x1, 526.56, FY + 1.85, FY + 2.05, '#9b2d38'); } for (const x of [229, 236, 250, 257, 272]) box(x, 526, x + 2.2, 526.56, FY, FY + 1.7, '#9b2d38');

    // On top: a tan block with a band of pale green glass between two capped towers, and the board with its red N under a thin arch.
    box(226, 474, 299, 474.6, 34, GN + 41, '#bdb29d'); skin('nglass', 9, 3.2, 28, (c, w, h) => { R(c, '#a7cbbb', 0, 0, w, h); for (let x = 0; x < w; x += 1.5) { R(c, 'rgba(60,96,86,.22)', x + 0.1, 1.1, 1.3, 2); R(c, '#dfe6e0', x, 0, 0.1, h); } R(c, '#dfe6e0', 0, 1, w, 0.1); }, { tile: true });
    face('nglass', [294, 474.7], [231, 474.7], GN + 35.6, GN + 38.8, 0, [[7, 0], [0, 0], [0, 1], [7, 1]]); box(226, 474.4, 299, 475.1, GN + 39.4, GN + 40, PALE);
    for (const x of [228.6, 296.4]) { box(x - 3.1, 469.4, x + 3.1, 475.2, 36, GN + 43.4, '#c2b7a2'); box(x - 3.3, 469.2, x + 3.3, 475.4, GN + 43.4, GN + 43.9, PALE); box(x - 2.7, 469.8, x + 2.7, 474.8, GN + 43.9, GN + 44.7, '#b9b1a2'); box(x - 1.8, 470.7, x + 1.8, 473.9, GN + 44.7, GN + 45.3, '#b0a99c'); }
    const B = GN + 41, WH = '#d9d9d3', BLK = '#191b1d'; box(241.5, 466.2, 283.5, 467, B, B + 11, WH); box(245, 466.9, 280, 467.3, B + 0.5, B + 10.5, BLK); for (const x of [242, 280.7]) box(x, 466.9, x + 2.3, 467.3, B + 3, B + 10.5, BLK); box(247.6, 466.2, 277.4, 467.2, B + 11.2, B + 15, BLK); box(247.6, 466.2, 277.4, 467, B + 15, B + 15.2, WH);
    bigN(7.4, C, 467.6, B + 15, Math.PI / 2);
    { let last = null; for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI, p = [C - Math.cos(a) * 13.4, B + 13.8 + Math.sin(a) * 6.4, 466], q = [C - Math.cos(a) * 12.6, B + 13.8 + Math.sin(a) * 5.5, 466]; if (last) { beam(last[0], p, 0.2, 0.2, '#c9cbcb'); beam(last[1], q, 0.14, 0.14, '#c9cbcb'); } if (i % 2) beam(p, q, 0.1, 0.1, '#c9cbcb'); last = [p, q]; } for (const s of [-6.4, 6.4]) post(C + s, 466, B + 13.8, B + 18.8, 0.13, '#c9cbcb', 5); } for (const x of [236, 243, 282, 289]) post(x, 472, GN + 40, GN + (x > 240 && x < 285 ? 58 : 54), 0.08, '#c9cccb', 5);
    each([[223, 527], [180, 500]], (a, c) => P().quad([a[0], 6, a[1]], [c[0], 6, c[1]], [c[0], 38, c[1]], [a[0], 9.6, a[1]], [-0.5, 0, 1], U4, hex('#9a9180'))); P().quad([294, 6, 527], [342, 6, 506], [342, 38, 506], [294, 9.6, 527], [0.4, 0, 1], U4, hex('#9a9180'));

    // East. s runs from the field (0) to the top row (1), i along the stand from north to south.
    skin('metal', 12, 24, 20, (c, w, h) => { rows(c, w, h, '#a3a7a9', '#63676a', 63); for (const x of [0, 6]) { R(c, '#a8a8a2', x, 0, 0.9, h); for (let y = 0; y < h; y += 0.4) R(c, 'rgba(60,60,60,.3)', x, y, 0.9, 0.08); R(c, RAIL, x + 0.36, 0, 0.2, h); } }, { dull: true, tile: true });
    skin('club', 12, 24, 20, (c, w, h) => { R(c, '#6d1a22', 0, 0, w, h); for (let y = 0; y < h; y += 0.9) for (let x = 0.7; x < w; x += 0.6) R(c, '#b52d3a', x, y, 0.52, 0.56); R(c, '#8d8780', 0, 0, 0.7, h); }, { dull: true, tile: true });
    skin('bar', 14, 3.4, 24, (c, w, h) => { R(c, '#2c2e2f', 0, 0, w, h); const r = SC.rng(64); for (let x = 0; x < w; x += 2) { R(c, r() < 0.3 ? '#8d8163' : r() < 0.6 ? '#66757d' : '#4a565d', x + 0.2, 0.5, 1.6, 2.3); R(c, 'rgba(220,226,228,.2)', x + 0.3, 0.6, 0.4, 2.1); } for (let x = 0; x < w; x += 4.66) R(c, '#c9c2b2', x, 0, 0.34, h); R(c, '#c9c2b2', 0, 0, w, 0.35); R(c, '#dcd8cc', 0, h - 0.6, w, 0.6); }, { dull: true, tile: true });
    skin('press', 24, 3.1, 24, (c, w, h) => { R(c, '#d8d5cb', 0, 0, w, h); R(c, '#2a3035', 0, 0.35, w, 1.25); for (let x = 0; x < w; x += 1.5) { R(c, x % 4 < 2 ? '#51616b' : '#3c4850', x + 0.25, 0.42, 1.05, 1.1); R(c, '#c8c8c0', x, 0.3, 0.2, 1.35); } R(c, 'rgba(50,46,40,.35)', 0, 1.62, w, 0.1); R(c, RED, 1, 1.95, 7, 0.8); R(c, '#b9283a', 11, 2.1, 9, 0.5); for (let x = 1.6; x < 7.4; x += 0.5) R(c, '#f0ece2', x, 2.15, 0.3, 0.4); for (let x = 11.4; x < 19.6; x += 0.42) R(c, '#efe6de', x, 2.2, 0.24, 0.3); }, { dull: true, tile: true });
    const NE = 14, crest = split(off(EAST, -13), NE), E = (s, i) => { const v = i / NE, f = [295 + 4.5 * Math.sin(Math.PI * v), lerp(527, 649.5, v)]; return mix(f, crest[i], s); }, row = (s) => Array.from({ length: NE + 1 }, (_, i) => E(s, i)), TOP = GE + 46.6, low = (s) => FY + 2 + ((20.6 - FY - 2) * s) / 0.6;
    const seats = (name, s0, s1, y0, y1) => { const a = row(s0), b = row(s1); each(a, (p, q, i) => { const L0 = i * 0.75, D = Math.hypot(b[i][0] - p[0], b[i][1] - p[1], y1 - y0) / 24; soup(name).quad([p[0], y0, p[1]], [q[0], y0, q[1]], [b[i + 1][0], y1, b[i + 1][1]], [b[i][0], y1, b[i][1]], [-0.35, 0.93, 0], [[L0, 0], [L0 + 0.75, 0], [L0 + 0.75, D], [L0, D]], ONE); }); lay(a, b, y0 - 0.7, y1 - 0.7, '#7a7365', -1); };
    const rib = (s, y0, y1, col, name = 'plain', n = 9) => { const p = row(s); if (name === 'plain') strip(name, p, y0, y1, -1, col); else strip(name, p, y0, y1, -1, ONE, [0, n]); };
    seats('metal', 0, 0.6, low(0), low(0.6)); rib(0, FY - 1, FY + 2, '#b3a998'); lay(row(0.045), row(0.062), low(0.045) + 0.16, low(0.062) + 0.16, '#b0303c'); rib(0.045, low(0.045) - 0.3, low(0.045) + 0.17, '#8e2a34'); rib(0.6, 20.4, 24, '#5f5a50');
    seats('club', 0.44, 0.65, 23.4, 30.4); rib(0.439, 22.3, 23.7, '#6f6b63'); rib(0.65, 30.2, 33.4, '', 'bar'); seats('club', 0.62, 0.79, 33, 37.2); rib(0.619, 32, 33.5, '#d5cebf'); rib(0.79, 37, 40.4, '', 'bar');
    rib(0.68, 40.2, 43.3, '', 'press', 6); rib(0.676, 43.2, 45.1, '#c5bba7'); rib(0.673, 43.2, 43.6, '#d7cfbd'); lay(row(0.68), row(0.8), 40.3, 40.3, '#8f8674', -1); lay(row(0.676), row(0.69), 45.1, 45.1, '#b7ae9c'); seats('metal', 0.69, 1, 44.8, TOP); rib(1, TOP - 0.2, TOP + 0.9, '#a9aeb0');
    for (let i = 0; i < NE; i++) { // stair mouths: two rows in the lower benches, one along the front of the upper deck
      const e = (s) => mix(E(s, i), E(s, i + 1), 0.5), mouth = (s, y, w, h) => { const p = e(s); box(p[0] - 1.5, p[1] - w, p[0] + 1.5, p[1] + w, y - 1, y + h, '#a9a294'); box(p[0] - 1.62, p[1] - w + 0.3, p[0] - 1.5, p[1] + w - 0.3, y - 0.8, y + h - 0.3, '#2b2a28'); };
      if (i % 2) mouth(0.21, low(0.21), 1.2, 1.1); else mouth(0.42, low(0.42), 1.2, 1.1); { const p = e(0.735); box(p[0] - 1.4, p[1] - 1.5, p[0] + 1.4, p[1] + 1.5, 45.4, 47.5, '#aaa08e'); box(p[0] + 0.2, p[1] - 0.9, p[0] + 1.45, p[1] + 0.9, 47.4, 47.55, '#3a3732'); } const a = E(0.77, i), b = E(0.63, i); if (i) { post(a[0], a[1], 36, 40.4, 0.38, '#c9c2b2', 6); post(b[0], b[1], 28.6, 32.4, 0.34, '#c9c2b2', 6); }
    }
    // A red fence between the covered field and the walk in front of the benches.
    for (let i = 0; i < 24; i++) { const z = 533 + i * 4.8; put([[k.box(0.08, 0.95, 4.7), i % 5 === 2 ? '#c9c4b8' : '#a63440', at(295.3, FY + 0.55, z + 2.4)], [k.box(0.12, 1.2, 0.12), '#d5d0c4', at(295.3, FY + 0.6, z)]]); }

    // The south end: a stepped wall under the benches, the old end block, a glazed stair, and a tall panelled wall under the upper deck.
    const a = E(0, NE), b = E(1, NE), p = (s) => [lerp(a[0], b[0], s), lerp(a[1], b[1], s) + 0.6], foot = 6.6, blk = (s0, s1, y0, y1, out, col, deep = 0.4) => slab(p(s1), p(s0), -deep, out, y0, y1, col), rake = (s) => lerp(44.4, TOP + 0.4, (s - 0.68) / 0.32);
    steps(p(0.55), p(0), 17, low(0.55) + 0.5, low(0) + 0.6, foot, 1.2, true); blk(0.27, 0.325, 9.2, 12.4, 0.25, '#33332f'); blk(0.255, 0.27, 9.2, 12.8, 0.35, '#c2b8a4'); blk(0.325, 0.34, 9.2, 12.8, 0.35, '#c2b8a4'); blk(0.255, 0.34, 12.6, 13.2, 0.35, '#c2b8a4'); for (const s of [0.36, 0.385]) { const q = p(s); put([[k.ball(0.55, 8), '#7e7a70', at(q[0], 13.4, q[1] + 0.5)]]); }
    SC.stadiumOldSkin(K, 'oldeast', 8, 21.4, (c, m, s, h) => { R(c, '#d9d7ce', m - 1.5, h - 7.4, 3, 2.9); R(c, '#4f5a5c', m - 1.35, h - 7.2, 0.8, 2.6); R(c, '#4f5a5c', m + 0.55, h - 7.2, 0.8, 2.6); R(c, '#c99a3c', m - 0.5, h - 7.2, 1, 2.7); R(c, '#cf6a3c', m - s, h - 5.2, s * 2, 0.7); R(c, '#8c806b', m - s, h - 4.5, s * 2, 4.5); });
    SC.stadiumOldBlock(K, p(0.7), p(0.54), 8, foot, foot + 21.4, 'oldeast');
    { const [m, q] = [p(0.7), p(1)], W = frame(m, q).L, top = TOP + 1, tall = top - foot, X = (s) => ((s - 0.7) / 0.3) * W, Y = (y) => top - y;
      skin('send', W, tall, SC.lite ? 15 : 22, (c, w, h) => {
        concrete(c, '#968b77', w, h, 4.1, 5.3); const r = SC.rng(65), area = (pts) => { c.beginPath(); pts.forEach(([s, y], i) => (i ? c.lineTo(X(s), Y(y)) : c.moveTo(X(s), Y(y)))); c.closePath(); c.fill(); }; for (let i = 0; i < 90; i++) R(c, `rgba(70,60,46,${r() * 0.09})`, r() * w, r() * h, 0.1 + r() * 0.5, 2 + r() * 9);
        R(c, '#a59a86', 0, Y(11.6), w, 5);
        // The stair behind glass, with boards where its doors were.
        const x0 = X(0.722), gw = X(0.85) - x0; R(c, '#c9c6bc', x0 - 0.25, Y(28), gw + 0.5, 15.6); R(c, '#2c3233', x0, Y(27.7), gw, 15.2); for (let j = 0; j < 4; j++) { c.strokeStyle = 'rgba(150,146,132,.5)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(x0 + 0.3, Y(13.4 + j * 3.7)); c.lineTo(x0 + gw - 0.3, Y(15.2 + j * 3.7)); c.lineTo(x0 + 0.3, Y(17.1 + j * 3.7)); c.stroke(); } for (let i = 0; i < 14; i++) R(c, 'rgba(255,232,180,.75)', x0 + r() * gw, Y(13 + r() * 14), 0.2, 0.14);
        for (let i = 0; i <= 4; i++) R(c, '#aeb4b2', x0 + (i * gw) / 4 - 0.05, Y(27.7), 0.1, 15.2); for (let i = 0; i <= 9; i++) R(c, '#aeb4b2', x0, Y(27.7) + i * 1.69, gw, 0.1); R(c, '#9aa3a4', x0, Y(14.6), gw, 2); for (let i = 0; i < 6; i++) R(c, ['#c99f48', '#b98d3a', '#d4ad5c'][i % 3], x0 + (i * gw) / 6, Y(12.4), gw / 6 - 0.04, 5.8);
        // One tall strip: grey panels with three pairs of windows in it.
        const s0 = X(0.905), sw = X(0.955) - s0; R(c, '#9c9da3', s0, Y(43.6), sw, 37); for (let y = 8; y < 43; y += 2.3) R(c, '#c5c6c8', s0, Y(y), sw, 0.1); for (const x of [0, sw - 0.1]) R(c, '#c5c6c8', s0 + x, Y(43.6), 0.1, 37); for (const y of [42.9, 36.4, 29.9]) { R(c, '#dfe0dc', s0, Y(y), sw, 3); for (const e of [0.12, sw / 2 + 0.05]) { R(c, '#2b3338', s0 + e, Y(y) + 0.15, sw / 2 - 0.17, 1.3); R(c, '#2b3338', s0 + e, Y(y) + 1.6, sw / 2 - 0.17, 1.25); } }
        R(c, '#262421', X(0.935), Y(rake(0.95) - 2.6), w, 3.4); R(c, '#8b8d92', X(0.972), Y(9.4), 1, 2.8);
        // Open above the raker, and between the second club deck and the deck over it.
        c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; area([[0.6, 80], [1.1, 80], [1.1, rake(1.1)], [0.6, rake(0.6)]]); area([[0.6, 40.2], [0.852, 40.2], [0.852, 37.2], [0.6, 31.4]]); c.globalCompositeOperation = 'source-over';
      }, { clear: true, dull: true }); face('send', q, m, foot, top);
      for (const [s0, s1, y0, y1, h] of [[0.44, 0.56, 22.8, 26.8, 1.1], [0.62, 0.855, 32, 37.4, 1], [0.665, 1.01, rake(0.665) - 0.3, rake(1.01) - 0.3, 2.3]]) { const c = p(s0), d = p(s1); beam([c[0], y0, c[1]], [d[0], y1, d[1]], 0.8, h, '#c2b8a4'); }
      for (let i = 0; i < 9; i++) { const c = p(0.03 + i * 0.058), d = p(0.088 + i * 0.058); beam([c[0], low(0.03 + i * 0.058) + 2.4, c[1]], [d[0], low(0.088 + i * 0.058) + 2.4, d[1]], 0.06, 0.06, '#7d8385'); }
      // The tower behind it: one long paler panel and a stone foot.
      const n = EAST.length, f = frame(EAST[n - 2], EAST[n - 1]), e = (d, o = 0.5) => [EAST[n - 1][0] - f.n[0] * d + f.u[0] * o, EAST[n - 1][1] - f.n[1] * d + f.u[1] * o]; slab(e(3.4), e(9), -0.6, 0.1, GE + 4, GE + 38, '#afa48e'); slab(e(0.9), e(14.8), -0.7, 0.16, GE - 3, GE + 3.2, '#a69b87'); slab(e(0.9), e(14.8), -0.7, 0.2, GE + 39, GE + 39.6, PALE); }
    screen(318.4, 655.4, 24.6, 5.6, 7, 3.75); screen(327, 521, 27.6, 6, 7.4, 2.35);
  };
})((globalThis.SC = globalThis.SC || {}));
