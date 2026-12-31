// Screens, settings, controls, map, sound, and the main loop.
(function (SC) {
  'use strict';
  const $ = (id) => document.getElementById(id), SAVE = 'right-of-way.week', BEST = 'right-of-way.roam', STAMPS = 'right-of-way.stamps', TODAY = 'right-of-way.today', SETTINGS = 'right-of-way.settings', clamp = SC.clamp;
  // For now Free Roam is the only mode you can pick. To bring back On Wheels and On Foot, make this '' and put their lines back on the title screen in index.html.
  const ONLY = 'roam';
  // The title and the setup screen need no 3D, so they are up at once over a still picture of campus, and the campus itself is built behind them.
  // map: the campus picked, up: the one that stands. busy: it can't be drawn yet. waiting: the ride has been asked for before it was ready. broke: it could not be built.
  let map = globalThis.CAMPUSES.city, g = { mode: 'title', walk: false, me: {} }, view, up = '', made = Promise.resolve(), busy = true, waiting = false, broke = false;
  const beat = () => new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r))); setTimeout(r, 150); }); // the timer is for a tab out of sight
  const STAGES = [[0.12, 'Laying out the paths'], [0.3, 'Raising the buildings'], [0.7, 'Adding the finishing touches'], [0.82, 'Planting the trees'], [2, 'Opening the paths']];
  SC.onFar = (v) => { $('lBar').style.transform = `scaleX(${v})`; $('lSay').textContent = STAGES.find(([to]) => v <= to)[1]; };
  function still(id) { const p = $('still'), [a, b] = p.children; if (p.dataset.of !== id) { p.dataset.of = id; a.srcset = `pictures/${id}-tall.webp`; b.src = `pictures/${id}-wide.webp`; } p.classList.remove('gone'); }
  // Asks for a campus. One that is already going up is finished first, unless it has barely begun.
  // The small map of the setup screen needs the looks of the buildings, and the corners of the walks, before anything is built.
  // want: the campus asked for last. Its own files are fetched first, if they are not here yet. lost: they would not come.
  let want = 'city', lost = false;
  function open(id) {
    const here = globalThis.CAMPUSES, set = () => { map = here[id] || here.city; want = map.id; SC.easeCorners(map); SC.areaLooks(); if (up !== map.id) { busy = true; still(map.id); } }; lost = false;
    if (here[id] || id !== 'east') { set(); return (made = made.then(build)); }
    const was = made; want = id; busy = true; still(id);
    return (made = SC.fetchCampus(id).then(() => { if (want !== id) return was; set(); refresh(); return was.then(build); }, (err) => { console.warn(err); if (want !== id) return was; lost = true; want = map.id; still(map.id); refresh(); return was.then(build).then(() => { refresh(); return false; }); }));
  }
  // Switching needs a new canvas, because the old one's graphics memory is freed.
  async function build() {
    const next = map; if (broke || up === next.id) { if (up) { busy = false; $('still').classList.add('gone'); } return !broke; }
    try {
      SC.onFar(0.04); await beat(); if (map !== next) return false; /* the other was picked again */ still(next.id); if (view) { view.dispose(); view = SC.view = null; up = ''; const old = $('view'); old.replaceWith(old.cloneNode()); }
      SC.painter.start(next.id); const game = SC.makeGame(next); g = game; await beat(); await lettering; if (map !== next) { SC.painter.rest(); return false; }
      view = await SC.makeView($('view'), next, g.world); up = next.id; SC.game = g; SC.view = view; if (map !== next) return false; // the two are for tests and tinkering from the console
      SC.onFar(1); idle(); for (let i = 0; i < 3; i++) { draw(1 / 60); await beat(); } busy = false; $('still').classList.add('gone'); SC.fetchAhead(); return true;
    } catch (err) { console.error(err); broke = true; refresh(); return false; }
  }
  // Does what was asked once the campus stands, with the loading sign up until then.
  // at: where the ride will start. What stands near there must be painted first, if it is not yet.
  function whenUp(then, at) {
    const wait = busy ? made.then((ok) => ok && Promise.resolve(at && view.near(at.x, at.y)).then(() => true)) : at && view.near(at.x, at.y); if (!wait) { then(); return; }
    waiting = true; wait.then((ok) => { waiting = false; if (ok !== false) then(); refresh(); });
  }

  const store = { get() { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } }, set(v) { try { v ? localStorage.setItem(SAVE, JSON.stringify(v)) : localStorage.removeItem(SAVE); } catch { /* private window: play on without saving */ } } };
  // The best Free Roam score on each campus.
  const bests = () => { try { return JSON.parse(localStorage.getItem(BEST)) || {}; } catch { return {}; } };
  // The halls visited in Free Roam on each campus, by name.
  const stamped = () => { try { const v = JSON.parse(localStorage.getItem(STAMPS)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
  const keepStamps = () => { try { localStorage.setItem(STAMPS, JSON.stringify({ ...stamped(), [map.id]: [...g.stamps] })); } catch { /* private window: stamps last until you leave */ } };
  // What is done of today's list on each campus, and how many days in a row one was finished.
  const daily = () => { try { const v = JSON.parse(localStorage.getItem(TODAY)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
  const keepToday = () => { const t = g.today, was = daily(), done = t.list.map((q) => q.done); try { localStorage.setItem(TODAY, JSON.stringify({ ...was, [map.id]: { day: t.day, done }, ...(done.every(Boolean) ? SC.dayRun(was, t.day) : {}) })); } catch { /* private window: the list starts again next time */ } };
  function todays(el) {
    el.hidden = g.style !== 'roam'; if (el.hidden) return; const { list, day } = g.today, d = daily(), left = list.filter((t) => !t.done).length, run = d.last === day || d.last === SC.dayOf(new Date(), 1) ? d.run : 0;
    fill(el, [make('h3', '', left ? 'Today' : 'Today, all done', run > 1 ? make('small', '', `${run} days in a row`) : ''), make('ul', '', ...list.map((t) => { const at = SC.wayAlong(t); return make('li', t.done ? 'done' : '', make('span', '', t.text), t.done ? make('b', '', 'Done') : at ? make('b', '', at) : ''); }))]);
  }
  const fill = (el, kids) => el.replaceChildren(...kids);
  const make = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };

  // ---------- settings ----------
  // What each one is called, the choices, and which is the usual one.
  const OPTIONS = {
    text: ['Text size', [[1, 'Normal'], [1.15, 'Large'], [1.3, 'Largest']], 1],
    shake: ['Camera shake', [[1, 'Full'], [0.4, 'Less'], [0, 'None']], 1],
    turn: ['Steering', [['gentle', 'Gentle'], ['normal', 'Normal'], ['quick', 'Quick']], 'normal'],
    look: ['Graphics', [['auto', 'Automatic'], ['sharp', 'Sharpest'], ['light', 'Fastest']], 'auto'],
    hints: ['Control hints', [[true, 'On'], [false, 'Off']], true],
  };
  // last: what you rode, where from and in what weather
  const set = { sound: 100, known: {}, last: { campus: 'city', hall: '', kind: 'scooter', sky: 'clear' } }; for (const k in OPTIONS) set[k] = OPTIONS[k][2]; if (matchMedia('(prefers-reduced-motion:reduce)').matches) set.shake = 0;
  try {
    const was = JSON.parse(localStorage.getItem(SETTINGS)) || {}; for (const k in OPTIONS) if (OPTIONS[k][1].some(([v]) => v === was[k])) set[k] = was[k];
    if (was.sound >= 0 && was.sound <= 100) set.sound = +was.sound; for (const k in set.last) if (typeof was.last?.[k] === 'string') set.last[k] = was.last[k]; if (was.known && typeof was.known === 'object') set.known = was.known;
  } catch { /* storage is blocked: use the usual ones */ }
  const keep = () => { try { localStorage.setItem(SETTINGS, JSON.stringify(set)); } catch { /* the settings last until you leave */ } };
  // How fast and how far the front wheel follows your hands.
  const TURN = { gentle: [0.72, 5], normal: [1, 8], quick: [1, 14] };
  function apply() {
    document.documentElement.style.setProperty('--k', set.text); if ($('oSound').value !== String(set.sound)) $('oSound').value = set.sound;
    for (const b of $('oRest').querySelectorAll('button')) b.setAttribute('aria-pressed', String(set[b.name] === b.pick));
    loud();
  }
  const loud = () => snd.setVolume(0.8 * set.sound / 100);
  // Automatic leaves the picture to view.js, which gives up sharpness when the frame rate drops.
  function sharpen() {
    const dim = set.look === 'light'; if (view.shade && !!view.dim !== dim) { view.dim = dim; view.shade(!dim); }
    if (set.look === 'auto') { if (sharpen.own) { sharpen.own = false; dispatchEvent(new Event('resize')); } return; } sharpen.own = true;
    const r = set.look === 'light' ? 0.75 : Math.min(devicePixelRatio || 1, 2), c = $('view'), w = c.clientWidth, h = c.clientHeight; if (view.gl.getPixelRatio() === r || !w) return;
    view.gl.setPixelRatio(r); view.gl.setSize(w, h, false); if (SC.leafWide) SC.leafWide.value = w * r; SC.skyLight.lens.value.set(w * r, h * r, 0.25, 0.012);
  }
  // The world, with the shake you asked for.
  function draw(dt, real = dt) { const k = g.shake; g.shake = k * set.shake; sharpen(); view.draw(g, dt, real); g.shake = k; }

  // ---------- sound ----------
  // All of it is made in sound.js. wake has to be called from a click or a key.
  const snd = SC.makeSound(), { wake } = snd;

  // ---------- controls ----------
  const keys = new Set(), stick = { on: false, x: 0, y: 0 }; let paused = false, mapOpen = false, steer = 0, tBoost = false, tLook = false, lastPad = 0;
  const down = (...k) => k.some((q) => keys.has(q));
  // In Free Roam the open map holds everything still, so there is time to choose where to go.
  const choosing = () => mapOpen && g.style === 'roam';
  function input(dt) {
    let turn = (down('KeyD', 'ArrowRight') ? 1 : 0) - (down('KeyA', 'ArrowLeft') ? 1 : 0), gas = (down('KeyW', 'ArrowUp') ? 1 : 0) - (down('KeyS', 'ArrowDown') ? 1 : 0), boost = down('ShiftLeft', 'ShiftRight') || tBoost;
    if (stick.on) { turn = Math.abs(stick.x) > 0.12 ? stick.x : 0; gas = stick.y > 0.6 ? -1 : 1; }
    if (tBoost && !stick.on) gas = 1;
    const pad = [...(navigator.getGamepads?.() || [])].find(Boolean);
    if (pad) {
      if (Math.abs(pad.axes[0]) > 0.15) turn = pad.axes[0];
      const b = (i) => pad.buttons[i]?.pressed, bits = (b(0) ? 1 : 0) | (b(3) ? 2 : 0) | (b(9) ? 4 : 0) | (b(2) ? 8 : 0), fresh = bits & ~lastPad; lastPad = bits;
      if (b(7) || pad.axes[1] < -0.3) gas = 1; if (b(6) || pad.axes[1] > 0.5) gas = -1; if (b(1) || b(5)) boost = true;
      if (fresh & 2) toggleMap(); if (choosing()) return { steer: 0, gas: 0 }; if (fresh & 1) g.mode === 'ride' ? act() : forward(); if (fresh & 4) pause(!paused); if (fresh & 8) off();
    }
    if (gas > 0) used('go'); else if (gas < 0 && g.me.v > 2) used('brake'); if (turn && g.me.v > 1) used('turn'); if (boost && g.me.boost) used('boost'); if (down('KeyE') && g.walk) used('look');
    const [most, speed] = TURN[set.turn]; g.look = g.walk && (down('KeyE') || tLook || !!pad?.buttons[2]?.pressed);
    steer += clamp(turn * most - steer, -dt * speed, dt * speed);
    return { steer, gas, boost };
  }
  // Get off and walk, or change rides in Free Roam.
  const off = () => { if (g.style === 'roam') { used('off'); g.swap(); } else { g.dismount(); if (g.me.off) used('off'); } };
  // One button: a bell on wheels, a sidestep on foot.
  const act = () => { if (g.mode === 'ride' && !paused) used('bell'); return g.walk ? g.dodge(steer || (down('KeyD', 'ArrowRight') ? 1 : 0) - (down('KeyA', 'ArrowLeft') ? 1 : 0)) : g.bell(); };
  function forward() { const b = [...document.querySelectorAll('.screen:not([hidden]) .main')][0]; if (b) b.click(); }
  addEventListener('keydown', (e) => {
    if (waiting || e.metaKey || e.ctrlKey || e.altKey) return;
    const riding = g.mode === 'ride' && !paused;
    if (e.target === $('mGo') && e.code !== 'Escape') return; // letters pick a building from the list
    if (riding && /^(Arrow|Space|Shift|Key[WASDEM]$)/.test(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'Escape' || e.code === 'KeyP') { if (tuning) tune(false); else if (mapOpen) toggleMap(false); else if (picking && g.mode === 'title') $('back').click(); else if (g.mode === 'ride') pause(!paused); return; }
    if (e.code === 'KeyM' && riding && !g.scene) { toggleMap(); return; }
    if (e.code === 'KeyH' && riding) { bare(!document.body.classList.contains('bare')); return; }
    if (g.scene?.phase === 'choose' && !paused && /^(Digit|Numpad)[123]$/.test(e.code)) { g.choose(g.choices()[e.code.slice(-1) - 1].how); return; }
    if (choosing()) return;
    if (riding) { keys.add(e.code); if (e.code === 'Space') act(); if (e.code === 'KeyE') off(); } else if (e.code === 'Enter' && document.activeElement?.tagName !== 'BUTTON') forward();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  // H hides the signs, for looking at campus.
  function bare(v) { document.body.classList.toggle('bare', v); if (v) toast('H brings the signs back', 2.5); }
  const drop = () => { keys.clear(); stick.on = tBoost = tLook = false; };
  addEventListener('blur', drop);
  document.addEventListener('visibilitychange', () => { if (document.hidden && !busy) { drop(); if (g.mode === 'ride') pause(true); } });

  const touchy = matchMedia('(pointer: coarse)').matches; if (touchy) document.body.classList.add('touch'); else document.querySelector('.mid').append($('hint'));
  const pad = $('stick'), knob = pad.firstElementChild;
  const move = (e) => { const r = pad.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const m = Math.max(1, Math.hypot(x, y)); stick.x = x / m; stick.y = y / m; knob.style.transform = `translate(${stick.x * 38}px,${stick.y * 38}px)`; };
  pad.addEventListener('pointerdown', (e) => { pad.setPointerCapture(e.pointerId); stick.on = true; move(e); });
  pad.addEventListener('pointermove', (e) => { if (stick.on) move(e); });
  for (const t of ['pointerup', 'pointercancel']) { pad.addEventListener(t, () => { stick.on = false; knob.style.transform = ''; }); $('tBoost').addEventListener(t, () => { tBoost = false; }); }
  $('tBoost').addEventListener('pointerdown', (e) => { $('tBoost').setPointerCapture(e.pointerId); tBoost = true; });
  $('tBell').addEventListener('pointerdown', act); $('tLook').addEventListener('pointerdown', (e) => { $('tLook').setPointerCapture(e.pointerId); tLook = true; }); for (const t of ['pointerup', 'pointercancel']) $('tLook').addEventListener(t, () => { tLook = false; }); $('tWalk').addEventListener('click', off);

  // ---------- map ----------
  let fromMap = null, aim = null, near = null;
  // On a small screen the class map shows only the way there. The view holds still until you ride out of it.
  function close() {
    const c = $('map'), m = g.me; if (choosing() || !g.dest() || Math.min(c.clientWidth, c.clientHeight) > 420) return null;
    if (near) { const [x, y] = fromMap(0, 0), [u, v] = fromMap(c.clientWidth, c.clientHeight); if (m.x > x + 12 && m.y > y + 12 && m.x < u - 12 && m.y < v - 12) return near; }
    return (near = [...g.path, [g.dest().x, g.dest().y], [m.x, m.y]]);
  }
  const paint = () => { fromMap = SC.drawMap($('map'), map, { to: g.dest(), fit: close(), me: g.me, names: true, aim, route: g.dest() ? g.path : null, ...(g.style === 'roam' ? { stamps: g.stamps, offers: g.errand ? [] : g.offers, goals: g.errand ? [] : SC.goals(g) } : {}) }); };
  function toggleMap(v = !mapOpen) {
    const had = $('mapWrap').contains(document.activeElement); mapOpen = v && g.mode === 'ride' && !g.scene; $('mapWrap').hidden = !mapOpen; $('mini').hidden = mapOpen; $('hud').classList.toggle('mapping', mapOpen); aim = near = null; if (!mapOpen) { if (had) document.activeElement.blur(); return; } used('map');
    const free = choosing(); $('mapWrap').classList.toggle('beside', !free); $('map').classList.toggle('pick', free); $('mGo').parentElement.hidden = !free; $('mHelp').textContent = free ? `${touchy ? 'Tap' : 'Click'} anywhere to go there. ${g.stamps.size} of ${map.dests.length} halls stamped. Yellow: errands.${SC.goals(g).length ? ' Green: today’s halls.' : ''}` : 'You are still moving.';
    if (free) { drop(); if ($('mGo').map !== map) { $('mGo').map = map; const all = [...new Map([...map.dests, ...map.homes].map((d) => [d.label, d])).values()].sort((a, b) => a.label.localeCompare(b.label)); fill($('mGo'), [new Option('Pick a building', ''), ...all.map((d) => new Option(d.label, d.n))]); } $('mGo').value = ''; $('mShut').focus({ preventScroll: true }); }
    paint();
  }
  // Free Roam: point at the map to see where you would land, and click to go.
  const landing = (e) => { const r = $('map').getBoundingClientRect(); return g.landing(...fromMap(e.clientX - r.left, e.clientY - r.top)); };
  // The map stays up for a moment if what stands near there has still to be painted.
  let bound = null; const warp = (to) => {
    const go = () => { if (g.warp(to)) { toggleMap(false); view.cut(); } }, wait = to && view.near(to.x, to.y); bound = to; if (!wait) { go(); return; } wait.then(() => { if (bound === to && mapOpen) go(); });
  };
  $('map').addEventListener('pointermove', (e) => { if (choosing() && fromMap && e.pointerType !== 'touch') aim = landing(e); });
  $('mini').addEventListener('click', () => { $('mini').blur(); toggleMap(true); }); $('mShut').addEventListener('click', () => { $('mShut').blur(); toggleMap(false); });
  $('map').addEventListener('pointerleave', () => { aim = null; });
  $('map').addEventListener('click', (e) => { if (choosing() && fromMap) warp(landing(e)); });
  $('mWarp').addEventListener('click', () => { const d = [...map.dests, ...map.homes].find((q) => q.n === $('mGo').value); if (d) { warp({ x: d.x, y: d.y, dir: Math.atan2(d.ny ?? 1, d.nx ?? 0), name: d.label }); } });

  // ---------- screens ----------
  const SCREENS = ['load', 'title', 'pick', 'brief', 'scene', 'done', 'report', 'paused', 'settings', 'broken'];
  const show = (id) => { for (const s of SCREENS) $(s).hidden = s !== id; };
  // A small remark waits its turn: it never cuts off something that matters more.
  let toastT = 0, weight = 0; const toast = (text, secs = 1.8, rank = 1) => { if (toastT > 0 && rank < weight) return; weight = rank; $('toast').textContent = text; $('toast').classList.add('on'); toastT = secs; };
  // The settings open over the title or over a paused ride.
  let tuning = false, opener = null;
  function tune(v) { tuning = v; if (v) opener = document.activeElement; refresh(); if (v) $('oSound').focus(); else opener?.focus(); }
  function pause(v) { if (g.mode !== 'ride' || v === paused) return; paused = v; tuning = false; drop(); toggleMap(false); refresh(); if (v) $('unpause').focus(); }

  function gradeRow() {
    return Array.from({ length: 10 }, (_, i) => { const r = g.results[i], say = `${SC.DAYS[i >> 1].name}, class ${i % 2 + 1}: `; return make('li', `${r ? (r.late && !r.helped ? 'late' : 'ok') : ''}${i === g.results.length - 1 ? ' last' : ''}`, make('span', 'unseen', say), r ? r.grade : make('span', 'unseen', 'not yet')); });
  }
  const some = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  // What you did when you hit someone, or when a rider hit you.
  const DID = { help: ['You stopped', 'and stopped to help'], sorry: ['You said sorry', 'said sorry and kept going'], leave: ['You rode off', 'and rode off'], talk: ['You told them', 'You told them how it felt.'], report: ['You reported it', 'You reported it.'], wave: ['You waved it off', 'You waved it off.'] };
  // What came of the class just finished: who got hit, how close it was, and what it did to your GPA.
  function news(r) {
    const foot = g.style === 'foot', walked = foot || g.walk, out = [], old = g.results.slice(0, -1), now = g.gpa(), was = old.reduce((s, q) => s + q.points, 0) / (old.length || 1), hits = g.hits.filter((h) => h.day === r.day && h.leg === g.leg);
    for (const h of hits) out.push(foot ? `${h.name} hit you. ${DID[h.how][1]}` : `You hit ${h.name} ${DID[h.how][1]}.`.replace(' said', ', said'));
    // On the walk with Eli there is nobody to stop and talk to, so a rider who hit you is only in the count.
    const falls = g.pal ? (g.rules.hit || 0) - (foot ? g.hits.length : 0) : 0; if (falls > 0) out.push(`${falls > 1 ? `Riders knocked you down ${falls} times` : 'A rider knocked you down'}.`);
    if (!hits.length && falls <= 0) out.push(walked ? 'Nobody hit you.' : 'You hit nobody.');
    if (r.calls) out.push(walked ? `${some(r.calls, 'rider')} went by within three feet of you.` : `You passed ${some(r.calls, 'person', 'people')} with less than three feet of room.`);
    if (!walked && zones !== null && g.rules.zone > zones) out.push('You rode through a Pedestrian Priority Zone.');
    out.push(`GPA ${now.toFixed(2)}${!old.length || Math.abs(now - was) < 0.005 ? '' : `, ${now > was ? 'up' : 'down'} from ${was.toFixed(2)}`}.`); return out;
  }
  let zones = null; // zones ridden through before this class
  function refresh() {
    if (broke || waiting) { show(broke ? 'broken' : 'load'); return; } $('hud').inert = paused; if (tuning) { $('touch').hidden = true; show('settings'); return; }
    const roam = g.style === 'roam' && g.mode !== 'title'; document.body.classList.toggle('roam', roam); $('quit').textContent = roam ? 'Finish and see your score' : 'Back to title'; $('again').textContent = roam ? 'Ride again' : 'Play another week'; $('eRules').parentElement.hidden = roam;
    document.body.classList.toggle('foot', g.walk && g.mode !== 'title'); document.body.classList.toggle('wheels', !(g.walk && g.mode !== 'title')); $('tBell').textContent = g.walk ? 'Dodge' : roam && !BELLS.has(g.kind) ? 'Shout' : 'Bell'; $('tBoost').textContent = $('hBoostName').textContent = g.walk ? 'Sprint' : 'Boost';
    $('hud').hidden = g.mode !== 'ride'; $('hud').classList.toggle('talking', !!g.scene); $('touch').hidden = !touchy || g.mode !== 'ride' || !!g.scene || paused;
    if (g.mode === 'title') { bare(false); if (picking) { pickScreen(); return; } show('title'); const s = ONLY ? null : store.get(); $('resume').hidden = !s; if (s) $('resume').textContent = `Continue ${SC.DAYS[s.day].name}${s.style === 'foot' ? ' on foot' : ''} on ${(globalThis.CAMPUSES[s.campus] || globalThis.CAMPUSES.city).name}`; return; }
    if (roam) { roamScreen(); return; }
    const d = g.dest(), day = g.conditions();
    if (g.mode === 'brief') {
      store.set(g.save()); view.cut(); toastT = 0; $('toast').classList.remove('on');
      $('bDay').textContent = `${day.name}${g.leg ? ', later' : ' morning'}`;
      const said = (g.style === 'foot' ? SC.footMessages : SC.messages)(g).map(([from, text]) => make('p', from === 'Campus board' ? 'board' : from === 'Campus notice' ? 'app' : '', make('b', '', from), text)); fill($('bLast'), said.splice(-1)); fill($('bTexts'), said);
      $('bWhen').textContent = `${d.at} class`; $('bName').textContent = d.label; $('bCourse').textContent = d.course;
      $('bNote').textContent = `${g.walk ? `On foot${g.pal ? ' with Eli' : ''}. ` : ''}${g.pal && g.style !== 'foot' ? 'Your scooter stays in your room. ' : ''}You have ${g.limit} seconds.${learnt('go') || g.day > 0 ? '' : ' Follow the red arrow.'}${(!g.walk && { rain: ' The paths are slick, so turn early.', snow: ' Ice on the paths. Brake early.' }[day.sky]) || ''}`;
      show('brief'); fitPhone(); $('go').focus({ preventScroll: true });
    } else if (g.mode === 'ride') {
      $('hName').textContent = d.label; $('hCourse').textContent = d.course; 
      if (paused) show('paused'); else if (g.scene) sceneCard(); else show('');
    } else if (g.mode === 'arrived') {
      toggleMap(false); store.set(g.save()); const r = g.results[g.results.length - 1], left = r.spare;
      $('dGrade').textContent = r.grade;
      $('dHead').textContent = r.helped ? 'Late, and you said why' : r.missed ? 'You missed it' : r.late ? 'Late' : left < 4 ? 'Just in time' : 'On time';
      $('dText').textContent = r.helped ? 'The instructor heard what happened and let you sit down.' : r.missed ? `${r.course} went on without you.` : r.late ? `${some(-left, 'second')} late to ${r.course}. Everyone turned around.` : `${some(left, 'second')} to spare for ${r.course}.`;
      fill($('dNews'), news(r).map((t) => make('li', '', t))); fill($('dWeek'), gradeRow()); $('next').textContent = g.over() ? 'See how the week ended' : g.leg + 1 < g.PER_DAY ? 'Next class' : `On to ${SC.DAYS[g.day + 1].name}`;
      show('done'); $('next').focus();
    } else if (g.mode === 'report') {
      const foot = g.style === 'foot', e = (foot ? SC.footEnding : SC.ending)(g), late = g.tardies(); store.set(null); $('eTitle').textContent = e.title; $('eText').textContent = e.text;
      fill($('ePeople'), g.hits.map((h) => make('li', !foot && h.how === 'leave' ? 'left' : '', make('b', '', h.name, make('small', '', DID[h.how][0])), make('span', '', (foot ? SC.footEpilogue : SC.epilogue)(h)))));
      $('eStats').textContent = `GPA ${g.gpa().toFixed(2)}. On time to ${10 - late} of 10 classes. ${foot ? `Hit by ${g.rules.hit} ${g.rules.hit === 1 ? 'rider' : 'riders'}. Dodged ${g.rules.dodged}.` : `${g.hits.length ? `Hit ${some(g.hits.length, 'person', 'people')}.` : 'Hit nobody.'}${g.rules.hit ? ` Knocked down ${g.rules.hit > 1 ? `${g.rules.hit} times` : 'once'} on Thursday, on foot.` : ''}`}`; fill($('eWeek'), gradeRow());
      const r = g.rules, tight = SC.tooClose(g), m = Math.round(r.side), part = Math.round((100 * r.side) / Math.max(1, r.side + r.street));
      $('eRules').textContent = foot ? `By UNL’s own rules, riders owe you three feet when they pass and should get off and walk in Pedestrian Priority Zones. ${r.close} ${r.close === 1 ? 'rider' : 'riders'} passed you closer than that.` : `By UNL’s own rules: electric scooters belong on streets, and ${part}% of your riding (${m} m) was on sidewalks. You passed ${some(tight, 'person', 'people')} with less than three feet of room, and rode through a Pedestrian Priority Zone ${r.zone} ${r.zone === 1 ? 'time' : 'times'}.`;
      endCard();
    }
  }
  // The newest message is always in full view, under the list of earlier ones. When the list needs room the map gives way first, and only then does the list scroll.
  function fitPhone() {
    const L = $('bTexts'), M = $('bMap'), P = L.parentElement, d = g.dest(), over = () => L.scrollHeight > L.clientHeight + 1, css = getComputedStyle(P);
    P.style.minHeight = ''; L.hidden = !L.children.length; M.hidden = false; $('bMore').hidden = true;
    const least = () => { P.style.minHeight = `${Math.ceil($('bLast').getBoundingClientRect().bottom - P.getBoundingClientRect().top - L.offsetHeight + parseFloat(css.paddingBottom) + parseFloat(css.borderBottomWidth) + Math.min(L.scrollHeight, 44))}px`; };
    if (over() || M.getBoundingClientRect().bottom > P.getBoundingClientRect().bottom || $('brief').scrollHeight > $('brief').clientHeight + 1) M.hidden = true;
    least(); if (over()) { $('bMore').hidden = false; least(); } L.tabIndex = over() ? 0 : -1; L.scrollTop = L.scrollHeight;
    SC.drawMap(M, map, { to: d, me: g.me, route: g.path, fit: [...g.path, [d.x, d.y], [g.me.x, g.me.y]] });
  }
  addEventListener('resize', () => { if (!busy && g.mode === 'brief' && !tuning) fitPhone(); });
  // The report shows everything at once if it fits. If not, it splits into parts, one at a time, and only a long list scrolls.
  let part = 'week'; const TABS = [...$('eTabs').children];
  function endCard(now) {
    if (!now) part = 'week'; const E = $('eCard'); show('report'); $('eWeek').parentElement.hidden = $('eTabs').firstElementChild.hidden = g.style === 'roam'; TABS[1].hidden = !$('ePeople').children.length;
    E.className = 'end sign'; const tight = g.style !== 'roam' && $('report').scrollHeight > $('report').clientHeight + 1; $('eTabs').hidden = !tight; if (tight) E.classList.add('tight', `at-${part}`);
    for (const b of TABS) b.setAttribute('aria-pressed', String(b.value === part)); if (!now) $('again').focus({ preventScroll: true });
  }
  for (const b of TABS) b.addEventListener('click', () => { part = b.value; endCard(true); });
  addEventListener('resize', () => { if (!busy && g.mode === 'report' && !tuning) endCard(true); });
  // ---------- Free Roam ----------
  const num = (n) => `${n < 0 ? '−' : ''}${Math.abs(n).toLocaleString()}`; // with a real minus sign
  const BELLS = new Set(['scooter', 'bike']);
  function roamScreen() {
    if (g.mode === 'ride') { if (paused) { todays($('zToday')); show('paused'); } else if (g.scene) sceneCard(); else show(''); return; }
    const R = g.roam, all = bests(), was = all[map.id] ?? 0, record = R.score > was, min = Math.max(1, Math.round(R.secs / 60)); toggleMap(false);
    if (record) { all[map.id] = R.score; try { localStorage.setItem(BEST, JSON.stringify(all)); } catch { /* private window: the score is not kept */ } }
    $('eTitle').textContent = `${num(R.score)} points`;
    $('eText').textContent = record ? `Your best yet on ${map.name}.` : R.score < 0 ? 'Campus would like you to walk for a while.' : !was ? 'Close calls and errands pay. Sightseeing is free.' : `Your best on ${map.name} is ${was.toLocaleString()}.`;
    fill($('ePeople'), [['Errands run', `${R.errands}${R.errands ? `, ${R.stars} of ${R.errands * 3} stars` : ''}`], ['Halls stamped', `${g.stamps.size} of ${map.dests.length}`], ['Close calls', R.close], ['Longest streak', R.best], ['People and cars hit', R.hits], ['Distance', `${(R.far / 1609).toFixed(1)} miles in ${some(min, 'minute')}`]].map(([k, v]) => make('li', '', make('span', '', k), make('b', '', String(v)))));
    $('eStats').textContent = ''; todays($('eToday')); endCard();
  }
  // ---------- picking a campus and a hall ----------
  let picking = false, style = ONLY || 'wheels', kind = SC.RIDES[set.last.kind] ? set.last.kind : 'scooter', sky = SC.OPEN[set.last.sky] ? set.last.sky : 'clear', hall = set.last.hall, toMap = null;
  const ABOUT = { city: 'Red brick, crowds, and the union in the middle of everything.', east: 'Buff brick, farm labs and an arboretum, two miles from City Campus.' };
  // Seconds of riding to a middling class, so you know what you are signing up for.
  const ride = (h) => { if (!h.ride) { const f = g.world.field(h.x, h.y), s = map.dests.map((d) => g.world.seconds(f, d.x, d.y)).sort((a, b) => a - b); h.ride = Math.round(s[s.length >> 1] / 5) * 5; } return h.ride; };
  function pickScreen() {
    show('pick'); if (!map.homes.some((h) => h.n === hall)) hall = map.homes[0].n;
    $('pStyle').hidden = $('pSay').hidden = !!ONLY; $('pHead').textContent = ONLY ? 'What are you riding?' : 'How are you getting there?';
    for (const b of $('pStyle').children) b.setAttribute('aria-pressed', String(b.value === style));
    $('pSay').textContent = $('pStyle').querySelector('[aria-pressed=true] span').textContent; $('pGear').hidden = style !== 'roam'; for (const b of $('pSky').children) b.setAttribute('aria-pressed', String(b.value === sky));
    for (const b of $('pRide').children) b.setAttribute('aria-pressed', String(b.value === kind));
    for (const b of $('pCampus').children) b.setAttribute('aria-pressed', String(b.value === want));
    const top = bests()[map.id]; $('pAbout').textContent = lost ? 'East Campus did not load. Check your connection, then pick it again.' : want !== map.id ? 'Fetching East Campus.' : style === 'roam' && (top || stamped()[map.id]?.length) ? `${top ? `Your best is ${top.toLocaleString()} points. ` : ''}${stamped()[map.id]?.length || 0} of ${map.dests.length} halls stamped.` : ABOUT[map.id];
    $('ride').textContent = `Start from ${map.homes.find((h) => h.n === hall).label}`;
    fill($('pHalls'), map.homes.map((h) => {
      const i = make('input', ''); i.type = 'radio'; i.name = 'hall'; i.value = h.n; i.checked = h.n === hall;
      i.addEventListener('change', () => { hall = h.n; pickScreen(); $('pHalls').querySelector(':checked').focus(); });
      return make('label', '', i, make('b', '', h.label), make('small', '', `${h.note ? h.note + '. ' : ''}${style === 'roam' ? '' : style === 'foot' ? `${Math.round((ride(h) * 14) / 50) * 50} m to class` : `${ride(h)} s ride to class`}`));
    }));
    toMap = SC.drawMap($('pMap'), map, { homes: map.homes, home: hall }); if (view) view.toward(map.homes.find((h) => h.n === hall));
  }
  for (const b of $('pStyle').children) b.addEventListener('click', () => { style = b.value; pickScreen(); });
  fill($('pRide'), Object.entries(SC.RIDES).map(([k, r]) => { const b = make('button', '', make('b', '', r.name), make('span', '', r.about)); b.value = k; b.addEventListener('click', () => { kind = k; pickScreen(); }); return b; }));
  fill($('pSky'), Object.entries(SC.OPEN).map(([k, o]) => { const b = make('button', '', o.name); b.value = k; b.addEventListener('click', () => { sky = k; pickScreen(); }); return b; }));
  for (const b of $('pCampus').children) b.addEventListener('click', () => {
    if (b.value !== want) { open(b.value); pickScreen(); }
  });
  $('pMap').addEventListener('click', (e) => {
    if (!toMap) return; const r = $('pMap').getBoundingClientRect(), [x, y] = toMap(e.clientX - r.left, e.clientY - r.top), far = (h) => Math.hypot(h.x - x, h.y - y);
    hall = map.homes.reduce((a, b) => (far(b) < far(a) ? b : a)).n; pickScreen();
  });
  addEventListener('resize', () => { if (picking && !waiting && !broke && g.mode === 'title' && !tuning) pickScreen(); });

  function sceneCard() {
    const s = g.scene; toggleMap(false); drop();
    $('sName').textContent = s.cast.name; $('sWho').textContent = `${s.cast.who} \u00b7\u00a0 Near ${s.place}`;
    if (s.phase === 'choose') {
      $('sSay').textContent = `“${s.cast.say}”`;
      fill($('sPick'), g.choices().map((c, i) => { const b = make('button', '', touchy ? '' : `${i + 1}. `, c.label, make('small', '', c.cost)); b.addEventListener('click', () => g.choose(c.how)); return b; }));
    } else { $('sSay').textContent = s.type === 'struck' || s.phase === 'help' ? SC.telling(g, s.cast, s.phase) : SC.shout(s.cast, g); fill($('sPick'), []); }
    show('scene');
  }

  const on = (id, fn) => $(id).addEventListener('click', () => { wake(); snd.play('tap'); fn(); refresh(); });
  on('start', () => { picking = true; setTimeout(() => $(ONLY ? 'pRide' : 'pStyle').querySelector('[aria-pressed=true]').focus()); }); on('again', () => { g.mode = 'title'; picking = true; hall = g.home || hall; style = g.style; kind = g.kind; idle(); }); on('back', () => { picking = false; setTimeout(() => $('start').focus()); });
  on('ride', () => { set.last = { campus: want, hall, kind, sky }; keep(); whenUp(() => { picking = false; if (style === 'roam') { const day = SC.dayOf(); best = bests()[map.id] || 0; g.freeRoam(hall, kind, sky, stamped()[map.id], day, daily()[map.id]); view.cut(); } else g.newWeek(hall, style); }, map.homes.find((h) => h.n === hall)); }); on('go', () => g.go()); on('next', () => g.next());
  on('resume', () => { resume(store.get()).catch(() => { picking = true; }).then(refresh); });
  on('unpause', () => pause(false)); on('pause', () => pause(true)); on('quit', () => { paused = false; if (g.style === 'roam') { g.finish(); return; } g.mode = 'title'; g.scene = null; idle(); });
  // The result as plain text, to paste to a friend.
  function resultText() {
    const R = g.roam; if (g.style === 'roam') return `Right of Way, Free Roam on ${map.name}\n${R.score.toLocaleString()} points on ${g.kind === 'skates' ? 'rollerblades' : `a ${SC.RIDES[g.kind].name.toLowerCase()}`}\n${R.errands} ${R.errands === 1 ? 'errand' : 'errands'}, ${R.stars} ${R.stars === 1 ? 'star' : 'stars'}, ${R.close} close calls, ${R.hits} hit\n${g.stamps.size} of ${map.dests.length} halls stamped`;
    return `Right of Way, ${g.style === 'foot' ? 'On Foot' : 'On Wheels'} on ${map.name}\n${g.results.map((r) => r.grade).join(' ')}\n${$('eStats').textContent}`;
  }
  $('copy').addEventListener('click', async () => {
    const text = resultText(); let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch { const t = make('textarea', ''); t.value = text; document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { /* no way to copy here */ } t.remove(); }
    $('copy').textContent = ok ? 'Copied' : 'Could not copy'; setTimeout(() => { $('copy').textContent = 'Copy result'; }, 1800);
  });
  for (const [k, [name, picks]] of Object.entries(OPTIONS)) {
    const row = make('div', 'opt', make('span', '', name), make('div', 'picks', ...picks.map(([v, t]) => { const b = make('button', '', t); b.name = k; b.pick = v; b.addEventListener('click', () => { const was = set[k]; set[k] = v; if (k === 'hints' && v) { set.known = {}; tries = {}; unhint(); } keep(); apply(); if (k === 'look' && was !== v) dispatchEvent(new Event('resize')); }); return b; })));
    row.lastChild.setAttribute('role', 'group'); row.lastChild.setAttribute('aria-label', name); $('oRest').append(row);
  }
  $('oSound').addEventListener('input', () => { set.sound = +$('oSound').value; wake(); apply(); }); $('oSound').addEventListener('change', keep); apply();
  for (const id of ['tune', 'tune2']) $(id).addEventListener('click', () => tune(true)); $('oDone').addEventListener('click', () => tune(false));
  // The picture is the world with no signs over it. It is copied right after a frame is drawn, because the canvas is wiped later.
  let snap = false; $('photo').addEventListener('click', () => { snap = true; });
  function photo() {
    snap = false; const say = (t) => { $('photo').textContent = t; setTimeout(() => { $('photo').textContent = 'Save a picture'; }, 1800); };
    try { $('view').toBlob((b) => { if (!b) { say('Could not save it'); return; } const a = make('a', ''); a.href = URL.createObjectURL(b); a.download = 'right-of-way.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); say('Saved'); }); } catch { say('Could not save it'); }
  }
  on('mute', () => { snd.setOn(!snd.on); $('mute').textContent = `Sound: ${snd.on ? 'on' : 'off'}`; });

  const points = (n) => `${n < 0 ? '' : '+'}${num(n)}`;
  // Points for a near miss pop up beside you, on the side they went by.
  function pop(e) {
    const P = $('pops'), b = make('div', e.side < 0 ? 'left' : 'right', make('b', '', points(e.points)), make('span', '', `${e.who === 'car' ? 'Past a car' : e.razor ? 'Razor thin' : 'Close call'}${e.times > 1 ? ` ×${e.times}` : ''}`));
    if (e.razor) b.classList.add('razor'); while (P.children.length > 2) P.firstChild.remove(); P.append(b); setTimeout(() => b.remove(), 1100);
  }
  let shownLast = -1; const buzz = (ms) => { if (touchy && set.shake) try { navigator.vibrate?.(ms); } catch { /* not on this phone */ } };
  let best = 0; // what this ride has to beat
  const SAYS = { today: (e) => (e.left ? `${points(e.points)} Done: ${e.text}. ${e.left} left today.` : `${points(e.points)} That is all of today’s list!`), halfway: (e) => `${e.name} reached. Now ${e.next}.`, bump: (e) => `${points(e.points)} ${{ ped: 'You hit someone', rider: 'You hit another rider', car: 'Hit by a car' }[e.who]}`, amends: (e) => `${points(e.points)} ${e.how === 'help' ? 'You stayed and helped' : 'You said sorry'}`, swap: (e) => SC.RIDES[e.kind].name, crew: (e) => e.say, errand: (e) => `${e.load} to ${e.name}. You have ${e.secs} seconds.`, delivered: (e) => `${'★'.repeat(e.stars)}${'☆'.repeat(3 - e.stars)} Delivered, ${points(e.points)}${e.careful ? '. Nobody hurt.' : ''}`, expired: () => 'Too late. They found someone else.', dropped: () => 'You left your errand behind.', stamp: (e) => (e.have === e.of ? `Every hall on ${map.name} stamped!` : `${e.name} stamped, ${e.have} of ${e.of}`), warp: (e) => e.name[0].toUpperCase() + e.name.slice(1), dodged: () => (g.battery < 100 ? 'Dodged. Sprint +18' : 'Dodged'), whoosh: (e) => `Too close! That ${SC.WHEELS[e.kind].name} owed you three feet.`, theirs: (e) => (e.kind === 'skates' ? '“On your left!”' : ''), close: () => SC.bark(g, 'close'), room: () => { const t = SC.bark(g, 'room'); return g.battery < 100 ? `${t}${/[”.]$/.test(t) ? '' : '.'} Boost +10` : t; }, bell: () => { const n = g.traffic.peds.filter((p) => p.heard > 2.3).length; return n ? `${some(n, 'person', 'people')} heard you` : ''; }, hurry: () => 'Ten seconds left', zone: () => 'Riding here goes in your week report', stopped: () => 'Campus staff: “Off the scooter, please. Walk it from here.”', late: () => 'You are late. You can still get in for 25 seconds.', brush: () => SC.bark(g, 'brush'), crash: (e) => ({ car: 'Hit by a car', wall: 'Wipeout', rider: `A ${(SC.WHEELS[e.kind] || SC.WHEELS.scooter).name} hit you. You both went down.`, riders: `You ran into a ${(SC.WHEELS[e.kind] || SC.WHEELS.scooter).name}` })[e.why] };
  // Seconds a message stays up, where it is not the usual, and how much it matters.
  const HOLDS = { stopped: 5, errand: 3.5, delivered: 2.6, stamp: 2.6, late: 3.5, zone: 3, hurry: 2.4, bell: 1.2, today: 3.6, halfway: 3, crew: 3 }, RANK = { today: 3, halfway: 2, bell: 0, theirs: 0, warp: 0, hurry: 2, zone: 2, crash: 2, delivered: 2, expired: 2, errand: 2, late: 3, stopped: 3 };
  function react() {
    for (const e of g.events.splice(0)) {
      const free = g.style === 'roam'; if (free && (e.type === 'crash' && e.why !== 'wall' || e.type === 'room')) continue;
      snd.play(e.type, e);
      if (e.type === 'go') { zones = g.rules.zone; taught = 0; unhint(0.5); } if (free && (e.type === 'errand' || e.type === 'stamp')) used('errand');
      if (free && e.type === 'go' && !learnt('errand')) toast('Yellow lights are errands. Ride up to a hall to stamp it.', 4);
      if (e.type === 'swap') refresh(); if (e.type === 'stamp') keepStamps(); if (e.type === 'today') keepToday(); if (free && e.type === 'pass') { pop(e); buzz(e.razor ? 22 : 12); } if (e.type === 'bump') buzz(80);
      const say = SAYS[e.type]?.(e); if (say) toast(say, HOLDS[e.type] || (e.type === 'crash' && e.why === 'rider' ? 3 : 1.8), RANK[e.type] ?? 1);
      if (e.type === 'go' && g.walk && (g.pal || !learnt('bell'))) toast(g.style === 'foot' ? (g.pal ? 'Eli is with you. Stay together.' : 'Watch both ways. They will not.') : 'Your scooter stays home. Watch for the others.', 3);
      if (['arrive', 'hit', 'choice', 'sceneEnd'].includes(e.type)) refresh();
    }
    if (best > 0 && g.style === 'roam' && g.mode === 'ride' && g.roam.score > best && toastT <= 0) { best = 0; snd.play('record', {}); toast(`Your best yet on ${map.name}`, 2.6, 1); }
  }
  // Metres left along the way, and whether the way runs behind you.
  let back = false, lastPath = null, left = 0;
  function arrow() {
    const P = g.path, p = g.ahead(), a = SC.angle(Math.atan2(p[1] - g.me.y, p[0] - g.me.x) - g.me.dir);
    if (P !== lastPath) { lastPath = P; left = 0; for (let i = 1; i < P.length; i++) left += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); }
    back = Math.abs(a) > (back ? 1.7 : 2.2); $('hArrow').style.transform = `rotate(${a}rad)`; const say = `${back ? 'Behind you, ' : ''}${Math.round(left)} m`; if ($('hDist').textContent !== say) $('hDist').textContent = say;
  }
  // The controls, taught one at a time while you ride, each at a moment when it helps. Once you have done a thing it is never brought up again.
  // keys, what they do, the same on a touch screen, and when to say it. The second list is for walking.
  const ahead = () => g.traffic.peds.some((p) => { const dx = p.x - g.me.x, dy = p.y - g.me.y, f = dx * Math.cos(g.me.dir) + dy * Math.sin(g.me.dir); return f > 4 && f < 15 && Math.abs(dy * Math.cos(g.me.dir) - dx * Math.sin(g.me.dir)) < 2.5 && p.down <= 0; });
  // A walk-only zone within 30 m that you are riding towards, but are not in yet.
  const zoneNear = () => !g.walk && !g.me.off && !g.zone && map.zones.some(({ b }) => { const dx = clamp(g.me.x, b[0], b[2]) - g.me.x, dy = clamp(g.me.y, b[1], b[3]) - g.me.y; return Math.hypot(dx, dy) < 30 && dx * Math.cos(g.me.dir) + dy * Math.sin(g.me.dir) > 0; });
  const HINTS = {
    go: ['W', 'Go', 'Push the stick up to go', () => true], turn: ['A D', 'Steer', 'Lean the stick to steer', () => g.me.v > 1.5],
    bell: ['Space', 'Ring so people step aside', 'Tap Bell so people step aside', () => g.me.v > 3 && ahead()], brake: ['S', 'Brake', 'Pull the stick down to brake', () => g.me.v > 5],
    boost: ['Shift', 'Hold to boost', 'Hold Boost to go faster', () => g.me.v > 5 && g.battery > 30], get off() { return g.style === 'roam' ? ['E', 'Change rides', 'Tap Swap to change rides', () => g.roam.secs > 20] : ['E', 'Get off and walk. Walk-only zone ahead', 'Walk-only zone ahead. Tap Walk to get off', zoneNear]; }, map: ['M', 'Campus map', 'Tap the small map to see all of campus', () => taught > 14],
  }, WALKING = {
    go: HINTS.go, turn: HINTS.turn, bell: ['Space', 'Sidestep', 'Tap Dodge to sidestep', () => g.threat && g.threat.t < 2.2], look: ['E', 'Hold to look behind you', 'Hold Look back to see behind you', () => g.threat?.behind],
    boost: ['Shift', 'Hold to sprint', 'Hold Sprint to go faster', () => g.me.v > 3 && g.battery > 30], map: HINTS.map,
  }, SAME = new Set(['go', 'turn', 'brake', 'boost', 'map']), BUTTON = { bell: 'tBell', boost: 'tBoost', off: 'tWalk', look: 'tLook', map: 'mini' };
  const mode = () => (g.style === 'roam' ? 'roam' : g.walk ? 'foot' : 'wheels');
  const learnt = (k) => (SAME.has(k) ? ['wheels', 'foot', 'roam'].some((m) => set.known[`${m}.${k}`]) : !!set.known[`${mode()}.${k}`]);
  // taught: seconds of this ride  hint: the one showing  rest: a pause before the next  tries: how often each has gone by unused since the page was opened
  let taught = 0, hint = '', shown = 0, rest = 0, tries = {};
  function used(k) {
    if (g.mode !== 'ride' || paused || learnt(k)) return; set.known[`${mode()}.${k}`] = 1; keep();
    if (k === hint) { $('hint').firstElementChild?.classList.add('used'); hint = 'done'; rest = 0.9; ring(''); }
  }
  const ring = (id) => { for (const e of document.querySelectorAll('.teach')) e.classList.remove('teach'); if (id) $(id).classList.add('teach'); };
  const unhint = (secs = 0) => { hint = ''; rest = secs; ring(''); $('hint').replaceChildren(); };
  function hints(dt) {
    taught += dt; const all = g.walk ? WALKING : HINTS; if (!set.hints) { if (hint) unhint(); return; }
    // The zone will not wait for its turn. Once you are in it, its own sign says the same.
    const urgent = !g.walk && g.style !== 'roam' && !learnt('off') && (tries.off || 0) < 2 && toastT <= 0 && zoneNear(); if (urgent && hint !== 'off' && hint !== 'go') unhint();
    if (hint === 'off' && g.zone && g.style !== 'roam') { tries.off = (tries.off || 0) + 1; unhint(3); }
    if (hint && hint !== 'done') { if (!all[hint]) unhint(); else if (hint !== 'go' && (shown += dt) > 7) { tries[hint] = (tries[hint] || 0) + 1; unhint(3); } return; }
    if ((rest -= dt) > 0) return; if (hint) unhint(0.6); if (rest > 0 || toastT > 0 || !$('zone').hidden || !$('nogo').hidden || mapOpen) return;
    const k = urgent ? 'off' : Object.keys(all).find((q) => !learnt(q) && (tries[q] || 0) < 2 && all[q][3]()); if (!k) return;
    const [key, does, tap] = all[k], say = k === 'bell' && g.style === 'roam' && !BELLS.has(g.kind) ? does.replace('Ring', 'Shout') : does; hint = k; shown = 0; if (touchy) ring(BUTTON[k] || (k === 'go' || k === 'turn' || k === 'brake' ? 'stick' : ''));
    $('hint').className = BUTTON[k] ? 'by' : ''; $('hint').replaceChildren(make('span', '', ...(touchy ? [k === 'bell' ? tap.replace('Bell', $('tBell').textContent) : tap] : [...key.split(' ').map((q) => make('kbd', '', q)), say])));
  }
  // The big warning across the top while you ride in a walk-only zone. It stays a moment after you leave, so that riding along the edge does not make it blink. The other signs move down to make room.
  let nogoT = 0;
  function nogo(dt) {
    const on = g.zone && !g.walk && !g.me.off, was = !$('nogo').hidden; nogoT = g.scene || mapOpen ? 0 : on ? 0.8 : nogoT - dt; const now = nogoT > 0; if (now === was) return;
    if (now) { $('nogo').querySelector('span').textContent = `Pedestrian Priority Zone. ${g.style === 'roam' ? 'Riders should be walking here.' : `${touchy ? 'Tap Walk' : 'Press E'} to get off and walk.`}`; if (g.style === 'roam') snd.play('zone', {}); buzz([70, 60, 70]); }
    $('nogo').hidden = !now; $('hud').style.setProperty('--bar', `${now ? $('nogo').offsetHeight : 0}px`); $('hud').classList.toggle('nogo', now); place();
  }
  // Writes on a sign only when the words change: writing the same ones again has the browser lay the page out for nothing.
  const write = (id, text, as = 'textContent') => { const el = $(id); text = String(text); if (el[as] !== text) el[as] = text; };
  function hud(dt) {
    $('hBoost').value = g.battery; if (touchy) $('tBoost').style.setProperty('--b', `${Math.round(g.battery)}%`); hints(dt); nogo(dt);
    if (g.style === 'roam') {
      const R = g.roam, m = Math.min(5, R.chain + 1), e = g.errand; $('hud').classList.toggle('errand', !!e);
      write('hName', e ? e.to.label : SC.RIDES[g.kind].name); write('hCourse', e ? `${Math.ceil(e.left)} s left. ${e.load}` : SC.nextToday(g) || `${g.stamps.size} of ${map.dests.length} halls stamped`); if (e) { arrow(); if (e.left < 10 && !e.told) { e.told = true; toast('Ten seconds left on this errand', 2.4, 2); } }
      write('hTime', num(R.score)); write('hWhen', R.chain ? `next pays ×${m}` : 'points'); write('hClock', `clock sign${R.chain ? ' low' : ''}`, 'className'); const lasts = g.lasts(); if (lasts !== shownLast) $('hLasts').style.transform = `scaleX(${shownLast = lasts})`;
      $('zone').hidden = $('warn').hidden = true; write('tWalk', 'Swap'); return;
    }
    const t = g.left, late = t < 0, s = Math.ceil(Math.abs(t)); $('hTime').textContent = `${late ? '+' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    $('hClock').className = `clock sign${late ? ' late' : t < 10 ? ' low' : ''}`; const when = late ? 'You are late' : t < 10 ? 'Hurry' : `${g.dest().at} class`; if ($('hWhen').textContent !== when) $('hWhen').textContent = when;
    arrow();
    const w = g.walk && !g.scene && !g.look && g.threat; $('warn').hidden = !w; if (w) { $('warn').className = `${w.at < 0 ? 'left' : 'right'}${w.t < 1 ? ' now' : ''}`; const n = SC.WHEELS[w.kind].name; $('warn').lastChild.textContent = `${n[0].toUpperCase()}${n.slice(1)}${w.behind ? ' behind you' : ''}`; }
    const z = (!g.walk || g.style === 'foot') && !g.scene && g.zone; $('zone').hidden = !z || !(g.me.off || g.walk); $('zone').classList.toggle('ok', g.me.off || g.walk); $('tWalk').textContent = g.me.off ? 'Ride' : 'Walk';
    const say = g.walk ? 'Pedestrian Priority Zone\nRiders should be walking here' : 'Pedestrian Priority Zone'; if ($('zone').textContent !== say) $('zone').textContent = say;
    if (!z && g.me.off && !g.walk && toastT <= 0) toast(`Out of the zone. ${touchy ? 'Tap Ride' : 'Press E'} to ride.`, 0.4, 0);
  }

  // Long names make the corner sign taller and wider, so what sits beside and under it is placed by measuring.
  function place() {
    if (!$('nogo').hidden) $('hud').style.setProperty('--bar', `${$('nogo').offsetHeight}px`);
    const d = document.querySelector('.dest').getBoundingClientRect(), c = $('hClock').getBoundingClientRect(), H = $('hud'); if (!d.width || !c.width) return;
    const room = Math.floor(2 * Math.min(innerWidth / 2 - d.right, c.left - innerWidth / 2) - 24), S = H.style;
    S.setProperty('--under', `${Math.ceil(Math.max(d.bottom, c.bottom))}px`); S.setProperty('--beside', `${Math.ceil(d.right)}px`); S.setProperty('--room', `${room}px`); $('mapWrap').style.setProperty('--under', `${Math.ceil(Math.max(d.bottom, c.bottom))}px`); H.classList.toggle('drop', room < 250);
  }
  if (globalThis.ResizeObserver) { const o = new ResizeObserver(place); o.observe(document.querySelector('.dest')); o.observe($('hClock')); } addEventListener('resize', place);

  // The title screen needs a living campus behind it.
  function idle() { const [x, y] = map.view; Object.assign(g.me, { x, y: y + 14, v: 0 }); Object.assign(g.traffic, { wantPeds: 90, wantCars: 6, wantRiders: 6, pedPace: 1, every: false }); g.traffic.reset(g.me); view.cut(); }

  // Each picture moves the game on by an even share of the time that has passed. Whole steps of a sixtieth would give one picture no step
  // and the next one two, which looks like stumbling. owed: time that has passed but has not been played yet, even: how long a picture has been taking of late.
  const STEP = 1 / 60; let last = 0, owed = 0, even = STEP;
  function frame(now) {
    if (busy) { last = now; requestAnimationFrame(frame); return; }
    const real = Math.min(0.1, (now - last) / 1000 || 0); last = now; even += (real - even) * 0.2; owed = Math.min(0.1, owed + real); const dt = Math.max(0, even + (owed - even) * 0.15); owed -= dt;
    if (!paused) {
      const inp = input(dt), hold = choosing(), n = hold ? 0 : Math.max(1, Math.ceil(dt / STEP - 0.4));
      if (g.mode !== 'ride') inp.steer = inp.gas = 0;
      for (let i = 0; i < n; i++) g.step(dt / n, inp);
      react();
    }
    if (g.mode === 'ride') { hud(paused ? 0 : dt); if (mapOpen) paint(); else if (!g.scene) SC.drawMini($('mini').firstElementChild, map, g.me, g.dest(), g.style === 'roam' ? g.offers : [], g.dest() ? g.path : [], g.style === 'roam' ? SC.goals(g) : []); }
    if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.remove('on');
    snd.step(g, dt || STEP, paused);
    draw(dt || STEP, real || STEP); if (snap) photo(); requestAnimationFrame(frame);
  }

  // Weeks saved before East Campus existed have no campus, and were all on City.
  async function resume(s) { if (await open(s.campus || 'city')) g.load(s); }
  const boot = async (data) => { if (ONLY) data = null; open(data?.week?.campus || set.last.campus); refresh(); if (data?.week) { try { await resume(data.week); } catch { g.mode = 'title'; } refresh(); } };
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ week: g.save ? g.save() : null }));
  // The lettering is worth a short wait, so signs and maps do not change under your eyes.
  const sheet = $('font'), styled = !sheet || sheet.sheet && sheet.media !== 'print' ? Promise.resolve() : new Promise((r) => { sheet.addEventListener('load', r); sheet.addEventListener('error', r); });
  const lettering = Promise.race([styled.then(() => document.fonts?.load?.('900 40px Overpass')), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
  requestAnimationFrame(frame); if (hot?.ready) hot.ready(boot); else boot(hot?.data);
  // A button on the title that was pressed before the game had arrived is answered now (see index.html).
  $('title').onclick = null; const early = globalThis.EARLY && $(globalThis.EARLY); if (early) { early.removeAttribute('aria-busy'); early.click(); }
})((globalThis.SC = globalThis.SC || {}));
