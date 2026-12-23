// The fronts of the older halls in the middle of campus, set right from street views: Louise Pound's two porticos and brick piers, Avery's twin doorways,
// Bessey's rows of small windows, Canfield's half-blind sashes, the west bay of the union, and the brown brick of Richards, Brace and Architecture. Metres, x east, y south.
(function (SC) {
  'use strict';
  const STONE = '#c9bda6', PALE = '#d8cdb8', DIM = '#a4977f', PI = Math.PI;
  // Louise Pound: the west portico is eleven bays long with the door in the middle one; the south porch has six stouter columns, the door between the fourth and fifth.
  const LONG = Array.from({ length: 12 }, (_, i) => 881.1 + i * 3.4), wallX = (y) => 417.8 - (y - 861.8) * 0.0079, PORCH = [419.35, 422.65, 425.95, 429.25, 432.55, 435.85];
  // The brick piers of its covered walk on the east side, and Avery's bays from north to south: end wing, doorway, five windows, doorway, end wing.
  const PIERS = Array.from({ length: 10 }, (_, i) => [471.3 - i * 0.011, 881.4 + i * 3.656]), AVERY = [685.3, 697.9, 702.9, 721.3, 726.3, 738.7], AX = 370.2;
  const RACKS = [[409.6, 893.6, 0], [409.6, 906, 0], [645.4, 911.5, 0], [645.4, 917.5, 0], [623.4, 886.6, 0], [623.4, 891.8, 0]];

  function change(map, t) {
    t.solidLine([415.9, 881.6], [415.9, 894.4], 0.8); t.solidLine([415.8, 905.2], [415.8, 918], 0.8); t.noTrees(411.5, 879, 418, 921); t.noThings(414, 879, 418, 921);
    for (const x of PORCH) t.solid(x, 940.9, 0.72); t.noTrees(417, 938, 440, 945); t.noThings(417, 938, 439, 944);
    // Low junipers in mulch either side of the walk to the west portico.
    for (const [y0, y1] of [[882, 895.2], [904.4, 917.6]]) { t.ground('mulch', [[411.8, y0], [414.4, y0], [414.4, y1], [411.8, y1]]); t.fillBed(412.2, y0 + 0.4, 414.2, y1 - 0.4, 'juniper', 0.85, 0.7, 1.3); }
    // The walk up to the door is crossed by narrow bands of brick.
    for (let x = 396; x < 413; x += 4) t.ground('bricks', [[x, 898.1], [x + 0.45, 898.1], [x + 0.45, 901.1], [x, 901.1]]);
    (map.moreRacks = map.moreRacks || []).push(...RACKS);
  }

  function looks() {
    const W = SC.WALL, F = SC.FACADES, P = SC.punched, L = SC.LOOKS_MORE, front = (w, h, wall, paint, map) => SC.coreFront(w, h, wall, paint, map, true);
    const RED = '#8f5240', reds = W.brick(RED, '#a28476'), BROWN = '#6d4335', browns = W.brick(BROWN, '#8a6d61'), DARK = { frame: '#38302b', glass: ['#5a686f', '#2f3b42', '#1b2328'] }, HAM = { frame: '#3b3833', glass: ['#87959b', '#556067', '#363f44'] }, WHITE = { frame: '#dcd8cc', glass: ['#61757f', '#34454f', '#1f2b33'] };
    // A window with a stone sill and a flat stone head with a keystone in it.
    const sash = (R, win, x, y, w, h, n, m, o) => { R(DIM, x - w / 2 - 0.14, y - 0.2, w + 0.28, 0.05); R(STONE, x - w / 2 - 0.14, y - 0.16, w + 0.28, 0.16); win(x - w / 2, y, w, h, n, m, o); }, key = (R, x, y, w) => { R(STONE, x - w / 2 - 0.22, y, w + 0.44, 0.34); R(PALE, x - 0.16, y - 0.03, 0.32, 0.5); };
    Object.assign(F, {
      // Hamilton and Manter in weathered concrete: the blank tower with one tall slot of windows over an open foot, the framed end wall, the glass and pebbled foot, and ribbon windows over brick.
      coremore_hamtower: front(23.1, 34.2, W.smooth('#b3ab9c', 0), ({ R, win }) => {
        const F2 = '#c9c3b6'; for (let i = 1; i < 9; i++) R('#a19989', i * 2.57, 6.4, 0.06, 27.8); for (let y = 11; y < 34; y += 5.5) R('#a89f90', 0, y, 23.1, 0.06);
        for (const x of [0, 9.3, 12.9, 22.3]) R(F2, x, 0, 0.8, 34.2); R(F2, 0, 33.4, 23.1, 0.8); R('#5b564d', 10.1, 6.6, 2.8, 26.8); win(10.15, 6.7, 1.2, 26.6, 1, 8, HAM); win(11.65, 6.7, 1.2, 26.6, 1, 8, HAM); R(F2, 11.35, 6.6, 0.3, 26.8);
        R(F2, 0, 5.3, 23.1, 1.1); R('#8c8475', 0, 5.2, 23.1, 0.12); for (const [x, w] of [[0.8, 8.5], [10.1, 2.8], [13.7, 8.6]]) { R('#3a3d3d', x, 1, w, 4.2); win(x + 0.1, 1.2, w * (x > 13 ? 0.45 : 0.98) - 0.2, 3.9, x > 10 && x < 11 ? 1 : 3, 1, HAM); R('#6b665b', x, 1.95, w, 0.05); } R(F2, 0, 0, 23.1, 1.15); R('#aaa292', 0, 1.1, 23.1, 0.05);
      }, '#b3ab9c'),
      coremore_hamend: front(8, 28.6, W.smooth('#aba294', 0), ({ c, R }) => {
        const r = SC.rng(5); for (let i = 0; i < 1500; i++) R(i % 2 ? 'rgba(88,78,66,.3)' : 'rgba(226,216,198,.28)', r() * 8, r() * 28.6, 0.09, 0.09); for (let i = 1; i < 4; i++) R('#958c7d', i * 2, 0, 0.05, 28.6); for (let y = 5.6; y < 28; y += 5.6) R('#978e7f', 0, y, 8, 0.06);
        R('#cbc5b8', 0, 0, 0.6, 28.6); R('#cbc5b8', 7.4, 0, 0.6, 28.6); R('#cbc5b8', 0, 27.8, 8, 0.8); R('#cbc5b8', 0, 0, 8, 1.3); { const g = c.createLinearGradient(0, 27.3, 0, 28.6); g.addColorStop(0, 'rgba(58,50,42,.5)'); g.addColorStop(1, 'rgba(58,50,42,0)'); c.fillStyle = g; c.fillRect(0.6, 27.3, 6.8, 1.3); }
      }, '#aba294'),
      coremore_hamfoot: { map: '#b9b1a2', bay: 3, floor: 5.2, wall: W.smooth('#b9b1a2', 0), draw(c) { W.rect(c, '#9d9485', 40, 60, 176, 190); W.win(c, 58, 66, 140, 150, { c: 1, r: 1, frame: '#33302c', glass: HAM.glass }); W.rect(c, '#cbc5b8', 0, 0, 40, 256); W.rect(c, '#8d8577', 216, 0, 6, 256); W.rect(c, '#cbc5b8', 222, 0, 34, 256); W.rect(c, '#cbc5b8', 0, 0, 256, 48); W.rect(c, '#8d8577', 0, 47, 256, 5); } },
      coremore_hamrib: { map: '#c4beb1', bay: 3, floor: 3.5, wall: W.smooth('#c4beb1', 0), draw(c) { W.win(c, 92, 0, 72, 172, { edge: 3, frame: '#33302c', glass: HAM.glass }); W.rect(c, '#857d6f', 92, 172, 72, 84); W.rect(c, '#9b9485', 80, 0, 12, 256); W.rect(c, '#dcd7ca', 164, 0, 12, 256); } },
      coremore_manter: { map: '#a08a74', bay: 6, floor: 4.5, wall: W.brick('#8a4f3c', '#a1705d'), draw(c) { W.rect(c, '#b9b0a0', 0, 0, 256, 92); W.rect(c, '#99907f', 0, 88, 256, 4); W.win(c, 0, 92, 256, 66, { c: 5, r: 1, frame: '#33291f', glass: HAM.glass }); W.rect(c, '#b9b0a0', 0, 0, 24, 256); W.rect(c, '#8f8676', 24, 0, 4, 256); } },
      // Bessey's low annex: three windows filled in with paler brick, a stone foot and a stone course under a brick parapet.
      coremore_annex: front(10.3, 6.4, W.brick('#91573f', '#a88a74'), ({ R }) => {
        R('#bfb39b', 0, 0, 10.3, 1.7); R('#a2977f', 0, 1.66, 10.3, 0.07); for (const y of [0.55, 1.12]) R('#a99d86', 0, y, 10.3, 0.03); R('#8d8f88', 7.6, 0.95, 1.4, 0.55); for (let y = 1; y < 1.5; y += 0.12) R('#4b4d48', 7.65, y, 1.3, 0.05);
        for (const x of [2.15, 5.15, 8.15]) { R('#643c2c', x - 0.72, 1.75, 1.44, 2.55); R('#8f6a5a', x - 0.68, 1.75, 1.36, 2.5); for (let q = 0; q < 9; q++) R('#a98f80', x - 0.66 + q * 0.15, 1.75, 0.018, 2.5); for (let y = 1.85; y < 4.2; y += 0.12) R('#a98f80', x - 0.68, y, 1.36, 0.018); }
        R('#bfb39b', 0, 4.95, 10.3, 0.5); R('#7d725f', 0, 5.36, 10.3, 0.12);
      }, '#91573f'),
      coremore_annexside: front(3.4, 6.4, W.brick('#91573f', '#a88a74'), ({ R }) => { R('#bfb39b', 0, 0, 3.4, 1.7); R('#a2977f', 0, 1.66, 3.4, 0.07); R('#643c2c', 0.98, 1.75, 1.44, 2.55); R('#8f6a5a', 1.02, 1.75, 1.36, 2.5); R('#bfb39b', 0, 4.95, 3.4, 0.5); R('#7d725f', 0, 5.36, 3.4, 0.12); }, '#8a7a6c'),
      coremore_brick: { map: RED, bay: 6, floor: 6, wall: reds, draw() {} }, coremore_brown: { map: BROWN, bay: 6, floor: 6, wall: browns, draw() {} },
      // Small blocks under a cornice.
      coremore_dentil: { map: STONE, bay: 1.2, floor: 0.4, wall: W.smooth(STONE, 0), draw(c) { for (let i = 0; i < 4; i++) { W.rect(c, '#6f6554', i * 64 + 36, 40, 28, 216); W.rect(c, '#ded4c0', i * 64, 40, 5, 216); } W.rect(c, '#7d725f', 0, 0, 256, 40); } },
      coremore_west: front(3.4, 13.4, reds, ({ R, win }) => {
        R(STONE, 0, 0, 3.4, 1.1); R(DIM, 0, 1.06, 3.4, 0.06); R('rgba(38,20,14,.22)', 0, 1.1, 3.4, 12.3);
        for (const [y, h] of [[1.8, 2.9], [6, 2.7], [10, 2.3]]) sash(R, win, 1.7, y, 1.7, h, 3, 4, DARK); key(R, 1.7, 4.7, 1.7); R('#b9ad96', 0.85, 5.1, 1.7, 0.6);
      }, RED),
      coremore_porch: front(18.1, 12.6, reds, ({ R, win }) => {
        R(STONE, 0, 0, 18.1, 1); R(DIM, 0, 0.96, 18.1, 0.06); R('rgba(38,20,14,.3)', 0, 1, 18.1, 11.6);
        for (const x of [4, 7.3, 13.9, 17]) { const w = x > 16 ? 1.3 : 1.7; sash(R, win, x, 1.7, w, 2.6, 2, 3, DARK); key(R, x, 4.3, w); sash(R, win, x, 5.9, w, 2.6, 2, 3, DARK); sash(R, win, x, 9.8, w, 2.1, 2, 2, DARK); }
        // The doorway: a stone frame under a cornice on brackets, a grille over the doors, and a framed window above.
        R(PALE, 9.05, 0, 3.1, 4.9); R(DIM, 9.4, 0, 2.4, 3.95); R('#2b211b', 9.5, 0, 2.2, 3.85); R('#75553c', 9.56, 0, 1, 2.75); R('#75553c', 10.64, 0, 1, 2.75); for (const x of [9.74, 10.82]) for (const y of [0.3, 1.5]) { R('#5c412d', x, y, 0.64, 1); R('#86654a', x, y, 0.64, 0.06); } for (let i = 0; i < 9; i++) R('#6d6252', 9.62 + i * 0.235, 2.9, 0.05, 0.85); R('#6d6252', 9.56, 3.3, 2.08, 0.05);
        R(PALE, 9.4, 5.2, 2.4, 3.9); sash(R, win, 10.6, 5.7, 1.5, 2.7, 2, 3, DARK); sash(R, win, 10.6, 9.8, 1.7, 2.1, 2, 2, DARK);
      }, RED),
      // Avery: brick wings with white sashes, tall doorways in stone, and five window bays between half columns.
      coremore_averyend: front(4.2, 15.2, reds, ({ R, win }) => { R(STONE, 0, 0, 4.2, 2.3); R(PALE, 0, 2.2, 4.2, 0.2); for (const x of [1.35, 2.85]) win(x - 0.45, 0.8, 0.9, 0.8, 1, 1, DARK); for (const [y, h] of [[3.1, 2.7], [6.8, 2.6], [10.2, 1.9]]) { sash(R, win, 2.1, y, 2, h, 4, 4, WHITE); if (y < 10) key(R, 2.1, y + h, 2); } }, RED),
      coremore_averydoor: front(5, 15.2, reds, ({ R, win }) => {
        R(STONE, 0, 0, 5, 2.3); R(PALE, 0.62, 0, 3.76, 11.9); R(DIM, 0.62, 0, 0.05, 11.9); R(DIM, 4.33, 0, 0.05, 11.9); R(DIM, 1.18, 0, 2.64, 3.5); R('#241f1c', 1.3, 0, 2.4, 3.38); R('#8f8570', 0.62, 4.3, 3.76, 0.09); R('#e2d8c5', 0.62, 4.39, 3.76, 0.3);
        R(DIM, 1.45, 4.95, 2.1, 6.35); win(1.55, 5.05, 1.9, 2.75, 2, 3, DARK); R('#4b443c', 1.55, 7.8, 1.9, 0.7); win(1.55, 8.5, 1.9, 2.7, 2, 3, DARK);
      }, RED),
      coremore_averymid: front(3.68, 15.2, reds, ({ R, win }) => { R(STONE, 0, 0, 3.68, 2.3); R(PALE, 0, 2.2, 3.68, 0.2); for (const x of [1.15, 2.53]) win(x - 0.42, 0.8, 0.84, 0.8, 1, 1, DARK); for (const [y, h] of [[3.1, 2.7], [6.8, 2.6], [10.2, 1.7]]) sash(R, win, 1.84, y, 1.9, h, 4, 4, WHITE); }, RED),
      // Bessey: three rows of small dark windows close together in orange-brown brick.
      coremore_bessey: P('#91573f', 3.2, 4.2, { m: '#a88a74', w: 1.3, h: 2, y: 1, c: 2, r: 2, frame: '#2f2b29', glass: DARK.glass, trim: '#bfb39b' }),
      coremore_besseytop: P('#91573f', 3.2, 2, { m: '#a88a74', blank: true }),
      // Canfield North: wide windows whose upper half is a blank blue-grey panel.
      coremore_canfield: front(3.6, 5, W.brick('#8d6150', '#ab8c7d'), ({ R, win }) => { R(STONE, 0.58, 0.92, 2.44, 0.18); win(0.7, 1.1, 2.2, 1.45, 2, 1, { frame: '#3a322c', glass: ['#66757c', '#38444b', '#20292e'], bar: 0.08 }); R('#3a322c', 0.7, 2.5, 2.2, 1.5); for (const x of [0.79, 1.84]) { R('#7c8990', x, 2.6, 0.97, 1.31); R('#8a979d', x, 3.55, 0.97, 0.36); } R(STONE, 1.64, 4, 0.32, 0.42); R('#876353', 0.6, 4, 1.04, 0.32); R('#876353', 1.96, 4, 1.04, 0.32); }, '#8d6150'),
      // The west side of the union: big square windows in white grids below, tall slots above, a thin stone band near the top.
      coremore_union: front(7.06, 9, W.brick('#84473a', '#9f7e6f'), ({ R, win }) => { R('#a99d88', 0, 0, 7.06, 0.35); R(STONE, 1.86, 0.82, 3.34, 0.18); win(2, 1, 3.06, 2.9, 4, 4, { frame: '#e4e2da', glass: ['#64808d', '#354a56', '#202e37'], bar: 0.08 }); for (const x of [0.75, 2.55, 4.05, 5.85]) { R('#6d3a2f', x - 0.05, 5, 0.65, 2.6); win(x, 5.05, 0.55, 2.5, 1, 3, { frame: '#e4e2da', glass: ['#64808d', '#354a56', '#202e37'] }); } R(STONE, 0, 8.05, 7.06, 0.22); R(DIM, 0, 8.02, 7.06, 0.04); }, '#84473a'),
      // Richards: two tall storeys, square windows with maroon bars below and arched ones above.
      coremore_rich: P(BROWN, 4.6, 6, { m: '#8a6d61', w: 2.1, h: 3.2, y: 1.4, c: 2, r: 2, frame: '#6a3a34', glass: ['#a9aca4', '#6c7370', '#343c3f'], trim: '#94796a' }), coremore_richtop: P(BROWN, 4.6, 5.6, { m: '#8a6d61', w: 2.1, h: 3.5, y: 0.8, arch: true, c: 2, r: 3, frame: '#6a3a34', glass: ['#b4b5ac', '#7d8380', '#3b4447'], trim: '#94796a' }),
      // Brace: tan-brown brick over a ground floor cut into deep courses.
      coremore_brace: P('#8b7360', 3.1, 4.3, { m: '#a4917f', w: 1.3, h: 2.2, y: 1, c: 1, r: 2, frame: '#2f2b26', trim: '#b9ab92' }),
      coremore_bracefoot: { map: '#857060', bay: 3.1, floor: 4.3, wall: W.brick('#857060', '#a4917f'), draw(c) { for (let y = 26; y < 256; y += 38) { W.rect(c, '#554438', 0, y, 256, 6); W.rect(c, '#9d8977', 0, y + 6, 256, 3); } W.win(c, 74, 64, 108, 128, { c: 1, r: 2, frame: '#2f2b26', glass: DARK.glass }); W.rect(c, '#b9ab92', 66, 192, 124, 10); W.rect(c, '#b9ab92', 62, 46, 132, 18); } },
      coremore_navy: front(9.36, 5.8, W.stone('#d3c3a0', 64), ({ R, win }) => { for (const x of [0.6, 3.52, 6.44]) { win(x + 0.04, 0.05, 2.24, 5.7, 3, 6, DARK); R('#4b4640', x + 0.04, 2.7, 2.24, 0.42); } }, '#d3c3a0'),
      // Architecture: dark brown brick, sashes three panes over two, small stone squares between the storeys.
      coremore_arch: P(BROWN, 3.16, 4.2, { m: '#8a6d61', w: 1.75, h: 2.6, y: 0.95, c: 3, r: 2, frame: '#352c26', glass: DARK.glass, trim: '#b3a792' }),
    });
    F.coremore_canfield.fit = false; { const paint = F.coremore_arch.draw; F.coremore_arch.draw = (c) => { paint(c); W.rect(c, '#b3a792', 119, 5, 18, 14); }; }
    const set = (name, more) => { if (L[name]) L[name] = { ...L[name], ...more(L[name]) }; }, but = (l, ...kinds) => (l.add || []).filter((a) => !kinds.includes(a[0]));
    set('Louise Pound Hall', () => ({ add: [] }));
    set('Avery Hall', (l) => ({ add: [...but(l, 'portico', 'plate', 'words'), ['words', 'e', 'AVERY LABORATORY OF CHEMISTRY', { mid: [AX, 712.1], y: 12.95, size: 0.66, out: 0.8, col: '#85785f' }], ['plate', 'e', 0, 0.01, 0.6, 0.7, 0.02, STONE]] }));
    set('Bessey Hall', (l) => ({ k: 'coremore_bessey', t: 'coremore_besseytop', trim: '#bfb39b', add: [...l.add.filter((a) => !(a[0] === 'plate' && a[4] > 5.5) && a[0] !== 'lump'), ['plate', 'n', 0.952, 0.984, 15.4, 16.5, 0.3, STONE]], zones: [{ at: [446.8, 664.95, 462.8, 674.4], k: 'coremore_annexside', h: 6.4, trim: null, rc: '#7d5748', rf: '#7a736a', sides: { s: ['coremore_annex', 0, 1] } }] }));
    set('Hamilton Hall', (l) => ({ k: 'coremore_hamrib', g: 'coremore_hamfoot', h: 34.3, trim: '#cbc5b8', zones: l.zones.map((z) => ({ ...z, h: 34.6, trim: '#cbc5b8' })) }));
    set('Manter Hall', (l) => ({ k: 'coremore_manter', h: 17.9, trim: '#b9b0a0', add: l.add.map((a) => (a[0] === 'pilasters' ? ['pilasters', 's', { ...a[2], col: '#a9a090' }] : a)) }));
    set('Canfield Administration Building North', () => ({ k: 'coremore_canfield' }));
    const rich = (z) => ({ ...z, k: 'coremore_rich', t: 'coremore_richtop', trim: '#8f7566', ...(z.rc ? { rc: '#80584c' } : {}), ...(z.rf === '#b0563e' ? { rf: '#80584c' } : {}), add: (z.add || []).filter((a) => a[0] !== 'gable') });
    set('Richards Hall', (l) => ({ ...rich(l), zones: l.zones.map(rich) }));
    set('Brace Laboratory', () => ({ add: [['plate', 'e', 0, 0.01, 0.6, 0.7, 0.02, STONE]], k: 'coremore_brace', g: 'coremore_bracefoot', trim: '#54443a', eave: 1, rf: '#7d6f69' }));
    set('Architecture Hall West', (l) => ({ k: 'coremore_arch', tint: 0.86, add: but(l, 'pilasters') }));
  }

  function build(k) {
    const { G, at, box, rod, map, land, scene } = k, soups = {}, doors = [...map.dests, ...map.homes];
    // One mesh for each picture. Every corner also carries its height above the ground, which dirties the foot of a wall.
    const soup = (pic) => (soups[pic] = soups[pic] || Object.assign(new SC.Soup(), { e: [] })), edges = (S, y0) => { for (let i = S.e.length / 4; i < S.p.length / 3; i++) S.e.push(1 + S.p[i * 3 + 1] - y0, 40, 40, 40); };
    // The height a building's walls are measured from: its door, or a little below the average ground round it.
    const floorOf = (name) => { const b = map.buildings.find((q) => q.n === name), d = doors.find((q) => q.n === name); if (b.sill) return b.sill; if (d) return land.height(d.x, d.y); const hs = b.o.flatMap((a, i) => { const c = b.o[(i + 1) % b.o.length]; return [land.height(...a), land.height((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)]; }); return Math.min(...hs) * 0.6 + (hs.reduce((q, p) => q + p) / hs.length) * 0.4; };
    // One wall of a building, from its right-hand end to its left as you face it: pictures laid on it, bars and boxes standing out from it. Lengths run from the right-hand end.
    const wallOf = (name, a, b) => {
      const y0 = floorOf(name), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = uy, ny = -ux, dir = Math.atan2(uy, ux), P = (s, o) => [a[0] + ux * s + nx * o, a[1] + uy * s + ny * o], lift = (p) => y0 - land.height(...p);
      const add = (parts, s, o, up = 0) => { const p = P(s, o); k.add(parts, p[0], p[1], dir, lift(p) + up); };
      return { L, P, add, bar: (s0, s1, z0, z1, o0, o1, col) => add([[box(s1 - s0, z1 - z0, o1 - o0), col, at(0, (z0 + z1) / 2, 0)]], (s0 + s1) / 2, (o0 + o1) / 2),
        face: (s0, s1, pic, z0, z1, o = 0.15, v0 = 0) => { const S = soup(pic), p = P(s0, o), q = P(s1, o), n = Math.max(1, Math.round((s1 - s0) / SC.FACADES[pic].bay)); S.quad([p[0], y0 + z0, p[1]], [q[0], y0 + z0, q[1]], [q[0], y0 + z1, q[1]], [p[0], y0 + z1, p[1]], [nx, 0, ny], [[0, v0], [n, v0], [n, 1], [0, 1]]); edges(S, y0); },
        // A block of real brick courses, drawn on every side that can be seen.
        brick: (pic, s0, s1, z0, z1, o0, o1) => { const S = soup(pic), [A, B, C, D] = [P(s0, o0), P(s1, o0), P(s1, o1), P(s0, o1)], q = (p, r, n) => { const w = Math.hypot(r[0] - p[0], r[1] - p[1]) / 6, u = (p[0] + p[1]) / 6; S.quad([p[0], y0 + z0, p[1]], [r[0], y0 + z0, r[1]], [r[0], y0 + z1, r[1]], [p[0], y0 + z1, p[1]], n, [[u, z0 / 6], [u + w, z0 / 6], [u + w, z1 / 6], [u, z1 / 6]]); edges(S, y0); }; q(D, C, [nx, 0, ny]); q(B, C, [ux, 0, uy]); q(A, D, [-ux, 0, -uy]); if (o0 > 0.4) q(A, B, [-nx, 0, -ny]); } };
    };
    // A stone column with a round base, a slightly tapered shaft and, if curled, scrolls either side of its cap.
    const column = (w, s, o, r, z0, z1, col, curled) => w.add([[box(r * 2.7, 0.22, r * 2.7), col, at(0, z0 + 0.11, 0)], [rod(r * 1.15, r * 1.25, 0.24, 12), col, at(0, z0 + 0.34, 0)], [rod(r * 0.86, r, z1 - z0 - 0.9, 14), col, at(0, (z0 + z1) / 2, 0)], [rod(r * 1.15, r * 0.9, 0.26, 12), col, at(0, z1 - 0.36, 0)], [box(r * 2.6, 0.24, r * 2.6), col, at(0, z1 - 0.12, 0)], ...(curled ? [-1, 1].map((e) => [rod(0.24, 0.24, r * 2.3, 8), col, at(e * r * 1.05, z1 - 0.42, 0, PI / 2)]) : [])], s, o);
    // A stone band with a row of small blocks and a cornice on top.
    const crown = (w, s0, s1, z0, z1, o, col = STONE, cap = PALE) => { w.bar(s0, s1, z0, z1, 0, o, col); w.bar(s0, s1, z0 + (z1 - z0) * 0.36, z0 + (z1 - z0) * 0.36 + 0.07, 0, o + 0.06, cap); w.face(s0, s1, 'coremore_dentil', z1, z1 + 0.32, o + 0.03); w.bar(s0 - 0.1, s1 + 0.1, z1 + 0.3, z1 + 0.55, 0, o + 0.45, cap); };

    { // Louise Pound, west: twelve slim columns before tall windows, a stone band the whole length of the hall, brick above it.
      const N = 'Louise Pound Hall', w = wallOf(N, [wallX(937.6), 937.6], [wallX(861.9), 861.9]), S = (y) => 937.6 - y, s0 = S(LONG[11]), s1 = S(LONG[0]);
      w.face(s0, s1, 'coremore_west', 0, 13.4); for (const y of LONG) { column(w, S(y), 1.65, 0.5, 1, 13.1, PALE, true); w.bar(S(y) - 0.42, S(y) + 0.42, 1, 13.1, 0, 0.3, STONE); }
      w.bar(s0 - 1, S(904.9), -1.5, 1, 0, 2.5, STONE); w.bar(S(894.7), s1 + 1, -1.5, 1, 0, 2.5, STONE); w.bar(S(904.9), S(894.7), -1.5, 1, 0, 2.3, STONE); for (let i = 0; i < 3; i++) w.bar(S(904.6), S(895), -1.5, 0.75 - i * 0.25, 2.3 + i * 0.4, 2.7 + i * 0.4, i % 2 ? '#b9ae99' : '#c3b8a3');
      crown(w, -0.2, s0 - 1, 13.1, 14.3, 0.45); crown(w, s1 + 1, w.L + 0.2, 13.1, 14.3, 0.45); crown(w, s0 - 1, s1 + 1, 13.1, 14.5, 2.35); w.bar(s0 - 0.9, s1 + 0.9, 13.02, 13.12, 0.1, 2.3, '#a89c87');
      // The middle doorway and the shield over the parapet.
      const m = S(899.8); w.bar(m - 1.45, m + 1.45, 1, 5, 0.06, 0.4, PALE); w.bar(m - 1.7, m + 1.7, 5, 5.3, 0.06, 0.75, STONE); w.bar(m - 0.95, m + 0.95, 1, 4.4, 0.3, 0.44, '#2a2420'); for (const e of [-0.47, 0.47]) w.bar(m + e - 0.42, m + e + 0.42, 1, 3.4, 0.4, 0.48, '#4c382b');
      w.bar(m - 3, m + 3, 17, 17.7, -0.4, 0.3, STONE); w.bar(m - 1.5, m + 1.5, 17.6, 18.7, -0.3, 0.3, STONE); w.add([[rod(0.62, 0.62, 0.16, 16), PALE, at(0, 0, 0, PI / 2)], [rod(0.4, 0.4, 0.24, 16), DIM, at(0, 0, 0, PI / 2)]], m, 0.36, 18.1);
      // South: six stout columns across the end of the wing.
      const e = wallOf(N, [438.4, 940.4], [420.3, 940.2]), T = (x) => 438.4 - x; e.face(0.02, 18.08, 'coremore_porch', 0, 12.6); for (const x of PORCH) { column(e, T(x), 0.75, 0.7, 0.1, 12.3, PALE); if (x > 420.5) e.bar(T(x) - 0.62, T(x) + 0.62, 0.1, 12.3, 0.05, 0.22, STONE); }
      e.bar(-0.3, 20.2, -1.5, 0.1, 0, 1.75, '#c3b8a3'); crown(e, -0.3, 20.4, 12.3, 13.9, 1.5); e.bar(-0.1, 18.2, 14.4, 15.3, 0, 0.9, STONE); e.bar(6.6, 11.6, 17, 17.6, -0.5, 0.35, STONE); e.bar(7.9, 10.3, 17.6, 18.5, -0.4, 0.35, STONE); e.add([[rod(0.5, 0.5, 0.16, 16), PALE, at(0, 0, 0, PI / 2)]], 9.1, 0.4, 18.05); for (const o of [-0.62, 0.62]) e.bar(7.5 + o * 2.2 - 0.1, 7.5 + o * 2.2 + 0.1, 4.2, 4.75, 0.05, 0.5, STONE); e.bar(5.85, 9.15, 4.75, 5, 0.05, 0.6, PALE);
      e.add([[rod(0.01, 0.01, 1.3, 4), '#2a2624', at(0, 0.8, 0)], [rod(0.2, 0.14, 0.46, 6), '#3b342e', at(0, 0, 0)], [rod(0.13, 0.1, 0.36, 6), '#efe2bd', at(0, -0.02, 0)]], 7.5, 0.95, 5.7);
      // East: the piers of the covered walk, each with a pale foot and a stepped cap under the broad stone band.
      const p = wallOf(N, [471.72, 881.4], [471.5, 914.9]); PIERS.forEach(([x, y]) => { const s = y - 881.4; p.brick('coremore_brick', s - 0.48, s + 0.48, 0.5, 3.4, -0.62, 0.02); p.bar(s - 0.54, s + 0.54, -0.6, 0.55, -0.68, 0.08, '#b9ad97'); p.bar(s - 0.54, s + 0.54, 3.35, 3.62, -0.68, 0.08, STONE); p.bar(s - 0.68, s + 0.68, 3.6, 3.95, -0.7, 0.12, STONE); });
    }
    { // Avery, east.
      const w = wallOf('Avery Hall', [AX, AVERY[0]], [AX, AVERY[5]]), s = AVERY.map((y) => y - AVERY[0]); w.face(s[0], s[1], 'coremore_averyend', 0, 15.2, -0.62); w.face(s[4], s[5], 'coremore_averyend', 0, 15.2, -0.9); w.face(s[1], s[2], 'coremore_averydoor', 0, 15.2); w.face(s[2], s[3], 'coremore_averymid', 0, 15.2); w.face(s[3], s[4], 'coremore_averydoor', 0, 15.2);
      for (let i = 0; i < 6; i++) { const q = s[2] + i * 3.68; if (i && i < 5) { column(w, q, 0.42, 0.46, 2.4, 12.1, PALE, true); w.bar(q - 0.7, q + 0.7, -1, 2.4, 0, 1, STONE); } }
      for (const d of [(s[1] + s[2]) / 2, (s[3] + s[4]) / 2]) { for (const o of [-2.2, 2.2]) { w.bar(d + o - 0.34, d + o + 0.34, 2.4, 12.1, 0, 0.34, PALE); w.bar(d + o - 0.42, d + o + 0.42, -1, 2.4, 0, 0.42, STONE); w.bar(d + o - 0.42, d + o + 0.42, 11.6, 12.1, 0, 0.46, PALE); } w.bar(d - 1.75, d + 1.75, 4.15, 4.45, 0.05, 0.75, PALE); for (const o of [-1.4, 1.4]) w.bar(d + o - 0.13, d + o + 0.13, 3.55, 4.15, 0.05, 0.55, STONE); if (d > 20) for (const o of [-0.6, 0.6]) { w.bar(d + o - 0.54, d + o + 0.54, 0, 2.6, 0.05, 0.12, '#3d2f27'); w.bar(d + o * 0.25 - 0.02, d + o * 0.25 + 0.02, 0.9, 1.5, 0.12, 0.18, '#b9b7b0'); } }
      crown(w, s[1] - 0.1, s[4] + 0.1, 12.1, 13.6, 0.72); crown(w, s[0], s[1] - 0.1, 12.1, 13.6, -0.35); crown(w, s[4] + 0.1, s[5], 12.1, 13.6, -0.6); w.brick('coremore_brick', s[2], s[3], 15.5, 16.5, -0.5, 0.05); w.bar(s[2] - 0.1, s[3] + 0.1, 16.5, 16.75, -0.6, 0.15, PALE);
    }
    // Bessey, north and south: a stone cornice about a metre and a half below the top, with plain brick over it.
    for (const [a, b] of [[[418.3, 646.4], [456.4, 647.1]], [[456.4, 647.1], [492.1, 646.6]], [[492.1, 646.6], [492.1, 671.2]], [[492.1, 671.2], [473.8, 671.1]], [[436.4, 670.7], [418.3, 670.7]], [[418.3, 670.7], [418.3, 646.4]]]) { const w = wallOf('Bessey Hall', a, b); crown(w, 0, w.L, 13.4, 13.9, 0.3, '#bfb39b', '#cbc0aa'); }
    // The annex between Bessey's wings: a stone course that stands out under its parapet.
    for (const [a, b] of [[[462.6, 665], [462.5, 671]], [[462.5, 671], [459.9, 673.8]], [[459.9, 673.8], [449.6, 673.7]], [[449.6, 673.7], [447.5, 671]], [[447.5, 671], [447.3, 664.9]]]) { const w = wallOf('Bessey Hall', a, b); w.bar(-0.1, w.L + 0.1, 5.3, 5.5, 0, 0.42, '#b5a990'); w.bar(0, w.L, -0.6, 0.5, 0, 0.14, '#bfb39b'); }
    { // Hamilton: the blank tower on the east, and the ledge across the framed end wall with its fins.
      const w = wallOf('Hamilton Hall', [374.7, 790.6], [374.7, 813.7]); w.face(0, w.L, 'coremore_hamtower', 5.4, 34.2, 0.15, 5.4 / 34.2); for (const s of [0.4, 9.7, 13.3, 22.7]) w.bar(s - 0.35, s + 0.35, 5.4, 34.2, 0, 0.6, '#c9c3b6'); w.bar(0, w.L, 4.6, 6.3, 0, 0.5, '#c9c3b6'); // The foot is open: see area-doors.js.
      const e = wallOf('Hamilton Hall', [338.5, 760.4], [346.5, 760.4]); e.face(0, e.L, 'coremore_hamend', 5.4, 34); e.bar(-0.1, e.L + 0.1, 5.4, 5.95, 0, 0.6, '#cbc5b8'); for (const s of [0.15, e.L - 0.15]) e.bar(s - 0.25, s + 0.25, 4.4, 34.2, 0, 0.55, '#cbc5b8'); }
    { // Canfield North: the brown cornice gets its blocks, and the foot of the north side its stone.
      const w = wallOf('Canfield Administration Building North', [570.1, 863], [617, 863.1]); w.bar(0, w.L, -1, 1.5, 0, 0.14, STONE); w.bar(0, w.L, 1.45, 1.6, 0, 0.2, PALE); w.face(0, w.L, 'coremore_dentil', 14.2, 14.55, 0.3); for (let i = 0; i < 13; i++) for (const o of [-0.5, 0.5]) w.bar(1.8 + i * 3.61 + o - 0.36, 1.8 + i * 3.61 + o + 0.36, 0.45, 1.05, 0.1, 0.17, '#2b3135');
      const u = wallOf('Nebraska Union', [650.2, 906.2], [650.5, 884.8]); u.face(0, u.L, 'coremore_union', 0, 9); }
    { // Richards: a low pediment of the same brick over the middle of the south front, edged in dull terracotta.
      const w = wallOf('Richards Hall', [205.7, 819.2], [187.2, 819.1]), base = floorOf('Richards Hall') + 14.2, S = soup('coremore_brown'), rise = 3.4, T = (s, o, z) => { const p = w.P(s, o); return [p[0], base + z, p[1]]; }, uv = (s, z) => [s / 6, z / 6]; S.tri(T(0, 0.1, 0), T(w.L, 0.1, 0), T(w.L / 2, 0.1, rise), [0, 0, 1], uv(0, 0), uv(w.L, 0), uv(w.L / 2, rise)); edges(S, base - 14.2);
      const h = w.L / 2, len = Math.hypot(h, rise), tilt = Math.atan2(rise, h); for (const e of [-1, 1]) w.add([[box(len + 0.5, 0.36, 0.7), '#8f7566', at((e * h) / 2, 14.2 + rise / 2 + 0.12, 0, 0, 0, -e * tilt)], [box(len + 0.3, 0.12, 12), '#80584c', at((e * h) / 2, 14.2 + rise / 2 + 0.18, 6, 0, 0, -e * tilt)]], h, 0.2); w.add([[rod(0.7, 0.7, 0.2, 18), '#8f7566', at(0, 0, 0, PI / 2)], [rod(0.5, 0.5, 0.26, 18), '#4b3a34', at(0, 0, 0, PI / 2)]], h, 0.12, 14.2 + rise * 0.4); }
    { // Brace, east and south: blocks under the deep brown eave, and a stone course over the ground floor.
      for (const [a, b] of [[[225.5, 856.6], [225.3, 885.4]], [[225.3, 885.4], [206, 885.3]]]) { const w = wallOf('Brace Laboratory', a, b); w.bar(0, w.L, 4.15, 4.5, 0, 0.16, '#b9ab92'); for (let s = 0.5; s < w.L; s += 1.03) w.bar(s - 0.12, s + 0.12, 12.35, 12.8, 0, 0.8, '#4b3c33'); }
      const w = wallOf('Brace Laboratory', [225.5, 856.6], [225.3, 885.4]), m = 14.5; for (const o of [-1.5, 1.5]) w.bar(m + o - 0.3, m + o + 0.3, -0.5, 3.5, 0, 0.42, STONE); w.bar(m - 1.95, m + 1.95, 3.5, 4.05, 0, 0.5, STONE); w.bar(m - 2.1, m + 2.1, 4.05, 4.3, 0, 0.75, PALE); }
    { // Military and Naval Science: three tall windows between four stone piers, and three small ones over the name.
      const w = wallOf('Military and Naval Science Building', [606, 529.75], [588, 529.6]); w.face(4.32, 13.68, 'coremore_navy', 5.4, 11.2, 0.37); for (let i = 0; i < 4; i++) w.bar(4.32 + i * 2.92, 4.92 + i * 2.92, 5.4, 11.2, 0.3, 0.62, '#d3c3a0'); for (const o of [-2.9, 0, 2.9]) { w.bar(9 + o - 0.7, 9 + o + 0.7, 13.05, 14, 0.02, 0.1, '#d3c3a0'); w.bar(9 + o - 0.58, 9 + o + 0.58, 13.14, 13.91, 0.1, 0.13, '#2b353b'); } }
    { // Architecture, west: flat piers of the same brown brick with stone feet and caps.
      const w = wallOf('Architecture Hall West', [166.5, 975.3], [166.3, 942.9]); for (let i = 0; i <= 10; i++) { const s = 0.4 + (i * (w.L - 0.8)) / 10; w.brick('coremore_brown', s - 0.36, s + 0.36, 2.4, 13.6, 0, 0.32); w.bar(s - 0.42, s + 0.42, 2.4, 2.8, 0, 0.4, '#b3a792'); w.bar(s - 0.42, s + 0.42, 10.6, 11, 0, 0.4, '#b3a792'); } w.bar(0, w.L, 11.1, 11.35, 0, 0.42, '#b3a792'); }

    for (const pic in soups) { const m = soups[pic].mesh(SC.wallLight(new G.MeshLambertMaterial({ map: SC.facadeTexture(pic), vertexColors: true, side: G.DoubleSide }))); m.geometry.setAttribute('edge', new G.Float32BufferAttribute(soups[pic].e, 4)); m.castShadow = /brick|brown/.test(pic); m.receiveShadow = true; scene.add(m); } // Flat pictures lie on walls that already cast the shadow.
  }

  SC.area({ map: 'city', change, looks, build });
})((globalThis.SC = globalThis.SC || {}));
