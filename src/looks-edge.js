// Buildings the map has no name for, or that stand in the blocks around campus: [a point inside it, across and down the map, its look].
(function (SC) {
  'use strict';
  const BROWN = '#7c5a4c', DARK = '#454b55', PALE = '#eceae4';
  const tudor = { k: 'el_timber', h: 9.1, roof: 'gable', rc: '#6b4e44', end: '#cfc3a7', loose: true }, walkup = { k: 'casement', tint: 0.9, h: 9, roof: 'gable', rc: '#6b4e44', loose: true }, garage = { k: 'el_garage', h: 3.2, roof: 'gable', rc: '#6b4e44', end: '#c9bda2' };
  SC.LOOKS_AT = {
    east: [
      [511, 230, { k: 'boiler', h: 9, trim: '#6a372b', rf: '#77736c', add: [['drum', 505, 215, 2.7, 1.9, 0, 44, '#94543f', '#6d3a2c'], ['lump', 522, 240, 9, 9, 9, 12, '#a9adae'], ['drum', 528, 205, 2, 2, 0, 8, '#a9adae']] }],
      [200, -4, { k: 'parksglass', g: 'parksbase', h: 8, trim: '#4a3f36', eave: 2.2, rf: '#8f8a80' }], [261, 20, { k: 'parksglass', g: 'parksbase', h: 7, trim: '#4a3f36', eave: 1.6, rf: '#8f8a80', add: [['lump', 233, 8, 5, 5, 4, 7, '#33383b']] }],
      [912, 205, { k: 'tank', h: 1.6, roof: 'barrel', rc: '#eef0ee', loose: true }], [1350, 552, { k: 'tank', h: 1.2, roof: 'barrel', rc: '#e6ece9', loose: true }], [978, 228, { k: 'shed', h: 3.4, roof: 'gable', rc: '#eceeec' }], [980, 272, { k: 'dark', h: 3.4, roof: 'gable', rc: DARK }],
      [760, -172, { k: 'tan', h: 2.8, roof: 'gable', rc: '#4f7a5c' }], [772, -173, { k: 'tan', h: 2.8, roof: 'gable', rc: '#4f7a5c' }],
      // Leighton District, two blocks joined by a bridge at the second floor, and its neighbours.
      [1580, -185, { k: 'siding', h: 17.2 }], [1577, -110, { k: 'siding', h: 17.2 }], // area-ec-edge.js gives these two their walls.
      [1486, -185, { k: 'plainwall', h: 5.1 }], [1669, -198, { k: 'tanfront', h: 4.6 }], [1702, -218, { k: 'tanfront', h: 4.6 }], [1687, -115, { k: 'turqwall', h: 5, trim: '#6fa19c', rf: PALE, add: [['words', 's', 'LAUNDRY', { y: 4.3, size: 0.6, col: '#1d1f21' }]] }],
      // The timbered flats on Leighton Avenue, some with cross gables, and their long low garages.
      ...[[1391, -216, 'n', 's'], [1367, -217, 'n', 's'], [1390, -164, 'e', 'w'], [1389, -139, 'e', 'w'], [1339, -176], [1321, -191], [1319, -260, 'n', 's'], [1346, -260, 'n', 's']].map(([x, y, ...g]) => [x, y, { ...tudor, add: g.map((side) => ['gable', side, 7]) }]), ...[[1259, -257], [1216, -270], [1270, -218]].map((p) => [...p, walkup]), ...[[1320, -225], [1370, -262], [1404, -254], [1358, -160], [1388, -185]].map((p) => [...p, garage]),
      [1600, -263, { k: 'buff', h: 9, roof: 'gable', rc: '#dedbd2' }], [1649, -256, { k: 'brickband', tint: 0.85, h: 4.6, rf: '#5a5048' }], [1638, -247, { k: 'plainwall', tint: 1.1, h: 5, rf: PALE }], [1749, 665, { k: 'checker', g: 'tanfront', h: 17, trim: '#3a3d40', rf: PALE }], [908, -317, { k: 'siding', h: 9.4, roof: 'gable', rc: '#6f5a4e', loose: true }],
    ],
    city: [
      // The north side: the cooling tower on 14th Street, the rowing boathouse and the service buildings.
      [613, 312, { k: 'cooling', h: 11, trim: '#dfe2e2', rf: '#c9cdce', add: [301, 308.5, 316, 323.5].map((y) => ['drum', 613, y, 2, 1.8, 11, 12.9, '#eef0f0']) }], [923, 241, { k: 'shed', h: 4.5, roof: 'gable', rc: '#eceeec' }], [1095, 50, { k: 'dark', tint: 1.25, h: 5.6, trim: '#5a4e45', rf: '#77736c' }], [985, -7, { k: 'boiler', tint: 1.25, h: 6, trim: '#b0654c', rf: PALE }],
      // Across P Street.
      [551, 1279, { k: 'ornate', g: 'greyfront', tint: 0.9, h: 40, trim: '#c9bca2', rf: PALE, add: [['box', 0.72, 5, '#b9a98f'], ['box', 0.45, 8, '#b9a98f']] }], [240, 1272, { k: 'redsmall', g: 'tanfront', t: 'ornate', h: 46, trim: '#e6ddc8', rf: PALE }], [83, 1286, { k: 'ornate', tint: 0.94, h: 18, trim: '#d5c9b0', eave: 0.6, rf: PALE }],
      [664, 1262, { k: 'goldbrick', tint: 0.72, g: 'greyfront', h: 11, trim: '#8d857d', eave: 0.6, rf: PALE }], [720, 1279, { k: 'whitewindow', tint: 1.1, h: 12, trim: '#eceae4', rf: PALE, add: [['words', 'n', 'HISTORY MUSEUM', { y: 10.6, size: 0.7, col: '#33302c' }]] }], [1179, 1285, { k: 'precastdeck', h: 16, trim: '#b9b1a0', rf: '#a9a69e' }], [435, 1276, { k: 'precastdeck', h: 17, trim: '#c9b99a', rf: '#a9a69e', add: [['plate', 'n', 0, 1, 4, 5.6, 0.3, '#8a4a42']] }], [120, 1212, { k: 'tanfront', h: 5, trim: '#d2bd98', eave: 1.8, rf: '#c9b594' }],
      // P and Q Streets, 10th to 14th. The blocks on Q from 10th to 13th are in area-haymarket.js.
      [320, 1136, { k: 'lied74', g: 'greyfront', h: 74, trim: '#c5bfb2', rf: PALE }], 
      [300, 1210, { k: 'goldbrick', g: 'redfront', h: 16, trim: '#d5c5a0', rf: '#6b6a66', zones: [{ at: [283, 1180, 318, 1205], k: 'kindler', g: 'darkfront', t: 'balcony', h: 21, trim: '#7d8a96', rf: PALE }] }],
      [324, 1200, { k: 'goldbrick', g: 'tanfront', tint: 1.1, h: 8.5, trim: '#e2d6bb', rf: '#8d8a84' }],
      [429, 1146, { k: 'factorywin', g: 'darkfront', h: 9, trim: '#d0cabd', rf: PALE }],
      [429, 1170, { k: 'goldbrick', g: 'tanfront', h: 16, trim: '#c9bda4', rf: '#6b6a66' }],
      [422, 1205, { k: 'swanson', g: 'greyfront', h: 8.5, trim: '#c9c0ac', rf: PALE, zones: [{ at: [405, 1181, 440, 1201], k: 'whitewindow', g: 'greyfront', tint: 1.1, h: 16, trim: '#e6e2d6', rf: PALE, add: [['words', 'w', 'OFFICES', { y: 13.6, size: 0.7, col: '#55585a' }]] }] }],
      [445, 1205, { k: 'ornate', g: 'darkfront', h: 10, trim: '#e6ddc8', rf: PALE, zones: [{ at: [436, 1181, 454, 1204], k: 'balcony', h: 19, tint: 1.15, trim: '#eceae4', rf: PALE }], add: [['crest', 's']] }],
      [460, 1206, { k: 'goldbrick', tint: 0.72, g: 'redfront', h: 12, trim: '#8a4238', rf: '#6b6a66' }], [475, 1206, { k: 'loft', g: 'tanfront', h: 8, trim: '#c9a27c', rf: '#6b6a66' }], [490, 1206, { k: 'barebrick', g: 'tanfront', h: 8, trim: '#c9bda4', rf: '#6b6a66' }],
      // The Larson Building and Parkhaus are one garage with flats on the roof.
      [585, 1160, { k: 'towndeck', g: 'greyfront', h: 26, trim: '#c4baa9', rf: '#8f8b84', add: [['words', 'n', 'PARKING', { at: 0.12, y: 24.4, size: 0.9, col: '#33302c' }], ['lump', 583, 1140.5, 62, 7, 26, 33, '#55585c'], ['lump', 583, 1170, 62, 7, 26, 33, '#55585c']] }], [532, 1158, { k: 'towndeck', g: 'greyfront', h: 26, trim: '#c4baa9', rf: '#8f8b84', add: [['patch', 'w', 'kindler', 0, 0.34, 4.6, 24, 0.3], ['words', 'w', 'PARKING', { at: 0.62, y: 5, size: 0.9, col: '#e6c35a' }], ['lump', 536, 1158, 9, 36, 26, 33, '#55585c']] }],
      [583, 1206, { k: 'goldbrick', g: 'tanfront', h: 9, trim: '#d5c5a0', rf: '#6b6a66' }], [599, 1206, { k: 'barebrick', tint: 0.75, g: 'darkfront', h: 8.5, trim: '#8a6a55', rf: '#6b6a66' }], [612, 1206, { k: 'loft', g: 'redfront', h: 12.5, trim: '#d8cdb4', rf: '#6b6a66' }],
      [566, 1087, { k: 'rubblebase', h: 4.5, roof: 'gable', rc: '#5a5f66', loose: true }], [600, 1093, { k: 'redfront', h: 4.5, trim: '#3a3b3e', rf: PALE, add: [['plate', 's', 0, 1, 3.4, 4.7, 0.3, '#3a3b3e']] }],
      // 14th Street to the Parkway.
      [795, 1185, { k: 'andersen', h: 13, trim: '#d6cfc0', rf: PALE, sides: { s: ['buffblank', 0, 1], n: ['buffblank', 0, 1] }, add: [['canopy', 'w', { w: 13, out: 4, y: 4.5, th: 0.4, col: '#e2ddd0' }], ['stairs', 'w', { w: 12, n: 4, y: 0.6 }], ['words', 's', 'N', { at: 0.14, y: 11, size: 1.5, out: 0.3 }], ['words', 's', 'COLLEGE OF JOURNALISM', { at: 0.64, y: 11.6, size: 0.42, col: '#2c2a28' }], ['words', 's', 'AND MASS COMMUNICATIONS', { at: 0.64, y: 10.8, size: 0.42, col: '#2c2a28' }], ['penthouse', 2.6, '#a9a196']] }],
      [700, 1206, { k: 'museum', h: 12, trim: '#e6e4e0', rf: PALE, add: [['canopy', 's', { at: 0.7, w: 9, out: 3, y: 3.6, col: '#4c6f8c', posts: 3, pc: '#9b4a35' }], ['words', 's', "CHILDREN'S MUSEUM", { at: 0.35, y: 9.6, size: 0.8, col: '#2f6fae' }]] }],
      [655, 1155, { k: 'barebrick', h: 4.5, trim: '#7a4335', rf: '#8d8a84' }], [686, 1150, { k: 'plainwall', h: 3.4, roof: 'hip', rc: '#b06a48', sides: { w: ['tanfront', 0, 1], n: ['tanfront', 0, 1] } }],
      [714, 1153, { k: 'tanfront', h: 4, roof: 'gable', rc: '#a9aaa6', loose: true }], [946, 1166, { k: 'greyfront', h: 5, trim: '#8d8a84', rf: PALE }],
      [922, 1208, { k: 'tanfront', tint: 0.88, h: 4.6, trim: '#c9bda4', rf: PALE }], [957, 1207, { k: 'plainwall', tint: 0.98, h: 5.5, trim: '#c0a27c', rf: '#6b6a66', sides: { s: ['redfront', 0, 1], e: ['olive', 0, 1] } }], [984, 1211, { k: 'darkfront', h: 3.6, rf: '#4d4a46' }],
      [1052, 1161, { k: 'darkfront', h: 4.4, trim: '#33302c', rf: PALE }], [1036, 1219, { k: 'creditu', g: 'porchglass', h: 8.5, trim: '#eceae4', rf: PALE, add: [['tower', 1024, 1226, { w: 5, h: 9.6, col: '#b0714c', band: null }]] }],
      ...[[1090, 1158, 'se'], [1100, 1207, 'sw'], [1181, 1208, 'se'], [1180, 1264, 'nw']].map(([x, y]) => [x, y, { k: 'academy', g: 'academybase', h: 17, trim: '#f0f0ee', eave: 0.9, rf: PALE, sides: { w: ['academyred', 0, 0.22], e: ['academyred', 0.78, 1] } }]),
      [1164, 1160, { k: 'firest', h: 7.5, trim: '#c9c1b1', rf: PALE, add: [['words', 'n', 'FIRE STATION', { y: 6.4, size: 0.7, col: '#b5202c' }]] }], [1199, 1151, { k: 'redfront', tint: 0.9, h: 4, roof: 'hip', rc: '#6d7466', loose: true, add: [['words', 'e', 'BICYCLES', { y: 3.6, size: 0.7, col: '#ffffff' }]] }], [1287, 1206, { k: 'shed', tint: 0.95, h: 4.4, roof: 'gable', rc: '#c3b496' }],
      [1302, 1050, { k: 'precastdeck', g: 'rubblebase', h: 15, trim: '#c0b6a4', rf: '#a9a69e' }], [798, 628, { k: 'fomer', g: 'fomerbase', h: 8, trim: '#b9ab97', rf: PALE, add: [['lump', 816, 640, 7, 12, 0, 10.6, '#94503f'], ['canopy', 's', { at: 0.3, w: 8, out: 2.6, y: 3, th: 1, col: '#b9ab97', posts: 2 }]] }],
      [958, 906, { k: 'barebrick', tint: 0.95, h: 8.4, trim: '#f3f0e7', roof: 'gable', rc: '#77797b', loose: true, sides: { e: ['casement', 0, 1], w: ['casement', 0, 1], n: ['casement', 0, 1] }, add: [['chimneys', 13, '#8a4c3e', [958, 899]], ['words', 'n', 'ΑΩ', { at: 0.7, y: 6, size: 0.9, col: '#f3f0e7' }]] }],
      [1313, 758, { k: 'glass', h: 3.6, rf: '#dfe6e4', add: [['ridges', [1286, 743, 1340, 773], 5, 2, '#e4eceb', true]] }], 
    ],
  };
})((globalThis.SC = globalThis.SC || {}));
