// The Nebraska State Capitol at the end of the Mall, shaped from laser survey heights and drawn 1.6 times life size so it stands out: 121.9 m to the top of the Sower, tower 24.0 m square, base 133 m square.
(function (SC) {
  'use strict';
  const X = 757.4, Z = 1986.5, UV = [[0, 0], [1, 0], [1, 1], [0, 1]], GROW = 1.6;
  // Plain stone all round: the sun of the day lights each face. A touch more on roofs, where nothing stands over them.
  const N = [1, 1, 1], W = N, E = N, TOP = [1.04, 1.04, 1.04], GLASS = [0.2, 0.225, 0.27];
  const mul = (c, k) => c.map((v) => v * k), by = (c, d) => c.map((v, i) => v * d[i]);
  SC.buildCapitol = function (scene, sky, y) {
    const G = globalThis.THREE, s = new SC.Soup(), g = new SC.Soup();
    const box = (x0, x1, y0, y1, z0, z1, k = 1) => { x0 += X; x1 += X; z0 += Z; z1 += Z;
      s.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1], UV, mul(N, k)); s.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], UV, mul(W, k));
      s.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], UV, mul(W, k)); s.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0], UV, mul(E, k));
      s.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0], UV, mul(TOP, k)); };
    const sq = (h, y0, y1, k) => box(-h, h, y0, y1, -h, h, k);
    // The same dark openings on all four faces: a = middle along the face, hw = distance of the face from the centre.
    const holes = (hw, list, y0, y1, wide, col = GLASS) => { const o = hw + 0.15; for (const a of list) { const lo = a - wide / 2, hi = a + wide / 2; for (const q of [-1, 1]) {
      s.quad([X + lo, y0, Z + q * o], [X + hi, y0, Z + q * o], [X + hi, y1, Z + q * o], [X + lo, y1, Z + q * o], [0, 0, q], UV, by(q < 0 ? N : W, col));
      s.quad([X + q * o, y0, Z + lo], [X + q * o, y0, Z + hi], [X + q * o, y1, Z + hi], [X + q * o, y1, Z + lo], [q, 0, 0], UV, by(q < 0 ? W : E, col)); } } };
    const row = (n, gap, from = 0) => Array.from({ length: n }, (_, i) => from + (i - (n - 1) / 2) * gap);
    // Base: a 133 m terrace storey, a 119 m square of two storeys set back 7 m, four sunk courts, and a raised cross.
    sq(66.5, -6, 5, 0.97); sq(59.4, 5, 15.8); sq(59.7, 14.9, 16.2, 1.05);
    for (const q of [-1, 1]) { holes(66.5, row(14, 3.4, q * 40), 1.4, 3.4, 1.3); holes(59.4, row(9, 4.6, q * 36), 6.8, 11, 1.7); }
    box(-7.9, 7.9, 13, 23, -48, 58); box(-42, 42, 13, 22.8, -11.5, 11.5); box(-60, 60, 5, 18.6, -11.8, 11.8);
    // North door: 24 m wide, two broad piers, a round-headed arch, and 24 m of steps. South, east and west are plainer.
    box(-8.2, 8.2, 5, 25, -63, -42); box(-12, -7, 5, 23, -64.5, -58, 1.03); box(7, 12, 5, 23, -64.5, -58, 1.03); box(-12, 12, 5, 21.7, 48, 60);
    const f = Z - 63.2, arch = (r, y0, y1, d, col) => { s.quad([X - r, y0, f - d], [X + r, y0, f - d], [X + r, y1, f - d], [X - r, y1, f - d], [0, 0, -1], UV, by(N, col)); for (let i = 0; i < 10; i++) { const a = i * 0.31416, b = a + 0.31416; s.tri([X, y1, f - d], [X + Math.cos(a) * r, y1 + Math.sin(a) * r, f - d], [X + Math.cos(b) * r, y1 + Math.sin(b) * r, f - d], [0, 0, -1], UV[0], UV[1], UV[2], by(N, col)); } };
    arch(4.4, 5, 16.6, 0, [0.78, 0.78, 0.8]); arch(2.8, 16.2, 16.6, 0.1, [0.3, 0.42, 0.42]); s.quad([X - 2.8, 13, f - 0.1], [X + 2.8, 13, f - 0.1], [X + 2.8, 15.4, f - 0.1], [X - 2.8, 15.4, f - 0.1], [0, 0, -1], UV, by(N, [1.05, 0.86, 0.5])); box(-1.1, 1.1, 5, 9, -63.4, -63, 0.25);
    for (let i = 0; i < 10; i++) box(-12, 12, -6, 5 - i * 0.5, -66.5 - i * 1.5, -65 - i * 1.5, 1.04 - (i % 2) * 0.08);
    // Shoulders, then a plain shaft whose corners stand proud of five recessed window strips.
    box(-8.2, 8.2, 20, 32.5, -16.8, 16.8); box(-16.8, 16.8, 20, 32.5, -8.2, 8.2); holes(16.8, [0], 24, 29, 5, [0.35, 0.38, 0.42]);
    sq(11.4, 16, 80, 0.93); for (const i of [-1, 1]) for (const j of [-1, 1]) { box(i * 9 - 3, i * 9 + 3, 16, 76, j * 9 - 3, j * 9 + 3); box(i * 8.7 - 2.7, i * 8.7 + 2.7, 76, 82.5, j * 8.7 - 2.7, j * 8.7 + 2.7); box(i * 8.6 - 2.1, i * 8.6 + 2.1, 82.5, 85, j * 8.6 - 2.1, j * 8.6 + 2.1, 1.03); }
    for (const a of row(6, 2.24)) for (const q of [-1, 1]) { box(a - 0.42, a + 0.42, 34, 77, q * 11.6 - 0.25, q * 11.6 + 0.25, 1.05); box(q * 11.6 - 0.25, q * 11.6 + 0.25, 34, 77, a - 0.42, a + 0.42, 1.05); }
    holes(11.4, row(5, 2.24), 36, 71, 1.15); holes(11.4, row(5, 2.24), 73.2, 74.6, 0.8); holes(11.4, row(5, 2.24), 77.2, 78.5, 1.1);
    // Octagon with three tall slots a side, lattice band, blue mosaic drum, gilded dome.
    const face = (soup, r, h0, h1, n, col, r1 = r) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.28319 - Math.PI / n, b = a + 6.28319 / n, m = (a + b) / 2, p = (t, q, v) => [X + Math.cos(t) * q, v, Z + Math.sin(t) * q]; soup.quad(p(a, r, h0), p(b, r, h0), p(b, r1, h1), p(a, r1, h1), [Math.cos(m), (r - r1) / (h1 - h0), Math.sin(m)], UV, col); soup.tri([X, h1, Z], p(a, r1, h1), p(b, r1, h1), [0, 1, 0], UV[0], UV[1], UV[2], col); } };
    const panel = (ap, h0, h1, list, wide, col) => { for (let i = 0; i < 8; i++) { const m = i * 0.785398, c = Math.cos(m), n = Math.sin(m); for (const a of list) { const q = (t, v) => [X + c * (ap + 0.12) - n * t, v, Z + n * (ap + 0.12) + c * t]; s.quad(q(a - wide / 2, h0), q(a + wide / 2, h0), q(a + wide / 2, h1), q(a - wide / 2, h1), [c, 0, n], UV, col); } } };
    const o = (ap) => ap / Math.cos(Math.PI / 8), stone = [1, 1, 1];
    face(s, o(9.4), 78, 85, 8, stone); face(s, o(9.1), 85, 99.6, 8, stone); panel(9.1, 85.5, 94, row(3, 1.9), 1, GLASS); panel(9.1, 97.2, 98.6, [0], 5, [0.6, 0.62, 0.66]);
    face(s, o(7.6), 99.6, 105, 8, stone); panel(7.6, 101.2, 104.5, [0], 4.2, [0.40, 0.58, 1.0]); face(s, 7.05, 105, 106, 16, [0.45, 0.6, 1.0]);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 1.4, b = ((i + 1) / 7) * 1.4; face(g, Math.cos(a) * 6.9, 106 + Math.sin(a) * 6.6, 106 + Math.sin(b) * 6.6, 20, [1, 1, 1], Math.cos(b) * 6.9); }
    // Pedestal and the Sower, striding, in green bronze.
    const b2 = (x0, x1, h0, h1, z0 = -0.5, z1 = 0.5) => box(x0, x1, h0, h1, z0, z1, 0.42); b2(-0.7, 0.7, 112.4, 114.6, -0.7, 0.7); b2(-0.95, 0.95, 114.6, 116.3, -0.95, 0.95); b2(-0.75, -0.2, 116.3, 118.6); b2(0.2, 0.75, 116.3, 118.6); b2(-0.75, 0.75, 118.4, 120.8, -0.6, 0.6); b2(-0.35, 0.35, 120.8, 121.9); b2(-1.9, -0.7, 119.6, 120.1); b2(0.7, 1.6, 118.8, 120.3);
    // The same haze as everything else, held well back so the tower stands out clearly from a mile away. Rain and snow nearly close it off.
    const haze = G.ShaderChunk.fog_fragment.replace('min( airHaze.x,', 'min( airHaze.x > .9 ? .87 : airHaze.x * .3,');
    for (const [soup, own, gilt] of [[s, '#d0c4ab', 0], [g, '#d9a545', 1]]) {
      const m = new G.MeshLambertMaterial({ vertexColors: true, color: SC.tint(own), side: G.DoubleSide }), U = SC.skyLight;
      m.onBeforeCompile = (c) => { Object.assign(c.uniforms, { sunDir: U.sunDir, sunCol: U.sunCol }); c.vertexShader = 'varying vec3 wN;\n' + c.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwN=normal;');
        // Courses of stone, fainter with distance, and a gleam on the gilded dome when the sun is out.
        c.fragmentShader = 'varying vec3 wN;uniform vec3 sunDir,sunCol;\n' + c.fragmentShader.replace('#include <envmap_fragment>', gilt ? 'if(airHaze.x<.9){vec3 e=normalize(-vAir),h=normalize(e+sunDir);outgoingLight+=sunCol*vec3(1.,.78,.4)*pow(max(dot(normalize(wN),h),0.),18.)*.9;}' : '').replace('#include <fog_fragment>', haze); };
      m.customProgramCacheKey = () => 'capitol' + gilt;
      const q = soup.mesh(m); q.scale.setScalar(GROW); q.position.set(X * (1 - GROW), y, Z * (1 - GROW)); q.frustumCulled = false; q.name = 'capitol'; scene.add(q);
    }
  };
})((globalThis.SC = globalThis.SC || {}));
