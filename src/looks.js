// What each building on City Campus looks like (looks-east.js has East Campus). Classroom buildings and halls follow Street View, UNL's photo archive
// and its historic buildings pages where those show them; the rest are a best guess.
(function (SC) {
  'use strict';
  // k: wall  g: ground floor wall  far: wall at the middle of the north and south fronts  h: height in metres
  // roof: flat, hip, gable or barrel  rc: roof colour  loose: slope it over an uneven footprint too
  // trim: band colour, or none  add: extra parts  t: top floor wall  eave: how far the roof edge hangs over
  // sides: a different wall on part of one side, as [wall, from, to] along that side
  const CREAM = '#ddd0b4', SLATE = '#4c5158', TILE = '#8d3f2c', RED = '#93302a', BROWN = '#5f4d40', GREEN = '#5f7f6e';
  const LOOKS = {
    'Don Love Memorial Library': { k: 'georgian', far: 'piers', trim: CREAM, add: [['cupola']] },
    'Hamilton Hall': { k: 'ribs', h: 40, trim: '#f3f1ea', add: [['penthouse', 7, '#e6e4db']] },
    'Oldfather Hall': { k: 'tower', h: 52, trim: '#e2d8c3', add: [['penthouse', 5, '#8d7a6b']] },
    'Manter Hall': { k: 'manter', trim: '#c3b192', add: [['penthouse', 5, '#b5a486']] },
    'Louise Pound Hall': { k: 'classical', tint: 0.92, trim: CREAM, add: [['columns', 'w', 12]] },
    'Sheldon Museum of Art': { k: 'arches', h: 13, trim: '#f4eedf' },
    'Andrews Hall': { k: 'classical', trim: CREAM, roof: 'hip', rc: TILE, add: [['columns', 's', 4]] },
    'Burnett Hall': { k: 'classical', tint: 1.06, trim: CREAM, roof: 'hip', rc: TILE, add: [['columns', 'n', 4]] },
    'Avery Hall': { k: 'classical', tint: 1.12, trim: '#cdb994', add: [['columns', 'e', 8]] },
    'Bessey Hall': { k: 'georgian', tint: 0.92, trim: CREAM, add: [['crest', 'n'], ['crest', 's']] },
    'Morrill Hall': { k: 'classical', trim: CREAM, add: [['columns', 'n', 6, 1.2]] },
    'NU Coliseum': { k: 'georgian', h: 17, trim: CREAM, roof: 'barrel', rc: '#77736a', add: [['columns', 's', 10, 1]] },
    'Lee & Helene Sapp Recreation Facility': { k: 'brickband', trim: CREAM },
    'Benton Hall': { k: 'georgian', roof: 'hip', rc: SLATE, trim: CREAM, add: [['dormers']] },
    'Fairfield Hall': { k: 'georgian', roof: 'hip', rc: SLATE, trim: CREAM, add: [['dormers']] },
    'Seaton Hall': { k: 'georgian', roof: 'hip', rc: SLATE, trim: CREAM, h: 10, add: [['dormers']] },
    'Selleck Hall': { k: 'casement', tint: 0.94, h: 14, trim: '#d9c9a9' },
    'Neihardt Residence Center': { k: 'georgian', trim: '#f1ede2', roof: 'hip', rc: SLATE, add: [['columns', 'w', 6, 0.9], ['lantern']] },
    'Raymond Hall': { skip: true }, 'Love Hall': { skip: true }, 'Heppner Hall': { skip: true },
    'Kauffman Academic Residential Center': { k: 'georgian', h: 12, trim: CREAM, tint: 1.06, roof: 'hip', rc: SLATE, loose: true, add: [['gable', 'n', 12], ['columns', 'n', 7, 0.8]] },
    'Military and Naval Science Building': { k: 'casement', tint: 0.8, trim: CREAM },
    'Utility Plant': { k: 'works', h: 15, trim: '#a78a72', add: [['stack', 34]] },
    'Teachers College Hall': { k: 'classical', tint: 1.1, trim: CREAM, add: [['columns', 's', 4]] },
    'Henzlik Hall': { k: 'brickband', tint: 1.14, h: 9, trim: '#e6e2d6' },
    'Carolyn Pope Edwards Hall': { k: 'brickband', g: 'glass', tint: 1.1, h: 16, trim: '#5b6165' },
    'Howard L. Hawks Hall': { k: 'limestone', h: 18, trim: '#e0d3b6', sides: { w: ['glass', 0, 0.55], n: ['glass', 0, 0.5] } },
    'Canfield Administration Building North': { k: 'ribbon', trim: '#c9c0ac' }, 'Canfield Administration Building South': { k: 'brickband', trim: CREAM },
    'Nebraska Union': { k: 'georgian', far: 'classical', tint: 1.04, trim: CREAM },
    'Richards Hall': { k: 'iron', trim: '#a9573b', rc: RED, add: [['gable', 's', 13], ['gable', 'n', 13]] },
    'Architecture Hall West': { k: 'casement', tint: 1.04, trim: '#b9674a', add: [['crest', 's']] },
    '@oldlibrary': { k: 'romanesque', h: 13, trim: '#a8583c', roof: 'hip', rc: SLATE, loose: true, add: [['gable', 'e', 9], ['turret']] },
    'Architecture Hall Link': { k: 'glass' },
    'Brace Laboratory': { k: 'tan', trim: '#e0d3b6' }, 'Behlen Laboratory of Physics': { k: 'brut' },
    'Westbrook Music Building': { k: 'slots', h: 11, trim: '#ece7da', add: [['columns', 'w', 6, 0.8]] }, 'Kimball Recital Hall': { k: 'panel', g: 'glass', h: 12 },
    'Lied Center for Performing Arts': { k: 'panel', g: 'curtain', h: 17, add: [['box', 0.52, 10, '#c9b899']] },
    'Woods Art Building': { k: 'ribbon', trim: '#eeeae0' },
    'Temple Building': { k: 'classical', tint: 1.04, trim: '#d8c9a8', add: [['columns', 'w', 6, 1], ['mass', 0.6, 0.72, 20, 16, -3, 21, '#9b5740']] },
    'Johnny Carson Center for Emerging Media Arts': { k: 'dark', trim: '#2f2f31' },
    'Alexander Building': { k: 'cream', trim: '#8f7f60' },
    'Kiewit Hall': { k: 'glass', g: 'curtain', h: 25, trim: '#33424d', add: [['penthouse', 4, '#5d6a72']] },
    'Othmer Hall': { k: 'casement', g: 'arcade', tint: 1.02, h: 16, trim: '#ddd5c2', add: [['bays', 'w', 2]] },
    'Nebraska Hall': { k: 'factory', trim: '#cfc0a2', sides: { w: ['casement', 0, 1] }, add: [['mass', 0.03, 0.5, 5, 9, -3, 28, '#97503d']] },
    'Scott Engineering Center': { k: 'casement', tint: 0.94, trim: '#cdc6b7', sides: { n: ['glass', 0, 0.5] }, add: [['penthouse', 4, '#9c978b']] }, 'Engineering Research Center': { k: 'casement', trim: '#cdc6b7' },
    'Jorgensen Hall': { k: 'brickband', g: 'ribbon', tint: 0.95, h: 15, trim: '#d8d0be' },
    'Abel Residence Hall': { k: 'hooded', g: 'posts', h: 41, tint: 1.1, trim: '#ddd5c4', add: [['penthouse', 3.5, '#bfb6a3']] }, 'Sandoz Residence Hall': { k: 'hooded', g: 'posts', h: 34, tint: 1, trim: '#ddd5c4', add: [['penthouse', 3.5, '#bfb6a3']] },
    'Knoll Residence Hall': { k: 'suites', g: 'ashlar', t: 'stucco', h: 16.5, tint: 1, trim: '#e8dfc4', eave: 1.1, rc: '#5f5a50' }, 'University Suites': { k: 'suites', g: 'ashlar', t: 'stucco', h: 16.5, tint: 1.06, trim: '#e8dfc4', eave: 1.1, rc: '#5f5a50' }, 'The Courtyards': { k: 'siding', g: 'casement', h: 13, trim: '#e8dfc9', roof: 'gable', rc: '#6b6a66' }, 'The Village': { k: 'village', g: 'ashlar', h: 14, trim: '#ddd2b6', roof: 'gable', rc: '#7a6a5a', loose: true },
    'Harper Residence Hall': { k: 'hooded', g: 'posts', h: 33, tint: 1, trim: '#ddd5c4', add: [['penthouse', 3.5, '#bfb6a3']] }, 'Schramm Residence Hall': { k: 'hooded', g: 'posts', h: 33, tint: 0.97, trim: '#ddd5c4', add: [['penthouse', 3.5, '#bfb6a3']] }, 'Smith Residence Hall': { k: 'hooded', g: 'posts', h: 33, tint: 1.03, trim: '#ddd5c4', add: [['penthouse', 3.5, '#bfb6a3']] },
    'Harper Dining Center': { k: 'brut', g: 'posts', tint: 1.24, h: 8, trim: '#ddd5c4' }, 'Eastside Suites': { k: 'suites', g: 'ashlar', t: 'stucco', h: 17, tint: 0.95, trim: '#e8dfc4', eave: 1.1, rc: '#5f5a50' },
    'The 50/50': { k: 'office', g: 'shop', h: 20 }, 'Willa S. Cather Dining Center': { k: 'glass', trim: '#7b4335' }, 'Abel and Sandoz Food Service Building': { k: 'curtain' }, 'Abel-Sandoz Welcome Center': { k: 'glass' },
    'Memorial Stadium': { k: 'stadium', trim: '#d5c8ab' }, 'Osborne Legacy Center': { k: 'glass', trim: '#8b3a32', h: 20 }, 'Hawks Championship Center': { k: 'metal', roof: 'barrel', rc: '#b9b6ab', h: 15 }, 'Cook Pavilion': { k: 'metal', roof: 'barrel', rc: '#c9c6bb', tint: 1.1 },
    'Campus Recreation Building': { k: 'tan', g: 'glass' }, 'Outdoor Adventures Center': { k: 'tan', g: 'glass', trim: '#5c5a52' }, 'Schorr Center': { k: 'brickband' }, 'Osborne Athletic Complex': { k: 'curtain' },
    'Jackie Gaughan Multicultural Center': { k: 'glass', trim: '#eef0ef' }, 'Wick Alumni Center': { k: 'brickband', tint: 0.78, trim: BROWN }, 'Nebraska State Historical Society Building': { k: 'piers', trim: '#efe5cc' },
    'Andersen Hall': { k: 'curtain', trim: '#e6e4dc' }, 'Lied Place Condominium': { k: 'cream', g: 'shop', h: 74, trim: '#e9ddc0' }, 'Atmosphere': { k: 'office', h: 44, trim: '#6a7275' }, 'Larson Building': { k: 'office', tint: 0.85, g: 'shop' }, 'Embassy Suites Lincoln': { k: 'buff', h: 28, trim: '#efe4c8' },
    'Saint Thomas Aquinas Catholic Church': { k: 'rubble', h: 15, roof: 'gable', rc: SLATE, add: [['belltowers', 'n']] },
    "Saint Mark's on the Campus Episcopal Church": { k: 'rubble', tint: 1.08, h: 9, roof: 'gable', rc: BROWN, add: [['spire']] },
    'University Lutheran Chapel': { k: 'tan', roof: 'gable', rc: BROWN, add: [['spire']] }, 'The Lutheran Center': { k: 'buff', roof: 'gable', rc: BROWN }, 'The Church of Jesus Christ of Latter-day Saints': { k: 'tan', roof: 'gable', rc: SLATE, add: [['spire']] },
    'Student Observatory': { k: 'white', add: [['dome']] }, 'Lewis-Syford House': { k: 'white', h: 6, roof: 'gable', rc: SLATE }, 'Fire Station 1': { k: 'brickband', tint: 1.2 },
  };
  const GREEK = /^(Alpha|Beta|Gamma|Delta|Kappa|Phi|Pi|Chi|Sigma|Theta|Triangle)\b/;
  // Houses and downtown blocks take turns, so neighbours never match.
  const HOUSES = [
    { k: 'georgian', roof: 'gable', rc: SLATE, trim: '#efe9da', add: [['columns', '*', 4, 0.8]] }, { k: 'tudor', g: 'rubble', roof: 'gable', rc: BROWN }, { k: 'white', roof: 'hip', rc: GREEN, trim: '#fff', add: [['columns', '*', 6, 0.7]] },
    { k: 'buff', roof: 'hip', rc: TILE, trim: '#efe4c8' }, { k: 'tan', roof: 'gable', rc: BROWN, add: [['dormers']] }, { k: 'darkbrick', roof: 'hip', rc: SLATE, trim: CREAM, add: [['dormers']] }, { k: 'casement', roof: 'gable', rc: GREEN, trim: CREAM },
  ];
  const TOWN = [{ k: 'loft', trim: '#cdb79a' }, { k: 'cream', trim: '#9c7a5c' }, { k: 'darkbrick', trim: '#b9a184' }, { k: 'ribbon' }, { k: 'casement', tint: 1.1, trim: '#d6c5a4' }, { k: 'office' }];
  const PLAIN = [{ k: 'casement' }, { k: 'tan' }, { k: 'brut' }, { k: 'brickband' }, { k: 'ribbon' }];

  SC.dress = function (map) {
    // Unnamed buildings are found by a point inside them.
    // A look given for a place belongs to the smallest building that covers it.
    const box = map.buildings.map((b) => SC.bounds(b.o)), size = (q) => (q[2] - q[0]) * (q[3] - q[1]), placed = new Map();
    for (const [x, y, l] of SC.LOOKS_AT[map.id] || []) { let best = -1; box.forEach((q, i) => { if (x > q[0] && x < q[2] && y > q[1] && y < q[3] && (best < 0 || size(q) < size(box[best]))) best = i; }); if (best >= 0) placed.set(map.buildings[best], l); }
    let house = 0, town = 0, plain = 0, turn = 0; const east = map.id === 'east' && SC.LOOKS_EAST;
    const known = (SC.HEIGHTS || {})[map.id] || [], measured = (x, y) => known.find((m) => Math.abs(m[0] - x) < 1.6 && Math.abs(m[1] - y) < 1.6);
    return map.buildings.map((b) => {
      const q = SC.bounds(b.o), x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2;
      const done = (l) => {
        const m = !l.shaped && measured(x, y), h = l.h || b.h, plain = m && m[2] && !(l.zones && l.zones.length) && !(l.add && l.add.some((p) => /dome|tower|cupola|clock/.test(p[0])));
        return { roof: 'flat', rc: null, tint: 1, add: [], ...l, h: plain ? Math.max(3, m[2]) : h, slope: l.shaped ? 0 : (m && m[3]) || 0.38, b };
      };
      const own = placed.get(b); if (own) return done(own); if (east) return done(east.names[b.n] || east.other(b, q, turn++));
      let l = SC.LOOKS_MORE[b.n] || LOOKS[b.n];
      if (!l && !b.n && Math.hypot(x - 216, y - 942) < 12) l = SC.LOOKS_MORE['@oldlibrary'];
      if (!l && /Garage/.test(b.n)) l = { k: 'garage', h: 13, trim: '#cbc4b6' };
      if (!l && b.h <= 5 && (q[2] - q[0]) * (q[3] - q[1]) < 260 && y < 1100) l = { k: 'glass' };
      if (!l && GREEK.test(b.n)) l = { ...HOUSES[house++ % HOUSES.length], h: 8.4, loose: true };
      if (!l && y > 1050) l = { ...TOWN[town++ % TOWN.length], g: 'shop' };
      if (!l) l = PLAIN[plain++ % PLAIN.length];
      return done(l);
    });
  };
})((globalThis.SC = globalThis.SC || {}));
