// NIGHT PRESS — game flow, input, scoring ledger, synthesized press-room
// audio, persistent save, and screenshot staging (?shot=cover|atlas|codex|
// settlement). No assets, no network: every sound is WebAudio, every scene
// is drawn from a seed in scene.js.
import { PLATES, FORGERIES, MEDALS } from './data.js';
import { buildPlate, PW, PH } from './scene.js';
import { drawPlay, drawAtlas, drawCodex, drawSettlement, drawTitle, W, H, PANEL_L, PANEL_R } from './render.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- save ---------------------------------------------------------------
function freshSave() {
  return { stars: Array(24).fill(0), best: Array(24).fill(0), medals: {}, kinds: {},
    proofs: Array.from({ length: 24 }, () => [0, 0, 0]),
    totalScore: 0, cleanPlates: 0, parPlates: 0, noHintPlates: 0 };
}
let save = freshSave();
try {
  const raw = localStorage.getItem('night-press-save');
  if (raw) save = { ...freshSave(), ...JSON.parse(raw) };
} catch (e) { /* private mode: play unsaved */ }
function persist() {
  try { localStorage.setItem('night-press-save', JSON.stringify(save)); } catch (e) { /* unsaved */ }
}

// ---- audio: stamp thump, paper tick, bell, press-room murmur ------------
let AC = null, master = null;
function audio() {
  if (AC) return AC;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination);
  } catch (e) { AC = null; }
  return AC;
}
function tone(freq, dur, type = 'sine', vol = 0.2, slide = 0) {
  if (!audio()) return;
  const o = AC.createOscillator(), g = AC.createGain(), now = AC.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, now);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), now + dur);
  g.gain.setValueAtTime(vol, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  o.connect(g); g.connect(master); o.start(now); o.stop(now + dur);
}
const sfx = {
  stamp(combo) { tone(140 + combo * 22, 0.16, 'triangle', 0.42, -70); tone(880 + combo * 60, 0.1, 'sine', 0.14); },
  wrong() { tone(160, 0.22, 'sawtooth', 0.13, -60); },
  spare() { tone(660, 0.14, 'sine', 0.16, 240); tone(990, 0.18, 'sine', 0.1, 160); },
  hint() { tone(1175, 0.2, 'sine', 0.14); },
  bell() { tone(523, 1.1, 'sine', 0.3); tone(784, 0.9, 'sine', 0.16); tone(1047, 0.7, 'sine', 0.08); },
  seal() { [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.22), i * 110)); },
};

// ---- state ---------------------------------------------------------------
const st = {
  screen: 'title', sel: 0, save,
  plate: PLATES[16], scene: null, clock: 0, elapsed: 0, score: 0,
  combo: 0, bestCombo: 0, wrong: 0, livingHit: 0, hints: 3, hintsUsed: 0,
  blots: [], toast: '', toastAt: -9, hintAt: -9, hintDiff: null,
  cursor: { x: PW / 2, y: PH / 2 }, cursorSide: 1, cursorOn: false,
  mouse: null, magnifier: false, paused: false, ledger: null, lastTick: 0,
  reduced, teachSpare: null, lensR: 0,
};

function startPlate(index) {
  st.plate = PLATES[index];
  st.scene = buildPlate(st.plate);
  st.clock = st.plate.clock; st.elapsed = 0; st.score = 0;
  st.combo = 0; st.bestCombo = 0; st.wrong = 0; st.livingHit = 0;
  st.hints = 3; st.hintsUsed = 0; st.blots = []; st.hintDiff = null;
  st.paused = false; st.screen = 'play';
  st.magnifier = false; st.lensR = 0;
  // first plate teaches the rule: one bird wears the teal SPARE ring.
  // Later plates never mark the living — spotting them is the game.
  st.teachSpare = st.plate.n === 1
    ? st.scene.objs.filter(o => o.kind === 'bird')
        .sort((a, b) => Math.abs(a.x - PW / 2) - Math.abs(b.x - PW / 2))[0] || null
    : null;
  toast(`Plate ${st.plate.n}: ${st.scene.diffs.length} changes hide in the night print. Par ${st.plate.par}s.`);
  announce(`Plate ${st.plate.n}. ${st.scene.diffs.length} differences to find.`);
}
function toast(msg) { st.toast = msg; st.toastAt = now(); }
function announce(msg) { if (status) status.textContent = msg; }
let T0 = performance.now();
function now() { return (performance.now() - T0) / 1000; }

