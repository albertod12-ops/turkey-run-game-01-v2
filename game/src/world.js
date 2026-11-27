// Turkey Heist — the world: the turkey, the farmer's patrol, his vision
// cone and line of sight, noise, the three keys, the oven tiles and the
// falling carving knives. Pure logic, no drawing.
import {
  TURKEY_R, TURKEY_WALK, TURKEY_RUN, FARMER_R, FARMER_PATROL, FARMER_CHASE,
  FARMER_SEARCH, CONE_RANGE, CONE_HALF, ALERT_RISE, ALERT_FALL,
  CHASE_LOSE_DELAY, SEARCH_LOOK_TIME, NOISE_RUN_PER_SEC, NOISE_DECAY_PER_SEC,
  NOISE_HEAR_DIST, NOISE_ALERT_AT, CREAK_NOISE, START_LIVES, KEYS_NEEDED,
  KEY_SCORE, CORN_SCORE, ESCAPE_SCORE, OVEN_HEAT_PER_SEC, KNIFE_CYCLE,
  KNIFE_TELEGRAPH, KNIFE_HIT_R, INVULN_TIME, GOBBLE_COOLDOWN, WALLS,
  FURNITURE, OVEN_TILES, KNIFE_SPOTS, CREAKS, KEYS, BACK_DOOR, ESCAPE_SPOT,
  CORN_SPOTS, PATROL, TURKEY_START, HOUSE,
} from './config.js';
import { mulberry32 } from './random.js';

const SOLIDS = [...WALLS, ...FURNITURE];

function circleHitsRect(x, y, r, rect) {
  const cx = Math.max(rect.x, Math.min(x, rect.x + rect.w));
  const cy = Math.max(rect.y, Math.min(y, rect.y + rect.h));
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy < r * r;
}

function pushOutOfRect(x, y, r, rect) {
  const cx = Math.max(rect.x, Math.min(x, rect.x + rect.w));
  const cy = Math.max(rect.y, Math.min(y, rect.y + rect.h));
  let dx = x - cx;
  let dy = y - cy;
  const d2 = dx * dx + dy * dy;
  if (d2 >= r * r) return { x, y };
  if (d2 === 0) {
    // Center inside the rect: push out through the nearest side.
    const left = x - rect.x;
    const right = rect.x + rect.w - x;
    const top = y - rect.y;
    const bottom = rect.y + rect.h - y;
    const m = Math.min(left, right, top, bottom);
    if (m === left) return { x: rect.x - r, y };
    if (m === right) return { x: rect.x + rect.w + r, y };
    if (m === top) return { x, y: rect.y - r };
    return { x, y: rect.y + rect.h + r };
  }
  const d = Math.sqrt(d2);
  const push = (r - d) / d;
  return { x: x + dx * push, y: y + dy * push };
}

