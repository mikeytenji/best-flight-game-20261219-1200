// Aircraft, cockpit, HUD and screens. The chase view shows the AERION
// courier plane large in frame (swept wings, twin glow engines, canopy,
// nav lights, tail stripe); the cockpit view shows a lit instrument panel
// with attitude indicator, airspeed and altimeter gauges, a compass tape,
// engine screens and a moving yoke. HUD readouts are deliberately huge:
// altitude, speed and heading must read at a glance in any screenshot.
import { CONTROLS, COURSES, RUNWAY } from './config.js';
import { headingDeg, nextRing } from './world.js';
import { ringScreenPos } from './render.js';

const W = 1600;
const H = 900;
export const BUTTONS = [];

function panel(ctx, x, y, w, h, alpha) {
  ctx.fillStyle = 'rgba(8,13,30,' + (alpha === undefined ? 0.6 : alpha) + ')';
  ctx.strokeStyle = 'rgba(140,220,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
  // Gold top accent: every instrument card reads as one designed set.
  ctx.fillStyle = 'rgba(255,195,80,0.9)';
  ctx.beginPath();
  ctx.roundRect(x + 14, y, w - 28, 4, 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.fillStyle = color || '#ffffff';
  ctx.font = (weight || 800) + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

export function drawPlane(ctx, state, time) {
  // Rear chase view: nose small and far at centre, wings spread wide, tail
  // and twin engines nearest the camera at the bottom of the frame.
  const cx = W / 2;
  const cy = 696 - state.pitch * 120 + Math.sin(time * 2.1) * 4;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.bank * 0.78);
  ctx.scale(1.1, 1.1);
  ctx.fillStyle = 'rgba(20,16,40,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 122, 270, 28, 0, 0, Math.PI * 2); ctx.fill();
  // Wingtip contrails streaming toward the camera: speed you can see.
  if (state.airborne && state.speedKt > 90) {
    for (const side of [-1, 1]) {
      const trail = ctx.createLinearGradient(side * 360, -16, side * 470, 210);
      trail.addColorStop(0, 'rgba(255,244,225,0.75)');
      trail.addColorStop(1, 'rgba(255,244,225,0)');
      ctx.fillStyle = trail;
      ctx.beginPath();
      ctx.moveTo(side * 352, -26);
      ctx.lineTo(side * 372, -2);
      ctx.lineTo(side * 500, 226);
      ctx.lineTo(side * 428, 226);
      ctx.closePath(); ctx.fill();
    }
  }
  // Swept wings with golden-hour top light.
  for (const side of [-1, 1]) {
    const grad = ctx.createLinearGradient(0, -10, side * 350, 70);
    grad.addColorStop(0, '#f4f7fd');
    grad.addColorStop(0.55, '#bcc9e6');
    grad.addColorStop(1, '#5d74a8');
    ctx.fillStyle = grad;
    // Dihedral wing: root low, tip raised, swept leading edge.
    ctx.beginPath();
    ctx.moveTo(side * 30, 2);
    ctx.lineTo(side * 352, -34);
    ctx.lineTo(side * 366, -8);
    ctx.lineTo(side * 314, 34);
    ctx.lineTo(side * 44, 48);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,42,78,0.65)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Coral / teal tip cap with an upturned winglet.
    ctx.fillStyle = side < 0 ? '#e8486b' : '#18b8a6';
    ctx.beginPath();
    ctx.moveTo(side * 264, -22); ctx.lineTo(side * 352, -34);
    ctx.lineTo(side * 366, -8); ctx.lineTo(side * 272, 16);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(side * 352, -34); ctx.lineTo(side * 366, -8);
    ctx.lineTo(side * 382, -44); ctx.lineTo(side * 362, -52);
    ctx.closePath(); ctx.fill();
    // Aileron hinge and flap split lines, panel rivets along the spar.
    ctx.strokeStyle = 'rgba(30,42,78,0.5)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(side * 96, 22); ctx.lineTo(side * 314, -2);
    ctx.moveTo(side * 190, 30); ctx.lineTo(side * 196, 8);
    ctx.moveTo(side * 268, 18); ctx.lineTo(side * 272, -4);
    ctx.stroke();
    // Courier lettering across each wing, readable in any screenshot.
    ctx.save();
    ctx.translate(side * 196, 2);
    ctx.rotate(side * -0.1);
    ctx.fillStyle = 'rgba(28,44,92,0.88)';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(side < 0 ? 'SKY POST' : 'AERION', 0, 10);
    ctx.restore();
    ctx.fillStyle = 'rgba(30,42,78,0.45)';
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.arc(side * (84 + i * 36), 8 - i * 4.6, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Engine nacelle under each wing, glow exhaust toward camera.
    ctx.fillStyle = '#2c3a5e';
    ctx.beginPath(); ctx.ellipse(side * 138, 44, 29, 36, side * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#141e38';
    ctx.beginPath(); ctx.ellipse(side * 138, 68, 20, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(190,225,255,0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(side * 138, 68, 20, 16, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,190,120,0.9)';
    ctx.beginPath(); ctx.ellipse(side * 124, 22, 7, 20, side * 0.14, 0, Math.PI * 2); ctx.fill();
    const glow = ctx.createRadialGradient(side * 138, 80, 2, side * 138, 94, 46 + state.throttle * 38);
    glow.addColorStop(0, 'rgba(170,238,255,0.95)');
    glow.addColorStop(0.4, 'rgba(70,170,255,0.5)');
    glow.addColorStop(1, 'rgba(70,170,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.ellipse(side * 138, 94, 23, 42 + state.throttle * 32, 0, 0, Math.PI * 2); ctx.fill();
    const blink = Math.sin(time * 6) > 0.55 ? 1 : 0.35;
    const navGlow = ctx.createRadialGradient(side * 366, -20, 2, side * 366, -20, 34);
    navGlow.addColorStop(0, side < 0
      ? 'rgba(255,70,70,' + blink + ')' : 'rgba(70,255,150,' + blink + ')');
    navGlow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = navGlow;
    ctx.beginPath(); ctx.arc(side * 366, -20, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = side < 0 ? 'rgba(255,60,60,' + blink + ')' : 'rgba(60,255,140,' + blink + ')';
    ctx.beginPath(); ctx.arc(side * 366, -20, 9, 0, Math.PI * 2); ctx.fill();
    // Landing gear drops on approach: leg, strut and wheel per side.
    if (state.alt < 280 && state.speedKt < 150) {
      ctx.strokeStyle = '#39466e';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(side * 92, 52); ctx.lineTo(side * 104, 118);
      ctx.stroke();
      ctx.fillStyle = '#141a2e';
      ctx.beginPath(); ctx.ellipse(side * 106, 132, 17, 23, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#aebedd';
      ctx.beginPath(); ctx.arc(side * 106, 132, 7, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Horizontal tailplane nearest the camera.
  ctx.fillStyle = '#cdd9f0';
  ctx.beginPath();
  ctx.moveTo(-128, 84); ctx.lineTo(128, 84); ctx.lineTo(94, 112); ctx.lineTo(-94, 112);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,42,78,0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Fuselage: narrow nose far away, wide tail close to camera.
  const body = ctx.createLinearGradient(-66, 0, 66, 0);
  body.addColorStop(0, '#7e93c2');
  body.addColorStop(0.32, '#ffffff');
  body.addColorStop(0.62, '#dbe5f7');
  body.addColorStop(1, '#637cae');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.bezierCurveTo(30, -104, 44, -58, 52, -6);
  ctx.bezierCurveTo(60, 48, 52, 96, 24, 116);
  ctx.lineTo(-24, 116);
  ctx.bezierCurveTo(-52, 96, -60, 48, -52, -6);
  ctx.bezierCurveTo(-44, -58, -30, -104, 0, -118);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,42,78,0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Coral courier stripe along the spine.
  ctx.fillStyle = '#ff6b4a';
  ctx.beginPath();
  ctx.moveTo(-8, -104); ctx.lineTo(8, -104); ctx.lineTo(15, 108); ctx.lineTo(-15, 108);
  ctx.closePath(); ctx.fill();
  // Canopy glass near the nose, sky reflection.
  const glass = ctx.createLinearGradient(-26, -118, 26, -40);
  glass.addColorStop(0, '#c4ecff');
  glass.addColorStop(0.45, '#2d6fa8');
  glass.addColorStop(1, '#12294f');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.bezierCurveTo(24, -108, 30, -74, 24, -42);
  ctx.lineTo(-24, -42);
  ctx.bezierCurveTo(-30, -74, -24, -108, 0, -118);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath(); ctx.ellipse(-10, -92, 6, 18, 0.35, 0, Math.PI * 2); ctx.fill();
  // Lit passenger windows down both sides.
  ctx.fillStyle = 'rgba(255,220,150,0.95)';
  for (let i = 0; i < 5; i += 1) {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * (38 + i * 2.4), -22 + i * 27, 6, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Belly shading, cargo door outline and a white strobe on the spine.
  ctx.fillStyle = 'rgba(70,92,140,0.35)';
  ctx.beginPath();
  ctx.moveTo(-40, 62); ctx.lineTo(40, 62); ctx.lineTo(24, 116); ctx.lineTo(-24, 116);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,42,78,0.45)';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.roundRect(-34, 58, 68, 44, 10); ctx.stroke();
  if (Math.sin(time * 7.3) > 0.82) {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath(); ctx.arc(0, -6, 8, 0, Math.PI * 2); ctx.fill();
  }
  // Vertical fin rising from the rear fuselage, sun emblem.
  ctx.fillStyle = '#24335e';
  ctx.beginPath();
  ctx.moveTo(-7, 104); ctx.lineTo(7, 104); ctx.lineTo(20, 6); ctx.lineTo(3, -26); ctx.lineTo(-17, 34);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,255,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.arc(1, 34, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff6b4a';
  ctx.beginPath(); ctx.arc(1, 34, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function gauge(ctx, x, y, r, label, valueText, frac, color) {
  ctx.fillStyle = '#0b1226';
  ctx.strokeStyle = 'rgba(140,220,255,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  for (let i = 0; i <= 10; i += 1) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    ctx.strokeStyle = i % 5 === 0 ? '#ffffff' : 'rgba(255,255,255,0.45)';
    ctx.lineWidth = i % 5 === 0 ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 13), y + Math.sin(a) * (r - 13));
    ctx.lineTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4));
    ctx.stroke();
  }
  const a = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a) * (r - 18), y + Math.sin(a) * (r - 18));
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
  text(ctx, label, x, y + r * 0.52, 19, '#9fd8ff', 'center', 800);
  text(ctx, valueText, x, y + r * 0.82, 27, '#ffffff', 'center', 900);
}

export function drawCockpit(ctx, state, time) {
  // Window pillars and glareshield.
  ctx.fillStyle = '#141c33';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(210, 0); ctx.lineTo(330, 560); ctx.lineTo(0, 900);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(W, 0); ctx.lineTo(W - 210, 0); ctx.lineTo(W - 330, 560); ctx.lineTo(W, 900);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(0, 0, W, 54);
  // Nose cone low centre.
  const nose = ctx.createLinearGradient(0, 470, 0, 640);
  nose.addColorStop(0, '#ffffff');
  nose.addColorStop(1, '#8fa5cc');
  ctx.fillStyle = nose;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 120, 640);
  ctx.quadraticCurveTo(W / 2, 452, W / 2 + 120, 640);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff6b4a';
  ctx.beginPath();
  ctx.moveTo(W / 2 - 18, 640);
  ctx.quadraticCurveTo(W / 2, 470, W / 2 + 18, 640);
  ctx.closePath(); ctx.fill();
  // Instrument panel.
  const panelGrad = ctx.createLinearGradient(0, 590, 0, H);
  panelGrad.addColorStop(0, '#232f52');
  panelGrad.addColorStop(1, '#0c1429');
  ctx.fillStyle = panelGrad;
  ctx.beginPath();
  ctx.moveTo(120, H); ctx.lineTo(210, 618); ctx.quadraticCurveTo(W / 2, 556, W - 210, 618);
  ctx.lineTo(W - 120, H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,255,0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Warning-light row along the glareshield, all lit and labelled.
  const lamps = [
    ['GEAR', state.alt < 280 ? '#7dffb0' : '#3a4a72'],
    ['FUEL', state.fuel <= 22 ? '#ff5d5d' : '#7dffb0'],
    ['HULL', state.hull <= 35 ? '#ff5d5d' : '#7dffb0'],
    ['RING', '#ffd34d'],
    ['POST', '#7dd8ff'],
  ];
  lamps.forEach(([label, col], i) => {
    const lx = W / 2 - 264 + i * 132;
    ctx.fillStyle = 'rgba(8,13,30,0.85)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(lx - 52, 600, 104, 34, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(lx - 32, 617, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, label, lx + 14, 625, 19, '#ffffff', 'center', 900);
  });
  // Glass reflection sweeping the windscreen.
  const glassSheen = ctx.createLinearGradient(300, 60, 1050, 560);
  glassSheen.addColorStop(0, 'rgba(255,255,255,0)');
  glassSheen.addColorStop(0.42, 'rgba(255,240,220,0.13)');
  glassSheen.addColorStop(0.55, 'rgba(255,255,255,0)');
  ctx.fillStyle = glassSheen;
  ctx.beginPath();
  ctx.moveTo(210, 54); ctx.lineTo(W - 210, 54); ctx.lineTo(W - 330, 560); ctx.lineTo(330, 560);
  ctx.closePath(); ctx.fill();
  // Attitude indicator (centre).
  const ax = W / 2;
  const ay = 742;
  const ar = 104;
  ctx.save();
  ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.clip();
  ctx.translate(ax, ay);
  ctx.rotate(-state.bank * 0.85);
  const pitchPx = state.pitch * 150;
  ctx.fillStyle = '#2d7fc4';
  ctx.fillRect(-ar - 30, -ar - 30 + pitchPx, (ar + 30) * 2, ar + 30);
  ctx.fillStyle = '#8a5a34';
  ctx.fillRect(-ar - 30, pitchPx, (ar + 30) * 2, ar + 40);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-ar - 30, pitchPx - 2, (ar + 30) * 2, 4);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  for (const off of [-52, -26, 26, 52]) {
    ctx.beginPath();
    ctx.moveTo(-34, pitchPx + off);
    ctx.lineTo(34, pitchPx + off);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(140,220,255,0.9)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffd34d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(ax - 62, ay); ctx.lineTo(ax - 18, ay); ctx.lineTo(ax, ay + 14);
  ctx.lineTo(ax + 18, ay); ctx.lineTo(ax + 62, ay);
  ctx.stroke();
  text(ctx, 'ATTITUDE', ax, ay + ar + 30, 19, '#9fd8ff', 'center', 800);
  // Airspeed and altimeter gauges.
  gauge(ctx, 468, 742, 96, 'AIRSPEED KT', String(Math.round(state.speedKt)),
    state.speedKt / 240, '#7dffb0');
  gauge(ctx, 1132, 742, 96, 'ALTITUDE FT', String(Math.round(state.alt * 3)),
    (state.alt * 3) / 9500, '#ffd34d');
  // Compass tape above the panel.
  panel(ctx, W / 2 - 310, 536, 620, 50, 0.78);
  const hdg = headingDeg(state);
  for (let d = -60; d <= 60; d += 10) {
    const val = ((Math.round((hdg + d) / 10) * 10) % 360 + 360) % 360;
    const x = W / 2 + d * 4.6;
    const label = val === 0 ? 'N' : val === 90 ? 'E' : val === 180 ? 'S' : val === 270 ? 'W' : String(val / 10);
    text(ctx, label, x, 572, d === 0 ? 30 : 21, d === 0 ? '#ffd34d' : '#cfe8ff', 'center', 900);
  }
  ctx.fillStyle = '#ff6b4a';
  ctx.beginPath();
  ctx.moveTo(W / 2 - 11, 536); ctx.lineTo(W / 2 + 11, 536); ctx.lineTo(W / 2, 552);
  ctx.closePath(); ctx.fill();
  // Engine / systems screens.
  for (const side of [-1, 1]) {
    const x = W / 2 + side * 505 - 105;
    panel(ctx, x, 646, 210, 168, 0.9);
    text(ctx, side < 0 ? 'ENGINE' : 'COURIER', x + 105, 680, 20, '#9fd8ff', 'center', 900);
    if (side < 0) {
      text(ctx, 'THR ' + Math.round(state.throttle * 100) + '%', x + 105, 722, 31, '#7dffb0', 'center', 900);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(x + 24, 740, 162, 18);
      ctx.fillStyle = '#7dffb0';
      ctx.fillRect(x + 24, 740, 162 * state.throttle, 18);
      text(ctx, 'FUEL ' + Math.round(state.fuel) + '%  HULL ' + Math.round(state.hull) + '%',
        x + 105, 792, 18, state.fuel <= 22 || state.hull <= 35 ? '#ff7d7d' : '#ffd34d',
        'center', 900);
    } else {
      text(ctx, 'RINGS ' + state.ringIndex + '/' + state.course.rings.length, x + 105, 722, 30, '#ffd34d', 'center', 900);
      text(ctx, 'SCORE ' + state.score, x + 105, 762, 24, '#ffffff', 'center', 800);
      text(ctx, 'COMBO x' + Math.max(1, state.combo), x + 105, 796, 21, '#ffb3c8', 'center', 800);
    }
  }
  // Yoke that moves with pitch and bank.
  ctx.save();
  ctx.translate(W / 2, 884);
  ctx.rotate(state.bank * 0.6);
  ctx.translate(0, state.pitch * 46);
  ctx.strokeStyle = '#0a0f20';
  ctx.lineWidth = 26;
  ctx.beginPath(); ctx.arc(0, 34, 118, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  ctx.strokeStyle = '#33436e';
  ctx.lineWidth = 17;
  ctx.beginPath(); ctx.arc(0, 34, 118, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.arc(0, -82, 13, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  void time;
}

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

export function drawHud(ctx, state, camera) {
  // Top-left flight data: the three numbers the brief demands, huge.
  panel(ctx, 26, 24, 392, 176);
  text(ctx, 'ALT', 50, 66, 24, '#9fd8ff', 'left', 900);
  text(ctx, String(Math.round(state.alt * 3)) + ' FT', 132, 72, 46, '#ffffff', 'left', 900);
  text(ctx, 'SPD', 50, 124, 24, '#9fd8ff', 'left', 900);
  text(ctx, String(Math.round(state.speedKt)) + ' KT', 132, 130, 46, '#7dffb0', 'left', 900);
  text(ctx, 'HDG', 50, 182, 24, '#9fd8ff', 'left', 900);
  const hdg = headingDeg(state);
  const compass = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(hdg / 45) % 8];
  text(ctx, String(hdg).padStart(3, '0') + ' ' + compass, 132, 188, 46, '#ffd34d', 'left', 900);
  // Top-centre objective and timer.
  panel(ctx, W / 2 - 330, 24, 660, 104);
  const ring = nextRing(state);
  const objective = ring
    ? 'RING ' + (state.ringIndex + 1) + ' OF ' + state.course.rings.length
    : 'LAND ON RUNWAY 36';
  text(ctx, objective, W / 2, 72, 40, '#ffffff', 'center', 900);
  const lowTime = state.timeLeft < 45;
  text(ctx, 'TIME ' + formatTime(state.timeLeft), W / 2, 114, 30,
    lowTime ? '#ff7d7d' : '#9fd8ff', 'center', 900);
  // Top-right score block.
  panel(ctx, W - 418, 24, 392, 176);
  text(ctx, 'SCORE', W - 50, 66, 24, '#9fd8ff', 'right', 900);
  text(ctx, String(state.score), W - 50, 118, 56, '#ffd34d', 'right', 900);
  text(ctx, 'RINGS ' + state.ringIndex + '/' + state.course.rings.length
    + '   COMBO x' + Math.max(1, state.combo), W - 50, 164, 27, '#ffffff', 'right', 800);
  text(ctx, state.course.name.toUpperCase(), W - 50, 196, 21, '#ffb3c8', 'right', 800);
  // Bottom-left engine block: throttle, fuel and hull decide the sortie.
  if (camera === 'chase') {
    panel(ctx, 26, H - 208, 420, 182);
    const bar = (label, y, frac, color, value) => {
      text(ctx, label, 50, y + 22, 23, '#9fd8ff', 'left', 900);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(152, y, 196, 24);
      ctx.fillStyle = color;
      ctx.fillRect(152, y, 196 * Math.max(0, Math.min(1, frac)), 24);
      text(ctx, value, 358, y + 23, 27, '#ffffff', 'left', 900);
    };
    bar('THR', H - 188, state.throttle,
      state.engineOut ? '#ff5d5d' : state.throttle > 0.85 ? '#ff9a52' : '#7dffb0',
      Math.round(state.throttle * 100) + '%');
    bar('FUEL', H - 140, state.fuel / state.fuelMax,
      state.fuel <= 22 ? '#ff5d5d' : state.fuel <= 40 ? '#ffb84d' : '#ffd34d',
      Math.round(state.fuel) + '%');
    bar('HULL', H - 92, state.hull / 100,
      state.hull <= 35 ? '#ff5d5d' : state.hull <= 65 ? '#ffb84d' : '#7dd8ff',
      Math.round(state.hull) + '%');
    const vs = Math.round(state.vsFpm);
    text(ctx, (state.engineOut ? 'ENGINE OUT   ' : '')
      + 'VS ' + (vs >= 0 ? '+' : '') + vs + ' FPM', 50, H - 40, 23,
      state.engineOut || vs < -900 ? '#ff7d7d' : '#cfe8ff', 'left', 900);
  }
  // Stall, fuel and hull warnings share one alarm slot.
  const alarm = state.airborne && state.speedKt < 58 ? 'STALL - NOSE DOWN'
    : state.engineOut ? 'ENGINE OUT - GLIDE HOME'
    : state.fuel <= 22 ? 'LOW FUEL ' + Math.round(state.fuel) + '%'
    : state.hull <= 35 ? 'HULL CRITICAL ' + Math.round(state.hull) + '%' : '';
  if (alarm) {
    ctx.fillStyle = 'rgba(200,30,40,0.88)';
    ctx.beginPath(); ctx.roundRect(W / 2 - 220, 286, 440, 62, 14); ctx.fill();
    text(ctx, alarm, W / 2, 328, 32, '#ffffff', 'center', 900);
  }
  // Message and score popup.
  if (state.messageTimer > 0 && state.message) {
    const msgY = camera === 'cockpit' ? 138 : H - 104;
    panel(ctx, W / 2 - 320, msgY, 640, 58, 0.62);
    text(ctx, state.message, W / 2, msgY + 38, 26, '#fff3cf', 'center', 800);
  }
  if (state.popupTimer > 0 && state.popup) {
    const scale = 1 + Math.max(0, state.popupTimer - 2.1) * 0.8;
    const size = Math.round(52 * scale);
    ctx.font = '900 ' + size + 'px system-ui, sans-serif';
    const tw = ctx.measureText(state.popup).width;
    // Dark pill behind the popup so gold text never fights the sky/ring.
    ctx.fillStyle = 'rgba(10,14,32,0.78)';
    ctx.strokeStyle = 'rgba(255,205,90,0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(W / 2 - tw / 2 - 34, 140, tw + 68, 72, 36);
    ctx.fill();
    ctx.stroke();
    text(ctx, state.popup, W / 2, 192, size, '#ffd34d', 'center', 900);
  }
  if (camera !== 'cockpit') drawMinimap(ctx, state);
  drawNextArrow(ctx, state);
}

function drawMinimap(ctx, state) {
  const cx = W - 138;
  const cy = H - 138;
  const r = 104;
  ctx.fillStyle = 'rgba(10,22,44,0.78)';
  ctx.strokeStyle = 'rgba(140,220,255,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#1d5f8a';
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#3f8a58';
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.82, r * 0.82, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8eef7';
  ctx.beginPath(); ctx.ellipse(cx - 26, cy - 36, 24, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7d84a0';
  ctx.fillRect(cx + 24, cy - 22, 34, 30);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.86, r * 0.86, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,217,138,0.8)';
  ctx.lineWidth = 5;
  ctx.stroke();
  const toMap = (x, z) => [cx + (x / 4600) * r, cy + (z / 4600) * r];
  const [rx, ry] = toMap(RUNWAY.x, RUNWAY.z);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(rx - 3, ry - 15, 6, 30);
  state.course.rings.forEach((ring, i) => {
    const [x, y] = toMap(ring[0], ring[1]);
    ctx.strokeStyle = i < state.ringIndex ? '#7dffb0' : i === state.ringIndex ? '#ffd34d' : 'rgba(140,220,255,0.75)';
    ctx.lineWidth = i === state.ringIndex ? 4.5 : 3;
    ctx.beginPath(); ctx.arc(x, y, i === state.ringIndex ? 10 : 7, 0, Math.PI * 2); ctx.stroke();
  });
  const [px, py] = toMap(state.x, state.z);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(state.heading);
  ctx.fillStyle = '#ff6b4a';
  ctx.beginPath();
  ctx.moveTo(0, -15); ctx.lineTo(10, 11); ctx.lineTo(0, 5); ctx.lineTo(-10, 11);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
  text(ctx, 'N', cx, cy - r + 24, 22, '#ffffff', 'center', 900);
}

function drawNextArrow(ctx, state) {
  const ring = nextRing(state);
  const target = ring || { x: RUNWAY.x, z: RUNWAY.z, y: 60 };
  const dx = target.x - state.x;
  const dz = target.z - state.z;
  const dist = Math.hypot(dx, dz);
  const p = ring ? ringScreenPos(state) : null;
  const onScreen = p && p.x > 90 && p.x < W - 90 && p.y > 150 && p.y < H - 130;
  if (onScreen) {
    const label = Math.round(dist) + ' m';
    const ly = p.y + Math.max(44, 150 * p.scale) + 34;
    ctx.font = '900 25px system-ui, sans-serif';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(10,14,32,0.72)';
    ctx.beginPath();
    ctx.roundRect(p.x - tw / 2 - 16, ly - 30, tw + 32, 42, 21);
    ctx.fill();
    text(ctx, label, p.x, ly, 25, '#fff3cf', 'center', 900);
    return;
  }
  const bearing = Math.atan2(dx, -dz);
  let rel = bearing - state.heading;
  while (rel > Math.PI) rel -= Math.PI * 2;
  while (rel < -Math.PI) rel += Math.PI * 2;
  const ax = W / 2 + Math.sin(rel) * 560;
  const ay = 330 - Math.cos(rel) * 120 + Math.abs(Math.sin(rel)) * 60;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(rel);
  ctx.fillStyle = '#ffd34d';
  ctx.strokeStyle = 'rgba(90,55,0,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -42); ctx.lineTo(27, 22); ctx.lineTo(0, 8); ctx.lineTo(-27, 22);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  text(ctx, (ring ? 'NEXT RING ' : 'RUNWAY ') + Math.round(dist) + ' m', ax, ay + 66, 24, '#fff3cf', 'center', 900);
}

export function drawTitle(ctx, state, selected, time) {
  BUTTONS.length = 0;
  // Hero title over the LIVE flight scene: the plane, a gold ring and the
  // island stay visible behind a translucent left panel, so the start
  // screen already shows the game you are about to fly.
  const shade = ctx.createLinearGradient(0, 0, 980, 0);
  shade.addColorStop(0, 'rgba(6,10,28,0.78)');
  shade.addColorStop(0.72, 'rgba(6,10,28,0.52)');
  shade.addColorStop(1, 'rgba(6,10,28,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 980, H);
  // Eyebrow badge.
  ctx.fillStyle = 'rgba(255,170,60,0.95)';
  ctx.beginPath(); ctx.roundRect(72, 64, 372, 44, 22); ctx.fill();
  text(ctx, 'DAWN POST  -  RUNWAY 36', 258, 94, 22, '#2a1a05', 'center', 900);
  // Giant wordmark with a gold gradient and a hard drop shadow.
  ctx.font = '900 158px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(10,8,30,0.65)';
  ctx.fillText('AERION', 76, 268);
  const wordGrad = ctx.createLinearGradient(70, 130, 70, 272);
  wordGrad.addColorStop(0, '#ffffff');
  wordGrad.addColorStop(0.55, '#ffe9a8');
  wordGrad.addColorStop(1, '#ffb84d');
  ctx.fillStyle = wordGrad;
  ctx.fillText('AERION', 70, 262);
  text(ctx, 'S K Y   C O U R I E R', 78, 330, 52, '#7dd8ff', 'left', 900);
  text(ctx, 'Thread every gold ring over the island at golden hour,', 78, 384, 27, '#f2f7ff', 'left', 700);
  text(ctx, 'mind your fuel and hull, land the post before dark.', 78, 420, 27, '#f2f7ff', 'left', 700);
  // Course cards: name, rings, time limit, one-line promise.
  COURSES.forEach((course, i) => {
    const y = 452 + i * 86;
    const active = i === selected;
    ctx.fillStyle = active ? 'rgba(255,170,60,0.96)' : 'rgba(12,20,44,0.82)';
    ctx.strokeStyle = active ? '#fff3cf' : 'rgba(140,220,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(72, y, 640, 72, 16); ctx.fill(); ctx.stroke();
    text(ctx, (i + 1) + '  ' + course.name, 100, y + 34, 31,
      active ? '#2a1a05' : '#ffffff', 'left', 900);
    text(ctx, course.rings.length + ' rings  -  ' + Math.round(course.timeLimit / 60) + ' min'
      + (course.wind ? '  -  gusts' : '  -  calm'), 100, y + 62, 21,
      active ? '#5a3a10' : '#9fd8ff', 'left', 800);
    text(ctx, active ? 'FLY' : '', 684, y + 46, 28, '#2a1a05', 'right', 900);
    BUTTONS.push({ x: 72, y, w: 640, h: 72, action: 'course', index: i });
  });
  const pulse = 0.85 + Math.sin(time * 3.4) * 0.15;
  ctx.globalAlpha = pulse;
  text(ctx, 'Press ENTER or click a course to fly', 78, 752, 31, '#7dffb0', 'left', 900);
  ctx.globalAlpha = 1;
  // Controls strip along the bottom: keyboard and mouse, one glance.
  panel(ctx, 56, 788, 1488, 84, 0.72);
  const strip = [
    ['W/S', 'pitch'], ['A/D', 'bank'], ['Shift/Ctrl', 'throttle'],
    ['Space', 'brake'], ['Mouse drag', 'steer'], ['C', 'camera'],
    ['P', 'pause'], ['R', 'restart'],
  ];
  strip.forEach(([key, what], i) => {
    const x = 92 + i * 186;
    text(ctx, key, x, 826, 24, '#ffd34d', 'left', 900);
    text(ctx, what, x, 854, 20, '#cfe8ff', 'left', 700);
  });
  void state;
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(6,10,24,0.62)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 330, 300, 660, 280, 0.9);
  text(ctx, 'PAUSED', W / 2, 408, 76, '#ffffff', 'center', 900);
  text(ctx, 'P or Enter to resume    R to restart', W / 2, 478, 29, '#9fd8ff', 'center', 800);
  text(ctx, 'C camera    M mute    Shift/Ctrl throttle', W / 2, 524, 25, '#cfe8ff', 'center', 700);
}

export function drawEnd(ctx, state, best) {
  BUTTONS.length = 0;
  const won = state.finished === 'win';
  ctx.fillStyle = won ? 'rgba(8,26,20,0.34)' : 'rgba(30,8,10,0.55)';
  ctx.fillRect(0, 0, W, H);
  if (won) {
    // Confetti over the runway: the delivery landed.
    const cols = ['#ffd34d', '#7dffb0', '#7dd8ff', '#ffb3c8', '#ff9a52'];
    for (let i = 0; i < 130; i += 1) {
      const cx = (i * 173) % W;
      const cy = (i * 271) % 640;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(i * 1.7);
      ctx.fillStyle = cols[i % cols.length];
      ctx.globalAlpha = 0.85;
      ctx.fillRect(-7, -3, 14, 6);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  panel(ctx, W / 2 - 470, 150, 940, 556, 0.9);
  if (won) {
    const stars = state.score >= 5200 ? 3 : state.score >= 3800 ? 2 : 1;
    text(ctx, 'DELIVERY COMPLETE', W / 2, 252, 68, '#7dffb0', 'center', 900);
    text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), W / 2, 352, 96, '#ffd34d', 'center', 900);
    text(ctx, state.landingGrade + ' on runway 36', W / 2, 402, 31, '#ffffff', 'center', 800);
  } else if (state.finished === 'timeout') {
    text(ctx, 'THE LIGHT WENT', W / 2, 268, 64, '#ffb3c8', 'center', 900);
    text(ctx, 'Out of time with ' + state.ringIndex + ' of ' + state.course.rings.length + ' rings flown.', W / 2, 340, 30, '#ffffff', 'center', 800);
  } else {
    text(ctx, 'ROUGH LANDING', W / 2, 268, 64, '#ff9a7d', 'center', 900);
    text(ctx, 'The post is soggy, but the pilot walks away. Fly it again.', W / 2, 340, 30, '#ffffff', 'center', 800);
  }
  const mins = Math.floor(state.elapsed / 60);
  const secs = String(Math.floor(state.elapsed % 60)).padStart(2, '0');
  text(ctx, 'SCORE  ' + state.score, W / 2, 478, 54, '#ffd34d', 'center', 900);
  text(ctx, 'Rings ' + state.ringIndex + '/' + state.course.rings.length
    + '    Time ' + mins + ':' + secs
    + '    Best ' + Math.max(best, state.score), W / 2, 534, 29, '#cfe8ff', 'center', 800);
  text(ctx, 'Fuel left ' + Math.round(state.fuel) + '% (+' + (state.fuelBonus || 0)
    + ')    Hull ' + Math.round(state.hull) + '% (+' + (state.hullBonus || 0) + ')',
    W / 2, 574, 25, '#ffd34d', 'center', 900);
  text(ctx, state.course.name + '  -  press T for course select', W / 2, 600, 21, '#9fd8ff', 'center', 700);
  ctx.fillStyle = 'rgba(255,170,60,0.95)';
  ctx.beginPath(); ctx.roundRect(W / 2 - 250, 606, 500, 62, 15); ctx.fill();
  text(ctx, 'FLY AGAIN  (Enter)', W / 2, 648, 31, '#2a1a05', 'center', 900);
  BUTTONS.push({ x: W / 2 - 250, y: 606, w: 500, h: 62, action: 'again' });
}
