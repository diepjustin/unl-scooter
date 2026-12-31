// Builds the fixed parts of campus in 3D: ground, streets, buildings, doors.
// World x is east, world y (south) becomes three.js z, and height is three.js y.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE;
  SC.tint = (hex) => new (T().Color)(hex).convertSRGBToLinear();

  // Phones and tablets close a page that holds too much memory. There, large pictures are kept at half their size, and only those lately seen
  // stay on the graphics chip. A picture let go is painted again when it next comes into view. Building also stops for breath now and then, so the phone can clear up.
  SC.lite = Math.min(globalThis.innerWidth || 1e4, globalThis.innerHeight || 1e4) < 600 || !!globalThis.matchMedia?.('(pointer: coarse)').matches;
  SC.breath = () => new Promise((r) => setTimeout(r));
  // Building goes in short turns, so a tap on the title screen is answered while campus goes up behind it. far: how much of the work is done, from 0 to 1.
  let bell, begun = 0; const TURN = 14, calls = [];
  SC.turn = (far) => {
    if (far) SC.onFar?.(far); if (performance.now() - begun < TURN) return undefined;
    if (!bell) { bell = new MessageChannel(); bell.port1.onmessage = () => { begun = performance.now(); calls.shift()(); }; }
    return new Promise((r) => { calls.push(r); bell.port2.postMessage(0); });
  };
  // How a picture is painted: by the processor (plain), or by the graphics chip. Phones always use the processor. Safari there does the chip's painting
  // in a program of its own, and the game's million or so small strokes would wait some 20 seconds on it.
  SC.brush = (c, plain) => c.getContext('2d', plain || SC.lite ? { willReadFrequently: true } : undefined);
  // Hands memory back at once, where the browser can. Left to itself, Safari lets hundreds of megabytes pile up first.
  SC.free = (...arrays) => { if (SC.lite) for (const { buffer } of arrays) if (buffer.transfer) buffer.transfer(0); };
  SC.half = (c, plain) => {
    if (!SC.lite || c.width * c.height <= 512 * 256) return c; const s = document.createElement('canvas'); s.width = Math.ceil(c.width / 2); s.height = Math.ceil(c.height / 2);
    const q = SC.brush(s, plain); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, s.width, s.height); c.width = c.height = 0; return s;
  };
  // Pictures go to the graphics chip as the campus is built, packed small (see pack.js), so all of them fit and a ride never waits for one to be painted.
  // A chip that can't read packed ones holds only the lately seen, up to ROOM bytes, and the rest are painted when they come into view.
  const waiting = [], kept = new Set(); let ROOM = 150e6, unsent = 0, total = 0, now = 0, redo = false;
  SC.letGo = function (t, again) {
    if (!SC.lite) t.arrive = (q) => { t.image = q; t.isDataTexture = true; t.needsUpdate = true; }; // from a painter, as plain points
    if (!SC.lite || redo) return t; let held = t.image, version = t.version, used = 0, size = 0, turn = false, tone = ''; const exact = t.type === T().UnsignedShort565Type; t.again = again;
    const empty = () => { if (held) held.width = held.height = 0; held = null; if (t.mipmaps.length) t.mipmaps = []; }, pack = (c) => { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, q = (exact ? SC.packShort : SC.pack)(new Uint32Array(d.buffer), w, h, turn); SC.free(d); return q; };
    const hold = (q) => { empty(); held = q; if (q.sizes) t.mipmaps = q.sizes; };
    Object.defineProperty(t, 'image', { configurable: true, get: () => { if (!held && tone) held = SC.dot(tone); if (!held) { redo = true; try { held = t.again(); } finally { redo = false; } } if ((t.isCompressedTexture || t.isDataTexture) && held.getContext) hold(pack(held)); return held; }, set: (v) => { held = v; } });
    // Three.js looks at the version each time it draws with a picture, which tells when it was last seen.
    Object.defineProperty(t, 'version', { configurable: true, get: () => { used = now; return version; }, set: (v) => { version = v; } });
    // Shows one colour until the picture itself has come.
    t.stand = (c) => { tone = c; empty(); version++; }; const real = () => { if (tone) { tone = ''; version++; } };
    t.onUpdate = () => { if (!held) return; if (tone) { empty(); return; } total -= size; size = held.width * held.height * (t.isCompressedTexture ? (t.format === T().RGB_ETC2_Format ? 0.67 : 1.34) : exact ? 2.7 : 5.3); total += size; kept.add(t); empty(); };
    // A packed picture, made here or by a painter, goes to the chip.
    t.arrive = (q) => { if (size || !SC.chip) return; real(); ROOM = 400e6; if (t.flipY) { turn = true; t.flipY = false; } hold(q); if (exact) { t.isDataTexture = true; t.unpackAlignment = 2; } else { t.isCompressedTexture = true; t.generateMipmaps = false; t.format = q.clear ? T().RGBA_ETC2_EAC_Format : T().RGB_ETC2_Format; } SC.chip.initTexture(t); };
    t.addEventListener('dispose', () => { total -= size; size = 0; kept.delete(t); }); t.idle = () => now - used; t.empty = empty; t.give = (c) => { if (tone) empty(); if (size || held) c.width = c.height = 0; else held = c; };
    const lost = () => { turn = t.flipY; t.arrive(pack(t.again())); }, packs = () => SC.chip && SC.chip.extensions.has('WEBGL_compressed_texture_etc');
    // The same for a large picture painted during a ride: its points are read a few rows at a time, with a yield after each.
    t.strips = function* (c) {
      if (!packs()) { c.width = c.height = 0; real(); return; } const w = c.width, h = c.height, q = c.getContext('2d'), all = new Uint32Array(w * h), rows = Math.ceil(2e5 / w);
      for (let y = 0; y < h; y += rows) { all.set(new Uint32Array(q.getImageData(0, y, w, Math.min(rows, h - y)).data.buffer), y * w); yield; }
      c.width = c.height = 0; if (!size && !SC.painter.points(all.buffer, w, h, t.big, t.flipY, exact, t.arrive, lost)) lost();
    };
    // Once all its settings are known. The colours of a relief are numbers, so each point there is kept exact.
    t.sendOff = () => {
      if (!held || size) return; if (!packs()) { empty(); real(); return; }
      if (SC.painter.pack(held, t.big, t.flipY, exact, t.arrive, lost)) { empty(); return; } turn = t.flipY; if (t.big) held = SC.half(held); t.arrive(pack(held));
    };
    t.send = () => { unsent += held.width * held.height; waiting.push(t); if (unsent > 4e6) SC.sendOff(1); }; if (held) t.send(); return t;
  };
  // The newest picture waits (hold: 1), as it has not been given all its settings yet.
  SC.sendOff = (hold = 0) => { unsent = 0; for (const t of waiting.splice(0, waiting.length - hold)) t.sendOff(); };
  // Once a frame. Lets go of the pictures seen longest ago while there are too many.
  SC.tidy = () => { if (++now % 30 || total < ROOM) return; for (const t of [...kept].sort((a, b) => b.idle() - a.idle())) { if (total < ROOM * 0.8 || t.idle() < 60) break; t.dispose(); } };
  // All of them, when a campus is taken down.
  SC.letAllGo = () => { for (const t of [...kept]) t.dispose(); };
  SC.roomy = () => !SC.lite || total < ROOM * 0.6;
  SC.pictures = () => [kept.size, Math.round(total / 1e6)];
  // One of the pictures in src/pictures.js. The painters paint it, and until they are done it is empty.
  SC.picture = function (name) {
    const G = T(), [w, h, draw, repeat = true] = SC.PICTURES[name], etc = () => !SC.lite || SC.chip?.extensions.has('WEBGL_compressed_texture_etc'); if (redo || !etc()) return SC.canvasTexture(w, h, draw, repeat);
    const t = new G.Texture(); if (repeat) t.wrapS = t.wrapT = G.RepeatWrapping; t.encoding = G.sRGBEncoding; t.anisotropy = 8;
    t.paint = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(SC.brush(c), w, h); return SC.half(c); }; SC.letGo(t, t.paint); if (SC.lite) t.needsUpdate = true;
    if (!SC.painter.picture(name, t)) { if (SC.lite) { t.give(t.paint()); t.send(); } else { t.image = t.paint(); t.needsUpdate = true; } } return t;
  };
  SC.runAll = (bits) => { if (bits && bits.next) while (!bits.next().done); };
  // Small pictures are painted by the processor (plain: true), which is quicker when they are read back or sent on at once.
  // While SC.later is a list, pictures are put on it to be painted when there is time (src/later.js). Until then each has one colour, given by stand.
  // draw may be a generator (function*). It is then painted bit by bit, with a yield after each, and never holds up a ride.
  SC.canvasTexture = function (w, h, draw, repeat = true, plain = false) {
    const blank = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, dab = (c) => { SC.runAll(draw(SC.brush(c, plain), w, h)); return c; }, full = () => dab(blank()), paint = () => SC.half(full(), plain);
    // A painter halves a large picture as it packs it, which saves the page doing so.
    const big = SC.lite && !redo && w * h > 512 * 256 && !(w % 2 || h % 2), wait = !redo && SC.later, c = wait ? null : big ? full() : paint(), t = new (T().CanvasTexture)(c); t.big = big; SC.letGo(t, paint);
    if (wait) wait.push({ t, w, h, draw, stand: SC.lite ? t.stand : (tone) => { t.image = SC.dot(tone); }, * steps() {
      // The browser puts off the strokes themselves until a point is read, so one is, to have them done a few at a time as well.
      const c = blank(), q = SC.brush(c, plain), bits = draw(q, w, h); if (bits && bits.next) while (!bits.next().done) { if (SC.lite) q.getImageData(0, 0, 1, 1); yield; }
      if (big && w * h > 3e5) { yield; yield* t.strips(c); } else if (SC.lite) { t.give(big ? c : SC.half(c, plain)); t.send(); SC.sendOff(); } else { t.image = c; t.needsUpdate = true; if (SC.chip) SC.chip.initTexture(t); }
    } });
    if (repeat) t.wrapS = t.wrapT = T().RepeatWrapping;
    t.encoding = T().sRGBEncoding; t.anisotropy = 8;
    return t;
  };

  // The same shape with its shared corners found, so the graphics chip works each one out once. Small parts are compared more finely.
  SC.slim = function (g) {
    if (g.index || !g.attributes.position || Object.keys(g.morphAttributes).length) return g; const names = Object.keys(g.attributes), kinds = names.map((k) => [k, g.attributes[k].itemSize]), wide = kinds.reduce((n, k) => n + k[1], 0), n = g.attributes.position.count, data = new Float32Array(n * wide); let w = 0;
    for (const [k, s] of kinds) { const a = g.attributes[k].array; for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) data[i * wide + w + j] = a[i * s + j]; w += s; }
    const { used, index } = SC.corners(data, n, wide, SC.stepsOf(kinds).map((v) => v * 8)); if (used > n * 0.8) { SC.free(data); return g; } w = 0;
    for (const [k, s] of kinds) { const q = g.attributes[k], out = new q.array.constructor(used * s); for (let i = 0; i < used; i++) for (let j = 0; j < s; j++) out[i * s + j] = data[i * wide + w + j]; g.setAttribute(k, new (T().BufferAttribute)(out, s, q.normalized)); w += s; } SC.free(data); g.setIndex(new (T().BufferAttribute)(index, 1)); return g;
  };

  // Collects triangles, then turns them into one mesh.
  const WHITE = [1, 1, 1];
  class Soup {
    constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
    tri(a, b, c, n, ua, ub, uc, col) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      if (nx * n[0] + ny * n[1] + nz * n[2] < 0) { let q = b; b = c; c = q; q = ub; ub = uc; uc = q; }
      this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); this.n.push(n[0], n[1], n[2], n[0], n[1], n[2], n[0], n[1], n[2]); this.u.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
      const k = col || WHITE, r = k[0], g = k[1], l = k[2]; this.c.push(r, g, l, r, g, l, r, g, l);
    }
    quad(a, b, c, d, n, uv, col) { this.tri(a, b, c, n, uv[0], uv[1], uv[2], col); this.tri(a, c, d, n, uv[0], uv[2], uv[3], col); }
    // A flat polygon at height y with world-aligned texture.
    flat(rings, y, size, col) {
      const V = T().Vector2, vs = rings.map((r) => r.map((q) => new V(q[0], q[1]))), all = rings.flat();
      for (const f of T().ShapeUtils.triangulateShape(vs[0], vs.slice(1))) {
        const [a, b, c] = f.map((i) => all[i]);
        this.tri([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [0, 1, 0], [a[0] / size, a[1] / size], [b[0] / size, b[1] / size], [c[0] / size, c[1] / size], col);
      }
    }
    // A line with width and rounded joints. square: paving joints run along and across the line, not with the map. 'road': the same, in plain metres.
    ribbon(p, w, size, col, square) {
      const r = w / 2, wide = Math.max(1, Math.round(w / 2.4)); let gone = p[0][0] % 6;
      // Keeps the part of a round end that lies beyond a line through its middle.
      const beyond = (q, mx, my, ux, uy) => { const out = []; q.forEach((a, i) => { const c = q[(i + 1) % q.length], d = (a[0] - mx) * ux + (a[1] - my) * uy, e = (c[0] - mx) * ux + (c[1] - my) * uy; if (d >= 0) out.push(a); if (d >= 0 !== e >= 0) { const t = d / (d - e); out.push([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]); } }); return out; };
      p.forEach((b, i) => {
        let fan = []; for (let k = 0; k < 10; k++) fan.push([b[0] + Math.cos(k * 0.6283) * r, b[1] + Math.sin(k * 0.6283) * r]);
        const o = p[i ? i - 1 : 1] || b, l = Math.hypot(b[0] - o[0], b[1] - o[1]) || 1, ux = ((b[0] - o[0]) / l) * (i ? 1 : -1), uy = ((b[1] - o[1]) / l) * (i ? 1 : -1); if (i) gone += l;
        const uv = square === 'road' ? (q) => { const x = q[0] - b[0], y = q[1] - b[1]; return [y * ux - x * uy, gone + x * ux + y * uy]; } : square ? (q) => { const x = q[0] - b[0], y = q[1] - b[1]; return [((y * ux - x * uy) / w + 0.5) * wide * 0.25, (gone + x * ux + y * uy) / (wide > 1 ? 9.6 : 6)]; } : (q) => [q[0] / size, q[1] / size], at = (q) => [q[0], 0, q[1]];
        // The straight pieces either side cover most of the round end, so only what shows past them is laid: a half circle at each end, a sliver in each bend.
        const c = p[i + 1], m = c && Math.hypot(c[0] - b[0], c[1] - b[1]); if (i) fan = beyond(fan, b[0], b[1], ux, uy); if (m) fan = beyond(fan, b[0], b[1], (b[0] - c[0]) / m, (b[1] - c[1]) / m); if (i && m && Math.abs(ux * (c[1] - b[1]) - uy * (c[0] - b[0])) / m < 0.004 && ux * (c[0] - b[0]) + uy * (c[1] - b[1]) > 0) fan = [];
        for (let k = 1; k < fan.length - 1; k++) this.tri(at(fan[0]), at(fan[k]), at(fan[k + 1]), [0, 1, 0], uv(fan[0]), uv(fan[k]), uv(fan[k + 1]), col);
        if (!i) return;
        const a = p[i - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / L) * r, ny = ((b[0] - a[0]) / L) * r;
        const q = [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
        this.quad(...q.map(at), [0, 1, 0], q.map(uv), col);
      });
    }
    // The same triangles in square tiles, so the parts out of view are not drawn.
    tiles(size = 180) {
      const { p, n, u, c } = this, many = p.length / 9; if (many < 3000) return [this]; const by = new Map(), which = new Uint16Array(many), full = [];
      for (let t = 0; t < many; t++) { const k = Math.floor(p[t * 9] / size) * 65536 + Math.floor(p[t * 9 + 2] / size); let i = by.get(k); if (i === undefined) { by.set(k, i = full.length); full.push(0); } which[t] = i; full[i]++; }
      const out = full.map((m) => Object.assign(new Soup(), { p: new Float32Array(m * 9), n: new Float32Array(m * 9), u: new Float32Array(m * 6), c: new Float32Array(m * 9) })); full.fill(0);
      for (let t = 0; t < many; t++) { const s = out[which[t]], at = full[which[t]]++, a = at * 9, b = t * 9; for (let i = 0; i < 9; i++) { s.p[a + i] = p[b + i]; s.n[a + i] = n[b + i]; s.c[a + i] = c[b + i]; } for (let i = 0; i < 6; i++) s.u[at * 6 + i] = u[t * 6 + i]; }
      return out;
    }
    mesh(mat) {
      const G = T(), g = new G.BufferGeometry(), f = (a, n) => (a instanceof Float32Array ? new G.BufferAttribute(a, n) : new G.Float32BufferAttribute(a, n));
      g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('color', f(this.c, 3));
      g.loose = true; return new G.Mesh(g, mat); // loose: made for this one mesh, so its numbers can go once the mesh has been joined to others.
    }
  }
  SC.Soup = Soup;

  SC.buildScene = async function (map, scene, world, paints) {
    const turn = SC.turn; await SC.paintGround(); await turn(0.12); SC.groundMap(map, world); await turn(); SC.lawns = []; // Raised lawns built in the area files, so snow reaches them too.
    const G = T(), mats = {}, sky = [], land = world.land, tex = SC.groundTextures(), { grass: grassTex, snow: snowTex, slab, paver, squares, road, tar } = tex;
    const ground = (soup, t, order, color = '#ffffff', extra) => {
      const { kind, ...rest } = extra || {}, m = Object.assign(SC.groundMaterial(t, color, true, kind || (order <= -28.5 ? 'lawn' : undefined)), rest);
      for (const part of SC.drape(soup, land).tiles()) { const mesh = part.mesh(m); mesh.renderOrder = order; mesh.receiveShadow = true; scene.add(mesh); }
      return m;
    };
    const plain = SC.canvasTexture(4, 4, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 4); });
    const LAWN = { kind: 'lawn' }, SLAB = { kind: 'slab' }, BRICK = { kind: 'brick' }, ROAD = { kind: 'road' }, PAINT = { kind: 'paint' }, BARK = { kind: 'mulch' };
    mats.grass = SC.groundMaterial(grassTex, '#ffffff'); const hills = SC.landMesh(land, mats.grass); hills.renderOrder = -30; scene.add(hills); for (const o of hills.children.slice()) scene.add(o); await turn();
    const by = (k) => map.areas.filter((a) => a.k === k), lines = (...k) => map.ways.filter((w) => k.includes(w.k));
    const lay = (order, t, size, fill, color, extra) => { const s = new Soup(); fill(s, size); if (s.p.length) return ground(s, t, order, color, extra); };
    mats.garden = lay(-29, grassTex, 9, (s, z) => { for (const a of by('garden')) s.flat([a.p], 0, z, [0.95, 1, 0.9]); }, '#ffffff'); await turn();
    mats.field = lay(-28.5, grassTex, 9, (s, z) => { by('field').forEach((a, i) => s.flat([a.p], 0, z, i % 2 ? [1.35, 1.08, 0.75] : [1.6, 1.2, 0.8])); }); await turn();
    mats.turf = lay(-28, grassTex, 9, (s, z) => { for (const a of by('pitch')) if (!a.court) s.flat([a.p], 0, z, [0.72, 1.02, 0.7]); }, '#ffffff', LAWN); await turn();
    lay(-27.9, plain, 1, (s) => { for (const a of by('pitch')) if (a.court) { const c = SC.tint(a.court); s.flat([a.p], 0, 1, [c.r, c.g, c.b]); } }); await turn();
    lay(-27.85, plain, 1, (s) => { for (const a of by('pitch')) if (a.court && a.court !== '#d9c48f') s.ribbon([...a.p, a.p[0]], 0.12, 1); }); await turn();
    // Mulch rings under the lawn trees, and fallen leaves around the ones that have turned.
    const lawn = world.trees.filter((t) => world.surface(t.x, t.y) === SC.SURF.GRASS);
    // They are laid a little wide, and the ground shader frays them back to a ragged edge.
    mats.mulch = lay(-27.8, tex.mulch, 1, (s) => { for (const t of lawn) { const r = SC.ringOf(t) * 1.25, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; s.quad(...q.map(([x, y]) => [t.x + x * r, 0, t.y + y * r]), [0, 1, 0], q.map(([x, y]) => [x * 1.25, y * 1.25])); } }, '#ffffff', { kind: 'ring' }); await turn();
    mats.rows = lay(-27.7, tex.mulch, 1.6, (s, z) => { for (const q of world.beds) s.ribbon(q, 4.2, z); }, '#ffffff', BARK); await turn();
    mats.leaves = lay(-27.6, tex.leaves, 1, (s) => { for (const t of lawn) { const c = SC.leaf(t); if (!c.turned || t.t > 0.3) continue; const r = Math.min(8, t.r * 1.4), a = t.t * 6.28, q = [0, 1.571, 3.142, 4.712].map((k) => [t.x + Math.cos(a + k) * r, 0, t.y + Math.sin(a + k) * r]); s.quad(...q, [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], [c.col.r, c.col.g, c.col.b]); } }, '#ffffff', { alphaTest: 0.45, kind: 'decal', transparent: false }); await turn();
    lay(-27, tar, 9, (s, z) => { for (const a of by('parking')) s.flat([a.p], 0, z, [1.05, 1.05, 1.05]); }, '#ffffff', { kind: 'lot' }); await turn();
    mats.path = lay(-25, slab, 3, (s, z) => { for (const w of lines('path')) s.ribbon(w.p, w.w, z, undefined, true); for (const p of SC.passRings(map)) s.flat([p], 0, z); }, '#ffffff', SLAB); await turn();
    mats.plaza = lay(-24, squares, 4.8, (s, z) => { for (const a of by('plaza')) s.flat([a.p], 0, z); }, '#ffffff', SLAB); mats.court = lay(-24.7, tex.court, 5.5, (s, z) => { for (const a of by('court')) s.flat([a.p], 0, z); }); mats.brick = SC.paintFurniture(world, (o, t, z, f) => lay(o, t, z, f, '#ffffff', o === -24.5 ? BRICK : PAINT), plain, paver); await turn();
    lay(-23, plain, 1, (s) => { for (const w of lines('road', 'service')) s.ribbon(w.p, w.w + 0.7, 1); }, '#a39c8f', { kind: 'base' }); await turn();
    const street = (s, w) => s.ribbon(w.p, w.w, 1, [w.w / 40, 1, 1], 'road');
    mats.road = lay(-22, road, 1, (s) => { for (const w of lines('service', 'road')) street(s, w); }, '#ffffff', ROAD); lay(-21.9, tar, 1, (s) => { for (const w of lines('road')) if (w.tar) street(s, w); }, '#ffffff', ROAD); await turn();
    lay(-21, plain, 1, (s) => {
      // Crossing stripes are painted on the street only, never on the grass beside it.
      const streets = lines('road', 'service').flatMap((w) => w.p.slice(1).map((b, i) => [...w.p[i], ...b, w.w / 2 + 0.2]));
      const onStreet = (x, y) => streets.some(([ax, ay, bx, by2, r]) => { const dx = bx - ax, dy = by2 - ay, t = SC.clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(ax + dx * t - x, ay + dy * t - y) < r; });
      const dash = (p, w, gap, on, wide, only) => {
        for (let i = 1; i < p.length; i++) {
          const [ax, ay] = p[i - 1], [bx, by2] = p[i], L = Math.hypot(bx - ax, by2 - ay), ux = (bx - ax) / L, uy = (by2 - ay) / L;
          for (let d = gap / 2; d < L - on; d += gap) {
            const q = (f, r) => [ax + ux * f - uy * r, 0, ay + uy * f + ux * r];
            if (only && !only(ax + ux * (d + on / 2), ay + uy * (d + on / 2))) continue;
            s.quad(q(d, -wide), q(d + on, -wide), q(d + on, wide), q(d, wide), [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], w);
          }
        }
      };
      // Painted lines stop short of each junction.
      const solid = (p, col, o, wide) => { for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by2] = p[i], L = Math.hypot(bx - ax, by2 - ay), a = i === 1 ? 7 : 0, b = L - (i === p.length - 1 ? 7 : 0); if (b - a < 1) continue; const ux = (bx - ax) / L, uy = (by2 - ay) / L, q = (f, r) => [ax + ux * f - uy * r, 0, ay + uy * f + ux * r]; s.quad(q(a, o - wide), q(b, o - wide), q(b, o + wide), q(a, o + wide), [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], col); } };
      for (const w of lines('road')) if (!w.d && w.w >= 9) { for (const o of [-0.11, 0.11]) solid(w.p, [0.72, 0.42, 0.06], o, 0.05); if (w.bays) for (const o of [2.4, 3.9]) for (const e of [-1, 1]) solid(w.p, [0.8, 0.78, 0.72], e * (w.w / 2 - o), 0.05); } else if (w.d && w.w > 10) dash(w.p, [0.85, 0.85, 0.82], 7, 3, 0.09);
      for (const w of lines('cross')) dash(w.p, [0.8, 0.78, 0.71], 1.25, 0.62, 1.5, onStreet);
      for (const w of lines('steps')) dash(w.p, [0.62, 0.59, 0.52], 0.7, 0.36, w.w / 2);
    }, '#ffffff', PAINT); await turn();
    lay(-24.8, slab, 6, (s, z) => { for (const a of by('paved')) s.flat([a.p], 0, z); }, '#ffffff', SLAB); lay(-24.6, paver, 2, (s, z) => { for (const a of by('bricks')) s.flat([a.p], 0, z); }, '#ffffff', BRICK); lay(-24.7, tex.blue, 1.6, (s, z) => { for (const a of by('bluestone')) s.flat([a.p], 0, z); }); lay(-24.65, tex.pebble, 3, (s, z) => { for (const a of by('pebble')) s.flat([a.p], 0, z); }); mats.beds = lay(-26, tex.mulch, 1.6, (s, z) => { for (const a of by('mulch')) { s.flat([a.p], 0, z); s.ribbon([...a.p, a.p[0]], 0.7, z); } }, '#ffffff', BARK); await turn();
    zones(map, scene, lay, plain, land, world.surface); await turn();
    const pools = new Soup(); for (const a of by('water')) pools.flat([a.p], a.p.reduce((h, q) => h + land.height(...q), 0) / a.p.length + 0.3, 1);
    const water = pools.mesh(new G.MeshPhongMaterial({ color: SC.tint('#4f93a8'), shininess: 90, specular: 0x99bbcc })); scene.add(water);

    if (SC.lite) await SC.breath(); await turn(0.2); SC.areaLooks(); SC.contactShade(map, scene, land); await turn(); const before = scene.children.length; await SC.buildBuildings(map, scene, mats, plain, land); await turn(0.3);
    // Walls are drawn first, so ground hidden behind them is never worked out. They leave a mark where they show, and lawn in front wipes it.
    const mark = (m, ref) => Object.assign(m, { stencilWrite: true, stencilRef: ref, stencilZPass: G.ReplaceStencilOp }); mark(mats.grass, 0);
    for (const o of scene.children.slice(before)) o.traverse((q) => { if (q.isMesh && !q.renderOrder && !q.material.transparent) { q.renderOrder = -50; mark(q.material, 1); } });
    await SC.warm(); if (SC.lite) await SC.breath(); doors(map, scene, land); await turn(); SC.laid = []; await SC.buildAreas(map, scene, world, paints); const laid = SC.laid; SC.laid = null;
    // The hole cut for a sunken pool must not go through a wall that stands before it.
    for (const o of scene.children) if (o.material && o.material.isShaderMaterial && o.material.depthFunc === G.AlwaysDepth) Object.assign(o.material, { stencilWrite: true, stencilRef: 1, stencilFunc: G.NotEqualStencilFunc });
    if (map.id === 'city') SC.buildCapitol(scene, sky, land.height(757.4, 1986.5));
    if (SC.lite) await SC.breath(); await turn(0.6); const near = await SC.buildGroundDetail(map, scene, world, { plain, lay, laid }); await turn(0.68);
    const past = SC.buildBeyond(map, scene, land); await turn();

    // Snow swaps the lawn and dusts the paving.
    return { mats, sky, snow(on) {
      past.snow(on); near.snow(on);
      for (const m of [mats.grass, mats.turf, mats.garden, mats.field, ...SC.lawns]) if (m) { m.map = on ? snowTex : grassTex; m.needsUpdate = true; }
      for (const k of ['mulch', 'rows', 'leaves', 'beds']) if (mats[k]) mats[k].visible = !on;
      SC.snowed.value = on ? 0.24 : 0; if (mats.roof) mats.roof.emissive = SC.tint(on ? '#8d969c' : '#000000');
    }, wet(on) { SC.wetted.value = on ? 0.42 : 0; const c = SC.skyLight.low.value; SC.groundInfo.skyLow.value.set(...[c.r, c.g, c.b].map((v) => Math.pow(v, 2.2))); } };
  };

  function prism(s, x, y, z, r0, r1, h, n, col, turn = 0) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832 + turn, b = ((i + 1) / n) * 6.2832 + turn, m = (a + b) / 2, p = (t, r, yy) => [x + Math.cos(t) * r, yy, z + Math.sin(t) * r], u = [[0, 0], [1, 0], [1, 1], [0, 1]];
      s.quad(p(a, r0, y), p(b, r0, y), p(b, r1, y + h), p(a, r1, y + h), [Math.cos(m), (r0 - r1) / h, Math.sin(m)], u, col);
      s.tri([x, y + h, z], p(a, r1, y + h), p(b, r1, y + h), [0, 1, 0], u[0], u[1], u[2], col);
    }
  }
  function block(s, x, y, z, w, h, d, col) { prism(s, x, y, z, 1, 1, h, 4, col, 0.7854); const n = 12; for (let i = s.p.length - n * 9; i < s.p.length; i += 3) { s.p[i] = x + (s.p[i] - x) * w * 0.707; s.p[i + 2] = z + (s.p[i + 2] - z) * d * 0.707; } }
  SC.prism = prism; SC.block = block;
  // Lets snow lie on the upper side of anything made of a plain material, a little unevenly, with the darker bits showing through.
  SC.snowy = function (m, deep = 3.2) {
    const own = m.onBeforeCompile; m.onBeforeCompile = (s) => {
      own(s); s.uniforms.snowed = SC.snowed; s.vertexShader = 'varying vec4 vSnow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSnow = vec4((modelMatrix * vec4(position, 1.)).xyz, normalize(mat3(modelMatrix) * normal).y);');
      s.fragmentShader = 'varying vec4 vSnow; uniform float snowed;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nif (snowed > 0.) { vec2 q = vSnow.xz; float lie = .5 + .25 * (sin(q.x * 1.3 + sin(q.y * .9)) + sin(q.y * 1.7 + sin(q.x * .7))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .85, .90), clamp(snowed * ${deep.toFixed(2)} * (.7 + .45 * lie) + dot(diffuseColor.rgb, vec3(.5)) - .18, 0., .93) * smoothstep(.45, .85, vSnow.w)); }`);
    };
    const key = m.customProgramCacheKey(); m.customProgramCacheKey = () => 'snowy ' + deep + (key === own.toString() ? '' : key); return m;
  };

  // Entrances. Older halls have a surround in their own stone; newer ones a slim metal frame with glass either side. Lettering is only where the real building has it.
  function doors(map, scene, land) {
    const G = T(), made = {}, mat = (c) => made[c] || (made[c] = new G.MeshLambertMaterial({ color: SC.tint(c) })), glass = new G.MeshPhongMaterial({ color: SC.tint('#22323c'), specular: 0x8fa3b5, shininess: 60 }), looks = SC.dress(map).filter((l) => l.b.n), rgb = (h) => new G.Color(h);
    for (const d of map.dests) {
      if (d.own || d.n === 'Othmer Hall') continue; // These have doors of their own, drawn with the building.
      const l = looks.find((q) => q.b.n === d.n) || {}, wall = SC.FACADES[l.g || l.k] || {}, w = rgb(wall.map || '#a08070'), trim = typeof l.trim === 'string' ? l.trim : '#d6ccb8', t = rgb(trim), modern = w.r - w.b < 0.13 || t.r < 0.45;
      const g = new G.Group(), box = (m, w, h, dz, x, y, z) => { const q = new G.Mesh(new G.BoxGeometry(dz, h, w), m); q.position.set(x, y, z); q.castShadow = true; g.add(q); };
      if (modern) {
        const metal = mat(t.r < 0.45 ? '#3b3d3f' : '#8f9496');
        for (const s of [-1, 1]) { box(glass, 0.4, 3.3, 0.42, 0.1, 1.65, s * 1.42); for (const z of [1.21, 1.63]) box(metal, 0.07, 3.35, 0.5, 0.1, 1.67, s * z); }
        box(metal, 3.33, 0.09, 0.52, 0.1, 3.36, 0); box(metal, 3.33, 0.08, 0.5, 0.1, 2.52, 0); box(glass, 2.4, 3.3, 0.2, 0.08, 1.65, 0);
      } else {
        // Jambs on plinths, a lintel with a moulding over it, and a barred light above the doors.
        const stone = mat('#' + t.clone().lerp(w, 0.1).multiplyScalar(0.94).getHexString()), wood = mat(['#2b2e30', '#3a2a20', '#4a2320'][Math.abs(Math.round(d.x * 3 + d.y)) % 3]);
        for (const s of [-1, 1]) { box(stone, 0.36, 3.1, 0.46, 0.1, 1.55, s * 1.4); box(stone, 0.44, 0.42, 0.54, 0.12, 0.21, s * 1.4); }
        box(stone, 3.24, 0.4, 0.5, 0.1, 3.3, 0); box(stone, 3.44, 0.12, 0.66, 0.14, 3.55, 0); box(glass, 2.4, 3, 0.2, 0.08, 1.5, 0); box(wood, 2.4, 0.12, 0.27, 0.09, 2.44, 0); for (const z of [-0.8, 0, 0.8]) box(wood, 0.05, 0.6, 0.26, 0.09, 2.78, z);
      }
      box(mat('#2b2e30'), 0.08, 2.4, 0.26, 0.1, 1.2, 0); g.position.set(d.x - d.nx * 2.2, land.height(d.x, d.y), d.y - d.ny * 2.2); g.rotation.y = -Math.atan2(d.ny, d.nx); scene.add(g);
    }
  }

  // Pedestrian Priority Zones: a red and white line and a sign where each path crosses in.
  function zones(map, scene, lay, plain, land, surface) {
    const G = T(), box = ({ b: [x0, y0, x1, y1] }) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], inside = (x, y, but) => map.zones.some((z) => z !== but && x > z.b[0] && y > z.b[1] && x < z.b[2] && y < z.b[3]);
    lay(-20, plain, 1, (s) => {
      for (const z of map.zones) box(z).forEach((a, i, r) => {
        const c = r[(i + 1) % 4], L = Math.hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / L, uy = (c[1] - a[1]) / L;
        for (let d = 0, k = 0; d < L; d += 1.5, k++) { const x = a[0] + ux * d, y = a[1] + uy * d; if (inside(x + uy, y - ux, z) || surface(x, y) === SC.SURF.GRASS || SC.inBoxes(map.noLines || [], x, y)) continue; s.ribbon([[x, y], [x + ux * 1.4, y + uy * 1.4]], 0.14, 1, k % 2 ? [0.95, 0.95, 0.93] : [0.5, 0.01, 0.02]); }
      });
    }, '#ffffff', { kind: 'paint' });
    const face = SC.canvasTexture(384, 512, (c, w, h) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b5121f'; c.lineWidth = 14; c.strokeRect(16, 16, w - 32, h - 32); c.fillStyle = '#1d1a19'; c.textAlign = 'center';
      [['Pedestrian', 58, 110], ['Priority Zone', 50, 168], ['Walk your', 64, 290], ['wheels', 64, 356], ['7:30 to 6:00', 40, 432], ['Mon to Fri', 40, 474]].forEach(([t, s, y]) => { c.fillStyle = y > 250 && y < 400 ? '#b5121f' : '#1d1a19'; c.font = `900 ${s}px Overpass, Arial, sans-serif`; c.fillText(t, w / 2, y); });
    }, false);
    const fm = new G.MeshLambertMaterial({ map: face }), pm = new G.MeshLambertMaterial({ color: SC.tint('#6d7276') }), put = [];
    for (const w of map.ways) if (w.k === 'path' || w.k === 'service') for (let i = 1; i < w.p.length; i++) for (const z of map.zones) {
      const [a, c] = [w.p[i - 1], w.p[i]], hit = (p) => p[0] > z.b[0] && p[1] > z.b[1] && p[0] < z.b[2] && p[1] < z.b[3]; if (hit(a) === hit(c)) continue;
      let [lo, hi] = hit(a) ? [c, a] : [a, c]; for (let k = 0; k < 12; k++) { const m = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2]; if (hit(m)) hi = m; else lo = m; }
      const dir = Math.atan2(hi[1] - lo[1], hi[0] - lo[0]) || 0, side = w.w / 2 + 0.9, x = lo[0] - Math.sin(dir) * side, y = lo[1] + Math.cos(dir) * side;
      if (inside(lo[0], lo[1], z) || [...map.dests, ...map.homes].some((d) => Math.hypot(d.x - x, d.y - y) < 8) || SC.inBoxes(map.noThings, x, y) || put.some((q) => Math.hypot(q[0] - x, q[1] - y) < 11)) continue; put.push([x, y]);
      const g = new G.Group(), post = new G.Mesh(new G.CylinderGeometry(0.045, 0.045, 2.6, 8), pm), sign = new G.Mesh(new G.PlaneGeometry(0.6, 0.8), fm);
      post.position.y = 1.3; sign.position.set(0, 2.15, 0.06); sign.castShadow = post.castShadow = true; const back = new G.Mesh(sign.geometry, pm); back.rotation.y = Math.PI; back.position.set(0, 2.15, 0.05); g.add(post, sign, back); g.position.set(x, land.height(x, y), y); const f = Math.atan2(c[1] - a[1], c[0] - a[0]) + (hit(c) ? 0 : Math.PI); g.rotation.y = -f - Math.PI / 2; scene.add(g);
    }
  }

})((globalThis.SC = globalThis.SC || {}));