// Slab test: does segment (x1,y1)-(x2,y2) cross rect?
function segmentHitsRect(x1, y1, x2, y2, rect) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let tmin = 0;
  let tmax = 1;
  if (Math.abs(dx) < 1e-9) {
    if (x1 < rect.x || x1 > rect.x + rect.w) return false;
  } else {
    let t1 = (rect.x - x1) / dx;
    let t2 = (rect.x + rect.w - x1) / dx;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  if (Math.abs(dy) < 1e-9) {
    if (y1 < rect.y || y1 > rect.y + rect.h) return false;
  } else {
    let t1 = (rect.y - y1) / dy;
    let t2 = (rect.y + rect.h - y1) / dy;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  return true;
}

function hasLineOfSight(x1, y1, x2, y2) {
  for (const s of SOLIDS) {
    if (segmentHitsRect(x1, y1, x2, y2, s)) return false;
  }
  return true;
}

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function moveCircle(pos, dx, dy, r) {
  let { x, y } = pos;
  x += dx;
  y += dy;
  x = Math.max(HOUSE.x + r, Math.min(HOUSE.x + HOUSE.w - r, x));
  y = Math.max(HOUSE.y + r, Math.min(HOUSE.y + HOUSE.h - r, y));
  for (const s of SOLIDS) {
    if (circleHitsRect(x, y, r, s)) {
      const out = pushOutOfRect(x, y, r, s);
      x = out.x;
      y = out.y;
    }
  }
  return { x, y };
}

export function createWorld(seed) {
  const rng = mulberry32(seed || 7);
  const motes = [];
  for (let i = 0; i < 46; i++) {
    motes.push({
      x: HOUSE.x + rng() * HOUSE.w,
      y: HOUSE.y + rng() * HOUSE.h,
      s: 1 + rng() * 2,
      ph: rng() * Math.PI * 2,
    });
  }
  return {
    seed: seed || 7,
    rng,
    state: 'title',
    time: 0,
    score: 0,
    best: 0,
    lives: START_LIVES,
    keysTaken: 0,
    doorOpen: false,
    noise: 0,
    alert: 0,
    heat: 0,
    invuln: 0,
    gobbleCd: 0,
    creakCd: 0,
    message: '',
    messageT: 0,
    floaters: [],
    turkey: { x: TURKEY_START.x, y: TURKEY_START.y, dir: -Math.PI / 2, moving: false, running: false },
    farmer: {
      x: PATROL[0].x, y: PATROL[0].y, dir: 0, mode: 'patrol',
      wp: 1, lastSeen: null, unseenT: 0, lookT: 0, target: null,
      speedMul: 1, chaseMul: 1,
    },
    keys: KEYS.map((k) => ({ ...k, taken: false })),
    corn: CORN_SPOTS.map((c) => ({ ...c, taken: false, bob: rng() * Math.PI * 2 })),
    knives: KNIFE_SPOTS.map((s, i) => ({ x: s.x, y: s.y, t: i * 0.8, stuck: 0 })),
    motes,
    endReason: '',
    endScore: 0,
    endTime: 0,
  };
}

export function startHeist(world, seed) {
  const fresh = createWorld(seed);
  fresh.best = world.best;
  fresh.state = 'play';
  return fresh;
}

function addFloater(w, x, y, text, color) {
  w.floaters.push({ x, y, text, color: color || '#ffe9a8', t: 0, ttl: 1.4 });
  if (w.floaters.length > 12) w.floaters.shift();
}

function showMessage(w, text) {
  w.message = text;
  w.messageT = 2.6;
}

function loseLife(w, reason, sfx) {
  if (w.invuln > 0 || w.state !== 'play') return;
  w.lives -= 1;
  w.heat = 0;
  if (sfx) sfx.caught();
  if (w.lives <= 0) {
    w.state = 'caught';
    w.endReason = reason;
    w.endScore = w.score;
    w.endTime = w.time;
    return;
  }
  addFloater(w, w.turkey.x, w.turkey.y - 30, reason === 'farmer' ? 'CAUGHT!' : reason === 'oven' ? 'BURNED!' : 'KNIFE!', '#ff8a7a');
  w.turkey.x = TURKEY_START.x;
  w.turkey.y = TURKEY_START.y;
  w.turkey.dir = -Math.PI / 2;
  w.farmer.mode = 'patrol';
  w.farmer.wp = 0;
  w.farmer.x = PATROL[0].x;
  w.farmer.y = PATROL[0].y;
  w.farmer.lastSeen = null;
  w.alert = 0;
  w.noise = Math.min(w.noise, 30);
  w.invuln = INVULN_TIME;
}

function turkeySeesFarmer(w) {
  const dx = w.turkey.x - w.farmer.x;
  const dy = w.turkey.y - w.farmer.y;
  const dist = Math.hypot(dx, dy);
  if (dist > CONE_RANGE) return false;
  const ang = Math.atan2(dy, dx);
  if (Math.abs(angleDiff(ang, w.farmer.dir)) > CONE_HALF) return false;
  return hasLineOfSight(w.farmer.x, w.farmer.y, w.turkey.x, w.turkey.y);
}

function stepFarmer(w, dt, sfx) {
  const f = w.farmer;
  const speed = (f.mode === 'chase' ? FARMER_CHASE * f.chaseMul
    : f.mode === 'patrol' ? FARMER_PATROL * f.speedMul
    : FARMER_SEARCH * f.speedMul);
  let tx;
  let ty;
  if (f.mode === 'patrol') {
    tx = PATROL[f.wp].x;
    ty = PATROL[f.wp].y;
  } else if (f.mode === 'chase') {
    tx = w.turkey.x;
    ty = w.turkey.y;
  } else {
    tx = f.target.x;
    ty = f.target.y;
  }
  const dx = tx - f.x;
  const dy = ty - f.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 4) {
    const step = Math.min(dist, speed * dt);
    const nx = f.x + (dx / dist) * step;
    const ny = f.y + (dy / dist) * step;
    const moved = moveCircle({ x: f.x, y: f.y }, nx - f.x, ny - f.y, FARMER_R);
    f.x = moved.x;
    f.y = moved.y;
    f.dir = Math.atan2(dy, dx);
  }
  if (f.mode === 'patrol' && dist < 8) {
    f.wp = (f.wp + 1) % PATROL.length;
  }
  if ((f.mode === 'search' || f.mode === 'investigate') && dist < 10) {
    f.lookT += dt;
    f.dir += dt * 1.4; // scans the room
    const limit = f.mode === 'search' ? SEARCH_LOOK_TIME : 1.5;
    if (f.lookT >= limit) {
      f.mode = 'patrol';
      f.lookT = 0;
      f.target = null;
    }
  }
}

