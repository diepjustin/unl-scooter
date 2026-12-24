// Shops on Q and P Streets: sign boards, awnings, doors and lit windows. The names are made up on purpose; no real business is named here.
// All signs, windows and awnings are cells of one picture and one mesh. The rest is boxes, joined with everything else.
(function (SC) {
  'use strict';
  const PI = Math.PI, S = PI / 2, N = -PI / 2, W = PI, E = 0, A = (...q) => SC.at(...q), SANS = 'Overpass, Arial, sans-serif', SERIF = 'Georgia, serif';
  const RED = '#a3232c', BLACK = '#232425', CREAM = '#efe9da', GOLD = '#e3b23c', TEAL = '#2f7f7c', GREEN = '#2f6a45', NAVY = '#27406b', WHITE = '#f4f2ec', BROWN = '#5b3d2a';
  // A place to shop: [x, y at the foot of the wall, the way it faces, width, name, what is in the window, board, ink, awning (two colours), more].
  const SHOPS = [
    // P Street, 11th to 14th.
    [292.6, 1225.2, S, 12, 'STEAKS', 'food', '#4d1a1f', CREAM, [RED, '#7c1a22'], { serif: 1, blade: 1 }], [307.6, 1225.2, S, 12, 'BOOKS', 'store', GREEN, CREAM, null, { serif: 1, tables: 0 }],
    [323.6, 1225.2, S, 13.6, 'FAN SHOP', 'wear', RED, WHITE, [RED, WHITE], { blade: 1 }], [343, 1225.2, S, 13, 'GIFTS', 'store', NAVY, CREAM, null, { serif: 1 }], [363, 1225.2, S, 13, 'TEA', 'coffee', '#4f6b55', CREAM, [GREEN, CREAM], { tables: 2 }],
    [423.4, 1226.1, S, 14, 'COFFEE', 'coffee', BROWN, CREAM, [BROWN, CREAM], { tables: 2, blade: 1 }], [445, 1226.1, S, 10.4, 'ICE CREAM', 'cookies', '#d9a7b0', '#5a2f3a', ['#d9a7b0', WHITE], { serif: 1, tables: 1 }], [459.7, 1226.1, S, 12.6, 'PIZZA', 'pizza', RED, WHITE, [RED, WHITE], { blade: 1 }],
    [475.4, 1226.2, S, 12.6, 'ALSO PIZZA', 'pizza', NAVY, WHITE, [NAVY, WHITE], {}], [490.8, 1226.2, S, 12, 'RECORDS', 'store', BLACK, GOLD, null, { blade: 1 }],
    [567, 1227, S, 11.6, 'COFFEE', 'coffee', BLACK, CREAM, [RED, BLACK], { tables: 2 }], [583.4, 1227.1, S, 15, 'WINGS', 'bar', BLACK, GOLD, [GOLD, BLACK], { blade: 1 }], [598.8, 1227, S, 10.4, 'TACOS', 'food', '#c9622f', WHITE, null, { tables: 2 }], [612.6, 1226.9, S, 12.4, 'ARCADE', 'games', '#3b2a5c', '#7fe0d6', [TEAL, '#24625f'], { blade: 1 }], [620.2, 1214, E, 12, 'CHICKEN', 'food', RED, WHITE, [RED, WHITE], {}],
    // Q Street, 10th to 14th.
    [418.4, 1133.9, N, 14, 'BAKERY', 'cookies', '#6b4a34', CREAM, [BROWN, CREAM], { serif: 1, tables: 1 }], [440, 1134, N, 14, 'NOODLES', 'food', BLACK, '#f0c0a0', [BLACK, RED], {}],
    [537.4, 1135.7, N, 13, 'HAIR', 'wear', '#3f4a52', WHITE, null, {}], [570, 1135.8, N, 13, 'BURRITOS', 'food', GREEN, WHITE, [GREEN, WHITE], { tables: 1 }], [586, 1136, N, 13, 'COPIES', 'store', NAVY, WHITE, null, {}], [604, 1136, N, 15, 'GYM', 'wear', BLACK, '#e8e04a', null, {}],
    // The row on the corner of 16th Street, and the shops beyond it.
    [920, 1155.9, N, 9.4, 'PIZZA', 'pizza', RED, WHITE, [RED, WHITE], {}], [937.4, 1156.3, N, 9, 'COOKIES', 'cookies', '#51407a', '#f3e6c0', ['#51407a', '#3d305e'], {}], [946.8, 1156.4, N, 9, 'HAIR', 'wear', '#3f4a52', WHITE, [BLACK, '#3a3c3e'], {}], [956.4, 1156.4, N, 9, 'TACOS', 'food', '#c9622f', WHITE, [BLACK, '#3a3c3e'], {}], [973, 1156.2, N, 7, 'NAILS', 'wear', '#b0668a', WHITE, [BLACK, '#3a3c3e'], {}],
    [957.3, 1228.7, S, 20, 'MARKET', 'store', '#3f5a33', WHITE, [GREEN, CREAM], {}], [984, 1216.7, S, 7, 'GRILL', 'bar', BLACK, GOLD, null, {}], [1052.6, 1180.1, S, 13, 'CAFÉ', 'coffee', '#7a5a2c', CREAM, ['#7a5a2c', CREAM], {}],
    [1190, 1146, W, 13, 'BIKES', 'games', '#2e5f8a', WHITE, null, {}],
  ];
  // Boards alone: [x, y, dir, height of its middle, width, tall, name, board, ink, serif].
  const BOARDS = [
    [119.4, 1224.4, S, 4.2, 5, 0.8, 'BANK', '#24508c', WHITE], [126.8, 1212, E, 4.2, 5, 0.8, 'BANK', '#24508c', WHITE], [655.4, 1137.8, N, 3.55, 4.6, 0.95, 'BANK', '#2b2422', CREAM, 1], [651.5, 1143, W, 3.55, 4.6, 0.95, 'BANK', '#2b2422', CREAM, 1],
    [922, 1214.5, S, 3.95, 5.4, 0.8, 'BANK', '#7d1f26', GOLD, 1], [914.3, 1208.8, W, 3.95, 4.6, 0.8, 'BANK', '#7d1f26', GOLD, 1], [1022.3, 1219, W, 7.4, 8, 0.9, 'CREDIT UNION', '#33302c', WHITE],
    [283.9, 1200, W, 13.6, 5.4, 1.2, 'HOTEL', '#26333c', WHITE], [600.8, 1106.1, S, 3.95, 6.4, 0.9, 'BURGERS', RED, WHITE], [593.1, 1087, W, 3.95, 6, 0.9, 'BURGERS', RED, WHITE], [566, 1101.5, S, 3.7, 5.4, 0.8, 'STARTUP', '#2d3f5c', WHITE], [82, 1262.6, N, 5, 7, 0.9, 'BALLROOM', '#4a4336', CREAM, 1],
  ];
  // What people call these places when they say where something happened.
  const CALLED = {
    "Arby's": 'the sandwich place', "Wendy's": 'the burger place', 'Nebraska Bank of Commerce': 'the bank on 14th', 'City Bank & Trust Co.': 'the bank', 'Wells Fargo': 'the bank on 16th', Chase: 'the bank', 'Embassy Suites Lincoln': 'the hotel', 'Zoo Bar': 'the bar on 14th', "Honest Abe's Burgers & Freedom": 'the burger place', 'Safaa Middle Eastern Restaurant': 'the café', 'The Bar': 'the grill',
    'Sideshow Spirits': 'the market', 'U-Stop': 'the gas station', 'Cornhusker Shoppes': 'the cookie place', 'University of Nebraska Federal Credit Union': 'the credit union', 'National Research Corporation': 'the offices on Q Street', 'League of Human Dignity': 'the offices on P Street', 'Typewriter Co': 'P Street', Atmosphere: 'the flats on P Street', 'The Foundry': 'the arcade', 'Grand Manse': 'the ballroom', 'Larson Building': 'the garage on Q Street', 'Parkhaus Tower Condominium': 'the garage on Q Street', 'Que Place Garage': 'the garage on 11th', 'Market Place Garage': 'the garage on 10th',
    'Twelfth and Que Condominium': 'the bakery', '1202 P Street Condominium': 'the coffee place', '200 & 216 North 11th Street Condominium': 'the book shop', '1100 Place Condominium': 'the fan shop', 'National Arbor Day Condominium': 'the tea shop', 'Historic Fraternal Order of Eagles #147 Building': 'the bakery', 'University Towers Condominium': 'the tower on P Street', 'W.C. Shinn Lofts Condominium': 'the lofts on P Street', 'Lied Place Condominium': 'the tower on Q Street', 'Georgian Place Condominium': 'the flats on P Street',
    'Academy Lincoln 1': 'the flats on Q Street', 'Academy Lincoln 2': 'the flats on Q Street', 'Academy Lincoln 3': 'the flats on Q Street', 'Academy Lincoln 4': 'the flats on Q Street', 'Aspen Parking Garage': 'the garage on P Street',
  };
  // Downtown the paving runs from the shops to the kerb, with trees in square wells: [x from, x to, y from, y to, y of the trees].
  const WALKS = [[283, 377, 1225, 1239, 1235], [406.4, 500, 1226, 1239, 1235], [527, 620.4, 1227, 1239.6, 1235.6], [284, 377, 1124, 1132, 1127.4], [406, 500, 1124, 1134, 1127.8], [527.4, 621, 1126, 1136, 1129.4]], STREET_TREES = ['linden', 'elm', 'locust', 'oak'];

  SC.area({
    map: 'city',
    change(map, t) {
      for (const b of map.buildings) if (CALLED[b.n]) b.called = CALLED[b.n];
      WALKS.forEach(([x0, x1, y0, y1, y], i) => {
        const wells = []; for (let x = x0 + 7; x < x1 - 5; x += 13.4) wells.push(Math.round(x)); const cy = Math.round(y), flat = (a, b, c, d) => t.ground('paved', [[a, b], [c, b], [c, d], [a, d]]);
        t.noTrees(x0 - 2, i < 3 ? y0 + 3 : y0 - 2, x1 + 2, i < 3 ? y1 + 1 : y1 - 1); flat(x0, y0, x1, cy - 1); flat(x0, cy + 1, x1, y1); let from = x0; for (const [j, x] of wells.entries()) { if (Math.abs(x - 555.5) < 5 && i > 2) continue; flat(from, cy - 1, x - 1, cy + 1); from = x + 1; t.ground('mulch', [[x - 1, cy - 1], [x + 1, cy - 1], [x + 1, cy + 1], [x - 1, cy + 1]]); t.tree(x + 0.1, cy + 0.1, STREET_TREES[(i + j) % 4], 2.5 + ((j * 7) % 4) * 0.25, 6.6 + ((j * 5) % 5) * 0.4); } flat(from, cy - 1, x1, cy + 1);
      });
      SC.oldRestaurant.change(map, t);
    },
    looks() {
      const F = SC.FACADES, P = SC.WALL, front = (col) => ({ ...F.tanfront, map: col, wall: P.smooth(col, 0), draw(c) { P.rect(c, P.shade(col, 0.84), 0, 40, 256, 6); P.win(c, 18, 70, 220, 172, { c: 3, r: 1, frame: '#23262a', glass: ['#5d7480', '#2c3d47', '#151f26'] }); } }), at = (x, y) => SC.LOOKS_AT.city.find((q) => q[0] === x && q[1] === y)[2];
      Object.assign(F, { q_cream: front('#ddd2b8'), q_stripmall: { ...F.plainwall, map: '#b9b8b3', wall: P.smooth('#b9b8b3', 0) }, q_wood: { map: '#6d4f3a', bay: 5, floor: 4, wall: P.ribbed('#6d4f3a'), draw(c) { P.win(c, 40, 70, 176, 150, { c: 3, r: 1, frame: '#2b241e', glass: ['#5d7480', '#2c3d47', '#151f26'] }); } } });
      Object.assign(at(714, 1153), { k: 'q_cream', h: 3.5, rc: '#c3c6c6' }); Object.assign(at(946, 1166), { k: 'q_stripmall', h: 4.9, trim: '#8b8b88' }); Object.assign(at(1052, 1161), { k: 'q_wood', h: 3.6, roof: 'hip', rc: '#4f4339', loose: true });
      SC.oldRestaurant.looks(at);
    },
    build(k) {
      const sheet = makeSheet(k), { map, land } = k, foot = (x, y, dir) => { const px = x - Math.cos(dir) * 1.5, py = y - Math.sin(dir) * 1.5, b = map.buildings.find((q) => { let on = false; const r = q.o; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > py !== r[j][1] > py && px < ((r[j][0] - r[i][0]) * (py - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on; }); return b ? SC.standsAt(k, b) : land.height(x, y); };
      for (const q of SHOPS) shop(k, sheet, foot(q[0], q[1], q[2]), ...q); for (const q of BOARDS) board(k, sheet, foot(q[0], q[1], q[2]), ...q);
      corners(k, sheet, foot); SC.oldRestaurant.build(k, sheet, foot); sheet.done();
    },
  });

  // One picture for every sign and window. print puts a cell on the wall: a out from the wall at x, y, b along it (left as you look at it), c its middle above `base`.
  function makeSheet({ G, scene }) {
    const WIDE = 1024, cells = new Map(), p = [], n = [], u = [];
    const cell = (name, w, h, paint) => { if (!cells.has(name)) cells.set(name, { x: 0, y: 0, w: Math.min(w, WIDE - 4), h, paint }); return cells.get(name); };
    // Rows of cells, tallest first, so little is wasted. Gives the height that takes.
    const pack = () => { let x = 0, y = 0, tall = 0; for (const c of [...cells.values()].sort((a, b) => b.h - a.h || b.w - a.w)) { if (x + c.w + 4 > WIDE) { x = 0; y += tall + 4; tall = 0; } c.x = x + 2; c.y = y + 2; x += c.w + 4; tall = Math.max(tall, c.h); } return y + tall + 4 > 1024 ? 2048 : 1024; };
    const sheet = {
      cell,
      quad(name, q, m, flip) { const c = cells.get(name), l = flip ? 1 : 0; for (const [i, a, b] of [[0, l, 0], [3, l, 1], [2, 1 - l, 1], [0, l, 0], [2, 1 - l, 1], [1, 1 - l, 0]]) { p.push(...q[i]); n.push(...m); u.push([c, a, b]); } },
      print(name, X, Y, dir, base, a, b, c, w, h, flip) { const co = Math.cos(dir), si = Math.sin(dir), P = (s, t) => { const z = b - s * w * 0.5; return [X + a * co - z * si, base + c + t * h * 0.5, Y + a * si + z * co]; }; sheet.quad(name, [P(-1, 1), P(1, 1), P(1, -1), P(-1, -1)], [co, 0, si], flip); },
      sign(text, w, h, bg, ink, serif) { const name = [text, bg, ink, (w / h).toFixed(1)].join(); cell(name, Math.round((52 * w) / h), 52, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = ink; c.globalAlpha = 0.5; c.lineWidth = 1.5; c.strokeRect(4, 4, W - 8, H - 8); c.globalAlpha = 1; c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${serif ? 700 : 800} ${Math.round(H * 0.6)}px ${serif ? SERIF : SANS}`; c.fillText(text, W / 2, H * 0.55, W * 0.88); }); return name; },
      done() {
        const tall = pack(), uv = u.flatMap(([c, a, b]) => [(c.x + 0.5 + a * (c.w - 1)) / WIDE, 1 - (c.y + 0.5 + b * (c.h - 1)) / tall]), g = new G.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2]]) g.setAttribute(k, new G.Float32BufferAttribute(a, s));
        const t = SC.canvasTexture(WIDE, tall, (c) => { for (const q of cells.values()) { c.save(); c.translate(q.x, q.y); c.beginPath(); c.rect(0, 0, q.w, q.h); c.clip(); q.paint(c, q.w, q.h); c.restore(); } }, false), m = new G.Mesh(g, new G.MeshLambertMaterial({ map: t, emissiveMap: t, emissive: new G.Color(0.3, 0.29, 0.26), side: G.DoubleSide })); m.receiveShadow = true; m.name = 'shop signs'; scene.add(m);
      },
    };
    for (const kind of Object.keys(ROOMS)) cell('in ' + kind, 250, 122, (c, w, h) => room(c, w, h, ROOMS[kind])); cell('door', 60, 122, door);
    return sheet;
  }

  // Shop windows as seen from the street in daytime: a lit room behind glass.
  const box = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); }, GOODS = ['#b5493c', '#d8a53c', '#4f7f9c', '#6f8f4e', '#e2dccb', '#7a5a8c', '#c97b3a'];
  const shelves = (c, w, r, x0, x1, rows, cols = GOODS) => { for (let j = 0; j < rows; j++) { const y = 34 + j * 20; for (let x = x0; x < x1 - 3;) { const q = 3 + r() * 5; box(c, cols[(r() * cols.length) | 0], x, y + 4 + r() * 5, q, 14); x += q + 1; } box(c, '#6b563f', x0, y + 17, x1 - x0, 3); } };
  const counter = (c, w, h, col, top) => { box(c, col, w * 0.12, h * 0.66, w * 0.76, h * 0.34); box(c, top, w * 0.1, h * 0.63, w * 0.8, 5); }, menu = (c, r, w) => { for (let i = 0; i < 4; i++) { const x = w * (0.16 + i * 0.18); box(c, '#1f2122', x, 26, w * 0.15, 24); for (let j = 0; j < 5; j++) box(c, 'rgba(240,236,220,.7)', x + 3, 30 + j * 4, w * (0.05 + r() * 0.07), 1.4); } };
  const ROOMS = {
    food(c, w, h, r) { menu(c, r, w); counter(c, w, h, '#7d5b3e', '#d9d2c2'); for (let i = 0; i < 3; i++) box(c, '#b5493c', w * (0.25 + i * 0.22), h * 0.56, 9, 8); }, coffee(c, w, h, r) { menu(c, r, w); counter(c, w, h, '#5d4332', '#c9b48e'); box(c, '#a9adae', w * 0.6, h * 0.46, 34, 21); box(c, '#3a3c3e', w * 0.62, h * 0.52, 26, 8); for (let i = 0; i < 5; i++) box(c, '#f0ece0', w * 0.2 + i * 9, h * 0.58, 6, 6); },
    cookies(c, w, h, r) { shelves(c, w, r, w * 0.1, w * 0.9, 2, ['#b98348', '#8a5a30', '#d9b27a', '#a86f3c', '#6b4226']); counter(c, w, h, '#efe6d6', '#c9b48e'); for (let i = 0; i < 16; i++) { c.fillStyle = i % 3 ? '#a56b38' : '#6b4226'; c.beginPath(); c.ellipse(w * 0.17 + i * w * 0.044, h * 0.8, 5, 3.4, 0, 0, 7); c.fill(); } }, pizza(c, w, h, r) { menu(c, r, w * 0.8); box(c, '#8d9294', w * 0.7, h * 0.24, w * 0.2, h * 0.4); box(c, '#e88a35', w * 0.72, h * 0.4, w * 0.16, 9); counter(c, w, h, '#a3392f', '#e6ddca'); for (let i = 0; i < 6; i++) box(c, '#d8c6a0', w * 0.18, h * 0.6 - i * 4, 30, 3); },
    store(c, w, h, r) { shelves(c, w, r, w * 0.06, w * 0.46, 4); shelves(c, w, r, w * 0.52, w * 0.94, 4); }, bar(c, w, h, r) { box(c, '#3a2a1e', w * 0.08, 24, w * 0.84, h * 0.4); for (let j = 0; j < 2; j++) for (let i = 0; i < 30; i++) box(c, ['#b98a2c', '#7d3f2a', '#6f7f3a', '#d9d4c0'][(r() * 4) | 0], w * 0.1 + i * w * 0.027, 28 + j * 22, 3.4, 15); counter(c, w, h, '#4d3323', '#9a7146'); for (let i = 0; i < 5; i++) box(c, '#2b2422', w * (0.2 + i * 0.15), h * 0.76, 12, 5); },
    wear(c, w, h, r) { for (let j = 0; j < 2; j++) { const x = w * (0.08 + j * 0.5); box(c, '#8d9294', x, 38, w * 0.34, 2); for (let i = 0; i < 11; i++) box(c, ['#a3232c', '#e8e4d8', '#2a2b2d', '#a3232c', '#8d9294'][(r() * 5) | 0], x + 3 + i * w * 0.03, 40, 6, 28 + r() * 8); } for (const x of [0.46, 0.9]) { box(c, '#d8cbb4', w * x, 30, 9, 9); box(c, '#a3232c', w * x - 5, 40, 19, 30); box(c, '#33445f', w * x - 2, 70, 13, 36); } }, games(c, w, h, r) { for (let i = 0; i < 7; i++) { const x = w * (0.06 + i * 0.13); box(c, ['#3b2a5c', '#26406b', '#7d1f3a'][i % 3], x, 38, 24, 66); box(c, ['#7fe0d6', '#e8d85a', '#e87aa0', '#8fd07a'][i % 4], x + 4, 46, 16, 18); box(c, '#17181a', x + 2, 70, 20, 5); } },
  };
  function room(c, w, h, fill) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8c7556'); g.addColorStop(0.5, '#c2a478'); g.addColorStop(1, '#6d5a44'); c.fillStyle = g; c.fillRect(0, 0, w, h); box(c, '#5a4b3a', 0, h * 0.88, w, h * 0.12); box(c, '#4b4035', 0, 0, w, 16); fill(c, w, h, SC.rng(w + fill.name.length * 31));
    for (let i = 0; i < 6; i++) { const x = w * (0.1 + i * 0.16), l = c.createRadialGradient(x, 20, 1, x, 20, 26); l.addColorStop(0, 'rgba(255,232,180,.95)'); l.addColorStop(0.2, 'rgba(255,222,160,.45)'); l.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = l; c.fillRect(x - 26, 0, 52, 48); }
    // The glass: the room is dimmer than the street, and the sky lies across it.
    box(c, 'rgba(18,26,32,.40)', 0, 0, w, h); const k = c.createLinearGradient(0, 0, w * 0.4, h); k.addColorStop(0, 'rgba(170,200,222,.42)'); k.addColorStop(0.36, 'rgba(170,200,222,.10)'); k.addColorStop(0.37, 'rgba(170,200,222,.26)'); k.addColorStop(0.5, 'rgba(170,200,222,.04)'); k.addColorStop(1, 'rgba(20,30,38,.18)'); c.fillStyle = k; c.fillRect(0, 0, w, h);
  }
  function door(c, w, h) { box(c, '#8f7550', 0, 0, w, h); box(c, 'rgba(18,26,32,.55)', 0, 0, w, h); const k = c.createLinearGradient(0, 0, w, h); k.addColorStop(0, 'rgba(170,200,222,.5)'); k.addColorStop(0.5, 'rgba(170,200,222,.06)'); c.fillStyle = k; c.fillRect(0, 0, w, h); box(c, '#a3232c', 15, 40, 30, 13); c.fillStyle = '#fff'; c.font = `800 10px ${SANS}`; c.textAlign = 'center'; c.fillText('OPEN', 30, 50); box(c, 'rgba(244,242,236,.85)', 18, 60, 24, 18); for (let i = 0; i < 4; i++) box(c, '#55585a', 21, 63 + i * 4, 18 - (i % 2) * 5, 1.4); }

  function board(k, sheet, base, x, y, dir, up, w, h, text, bg, ink, serif) { k.add([[k.box(0.2, h + 0.14, w + 0.14), '#2a2b2c', A(0.1, up, 0)]], x, y, dir, base - k.land.height(x, y)); sheet.print(sheet.sign(text, w, h, bg, ink, serif), x, y, dir, base, 0.215, 0, up, w, h); }

  function shop(k, sheet, base, x, y, dir, w, text, kind, bg, ink, awn, { serif, blade, tables = 0, h = 3.3 } = {}) {
    const { box: B, rod, G, land } = k, lift = base - land.height(x, y), F = '#25282b', H = w / 2, on = (parts, l = lift) => k.add(parts, x, y, dir, l), P = [], side = Math.round(x + y) % 2 ? 1 : -1, gap = side * (H - Math.min(2, w * 0.2)), D = 1.15;
    // The front: a low wall, tall panes, a door towards one end.
    P.push([B(0.14, 0.18, w), F, A(0.07, h - 0.02, 0)], [B(0.16, 0.6, w), bg, A(0.08, 0.2, 0)], ...[-1, 1].map((s) => [B(0.2, h + 0.3, 0.3), bg, A(0.1, h / 2 - 0.1, s * (H - 0.15))]), [B(0.24, 0.6, D + 0.1), F, A(0.09, 0.01, gap)]);
    for (const [a, b] of [[-H + 0.3, gap - D / 2], [gap + D / 2, H - 0.3]]) { const L = b - a; if (L < 0.4) continue; const n = Math.max(1, Math.round(L / 4.6)); for (let i = 0; i < n; i++) sheet.print('in ' + kind, x, y, dir, base, 0.08, a + (L * (i + 0.5)) / n, 1.87, L / n, 2.76, i % 2); const m = Math.max(1, Math.round(L / 1.7)); for (let i = 0; i <= m; i++) P.push([B(0.07, h - 0.5, 0.07), F, A(0.1, 0.5 + (h - 0.5) / 2, a + (L * i) / m)]); if (!SC.lite) P.push([B(0.06, 0.06, L), F, A(0.1, 2.56, (a + b) / 2)]); }
    sheet.print('door', x, y, dir, base, 0.12, gap, 1.42, D - 0.08, 2.2); P.push([B(0.1, 0.08, D), F, A(0.13, 2.55, gap)], [B(0.06, 0.5, 0.04), '#c9ccca', A(0.2, 1.15, gap - side * 0.38)]); sheet.print('in ' + kind, x, y, dir, base, 0.12, gap, 2.9, D - 0.08, 0.55);
    // The board over it, with lamps on goose necks where there is no awning in the way.
    const sw = Math.min(w - 0.6, Math.max(3.4, text.length * 0.72 + 1)), sy = h + 0.52; P.push([B(0.14, 0.86, w), bg, A(0.07, sy, 0)], [B(0.2, 0.07, w + 0.1), F, A(0.1, sy + 0.46, 0)], [B(0.2, 0.05, w + 0.1), F, A(0.1, sy - 0.44, 0)]); sheet.print(sheet.sign(text, sw, 0.74, bg, ink, serif), x, y, dir, base, 0.152, 0, sy, sw, 0.74);
    if (!SC.lite) for (const s of [-1, 1]) P.push([B(0.5, 0.03, 0.03), F, A(0.35, sy + 0.62, s * sw * 0.32)], [new G.ConeGeometry(0.13, 0.16, 8), F, A(0.62, sy + 0.55, s * sw * 0.32)]);
    if (awn) {
      const [c1, c2] = awn, name = 'awning' + c1 + c2, a = w - 0.5, out = 1.25, y0 = h - 0.02, y1 = h - 0.62, co = Math.cos(dir), si = Math.sin(dir), at = (o, z, up) => [x + o * co - z * si, base + up, y + o * si + z * co], n = Math.max(1, Math.round(a / 5)), t = 1 / Math.hypot(out, y0 - y1), up = [(y0 - y1) * t * co, out * t, (y0 - y1) * t * si];
      sheet.cell(name, 120, 30, (c, W, Hh) => { for (let i = 0; i < 10; i++) box(c, i % 2 ? c2 : c1, i * W / 10, 0, W / 10 + 1, Hh); }); for (let i = 0; i < n; i++) { const l = a / 2 - (a * i) / n, q = l - a / n; sheet.quad(name, [at(0.12, l, y0), at(0.12, q, y0), at(out, q, y1), at(out, l, y1)], up); sheet.quad(name, [at(out, l, y1), at(out, q, y1), at(out, q, y1 - 0.24), at(out, l, y1 - 0.24)], [co, 0, si]); }
      for (const s of [-1, 1]) P.push([B(1.14, 0.03, 0.03), '#6e7375', A(out / 2, y1 - 0.02, s * a * 0.5)]); P.push([B(0.03, 0.03, a), '#6e7375', A(out - 0.02, y1 - 0.02, 0)]);
    }
    if (blade) { const bh = 2.1, bx = 0.75, z = -side * (H - 0.5), nm = 'blade' + text + bg; sheet.cell(nm, 40, 122, (c, W, Hh) => { box(c, bg, 0, 0, W, Hh); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = Math.min(24, (Hh - 14) / text.length); c.font = `800 ${f * 0.98}px ${SANS}`; [...text].forEach((q, i) => c.fillText(q, W / 2, Hh / 2 + (i - (text.length - 1) / 2) * f)); }); P.push([B(0.7, bh + 0.08, 0.1), F, A(bx, sy + 1.7, z)], [B(0.5, 0.05, 0.05), F, A(0.25, sy + 2.5, z)], [B(0.5, 0.05, 0.05), F, A(0.25, sy + 0.9, z)]); for (const s of [-1, 1]) { const X = x + bx * Math.cos(dir) - (z + s * 0.055) * Math.sin(dir), Y = y + bx * Math.sin(dir) + (z + s * 0.055) * Math.cos(dir); sheet.print(nm, X, Y, dir + s * S, base, 0, 0, sy + 1.7, 0.66, bh); } }
    on(P);
    // Tables against the front, and a chalk board by the door.
    for (let i = 0; i < tables; i++) { const z = -side * (H - 1.6 - i * 2.5), q = [[rod(0.36, 0.36, 0.035, 14), '#d9d6cc', A(0.95, 0.74, z)], [rod(0.03, 0.03, 0.72, 6), F, A(0.95, 0.37, z)], [rod(0.2, 0.22, 0.03, 12), F, A(0.95, 0.03, z)]]; for (const s of [-1, 1]) q.push([B(0.4, 0.04, 0.4), awn ? awn[0] : bg, A(0.95, 0.45, z + s * 0.72)], [B(0.4, 0.42, 0.04), awn ? awn[0] : bg, A(0.95, 0.7, z + s * 0.92)], ...[-0.17, 0.17].flatMap((a) => [-0.17, 0.17].map((b) => [B(0.03, 0.44, 0.03), F, A(0.95 + a, 0.22, z + s * 0.72 + b)]))); on(q, 0); }
    if (tables || blade) { const z = gap - side * 1.5; sheet.cell('chalk', 44, 62, (c, W, Hh) => { box(c, '#7a5a3a', 0, 0, W, Hh); box(c, '#23282a', 3, 3, W - 6, Hh - 6); c.fillStyle = '#efeade'; c.textAlign = 'center'; c.font = `700 11px ${SERIF}`; ['Today', 'only', '(also', 'tmrw)'].forEach((s, i) => c.fillText(s, W / 2, 16 + i * 12)); }); on([[B(0.03, 0.95, 0.62), '#7a5a3a', A(0.78, 0.47, z, 0, 0, 0.17)], [B(0.03, 0.95, 0.62), '#7a5a3a', A(0.5, 0.47, z, 0, 0, -0.17)]], 0); const g = land.height(x, y); sheet.print('chalk', x, y, dir, g, 0.89, z, 0.44, 0.56, 0.8); }
  }

  // The places that stand by themselves.
  function corners(k, sheet, foot) {
    const { G, box: B, rod, ball, land } = k, up = (x, y, dir) => foot(x, y, dir) - land.height(x, y), F = '#25282b', tri = (w, h, d) => { const s = new G.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); return new G.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).rotateY(-S); };
    // Sandwiches: a steep metal roof, a red diamond in the gable, red awnings down both sides, and a sign on a pole.
    { const x = 714.5, y = 1137.35, l = up(x, y, N), b = foot(x, y, N); k.add([[B(0.1, 1.15, 1.15), RED, A(0.08, 5.2, 0, S / 2 * 1)], [B(0.14, 0.8, 0.8), '#33434c', A(0.09, 5.2, 0, S / 2)], [B(0.35, 0.22, 11.2), RED, A(0.1, 3.42, 0)]], x, y, N, l); sheet.print(sheet.sign('SANDWICHES', 6.6, 0.8, CREAM, RED, 1), x, y, N, b, 0.3, 0, 3.94, 6.6, 0.8); k.add([[B(0.2, 0.9, 6.7), RED, A(0.18, 3.94, 0)]], x, y, N, l);
      for (const [X, d] of [[709, W], [719.9, E]]) for (const Y of [1141.4, 1147, 1152.6]) { const e = foot(X, Y, d) - land.height(X, Y); k.add([[B(1.1, 0.06, 3.6), RED, A(0.55, 2.75, 0, 0, 0, -0.5)], [B(0.04, 0.22, 3.6), '#8a1c24', A(1.04, 2.4, 0)]], X, Y, d, e); }
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.add([[B(7.9, 0.05, 0.05), '#dfe2e1', A(s * 3.02, 6.27, 0, 0, 0, -s * 0.7045)]], 714.4, 1140 + i * 3.4, 0, l);
      const px = 722.6, py = 1137.4; k.add([[rod(0.16, 0.18, 7, 10), '#8f9497', A(-0.9, 3.5, 0)], [rod(0.16, 0.18, 7, 10), '#8f9497', A(0.9, 3.5, 0)], [B(3.6, 1.7, 0.4), RED, A(0, 7, 0)], [B(3, 0.8, 0.3), '#e6e3da', A(0, 5.5, 0)]], px, py); const g = land.height(px, py); for (const d of [N, S]) { sheet.print(sheet.sign('SANDWICHES', 3.4, 1.5, RED, WHITE), px, py, d, g, 0.21, 0, 7, 3.4, 1.5); sheet.print(sheet.sign('2 FOR 1', 2.9, 0.7, '#e6e3da', BLACK), px, py, d, g, 0.16, 0, 5.5, 2.9, 0.7); } }
    // The long row: two gabled bays with their own doors, and the shop in each.
    for (const [x, w, text, bg, ink] of [[928.75, 7.3, 'PHONES', '#26262a', WHITE], [965.35, 7.3, 'STORE', RED, WHITE]]) { const y = 1155.1, b = foot(x, y, N), l = b - land.height(x, y); shop(k, sheet, b, x, y, N, w - 0.6, text, 'store', bg, ink, null, { h: 2.9 }); k.add([[tri(w + 0.8, 2, 0.5), '#8d8c88', A(0.2, 4.55, 0)], [B(0.7, 0.16, 4.7), '#6f6e6b', A(0.25, 5.62, 2.05, 0.46)], [B(0.7, 0.16, 4.7), '#6f6e6b', A(0.25, 5.62, -2.05, -0.46)], [B(0.3, 0.75, w), '#8d8c88', A(0.08, 4.3, 0)]], x, y, N, l); }
    // The bank on 14th Street: a clock on the corner, and a night drop.
    { const x = 651.7, y = 1139.4, l = up(x, y, W); k.add([[B(0.3, 1.1, 1.1), '#2b2422', A(0.4, 2.3, 0)], [rod(0.45, 0.45, 0.06, 20), WHITE, A(0.57, 2.3, 0, 0, 0, S)], [B(0.03, 0.34, 0.05), BLACK, A(0.62, 2.44, 0)], [B(0.03, 0.05, 0.26), BLACK, A(0.62, 2.3, -0.11)], [B(0.3, 0.9, 0.7), '#8f9497', A(0.1, 1.2, 1.6)], [B(0.34, 0.12, 0.5), F, A(0.12, 1.3, 1.6)]], x, y, W, l); }
    // The gas station: the shop's door and the price board.
    { const x = 1052.6, y = 1153.6, b = foot(x, y, N); shop(k, sheet, b, x, y, N, 12, 'GAS & SNACKS', 'store', '#8f2028', WHITE, null, { h: 2.7 }); const px = 1062.4, py = 1137.4, g = land.height(px, py); k.add([[B(0.24, 5, 0.24), '#8f9497', A(-1, 2.5, 0)], [B(0.24, 5, 0.24), '#8f9497', A(1, 2.5, 0)], [B(2.7, 1, 0.34), '#8f2028', A(0, 4.7, 0)], [B(2.5, 1.7, 0.28), '#e9e7e0', A(0, 3.3, 0)]], px, py); for (const d of [N, S]) { sheet.print(sheet.sign('GAS', 2.5, 0.9, '#8f2028', WHITE), px, py, d, g, 0.18, 0, 4.7, 2.5, 0.9); sheet.print(sheet.sign('3.09', 2.3, 0.76, '#17181a', '#ff5a3a'), px, py, d, g, 0.15, 0, 3.72, 2.3, 0.76); sheet.print(sheet.sign('CLEAN-ISH', 2.3, 0.6, '#e9e7e0', NAVY), px, py, d, g, 0.15, 0, 2.86, 2.3, 0.6); } }
  }
})((globalThis.SC = globalThis.SC || {}));
