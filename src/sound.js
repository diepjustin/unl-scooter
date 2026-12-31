// Everything you hear, worked out from scratch: no recordings and no files.
// Short sounds are drawn into buffers once, just after the first click. Long ones are a few looping noises and tones
// that stay connected for the whole game, and are only turned up, down, brighter or duller as you move.
(function (SC) {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, { clamp } = SC, db = (d) => 10 ** (d / 20);

  // ---------- drawing sounds ----------
  // o: samples  R: samples a second. Each of these adds to what is already there, and wraps round the end so loops have no seam.
  // Struck things: a few tones that die away. parts: pitch, strength, seconds to fade.
  function strike(o, R, at, parts, amp = 1) {
    for (const [f, a, d] of parts) { const n = Math.min(o.length, d * R * 6 | 0), w = (TAU * f) / R, fall = Math.exp(-1 / (d * R)), c = 2 * fall * Math.cos(w), k = fall * fall, s = (at * R) | 0; let y = fall * Math.sin(w) * a * amp, z = 0; for (let i = 1; i < n; i++) { o[(s + i) % o.length] += i < 24 ? (y * i) / 24 : y; const q = c * y - k * z; z = y; y = q; } }
  }
  // A breath of noise round one pitch: scuffs, clicks, splashes. rise: share of its length spent getting louder.
  function puff(o, R, rnd, at, len, f, q, amp, rise = 0.08) {
    const n = (len * R) | 0, s = (at * R) | 0, g = Math.min(1.2, 2 * Math.sin((PI * f) / R)), k = 1 / q, dull = 1 - Math.exp((-TAU * f * 2.2) / R); let lo = 0, band = 0, out = 0;
    for (let i = 0; i < n; i++) { const t = i / n, e = t < rise ? t / rise : ((1 - t) / (1 - rise)) ** 2; lo += g * band; band += g * ((rnd() * 2 - 1) - lo - k * band); out += (band - out) * dull; o[(s + i) % o.length] += out * e * amp; }
  }
  // A whistled note that slides from one pitch to another, for birds. shake: how far and how fast it trembles.
  function whistle(o, R, at, len, f0, f1, amp, bend = 0, shake = 0, rate = 0) {
    const n = (len * R) | 0, s = (at * R) | 0; let p = 0;
    for (let i = 0; i < n; i++) { const t = i / n, f = f0 + (f1 - f0) * t + bend * Math.sin(PI * t) + shake * Math.sin((TAU * rate * i) / R); p += (TAU * f) / R; o[(s + i) % o.length] += (Math.sin(p) + 0.12 * Math.sin(p * 2)) * Math.sin(PI * Math.min(1, t * 1.02)) ** 0.7 * amp; }
  }
  // A voice: a buzz through three resonances that glide from one vowel to the next. Far off or through a crowd no word can be made out.
  const VOWELS = [[730, 1090, 2440], [530, 1840, 2480], [390, 1990, 2550], [570, 840, 2410], [440, 1020, 2240], [490, 1350, 1690], [640, 1190, 2390]];
  function voice(o, R, rnd, at, len, f0, f1, from, to, amp, size = 1) {
    const n = (len * R) | 0, s = (at * R) | 0, y = [0, 0, 0, 0, 0, 0], a = VOWELS[from], b = VOWELS[to], C = [0, 0, 0, 0, 0, 0], G = [1, 0.55, 0.22]; let p = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n; if (i % 48 === 0) for (let k = 0; k < 3; k++) { const f = (a[k] + (b[k] - a[k]) * t) * size, r = Math.exp((-PI * (70 + k * 40)) / R); C[k * 2] = 2 * r * Math.cos((TAU * f) / R); C[k * 2 + 1] = -r * r; }
      p += (f0 + (f1 - f0) * t) / R; p -= p | 0; const x = (p < 0.6 ? 0.5 - 1.6 * (p / 0.6) ** 2 + 0.6 * p : -0.5) * 0.5 + (rnd() - 0.5) * 0.16, e = Math.min(1, t * 9, (1 - t) * 5); let v = 0;
      for (let k = 0; k < 3; k++) { const q = x * 0.06 + C[k * 2] * y[k * 2] + C[k * 2 + 1] * y[k * 2 + 1]; y[k * 2 + 1] = y[k * 2]; y[k * 2] = q; v += q * G[k]; }
      o[(s + i) % o.length] += v * e * amp;
    }
  }
  // Soft wood bars, for everything the game itself wants to tell you.
  const bar = (o, R, at, f, amp = 1, long = 1) => strike(o, R, at, [[f, 0.7, 0.13 * long], [f * 3.93, 0.16, 0.035], [f * 9.2, 0.05, 0.012]], amp);
  // A small steel dome struck once: pairs of tones a hair apart, so it shimmers as it dies away.
  const dome = (o, R, at, f, amp, long = 1) => { strike(o, R, at, [[f, 0.42, 0.42 * long], [f * 1.0032, 0.34, 0.38 * long], [f * 2.71, 0.2, 0.17 * long], [f * 2.724, 0.14, 0.15 * long], [f * 5.06, 0.08, 0.05], [f * 7.7, 0.04, 0.02]], amp); };
  const grains = (o, R, rnd, at, len, n, lo, hi, amp) => { for (let i = 0; i < n; i++) { const t = rnd(); puff(o, R, rnd, at + t * len, 0.006 + rnd() * 0.014, lo + rnd() * (hi - lo), 2.5, amp * (0.3 + rnd()) * (1 - t * 0.6), 0.2); } };

  // name: [seconds, samples a second (0: as the speakers), channels, draw]. Loops are evened out by loudness, the rest by their highest peak.
  const LOOPS = new Set(['air', 'hiss', 'grit', 'murmur', 'cicada', 'cricket']);
  const DRAW = {
    hiss: [2.7, 44100, 1, (o, R, r) => { for (let i = 0; i < o.length; i++) o[i] = r() * 2 - 1; }],
    // Softer noise, louder toward the bottom, the way wind and distance sound. Its ends are blended together.
    air: [6.5, 32000, 2, (o, R, r) => { const n = o.length, x = 9600; let a = 0, b = 0, c = 0; const next = () => { const w = r() * 2 - 1; a = 0.99765 * a + w * 0.099; b = 0.963 * b + w * 0.2965; c = 0.57 * c + w * 1.0527; return a + b + c + w * 0.1848; }; for (let i = 0; i < 4000; i++) next(); for (let i = 0; i < n; i++) o[i] = next(); for (let i = 0; i < x; i++) { const t = i / x; o[i] = o[i] * Math.sqrt(t) + next() * Math.sqrt(1 - t); } }],
    // Loose bits hitting each other: gravel, leaves, drops.
    grit: [3.1, 32000, 1, (o, R, r) => { for (let i = 0; i < 2100; i++) { const s = (r() * o.length) | 0, a = r() ** 2.4 + 0.08, l = 20 + r() * 90; for (let k = 0; k < l; k++) o[(s + k) % o.length] += (r() * 2 - 1) * a * Math.exp((-k / l) * 4); } }],
    ir: [0.95, 0, 2, (o, R, r) => { let lp = 0; for (let i = 0; i < o.length; i++) { const t = i / R; lp += ((r() * 2 - 1) - lp) * (0.55 * Math.exp(-t * 2.4) + 0.05); o[i] = lp * Math.exp(-t * 6.2) * (t < 0.011 ? 0 : 1); } for (const [t, a] of [[0.012, 0.5], [0.021, -0.36], [0.034, 0.3], [0.047, -0.2]]) o[((t + r() * 0.004) * R) | 0] += a; }],

    // Under the wheels.
    tick: [0.09, 32000, 1, (o, R, r) => { strike(o, R, 0, [[165, 0.8, 0.012], [390, 0.4, 0.007]]); puff(o, R, r, 0, 0.022, 1150, 1.1, 0.5); }],
    clack: [0.14, 32000, 1, (o, R, r) => { strike(o, R, 0, [[238, 0.8, 0.022], [517, 0.5, 0.014], [1190, 0.22, 0.007], [2350, 0.1, 0.004]]); puff(o, R, r, 0, 0.02, 1800, 1, 0.3); }],
    rattle: [0.2, 32000, 1, (o, R, r) => { strike(o, R, 0, [[142, 0.9, 0.02]]); for (let i = 0; i < 4; i++) strike(o, R, 0.006 + r() * 0.06, [[1720 + r() * 500, 0.16, 0.012], [2900 + r() * 700, 0.09, 0.008]]); }],
    swish: [0.3, 32000, 1, (o, R, r) => { puff(o, R, r, 0, 0.3, 2300, 0.9, 0.5, 0.45); puff(o, R, r, 0.05, 0.2, 900, 0.8, 0.4, 0.5); }],
    scuff: [0.24, 32000, 1, (o, R, r) => { puff(o, R, r, 0, 0.05, 420, 1, 1, 0.1); puff(o, R, r, 0.03, 0.2, 1500, 0.8, 0.4, 0.15); }],
    // Feet: heel, then toe.
    walk: [0.16, 32000, 1, (o, R, r) => { strike(o, R, 0, [[118, 0.6, 0.014]]); puff(o, R, r, 0, 0.03, 620, 1, 0.8); puff(o, R, r, 0.06, 0.07, 1700, 0.8, 0.22, 0.3); }],
    turf: [0.2, 32000, 1, (o, R, r) => { puff(o, R, r, 0, 0.09, 300, 0.8, 0.9, 0.2); grains(o, R, r, 0.01, 0.14, 12, 1800, 4200, 0.12); }],
    stones: [0.22, 32000, 1, (o, R, r) => { puff(o, R, r, 0, 0.05, 420, 1, 0.5, 0.2); grains(o, R, r, 0, 0.17, 26, 1100, 4200, 0.5); }],
    crunch: [0.26, 32000, 1, (o, R, r) => { puff(o, R, r, 0, 0.2, 700, 1.4, 0.35, 0.4); grains(o, R, r, 0, 0.2, 60, 700, 2300, 0.4); }],
    splash: [0.24, 32000, 1, (o, R, r) => { puff(o, R, r, 0, 0.03, 560, 1, 0.8); puff(o, R, r, 0.015, 0.2, 2600, 0.7, 0.4, 0.15); grains(o, R, r, 0.05, 0.16, 9, 1500, 3400, 0.3); }],

    // Bells, voices and bad luck.
    ding: [2.4, 44100, 1, (o, R, r) => { puff(o, R, r, 0, 0.006, 5200, 1, 0.12); dome(o, R, 0, 2085, 1); }],
    tring: [2.4, 44100, 1, (o, R, r) => { for (const [s, a] of [[0, 1], [0.24, 0.85]]) for (let i = 0; i < 5; i++) { const t = s + i * (0.031 + i * 0.0022); puff(o, R, r, t, 0.005, 4300, 1, 0.1); dome(o, R, t, 1760, a * [0.55, 0.8, 1, 0.8, 0.55][i], 0.8); } }],
    hey: [0.42, 22050, 1, (o, R, r) => { puff(o, R, r, 0, 0.07, 1500, 0.8, 0.05, 0.5); voice(o, R, r, 0.04, 0.34, 205, 168, 1, 2, 1, 1.08); }],
    left: [0.72, 22050, 1, (o, R, r) => { voice(o, R, r, 0, 0.14, 172, 178, 3, 5, 0.8, 1.1); voice(o, R, r, 0.16, 0.16, 180, 172, 4, 5, 0.7, 1.1); voice(o, R, r, 0.36, 0.24, 214, 162, 1, 6, 1, 1.1); puff(o, R, r, 0.6, 0.04, 3600, 1, 0.05); }],
    oof: [0.32, 22050, 1, (o, R, r) => { voice(o, R, r, 0, 0.24, 150, 104, 6, 4, 0.8); puff(o, R, r, 0.05, 0.2, 900, 0.7, 0.08, 0.3); }],
    thud: [0.3, 32000, 1, (o, R, r) => { strike(o, R, 0, [[74, 1, 0.045], [131, 0.6, 0.03], [262, 0.2, 0.014]]); puff(o, R, r, 0, 0.05, 420, 0.9, 0.5); }],
    body: [0.42, 32000, 1, (o, R, r) => { strike(o, R, 0, [[62, 1, 0.055], [108, 0.5, 0.03]]); puff(o, R, r, 0, 0.07, 300, 0.8, 0.8); puff(o, R, r, 0.1, 0.22, 850, 0.7, 0.22, 0.2); }],
    brush: [0.2, 32000, 1, (o, R, r) => { puff(o, R, r, 0, 0.17, 1500, 0.7, 0.5, 0.3); puff(o, R, r, 0.01, 0.07, 260, 0.9, 0.6, 0.2); }],
    // Going down: the frame hits, slides and settles.
    crash: [1.15, 32000, 1, (o, R, r) => { strike(o, R, 0, [[86, 1, 0.05], [171, 0.5, 0.03]]); puff(o, R, r, 0, 0.09, 520, 0.8, 0.8); puff(o, R, r, 0.08, 0.62, 1250, 0.7, 0.24, 0.12); for (const [t, a] of [[0.02, 0.5], [0.13, 0.34], [0.21, 0.26], [0.4, 0.22], [0.63, 0.12], [0.72, 0.08]]) { strike(o, R, t, [[612 + r() * 60, 0.3, 0.05], [1043 + r() * 90, 0.24, 0.04], [1786 + r() * 160, 0.12, 0.025], [150, 0.4, 0.02]], a); puff(o, R, r, t, 0.02, 1400, 1, a * 0.6); } }],
    panel: [0.7, 32000, 1, (o, R, r) => { strike(o, R, 0, [[58, 1, 0.08], [97, 0.8, 0.07], [203, 0.4, 0.05], [341, 0.18, 0.04]]); puff(o, R, r, 0, 0.09, 380, 0.7, 0.9); puff(o, R, r, 0.05, 0.4, 1100, 0.6, 0.12, 0.1); }],
    gust: [0.55, 32000, 1, (o, R, r) => { puff(o, R, r, 0, 0.55, 700, 0.7, 0.8, 0.4); puff(o, R, r, 0.08, 0.4, 1700, 0.6, 0.24, 0.35); }],

    // The game talking to you.
    tap: [0.12, 32000, 1, (o, R, r) => { bar(o, R, 0, 523, 0.6, 0.35); puff(o, R, r, 0, 0.012, 1500, 1, 0.15); }],
    page: [0.34, 32000, 1, (o, R, r) => { puff(o, R, r, 0, 0.3, 2100, 0.6, 0.5, 0.35); puff(o, R, r, 0.2, 0.08, 600, 0.9, 0.5, 0.1); }],
    note: [0.6, 32000, 1, (o, R) => bar(o, R, 0, 523)],
    soft: [0.75, 32000, 1, (o, R) => { bar(o, R, 0, 330, 1, 1.3); bar(o, R, 0.13, 277, 0.9, 1.5); }],
    good: [1.5, 32000, 1, (o, R) => { [392, 494, 587].forEach((f, i) => bar(o, R, i * 0.035, f, 0.7, 1.9)); bar(o, R, 0.24, 784, 0.75, 2.4); bar(o, R, 0.24, 392, 0.5, 2.4); }],
    sorry: [1.2, 32000, 1, (o, R) => { bar(o, R, 0, 311, 0.8, 1.6); bar(o, R, 0.02, 247, 0.6, 1.6); bar(o, R, 0.24, 208, 0.9, 2.2); }],
    stamp: [0.5, 32000, 1, (o, R, r) => { strike(o, R, 0, [[96, 1, 0.03], [214, 0.5, 0.02]]); puff(o, R, r, 0, 0.03, 900, 0.9, 0.6); puff(o, R, r, 0.11, 0.03, 1900, 1, 0.12); bar(o, R, 0.13, 659, 0.35, 1.2); }],
    hurry: [0.75, 32000, 1, (o, R) => { for (let i = 0; i < 4; i++) strike(o, R, i * 0.17, [[i % 2 ? 1180 : 1480, 0.4, 0.012], [i % 2 ? 2700 : 3300, 0.14, 0.006], [420, 0.4, 0.01]]); }],
    zip: [0.5, 32000, 1, (o, R, r) => { whistle(o, R, 0, 0.42, 190, 430, 0.35, 40); puff(o, R, r, 0, 0.45, 1500, 0.8, 0.4, 0.7); }],
    clip: [0.24, 32000, 1, (o, R, r) => { strike(o, R, 0, [[176, 0.8, 0.02], [880, 0.2, 0.012]]); strike(o, R, 0.085, [[1350, 0.3, 0.012], [2480, 0.16, 0.01], [230, 0.4, 0.014]]); puff(o, R, r, 0.085, 0.012, 2400, 1, 0.2); }],

    // Birds. Every note is made up here; none of it copies a recording.
    robin: [2.3, 32000, 1, (o, R, r) => { let t = 0; for (let i = 0; i < 5; i++) { const f = 2050 + r() * 700, up = r() < 0.5 ? 1 : -1; whistle(o, R, t, 0.11, f, f + up * 420, 0.5, 260 * up); whistle(o, R, t + 0.12, 0.1, f + up * 300, f - up * 180, 0.42, -200, 60, 34); t += 0.36 + r() * 0.12; } }],
    sparrow: [1.1, 32000, 1, (o, R, r) => { for (let i = 0; i < 7; i++) whistle(o, R, i * 0.125 + r() * 0.03, 0.055, 4700 - r() * 500, 3300 + r() * 300, 0.4 * (0.5 + r() * 0.5), 300); }],
    cardinal: [1.8, 32000, 1, (o, R) => { for (let i = 0; i < 4; i++) whistle(o, R, i * 0.41, 0.33, 3700 - i * 30, 1950, 0.45 - i * 0.05, -420); }],
    finch: [1.6, 32000, 1, (o, R, r) => { let t = 0; for (let i = 0; i < 11; i++) { const f = 2700 + r() * 1500; whistle(o, R, t, 0.06 + r() * 0.04, f, 2500 + r() * 1500, 0.35, (r() - 0.5) * 700); t += 0.1 + r() * 0.05; } }],
    dove: [2.7, 22050, 1, (o, R) => { for (const [t, l, a, b, v] of [[0, 0.5, 430, 480, 0.35], [0.46, 0.3, 610, 500, 0.5], [1.1, 0.42, 478, 455, 0.5], [1.62, 0.42, 478, 452, 0.45], [2.12, 0.42, 474, 446, 0.35]]) whistle(o, R, t, l, a, b, v, 14); }],
    crow: [0.95, 22050, 1, (o, R, r) => { for (const t of [0, 0.44]) { voice(o, R, r, t, 0.3, 480, 410, 0, 6, 1, 1.35); puff(o, R, r, t, 0.28, 1700, 1.6, 0.1, 0.2); } }],
    // Far away to the west: wheels over joints, a long low pull, and a horn too distant to have edges.
    train: [11, 11025, 1, (o, R, r) => { const N = o.length, e = (t) => Math.sin(PI * clamp(t / 11, 0, 1)) ** 1.4; let a = 0, b = 0; for (let i = 0; i < N; i++) { const t = i / R; a += ((r() * 2 - 1) - a) * 0.05; b += (a - b) * 0.05; o[i] = b * 5 * e(t) * (0.8 + 0.2 * Math.sin(t * 3.7)); } for (let t = 1; t < 9.8; t += 0.92) for (const d of [0, 0.11, 0.3, 0.41]) puff(o, R, r, t + d, 0.05, 190, 1.2, 0.35 * e(t + d)); for (const [t, l] of [[3, 1.5], [4.9, 1.7]]) for (const [f, v] of [[277, 0.05], [330, 0.05], [392, 0.035], [466, 0.03]]) whistle(o, R, t, l, f * 0.985, f * 0.98, v, f * 0.015); }],

    // Many people talking at once, none of whom can be made out.
    murmur: [7.3, 16000, 2, (o, R, r) => { for (let k = 0; k < 9; k++) { const high = r() < 0.5, f = high ? 178 + r() * 50 : 98 + r() * 34, size = high ? 1.13 : 0.98, amp = 0.35 + r() * 0.65; let t = r() * 3; const end = t + 6.6; while (t < end) { const n = 3 + ((r() * 8) | 0); let q = (r() * 7) | 0; for (let i = 0; i < n && t < end; i++) { const l = 0.09 + r() * 0.13, nq = (r() * 7) | 0, p = f * (1.18 - (i / n) * 0.3 + (r() - 0.5) * 0.12); voice(o, R, r, t, l * 1.15, p, p * (0.94 + r() * 0.08), q, nq, amp * (0.6 + r() * 0.4), size); if (r() < 0.35) puff(o, R, r, t + l * 0.8, 0.05, 3000 + r() * 2000, 1, 0.02 * amp, 0.4); t += l; q = nq; } t += 0.3 + r() * 1.1; } } }],
    // A tree of cicadas: a rasp that swells over a few seconds and falls away.
    cicada: [8.3, 22050, 2, (o, R, r) => { for (let k = 0; k < 3; k++) { const f = 4300 + k * 480 + r() * 200, w = (TAU * f) / R, beat = 128 + k * 21, s = r() * o.length | 0, n = o.length, x = 2 * Math.cos(w) * 0.985, y = -0.985 * 0.985; let a = 0, b = 0, e = 0; for (let i = 0; i < n; i++) { if (i % 32 === 0) e = Math.sin((PI * i) / n) ** 2 * (0.75 + 0.25 * Math.sin((TAU * 7 * i) / R)); const c = (r() * 2 - 1) + x * a + y * b, q = Math.abs(Math.sin((PI * beat * i) / R)); b = a; a = c; o[(s + i) % n] += c * (0.25 + 0.75 * q * q * q) * e; } } }],
    // Field crickets after sunset, each with its own pitch and its own time.
    cricket: [6.4, 32000, 2, (o, R, r) => { for (let k = 0; k < 5; k++) { const f = 4050 + r() * 700, n = 9 + ((r() * 7) | 0), a = 0.25 + r() * 0.75, s = r(); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) whistle(o, R, ((i + s) / n) * 6.4 + j * 0.034, 0.021, f, f - 70, a); } }],
  };

  // The samples of one sound, for each side. own: the rate of the speakers.
  function samples(name, own) {
    const [secs, fixed, ch, draw] = DRAW[name], rate = fixed || own, seed = name.length * 977 + name.charCodeAt(0) * 31; let top = 0, sum = 0, n = 0; const all = [];
    for (let c = 0; c < ch; c++) { const o = new Float32Array(Math.round(secs * rate)); draw(o, rate, SC.rng(seed + c * 7)); let m = 0; for (let i = 0; i < o.length; i++) m += o[i]; m /= o.length; for (let i = 0; i < o.length; i++) { o[i] -= m; top = Math.max(top, Math.abs(o[i])); sum += o[i] * o[i]; n++; } all.push(o); }
    // A room's echo is set by its whole energy, so it adds the same amount at any rate.
    const g = name === 'ir' ? Math.sqrt(ch / sum) : LOOPS.has(name) ? 0.14 / Math.sqrt(sum / n) : 0.9 / top; for (const o of all) for (let i = 0; i < o.length; i++) o[i] *= g; return all;
  }
  // They are made in a thread of their own, which loads this file again, as some take a phone half a second.
  if (typeof document === 'undefined' && globalThis.WorkerGlobalScope) { onmessage = ({ data: { list, rate } }) => { for (const name of list) { const all = samples(name, rate); postMessage({ name, all }, all.map((o) => o.buffer)); } close(); }; return; }
  const HERE = typeof document !== 'undefined' && document.currentScript && document.currentScript.src;
  // each(name, samples) as they come. lost(): there is no such thread, or it has stopped.
  const elsewhere = (list, rate, each, lost) => {
    let w, url; const stop = () => { if (w) w.terminate(); URL.revokeObjectURL(url); lost(); }, land = [...document.scripts].find((q) => /\/src\/land\.js/.test(q.src)); if (!HERE || !land || typeof Worker === 'undefined') { lost(); return; }
    try { url = URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(land.src)}, ${JSON.stringify(HERE)})`], { type: 'text/javascript' })); w = new Worker(url); w.onmessage = ({ data }) => each(data.name, data.all); w.onerror = (e) => { e.preventDefault(); stop(); }; w.postMessage({ list, rate }); } catch { stop(); }
  };

  // ---------- what is where ----------
  // hi: tyre hiss and its pitch  low: rumble and its pitch  every: metres between bumps, and how much of the rumble they make  grit: loose bits and their pitch  foot: the step it makes
  const GROUND = {
    slab: { hi: 0.5, f: 900, low: 0.3, lf: 190, every: 0.7, bump: 0.2, grit: 0.05, gf: 2600, foot: 'walk' },
    street: { hi: 0.85, f: 1150, low: 0.4, lf: 210, every: 0.4, bump: 0.25, grit: 0.12, gf: 2400, foot: 'walk' },
    brick: { hi: 0.55, f: 760, low: 1.9, lf: 330, every: 0.2, bump: 0.95, grit: 0.14, gf: 1900, foot: 'walk' },
    gravel: { hi: 0.5, f: 1500, low: 0.6, lf: 260, every: 0.33, bump: 0.4, grit: 1, gf: 2300, foot: 'stones' },
    grass: { hi: 0.5, f: 480, low: 0.75, lf: 150, every: 0.9, bump: 0.55, grit: 0.32, gf: 3300, foot: 'turf' },
    steps: { hi: 0.3, f: 800, low: 2.2, lf: 300, every: 0.33, bump: 1, grit: 0.1, gf: 1800, foot: 'walk' },
  };
  // Fixed things that hum or splash, on each campus: x, y, how loud. The first list is fans and chillers.
  const FANS = { city: [[613, 312, 1], [570, 343, 0.9], [441, 1112.7, 0.45], [403, 717, 0.4]], east: [[522, 205, 1], [1240, 296, 0.6], [364, 564, 0.45]] }, FOUNTAIN = [688.6, 850], STADIUM = [264, 557];
  const PEBBLES = { city: [[556, 745.6, 634, 751.6], [634.6, 757, 640.6, 796.5]], east: [] };
  const LINK = [495, 835, 535, 872];
  // How each ride sounds. hi, low, f: compared with the scooter  tick: which knock at a joint, and how hard  base: metres between its wheels
  const RIDE = {
    scooter: { hi: 1, low: 1, f: 1, tick: 'tick', hard: 1, base: 0.86 }, bike: { hi: 0.7, low: 0.45, f: 1.35, tick: 'tick', hard: 0.5, base: 1.05 }, unicycle: { hi: 0.6, low: 0.4, f: 1.2, tick: 'tick', hard: 0.45, base: 0 },
    skates: { hi: 1.15, low: 0.7, f: 1.9, tick: 'tick', hard: 0.5, base: 0.24 }, board: { hi: 1.25, low: 2.3, f: 0.85, tick: 'clack', hard: 1.25, base: 0.4 },
  };
  const inRing = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
  const toLine = (p, x, y) => { let best = 1e9; for (let i = 1; i < p.length; i++) { const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(ax + dx * t - x, ay + dy * t - y); if (d < best) best = d; } return best; };
  // Paving kinds and roofs from the map, looked up a few times a second.
  function survey(world) {
    const { map } = world, S = SC.SURF, sheets = [], wide = map.ways.filter((w) => w.k === 'path' && w.w >= 3.6), decks = map.ways.filter((w) => w.k === 'bridge');
    for (const a of map.areas) if (a.k === 'bricks' || a.k === 'pebble') sheets.push([...SC.bounds(a.p), a.p, a.k === 'bricks' ? 'brick' : 'gravel']);
    for (const b of PEBBLES[map.id] || []) sheets.push([...b, null, 'gravel']);
    for (const w of wide) w.box = w.box || SC.bounds(w.p);
    const spans = map.boxes || [], marks = map.marks.filter((m) => m.k === 'skywalk');
    return {
      map, trees: world.trees, fans: FANS[map.id] || [], city: map.id === 'city',
      ground(x, y) {
        const s = world.surface(x, y); if (s === S.STEPS) return 'steps';
        if (s !== S.ROAD) for (let i = 0; i < sheets.length; i++) { const q = sheets[i]; if (x > q[0] && y > q[1] && x < q[2] && y < q[3] && (!q[4] || inRing(q[4], x, y))) return q[5]; }
        return s === S.ROAD ? 'street' : s === S.PATH || s === S.WALL ? 'slab' : 'grass';
      },
      // Metres between joints, as the walks are drawn: longer slabs on the wide walks.
      slab(x, y) { for (let i = 0; i < wide.length; i++) { const w = wide[i], b = w.box, r = w.w / 2; if (x > b[0] - r && y > b[1] - r && x < b[2] + r && y < b[3] + r && toLine(w.p, x, y) < r) return 2.4; } return 1.5; },
      // 1 under the Link, in a walkway through a building or beneath the 10th Street spans, 0 in the open.
      roof(x, y) {
        if (map.id === 'city' && x > LINK[0] && y > LINK[1] && x < LINK[2] && y < LINK[3]) return 0.8;
        for (let i = 0; i < spans.length; i++) { const o = spans[i], dx = x - o.a[0], dy = y - o.a[1], u = dx * o.ux + dy * o.uy, v = dy * o.ux - dx * o.uy; if (u > -0.5 && u < o.L + 0.5 && Math.abs(v) < o.r) return 1; }
        for (let i = 0; i < decks.length; i++) if (Math.abs(decks[i].p[0][0] - x) < 260 && toLine(decks[i].p, x, y) < decks[i].w / 2) return 0.9;
        for (let i = 0; i < marks.length; i++) if (Math.abs(marks[i].x - x) < marks[i].len / 2 && Math.abs(marks[i].y - y) < 2.5) return 0.5;
        return 0;
      },
    };
  }

  // ---------- playing ----------
  // given: a sound context to use in place of the speakers, for tests.
  SC.makeSound = function (given) {
    let ctx = null, E = null, on = true, vol = 0.8, dead = false, now = 0, awake = 0; const bank = {};
    const clock = () => (typeof performance === 'undefined' ? 0 : performance.now() / 1000);

    // One setting of one node. It glides to each new value, and small changes are left alone.
    class Knob { constructor(p, v, ease) { this.p = p; this.v = v; this.ease = ease; p.value = v; } to(v) { if (Math.abs(v - this.v) <= Math.abs(this.v) * 0.012 || !(v === v)) return; this.v = v; this.p.setTargetAtTime(v, now, this.ease); } }
    // all: its samples, if the thread has made them.
    function bake(name, all = samples(name, ctx.sampleRate)) {
      const rate = DRAW[name][1] || ctx.sampleRate, b = ctx.createBuffer(all.length, all[0].length, rate); all.forEach((o, c) => b.getChannelData(c).set(o)); return (bank[name] = b);
    }

    function build() {
      const node = (kind, v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
      const filter = (type, f, q = 0.7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
      const panner = () => (ctx.createStereoPanner ? ctx.createStereoPanner() : Object.assign(ctx.createGain(), { pan: { value: 0, setTargetAtTime() {}, setValueAtTime() {} } }));
      const out = node('out', 0, ctx.destination), trim = node('trim', 0.68, out), limit = ctx.createDynamicsCompressor(); limit.connect(trim); limit.threshold.value = -7; limit.knee.value = 3; limit.ratio.value = 20; limit.attack.value = 0.001; limit.release.value = 0.16;
      const mix = node('mix', 0, limit), near = node('near', 1, mix), soft = filter('lowpass', 16000), far = node('far', 1, soft), ui = node('ui', 0.5, limit); soft.connect(mix);
      const send = node('send', 0), room = ctx.createConvolver(); room.normalize = false; near.connect(send); send.connect(room); room.connect(mix);
      const e = E = { out: new Knob(out.gain, 0, 0.12), mix: new Knob(mix.gain, 0, 0.25), near: new Knob(near.gain, 1, 0.12), far: new Knob(far.gain, 1, 0.8), soft: new Knob(soft.frequency, 16000, 0.4), send: new Knob(send.gain, 0, 0.15), nearBus: near, farBus: far, todo: [], nodes: 0 };

      // A loop, its filters and its level. The loop is connected once its buffer has been drawn.
      function line(name, to, filters, { rate = 1, pan = false, ease = 0.06, am = null } = {}) {
        const src = ctx.createBufferSource(), g = node('', 0), fs = filters.map((f) => filter(...f)), L = { g: new Knob(g.gain, 0, ease), f: fs[0] && new Knob(fs[0].frequency, filters[0][1], 0.06), rate: new Knob(src.playbackRate, rate, 0.08) }; let at = src;
        for (const f of fs) { at.connect(f); at = f; } if (am) { at.connect(am); at = am; } at.connect(g); if (pan) { const p = panner(); L.pan = new Knob(p.pan, 0, 0.07); g.connect(p); p.connect(to); } else g.connect(to);
        src.loop = true; e.todo.push([name, (b) => { src.buffer = b; src.start(0, (e.nodes += 0.37) % b.duration); }]); return L;
      }
      function tone(wave, to, { f = 100, filters = [], pan = null, ease = 0.06 } = {}) {
        const o = ctx.createOscillator(), g = node('', 0); if (typeof wave === 'string') o.type = wave; else o.setPeriodicWave(wave); o.frequency.value = f; const fs = filters.map((q) => filter(...q)); let at = o; for (const q of fs) { at.connect(q); at = q; } at.connect(g); g.connect(pan || to); o.start();
        return { g: new Knob(g.gain, 0, ease), hz: new Knob(o.frequency, f, 0.05), f: fs[0] && new Knob(fs[0].frequency, filters[0][1], 0.08) };
      }
      const wave = (parts) => { const im = new Float32Array(parts.length + 1); parts.forEach((v, i) => { im[i + 1] = v; }); return ctx.createPeriodicWave(new Float32Array(im.length), im); };
      const MOTOR = wave([1, 0.5, 0.16, 0.1, 0.06, 0.2, 0.05, 0.03, 0, 0, 0.02, 0.06]), CLICKS = wave(Array.from({ length: 160 }, (_, i) => 1 / (1 + i * 0.004)));

      // Your ride.
      const shake = node('am', 1), depth = node('', 0, shake.gain), beat = ctx.createOscillator(); beat.type = 'sawtooth'; beat.connect(depth); beat.start();
      Object.assign(e, {
        roll: line('hiss', near, [['bandpass', 900, 0.55]]), low: line('hiss', near, [['lowpass', 200, 0.9], ['highpass', 55, 0.6]], { am: shake }), grit: line('grit', near, [['bandpass', 2400, 0.6]]), wind: line('air', near, [['bandpass', 420, 0.5]], { ease: 0.2 }), scrub: line('hiss', near, [['bandpass', 1000, 1.6]], { ease: 0.035 }),
        am: new Knob(shake.gain, 1, 0.06), depth: new Knob(depth.gain, 0, 0.06), beat: new Knob(beat.frequency, 10, 0.05),
        motor: tone(MOTOR, near, { filters: [['lowpass', 700, 0.6]] }), whine: tone('triangle', near, { f: 600, ease: 0.09 }), chain: tone(CLICKS, near, { f: 20, filters: [['bandpass', 2600, 1.1]], ease: 0.05 }),
      });
      // The closest two riders and the closest three cars.
      const mover = (engine) => { const pan = panner(), bus = node('', 1, pan), dull = filter('lowpass', 8000); pan.connect(dull); dull.connect(near); return { who: null, d: 0, vr: 0, wait: 0, pan: new Knob(pan.pan, 0, 0.06), dull: new Knob(dull.frequency, 8000, 0.1), tyre: line('hiss', bus, [['bandpass', 900, 0.6]], { ease: 0.07 }), hum: engine ? tone('sawtooth', near, { f: 60, filters: [['lowpass', 240, 0.8]], pan: bus, ease: 0.07 }) : tone(MOTOR, near, { f: 100, filters: [['lowpass', 1400, 0.6]], pan: bus, ease: 0.07 }) }; };
      e.riders = [mover(false), mover(false)]; e.cars = [mover(true), mover(true), mover(true)]; e.feet = Array.from({ length: 4 }, () => ({ who: null, n: 0 }));
      // Around you, all of it quiet.
      const slow = { ease: 0.7 };
      Object.assign(e, {
        town: line('air', far, [['lowpass', 260, 0.5], ['highpass', 45, 0.5]], slow), leaves: line('air', far, [['bandpass', 3400, 0.45]], { ease: 0.5, rate: 1.1 }), cicada: line('cicada', far, [['highpass', 1500, 0.5]], slow), cricket: line('cricket', far, [['highpass', 1500, 0.5]], slow),
        murmur: line('murmur', far, [['lowpass', 1500, 0.5], ['highpass', 160, 0.5]], { ...slow, pan: true }), crowd: line('murmur', far, [['lowpass', 520, 0.5]], { ...slow, rate: 0.71, pan: true }), water: line('hiss', far, [['bandpass', 1500, 0.35]], { ease: 0.4, pan: true }), splash: line('grit', far, [['bandpass', 2100, 0.7]], { ease: 0.4, pan: true, rate: 1.2 }),
        fan: line('air', far, [['lowpass', 420, 0.6]], { ease: 0.4, pan: true }), blade: tone(wave([1, 0.7, 0.3, 0.25, 0.1]), far, { f: 58.5, ease: 0.4 }), rain: line('air', far, [['lowpass', 7000, 0.5], ['highpass', 900, 0.5]], slow), drops: line('grit', far, [['bandpass', 2700, 0.6]], { ...slow, rate: 1.4 }),
      });
      // Places for short sounds to play through. A finished one is used again.
      const pool = (n, to) => Array.from({ length: n }, () => { const f = filter('lowpass', 16000, 0.5), g = node('', 0), p = panner(); f.connect(g); g.connect(p); p.connect(to); return { f, g, p, src: null, until: 0 }; });
      e.small = pool(12, near); e.big = pool(6, near); e.birds = pool(4, far); e.ui = pool(4, ui);
      e.todo.push(['ir', (b) => { room.buffer = b; }]);
      // The noises first, then whatever the first seconds need, then the slow ones. Each gets its own moment, so nothing stutters.
      const first = ['hiss', 'air', 'grit', 'tap', 'page', 'good', 'tick', 'walk', 'ding'], list = [...new Set([...first, ...Object.keys(DRAW)])];
      const make = guard((n, all) => { if (E !== e || bank[n]) return; bake(n, all); for (const t of e.todo) if (t[0] === n) t[1](bank[n]); });
      if (given) list.forEach((n) => make(n)); else {
        make('tap'); let i = 0; const more = () => { while (bank[list[i]]) i++; if (E !== e || i >= list.length) return; make(list[i++]); setTimeout(more, 25); };
        elsewhere(list.filter((n) => n !== 'tap'), ctx.sampleRate, make, () => setTimeout(more, 60));
      }
    }

    // Plays a short sound. pan: -1 left to 1 right  cut: how bright  late: seconds from now
    function shot(pool, name, v, rate = 1, pan = 0, cut = 16000, late = 0) {
      const b = bank[name]; if (!b || v < 0.0015) return; const t = now + late; let c = pool[0];
      for (let i = 0; i < pool.length; i++) { const q = pool[i]; if (q.until <= now) { c = q; break; } if (q.until < c.until) c = q; }
      if (c.until > now && c.src) { try { c.src.stop(t); } catch { /* already over */ } }
      const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; c.f.frequency.setValueAtTime(cut, t); c.g.gain.setValueAtTime(v, t); c.p.pan.setValueAtTime(clamp(pan, -1, 1), t); s.connect(c.f); s.start(t); c.src = s; c.until = t + b.duration / rate;
    }
    const big = (n, v, rate, pan, cut, late) => shot(E.big, n, v, rate, pan, cut, late), ui = (n, v = 0.5, rate, late) => shot(E.ui, n, v, rate, 0, 16000, late), vary = (a = 0.08) => 1 - a + Math.random() * a * 2;

    // One entry for everything the game announces. sides: -1 left to 1 right.
    const PLAY = {
      bell() { if (M.ride === 'bike') big('tring', 0.46, vary(0.006), 0.05); else if (M.ride === 'scooter') big('ding', 0.46, vary(0.006), 0.05); else PLAY.shout(); }, shout() { big('left', 0.42, vary(0.04)); },
      theirs(e) { const at = e.at || 0; if (e.kind === 'skates' || e.kind === 'board') big('left', 0.36, vary(0.12), at, 6000); else big(e.kind === 'bike' ? 'tring' : 'ding', 0.36, e.kind === 'bike' ? 1.07 : 0.93, at, 9000); },
      thud() { big('thud', 0.55, vary()); big('rattle', 0.14, vary()); }, brush() { big('brush', 0.34, vary()); },
      crash(e) { if (e.why === 'car') big('panel', 0.7, vary(0.04)); big('crash', e.why === 'wall' ? 0.62 : 0.5, vary(0.05)); if (e.why === 'wall') big('thud', 0.5); if (e.why === 'rider') big('oof', 0.3, vary()); },
      hit() { big('body', 0.7, vary(0.05)); big('oof', 0.26, vary(0.12), 0, 5000, 0.04); }, bump(e) { if (e.who === 'car') big('panel', 0.6, vary(0.04)); else if (e.who === 'rider') big('crash', 0.42, vary(0.05)); ui('soft', 0.3, 0.84, 0.18); },
      dodge() { big('scuff', 0.42, vary()); big('swish', 0.2, 1.2); }, dodged() { big('gust', 0.3, 1.1); ui('note', 0.34, 1.122); ui('note', 0.34, 1.498, 0.075); }, whoosh() { big('gust', 0.6, vary(0.06)); },
      pass(e) { big('gust', e.who === 'car' ? 0.5 : 0.26, e.who === 'car' ? 0.8 : 1.25); const f = 2 ** ([0, 2, 4, 7, 9][clamp((e.times || 1) - 1, 0, 4)] / 12); ui('note', 0.32, f); if (e.razor) ui('note', 0.26, f * 1.5, 0.08); }, close() { big('gust', 0.34, 1.15); ui('soft', 0.2, 1.1); }, room() { ui('note', 0.24, 1.26); },
      zone() { ui('soft', 0.5); }, stopped() { ui('soft', 0.5, 0.9); big('scuff', 0.3, 0.9); }, off() { big('clip', 0.3, vary(0.04)); big('walk', 0.3, 1, 0, 16000, 0.12); }, on() { big('walk', 0.26); big('clip', 0.3, 1.1, 0, 16000, 0.09); },
      hurry() { ui('hurry', 0.4); }, late() { ui('sorry', 0.5); }, arrive(e) { ui(e.late ? 'sorry' : 'good', 0.55); }, go() { ui('note', 0.36, 0.75); ui('note', 0.36, 1.122, 0.09); }, choice() { ui('tap', 0.45, 0.9); }, sceneEnd() { ui('page', 0.24, 1.2); },
      errand() { ui('page', 0.34); ui('note', 0.34, 0.89, 0.1); }, amends(e) { ui('note', 0.32, e.how === 'help' ? 1.122 : 0.89, 0.12); }, delivered() { ui('good', 0.55, 1.06); }, today(e) { ui('good', 0.6, e.left ? 1.19 : 1.33); if (!e.left) ui('good', 0.5, 1.68, 0.22); }, halfway() { ui('note', 0.34, 1.12); }, record() { ui('good', 0.5, 1.26); }, expired() { ui('sorry', 0.45, 1.06); }, dropped() { ui('soft', 0.36, 0.9); }, stamp() { ui('stamp', 0.65); }, swap() { big('clip', 0.34, 0.92); ui('tap', 0.3, 1.2); }, warp() { ui('zip', 0.4); },
      tap() { ui('tap', 0.5); }, page() { ui('page', 0.34); },
    };

    // What the last frame left behind, so nothing new has to be made on each one.
    const M = { world: null, at: null, x: 0, y: 0, v: 0, a: 0, time: -1, still: 0, held: false, ride: 'scooter', hill: 0, gone: 0, stride: 0, swishAt: 0, look: 0, kind: 'slab', slab: 1.5, roof: 0, wet: false, snow: false, dusk: false, leafy: 0, crowd: 0, side: 0, street: 0.5, tick: 0, slow: 0, bird: 2, train: 45, near: new Int32Array(24), found: 0, scan: 0, scanN: 0, scanS: 0, gust: 1, sky: 'clear' };
    const side = (dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.1 ? 0 : clamp(((-dx * Math.sin(M.look) + dy * Math.cos(M.look)) / d) * Math.min(1, d / 3) * 0.85, -0.85, 0.85); };

    // A foot coming down. feet: how heavy
    function foot(kind, v, pan, cut) {
      const name = M.snow ? 'crunch' : M.wet && kind !== 'grass' ? 'splash' : GROUND[kind].foot; shot(E.small, name, v * (name === 'walk' ? 1 : 0.8), vary(0.1), pan, cut);
    }
    function ride(g, dt) {
      const { me } = g, live = g.mode === 'ride' && !g.scene && M.still < 0.12, foot_ = g.walk || me.off, sp = Math.hypot(me.vx, me.vy), v = live ? Math.min(sp, 30) : 0, G = GROUND[M.kind], kind = g.style === 'roam' ? g.kind : 'scooter', R = RIDE[kind] || RIDE.scooter, down = me.down > 0;
      const jump = Math.abs(me.x - M.x) + Math.abs(me.y - M.y) > 5, acc = dt > 0 && !jump && live ? (Math.abs(me.v) - M.v) / dt : 0; M.a += (acc - M.a) * Math.min(1, dt * 16); M.v = Math.abs(me.v); M.x = me.x; M.y = me.y;
      const k = v / 14, r = foot_ ? 0 : Math.min(1, v / 1.2), wet = M.wet && M.roof < 0.5 ? 1 : 0, snow = M.snow && M.roof < 0.5 ? 1 : 0, hush = down ? 0.35 : 1, push = me.off && !g.walk ? 0.16 : 0;
      // Wheels on the ground.
      const loud = (r * (0.10 + 0.9 * k ** 1.25) * hush + push * Math.min(1, v / 3)) * 0.42, c = E;
      c.roll.g.to(loud * R.hi * G.hi * (snow ? 0.35 : 1) + wet * loud * 0.62); c.roll.f.to(G.f * R.f * (0.62 + 0.6 * k) * (snow ? 0.55 : 1) + wet * 1500);
      c.low.g.to(loud * R.low * G.low * (snow ? 0.6 : 1) * 1.25); c.low.f.to(G.lf * (kind === 'board' ? 1.5 : 1) * (0.75 + 0.4 * k)); c.beat.to(clamp(v / G.every, 1, 90)); c.am.to(1 - G.bump * 0.5); c.depth.to(G.bump * 0.55);
      c.grit.g.to(loud * (G.grit + snow * 0.6 + wet * 0.22) * 1.5); c.grit.f.to(snow ? 1250 : G.gf); c.grit.rate.to(0.7 + k * 1.1);
      // The motor pulls harder when you speed up, boost or climb, and all but stops when you let go.
      const el = kind === 'scooter' && !foot_ && !down, load = el ? clamp(0.34 + M.a * 0.045 + (me.boost ? 0.28 : 0) + M.hill * 3.5, 0.05, 1) : 0, hz = 28 + v * 21.5;
      c.motor.g.to(el ? r * (0.022 + 0.066 * load) * (0.5 + 0.5 * k) : 0); c.motor.hz.to(hz); c.motor.f.to(380 + v * 60 + load * 900); c.whine.g.to(el ? r * (0.004 + 0.013 * load) * Math.min(1, v / 5) : 0); c.whine.hz.to(hz * 6.02);
      // Chain while you pedal, clicking freewheel while you roll.
      const bike = kind === 'bike' && !foot_ && !down && v > 0.6, coast = M.a < -1.6; c.chain.g.to(bike ? (coast ? 0.15 : 0.036) * Math.min(1, v / 4) : kind === 'unicycle' && !foot_ && v > 0.5 ? 0.02 : 0); c.chain.hz.to(bike ? (coast ? v * 9.5 : 24 + v * 3.2) : 3 + v * 1.9); c.chain.f.to(coast ? 3300 : 1900);
      // Brakes, and wheels that slide sideways.
      const slip = live && !foot_ ? Math.abs(-me.vx * Math.sin(me.dir) + me.vy * Math.cos(me.dir)) : 0, brake = live && !foot_ && !down && !jump && M.a < -15 && v > 1.5 ? clamp((-M.a - 13) / 9, 0, 1) : 0, skid = clamp((slip - 1.3) / 4, 0, 1) * (M.kind === 'grass' ? 0.5 : 1), rub = Math.max(brake * 0.55, skid, down && v > 0.8 ? 0.7 * Math.min(1, v / 5) : 0);
      c.scrub.g.to(rub * 1.2 * Math.min(1, 0.3 + k) * (snow ? 0.55 : 1)); c.scrub.f.to((snow ? 620 : wet ? 2300 : kind === 'bike' && brake > skid ? 1750 : 1050) * (0.8 + 0.3 * k));
      c.wind.g.to((live ? 0.3 * Math.min(1.6, k * k) : 0) * (1 - M.roof * 0.5) * (foot_ ? 0.6 : 1) + (snow || wet ? 0.012 : 0.006) * M.gust); c.wind.f.to(260 + v * 34);
      // Each joint in the paving knocks once for the front wheel and once for the back.
      if (r && !down) {
        M.gone += v * dt; const every = M.kind === 'steps' ? 0.66 : M.slab;
        if (M.gone >= every) { M.gone %= every; const lag = v > 1 ? R.base / v : 0, hard = Math.min(1, 0.25 + k * 0.9) * R.hard * vary(0.25);
          if (M.kind === 'steps') shot(E.small, 'rattle', 0.3 * hard, vary(0.1)); else if (M.kind === 'slab' && !snow) { shot(E.small, R.tick, 0.17 * hard, vary(0.07), -0.04); if (lag) shot(E.small, R.tick, 0.13 * hard, 0.93 * vary(0.07), 0.04, 16000, Math.min(0.4, lag)); } else if (M.kind === 'brick' && Math.random() < 0.5 && kind !== 'bike') shot(E.small, 'rattle', 0.08 * hard, vary(0.1)); }
      }
      // Legs: footsteps, the long strokes of skates, the kick that keeps a board going.
      const n = Math.floor(me.step / PI); if (n !== M.stride) { M.stride = n; if (live && !down && v > 0.4) { if (foot_) foot(M.kind, 0.16 + 0.2 * Math.min(1, v / 7), n % 2 ? 0.08 : -0.08, 16000); else if (g.time - M.swishAt > 0.5 && M.a > -2) { if (kind === 'skates') { M.swishAt = g.time; shot(E.small, 'swish', 0.13 + 0.08 * k, vary(0.08), n % 2 ? 0.3 : -0.3); } else if (kind === 'board' && (M.a > 1 || g.time - M.swishAt > 2.6)) { M.swishAt = g.time; shot(E.small, 'scuff', 0.24, vary(0.08), 0.1); } } } }
    }

    // Puts the closest things into the places that can sound them. A place fades out before it changes hands.
    function choose(slots, list, me, reach, ok) {
      for (let i = 0; i < slots.length; i++) { const s = slots[i]; if (s.who) { s.seen = false; for (let j = 0; j < list.length; j++) if (list[j] === s.who) s.seen = true; if (!s.seen || Math.hypot(s.who.x - me.x, s.who.y - me.y) > reach * 1.2) s.who = null; } }
      for (let j = 0; j < list.length; j++) {
        const o = list[j], d = Math.hypot(o.x - me.x, o.y - me.y); if (d > reach || (ok && !ok(o))) continue; let worst = null, far = d * 1.25, have = false;
        for (let i = 0; i < slots.length; i++) { const s = slots[i]; if (s.who === o) have = true; const q = s.who ? Math.hypot(s.who.x - me.x, s.who.y - me.y) : 1e9; if (q > far) { far = q; worst = s; } }
        if (!have && worst) { worst.who = o; worst.wait = 0.16; worst.d = d; worst.vr = 0; worst.n = -1; }
      }
    }
    function movers(g, dt) {
      const { me } = g, held = M.still > 0.12;
      for (let q = 0; q < 2; q++) { const slots = q ? E.cars : E.riders; for (let i = 0; i < slots.length; i++) {
        const s = slots[i], o = s.who; if (!o || (s.wait -= dt) > 0) { s.tyre.g.to(0); s.hum.g.to(0); continue; }
        const dx = o.x - me.x, dy = o.y - me.y, d = Math.hypot(dx, dy), vr = dt > 0 && !held ? clamp((d - s.d) / dt, -28, 28) : 0; s.d = d; s.vr += (vr - s.vr) * Math.min(1, dt * 7);
        const shift = clamp(170 / (170 + s.vr), 0.82, 1.2), big = o.kind === 'bus' || o.bus, heavy = big ? 2 : o.truck ? 1.35 : 1, v = Math.abs(q ? o.v : o.now ?? o.v) || 0, k = held ? 0 : 1 / (1 + (d / (q ? 7 : 3)) ** 2);
        s.pan.to(side(dx, dy)); s.dull.to(clamp(11000 / (1 + d / 16), 900, 9000));
        if (q) { s.tyre.g.to(k * 0.62 * Math.min(1.1, v / 9) * (M.wet ? 1.5 : M.snow ? 0.45 : 1)); s.tyre.f.to((M.wet ? 1900 : 800 / Math.sqrt(heavy)) * shift); s.tyre.rate.to(shift); s.hum.g.to(k * 0.26 * heavy * (0.55 + Math.min(0.6, v / 14))); s.hum.hz.to(((big ? 27 : 38) + (v % 5.2) * 5 + v * 2.4) / Math.sqrt(heavy) * shift); s.hum.f.to((170 + v * 22) * shift); }
        else { const w = o.walking || o.down > 0 || o.stop, W = RIDE[o.kind] || RIDE.scooter; s.tyre.g.to(w ? 0 : k * 0.3 * W.hi * Math.min(1, v / 8)); s.tyre.f.to(850 * W.f * shift); s.tyre.rate.to(shift); s.hum.g.to(w || o.kind !== 'scooter' ? 0 : k * 0.09); s.hum.hz.to((28 + v * 21.5) * shift); }
      } }
      for (let i = 0; i < E.feet.length; i++) { const s = E.feet[i], p = s.who; if (!p) continue; const n = Math.floor(p.step / PI); if (s.n < 0) s.n = n; else if (n !== s.n) { s.n = n; if (p.down > 0 || held) continue; const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy); if (d < 11) foot(M.kind === 'street' ? 'slab' : M.kind, 0.13 / (1 + (d / 2.6) ** 2), side(dx, dy), 6500 / (1 + d / 9)); } }
    }

    // The slower things, a part of them each time so no frame pays for them all.
    function around(g, dt) {
      const { me, traffic: T } = g, P = M.at, part = (M.tick++) % 6, x = me.x, y = me.y;
      if (part === 0) { M.kind = P.ground(x, y); M.roof = P.roof(x, y); M.hill = clamp(g.world.land.slope(x, y, me.dir), -0.2, 0.2); }
      else if (part === 1) { choose(E.cars, T.cars, me, 75); choose(E.riders, T.riders, me, 24); }
      else if (part === 2) { choose(E.feet, T.peds, me, 9); let n = 0, sx = 0, sy = 0; for (let i = 0; i < T.peds.length; i++) { const p = T.peds[i], dx = p.x - x, dy = p.y - y, d = dx * dx + dy * dy; if (d < 1600) { const w = 1 / (1 + d / 220); n += w; sx += dx * w; sy += dy * w; } } M.crowd = Math.min(1, n / 9); M.side = n ? side(sx, sy) * 0.6 : 0; }
      else if (part === 3 && M.kind === 'slab') M.slab = P.slab(x, y);
      else if (part === 4) { // Trees: a few hundred looked at each time, then the count starts again.
        const L = P.trees, end = Math.min(L.length, M.scan + 420); for (let i = M.scan; i < end; i++) { const t = L[i], d = (t.x - x) * (t.x - x) + (t.y - y) * (t.y - y); if (d < 2500) { M.scanS += 1 / (1 + d / 160); M.near[M.scanN++ % 24] = i; } }
        M.scan = end; if (end >= L.length) { M.leafy = Math.min(1, M.scanS / 3.2); M.found = Math.min(24, M.scanN); M.scan = M.scanN = M.scanS = 0; }
      } else if (part === 5) places(g);
      const t = g.time; M.gust = 0.62 + 0.24 * Math.sin(t * 0.37) + 0.14 * Math.sin(t * 0.91 + 1.3);
      if (M.still > 0.12) return;
      if ((M.bird -= dt) <= 0) bird(g);
      if (P.city && (M.train -= dt) <= 0) { M.train = 110 + Math.random() * 130; if (!M.wet) shot(E.birds, 'train', 0.05 * (1 + 0.8 * clamp((420 - x) / 420, 0, 1)) * (M.snow ? 0.6 : 1), vary(0.03), side(-900 - x, 700 - y), 2200); }
    }
    const skyNow = (g) => { const k = SC.skyNow ? SC.skyNow(g) : g.mode === 'title' ? 'clear' : g.conditions().sky; return k === 'late' ? 'clear' : k; }; // A golden afternoon sounds like any other.
    // Levels of everything that stays put, from where you are and what the weather is.
    function places(g) {
      const { me } = g, P = M.at, sky = skyNow(g), wet = sky === 'rain', snow = sky === 'snow', dusk = sky === 'dusk', open = 1 - M.roof * 0.55, c = E; M.wet = wet; M.snow = snow; M.dusk = dusk; M.dawn = sky === 'dawn';
      const e = g.world.edgeNear(me.x, me.y), edge = e ? e[2] : 200; M.street = 0.45 + 0.75 * Math.exp(-edge / 110);
      c.soft.to(snow ? 2600 : M.roof > 0.5 ? 5200 : 16000); c.send.to(M.roof * 0.36); c.far.to(g.scene || g.mode === 'brief' || g.mode === 'arrived' ? 0.6 : 1);
      c.town.g.to(0.11 * M.street * (snow ? 0.55 : wet ? 0.85 : dusk ? 0.85 : 1)); c.leaves.g.to(snow ? 0.0025 : (0.004 + 0.034 * M.leafy * M.gust) * open);
      c.cicada.g.to(sky === 'clear' ? 0.021 * M.leafy * open : 0); c.cricket.g.to(dusk ? (0.012 + 0.016 * M.leafy) * open : 0);
      c.murmur.g.to((wet || snow ? 0.45 : 1) * 0.11 * M.crowd); c.murmur.pan.to(M.side);
      const s = P.city ? Math.hypot(STADIUM[0] - me.x, STADIUM[1] - me.y) : 1e9; c.crowd.g.to(wet || snow ? 0 : 0.036 * Math.max(0, 1 - s / 330) * (0.8 + 0.2 * M.gust)); if (s < 400) c.crowd.pan.to(side(STADIUM[0] - me.x, STADIUM[1] - me.y) * Math.min(1, s / 150));
      const w = P.city && !snow ? Math.hypot(FOUNTAIN[0] - me.x, FOUNTAIN[1] - me.y) : 1e9, wk = w > 110 ? 0 : 1 / (1 + (w / 13) ** 2); c.water.g.to(wk * 0.11); c.splash.g.to(wk * 0.08); if (wk) { const p = side(FOUNTAIN[0] - me.x, FOUNTAIN[1] - me.y); c.water.pan.to(p); c.splash.pan.to(p); }
      let fk = 0, fp = 0; for (let i = 0; i < P.fans.length; i++) { const f = P.fans[i], dx = f[0] - me.x, dy = f[1] - me.y, q = f[2] / (1 + (dx * dx + dy * dy) / 700); if (q > fk) { fk = q; fp = side(dx, dy); } } if (fk < 0.015) fk = 0; c.fan.g.to(fk * 0.09); c.fan.pan.to(fp); c.blade.g.to(fk * 0.014);
      c.rain.g.to(wet ? 0.085 * (1 - M.roof * 0.6) : 0); c.rain.f.to(M.roof > 0.5 ? 1700 : 7000); c.drops.g.to(wet ? (0.018 + 0.05 * M.leafy + 0.03 * M.roof) : 0); c.drops.f.to(M.roof > 0.5 ? 1300 : 2700);
    }
    const SINGERS = { clear: ['robin', 'sparrow', 'cardinal', 'finch', 'sparrow', 'dove', 'crow'], dawn: ['robin', 'cardinal', 'robin', 'finch', 'dove', 'robin', 'sparrow'], dusk: ['robin', 'dove', 'robin'], rain: ['sparrow', 'robin'], snow: ['sparrow', 'crow', 'sparrow'] };
    function bird(g) {
      const sky = M.snow ? 'snow' : M.wet ? 'rain' : M.dawn ? 'dawn' : M.dusk ? 'dusk' : 'clear', few = sky === 'dawn' ? 0.5 : sky === 'clear' ? 1 : sky === 'dusk' ? 1.9 : 4; M.bird = (1.4 + Math.random() * 4.6) * few; if (!M.found) return;
      const t = M.at.trees[M.near[(Math.random() * M.found) | 0]], set = SINGERS[sky], n = set[(Math.random() * set.length) | 0]; if (!t) return; const dx = t.x - g.me.x, dy = t.y - g.me.y, d = Math.hypot(dx, dy);
      shot(E.birds, n, ((n === 'crow' || n === 'dove' ? 0.035 : 0.028) * (0.6 + Math.random() * 0.6)) / (1 + (d / 26) ** 2), vary(0.05), side(dx, dy), clamp(9000 / (1 + d / 40), 2500, 8000));
    }

    const asleep = () => ctx.state !== 'running' && !given;
    const rest = () => { if (!ctx) return; now = ctx.currentTime; E.mix.to(0); if (!given && ctx.state === 'running' && clock() > awake) ctx.suspend().catch(() => {}); };
    const nudge = () => { if (ctx && !given && ctx.state !== 'running' && on && !(typeof document !== 'undefined' && document.hidden)) ctx.resume().catch(() => {}); };
    const hide = () => { if (!ctx) return; if (document.hidden) { now = ctx.currentTime; E.mix.p.setTargetAtTime(0, now, 0.03); E.mix.v = 0; awake = clock() + 0.15; setTimeout(() => { if (document.hidden) rest(); }, 220); } else awake = clock() + 0.3; };
    const guard = (fn) => (...a) => { if (dead) return undefined; try { return fn(...a); } catch (err) { dead = true; if (typeof console !== 'undefined') console.warn('Sound is off:', err); try { ctx?.close?.(); } catch { /* nothing left to close */ } ctx = E = null; return undefined; } };

    return {
      // Call from a click, tap or key press: browsers only let sound start then.
      wake: guard(() => {
        if (ctx) { awake = clock() + 1.2; nudge(); return; }
        const A = given || typeof window === 'undefined' ? null : window.AudioContext || window.webkitAudioContext; if (!given && !A) return;
        ctx = given || new A({ latencyHint: 'interactive' }); now = ctx.currentTime; build(); awake = clock() + 1.2; if (given) return;
        nudge(); for (const k of ['pointerdown', 'keydown', 'touchend']) window.addEventListener(k, touch, true); document.addEventListener('visibilitychange', hide);
      }),
      // name: what happened, as the game calls it. Unknown names are ignored. Returns whether it knows the name.
      play: guard((name, e) => {
        const f = Object.prototype.hasOwnProperty.call(PLAY, name) ? PLAY[name] : null; if (!f) return false; if (!ctx || !on) return true;
        if (asleep()) { if (clock() > awake) return true; nudge(); } now = ctx.currentTime; awake = Math.max(awake, clock() + 1); E.out.to(vol); f(e || M); return true;
      }),
      // Once a frame. paused: fade everything out and let the sound hardware rest.
      step: guard((g, dt, paused) => {
        if (!ctx) return; now = ctx.currentTime; E.out.to(on ? vol : 0);
        if (paused || !on) { if (!M.held) { M.held = true; awake = Math.max(awake, clock() + 0.4); } E.mix.ease = 0.07; rest(); return; } M.held = false; if (asleep()) { nudge(); return; } E.mix.ease = E.mix.v ? 0.25 : 0.6; E.mix.to(1);
        if (M.world !== g.world) { M.world = g.world; M.at = survey(g.world); M.scan = M.scanN = M.scanS = M.found = 0; M.hill = 0; M.tick = 0; M.gone = 0; for (const s of [...E.cars, ...E.riders, ...E.feet]) s.who = null; }
        M.still = g.time === M.time ? M.still + dt : 0; M.time = g.time; M.ride = g.style === 'roam' ? g.kind : 'scooter'; const face = g.me.dir + (g.look ? PI : 0); M.look += SC.angle(face - M.look) * Math.min(1, dt * 7);
        E.near.to(M.still > 0.12 ? 0 : 1); around(g, dt); ride(g, dt); movers(g, dt);
      }),
      // 0 is silent, 1 is full.
      setVolume: guard((v) => { vol = clamp(+v || 0, 0, 1); if (ctx) { now = ctx.currentTime; E.out.to(on ? vol : 0); } }),
      setOn: guard((v) => { on = !!v; if (!ctx) return; now = ctx.currentTime; E.out.to(on ? vol : 0); awake = clock() + 0.5; if (on) nudge(); }),
      stop: guard(() => { if (!ctx) return; const c = ctx; now = c.currentTime; E.out.to(0); if (!given) { for (const k of ['pointerdown', 'keydown', 'touchend']) window.removeEventListener(k, touch, true); document.removeEventListener('visibilitychange', hide); setTimeout(() => c.close().catch(() => {}), 400); } ctx = E = null; }),
      get on() { return on; }, get volume() { return vol; }, names: Object.keys(PLAY),
    };
    function touch() { if (ctx && ctx.state !== 'running') { awake = clock() + 1.2; nudge(); } }
  };
})((globalThis.SC = globalThis.SC || {}));
