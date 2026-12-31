// Paints wall pictures, and packs pictures for phones, in threads of their own, so the page stays free to build the campus and answer a click.
// This one file is both halves: the page keeps the list of jobs, and each painter it starts loads this file again and does them.
// Where painters can't be had, everything is painted in the page as it is needed.
(function (SC) {
  'use strict';
  const inPage = typeof document !== 'undefined';

  // ---------- a painter ----------
  if (!inPage) {
    if (!globalThis.WorkerGlobalScope) return; // the tests
    // Every canvas is shrunk to nothing as soon as its wall is done, and points are dropped once they are packed. Phones are slow to notice that something is no longer needed.
    const used = [], clear = () => { for (const c of used.splice(0)) c.width = c.height = 1; }, drop = (p) => { if (p.buffer.transfer) p.buffer.transfer(0); };
    globalThis.document = { createElement: () => { const c = new OffscreenCanvas(1, 1); used.push(c); return c; } };
    const read = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data, raw = (c) => ({ width: c.width, height: c.height, data: new Uint8Array(read(c).buffer) });
    // Half the size, each point the middle of four.
    const halve = (p, w, h) => { const W = w >> 1, H = h >> 1, out = new Uint32Array(W * H); for (let y = 0, k = 0; y < H; y++) for (let x = 0, i = y * 2 * w; x < W; x++, k++, i += 2) {
      const a = p[i], b = p[i + 1], c = p[i + w], d = p[i + w + 1], s = a >>> 24, t = b >>> 24, u = c >>> 24, v = d >>> 24, n = s + t + u + v;
      if (n === 1020) out[k] = ((a & 0xff00ff) + (b & 0xff00ff) + (c & 0xff00ff) + (d & 0xff00ff) + 0x20002) >>> 2 & 0xff00ff | ((a >>> 8 & 255) + (b >>> 8 & 255) + (c >>> 8 & 255) + (d >>> 8 & 255) + 2 >> 2) << 8 | 0xff000000;
      else if (n) { const mid = (by) => ((a >>> by & 255) * s + (b >>> by & 255) * t + (c >>> by & 255) * u + (d >>> by & 255) * v) / n + 0.5 | 0; out[k] = mid(0) | mid(8) << 8 | mid(16) << 16 | (n + 2 >> 2) << 24; }
    } return out; };
    // A packed picture lies in memory that the next one will use, so it is copied out before it is sent.
    const pack = (p, w, h, turn, exact) => {
      const q = (exact ? SC.packShort : SC.pack)(p, w, h, turn); if (exact) return { width: q.width, height: q.height, data: q.data.slice() };
      const last = q.sizes[q.sizes.length - 1].data, all = new Uint8Array(q.sizes[0].data.buffer, 0, last.byteOffset + last.byteLength).slice(); return { width: q.width, height: q.height, clear: q.clear, sizes: q.sizes.map((s) => ({ width: s.width, height: s.height, data: all.subarray(s.data.byteOffset, s.data.byteOffset + s.data.byteLength) })) };
    };
    const packed = (p, w, h, turn, exact) => { const q = pack(p, w, h, turn, exact); drop(p); return q; }, packedHalf = (p, w, h, turn, exact) => { const q = halve(p, w, h); drop(p); return packed(q, w >> 1, h >> 1, turn, exact); };
    const held = (q) => (q.sizes ? q.sizes[0].data.buffer : q.data.buffer), own = OffscreenCanvasRenderingContext2D.prototype, write = own.fillText; let small = false, wrote = false;
    own.fillText = function () { wrote = true; write.apply(this, arguments); }; // Lettering needs the page's own typeface, so such a wall is left to the page.
    const wall = (k) => {
      if (!SC.FACADES[k]) return { k }; wrote = false; const { face, side, mortar, gap } = SC.paintWall(k); if (wrote) return { k };
      const squeeze = (c, exact) => { if (!small) return raw(c); const big = c.width * c.height > 512 * 256, p = new Uint32Array(read(c).buffer), w = c.width, h = c.height; return big ? packedHalf(p, w, h, true, exact) : packed(p, w, h, true, exact); };
      return { k, mortar, gap, face: squeeze(face, false), side: squeeze(side, true) };
    };
    // Walls and named pictures wait on a list of the painter's own, one painted at a time, so anything the page is in a hurry for goes between them.
    const later = [], bell = new MessageChannel(), paint = (m) => {
      if (!m.pic) { const q = wall(m.k); clear(); postMessage(q, q.face ? [held(q.face), held(q.side)] : []); return; }
      const [w, h, draw] = SC.PICTURES[m.k], c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d', { willReadFrequently: true }), w, h);
      const q = small ? (w * h > 512 * 256 ? packedHalf : packed)(new Uint32Array(read(c).buffer), w, h, true, false) : raw(c); clear(); postMessage({ k: m.k, face: q }, [held(q)]);
    };
    bell.port1.onmessage = () => { paint(later.shift()); if (later.length) bell.port2.postMessage(0); };
    onmessage = ({ data: m }) => {
      if (m.files) {
        small = m.small; importScripts(...m.files); globalThis.CAMPUSES = { city: { buildings: [] }, east: { buildings: [] } }; SC.lite = false; SC.areaLooks(); postMessage({ ready: true }); return;
      }
      if (m.k) { if (later.push(m) === 1) bell.port2.postMessage(0); return; }
      if (m.weld) { const q = SC.weld(m.weld); postMessage({ id: m.id, q }, [q.index.buffer, ...q.lists.map((l) => l.buffer)]); return; }
      const q = (m.half ? packedHalf : packed)(new Uint32Array(m.points), m.w, m.h, m.turn, m.exact); postMessage({ id: m.id, q }, [held(q)]);
    };
    return;
  }

  // ---------- the page ----------
  const HERE = document.currentScript && document.currentScript.src, NEEDS = /\/src\/(land|areas|area-[\w-]+|facades|walls[\w-]*|looks[\w-]*|pictures|pack|weld)\.js/, FULL = 24e6; // Bytes of pictures waiting to be packed. Past this the page packs its own.
  let team = [], queue = [], id = 0, load = 0, left = 0, quit = false; const jobs = new Map(), walls = new Map(), waits = new Set();
  const stir = () => { for (const r of waits) r(); waits.clear(); };
  // The page can be slow to hear that a painter is done, so each has a good few walls to go on with. Anything else goes at once to the one with least to do.
  const AHEAD = 10, deal = () => { for (let n = 0; n < AHEAD; n++) for (const p of team) if (p.walls <= n && queue.length) { p.walls++; p.postMessage(queue.shift().say); } };
  const send = (j) => { const p = team.reduce((a, b) => (b.load < a.load ? b : a)); jobs.set(j.id, j); load += j.size; p.load += j.size; p.postMessage(j.say, j.give || []); };
  const stop = () => { quit = true; for (const p of team) p.terminate(); team = []; };
  // Something went wrong with them. The page does what is left.
  const fail = (e) => { if (quit) return; if (e && e.preventDefault) e.preventDefault(); console.warn('Painting in the page:', (e && e.message) || e); stop(); queue = []; for (const w of walls.values()) if (!w.done) w.lost = true; for (const j of [...jobs.values()]) j.lost(); jobs.clear(); stir(); };
  const heard = (p, m) => {
    if (!team.includes(p)) return;
    if (m.ready) return;
    if (m.id !== undefined) { const j = jobs.get(m.id); jobs.delete(m.id); load -= j.size; p.load -= j.size; j.done(m.q); } else { p.walls--; const w = walls.get(m.k); w.done = true; if (m.face) w.got = m; else w.lost = true; if (w.t) give(w); }
    deal(); stir();
  };
  // Hands a finished wall to the picture that waits for it. One that no painter could do is painted here.
  function give(w) {
    const { t, k, got } = w; w.t = null; left--; if (w.say.pic) { if (got) t.arrive(got.face); else swap(t, { image: t.paint() }); w.got = null; return; } if (!got) { const q = SC.wallHere(k); t.mortar.copy(q.mortar); swap(t, q); swap(t.relief, q.relief); return; }
    // The two halves soften the edges of a window a little differently, so before it complains the page looks for itself.
    const f = SC.WALL_FACTS[k], wrong = (q) => !!(f & 1) !== q.gap || !!(f & 2) !== !!q.mortar; if (wrong(got) && wrong(SC.paintWall(k))) console.warn(`src/wall-facts.js is out of date for ${k}`);
    if (got.mortar) t.mortar.copy(SC.mortarOf(got.mortar)); t.arrive(got.face); t.relief.arrive(got.side); w.got = null;
  }
  const swap = (t, q) => { if (SC.lite) { t.give(q.image); t.sendOff(); } else { t.image = q.image; t.needsUpdate = true; } };
  SC.painter = {
    // Starts the painters on the walls of a campus, while the rest of it is still being laid out.
    start(campus) {
      if (!team.length && !quit) {
        const files = [...new Set([...document.scripts].filter((s) => !s.dataset.for || s.dataset.for === campus).map((s) => s.src))].filter((s) => NEEDS.test(s)), many = Math.max(1, Math.min(SC.lite ? 2 : 3, (navigator.hardwareConcurrency || 2) - 1)); if (!HERE || !files.length || typeof OffscreenCanvas === 'undefined' || typeof OffscreenCanvasRenderingContext2D === 'undefined' || !SC.WALL_FACTS) { quit = true; return; }
        try { for (let i = 0; i < many; i++) { const p = new Worker(HERE); p.load = p.walls = 0; p.onmessage = (e) => heard(p, e.data); p.onerror = fail; p.postMessage({ files, small: SC.lite }); team.push(p); } } catch (e) { fail(e); return; }
      }
      if (quit) return; for (const k of SC.WALLS_OF[campus] || []) if (!walls.has(k) && !(SC.WALL_FACTS[k] & 4)) { const w = { k, say: { k } }; walls.set(k, w); queue.push(w); } deal();
    },
    // True if a painter is doing this wall, or has done it. t, and its relief, are filled when it is ready.
    wall(k, t) { const w = walls.get(k); if (!w || w.lost || w.t || (w.done && !w.got)) return false; w.t = t; left++; if (w.done) give(w); return true; },
    // The same for a picture from src/pictures.js, which is put on the list when it is first asked for.
    picture(k, t) { if (quit || !team.length || walls.has(k)) return false; const w = { k, t, say: { k, pic: true } }; walls.set(k, w); left++; queue.unshift(w); deal(); return true; },
    // Takes the points of a painted picture to be packed. done gets the packed one; lost is called instead if the painters stop.
    pack(c, ...how) { const w = c.width, h = c.height; return !(quit || !team.length || (load > FULL && w * h > 3e5)) && this.points(c.getContext('2d').getImageData(0, 0, w, h).data.buffer, w, h, ...how); },
    points(points, w, h, half, turn, exact, done, lost) {
      if (quit || !team.length) return false; const j = { id: ++id, size: w * h * 4, done, lost, say: { id, points, w, h, half, turn, exact }, give: [points] };
      send(j); return true;
    },
    // Has a patch of campus welded (src/weld.js). done gets the result. The numbers are kept here until then, in case the painters stop.
    weld(job, done) {
      const here = () => done(SC.weld(job)); if (quit || !team.length) { here(); return; }
      const j = { id: ++id, size: job.v.byteLength, done, lost: here, say: { id, weld: job } }; j.done = (q) => { SC.free(job.v); done(q); }; send(j);
    },
    // Can they take on more just now?
    room: () => quit || !team.length || load <= FULL,
    // Waits for the next answer from any of them.
    async next() {
      let timer; const slow = await Promise.race([new Promise((r) => waits.add(() => r(false))), new Promise((r) => { timer = setTimeout(r, 12000, true); })]); clearTimeout(timer); if (slow) fail('no answer');
    },
    // Waits until every picture asked for is ready. The page helps with walls nobody has started on. rest: called between them, to let the page answer.
    async settled(rest) {
      while (left || jobs.size) {
        const w = walls.size && queue.find((j) => j.t); if (w) { queue.splice(queue.indexOf(w), 1); w.done = true; give(w); await rest(); continue; }
        if (quit) { for (const w of walls.values()) if (w.t) { w.done = true; give(w); await rest(); } if (left || jobs.size) break; continue; }
        await SC.painter.next();
      }
    },
    // The painters hold memory of their own, so they are sent home once a campus stands.
    rest() { for (const p of team) p.terminate(); team = []; queue = []; walls.clear(); jobs.clear(); load = left = 0; },
  };
})((globalThis.SC = globalThis.SC || {}));
