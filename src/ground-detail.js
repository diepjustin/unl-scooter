// The small things that make ground look walked on: a map of its edges, grass blades near the eye, kerbs, lids, drains and paint.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, phone = () => Math.min(innerWidth, innerHeight) < 600;
  // Calls fn at even steps along a line, with the way it heads.
  const along = (p, step, fn) => { let left = step / 2; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], L = Math.hypot(bx - ax, by - ay); if (L < 0.01) continue; while (left < L) { fn(ax + ((bx - ax) * left) / L, ay + ((by - ay) * left) / L, (bx - ax) / L, (by - ay) / L); left += step; } left -= L; } };
  SC.ringOf = (t) => Math.min(3.2, 1.2 + t.r * 0.22 + t.t * 0.7) / 2; // Radius of the bark round a lawn tree.

  // A square of soft noise that repeats: two kinds of blotch, thin cracks, and small spots.
  function noisePicture() {
    const G = T(), N = 512, d = new Uint8Array(N * N * 4), layer = (seed, first) => {
      const out = new Float32Array(N * N); for (let o = 0, cells = first, amp = 1; o < 5; o++, cells *= 2, amp *= 0.56) {
        const r = SC.rng(seed + o), g = Float32Array.from({ length: cells * cells }, r), s = cells / N;
        for (let y = 0; y < N; y++) { const Y = y * s, j = Y | 0, v = Y - j, w = v * v * (3 - 2 * v), a = j * cells, b = ((j + 1) % cells) * cells; for (let x = 0; x < N; x++) { const X = x * s, i = X | 0, u = X - i, t = u * u * (3 - 2 * u), k = (i + 1) % cells, p = g[a + i] + (g[a + k] - g[a + i]) * t, q = g[b + i] + (g[b + k] - g[b + i]) * t; out[y * N + x] += (p + (q - p) * w) * amp; } }
      }
      let m = 0, q = 0; for (const v of out) m += v; m /= out.length; for (const v of out) q += (v - m) ** 2; q = Math.sqrt(q / out.length); return out.map((v) => SC.clamp(127 + ((v - m) / q) * 52, 0, 255));
    };
    const r1 = layer(101, 6), g1 = layer(211, 9), c = document.createElement('canvas'); c.width = c.height = N; const x = SC.brush(c), r = SC.rng(77); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.lineCap = 'round';
    // Cracks wander about one heading, fork, and stop. None closes on itself, and none meets another.
    const taken = [], crack = (px, py, way, n, wide) => {
      const p = [[px, py]], forks = []; let a = way; for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.9 + (way - a) * 0.22; px += Math.cos(a) * 9; py += Math.sin(a) * 9; p.push([px, py]); if (wide > 1 && i > 6 && r() < 0.07) forks.push([px, py, way + (r() < 0.5 ? 0.9 : -0.9), (n * 0.25) | 0, 0.9]); }
      const wrap = (d) => Math.abs(d - Math.round(d / N) * N); if (wide > 1 && p.some(([u, v]) => taken.some(([s, t]) => Math.hypot(wrap(u - s), wrap(v - t)) < 40))) return false; taken.push(...p);
      x.strokeStyle = '#f00'; x.lineWidth = wide; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { x.beginPath(); p.forEach(([u, v], i) => (i ? x.lineTo(u + ox, v + oy) : x.moveTo(u + ox, v + oy))); x.stroke(); } for (const q of forks) crack(...q); return true;
    };
    for (let i = 0, tries = 0; i < 6 && tries < 80; tries++) if (crack(r() * N, r() * N, (tries % 2) * 1.57 + (r() - 0.5) * 0.7, 18 + ((r() * 14) | 0), 1.5)) i++;
    // Old gum, drips and rust spots.
    x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 150; i++) { x.fillStyle = `rgba(0,255,0,${0.25 + r() * 0.75})`; x.beginPath(); x.ellipse(r() * N, r() * N, 0.8 + r() * r() * 5, 0.8 + r() * r() * 4, r() * 3, 0, 6.29); x.fill(); }
    const px = x.getImageData(0, 0, N, N).data; for (let i = 0; i < N * N; i++) { d[i * 4] = r1[i]; d[i * 4 + 1] = g1[i]; d[i * 4 + 2] = px[i * 4]; d[i * 4 + 3] = px[i * 4 + 1]; }
    return picture(d, N, N, true);
  }
  function picture(d, w, h, repeat) { const G = T(), t = new G.DataTexture(d, w, h, G.RGBAFormat); t.wrapS = t.wrapT = repeat ? G.RepeatWrapping : G.ClampToEdgeWrapping; t.magFilter = G.LinearFilter; t.minFilter = repeat ? G.LinearMipmapLinearFilter : G.LinearFilter; t.generateMipmaps = !!repeat; t.anisotropy = repeat ? 2 : 1; t.needsUpdate = true; return t; }

  // Fallen leaves lying flat. The alpha of each leaf is its own number, so a shader can show few or many.
  function litterPicture() {
    const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = SC.brush(c), r = SC.rng(12), d = new Uint8Array(N * N * 4), leaf = (px, py, s, a, col) => { x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = col; x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(-s * 0.2, -s * 0.75, s, 0); x.quadraticCurveTo(-s * 0.2, s * 0.75, -s, 0); x.fill(); x.fillRect(s * 0.8, -0.6, s * 0.6, 1.2); x.restore(); };
    const all = Array.from({ length: 210 }, (_, i) => [r() * N, r() * N, 6 + r() * 7, r() * 6.28, i]), tones = [[122, 84, 42], [150, 112, 52], [96, 66, 38], [168, 134, 66], [112, 74, 44], [134, 92, 40], [104, 96, 50]];
    const draw = (col) => { x.clearRect(0, 0, N, N); for (const [px, py, s, a, i] of all) for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) leaf(px + ox, py + oy, s, a, col(i)); return x.getImageData(0, 0, N, N).data; };
    x.fillStyle = '#000'; const id = draw((i) => `rgb(${40 + i},0,0)`); const lin = (v) => Math.pow(v / 255, 2.2) * 255; for (let i = 0; i < N * N; i++) { const o = i * 4, n = id[o + 3] > 128 ? id[o] - 40 : -1, t = tones[(n < 0 ? 0 : n) % 7], v = n < 0 ? 1 : 0.8 + (n % 5) * 0.09; for (let q = 0; q < 3; q++) d[o + q] = Math.min(255, lin(t[q]) * v); d[o + 3] = n < 0 ? 0 : 40 + n; }
    return picture(d, N, N, true);
  }

  // The map the ground shader reads, half a metre to a dot. Red: paved or built on. Green: bark. Blue: under a tree. Alpha: where streets, or walks, meet.
  // Each is blurred, so a value of one half lies on the edge and the rest says how far off it is.
  let sheet = null;
  // A walk that the map cuts into lengths is one walk: joined up, its paving joints run on without a break. Only the drawing uses this.
  function joined(all) {
    const ends = new Map(), count = new Map(), key = (p) => p[0] + ',' + p[1], out = all.map((w) => (w.k === 'path' ? { ...w } : w)), gone = new Set(), now = new Map(), of = (w) => { while (now.has(w)) w = now.get(w); return w; };
    for (const w of out) if (w.k === 'path') { w.p.forEach((p, i) => count.set(key(p), (count.get(key(p)) || 0) + (i && i < w.p.length - 1 ? 2 : 1))); for (const p of [w.p[0], w.p[w.p.length - 1]]) { if (!ends.has(key(p))) ends.set(key(p), []); ends.get(key(p)).push(w); } }
    for (const [k, pair] of ends) { if (pair.length !== 2 || count.get(k) !== 2) continue; const [a, b] = pair.map(of); if (a === b || a.w !== b.w) continue; const p = a.p.slice(), q = b.p.slice(); if (key(p[0]) === k) p.reverse(); if (key(q[0]) !== k) q.reverse(); if (key(p[p.length - 1]) !== k || key(q[0]) !== k) continue; a.p = [...p, ...q.slice(1)]; gone.add(b); now.set(b, a); }
    return out.filter((w) => !gone.has(w));
  }
  // Car parks that are pale concrete and not asphalt, by a point inside each. Checked from above in 2026.
  const PALE = { city: [[942, 142], [815, 505], [650, 120], [1135, 470], [588, 1025], [580, 1080], [600, 1080], [710, 320], [1310, 795], [1110, 810], [662, 1030], [736, 1050], [828, 1056], [660, 377], [215, 190], [1306, -12], [842, 766]], east: [[200, 460], [250, 400], [1008, 480], [997, 590], [1037, 590], [836, 620], [1110, 212], [325, 157], [167, 130], [1355, -250], [1250, -240], [1668, -320], [1250, -312]] };
  // Strips of lawn too thin to mow, left where two walks nearly touch: x, y to x, y, and how wide. Real ones are poured over. The first few in each list finish walks that stopped short of a kerb; then comes the foot of the ramp beside 10th Street.
  const POURED = { city: [[837.8, 1076, 839.7, 1076, 2.8], [734.3, 1113.1, 736.7, 1111.4, 2.8], [156.7, 826, 153.3, 826, 2.8], [899.5, 691.2, 896.2, 691.4, 1.8], [899.6, 610.3, 896.2, 610.3, 2], [1013.6, 653.8, 1016.3, 653.8, 4.4], [157.3, 452.4, 157.3, 457.2, 3.4], [531.7, 366.3, 619.5, 366.3, 0.7], [616.7, 331.6, 616.7, 273.6, 0.7], [732.8, 85.9, 752.8, 91.7, 1.8], [339.2, 991.7, 353.6, 1005.5, 1.3], [831.5, 1257.8, 851.1, 1257.8, 0.9], [798.8, 1257.7, 816.4, 1257.7, 0.8], [1073.9, 573.9, 1091.1, 573.3, 0.8], [321.2, 787.9, 321.2, 772.4, 1.1], [757.2, 92.1, 765.8, 81.9, 0.9], [1003.6, 359.8, 1016.4, 359.8, 0.7], [688.4, 143.3, 688.4, 131.1, 1], [682, 551.6, 692.8, 551.8, 0.9], [324.9, 800.7, 324.9, 791.3, 0.9], [850.1, 1232.3, 859.5, 1232.5, 0.7], [371.9, 1019.4, 372.1, 1010.6, 0.7], [1038.9, 336.1, 1039.1, 327.3, 0.7], [325.1, 779.5, 325.1, 788, 0.7], [838.7, 1232.3, 845.5, 1232.3, 0.7], [818.2, 1232.3, 824.6, 1232.3, 0.8], [798.3, 1232.2, 804.7, 1232.2, 0.7], [747, 581.1, 747, 575.5, 1], [287.4, 436.2, 292.2, 439, 0.9], [827.6, 1108.5, 833.2, 1108.3, 0.9], [1302.9, 541.4, 1307.9, 539.8, 1.2], [133.7, 739.3, 133.7, 734.1, 0.9], [829.1, 1232.3, 834.5, 1232.3, 0.7], [788.6, 1232.2, 794, 1232.2, 0.7], [809, 1232.2, 813.8, 1232.2, 0.7], [540.1, 987.4, 544.4, 987.4, 0.7], [771.5, 1091.7, 771.3, 1087.9, 0.9], [668.4, 551.6, 672.4, 551.6, 0.7], [1220.3, 1050.7, 1220.9, 1047.1, 1], [822.2, 1257.8, 825.8, 1257.8, 0.8], [365.2, 745.3, 368.2, 744.9, 1], [1038.5, 573.2, 1041.5, 573.6, 0.9], [321.2, 799.5, 321.4, 796.5, 1], [699.8, 768.1, 702, 766.5, 1.3], [1022.4, 947.3, 1022.8, 944.7, 1], [902.1, 389.8, 902.5, 387.2, 1], [263, 983.8, 265.8, 983.8, 0.7], [953.6, 543.3, 956, 543.7, 1.1], [894.6, 881, 897, 880.8, 1.1], [191.5, 453.7, 192.9, 452.1, 1.3], [353.1, 853.2, 355.1, 852.6, 1.1], [894.6, 884.5, 896.8, 884.7, 1], [774.2, 1254.5, 776.6, 1254.5, 0.7], [391.6, 1100.2, 393.8, 1100.2, 0.7], [1265.3, 705.3, 1266.9, 704.1, 1.1], [1140.2, 986.4, 1142.2, 986.2, 1], [1023.7, 905.5, 1023.5, 903.5, 1], [873.6, 746.9, 873.6, 748.9, 0.7], [1203.6, 1012.4, 1205.4, 1012, 1], [766.1, 102.6, 765.9, 100.8, 1], [663.8, 624.4, 665.6, 624.4, 1], [690.4, 706.5, 692.2, 706.5, 1], [371.1, 1029.6, 372.9, 1029.6, 1], [1008.6, 467.6, 1008.8, 465.8, 0.9], [679.2, 832.7, 681, 832.7, 0.7], [610.8, 956, 609.8, 955, 1.3], [165.4, 1104.8, 167, 1104.4, 1], [733.4, 1111.5, 735, 1111.5, 0.9], [268.6, 878.9, 270.2, 878.7, 0.9], [903.1, 869.2, 904.9, 869, 0.7], [528.7, 835.8, 528.7, 837.6, 0.7], [1129.1, 204.5, 1128.3, 203.7, 2], [706, 768.2, 707.4, 767.6, 1], [902.5, 375.6, 902.1, 374, 1], [707.6, 726.6, 707.2, 725, 0.9], [639.7, 396.2, 639.3, 394.8, 1], [127.5, 1081.3, 127.1, 1079.9, 0.9], [1138.1, 206.7, 1137.3, 205.7, 1.3], [555, 860.1, 554.4, 858.9, 1.2], [997.2, 543.8, 998.4, 544.2, 1], [657.2, 975.6, 657.6, 974.6, 1.2], [716.3, 664, 717.1, 663.2, 1], [807.2, 806.9, 807.4, 805.7, 0.9], [749.9, 1150, 749.5, 1148.8, 0.9], [559.1, 924.3, 559.9, 924.9, 1.2], [212, 827.9, 213, 827.5, 1], [770.6, 1149.2, 771, 1148.2, 0.9], [638.1, 326.9, 638.5, 325.9, 0.9], [443.2, 945.1, 444.4, 945.1, 0.9], [371.8, 843.9, 372.8, 844.5, 0.8], [639.6, 463, 640.8, 463, 0.7], [1136.8, 177.6, 1136.8, 176.6, 0.9], [645.9, 665.1, 645.9, 664.1, 0.9], [656.5, 977.6, 656.9, 976.6, 0.9], [707.7, 758.5, 708.1, 757.5, 0.9], [309.9, 851.9, 310.9, 852.1, 0.9], [309.4, 743.7, 309.4, 744.7, 0.9], [686.3, 768.3, 687.1, 768.9, 0.8]], east: [[537.6, 683, 540.4, 679.2, 2.8], [1671.4, -257.1, 1667.2, -257.1, 2.8], [1688.3, -99.4, 1693.7, -99.4, 2.8], [846.2, 341.6, 845.1, 340, 2.8], [1047.8, 566.7, 1047.8, 561.3, 2.8], [552.1, 328.9, 550.2, 328.8, 2.8], [706.4, 179, 707.8, 180.4, 2.8], [142.2, 239.5, 142.2, 244.7, 2.8], [314.2, 151.1, 314.1, 154.8, 2.8], [315.8, 146.5, 315.8, 154.5, 0.8], [366.5, 313.7, 413.5, 313.7, 0.7], [637.4, 530.5, 637.4, 515.3, 1], [362.4, 572.5, 362.4, 561.5, 0.9], [619.8, 531.5, 625.4, 531.1, 1], [640.2, 566.5, 640, 561.3, 0.9], [1018, 187, 1016.4, 185.4, 1.3], [286.4, 563.7, 287, 561.7, 1.2], [425.9, 437.5, 426.5, 436.3, 1.5], [1176.4, -277.2, 1177.4, -276.8, 0.9], [454.2, 411, 455.2, 411.4, 0.9], [429.1, 412.1, 428.3, 411.3, 0.9], [1188.8, 637.4, 1189.6, 638, 1.3], [648.5, 362.3, 649.5, 362.7, 0.9], [460.6, 430.1, 461, 429.3, 0.9]] };
  const holds = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
  // The pieces of each service lane that are only the aisle of a car park: inside the lot, or with it on both hands. The rest are drives of their own.
  function aisles(map) {
    const lots = map.areas.filter((a) => a.k === 'parking').map((a) => ({ p: a.p, b: SC.bounds(a.p) })), at = (x, y) => lots.some(({ p, b }) => x > b[0] && y > b[1] && x < b[2] && y < b[3] && holds(p, x, y)), inside = [], drives = [];
    for (const w of map.ways) if (w.k === 'service') for (let i = 1; i < w.p.length; i++) {
      const [a, b] = [w.p[i - 1], w.p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue; const n = Math.ceil(L / 0.5), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, o = w.w / 2 + 0.5, spot = (d) => [a[0] + ux * d, a[1] + uy * d]; let from = 0, was = null;
      for (let s = 0; s <= n; s++) { const [x, y] = spot(((s + 0.5) * L) / n), now = s < n ? at(x, y) || (at(x - uy * o, y + ux * o) && at(x + uy * o, y - ux * o)) : null; if (now !== was) { if (was !== null) (was ? inside : drives).push({ w: w.w, p: [spot((from * L) / n), spot((s * L) / n)] }); from = s; was = now; } }
    }
    return { inside, drives };
  }
  SC.groundMap = function (map, world) {
    const { land } = world, S = phone() ? 1 : 0.5, W = Math.ceil((land.x1 - land.x0) / S), H = Math.ceil((land.y1 - land.y0) / S), c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = SC.brush(c); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.setTransform(1 / S, 0, 0, 1 / S, -land.x0 / S, -land.y0 / S); x.globalCompositeOperation = 'lighter'; x.lineCap = x.lineJoin = 'round';
    const fill = (rings, col) => { x.fillStyle = col; x.beginPath(); for (const r of rings) { r.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); } x.fill('evenodd'); }, line = (p, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); }, dot = (px, py, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(px, py, r, 0, 6.29); x.fill(); };
    const PAVED = new Set(['parking', 'plaza', 'court', 'paved', 'bricks', 'bluestone', 'pebble', 'water']);
    for (const t of world.trees) { dot(t.x, t.y, t.r * 1.5 + 0.8, 'rgba(0,0,255,.4)'); dot(t.x, t.y, t.r * 0.9, 'rgba(0,0,255,.6)'); dot(t.x, t.y, SC.ringOf(t), '#0f0'); }
    for (const a of map.areas) if (PAVED.has(a.k) || (a.k === 'pitch' && a.court)) fill([a.p], '#f00'); else if (a.k === 'mulch') fill([a.p], '#0f0');
    for (const q of world.beds) line(q, 3.4, '#0f0');
    for (const w of map.ways) if (w.k === 'path' || w.k === 'steps') line(w.p, w.w, '#f00'); else if (w.k === 'road' || w.k === 'service') line(w.p, w.w + 0.7, '#f00');
    for (const p of SC.passRings(map)) fill([p], '#f00'); for (const b of map.buildings) fill([b.o, ...b.i], '#f00');
    const U = SC.groundInfo; U.gNoise.value = U.gNoise.value || noisePicture(); U.gLitter.value = U.gLitter.value || litterPicture();
    U.gBox.value = new (T().Vector4)(land.x0, land.y0, 1 / (W * S), 1 / (H * S)); sheet = { c, x, W, H, S, land, map, fill, ways: map.ways }; map.ways = joined(map.ways); U.gMask.value = picture(new Uint8Array(4), 1, 1);
  };
  function finishMap(laid) {
    const { x, W, H, S, land, map } = sheet; map.ways = sheet.ways; x.fillStyle = '#f00'; for (const p of laid) { x.beginPath(); for (let i = 0; i < p.length; i += 9) { x.moveTo(p[i], p[i + 2]); x.lineTo(p[i + 3], p[i + 5]); x.lineTo(p[i + 6], p[i + 8]); x.closePath(); } x.fill(); }
    const d = new Uint8Array(x.getImageData(0, 0, W, H).data.buffer), side = new Uint8Array(W * H), turned = new Uint8Array(W * H);
    // Averages every dot with its neighbours along each row and lays the result on its side, so doing it twice covers both ways.
    const pass = (from, to, n, m, r) => { const k = 2 * r + 1; for (let j = 0, o = 0; j < m; j++, o += n) { let sum = from[o] * (r + 1); for (let i = 1; i <= r; i++) sum += from[o + Math.min(n - 1, i)]; for (let i = 0, t = j; i < n; i++, t += m) { to[t] = sum / k; sum += from[o + (i + r + 1 < n ? i + r + 1 : n - 1)] - from[o + (i > r ? i - r : 0)]; } } };
    const blur = (ch, r, times) => { for (let i = 0, o = ch; i < side.length; i++, o += 4) side[i] = d[o]; for (let t = 0; t < times; t++) { pass(side, turned, W, H, r); pass(turned, side, H, W, r); } for (let i = 0, o = ch; i < side.length; i++, o += 4) d[o] = side[i]; };
    const n = S < 1 ? 1 : 0; if (n) { blur(0, n, 2); blur(1, n, 1); } blur(2, n * 2 + 1, 2);
    for (let i = 3; i < d.length; i += 4) d[i] = 0;
    // Corners: any point that two streets share, where tyre tracks fade out, and any where three walks meet. The rounded fills between walks count as the pad too.
    for (const kinds of [['road', 'service'], ['path']]) { const seen = new Map(), walk = kinds[1] === undefined, more = walk ? 3 : 0.9; for (const w of map.ways) if (kinds.includes(w.k)) w.p.forEach((p, i) => { const k = p[0] + ',' + p[1], s = seen.get(k) || { p, n: 0, w: 0 }; s.n += walk && i && i < w.p.length - 1 ? 2 : 1; s.w = Math.max(s.w, w.w); seen.set(k, s); });
    for (const s of seen.values()) if (s.n > (walk ? 2 : 1)) { const R = (s.w * 0.5 + more) / S, X = (s.p[0] - land.x0) / S, Y = (s.p[1] - land.y0) / S; for (let j = Math.max(0, (Y - R) | 0); j < Math.min(H, Y + R); j++) for (let i = Math.max(0, (X - R) | 0); i < Math.min(W, X + R); i++) { const v = SC.clamp((1 - Math.hypot(i - X, j - Y) / R) * (more < 1 ? 5 : 2.4), 0, 1) * 255, o = (j * W + i) * 4 + 3; if (v > d[o]) d[o] = v; } } }
    // Car parks. Green, which means bark elsewhere, says this is a lot; alpha says it is concrete. Streets and drives that cross a lot are left out.
    const { inside, drives } = aisles(map), lots = map.areas.filter((a) => a.k === 'parking'), wipe = () => { x.fillStyle = '#000'; x.fillRect(land.x0, land.y0, W * S, H * S); }, read = () => x.getImageData(0, 0, W, H).data, lane = (q, more, col) => { x.strokeStyle = col; x.lineWidth = q.w + more; x.beginPath(); x.moveTo(...q.p[0]); x.lineTo(...q.p[1]); x.stroke(); };
    x.globalCompositeOperation = 'source-over'; x.lineCap = 'butt'; wipe(); for (const a of lots) sheet.fill([a.p], '#fff'); x.lineCap = 'round'; for (const w of map.ways) if (w.k === 'road') for (let i = 1; i < w.p.length; i++) lane({ w: w.w, p: [w.p[i - 1], w.p[i]] }, 1.6, '#000');
    x.lineCap = 'butt'; for (const q of drives) lane(q, 0.9, '#000'); x.lineCap = 'round'; for (const q of inside) lane(q, 0.9, '#fff'); for (const a of map.areas) if (a.k === 'mulch' || a.k === 'garden') { sheet.fill([a.p], '#000'); for (let i = 0; i < a.p.length; i++) lane({ w: 2, p: [a.p[i], a.p[(i + 1) % a.p.length]] }, 0, '#000'); }
    const lot = read(); wipe(); const pale = lots.filter((a) => (PALE[map.id] || []).some(([u, v]) => holds(a.p, u, v))); for (const a of pale) { sheet.fill([a.p], '#fff'); for (let i = 0; i < a.p.length; i++) lane({ w: 1.6, p: [a.p[i], a.p[(i + 1) % a.p.length]] }, 0, '#fff'); }
    for (const q of inside) if (pale.some((a) => holds(a.p, (q.p[0][0] + q.p[1][0]) / 2, (q.p[0][1] + q.p[1][1]) / 2))) lane(q, 1.2, '#fff');
    const light = read(); for (let i = 0; i < d.length; i += 4) if (lot[i] > 127) { d[i + 1] = 255; d[i + 3] = light[i]; }
    SC.groundInfo.gMask.value.dispose(); SC.groundInfo.gMask.value = picture(d, W, H); sheet = null; SC.groundAisles = inside;
    return (px, py, ch = 0) => { const i = Math.floor((px - land.x0) / S), j = Math.floor((py - land.y0) / S); return i < 0 || j < 0 || i >= W || j >= H ? 0 : d[(j * W + i) * 4 + ch] / 255; };
  }

  // Tufts of grass in two squares that travel with the eye: a small thick one and a wide thin one. The graphics chip places every tuft,
  // so moving costs the game nothing. Tufts stand still in the world: each square is a window sliding over the same endless pattern.
  function blades(scene, land) {
    const G = T(), many = phone() ? 4500 : 12000, tuft = SC.canvasTexture(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); const r = SC.rng(3); for (let i = 0; i < 40; i++) { const x = 14 + r() * (w - 28), top = h * (0.04 + r() * r() * 0.62), lean = (r() - 0.5) * 52, wide = 2 + r() * 2.6, v = 150 + r() * 105; const g = c.createLinearGradient(0, h, 0, top); g.addColorStop(0, `rgb(${v * 0.5 | 0},${v * 0.5 | 0},${v * 0.46 | 0})`); g.addColorStop(1, r() < 0.14 ? `rgb(${v | 0},${v * 0.86 | 0},${v * 0.6 | 0})` : `rgb(${v | 0},${v | 0},${v * 0.92 | 0})`); c.fillStyle = g; c.beginPath(); c.moveTo(x - wide, h); c.quadraticCurveTo(x - wide + lean * 0.2, h * 0.5, Math.max(3, Math.min(w - 3, x + lean)), top); c.quadraticCurveTo(x + wide + lean * 0.2, h * 0.5, x + wide, h); c.fill(); } }, false);
    const g = new G.InstancedBufferGeometry(), r = SC.rng(29), seat = new Float32Array(many * 4); for (let i = 0; i < many; i++) { const wide = i % 24 < 11; seat.set([r(), r(), r(), wide ? 27 : 11], i * 4); }
    g.setAttribute('position', new G.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setAttribute('normal', new G.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new G.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setAttribute('seat', new G.InstancedBufferAttribute(seat, 4)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = many;
    const { nx, ny, step } = land, tall = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) tall[j * nx + i] = land.height(land.x0 + i * step, land.y0 + j * step);
    const lift = new G.DataTexture(tall, nx, ny, G.RedFormat, G.FloatType); lift.minFilter = lift.magFilter = G.NearestFilter; lift.needsUpdate = true;
    const own = { eye: { value: new G.Vector3() }, ahead: { value: new G.Vector2() }, lift: { value: lift }, plot: { value: new G.Vector4(land.x0, land.y0, step, 0) }, plotN: { value: new G.Vector2(nx, ny) } };
    const m = new G.MeshLambertMaterial({ map: tuft, alphaTest: 0.42 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, SC.groundInfo, own);
      s.vertexShader = `attribute vec4 seat; varying vec3 vTint; varying float vLeaf; uniform vec3 eye; uniform vec2 ahead, plotN; uniform vec4 plot; uniform sampler2D lift;\n${SC.groundGLSL}
        float tall(vec2 c) { return texture2D(lift, (clamp(c, vec2(0.), plotN - 1.) + .5) / plotN).r; }
        // The same two triangles to a square that land.js uses.
        float ground(vec2 p) { vec2 q = clamp((p - plot.xy) / plot.z, vec2(0.), plotN - 1.001), i = floor(q), t = q - i; float b = tall(i + vec2(1., 0.)), c = tall(i + vec2(0., 1.)); if (t.x + t.y <= 1.) { float o = tall(i); return o + (b - o) * t.x + (c - o) * t.y; } float d = tall(i + 1.); return d + (c - d) * (1. - t.x) + (b - d) * (1. - t.y); }\n` + s.vertexShader.replace('#include <begin_vertex>', `
        float S = seat.w; vec2 mid = eye.xz + ahead * S * .42, p = (floor(mid / S - seat.xy + .5) + seat.xy) * S;
        vec4 k = gKind(p), a = texture2D(gNoise, p / 47.), b = texture2D(gNoise, p.yx / 7.7); float d = distance(p, eye.xz), edge = max(abs(p.x - mid.x), abs(p.y - mid.y)) / S * 2.;
        // None on paving, bark, snow or the bare strips; longer along an edge where the mower and trimmer miss.
        float worn = smoothstep(.16, .50, k.r + (b.g - .5) * .30) * smoothstep(.42, .70, a.r * .5 + b.r * .5), wild = smoothstep(.36, .49, k.r), size = step(k.r, .52) * step(k.g, .42) * (1. - worn * .8) * smoothstep(1., .72, edge) * smoothstep(.7, 1.6, d);
        size *= (.7 + .6 * seat.z) * (1. + (S > 20. ? .1 : .6) * wild) * (.8 + .5 * a.g); if (k.r + k.g + k.b < .001 && (p.x < plot.x || p.y < plot.y || p.x > plot.x + plot.z * (plotN.x - 1.) || p.y > plot.y + plot.z * (plotN.y - 1.))) size = 0.;
        vec2 to = normalize(eye.xz - p + .001), side = vec2(to.y, -to.x); float turn = (gh(floor(seat.xy * 997.)) - .5) * 1.1; side = vec2(side.x * cos(turn) - side.y * sin(turn), side.x * sin(turn) + side.y * cos(turn));
        float w = (S > 20. ? .17 : .095) * step(.12, size), h = (S > 20. ? .062 : .052) * size; vec2 at = p + side * position.x * w - to * position.y * h * .5;
        vec3 transformed = vec3(at.x, ground(at) - .006 + position.y * h, at.y); vLeaf = step(seat.z, k.b * (.02 + .16 * b.g * b.g)) * step(.001, size); vTint = turf(vec3(.100, .128, .042), a, b, p) * (1. - .25 * k.b) * (.82 + .36 * seat.z) * .98 * (1. - wetted * .35);
        // Under trees a few tufts are fallen leaves instead, resting on top of the grass.
        if (vLeaf > .5) { float n = gh(floor(seat.yx * 991.)); at = p + side * position.x * .028 - to * position.y * .085; transformed = vec3(at.x, ground(at) + .034 + .016 * position.y * n, at.y); vTint = mix(vec3(.20, .095, .035), vec3(.40, .27, .07), n * n) * (.7 + .5 * n); }`);
      s.fragmentShader = 'varying vec3 vTint; varying float vLeaf;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec4 leaf = texture2D(map, vUv); diffuseColor = vec4(vTint * mix(.45, 1.15, leaf.g / max(leaf.a, .2)), leaf.a); if (vLeaf > .5) { vec2 e = (vUv - .5) * 2.; float v = 1. - e.y * e.y; diffuseColor = vec4(vTint * (.8 + .35 * step(0., e.x)), step(abs(e.x), v * .95)); }`);
    };
    const q = new G.Mesh(g, m), dir = new G.Vector3(); q.frustumCulled = false; q.receiveShadow = true; q.renderOrder = -5; q.name = 'grass';
    q.onBeforeRender = (gl, sc, cam) => { cam.getWorldDirection(dir); const l = Math.hypot(dir.x, dir.z) || 1; own.eye.value.setFromMatrixPosition(cam.matrixWorld); own.ahead.value.set(dir.x / l, dir.z / l); };
    scene.add(q); return q;
  }

  // One picture holding every small thing painted or set into the ground, sixteen to a sheet.
  const CELL = { lid: 0, grate: 1, valve: 2, red: 3, yellow: 4, water: 5, wire: 6, oil: 7, patch: 8, drip: 9, visitor: 10, reserved: 11, heap: 12, seal: 13, lid2: 14, arrow: 15 };
  const sheetPicture = () => SC.canvasTexture(1024, 1024, (c) => {
    const r = SC.rng(52), S = 256, cell = (k, f) => { c.save(); c.beginPath(); c.rect((k % 4) * S, (k >> 2) * S, S, S); c.clip(); c.translate((k % 4) * S + S / 2, (k >> 2) * S + S / 2); f(); c.restore(); }, disc = (R, col) => { c.fillStyle = col; c.beginPath(); c.arc(0, 0, R, 0, 6.29); c.fill(); }, rub = (n, R, col, s = 3) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = r() * 6.29, d = Math.sqrt(r()) * R; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, s, s); } };
    const wear = (n, s) => { c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { c.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.7})`; c.fillRect(r() * S - 128, r() * S - 128, r() * s, r() * s); } c.globalCompositeOperation = 'source-over'; };
    // Iron lids: a collar of newer concrete, a dark gap, then a cast pattern worn bright on its high points.
    const lid = (f) => () => { disc(124, 'rgba(150,143,131,.85)'); rub(700, 118, 'rgba(100,94,84,.4)'); disc(104, '#1d1b19'); disc(100, '#57504a'); disc(95, '#3d3935'); f(); rub(500, 94, 'rgba(120,84,54,.25)', 4); };
    cell(CELL.lid, lid(() => { c.fillStyle = '#6a645d'; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (Math.hypot(x, y) < 5.1) c.fillRect(x * 17 - 5, y * 17 - 5, 10, 10); disc(9, '#181614'); }));
    cell(CELL.lid2, lid(() => { c.strokeStyle = '#6c665e'; c.lineWidth = 7; for (const R of [84, 62, 40, 20]) { c.beginPath(); c.arc(0, 0, R, 0, 6.29); c.stroke(); } for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(Math.cos(i * 0.5236) * 40, Math.sin(i * 0.5236) * 40); c.lineTo(Math.cos(i * 0.5236) * 84, Math.sin(i * 0.5236) * 84); c.stroke(); } }));
    cell(CELL.grate, () => { c.fillStyle = 'rgba(156,149,137,.9)'; c.fillRect(-128, -86, 256, 172); rub(500, 126, 'rgba(90,84,74,.35)'); c.fillStyle = '#0f0e0d'; c.fillRect(-112, -68, 224, 136); c.fillStyle = '#4c4742'; for (let i = 0; i < 13; i++) c.fillRect(-112 + i * 18, -68, 7, 136); for (const y of [-68, -4, 60]) c.fillRect(-112, y, 224, 9); c.fillStyle = 'rgba(120,86,42,.9)'; for (let i = 0; i < 16; i++) c.fillRect(r() * 210 - 108, r() * 120 - 62, 12, 6); });
    cell(CELL.valve, () => { disc(112, 'rgba(150,143,131,.8)'); disc(78, '#1f1d1b'); disc(70, '#48433e'); c.fillStyle = '#6d675f'; c.font = '900 40px Arial'; c.textAlign = 'center'; c.fillText('WATER', 0, 14, 116); });
    const pad = (a, b) => () => { c.fillStyle = a; c.fillRect(-124, -124, 248, 248); for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { const X = x * 24.8 - 111, Y = y * 24.8 - 111; c.fillStyle = 'rgba(30,14,8,.42)'; c.beginPath(); c.arc(X + 2, Y + 2.5, 8, 0, 6.29); c.fill(); c.fillStyle = b; c.beginPath(); c.arc(X, Y, 7, 0, 6.29); c.fill(); } rub(900, 170, 'rgba(60,48,40,.22)'); };
    cell(CELL.red, pad('#874639', '#9d5a4a')); cell(CELL.yellow, pad('#b8923a', '#cba64c'));
    // Marks sprayed by crews before digging: blue for water, red-orange for wires.
    const spray = (col, f) => () => { c.strokeStyle = col; c.lineWidth = 11; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 8; f(); wear(420, 9); };
    cell(CELL.water, spray('rgba(58,110,170,.85)', () => { c.beginPath(); c.moveTo(-108, 40); c.lineTo(104, 34); c.moveTo(78, 14); c.lineTo(106, 34); c.lineTo(80, 56); c.stroke(); c.beginPath(); c.moveTo(-40, -70); c.lineTo(-24, -16); c.lineTo(-6, -52); c.lineTo(12, -16); c.lineTo(28, -70); c.stroke(); }));
    cell(CELL.wire, spray('rgba(196,82,46,.85)', () => { c.beginPath(); c.moveTo(-112, 4); c.lineTo(-40, -4); c.moveTo(-6, 2); c.lineTo(48, -3); c.moveTo(80, 0); c.lineTo(112, 3); c.stroke(); }));
    cell(CELL.arrow, () => { c.fillStyle = '#d6d1c4'; c.fillRect(-110, -11, 150, 22); c.beginPath(); c.moveTo(30, -44); c.lineTo(112, 0); c.lineTo(30, 44); c.fill(); wear(900, 12); });
    const blob = (R, col, n) => { for (let i = 0; i < n; i++) { const a = r() * 6.29, d = r() * r() * R * 0.7, s = R * (0.12 + r() * 0.34) * (1 - d / R); const g = c.createRadialGradient(Math.cos(a) * d, Math.sin(a) * d, 0, Math.cos(a) * d, Math.sin(a) * d, s); g.addColorStop(0, col); g.addColorStop(1, 'rgba(24,21,18,0)'); c.fillStyle = g; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, s, 0, 6.29); c.fill(); } };
    cell(CELL.oil, () => blob(120, 'rgba(24,21,18,.34)', 26)); cell(CELL.drip, () => { for (let i = 0; i < 34; i++) { c.fillStyle = `rgba(28,24,20,${0.2 + r() * 0.35})`; c.beginPath(); c.arc((r() + r() - 1) * 40, (r() + r() - 1) * 118, 2 + r() * 8, 0, 6.29); c.fill(); } });
    // A cut that was filled again: a shade darker than what lies round it, sealed along its edge with a thin black line that has worn away here and there.
    cell(CELL.patch, () => {
      const side = (x0, y0, x1, y1) => { const p = []; for (let i = 0; i <= 12; i++) p.push([x0 + ((x1 - x0) * i) / 12 + (r() - 0.5) * 3.5, y0 + ((y1 - y0) * i) / 12 + (r() - 0.5) * 3.5]); return p; }, B = 116, ring = [...side(-B, -B, B, -B), ...side(B, -B, B, B), ...side(B, B, -B, B), ...side(-B, B, -B, -B)];
      const draw = () => { c.beginPath(); ring.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }; draw(); c.fillStyle = 'rgba(70,66,61,.26)'; c.fill(); c.save(); c.clip(); rub(1500, 160, 'rgba(48,45,42,.16)', 3); rub(900, 160, 'rgba(196,189,177,.14)', 3); c.restore();
      c.lineJoin = 'round'; draw(); c.strokeStyle = 'rgba(40,38,36,.16)'; c.lineWidth = 11; c.stroke(); draw(); c.strokeStyle = 'rgba(32,30,29,.62)'; c.lineWidth = 3.2; c.setLineDash([60, 5, 110, 9, 34, 4]); c.stroke(); c.setLineDash([]);
    });
    cell(CELL.seal, () => { c.strokeStyle = 'rgba(30,28,28,.85)'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-126, 10); let y = 10; for (let x = -110; x < 128; x += 16) { y += (r() - 0.5) * 26; c.lineTo(x, y); } c.stroke(); });
    const word = (t) => () => { c.fillStyle = '#d8d3c6'; c.font = '900 92px Overpass, Arial'; c.textAlign = 'center'; c.scale(1, 1.7); c.fillText(t, 0, 32, 236); c.scale(1, 1 / 1.7); wear(1300, 11); };
    cell(CELL.visitor, word('VISITOR')); cell(CELL.reserved, word('RESERVED'));
    cell(CELL.heap, () => { const tones = ['#7a542a', '#96703a', '#604226', '#a8864a', '#6e4a2c', '#8a5c2c']; for (let i = 0; i < 150; i++) { const x = (r() + r() + r() - 1.5) * 80, y = (r() + r() + r() - 1.5) * 52; c.save(); c.translate(x, y); c.rotate(r() * 6.3); c.fillStyle = 'rgba(20,14,8,.35)'; c.fillRect(-6, 0, 14, 7); c.fillStyle = tones[(r() * 6) | 0]; c.beginPath(); c.ellipse(0, 0, 8.5, 4.6, 0, 0, 6.29); c.fill(); c.restore(); } });
  }, false);

  async function streetwork(map, scene, world, { plain, lay }, at) {
    const { land, surface } = world, { ROAD, GRASS } = SC.SURF, S = new SC.Soup(), r = SC.rng(4242), roads = map.ways.filter((w) => w.k === 'road'), paths = map.ways.filter((w) => w.k === 'path' || w.k === 'cross' || w.k === 'steps');
    const inMap = (x, y) => x > land.x0 + 8 && y > land.y0 + 8 && x < land.x1 - 8 && y < land.y1 - 8, UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
    // Pieces of path, by the ten metre square they lie in, so kerbs can drop where a path comes down to the street.
    const cells = new Map(), key = (x, y) => Math.floor(x / 10) + ',' + Math.floor(y / 10); for (const w of paths) for (let i = 1; i < w.p.length; i++) { const [a, b] = [w.p[i - 1], w.p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = [a, b, w.w / 2, (b[0] - a[0]) / L, (b[1] - a[1]) / L, L], put = new Set(); for (let d = 0; d <= L + 2; d += 3) for (const o of [-4, 0, 4]) for (const u of [-4, 0, 4]) put.add(key(a[0] + q[3] * d + o, a[1] + q[4] * d + u)); for (const k of put) { if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); } }
    const ramp = (x, y, ux, uy) => { let h = 1; for (const [a, , w, px, py, L] of cells.get(key(x, y)) || []) { if (Math.abs(ux * py - uy * px) < 0.45) continue; const t = SC.clamp((x - a[0]) * px + (y - a[1]) * py, -1.5, L + 1.5), d = Math.hypot(a[0] + px * t - x, a[1] + py * t - y) - w; h = Math.min(h, SC.clamp((d - 0.2) / 1.1, 0, 1)); } return h; };
    const KERB = [0.86, 0.83, 0.77], FACE = [0.66, 0.63, 0.57], SOIL = [0.115, 0.13, 0.048], TALL = 0.115, WIDE = 0.17, drains = [];
    for (const w of roads) for (const e of [-1, 1]) {
      let last = null, gone = 0, since = 20 + r() * 30;
      for (let i = 1; i < w.p.length; i++) {
        const [ax, ay] = w.p[i - 1], [bx, by] = w.p[i], L = Math.hypot(bx - ax, by - ay); if (L < 0.2) continue; const ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy * e, ny = ux * e, n = Math.max(1, Math.round(L / 2)), R = w.w / 2;
        for (let s = i === 1 ? 0 : 1; s <= n; s++) {
          const d = (L * s) / n, x = ax + ux * d + nx * R, y = ay + uy * d + ny * R; let h = 0;
          // No kerb where another street, a drive or a car park opens off this one.
          if (inMap(x, y)) { const out = [0.75, 1.5].map((o) => surface(x + nx * o, y + ny * o)); if (!out.includes(ROAD) && !out.includes(SC.SURF.WALL) && !out.includes(undefined)) h = Math.max(0.1, ramp(x, y, ux, uy)); }
          const now = { x, y, nx, ny, h: h * TALL, g: h && surface(x + nx * 1.1, y + ny * 1.1) === GRASS && at(x + nx * 0.9, y + ny * 0.9) < 0.5, z: land.height(x, y), u: gone + d, zo: land.height(x + nx * (WIDE + 0.3), y + ny * (WIDE + 0.3)) };
          // Straight runs of even height are one long piece.
          if (last && s && s < n && now.h === last.h && now.g === last.g && now.u - last.u < 6) { since += L / n; continue; }
          if (last && last.h && now.h) {
            const a = last, b = now, P = (q, o, z) => [q.x + q.nx * o, z, q.y + q.ny * o], uv = [[a.u, 0], [b.u, 0], [b.u, 1], [a.u, 1]], N = [-nx, 0.3, -ny];
            S.quad(P(a, -0.03, a.z - 0.02), P(b, -0.03, b.z - 0.02), P(b, 0.012, b.z + b.h), P(a, 0.012, a.z + a.h), N, uv, FACE);
            S.quad(P(a, 0.012, a.z + a.h), P(b, 0.012, b.z + b.h), P(b, WIDE, b.z + b.h + 0.004), P(a, WIDE, a.z + a.h + 0.004), [0, 1, 0], uv, KERB);
            S.quad(P(a, WIDE, a.z + a.h), P(b, WIDE, b.z + b.h), P(b, WIDE + (b.g ? 0.42 : 0.02), b.zo - 0.02), P(a, WIDE + (a.g ? 0.42 : 0.02), a.zo - 0.02), a.g ? [nx * 0.25, 1, ny * 0.25] : [nx, 0.5, ny], uv, a.g && b.g ? SOIL : KERB);
          }
          since += L / n; if (now.h >= TALL && since > 90 && now.g !== undefined) { since = r() * 14; drains.push([x - nx * 0.34, y - ny * 0.34, Math.atan2(uy, ux)]); }
          last = now;
        }
        gone += L;
      }
    }
    const kerbs = SC.groundMaterial(plain, '#ffffff', false, 'kerb'), made = []; for (const part of S.tiles(90)) { if (!part.p.length) continue; const m = part.mesh(kerbs); m.receiveShadow = true; m.renderOrder = -8; m.name = 'kerb'; m.geometry.computeBoundingSphere(); made.push(m); scene.add(m); }

    await SC.turn();
    // Everything flat: [what, x, y, length, width, heading, tint].
    const flat = [], put = (what, x, y, l, w, dir, tint) => { if (inMap(x, y)) flat.push([what, x, y, l, w, dir, tint]); };
    for (const [x, y, dir] of drains) { put('grate', x, y, 0.95, 0.95, dir); if (r() < 0.6) put('heap', x + Math.cos(dir) * 0.9, y + Math.sin(dir) * 0.9, 1.3, 0.8, dir); }
    const dry = (x, y) => surface(x, y) === ROAD;
    for (const w of roads) along(w.p, 9, (x, y, ux, uy) => {
      const dir = Math.atan2(uy, ux), k = r(), o = (r() - 0.5) * (w.w - 2.4), X = x - uy * o, Y = y + ux * o; if (!dry(X, Y)) return;
      if (k < 0.15) put(r() < 0.5 ? 'lid' : 'lid2', X, Y, 0.98, 0.98, r() * 6); else if (k < 0.21) put('valve', X, Y, 0.42, 0.42, dir); else if (k < 0.27) { r(); r(); } else if (k < 0.36) put('seal', X, Y, 4.6, 2.4, dir + (r() < 0.5 ? 1.57 : 0)); else if (k < 0.5) put('drip', X, Y, 1.2, 3.6, dir + 1.57);
      if (r() < 0.10) { const s = r() < 0.5 ? 1 : -1, h = w.w / 2 - 0.9; put(r() < 0.5 ? 'water' : 'wire', x - uy * h * s, y + ux * h * s, 1.7, 1.2, dir + (r() - 0.5) * 0.5); }
    });
    // Cuts for pipes: each fills a strip of one slab, from the kerb or a lane joint to the next, with one edge on the cross joint. The joints are where the street shader draws them.
    for (const w of roads) { const q = SC.rng(Math.round(w.p[0][0] * 7 + w.p[0][1] * 13)), lanes = Math.max(1, Math.floor(w.w / 2 / 1.7)), wide = w.w / lanes; let gone = w.p[0][0] % 6; for (let i = 1; i < w.p.length; i++) { const [a, b] = [w.p[i - 1], w.p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; for (let k = Math.ceil(gone / 4.6); k * 4.6 + 3 < gone + L; k++) { if (q() > 0.055) continue; const long = [1.15, 1.5, 2.3][(q() * 3) | 0], d = k * 4.6 - gone + long / 2, o = ((Math.floor(q() * lanes) + 0.5) / lanes - 0.5) * w.w, x = a[0] + ux * d - uy * o, y = a[1] + uy * d + ux * o; if (dry(x, y)) put('patch', x, y, long * 1.06, wide * 1.04, Math.atan2(uy, ux)); } gone += L; } }
    await SC.turn();
    // Leaves drift against the edges of walks near trees; a lid here and there.
    for (const w of map.ways) if (w.k === 'path') along(w.p, 7, (x, y, ux, uy) => { const dir = Math.atan2(uy, ux), s = r() < 0.5 ? 1 : -1, h = w.w / 2 - 0.12, X = x - uy * h * s, Y = y + ux * h * s, shade = at(X, Y, 2); if (r() < shade * 0.6) put('heap', X, Y, 1.0 + r() * 1.2, 0.5 + r() * 0.5, dir + (r() - 0.5) * 0.3); if (r() < 0.02) put('valve', x, y, 0.4, 0.4, dir); else if (r() < 0.008) put('water', x, y, 1.3, 1, r() * 6); });
    await SC.turn();
    // Bumpy pads where a walk steps down to a crossing: brick red on most, yellow on some.
    const pads = []; for (const w of map.ways) if (w.k === 'cross') { const n = w.p.length; for (const [a, b] of [[w.p[0], w.p[1]], [w.p[n - 1], w.p[n - 2]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; let d = -3; while (d < L && d < 9 && surface(a[0] + ux * d, a[1] + uy * d) !== ROAD && !near2(a[0] + ux * d, a[1] + uy * d)) d += 0.25; if (d >= Math.min(L, 9)) continue; const x = a[0] + ux * (d - 0.75), y = a[1] + uy * (d - 0.75); if (surface(x, y) === ROAD || surface(x, y) === GRASS || at(x, y) < 0.55 || pads.some((p) => Math.hypot(p[0] - x, p[1] - y) < 2.4)) continue; pads.push([x, y]); const c = r() < 0.72 ? 'red' : 'yellow', dir = Math.atan2(uy, ux); for (const o of [-0.61, 0.61]) put(c, x - uy * o, y + ux * o, 0.62, 1.2, dir); } }
    // The crossing is painted over the street, so the street's own width says where the kerb is.
    function near2(x, y) { return roads.some((w) => { for (let i = 1; i < w.p.length; i++) { const [a, b] = [w.p[i - 1], w.p[i]], dx = b[0] - a[0], dy = b[1] - a[1]; if (Math.min(a[0], b[0]) - 12 > x || Math.max(a[0], b[0]) + 12 < x || Math.min(a[1], b[1]) - 12 > y || Math.max(a[1], b[1]) + 12 < y) continue; const t = SC.clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y) < w.w / 2) return true; } return false; }); }
    // Oil under where engines stop, and a word on a few bays.
    const full = new Set(world.parked.cars.map((c) => Math.round(c.x) + ',' + Math.round(c.y)));
    for (const p of world.parked.stalls) { const k = r(), c = Math.cos(p.dir), s = Math.sin(p.dir), o = 1.2; if (k < 0.5) put('oil', p.x + c * o + r() - 0.5, p.y + s * o + r() - 0.5, 0.9 + r() * 0.9, 0.9 + r() * 0.7, r() * 6); else if (k < 0.55 && !full.has(Math.round(p.x) + ',' + Math.round(p.y))) put(k < 0.525 ? 'visitor' : 'reserved', p.x - c * 1.2, p.y - s * 1.2, 1.7, 1.7, p.dir + 1.57); else if (k > 0.975) { put('patch', p.x, p.y, 2.2 + r() * 2, 2.5, p.dir); r(); } }
    await SC.turn();
    // The lot's own asphalt under aisles that run past the mapped edge of a lot.
    lay(-27, SC.groundTextures().tar, 9, (soup, z) => { for (const q of SC.groundAisles) soup.ribbon(q.p, q.w + 0.9, z, [1.05, 1.05, 1.05]); }, '#ffffff', { kind: 'lot' });
    lay(-19.5, sheetPicture(), 1, (soup) => { for (const [what, x, y, l, w, dir] of flat) { const k = CELL[what], u0 = (k % 4) / 4 + 0.004, v1 = 1 - (k >> 2) / 4 - 0.004, q = 0.242, c = Math.cos(dir), s = Math.sin(dir), pts = [[-l, w], [l, w], [l, -w], [-l, -w]].map(([a, b]) => [x + (c * a - s * b) / 2, 0, y + (s * a + c * b) / 2]); soup.quad(...pts, [0, 1, 0], UV.map(([a, b]) => [u0 + a * q, v1 - q + b * q])); } }, '#ffffff', { kind: 'decal' });
    return made;
  }

  SC.buildGroundDetail = async function (map, scene, world, kit) {
    kit.lay(-25.5, SC.groundTextures().slab, 6, (s, z) => { for (const [x, y, u, v, w] of POURED[map.id] || []) s.ribbon([[x, y], [u, v]], w, z); kit.laid.push(s.p.slice()); }, '#ffffff', { kind: 'slab' });
    await SC.turn(); const { land } = world, at = finishMap(kit.laid); await SC.turn(); const grass = blades(scene, land); await SC.turn();
    const kerbs = await streetwork(map, scene, world, kit, at), old = scene.onBeforeRender, look = (e) => { for (const m of kerbs) { const b = m.geometry.boundingSphere; m.visible = Math.hypot(b.center.x - e.x, b.center.z - e.z) < b.radius + 110; } }; // A kerb is too low to see from far off.
    scene.onBeforeRender = function (r, s, cam) { old.apply(this, arguments); look(cam.position); };
    return {
      snow(on) { grass.visible = !on; } };
  };
})((globalThis.SC = globalThis.SC || {}));
