// Camera, light and weather.
(function (SC) {
  'use strict';
  // Sorts every fixed piece into patches of ground, one mesh for each material in each patch, and shares the corners that neighbours have in common.
  // The same picture then takes far fewer draws, and the graphics chip works out each corner once and skips the patches out of view.
  // Left alone: anything see-through that is not laid flat on the ground, hidden, named, with parts of its own, or marked userData.moves.
  const FULL = 6000, SMALL = 90; // Triangles that make a patch worth cutting in two, and how many metres across it must be.
  // Plain coloured materials that differ only in colour become one, with the colour kept at each corner.
  const makeSame = () => { const shared = new Map(); return (m) => {
      if ((m.type !== 'MeshLambertMaterial' && m.type !== 'MeshPhongMaterial') || m.map || m.emissiveMap || m.bumpMap || m.alphaMap || m.transparent || m.stencilWrite || Object.keys(m.userData).length || Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') || m.emissive.getHex()) return m;
      const key = [m.type, m.side, m.shininess, m.specular && m.specular.getHex(), m.fog, m.depthWrite, m.depthTest, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.flatShading, m.shadowSide, m.opacity, m.wireframe, m.toneMapped].join(); if (!shared.has(key)) { const c = m.clone(); c.color.set(0xffffff); c.vertexColors = true; c.map = SC.whiteMap(); shared.set(key, c); } return shared.get(key);
    }; };
  // Can this be joined with its neighbours?
  const fits = (o) => { const m = o.material, g = o.geometry; return !(!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(m) || (m.transparent && !(o.renderOrder < 0 && !m.depthWrite)) || m.isShaderMaterial || !m.visible || !o.visible || o.name || o.children.length || Object.keys(o.userData).length || Object.prototype.hasOwnProperty.call(o, 'onBeforeRender') || o.customDepthMaterial || !g.attributes.position || !g.attributes.normal || g.isInstancedBufferGeometry || Object.keys(g.morphAttributes).length || o.matrixWorld.determinant() <= 0); };
  async function join(scene, same, rest) {
    const T = THREE, sets = new Map(), going = [], N = new T.Matrix3(), uses = new Map(), arrays = (o) => Object.values(o.geometry.attributes).map((a) => a.array); scene.updateMatrixWorld(true);
    scene.traverse((o) => { if (o.geometry) for (const a of arrays(o)) if (a) uses.set(a.buffer, (uses.get(a.buffer) || 0) + 1); });
    scene.traverse((o) => {
      const m = o.material, g = o.geometry; if (!fits(o)) return;
      const mat = same(m), names = Object.keys(g.attributes).filter((k) => mat === m || (k !== 'uv' && k !== 'uv2' && k !== 'color')).sort(), key = [mat.uuid, o.renderOrder, o.castShadow, o.receiveShadow, o.layers.mask, ...names.map((k) => { const a = g.attributes[k]; return k + a.itemSize + a.array.constructor.name + a.normalized; })].join(); if (!sets.has(key)) sets.set(key, { mat, list: [], kinds: names.map((k) => { const a = g.attributes[k]; return [k, a.itemSize, a.array.constructor, a.normalized]; }), tint: mat !== m }); sets.get(key).list.push(o);
    });
    for (const { mat, list, kinds, tint } of sets.values()) {
      if (tint) kinds.push(['color', 3, Float32Array, false]); const a = list[0]; let n = 0; for (const o of list) n += ((o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3) | 0;
      const who = new Uint16Array(n), tri = new Uint32Array(n), mx = new Float32Array(n), mz = new Float32Array(n), order = new Uint32Array(n); let k = 0;
      list.forEach((o, w) => {
        const g = o.geometry, p = g.attributes.position.array, I = g.index && g.index.array, c = I ? g.index.count : g.attributes.position.count, e = o.matrixWorld.elements;
        for (let t = 0; t + 2 < c; t += 3) { const i = (I ? I[t] : t) * 3, j = (I ? I[t + 1] : t + 1) * 3, l = (I ? I[t + 2] : t + 2) * 3, x = (p[i] + p[j] + p[l]) / 3, y = (p[i + 1] + p[j + 1] + p[l + 1]) / 3, z = (p[i + 2] + p[j + 2] + p[l + 2]) / 3; who[k] = w; tri[k] = t; mx[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; mz[k] = e[2] * x + e[6] * y + e[10] * z + e[14]; order[k] = k++; }
      });
      // Cuts a patch across its longer side until it is small enough.
      const cut = async (from, to) => {
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = from; i < to; i++) { const q = order[i]; x0 = Math.min(x0, mx[q]); x1 = Math.max(x1, mx[q]); z0 = Math.min(z0, mz[q]); z1 = Math.max(z1, mz[q]); }
        const long = Math.max(x1 - x0, z1 - z0); if (to - from < FULL || long < SMALL) { going.push(weld(scene, list, mat, kinds, tint, a, N, who, tri, order, from, to)); while (!SC.painter.room()) await SC.painter.next(); return SC.turn(); }
        const by = x1 - x0 > z1 - z0 ? mx : mz, mid = (by === mx ? x0 + x1 : z0 + z1) / 2, left = [], right = []; for (let i = from; i < to; i++) (by[order[i]] < mid ? left : right).push(order[i]); order.set(left, from); order.set(right, from + left.length); await cut(from, from + left.length); await cut(from + left.length, to);
      };
      if (n) await cut(0, n); SC.free(who, tri, mx, mz, order); for (const o of list) { o.parent.remove(o); if (o.geometry.loose) SC.free(...arrays(o).filter((a) => uses.get(a.buffer) === 1)); } list.length = 0; if (n > 60000) await rest(); await SC.turn();
    }
    await Promise.all(going);
    // What is left standing still need not have its place worked out again every frame.
    scene.traverse((o) => { if (o.isMesh && !o.material.transparent && !o.material.isShaderMaterial && !o.name && !Object.keys(o.userData).length) { o.updateMatrix(); o.matrixAutoUpdate = false; } });
  }
  // Stands out here on its own, because a function made inside weld would keep hold of all weld worked with.
  function letGo() { this.array = null; }
  // One patch: its triangles, each corner kept once. Resolves when it has its shape.
  function weld(scene, list, mat, kinds, tint, a, N, who, tri, order, begin, end) {
    const T = THREE, wide = kinds.reduce((n, k) => n + k[1], 0), count = (end - begin) * 3, v = new Float32Array(count * wide), white = [1, 1, 1], many = kinds.length, sizes = kinds.map((k) => k[1]), src = new Array(many), jobs = kinds.map(([k]) => (k === 'position' ? 1 : k === 'normal' ? 2 : tint && k === 'color' ? 3 : 0)); let w = 0, last = -1, I, e, f, tone;
    for (let q = begin; q < end; q++) {
      const t = tri[order[q]]; if (who[order[q]] !== last) { last = who[order[q]]; const o = list[last], A = o.geometry.attributes; I = o.geometry.index && o.geometry.index.array; e = o.matrixWorld.elements; f = N.getNormalMatrix(o.matrixWorld).elements; tone = o.material.color; for (let j = 0; j < many; j++) src[j] = A[kinds[j][0]] && A[kinds[j][0]].array; if (tint && !(o.material.vertexColors && A.color)) src[many - 1] = white; }
      for (let c = 0; c < 3; c++) {
        const i = I ? I[t + c] : t + c;
        for (let a = 0; a < many; a++) {
          const arr = src[a], s = sizes[a], job = jobs[a];
          if (job === 1) { const x = arr[i * 3], y = arr[i * 3 + 1], z = arr[i * 3 + 2]; v[w] = e[0] * x + e[4] * y + e[8] * z + e[12]; v[w + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; v[w + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
          else if (job === 2) { const x = arr[i * 3], y = arr[i * 3 + 1], z = arr[i * 3 + 2], X = f[0] * x + f[3] * y + f[6] * z, Y = f[1] * x + f[4] * y + f[7] * z, Z = f[2] * x + f[5] * y + f[8] * z, l = Math.sqrt(X * X + Y * Y + Z * Z) || 1; v[w] = X / l; v[w + 1] = Y / l; v[w + 2] = Z / l; }
          else if (job === 3) { const j = arr === white ? 0 : i * 3; v[w] = arr[j] * tone.r; v[w + 1] = arr[j + 1] * tone.g; v[w + 2] = arr[j + 2] * tone.b; }
          else for (let j = 0; j < s; j++) v[w + j] = arr[i * s + j];
          w += s;
        }
      }
    }
    const g = new T.BufferGeometry(), m = new T.Mesh(g, mat); Object.assign(m, { renderOrder: a.renderOrder, castShadow: a.castShadow, receiveShadow: a.receiveShadow }); m.layers.mask = a.layers.mask; scene.add(m);
    return new Promise((done) => SC.painter.weld({ v, count, kinds: kinds.map(([, s, Kind]) => [s, Kind.name]), steps: SC.stepsOf(kinds) }, ({ lists, index }) => {
      kinds.forEach(([k, s, , norm], i) => g.setAttribute(k, new T.BufferAttribute(lists[i], s, norm))); g.setIndex(new T.BufferAttribute(index, 1));
      // Sight lines need only the places of the corners. On a phone the rest is let go once the graphics chip has it.
      if (SC.lite) for (const k in g.attributes) if (k !== 'position') g.attributes[k].onUpload(letGo);
      done();
    }));
  }

  // What campus buildings hide. Looking out from the eye, every direction keeps how steep a look must be to clear the walls that stand within each distance.
  // A box is hidden if walls nearer than it stand taller, seen from the eye, all the way across it.
  function makeCover(walls) {
    const K = 2048, RINGS = Array.from({ length: 22 }, (_, i) => 4 * Math.pow(1.3, i)), R = RINGS.length, H = new Float32Array(K * R), ux = new Float32Array(K + 1), uz = new Float32Array(K + 1), ring = (d) => { let r = R - 1; while (r >= 0 && RINGS[r] > d) r--; return r; }; let ex = 0, ey = 1e9, ez = 0;
    // A turn from 0 to 4 that grows with the angle, and costs far less to work out.
    const turn = (x, z) => { const t = z / (Math.abs(x) + Math.abs(z) || 1); return x < 0 ? 2 - t : z < 0 ? 4 + t : t; };
    for (let i = 0; i <= K; i++) { const t = (i * 4) / K, q = t < 1 ? [1 - t, t] : t < 2 ? [1 - t, 2 - t] : t < 3 ? [t - 3, 2 - t] : [t - 3, t - 4], l = Math.hypot(...q); ux[i] = q[0] / l; uz[i] = q[1] / l; }
    return {
      at: (e) => Math.abs(e.x - ex) + Math.abs(e.y - ey) + Math.abs(e.z - ez) < 1e-3,
      aim(e) {
        if (this.at(e)) return; ex = e.x; ey = e.y; ez = e.z; H.fill(-1e9);
        for (let w = 0; w < walls.length; w += 7) {
          const ax = walls[w] - ex, az = walls[w + 1] - ez; if (ax * walls[w + 5] + az * walls[w + 6] > -0.05) continue; const cx = walls[w + 2] - ex, cz = walls[w + 3] - ez, dx = cx - ax, dz = cz - az, up = walls[w + 4] - ey;
          let t0 = turn(ax, az), t1 = turn(cx, cz); if (t1 < t0) { const q = t0; t0 = t1; t1 = q; } let from = Math.ceil((t0 * K) / 4), to = Math.floor((t1 * K) / 4); if (t1 - t0 > 2) { const q = from; from = to + (to < (t1 * K) / 4 ? 1 : 0); to = Math.floor((t0 * K) / 4) + K; from = Math.ceil((t1 * K) / 4); }
          const top = ax * dz - az * dx; for (let i = from; i < to; i++) { const b = i % K, p = top / (ux[b] * dz - uz[b] * dx), q = top / (ux[b + 1] * dz - uz[b + 1] * dx), far = Math.max(p, q); let r = 0; while (r < R && RINGS[r] < far) r++; if (r === R) continue; const s = up > 0 ? up / far : up / Math.min(p, q), j = b * R + r; if (s > H[j]) H[j] = s; }
        }
        for (let b = 0; b < K; b++) for (let r = 1, j = b * R + 1; r < R; r++, j++) if (H[j - 1] > H[j]) H[j] = H[j - 1];
      },
      hides(x0, x1, z0, z1, top) {
        x0 -= ex; x1 -= ex; z0 -= ez; z1 -= ez; const nx = x0 > 0 ? x0 : x1 < 0 ? -x1 : 0, nz = z0 > 0 ? z0 : z1 < 0 ? -z1 : 0, near = Math.sqrt(nx * nx + nz * nz), r = ring(near); if (r < 0) return false; top -= ey;
        const fx = Math.max(-x0, x1), fz = Math.max(-z0, z1), s = top > 0 ? top / near : top / Math.sqrt(fx * fx + fz * fz); let a = 9, b = -9; const mid = turn((x0 + x1) / 2, (z0 + z1) / 2);
        for (let k = 0; k < 4; k++) { let t = turn(k & 1 ? x1 : x0, k & 2 ? z1 : z0) - mid; if (t > 2) t -= 4; else if (t < -2) t += 4; if (t < a) a = t; if (t > b) b = t; }
        const to = Math.floor(((mid + b) * K) / 4); for (let i = Math.floor(((mid + a) * K) / 4); i <= to; i++) if (H[((i + K) % K) * R + r] < s) return false; return true;
      },
    };
  }
  // The fixed pieces that could be hidden, each with the box it fills. Those out of sight are left out of the picture, but still throw their shadows.
  function makeHiding(scene, gl, cover, trees, fine, rise) {
    const T = THREE, list = [], out = [], box = new T.Box3(), look = new T.Vector3(), still = () => {}, old = gl.shadowMap.render; scene.updateMatrixWorld(true);
    // reach: on a phone, how far off a piece is still drawn. What lies flat on the ground goes first, then the rest by how high it stands. The walls of buildings always stay, or their roofs would hang in the air.
    const WALLS = -50; // their place in the drawing order, set in src/scene.js
    scene.traverse((o) => { if (!o.isMesh || !o.frustumCulled || o.isSkinnedMesh || o.matrixAutoUpdate && (o.name || Object.keys(o.userData).length)) return; const g = o.geometry; if (o.isInstancedMesh) { if (!g.boundingSphere) return; g.boundingSphere.getBoundingBox(box); } else { if (!g.boundingBox) g.computeBoundingBox(); box.copy(g.boundingBox).applyMatrix4(o.matrixWorld); } if (box.isEmpty() || box.max.x - box.min.x > 400) return; list.push({ o, a: box.min.x, b: box.max.x, c: box.min.z, d: box.max.z, top: box.max.y, far: o.material.userData && o.material.userData.far || 1e9, reach: !SC.lite || o.renderOrder === WALLS ? 1e9 : o.renderOrder < 0 ? 140 : Math.max(110, (box.max.y - rise((box.min.x + box.max.x) / 2, (box.min.z + box.max.z) / 2)) * 40) }); if (!o.matrixAutoUpdate && !o.children.length) o.updateMatrixWorld = still; });
    // Pieces out of view are drawn a few at a time until all have been. The very first picture, made behind the loading sign, takes one for each shader. After that comes one for each material, then the rest.
    // The graphics chip then has its pictures and shaders ready, and nothing stalls when they come round a corner.
    const seen = new Set(), once = (k) => !seen.has(k) && !!seen.add(k), kind = (o, m = o.material) => [m.type, m.customProgramCacheKey(), !!m.map, m.side, m.vertexColors, m.alphaTest, m.flatShading, m.fog, o.isInstancedMesh, !!o.instanceColor, o.receiveShadow].join(), rank = new Map(list.map(({ o }) => [o, once(kind(o)) ? 2 : once(o.material) ? 1 : 0])), rest = [...rank.keys()].sort((a, b) => rank.get(a) - rank.get(b)), warm = []; let first = true;
    const show = () => { for (const o of out) o.layers.enable(0); out.length = 0; };
    // Only trees whose shade can reach the close map are drawn into it.
    gl.shadowMap.render = function (lights, ...a) { show(); const some = lights.filter((l) => l === fine); if (!some.length || !fine.shadow.needsUpdate) return old.call(this, lights, ...a); trees.few(true); old.call(this, some, ...a); trees.few(false); old.call(this, lights.filter((l) => l !== fine), ...a); };
    // Small things far off, and whatever is behind the eye or behind a building, are left out. busy: the rider is moving, so take on less. near: how much of the usual distance small things are drawn to.
    return (cam, busy, near = 1, high = 1) => {
      for (const o of warm) o.frustumCulled = true; warm.length = 0; for (let i = SC.roomy() ? (busy ? 1 : 5) : 0; rest.length && (i > 0 || (first && rank.get(rest[rest.length - 1]) === 2)); i--) { const o = rest.pop(); o.frustumCulled = false; warm.push(o); if (rank.get(o)) i--; } first = false; // A new material brings new pictures, so it counts twice.
      cam.getWorldDirection(look); const { x, y, z } = cam.position, lx = look.x, lz = look.z, flat = Math.abs(look.y) < 0.5;
      for (const q of list) {
        if (flat && ((lx > 0 ? q.b : q.a) - x) * lx + ((lz > 0 ? q.d : q.c) - z) * lz < -12) continue;
        const dx = Math.max(q.a - x, 0, x - q.b), dz = Math.max(q.c - z, 0, z - q.d); const far = Math.min(q.far * near, q.reach * high); if ((dx * dx + dz * dz > far * far || cover.hides(q.a, q.b, q.c, q.d, q.top)) && q.o.frustumCulled) { q.o.layers.disable(0); out.push(q.o); }
      }
      return out.length;
    };
  }

  // The faces of everything fixed within reach of a spot, gathered once, so that many sight lines there can be tried without going through the whole campus each time.
  function makeSights(solid) {
    const T = THREE, near = new T.Matrix4(), ball = new T.Sphere(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), ROUND = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [0.6, 0.5, 0.6], [-0.6, 0.5, 0.6], [0.6, 0.5, -0.6], [-0.6, 0.5, -0.6]].map((v) => new T.Vector3(...v).normalize()); let tri = [];
    return {
      // Everything touching the box from (x - r, y0, z - r) to (x + r, y1, z + r). Faces seen from one side only are marked with a 1.
      gather(x, z, r, y0, y1) {
        tri = []; const inside = (m) => ball.applyMatrix4(m) && Math.abs(ball.center.x - x) < r + ball.radius && Math.abs(ball.center.z - z) < r + ball.radius && ball.center.y - ball.radius < y1 && ball.center.y + ball.radius > y0;
        const take = (g, m, one) => {
          const p = g.attributes.position, ix = g.index, n = Math.min(ix ? ix.count : p.count, g.drawRange.start + g.drawRange.count);
          for (let i = g.drawRange.start; i + 2 < n; i += 3) {
            a.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(m); b.fromBufferAttribute(p, ix ? ix.getX(i + 1) : i + 1).applyMatrix4(m); c.fromBufferAttribute(p, ix ? ix.getX(i + 2) : i + 2).applyMatrix4(m);
            if (Math.min(a.x, b.x, c.x) > x + r || Math.max(a.x, b.x, c.x) < x - r || Math.min(a.z, b.z, c.z) > z + r || Math.max(a.z, b.z, c.z) < z - r || Math.min(a.y, b.y, c.y) > y1 || Math.max(a.y, b.y, c.y) < y0) continue;
            tri.push(a.x, a.y, a.z, b.x - a.x, b.y - a.y, b.z - a.z, c.x - a.x, c.y - a.y, c.z - a.z, one);
          }
        };
        for (const s of solid) s.traverseVisible((o) => {
          const m = [].concat(o.material || [])[0]; if (!o.isMesh || !m || m.visible === false) return; const g = o.geometry, one = m.side === T.FrontSide ? 1 : 0; if (!g.boundingSphere) g.computeBoundingSphere();
          if (!o.isInstancedMesh) { ball.copy(g.boundingSphere); if (inside(o.matrixWorld)) take(g, o.matrixWorld, one); return; }
          // An instanced piece is given one ball for all of its copies, so each copy needs its own.
          const own = (g.userData.ball = g.userData.ball || (g.boundingBox || g.computeBoundingBox(), g.boundingBox).getBoundingSphere(new T.Sphere()));
          for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, near); near.premultiply(o.matrixWorld); ball.copy(own); if (inside(near)) take(g, near, one); }
        });
        tri = new Float32Array(tri); return tri.length / 10;
      },
      // Is anything within r of a point, seen from either side?
      tight(p, r) { for (const d of ROUND) if (this.blocked(p, d, r, true)) return true; return false; },
      // Is anything in the way between two points? both: count faces from behind too.
      blocked(from, dir, far, both) {
        const { x: ox, y: oy, z: oz } = from, { x: dx, y: dy, z: dz } = dir;
        for (let i = 0; i < tri.length; i += 10) {
          const ux = tri[i + 3], uy = tri[i + 4], uz = tri[i + 5], vx = tri[i + 6], vy = tri[i + 7], vz = tri[i + 8], px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx, det = ux * px + uy * py + uz * pz; if (tri[i + 9] && !both ? det < 1e-9 : Math.abs(det) < 1e-9) continue;
          const sx = ox - tri[i], sy = oy - tri[i + 1], sz = oz - tri[i + 2], u = (sx * px + sy * py + sz * pz) / det; if (u < 0 || u > 1) continue;
          const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (dx * qx + dy * qy + dz * qz) / det; if (v < 0 || u + v > 1) continue;
          const t = (vx * qx + vy * qy + vz * qz) / det; if (t > 0 && t < far) return true;
        }
        return false;
      },
    };
  }

  SC.makeView = async function (canvas, map, world) {
    const T = THREE, gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    gl.outputEncoding = T.sRGBEncoding; SC.filmCurve(gl.capabilities.isWebGL2); gl.toneMapping = T.CustomToneMapping; gl.toneMappingExposure = 0.74; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
    SC.chip = gl; const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, 0.2, 2600), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fill = new T.HemisphereLight(0xffffff, 0x8a7f63, 0.6), sun = new T.DirectionalLight(0xffffff, 1);
    sun.castShadow = true;
    scene.add(fill, sun, sun.target); scene.fog = new T.Fog(0xffffff, 60, 400);
    const dome = SC.makeSky(scene), phone = Math.min(innerWidth, innerHeight) < 600, texels = phone ? 2048 : 4096, reach = phone ? 62 : 95;
    // The same sun again with no light of its own: a finer shadow map for the ground close by. Light 0 must stay the real sun.
    const close = new T.DirectionalLight(0x000000, 0), NEAR = 21, fine = phone ? 1024 : 2048; close.castShadow = true; scene.add(close, close.target);
    for (const [l, half, size, bias, lift] of [[sun, reach, texels, -0.0003, 0.05], [close, NEAR, fine, -0.00005, 0.018]]) { const s = l.shadow; s.mapSize.set(size, size); Object.assign(s.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 420 }); s.bias = bias; s.normalBias = lift; s.radius = half * 2; s.autoUpdate = false; }
    const aimSun = (l, x, z, half, size) => { const step = (half * 2) / size, sx = Math.round(x / step) * step, sz = Math.round(z / step) * step, sy = Math.round(rise(x, z)); l.target.position.set(sx, sy, sz); l.position.set(sx + S.dir[0] * 210, sy + S.dir[1] * 210, sz + S.dir[2] * 210); l.target.updateMatrixWorld(); l.updateMatrixWorld(); l.shadow.needsUpdate = true; };

    // Shaders are got ready as each stage of building is done (src/warm.js).
    const same = makeSame(), warmer = SC.makeWarmer(gl, scene, cam, [fill, sun, close], (o) => (fits(o) ? same(o.material) : o.material)); SC.laySkyMap();
    // On a computer, pictures go to the graphics chip one at a time as each stage is done. All at once in the first frame, they would hold up the page for a second or more. (On a phone, SC.letGo sees to it.)
    const sent = new Set(), send = async () => {
      if (SC.lite) return; const found = new Set(), look = (t) => { if (t && t.isTexture && !sent.has(t) && t.version > 0 && t.image && t.image.width > 64) found.add(t); };
      scene.traverse((o) => { for (const m of [].concat(o.material || [])) { for (const k of ['map', 'emissiveMap', 'relief']) look(m[k]); for (const u of Object.values(gl.properties.get(m).uniforms || {})) look(u && u.value); } });
      for (const t of found) { sent.add(t); gl.initTexture(t); await SC.turn(); }
    };
    SC.warm = () => { warmer.add(); return send(); }; // paints: pictures still to be painted (src/later.js).
    const rise = world.land.stand, rest = () => SC.lite && SC.breath(), paints = [], land = await SC.buildScene(map, scene, world, paints), _0 = await SC.warm(), _3 = await rest(), _a = await SC.turn(0.7), trees = await SC.buildTrees(world, scene), _b = await SC.turn(0.76), _ = await SC.buildFurniture(world, scene), _1 = await SC.warm(), _c = await SC.turn(0.82), jets = SC.buildLandmarks(map, scene, world.land), _4 = await rest(), later = SC.makeLater(paints, scene), _d = await SC.turn(), _2 = await join(scene, same, rest), _5 = await rest(), _6 = SC.sendOff(), fixed = scene.children.length, people = SC.makePeople(scene, world.land), patches = SC.makePatches(scene, world.land), movers = scene.children.slice(fixed), cover = makeCover(SC.hides || []), hide = makeHiding(scene, gl, cover, trees, close, rise); SC.hidden = (cam, ...box) => cover.at(cam.position) && cover.hides(...box);

    // A soft column of light over the door you need.
    const beamTex = SC.canvasTexture(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.85)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, false);
    const beam = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, 46, 24, 1, true).translate(0, 23, 0), new T.MeshBasicMaterial({ map: beamTex, color: SC.tint('#e0202f'), transparent: true, side: T.DoubleSide, depthWrite: false, fog: false }));
    const ring = new T.Mesh(new T.RingGeometry(2.5, 3.1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: SC.tint('#e0202f'), transparent: true, opacity: 0.9, depthTest: false })); ring.renderOrder = -10;
    scene.add(beam, ring);
    // Yellow ones mark the halls with an errand waiting, and green ones the halls on today's list.
    const posts = [0, 1, 2, 3, 4].map((i) => [beam, ring].map((m) => { const n = new T.Mesh(m.geometry, m.material.clone()); n.material.color.copy(SC.tint(i < 3 ? '#ffc31f' : '#2fc07a')); n.renderOrder = m.renderOrder; n.visible = false; scene.add(n); return n; }));

    const N = 2600, drops = new Float32Array(N * 3), r = SC.rng(4); for (let i = 0; i < N * 3; i++) drops[i] = r();
    const flakeTex = SC.canvasTexture(32, 32, (c) => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 15); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }, false);
    const snow = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)), new T.PointsMaterial({ map: flakeTex, size: 0.2, transparent: true, depthWrite: false }));
    const rain = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3)), new T.LineBasicMaterial({ color: 0xcfdbe2, transparent: true, opacity: 0.4 }));
    snow.frustumCulled = rain.frustumCulled = false; scene.add(snow, rain);
    function weather(t, kind) {
      snow.visible = kind === 'snow'; rain.visible = kind === 'rain'; if (!snow.visible && !rain.visible) return;
      const S = 44, p = (snow.visible ? snow : rain).geometry.attributes.position, fall = snow.visible ? 2.2 : 19, c = cam.position, wrap = (v, o) => ((((v - o) % S) + S) % S) + o;
      for (let i = 0; i < N; i++) {
        const x = wrap(drops[i * 3] * S + (snow.visible ? Math.sin(t + i) * 0.7 + t * 1.2 : 0), c.x - S / 2), y = wrap(drops[i * 3 + 1] * S - t * fall, c.y - S / 2), z = wrap(drops[i * 3 + 2] * S, c.z - S / 2);
        if (snow.visible) p.setXYZ(i, x, y, z); else { p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x, y + 0.75, z); }
      }
      p.needsUpdate = true;
    }

    const above = SC.makeSkyMap(gl, scene, [dome, beam, ring, ...posts.flat(), snow, rain, ...movers]); let sky = '', S = SC.SKIES.clear, tick = 0, lastX = 1e9, lastZ = 1e9;
    function setSky(k) {
      if (k === sky) return; sky = k; S = SC.SKIES[k]; lastX = 1e9;
      // The close map only reaches as far toward the sun as something 36 m tall could still throw a shadow from.
      const c = close.shadow.camera, up = S.dir[1] / Math.hypot(...S.dir), lean = NEAR * 1.6 * Math.sqrt(1 - up * up); c.near = Math.max(1, 210 - lean - 36 / up); c.far = 214 + lean; c.updateProjectionMatrix(); close.shadow.bias = -0.02 / (c.far - c.near);
      SC.setSkyLight(S); SC.skyLight.haze.value.w = c.far - c.near;
      scene.fog.color.set(S.fog); if (SC.leafGlow) SC.leafGlow.value = S.glow; scene.fog.near = S.near; scene.fog.far = S.far;
      sun.color.copy(SC.tint(S.sun)); sun.intensity = S.power; fill.intensity = S.fill; fill.color.copy(SC.tint(S.air)); fill.groundColor.copy(SC.tint(S.earth));
      land.snow(k === 'snow'); land.wet(k === 'rain'); trees.snow(k === 'snow');
      for (const m of land.sky) { m.color.copy(SC.tint(m.userData.own)).lerp(SC.tint(S.low), S.cloud === 1 ? 0.85 : m.userData.mix); m.needsUpdate = true; }
    }

    const ahead = new T.Vector3(), eye = new T.Vector3(), aim = new T.Vector3(), wantEye = new T.Vector3(), wantAim = new T.Vector3(); let snap = true, heading = 0, yaw = 0, zoom = 6;
    const open = (x0, y0, x1, y1) => { for (let i = 1; i <= 12; i++) if (world.surface(x0 + ((x1 - x0) * i) / 12, y0 + ((y1 - y0) * i) / 12) === SC.SURF.WALL) return (i - 1) / 12; return 1; };
    // For the talk after a crash: which side shows both people, with no wall, bench or bush in front. Worked out once for each scene.
    const sights = makeSights(scene.children.slice(0, fixed).filter((o) => o !== dome)), shot = { of: null, best: [1, 0] };
    function side(s, me) {
      if (shot.of === s) return shot.best; shot.of = s; const p = s.ped, d = Math.atan2(p.y - me.y, p.x - me.x), y = rise(p.x, p.y); sights.gather(p.x, p.y, 5.6, y - 2, y + 4); let best = [-9, 0, 1];
      for (const k of [1.15, -1.15, 1.9, -1.9, 1.5, -1.5, 2.6, -2.6, 0.7, -0.7, 2.25, -2.25]) {
        const dx = Math.cos(d + k), dy = Math.sin(d + k), o = Math.max(1.6, 4.9 * open(p.x, p.y, p.x - dx * 5.1, p.y - dy * 5.1)), ex = p.x - dx * o, ez = p.y - dy * o, from = new T.Vector3(ex, Math.max(rise(p.x, p.y) + 1.75, rise(ex, ez) + 0.8), ez), mx = (p.x * 2 + ex) / 3, mz = (p.y * 2 + ez) / 3, nx = (p.x + ex) / 2, nz = (p.y + ez) / 2; let score = (o / 4.9) * 1.8 - 0.35 * Math.cos((p.dir || 0) - d - k) - 0.5 * Math.abs(Math.cos(k)); // Faces are worth more than backs, nothing may be right against the eye, and too close cuts off heads.
        if (sights.tight(from, 0.8)) score -= 2; to.set(dx, 0, dy); if (sights.blocked(from, to, o + 3)) score -= 0.4; if (o < 3.2) score -= 1.5;
        for (const [q, h] of [[p, 0.25], [p, 0.9], [me, 0.3], [me, 1.2], [{ x: mx, y: mz }, 0.3], [{ x: nx, y: nz }, 0.3], [{ x: nx + dy * 0.7, y: nz - dx * 0.7 }, 0.3], [{ x: nx - dy * 0.7, y: nz + dx * 0.7 }, 0.3]]) { const to = new T.Vector3(q.x, rise(q.x, q.y) + h, q.y).sub(from), far = to.length(); if (sights.blocked(from, to.normalize(), far - 0.3)) score -= 0.5; }
        if (score > best[0] + 0.05) best = [score, d + k, o];
      }
      return (shot.best = [best[2], best[1]]);
    }
    // Where to stand at the start of a ride, or after a jump. Real walls, roofs, posts and trees are looked at, not just the map, and the clearest of many places wins.
    // It holds until the rider has gone a few metres. o: how far round, k: how close, up: how much higher.
    let hold = null; const eyeAt = new T.Vector3(), to = new T.Vector3();
    function stand(me, face, back, h) {
      const y = rise(me.x, me.y); let least = 1e9; sights.gather(me.x, me.y, 8, y - 1, y + 6); hold = { o: 0, k: 1, up: 0, x: me.x, y: me.y };
      for (const o of [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.4, -1.4, 2, -2, 2.7, -2.7]) for (const k of [1, 0.8, 0.62]) for (const up of [0, 0.8]) {
        const c = Math.cos(face + o), s = Math.sin(face + o), ex = me.x - c * back * k, ez = me.y - s * back * k; let cost = Math.abs(o) * 1.3 + (1 - k) * 2 + up * 0.7; if (cost >= least) continue;
        eyeAt.set(ex, Math.max(y + h, rise(ex, ez) + 1.2) + up, ez); if (open(me.x, me.y, ex, ez) < 1) cost += 12; if (sights.tight(eyeAt, 0.9)) cost += 6;
        for (const [side, high, much] of [[0, 1.5, 3], [0, 0.7, 2], [0.45, 1.1, 1], [-0.45, 1.1, 1]]) { to.set(me.x - s * side, y + high, me.y + c * side).sub(eyeAt); const far = to.length(); if (sights.blocked(eyeAt, to.normalize(), far - 0.3)) cost += much; }
        // How much of the view ahead is open.
        for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) { const vx = Math.cos(face + o + a), vy = Math.sin(face + o + a); to.set(vx, -0.06, vy); cost += sights.blocked(eyeAt, to, 6) ? 0.9 : 0.7 * (1 - open(me.x, me.y, me.x + vx * 11, me.y + vy * 11)); }
        if (cost < least) { least = cost; Object.assign(hold, { o, k, up }); }
      }
    }
    // Moves a point off any wall closer than a metre or so.
    const clearOf = (p) => { for (let n = 0; n < 3; n++) { let x = 0, z = 0; for (let i = 0; i < 8; i++) { const c = Math.cos(i * 0.7854), s = Math.sin(i * 0.7854); if (world.surface(p.x + c * 0.7, p.z + s * 0.7) === SC.SURF.WALL) { x -= c; z -= s; } } const l = Math.hypot(x, z); if (l < 0.1) return; p.x += (x / l) * 0.25; p.z += (z / l) * 0.25; } };
    function camera(g, dt) {
      const { me, scene: s } = g; let ease = 9;
      if (g.mode === 'title') {
        const [fx, fy, far, from = 2.45] = map.view, t = from + (calm ? 0 : Math.sin(g.time * 0.07) * 0.38), y = rise(fx, fy); ease = 50;
        wantEye.set(fx + Math.cos(t) * far, y + 7.5, fy + Math.sin(t) * far); wantAim.set(fx - Math.cos(t) * 20, y + 5.5, fy - Math.sin(t) * 20);
      } else if (s) {
        const p = s.ped, best = side(s, me); ease = 4;
        const up = s.type === 'struck' ? 1.05 : 0, r2 = best[0], y = rise(p.x, p.y), ex = p.x - Math.cos(best[1]) * r2, ez = p.y - Math.sin(best[1]) * r2; wantEye.set(ex, Math.max(y + 1.75 - up * 0.35 - Math.max(0, 3.6 - r2) * 0.3, rise(ex, ez) + 0.8), ez); s.eye = { x: ex, y: ez }; wantAim.set(p.x + (me.x - p.x) * 0.35, y + up + (s.phase === 'choose' ? -0.1 : 0.25), p.y + (me.y - p.y) * 0.35);
      } else {
        const face = me.dir + (g.look ? Math.PI : 0); heading = snap ? face : heading + SC.angle(face - heading) * Math.min(1, dt * (g.look || SC.angle(face - heading) > 1.5 ? 11 : 4.5));
        const foot = g.walk || me.off, back = foot ? 4.4 : 4.7 + me.v * 0.045, h = foot ? 2.3 : 2.25 - Math.min(0.35, me.v * 0.018); zoom = snap ? back : zoom + (back - zoom) * Math.min(1, dt * 3);
        if (snap) { cam.position.set(me.x - Math.cos(face) * back, rise(me.x, me.y) + h, me.y - Math.sin(face) * back); cam.lookAt(me.x, cam.position.y - 0.4, me.y); trees.near(cam, 0); stand(me, face, back, h); } const kept = hold ? 1 - SC.clamp((Math.hypot(me.x - hold.x, me.y - hold.y) - 2) / 4, 0, 1) : 0; if (!kept) hold = null;
        // With a wall close behind, swing round to the side with the most room.
        let k = -1, swing = 0; const back2 = zoom + 0.6;
        for (const o of [0, 0.35, -0.35, 0.75, -0.75, 1.2, -1.2]) { const q = open(me.x, me.y, me.x - Math.cos(heading + o) * back2, me.y - Math.sin(heading + o) * back2); if (q > k + 0.08) { k = q; swing = o; } if (k > 0.7) break; }
        if (k < 1) k -= 0.1; if (kept > 0.5) swing = hold.o; k = Math.max(0.4, kept ? k + (hold.k - k) * kept : k); yaw = snap ? swing : yaw + (swing - yaw) * Math.min(1, dt * 4);
        const cx = Math.cos(heading + yaw), cy = Math.sin(heading + yaw), lead = 5 * k * k; ease = 14;
        const ex = me.x - cx * zoom * k, ez = me.y - cy * zoom * k, y = rise(me.x, me.y); wantEye.set(ex, Math.max(y + h, rise(ex, ez) + 1.2) + (kept ? hold.up * kept : 0), ez); clearOf(wantEye); wantAim.set(me.x + cx * lead, (y + rise(me.x + cx * lead, me.y + cy * lead)) / 2 + 1.35, me.y + cy * lead);
      }
      const f = snap ? 1 : 1 - Math.exp(-ease * dt); eye.lerp(wantEye, f); aim.lerp(wantAim, f); snap = false;
      const j = calm ? 0 : g.shake * 0.09; cam.position.set(eye.x + Math.sin(g.time * 61) * j, eye.y + Math.cos(g.time * 53) * j, eye.z); cam.lookAt(aim);
      // The view widens with speed, so a fast ride feels fast.
      const fov = (cam.aspect < 0.8 ? 72 : 60) + (calm || g.mode !== 'ride' ? 0 : Math.min(18, Math.max(0, me.v - 4) * 0.8) + (me.boost ? 5 : 0)); cam.fov += (fov - cam.fov) * (f === 1 ? 1 : Math.min(1, dt * 5)); cam.updateProjectionMatrix();
    }

    const best = Math.min(devicePixelRatio || 1, 1.5); let ratio = best, w = 0, h = 0, plain = false, skip = 0, bound = null;
    // Keeps the picture steady on a slower machine. Two things can be given up a little at a time: work for the processor (0 to 3) and for the graphics chip (0 to 8).
    // Whichever is holding things up goes first, and a blurred picture is no help to a slow processor. When all has run well for a while, one step is taken back; if that proves too much, the next try waits longer.
    // Phones begin part way down, and work their way up if they can.
    const pace = { work: +SC.lite, chip: SC.lite ? 2 : 0, frames: 0, late: 0, busy: 0, good: 0, wait: 4, tried: 99, age: 0 }, CHIP = 6;
    function steady(dt, busy) {
      const p = pace; if (dt > 0.3) return; p.frames++; p.tried += dt; p.age += dt; p.busy += (busy - p.busy) * 0.05; if (dt > 0.0225) p.late++; if (p.frames < 30) return;
      const late = p.late / p.frames, much = late > 0.75 ? 2 : 1, own = w && Math.abs(gl.getPixelRatio() - ratio) < 0.01; p.frames = p.late = 0; if (p.age < 1.5) return; // The first moments of a scene say little.
      if (late > 0.3) {
        p.good = 0; if (p.tried < 8) p.wait = Math.min(120, p.wait * 2); p.tried = 99;
        const cpu = p.busy > 11; if ((cpu || p.chip >= CHIP + 2) && p.work < 3) p.work++; else if (p.chip < (cpu ? 2 : CHIP + 2)) p.chip = Math.min(CHIP + 2, p.chip + (!own && p.chip < CHIP ? CHIP + 1 - p.chip : much)); else if (p.work < 3) p.work++;
      } else if (late < 0.07) { p.good += 0.5; if (p.good >= p.wait && (p.chip || (p.work && p.busy < 9))) { p.good = 0; p.tried = 0; if (p.chip && (!p.work || p.busy > 6)) p.chip--; else p.work--; } } else p.good = Math.max(0, p.good - 1);
    }
    // Puts the steps into effect, before a picture is begun. Sharpness goes in small steps; shade fades over a second.
    function settle(dt) {
      const p = pace, E = SC.skyLight.ease.value, r = Math.max(Math.min(best, 0.75), best * (1 - Math.min(p.chip, CHIP) * 0.085)), go = (v, to) => v + SC.clamp(to - v, -dt * 1.2, dt * 1.2);
      if (Math.abs(r - ratio) > 0.01) { const own = Math.abs(gl.getPixelRatio() - ratio) < 0.01; ratio = r; if (own) resize(); }
      E.x = go(E.x, p.chip > CHIP || p.work > 2 || plain ? 0 : 1); E.y = plain ? 0 : go(E.y, p.chip > CHIP + 1 ? 0 : 1);
    }
    function resize() { w = canvas.clientWidth || innerWidth; h = canvas.clientHeight || innerHeight; gl.setPixelRatio(ratio); gl.setSize(w, h, false); if (SC.leafWide) SC.leafWide.value = w * ratio; SC.skyLight.lens.value.set(w * ratio, h * ratio, 0.25, 0.012); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    resize(); addEventListener('resize', resize);
    setSky('clear'); warmer.add();

    await SC.turn(0.95); SC.warm = null; SC.sendOff(); await later.near([map.view], 110); await SC.painter.settled(SC.breath); await send(); await warmer.done();
    return {
      cut() { snap = true; later.hurry(); }, gl,
      // Paints whatever is near a place before a ride starts there. Gives nothing if all of it is done.
      near: (x, y) => later.near([[x, y]], 130), left: later.left, toward(home) { bound = home; }, // toward: the dorm picked in the menus
      cam, sort: (c, t) => trees.near(c, t),
      shade(v) { plain = !v; }, pace,
      // Frees the graphics memory, for switching campus. The canvas cannot be used again.
      dispose() {
        removeEventListener('resize', resize); later.stop(); SC.painter.rest();
        const drop = (v) => { if (v && v.isTexture) v.dispose(); }, free = (m) => { Object.values(m).forEach(drop); for (const u of Object.values({ ...m.uniforms, ...gl.properties.get(m).uniforms })) drop(u && u.value); m.dispose(); };
        scene.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [], o.customDepthMaterial || [])) free(m); if (o.shadow && o.shadow.map) o.shadow.map.dispose(); });
        SC.letAllGo(); SC.dropWhite(); SC.hidden = null; gl.renderLists.dispose(); above.dispose(); gl.dispose(); gl.forceContextLoss();
        gl.info.programs = []; // A few pictures outlive the campus and still know of this list, and through it of all the rest.
      },
      // dt: how much the game moved on by, real: how long the last picture took.
      draw(g, dt, real = dt) {
        const began = performance.now(); settle(dt); if (snap) pace.age = 0;
        SC.tidy(); setSky(SC.skyNow(g)); camera(g, dt); people(g); patches.draw(g);
        const on = g.mode !== 'title' && g.mode !== 'report', d = on && g.dest(); beam.visible = ring.visible = !!d;
        if (d) { const far = Math.hypot(d.x - g.me.x, d.y - g.me.y); const y = rise(d.x, d.y); beam.position.set(d.x, y, d.y); ring.position.set(d.x, y + 0.04, d.y); beam.material.opacity = SC.clamp((far - 4) / 40, 0.12, 0.6); ring.scale.setScalar(1 + (calm ? 0 : Math.sin(g.time * 4) * 0.05)); }
        const goals = SC.goals(g); posts.forEach(([b, o], i) => { const p = on && g.style === 'roam' && !g.errand && (i < 3 ? g.offers[i] : goals[i - 3]); b.visible = o.visible = !!p; if (!p) return; const y = rise(p.x, p.y); b.position.set(p.x, y, p.y); o.position.set(p.x, y + 0.04, p.y); b.material.opacity = SC.clamp((Math.hypot(p.x - g.me.x, p.y - g.me.y) - 4) / 60, 0.1, 0.45); });
        cam.getWorldDirection(ahead); const c0 = g.mode === 'title' ? { x: aim.x, y: aim.z } : g.me, hx = c0.x + ahead.x * reach * 0.45, hz = c0.y + ahead.z * reach * 0.45, jump = Math.hypot(hx - lastX, hz - lastZ) > 9; tick++;
        // Close shadows are redrawn every frame. The wide map takes turns with the map of heights, so no frame pays for all three.
        const { x: nearby, y: shady } = SC.skyLight.ease.value, few = pace.work || SC.lite ? 2 : 1, lift = shady > 0 && !above.near(c0.x, c0.y);
        if (shady > 0) { if (nearby > 0 && (jump || tick % few === 0)) aimSun(close, c0.x + ahead.x * NEAR * 0.6, c0.y + ahead.z * NEAR * 0.6, NEAR, fine); if (jump || (!lift && tick % (4 * few) === few - 1)) { lastX = hx; lastZ = hz; aimSun(sun, hx, hz, reach, texels); } }
        dome.position.copy(cam.position);
        SC.skyLight.drift.value = calm ? 0 : g.time * 0.002; weather(calm ? 0 : g.time, sky); jets(g.time, sky !== 'snow'); SC.skyLight.haze.value.z = calm ? 0 : tick % 61; cover.aim(cam.position); trees.near(cam, calm ? 0 : g.time, cover, pace.work > 1 ? 0.7 : 1); if (lift) above.draw(c0.x, rise(c0.x, c0.y), c0.y); hide(cam, g.mode !== 'title' && g.me.v > 1, pace.work > 1 ? 0.6 : 1, g.mode === 'title' ? 2.5 : 1); gl.render(scene, cam);
        // A frame that also painted a picture says nothing of how fast this machine draws, and nor does the one after it.
        if (skip) skip--; else steady(real, performance.now() - began); const spot = g.mode === 'title' && bound || c0; if (later.tick(g, spot.x, spot.y)) skip = 2;
      },
    };
  };
})((globalThis.SC = globalThis.SC || {}));
