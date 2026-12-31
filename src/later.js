// The pictures on signs, windows and panels that are made in the area files, a few hundred of them. Painting them all takes a phone some seconds, so only those
// near the start are painted before you can ride. The others show their base colour, which from far off looks much the same, and are painted nearest first
// while you are in the menus, stand still or ride along.
(function (SC) {
  'use strict';
  const GREY = '#8d867b', DONE = {};
  // The colour a picture begins with. draw is run on a brush that paints nothing, and is stopped as soon as it has covered most of the sheet.
  SC.toneOf = function (draw, w, h) {
    let tone = null, steps = 0, size = 1; const kept = { canvas: { width: w, height: h } }, first = () => { let c = GREY; return { addColorStop(at, v) { if (!at) c = v; }, toString: () => c }; };
    const act = {
      fillRect(x, y, a, b) { if (Math.abs(a * b) * size > w * h * 0.5) { tone = String(kept.fillStyle); throw DONE; } }, clearRect() { tone = 'clear'; throw DONE; },
      scale(a, b) { size *= Math.abs(a * b); }, createLinearGradient: first, createRadialGradient: first, measureText: () => ({ width: 10 }), getImageData() { throw DONE; }, save() {}, restore() {},
    };
    const c = new Proxy(kept, { get: (o, k) => (k in o ? o[k] : (...a) => { if (++steps > 60) throw DONE; return act[k] && act[k](...a); }) });
    try { SC.runAll(draw(c, w, h)); } catch (e) { if (e !== DONE) return null; } return tone;
  };
  // One point of that colour. tone may also be a function that gives a small picture.
  SC.dot = (tone) => { if (tone.call) return tone(); const c = document.createElement('canvas'); c.width = c.height = 1; const q = SC.brush(c, true); if (tone !== 'clear') { q.fillStyle = GREY; q.fillStyle = tone; q.fillRect(0, 0, 1, 1); } return c; };

  // A sheet of many drawings (spots: where each is on it, and at: where it stands), each a patch of its own colour, at a sixteenth of the size.
  const patches = (q) => { const all = q.draw.spots.map((s) => [SC.toneOf(s.draw, s.w, s.h) || GREY, s]); return () => {
    const c = document.createElement('canvas'), N = 16; c.width = Math.ceil(q.w / N); c.height = Math.ceil(q.h / N); const b = SC.brush(c, true);
    for (const [tone, s] of all) if (tone !== 'clear') { b.fillStyle = GREY; b.fillStyle = tone; b.fillRect(s.x / N, s.y / N, s.w / N, s.h / N); } return c;
  }; };

  // list: what SC.canvasTexture (src/scene.js) put by while SC.later was set, each { t, w, h, draw, stand, steps }. Everything that shows them must stand in the scene already.
  SC.makeLater = function (list, scene) {
    const T = THREE, of = new Map(list.map((q) => [q.t, q])), box = new T.Box3(); let last = 0, sorted = 0, rush = 0, now = null, over = false, ending = false;
    for (const q of list) q.at = [];
    scene.updateMatrixWorld(true); scene.traverse((o) => {
      if (!o.geometry) return; let b = null; for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) {
        const q = v && v.isTexture && of.get(v); if (!q) continue; if (m.alphaTest || m.transparent) q.thin = true; if (o.isInstancedMesh) { q.at.push([-1e6, -1e6, 1e6, 1e6, 0]); continue; }
        if (!b) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b = box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); } q.at.push([b.min.x, b.min.z, b.max.x, b.max.z, Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z)]);
      }
    });
    for (const q of list) { if (q.draw.spots) { q.stand(patches(q)); q.at = q.draw.spots.map((s) => s.at); continue; } const tone = SC.toneOf(q.draw, q.w, q.h) || (q.thin ? 'clear' : GREY); q.stand(tone === 'clear' && !q.thin ? GREY : tone); }
    // How far a picture is from the nearest of some places, less 5 m for each metre of its size, as large ones are seen from further off. One that was not found in the scene counts as near.
    const away = (q, spots) => (q.at.length ? Math.min(...q.at.flatMap(([a, b, c, d, size]) => spots.map(([x, y]) => Math.max(0, Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - d)) - 5 * Math.min(size, 30))))) : 0);
    const order = (spots) => { for (const q of list) q.far = away(q, spots); list.sort((a, b) => a.far - b.far); };
    // Does the next bit of the picture in hand, or begins the nearest. False once a picture is finished.
    const bit = () => { if (!now) now = list.shift().steps(); if (!now.next().done) return true; now = null; return false; };
    // Once the last is painted, the painters may go home.
    const end = async () => { if (ending || over || now || list.length) return; ending = true; SC.sendOff(); await SC.painter.settled(SC.breath); if (!over) SC.painter.rest(); };
    return {
      left: () => list.length + (now ? 1 : 0),
      // Paints all within reach of some places, [[x, y], ...]. Gives nothing at all if that has been done.
      near(spots, reach) {
        order(spots); if (!now && (!list.length || list[0].far > reach)) { end(); return undefined; }
        return (async () => {
          while (!over && (now || (list.length && list[0].far <= reach))) { if (!now && !SC.painter.room()) { await SC.painter.next(); continue; } bit(); await SC.turn(); }
          if (over) return; SC.sendOff(); await SC.painter.settled(SC.breath); end();
        })();
      },
      // After a jump, those close by are hurried.
      hurry() { rush = performance.now() + 1500; sorted = 0; },
      // Once a frame, with what is left of the time for it. True if it painted something. In the menus it may take a good share of each frame. On the move it paints
      // a little at a time, with a rest after each picture that is shorter for one you are coming up to.
      tick(g, x, y) {
        if (over || !(now || list.length)) return false; const began = performance.now(), menu = g.mode !== 'ride', time = menu ? 10 : 2;
        if (!now) {
          if (!SC.painter.room()) return false; if (began - sorted > 500) { sorted = began; order([[x, y]]); }
          const close = list[0].far < 90; if (!menu && began - last < (began < rush && close ? 30 : g.scene || g.me.v < 0.4 ? 60 : close ? 160 : 450)) return false;
        }
        do { if (!bit()) { last = performance.now(); if (!menu || !list.length || !SC.painter.room()) break; } } while (performance.now() - began < time);
        end(); return true;
      },
      stop() { over = true; now = null; list.length = 0; },
    };
  };
})((globalThis.SC = globalThis.SC || {}));
