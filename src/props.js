// Landmarks, and the helpers that build them.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE;

  // Joins small geometries into one, each with its own colour.
  // Shapes added one after another, each in its own colour and place, and kept as one plain list of numbers. Holding on to thousands of small shapes until the end takes far more memory.
  SC.Pile = class {
    constructor() { this.n = 0; this.to = [0, 1, 2].map(() => new Float32Array(900)); }
    add(geo, color, m) {
      const I = geo.index && geo.index.array, c = SC.tint(color), { position: P, normal: N } = geo.attributes, count = I ? geo.index.count : P.count, end = (this.n + count) * 3;
      if (end > this.to[0].length) this.to = this.to.map((a) => { const b = new Float32Array(Math.max(end, Math.ceil(a.length * 1.6))); b.set(a); return b; });
      const [p, n, k] = this.to, e = m && m.elements, f = m && new (T().Matrix3)().getNormalMatrix(m).elements; let w = this.n * 3;
      for (let j = 0; j < count; j++, w += 3) {
        const i = I ? I[j] : j, x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = N.getX(i), b = N.getY(i), d = N.getZ(i); k[w] = c.r; k[w + 1] = c.g; k[w + 2] = c.b;
        if (!m) { p[w] = x; p[w + 1] = y; p[w + 2] = z; n[w] = a; n[w + 1] = b; n[w + 2] = d; continue; }
        p[w] = e[0] * x + e[4] * y + e[8] * z + e[12]; p[w + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; p[w + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const X = f[0] * a + f[3] * b + f[6] * d, Y = f[1] * a + f[4] * b + f[7] * d, Z = f[2] * a + f[5] * b + f[8] * d, l = Math.sqrt(X * X + Y * Y + Z * Z) || 1; n[w] = X / l; n[w + 1] = Y / l; n[w + 2] = Z / l;
      }
      this.n += count;
    }
    shape() { const G = T(), g = new G.BufferGeometry(); ['position', 'normal', 'color'].forEach((k, i) => g.setAttribute(k, new G.BufferAttribute(this.to[i].slice(0, this.n * 3), 3))); return g; }
  };
  SC.fuse = function (parts) { const pile = new SC.Pile(); for (const [geo, color, m] of parts) pile.add(geo, color, m); return pile.shape(); };
  SC.at = function (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const G = T(); return new G.Matrix4().compose(new G.Vector3(x, y, z), new G.Quaternion().setFromEuler(new G.Euler(rx, ry, rz)), new G.Vector3(sx, sy, sz));
  };

  SC.buildLandmarks = function (map, scene, land) {
    const G = T(), box = (w, h, d) => new G.BoxGeometry(w, h, d), ball = (r) => new G.SphereGeometry(r, 14, 10), rod = (a, b, h, n = 10) => new G.CylinderGeometry(a, b, h, n);
    const mat = new G.MeshLambertMaterial({ vertexColors: true, side: G.DoubleSide }), jets = [];
    const add = (m, parts) => { const q = new G.Mesh(SC.fuse(parts), mat); q.position.set(m.x, land.height(m.x, m.y), m.y); q.castShadow = q.receiveShadow = true; scene.add(q); return q; };
    const make = {
      // Archie, the bronze mammoth outside Morrill Hall.
      mammoth(m) {
        const b = '#6a4a2c', d = '#573b22', iv = '#d8c49a', p = [[box(5, 0.7, 2.8), '#b9ae98', SC.at(0, 0.35, 0)], [ball(1.25), b, SC.at(-0.3, 3.1, 0, 0, 0, 0.12, 1.35, 1, 0.82)], [ball(0.95), b, SC.at(0.6, 3.75, 0, 0, 0, 0, 1, 1, 0.9)], [ball(0.8), b, SC.at(1.75, 4.15, 0, 0, 0, 0, 0.95, 1.25, 0.85)]];
        for (const [x, z] of [[-1.3, 0.55], [-1.3, -0.55], [0.75, 0.55], [0.75, -0.55]]) p.push([rod(0.36, 0.3, 2.4), d, SC.at(x, 1.8, z)]);
        p.push([new G.TorusGeometry(1.2, 0.2, 7, 14, 1.9), b, SC.at(2.1, 2.75, 0, 0, 0, -0.55)]);
        for (const z of [0.36, -0.36]) { p.push([new G.TorusGeometry(1.15, 0.1, 6, 18, 3.3), iv, SC.at(2.75, 3.2, z, z * 0.6, 0, 2.75)]); p.push([ball(0.45), d, SC.at(1.45, 4.1, z * 2.1, 0, 0, 0, 0.7, 1, 0.25)]); }
        add(m, p).rotation.y = -Math.PI / 2;
      },
      // Torn Notebook: torn, spiral-bound pages caught by the wind.
      notebook(m) {
        const page = (w, h, x, y, z, ry, rz) => { const g = new G.PlaneGeometry(w, h, 8, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin(q.getX(i) * 1.1) * 0.45); g.computeVertexNormals(); return [g, '#f3f1ea', SC.at(x, y, z, 0, ry, rz)]; };
        const p = [page(4, 5, 0, 3.6, 0, 0.3, 0.35), page(2.6, 2, 3.2, 1.2, 1.6, -0.5, -0.4), page(2.2, 1.7, -3, 1, -1.6, 0.9, 0.5)];
        for (let i = 0; i < 9; i++) p.push([new G.TorusGeometry(0.3, 0.05, 5, 12), '#3a6ea8', SC.at(-2.6 + i * 0.52 + 0.7, 5.5 + i * 0.19, 0, 0, 1.4, 0)]);
        add(m, p);
      },
      // A tapering aluminium pole on a stone collar, its flag folding along the wind.
      flag(m) {
        const g = new G.PlaneGeometry(2.6, 1.5, 14, 3), v = g.attributes.position; for (let i = 0; i < v.count; i++) { const u = (v.getX(i) + 1.3) / 2.6; v.setZ(i, Math.sin(u * 7 + v.getY(i) * 0.7) * 0.2 * u); v.setY(i, v.getY(i) - u * u * 0.34); } g.computeVertexNormals();
        add(m, [[rod(0.05, 0.11, 12, 12), '#c9cdce', SC.at(0, 6, 0)], [rod(0.55, 0.62, 0.3, 20), '#b9ae98', SC.at(0, 0.13, 0)], [rod(0.17, 0.2, 0.12, 12), '#a9adae', SC.at(0, 0.32, 0)], [rod(0.008, 0.008, 9.8, 3), '#e6e6e0', SC.at(0.13, 6.2, 0)], [box(0.05, 0.16, 0.05), '#8d9294', SC.at(0.1, 1.3, 0)], [g, '#a51d26', SC.at(1.38, 10.9, 0)], [ball(0.11), '#b38a34', SC.at(0, 12.08, 0)]]);
      },
      // An open shelter in the arboretum.
      porch(m) {
        const p = [[box(10, 0.25, 5), '#c4baa6', SC.at(0, 0.02, 0)], [box(11, 0.3, 6), '#efe9da', SC.at(0, 3.5, 0)], [new G.CylinderGeometry(0.4, 4.6, 2, 4, 1, false, 0.7854), '#5c5148', SC.at(0, 4.65, 0, 0, 0, 0, 1.66, 1, 0.9)]];
        for (let i = 0; i < 4; i++) for (const z of [-2.2, 2.2]) p.push([rod(0.17, 0.2, 3.4), '#efe9da', SC.at(-4.5 + i * 3, 1.8, z)]);
        add(m, p).rotation.y = 0.3;
      },
      tractor(m) {
        const red = '#a3231f', dark = '#24221f', wheel = (r, w, x, z) => [[new G.CylinderGeometry(r, r, w, 18).rotateX(Math.PI / 2), dark, SC.at(x, r, z)], [new G.CylinderGeometry(r * 0.52, r * 0.52, w + 0.06, 12).rotateX(Math.PI / 2), '#e8d9a8', SC.at(x, r, z)]];
        add(m, [[box(2.6, 0.95, 0.95), red, SC.at(1.1, 1.55, 0)], [box(1.5, 0.7, 1.3), dark, SC.at(-0.7, 1.35, 0)], [box(1.5, 1.5, 1.5), '#39505c', SC.at(-0.7, 2.4, 0)], [box(1.8, 0.16, 1.8), red, SC.at(-0.7, 3.2, 0)], [rod(0.07, 0.07, 1.2), dark, SC.at(1.7, 2.5, 0)], ...wheel(1, 0.55, -0.9, 1.05), ...wheel(1, 0.55, -0.9, -1.05), ...wheel(0.6, 0.4, 1.9, 0.8), ...wheel(0.6, 0.4, 1.9, -0.8)]).rotation.y = 0.5;
      },
      dish(m) { add(m, [[rod(0.25, 0.4, 2.6), '#8d9499', SC.at(0, 1.3, 0)], [new G.SphereGeometry(3.4, 20, 8, 0, 6.2832, 0, 0.75), '#eceeec', SC.at(0, 6.1, 0, Math.PI + 0.75, 0, 0)], [rod(0.05, 0.05, 2.6), '#6d7276', SC.at(0, 4.4, 1.2, 0.75, 0, 0)]]); },
      sculpture(m) {
        const rust = '#7a3f22', red = '#c2331f';
        if (m.label === 'Old Glory') add(m, [[box(0.45, 9, 0.45), red, SC.at(0, 4.2, 0, 0.35, 0, 0.3)], [box(0.45, 9, 0.45), red, SC.at(0, 4.2, 0, -0.4, 0, -0.3)], [box(6, 0.45, 0.45), red, SC.at(0, 6, 0, 0, 0.6, 0.25)]]);
        else if (m.label === 'Greenpoint') make.greenpoint(m);
        else if (/Pyramid/.test(m.label)) add(m, [[new G.ConeGeometry(1.7, 2.6, 4), '#b48a4a', SC.at(0, 1.3, 0)]]);
        else if (/Wheels/.test(m.label)) add(m, [[new G.TorusGeometry(1.8, 0.16, 8, 28), '#d8b23a', SC.at(0, 2.1, 0, 0, 0.4, 0)], [new G.TorusGeometry(1, 0.14, 8, 24), '#2f6f9e', SC.at(1.6, 3.6, 0.5, 0, 0.4, 0)], [rod(0.1, 0.1, 4), '#33383d', SC.at(0.8, 2, 0.2)]]);
        else if (m.label === 'Fallen Dreamer') add(m, [[box(2.6, 0.6, 1.8), '#b9ae98', SC.at(0, 0.3, 0)], [ball(0.95), '#6f7a5e', SC.at(0, 1.2, 0, 0, 0.5, 1.2, 1.25, 1, 0.9)]]);
        else add(m, [[box(2.2, 0.5, 2.2), '#b9ae98', SC.at(0, 0.25, 0)], [box(0.5, 3.6, 1.6), '#8d9499', SC.at(-0.3, 2.2, 0, 0, 0.4, 0.2)], [box(0.5, 2.6, 1.2), rust, SC.at(0.6, 1.7, 0.2, 0, -0.5, -0.35)]]);
      },
    };
    Object.assign(make, SC.moreMarks({ add, box, rod, ball, scene, land, jets }), SC.marksToday({ add, box, rod, ball, scene, land }));
    for (const m of map.marks) make[m.k](m);
    const stadium = map.buildings.find((b) => b.n === 'Memorial Stadium');
    if (stadium?.i[0]) {
      // Sloped seating and end zones inside the bowl.
      const s = new SC.Soup(), ring = stadium.i[0], q = SC.bounds(ring), cx = (q[0] + q[2]) / 2, cz = (q[1] + q[3]) / 2, one = [[0, 0], [1, 0], [1, 1], [0, 1]];
      ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], k = (p, f, y) => [cx + (p[0] - cx) * f, y, cz + (p[1] - cz) * f], n = [cx - a[0], 40, cz - a[1]], L = Math.hypot(...n); for (let r = 0; r < 6; r++) { const f0 = 0.72 + r * 0.047, y0 = 2 + r * 4; s.quad(k(a, f0, y0), k(b, f0, y0), k(b, f0 + 0.047, y0 + 4), k(a, f0 + 0.047, y0 + 4), n.map((v) => v / L), one, r % 2 ? [0.42, 0.03, 0.04] : [0.55, 0.06, 0.07]); } });
      const seats = s.mesh(new G.MeshLambertMaterial({ vertexColors: true, side: G.DoubleSide })); seats.position.y = land.height(cx, cz); scene.add(seats);
    }
    return (t, on) => jets.forEach((j, i) => { j.visible = on; j.scale.y = 1 + Math.sin(t * 7 + i * 1.9) * 0.12; });
  };
})((globalThis.SC = globalThis.SC || {}));

