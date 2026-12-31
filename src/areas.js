// The hook that lets each part of campus be finished by hand in its own file.
// SC.area({ map, change(map, t), looks(), build(k) }): change edits the map data at load, looks edits building looks, build adds fixed 3D things.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, CHUNK = 160;
  SC.AREAS = [];
  // Where the file being read stands in the list in index.html.
  const place = () => { const d = globalThis.document, s = d && d.currentScript; return s ? [...d.scripts].findIndex((q) => q.src === s.src) : -1; };
  const coming = new Set(), asked = {};
  SC.area = function (def) { SC.AREAS.push(def); def.at = place(); if (!coming.has(def.map)) change(def); };
  // The files that only one campus needs are marked in index.html (type="later"), and are fetched when that campus is first asked for.
  // Its parts are then put in the order of the list, because a later one may build on an earlier one.
  // They are added at the end of the page, so that place() and the painters still find each one where the list has it.
  SC.fetchCampus = (id) => asked[id] = asked[id] || Promise.resolve().then(() => {
    coming.add(id); return Promise.all([...document.querySelectorAll(`script[type="later"][data-for="${id}"]`)].map((q) => new Promise((done, lost) => { const s = document.createElement('script'); s.async = false; s.dataset.for = id; s.onload = done; s.onerror = () => lost(new Error(`${q.src} did not load`)); s.src = q.src; document.body.append(s); })));
  }).then(() => { coming.delete(id); SC.changeCampus(); SC.AREAS.sort((a, b) => (a.at ?? -1) - (b.at ?? -1)); for (const a of SC.AREAS) if (a.map === id) change(a); }).catch((err) => {
    // Nothing half read is left behind, so it can be tried again.
    const own = new Set([...document.scripts].map((q, i) => (q.type === 'later' && q.dataset.for === id ? i : -1))); SC.AREAS = SC.AREAS.filter((a) => !own.has(a.at) || a.at < 0); coming.delete(id); delete asked[id]; delete globalThis.CAMPUSES[id]; throw err;
  });
  // Fetches them ahead of time, without reading them, while nothing else is going on.
  SC.fetchAhead = () => { if (navigator.connection?.saveData) return; for (const q of document.querySelectorAll('script[type="later"]')) if (!asked[q.dataset.for]) { const l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = q.src; document.head.append(l); } };
  function change(def) {
    const map = (globalThis.CAMPUSES || {})[def.map]; if (!map || !def.change) return;
    for (const k of ['noTrees', 'noThings', 'moreTrees', 'plants', 'solids']) map[k] = map[k] || [];
    def.change(map, {
      // No tree from the survey inside this box. noThings does the same for lamps, benches, bins, planters and parked cars.
      noTrees: (...b) => map.noTrees.push(b), noThings: (...b) => map.noThings.push(b),
      // kind: any name in SC.TREE_KINDS. r: crown radius, h: height, both in metres.
      tree: (x, y, kind, r, h) => map.moreTrees.push([x, y, kind, r, h]),
      // Planting without a trunk: juniper, yew, shrub, prairie or flowers. row spaces them along a line.
      plant: (x, y, kind, r, h) => map.plants.push([x, y, kind, r, h]),
      row: (p, kind, r, h, gap = r * 1.5) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / gap)); for (let k = i > 1 ? 1 : 0; k <= n; k++) map.plants.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, kind, r, h]); } },
      fillBed: (x0, y0, x1, y1, kind, r, h, gap = r * 1.6) => { let seed = Math.abs(Math.round(x0 * 7 + y0)) + 1; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let x = x0 + r / 2; x <= x1; x += gap) for (let y = y0 + r / 2; y <= y1; y += gap) map.plants.push([x + (rand() - 0.5) * gap * 0.5, y + (rand() - 0.5) * gap * 0.5, kind, r * (0.8 + rand() * 0.4), h * (0.8 + rand() * 0.4)]); },
      // Ground: paved (pale concrete), bricks, mulch, or lawn colour garden. Paved and bricks can be ridden on.
      ground: (k, p) => map.areas.push({ k, p }),
      way: (k, w, p) => map.ways.push({ k, w, p }), noWays: (test) => { map.ways = map.ways.filter((w) => !test(w)); },
      // Something you bump into.
      solid: (x, y, r) => map.solids.push([x, y, r]), solidLine: (a, b, r = 0.35) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (r * 1.6))); for (let i = 0; i <= n; i++) map.solids.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, r]); },
    });
  }
  // The height a building stands at.
  SC.standsAt = (k, b) => { const h = k.land.height, d = [...k.map.dests, ...k.map.homes].find((q) => q.n === b.n && Math.min(...b.o.map((p) => Math.hypot(p[0] - q.x, p[1] - q.y))) < 40), hs = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [h(...a), h((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; }); return b.sill ? b.sill : d ? h(d.x, d.y) : Math.min(...hs) * 0.6 + (hs.reduce((p, q) => p + q) / hs.length) * 0.4; };
  // Does a point stand in any of these boxes? A long list is sorted into squares the first time it is asked about, and again if it has grown since.
  const sorted = new WeakMap(), SQUARE = 64, square = (v) => Math.floor(v / SQUARE);
  SC.inBoxes = (list, x, y) => {
    if (!list) return false; let near = list;
    if (list.length > 12) {
      let m = sorted.get(list);
      if (!m || m.count !== list.length) { sorted.set(list, m = { count: list.length, by: new Map() }); for (const b of list) for (let i = square(b[0]); i <= square(b[2]); i++) for (let j = square(b[1]); j <= square(b[3]); j++) { const k = i * 65536 + j; if (!m.by.has(k)) m.by.set(k, []); m.by.get(k).push(b); } }
      near = m.by.get(square(x) * 65536 + square(y)); if (!near) return false;
    }
    for (const b of near) if (x > b[0] && y > b[1] && x < b[2] && y < b[3]) return true; return false;
  };

  // Campus walks meet in curves, not points: each inside corner of a junction gets a rounded fill of paving.
  SC.easeCorners = function (map) {
    if (map.eased) return; map.eased = true; const nodes = new Map(), key = (p) => p[0].toFixed(1) + ',' + p[1].toFixed(1);
    for (const w of map.ways) if (w.k === 'path' && w.w >= 1.8) w.p.forEach((p, i) => { for (const o of [w.p[i - 1], w.p[i + 1]]) if (o) { const L = Math.hypot(o[0] - p[0], o[1] - p[1]); if (L < 1) continue; const k = key(p); if (!nodes.has(k)) nodes.set(k, []); nodes.get(k).push({ p, a: Math.atan2(o[1] - p[1], o[0] - p[0]), L, h: w.w / 2 }); } });
    for (const list of nodes.values()) {
      if (list.length < 3) continue; list.sort((p, q) => p.a - q.a);
      list.forEach((e, i) => {
        const f = list[(i + 1) % list.length], turn = (f.a - e.a + 6.28319) % 6.28319; if (turn < 0.45 || turn > 2.4) return;
        const [ux, uy, vx, vy] = [Math.cos(e.a), Math.sin(e.a), Math.cos(f.a), Math.sin(f.a)], s = Math.sin(turn);
        // The corner where the two edges cross, measured along each walk.
        const cx = e.p[0] + ux * (f.h / s) + vx * (e.h / s), cy = e.p[1] + uy * (f.h / s) + vy * (e.h / s), r = Math.min(3 + Math.min(e.h, f.h), e.L * 0.45, f.L * 0.45) * (turn < 1 ? 1.3 : 1); if (r < 1) return;
        const A = [cx + ux * r, cy + uy * r], B = [cx + vx * r, cy + vy * r], bow = [0, 0.2, 0.4, 0.6, 0.8, 1].map((q) => [0, 1].map((d) => A[d] * (1 - q) * (1 - q) + 2 * [cx, cy][d] * q * (1 - q) + B[d] * q * q));
        map.areas.push({ k: 'paved', p: [[e.p[0], e.p[1]], ...bow] });
      });
    }
  };
  SC.areaLooks = () => {
    const all = () => [...Object.values(SC.LOOKS_MORE), ...Object.values(SC.LOOKS_EAST.names), ...Object.values(SC.LOOKS_AT).flatMap((l) => l.map((q) => q[2]))], was = new Map(all().map((l) => [l, JSON.stringify(l)]));
    for (const a of SC.AREAS) if (a.looks && !a.dressed) { a.dressed = true; a.looks(); }
    // Looks shaped by hand here keep their own heights and roof slopes.
    for (const l of all()) if (l && was.get(l) !== JSON.stringify(l)) l.shaped = true;
  };

  // paints: a list for the pictures, which are painted later (src/later.js).
  SC.buildAreas = async function (map, scene, world, paints) {
    const G = T(), { land } = world, chunks = new Map(), mat = SC.wallLight(new G.MeshLambertMaterial({ vertexColors: true, side: G.DoubleSide, map: SC.canvasTexture(2, 2, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 2, 2); }) }), false);
    const k = {
      map, scene, land, world, G, at: SC.at, tint: SC.tint, box: (w, h, d) => new G.BoxGeometry(w, h, d), rod: (a, b, h, n = 10) => new G.CylinderGeometry(a, b, h, n), ball: (r, n = 12) => new G.SphereGeometry(r, n, Math.round(n * 0.7)),
      // parts: [[geometry, '#colour', matrix], ...] with y up from the ground at x, y. dir turns the whole thing (0 faces east, as in the map). They are joined into a few big meshes, so use as many as you like.
      add(parts, x, y, dir = 0, lift = 0) { const key = Math.floor(x / CHUNK) + ',' + Math.floor(y / CHUNK), M = SC.at(x, land.height(x, y) + lift, y, 0, -dir, 0); if (!chunks.has(key)) chunks.set(key, new SC.Pile()); const pile = chunks.get(key); for (const [g, c, m] of parts) pile.add(g, c, m ? M.clone().multiply(m) : M); },
      // A flat picture or sign: draw(ctx, w, h) at px size, w by h metres, centred at height z, facing dir. clear keeps see-through parts.
      panel(draw, px, py, w, h, x, y, z, dir, { clear = false, both = false, glow = false } = {}) { const t = SC.canvasTexture(px, py, draw, false), o = { map: t, transparent: false, alphaTest: clear ? 0.4 : 0, side: both ? G.DoubleSide : G.FrontSide }, m = new G.Mesh(new G.PlaneGeometry(w, h), glow ? new G.MeshBasicMaterial(o) : new G.MeshLambertMaterial(o)); m.position.set(x, land.height(x, y) + z, y); m.rotation.y = Math.PI / 2 - dir; m.receiveShadow = true; scene.add(m); return m; },
      // A wall along points at one height above the ground, with thickness.
      wall(p, h, thick, col, { cap, y0 = -0.4 } = {}) { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, d = Math.atan2(b[1] - a[1], b[0] - a[0]); k.add([[k.box(L + thick * 0.5, h - y0, thick), col, SC.at(0, (h + y0) / 2, 0)], ...(cap ? [[k.box(L + thick * 0.7, 0.12, thick + 0.12), cap, SC.at(0, h + 0.05, 0)]] : [])], x, y, d); } },
    };
    const all = SC.AREAS.filter((a) => a.map === map.id && a.build); let done = 0; for (const a of all) {
      SC.later = paints; a.build(k); SC.later = null; if (SC.lite) await SC.breath(); await SC.turn(0.3 + 0.3 * ++done / all.length);
    }
    for (const pile of chunks.values()) { const g = pile.shape(); g.loose = true; g.setAttribute('uv', new G.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); const m = new G.Mesh(g, mat); m.castShadow = m.receiveShadow = true; scene.add(m); }
  };

  // Centennial Mall south of Q Street: the clay paver square, its stone seats, and the long view to the Capitol.
  SC.area({ map: 'city',
    change(map, t) {
      // The walks are narrow, with a crossing of curved paths between them.
      t.noWays((w) => w.k === 'path' && w.p.every(([x, y]) => x > 746 && x < 777 && y > 996 && y < 1250) && (w.w >= 6 || w.p.some((p) => p[1] < 1098 && p[1] > 1056)));
      for (const [w, p] of [[2.8, [[749.2,1057.4],[752.5,1060.5],[758.5,1066.2]]], [2.8, [[770.7,1056.9],[766.1,1060],[758.5,1066.2]]], [2.8, [[758.5,1067.3],[754.8,1071.8],[752,1075.8],[750,1080.9],[749.2,1086]]], [2.8, [[758.5,1067.3],[761.6,1071.3],[765,1076.4],[768.1,1083.1],[769.9,1090.5],[770.6,1098.4]]], [2.8, [[747.8,1246.3],[747.9,1239.2],[748,1230],[748,1175.7],[748.1,1137.6],[748.1,1133.1],[748.1,1128.3],[748.2,1123],[748.2,1115.5],[748.3,1109.8],[748.5,1086.4],[748.7,1056.5],[749.1,1011.6],[749.1,1006.7],[749.1,999.2]]], [2.8, [[774,999.3],[774,1006.7],[773.9,1011.7],[773.6,1047.6],[773.5,1056.3],[773.1,1097.3],[773,1109.9],[773,1115.6],[772.8,1123.2],[772.6,1128.6],[772.6,1133.2],[772.6,1137.6],[772.5,1176.3],[772.5,1181.9],[772.4,1230.4],[772.4,1239.2],[772.4,1246]]], [4, [[581,812],[592,803],[606,788],[616,772],[623,757]]]]) t.way('path', w, p);
      for (const [k, p] of [['bricks', [[637,570.5],[648.2,570.5],[648.2,594.7],[649.2,600.9],[648.6,603.5],[634.5,603.5],[634.5,574.6],[637,572.7]]], ['bricks', [[607.2,581.1],[614,581.1],[614,583.1],[607.2,583.1]]], ['bricks', [[607.2,598.3],[614,598.3],[614,600.2],[607.2,600.2]]], ['bricks', [[612.4,564.2],[613.9,564.2],[613.9,572.1],[612.4,572.1]]], ['mulch', [[607.3,573.8],[613.9,573.8],[613.9,580.6],[607.3,580.6]]], ['mulch', [[607.3,583.8],[613.9,583.8],[613.9,597.6],[607.3,597.6]]], ['mulch', [[607.3,600.9],[613.9,600.9],[613.9,609.4],[607.3,609.4]]], ['bricks', [[601,774],[606,774],[606,782],[601,782]]], ['bricks', [[588.5,782],[593.5,782],[593.5,787],[588.5,787]]], ['mulch', [[749.4,1059.4],[755.6,1065.6],[755.4,1069],[752,1073],[749.4,1078.1]]], ['mulch', [[770.6,1059.7],[761,1065.3],[761.3,1068.2],[766.6,1078.1],[770.6,1080]]], ['mulch', [[758.2,1070.4],[752.5,1079.2],[760.4,1077.2],[767.2,1078.6]]]]) t.ground(k, p);
      t.ground('bricks', [[741, 1178], [775, 1178], [775, 1222], [741, 1222]]); t.noThings(744, 1000, 771, 1330);
      for (let y = 1012, i = 0; y < 1312; y += 11.5, i++) if (!(y > 1106 && y < 1132) && !(y > 1224 && y < 1254)) for (const x of [738.5, 777.5]) t.tree(x + (i % 3) * 0.4, y, ['locust', 'linden', 'locust', 'crab'][(i + (x > 750)) % 4], 2.8 + (i % 4) * 0.4, 7 + (i % 3) * 1.4);
      for (const x of [743, 778]) { t.fillBed(x - 1.5, 1182, x + 1.5, 1216, 'prairie', 0.6, 1); t.row([[x, 1012], [x, 1056]], 'prairie', 0.6, 0.9, 1.3); }
      for (let i = 0; i < 8; i++) t.solid(748 + i * 2.8, 1225, 0.2); for (const [x, y] of [[750, 1186], [766, 1186], [750, 1200], [766, 1200], [750, 1213], [766, 1213]]) t.solid(x, y, 1);
    },
    build(k) {
      for (const [x, y] of [[750, 1186], [766, 1186], [750, 1200], [766, 1200], [750, 1213], [766, 1213]]) k.add([[k.box(1, 0.6, 2.6), '#d9d2c0', k.at(0, 0.3, 0)]], x, y);
      for (let i = 0; i < 8; i++) k.add([[k.rod(0.09, 0.09, 1, 8), '#222426', k.at(0, 0.5, 0)], [k.ball(0.1, 6), '#222426', k.at(0, 1.02, 0)]], 748 + i * 2.8, 1225);
    } });

  // The brick horseshoe drive round the flagpole at the head of the East Campus mall.
  SC.area({ map: 'east', change(map, t) {
    t.noWays((w) => w.k === 'path' && w.p.length > 9 && w.p.every(([x, y]) => x > 428 && x < 460 && y > 408 && y < 441)); t.way('path', 4.6, [[456,438.4],[456,423],[456,418.2],[454,414.6],[450,411.8],[445.1,410.3],[441.3,410.8],[437.4,412.8],[434.4,416.3],[431.3,419.8],[431.3,422.5],[431.3,439]]);
    for (const [k, p] of [['bricks', [[457.7,438.4],[457.7,423],[457.7,417.8],[455.2,413.4],[450.7,410.3],[445.3,408.6],[440.8,409.2],[436.3,411.5],[433.1,415.2],[429.8,419],[429.6,422.5],[429.6,439],[433,439],[433,422.5],[432.8,420.6],[435.7,417.4],[438.5,414.1],[441.8,412.4],[444.9,412],[449.3,413.3],[452.8,415.8],[454.3,418.6],[454.3,423],[454.3,438.4]]], ['paved', [[446.2,423.5],[446,424.6],[445.4,425.4],[444.6,426],[443.5,426.2],[442.4,426],[441.6,425.4],[441,424.6],[440.8,423.5],[441,422.4],[441.6,421.6],[442.4,421],[443.5,420.8],[444.6,421],[445.4,421.6],[446,422.4]]]]) t.ground(k, p);
  } });

  // R Street and 16th Street are 14 to 15 m wide, with parking and bike lanes both sides inside the kerbs.
  SC.area({ map: 'city', change(map) { for (const w of map.ways) if (w.k === 'road') { const [x, y] = w.p[0], [u, v] = w.p[w.p.length - 1]; if ((w.n === 'R Street' && Math.min(x, u) > 390 && Math.max(x, u) < 1130) || (w.n === 'North 16th Street' && Math.min(y, v) > 560 && Math.max(y, v) < 1315)) Object.assign(w, { w: 14.4, bays: true });
    // Downtown streets have parking both sides. 17th is dark asphalt; the other campus streets are concrete.
    if (/^North 1[347]th Street$/.test(w.n || '') && Math.min(y, v) > 998 && w.w >= 9) Object.assign(w, { w: Math.max(w.w, 13.6), bays: true });
    if (w.n === 'North 17th Street' && Math.min(y, v) > 560) w.tar = true; } } });
})((globalThis.SC = globalThis.SC || {}));
