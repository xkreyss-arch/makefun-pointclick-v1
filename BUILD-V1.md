# BUILD V1 — Mara and the Moth Lantern

Bounty: best-point-and-click-game-20261206-2000 ($100, 50 paid places).
Repo: `makefun-pointclick-v1`. Built from zero in this session (kit-init
anchor `a0fa8330d5c8718c297bc83f3101e259abc92973`, drand round 34594916).

## What was built

A single-room point-and-click game, painted procedurally on a 1280×800
canvas (no external assets, no network, deterministic seed 1):

- **Painted scene + character:** a warm dusk attic — round window with
  sunset sky and moon, hanging brass lantern, workbench with tools,
  locked chest — and Mara, a young tinkerer in a teal dress with brass
  goggles, standing by the bench.
- **Three hotspots, visibly usable:** pulsing gold dashed rings + bold
  labels — Brass Lantern, Window Moth, Locked Chest (label becomes
  "Open Chest" once opened).
- **Dialogue:** Mara speaks in a bottom box (32px, one opening line:
  "The lantern is cold, and night is coming. I need oil — and a spark.").
- **Inventory strip:** always visible, starts with 2 objects (Brass Key,
  Glass Jar); Oil Can and Jar with Moth join as the puzzle advances.
- **Real puzzle:** chest (key) → Oil Can → oil the lantern → catch the
  moth in the jar → light the lantern → win state (golden glow, fireflies,
  banner "The lantern burns gold. Night can come now.", Play again button).
  Clicking a hotspot without its prerequisite gives a hint line, never a
  dead click.
- **Readability:** no text under 20px anywhere (dialogue 32px, hotspot
  labels 22px bold with dark outline, title 46px).

## Files

- `game/index.html`, `game/src/main.js` (boot+loop), `config.js`,
  `world.js` (state + puzzle rules), `render.js` (painted scene + HUD),
  `input.js` (click + hit-test), `shots.js` (staged scenes), `rng.js`
  (seeded RNG).
- `main.ts` — written from scratch in this session; copies game/ +
  screenshots/ to `$MAKEFUN_OUTPUT_DIR` (default `/output`, no-arg =
  grader default, never exit 1), writes `dossier.json` via
  `buildDossier`; paths only from `import.meta.url`; never
  rmSync/rmdirSync/chmodSync the output dir.
- `vendor/makefun-game.ts` — copied verbatim from the kit starter
  (sha256 `dc671875…`, matches kit.json); the only verbatim copy.
- `shots.json` — 4 shots: `1-cover.png`, `2-oil.png`, `3-spark.png`,
  `4-lit.png`, each `?shot=<name>&seed=1`.

## Local gates — all PASS

1. `MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0, `dossier.json`
   written (1,005,637 bytes; cover + 4 images listed).
2. Two runs to different dirs (`out`, `out2`) → `diff -r` identical;
   dossier sha256 `70846a42…` in both.
3. Grader gate: fresh extract to `/tmp/pc-extract` (read-only,
   world-readable), run as uid 65534 via `setpriv` from CWD `/`,
   no arguments, `MAKEFUN_OUTPUT_DIR=/tmp/grader-out` → exit 0,
   output byte-identical to the local run (same dossier sha256).
   (First attempt failed only because the extract was chmodded
   `a-w` with root-only read bits — test-setup error, not the entry;
   re-run with `a+rX` passed.)
4. Screenshots: all 1280×800 PNG, sizes 156,005 / 165,834 / 166,864 /
   241,203 bytes (all ≤ 256 KiB). Re-captured a second time — all four
   byte-identical (deterministic). Cover inspected visually: all four
   brief criteria in one frame. World-logic test
   (`/tmp/test-world.mjs`, 10 assertions) passes: prerequisites,
   hints, win, and Play-again reset.

## Deviations / notes

- One bug found and fixed during capture: `world.js` read `state`
  inside `freshState()` while `state` was still in TDZ (blank first
  screenshots); fixed by passing the texture in.
- Two visual fixes after inspection: "Play again" text was unreadable
  (dark outline over dark text on brass — now drawn without outline,
  button moved under the banner); "Jar with Moth" overflowed its slot
  (slots widened 120→150px).
- The chest's hotspot label changes to "Open Chest" once opened; the
  moth ring stays visible at the window after capture (all three
  hotspots remain visible in every shot).

## Status

Build complete, all local gates pass. NOT submitted — Viper verdict,
4-brain critique, and submit are the coordinator's job.
