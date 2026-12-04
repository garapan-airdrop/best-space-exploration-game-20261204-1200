# Lumen Drift

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/garapan-airdrop/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/garapan-airdrop/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

**Lumen Drift** is a 2D space exploration game for the [make.fun best space exploration game bounty](https://make.fun/c/best-space-exploration-game-20261204-1200).

You pilot the survey skiff *Lumen* through the Kestrel Reach, a fixed star
system of six worlds: Kestrel Prime (home depot), Emberhold, Mirell, Vanta,
Cinder Reef and the singing void the charts call the Hollow Choir. Survey
every world, haul Helium-3, crystal shards and data caches home, and mind
your fuel — thrust burns it, the depot ring refills it, and the expedition
window is six minutes.

## How to play

- **WASD / arrow keys** — thrust (the ship drifts, so plan your burns)
- **Shift** — boost (faster, thirstier)
- **E** — scan a world when you are close to it
- **Click the map** — set a nav marker
- **R** — restart the expedition
- **M** — mute

Survey all six worlds before the timer runs out. Asteroids in Cinder Reef
hurt: hull at zero ends the run. Dock near Kestrel Prime to refuel.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. No network requests, no build step — every file the game loads sits
under `game/`, and all sounds are synthesized with WebAudio.

```sh
cd game && python3 -m http.server 8000
```

## Layout

- `game/index.html` — the page and HUD
- `game/css/interface.css` — the cockpit HUD styling
- `game/js/main.js` — the game loop and HUD wiring
- `game/js/world.js` — the Kestrel Reach: planets, sites, resources
- `game/js/ship.js` — thrust, drift, fuel, collisions
- `game/js/scanner.js` — the survey scan
- `game/js/cargo.js` — resources and score
- `game/js/discovery-log.js` — the expedition diary
- `game/js/starfield.js` — parallax stars and nebulae
- `game/js/render.js` — canvas drawing and the minimap
- `game/js/input.js` — keyboard and mouse
- `game/js/sound.js` — synthesized WebAudio blips
- `game/js/random.js` — the seeded RNG that fixes the map
- `main.ts` — the hand-in program (copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`)

## License

MIT — see [LICENSE](LICENSE).

Built for make.fun: https://make.fun/r/jjqnkn84
