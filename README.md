# NIGHT PRESS — Stamp What Changed, Spare What Breathes

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xiaorong24sm/makefun-night-press/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xiaorong24sm/makefun-night-press/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game about a print shop and its night shift. Every
plate is printed twice: the day print as drawn, the night print pulled
after dark — deep blue sky, cooled sun, lit lamps haloed — and quietly
altered. The grade never hides a change: every difference is fair printed
ink at full strength, never motion. **Stamp what the press changed — spare
what still breathes.**
Birds beat their wings, smoke rises and water glints in *both* prints with
the same phase; they are alive, never a difference, and stamping one costs
5 seconds. A wrong stamp on still ink costs 8. That one rule — tell a
printed change from a living motion — is the whole hunt, and every find is
stamped with its forgery kind (VANISHED, RECOLOURED, MIRRORED, RENUMBERED,
SHADOW TURNED…) so each stamp teaches your eye what to hunt next.

## The numbers (all real, all in `game/src/data.js`)

- **24 plates** — 4 districts (Harbor Dawn, Market Noon, Greenhouse Dusk,
  Observatory Night) × 6 plates, each with par time, tide-bell clock and
  a 3-star seal.
- **240 changes** in all, 7–14 per plate, drawn from **12 forgery kinds**:
  vanished, recoloured, mirrored, shifted, resized, renumbered, lit/dark,
  restriped, added, repatterned, tilted, shadow-turned.
- **72 proof stamps** = 24 plates × 3 (clean ink, under par, mercy — nothing
  living stamped), tracked per plate in the atlas.
- **48 medals** = 24 plate seals + 12 forgery-master seals + 12 craft seals
  (clean ink, par-beating, no-hint, combo, mercy…).
- Plus a date-seeded **daily plate** (D in the atlas) and a persistent save.

24 plates · 240 changes · 12 forgery kinds · 72 proofs · 48 medals.
The edition balances.

## How it plays

- Two seeded, procedurally drawn prints side by side: houses, windows,
  awnings, signs with painted numbers, lamps, boats, cats, clocks, flags,
  crates, trees — every object can be altered in one of the 12 ways. Each
  district dresses differently: harbor water and pier posts, market bunting
  and stall canopies, greenhouse planting rows under glass ribs, an
  observatory dome and telescope under constellations.
- Click either print to stamp; brass-ring markers with kind tags land on
  both. Combo stamps pay up to ×10. H spends one of 3 hints (-150, a dashed
  ring circles the neighbourhood). M raises a ×2.1 magnifier lens. The
  first plate rings one living thing in teal — IT BREATHES — SPARE — so
  the rule is taught before it costs 5 seconds; after that, spotting what
  breathes is the game.
- Keyboard: arrows move the brass cursor, Tab switches print, Enter stamps,
  P pauses, Esc returns to the atlas. Screen-reader announcements included.
- Settlement is a press-room ledger: base + combo + par + clean-ink +
  no-hint + mercy bonuses, each line priced, stars and new medals below.
  The atlas thumbnails are day/night pairs in miniature, the foreman's
  codex gives each of the 12 forgery kinds its own before/after glyph,
  and the settlement tracks all four districts' seals.
- Synthesized WebAudio only: stamp thump rising with combo, a soft chime
  for sparing something alive, the tide bell, the seal arpeggio.
  No assets, no network, reduced-motion respected.

## Run it

Static files, no build, no dependencies: serve `game/` and open
`index.html`. `node main.ts` (with `MAKEFUN_OUTPUT_DIR` set) assembles the
make.fun dossier from `game/` + `screenshots/`.

## Layout

- `game/src/data.js` — districts, 24 plates, 12 forgery kinds, 48 medals
- `game/src/scene.js` — seeded plate generation, the 12 alterations, print drawing
- `game/src/render.js` — play frame, atlas, codex, settlement ledger, title
- `game/src/main.js` — flow, input, scoring, audio, save, screenshot staging

MIT licensed. Original code, names and art; no external assets or libraries.
