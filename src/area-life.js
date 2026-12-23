// The small things along the streets: buses, motorcycles, shared scooters, signals, stop signs, meters, hydrants, shelters, and the people who wait there.
(function (SC) {
  'use strict';
  const PI = Math.PI, E = 0, S = PI / 2, W = PI, N = -PI / 2, FACE = [W, E, S, N], STEEL = '#9aa0a2', BLACK = '#1a1b1d', GREEN = '#0b6b3a';
  const turn = (x, y, dir, a, b) => [x + a * Math.cos(dir) - b * Math.sin(dir), y + a * Math.sin(dir) + b * Math.cos(dir)];

  // Stop signs: x, y, the way the driver is going (0 east, 1 west, 2 north, 3 south), and the two streets named on the post.
  const R16 = ['R St', 'N 16th St'], LOOP = ['East Campus Loop', ''];
  const STOPS = {
    city: [[877.4, 1008, 0], [896.2, 991.8, 1, ...R16], [894.9, 1009.3, 2], [878.7, 990.5, 3], [1005.8, 1008.5, 0], [1019.2, 992.3, 1, 'R St', 'N 17th St'], [1017.9, 1009.8, 2], [1007.1, 991, 3], [895.1, 880.7, 2], [879, 868.3, 3], [896.4, 869.4, 1, 'S St', 'N 16th St'],
      [1029.1, 575.5, 2, 'Vine St', 'N 17th St'], [897, 574.3, 2], [882.6, 554.8, 3], [896.8, 556.2, 1, 'Vine St', 'N 16th St'], [882.4, 360, 0], [883.7, 348.7, 3], [896.4, 361.4, 2, 'W St', 'N 16th St'], [897.9, 274.2, 1, 'X St', 'N 16th St'], [620.1, 620, 0], [642.8, 1008.3, 2, 'R St', 'N 14th St'], [634.3, 347.5, 1, 'W St', 'N 14th St'], [1131.2, 1009.3, 2, 'R St', '']],
    east: [[939.5, 702.3, 3, ...LOOP], [922.3, 701.4, 1], [636.7, 680.1, 1, ...LOOP], [618.1, 691.1, 0], [333.3, 733.9, 3, 'Holdrege St', 'N 35th St'], [720, 330.5, 1, 'Fair St', 'N 38th St'], [553.6, 342.5, 2, 'Fair St', ''], [373.7, 652.4, 3, 'East Campus Loop', 'N 35th St'], [386.1, 654.9, 1], [846.5, 465.7, 1]],
  };
  // Signals stand on the far side of the crossing and face the drivers they stop: x, y, facing, length of the arm, the street being crossed.
  const SIGNALS = {
    city: [[631.2, 1114.5, E, 9, 'N 14th St'], [642.6, 1114.5, S, 6.5, 'Q St'], [630.7, 1130, N, 6.5, 'Q St'], [878.9, 1113.3, E, 10, 'N 16th St'], [878.9, 1131.2, N, 6.5, 'Q St'], [998, 1113.6, E, 10, 'N 17th St'], [1017.3, 1115.7, S, 8, 'Q St'],
      [636.9, 554.6, S, 8, 'Vine St'], [632.9, 569.5, W, 6.5, 'N 14th St'], [620, 567.5, N, 6.5, 'Vine St'], [619.1, 556.4, E, 6, 'N 14th St']],
    east: [[635.2, 752, W, 8, ''], [619.8, 734.7, E, 8, ''], [619.8, 752, N, 5, 'Holdrege St'], [105.9, -278.9, N, 9, 'Huntington Ave'], [127.1, -302.8, S, 9, 'Huntington Ave'], [126.6, -273.5, W, 9, 'N 33rd St']],
  };
  const HYDRANTS = { city: [[530.5, 988.2], [1031, 828], [635.5, 371.5], [576, 983], [1034, 993], [1151, 994], [628, 1105]], east: [[373, 567], [1202, 328]] };
  // Twin meters on both sides of R Street, just behind the kerb.
  const METERS = []; for (const [y, dir, west] of [[990.6, N, [519, 535.5, 543.8, 560, 569.5]], [1007.3, S, [533, 543.8, 556.7, 573]]]) for (const x of [...west, 581, 595.5, 605.8, 618.2, 694, 706.4, 718.8, 731.2, 743.6, 756, 768.4, 780.8, 793.2, 810, 818, 830.4, 842.8, 855.2, 867.6]) METERS.push([x, y, dir]);
  const SHELTERS = { city: [[659, 989.5, S], [663.5, 1008.6, N], [1039, 990, S], [1033, 1009.5, N], [612, 224.4, E], [690, 550.5, S]], east: [[356.9, 572.9, E]] };
  const FLAGS = { city: [[671, 990.6, E], [977.9, 575.5, E], [975.8, 554.6, W], [714.9, 571.2, E]], east: [[595, 692, E], [445.4, 665.5, E], [853.1, 714.9, E], [239.1, 754.5, E]] };
  // Shared scooters in rows: x, y, which way the row runs, how many.
  const LIMES = [[542.4, 989, E, 4], [652.8, 990.4, E, 3], [902.8, 870.7, E, 3], [1030.1, 835.5, E, 1], [897, 362.4, E, 3]];
  // The motorcycle bay on R Street: x, turn, colour, kind.
  const BIKES = [[509, 0.3, '#2458a8', 0], [513.5, 0.36, '#b4b9bc', 1], [517.5, 0.3, '#1b1c1e', 2], [522, 0.4, '#1f2022', 0], [524.2, 0.34, '#a3161c', 1], [526.4, 0.3, '#5cc22e', 0]], BIKE_Y = 993;
  // Big vehicles that are standing: kind, x, y, dir, half length, half width.
  const PARKED = { city: [['shuttle', 683, 993, W, 3.5, 1.2], ['bus', 441, 1112.7, W, 6, 1.3], ['foodtruck', 403.1, 717.3, S, 3.4, 1.2]], east: [['bus', 364, 564, S, 6, 1.3]] };
  const BOX = [370.8, 561.4];

  const change = (id) => (map, t) => {
    for (const [x, y, , pose] of SC.still[id]) if (pose === 'stand') t.solid(x, y, 0.25);
    for (const [, x, y, dir, a, b] of PARKED[id]) {
      const [c, s] = [Math.abs(Math.cos(dir)), Math.abs(Math.sin(dir))], u = a * c + b * s + 1.2, v = a * s + b * c + 1.2; t.noThings(x - u, y - v, x + u, y + v); t.noTrees(x - u, y - v, x + u, y + v);
      for (const o of [-1, 1]) t.solidLine(turn(x, y, dir, -a + 0.5, o * (b - 0.5)), turn(x, y, dir, a - 0.5, o * (b - 0.5)), 0.5);
    }
    for (const [x, y] of STOPS[id]) t.solid(x, y, 0.12); for (const [x, y] of SIGNALS[id]) { t.solid(x, y, 0.25); t.noTrees(x - 1.2, y - 1.2, x + 1.2, y + 1.2); } for (const [x, y] of HYDRANTS[id]) t.solid(x, y, 0.2); for (const [x, y] of FLAGS[id]) t.solid(x, y, 0.12);
    // Shelters are open towards the kerb.
    for (const [x, y, dir] of SHELTERS[id]) { t.noTrees(x - 2.6, y - 2.6, x + 2.6, y + 2.6); t.noThings(x - 2.4, y - 2.4, x + 2.4, y + 2.4); t.solidLine(turn(x, y, dir, -0.65, -1.7), turn(x, y, dir, -0.65, 1.7), 0.3); for (const o of [-1.7, 1.7]) t.solidLine(turn(x, y, dir, -0.65, o), turn(x, y, dir, 0.5, o), 0.2); }
    // The bus on East Campus waits in its own bay beside the loop.
    if (id === 'east') { t.ground('paved', [[362.6, 556.6], [364.8, 554.4], [364.8, 573.6], [362.6, 571.4]]); t.solidLine([BOX[0], BOX[1] - 1], [BOX[0], BOX[1] + 1], 0.55); return; }
    for (const [x, y] of METERS) t.solid(x, y, 0.12); t.noThings(506.5, 990.9, 528.5, 996.5); for (const [x] of BIKES) t.solidLine([x, BIKE_Y - 0.6], [x, BIKE_Y + 0.6], 0.4);
    for (const [x, y, dir, n] of LIMES) t.solidLine(turn(x, y, dir, -(n - 1) * 0.35, 0), turn(x, y, dir, (n - 1) * 0.35, 0), 0.35);
  };

  // Every sign is cut from one picture: name, then left, top, width, height on it, all in a 1024 square.
  const CELLS = {}, NAMES = ['R St', 'Q St', 'S St', 'W St', 'X St', 'Vine St', 'Fair St', 'Holdrege St', 'East Campus Loop', 'N 14th St', 'N 16th St', 'N 17th St', 'N 35th St', 'N 38th St', 'N 33rd St', 'Huntington Ave'];
  NAMES.forEach((n, i) => { CELLS[n] = [(i % 3) * 340 + 2, Math.floor(i / 3) * 90 + (i > 14 ? 362 : 2), 332, 84]; });
  Object.assign(CELLS, { stop: [2, 460, 252, 252], turn: [262, 460, 200, 250], flag: [470, 460, 120, 340], menu: [600, 460, 300, 200], walk: [910, 460, 110, 110], back: [910, 580, 60, 60] });
  function atlas(c) {
    c.clearRect(0, 0, 1024, 1024); c.textAlign = 'center'; c.textBaseline = 'middle'; const fill = (n, col) => { const q = CELLS[n]; c.fillStyle = col; c.fillRect(...q); return [q[0] + q[2] / 2, q[1] + q[3] / 2, q]; }, text = (s, x, y, px, col, max) => { c.fillStyle = col; c.font = `700 ${px}px Overpass, Arial, sans-serif`; c.fillText(s, x, y, max); };
    for (const n of NAMES) { const [x, y, q] = fill(n, GREEN); c.strokeStyle = '#e9f2ec'; c.lineWidth = 4; c.strokeRect(q[0] + 5, q[1] + 5, q[2] - 10, q[3] - 10); text(n, x, y + 3, 54, '#fff', 300); }
    const oct = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(x + Math.cos((i + 0.5) * PI / 4) * r, y + Math.sin((i + 0.5) * PI / 4) * r); c.fill(); }, [sx, sy] = [128, 586]; oct(sx, sy, 135, '#f4f4f2'); oct(sx, sy, 124, '#c01d26'); text('STOP', sx, sy + 5, 88, '#fff', 206);
    { const [x, y] = fill('turn', '#f5f5f2'); c.strokeStyle = '#1a1a1a'; c.lineWidth = 5; c.strokeRect(270, 468, 184, 234); ['NO', 'TURN', 'ON', 'RED'].forEach((s, i) => text(s, x, y - 82 + i * 56, 52, '#1a1a1a', 170)); }
    { const [x, , q] = fill('flag', '#f3f3ef'); c.fillStyle = '#4f9d3a'; c.fillRect(q[0], q[1], 12, q[3]); c.fillRect(q[0] + q[2] - 12, q[1], 12, q[3]); text('BUS', x, 494, 40, '#23303a', 92); text('STOP', x, 534, 34, '#23303a', 92); c.fillStyle = '#e2532f'; c.fillRect(q[0] + 14, 566, 92, 76); text('24', x, 606, 60, '#fff', 84); c.fillStyle = '#2b3338'; c.fillRect(q[0] + 14, 654, 92, 60); text('27/42', x, 686, 34, '#fff', 84); text('StarTran', x, 756, 24, '#23303a', 90); }
    { const [x] = fill('menu', '#26221f'); c.fillStyle = '#d9b45a'; c.fillRect(x - 70, 486, 140, 20); c.fillStyle = 'rgba(239,233,220,.75)'; for (let i = 0; i < 5; i++) { c.fillRect(x - 120, 530 + i * 24, 96 + (i * 37) % 50, 8); c.fillRect(x + 84, 530 + i * 24, 34, 8); } // a menu too small to read
      }
    { const [x, y] = fill('walk', '#101113'); text('12', x, y + 4, 78, '#ff9a2e'); } fill('back', '#a3a8aa');
  }

  function build(k) {
    const { at, box, rod, ball, add, map, land, G } = k, id = map.id, pos = [], uv = [], nor = [], glass = [];
    // A sign w by h metres, its middle z above the ground, facing dir. both puts the same words on its other side.
    const sign = (name, w, h, x, y, z, dir, both) => {
      const q = CELLS[name]; if (!q) return; const [c, s] = [Math.cos(dir), Math.sin(dir)], up = land.height(x, y) + z, at4 = (a, b) => [x + s * a * w / 2, up + b * h / 2, y - c * a * w / 2], [u0, v0, u1, v1] = [q[0] / 1024, 1 - (q[1] + q[3]) / 1024, (q[0] + q[2]) / 1024, 1 - q[1] / 1024];
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(...at4(a, b)); uv.push(a < 0 ? u0 : u1, b < 0 ? v0 : v1); nor.push(c, 0, s); }
      if (both) sign(name, w, h, x - c * 0.03, y - s * 0.03, z, dir + PI);
    };
    const V = SC.bigVehicles;
    for (const [kind, x, y, dir] of PARKED[id]) add(V[kind](), x, y, dir);

    for (const [x, y, go, a, b] of STOPS[id]) {
      const dir = FACE[go], [fx, fy] = turn(x, y, dir, 0.05, 0), tall = a || b ? 3.2 : 2.95;
      add([[box(0.05, tall, 0.05), STEEL, at(0, tall / 2, 0)], [rod(0.375, 0.375, 0.02, 8), '#a3a8aa', at(0.03, 2.48, 0, 0, 0, PI / 2).multiply(at(0, 0, 0, 0, PI / 8, 0))]], x, y, dir); sign('stop', 0.77, 0.77, fx, fy, 2.48, dir);
      if (a) sign(a, a.length > 12 ? 1.3 : 0.9, 0.23, x, y + 0.02, 3.02, S, true); if (b) sign(b, 0.9, 0.23, x + 0.02, y, 3.28, E, true);
    }

    // Three lamps in a black case. on says which is lit: 0 red, 2 green.
    const head = (x, y, z, on) => [[box(0.24, 1.02, 0.36), BLACK, at(x, y, z)], ...['#ff3b2d', '#ffb52e', '#35e08a'].map((c, i) => [rod(0.125, 0.125, 0.04, 8), i === on ? c : ['#4a1613', '#4b3a14', '#143d2a'][i], at(x + 0.13, y + 0.32 - i * 0.32, z, 0, 0, PI / 2)])];
    for (const [x, y, dir, L, name] of SIGNALS[id]) {
      const on = dir === E || dir === W ? 0 : 2, p = [[rod(0.1, 0.14, 8, 8), STEEL, at(0, 4, 0)], [rod(0.24, 0.26, 0.3, 8), '#a7a196', at(0, 0.12, 0)], [rod(0.05, 0.07, L, 6), STEEL, at(0, 6.45, L / 2, PI / 2)], [rod(0.04, 0.06, L, 6), STEEL, at(0, 5.95, L / 2, PI / 2 - 0.04)], ...head(0.16, 6.05, L - 0.4, on), ...(L > 6 ? head(0.16, 6.05, L * 0.6, on) : []), ...head(0.24, 3.4, 0.2, on), ...head(0.24, 3.4, -0.2, on), [rod(0.05, 0.07, 2.2, 6), STEEL, at(0.9, 7.95, 0, 0, 0, PI / 2 - 0.1)], [box(0.6, 0.1, 0.25), '#7d8488', at(2, 8.02, 0)], [box(0.16, 0.42, 0.4), BLACK, at(0.2, 2.6, 0)]];
      for (const o of [1, 2, 3]) if (o * 1.8 < L) p.push([box(0.05, 0.5, 0.05), STEEL, at(0, 6.2, o * 1.8)]); add(p, x, y, dir);
      if (name) sign(name, 1.6, 0.4, ...turn(x, y, dir, 0.1, 1.5), 5.5, dir, true); sign('turn', 0.6, 0.75, ...turn(x, y, dir, 0.16, 0), 4.5, dir); sign('walk', 0.34, 0.34, ...turn(x, y, dir, 0.29, 0), 2.6, dir);
    }

    for (const [x, y] of HYDRANTS[id]) { const R = id === 'east' ? '#b9bdbf' : '#b3262a', red = '#b3262a'; add([[rod(0.16, 0.16, 0.06, 8), red, at(0, 0.03, 0)], [rod(0.1, 0.12, 0.5, 8), red, at(0, 0.3, 0)], [ball(0.125, 8), R, at(0, 0.57, 0)], [rod(0.03, 0.03, 0.08, 5), R, at(0, 0.72, 0)], [rod(0.055, 0.055, 0.34, 6), R, at(0, 0.45, 0, PI / 2)], [rod(0.07, 0.07, 0.17, 6), R, at(0.12, 0.43, 0, 0, 0, PI / 2)]], x, y, 0.4); }

    for (const [x, y, dir] of SHELTERS[id]) {
      const p = []; for (const z of [-1.72, 0, 1.72]) p.push([box(0.07, 2.45, 0.07), BLACK, at(-0.68, 1.22, z)]); for (const z of [-1.72, 1.72]) p.push([box(0.07, 2.45, 0.07), BLACK, at(0.5, 1.22, z)], [box(1.2, 0.05, 0.05), BLACK, at(-0.09, 0.3, z)]);
      p.push([box(0.05, 0.05, 3.44), BLACK, at(-0.68, 0.3, 0)], [box(0.05, 0.05, 3.44), BLACK, at(-0.68, 2.2, 0)], [box(0.45, 0.06, 2.2), '#3a3d40', at(-0.35, 0.47, 0)], [box(0.3, 0.4, 0.06), BLACK, at(-0.4, 0.22, 0.8)], [box(0.3, 0.4, 0.06), BLACK, at(-0.4, 0.22, -0.8)]);
      for (const [o, h, a] of [[-0.58, 2.5, 0.16], [0, 2.55, 0], [0.58, 2.5, -0.16]]) p.push([box(0.62, 0.07, 3.8), '#26292c', at(o, h, 0, 0, 0, a)]); add(p, x, y, dir);
      const M = at(x, land.height(x, y), y, 0, -dir, 0); for (const [w, d, a, b] of [[0.02, 3.4, -0.68, 0], [1.1, 0.02, -0.09, 1.72], [1.1, 0.02, -0.09, -1.72]]) glass.push([box(w, 1.85, d), '#4b5a60', M.clone().multiply(at(a, 1.25, b))]);
    }
    for (const [x, y, dir] of FLAGS[id]) { add([[rod(0.04, 0.04, 3.6, 6), '#85898b', at(0, 1.8, 0)], [rod(0.055, 0.055, 0.7, 6), '#2b5fa8', at(0, 1.5, 0)], [box(0.34, 0.03, 0.3), '#1b2a44', at(0, 3.62, 0, 0, 0, 0.35)]], x, y, dir); sign('flag', 0.32, 0.9, ...turn(x, y, dir, 0.05, 0.22), 2.9, dir + PI, true); }

    if (id === 'east') add([[box(1.1, 1.3, 2.4), '#4f6b52', at(0, 0.72, 0)], [box(1.4, 0.14, 2.8), '#aaa595', at(0, 0.05, 0)], [box(1.16, 0.08, 2.46), '#47614a', at(0, 1.36, 0)], [box(0.02, 1.1, 0.03), '#3a4f3d', at(0.56, 0.7, 0)]], ...BOX);
    else {
      for (const [x, y, dir] of METERS) add([[rod(0.03, 0.03, 1.2, 5), '#7d8488', at(0, 0.6, 0)], [rod(0.045, 0.045, 0.1, 6), '#3f8f45', at(0, 1.05, 0)], [box(0.05, 0.05, 0.3), '#7d8488', at(0, 1.18, 0)], ...[-0.13, 0.13].flatMap((z) => [[box(0.13, 0.26, 0.18), '#5b6164', at(0, 1.34, z)], [box(0.02, 0.09, 0.12), '#1f2a24', at(0.066, 1.38, z)]])], x, y, dir);
      for (const [x, a, col, kind] of BIKES) add(V.motorcycle(col, kind), x, BIKE_Y, S - a);
      LIMES.forEach(([x, y, dir, n], j) => { for (let i = 0; i < n; i++) add(V.lime(), ...turn(x, y, dir, (i - (n - 1) / 2) * 0.7, ((i * 7 + j) % 3 - 1) * 0.08), dir + S + ((i * 5 + j * 3) % 4 - 1.5) * 0.12); });
      const [, x, y, dir] = PARKED.city[2]; sign('menu', 0.75, 0.5, ...turn(x, y, dir, -2.75, 1.2), 1.95, dir + S);
    }

    const g = new G.BufferGeometry(), set = (n, a, s) => g.setAttribute(n, new G.Float32BufferAttribute(a, s)); set('position', pos, 3); set('normal', nor, 3); set('uv', uv, 2);
    k.scene.add(new G.Mesh(g, new G.MeshLambertMaterial({ map: SC.canvasTexture(1024, 1024, atlas, false), alphaTest: 0.4 })));
    const panes = new G.Mesh(SC.fuse(glass), new G.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.45, depthWrite: false, side: G.DoubleSide })); panes.renderOrder = 2; k.scene.add(panes);
  }

  // People who stand or sit about: x, y, dir, pose. The crowd drawing picks these up.
  const waiting = (id) => SHELTERS[id].flatMap(([x, y, dir], i) => [[...turn(x, y, dir, -0.3, -0.55), dir, 'seat'], ...(i % 2 ? [] : [[...turn(x, y, dir, -0.3, 0.35), dir, 'seat']]), [...turn(x, y, dir, 0.35, 1.05), dir + 0.5, 'stand']]);
  SC.still = { city: [...waiting('city'), [400.9, 716.5, 0, 'stand'], [400.4, 717.7, -0.5, 'stand'], [400.6, 718.9, -1.3, 'stand']], east: waiting('east') };
  for (const id of ['city', 'east']) SC.area({ map: id, change: change(id), build });
})((globalThis.SC = globalThis.SC || {}));
