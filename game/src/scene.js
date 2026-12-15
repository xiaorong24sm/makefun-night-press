// Procedural plate scenes: one seeded layout, two prints. The right print
// carries the night shift's alterations; living things (birds, smoke, water
// glints) breathe identically in both, so they are never a difference.
import { DISTRICTS } from './data.js';

export const PW = 560, PH = 440; // one print, in plate coordinates

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
const PALETTE = ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#457b9d', '#9b5de5', '#f15bb5', '#00bbf9', '#fee440', '#606c38'];

// Build the object list for a plate. Every object knows how to be altered.
export function buildPlate(plate) {
  const r = rng(plate.seed);
  const dist = DISTRICTS[plate.district];
  const objs = [];
  let id = 0;
  const add = (kind, x, y, s, extra = {}) =>
    objs.push({ id: id++, kind, x, y, s, color: pick(r, PALETTE), color2: pick(r, PALETTE),
      flip: r() < 0.5 ? 1 : -1, label: 1 + Math.floor(r() * 90), lit: r() < 0.55,
      stripes: r() < 0.5, pattern: Math.floor(r() * 3), tilt: 0, shadow: 1, gone: false, ...extra });

  // sky furniture
  add('sun', 70 + r() * 420, 52 + r() * 40, 26 + r() * 10);
  for (let i = 0; i < 5; i++) add('cloud', 40 + r() * 480, 30 + r() * 90, 26 + r() * 30);
  for (let i = 0; i < 14; i++) add('star', 16 + r() * 528, 14 + r() * 150, 4 + r() * 5);
  // living things spread across the plate, never clustered in one corner
  for (let i = 0; i < 4; i++) add('bird', 55 + i * 132 + r() * 72, 58 + r() * 104, 16 + r() * 7, { living: true });
  // far skyline / hills silhouettes
  for (let i = 0; i < 7; i++) add('farhouse', 8 + i * 80 + r() * 18, 196 + r() * 22, 30 + r() * 26);
  add('tower', 470 + r() * 40, 150, 34);
  add('clock', 52 + r() * 60, 128, 30);
  // the street of houses with windows, awnings, signs, doors
  let x = 6;
  while (x < PW - 70) {
    const w = 74 + r() * 44, h = 108 + r() * 62, top = 322 - h;
    const house = { x: x + w / 2, y: top + h / 2, w, h, top };
    add('house', house.x, house.y, w, { w, h, top });
    const cols = Math.max(2, Math.floor(w / 30)), rows = Math.max(2, Math.floor(h / 44));
    for (let c = 0; c < cols; c++) for (let rw = 0; rw < rows; rw++)
      add('window', x + 16 + c * ((w - 32) / Math.max(1, cols - 1 || 1)), top + 30 + rw * 38, 11);
    add('awning', house.x, top + h - 34, w * 0.42);
    add('door', x + 16 + r() * (w - 32), 322 - 20, 15);
    add('sign', house.x, top + 13, 17, { label: 1 + Math.floor(r() * 90) });
    if (r() < 0.8) add('chimney', x + 12 + r() * (w - 24), top - 8, 10);
    x += w + 4 + r() * 10;
  }
  // foreground props along the quay / street
  for (let i = 0; i < 5; i++) add('lamp', 34 + i * 122 + r() * 30, 348, 30);
  for (let i = 0; i < 6; i++) add(pick(r, ['crate', 'barrel', 'bottle', 'plant']), 24 + r() * 512, 392 + r() * 34, 15 + r() * 12);
  for (let i = 0; i < 3; i++) add('tree', 40 + r() * 480, 330 + r() * 26, 30 + r() * 16);
  add('boat', 90 + r() * 120, 404, 44);
  add('boat', 360 + r() * 130, 412, 36);
  add('cat', 60 + r() * 440, 384 + r() * 30, 15);
  add('flag', 250 + r() * 80, 236, 26);
  add('flag', 60 + r() * 60, 250, 22);
  for (let i = 0; i < 3; i++) add('smoke', 75 + i * 185 + r() * 95, 118 + r() * 58, 17 + r() * 9, { living: true });

  // Choose alterations: spread across the plate, never on living things,
  // and only kinds that visibly change that object (a renumbered cloud or
  // a repatterned crate would be a difference nobody could ever see).
  const POOLS = {
    cloud: ['vanish', 'extra', 'resize', 'shift'],
    star: ['vanish', 'extra', 'lights', 'resize'],
    farhouse: ['lights', 'vanish', 'resize', 'tilt'],
    tower: ['lights', 'recolor', 'vanish', 'tilt', 'resize'],
    clock: ['relabel', 'resize', 'tilt', 'vanish', 'flip'],
    house: ['pattern', 'recolor', 'shadow'],
    window: ['lights', 'stripes', 'vanish', 'resize', 'shift'],
    awning: ['stripes', 'recolor', 'tilt', 'vanish', 'resize'],
    door: ['recolor', 'vanish', 'resize', 'shift', 'tilt'],
    sign: ['relabel', 'recolor', 'tilt', 'vanish', 'resize'],
    chimney: ['recolor', 'vanish', 'tilt', 'resize', 'shift'],
    lamp: ['lights', 'vanish', 'shadow', 'tilt', 'resize'],
    crate: ['recolor', 'shadow', 'tilt', 'vanish', 'resize'],
    barrel: ['recolor', 'shadow', 'vanish', 'resize', 'tilt'],
    bottle: ['relabel', 'recolor', 'vanish', 'resize', 'tilt', 'shadow'],
    plant: ['recolor', 'vanish', 'resize', 'tilt', 'shadow'],
    tree: ['recolor', 'shadow', 'vanish', 'resize', 'tilt', 'flip'],
    boat: ['stripes', 'recolor', 'flip', 'vanish', 'resize', 'tilt'],
    cat: ['recolor', 'flip', 'shadow', 'vanish', 'resize', 'tilt'],
    flag: ['stripes', 'recolor', 'flip', 'vanish', 'tilt', 'resize'],
  };
  const eligible = objs.filter(o => !o.living && POOLS[o.kind]);
  // Fisher-Yates with the seeded rng: same plate in every engine
  const shuffled = [...eligible];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const diffs = [];
  const usedKinds = new Set();
  const take = (o) => {
    const pool = POOLS[o.kind];
    const fresh = pool.filter(k => !usedKinds.has(k));
    const kind = pick(r, fresh.length ? fresh : pool);
    usedKinds.add(kind);
    diffs.push({ objId: o.id, kind, x: o.x, y: o.y,
      r: Math.min(52, Math.max(24, o.s * 1.15)), found: false });
  };
  for (const o of shuffled) {
    if (diffs.length >= plate.diffs) break;
    if (diffs.some(d => Math.hypot(d.x - o.x, d.y - o.y) < 52)) continue;
    take(o);
  }
  // if spacing starved us, top up without the spacing rule
  for (const o of shuffled) {
    if (diffs.length >= plate.diffs) break;
    if (!diffs.some(d => d.objId === o.id)) take(o);
  }
  return { plate, dist, objs, diffs };
}

