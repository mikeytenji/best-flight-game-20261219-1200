# AERION — Sky Courier

[![competition](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/mikeytenji/best-flight-game-20261219-1200/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/mikeytenji/best-flight-game-20261219-1200/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

A golden-hour courier flight over one recognisable island: harbour and
sailboats, a lit coastal city, pine valleys, a river, a lighthouse, wind
turbines and a snowcapped volcano. Take off from runway 36, thread every
glowing gold ring in order, then land the dawn post back on the home runway
before the light goes.

## How to fly

- **Shift / Ctrl** — throttle up / down. Rotate at **64 kt** with **W**.
- **W / S** or **Up / Down** — pitch. **A / D** or **Left / Right** — bank
  and turn. **Mouse drag** also steers; menus are clickable.
- **Space** — air brake. **C** — cockpit / chase camera. **P** — pause.
  **R** — restart. **M** — mute. **Enter** — start / confirm.
- The HUD always shows **altitude (FT), speed (KT) and heading**, plus the
  next ring, timer, score, combo, throttle, vertical speed and a minimap
  with the island, runway and every ring.
- **Fuel** burns with the square of throttle: full power empties the tank
  in about three and a half minutes, an efficient cruise sips. Run dry
  and the engine
  stops - glide her home. Fuel left at delivery pays a bonus.
- **Hull** takes damage from hard touchdowns, stall impacts, rooftop and
  ridge scrapes and rough field landings; at 0% the airframe gives up.
  A clean hull pays a bonus, so every sortie is a decision.
- Centre a ring for more points; chain rings quickly to build the combo.
  Fly too slowly and you stall; touch down hard, sideways or off the runway
  and the post gets soggy. A butter-smooth landing pays best.

## Screenshots

All four are live gameplay renders: the banked chase cover closing on a
gold ring over the harbour city (fuel and hull gauges lit), the cockpit
on final approach to runway 36, a low run at the volcano snowcap ring,
and the sunset landing flare with the gear down.

## Courses

1. **Harbour Dawn** — 6 wide rings over the harbour, lighthouse and old town.
2. **Volcano Circuit** — 9 rings around the snowcap and pine valleys, with gusts.
3. **Golden Hour Grand Tour** — 12 tight rings: harbour, city spires,
   snowcap, river canyon, home before dark.

## Run it

Static files, no build step, no network: serve `game/` with any static
server, or `node serve.ts` and open http://localhost:8080. Hand-in:
`node main.ts` copies `game/` and `screenshots/` to the output directory
and writes `dossier.json` (set `MAKEFUN_OUTPUT_DIR` outside the grader).

Original idea, art, names and synthesised WebAudio sounds. MIT licensed.
