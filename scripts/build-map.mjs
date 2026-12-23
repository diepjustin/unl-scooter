// Turns OpenStreetMap exports into a campus map: src/campus-data.js (city) or src/east-data.js (east).
// Usage: node scripts/build-map.mjs <city|east> <campus.json> <points.json> <heights.tif> <far-heights.tif>
// The JSON files are Overpass "out geom" output, for the box 40.8073,-96.7184,40.8344,-96.6822 (city)
// or 40.8206,-96.6826,40.8447,-96.6440 (east):
//   campus.json  building, highway, leisure, landuse, amenity=fountain|parking, natural=tree
//   points.json  node[entrance], tourism, historic, man_made, amenity=fountain
//   heights.tif      bare-earth heights from the USGS 3DEP image service: 32-bit, uncompressed, a pixel every 10 m over MAP.world
//   far-heights.tif  the same every 20 m over MAP.far
// Map data (c) OpenStreetMap contributors, ODbL. Heights: U.S. Geological Survey, public domain.
import { readFileSync, writeFileSync } from 'node:fs';

const [which, campusFile, pointsFile, heightsFile, farFile] = process.argv.slice(2);
if (!/^(city|east)$/.test(which) || !campusFile || !pointsFile || !heightsFile || !farFile) throw new Error('usage: build-map.mjs <city|east> <campus.json> <points.json> <heights.tif> <far-heights.tif>');
const { MAP, DESTS, HOMES, LEVELS, LANDMARKS, STONE, ZONES, EXTRA, MARKS, ROADS, LABELS } = await import(which === 'city' ? './places.mjs' : './places-east.mjs');
const campus = JSON.parse(readFileSync(campusFile)).elements;
const points = JSON.parse(readFileSync(pointsFile)).elements;

// World: metres, x east, y south, origin at the north-west corner.
const [N, S, W, E] = MAP.box;
const KX = 111320 * Math.cos((40.819 * Math.PI) / 180), KY = 111320;
const r1 = (v) => Math.round(v * 10) / 10;
const proj = (p) => [r1((p.lon - W) * KX), r1((N - p.lat) * KY)];
const [X0, Y0, X1, Y1] = MAP.world, EDGE = MAP.edge;

const box = (ps) => ps.reduce((b, [x, y]) =>
  [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
const inWorld = (ps) => { const b = box(ps); return b[2] > X0 && b[3] > Y0 && b[0] < X1 && b[1] < Y1; };
const area = (ps) => { let a = 0; ps.forEach(([x, y], i) => { const q = ps[(i + 1) % ps.length]; a += x * q[1] - q[0] * y; }); return a / 2; };
const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.3;
const open = (ps) => (same(ps[0], ps[ps.length - 1]) ? ps.slice(0, -1) : ps);
const wind = (ps, sign) => (Math.sign(area(ps)) === sign ? ps : ps.slice().reverse());
const inside = (ps, x, y) => {
  let c = false;
  for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) {
    const [ax, ay] = ps[i], [bx, by] = ps[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) c = !c;
  }
  return c;
};

// How far outside the player's border a point is; 0 inside it.
const beyond = (x, y) => (inside(EDGE, x, y) ? 0 : Math.min(...EDGE.map(([ax, ay], i) => {
  const [bx, by] = EDGE[(i + 1) % EDGE.length], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(ax + dx * t - x, ay + dy * t - y);
})));
// The parts of a line inside a box (or outside it), cut where they cross its sides.
function clip(p, [x0, y0, x1, y1], out) {
  const runs = [], isIn = (q) => q[0] >= x0 && q[1] >= y0 && q[0] <= x1 && q[1] <= y1; let run = [];
  const end = () => { if (run.length > 1) runs.push(run); run = []; };
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]], dx = b[0] - a[0], dy = b[1] - a[1], cut = [0, 1];
    for (const [v, a0, d] of [[x0, a[0], dx], [x1, a[0], dx], [y0, a[1], dy], [y1, a[1], dy]]) if (d) { const t = (v - a0) / d; if (t > 0 && t < 1) cut.push(t); }
    cut.sort((q, r) => q - r); const at = (t) => (t === 0 ? a : t === 1 ? b : [r1(a[0] + dx * t), r1(a[1] + dy * t)]);
    for (let k = 1; k < cut.length; k++) { if (cut[k] - cut[k - 1] < 1e-6) continue; const m = (cut[k] + cut[k - 1]) / 2; if (isIn([a[0] + dx * m, a[1] + dy * m]) === !out) { if (!run.length) run.push(at(cut[k - 1])); run.push(at(cut[k])); } else end(); }
  }
  end(); return runs;
}

