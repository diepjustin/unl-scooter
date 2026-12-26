// The way through the building site at Memorial Stadium: what stands beside it, who works there, the open gates, the signs that show
// people through, and the covered way out under the north-east corner. The ground itself is in area-stadium-ground.js.
(function (SC) {
  'use strict';
  const { FY, HALF, HIGH, PASS, GATES, ROADS, ACROSS, U, N, spot, toLine } = SC.STADIUM, PI = Math.PI, OUT = 2.8; // OUT: half the width of the covered way, walls included
  // What stands about on the site, for the drawing and for the bumps. Mats: x, y, how many. Boxes and piles: x, y, turn.
  const MATS = [[262, 562, 3], [268, 566, 4], [270, 571, 2], [277, 569, 3], [241, 571, 4], [238, 576, 4], [246, 577, 2], [232, 580, 3], [259.5, 624, 4], [264.5, 624.4, 4], [236, 541, 2], [284, 545, 3]];
  const BOXES = Array.from({ length: 24 }, (_, i) => [229 + ((i * 7.3) % 16), 546 + ((i * 4.7) % 16), i * 1.9]), PILES = Array.from({ length: 14 }, (_, i) => [216 + i * 5.1, 730.2 + ((i * 7) % 5) * 0.45, i * 0.8]);
  const DIGGERS = [[232, 723.6, -0.25, { s: 1.15, turn: 0.1 }], [249, 724.6, 0.08, { s: 1.15, reach: 1.12 }], [268, 723.4, -0.2, { s: 1.15, turn: -0.15, reach: 1.08 }], [285, 725, 0.25, { s: 1.1, col: '#5f6d74' }], [166, 688, 2.3, { s: 1.1, col: '#e3b02a' }], [176, 697, -2.7, { s: 1.1, turn: 0.3 }], [153, 704, 1.2, { s: 1, reach: 0.95 }], [317, 672, -2.4, { s: 1, col: '#565b5e' }]];
  const LOADERS = [[190, 728, 0.5], [160, 716, 1.3]], DOZER = [297.5, 725.6, 0.2], TRAILER = [213, 723.4, 0.32], DUMP = [201.6, 727.6, 0.36], FORK = [252, 545, -2.4];
  const CONTAINERS = [[242, 731, 0.1, '#c9cccb', 6], [152, 672, 1.57, '#a63a30', 6], [152, 680, 1.57, '#a63a30', 6], [153, 663, 1.57, '#8f979b', 6], [328, 691, 0.5, '#d9dbd9', 6], [296, 731.6, 0, '#3f6f9c', 6]];
  const MASTS = [[222, 731, -1.2], [276, 731.6, -1.6], [172, 712, -0.6], [312, 712, -2.2], [240, 648, -1.5], [150, 652, -0.4]];
  Object.assign(SC.STADIUM, { MATS, BOXES, PILES, DIGGERS, LOADERS, DOZER, CONTAINERS, MASTS });
  // Concrete barriers keep everybody off the rubble of the west side.
  const BAR = [[224.7, 527.7], [224.7, 647.5], [217.5, 656.6], [201, 664.6]];

  // A crew mends a pipe on the haul road. They take its left half, seen from T Street: a along the road, b to the right of its middle.
  const JOB = { x: 222, y: 689, dir: Math.atan2(-16, 14) }, RING = [[-6.6, -3.4], [-4.4, -0.3], [4.4, -0.3], [6.6, -3.4]], job = (a, b) => [JOB.x + a * Math.cos(JOB.dir) - b * Math.sin(JOB.dir), JOB.y + a * Math.sin(JOB.dir) + b * Math.cos(JOB.dir)];
  const along = (p, step, from, fn) => { let d = -from; for (let i = 1; i < p.length; i++) { const [a, c] = [p[i - 1], p[i]], L = Math.hypot(c[0] - a[0], c[1] - a[1]), u = [(c[0] - a[0]) / L, (c[1] - a[1]) / L]; for (; d < L; d += step) if (d >= 0) fn(a[0] + u[0] * d, a[1] + u[1] * d, u); d -= L; } };
  // Orange barrels stand along both roads and cones across the field, clear of every other lane.
  const lined = (p, step, from, wide) => { const list = []; along(p, step, from, (x, y, u) => { for (const s of [-1, 1]) { const q = [x - u[1] * wide * s, y + u[0] * wide * s]; if ([...ROADS, ACROSS].every((r) => toLine(r, ...q) > wide - 0.4) && GATES.every((g) => toLine(g, ...q) > 3) && toLine(RING.map((r) => job(...r)), ...q) > 1.5 && Math.hypot(q[0] - JOB.x, q[1] - JOB.y) > 3) list.push(q); } }); return list; };
  const BARRELS = ROADS.flatMap((p, i) => lined(p, 10.5, i ? 16 : 9, 3.7)), CONES = lined(ACROSS, 8, 6, 3.4), FENCED = []; for (let i = 1; i < RING.length; i++) { const [p, q] = [job(...RING[i - 1]), job(...RING[i])], n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.3); for (let j = i > 1 ? 1 : 0; j <= n; j++) FENCED.push([p[0] + ((q[0] - p[0]) * j) / n, p[1] + ((q[1] - p[1]) * j) / n]); }
  Object.assign(SC.STADIUM, { BARRELS, CONES, job });

  // The crew: x, y, which way they face, pose, helmet, arms, build.
  const WHITE = '#e8e6de', YEL = '#e3b22c', BLUE = '#3f6f9c', CREW = [
    [173.4, 731.6, PI / 2, 'stand', YEL, 'clasp', 0.85], [207.4, 709.8, 0.4, 'stand', WHITE, 'cross', 0.1], [208.8, 710.4, 3.5, 'stand', YEL, '', 0.14], [240.6, 672.6, 2.6, 'stand', WHITE, '', 0.8],
    [...job(0.3, -1.05), JOB.dir - PI / 2, 'aid', YEL, '', 0.1], [...job(2.6, -2.9), JOB.dir + 2.3, 'stand', BLUE, 'cross', 0.12], [...job(-2.4, -2.8), JOB.dir + 1, 'stand', WHITE, 'clasp', 0.82],
    [247.6, 597, 0.3, 'stand', WHITE, '', 0.1], [249, 597.6, 3.4, 'stand', YEL, 'cross', 0.84], [293.3, 530.6, 2.6, 'stand', YEL, 'clasp', 0.1], [341.2, 672.4, 0.7, 'stand', BLUE, 'cross', 0.12], [258, 717.6, -1.4, 'stand', YEL, '', 0.1], [224.6, 716.4, -0.9, 'stand', WHITE, 'cross', 0.8]];
  // What they call out when somebody clips a barrel, a barrier or the fence.
  const SAY = ['“Stay between the barrels, please.”', '“You can go through. You can’t go everywhere.”', '“Trucks have the right of way in here. They’re trucks.”', '“That was a good barrel.”', '“No, you can’t drive the digger.”', '“The way out is under the north-east corner.”', '“Look up once in a while. Then look down again.”', '“If you find a red glove, it’s mine.”'];

  const LEAVES = [[[171.4, 734.6], [170.3, 728.9]], [[183.4, 734.6], [184.5, 728.9]], [[340.5, 678.7], [337.6, 681.5]], [[346.7, 672.5], [349.6, 669.6]]];
  // Signs on two posts: x, y, which way it faces, and on each line the words and an arrow, l or r.
  const SIGNS = [[237.6, 676.6, 2.55, [['FIELD', 'l'], ['EAST GATE', 'r']]], [239.4, 677.4, 0.1, [['T STREET', 'l'], ['FIELD', 'r']]], [245.4, 630, PI / 2, [['OSBORNE', 'r']]], [255.4, 629, -PI / 2, [['WAY OUT', 'l']]], [204.6, 701.4, 2.5, [['WATCH FOR', ''], ['TRUCKS', '']]], [309.5, 681.6, 0, [['FIELD', ''], ['STRAIGHT ON', '']]]];

  SC.area({ map: 'city', change(map, t) {
    const line = (x, y, dir, a, b, r) => t.solidLine([x + Math.cos(dir) * a, y + Math.sin(dir) * a], [x + Math.cos(dir) * b, y + Math.sin(dir) * b], r);
    for (let i = 1; i < BAR.length; i++) t.solidLine(BAR[i - 1], BAR[i], 0.35);
    for (const [x, y, d, { s, turn = 0, reach = 1 }] of DIGGERS) { t.solid(x, y, 1.9 * s); line(x, y, d + turn, -2.4 * s, 0, 1.25 * s); t.solid(x + Math.cos(d + turn) * 4.1 * s * reach, y + Math.sin(d + turn) * 4.1 * s * reach, 0.9); }
    for (const q of LOADERS) line(...q, -1.9, 3.4, 1.3); line(...DOZER, -0.7, 2, 1.5); line(...TRAILER, -6.2, 9, 1.35); line(...DUMP, -3.2, 3.2, 1.25); line(...FORK, -1.4, 3.4, 1.1);
    for (const [x, y, d] of CONTAINERS) line(x, y, d, -1.9, 1.9, 1.25); for (const [x, y] of MASTS) t.solid(x, y, 0.95); for (const [x, y] of PILES) t.solid(x, y, 1.2);
    for (const [x, y, n] of MATS) line(x, y, n * 0.08, -1, 1, 1.25); for (const [x, y] of BOXES) t.solid(x, y, 0.75);
    for (const [x, y] of BARRELS) t.solid(x, y, 0.3); for (const [x, y] of [...CONES, ...FENCED]) t.solid(x, y, 0.2); for (const [x, y] of SIGNS) t.solid(x, y, 0.35); t.solidLine(job(...RING[0]), job(...RING.at(-1)), 0.4); for (let i = 1; i < RING.length; i++) t.solidLine(job(...RING[i - 1]), job(...RING[i]), 0.25);
    // Heaps of broken concrete: the middle of each is too rough to ride over.
    t.solidLine([255.5, 678.1], [268.5, 681.9], 2.2); t.solidLine([263, 656.4], [289, 657.7], 1.8); t.solidLine([312, 664.6], [330, 672], 1.4); t.solidLine([222, 656.8], [233, 653.6], 1.6);
    // The gates, swung open: the long ones into the site, the short ones back along the fence.
    for (const [a, c] of LEAVES) t.solidLine(a, c, 0.2);
    for (const [x, y, , pose] of CREW) if (pose === 'stand') t.solid(x, y, 0.25);
    SC.still.city.push(...CREW.map(([x, y, dir, pose, cap, arms, form]) => [x, y, dir, pose, { phone: false, traits: { type: 'crew', form, top: 'long', legs: 'jeans', hat: 'helmet', cap, hair: 'crop', print: 10, bag: '', ...(arms && { arms }) } }]));
    (map.crews = map.crews || []).push({ near: SC.STADIUM.inside, lines: SAY });
  } });

  // Cuts the opening of the covered way out of a stand: whatever part of a slope is over it and lower than its roof goes.
  SC.stadiumCarve = function (s, over, a, b, c, d, n, uv, col) {
    if (Math.max(c[0], d[0]) < 290) return s.quad(a, b, c, d, n, uv, col); const top = FY + HIGH + over, side = (p) => (p[0] - PASS.a[0]) * N[0] + (p[2] - PASS.a[1]) * N[1];
    const keep = (q, f) => q.flatMap((p, i) => { const o = q[(i + 1) % q.length], u = f(p), v = f(o), out = u >= 0 ? [p] : []; if (u * v < 0) out.push(p.map((e, k) => e + ((o[k] - e) * u) / (u - v))); return out; });
    const all = [a, b, c, d].map((p, i) => [...p, ...uv[i]]).filter((p, i) => i !== 1 || Math.hypot(a[0] - b[0], a[2] - b[2]) > 0.1), low = keep(all, (p) => top - p[1]);
    for (const q of [keep(all, (p) => p[1] - top), keep(low, (p) => -OUT - side(p)), keep(low, (p) => side(p) - OUT)]) for (let i = 2; i < q.length; i++) s.tri(...[q[0], q[i - 1], q[i]].map((p) => p.slice(0, 3)), n, ...[q[0], q[i - 1], q[i]].map((p) => p.slice(3)), col);
  };

  // Drawn with the stadium's own tools, last of all.
  SC.stadiumWay = function (K) {
    const { k, G, land, skin, soup, R, hex, U4, ONE, slab, box, beam, frame, mix, mats, concrete, PALE, at, thing, board, lift, stand } = K, { floor } = land.site, P = () => soup('plain'), ORANGE = '#e8762a', STEEL = '#6f7577';
    const front = (s) => (-N[1] * s) / U[1], back = (s) => 48.59 - 0.0743 * s, p3 = (t, s, up = 0) => { const [x, y] = spot(t, s); return [x, floor(t, x, y) + up, y]; }; // where the covered way meets the field and the walk outside

    // The covered way: painted block walls with a pipe along them, a worn floor, and lamps that are always on.
    skin('waywall', 8, HIGH, 40, (c, w, H) => { concrete(c, '#a7a093', w, H, 99, 99); for (let y = 0, n = 0; y < H; y += 0.2, n++) { R(c, 'rgba(60,54,44,.22)', 0, y, w, 0.018); for (let x = (n % 2) * 0.2; x < w; x += 0.4) R(c, 'rgba(60,54,44,.18)', x, y, 0.015, 0.2); } R(c, '#8e2b34', 0, H - 1.15, w, 0.95); R(c, '#e6e2d6', 0, H - 1.22, w, 0.07); R(c, '#4a463e', 0, H - 0.2, w, 0.2); R(c, '#7b8083', 0, 0.42, w, 0.11); R(c, 'rgba(20,18,14,.4)', 0, 0.53, w, 0.05); for (const x of [1, 3.7, 6.3]) R(c, '#5d6264', x, 0.36, 0.1, 0.24);
      const g = c.createRadialGradient(w / 2, 0, 0.2, w / 2, 0.4, 4.4); g.addColorStop(0, 'rgba(255,226,166,.55)'); g.addColorStop(0.45, 'rgba(255,214,150,.12)'); g.addColorStop(1, 'rgba(18,16,14,.42)'); c.fillStyle = g; c.fillRect(0, 0, w, H); }, { dull: true, tile: true });
    skin('wayfloor', HALF * 2, 8, 32, (c, w, H) => { concrete(c, '#96918a', w, H, 99, 4); const r = SC.rng(21); for (let i = 0; i < 60; i++) R(c, r() < 0.6 ? 'rgba(60,46,32,.12)' : 'rgba(230,226,214,.1)', r() * w, r() * H, 0.1 + r() * 0.5, 0.3 + r() * 1.6); for (const x of [1.35, 3.1]) R(c, 'rgba(74,56,38,.2)', x, 0, 0.36, H); for (const x of [0.14, w - 0.24]) R(c, '#d3a52c', x, 0, 0.1, H); }, { dull: true, tile: true });
    mats.lamp = new G.MeshBasicMaterial({ vertexColors: true }); const cuts = (s) => { const [a, b] = [front(s), back(s)], q = [a]; for (let t = Math.floor(a / 2) * 2 + 2; t < b; t += 2) q.push(t); return [...q, b]; };
    for (const s of [-HALF, HALF]) { const q = cuts(s); if (s < 0) q.reverse(); for (let i = 1; i < q.length; i++) { const [a, b] = [q[i - 1], q[i]]; soup('waywall').quad(p3(a, s), p3(b, s), p3(b, s, HIGH), p3(a, s, HIGH), [-Math.sign(s) * N[0], 0, -Math.sign(s) * N[1]], [[a / 8, 0], [b / 8, 0], [b / 8, 1], [a / 8, 1]], ONE); } }
    for (let i = 0; i < 25; i++) for (let j = 0; j < 4; j++) { const e = (a, b, up) => { const s = -HALF + (HALF * b) / 2; return p3(front(s) + ((back(s) - front(s)) * a) / 25, s, up); }, uv = (p) => [((p[0] - PASS.a[0]) * N[0] + (p[2] - PASS.a[1]) * N[1] + HALF) / (HALF * 2), ((p[0] - PASS.a[0]) * U[0] + (p[2] - PASS.a[1]) * U[1]) / 8], q = [e(i, j, 0), e(i, j + 1, 0), e(i + 1, j + 1, 0), e(i + 1, j, 0)]; soup('wayfloor').quad(...q, [0, 1, 0], q.map(uv), ONE); if (!j) P().quad(e(i, 0, HIGH), e(i, 4, HIGH), e(i + 1, 4, HIGH), e(i + 1, 0, HIGH), [0, -1, 0], U4, hex(i % 4 === 1 ? '#8b8475' : '#5f5a50')); }
    for (let t = 4; t < 48; t += 8) { const q = [[-0.8, -0.13], [0.8, -0.13], [0.8, 0.13], [-0.8, 0.13]].map(([a, s]) => p3(t + a, s, HIGH - 0.12)); soup('lamp').quad(...q, [0, -1, 0], U4, hex('#fff2d2')); soup('lamp').quad(...[...q].reverse(), [0, -1, 0], U4, hex('#fff2d2')); beam(p3(t - 0.85, 0, HIGH - 0.05), p3(t + 0.85, 0, HIGH - 0.05), 0.34, 0.1, '#4b4d4c'); }
    for (const s of [-0.9, 1.1]) beam(p3(3, s, HIGH - 0.16), p3(47, s, HIGH - 0.16), 0.13, 0.13, s < 0 ? '#7b8083' : '#8e2b34');
    // Its mouth on the field: a concrete box through the first rows, with a rail on top.
    const roof = FY + HIGH + 0.35, wall = (s0, s1, t0, t1) => { const [a, b] = [spot(t0, s0), spot(t1, s0)]; slab(b, a, 0, s1 - s0, FY - 0.6, roof, '#a59c8a'); }; wall(-OUT, -HALF - 0.04, front(-HALF) + 0.1, 9); wall(HALF + 0.04, OUT, front(OUT), 9);
    P().quad([spot(front(-OUT), -OUT), spot(front(OUT), OUT), spot(9, OUT), spot(9, -OUT)].map(([x, y]) => [x, roof, y])[0], ...[spot(front(OUT), OUT), spot(9, OUT), spot(9, -OUT)].map(([x, y]) => [x, roof, y]), [0, 1, 0], U4, hex('#b7b0a1'));
    box(283.6, 526, 291.8, 527.2, FY + HIGH - 0.05, FY + HIGH + 0.85, PALE); box(283.6, 526, 284.5, 527.2, FY - 0.5, FY + HIGH, '#b7b0a1'); box(290.9, 526, 291.8, 527.2, FY - 0.5, FY + HIGH, '#b7b0a1');
    box(294.7, 525.1, 298.6, 526.2, FY - 0.6, FY + 2.7, '#b7b0a1'); // the corner between the two stands
    for (const y of [0.5, 1]) beam([283.8, roof + 0.5 + y, 526.7], [291.6, roof + 0.5 + y, 526.7], 0.05, 0.05, '#a9adae'); for (let i = 0; i < 6; i++) beam([283.8 + i * 1.56, roof + 0.4, 526.7], [283.8 + i * 1.56, roof + 1.5, 526.7], 0.05, 0.05, '#a9adae');
    // Its other end: a frame in the painted wall, with the wire gate folded back.
    { const a = spot(back(-HALF), -HALF), c = spot(back(HALF), HALF), { u, n } = frame(a, c), y = Math.min(land.height(...a), land.height(...c)), w = (p, d) => [p[0] + u[0] * d, p[1] + u[1] * d]; slab(w(a, -0.45), a, -0.3, 0.3, y - 0.4, y + 3.9, PALE); slab(c, w(c, 0.45), -0.3, 0.3, y - 0.4, y + 3.9, PALE); slab(w(a, -0.45), w(c, 0.45), -0.3, 0.32, y + 3.2, y + 3.95, PALE);
      const m = mix(a, c, 0.5); label('PATH TO FIELD AND T STREET', m[0] + n[0] * 0.35, m[1] + n[1] * 0.35, y + 3.58, 4, 0.5, Math.atan2(n[1], n[0])); wire(w(c, 0.5), [w(c, 0.5)[0] + n[0] * 1.6 + u[0] * 1.4, w(c, 0.5)[1] + n[1] * 1.6 + u[1] * 1.4], y, 2.6); }
    label('CLEARANCE 10 FT', 287.7, 527.24, FY + HIGH + 0.4, 3.4, 0.5, PI / 2);

    function label(text, x, z, y, w, h, dir) { k.panel((c, W, H) => { R(c, ORANGE, 0, 0, W, H); c.strokeStyle = '#191714'; c.lineWidth = 3; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#191714'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${Math.round(H * 0.62)}px Overpass, Arial`; c.fillText(text, W / 2, H * 0.54, W - 28); }, 512, Math.round((512 * h) / w), w, h, x, z, y - land.height(x, z), dir); }
    // A gate leaf of wire in a steel frame, from a to c, h high.
    function wire(a, c, y, h) { const { n, L } = frame(a, c); soup('mesh').quad([a[0], y + 0.12, a[1]], [c[0], y + 0.12, c[1]], [c[0], y + h, c[1]], [a[0], y + h, a[1]], [n[0], 0, n[1]], [[0, 0], [L / 0.6, 0], [L / 0.6, h / 0.6], [0, h / 0.6]], ONE); for (const e of [0.12, h / 2, h]) beam([a[0], y + e, a[1]], [c[0], y + e, c[1]], 0.05, 0.05, STEEL); for (const p of [a, c]) beam([p[0], y - 0.1, p[1]], [p[0], y + h + 0.05, p[1]], 0.06, 0.06, STEEL); }
    LEAVES.forEach(([a, c]) => wire(a, c, stand(...c) ?? land.height(...c), 2));

    // Barrels, cones and barriers.
    const barrel = [[k.rod(0.36, 0.38, 0.08, 10), '#26272a', at(0, 0.04, 0)], [k.rod(0.23, 0.29, 0.96, 12), '#dc6426', at(0, 0.56, 0)], ...[0.42, 0.74].map((y) => [k.rod(0.288 - y * 0.062, 0.3 - y * 0.062, 0.15, 12), '#eceade', at(0, y, 0)]), [k.box(0.3, 0.05, 0.06), '#26272a', at(0, 1.06, 0)]], cone = [[k.box(0.4, 0.04, 0.4), '#26272a', at(0, 0.02, 0)], [k.rod(0.035, 0.15, 0.86, 9), '#d8622a', at(0, 0.46, 0)], [k.rod(0.092, 0.112, 0.15, 9), '#eceade', at(0, 0.5, 0)]];
    BARRELS.forEach(([x, z], i) => thing(barrel, x, z, i * 1.3)); [...CONES, ...FENCED].forEach(([x, z], i) => thing(cone, x, z, i * 0.7));
    along(BAR, 3.05, 1.5, (x, z, u) => thing([[k.box(2.95, 0.3, 0.6), '#c9c6bd', at(0, 0.15, 0)], [k.box(2.95, 0.34, 0.4), '#d3d0c7', at(0, 0.44, 0)], [k.box(2.95, 0.3, 0.24), '#dedbd2', at(0, 0.72, 0)], [k.box(0.3, 0.1, 0.02), ORANGE, at(0, 0.72, 0.13)], [k.box(0.3, 0.1, 0.02), ORANGE, at(0, 0.72, -0.13)]], x, z, Math.atan2(u[1], u[0])));
    // Steel plates over the soft places, and timber where the trucks go down onto the field.
    for (const [x, z, d, n] of [[190.6, 716.4, -0.71, 2], [234, 672.8, -1.02, 2], [312, 686, 3.3, 2], [266, 689.2, 3.05, 2]]) for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 2.5, X = x + Math.cos(d) * o, Z = z + Math.sin(d) * o; sheet(X, Z, d, 1.22, 1.8, i % 2 ? '#6d645b' : '#7b6a59'); }
    // A flat thing that lies on the dirt and bends with it. half: half its length and half its width.
    function sheet(x, z, dir, half, wide, col) { const c = Math.cos(dir), s = Math.sin(dir), p = (a, b) => { const X = x + c * a - s * b, Z = z + s * a + c * b; return [X, (stand(X, Z) ?? land.height(X, Z)) + 0.035, Z]; }, n = 4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = -half + (2 * half * i) / n, b = -wide + (2 * wide * j) / n, u = (2 * half) / n, v = (2 * wide) / n; P().quad(p(a, b), p(a, b + v), p(a + u, b + v), p(a + u, b), [0, 1, 0], U4, hex(col)); } }
    for (let i = 0; i < 6; i++) thing([[k.box(0.95, 0.07, 4.6), i % 2 ? '#a98c62' : '#b99c70', at(0, 0.03, 0)]], 249.6, 640.4 - i, PI / 2 - 0.06);

    // The job on the road: an open trench with a pipe in it, the dirt that came out, new pipe, and a pump.
    const J = (parts, a, b, turn = 0) => thing(parts, ...job(a, b), JOB.dir + turn);
    J([[k.box(5.6, 0.03, 0.95), '#2a211a', at(0, 0.03, 0)], [k.rod(0.17, 0.17, 5.4, 10), '#3f6f9c', at(0, 0.08, 0, 0, 0, PI / 2)], [k.rod(0.23, 0.23, 0.26, 10), '#c9ccca', at(0.5, 0.09, 0, 0, 0, PI / 2)]], 0, -1.7); for (const [a, r] of [[-2, 1], [-0.4, 1.25], [1.2, 0.95]]) J([[new G.ConeGeometry(r, r * 0.72, 11), '#5f5140', at(0, r * 0.3, 0)]], a, -4.3, a);
    J([0, 1, 2].map((i) => [k.rod(0.17, 0.17, 4, 10), '#3f6f9c', at(0, 0.18 + (i > 1 ? 0.3 : 0), i > 1 ? 0 : i * 0.36 - 0.18, 0, 0, PI / 2)]), 5.4, -4.6, 0.2); J([[k.box(0.9, 0.5, 0.6), '#c4461f', at(0, 0.42, 0)], [k.box(1.1, 0.08, 0.7), '#2b2d2f', at(0, 0.12, 0)], [k.rod(0.05, 0.05, 0.4, 7), '#2b2d2f', at(0.3, 0.84, 0)]], -3.4, -2.9, 0.4);

    // Signs.
    for (const [x, z, dir, lines] of SIGNS) { const up = lift(x, z), h = lines.length * 0.42 + 0.12; thing([[k.box(0.05, h + 0.06, 1.86), '#4b4d4c', at(-0.035, 1.75, 0)], ...[-0.7, 0.7].map((q) => [k.box(0.07, 1.7 + h / 2, 0.07), '#8d9294', at(-0.09, (1.7 + h / 2) / 2, q)])], x, z, dir); arrows(lines, x + Math.cos(dir) * 0.01, z + Math.sin(dir) * 0.01, up + 1.75, 1.8, h, dir); }
    arrows([['PATH THROUGH', ''], ['THE STADIUM', 'l']], 187.4, 734.98, 1.45, 2.3, 1.05, PI / 2); arrows([['PATH THROUGH', ''], ['THE STADIUM', 'l']], 349.2, 670.95, 1.45, 2, 0.95, PI / 4); arrows([['OSBORNE', 'l'], ['WAY OUT', 'l']], 293.45, 527.05, FY - land.height(293.45, 527.05) + 1.45, 2, 0.95, PI / 2);
    function arrows(lines, x, z, y, w, h, dir) { k.panel((c, W, H) => { R(c, ORANGE, 0, 0, W, H); c.strokeStyle = c.fillStyle = '#191714'; c.lineWidth = 4; c.strokeRect(6, 6, W - 12, H - 12); const e = (H - 16) / lines.length; c.textBaseline = 'middle'; c.font = `800 ${Math.round(Math.min(e * 0.74, 52))}px Overpass, Arial`;
      lines.forEach(([text, way], i) => { const m = 8 + e * (i + 0.5), a = way ? 58 : 0, l = way === 'l'; c.textAlign = 'center'; c.fillText(text, W / 2 + (l ? a / 2 : -a / 2), m + 2, W - 36 - a); if (way) { const s = l ? -1 : 1, X = l ? 16 : W - 16; c.beginPath(); for (const [q, r] of [[0, 0], [-0.55, -0.5], [-0.55, -0.18], [-1.25, -0.18], [-1.25, 0.18], [-0.55, 0.18], [-0.55, 0.5]]) c.lineTo(X + q * s * 38, m + r * 38); c.fill(); } }); }, 320, Math.round((320 * h) / w), w, h, x, z, y, dir); }
  };
})((globalThis.SC = globalThis.SC || {}));
