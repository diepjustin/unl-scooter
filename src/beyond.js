// The city past the border: real footprints of the blocks around campus, drawn simply because nobody can reach them.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, UV = [[0, 0], [1, 0], [1, 1], [0, 1]], O = [0, 0], CHUNK = 420;
  const SIDING = ['#e9e6dc', '#e9e6dc', '#cfd3d2', '#b9c3c4', '#d8cba8', '#a9b39b', '#8f6a55', '#9c5a45', '#c7b08c', '#7f8d99'], ROOF = ['#5d5a56', '#6a625a', '#4c4f54', '#75675a', '#7f7a72'];
  const BLOCKS = ['#94604c', '#7f5344', '#c0ad8f', '#aea08a', '#cdc6b7', '#978d7f', '#a57c62', '#878c92'], CARS = ['#d9dad8', '#2b2d30', '#8d9297', '#6f1f22', '#24364f', '#b9bcbd', '#4b4f52'];
  const rgb = (hex, k = 1) => { const c = SC.tint(hex); return [c.r * k, c.g * k, c.b * k]; };

  // Distance never hides things completely on a clear day, so the skyline stays in view across campus.
  // Bad weather, which starts its haze closer in, still closes the view right down.
  SC.softenFog = function () {
    const C = T().ShaderChunk, a = 'fogColor, fogFactor )'; if (C.fog_fragment.includes(a)) C.fog_fragment = C.fog_fragment.replace(a, 'fogColor, min( fogFactor, fogNear > 60.0 ? 0.72 : 0.97 ) )');
  };

  // Walls of the far city, worked out per pixel instead of drawn: bays, floors, shop fronts, blinds, sills, a coping, and lights at dusk.
  // Each wall carries: kind, height, length, and a number of its own. Windows melt into their average colour with distance, so nothing sparkles.
  // Kinds: 0 brick with sash windows, 1 ribbon windows, 2 tall piers, 3 parking decks, 4 concrete grid, 5 small hotel windows, 6 loft, 7 house.
  const FAR = { sky: null, SHAPE: `
    varying vec2 fP;varying vec4 fK;varying vec3 fN;uniform vec3 skyTop,sunDir;uniform float farSnow;float fCov=0.,fLit=0.;
    float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
    float bar(float x,float a,float b,float w){vec2 q=vec2(x-w*.5,x+w*.5),i=floor(q)*(b-a)+clamp(fract(q)-a,0.,b-a);return clamp((i.y-i.x)/w,0.,1.);}
    float one(float x,float a,float b,float w){return clamp((min(x+w*.5,b)-max(x-w*.5,a))/w,0.,1.);}`,
    WALL: `{float st=fK.x,H=fK.y,L=fK.z,sd=fK.w;vec2 px=max(fwidth(fP),vec2(1e-3));vec3 c0=diffuseColor.rgb;
      vec4 k=st<.5?vec4(3.3,3.8,.4,.54):st<1.5?vec4(6.,3.8,.95,.46):st<2.5?vec4(3.,3.8,.5,.7):st<3.5?vec4(9.,3.1,.94,.42):st<4.5?vec4(3.8,3.7,.64,.58):st<5.5?vec4(3.5,2.95,.36,.5):st<6.5?vec4(4.6,4.2,.7,.64):vec4(3.4,2.8,.27,.48);
      float g0=st>6.5||(st>2.5&&st<3.5)?.2:min(4.3,H-.8),up=max(H-g0-(st>6.5?.2:.9),.01),nb=max(1.,floor(L/k.x+.5)),nf=max(1.,floor(up/k.y+.5));
      vec2 c=vec2(fP.x/L*nb,(fP.y-g0)/up*nf),w=px*vec2(nb/L,nf/up),id=floor(c);float on=up>2.?one(fP.y,g0,g0+up,px.y):0.,near=1.-smoothstep(.2,.7,max(w.x,w.y));
      float x0=.5-k.z*.5,y0=.54-k.w*.5,y1=y0+k.w,wx=bar(c.x,x0,1.-x0,w.x),wy=bar(c.y,y0,y1,w.y),win=wx*wy*on,r=hh(id+sd),r2=hh(id*1.7+sd+31.);
      vec3 wl=c0*(.88+.2*nn(vec2(fP.x*.14+sd,fP.y*.25)))*mix(.86,1.,smoothstep(0.,2.5,fP.y));
      if(st<.5||st>3.5&&st<6.5)wl*=1.+.3*wx*bar(c.y,y0-.05,y0,w.y)*on+(st<.5?.16*wx*bar(c.y,y1,y1+.06,w.y)*on:0.);
      if(st>6.5)wl=mix(wl,vec3(.72),.8*bar(c.x,x0-.035,1.035-x0,w.x)*bar(c.y,y0-.045,min(y1+.045,1.),w.y)*on*(1.-win));
      if(st>1.5&&st<2.5)wl*=1.-.42*wx*on;if(st>.5&&st<1.5)wl*=1.-.1*bar(c.y,.0,.03,w.y)*on;
      vec3 gl=vec3(.03,.038,.046)*(.7+.6*mix(.5,r,near));
      if(st<2.5||st>3.5){gl=mix(gl,c0*.35+vec3(.16,.155,.14),mix(.22,step(r,.4)*step(y1-k.w*(.25+r2*.6),fract(c.y)),near)*(st>6.5?.6:.8));float n=st>.5&&st<1.5?4.:st>5.5&&st<6.5?3.:2.;
        gl=mix(gl,st<.5||st>6.5?vec3(.5,.49,.46):vec3(.16),bar((c.x-x0)/k.z*n,.94,1.,w.x*n/k.z)*.8);if(st<.5||st>6.5)gl=mix(gl,vec3(.4),bar(c.y,.52,.555,w.y)*.7);}
      gl*=1.-.6*bar(c.y,y1-.06,y1,w.y);
      float shop=0.;if(g0>3.){float n=max(1.,floor(L/5.2+.5)),u=fP.x/L*n,q=hh(vec2(floor(u),sd));shop=bar(u,.1,.9,px.x*n/L)*one(fP.y,.6,3.1,px.y);wl=mix(wl,mix(c0*.7,vec3(.2+.2*q,.16+.12*hh(vec2(q,3.)),.13+.12*hh(vec2(q,9.))),.6),bar(u,.06,.94,px.x*n/L)*one(fP.y,3.2,3.95,px.y)*step(.4,q));wl*=1.-.3*one(fP.y,4.1,4.25,px.y);gl=mix(gl,vec3(.05,.05,.048)*(1.+2.*q),shop);r2=q;}
      wl*=1.+(st>6.5?0.:.22*one(fP.y,H-.35,H+1.,px.y)-.3*one(fP.y,H-.75,H-.35,px.y));
      fCov=max(win,shop);float dim=max(smoothstep(.4,.26,normalize(sunDir).y),airHaze.x>.9?.45:0.);fLit=fCov*mix(.28,step(.72,r2),near)*dim*(st>2.5&&st<3.5?.3:1.);diffuseColor.rgb=mix(wl,gl,fCov);if(st>2.5&&st<3.5)fCov*=.1;}`,
    GLEAM: `if(fCov>.01){vec3 r=reflect(normalize(vAir),normalize(fN));vec3 s=pow(mix(airLow,skyTop,pow(clamp(r.y*1.4,0.,1.),.6)),vec3(2.2));float f=.12+.75*pow(1.-abs(dot(normalize(vAir),normalize(fN))),4.);
      outgoingLight=mix(outgoingLight,mix(vec3(.05,.055,.045),s,smoothstep(.02,.16,r.y)),fCov*f);outgoingLight=mix(outgoingLight,vec3(.95,.56,.24),fLit*.7);}` };
  const farSkin = (o, walls) => {
    const G = T(), m = new G.MeshLambertMaterial(Object.assign({ vertexColors: true, side: G.DoubleSide }, o)); m.extensions = { derivatives: true }; m.customProgramCacheKey = () => 'far' + walls; FAR.sky = FAR.sky || { value: 0 };
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { skyTop: SC.skyLight.top, sunDir: SC.skyLight.sunDir, farSnow: FAR.sky });
      s.vertexShader = `${walls ? 'attribute vec4 look;' : ''}varying vec2 fP;varying vec4 fK;varying vec3 fN;\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nfP=${walls ? 'uv' : 'vec2(position.x,position.z)'};fK=${walls ? 'look' : 'vec4(0.)'};fN=normal;`);
      s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', `#include <fog_pars_fragment>\n${FAR.SHAPE}`).replace('#include <color_fragment>', `#include <color_fragment>\n${walls ? FAR.WALL : 'diffuseColor.rgb=mix(diffuseColor.rgb*(.9+.2*nn(fP*.35)),vec3(.8,.84,.88),farSnow*smoothstep(.5,.75,fN.y)*.9);'}`).replace('#include <envmap_fragment>', walls ? FAR.GLEAM : ''); };
    return m;
  };

  SC.buildBeyond = function (map, scene, land) {
    const G = T(), chunks = new Map(), trees = [];
    const at = (x, y) => { const k = Math.floor(x / CHUNK) + ',' + Math.floor(y / CHUNK); if (!chunks.has(k)) chunks.set(k, { plain: new SC.Soup(), glass: new SC.Soup() }); return chunks.get(k); };
    // look: a kind of wall from the list above, or nothing for a bare one.
    const wall = (s, a, c, y0, y1, col, look, seed = 0) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), H = y1 - y0; if (L < 0.1) return; s.quad([a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]], [(c[1] - a[1]) / L, 0, -(c[0] - a[0]) / L], [O, [L, 0], [L, H], [0, H]], col);
      if (look !== undefined) { s.look = s.look || []; for (let i = 0; i < 6; i++) s.look.push(look, H, L, (seed * 7.3 + a[0] * 0.37 + a[1] * 0.11) % 97); } };
    const inside = (p, x, y) => { let hit = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit; return hit; };
    const solid = [];

    const tall = map.id === 'city' && SC.HEIGHTS ? SC.HEIGHTS.far : [];
    map.far.forEach((f, i) => {
      const h = f[1], seed = (i * 7919) % 997;
      if (!f[0]) {
        // A house: box, gable roof, and as often as not a tree beside it.
        const [, , x, y, dir, l, w] = f, c = Math.cos(dir), n = Math.sin(dir), P = (a, b) => [x + c * a - n * b, y + n * a + c * b], both = at(x, y), s = both.plain, base = land.height(x, y), top = base + h, col = rgb(SIDING[seed % SIDING.length]), roof = rgb(ROOF[seed % ROOF.length]), q = [P(-l, -w), P(l, -w), P(l, w), P(-l, w)];
        q.forEach((a, k) => { const e = q[(k + 1) % 4]; wall(both.glass, a, e, base, top, col, 7, seed); wall(s, a, e, base - 2, base, rgb('#8d867a')); });
        const up = Math.min(w * 0.7, 3.4), e = 0.5, R = (a, b, yy) => { const p = P(a, b); return [p[0], yy, p[1]]; }, m = Math.hypot(up, w);
        for (const k of [-1, 1]) { s.quad(R(-l - e, k * (w + e), top - 0.2), R(l + e, k * (w + e), top - 0.2), R(l + e, 0, top + up), R(-l - e, 0, top + up), [(-n * k * up) / m, w / m, (c * k * up) / m], UV, roof); s.tri(R(k * l, -w, top), R(k * l, w, top), R(k * l, 0, top + up), [c * k, 0, n * k], O, O, O, col); }
        if (seed % 5 < 3) { const a = seed * 0.7, r = Math.max(l, w) + 3; trees.push([x + Math.cos(a) * r, y + Math.sin(a) * r, 2.6 + (seed % 7) * 0.35, seed]); }
        return;
      }
      const p = []; for (let k = 0; k < f[2].length; k += 2) p.push([f[2][k], f[2][k + 1]]);
      const x = p.reduce((q, v) => q + v[0], 0) / p.length, y = p.reduce((q, v) => q + v[1], 0) / p.length, col = rgb(BLOCKS[seed % BLOCKS.length]), s = at(x, y), base = Math.min(...p.map((v) => land.height(...v))), b = SC.bounds(p), real = tall.find((q) => Math.abs(q[0] - (b[0] + b[2]) / 2) < 2 && Math.abs(q[1] - (b[1] + b[3]) / 2) < 2), top = base + (real ? Math.max(3.5, real[2]) : h);
      if (SC.known(map, x, y)) return;
      const tallness = top - base, wide = Math.min(b[2] - b[0], b[3] - b[1]), look = tallness > 9 && tallness < 24 && wide > 42 && seed % 3 === 0 ? 3 : tallness > 17 ? [1, 2, 4, 5, 2, 4][seed % 6] : [0, 0, 6, 0, 4, 1][seed % 6]; solid.push(b);
      p.forEach((a, k) => { const c = p[(k + 1) % p.length]; wall(s.glass, a, c, base, top, col, look, seed); wall(s.plain, a, c, base - 3, base, rgb('#8d867a')); });
      s.plain.flat([p], top, 9, rgb(h > 12 ? '#a7a298' : '#8f8a80'));
      // A lift house on the taller ones, and air handlers standing about on every roof.
      if (tallness > 16 && inside(p, x, y)) SC.block(s.plain, x, top, y, Math.min(16, (b[2] - b[0]) * 0.3), 3.6, Math.min(16, (b[3] - b[1]) * 0.3), rgb('#918b80'));
      if (wide > 11 && y < 1800) for (let k = 0; k < 4; k++) { const u = b[0] + (b[2] - b[0]) * (0.12 + 0.76 * ((seed * 0.618 + k * 0.37) % 1)), v = b[1] + (b[3] - b[1]) * (0.12 + 0.76 * ((seed * 0.414 + k * 0.29) % 1)); if (inside(p, u, v)) SC.block(s.plain, u, top, v, 2 + (k % 3), 1.2 + ((seed + k) % 3) * 0.5, 1.8 + (k % 2), rgb(['#a3a7a8', '#8d9294', '#b5b4ae'][(seed + k) % 3])); }
    });

    SC.buildSkyline(map, scene, land, at, wall);

    // Streets carry on, so you can look down them.
    const tar = new SC.Soup();
    for (const [w, ...v] of map.streets) for (let i = 2; i < v.length; i += 2) {
      const ax = v[i - 2], ay = v[i - 1], bx = v[i], by = v[i + 1], L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L / 30); if (!n) continue; const ox = (-(by - ay) / L) * w / 2, oy = ((bx - ax) / L) * w / 2;
      const q = (t, k) => { const x = ax + (bx - ax) * t + ox * k, y = ay + (by - ay) * t + oy * k; return [x, land.height(x, y) + 0.22, y]; };
      for (let k = 0; k < n; k++) tar.quad(q(k / n, -1), q((k + 1) / n, -1), q((k + 1) / n, 1), q(k / n, 1), [0, 1, 0], UV, [1, 1, 1]);
    }
    const street = tar.mesh(farSkin({ color: SC.tint('#7b7b79'), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6 }, 0)); street.renderOrder = -29.5; street.frustumCulled = false; scene.add(street);

    // Downtown is paved from wall to wall, with trees and parked cars along the kerbs. The Mall keeps its grass.
    let pave = null, line = null; if (map.id === 'city') {
      // A simple car, standing at any angle: body, glass and roof, each a box drawn in towards its top.
      const crate = (s, x, h, y, l, t, b, dir, col, inl = 0, inb = 0) => { const c = Math.cos(dir), n = Math.sin(dir), P = (u, v, k) => [x + c * u - n * v, h + (k ? t : 0), y + n * u + c * v], q = [[-1, -1], [1, -1], [1, 1], [-1, 1]], lo = q.map(([u, v]) => P(u * l / 2, v * b / 2, 0)), hi = q.map(([u, v]) => P(u * (l / 2 - inl), v * (b / 2 - inb), 1));
        q.forEach((_, i) => { const j = (i + 1) % 4, [u, v] = [[0, -1], [1, 0], [0, 1], [-1, 0]][i]; s.quad(lo[i], lo[j], hi[j], hi[i], [c * u - n * v, 0.15, n * u + c * v], UV, col); }); s.quad(...hi, [0, 1, 0], UV, col); };
      const parked = (x, y, dir, n) => { const s = at(x, y).plain, h = land.height(x, y) + 0.25, c = rgb(CARS[n % CARS.length], 0.9 + (n % 3) * 0.08), kind = [0, 1, 2, 0, 3][n % 5], up = [0, 0.2, 0.3, 0.42][kind], l = [4.6, 4.5, 5.5, 4.9][kind], cab = [[2.5, -0.1], [2.9, -0.4], [2, 0.3], [4, -0.35]][kind], ox = Math.cos(dir) * cab[1], oy = Math.sin(dir) * cab[1];
        crate(s, x, h, y, l * 0.86, 0.34, 1.72, dir, rgb('#141414')); crate(s, x, h + 0.3, y, l, 0.6 + up, 1.82, dir, c, 0.1, 0.05); crate(s, x + ox, h + 0.9 + up, y + oy, cab[0], 0.54, 1.66, dir, rgb('#1d2226'), 0.35, 0.14); crate(s, x + ox, h + 1.44 + up, y + oy, cab[0] - 0.7, 0.05, 1.38, dir, c); };
      const walk = new SC.Soup(), node = map.streets.flatMap(([w, ...v]) => { const o = []; for (let i = 0; i < v.length; i += 2) if (v[i + 1] > 1225 && v[i + 1] < 1900 && v[i] > -160 && v[i] < 1300) o.push([v[i], v[i + 1]]); return o; }), free = (x, y, r) => !node.some((q) => Math.hypot(q[0] - x, q[1] - y) < r) && !solid.some((q) => x > q[0] - 2 && x < q[2] + 2 && y > q[1] - 2 && y < q[3] + 2) && !SC.known(map, x, y);
      for (let x = -120; x < 910; x += 21) for (let y = 1262; y < 1872; y += 20) { if (x + 21 > 735 && x < 783) continue; const c = [[x, y], [x + 21, y], [x + 21, y + 20], [x, y + 20]].map(([a, e]) => [a, land.height(a, e) + 0.16, e]), k = 0.86 + ((x * 13 + y * 7) % 11) * 0.018, lot = (x * 31 + y * 17) % 7 < 2 ? 0.62 : 1; walk.quad(...c, [0, 1, 0], UV, [k * lot, k * lot, k * lot * 0.98]); }
      // The Mall's own walks and its two rows of trees, all the way to the Capitol's steps.
      for (const x of [744.6, 771.8]) for (let y = 1262; y < 1860; y += 12) walk.quad(...[[x, y], [x + 3, y], [x + 3, y + 12], [x, y + 12]].map(([a, e]) => [a, land.height(a, e) + 0.17, e]), [0, 1, 0], UV, [1.02, 1.02, 1]);
      for (const x of [740.5, 749.2, 769.5, 779.5]) for (let y = 1322 + (x % 3) * 2; y < 1850; y += 15) if (free(x, y, 12)) trees.push([x, y, 2.3 + ((y * 0.37 + x) % 1) * 1.2, Math.round(y * 7 + x)]);
      pave = walk.mesh(new G.MeshLambertMaterial({ vertexColors: true, color: SC.tint('#b3aea2'), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 })); pave.renderOrder = -29.7; pave.frustumCulled = false; scene.add(pave);
      let n = 0; for (const [w, ...v] of map.streets) for (let i = 2; i < v.length; i += 2) { const [ax, ay, bx, by] = v.slice(i - 2, i + 2), L = Math.hypot(bx - ax, by - ay); if (L < 12 || Math.min(ay, by) < 1240 || Math.max(ay, by) > 1760 || Math.min(ax, bx) < -120 || Math.max(ax, bx) > 1260) continue; const ux = (bx - ax) / L, uy = (by - ay) / L;
        for (const side of [-1, 1]) for (let d = 7; d < L - 6; d += 6.4) { n++; const r = (n * 0.618034) % 1, o = side * (w / 2 + 3.2), x = ax + ux * d - uy * o, y = ay + uy * d + ux * o; if (n % 5 === 0 && Math.max(ay, by) < 1620 && free(x, y, 11)) trees.push([x, y, 1.9 + r * 1.1, n * 37]);
          const q = side * (w / 2 - 1.1), cx = ax + ux * d - uy * q, cy = ay + uy * d + ux * q; if (w > 10 && r > 0.45 && Math.max(ay, by) < 1560 && free(cx, cy, 12)) { parked(cx, cy, Math.atan2(uy, ux) + (side > 0 ? 0 : Math.PI), Math.floor(r * 997)); } } }
      // What lies on the streets: pale kerbs and broken lane lines, and on the Mall a double yellow line, slanted stalls on the west side and strips of long grass.
      const paint = new SC.Soup(), flat = (x0, y0, x1, y1, col) => paint.quad(...[[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([a, e]) => [a, land.height(a, e) + 0.24, e]), [0, 1, 0], UV, rgb(col));
      const bar = (ax, ay, bx, by, wide, col) => { const L = Math.hypot(bx - ax, by - ay), ox = (-(by - ay) / L) * wide / 2, oy = ((bx - ax) / L) * wide / 2; paint.quad(...[[ax - ox, ay - oy], [bx - ox, by - oy], [bx + ox, by + oy], [ax + ox, ay + oy]].map(([a, e]) => [a, land.height(a, e) + 0.24, e]), [0, 1, 0], UV, rgb(col)); };
      for (const [w, ...v] of map.streets) if (w > 9.5) for (let i = 2; i < v.length; i += 2) { const [ax, ay, bx, by] = v.slice(i - 2, i + 2), L = Math.hypot(bx - ax, by - ay); if (L < 25 || Math.min(ay, by) < 1240 || Math.max(ay, by) > 1760 || Math.min(ax, bx) < -120 || Math.max(ax, bx) > 1260) continue; const ux = (bx - ax) / L, uy = (by - ay) / L, p = (d, o) => [ax + ux * d - uy * o, ay + uy * d + ux * o];
        for (const s of [-1, 1]) for (let d = 9; d < L - 9; d += 24) bar(...p(d, s * (w / 2 + 0.1)), ...p(Math.min(d + 24, L - 9), s * (w / 2 + 0.1)), 0.32, '#c9c4b8'); for (let d = 12; d < L - 13; d += 9) bar(...p(d, 0), ...p(d + 3, 0), 0.14, '#d8d6ce'); }
      for (const [y0, y1] of [[1310, 1358], [1380, 1481], [1503, 1605], [1628, 1728], [1750, 1850]]) for (let y = y0, n = 0; y < y1 - 1; y += 6, n++) { const e = Math.min(y + 6, y1);
        flat(750.8, y, 755.4, e, n % 3 ? '#a39e93' : '#9a958a'); for (const x of [747.8, 764.7]) flat(x, y, x + (x < 750 ? 2.9 : 3), e, ['#69753f', '#6d7742', '#66713d'][(n * 5 + (x > 750)) % 3]); for (const x of [750.65, 764.5]) flat(x, y, x + 0.25, e, '#cbc6ba'); for (const x of [759.75, 760.05]) flat(x, y, x + 0.11, e, '#c79a35'); }
      for (const [y0, y1] of [[1314, 1354], [1386, 1476], [1508, 1600], [1634, 1724]]) for (let y = y0, n = Math.round(y0); y < y1; y += 3.3, n++) { bar(750.9, y - 1.2, 755.2, y + 0.7, 0.1, '#dcd9d0'); if ((n * 0.618) % 1 > 0.38 && y < 1610) parked(753.4, y + 1.45, 0.42 + Math.PI, n * 13 + 5); }
      line = paint.mesh(new G.MeshLambertMaterial({ vertexColors: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -8 })); line.renderOrder = -29.3; line.frustumCulled = false; scene.add(line);
    }

    const plain = farSkin({}, 0), glass = farSkin({}, 1);
    for (const { plain: a, glass: b } of chunks.values()) for (const [s, m] of [[a, plain], [b, glass]]) if (s.p.length) { const q = s.mesh(m); if (s.look) q.geometry.setAttribute('look', new G.Float32BufferAttribute(s.look, 4)); scene.add(q); }

    scene.userData.far = trees.map(([x, y, r, n]) => ({ x, y, r: r * 1.15, t: (n % 997) / 997 }));
    return { snow(on) { if (line) line.visible = !on; FAR.sky.value = on ? 1 : 0; street.material.color.copy(SC.tint(on ? '#c3c7ca' : '#7b7b79')); if (pave) pave.material.color.copy(SC.tint(on ? '#e3e8ec' : '#b3aea2')); } };
  };
})((globalThis.SC = globalThis.SC || {}));
