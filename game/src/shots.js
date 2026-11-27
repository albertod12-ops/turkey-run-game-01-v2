// Deterministic screenshot scenes behind ?shot=start|play|spotted|escaped.
// Each scene is built directly from the real game state (same world, same
// renderer, same HUD as live play) and frozen, so a screenshot is a
// render of the game itself, repeatable for a fixed seed.
import { createWorld } from './world.js';

function dressWorld(w) {
  // Corn already placed by the world; add a few floaters for life.
  w.floaters = [];
  return w;
}

export function stageShot(name, seed) {
  if (name === 'start') {
    const w = createWorld(seed);
    w.state = 'title';
    w.time = 1.4;
    w.best = 1740;
    // Both actors visible flanking the title card (not hidden behind it).
    w.turkey.x = 300;
    w.turkey.y = 700;
    w.turkey.dir = 0;
    w.farmer.x = 1150;
    w.farmer.y = 640;
    w.farmer.dir = Math.PI;
    w.farmer.mode = 'patrol';
    dressWorld(w);
    return w;
  }
  if (name === 'play') {
    const w = createWorld(seed);
    w.state = 'play';
    w.time = 14.5;
    w.score = 320;
    w.lives = 3;
    w.keysTaken = 1;
    w.keys[0].taken = true;
    // Turkey sneaking behind the kitchen table, mid-sneak.
    w.turkey.x = 1010;
    w.turkey.y = 440;
    w.turkey.dir = Math.PI;
    // Farmer mid-patrol in the hallway, cone sweeping toward the kitchen.
    w.farmer.x = 800;
    w.farmer.y = 440;
    w.farmer.dir = 0.5;
    w.farmer.mode = 'patrol';
    w.farmer.wp = 2;
    w.alert = 0.12;
    // One knife mid-telegraph over the hallway, one stuck in the dining room.
    w.knives[0].t = 1.9;
    w.knives[2].stuck = 0.8;
    dressWorld(w);
    return w;
  }
  if (name === 'spotted') {
    const w = createWorld(seed);
    w.state = 'play';
    w.time = 22.0;
    w.score = 480;
    w.lives = 2;
    w.keysTaken = 2;
    w.keys[0].taken = true;
    w.keys[1].taken = true;
    // Turkey caught in the open in the kitchen, cone right on it.
    w.turkey.x = 1120;
    w.turkey.y = 460;
    w.turkey.dir = -Math.PI / 2;
    w.turkey.running = true;
    // Farmer charging in, cone red, alert full.
    w.farmer.x = 980;
    w.farmer.y = 460;
    w.farmer.dir = 0;
    w.farmer.mode = 'chase';
    w.alert = 1;
    w.noise = 82;
    w.message = 'SPOTTED — RUN!';
    w.messageT = 2.6;
    w.floaters = [{ x: 980, y: 426, text: '!', color: '#ff5a4a', t: 0, ttl: 1.4 }];
    return w;
  }
  if (name === 'escaped' || name === 'end') {
    const w = createWorld(seed);
    w.state = 'escaped';
    w.time = 96;
    w.score = 1480;
    w.lives = 2;
    w.keysTaken = 3;
    w.doorOpen = true;
    for (const k of w.keys) k.taken = true;
    w.endScore = 1480;
    w.endTime = 96;
    // Turkey clear of the fridge, still by the open back door;
    // farmer visible bottom-left, outside the end card (polish cycle 1).
    w.turkey.x = 1160;
    w.turkey.y = 280;
    w.turkey.dir = 0;
    w.farmer.x = 180;
    w.farmer.y = 700;
    w.farmer.dir = 0;
    w.farmer.mode = 'patrol';
    dressWorld(w);
    return w;
  }
  return null;
}

export function shotNames() {
  return ['start', 'play', 'spotted', 'escaped'];
}
