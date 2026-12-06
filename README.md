# gull-rock-light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/fahrulrahmad21-max/gull-rock-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/fahrulrahmad21-max/gull-rock-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Gull Rock Light** — a point & click miniature about one keeper, one storm,
and one dark lantern.

Wrenna has kept the light on Gull Rock for eleven years. Tonight the wind is
NE, the sea is rough, and the mail packet *Petrel* is running for the channel
with her sails in rags — steering for a light that is not there. The great
lantern's reservoir is dry and the tower door is locked. Everything the night
needs is within fifty paces; it is the order of things that matters.

## How it plays

- **Click** a thing to walk to it and look, take, open or climb, as it allows.
  Ten hotspots across two painted rooms: the keeper's cottage and the lantern
  room above it.
- **The inventory strip** along the bottom carries two things — a **Brass
  Key** and an **Oil Flask**. Click a carried thing to hold it in hand, then
  click where it belongs. The wrong pairing gets a keeper's opinion, not a
  shrug.
- **The chain:** key → tower door → flask → fill the reservoir → strike the
  match. Light the great lantern before the *Petrel* reaches the rocks and
  the log's last line writes itself.
- Everything is drawn on a canvas from seeded noise — the rooms, the storm,
  the *Petrel*, Wrenna herself — so the game is a handful of static files,
  plays offline, and needs no build step.

## Layout

- `main.ts` — the hand-in program: surveys `game/` and `screenshots/`, copies
  them to the output directory and writes `dossier.json` with the vendored
  library.
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged.
- `game/index.html` — the page. `game/src/` holds the game, one job per file:
  `rng.js` (seeded randomness), `story.js` (the rules: hotspots, inventory,
  the chain, every line of dialogue), `render.js` (all of the painting) and
  `main.js` (walking, clicking, and the `?shot=start|play|end` scenes behind
  the screenshots).
- `screenshots/` — three real renders of the game's own code, one per shot
  named in `shots.json`.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 and keep the light.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
