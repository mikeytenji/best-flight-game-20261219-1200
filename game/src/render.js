// Scene renderer: golden-hour sky, a Mode-7 style perspective ground raster
// (sea, beach, fields, forest, city shelf, snowcap shading, river and ring
// road), projected scenery (city towers with lit windows, pines, boats, a
// lighthouse, wind turbines, mountain cones), the runway with threshold
// lights and the glowing courier rings. Pure canvas 2D, no assets.
import { ISLAND_RADIUS, RUNWAY, VIEW } from './config.js';
import { SCENERY, nextRing, terrainHeight } from './world.js';

const W = VIEW.width;
const H = VIEW.height;
const F = VIEW.focal;

export function horizonY(state) {
  return 398 + state.pitch * 540 - Math.min(70, Math.max(0, state.alt - 60) * 0.05);
}

export function project(state, x, z, y) {
  const dx = x - state.x;
  const dz = z - state.z;
  const sh = Math.sin(state.heading);
  const ch = Math.cos(state.heading);
  const fwd = dx * sh - dz * ch;
  const right = dx * ch + dz * sh;
  if (fwd < 14) return null;
  const scale = F / fwd;
  let sx = W / 2 + right * scale;
  let sy = horizonY(state) + (state.alt + 26 - y) * scale;
  // Roll the world opposite the bank, around screen centre.
  const roll = -state.bank * 0.52;
  const cos = Math.cos(roll);
  const sin = Math.sin(roll);
  const ox = sx - W / 2;
  const oy = sy - H / 2;
  sx = W / 2 + ox * cos - oy * sin;
  sy = H / 2 + ox * sin + oy * cos;
  return { x: sx, y: sy, scale, fwd, right };
}

function mix(a, b, t) {
  return [Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t)];
}
function css(c, alpha) {
  return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (alpha === undefined ? 1 : alpha) + ')';
}

const PALETTE = {
  sea: [38, 128, 172], seaDeep: [18, 74, 122], beach: [244, 214, 158],
  fields: [214, 182, 82], meadow: [118, 184, 92], forest: [52, 128, 76],
  rock: [146, 128, 116], snow: [248, 250, 255], city: [108, 110, 130],
  airfield: [96, 156, 92], river: [58, 158, 208], road: [66, 66, 76],
};

function groundColor(x, z, time) {
  const d = Math.hypot(x, z) / ISLAND_RADIUS;
  const h = terrainHeight(x, z);
  let c;
  if (d > 1.0 || h < 2) {
    const sparkle = 0.5 + 0.5 * Math.sin(x * 0.02 + z * 0.017 + time * 1.6);
    const glitter = Math.pow(Math.max(0,
      Math.sin(x * 0.011 - z * 0.023 + time * 2.2)), 6);
    c = mix(PALETTE.seaDeep, PALETTE.sea, 0.35 + sparkle * 0.4);
    c = mix(c, [255, 196, 120], glitter * 0.55);
    if (d < 1.06) c = mix(c, [104, 204, 208], 0.45);
    return c;
  }
  const riverX = -500 + 760 * Math.sin(z * 0.00082);
  if (Math.abs(x - riverX) < 58 && h < 230) return PALETTE.river;
  if (Math.abs(Math.hypot(x, z) - 2950) < 30 && h > 10 && h < 260) return PALETTE.road;
  if (h < 14) c = PALETTE.beach;
  else if (Math.hypot(x - 1750, z + 350) < 840) c = PALETTE.city;
  else if (Math.hypot(x - RUNWAY.x, z - RUNWAY.z) < 720) c = PALETTE.airfield;
  else if (h > 430) c = PALETTE.snow;
  else if (h > 250) c = PALETTE.rock;
  else {
    const field = Math.sin(x * 0.0011) * Math.cos(z * 0.0013);
    const checker = (Math.floor(x / 420) + Math.floor(z / 420)) % 2 === 0;
    if (field > 0.45 && h < 130) c = checker ? PALETTE.fields : mix(PALETTE.fields, PALETTE.meadow, 0.5);
    else if (field < -0.55 && h < 170) c = PALETTE.meadow;
    else c = PALETTE.forest;
  }
  const shade = Math.max(0.62, Math.min(1.04, 0.86 + h / 900
    + 0.16 * Math.sin(x * 0.0016 + z * 0.0011)));
  return [Math.min(255, c[0] * shade), Math.min(255, c[1] * shade), Math.min(255, c[2] * shade)];
}