// Relations arrive as way fragments, so join them end to end.
function stitch(parts) {
  const left = parts.filter((p) => p?.length > 1).map((p) => p.map(proj)), rings = [];
  while (left.length) {
    let ring = left.shift(), grew = true;
    while (grew && !same(ring[0], ring[ring.length - 1])) {
      grew = false;
      for (let i = 0; i < left.length; i++) {
        const s = left[i], end = ring[ring.length - 1];
        if (same(s[0], end)) ring = ring.concat(s.slice(1));
        else if (same(s[s.length - 1], end)) ring = ring.concat(s.slice().reverse().slice(1));
        else continue;
        left.splice(i, 1); grew = true; break;
      }
    }
    if (ring.length > 3) rings.push(open(ring));
  }
  return rings;
}

// Ground heights in centimetres above the lowest point, on a 10 m grid.
function readHeights(file, step, soften) {
  const b = readFileSync(file), at = b.readUInt32LE(4), tag = {};
  if (b.toString('latin1', 0, 2) !== 'II') throw new Error('expected a little-endian TIFF');
  for (let i = 0; i < b.readUInt16LE(at); i++) { const o = at + 2 + i * 12, type = b.readUInt16LE(o + 2), n = b.readUInt32LE(o + 4), size = type === 3 ? 2 : 4, from = n * size > 4 ? b.readUInt32LE(o + 8) : o + 8; if (type === 3 || type === 4) tag[b.readUInt16LE(o)] = Array.from({ length: n }, (_, k) => (size === 2 ? b.readUInt16LE(from + k * 2) : b.readUInt32LE(from + k * 4))); }
  if (tag[259]?.[0] !== 1 || tag[258][0] !== 32) throw new Error('expected uncompressed 32-bit heights');
  // Pixels come in tiles, or in strips, which are tiles as wide as the image.
  const nx = tag[256][0], rows = tag[257][0], tw = tag[322]?.[0] || nx, th = tag[323]?.[0] || tag[278][0], starts = tag[324] || tag[273], across = Math.ceil(nx / tw);
  const ny = rows;
  let v = Array.from({ length: nx * ny }, (_, i) => { const x = i % nx, y = (i / nx) | 0; return b.readFloatLE(starts[((y / th) | 0) * across + ((x / tw) | 0)] + ((y % th) * tw + (x % tw)) * 4); });
  const pass = (r, f) => { v = v.map((_, i) => { const q = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) q.push(v[Math.max(0, Math.min(ny - 1, ((i / nx) | 0) + y)) * nx + Math.max(0, Math.min(nx - 1, (i % nx) + x))]); return f(q); }); };
  // The survey leaves bridges out, so fill the creek channel to carry the streets across, then soften.
  if (soften) { pass(3, (q) => Math.max(...q)); pass(3, (q) => Math.min(...q)); } pass(1, (q) => q.reduce((a, c) => a + c) / q.length);
  return { nx, ny, step, v };
}

const buildings = [], far = [], streets = [], ways = [], areas = [], trees = [], halls = [];
const SKIP = new Set(['roof', 'carport', 'construction', 'no']);
const WIDE = { trunk: 14, primary: 14, secondary: 13, tertiary: 11, trunk_link: 7, primary_link: 7, tertiary_link: 7, unclassified: 9, residential: 9, living_street: 8.5, service: 5, pedestrian: 6, cycleway: 3.4, footway: 2.8, steps: 3.2 };

