// What each kind of tree is like, and the painted leaves and bark the trees wear.
(function (SC) {
  'use strict';
  // form: crown radius (share of full) from the bottom of the crown to the top. low: where the crown starts, as a share of the height.
  // way: how it grows. masses = rounded clumps of leaves on forking limbs, tiers = boughs off one straight trunk, low = a bush, grass, hedge.
  // n: leaf clusters. size: cluster width as a share of the crown radius. tex: which leaves. fork: where the trunk first divides. rise: how steeply limbs climb.
  // turn: the colour it goes in autumn. early: how readily.
  const KINDS = {
    oak: { h: 15, r: 6.2, low: 0.2, form: [0.55, 0.9, 1, 0.97, 0.8, 0.42], way: 'masses', n: 250, lobes: 17, size: 0.36, core: 0.6, tex: 1, fork: 0.26, limbs: 6, rise: 0.35, trunk: 0.46, bark: 'furrow', cols: ['#6c7b3c', '#74823f', '#647638', '#6d7a3a', '#77803f', '#7c7a40'], turn: '#9a6c34', early: 0.5 },
    maple: { h: 13, r: 4.9, low: 0.2, form: [0.5, 0.9, 1, 0.92, 0.7, 0.34], way: 'masses', n: 240, lobes: 15, size: 0.37, core: 0.64, tex: 1, fork: 0.24, limbs: 5, rise: 0.6, trunk: 0.3, bark: 'smooth', cols: ['#6c803c', '#647838', '#75843c', '#6e7e36', '#7f863e', '#a39a48', '#6a7e3c', '#66793a', '#788541', '#8d8a40', '#6f7f38', '#617638', '#a9713a'], turn: '#c0602c', early: 1 },
    locust: { h: 13, r: 5.4, low: 0.3, form: [0.3, 0.66, 0.9, 1, 0.95, 0.6], way: 'masses', n: 205, lobes: 17, flat: 0.42, size: 0.42, core: 0, tex: 2, fork: 0.24, limbs: 7, rise: 0.55, trunk: 0.24, bark: 'plate', cols: ['#8b9a48', '#94a04c', '#829245', '#a8a440', '#8a9845'], turn: '#cfae3c', early: 1 },
    elm: { h: 16, r: 5.8, low: 0.26, form: [0.28, 0.6, 0.85, 1, 0.95, 0.6], way: 'masses', n: 240, lobes: 16, size: 0.36, core: 0.5, tex: 0, fork: 0.2, limbs: 7, rise: 0.85, trunk: 0.36, bark: 'furrow', cols: ['#6c7d3c', '#788540', '#667838', '#73823f'], turn: '#c2a440', early: 0.7 },
    linden: { h: 13, r: 4.2, low: 0.17, form: [0.72, 1, 0.94, 0.76, 0.5, 0.18], way: 'masses', n: 230, lobes: 15, size: 0.38, core: 0.66, tex: 0, fork: 0.24, limbs: 5, rise: 0.6, trunk: 0.27, bark: 'smooth', cols: ['#697d38', '#75853d', '#637636', '#71803a'], turn: '#c0a03a', early: 0.7 },
    redoak: { h: 15.5, r: 6, low: 0.2, form: [0.6, 0.95, 1, 0.92, 0.72, 0.36], way: 'masses', n: 250, lobes: 17, size: 0.36, core: 0.6, tex: 1, fork: 0.28, limbs: 6, rise: 0.45, trunk: 0.4, bark: 'furrow', cols: ['#62793a', '#697d3c', '#5d713a', '#71803e'], turn: '#a04a2c', early: 0.7 },
    coffeetree: { h: 14, r: 5.2, low: 0.32, form: [0.35, 0.7, 0.95, 1, 0.86, 0.5], way: 'masses', n: 180, lobes: 14, flat: 0.5, size: 0.44, core: 0, tex: 2, fork: 0.26, limbs: 6, rise: 0.8, trunk: 0.3, bark: 'plate', cols: ['#848f45', '#8e9a4e', '#a39e48'], turn: '#ccb040', early: 1 },
    ginkgo: { h: 12, r: 3.4, low: 0.2, form: [0.7, 1, 0.9, 0.7, 0.45, 0.2], way: 'masses', n: 180, lobes: 14, size: 0.42, core: 0.3, tex: 0, fork: 0.5, limbs: 8, rise: 0.5, trunk: 0.22, bark: 'furrow', cols: ['#8a9a48', '#959f4a', '#aaa648'], turn: '#d6b638', early: 1 },
    cottonwood: { h: 18, r: 6.4, low: 0.24, form: [0.45, 0.8, 1, 0.95, 0.8, 0.5], way: 'masses', n: 250, lobes: 18, size: 0.35, core: 0.45, tex: 0, fork: 0.24, limbs: 6, rise: 0.8, trunk: 0.52, bark: 'deep', cols: ['#7d8c44', '#87934a', '#758541'], turn: '#d0a836', early: 1 },
    sycamore: { h: 17, r: 6.2, low: 0.24, form: [0.5, 0.86, 1, 0.95, 0.75, 0.42], way: 'masses', n: 225, lobes: 16, size: 0.4, core: 0.42, tex: 1, fork: 0.26, limbs: 7, rise: 0.6, trunk: 0.42, bark: 'peel', cols: ['#7d8a46', '#86914c', '#748243'], turn: '#a98a48', early: 0.8 },
    crab: { h: 5.2, r: 2.7, low: 0.28, form: [0.55, 0.92, 1, 0.9, 0.55], way: 'masses', n: 130, lobes: 11, size: 0.42, core: 0.5, tex: 0, fork: 0.1, limbs: 5, rise: 0.5, trunk: 0.12, bark: 'smooth', cols: ['#75803f', '#6d7d3e', '#67783b', '#7a7e3f', '#8a8244'], turn: '#b06a34', early: 0.8 },
    cypress: { h: 13, r: 3, low: 0.1, form: [1, 0.86, 0.68, 0.5, 0.3, 0.1], way: 'tiers', n: 430, size: 0.24, spray: 0.27, core: 0.6, tex: 3, lift: 0.02, trunk: 0.3, bark: 'strip', cols: ['#6f7f47', '#78864a', '#697943'], turn: '#a06a3c', early: 0.8 },
    cedar: { h: 7, r: 1.9, low: 0.02, form: [0.8, 1, 0.92, 0.7, 0.42, 0.1], way: 'tiers', n: 460, size: 0.4, spray: 0.24, core: 0.78, tex: 3, lift: 0.3, trunk: 0.14, bark: 'strip', cols: ['#53664a', '#5b6c4e', '#4c6544'] },
    spruce: { h: 14, r: 3.2, low: 0.04, form: [1, 0.86, 0.68, 0.5, 0.32, 0.14, 0.03], way: 'tiers', n: 560, size: 0.24, spray: 0.25, core: 0.6, tex: 3, lift: -0.16, trunk: 0.24, bark: 'scale', cols: ['#587060', '#627c6a', '#546c58', '#698475'] },
    pine: { h: 14, r: 3.9, low: 0.3, form: [0.7, 1, 0.9, 0.82, 0.6, 0.3], way: 'masses', n: 170, lobes: 15, flat: 0.5, size: 0.4, core: 0.42, tex: 4, fork: 0.72, limbs: 9, rise: 0.12, trunk: 0.27, bark: 'plate', warm: 1, cols: ['#5b6f46', '#637848', '#546942'] },
    shrub: { h: 1.15, r: 0.85, low: 0.06, form: [0.7, 0.95, 1, 0.86, 0.5], way: 'low', n: 78, lobes: 7, size: 0.62, core: 0.66, tex: 0, cols: ['#5c7340', '#667a44', '#557044', '#627642', '#72793f'], turn: '#9a5a34', early: 0.4 },
  };
  Object.assign(KINDS, {
    juniper: { ...KINDS.shrub, h: 0.7, r: 1.3, n: 110, lobes: 10, size: 0.42, tex: 3, cols: ['#62734a', '#6a7b4d', '#5a6d48'], turn: 0 }, yew: { ...KINDS.shrub, h: 1.6, r: 0.9, n: 110, size: 0.5, tex: 3, cols: ['#4b5c38', '#52613c'], turn: 0 },
    sumac: { ...KINDS.shrub, h: 1.5, r: 1, core: 0.4, tex: 2, cols: ['#8f8a44', '#a8583a', '#9a4a34', '#7b8446'], turn: '#a8432a', early: 1 }, prairie: { h: 1.15, r: 0.62, way: 'grass', tex: 6, cols: ['#b8a468', '#a39c5e', '#8f9152', '#c0a566'] }, flowers: { ...KINDS.shrub, h: 0.5, r: 0.55, n: 54, core: 0.4, tex: 0, cols: ['#75803f', '#846a8a', '#c0a245', '#8f5863', '#66783e'], turn: 0 },
    // A clipped run of shrubs, one metre long. The planting lists never ask for it by name: rows of shrub and yew become it.
    hedge: { h: 1, r: 0.5, way: 'hedge', tex: 5, cols: KINDS.shrub.cols }, yewhedge: { h: 1, r: 0.5, way: 'hedge', tex: 3, cols: ['#4b5c38'] },
  });
  SC.TREE_KINDS = KINDS;
  const BROAD = ['oak', 'cottonwood', 'maple', 'locust', 'locust', 'elm', 'linden', 'oak', 'sycamore'], SMALL = ['crab', 'crab', 'crab', 'maple'], CONE = ['spruce', 'pine', 'spruce'];
  // The kind a tree is. Mapped trees say broadleaf (0), conifer (1) or small ornamental (2).
  SC.treeKind = (t) => t.kind || (t.kind = (t.k === 1 ? CONE : t.k === 2 ? SMALL : BROAD)[(t.t * 7919 | 0) % (t.k === 1 ? 3 : t.k === 2 ? 4 : 9)]);
  const tones = new Map(), tone = (hex) => { if (!tones.has(hex)) tones.set(hex, SC.tint(hex)); return tones.get(hex); };
  // A tree's colour, and whether it has started dropping leaves.
  SC.leaf = (t) => { const k = KINDS[SC.treeKind(t)], c = tone(k.cols[(t.t * 997 | 0) % k.cols.length]); return { col: c, turned: c.r > c.g * 0.95 && k.tex < 3 }; };
  // How far into autumn a tree is, from 0 to 1. Most have barely started.
  SC.autumn = (t) => { const k = KINDS[SC.treeKind(t)]; if (!k.turn) return { col: SC.leaf(t).col, much: 0 }; const u = (t.t * 389) % 1; return { col: tone(k.turn), much: Math.min(1, (0.02 + 0.6 * Math.pow(u, 7)) * k.early + (SC.leaf(t).turned ? 0.08 : 0)) }; };

  // Eight leaf clusters in a sheet, four across and two down: 0 plain leaves, 1 lobed leaves, 2 fine leaflets, 3 flat needle boughs, 4 pine tufts, 5 small hedge leaves, 6 grass blades, 7 seed plumes.
  // Brightness is painted in; each tree adds its own colour.
  SC.leafSheet = function (S) {
    const c = document.createElement('canvas'); c.width = S * 4; c.height = S * 2; const g = c.getContext('2d', { willReadFrequently: true }), r = SC.rng(41), q = S / 512;
    const grey = (v, warm = 0) => `rgb(${Math.min(255, v * (1.03 + warm)) | 0},${Math.min(255, v) | 0},${Math.max(0, v * (0.92 - warm)) | 0})`, bark = (v) => `rgb(${v * 1.25 | 0},${v * 0.92 | 0},${v * 0.9 | 0})`;
    const line = (a, b, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
    // One leaf from its stalk at x, y. lobes 0 is a plain oval with a point.
    const leaf = (x, y, a, L, wide, v, lobes) => {
      g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.72 + r() * 0.28); const warm = (r() - 0.4) * 0.12;
      const half = (s) => { g.beginPath(); g.moveTo(0, 0); if (lobes) { for (let i = 0; i <= lobes * 2; i++) { const u = (i + 0.6) / (lobes * 2 + 1), w = wide * Math.sin(Math.min(1, u * 1.1) * 2.9) * (i % 2 ? 0.5 : 1); g.lineTo(L * u, s * Math.max(0.5, w)); } g.lineTo(L, 0); } else { g.quadraticCurveTo(L * 0.3, s * wide * 1.5, L, 0); } g.closePath(); };
      g.fillStyle = grey(v, warm); half(-1); g.fill(); g.fillStyle = grey(v * 0.84, warm); half(1); g.fill(); if (L > 9) line([0, 0], [L * 0.9, 0], Math.max(0.7, q * 1.1), grey(Math.min(250, v * 1.13), warm)); g.restore();
    };
    // One leafy branch that enters at the foot of the tile and forks its way up. Under layers are painted first and darker, and sky shows between the twigs.
    const spray = (col, row, boughs, len, wide, lobes, step) => {
      const x0 = col * S, y0 = row * S, inside = (x, y) => Math.hypot((x - x0 - S / 2) / (S * 0.45), (y - y0 - S * 0.52) / (S * 0.47)) < 0.93 + 0.1 * Math.sin(x * 0.05 / q) || y > y0 + S * 0.8 && Math.abs(x - x0 - S / 2) < S * 0.2;
      const twig = (x, y, a, far, w, v, deep) => {
        const bend = (r() - 0.5) * 0.16; let d = 0, i = (r() * 3) | 0;
        while (d < far && inside(x, y)) {
          const st = step * (0.8 + r() * 0.4), e = [x + Math.cos(a) * st, y + Math.sin(a) * st]; line([x, y], e, Math.max(q * 1.3, w * (1 - 0.7 * d / far)), bark(62 + v * 0.2)); [x, y] = e; d += st; a += bend + (r() - 0.5) * 0.24; i++;
          if (deep && i % 2 && d > far * 0.12) twig(x, y, a + (i % 4 === 1 ? 1 : -1) * (0.6 + r() * 0.45), far * (0.34 + r() * 0.3) * (1.15 - 0.5 * d / far), w * 0.5, v + r() * 14 - 7, deep - 1);
          if (deep < 2) for (const s of [1, -1]) if (r() < 0.74) leaf(x, y, a + s * (0.65 + r() * 0.75), len * (0.65 + r() * 0.5), wide * (0.7 + r() * 0.45), v + r() * 46, lobes);
        }
        leaf(x, y, a, len, wide, v + 40, lobes);
      };
      for (let k = 0; k < boughs; k++) twig(x0 + S * 0.5, y0 + S - len * 1.2, -1.571 + (((k * 0.618 + 0.3) % 1) - 0.5) * 1.9, S * (0.55 + r() * 0.38), q * 5, 128 + (k / boughs) * 58, 2);
    };
    const tile = (col, row, f) => { g.save(); g.beginPath(); g.rect(col * S + 3, row * S + 3, S - 6, S - 6); g.clip(); f(col * S, row * S); g.restore(); };
    g.lineCap = 'round';
    tile(0, 0, () => spray(0, 0, 4, 25 * q, 8.5 * q, 0, 19 * q)); tile(1, 0, () => spray(1, 0, 4, 31 * q, 11 * q, 3, 23 * q));
    // Fronds of small paired leaflets hung along thin branches.
    tile(2, 0, (x0, y0) => { const frond = (x, y, a, m, v) => { for (let i = 0; i < m; i++) { const e = [x + Math.cos(a) * 7.6 * q, y + Math.sin(a) * 7.6 * q]; line([x, y], e, q * 1.5, grey(v * 0.78)); [x, y] = e; a += (r() - 0.42) * 0.12; for (const s of [1, -1]) leaf(x, y, a + s * 1.15, 15 * q * (1 - 0.4 * i / m), 3.6 * q, v + r() * 26, 0); } }; for (let k = 0; k < 7; k++) { let x = x0 + S / 2, y = y0 + S * 0.93, a = -1.571 + (((k * 0.618 + 0.3) % 1) - 0.5) * 2; const n = 11 + (r() * 5 | 0); for (let i = 0; i < n; i++) { const e = [x + Math.cos(a) * 25 * q, y + Math.sin(a) * 25 * q]; line([x, y], e, q * (4.4 - 3 * i / n), bark(74)); [x, y] = e; a += (r() - 0.5) * 0.3; if (i > 2 && Math.hypot(x - x0 - S / 2, y - y0 - S * 0.55) > S * 0.33) break; if (i > 1) for (const s of [1, -1]) if (r() < 0.8) frond(x, y, a + s * (0.6 + r() * 0.8), 9 + (r() * 7 | 0), 132 + k * 9); } frond(x, y, a, 11, 200); } });
    // A flat bough: a stem from the left edge to the right with side twigs, thick with needles.
    tile(3, 0, (x0, y0) => { const cy = y0 + S / 2; line([x0 + 4, cy], [x0 + S * 0.94, cy], 6 * q, bark(70)); for (let k = 0; k < 46; k++) { const u = 0.02 + r() * 0.03 + (k / 46) * 0.9, s = k % 2 ? 1 : -1, far = (S * 0.42 * Math.min(1, 0.5 + u * 1.7) * Math.pow(1 - u, 0.6) + 14 * q) * (0.5 + r() * 0.58), v = 122 + k + r() * 56; let a = s * (0.7 + r() * 0.35), x = x0 + u * S, y = cy; const n = Math.ceil(far / (6 * q)); for (let i = 0; i < n; i++) { const e = [x + Math.cos(a) * 6 * q, y + Math.sin(a) * 6 * q]; line([x, y], e, q * 2.2, bark(v * 0.55)); [x, y] = e; a += (r() - 0.5) * 0.16; const w = v * (0.82 + 0.3 * i / n) + r() * 22; for (const t of [1, -1, 0.3]) line([x, y], [x + Math.cos(a + t * (0.6 + r() * 0.4)) * 11 * q, y + Math.sin(a + t * (0.6 + r() * 0.4)) * 11 * q], q * 1.7, grey(w)); } } });
    // Pine tufts: long needles that burst from the ends of forking twigs.
    tile(0, 1, (x0, y0) => { for (let k = 0; k < 44; k++) { const arm = -1.571 + ((k % 5) - 2) * 0.55, d = Math.sqrt((k + 1) / 44), jx = x0 + S / 2 + Math.cos(arm) * S * 0.44 * d, jy = y0 + S * 0.86 + Math.sin(arm) * S * 0.44 * d, a = arm + (r() - 0.5) * 2.2, x = SC.clamp(jx + Math.cos(a) * S * 0.16, x0 + S * 0.14, x0 + S * 0.86), y = SC.clamp(jy + Math.sin(a) * S * 0.16, y0 + S * 0.14, y0 + S * 0.86), v = 118 + k * 0.7 + r() * 45; line([x0 + S / 2, y0 + S * 0.93], [jx, jy], 1.6 * q, bark(110)); line([jx, jy], [x, y], 1.6 * q, bark(110)); for (let i = 0; i < 44; i++) { const b = a + (r() - 0.5) * 4, L = (30 + r() * 30) * q; line([x, y], [x + Math.cos(b) * L, y + Math.sin(b) * L], q * 1.8, grey(v + r() * 50)); } } });
    // Small leaves packed close, with a few bare twigs showing: a clipped face.
    tile(1, 1, (x0, y0) => { g.fillStyle = grey(74); g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, d = S * (0.37 + 0.04 * Math.sin(a * 7) + 0.03 * r()); g.lineTo(x0 + S / 2 + Math.cos(a) * d * 1.08, y0 + S / 2 + Math.sin(a) * d * 1.08); } g.fill(); for (let i = 0; i < 90; i++) { const b = r() * 6.28, d = r() * S * 0.36, x = x0 + S / 2 + Math.cos(b) * d, y = y0 + S / 2 + Math.sin(b) * d, a = b + (r() - 0.5) * 1.6; line([x, y], [x + Math.cos(a) * 60 * q, y + Math.sin(a) * 60 * q], q * (1.5 + r() * 2), bark(66 + r() * 30)); } for (let i = 0; i < 2300; i++) { const a = r() * 6.283, d = Math.pow(r(), 0.55) * S * 0.47, v = 96 + (i / 2300) * 100 + r() * 44; leaf(x0 + S / 2 + Math.cos(a) * d * 1.06, y0 + S / 2 + Math.sin(a) * d * 1.06, r() * 6.28, (15 + r() * 6) * q, 5.6 * q, v, 0); } });
    // Blades that rise from one foot and arch over, green low down and straw at the tips.
    tile(2, 1, (x0, y0) => { for (let i = 0; i < 260; i++) { const x = x0 + S / 2 + (r() - 0.5) * S * 0.3, lean = (r() - 0.5) * S * 0.86, top = y0 + S * (0.06 + r() * 0.62), v = 116 + (i / 260) * 90 + r() * 30, k = g.createLinearGradient(0, y0 + S, 0, top); k.addColorStop(0, `rgb(${v * 0.5 | 0},${v * 0.62 | 0},${v * 0.42 | 0})`); k.addColorStop(0.55, `rgb(${v * 0.84 | 0},${v * 0.94 | 0},${v * 0.66 | 0})`); k.addColorStop(1, grey(v, 0.1)); g.strokeStyle = k; g.lineWidth = q * (2 + r() * 2.2); g.beginPath(); g.moveTo(x, y0 + S - 3); g.quadraticCurveTo(x + lean * 0.12, top - S * 0.02, SC.clamp(x + lean, x0 + 8, x0 + S - 8), top + Math.abs(lean) * 0.42); g.stroke(); } });
    // Upright stalks with a feathery head.
    tile(3, 1, (x0, y0) => { for (let i = 0; i < 17; i++) { const x = x0 + S * (0.34 + 0.32 * r()), tx = SC.clamp(x + (x - x0 - S / 2) * 1.5 + (r() - 0.5) * 40 * q, x0 + 30 * q, x0 + S - 30 * q), ty = y0 + S * (0.05 + r() * 0.24), v = 170 + r() * 60; line([x, y0 + S], [tx, ty + 60 * q], q * 2.4, grey(v * 0.8, 0.05)); for (let j = 0; j < 90; j++) { const u = j / 90, w = Math.sin(Math.min(1, u * 1.15) * 2.9) * 13 * q, px = tx + (x - tx) * u * 0.34, py = ty + u * S * 0.3, s = r() < 0.5 ? 1 : -1; line([px, py], [px + s * w * r(), py - 9 * q], q * 1.7, grey(v + r() * 30 - 8, 0.06)); } } });
    return SC.steadyEdges(g.getImageData(0, 0, S * 4, S * 2), S);
  };

  // Smaller copies of the sheet for far trees. Each keeps the same share of leaf to gap, so crowns do not thin out or sparkle as they shrink.
  SC.steadyEdges = function (img, S, cut = 0.42) {
    const G = globalThis.THREE, W0 = img.width, H0 = img.height, D = img.data, tiles = [];
    for (let ty = 0; ty < H0; ty += S) for (let tx = 0; tx < W0; tx += S) {
      let s = [0, 0, 0], n = 0; for (let y = ty; y < ty + S; y++) for (let x = tx; x < tx + S; x++) { const i = (y * W0 + x) * 4; if (D[i + 3] > cut * 255) { s[0] += D[i]; s[1] += D[i + 1]; s[2] += D[i + 2]; n++; } }
      s = s.map((v) => v / Math.max(1, n)); tiles.push(n / (S * S)); for (let y = ty; y < ty + S; y++) for (let x = tx; x < tx + S; x++) { const i = (y * W0 + x) * 4, a = D[i + 3] / 255; if (a < 0.99) for (let k = 0; k < 3; k++) D[i + k] = D[i + k] * a + s[k] * (1 - a); }
    }
    const maps = [img]; let from = Float32Array.from(D), w = W0, h = H0;
    while (w > 1 || h > 1) {
      const nw = Math.max(1, w >> 1), nh = Math.max(1, h >> 1), to = new Float32Array(nw * nh * 4), out = new ImageData(nw, nh), sx = w > 1 ? 1 : 0, sy = h > 1 ? 1 : 0;
      for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) { const a = (y * (1 + sy) * w + x * (1 + sx)) * 4, b = a + sx * 4, c = a + sy * w * 4, d = c + sx * 4, o = (y * nw + x) * 4; for (let k = 0; k < 4; k++) to[o + k] = (from[a + k] + from[b + k] + from[c + k] + from[d + k]) / 4; }
      const s = S * nw / W0; for (let i = 0; i < to.length; i++) out.data[i] = to[i];
      if (s >= 2) tiles.forEach((want, t) => { const x0 = (t % 4) * s, y0 = (t >> 2) * s, bins = new Uint32Array(256); for (let y = y0; y < y0 + s; y++) for (let x = x0; x < x0 + s; x++) bins[to[(y * nw + x) * 4 + 3] | 0]++; let sum = 0, v = 255; while (v > 1 && sum + bins[v] < want * s * s) sum += bins[v--]; const k = Math.min(4, (cut * 255) / v); for (let y = y0; y < y0 + s; y++) for (let x = x0; x < x0 + s; x++) { const i = (y * nw + x) * 4 + 3; out.data[i] = Math.min(255, to[i] * k); } });
      maps.push(out); from = to; w = nw; h = nh;
    }
    const t = new G.Texture(img); t.mipmaps = maps; t.generateMipmaps = false; t.encoding = G.sRGBEncoding; t.anisotropy = 4; t.flipY = false; t.needsUpdate = true; return t;
  };

  // Bark, once round the trunk and about 1.8 m tall. Cells are ridges or plates; the lines between them are the cracks.
  // nx, ny: cells across and up. wander: how crooked. crack: how wide the cracks are. low, high: crack and ridge colours. mix: other colours some cells take.
  const BARKS = {
    furrow: { nx: 23, ny: 10, wander: 0.95, crack: 0.5, low: '#443c34', high: '#918779', mix: ['#857b6e', '#9a9184', '#7a7065'], grain: 0.3, deep: 0.016 }, deep: { nx: 14, ny: 6, wander: 0.7, crack: 0.55, low: '#3d352d', high: '#94897a', mix: ['#a09484', '#857a6b'], grain: 0.3, deep: 0.026 },
    plate: { nx: 24, ny: 6, wander: 0.6, crack: 0.32, low: '#4a3f36', high: '#83766a', mix: ['#8a7a6b', '#776c61', '#8e8073'], grain: 0.3, deep: 0.016 }, peel: { nx: 8, ny: 7, wander: 0.5, crack: 0.07, low: '#8c846f', high: '#c4bda7', mix: ['#d2ccb8', '#b0a78e', '#a0977d', '#c9c1aa', '#92866f'], grain: 0.06, deep: 0.006 },
    smooth: { nx: 14, ny: 3, wander: 0.5, crack: 0.55, low: '#726b62', high: '#8f897e', mix: ['#948e83', '#89837a'], grain: 0.17, deep: 0.006 }, scale: { nx: 16, ny: 26, wander: 0.4, crack: 0.2, low: '#3a2f28', high: '#7c6a5d', mix: ['#87766a', '#6d5c50'], grain: 0.2, deep: 0.012 }, strip: { nx: 17, ny: 2, wander: 0.3, crack: 0.34, low: '#4a3226', high: '#94725c', mix: ['#a08370', '#83604b', '#8f7f74'], grain: 0.26, deep: 0.016 },
  };
  SC.barkSkin = function (name) {
    const B = BARKS[name], W = 256, H = 512, r = SC.rng(77 + name.length), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), lo = rgb(B.low), tones2 = [B.high, B.high, ...B.mix].map(rgb), N = B.nx * B.ny;
    const cx = [], cy = [], tn = [], lift = []; for (let i = 0; i < N; i++) { cx.push(0.5 + (r() - 0.5) * 0.8); cy.push(0.5 + (r() - 0.5) * 0.8 + ((i % B.nx) % 2) * 0.5); tn.push(tones2[(r() * tones2.length) | 0]); lift.push(0.82 + r() * 0.3); }
    // Soft noise that repeats a times across and b times up. The same rows and columns come round again and again, so their places are worked out first.
    const spots = Float32Array.from({ length: 128 * 64 }, () => r()), noise = (a, b) => {
      const place = (n, m, wrap) => { const i0 = new Uint16Array(n), i1 = new Uint16Array(n), f = new Float32Array(n); for (let q = 0; q < n; q++) { const x = (q / n) * m, i = Math.floor(x), t = x - i; i0[q] = (i % m) % wrap; i1[q] = ((i + 1) % m) % wrap; f[q] = t * t * (3 - 2 * t); } return [i0, i1, f]; }, [x0, x1, s] = place(W, a, 128), [y0, y1, t] = place(H, b, 64);
      return (x, y) => { const j = y0[y] * 128, k = y1[y] * 128, u = s[x], v = t[y]; return (spots[j + x0[x]] * (1 - u) + spots[j + x1[x]] * u) * (1 - v) + (spots[k + x0[x]] * (1 - u) + spots[k + x1[x]] * u) * v; };
    }, n1 = noise(6, 12), n2 = noise(8, 9), n3 = noise(77, 53), n4 = noise(121, 37), n5 = noise(93, 17), n6 = noise(41, 61), n7 = noise(17, 23), n8 = noise(4, 5), nx = B.nx, ny = B.ny;
    const t = SC.canvasTexture(W, H, (c) => {
      const img = c.createImageData(W, H), D = img.data;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const X = (x / W) * nx + (n1(x, y) - 0.5) * B.wander * 2, Y = (y / H) * ny + (n2(x, y) - 0.5) * B.wander, i0 = Math.floor(X), j0 = Math.floor(Y); let a = 81, b = 81, who = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const m = (i0 + i + nx) % nx, n = (j0 + j + ny) % ny, k = n * nx + m, dx = i0 + i + cx[k] - X, dy = j0 + j + cy[k] - Y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; who = k; } else if (d < b) b = d; }
        // Rounded ridge, fine lengthways grain, and slow patches of lichen and damp.
        const e = SC.clamp((Math.sqrt(b) - Math.sqrt(a)) / B.crack + (n3(x, y) + n4(x, y) - 1) * B.grain * 0.9, 0, 1), ridge = Math.pow(e, 0.7), fine = 1 - B.grain + B.grain * 2 * (0.45 * n5(x, y) + 0.3 * n6(x, y) + 0.25 * n7(x, y)), slow = n8(x, y), k = (y * W + x) * 4, l = fine * lift[who], moss = Math.max(0, slow - 0.68) * 1.1;
        for (let q = 0; q < 3; q++) D[k + q] = Math.min(255, (lo[q] + (tn[who][q] * l - lo[q]) * ridge) * (0.88 + slow * 0.24) * (1 - moss) + moss * ridge * [128, 134, 112][q]); D[k + 3] = 255;
      }
      c.putImageData(img, 0, 0);
    }); t.anisotropy = 4;
    return { map: t, deep: B.deep };
  };

  // Small things found on and under trees near the rider: number tags, stakes and straps on young trees, leaves dropped at the foot, and squirrels' leaf balls high up.
  SC.treeExtras = function (world, mesh, paint, slope) {
    const G = globalThis.THREE, r = SC.rng(907), { land } = world, KINDS = SC.TREE_KINDS, box = (w, h, d, x, y, z, col) => [new G.BoxGeometry(w, h, d).translate(x, y, z), col], GRASS = SC.SURF.GRASS;
    // Dry leaves as small bent diamonds: centre, size, and how flat they lie.
    const litter = (n, put, flat) => { const p = [], m = [], c = []; for (let i = 0; i < n; i++) { const [x, y, z, s] = put(i), a = r() * 6.28, u = [Math.cos(a) * s, (r() - 0.5) * s * flat, Math.sin(a) * s], v = [-Math.sin(a) * s * 0.42, (r() - 0.5) * s * flat, Math.cos(a) * s * 0.42], q = [[x - u[0], y - u[1], z - u[2]], [x + v[0], y + v[1] + s * 0.25, z + v[2]], [x + u[0], y + u[1], z + u[2]], [x - v[0], y - v[1] + s * 0.25, z - v[2]]], k = 0.55 + r() * 0.6; for (const f of [0, 1, 2, 0, 2, 3]) { p.push(...q[f]); m.push(0, 1, 0); c.push(k, k * (0.86 + r() * 0.14), k * 0.9); } } const g = new G.BufferGeometry(); [['position', p], ['normal', m], ['color', c]].forEach(([n2, a]) => g.setAttribute(n2, new G.Float32BufferAttribute(a, 3))); return g; };
    const solid = new G.MeshLambertMaterial({ vertexColors: true }), dry = new G.MeshLambertMaterial({ vertexColors: true, side: G.DoubleSide }), M = new G.Matrix4(), sets = [
      { reach: 24, mat: solid, geo: () => SC.fuse([box(0.085, 0.055, 0.004, 0, 0, 0.012, '#b9bdb8'), box(0.07, 0.006, 0.005, 0, 0.01, 0.0135, '#4a4d4a'), box(0.05, 0.006, 0.005, 0, -0.008, 0.0135, '#4a4d4a'), box(0.01, 0.01, 0.03, 0, 0.022, 0, '#5a5148')]) },
      { reach: 60, mat: solid, cast: 1, geo: () => SC.fuse([-1, 1].flatMap((s) => [box(0.036, 1.75, 0.012, s * 0.52, 0.72, 0, '#4b5a44'), box(0.01, 1.75, 0.03, s * 0.52, 0.72, 0.014, '#56664e'), box(0.44, 0.035, 0.008, s * 0.29, 1.22, 0.02, '#34322e'), box(0.44, 0.035, 0.008, s * 0.29, 1.22, -0.02, '#34322e')])) },
      { reach: 30, mat: dry, litter: 1, geo: () => litter(64, () => { const a = r() * 6.28, d = 0.32 + Math.pow(r(), 1.5) * 1.5; return [Math.cos(a) * d, 0.085, Math.sin(a) * d, 0.035 + r() * 0.035]; }, 0.4) },
      { reach: 110, mat: dry, geo: () => litter(110, (i) => { const h = 1 - 2 * (i + 0.5) / 110, a = i * 2.4, d = Math.sqrt(1 - h * h), s = 0.2 + r() * 0.09; return [Math.cos(a) * d * s, h * s * 0.8, Math.sin(a) * d * s, 0.075]; }, 1.8) },
    ].map((s) => ({ ...s, list: [], at: [], col: [] })), [tags, stakes, fallen, dreys] = sets, put = (s, t, m, c) => { s.list.push(t); s.at.push(m.elements.slice()); if (c) s.col.push(c); };
    for (const t of world.trees) {
      const k = KINDS[SC.treeKind(t)]; if (!k.trunk) continue; const u = (t.t * 7001) % 1, a = u * 6.28, y = land.height(t.x, t.y), girth = k.trunk * 0.72 * t.r / k.r, single = !(k.fork < 0.15), lawn = world.surface(t.x, t.y) === GRASS;
      if (single && k.way === 'masses' && u < 0.34 && girth > 0.09) put(tags, t, SC.at(t.x + Math.sin(a) * girth * 0.99, y + 1.5, t.y + Math.cos(a) * girth * 0.99, -0.03, a, (u * 9 % 1 - 0.5) * 0.3));
      if (single && lawn && t.r < 1.9 && t.tall < 6.5 && u < 0.7 && [-1, 1].every((s) => world.surface(t.x + Math.cos(a) * s * 0.7, t.y - Math.sin(a) * s * 0.7) === GRASS)) put(stakes, t, SC.at(t.x, y, t.y, 0, a, 0));
      const fall = SC.autumn(t); if (lawn && k.turn && u > 0.3 - fall.much) { const m = SC.at(t.x, y - 0.03, t.y, 0, a, 0, 0.8 + t.r * 0.09, 1, 0.8 + t.r * 0.09), e = m.elements, sx = slope(t.x, t.y, 1, 0), sz = slope(t.x, t.y, 0, 1); for (const i of [0, 8]) e[i + 1] = e[i] * sx + e[i + 2] * sz; const c = SC.tint(k.turn), g = SC.leaf(t).col, w = 0.55 + u * 0.4; put(fallen, t, m, [g.r + (c.r - g.r) * w, g.g + (c.g - g.g) * w, g.b + (c.b - g.b) * w]); }
      if (single && k.way === 'masses' && k.turn && t.tall > 11 && u > 0.93) { const s = t.r / k.r; put(dreys, t, SC.at(t.x + 0.12 * s, y + t.tall * (0.5 + (u - 0.93) * 2), t.y - 0.1 * s, 0, a, 0, 1.15), [0.16, 0.105, 0.06]); }
    }
    for (const s of sets) if (s.list.length) { s.m = mesh(s.geo(), s.mat, s.list.length, !!s.cast); s.m.receiveShadow = true; if (s.col.length) paint(s.m, s.list.length); }
    return {
      near(ex, ez, thrift, send) { for (const s of sets) if (s.m) { let n = 0; const far = s.reach * thrift; if (!s.off) s.list.forEach((t, i) => { if (Math.abs(t.x - ex) > far || Math.abs(t.y - ez) > far) return; s.m.instanceMatrix.array.set(s.at[i], n * 16); if (s.col.length) s.m.instanceColor.array.set(s.col[i], n * 3); n++; }); s.m.count = n; s.m.visible = n > 0; if (n) { send(s.m.instanceMatrix, n); if (s.col.length) send(s.m.instanceColor, n); } } },
      snow(on) { if (fallen.m) { fallen.off = on; if (on) fallen.m.visible = false; } },
    };
  };
})((globalThis.SC = globalThis.SC || {}));
