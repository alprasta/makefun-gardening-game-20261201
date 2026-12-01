# Sunpetal Garden — Grow, Water, Harvest

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/alprasta/makefun-gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/alprasta/makefun-gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A one-screen gardening game for the make.fun bounty
`best-gardening-game-20261201-2200` ($100, 50 places).

You are the keeper of Sunpetal Garden: four beds of soil, a watering can
in hand, and a whole year of seasons ahead. Plant seeds, keep them
watered, shoo the aphids, pull the weeds, and harvest glowing ripe crops
for coins. Earn 500 coins before Autumn ends to win the Harvest Festival
— then see how bountiful a full year can be.

## Play

Open `game/index.html` in desktop Chrome (or `node serve.ts` and visit
http://localhost:8080). No network request, no build step.

- **Plant**: click a seed in the shop bar (or press 1–5), then click an
  empty plot. **Water**: click a growing crop, or hold the mouse over it.
  **Harvest**: click a glowing READY crop to sell it for coins.
- **Seeds**: Carrot (quick, hardy), Tomato (loves summer), Sunflower
  (tall and sunny), Strawberry (sweet spring berry), Pumpkin (the
  autumn prize). Each has its own cost, sell price, grow time, and
  favourite season — tomatoes and strawberries go dormant in winter.
- **Water**: the can holds 100%. Click the well (or press R) to refill
  it for free. Rain waters every crop for free.
- **Pests & weeds**: aphids slow a crop — click the plot to shoo them.
  Weeds block empty plots — click to pull them. Bees pollinate random
  crops and speed their growth.
- **Seasons**: each season lasts 10 days, each day 40 seconds. The
  calendar at the top-right shows the season and the days gone by;
  growth rates follow the season.
- **Goal**: earn 500 coins before the end of Autumn (Day 30) to win the
  Harvest Festival. The year ends after Winter (Day 40) with your
  totals: coins, crops harvested, seeds planted, pests shooed.
- **Keys**: 1–5 select seed, B buy the selected seed, R refill the can,
  N end the day early, P pause, M mute, Enter start, R restart after
  the season ends.
- **HUD**: coins and the water meter top-left, the day and festival
  progress top-center, the season calendar top-right, the seed shop and
  harvest basket along the bottom.
- **Sound** is synthesized with WebAudio — no sound files.

## How it works

- `game/src/config.js` — tuning constants: the five crops, season
  multipliers, garden geometry, day length, and the festival goal.
- `game/src/random.js` — seeded random number generator, so runs and
  screenshots are reproducible from a fixed seed.
- `game/src/input.js` — keyboard and mouse input: seed selection,
  clicks, pause, mute, and restart.
- `game/src/audio.js` — WebAudio synthesized sound effects: planting,
  watering, harvests, coins, pests, rain, and the day chime.
- `game/src/world.js` — the garden state and rules: plots, crop
  growth stages, moisture and withering, seasons and weather, pests,
  weeds, bees, the seed economy, and every player action.
- `game/src/render.js` — canvas drawing: the beds and crops at every
  growth stage, the gardener with the watering can, the HUD, the seed
  shop, the season calendar, the well, and the title, pause and
  season-end screens.
- `game/src/main.js` — boot and the fixed-step loop: updates, clicks,
  day and season advance, and the win/lose state.
- `game/src/shots.js` — the four staged screenshot scenes; each builds
  with the same calls the game uses and runs the real simulation a fixed
  number of steps from a fixed seed, so screenshots are reproducible.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with
  the vendored make.fun library. Run it twice: the output is byte-identical.

## Screenshots

1. `1-title.jpg` — the title screen over a lush garden: beds at every
   growth stage, the gardener with the watering can.
2. `2-play.jpg` — mid-game: crops at seed, sprout, growing and mature
   stages, the gardener watering, seed shop and season calendar visible.
3. `3-harvest.jpg` — harvest time: many mature crops glowing READY, a
   full basket, and a big coin count.
4. `4-end.jpg` — the Harvest Festival win: season-end summary with
   coins earned, crops harvested, and the full totals.

## License

MIT — see `LICENSE`.

<sub>Entered on [make.fun](https://make.fun/?ref=58yp00jq&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
