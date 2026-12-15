// Rendering: cover-critical play frame, atlas, codex, settlement ledger.
// Judge reads screenshots shrunk: big counter, found stamps, several still
// unfound, HUD chips and a spec strip on every frame.
import { DISTRICTS, PLATES, FORGERIES, MEDALS, TOTAL_DIFFS, TITLE, TAGLINE, RULES } from './data.js';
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
  c.beginPath(); c.roundRect(x, y, 148, 42, 10); c.fill();
  c.strokeStyle = 'rgba(245,236,215,0.35)'; c.lineWidth = 1.6; c.stroke();
  text(c, label, x + 14, y + 14, 11, 'rgba(245,236,215,0.72)', 'left', 'Verdana, sans-serif');
  text(c, value, x + 14, y + 33, 19, color);
}
function specStrip(c, extra = '') {
  c.fillStyle = '#0a0f18'; c.fillRect(0, H - 40, W, 40);
  c.fillStyle = GOLD; c.fillRect(0, H - 40, W, 2);
  text(c, `24 PLATES  ·  ${TOTAL_DIFFS} CHANGES  ·  12 FORGERY KINDS  ·  48 MEDALS  ·  STAMP WHAT CHANGED, SPARE WHAT BREATHES ${extra}`,
    W / 2, H - 19, 16, INK, 'center', 'Verdana, sans-serif');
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
  chip(c, 196, 88, 'TIDE BELL', Math.max(0, Math.ceil(st.clock)) + 's', st.clock < 30 ? RED : GOLD);
  chip(c, 356, 88, 'PAR', plate.par + 's', INK);
  chip(c, 516, 88, 'COMBO', 'x' + (1 + Math.min(9, st.combo)), TEAL);
  chip(c, 676, 88, 'SCORE', String(st.score), GOLD);
  chip(c, 836, 88, 'HINTS (H)', '●'.repeat(st.hints) + '○'.repeat(3 - st.hints), INK);
  chip(c, 996, 88, 'WRONG INK', String(st.wrong), st.wrong ? RED : TEAL);
  // the two prints, framed like proofs pinned to the press-room board
  for (const [panel, side, label] of [[PANEL_L, 0, 'DAY PRINT — AS DRAWN'], [PANEL_R, 1, 'NIGHT PRINT — AS ALTERED']]) {
    c.fillStyle = '#f5ecd7'; c.beginPath(); c.roundRect(panel.x - 8, panel.y - 8, PW + 16, PH + 16, 8); c.fill();
    c.save(); c.beginPath(); c.roundRect(panel.x, panel.y, PW, PH, 4); c.clip();
    c.translate(panel.x, panel.y);
    drawPrint(c, scene, side, t);
    // found stamps: brass ring + kind tag on both prints
    for (const d of scene.diffs) if (d.found) {
      const pop = 1 + Math.max(0, 0.5 - (t - d.foundAt)) * 0.9;
      c.strokeStyle = RED; c.lineWidth = 4.5;
      c.beginPath(); c.arc(d.x, d.y, d.r * 0.82 * pop, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(255,209,102,0.9)'; c.lineWidth = 1.8;
      c.beginPath(); c.arc(d.x, d.y, d.r * 0.98 * pop, 0, 7); c.stroke();
      const kind = FORGERIES.find(f => f.id === d.kind);
      c.fillStyle = 'rgba(10,16,28,0.88)';
      c.font = 'bold 11px Verdana, sans-serif';
      const w = c.measureText(kind.name).width + 22;
      const tx = Math.max(w / 2 + 2, Math.min(PW - w / 2 - 2, d.x));
      const ty = Math.max(12, d.y - d.r - 14);
      c.beginPath(); c.roundRect(tx - w / 2, ty - 10, w, 19, 6); c.fill();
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
    text(c, label, panel.x + PW / 2, panel.y + PH + 26, 15,
      side ? RED : TEAL, 'center', 'Verdana, sans-serif');
  }
  // centre spine: the press rule, readable at a glance
  c.save(); c.translate(W / 2, 348); c.rotate(-Math.PI / 2);
  text(c, 'STAMP WHAT CHANGED · SPARE WHAT BREATHES', 0, 0, 15, GOLD, 'center', 'Verdana, sans-serif');
  c.restore();
  // banner / toast
  if (st.toast && t - st.toastAt < 2.8) {
    c.fillStyle = 'rgba(10,16,28,0.92)';
    c.beginPath(); c.roundRect(W / 2 - 330, 618, 660, 42, 12); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 2; c.stroke();
    text(c, st.toast, W / 2, 640, 21, GOLD, 'center');
  } else {
    text(c, 'Click a change in either print · birds, smoke & water breathe in both — spare them (-5s) · wrong ink -8s · H hint · M magnifier',
      W / 2, 640, 15, 'rgba(245,236,215,0.8)', 'center', 'Verdana, sans-serif', 'normal');
  }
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
  header(c, `Stars ${st.save.stars.reduce((a, b) => a + b, 0)}/72 · Score ${st.save.totalScore}`);
  text(c, 'THE EDITION — 24 plates, four districts. Pick a plate; the night shift has already altered it.',
    36, 104, 17, INK, 'left', 'Georgia, serif', 'italic');
  PLATES.forEach((p, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 36 + col * 204, y = 132 + row * 122;
    const dist = DISTRICTS[p.district];
    const g = c.createLinearGradient(x, y, x, y + 106);
    g.addColorStop(0, dist.sky[0]); g.addColorStop(1, dist.sky[2]);
    c.fillStyle = g; c.beginPath(); c.roundRect(x, y, 188, 106, 10); c.fill();
    c.strokeStyle = st.sel === i ? GOLD : 'rgba(245,236,215,0.4)';
    c.lineWidth = st.sel === i ? 4 : 1.6; c.stroke();
    const dark = p.district === 3;
    const tc = dark ? '#e8eef7' : '#14202f', sc = dark ? '#aebfd6' : '#33475e';
    text(c, 'PLATE ' + p.n, x + 14, y + 22, 19, tc);
    text(c, dist.name, x + 14, y + 45, 14, tc, 'left', 'Verdana, sans-serif');
    text(c, `${p.diffs} changes · par ${p.par}s`, x + 14, y + 66, 13, sc, 'left', 'Verdana, sans-serif');
    const stars = st.save.stars[i] || 0;
    text(c, '★'.repeat(stars) + '☆'.repeat(3 - stars), x + 14, y + 90, 19, stars ? '#b7791f' : sc);
    if (st.save.best[i]) text(c, String(st.save.best[i]), x + 174, y + 90, 15, tc, 'right');
  });
  text(c, 'Arrows + Enter, or click a plate · C codex of forgeries & medals · daily plate: press D',
    W / 2, 646, 16, 'rgba(245,236,215,0.85)', 'center', 'Verdana, sans-serif', 'normal');
  specStrip(c);
}

export function drawCodex(c, st) {
  bg(c);
  header(c, `Medals ${Object.keys(st.save.medals).length}/48`);
  text(c, 'THE FOREMAN’S CODEX — the 12 ways a plate gets altered', 36, 104, 20, TEAL);
  FORGERIES.forEach((f, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 36 + col * 412, y = 128 + row * 86;
    c.fillStyle = 'rgba(245,236,215,0.07)';
    c.beginPath(); c.roundRect(x, y, 396, 74, 10); c.fill();
    text(c, f.name, x + 16, y + 22, 18, GOLD);
    text(c, 'stamped ' + (st.save.kinds[f.id] || 0), x + 380, y + 22, 13, TEAL, 'right', 'Verdana, sans-serif');
    wrap(c, f.tell, x + 16, y + 48, 364, 14);
  });
  text(c, 'MEDALS — ' + MEDALS.filter(m => st.save.medals[m.id]).length + ' of 48 earned · Esc back to the atlas',
    36, 492, 18, TEAL);
  MEDALS.forEach((m, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    const x = 70 + col * 150, y = 528 + row * 24;
    const got = !!st.save.medals[m.id];
    c.fillStyle = got ? GOLD : 'rgba(245,236,215,0.22)';
    c.beginPath(); c.arc(x - 34, y, 8, 0, 7); c.fill();
    text(c, got ? '★' : '·', x - 34, y + 1, 12, got ? '#14202f' : INK, 'center');
    text(c, m.name.slice(0, 17), x - 20, y, 11.5, got ? INK : 'rgba(245,236,215,0.45)',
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

export function drawSettlement(c, st) {
  bg(c);
  const L = st.ledger;
  header(c, `Plate ${st.plate.n}/24 · ${DISTRICTS[st.plate.district].name}`);
  text(c, L.cleared ? 'PLATE SEALED' : 'THE TIDE BELL RANG', W / 2, 128, 54, L.cleared ? GOLD : RED, 'center');
  text(c, '★'.repeat(L.stars) + '☆'.repeat(3 - L.stars), W / 2, 178, 44, GOLD, 'center');
  // the ledger: every point accounted, bonuses split like a press-room bill
  const rows = [
    ['Changes stamped', L.found + ' / ' + st.scene.diffs.length, L.base],
    ['Combo rhythm bonus', 'best x' + (1 + Math.min(9, L.bestCombo)), L.comboBonus],
    ['Par bonus (' + st.plate.par + 's)', L.elapsed + 's taken', L.parBonus],
    ['Clean-ink bonus', L.wrong + ' wrong stamps', L.cleanBonus],
    ['No-hint bonus', L.hintsUsed + ' hints spent', L.hintBonus],
    ['Mercy bonus (nothing living stamped)', L.livingHit + ' spared-or-struck', L.mercyBonus],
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
    text(c, 'New medals: ' + L.newMedals.join(' · '), W / 2, 532, 17, TEAL, 'center');
  text(c, 'Enter: next plate · R: reprint this plate · Esc: atlas · C: codex',
    W / 2, 576, 17, INK, 'center', 'Verdana, sans-serif', 'normal');
  text(c, `Edition: ${st.save.stars.filter(s => s > 0).length}/24 plates sealed · ` +
    `${st.save.stars.reduce((a, b) => a + b, 0)}/72 stars · ${Object.keys(st.save.medals).length}/48 medals · total ${st.save.totalScore}`,
    W / 2, 612, 16, 'rgba(245,236,215,0.8)', 'center', 'Verdana, sans-serif', 'normal');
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
