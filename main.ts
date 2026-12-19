// AERION - Sky Courier: hand-in program (Node 22, standard library only).
//
// The game is a complete original flight game in game/: plain static files
// (index.html plus ES modules under game/src/, no library, no build step, no
// network request) that open in desktop Chrome. You take off from runway 36
// on a golden-hour island, thread a course of glowing courier rings over
// the harbour, the lit city, the pine valleys and the snowcap, then land
// back on the home runway before the light goes. Three courses (Harbour
// Dawn, Volcano Circuit, Golden Hour Grand Tour), chase and cockpit
// cameras with lit instruments, a huge altitude/speed/heading HUD, minimap,
// combo scoring, stall and gust physics, pause/restart and synthesised
// WebAudio engine and chime sounds. Keyboard (WASD/arrows, Shift/Ctrl
// throttle, Space brake, C camera, P pause, R restart, M mute) and mouse
// drag steering plus clickable menus.
//
// This program copies game/ and screenshots/ to the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json there with buildDossier from the vendored kit library,
// under the same caps the scorer uses. Serve locally with `node serve.ts`.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