// The common things of a campus, each built twice: near, with every part, and far, the same outline in a few faces.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE;
  // Shade where a thing meets the ground and on its undersides, painted into the colours.
  SC.grounded = function (parts) {
    const g = SC.fuse(parts), p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
    for (let i = 0; i < p.count; i++) { const k = (0.62 + 0.38 * Math.min(1, Math.max(0, p.getY(i)) / 0.4)) * (n.getY(i) < -0.4 ? 0.62 : 1); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
    return g;
  };
  // One material for all of it: paint gone dull in patches, varnish worn to grey along the grain, a little shine, snow on top.
  // Wood is told from paint by its colour.
  let shared = null, owner = null;
  SC.furnMat = function () {
    const G = T(); if (shared && owner === SC.snowed) return shared; owner = SC.snowed;
    const m = shared = new G.MeshPhongMaterial({ vertexColors: true, specular: 0x2a2a2a, shininess: 26 });
    m.onBeforeCompile = (s) => {
      s.uniforms.snowed = SC.snowed; s.uniforms.wetted = SC.wetted;
      s.vertexShader = 'varying vec3 vO;varying float vUp;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vO=position;vUp=normal.y;
        #ifdef USE_INSTANCING
          vO+=instanceMatrix[3].xyz*.37;
        #endif`);
      s.fragmentShader = `varying vec3 vO;varying float vUp;uniform float snowed,wetted;
        float f1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
        float f2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(f1(i),f1(i+vec2(1,0)),f.x),mix(f1(i+vec2(0,1)),f1(i+vec2(1,1)),f.x),f.y);}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
          vec3 dc=diffuseColor.rgb;float wood=step(1.35,dc.r/(dc.g+.002))*step(1.45,dc.g/(dc.b+.002))*step(.02,dc.g);
          float dull=f2(vec2(vO.x+vO.z,vO.y)*vec2(5.,3.1)),grain=f2(vec2((vO.x+vO.y)*70.,vO.z*4.));
          dc*=mix(.84+.26*dull,.72+.5*grain,wood);dc=mix(dc,vec3(.30,.27,.22),wood*.55*smoothstep(.52,.86,f2(vec2(vO.x*9.+vO.y*9.,vO.z*2.6))));
          dc*=1.-wetted*.5*max(vUp,0.);diffuseColor.rgb=mix(dc,vec3(.8,.84,.88),smoothstep(.5,.85,vUp)*min(1.,snowed*3.6));`);
    };
    return m;
  };

  SC.bits = function () {
    const G = T(), A = SC.at, Q = Math.PI / 2, IRON = '#232527', STEEL = '#9da3a6', BROWN = '#4a4038', W = '#ffffff';
    const box = (w, h, d) => new G.BoxGeometry(w, h, d), rod = (a, b, h, n = 8) => new G.CylinderGeometry(a, b, h, n), ball = (r, n = 10) => new G.SphereGeometry(r, n, Math.ceil(n * 0.7)), ring = (r, t, m = 5, n = 16, arc = 6.2832) => new G.TorusGeometry(r, t, m, n, arc);
    const lathe = (p, n = 12) => new G.LatheGeometry(p.map(([r, y]) => new G.Vector2(r, y)), n), pipe = (p, r, n = 10, m = 5) => new G.TubeGeometry(new G.CatmullRomCurve3(p.map((q) => new G.Vector3(...q))), n, r, m, false);
    // A round bar from one point to another.
    const bar = (p, q, r, col, n = 5) => { const a = new G.Vector3(...p), b = new G.Vector3(...q), d = b.clone().sub(a), L = d.length(); return [rod(r, r, L, n), col, new G.Matrix4().compose(a.add(b).multiplyScalar(0.5), new G.Quaternion().setFromUnitVectors(new G.Vector3(0, 1, 0), d.normalize()), new G.Vector3(1, 1, 1))]; };
    const bolts = (r, y, col, n = 4) => Array.from({ length: n }, (_, i) => [rod(0.018, 0.022, 0.05, 6), col, A(Math.cos(i * 6.2832 / n + 0.785) * r, y, Math.sin(i * 6.2832 / n + 0.785) * r)]);

    // Cast lamp posts: a concrete footing, a base plate with bolts, a moulded base with its little door, a collar, a slim shaft.
    const foot = (col) => [[rod(0.27, 0.29, 0.1, 14), '#aaa596', A(0, 0.03, 0)], [lathe([[0.2, 0.08], [0.2, 0.11], [0.165, 0.13], [0.175, 0.2], [0.15, 0.3], [0.14, 0.56], [0.16, 0.6], [0.15, 0.65], [0.095, 0.74], [0.09, 0.82], [0.068, 0.86], [0.052, 3.4]]), col, null], [box(0.02, 0.2, 0.11), '#1a1b1c', A(0.142, 0.44, 0)], ...bolts(0.165, 0.13, '#6f7375')];
    const cheap = (col, h) => [[rod(0.13, 0.18, 0.62, 5), col, A(0, 0.31, 0)], [rod(0.05, 0.07, h, 5), col, A(0, 0.6 + h / 2, 0)]];
    // Bars the banners hang from, with a ball at each end and a clamp round the post.
    const arms = [3.32, 2.3].flatMap((y) => [[rod(0.014, 0.014, 1.52, 5), IRON, A(0, y, 0, 0, 0, Q)], [rod(0.075, 0.075, 0.07, 8), IRON, A(0, y, 0)], ...[-0.77, 0.77].map((x) => [ball(0.028, 6), IRON, A(x, y, 0)])]);
    const globe = { near: [...foot(IRON), [lathe([[0.055, 3.38], [0.085, 3.42], [0.06, 3.48], [0.06, 3.54], [0.13, 3.62], [0.15, 3.68], [0.12, 3.71]]), IRON, null], [lathe([[0.11, 3.69], [0.2, 3.78], [0.235, 3.92], [0.21, 4.08], [0.13, 4.2], [0.07, 4.23]], 14), '#fbf9f0', null], [lathe([[0.08, 4.22], [0.085, 4.25], [0.03, 4.29], [0.035, 4.33], [0.001, 4.4]], 8), IRON, null]], far: [...cheap(IRON, 3), [ball(0.23, 7), '#fbf9f0', A(0, 3.95, 0, 0, 0, 0, 1, 1.2, 1)]] };
    // A flat disc of light hung under an open hoop.
    const yoke = { near: [...foot(IRON), [ring(0.27, 0.022, 5, 14, Math.PI), IRON, A(0, 3.74, 0, 0, 0, Math.PI)], [ring(0.27, 0.022, 5, 10, Math.PI), IRON, A(0, 3.74, 0, 0, Q, Math.PI)], [rod(0.075, 0.05, 0.1), IRON, A(0, 3.44, 0)], [lathe([[0.29, 3.76], [0.36, 3.77], [0.37, 3.83], [0.33, 3.88], [0.12, 3.92], [0.05, 3.97], [0.001, 3.98]], 18), IRON, null], [rod(0.27, 0.27, 0.02, 18), '#f3efdf', A(0, 3.765, 0)]], far: [...cheap(IRON, 2.9), [rod(0.3, 0.36, 0.13, 8), IRON, A(0, 3.84, 0)], [rod(0.25, 0.25, 0.02, 8), '#f3efdf', A(0, 3.76, 0)]] };
    // East Campus: a square brown post with a flat square head.
    const square = { near: [[rod(0.27, 0.29, 0.34, 14), '#b3ad9e', A(0, 0.15, 0)], [box(0.3, 0.03, 0.3), BROWN, A(0, 0.335, 0)], ...bolts(0.17, 0.36, '#77736d'), [box(0.13, 4.5, 0.13), BROWN, A(0, 2.58, 0)], [box(0.02, 0.2, 0.08), '#38302a', A(0.066, 0.75, 0)], [box(0.5, 0.05, 0.07), BROWN, A(0.24, 4.72, 0)], [box(0.52, 0.13, 0.4), BROWN, A(0.55, 4.77, 0)], [box(0.44, 0.05, 0.33), '#3b332c', A(0.55, 4.86, 0)], [box(0.38, 0.02, 0.28), '#f0ecdc', A(0.55, 4.7, 0)]], far: [[rod(0.27, 0.29, 0.34, 6), '#b3ad9e', A(0, 0.15, 0)], [rod(0.085, 0.085, 4.6, 4), BROWN, A(0, 2.5, 0, 0, 0.785, 0)], [box(0.75, 0.15, 0.4), BROWN, A(0.44, 4.77, 0)]] };
    // The tall grey street light: flange and bolts, a hand hole, a curved arm and a long flat lamp.
    const street = { near: [[box(0.34, 0.04, 0.34), '#7f8588', A(0, 0.06, 0)], ...bolts(0.19, 0.1, '#6b7073'), [rod(0.075, 0.125, 8.5, 12), '#8f9599', A(0, 4.3, 0)], [box(0.02, 0.26, 0.12), '#7a8084', A(0.118, 0.62, 0)], [ring(0.13, 0.015, 4, 12), '#7a8084', A(0, 0.36, 0, Q)], [pipe([[0, 8.35, 0], [0.5, 8.75, 0], [1.3, 8.98, 0], [2.3, 9.02, 0]], 0.042, 10, 6), '#8f9599', null], [ball(0.2, 10), '#b9bec1', A(2.6, 9.02, 0, 0, 0, 0, 1.75, 0.42, 0.82)], [box(0.36, 0.04, 0.2), '#efece0', A(2.66, 8.94, 0)]], far: [[rod(0.075, 0.125, 8.5, 5), '#8f9599', A(0, 4.3, 0)], [rod(0.045, 0.045, 2.5, 4), '#8f9599', A(1.2, 8.72, 0, 0, 0, 1.32)], [box(0.66, 0.13, 0.28), '#b9bec1', A(2.6, 9, 0)]] };

    // Benches: curved cast ends, slats that have weathered each in its own way, a bolt at every joint.
    const cast = (z) => [[pipe([[0.27, 0.01, z], [0.2, 0.18, z], [0.21, 0.4, z], [0.05, 0.435, z], [-0.16, 0.42, z]], 0.021, 9, 5), IRON, null], [pipe([[-0.36, 0.01, z], [-0.22, 0.22, z], [-0.17, 0.42, z], [-0.25, 0.7, z], [-0.35, 0.93, z]], 0.022, 9, 5), IRON, null], [pipe([[-0.27, 0.68, z], [-0.05, 0.69, z], [0.17, 0.67, z], [0.24, 0.58, z], [0.21, 0.42, z]], 0.018, 9, 5), IRON, null], ...[0.27, -0.36].map((x) => [box(0.1, 0.025, 0.06), IRON, A(x, 0.015, z)])];
    const WOOD = ['#7d5a3c', '#936f4a', '#86623f', '#8f7350', '#75523a', '#8a6844'], seat = [[0.2, 0.445], [0.105, 0.46], [0.01, 0.462], [-0.085, 0.452]], back = [[-0.19, 0.55, 0.3], [-0.215, 0.645, 0.28], [-0.25, 0.74, 0.32], [-0.288, 0.835, 0.38], [-0.325, 0.925, 0.42]];
    const bench = { near: [...cast(-0.8), ...cast(0.8), [pipe([[0.2, 0.42, 0], [-0.16, 0.42, 0], [-0.25, 0.7, 0], [-0.33, 0.9, 0]], 0.014, 8, 4), IRON, null], ...seat.map(([x, y], i) => [box(0.082, 0.032, 1.78 - (i % 2) * 0.012), WOOD[i], A(x, y, (i % 3 - 1) * 0.004, 0, 0, x > 0.15 ? -0.16 : 0)]), ...back.map(([x, y, a], i) => [box(0.03, 0.08, 1.78 - (i % 2) * 0.01), WOOD[(i + 3) % 6], A(x, y, (i % 2) * 0.006, 0, 0, a)]), ...[-0.8, 0.8].flatMap((z) => [...seat.map(([x, y]) => [rod(0.009, 0.009, 0.008, 5), '#a9aeb0', A(x, y + 0.019, z)]), ...back.map(([x, y, a]) => [rod(0.009, 0.009, 0.008, 5), '#a9aeb0', A(x + 0.018, y, z, 0, 0, Q + a)])])], far: [[box(0.4, 0.04, 1.78), WOOD[2], A(0.05, 0.455, 0)], ...[0.6, 0.86].map((y, i) => [box(0.03, 0.17, 1.78), WOOD[i * 3], A(-0.2 - i * 0.1, y, 0, 0, 0, 0.33)]), ...[-0.8, 0.8].flatMap((z) => [[box(0.035, 0.42, 0.035), IRON, A(0.2, 0.21, z)], [box(0.035, 0.95, 0.035), IRON, A(-0.27, 0.46, z)]])] };

    // Round litter bins: ribs down the sides, a bag folded over the rim, a domed lid. The recycling one has a blue band.
    const tub = (z, blue) => [[lathe([[0.24, 0.05], [0.25, 0.02], [0.285, 0.85], [0.31, 0.87], [0.31, 0.93], [0.27, 0.94]], 16), '#332c27', A(0, 0, z)], ...Array.from({ length: 16 }, (_, i) => [box(0.018, 0.78, 0.028), '#3d352f', A(Math.cos(i * 0.3927) * 0.272, 0.45, z + Math.sin(i * 0.3927) * 0.272, 0, -i * 0.3927, -0.042)]), [ring(0.292, 0.018, 4, 15), '#c9ccca', A(0, 0.945, z, Q + 0.03)], [rod(0.27, 0.27, 0.02, 14), '#0c0b0a', A(0, 0.92, z)], ...[0.5, 2.6, 4.7].map((a) => [rod(0.013, 0.013, 0.2, 4), '#332c27', A(Math.cos(a) * 0.26, 1.03, z + Math.sin(a) * 0.26)]), [lathe([[0.3, 1.11], [0.31, 1.13], [0.25, 1.22], [0.13, 1.28], [0.001, 1.3]], 16), blue ? '#2c5a80' : '#7d8285', A(0, 0, z)], ...(blue ? [[rod(0.314, 0.31, 0.12, 16), '#2c5a80', A(0, 0.7, z)]] : [])];
    const plain = (z, col) => [[rod(0.3, 0.25, 0.94, 8), '#332c27', A(0, 0.47, z)], [rod(0.12, 0.3, 0.17, 8), col, A(0, 1.2, z)]];
    const bin = { near: tub(0, false), far: plain(0, '#7d8285') }, pair = { near: [...tub(-0.36, false), ...tub(0.36, true)], far: [...plain(-0.36, '#7d8285'), ...plain(0.36, '#2c5a80')] };

    // Bike hoops: galvanised tube with a bolted flange at each foot.
    const hoops = [-1.8, -0.9, 0, 0.9, 1.8], rack = { near: hoops.flatMap((z, i) => [[pipe([[-0.36, 0, z], [-0.36, 0.3, z], [-0.35, 0.56, z], [-0.25, 0.76, z], [0, 0.85, z], [0.25, 0.76, z], [0.35, 0.56, z], [0.36, 0.3, z], [0.36, 0, z]], 0.026, 18, 6), i === 3 ? '#8f9598' : STEEL, null], ...[-0.36, 0.36].flatMap((x) => [[rod(0.075, 0.075, 0.014, 10), '#878d90', A(x, 0.012, z)], ...[-0.05, 0.05].map((o) => [rod(0.011, 0.011, 0.02, 5), '#6f7477', A(x + o, 0.024, z)])])]), far: hoops.flatMap((z) => [[ring(0.36, 0.028, 3, 6, Math.PI), STEEL, A(0, 0.48, z)], ...[-0.36, 0.36].map((x) => [rod(0.028, 0.028, 0.5, 3), STEEL, A(x, 0.24, z)])]) };

    // Locked bikes. Paint is white here and coloured one by one. 0 road, 1 town with a basket, 2 mountain with a wet-weather bag on the saddle, 3 stripped, front wheel gone.
    const TYRE = '#1c1c1d', wheel = (x, fat) => [[ring(0.325 - fat, 0.017 + fat, 5, 20), TYRE, A(x, 0.342, 0)], [ring(0.3 - fat, 0.008, 3, 18), '#a7abad', A(x, 0.342, 0)], ...Array.from({ length: 8 }, (_, i) => [box(0.004, 0.6, 0.004), '#9b9fa1', A(x, 0.342, 0, 0, 0, i * 0.3927 + 0.1)]), [rod(0.02, 0.02, 0.1, 6), '#8d9193', A(x, 0.342, 0, Q)]];
    const cycle = (kind) => {
      const R = [-0.5, 0.342, 0], F = [0.53, 0.342, 0], C = [-0.06, 0.29, 0], S = [-0.2, 0.76, 0], H = [0.33, 0.85, 0], L = [0.365, 0.71, 0], low = kind === 1, dark = '#2a2c2e', p = [bar(C, S, 0.016, W, 6), bar(low ? [-0.12, 0.48, 0] : [-0.185, 0.7, 0], low ? [0.345, 0.8, 0] : H, 0.016, W, 6), bar(C, L, 0.02, W, 6), bar(L, H, 0.021, W, 6), bar(S, [-0.225, 0.89, 0], 0.012, '#8d9193')];
      for (const z of [-0.05, 0.05]) p.push(bar([R[0], R[1], z], [C[0], C[1], z * 0.6], 0.009, W, 4), bar([R[0], R[1], z], [S[0], S[1] - 0.04, z * 0.4], 0.008, W, 4), bar(L, [F[0], F[1], z], 0.011, kind === 2 ? dark : W, 4));
      p.push(...wheel(R[0], kind === 2 ? 0.012 : 0)); if (kind !== 3) p.push(...wheel(F[0], kind === 2 ? 0.012 : 0));
      // Chain, cranks and pedals, saddle, bars, brake cables, and the lock.
      p.push([rod(0.088, 0.088, 0.006, 14), '#6c7072', A(C[0], C[1], 0.055, Q)], bar([-0.5, 0.37, 0.055], [-0.06, 0.375, 0.055], 0.005, '#55514a', 3), bar([-0.5, 0.31, 0.055], [-0.06, 0.205, 0.055], 0.005, '#55514a', 3), bar([-0.06, 0.29, 0.07], [0.06, 0.17, 0.08], 0.01, '#8d9193', 4), bar([-0.06, 0.29, -0.07], [-0.18, 0.41, -0.08], 0.01, '#8d9193', 4), [box(0.09, 0.02, 0.08), dark, A(0.06, 0.165, 0.13)], [box(0.09, 0.02, 0.08), dark, A(-0.18, 0.415, -0.13)]);
      p.push([ball(0.1, 8), '#1f2021', A(-0.265, 0.915, 0, 0, 0, 0, 1.05, 0.32, 0.8)], [ball(0.055, 6), '#1f2021', A(-0.12, 0.912, 0, 0, 0, 0, 1.6, 0.4, 0.55)], bar(H, [0.315, 0.93, 0], 0.014, '#8d9193'));
      if (kind === 0 || kind === 3) for (const z of [-1, 1]) p.push([pipe([[0.32, 0.94, 0], [0.33, 0.945, z * 0.19], [0.44, 0.93, z * 0.2], [0.47, 0.85, z * 0.205], [0.36, 0.8, z * 0.21]], 0.012, 8, 4), dark, null]); else p.push([pipe([[low ? 0.16 : 0.29, 0.99, -0.31], [0.31, 0.96, -0.12], [0.33, 0.94, 0], [0.31, 0.96, 0.12], [low ? 0.16 : 0.29, 0.99, 0.31]], 0.012, 10, 4), '#8d9193', null], ...[-0.28, 0.28].map((z) => [box(low ? 0.12 : 0.035, 0.035, low ? 0.035 : 0.12), dark, A(low ? 0.2 : 0.292, 0.985, z)]));
      p.push([ring(0.085, 0.009, 4, 10, Math.PI), dark, A(-0.12, 0.5, 0.05, Q, 0, 1.2)], bar([-0.2, 0.5, 0.05], [-0.04, 0.5, 0.05], 0.012, '#c08a2e'));
      if (low) { for (const x of [R[0], F[0]]) p.push([ring(0.365, 0.013, 3, 12, 2.6), W, A(x, 0.342, 0, 0, 0, x < 0 ? 0.6 : 0.1, 1, 1, 1.8)]); for (const y of [0.78, 0.86, 0.95]) p.push([ring(0.17 - (0.95 - y) * 0.2, 0.005, 3, 4), dark, A(0.52, y, 0, Q, 0, 0.785)]); for (let i = 0; i < 12; i++) { const a = i * 0.5236, r = 0.155; p.push([box(0.005, 0.19, 0.005), dark, A(0.52 + Math.cos(a) * r * 0.8, 0.86, Math.sin(a) * r * 0.8)]); } }
      if (kind === 2) p.push([new G.IcosahedronGeometry(0.13, 1), '#cfd3d1', A(-0.235, 0.915, 0, 0.3, 0.4, 0.1, 1.15, 0.5, 0.85)], [new G.ConeGeometry(0.05, 0.12, 5), '#c2c7c5', A(-0.23, 0.83, 0.02)]);
      if (kind === 3) { const t = new G.Matrix4().makeTranslation(-0.5, 0.342, 0).multiply(new G.Matrix4().makeRotationZ(-0.3)).multiply(new G.Matrix4().makeTranslation(0.5, -0.342, 0)); return p.map(([g, c, m]) => [g, c, m ? t.clone().multiply(m) : t]); }
      return p;
    };
    const farBike = [[ring(0.33, 0.022, 3, 10), TYRE, A(0.53, 0.342, 0)], [ring(0.33, 0.022, 3, 10), TYRE, A(-0.5, 0.342, 0)], bar([-0.06, 0.29, 0], [-0.22, 0.9, 0], 0.02, W, 3), bar([-0.185, 0.72, 0], [0.33, 0.85, 0], 0.02, W, 3), bar([-0.06, 0.29, 0], [0.365, 0.72, 0], 0.022, W, 3), bar([0.53, 0.342, 0], [0.315, 0.94, 0], 0.018, W, 3), bar([-0.5, 0.342, 0], [-0.19, 0.72, 0], 0.018, W, 3), [box(0.25, 0.05, 0.12), '#1f2021', A(-0.23, 0.92, 0)], [box(0.03, 0.03, 0.5), '#2a2c2e', A(0.32, 0.95, 0)]];

    // The one emergency phone each campus has kept: a blue cylinder with a lamp on top and a button at hand height.
    const phone = { near: [[rod(0.36, 0.38, 0.14, 16), '#aaa596', A(0, 0.05, 0)], [rod(0.17, 0.17, 2.5, 18), '#1d4f9e', A(0, 1.36, 0)], [rod(0.19, 0.19, 0.05, 18), '#163f80', A(0, 0.15, 0)], [rod(0.185, 0.185, 0.06, 18), '#163f80', A(0, 2.63, 0)], [lathe([[0.1, 2.66], [0.115, 2.7], [0.11, 2.84], [0.06, 2.9], [0.001, 2.91]], 12), '#8fc3ff', null], [box(0.05, 0.42, 0.22), '#c9cdce', A(0.16, 1.24, 0)], [rod(0.03, 0.03, 0.02, 10), '#c3202a', A(0.19, 1.13, 0, 0, 0, Q)], ...[0, 1, 2, 3].map((i) => [box(0.01, 0.012, 0.12), '#2a2c2e', A(0.187, 1.29 + i * 0.03, 0)])], far: [[rod(0.17, 0.17, 2.6, 7), '#1d4f9e', A(0, 1.32, 0)], [rod(0.1, 0.11, 0.24, 6), '#8fc3ff', A(0, 2.76, 0)]] };
    return { box, rod, ball, ring, lathe, pipe, bar, bolts, globe, yoke, square, street, arms, bench, bin, pair, rack, cycle, farBike, phone, IRON, STEEL, WOOD };
  };
})((globalThis.SC = globalThis.SC || {}));
