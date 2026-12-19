// Keyboard and mouse input. Keys are tracked as a set; mouse drag steers
// (drag right banks right, drag up climbs), clicks hit menu buttons.
export const keys = new Set();
export const mouse = { down: false, x: 0, y: 0, startX: 0, startY: 0, dragX: 0, dragY: 0, clicked: null };

export function attachInput(canvas, onKey) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) onKey(e.code);
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.down = true;
    mouse.startX = mouse.x = ((e.clientX - r.left) / r.width) * 1600;
    mouse.startY = mouse.y = ((e.clientY - r.top) / r.height) * 900;
    mouse.dragX = 0;
    mouse.dragY = 0;
    mouse.clicked = { x: mouse.x, y: mouse.y };
  });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 1600;
    mouse.y = ((e.clientY - r.top) / r.height) * 900;
    if (mouse.down) {
      mouse.dragX = Math.max(-1, Math.min(1, (mouse.x - mouse.startX) / 260));
      mouse.dragY = Math.max(-1, Math.min(1, (mouse.startY - mouse.y) / 220));
    }
  });
  const release = () => { mouse.down = false; mouse.dragX = 0; mouse.dragY = 0; };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointerleave', release);
}

export function readControls() {
  let pitch = 0;
  let bank = 0;
  let throttle = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) pitch += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) pitch -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) bank += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) bank -= 1;
  if (keys.has('ShiftLeft') || keys.has('ShiftRight') || keys.has('Equal')) throttle += 1;
  if (keys.has('ControlLeft') || keys.has('ControlRight') || keys.has('Minus')) throttle -= 1;
  if (mouse.down && Math.abs(mouse.dragX) + Math.abs(mouse.dragY) > 0.04) {
    bank = mouse.dragX;
    pitch = mouse.dragY;
  }
  return { pitch, bank, throttle, brake: keys.has('Space') };
}
