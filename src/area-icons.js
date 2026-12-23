// The shapes people know City Campus by: Love Library's slate roofs and white cupola, the bronze mammoth at Morrill,
// the old library that Architecture moved into with its glass link, and the coloured glass of Hawks Hall. Metres, x east, y south.
(function (SC) {
  'use strict';
  const PI = Math.PI, LOVE = '#c0ab8a', CREAM = '#d6c5a6', SLATE = '#6d6f72', COPPER = '#5f8d7c', RED = '#83402f';
  const LIB = 'Don Love Memorial Library', LINK = 'Architecture Hall Link', oldLibrary = (map) => map.buildings.find((b) => { const q = SC.bounds(b.o); return !b.n && Math.abs((q[0] + q[2]) / 2 - 216.8) < 3 && Math.abs((q[1] + q[3]) / 2 - 942.4) < 3; });
  // The doorway of the glass link stands between two posts, either side of the walk.
  const POSTS = [[195.55, 967.3], [199.05, 967.3]], FLAG = [581, 632], BENCHES = [[570.6, 633.2, 0.25], [568.4, 635.6, 0.25]];

  function change(map, t) {
    for (const p of POSTS) t.solid(...p, 0.22); t.solid(...FLAG, 0.75); for (const [x, y, d] of BENCHES) t.solidLine([x - Math.cos(d) * 0.6, y - Math.sin(d) * 0.6], [x + Math.cos(d) * 0.6, y + Math.sin(d) * 0.6], 0.35);
  }

  function looks() {
    const F = SC.FACADES, W = SC.WALL, P = SC.punched, L = SC.LOOKS_MORE, sheet = SC.sheet, DARK = ['#51626b', '#27343c', '#141c21'], SASH = { frame: '#e6e1d3', bar: 0.07, glass: DARK };
    // Love Library: warm limestone. Slots between the piers hold a pale window and a red-brown panel on each floor.
    Object.assign(F, {
      lovestripe: { map: LOVE, bay: 2.1, floor: 2.45, wall: W.smooth(LOVE, 0), draw(c) { W.rect(c, '#8f7c5d', 78, 0, 100, 256); W.rect(c, '#614538', 84, 0, 88, 256); W.win(c, 88, 60, 80, 136, { c: 2, r: 2, frame: '#eceae3', glass: DARK }); } },
      lovestone: sheet(8, 18.4, W.stone(LOVE, 24), LOVE, ({ R, G }) => { for (const x of [0, 7.35]) for (let y = 0; y < 18; y += 1.05) { R('#b0986f', x, y, 0.65, 0.07); R('#cfb890', x, y + 0.07, 0.65, 0.6); } R('#75564a', 2.9, 8.9, 2.2, 2.6); for (const y of [5.6, 11.5]) { R(CREAM, 2.7, y - 0.2, 2.6, 0.2); G(2.9, y, 2.2, 3.3, 4, 5, SASH); } R(CREAM, 2.75, 5.4, 0.15, 9.6); R(CREAM, 5.1, 5.4, 0.15, 9.6); }),
      lovebase: P(LOVE, 3.4, 2.6, { of: 'stone', course: 85, w: 1.2, h: 1, y: 0.8, c: 2, r: 1 }), lovebrick: P('#93503d', 3.9, 4.9, { w: 1.75, h: 2.9, y: 1.1, c: 4, r: 5, frame: '#efece2', trim: CREAM }),
      // Morrill: the wall behind the columns is stone, with cream sashes one over the other.
      icon_porch: sheet(3, 15.2, W.smooth('#b3a48a', 34), '#b3a48a', ({ R, G }) => { G(0.6, 0.1, 1.8, 3.6, 2, 3, { ...SASH, frame: '#d9ceb2' }); for (const y of [5.2, 10.1]) { R('#c9bb9f', 0.5, y - 0.2, 2, 0.2); G(0.65, y, 1.7, 2.8, 3, 4, { ...SASH, frame: '#d9ceb2' }); } }),
      // The old library: dark red brick, plain square-headed windows with red sandstone sills, and a sloped red foot with basement windows.
      icon_old: P(RED, 2.6, 4, { m: '#8f5a48', w: 1.15, h: 2.3, y: 0.95, c: 1, r: 2, frame: '#3c2822', trim: '#8f4a38' }), icon_oldfoot: P('#8c4b39', 5.2, 2.6, { of: 'stone', course: 85, w: 1.5, h: 1.35, y: 0.7, c: 2, r: 1, frame: '#3c2822', trim: '#9a5644' }),
      // The link: brown brick round the stair with one column of windows, and green-grey glass in a square grid.
      icon_stair: sheet(6.4, 11.8, W.brick('#6d4a3d', '#80655a'), '#6d4a3d', ({ R, G }) => { R('#b7ad9c', 0, 0, 6.4, 1.7); for (const y of [2.2, 5.6, 8.9]) G(0.5, y, 1.5, 1.9, 2, 2, { frame: '#2d3a38', bar: 0.07, glass: ['#77928f', '#3f5654', '#223231'] }); for (const y of [4.8, 8.2]) R('#7c4638', 0, y, 6.4, 0.12); }),
      icon_grid: sheet(4.4, 4.4, W.smooth('#4d615f', 0), '#4d615f', ({ G }) => G(0, 0, 4.4, 4.4, 4, 4, { frame: '#25302f', bar: 0.09, glass: ['#8aa6a2', '#536d6a', '#2f4341'], flush: true }), false),
      // The west hall stands on brick too: banded courses under a stone string.
      icon_archfoot: { map: '#5f4138', bay: 4, floor: 4.2, wall: W.brick('#5f4138', '#7b6156'), draw(c) { for (let y = 40; y < 250; y += 21) W.rect(c, 'rgba(30,14,10,.4)', 0, y, 256, 4); W.rect(c, '#b3a792', 0, 0, 256, 22); W.rect(c, '#8f8572', 0, 22, 256, 4); W.rect(c, '#b3a792', 0, 240, 256, 16); } },
    });
    const love = L[LIB]; L[LIB] = { ...love, trim: LOVE, zones: love.zones.map((z) => {
      const add = (z.add || []).filter((a) => !['tower', 'lump'].includes(a[0]) || z.at[1] < 800).map((a) => a.map((v) => (v === '#cbc1ad' ? LOVE : v === '#d8cebb' ? CREAM : v)));
      return z.at[1] < 800 ? z : { ...z, trim: LOVE, roof: 'flat', rf: '#a08058', add }; }) };
    const hall = L['Morrill Hall']; L['Morrill Hall'] = { ...hall, zones: hall.zones.map((z) => ({ ...z, k: 'icon_porch' })) };
    const old = L['@oldlibrary'], brick = { k: 'icon_old', g: 'icon_oldfoot', trim: '#6b564a', rf: SLATE };
    L['@oldlibrary'] = { ...old, ...brick, roof: 'flat', h: 10.6, add: [], zones: [{ at: [211.4, 961.45, 222.1, 967], ...brick, h: 12.6 }, { at: [198, 946.5, 235.5, 961.45], ...brick, h: 10.6, add: [['plate', 'e', 0.36, 0.7, 0, 5.4, 0.8, RED], ['patch', 'e', 'archdoor', 0.42, 0.64, 0.8, 5, 0.9], ['stairs', 'e', { at: 0.53, w: 4, n: 6, y: 1, from: 0.8 }]] }] };
    L[LINK] = { ...L[LINK], k: 'icon_grid', g: undefined, h: 15, trim: '#2d3837', rf: '#4d5156', zones: [{ at: [189, 964, 195.8, 966.3], k: 'icon_stair', h: 11.8, trim: '#6d4a3d', rf: '#6b6560' }] };
    const west = L['Architecture Hall West']; L['Architecture Hall West'] = { ...west, g: 'icon_archfoot' };
  }

  // ---- shapes ----
  const rgb = (hex, v = 1) => { const c = SC.tint(hex); return [c.r * v, c.g * v, c.b * v]; }, O = [0, 0], sub = (a, b) => a.map((v, i) => v - b[i]);
  const facing = (a, b, c) => { const u = sub(b, a), v = sub(c, a), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = Math.hypot(...n) || 1, s = n[1] < 0 ? -1 : 1; return n.map((q) => (q / m) * s); };
  // A hipped roof over a box, eaves at height y. Ends given in `gable` stay upright.
  function hip(S, [x0, z0, x1, z1], y, rise, col, { over = 0.6 } = {}) {
    x0 -= over; z0 -= over; x1 += over; z1 += over; const long = x1 - x0 > z1 - z0, half = Math.min(x1 - x0, z1 - z0) / 2, a = long ? [x0 + half, y + rise, (z0 + z1) / 2] : [(x0 + x1) / 2, y + rise, z0 + half], b = long ? [x1 - half, y + rise, (z0 + z1) / 2] : [(x0 + x1) / 2, y + rise, z1 - half], c = rgb(col);
    const A = [x0, y, z0], B = [x1, y, z0], C = [x1, y, z1], D = [x0, y, z1], tri = (p, q, r) => S.tri(p, q, r, facing(p, q, r), O, O, O, c);
    if (long) { tri(A, B, b); tri(A, b, a); tri(D, C, b); tri(D, b, a); tri(A, D, a); tri(B, C, b); } else { tri(A, D, b); tri(A, b, a); tri(B, C, b); tri(B, b, a); tri(A, B, a); tri(D, C, b); }
    return [A, B, C, D, a, b];
  }

  // Lays the slates, which whiten with every other roof when it snows.
  function slates(S, base, scene) {
    const G = globalThis.THREE, m = S.mesh(SC.roofLight(new G.MeshLambertMaterial({ map: white(), vertexColors: true, side: G.DoubleSide }))), snow = SC.tint('#8d969c'), bare = SC.tint('#000000');
    m.onBeforeRender = () => m.material.emissive.copy(SC.snowed && SC.snowed.value ? snow : bare); m.position.y = base; m.castShadow = m.receiveShadow = true; scene.add(m);
  }

  // Love South: slate over three sides of the court, brown gravel behind the parapet, and the cupola standing on the north ridge.
  function love(k, base) {
    const { G, at, box, rod, scene } = k, S = new SC.Soup(), y = 17.4, up = 8.6;
    hip(S, [486.9, 875.2, 542.7, 885.2], y, up, SLATE); hip(S, [486.9, 875.2, 499.5, 911], y, up, SLATE); hip(S, [530.1, 875.2, 542.7, 911], y, up, SLATE);
    slates(S, base, scene);
    const W = '#f1eee4', D = '#dcd8cb', X = 514.6, Z = 879.2, p = [], put = (g, c, x, h, z, ...r) => p.push([g, c, at(x, h, z, ...r)]), oct = (a, b, h, c, y0) => { const g = new G.CylinderGeometry(b, a, h, 8, 1, false, PI / 8).toNonIndexed(); g.computeVertexNormals(); put(g, c, 0, y0 + h / 2, 0); };
    // Square foot with a rail of turned posts, a square room, then an eight-sided one with a tall louvre on each side.
    put(box(6.3, 6.4, 6.3), W, 0, 23.2, 0); put(box(6.9, 0.35, 6.9), D, 0, 26.4, 0); for (const s of [-1, 1]) { put(box(6.7, 0.14, 0.16), W, 0, 27.45, s * 3.25); put(box(0.16, 0.14, 6.7), W, s * 3.25, 27.45, 0); for (let i = 0; i < 13; i++) { put(box(0.12, 0.9, 0.12), W, (i - 6) * 0.53, 26.95, s * 3.25); put(box(0.12, 0.9, 0.12), W, s * 3.25, 26.95, (i - 6) * 0.53); } }
    oct(2.75, 2.7, 1.1, W, 26.5); oct(2.95, 2.95, 0.22, D, 27.6); oct(2.45, 2.4, 6.1, W, 27.8);
    for (let i = 0; i < 8; i++) { const a = (i * PI) / 4, q = 2.24, c = Math.cos(a), s = Math.sin(a); put(box(0.08, 3.9, 0.98), '#e6e2d6', c * q, 30.6, s * q, 0, -a, 0); put(box(0.1, 3.5, 0.72), '#56636a', c * (q + 0.02), 30.6, s * (q + 0.02), 0, -a, 0); for (let j = 0; j < 9; j++) put(box(0.07, 0.07, 0.74), '#cfd0c9', c * (q + 0.07), 29.05 + j * 0.39, s * (q + 0.07), 0, -a, 0); const b = a + PI / 8; put(box(0.24, 6, 0.3), D, Math.cos(b) * 2.43, 30.8, Math.sin(b) * 2.43, 0, -b, 0); }
    oct(2.6, 2.95, 0.4, D, 33.7); oct(3.05, 3.05, 0.25, W, 34.1); oct(2.6, 2.6, 0.5, W, 34.3);
    const N = 7; for (let i = 0; i < N; i++) { const a = (i / N) * 1.4, b = ((i + 1) / N) * 1.4; oct(Math.cos(a) * 2.75, Math.cos(b) * 2.75, (Math.sin(b) - Math.sin(a)) * 2.9, i % 2 ? '#8c3a31' : '#863529', 34.8 + Math.sin(a) * 2.9); }
    oct(0.62, 0.5, 0.7, W, 37.5); oct(0.34, 0.3, 0.5, D, 38.2); put(rod(0.03, 0.17, 5.4, 8), W, 0, 41.3, 0); put(new G.SphereGeometry(0.2, 8, 6), W, 0, 39, 0);
    k.add(p, X, Z, 0, base - k.land.height(X, Z));
  }

  // The old library: steep slate hips, copper-edged dormers, a pointed roof over the eight-sided bay, and tall chimneys.
  function library(k, base) {
    const { G, at, box, scene, land } = k, S = new SC.Soup(), X = 216.8, Z = 955, p = [], put = (g, c, x, h, z, ...r) => p.push([g, c, at(x - X, h, z - Z, ...r)]), H = 10.8;
    hip(S, [199, 946.9, 234.8, 961.5], H, 6.6, SLATE); hip(S, [207.6, 918.3, 225.8, 943], H, 5.2, SLATE); hip(S, [212.3, 938, 221.6, 954], H, 5, SLATE, { over: 0.3 });
    { const R = 6.3, y = 12.8, c = rgb(SLATE), top = [216.75, y + 6.6, 961]; for (let i = 0; i < 8; i++) { const v = (j) => { const a = (j * PI) / 4 + PI / 8; return [216.75 + Math.cos(a) * R, y, 961 + Math.sin(a) * R]; }, a = v(i), b = v(i + 1); S.tri(a, b, top, facing(a, b, top), O, O, O, c); } }
    slates(S, base, scene);
    // Upright brick fronts on the slope: two windows, a pointed gable with a copper edge, a slate roof running back.
    const dormer = (x, z, dir, w, h, tall, y) => { const c = Math.cos(dir), s = Math.sin(dir), P = (o, a) => [x + c * o - s * a, z + s * o + c * a], q = (geo, col, o, a, hh, tilt = 0) => { const [u, v] = P(o, a); p.push([geo, col, at(u - X, y + hh, v - Z, 0, -dir, 0).multiply(at(0, 0, 0, tilt, 0, 0))]); }, half = w / 2, len = Math.hypot(half + 0.25, tall), tilt = Math.atan2(tall, half + 0.25);
      q(box(3.4, h, w), RED, -1.7, 0, h / 2); const tri = new G.BufferGeometry(), v = [[0, 0, -half], [0, 0, half], [0, tall, 0], [-3.4, 0, -half], [-3.4, 0, half], [-3.4, tall, 0]]; tri.setAttribute('position', new G.Float32BufferAttribute([0, 1, 2].flatMap((i) => v[i]), 3)); tri.computeVertexNormals(); q(tri, RED, 0, 0, h);
      for (const e of [-1, 1]) { q(box(3.9, 0.12, len), '#5e6063', -1.8, (e * (half + 0.25)) / 2, h + tall / 2 + 0.06, e * tilt); q(box(0.34, 0.24, len + 0.15), COPPER, 0.12, (e * (half + 0.25)) / 2, h + tall / 2 + 0.05, e * tilt); q(box(0.12, h * 0.66, w * 0.27), '#d9d2c2', 0.02, e * w * 0.2, h * 0.52); q(box(0.14, h * 0.6, w * 0.22), '#27323a', 0.03, e * w * 0.2, h * 0.52); }
      q(box(0.3, 0.2, w + 0.3), COPPER, 0.08, 0, h - 0.05); q(new G.ConeGeometry(0.16, 1, 6), COPPER, 0.1, 0, h + tall + 0.55); };
    for (const x of [205.7, 228]) { dormer(x, 961.2, PI / 2, 2.5, 2.2, 2.3, H + 0.1); dormer(x, 947.2, -PI / 2, 2.5, 2.2, 2.3, H + 0.1); }
    dormer(234.5, 954.2, 0, 3, 2.4, 2.6, H + 0.1); for (const d of [PI / 4, PI / 2, (3 * PI) / 4]) dormer(216.75 + Math.cos(d) * 5.5, 961 + Math.sin(d) * 5.5, d, d === PI / 2 ? 3.4 : 2.8, 1.9, 2.7, 12.9);
    for (const [x, z, w] of [[211.6, 944.6, 1.5], [222.5, 943.4, 1.2], [203, 954.2, 1.3]]) { put(box(w, 8.4, w * 0.8), '#7c3b2c', x, 14.6, z); put(box(w + 0.35, 0.35, w * 0.8 + 0.35), '#93503e', x, 18.4, z); put(box(w + 0.2, 0.4, w * 0.8 + 0.2), '#7c3b2c', x, 18.8, z); }
    // Copper along the ridges and over the skylight's frame.
    put(box(21.2, 0.16, 0.3), COPPER, 216.8, H + 6.66, 954.2); put(box(0.3, 0.16, 6), COPPER, 216.7, H + 5.26, 930.6);
    k.add(p, X, Z, 0, base - land.height(X, Z));
  }

  // The brick lintel over the link's door, on two blue-grey posts.
  function doorway(k, base) {
    const { at, box, rod, land } = k, x = 197.3, z = 967.3, up = land.height(x, z), p = POSTS.map(([a]) => [rod(0.16, 0.16, 3, 12), '#64788a', at(a - x, 1.5, 0)]);
    p.push([box(4.1, 1.15, 0.5), '#6d4a3d', at(0, 3.45, 0)], [box(4.1, 0.1, 3.4), '#59606a', at(0, 4.05, -1.4)], [box(2.6, 2.5, 0.08), '#27312f', at(0.1, 1.25, -2.55)]); for (const e of [-1.2, 0.1, 1.4]) p.push([box(0.08, 2.5, 0.12), '#8b8f8c', at(e, 1.25, -2.5)]); k.add(p, x, z);
    k.panel((c, w, h) => { c.fillStyle = '#6d4a3d'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 13) { c.fillStyle = 'rgba(150,118,104,.55)'; c.fillRect(0, y, w, 2); } c.fillStyle = '#cdbfae'; c.font = '600 44px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ARCHITECTURE', w / 2, h * 0.3); c.fillText('HALL', w / 2, h * 0.72); }, 512, 146, 4, 1.14, x, z + 0.26, 3.45, PI / 2);
  }

  // ---- the mammoth ----
  // Smooth noise, and a tube of bronze skin through points [forward, up, side, half height, half width], roughened as it is made.
  const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); }, noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
  function skin(M, P, rings, n, rough) {
    const G = globalThis.THREE, V = (p) => new G.Vector3(p[0], p[1], p[2]), path = new G.CatmullRomCurve3(P.map(V), false, 'centripetal'), start = M.p.length / 3, at = (t, c) => { const f = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), g = f - i, s = g * g * (3 - 2 * g), q = (j) => P[j][c] === undefined ? P[j][3] : P[j][c]; return q(i) * (1 - s) + q(i + 1) * s; };
    let run = 0, last = null;
    for (let r = 0; r <= rings; r++) {
      const t = r / rings, c = path.getPoint(t), d = path.getTangent(t), s = new G.Vector3(0, 0, 1).addScaledVector(d, -d.z).normalize(), u = new G.Vector3().crossVectors(s, d); if (last) run += c.distanceTo(last); last = c;
      for (let j = 0; j < n; j++) { const q = (j / n) * 2 * PI, a = at(t, 3), b = at(t, 4), [push, shade] = rough ? rough(run, q, t, (a + b) / 2) : [0, 1], e = Math.cos(q) * (a + push), z = Math.sin(q) * (b + push); M.p.push(c.x + u.x * e + s.x * z, c.y + u.y * e + s.y * z, c.z + u.z * e + s.z * z); M.c.push(...rgb('#4f4338', shade)); if (r) { const k = (j + 1) % n, m = start + (r - 1) * n, o = m + n; M.i.push(m + j, o + j, m + k, m + k, o + j, o + k); } }
    }
    for (const [o, t] of [[start, 0], [start + rings * n, 1]]) { const c = path.getPoint(t), v = M.p.length / 3; M.p.push(c.x, c.y, c.z); M.c.push(...rgb('#5b4c3f', 0.7)); for (let j = 0; j < n; j++) M.i.push(v, o + j, o + ((j + 1) % n)); }
  }
  function mammoth(m, { scene, land }) {
    const G = globalThis.THREE, M = { p: [], c: [], i: [] }, U = 1.6;
    // Hair hangs down the flanks in locks, thicker low on the body; hide on the legs and trunk is creased crosswise.
    const hair = (deep, fine) => (s, q, t, r) => { const low = 0.45 + 0.55 * (0.5 - Math.cos(q) / 2), w = noise(s * 1.7 + 9, q * 1.3) * 1.6, a = noise(s * fine + w * 2.2, q * r * 1.4 + 5), b = noise(s * fine * 2.3 + w * 3, q * r * 2.6 + 40), v = 1 - Math.abs(a * 2 - 1), h = v * 0.68 + b * 0.32; return [(h - 0.55) * deep * low * Math.min(1, t * 9, (1 - t) * 9), 0.22 + h * 1.35]; };
    const crease = (deep, fine) => (s, q) => { const a = noise(s * fine + noise(q * 2, s * 2) * 1.6, q * 1.1 + 3), b = noise(s * 3, q * 5 + 11), v = 1 - Math.abs(a * 2 - 1), h = v * 0.6 + b * 0.4; return [(h - 0.5) * deep, 0.62 + h * 0.62]; };
    const up = (P) => P.map(([x, y, ...r]) => [x, y + U, ...r]);
    skin(M, up([[-2.35, 1.85, 0, 0.12], [-2.2, 1.95, 0, 0.5, 0.44], [-1.8, 2.05, 0, 0.82, 0.74], [-1.15, 2.2, 0, 0.98, 0.93], [-0.4, 2.45, 0, 1.1, 1.02], [0.3, 2.8, 0, 1.24, 1.04], [0.85, 3.15, 0, 1.2, 0.94], [1.25, 3.5, 0, 0.98, 0.78], [1.5, 3.75, 0, 0.6, 0.55]]), 66, 40, hair(0.2, 6));
    // Head thrown back: high dome, brow, then the trunk straight up with its tip curled forward.
    skin(M, up([[0.8, 3.75, 0, 0.35], [1.02, 3.86, 0, 0.72, 0.62], [1.4, 4, 0, 0.84, 0.7], [1.8, 4.08, 0, 0.72, 0.62], [2.1, 4.12, 0, 0.52, 0.48], [2.3, 4.15, 0, 0.36, 0.36]]), 30, 32, hair(0.22, 7));
    skin(M, up([[1.95, 3.95, 0, 0.4, 0.42], [2.3, 4.02, 0, 0.36, 0.38], [2.6, 4.2, 0, 0.31, 0.33], [2.76, 4.55, 0, 0.27, 0.29], [2.76, 4.95, 0, 0.23, 0.25], [2.72, 5.3, 0, 0.19, 0.21], [2.84, 5.58, 0, 0.16, 0.18], [3.08, 5.68, 0, 0.15, 0.17], [3.24, 5.62, 0, 0.09, 0.12]]), 40, 13, crease(0.035, 9));
    skin(M, up([[1.4, 3.45, 0, 0.34, 0.3], [1.85, 3.42, 0, 0.27, 0.24], [2.2, 3.52, 0, 0.17, 0.16], [2.42, 3.66, 0, 0.07, 0.08]]), 18, 16, hair(0.08, 8));
    for (const s of [-1, 1]) {
      // Tusks sweep out and up, then curl back over the head until they nearly meet.
      skin(M, up([[2.05, 3.8, s * 0.3, 0.15], [2.4, 3.68, s * 0.46, 0.15], [2.78, 3.78, s * 0.86, 0.145], [2.98, 4.18, s * 1.24, 0.14], [2.98, 4.75, s * 1.44, 0.13], [2.86, 5.3, s * 1.36, 0.12], [2.7, 5.72, s * 1.08, 0.105], [2.56, 5.94, s * 0.7, 0.085], [2.5, 5.95, s * 0.36, 0.055], [2.5, 5.9, s * 0.24, 0.02]]), 34, 8, (q, a, t) => [0, 1.25 - t * 0.15]);
      skin(M, up([[1.38, 4.15, s * 0.66, 0.1, 0.05], [1.32, 3.98, s * 0.9, 0.26, 0.09], [1.26, 3.68, s * 1, 0.33, 0.09], [1.24, 3.34, s * 0.97, 0.24, 0.07], [1.26, 3.12, s * 0.92, 0.06, 0.04]]).map((q) => [q[0], q[1], q[2], q[4], q[3]]), 14, 14, crease(0.03, 9));
    }
    const leg = (P) => skin(M, up(P), 26, 18, crease(0.055, 7));
    leg([[-1.55, 2, 0.42, 0.66, 0.5], [-1.62, 1.45, 0.5, 0.5, 0.42], [-1.72, 0.95, 0.52, 0.31, 0.31], [-1.74, 0.55, 0.52, 0.28, 0.28], [-1.66, 0.2, 0.52, 0.33, 0.31], [-1.62, 0, 0.52, 0.37, 0.34]]); leg([[-1.4, 2, -0.42, 0.66, 0.5], [-1.2, 1.45, -0.5, 0.5, 0.42], [-1.18, 0.95, -0.52, 0.31, 0.31], [-1.16, 0.55, -0.52, 0.28, 0.28], [-1.08, 0.2, -0.52, 0.33, 0.31], [-1.04, 0, -0.52, 0.37, 0.34]]);
    // One foreleg is planted. The other swings up and across in front of it, bent at the wrist.
    leg([[0.62, 2.55, -0.42, 0.62, 0.46], [0.78, 1.9, -0.48, 0.44, 0.4], [0.9, 1.2, -0.46, 0.32, 0.32], [0.94, 0.6, -0.44, 0.27, 0.28], [1.02, 0.2, -0.44, 0.32, 0.32], [1.06, 0, -0.44, 0.38, 0.36]]); leg([[0.75, 2.6, 0.5, 0.62, 0.44], [1.2, 2.1, 0.5, 0.44, 0.38], [1.62, 1.55, 0.3, 0.33, 0.32], [1.95, 1.05, 0.02, 0.27, 0.27], [2.16, 0.62, -0.18, 0.25, 0.26], [2.36, 0.42, -0.28, 0.27, 0.29], [2.5, 0.34, -0.33, 0.2, 0.26]]);
    for (const [x, z] of [[-1.62, 0.52], [-1.04, -0.52], [1.06, -0.44]]) for (const o of [-0.55, 0, 0.55]) skin(M, up([[x + Math.cos(o) * 0.27, 0.05, z + Math.sin(o) * 0.27, 0.07, 0.09], [x + Math.cos(o) * 0.4, 0.08, z + Math.sin(o) * 0.38, 0.06, 0.08]]), 2, 7);
    skin(M, up([[-2.25, 2.4, 0, 0.1], [-2.5, 2.1, 0, 0.075], [-2.56, 1.6, 0, 0.055], [-2.5, 1.2, 0, 0.09], [-2.48, 0.95, 0, 0.03]]), 18, 8);
    // Locks that hang free: under the belly and chin, down the chest and over the shoulder, each a bent wisp.
    const r = SC.rng(8), lock = (x, y, z, len, lean) => { const w = 0.05 + r() * 0.035; skin(M, up([[x, y, z, w * 1.6, w], [x - lean * 0.4, y - len * 0.5, z * 1.02, w * 1.2, w * 0.8], [x - lean, y - len, z * 0.98, 0.008]]), 3, 4, () => [0, 0.55 + r() * 0.5]); };
    for (let i = 0; i < 90; i++) { const t = r(), s = r() < 0.5 ? -1 : 1, a = 0.25 + r() * 0.6; lock(-1.5 + t * 2.7, 1.32 + t * t * 0.85 + (1 - a) * 0.12, s * a * 0.9, 0.22 + r() * 0.3, 0.05 + r() * 0.14); }
    for (let i = 0; i < 34; i++) { const a = (r() - 0.5) * 2; lock(1.45 + r() * 0.45, 3.32 - r() * 0.25, a * 0.3, 0.3 + r() * 0.35, 0.16); } for (let i = 0; i < 40; i++) { const a = (r() - 0.5) * 2; lock(1.3 + r() * 0.5 - Math.abs(a) * 0.3, 4.86 - Math.abs(a) * 0.42 - r() * 0.12, a * 0.52, 0.16 + r() * 0.16, 0.28); }
    // Matted locks lying down the shoulders and flanks: [forward, middle height, half height, half width] of the body they lie on.
    const B = [[-1.8, 2.05, 0.82, 0.74], [-1.15, 2.2, 0.98, 0.93], [-0.4, 2.45, 1.1, 1.02], [0.3, 2.8, 1.24, 1.04], [0.85, 3.15, 1.2, 0.94]];
    for (let i = 0; i < 170; i++) { const v = r() * 3.99, j = Math.floor(v), f = v - j, [x, y, h, w] = B[j].map((q, c) => q + (B[j + 1][c] - q) * f), s = i % 2 ? 1 : -1, a = 0.35 + r() * 1.35, da = 0.3 + r() * 0.22, on = (t, o) => [x - (t - a) * 0.35, y + Math.cos(t) * h * o, s * Math.sin(t) * w * o]; skin(M, up([[...on(a, 0.97), 0.03, 0.05], [...on(a + da * 0.5, 1.045), 0.045, 0.075], [...on(a + da, 1.05), 0.008]]), 3, 4, () => [0, 0.5 + r() * 0.75]); }
    const g = new G.BufferGeometry(); g.setAttribute('position', new G.Float32BufferAttribute(M.p, 3)); g.setAttribute('color', new G.Float32BufferAttribute(M.c, 3)); g.setIndex(M.i); g.computeVertexNormals();
    const y = land.height(m.x, m.y), place = (q) => { q.position.set(m.x, y, m.y); q.rotation.y = PI / 2; q.castShadow = q.receiveShadow = true; scene.add(q); }; place(new G.Mesh(g, new G.MeshPhongMaterial({ vertexColors: true, side: G.DoubleSide, specular: 0x6a5e50, shininess: 34 })));
    place(new G.Mesh(SC.fuse(plinth(G)), new G.MeshLambertMaterial({ vertexColors: true, side: G.DoubleSide })));
  }
  // Sloping blocks of coursed stone under a flat cap, each stone a shade off the next, on a dark granite foot.
  function block(G, out, x, w, d, h, foot = 0.3) {
    const A = SC.at, box = (a, b, c) => new G.BoxGeometry(a, b, c), n = Math.round((h - foot - 0.2) / 0.2), rh = (h - foot - 0.2) / n, tones = ['#b8a688', '#ab9a7e', '#c2b194', '#a89a82', '#bba98a', '#b3a183']; out.push([box(w * 0.93, foot, d * 0.93), '#5a5450', A(x, foot / 2 - 0.05, 0)], [box(w * 0.84, h - 0.25, d * 0.84), '#7d705c', A(x, h / 2 - 0.05, 0)], [box(w * 0.92, 0.2, d * 0.92), '#c4b69b', A(x, h - 0.1, 0)]);
    for (let j = 0; j < n; j++) { const f = 1 - 0.15 * ((j + 0.5) / n), a = w * f, b = d * f, y = foot + (j + 0.5) * rh; for (const [L, D, side] of [[a, b, 0], [b, a, 1]]) { const m = Math.max(2, Math.round(L / 0.62)), cuts = [0, ...Array.from({ length: m - 1 }, (_, i) => (i + 1 + (j % 2 ? 0.25 : -0.2)) / m), 1]; for (let i = 1; i < cuts.length; i++) { const c = (cuts[i] + cuts[i - 1]) / 2 - 0.5, l = (cuts[i] - cuts[i - 1]) * L - 0.014, t = tones[Math.floor(hash(j * 5 + i, x * 3 + side) * 6)]; out.push([side ? box(D - 0.004, rh - 0.014, l) : box(l, rh - 0.014, D), t, side ? A(x, y, c * L) : A(x + c * L, y, 0)]); } } }
  }
  function plinth(G) { const p = [], U = 1.6; block(G, p, -1.5, 1.95, 2.4, U); block(G, p, 1.25, 1.75, 2.5, U); p.push([new G.BoxGeometry(1.3, U - 0.16, 2.02), '#4c4641', SC.at(-0.08, U / 2 - 0.1, 0)], [new G.BoxGeometry(1.2, 0.18, 1.8), '#c4b69b', SC.at(-0.08, U - 0.11, 0)], [new G.BoxGeometry(0.5, 0.42, 0.03), '#3a2f24', SC.at(-1.5, 0.95, 1.12, -0.09)]); return p; }

  function morrill(k) {
    const { G, at, box, rod, land } = k, p = []; block(G, p, 0, 1.25, 1.25, 1.45); k.add(p, ...FLAG);
    for (const [x, y, d] of BENCHES) k.add([[box(1.5, 0.26, 0.85), '#bcae93', at(0, 0.46, 0)], [box(1.05, 0.36, 0.6), '#2f2b2a', at(0, 0.16, 0)]], x, y, d);
    // The lantern that hangs over the steps, and black rails down them.
    const x = 577, y = 644.2, h = SC.baseOf(k)(k.map.buildings.find((b) => b.n === 'Morrill Hall')) - land.height(x, y); k.add([[rod(0.02, 0.02, 4.2, 5), '#25272a', at(0, 12, 0)], [rod(0.5, 0.36, 0.95, 6), '#2b2d30', at(0, 9.6, 0)], [rod(0.44, 0.3, 0.75, 6), '#ece2c4', at(0, 9.55, 0, 0, 0.52, 0)], [new G.ConeGeometry(0.56, 0.42, 6), '#25272a', at(0, 10.25, 0)]], x, y, 0, h);
  }

  let blank = null; const white = () => (blank = blank || SC.canvasTexture(2, 2, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 2, 2); }));
  // Deep coloured glass: what shows through it keeps its own colour, and what it mirrors is stained the same.
  function stained(map, tint, dim, clear) {
    const G = globalThis.THREE, U = SC.skyLight, m = new G.MeshPhongMaterial({ map, vertexColors: true, shininess: 260, specular: 0x334455 }), extra = { skyTop: U.top, skyLow: U.low, stain: { value: new G.Color(...tint) } };
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, extra); s.vertexShader = 'varying vec3 gPos,gNor;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ngPos=(modelMatrix*vec4(position,1.)).xyz;gNor=mat3(modelMatrix)*normal;');
      s.fragmentShader = `varying vec3 gPos,gNor;uniform vec3 skyTop,skyLow,stain;
        float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
        ` + s.fragmentShader.replace('#include <envmap_fragment>', `
        { vec3 eye=normalize(cameraPosition-gPos),gn=normalize(gNor);vec2 pane=floor(vec2(dot(gPos,vec3(gn.z,0.,-gn.x))/1.7,gPos.y/1.35));gn=normalize(gn+(vec3(gh(pane),gh(pane+7.),gh(pane+13.))-.5)*.02);
          vec3 r=reflect(-eye,gn),low=pow(skyLow,vec3(2.2)),high=pow(skyTop,vec3(2.2)),sky=mix(low,high,smoothstep(.0,.55,r.y));sky*=1.-.45*(1.-smoothstep(.03,.12,r.y));float line=.05+.09*gh(floor(vec2(atan(r.x,r.z)*9.,1.)))+.03*gh(floor(vec2(atan(r.x,r.z)*31.,2.)));sky=mix(low*.13,sky,smoothstep(line-.02,line+.03,r.y));
          float f=.05+.95*pow(1.-max(dot(eye,gn),0.),5.),bar=smoothstep(.0,.02,diffuseColor.b);
          outgoingLight=outgoingLight*${clear.toFixed(2)}+sky*(stain*${dim.toFixed(2)}+f*.55)*(.92+.16*gh(pane+3.))*bar; }`); };
    m.customProgramCacheKey = () => `stained ${dim} ${clear}`; return m;
  }
  function hawks(k) {
    const pic = (w, h, draw) => SC.canvasTexture(w, h, draw), rect = SC.WALL.rect;
    const box = pic(256, 256, (c) => { rect(c, '#0f3764', 0, 0, 256, 256); rect(c, '#0b2550', 0, 0, 256, 5); rect(c, '#0b2550', 0, 0, 5, 256); });
    // The prism shows its floors: a dark slab edge, rows of light under it, and rooms going back into shade.
    const prism = pic(256, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#0f2b3a'); g.addColorStop(0.2, '#235466'); g.addColorStop(0.8, '#2f6a7c'); g.addColorStop(1, '#173a49'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); rect(c, '#0c1d28', 0, 18, 256, 22); for (const x of [20, 150]) rect(c, '#bfe2e2', x, 52, 86, 3); rect(c, '#1c4656', 40, 150, 70, 80); rect(c, '#214f60', 168, 120, 50, 110); for (const x of [0, 128]) rect(c, '#14222b', x, 0, 4, 256); for (const y of [0, 128]) rect(c, '#14222b', 0, y, 256, 4); });
    const swap = { hawk_box: stained(box, [0.06, 0.26, 0.5], 0.5, 0.5), hawk_prism: stained(prism, [0.12, 0.38, 0.44], 0.28, 0.62) }, names = Object.keys(swap);
    const pictures = SC.iconGlass || {}; k.scene.traverse((o) => { const n = o.isMesh && o.material && names.find((q) => pictures[q] && o.material.map === pictures[q]); if (n) o.material = swap[n]; });
  }

  function build(k) {
    const base = SC.baseOf(k), by = (n) => k.map.buildings.filter((b) => b.n === n), south = by(LIB).find((b) => SC.bounds(b.o)[1] > 860);
    love(k, base(south)); library(k, base(oldLibrary(k.map))); doorway(k, base(by(LINK)[0])); morrill(k); hawks(k);
  }
  SC.area({ map: 'city', change, looks() { looks(); const was = SC.marksToday; SC.marksToday = (o) => ({ ...was(o), mammoth: (m) => mammoth(m, o) }); const paint = SC.facadeTexture; SC.iconGlass = {}; SC.facadeTexture = (n) => { const t = paint(n); if (n === 'hawk_box' || n === 'hawk_prism') SC.iconGlass[n] = t; return t; }; }, build });
})((globalThis.SC = globalThis.SC || {}));