// ---- stamping -------------------------------------------------------------
function stampAt(px, py) {
  if (st.screen !== 'play' || st.paused) return;
  const side = px > W / 2 ? 1 : 0;
  const panel = side ? PANEL_R : PANEL_L;
  const x = px - panel.x, y = py - panel.y;
  if (x < 0 || y < 0 || x > PW || y > PH) return;
  const hit = st.scene.diffs.find(d => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
  if (hit) {
    hit.found = true; hit.foundAt = now();
    st.combo++; st.bestCombo = Math.max(st.bestCombo, st.combo);
    const gain = 100 * (1 + Math.min(9, st.combo - 1));
    st.score += gain;
    save.kinds[hit.kind] = (save.kinds[hit.kind] || 0) + 1;
    const kind = FORGERIES.find(f => f.id === hit.kind);
    const remain = st.scene.diffs.filter(d => !d.found).length;
    toast(`${kind.name}! +${gain} · ${remain} still hidden`);
    announce(`${kind.name}. ${remain} differences remain.`);
    sfx.stamp(st.combo);
    if (remain === 0) finishPlate(true);
    return;
  }
  // living things breathe in both prints: sparing is the lesson, -5s
  const living = st.scene.objs.find(o => o.living && Math.hypot(o.x - x, o.y - y) <= Math.max(30, o.s * 1.6));
  st.combo = 0;
  if (living) {
    st.livingHit++; st.clock -= 5;
    st.blots.push({ x, y, at: now(), msg: 'IT BREATHES — SPARE IT  -5s', living: true });
    toast('That one breathes in both prints. Spare it. -5s');
    sfx.spare();
  } else {
    st.wrong++; st.clock -= 8;
    st.blots.push({ x, y, at: now(), msg: 'SAME INK  -8s', living: false });
    toast('Same ink in both prints. Wrong stamp. -8s');
    sfx.wrong();
  }
  if (st.clock <= 0) finishPlate(false);
}

function useHint() {
  if (st.screen !== 'play' || st.hints <= 0) return;
  const open = st.scene.diffs.filter(d => !d.found);
  if (!open.length) return;
  st.hintDiff = open[Math.floor(Math.random() * open.length)];
  st.hintAt = now(); st.hints--; st.hintsUsed++;
  st.score = Math.max(0, st.score - 150);
  toast('The foreman circles a neighbourhood. -150');
  sfx.hint();
}

function finishPlate(cleared) {
  const found = st.scene.diffs.filter(d => d.found).length;
  const elapsed = Math.round(st.elapsed);
  const ledger = {
    cleared, found, elapsed, wrong: st.wrong, livingHit: st.livingHit,
    hintsUsed: st.hintsUsed, bestCombo: st.bestCombo,
    base: found * 100,
    comboBonus: st.bestCombo * 60,
    parBonus: cleared && elapsed <= st.plate.par ? (st.plate.par - elapsed) * 12 + 300 : 0,
    cleanBonus: cleared && st.wrong === 0 ? 400 : 0,
    hintBonus: cleared && st.hintsUsed === 0 ? 250 : 0,
    mercyBonus: cleared && st.livingHit === 0 ? 200 : 0,
    stars: 0, total: 0, newMedals: [], newProofs: [],
  };
  ledger.total = ledger.base + ledger.comboBonus + ledger.parBonus +
    ledger.cleanBonus + ledger.hintBonus + ledger.mercyBonus;
  if (cleared) {
    ledger.stars = 1 + (st.wrong === 0 ? 1 : 0) + (elapsed <= st.plate.par ? 1 : 0);
    const i = st.plate.n - 1;
    save.stars[i] = Math.max(save.stars[i], ledger.stars);
    save.best[i] = Math.max(save.best[i], ledger.total);
    if (st.wrong === 0) save.cleanPlates++;
    if (elapsed <= st.plate.par) save.parPlates++;
    if (st.hintsUsed === 0) save.noHintPlates++;
    // proof stamps: clean / under par / mercy, one set per plate (72 total)
    if (!save.proofs) save.proofs = Array.from({ length: 24 }, () => [0, 0, 0]);
    const earned = [st.wrong === 0, elapsed <= st.plate.par, st.livingHit === 0];
    const names = ['CLEAN', 'UNDER PAR', 'MERCY'];
    earned.forEach((ok, k) => {
      if (ok && !save.proofs[i][k]) {
        save.proofs[i][k] = 1;
        ledger.newProofs.push(names[k]);
      }
    });
  }
  st.settledAt = now();
  save.totalScore += ledger.total;
  awardMedals(ledger);
  st.ledger = ledger;
  st.screen = 'settlement';
  persist();
  if (cleared) sfx.seal(); else sfx.bell();
  announce(cleared ? `Plate sealed. ${ledger.stars} stars.` : 'The tide bell rang.');
}

function awardMedals(ledger) {
  const grant = id => {
    if (!save.medals[id]) {
      save.medals[id] = 1;
      const m = MEDALS.find(x => x.id === id);
      if (m) ledger.newMedals.push(m.name);
    }
  };
  if (ledger.cleared) grant('plate' + st.plate.n);
  for (const f of FORGERIES) if ((save.kinds[f.id] || 0) >= 6) grant('kind-' + f.id);
  if (save.cleanPlates >= 1) grant('clean10');
  if (save.cleanPlates >= 6) grant('clean24');
  if (save.parPlates >= 1) grant('swift');
  if (save.parPlates >= 12) grant('swift12');
  if (save.noHintPlates >= 1) grant('nohint');
  if (save.noHintPlates >= 12) grant('nohint12');
  if (st.bestCombo >= 8) grant('combo8');
  if (st.bestCombo >= 12) grant('combo12');
  if (ledger.cleared && st.livingHit === 0) grant('spare');
  if (save.stars.reduce((a, b) => a + b, 0) >= 72) grant('stars72');
  if (save.stars.every(s => s > 0)) grant('allplates');
  if (save.totalScore >= 60000) grant('ledger');
}

// ---- input -----------------------------------------------------------------
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener('pointermove', e => { st.mouse = toGame(e); });
canvas.addEventListener('pointerdown', e => {
  audio();
  const p = toGame(e);
  if (st.screen === 'title') { st.screen = 'atlas'; return; }
  if (st.screen === 'atlas') {
    PLATES.forEach((pl, i) => {
      const x = 36 + (i % 6) * 204, y = 132 + Math.floor(i / 6) * 122;
      if (p.x >= x && p.x <= x + 188 && p.y >= y && p.y <= y + 106) { st.sel = i; startPlate(i); }
    });
    return;
  }
  if (st.screen === 'play') stampAt(p.x, p.y);
  else if (st.screen === 'settlement') startPlate(Math.min(23, st.plate.n));
  else if (st.screen === 'codex') st.screen = 'atlas';
});
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  audio();
  if (st.screen === 'title' && (k === 'enter' || k === ' ')) { st.screen = 'atlas'; return; }
  if (k === 'escape') {
    if (st.screen === 'play' || st.screen === 'codex' || st.screen === 'settlement') st.screen = 'atlas';
    return;
  }
  if (st.screen === 'atlas') {
    if (k === 'arrowright') st.sel = Math.min(23, st.sel + 1);
    if (k === 'arrowleft') st.sel = Math.max(0, st.sel - 1);
    if (k === 'arrowdown') st.sel = Math.min(23, st.sel + 6);
    if (k === 'arrowup') st.sel = Math.max(0, st.sel - 6);
    if (k === 'enter' || k === ' ') startPlate(st.sel);
    if (k === 'c') st.screen = 'codex';
    if (k === 'd') { // daily plate, date-seeded
      const d = new Date();
      startPlate((d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate()) % 24);
    }
    return;
  }
  if (st.screen === 'codex') { if (k === 'c' || k === 'enter') st.screen = 'atlas'; return; }
  if (st.screen === 'settlement') {
    if (k === 'enter') startPlate(Math.min(23, st.plate.n));
    if (k === 'r') startPlate(st.plate.n - 1);
    if (k === 'c') st.screen = 'codex';
    return;
  }
  if (st.screen === 'play') {
    const step = e.shiftKey ? 26 : 11;
    if (k.startsWith('arrow')) {
      st.cursorOn = true;
      if (k === 'arrowleft') st.cursor.x = Math.max(8, st.cursor.x - step);
      if (k === 'arrowright') st.cursor.x = Math.min(PW - 8, st.cursor.x + step);
      if (k === 'arrowup') st.cursor.y = Math.max(8, st.cursor.y - step);
      if (k === 'arrowdown') st.cursor.y = Math.min(PH - 8, st.cursor.y + step);
    }
    if (k === 'tab') { e.preventDefault(); st.cursorSide = 1 - st.cursorSide; st.cursorOn = true; }
    if (k === 'enter' || k === ' ') {
      const panel = st.cursorSide ? PANEL_R : PANEL_L;
      stampAt(panel.x + st.cursor.x, panel.y + st.cursor.y);
    }
    if (k === 'h') useHint();
    if (k === 'm') st.magnifier = !st.magnifier;
    if (k === 'p') st.paused = !st.paused;
  }
});

