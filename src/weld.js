// Finds the corners that triangles share. It is plain sums on lists of numbers, so the painters (src/painter.js) can do it too.
(function (SC) {
  'use strict';
  SC.free = SC.free || (() => {}); // In the page it hands memory back at once (src/scene.js).
  // Corners that neighbouring triangles share, kept once. data: every corner in turn, wide numbers each. steps: how fine each number is
  // compared, so corners within a few millimetres that look the same are one corner. The kept ones move to the front of data.
  SC.corners = function (data, count, wide, steps) {
    const keys = new Int32Array(count * wide), idx = new Uint32Array(count), size = 1 << Math.ceil(Math.log2(count * 2 + 2)), table = new Int32Array(size).fill(-1); let used = 0;
    for (let c = 0; c < count; c++) {
      const from = c * wide, to = used * wide; let h = 0; for (let j = 0; j < wide; j++) { const r = Math.round(data[from + j] * steps[j]) | 0; keys[to + j] = r; h = Math.imul(h ^ r, 0x5bd1e995); h ^= h >>> 15; }
      let slot = h & (size - 1), hit = -1; while ((hit = table[slot]) >= 0) { const o = hit * wide; let j = 0; while (j < wide && keys[o + j] === keys[to + j]) j++; if (j === wide) break; slot = (slot + 1) & (size - 1); }
      if (hit < 0) { hit = table[slot] = used++; if (to !== from) data.copyWithin(to, from, from + wide); } idx[c] = hit;
    }
    const short = used < 65535 && Uint16Array.from(idx); SC.free(keys, table); if (short) SC.free(idx); return { used, index: short || idx };
  };
  const STEPS = { position: 256, normal: 60, uv: 1024, color: 128, edge: 128 };
  SC.stepsOf = (kinds) => kinds.flatMap(([k, n]) => new Array(n).fill(STEPS[k] || 256));
  // One patch of campus: v holds each corner in turn, with all its numbers side by side. kinds: how many numbers of each sort, and the list they go in.
  // Gives each sort in a list of its own, with every corner kept once.
  SC.weld = function ({ v, count, kinds, steps }) {
    const wide = steps.length, { used, index } = SC.corners(v, count, wide, steps); let w = 0;
    const lists = kinds.map(([s, name]) => { const out = new globalThis[name](used * s); for (let i = 0, k = 0, o = w; i < used; i++, o += wide) for (let j = 0; j < s; j++) out[k++] = v[o + j]; w += s; return out; });
    SC.free(v); return { lists, index };
  };
})((globalThis.SC = globalThis.SC || {}));
