// Everything that stands between the buildings: parked cars, lamps, benches, bike racks, signs. What they look like
// follows Street View; exactly where most of them stand is worked out from the map of paths, streets and parking lots.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, KERB = /^(North 1[2-7]th|R|S|T|Vine|Q|Holdrege|Fair|Center|North 38th|Potter) Street$/;
  const inside = (ring, x, y) => { let odd = false; for (let i = 0, n = ring.length; i < n; i++) { const a = ring[i], ay = a[1], b = ring[i + 1 < n ? i + 1 : 0], by = b[1]; if (ay > y !== by > y && x < ((b[0] - a[0]) * (y - ay)) / (by - ay) + a[0]) odd = !odd; } return odd; };
  const along = (p, step, fn) => { let left = step / 2; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], L = Math.hypot(bx - ax, by - ay); if (L < 0.01) continue; const ux = (bx - ax) / L, uy = (by - ay) / L; while (left <= L) { fn(ax + ux * left, ay + uy * left, ux, uy); left += step; } left -= L; } };

  // Cars in the lots and along the kerbs: { x, y, dir, k }, and the painted stalls they stand in.
  SC.parkCars = function (map, surface) {
    const rand = SC.rng(1424), cars = [], stalls = [], used = new Set(), { ROAD, GRASS } = SC.SURF, key = (x, y) => Math.floor(x) * 10000 + Math.floor(y), ways = map.ways.filter((w) => w.k !== 'steps' && w.k !== 'bridge');
    // The driving lanes, on a grid of metre squares.
    const E = SC.bounds(ways.flatMap((w) => w.p)).map(Math.floor), X = E[0] - 40, Y = E[1] - 40, W = E[2] - X + 40, H = E[3] - Y + 40, lanes = new Uint8Array(W * H), driven = (x, y) => { const i = Math.floor(x) - X, j = Math.floor(y) - Y; return i >= 0 && j >= 0 && i < W && j < H && lanes[j * W + i] === 1; };
    for (const w of ways) for (let i = 1; i < w.p.length; i++) { const [a, b] = [w.p[i - 1], w.p[i]], n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 1.5) || 1, r = w.bays ? w.w / 2 - 2.5 : Math.max(1.6, w.w / 2 - 0.4); for (let s = 0; s <= n; s++) { const x = a[0] + ((b[0] - a[0]) * s) / n, y = a[1] + ((b[1] - a[1]) * s) / n; for (let q = -r; q <= r; q += 0.8) for (let t = -r; t <= r; t += 0.8) if (q * q + t * t <= r * r) lanes[(Math.floor(y + t) - Y) * W + Math.floor(x + q) - X] = 1; } }
    const doors = map.dests.concat(map.homes), some = (x, y, dir, hl, hw, test) => { const c = Math.cos(dir), s = Math.sin(dir); for (let a = -hl; a <= hl + 0.01; a += hl / 3) for (let b = -hw; b <= hw + 0.01; b += hw) if (test(x + c * a - s * b, y + s * a + c * b)) return true; return false; };
    const put = (x, y, dir, ok, chance, stall) => {
      if (some(x, y, dir, 2.3, 1, (a, b) => !ok(a, b) || driven(a, b) || used.has(key(a, b))) || SC.inBoxes(map.noThings, x, y) || some(x, y, dir, 4.2, 2.4, (a, b) => surface(a, b) === SC.SURF.WALL) || doors.some((d) => Math.hypot(d.x - x, d.y - y) < 9)) return;
      some(x, y, dir, 2.3, 1, (a, b) => { used.add(key(a, b)); }); if (stall) stalls.push({ x, y, dir }); if (rand() < chance) cars.push({ x, y, dir: dir + (rand() < 0.4 ? Math.PI : 0), k: rand(), t: rand() });
    };
    for (const a of map.areas) if (a.k === 'parking') {
      const b = SC.bounds(a.p), ok = (x, y) => surface(x, y) === ROAD && inside(a.p, x, y), full = 0.55 + rand() * 0.4;
      // Stalls either side of each driving lane first, then rows across whatever is left.
      for (const w of ways) if (w.k === 'service' && w.p.some(([x, y]) => x > b[0] - 5 && y > b[1] - 5 && x < b[2] + 5 && y < b[3] + 5)) along(w.p, 2.75, (x, y, ux, uy) => { for (const s of [-1, 1]) put(x - uy * s * 5.4, y + ux * s * 5.4, Math.atan2(ux, -uy), ok, full, true); });
      let top = [0, 1, 0]; a.p.forEach((p, i) => { const q = a.p[(i + 1) % a.p.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L > top[2]) top = [(q[0] - p[0]) / L, (q[1] - p[1]) / L, L, p]; });
      const [ux, uy, , o] = top, reach = Math.hypot(b[2] - b[0], b[3] - b[1]);
      for (let m = -reach; m < reach; m += 17) for (const v of [m + 2.7, m + 14.3]) for (let u = -reach; u < reach; u += 2.75) put(o[0] + ux * u - uy * v, o[1] + uy * u + ux * v, Math.atan2(ux, -uy), ok, full, true);
    }
    for (const w of map.ways) if (w.k === 'road' && w.bays && KERB.test(w.n || '')) along(w.p, 6.4, (x, y, ux, uy) => { for (const s of [-1, 1]) put(x - uy * s * (w.w / 2 - 1.2), y + ux * s * (w.w / 2 - 1.2), Math.atan2(uy, ux), (a, c) => { const g = surface(a, c); return g === GRASS || g === ROAD; }, 0.62); });
    return { cars, stalls };
  };

  // Lamps, benches, racks, bins and signs, set beside the paths.
  SC.furnish = function (world) {
    const { map, surface } = world, { GRASS, PATH, WALL } = SC.SURF, rand = SC.rng(1869), out = { lamps: [], poles: [], benches: [], racks: [], bins: [], signs: [], pads: [], planters: [], pillars: [], help: [] }, taken = new Map(), town = (y) => map.id === 'city' && y > 1040;
    // Trees and cars by the eight metre square they stand in, so a spot is only checked against its neighbours.
    const sort = (list) => { const m = new Map(); for (const t of list) { const k = Math.floor(t.x / 8) * 8192 + Math.floor(t.y / 8); if (!m.has(k)) m.set(k, []); m.get(k).push(t); } return (x, y, d) => { for (let i = Math.floor((x - d) / 8); i <= Math.floor((x + d) / 8); i++) for (let j = Math.floor((y - d) / 8); j <= Math.floor((y + d) / 8); j++) for (const t of m.get(i * 8192 + j) || []) if (Math.abs(t.x - x) < d && Math.abs(t.y - y) < d) return true; return false; }; }, treeAt = sort(world.trees), carAt = sort(world.parked.cars);
    let widest = 0; const met = (x, y, r) => { const d = r + widest; for (let i = Math.floor((x - d) / 8); i <= Math.floor((x + d) / 8); i++) for (let j = Math.floor((y - d) / 8); j <= Math.floor((y + d) / 8); j++) for (const t of taken.get(i * 8192 + j) || []) if (Math.hypot(t[0] - x, t[1] - y) < r + t[2]) return true; return false; };
    const free = (x, y, r) => !SC.inBoxes(map.noThings, x, y) && !met(x, y, r) && !treeAt(x, y, r + 0.7) && !carAt(x, y, r + 2.6), claim = (x, y, r) => { const k = Math.floor(x / 8) * 8192 + Math.floor(y / 8); if (!taken.has(k)) taken.set(k, []); taken.get(k).push([x, y, r]); widest = Math.max(widest, r); }, open = (x, y, r) => { for (let k = 0; k < 8; k++) if (surface(x + Math.cos(k * 0.785) * r, y + Math.sin(k * 0.785) * r) === WALL) return false; return true; };
    const lawn = (x, y, r) => { if (!open(x, y, r + 1.4)) return false; for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (surface(x + a, y + b) !== GRASS) return false; return true; }, door = [...map.dests, ...map.homes];
    for (const d of door) claim(d.x, d.y, 3.5);
    // Building signs, and bike racks on brick, by each front door.
    const beside = (d, lo, hi, r, ok) => { for (let o = lo; o <= hi; o += 1.5) for (const f of [3, 5, 1.5, 7]) for (const s of [1, -1]) { const x = d.x + d.nx * f - d.ny * o * s, y = d.y + d.ny * f + d.nx * o * s; if (ok(x, y) && free(x, y, r)) { claim(x, y, r); return { x, y, dir: Math.atan2(d.ny, d.nx) }; } } };
    // The nearest clear spot to where a sign really stands.
    const plant = ([x, y], dir) => { for (let k = 0; k < 60; k++) { const a = x + Math.cos(k * 2.4) * k * 0.13, b = y + Math.sin(k * 2.4) * k * 0.13; if (lawn(a, b, 0.6) && free(a, b, 0.7)) { claim(a, b, 1.2); return { x: a, y: b, dir }; } } };
    for (const q of SC.MORE_SIGNS[map.id]) { const s = plant(q.at, q.dir); if (s) out.signs.push({ ...q, ...s }); }
    for (const d of door) { const real = SC.SIGNS[d.n] || {}, s = !real.none && ((real.at && plant(real.at, real.dir)) || beside(d, 5, 14, 1.2, (x, y) => lawn(x, y, 1))); if (s) out.signs.push({ ...s, text: real.text || d.n, unit: real.unit }); for (let i = 0; i < 2; i++) { const q = beside(d, 7, 24, 2.4, (x, y) => lawn(x, y, 1.8)); if (q) { out.racks.push(q); out.pads.push({ ...q, w: 5.4, d: 3 }); } } }
    const wide = map.ways.filter((w) => w.k === 'path').sort((a, b) => b.w - a.w), red = (x, y) => map.zones.some(({ b }) => x > b[0] - 25 && y > b[1] - 25 && x < b[2] + 25 && y < b[3] + 25);
    let turn = 0;
    for (const w of wide) {
      along(w.p, 6, (x, y, ux, uy) => { if (town(y)) return; const s = turn++ % 2 ? 1 : -1, o = w.w / 2 + 0.95, lx = x - uy * o * s, ly = y + ux * o * s; if (surface(lx, ly) === GRASS && open(lx, ly, 2) && free(lx, ly, 0.5) && !out.lamps.some((q) => Math.hypot(q.x - lx, q.y - ly) < (w.w > 3 ? 21 : 27))) { out.lamps.push({ x: lx, y: ly, dir: Math.atan2(uy, ux), flag: w.w >= 6 || red(lx, ly) }); claim(lx, ly, 0.4); } });
      along(w.p, 9, (x, y, ux, uy) => { if (town(y)) return; const s = rand() < 0.5 ? 1 : -1, o = w.w / 2 + 1.35, bx = x - uy * o * s, by = y + ux * o * s; if (lawn(bx, by, 0.7) && free(bx, by, 1.5) && !out.benches.some((q) => Math.hypot(q.x - bx, q.y - by) < (w.w > 3 ? 26 : 48))) { const q = { x: bx, y: by, dir: Math.atan2(-ux * s, uy * s) }; out.benches.push(q); out.pads.push({ ...q, w: 2.7, d: 1.7 }); claim(bx, by, 1.4); } });
    }
    for (const n of world.walks) if (n.to.length > 3 && !town(n.y) && n.to.some((e) => e.w > 3) && !out.bins.some((q) => Math.hypot(q.x - n.x, q.y - n.y) < 40)) for (let k = 0; k < 12; k++) { const a = k * 0.524 + 0.3, x = n.x + Math.cos(a) * 3.4, y = n.y + Math.sin(a) * 3.4; if (lawn(x, y, 0.6) && free(x, y, 0.8)) { out.bins.push({ x, y, dir: a }); claim(x, y, 0.8); break; } }
    for (const w of map.ways) if (w.k === 'road' && w.w >= 8.5) along(w.p, 38, (x, y, ux, uy) => { const s = turn++ % 2 ? 1 : -1, o = w.w / 2 + 1, px = x - uy * o * s, py = y + ux * o * s, g = surface(px, py); if (g !== SC.SURF.ROAD && (g !== PATH || town(py)) && open(px, py, 2.2) && free(px, py, 0.4) && !out.poles.some((q) => Math.hypot(q.x - px, q.y - py) < 24)) { out.poles.push({ x: px, y: py, dir: Math.atan2(-ux * s, uy * s) }); claim(px, py, 0.4); } });
    // The university took out all but two of its emergency phones in 2017. One is outside each union.
    for (const h of map.id === 'city' ? [[729, 981]] : [[620, 560]]) for (let k = 0; k < 40; k++) { const x = h[0] + Math.cos(k * 2.4) * k * 0.8, y = h[1] + Math.sin(k * 2.4) * k * 0.8; if (lawn(x, y, 0.5) && free(x, y, 0.6)) { out.help.push({ x, y, dir: 0 }); claim(x, y, 0.5); break; } }
    if (map.id === 'city') {
      // Round concrete planters about the fountain.
      const f = map.marks.find((m) => m.k === 'fountain'); for (let k = 0; k < 14; k++) { const a = k * 0.449, x = f.x + Math.cos(a) * 21, y = f.y + Math.sin(a) * 17; if (surface(x, y) === PATH && free(x, y, 1.6)) { out.planters.push({ x, y, dir: a }); claim(x, y, 1.4); } }
    }
    // Racks whose places are known from the map, and a litter bin beside every fourth bench or so.
    for (const [x, y, dir] of map.moreRacks || []) if (open(x, y, 1)) { out.racks.push({ x, y, dir }); claim(x, y, 2.4); if (surface(x, y) === GRASS) out.pads.push({ x, y, dir, w: 5.4, d: 3 }); }
    out.benches.forEach((q, i) => { if (i % 4 > 0) return; for (const s of [1, -1]) { const x = q.x - Math.sin(q.dir) * 1.75 * s, y = q.y + Math.cos(q.dir) * 1.75 * s; if (surface(x, y) === GRASS && open(x, y, 1) && !world.trees.some((t) => Math.hypot(t.x - x, t.y - y) < 1) && !door.some((d) => Math.hypot(d.x - x, d.y - y) < 4)) { out.bins.push({ x, y, dir: q.dir, one: true }); return; } } });
    for (const k of ['lamps', 'poles', 'signs', 'bins', 'help', 'pillars']) for (const q of out[k]) world.post(q.x, q.y, k === 'signs' || k === 'pillars' ? 0.55 : k === 'bins' ? (q.one ? 0.32 : 0.5) : k === 'help' ? 0.3 : 0.14);
    for (const k of ['benches', 'racks', 'planters']) for (const q of out[k]) if (k === 'planters') world.post(q.x, q.y, 1.1); else for (const o of k === 'racks' ? [-1.6, 0, 1.6] : [-0.6, 0.6]) world.post(q.x - Math.sin(q.dir) * o, q.y + Math.cos(q.dir) * o, 0.4);
    return out;
  };

  // White lines between the stalls, brick under the benches and racks.
  SC.paintFurniture = function (world, lay, plain, paver) {
    const box = (s, x, y, dir, l, w, z, col) => { const c = Math.cos(dir), n = Math.sin(dir), q = [[-l, -w], [l, -w], [l, w], [-l, w]].map(([a, b]) => [x + c * a - n * b, 0, y + n * a + c * b]); s.quad(...q, [0, 1, 0], q.map((v) => [v[0] / z, v[2] / z]), col); };
    lay(-20.9, plain, 1, (s) => { for (const p of world.parked.stalls) for (const o of [-1.37, 1.37]) box(s, p.x - Math.sin(p.dir) * o, p.y + Math.cos(p.dir) * o, p.dir, 2.5, 0.055, 1, [0.86, 0.7, 0.2]); });
    return lay(-24.5, paver, 2, (s, z) => { for (const p of world.things.pads) box(s, p.x, p.y, p.dir, p.d / 2, p.w / 2, z); });
  };

  // Things of one kind, wherever they stand: { x, y, dir, lean, size }. Those close to the camera are drawn in full, the
  // rest in a plain shape, and past `cut` metres not at all. The lists are sorted out again each time the camera has moved a few steps.
  SC.nearWatch = function (scene) {
    if (scene.userData.near) return scene.userData.near; const old = scene.onBeforeRender, w = scene.userData.near = { x: 1e9, z: 1e9, sort: [], each: [] };
    scene.onBeforeRender = function (r, s, cam) { old.apply(this, arguments); const { x, z } = cam.position; if (Math.hypot(x - w.x, z - w.z) > 4) { w.x = x; w.z = z; for (const f of w.sort) f(x, z); } for (const f of w.each) f(cam); };
    return w;
  };
  SC.scatter = function (scene, land, list, near, { far, full = 42, cut = 170, m = SC.furnMat(), tint, shadow = true } = {}) {
    if (!list.length) return; const G = T(), n = list.length, at = new Float32Array(n * 16), hue = tint && new Float32Array(n * 3);
    list.forEach((q, i) => { SC.at(q.x, land.height(q.x, q.y) + (q.lift || 0), q.y, q.lean || 0, -q.dir, 0, q.size || 1).toArray(at, i * 16); if (tint) SC.tint(tint(q)).toArray(hue, i * 3); });
    const make = (geo) => { const q = new G.InstancedMesh(geo, m, n); if (tint) q.instanceColor = new G.InstancedBufferAttribute(new Float32Array(n * 3), 3); q.frustumCulled = false; q.castShadow = shadow; q.receiveShadow = true; q.visible = false; scene.add(q); return q; }, A = make(SC.slim(near)), B = far && make(SC.slim(far));
    SC.nearWatch(scene).sort.push((x, z) => {
      let a = 0, b = 0; const put = (q, k, i) => { q.instanceMatrix.array.set(at.subarray(i * 16, i * 16 + 16), k * 16); if (hue) q.instanceColor.array.set(hue.subarray(i * 3, i * 3 + 3), k * 3); };
      for (let i = 0; i < n; i++) { const d = Math.hypot(at[i * 16 + 12] - x, at[i * 16 + 14] - z); if (d < full) put(A, a++, i); else if (B && d < cut) put(B, b++, i); }
      for (const [q, k] of [[A, a], [B, b]]) if (q) { q.visible = k > 0; q.count = k; for (const t of [q.instanceMatrix, q.instanceColor]) if (t) { t.updateRange.count = Math.max(1, k * t.itemSize); t.needsUpdate = true; } }
    });
  };

  SC.buildFurniture = async function (world, scene) {
    const G = T(), A = SC.at, { land, things, map } = world, SIZE = 160, mat = new G.MeshLambertMaterial({ vertexColors: true }), painted = mat.clone(), K = SC.bits(), city = map.id === 'city';
    // One instanced mesh for each patch of campus, so whatever is out of view costs nothing.
    const spread = (list, geo, { tint, m = tint ? painted : mat, shadow = true, lift = 0 } = {}) => {
      SC.slim(geo); const parts = new Map(); for (const q of list) { const k = ((q.x / SIZE) | 0) + ',' + ((q.y / SIZE) | 0); if (!parts.has(k)) parts.set(k, []); parts.get(k).push(q); }
      for (const ps of parts.values()) {
        const g = new G.BufferGeometry(), mid = new G.Vector3(); g.index = geo.index; Object.assign(g.attributes, geo.attributes); for (const q of ps) mid.add(new G.Vector3(q.x, land.height(q.x, q.y) + 2, q.y)); mid.multiplyScalar(1 / ps.length); g.boundingSphere = new G.Sphere(mid, Math.max(...ps.map((q) => Math.hypot(q.x - mid.x, q.y - mid.z))) + 9);
        const mesh = new G.InstancedMesh(g, m, ps.length); mesh.frustumCulled = true; ps.forEach((q, i) => { mesh.setMatrixAt(i, A(q.x, land.height(q.x, q.y) + lift, q.y, 0, -q.dir, 0)); if (tint) mesh.setColorAt(i, SC.tint(tint(q))); }); mesh.castShadow = shadow; mesh.receiveShadow = true; scene.add(mesh);
      }
    };
    const put = (list, { near, far }, o = {}) => SC.scatter(scene, land, list, SC.grounded(near), { far: far && SC.grounded(far), ...o });
    // R Street keeps its white globes. The other walks on City Campus have flat-topped lamps with a disc of light under an open hoop, East has square brown posts.
    const old = (q) => city && q.y > 955, flags = things.lamps.filter((q) => q.flag);
    // No two posts stand quite straight.
    for (const q of [...things.lamps, ...things.poles]) q.lean = Math.sin(q.x * 7.3 + q.y * 3.1) * 0.008;
    if (city) { put(things.lamps.filter(old), K.globe, { cut: 260 }); put(things.lamps.filter((q) => !old(q)), K.yoke, { cut: 260 }); } else put(things.lamps, K.square, { cut: 260 }); await SC.turn();
    put(flags, { near: K.arms }, { full: 90, shadow: false }); put(things.poles, K.street, { cut: 420 }); await SC.turn();
    // Banners: vinyl that bellies out a little between its bars, printed on both sides so neither reads backwards.
    const cloth = (paint) => new G.MeshLambertMaterial({ map: SC.canvasTexture(128, 192, (c, w, h) => { c.fillStyle = '#bd2129'; c.fillRect(0, 0, w, h); c.fillStyle = '#f6f3ee'; c.save(); paint(c); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); for (const [x, y, a, b, k] of [[0, 0, 22, 0, 0.22], [128, 0, 88, 0, 0.16], [0, 0, 0, 14, 0.3], [0, 192, 0, 176, 0.26]]) { const g = c.createLinearGradient(x, y, a, b); g.addColorStop(0, `rgba(40,0,6,${k})`); g.addColorStop(1, 'rgba(40,0,6,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); } c.fillStyle = 'rgba(255,240,230,.07)'; c.fillRect(38, 0, 16, h); c.fillRect(74, 0, 9, h); }, false), side: G.FrontSide });
    const banner = (x) => { const g = new G.PlaneGeometry(0.62, 0.96, 1, 5), P = g.attributes, two = new G.BufferGeometry(); for (let i = 0; i < P.position.count; i++) { const v = P.uv.getY(i); P.position.setZ(i, Math.sin(v * 3.1416) * 0.035); P.normal.setXYZ(i, 0, Math.cos(v * 3.1416) * -0.11, 1); } const n = P.position.count, twice = (k, f) => new G.Float32BufferAttribute([...P[k].array, ...[...P[k].array].map(f)], P[k].itemSize); two.setAttribute('position', twice('position', (v, i) => (i % 3 ? v - (i % 3 === 2 ? 0.004 : 0) : v))); two.setAttribute('normal', twice('normal', (v) => -v)); two.setAttribute('uv', twice('uv', (v, i) => (i % 2 ? v : 1 - v))); const I = [...g.index.array]; two.setIndex([...I, ...I.map((_, i) => I[i - (i % 3) + [0, 2, 1][i % 3]] + n)]); return two.translate(x, 2.81, 0); };
    const words = cloth((c) => { c.textAlign = 'center'; c.setTransform(1, -0.12, 0, 1, 0, 8); c.font = 'italic 900 56px Overpass, Arial'; for (const [i, v] of ['GO', 'BIG', 'RED'].entries()) c.fillText(v, 64, 62 + i * 52); }), grit = cloth((c) => { c.textAlign = 'center'; c.setTransform(1, -0.12, 0, 1, 0, 8); for (const [v, y, z] of [['IN OUR', 46, 24], ['GRIT', 92, 46], ['OUR', 120, 24], ['GLORY', 162, 40]]) { c.font = `italic 900 ${z}px Overpass, Arial`; c.fillText(v, 64, y); } });
    const hang = (list, x, m) => SC.scatter(scene, land, list, banner(x), { m, full: 260, shadow: false });
    hang(flags, -0.42, cloth((c) => SC.blockN(c, 22, 54, 84, '#f6f3ee'))); hang(flags.filter((q, i) => i % 2), 0.42, words); hang(flags.filter((q, i) => !(i % 2)), 0.42, grit); await SC.turn();
    put(things.benches, K.bench, { full: 34 }); put(things.bins.filter((q) => q.one), K.bin, { full: 30, cut: 130 }); put(things.bins.filter((q) => !q.one), K.pair, { full: 30, cut: 130 }); put(things.racks, K.rack, { full: 34, cut: 140 }); await SC.turn();
    // Bikes at the racks: a mix of kinds, most of them dark, leaning on the hoops. A few are wrecks nobody came back for.
    const r = SC.rng(88), bikes = [...(map.moreBikes || []).map(([x, y, dir, lean = 0.06]) => ({ x, y, dir, lean, k: r(), v: r() }))], BC = ['#26282a', '#1f3550', '#8f9698', '#7c1d22', '#3d4a45', '#d9d9d4', '#2f5f7c', '#5b5f33', '#35373a', '#a5672b'];
    for (const q of things.racks) { const busy = 0.25 + r() * 0.5; for (const z of [-1.63, -0.73, 0.17, 1.07, 1.97]) if (r() < busy) { const o = r() * 0.12 - 0.06; bikes.push({ x: q.x - Math.sin(q.dir) * z + Math.cos(q.dir) * o * 3, y: q.y + Math.cos(q.dir) * z + Math.sin(q.dir) * o * 3, dir: q.dir + o + (r() < 0.4 ? Math.PI : 0), lean: 0.03 + r() * 0.09, k: r(), v: r() }); } }
    const paint = (q) => BC[(q.k * 10) | 0], far = SC.grounded(K.farBike), kind = (q) => (q.v < 0.42 ? 0 : q.v < 0.66 ? 1 : q.v < 0.93 ? 2 : 3); for (let i = 0; i < 4; i++) SC.scatter(scene, land, bikes.filter((q) => kind(q) === i), SC.grounded(K.cycle(i)), { far, full: 22, cut: 110, tint: paint });
    put(things.help, K.phone, { full: 60, cut: 200 }); await SC.turn();
    if (things.help.length) { const g = new G.CylinderGeometry(0.173, 0.173, 0.78, 14, 1, true, -0.75, 1.5), label = new G.MeshLambertMaterial({ map: SC.canvasTexture(256, 512, (c, w, h) => { c.fillStyle = '#1d4f9e'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 88px Overpass, Arial'; c.fillText('EMERGENCY', 0, 0, 480); }, false) }); for (const o of [0, Math.PI]) SC.scatter(scene, land, things.help, g.clone().rotateY(o).rotateY(Math.PI / 2).translate(0, 2.05, 0), { m: label, full: 120, shadow: false }); } await SC.turn();
    spread(things.planters, SC.fuse([[K.rod(1.15, 0.95, 0.75, 16), '#b9b2a4', A(0, 0.37, 0)], [K.rod(1, 1, 0.08, 16), '#5a4130', A(0, 0.74, 0)], ...[[0, 0, 0.75], [0.5, 0.35, 0.45], [-0.45, 0.4, 0.42], [0.1, -0.55, 0.45]].map(([x, z, s]) => [new G.IcosahedronGeometry(s, 1), s > 0.6 ? '#5f7d3c' : '#7a8f4a', A(x, 0.85 + s * 0.6, z)])])); await SC.turn();
    await SC.turn(); SC.buildSigns(scene, land, things.signs, put); await SC.turn();

    // Parked cars, from vehicles.js.
    const V = SC.carKinds(), cars = world.parked.cars.concat(map.moreCars || []); for (const [i, g] of V.kinds.entries()) { await SC.turn(); spread(cars.filter((c) => V.pick(c) === i), g, { tint: V.paint, m: V.mat }); }
  };
})((globalThis.SC = globalThis.SC || {}));