// The altered twin of one object, for the right-hand print.
export function altered(obj, kind) {
  const o = { ...obj };
  switch (kind) {
    case 'vanish': o.gone = true; break;
    case 'recolor': o.color = PALETTE[(PALETTE.indexOf(o.color) + 3) % PALETTE.length]; o.color2 = o.color; break;
    case 'flip': o.flip = -o.flip; break;
    case 'shift': o.x += 17; break;
    case 'resize': o.s *= 1.38; if (o.w) { o.w *= 1.2; } break;
    case 'relabel': o.label = o.label + 7 > 99 ? o.label - 13 : o.label + 7; break;
    case 'lights': o.lit = !o.lit; break;
    case 'stripes': o.stripes = !o.stripes; break;
    case 'extra': o.extra = true; break;
    case 'pattern': o.pattern = (o.pattern + 1) % 3; break;
    case 'tilt': o.tilt = 0.22; break;
    case 'shadow': o.shadow = -1; break;
  }
  return o;
}

// ---- drawing one print -------------------------------------------------
function rr(c, x, y, w, h, rad) {
  c.beginPath(); c.roundRect(x, y, w, h, rad);
}
function shadowOf(c, o, groundY) {
  if (o.gone) return;
  c.fillStyle = 'rgba(10,16,28,0.28)';
  c.beginPath();
  c.ellipse(o.x + o.shadow * o.s * 0.55, groundY, o.s * 0.9, o.s * 0.18, 0, 0, 7);
  c.fill();
}

// Darken a hex colour toward deep blue for the night print. The grade is
// a wash over sky, backdrop and ground only — printed objects keep their
// ink, so an altered roof or sail still pops against the night and no
// difference gets harder to see than it was in daylight. No new countable
// objects appear at night (no extra moon or stars to mistake for a change):
// the sun simply cools to a pale disc and the same stars burn brighter.
function nightShade(hex, keep) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * keep + 10 * (1 - keep));
  const g = Math.round(((n >> 8) & 255) * keep + 22 * (1 - keep));
  const b = Math.round((n & 255) * keep + 58 * (1 - keep));
  return `rgb(${r},${g},${b})`;
}

