// AERION - Sky Courier. Original flight game: deliver dawn post across a
// golden-hour island archipelago, threading glowing courier rings and
// landing back on the home runway before the light goes.
// All tuning lives here so the flight model, renderer and screenshot
// staging agree on the same numbers.

export const VIEW = { width: 1600, height: 900, focal: 980 };
export const ISLAND_RADIUS = 4300;
export const RUNWAY = { x: -650, z: 2650, length: 1500, width: 130, heading: 0 };
export const PLANE = {
  maxSpeedKt: 215,
  stallKt: 58,
  rotateKt: 64,
  maxPitch: 0.46,
  maxBank: 1.05,
  ceilingFt: 9500,
};

export const COURSES = [
  {
    id: 1,
    name: 'Harbour Dawn',
    blurb: 'Six easy rings over the harbour, the lighthouse and the old town. Learn the AERION.',
    timeLimit: 300,
    wind: 0,
    ringRadius: 150,
    rings: [
      [ -650, 1050, 260 ], [ 250, 250, 340 ], [ 1250, -450, 420 ],
      [ 2050, -1250, 520 ], [ 1150, -2050, 460 ], [ -150, -1450, 380 ],
    ],
  },
  {
    id: 2,
    name: 'Volcano Circuit',
    blurb: 'Nine rings around the snowcap and through the pine valleys. Gusts push you sideways.',
    timeLimit: 360,
    wind: 7,
    ringRadius: 128,
    rings: [
      [ -650, 900, 300 ], [ -1450, -100, 520 ], [ -1850, -1250, 760 ],
      [ -900, -2250, 980 ], [ 350, -2550, 880 ], [ 1500, -1950, 700 ],
      [ 2250, -750, 560 ], [ 1650, 650, 460 ], [ 250, 1350, 340 ],
    ],
  },
  {
    id: 3,
    name: 'Golden Hour Grand Tour',
    blurb: 'Twelve tight rings: harbour, city spires, snowcap, canyon river, home before dark.',
    timeLimit: 420,
    wind: 12,
    ringRadius: 108,
    rings: [
      [ -650, 950, 280 ], [ 650, 500, 380 ], [ 1650, -250, 520 ],
      [ 2350, -1150, 640 ], [ 1550, -2150, 820 ], [ 250, -2650, 1020 ],
      [ -1150, -2250, 900 ], [ -2050, -1250, 760 ], [ -2250, 50, 600 ],
      [ -1650, 1150, 480 ], [ -350, 1650, 380 ], [ 850, 1750, 320 ],
    ],
  },
];

export const CONTROLS = [
  ['W / S or Up / Down', 'pitch nose up / down'],
  ['A / D or Left / Right', 'bank and turn'],
  ['Shift / Ctrl', 'throttle up / down'],
  ['Space', 'air brake'],
  ['Mouse drag', 'steer with the mouse'],
  ['C', 'cockpit / chase camera'],
  ['P', 'pause'],
  ['R', 'restart course'],
  ['M', 'mute sound'],
  ['Enter', 'start / confirm'],
];