export function updateWorld(w, dt, live, sfx) {
  if (w.state !== 'play') return;
  w.time += dt;
  if (w.invuln > 0) w.invuln -= dt;
  if (w.gobbleCd > 0) w.gobbleCd -= dt;
  if (w.creakCd > 0) w.creakCd -= dt;
  if (w.messageT > 0) w.messageT -= dt;
  for (const fl of w.floaters) fl.t += dt;
  w.floaters = w.floaters.filter((fl) => fl.t < fl.ttl);

  // --- Turkey movement ---
  const mv = live.move || { x: 0, y: 0 };
  const running = !!live.run && (mv.x !== 0 || mv.y !== 0);
  const speed = running ? TURKEY_RUN : TURKEY_WALK;
  const moved = moveCircle(
    { x: w.turkey.x, y: w.turkey.y },
    mv.x * speed * dt, mv.y * speed * dt, TURKEY_R,
  );
  w.turkey.x = moved.x;
  w.turkey.y = moved.y;
  w.turkey.moving = mv.x !== 0 || mv.y !== 0;
  w.turkey.running = running;
  if (w.turkey.moving) w.turkey.dir = Math.atan2(mv.y, mv.x);

  // --- Noise ---
  if (running) {
    w.noise = Math.min(100, w.noise + NOISE_RUN_PER_SEC * dt);
  } else {
    w.noise = Math.max(0, w.noise - NOISE_DECAY_PER_SEC * dt);
  }
  for (const c of CREAKS) {
    if (w.creakCd <= 0 && w.turkey.x > c.x && w.turkey.x < c.x + c.w
      && w.turkey.y > c.y && w.turkey.y < c.y + c.h) {
      w.noise = Math.min(100, w.noise + CREAK_NOISE);
      w.creakCd = 1.0;
      addFloater(w, w.turkey.x, w.turkey.y - 28, 'CREAK!', '#ffd28a');
      if (sfx) sfx.step();
    }
  }

  // --- Gobble: lure the farmer toward the turkey's spot ---
  if (live.gobble && w.gobbleCd <= 0) {
    w.gobbleCd = GOBBLE_COOLDOWN;
    w.noise = 100;
    addFloater(w, w.turkey.x, w.turkey.y - 30, 'GOBBLE!', '#ffe9a8');
    if (sfx) sfx.gobble();
    if (w.farmer.mode !== 'chase') {
      w.farmer.mode = 'investigate';
      w.farmer.target = { x: w.turkey.x, y: w.turkey.y };
      w.farmer.lookT = 0;
    }
  }

  // --- Farmer hears loud noise ---
  const fdist = Math.hypot(w.turkey.x - w.farmer.x, w.turkey.y - w.farmer.y);
  if (w.noise >= NOISE_ALERT_AT && fdist <= NOISE_HEAR_DIST
    && (w.farmer.mode === 'patrol' || w.farmer.mode === 'search')) {
    w.farmer.mode = 'investigate';
    w.farmer.target = { x: w.turkey.x, y: w.turkey.y };
    w.farmer.lookT = 0;
  }

  // --- Vision: spotted? ---
  const seen = turkeySeesFarmer(w);
  if (seen) {
    const before = w.alert;
    w.alert = Math.min(1, w.alert + ALERT_RISE * dt);
    w.farmer.lastSeen = { x: w.turkey.x, y: w.turkey.y };
    w.farmer.unseenT = 0;
    if (before < 1 && w.alert >= 1) {
      w.farmer.mode = 'chase';
      if (sfx) sfx.alert();
      addFloater(w, w.farmer.x, w.farmer.y - 34, '!', '#ff5a4a');
    }
  } else {
    w.alert = Math.max(0, w.alert - ALERT_FALL * dt);
    if (w.farmer.mode === 'chase') {
      w.farmer.unseenT += dt;
      if (w.farmer.unseenT >= CHASE_LOSE_DELAY) {
        w.farmer.mode = 'search';
        w.farmer.target = w.farmer.lastSeen || { x: w.farmer.x, y: w.farmer.y };
        w.farmer.lookT = 0;
      }
    }
  }

  stepFarmer(w, dt, sfx);

  // --- Caught by touch ---
  if (Math.hypot(w.turkey.x - w.farmer.x, w.turkey.y - w.farmer.y) < TURKEY_R + FARMER_R - 2) {
    loseLife(w, 'farmer', sfx);
    if (w.state !== 'play') return;
  }

  // --- Keys ---
  for (const k of w.keys) {
    if (!k.taken && Math.hypot(w.turkey.x - k.x, w.turkey.y - k.y) < 30) {
      k.taken = true;
      w.keysTaken += 1;
      w.score += KEY_SCORE;
      if (sfx) sfx.key();
      addFloater(w, k.x, k.y - 26, `+${KEY_SCORE} ${k.name}`, '#ffd94a');
      w.farmer.speedMul *= 1.08;
      w.farmer.chaseMul *= 1.05;
      for (const kn of w.knives) kn.t = Math.max(0, kn.t - 0.2);
      if (w.keysTaken >= KEYS_NEEDED) {
        w.doorOpen = true;
        showMessage(w, 'BACK DOOR UNLOCKED — RUN FOR IT!');
        if (sfx) sfx.key();
      } else {
        showMessage(w, `${k.name} FOUND — ${KEYS_NEEDED - w.keysTaken} TO GO`);
      }
    }
  }

  // --- Corn ---
  for (const c of w.corn) {
    if (!c.taken && Math.hypot(w.turkey.x - c.x, w.turkey.y - c.y) < 26) {
      c.taken = true;
      w.score += CORN_SCORE;
      if (sfx) sfx.corn();
    }
  }

  // --- Oven tiles burn ---
  const onOven = w.turkey.x > OVEN_TILES.x && w.turkey.x < OVEN_TILES.x + OVEN_TILES.w
    && w.turkey.y > OVEN_TILES.y && w.turkey.y < OVEN_TILES.y + OVEN_TILES.h;
  if (onOven) {
    w.heat = Math.min(1, w.heat + OVEN_HEAT_PER_SEC * dt);
    if (w.heat >= 1) {
      loseLife(w, 'oven', sfx);
      if (w.state !== 'play') return;
    }
  } else {
    w.heat = Math.max(0, w.heat - dt * 2.2);
  }

  // --- Falling carving knives ---
  for (const kn of w.knives) {
    if (kn.stuck > 0) {
      kn.stuck -= dt;
      continue;
    }
    kn.t += dt;
    if (kn.t >= KNIFE_CYCLE) {
      kn.t = 0;
      kn.stuck = 1.1;
      if (sfx) sfx.knife();
      if (Math.hypot(w.turkey.x - kn.x, w.turkey.y - kn.y) < KNIFE_HIT_R) {
        loseLife(w, 'knife', sfx);
        if (w.state !== 'play') return;
      }
    }
  }

  // --- Escape through the back door ---
  if (w.doorOpen && Math.hypot(w.turkey.x - ESCAPE_SPOT.x, w.turkey.y - ESCAPE_SPOT.y) < ESCAPE_SPOT.r) {
    const bonus = Math.max(0, Math.round(300 - w.time) * 2);
    w.score += ESCAPE_SCORE + bonus;
    w.state = 'escaped';
    w.endScore = w.score;
    w.endTime = w.time;
    if (sfx) sfx.escaped();
  }
}

// The caught end screen animates the farmer's grab.
export function updateCaught(w, dt) {
  w.time += dt;
}