function drawSky(ctx, state, time) {
  const hy = horizonY(state);
  const grad = ctx.createLinearGradient(0, 0, 0, Math.max(60, hy + 130));
  grad.addColorStop(0, '#10173f');
  grad.addColorStop(0.3, '#33377e');
  grad.addColorStop(0.55, '#7c4a9e');
  grad.addColorStop(0.76, '#d95f7e');
  grad.addColorStop(0.92, '#fb9a4e');
  grad.addColorStop(1, '#ffe3a1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Sun sits in the west; it swings across the sky as you turn.
  const sunAz = -Math.PI / 2;
  let rel = sunAz - state.heading;
  while (rel > Math.PI) rel -= Math.PI * 2;
  while (rel < -Math.PI) rel += Math.PI * 2;
  if (Math.abs(rel) < 1.5) {
    const sx = W / 2 + Math.tan(rel) * F * 0.8;
    const sy = hy - 118 + state.pitch * 300;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 560);
    glow.addColorStop(0, 'rgba(255,240,190,0.98)');
    glow.addColorStop(0.14, 'rgba(255,196,100,0.62)');
    glow.addColorStop(0.45, 'rgba(255,140,90,0.22)');
    glow.addColorStop(1, 'rgba(255,140,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 570, sy - 570, 1140, 1140);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.arc(sx, sy, 54, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,150,0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(sx, sy, 72, 0, Math.PI * 2); ctx.stroke();
    // Horizontal flare streak through the sun.
    const flare = ctx.createLinearGradient(sx - 520, sy, sx + 520, sy);
    flare.addColorStop(0, 'rgba(255,200,120,0)');
    flare.addColorStop(0.5, 'rgba(255,224,160,0.5)');
    flare.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = flare;
    ctx.fillRect(sx - 520, sy - 4, 1040, 8);
  }
  // Early stars up top.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 70; i += 1) {
    const x = ((i * 613) % W + W) % W;
    const y = (i * 197) % 210;
    ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 16;
    ctx.fillRect(x, y, 2.2, 2.2);
  }
  ctx.globalAlpha = 1;
  // Distant cloud banks (screen-space parallax).
  for (let i = 0; i < 9; i += 1) {
    const drift = ((i * 431 - state.heading * 260 - time * 4) % (W + 700) + W + 700) % (W + 700) - 350;
    const y = 92 + (i % 4) * 62 + state.pitch * 220;
    ctx.fillStyle = i % 2 ? 'rgba(255,183,150,0.5)' : 'rgba(120,110,190,0.45)';
    for (let k = 0; k < 5; k += 1) {
      ctx.beginPath();
      ctx.ellipse(drift + k * 62 - 120, y + Math.sin(k * 1.7 + i) * 10, 86 - k * 8, 21, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawGround(ctx, state, time) {
  const hy = horizonY(state);
  const sh = Math.sin(state.heading);
  const ch = Math.cos(state.heading);
  const segments = 132;
  let sy = Math.max(0, hy - 4);
  while (sy < H) {
    const rowH = 2 + Math.max(0, sy - hy) * 0.028;
    const below = Math.max(6, sy + rowH / 2 - hy);
    const fwd = Math.min(11500, (F * (state.alt + 26)) / below);
    const fog = Math.min(0.5, Math.max(0, (fwd - 2200) / 7600));
    const rollShift = Math.tan(-state.bank * 0.52) * (sy - H / 2);
    for (let i = 0; i < segments; i += 1) {
      const sx = (i / segments) * W;
      const right = ((sx + rollShift - W / 2) / F) * fwd;
      const x = state.x + sh * fwd + ch * right;
      const z = state.z - ch * fwd + sh * right;
      let c = groundColor(x, z, time);
      if (fog > 0) c = mix(c, [226, 146, 128], fog);
      ctx.fillStyle = css(c);
      ctx.fillRect(sx, sy, W / segments + 1.5, rowH + 1.5);
    }
    sy += rowH;
  }
}

const MOUNTAINS = [
  { x: -1250, z: -1750, h: 700, r: 1350, volcano: true },
  { x: 350, z: -2650, h: 580, r: 1150 },
  { x: -2350, z: -350, h: 430, r: 1000 },
  { x: 2050, z: -2050, h: 350, r: 920 },
];

function drawMountains(ctx, state, time) {
  const sorted = [...MOUNTAINS].sort((a, b) =>
    Math.hypot(b.x - state.x, b.z - state.z) - Math.hypot(a.x - state.x, a.z - state.z));
  for (const m of sorted) {
    const peak = project(state, m.x, m.z, m.h);
    const left = project(state, m.x - m.r, m.z, 0);
    const right = project(state, m.x + m.r, m.z, 0);
    const base = project(state, m.x, m.z, 0);
    if (!peak || !left || !right || !base) continue;
    if (peak.x < -700 || peak.x > W + 700) continue;
    const fog = Math.min(0.45, Math.max(0, (peak.fwd - 1800) / 9000));
    ctx.fillStyle = css(mix([74, 82, 118], [232, 150, 105], fog));
    ctx.beginPath();
    ctx.moveTo(left.x, base.y); ctx.lineTo(peak.x, peak.y); ctx.lineTo(right.x, base.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = css(mix([70, 76, 112], [246, 178, 116], fog));
    ctx.beginPath();
    ctx.moveTo(peak.x, peak.y); ctx.lineTo(right.x, base.y);
    ctx.lineTo(base.x + (right.x - base.x) * 0.25, base.y);
    ctx.closePath(); ctx.fill();
    // Ridge facets: warm west face, cool east face, strata lines.
    ctx.fillStyle = css(mix([196, 128, 104], [232, 150, 105], fog));
    ctx.beginPath();
    ctx.moveTo(left.x, base.y); ctx.lineTo(peak.x, peak.y);
    ctx.lineTo(base.x - (base.x - left.x) * 0.2, base.y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,44,80,0.28)';
    ctx.lineWidth = 2;
    for (const t of [0.38, 0.58, 0.78]) {
      ctx.beginPath();
      ctx.moveTo(peak.x + (left.x - peak.x) * t, peak.y + (base.y - peak.y) * t);
      ctx.lineTo(peak.x + (right.x - peak.x) * t, peak.y + (base.y - peak.y) * t);
      ctx.stroke();
    }
    // Snowcap.
    const capY = peak.y + (base.y - peak.y) * 0.2;
    const capL = peak.x + (left.x - peak.x) * 0.2;
    const capR = peak.x + (right.x - peak.x) * 0.2;
    ctx.fillStyle = css(mix([248, 250, 255], [255, 205, 160], fog * 0.7));
    ctx.beginPath();
    ctx.moveTo(peak.x, peak.y); ctx.lineTo(capR, capY + 14);
    ctx.lineTo(peak.x + 18, capY - 8); ctx.lineTo(capL, capY + 18);
    ctx.closePath(); ctx.fill();
    if (m.volcano) {
      // Living volcano: basalt cone shading, a glowing crater cut into
      // the snowcap, lava rivers down both faces, a drifting smoke plume
      // and rising embers. Reads as a volcano even in a tiny thumbnail.
      const coneW = Math.abs(right.x - left.x);
      const coneH = base.y - peak.y;
      ctx.fillStyle = 'rgba(38,34,58,0.34)';
      ctx.beginPath();
      ctx.moveTo(peak.x, peak.y); ctx.lineTo(right.x, base.y);
      ctx.lineTo(base.x, base.y);
      ctx.closePath(); ctx.fill();
      // Lava rivers: bright core inside a wider molten glow.
      const flows = [[-0.16, 0.92], [0.1, 0.78], [0.3, 0.6]];
      for (const [off, len] of flows) {
        for (const [wdt, col] of [[13, 'rgba(255,92,32,0.5)'], [6, 'rgba(255,150,40,0.95)'], [2.6, '#ffe9a8']]) {
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(1.4, wdt * Math.min(1.6, coneW / 900));
          ctx.lineCap = 'round';
          ctx.beginPath();
          const steps = 7;
          for (let s = 0; s <= steps; s += 1) {
            const t = (s / steps) * len;
            const fx = peak.x + off * coneW * t + Math.sin(s * 2.1 + off * 20) * coneW * 0.018 * t;
            const fy = peak.y + coneH * t;
            if (s === 0) ctx.moveTo(fx, fy); else ctx.lineTo(fx, fy);
          }
          ctx.stroke();
        }
      }
      // Crater glow pulsing at the summit.
      const pulse = 0.82 + Math.sin(time * 2.6) * 0.18;
      const craterR = Math.max(9, coneW * 0.055);
      const cg = ctx.createRadialGradient(peak.x, peak.y + 4, 2, peak.x, peak.y + 4, craterR * 3.4);
      cg.addColorStop(0, 'rgba(255,214,120,' + 0.95 * pulse + ')');
      cg.addColorStop(0.35, 'rgba(255,110,36,' + 0.55 * pulse + ')');
      cg.addColorStop(1, 'rgba(255,80,30,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(peak.x, peak.y + 4, craterR * 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff7a26';
      ctx.beginPath(); ctx.ellipse(peak.x, peak.y + 5, craterR, craterR * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.ellipse(peak.x, peak.y + 5, craterR * 0.55, craterR * 0.24, 0, 0, Math.PI * 2); ctx.fill();
      // Smoke plume leaning with the wind, lit pink from below.
      for (let i = 0; i < 9; i += 1) {
        const t = i / 8;
        const wob = Math.sin(time * 0.7 + i * 1.3) * 14 * t;
        const px = peak.x + t * coneW * 0.34 + wob;
        const py = peak.y - 16 - t * coneH * 0.52;
        const pr = craterR * (1.1 + t * 3.4);
        ctx.fillStyle = i < 2 ? 'rgba(90,70,96,0.5)' : 'rgba(150,128,168,' + (0.42 - t * 0.2) + ')';
        ctx.beginPath(); ctx.ellipse(px, py, pr * 1.35, pr * 0.72, -0.18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,170,130,' + (0.3 - t * 0.18) + ')';
        ctx.beginPath(); ctx.ellipse(px - pr * 0.2, py + pr * 0.34, pr * 1.05, pr * 0.4, -0.18, 0, Math.PI * 2); ctx.fill();
      }
      // Embers spiralling out of the crater.
      for (let i = 0; i < 16; i += 1) {
        const ph = (time * 0.24 + i / 16) % 1;
        const ex = peak.x + Math.sin(ph * 9 + i * 2.4) * craterR * (1 + ph * 2.2) + ph * coneW * 0.1;
        const ey = peak.y - ph * coneH * 0.34;
        ctx.fillStyle = 'rgba(255,' + Math.round(190 - ph * 110) + ',70,' + (0.95 - ph * 0.8) + ')';
        ctx.beginPath(); ctx.arc(ex, ey, Math.max(1.6, 4.2 - ph * 2.6), 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

function drawRunway(ctx, state, time) {
  const hw = RUNWAY.width / 2;
  const hl = RUNWAY.length / 2;
  const corners = [
    project(state, RUNWAY.x - hw, RUNWAY.z - hl, 20),
    project(state, RUNWAY.x + hw, RUNWAY.z - hl, 20),
    project(state, RUNWAY.x + hw, RUNWAY.z + hl, 20),
    project(state, RUNWAY.x - hw, RUNWAY.z + hl, 20),
  ];
  if (corners.every(Boolean)) {
    ctx.fillStyle = '#33363f';
    ctx.beginPath();
    corners.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // Strip surface in segments so it still draws when part is behind you.
  for (let i = 0; i < 28; i += 1) {
    const z0 = RUNWAY.z - hl + (i / 28) * RUNWAY.length;
    const z1 = RUNWAY.z - hl + ((i + 1) / 28) * RUNWAY.length;
    const quad = [
      project(state, RUNWAY.x - hw, z0, 20), project(state, RUNWAY.x + hw, z0, 20),
      project(state, RUNWAY.x + hw, z1, 20), project(state, RUNWAY.x - hw, z1, 20),
    ];
    if (!quad.every(Boolean)) continue;
    ctx.fillStyle = i % 2 ? '#343842' : '#2e323c';
    ctx.beginPath();
    quad.forEach((pt, k) => (k ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y)));
    ctx.closePath(); ctx.fill();
  }
  // Centreline dashes, threshold bars and edge lights, sampled along the strip.
  for (let i = 0; i <= 24; i += 1) {
    const z = RUNWAY.z - hl + (i / 24) * RUNWAY.length;
    const c = project(state, RUNWAY.x, z, 21);
    if (!c) continue;
    const wpx = Math.min(26, Math.max(2, 7 * c.scale));
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillRect(c.x - wpx / 2, c.y - Math.min(30, Math.max(1.5, 16 * c.scale)), wpx, Math.min(56, Math.max(3, 30 * c.scale)));
    }
    for (const side of [-1, 1]) {
      const e = project(state, RUNWAY.x + side * hw, z, 24);
      if (!e) continue;
      const blink = 0.65 + 0.35 * Math.sin(time * 4 + i);
      ctx.fillStyle = 'rgba(120,220,255,' + blink + ')';
      ctx.beginPath(); ctx.arc(e.x, e.y, Math.min(7, Math.max(2, 5 * e.scale)), 0, Math.PI * 2); ctx.fill();
    }
  }
  const num = project(state, RUNWAY.x, RUNWAY.z + hl - 190, 22);
  if (num && num.fwd < 2600 && num.fwd > 240) {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = '900 ' + Math.min(72, Math.max(14, 92 * num.scale)) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('36', num.x, num.y);
  }
}

function drawBuilding(ctx, state, b) {
  const base = project(state, b.x, b.z, terrainHeight(b.x, b.z));
  if (!base || base.x < -260 || base.x > W + 260 || base.fwd > 7500) return;
  const wpx = Math.min(300, Math.max(3, b.w * base.scale));
  const hpx = Math.min(640, b.h * base.scale);
  if (hpx < 3) return;
  const fog = Math.min(0.42, Math.max(0, (base.fwd - 1500) / 8000));
  const body = mix(mix([50, 60, 98], [104, 88, 122], b.tone), [232, 150, 105], fog);
  const side = mix(body, [20, 22, 40], 0.35);
  const depth = wpx * 0.42;
  ctx.fillStyle = css(side);
  ctx.beginPath();
  ctx.moveTo(base.x + wpx / 2, base.y);
  ctx.lineTo(base.x + wpx / 2 + depth, base.y - depth * 0.55);
  ctx.lineTo(base.x + wpx / 2 + depth, base.y - hpx - depth * 0.55);
  ctx.lineTo(base.x + wpx / 2, base.y - hpx);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = css(body);
  ctx.fillRect(base.x - wpx / 2, base.y - hpx, wpx, hpx);
  ctx.fillStyle = css(mix(body, [255, 190, 130], 0.45));
  ctx.beginPath();
  ctx.moveTo(base.x - wpx / 2, base.y - hpx);
  ctx.lineTo(base.x - wpx / 2 + depth, base.y - hpx - depth * 0.55);
  ctx.lineTo(base.x + wpx / 2 + depth, base.y - hpx - depth * 0.55);
  ctx.lineTo(base.x + wpx / 2, base.y - hpx);
  ctx.closePath(); ctx.fill();
  if (wpx > 17 && hpx > 26) {
    const cols = Math.min(6, Math.floor(wpx / 13));
    const rows = Math.min(12, Math.floor(hpx / 17));
    for (let cx = 0; cx < cols; cx += 1) {
      for (let ry = 0; ry < rows; ry += 1) {
        const lit = ((cx * 31 + ry * 17 + Math.floor(b.tone * 97)) % 10) / 10 < b.lit;
        ctx.fillStyle = lit ? 'rgba(255,226,150,1)' : 'rgba(24,30,54,0.8)';
        ctx.fillRect(base.x - wpx / 2 + 5 + cx * (wpx - 9) / Math.max(1, cols),
          base.y - hpx + 7 + ry * (hpx - 12) / Math.max(1, rows), 5.5, 7.5);
      }
    }
  }
  // Rooftop rim light so towers separate from the dusk sky.
  ctx.fillStyle = 'rgba(255,196,130,0.9)';
  ctx.fillRect(base.x - wpx / 2, base.y - hpx - 2.5, wpx, 3);
  if (b.h > 240 && wpx > 22) {
    // Neon sign strip down the tallest towers.
    ctx.fillStyle = b.tone > 0.5 ? 'rgba(255,110,170,0.92)' : 'rgba(90,225,255,0.92)';
    ctx.fillRect(base.x + wpx / 2 - 6, base.y - hpx + 10, 4, hpx * 0.52);
  }
  if (b.h > 300) {
    ctx.fillStyle = 'rgba(255,70,70,' + (0.55 + 0.45 * Math.sin(performance.now() / 380)) + ')';
    ctx.beginPath(); ctx.arc(base.x + depth / 2, base.y - hpx - depth * 0.55 - 5, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawScenery(ctx, state, time) {
  const items = [];
  for (const b of SCENERY.buildings) items.push({ d: Math.hypot(b.x - state.x, b.z - state.z), kind: 'b', o: b });
  for (const t of SCENERY.trees) items.push({ d: Math.hypot(t.x - state.x, t.z - state.z), kind: 't', o: t });
  for (const bt of SCENERY.boats) items.push({ d: Math.hypot(bt.x - state.x, bt.z - state.z), kind: 'boat', o: bt });
  items.sort((a, b) => b.d - a.d);
  for (const item of items) {
    if (item.d > 8200) continue;
    if (item.kind === 'b') { drawBuilding(ctx, state, item.o); continue; }
    if (item.kind === 'boat') {
      const p = project(state, item.o.x, item.o.z, 4);
      if (!p || p.x < -120 || p.x > W + 120) continue;
      const s = Math.min(64, Math.max(2, 46 * item.o.s * p.scale));
      ctx.fillStyle = '#f4ead8';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - s * 1.5); ctx.lineTo(p.x, p.y); ctx.lineTo(p.x + s * 0.85, p.y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8a4b38';
      ctx.fillRect(p.x - s * 0.7, p.y, s * 1.5, Math.max(2, s * 0.22));
      continue;
    }
    const t = item.o;
    const p = project(state, t.x, t.z, terrainHeight(t.x, t.z));
    if (!p || p.x < -80 || p.x > W + 80) continue;
    if (p.fwd < 85) continue;
    const hpx = Math.min(200, 52 * t.s * p.scale);
    if (hpx < 3) continue;
    const wpx = hpx * 0.42;
    ctx.fillStyle = t.tone > 0.5 ? '#1f6b45' : '#2c7d4c';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - hpx);
    ctx.lineTo(p.x - wpx, p.y);
    ctx.lineTo(p.x + wpx, p.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,180,110,0.35)';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - hpx); ctx.lineTo(p.x + wpx, p.y); ctx.lineTo(p.x, p.y);
    ctx.closePath(); ctx.fill();
  }
  // Lighthouse on the south-east point, beam sweeping.
  const lh = project(state, 2680, 980, 16);
  if (lh && lh.x > -200 && lh.x < W + 200) {
    const hpx = Math.min(270, Math.max(10, 230 * lh.scale));
    const wpx = Math.min(44, Math.max(4, 34 * lh.scale));
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = i % 2 ? '#e8e2d4' : '#d84a4a';
      ctx.fillRect(lh.x - wpx / 2, lh.y - hpx + (i * hpx) / 5, wpx, hpx / 5 + 1);
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(lh.x, lh.y - hpx - 6, Math.max(3, 12 * lh.scale), 0, Math.PI * 2); ctx.fill();
    const beamA = time * 0.55;
    ctx.fillStyle = 'rgba(255,233,168,0.16)';
    ctx.beginPath();
    ctx.moveTo(lh.x, lh.y - hpx - 6);
    ctx.lineTo(lh.x + Math.cos(beamA) * 520, lh.y - hpx - 6 + Math.sin(beamA) * 130 - 60);
    ctx.lineTo(lh.x + Math.cos(beamA) * 520, lh.y - hpx - 6 + Math.sin(beamA) * 130 + 60);
    ctx.closePath(); ctx.fill();
  }
  // Wind turbines on the west ridge.
  const turbines = [[-2380, -520], [-2180, -180], [-2520, 180], [-2050, 420]];
  for (const [tx, tz] of turbines) {
    const p = project(state, tx, tz, terrainHeight(tx, tz));
    if (!p || p.x < -160 || p.x > W + 160) continue;
    const hpx = Math.min(250, Math.max(8, 210 * p.scale));
    ctx.strokeStyle = 'rgba(240,244,250,0.92)';
    ctx.lineWidth = Math.max(2, 7 * p.scale);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - hpx); ctx.stroke();
    ctx.lineWidth = Math.max(1.6, 5 * p.scale);
    for (let k = 0; k < 3; k += 1) {
      const a = time * 1.7 + (k * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - hpx);
      ctx.lineTo(p.x + Math.cos(a) * hpx * 0.42, p.y - hpx + Math.sin(a) * hpx * 0.42);
      ctx.stroke();
    }
  }
}

function drawClouds(ctx, state) {
  const sorted = [...SCENERY.clouds].sort((a, b) =>
    Math.hypot(b.x - state.x, b.z - state.z) - Math.hypot(a.x - state.x, a.z - state.z));
  for (const c of sorted) {
    const p = project(state, c.x, c.z, c.y);
    if (!p || p.fwd < 750 || p.x < -520 || p.x > W + 520 || p.y < -160 || p.y > H + 120) continue;
    const wpx = Math.min(540, c.s * p.scale);
    if (wpx < 24) continue;
    // Volume: cool shadow bellies first, warm lit tops offset up-left.
    for (const layer of [0, 1]) {
      ctx.fillStyle = layer === 0
        ? 'rgba(96,88,168,0.42)'
        : (c.tone > 0.5 ? 'rgba(255,206,172,0.55)' : 'rgba(196,188,240,0.48)');
      for (let k = 0; k < 5; k += 1) {
        ctx.beginPath();
        ctx.ellipse(p.x + (k - 2) * wpx * 0.24 - layer * wpx * 0.03,
          p.y + Math.sin(k * 1.9 + c.tone * 9) * wpx * 0.045
            + (layer === 0 ? wpx * 0.05 : -wpx * 0.035),
          wpx * (0.3 - Math.abs(k - 2) * 0.045), wpx * 0.085, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

export function drawRings(ctx, state, time) {
  const rings = state.course.rings;
  for (let i = rings.length - 1; i >= state.ringIndex; i -= 1) {
    const r = rings[i];
    const isNext = i === state.ringIndex;
    const p = project(state, r[0], r[1], r[2]);
    if (!p) continue;
    const radius = Math.min(540, state.course.ringRadius * p.scale);
    if (radius < 3 || p.x < -radius - 80 || p.x > W + radius + 80) continue;
    if (isNext) {
      const pulse = 1 + Math.sin(time * 4.2) * 0.035;
      const glow = ctx.createRadialGradient(p.x, p.y, radius * 0.55, p.x, p.y, radius * 1.55);
      glow.addColorStop(0, 'rgba(255,205,80,0)');
      glow.addColorStop(0.72, 'rgba(255,205,80,0.34)');
      glow.addColorStop(1, 'rgba(255,205,80,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(p.x, p.y, radius * 1.55 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd34d';
      ctx.lineWidth = Math.max(7, radius * 0.11);
      ctx.setLineDash([radius * 0.34, radius * 0.13]);
      ctx.lineDashOffset = -time * radius * 0.9;
      ctx.beginPath(); ctx.arc(p.x, p.y, radius * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,244,200,0.98)';
      ctx.lineWidth = Math.max(2.6, radius * 0.036);
      ctx.beginPath(); ctx.arc(p.x, p.y, radius * 0.9 * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,170,50,0.85)';
      ctx.beginPath(); ctx.arc(p.x, p.y, radius * 1.1 * pulse, 0, Math.PI * 2); ctx.stroke();
      // Four chevrons pointing into the hoop: the target reads instantly.
      if (radius > 42) {
        ctx.fillStyle = '#fff3cf';
        ctx.strokeStyle = 'rgba(146,84,0,0.9)';
        ctx.lineWidth = 2.4;
        for (let k = 0; k < 4; k += 1) {
          const a = time * 0.9 + (k / 4) * Math.PI * 2;
          const tipR = radius * 1.02;
          const baseR = radius * 1.3;
          const spread = 0.17;
          ctx.beginPath();
          ctx.moveTo(p.x + Math.cos(a) * tipR, p.y + Math.sin(a) * tipR);
          ctx.lineTo(p.x + Math.cos(a + spread) * baseR, p.y + Math.sin(a + spread) * baseR);
          ctx.lineTo(p.x + Math.cos(a) * radius * 1.16, p.y + Math.sin(a) * radius * 1.16);
          ctx.lineTo(p.x + Math.cos(a - spread) * baseR, p.y + Math.sin(a - spread) * baseR);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      // Light pillar so the ring reads from far away.
      ctx.fillStyle = 'rgba(255,211,77,0.13)';
      ctx.fillRect(p.x - Math.max(3, radius * 0.05), p.y - radius * 2.4,
        Math.max(6, radius * 0.1), radius * 2.4);
      // Sparkles orbiting the hoop so the target reads at any distance.
      for (let k = 0; k < 14; k += 1) {
        const a = time * 2.4 + (k / 14) * Math.PI * 2;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(time * 5 + k * 1.7));
        ctx.fillStyle = 'rgba(255,236,170,' + tw + ')';
        ctx.beginPath();
        ctx.arc(p.x + Math.cos(a) * radius, p.y + Math.sin(a) * radius,
          Math.max(2, radius * 0.045), 0, Math.PI * 2);
        ctx.fill();
      }
      if (radius > 34) {
        ctx.fillStyle = '#fff3cf';
        ctx.font = '900 ' + Math.min(44, radius * 0.34) + 'px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(i + 1), p.x, p.y - radius - 14);
      }
    } else {
      ctx.strokeStyle = 'rgba(140,220,255,0.5)';
      ctx.lineWidth = Math.max(2, radius * 0.045);
      ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

export function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const s = project(state, p.x, p.z, p.y);
    if (!s) continue;
    ctx.globalAlpha = Math.min(1, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, Math.min(15, Math.max(1.5, p.size * s.scale)), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBalloons(ctx, state, time) {
  // Two courier-festival balloons drifting over the island, plus a
  // skein of birds: the sky is alive, not a gradient with clouds.
  const balloons = [
    { x: 900, z: -600, y: 620, c1: '#e8486b', c2: '#ffd34d' },
    { x: -1900, z: 500, y: 540, c1: '#18b8a6', c2: '#f4f7fd' },
    { x: 2400, z: 900, y: 700, c1: '#7c4a9e', c2: '#ffb3c8' },
  ];
  for (const b of balloons) {
    const drift = Math.sin(time * 0.05 + b.x) * 160;
    const p = project(state, b.x + drift, b.z, b.y + Math.sin(time * 0.3 + b.z) * 18);
    if (!p || p.x < -160 || p.x > W + 160 || p.y < -120 || p.y > H) continue;
    const r = Math.min(88, Math.max(9, 120 * p.scale));
    if (r < 10) continue;
    for (let k = -2; k <= 2; k += 1) {
      ctx.fillStyle = k % 2 ? b.c1 : b.c2;
      ctx.beginPath();
      ctx.ellipse(p.x + k * r * 0.34, p.y, r * 0.36, r * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(40,30,60,0.7)';
    ctx.lineWidth = Math.max(1.2, r * 0.035);
    ctx.beginPath();
    ctx.moveTo(p.x - r * 0.4, p.y + r * 0.78); ctx.lineTo(p.x - r * 0.22, p.y + r * 1.24);
    ctx.moveTo(p.x + r * 0.4, p.y + r * 0.78); ctx.lineTo(p.x + r * 0.22, p.y + r * 1.24);
    ctx.stroke();
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(p.x - r * 0.26, p.y + r * 1.22, r * 0.52, r * 0.4);
  }
  ctx.strokeStyle = 'rgba(26,24,54,0.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i += 1) {
    const bx = ((i * 340 + time * 46) % (W + 300)) - 150;
    const by = 210 + (i % 3) * 44 + Math.sin(time * 2 + i) * 7;
    const flap = Math.sin(time * 7 + i * 1.4) * 7;
    ctx.beginPath();
    ctx.moveTo(bx - 17, by - flap);
    ctx.quadraticCurveTo(bx - 6, by + 5, bx, by);
    ctx.quadraticCurveTo(bx + 6, by + 5, bx + 17, by - flap);
    ctx.stroke();
  }
}

export function drawScene(ctx, state, time) {
  drawSky(ctx, state, time);
  drawGround(ctx, state, time);
  drawMountains(ctx, state, time);
  drawRunway(ctx, state, time);
  drawScenery(ctx, state, time);
  drawRings(ctx, state, time);
  drawBalloons(ctx, state, time);
  drawClouds(ctx, state);
  drawParticles(ctx, state);
  // Speed lines at high speed.
  if (state.speedKt > 155 && state.airborne) {
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 22; i += 1) {
      const a = (i / 22) * Math.PI * 2 + time * 0.7;
      const r0 = 430 + ((i * 173 + Math.floor(time * 900)) % 260);
      ctx.beginPath();
      ctx.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0 * 0.62);
      ctx.lineTo(W / 2 + Math.cos(a) * (r0 + 74), H / 2 + Math.sin(a) * (r0 + 74) * 0.62);
      ctx.stroke();
    }
  }
}

export function ringScreenPos(state) {
  const ring = nextRing(state);
  if (!ring) return null;
  return project(state, ring.x, ring.z, ring.y);
}