// Buildings past the border are only seen from a distance, so small ones are kept as a plain box: 0, height, middle,
// direction, half length, half width. Larger or taller ones keep a simplified outline: 1, height, outline.
function away(o, a, t) {
  const c = o.reduce((q, p) => [q[0] + p[0] / o.length, q[1] + p[1] / o.length], [0, 0]), off = beyond(...c), lv = LEVELS[t.name] || parseFloat(t['building:levels']) || 0, tall = parseFloat(t.height) || lv * 3.7;
  if (a < 45 || (a < 400 && !tall && off > 480)) return;
  const h = Math.round(tall || (a > 2500 ? 9 : a > 900 ? 7.5 : a > 260 ? 6.5 : 4.5));
  if (a < 320 && h < 15) {
    let L = 0, dir = 0; o.forEach((p, i) => { const q = o[(i + 1) % o.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > L) { L = l; dir = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
    const cs = Math.cos(dir), sn = Math.sin(dir), u = o.map(([x, y]) => x * cs + y * sn), v = o.map(([x, y]) => y * cs - x * sn), [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)], mu = (u0 + u1) / 2, mv = (v0 + v1) / 2;
    far.push([0, h, Math.round(mu * cs - mv * sn), Math.round(mu * sn + mv * cs), Math.round(dir * 100) / 100, r1((u1 - u0) / 2), r1((v1 - v0) / 2)]);
  } else {
    let p = o.slice(); for (let i = 0; p.length > 4 && i < p.length;) { const [A, B, C] = [p[(i + p.length - 1) % p.length], p[i], p[(i + 1) % p.length]], l = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1; if (Math.abs((C[0] - A[0]) * (B[1] - A[1]) - (C[1] - A[1]) * (B[0] - A[0])) / l < 2.2) { p.splice(i, 1); i = Math.max(0, i - 1); } else i++; }
    far.push([1, h, wind(p, 1).flat().map(Math.round), ...(t.name && h > 24 ? [t.name] : [])]);
  }
}

for (const e of campus) {
  const t = e.tags || {};
  if (t.building && !SKIP.has(t.building)) {
    const rel = e.type === 'relation', role = (r) => stitch(e.members.filter((m) => m.role === r).map((m) => m.geometry));
    const outers = rel ? role('outer') : [open(e.geometry.map(proj))], inners = rel ? role('inner') : [];
    for (const o of outers) {
      if (o.length < 3) continue;
      const a = Math.abs(area(o));
      if (a < 12) continue;
      if (Math.min(...o.map((q) => beyond(...q))) > MAP.near || !o.every(([x, y]) => x > X0 && y > Y0 && x < X1 && y < Y1)) { if (!MAP.leave.test(t.name || '')) away(o, a, t); continue; }
      const lv = LEVELS[t.name] || parseFloat(t['building:levels']) || (a > 1500 ? 3 : a > 250 ? 2 : 1);
      const h = Math.min(36, Math.max(4, parseFloat(t.height) || lv * 3.9));
      buildings.push({ n: t.name || '', h: r1(h), s: STONE.has(t.name) ? 1 : 0, o: wind(o, 1), i: inners.filter((q) => inside(o, ...q[0])).map((q) => wind(q, -1)) });
    }
  } else if (/yes|building_passage/.test(t.tunnel || '')) {
    if (/footway|pedestrian/.test(t.highway) && !(t.layer < 0) && inWorld(e.geometry.map(proj))) halls.push({ id: e.id, w: Math.max(4.4, parseFloat(t.width) || WIDE[t.highway]), own: WIDE[t.highway], p: e.geometry.map(proj) });
  } else if (t.highway && WIDE[t.highway]) {
    const p = e.geometry.map(proj);
    if (WIDE[t.highway] >= 8.5 || /primary|trunk/.test(t.highway)) for (const q of clip(p, MAP.world, true)) for (const f of clip(q, MAP.far)) streets.push([WIDE[t.highway], ...f.flat().map(Math.round)]);
    if (!inWorld(p)) continue;
    if (t.area === 'yes' && t.highway !== 'steps') { areas.push({ k: 'plaza', p: open(p) }); continue; }
    const foot = /footway|cycleway|pedestrian|steps/.test(t.highway);
    const kind = t.highway === 'steps' ? 'steps' : t.footway === 'crossing' ? 'cross' : foot ? 'path' : t.highway === 'service' && !ROADS.test(t.name || '') ? 'service' : 'road';
    let w = kind === 'road' && t.highway === 'service' ? 9 : WIDE[t.highway];
    if (t.service === 'parking_aisle' || t.service === 'driveway') w = 4.2;
    if (t.oneway === 'yes' && kind === 'road' && parseInt(t.lanes) <= 2) w = Math.min(w, 8.5);
    for (const q of clip(p, MAP.world)) ways.push({ k: kind, w, n: kind === 'road' ? t.name || '' : '', d: t.oneway === 'yes' ? 1 : 0, p: q });
  } else if (e.type === 'way' && e.geometry) {
    const p = e.geometry.map(proj);
    if (p.length < 4 || !inWorld(p)) continue;
    const lot = t.amenity === 'parking' && !/multi-storey|underground/.test(t.parking || '');
    const k = /farmland|vineyard|orchard|meadow/.test(t.landuse || '') || t.name === 'Tractor Testing Track' ? 'field' : t.amenity === 'fountain' ? 'water' : lot ? 'parking' : t.leisure === 'pitch' ? 'pitch' : t.leisure === 'garden' ? 'garden' : t.landuse === 'grass' || t.leisure === 'park' ? 'lawn' : '';
    if (k) areas.push({ k, p: open(p) });
  } else if (t.natural === 'tree' && inWorld([proj(e)])) trees.push(proj(e));
}

for (const [n, h, o] of EXTRA) buildings.push({ n, h, s: 0, o: wind(o, 1), i: [] });

const blocked = (x, y) => buildings.some((b) => inside(b.o, x, y) && !b.i.some((q) => inside(q, x, y)));
const paths = ways.filter((w) => w.k === 'path' || w.k === 'cross' || w.k === 'steps');
const doors = points.filter((e) => e.tags?.entrance).map((e) => ({ p: proj(e), main: e.tags.entrance === 'main' }));

function pathDist(x, y) {
  let best = 1e9;
  for (const w of paths) for (let i = 1; i < w.p.length; i++) {
    const [ax, ay] = w.p[i - 1], [bx, by] = w.p[i], dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(ax + dx * t - x, ay + dy * t - y));
  }
  return best;
}

// A door is a spot just outside the wall: a mapped entrance if there is one,
// else the wall point closest to a path.
function door(name) {
  const own = buildings.filter((b) => b.n === name);
  if (!own.length) throw new Error('no footprint for ' + name);
  let best = null;
  for (const b of own) b.o.forEach((a, i) => {
    const c = b.o[(i + 1) % b.o.length], len = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (len < 2) return;
    const nx = (c[1] - a[1]) / len, ny = -(c[0] - a[0]) / len;
    for (let s = 1; s < len; s += 1.5) {
      const wx = a[0] + ((c[0] - a[0]) * s) / len, wy = a[1] + ((c[1] - a[1]) * s) / len;
      const x = wx + nx * 2.2, y = wy + ny * 2.2;
      if (blocked(x, y) || !inside(EDGE, x, y)) continue;
      const near = doors.find((d) => Math.hypot(d.p[0] - wx, d.p[1] - wy) < 1.6);
      const score = pathDist(x, y) - (near ? (near.main ? 60 : 30) : 0) + Math.abs(s - len / 2) * 0.02;
      if (!best || score < best.score) best = { score, x: r1(x), y: r1(y), nx: r1(nx), ny: r1(ny) };
    }
  });
  if (!best) throw new Error('no door for ' + name);
  return { x: best.x, y: best.y, nx: best.nx, ny: best.ny };
}

const dests = DESTS.map(([name, label, courses]) => ({ n: name, label, courses, ...door(name) }));
const homes = HOMES.map(([name, label, note]) => ({ n: name, label, ...(note && { note }), ...door(name) }));
const marks = LANDMARKS.map(([name, kind, label]) => {
  const e = points.find((q) => q.tags?.name === name);
  if (!e) throw new Error('no landmark ' + name);
  const b = e.bounds, p = e.lat ? e : { lat: (b.minlat + b.maxlat) / 2, lon: (b.minlon + b.maxlon) / 2 };
  const [x, y] = proj(p);
  return { k: kind, label, x, y };
}).concat(MARKS.map(([k, label, x, y]) => ({ k, label, x, y })));
// Walkways through buildings. Keep those that come out into the open at both ends, or into another one,
// and join two that run side by side.
function passages() {
  const end = (h, i) => { const p = h.p, a = i ? p.at(-1) : p[0], b = i ? p[0] : p.at(-1), L = Math.hypot(a[0] - b[0], a[1] - b[1]); return [a[0] + ((a[0] - b[0]) / L) * 1.2, a[1] + ((a[1] - b[1]) / L) * 1.2]; };
  let keep = halls, size;
  do { size = keep.length; keep = keep.filter((h) => [0, 1].every((i) => !blocked(...end(h, i)) || keep.some((q) => q !== h && [q.p[0], q.p.at(-1)].some((r) => Math.hypot(r[0] - end(h, i)[0], r[1] - end(h, i)[1]) < 1.6)))); } while (keep.length < size);
  for (const h of halls) console.log(keep.includes(h) ? 'passage' : 'left out', h.id, JSON.stringify([h.p[0], h.p.at(-1)]));
  for (const h of keep) ways.push({ k: 'path', w: h.own, n: '', d: 0, p: h.p });
  const out = [];
  for (const h of keep) {
    const a = h.p[0], b = h.p.at(-1), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    const twin = out.find((o) => { const m = Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]), x = (o.b[0] - o.a[0]) / m, y = (o.b[1] - o.a[1]) / m, v = (q) => (q[1] - o.a[1]) * x - (q[0] - o.a[0]) * y; return Math.abs(ux * y - uy * x) < 0.03 && Math.abs(L - m) < 3 && Math.hypot(a[0] - o.a[0], a[1] - o.a[1]) < 8 && Math.abs(v(a)) < (o.w + h.w) / 2 + 1.5; });
    if (!twin) { out.push({ a, b, w: h.w }); continue; }
    const v = (a[1] - twin.a[1]) * ux - (a[0] - twin.a[0]) * uy, lo = Math.min(-twin.w / 2, v - h.w / 2), hi = Math.max(twin.w / 2, v + h.w / 2), m = (lo + hi) / 2, by = (q) => [r1(q[0] - uy * m), r1(q[1] + ux * m)];
    Object.assign(twin, { a: by(twin.a), b: by(twin.b), w: r1(hi - lo) });
  }
  return out;
}
const passes = passages();
// One height for the lowest point of both surveys, so the far ground meets the near.
const land = readHeights(heightsFile, 10, true), out = readHeights(farFile, 20, false), low = Math.min(...land.v), cm = (v) => Math.round((v - low) * 100);
Object.assign(land, { x: X0, y: Y0, v: land.v.map(cm), far: { nx: Math.ceil(out.nx / 2), ny: Math.ceil(out.ny / 2), x: MAP.far[0], y: MAP.far[1], step: 40, v: out.v.filter((_, i) => i % out.nx % 2 === 0 && ((i / out.nx) | 0) % 2 === 0).map(cm) } });
const eye = marks.find((m) => m.label === MAP.view);

const data = { id: MAP.id, name: MAP.name, view: eye ? [eye.x, eye.y, 34] : MAP.view, labels: LABELS, box: MAP.world, edge: EDGE, land, buildings, passes, ways, areas, trees, dests, homes, marks, zones: ZONES.map(([k, ...b]) => ({ k, b })), far, streets };
const list = (v) => '[\n' + v.map((r) => JSON.stringify(r)).join(',\n') + ']';
const rows = Object.entries(data).map(([k, v]) => `${k}:${Array.isArray(v) && k !== 'labels' && k !== 'box' && typeof v[0] === 'object' ? list(v) : JSON.stringify(v)}`);
const head = '// Generated by scripts/build-map.mjs. Map data (c) OpenStreetMap contributors, ODbL. Heights: U.S. Geological Survey.\n';
writeFileSync(new URL('../src/' + MAP.file, import.meta.url), `${head}(globalThis.CAMPUSES=globalThis.CAMPUSES||{}).${MAP.id}={\n${rows.join(',\n')}\n};\n`);
console.log({ buildings: buildings.length, ways: ways.length, areas: areas.length, trees: trees.length, dests: dests.length, far: far.length, streets: streets.length });
