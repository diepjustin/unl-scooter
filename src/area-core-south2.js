// More of the old core, built in depth: the brick bays of Love Library North on either side of the Link, the stone piers of Love South,
// Selleck's stair windows, the mammoth and picnic tables at Morrill, and Burnett's sign. Sizes are read off street views. Metres, x east, y south.
(function (SC) {
  'use strict';
  const PALE = '#c9bfad', BEAM = '#c5bba9', EDGE = '#4b4a47', LOVE = '#c0ab8a', IRON = '#26292b';
  // The four stretches of Love North that people walk past: start, end, which way it faces, and how many bays.
  const SIDES = [[[477.1, 835.4], [501.3, 835.4], [0, 1], 3], [[528.9, 835.7], [551.5, 835.7], [0, 1], 3], [[477, 794.4], [477, 834.8], [-1, 0], 5], [[551.5, 835.6], [551.5, 793], [1, 0], 5]], OUT = 1.3;
  const TABLES = [[599, 633.6, 0.1], [604.2, 634.2, -0.06], [609, 633.7, 0.05], [601.8, 639.6, 0.2], [607.6, 639.8, -0.1]], SIGN = [469, 743.4, 1.95], STAIRS = [[771.9, 851.62], [804.6, 851.76]];
  // Where the columns of one side stand, a little in from its ends.
  const posts = ([a, b, n, m]) => Array.from({ length: m + 1 }, (_, i) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = 0.35 + (i * (L - 0.7)) / m, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return [a[0] + u[0] * d + n[0] * OUT, a[1] + u[1] * d + n[1] * OUT]; });

  function change(map, t) {
    for (const s of SIDES) { const [a, b, n] = s, w = 2; t.ground('paved', [a, b, [b[0] + n[0] * w, b[1] + n[1] * w], [a[0] + n[0] * w, a[1] + n[1] * w]]); for (const p of posts(s)) t.solid(...p, 0.36); }
    t.noTrees(470.5, 792, 477, 838); t.noTrees(476, 835, 502, 839.6); t.noTrees(528, 835, 555, 839.6); t.noThings(474.6, 792, 554, 838);
    // Morrill: paving round the mammoth and up to the steps, and the terrace with the picnic tables.
    t.ground('paved', [[566.5, 629], [590, 629], [588, 634], [586.5, 642.5], [567, 642.5]]); t.ground('paved', [[594.5, 629], [613, 629], [613, 643], [598, 643], [594.5, 638]]); t.noTrees(596, 631, 612, 643); t.noTrees(567, 630, 588, 642); t.noThings(566, 630, 613, 643);
    t.fillBed(589.5, 636.5, 594, 641.5, 'shrub', 0.95, 1.25, 1.7); t.ground('mulch', [[589, 635.6], [594, 635.6], [597, 642.8], [587.5, 642.8]]);
    for (const [x, y] of TABLES) t.solid(x, y, 0.95);
    t.solid(SIGN[0], SIGN[1], 0.7);
    // Canfield's old front door: cheeks to bump into, mulch and shrubs at the foot of the wall, a paved apron with racks.
    for (const s of [-1, 1]) t.solidLine([618, 872.2 + s * 2.45], [621.2, 872.2 + s * 2.9], 0.3); t.ground('paved', [[617.6, 869.4], [622, 869], [627, 866.5], [636, 866], [636, 876], [627, 875.4], [622, 875.4], [617.6, 875]]); t.noTrees(617, 866, 634, 877); t.ground('mulch', [[617.5, 863], [620.5, 863], [620.5, 868.8], [617.5, 869.2]]); t.ground('mulch', [[617.5, 875.2], [620.5, 875.6], [620.5, 881.4], [617.5, 881.4]]);
    t.fillBed(618.2, 863.5, 620, 868.4, 'shrub', 0.95, 1.4, 1.6); t.fillBed(618.2, 876.4, 620, 881, 'shrub', 0.8, 1.1, 1.7); (map.moreRacks = map.moreRacks || []).push([627.5, 868.2, 1.5708]);
  }

  function looks() {
    const S = SC.LOOKS_MORE['Selleck Hall']; S.add = S.add.filter((a) => !(a[1] === 's' && a[2] === 'stairbuff'));
    const was = SC.marksToday; SC.marksToday = (o) => ({ ...was(o), mammoth: (m) => mammoth(m, o) });
    // Canfield's east front, once the Teachers College: five bays between flat brick strips, the old name cut in a stone band over the middle three.
    const W = SC.WALL, CLAY = '#97523f', F = SC.FACADES, gl = { frame: '#403833', glass: ['#56646b', '#2c373d', '#1c2428'] }, blind = (R, x, y, w, h) => R('#8f9190', x + 0.12, y + h * 0.5, w - 0.24, h * 0.5 - 0.12);
    F.coresouth2_teach = SC.coreFront(18.3, 14.7, W.brick(CLAY, '#a9897b'), ({ R, win, say }) => {
      R('#c3b7a0', 0, 0, 18.3, 1.75); R('#d6cab4', 0, 1.65, 18.3, 0.2); for (const x of [3.7, 7.15, 10.75, 14.2]) { R('rgba(40,14,8,.3)', x - 0.04, 1.85, 0.48, 11.2); R('rgba(255,214,190,.12)', x + 0.04, 1.85, 0.3, 11.2); R('#d2c6af', x - 0.12, 12.75, 0.64, 0.42); }
      for (const [x, w] of [[2, 1.7], [5.6, 1.7], [9.15, 1.7], [12.7, 1.7], [16.3, 1.7]]) { R('#6d655a', x - 0.55, 0.45, 1.1, 0.7); for (const [y, h] of [[2.5, 2.7], [6.5, 2.4], [10, 2.3]]) { if (x === 9.15 && y < 9) continue; R('#cabfa9', x - w / 2 - 0.1, y - 0.16, w + 0.2, 0.18); win(x - w / 2, y, w, h, 2, 2, gl); blind(R, x - w / 2, y, w, h); } }
      R('#cfc3ac', 3.3, 13.1, 11.7, 1.15); R('#b5a992', 3.3, 13.1, 11.7, 0.08); R('#dfd4bf', 3.3, 14.15, 11.7, 0.14); say('TEACHERS COLLEGE', 9.15, 13.72, 0.62, '#94886f', 1.35);
      R('#d2c6af', 7.95, 6.2, 2.4, 3.1); win(8.35, 6.5, 1.6, 2.3, 2, 2, gl); blind(R, 8.35, 6.5, 1.6, 2.3);
    }, CLAY, true);
    const N = SC.LOOKS_MORE['Canfield Administration Building North']; N.add = N.add.filter((a) => a[1] !== 'e'); N.trim = '#5a4a3e';
    // Louise Pound's east wing: brick over its row of piers, wide windows in three lights on top, narrow ones set in sunk panels below, stone bands.
    F.coresouth2_pound = SC.coreFront(3.9, 15.4, W.brick('#96503f', '#a28476'), ({ R, win }) => {
      win(1, 0.9, 1.9, 2.7, 2, 3, gl); R('#c9bda6', 0, 4.35, 3.9, 0.75); R('#a89c86', 0, 4.33, 3.9, 0.07); R('rgba(40,14,8,.4)', 0.5, 5.2, 0.1, 4.5); R('rgba(40,14,8,.4)', 0.5, 9.55, 2.9, 0.15); R('rgba(40,14,8,.12)', 0.6, 5.2, 2.8, 4.35); R('#c9bda6', 1.05, 5.75, 1.8, 0.16); win(1.15, 5.9, 1.6, 2.75, 2, 2, gl);
      R('#c9bda6', 0, 10.1, 3.9, 0.3); win(0.55, 10.5, 2.8, 2.5, 3, 2, gl); R('#c9bda6', 0, 13.3, 3.9, 0.3);
    }, '#96503f');
    for (const z of SC.LOOKS_MORE['Louise Pound Hall'].zones) if (z.h === 15.4) Object.assign(z, { k: 'coresouth2_pound', g: undefined, trim: '#b7ab95' });
  }

  // A round tube through a list of points: x, height, side, half height, half width.
  function loft(P, n = 10) {
    const G = globalThis.THREE, V = [], I = [];
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], t = new G.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = new G.Vector3(0, 0, 1).addScaledVector(t, -t.z).normalize(), u = new G.Vector3().crossVectors(s, t);
      for (let j = 0; j < n; j++) { const q = (j / n) * 6.2832, c = Math.cos(q) * p[3], z = Math.sin(q) * (p[4] || p[3]); V.push(p[0] + u.x * c + s.x * z, p[1] + u.y * c + s.y * z, p[2] + u.z * c + s.z * z); if (i) { const k = (j + 1) % n, m = (i - 1) * n, o = i * n; I.push(m + j, o + j, m + k, m + k, o + j, o + k); } }
    });
    for (const [o, i] of [[0, 0], [(P.length - 1) * n, P.length - 1]]) { V.push(P[i][0], P[i][1], P[i][2]); const c = V.length / 3 - 1; for (let j = 0; j < n; j++) I.push(c, o + j, o + ((j + 1) % n)); }
    const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  // The bronze mammoth: high shoulders, back falling away to the tail, one foreleg striding out, trunk and tusks thrown up in front.
  function mammoth(m, { scene, land }) {
    const G = globalThis.THREE, A = SC.at, box = (w, h, d) => new G.BoxGeometry(w, h, d), B = '#5d5147', D = '#4e433a', T = '#6a5d51', STONE = '#b9ae98', p = [];
    p.push([new G.CylinderGeometry(1.9, 2.08, 1.3, 4).rotateY(0.7854), STONE, A(-0.95, 0.6, 0, 0, 0, 0, 1.1, 1, 0.95)], [new G.CylinderGeometry(0.72, 0.86, 1.3, 4).rotateY(0.7854), STONE, A(1.75, 0.6, 0, 0, 0, 0, 1, 1, 2.2)], [box(1.3, 1.05, 1.7), '#4d463c', A(0.8, 0.5, 0)], [box(3.1, 0.1, 2.7), '#cabfa9', A(-0.95, 1.27, 0)], [box(1.15, 0.1, 2.4), '#cabfa9', A(1.75, 1.27, 0)]);
    p.push([loft([[-2.15, 3.2, 0, 0.3, 0.26], [-2, 3.25, 0, 0.72, 0.6], [-1.5, 3.4, 0, 0.98, 0.84], [-0.8, 3.55, 0, 1.08, 0.95], [-0.1, 3.8, 0, 1.18, 0.98], [0.55, 4.15, 0, 1.28, 0.95], [1.1, 4.5, 0, 1.16, 0.8], [1.55, 4.8, 0, 0.92, 0.64], [2, 5.12, 0, 0.92, 0.6], [2.4, 5.2, 0, 0.74, 0.52], [2.7, 5.12, 0, 0.42, 0.36], [3.1, 5.16, 0, 0.29, 0.28], [3.6, 5.45, 0, 0.23], [4.1, 5.95, 0, 0.19], [4.6, 6.4, 0, 0.16], [5.1, 6.55, 0, 0.13], [5.4, 6.35, 0, 0.1]], 14), B, A(0, 0, 0)]);
    p.push([new G.SphereGeometry(0.62, 12, 9), T, A(2.02, 5.72, 0, 0, 0, 0.2, 0.9, 0.8, 0.8)]);
    for (const z of [-1, 1]) p.push([loft([[2.35, 4.75, z * 0.3, 0.13], [2.9, 4.62, z * 0.52, 0.125], [3.7, 4.85, z * 0.74, 0.11], [4.4, 5.4, z * 0.74, 0.095], [4.9, 6.1, z * 0.5, 0.075], [5.05, 6.75, z * 0.18, 0.045]], 7), T, A(0, 0, 0)], [new G.SphereGeometry(0.5, 9, 7), D, A(1.62, 4.95, z * 0.72, z * 0.35, z * 0.5, 0, 0.72, 1.05, 0.2)], [new G.SphereGeometry(0.05, 6, 5), '#1d1a17', A(2.42, 5.25, z * 0.52)]);
    const leg = (q, col = D) => p.push([loft(q, 9), col, A(0, 0, 0)]);
    leg([[-1.55, 3.5, 0.45, 0.62, 0.42], [-1.6, 2.75, 0.52, 0.42, 0.36], [-1.75, 2.1, 0.52, 0.28], [-1.65, 1.55, 0.52, 0.29], [-1.6, 1.3, 0.52, 0.36]]); leg([[-1.25, 3.5, -0.45, 0.62, 0.42], [-1.05, 2.75, -0.52, 0.42, 0.36], [-1.15, 2.1, -0.52, 0.28], [-1.02, 1.55, -0.52, 0.29], [-0.96, 1.3, -0.52, 0.36]]);
    leg([[0.6, 3.7, -0.5, 0.6, 0.42], [0.72, 2.9, -0.55, 0.4, 0.34], [0.78, 2.1, -0.55, 0.29], [1.35, 1.6, -0.55, 0.27], [1.45, 1.3, -0.55, 0.35]]); leg([[0.8, 3.7, 0.5, 0.6, 0.42], [1.35, 3.1, 0.56, 0.4, 0.34], [2, 2.65, 0.56, 0.29], [2.5, 2.15, 0.56, 0.26], [2.72, 1.85, 0.56, 0.33]]);
    p.push([loft([[-2.1, 3.7, 0, 0.09], [-2.4, 3.3, 0, 0.07], [-2.42, 2.7, 0, 0.05], [-2.36, 2.3, 0, 0.09]], 6), D, A(0, 0, 0)]);
    // Long hair hanging under the belly and throat.
    const r = SC.rng(8); for (let i = 0; i < 34; i++) { const u = r(), z = (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.45), x = -1.5 + u * 3.3; p.push([new G.ConeGeometry(0.1, 0.3 + r() * 0.22, 4), i % 3 ? D : B, A(x, 2.78 + Math.max(0, u - 0.45) * 2 - r() * 0.12, z, Math.PI, 0, 0)]); }
    const q = new G.Mesh(SC.fuse(p), new G.MeshPhongMaterial({ vertexColors: true, side: G.DoubleSide, specular: 0x3a342c, shininess: 22 })); q.position.set(m.x, land.height(m.x, m.y), m.y); q.rotation.y = Math.PI; q.castShadow = q.receiveShadow = true; scene.add(q);
  }

  function build(k) {
    const { G, at, box, rod, land, scene } = k, base = land.height(490, 838), brick = new SC.Soup();
    // Love North. Brick boxes hang out over a glass ground floor between concrete columns, each with a row of small deep windows under it.
    for (const s of SIDES) {
      const [a, b, n] = s, P = posts(s), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], turn = Math.atan2(u[1], u[0]), flip = u[0] * n[1] - u[1] * n[0] < 0 ? -1 : 1, mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], lift = base - land.height(...mid), parts = [];
      const put = (w, h, d, col, x, y, z, ry = 0) => parts.push([box(w, h, d), col, at(x, y, z * flip, 0, ry * flip, 0)]), W3 = (x, z) => [mid[0] + u[0] * x + n[0] * z, mid[1] + u[1] * x + n[1] * z];
      put(L + 1.2, 1.4, 1.75, BEAM, 0, 10.35, 0.85); put(L + 1.4, 0.14, 1.95, '#b5ab99', 0, 11.08, 0.85);
      for (const q of P) { const x = (q[0] - mid[0]) * u[0] + (q[1] - mid[1]) * u[1]; put(0.62, 10.9, 0.62, PALE, x, 4.5, OUT); }
      for (let i = 1; i < P.length; i++) {
        const [p, q] = [P[i - 1], P[i]].map((c) => (c[0] - mid[0]) * u[0] + (c[1] - mid[1]) * u[1]), c = (p + q) / 2, w = q - p - 1.9, half = w / 2, slit = 0.62, m = Math.round(w / 0.92), cell = w / m;
        // Band over the small windows, the concrete top, its dark edge.
        put(w, 0.8, 1.02, PALE, c, 4.55, 0.5); put(w + 0.04, 0.62, 1.06, PALE, c, 9.05, 0.5); put(w + 0.1, 0.16, 1.12, EDGE, c, 9.43, 0.5);
        // Glass beside the box, set back.
        for (const o of [-1, 1]) { put(0.96, 5.4, 0.1, '#2c3336', c + o * (half + 0.46), 6.9, 0.3); put(0.09, 5.4, 0.14, '#4a4036', c + o * (half + 0.5), 6.9, 0.34); for (const h of [5.4, 8.1]) put(0.96, 0.09, 0.14, '#4a4036', c + o * (half + 0.46), h, 0.34); }
        // The row of small windows: glass deep inside, cheeks slanting back to it.
        put(w, 0.14, 1.04, PALE, c, 2.62, 0.52); put(w, 1.5, 0.12, '#1e272c', c, 3.4, 0.4); for (let j = 0; j <= m; j++) { const x = c - half + j * cell; put(0.15, 1.5, 0.62, j % 2 ? '#d3c9b7' : '#cdc3b1', x + (j === m ? -0.06 : 0.06), 3.4, 0.74); if (j < m) put(0.1, 1.42, 0.68, '#b4a997', x + cell * 0.72, 3.4, 0.7, 0.62); }
        // Brick: the front in two leaves with a tall window between, and both ends.
        const face = (x0, z0, x1, z1, nn) => { const A = W3(x0, z0), B = W3(x1, z1), l = Math.hypot(x1 - x0, z1 - z0), o = (x0 + 99) / 4; brick.quad([A[0], 4.95, A[1]], [B[0], 4.95, B[1]], [B[0], 8.75, B[1]], [A[0], 8.75, A[1]], nn, [[o, 0], [o + l / 4, 0], [o + l / 4, 1.9], [o, 1.9]]); };
        const N3 = [n[0], 0, n[1]], U3 = [u[0], 0, u[1]]; face(c - half, 0.96, c - slit / 2, 0.96, N3); face(c + slit / 2, 0.96, c + half, 0.96, N3); for (const o of [-1, 1]) { face(c + o * half, 0, c + o * half, 0.96, U3.map((v) => v * o)); face(c + (o * slit) / 2, 0.6, c + (o * slit) / 2, 0.96, U3.map((v) => -v * o)); }
        put(slit, 3.8, 0.08, '#33454f', c, 6.85, 0.62); for (const h of [5.6, 8]) put(slit, 0.08, 0.1, '#4a4036', c, h, 0.67);
      }
      k.add(parts, mid[0], mid[1], turn, lift);
    }
    // Dark glass turns the outer corners.
    for (const x of [477.6, 550.9]) k.add([[box(1.7, 6.6, 2.1), '#2c3336', at(0, 6.4, 0)], [box(1.74, 0.12, 2.14), '#4a4036', at(0, 5.4, 0)], [box(1.74, 0.12, 2.14), '#4a4036', at(0, 8.1, 0)], [box(1.76, 0.8, 2.16), PALE, at(0, 4.55, 0)]], x, 834.7, 0, base - land.height(x, 834.7));
    const tex = SC.canvasTexture(512, 256, (c, w, h) => { SC.WALL.rect(c, '#93857a', 0, 0, w, h); const q = SC.rng(23), bh = h / 26, bw = w / 18; for (let j = 0; j < 26; j++) for (let i = -1; i < 18; i++) { const v = q(), d = v > 0.9 ? 0.66 : 0.84 + q() * 0.24, cool = q() < 0.2 ? 8 : 0; SC.WALL.rect(c, `rgb(${[122 * d - cool, 75 * d, 64 * d + cool].map(Math.round).join()})`, (i + (j % 2) * 0.5) * bw, j * bh, bw - 1.6, bh - 1.7); } });
    const m = brick.mesh(SC.wallLight(new G.MeshLambertMaterial({ map: tex, vertexColors: true, side: G.DoubleSide }), false)); m.position.y = base; m.castShadow = m.receiveShadow = true; scene.add(m);

    // Love South: fluted stone piers standing forward of the windows.
    { const p = [], x0 = 501.5, step = 26 / 12; for (let i = 0; i <= 12; i++) { const x = (i - 6) * step, w = i % 12 ? 1.12 : 0.7, o = i === 0 ? 0.3 : i === 12 ? -0.3 : 0; p.push([box(w, 13.7, 0.6), LOVE, at(x + o, 8.1, 0.3)], [box(w + 0.08, 0.5, 0.68), '#d2c1a2', at(x + o, 14.7, 0.31)], [box(w + 0.1, 0.35, 0.72), '#b29d7c', at(x + o, 1.5, 0.32)]); if (i % 12) for (let j = 0; j < 5; j++) p.push([box(0.075, 12.7, 0.012), '#99866a', at(x + (j - 2) * 0.2, 8.1, 0.606)]); }
      for (let i = 0; i < 6; i++) p.push([box(1.7, 0.08, 0.9), '#4a4c4b', at((i - 2.5) * step * 2, 0.06, 0.85)]); k.add(p, x0 + 13, 917.05, 0, 0); }

    // Selleck: two stone strips up the stairs, a dark window at each landing, and two round vents in the brick.
    for (const [x, y] of STAIRS) { const p = [[box(2, 9.9, 0.3), '#b5aa90', at(0, 4.95, 0.1)], [box(0.28, 10.1, 0.42), '#c9bfa6', at(-1.05, 5.05, 0.14)], [box(0.28, 10.1, 0.42), '#c9bfa6', at(1.05, 5.05, 0.14)], [box(2.4, 0.26, 0.44), '#d0c6ae', at(0, 10, 0.14)]]; for (const h of [1.05, 4.3, 7.5]) p.push([box(1.3, 1.32, 0.06), '#e4e0d4', at(0, h, 0.26)], [box(1.14, 1.16, 0.06), h > 7 ? '#54707c' : '#1d262b', at(0, h, 0.275)]); k.add(p, x, y); }
    for (const x of [780.2, 796.2]) k.add([[rod(0.19, 0.19, 0.12, 12), '#e6e3d9', at(0, 7.05, 0.08, Math.PI / 2, 0, 0)], [rod(0.12, 0.12, 0.13, 10), '#8e8b82', at(0, 7.05, 0.09, Math.PI / 2, 0, 0)]], x, 851.7);

    canfield(k); passage(k);
    // Morrill's picnic tables: black steel tube, benches joined to the top.
    for (const [x, y, d] of TABLES) { const p = [[box(1.9, 0.06, 0.78), '#2e3133', at(0, 0.76, 0)]]; for (const s of [-1, 1]) { p.push([box(1.9, 0.05, 0.28), '#2e3133', at(0, 0.45, s * 0.74)]); for (const o of [-0.62, 0.62]) p.push([rod(0.025, 0.025, 0.8, 5), IRON, at(o, 0.38, s * 0.2, s * 0.3, 0, 0)], [rod(0.025, 0.025, 0.42, 5), IRON, at(o, 0.24, s * 0.74)], [rod(0.025, 0.025, 1.5, 5), IRON, at(o, 0.04, 0, Math.PI / 2, 0, 0)]); } k.add(p, x, y, d); }

    // Burnett's sign: grey board between two dark posts, red strip with the N on top. The small print could not be read, so it is left off.
    { const [x, y, d] = SIGN, c = Math.cos(d), s = Math.sin(d); k.add([[box(0.13, 1.5, 0.16), IRON, at(0, 0.7, -0.88)], [box(0.13, 1.5, 0.16), IRON, at(0, 0.7, 0.88)], [box(0.07, 0.98, 1.56), '#4f5557', at(0, 0.92, 0)]], x, y, d);
      const draw = (g, w, h) => { SC.WALL.rect(g, '#4f5557', 0, 0, w, h); SC.WALL.rect(g, '#9e1b26', 0, 0, w, h * 0.17); SC.blockN(g, w / 2 - 13, 5, 26, '#f2efe8'); g.fillStyle = '#e9e6dc'; g.textAlign = 'center'; g.font = '700 46px Georgia, serif'; g.fillText('Burnett', w / 2, h * 0.45); g.fillText('Hall', w / 2, h * 0.68); };
      k.panel(draw, 320, 200, 1.54, 0.96, x + c * 0.045, y + s * 0.045, 0.92, d); }
  }
  // The old college door: stone frame under a bowed hood, broad steps between splayed cheeks, a rail up the middle and a globe lamp each side.
  function canfield(k) {
    const { G, at, box, rod, ball, land } = k, x = 617.55, y = 872.2, S = '#cfc3ac', L = '#ddd2bd', q = SC.rng(4), up = land.height(618, y) - land.height(x, y);
    SC.coreStrip(k, [x + 0.06, 863.05], [x + 0.06, 881.4], 'coresouth2_teach', 14.7, up);
    // Local frame: x runs out from the wall, z along it. Floor of the door is 1.75 m up.
    const p = [[box(0.5, 3.9, 0.55), S, at(0.25, 3.7, -1.2)], [box(0.5, 3.9, 0.55), S, at(0.25, 3.7, 1.2)], [box(0.55, 0.5, 2.95), S, at(0.27, 5.75, 0)], [box(0.95, 0.16, 3.5), L, at(0.45, 6.05, 0)], [box(0.12, 3.75, 1.9), '#332a25', at(0.1, 3.6, 0)], [box(0.06, 0.7, 1.7), '#1d262b', at(0.18, 5, 0)], [box(0.06, 2.6, 0.03), '#8b8f90', at(0.18, 3.1, 0)], [box(0.06, 0.8, 0.4), '#4f5f66', at(0.18, 3.5, 0.45)], [box(0.06, 0.8, 0.4), '#4f5f66', at(0.18, 3.5, -0.45)]];
    for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.225, r = 2.15; p.push([box(0.95, 0.17, 0.52), L, at(0.45, 4.75 + Math.cos(a) * r, Math.sin(a) * r, a, 0, 0)], [box(0.5, 0.75, 0.46), S, at(0.25, 4.45 + Math.cos(a) * r, Math.sin(a) * r * 0.92)]); }
    p.push([ball(0.3, 8), '#b7ab94', at(0.55, 6.4, 0, 0, 0, 0, 0.5, 1, 1.3)]);
    for (let i = 0; i < 9; i++) p.push([box(0.95 + i * 0.36, 0.2, 4.3 + i * 0.16), i % 2 ? '#c4b8a3' : '#b8ac97', at((0.95 + i * 0.36) / 2, 1.66 - i * 0.195, 0)]);
    for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) p.push([box(0.72, 2.3 - i * 0.2, 0.42), '#c9bda7', at(0.36 + i * 0.66, (2.3 - i * 0.2) / 2 - 0.25, s * (2.4 + i * i * 0.022), 0, -s * i * 0.07, 0)], [box(0.76, 0.12, 0.52), L, at(0.36 + i * 0.66, 2.08 - i * 0.2, s * (2.4 + i * i * 0.022), 0, -s * i * 0.07, 0)]);
      p.push([rod(0.03, 0.03, 0.4, 6), IRON, at(0.35, 4.35, s * 1.62, 0, 0, 1.57)], [ball(0.19, 10), '#f1eee2', at(0.58, 4.55, s * 1.62)]); }
    for (const [a, h] of [[0.7, 1.75], [3.7, 0.2]]) p.push([rod(0.025, 0.025, 0.95, 6), IRON, at(a, h + 0.45, 0)]); p.push([rod(0.025, 0.025, 3.4, 6), IRON, at(2.2, 1.88, 0, 0, 0, 1.112)]);
    k.add(p, x, y, 0, up);
  }
  // Selleck's way through: tile courses and a dark foot on both walls, a door on one side, and lamps down the ceiling.
  function passage(k) {
    const { at, box, land } = k, p = [], len = 12.4;
    for (const s of [-1, 1]) { p.push([box(0.03, 0.55, len), '#6f655b', at(s * 2.17, 0.27, 0)], [box(0.03, 0.07, len), '#a79a86', at(s * 2.17, 1.3, 0)]); for (let i = 0; i < 9; i++) p.push([box(0.02, 3.2, 0.025), '#a59c8d', at(s * 2.175, 1.7, (i - 4) * 1.45)]); for (const h of [0.95, 1.9, 2.55]) p.push([box(0.02, 0.02, len), '#a59c8d', at(s * 2.175, h, 0)]); }
    p.push([box(0.05, 2.25, 1.15), '#d8d2c4', at(2.16, 1.12, 1.4)], [box(0.07, 2.1, 0.98), '#6b3a30', at(2.15, 1.05, 1.4)], [box(0.09, 0.5, 0.2), '#2b363c', at(2.14, 1.5, 1.15)], [box(0.12, 0.05, 0.14), '#b9b6ad', at(2.1, 1, 1.78)]);
    k.add(p, 788.25, 845.3); const lamps = []; for (const z of [841.4, 845.3, 849.2]) lamps.push([box(0.5, 0.06, 0.5), '#fff3d8', at(788.25, land.height(788.25, 845.3) + 3.36, z)]);
    const G = k.G; k.scene.add(new G.Mesh(SC.fuse(lamps), new G.MeshBasicMaterial({ vertexColors: true })));
  }
  SC.area({ map: 'city', change, looks, build });
})((globalThis.SC = globalThis.SC || {}));
