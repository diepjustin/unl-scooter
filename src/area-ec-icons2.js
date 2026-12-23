// East Campus, buildings cut to their real shape: the Dairy Store's open porch, sunk brick panel and drive-through,
// the long low wall of the tractor test laboratory in Splinter, Chase Hall's one-storey wing, and the ribbed metal band round Veterinary Medicine.
(function (SC) {
  'use strict';
  const S = Math.PI / 2, Q = S, GLASS = ['#5d7480', '#2c3d47', '#151f26'], CREAM = '#c2b3a0';
  // The Dairy Store's street wall: its west end, length and height. Openings are [from, to, bottom, top] in metres along it, with how far back each one goes.
  const X = 609.6, Y = 667.85, LONG = 28.9, TOP = 14, HALF = LONG / 2, PORCH = [0.9, 9.3, 0.95, 4.2], PANEL = [10.05, 18.81, 0.75, 9.9], BAY = [19.85, 27.85, 0, 4.6], IN = 3.6, SUNK = 1.1, DEEP = 6.5;

  // The East Campus utility plant beside North 37th Street: its cooling towers as [left, top, right, bottom, height], and its chimney.
  const TOWERS = [[513.9, 205.3, 530.3, 215.5, 11], [514.4, 194.1, 530, 203.6, 8.8]], CHIMNEY = [494.3, 235], TANK = [512.1, 279.6];

  SC.area({ map: 'east', change(map, t) { t.noTrees(455, 235, 518, 288); t.ground('paved', [[455.5, 258.9], [484, 258.9], [484, 234.5], [489.8, 234.5], [489.8, 258.9], [517, 258.9], [517, 287.4], [484.2, 287.4], [484.2, 272.8], [455.5, 272.8]]); t.noTrees(204, 138, 228, 152); t.ground('paved', [[204.7, 138.1], [227.5, 138.1], [227.5, 151], [212, 151.5], [204.7, 146]]); for (const y of [125, 127, 128.6]) t.solidLine([592.2, y], [602, y], 0.5); t.noTrees(528, 186, 541.6, 260); t.noThings(528, 186, 541.6, 260); t.ground('mulch', [[532, 189], [541.4, 189], [541.4, 214.6], [539, 216.6], [532, 216.6]]); t.ground('paved', [[512.8, 217], [542, 217], [542, 224.2], [512.8, 224.2]]); t.solidLine([532.6, 195], [532.6, 214], 0.5); t.solidLine([537, 225.6], [537, 231.4], 0.5);
      for (const [x, y, q] of [[537, 192.6, 1.1], [537.4, 199, 1.3], [536.8, 205, 1.25], [537.2, 211.4, 1.1]]) { t.plant(x, y, 'yew', q, q * 1.7); t.solid(x, y, 0.8); } t.noThings(361, 238.4, 392, 242.5); t.ground('paved', [[362.6, 238], [372, 238], [372, 243], [362.6, 243]]); t.ground('paved', [[X + BAY[0], Y - DEEP], [X + BAY[1], Y - DEEP], [X + BAY[1], Y], [X + BAY[0], Y]]); },
    looks() {
      const W = SC.WALL, F = SC.FACADES, L = SC.LOOKS_EAST.names, sheet = SC.wallSheet, paint = SC.facadeTexture, brick = () => W.brick('#b9a593', '#c9baaa');
      const redo = (name, more) => { L[name] = { ...L[name], ...more(L[name] || {}) }; };
      // Every wall picture remembers its name, so one wall can be found again and taken away.
      SC.facadeTexture = (n) => { const t = paint(n); t.wall = n; return t; };

      const small = { c: 1, r: 2, frame: '#2f3436', glass: GLASS }, blind = (R, V, x, y) => { V(x, y, 1.3, 1.75, small); R('#5f8068', x + 0.1, y + 1.12, 1.1, 0.5); R('#a89880', x - 0.08, y - 0.12, 1.46, 0.12); };
      const lines = (R) => { for (const y of [5.75, 8.7, 9.3, 10.3, 12.75]) R('#a99a82', 0, y, HALF, 0.05); R('rgba(92,74,50,.16)', 0, 0, HALF, 1.3); };
      const patch = (R, x, y) => { for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2 === 0) R('#c08c78', x + i * 0.22, y + j * 0.22, 0.21, 0.21); R('#6d5a4c', x + 0.44, y + 0.44, 0.21, 0.21); };
      F.ic2_dairyw = sheet(HALF, TOP, CREAM, brick(), (R, V) => { lines(R); for (const x of [1.7, 3.9, 6.1]) { blind(R, V, x, 10.7); blind(R, V, x, 6.4); } patch(R, 0.4, 11); patch(R, 8.5, 11); blind(R, V, 11.1, 10.7); blind(R, V, 13.1, 10.7); });
      F.ic2_dairye = sheet(HALF, TOP, CREAM, brick(), (R, V) => { lines(R); blind(R, V, 0.8, 10.7); patch(R, 4.9, 11); for (const x of [7.1, 9.3, 11.5]) { blind(R, V, x, 10.7); blind(R, V, x, 6.4); } });
      // The sunk panel: red brick under a woven grid of paired cream bands, a green tile wherever two bands cross.
      F.ic2_panel = sheet(PANEL[1] - PANEL[0], PANEL[3] - PANEL[2], '#a8604f', W.brick('#a65c4b', '#c99a86'), (R, V) => {
        const xs = [0.7, 3.14, 5.62, 8.06].flatMap((x) => [x - 0.27, x + 0.27]), ys = [3.75, 4.3, 5.35, 5.9, 8.2, 8.75], B = '#d9c6aa', RED = '#b06a59';
        for (const x of xs) { R(B, x - 0.1, 0, 0.2, 9.15); for (let y = 0.5; y < 9; y += 0.92) R(RED, x - 0.1, y, 0.2, 0.2); } for (const y of ys) { R(B, 0, y - 0.1, 8.76, 0.2); for (const x of [1.92, 4.38, 6.84]) for (const o of [-0.62, 0.5]) R(RED, x + o, y - 0.1, 0.2, 0.2); }
        for (const x of [1.92, 4.38, 6.84]) { V(x - 0.66, 6.05, 1.32, 1.8, small); R('#5f8068', x - 0.56, 7.2, 1.12, 0.52); R('#221e1b', x - 0.68, 0, 1.36, 3.35); R('#3b332c', x - 0.68, 0, 0.16, 3.35); R('#564a3f', x - 0.52, 0, 1.2, 0.5); R('#6e2f2a', x - 0.3, 0.75, 0.7, 0.1); }
        R(B, 0, 0.42, 8.76, 0.24); for (const x of xs) for (const y of [0.54, ...ys]) R('#436048', x - 0.12, y - 0.12, 0.24, 0.24);
      });
      // Inside the porch: the street door in dark glass at the back, and two round arches looking out over the tables.
      F.ic2_porch = sheet(8.4, 3.25, '#a89682', W.brick('#ad9b88', '#bcae9e'), (R, V) => { V(5.1, 0, 3, 2.7, { c: 3, r: 2, frame: '#1f2325', glass: ['#7e95a0', '#33444d', '#161f25'] }); R('#7b4a3c', 3.4, 1.1, 0.7, 0.9); V(0.8, 0.7, 1.9, 1.6, { c: 2, r: 1, frame: '#2f3436', glass: GLASS }); });
      F.ic2_arch = sheet(IN, 3.25, '#a89682', W.brick('#b3a18d', '#c1b3a2'), (R, V) => { for (const x of [0.3, 1.95]) { V(x, 0, 1.35, 2.75, { arch: true, c: 1, r: 1, frame: '#cdbfa9', glass: ['#c9d6dc', '#a9b39c', '#75805f'] }); R('#3a3f42', x, 0.85, 1.35, 0.06); for (let i = 0; i < 7; i++) R('#3a3f42', x + 0.1 + i * 0.19, 0, 0.04, 0.85); } });
      F.ic2_bay = sheet(8, 4.6, '#8f8272', W.brick('#968877', '#a59887'), (R) => { R('#4e4a44', 0.7, 0, 3.6, 3.5); for (let y = 0.2; y < 3.4; y += 0.27) R('#69645c', 0.75, y, 3.5, 0.07); R('#5c6664', 5.2, 0, 1.1, 2.2); R('#c9c4b4', 5, 2.5, 1.5, 0.12); R('rgba(40,32,24,.35)', 0, 0, 8, 0.9); });
      redo('UNL Dairy Store', (l) => ({ add: l.add.filter((a) => !/^ecwest_dairy/.test(a[2])) }));

      // Splinter: a long low hall of brown brick, plain but for white panes up under the roof at its ends. Behind it a red half-round shelter and a small block of louvres.
      const dull = () => W.brick('#74645a', '#8c7f73');
      F.ic2_splint = sheet(18, 6.4, '#5a4a3d', dull(), (R) => { const r = SC.rng(31); for (let i = 0; i < 40; i++) R(`rgba(${r() < 0.5 ? '58,40,26' : '214,196,170'},${0.02 + r() * 0.045})`, r() * 16, r() * 4.6, 0.6 + r() * 3.4, 0.5 + r() * 2.2); R('rgba(48,36,26,.30)', 0, 0, 18, 0.25); R('rgba(48,36,26,.16)', 0, 0.25, 18, 0.35); for (const x of [5.9, 14.8]) R('rgba(40,28,20,.35)', x, 0, 0.05, 6.4); for (let i = 0; i < 9; i++) R('rgba(46,34,24,.10)', r() * 17.6, 6.4 - 0.5 - r() * 2, 0.12 + r() * 0.2, 2.4); });
      F.ic2_louvre = sheet(5, 3.3, '#5a4a3d', dull(), (R) => { R('#5d625f', 0.7, 0.2, 3.6, 1.9); for (let y = 0.24; y < 2; y += 0.17) R('#8f9693', 0.75, y, 3.5, 0.08); });
      F.ic2_annex = sheet(5.1, 3.3, '#5a4a3d', dull(), (R) => { R('#5d625f', 0.3, 0.1, 4.5, 2.7); for (let y = 0.14; y < 2.7; y += 0.17) R('#8f9693', 0.35, y, 4.4, 0.08); R('#b0482c', 2.7, 0, 1.9, 2.15); R('#7a2f1d', 3.63, 0, 0.05, 2.15); });
      F.ic2_dark = sheet(5.4, 4.4, '#2a2826', W.smooth('#2b2927', 0), (R) => { R('#8c4334', 0, 0, 1.2, 4.4); R('#3a3633', 1.2, 3.6, 4.2, 0.8); R('#4a443e', 1.2, 0, 4.2, 0.5); R('#514d48', 2.4, 0.4, 1.6, 1.3); });
      F.ic2_red = sheet(3, 1, '#8c4334', W.smooth('#8c4334', 0), () => {});
      F.ic2_panel = sheet(PANEL[1] - PANEL[0], PANEL[3] - PANEL[2], '#a8604f', W.brick('#a65c4b', '#c99a86'), (R, V) => {
        const xs = [0.7, 3.14, 5.62, 8.06].flatMap((x) => [x - 0.27, x + 0.27]), ys = [3.75, 4.3, 5.35, 5.9, 8.2, 8.75], B = '#d9c6aa', RED = '#b06a59';
        for (const x of xs) { R(B, x - 0.1, 0, 0.2, 9.15); for (let y = 0.5; y < 9; y += 0.92) R(RED, x - 0.1, y, 0.2, 0.2); } for (const y of ys) { R(B, 0, y - 0.1, 8.76, 0.2); for (const x of [1.92, 4.38, 6.84]) for (const o of [-0.62, 0.5]) R(RED, x + o, y - 0.1, 0.2, 0.2); }
        for (const x of [1.92, 4.38, 6.84]) { V(x - 0.66, 6.05, 1.32, 1.8, small); R('#5f8068', x - 0.56, 7.2, 1.12, 0.52); R('#221e1b', x - 0.68, 0, 1.36, 3.35); R('#3b332c', x - 0.68, 0, 0.16, 3.35); R('#564a3f', x - 0.52, 0, 1.2, 0.5); R('#6e2f2a', x - 0.3, 0.75, 0.7, 0.1); }
        R(B, 0, 0.42, 8.76, 0.24); for (const x of xs) for (const y of [0.54, ...ys]) R('#436048', x - 0.12, y - 0.12, 0.24, 0.24);
      });
      // Inside the porch: the street door in dark glass at the back, and two round arches looking out over the tables.
      F.ic2_porch = sheet(8.4, 3.25, '#a89682', W.brick('#ad9b88', '#bcae9e'), (R, V) => { V(5.1, 0, 3, 2.7, { c: 3, r: 2, frame: '#1f2325', glass: ['#7e95a0', '#33444d', '#161f25'] }); R('#7b4a3c', 3.4, 1.1, 0.7, 0.9); V(0.8, 0.7, 1.9, 1.6, { c: 2, r: 1, frame: '#2f3436', glass: GLASS }); });
      F.ic2_arch = sheet(IN, 3.25, '#a89682', W.brick('#b3a18d', '#c1b3a2'), (R, V) => { for (const x of [0.3, 1.95]) { V(x, 0, 1.35, 2.75, { arch: true, c: 1, r: 1, frame: '#cdbfa9', glass: ['#c9d6dc', '#a9b39c', '#75805f'] }); R('#3a3f42', x, 0.85, 1.35, 0.06); for (let i = 0; i < 7; i++) R('#3a3f42', x + 0.1 + i * 0.19, 0, 0.04, 0.85); } });
      F.ic2_bay = sheet(8, 4.6, '#8f8272', W.brick('#968877', '#a59887'), (R) => { R('#4e4a44', 0.7, 0, 3.6, 3.5); for (let y = 0.2; y < 3.4; y += 0.27) R('#69645c', 0.75, y, 3.5, 0.07); R('#5c6664', 5.2, 0, 1.1, 2.2); R('#c9c4b4', 5, 2.5, 1.5, 0.12); R('rgba(40,32,24,.35)', 0, 0, 8, 0.9); });
      redo('UNL Dairy Store', (l) => ({ add: l.add.filter((a) => !/^ecwest_dairy/.test(a[2])) }));

      // Splinter: a long low wall of brown brick with white panes only at its two ends, up under the roof.
      F.ic2_splint = sheet(18, 6.4, '#8a6d50', W.brick('#8f7053', '#a58a6e'), (R) => { R('rgba(60,44,28,.20)', 0, 0, 18, 0.4); R('rgba(60,44,28,.13)', 5.9, 0, 0.05, 6.4); R('rgba(230,214,190,.10)', 9, 1.2, 4, 4.8); });
      F.ic2_pane = sheet(3, 1.25, '#cfd2cc', W.smooth('#d6d9d3', 0), (R) => { R('#4a4742', 0, 0, 3, 0.09); R('#4a4742', 0, 1.17, 3, 0.08); for (const x of [0, 1, 2]) { R('#5b5751', x, 0, 0.06, 1.25); R(['#c6cac4', '#dadcd6', '#cdd0c8'][x], x + 0.12, 0.14, 0.82, 0.96); } });
      F.ic2_gate = sheet(6.4, 4.6, '#6f7f77', W.smooth('#76867e', 0), (R) => { R('#e4e6e3', 0.5, 0, 4, 4.1); for (let y = 0.5; y < 4; y += 0.52) R('#c2c5c2', 0.5, y, 4, 0.05); R('#4f5d57', 4.9, 0, 1.1, 2.3); R('#8fa29a', 5.05, 1.4, 0.8, 0.7); });
      redo('Splinter Laboratories', () => ({ k: 'ic2_splint', h: 6.4, trim: undefined, rf: '#93847a', add: [], sides: undefined, shaped: true, zones: [{ at: [393.9, 212, 418.8, 215.3], k: 'ic2_red', h: 0.6, rf: '#7a3a2d' }, { at: [381, 202.5, 391.7, 208.6], k: 'ic2_louvre', h: 3.3, rf: '#93847a', sides: { e: ['ic2_annex', 0, 1] } }] }));

      // Chase: big windows in threes with dark shades half down, and beside Fair Street a low wing of tall narrow ones under a plain cornice.
      const chase = () => W.brick('#a48d71', '#b9a58a'), shade = (R, V, x, y, w, h, c) => { V(x, y, w, h, { c, r: 2, frame: '#2b2622', glass: GLASS }); R('#3a322b', x + 0.06, y + h * 0.48, w - 0.12, h * 0.49); R('#cbbb9a', x - 0.12, y - 0.16, w + 0.24, 0.16); };
      F.ic2_chase = sheet(5.4, 11.5, '#b19a76', chase(), (R, V) => { R('#c0ae8c', 0, 0, 5.4, 1.5); R('#a38d6a', 0, 1.5, 5.4, 0.08); shade(R, V, 1.2, 2.2, 3, 3.1, 3); shade(R, V, 1.2, 7, 3, 2.4, 3); R('#c9b792', 0, 10.3, 5.4, 0.3); });
      F.ic2_chasew = sheet(3.3, 6.4, '#b19a76', chase(), (R, V) => { R('#c0ae8c', 0, 0, 3.3, 1); R('#a38d6a', 0, 1, 3.3, 0.07); shade(R, V, 0.95, 1.35, 1.4, 2.9, 2); R('#c9b792', 0, 5, 3.3, 0.24); });
// Its street side is blind: tall window bays bricked up long ago over a stained stone foot, two dark cornice lines and a plain parapet.
      const FOOT = (R, w) => { R('#a29079', 0, 0, w, 1.35); R('#8a7964', 0, 1.3, w, 0.07); R('rgba(60,48,34,.28)', 0, 0, w, 0.3); for (let x = 0; x < w; x += 1.35) R('rgba(70,56,40,.35)', x, 0, 0.03, 1.3); }, CORNICE = (R, w) => { R('#5d5142', 0, 5.02, w, 0.1); R('#a8947a', 0, 5.12, w, 0.16); R('#554a3d', 0, 5.28, w, 0.12); R('rgba(60,48,34,.18)', 0, 4.4, w, 0.62); };
      F.ic2_chasen = sheet(5.36, 6.4, '#a18a6f', chase(), (R) => { FOOT(R, 5.36); R('#6f5f4c', 1.95, 1.37, 1.5, 3.3); R('#a08b70', 2.07, 1.37, 1.38, 3.2); for (let y = 1.5; y < 4.5; y += 0.17) R('rgba(80,64,46,.16)', 2.07, y, 1.38, 0.04); R('#c3ad8d', 1.88, 1.35, 0.07, 3.3); CORNICE(R, 5.36); });
      F.ic2_dock = sheet(2, 3.4, '#4a4138', W.smooth('#4a4138', 0), (R) => { R('#8e7a61', 0, 0, 0.12, 3.4); R('#2f2a26', 0.12, 3.26, 1.88, 0.14); R('#3b352f', 1.02, 0, 0.03, 3.2); });
      F.ic2_walled = sheet(3.4, 3.7, '#a58e73', chase(), (R) => { R('#5b4d3e', 0, 0, 0.1, 3.7); R('#5b4d3e', 0, 3.58, 3.4, 0.12); R('#5b4d3e', 3.3, 0, 0.1, 3.7); R('#2d2926', 1.55, 0, 1.75, 2.35); R('#403a35', 2.42, 0, 0.03, 2.3); });
      F.ic2_exit = sheet(1.1, 2.2, '#26231f', W.smooth('#26231f', 0), (R) => { R('#3a352f', 0, 0, 0.07, 2.2); R('#3a352f', 1.03, 0, 0.07, 2.2); R('#59666b', 0.3, 1.2, 0.5, 0.7); });
      redo('Chase Hall', (l) => ({ shaped: true, sides: { ...l.sides, e: ['ic2_chase', 0, 1] }, zones: [{ at: [438, 349.5, 453, 366.6], k: 'plainwall', g: undefined, h: 11, trim: null, rf: '#868b92' }, { at: [420, 338, 470, 366.6], k: 'ic2_chasew', g: undefined, h: 6.4, trim: undefined, rf: '#868b92', sides: { n: ['ic2_chasen', 0, 1] } }] }));

      // Veterinary Medicine: brown brick, tall slots in pairs between pale fins, and a deep band of ribbed metal weathered to a warm grey all round the top.
      F.ic2_vet = sheet(7.8, 9.2, '#8a7160', W.brick('#8b7261', '#9d8878'), (R, V) => {
        for (const x of [0.7, 3.65]) { V(x, 0.3, 0.75, 7, { c: 1, r: 4, frame: '#23262a', glass: ['#3c4a52', '#1d262c', '#10171b'] }); R('#b5a593', x - 0.2, 0, 0.2, 7.3); R('#7d6a5a', x - 0.02, 0, 0.03, 7.3); R('#b5a593', x + 0.75, 0, 0.2, 7.3); }
        R('rgba(50,38,30,.22)', 0, 0, 7.8, 0.4); R('#a39d8d', 0, 7.35, 7.8, 1.85); for (let x = 0; x < 7.8; x += 0.26) { R('#837d6f', x, 7.45, 0.08, 1.6); R('#b7b1a1', x + 0.1, 7.45, 0.05, 1.6); } R('#b3ad9d', 0, 9.02, 7.8, 0.18); R('rgba(38,32,28,.5)', 0, 7.2, 7.8, 0.15); R('rgba(96,78,56,.16)', 0, 7.35, 7.8, 0.4);
      });
      // The utility plant: a long low block of smooth red brick, almost blind; the old gabled boiler hall behind it; a tan steel link; and white ribbed cooling towers over dark, wet louvres.
      const red = () => W.brick('#80463a', '#9c6a5b'), at = SC.LOOKS_AT.east;
      F.ic2_plant = sheet(16, 7.2, '#7d463d', red(), (R) => { const r = SC.rng(47); for (let i = 0; i < 34; i++) R(`rgba(${r() < 0.5 ? '70,30,22' : '222,186,166'},${0.02 + r() * 0.04})`, r() * 14, r() * 5.6, 0.6 + r() * 3, 0.5 + r() * 2); R('rgba(50,28,22,.25)', 0, 0, 16, 0.3); R('rgba(50,28,22,.30)', 8, 0, 0.05, 7.2); });
      F.ic2_hall = sheet(5, 8.4, '#8a4a3c', red(), (R, V) => { V(1.3, 1.6, 2.4, 4.4, { c: 4, r: 6, frame: '#4a4440', glass: GLASS }); R('#b9a792', 1.2, 1.42, 2.6, 0.18); R('rgba(50,28,22,.22)', 0, 0, 5, 0.5); });
      F.ic2_tan = sheet(6, 7.5, '#a89680', W.ribbed('#ab9a84', 14), (R) => { R('rgba(70,58,44,.22)', 0, 0, 6, 0.6); R('rgba(236,226,208,.2)', 0, 7.1, 6, 0.4); });
      F.ic2_cool = sheet(5.4, 11, '#c9cac5', W.smooth('#d5d6d1', 0), (R) => { const r = SC.rng(53); for (let y = 5; y < 11; y += 0.25) { R('#b4b6b1', 0, y, 5.4, 0.07); R('#e4e5e1', 0, y + 0.1, 5.4, 0.06); } for (const x of [0, 2.7]) R('#a5a7a2', x, 5, 0.06, 6); R('#2e2d28', 0, 0.9, 5.4, 4.1); for (let i = 0; i < 26; i++) R(['#4b4d3b', '#3b3a32', '#5c5a4c', '#24231f'][(r() * 4) | 0], r() * 4.6, 0.9 + r() * 3.7, 0.3 + r() * 1.4, 0.15 + r() * 0.5); for (let y = 0.9; y < 5; y += 0.68) R('#1c1b18', 0, y, 5.4, 0.07); for (const x of [0, 1.8, 3.6]) R('#6d6b60', x, 0.9, 0.08, 4.1); R('#a9a598', 0, 0, 5.4, 0.9); R('rgba(120,74,42,.22)', 1, 5, 0.5, 2.5); });
      F.ic2_pwin = sheet(1.3, 1.5, '#1f3334', W.smooth('#223738', 0), (R) => { R('#c9bba6', 0, 0, 1.3, 0.17); R('#4d2c25', 0, 0.17, 0.1, 1.33); R('#4d2c25', 0, 1.42, 1.3, 0.08); R('#41585a', 0.2, 0.3, 1, 0.5); });
      F.ic2_proll = sheet(4, 4.8, '#3d3b37', W.smooth('#3d3b37', 0), (R) => { R('#6e362d', 0, 0, 0.35, 4.8); R('#6e362d', 3.65, 0, 0.35, 4.8); R('#6e362d', 0, 4.5, 4, 0.3); R('#2a2825', 0.35, 3.9, 3.3, 0.6); for (let y = 0.1; y < 3.9; y += 0.22) R('#57544e', 0.4, y, 3.2, 0.06); });
      F.ic2_pdoor = sheet(1.2, 2.3, '#75463d', W.smooth('#75463d', 0), (R) => { R('#573029', 0, 0, 0.08, 2.3); R('#573029', 1.12, 0, 0.08, 2.3); R('#2a3233', 0.35, 1.35, 0.5, 0.5); });
      F.ic2_pvent = sheet(1.3, 3.4, '#1c1a18', W.smooth('#1c1a18', 0), (R) => { for (let y = 0.2; y < 3.4; y += 0.2) R('#3b3733', 0, y, 1.3, 0.06); R('#c9bba6', 0, 0, 1.3, 0.14); });
      const spot = at.find((q) => q[0] === 511 && q[1] === 230), plant = { k: 'ic2_plant', h: 7.2, trim: undefined, rf: '#9a978e', shaped: true, zones: [{ at: [489, 222.6, 497.4, 260], k: 'ic2_plant', h: 5.4, rf: '#a3a29a' }, { at: [497.4, 222.6, 513.2, 260], k: 'ic2_hall', h: 8.4, roof: 'gable', rc: '#8b8a80', end: '#94614f', slope: 0.4 }, { at: [494.2, 211, 512.6, 222.6], k: 'ic2_tan', h: 7.5, rf: '#a49a8a' }], add: [['drum', ...CHIMNEY, 2, 1.35, 0, 40, '#775143', '#5a4138']] };
      if (spot) spot[2] = plant; for (const [a, b, c, d, h] of TOWERS) at.push([(a + c) / 2, (b + d) / 2, { k: 'ic2_cool', h, trim: undefined, rf: '#b3b4ae', shaped: true }]); // The yard behind the plant: a small white storage shed, two white equipment units and the round steel water tank.
      F.ic2_unit = sheet(6, 3.2, '#d3d5d2', W.ribbed('#d8dad7', 18), (R) => { R('rgba(90,86,78,.25)', 0, 0, 6, 0.3); R('#5b605f', 0.7, 1.2, 1.5, 1.2); for (let y = 1.3; y < 2.4; y += 0.16) R('#8b908e', 0.7, y, 1.5, 0.05); R('#a7aba9', 3.9, 0, 0.95, 2.1); });
      F.ic2_tank = sheet(6, 8, '#cdc6b4', W.smooth('#d0c9b7', 0), () => {});
      at.push([457.6, 254.2, { k: 'ic2_unit', h: 3.4, trim: undefined, rf: '#e0e3e3', shaped: true, zones: [{ at: [452, 249, 463, 259.4], k: 'ic2_unit', h: 3.4, roof: 'gable', rc: '#e0e3e3', end: '#d3d5d2', slope: 0.24 }] }], [477, 246, { k: 'ic2_unit', h: 3.2, trim: undefined, rf: '#dfe2e1', shaped: true }], [477.6, 255.3, { k: 'ic2_unit', h: 3.2, trim: undefined, rf: '#dfe2e1', shaped: true }], [...TANK, { k: 'ic2_tank', h: 7.9, trim: undefined, rf: '#dedcd3', shaped: true }]);
      at.push([473.6, 200, { k: 'ic2_tan', h: 3.8, trim: undefined, rf: '#d2d1ca', shaped: true }]);

      // Materials Management: a long white metal shed with thin brown trim and a low gable; its south end steps back for a loading dock.
      F.ic2_shed = sheet(8, 5.4, '#d6d7d3', W.ribbed('#dadbd7', 20), (R) => { R('rgba(120,112,100,.22)', 0, 0, 8, 0.5); R('#6a5444', 0, 5.22, 8, 0.18); R('rgba(120,112,100,.25)', 3.96, 0, 0.05, 5.2); });
      F.ic2_shut = sheet(1.8, 2.3, '#4a433d', W.smooth('#4a433d', 0), (R) => { R('#6a5444', 0, 0, 0.12, 2.3); R('#6a5444', 1.68, 0, 0.12, 2.3); R('#6a5444', 0, 2.2, 1.8, 0.1); R('#2f2b28', 0.88, 0, 0.04, 2.2); });
      F.ic2_dockdoor = sheet(3, 3.4, '#8b8d8a', W.smooth('#8b8d8a', 0), (R) => { R('#5a4638', 0, 0, 0.16, 3.4); R('#5a4638', 2.84, 0, 0.16, 3.4); R('#5a4638', 0, 3.24, 3, 0.16); for (let y = 0.5; y < 3.2; y += 0.54) R('#6e706d', 0.16, y, 2.68, 0.05); });
      redo('Materials Management Facility', () => ({ k: 'ic2_shed', g: undefined, t: undefined, h: 5.4, roof: 'flat', trim: undefined, rf: '#dfe2e4', shaped: true, sides: undefined, add: [], zones: [{ at: [590, 73, 615, 123.35], k: 'ic2_shed', h: 5.4, roof: 'gable', rc: '#dfe2e4', end: '#d6d7d3', slope: 0.18 }] }));
      // Nameless buildings take their looks in turn. The ones given a look here still count, so every other building keeps the look it had.
      const mine = [[473.6, 200], [457.6, 254.2], [477, 246], [477.6, 255.3], TANK, ...TOWERS.map((q) => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2])], list = globalThis.CAMPUSES.east.buildings, turns = SC.LOOKS_EAST.other;
      const skipped = list.map((q) => { const o = SC.bounds(q.o); return /^(Materials Management|Conservation & Survey Annex|Pershing Maint)/.test(q.n) || (!q.n && mine.some(([x, y]) => x > o[0] && x < o[2] && y > o[1] && y < o[3] && o[2] - o[0] < 20)); });
      SC.LOOKS_EAST.other = (q, o, turn) => { const i = list.indexOf(q); let n = 0; for (let j = 0; j < i; j++) if (skipped[j]) n++; return turns(q, o, turn + n); };
      // Two plain sheds near 34th Street: the Survey Annex in grey ribbed steel, with a dark lean-to at its corner, and the white Pershing Maintenance shed.
      F.ic2_steel = sheet(8, 4.6, '#a4a9ab', W.ribbed('#a9aeb0', 20), (R) => { R('rgba(70,70,68,.25)', 0, 0, 8, 0.4); R('#7d8386', 0, 4.45, 8, 0.15); });
      F.ic2_bays = sheet(7, 4.4, '#d3d3cd', W.ribbed('#d7d7d1', 20), (R) => { R('#b7bab8', 0.9, 0, 3.4, 3.5); for (let y = 0.5; y < 3.5; y += 0.5) R('#989c9a', 0.9, y, 3.4, 0.04); R('#8d918f', 5.4, 0, 0.95, 2.15); R('rgba(90,84,74,.25)', 0, 0, 7, 0.35); });
      redo('Conservation & Survey Annex', () => ({ k: 'ic2_steel', g: undefined, t: undefined, h: 3.2, roof: 'flat', trim: undefined, rf: '#5d646b', shaped: true, sides: undefined, add: [], zones: [{ at: [248, 196, 266, 212.2], k: 'ic2_steel', h: 4.6, roof: 'gable', rc: '#b4bbc0', end: '#a4a9ab', slope: 0.16 }] }));
      redo('Pershing Maintenance', () => ({ k: 'ic2_shed', g: undefined, t: undefined, h: 4.4, roof: 'flat', trim: undefined, rf: '#e4e6e6', shaped: true, sides: undefined, add: [], zones: [{ at: [204, 120, 227, 139], k: 'ic2_shed', h: 4.4, roof: 'gable', rc: '#e4e6e6', end: '#d6d7d3', slope: 0.14, sides: { s: ['ic2_bays', 0, 1] } }] }));

      redo('Veterinary Medicine & Biomedical Sciences Hall', () => ({ k: 'ic2_vet', h: 9.2, trim: undefined, tint: 1, shaped: true }));
    },

    build(k) {
      const { G, map, land, scene, box, rod, at } = k, base = (n) => SC.standsAt(k, map.buildings.find((b) => b.n === n)), put = (parts, x, y, d, h) => k.add(parts, x, y, d, h - land.height(x, y)), soups = {};
      // A picture on an upright rectangle from p to q (left to right as you face it). u and v say which part of the picture shows, light how bright it is.
      const face = (key, p, q, y0, y1, [u0, u1, v0, v1] = [0, 1, 0, 1], light = 1) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / L, 0, (q[0] - p[0]) / L]; (soups[key] = soups[key] || new SC.Soup()).quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], n, [[1 - u0, v0], [1 - u1, v0], [1 - u1, v1], [1 - u0, v1]], [light, light, light]); };
      dairy(); splinter(); chaseBack(); plant(); shed();
      for (const [key, s] of Object.entries(soups)) { const m = s.mesh(SC.wallLight(new G.MeshLambertMaterial({ map: SC.facadeTexture(key), vertexColors: true, side: G.DoubleSide }))); m.castShadow = m.receiveShadow = true; m.name = 'ecicons2'; scene.add(m); }

      function dairy() {
        const h = base('UNL Dairy Store');
        // The flat street wall drawn with the building goes, and so do the bands along its foot, which ran across the openings.
        scene.traverse((m) => {
          if (!m.isMesh || m.isInstancedMesh || !m.castShadow || !m.material.map) return; if (m.material.map.wall === 'ecwest_plain') { m.visible = false; return; } if (m.material.map.wall) return;
          const a = m.geometry.attributes.position, p = a.array; if (m.geometry.index || a.count < 3000) return; let hit = false;
          for (let i = 0; i < p.length; i += 9) { let on = true; for (let j = i; j < i + 9 && on; j += 3) on = p[j] > 609 && p[j] < 639.2 && Math.abs(p[j + 2] - Y) < 0.3 && p[j + 1] < h + 0.86; if (on) { hit = true; for (let j = i; j < i + 9; j++) p[j] = p[i + (j - i) % 3]; } } if (hit) a.needsUpdate = true;
        });
        const front = (a, b, y0, y1) => { for (const [key, s, e] of [['ic2_dairyw', 0, HALF], ['ic2_dairye', HALF, LONG]]) { const p = Math.max(a, s), q = Math.min(b, e); if (q - p > 0.01) face(key, [X + p, Y], [X + q, Y], h + y0, h + y1, [(p - s) / HALF, (q - s) / HALF, y0 / TOP, y1 / TOP]); } };
        front(0, PANEL[0], 0, PORCH[2]); front(0, PORCH[0], PORCH[2], PORCH[3]); front(PORCH[1], PANEL[0], PORCH[2], PORCH[3]); front(0, PANEL[0], PORCH[3], PANEL[3]); front(PANEL[1], BAY[0], 0, BAY[3]); front(BAY[1], LONG, 0, BAY[3]); front(PANEL[1], LONG, BAY[3], PANEL[3]); front(0, LONG, PANEL[3], TOP);
        // Each opening: a back wall, two sides, a ceiling and a floor.
        const room = ([a, b, y0, y1], deep, back, [left, right], cols, dim) => { const p = X + a, q = X + b, z = Y - deep, plain = [0, deep / HALF, y0 / TOP, y1 / TOP]; face(back, [p, z], [q, z], h + y0, h + y1, undefined, dim[0]); face(left, [p, Y], [p, z], h + y0, h + y1, left === 'ecwest_plain' ? plain : undefined, dim[1]); face(right, [q, z], [q, Y], h + y0, h + y1, plain, dim[2]); put([[box(b - a, 0.1, deep), cols[0], at(0, y1 + 0.05, 0)], [box(b - a, 0.12, deep), cols[1], at(0, y0 - 0.06, 0)]], (p + q) / 2, Y - deep / 2, 0, h); };
        room(PORCH, IN, 'ic2_porch', ['ic2_arch', 'ecwest_plain'], ['#c6bba9', '#aea594'], [0.8, 1, 0.9]); room(PANEL, SUNK, 'ic2_panel', ['ecwest_plain', 'ecwest_plain'], ['#b3a48f', '#c3b8a4'], [1, 0.92, 0.92]); room(BAY, DEEP, 'ic2_bay', ['ecwest_plain', 'ecwest_plain'], ['#8d8475', '#a19c91'], [0.6, 0.7, 0.75]); put([[box(BAY[1] - BAY[0], 0.12, DEEP), '#a19c91', at(0, 0.03, 0)]], X + (BAY[0] + BAY[1]) / 2, Y - DEEP / 2, 0, h);
        const mid = (a, b) => X + (a + b) / 2, STONE = '#c6baa6';
        // A plain stone foot, the ledge under the red panel, the porch lamp, a guard at each side of the drive-through, and the cones kept in it.
        for (const [a, b] of [[0, BAY[0]], [BAY[1], LONG]]) put([[box(b - a, 1.75, 0.16), STONE, at(0, -0.15, 0)]], mid(a, b), Y + 0.04, 0, h);
        put([[box(8.76, 0.12, 0.3), '#d3c8b4', at(0, 0.8, 0)]], mid(PANEL[0], PANEL[1]), Y + 0.06, 0, h); put([[rod(0.2, 0.26, 0.34, 10), '#efe6cf', at(0, 3.94, 0)]], X + 5.6, Y - 1.8, 0, h);
        for (const a of [BAY[0] + 0.35, BAY[1] - 0.35]) put([[rod(0.09, 0.09, 1.1, 9), '#b99a3a', at(0, 0.5, 0)]], X + a, Y - 0.35, 0, h); for (const [a, z] of [[6.9, 1.6], [7.25, 1.9], [7, 2.3]]) put([[rod(0.04, 0.17, 0.7, 8), '#c4562c', at(0, 0.37, 0)], [box(0.38, 0.05, 0.38), '#3a3532', at(0, 0.03, 0)]], X + BAY[0] + a, Y - z, 0, h);
      }

      // The utility plant's street wall, its flues, and the gear on and beside the cooling towers.
      function plant() {
        const b = map.buildings.find((q) => { const o = SC.bounds(q.o); return !q.n && Math.abs(o[0] - 486.3) < 0.5 && Math.abs(o[1] - 189.1) < 0.5; }), h = SC.standsAt(k, b), x = (y) => 535.46 + (y - 224.5) * 0.0118, up = Math.max(h, land.height(536.4, 240) - 0.05);
        const on = (key, y, w, y0, y1) => face(key, [x(y + w / 2), y + w / 2], [x(y - w / 2), y - w / 2], up + y0, up + y1);
        for (const y of [254, 252.1, 250.2, 248.3, 246.4, 234.2, 232]) on('ic2_pwin', y, 1.3, 2, 3.5); on('ic2_pdoor', 242.6, 1.2, 0, 2.3); on('ic2_proll', 239.2, 4, 0, 4.8); on('ic2_proll', 228.4, 3.2, 0.8, 4.4); face('ic2_pvent', [532.6, 258.43], [533.9, 258.42], up + 1.6, up + 5);
        // The tank's round steel shell, welded in rings, with a shallow lid, a rail and a ladder.
        const drum = [[new G.CylinderGeometry(5.78, 5.78, 8, 40, 1, true), '#cfc8b6', at(0, 4, 0)], [new G.CylinderGeometry(0.3, 5.9, 0.7, 40, 1, true), '#dcdad1', at(0, 8.32, 0)], [new G.TorusGeometry(5.7, 0.04, 3, 32), '#a9a493', at(0, 9, 0, Q, 0, 0)], [new G.CylinderGeometry(5.95, 5.95, 0.3, 40), '#a8a59b', at(0, 0.02, 0)]];
        for (const y of [2, 4, 6]) drum.push([new G.TorusGeometry(5.78, 0.025, 3, 40), '#b3ab98', at(0, y, 0, Q, 0, 0)]); for (let i = 0; i < 16; i++) drum.push([box(0.04, 1, 0.04), '#a9a493', at(Math.cos(i * Math.PI / 8) * 5.7, 8.5, Math.sin(i * Math.PI / 8) * 5.7)]); for (const u of [-0.22, 0.22]) drum.push([box(0.05, 9, 0.05), '#a9a493', at(u, 4.5, 5.95)]); for (let y = 0.4; y < 9; y += 0.4) drum.push([box(0.44, 0.04, 0.04), '#a9a493', at(0, y, 5.95)]);
        put(drum, ...TANK, 0, SC.standsAt(k, map.buildings.find((q) => { const o = SC.bounds(q.o); return !q.n && Math.abs(o[0] - 506.5) < 0.2 && Math.abs(o[1] - 273.9) < 0.2; })));
        const GREY = '#8d8f8b', far = [[box(1.6, 0.8, 6), '#b3aa9b', at(1.3, 0.35, 0.4)], [box(1.4, 1.8, 1.9), '#3c5142', at(1.35, 1.65, 2.2)], [box(1.5, 0.08, 2), '#4b6251', at(1.35, 2.58, 2.2)]]; for (const [y, z] of [[-6.5, 5.4], [-14, 5.4], [-25, 5.4], [2, 5.4]]) far.push([box(0.2, 0.34, 0.34), '#6f6a5c', at(0.1, z, -y)]); put(far, x(228.4), 228.4, 0, up);
        for (const y of [231, 238, 246]) put([[rod(0.42, 0.42, 5, 10), '#a9aba7', at(0, 10, 0)], [rod(0.48, 0.48, 0.14, 10), '#7d5b45', at(0, 12.46, 0)]], 508.4, y, 0, h);
        for (const [a, y0, c, y1, H] of TOWERS) {
          const o = [], cx = (a + c) / 2, cy = (y0 + y1) / 2, w = c - a, d = y1 - y0, low = SC.standsAt(k, map.buildings.find((q) => !q.n && Math.abs(q.o[0][0] - (H > 10 ? 530.2 : 530)) < 0.15 && Math.abs(q.o[0][1] - y0) < 0.6));
          // Two flared fan stacks, each a white shell on ribs and hoops with the fan dark inside it.
          for (const s of [-w / 4, w / 4]) { o.push([new G.CylinderGeometry(3.3, 2.75, 2.7, 20, 1, true), '#d3d4cf', at(s, H + 1.35, 0)], [new G.CylinderGeometry(3.05, 2.85, 0.1, 20), '#33342f', at(s, H + 1.9, 0)]); for (let i = 0; i < 18; i++) { const g = i * Math.PI / 9; o.push([box(0.07, 2.72, 0.09), '#a9aba5', at(s + Math.cos(g) * 3.06, H + 1.35, Math.sin(g) * 3.06, 0, -g, -0.2)]); } for (const [r, y] of [[2.92, 0.6], [3.1, 1.5], [3.3, 2.62]]) o.push([new G.TorusGeometry(r, 0.05, 3, 20), '#b2b4ae', at(s, H + y, 0, Q, 0, 0)]); }
          for (const z of [0.6, 1.1]) for (const s of [-1, 1]) o.push([box(w, 0.05, 0.05), GREY, at(0, H + z, s * d / 2)], [box(0.05, 0.05, d), GREY, at(s * w / 2, H + z, 0)]); for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) o.push([box(0.05, 1.1, 0.05), GREY, at((i / 6 - 0.5) * w, H + 0.55, s * d / 2)]);
          // The yellow caged ladder up its street end.
          const YEL = '#c0a24a', L = w / 2 + 0.12, z = H > 10 ? -d / 2 + 1.2 : d / 2 - 1.2; for (const s of [-0.22, 0.22]) o.push([box(0.05, H + 1, 0.05), YEL, at(L, (H + 1) / 2, z + s)]); for (let y = 0.4; y < H; y += 0.5) o.push([box(0.04, 0.04, 0.44), YEL, at(L, y, z)]); for (let y = 2.6; y < H + 1; y += 0.9) o.push([new G.TorusGeometry(0.36, 0.025, 3, 8), YEL, at(L + 0.3, y, z, Q, 0, 0)]); for (const [u, v] of [[0.66, 0], [0.4, 0.34], [0.4, -0.34]]) o.push([box(0.04, H - 1.6, 0.04), YEL, at(L + u, 2.6 + (H - 1.6) / 2, z + v)]);
          put(o, cx, cy, 0, low);
          // Water mains: a fat silver pipe along the foot, one rust-red riser and one silver one.
          if (H > 10) put([[rod(0.42, 0.42, 18, 10), '#b9bcba', at(2, 0.95, -5.4, Q, 0, 0)], [rod(0.3, 0.3, 7.6, 10), '#5f4032', at(1, 4.4, 2.6)], [rod(0.3, 0.3, 1.4, 10), '#5f4032', at(0.4, 8.1, 2.6, 0, 0, Q)], [rod(0.4, 0.4, 5, 10), '#b9bcba', at(2, 3.2, -13.4)], [rod(0.4, 0.4, 2.2, 10), '#b9bcba', at(1, 5.7, -13.4, 0, 0, Q)], ...[0, 4.5, 9, 13.5].map((q) => [box(0.5, 0.9, 0.3), '#a9a598', at(2, 0.3, 2.6 - q)])], c, cy, 0, low);
        }
      }

      // The Materials Management shed's front bay, which rises to the ridge, with the loading dock beside it.
      function shed() {
        const h = base('Materials Management Facility'), X = [602.9, 614], Y = [123.3, 129.4], top = h + 5.4, peak = top + 2;
        const g = new G.BufferGeometry(), P = [], tri = (...v) => v.forEach((q) => P.push(...q)), w = X[1] - X[0], d = Y[1] - Y[0], a = [0, 0, d], b = [w, 0, d - 0.5], c = [0, 2, d], e = [-3.4, 0, 0], f = [0, 2, 0], n = [w, 0, 0], m = [-3.4, 1.39, 0];
        tri(a, b, c); tri(e, a, c); tri(e, c, m); tri(m, c, f); tri(c, b, n); tri(c, n, f); g.setAttribute('position', new G.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new G.Float32BufferAttribute(new Array((P.length / 3) * 2).fill(0), 2)); g.computeVertexNormals(); put([[g, '#dcdedb', at(0, 0, 0)]], X[0], Y[0], 0, top);
        const L = Math.hypot(w, 2), tilt = -Math.atan2(2, w); put([[box(L + 0.1, 0.16, 0.12), '#5f4a3b', at(w / 2, 1.02, d - 0.22, 0, 0.045, tilt)], [box(0.12, 7.3, 0.12), '#5f4a3b', at(-0.02, 1.9 - 3.65, d + 0.02)], [box(0.12, 5.4, 0.12), '#5f4a3b', at(w + 0.02, -2.7, d - 0.48)]], X[0], Y[0], 0, top);
        face('ic2_dockdoor', [600.3, 124.86], [601.75, 127.5], h + 1.15, h + 4.5); face('ic2_shut', [592.2, 123.44], [594, 123.44], h + 1.15, h + 3.4);
        put([[box(8.6, 1.15, 5.6), '#b9b5ab', at(-1.4, 0.57, 0)], [box(0.05, 0.05, 5.4), '#5f4a3b', at(-5.6, 2.1, 0)], [box(6.4, 0.05, 0.05), '#5f4a3b', at(-2.4, 2.1, 2.7)], ...[-5.6, -3.5, -1.4, 0.8].map((u) => [box(0.05, 1, 0.05), '#5f4a3b', at(u, 1.62, 2.7)]), [box(0.3, 0.4, 0.12), '#2c2c2a', at(1.6, 0.8, 2.84)]], 597.1, 126.2, 0, h);
      }

      // Chase Hall's street side: a dock door near each end, a small door behind a yellow rail, an opening bricked up round a pair of doors, and three hooded lamps.
      function chaseBack() {
        const h = base('Chase Hall'), y = (x) => 341.21 - (x - 424) * 0.01632, on = (key, x, w, y1) => face(key, [x + w / 2, y(x + w / 2)], [x - w / 2, y(x - w / 2)], h, h + y1);
        on('ic2_dock', 458.8, 2, 3.4); on('ic2_dock', 426.7, 2, 3.4); on('ic2_exit', 453.9, 1.1, 2.2); on('ic2_walled', 442.8, 3.4, 3.7);
        const lamp = [[box(0.5, 0.24, 0.42), '#6d6a64', at(0, 4.55, -0.5)], [box(0.07, 0.07, 0.4), '#4b4843', at(0, 4.6, -0.2)], [box(0.36, 0.03, 0.3), '#d8d2bd', at(0, 4.42, -0.5)]]; for (const x of [456.3, 445.6, 432]) put(lamp, x, y(x), 0, h);
        const rail = [], YEL = '#b9a24c'; for (const x of [-1.2, -0.4, 0.4, 1.2]) rail.push([rod(0.025, 0.025, 1.05, 6), YEL, at(x, 0.52, 0)]); for (const q of [0.55, 1.05]) rail.push([rod(0.025, 0.025, 2.4, 6), YEL, at(0, q, 0, 0, 0, Q)]); put(rail, 453.9, y(453.9) - 1.3, 0, h);
      }

      function splinter() {
        const h = base('Splinter Laboratories'), y = (x) => 238.17 - (x - 362) * 0.0066, wall = (key, a, b, y0, y1, n = 1) => { for (let i = 0; i < n; i++) { const p = a + ((b - a) * i) / n, q = p + (b - a) / n; face(key, [p, y(p)], [q, y(q)], h + y0, h + y1); } };
        wall('ic2_pane', 362.4, 380.4, 4.95, 6.05, 6); wall('ic2_pane', 432, 452.6, 4.95, 6.05, 7); wall('ic2_gate', 364, 370.4, 0, 4.6);
put([[box(1.9, 4.9, 0.12), '#66766f', at(0, 2.45, 0)], [box(0.08, 4.9, 0.16), '#4f5d57', at(0, 2.45, 0)]], 381.6, y(381.6) - 0.02, 0, h);
        // The back: panes and an open bay at the west end, seen from the lot.
        for (let i = 0; i < 9; i++) face('ic2_pane', [392 - i * 3.2, 215.1], [388.8 - i * 3.2, 215.1], h + 4.95, h + 6.05); face('ic2_dark', [372, 215.08], [366.6, 215.08], h, h + 4.4);
        // Two half-round shelters with standing seams: the green one in front, over the walk, gets only its seams; the red one behind is closed at both ends.
        const seam = (R, r) => new G.TorusGeometry(R, r, 3, 6, Q), hut = []; for (let x = -11.4; x <= 11.5; x += 0.95) hut.push([seam(2.21, 0.028), '#51615a', at(x, 0.6, 0, 0, -Q, 0)]); k.add(hut, 405.5, 237.9);
        const L = 24.7, R3 = 3, red = [[new G.CylinderGeometry(R3, R3, L, 10, 1, true, Q, Q), '#8c4334', at(0, 0.5, 0, 0, 0, Q)], [new G.CircleGeometry(R3, 8, 0, Q), '#823d2f', at(L / 2, 0.5, 0, 0, Q, 0)], [new G.CircleGeometry(R3, 8, Q, Q), '#823d2f', at(-L / 2, 0.5, 0, 0, -Q, 0)]];
        for (let x = -11.9; x <= 12; x += 0.95) red.push([seam(R3 + 0.01, 0.03), '#6f3226', at(x, 0.5, 0, 0, Q, 0)]); put(red, 406.35, 215.25, 0, h);
      }
    } });
})((globalThis.SC = globalThis.SC || {}));