// ---- screenshot staging: real renders of real states -----------------------
function stageShot(name) {
  if (name === 'cover') {
    const idx = Math.min(23, Math.max(0, (parseInt(params.get('plate') || '12', 10) || 12) - 1));
    startPlate(idx); // default plate 12, Market Noon, 12 changes
    st.elapsed = 64; st.clock = st.plate.clock - 64;
    st.combo = 5; st.bestCombo = 5; st.score = 1750; st.wrong = 1;
    // stamp six well-spread finds so rings and kind tags never collide,
    // leaving the rest still hidden for the hunt to read at a glance
    const spread = [];
    const candidates = st.scene.diffs.filter(d =>
      d.x > 58 && d.x < PW - 58 && d.y > 52 && d.y < PH - 44);
    for (const d of candidates) {
      if (spread.length >= 6) break;
      if (spread.some(s => s.kind === d.kind)) continue;
      if (spread.every(s => Math.hypot(s.x - d.x, s.y - d.y) > 118)) spread.push(d);
    }
    for (const d of candidates) {
      if (spread.length >= 6) break;
      if (!spread.includes(d)) spread.push(d);
    }
    spread.forEach((d, i) => {
      d.found = true; d.foundAt = now() - 3 - i;
      save.kinds[d.kind] = (save.kinds[d.kind] || 0) + 1;
    });
    const last = spread[spread.length - 1];
    const kind = FORGERIES.find(f => f.id === last.kind);
    const remain = st.scene.diffs.length - spread.length;
    toast(`${kind.name}! +500 · ${remain} STILL TO FIND — spare what breathes`);
    st.toastAt = 1e9; // hold the banner for the staged render
    // stage the two selling points a thumbnail must read: a living bird
    // wearing the teal SPARE ring (clear of every found stamp), and the
    // magnifier resting on the night print's right edge, zooming the
    // lit windows and painted sign without covering the hunt
    // pick the living thing with the clearest space around it, near the
    // middle of the print and clear of the lens, so the ring never sits
    // on a stamp, a hidden change, or the glass
    st.teachSpare = st.scene.objs.filter(o => o.living)
      .filter(b => b.x > 56 && b.x < PW - 56 && b.y > 72)
      .filter(b => Math.hypot(b.x - 478, b.y - 184) > 130)
      .map(b => ({ b, score: Math.min(...st.scene.diffs.map(d => Math.hypot(d.x - b.x, d.y - b.y)))
        - Math.abs(b.x - PW / 2) * 0.15 }))
      .filter(({ score }) => score > 34)
      .sort((a, b) => b.score - a.score)[0]?.b || null;
    st.magnifier = true;
    st.lensR = 58;
    st.mouse = { x: PANEL_R.x + 486, y: PANEL_R.y + 172 };
  } else if (name === 'atlas') {
    save.stars = [3, 3, 2, 3, 2, 1, 3, 2, 2, 1, 0, 0, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    save.best = save.stars.map((s, i) => s ? 1400 + i * 137 : 0);
    save.proofs = save.stars.map((s, i) => [s >= 2 ? 1 : 0, s === 3 ? 1 : 0, s >= 1 && i % 2 ? 1 : 0]);
    save.totalScore = 21340; st.sel = 11; st.screen = 'atlas';
  } else if (name === 'codex') {
    save.kinds = { vanish: 8, recolor: 11, flip: 6, shift: 4, resize: 7, relabel: 9,
      lights: 12, stripes: 5, extra: 6, pattern: 3, tilt: 4, shadow: 2 };
    for (const m of MEDALS.slice(0, 17)) save.medals[m.id] = 1;
    save.proofs = Array.from({ length: 24 }, (_, i) => [i < 9 ? 1 : 0, i < 6 ? 1 : 0, i < 8 ? 1 : 0]);
    st.screen = 'codex';
  } else if (name === 'settlement') {
    startPlate(22);
    st.scene.diffs.forEach(d => { d.found = true; d.foundAt = now() - 5; });
    st.elapsed = 71; st.bestCombo = 9; st.wrong = 0; st.livingHit = 0; st.hintsUsed = 0;
    save.stars = [3, 3, 2, 3, 2, 1, 3, 2, 2, 1, 2, 1, 2, 1, 1, 2, 2, 1, 2, 1, 2, 1, 0, 0];
    save.proofs = Array.from({ length: 24 }, (_, i) => [i < 9 ? 1 : 0, i < 6 ? 1 : 0, i < 8 ? 1 : 0]);
    save.totalScore = 28460;
    // seed a save that agrees with itself: 22 sealed plates already hold
    // their plate seals, six forgery kinds are mastered, the craft seals
    // those plates would have earned are in — so this plate's new medals
    // (its seal + Eight in rhythm) land on a believable edition count
    save.medals = {};
    save.stars.forEach((s, i) => { if (s > 0) save.medals['plate' + (i + 1)] = 1; });
    save.kinds = { vanish: 9, recolor: 12, flip: 6, shift: 5, resize: 8, relabel: 10,
      lights: 13, stripes: 5, extra: 7, pattern: 4, tilt: 5, shadow: 3 };
    for (const f of FORGERIES) if (save.kinds[f.id] >= 6) save.medals['kind-' + f.id] = 1;
    for (const id of ['clean10', 'clean24', 'swift', 'nohint', 'spare']) save.medals[id] = 1;
    save.cleanPlates = 7; save.parPlates = 5; save.noHintPlates = 6;
    save.best = save.stars.map((s, i) => s ? 1500 + i * 121 : 0);
    finishPlate(true);
    st.settledAt = now() - 2; // stars already landed for the staged render
  }
}
const shot = params.get('shot');
if (shot) stageShot(shot);

// ---- main loop ---------------------------------------------------------------
let prev = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - prev) / 1000);
  prev = ts;
  const t = reduced ? 1.2 : now();
  if (st.screen === 'play' && !st.paused && !shot) {
    st.elapsed += dt; st.clock -= dt;
    if (st.clock <= 10.2 && st.clock > 0 && Math.ceil(st.clock) !== st.lastTick) {
      st.lastTick = Math.ceil(st.clock); tone(980, 0.07, 'sine', 0.09);
    }
    if (st.clock <= 0) finishPlate(false);
  }
  if (st.screen === 'title') drawTitle(c, st, t);
  else if (st.screen === 'atlas') drawAtlas(c, st, t);
  else if (st.screen === 'codex') drawCodex(c, st);
  else if (st.screen === 'settlement') drawSettlement(c, st, t);
  else drawPlay(c, st, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
