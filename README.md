[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/huahhhas/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/huahhhas/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Marrow Bay

A complete, original point-and-click adventure game that plays offline in a
desktop browser from static files. No build step, no network requests, no
libraries — just painted canvas art, dialogue, and puzzles.

## The story

Wren, apprentice to the lighthouse keeper, wakes to a dark lamp on the last
night before dawn. If dawn finds Marrow Bay without its light, the ships are
blind. She must oil the rusted gate, unlock the old chest with the brass key,
fit the spare glass lens, oil the great lamp, and turn the crank — before the
sun comes up.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). Click a glowing hotspot and Wren walks over to it. Click an object in
the satchel to pick it up, then click a hotspot to use it on. Talk to Miso the
cat and the seagull — they know more than they let on.

- **Three scenes:** the Keeper's Cottage, the Cliff Path, and the Lamp Room
- **Puzzles:** oil the gate, unlock the chest, lens + oil + crank the lamp
- **Inventory:** brass key, oil can, glass lens — use the right one in the right place
- **Dialogue:** Miso, the seagull, the keeper's logbook, and Wren herself
- **Keyboard:** Tab cycles hotspots, Enter activates, 1–8 select satchel items, Esc puts an item away, M toggles sound, R restarts after the win
- **Sound:** procedural WebAudio chimes and a soft wind bed — no audio files

## Layout

- `game/index.html` — the page; `game/src/` — the game, one job per file:
  `config.js` (numbers and palette), `data.js` (scenes, hotspots, dialogue),
  `state.js` (inventory, flags, dialogue), `render.js` (all the painting),
  `input.js` (clicks, keys, walking), `audio.js` (WebAudio sounds),
  `main.js` (loop and screenshot presets)
- `screenshots/` — three real renders of the game in a browser
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

| | |
| --- | --- |
| ![Cottage](screenshots/1-start.jpg) | ![Cliff](screenshots/2-play.jpg) |
| ![Lamp room](screenshots/3-end.jpg) | |

## License

MIT — see [LICENSE](LICENSE).
