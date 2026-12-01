# Sunnybrook Garden 🌱

![competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Khanhduy203/best-gardening-game-20261201-2200/rank.svg)
![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Khanhduy203/best-gardening-game-20261201-2200/reward.svg)

An entry for the [best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) on make.fun.

**Sunnybrook Garden** is a complete, original gardening game that runs offline in a desktop browser from static files — no network requests, no build step. Tend 16 soil beds through four seasons, grow six original crops, and try to earn **600 gold before Winter ends**.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static HTTP server).

1. **Plant** — pick a seed in your Seed Pouch, take the **Hand** tool (key `1`), and click an empty bed.
2. **Water** — take the **Watering Can** (key `2`) and click a planted bed. A crop only grows overnight if its bed was watered that day.
3. **Harvest** — when a crop shows `✦ ripe! ✦`, click it with the Hand to pick it into your Harvest Basket.
4. **Sell** — press **Sell harvest** to turn your basket into gold.
5. **Shop** — buy more seeds at the Seed Shop (key `B`). Every crop has a favourite season and grows two days slower out of season.
6. **End Day** — press **End Day** (or `Space`) to grow watered crops and advance the calendar.

## Crops

| Crop | Seed | Grows | Sells | Loves |
| --- | --- | --- | --- | --- |
| Sunberry | 5g | 2 days | 12g | Spring |
| Starcarrot | 8g | 3 days | 20g | Summer |
| Moonmelon | 15g | 4 days | 38g | Summer |
| Emberpepper | 12g | 3 days | 30g | Autumn |
| Goldpumpkin | 25g | 5 days | 70g | Autumn |
| Frostberry | 10g | 3 days | 26g | Winter |

The **Shovel** (key `3`) clears a bed. All sounds are synthesized live with WebAudio — no audio files. Press `M` to mute.

## Win / Lose

- **Win:** earn **600 gold** by the end of Day 28 (the last day of Winter) and take the Harvest Festival crown.
- **Lose:** finish Day 28 short of 600 gold — or go bankrupt with no gold, no seeds, no crops growing and nothing to sell.

## Controls

- Mouse: use the selected tool on a bed
- `1` / `2` / `3`: Hand / Watering Can / Shovel
- `Space`: end the day
- `B`: jump to the seed shop
- `M`: mute / unmute sound

## Layout

- `game/index.html` — the game page
- `game/css/garden.css` — interface styling
- `game/js/crops.js` — crop catalog and seasons
- `game/js/audio.js` — WebAudio sound synth
- `game/js/state.js` — game state and screenshot presets
- `game/js/render.js` — canvas drawing (beds, crops, watering can)
- `game/js/input.js` — mouse and keyboard input
- `game/js/game.js` — game logic (plant / water / harvest / shop / days)
- `main.ts` — entry program: copies `game/` and `screenshots/` to the output dir and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the running game: fresh garden, mid-Autumn harvest, and the winning festival

Screenshot states are deterministic via query params: `?shot=start`, `?shot=play`, `?shot=end`.
