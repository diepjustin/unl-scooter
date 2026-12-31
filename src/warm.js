// Gets the graphics chip ready while campus is still being built.
// A chip only finishes a shader when something is first drawn with it, one after another, and all of them together take seconds. So as each stage of building
// is done, a speck too small to see is drawn with every new shader. The chip works on them side by side with the building, and the first picture finds them ready.
(function (SC) {
  'use strict';
  let white = null; SC.whiteMap = () => { if (!white) { white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); white.encoding = THREE.sRGBEncoding; white.needsUpdate = true; } return white; };
  // It is used by everything, so it must go with the campus, or it would keep hold of all that was drawn with it.
  SC.dropWhite = () => { if (white) white.dispose(); white = null; };
  // Fewer shaders are sooner ready. Plain materials with no picture, or no colour at their corners, are given a white one, so they share the shader of those that have.
  const painted = new WeakSet();
  function even(scene, final) {
    const uses = new Map(); scene.traverse((o) => { const m = o.material; if (!o.isMesh || o.isInstancedMesh || !m || Array.isArray(m) || final(o) !== m || !/^Mesh(Lambert|Phong)Material$/.test(m.type)) return; if (!uses.has(m)) uses.set(m, []); uses.get(m).push(o.geometry); });
    for (const [m, list] of uses) {
      const own = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey'), wall = own && m.customProgramCacheKey().startsWith('wall'); if (own && !wall || Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') && !wall || m.isShaderMaterial) continue; if (!m.map && !wall) m.map = SC.whiteMap();
      if (!m.vertexColors && !list.some((g) => g.attributes.color)) { m.vertexColors = true; painted.add(m); }
      if (painted.has(m)) for (const g of list) if (!g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(g.attributes.position.count * 3).fill(255), 3, true));
    }
  }
  // lights: those of the scene. final: gives the material that a thing will be drawn with in the end.
  SC.makeWarmer = function (gl, scene, cam, lights, final) {
    const T = THREE, ctx = gl.getContext(), asks = ctx.getExtension('KHR_parallel_shader_compile'), known = new Set(), tried = new Set(), shade = gl.shadowMap.render, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const stage = new T.Scene(), away = cam.clone(); away.position.set(0, 1e5, 0); away.lookAt(0, 2e5, 1); away.updateMatrixWorld(); stage.autoUpdate = false; gl.debug.checkShaderErrors = false;
    let queue = [], handing = false, busy = null, over = false;
    // Three.js wants to know each new shader's settings and corners straight away, which would hold up the page until the browser has finished it.
    // While make runs it is told there are none, and nothing is truly drawn. It asks again when the shader is first used in earnest.
    function hand(make) {
      const met = new Set(), book = gl.properties, get = book.get, ask = ctx.getProgramParameter, off = ['useProgram', 'drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'];
      handing = true; book.get = (o) => { const p = get(o); if (o.isMaterial) met.add(p); return p; }; ctx.getProgramParameter = (p, k) => (k === ctx.ACTIVE_UNIFORMS || k === ctx.ACTIVE_ATTRIBUTES ? 0 : ask.call(ctx, p, k)); for (const k of off) ctx[k] = () => {};
      try { make(); } finally { handing = false; book.get = get; delete ctx.getProgramParameter; for (const k of off) delete ctx[k]; }
      for (const p of gl.info.programs) {
        if (known.has(p)) continue; known.add(p); const none = p.getUniforms(), List = none.constructor; let list, at;
        p.getUniforms = () => (handing ? none : list || (list = new List(ctx, p.program)));
        p.getAttributes = () => { if (handing) return {}; if (!at) { at = {}; for (let i = 0, n = ctx.getProgramParameter(p.program, ctx.ACTIVE_ATTRIBUTES); i < n; i++) { const { name } = ctx.getActiveAttrib(p.program, i); at[name] = ctx.getAttribLocation(p.program, name); } } return at; };
      }
      for (const p of met) if (p.currentProgram) { p.currentProgram = undefined; p.__version = -1; } gl.resetState();
    }
    const linked = () => !asks || !gl.info.programs.some((p) => !ctx.getProgramParameter(p.program, asks.COMPLETION_STATUS_KHR));
    // The same kind of thing as o, with the same material and the same kinds of number at each corner, but no size. dark: for its shadow only.
    function speck(o, m, dark) {
      const many = o.geometry.isInstancedBufferGeometry, g = many ? new T.InstancedBufferGeometry() : new T.BufferGeometry(), from = o.geometry.attributes, tint = m !== o.material, own = dark && o.customDepthMaterial; let sign = '';
      for (const k in from) {
        const a = from[k]; if (!a.array) return null; if (tint && k.match(/^(color|uv2?)$/) || k === 'uv' && !m.map && !m.emissiveMap || k === 'color' && !m.vertexColors || dark && !own && k !== 'position') continue;
        const each = a.isInstancedBufferAttribute, s = new a.array.constructor(a.itemSize * 3); sign += k + a.itemSize + s.constructor.name + a.normalized + !!each; g.setAttribute(k, each ? new T.InstancedBufferAttribute(s, a.itemSize, a.normalized, a.meshPerAttribute) : new T.BufferAttribute(s, a.itemSize, a.normalized));
      }
      if (many) g.instanceCount = 1; if (tint && !dark) g.setAttribute('color', new T.BufferAttribute(new Float32Array(9), 3));
      const key = (dark ? ['dark', own && own.uuid, m.side, m.shadowSide, o.isInstancedMesh, sign] : [m.type, m.customProgramCacheKey(), !!m.map, !!m.emissiveMap, m.side, m.vertexColors, m.alphaTest, m.flatShading, m.fog, m.blending, m.transparent, m.alphaToCoverage, m.colorWrite, o.isInstancedMesh, !!o.instanceColor, m.map && m.map.encoding, sign]).join(); if (tried.has(key)) return null; tried.add(key);
      let q; if (o.isInstancedMesh) { q = new T.InstancedMesh(g, m, 1); q.instanceMatrix.array.fill(0); if (o.instanceColor && !dark) q.instanceColor = new T.InstancedBufferAttribute(new Float32Array(3), 3); } else q = o.isPoints ? new T.Points(g, m) : o.isLineSegments ? new T.LineSegments(g, m) : new T.Mesh(g, m);
      q.receiveShadow = o.receiveShadow; q.castShadow = !!dark; q.frustumCulled = !!dark; if (own) q.customDepthMaterial = own; if (dark) { g.boundingSphere = new T.Sphere(new T.Vector3(), 1); q.matrixWorld.makeTranslation(0, -50, 0); } return q; // Under the sun, which has not been moved yet, and out of sight of the camera that looks away.
    }
    const flat = (list) => { const auto = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; stage.fog = scene.fog; stage.children = [...lights, ...list]; gl.render(stage, cam); gl.shadowMap.autoUpdate = auto; };
    const dark = (list) => { if (!list.length) return; stage.children = [...lights, ...list]; for (const l of lights) if (l.shadow) l.shadow.needsUpdate = true; gl.render(stage, away); };
    // Pictures may not be painted yet, and need not be: while a speck is drawn they pass for ones that have nothing to show.
    function draw(list) {
      const held = new Set(), look = (t) => { if (t && t.isTexture) held.add(t); }; for (const o of list) for (const q of [o.material, o.customDepthMaterial]) if (q) { Object.values(q).forEach(look); for (const u of Object.values(gl.properties.get(q).uniforms || {})) look(u && u.value); }
      const was = [...held].map((t) => [t, Object.getOwnPropertyDescriptor(t, 'version')]), later = gl.shadowMap.render; for (const [t] of was) Object.defineProperty(t, 'version', { configurable: true, writable: true, value: 0 }); gl.shadowMap.render = shade;
      try { flat(list.filter((o) => !o.castShadow)); dark(list.filter((o) => o.castShadow)); } finally { gl.shadowMap.render = later; stage.children = []; for (const [t, d] of was) Object.defineProperty(t, 'version', d); for (const o of list) o.geometry.dispose(); }
    }
    // Waits until the chip has done all it was given, without holding up the page.
    const caught = async (most) => { if (!ctx.fenceSync) return; const end = performance.now() + most, f = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0); ctx.flush(); while (performance.now() < end && ctx.getSyncParameter(f, ctx.SYNC_STATUS) !== ctx.SIGNALED) await wait(4); ctx.deleteSync(f); };
    async function work() {
      try {
        while (queue.length && !over) {
          await wait(12); if (!linked()) continue; const list = queue; queue = [];
          for (const p of gl.info.programs) { p.getUniforms(); p.getAttributes(); } // Asked all at once, before the chip is given anything to do, as it answers in turn.
          // A few at a time, so whatever else the page hands the chip never has long to wait.
          for (let i = 0; i < list.length && !over; i += 4) { draw(list.slice(i, i + 4)); await caught(20000); }
        }
      } catch (e) { console.warn('Not warmed up:', e); queue = []; }
      busy = null;
    }
    return {
      // Everything in the scene that is new since the last time.
      add() {
        even(scene, final); const fresh = []; scene.traverse((o) => {
          const g = o.geometry, m = o.material; if (!g || !m || Array.isArray(m) || m.isShaderMaterial || !g.attributes.position) return; const q = o.isMesh ? final(o) : m;
          for (const s of [speck(o, q), o.castShadow && speck(o, q, true)]) if (s) fresh.push(s);
        });
        if (!fresh.length) return; const later = gl.shadowMap.render; gl.shadowMap.render = shade;
        try { hand(() => { stage.fog = scene.fog; stage.children = [...lights, ...fresh.filter((o) => !o.castShadow)]; gl.compile(stage, cam); dark(fresh.filter((o) => o.castShadow)); }); } finally { gl.shadowMap.render = later; stage.children = []; }
        for (const o of fresh) o.geometry.dispose(); queue.push(...fresh); if (!busy) busy = work();
      },
      async done() {
        const end = performance.now() + 20000; while (busy && performance.now() < end) await wait(12); over = true; await caught(5000);
        // The shaders are ready, but each material still has to be introduced to its own. Done here, so none has to be when it first comes into view.
        const met = new Set(), list = []; scene.traverse((o) => { const m = o.material; if (!m || Array.isArray(m) || met.has(m) || gl.properties.get(m).currentProgram) return; met.add(m); list.push(o); });
        while (list.length) { stage.fog = scene.fog; stage.children = [...lights, ...list.splice(0, 8)]; gl.compile(stage, cam); stage.children = []; await SC.turn(); }
      },
    };
  };
})((globalThis.SC = globalThis.SC || {}));
