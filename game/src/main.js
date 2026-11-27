// Turkey Heist — boot and main loop. Reads ?seed=N and ?shot=<scene> from
// the URL: a shot stages that scene, paints it and stops, so a screenshot
// is a deterministic render of the game. Otherwise it runs the live game.
import { VIEW_W, VIEW_H } from './config.js';
import { createWorld, startHeist, updateWorld, updateCaught } from './world.js';
import { createInput, ACT_GOBBLE, ACT_START, ACT_RESTART, ACT_PAUSE, ACT_MUTE } from './input.js';
import { createAudio } from './audio.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '7') || 7;
const shot = params.get('shot');

const input = createInput(canvas);
const sfx = createAudio();
const muteBtn = document.getElementById('mute');
if (muteBtn) {
  muteBtn.addEventListener('click', () => {
    const muted = sfx.toggleMute();
    muteBtn.textContent = muted ? 'SOUND: OFF (M)' : 'SOUND: ON (M)';
  });
}

let world = createWorld(seed);
world.best = 0;
try {
  world.best = Number(localStorage.getItem('turkey-heist-best') || '0') || 0;
} catch {
  world.best = 0;
}
function saveBest() {
  try {
    localStorage.setItem('turkey-heist-best', String(Math.max(world.best, world.score)));
  } catch { /* storage unavailable: best score is session-only */ }
}
// Debug handle for headless play-tests: window.__heist exposes the world.
window.__heist = { get world() { return world; } };

if (shot) {
  const staged = stageShot(shot, seed);
  if (staged) {
    world = staged;
    drawScene(ctx, world);
    drawScene(ctx, world);
    window.__shotReady = true;
    document.title = `Turkey Heist — shot ${shot}`;
  }
} else {
  world.state = 'title';

  let last = performance.now();
  let paused = false;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const pressed = input.takePressed();
    input.takeClick();

    if (pressed & ACT_MUTE) {
      const muted = sfx.toggleMute();
      const btn = document.getElementById('mute');
      if (btn) btn.textContent = muted ? 'SOUND: OFF (M)' : 'SOUND: ON (M)';
    }
    if (pressed & ACT_PAUSE) {
      if (world.state === 'play') { world.state = 'paused'; paused = true; }
      else if (world.state === 'paused') { world.state = 'play'; paused = false; }
    }

    if (world.state === 'title') {
      world.time += dt;
      if (pressed & ACT_START) {
        sfx.unlock();
        sfx.click();
        world = startHeist(world, (Math.random() * 1e9) | 0);
      }
    } else if (world.state === 'play') {
      const live = {
        move: input.moveVector(),
        run: input.runHeld(),
        gobble: !!(pressed & ACT_GOBBLE),
      };
      updateWorld(world, dt, live, sfx);
      if (world.state === 'caught' || world.state === 'escaped') saveBest();
    } else if (world.state === 'caught') {
      updateCaught(world, dt);
      if (pressed & ACT_RESTART) {
        sfx.click();
        world = startHeist(world, (Math.random() * 1e9) | 0);
      }
    } else if (world.state === 'escaped') {
      world.time += dt;
      if (pressed & ACT_RESTART) {
        sfx.click();
        world = startHeist(world, (Math.random() * 1e9) | 0);
      }
    } else if (world.state === 'paused') {
      // Frozen frame; nothing moves.
    }

    drawScene(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Keep the page honest: no network, no external assets.
window.addEventListener('error', (e) => {
  const el = document.getElementById('err');
  if (el) el.textContent = `Error: ${e.message}`;
});