export function drawPrint(c, scene, side, t) {
  const { dist, objs, diffs } = scene;
  const night = side === 1;
  const byId = new Map(diffs.map(d => [d.objId, d]));
  const g = c.createLinearGradient(0, 0, 0, PH);
  if (night) { // the title promise: the right print is pulled at night
    g.addColorStop(0, '#070f2a'); g.addColorStop(0.5, '#13264d'); g.addColorStop(1, '#27406b');
  } else {
    g.addColorStop(0, dist.sky[0]); g.addColorStop(0.55, dist.sky[1]); g.addColorStop(1, dist.sky[2]);
  }
  c.fillStyle = g; c.fillRect(0, 0, PW, PH);
  // paper grain: the print-shop feel
  c.fillStyle = 'rgba(255,250,235,0.05)';
  for (let i = 0; i < 46; i++) c.fillRect((i * 137) % PW, (i * 89) % PH, 22, 2);
  // distant band + ground, sunk into blue after dark
  c.fillStyle = night ? nightShade(dist.far, 0.42) : dist.far; c.fillRect(0, 196, PW, 126);
  c.fillStyle = night ? nightShade(dist.ground, 0.5) : dist.ground; c.fillRect(0, 322, PW, PH - 322);
  c.fillStyle = night ? nightShade(dist.ground2, 0.55) : dist.ground2;
  for (let i = 0; i < 9; i++) c.fillRect(0, 330 + i * 13, PW, 3);
  // breathing water / street glints, identical phase in both prints
  c.strokeStyle = night ? 'rgba(190,220,255,0.55)' : 'rgba(255,255,255,0.35)'; c.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const gx = (i * 97 + Math.sin(t * 1.4 + i) * 9 + PW) % PW, gy = 336 + (i * 29) % 92;
    c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + 20 + (i % 3) * 8, gy); c.stroke();
  }
  drawDistrictBackdrop(c, scene, t);
  if (night) { // blue wash over the backdrop furniture, under the ink
    const wash = c.createLinearGradient(0, 0, 0, PH);
    wash.addColorStop(0, 'rgba(8,16,52,0.34)');
    wash.addColorStop(0.6, 'rgba(10,22,64,0.2)');
    wash.addColorStop(1, 'rgba(8,18,54,0.3)');
    c.fillStyle = wash; c.fillRect(0, 0, PW, PH);
  }
  const view = objs.map(o => (side === 1 && byId.has(o.id)) ? altered(o, byId.get(o.id).kind) : o);
  for (const o of view) if (!o.gone && !o.living) drawObject(c, o, dist, t, night);
  // added things in the right print get a small twin beside them
  if (side === 1) for (const o of view) if (o.extra && !o.gone)
    drawObject(c, { ...o, x: o.x + o.s * 1.7, extra: false }, dist, t, night);
  // living things last, on top of clouds and roofs: they must read as
  // alive at a glance in both prints, never hidden behind the furniture
  for (const o of view) if (!o.gone && o.living) drawObject(c, o, dist, t, night);
  if (night) { // lit lamps throw a warm halo into the blue; unlit stay dark,
    // so a LIT / DARK change is if anything easier to spot after dark
    for (const o of view) if (o.kind === 'lamp' && o.lit && !o.gone) {
      const halo = c.createRadialGradient(o.x, o.y - o.s * 1.05, 2, o.x, o.y - o.s * 1.05, o.s * 2.1);
      halo.addColorStop(0, 'rgba(255,205,96,0.4)'); halo.addColorStop(1, 'rgba(255,205,96,0)');
      c.fillStyle = halo;
      c.beginPath(); c.arc(o.x, o.y - o.s * 1.05, o.s * 2.1, 0, 7); c.fill();
    }
    // a last whisper of grade over everything, plus a soft vignette
    c.fillStyle = 'rgba(12,24,72,0.1)'; c.fillRect(0, 0, PW, PH);
    const vg = c.createRadialGradient(PW / 2, PH / 2, PH * 0.42, PW / 2, PH / 2, PH * 0.95);
    vg.addColorStop(0, 'rgba(4,8,28,0)'); vg.addColorStop(1, 'rgba(4,8,28,0.34)');
    c.fillStyle = vg; c.fillRect(0, 0, PW, PH);
  }
  if (scene.plate.district === 2) drawGlasshouseRibs(c);
}

