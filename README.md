# The Keeper's Study

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/GHAGEE888/makefun-keepers-study/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/GHAGEE888/makefun-keepers-study/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An original single-room escape game for the make.fun bounty
"Make the best escape room game".

The lighthouse keeper locked up for the night. You are still inside.
One lamplit room, three locks — a desk drawer, a wall safe with a rotary
dial, and a door that wants a keypad code and an iron key — and every
clue hiding in plain sight: a stopped clock, three leaning books, and
the plaque under the painting. A fourth layer waits for the patient:
the keeper's logbook, a pendulum that can be wound again, and a medal
hidden where time stopped.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). Mouse and keyboard, fully offline, no network.

Click objects to examine them; found items go into the satchel at the
bottom (keys 1–6 select them). Drag or scroll the safe dial, use the
keypad, read the logbook, pet the cat, and ask for a hint whenever the
cat's silence gets to you.

## Layout

- `game/` — the static game (vanilla JS + hand-drawn SVG, no libraries)
  - `game/src/scene.js` — the room, drawn as one SVG frame
  - `game/src/main.js` — puzzle logic, panels, keypad and dial
  - `game/src/audio.js` — synthesized WebAudio sound, no audio files
- `screenshots/` — real browser renders (`?shot=cover|safe|keypad|logbook|win`),
  embedded as base64 in `screenshots.ts` so the repository stays plain text
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`

## License

MIT — see `LICENSE`.
