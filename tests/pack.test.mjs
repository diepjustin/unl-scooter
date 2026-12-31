// The picture packer (src/pack.js), checked by unpacking what it makes the way a graphics chip does.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../src/pack.js';
import '../src/scene.js';
import '../src/later.js';
const { pack, packShort } = globalThis.SC, STEPS = [[2, 8], [5, 17], [9, 29], [13, 42], [18, 60], [24, 80], [33, 106], [47, 183]], AROUND = { 2: [-2, -5, -8, -13, 1, 4, 7, 12], 13: [-1, -2, -3, -10, 0, 1, 2, 9] };
const clip = (v) => Math.max(0, Math.min(255, v)), six = (v) => v << 2 | v >> 4, seven = (v) => v << 1 | v >> 6;

function unpack({ data, width: w, height: h }, clear) {
  const out = new Uint8Array(w * h * 4).fill(255); let p = 0;
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
    const put = (i, j, c, v) => { if (x + i < w && y + j < h) out[((y + j) * w + x + i) * 4 + c] = clip(v); };
    if (clear) { const b = data.subarray(p, p += 8); let all = 0n; for (let i = 2; i < 8; i++) all = all << 8n | BigInt(b[i]); for (let k = 0; k < 16; k++) put(k >> 2, k & 3, 3, b[0] + AROUND[b[1] & 15][Number(all >> BigInt(45 - 3 * k) & 7n)] * (b[1] >> 4)); }
    const b = data.subarray(p, p += 8), fine = b[3] & 2, add = [0, 1, 2].map((c) => (b[c] >> 3) + ((b[c] & 7) > 3 ? (b[c] & 7) - 8 : b[c] & 7)), over = add.map((v) => v < 0 || v > 31);
    if (fine && !over[0]) assert.ok(!over[1], 'a kind of block that is never made');
    if (fine && over[0]) {
      const A = [(b[0] >> 3 & 3) << 2 | b[0] & 3, b[1] >> 4, b[1] & 15], B = [b[2] >> 4, b[2] & 15, b[3] >> 4], d = [3, 6, 11, 16, 23, 32, 41, 64][(b[3] >> 2 & 3) << 1 | b[3] & 1];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const n = i * 4 + j, k = ((b[4] << 8 | b[5]) >> n & 1) << 1 | (b[6] << 8 | b[7]) >> n & 1; for (let c = 0; c < 3; c++) put(i, j, c, k ? B[c] * 17 + (2 - k) * d : A[c] * 17); }
    } else if (fine && over[2]) {
      let all = 0n; for (const v of b) all = all << 8n | BigInt(v); const bits = (hi, lo) => Number(all >> BigInt(lo) & (1n << BigInt(hi - lo + 1)) - 1n);
      const O = [six(bits(62, 57)), seven(bits(56, 56) << 6 | bits(54, 49)), six(bits(48, 48) << 5 | bits(44, 43) << 3 | bits(41, 39))], H = [six(bits(38, 34) << 1 | bits(32, 32)), seven(bits(31, 25)), six(bits(24, 19))], V = [six(bits(18, 13)), seven(bits(12, 6)), six(bits(5, 0))];
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (let c = 0; c < 3; c++) put(i, j, c, i * (H[c] - O[c]) + j * (V[c] - O[c]) + 4 * O[c] + 2 >> 2);
    } else for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const n = i * 4 + j, second = b[3] & 1 ? j > 1 : i > 1, dark = (b[4] << 8 | b[5]) >> n & 1, big = (b[6] << 8 | b[7]) >> n & 1, s = STEPS[second ? b[3] >> 2 & 7 : b[3] >> 5][big] * (dark ? -1 : 1);
      for (let c = 0; c < 3; c++) { const five = second ? add[c] : b[c] >> 3; put(i, j, c, (fine ? five << 3 | five >> 2 : (second ? b[c] & 15 : b[c] >> 4) * 17) + s); }
    }
  }
  return out;
}
const paint = (w, h, dot) => { const p = new Uint32Array(w * h), b = new Uint8Array(p.buffer); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) b.set(dot(x, y, w, h), (y * w + x) * 4); return p; };
const PICTURES = {
  'plain colour': [3, () => [120, 80, 60, 255]], 'glass': [3, (x, y, w, h) => { const t = (x / w + y / h) / 2; return [165 - t * 88, 195 - t * 84, 208 - t * 80, 255]; }],
  'red letters on white': [14, (x, y) => (x % 9 < 3 && y % 11 < 8 ? [200, 20, 40, 255] : [245, 244, 240, 255])], 'white frames on dark panes': [12, (x, y) => (x % 32 < 4 || y % 32 < 4 ? [230, 230, 225, 255] : [40, 60, 80, 255])], 'a cut-out': [8, (x, y, w, h) => (Math.hypot(x - w / 2, y - h / 2) < h * 0.4 ? [60, 120, 40, 255] : [0, 0, 0, 0])],
};
test('packed pictures come out as they went in, either way up and at every size', () => {
  for (const [name, [slack, dot]] of Object.entries(PICTURES)) for (const [w, h] of [[128, 64], [66, 35], [5, 3], [1, 1]]) for (const turn of [false, true]) {
    const most = w * h < 100 ? slack * 2 : slack, now = paint(w, h, dot), was = new Uint8Array(now.buffer.slice(0)), q = pack(now, w, h, turn), got = unpack(q.sizes[0], q.clear); let off = 0, solid = 0, n = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((turn ? h - 1 - y : y) * w + x) * 4, k = (y * w + x) * 4; solid = Math.max(solid, Math.abs(was[i + 3] - got[k + 3])); if (was[i + 3]) for (let c = 0; c < 3; c++) { off += (was[i + c] - got[k + c]) ** 2; n++; } }
    assert.ok(Math.sqrt(off / Math.max(1, n)) <= most, `${name}, ${w} by ${h}: off by ${Math.sqrt(off / n).toFixed(1)}`); assert.ok(solid <= 12, `${name}: see-through parts off by ${solid}`);
    const last = q.sizes[q.sizes.length - 1]; assert.deepEqual([last.width, last.height], [1, 1]); assert.equal(q.sizes.length, 1 + Math.floor(Math.log2(Math.max(w, h))));
    for (const s of q.sizes) assert.equal(s.data.length, Math.ceil(s.width / 4) * Math.ceil(s.height / 4) * (q.clear ? 16 : 8));
  }
});
test('reliefs keep every point exact to their 5, 6 and 5 bits', () => {
  const q = packShort(paint(33, 7, (x, y) => [x * 7, y * 30, 255 - x * 7, 255]), 33, 7, true);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 33; x++) { const v = q.data[y * 33 + x], Y = 6 - y; assert.deepEqual([v >> 11, v >> 5 & 63, v & 31], [Math.round(x * 7 * 31 / 255), Math.round(Y * 30 * 63 / 255), Math.round((255 - x * 7) * 31 / 255)]); }
});
// The game knows glass by its blue (src/wall-light.js), so a pane must stay blue right up to its frame, and the frame must not turn blue.
test('glass is still glass at the edge of its frame', () => {
  const line = (v) => (v / 255) ** 2.2, blue = (p, i) => (line(p[i + 2]) + 0.002) / (line(p[i]) + 0.002) > 1.5;
  for (const [pane, frame] of [[[52, 68, 84], [214, 210, 200]], [[40, 58, 72], [120, 116, 108]], [[60, 78, 96], [70, 48, 42]], [[34, 46, 58], [40, 38, 36]]]) for (const turn of [false, true]) {
    const now = paint(64, 64, (x, y) => [...(x % 21 < 3 || y % 27 < 2 ? frame : pane.map((v) => v + y % 27 / 3)), 255]), was = new Uint8Array(now.buffer.slice(0)), got = unpack(pack(now, 64, 64, turn).sizes[0]); let wrong = 0;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (blue(was, ((turn ? 63 - y : y) * 64 + x) * 4) !== blue(got, (y * 64 + x) * 4)) wrong++;
    assert.equal(wrong, 0, `${wrong} of 4096 points, pane ${pane} in frame ${frame}`);
  }
});

test('a picture that waits to be painted begins in the colour that covers most of it', () => {
  const { toneOf } = globalThis.SC;
  assert.equal(toneOf((c, w, h) => { c.fillStyle = '#123456'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillText('a', 1, 1); }, 40, 20), '#123456');
  assert.equal(toneOf((c) => { c.scale(4, 4); c.fillStyle = '#abc'; c.fillRect(0, 0, 10, 5); }, 40, 20), '#abc', 'drawn in metres');
  assert.equal(toneOf(function* (c, w, h) { yield; c.fillStyle = '#321'; c.fillRect(0, 0, w, h); }, 40, 20), '#321', 'painted bit by bit');
  assert.equal(toneOf((c, w, h) => { c.clearRect(0, 0, w, h); }, 40, 20), 'clear');
  assert.equal(toneOf((c) => { for (;;) { c.beginPath(); c.stroke(); } }, 40, 20), null, 'it gives up on one with no ground colour');
});
