# dusk-ledger-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/aiyourmom/dusk-ledger-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/aiyourmom/dusk-ledger-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Dusk Ledger** — a complete fishing game on a lantern-lit market pier, from dusk to dawn. Twelve casts, three spots (Lantern Steps, Market Pilings, Deep Channel), a bait shop whose gear stretches your cast and strengthens your line, and eight original species with distinct silhouettes. Spots and times of day change what bites; the catch needs reading, not mashing — reel while the fish rests, ease off while it runs or dives, or the line snaps. Every catch lands in the day ledger (species, kilograms, gold), and at dawn the ledger closes on what the day was worth.

## How to play

- `1` / `2` / `3` — choose a fishing spot (or click a buoy)
- `Q` / `W` / `E` — buy or equip bait (or click a bait-shop row)
- Hold and release `SPACE` (or mouse) — charge and release the cast; land on the spot marker for a perfect cast
- `SPACE` / click — strike when the bite flashes, then hold to reel only while the fish rests

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

The hand-in program copies `game/` and `screenshots/` to the output directory and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=aiyourmom&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
