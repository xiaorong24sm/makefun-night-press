// NIGHT PRESS — data: districts, plates, forgery kinds, medals.
// The night shift re-prints every plate and quietly changes a few things.
// Stamp what the press changed. Spare what still breathes: birds, smoke and
// water move in both prints alike, and stamping them costs time.

export const TITLE = 'NIGHT PRESS';
export const TAGLINE = 'Stamp what the press changed. Spare what still breathes.';

export const DISTRICTS = [
  { name: 'Harbor Dawn', sky: ['#ffd9a0', '#ff9e7d', '#7ec8e3'], far: '#5b7fa6', mid: '#3e5c7a',
    ground: '#2e6f8e', ground2: '#1d4e66', accent: '#ffb703', ink: '#173042', sign: 'PIER' },
  { name: 'Market Noon', sky: ['#bfe8ff', '#7ec8e3', '#fef3c7'], far: '#8a7f5c', mid: '#6b5d3f',
    ground: '#b08968', ground2: '#7f5539', accent: '#e63946', ink: '#33241a', sign: 'STALL' },
  { name: 'Greenhouse Dusk', sky: ['#f9c5d5', '#c08497', '#5e548e'], far: '#4a6741', mid: '#2d4a2b',
    ground: '#386641', ground2: '#1b4332', accent: '#f4d35e', ink: '#12291c', sign: 'GLASS' },
  { name: 'Observatory Night', sky: ['#0b132b', '#1c2541', '#3a506b'], far: '#24344e', mid: '#16233a',
    ground: '#1b2a44', ground2: '#0d1626', accent: '#ffd166', ink: '#e8eef7', sign: 'DOME' },
];

// 24 plates: 4 districts x 6. diffs = changes to stamp, par = seconds for
// the par bonus, clock = seconds before the tide bell rings the plate shut.
export const PLATES = [];
for (let d = 0; d < 4; d++) {
  for (let i = 0; i < 6; i++) {
    const n = d * 6 + i + 1;
    PLATES.push({
      n, district: d, seed: 20261215 + n * 7919,
      name: ['First Proof', 'Wet Ink', 'Second Pull', 'Quiet Alteration', 'The Foreman Smiles', 'Last Bell'][i],
      diffs: 7 + i + (d > 1 ? 1 : 0),            // 7..14
      par: 55 + i * 9 + d * 4,
      clock: 170 + i * 12,
    });
  }
}
export const TOTAL_DIFFS = PLATES.reduce((a, p) => a + p.diffs, 0); // 240

// The 12 ways the night shift alters a plate. Every stamp names its kind,
// so a find teaches the eye what to hunt next.
export const FORGERIES = [
  { id: 'vanish', name: 'VANISHED', tell: 'A thing that was printed is simply gone. Check the gaps.' },
  { id: 'recolor', name: 'RECOLOURED', tell: 'Same shape, wrong ink. Compare roofs and sails.' },
  { id: 'flip', name: 'MIRRORED', tell: 'It faces the other way. Flags, cats and boats betray it.' },
  { id: 'shift', name: 'SHIFTED', tell: 'Moved a thumb-width. Its shadow stayed behind.' },
  { id: 'resize', name: 'RESIZED', tell: 'Grown or shrunk by a third. Doors and clocks confess.' },
  { id: 'relabel', name: 'RENUMBERED', tell: 'The painted number changed. Read every sign twice.' },
  { id: 'lights', name: 'LIT / DARK', tell: 'A window or lamp switched. Count the lit panes.' },
  { id: 'stripes', name: 'RESTRIPED', tell: 'Stripes added or taken. Awnings and sails carry them.' },
  { id: 'extra', name: 'ADDED', tell: 'Something new was printed in. Stars, crates, bottles.' },
  { id: 'pattern', name: 'REPATTERNED', tell: 'Dots became checks, checks became plain.' },
  { id: 'tilt', name: 'TILTED', tell: 'Leaning where it stood straight. Poles and signs lean.' },
  { id: 'shadow', name: 'SHADOW TURNED', tell: 'The shadow falls the wrong way for this sun.' },
];

// 48 medals: 24 plate seals + 12 forgery-master seals + 12 craft seals.
export const MEDALS = [];
for (const p of PLATES) MEDALS.push({ id: 'plate' + p.n, name: 'Plate ' + p.n + ' sealed', how: 'Clear plate ' + p.n + ' (' + DISTRICTS[p.district].name + ').' });
for (const f of FORGERIES) MEDALS.push({ id: 'kind-' + f.id, name: f.name + ' master', how: 'Stamp 6 ' + f.name.toLowerCase() + ' changes.' });
for (const [id, name, how] of [
  ['clean10', 'Clean hands', 'Clear a plate with no wrong stamp.'],
  ['clean24', 'Ink never wasted', 'Clear 6 plates with no wrong stamp.'],
  ['swift', 'Faster than par', 'Beat par on any plate.'],
  ['swift12', 'Press-room ghost', 'Beat par on 12 plates.'],
  ['nohint', 'Unaided eye', 'Clear a plate without a hint.'],
  ['nohint12', 'No lamp needed', 'Clear 12 plates without a hint.'],
  ['combo8', 'Eight in rhythm', 'Reach an 8-stamp combo.'],
  ['combo12', 'The press sings', 'Reach a 12-stamp combo.'],
  ['spare', 'Merciful', 'Finish a plate never stamping a living thing.'],
  ['stars72', 'Seventy-two stars', 'Earn 72 plate stars in all.'],
  ['allplates', 'Whole edition', 'Clear all 24 plates.'],
  ['ledger', 'Ledger balanced', 'Score 60,000 across the edition.'],
]) MEDALS.push({ id, name, how });

// 72 proof stamps: every plate can earn three — clean ink (no wrong stamp),
// under par, and mercy (nothing living stamped). They are the press-room's
// long collection beside the 48 medals and 72 plate stars.
export const PROOF_KINDS = [
  { id: 'clean', name: 'CLEAN', how: 'Seal the plate with no wrong stamp.' },
  { id: 'par', name: 'UNDER PAR', how: 'Seal the plate before par time.' },
  { id: 'mercy', name: 'MERCY', how: 'Seal the plate sparing everything alive.' },
];
export const TOTAL_PROOFS = PLATES.length * PROOF_KINDS.length; // 72

export const RULES = [
  'Two prints of one plate. The right print was pulled by the night shift.',
  'Click (or move the brass cursor and press Enter) on anything that changed.',
  'Birds, smoke and water BREATHE: they move in both prints. Spare them,',
  'or lose 5 seconds. A wrong stamp on still ink loses 8 seconds.',
  'H spends a hint (-150). M raises the magnifier. P pauses. Esc: atlas.',
  'Combo stamps pay more. Beat par, waste no ink, keep the ledger fat.',
];
