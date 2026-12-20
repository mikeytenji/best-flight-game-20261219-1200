// World model: deterministic island terrain, city, forest, harbour and the
// flight physics. No assets and no randomness at runtime beyond a seeded
// generator, so every screenshot and every flight sees the same island.
import { COURSES, ISLAND_RADIUS, PLANE, RUNWAY } from './config.js';

export function seeded(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const PEAKS = [
  { x: -1250, z: -1750, h: 640, r: 1500 },
  { x: 350, z: -2650, h: 520, r: 1250 },
  { x: -2350, z: -350, h: 380, r: 1100 },
  { x: 2050, z: -2050, h: 300, r: 1000 },
  { x: -300, z: 350, h: 150, r: 1600 },
];

export function terrainHeight(x, z) {
  const d = Math.hypot(x, z) / ISLAND_RADIUS;
  if (d > 1.12) return -40;
  let h = 26 * Math.max(0, 1 - d * d);
  for (const p of PEAKS) {
    const pd = Math.hypot(x - p.x, z - p.z) / p.r;
    if (pd < 1) h += p.h * Math.pow(1 - pd, 1.7);
  }
  h += 14 * Math.sin(x * 0.0016 + z * 0.0011) + 9 * Math.sin(x * 0.004 - z * 0.0027);
  // Flatten the airfield plateau and the city shelf so buildings sit level.
  const rw = Math.hypot(x - RUNWAY.x, z - RUNWAY.z);
  if (rw < 1050) h = h * Math.min(1, Math.max(0, (rw - 620) / 430)) + 18;
  const city = Math.hypot(x - 1750, z + 350);
  if (city < 1050) h = Math.min(h, 34 + 40 * Math.max(0, (city - 650) / 400));
  if (d > 0.96) h = Math.min(h, 8 - (d - 0.96) * 260);
  return h;
}

export function zoneAt(x, z) {
  const d = Math.hypot(x, z) / ISLAND_RADIUS;
  const h = terrainHeight(x, z);
  if (d > 1.0 || h < 2) return 'sea';
  if (h < 14) return 'beach';
  if (Math.hypot(x - 1750, z + 350) < 820) return 'city';
  if (Math.hypot(x - RUNWAY.x, z - RUNWAY.z) < 700) return 'airfield';
  if (h > 430) return 'snow';
  if (h > 250) return 'rock';
  const field = Math.sin(x * 0.0011) * Math.cos(z * 0.0013);
  if (field > 0.45 && h < 130) return 'fields';
  if (field < -0.55 && h < 170) return 'meadow';
  return 'forest';
}

function buildScenery() {
  const rnd = seeded(20261219);
  const buildings = [];
  for (let gx = -6; gx <= 6; gx += 1) {
    for (let gz = -6; gz <= 6; gz += 1) {
      const x = 1750 + gx * 128 + (rnd() - 0.5) * 36;
      const z = -350 + gz * 128 + (rnd() - 0.5) * 36;
      if (Math.hypot(x - 1750, z + 350) > 780) continue;
      if (rnd() < 0.16) continue;
      const tall = Math.max(0, 1 - Math.hypot(gx, gz) / 7);
      buildings.push({
        x, z, w: 62 + rnd() * 42, d: 62 + rnd() * 42,
        h: 55 + rnd() * 130 + tall * 230,
        tone: rnd(), lit: 0.35 + rnd() * 0.6,
      });
    }
  }
  const trees = [];
  for (let i = 0; i < 900; i += 1) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * ISLAND_RADIUS * 0.94;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const zone = zoneAt(x, z);
    if (zone !== 'forest' && zone !== 'meadow') continue;
    trees.push({ x, z, s: 0.7 + rnd() * 0.9, tone: rnd() });
  }
  const boats = [];
  for (let i = 0; i < 26; i += 1) {
    const a = rnd() * Math.PI * 2;
    const r = ISLAND_RADIUS * (1.08 + rnd() * 0.55);
    boats.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, a: rnd() * Math.PI * 2, s: 0.7 + rnd() });
  }
  const clouds = [];
  for (let i = 0; i < 70; i += 1) {
    clouds.push({
      x: (rnd() - 0.5) * 15000, z: (rnd() - 0.5) * 15000,
      y: 780 + rnd() * 650, s: 260 + rnd() * 520, tone: rnd(),
    });
  }
  return { buildings, trees, boats, clouds };
}

