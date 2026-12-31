// Pictures that need nothing but a canvas, so the painters (src/painter.js) can paint them away from the page. SC.picture, in scene.js, asks for one by name.
(function (SC) {
  'use strict';
  const speckle = (c, w, h, n, cols, s = 1.5, t = s) => { const r = SC.rng(n); for (let i = 0; i < n; i++) { c.fillStyle = cols[(r() * cols.length) | 0]; c.fillRect(r() * w, r() * h, s, t); } };
  const fill = (c, w, h, col) => { c.fillStyle = col; c.fillRect(0, 0, w, h); };
  // Short lines, wrapped at the edges. way: one direction for them all.
  const strokes = (c, w, h, n, cols, a, b, wide, seed, way) => { const r = SC.rng(seed); c.lineWidth = wide; for (let k = 0; k < cols.length; k++) { c.strokeStyle = cols[k]; c.beginPath(); for (let i = k; i < n; i += cols.length) { const x = r() * w, y = r() * h, t = way === undefined ? r() * 3.1416 : way, l = a + r() * (b - a), dx = Math.cos(t) * l, dy = Math.sin(t) * l; for (const ox of x + dx > w ? [0, -w] : x + dx < 0 ? [0, w] : [0]) for (const oy of y + dy > h ? [0, -h] : [0]) { c.moveTo(x + ox, y + oy); c.lineTo(x + ox + dx, y + oy + dy); } } c.stroke(); } };
  // Soft round stains.
  const blots = (c, w, h, n, cols, size, seed) => { const r = SC.rng(seed); for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = size * (0.3 + r()); c.fillStyle = cols[i % cols.length]; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) if (x + ox > -s && x + ox < w + s && y + oy > -s && y + oy < h + s) for (const k of [1, 0.7, 0.4]) { c.beginPath(); c.ellipse(x + ox, y + oy, s * k, s * k * (0.5 + (i % 5) * 0.1), i, 0, 6.29); c.fill(); } } };
  const metres = (d, draw) => (c, w, h) => { c.scale(d, d); draw(c, w / d, h / d); };
  // nx, ny: cells across and up. wander: how crooked. crack: how wide the cracks are. low, high: crack and ridge colours. mix: other colours some cells take.
  const BARKS = {
    furrow: { nx: 23, ny: 10, wander: 0.95, crack: 0.5, low: '#443c34', high: '#918779', mix: ['#857b6e', '#9a9184', '#7a7065'], grain: 0.3, deep: 0.016 }, deep: { nx: 14, ny: 6, wander: 0.7, crack: 0.55, low: '#3d352d', high: '#94897a', mix: ['#a09484', '#857a6b'], grain: 0.3, deep: 0.026 },
    plate: { nx: 24, ny: 6, wander: 0.6, crack: 0.32, low: '#4a3f36', high: '#83766a', mix: ['#8a7a6b', '#776c61', '#8e8073'], grain: 0.3, deep: 0.016 }, peel: { nx: 8, ny: 7, wander: 0.5, crack: 0.07, low: '#8c846f', high: '#c4bda7', mix: ['#d2ccb8', '#b0a78e', '#a0977d', '#c9c1aa', '#92866f'], grain: 0.06, deep: 0.006 },
    smooth: { nx: 14, ny: 3, wander: 0.5, crack: 0.55, low: '#726b62', high: '#8f897e', mix: ['#948e83', '#89837a'], grain: 0.17, deep: 0.006 }, scale: { nx: 16, ny: 26, wander: 0.4, crack: 0.2, low: '#3a2f28', high: '#7c6a5d', mix: ['#87766a', '#6d5c50'], grain: 0.2, deep: 0.012 }, strip: { nx: 17, ny: 2, wander: 0.3, crack: 0.34, low: '#4a3226', high: '#94725c', mix: ['#a08370', '#83604b', '#8f7f74'], grain: 0.26, deep: 0.016 },
  };
  const bark = (name) => (c, W, H) => {
    const B = BARKS[name], r = SC.rng(77 + name.length), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), lo = rgb(B.low), tones2 = [B.high, B.high, ...B.mix].map(rgb), N = B.nx * B.ny;
    const cx = [], cy = [], tn = [], lift = []; for (let i = 0; i < N; i++) { cx.push(0.5 + (r() - 0.5) * 0.8); cy.push(0.5 + (r() - 0.5) * 0.8 + ((i % B.nx) % 2) * 0.5); tn.push(tones2[(r() * tones2.length) | 0]); lift.push(0.82 + r() * 0.3); }
    // Soft noise that repeats a times across and b times up. The same rows and columns come round again and again, so their places are worked out first.
    const spots = Float32Array.from({ length: 128 * 64 }, () => r()), noise = (a, b) => {
      const place = (n, m, wrap) => { const i0 = new Uint16Array(n), i1 = new Uint16Array(n), f = new Float32Array(n); for (let q = 0; q < n; q++) { const x = (q / n) * m, i = Math.floor(x), t = x - i; i0[q] = (i % m) % wrap; i1[q] = ((i + 1) % m) % wrap; f[q] = t * t * (3 - 2 * t); } return [i0, i1, f]; }, [x0, x1, s] = place(W, a, 128), [y0, y1, t] = place(H, b, 64);
      return (x, y) => { const j = y0[y] * 128, k = y1[y] * 128, u = s[x], v = t[y]; return (spots[j + x0[x]] * (1 - u) + spots[j + x1[x]] * u) * (1 - v) + (spots[k + x0[x]] * (1 - u) + spots[k + x1[x]] * u) * v; };
    }, n1 = noise(6, 12), n2 = noise(8, 9), n3 = noise(77, 53), n4 = noise(121, 37), n5 = noise(93, 17), n6 = noise(41, 61), n7 = noise(17, 23), n8 = noise(4, 5), nx = B.nx, ny = B.ny;
    const img = c.createImageData(W, H), D = img.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = (x / W) * nx + (n1(x, y) - 0.5) * B.wander * 2, Y = (y / H) * ny + (n2(x, y) - 0.5) * B.wander, i0 = Math.floor(X), j0 = Math.floor(Y); let a = 81, b = 81, who = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const m = (i0 + i + nx) % nx, n = (j0 + j + ny) % ny, k = n * nx + m, dx = i0 + i + cx[k] - X, dy = j0 + j + cy[k] - Y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; who = k; } else if (d < b) b = d; }
      // Rounded ridge, fine lengthways grain, and slow patches of lichen and damp.
      const e = SC.clamp((Math.sqrt(b) - Math.sqrt(a)) / B.crack + (n3(x, y) + n4(x, y) - 1) * B.grain * 0.9, 0, 1), ridge = Math.pow(e, 0.7), fine = 1 - B.grain + B.grain * 2 * (0.45 * n5(x, y) + 0.3 * n6(x, y) + 0.25 * n7(x, y)), slow = n8(x, y), k = (y * W + x) * 4, l = fine * lift[who], moss = Math.max(0, slow - 0.68) * 1.1;
      for (let q = 0; q < 3; q++) D[k + q] = Math.min(255, (lo[q] + (tn[who][q] * l - lo[q]) * ridge) * (0.88 + slow * 0.24) * (1 - moss) + moss * ridge * [128, 134, 112][q]); D[k + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  };
  // name: [width, height, how it is painted, false if it is not to be repeated]
  SC.PICTURES = {
    // Short blades lying every way, over soil that shows between them.
    grass: [1024, 1024, (c, w, h) => { fill(c, w, h, '#5c6538'); speckle(c, w, h, 5200, ['rgba(74,80,46,.4)', 'rgba(116,120,70,.3)', 'rgba(98,88,58,.25)'], 9); strokes(c, w, h, 52000, ['#56612f', '#6a7440', '#76804a', '#4c5629', '#808652', '#626c3a', '#8f8d5c'], 5, 13, 1.5, 71); }],
    snow: [256, 256, (c, w, h) => { fill(c, w, h, '#e9eef2'); speckle(c, w, h, 2600, ['#dde5ec', '#f7fafc', '#d2dce4'], 3); }],
    slab: [1024, 1024, (c, w, h) => { fill(c, w, h, '#b9b1a2'); blots(c, w, h, 90, ['rgba(150,141,126,.10)', 'rgba(222,215,202,.12)'], 60, 6); speckle(c, w, h, 26000, ['rgba(140,133,121,.30)', 'rgba(222,216,205,.32)', 'rgba(112,104,94,.20)'], 1.8); // Broom marks across each slab, and the smooth band a trowel leaves along its edge.
      strokes(c, w, h, 5200, ['rgba(120,112,100,.10)', 'rgba(232,226,216,.10)'], 40, 120, 1, 31, 0); for (const p of [0, 256, 512, 768]) { c.fillStyle = 'rgba(214,207,194,.35)'; c.fillRect(0, p, w, 12); c.fillRect(0, p + 246, w, 10); c.fillRect(p, 0, 12, h); c.fillRect(p + 246, 0, 10, h); c.fillStyle = 'rgba(74,67,57,.62)'; c.fillRect(0, p, w, 2.6); c.fillRect(p, 0, 2.6, h); } }],
    // Clay pavers in a running bond: muted, no two quite alike, a little out of line, with sand in the joints.
    paver: [1024, 1024, (c, w, h) => { fill(c, w, h, '#83766b'); const r = SC.rng(8), tones = [[142, 104, 92], [133, 96, 86], [151, 113, 99], [126, 94, 88], [146, 102, 86], [138, 108, 100]]; for (let y = 0, k = 0; y < h; y += 64, k++) for (let x = -64; x < w; x += 128) { const t = tones[(r() * 6) | 0], v = r() * 14 - 7, j = r() * 3; c.fillStyle = `rgb(${t.map((q) => (q + v) | 0)})`; const X = x + (k % 2) * 64 + 3 + j, Y = y + 3 + r() * 2; c.beginPath(); c.moveTo(X + 4, Y); c.lineTo(X + 117, Y + r() * 2); c.lineTo(X + 121, Y + 5); c.lineTo(X + 120, Y + 55); c.lineTo(X + 116, Y + 58); c.lineTo(X + 3, Y + 58 - r() * 2); c.lineTo(X, Y + 53); c.lineTo(X, Y + 5); c.fill(); c.fillStyle = 'rgba(60,42,36,.20)'; c.fillRect(X + 2, Y + 53, 117, 5); c.fillStyle = 'rgba(220,196,180,.14)'; c.fillRect(X + 2, Y, 117, 3); } speckle(c, w, h, 24000, ['rgba(56,38,32,.16)', 'rgba(214,190,172,.14)', 'rgba(150,132,116,.22)'], 2.2); }],
    // Big square precast pavers, as on the union plaza.
    squares: [512, 512, (c, w, h) => { fill(c, w, h, '#8f897e'); const r = SC.rng(9); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = r() * 18 - 9; c.fillStyle = `rgb(${198 + v},${189 + v},${174 + v})`; c.fillRect(x * 128 + 1.5, y * 128 + 1.5, 125, 125); } speckle(c, w, h, 9000, ['rgba(120,112,100,.18)', 'rgba(235,228,214,.2)'], 1.6); }],
    // Small blue-grey pavers, and tan walks of exposed pebbles.
    blue: [256, 256, (c, w, h) => { fill(c, w, h, '#5f6972'); const r = SC.rng(15); for (let y = 0, k = 0; y < h; y += 32, k++) for (let x = -32; x < w; x += 64) { const v = r() * 18 - 9; c.fillStyle = `rgb(${116 + v},${128 + v},${139 + v})`; c.fillRect(x + (k % 2) * 32, y, 62, 30); } }],
    pebble: [256, 256, (c, w, h) => { fill(c, w, h, '#b7a28d'); speckle(c, w, h, 7000, ['#c9b7a2', '#a28c78', '#8f7b6b', '#d3c4b0'], 2); c.fillStyle = 'rgba(90,76,62,.5)'; c.fillRect(0, 0, w, 2); }],
    // Red brick set in a grid of concrete bands, east of the stadium.
    court: [512, 512, (c, w, h) => { fill(c, w, h, '#8d6a5a'); const r = SC.rng(18); for (let y = 0, k = 0; y < h; y += 13, k++) for (let x = -26; x < w; x += 26) { const v = r() * 34 - 12; c.fillStyle = `rgb(${160 + v},${92 + v},${72 + v})`; c.fillRect(x + (k % 2) * 13, y, 24.5, 11.5); } c.fillStyle = '#c4bdaf'; c.fillRect(0, 0, w, 92); c.fillRect(0, 0, 92, h); c.fillStyle = 'rgba(80,70,55,.5)'; for (const v of [0, 91, 256, 384]) { c.fillRect(v ? 0 : 0, v > 91 ? 0 : v, v > 91 ? 0 : w, 2); c.fillRect(v, 0, 2, v > 91 ? 92 : h); c.fillRect(0, v, v > 91 ? 92 : w, 2); } speckle(c, w, h, 6000, ['rgba(60,30,20,.14)', 'rgba(255,240,220,.14)'], 2); }],
    // Lincoln paves its campus streets in concrete, so they read as warm grey, not black.
    road: [1024, 1024, (c, w, h) => { fill(c, w, h, '#ada69a'); blots(c, w, h, 120, ['rgba(136,128,117,.09)', 'rgba(198,191,179,.10)'], 90, 13); speckle(c, w, h, 34000, ['rgba(116,108,98,.28)', 'rgba(206,199,188,.28)', 'rgba(92,86,78,.18)'], 1.9); for (const p of [0, 512]) { c.fillStyle = 'rgba(84,77,67,.75)'; c.fillRect(0, p, w, 3); c.fillRect(p, 0, 3, h); } }],
    tar: [1024, 1024, (c, w, h) => { fill(c, w, h, '#666463'); blots(c, w, h, 80, ['rgba(86,84,82,.12)', 'rgba(126,122,117,.10)'], 90, 14); speckle(c, w, h, 52000, ['#5a5857', '#737170', '#807c78', '#4e4c4c', '#8c8780'], 2); }],
    mulch: [512, 512, (c, w, h) => { fill(c, w, h, '#4a3a2e'); strokes(c, w, h, 9000, ['#6a5442', '#57442f', '#7b6350', '#3c2e24', '#8a735d', '#61493a', '#4e3b2e'], 6, 22, 4, 17); }],
    leaves: [512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); const r = SC.rng(12); for (let i = 0; i < 620; i++) { const a = r() * 6.28, d = Math.pow(r(), 0.7) * 250, v = 170 + r() * 85; c.fillStyle = `rgb(${v},${v},${v})`; c.save(); c.translate(256 + Math.cos(a) * d, 256 + Math.sin(a) * d); c.rotate(r() * 6.28); c.fillRect(-2.6, -1.8, 5.2, 3.6); c.restore(); } }, false],
    // The earth beside the railway: soft stains, then stones.
    cinders: [440, 880, metres(40, (c, W, H) => { const r = SC.rng(71); for (let i = 0; i < 420; i++) { const x = W * (0.2 + 0.8 * r() ** 0.42), y = r() * H, e = 0.5 + r() * 1.7; for (const yy of [y - H, y, y + H]) { const g = c.createRadialGradient(x, yy, 0, x, yy, e); g.addColorStop(0, ['rgba(108,99,88,.5)', 'rgba(134,118,96,.45)', 'rgba(88,82,74,.4)', 'rgba(150,120,108,.42)'][(r() * 4) | 0]); g.addColorStop(1, 'rgba(110,100,88,0)'); c.fillStyle = g; c.fillRect(x - e, yy - e, e * 2, e * 2); } } for (let i = 0; i < 5200; i++) { const x = W * r() ** 0.45, e = 0.015 + r() ** 3 * 0.05; if (x < 3) continue; c.fillStyle = ['rgba(70,64,58,.5)', 'rgba(176,160,144,.45)', 'rgba(150,104,94,.4)', 'rgba(120,112,72,.4)'][i & 3]; c.beginPath(); c.ellipse(x, r() * H, e, e * 0.7, r() * 3, 0, 6.3); c.fill(); } })],
  };
  SC.BARKS = BARKS; for (const k in BARKS) SC.PICTURES['bark ' + k] = [256, 512, bark(k)];
})((globalThis.SC = globalThis.SC || {}));
