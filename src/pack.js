// Packs a painted picture into ETC2, a format phones draw from directly. It takes an eighth of the memory, or a quarter with see-through parts, and the chip reads it faster.
// Each block of 4 by 4 points is kept as two halves. A half has one colour, and each of its points is that colour made lighter or darker by one of four steps.
(function (SC) {
  'use strict';
  const STEPS = [2, 8, 5, 17, 9, 29, 13, 42, 18, 60, 24, 80, 33, 106, 47, 183];
  // Which set of steps suits a half, by how far its points stray from its colour (three times over, as red, green and blue are added up).
  const PICK = new Uint8Array(766).map((_, far) => { let k = 0; while (k < 7 && STEPS[k * 2 + 1] * 3 < far * 0.9) k++; return k; });
  const P = new Uint32Array(16), L = new Int32Array(16), LEFT = [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1], TOP = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1];
  // A block of slowly changing colour is kept as three corners of a slope, so glass and sky stay smooth. Gives false if the block is no such slope. Else its two numbers are in PAIR.
  const PAIR = new Uint32Array(2), O = [0, 0, 0], H = [0, 0, 0], V = [0, 0, 0], TOPS = [63, 127, 63], clip = (v, n) => { const q = Math.round(v * n / 255); return q < 0 ? 0 : q > n ? n : q; };
  function slope() {
    for (let c = 0; c < 3; c++) {
      const by = c * 8; let sum = 0, sx = 0, sy = 0; for (let k = 0; k < 16; k++) { const v = P[k] >>> by & 255; sum += v; sx += v * ((k & 3) - 1.5); sy += v * ((k >> 2) - 1.5); } sum /= 16; sx /= 20; sy /= 20;
      for (let k = 0; k < 16; k++) { const e = (P[k] >>> by & 255) - sum - sx * ((k & 3) - 1.5) - sy * ((k >> 2) - 1.5); if (e > 2.6 || e < -2.6) return false; }
      const o = sum - 1.5 * (sx + sy), n = TOPS[c]; O[c] = clip(o, n); H[c] = clip(o + 4 * sx, n); V[c] = clip(o + 4 * sy, n);
    }
    // The spare bits are set so that a reader knows this kind of block: red and green add up as usual, and blue runs over.
    const r = O[0] << 1 | O[1] >> 6, g = (O[1] & 63) << 1 | O[2] >> 5, b = O[2] & 31, down = (v) => (v >> 3) + ((v & 7) > 3 ? (v & 7) - 8 : v & 7) < 0 ? 128 : 0, two = b >> 3, three = b & 7;
    const b0 = r | down(r), b1 = g | down(g), b2 = (two + (three >> 1) > 3 ? 0xe0 : 4) | two << 3 | three >> 1, b3 = (three & 1) << 7 | H[0] >> 1 << 2 | 2 | H[0] & 1, low = (H[1] << 25 | H[2] << 19 | V[0] << 13 | V[1] << 6 | V[2]) >>> 0;
    PAIR[0] = b0 | b1 << 8 | b2 << 16 | b3 << 24; PAIR[1] = low >>> 24 | (low >>> 16 & 255) << 8 | (low >>> 8 & 255) << 16 | (low & 255) << 24; return true;
  }
  // Walls know their glass by how much more blue than red it is (src/wall-light.js), so a pane must not lose its blue nor a window bar take it on. From 0, not glass, to 1.
  const LINE = new Float32Array(256).map((_, v) => Math.pow(v / 255, 2.2) + 0.002), glassy = (r, b) => { const t = Math.max(0, Math.min(1, (LINE[b] / LINE[r] - 1.3) / 0.45)); return t * t * (3 - 2 * t); }, pane = new Float32Array(16);
  // The blue nearest to b that leaves a colour on its own side of that line. R, B: red and blue in steps of size wide, r, b: what they should be.
  const keep = (R, B, wide, top, r, b) => { const is = glassy(r, b) > 0.5; for (let i = 0; i < 3 && glassy(R * wide | 0, B * wide | 0) > 0.5 !== is; i++) B = Math.max(0, Math.min(top, B + (is ? 1 : -1))); return B; };
  // A block where two colours meet, as at the edge of a window, is kept as those two, one of them with a lighter and a darker shade of itself.
  // side: which of the two each point goes with, most: how far off the usual way is. Gives false if this way is no better.
  const lean = new Int32Array(16), side = new Uint8Array(16), SHADES = [3, 6, 11, 16, 23, 32, 41, 64], to = (v) => (v < 0 ? 0 : v > 255 ? 255 : v | 0);
  const near = (k, c, d) => { const v = P[k], r = to(c[0] + d), b = to(c[2] + d), x = (v & 255) - r, y = (v >> 8 & 255) - to(c[1] + d), z = (v >> 16 & 255) - b, g = glassy(r, b) - pane[k]; return x * x + y * y + z * z + g * g * 4000; };
  function pair(most) {
    const sum = [[0, 0, 0], [0, 0, 0]], n = [0, 0]; let found = false;
    for (let k = 0; k < 16; k++) { const q = side[k], v = P[k]; n[q]++; sum[q][0] += v & 255; sum[q][1] += v >> 8 & 255; sum[q][2] += v >> 16 & 255; }
    const c = sum.map((u, q) => { const o = u.map((v) => Math.round(v / n[q] / 17)); o[2] = keep(o[0], o[2], 17, 15, u[0] / n[q] | 0, u[2] / n[q] | 0); return o; }), full = c.map((u) => u.map((v) => v * 17));
    for (let one = 0; one < 2; one++) {
      const A = full[one], B = full[1 - one], light = B[0] + B[1] + B[2]; let far = 0, off = 0, high = 0, low = 0, s = 0;
      for (let k = 0; k < 16; k++) if (side[k] !== one) { const v = P[k]; far = Math.max(far, Math.abs((v & 255) + (v >> 8 & 255) + (v >> 16 & 255) - light)); }
      while (s < 7 && SHADES[s] * 3 < far * 0.8) s++;
      for (let k = 0; k < 16; k++) {
        let best = 0, least = 0; if (side[k] === one) least = near(k, A, 0); else { least = 1e9; for (let i = 1; i < 4; i++) { const e = near(k, B, (2 - i) * SHADES[s]); if (e < least) { least = e; best = i; } } }
        off += least; const bit = 1 << ((k & 3) << 2 | k >> 2); if (best & 2) high |= bit; if (best & 1) low |= bit;
      }
      if (off >= most) continue; most = off; found = true; const a = c[one], b = c[1 - one], r = a[0] >> 2, q = a[0] & 3; // Red runs over, which tells a reader that this is such a block.
      PAIR[0] = (r + q > 3 ? 0xe0 : 4) | r << 3 | q | (a[1] << 4 | a[2]) << 8 | (b[0] << 4 | b[1]) << 16 | (b[2] << 4 | s >> 1 << 2 | 2 | s & 1) << 24; PAIR[1] = high >> 8 | (high & 255) << 8 | low >> 8 << 16 | (low & 255) << 24;
    }
    return found;
  }
  // One size of the picture. from: its points, w by h. out: where the blocks go, two numbers each, after skip others. turn: write it bottom row first.
  function blocks(from, w, h, out, at, turn, skip) {
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
      // The sums of the four quarters: red and blue together, then green.
      let a = 0, b = 0, c = 0, d = 0, e = 0, f = 0, g = 0, i = 0, cold = -256, warm = 256;
      for (let q = 0, k = 0; q < 4; q++) {
        const row = Math.min(y + q, h - 1), o = (turn ? h - 1 - row : row) * w + x;
        for (let r = 0; r < 4; r++, k++) {
          const v = from[x + r < w ? o + r : o + w - 1 - x], rb = v & 0xff00ff, gr = v >> 8 & 255; P[k] = v; L[k] = (v & 255) + gr + (v >> 16 & 255); const t = lean[k] = (v >> 16 & 255) - (v & 255); if (t > cold) cold = t; if (t < warm) warm = t;
          if (q < 2) { if (r < 2) { a += rb; e += gr; } else { b += rb; f += gr; } } else if (r < 2) { c += rb; g += gr; } else { d += rb; i += gr; }
        }
      }
      let dim = 765, lit = 0; for (let k = 0; k < 16; k++) { if (L[k] < dim) dim = L[k]; if (L[k] > lit) lit = L[k]; }
      if (lit - dim < 150 && slope()) { at += skip; out[at++] = PAIR[0]; out[at++] = PAIR[1]; continue; }
      // Cut it the way that sets the halves furthest apart.
      const gap = (m, n, p, q) => Math.abs((m & 0xffff) - (n & 0xffff)) + Math.abs((m >> 16) - (n >> 16)) + Math.abs(p - q), flip = gap(a + b, c + d, e + f, g + i) > gap(a + c, b + d, e + g, f + i) ? 1 : 0;
      const m = flip ? a + b : a + c, n = flip ? c + d : b + d, r1 = m & 0xffff, b1 = m >> 16, g1 = flip ? e + f : e + g, r2 = n & 0xffff, b2 = n >> 16, g2 = flip ? g + i : f + i;
      // Two close colours are kept finely, as one and a small difference. Others are kept coarsely.
      let R = (r1 * 31 + 1020) / 2040 | 0, G = (g1 * 31 + 1020) / 2040 | 0, B = (b1 * 31 + 1020) / 2040 | 0, S = (r2 * 31 + 1020) / 2040 | 0, H = (g2 * 31 + 1020) / 2040 | 0, C = (b2 * 31 + 1020) / 2040 | 0, word, one, two, wide = 8.226; const tint = cold > 2, y1 = r1 >> 3, z1 = b1 >> 3, y2 = r2 >> 3, z2 = b2 >> 3; // tint: some of it leans to blue.
      if (tint) { B = keep(R, B, wide, 31, y1, z1); C = keep(S, C, wide, 31, y2, z2); }
      const dr = S - R, dg = H - G, db = C - B;
      if (dr > -5 && dr < 4 && dg > -5 && dg < 4 && db > -5 && db < 4) {
        word = R << 3 | dr & 7 | (G << 3 | dg & 7) << 8 | (B << 3 | db & 7) << 16 | 2 << 24;
        one = (R << 3 | R >> 2) + (G << 3 | G >> 2) + (B << 3 | B >> 2); two = (S << 3 | S >> 2) + (H << 3 | H >> 2) + (C << 3 | C >> 2);
      } else {
        R = (r1 * 15 + 1020) / 2040 | 0; G = (g1 * 15 + 1020) / 2040 | 0; B = (b1 * 15 + 1020) / 2040 | 0; S = (r2 * 15 + 1020) / 2040 | 0; H = (g2 * 15 + 1020) / 2040 | 0; C = (b2 * 15 + 1020) / 2040 | 0; if (tint) { B = keep(R, B, 17, 15, y1, z1); C = keep(S, C, 17, 15, y2, z2); }
        word = R << 4 | S | (G << 4 | H) << 8 | (B << 4 | C) << 16; one = (R + G + B) * 17; two = (S + H + C) * 17; wide = 17;
      }
      const half = flip ? TOP : LEFT; let far1 = 0, far2 = 0;
      for (let k = 0; k < 16; k++) if (half[k]) { const v = L[k] -= two, u = v < 0 ? -v : v; if (u > far2) far2 = u; } else { const v = L[k] -= one, u = v < 0 ? -v : v; if (u > far1) far1 = u; }
      const s1 = PICK[far1], s2 = PICK[far2], t1 = (STEPS[s1 * 2] + STEPS[s1 * 2 + 1]) * 1.5, t2 = (STEPS[s2 * 2] + STEPS[s2 * 2 + 1]) * 1.5; let dark = 0, big = 0;
      for (let k = 0; k < 16; k++) { const v = L[k], bit = 1 << ((k & 3) << 2 | k >> 2); if (v < 0) { dark |= bit; if (-v > (half[k] ? t2 : t1)) big |= bit; } else if (v > (half[k] ? t2 : t1)) big |= bit; }
      if (tint || cold - warm > 24) {
        let some = 0; for (let k = 0; k < 16; k++) { const v = P[k]; pane[k] = glassy(v & 255, v >> 16 & 255); if (pane[k] > 0.5) some++; } const mixed = some > 0 && some < 16;
        if (mixed || cold - warm > 24) {
          const mid = (cold + warm) / 2, c1 = [R * wide, G * wide, B * wide], c2 = [S * wide, H * wide, C * wide]; let off = 0;
          for (let k = 0; k < 16; k++) { const bit = 1 << ((k & 3) << 2 | k >> 2), q = half[k], v = STEPS[(q ? s2 : s1) * 2 + (big & bit ? 1 : 0)]; side[k] = (mixed ? pane[k] > 0.5 : lean[k] > mid) ? 1 : 0; off += near(k, q ? c2 : c1, dark & bit ? -v : v); }
          if (off > 300 && pair(off)) { at += skip; out[at++] = PAIR[0]; out[at++] = PAIR[1]; continue; }
        }
      }
      at += skip; out[at++] = word | (s1 << 5 | s2 << 2 | flip) << 24; out[at++] = dark >> 8 | (dark & 255) << 8 | big >> 8 << 16 | (big & 255) << 24;
    }
    return at;
  }
  // How solid each point is, for pictures with see-through parts: one middle value for the block, and eight steps around it.
  const AROUND = [-2, -5, -8, -13, 1, 4, 7, 12];
  function solidity(from, w, h, out, at, turn) {
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4, at += 4) {
      let low = 255, high = 0; for (let q = 0, k = 0; q < 4; q++) { const row = Math.min(y + q, h - 1), o = (turn ? h - 1 - row : row) * w; for (let r = 0; r < 4; r++, k++) { const v = from[o + Math.min(x + r, w - 1)] >>> 24; P[r * 4 + q] = v; if (v < low) low = v; if (v > high) high = v; } }
      if (low === high) { out[at] = low | 0x1d << 8 | 0x92 << 16 | 0x49 << 24; out[at + 1] = 0x24 | 0x92 << 8 | 0x49 << 16 | 0x24 << 24; continue; } // The set of steps numbered 13 has one that changes nothing.
      const by = Math.ceil((high - low) / 25), mid = high - 12 * by, base = Math.max(0, mid), bits = [0, 0, 0, 0, 0, 0];
      for (let k = 0; k < 16; k++) { let best = 0, least = 1e9; for (let s = 0; s < 8; s++) { const v = base + AROUND[s] * by, e = Math.abs((v < 0 ? 0 : v > 255 ? 255 : v) - P[k]); if (e < least) { least = e; best = s; } } for (let b = 0; b < 3; b++) if (best >> 2 - b & 1) { const p = k * 3 + b; bits[p >> 3] |= 128 >> (p & 7); } }
      out[at] = base | (by << 4 | 2) << 8 | bits[0] << 16 | bits[1] << 24; out[at + 1] = bits[2] | bits[3] << 8 | bits[4] << 16 | bits[5] << 24;
    }
  }
  // Clear points have no colour of their own. They take that of the points around them, so that no dark rim shows where the two meet.
  function fill(p, w, h) {
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
      let r = 0, g = 0, b = 0, n = 0, none = 0; const X = Math.min(x + 4, w), Y = Math.min(y + 4, h);
      for (let j = y; j < Y; j++) for (let i = x; i < X; i++) { const v = p[j * w + i]; if (v >>> 24) { r += v & 255; g += v >> 8 & 255; b += v >> 16 & 255; n++; } else none++; }
      if (!n || !none) continue; const c = (r / n | 0) | (g / n | 0) << 8 | (b / n | 0) << 16; for (let j = y; j < Y; j++) for (let i = x; i < X; i++) if (!(p[j * w + i] >>> 24)) p[j * w + i] = c;
    }
  }
  // The next size down where some points are see-through: the more solid a point, the more its colour counts.
  function smallerClear(from, w, h, to) {
    const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), at = [0, 0, 0, 0];
    for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k++) {
      const i = y * 2 * w + x * 2, u = h > 1 ? w : 0, e = w > 1 ? 1 : 0; at[0] = i; at[1] = i + e; at[2] = i + u; at[3] = i + u + e; let r = 0, g = 0, b = 0, n = 0;
      for (let q = 0; q < 4; q++) { const v = from[at[q]], a = v >>> 24; r += (v & 255) * a; g += (v >> 8 & 255) * a; b += (v >> 16 & 255) * a; n += a; }
      to[k] = n ? ((r / n + 0.5) | 0 | ((g / n + 0.5) | 0) << 8 | ((b / n + 0.5) | 0) << 16 | (n + 2 >> 2) << 24) >>> 0 : 0;
    }
    return [W, H];
  }
  // The next size down, each point the middle of four.
  function smaller(from, w, h, to) {
    const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1);
    for (let y = 0, k = 0; y < H; y++) { const o = y * 2 * w, u = h > 1 ? w : 0; for (let x = 0; x < W; x++, k++) { const i = o + x * 2, j = w > 1 ? i + 1 : i, a = from[i], b = from[j], c = from[i + u], d = from[j + u]; to[k] = ((a & 0xff00ff) + (b & 0xff00ff) + (c & 0xff00ff) + (d & 0xff00ff) + 0x20002) >>> 2 & 0xff00ff | ((a >>> 8 & 255) + (b >>> 8 & 255) + (c >>> 8 & 255) + (d >>> 8 & 255) + 2 >> 2) << 8; } }
    return [W, H];
  }
  // Every size of a picture, from the full one down to a single point. clear: some of it is see-through. The result is good until the next call.
  let sheet = new Uint32Array(1), spare = new Uint32Array(1);
  SC.pack = function (points, w, h, turn) {
    let clear = false; for (let i = 0, n = w * h; i < n; i++) if (points[i] < 0xff000000) { clear = true; break; }
    const need = Math.ceil(w * h / 2.9) + (w + h) * 4 + 64; if (sheet.length < need) { sheet = new Uint32Array(need); spare = new Uint32Array(w * h); } const sizes = [], full = { width: w, height: h, sizes, clear }; let at = 0;
    for (;;) { if (clear) { fill(points, w, h); solidity(points, w, h, sheet, at, turn); } const to = blocks(points, w, h, sheet, at, turn, clear ? 2 : 0); sizes.push({ width: w, height: h, data: new Uint8Array(sheet.buffer, at * 4, (to - at) * 4) }); at = to; if (w === 1 && h === 1) return full; const [W, H] = (clear ? smallerClear : smaller)(points, w, h, spare); points = spare; w = W; h = H; }
  };
  // For pictures whose colours are numbers: each point on its own in two bytes, 5 bits of red, 6 of green and 5 of blue. Good until the next call.
  let short = new Uint16Array(1);
  SC.packShort = function (points, w, h, turn) {
    if (short.length < w * h) short = new Uint16Array(w * h);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0, o = (turn ? h - 1 - y : y) * w; x < w; x++) { const v = points[i++]; short[o++] = ((v & 255) * 249 + 1024 >> 11) << 11 | ((v >> 8 & 255) * 506 + 1024 >> 11) << 5 | (v >> 16 & 255) * 249 + 1024 >> 11; }
    return { width: w, height: h, data: short.subarray(0, w * h) };
  };
})((globalThis.SC = globalThis.SC || {}));
