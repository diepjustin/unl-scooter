// Architectural parts that a look can add to one wall. Places along a wall are shares of its length, 0 to 1,
// running west to east or north to south; heights and depths are metres.
(function (SC) {
  'use strict';
  const O = [0, 0], UV = [[0, 0], [1, 0], [1, 1], [0, 1]], STONE = '#ddd0b4';
  const rgb = (hex, k = 1) => { const c = SC.tint(hex); return [c.r * k, c.g * k, c.b * k]; };
  // Turns a share along the wall into metres from its middle.
  const spot = (f, t) => ((Math.abs(f.ux) > Math.abs(f.uz) ? f.ux : f.uz) > 0 ? t - 0.5 : 0.5 - t) * f.L;

  // Small things fixed to walls and roofs. `f` is a wall frame with its middle, directions and length.
  SC.FITTINGS = {
    // A rainwater pipe down a wall, with brackets, a hopper at the top and a shoe at the foot.
    pipe({ trim, slab }, f, a, foot, top, col) {
      const c = rgb(col); slab(trim, f, a - 0.055, a + 0.055, 0.03, 0.13, foot, top, c); slab(trim, f, a - 0.13, a + 0.13, 0.01, 0.2, top - 0.32, top, c); slab(trim, f, a - 0.06, a + 0.06, 0.1, 0.3, foot + 0.02, foot + 0.14, c);
      for (let y = foot + 1.6; y < top - 1; y += 4.6) slab(trim, f, a - 0.085, a + 0.085, 0, 0.145, y, y + 0.06, c);
    },
    // A lamp in a dark hood.
    lamp({ trim, slab }, f, a, y, o = 0) { slab(trim, f, a - 0.15, a + 0.15, o, o + 0.2, y, y + 0.2, rgb('#3a3937')); slab(trim, f, a - 0.12, a + 0.12, o + 0.02, o + 0.17, y - 0.05, y, rgb('#f6efd8', 1.5)); },
    louvre({ trim, slab }, f, a, y, w = 0.5, h = 0.42) { slab(trim, f, a - w / 2, a + w / 2, 0, 0.03, y, y + h, rgb('#2d2c2a')); for (let i = 0; i < 4; i++) slab(trim, f, a - w / 2, a + w / 2, 0.03, 0.06, y + (h * (i + 0.15)) / 4, y + (h * (i + 0.6)) / 4, rgb('#8f8a80')); },
    camera({ trim, slab }, f, a, y) { slab(trim, f, a - 0.05, a + 0.05, 0, 0.06, y, y + 0.16, rgb('#dad7ce')); slab(trim, f, a - 0.02, a + 0.02, 0.05, 0.24, y + 0.06, y + 0.1, rgb('#dad7ce')); slab(trim, f, a - 0.05, a + 0.05, 0.16, 0.42, y - 0.05, y + 0.06, rgb('#e6e3da')); slab(trim, f, a - 0.035, a + 0.035, 0.42, 0.43, y - 0.035, y + 0.045, rgb('#17181a')); },
    // An electric meter, its cabinet and the pipe that feeds it.
    meter({ trim, slab }, f, a) { slab(trim, f, a - 0.28, a + 0.28, 0, 0.2, 0.75, 1.65, rgb('#8d9291')); slab(trim, f, a - 0.27, a + 0.27, 0.2, 0.21, 1.18, 1.19, rgb('#4c5050')); slab(trim, f, a + 0.36, a + 0.42, 0, 0.07, -0.4, 2.9, rgb('#a3a6a4')); slab(trim, f, a + 0.28, a + 0.4, 0.02, 0.06, 1.3, 1.36, rgb('#a3a6a4')); },
    // Pull handles, kick plates, a rail across, a card reader, lamps, a camera and, where nothing else covers the door, a thin canopy.
    door(k, d, cover) {
      // How far behind the door frame the wall stands or null where there is none close by.
      const wall = () => { let best = null; const px = d.x, pz = d.y, r = k.ring; r.forEach((p, i) => { const q = r[(i + 1) % r.length], ex = q[0] - p[0], ez = q[1] - p[1], den = d.nx * ez - d.ny * ex; if (Math.abs(den) < 1e-6) return; const t = ((px - p[0]) * ez - (pz - p[1]) * ex) / den, u = ((px - p[0]) * d.ny - (pz - p[1]) * d.nx) / -den; if (u >= 0 && u <= 1 && t > 0 && t < 5 && (best === null || t < best)) best = t; }); return best === null ? null : { ...f, x: d.x - d.nx * best, z: d.y - d.ny * best }; };
      const { trim, slab } = k, f = { x: d.x - d.nx * 2.2, z: d.y - d.ny * 2.2, ux: -d.ny, uz: d.nx, nx: d.nx, nz: d.ny }, steel = rgb('#b9b7b0'), dark = rgb('#2b2e30'), at = (a0, a1, o0, o1, y0, y1, c) => slab(trim, f, a0, a1, o0, o1, y0, y1, c);
      for (const s of [-1, 1]) {
        const e = (p, q) => [Math.min(s * p, s * q), Math.max(s * p, s * q)]; at(...e(0.13, 0.17), 0.1, 0.18, 0.85, 1.4, steel); at(...e(0.12, 1.1), 0.1, 0.115, 0.04, 0.3, steel);
        at(...e(1.12, 1.2), 0.08, 0.13, 0, 3.05, dark); at(...e(0.04, 0.1), 0.08, 0.125, 0, 2.42, dark); SC.FITTINGS.lamp(k, f, s * 1.4, 2.5, 0.25);
      }
      at(-1.2, 1.2, 0.08, 0.13, 2.38, 2.48, dark); at(-1.12, 1.12, 0.08, 0.12, 1, 1.07, dark); at(1.36, 1.46, 0.25, 0.29, 1.05, 1.2, rgb('#1d1f21')); SC.FITTINGS.camera(k, { ...f, x: f.x + d.nx * 0.32, z: f.z + d.ny * 0.32 }, 1.55, 3.4);
      if (cover) { const w = wall(), to = w ? Math.min(0.2, (w.x - f.x) * d.nx + (w.z - f.z) * d.ny) : 0.2; at(-2.1, 2.1, to, 1.55, 3.74, 3.84, rgb('#4b4a47')); at(-2.12, 2.12, 1.5, 1.6, 3.68, 3.9, rgb('#6a6862')); for (const a of [-0.9, 0.9]) at(a - 0.12, a + 0.12, 0.8, 1.04, 3.72, 3.74, rgb('#fff6dd', 1.5)); }
    },
    // Air handlers on kerbs, fans, pipes through the roof and a hatch, each kept well inside the edge.
    roofTop({ trim }, rings, h, seed) {
      const o = rings[0], q = SC.bounds(o), rand = SC.rng(seed), size = Math.abs(o.reduce((s, p, i) => { const n = o[(i + 1) % o.length]; return s + p[0] * n[1] - n[0] * p[1]; }, 0) / 2), n = Math.min(6, Math.round(size / 420)), put = [];
      const room = (x, z) => { let odd = false, d = 1e9; for (const r of rings) r.forEach(([ax, az], i) => { const [bx, bz] = r[(i + 1) % r.length], L = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L)); d = Math.min(d, Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z)); if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd; }); return odd ? d : 0; };
      for (let i = 0, tries = 0; i < n && tries < 60; tries++) {
        const x = q[0] + (q[2] - q[0]) * rand(), z = q[1] + (q[3] - q[1]) * rand(), d = room(x, z), what = rand(); if (d < 2.4 || put.some((p) => Math.hypot(p[0] - x, p[1] - z) < 4)) continue; put.push([x, z]); i++;
        if (what < 0.3 && d > 3.6) { const w = 2.4 + rand() * 1.8; SC.block(trim, x, h, z, w + 0.2, 0.3, 1.9, rgb('#77756f')); SC.block(trim, x, h + 0.3, z, w, 1.45, 1.7, rgb('#b4b5b0')); SC.block(trim, x - w * 0.2, h + 0.55, z, w * 0.42, 0.95, 1.74, rgb('#6d706e')); SC.prism(trim, x + w * 0.28, h + 1.75, z, 0.5, 0.5, 0.16, 6, rgb('#55585a')); }
        else if (what < 0.6) { SC.block(trim, x, h, z, 1, 0.95, 1, rgb('#a9aba6')); SC.prism(trim, x, h + 0.95, z, 0.4, 0.4, 0.08, 6, rgb('#3f4244')); }
        else if (what < 0.9) { SC.prism(trim, x, h, z, 0.09, 0.09, 0.9, 4, rgb('#8c8d89')); SC.prism(trim, x + 0.9, h, z + 0.3, 0.2, 0.2, 0.5, 5, rgb('#a5a6a1')); SC.prism(trim, x + 0.9, h + 0.5, z + 0.3, 0.36, 0.12, 0.22, 6, rgb('#a5a6a1')); }
        else SC.block(trim, x, h, z, 1.1, 0.55, 1.3, rgb('#8a8880'));
      }
    },
  };

  SC.PARTS2 = {
    fijiRoof: (o) => SC.fijiRoof(o),
    // A row of columns standing out from the wall under a beam, with steps up and an optional pediment.
    portico({ l, trim, roof, slab, face, map }, side, o = {}) {
      const f = face(l.b, side); if (!f) return;
      const { n = 4, at = 0.5, w = 12, r = 0.45, y0 = 0.9, y1 = l.h - 1.6, out = 2.6, beam = 1.4, col = '#e6dcc4', steps = 0, top = null, square = false } = o, m = spot(f, at), c = rgb(col);
      const P = (a, d, y) => [f.x + f.ux * a + f.nx * d, y, f.z + f.uz * a + f.nz * d], doors = map.dests.concat(map.homes).filter((d) => d.n === l.b.n);
      for (let i = 0; i < n; i++) {
        const a = m - w / 2 + (n > 1 ? (w * i) / (n - 1) : w / 2), p = P(a, out - r, 0); if (y0 < 2.5 && doors.some((d) => Math.hypot(d.x - p[0], d.y - p[2]) < 2.6)) continue;
        if (square) slab(trim, f, a - r, a + r, out - r * 2, out, y0, y1, c); else SC.prism(trim, p[0], y0, p[2], r, r * 0.85, y1 - y0, 12, c);
        slab(trim, f, a - r * 1.35, a + r * 1.35, out - r * 2.35, out + r * 0.35, y1 - r, y1, c); slab(trim, f, a - r * 1.35, a + r * 1.35, out - r * 2.35, out + r * 0.35, y0 - 0.1, y0 + r * 0.6, c);
      }
      const a0 = m - w / 2 - r * 1.8, a1 = m + w / 2 + r * 1.8; slab(trim, f, a0, a1, 0, out + r * 0.5, y1, y1 + beam, c);
      if (y0 > 0.2 && y0 < 2.5) slab(trim, f, a0, a1, 0, out + 0.4, -2, y0, rgb('#cfc6b2'));
      if (steps) SC.PARTS2.stairs({ l, trim, slab, face }, side, { at, w: o.sw || w, n: steps, from: out + 0.4, y: y0 });
      if (top === 'gable') { const y = y1 + beam, up = (a1 - a0) * 0.2, q = rgb(o.rc || l.rc || '#4c5158'); trim.tri(P(a0, out + 0.1, y), P(a1, out + 0.1, y), P(m, out + 0.1, y + up), [f.nx, 0, f.nz], O, O, O, c); for (const s of [a0, a1]) roof.quad(P(s, out + 0.4, y), P(m, out + 0.4, y + up + 0.2), P(m, -3, y + up + 0.2), P(s, -3, y), [f.ux * Math.sign(s - m) * 0.37, 0.93, f.uz * Math.sign(s - m) * 0.37], [O, O, O, O], q); }
    },
    stairs({ l, trim, slab, face }, side, { at = 0.5, w = 8, n = 5, from = 0, y = n * 0.16, rail = true }) {
      const f = face(l.b, side), m = spot(f, at); for (let i = 0; i < n; i++) slab(trim, f, m - w / 2, m + w / 2, from, from + (n - i) * 0.36, -2, (y * (i + 1)) / n, rgb(i % 2 ? '#cbc2ae' : '#c0b7a3'));
      if (rail) for (const s of [-1, 1]) slab(trim, f, m + (s * w) / 2 - 0.25, m + (s * w) / 2 + 0.25, from, from + n * 0.36 + 0.3, -2, y + 0.25, rgb('#d5ccb8'));
    },
    canopy({ l, trim, slab, face }, side, { at = 0.5, w = 8, out = 3, y = 3.6, th = 0.4, col = '#e6dcc4', posts = 0, pc = col, wall = 0 }) {
      const f = face(l.b, side), m = spot(f, at); slab(trim, f, m - w / 2, m + w / 2, wall, out, y, y + th, rgb(col));
      for (let i = 0; i < posts; i++) { const a = m - w / 2 + 0.4 + ((w - 0.8) * i) / Math.max(1, posts - 1); slab(trim, f, a - 0.22, a + 0.22, out - 0.7, out - 0.26, -2, y, rgb(pc)); }
    },
    // Another wall pattern laid over part of a wall.
    patch({ l, patch, face, slab, trim }, side, k, from, to, y0 = 0, y1 = l.h, out = 0.12, edge) {
      const f = face(l.b, side), a = Math.min(spot(f, from), spot(f, to)), c = Math.max(spot(f, from), spot(f, to)), P = (t) => [f.x + f.ux * t + f.nx * out, f.z + f.uz * t + f.nz * out];
      if (out > 0.2) slab(trim, f, a, c, 0, out - 0.02, Math.max(-2, y0 - (y0 < 0.5 ? 2 : 0)), y1, rgb(edge || SC.FACADES[k].map)); patch(k, P(a), P(c), c - a, [f.nx, 0, f.nz], y0, y1);
    },
    // Flat piers of stone up a wall.
    pilasters({ l, trim, slab, face }, side, { n = 6, from = 0, to = 1, w = 0.9, out = 0.35, y0 = 0, y1 = l.h, col = STONE }) { const f = face(l.b, side); for (let i = 0; i < n; i++) { const a = spot(f, from + ((to - from) * i) / Math.max(1, n - 1)); slab(trim, f, a - w / 2, a + w / 2, 0, out, y0 || -1, y1, rgb(col)); } },
    // A plain slab on a wall: a stone frame, a parapet, a sign board.
    plate({ l, trim, slab, face }, side, from, to, y0, y1, out, col) { const f = face(l.b, side), a = spot(f, from), c = spot(f, to); slab(trim, f, Math.min(a, c), Math.max(a, c), 0, out, y0 < 0.5 ? -1.5 : y0, y1, rgb(col)); },
    // Lettering on a wall, or the block N if the text is just that. `mid` centres it on a map point; with `r` too it bends round a drum of that radius; `square` ignores a skewed wall.
    words({ l, base, scene, face }, side, text, { at = 0.5, y = l.h - 1.6, size = 1, col = '#4a4336', out = 0.4, r = 0, mid, square } = {}) {
      const G = globalThis.THREE, f = face(l.b, side), a = mid && !r ? (mid[0] - f.x) * f.ux + (mid[1] - f.z) * f.uz : spot(f, at), logo = text === 'N', w = logo ? size * 1.4 : text.length * size * 0.82, t = SC.canvasTexture(logo ? 96 : Math.min(2048, Math.round(text.length * 60)), 96, (c, W, H) => { if (logo) return SC.blockN(c, 6, 6, 84, '#d00000', '#fefdfa', '#d00000'); c.fillStyle = col; c.font = `700 74px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2, W - 8); }, false);
      const m = new G.Mesh(r ? new G.CylinderGeometry(r, r, size * 1.4, 24, 1, true, -w / r / 2, w / r) : new G.PlaneGeometry(w, size * 1.4), new G.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(f.x + f.ux * a + f.nx * out, base + y, f.z + f.uz * a + f.nz * out); if (r || square) m.position.set(mid[0], base + y, mid[1]); m.rotation.y = r ? 0 : square ? { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[side] : Math.atan2(f.nx, f.nz); scene.add(m);
    },
    // A square tower at a place on the map, with an optional pointed or domed top.
    tower({ l, trim, roof, base, patch }, x, z, { w = 6, d = w, y0 = -2, h = 20, k, col = '#9c4a3a', cap = 'flat', ch = 4, cc = '#4c5158', band = STONE }) {
      if (k) for (const [nx, nz, ax, az, L] of [[0, -1, 1, 0, w], [0, 1, 1, 0, w], [1, 0, 0, 1, d], [-1, 0, 0, 1, d]]) { const mx = x + nx * w / 2, mz = z + nz * d / 2; patch(k, [mx - ax * L / 2, mz - az * L / 2], [mx + ax * L / 2, mz + az * L / 2], L, [nx, 0, nz], Math.max(0, y0), h); }
      SC.block(trim, x, k ? h - 0.5 : y0, z, w - (k ? 0.1 : 0), k ? 0.5 : h - y0, d - (k ? 0.1 : 0), rgb(col)); if (band) SC.block(trim, x, h, z, w + 0.6, 0.5, d + 0.6, rgb(band));
      if (cap === 'point') SC.prism(roof, x, h + 0.5, z, Math.max(w, d) * 0.72, 0.05, ch, 4, rgb(cc), 0.7854);
      if (cap === 'dome') for (let i = 0; i < 5; i++) { const a = (i / 5) * 1.57, c = ((i + 1) / 5) * 1.57, r = Math.min(w, d) * 0.5; SC.prism(roof, x, h + 0.5 + Math.sin(a) * ch, z, Math.cos(a) * r, Math.max(0.05, Math.cos(c) * r), (Math.sin(c) - Math.sin(a)) * ch, 14, rgb(cc)); }
    },
    // A plain block on the roof or the ground, placed on the map.
    lump({ trim }, x, z, w, d, y0, y1, col) { SC.block(trim, x, y0 || -2, z, w, y1 - (y0 || -2), d, rgb(col)); },
    chimneys({ trim }, h, col, ...at) { for (const [x, z, w = 1.4] of at) { SC.block(trim, x, h - 4, z, w, 5.5, w * 0.7, rgb(col)); SC.block(trim, x, h + 1.5, z, w + 0.3, 0.3, w * 0.7 + 0.3, rgb(STONE)); } },
  };
})((globalThis.SC = globalThis.SC || {}));