export const SCENERY = buildScenery();

export function newFlight(courseIndex) {
  const course = COURSES[courseIndex];
  return {
    courseIndex,
    course,
    x: RUNWAY.x,
    z: RUNWAY.z + RUNWAY.length / 2 - 160,
    alt: terrainHeight(RUNWAY.x, RUNWAY.z) + 6,
    heading: 0,
    pitch: 0,
    bank: 0,
    speedKt: 0,
    throttle: 0,
    vsFpm: 0,
    airborne: false,
    ringIndex: 0,
    score: 0,
    combo: 0,
    comboTimer: 0,
    timeLeft: course.timeLimit,
    elapsed: 0,
    message: 'Throttle up with Shift, rotate at 64 kt',
    messageTimer: 6,
    popup: '',
    popupTimer: 0,
    particles: [],
    trail: [],
    gustPhase: 0,
    finished: '',
    takeoffGrace: 0,
    landingGrade: '',
    fuel: 100,
    fuelMax: 100,
    hull: 100,
    engineOut: false,
    lowFuelWarned: false,
    scrapeTimer: 0,
    fuelBonus: 0,
    hullBonus: 0,
  };
}

// Fuel burns with the square of throttle: full power drains the tank in
// about three and a half minutes, an efficient cruise sips. Running dry
// kills the engine and turns the sortie into a glide for the runway.
export function burnFuel(state, dt) {
  if (state.finished) return;
  const burn = dt * (0.05 + 0.42 * state.throttle * state.throttle);
  state.fuel = Math.max(0, state.fuel - burn);
  if (state.fuel <= 22 && !state.lowFuelWarned && state.fuel > 0) {
    state.lowFuelWarned = true;
    state.message = 'LOW FUEL - ease the throttle, plan the landing.';
    state.messageTimer = 6;
  }
  if (state.fuel <= 0 && !state.engineOut) {
    state.engineOut = true;
    state.throttle = 0;
    state.message = 'ENGINE OUT - glide her home, nose down for speed.';
    state.messageTimer = 7;
  }
}

// Hull damage from hard touchdowns, scrapes and stall impacts. At zero
// the airframe gives up; surviving damage costs score at delivery.
export function applyHullDamage(state, amount, reason) {
  if (amount <= 0 || state.finished) return false;
  state.hull = Math.max(0, state.hull - amount);
  state.message = reason + '  HULL ' + Math.round(state.hull) + '%';
  state.messageTimer = 5;
  spawnParticles(state, 26, 'rgba(255,150,80,0.95)', 130);
  if (state.hull <= 0) {
    state.finished = 'crash';
    state.landingGrade = 'Hull failure - the post is soggy';
    spawnParticles(state, 90, 'rgba(255,110,60,0.95)', 300);
    return true;
  }
  return false;
}

export function nextRing(state) {
  if (state.ringIndex >= state.course.rings.length) return null;
  const r = state.course.rings[state.ringIndex];
  return { x: r[0], z: r[1], y: r[2], radius: state.course.ringRadius };
}

export function headingDeg(state) {
  const deg = Math.round((state.heading * 180) / Math.PI) % 360;
  return (deg + 360) % 360;
}

function spawnParticles(state, n, color, spread) {
  for (let i = 0; i < n; i += 1) {
    state.particles.push({
      x: state.x + (Math.random() - 0.5) * spread,
      z: state.z + (Math.random() - 0.5) * spread,
      y: state.alt + (Math.random() - 0.5) * spread * 0.5,
      vx: (Math.random() - 0.5) * 60, vz: (Math.random() - 0.5) * 60,
      vy: 20 + Math.random() * 70, life: 1.4 + Math.random(), color,
      size: 5 + Math.random() * 11,
    });
  }
}

