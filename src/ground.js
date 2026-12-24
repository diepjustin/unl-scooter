// The ground itself: hills, and the textures of grass, concrete, brick and asphalt that lie on them.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, FAR = [-3200, 4800];
  const speckle = (c, w, h, n, cols, s = 1.5, t = s) => { const r = SC.rng(n); for (let i = 0; i < n; i++) { c.fillStyle = cols[(r() * cols.length) | 0]; c.fillRect(r() * w, r() * h, s, t); } };
  const fill = (c, w, h, col) => { c.fillStyle = col; c.fillRect(0, 0, w, h); };
  // Short lines, wrapped at the edges. way: one direction for them all.
  const strokes = (c, w, h, n, cols, a, b, wide, seed, way) => { const r = SC.rng(seed); c.lineWidth = wide; for (let k = 0; k < cols.length; k++) { c.strokeStyle = cols[k]; c.beginPath(); for (let i = k; i < n; i += cols.length) { const x = r() * w, y = r() * h, t = way === undefined ? r() * 3.1416 : way, l = a + r() * (b - a), dx = Math.cos(t) * l, dy = Math.sin(t) * l; for (const ox of x + dx > w ? [0, -w] : x + dx < 0 ? [0, w] : [0]) for (const oy of y + dy > h ? [0, -h] : [0]) { c.moveTo(x + ox, y + oy); c.lineTo(x + ox + dx, y + oy + dy); } } c.stroke(); } };
  // Soft round stains.
  const blots = (c, w, h, n, cols, size, seed) => { const r = SC.rng(seed); for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = size * (0.3 + r()); c.fillStyle = cols[i % cols.length]; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) if (x + ox > -s && x + ox < w + s && y + oy > -s && y + oy < h + s) for (const k of [1, 0.7, 0.4]) { c.beginPath(); c.ellipse(x + ox, y + oy, s * k, s * k * (0.5 + (i % 5) * 0.1), i, 0, 6.29); c.fill(); } } };
  // Each is drawn once, then shared by everything that asks.
  const made = {}, PAINT = {
    // Short blades lying every way, over soil that shows between them.
    grass: () => SC.canvasTexture(1024, 1024, (c, w, h) => { fill(c, w, h, '#5c6538'); speckle(c, w, h, 5200, ['rgba(74,80,46,.4)', 'rgba(116,120,70,.3)', 'rgba(98,88,58,.25)'], 9); strokes(c, w, h, 52000, ['#56612f', '#6a7440', '#76804a', '#4c5629', '#808652', '#626c3a', '#8f8d5c'], 5, 13, 1.5, 71); }),
    snow: () => SC.canvasTexture(256, 256, (c, w, h) => { fill(c, w, h, '#e9eef2'); speckle(c, w, h, 2600, ['#dde5ec', '#f7fafc', '#d2dce4'], 3); }),
    slab: () => SC.canvasTexture(1024, 1024, (c, w, h) => { fill(c, w, h, '#b9b1a2'); blots(c, w, h, 90, ['rgba(150,141,126,.10)', 'rgba(222,215,202,.12)'], 60, 6); speckle(c, w, h, 26000, ['rgba(140,133,121,.30)', 'rgba(222,216,205,.32)', 'rgba(112,104,94,.20)'], 1.8); // Broom marks across each slab, and the smooth band a trowel leaves along its edge.
      strokes(c, w, h, 5200, ['rgba(120,112,100,.10)', 'rgba(232,226,216,.10)'], 40, 120, 1, 31, 0); for (const p of [0, 256, 512, 768]) { c.fillStyle = 'rgba(214,207,194,.35)'; c.fillRect(0, p, w, 12); c.fillRect(0, p + 246, w, 10); c.fillRect(p, 0, 12, h); c.fillRect(p + 246, 0, 10, h); c.fillStyle = 'rgba(74,67,57,.62)'; c.fillRect(0, p, w, 2.6); c.fillRect(p, 0, 2.6, h); } }),
    // Clay pavers in a running bond: muted, no two quite alike, a little out of line, with sand in the joints.
    paver: () => SC.canvasTexture(1024, 1024, (c, w, h) => { fill(c, w, h, '#83766b'); const r = SC.rng(8), tones = [[142, 104, 92], [133, 96, 86], [151, 113, 99], [126, 94, 88], [146, 102, 86], [138, 108, 100]]; for (let y = 0, k = 0; y < h; y += 64, k++) for (let x = -64; x < w; x += 128) { const t = tones[(r() * 6) | 0], v = r() * 14 - 7, j = r() * 3; c.fillStyle = `rgb(${t.map((q) => (q + v) | 0)})`; const X = x + (k % 2) * 64 + 3 + j, Y = y + 3 + r() * 2; c.beginPath(); c.moveTo(X + 4, Y); c.lineTo(X + 117, Y + r() * 2); c.lineTo(X + 121, Y + 5); c.lineTo(X + 120, Y + 55); c.lineTo(X + 116, Y + 58); c.lineTo(X + 3, Y + 58 - r() * 2); c.lineTo(X, Y + 53); c.lineTo(X, Y + 5); c.fill(); c.fillStyle = 'rgba(60,42,36,.20)'; c.fillRect(X + 2, Y + 53, 117, 5); c.fillStyle = 'rgba(220,196,180,.14)'; c.fillRect(X + 2, Y, 117, 3); } speckle(c, w, h, 24000, ['rgba(56,38,32,.16)', 'rgba(214,190,172,.14)', 'rgba(150,132,116,.22)'], 2.2); }),
    // Big square precast pavers, as on the union plaza.
    squares: () => SC.canvasTexture(512, 512, (c, w, h) => { fill(c, w, h, '#8f897e'); const r = SC.rng(9); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = r() * 18 - 9; c.fillStyle = `rgb(${198 + v},${189 + v},${174 + v})`; c.fillRect(x * 128 + 1.5, y * 128 + 1.5, 125, 125); } speckle(c, w, h, 9000, ['rgba(120,112,100,.18)', 'rgba(235,228,214,.2)'], 1.6); }),
    // Small blue-grey pavers, and tan walks of exposed pebbles.
    blue: () => SC.canvasTexture(256, 256, (c, w, h) => { fill(c, w, h, '#5f6972'); const r = SC.rng(15); for (let y = 0, k = 0; y < h; y += 32, k++) for (let x = -32; x < w; x += 64) { const v = r() * 18 - 9; c.fillStyle = `rgb(${116 + v},${128 + v},${139 + v})`; c.fillRect(x + (k % 2) * 32, y, 62, 30); } }),
    pebble: () => SC.canvasTexture(256, 256, (c, w, h) => { fill(c, w, h, '#b7a28d'); speckle(c, w, h, 7000, ['#c9b7a2', '#a28c78', '#8f7b6b', '#d3c4b0'], 2); c.fillStyle = 'rgba(90,76,62,.5)'; c.fillRect(0, 0, w, 2); }),
    // Red brick set in a grid of concrete bands, east of the stadium.
    court: () => SC.canvasTexture(512, 512, (c, w, h) => { fill(c, w, h, '#8d6a5a'); const r = SC.rng(18); for (let y = 0, k = 0; y < h; y += 13, k++) for (let x = -26; x < w; x += 26) { const v = r() * 34 - 12; c.fillStyle = `rgb(${160 + v},${92 + v},${72 + v})`; c.fillRect(x + (k % 2) * 13, y, 24.5, 11.5); } c.fillStyle = '#c4bdaf'; c.fillRect(0, 0, w, 92); c.fillRect(0, 0, 92, h); c.fillStyle = 'rgba(80,70,55,.5)'; for (const v of [0, 91, 256, 384]) { c.fillRect(v ? 0 : 0, v > 91 ? 0 : v, v > 91 ? 0 : w, 2); c.fillRect(v, 0, 2, v > 91 ? 92 : h); c.fillRect(0, v, v > 91 ? 92 : w, 2); } speckle(c, w, h, 6000, ['rgba(60,30,20,.14)', 'rgba(255,240,220,.14)'], 2); }),
    // Lincoln paves its campus streets in concrete, so they read as warm grey, not black.
    road: () => SC.canvasTexture(1024, 1024, (c, w, h) => { fill(c, w, h, '#ada69a'); blots(c, w, h, 120, ['rgba(136,128,117,.09)', 'rgba(198,191,179,.10)'], 90, 13); speckle(c, w, h, 34000, ['rgba(116,108,98,.28)', 'rgba(206,199,188,.28)', 'rgba(92,86,78,.18)'], 1.9); for (const p of [0, 512]) { c.fillStyle = 'rgba(84,77,67,.75)'; c.fillRect(0, p, w, 3); c.fillRect(p, 0, 3, h); } }),
    tar: () => SC.canvasTexture(1024, 1024, (c, w, h) => { fill(c, w, h, '#666463'); blots(c, w, h, 80, ['rgba(86,84,82,.12)', 'rgba(126,122,117,.10)'], 90, 14); speckle(c, w, h, 52000, ['#5a5857', '#737170', '#807c78', '#4e4c4c', '#8c8780'], 2); }),
    mulch: () => SC.canvasTexture(512, 512, (c, w, h) => { fill(c, w, h, '#4a3a2e'); strokes(c, w, h, 9000, ['#6a5442', '#57442f', '#7b6350', '#3c2e24', '#8a735d', '#61493a', '#4e3b2e'], 6, 22, 4, 17); }),
    leaves: () => SC.canvasTexture(512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); const r = SC.rng(12); for (let i = 0; i < 620; i++) { const a = r() * 6.28, d = Math.pow(r(), 0.7) * 250, v = 170 + r() * 85; c.fillStyle = `rgb(${v},${v},${v})`; c.save(); c.translate(256 + Math.cos(a) * d, 256 + Math.sin(a) * d); c.rotate(r() * 6.28); c.fillRect(-2.6, -1.8, 5.2, 3.6); c.restore(); } }, false),
  };
  SC.groundTextures = () => { for (const k in PAINT) made[k] = made[k] || PAINT[k](); return made; };
  SC.paintGround = async () => { for (const k in PAINT) { made[k] = made[k] || PAINT[k](); await SC.turn(); } };

  // Every kind of ground laid over the hills takes the same share of snow, or of rain.
  SC.snowed = { value: 0 }; SC.wetted = { value: 0 };

  // What every fragment of ground can ask: how far it is from an edge of paving, a bed, a tree or a street corner
  // (SC.groundMap, in ground-detail.js), and a picture of soft noise, cracks and spots that repeats without a seam.
  const U = SC.groundInfo = { gMask: { value: null }, gNoise: { value: null }, gLitter: { value: null }, gBox: { value: null }, snowed: SC.snowed, wetted: SC.wetted, skyLow: { value: null } };
  SC.groundGLSL = `
    uniform sampler2D gMask, gNoise; uniform vec4 gBox; uniform float snowed, wetted;
    float gh(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec4 gKind(vec2 p) { vec2 t = (p - gBox.xy) * gBox.zw; vec2 o = step(vec2(0.), t) * step(t, vec2(1.)); return texture2D(gMask, t) * o.x * o.y; }
    // Slabs crack from one joint to the next, or off across a corner, and some stop part way. id: which slab, p: where on it, px: how wide one dot of the screen is there.
    float slabCrack(vec2 id, vec2 p, float share, float px) {
      float n = gh(id + 77.), q = gh(id + 5.), t = gh(id + 23.), fall = .5 + .5 * gh(id + 31.); if (n < 1. - share) return 0.;
      if (q > .5) p = p.yx; if (t > .5) p.x = 1. - p.x; float bend = .020 * sin(p.x * 7. + n * 900.) + .011 * sin(p.x * 19. + q * 60.) + .006 * sin(p.x * 47. + t * 60.);
      float d = fract(q * 7.) < .34 ? (p.x + p.y * fall - .25 - .3 * t) * .8 + bend : p.y - .22 - .56 * fract(t * 9.) - (fall - .75) * .7 * (p.x - .5) + bend, wide = .0035 + px * .8;
      return (1. - smoothstep(wide * .4, wide, abs(d))) * min(1., .009 / wide) * step(p.x, fract(q * 31.) < .5 ? 1. : .35 + .5 * fall);
    }
    // Turf is never one green: dry yellow patches, darker clover, faint mowing.
    vec3 turf(vec3 c, vec4 a, vec4 b, vec2 p) {
      float dry = smoothstep(.50, .86, a.r * .62 + b.g * .38), clover = smoothstep(.56, .74, b.r) * smoothstep(.45, .62, a.g), old = smoothstep(.62, .9, b.g * .6 + a.g * .4);
      c = mix(c, c * vec3(1.62, 1.26, 1.18), dry * .62); c = mix(c, c * vec3(.62, .84, .74), clover * .6); c = mix(c, vec3(.30, .235, .105), old * .22);
      vec2 way = a.a > .5 ? p : p.yx; float cut = sin((way.x + way.y * .16) * 2.2 + (a.r - .5) * 3.); return c * (.90 + .24 * a.g) * (1. + .035 * smoothstep(-.3, .3, cut) * smoothstep(.35, .6, a.r));
    }`;
  const HEAD = `varying vec2 gPos; varying vec3 gView; uniform sampler2D gLitter; uniform vec3 skyLow;\n${SC.groundGLSL}\n`;
  const START = `float far = length(gView), near = 1. - smoothstep(12., 42., far), mid = 1. - smoothstep(40., 130., far), bare = 1. - step(.01, snowed), up = clamp(-dot(gView, viewMatrix[1].xyz) / max(far, .01), 0., 1.);
    vec4 k = gKind(gPos), a = vec4(.5), b = a, f = a; vec3 col = diffuseColor.rgb;`;
  const FETCH = 'a = texture2D(gNoise, gPos / 47.); b = texture2D(gNoise, gPos.yx / 7.7); f = texture2D(gNoise, gPos / 1.13);';
  // Dry leaves lie thick under the trees and where an edge stops them. Each leaf has its own number, so more of them show as the share rises.
  const LITTER = (share) => `{ vec4 l = texture2D(gLitter, gPos / 1.7, -1.6); float most = ${share}; float on = smoothstep(1. - most, 1.04 - most, l.a) * step(.12, l.a); col = mix(col, l.rgb, on * (1. - smoothstep(16., 40., far)) * bare); col = mix(col, vec3(.21, .125, .05), most * .16 * smoothstep(16., 40., far) * bare); }`;
  // Grass creeps over the edge of anything paved, with a line of soil and shade where they meet.
  const EDGE = `float rim = k.r + (f.g - .5) * .05 * near + (b.r - .5) * .03; vec3 green = vec3(.098, .125, .036) * (.75 + .5 * f.r);
    col *= mix(1., .80 + .2 * smoothstep(.50, .70, k.r + (b.g - .5) * .16), mid); col = mix(col, vec3(.085, .066, .042), (1. - smoothstep(.505, .545, rim)) * .75 * mid);
    col = mix(col, mix(green, vec3(.62, .66, .70), 1. - bare), (1. - smoothstep(.485, .505, rim)) * mid);`;
  // Where walks meet they are poured as one pad, so the joints there run with the map and not with each walk. The change comes at one of the walk's own joints:
  // a slab belongs to the pad when its middle does, and the middle is found from how the slab lies on the screen.
  // One tone for each slab, a few much newer or older than the rest. id and in: which slab, and where on it.
  const SLAB = `vec2 at4 = vUv, q4 = vUv * 4., px4 = fwidth(q4), ux = dFdx(q4), uy = dFdy(q4), gx = dFdx(gPos), gy = dFdy(gPos); float turn4 = ux.x * uy.y - ux.y * uy.x, pad = k.a;
    if (far < 130. && abs(turn4) > 1e-9) { vec2 c4 = floor(q4) + .5 - q4; pad = gKind(gPos + clamp(gx * (c4.x * uy.y - c4.y * uy.x) / turn4 + gy * (ux.x * c4.y - ux.y * c4.x) / turn4, vec2(-2.), vec2(2.))).a; }
    if (pad > .5 && distance(vUv * 4.8, gPos) > .05) { at4 = gPos / 6.; col = TX(at4); } vec2 id = floor(at4 * 4.), in4 = fract(at4 * 4.); float s1 = gh(id + 3.), s2 = gh(id + 41.), age = smoothstep(.40, .62, a.r);
    col *= mix(1., .93 + .12 * s1 + (s2 > .95 ? .07 : s2 < .05 ? -.09 : 0.), mid); col = mix(col, col * mix(vec3(1.04, 1., .93), vec3(.95, .99, 1.03), s2), .8);
    vec2 e4 = min(in4, 1. - in4); float corner = e4.x + e4.y + (f.r - .5) * .05; col = mix(col, vec3(.17, .145, .115), (1. - smoothstep(.028, .05, corner)) * step(.80, gh(id + floor(in4 * 2.) * 7. + 9.)) * age * near);
    col *= 1. - .62 * slabCrack(id, in4, .015 + .085 * age, max(px4.x, px4.y)) * mid;
    float tar = (1. - smoothstep(.010, .020, abs(in4.y - .012 + (b.g - .5) * .012))) * step(3.5, mod(id.y, 5.)) * step(pad, .5); col = mix(col, vec3(.045, .042, .040), tar * .72 * mid);`;
  const GRIME = `col *= .86 + .27 * a.r; col *= .92 + .16 * b.g; col = mix(col, col * vec3(.70, .68, .64), smoothstep(.62, .85, b.r * .7 + a.g * .3) * .55); col *= 1. - .34 * b.a * near;`;
  const LOOK = {
    // Lawn deep under paving or a building is never seen, so it keeps its plain texture.
    lawn: `if (k.r > .62) col *= TX(vUv); else { ${FETCH} vec3 t1 = TX(vUv * 2.), t2 = TX(vUv.yx * 1.31 + .37); col = mix(t1, t2, smoothstep(.40, .60, b.r)); if (bare > .5) { col = turf(col, a, b, gPos);
        float worn = smoothstep(.16, .50, k.r + (b.g - .5) * .30) * smoothstep(.42, .70, a.r * .5 + b.r * .5); col = mix(col, vec3(.225, .165, .095) * (.7 + .6 * f.r), worn * .72);
        col = mix(col, vec3(.095, .072, .045), smoothstep(.40, .50, k.r + (f.g - .5) * .06) * .55 * mid); col = mix(col, col * vec3(.62, .60, .55), smoothstep(.12, .45, k.g) * .8);
        col = mix(col, col * vec3(1.02, .90, .80), k.b * .55); col = mix(col, vec3(.21, .125, .05), k.b * (.04 + .34 * b.g * b.g) * .16); } }`,
    slab: `${SLAB} ${GRIME} ${LITTER('clamp(k.b * (.05 + .20 * b.g * b.g) + (1. - smoothstep(.5, .78, k.r)) * (.06 + .30 * k.b) * b.r * 1.6 + .006, 0., .5)')} ${EDGE}`,
    pave: `${GRIME} ${EDGE}`,
    base: `if (k.g > .35) discard;`,
    kerb: `${GRIME} col *= .82 + .36 * f.r; col *= 1. - .5 * (1. - smoothstep(.0, .012, min(fract(vUv.x / 3.), 1. - fract(vUv.x / 3.)))) * mid;`,
    // Bricks: a tone for each one, dips where the bed has settled and sand has washed in.
    brick: `vec2 q = vUv * vec2(4., 8.); q.x -= mod(floor(q.y), 2.) * .5; float t0 = gh(floor(q) + 5.), wide = 1. - smoothstep(.35, 1., max(fwidth(q.x), fwidth(q.y))); col *= mix(1., .80 + .40 * t0, wide); col = mix(col, col * vec3(.82, .90, 1.02), step(.86, t0) * wide * .8);
        float dip = smoothstep(.60, .82, b.r * .6 + a.g * .4); col = mix(col, col * vec3(.74, .73, .72), dip * .7); col = mix(col, vec3(.30, .245, .185), smoothstep(.66, .86, b.g * .7 + a.r * .3) * .34); ${GRIME} ${LITTER('clamp(k.b * .10 * b.g + (1. - smoothstep(.5, .72, k.r)) * .10 * b.r + .003, 0., .5)')} ${EDGE}`,
    // Streets carry their half width in the first vertex colour, and how far across and along they are in the texture place.
    // A lane inside a car park is only part of the lot, so it is left out there and the lot's own asphalt shows.
    road: `if (k.g > .35) discard; float half_ = vColor.r * 20., across = vUv.x, lanes = max(1., floor(half_ / 1.7)), n = (across / half_ * .5 + .5) * lanes, lane = fract(n), gone = vUv.y, side = half_ - abs(across); vec2 slab = vec2(floor(n), floor(gone / 4.6));
        col = TX(vec2(n * .5, gone / 9.2)); float s1 = gh(slab + 3.), s2 = gh(slab + 19.); vec4 long_ = texture2D(gNoise, vec2(across / 9., gone / 60.)); float calm = 1. - k.a;
        ${GRIME} col *= mix(1., .93 + .12 * s1 + (s2 > .94 ? .09 : s2 < .08 ? -.12 : 0.), mid);
        float track = exp(-pow((abs(lane - .5) - .24) * 11., 2.)), oil = exp(-pow((lane - .5) * 9., 2.)); col *= 1. - calm * (track * (.10 + .10 * long_.r) + oil * (.05 + .20 * smoothstep(.45, .75, long_.g))) ; col *= 1. - .10 * k.a * b.r;
        vec2 in_ = vec2(lane, fract(gone / 4.6)), px = fwidth(vec2(n, gone / 4.6)); col = mix(col, vec3(.05, .047, .044), slabCrack(slab, in_, .05 + .07 * smoothstep(.45, .65, a.r), max(px.x, px.y)) * .6 * mid);
        float gutter = 1. - smoothstep(.0, .75, side + (b.g - .5) * .5); col = mix(col, vec3(.13, .112, .088), gutter * .62); col *= 1. - .45 * (1. - smoothstep(.012, .03, abs(side - .5))) * mid;
        ${LITTER('clamp(gutter * (.10 + .4 * k.b) * b.r * 1.5, 0., .5)')}`,
    // Car parks: old asphalt gone grey, long cracks some of which have been sealed, darker where cars stand and drip.
    // Some are old pale concrete instead, poured in big squares.
    lot: `vec3 t2 = TX(vUv.yx * 1.7 + .2); col = mix(col, t2, .5); bool pale = k.a > .5; vec2 sq = gPos / 4.6, id = floor(sq), in_ = fract(sq); float px = fwidth(sq.x) + fwidth(sq.y); if (pale) { col = mix(col, vec3(.133, .127, .123), .45) * vec3(3.05, 2.86, 2.52) * (.93 + .13 * gh(id + 3.)); vec2 e = min(in_, 1. - in_); col *= 1. - .55 * (1. - smoothstep(.003, .006 + px * .7, min(e.x, e.y))) * min(1., .012 / (.006 + px * .7)) * mid; col *= 1. - .6 * slabCrack(id, in_, .16, px) * mid; }
        ${GRIME} col *= .90 + .24 * a.g; if (!pale) { float c1 = b.b, c2 = texture2D(gNoise, gPos.yx / 17. + .3).b; col = mix(col, vec3(.035), c1 * .55 * mid); col = mix(col, vec3(.022, .022, .024), smoothstep(.2, .5, c2) * .8 * mid); }
        col = mix(col, vec3(.15, .135, .11), (1. - smoothstep(.5, .75, k.r + (b.g - .5) * .2)) * .5); ${LITTER('clamp((1. - smoothstep(.5, .72, k.r)) * (.05 + .2 * k.b) * b.r * 1.5, 0., .5)')} ${EDGE}`,
    // Bark chips, spilling a little past the edge they were raked to.
    mulch: `col = mix(TX(gPos / 1.7), TX(gPos.yx / 2.3 + .4), step(.5, b.r)) * (.72 + .5 * a.g) * (.8 + .4 * b.g); float in_ = k.g + (b.r - .5) * .34 + (f.r - .5) * .42; if (in_ < .40) discard; col *= .72 + .28 * smoothstep(.4, .62, in_); ${LITTER('clamp(.03 + k.b * .22 * b.g, 0., .5)')}`,
    ring: `col = mix(TX(gPos / 1.7), TX(gPos.yx / 2.3 + .4), step(.5, b.r)) * (.76 + .5 * b.g); float out_ = length(vUv) + (b.r - .5) * .30 + (f.r - .5) * .34 + (f.g - .5) * .12; if (out_ > .98) discard; col *= 1. - .30 * smoothstep(.7, .98, out_); ${LITTER('.05 + .22 * b.g')}`,
    // Paint wears off in flecks, most where tyres cross it.
    paint: `diffuseColor.a = smoothstep(.20, .46, f.r * .42 + b.g * .32 + a.r * .22 + texture2D(gNoise, gPos / .41).g * .26 - .12) * .88;`,
    decal: ``,
  };
  const NOMAP = new Set(['lawn', 'road', 'mulch', 'ring']); // These read their picture in their own way.
  // Gives a ground material one of the looks above.
  SC.groundLook = function (m, kind) {
    U.skyLow.value = U.skyLow.value || new (T().Vector3)(0.4, 0.5, 0.6); U.gBox.value = U.gBox.value || new (T().Vector4)(0, 0, 0, 0);
    const lawn = kind === 'lawn', soft = kind === 'paint' || kind === 'decal';
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U); s.vertexShader = 'varying vec2 gPos; varying vec3 gView;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ngPos = (modelMatrix * vec4(transformed, 1.)).xz; gView = mvPosition.xyz;');
      s.fragmentShader = HEAD + s.fragmentShader.replace('#include <map_fragment>', `${NOMAP.has(kind) ? '' : '#include <map_fragment>'}\n#define TX(p) mapTexelToLinear(texture2D(map, p)).rgb\n${START}\n${lawn || kind === 'base' || kind === 'decal' ? '' : FETCH}\n${LOOK[kind]}\ndiffuseColor.rgb = col;`)
        .replace('#include <color_fragment>', (kind === 'road' ? '' : '#include <color_fragment>\n') + (lawn ? 'diffuseColor.rgb *= 1. - wetted * .35;' : `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .85, .90), snowed${kind === 'kerb' ? ' * 3.2' : soft ? ' * 2.4' : ' * (1. + 1.6 * a.r * (1. - k.a))'}) * (1. - wetted * (1. + .62 * smoothstep(.30, .62, b.r * .6 + a.g * .4)));`));
      // Rain stands in the low spots and holds the sky at a flat angle.
      if (!lawn && kind !== 'mulch' && kind !== 'ring' && !soft) s.fragmentShader = s.fragmentShader.replace('#include <envmap_fragment>', '#include <envmap_fragment>\nif (wetted > .01) outgoingLight = mix(outgoingLight, skyLow, (.12 + .52 * smoothstep(.50, .70, b.r * .6 + a.g * .4))' + (kind === 'pave' ? ' * (1. - smoothstep(1.4, 1.8, col.r / max(col.b, .01)))' : '') + ' * (.10 + .90 * pow(1. - up, 3.)));');
    };
    m.customProgramCacheKey = () => 'ground ' + kind; const far = { decal: 190, ring: 280 }[kind]; if (far) m.userData.far = far; return m; // Otherwise three.js reuses the lawn's shader for paving.
  };
  SC.groundMaterial = (map, color, over, kind) => SC.groundLook(new (T().MeshLambertMaterial)({ map, color: SC.tint(color), vertexColors: true, ...(kind === 'paint' || kind === 'decal' ? { transparent: true } : null), ...(over && { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6 }) }), kind || (over ? 'pave' : 'lawn'));

  // The hills, as one mesh. Past the edge of the map the land carries on at the height it had.
  SC.landMesh = function (land, mat) {
    const G = T(), { nx, ny, step, x0, y0, x1, y1, far } = land, axis = (a, b, n, f, m) => { const out = [FAR[0]]; for (let i = 0; i < m; i++) if (f + i * far.step < a - 8) out.push(f + i * far.step); for (let i = 0; i < n; i++) out.push(a + i * step); for (let i = 0; i < m; i++) if (f + i * far.step > b + 8) out.push(f + i * far.step); out.push(FAR[1]); return out; };
    const xs = axis(x0, x1, nx, far.x, far.nx), zs = axis(y0, y1, ny, far.y, far.ny);
    const r = SC.rng(61), N = 64, noise = Array.from({ length: N * N }, r), lerp = (a, b, t) => a + (b - a) * t * t * (3 - 2 * t);
    const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), g = (a, b) => noise[(b & 63) * N + (a & 63)]; return lerp(lerp(g(i, j), g(i + 1, j), x - i), lerp(g(i, j + 1), g(i + 1, j + 1), x - i), y - j); };
    const p = [], n = [], u = [], c = [], idx = [];
    zs.forEach((z, j) => xs.forEach((x, i) => {
      p.push(x, land.height(x, z), z); n.push(...land.normal(x, z)); u.push(x / 9, z / 9);
      // Patches of dry and lush turf.
      const dry = 0.3 * n2(x / 55, z / 55) * 0.6 + n2(x / 17 + 9, z / 17) * 0.4, v = 0.86 + n2(x / 28 + 30, z / 28) * 0.24; c.push(v * (0.92 + dry * 0.24), v * (0.98 + dry * 0.05), v * (0.98 - dry * 0.12));
      if (i && j) { const w = xs.length, a = (j - 1) * w + i - 1, b = a + 1, d = a + w, e = d + 1; idx.push(a, d, b, b, d, e); }
    }));
    const g = new G.BufferGeometry(), f = (a, k) => new G.Float32BufferAttribute(a, k); g.setAttribute('position', f(p, 3)); g.setAttribute('normal', f(n, 3)); g.setAttribute('uv', f(u, 2)); g.setAttribute('color', f(c, 3)); g.setIndex(idx);
    const m = new G.Mesh(g, mat); m.receiveShadow = true; return m;
  };

  // Lays flat triangles over the hills: cuts them along the ground's own triangles, so they never sink or float.
  // A shape is n corners in v, four numbers each: east, south and its place on the picture. Every campus lays hundreds of thousands, so nothing here makes a new list.
  const shape = () => ({ n: 0, v: new Float64Array(64) }), CUTS = Array.from({ length: 6 }, shape), side = new Float64Array(16);
  // Keeps the part of a that lies on one side of a line. way: 0 east of k, 1 west of k, 2 south of k, 3 north of k, 4 above the slanted line, 5 below it.
  function clip(a, out, way, k, x0, y0) {
    const n = a.n, v = a.v; let any = false, all = true;
    for (let i = 0; i < n; i++) { const x = v[i * 4], z = v[i * 4 + 1], d = way === 0 ? x - x0 - k : way === 1 ? k - x + x0 : way === 2 ? z - y0 - k : way === 3 ? k - z + y0 : way === 4 ? k - x - z + x0 + y0 : -(k - x - z + x0 + y0); side[i] = d; if (d < -1e-7) all = false; else if (d > 1e-7) any = true; }
    if (all) return a; if (!any) return null; let m = 0; const o = out.v;
    for (let i = 0; i < n; i++) {
      const j = i + 1 < n ? i + 1 : 0, da = side[i], db = side[j], p = i * 4, q = j * 4;
      if (da >= 0) { o[m++] = v[p]; o[m++] = v[p + 1]; o[m++] = v[p + 2]; o[m++] = v[p + 3]; }
      if (da >= 0 !== db >= 0) { const t = da / (da - db); for (let c = 0; c < 4; c++) o[m++] = v[p + c] + (v[q + c] - v[p + c]) * t; }
    }
    out.n = m / 4; return out.n > 2 ? out : null;
  }
  SC.drape = function (soup, land) {
    if (SC.laid) SC.laid.push(soup.p); // Paving built by the area files, for the map of what is paved.
    const { nx, ny, step, x0, y0 } = land, S = soup.p, Q = soup.u, K = soup.c, P = [], N = [], U = [], C = [], cell = (v, n) => { const i = Math.floor(v / step); return i < 0 ? 0 : i > n - 2 ? n - 2 : i; }, tri = shape(), v = tri.v, x = [0, 0, 0], z = [0, 0, 0]; let r = 0, g = 0, b = 0;
    // Corners are shared by many triangles, so remember their heights: a table of places to within a couple of centimetres.
    let size = 4096, count = 0, kx = new Int32Array(size), kz = new Int32Array(size), at = new Int32Array(size).fill(-1); const known = [];
    const seat = (a, c) => { let h = Math.imul(a, 0x9e3779b1) ^ Math.imul(c, 0x5bd1e995); h = (h ^ (h >>> 15)) & (size - 1); while (at[h] >= 0 && (kx[h] !== a || kz[h] !== c)) h = (h + 1) & (size - 1); return h; };
    const grow = () => { const ox = kx, oz = kz, was = at; size *= 2; kx = new Int32Array(size); kz = new Int32Array(size); at = new Int32Array(size).fill(-1); for (let i = 0; i < was.length; i++) if (was[i] >= 0) { const h = seat(ox[i], oz[i]); kx[h] = ox[i]; kz[h] = oz[i]; at[h] = was[i]; } };
    const put = (v, o) => {
      const px = v[o], pz = v[o + 1], a = Math.round(px * 64), c = Math.round(pz * 64); let h = seat(a, c), i = at[h];
      if (i < 0) { if (count * 2 > size) { grow(); h = seat(a, c); } i = at[h] = count++ * 4; kx[h] = a; kz[h] = c; const n = land.normal(px, pz); known.push(n[0], n[1], n[2], land.height(px, pz)); }
      P.push(px, known[i + 3], pz); N.push(known[i], known[i + 1], known[i + 2]); U.push(v[o + 2], v[o + 3]); C.push(r, g, b);
    }, add = (a) => { for (let i = 1; i + 1 < a.n; i++) { put(a.v, 0); put(a.v, i * 4); put(a.v, i * 4 + 4); } };
    for (let t = 0, k = 0; t < S.length; t += 9, k += 6) {
      r = K[t]; g = K[t + 1]; b = K[t + 2]; tri.n = 3; for (let i = 0; i < 3; i++) { v[i * 4] = S[t + i * 3]; v[i * 4 + 1] = S[t + i * 3 + 2]; v[i * 4 + 2] = Q[k + i * 2]; v[i * 4 + 3] = Q[k + i * 2 + 1]; x[i] = v[i * 4] - x0; z[i] = v[i * 4 + 1] - y0; }
      // Most triangles lie inside one of the ground's own, and need no cutting.
      { const i = cell(x[0], nx), j = cell(z[0], ny), e = 1e-7; let one = true, under = 0; for (let q = 0; q < 3; q++) { const u = x[q] - i * step, w = z[q] - j * step; if (u < -e || w < -e || (i < nx - 2 && u > step + e) || (j < ny - 2 && w > step + e)) { one = false; break; } if (u + w <= step + e) under++; if (u + w >= step - e) under += 10; } if (one && (under % 10 === 3 || under >= 30)) { add(tri); continue; } }
      const i0 = cell(Math.min(x[0], x[1], x[2]), nx), i1 = cell(Math.max(x[0], x[1], x[2]), nx), j0 = cell(Math.min(z[0], z[1], z[2]), ny), j1 = cell(Math.max(z[0], z[1], z[2]), ny);
      for (let i = i0; i <= i1; i++) {
        let a = tri; if (i > i0) a = clip(a, CUTS[0], 0, i * step, x0, y0); if (a && i < i1) a = clip(a, CUTS[1], 1, (i + 1) * step, x0, y0); if (!a) continue;
        for (let j = j0; j <= j1; j++) {
          let q = a; if (j > j0) q = clip(q, CUTS[2], 2, j * step, x0, y0); if (q && j < j1) q = clip(q, CUTS[3], 3, (j + 1) * step, x0, y0); if (!q) continue;
          const slant = (i + j + 1) * step, lo = clip(q, CUTS[4], 4, slant, x0, y0), hi = clip(q, CUTS[5], 5, slant, x0, y0); if (lo) add(lo); if (hi && hi !== lo) add(hi);
        }
      }
    }
    soup.p = P; soup.n = N; soup.u = U; soup.c = C; return soup;
  };
})((globalThis.SC = globalThis.SC || {}));