// Each district gets its own silhouette furniture, so the four quarters of
// the edition never read as one street recolored: harbor water and pier
// posts, market bunting and stall canopies, greenhouse planting rows under
// glass, an observatory dome and telescope under constellations.
function drawDistrictBackdrop(c, scene, t) {
  const d = scene.plate.district;
  if (d === 0) { // Harbor Dawn: water, pier posts, gull shadows on the swell
    c.fillStyle = 'rgba(23,64,92,0.55)'; c.fillRect(0, 392, PW, PH - 392);
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2.4;
    for (let i = 0; i < 16; i++) {
      const wx = (i * 71 + Math.sin(t * 1.1 + i * 1.7) * 8 + PW) % PW;
      const wy = 400 + (i * 23) % 34;
      c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + 26, wy); c.stroke();
    }
    c.fillStyle = '#4a3428';
    for (let i = 0; i < 8; i++) c.fillRect(18 + i * 72, 384, 9, 34);
    c.fillRect(0, 382, PW, 7);
  } else if (d === 1) { // Market Noon: bunting strings and stall canopies
    for (const [y0, sag] of [[118, 34], [168, 26]]) {
      c.strokeStyle = 'rgba(51,36,26,0.65)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-6, y0);
      c.quadraticCurveTo(PW / 2, y0 + sag * 2, PW + 6, y0); c.stroke();
      for (let i = 0; i < 14; i++) {
        const k = (i + 0.5) / 14;
        const bx = -6 + k * (PW + 12);
        const by = y0 + sag * 2 * 2 * k * (1 - k);
        c.fillStyle = PALETTE[(i + y0) % PALETTE.length];
        c.beginPath(); c.moveTo(bx - 11, by); c.lineTo(bx + 11, by);
        c.lineTo(bx, by + 22); c.fill();
      }
    }
    for (let i = 0; i < 4; i++) {
      const sx = 26 + i * 138;
      c.fillStyle = i % 2 ? '#e63946' : '#2a9d8f';
      c.beginPath(); c.moveTo(sx - 8, 356); c.lineTo(sx + 58, 330); c.lineTo(sx + 124, 356); c.fill();
      c.fillStyle = 'rgba(253,246,227,0.85)';
      c.beginPath(); c.moveTo(sx + 30, 343); c.lineTo(sx + 58, 330); c.lineTo(sx + 86, 343); c.fill();
    }
  } else if (d === 2) { // Greenhouse Dusk: planting rows and hanging pots
    c.fillStyle = 'rgba(27,67,50,0.75)';
    for (let i = 0; i < 5; i++) c.fillRect(0, 352 + i * 18, PW, 8);
    c.fillStyle = '#74c69d';
    for (let i = 0; i < 42; i++) {
      const px = (i * 53) % PW, py = 348 + (i % 5) * 18;
      c.beginPath(); c.arc(px, py, 5 + (i % 3) * 2, 0, 7); c.fill();
    }
    for (let i = 0; i < 5; i++) {
      const hx = 60 + i * 112;
      c.strokeStyle = 'rgba(18,41,28,0.8)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(hx, 0); c.lineTo(hx, 54 + (i % 2) * 22); c.stroke();
      c.fillStyle = '#b5651d';
      c.beginPath(); c.arc(hx, 66 + (i % 2) * 22, 13, 0, Math.PI); c.fill();
      c.fillStyle = '#40916c';
      c.beginPath(); c.arc(hx, 58 + (i % 2) * 22, 11, 0, 7); c.fill();
    }
  } else { // Observatory Night: dome, telescope, constellation lines, moon
    c.fillStyle = '#f5ecd7';
    c.beginPath(); c.arc(492, 58, 24, 0, 7); c.fill();
    c.fillStyle = '#141f38';
    c.beginPath(); c.arc(504, 50, 21, 0, 7); c.fill();
    c.strokeStyle = 'rgba(245,236,215,0.5)'; c.lineWidth = 1.4;
    const stars = [[70, 44], [128, 78], [196, 40], [262, 84], [330, 48], [396, 92]];
    c.beginPath();
    stars.forEach(([sx, sy], i) => c[i ? 'lineTo' : 'moveTo'](sx, sy));
    c.stroke();
    c.fillStyle = '#fff3b0';
    for (const [sx, sy] of stars) { c.beginPath(); c.arc(sx, sy, 3.4, 0, 7); c.fill(); }
    c.fillStyle = '#1d2c47';
    c.fillRect(404, 252, 132, 74);
    c.beginPath(); c.arc(470, 252, 66, Math.PI, 0); c.fill();
    c.fillStyle = '#0d1626';
    c.save(); c.translate(470, 252); c.rotate(-0.6); c.fillRect(-7, -92, 14, 92); c.restore();
    c.strokeStyle = '#c9a86a'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(96, 352); c.lineTo(158, 282); c.stroke();
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(118, 330); c.lineTo(100, 374);
    c.moveTo(118, 330); c.lineTo(142, 374); c.stroke();
  }
}

// Greenhouse glass: pale arch ribs over the whole print, drawn last so the
// plate reads as seen through panes. Identical in both prints.
function drawGlasshouseRibs(c) {
  c.strokeStyle = 'rgba(230,255,244,0.34)'; c.lineWidth = 5;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.arc(PW / 2, PH + 130, 330 + i * 86, Math.PI * 1.18, Math.PI * 1.82);
    c.stroke();
  }
  c.strokeStyle = 'rgba(230,255,244,0.2)'; c.lineWidth = 3;
  for (const gx of [92, 280, 468]) {
    c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, PH); c.stroke();
  }
}

