// Keyboard and pointer input for Turkey Heist. Movement keys are read
// as a held set (the world steers from it every frame); single presses
// fire once through takePressed. Clicks start, restart and gobble.
export const ACT_GOBBLE = 1;
export const ACT_START = 2;
export const ACT_RESTART = 4;
export const ACT_PAUSE = 8;
export const ACT_MUTE = 16;

export function createInput(canvas) {
  const held = new Set();
  let pressed = 0;
  let click = null;

  function keyName(e) {
    const k = e.key;
    if (k === ' ' || k.startsWith('Arrow')) e.preventDefault();
    return k;
  }

  window.addEventListener('keydown', (e) => {
    const k = keyName(e);
    if (e.repeat) return;
    held.add(k);
    if (k === 'g' || k === 'G') pressed |= ACT_GOBBLE;
    if (k === ' ' || k === 'Enter') pressed |= ACT_START | ACT_RESTART;
    if (k === 'p' || k === 'P' || k === 'Escape') pressed |= ACT_PAUSE;
    if (k === 'm' || k === 'M') pressed |= ACT_MUTE;
    if (k === 'r' || k === 'R') pressed |= ACT_RESTART;
  });
  window.addEventListener('keyup', (e) => held.delete(keyName(e)));

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    click = {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
    pressed |= ACT_START | ACT_RESTART;
  });

  function moveVector() {
    let x = 0;
    let y = 0;
    if (held.has('ArrowLeft') || held.has('a') || held.has('A')) x -= 1;
    if (held.has('ArrowRight') || held.has('d') || held.has('D')) x += 1;
    if (held.has('ArrowUp') || held.has('w') || held.has('W')) y -= 1;
    if (held.has('ArrowDown') || held.has('s') || held.has('S')) y += 1;
    if (x !== 0 && y !== 0) {
      const inv = 1 / Math.SQRT2;
      x *= inv;
      y *= inv;
    }
    return { x, y };
  }

  return {
    moveVector,
    runHeld() {
      return held.has('Shift');
    },
    takePressed() {
      const p = pressed;
      pressed = 0;
      return p;
    },
    takeClick() {
      const c = click;
      click = null;
      return c;
    },
    clear() {
      pressed = 0;
      click = null;
    },
  };
}
