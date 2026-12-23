// Today's campus signs: a grey panel between two dark posts, a red band across the top with the white block N,
// and the building's name in centred serif letters. After the sign outside Teachers College Hall.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, W = 1, H = 1.35, GAP = 0.52, POST = '#2b2a2e', GREY = '#6b7077', RED = '#a81f2a';
  // The block N on a 152-unit square: its outline, the line set just inside it, and the solid letter within that.
  const N = [
    [0, 0, 53.8, 0, 98, 69.8, 98, 45, 88, 45, 88, 0, 152, 0, 152, 45, 142, 45, 142, 107, 152, 107, 152, 152, 98.3, 152, 54, 82.2, 54, 107, 64, 107, 64, 152, 0, 152, 0, 107, 10, 107, 10, 45, 0, 45],
    [2, 2, 52.6, 2, 100, 76.7, 100, 43, 90, 43, 90, 2, 150, 2, 150, 43, 140, 43, 140, 109, 150, 109, 150, 150, 99.4, 150, 52, 75.3, 52, 109, 62, 109, 62, 150, 2, 150, 2, 109, 12, 109, 12, 43, 2, 43],
    [5, 5, 51, 5, 103, 87, 103, 40, 93, 40, 93, 5, 147, 5, 147, 40, 137, 40, 137, 112, 147, 112, 147, 147, 101, 147, 49, 65, 49, 112, 59, 112, 59, 147, 5, 147, 5, 112, 15, 112, 15, 40, 5, 40],
  ];
  // Paints the N in a square of side s. Give three colours for the outlined version, or one for a plain letter.
  SC.blockN = function (c, x, y, s, ...cols) {
    cols.forEach((col, i) => { c.fillStyle = col; c.beginPath(); const p = N[i]; for (let k = 0; k < p.length; k += 2) c[k ? 'lineTo' : 'moveTo'](x + (p[k] * s) / 152, y + (p[k + 1] * s) / 152); c.closePath(); c.fill(); });
  };

  const SERIF = 'Georgia, "Times New Roman", serif', SANS = 'Overpass, Arial, sans-serif';
  // The largest letters that fit the words in the space, broken between words.
  function fit(c, text, wide, tall, most, style) {
    let s = most, rows; const lead = 1.12;
    do { c.font = `${style(s)}`; rows = ['']; for (const v of text.split(' ')) { const add = (rows[rows.length - 1] + ' ' + v).trim(); if (c.measureText(add).width > wide && rows[rows.length - 1]) rows.push(v); else rows[rows.length - 1] = add; } s -= 2; } while (s > 18 && (rows.length * s * lead > tall || rows.some((v) => c.measureText(v).width > wide)));
    return { rows, s: s + 2, lead: (s + 2) * lead };
  }
  function face(q) {
    // A parking lot: a red band with the letter of the permit.
    if (q.lot) return SC.canvasTexture(384, Math.round((384 * H) / W), (c, w, h) => { c.fillStyle = GREY; c.fillRect(0, 0, w, h); c.fillStyle = RED; c.fillRect(0, 0, w, h * 0.13); SC.blockN(c, w / 2 - 24, 10, 48, '#fff'); c.fillStyle = '#f7f5ef'; c.textAlign = 'center'; c.font = `800 46px ${SANS}`; c.fillText('Faculty/Staff', w / 2, 128); c.fillText('Parking', w / 2, 178); c.fillStyle = '#d3202b'; c.fillRect(0, 214, w, 170); c.fillStyle = '#fff'; c.font = `800 150px ${SANS}`; c.fillText(q.lot, w / 2, 354); c.fillRect(w * 0.2, 424, w * 0.6, 5); c.fillRect(w * 0.26, 446, w * 0.48, 5); }, false);
    return SC.canvasTexture(384, Math.round((384 * H) / W), (c, w, h) => {
      const band = h * 0.17, n = band * 0.7; c.fillStyle = GREY; c.fillRect(0, 0, w, h); c.fillStyle = RED; c.fillRect(0, 0, w, band); SC.blockN(c, (w - n) / 2, (band - n) / 2, n, '#fff');
      c.fillStyle = '#f7f5ef'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const name = fit(c, q.text, w - 48, h * (q.unit ? 0.34 : 0.46), 74, (s) => `400 ${s}px ${SERIF}`); let y = band + 44 + name.s / 2; for (const v of name.rows) { c.fillText(v, w / 2, y); y += name.lead; }
      y += 6 - name.s / 2; c.fillRect(w * 0.12, y, w * 0.76, 2.5);
      if (q.unit) { const u = fit(c, q.unit.toUpperCase(), w - 56, h * 0.2, 27, (s) => `800 ${s}px ${SANS}`); y += 26 + u.s / 2; for (const v of u.rows) { c.fillText(v, w / 2, y); y += u.lead; } c.fillRect(w * 0.38, y - u.s / 2 + 12, w * 0.24, 2.5); }
      c.font = `400 17px ${SANS}`; c.fillText('UNIVERSITY OF', w / 2, h - 66); c.font = `700 34px ${SERIF}`; c.fillText('Nebraska', w / 2, h - 40); c.font = `400 15px ${SANS}`; c.fillText('Lincoln', w / 2, h - 16);
    }, false);
  }
  // put(list, { near, far }) stands one copy at every place in the list, facing its way.
  SC.buildSigns = function (scene, land, signs, put) {
    const G = T(), A = SC.at, B = (w, h, d) => new G.BoxGeometry(w, h, d), mid = GAP + H / 2, side = W / 2 + 0.09, tall = GAP + H + 0.04, rod = (a, b, h, n) => new G.CylinderGeometry(a, b, h, n);
    // Posts in concrete with flat caps, the panel held off them by bolted straps, and a folded edge round it.
    put(signs, { near: [[B(0.07, H, W), GREY, A(0, mid, 0)], ...[H - 0.006, 0.006].map((y) => [B(0.092, 0.014, W + 0.012), '#8b9096', A(0, GAP + y, 0)]), ...[-1, 1].flatMap((z) => [[rod(0.05, 0.05, tall, 12), POST, A(0, tall / 2, z * side)], [rod(0.056, 0.056, 0.03, 12), '#1d1c1f', A(0, tall, z * side)], [rod(0.15, 0.17, 0.07, 12), '#a9a395', A(0, 0.02, z * side)], ...[0.3, H - 0.3].flatMap((y) => [[B(0.03, 0.05, 0.1), POST, A(0, GAP + y, z * (W / 2 + 0.03))], [rod(0.057, 0.057, 0.05, 12), '#1d1c1f', A(0, GAP + y, z * side)]])])], far: [[B(0.08, H, W), GREY, A(0, mid, 0)], ...[-1, 1].map((z) => [rod(0.05, 0.05, tall, 5), POST, A(0, tall / 2, z * side)])] }, { full: 40, cut: 260 });
    // Both faces of a sign are one mesh.
    for (const q of signs) {
      const g = new G.BufferGeometry(), a = W / 2 - 0.006, b = H / 2 - 0.012, p = [], n = [], uv = []; for (const f of [1, -1]) for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { p.push(0.048 * f, (v * 2 - 1) * b, (1 - u * 2) * a * f); n.push(f, 0, 0); uv.push(u, v); }
      for (const [k, v, s] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2]]) g.setAttribute(k, new G.Float32BufferAttribute(v, s));
      const m = new G.Mesh(g, new G.MeshLambertMaterial({ map: face(q) })); m.position.set(q.x, land.height(q.x, q.y) + mid, q.y); m.rotation.y = -q.dir; m.receiveShadow = true; m.updateMatrix(); m.matrixAutoUpdate = false; scene.add(m);
    }
  };
})((globalThis.SC = globalThis.SC || {}));
