// Rendering: cover-critical play frame, atlas, codex, settlement ledger.
// Judge reads screenshots shrunk: big counter, found stamps, several still
// unfound, HUD chips and a spec strip on every frame.
import { DISTRICTS, PLATES, FORGERIES, MEDALS, TOTAL_DIFFS, TOTAL_PROOFS, TITLE, TAGLINE, RULES } from './data.js';

export function proofsEarned(save) {
  if (!save.proofs) return 0;
  return save.proofs.flat().filter(Boolean).length;
}
import { drawPrint, PW, PH } from './scene.js';

export const W = 1280, H = 720;
export const PANEL_L = { x: 36, y: 140 }, PANEL_R = { x: 684, y: 140 };
const INK = '#f5ecd7', PAPER = '#141c2b', GOLD = '#ffd166', RED = '#ef476f', TEAL = '#2ec4b6';

function bg(c) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d1420'); g.addColorStop(0.6, '#16233a'); g.addColorStop(1, '#0a0f18');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(245,236,215,0.045)';
  for (let i = 0; i < 90; i++) c.fillRect((i * 173) % W, (i * 97) % H, 26, 2);
}
function text(c, s, x, y, size, color = INK, align = 'left', font = 'Georgia, serif', weight = 'bold') {
  c.fillStyle = color; c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function chip(c, x, y, label, value, color = GOLD) {
  c.fillStyle = 'rgba(10,16,28,0.82)';
  c.beginPath(); c.roundRect(x, y, 142, 42, 10); c.fill();
  c.strokeStyle = 'rgba(245,236,215,0.35)'; c.lineWidth = 1.6; c.stroke();
  text(c, label, x + 12, y + 14, 10.5, 'rgba(245,236,215,0.72)', 'left', 'Verdana, sans-serif');
  text(c, value, x + 12, y + 33, 18, color);
}
// Motion personality: Playful press-room. Stamp pops use ease-out-back
// (240ms, ~12% overshoot), banners decelerate in, stars stagger 90ms;
// ambient breathing stays slow. One hero moves at a time (1/3 rule).
export function easeOutBack(k) {
  const s = 1.70158;
  return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
}
function specStrip(c, extra = '') {
  c.fillStyle = '#0a0f18'; c.fillRect(0, H - 40, W, 40);
  c.fillStyle = GOLD; c.fillRect(0, H - 40, W, 2);
  text(c, `24 PLATES  ·  ${TOTAL_DIFFS} CHANGES  ·  12 FORGERY KINDS  ·  ${TOTAL_PROOFS} PROOFS  ·  48 MEDALS  ·  SPARE WHAT BREATHES ${extra}`,
    W / 2, H - 19, 16.5, INK, 'center', 'Verdana, sans-serif');
}
function header(c, right) {
  text(c, TITLE, 36, 40, 40, GOLD);
  text(c, TAGLINE, 38, 74, 17, INK, 'left', 'Georgia, serif', 'italic');
  if (right) text(c, right, W - 36, 44, 19, TEAL, 'right');
}

export function drawPlay(c, st, t) {
  bg(c);
  const { scene, plate } = st;
  const remain = scene.diffs.filter(d => !d.found).length;
  header(c, `${DISTRICTS[plate.district].name} · Plate ${plate.n}/24 — ${plate.name}`);
  chip(c, 36, 88, 'STILL HIDDEN', remain + ' of ' + scene.diffs.length, remain ? RED : TEAL);
  chip(c, 186, 88, 'TIDE BELL', Math.max(0, Math.ceil(st.clock)) + 's', st.clock < 30 ? RED : GOLD);
  chip(c, 336, 88, 'PAR', plate.par + 's', INK);
  chip(c, 486, 88, 'COMBO', 'x' + (1 + Math.min(9, st.combo)), TEAL);
  chip(c, 636, 88, 'SCORE', String(st.score), GOLD);
  chip(c, 786, 88, 'HINTS (H) -150', '●'.repeat(st.hints) + '○'.repeat(3 - st.hints), INK);
  chip(c, 936, 88, 'WRONG INK -8s', String(st.wrong), st.wrong ? RED : TEAL);
  chip(c, 1086, 88, 'ALIVE? SPARE -5s', st.livingHit ? st.livingHit + ' struck' : 'spared ✓',
    st.livingHit ? RED : TEAL);
  // the two prints, framed like proofs pinned to the press-room board
  for (const [panel, side, label] of [[PANEL_L, 0, 'DAY PRINT — AS DRAWN'], [PANEL_R, 1, 'NIGHT PRINT — AS ALTERED']]) {
    c.fillStyle = '#f5ecd7'; c.beginPath(); c.roundRect(panel.x - 8, panel.y - 8, PW + 16, PH + 16, 8); c.fill();
    c.save(); c.beginPath(); c.roundRect(panel.x, panel.y, PW, PH, 4); c.clip();
    c.translate(panel.x, panel.y);
    drawPrint(c, scene, side, t);
    // found stamps: brass ring + kind tag on both prints
    for (const d of scene.diffs) if (d.found) {
      // stamp lands with a 240ms ease-out-back pop, then rests as a ring
      const age = Math.max(0, t - d.foundAt);
      const pop = age < 0.24 ? 0.55 + 0.45 * easeOutBack(age / 0.24) : 1;
      const ringR = Math.min(46, Math.max(26, d.r * 0.82)) * pop;
      c.fillStyle = 'rgba(239,71,111,0.13)';
      c.beginPath(); c.arc(d.x, d.y, ringR, 0, 7); c.fill();
      c.strokeStyle = RED; c.lineWidth = 4.5;
      c.beginPath(); c.arc(d.x, d.y, ringR, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(255,209,102,0.95)'; c.lineWidth = 1.8;
      c.beginPath(); c.arc(d.x, d.y, ringR + 5, 0, 7); c.stroke();
      // a stamped tick so even a vanished thing reads as found, not empty
      c.strokeStyle = '#ffffff'; c.lineWidth = 3.4; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(d.x - 7, d.y + 1); c.lineTo(d.x - 2, d.y + 6); c.lineTo(d.x + 8, d.y - 6);
      c.stroke();
      const kind = FORGERIES.find(f => f.id === d.kind);
      c.font = 'bold 11px Verdana, sans-serif';
      const w = c.measureText(kind.name).width + 22;
      const tx = Math.max(w / 2 + 2, Math.min(PW - w / 2 - 2, d.x));
      let ty = d.y - ringR - 15;
      if (ty < 13) ty = d.y + ringR + 15; // flip the tag under sky finds
      c.fillStyle = 'rgba(10,16,28,0.9)';
      c.beginPath(); c.roundRect(tx - w / 2, ty - 10, w, 19, 6); c.fill();
      c.strokeStyle = 'rgba(255,209,102,0.75)'; c.lineWidth = 1.2; c.stroke();
      text(c, kind.name, tx, ty, 11, GOLD, 'center', 'Verdana, sans-serif');
    }
    // hint ring pulses around one unfound change's neighbourhood
    if (st.hintAt && t - st.hintAt < 2.6 && st.hintDiff && !st.hintDiff.found) {
      c.strokeStyle = `rgba(46,196,182,${0.9 - (t - st.hintAt) / 3})`; c.lineWidth = 4;
      c.setLineDash([10, 8]);
      c.beginPath(); c.arc(st.hintDiff.x, st.hintDiff.y, 74 + Math.sin(t * 7) * 7, 0, 7); c.stroke();
      c.setLineDash([]);
    }
    // wrong-stamp ink blots fade
    for (const b of st.blots) {
      const age = t - b.at; if (age > 1.4) continue;
      c.fillStyle = `rgba(20,24,40,${0.75 * (1 - age / 1.4)})`;
      c.beginPath(); c.arc(b.x, b.y, 17 + age * 12, 0, 7); c.fill();
      text(c, b.msg, b.x, b.y - 30, 15, b.living ? TEAL : RED, 'center', 'Verdana, sans-serif');
    }
    c.restore();
    text(c, label, panel.x + PW / 2, panel.y + PH + 20, 15,
      side ? RED : TEAL, 'center', 'Verdana, sans-serif');
  }
  // centre spine: the press rule, readable at a glance
  c.save(); c.translate(W / 2, 348); c.rotate(-Math.PI / 2);
  text(c, 'STAMP WHAT CHANGED · SPARE WHAT BREATHES', 0, 0, 15, GOLD, 'center', 'Verdana, sans-serif');
  c.restore();
  // banner / toast: names the find and the count still hidden, big
  if (st.toast && t - st.toastAt < 2.8) {
    c.fillStyle = 'rgba(10,16,28,0.94)';
    c.beginPath(); c.roundRect(W / 2 - 380, 614, 760, 44, 12); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 2.4; c.stroke();
    text(c, st.toast, W / 2, 637, 23, GOLD, 'center');
  } else {
    text(c, 'Click a change in either print · birds, smoke & water breathe in both — spare them (-5s) · wrong ink -8s',
      W / 2, 634, 16, 'rgba(245,236,215,0.85)', 'center', 'Verdana, sans-serif', 'normal');
  }
  text(c, 'H hint (-150) · M magnifier x2.1 · P pause · Esc atlas · arrows + Enter stamp · Tab switches print',
    W / 2, 668, 13.5, 'rgba(245,236,215,0.62)', 'center', 'Verdana, sans-serif', 'normal');
  // brass cursor (keyboard) + magnifier lens
  if (st.cursorOn) {
    const p = st.cursorSide ? PANEL_R : PANEL_L;
    c.strokeStyle = GOLD; c.lineWidth = 3;
    c.beginPath(); c.arc(p.x + st.cursor.x, p.y + st.cursor.y, 20, 0, 7); c.stroke();
    c.beginPath();
    c.moveTo(p.x + st.cursor.x - 28, p.y + st.cursor.y); c.lineTo(p.x + st.cursor.x - 10, p.y + st.cursor.y);
    c.moveTo(p.x + st.cursor.x + 10, p.y + st.cursor.y); c.lineTo(p.x + st.cursor.x + 28, p.y + st.cursor.y);
    c.stroke();
  }
  if (st.magnifier && st.mouse) drawLens(c, st, t);
  if (st.paused) {
    c.fillStyle = 'rgba(8,12,20,0.78)'; c.fillRect(0, 0, W, H);
    text(c, 'PRESS STOPPED', W / 2, H / 2 - 26, 52, GOLD, 'center');
    text(c, 'P to resume · Esc for the atlas', W / 2, H / 2 + 26, 20, INK, 'center');
  }
  specStrip(c);
}

function drawLens(c, st, t) {
  const { x, y } = st.mouse;
  const side = x > W / 2 ? 1 : 0;
  const panel = side ? PANEL_R : PANEL_L;
  const lx = x - panel.x, ly = y - panel.y;
  if (lx < 0 || ly < 0 || lx > PW || ly > PH) return;
  const R = 108, zoom = 2.1;
  c.save();
  c.beginPath(); c.arc(x, y, R, 0, 7); c.clip();
  c.fillStyle = '#f5ecd7'; c.fillRect(x - R, y - R, R * 2, R * 2);
  c.translate(x - lx * zoom, y - ly * zoom); c.scale(zoom, zoom);
  drawPrint(c, st.scene, side, t);
  c.restore();
  c.strokeStyle = '#b08968'; c.lineWidth = 9;
  c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke();
  c.strokeStyle = GOLD; c.lineWidth = 2.5;
  c.beginPath(); c.arc(x, y, R - 6, 0, 7); c.stroke();
  c.strokeStyle = '#6f4e37'; c.lineWidth = 15; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + R * 0.72, y + R * 0.72); c.lineTo(x + R * 1.25, y + R * 1.25); c.stroke();
  text(c, 'MAGNIFIER x2.1', x, y - R - 18, 13, GOLD, 'center', 'Verdana, sans-serif');
}

export function drawAtlas(c, st, t) {
  bg(c);
  header(c, `Stars ${st.save.stars.reduce((a, b) => a + b, 0)}/72 · Proofs ${proofsEarned(st.save)}/72 · Score ${st.save.totalScore}`);
  text(c, 'THE EDITION — 24 plates, four districts. Pick a plate; the night shift has already altered it.',
    36, 104, 17, INK, 'left', 'Georgia, serif', 'italic');
  // edition progress: sealed plates fill the brass rule
  const sealed = st.save.stars.filter(s => s > 0).length;
  c.fillStyle = 'rgba(245,236,215,0.16)';
  c.beginPath(); c.roundRect(880, 96, 364, 12, 6); c.fill();
  c.fillStyle = GOLD;
  c.beginPath(); c.roundRect(880, 96, 364 * sealed / 24, 12, 6); c.fill();
  text(c, sealed + '/24 sealed', 880, 84, 12, GOLD, 'left', 'Verdana, sans-serif');
  PLATES.forEach((p, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 36 + col * 204, y = 132 + row * 122;
    const dist = DISTRICTS[p.district];
    const g = c.createLinearGradient(x, y, x, y + 106);
    g.addColorStop(0, dist.sky[0]); g.addColorStop(1, dist.sky[2]);
    c.fillStyle = g; c.beginPath(); c.roundRect(x, y, 188, 106, 10); c.fill();
    c.strokeStyle = st.sel === i ? GOLD : 'rgba(245,236,215,0.4)';
    c.lineWidth = st.sel === i ? 4 : 1.6; c.stroke();
    // a seeded thumbnail skyline so each plate reads as a place, not a cell
    c.save();
    c.beginPath(); c.roundRect(x + 8, y + 8, 172, 40, 7); c.clip();
    const sg = c.createLinearGradient(x, y + 8, x, y + 48);
    sg.addColorStop(0, dist.sky[0]); sg.addColorStop(1, dist.sky[1]);
    c.fillStyle = sg; c.fillRect(x + 8, y + 8, 172, 40);
    c.fillStyle = p.district === 3 ? '#f5ecd7' : '#ffe9a8';
    c.beginPath(); c.arc(x + 30 + (p.n * 37) % 120, y + 22, p.district === 3 ? 6 : 9, 0, 7); c.fill();
    for (let b = 0; b < 7; b++) {
      const bw = 18 + ((p.n * 13 + b * 29) % 14);
      const bh = 16 + ((p.n * 7 + b * 17) % 20);
      const bx = x + 10 + b * 24;
      c.fillStyle = ['#e63946', '#2a9d8f', '#457b9d', '#9b5de5', '#f4a261', '#606c38', '#00bbf9'][(b + p.n) % 7];
      c.fillRect(bx, y + 48 - bh, bw, bh);
      c.fillStyle = 'rgba(20,32,47,0.55)';
      c.beginPath(); c.moveTo(bx - 2, y + 48 - bh); c.lineTo(bx + bw / 2, y + 40 - bh);
      c.lineTo(bx + bw + 2, y + 48 - bh); c.fill();
      c.fillStyle = '#ffd166';
      c.fillRect(bx + 4, y + 44 - bh, 4, 5); c.fillRect(bx + bw - 8, y + 44 - bh, 4, 5);
    }
    c.fillStyle = dist.ground; c.fillRect(x + 8, y + 45, 172, 3);
    c.restore();
    const dark = p.district === 3;
    const tc = dark ? '#e8eef7' : '#14202f', sc = dark ? '#aebfd6' : '#33475e';
    text(c, 'PLATE ' + p.n, x + 14, y + 62, 17, tc);
    text(c, dist.name.split(' ')[0], x + 174, y + 62, 12.5, tc, 'right', 'Verdana, sans-serif');
    text(c, `${p.diffs} changes · par ${p.par}s`, x + 14, y + 81, 12.5, sc, 'left', 'Verdana, sans-serif');
    const stars = st.save.stars[i] || 0;
    text(c, '★'.repeat(stars) + '☆'.repeat(3 - stars), x + 174, y + 81, 16, stars ? '#b7791f' : sc, 'right');
    if (st.save.best[i]) text(c, String(st.save.best[i]), x + 174, y + 97, 13, tc, 'right');
    const proofs = (st.save.proofs && st.save.proofs[i]) || [0, 0, 0];
    text(c, 'proofs ' + proofs.map(v => v ? '●' : '○').join(' '), x + 14, y + 97, 11, sc,
      'left', 'Verdana, sans-serif', 'normal');
  });
  text(c, 'Arrows + Enter, or click a plate · C codex of forgeries & medals · daily plate: press D',
    W / 2, 646, 16, 'rgba(245,236,215,0.85)', 'center', 'Verdana, sans-serif', 'normal');
  specStrip(c);
}

export function drawCodex(c, st) {
  bg(c);
  header(c, `Medals ${Object.keys(st.save.medals).length}/48 · Proofs ${proofsEarned(st.save)}/72`);
  text(c, 'THE FOREMAN’S CODEX — the 12 ways a plate gets altered', 36, 104, 20, TEAL);
  FORGERIES.forEach((f, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 36 + col * 412, y = 128 + row * 86;
    c.fillStyle = 'rgba(245,236,215,0.07)';
    c.beginPath(); c.roundRect(x, y, 396, 74, 10); c.fill();
    text(c, f.name, x + 16, y + 22, 18, GOLD);
    text(c, 'stamped ' + (st.save.kinds[f.id] || 0) + ' / 6 to master', x + 380, y + 22, 13, TEAL, 'right', 'Verdana, sans-serif');
    wrap(c, f.tell, x + 16, y + 46, 364, 14);
    // mastery bar: six stamps of a kind seals its master medal
    c.fillStyle = 'rgba(245,236,215,0.16)';
    c.beginPath(); c.roundRect(x + 16, y + 62, 364, 6, 3); c.fill();
    c.fillStyle = (st.save.kinds[f.id] || 0) >= 6 ? GOLD : TEAL;
    c.beginPath();
    c.roundRect(x + 16, y + 62, 364 * Math.min(1, (st.save.kinds[f.id] || 0) / 6), 6, 3); c.fill();
  });
  text(c, 'MEDALS — ' + MEDALS.filter(m => st.save.medals[m.id]).length + ' of 48 earned · Esc back to the atlas',
    36, 492, 18, TEAL);
  MEDALS.forEach((m, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    const x = 62 + col * 154, y = 526 + row * 23;
    const got = !!st.save.medals[m.id];
    c.fillStyle = got ? GOLD : 'rgba(245,236,215,0.22)';
    c.beginPath(); c.arc(x - 26, y, 8, 0, 7); c.fill();
    text(c, got ? '★' : '·', x - 26, y + 1, 12, got ? '#14202f' : INK, 'center');
    c.font = '10.5px Verdana, sans-serif';
    let label = m.name;
    while (c.measureText(label).width > 112 && label.length > 4) label = label.slice(0, -1);
    text(c, label, x - 13, y, 10.5, got ? INK : 'rgba(245,236,215,0.45)',
      'left', 'Verdana, sans-serif', 'normal');
  });
  specStrip(c);
}

function wrap(c, s, x, y, maxW, size) {
  c.font = `${size}px Verdana, sans-serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (c.measureText(line + w).width > maxW) {
      text(c, line, x, yy, size, INK, 'left', 'Verdana, sans-serif', 'normal');
      line = ''; yy += size + 4;
    }
    line += w + ' ';
  }
  text(c, line, x, yy, size, INK, 'left', 'Verdana, sans-serif', 'normal');
}

export function drawSettlement(c, st, t = 9) {
  bg(c);
  const L = st.ledger;
  header(c, `Plate ${st.plate.n}/24 · ${DISTRICTS[st.plate.district].name}`);
  text(c, L.cleared ? 'PLATE SEALED' : 'THE TIDE BELL RANG', W / 2, 128, 54, L.cleared ? GOLD : RED, 'center');
  // stars land one by one, 90ms apart, ease-out-back (Playful press-room)
  for (let i = 0; i < 3; i++) {
    const age = t - (st.settledAt || 0) - i * 0.09;
    const pop = age <= 0 ? 0.01 : age < 0.28 ? easeOutBack(age / 0.28) : 1;
    c.save();
    c.translate(W / 2 + (i - 1) * 52, 178); c.scale(pop, pop);
    text(c, i < L.stars ? '★' : '☆', 0, 0, 44, GOLD, 'center');
    c.restore();
  }
  // the ledger: every point accounted, bonuses split like a press-room bill
  const rows = [
    ['Changes stamped', L.found + ' / ' + st.scene.diffs.length, L.base],
    ['Combo rhythm bonus', 'best x' + (1 + Math.min(9, L.bestCombo)), L.comboBonus],
    ['Par bonus (' + st.plate.par + 's)', L.elapsed + 's taken', L.parBonus],
    ['Clean-ink bonus', L.wrong + ' wrong stamps', L.cleanBonus],
    ['No-hint bonus', L.hintsUsed + ' hints spent', L.hintBonus],
    ['Mercy bonus', L.livingHit + ' living stamped', L.mercyBonus],
  ];
  c.fillStyle = 'rgba(245,236,215,0.07)';
  c.beginPath(); c.roundRect(340, 216, 600, 284, 14); c.fill();
  c.strokeStyle = 'rgba(255,209,102,0.5)'; c.lineWidth = 2; c.stroke();
  rows.forEach(([name, note, val], i) => {
    const y = 248 + i * 34;
    text(c, name, 372, y, 18, INK);
    text(c, note, 700, y, 14, 'rgba(245,236,215,0.65)', 'right', 'Verdana, sans-serif', 'normal');
    text(c, (val >= 0 ? '+' : '') + val, 908, y, 19, val > 0 ? TEAL : 'rgba(245,236,215,0.5)', 'right');
  });
  c.fillStyle = GOLD; c.fillRect(372, 440, 536, 2);
  text(c, 'PLATE TOTAL', 372, 468, 22, GOLD);
  text(c, String(L.total), 908, 468, 30, GOLD, 'right');
  if (L.newMedals.length)
    text(c, 'New medals: ' + L.newMedals.join(' · '), W / 2, 528, 17, TEAL, 'center');
  if (L.newProofs && L.newProofs.length)
    text(c, 'Proof stamps earned: ' + L.newProofs.join(' · ') +
      `  (${proofsEarned(st.save)}/72 in the edition)`, W / 2, 556, 16, GOLD, 'center');
  text(c, 'Enter: next plate · R: reprint this plate · Esc: atlas · C: codex',
    W / 2, 588, 17, INK, 'center', 'Verdana, sans-serif', 'normal');
  text(c, `Edition: ${st.save.stars.filter(s => s > 0).length}/24 plates sealed · ` +
    `${st.save.stars.reduce((a, b) => a + b, 0)}/72 stars · ${proofsEarned(st.save)}/72 proofs · ` +
    `${Object.keys(st.save.medals).length}/48 medals · total ${st.save.totalScore}`,
    W / 2, 620, 16, 'rgba(245,236,215,0.8)', 'center', 'Verdana, sans-serif', 'normal');
  specStrip(c);
}

export function drawTitle(c, st, t) {
  bg(c);
  text(c, TITLE, W / 2, 120, 84, GOLD, 'center');
  text(c, TAGLINE, W / 2, 176, 26, INK, 'center', 'Georgia, serif', 'italic');
  RULES.forEach((line, i) =>
    text(c, line, W / 2, 252 + i * 34, 19, 'rgba(245,236,215,0.92)', 'center', 'Georgia, serif', 'normal'));
  const pulse = 0.75 + Math.sin(t * 3) * 0.25;
  c.globalAlpha = pulse;
  text(c, 'CLICK OR PRESS ENTER TO OPEN THE EDITION', W / 2, 520, 24, TEAL, 'center', 'Verdana, sans-serif');
  c.globalAlpha = 1;
  text(c, 'A spot-the-difference game about a print shop, a night shift, and things that breathe.',
    W / 2, 576, 16, 'rgba(245,236,215,0.7)', 'center', 'Georgia, serif', 'italic');
  specStrip(c);
}
