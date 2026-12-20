// Screenshot staging behind ?shot=cover|cockpit|volcano|landing. Every
// scene is live gameplay (never the title menu): the real flight state is
// placed at a representative moment and the normal renderer draws it, so
// screenshots are real renders of the game's own code and repeatable.
// Cover: banked chase view, big gold ring ahead over the harbour city,
// fuel and hull gauges lit. Then cockpit final, volcano snowcap, and a
// sunset landing flare with the gear down.
import { RUNWAY } from './config.js';
import { newFlight, terrainHeight } from './world.js';

function aimAt(state, ring, backX, backZ, altOff) {
  state.x = ring[0] + backX;
  state.z = ring[1] + backZ;
  state.alt = ring[2] + altOff;
  state.heading = Math.atan2(ring[0] - state.x, -(ring[1] - state.z));
  state.airborne = true;
}

export function stageShot(name) {
  if (name === 'title') {
    // Start screen over live flight: banked toward a gold ring over the
    // harbour city, volcano and balloons behind, course cards lit.
    const state = newFlight(2);
    const ring = state.course.rings[2];
    state.ringIndex = 2;
    state.score = 2840;
    state.combo = 3;
    state.fuel = 68;
    state.hull = 92;
    state.timeLeft = 318;
    state.elapsed = 102;
    aimAt(state, ring, -430, 520, -30);
    state.heading -= 0.3;
    state.pitch = 0.08;
    state.bank = 0.32;
    state.speedKt = 168;
    state.throttle = 0.78;
    state.vsFpm = 640;
    return { state, screen: 'title', camera: 'chase', course: 2 };
  }
  if (name === 'cockpit') {
    const state = newFlight(0);
    state.ringIndex = state.course.rings.length;
    state.score = 4310;
    state.combo = 2;
    state.fuel = 41;
    state.hull = 94;
    state.message = 'Final approach: runway 36 ahead, ease the throttle.';
    state.messageTimer = 6;
    state.timeLeft = 96;
    state.elapsed = 204;
    state.x = RUNWAY.x + 40;
    state.z = RUNWAY.z + 1380;
    state.alt = 205;
    state.heading = -0.03;
    state.pitch = -0.06;
    state.bank = 0.04;
    state.speedKt = 102;
    state.throttle = 0.32;
    state.vsFpm = -480;
    state.airborne = true;
    return { state, screen: 'play', camera: 'cockpit', course: 0 };
  }
  if (name === 'volcano') {
    // Low chase run at the snowcap ring, pine valleys and river below,
    // hull already scraped once: the damage system is on show.
    const state = newFlight(1);
    const ring = state.course.rings[3];
    state.ringIndex = 3;
    state.score = 3650;
    state.combo = 4;
    state.comboTimer = 11;
    state.popup = 'RING 3  +1010   COMBO x4';
    state.popupTimer = 2.2;
    state.fuel = 57;
    state.hull = 82;
    state.message = 'Gusts off the snowcap - mind the hull.';
    state.messageTimer = 6;
    state.timeLeft = 214;
    state.elapsed = 146;
    // Hand-placed south-east of the peak so the lava crater, smoke plume
    // and the next ring all share one dramatic frame.
    state.x = 0;
    state.z = -900;
    state.alt = 730;
    state.heading = -0.58;
    state.airborne = true;
    void ring;
    state.pitch = 0.12;
    state.bank = -0.3;
    state.speedKt = 154;
    state.throttle = 0.72;
    state.vsFpm = 720;
    return { state, screen: 'play', camera: 'chase', course: 1 };
  }
  if (name === 'landing') {
    // Sunset flare over the threshold, gear down, fuel low after the
    // grand tour: terrain, runway and aircraft all dominate the frame.
    const state = newFlight(2);
    state.ringIndex = state.course.rings.length;
    state.score = 6840;
    state.combo = 5;
    state.fuel = 29;
    state.hull = 88;
    state.message = 'Flare gently - butter-smooth pays best.';
    state.messageTimer = 6;
    state.timeLeft = 74;
    state.elapsed = 346;
    state.x = RUNWAY.x + 26;
    state.z = RUNWAY.z + 1080;
    state.alt = 128;
    state.heading = -0.02;
    state.pitch = 0.1;
    state.bank = 0.07;
    state.speedKt = 94;
    state.throttle = 0.24;
    state.vsFpm = -360;
    state.airborne = true;
    return { state, screen: 'play', camera: 'chase', course: 2 };
  }
  if (name === 'win') {
    const state = newFlight(2);
    state.ringIndex = state.course.rings.length;
    state.score = 7920;
    state.combo = 5;
    state.fuel = 31;
    state.hull = 91;
    state.fuelBonus = 279;
    state.hullBonus = 637;
    state.elapsed = 346;
    state.timeLeft = 74;
    state.finished = 'win';
    state.landingGrade = 'Butter-smooth landing';
    state.x = RUNWAY.x;
    state.z = RUNWAY.z - 240;
    state.alt = terrainHeight(RUNWAY.x, RUNWAY.z) + 6;
    state.heading = 0;
    state.pitch = 0.02;
    state.bank = 0;
    state.speedKt = 38;
    state.throttle = 0.08;
    state.airborne = false;
    return { state, screen: 'end', camera: 'chase', course: 2 };
  }
  // Cover (default, also ?shot=cover and the old ?shot=ring): banked
  // chase view closing on a big gold ring over the lit harbour city,
  // sea and snowcap behind, combo popup, fuel and hull gauges lit.
  const state = newFlight(2);
  const ring = state.course.rings[2];
  state.ringIndex = 2;
  state.score = 2840;
  state.combo = 3;
  state.comboTimer = 12;
  state.popup = 'RING 2  +940   COMBO x3';
  state.popupTimer = 2.2;
  state.fuel = 68;
  state.hull = 92;
  state.message = 'Bank gently - the city spires are below you.';
  state.messageTimer = 6;
  state.timeLeft = 318;
  state.elapsed = 102;
  aimAt(state, ring, -330, 410, -24);
  state.pitch = 0.09;
  state.bank = 0.34;
  state.speedKt = 168;
  state.throttle = 0.78;
  state.vsFpm = 640;
  return { state, screen: 'play', camera: 'chase', course: 2 };
}
