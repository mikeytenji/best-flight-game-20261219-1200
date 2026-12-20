// AERION - Sky Courier: game loop and screen state machine.
// Title (course select) -> flight (chase or cockpit camera) -> pause ->
// delivery complete / rough landing, with restart and best-score memory.
// The world, renderer, HUD, input and sound live in their own modules.
import { COURSES } from './config.js';
import { newFlight, stepFlight } from './world.js';
import { drawScene } from './render.js';
import { BUTTONS, drawCockpit, drawEnd, drawHud, drawPause, drawPlane, drawTitle } from './hud.js';
import { attachInput, mouse, readControls } from './input.js';
import {
  crashNoise, ensureAudio, fanfare, isMuted, ringChime, setEngine,
  stallWarble, thump, toggleMute,
} from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1600;
canvas.height = 900;
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let course = 0;
let state = newFlight(0);
let screen = 'title';
let camera = 'chase';
let best = Number(localStorage.getItem('aerion-best') || 0);
let stallBeepAt = 0;

if (shot) {
  const staged = stageShot(shot);
  state = staged.state;
  screen = staged.screen;
  camera = staged.camera;
  course = staged.course;
}

function announce(msg) {
  if (status) status.textContent = msg;
}

function startFlight(index) {
  course = index;
  state = newFlight(index);
  screen = 'play';
  camera = 'chase';
  ensureAudio();
  announce('Course ' + COURSES[index].name + '. Throttle up with Shift, rotate at 64 knots.');
}

function onKey(code) {
  ensureAudio();
  if (code === 'KeyM') {
    const muted = toggleMute();
    state.message = muted ? 'Sound muted (M)' : 'Sound on (M)';
    state.messageTimer = 2.5;
    return;
  }
  if (screen === 'title') {
    if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3') {
      course = Number(code.slice(-1)) - 1;
      state = newFlight(course);
    } else if (code === 'ArrowUp' || code === 'KeyW') {
      course = (course + COURSES.length - 1) % COURSES.length;
      state = newFlight(course);
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      course = (course + 1) % COURSES.length;
      state = newFlight(course);
    } else if (code === 'Enter' || code === 'Space') {
      startFlight(course);
    }
    return;
  }
  if (code === 'KeyC' && screen === 'play') {
    camera = camera === 'chase' ? 'cockpit' : 'chase';
    state.message = camera === 'cockpit' ? 'Cockpit camera' : 'Chase camera';
    state.messageTimer = 2;
  } else if ((code === 'KeyP' || code === 'Escape') && (screen === 'play' || screen === 'pause')) {
    screen = screen === 'play' ? 'pause' : 'play';
  } else if (code === 'Enter' && screen === 'pause') {
    screen = 'play';
  } else if (code === 'KeyR' && screen !== 'title') {
    startFlight(course);
  } else if (code === 'Enter' && screen === 'end') {
    startFlight(course);
  } else if (code === 'KeyT' && screen === 'end') {
    screen = 'title';
    state = newFlight(course);
  }
}

attachInput(canvas, onKey);

function handleClick() {
  if (!mouse.clicked) return;
  const { x, y } = mouse.clicked;
  mouse.clicked = null;
  ensureAudio();
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.action === 'course') startFlight(b.index);
      if (b.action === 'again') startFlight(course);
      return;
    }
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = now / 1000;
  handleClick();

  if (screen === 'play' && !shot) {
    const event = stepFlight(state, readControls(), dt);
    if (event === 'ring') ringChime(state.combo);
    if (event === 'win') {
      thump();
      fanfare();
      screen = 'end';
      if (state.score > best) {
        best = state.score;
        localStorage.setItem('aerion-best', String(best));
      }
      announce('Delivery complete. Score ' + state.score);
    }
    if (event === 'crash' || event === 'timeout') {
      crashNoise();
      screen = 'end';
      announce(event === 'crash' ? 'Rough landing.' : 'Out of time.');
    }
    if (state.airborne && state.speedKt < 58 && now > stallBeepAt) {
      stallWarble();
      stallBeepAt = now + 900;
    }
  }
  setEngine(state.throttle, state.speedKt, screen === 'play' && !isMuted());

  drawScene(ctx, state, time);
  if (camera === 'cockpit' && screen !== 'title') {
    drawCockpit(ctx, state, time);
  } else {
    drawPlane(ctx, state, time);
  }
  if (screen === 'title') {
    drawTitle(ctx, state, course, time);
  } else if (screen === 'end') {
    // End screen stands alone: no HUD clutter behind the results card.
    drawEnd(ctx, state, best);
  } else {
    drawHud(ctx, state, camera);
    if (screen === 'pause') drawPause(ctx);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
