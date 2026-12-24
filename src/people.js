// People and their rides. The shapes are in people-parts.js; this file dresses and poses them.
// Each person or ride is one row of numbers, so a crowd costs a handful of draws however varied it is.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, bell = (v, w) => Math.exp(-(v * v) / (w * w)), { sin, cos, abs, min, max, PI, hypot, atan2, acos } = Math;
  const WIDE = 64, TALL = 288, rngOf = (v) => SC.rng(1 + (abs(Math.floor(v * 1e6)) % 99991)), some = (r, list) => { let v = r() * list.reduce((n, q) => n + q[1], 0); for (const [c, n] of list) if ((v -= n) < 0) return c; return list[0][0]; };

  // What people wear in early autumn on a game-day campus: plain red most of all, then black, grey, white and navy, in layers.
  const RED = '#8e1626', TOPS = [[RED, 18], ['#a01f2c', 9], ['#6f1a26', 4], ['#222326', 12], ['#3a3c41', 9], ['#8b8e92', 8], ['#9fa1a2', 6], ['#cfccc3', 13], ['#26324a', 7], ['#56604a', 4], ['#a98f72', 3], ['#8fa6bd', 4], ['#4b6b6a', 2], ['#7a5d78', 2], ['#c79a4a', 2], ['#b8918c', 2]];
  const INNERS = [['#cfccc3', 6], ['#26272a', 3], ['#8b8e92', 3], [RED, 3], ['#cfd3d6', 2]], JEANS = [['#5b7698', 4], ['#33445f', 5], ['#8aa0b8', 3], ['#27292d', 4], ['#4d5a6a', 2]], CHINO = [['#a8916f', 4], ['#4d5142', 2], ['#2c2e33', 4], ['#6b6e72', 2], ['#2d374b', 2]], SOFT = [['#1f2023', 6], ['#6f7276', 3], ['#2c3448', 2], ['#5a2730', 1]];
  const PACKS = [['#1f2023', 9], ['#2a3347', 4], ['#6f7276', 4], ['#8f1d2b', 2], ['#59614c', 2], ['#8a5f3a', 1], ['#5f7f8c', 1]], HATS = [[RED, 5], ['#e6e2d8', 3], ['#222326', 3], ['#2a3347', 2], ['#8b7a5c', 1]], SHOES = [['#cfccc4', 8], ['#26272a', 5], ['#8b8e92', 2], ['#9a2530', 1], ['#31415e', 1], ['#c9b99c', 1]], SCARVES = [['#2a3347', 2], ['#222326', 2], ['#b9a48b', 2], ['#2f6470', 1], ['#6f8478', 1], ['#d8d0c2', 1], ['#7a2f45', 1]], HELMETS = [['#e6e6e2', 4], ['#26272a', 4], [RED, 2], ['#4d6f8c', 1], ['#a9b04a', 1]];
  const COATS = [['#1f2023', 8], ['#26324a', 5], ['#4a4d52', 3], [RED, 4], ['#4d5142', 3], ['#a98f72', 3], ['#2f5560', 2], ['#cfccc3', 2], ['#6a4152', 1], ['#7d8fa3', 1]];
  const SKIN = ['#f2d0b5', '#ecc4a2', '#e2b48e', '#d3a078', '#c68f63', '#b07a50', '#98643f', '#7e4f31', '#663d26', '#4d2e1e'], HAIRS = [['#17120f', 7], ['#2a1c14', 7], ['#432c1d', 5], ['#6b4629', 4], ['#93683c', 2], ['#bd9558', 2], ['#74402a', 1], ['#a5a19a', 1]], EYES = [['#3a2415', 6], ['#5b3b20', 3], ['#5f6b45', 1], ['#5b7488', 1.4]];
  const WHEELS = { scooter: [['#2b2d30', 6], ['#5d6266', 2], ['#dcdedb', 2], [RED, 1], ['#3f7a5a', 1]], bike: [['#2b2d30', 3], ['#7d2530', 2], ['#2f4a6d', 2], ['#d9d9d2', 2], ['#4f6b52', 1], ['#9a9fa3', 1], ['#c07a35', 1]] };
  // Named people from the story keep a look of their own.
  const CAST = { maya: { hair: 'long' }, walt: { hair: 'crop', hat: 'cap', cap: '#4d5142', mouth: 5, girth: 0.12, belly: 0.3, legs: 'jeans' }, okafor: { hair: 'bun', glasses: 'glasses', top: 'open', sling: 1 }, joon: { hair: 'messy', glasses: 'shades', top: 'button' }, tess: { hair: 'pony', legs: 'shorts' }, luis: { hair: 'crop', mouth: 4 }, grace: { hair: 'bob', legs: 'slim' }, devon: { hair: 'curly' }, priya: { hair: 'pony', legs: 'wide' }, cole: { hair: 'messy', top: 'hoodie' }, marguerite: { hair: 'bob', glasses: 'glasses', top: 'open', hat: 'helmet' }, ray: { hair: 'crop', hat: 'helmet', mouth: 4 }, sam: { hair: 'crop', hat: 'helmet', legs: 'shorts' }, hana: { hair: 'bob' }, dot: { hair: 'braid', hat: 'helmet', legs: 'slim' }, theo: { hair: 'curly', legs: 'wide' }, bev: { hair: 'bob', hat: 'helmet', legs: 'slim' } };
  const HAIRCUTS = [['crop', 9], ['messy', 6], ['bob', 4], ['long', 8], ['pony', 5], ['bun', 3], ['curly', 4], ['afro', 2], ['braid', 2], ['wrap', 1.6]], FLAT = new Set(['crop', 'bob', 'long', 'pony', 'braid']);

  // Works out what somebody looks like. What folk.js or the story settles comes first, and the rest is drawn by chance.
  function dress(p, o = {}) {
    // Strangers are somebody in particular, with clothes to match: see folk.js. Whoever comes without that, such as people on benches, is given it here.
    const luck = rngOf((p.pace || p.v || 1) * 3.1 + (p.side || 0) * 1.7 + (p.sway || 0)); if (!p.like && !o.own && !o.type) o = { ...SC.makeFolk(luck), ...o };
    const r = rngOf((p.pace || p.v || 1) + (p.side || 0) + (p.sway || 0) + (p.like ? p.like.length * 0.37 + p.like.charCodeAt(1) * 0.013 : 0)), named = !!p.like, tone = SKIN[(r() * SKIN.length) | 0], luckOld = r() < 0.07, old = o.old ?? luckOld, hair = o.hair || some(r, HAIRCUTS), hat = o.hat === 'none' ? '' : o.hat || (FLAT.has(hair) ? some(r, [['', 9], ['cap', 2.2], ['capBack', 1.2], ['beanie', 1]]) : ''), form = o.form ?? r(), kind = o.top || some(r, [['tee', 9], ['long', 4], ['hoodie', 7], ['sweat', 4], ['open', 3], ['zip', 3], ['button', 2], ['dress', named || form < 0.45 ? 0 : 1.4]]), legs = o.legs || (kind === 'dress' ? 'skirt' : some(r, [['jeans', 8], ['slim', 5], ['wide', 4], ['chino', 3], ['shorts', 6], ['skirt', form < 0.45 ? 0 : 1.6]]));
    const top = p.like || o.own ? p.shirt : o.shirt || some(r, TOPS), red = top === RED, denim = legs === 'jeans' || (legs === 'wide' && r() < 0.5) || (legs === 'shorts' && r() < 0.3), pants = o.pants || (kind === 'dress' ? top : denim ? some(r, JEANS) : legs === 'slim' || legs === 'wide' ? some(r, SOFT) : some(r, CHINO)), print = kind === 'open' ? 4 : kind === 'zip' ? 5 : kind === 'button' ? (r() < 0.6 ? 2 : 6) : kind === 'dress' ? some(r, [[0, 3], [1, 1]]) : red || top === '#a01f2c' ? some(r, [[0, 6], [3, 2], [7, 2], [9, 0.6]]) : some(r, [[0, 9], [1, 2], [3, 2], [8, 1.4], [9, 0.7]]);
    const pale = ['#cfccc3', '#9fa1a2', '#c79a4a', '#a98f72', '#8fa6bd', '#b8918c', '#8b8e92'].includes(top), inner = o.inner || (print === 3 || print === 7 || print === 9 ? (pale ? some(r, [[RED, 2], ['#26272a', 1]]) : '#d6d3ca') : some(r, INNERS.filter((q) => q[0] !== top))), bag = o.bag ?? (named || o.own ? (p.bag ? 'pack' : '') : some(r, [['pack', 10], ['', 4], ['tote', 1.6], ['sling', 1.4]])), girth = (o.girth ?? 0) + (o.own || named && o.girth !== undefined ? 0 : (r() + r() - 0.85) * (o.girth === undefined ? 0.21 : 0.1));
    const height = r() + r() + r(), belly = girth * 1.1 + (o.belly ?? (r() < 0.2 ? r() * 0.3 : 0)) - form * 0.09; // hips never so wide that the trousers show through a shirt
    const f = {
      hair, hat, kind, legs, bag, tall: o.tall || (0.888 + height * 0.066) * (1.03 - form * 0.075), grow: [girth * 0.9, girth * 0.5 + (0.5 - form) * 0.2, belly, min(girth * 0.8 + (form - 0.45) * 0.19, belly + 0.11)], bust: o.own ? 0 : max(0, form - 0.35) * 1.3, eyes: form < 0.45 ? [1, 3, 4, 6][(r() * 4) | 0] : [0, 2, 5][(r() * 3) | 0], mouth: o.mouth ?? (form < 0.45 ? (r() < 0.42 ? 4 + ((r() * 3) | 0) : [0, 1, 3][(r() * 3) | 0]) : [2, 3, 7][(r() * 3) | 0]), look: (o.print ?? print) + 16 * (denim ? 1 : legs === 'slim' || legs === 'wide' ? (r() < 0.2 ? 2 : 0) : kind === 'dress' ? 4 : 3), seed: r() * 40,
      glasses: o.glasses === 'none' ? '' : o.glasses || (r() < 0.2 ? 'glasses' : r() < 0.09 ? 'shades' : ''), phones: o.phones ?? (!hat && hair !== 'bun' && hair !== 'afro' && r() < 0.1), boots: o.boots ?? r() < 0.12, bottle: o.bottle ?? r() < 0.4, sock: r() < 0.75, holds: o.holds ?? some(r, [['', 14], ['cup', 2.5], ['flask', 1.2]]), habit: o.habit || some(r, [['swing', 10], ['straps', bag === 'pack' ? 2 : 0], ['pockets', kind === 'hoodie' ? 3 : kind === 'open' || kind === 'zip' ? 1.5 : 0.8]]), helmet: r() < 0.4, gait: 0.85 + r() * 0.35, open: r() - 0.5, nosy: r() < 0.6, arms: o.arms || some(r, [['', 5], ['cross', 3], ['hip', 2], ['clasp', 2]]), gloves: some(r, [['#2b2c30', 5], ['#26324a', 2], [RED, 2], ['#6f7276', 2]]), sway: r() * 6.28, slump: r() * 0.09 + (old ? 0.05 : 0), brolly: luck() < 0.5, slick: luck() < 0.55, chill: 0, coat: '', coatHue: '', aid: o.aid || '', colours: null,
    };
    // Fair and red hair goes with fair skin. Nobody in a headscarf has a beard.
    const natural = (h) => (SKIN.indexOf(tone) > 5 && HAIRS.findIndex((q) => q[0] === h) > 2 ? HAIRS[SKIN.indexOf(tone) % 2][0] : h); if (hair === 'wrap' && f.mouth > 3 && f.mouth < 7) f.mouth = 0;
    const lens = r(); f.colours = [named || o.own ? p.skin : tone, top, inner, pants, o.shoes || some(r, SHOES), r() < 0.75 ? '#e4e1d8' : '#2b2c2e', named || o.own ? p.hair : o.dye || (old ? '#b9b5ad' : natural(some(r, HAIRS))), named || o.own ? p.bag || '#26272a' : some(r, PACKS), hat === 'cap' || hat === 'capBack' || hat === 'beanie' ? o.cap || some(r, HATS) : hair === 'wrap' ? some(r, SCARVES) : o.cap || some(r, HELMETS), null, r() < 0.7 ? '#e6e3da' : '#2b2c2e', some(() => lens, EYES)];
    // For snow: a long wool coat, a puffer, a ski jacket, or a thick hoodie. chill is how much they feel the cold.
    f.chill = luck(); f.coat = o.type === 'crew' ? '' : o.own ? 'puffer' : some(luck, [['puffer', 6], ['wool', 4], ['ski', 3], ['', kind === 'hoodie' ? 5 : 1.5]]); f.coatHue = named || o.own ? top : some(luck, COATS); f.colours[9] = f.colours[0]; return f;
  }

  SC.makePeople = function (scene, land) {
    const G = T(), M4 = G.Matrix4, J = SC.JOINTS, P = SC.PERSON, paint = SC.figurePaint(WIDE, TALL), D = paint.data;
    // Three grades of the same shapes: within about 6 m, within about 20 m, and beyond.
    const grade = (make, rows) => [0, 1, 2].map((q) => { const m = new G.Mesh(make(q, rows), q ? shared : fine); m.customDepthMaterial = paint.depth; m.castShadow = q > 0; m.receiveShadow = q < 2; m.frustumCulled = false; m.name = 'people ' + q; scene.add(m); return m; }), fine = paint.make(true), shared = paint.make(false);
    const folk = grade(SC.makeFigure, TALL), rides = grade(SC.makeRides, 64), all = [...folk, ...rides]; let used = 0, chairs = false;
    // Moving cars are drawn by the fleet in vehicles.js; asking for them here makes sure it has been built.
    SC.carKinds(); const memo = {}, col = (h) => memo[h] || (memo[h] = SC.tint(h));
    const base = new M4(), e = new G.Euler(0, 0, 0, 'YXZ'), q = new G.Quaternion(), pos = new G.Vector3(), size = new G.Vector3(1, 1, 1);

    // Frames are twelve numbers: three rows of a turn and a place. B is where the person stands, everything else hangs from it.
    const F = () => new Float64Array(12), B = F(), W = F(), R = F(), hips = F(), chest = F(), head = F(), upper = [F(), F()], fore = [F(), F()], fist = [F(), F()], thigh = [F(), F()], shin = [F(), F()], sole = [F(), F()];
    const mul = (o, a, b) => { for (let r = 0; r < 12; r += 4) { const x = a[r], y = a[r + 1], z = a[r + 2]; o[r] = x * b[0] + y * b[4] + z * b[8]; o[r + 1] = x * b[1] + y * b[5] + z * b[9]; o[r + 2] = x * b[2] + y * b[6] + z * b[10]; o[r + 3] = x * b[3] + y * b[7] + z * b[11] + a[r + 3]; } return o; };
    // A joint at x, y, z in a frame: turned about its own length by ry, then forward by rz, then sideways by rx.
    const joint = (o, from, x, y, z, rz = 0, rx = 0, ry = 0) => { const a = cos(rx), b = sin(rx), c = cos(rz), d = sin(rz), f = cos(ry), g = sin(ry); R[0] = c * f; R[1] = -d; R[2] = c * g; R[3] = x; R[4] = a * d * f + b * g; R[5] = a * c; R[6] = a * d * g - b * f; R[7] = y; R[8] = b * d * f - a * g; R[9] = b * c; R[10] = b * d * g + a * f; R[11] = z; return from ? mul(o, from, R) : (o.set(R), o); };
    // A frame at one point with its length running to another and x as near `forward` as it can be.
    const aim = (o, ax, ay, az, bx, by, bz, fx, fy, fz) => {
      let yx = ax - bx, yy = ay - by, yz = az - bz; const l = hypot(yx, yy, yz) || 1; yx /= l; yy /= l; yz /= l; const d = fx * yx + fy * yy + fz * yz; fx -= d * yx; fy -= d * yy; fz -= d * yz; const m = hypot(fx, fy, fz) || 1; fx /= m; fy /= m; fz /= m;
      o[0] = fx; o[1] = yx; o[2] = fy * yz - fz * yy; o[3] = ax; o[4] = fy; o[5] = yy; o[6] = fz * yx - fx * yz; o[7] = ay; o[8] = fz; o[9] = yz; o[10] = fx * yy - fy * yx; o[11] = az; return o;
    };
    // Two bones from a joint that end at a point. px, py, pz: which way the knee or the back of the elbow points. face: 1 for legs, -1 for arms.
    const reach = (u, v, sx, sy, sz, tx, ty, tz, l1, l2, px, py, pz, face) => {
      let dx = tx - sx, dy = ty - sy, dz = tz - sz, d = hypot(dx, dy, dz) || 1; dx /= d; dy /= d; dz /= d; d = min(d, (l1 + l2) * 0.998); const c = (l1 * l1 + d * d - l2 * l2) / (2 * d), h = Math.sqrt(max(0, l1 * l1 - c * c)), k = px * dx + py * dy + pz * dz; px -= k * dx; py -= k * dy; pz -= k * dz; const m = hypot(px, py, pz) || 1; px /= m; py /= m; pz /= m;
      const ex = sx + dx * c + px * h, ey = sy + dy * c + py * h, ez = sz + dz * c + pz * h; aim(u, sx, sy, sz, ex, ey, ez, px * face, py * face, pz * face); aim(v, ex, ey, ez, sx + dx * d, sy + dy * d, sz + dz * d, px * face, py * face, pz * face);
    };
    const bone = (row, k, f, jx, jy, jz) => { mul(W, B, f); const o = (row * WIDE + k * 3) * 4; for (let r = 0; r < 3; r++) { const i = r * 4, a = W[i], b = W[i + 1], c = W[i + 2]; D[o + i] = a; D[o + i + 1] = b; D[o + i + 2] = c; D[o + i + 3] = W[i + 3] - a * jx - b * jy - c * jz; } };
    const stand = (m) => { const s = m.elements; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) B[r * 4 + c] = s[c * 4 + r]; }, texel = (row, k, a, b, c, d) => { const o = (row * WIDE + k) * 4; D[o] = a; D[o + 1] = b; D[o + 2] = c; D[o + 3] = d; };
    const place = (x, y, up = 0) => pos.set(x, land.height(x, y) + up, y);

    let weather = 'clear', eyeX = 0, eyeY = 0, clock = 0, tick = 0.016, beat = 0;
    const FINE = SC.lite ? 4.6 : 6.5, GOOD = SC.lite ? 13 : 20, level = (x, y) => { const d = hypot(x - eyeX, y - eyeY); return d < FINE ? 0 : d < GOOD ? 1 : 2; }, put = (m, v) => { const g = m.geometry; if (g.instanceCount < g.attributes.who.count) g.attributes.who.array[g.instanceCount++] = v; };
    // The finest shapes cast no shadow of their own: the middle grade stands in, marked by a quarter so that only its shadow is drawn. A half means no shadow, for the far away.
    const show = (set, x, y, row, own) => { const l = own || (set === rides && hypot(x - eyeX, y - eyeY) < 6.5) ? 0 : level(x, y); if (l === 0) { put(set[0], row + 0.5); put(set[1], row + 0.25); } else put(set[l], row + (l === 2 && hypot(x - eyeX, y - eyeY) > 40 ? 0.5 : 0)); };
    const colour = (row, k, hex) => { const c = col(hex); texel(row, 45 + k, c.r, c.g, c.b, 1); };

    // A ride, or something dropped. turn: how far the wheels have rolled, steer: the bars, step: the cranks. tip: lying on its side.
    const flat = F(), part = F(), wrist = F(), I = F(); I[0] = I[5] = I[10] = 1;
    function vehicle(kind, x, y, dir, hex, { roll = 0, steer = 0, crank = 0, tip = 0, lean = 0, pitch = null, up = 0 } = {}) {
      if (kind === 'skates' || used >= TALL) return; const row = used++, H = SC.HUBS[kind], bit = SC.RIDE[kind] ?? 0;
      e.set(tip || lean, -dir, pitch ?? Math.atan(land.grade(x, y, dir)), 'YXZ'); q.setFromEuler(e); place(x, y, (tip ? 0.07 : 0) + up); size.setScalar(1); base.compose(pos, q, size); stand(base);
      bone(row, 0, I, 0, 0, 0); if (H) {
        // The steering column leans back, so the bars turn about it.
        const rake = kind === 'scooter' ? -0.122 : kind === 'bike' ? -0.24 : 0; joint(flat, null, H.fork[0], H.fork[1], 0, -rake); joint(part, flat, 0, 0, 0, 0, 0, -steer); joint(wrist, part, 0, 0, 0, rake); bone(row, 3, wrist, H.fork[0], H.fork[1], 0);
        joint(part, wrist, H.front[0] - H.fork[0], H.front[1] - H.fork[1], 0, -roll); bone(row, 1, part, H.front[0], H.front[1], 0); joint(part, null, H.rear[0], H.rear[1], 0, -roll); bone(row, 2, part, H.rear[0], H.rear[1], 0);
        if (H.crank) { const [cx, cy] = H.crank, L = kind === 'bike' ? 0.165 : 0.125; joint(part, null, cx, cy, 0, -crank); bone(row, 4, part, cx, cy, 0); for (const s of [1, -1]) { joint(part, null, cx + s * cos(crank) * L, cy - s * sin(crank) * L, 0, 0); bone(row, s > 0 ? 5 : 6, part, cx + s * L, cy, 0); } }
      }
      colour(row, 1, hex); colour(row, 2, hex); colour(row, 6, hex); texel(row, 57, 2 ** bit, 0, 0, 0); texel(row, 58, 0, 0, 0, 0); texel(row, 59, 0, 0, 0, 0); show(rides, x, y, row);
    }

    // What has to be remembered about somebody from one frame to the next: where they were, how fast they are really going, and how they stood.
    const minds = new WeakMap(), mind = (key) => { let m = minds.get(key); if (!m) minds.set(key, m = { t: -9, x: 0, y: 0, v: 0, acc: 0, fx: 1, fz: 0, ph: Math.random(), far: Math.random() * 40, look: null, id: undefined, r: Math.random() * 40, turn: 0, nod: 0, yaw: 0, roll: 0, rest: 0, push: 0, tuck: 0, crank: 0, wheel: 0, pose: '', since: -9, key: '', arms: '', last: null, from: null, at: -9, took: 0.3, from2: null, at2: -9 }); return m; };
    const calm = !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), hold = [{}, {}], legs = [{}, {}], FRAMES = [hips, chest, head, ...upper, ...fore, ...fist, ...thigh, ...shin, ...sole], step = (a, b, v) => { const k = min(1, max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k, toward = (a, b, k) => a + (b - a) * min(1, k);
    // Puts a fist round x, y, z. d: which way the knuckles lead, t: the way the thumb side faces, then where the elbow points.
    const grip = (s, x, y, z, dx, dy, dz, tx, ty, tz, px, py, pz) => { const h = hold[s > 0 ? 0 : 1], l = hypot(dx, dy, dz); h.on = true; h.x = x; h.y = y; h.z = z; h.dx = dx / l; h.dy = dy / l; h.dz = dz / l; h.tx = tx; h.ty = ty; h.tz = tz; h.px = px; h.py = py; h.pz = pz; h.fist = true; }, open = (s, ...a) => { grip(s, ...a); hold[s > 0 ? 0 : 1].fist = false; };
    // The same, for a point given on the standing body that should move with the chest.
    const onChest = (put, s, x, y, z, ...rest) => { const u = y - J.chest; put(s, chest[0] * x + chest[1] * u + chest[2] * z + chest[3], chest[4] * x + chest[5] * u + chest[6] * z + chest[7], chest[8] * x + chest[9] * u + chest[10] * z + chest[11], ...rest); }, gripChest = (s, ...a) => onChest(grip, s, ...a);

    // One step of walking or running. The foot on the ground goes back exactly as fast as the body goes forward: it lands on the heel, lies flat and
    // rolls off the toes. Steps get longer with speed, and past about 2.3 m a second both feet leave the ground. Returns how high the hips are.
    const strideOf = (v) => mix(0.62 * Math.sqrt(max(v, 0.2)), v / (2.3 + 0.11 * v), step(2.05, 2.7, v));
    function stepping(M, v, wide, upX, upZ) {
      const L = strideOf(v), S = 2 * L, on = min(0.62, 0.98 / S), run = step(0.5, 0.4, on), lead = min(0.5 * L + 0.02, 0.37), heel = mix(0.3, 0.12, run) * min(1, v), roll = mix(0.95, 1.1, run);
      // Only the way the foot travels turns with the way they are going; the foot itself still points ahead, so it rolls less the more sideways they step.
      const flat = (l, x, tilt) => { tilt *= M.fx; const a = tilt > 0 ? [-0.06, 0.06, 0.08] : [0.13, -0.13, 0.08], c = cos(tilt), n = sin(tilt); l.x = x; l.off = a[0] + a[1] * c - a[2] * n; l.y = a[1] * n + a[2] * c; l.tilt = tilt; };
      let limit = 9; for (const s of [1, -1]) {
        const l = legs[s > 0 ? 0 : 1], w = (M.ph + (s > 0 ? 0 : 0.5)) % 1;
        if (w < on) { const e = max(0, (w / on - 0.5) / 0.5), a = heel * max(0, 1 - w / (0.2 * on)); flat(l, lead - w * S, a > 0 ? a : -roll * e ** 1.7); }
        else {
          const k = (w - on) / (1 - on), k2 = k * k, k3 = k2 * k, go = -S * (1 - on); flat(l, lead, heel); const x1 = l.x, y1 = l.y, o1 = l.off; flat(l, lead - on * S, -roll); const x0 = l.x, y0 = l.y, o0 = l.off, m0 = go * mix(0.35, 0.16, run), m1 = go * 0.16;
          l.x = (2 * k3 - 3 * k2 + 1) * x0 + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * x1 + (k3 - k2) * m1; l.y = mix(y0, y1, step(0, 0.75, k)) + (0.03 + 0.4 * step(2, 5.5, v)) * sin(PI * k ** 0.8) ** 1.3; l.off = mix(o0, o1, step(0, 1, k)); l.tilt = M.fx * mix(-roll - 0.25 * run * sin(PI * min(1, k * 1.6)), heel, step(0.05, mix(0.8, 1, run), k));
        }
        const along = l.x; l.x = along * M.fx + l.off; l.z = s * wide * mix(0.8, 0.5, run) + along * M.fz; l.y += upX * l.x + upZ * l.z; l.tilt += upX * 0.7; l.out = s * 0.1; l.kx = 1; l.ky = 0; l.kz = s * 0.1; l.on = true;
        if (w < on + 0.04) limit = min(limit, l.y + Math.sqrt(max(0.1, 0.664 - l.x * l.x - (l.z - s * wide) ** 2)));
      }
      return min(limit, mix(0.893 - 0.078 * L * L * (0.5 + 0.5 * cos(4 * PI * (M.ph - 0.05))), 0.838 + 0.036 * cos(4 * PI * (M.ph - on / 2 - 0.25)), run));
    }

    function person(p, pose, t, key = p) {
      if (used >= TALL) return; const own = !!p.own, M = mind(key); if (!M.look || M.id !== p.like) { M.id = p.like; M.look = p.own ? p.look || (p.look = dress(p, p.traits)) : dress(p, { ...CAST[p.like], ...p.traits }); M.keep = null; } const f = M.look;
      // Somebody more than 25 m away takes a new pose every other frame, half of them on each, and keeps the last one in between.
      const row = used++, away = hypot(p.x - eyeX, p.y - eyeY), far = !own && !p.carry && (pose === 'walk' || pose === 'seat' || pose === 'stand') && !p.kind && away > 25, fine = away < 22;
      if (far && M.keep && M.pose === pose && (beat + (M.r > 20 ? 1 : 0)) % 2) { D.set(M.keep, row * WIDE * 4); show(folk, p.x, p.y, row); return; }
      // How they have moved since last time, whatever moved them: forwards, sideways, faster or slower.
      const dt = t - M.t, c0 = cos(p.dir), n0 = sin(p.dir), dx = p.x - M.x, dy = p.y - M.y, gone = hypot(dx, dy), fresh = dt < 0 || dt > 0.4 || gone > 1.5; M.t = t; M.x = p.x; M.y = p.y;
      if (fresh) { M.v = pose === 'walk' ? (own ? abs(p.v || 0) : p.now ?? p.pace ?? p.v ?? 0) : p.now ?? p.v ?? 0; M.acc = 0; M.fx = 1; M.fz = 0; M.last = M.from = M.from2 = null; M.pose = pose; M.since = -9; M.key = ''; M.rest = M.v < 0.5 ? 1 : 0; M.push = 1 - M.rest; }
      else if (dt > 0) { const was = M.v; M.v = toward(M.v, gone / dt, dt * 10); M.acc = toward(M.acc, (M.v - was) / dt, dt * 9); if (gone > 0.15 * dt) { M.fx = toward(M.fx, (dx * c0 + dy * n0) / gone, dt * 12); M.fz = toward(M.fz, (dy * c0 - dx * n0) / gone, dt * 12); } M.ph = (M.ph + gone / f.tall / (2 * strideOf(M.v / f.tall))) % 1; M.far += gone; M.wheel = (M.wheel + gone * (M.fx < 0 ? -1 : 1)) % 251.3274; }
      const ds = fresh ? 1 : dt, near = level(p.x, p.y) === 0, cold = weather === 'snow', wet = weather === 'rain', u = calm ? M.r : t * 1.3 + f.sway, live = calm ? 0 : 1; if (M.pose !== pose) { M.was = M.pose; M.pose = pose; M.since = t; } const age = t - M.since;
      const riding = pose === 'ride' || pose === 'bike' || pose === 'uni', busy = p.phone && !f.aid && (pose === 'walk' || pose === 'stand' || pose === 'seat') && !p.off && !p.talk, mate = p.lead && pose === 'walk' ? p.lead : p.mate, walk = pose === 'walk' ? step(0.12, 0.55, M.v) : 0, idle = 1 - walk, run = walk * step(2.1, 3, M.v / f.tall), swing = cos(M.ph * 2 * PI) * walk, pass = -sin(M.ph * 2 * PI) * walk;
      const rolls = riding || pose === 'board' || pose === 'skate'; M.rest = toward(M.rest, rolls && M.v < 0.7 ? 1 : 0, ds * 5); M.push = toward(M.push, M.acc > -2.5 && M.v > 0.7 ? 1 : 0, ds * 5); M.tuck = toward(M.tuck, p.boost ? 1 : 0, ds * 5); const surge = SC.clamp(M.acc / 11, -1, 1) * (rolls ? 1 : 0), brake = max(0, -surge), rest = M.rest, jolt = live * 0.012 * sin(M.far * 2.3) * sin(M.far * 0.83 + 1) * min(1, M.v / 5);
      // Bikes are geared, so the legs go round at a comfortable pace and stop to coast. A unicycle has no choice.
      if (pose === 'bike') M.crank += ds * 11.5 * (M.v / (M.v + 2.6)) * M.push; if (pose === 'uni') M.crank += ds * min(M.v / 0.335, 9 + M.v * 0.6); if (pose === 'skate') M.crank += ds * (2.6 + 0.32 * M.v); if (pose === 'board') M.crank += ds * 1.15; const spinning = M.crank % (2 * PI);
      const up = land.grade(p.x, p.y, p.dir), across = fine ? land.grade(p.x, p.y, p.dir + PI / 2) : 0, lean = SC.clamp(p.lean || 0, -0.42, 0.42); let pitch = rolls ? Math.atan(up) : 0, lift = 0, roll = 0, yaw = 0;
      if (riding) roll = lean - rest * (pose === 'bike' ? 0.15 : 0.06); if (pose === 'bike') roll += live * sin(spinning) * 0.055 * M.tuck; if (pose === 'uni') roll += live * sin(t * 3.1 + f.sway) * 0.05; if (pose === 'skate') { roll = lean * 0.7 + sin(spinning) * 0.1 * M.push; lift = 0.076; } if (pose === 'board') { yaw = -1.3; pitch = SC.clamp(p.lean || 0, -0.4, 0.4); }
      M.roll = toward(M.roll, roll, ds * 16); M.yaw = toward(M.yaw, yaw, ds * 9); roll = M.roll;
      e.set(roll, -p.dir + M.yaw, pitch, 'YXZ'); q.setFromEuler(e); place(p.x, p.y, lift); size.setScalar(rolls && pose !== 'skate' ? min(1.03, max(0.95, f.tall)) : f.tall); base.compose(pos, q, size); stand(base); size.setScalar(1);

      // Hips and back first. Bends are in radians, forward is towards x.
      const hw = J.legs * (1 + f.grow[3] * 0.8), sw = J.wide * 0.955 * (1 + f.grow[1] * 0.85), breath = live * sin(t * 1.7 + f.sway) * 0.006; let px = 0, py = 0.95, pz = 0, bow = -0.02 - f.slump, twist = 0, sag = 0, spin = 0, bend = 0, nod = 0, turn = 0, act = '', took = 0.32; for (const h of hold) h.on = h.fist = false; for (const l of legs) l.on = false;
      const gawk = p.gawk && !own && idle > 0.5 ? 1 + ((f.seed * 3) | 0) % 4 : 0; M.gawk = toward(M.gawk || 0, gawk ? 1 : 0, ds * 4);
      const slopeX = rolls || pose === 'seat' ? 0 : up, slopeZ = rolls || pose === 'seat' ? 0 : across;
      const foot = (s, x, y, z, tilt = 0, out = 0.12, kx = 1, ky = 0, kz = 0) => { const l = legs[s > 0 ? 0 : 1]; l.on = true; l.x = x; l.y = y + J.ankle + slopeX * x + slopeZ * z; l.z = z; l.tilt = tilt + slopeX * 0.8; l.out = out; l.kx = kx; l.ky = ky; l.kz = kz + s * 0.12; };
      // Standing: the weight goes from one leg to the other every few seconds, and the free knee is loose.
      const standing = () => { const w = calm ? (f.sway > 3 ? 1 : -1) : SC.clamp(sin(u * 0.27) * 2.6, -1, 1), a = max(0, -w), b = max(0, w), y = 0.937 + breath + min(0, slopeZ * hw * 0.5, -slopeZ * hw * 0.5); pz = w * 0.045; sag = -w * 0.075; spin = live * sin(u * 0.4) * 0.08 + w * 0.05; twist = -w * 0.06; foot(1, 0.01 + 0.09 * a + f.open * 0.05, 0, hw + 0.02 + 0.05 * a, 0, 0.16 + 0.3 * a); foot(-1, 0.01 + 0.09 * b - f.open * 0.05, 0, -hw - 0.02 - 0.05 * b, 0, -0.16 - 0.3 * b); return y; };
      if (pose === 'walk') {
        if (idle > 0.01) py = standing(); if (walk > 0.01) {
          const A = idle > 0.01 ? legs.map((l) => ({ ...l })) : null, h = stepping(M, M.v / f.tall, hw, slopeX, slopeZ) + 0.05; if (A) { py = mix(py, h, walk); legs.forEach((l, i) => { for (const k of ['x', 'y', 'z', 'tilt', 'out', 'kz']) l[k] = mix(A[i][k], l[k], walk); }); pz *= idle; sag *= idle; spin *= idle; twist *= idle; } else py = h;
          pz -= pass * mix(0.024, 0.012, run); twist -= swing * mix(0.13, 0.2, run); spin += swing * mix(0.2, 0.3, run) * f.gait; sag += pass * 0.05; bow -= 0.02 * M.v * walk + 0.05 * run + SC.clamp(M.acc * 0.012, -0.1, 0.12) + slopeX * 0.4;
        }
      }
      if (pose === 'stand') py = standing();
      // Somebody who has stopped at a crash leans in to see: one asks if they are all right, one phones for help, one has a hand to their mouth, one films or waits.
      if (M.gawk > 0.01) { const k = M.gawk * (gawk === 1 ? 1 : 0.35); bow -= 0.3 * k; px -= 0.05 * k; py -= 0.02 * k; nod -= 0.22 * M.gawk; }
      const helmet = f.hat === 'helmet' || ((rolls || (p.walking && p.kind !== 'skates')) && f.helmet && !own && FLAT.has(f.hair)) || (own && p.kind && !p.bare), steer = SC.clamp((p.lean || 0) * -0.35, -0.3, 0.3) + rest * 0.12;
      if (pose === 'ride') {
        // Weight goes back over the rear wheel to brake and forward to pull away. Standing still, one foot is on the ground.
        px = 0.05 * max(0, surge) - 0.13 * brake + 0.03 * M.tuck; py = mix(1.107 + jolt * 1.4 - 0.05 * brake - 0.05 * M.tuck - 0.05 * abs(lean), 0.985, rest); pz = lean * 0.14 - 0.06 * rest; bow = -0.17 - f.slump * 0.5 - 0.17 * M.tuck - 0.1 * max(0, surge) - 0.1 * brake + jolt * 2; bend = 0.1; twist = 0.16; spin = -0.1 + lean * 0.25; sag = -lean * 0.25;
        foot(1, 0.055, 0.192, 0.034, 0, 0.1); foot(-1, mix(-0.255, -0.06, rest), mix(0.192, 0.012, rest) + 0.12 * rest * (1 - rest) * 4 * 0.5, mix(-0.03, -0.25, rest), 0, mix(-0.42, -0.2, rest), 1, 0, -0.35);
      }
      if (pose === 'bike') { px = -0.185 + 0.1 * rest + 0.16 * M.tuck; py = 1.005 - 0.085 * rest + 0.06 * M.tuck + jolt * 0.4; pz = sin(spinning) * 0.01 - rest * 0.03; bow = -0.52 - 0.16 * M.tuck - 0.05 * max(0, surge) + 0.12 * brake + 0.2 * rest; bend = -0.1; sag = sin(spinning) * 0.03; }
      if (pose === 'uni') { px = -0.01; py = 1.1; bow = -0.06 - surge * 0.16; spin = live * sin(t * 2.3) * 0.12 + sin(spinning) * 0.05; sag = -lean * 0.4; }
      if (pose === 'bike' || pose === 'uni') for (const s of [1, -1]) { const L = pose === 'bike' ? 0.165 : 0.125, [cx, cy] = SC.HUBS[pose === 'bike' ? 'bike' : 'unicycle'].crank, a = spinning + (s > 0 ? 0 : PI), tilt = -0.12 - 0.22 * sin(a + 0.5); if (s < 0 && pose === 'bike' && rest > 0.02) foot(s, mix(cx + cos(a) * L - 0.095, -0.02, rest), mix(cy - sin(a) * L + 0.043, 0.055, rest), mix(-0.128, -0.24, rest), mix(tilt, -0.35, rest), -0.2, 1, 0.1); else foot(s, cx + cos(a) * L - 0.095, cy - sin(a) * L + 0.013 + 0.03, s * 0.128, tilt, 0.02, 1, 0.25); }
      if (pose === 'board') {
        // Pulling away, the back foot comes off and kicks along the ground; at speed both stay on and the knees do the work.
        const w = live * sin(t * 1.4 + f.sway), k = (spinning / (2 * PI) * 1.0) % 1, kick = M.push * step(1.2, 3.2, M.acc) * step(8, 5, M.v) * live, a = k < 0.45 ? k / 0.45 : 1 - (k - 0.45) / 0.55, off = kick * step(0, 0.08, k) * step(1, 0.86, k), along = mix(0.3, -0.5, a); py = 0.99 + w * 0.012 - 0.05 * abs(lean) - 0.07 * M.tuck - 0.05 * off + jolt; pz = w * 0.01 + 0.05 * surge; bow = -0.16 - 0.14 * M.tuck - lean * 0.5 - 0.12 * off; bend = 0.02; spin = 0.3 + 0.5 * off; foot(-1, 0.058, 0.121, -0.215, 0, 0.45);
        foot(1, mix(-0.058, 0.27 + 0.27 * along, off), mix(0.121, k < 0.45 ? 0 : 0.14 * sin(PI * a), off), mix(0.215, -0.96 * along, off), off * (k < 0.45 ? -0.5 * a : 0.1), mix(0.1, -1.1, off));
      }
      if (pose === 'skate') {
        // Long pushes out to the side in turn. Braking, the feet come together and the knees sink.
        const w = sin(spinning) * M.push; py = mix(0.83, 0.9, rest) - 0.05 * brake - 0.03 * M.tuck; bow = mix(-0.42, -0.12, rest) - 0.18 * M.tuck + 0.22 * brake; bend = 0.05; pz = w * 0.075 + lean * 0.08; spin = w * 0.16; sag = -w * 0.06;
        for (const s of [1, -1]) { const push = max(0, -w * s); foot(s, 0.06 - push * 0.4 + s * brake * 0.12, push > 0.6 ? (push - 0.6) * 0.3 : 0, s * (0.07 + push * 0.32) + (push > 0 ? 0 : w * 0.05), -push * 0.3, s * (0.05 + push * 0.55)); }
      }
      // Down on the ground. A fall runs through being thrown, landing, sitting up and getting on one knee, by how long ago it was and how long is left.
      let fall = ''; if (pose === 'sit' || pose === 'aid') { const left = p.down > 0 ? p.down : p.fell ? 99 : 0; fall = pose === 'aid' ? 'aid' : !left ? 'sit' : left < (p.held ? 1 : 0.5) ? 'rise' : age < 0.15 && !calm ? 'drop' : age < 0.85 ? 'lie' : 'sit'; if (age === 0 || M.way === undefined) M.way = own || (p.kind && !p.id) ? 1 : (p.hopX || 0) * c0 + (p.hopY || 0) * n0 > 0 ? 1 : -1; } else if (pose === 'stand' && M.was === 'sit' && age < 0.38) fall = 'rise';
      if (fall) {
        took = { drop: 0.15, lie: 0.24, sit: 0.5, rise: 0.36, aid: 0.4 }[fall]; const F1 = M.way > 0, tired = live * sin(t * 2.1 + f.sway) * 0.02;
        if (fall === 'drop') { py = 0.5; bow = F1 ? -1.0 : 0.6; px = F1 ? 0.1 : -0.12; spin = 0.3; sag = 0.2; foot(1, F1 ? -0.4 : 0.42, 0.18, 0.15, F1 ? -0.9 : 0.4); foot(-1, F1 ? -0.22 : 0.3, 0.02, -0.14, F1 ? -0.7 : 0.2); for (const s of [1, -1]) open(s, F1 ? 0.62 : -0.3, F1 ? 0.42 : 0.62, s * (F1 ? 0.27 : 0.55), F1 ? 0.5 : -0.4, F1 ? 0.4 : -0.3, s * 0.5, 0, 0.3, -s, -0.4, -0.3, s); }
        if (fall === 'lie') { if (F1) { py = 0.235; px = -0.05; bow = -1.33; bend = 0.12; nod = 0.5; sag = 0.12; foot(1, -0.76, 0.04, 0.15, -1.25, 0.2, 0.1, -0.15, 1); foot(-1, -0.5, 0.05, -0.2, -1.1, -0.5, 0.35, -0.1, -1); for (const s of [1, -1]) open(s, 0.5 + 0.06 * s, 0.035, s * 0.33, 0.8, 0.02, -s * 0.25, 0.1, 0, -s, -0.4, 0.3, s); } else { py = 0.125; bow = 0.85; bend = 0.05; nod = -0.35; sag = 0.1; foot(1, 0.56, 0, 0.15, 0.1, 0.3, 0.2, 1); foot(-1, 0.78, 0.0, -0.14, 0.55, -0.3, 0.2, 1); for (const s of [1, -1]) open(s, -0.46, 0.035, s * 0.32, -0.6, -0.1, s * 0.4, 0.3, 0.2, -s, -1, 0.1, s * 0.5); } }
        if (fall === 'sit') { const k = p.down > 0 || p.fell ? (f.sway * 5) % 3 : 3; py = 0.135; bow = k < 1 ? -0.12 : 0.12; bow += tired; spin = 0.06; foot(1, 0.52, 0.0, 0.14, 0.1, 0.3, 0.3, 1); foot(-1, 0.74, 0.0, -0.13, 0.5, -0.3, 0.2, 1); open(1, -0.24, 0.04, 0.27, -0.25, -0.75, 0.2, 1, 0, 0.2, -0.6, 0.2, 0.8); if (k === 3) open(-1, -0.24, 0.04, -0.27, -0.25, -0.75, -0.2, 1, 0, 0.2, -0.6, 0.2, -0.8); else if (k < 1) { open(-1, 0.36, 0.43 + tired, -0.05, 0.5, -0.6, 0.3, 0.2, 0, 1, -0.4, -0.5, -0.6); open(1, 0.3, 0.52 + tired, 0.13, 0.6, -0.4, -0.3, 0.2, 0, -1, -0.4, -0.5, 0.6); } else if (k < 2) open(-1, 0.32, 0.5 + tired, -0.12, 0.8, -0.3, 0.2, 0.2, 0, 1, -0.4, -0.5, -0.6); else open(-1, 0.09, 0.79 + tired, -0.13, -0.1, 0.9, 0.35, 1, 0, 0.3, 0.4, -0.7, -0.7); }
        if (fall === 'rise' || fall === 'aid') { py = 0.52; bow = fall === 'aid' ? -0.18 + tired : -0.42; px = 0.02; foot(1, 0.27, 0, 0.13, 0, 0.2, 1, 0.4); foot(-1, -0.4, 0.045, -0.1, -1.0, -0.05, 0.5, -1); open(1, 0.36, 0.56, 0.13, 0.8, -0.45, -0.1, 0.1, 0, -1, -0.5, -0.4, 0.7); if (fall === 'aid') { open(-1, 0.62, 0.66 + tired, -0.1, 0.9, -0.1, 0.1, 0, 1, 0.2, -0.4, -1, -0.4); act = 'aid'; } else if (p.hand !== undefined) { const s = sin(p.hand) > 0 ? 1 : -1; grip(s, 0.42 * cos(p.hand), 0.95, 0.42 * sin(p.hand), cos(p.hand), 0.1, sin(p.hand), 0, 1, 0, -0.3, -1, s * 0.4); } else open(-1, 0.1, 0.45, -0.24, 0.3, -0.9, 0, 1, 0.2, 0.2, -0.6, 0, -0.8); }
      }
      if (pose === 'seat') { const w = (f.sway * 7) % 3; px = -0.04; py = 0.585; bow = busy ? -0.2 : w < 1 ? 0.16 : w < 2 ? 0.05 : -0.32; bow += breath; const x = live * sin(u * 0.19) * 0.03; foot(1, 0.41 + x, 0, 0.1 + f.slump, 0, 0.15, 0.4, 1); foot(-1, w < 2 ? 0.38 : 0.3, 0, -0.1 - f.slump, w < 2 ? 0 : -0.3, -0.15, 0.4, 1); if (w < 0.9) foot(-1, 0.47, 0, 0.02, 0.05, -0.1, 0.4, 1); if (p.chair) { px = -0.07; py = 0.6; bow = 0.06 + breath; foot(1, 0.42, 0.125, 0.09, 0.1, 0.1, 0.4, 1); foot(-1, 0.42, 0.125, -0.09, 0.1, -0.1, 0.4, 1); } }
      if (pose === 'lift') { const k = 1 - (p.pull || 0); bow = -0.42 + 0.42 * k; py = 0.86 + 0.05 * k; px = -0.06 - 0.1 * k * (1 - k) * 2; foot(1, 0.16, 0, 0.12, 0, 0.1); foot(-1, -0.2, 0, -0.12, 0, -0.2); }
      joint(hips, null, px, py, pz, bow * 0.35, sag, twist); joint(chest, hips, 0, 0.11, 0, bow * 0.65 + bend + breath, -sag * 1.4, spin - twist * 0.6);

      // Where the head turns: down at a phone, towards a friend, at whoever is coming, or just around.
      const wander = live * sin(u * 0.37) * sin(u * 0.61 + 2), talks = live * sin(t * 0.8 + (mate && f.sway > M.r / 7 ? 0 : 3.14) + f.sway * 0.2) > -0.15, seen = (x, y, reach = 1.15) => -SC.clamp(SC.angle(atan2(y - p.y, x - p.x) - p.dir - (-M.yaw)), -reach, reach); turn = busy ? 0 : wander * 0.75; nod += -(bow + bend) * 0.88 + wander * 0.05;
      if (busy) { nod -= 0.42; if (wander > 0.75) nod += 0.3; } else if (mate) { const k = pose === 'walk' ? max(0, sin(u * 0.55 + (p.slot || 0) * 1.7) + 0.55) : 1; turn = mix(turn, seen(mate.x, mate.y), min(1, k)); nod += live * 0.05 * sin(t * (talks ? 3.4 : 5.2) + f.sway) * min(1, k) * (talks ? 1 : max(0, sin(t * 0.9 + f.sway))); }
      else if (!own && away < 9 && f.nosy && pose !== 'sit' && !riding && abs(SC.angle(atan2(eyeY - p.y, eyeX - p.x) - p.dir)) < 1.5) turn = mix(turn, seen(eyeX, eyeY, 1), step(9, 6.5, away));
      if (p.heard > 0 || p.saw > 0 || ((pose === 'stand' || pose === 'sit') && p.id)) turn = seen(p.watch ? p.watch.x : eyeX, p.watch ? p.watch.y : eyeY); if (p.watch && own) { turn = seen(p.watch.x, p.watch.y); nod -= pose === 'aid' ? 0.35 : 0.2; } if (pose === 'board') turn = 0.95; if (pose === 'sit' && !p.id) nod -= 0.12; if (riding && !p.watch) turn = (own ? 0 : wander * 0.3) - lean * 0.75;
      M.turn = toward(M.turn, turn, ds * 6); M.nod = toward(M.nod, nod, ds * 9); joint(head, chest, 0.005, 0.44 + 0.05 * max(-0.6, min(0, bow + bend)), 0, M.nod, -sag * 0.4 - (riding ? roll * 0.6 : 0), M.turn - spin * 0.7);

      // Arms: by default they swing against the legs, with a loose elbow that folds up for a run.
      const upright = pose === 'walk' || pose === 'stand' || pose === 'seat', carried = upright && p.carry ? p.carry : '', brolly = wet && f.brolly && carried !== 'box' && upright && !own && !p.off && run < 0.5, cup = f.holds && !carried && !brolly && !busy && !(gawk > 3) && pose === 'walk' && !p.off && !own && run < 0.5, helped = upright && pose !== 'seat' && !own && !p.off && !run && f.aid;
      const bars = (x, y, z, dx, dy, py2) => { for (const s of [1, -1]) { if (p.wave && s < 0) continue; const c = cos(steer), n = sin(steer), pivot = pose === 'ride' ? 0.38 : 0.34, ax = x - pivot, az = s * z; grip(s, pivot + ax * c - az * n, y, ax * n + az * c, dx, dy, -s * 0.18, 0, 0.1, -s, -0.35, py2, s * (0.75 - 0.35 * brake)); } };
      if (pose === 'ride') bars(0.358, 1.14, 0.19, 0.85, -0.42, -1); if (pose === 'bike') bars(0.337, 1.0, 0.24, 0.85, -0.5, -0.7); if (p.wave) { open(-1, 0.3, 1.6, -0.34 + live * sin(t * 9) * 0.07, 0.1, 1, live * sin(t * 9) * 0.3, 0.1, 0, 1, -0.2, -1, -0.5); act = 'wave'; }
      if (p.off) grip(1, 0.42, 1.14, 0.32, 0.9, -0.2, 0.1, 0, 0.2, -1, -0.4, -1, 0.5);
      if (busy) { const w = live * sin(t * 2.1 + f.sway) * 0.006; gripChest(1, 0.25 + w, 1.2, 0.055, 0.42, 0.88, -0.12, 0.1, 0.1, 1, -0.25, -1, 0.45); if ((f.seed | 0) % 3 === 0 && pose !== 'walk') gripChest(-1, 0.25, 1.17, -0.02, 0.45, 0.8, 0.35, 0.1, 0.1, -1, -0.25, -1, -0.45); }
      const both = (put, s1, ...a) => { for (const s of [1, -1]) if (!(busy && s > 0) && !((cup || brolly) && s < 0) && !hold[s > 0 ? 0 : 1].on) onChest(put, s, ...a.map((v) => (Array.isArray(v) ? v[0] * s : v))); };
      if (brolly) gripChest(-1, 0.2, 1.2 + swing * 0.006, -0.15, 1, 0, 0.12, -0.1, 1, 0.16, -0.5, -1, -0.45);
      // A white cane sweeps from side to side ahead; a stick goes down with the opposite foot.
      let tx = 0, ty = 0, tz = 0; if (helped === 'white') { tx = 1.2; ty = 0.03; tz = 0.08 - swing * 0.3; gripChest(1, 0.3, 1.02, 0.09 - swing * 0.03, 0.75, -0.6, -0.1, 0.3, 0.8, -0.3, -0.4, -1, 0.5); } else if (helped) { const l = legs[1]; tx = l.x + 0.1; ty = max(0, l.y - J.ankle - (l.tilt < 0 ? -l.tilt * 0.12 : 0)); tz = 0.27; const hx = 0.1 + tx * 0.4; grip(1, hx, ty + Math.sqrt(0.774 - (tx - hx) ** 2), 0.27, 0.95, -0.25, 0, 0, 0.3, -1, -0.6, -0.4, 0.5); }
      if (gawk && !helped && !busy && !carried) {
        const w = live * sin(t * 2.3 + f.sway) * 0.02; act = 'gawk' + gawk;
        if (gawk === 1) { onChest(open, 1, 0.4, 1.13 + w, 0.13, 0.95, -0.15, -0.1, 0, 0.75, 0.65, -0.4, -1, 0.4); if (!cup) grip(-1, 0.13, 0.7, -0.14, 0.5, -0.8, 0.1, 0.4, 0, 0.9, -0.7, 0.1, -0.7); }
        if (gawk === 2) { gripChest(1, 0.055, 1.605, 0.108, 0.2, 0.95, -0.12, 0.9, -0.2, 0.2, -0.2, -1, 0.75); if (!cup) onChest(open, -1, 0.17, 1.15, 0.02, 0.1, 0.15, 1, 0.3, 1, 0, -0.1, -1, -0.4); }
        if (gawk === 3) { onChest(open, 1, 0.135, 1.53, 0.012, 0.1, 0.65, -0.7, 0.2, 0.7, 0.6, 0.1, -1, 0.5); if (!cup) onChest(open, -1, 0.17, 1.12, 0.05, 0.05, 0.1, 1, 0.3, 1, 0, -0.1, -1, -0.4); }
        if (gawk === 4) { gripChest(1, 0.31, 1.36 + w * 0.3, 0.04, 0.2, 0.97, -0.1, 0.1, 0.1, 1, -0.2, -1, 0.5); if (!cup) gripChest(-1, 0.3, 1.33 + w * 0.3, -0.02, 0.3, 0.9, 0.3, 0.1, 0.1, -1, -0.2, -1, -0.5); }
      }
      if (carried === 'box') for (const s of [1, -1]) onChest(open, s, 0.37, 0.98, s * 0.2, 0.95, 0.1, 0, 0, 0.25, -s, -0.6, -1, s * 0.25);
      if (carried === 'violin' && !helped && !busy) grip(1, 0.02, 0.76, 0.27, 0.1, -1, 0, 1, 0, 0, -0.7, 0.1, 0.4);
      if (cup) gripChest(-1, 0.25, 1.13 + swing * 0.012, -0.17, 0.95, 0.1, 0.12, 0, 1, 0, -0.5, -1, -0.35);
      if (pose === 'walk' && !p.off && !run && f.habit === 'straps' && !carried && !helped && !gawk) both(grip, 1, 0.14, 1.26, [0.118], -0.12, 0.95, [-0.35], 0.1, 0, [1], -0.35, -1, [0.45]);
      if ((pose === 'walk' || pose === 'stand') && f.habit === 'pockets' && !p.off && !run && !p.talk && !carried && !helped && !gawk) { if (f.kind === 'hoodie') both(grip, 1, 0.062, 1.0, [0.06], 0.3, -0.3, [-1], 1, 0.2, 0, -1, -0.5, [0.45]); else both(grip, 1, 0.03, 0.885, [0.18], 0.12, -1, [-0.1], 1, 0.2, 0, -1, -0.3, [0.3]); }
      if (pose === 'stand' && !fall && !hold[1].on && !carried) {
        // Talking, the hands talk too. Otherwise each person has their own way to stand.
        if ((mate || p.talk) && talks && !busy) { const a = live * sin(t * 4.1 + f.sway), b = live * sin(t * 2.7); if (!hold[0].on) onChest(open, 1, 0.27 + 0.03 * b, 1.13 + a * 0.05, 0.17 + b * 0.05, 0.9, 0.35 + a * 0.2, -0.15, 0, 0.65, 0.75, -0.4, -1, 0.35); if (f.seed % 2 > 0.8 && !brolly) onChest(open, -1, 0.26, 1.1 - a * 0.04, -0.17 - b * 0.04, 0.9, 0.25 - a * 0.2, 0.15, 0, 0.65, -0.75, -0.4, -1, -0.35); act = 'talk'; }
        else if (brolly || helped) act = 'held'; else if (f.arms === 'cross' && !busy && f.bust < 0.3) { gripChest(1, 0.165, 1.17, -0.105, 0.05, 0.25, -1, 0.3, 1, 0, -0.1, -1, 0.35); gripChest(-1, 0.185, 1.205, 0.1, 0.05, 0.2, 1, 0.3, 1, 0, -0.1, -1, -0.35); act = 'cross'; }
        else if (f.arms === 'hip' && !busy) onChest(open, -1, 0.02, 0.985, -0.165, 0.7, -0.6, 0.3, 0, -1, -0.3, -0.7, 0, -1); else if (f.arms === 'clasp' && !busy) { gripChest(1, 0.17, 0.93, -0.015, 0.15, -0.35, -0.9, 0.7, 0.4, 0, -0.5, -0.3, 0.6); gripChest(-1, 0.19, 0.915, 0.015, 0.15, -0.35, 0.9, 0.7, 0.4, 0, -0.5, -0.3, -0.6); }
      }
      if (pose === 'seat') { const w = (f.sway * 7) % 3; if (w >= 2 && !busy && !brolly) { gripChest(1, 0.33, 0.86, -0.02, 0.75, -0.3, -0.5, 0.2, 0.8, 0, -0.4, -0.9, 0.35); gripChest(-1, 0.33, 0.86, 0.02, 0.75, -0.3, 0.5, 0.2, 0.8, 0, -0.4, -0.9, -0.35); } else for (const s of [1, -1]) if (!hold[s > 0 ? 0 : 1].on) open(s, 0.2 + 0.05 * s * f.slump * 10, py + 0.062, s * (0.1 + f.slump * 0.3), 0.9, -0.15, -s * 0.3, 0.2, 0, -s, -0.9, -0.5, s * 0.35); }
      if (pose === 'lift') for (const s of [1, -1]) grip(s, 0.42, mix(0.96, 0.8, p.pull || 0), s * 0.07, 0.9, -0.3, 0, 0, 1, 0, -0.3, -1, s * 0.4);
      for (const s of [1, -1]) {
        const i = s > 0 ? 0 : 1, h = hold[i], ay = J.shoulder - J.chest;
        const sx = chest[1] * ay + chest[2] * s * sw + chest[3], sy = chest[5] * ay + chest[6] * s * sw + chest[7], sz = chest[9] * ay + chest[10] * s * sw + chest[11];
        if (h.on) {
          // The palm is a little way off the wrist, on the inner side of the hand.
          const nx = -(h.ty * h.dz - h.tz * h.dy), ny = -(h.tz * h.dx - h.tx * h.dz), nz = -(h.tx * h.dy - h.ty * h.dx), nl = (hypot(nx, ny, nz) || 1) * -s, k = 0.032 / nl, wx = h.x - h.dx * 0.082 - nx * k, wy = h.y - h.dy * 0.082 - ny * k, wz = h.z - h.dz * 0.082 - nz * k;
          reach(upper[i], fore[i], sx, sy, sz, wx, wy, wz, 0.28, 0.26, h.px, h.py, h.pz, -1); const v = fore[i], ex = v[3] - v[1] * 0.26, ey = v[7] - v[5] * 0.26, ez = v[11] - v[9] * 0.26; aim(fist[i], ex, ey, ez, ex + h.dx, ey + h.dy, ez + h.dz, h.tx, h.ty, h.tz);
        } else {
          const w = -s * swing, busyArm = f.gait * min(1.15, 0.45 + M.v * 0.42); let a = w * mix(0.4, 0.72, run) * busyArm - 0.02 - run * 0.12, k = mix(0.2 + 0.05 * f.gait + max(0, w) * 0.3 * busyArm + walk * 0.1, 1.5 + w * 0.3, run), out = 0.075 + max(0, f.grow[0]) * 0.5 + run * 0.07 + (f.bag === 'tote' && s < 0 ? 0.3 : 0), tw = 0.25 + 0.3 * run;
          if (pose === 'uni') { a = 0.25 + live * sin(t * 4 + s) * 0.15; k = 0.45; out = 1.05 + live * sin(t * 3.1) * s * 0.22 + lean * s * 0.5; } if (pose === 'board') { a = (s > 0 ? -0.1 : 0.2) + live * 0.12 * sin(t * 1.1); k = 0.45; out = 0.45 + live * sin(t * 1.9 + s) * 0.1 + abs(lean) * 0.7 + brake * 0.4; } if (pose === 'skate') { a = sin(spinning) * s * 0.75 * M.push + 0.12; k = 0.7; out = 0.3 + brake * 0.4; tw = 0.5; } if (pose === 'stand') { a = 0.03 + live * sin(u * 0.5 + s) * 0.03; k = 0.22 + f.slump; }
          joint(upper[i], null, sx, sy, sz, a, -s * out, s * tw); joint(fore[i], upper[i], 0, -0.28, 0, k, 0, 0); joint(fist[i], fore[i], 0, -0.26, 0, 0.12, s * 0.06, s * -0.1);
        }
        const l = legs[i], hx = hips[1] * -0.05 + hips[2] * s * hw + hips[3], hy = hips[5] * -0.05 + hips[6] * s * hw + hips[7], hz = hips[9] * -0.05 + hips[10] * s * hw + hips[11];
        reach(thigh[i], shin[i], hx, hy, hz, l.x, l.y, l.z, 0.42, 0.4, l.kx, l.ky, l.kz, 1); const v = shin[i]; joint(sole[i], null, v[3] - v[1] * 0.4, v[7] - v[5] * 0.4, v[11] - v[9] * 0.4, l.tilt, 0, -l.out);
      }
      // Changing from one pose to another takes a moment: the bones go from where they were to where they should be. Arms can change on their own.
      if (fine) {
        const now = pose + fall, armsNow = `${hold[0].on}${hold[1].on}${act}`; if (M.last && dt >= 0) { if (M.key && M.key !== now) { M.from = Float32Array.from(M.last); M.at = t; M.took = took; } else if (M.arms !== armsNow) { M.from2 = Float32Array.from(M.last); M.at2 = t; } } M.key = now; M.arms = armsNow;
        for (const [from, k, a, b] of [[M.from2, (t - M.at2) / 0.3, 3, 9], [M.from, (t - M.at) / M.took, 0, 15]]) if (from && k < 1) { const w = k * k * (3 - 2 * k); for (let j = a; j < b; j++) { const o = FRAMES[j]; for (let i = 0; i < 12; i++) o[i] = from[j * 12 + i] + (o[i] - from[j * 12 + i]) * w; for (let i = 0; i < 3; i++) { const L = 1 / (hypot(o[i], o[i + 4], o[i + 8]) || 1); o[i] *= L; o[i + 4] *= L; o[i + 8] *= L; } } }
        if (!M.last) M.last = new Float32Array(180); for (let j = 0; j < 15; j++) M.last.set(FRAMES[j], j * 12);
      } else { M.last = null; M.key = ''; }
      for (const s of [1, -1]) { const i = s > 0 ? 0 : 1; bone(row, 3 + i, upper[i], 0, J.shoulder, s * J.wide); bone(row, 5 + i, fore[i], 0, J.elbow, s * J.wide); bone(row, 7 + i, fist[i], 0, J.wrist, s * J.wide); bone(row, 9 + i, thigh[i], 0, J.hip, s * J.legs); bone(row, 11 + i, shin[i], 0, J.knee, s * J.legs); bone(row, 13 + i, sole[i], 0, J.ankle, s * J.legs); }
      bone(row, 0, hips, 0, J.pelvis, 0); bone(row, 1, chest, 0, J.chest, 0); bone(row, 2, head, 0.005, J.head, 0);

      // Which parts to show.
      let lo = 0, hi = 0, more = 0, woolly = false; const on = (k) => { const i = P[k]; if (i < 24) lo += 2 ** i; else if (i < 48) hi += 2 ** (i - 24); else more += 2 ** (i - 48); };
      // In snow everybody wraps up but the odd student, about one in fifteen, who is in shorts whatever the weather. In rain most arms and many legs are covered.
      const hardy = cold && !own && !p.like && f.chill < 0.07, wrapped = cold && !hardy, coat = wrapped ? f.coat : '', thick = f.kind === 'hoodie' || f.kind === 'sweat' || f.kind === 'open' || f.kind === 'zip' || cold || (wet && f.slick), hooded = (wet || cold) && !brolly && !helmet && !f.hat && !own && f.hair !== 'wrap' && ((f.kind === 'hoodie' && !coat) || (wet && f.slick)), short = f.legs === 'shorts' || f.legs === 'skirt', cut = hardy ? 'shorts' : short && (cold || (wet && !p.like && f.chill < 0.6)) ? (f.legs === 'skirt' ? 'slim' : 'jeans') : f.legs === 'chino' ? 'jeans' : f.legs;
      on(thick ? 'shell' : 'tee'); if (thick || f.kind === 'long' || f.kind === 'button' || (wet && !own && f.chill < 0.75)) on('longSleeve'); else { on('shortSleeve'); on('armbare'); } if (!coat && !hooded && (f.kind === 'hoodie' || (f.kind === 'zip' && f.sway > 3) || cold)) on('hood'); if (f.kind === 'hoodie' && !coat) on('pocket'); if (coat) on('collar'); if (coat === 'wool') on('coat'); if (wrapped && !hooded && f.hair !== 'wrap' && (own || f.chill > 0.4)) on('scarf');
      on(cut); if (cut === 'shorts' || cut === 'skirt') on('legbare'); const skates = p.kind === 'skates' && pose !== 'walk'; if (!skates) { if (level(p.x, p.y) === 2) on('shoe'); else { if (f.sock && cut !== 'slim') on('sock'); if (cut === 'jeans' && !f.sock) on('legbare'); on('shoe'); if (f.boots || wrapped) on('boot'); } }
      const cover = helmet || f.hat, wool = wrapped && !helmet && f.hair !== 'wrap' && (f.hat === 'cap' || f.hat === 'capBack' ? !p.like : !f.hat && (own || f.chill < 0.8) && f.hair !== 'afro' && f.hair !== 'bun') && !hooded; const cutHair = hooded || (wool && f.hair === 'messy') ? 'crop' : wool && f.hair === 'curly' ? 'bob' : helmet && !FLAT.has(f.hair) && f.hair !== 'wrap' ? 'crop' : f.hair; on(cutHair); if (cutHair === 'pony' || cutHair === 'bun' || cutHair === 'braid') on('sleek'); else if (cutHair === 'bob' || cutHair === 'long') on('fall'); if (hooded) on('hoodUp'); else if (helmet) on('helmet'); else if (wool) { on('beanie'); if (f.sway > 3.4) on('bobble'); woolly = true; } else if (wrapped && !f.hat && f.hair !== 'wrap' && f.chill > 0.3) on('phones'); else if (f.hat) on(f.hat); if (f.phones && !wrapped && !cover && !cold && !hooded) on('phones'); if (f.glasses) on(f.glasses);
      const bag = f.bag; if (bag) { on(bag); if (bag === 'pack' && f.bottle) on('flaskPack'); } on(hold[0].fist ? 'gripR' : 'openR'); on(hold[1].fist ? 'gripL' : 'openL'); if (busy || (!helped && (gawk === 2 || gawk === 4))) on('phone'); if (cup) on(f.holds); if (brolly) on('umbrella');
      if (!f.inks) { f.inks = new Float32Array(48); f.colours.forEach((h, i) => { const c = col(h); f.inks.set([c.r, c.g, c.b, 1], i * 4); }); } D.set(f.inks, (row * WIDE + 45) * 4); if (wrapped) colour(row, 9, f.gloves); if (coat) colour(row, 1, f.coatHue); if (cold && f.kind === 'dress') colour(row, 3, '#222326'); if (woolly) colour(row, 8, f.gloves); if (helmet && f.hat !== 'helmet') colour(row, 8, own ? '#eceae4' : f.colours[7]);
      const blink = near && !calm && (t * 0.9 + f.sway * 3) % 3.7 < 0.11; const legsLook = f.look - (f.look % 16); texel(row, 57, lo, hi, coat ? { puffer: 12, wool: 13, ski: 14 }[coat] + (legsLook > 63 ? 0 : legsLook) : f.look, f.seed); const [g0, g1, g2, g3] = f.grow, pad = coat === 'puffer' ? 1 : coat ? 0.5 : 0; texel(row, 58, g0 + pad * 0.05, g1 + pad * 0.12, g2 + pad * 0.14, g3 + pad * 0.03); texel(row, 59, blink ? 7 : f.eyes, (p.down > 0 || p.held || gawk || pose === 'aid') && (f.mouth < 4 || f.mouth === 7) ? 2 : f.mouth, f.bust, more); show(folk, p.x, p.y, row, own);
      if (far) { const a = row * WIDE * 4; (M.keep || (M.keep = new Float32Array(WIDE * 4))).set(D.subarray(a, a + WIDE * 4)); } else M.keep = null;
      if (riding || pose === 'board') vehicle(p.kind || 'scooter', p.x, p.y, p.dir, p.tone || p.paint || '#dfe3e6', { roll: pose === 'uni' ? spinning : (M.wheel / (pose === 'ride' ? 0.115 : 0.335)) % 6.28318, steer, crank: spinning, lean: pose === 'board' ? SC.clamp(p.lean || 0, -0.3, 0.3) * 0.5 : roll });
      if (helped && fine && used < TALL) { const h = hold[0], i = fist[0], px = i[3] - i[1] * 0.08, py = i[7] - i[5] * 0.08, pz = i[11] - i[9] * 0.08; let ax = tx - px, ay = ty + 0.01 - py, az = tz - pz; const L = hypot(ax, ay, az), W2 = hypot(ax, az) || 1; ax /= L; ay /= L; az /= L; const zx = -az * L / W2, zz = ax * L / W2; part.set([ax, -zz * ay, zx, px, ay, zz * ax - zx * az, 0, py, az, zx * ay, zz, pz]); const r = used++, w = helped === 'white'; bone(r, 0, part, w ? -0.72 : 0, w ? 0.016 : 0, 0); texel(r, 57, 2 ** SC.RIDE[w ? 'cane' : 'stick'], 0, 0, 0); texel(r, 58, 0, 0, 0, 0); texel(r, 59, 0, 0, 0, 0); show(rides, p.x, p.y, r); }
      if (p.chair) chairs = true; if (p.chair) vehicle('chair', p.x, p.y, p.dir, '#2f4a6d');
      if (skates && used < TALL) { const r = used++; for (const i of [0, 1]) { const z = (i ? -1 : 1) * J.legs; bone(r, i, sole[i], 0, J.ankle, z); bone(r, 2 + i, shin[i], 0, J.knee, z); } texel(r, 57, 2 ** SC.RIDE.skates, 0, 0, 0); texel(r, 58, 0, 0, 0, 0); texel(r, 59, 0, 0, 0, 0); show(rides, p.x, p.y, r); }
      // What they carry: held in front or at their side while they walk, on the ground beside them after a fall.
      if (p.carry && !(p.carry === 'cane' && helped)) { const c = cos(p.dir), n = sin(p.dir), lay = (a, b, turn, up, lean = 0) => vehicle(p.carry, p.x + c * a - n * b, p.y + n * a + c * b, p.dir + turn, '#a9855c', { up, lean }); if (!carried) lay(0.55, 0.65, 0.3, 0); else if (p.carry === 'box') lay(0.42, 0, 0, 0.93 + hips[7] - J.pelvis); else lay(0.02, 0.37, 0, 0.6 + hips[7] - J.pelvis, -PI / 2); }
    }

    // You: a red hoodie, a dark pack and a white helmet, so you stand out from behind.
    const ME = { own: true, shirt: '#92172a', hair: '#3a261a', skin: '#d3a078', bag: '#2b3238', paint: '#b81c2c', traits: { own: true, hair: 'crop', hat: 'none', top: 'hoodie', legs: 'jeans', pants: '#33445f', shoes: '#e8e5dd', tall: 1, girth: 0, belly: 0, form: 0.3, glasses: 'none', print: 0, mouth: 1 } };
    const ELI = { own: true, bare: true, shirt: '#3f6f78', hair: '#2b1d16', skin: '#98643f', bag: '#8a5f3a', step: 0, v: 1, traits: { own: true, hair: 'curly', hat: 'none', top: 'sweat', legs: 'jeans', pants: '#3a3a3c', shoes: '#e8e5dd', tall: 0.98, girth: -0.03, belly: 0, form: 0.4, glasses: 'none', print: 0, mouth: 0 } }, self = {}, loafers = {};
    for (const p of [ME, ELI]) { p.look = dress(p, p.traits); p.look.hat = p.look.glasses = p.look.holds = ''; p.look.phones = p.look.boots = p.look.helmet = false; p.look.habit = 'swing'; p.look.slump = 0.02; } ME.look.bottle = true; ME.look.gloves = '#26272a'; ELI.look.gloves = '#8a5f3a'; ME.look.colours[8] = '#5f7f8c'; ELI.look.habit = 'straps';
    // How far to the side somebody holds their ride: it comes out from under them as they step off.
    const sides = new WeakMap(), aside = (key, to, t) => { let a = sides.get(key); if (!a) sides.set(key, a = { k: to, t }); const dt = t - a.t; a.k = dt < 0 || dt > 0.4 ? to : to ? min(to, a.k + dt * 1.6) : max(0, a.k - dt * 3); a.t = t; return a.k; };
    // A ride that has thrown its rider goes over, skids a little way and spins round, and is stood up again at the end.
    const wreck = (key, kind, r, t, hex) => { const M = mind(key), age = t - M.since, a = min(calm ? 1 : max(0, age / 0.3), max(0, r.down / 0.35), 1), k = a * a * (3 - 2 * a), slid = 1 - Math.exp(-max(0, age) * 3.2), c = cos(r.dir), n = sin(r.dir), on = 0.35 + slid * 0.75, off = 0.55 * k; vehicle(kind, r.x + (c * on * k - n * off), r.y + (n * on * k + c * off), r.dir - (0.15 + slid * 0.75) * k, hex, { tip: 1.42 * k * (1 + 0.12 * sin(min(1, age / 0.5) * PI * 2) * (age < 0.5 ? 1 : 0)), steer: 0.5 * k, pitch: 0, roll: slid * 9 }); };
    // Helping somebody up: over to them, down on one knee, a few words, both hands to pull them up, a word more, and back to the ride.
    const aid = { s: null }, helping = (you, s, me, t, beside) => {
      const p = s.ped; if (aid.s !== s) { const d = atan2(p.y - me.y, p.x - me.x); Object.assign(aid, { s, t, d, x: p.x - cos(d) * 0.8, y: p.y - sin(d) * 0.8, px: p.x, py: p.y }); } const e = t - aid.t, going = step(0, 0.8, e), back = step(0.85, 0, s.t), k = going * (1 - back); p.held = true; p.watch = you; p.hand = undefined; beside(me.x, me.y, me.dir, { lean: -0.08 });
      Object.assign(you, { x: mix(me.x, aid.x, k), y: mix(me.y, aid.y, k), dir: back > 0 ? aid.d + PI * back : aid.d, watch: back > 0.1 ? null : p, kind: 'none', lean: 0, off: false }); if (p.down > 0 && p.down < 1) p.hand = SC.angle(aid.d + PI - p.dir); you.pull = p.down > 0 ? min(1, p.down) : 0; you.talk = true; you.mate = p;
      person(you, going < 1 || back > 0 ? 'walk' : p.down > 1 ? 'aid' : p.down > 0 ? 'lift' : 'stand', t, ME);
    };
    const RIDE = { scooter: 'ride', bike: 'bike', skates: 'skate', unicycle: 'uni', board: 'board' }, tones = new WeakMap(), tone = (r) => { let c = tones.get(r); if (!c) tones.set(r, c = some(rngOf((r.v || 1) + (r.sway || 0)), WHEELS[r.kind === 'scooter' ? 'scooter' : 'bike'])); return c; };

    // Eli walks beside you, on the right or else the left. Where a wall or a planter is in the way he drops in behind and follows your own trail until there is room again.
    const trail = [], friend = (me, w) => {
      const free = (x, y) => !w || (w.surface(x, y) !== SC.SURF.WALL && !w.collide({ x, y }, 0.28)), way = (a, x, y) => { const n = Math.ceil(hypot(x - a.x, y - a.y) / 0.25); for (let i = 1; i <= n; i++) if (!free(a.x + ((x - a.x) * i) / n, a.y + ((y - a.y) * i) / n)) return false; return true; };
      const last = trail[trail.length - 1], d = last ? hypot(me.x - last.x, me.y - last.y) : 9; if (d > 3) trail.length = 0; if (d > 0.3) { trail.push({ x: me.x, y: me.y }); if (trail.length > 60) trail.shift(); }
      const beside = [1, -1].map((s) => ({ x: me.x - sin(me.dir) * 1.1 * s, y: me.y + cos(me.dir) * 1.1 * s })).filter((q) => way(me, q.x, q.y)), lost = !(hypot(ELI.x - me.x, ELI.y - me.y) < 12), behind = trail.filter((q) => hypot(q.x - me.x, q.y - me.y) > 1.1);
      // Never through you: from one side to the other he goes round the back.
      const round = (q) => { const ax = q.x - ELI.x, ay = q.y - ELI.y, k = SC.clamp(((me.x - ELI.x) * ax + (me.y - ELI.y) * ay) / (ax * ax + ay * ay || 1), 0, 1); return hypot(ELI.x + ax * k - me.x, ELI.y + ay * k - me.y) > 0.5; };
      let to = lost ? beside[0] : beside.find((q) => round(q) && way(ELI, q.x, q.y)), follow = false; if (!to) { follow = true; if (!lost) for (let i = behind.length - 1; i >= 0 && !to; i--) if (way(ELI, behind[i].x, behind[i].y)) to = behind[i]; if (!to) to = behind[behind.length - 1] || trail[0]; }
      const dx = to.x - ELI.x, dy = to.y - ELI.y, far = hypot(dx, dy), k = lost ? 1 : min(0.1 * tick * 60, ((hypot(me.vx || 0, me.vy || 0) + 2.5) * tick) / (far || 1), 1); if (lost) { ELI.x = to.x; ELI.y = to.y; ELI.dir = me.dir; } else { ELI.x += dx * k; ELI.y += dy * k; }
      ELI.dir = SC.angle(ELI.dir + SC.angle((follow && far > 0.4 ? atan2(dy, dx) : me.dir) - ELI.dir) * min(1, tick * 8));
    };

    return function draw(g) {
      used = 0; chairs = false; for (const m of all) m.geometry.instanceCount = 0;
      const { me, traffic, scene: s } = g, kind = g.kind || 'scooter', t = g.time || 0; tick = SC.clamp(t - clock, 0, 0.1); clock = t; beat++; eyeX = me.x; eyeY = me.y; weather = g.conditions ? g.conditions().sky : traffic.sky || g.sky || 'clear';
      // Nobody needs drawing who is well behind the view, unless it can turn round.
      const c = cos(me.dir), n = sin(me.dir), turned = g.mode === 'title' || g.look || s, inView = (p, far) => { const x = p.x - me.x, y = p.y - me.y, d = hypot(x, y); return d < far && (turned || d < 26 || x * c + y * n > -0.55 * d); };
      if (g.mode !== 'title') {
        const down = me.down > 0, bare = !!g.walk, you = Object.assign(self, ME, me, { kind: bare ? '' : kind, bare, tone: ME.paint, look: ME.look, fell: false, mate: null, watch: null, talk: false, wave: false, pull: 0 }), beside = (x, y, dir, o) => vehicle(kind, x, y, dir, ME.paint, { steer: 0.15, ...o });
        if (s && s.type === 'hit' && s.phase === 'help') helping(you, s, me, t, beside);
        else if (down && !g.walk && !me.held) { person(you, 'sit', t, ME); wreck(ME, kind, me, t, ME.paint); }
        else if (me.off || aside(ME, 0, t) > 0.02) { const k = aside(ME, me.off ? 0.5 : 0, t); person(you, me.off ? 'walk' : RIDE[kind], t, ME); if (me.off) beside(me.x - n * k + c * 0.05, me.y + c * k + n * 0.05, me.dir, { lean: -0.05 }); }
        else { if (s) { you.watch = s.ped; you.wave = s.phase === 'sorry' || s.phase === 'wave'; you.talk = bare; you.mate = bare ? s.ped : null; } you.fell = bare && s && s.phase === 'choose'; person(you, g.walk ? (down || you.fell ? 'sit' : s ? 'stand' : 'walk') : RIDE[kind], t, ME); }
        if (g.pal) {
          friend(me, g.world); ELI.step = me.step + 1; ELI.mate = me; person(ELI, 'walk', t);
        }
      }
      // People who are not going anywhere: on about a third of the benches, and wherever SC.still[map id] puts them.
      const Wd = g.world, id = Wd && Wd.map && Wd.map.id;
      if (id && loafers.id !== id) {
        const r = SC.rng(77), at = (x, y, dir, pose, more) => ({ x, y, dir, pose, pace: 1 + r(), side: r(), step: 0, phone: r() < 0.42, ...more }), L = ((SC.still || {})[id] || []).map((q) => at(...q)); loafers.fixed = L.length;
        if (Wd.things) for (const q of Wd.things.benches) if (r() < 0.32) { const two = r() < 0.4, on = (two ? [-0.42, 0.42] : [r() - 0.5]).map((o) => at(q.x - sin(q.dir) * o, q.y + cos(q.dir) * o, q.dir, 'seat')); L.push(...on); if (r() < 0.28) { const o = r() < 0.5 ? 1.45 : -1.45, w = at(q.x - sin(q.dir) * o, q.y + cos(q.dir) * o, q.dir, 'seat'); w.chair = true; if (Wd.surface(w.x, w.y) !== SC.SURF.WALL) L.push(w); } }
        // Whoever is close by is company: they talk to each other, and put the phone away.
        for (const p of L) { const m = L.find((o) => o !== p && hypot(o.x - p.x, o.y - p.y) < 1.8); if (m && !p.mate) { p.mate = m; if (p.phone) p.phone = r() < 0.3; } } Object.assign(loafers, { id, list: L });
      }
      // In rain and snow the benches empty, but people still wait for the bus.
      const dry = weather === 'clear' || weather === 'dusk', L = loafers.list || [];
      for (const r of traffic.riders) {
        if (!inView(r, 130)) continue; const cx = cos(r.dir), cy = sin(r.dir), ride = { steer: 0.1 }; r.tone = tone(r);
        if (r.down > 0) { person(r, 'sit', t); wreck(r, r.kind, r, t, r.tone); }
        else if (r.stop || r.walking) { const k = aside(r, 0.5, t); r.off = r.walking && r.kind !== 'skates' && r.kind !== 'board' && r.kind !== 'unicycle'; r.talk = !!r.stop; r.watch = r.stop ? me : null; person(r, r.stop ? 'stand' : 'walk', t); r.off = false; vehicle(r.kind, r.x - cy * k + cx * 0.05, r.y + cx * k + cy * 0.05, r.dir, r.tone, ride); }
        else { aside(r, 0, t); person(r, RIDE[r.kind], t); }
      }
      for (const p of traffic.peds) if (p.lead) p.lead.mate = p; else if (p.mate && (p.mate.gone || p.mate.lead !== p)) p.mate = null;
      for (const p of traffic.peds) if (inView(p, 115)) person(p, p.down > 0 ? 'sit' : 'walk', t);
      for (let i = 0, k = dry ? L.length : loafers.fixed || 0; i < k; i++) if (inView(L[i], 90)) person(L[i], L[i].pose, t);
      for (const m of folk) m.geometry.setDrawRange(0, weather === 'snow' ? Infinity : weather === 'rain' ? m.geometry.rain : m.geometry.core); for (const m of rides) m.geometry.setDrawRange(0, chairs ? Infinity : m.geometry.core);
      for (const m of all) { m.visible = m.geometry.instanceCount > 0; m.geometry.attributes.who.needsUpdate = m.visible; } paint.rows.needsUpdate = true;
    };
  };
})((globalThis.SC = globalThis.SC || {}));
