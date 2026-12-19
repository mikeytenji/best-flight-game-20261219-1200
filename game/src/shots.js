// Screenshot staging behind ?shot=title|ring|cockpit|win. Each scene puts
// the real flight state at a representative moment (runway at dawn, chasing
// a gold ring over the harbour city, cockpit on final approach, delivery
// complete) and lets the normal renderer draw it, so screenshots are real
// renders of the game's own code and the same every time.
import { RUNWAY } from './config.js';
import { newFlight, terrainHeight } from './world.js';

export function stageShot(name) {
  if (name === 'ring') {
    const state = newFlight(2);
    const ring = state.course.rings[2];
    state.ringIndex = 2;
    state.score = 2840;
    state.combo = 3;
    state.comboTimer = 12;
    state.popup = 'RING 2  +940   COMBO x3';
    state.popupTimer = 2.2;
    state.message = 'Bank gently - the city spires are below you.';
    state.messageTimer = 6;
    state.timeLeft = 318;
    state.elapsed = 102;
    // Approach ring 3 from the south-west, slightly below it, banked a touch.
    state.x = ring[0] - 620;
    state.z = ring[1] + 760;
    state.alt = ring[2] - 46;
    state.heading = Math.atan2(ring[0] - state.x, -(ring[1] - state.z));
    state.pitch = 0.1;
    state.bank = 0.24;
    state.speedKt = 168;
    state.throttle = 0.78;
    state.vsFpm = 640;
    state.airborne = true;
    return { state, screen: 'play', camera: 'chase', course: 2 };
  }
  if (name === 'cockpit') {
    const state = newFlight(0);
    state.ringIndex = state.course.rings.length;
    state.score = 4310;
    state.combo = 2;
    state.message = 'Final approach: runway 36 ahead, ease the throttle.';
    state.messageTimer = 6;
    state.timeLeft = 96;
    state.elapsed = 204;
    state.x = RUNWAY.x + 60;
    state.z = RUNWAY.z + 1680;
    state.alt = 235;
    state.heading = -0.035;
    state.pitch = -0.07;
    state.bank = 0.05;
    state.speedKt = 104;
    state.throttle = 0.34;
    state.vsFpm = -520;
    state.airborne = true;
    return { state, screen: 'play', camera: 'cockpit', course: 0 };
  }
  if (name === 'win') {
    const state = newFlight(2);
    state.ringIndex = state.course.rings.length;
    state.score = 6840;
    state.combo = 5;
    state.elapsed = 286;
    state.timeLeft = 134;
    state.finished = 'win';
    state.landingGrade = 'Butter-smooth landing';
    state.message = '';
    state.messageTimer = 0;
    state.x = RUNWAY.x;
    state.z = RUNWAY.z - 240;
    state.alt = terrainHeight(RUNWAY.x, RUNWAY.z) + 6;
    state.heading = 0;
    state.pitch = 0.02;
    state.bank = 0;
    state.speedKt = 38;
    state.throttle = 0.08;
    state.airborne = false;
    for (let i = 0; i < 60; i += 1) {
      state.particles.push({
        x: state.x + (Math.sin(i * 2.7) * 260),
        z: state.z - 120 + Math.cos(i * 1.9) * 220,
        y: state.alt + 40 + (i % 9) * 16,
        vx: 0, vz: 0, vy: 12, life: 2,
        color: ['rgba(255,211,77,0.95)', 'rgba(125,255,176,0.95)', 'rgba(255,140,180,0.95)'][i % 3],
        size: 9,
      });
    }
    return { state, screen: 'end', camera: 'chase', course: 2 };
  }
  // Title: on the runway at golden hour, engines idling, first ring ahead.
  const state = newFlight(0);
  state.throttle = 0.16;
  state.speedKt = 0;
  state.message = '';
  state.messageTimer = 0;
  return { state, screen: 'title', camera: 'chase', course: 0 };
}
