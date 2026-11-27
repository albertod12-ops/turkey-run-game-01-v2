// Turkey Heist — every pixel on the canvas: the farmhouse floor, the
// furniture, the turkey, the farmer and his vision cone, the HUD, the
// title and end screens. Drawn top-down, one frame at a time.
import {
  VIEW_W, VIEW_H, HUD_H, HOUSE, WALLS, FURNITURE, OVEN_TILES, KNIFE_SPOTS,
  KNIFE_CYCLE, KNIFE_TELEGRAPH, CREAKS, KEYS, BACK_DOOR, ESCAPE_SPOT,
  PATROL, PALETTE, CONE_RANGE,
} from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function text(ctx, s, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawFloor(ctx, w) {
  // Wood planks across the whole house, shade varying plank by plank.
  ctx.fillStyle = PALETTE.floorA;
  ctx.fillRect(HOUSE.x, HOUSE.y, HOUSE.w, HOUSE.h);
  const rng = w.rng;
  const plankH = 34;
  ctx.save();
  ctx.beginPath();
  ctx.rect(HOUSE.x, HOUSE.y, HOUSE.w, HOUSE.h);
  ctx.clip();
  for (let y = HOUSE.y; y < HOUSE.y + HOUSE.h; y += plankH) {
    const shade = 0.9 + ((y / plankH) % 3) * 0.06;
    ctx.fillStyle = shade > 1 ? '#c08a52' : shade > 0.95 ? '#b3814a' : '#a1713f';
    ctx.fillRect(HOUSE.x, y, HOUSE.w, plankH - 2);
    ctx.fillStyle = 'rgba(60,30,8,0.25)';
    ctx.fillRect(HOUSE.x, y + plankH - 2, HOUSE.w, 2);
    // Plank joints.
    const jx = HOUSE.x + (((y / plankH) * 389) % 900);
    ctx.fillRect(jx, y, 2, plankH - 2);
  }
  // Kitchen checkerboard tiles (right room).
  const kx = 868;
  const tile = 46;
  for (let y = HOUSE.y; y < HOUSE.y + HOUSE.h; y += tile) {
    for (let x = kx; x < HOUSE.x + HOUSE.w; x += tile) {
      const even = ((x - kx) / tile + (y - HOUSE.y) / tile) % 2 === 0;
      ctx.fillStyle = even ? 'rgba(201,111,74,0.55)' : 'rgba(232,217,176,0.55)';
      ctx.fillRect(x, y, tile - 1, tile - 1);
    }
  }
  // Rugs: dining rug under the table, hallway runner, kitchen mat.
  ctx.fillStyle = PALETTE.rugRed;
  rr(ctx, 96, 480, 280, 132, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 4;
  rr(ctx, 106, 490, 260, 112, 8);
  ctx.stroke();
  ctx.fillStyle = '#7d2e20';
  rr(ctx, 620, 120, 130, 480, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 3;
  rr(ctx, 628, 128, 114, 464, 8);
  ctx.stroke();
  ctx.fillStyle = '#8a6a3a';
  rr(ctx, 1080, 640, 130, 60, 8);
  ctx.fill();
  // Dust motes drifting in the lamplight.
  for (const m of w.motes) {
    const a = 0.12 + 0.1 * Math.sin(w.time * 0.7 + m.ph);
    ctx.fillStyle = `rgba(255,240,200,${Math.max(0.04, a)})`;
    ellipse(ctx, m.x + Math.sin(w.time * 0.3 + m.ph) * 6, m.y, m.s, m.s);
    ctx.fill();
  }
  // Pantry flour sack and a basket of apples by the dining sideboard,
  // so no corner of the house is bare floor.
  ctx.fillStyle = '#d9c9a8';
  ellipse(ctx, 250, 300, 26, 20);
  ctx.fill();
  ctx.fillStyle = '#b8a888';
  ellipse(ctx, 250, 292, 20, 10);
  ctx.fill();
  ctx.fillStyle = '#8a5a30';
  ellipse(ctx, 480, 640, 24, 16);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 472, 636, 7, 6);
  ctx.fill();
  ctx.fillStyle = '#e8a33d';
  ellipse(ctx, 488, 638, 7, 6);
  ctx.fill();
  ctx.fillStyle = '#6b8e3a';
  ellipse(ctx, 480, 630, 6, 5);
  ctx.fill();
  // Room labels painted on the floor.
  ctx.save();
  ctx.globalAlpha = 0.5;
  text(ctx, 'PANTRY', 290, 350, '800 15px Trebuchet MS', '#5d3a1a', 'center');
  text(ctx, 'DINING ROOM', 290, 440, '800 15px Trebuchet MS', '#5d3a1a', 'center');
  text(ctx, 'HALL', 685, 130, '800 15px Trebuchet MS', '#5d3a1a', 'center');
  text(ctx, 'KITCHEN', 1060, 250, '800 15px Trebuchet MS', '#7a3a20', 'center');
  ctx.restore();
  ctx.restore();
}

function drawWalls(ctx) {
  for (const wall of WALLS) {
    ctx.fillStyle = PALETTE.wallSide;
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.fillStyle = PALETTE.wallTop;
    ctx.fillRect(wall.x, wall.y, wall.w, 5);
  }
  // Windows on the top wall: night sky, moon, curtains.
  for (const wx of [180, 980]) {
    ctx.fillStyle = '#1c2f4a';
    ctx.fillRect(wx, 78, 110, 14);
    ctx.fillStyle = '#f5e6c4';
    ctx.beginPath();
    ctx.arc(wx + 82, 85, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a83c2a';
    ctx.fillRect(wx - 6, 74, 14, 20);
    ctx.fillRect(wx + 102, 74, 14, 20);
  }
  // Wall pictures in the hallway.
  for (const [px, py, c] of [[600, 200, '#3a6ea5'], [600, 620, '#6b8e3a'], [800, 200, '#a83c2a']]) {
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(px, py, 34, 26);
    ctx.fillStyle = c;
    ctx.fillRect(px + 3, py + 3, 28, 20);
    ctx.fillStyle = '#f5e6c4';
    ctx.fillRect(px + 8, py + 9, 18, 8);
  }
  // Wall clock in the hallway.
  ctx.fillStyle = '#f5e6c4';
  ellipse(ctx, 830, 160, 16, 16);
  ctx.fill();
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(830, 160, 16, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(830, 160);
  ctx.lineTo(830, 148);
  ctx.moveTo(830, 160);
  ctx.lineTo(840, 163);
  ctx.stroke();
  // Back door on the right wall (locked red, open green).
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(BACK_DOOR.x - 4, BACK_DOOR.y - 6, 24, BACK_DOOR.h + 12);
}

function drawOvenTiles(ctx, w) {
  const pulse = 0.5 + 0.3 * Math.sin(w.time * 5);
  const g = ctx.createRadialGradient(
    OVEN_TILES.x + OVEN_TILES.w / 2, OVEN_TILES.y + OVEN_TILES.h / 2, 6,
    OVEN_TILES.x + OVEN_TILES.w / 2, OVEN_TILES.y + OVEN_TILES.h / 2, 80,
  );
  g.addColorStop(0, `rgba(255,120,30,${0.5 + pulse * 0.25})`);
  g.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = g;
  ctx.fillRect(OVEN_TILES.x - 40, OVEN_TILES.y - 40, OVEN_TILES.w + 80, OVEN_TILES.h + 80);
  ctx.fillStyle = '#3a1c08';
  ctx.fillRect(OVEN_TILES.x, OVEN_TILES.y, OVEN_TILES.w, OVEN_TILES.h);
  ctx.strokeStyle = `rgba(255,140,40,${0.6 + pulse * 0.3})`;
  ctx.lineWidth = 3;
  ctx.strokeRect(OVEN_TILES.x + 2, OVEN_TILES.y + 2, OVEN_TILES.w - 4, OVEN_TILES.h - 4);
  ctx.beginPath();
  ctx.moveTo(OVEN_TILES.x + OVEN_TILES.w / 2, OVEN_TILES.y);
  ctx.lineTo(OVEN_TILES.x + OVEN_TILES.w / 2, OVEN_TILES.y + OVEN_TILES.h);
  ctx.moveTo(OVEN_TILES.x, OVEN_TILES.y + OVEN_TILES.h / 2);
  ctx.lineTo(OVEN_TILES.x + OVEN_TILES.w, OVEN_TILES.y + OVEN_TILES.h / 2);
  ctx.stroke();
  text(ctx, 'HOT', OVEN_TILES.x + OVEN_TILES.w / 2, OVEN_TILES.y + OVEN_TILES.h / 2, '800 13px Trebuchet MS', '#ffb347', 'center');
  if (w.heat > 0.25) {
    text(ctx, 'HOT!', w.turkey.x, w.turkey.y - 34, '900 18px Trebuchet MS', '#ff6a3a', 'center');
  }
}

function drawCreaks(ctx) {
  for (const c of CREAKS) {
    ctx.fillStyle = 'rgba(46,28,14,0.35)';
    ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.strokeStyle = 'rgba(255,210,138,0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(c.x + 1, c.y + 1, c.w - 2, c.h - 2);
    ctx.fillStyle = 'rgba(255,210,138,0.7)';
    ctx.beginPath();
    ctx.moveTo(c.x + 6, c.y + c.h / 2);
    ctx.lineTo(c.x + c.w - 6, c.y + c.h / 2);
    ctx.stroke();
  }
}

function drawCone(ctx, w) {
  const f = w.farmer;
  const chasing = f.mode === 'chase' || w.alert >= 1;
  const base = chasing ? '255,70,50' : '255,214,110';
  const alpha = chasing ? 0.52 : 0.44;
  // Clip to the house: the cone must never leak into the dark margin
  // below the floor (polish cycle 2 — stray edge lines at the bottom).
  ctx.save();
  ctx.beginPath();
  ctx.rect(HOUSE.x, HOUSE.y, HOUSE.w, HOUSE.h);
  ctx.clip();
  const grad = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, CONE_RANGE);
  grad.addColorStop(0, `rgba(${base},${alpha})`);
  grad.addColorStop(1, `rgba(${base},0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(f.x, f.y);
  ctx.arc(f.x, f.y, CONE_RANGE, f.dir - 0.66, f.dir + 0.66);
  ctx.closePath();
  ctx.fill();
  // Bright inner wedge so the cone reads even at contact-sheet size.
  const inner = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, CONE_RANGE * 0.62);
  inner.addColorStop(0, `rgba(${base},${chasing ? 0.46 : 0.38})`);
  inner.addColorStop(1, `rgba(${base},0)`);
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.moveTo(f.x, f.y);
  ctx.arc(f.x, f.y, CONE_RANGE * 0.62, f.dir - 0.5, f.dir + 0.5);
  ctx.closePath();
  ctx.fill();
  // Full wedge outline (arc + both radial edges) so the cone shape reads
  // on light tiles, not just its gradient.
  ctx.strokeStyle = `rgba(${base},0.85)`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(f.x, f.y, CONE_RANGE, f.dir - 0.66, f.dir + 0.66);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(f.x, f.y);
  ctx.lineTo(f.x + Math.cos(f.dir - 0.66) * CONE_RANGE, f.y + Math.sin(f.dir - 0.66) * CONE_RANGE);
  ctx.moveTo(f.x, f.y);
  ctx.lineTo(f.x + Math.cos(f.dir + 0.66) * CONE_RANGE, f.y + Math.sin(f.dir + 0.66) * CONE_RANGE);
  ctx.stroke();
  ctx.restore();
}

function drawFurniture(ctx, w) {
  for (const f of FURNITURE) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    rr(ctx, f.x + 4, f.y + 6, f.w, f.h, 6);
    ctx.fill();
    if (f.kind === 'shelf') {
      ctx.fillStyle = '#6b421f';
      rr(ctx, f.x, f.y, f.w, f.h, 4);
      ctx.fill();
      ctx.fillStyle = '#c96f4a';
      ctx.fillRect(f.x + 6, f.y + 6, f.w - 12, 8);
      ctx.fillStyle = '#3a6ea5';
      ctx.fillRect(f.x + 10, f.y + 18, 16, 12);
      ctx.fillStyle = '#6b8e3a';
      ctx.fillRect(f.x + 34, f.y + 18, 16, 12);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(f.x + 58, f.y + 18, 16, 12);
    } else if (f.kind === 'crate') {
      ctx.fillStyle = '#8a5a30';
      rr(ctx, f.x, f.y, f.w, f.h, 4);
      ctx.fill();
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 3;
      ctx.strokeRect(f.x + 4, f.y + 4, f.w - 8, f.h - 8);
      ctx.beginPath();
      ctx.moveTo(f.x + 4, f.y + 4);
      ctx.lineTo(f.x + f.w - 4, f.y + f.h - 4);
      ctx.moveTo(f.x + f.w - 4, f.y + 4);
      ctx.lineTo(f.x + 4, f.y + f.h - 4);
      ctx.stroke();
      ctx.fillStyle = '#e8a33d';
      ellipse(ctx, f.x + f.w / 2, f.y + f.h / 2, 12, 9);
      ctx.fill();
    } else if (f.kind === 'barrel') {
      ctx.fillStyle = '#7d5228';
      ellipse(ctx, f.x + f.w / 2, f.y + f.h / 2, f.w / 2, f.h / 2);
      ctx.fill();
      ctx.strokeStyle = '#4a2c10';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(f.x + f.w / 2, f.y + f.h / 2, f.w / 2 - 4, f.h / 2 - 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (f.kind === 'table') {
      ctx.fillStyle = '#7d5228';
      rr(ctx, f.x, f.y, f.w, f.h, 8);
      ctx.fill();
      ctx.fillStyle = '#f5e6c4';
      rr(ctx, f.x + 10, f.y + 10, f.w - 20, f.h - 20, 6);
      ctx.fill();
      ctx.fillStyle = '#b03a2e';
      ellipse(ctx, f.x + f.w * 0.3, f.y + f.h * 0.4, 14, 10);
      ctx.fill();
      ctx.fillStyle = '#3a6ea5';
      ellipse(ctx, f.x + f.w * 0.7, f.y + f.h * 0.55, 14, 10);
      ctx.fill();
      ctx.fillStyle = '#d9a441';
      ellipse(ctx, f.x + f.w * 0.5, f.y + f.h * 0.75, 10, 7);
      ctx.fill();
    } else if (f.kind === 'chair') {
      ctx.fillStyle = '#5d3a1a';
      rr(ctx, f.x, f.y, f.w, f.h, 5);
      ctx.fill();
      ctx.fillStyle = '#a83c2a';
      rr(ctx, f.x + 5, f.y + 5, f.w - 10, f.h - 10, 4);
      ctx.fill();
    } else if (f.kind === 'sideboard') {
      ctx.fillStyle = '#6b421f';
      rr(ctx, f.x, f.y, f.w, f.h, 5);
      ctx.fill();
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(f.x + 12, f.y + 8, 20, 26);
      ctx.fillStyle = '#3a6ea5';
      ctx.fillRect(f.x + 44, f.y + 8, 20, 26);
      ctx.fillStyle = '#6b8e3a';
      ctx.fillRect(f.x + 76, f.y + 8, 20, 26);
    } else if (f.kind === 'sofa') {
      ctx.fillStyle = '#3a6ea5';
      rr(ctx, f.x, f.y, f.w, f.h, 10);
      ctx.fill();
      ctx.fillStyle = '#2c5378';
      rr(ctx, f.x + 8, f.y + 8, (f.w - 24) / 2, f.h - 16, 6);
      ctx.fill();
      rr(ctx, f.x + 16 + (f.w - 24) / 2, f.y + 8, (f.w - 24) / 2, f.h - 16, 6);
      ctx.fill();
    } else if (f.kind === 'rack') {
      ctx.fillStyle = '#5d3a1a';
      rr(ctx, f.x, f.y, f.w, f.h, 6);
      ctx.fill();
      ctx.fillStyle = '#a83c2a';
      ctx.beginPath();
      ctx.moveTo(f.x + 8, f.y + 10);
      ctx.lineTo(f.x + 26, f.y + 44);
      ctx.lineTo(f.x + 44, f.y + 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a6ea5';
      ellipse(ctx, f.x + f.w / 2, f.y + f.h / 2 + 8, 12, 9);
      ctx.fill();
    } else if (f.kind === 'bench') {
      ctx.fillStyle = '#7d5228';
      rr(ctx, f.x, f.y, f.w, f.h, 6);
      ctx.fill();
      ctx.fillStyle = '#a83c2a';
      rr(ctx, f.x + 6, f.y + 6, f.w - 12, f.h - 12, 4);
      ctx.fill();
    } else if (f.kind === 'stove') {
      ctx.fillStyle = '#3a3a3a';
      rr(ctx, f.x, f.y, f.w, f.h, 6);
      ctx.fill();
      ctx.fillStyle = '#222';
      ellipse(ctx, f.x + 35, f.y + 28, 16, 14);
      ctx.fill();
      ellipse(ctx, f.x + 75, f.y + 28, 16, 14);
      ctx.fill();
      ellipse(ctx, f.x + 115, f.y + 28, 16, 14);
      ctx.fill();
      ctx.fillStyle = '#ff7a2a';
      ellipse(ctx, f.x + 35, f.y + 28, 9, 7);
      ctx.fill();
      ellipse(ctx, f.x + 115, f.y + 28, 9, 7);
      ctx.fill();
    } else if (f.kind === 'fridge') {
      ctx.fillStyle = '#cfd8dc';
      rr(ctx, f.x, f.y, f.w, f.h, 5);
      ctx.fill();
      ctx.strokeStyle = '#8a9a9a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y + f.h / 2);
      ctx.lineTo(f.x + f.w, f.y + f.h / 2);
      ctx.stroke();
      ctx.fillStyle = '#b03a2e';
      ctx.fillRect(f.x + 8, f.y + 12, 8, 10);
      ctx.fillStyle = '#3a6ea5';
      ctx.fillRect(f.x + 22, f.y + 12, 8, 10);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(f.x + 36, f.y + 12, 8, 10);
    } else if (f.kind === 'counter') {
      ctx.fillStyle = '#8a8a7a';
      rr(ctx, f.x, f.y, f.w, f.h, 5);
      ctx.fill();
      ctx.fillStyle = '#6b6b5e';
      rr(ctx, f.x + 4, f.y + 4, f.w - 8, f.h - 8, 4);
      ctx.fill();
      ctx.fillStyle = '#3a3a3a';
      ellipse(ctx, f.x + f.w / 2, f.y + f.h / 2, 14, 11);
      ctx.fill();
    } else if (f.kind === 'island') {
      ctx.fillStyle = '#7d5228';
      rr(ctx, f.x, f.y, f.w, f.h, 8);
      ctx.fill();
      ctx.fillStyle = '#c96f4a';
      ellipse(ctx, f.x + 50, f.y + f.h / 2, 18, 12);
      ctx.fill();
      ctx.fillStyle = '#6b8e3a';
      ellipse(ctx, f.x + 130, f.y + f.h / 2, 18, 12);
      ctx.fill();
    }
  }
}

function drawPickups(ctx, w) {
  for (const k of w.keys) {
    if (k.taken) continue;
    const bob = Math.sin(w.time * 3 + k.id * 2) * 3;
    const glow = ctx.createRadialGradient(k.x, k.y + bob, 2, k.x, k.y + bob, 34);
    glow.addColorStop(0, 'rgba(255,217,74,0.55)');
    glow.addColorStop(1, 'rgba(255,217,74,0)');
    ctx.fillStyle = glow;
    ellipse(ctx, k.x, k.y + bob, 34, 34);
    ctx.fill();
    ctx.strokeStyle = '#ffd94a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(k.x, k.y + bob, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(k.x + 6, k.y + bob + 6);
    ctx.lineTo(k.x + 16, k.y + bob + 16);
    ctx.moveTo(k.x + 11, k.y + bob + 11);
    ctx.lineTo(k.x + 16, k.y + bob + 6);
    ctx.moveTo(k.x + 11, k.y + bob + 11);
    ctx.lineTo(k.x + 6, k.y + bob + 16);
    ctx.stroke();
  }
  for (const c of w.corn) {
    if (c.taken) continue;
    const bob = Math.sin(w.time * 2.5 + c.bob) * 2;
    ctx.fillStyle = '#e8a33d';
    ellipse(ctx, c.x, c.y + bob, 8, 11);
    ctx.fill();
    ctx.fillStyle = '#f5c65c';
    ellipse(ctx, c.x - 2, c.y + bob - 2, 4, 6);
    ctx.fill();
    ctx.fillStyle = '#6b8e3a';
    ctx.beginPath();
    ctx.moveTo(c.x - 4, c.y + bob - 10);
    ctx.lineTo(c.x + 4, c.y + bob - 10);
    ctx.lineTo(c.x, c.y + bob - 4);
    ctx.closePath();
    ctx.fill();
  }
  // Back door: red padlock while locked, green open glow once unlocked.
  const d = BACK_DOOR;
  if (w.doorOpen) {
    const glow = ctx.createRadialGradient(ESCAPE_SPOT.x, ESCAPE_SPOT.y, 4, ESCAPE_SPOT.x, ESCAPE_SPOT.y, 70);
    glow.addColorStop(0, 'rgba(120,220,100,0.5)');
    glow.addColorStop(1, 'rgba(120,220,100,0)');
    ctx.fillStyle = glow;
    ellipse(ctx, ESCAPE_SPOT.x, ESCAPE_SPOT.y, 70, 70);
    ctx.fill();
    ctx.fillStyle = '#2e7d32';
    ctx.fillRect(d.x - 2, d.y, 14, d.h);
    text(ctx, 'EXIT', ESCAPE_SPOT.x - 64, ESCAPE_SPOT.y + 64, '900 16px Trebuchet MS', '#7dff8a', 'center');
  } else {
    ctx.fillStyle = '#8a2a20';
    ctx.fillRect(d.x - 2, d.y, 14, d.h);
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.arc(d.x + 5, d.y + d.h / 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a2a20';
    ctx.fillRect(d.x + 2, d.y + d.h / 2 - 2, 6, 8);
  }
}

function drawKnives(ctx, w) {
  for (const kn of w.knives) {
    const phase = kn.t;
    const telegraph = phase > KNIFE_CYCLE - KNIFE_TELEGRAPH && kn.stuck <= 0;
    if (kn.stuck > 0) {
      // Knife stuck in the floorboards.
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ellipse(ctx, kn.x, kn.y + 4, 16, 6);
      ctx.fill();
      ctx.fillStyle = '#d7dde3';
      ctx.beginPath();
      ctx.moveTo(kn.x - 5, kn.y - 26);
      ctx.lineTo(kn.x + 5, kn.y - 26);
      ctx.lineTo(kn.x, kn.y + 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(kn.x - 4, kn.y - 36, 8, 12);
    } else if (telegraph) {
      const grow = (phase - (KNIFE_CYCLE - KNIFE_TELEGRAPH)) / KNIFE_TELEGRAPH;
      ctx.fillStyle = `rgba(0,0,0,${0.2 + grow * 0.35})`;
      ellipse(ctx, kn.x, kn.y, 10 + grow * 8, 6 + grow * 4);
      ctx.fill();
      text(ctx, '!', kn.x, kn.y - 22 - grow * 6, '900 22px Trebuchet MS', '#ff5a4a', 'center');
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ellipse(ctx, kn.x, kn.y, 12, 5);
      ctx.fill();
    }
  }
}

function drawTurkey(ctx, w) {
  const t = w.turkey;
  const blink = w.invuln > 0 && Math.floor(w.time * 10) % 2 === 0;
  if (blink) return;
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 2, 4, 18, 12);
  ctx.fill();
  ctx.rotate(t.dir + Math.PI / 2);
  // Tail fan behind.
  for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#6b3f1c' : '#8a5a30';
    ctx.beginPath();
    ctx.ellipse(i * 8, -18, 6, 16, i * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(i * 8, -30, 3.5, 6, i * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  // Body.
  ctx.fillStyle = '#7a4a21';
  ellipse(ctx, 0, 0, 15, 18);
  ctx.fill();
  ctx.fillStyle = '#5d3517';
  ellipse(ctx, -8, 2, 6, 10);
  ctx.fill();
  ellipse(ctx, 8, 2, 6, 10);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#c98a4a';
  ellipse(ctx, 0, -20, 8, 8);
  ctx.fill();
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(-4, -26);
  ctx.lineTo(4, -26);
  ctx.lineTo(0, -18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 2, -14, 2.5, 4);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, -3, -22, 1.6, 1.6);
  ctx.fill();
  ctx.fillStyle = '#f5e6c4';
  ctx.beginPath();
  ctx.arc(5, -23, 2, 0, Math.PI * 2);
  ctx.fill();
  // Feet, stepping while moving.
  if (t.moving) {
    const step = Math.sin(w.time * 14) * 4;
    ctx.fillStyle = '#e8862e';
    ellipse(ctx, -6, 16 + step * 0.4, 3, 5);
    ctx.fill();
    ellipse(ctx, 6, 16 - step * 0.4, 3, 5);
    ctx.fill();
  }
  ctx.restore();
  if (t.running) {
    ctx.strokeStyle = 'rgba(255,233,168,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(t.x - 22, t.y - 8);
    ctx.lineTo(t.x - 30, t.y - 8);
    ctx.moveTo(t.x - 22, t.y + 6);
    ctx.lineTo(t.x - 30, t.y + 6);
    ctx.stroke();
  }
}

function drawFarmer(ctx, w) {
  const f = w.farmer;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 2, 5, 19, 13);
  ctx.fill();
  ctx.rotate(f.dir + Math.PI / 2);
  // Dark rim so the farmer pops against the red rug and the tiles.
  ctx.fillStyle = '#2e1c0e';
  ellipse(ctx, 0, 0, 18, 20);
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#3a2a1a';
  ellipse(ctx, -8, 14, 5, 8);
  ctx.fill();
  ellipse(ctx, 8, 14, 5, 8);
  ctx.fill();
  // Overalls + shirt.
  ctx.fillStyle = '#b03a2e';
  ellipse(ctx, 0, 0, 16, 18);
  ctx.fill();
  ctx.fillStyle = '#3a6ea5';
  rr(ctx, -11, -4, 22, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#2c5378';
  ctx.fillRect(-11, -4, 6, 20);
  ctx.fillRect(5, -4, 6, 20);
  // Head + straw hat.
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, 0, -20, 9, 9);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 0, -22, 15, 6);
  ctx.fill();
  ctx.fillStyle = '#b98a2e';
  ellipse(ctx, 0, -25, 8, 5);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, -4, -22, 1.6, 1.6);
  ctx.fill();
  ellipse(ctx, 4, -22, 1.6, 1.6);
  ctx.fill();
  ctx.restore();
  if (f.mode === 'chase' || w.alert >= 1) {
    ctx.fillStyle = '#ff5a4a';
    ctx.beginPath();
    ctx.arc(f.x + 24, f.y - 30, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '!', f.x + 24, f.y - 29, '900 16px Trebuchet MS', '#fff', 'center');
  }
}

function drawFloaters(ctx, w) {
  for (const fl of w.floaters) {
    const a = 1 - fl.t / fl.ttl;
    ctx.globalAlpha = a;
    text(ctx, fl.text, fl.x, fl.y - fl.t * 26, '900 15px Trebuchet MS', fl.color, 'center');
    ctx.globalAlpha = 1;
  }
}

function drawHUD(ctx, w) {
  ctx.fillStyle = '#2e1c0e';
  ctx.fillRect(0, 0, VIEW_W, HUD_H);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, HUD_H - 4, VIEW_W, 4);
  text(ctx, 'TURKEY HEIST', 20, 26, '900 24px Trebuchet MS', '#ffd94a');
  text(ctx, 'KITCHEN SNEAK', 20, 54, '800 12px Trebuchet MS', '#c98a4a');
  text(ctx, 'SCORE', 250, 22, '800 12px Trebuchet MS', '#c98a4a');
  text(ctx, String(w.score), 250, 52, '900 26px Trebuchet MS', '#ffe9a8');
  // Keys.
  text(ctx, 'KEYS', 400, 22, '800 12px Trebuchet MS', '#c98a4a');
  for (let i = 0; i < 3; i++) {
    const kx = 420 + i * 34;
    const taken = i < w.keysTaken;
    ctx.strokeStyle = taken ? '#ffd94a' : '#6b5a44';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(kx, 50, 8, 0, Math.PI * 2);
    ctx.stroke();
    if (taken) {
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath();
      ctx.arc(kx, 50, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2e1c0e';
      ctx.fillRect(kx + 4, 47, 10, 5);
    }
  }
  // Hearts.
  text(ctx, 'LIVES', 540, 22, '800 12px Trebuchet MS', '#c98a4a');
  for (let i = 0; i < 3; i++) {
    const hx = 560 + i * 30;
    ctx.fillStyle = i < w.lives ? '#e84a5a' : '#4a3524';
    ctx.beginPath();
    ctx.arc(hx - 5, 46, 7, 0, Math.PI * 2);
    ctx.arc(hx + 5, 46, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 11, 48);
    ctx.lineTo(hx + 11, 48);
    ctx.lineTo(hx, 60);
    ctx.closePath();
    ctx.fill();
  }
  // Noise meter.
  text(ctx, 'NOISE', 660, 22, '800 12px Trebuchet MS', '#c98a4a');
  ctx.fillStyle = '#4a3524';
  rr(ctx, 660, 38, 150, 16, 8);
  ctx.fill();
  const nfrac = w.noise / 100;
  ctx.fillStyle = nfrac > 0.55 ? '#ff5a4a' : nfrac > 0.25 ? '#ffb347' : '#7dff8a';
  if (nfrac > 0.01) {
    rr(ctx, 660, 38, Math.max(10, 150 * nfrac), 16, 8);
    ctx.fill();
  }
  text(ctx, w.noise >= 55 ? 'LOUD!' : w.noise >= 25 ? 'RISKY' : 'SILENT', 820, 48, '800 12px Trebuchet MS', '#ffe9a8');
  // Alert state.
  const alertLabel = w.farmer.mode === 'chase' ? 'CHASED!' : w.alert > 0.25 ? 'SEEN!' : 'HIDDEN';
  const alertColor = w.farmer.mode === 'chase' ? '#ff5a4a' : w.alert > 0.25 ? '#ffb347' : '#7dff8a';
  text(ctx, 'FARMER', 920, 22, '800 12px Trebuchet MS', '#c98a4a');
  text(ctx, alertLabel, 920, 52, '900 22px Trebuchet MS', alertColor);
  if (w.alert > 0.02 && w.farmer.mode !== 'chase') {
    ctx.fillStyle = '#4a3524';
    rr(ctx, 1020, 42, 90, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    rr(ctx, 1020, 42, 90 * w.alert, 12, 6);
    ctx.fill();
  }
  // Objective.
  text(ctx, w.doorOpen ? 'BACK DOOR OPEN — RUN!' : `FIND ${3 - w.keysTaken} MORE KEY${3 - w.keysTaken === 1 ? '' : 'S'}`, 1260, 30, '800 13px Trebuchet MS', w.doorOpen ? '#7dff8a' : '#ffe9a8', 'right');
  text(ctx, 'WASD move · SHIFT run (loud) · G gobble', 1260, 54, '800 12px Trebuchet MS', '#c98a4a', 'right');
  // Message banner.
  if (w.messageT > 0) {
    ctx.globalAlpha = Math.min(1, w.messageT);
    const mw = ctx.measureText(w.message).width + 44;
    ctx.fillStyle = 'rgba(46,28,14,0.92)';
    rr(ctx, (VIEW_W - mw) / 2, 112, mw, 36, 18);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    rr(ctx, (VIEW_W - mw) / 2, 112, mw, 36, 18);
    ctx.stroke();
    text(ctx, w.message, VIEW_W / 2, 131, '900 17px Trebuchet MS', '#ffd94a', 'center');
    ctx.globalAlpha = 1;
  }
}

function overlayCard(ctx, title, titleColor, lines, foot) {
  ctx.fillStyle = 'rgba(20,10,2,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const cw = 760;
  const ch = 380;
  const cx = (VIEW_W - cw) / 2;
  const cy = (VIEW_H - ch) / 2;
  ctx.fillStyle = '#f5e6c4';
  rr(ctx, cx, cy, cw, ch, 16);
  ctx.fill();
  ctx.strokeStyle = '#a83c2a';
  ctx.lineWidth = 5;
  rr(ctx, cx, cy, cw, ch, 16);
  ctx.stroke();
  text(ctx, title, VIEW_W / 2, cy + 62, '900 58px Trebuchet MS', titleColor, 'center');
  let y = cy + 128;
  for (const line of lines) {
    text(ctx, line.text, VIEW_W / 2, y, line.bold ? '900 19px Trebuchet MS' : '400 18px Trebuchet MS', '#2e1c0e', 'center');
    y += 34;
  }
  text(ctx, foot, VIEW_W / 2, cy + ch - 44, '900 18px Trebuchet MS', '#a83c2a', 'center');
}

export function drawScene(ctx, w) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#1c1006';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawFloor(ctx, w);
  drawOvenTiles(ctx, w);
  drawCreaks(ctx);
  drawCone(ctx, w);
  drawFurniture(ctx, w);
  drawPickups(ctx, w);
  drawKnives(ctx, w);
  drawFarmer(ctx, w);
  drawTurkey(ctx, w);
  drawFloaters(ctx, w);
  drawWalls(ctx);
  drawHUD(ctx, w);

  if (w.state === 'title') {
    overlayCard(ctx, 'TURKEY HEIST', '#a83c2a', [
      { text: 'Thanksgiving is coming. The farmer is sharpening his knife.', bold: true },
      { text: 'Sneak through his farmhouse, steal the 3 keys, and slip out the back door.' },
      { text: 'Stay out of his lamplight. Run only when you must — running is loud.' },
      { text: 'Hot oven tiles burn. Falling knives hurt. Creaky boards betray you.' },
      { text: 'WASD / arrows move · SHIFT run · G gobble to lure him away', bold: true },
    ], w.best > 0 ? `BEST SCORE ${w.best} — PRESS SPACE OR CLICK TO SNEAK IN` : 'PRESS SPACE OR CLICK TO SNEAK IN');
  } else if (w.state === 'paused') {
    overlayCard(ctx, 'PAUSED', '#2e1c0e', [
      { text: 'The farmer waits. The oven stays hot.', bold: true },
      { text: 'Press P to keep sneaking.' },
    ], 'P — RESUME');
  } else if (w.state === 'caught') {
    const reason = w.endReason === 'oven' ? 'You stood on the hot oven tiles one second too long.'
      : w.endReason === 'knife' ? 'A carving knife found you from above.'
      : 'The farmer grabbed you by the tail feathers.';
    overlayCard(ctx, 'CAUGHT!', '#a83c2a', [
      { text: reason, bold: true },
      { text: 'Thanksgiving dinner is served. Better luck next sneak.' },
      { text: `SCORE ${w.endScore} · KEYS ${w.keysTaken}/3 · TIME ${Math.floor(w.endTime)}s` },
    ], 'PRESS SPACE TO TRY AGAIN');
  } else if (w.state === 'escaped') {
    overlayCard(ctx, 'ESCAPED!', '#2e7d32', [
      { text: 'Three keys, one open back door, zero feathers lost.', bold: true },
      { text: 'Thanksgiving is cancelled — for this turkey.' },
      { text: `SCORE ${w.endScore} · KEYS 3/3 · TIME ${Math.floor(w.endTime)}s · LIVES ${w.lives}` },
    ], 'PRESS SPACE TO SNEAK AGAIN');
  }
  // Actors on top of the end-screen dim: staged outside the card, they
  // must read bright, never vanish behind it (polish cycle 1).
  if (w.state === 'title' || w.state === 'escaped' || w.state === 'caught') {
    drawFarmer(ctx, w);
    drawTurkey(ctx, w);
  }
  // Patrol route hint dots, only on the title screen.
  if (w.state === 'title') {
    ctx.fillStyle = 'rgba(255,217,74,0.5)';
    for (const p of PATROL) {
      ellipse(ctx, p.x, p.y, 4, 4);
      ctx.fill();
    }
  }
}