// Advance the flight. input: {pitch, bank, throttle, brake} each -1..1/bool.
// Returns an event string: '', 'ring', 'win', 'crash', 'timeout'.
export function stepFlight(state, input, dt) {
  if (state.finished) return '';
  state.elapsed += dt;
  state.takeoffGrace = Math.max(0, state.takeoffGrace - dt);
  state.timeLeft -= dt;
  state.messageTimer = Math.max(0, state.messageTimer - dt);
  state.popupTimer = Math.max(0, state.popupTimer - dt);
  state.comboTimer = Math.max(0, state.comboTimer - dt);
  if (state.comboTimer === 0) state.combo = 0;
  if (state.timeLeft <= 0) {
    state.finished = 'timeout';
    return 'timeout';
  }

  burnFuel(state, dt);
  state.throttle = state.engineOut ? 0
    : Math.min(1, Math.max(0, state.throttle + input.throttle * dt * 0.55));
  const targetPitch = input.pitch * PLANE.maxPitch;
  const targetBank = input.bank * PLANE.maxBank;
  state.pitch += (targetPitch - state.pitch) * Math.min(1, dt * 3.2);
  state.bank += (targetBank - state.bank) * Math.min(1, dt * 3.6);

  const stalled = state.airborne && state.speedKt < PLANE.stallKt;
  if (stalled) state.pitch = Math.max(-0.5, state.pitch - dt * 0.7);

  const thrustKt = state.engineOut ? 0 : state.throttle * PLANE.maxSpeedKt;
  const drag = 26 + Math.abs(state.pitch) * 30 + Math.abs(state.bank) * 16 + (input.brake ? 85 : 0);
  const gravityKt = -Math.sin(state.pitch) * 34;
  state.speedKt += ((thrustKt - state.speedKt) * 0.22 + gravityKt - (state.speedKt > 4 ? drag * 0.12 : 0)) * dt * 2.2;
  if (!state.airborne && state.throttle < 0.08) state.speedKt = Math.max(0, state.speedKt - dt * 22);
  state.speedKt = Math.min(265, Math.max(0, state.speedKt));

  if (state.airborne) {
    state.heading += Math.sin(state.bank) * dt * (0.32 + state.speedKt / 420);
  }
  state.gustPhase += dt;
  const gust = state.course.wind * Math.sin(state.gustPhase * 0.7) * (state.airborne ? 1 : 0);

  const unitsPerSec = state.speedKt * 0.85;
  state.x += (Math.sin(state.heading) * unitsPerSec + gust) * dt;
  state.z += -Math.cos(state.heading) * unitsPerSec * dt;

  const ground = terrainHeight(state.x, state.z);
  if (!state.airborne) {
    state.alt = ground + 6;
    state.vsFpm = 0;
    if (state.speedKt >= PLANE.rotateKt && state.pitch > 0.1) {
      state.airborne = true;
      state.vsFpm = 320;
      state.takeoffGrace = 1.4;
      state.message = 'Airborne. Chase the gold ring.';
      state.messageTimer = 4;
    }
  } else {
    const climb = Math.sin(state.pitch) * unitsPerSec * 1.55 - (stalled ? 55 : 0);
    state.alt += climb * dt;
    state.vsFpm = climb * 11.5;
    if (state.alt * 3 > PLANE.ceilingFt) state.alt = PLANE.ceilingFt / 3;
  }

  // Twin wingtip contrails, brighter in a hard bank.
  if (state.airborne && state.speedKt > 80 && Math.random() < 0.85) {
    const px = Math.cos(state.heading);
    const pz = Math.sin(state.heading);
    for (const side of [-1, 1]) {
      state.particles.push({
        x: state.x + px * side * 46, z: state.z + pz * side * 46, y: state.alt - 4,
        vx: 0, vz: 0, vy: -3, life: 1.25,
        color: Math.abs(state.bank) > 0.45
          ? 'rgba(255,250,235,0.8)' : 'rgba(255,244,220,0.5)', size: 7,
      });
    }
  }
  // Scraping rooftops, pines or a ridge at speed tears the hull.
  state.scrapeTimer = Math.max(0, state.scrapeTimer - dt);
  if (state.airborne && state.takeoffGrace <= 0 && state.scrapeTimer <= 0
    && state.alt < ground + 16 && state.speedKt > 72 && state.vsFpm > -260
    && Math.hypot(state.x - RUNWAY.x, state.z - RUNWAY.z) > 900) {
    state.scrapeTimer = 0.9;
    if (applyHullDamage(state, 9, 'SCRAPE! Climb - you are tearing the hull.')) {
      return 'crash';
    }
    state.alt = ground + 20;
  }
  for (const p of state.particles) {
    p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0).slice(-260);

  // Ring capture: fly through the glowing hoop.
  const ring = nextRing(state);
  if (ring && state.airborne) {
    const dist = Math.hypot(state.x - ring.x, state.z - ring.z, state.alt - ring.y);
    if (dist < ring.radius * 0.92) {
      const accuracy = Math.max(0, 1 - dist / ring.radius);
      state.combo = state.comboTimer > 0 ? state.combo + 1 : 1;
      state.comboTimer = 16;
      const points = Math.round(400 + accuracy * 600 + (state.combo - 1) * 150);
      state.score += points;
      state.ringIndex += 1;
      state.popup = 'RING ' + state.ringIndex + '  +' + points + (state.combo > 1 ? '   COMBO x' + state.combo : '');
      state.popupTimer = 2.4;
      spawnParticles(state, 42, 'rgba(255,205,80,0.95)', ring.radius * 1.1);
      if (state.ringIndex >= state.course.rings.length) {
        state.message = 'All rings clear. Land on the home runway.';
        state.messageTimer = 7;
      }
      return 'ring';
    }
  }

  // Ground contact.
  if (state.airborne && state.takeoffGrace <= 0 && state.alt <= ground + 6.5 && state.vsFpm < 60) {
    const onRunway = Math.abs(state.x - RUNWAY.x) < RUNWAY.width * 1.2
      && Math.abs(state.z - RUNWAY.z) < RUNWAY.length / 2 + 60;
    const aligned = Math.abs(((headingDeg(state) + 180) % 360) - 180) < 28
      || Math.abs(headingDeg(state) - 180) < 28;
    const gentle = state.vsFpm > -950 && state.speedKt < 128 && Math.abs(state.bank) < 0.42;
    // A survivable but sloppy arrival: hull damage instead of instant loss.
    const survivable = state.vsFpm > -1650 && state.speedKt < 158
      && Math.abs(state.bank) < 0.68;
    const touchdownDamage = Math.round(
      Math.max(0, (-state.vsFpm - 620) / 34)
      + Math.max(0, state.speedKt - 104) * 0.55
      + Math.max(0, Math.abs(state.bank) - 0.3) * 46
      + (stalled ? 16 : 0));
    if (onRunway && aligned && (gentle || survivable)
      && state.ringIndex >= state.course.rings.length) {
      if (!gentle && applyHullDamage(state, touchdownDamage,
        stalled ? 'STALL IMPACT on the runway!' : 'HARD TOUCHDOWN!')) {
        return 'crash';
      }
      state.airborne = false;
      state.alt = ground + 6;
      const soft = state.vsFpm > -420 && state.speedKt < 98;
      state.landingGrade = soft ? 'Butter-smooth landing'
        : gentle ? 'Firm but safe landing' : 'Hard landing, hull bent';
      state.score += soft ? 1500 : gentle ? 900 : 450;
      state.score += Math.round(Math.max(0, state.timeLeft) * 6);
      state.fuelBonus = Math.round(state.fuel * 9);
      state.hullBonus = Math.round(state.hull * 7);
      state.score += state.fuelBonus + state.hullBonus;
      state.finished = 'win';
      spawnParticles(state, 70, 'rgba(140,255,190,0.95)', 220);
      return 'win';
    }
    if (onRunway && aligned && (gentle || survivable)) {
      if (!gentle && applyHullDamage(state, touchdownDamage, 'HARD TOUCHDOWN!')) {
        return 'crash';
      }
      state.airborne = false;
      state.alt = ground + 6;
      if (gentle) {
        state.message = 'Touchdown. Rings still remain - take off again.';
        state.messageTimer = 5;
      }
      return '';
    }
    if (!onRunway && survivable && state.speedKt < 118 && !stalled
      && ground > 2 && Math.abs(state.bank) < 0.5) {
      // A rough field landing: heavy hull damage, but you can take off
      // again if the airframe holds together.
      if (applyHullDamage(state, 26 + touchdownDamage, 'FIELD LANDING - hull torn!')) {
        return 'crash';
      }
      state.airborne = false;
      state.alt = ground + 6;
      state.speedKt = Math.min(state.speedKt, 40);
      return '';
    }
    state.hull = 0;
    state.finished = 'crash';
    spawnParticles(state, 80, 'rgba(255,130,70,0.95)', 260);
    return 'crash';
  }
  if (state.airborne && state.alt < 4 && terrainHeight(state.x, state.z) < 2) {
    state.finished = 'crash';
    return 'crash';
  }
  return '';
}