function drawObject(c, o, dist, t, night = false) {
  c.save();
  c.translate(o.x, o.y);
  if (o.tilt) c.rotate(o.tilt);
  c.scale(o.flip, 1);
  const s = o.s;
  switch (o.kind) {
    case 'sun': { // same disc both prints; at night it cools to moon-pale
      const g = c.createRadialGradient(0, 0, 2, 0, 0, s * 1.9);
      if (night) { g.addColorStop(0, 'rgba(214,228,255,0.8)'); g.addColorStop(1, 'rgba(214,228,255,0)'); }
      else { g.addColorStop(0, 'rgba(255,236,170,0.95)'); g.addColorStop(1, 'rgba(255,236,170,0)'); }
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 1.9, 0, 7); c.fill();
      c.fillStyle = night ? '#e8eef7' : '#ffe9a8'; c.beginPath(); c.arc(0, 0, s, 0, 7); c.fill();
      c.fillStyle = night ? '#b9c8de' : '#f7c948'; c.beginPath(); c.arc(-s * 0.25, -s * 0.2, s * 0.72, 0, 7); c.fill();
      break;
    }
    case 'cloud':
      c.fillStyle = night ? 'rgba(96,118,168,0.75)' : 'rgba(255,255,255,0.88)';
      for (const [dx, dy, r] of [[-s * 0.7, 4, s * 0.55], [0, -4, s * 0.75], [s * 0.7, 4, s * 0.55], [s * 0.2, 8, s * 0.6]]) {
        c.beginPath(); c.arc(dx, dy, r, 0, 7); c.fill();
      }
      break;
    case 'star': { // the same stars, only brighter after dark
      c.fillStyle = o.lit ? '#fff3b0' : (night ? 'rgba(220,232,255,0.75)' : 'rgba(255,255,255,0.45)');
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 - Math.PI / 2, rad = i % 2 ? s * 0.45 : s;
        c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad);
      }
      c.closePath(); c.fill();
      break;
    }
    case 'bird': { // living: a real body, beating wings, motion arcs —
      // readable as alive in both prints, same phase, never a difference
      const flap = Math.sin(t * 6 + o.x) * s * 0.5;
      const ink = night ? '#dfe9f7' : '#22303f';
      // faint arcs trailing the wingtips sell the beat in a still frame
      c.strokeStyle = night ? 'rgba(150,220,210,0.55)' : 'rgba(46,140,130,0.5)';
      c.lineWidth = 2.2; c.lineCap = 'round';
      for (const dir of [-1, 1]) {
        c.beginPath();
        c.arc(dir * s * 0.55, s * 0.1, s * 0.72, dir < 0 ? Math.PI * 1.05 : -Math.PI * 0.45,
          dir < 0 ? Math.PI * 1.55 : Math.PI * 0.05);
        c.stroke();
      }
      c.strokeStyle = ink; c.lineWidth = Math.max(3.4, s * 0.22);
      c.beginPath(); c.moveTo(-s * 1.15, -flap); c.quadraticCurveTo(-s * 0.35, s * 0.42, 0, 0);
      c.quadraticCurveTo(s * 0.35, s * 0.42, s * 1.15, -flap); c.stroke();
      // body + head + tail so it reads as a bird, not a stray mark
      c.fillStyle = ink;
      c.beginPath(); c.ellipse(0, s * 0.08, s * 0.52, s * 0.3, 0, 0, 7); c.fill();
      c.beginPath(); c.arc(s * 0.52, -s * 0.14, s * 0.27, 0, 7); c.fill();
      c.beginPath(); c.moveTo(-s * 0.45, s * 0.05); c.lineTo(-s * 0.95, -s * 0.28);
      c.lineTo(-s * 0.85, s * 0.32); c.closePath(); c.fill();
      c.fillStyle = night ? '#22303f' : '#f5ecd7';
      c.beginPath(); c.arc(s * 0.6, -s * 0.2, Math.max(1.8, s * 0.09), 0, 7); c.fill();
      break;
    }
    case 'smoke': { // living: puffs rise and swell, same phase both prints
      for (let i = 0; i < 4; i++) {
        const ph = (t * 0.35 + i / 4 + o.x / 500) % 1;
        c.fillStyle = night ? `rgba(205,220,245,${0.42 * (1 - ph)})`
          : `rgba(250,250,252,${0.5 * (1 - ph)})`;
        // soft overlapping ellipses, no outline — smoke, not bubbles
        c.beginPath();
        c.ellipse(Math.sin(ph * 6 + o.x) * 7, -ph * 48,
          s * (0.42 + ph * 0.62), s * (0.3 + ph * 0.4), ph * 0.6, 0, 7); c.fill();
        c.beginPath();
        c.ellipse(Math.sin(ph * 6 + o.x) * 7 + s * 0.3, -ph * 48 + s * 0.18,
          s * (0.3 + ph * 0.45), s * (0.22 + ph * 0.3), -ph * 0.5, 0, 7); c.fill();
      }
      break;
    }
    case 'farhouse':
      c.fillStyle = dist.mid;
      c.fillRect(-s * 0.6, -s * 0.4, s * 1.2, s * 1.5);
      c.beginPath(); c.moveTo(-s * 0.75, -s * 0.4); c.lineTo(0, -s * 1.05); c.lineTo(s * 0.75, -s * 0.4); c.fill();
      c.fillStyle = o.lit ? '#ffd166' : 'rgba(255,255,255,0.25)';
      c.fillRect(-s * 0.32, -s * 0.05, s * 0.24, s * 0.34);
      c.fillRect(s * 0.12, s * 0.45, s * 0.24, s * 0.34);
      break;
    case 'tower':
      c.fillStyle = dist.mid; c.fillRect(-s * 0.42, -s * 1.7, s * 0.84, s * 3.1);
      c.fillStyle = o.color;
      c.beginPath(); c.moveTo(-s * 0.62, -s * 1.7); c.lineTo(0, -s * 2.6); c.lineTo(s * 0.62, -s * 1.7); c.fill();
      c.fillStyle = o.lit ? '#ffd166' : '#31435c';
      rr(c, -s * 0.2, -s * 1.35, s * 0.4, s * 0.62, 6); c.fill();
      break;
    case 'clock':
      c.fillStyle = '#5b4636'; c.fillRect(-3, 0, 6, s * 2.6);
      c.fillStyle = '#fdf6e3'; c.beginPath(); c.arc(0, 0, s, 0, 7); c.fill();
      c.lineWidth = 4; c.strokeStyle = '#5b4636'; c.stroke();
      c.strokeStyle = '#22303f'; c.lineWidth = 3.4; c.lineCap = 'round';
      const ha = (o.label % 12) / 12 * Math.PI * 2, ma = (o.label % 60) / 60 * Math.PI * 2;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(ha) * s * 0.55, -Math.cos(ha) * s * 0.55);
      c.moveTo(0, 0); c.lineTo(Math.sin(ma) * s * 0.8, -Math.cos(ma) * s * 0.8); c.stroke();
      break;
    case 'house': {
      shadowOf(c, { ...o, x: 0, y: 0 }, o.h / 2 + 4);
      c.fillStyle = o.color; rr(c, -o.w / 2, -o.h / 2, o.w, o.h, 3); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(-o.w / 2, o.h / 2 - 10, o.w, 10);
      if (o.pattern === 0) { c.fillStyle = 'rgba(255,255,255,0.16)';
        for (let i = -2; i < 3; i++) { c.beginPath(); c.arc(i * o.w / 5, 0, 4, 0, 7); c.fill(); } }
      if (o.pattern === 1) { c.fillStyle = 'rgba(0,0,0,0.12)';
        for (let i = 0; i < 4; i++) c.fillRect(-o.w / 2 + i * o.w / 4, -o.h / 2, o.w / 8, o.h); }
      c.fillStyle = o.color2;
      c.beginPath(); c.moveTo(-o.w / 2 - 6, -o.h / 2); c.lineTo(0, -o.h / 2 - 24); c.lineTo(o.w / 2 + 6, -o.h / 2); c.fill();
      break;
    }
    case 'window':
      c.fillStyle = '#fdf6e3'; rr(c, -s * 0.62, -s * 0.8, s * 1.24, s * 1.6, 3); c.fill();
      c.fillStyle = o.lit ? '#ffd166' : '#33506b';
      rr(c, -s * 0.48, -s * 0.66, s * 0.96, s * 1.32, 2); c.fill();
      c.strokeStyle = 'rgba(34,48,63,0.7)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, -s * 0.66); c.lineTo(0, s * 0.66);
      c.moveTo(-s * 0.48, 0); c.lineTo(s * 0.48, 0); c.stroke();
      if (o.stripes) { c.fillStyle = o.color; c.fillRect(-s * 0.62, -s * 0.98, s * 1.24, s * 0.3); }
      break;
    case 'awning':
      for (let i = 0; i < 6; i++) {
        c.fillStyle = o.stripes ? (i % 2 ? '#fdf6e3' : o.color) : o.color;
        c.beginPath();
        const x0 = -s + i * (2 * s / 6);
        c.moveTo(x0, -8); c.lineTo(x0 + 2 * s / 6, -8); c.lineTo(x0 + 2 * s / 6 - 3, 9);
        c.arc(x0 + s / 6, 9, s / 6, 0, Math.PI); c.closePath(); c.fill();
      }
      break;
    case 'door':
      c.fillStyle = o.color; rr(c, -s * 0.62, -s * 1.35, s * 1.24, s * 2.7, 7); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.18)'; rr(c, -s * 0.42, -s * 1.1, s * 0.84, s * 0.95, 5); c.fill();
      c.fillStyle = '#ffd166'; c.beginPath(); c.arc(s * 0.36, 0, 3, 0, 7); c.fill();
      break;
    case 'sign':
      c.fillStyle = '#fdf6e3'; rr(c, -s * 1.9, -s * 0.62, s * 3.8, s * 1.24, 4); c.fill();
      c.lineWidth = 2.6; c.strokeStyle = o.color; c.stroke();
      c.fillStyle = '#22303f'; c.font = `bold ${Math.round(s * 0.78)}px Georgia, serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.save(); c.scale(o.flip, 1); // un-mirror the painted words
      c.fillText(dist.sign + ' ' + o.label, 0, 1);
      c.restore();
      break;
    case 'chimney':
      c.fillStyle = '#8d6e63'; c.fillRect(-s * 0.55, -s * 1.5, s * 1.1, s * 1.9);
      c.fillStyle = o.color; c.fillRect(-s * 0.72, -s * 1.75, s * 1.44, s * 0.42);
      break;
    case 'lamp': {
      shadowOf(c, { ...o, x: 0, y: 0 }, s * 1.25);
      c.strokeStyle = '#22303f'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(0, s * 1.25); c.lineTo(0, -s * 0.9); c.stroke();
      if (o.lit) { const g = c.createRadialGradient(0, -s * 1.05, 2, 0, -s * 1.05, s * 1.15);
        g.addColorStop(0, 'rgba(255,209,102,0.75)'); g.addColorStop(1, 'rgba(255,209,102,0)');
        c.fillStyle = g; c.beginPath(); c.arc(0, -s * 1.05, s * 1.15, 0, 7); c.fill(); }
      c.fillStyle = o.lit ? '#ffd166' : '#8fa3b8';
      c.beginPath(); c.arc(0, -s * 1.05, s * 0.34, 0, 7); c.fill();
      c.fillStyle = '#22303f';
      c.beginPath(); c.moveTo(-s * 0.5, -s * 1.28); c.lineTo(0, -s * 1.62); c.lineTo(s * 0.5, -s * 1.28); c.fill();
      break;
    }
    case 'crate':
      shadowOf(c, { ...o, x: 0, y: 0 }, s * 0.85);
      c.fillStyle = '#c08552'; rr(c, -s * 0.85, -s * 0.85, s * 1.7, s * 1.7, 3); c.fill();
      c.strokeStyle = '#7f5539'; c.lineWidth = 3;
      c.strokeRect(-s * 0.85, -s * 0.85, s * 1.7, s * 1.7);
      c.beginPath(); c.moveTo(-s * 0.85, -s * 0.85); c.lineTo(s * 0.85, s * 0.85);
      c.moveTo(s * 0.85, -s * 0.85); c.lineTo(-s * 0.85, s * 0.85); c.stroke();
      c.fillStyle = o.color; c.beginPath(); c.arc(0, 0, s * 0.3, 0, 7); c.fill();
      break;
    case 'barrel':
      shadowOf(c, { ...o, x: 0, y: 0 }, s * 0.95);
      c.fillStyle = o.color;
      c.beginPath(); c.ellipse(0, 0, s * 0.72, s * 0.95, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(34,48,63,0.65)'; c.lineWidth = 3;
      for (const dy of [-s * 0.55, 0, s * 0.55]) {
        c.beginPath(); c.ellipse(0, dy, s * 0.72, s * 0.2, 0, 0, Math.PI); c.stroke();
      }
      break;
    case 'bottle':
      shadowOf(c, { ...o, x: 0, y: 0 }, s * 1.0);
      c.fillStyle = o.color;
      rr(c, -s * 0.42, -s * 0.5, s * 0.84, s * 1.45, 6); c.fill();
      c.fillRect(-s * 0.16, -s * 1.15, s * 0.32, s * 0.75);
      c.fillStyle = '#fdf6e3'; rr(c, -s * 0.3, -s * 0.05, s * 0.6, s * 0.62, 2); c.fill();
      c.fillStyle = '#22303f'; c.font = `bold ${Math.round(s * 0.55)}px Georgia, serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(o.label % 10), 0, s * 0.27);
      break;
    case 'plant':
      shadowOf(c, { ...o, x: 0, y: 0 }, s * 0.95);
      c.fillStyle = '#b5651d';
      c.beginPath(); c.moveTo(-s * 0.6, s * 0.9); c.lineTo(s * 0.6, s * 0.9);
      c.lineTo(s * 0.42, -s * 0.1); c.lineTo(-s * 0.42, -s * 0.1); c.fill();
      c.strokeStyle = '#2d6a4f'; c.lineWidth = 3.4; c.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        c.beginPath(); c.moveTo(0, -s * 0.1);
        c.quadraticCurveTo(i * s * 0.4, -s * 0.8, i * s * 0.55, -s * (1.05 - Math.abs(i) * 0.14)); c.stroke();
        c.fillStyle = i % 2 ? o.color : '#40916c';
        c.beginPath(); c.arc(i * s * 0.55, -s * (1.05 - Math.abs(i) * 0.14), s * 0.2, 0, 7); c.fill();
      }
      break;
    case 'tree':
      shadowOf(c, { ...o, x: 0, y: 0 }, s * 1.15);
      c.fillStyle = '#6f4e37'; c.fillRect(-4, -s * 0.2, 8, s * 1.35);
      for (const [dx, dy, r, col] of [[0, -s * 0.95, s * 0.85, '#2d6a4f'], [-s * 0.55, -s * 0.45, s * 0.6, '#40916c'],
          [s * 0.55, -s * 0.45, s * 0.6, '#1b4332'], [0, -s * 0.5, s * 0.62, o.color]]) {
        c.fillStyle = col; c.beginPath(); c.arc(dx, dy, r, 0, 7); c.fill();
      }
      c.fillStyle = '#ffd166';
      for (let i = 0; i < 5; i++) { c.beginPath();
        c.arc(Math.sin(i * 2.4 + o.x) * s * 0.6, -s * 0.75 + Math.cos(i * 1.9) * s * 0.4, 3.2, 0, 7); c.fill(); }
      break;
    case 'boat':
      c.fillStyle = 'rgba(255,255,255,0.3)';
      c.beginPath(); c.ellipse(0, s * 0.62, s * 1.15, s * 0.2, 0, 0, 7); c.fill();
      c.fillStyle = o.color;
      c.beginPath(); c.moveTo(-s * 1.15, 0); c.lineTo(s * 1.15, 0);
      c.lineTo(s * 0.78, s * 0.58); c.lineTo(-s * 0.78, s * 0.58); c.fill();
      c.strokeStyle = '#5b4636'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 1.7); c.stroke();
      c.fillStyle = o.stripes ? '#fdf6e3' : o.color2;
      c.beginPath(); c.moveTo(3, -s * 1.66); c.lineTo(3, -s * 0.12); c.lineTo(s * 0.92, -s * 0.12); c.fill();
      if (o.stripes) { c.fillStyle = o.color2;
        c.beginPath(); c.moveTo(3, -s * 1.1); c.lineTo(3, -s * 0.62); c.lineTo(s * 0.55, -s * 0.62); c.fill(); }
      c.fillStyle = '#fdf6e3';
      c.beginPath(); c.moveTo(-3, -s * 1.5); c.lineTo(-3, -s * 0.12); c.lineTo(-s * 0.7, -s * 0.12); c.fill();
      break;
    case 'cat':
      shadowOf(c, { ...o, x: 0, y: 0 }, s * 0.8);
      c.fillStyle = o.color;
      c.beginPath(); c.ellipse(0, s * 0.25, s * 0.85, s * 0.58, 0, 0, 7); c.fill();
      c.beginPath(); c.arc(s * 0.72, -s * 0.28, s * 0.48, 0, 7); c.fill();
      for (const e of [-1, 1]) { c.beginPath();
        c.moveTo(s * 0.72 + e * s * 0.36, -s * 0.62); c.lineTo(s * 0.72 + e * s * 0.16, -s * 1.02);
        c.lineTo(s * 0.72 + e * s * 0.02, -s * 0.6); c.fill(); }
      c.strokeStyle = o.color; c.lineWidth = s * 0.24; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-s * 0.8, s * 0.3);
      c.quadraticCurveTo(-s * 1.35, -s * 0.3, -s * 1.05, -s * 0.95); c.stroke();
      c.fillStyle = '#22303f';
      c.beginPath(); c.arc(s * 0.88, -s * 0.34, 2.4, 0, 7); c.fill();
      break;
    case 'flag':
      c.strokeStyle = '#5b4636'; c.lineWidth = 3.4;
      c.beginPath(); c.moveTo(0, s * 1.5); c.lineTo(0, -s * 1.4); c.stroke();
      c.fillStyle = o.color;
      c.beginPath(); c.moveTo(0, -s * 1.4);
      c.quadraticCurveTo(s * 0.8, -s * 1.15 + Math.sin(t * 3 + o.x) * 2, s * 1.45, -s * 1.32);
      c.quadraticCurveTo(s * 0.8, -s * 0.72, 0, -s * 0.66); c.fill();
      if (o.stripes) { c.fillStyle = '#fdf6e3'; c.fillRect(0, -s * 1.06, s * 1.1, s * 0.2); }
      break;
  }
  c.restore();
}
